# wij.py: Sanne en Ramon, vanuit vijf richtingen (0 = van voren, 90 = opzij, 180 = op de rug), in losse delen
import figuren as fg
from figuren import *
for k in [k for k in D if k[:2] in('s_','r_') or k=='blos']:del D[k]
SAN=dict(n='s',mouw='#3b3f58',romp='#3f4462',rompd='#30344e',broek='#54707a',broekd='#456069',tas='#3f9390',tasd='#2d6f78',laars='#9a5636',haar='#b88d58',haard='#8a6238',haarl='#e2bf85',huid='#f3bd98',huidd='#dd9f7a',rol='#e0a83e',sok='#e9dcc4',oog='#5b8299',wenk='#8a6238',band='#9db0ea')
RAM=dict(n='r',mouw='#efe4cb',romp='#efe4cb',rompd='#d6c6a4',broek='#7f7656',broekd='#685f45',tas='#bf5f42',tasd='#8c423c',laars='#8a5638',haar='#a8683a',haard='#7d4826',haarl='#c98a52',huid='#eeaf88',huidd='#d6926c',rol='#6f8a8a',sok='#c9c2a8',oog='#5d7a66',wenk='#8a5630',band='#3a3a44')
def cs(t):t=math.radians(t);return math.cos(t),math.sin(t)
def been(c,t,k,l):
    "een heel been, k=-1/1; geeft groepen"
    co,s=cs(t);x=k*14*co;w=11.5;san=c['n']=='s';b=c['broek'] if k*co-.01<0 or abs(co)<.2 and k<0 else c['broekd'];v=s*3
    a=g(2)
    if san:a.vorm(f'M{x-9:.0f}-66C{x-10:.0f}-40 {x-8:.0f}-24 {x-8:.0f}-14H{x+8:.0f}C{x+9:.0f}-28 {x+11:.0f}-44 {x+10:.0f}-66Z',c['huid'] if b==c['broek'] else c['huidd'],2.6)
    else:a.vorm(f'M{x-13:.0f}-92L{x-10:.0f}-14H{x+10:.0f}L{x+13:.0f}-92Z',b,2.8)
    a.vorm(f'M{x-10:.0f}-27C{x-4:.0f}-23 {x+4:.0f}-23 {x+10:.0f}-27L{x+10:.0f}-14H{x-10:.0f}Z',c['sok'],2)
    if san:a.vorm(f'M{x-13-abs(s)*3:.0f}-94L{x-14-abs(s)*2:.0f}-58C{x-5:.0f}-54 {x+6:.0f}-54 {x+14+abs(s)*2:.0f}-58L{x+13+abs(s)*3:.0f}-94Z',b,2.8)
    o=g(2,bol=5,bolr=9);r1=13*abs(co)+13*abs(s);r2=13*abs(co)+26*abs(s);L,Rr=(r1,r2) if s>=0 else (r2,r1);o.vorm(f'M{x-L-1:.0f} 2C{x-L-2:.0f}-9 {x-L*.7:.0f}-18 {x:.0f}-18C{x+Rr*.5:.0f}-18 {x+Rr+2:.0f}-8 {x+Rr+1:.0f} 2Z',c['laars'] if b==c['broek'] else '#6b3f30',2.8);o.vorm(f'M{x-L-2:.0f} 1H{x+Rr+2:.0f}V6H{x-L-2:.0f}Z','#3c2a33',2.2)
    if co>.3:o.streep(f'M{x-4+s*8:.0f}-13l8 3M{x-4+s*8:.0f}-9l8 3','#f0d9a8',1.8,0,eigen=False)
    return [a,o]
