# leven.py: wolken, was, kat, duiven, rook en planten vooraan
from verf import *;from plein import wolk,DAG,NACHT,tint,klimop;import json,sys
F=1.6
def los(naam,l,lagen=((6,.5),(3,.2)),ink=.7,d=DAG,n=NACHT):
    for k,m in((0,d),(1,n)):bewaar(f'w/{naam}{k}.png',schilder(l,m,lagen,ink),l.al)
doe=sys.argv[1:] if sys.argv[0].endswith('leven.py') else []
if 'wolk' in doe:
    WD=dict(zon=(1.5,1.34,1.05),hemel=(.62,.72,.95),schaduw=.5);WN=dict(zon=(.36,.34,.66),hemel=(.13,.11,.27),bodem=(.55,.22,.20),schaduw=.5)
    for i,(z,b,h) in enumerate(((3,430,120),(8,300,86),(21,230,62))):los(f'wolk{i}',wolk(z,b,h,'#f6ead8'),((12,.7),(6,.3)),0,WD,WN)
if 'klein' in doe:
    NL=dict(NACHT,hemel=(.16,.14,.32),lampen=[(0,40,160,(1.9,.95,.34),.5)])
    J={}
    def doos(naam,box,gs,draai=(0,0)):
        l=Laag(int(box[2]*F),int(box[3]*F),box,F);[l.plak(g) for g in gs];los('k_'+naam,l,((5,.5),(2.6,.18)),.8,DAG,NL);J[naam]=[*box,*draai]
    G=lambda z=3,**k:Groep(z=z,**{**dict(rond=3,bol=5,bolr=12,vlek=.06,grof=9,lijn=.95),**k})
    knijp=lambda g,x:g.vorm(f'M{x-3}-5h6v14h-6z','#c98d4f',1.4)
    # was: draaipunt is het touw (y=0)
    a=G();a.vorm('M-28 2L-46 22L-34 36L-25 28C-24 50-26 66-27 80H27C26 66 24 50 25 28L34 36L46 22L28 2C14 10-14 10-28 2Z','#f2e6d0',2.8);[a.vorm(f'M-26 {y}C-10 {y+4} 10 {y+4} 26 {y}V{y+8}C10 {y+12}-10 {y+12}-26 {y+8}Z','#3f7fae',0,eigen=False) for y in(30,48,66)];knijp(a,-24);knijp(a,24);doos('was0',(-54,-10,108,104),[a])
    a=G();a.vorm('M-24 2H24C26 30 30 56 27 84H6L1 34L-5 84H-27C-30 56-26 30-24 2Z','#5b7fb4',2.8);a.vorm('M-24 2H24V11H-24Z','#4b6a9a',1.6);a.streep('M0 11V34','#3a5580',2,0,eigen=False);knijp(a,-20);knijp(a,20);doos('was1',(-36,-10,72,104),[a])
    a=G();a.vorm('M-34 2C-12 7 12 7 34 2L32 62C12 70-12 58-33 66Z','#d9534f',2.8);[a.vorm(f'M{x}-9h11v90h-11z','#f6e6cc',0,eigen=False) if 0 else a.streep(f'M{x} 6C{x+2} 26 {x-2} 44 {x} 60','#f6e6cc',7,0,eigen=False) for x in(-20,0,20)];knijp(a,-29);knijp(a,29);doos('was2',(-44,-10,88,86),[a])
    # kat op de rand, zittend
    a=G(4,bol=9,bolr=16);a.vorm('M-17 0C-24-22-14-44 2-46C16-46 22-20 20 0C10 4-8 4-17 0Z','#d98a3c',2.6);[a.streep(p,'#a85d22',3.2,0,eigen=False) for p in('M-19-16q8 2 12 0','M-17-26q8 2 11 0','M-11-36q6 2 9 0')];a.vorm('M4-2C2-12 4-22 10-28C16-20 17-10 15 0Z','#f6e3c6',1.6);a.ovaal(5,0,7,4,'#e6a057',1.8);a.ovaal(15,0,7,4,'#e6a057',1.8)
    b=G(3,bol=8,bolr=13);b.vorm('M-10-58L-9-78L2-69C6-70 11-70 15-69L25-78L26-57C28-44 18-36 8-36C-3-36-12-44-10-58Z','#e0954a',2.6);b.vorm('M0-46C4-50 13-50 17-46C17-39 12-37 8-37C4-37 0-40 0-46Z','#f9ead0',0,eigen=False);b.vorm('M5-48h7l-3.5 4z','#c9585a',1.2);[b.streep(p,'#a85d22',2.4,0,eigen=False) for p in('M8-68v7','M2-67v5','M14-67v5')];b.streep('M8-44q-4 4-7 1M8-44q4 4 7 1','#5b3020',1.5,0,eigen=False);doos('kat',(-32,-86,66,94),[a,b])
    a=Groep(0,rond=1,lijn=.6,vlek=0);[(a.ovaal(x,-54,3.6,4.4,'#d9e27a',1.5),a.ovaal(x,-54,1.3,3.6,'#22182a',0,eigen=False)) for x in(2,15)];doos('katoog',(-8,-64,32,20),[a],(8,-54))
    a=G(3,bol=5,bolr=7);a.streep('M0 0C-16 4-26-4-24-18C-23-26-16-28-14-22','#d98a3c',9,3.4);a.streep('M-24-18C-23-26-16-28-14-22','#8f4d1c',8.5,0,eigen=False);doos('staart',(-38,-36,48,48),[a])
    a=G(3,bol=8,bolr=12);a.vorm('M-24-12L-38-18L-34-8L-22-4C-10 2 10 0 15-12C18-20 17-26 20-30L30-28L20-35C12-38 5-32 4-24C-6-26-16-22-24-12Z','#98a2bd',2.6);a.vorm('M-22-12C-14-20-4-20 4-16C0-8-12-4-22-8Z','#707c9c',1.8);a.ovaal(17,-31,1.8,1.8,'#2b1c30',0,eigen=False);a.streep('M8-26q5 4 9 1','#5f9a86',4,0,eigen=False);a.streep('M-2 0v8M5 0v8','#d9744a',2.4,1);doos('duif',(-44,-44,82,56),[a])
    a=G(2,lijn=0,bol=14,bolr=20,vlek=.1);[a.ovaal(x,y,r,r,'#f1e9e6',0) for x,y,r in((0,0,17),(-14,5,12),(14,4,13),(4,-10,13))];doos('rook',(-34,-32,68,62),[a])
    json.dump(J,open('w/klein.json','w'))
