import sys,time,math,os,pickle
from verf import *
T0=time.time()
def log(*a):print('%.0fs'%(time.time()-T0),*a,flush=True)
DAG=dict(zon=(1.75,1.36,.86),hemel=(.40,.47,.72),bodem=(.16,.10,.06),schaduw=.93,gloed=.0)
LAMPK=(1.9,.92,.30)
NACHT=dict(zon=(.17,.27,.62),hemel=(.085,.08,.235),bodem=(.05,.02,.05),schaduw=.85,gloed=.95,lampen=[])
ul=lambda t,a,b:a+(b-a)*t
def bez(t,*p):
    p=[np.array(q,float) for q in p]
    while len(p)>1:p=[p[i]*(1-t)+p[i+1]*t for i in range(len(p)-1)]
    return p[0]
def pannen(g,T,B,nu,nv,kleuren,dia=.0):
    "dakpannen tussen nok T(u) en goot B(u), van onder naar boven"
    for v in range(nv-1,-1,-1):
        for u in range(nu):
            o=.5*(v%2);f=lambda a,b:T((a)/nu)*(1-b)+B((a)/nu)*b
            a,b=(u+o)/1,(u+1+o)/1
            if b>nu:b=nu
            if a>=nu:continue
            p=f(a,v/nv);q=f(b,v/nv);r=f(b,(v+1.12)/nv);s=f(a,(v+1.12)/nv);m=f((a+b)/2,(v+1.5)/nv);j=rnd.uniform(-1.5,1.5)
            g.vorm(f'M{p[0]:.1f} {p[1]:.1f}L{q[0]:.1f} {q[1]:.1f}L{r[0]:.1f} {r[1]+j:.1f}Q{m[0]:.1f} {m[1]+j:.1f} {s[0]:.1f} {s[1]+j:.1f}Z',tint(rnd.choice(kleuren),.09),1.6)
def stenen(g,x0,y0,b,h,kl,rij=11,len_=26):
    "blootliggende bakstenen in een grillige plek"
    for r in range(int(h/rij)):
        e=1-abs((r+.5)/(h/rij)*2-1)**1.6;w=b*(.35+.65*e)*rnd.uniform(.8,1.05);x=x0-w/2+rnd.uniform(-8,8)
        while x<x0+w/2:
            l=len_*rnd.uniform(.7,1.15);g.vorm(f'M{x:.0f} {y0+r*rij}h{l:.0f}v{rij-2}h-{l:.0f}z',tint(rnd.choice(kl),.12),1.2,f'transform="rotate({rnd.uniform(-2,2):.1f} {x:.0f} {y0+r*rij})"');x+=l+2.5
def raam(g,x,y,w,h,luik,open_=True,gordijn=True):
    a=f'M{x} {y+h}V{y+w*.35}C{x} {y-w*.12} {x+w} {y-w*.12} {x+w} {y+w*.35}V{y+h}Z'
    g.vorm(f'M{x-9} {y+h+6}V{y+w*.33}C{x-9} {y-w*.27} {x+w+9} {y-w*.27} {x+w+9} {y+w*.33}V{y+h+6}Z','#e9cfae',2.4)
    g.defs+=f'<linearGradient id="r{x}{y}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3b6f86"/><stop offset=".45" stop-color="#a9d3d8"/><stop offset=".55" stop-color="#4f8799"/><stop offset="1" stop-color="#274a5f"/></linearGradient><linearGradient id="n{x}{y}" x2="0" y2="1"><stop stop-color="#e88f35"/><stop offset=".45" stop-color="#f7ad48"/><stop offset="1" stop-color="#c9581f"/></linearGradient>'
    g.vorm(a,f'url(#r{x}{y})',2.6,gloed=f'url(#n{x}{y})')
    if gordijn:
        for q in(f'M{x+3} {y+w*.1}C{x+w*.35} {y+h*.3} {x+w*.3} {y+h*.5} {x+5} {y+h*.72}Z',f'M{x+w-3} {y+w*.1}C{x+w*.65} {y+h*.3} {x+w*.7} {y+h*.5} {x+w-5} {y+h*.72}Z'):g.vorm(q,'#d9c4b0',0,'opacity=".75"',gloed='#a8501c')
    g.streep(f'M{x+w/2} {y-2}V{y+h}M{x+2} {y+h*.52}H{x+w-2}','#7d4a3a',5,2);g.streep(a,'#8f5743',5,2.4,eigen=False)
    if luik:
        for k in(-1,1):
            X=x-7 if k<0 else x+w+7;b=33;y1=y+10;y2=y+h+3
            g.vorm(f'M{X} {y1+4}L{X+k*b} {y1-5}V{y2+8}L{X} {y2}Z',tint(luik,.05),2.8);n=int((y2-y1)/11)
            for i in range(n):
                yy=y1+6+i*(y2-y1-4)/n;g.vorm(f'M{X+k*5} {yy:.1f}L{X+k*(b-5)} {yy-2.5:.1f}v6L{X+k*5} {yy+6:.1f}Z',tint(luik,.12),1.1)
def bloembak(g,x,y,w,kl=('#e8475f','#ff8a9c','#ffd0d6','#d93a7a')):
    for i in range(int(w*1.1)):
        fx=x+rnd.uniform(-6,w+6);fy=y+rnd.uniform(-20,14);g.ovaal(fx,fy,rnd.uniform(4,7),rnd.uniform(3,5),tint(rnd.choice(['#3f7d4a','#5a9a55','#2f6247']),.1),.8)
    g.vorm(f'M{x} {y+3}h{w}l-7 20h-{w-14}z','#9a4f3b',2.6)
    for i in range(int(w/3.4)):
        fx=x+rnd.uniform(-4,w+4);fy=y+rnd.uniform(-20,12);r=rnd.uniform(3.6,6.2);c=rnd.choice(kl);g.ovaal(fx,fy,r,r,tint(c,.06),.9);g.ovaal(fx-1,fy-1,r*.35,r*.35,'#fff0c8',0)