def arm(c,t,k):
    co,s=cs(t);san=c['n']=='s';ver=k*s*1. ;X=k*co;d=k if co>=0 else k
    q=lambda x:x*abs(co) if abs(co)>.9 else x*.78*abs(co)+0
    f=lambda u:k*(1 if co>=0 else -1)*u*abs(co)**.8
    a=g(3);h=c['huid'] if k<0 else c['huidd'];m=c['mouw'] if k<0 else c['rompd'];dx=s*4
    P=lambda u:f'{f(u)+dx:.0f}'
    if san:
        a.vorm(f'M{P(38)}-132C{P(44)}-116 {P(42)}-102 {P(40)}-92L{P(53)}-90C{P(56)}-104 {P(56)}-122 {P(52)}-138Z' if abs(co)>.9 else f'M{f(44)-7+dx:.0f}-130L{f(46)-6+dx:.0f}-90H{f(46)+7+dx:.0f}L{f(44)+7+dx:.0f}-130Z',h,2.6)
        a.ovaal(f(46)+dx,-84,8.5,10,h,2.4)
        a.vorm(f'M{P(22)}-156C{P(38)}-160 {P(50)}-146 {P(55)}-124C{P(48)}-118 {P(42)}-118 {P(36)}-122C{P(34)}-130 {P(30)}-134 {P(24)}-136Z' if abs(co)>.9 else f'M{f(30)-9+dx:.0f}-156C{f(44)-12+dx:.0f}-140 {f(44)-10+dx:.0f}-128 {f(44)-9+dx:.0f}-120H{f(44)+10+dx:.0f}C{f(44)+12+dx:.0f}-134 {f(40)+8+dx:.0f}-150 {f(30)+5+dx:.0f}-156Z',m,2.8)
    else:
        a.ovaal(f(46)+dx,-84,9,10,h,2.4)
        if abs(co)>.9:a.vorm(f'M{P(22)}-156C{P(40)}-158 {P(50)}-136 {P(54)}-112C{P(56)}-102 {P(56)}-98 {P(54)}-93C{P(48)}-88 {P(42)}-89 {P(38)}-93C{P(38)}-108 {P(34)}-120 {P(24)}-128Z',m,2.8)
        else:a.vorm(f'M{f(30)-9+dx:.0f}-156C{f(44)-13+dx:.0f}-136 {f(46)-11+dx:.0f}-110 {f(46)-9+dx:.0f}-92H{f(46)+10+dx:.0f}C{f(46)+12+dx:.0f}-112 {f(40)+10+dx:.0f}-148 {f(30)+5+dx:.0f}-156Z',m,2.8)
        a.vorm(f'M{f(46)-10+dx:.0f}-99C{f(46)-4+dx:.0f}-95 {f(46)+4+dx:.0f}-95 {f(46)+10+dx:.0f}-99V-91C{f(46)+4+dx:.0f}-87 {f(46)-4+dx:.0f}-87 {f(46)-10+dx:.0f}-91Z',c['rompd'],1.8)
    return [a]
def rugzak(c,t):
    co,s=cs(t);x=-s*34;w=28*abs(co)+21*abs(s);L=[];P=lambda u:f'{x+u*w/28:.0f}'
    b=g(5,bol=12,bolr=20);b.vorm(f'M{P(-27)}-94C{P(-35)}-130 {P(-32)}-162 {P(-18)}-168C{P(-6)}-172 {P(8)}-172 {P(20)}-168C{P(33)}-162 {P(35)}-130 {P(27)}-94C{P(12)}-85 {P(-12)}-85 {P(-27)}-94Z',c['tas'],3)
    b.vorm(f'M{P(-30)}-140C{P(-34)}-166 {P(-16)}-172 {P(0)}-172C{P(16)}-172 {P(34)}-166 {P(30)}-140C{P(14)}-132 {P(-14)}-132 {P(-30)}-140Z',c['tasd'],2.6)
    if co<0:b.vorm(f'M{P(-20)}-98C{P(-22)}-112 {P(-22)}-122 {P(-18)}-126H{P(18)}C{P(22)}-122 {P(22)}-112 {P(20)}-98C{P(8)}-92 {P(-8)}-92 {P(-20)}-98Z',c['tasd'],2.4);b.streep(f'M{P(-16)}-120H{P(16)}','#e6c27c',2,0,eigen=False);b.vorm(f'M{P(-5)}-142H{P(5)}V-128H{P(-5)}Z','#e6c27c',2)
    q=40*abs(co)+16*abs(s);r=g(4,bol=8,bolr=11);r.vorm(f'M{x-q:.0f}-172C{x-q-2:.0f}-188 {x+q+2:.0f}-188 {x+q:.0f}-172C{x+q+2:.0f}-158 {x-q-2:.0f}-158 {x-q:.0f}-172Z',c['rol'],2.8);r.streep(f'M{x-q*.6:.0f}-181V-162M{x+q*.6:.0f}-181V-162','#7a4a2c',4,1.6);return [b,r]
