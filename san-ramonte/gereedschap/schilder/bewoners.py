# bewoners.py: de dorpelingen, recht van voren, in losse delen met vijf gezichten (zelfde opbouw als Gino)
import figuren as fg
from figuren import *
GINO=[k for k in D if k[:2]=='g_'];pl=dict(rond=1.5,bol=0,vlek=.03,lijn=.8)
def gz(n,cx,cy,dx,oog,wenk,ww=3.6,mx=0,my=0,draai=(0,0),r=6,bril=None,k=1,wimper=False,mk='#7a2f38',blosy=14):
    "ogen, monden en blosjes; (cx,cy) tussen de ogen, mond op my"
    def o(naam,w,soort):
        a=Groep(0,**pl)
        for q in(-1,1):
            x=cx+q*dx
            if soort=='open':
                a.ovaal(x,cy,r,r*1.18,'#fffaf0',2);a.ovaal(x,cy+.6,r*.5,r*.62,oog,0,eigen=False);a.ovaal(x,cy+.6,r*.28,r*.38,'#1d1426',0,eigen=False);a.ovaal(x-1.2,cy-1.6,1.1,1.3,'#fff',0,eigen=False);a.streep(f'M{x-r} {cy-r*.5}C{x-r*.5} {cy-r*1.5} {x+r*.5} {cy-r*1.5} {x+r} {cy-r*.5}','#4a2f38',2.2,0,eigen=False)
                if wimper:a.streep(f'M{x+q*r*.9} {cy-r*.6}l{q*3.4}-3M{x+q*r*.5} {cy-r*1.1}l{q*2.4}-3.4','#3a2030',1.8,0,eigen=False)
            elif soort=='dicht':a.streep(f'M{x-r} {cy+1}q{r} 5 {2*r} 0','#5b2f35',2.6,0,eigen=False)
            else:a.streep(f'M{x-r} {cy+2}q{r}-8.5 {2*r} 0','#5b2f35',2.9,0,eigen=False)
        b=g(1,rond=3,bol=3,bolr=4,vlek=.05)
        for q in(-1,1):
            x=cx+q*dx;i,u=w;y=cy-r*1.2-6;b.streep(f'M{x-q*(r+1)} {y+i}Q{x} {y-3+min(i,u)*.5} {x+q*(r+1)} {y+u}',wenk,ww,1.2)
        L=[a,b]
        if bril:
            c=Groep(0,**pl);c.streep(''.join(f'M{cx+q*dx-r-4} {cy}a{r+4} {r+4} 0 1 0 {2*r+8} 0a{r+4} {r+4} 0 1 0 {-2*r-8} 0' for q in(-1,1))+f'M{cx-dx+r+4} {cy-2}q{dx-r-4}-5 {2*(dx-r-4)} 0',bril,2.6,1);L.append(c)
        deel(f'{n}_o_{naam}',(cx,cy),*L)
    o('gewoon',(-1,1),'open');o('dicht',(-1,1),'dicht');o('blij',(-3,-1),'blij');o('boos',(6,-3),'open');o('verlegen',(-5,3),'open')
    a=Groep(0,**pl);a.streep(f'M{mx-9*k} {my-1}q{9*k} {7*k} {18*k} 0',mk,2.8,0,eigen=False);deel(n+'_m_dicht',(mx,my),a)
    a=Groep(0,**pl);a.streep(f'M{mx-8*k} {my+4}q{8*k} {-7*k} {16*k} 0',mk,2.8,0,eigen=False);deel(n+'_m_frons',(mx,my),a)
    a=Groep(0,**pl);a.vorm(f'M{mx-12*k} {my-4}C{mx-5*k} {my-1} {mx+5*k} {my-1} {mx+12*k} {my-4}C{mx+12*k} {my+8*k} {mx+5*k} {my+12*k} {mx} {my+12*k}C{mx-6*k} {my+12*k} {mx-12*k} {my+8*k} {mx-12*k} {my-4}Z','#651c2b',2.2);a.vorm(f'M{mx-10*k} {my-3}C{mx-4*k} {my-.5} {mx+4*k} {my-.5} {mx+10*k} {my-3}L{mx+9*k} {my+1.5}H{mx-9*k}Z','#fff',0);a.vorm(f'M{mx-7*k} {my+8*k}C{mx-3*k} {my+4*k} {mx+3*k} {my+4*k} {mx+7*k} {my+8*k}C{mx+3*k} {my+12*k} {mx-3*k} {my+12*k} {mx-7*k} {my+8*k}Z','#d9626a',0);deel(n+'_m_open',(mx,my),a)
    a=Groep(0,**pl);a.ovaal(mx,my+2,5*k,6.5*k,'#651c2b',2.2);deel(n+'_m_o',(mx,my),a)
    a=Groep(0,rond=2,bol=0,vlek=0,lijn=0);[a.ovaal(cx+q*(dx+8),cy+blosy,11,7,'#f0523f',0,op=.5) for q in(-1,1)];deel(n+'_blos',(cx,cy),a)
def gez(a,x0,y0,rx,ry,c,kin=1.,oren=True,cd='#dd9673'):
    if oren:a.ovaal(x0-rx,y0+2,6.5,9,cd,2.4);a.ovaal(x0+rx,y0+2,6.5,9,cd,2.4)
    a.vorm(f'M{x0-rx} {y0-ry*.1}C{x0-rx*1.05} {y0-ry*1.25} {x0+rx*1.05} {y0-ry*1.25} {x0+rx} {y0-ry*.1}C{x0+rx*1.02} {y0+ry*.6} {x0+rx*.62*kin} {y0+ry} {x0} {y0+ry}C{x0-rx*.62*kin} {y0+ry} {x0-rx*1.02} {y0+ry*.6} {x0-rx} {y0-ry*.1}Z',c,3)
    a.ovaal(x0-rx*.62,y0+ry*.35,8,5.5,'#e8806c',0,eigen=False,op=.45);a.ovaal(x0+rx*.62,y0+ry*.35,8,5.5,'#e8806c',0,eigen=False,op=.45)
