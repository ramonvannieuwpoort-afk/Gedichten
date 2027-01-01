# verf.py: schildert lagen. Vormen komen als SVG binnen; licht, schaduw, structuur en penseelstreken worden berekend.
import numpy as np,cv2,resvg_py,random,math
from scipy import ndimage as nd
X0,Y0,BW,BH=-60,-20,1720,1040
S=1.25
W,H=int(BW*S),int(BH*S)
rnd=random.Random(7)
FONT='f/BerkshireSwash.ttf'
def hexc(c):c=c.lstrip('#');return [int(c[i:i+2],16) for i in(0,2,4)]
def tint(c,d):
    "kleur met een kleine, toevallige afwijking"
    r=hexc(c);k=rnd.uniform(-d,d);return '#%02x%02x%02x'%tuple(max(0,min(255,int(v*(1+k)+rnd.uniform(-d,d)*40))) for v in r)
def lin(a):return np.power(np.clip(a,0,1),2.2)
def srgb(a):return np.power(np.clip(a,0,1),1/2.2)
def raster(body,w=W,h=H,box=(X0,Y0,BW,BH),crisp=False,defs=''):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box[0]} {box[1]} {box[2]} {box[3]}" width="{w}" height="{h}"'+(' shape-rendering="crispEdges"' if crisp else '')+f'><defs>{defs}</defs>{body}</svg>'
    b=resvg_py.svg_to_bytes(svg_string=s,width=w,height=h,font_files=[FONT],skip_system_fonts=True)
    return cv2.cvtColor(cv2.imdecode(np.frombuffer(bytes(b),np.uint8),cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255
def ruis(h,w,schaal,oct=4,seed=0,rek=(1,1)):
    "zachte ruis, -1..1"
    r=np.random.RandomState(seed);o=np.zeros((h,w),np.float32);a=1;t=0
    for i in range(oct):
        gw=max(2,int(w/schaal/rek[0]*2**i)+2);gh=max(2,int(h/schaal/rek[1]*2**i)+2)
        o+=a*cv2.resize(r.rand(gh,gw).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);t+=a;a*=.5
    o/=t;return (o-o.mean())/(o.std()+1e-6)*.4
class Groep:
    def __init__(s,z=0,rond=7,bol=0,bolr=60,zon=1.,vlek=.10,lijn=1.,grof=14,vuil=0,bump=.0):
        s.tx=[];s.a=[];s.i=[];s.l=[];s.e=[];s.n=0;s.defs='';s.o=dict(z=z,rond=rond,bol=bol,bolr=bolr,zon=zon,vlek=vlek,lijn=lijn,grof=grof,vuil=vuil,bump=bump);s.t=''
    def _w(s,x):return f'<g transform="{s.t}">{x}</g>' if s.t else x
    def _id(s):
        s.n+=1;k=s.n*7919%16777213;return '#%06x'%k
    def vorm(s,d,f,lijn=3,x='',eigen=True,gloed=None):
        s.a.append(s._w(f'<path d="{d}" fill="{f}" stroke="{f}" stroke-width=".8" {x}/>'))
        if eigen:s.i.append(s._w(f'<path d="{d}" fill="{s._id()}" {x}/>'))
        s.l.append(s._w(f'<path d="{d}" fill="#fff" stroke="{"#000" if lijn else "#fff"}" stroke-width="{lijn or .5}" stroke-linejoin="round" {x}/>') if eigen or lijn else '')
        s.e.append(s._w(f'<path d="{d}" fill="{gloed or "#000"}" {x}/>'))
    def ovaal(s,x,y,a,b,f,lijn=3,op=1,**k):s.vorm(f'M{x-a} {y}A{a} {b} 0 1 1 {x+a} {y}A{a} {b} 0 1 1 {x-a} {y}Z',f,lijn,f'opacity="{op}"' if op<1 else '',**k)
    def streep(s,d,c,w,lijn=0,x='',gloed=None,eigen=True):
        q='fill="none" stroke-linecap="round" stroke-linejoin="round" '+x
        if lijn:s.l.append(s._w(f'<path d="{d}" stroke="#000" stroke-width="{w+lijn}" {q}/>'))
        s.a.append(s._w(f'<path d="{d}" stroke="{c}" stroke-width="{w}" {q}/>'))
        if lijn and eigen:s.l.append(s._w(f'<path d="{d}" stroke="#fff" stroke-width="{w-lijn*.3}" {q}/>'))
        if eigen:s.i.append(s._w(f'<path d="{d}" stroke="{s._id()}" stroke-width="{w}" {q}/>'))
        s.e.append(s._w(f'<path d="{d}" stroke="{gloed or "#000"}" stroke-width="{w}" {q}/>'))
    def tekst(s,x,y,t,g,c,x2=''):s.tx.append(s._w(f'<text x="{x}" y="{y}" font-family="Berkshire Swash" font-size="{g}" text-anchor="middle" fill="{c}" {x2}>{t}</text>'))
def vul(alb,al):
    "kleur buiten de vorm doortrekken, zodat randen niet donker worden"
    k=al>.5
    if k.all() or not k.any():return alb
    idx=nd.distance_transform_edt(~k,return_distances=False,return_indices=True);return alb[idx[0],idx[1]]
class Laag:
    def __init__(s,w=W,h=H,box=(X0,Y0,BW,BH),schaal=S):
        s.w,s.h,s.box,s.S=w,h,box,schaal;z=lambda *c:np.zeros((h,w)+c,np.float32)
        s.alb=z(3);s.al=z();s.N=z(3);s.N[...,2]=1;s.sch=z();s.ao=z();s.emi=z(3);s.lijn=z();s.zon=z()+1;s.tx=z(4)
    def schaduwvan(s,a,z,sterk=1):
        if z<=0:return
        k=z*s.S;M=np.float32([[1,0,.62*k],[0,1,.78*k]]);q=cv2.warpAffine(a,M,(s.w,s.h));q=cv2.GaussianBlur(q,(0,0),max(.6,k*.13))
        s.sch=np.maximum(s.sch,q*sterk);b=cv2.GaussianBlur(a,(0,0),max(1.5,min(14,k*.45)));s.ao=1-(1-s.ao)*(1-b*.5)
    def plak(s,g,hoogte=None,masker=None):
        o=g.o;R=lambda b,c=False:raster(b,s.w,s.h,s.box,c,g.defs)
        A=R(''.join(g.a));al=A[...,3];alb=A[...,:3]/np.maximum(al[...,None],1e-4) if False else A[...,:3]
        if masker is not None:al=al*masker
        alb=vul(alb,al)
        I=R(''.join(g.i),True);idn=(I[...,0]*255*65536+I[...,1]*255*256+I[...,2]*255).astype(np.int64)*(I[...,3]>.5)
        rand=np.zeros_like(al,bool);rand[:,1:]|=idn[:,1:]!=idn[:,:-1];rand[1:]|=idn[1:]!=idn[:-1]
        d=cv2.distanceTransform((~rand).astype(np.uint8),cv2.DIST_L2,5)/s.S
        r=o['rond'];t=np.clip(d/max(r,.1),0,1);h=np.sqrt(1-(1-t)**2)*r*.55
        if o['bol']:
            db=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5)/s.S;t=np.clip(db/o['bolr'],0,1);h=h+np.sqrt(1-(1-t)**2)*o['bol']
        if o['bump']:h=h+ruis(s.h,s.w,o['grof']*s.S*2,4,g.n+3)*o['bump']
        if hoogte is not None:h=h+hoogte
        h=cv2.GaussianBlur(h.astype(np.float32),(0,0),1.1*s.S)
        gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*s.S;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*s.S
        N=np.dstack([-gx,-gy,np.ones_like(gx)]);N/=np.linalg.norm(N,axis=2,keepdims=True)
        v=1+o['vlek']*(ruis(s.h,s.w,o['grof']*s.S*6,5,g.n+1)+.45*ruis(s.h,s.w,o['grof']*s.S*.8,2,g.n+2,(1,3)));kl=ruis(s.h,s.w,140*s.S,3,g.n+5)*o['vlek']*.5
        alb=np.clip(alb*v[...,None]*np.dstack([1+kl,np.ones_like(kl),1-kl]),0,1)
        if o['vuil']:
            db=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5)/s.S;alb*=1-o['vuil']*np.exp(-db/16)[...,None]
        L=R('<rect x="-999" y="-999" width="4999" height="4999" fill="#fff"/>'+''.join(g.l));li=(1-L[...,0])*o['lijn']
        E=R(''.join(g.e)) if any('#000' not in q for q in g.e) else None
        s.schaduwvan(al,o['z'])
        a=al[...,None]
        s.alb=s.alb*(1-a)+lin(alb)*a;s.N=s.N*(1-a)+N*a;s.sch*=1-al;s.ao*=1-al;s.lijn=s.lijn*(1-al)+li*al;s.emi=s.emi*(1-a)+(lin(E[...,:3])*a if E is not None else 0);s.zon=s.zon*(1-al)+o['zon']*al;s.al=s.al+al-s.al*al;s.tx*=1-a
        if g.tx:s.tx=np.maximum(s.tx,R(''.join(g.tx)))
    def buig(s,f):
        'alles een beetje scheef: f(x,y) geeft de verschuiving in eenheden'
        yy,xx=np.mgrid[0:s.h,0:s.w].astype(np.float32);dx,dy=f(xx/s.S+s.box[0],yy/s.S+s.box[1]);mx=(xx+dx*s.S).astype(np.float32);my=(yy+dy*s.S).astype(np.float32)
        for k in('alb','al','N','sch','ao','emi','lijn','zon','tx'):setattr(s,k,cv2.remap(getattr(s,k),mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE))
    def licht(s,m):
        "m: dict met zon, hemel, lampen, gloed"
        l=np.array(m.get('richting',(-.58,-.6,.55)));l=l/np.linalg.norm(l);nl=np.clip((s.N@l)/l[2],0,2.1)
        k=s.zon*(1-s.sch*m.get('schaduw',.85))
        op=np.clip(.72-s.N[...,1]*.5,0,1.3)*(1-s.ao*.62)
        c=s.alb*(np.array(m['zon'])*(nl*k)[...,None]+np.array(m['hemel'])*op[...,None]+np.array(m.get('bodem',(0,0,0)))*np.clip(s.N[...,1],0,1)[...,None])
        yy,xx=np.mgrid[0:s.h,0:s.w].astype(np.float32);xx=xx/s.S+s.box[0];yy=yy/s.S+s.box[1]
        for (x,y,r,kl,f) in m.get('lampen',[]):
            dx,dy=x-xx,(y-yy)*1.1;dd=dx*dx+dy*dy;z=r*.5;n=(s.N[...,0]*dx+s.N[...,1]*dy+s.N[...,2]*z)/np.sqrt(dd+z*z)
            c+=s.alb*np.array(kl)*(f*np.clip(n*1.15,0,1.2)*(1-.45*s.ao)/(1+dd/(r*r))**2)[...,None]
        if m.get('gloed'):c*=1-.82*np.clip(s.emi.max(2)*2.2,0,1)[...,None]
        c+=s.emi*m.get('gloed',0)
        if m.get('lucht'):
            a,kl,f=m['lucht'];c=c*(1-f)+np.array(kl)*f
        return toon(c)