def romp(c,t):
    co,s=cs(t);w=34*abs(co)+21*abs(s);x=0;P=lambda u:f'{x+u*w/34:.0f}';san=c['n']=='s';a=g(3,bol=10,bolr=18)
    if san:
        a.vorm(f'M{P(-31)}-86C{P(-33)}-112 {P(-36)}-146 {P(-25)}-160C{P(-10)}-168 {P(10)}-168 {P(25)}-160C{P(36)}-146 {P(33)}-112 {P(31)}-86C{P(18)}-80 {P(-18)}-80 {P(-31)}-86Z',c['romp'],3)
        if co>-.2:fx=s*9;a.vorm(f'M{-12+fx:.0f}-164C{-8+fx:.0f}-152 {8+fx:.0f}-152 {12+fx:.0f}-164Z',c['huid'],2);a.streep(f'M{-14+fx:.0f}-163C{-9+fx:.0f}-148 {9+fx:.0f}-148 {14+fx:.0f}-163','#555b7c',3,0,eigen=False)
    else:
        a.vorm(f'M{P(-35)}-80C{P(-38)}-120 {P(-38)}-150 {P(-26)}-162C{P(-10)}-170 {P(10)}-170 {P(26)}-162C{P(38)}-150 {P(38)}-120 {P(35)}-80C{P(20)}-73 {P(-20)}-73 {P(-35)}-80Z',c['romp'],3);a.vorm(f'M{P(-35)}-90C{P(-14)}-83 {P(14)}-83 {P(35)}-90L{P(35)}-80C{P(20)}-73 {P(-20)}-73 {P(-35)}-80Z',c['rompd'],2)
        if co>-.2:
            fx=s*13;k=abs(co)*.5+.5;a.vorm(f'M{fx-13*k:.0f}-166L{fx-9*k:.0f}-78H{fx+10*k:.0f}L{fx+13*k:.0f}-166C{fx+5:.0f}-158 {fx-5:.0f}-158 {fx-13*k:.0f}-166Z','#a6b4c6',2.4)
            for q in(-1,1):a.vorm(f'M{fx+q*13*k:.0f}-169L{fx+q*23*k:.0f}-156L{fx+q*11*k:.0f}-140Z',c['rompd'],2.2)
            a.streep(f'M{fx-11*k:.0f}-134L{fx-9*k:.0f}-80','#9a8f72',2,0,eigen=False)
    if co>-.2:
        fx=s*8
        for q in(-1,1):
            if abs(s)>.5 and q<0:continue
            a.streep(f'M{fx+q*25*abs(co)**.5:.0f}-160C{fx+q*24*abs(co)**.5:.0f}-136 {fx+q*26*abs(co)**.5:.0f}-118 {fx+q*29*abs(co)**.5:.0f}-106',c['tasd'],7,2.4)
    return [a]
def lijf(c,t):
    co,s=cs(t);B=been(c,t,-1,0)+been(c,t,1,0);
    return B,rugzak(c,t),romp(c,t)
