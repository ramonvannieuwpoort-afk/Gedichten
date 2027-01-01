# figuren.py: de poppetjes, in losse onderdelen, geschilderd met dezelfde verf als het dorp
from verf import *;import json,sys
from PIL import Image
F=1.6;BOX=(-130,-315,260,340);w_,h_=int(BOX[2]*F),int(BOX[3]*F)
DAGF=dict(zon=(1.55,1.22,.82),hemel=(.46,.50,.68),bodem=(.20,.14,.08),schaduw=.6)
NACHTF=dict(zon=(.20,.28,.58),hemel=(.20,.17,.36),bodem=(.06,.03,.05),schaduw=.6,lampen=[(-150,-190,210,(1.9,.95,.34),.95),(130,-150,150,(1.9,.95,.34),.45)])
D={}   # naam -> (lagen, draaipunt)
def deel(naam,draai,*gs):D[naam]=(gs,draai)
def g(z=3,**k):
    o=dict(rond=4,bol=7,bolr=13,vlek=.07,lijn=.95,grof=8);o.update(k);return Groep(z=z,**o)
plat=dict(rond=1.5,bol=0,vlek=.03,lijn=.8)
HUID='#f0b48e'
def zijkant(n,jas,jasd,broek,broekd,tas,tasd,laars,hoed,haar,meisje):
    for k,b,bd,lz in(('v',broek,jas,laars),('a',broekd,jasd,'#6b3f30')):
        a=g(2);a.vorm('M-15-98C-19-76-14-58-12-46C-5-39 8-39 13-46C17-62 19-80 16-98Z',b,2.6);deel(n+'_dij_'+k,(0,-90),a)
        a=g(2);a.vorm('M-12-52C-14-38-11-26-10-14H10C12-28 15-38 13-52C6-59-6-59-12-52Z',b,2.6);a.vorm('M-12-24C-4-20 6-20 12-24L12-15C4-11-6-11-12-15Z','#e9dcc4' if meisje else '#c9c2a8',2)
        c=g(2,bol=5,bolr=9);c.vorm('M-13-18C-15-9-15-3-14 1H27C29-7 22-12 13-14L11-19C4-16-6-16-13-18Z',lz,2.8);c.vorm('M-15 0H28C28 5 27 6 25 6H-13C-15 6-16 4-15 0Z','#3c2a33',2.2);c.streep('M12-13L17-9M7-14L12-8','#f0d9a8',1.8,0,eigen=False);deel(n+'_kuit_'+k,(0,-49),a,c)
        a=g(3);a.vorm('M-10-152C-15-140-12-124-10-113C-4-109 5-109 9-113C12-126 13-142 10-152C4-159-4-159-10-152Z',bd,2.6);deel(n+'_arm_'+k,(0,-148),a)
        a=g(3);a.ovaal(7,-86,8.5,9.5,HUID if k=='v' else '#d99a76',2.4);a.vorm('M1-90C-3-86-4-80 0-79C3-79 5-83 6-87Z',HUID if k=='v' else '#d99a76',1.6);a.vorm('M-10-119C-9-108-4-98-2-93C3-90 11-91 14-95C14-106 12-114 9-120C4-125-5-125-10-119Z',bd,2.6);a.vorm('M-3-96C3-92 11-93 15-97L16-91C10-87 3-87-2-90Z',tint('#f4e6cf',.02),1.8);deel(n+'_hand_'+k,(0,-117),a)
    a=g(3,bol=10,bolr=18);a.vorm('M-21-84C-27-108-25-140-17-155C-8-166 10-166 17-155C26-140 26-112 21-84C10-78-11-78-21-84Z',jas,3);a.vorm('M-22-92C-8-86 10-86 22-92L21-83C10-77-11-77-22-83Z',jasd,2)
    a.streep('M17-154C24-136 23-110 19-90','#f4e6cf',2,0,eigen=False);a.vorm('M-14-160C-6-152 12-152 18-160L16-168C6-164-4-164-12-168Z',jasd,2.2)
    a.vorm('M4-116L17-118L16-104L4-102Z',jasd,1.8)
    b=g(4,bol=10,bolr=18);b.vorm('M-16-92C-46-84-60-98-60-126C-60-154-46-168-18-163C-10-140-10-112-16-92Z',tas,3);b.vorm('M-58-118C-44-112-24-112-13-118C-12-108-13-100-15-93C-40-86-56-94-58-118Z',tasd,2.2);b.vorm('M-44-122H-30V-108H-44Z','#e6c27c',2);b.streep('M-18-160C-4-164 8-152 8-138C8-124-2-112-14-108',tasd,6,2.6)
    c=g(4,bol=7,bolr=10);c.ovaal(-38,-170,15,14,'#e0a83e' if meisje else '#7f8f58',2.8);c.streep('M-38-170a4 4 0 1 1 5 4a9 8 0 1 1-12-9','#8a5c26' if meisje else '#4e5a34',1.8,0,eigen=False);deel(n+'_romp',(0,-88),a,b,c)
    # hoofd
    L=[]
    if meisje:
        a=g(2,bol=6,bolr=12);a.vorm('M4-214C-24-214-34-192-36-172C-38-154-50-146-54-132C-40-124-20-130-10-146C-4-160 0-176 10-196Z',haar,2.8)
        for p in('M-22-196C-30-172-32-152-44-136','M-14-194C-22-170-20-152-30-132','M-6-190C-14-170-12-152-18-138'):a.streep(p,'#8d4526',1.8,0,eigen=False)
        L.append(a)
    a=g(2,bol=9,bolr=18);a.vorm('M-8-166L-9-150H10L12-162Z','#dd9f7a',2.2)
    if meisje:a.vorm('M-20-188C-22-216 26-220 31-192C31-189 31-187 30-185C37-183 39-176 34-173C32-172 31-171 30-169C28-155 16-148 5-149C-10-150-19-164-20-188Z',HUID,2.8)
    else:a.vorm('M-20-190C-22-218 25-222 31-194C31-191 31-189 30-187C42-187 47-174 39-169C36-167 32-167 30-167C30-152 19-145 6-146C-10-147-19-164-20-190Z','#e6a67e',2.8)
    a.ovaal(-7,-182,6,8,'#e29f7b',2);a.ovaal(20,-171,7,5,'#ee8a78',0,eigen=False,op=.55);L.append(a)
    b=g(3,bol=8,bolr=14)
    if meisje:
        b.vorm('M8-204C-4-198-12-188-12-168C-22-172-24-196-14-208Z',haar,2.4);b.vorm('M30-202C22-196 6-196 0-204L8-212H28Z',haar,2)
        b.vorm('M-24-202C-26-242 28-246 31-204C14-210-8-210-24-202Z',hoed,3)
        for x in(-12,0,12):b.streep(f'M{x+2}-207C{x}-218 {x+1}-226 {x*.6+3:.0f}-234','#b3322f',1.6,0,eigen=False)
        b.vorm('M-27-206C-10-216 16-218 33-208L32-197C16-206-8-205-25-195Z','#fbeedd',2.6);c=g(3,rond=6,bol=7,bolr=10)
        for i in range(13):
            q=i*2.4;r_=9*math.sqrt(i/13);c.ovaal(0+r_*math.cos(q),-240+r_*math.sin(q),5.5,5.5,'#fdf3e6',1.2 if i>8 else 0)
        L+=[b,c]
    else:
        b.vorm('M-20-204C-24-188-20-172-14-166C-8-170-10-186-4-190C-2-196 4-200 8-206Z',haar,2.4);b.vorm('M-22-204C-24-238-10-246 4-242C14-248 28-238 29-206Z',hoed,3);b.vorm('M-23-212C-6-206 14-206 29-212L29-204C12-198-8-198-23-204Z','#5b4630',2)
        b.vorm('M-40-198C-34-212 30-216 52-204C56-199 48-194 38-196C12-202-14-200-32-192C-38-190-42-194-40-198Z',hoed,3);b.streep('M-20-222L-28-240','#e0563f',3.6,2);L+=[b]
    deel(n+'_hoofd',(0,-158),*L)
    oog='#3a5a3c' if meisje else '#3b4f7a'
    def ogen(naam,wenk,soort):
        a=Groep(0,**plat)
        for x in(13,25):
            if soort=='open':a.ovaal(x,-187,5.2,7,'#fffaf0',2);a.ovaal(x+1.8,-186.5,2.6,3.6,oog,0,eigen=False);a.ovaal(x+2.4,-187,1.4,2,'#1d1426',0,eigen=False);a.ovaal(x+1.4,-189,1,1.2,'#fff',0,eigen=False)
            elif soort=='dicht':a.streep(f'M{x-5}-186q5 4 10 0','#5b2f35',2.6,0,eigen=False)
            else:a.streep(f'M{x-5}-184q5-7 10 0','#5b2f35',2.8,0,eigen=False)
            if meisje and soort!='blij':a.streep(f'M{x+4}-191l3-2.5','#4a2530',1.6,0,eigen=False)
        for p in wenk:a.streep(p,'#8d4526' if meisje else '#4b2c25',3.2,0,eigen=False)
        deel(f'{n}_o_{naam}',(18,-187),a)
    dy=0 if meisje else -1
    ogen('gewoon',('M8-198q5-3 9 0','M22-198q4-3 8 0'),'open');ogen('dicht',('M8-197q5-2 9 0','M22-197q4-2 8 0'),'dicht');ogen('blij',('M7-199q5-4 10 0','M21-200q5-3 9 0'),'blij');ogen('boos',('M7-200L17-195','M21-195L31-200'),'open');ogen('verlegen',('M7-196L16-200','M22-200L31-197'),'open')
    for m,f in dict(dicht='M11-161q8 5 15-1',frons='M11-157q8-6 15 0').items():
        a=Groep(0,**plat);a.streep(f,'#7a2f38',2.6,0,eigen=False);deel(f'{n}_m_{m}',(18,-160),a)
    a=Groep(0,**plat);a.vorm('M10-163C16-160 22-161 27-165C28-155 22-151 18-151C13-151 10-156 10-163Z','#6b1f2e',2);a.vorm('M12-162C16-160 22-161 26-163L25-160C21-158 16-158 13-159Z','#fff',0);deel(n+'_m_open',(18,-160),a)
    a=Groep(0,**plat);a.ovaal(19,-159,4,5,'#6b1f2e',2);deel(n+'_m_o',(18,-160),a)
