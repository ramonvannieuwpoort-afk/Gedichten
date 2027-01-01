# kamers.py: schildert de achtergronden van alle plekken: eigen muren en vloeren, daarop de spullen uit tekening.js, met extra aankleding
from auto import *
from plein import bez,stenen,tint,klimop,planken
import plein
K=(1.9,.95,.36)
BIN=dict(zon=(.80,.62,.46),hemel=(.34,.28,.34),bodem=(.14,.08,.05),schaduw=.75,gloed=.9)
NAC=dict(zon=(.24,.33,.64),hemel=(.18,.155,.33),bodem=(.06,.03,.05),schaduw=.7,gloed=.9)
DAGB=dict(zon=(1.25,1.02,.74),hemel=(.40,.42,.54),bodem=(.16,.10,.06),schaduw=.75)
BUI=dict(zon=(1.7,1.34,.86),hemel=(.42,.48,.70),bodem=(.16,.10,.06),schaduw=.85)
LICHT=dict(pad=NAC,paddag=BUI,stal=NAC,ochtend=DAGB,trat=BIN,albergo=BIN,albergodag=DAGB,toren=DAGB,torennacht=NAC,scuola=DAGB,scuolanacht=NAC,rifugio=BIN)
LAMP=dict(stal=1.5,ochtend=.25,trat=.9,albergo=.8,albergodag=.2,toren=.2,torennacht=.9,scuola=.15,scuolanacht=.9,rifugio=.85,pad=1.0,paddag=0)
BX=(0,0,1600,1000);R=random.Random(11)
u=R.uniform
def G_(z=0,**k):return Groep(z=z,**{**dict(rond=5,bol=0,bolr=30,vlek=.10,lijn=.8,grof=14,vuil=0),**k})
def vloer(y0,kl,n=7,lengte=300,rood=.10):
    "planken of tegels die naar voren breder worden"
    g=G_(vlek=.13,rond=4);g.vorm(f'M-20 {y0}H1620V1020H-20Z','#4a2e28',0);y=y0;h=(1000-y0)*.055
    for r in range(n+3):
        h*=1.27;x=-u(40,lengte)
        while x<1620:
            b=lengte*(.7+.1*r)*u(.75,1.25);g.vorm(f'M{x:.0f} {y+1:.0f}h{b-3:.0f}v{h-2.5:.0f}h{-b+3:.0f}Z',tint(R.choice(kl),rood),1.3);
            if h>18:
                for q in range(int(b/90)):xx=x+u(14,b-50);yy=y+u(.25,.75)*h;g.streep(f'M{xx:.0f} {yy:.0f}q{u(14,34):.0f} {u(-3,3):.1f} {u(40,70):.0f} 0','#3a2018',1.3,0,'opacity=".35"',eigen=False)
                for q in(6,b-9):g.ovaal(x+q,y+h*.3,1.8,1.5,'#3a2420',0,eigen=False);g.ovaal(x+q,y+h*.7,1.8,1.5,'#3a2420',0,eigen=False)
            x+=b
        y+=h
        if y>1010:break
    return g
def muurplank(y0,y1,kl,b=62,nerf='#2e1c20'):
    g=G_(vlek=.14,rond=5,vuil=.1);g.vorm(f'M-20 {y0}H1620V{y1}H-20Z','#2e1c20',0);x=-10
    while x<1610:
        w=b*u(.72,1.2);g.vorm(f'M{x:.0f} {y0}H{x+w-3:.0f}V{y1}H{x:.0f}Z',tint(R.choice(kl),.11),1.4)
        for q in range(2):
            xx=x+u(8,w-10);yy=u(y0,y1-90);g.streep(f'M{xx:.0f} {yy:.0f}q{u(-5,5):.0f} {u(30,60):.0f} 0 {u(70,130):.0f}',nerf,1.5,0,'opacity=".4"',eigen=False)
        if R.random()<.45:
            xx=x+w/2;yy=u(y0+20,y1-30);g.ovaal(xx,yy,5,8,nerf,0,op=.55,eigen=False);g.streep(f'M{xx-9:.0f} {yy-14:.0f}q-6 14 0 28M{xx+9:.0f} {yy-14:.0f}q6 14 0 28',nerf,1.3,0,'opacity=".4"',eigen=False)
        x+=w
    return g
