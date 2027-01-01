# feest.py: lampions, vlaggetjes en het bord naar de stal (losse plaatjes bij het plein)
from auto import *;from figuren import NACHTF,DAGF
J=json.load(open('x/alles.json'));S=1.25
l=J['bg']['festa'][len(J['bg']['piazza']):];B=(0,380,1260,300);L=Laag(int(B[2]*S),int(B[3]*S),B,S);lam=[]
for v in l:
    if v['f']=='url(#glow)':lam.append(v)
K=['#f5d04e','#21a6a0','#f7ead2','#e3594f']
g=Groep(z=0,rond=3,bol=6,bolr=12,vlek=.06,lijn=.9);T=[];v0=l[0];g.streep(v0['d'],'#3b2a44',3.2,0)
for v in l[1:]:
    if v['f'] in('url(#glow)','none'):continue
    if 'A16' in v['d']:
        x,y,r,q=v['e']
        if x>1120:continue
        g.ovaal(x,y,17,20,v['f'],2.4,gloed=v['f']);g.vorm(f'M{x-7} {y-22}h14v6h-14z','#4a3a40',1.4);g.vorm(f'M{x-6} {y+17}h12v5h-12z','#4a3a40',1.2);T+=[f'M{x-15} {y-7}Q{x} {y-2} {x+15} {y-7}M{x-15} {y+6}Q{x} {y+11} {x+15} {y+6}']
    elif v['f'].startswith('#'):g.vorm(v['d'],v['f'],2)
L.plak(g);t=Groep(z=0,rond=1,vlek=0,lijn=.3);[t.streep(d,'#5a3040',1.3,0,'opacity=".45"',eigen=False) for d in T];L.plak(t);m=dict(NACHTF,gloed=.75);im=schilder(L,m,((5,.5),(2.6,.18)),.7)
A=L.al.copy();yy,xx=np.mgrid[0:L.h,0:L.w].astype(np.float32);xx=xx/S+B[0];yy=yy/S+B[1];G=np.zeros_like(A)
for v in lam[:-1]:x,y,r,q=v['e'];G=np.maximum(G,.5*np.exp(-((xx-x)**2+(yy-y)**2)/1100))
al=np.maximum(A,G);im=(im*A[...,None]+np.array([1,.72,.35])*(np.maximum(0,al-A))[...,None])/np.maximum(al,1e-3)[...,None];bewaar('x/festa1.png',im,al)
sh=dict(f='#a86c42',k=INKT,w=5,o=1,m=[1,0,0,1,-960,26],d='M1010 905H1150L1176 929L1150 953H1010Z')
B=(40,922,186,66);L=Laag(int(B[2]*1.5),int(B[3]*1.5),B,1.5)
for g in groepen([sh,dict(m=[1,0,0,1,0,0],s='<text x="128" y="965" font-size="27" fill="#ffe9c0">La stalla</text>')],'',per=5,diep=3,fig=True):L.plak(g)
for k,m in((0,DAGF),(1,NACHTF)):bewaar(f'x/bordstal{k}.png',schilder(L,m,((5,.5),(2.6,.18)),.8),L.al)