def hoofd(c,t):
    co,s=cs(t);san=c['n']=='s';G_=[];R=28;fx=s*6;voor=co>-.3
    a=g(2,bol=6,bolr=12)
    if san:
        # haar achter
        bx=-s*12;re=32-s*24 if voor else 32-s*10
        if not voor:
            a.vorm(f'M{-25+bx*.5:.0f}-206C{-37+bx:.0f}-188 {-28+bx:.0f}-168 {-36+bx*1.4:.0f}-150C{-38+bx*1.4:.0f}-142 {-34+bx:.0f}-136 {-27+bx:.0f}-131C{-20+bx:.0f}-138 {-12+bx*.5:.0f}-128 {-5+bx*.4:.0f}-129C{2:.0f}-136 {re*.5:.0f}-127 {re*.75:.0f}-131C{re+4:.0f}-138 {re+2:.0f}-148 {re:.0f}-156C{re-5:.0f}-172 {re+4:.0f}-190 {re-5:.0f}-208Z',c['haar'],2.8)
        else:
            for q in(-1,1):
                if q>0 and abs(s)>.9:continue
                o=(q*24+bx*(1.1 if q<0 else .25));b_=12 if abs(s)<.1 else (17 if q<0 else 6);b_=15 if abs(s)>.9 else b_
                a.vorm(f'M{q*19-s*6:.0f}-212C{o-b_*.9:.0f}-200 {o-b_*.8:.0f}-172 {o-b_*1.1:.0f}-154C{o-b_*1.25:.0f}-144 {o-b_*.9:.0f}-136 {o-b_*.5:.0f}-129C{o:.0f}-137 {o+b_*.4:.0f}-130 {o+b_*.7:.0f}-132C{o+b_*1.1:.0f}-142 {o+b_*1.1:.0f}-152 {o+b_*.9:.0f}-162C{o+b_*.7:.0f}-180 {q*19+6:.0f}-194 {q*19+6:.0f}-212Z',c['haar'],2.8)
        for u in((-22,-12,0,12,22) if co<0 else(-27,27)):a.streep(f'M{u*.8+bx*.5:.0f}-196C{u+bx:.0f}-180 {u*.9+bx:.0f}-162 {u*1.1+bx*1.3:.0f}-146',c['haarl'] if u%3==0 or abs(u)>20 else c['haard'],2.4,0,eigen=False)
    if voor or not san:a.vorm(f'M{-10+s*2:.0f}-170L-10-154H11L{11+s*2:.0f}-170Z',c['huidd'],2.2)
    if not san and co<-.2:a.ovaal(-25*abs(co)-s*3,-192,6,8,c['huidd'],2.2);a.ovaal(25*abs(co)-s*3,-192,6,8,c['huidd'],2.2)
    G_.append(a);h=g(2,bol=9,bolr=18)
    if voor:
        if san:h.vorm(f'M{-26+fx*.4:.0f}-190C{-27+fx*.3:.0f}-220 {27+fx:.0f}-220 {26+fx:.0f}-190C{26+fx:.0f}-166 {14+fx:.0f}-150 {fx:.0f}-149C{-13+fx*.8:.0f}-150 {-25+fx*.4:.0f}-166 {-26+fx*.4:.0f}-190Z',c['huid'],2.8)
        else:h.vorm(f'M{-26+fx*.4:.0f}-192C{-27+fx*.3:.0f}-222 {28+fx:.0f}-222 {27+fx:.0f}-192C{28+fx:.0f}-168 {17+fx:.0f}-147 {fx:.0f}-146C{-16+fx*.8:.0f}-147 {-26+fx*.4:.0f}-168 {-26+fx*.4:.0f}-192Z',c['huid'],2.8)
        for q in(-1,1):
            an=t+q*88;X=R*math.sin(math.radians(an))
            if math.cos(math.radians(an))>-.1 or abs(s)<.1:h.ovaal(X if abs(s)<.1 else -12+fx*0,-184,5.5,8,c['huidd'],2)
            if san and (abs(s)<.1 or q<0):h.streep(f'M{(X if abs(s)<.1 else -13):.0f}-177a4.5 5.5 0 1 0 2 0','#dfe4ee',2.6,1.2)
        for q in(-1,1):
            an=math.radians(t+q*36)
            if math.cos(an)>.2:h.ovaal(R*.93*math.sin(an),-172,7*math.cos(an)**.6,5,'#ee8a78',0,op=.5,eigen=False)
        if not san:
            L,Q=-25+fx*.4,26+fx
            h.vorm(f'M{L:.0f}-186C{L+4:.0f}-172 {L+9:.0f}-164 {fx-9:.0f}-165C{fx-4:.0f}-169 {fx+4:.0f}-169 {fx+10:.0f}-165C{Q-7:.0f}-164 {Q-3:.0f}-174 {Q:.0f}-187C{Q+3:.0f}-166 {17+fx:.0f}-147 {fx:.0f}-145C{-16+fx*.8:.0f}-146 {L-1:.0f}-166 {L:.0f}-186Z',c['haar'],0,'opacity=".62"',eigen=False)
            for i in range(34):
                an=rnd.uniform(.25,2.9);rr=rnd.uniform(.72,1.0);X=fx+25*rr*math.cos(an);Y=-172+25*rr*math.sin(an)
                if Y>-166:h.streep(f'M{X:.0f} {Y:.0f}l{rnd.uniform(-1.5,1.5):.1f} 3',c['haard'],1.2,0,eigen=False)
    G_.append(h);b=g(3,bol=8,bolr=14)
    if san:
        if voor:
            # haar strak naar achteren, band, haar langs het gezicht
            b.vorm(f'M{-28-s*4:.0f}-196C{-30-s*8:.0f}-226 {-14-s*4:.0f}-236 {0-s*2:.0f}-235C{16:.0f}-235 {29+s*2:.0f}-224 {28+s*4:.0f}-200C{16+fx:.0f}-213 {-12+fx:.0f}-213 {-28-s*4:.0f}-196Z',c['haar'],2.8)
            for u in(-15,-5,5,15):b.streep(f'M{u+fx*.4:.0f}-212C{u*.9:.0f}-222 {u*.7-s*4:.0f}-228 {u*.5-s*6:.0f}-233',c['haarl'] if u>0 else c['haard'],1.8,0,eigen=False)
            b.vorm(f'M{-29-s*4:.0f}-200C{-20-s*2:.0f}-226 {18+fx*.4:.0f}-229 {29+s*3:.0f}-202L{27+s*4:.0f}-192C{18+fx*.5:.0f}-214 {-16-s:.0f}-213 {-27-s*4:.0f}-188Z',c['band'],2.6)
            for q in((-1,1) if abs(s)<.1 else(-1,)):
                x0=q*26-s*4;b.vorm(f'M{x0-q*1:.0f}-198C{x0+q*5:.0f}-184 {x0-q*1:.0f}-172 {x0+q*6:.0f}-160C{x0+q*11:.0f}-150 {x0+q*9:.0f}-140 {x0+q*3:.0f}-134C{x0-q*1:.0f}-140 {x0+q*1:.0f}-150 {x0-q*3:.0f}-158C{x0-q*7:.0f}-170 {x0-q*2:.0f}-184 {x0-q*1:.0f}-198Z',c['haar'],2.4);b.streep(f'M{x0+q*1:.0f}-188C{x0+q*2:.0f}-176 {x0:.0f}-166 {x0+q*5:.0f}-154q{q*1}6 {-q*1} 12',c['haarl'],2.4,0,eigen=False)
        else:
            b.vorm(f'M{-27-s*2:.0f}-196C{-30-s*4:.0f}-226 {-14-s*2:.0f}-236 0-235C14-236 {30-s*2:.0f}-226 {27-s*2:.0f}-196C{24:.0f}-186 {-24:.0f}-186 {-27-s*2:.0f}-196Z',c['haar'],2.8);[b.streep(f'M{u*.5:.0f}-233C{u:.0f}-222 {u*1.1:.0f}-206 {u:.0f}-192',c['haarl'] if u in(-7,14) else c['haard'],2,0,eigen=False) for u in(-18,-7,4,14)]
            b.vorm(f'M{-28-s*2:.0f}-206C{-16-s*2:.0f}-224 {16:.0f}-226 {28-s*2:.0f}-208L{28-s*2:.0f}-198C{16:.0f}-214 {-16-s*2:.0f}-213 {-28-s*2:.0f}-195Z',c['band'],2.6)
    else:
        if not voor:b.vorm(f'M{-26-s*2:.0f}-210C{-29-s*2:.0f}-186 {-20-s*3:.0f}-170 {-s*3:.0f}-170C{20-s*3:.0f}-170 {27-s*3:.0f}-188 {25:.0f}-210Z',c['haar'],2.6);[b.streep(f'M{u-s*2:.0f}-200q{u*.1:.0f} 14 {-u*.1:.0f} 26',c['haard'],1.8,0,eigen=False) for u in(-16,-6,5,15)]
        else:
            for q in((-1,1) if abs(s)<.1 else(-1,)):
                x0=q*25-s*2;b.vorm(f'M{x0-q*4:.0f}-206L{x0+q*3:.0f}-206C{x0+q*6:.0f}-196 {x0+q*3:.0f}-186 {x0:.0f}-180C{x0-q*5:.0f}-186 {x0-q*5:.0f}-196 {x0-q*4:.0f}-206Z',c['haar'],2)
        hd='#42424e';hl='#363641'
        if voor:b.streep(f'M{-24-s*-2:.0f}-198C{-26+s*8:.0f}-172 {-16+s*8:.0f}-148 {fx*.8:.0f}-140'+(f'C{18+fx:.0f}-148 {27+fx*.5:.0f}-172 {25:.0f}-198' if abs(s)<.1 else ''),'#22222c',2.2,0,eigen=False);b.streep(f'M{fx*.8:.0f}-141v12','#22222c',3.6,1.2);b.ovaal(fx*.8,-138,3.4,4,'#4a4a58',1.4)
        b.vorm('M-27-208C-30-238-16-250 0-246C15-250 30-238 27-208Z',hd,3);b.streep('M0-246C-2-236-1-228 0-222','#2c2c36',1.8,0,eigen=False)
        b.vorm('M-28-219C-10-212 10-212 28-219V-208C10-201-10-201-28-208Z',hl,2);[b.streep(f'M{u}-213v6','#5a5a68',2.4,0,eigen=False) for u in(-18,-9,0,9,18)]
        b.vorm('M-52-199C-44-218-26-213 0-216C26-213 42-220 53-201C56-193 46-193 36-199C16-193-8-197-20-195C-34-193-42-190-50-192C-55-194-54-197-52-199Z' if voor else 'M-52-200C-40-216-24-218 0-218C24-218 42-214 52-200C50-190 38-196 26-194C8-190-10-191-24-194C-38-196-50-190-52-200Z',hd,3)
    G_.append(b);return G_