def plafond(y,kl,balk='#6b4232'):
    g=G_(vlek=.14,rond=5);g.vorm(f'M-20-20H1620V{y}H-20Z','#2a1a20',0);h=y/5
    for i in range(5):
        x=-u(0,200)
        while x<1620:b=u(240,420);g.vorm(f'M{x:.0f} {i*h:.0f}h{b-3:.0f}v{h-2:.0f}h{-b+3:.0f}Z',tint(R.choice(kl),.1),1.3);x+=b
    a=G_(z=14,rond=7,bol=6,bolr=14,vlek=.14)
    for x in range(90,1600,236):a.vorm(f'M{x}-20h46v{y+18}h-46Z',tint(balk,.08),2.6);a.streep(f'M{x+12} 10V{y-10}M{x+30} 0V{y-40}','#3a2420',1.6,0,'opacity=".5"',eigen=False)
    return [g,a]
def stuc(y0,y1,c,plek,steenkl,n=7,stipkl=None):
    g=G_(vlek=.13,rond=4,bump=1.2,grof=20);g.vorm(f'M-20 {y0}H1620V{y1}H-20Z',c,0);s=G_(z=0,vlek=.12,rond=3)
    for x,y,b,h in plek:stenen(s,x,y,b,h,steenkl,15,30)
    return [g,s]
def lambri(y0,y1,c,c2,b=104):
    g=G_(z=5,rond=5,vlek=.13);g.vorm(f'M-20 {y0}H1620V{y1}H-20Z',c,0)
    for x in range(-4,1620,b):g.vorm(f'M{x+8} {y0+26}h{b-16}v{y1-y0-46}h{-b+16}Z',tint(c2,.06),2.2);g.vorm(f'M{x+20} {y0+38}h{b-40}v{y1-y0-70}h{-b+40}Z',tint(c,.06),1.6)
    a=G_(z=8,rond=5,bol=5,bolr=8);a.vorm(f'M-20 {y0-9}H1620V{y0+11}H-20Z','#b98552',2.4);a.vorm(f'M-20 {y1-16}H1620V{y1+3}H-20Z','#7a4a38',2.4);return [g,a]
def blokken(y0,y1,kl,rij=62,b0=120,rond=12):
    g=G_(vlek=.16,rond=9,bump=2.5,grof=16);g.vorm(f'M-20 {y0}H1620V{y1}H-20Z','#3a2c4a',0);y=y0;r=0
    while y<y1:
        x=-u(20,b0);h=rij*u(.9,1.08)
        while x<1620:
            b=b0*u(.65,1.3);q=min(rond,h/3);g.vorm(f'M{x+q:.0f} {y+2:.0f}h{b-2*q-4:.0f}q{q} 0 {q} {q}v{h-2*q-4:.0f}q0 {q}-{q} {q}h{-(b-2*q-4):.0f}q-{q} 0-{q}-{q}v{-(h-2*q-4):.0f}q0-{q} {q}-{q}Z',tint(R.choice(kl),.09),1.8);x+=b
        y+=h
    return g
def lijstje(g,x,y,b,h,c='#b98a3e',doek='#e9d6ae'):g.vorm(f'M{x} {y}h{b}v{h}h{-b}Z',c,2.6);g.vorm(f'M{x+8} {y+8}h{b-16}v{h-16}h{-b+16}Z',doek,1.8)
def wandlamp(g,x,y,lamp,r=170):
    g.streep(f'M{x} {y+30}q-2-16 0-24','#c98f3a',5,2);g.vorm(f'M{x-16} {y+8}L{x-9} {y-18}H{x+9}L{x+16} {y+8}Z','#ffe2a0',2.4,gloed='#f0a850');lamp.append((x,y,r))