def klimop(g,pad,n,br,kl=('#3f7d4a','#63a255','#2c5f45','#86b85a'),bloem=None,maat=6):
    for i in range(n):
        t=rnd.random();p=bez(t,*pad);r=br*(.35+.65*math.sin(math.pi*min(1,t*.9+.1)))*rnd.gauss(0,.5);u=br*rnd.gauss(0,.35);a=rnd.uniform(0,360);m=maat*rnd.uniform(.7,1.3);x,y=p[0]+r,p[1]+u
        if bloem and rnd.random()<.42:g.ovaal(x,y,m*.72,m*.72,tint(rnd.choice(bloem),.08),.8)
        else:g.vorm(f'M{x-m:.1f} {y:.1f}Q{x:.1f} {y-m*.8:.1f} {x+m:.1f} {y:.1f}Q{x:.1f} {y+m*.8:.1f} {x-m:.1f} {y:.1f}Z',tint(rnd.choice(kl),.12),.9,f'transform="rotate({a:.0f} {x:.1f} {y:.1f})"')
def planken(g,x,y,b,h,n,kl):
    for i in range(n):g.vorm(f'M{x+i*b/n:.1f} {y+rnd.uniform(-1,1):.1f}h{b/n-1:.1f}v{h}h-{b/n-1:.1f}z',tint(kl,.09),1.6)

# ---------- lucht ----------
def lucht(nacht):
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);y=yy/S+Y0;x=xx/S+X0;k=ruis(H,W,260*S,4,3,(2.4,1))*55+ruis(H,W,70*S,3,5,(3,1))*16;t=np.clip((y+k)/720,0,1)
    st=[(0,'#17205c'),(.28,'#3a3a8c'),(.52,'#7d4f9c'),(.74,'#d9768f'),(1,'#ffbf82')] if nacht else [(0,'#2f86c9'),(.3,'#58aede'),(.58,'#9bd4e2'),(.8,'#e6ead0'),(1,'#ffe3ae')]
    p=[a for a,_ in st];c=np.array([hexc(q) for _,q in st])/255;im=np.dstack([np.interp(t,p,c[:,i]) for i in range(3)]).astype(np.float32)
    mx,my=560,228;d=np.hypot(x-mx,y-my)
    if nacht:
        im+=np.exp(-(d/150)**1.3)[...,None]*np.array([.55,.46,.36]);pass
        th=np.arctan2(y-my,x-mx)+np.pi/2;th=th*np.exp(-d/420)+(ruis(H,W,300*S,2,8)*.7)*(1-np.exp(-d/420))
        im=penseel(np.clip(im,0,1),np.ones((H,W),np.float32),((26,.9),(12,.3),(5,.2)),2,th.astype(np.float32),.10)
        g=Groep(rond=3,vlek=.05,lijn=.5);g.ovaal(mx,my,64,64,'#fff3cf',3)
        for a,b,r_ in((-20,-14,13),(20,18,16),(18,-26,8),(-26,22,9),(0,2,6),(36,-4,6)):g.ovaal(mx+a,my+b,r_,r_*.85,'#ecd6a2',1.2)
        r=np.random.RandomState(4)
        for i in range(150):
            a,b=r.uniform(-60,1660),r.uniform(-20,420)**1;q=int(r.choice([2,2,3,4,5]));
            if abs(a-mx)<90 and abs(b-my)<90:continue
            cv2.circle(im,(int((a-X0)*S*8),int((b-Y0)*S*8)),int(q*4.5),(1,.96,.84),-1,cv2.LINE_AA,3)
            if q>3:
                for h_,v in((1,0),(0,1)):cv2.line(im,(int((a-X0-h_*q*2)*S),int((b-Y0-v*q*2)*S)),(int((a-X0+h_*q*2)*S),int((b-Y0+v*q*2)*S)),(.9,.86,.95),1,cv2.LINE_AA)
        l=Laag();l.plak(g);m=toon(l.alb*1.5*np.clip(l.N[...,2:],.6,1));a=cv2.GaussianBlur(l.al,(0,0),1)[...,None];im=im*(1-a)+inkt(penseel(m,l.al,((7,.5),(3,.2)),3),l.lijn,.3)*a
    else:
        im+=np.exp(-(d/170)**1.2)[...,None]*np.array([.75,.6,.3]);
        th=np.arctan2(y-my,x-mx)+np.pi/2;f=np.exp(-d/380);th=th*f+(ruis(H,W,300*S,2,8)*.7)*(1-f)
        im=penseel(np.clip(im,0,1),np.ones((H,W),np.float32),((26,.9),(12,.3)),2,th.astype(np.float32),.10)
        dd=d+ruis(H,W,30*S,2,6)*4;hoek=np.arctan2(y-my,x-mx)
        st=np.clip(np.sin(hoek*9+.6*np.sin(hoek*4))*1.6,0,1)*np.exp(-np.clip(d-60,0,999)/85)*(d>60);im=im+(cv2.GaussianBlur(st.astype(np.float32),(0,0),3)*.16)[...,None]*np.array([1,.85,.5])
        for R_,kl,f in((96,(1,.93,.66),.45),(66,(1,.95,.70),1),(54,(1,.985,.86),1)):
            a=f/(1+np.exp((dd-R_)*(.25 if f<1 else 1.1)));im=im*(1-a[...,None])+np.array(kl)*a[...,None]
        im=np.clip(im,0,1)
    return im

# ---------- wolken: los beeld, schuift langzaam ----------
def wolk(zaad,b,h,kl,bo=None):
    r=random.Random(zaad);w_,h_=int((b+120)*S),int((h+100)*S);l=Laag(w_,h_,(-b/2-60,-h-50,b+120,h+100),S);g=Groep(rond=24,bol=26,bolr=50,vlek=.04,lijn=.0,grof=18);cs=[]
    top=h*.30;n=max(4,int(b/62))
    for rij,(ho,br,R0) in enumerate(((.66,.46,.40),(.40,.78,.36),(.16,1.0,.26))):
        m=n-2+rij
        for i in range(m):
            u=(i+.5)/m*2-1;R=h*R0*(1.12-.45*abs(u))*r.uniform(.85,1.15);cs.append((u*b/2*br*.84+r.uniform(-8,8),-h*ho*(1-.35*u*u)+r.uniform(-6,6),R))
    d=f'M{-b/2} 0C{-b*.5} {-h*.2} {-b*.34} {-h*.24} {-b*.3} {-h*.24}H{b*.3}C{b*.34} {-h*.24} {b*.5} {-h*.2} {b/2} 0C{b*.2} 12 {-b*.2} 12 {-b/2} 0Z';g.vorm(d,kl,0)
    for x,y,R in cs:g.ovaal(x,y,R*1.12,R,kl,0)
    for x,y,R in cs[::2]:
        q=1 if x<0 else -1;p=[]
        for k in range(40):
            a=k/39*5.2;ra=R*.70*(1-k/39*.84);p.append(f'{x+q*ra*math.cos(a+2.6)*1.1:.1f} {y+ra*math.sin(a+2.6):.1f}')
        g.streep('M'+'L'.join(p),'#c9bfd6',R*.075,0,eigen=False)
    l.plak(g);mk=l.al*np.clip((-(np.mgrid[0:h_,0:w_][0]/S-h-50)+10)/26,0,1);l.al=cv2.GaussianBlur(mk.astype(np.float32),(0,0),1.3);return l
