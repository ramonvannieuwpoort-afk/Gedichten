# inpakspel.py <map san-ramonte>: knipt, pakt en schrijft alle beelden (WebP) en doek.js met de maten
import json,sys,os;import numpy as np;from PIL import Image;from multiprocessing import Pool
U=sys.argv[1]+'/beeld';F=1.6;os.makedirs(U,exist_ok=True);D=dict(lagen={},plek={},vel={});werk=[]
def laag(n,x0,y0,s,q=84,alfa=True,ks=(0,1),bron='w'):
    Is=[Image.open(f'{bron}/{n}{k}.png') for k in ks];b=(0,0,*Is[0].size)
    if alfa:
        a=sum((np.array(i)[...,3]>3).astype(int) for i in Is)>0;ys,xs=np.where(a);b=(int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1)
    for i,k in zip(Is,ks):werk.append((i.crop(b) if alfa else i.convert('RGB'),f'{U}/{n}{k}.webp',q))
    D['lagen'][n]=[round(b[0]/s+x0,1),round(b[1]/s+y0,1),round((b[2]-b[0])/s,1),round((b[3]-b[1])/s,1)]
def zet(a):a[0].save(a[1],quality=a[2],method=5,alpha_quality=88)
laag('lucht',-60,-20,1.25,82,False)
for n in('berg','heuvel','dorp'):laag(n,-60,-20,1.25)
for i in range(3):laag(f'wolk{i}',0,0,1.25,80)
laag('voor',-200,640,1.0,80);laag('festa',0,380,1.25,84,True,(1,),'x');laag('bordstal',40,922,1.5,86,True,(0,1),'x')
for n in('pad','paddag','stal','ochtend','trat','albergo','albergodag','toren','torennacht','scuola','scuolanacht','rifugio'):werk.append((Image.open(f'x/bg-{n}.png').convert('RGB'),f'{U}/{n}.webp',82))
for p,ls in dict(piazza=(0,1),pad=(0,1),stal=(0,1),trat=(2,),albergo=(0,2),toren=(0,1),scuola=(0,1),rifugio=(2,)).items():
    D['plek'][p]=json.load(open(f'x/p-{p}.json'))
    for k in ls:werk.append((Image.open(f'x/p-{p}{k}.png'),f'{U}/p-{p}{k}.webp',86))
for v in('wij','vg1','vg2','vg3'):
    D['vel'][v]=json.load(open(f'w/{v}.json'))
    for k in(0,1,2):werk.append((Image.open(f'w/{v}{k}.png'),f'{U}/{v}{k}.webp',88))
K=json.load(open('w/klein.json'));x=y=r=0;W=512;pl={};d={}
for n in('rook','was0','was1','was2','duif'):
    bx,by,b,h,dx,dy=K[n];w,hh=int(b*F),int(h*F)
    if x+w>W:x=0;y+=r+2;r=0
    pl[n]=(x,y);d[n]=[round(v,2) for v in(x/F,y/F,w/F,hh/F,bx,by,dx,dy)];x+=w+2;r=max(r,hh)
for k in(0,1):
    A=Image.new('RGBA',(W,y+r));[A.paste(Image.open(f'w/k_{n}{k}.png'),p) for n,p in pl.items()];werk.append((A,f'{U}/klein{k}.webp',86))
D['vel']['klein']=dict(w=W/F,h=round((y+r)/F,2),d=d)
with Pool(4) as P:P.map(zet,werk)
open(sys.argv[1]+'/doek.js','w').write('/* Gemaakt door gereedschap/schilder/inpakspel.py: maten en opbouw van de geschilderde plekken */\nwindow.DOEK='+json.dumps(D,separators=(',',':'),ensure_ascii=False)+';\n')