def vat(g,x,y,s=1):
    f=lambda a,b:f'{x+a*s:.0f} {y+b*s:.0f}';g.vorm(f'M{f(-40,0)}C{f(-54,-34)} {f(-54,-70)} {f(-40,-104)}H{x+40*s:.0f}C{f(54,-70)} {f(54,-34)} {f(40,0)}Z','#a9713f',2.8)
    for q in(-24,-8,8,24):g.streep(f'M{f(q*.9,-2)}C{f(q*1.25,-34)} {f(q*1.25,-70)} {f(q*.9,-102)}','#6e4324',2,0,eigen=False)
    for q in(-84,-20):g.streep(f'M{f(-47,q)}Q{f(0,q+9)} {f(47,q)}','#6a6a7c',7*s,2)
def kist(g,x,y,b,h,c='#a87a48'):
    g.vorm(f'M{x} {y}h{b}v{h}h{-b}Z','#4a3024',2.6)
    for i in range(3):g.vorm(f'M{x+3} {y+3+i*h/3:.0f}h{b-6}v{h/3-5:.0f}h{-b+6}Z',tint(c,.1),1.8)
    g.vorm(f'M{x+2} {y+2}h12v{h-4}h-12ZM{x+b-14} {y+2}h12v{h-4}h-12Z',tint(c,.08),2)
# ---------- uitzicht door de ramen: echte lucht en bergen van het plein ----------
RUIT=dict(stal=(760,300,200,150,[860],[],1),ochtend=(760,300,200,150,[860],[],0),scuola=(1160,300,170,220,[1245],[410],0),scuolanacht=(1160,300,170,220,[1245],[410],1),rifugio=(560,250,500,290,[810],[395],1),toren=(1440,560,140,200,[1510],[660],0),torennacht=(1440,560,140,200,[1510],[660],1))
def uitzicht(n,im,S_):
    from PIL import Image
    if n not in RUIT:return im
    x,y,b,h,vx,hy,k=RUIT[n];q=None
    for f in('lucht','berg','heuvel'):
        i=Image.open(f'w/{f}{k}.png').convert('RGBA');q=i if q is None else Image.alpha_composite(q,i)
    br=720 if b<300 else 1000;br=min(br,600*b/h);hg=br*h/b;cx=840;by=640;q=q.crop([int((v)*1.25) for v in(cx-br/2+60,by-hg+20,cx+br/2+60,by+20)]).resize((int(b*S_),int(h*S_)),Image.LANCZOS);q=np.asarray(q.convert('RGB')).astype(np.float32)/255
    if n=='rifugio':
        for a,c in((150,258),(166,266),(184,257),(203,265),(220,258),(238,268)):
            yy,xx=np.mgrid[0:q.shape[0],0:q.shape[1]];d=np.hypot(xx/S_-a,yy/S_-c);q=1-(1-q)*(1-np.clip(np.exp(-d/2.2)+.35*np.exp(-d/10),0,1)[...,None]*np.array([1,.8,.4]))
    yy,xx=np.mgrid[0:q.shape[0],0:q.shape[1]].astype(np.float32);xx=xx/S_;yy=yy/S_;m=np.clip((np.minimum(np.minimum(xx,b-xx),np.minimum(yy,h-yy))-6)/2,0,1)
    for v in vx:m*=np.clip((abs(xx+x-v)-6.5)/2,0,1)
    for v in hy:m*=np.clip((abs(yy+y-v)-6.5)/2,0,1)
    gl=np.clip(1-abs((xx+yy*.6)%(b*.9)-b*.3)/26,0,1)*.13;q=q*(1-gl[...,None])+gl[...,None];X,Y=int(x*S_),int(y*S_);d=im[Y:Y+q.shape[0],X:X+q.shape[1]];im[Y:Y+q.shape[0],X:X+q.shape[1]]=d*(1-m[...,None])+q*m[...,None];return im