# ---------- berg ----------
def bergen():
    l=Laag();yy,xx=np.mgrid[0:H,0:W].astype(np.float32);x=xx/S+X0;y=yy/S+Y0
    def rots2(toppen,zaad,n):
        "richels en geulen waaieren uit vanaf elke top"
        r=np.random.RandomState(zaad);wx=x+ruis(H,W,120*S,3,zaad)*34;wy=y+ruis(H,W,120*S,3,zaad+1)*22;best=np.full((H,W),1e9,np.float32);h=np.zeros((H,W),np.float32)
        for q,(px,py,br) in enumerate(toppen):
            a=np.arctan2((wx-px)/br,np.maximum(wy-py+26,5));d=np.hypot((wx-px)/br,wy-py);m=(d+(py-170)*.55)<best;best=np.where(m,d+(py-170)*.55,best)
            tot=0
            for o,(na,nd_,amp) in enumerate(((n,2,60),(n*2.2,7,20),(n*4,16,7),(n*9,40,2.5))):
                t=r.rand(int(nd_)+3,int(na)+3).astype(np.float32);u=(a/np.pi+.5)*(na);v=np.clip(d/560,0,1)*nd_
                tot=tot+(1-np.abs(cv2.remap(t,u.astype(np.float32),v.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)-.5)*2)*amp
            h=np.where(m,tot,h)
        return cv2.GaussianBlur(h,(0,0),3.2*S)+ruis(H,W,26*S,4,zaad+4)*3
    ver=Groep(rond=3,zon=.9,vlek=.1,lijn=.25,grof=30);ver.vorm('M150 660C220 560 280 520 330 430C352 400 372 420 392 440C420 470 452 430 476 392C506 342 540 318 566 352C590 388 600 420 624 424C652 400 668 350 694 356C730 400 760 520 800 560C850 520 880 430 916 418C950 400 960 350 984 346C1010 360 1020 410 1044 420C1070 380 1090 322 1114 328C1150 350 1190 470 1230 520C1280 560 1330 600 1380 660Z','#a99bc9',2)
    l.plak(ver,rots2([(330,430,1),(566,350,1),(694,356,1),(916,418,1),(984,346,1),(1114,328,1)],13,9)*.55)
    g=Groep(rond=3,vlek=.16,lijn=.35,grof=26);g.vorm('M440 720C540 640 596 540 642 486C664 462 676 424 690 396C702 378 716 392 724 376C738 340 748 292 766 264C776 246 790 256 800 238C812 214 822 184 838 168C852 176 858 212 870 230C880 246 896 236 906 252C920 276 916 312 934 332C950 352 972 352 986 372C1002 396 996 424 1012 452C1060 540 1130 620 1260 720Z','#9d84ad',2.5)
    hb=rots2([(838,165,1),(766,262,.9),(906,250,.9),(690,392,1),(986,372,1)],6,11)*1.0;l2=Laag();l2.plak(g,hb)
    sn=(y+ruis(H,W,60*S,4,21)*60+np.abs(x-838)*.12)<330;st=l2.N[...,2]>.5;sn2=cv2.GaussianBlur((sn&st).astype(np.float32),(0,0),1.6)
    sn2=np.maximum(sn2,cv2.GaussianBlur(((y+ruis(H,W,40*S,4,22)*60<262)).astype(np.float32),(0,0),1.5)*.92)
    l2.alb=l2.alb*(1-sn2[...,None])+np.array([.96,.93,.97])*sn2[...,None]
    kl=np.clip((y-380)/330,0,1)[...,None];l2.alb=l2.alb*(1-kl*.35)+np.array([.34,.42,.40])*kl*.35
    a=l2.al[...,None]
    for k in('alb','N','emi'):setattr(l,k,getattr(l,k)*(1-a)+getattr(l2,k)*a)
    l.sch=l.sch*(1-l2.al);l.ao=l.ao*(1-l2.al);l.lijn=l.lijn*(1-l2.al)+l2.lijn*l2.al;l.al=np.maximum(l.al,l2.al)
    return l