def neus(x,y,b,h,c='#e0886c'):
    a=g(3,rond=5,bol=7,bolr=10,vlek=.05);a.vorm(f'M{x-b*.25} {y-h}C{x-b*.7} {y-h*.5} {x-b*1.1} {y-h*.1} {x-b*.8} {y+h*.12}C{x-b*.4} {y+h*.34} {x+b*.4} {y+h*.34} {x+b*.8} {y+h*.12}C{x+b*1.1} {y-h*.1} {x+b*.7} {y-h*.5} {x+b*.25} {y-h}Z',c,2.4);return a
def benen(n,gs,dr=(0,-50)):deel(n+'_benen',dr,*gs)
def schoen(a,x,c,b=17):a.vorm(f'M{x-b} 4C{x-b}-9 {x-b*.5}-13 {x}-13C{x+b*.5}-13 {x+b}-9 {x+b} 4Z',c,2.6);a.vorm(f'M{x-b-1} 3H{x+b+1}V8H{x-b-1}Z','#2b1c28',1.8)
# ---- Nonna Pina: klein, rond, schort, knot, bril, lepel
n='p';H='#f2b690'
a=g(2);a.vorm('M-26-36L-23-4H-7L-4-36ZM6-36L9-4H25L28-36Z','#6b4a5a',2.4);schoen(a,-17,'#a13c48',19);schoen(a,20,'#a13c48',19)
b=g(4,bol=16,bolr=30);b.vorm('M-40-144C-76-104-82-50-70-22C-34-6 34-6 70-22C82-50 76-104 40-144C20-154-20-154-40-144Z','#8a5aa8',3.2)
for X in range(-58,70,14):b.ovaal(X,-40+abs(X)*.15,2,2,'#e9c6ee',0,eigen=False);b.ovaal(X+6,-62+abs(X)*.2,2,2,'#e9c6ee',0,eigen=False)
c=g(5,bol=10,bolr=24);c.vorm('M-30-134C-52-92-54-54-46-28C-18-18 18-18 46-28C54-54 52-92 30-134C14-126-14-126-30-134Z','#fbf1dc',2.8);c.vorm('M-27-72C-10-66 10-66 27-72L24-42C10-34-10-34-24-42Z','#f3e2c4',2.2);c.streep('M-46-96C-20-88 20-88 46-96','#d9534f',5,2);c.ovaal(13,-58,6,4,'#c9543f',0,op=.7,eigen=False);c.ovaal(-10,-110,4,5,'#c9543f',0,op=.6,eigen=False)
d=g(4);d.vorm('M-24-150C-10-140 10-140 24-150L34-138C14-124-14-124-34-138Z','#f0d27a',2.6);d.ovaal(0,-133,5,5,'#c23a46',2)
benen(n,[a]);deel(n+'_romp',(0,-30),b,c,d)
a=g(4);a.vorm('M-40-140C-66-130-76-104-70-86C-66-74-52-70-42-76C-44-88-46-96-38-112Z','#9a68b8',2.8);a.ovaal(-44,-74,12,11,H,2.4);a.streep('M-50-78l7 2M-49-72l7 1','#b9745a',1.6,0,eigen=False);deel(n+'_arml',(-40,-130),a)
a=g(4);a.streep('M88-164L106-228','#b97a44',8,3);a.ovaal(109,-238,11,15,'#c98a50',2.8);a.ovaal(109,-238,6,9,'#a06636',0,eigen=False);b=g(4);b.vorm('M36-142C58-142 72-148 78-164L98-158C94-132 74-112 44-112Z','#9a68b8',2.8);b.ovaal(90,-168,12,12,H,2.4);deel(n+'_armr',(42,-128),a,b)
a=g(3,bol=8,bolr=14);a.ovaal(0,-232,23,20,'#e6e2ea',3);[a.streep(p,'#b8b2c4',2,0,eigen=False) for p in('M-14-236C-6-246 8-246 16-234','M-10-226C0-234 8-232 12-224')]
b=g(3,bol=12,bolr=22);gez(b,0,-178,40,42,H,1.15);b.streep('M-30-166q4 5 2 10M30-166q-4 5-2 10','#c27e62',1.6,0,eigen=False)
c=g(4,bol=8,bolr=14);c.vorm('M-43-176C-52-222-22-230 0-229C22-230 52-222 43-176C40-190 30-204 2-212C-28-204-40-190-43-176Z','#efebf2',3);[c.streep(p,'#bdb6ca',2,0,eigen=False) for p in('M-4-226C-22-222-34-208-38-192','M4-226C22-222 34-208 38-192','M-2-222C-14-216-22-210-28-202')]
deel(n+'_hoofd',(0,-140),a,b,c,neus(0,-168,11,18));gz(n,0,-182,16,'#6b4a2a','#d8d2de',4,0,-154,r=6,bril='#c98a3e')
# ---- don Piero: soutane, paarse sjerp, brede hoed
n='o';H='#edb08a'
a=g(2);schoen(a,-17,'#2c2433',18);schoen(a,20,'#2c2433',18);benen(n,[a])
b=g(4,bol=15,bolr=30);b.vorm('M-40-144C-70-100-72-36-64-4C-30 4 30 4 64-4C72-36 70-100 40-144C20-154-20-154-40-144Z','#474159',3.2);b.streep('M0-130V-4','#5f5876',2.4,0,eigen=False);[b.ovaal(0,y,3.2,3.2,'#c9566e',1.4) for y in range(-124,-8,17) if not -74<y<-50]
b.vorm('M-69-76C-32-62 32-62 69-76L69-56C32-42-32-42-69-56Z','#a8386a',2.8);b.vorm('M24-62L38-64L44-16L30-12Z','#a8386a',2.4);c=g(4);c.vorm('M-16-152H16V-138C6-134-6-134-16-138Z','#3a3448',2.4);c.vorm('M-8-152H8V-139H-8Z','#fbf7ee',2);c.streep('M-12-136C-8-116 8-116 12-136','#e6bf58',2.2,0,eigen=False);c.vorm('M-2-117h4v5h5v4h-5v9h-4v-9h-5v-4h5z','#f0c658',1.6)
deel(n+'_romp',(0,-6),b,c)
a=g(4);a.vorm('M-40-142C-64-132-72-104-66-86C-60-74-48-72-38-78C-40-92-42-100-36-114Z','#514a66',2.8);a.ovaal(-40,-74,12,11,H,2.4);deel(n+'_arml',(-40,-130),a)
a=g(4);a.vorm('M36-142C58-142 70-154 74-172L94-168C92-136 74-112 42-112Z','#514a66',2.8);a.ovaal(86,-178,12,13,H,2.4);a.streep('M80-184v-8M86-186v-8M92-184v-7',H,6,2);deel(n+'_armr',(42,-126),a)
b=g(3,bol=12,bolr=22);gez(b,0,-184,37,38,H,1.2);b.vorm('M-38-198C-46-188-44-172-37-166C-32-176-32-188-30-200ZM38-198C46-188 44-172 37-166C32-176 32-188 30-200Z','#eceaf0',2.2)
c=g(5,bol=8,bolr=14);c.vorm('M-34-212C-38-246 38-246 34-212Z','#38313f',3);c.vorm('M-34-222C-12-214 12-214 34-222V-211C12-203-12-203-34-211Z','#a8386a',1.8);c.vorm('M-68-208C-46-222 46-222 68-208C50-194-50-194-68-208Z','#3f384c',3)
deel(n+'_hoofd',(0,-150),b,c,neus(0,-172,13,18));gz(n,0,-187,14,'#4a5a7a','#e6e3ec',5,0,-160,r=5.6)
# ---- Rosa: lang, groen, rode krullen, oorbellen
n='q';H='#f0b28c'
a=g(4,bol=14,bolr=26);a.vorm('M-44-150C-54-110-44-98-48-88C-60-54-70-22-74 0C-40 8 40 8 74 0C70-22 60-54 48-88C44-98 54-110 44-150C22-160-22-160-44-150Z','#46a06f',3.2);[a.streep(p,'#2f7a52',2.4,0,eigen=False) for p in('M-22-80C-30-50-38-24-42 0','M0-80V3','M22-80C30-50 38-24 42 0')];a.vorm('M-49-96C-20-86 20-86 49-96L48-84C20-74-20-74-48-84Z','#e6b84a',2.4)
[a.ovaal(x,y,3.4,3.4,'#f6d36b',0,eigen=False) for x,y in((-32,-30),(-12,-46),(12,-24),(34,-38),(-52,-10),(54,-12),(-4,-10))]
b=g(4);b.vorm('M-28-158C-14-132 14-132 28-158L16-164H-16Z',H,2.4);b.vorm('M-34-156C-22-130-8-124 0-122C8-124 22-130 34-156L40-148C30-120 10-112 0-110C-10-112-30-120-40-148Z','#fbf1dc',2.6);b.ovaal(0,-116,6.5,6.5,'#d23b4c',2)
deel(n+'_romp',(0,-4),a,b);a=g(4);a.vorm('M-42-150C-64-144-72-114-66-96C-60-84-46-82-38-88C-40-100-42-108-38-124Z','#52b07c',2.8);a.ovaal(-42,-84,11,11,H,2.4);a.streep('M-54-92q7 6 15 2','#e6b84a',4,1.6);deel(n+'_arml',(-42,-138),a)
a=g(4);a.vorm('M38-150C58-150 70-164 74-182L93-178C92-146 74-120 42-120Z','#52b07c',2.8);a.ovaal(85,-188,11,12,H,2.4);a.streep('M76-176q9 5 18 2','#e6b84a',4,1.6);deel(n+'_armr',(44,-138),a)
a=g(3,bol=10,bolr=16);HA='#c9532e'
for x,y,r in((0,-262,26),(-18,-252,15),(18,-252,15),(-34,-222,18),(34,-222,18),(-40,-202,13),(40,-202,13),(-38,-186,10),(38,-186,10)):a.ovaal(x,y,r,r,HA,2.8)
b=g(3,bol=12,bolr=22);b.vorm('M-10-170V-152H10V-170Z','#dd9673',2.2);gez(b,0,-194,35,38,H,.9);c=g(4,bol=8,bolr=14);c.vorm('M-37-192C-46-240-12-246 2-244C30-246 46-226 37-192C34-208 26-218 8-224C-6-212-28-208-37-192Z',HA,3);[c.streep(p,'#8f3518',2,0,eigen=False) for p in('M4-240C-14-238-28-226-33-208','M10-238C24-234 32-222 35-208','M-12-262q12-12 24 0','M-8-254q8-8 16 0')]
for q in(-1,1):c.ovaal(q*38,-170,5,7,'#f2c64e',2.2)
deel(n+'_hoofd',(0,-158),a,b,c,neus(0,-182,9,16));gz(n,0,-197,14,'#3f7a4a','#8f3518',3.6,0,-169,r=6,wimper=True,mk='#b0283c')
# ---- de herder: groot, mantel, baard, hoed, staf
n='h';H='#dc9c78'
a=g(2);a.vorm('M-32-64L-29-6H-10L-6-64ZM6-64L10-6H29L32-64Z','#5f4d66',2.6);schoen(a,-20,'#4a3038',20);schoen(a,22,'#4a3038',20);benen(n,[a])
b=g(4,bol=15,bolr=30);b.vorm('M-44-188C-66-130-66-80-60-46C-50-36-40-46-30-38C-18-32-8-44 2-36C14-32 22-46 34-38C44-36 52-44 60-46C66-80 66-130 44-188C22-204-22-204-44-188Z','#8a6848',3.2);[b.streep(p,'#6a4c34',2.4,0,eigen=False) for p in('M-34-150C-42-110-42-76-40-50','M30-156C40-110 40-76 38-50','M14-120C18-96 18-70 16-46')];b.vorm('M-62-92C-20-80 20-80 62-92V-78C20-66-20-66-62-78Z','#5a3a2a',2.4);b.vorm('M-9-90H9V-70H-9Z','#e0b44c',2.2)
c=g(5,bol=8,bolr=12);c.vorm('M-50-186C-30-204 30-204 50-186C56-172 44-158 28-164C14-152-14-152-28-164C-44-158-56-172-50-186Z','#eee6da',3);[c.ovaal(x,y,6,5,'#fbf6ee',1.2) for x,y in((-38,-176),(-24,-170),(-10,-166),(6,-165),(20,-170),(36,-176),(-30,-186),(30,-186))];deel(n+'_romp',(0,-50),b,c)
a=g(3);a.streep('M-86 4L-90-220C-90-254-56-254-58-226','#b98a52',9,3);b=g(4);b.vorm('M-42-180C-74-166-98-146-98-122C-94-112-82-110-74-116C-66-130-52-138-38-146Z','#9a7652',2.8);b.ovaal(-87,-118,13,12,H,2.6);b.streep('M-95-122h15M-95-115h14','#a8684a',1.6,0,eigen=False);deel(n+'_arml',(-44,-166),a,b)
a=g(4);a.vorm('M38-180C66-178 82-194 88-216L109-210C106-176 82-146 44-146Z','#9a7652',2.8);a.ovaal(100,-224,13,14,H,2.6);deel(n+'_armr',(44,-166),a)
b=g(3,bol=12,bolr=22);gez(b,0,-232,34,42,H,1.1,cd='#c98562');c=g(5,bol=9,bolr=14,vlek=.1);c.vorm('M-35-232C-40-196-26-166 0-156C26-166 40-196 35-232C26-220 14-216 0-216C-14-216-26-220-35-232Z','#a8917c',3);[c.streep(p,'#7a6655',2,0,eigen=False) for p in('M-22-210C-20-190-12-176-6-166','M-8-206C-8-190-4-176 0-164','M22-210C20-190 12-176 6-166','M9-206C9-190 5-178 2-168')]
e=g(4,bol=8,bolr=14);e.vorm('M-34-256C-38-300-10-304 2-298C14-306 36-296 34-256Z','#6f8460',3);e.vorm('M-34-268C-12-260 12-260 34-268V-256C12-248-12-248-34-256Z','#e0b04a',1.8);e.vorm('M-66-252C-42-270 42-270 66-252C46-238-44-238-66-252Z','#5f7350',3);e.streep('M26-266L42-294','#e9dcc4',5,2)
deel(n+'_hoofd',(0,-196),b,c,e,neus(0,-222,13,18,'#cf7a5c'));gz(n,0,-238,13,'#4a6a4a','#8a7462',5.5,0,-203,r=5.6)
# ---- Lucia: blauwe jas, rode sjaal, witte boblijn
n='l';H='#f2c2a2'
a=g(2);a.vorm('M-20-42L-17-4H-5L-3-42ZM3-42L6-4H18L21-42Z','#5a5278',2.2);schoen(a,-12,'#6b3440',13);schoen(a,13,'#6b3440',13);benen(n,[a])
b=g(4,bol=12,bolr=22);b.vorm('M-26-176C-38-140-38-80-42-34C-16-24 16-24 42-34C38-80 38-140 26-176C10-184-10-184-26-176Z','#4468b0',3);b.streep('M0-160V-28','#2f4a86',2.4,0,eigen=False);[b.ovaal(-8,y,3,3,'#f0cf7a',1.4) for y in(-132,-108,-84)];b.vorm('M14-96H30V-84H14Z','#3a5a9c',1.8);b.vorm('M-30-84H-14V-96H-30Z','#3a5a9c',1.8)
c=g(4,bol=8,bolr=10);c.vorm('M6-166L24-108C20-102 12-102 8-106L-4-162Z','#d9434f',2.4);c.streep('M12-112l10-3','#fbe3d6',2.4,0,eigen=False);c.vorm('M-28-186C-12-174 12-174 28-186L27-164C10-150-10-150-27-164Z','#e0505a',2.8);deel(n+'_romp',(0,-36),b,c)
a=g(3);a.vorm('M-24-170C-42-156-46-124-42-102C-36-96-28-98-24-102C-26-120-26-132-20-146Z','#4c72bc',2.6);a.ovaal(-33,-95,8.5,9,H,2.2);deel(n+'_arml',(-28,-160),a);a=g(3);a.vorm('M24-170C42-156 46-124 42-102C36-96 28-98 24-102C26-120 26-132 20-146Z','#4c72bc',2.6);a.ovaal(33,-95,8.5,9,H,2.2);deel(n+'_armr',(28,-160),a)
a=g(3,bol=9,bolr=16);a.vorm('M-34-214C-42-190-38-178-36-166C-26-162-14-170 0-170C14-170 28-162 36-166C40-180 42-192 34-214Z','#e9e6ee',2.8);b=g(3,bol=10,bolr=20);gez(b,0,-204,27,31,H,.85,oren=False);c=g(4,bol=9,bolr=14);c.vorm('M-29-198C-44-252 2-256 8-250C38-248 42-216 32-184C28-196 28-208 20-220C6-212-20-216-26-206C-28-202-28-200-29-198Z','#f6f3f8',3);[c.streep(p,'#bfb8cc',2,0,eigen=False) for p in('M10-246C-10-246-24-234-28-216','M14-244C28-238 34-222 34-204')];c.streep('M18-238L30-226','#d9434f',5,2)
deel(n+'_hoofd',(0,-176),a,b,c,neus(0,-196,7,13,'#e59a80'));gz(n,0,-208,11,'#4a78a8','#a59db2',3,0,-184,r=5.2,k=.8,wimper=True,blosy=12)
# ---- Matteo: negen jaar, bal, pleister
n='m';H='#f0b890'
a=g(2);a.vorm('M-16-46L-22-10H-10L-3-44ZM3-44L12-10H24L16-46Z',H,2.4);a.vorm('M-26-22h14v10h-14zM12-22h14v10h-14z','#f4efe2',1.8);schoen(a,-20,'#3a6fb5',13);schoen(a,22,'#3a6fb5',13);a.vorm('M-26-56H26L23-32H3L0-40L-3-32H-23Z','#3f62a8',2.6);a.streep('M-17-34l7 4M-16-29l6-4','#f6dcb4',3,0,eigen=False);benen(n,[a],(0,-40))
b=g(3,bol=9,bolr=16);b.vorm('M-26-100C-32-78-28-60-27-46C-10-40 10-40 27-46C28-60 32-78 26-100C10-108-10-108-26-100Z','#e0503f',2.8);b.vorm('M-10-106C-4-98 4-98 10-106Z',H,1.8);b.tekst(0,-60,'9',29,'#fff6e0');deel(n+'_romp',(0,-46),b)
a=g(3);a.vorm('M-24-98L-44-80L-36-68L-18-82Z','#e0503f',2.4);a.streep('M-41-74L-50-62',H,10,3);a.ovaal(-52,-59,7,7,H,2.2);deel(n+'_arml',(-22,-90),a);a=g(3);a.vorm('M24-98L42-108L48-95L22-82Z','#e0503f',2.4);a.streep('M46-102L58-112',H,10,3);a.ovaal(61,-116,7.5,7.5,H,2.2);deel(n+'_armr',(22,-90),a)
b=g(3,bol=10,bolr=20);gez(b,0,-132,30,31,H,1.1);b.streep('M14-118l9-4','#f6e2c0',5,1.6);c=g(4,bol=8,bolr=12);c.vorm('M-33-130C-42-176-10-178 0-174L8-182L10-173C36-172 40-152 33-130C28-146 20-152 10-150L4-144L-4-152C-20-150-28-142-33-130Z','#5a3626',2.8);[c.streep(p,'#3a2016',1.8,0,eigen=False) for p in('M-4-170C-18-168-28-156-30-144','M12-170C24-166 30-156 31-144')]
deel(n+'_hoofd',(0,-102),b,c,neus(0,-124,7,9,'#e88f70'));gz(n,0,-136,12,'#5a3a22','#4a2a1c',3.2,0,-113,r=6,k=.85,blosy=11)
# ---- Kevin: koptelefoon, hoodie, tablet
n='k';H='#eeb18b'
a=g(2);a.vorm('M-27-72L-24-6H-6L-2-72ZM2-72L6-6H24L27-72Z','#565c94',2.6);a.streep('M-20-40l10 2M10-44l10-1','#8f97cc',2,0,eigen=False);schoen(a,-16,'#f6f2ea',18);schoen(a,18,'#f6f2ea',18);a.streep('M-20-8l9 2M14-8l9 2','#e0503f',2.4,0,eigen=False);benen(n,[a])
b=g(4,bol=12,bolr=22);b.vorm('M-34-162C-46-120-40-90-39-62C-14-54 14-54 39-62C40-90 46-120 34-162C14-172-14-172-34-162Z','#2fb3aa',3);b.vorm('M-26-166C-14-146 14-146 26-166L20-176H-20Z','#25948d',2.6);b.streep('M-8-152v22M8-152v18','#f4efe2',2.6,0,eigen=False);b.vorm('M-38-74C-14-66 14-66 38-74V-62C14-54-14-54-38-62Z','#25948d',2);deel(n+'_romp',(0,-64),b)
a=g(4);a.vorm('M-32-158C-52-148-54-112-42-98C-32-90-18-92-14-98L-16-110C-26-112-32-120-24-134ZM32-158C52-148 54-112 42-98C32-90 18-92 14-98L16-110C26-112 32-120 24-134Z','#37c0b7',2.8);b=g(4);b.vorm('M-27-126H27V-92H-27Z','#3a3450',2.8);b.vorm('M-22-121H22V-97H-22Z','#9fe0ee',1.6,gloed='#4a8a9a');b.tekst(0,-103,'P3',16,'#fffdf2');b.ovaal(-26,-104,8,8,H,2.2);b.ovaal(26,-104,8,8,H,2.2);deel(n+'_arml',(0,-130),a,b)
b=g(3,bol=10,bolr=20);b.vorm('M-9-178H9V-162H-9Z','#dd9673',2);gez(b,0,-202,29,33,H,1);c=g(4,bol=8,bolr=14);c.vorm('M-31-202C-40-246-12-252 4-246C34-250 38-222 31-202C26-216 18-220 8-218C-6-214-22-224-31-202Z','#d9853a',2.8);[c.streep(p,'#a85c22',2,0,eigen=False) for p in('M2-242C-12-240-24-230-28-216','M8-240C22-236 28-226 29-214')];c.streep('M-34-206C-38-256 38-256 34-206','#3f3a5a',8,2.6);c.vorm('M-42-214C-46-214-46-188-42-188H-31V-214ZM42-214C46-214 46-188 42-188H31V-214Z','#f0c43c',2.6)
deel(n+'_hoofd',(0,-170),b,c,neus(0,-194,8,13));gz(n,0,-206,11.5,'#4a7a9a','#a85c22',3.4,0,-182,r=5.4,k=.85)
# ---- Astrid en Nils: lange Zweden
def zweed(n,trui,truid,patr,haarf,hoed_):
    H='#f5c6a4';a=g(2);a.vorm('M-27-76L-24-6H-6L-2-76ZM2-76L6-6H24L27-76Z','#7d7f9c',2.6);a.vorm('M-28-90H28V-66H2L0-72L-2-66H-28Z','#9a8f72',2.4);schoen(a,-16,'#a8683a',19);schoen(a,18,'#a8683a',19);a.vorm('M-26-26h22v9h-22zM4-26h22v9h-22z','#f0e6cf',1.8);benen(n,[a])
    b=g(3,bol=10,bolr=20);b.vorm('M-40-154C-50-130-50-100-46-82H46C50-100 50-130 40-154Z',patr,2.8);c=g(4,bol=12,bolr=22);c.vorm('M-32-160C-40-120-38-96-36-74C-14-66 14-66 36-74C38-96 40-120 32-160C14-170-14-170-32-160Z',trui,3);c.streep('M-36-118L-27-108L-18-118L-9-108L0-118L9-108L18-118L27-108L36-118','#fbf6e6',3.6,0,eigen=False);[c.ovaal(x,-130,2.4,2.4,'#fbf6e6',0,eigen=False) for x in(-26,-13,0,13,26)];c.vorm('M-13-172H13V-158C5-152-5-152-13-158Z',truid,2.4);c.streep('M-25-160C-28-130-28-110-26-86M25-160C28-130 28-110 26-86',patr,7,2.6);deel(n+'_romp',(0,-74),b,c)
    a=g(3);a.vorm('M-30-158C-48-142-54-116-52-96C-46-90-38-92-34-96C-36-112-34-122-24-136Z',trui,2.6);a.ovaal(-44,-89,9,9.5,H,2.2);deel(n+'_arml',(-32,-146),a);a=g(3);a.vorm('M30-158C48-142 54-116 52-96C46-90 38-92 34-96C36-112 34-122 24-136Z',trui,2.6);a.ovaal(44,-89,9,9.5,H,2.2);deel(n+'_armr',(32,-146),a)
    b=g(3,bol=10,bolr=20);b.vorm('M-9-178H9V-162H-9Z','#dd9f7c',2);gez(b,0,-202,29,33,H,1);c=g(4,bol=8,bolr=14);hoed_(c,b);deel(n+'_hoofd',(0,-170),b,c,neus(0,-194,8,13,'#ef9f84'));gz(n,0,-206,11.5,'#4a88c0',haarf,3.4,0,-180,r=5.4,k=.9,wimper=n=='a')