# ---------- per plek ----------
def b_stal(n,lamp):
    L=plafond(178,['#6a4a42','#745048','#5e4038'],'#5a3830')+[muurplank(200,752,['#8a6252','#7c5548','#94705a','#6f4a40'],66),vloer(740,['#9a7450','#8c6644','#a8815a'],6,420)]
    s=G_(z=2,rond=2,vlek=.05)
    for i in range(240):
        x,y=u(-10,1610),u(752,1000);s.streep(f'M{x:.0f} {y:.0f}l{u(-34,34):.0f} {u(-9,9):.0f}',tint(R.choice(['#e6bd68','#c99a4c','#f3d68c','#b08038']),.05),u(2.4,4.6),0)
    d=G_(z=12,rond=4,vlek=.12);d.streep('M640 300V548','#a8763e',9,2.6);d.streep('M622 300V262M640 300V254M658 300V262M622 298H658','#8a8c9c',5,2.2)  # hooivork
    for q in range(4):d.streep(f'M1180 {300+q*7}a34 42 0 1 0 2 0','#c9a468',7,2.2)
    d.streep('M1180 300V270','#8a8c9c',6,2)
    d.streep('M430 300C414 340 424 372 446 372C468 372 478 340 462 300','#8a8c9c',11,3)
    vat(d,1010,748,.95);kist(d,880,672,92,76);kist(d,896,612,70,58,'#96693c')
    w=G_(z=0,rond=1,vlek=0,lijn=0)
    for x0,y0,q in((376,232,1),(1058,232,-1),(1598,232,-1)):
        for a in(8,28,50,72,86):w.streep(f'M{x0} {y0}L{x0+q*78*math.sin(math.radians(a)):.0f} {y0+78*math.cos(math.radians(a)):.0f}','#e9e2ee',1.2,0,'opacity=".5"',eigen=False)
        for r in(24,44,64):w.streep(f'M{x0} {y0+r}Q{x0+q*r*.55:.0f} {y0+r*.55:.0f} {x0+q*r} {y0}','#e9e2ee',1.1,0,'opacity=".45"',eigen=False)
    h=G_(z=10,rond=14,bol=26,bolr=70,vlek=.22,bump=6,grof=8)
    h.vorm('M1090 884C1096 800 1150 742 1214 720C1250 664 1330 622 1392 634C1462 640 1530 700 1560 760C1590 800 1600 850 1596 888C1440 910 1230 908 1090 884Z','#dcae58',2.4);h.vorm('M1120 890C1150 820 1230 790 1300 806C1380 770 1500 800 1560 892Z','#e8c070',0)
    a=G_(z=2,rond=1.6,vlek=.08,lijn=.55)
    for i in range(900):
        x=u(1086,1600);t=(x-1345)/262;top=640+250*abs(t)**2.3
        y=top+(898-top)*R.random()**.8;q=u(-1.1,1.1)+t*.9;ll=u(16,40);a.streep(f'M{x:.0f} {y:.0f}q{math.cos(q)*ll*.5:.0f} {math.sin(q)*ll*.5-5:.0f} {math.cos(q)*ll:.0f} {math.sin(q)*ll:.0f}',tint(R.choice(['#f6dc92','#e2b65c','#c08e3e','#a87430','#ffeab0']),.06),u(2,3.8),.5)
    return L+[s],[d,w,h,a],'M0 176H1600V226H0Z'
