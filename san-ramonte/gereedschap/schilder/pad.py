# pad.py: het bergpad, avond en dag: lucht en bergen van het plein, daarvoor een eigen rand met ravijn
from kamers import *
from leven import *
from PIL import Image
def grond():
    l=Laag(2000,1250,BX,1.25);J=json.load(open('x/alles.json'));bg=J['bg']['pad'];P=lambda g:l.plak(g)
    a=next(i for i,v in enumerate(bg) if (v.get('d') or '').startswith('M1180 742C1260'))
    g=G_(z=0,rond=12,bol=14,bolr=50,vlek=.18,bump=5,grof=12);g.vorm('M1120 790C1200 690 1330 670 1420 690C1500 660 1580 670 1640 700V830H1120Z','#6f9a5c',2.4);g.vorm('M-40 800C0 730 60 716 130 740C170 750 200 780 220 820H-40Z','#6a9458',2.4);P(g)
    # bomen
    for zz in(0,1):
        b=G_(z=9,rond=6,bol=10,bolr=18,vlek=.14)
        for i in range(13):
            x=u(930,1640);y=u(738,772)+zz*24;h=u(74,128)*(1+.15*zz);c=tint(R.choice(['#3f7d52','#4f8f5a','#356a4a','#5f9a5c']),.1)
            if 1010<x<1130 and zz:continue
            b.vorm(f'M{x-4:.0f} {y-6:.0f}h8v16h-8z','#6a4630',1.4)
            for q in range(4):
                ww=h*.36*(1-q*.2);yy=y-q*h*.23;b.vorm(f'M{x:.0f} {yy-h*.42:.0f}C{x+ww*.35:.0f} {yy-h*.2:.0f} {x+ww*.7:.0f} {yy-h*.06:.0f} {x+ww:.0f} {yy:.0f}Q{x+ww*.5:.0f} {yy+h*.07:.0f} {x:.0f} {yy+h*.03:.0f}Q{x-ww*.5:.0f} {yy+h*.07:.0f} {x-ww:.0f} {yy:.0f}C{x-ww*.7:.0f} {yy-h*.06:.0f} {x-ww*.35:.0f} {yy-h*.2:.0f} {x:.0f} {yy-h*.42:.0f}Z',c,2)
        P(b)
    d=G_(z=8,rond=4,vlek=.14)
    for x,y,w,t,c in((1386,730,38,34,'#dcab86'),(1428,734,34,44,'#d98a7e'),(1352,738,30,28,'#ecb06c')):
        d.vorm(f'M{x} {y}v{-t}h{w}v{t}z',c,2);d.vorm(f'M{x-6} {y-t+2}l{w/2+6} -22l{w/2+6} 22z','#c0553f',2);d.vorm(f'M{x+8} {y-t+10}h9v10h-9z','#8ec0cc',1.4,gloed='#f0a33c');d.vorm(f'M{x+w-15} {y-t+10}h9v10h-9z','#8ec0cc',1.4,gloed='#f0a33c')
    d.vorm('M1464 730V664L1474 640L1484 664V730Z','#dcab86',2);d.vorm('M1460 666L1474 634L1488 666Z','#a84c48',2);P(d)
    # ravijn
    q=G_(z=0,rond=6,bol=8,bolr=40,vlek=.2,bump=7,grof=10);q.vorm('M140 1020L176 790C200 770 226 786 250 774C290 760 330 782 372 768C410 762 440 780 490 770L530 1020Z','#5d6690',2)
    for i in range(44):
        y=u(790,1000);xx=u(180,490);q.vorm(f'M{xx:.0f} {y:.0f}l{u(16,34):.0f} {u(-12,4):.0f}l{u(6,20):.0f} {u(14,30):.0f}l{u(-34,-18):.0f} {u(6,16):.0f}z',tint(R.choice(['#6a7299','#565d86','#7a7fa6']),.1),1.6)
    l.plak(q);q=G_(z=0,rond=3,bol=0,vlek=.1,bump=2,grof=5);q.vorm('M206 1020C236 960 262 940 276 900C300 872 352 872 372 902C384 940 420 966 462 1020Z','#4f9fbe',2.2);[q.streep(f'M{x0} 1010C{x0+10} 960 {330+(x0-330)*.3:.0f} 910 {330+(x0-330)*.15:.0f} 884','#c9eef2',w_,0,'opacity=".8"',eigen=False) for x0,w_ in((262,5),(300,7),(340,6),(384,5),(414,4))];P(q)
    # randen links en rechts
    def rand(pad,top,x0,x1,z):
        g=G_(z=z,rond=8,bol=12,bolr=40,vlek=.2,bump=6,grof=11);g.vorm(pad,'#a98a78',3);P(g);k=G_(z=5,rond=6,bol=5,bolr=16,vlek=.16)
        for i in range(int((x1-x0)/15)):
            x=u(x0,x1);y=u(826,1000);w=u(26,70)*(1+(y-820)/260);h=w*u(.3,.5);k.vorm(f'M{x-w/2:.0f} {y:.0f}C{x-w/2:.0f} {y-h:.0f} {x-w*.1:.0f} {y-h*1.1:.0f} {x+w*.2:.0f} {y-h:.0f}C{x+w*.5:.0f} {y-h*.8:.0f} {x+w*.55:.0f} {y:.0f} {x+w*.3:.0f} {y+h*.25:.0f}C{x:.0f} {y+h*.4:.0f} {x-w*.4:.0f} {y+h*.3:.0f} {x-w/2:.0f} {y:.0f}Z',tint(R.choice(['#c2a48c','#b0927e','#d2b698','#9c8276']),.08),1.8)
        P(k);t=G_(z=10,rond=8,bol=10,bolr=18,vlek=.16,bump=3);t.vorm(top,'#7fb35a',2.6);P(t);t=G_(z=3,rond=1.5,vlek=.08,lijn=.5)
        for i in range(int((x1-x0)/2.6)):
            x=u(x0,x1);yy=778+u(-22,26);h=u(12,30);t.vorm(f'M{x-3:.0f} {yy:.0f}Q{x-1:.0f} {yy-h*.6:.0f} {x+u(-10,10):.0f} {yy-h:.0f}Q{x+2:.0f} {yy-h*.5:.0f} {x+3:.0f} {yy:.0f}Z',tint(R.choice(['#6aa350','#8fc462','#5a9048','#a6d070']),.1),.8)
        for i in range(int((x1-x0)/26)):
            x=u(x0,x1);yy=776+u(-16,22);c=R.choice(['#f6e27a','#e8708a','#fff6ec','#9a7fd0']);[t.ovaal(x+4.4*math.cos(j*1.26),yy-9+4.4*math.sin(j*1.26),3.4,3.4,c,.7) for j in range(5)];t.ovaal(x,yy-9,2.4,2.4,'#e0a030',0)
        P(t)
    rand('M-20 1020V772C60 760 120 764 190 778L170 840L198 900L168 1020Z','M-20 800V764C60 750 130 754 200 772C196 790 176 800 160 794C130 806 90 790 60 802C30 794 0 806-20 800Z',-20,178,0)
    rand('M468 778C700 752 1200 742 1620 752V1020H490L512 900L476 850Z','M458 774C700 744 1200 734 1620 744V802C1560 792 1500 812 1440 800C1360 814 1300 794 1220 806C1140 794 1080 812 1000 800C900 814 820 792 740 806C660 794 600 812 540 798C510 806 470 796 458 774Z',480,1620,0)
    w=G_(z=12,rond=5,bol=6,bolr=10,vlek=.16);i=next(i for i,v in enumerate(bg) if (v.get('d') or '')=='M1030 880V700');
    w.vorm('M1019 884L1021 690H1041L1043 884Z','#8a5a36',2.6);w.vorm('M938 699L1122 695L1150 726L1122 755L940 751Z','#b9804c',3);w.streep('M956 712L1110 708M952 742L1108 745','#8a5a36',1.6,0,eigen=False);[w.ovaal(x,y,2.6,2.6,'#4a3024',0,eigen=False) for x,y in((948,710),(948,741),(1118,706),(1118,744))]
    [w.ovaal(1018+a,884+b_,r,r*.7,'#a8968a',2) for a,b_,r in((-10,0,14),(14,3,16),(36,1,11))];P(w);return l