def heuvels():
    l=Laag()
    a=Groep(rond=8,bol=40,bolr=110,vlek=.2,lijn=.35,grof=16,bump=7);a.vorm('M330 760C420 640 560 640 660 622C740 606 800 590 880 596C980 604 1120 640 1300 740V800H330Z','#6f9a5c',2.4);l.plak(a)
    a=Groep(z=10,rond=8,bol=16,bolr=40,vlek=.2,lijn=.4,grof=14,bump=6);a.vorm('M846 476C870 462 900 458 930 462C966 458 1000 466 1022 484C1050 530 1090 590 1150 650C1080 700 800 700 742 650C790 610 820 540 846 476Z','#7fa35f',2.4);l.plak(a)
    w=Groep(z=0,rond=2,vlek=.1,lijn=.5);w.streep('M806 724C900 694 944 668 884 646C806 622 776 606 842 580C906 556 926 540 884 520C844 500 852 482 902 464','#e3cfa0',5,0,'stroke-dasharray="13 9"');l.plak(w)
    bm=Groep(z=7,rond=4,bol=8,bolr=14,vlek=.2,lijn=.8,grof=5)
    r=random.Random(5);P=[(r.uniform(560,1230),r.uniform(610,715)) for _ in range(64)]+[(680,630),(706,640),(960,604),(1006,618),(1042,640)];P.sort(key=lambda p:p[1])
    for x,y in P:
        if abs(x-880)<40 and y<680:continue
        s=.42+(y-590)/130*.75
        if r.random()<.5: # cipres
            bm.vorm(f'M{x} {y-92*s}C{x+19*s} {y-52*s} {x+19*s} {y-10*s} {x+5*s} {y}H{x-5*s}C{x-19*s} {y-10*s} {x-19*s} {y-52*s} {x} {y-92*s}Z',tint('#37604a',.1),1.8)
            for k in range(7):bm.streep(f'M{x+r.uniform(-9,9)*s} {y-r.uniform(6,64)*s}q{r.uniform(-4,4)*s} -9 {r.uniform(-2,2)*s} -{16*s}',tint('#5d8a5a',.15),2.6*s,0)
        else:
            bm.streep(f'M{x} {y}v-{20*s}','#6b4a3a',5*s,1.4)
            for k in range(8):bm.ovaal(x+r.uniform(-20,20)*s,y-r.uniform(22,50)*s,r.uniform(9,17)*s,r.uniform(8,14)*s,tint(r.choice(['#5d8f4c','#7aa851','#48784a','#94b65a']),.08),1.4)
    l.plak(bm)
    h=Groep(z=7,rond=4,vlek=.12,lijn=.9);h.t='translate(925 462)';h.vorm('M-34 2L-31-34H31L34 2Z','#9a5e46',2.5)
    for i in range(4):h.streep(f'M-32 {-27+i*8}H32','#7b4636',1.6,0,eigen=False)
    h.vorm('M-9 1V-22H7V1Z','#5a3528',1.6,gloed='#ffc45c');h.vorm('M14-10V-23H25V-10Z','#8ec0cc',1.6,gloed='#ffd46e');h.vorm('M-27-10V-23H-16V-10Z','#8ec0cc',1.6,gloed='#ffd46e');l.plak(h)
    d=Groep(z=5,rond=5,vlek=.05);d.t=h.t;d.vorm('M16-46V-68H27V-40Z','#8a6a66',2);d.vorm('M-46-25L-4-63L46-27L37-20L-3-51L-37-19Z','#f6eef0',2.4);l.plak(d);return l