def gezicht(c,t):
    "ogen en mond voor deze kijkrichting; namen n_o<t>_x en n_m<t>_x"
    co,s=cs(t);n=c['n'];san=n=='s';R=27;fx=s*6;pl=dict(rond=1.5,bol=0,vlek=.03,lijn=.8);ogen=[]
    for q in(-1,1):
        an=math.radians(t*.82+q*(25-abs(s)*3));math.cos(an)>.15 and ogen.append((R*math.sin(an),max(.55,math.cos(an)**.55),q))
    y=-186
    def o(naam,wenk,soort):
        a=Groep(0,**pl)
        for x,k,q in ogen:
            if soort=='open':a.ovaal(x,y,6*k,7,'#fffaf0',2);a.ovaal(x+s*2*k,y+.5,3.1*k,3.9,c['oog'],0,eigen=False);a.ovaal(x+s*2.4*k,y+.3,1.7*k,2.3,'#1d1426',0,eigen=False);a.ovaal(x+s*2*k-1,y-1.6,1,1.2,'#fff',0,eigen=False);a.streep(f'M{x-6*k:.1f} {y-3}C{x-3*k:.1f} {y-8} {x+3*k:.1f} {y-8} {x+6*k:.1f} {y-3}','#5b3a35',2 if not san else 2.8,0,eigen=False)
            elif soort=='dicht':a.streep(f'M{x-5.5*k:.1f} {y+1}q{5.5*k:.1f} 5 {11*k:.1f} 0','#5b2f35',2.6,0,eigen=False)
            else:a.streep(f'M{x-6*k:.1f} {y+2}q{6*k:.1f}-8 {12*k:.1f} 0','#5b2f35',2.8,0,eigen=False)
            if san and soort!='blij':a.streep(f'M{x+(q if abs(s)<.1 else 1)*5.5*k:.1f} {y-3}l{2.6*(q if abs(s)<.1 else 1)}-2.4','#4a2530',1.8,0,eigen=False)
            i,u=wenk;w=6.5*k;  # i: binnenkant, u: buitenkant (omhoog = negatief)
            l,r=(u,i) if q<0 else (i,u);a.streep(f'M{x-w:.1f} {y-11+l:.1f}Q{x:.1f} {y-14.5+min(l,r)*.5:.1f} {x+w:.1f} {y-11+r:.1f}',c['wenk'],3.2 if san else 4,0,eigen=False)
        deel(f'{n}_o{t}_{naam}',(fx,y),a)
    o('gewoon',(-1.5,1),'open');o('dicht',(0,1),'dicht');o('blij',(-2,-1),'blij');o('boos',(5,-3),'open');o('verlegen',(-4,3),'open')
    # neus hoort bij de ogenlaag, maar staat vast
    a=g(2,rond=3,bol=5,bolr=7,vlek=.04);nx=R*math.sin(math.radians(t))*.98+fx*.25
    if san:a.vorm(f'M{nx-3-s*3:.1f}-184C{nx-5-s*4:.1f}-176 {nx-6-s*2:.1f}-170 {nx:.1f}-169C{nx+6+s*3:.1f}-169 {nx+5+s*4:.1f}-175 {nx+2+s:.1f}-184Z',c['huid'],0);a.streep(f'M{nx-4-s:.1f}-171q{4+s*2:.1f} 4 {8+s*2:.1f}-1','#c07a5c',2,0,eigen=False)
    else:a.vorm(f'M{nx-3-s*4:.1f}-188C{nx-7-s*4:.1f}-176 {nx-8-s*2:.1f}-167 {nx:.1f}-166C{nx+8+s*3:.1f}-166 {nx+7+s*4:.1f}-176 {nx+2+s:.1f}-188Z','#eba07a',2.2)
    L=[]
    if not san:
        m=g(2,rond=3,bol=4,bolr=6,vlek=.08);k=.55+.45*abs(co);mx=fx+s*9;m.vorm(f'M{mx:.1f}-166C{mx-5*k:.1f}-169 {mx-12*k:.1f}-167 {mx-16*k:.1f}-162C{mx-11*k:.1f}-159 {mx-4*k:.1f}-160 {mx:.1f}-161C{mx+4*k:.1f}-160 {mx+11*k:.1f}-159 {mx+16*k:.1f}-162C{mx+12*k:.1f}-167 {mx+5*k:.1f}-169 {mx:.1f}-166Z',c['haar'],2);L=[m]
    deel(f'{n}_neus{t}',(fx,-170),*(L+[a]))
    mx=fx+s*9;k=.6+.4*abs(co);my=-159 if san else -155
    a=Groep(0,**pl);a.streep(f'M{mx-10*k:.1f} {my-2}q{10*k:.1f} 8 {20*k:.1f}-.5','#b0505a' if san else '#8a2f34',3.2 if san else 3,0,eigen=False);deel(f'{n}_m{t}_dicht',(mx,my),a)
    a=Groep(0,**pl);a.streep(f'M{mx-8*k:.1f} {my+2}q{8*k:.1f}-6 {16*k:.1f} 0','#8a3a3c',2.8,0,eigen=False);deel(f'{n}_m{t}_frons',(mx,my),a)
    a=Groep(0,**pl);a.vorm(f'M{mx-9*k:.1f} {my-3}C{mx-4*k:.1f} {my-1} {mx+4*k:.1f} {my-1} {mx+9*k:.1f} {my-3}C{mx+9*k:.1f} {my+6} {mx+4*k:.1f} {my+9} {mx:.1f} {my+9}C{mx-5*k:.1f} {my+9} {mx-9*k:.1f} {my+5} {mx-9*k:.1f} {my-3}Z','#6b1f2e',2);a.vorm(f'M{mx-7.5*k:.1f} {my-2}C{mx-3*k:.1f} {my-.5} {mx+3*k:.1f} {my-.5} {mx+7.5*k:.1f} {my-2}L{mx+6.5*k:.1f} {my+1.5}H{mx-6.5*k:.1f}Z','#fff',0);deel(f'{n}_m{t}_open',(mx,my),a)
    a=Groep(0,**pl);a.ovaal(mx,my+1,4.2*k,5,'#6b1f2e',2);deel(f'{n}_m{t}_o',(mx,my),a)
    a=Groep(0,rond=2,bol=0,vlek=0,lijn=0)
    for q in(-1,1):
        an=math.radians(t+q*36)
        if math.cos(an)>.2:a.ovaal(R*.9*math.sin(an),-172,9,6,'#f0523f',0,op=.55)
    deel(f'{n}_b{t}',(fx,-172),a)