def b_trat(n,lamp):
    L=plafond(190,['#7a5040','#85584a','#6e4638'],'#6b4030')+stuc(200,760,'#eebb74',[(560,520,110,70),(900,262,90,50),(1290,300,120,80),(1530,500,130,90),(700,250,70,40),(440,350,60,50),(1010,560,90,50)],['#c4764e','#b5664a','#d08a60','#a85c44'])+lambri(612,746,'#8a4e3e','#9c5c48',86)+[vloer(740,['#b5683f','#a65c3a','#c27a4c','#9a5236'],6,150,.12)]
    d=G_(z=12,rond=5,bol=6,bolr=12,vlek=.1);d.streep('M500 452H780','#5a3a30',7,2.4)
    for x,r in((530,24),(586,19),(640,27),(698,17),(748,21)):d.streep(f'M{x} 454V{480}','#7a4a2c',5,2);d.ovaal(x,480+r,r,r,'#d07a42',2.8);d.ovaal(x,480+r,r*.68,r*.68,'#e69a5c',0,eigen=False)
    vat(d,505,744,1.0);vat(d,596,744,.82);d.vorm('M500 690h12v10h-12z','#3a2a30',1.6)
    lijstje(d,1500,330,74,92,'#b98a3e','#7fa3b0');d.vorm('M1508 404L1530 366L1544 384L1554 372L1566 404Z','#8a7fb4',1.4);lijstje(d,1306,296,56,66,'#8a5738','#e9c9a0');d.ovaal(1334,326,13,16,'#b5735a',1.6)
    d.vorm('M1290 250q20 10 0 40q-20-20 0-40','#7fa35f',1.6);wandlamp(d,1268,440-60,lamp,150)
    return L,[d],'M0 176C500 200 1100 160 1600 182V238C1100 216 500 252 0 232Z'
def b_albergo(n,lamp):
    L=plafond(178,['#8a6a58','#7f6050','#957462'],'#6a3e38')+stuc(200,640,'#4f9a90',[],[]);p=G_(vlek=.05,rond=2,lijn=.3)
    for i in range(27):
        x=i*62+10;p.vorm(f'M{x} 200h24V625h-24Z','#5aa79c',0,eigen=False)
        for j in range(8):
            y=232+j*54+(i%2)*27;p.vorm(f'M{x+12} {y-11}C{x+20} {y-5} {x+20} {y+5} {x+12} {y+11}C{x+4} {y+5} {x+4} {y-5} {x+12} {y-11}Z','#e0c584',0,'opacity=".75"',eigen=False);p.streep(f'M{x+5} {y}q-7-4-8-11M{x+19} {y}q7-4 8-11','#e0c584',1.6,0,'opacity=".6"',eigen=False)
    L+=[p]+lambri(624,750,'#7d463e','#935850')+[vloer(745,['#c48a58','#b87e50','#d09a68','#a87046'],6,240)]
    d=G_(z=10,rond=5,bol=6,bolr=12,vlek=.1);wandlamp(d,818,300,lamp,150);wandlamp(d,1122,300,lamp,150);wandlamp(d,346,330,lamp,140)
    lijstje(d,1146,330,62,80,'#c98a3e','#8fb5c9');d.vorm('M1154 402L1176 358L1200 402Z','#7a6fa8',1.4);d.vorm('M40 330h46v60h-46z','#c98a3e',2.4);d.vorm('M46 336h34v48h-34z','#dfe9e6',1.6)
    d.vorm('M316 744L322 660H360L366 744Z','#3f6a7c',2.8);d.streep('M334 664L322 590q-2-16 14-14M348 664L352 600','#a8442f',7,2.4)
    return L,[d],'M330 1000L420 860H1130L1260 1000Z'
def b_toren(n,lamp):
    L=[blokken(-10,800,['#7a6698','#8a76a6','#6c5a88','#9484ae','#806a90'],62,128),vloer(790,['#9a6a50','#8c5e48','#a8785a'],5,330)]
    s=G_(z=2,rond=3,lijn=.6,vlek=.06);klimop(s,[(1600,180),(1560,300),(1590,460),(1550,560)],150,30);klimop(s,[(0,200),(40,300),(10,420)],90,26)
    d=G_(z=14,rond=5,bol=5,bolr=10,vlek=.12);d.streep('M1290 470C1300 600 1276 700 1292 786','#d9b47a',9,2.6);[d.streep(f'M{1284+q%2*8} {490+q*26}l10 9','#a8814a',2.4,0,eigen=False) for q in range(11)];d.streep('M1292 786q-26 22 0 30q30-8 4-26','#d9b47a',9,2.6)
    return L+[s],[d],None