# ---------- dorp ----------
def dorp(stembord=False):
    l=Laag()
    # achterste huisjes
    for x,y,w,t,c,r_,k in((1000,752,88,86,'#d9a07c','#b5573f',-3),(1082,750,92,132,'#c98a86','#9a4a44',3)):
        g=Groep(z=10,rond=3,vlek=.14,vuil=.18,zon=.95);g.t=f'translate({x} {y}) skewX({k})';g.vorm(f'M0 0V-{t}H{w}V0Z',c,2.6);stenen(g,w*.7,-34,26,24,['#b5654a','#a4563f'],8,13)
        for a,b in((14,t-22),(w-32,t-26)):g.vorm(f'M{a} -{b}h15v22h-15z','#567f92',2,gloed='#ea9a3c')
        g.vorm(f'M{w*.38} 0v-30q11-12 22 0v30z','#6b4136',2);l.plak(g)
        d=Groep(z=9,rond=3,vlek=.1);d.t=g.t;pannen(d,lambda u:np.array([w*(.2+.5*u),-(t+36)]),lambda u:np.array([-12+(w+24)*u,-(t-8)]),8,4,[r_,'#c96a48','#8f4438']);l.plak(d)
    # bosje bij de fontein
    # toren
    t=Groep(z=30,rond=5,bol=10,bolr=40,vlek=.16,vuil=.22,zon=1.05);t.t='rotate(-2.5 696 760)';t.vorm('M636 762L648 350H744L760 762Z','#dcab86',3)
    for i in range(20):
        yy=372+i*19.5;
        for k in(0,1):
            b=rnd.choice([20,27]);X=(648-(yy-350)*.029) if k==0 else (744+(yy-350)*.039-b);t.vorm(f'M{X:.0f} {yy:.0f}h{b}v17h-{b}z',tint('#c48f72',.1),1.5)
    for a,b in((690,600),(708,690),(676,660)):stenen(t,a,b,34,26,['#c47a58','#b06a50'],8,15)
    l.plak(t)
    k=Groep(z=12,rond=5,vlek=.1);k.t=t.t
    k.vorm('M668 462V412C668 378 724 378 724 412V462Z','#2b1c30',3,gloed='#3a1c10');k.vorm('M660 466H732V476H660Z','#e9c49a',2);k.vorm('M678 448C684 438 682 408 696 406C710 408 708 438 715 448Z','#e0a83e',2.2);k.ovaal(696,451,5,5,'#8f5626',1.6)
    k.ovaal(697,528,37,37,'#8a4b40',3);k.ovaal(697,528,29,29,'#fff2cd',2,gloed='#c9a050')
    for i in range(12):
        a=i*math.pi/6;k.streep(f'M{697+23*math.sin(a):.1f} {528-23*math.cos(a):.1f}L{697+26*math.sin(a):.1f} {528-26*math.cos(a):.1f}','#5a2c33',2.4,0,eigen=False)
    k.streep('M697 528V507','#33182a',3.6,0,eigen=False);k.streep('M697 528L689 542','#33182a',4.6,0,eigen=False);k.vorm('M660 690q8-26 28-26v62h-28zM656 762v-48q20-36 42 0v48z','#5f3a33',2.6);l.plak(k)
    k=Groep(z=16,rond=5,vlek=.1);k.t=t.t;k.vorm('M632 354C660 340 732 340 760 354L750 374H642Z','#f0cfa4',3);l.plak(k);k=Groep(z=4,rond=5,bol=10,bolr=50,vlek=.1);k.t=t.t;pannen(k,lambda u:np.array([693+2*u,218]),lambda u:np.array([636+120*u,352+10*math.sin(math.pi*u)]),8,9,['#a84c48','#8d3d48','#bd6150']);k.streep('M694 222V176M679 194H709','#e8c05a',4.6,2.6);l.plak(k,masker=raster('<g transform="rotate(-2.5 696 760)"><path d="M600 374Q650 340 690 214V150H700V214Q742 340 792 374Z"/></g>')[...,3])
    # school
    s=Groep(z=22,rond=5,vlek=.15,vuil=.24,zon=.9);s.vorm('M444 762C450 700 448 630 452 564H632C634 640 632 700 640 762Z','#a9a3b8',3);stenen(s,600,724,46,34,['#8c7f8f','#9a8a90'],10,20);stenen(s,478,596,34,22,['#8c7f8f','#9a8a90'],9,18)
    s.vorm('M519 516V462H565V516Z','#b5aec0',2.8);s.vorm('M531 510V486C531 470 554 470 554 486V510Z','#2b2038',2);s.vorm('M538 500C541 494 540 484 543 483C546 484 545 494 548 500Z','#d9a440',1.4)
    for X in(466,584):s.vorm(f'M{X-5} 696V616H{X+43}V696Z','#d8cfd6',2.2);s.vorm(f'M{X} 690V622H{X+38}V690Z','#2c2542',2.2);s.streep(f'M{X+19} 622V690M{X} 656H{X+38}','#7b6b78',3.4,1.4)
    s.vorm('M511 760V660H575V760Z','#d8cfd6',2.4);s.vorm('M518 760V667H568V760Z','#4a3a58',2.4);planken(s,520,669,46,90,4,'#5d4a66');l.plak(s)
    b=Groep(z=7,rond=3,vlek=.16)
    for d in('M456 640L514 628','M456 674L514 664','M574 632L632 642','M576 680L630 662','M508 690L580 676','M510 730L578 742'):b.streep(d,tint('#a8744c',.08),11,3)
    for a,c in((462,639),(508,630),(580,634),(626,641),(514,689),(574,677),(516,731),(572,741)):b.ovaal(a,c,1.7,1.7,'#43303a',0)
    l.plak(b)
    d=Groep(z=14,rond=4,vlek=.12);d.vorm('M434 574C470 552 508 524 542 496C576 524 614 552 650 574L640 582H444Z','#7b6a96',3)
    pannen(d,lambda u:np.array([538+8*u,500]),lambda u:np.array([436+212*u,574+6*math.sin(math.pi*u)]),14,6,['#6c5a8c','#82709e','#5d4c7c']);d.vorm('M506 468L542 432L578 468Z','#6c5a8c',2.8);l.plak(d)
    bo=Groep(z=5,rond=4,vlek=.1);bo.t='rotate(-3 542 596)';bo.vorm('M492 580H594V612H492Z','#7a5a4a',2.6);bo.tekst(543,604,'Scuola',25,'#f0dcc0');l.plak(bo)
    # grond: keien in waaiers
    gr=Groep(z=0,rond=5,vlek=.18,lijn=.55,grof=40);gr.vorm('M-60 752C400 722 1200 722 1660 752V1020H-60Z','#9a7f78',0)
    r=random.Random(3);y=744;rij=0
    while y<1030:
        ht=5+(y-742)*.105;w=ht*2.3;x=-80+(rij%2)*w*.5
        while x<1680:
            ww=w*r.uniform(.78,1.12);bo_=8*math.sin(x/260+rij*.16)*min(1,(y-742)/90);yy=y+bo_+r.uniform(-.1,.1)*ht;a,c=x+ww*.06,x+ww*.94;q=ht*.9
            gr.vorm(f'M{a:.1f} {yy+q*.5:.1f}C{a:.1f} {yy:.1f} {a+ww*.15:.1f} {yy:.1f} {(a+c)/2:.1f} {yy+r.uniform(-.08,.05)*q:.1f}C{c-ww*.1:.1f} {yy:.1f} {c:.1f} {yy+q*.1:.1f} {c:.1f} {yy+q*.55:.1f}C{c:.1f} {yy+q:.1f} {c-ww*.2:.1f} {yy+q:.1f} {(a+c)/2:.1f} {yy+q*r.uniform(.94,1.02):.1f}C{a+ww*.1:.1f} {yy+q:.1f} {a:.1f} {yy+q:.1f} {a:.1f} {yy+q*.5:.1f}Z',tint(r.choice(['#c9a68c','#b8948a','#a98b8c','#d9b795','#bda09a','#94808c']),.08),1.2+ht*.03);x+=ww
        y+=ht;rij+=1
    g2=Groep(rond=3,vlek=.1,lijn=.6)
    oud=l.al.copy();l3=Laag();l3.plak(gr);a=l3.al*(1-oud)
    l.sch*=oud;a3=a[...,None]
    # schaduwen van de gebouwen op de grond
    for k_ in('alb','N','emi'):setattr(l,k_,getattr(l,k_)*(1-a3)+getattr(l3,k_)*a3)
    l.lijn=l.lijn*(1-a)+l3.lijn*a;l.zon=l.zon*(1-a)+a;l.al=np.maximum(l.al,a);l.ao*=(1-a)
    sg=raster('<path d="M-60 760L420 742L640 752L770 748L880 772L640 800L560 830L470 850L380 880L120 900L-60 930Z" fill="#fff"/><path d="M1000 744L1210 744L1300 770L1180 786Z" fill="#fff"/><path d="M1216 800L1700 800V1040H1560L1330 848Z" fill="#fff" opacity=".35"/>')[...,3];sg=cv2.GaussianBlur(sg,(0,0),7);l.sch=np.maximum(l.sch,sg*a)
    con=cv2.GaussianBlur(oud,(0,0),9);l.ao=np.maximum(l.ao,con*a*.9)
    # trattoria
    t=Groep(z=40,rond=5,bol=8,bolr=50,vlek=.17,vuil=.20,zon=.62);t.vorm('M-70 806L-70 250L398 290C388 470 404 640 424 792C300 802 100 806-70 806Z','#ecb06c',3.2)
    for a,b,w,h in((214,392,52,42),(372,520,46,70),(30,720,60,44),(380,690,40,50),(232,318,60,26)):stenen(t,a,b,w,h,['#c4704e','#b5604a','#d08560'],11,23)
    raam(t,70,345,76,105,'#3f8a80');raam(t,262,360,68,98,'#3f8a80');raam(t,62,624,112,108,'#3f8a80')
    t.vorm('M240 800V626C240 566 364 566 364 626V797Z','#d9b48c',2.8);t.vorm('M252 800V628C252 582 352 582 352 628V797Z','#6a352e',2.6);planken(t,254,608,96,190,6,'#8a4638')
    for yy in(650,744):t.streep(f'M256 {yy}H322','#3b2a33',5,1.6)
    t.ovaal(340,724,5.5,5.5,'#f0c050',1.8);l.plak(t)
    b=Groep(z=8,rond=1.6,lijn=.6,vlek=.08,zon=.75);bloembak(b,54,458,108);bloembak(b,246,466,98);klimop(b,[(408,800),(424,640),(398,500),(404,330)],330,26,bloem=('#e0508e','#f08ab4','#c93a86'));klimop(b,[(404,360),(360,312),(250,322),(210,306)],170,18,bloem=('#e0508e','#f08ab4','#c93a86'));l.plak(b)
    st=Groep(z=26,rond=5,vlek=.12,zon=.9);st.vorm('M148 140L154 36L216 42L214 156Z','#b8705c',3);stenen(st,184,62,48,70,['#a85c48','#c47a5e'],11,20);st.vorm('M140 40L228 49L226 29L143 22Z','#d9906a',2.8);l.plak(st)
    d=Groep(z=34,rond=4,bol=7,bolr=40,vlek=.13,zon=.95);d.vorm('M-70 300V84C130 88 272 128 338 158C372 204 408 250 456 302C300 274 120 266-70 300Z','#8a3b34',3.2)
    def TT(u):return bez(min(u,1),(-70,84),(150,86),(345,162))
    def BB(u):return bez(min(u,1),(-70,296),(190,256),(452,303))
    pannen(d,TT,BB,24,9,['#d0634a','#b9503f','#e08056','#a8473f','#c9704e']);d.streep('M-70 84C130 86 272 126 340 158C372 204 408 250 454 302','#e89a6c',9,3);l.plak(d)
    aw=Groep(z=24,rond=4,vlek=.07,zon=.95)
    for i in range(11):
        f=lambda u:bez(u,(14,566),(210,540),(402,568));h=lambda u:bez(u,(-8,622),(214,598),(436,622));a,b_=i/11,(i+1)/11;p,q,r1,s1=f(a),f(b_),h(b_),h(a);m=(r1+s1)/2
        aw.vorm(f'M{p[0]:.0f} {p[1]:.0f}L{q[0]:.0f} {q[1]:.0f}L{r1[0]:.0f} {r1[1]:.0f}Q{m[0]:.0f} {m[1]+19:.0f} {s1[0]:.0f} {s1[1]:.0f}Z',['#c93f45','#fbeed6'][i%2],2.4)
    l.plak(aw)
    u=Groep(z=10,rond=6,vlek=.1);u.t='translate(206 528) rotate(1.5)';u.vorm('M-176-28C-100-43 100-43 176-28L169 25C92 14-92 14-169 25Z','#e0b054',3);u.vorm('M-168-22C-96-36 96-36 168-22L162 18C90 8-90 8-162 18Z','#5e2c30',2);u.tekst(0,7,'Trattoria da Pina',39,'#ffe2a0');l.plak(u)
    # hotel
    g=Groep(z=36,rond=5,bol=8,bolr=50,vlek=.15,vuil=.2,zon=1.12);g.vorm('M1213 800C1234 560 1224 360 1200 188L1680 126V820C1500 812 1350 806 1213 800Z','#dd8f86',3.2);g.vorm('M1474 150L1680 122V820L1484 808C1464 600 1487 360 1474 150Z','#b87382',0,'opacity=".55"',eigen=False)
    for a,b,w,h in((1254,560,42,60),(1400,300,46,40),(1410,560,40,30),(1560,600,66,60),(1250,250,40,40),(1560,230,60,40),(1520,770,70,34)):stenen(g,a,b,w,h,['#b8605a','#a8545a','#c97a68'],11,23)
    raam(g,1290,235,72,105,'#d99a44');raam(g,1450,218,76,112,'#d99a44');raam(g,1448,425,78,110,'#d99a44');raam(g,1262,655,52,86,'#d99a44');raam(g,1288,424,74,120,None,gordijn=False)
    raam(g,1592,210,76,112,'#d99a44');raam(g,1592,420,76,112,'#d99a44')
    g.vorm('M1338 802V638C1338 568 1476 566 1476 638V808Z','#f0cda6',2.8);g.vorm('M1352 800V640C1352 588 1462 586 1462 640V804Z','#5c2f45',2.6);planken(g,1354,616,52,184,3,'#7c4058');planken(g,1409,616,51,186,3,'#7c4058')
    g.vorm('M1366 692V648C1370 624 1396 620 1396 636V692Z','#6c98a0',2.4,gloed='#ea9338');g.vorm('M1418 692V636C1418 620 1444 624 1448 648V692Z','#6c98a0',2.4,gloed='#ea9338');g.ovaal(1414,724,4.6,4.6,'#f0c050',1.6);g.ovaal(1400,724,4.6,4.6,'#f0c050',1.6)
    l.plak(g)
    b=Groep(z=8,rond=1.6,lijn=.6,vlek=.08);b.vorm('M1278 545H1372L1366 562H1284Z','#f0cda6',2.6);bloembak(b,1436,340,104);bloembak(b,1432,545,108);bloembak(b,1578,338,104);b.vorm('M1326 802L1314 826H1504L1492 806Z','#cdb3b4',2.6);klimop(b,[(1232,806),(1246,690),(1234,560),(1216,430)],240,20,kl=('#4f8a4a','#7aac58','#3a6b48','#a0bf62'));l.plak(b)
    for X in(1330,1486): # potten bij de deur
        b=Groep(z=10,rond=4,bol=6,bolr=14,vlek=.1)
        for i in range(70):b.ovaal(X+rnd.gauss(0,15),748+rnd.gauss(0,15),rnd.uniform(4,7),rnd.uniform(3,5),tint(rnd.choice(['#3f7d4a','#63a255','#2c5f45','#8fb85c']),.1),.9)
        b.vorm(f'M{X-19} 772H{X+19}L{X+13} 812H{X-13}Z','#c4704c',2.8);b.vorm(f'M{X-23} 764H{X+23}V776H{X-23}Z','#d98860',2.6);l.plak(b)
    d=Groep(z=40,rond=4,bol=7,bolr=40,vlek=.12,zon=1.05);d.vorm('M1146 210C1210 162 1232 90 1262 26L1680-60V146C1480 150 1300 174 1146 210Z','#5c4580',3.2)
    pannen(d,lambda u:bez(min(u,1),(1262,26),(1450,-16),(1690,-62)),lambda u:bez(min(u,1),(1148,209),(1390,158),(1690,145)),22,8,['#7c62a8','#6a5294','#9078ba','#5d4786']);d.streep('M1148 208C1210 162 1232 90 1262 27','#a48acb',9,3);l.plak(d,masker=raster('<path d="M1138 222C1202 166 1226 90 1257 20L1690-72V166C1480 168 1300 190 1138 222Z"/>')[...,3])
    u=Groep(z=14,rond=5,vlek=.1);u.t='translate(1190 520)';u.streep('M56-100H-36V-76','#3b2a44',7,2.4);u.streep('M50-76Q20-78 14-100','#3b2a44',4,2);u.vorm('M-80-82C-30-96 12-96 48-82V28C12 42-32 42-80 28Z','#e0b054',3,'transform="rotate(-4)"');u.vorm('M-72-75C-28-87 10-87 41-75V23C10 34-28 34-72 23Z','#2f6478',2,'transform="rotate(-4)"')
    for q,y_,f in(('Albergo',-36,29),('San',-4,28),('Ramonte',24,25)):u.tekst(-15,y_,q,f,'#ffe2a0','transform="rotate(-4)"')
    l.plak(u)
    # bank
    b=Groep(z=12,rond=3,vlek=.16)
    for X in(1040,1206):b.vorm(f'M{X-5} 740h10l3 104h-14z','#5c4038',2.4)
    for p in('M1008 734L1244 727V745L1008 753Z','M1008 758L1244 751V768L1008 775Z'):b.vorm(p,tint('#b07a4c',.05),2.6)
    b.vorm('M1000 796L1250 790L1262 808L994 816Z','#c08a58',2.8);b.vorm('M994 816L1262 808V819L994 827Z','#8c5c3c',2.4);l.plak(b)
    # fontein en San Ramonte
    f=Groep(z=20,rond=6,bol=6,bolr=20,vlek=.14,vuil=.12);f.ovaal(850,852,168,29,'#8f8799',2.6);f.ovaal(850,842,168,29,'#bdb5c2',2.6)
    f.vorm('M708 782C712 836 988 836 992 782V812C984 860 716 860 708 812Z','#b9b1c0',3)
    for i in range(11):
        a=i/10;X=714+272*a;f.streep(f'M{X:.0f} {803+32*math.sin(math.pi*a):.0f}v22','#8d8498',2,0,eigen=False)
    f.ovaal(850,782,142,27,'#d2cbd6',3);l.plak(f)
    w=Groep(rond=2,vlek=.1,lijn=.5);w.ovaal(850,785,120,18.5,'#3f93a8',2.4);w.ovaal(850,789,88,11,'#63b4bf',0);w.ovaal(846,792,46,5,'#a6dcd8',0);l.plak(w)
    b=Groep(z=12,rond=5,bol=10,bolr=22,vlek=.11,vuil=.1);st='#d3cbd9'
    b.vorm('M806 792V774C806 764 896 764 896 774V792C890 804 812 804 806 792Z','#aaa2b2',3)
    b.vorm('M814 778C822 736 808 690 816 646C820 620 834 608 851 608C870 608 883 620 887 646C896 690 880 736 890 778C872 790 832 790 814 778Z',st,3);l.plak(b)
    b=Groep(z=5,rond=4,bol=6,bolr=10,vlek=.1)
    for d in('M828 700C824 730 830 756 824 781L838 785C840 754 836 728 839 700Z','M848 702C846 730 850 758 848 787L862 786C860 756 862 728 859 702Z','M868 700C868 730 874 756 872 783L885 779C879 752 882 728 877 700Z'):b.vorm(d,'#dcd5e1',1.6)
    b.vorm('M814 690C836 700 866 700 889 690L888 701C866 711 836 711 815 701Z','#b59a72',2);b.vorm('M836 704L831 742L843 742L842 704Z','#b59a72',1.8)
    b.vorm('M824 648C798 642 780 622 774 594L798 586C804 602 818 612 838 616Z',st,2.8);b.vorm('M876 628C908 650 906 690 872 698L854 690L858 672C872 670 874 660 862 646Z',st,2.8)
    b.vorm('M826 664L862 656L868 690L832 698Z','#8f7f9c',2.6);b.streep('M834 669L862 663','#efe6ee',3,0,eigen=False);b.ovaal(862,682,9,8,'#e0d9e4',2.2)
    b.vorm('M816 640C822 610 838 604 851 604C866 604 882 612 887 640C872 632 862 636 851 648C840 636 830 632 816 640Z','#c0b7c9',2.6);l.plak(b)
    b=Groep(z=5,rond=4,bol=5,bolr=10,vlek=.07);b.ovaal(829,572,5,7,st,2);b.ovaal(874,572,5,7,st,2);b.vorm('M829 572C828 546 838 536 851 536C865 536 875 546 874 572C874 592 864 602 851 602C838 602 829 592 829 572Z','#dfd8e3',2.8)
    b.vorm('M828 576C824 606 836 628 853 646C868 626 880 604 875 576C870 588 862 592 851 592C840 592 833 588 828 576Z','#b3a9be',2.6);b.vorm('M827 566C824 546 832 540 838 542C836 550 834 558 832 568ZM876 566C879 546 871 540 865 542C867 550 869 558 871 568Z','#b3a9be',1.8)
    b.vorm('M851 585C842 579 834 583 829 592C838 596 847 595 851 590C855 595 864 596 874 592C868 583 860 579 851 585Z','#c6bdd0',2.2);b.vorm('M849 566C844 578 845 584 851 584C858 584 858 578 854 566Z','#e8e2ec',1.8)
    b.streep('M836 568q5-6 10 0M857 568q5-6 10 0','#4b3f58',2.6,0,eigen=False);b.streep('M834 559q6-5 12-2M857 557q6-3 12 2','#9a8fa8',3.4,0,eigen=False);b.streep('M842 602q1 14 6 24M852 602v34M862 602q-1 14-5 24','#8b8099',1.8,0,eigen=False);b.streep('M845 594q7 5 13 0','#5b4f66',2.2,0,eigen=False)
    b.vorm('M778 588V556C778 546 784 544 784 534V514H796V534C796 544 802 546 802 556V588Z','#5f9a6c',2.6);b.vorm('M780 560H800V576H780Z','#f0dfb4',1.4);b.ovaal(788,588,12,9,'#e0d9e4',2.4)
    b.streep('M822 528A29 7.5 0 1 0 880 528A29 7.5 0 1 0 822 528','#f0c658',4.4,2.4,gloed='#8a6420');l.plak(b)
    for X in(838,868):pass
    # tafeltje
    t=Groep(z=26,rond=6,bol=6,bolr=18,vlek=.08);t.streep('M190 850V936M138 946L190 918L244 946','#3a2a40',10,3)
    t.vorm('M62 826C62 796 320 796 320 826L336 888C304 874 284 900 254 886C228 902 206 878 178 894C146 904 128 878 104 892C86 894 70 884 48 886Z','#cf4650',3)
    for i,p in enumerate(('M96 838L82 890','M134 846L126 894','M172 848L168 894','M212 848L216 892','M250 844L262 890','M286 838L308 882')):t.streep(p,'#f9ead2',13,0,'opacity=".85"',eigen=False)
    for p in('M70 856C150 874 240 874 326 852',):t.streep(p,'#f9ead2',9,0,'opacity=".55"',eigen=False)
    t.ovaal(191,824,128,24,'#f6e6cc',3)
    for i in range(7):t.streep(f'M{92+i*33} {811+abs(i-3)*1.6}L{86+i*35} {838-abs(i-3)*1.6}','#d9636a',6,0,'opacity=".6"',eigen=False)
    t.vorm('M232 822L237 786H259L264 822Z','#57855f',2.6);t.vorm('M243 788V766H253V788Z','#fff3d6',1.8);t.ovaal(130,822,18,6,'#efe6ee',2);t.vorm('M118 804H142L139 820H121Z','#fff8ee',2.2);t.streep('M142 808q10 0 6 8','#fff8ee',3,1.6)
    l.plak(t)
    return l