def ha(c,b):
    for q in(-1,1):
        for i in range(5):c.ovaal(q*(33+i*2.4),-196+i*13,8.5-i*.6,8.5,'#f2cf6a',2)
        c.ovaal(q*42.5,-133,5,4,'#d9434f',1.8)
    c.vorm('M-31-204C-40-250-8-252 0-246C8-252 40-250 31-204C24-222 12-226 0-226C-12-226-24-222-31-204Z','#f5d878',2.8);[c.streep(p,'#c9a040',1.8,0,eigen=False) for p in('M0-244V-228','M-6-244C-18-238-26-226-28-214','M6-244C18-238 26-226 28-214')]
def hn(c,b):
    c.vorm('M-30-204C-34-170-16-150 0-150C16-150 34-170 30-204C26-188 12-184 0-188C-12-184-26-188-30-204Z','#e6b850',2.8);[c.streep(p,'#b98a30',1.8,0,eigen=False) for p in('M-16-172C-14-164-8-158-4-154','M16-172C14-164 8-158 4-154')]
    c.vorm('M-32-212C-36-258 36-258 32-212Z','#4a82cc',3);c.vorm('M-34-220C-14-212 14-212 34-220V-207C14-199-14-199-34-207Z','#f0c43c',2.4);[c.ovaal(4*math.cos(i*1.26),-252+4*math.sin(i*1.26),5,5,'#fbf3dc',1.2) for i in range(5)]