def b_scuola(n,lamp):
    L=plafond(178,['#a87f58','#9c7450','#b48a62'],'#7a5038')+stuc(200,612,'#f0d8a4',[(1120,560,80,40),(300,250,70,40),(1350,470,60,34)],['#c98a62','#b87a58'])+lambri(604,750,'#6f9a80','#7fab90',96)+[vloer(745,['#c9925e','#bd8654','#d6a06c','#b07a4a'],6,300)]
    d=G_(z=8,rond=3,vlek=.07)
    d.streep('M370 250C600 282 1000 282 1340 250','#8a5738',2.4,0)
    for i,t in enumerate('ABCDEFGHILMNOPQRSTUVZ'):
        x=392+i*45.5;y=252+22*math.sin(math.pi*(x-370)/970);d.vorm(f'M{x-16:.0f} {y:.0f}h32v24l-16 10l-16-10z',['#e9665c','#f0c658','#5fae8a','#6a9ad0','#f3e7cf'][i%5],1.8);d.tekst(x,y+21,t,20,'#3a2117' if i%5 in(1,4) else '#fff8e6')
    d.streep('M1080 560V620','#8a5738',0.1,0,eigen=False)
    for i,c in enumerate(('#d9534f','#4a7cc4','#e0b04a')):
        x=300-0+0*i
    d.streep('M1086 636H1376','#8a5738',8,2.4)
    for i,c in enumerate(('#d9534f','#4a7cc4','#e0b04a')):d.vorm(f'M{1116+i*92-8} 640C{1116+i*92-26} 670 {1116+i*92-26} 700 {1116+i*92-20} 716H{1116+i*92+22}C{1116+i*92+26} 690 {1116+i*92+22} 664 {1116+i*92+8} 640Z',c,2.6)
    for i,(x,y,t) in enumerate(((30,300,0),(104,330,1),(36,410,2))):lijstje(d,x,y,58,62,'#f6ecd6',['#a9d6e6','#f6d98a','#f0b0a0'][t]);d.vorm(f'M{x+12} {y+46}l14-22l12 12l8-8v18z',['#6aa860','#d9534f','#4a7cc4'][t],0)
    return L,[d],'M0 176H1600V226H0Z'
def b_rifugio(n,lamp):
    g=G_(vlek=.15,rond=16,vuil=0);g.vorm('M-20-20H1620V760H-20Z','#3a2420',0);y=60
    while y<750:
        h=u(50,60);x=-u(0,300)
        while x<1620:
            b=u(420,760);g.vorm(f'M{x:.0f} {y:.0f}h{b-4:.0f}v{h-3:.0f}h{-b+4:.0f}Z',tint(R.choice(['#a8693f','#b5764a','#9a5e38','#c08254']),.07),1.8)
            for q in range(5):xx=x+u(20,b-120);yy=y+u(.2,.8)*h;g.streep(f'M{xx:.0f} {yy:.0f}q{u(30,60):.0f} {u(-4,4):.0f} {u(80,120):.0f} 0','#4a2a1c',1.5,0,'opacity=".4"',eigen=False)
            if R.random()<.6:xx=x+u(60,b-60);g.ovaal(xx,y+h/2,11,7,'#6a3e26',1.2,op=1);g.ovaal(xx,y+h/2,5,3,'#4a2a1c',0,eigen=False)
            x+=b
        y+=h
    L=[g,vloer(745,['#b07a4e','#a46e44','#bd8a5a','#96623c'],6,340)]
    d=G_(z=12,rond=5,bol=5,bolr=10,vlek=.1)
    for i in range(5):
        for j in range(5-i):x=372+j*33+i*16;yy=728-i*28;d.ovaal(x,yy,16,15,tint('#a86c42',.1),2.4);d.ovaal(x,yy,11,10,'#e6bd88',1.2);d.ovaal(x,yy,5,4.6,'#c9965e',0,eigen=False)
    d.vorm('M1180 300h190v150q-95 26-190 0z','#c9434a',2.8);[d.streep(f'M1180 {y_}q95 22 190 0',c,w,0,eigen=False) for y_,c,w in((326,'#f6e6c8',10),(350,'#3f6a8c',14),(376,'#f6e6c8',8),(404,'#e0b04a',12),(430,'#f6e6c8',7))];d.streep('M1170 298H1380','#7a4a2c',8,2.6)
    for x in(440,492):d.streep(f'M{x} 300C{x-26} 330 {x-24} 400 {x} 432C{x+24} 400 {x+26} 330 {x} 300M{x-18} 350H{x+18}M{x-18} 384H{x+18}M{x-9} 316L{x+9} 420M{x+9} 316L{x-9} 420','#c98a4a',5,2)
    d.streep('M1430 300q-30-50-10-80M1500 300q30-50 10-80M1420 262l-26-14M1510 262l26-14','#e0c49a',9,2.8);d.vorm('M1440 296h50l-8 44q-17 14-34 0z','#a8703e',2.6)
    wandlamp(d,1110,330,lamp,170);d.vorm('M470 986C620 940 980 940 1130 986L1160 1020H440Z','#a83c44',2.8);d.vorm('M520 990C650 956 950 956 1080 990L1090 1020H510Z','#e0b46a',2);d.vorm('M560 996C680 968 920 968 1040 996L1046 1020H556Z','#3f6a7c',2)
    return L,[d],'M0 140L800 20L1600 140V196L800 80L0 196Z'
