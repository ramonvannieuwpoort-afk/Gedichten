# voorwerp.py: schildert alle losse voorwerpen van een plek en pakt ze in x/p-<plek><licht>.png + x/p-<plek>.json
from auto import *;from figuren import DAGF,NACHTF;from bewoners import BINF;from plein import scheef
J=json.load(open('x/alles.json'));RU=J['ru'];
for _l in RU.values():
    for _v in _l:
        if 's' in _v and 'fill=' not in _v['s'].split('>')[0]:_v['s']=_v['s'].replace('<text','<text fill="#fbeccb"',1)
F=1.5
LICHTEN=dict(piazza=(0,1),pad=(0,1),stal=(0,1),trat=(2,),albergo=(0,2),toren=(0,1),scuola=(0,1),rifugio=(2,));LM={0:DAGF,1:NACHTF,2:BINF}
POP=dict(rwndn24='pina',r194ay1n='pina',rxso23z='gino',rdqvu52='lucia',rlhbkh8='piero',r1dczsei='matteo',r15v37br='kevin',r1od9rcb='astrid',r1bacpcn='nils',rvp5cws='geit',r1oeidtl='kat',r1tx3wuw='rosa',r1efwn2q='herder',ri9a0mp='uil')
WEG={'rf1nqes','r1h2uuqe','rz6qdml','rglhum1','r1szu2sh','r1q2nk1e'};SCHEEF={'rvf1rlx','r1txayk9','r3u47rw','r12u18m1','r15wo5ig','r1sdqy6r','r44k3gd','r1hbkn87','r1i52mhg','rx2e9om'};GLOED={'r1vlawwo','rbvx3h7'}
def boom(k,uit):
    r=[];sleutel=next((s for s in k if isinstance(s,str) and s in POP),None)
    if sleutel:
        p=POP[sleutel]
        if p=='lucia' and 'rbvjska' in k:p='lucia_blij'
        for s in k:
            if s in('rvw49q9',):r.append(s);uit.add(s)
        return r+[{'p':p}]
    for n in k:
        if isinstance(n,str):
            if n not in WEG:r.append(n);uit.add(n)
        elif n is None:continue
        elif 'l' in n:r.append(n)
        elif n.get('i') in('sky','wallA','ginobenen') or n.get('c')=='smoke' or (n.get('k') and isinstance(n['k'][0],dict) and n['k'][0].get('i')=='sky'):continue
        else:
            m=dict(n);m['k']=boom(n.get('k') or [],uit)
            if m.get('c')=='tap':m['c']='vlam'
            if m['k'] or m.get('i'):r.append(m)
    return r
def vak(l):
    B=(-200,-400,2000,1600);s=''
    for v in l:
        t='matrix(%s)'%','.join(map(str,v['m']))
        if 's' in v:s+=f'<g transform="{t}" font-family="Berkshire Swash" text-anchor="middle">{v["s"].replace(chr(34)+"sign"+chr(34),chr(34)+"x"+chr(34))}</g>'
        elif (v['f'] or '') in('url(#glow)','url(#moon)'):continue
        else:s+=f'<path transform="{t}" d="{v["d"]}" fill="{"none" if v["f"]=="none" else "#000"}" stroke="#000" stroke-width="{v["w"] if v["k"] else 0}"/>'
    a=raster(re.sub(r'font-family="Georgia[^"]*"','',s),1000,800,B)[...,3];ys,xs=np.where(a>.02)
    return None if not len(xs) else (xs.min()*2-200-7,ys.min()*2-400-7,(xs.max()-xs.min())*2+16,(ys.max()-ys.min())*2+16)
def doe(p):
    uit=set();B=boom(J['bo'][p],uit);V=boom(J['bo']['voor'],set()) if p=='piazza' else [];st={};ls=LICHTEN[p]
    for h in sorted(uit):
        l=RU[h]
        if h in GLOED:l=[v for v in l if 's' in v or 'glow' not in (v['f'] or '')]
        b=vak(l)
        if b is None:continue
        w,hh=int(b[2]*F),int(b[3]*F);L=Laag(w,hh,(b[0],b[1],b[2],b[3]),F);np.random.seed(3)
        for g in groepen(l,J['defs'],per=5,diep=3,fig=True,o=dict(vlek=.09)):L.plak(g)
        if h in GLOED:L.emi=np.maximum(L.emi,L.alb*.9)
        if h in SCHEEF:L.buig(scheef)
        ta=L.tx[...,3];L.al=np.maximum(L.al,ta)
        for k in ls:
            m=LM[k]
            if h in GLOED:m=dict(m,gloed=1.25)
            tc=L.tx.copy();L.tx=L.tx*0
            im=schilder(L,m,((5,.5),(2.6,.18)),.8) if min(w,hh)>24 else inkt(L.licht(m),L.lijn,.7);L.tx=tc;a_=tc[...,3:]*.97;im=im*(1-a_)+np.clip(tc[...,:3]/np.maximum(tc[...,3:],.01)*{0:np.array([1,.98,.92]),1:np.array([.84,.80,.92]),2:np.array([1,.92,.76])}[k],0,1)*a_;st.setdefault(h,(b,w,hh,{}))[3][k]=np.dstack([im,L.al])
    AW=1024 if sum(w*hh for _,w,hh,_ in st.values())<9e5 else 1400;AW=max(AW,max(w for _,w,_,_ in st.values())+2);x=y=r=0;q={}
    for h in sorted(st,key=lambda h:-st[h][2]):
        b,w,hh,_=st[h]
        if x+w>AW:x=0;y+=r+2;r=0
        q[h]=(x,y);x+=w+2;r=max(r,hh)
    AH=y+r
    for k in ls:
        A=np.zeros((AH,AW,4),np.float32)
        for h,(x,y) in q.items():i=st[h][3][k];A[y:y+i.shape[0],x:x+i.shape[1]]=i
        bewaar(f'x/p-{p}{k}.png',A[...,:3],A[...,3])
    json.dump(dict(w=round(AW/F,2),h=round(AH/F,2),d={h:[round(float(v),2) for v in(x/F,y/F,st[h][1]/F,st[h][2]/F,st[h][0][0],st[h][0][1])] for h,(x,y) in q.items()},b=B),open(f'x/p-{p}.json','w'),separators=(',',':'));print(p,len(q),AW,AH,flush=True)
if __name__=='__main__':[doe(p) for p in sys.argv[1:]]