zweed('a','#4a7cc4','#3a66a8','#e0b04a','#d9b24a',ha);zweed('n','#d9504c','#b03c3e','#4a8a68','#c9982e',hn)
# ---- dieren
n='t'  # Nuvola de geit, kijkt naar links
a=g(2);W1,W2='#fbf3ea','#dfd2dc'
for x,c in((-26,W2),(54,W2),(-48,W1),(34,W1)):a.vorm(f'M{x-8}-54L{x-6}-8H{x+6}L{x+8}-54Z',c,2.4);a.vorm(f'M{x-8}-9H{x+7}L{x+9} 2H{x-10}Z','#5a4650',2.2)
benen(n,[a]);b=g(4,bol=14,bolr=24,vlek=.05);b.vorm('M-66-74C-74-112-20-118 14-110C54-118 80-98 73-66C66-40 50-34 44-44C34-32 20-34 12-42C2-32-12-32-20-42C-30-34-44-36-50-46C-62-50-66-60-66-74Z',W1,3)
[b.streep(p,'#cdbfd0',2.4,0,eigen=False) for p in('M-30-92q8 8 18 0','M6-94q8 8 18 0','M36-86q8 8 16 0','M-10-70q8 8 18 0','M24-66q8 8 18 0','M-44-70q8 8 16 0')];b.vorm('M-62-62C-82-88-88-108-84-120L-46-114C-44-96-44-80-46-66Z',W1,2.8);b.streep('M-79-98C-68-90-58-88-49-92','#c9404a',7,2.4);b.ovaal(-66,-80,7,8,'#e9b84c',2.2);b.ovaal(-66,-75,2,2,'#5a3626',0,eigen=False);deel(n+'_romp',(0,-50),b)
a=g(3,bol=6,bolr=9);a.vorm('M62-96C76-120 94-112 84-84C76-80 68-84 62-96Z',W1,2.6);deel(n+'_staart',(66,-92),a)
a=g(3,bol=5,bolr=7);a.streep('M-72-150C-62-186-36-190-24-172','#b9986c',11,3.4);a.streep('M-86-152C-82-188-60-200-42-190','#a98658',11,3.4);[a.streep(p,'#7a5c3a',2,0,eigen=False) for p in('M-67-170l9 5M-54-183l4 9M-40-184l-2 9','M-82-172l9 4M-70-188l5 8')]
b=g(4,bol=9,bolr=15);b.vorm('M-60-140C-42-154-26-148-22-138C-36-124-52-124-62-130Z','#f4cabb',2.6);b.vorm('M-58-156C-80-168-100-154-106-130C-112-114-124-106-116-96C-102-88-84-96-74-106C-56-114-46-142-58-156Z',W1,3);b.vorm('M-106-92C-104-76-100-68-92-62C-90-76-88-86-90-96Z','#ece0e6',2.4);b.ovaal(-113,-106,2.2,2.8,'#8a5a60',0,eigen=False);b.vorm('M-72-158C-64-168-76-172-70-178C-62-176-56-166-60-156Z',W1,2);deel(n+'_hoofd',(-66,-124),a,b)
def geitoog(nm,s):
    a=Groep(0,**pl)
    if s=='open':a.ovaal(-85,-137,7,7.6,'#fffaf0',2);a.ovaal(-86,-136.5,4,4.6,'#c98a2e',0,eigen=False);a.vorm('M-90-138h8v3h-8z','#1d1426',0,eigen=False);a.ovaal(-87.5,-139,1.2,1.3,'#fff',0,eigen=False)
    elif s=='dicht':a.streep('M-92-136q7 5 14 0','#5b3a40',2.8,0,eigen=False)
    else:a.streep('M-92-134q7-9 14 0','#5b3a40',2.8,0,eigen=False)
    if nm=='boos':a.streep('M-94-146L-79-150','#8a7480',3.4,0,eigen=False)
    deel(f't_o_{nm}',(-85,-137),a)
