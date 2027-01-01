# inpak.py: knipt de lagen bij, pakt de kleine dingen samen en schrijft alles als WebP
import json,sys,re;import numpy as np;from PIL import Image
U=sys.argv[1];J=json.load(open('w/figuren.json'));K=json.load(open('w/klein.json'));F=1.6;uit={}
def laag(n,x0,y0,s,q=84,alfa=True):
    for k in(0,1):
        I=Image.open(f'w/{n}{k}.png')
        if alfa:
            if k==0:
                a=np.array(I)[...,3]>3;a1=np.array(Image.open(f'w/{n}1.png'))[...,3]>3;a|=a1;ys,xs=np.where(a);b=(int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1)
            I=I.crop(b)
        else:b=(0,0,*I.size);I=I.convert('RGB')
        I.save(f'{U}/beeld/{n}{k}.webp',quality=q,method=6,alpha_quality=85)
    uit[n]=[round(b[0]/s+x0,1),round(b[1]/s+y0,1),round((b[2]-b[0])/s,1),round((b[3]-b[1])/s,1)]
laag('lucht',-60,-20,1.25,82,False)
for n in('berg','heuvel','dorp'):laag(n,-60,-20,1.25)
for i in range(3):laag(f'wolk{i}',0,0,1.25,80)
laag('voor',-200,640,1.0,80)
plek={};x=0;y=round(J['h']*F)+2;r=0;W=round(J['w']*F)
for n,(bx,by,b,h,dx,dy) in K.items():
    w,hh=int(b*F),int(h*F)
    if x+w>W:x=0;y+=r+2;r=0
    plek[n]=(x,y);J['d'][n]=[round(v,2) for v in(x/F,y/F,w/F,hh/F,bx,by,dx,dy)];x+=w+2;r=max(r,hh)
H=y+r
for k in(0,1):
    A=Image.new('RGBA',(W,H));A.paste(Image.open(f'w/figuren{k}.png'),(0,0))
    for n,p in plek.items():A.paste(Image.open(f'w/k_{n}{k}.png'),p)
    A.save(f'{U}/beeld/figuren{k}.webp',quality=88,method=6,alpha_quality=92)
J['h']=round(H/F,2);J['lagen']=uit;open(f'{U}/maten.js','w').write('window.MATEN='+json.dumps(J,separators=(',',':'))+';\n');print(W,H,uit)