BASIS=dict(stal=b_stal,ochtend=b_stal,trat=b_trat,albergo=b_albergo,albergodag=b_albergo,toren=b_toren,torennacht=b_toren,scuola=b_scuola,scuolanacht=b_scuola,rifugio=b_rifugio)
STRAAL=dict(ochtend=[(755,300,205,150,-240,520)],scuola=[(1160,300,170,220,-330,520)],toren=[(1440,560,140,200,-420,330)],albergodag=[(115,420,160,150,300,480)])
def maak(n,J,S_=1.25):
    R.seed(11);rnd.seed(7);w,h=int(1600*S_),int(1000*S_);lamp=[];l=Laag(w,h,BX,S_);bg=J['bg'][n];mu,dec,start=BASIS[n](n,lamp)
    if start is None:start_i=next(i for i,v in enumerate(bg) if v.get('r') and v['m'][4] in(360,))
    else:start_i=next(i for i,v in enumerate(bg) if v.get('d')==start)
    for v in bg[:start_i]:groepen([v],J['defs'],lamp=lamp)
    for g in mu:l.plak(g)
    for g in groepen(bg[start_i:],J['defs'],per=14,diep=12,lamp=lamp,o=dict(vlek=.11)):l.plak(g)
    for g in dec:l.plak(g)
    return l,lamp
def naar(n,l,lamp,S_=1.25):
    m=dict(LICHT[n]);m['lampen']=[(x,y,r*1.15,K,LAMP[n]*(1 if r>200 else .9)) for x,y,r in lamp];im=schilder(l,m,((9,.7),(4.5,.3),(2.4,.12)),.66)
    im=uitzicht(n,im,S_);h,w=l.al.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);x=xx/S_;y=yy/S_;v=np.clip(1.10-.42*((x-800)/900)**2-.30*((y-560)/640)**2*(y<560)-.12*((y-560)/440)**2*(y>560),.5,1.08);im=im*v[...,None]
    for a,b,bw,bh,dx,dy in STRAAL.get(n,[]):
        q=raster(f'<path d="M{a} {b}H{a+bw}L{a+bw+dx} {b+bh+dy}H{a+dx-60}L{a} {b+bh}Z" fill="#fff"/>',w,h,BX)[...,3];q=cv2.GaussianBlur(q,(0,0),16)*np.clip(1.1-(y-b)/(bh+dy)*.75,0,1);im=1-(1-im)*(1-(q*.30)[...,None]*np.array([1,.88,.6]))
    if n in('stal','torennacht','scuolanacht'):im=im*np.array([1.0,1.0,1.04])
    return np.clip(im,0,1)
if __name__=='__main__':
    J=json.load(open('x/alles.json'))
    for n in sys.argv[1:]:
        l,lamp=maak(n,J);bewaar(f'x/bg-{n}.png',naar(n,l,lamp));print(n,len(lamp),flush=True)