def rug(n,jas,jasd,broek,broekd,tas,tasd,laars,hoed,haar,meisje):
    for k,s in(('l',-1),('r',1)):
        a=g(2);a.vorm(f'M{s*1}-92L{s*4}-14H{s*23}L{s*27}-92Z',broek if s<0 else broekd,2.8);a.vorm(f'M{s*3}-26C{s*9}-22 {s*18}-22 {s*25}-26L{s*24}-15H{s*4}Z','#e9dcc4' if meisje else '#c9c2a8',2)
        b=g(2,bol=5,bolr=9);b.vorm(f'M{s*2} 2C{s*1}-10 {s*4}-18 {s*13}-18C{s*24}-18 {s*29}-8 {s*29} 2Z',laars if s<0 else '#6b3f30',2.8);b.vorm(f'M{s*1} 1H{s*30}V6H{s*1}Z','#3c2a33',2.2);deel(f'{n}_rb_{k}',(s*14,-88),a,b)
        a=g(3);a.ovaal(s*46,-84,9,10,HUID,2.4);a.vorm(f'M{s*22}-156C{s*40}-158 {s*50}-136 {s*54}-112C{s*56}-102 {s*56}-98 {s*54}-93C{s*48}-88 {s*42}-89 {s*38}-93C{s*38}-108 {s*34}-120 {s*24}-128Z',jas if s<0 else jasd,2.8);a.vorm(f'M{s*37}-98C{s*42}-93 {s*50}-93 {s*56}-98L{s*55}-90C{s*49}-86 {s*42}-86 {s*37}-90Z','#f4e6cf',1.8);deel(f'{n}_ra_{k}',(s*28,-148),a)
    a=g(3,bol=10,bolr=18);a.vorm('M-34-82C-38-120-38-150-26-162C-10-170 10-170 26-162C38-150 38-120 34-82C20-75-20-75-34-82Z',jas,3)
    b=g(5,bol=12,bolr=20);b.vorm('M-27-94C-35-130-32-162-18-168C-6-172 8-172 20-168C33-162 35-130 27-94C12-85-12-85-27-94Z',tas,3);b.vorm('M-30-140C-34-166-16-172 0-172C16-172 34-166 30-140C14-132-14-132-30-140Z',tasd,2.6);b.vorm('M-20-98C-22-112-22-122-18-126H18C22-122 22-112 20-98C8-92-8-92-20-98Z',tasd,2.4);b.streep('M-16-120H16','#e6c27c',2,0,eigen=False);b.vorm('M-5-142H5V-128H-5Z','#e6c27c',2)
    q=46 if meisje else 36;c=g(4,bol=8,bolr=11);c.vorm(f'M-{q}-170C-{q+2}-186 {q+2}-186 {q}-170C{q+2}-156-{q+2}-156-{q}-170Z','#e0a83e' if meisje else '#7f8f58',2.8);c.streep('M-26-179V-160M26-179V-160','#7a4a2c',4,1.6);deel(n+'_r_romp',(0,-88),a,b,*([c] if meisje else []))
    if not meisje:deel(n+'_r_rol',(0,-88),c)
    a=g(3,bol=9,bolr=18)
    if meisje:
        a.vorm('M-26-212C-32-190-28-176-36-152C-22-142 22-142 36-152C28-176 32-190 26-212Z',haar,2.8)
        for p in('M-16-196C-20-178-18-164-24-150','M-5-196C-8-176-6-162-8-148','M7-196C10-178 7-164 10-148','M17-196C22-178 18-166 24-151'):a.streep(p,'#8d4526',1.8,0,eigen=False)
        b=g(3);b.vorm('M-28-206C-32-248 32-248 28-206C12-212-12-212-28-206Z',hoed,3);[b.streep(f'M{x}-210C{x*1.05}-222 {x*.8}-232 {x*.4}-238','#b3322f',1.6,0,eigen=False) for x in(-15,-5,5,15)];b.vorm('M-31-210C-14-218 14-218 31-210L29-198C12-205-12-205-29-198Z','#fbeedd',2.6);c=g(3,rond=6,bol=7,bolr=10)
        for i in range(13):
            q=i*2.4;r_=9*math.sqrt(i/13);c.ovaal(r_*math.cos(q),-245+r_*math.sin(q),5.5,5.5,'#fdf3e6',1.2 if i>8 else 0)
        L=[a,b,c]
    else:
        a.vorm('M-12-178H12V-158H-12Z','#dd9f7a',2);a.ovaal(-25,-194,6,8,'#e29f7b',2.2);a.ovaal(25,-194,6,8,'#e29f7b',2.2);a.vorm('M-25-210C-27-188-20-174 0-174C20-174 27-188 25-210Z',haar,2.8)
        b=g(4);b.vorm('M-26-210C-28-240-14-250 0-245C14-250 28-240 26-210Z',hoed,3);b.vorm('M-27-216C-10-210 10-210 27-216V-207C10-201-10-201-27-207Z','#5b4630',2);b.vorm('M-50-206C-36-220 36-220 50-206C40-194-40-194-50-206Z',hoed,3);b.streep('M22-222L32-242','#e0563f',3.6,2);L=[a,b]
    deel(n+'_r_hoofd',(0,-166),*L)