if 'voor' in doe:
    # donkere planten vooraan, geven diepte
    l=Laag(int(2000*1.0),int(420*1.0),(-200,640,2000,420),1.0);r=random.Random(5)
    for z,n,kl in((18,2,('#2c5f45','#3a7450')),(14,3,('#3f7d4a','#57944f'))):
        g=Groep(z=z,rond=5,bol=3,bolr=8,vlek=.1)
        for bx,ri in((-90,1),(1700,-1)):
            for i in range(11*n//2):
                hk=r.uniform(-.15,1.25)*ri;L=r.uniform(150,300);x0=bx+r.uniform(-90,60);y0=1070;tx=x0+math.sin(hk)*L;ty=y0-math.cos(hk)*L;nx,ny=math.cos(hk)*L*.13,math.sin(hk)*L*.13;q=L*.25*ri
                g.vorm(f'M{x0:.0f} {y0}C{x0-nx*1.6:.0f} {y0-L*.35-ny:.0f} {tx-nx-q*.3:.0f} {ty-ny+L*.25:.0f} {tx+q*.4:.0f} {ty+abs(q)*.5:.0f}C{tx+nx:.0f} {ty+ny+L*.32:.0f} {x0+nx*1.6:.0f} {y0-L*.3+ny:.0f} {x0:.0f} {y0}Z',tint(r.choice(kl),.1),3);g.streep(f'M{x0:.0f} {y0}C{x0:.0f} {y0-L*.35:.0f} {tx-q*.1:.0f} {ty+L*.3:.0f} {tx+q*.3:.0f} {ty+abs(q)*.5:.0f}','#7fb36a',2,0,eigen=False)
        l.plak(g)
    g=Groep(z=10,rond=4,bol=5,bolr=9,vlek=.06)
    for bx in(-120,-60,-10,1640,1690,1735):
        x,y=bx+r.uniform(-14,14),880+r.uniform(-40,60)
        for k in range(6):g.ovaal(x+13*math.cos(k*1.047),y+13*math.sin(k*1.047),9.5,9.5,r.choice(['#e8475f','#f0708a','#ffb04a']),2)
        g.ovaal(x,y,7,7,'#ffe28a',2)
    l.plak(g);los('voor',l,((8,.6),(4,.25)),.7,dict(DAG,zon=(.75,.62,.45),hemel=(.34,.40,.58)),dict(NACHT,hemel=(.06,.055,.16),lampen=[(330,800,300,(1.9,.95,.34),.35),(1380,760,300,(1.9,.95,.34),.3)]))