if __name__=='__main__':
    R.seed(5);l=grond()
    for k,n in((0,'paddag'),(1,'pad')):
        m=dict(LICHT[n]);m['lampen']=[(1410,730,150,K,1.0),(1600,800,300,K,.25)] if k else [];im=schilder(l,m,((9,.7),(4.5,.3),(2.4,.12)),.66);V=Image.fromarray((np.dstack([im,l.al])*255).astype(np.uint8))
        B=Image.open(f'w/lucht{k}.png').convert('RGBA').crop((75,25,2075,1275))
        def leg(f,sx,tx,ty,x0,y0):  # laag in wereldeenheden (x0,y0) linksboven, geschaald
            i=Image.open(f).convert('RGBA');i=i.resize((int(i.width*sx),int(i.height*sx)),Image.LANCZOS);B.alpha_composite(i.crop((max(0,-int((x0*sx+tx)*1.25)),max(0,-int((y0*sx+ty)*1.25)),i.width,i.height)),(max(0,int((x0*sx+tx)*1.25)),max(0,int((y0*sx+ty)*1.25))))
        for f in(f'w/berg{k}.png',f'w/heuvel{k}.png'):leg(f,1.15,-120,60,-60,-20)
        leg(f'w/wolk0{k}.png',.9,1060,120,0,0);leg(f'w/wolk1{k}.png',.9,120,250,0,0);leg(f'w/wolk2{k}.png',.8,640,40,0,0)
        B.alpha_composite(V);B.convert('RGB').save(f'x/bg-{n}.png');print(n)