def toon(c,verz=1.14):
    c=np.maximum(c,0);c=c*(1+c*.12)/(1+c*.42);g=(c@np.array([.3,.59,.11]))[...,None];return srgb(np.clip(g+(c-g)*verz,0,1)).astype(np.float32)
def stroming(img,sig=5):
    g=cv2.GaussianBlur(cv2.cvtColor(img.astype(np.float32),cv2.COLOR_RGB2GRAY),(0,0),1.5);gx=cv2.Sobel(g,cv2.CV_32F,1,0);gy=cv2.Sobel(g,cv2.CV_32F,0,1)
    a=cv2.GaussianBlur(gx*gx,(0,0),sig);b=cv2.GaussianBlur(gy*gy,(0,0),sig);c=cv2.GaussianBlur(gx*gy,(0,0),sig)
    return .5*np.arctan2(2*c,a-b)+np.pi/2
def penseel(img,al,lagen=((15,.9),(7,.55),(3.2,.16)),seed=1,hoek=None,struct=.07):
    "schilderen in streken, van grof naar fijn, langs de vormen"
    h,w=al.shape;r=np.random.RandomState(seed);src=vul(img,al).astype(np.float32);src=np.ascontiguousarray(src);out=cv2.GaussianBlur(src,(0,0),12);th=stroming(src,6)
    th=th+ruis(h,w,160,2,seed)*.5
    if hoek is not None:th=hoek
    nabij=cv2.dilate((al>.02).astype(np.uint8),np.ones((9,9)))>0
    for R,T in lagen:
        ref=cv2.GaussianBlur(src,(0,0),R*.38);st=R*.95;ys,xs=np.mgrid[st/2:h:st,st/2:w:st];xs=xs+r.uniform(-st*.5,st*.5,xs.shape);ys=ys+r.uniform(-st*.5,st*.5,ys.shape)
        xi=np.clip(xs.ravel(),0,w-1).astype(int);yi=np.clip(ys.ravel(),0,h-1).astype(int);ver=cv2.GaussianBlur(np.abs(out-ref).sum(2),(0,0),R*.4)
        k=nabij[yi,xi]&((ver[yi,xi]>T*.25) if R<14 else True);xi,yi=xi[k],yi[k];p=r.permutation(len(xi));xi,yi=xi[p],yi[p]
        kl=ref[yi,xi]*(1+r.uniform(-.045,.045,(len(xi),1)))+r.uniform(-.008,.008,(len(xi),3));a=th[yi,xi]+r.normal(0,.16,len(xi));L=R*r.uniform(1.1,2.3,len(xi));buig=r.normal(0,.35,len(xi))
        for x,y,c,t,ll,b in zip(xi,yi,kl,a,L,buig):
            q=np.array([[x-math.cos(t-b)*ll,y-math.sin(t-b)*ll],[x,y],[x+math.cos(t+b)*ll,y+math.sin(t+b)*ll]])*8
            cv2.polylines(out,[q.astype(np.int32)],False,c.tolist(),max(1,int(R*.95)),cv2.LINE_AA,3)
    # haren van het penseel: ruis uitgesmeerd langs de streek
    n=r.rand(h,w).astype(np.float32);yy,xx=np.mgrid[0:h,0:w].astype(np.float32);s=n.copy();cx,cy=np.cos(th).astype(np.float32),np.sin(th).astype(np.float32)
    for i in range(1,10):
        s+=cv2.remap(n,xx+cx*i*1.4,yy+cy*i*1.4,1)+cv2.remap(n,xx-cx*i*1.4,yy-cy*i*1.4,1)
    s=(s-s.mean())/s.std();return np.clip(out*(1+struct*.5*s[...,None]),0,1)