for nm,s in(('gewoon','open'),('dicht','dicht'),('blij','blij'),('boos','open'),('verlegen','open')):geitoog(nm,s)
a=Groep(0,**pl);a.streep('M-116-99q8 5 17 1','#8a4a58',2.6,0,eigen=False);deel('t_m_dicht',(-107,-98),a);a=Groep(0,**pl);a.ovaal(-107,-96,8,6,'#8a3a4a',2.2);a.ovaal(-107,-93,5,2.6,'#e08a90',0,eigen=False);deel('t_m_open',(-107,-98),a)
n='c'  # de burgemeester, met sjerp
a=g(3,bol=5,bolr=7);a.streep('M22-8C58-8 50-44 68-50','#e0954a',12,3.6);a.streep('M62-46L69-50','#fbeed8',11,0,eigen=False);a.streep('M46-16l8 6M52-28l9 3','#a85d22',3,0,eigen=False);deel(n+'_staart',(26,-6),a)
b=g(4,bol=11,bolr=18);b.vorm('M-24 2C-32-32-14-52 4-52C24-52 34-26 30 2C14 8-10 8-24 2Z','#e0954a',2.8);[b.streep(p,'#a85d22',3.4,0,eigen=False) for p in('M28-18q-9 2-13 0','M29-28q-9 2-12 0','M25-38q-7 2-9 0')];b.vorm('M-14 0C-18-20-10-38-2-40C8-36 10-16 8 2Z','#fbeed8',1.6);b.ovaal(-12,2,8,5,'#eda65e',2);b.ovaal(10,2,8,5,'#eda65e',2)
c=g(3,bol=3,bolr=5)
for i,k in enumerate(('#3f9a5f','#fbf6e6','#d9434f')):c.vorm(f'M-26 {-40+i*6}L20 {-10+i*6}L17 {-4+i*6}L-29 {-34+i*6}Z',k,1.4)
c.ovaal(18,3,6,6,'#f0c658',2.2);c.ovaal(18,3,2.4,2.4,'#b9872e',0,eigen=False);deel(n+'_romp',(0,0),b,c)
b=g(4,bol=10,bolr=16);b.vorm('M-28-64L-30-92L-13-78C-6-81 4-81 11-78L27-92L26-64C30-46 14-36-1-36C-17-36-32-46-28-64Z','#e6a050',2.8);b.vorm('M-25-70L-26-84L-16-76ZM23-70L24-84L14-76Z','#f0b6a0',1.2);b.ovaal(-1,-46,13,8,'#fbeed8',0,eigen=False);b.vorm('M-5-52h8l-4 4.5z','#c9585a',1.4);[b.streep(p,'#a85d22',2.8,0,eigen=False) for p in('M-1-78v8','M-9-76v6','M7-76v6')];[b.streep(p,'#fff6e6',1.3,0,eigen=False) for p in('M-15-47l-19-4M-15-43l-19 3','M13-47l19-4M13-43l19 3')];deel(n+'_hoofd',(0,-42),b)
def katoog(nm,s):
    a=Groep(0,**pl)
    for x in(-12,10):
        if s=='open':a.ovaal(x,-60,6,6.6,'#dfe87a',2.2);a.ovaal(x,-60,1.8,5.2,'#22182a',0,eigen=False);a.ovaal(x-1.6,-62.5,1,1.2,'#fff',0,eigen=False)
        elif s=='half':a.ovaal(x,-59,6,4,'#dfe87a',2);a.ovaal(x,-59,1.8,3.4,'#22182a',0,eigen=False);a.streep(f'M{x-7}-63L{x+7}-63','#8f4d1c',3.4,0,eigen=False)
        elif s=='dicht':a.streep(f'M{x-6}-60q6 5 12 0','#5b3020',2.6,0,eigen=False)
        else:a.streep(f'M{x-6}-58q6-8 12 0','#5b3020',2.6,0,eigen=False)
    deel(f'c_o_{nm}',(0,-60),a)