S_=('#ee7f62','#c95a52','#56699a','#42507c','#3f9390','#2d6f78','#9a5636','#e5564c','#b5602f',True)
R_=('#4f86bd','#3a6496','#a88d5c','#87704a','#bf5f42','#8c423c','#8a5638','#8fa156','#5a3626',False)
zijkant('s',*S_);zijkant('r',*R_);rug('s',*S_);rug('r',*R_)
# ---------- Gino, zittend, half naar ons toe ----------
H2='#eaa983'
a=g(3,bol=9,bolr=14);a.vorm('M2-66C22-70 42-64 46-48C48-36 46-18 44-4H21L18-34L0-42Z','#64483f',3);a.vorm('M4-68C-20-72-46-66-54-50C-58-38-54-18-51-4H-28L-25-36L4-42Z','#75554a',3)
b=g(2,bol=5,bolr=9)
for x in(-43,31):b.vorm(f'M{x-22} 5C{x-22}-8 {x-10}-13 {x}-13C{x+12}-13 {x+18}-5 {x+18} 5Z','#4a2f33',2.8);b.vorm(f'M{x-23} 4H{x+19}V9H{x-23}Z','#2b1c28',2)
deel('g_benen',(0,-50),a,b)
a=g(3,bol=14,bolr=26);a.vorm('M-36-56C-48-90-42-134-22-148C-8-157 12-157 24-148C44-134 48-92 36-56C20-46-20-46-36-56Z','#8fb0cf',3);a.streep('M0-140V-54','#6c8db0',2,0,eigen=False)
b=g(3,bol=8,bolr=14);b.vorm('M-20-150C-44-136-50-92-38-56C-30-50-20-49-14-50C-12-84-16-118-8-150Z','#8a5a3c',2.8);b.vorm('M22-150C46-136 50-92 38-56C30-50 22-49 16-50C13-84 16-118 9-150Z','#7a4d35',2.8);[b.ovaal(-9,y,2.4,2.4,'#e9c36a',1.2) for y in(-112,-92,-72)];b.streep('M24-96q9-3 15 0','#5b3626',2.4,0,eigen=False)
c=g(3);c.vorm('M-20-154C-8-146 10-146 22-154L18-140C10-134 2-132 0-122C-5-132-12-136-17-141Z','#d2473f',2.4);deel('g_romp',(0,-56),a,b,c)
a=g(3);a.streep('M48-92L60 8','#9a6237',7,3);a.streep('M36-94Q50-100 56-88','#9a6237',8,3);b=g(4);b.vorm('M24-144C46-140 60-118 60-98C60-90 56-85 48-84C42-90 38-98 34-104Z','#7fa2c4',2.8);b.ovaal(48,-88,10.5,10,H2,2.4);b.streep('M42-90v7M48-91v8M54-89v6','#b9745a',1.6,0,eigen=False);deel('g_stok',(30,-136),a,b)
a=g(4);a.vorm('M-22-146C-46-142-58-122-58-106C-58-99-52-94-45-95C-38-104-32-112-26-118Z','#8fb0cf',2.8);deel('g_arm',(-28,-138),a)
a=g(4);a.vorm('M-34-68C-44-62-50-56-46-51C-40-46-30-52-25-60Z',H2,2.4);a.vorm('M-58-108C-56-92-48-76-38-64C-32-62-26-66-25-72C-32-84-38-96-42-104C-47-110-55-112-58-108Z','#9fbdd8',2.8);a.vorm('M-42-72L-28-76L-23-66L-36-60Z','#eef0ea',2);deel('g_hand',(-50,-103),a)
a=g(3,bol=12,bolr=22);a.ovaal(-31,-184,7,10,'#dd9673',2.4);a.ovaal(34,-184,7,10,'#dd9673',2.4);a.vorm('M-31-192C-33-226 34-228 34-192C36-164 22-145 1-145C-20-145-31-164-31-192Z',H2,3);a.vorm('M-34-200C-36-188-34-180-29-176C-26-184-28-194-26-204ZM37-200C39-188 37-180 32-176C29-184 31-194 29-204Z','#f3ecdf',2);a.ovaal(-19,-172,9,6,'#e8806c',0,eigen=False,op=.5);a.ovaal(22,-172,9,6,'#e8806c',0,eigen=False,op=.5)
a.streep('M-27-178q3 4 2 8M29-178q-3 4-2 8','#c27e62',1.6,0,eigen=False)
b=g(4,bol=8,bolr=14);b.vorm('M-38-204C-42-238-12-248 8-244C36-242 46-222 40-204C18-214-16-214-38-204Z','#7d6348',3);b.vorm('M-44-202C-30-216 22-218 42-205C34-198 22-198 8-201C-10-204-26-200-40-195C-45-195-47-198-44-202Z','#62492f',2.8);b.ovaal(2,-244,4,3,'#62492f',2)
deel('g_hoofd',(0,-148),a,b)
a=g(3,rond=5,bol=8,bolr=11,vlek=.05);a.vorm('M-5-194C-22-186-27-167-10-164C3-162 9-173 2-192Z','#e0886c',2.6)
b=g(3,rond=4,bol=5,bolr=7,vlek=.05);b.vorm('M-3-166C-14-174-28-168-38-156C-30-150-12-150-3-158C7-150 26-150 35-157C24-169 8-174-3-166Z','#f6f0e4',2.6);b.streep('M-10-163q-10 0-18 6M4-163q12 0 20 5','#cfc3b6',1.6,0,eigen=False);deel('g_snor',(-3,-162),b,a)
def gogen(naam,wenk,soort):
    a=Groep(0,**plat)
    for x in(-15,13):
        if soort=='open':a.ovaal(x,-191,6.4,7.6,'#fffaf0',2);a.ovaal(x-2,-190,3.2,4,'#5a3a22',0,eigen=False);a.ovaal(x-2,-190,1.8,2.4,'#1d1426',0,eigen=False);a.ovaal(x-3,-192.5,1.2,1.4,'#fff',0,eigen=False)
        elif soort=='boos':a.ovaal(x,-189,6.4,5.4,'#fffaf0',2);a.ovaal(x-1,-188.5,2.8,3.4,'#3a2018',0,eigen=False)
        elif soort=='dicht':a.streep(f'M{x-6}-189q6 5 12 0','#5b2f35',2.8,0,eigen=False)
        else:a.streep(f'M{x-7}-187q7-9 14 0','#5b2f35',3,0,eigen=False)
    b=g(2,rond=3,bol=3,bolr=4,vlek=.04)
    for p in wenk:b.streep(p,'#f6f0e4',6.5,2)
    deel('g_o_'+naam,(0,-190),a,b)