def schilder(l,m,lagen,ink,seed=5,fijn=.8):
    'laag + licht -> beeld: streken, kleine details terug, inkt, letters'
    src=l.licht(m);im=penseel(src,l.al,lagen,seed);ver=cv2.GaussianBlur(np.abs(src-im).sum(2),(0,0),1.1);k=np.clip((ver-.10)*5,0,1)[...,None]*fijn;im=im*(1-k)+src*k
    nl=np.clip((l.N@np.array([-.6,-.66,.45])),0,1);h,w=l.al.shape;dik=np.clip(.72+ruis(h,w,38*l.S,2,9)*.7,.3,1.15)*(1.12-.62*nl);im=inkt(im,l.lijn*dik,ink)
    a=l.tx[...,3:]*.96;t=lin(l.tx[...,:3]/np.maximum(l.tx[...,3:],.01));g=srgb(np.clip(t*(np.array(m['zon'])*.45+np.array(m['hemel'])+(np.array([.75,.45,.2]) if m.get('gloed') else 0)),0,1))*(1+.06*ruis(h,w,5,2,4)[...,None]);return np.clip(im*(1-a)+g*a,0,1)
def inkt(img,lijn,sterk=.8):
    "lijnen in de donkere kleur van hun omgeving, niet in zwart"
    d=cv2.GaussianBlur(img.astype(np.float32),(0,0),3);k=np.clip(d*.26*np.array([1.0,.82,1.12])+np.array([.03,.012,.05]),0,1);a=(np.clip(lijn,0,1)*sterk)[...,None];return img*(1-a)+k*a
def bewaar(pad,img,al=None,q=88,maat=None):
    im=(np.clip(img,0,1)*255+.5).astype(np.uint8)
    if al is not None:im=np.dstack([im,(np.clip(al,0,1)*255+.5).astype(np.uint8)])
    from PIL import Image
    I=Image.fromarray(im);I=I.resize(maat,Image.LANCZOS) if maat else I;I.save(pad,quality=q,method=6) if pad.endswith('webp') else I.save(pad)