for c in(SAN,RAM):
    n=c['n']
    for t in(0,45,135,180):
        B,Z,Rp=lijf(c,t);co=cs(t)[0]
        if t in(0,180):deel(f'{n}_l{t}',(0,-88),*B);deel(f'{n}_t{t}',(0,-88),*(Z+Rp if co>0 else Rp+Z));deel(f'{n}_al{t}',(-28,-148),*arm(c,t,-1));deel(f'{n}_ar{t}',(28,-148),*arm(c,t,1))
        else:
            V,N=(arm(c,t,1),arm(c,t,-1)) if co>0 else (arm(c,t,-1),arm(c,t,1));deel(f'{n}_t{t}',(0,-88),*(V+B+(Z+Rp if co>0 else Rp+Z)+N))
    for t in(0,45,90,135,180):deel(f'{n}_h{t}',(0,-158),*hoofd(c,t))
    for t in(0,45,90):gezicht(c,t)
    # opzij: losse ledematen om te lopen
    san=n=='s'
    for k in 'va':
        v=k=='v';br=c['broek'] if v else c['broekd'];h=c['huid'] if v else c['huidd'];lz=c['laars'] if v else '#6b3f30'
        a=g(2)
        if san:a.vorm('M-10-68C-11-58-10-50-9-45C-4-39 6-39 11-45C13-54 13-60 12-68Z',h,2.6);a.vorm('M-16-98C-19-80-18-68-17-60C-6-55 8-55 17-60C19-72 19-84 16-98Z',br,2.8)
        else:a.vorm('M-15-98C-19-76-14-58-12-46C-5-39 8-39 13-46C17-62 19-80 16-98Z',br,2.6)
        deel(f'{n}_dij_{k}',(0,-90),a);a=g(2)
        if san:a.vorm('M-9-52C-14-40-10-26-8-14H9C10-28 12-40 11-52C6-58-5-58-9-52Z',h,2.6)
        else:a.vorm('M-12-52C-14-38-11-26-10-14H10C12-28 15-38 13-52C6-59-6-59-12-52Z',br,2.6)
        a.vorm('M-11-26C-4-22 6-22 11-26L11-14C4-11-6-11-11-14Z',c['sok'],2);b=g(2,bol=5,bolr=9);b.vorm('M-13-18C-15-9-15-3-14 1H27C29-7 22-12 13-14L11-19C4-16-6-16-13-18Z',lz,2.8);b.vorm('M-15 0H28C28 5 27 6 25 6H-13C-15 6-16 4-15 0Z','#3c2a33',2.2);b.streep('M12-13L17-9M7-14L12-8','#f0d9a8',1.8,0,eigen=False);deel(f'{n}_kuit_{k}',(0,-49),a,b)
        mw=c['mouw'] if v else c['rompd'];a=g(3)
        if san:a.vorm('M-7-132C-9-122-8-116-7-113C-3-109 4-109 7-113C9-122 9-128 8-132Z',h,2.4);a.vorm('M-11-154C-16-142-14-132-13-124C-5-120 6-120 13-124C14-134 14-144 10-154C4-160-4-160-11-154Z',mw,2.8)
        else:a.vorm('M-11-153C-16-140-13-124-11-113C-4-108 6-108 10-113C14-126 14-142 11-153C4-160-4-160-11-153Z',mw,2.6)
        deel(f'{n}_arm_{k}',(0,-148),a);a=g(3);a.ovaal(7,-86,8.5,9.5,h,2.4);a.vorm('M1-90C-3-86-4-80 0-79C3-79 5-83 6-87Z',h,1.6)
        if san:a.vorm('M-7-118C-6-108-2-98 0-93C4-90 9-91 12-95C12-106 10-114 7-119C3-123-4-123-7-118Z',h,2.6)
        else:a.vorm('M-11-119C-10-108-4-98-2-93C3-90 11-91 14-95C15-106 13-114 10-120C4-126-6-126-11-119Z',mw,2.6);a.vorm('M-3-97C3-93 11-94 15-98L16-91C10-87 3-87-2-90Z',c['rompd'],1.8)
        deel(f'{n}_hand_{k}',(0,-117),a)
    deel(f'{n}_t90',(0,-88),*(romp(c,90)+rugzak(c,90)))
from bewoners import BINF;pak('wij',[k for k in D if k[:2] in('s_','r_')],((0,DAGF),(1,NACHTF),(2,BINF)))