gogen('gewoon',('M-24-201q8-6 16-1','M7-202q8-5 16 1'),'open');gogen('dicht',('M-24-200q8-5 16-1','M7-201q8-4 16 1'),'dicht');gogen('blij',('M-25-202q9-8 17-1','M7-203q8-7 17 1'),'blij');gogen('boos',('M-25-203L-8-195','M6-195L23-203'),'boos');gogen('verlegen',('M-25-197L-9-203','M7-203L23-197'),'open')
a=Groep(0,**plat);a.streep('M-10-152q8 5 16 0','#7a2f38',2.6,0,eigen=False);deel('g_m_dicht',(-2,-152),a)
a=Groep(0,**plat);a.streep('M-10-147q8-6 16 0','#7a2f38',2.8,0,eigen=False);deel('g_m_frons',(-2,-152),a)
a=Groep(0,**plat);a.vorm('M-13-156H9C10-145 4-139-2-139C-9-139-13-146-13-156Z','#651c2b',2.2);a.vorm('M-8-143C-4-147 2-147 5-143C2-138-5-138-8-143Z','#d9626a',0);deel('g_m_open',(-2,-152),a)
a=Groep(0,**plat);a.ovaal(-2,-149,5.5,6,'#651c2b',2.2);deel('g_m_o',(-2,-152),a)
a=Groep(0,rond=2,bol=0,vlek=0,lijn=0);a.ovaal(-20,-174,13,9,'#f0523f',0,op=.55);a.ovaal(22,-174,13,9,'#f0523f',0,op=.55);deel('g_blos',(0,-172),a)
a=Groep(0,rond=2,bol=0,vlek=0,lijn=0);a.ovaal(20,-171,11,7,'#f0523f',0,op=.6);deel('blos',(18,-172),a)
# ---------- schilderen en samenpakken: elk verzamelbeeld heeft een naam ----------
def pak(naam,namen,lichten=None,AW=1024,groot=1.0):
    "schildert onderdelen en pakt ze in w/<naam><licht>.png en w/<naam>.json"
    lichten=lichten or((0,DAGF),(1,NACHTF));beeld={k:{} for k,_ in lichten};M_={}
    for n in namen:
        gs,dr=D[n];l=Laag(w_,h_,BOX,F)
        for q in gs:l.plak(q)
        ys,xs=np.where(l.al>.01);x0,x1,y0,y1=max(0,xs.min()-2),xs.max()+3,max(0,ys.min()-2),ys.max()+3
        for k,m in lichten:
            klein=max(x1-x0,y1-y0)<70;im=l.licht(m)
            im=inkt(im,l.lijn,.7) if klein else schilder(l,m,((5,.5),(2.6,.18)),.8,len(n));beeld[k][n]=np.dstack([im,l.al])[y0:y1,x0:x1]
        M_[n]=(x0,y0,x1-x0,y1-y0,dr)
    x=y=rij=0;plek={}
    for n in sorted(M_,key=lambda n:-M_[n][3]):
        b,h=M_[n][2],M_[n][3]
        if x+b>AW:x=0;y+=rij+2;rij=0
        plek[n]=(x,y);x+=b+2;rij=max(rij,h)
    AH=y+rij;J=dict(w=round(AW/F,2),h=round(AH/F,2),d={})
    for k,_ in lichten:
        A=np.zeros((AH,AW,4),np.float32)
        for n,(x,y) in plek.items():
            b=beeld[k][n];A[y:y+b.shape[0],x:x+b.shape[1]]=b
        bewaar(f'w/{naam}{k}.png',A[...,:3],A[...,3])
    for n,(x,y) in plek.items():
        x0,y0,b,h,dr=M_[n];J['d'][n]=[round(float(v),2) for v in(x/F,y/F,b/F,h/F,x0/F+BOX[0],y0/F+BOX[1],dr[0],dr[1])]
    json.dump(J,open(f'w/{naam}.json','w'),separators=(',',':'));print(naam,len(M_),AW,AH,flush=True)
if __name__=='__main__':pak('figuren',list(D))