for nm,s in(('gewoon','open'),('dicht','dicht'),('blij','blij'),('boos','half'),('verlegen','open')):katoog(nm,s)
a=Groep(0,**pl);a.streep('M-1-47q-4 5-8 1M-1-47q4 5 8 1','#5b3020',1.8,0,eigen=False);deel('c_m_dicht',(0,-45),a);a=Groep(0,**pl);a.ovaal(-1,-42.5,4.6,4.6,'#7a2433',1.8);deel('c_m_open',(0,-44),a)
n='u'  # de uil
b=g(4,bol=12,bolr=20);b.vorm('M-28 0C-42-50-26-80 0-80C26-80 42-50 28 0C12 6-12 6-28 0Z','#a8835f',2.8);b.vorm('M-27-64L-34-94L-8-78ZM27-64L34-94L8-78Z','#8f6c4c',2.4);b.vorm('M-16 0C-22-38 22-38 16 0Z','#efdcb8',1.8);[b.streep(f'M{x} {y}q4 5 8 0','#a8835f',2,0,eigen=False) for x,y in((-10,-20),(2,-20),(-4,-12),(-12,-8),(5,-8))];b.vorm('M-30-44C-40-26-36-10-28 0C-22-14-22-30-24-42ZM30-44C40-26 36-10 28 0C22-14 22-30 24-42Z','#8a6547',2.2);b.ovaal(-11,-56,13,13,'#f3e0bc',2);b.ovaal(11,-56,13,13,'#f3e0bc',2);b.streep('M-10 3v5M-4 3v5M5 3v5M11 3v5','#e0953a',4,1.4);deel(n+'_romp',(0,0),b)
a=Groep(0,**pl);[(a.ovaal(x,-56,8,8.4,'#ffd84e',2),a.ovaal(x,-55.5,4,5,'#22182a',0,eigen=False),a.ovaal(x-2,-58,1.5,1.7,'#fff',0,eigen=False)) for x in(-11,11)];deel('u_o_gewoon',(0,-56),a);a=Groep(0,**pl);a.streep('M-19-55q8 6 16 0M3-55q8 6 16 0','#5b3a28',3,0,eigen=False);deel('u_o_dicht',(0,-56),a);a=g(3,rond=3,bol=4,bolr=5);a.vorm('M-5-50C-2-54 2-54 5-50L0-38Z','#f0a03c',2);deel('u_snavel',(0,-46),a)
BINF=dict(zon=(1.05,.84,.60),hemel=(.44,.38,.44),bodem=(.20,.12,.07),schaduw=.6,lampen=[(-140,-200,200,(1.9,.95,.36),.5)])
if __name__=='__main__':
    w=sys.argv[1]
    G2=GINO+[k for k in D if k[:2] in('p_','o_')]
    G3=[k for k in D if k[:2] in('q_','h_','l_','m_')];G4=[k for k in D if k[:2] in('k_','a_','n_','t_','c_','u_')]
    {'1':lambda:pak('vg1',G2,((0,DAGF),(1,NACHTF),(2,BINF))),'2':lambda:pak('vg2',G3,((0,DAGF),(1,NACHTF),(2,BINF))),'3':lambda:pak('vg3',G4,((0,DAGF),(1,NACHTF),(2,BINF)))}[w]()