def plakop(l,l2):
    a=l2.al[...,None]
    for k in('alb','N','emi'):setattr(l,k,getattr(l,k)*(1-a)+getattr(l2,k)*a)
    for k in('sch','ao','lijn','zon'):setattr(l,k,getattr(l,k)*(1-l2.al)+getattr(l2,k)*l2.al)
    l.al=np.maximum(l.al,l2.al);l.tx*=1-a
def scheef(x,y):
    k=np.clip((830-y)/140,0,1);return k*(9*np.sin(y/104+x/420)+4*np.sin(y/43+x/170)),k*(5*np.sin(x/92+1)+3*np.sin(x/37+y/160))
def snoer(pts,n):
    l=Laag();g=Groep(z=0,rond=4,bol=4,bolr=8,vlek=.03,lijn=.9);d='M%d %dC%d %d %d %d %d %d'%sum(pts,());g.streep(d,'#3b2a44',2.4,0);L=[]
    for i in range(1,n):
        p=bez(i/n,*pts);c=['#ffe08a','#ff9a6a','#fff3c4'][i%3];g.vorm(f'M{p[0]-4} {p[1]}h8v6h-8z','#4a3a40',1.2);g.ovaal(p[0],p[1]+15,7.5,10,c,2,gloed=c);L.append((p[0],p[1]+15))
    l.plak(g);return l,L
def was():
    l=Laag();g=Groep(z=0,rond=4,vlek=.06,lijn=.9);return l,g
if __name__=='__main__':
    doe=sys.argv[1:] or ['lucht','berg','dorp']
    LS=[(x,y+6,150,LAMPK,.55) for x,y in [(460,375),(560,420),(700,440),(850,440),(1000,420),(1130,370)]]
    NACHT['lampen']=LS+[(118,690,200,LAMPK,1.3),(302,690,120,LAMPK,.8),(110,410,120,LAMPK,.8),(296,420,120,LAMPK,.8),(1408,660,210,LAMPK,1.3),(1325,490,120,LAMPK,.8),(1490,490,130,LAMPK,.8),(1490,280,130,LAMPK,.7),(1326,300,120,LAMPK,.7),(1288,700,110,LAMPK,.8),(248,768,190,LAMPK,1.6),(850,530,90,LAMPK,.7),(925,450,60,LAMPK,.9),(330,880,260,LAMPK,.7),(1380,850,240,LAMPK,.6)]
    if 'lucht' in doe:
        for n in(0,1):bewaar(f'w/lucht{n}.png',lucht(n))
        log('lucht')
    def af(l,naam,lagen,ink=.75,luchtd=None,luchtn=None,lijnkl=None):
        pickle.dump({k:getattr(l,k) for k in('alb','al','N','sch','ao','emi','lijn','zon')},open(f'w/{naam}.pkl','wb'),4) if 0 else None
        for n,m in((0,dict(DAG,lucht=luchtd)),(1,dict(NACHT,lucht=luchtn))):
            im=schilder(l,m,lagen,ink);al=l.al.copy()
            if n and naam=='dorp':
                yy,xx=np.mgrid[0:H,0:W].astype(np.float32);xx=xx/S+X0;yy=yy/S+Y0;h=sum(np.exp(-np.hypot(xx-x,yy-y)/15)*.62+np.exp(-np.hypot(xx-x,yy-y)/46)*.16 for x,y in NACHT['halo']);h=np.clip(h,0,.95)
                kl=np.array([1,.70,.30]);al2=1-(1-al)*(1-h*.75);im=np.clip((1-(1-im)*(1-h[...,None]*kl))*al[...,None]+kl*(1-al[...,None]),0,1);al=al2
            bewaar(f'w/{naam}{n}.png',im,al)
        log(naam)
    if 'berg' in doe:af(bergen(),'berg',((15,.9),(7,.5),(3.4,.2)),.4,(.20,(.62,.78,.95),.20)[1:][:0] or (0,(.52,.66,.86),.22),(0,(.26,.13,.34),.25));af(heuvels(),'heuvel',((10,.8),(5,.4),(2.6,.15)),.6,(0,(.52,.66,.80),.10),(0,(.20,.11,.28),.15))
    if 'dorp' in doe:
        d=dorp();d.buig(scheef);S_,LL=snoer([(398,300),(600,520),(1010,520),(1204,318)],15);plakop(d,S_);NACHT['halo']=LL;af(d,'dorp',((11,.8),(5.5,.35),(2.6,.12)),.66)
