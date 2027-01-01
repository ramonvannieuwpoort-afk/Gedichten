# auto.py: schildert bestaande tekeningen (uit haal.js) met licht, schaduw en penseel
from verf import *;import json,sys,re
INKT='#21132e'
def kleur(c):
    c=(c or '').strip()
    if c.startswith('rgba'):
        v=[float(x) for x in c[5:-1].split(',')];return '#%02x%02x%02x'%tuple(int(x) for x in v[:3]),v[3]
    if c=='white':return '#ffffff',1
    return c,1
def helder(c):
    r=hexc(c) if c.startswith('#') and len(c)==7 else [128]*3;return (.3*r[0]+.59*r[1]+.11*r[2])/255
def schoon(c):
    if c.startswith('#') and len(c)==4:c='#'+''.join(q*2 for q in c[1:])
    return c
def groepen(l,defs,per=40,diep=8,fig=False,lamp=None,o=None,lijn=.52):
    "verdeelt vormen over groepen; elke nieuwe grote vorm met een omtrek begint een laag met eigen slagschaduw"
    uit=[];basis=dict(rond=4 if fig else 5,bol=8 if fig else 6,bolr=14 if fig else 40,vlek=.07 if fig else .15,lijn=.9,grof=9 if fig else 14,vuil=0 if fig else .12);basis.update(o or {})
    g=None;n=0;i=0
    def nieuw(z):
        g=Groep(z=z,**basis);g.defs=defs;uit.append(g);return g
    while i<len(l):
        v=l[i];i+=1
        if 's' in v:
            if g is None:g=nieuw(0)
            g.t='matrix(%s)'%','.join(map(str,v['m']));g.tx.append(g._w(re.sub(r'font-family="[^"]*"','',v['s']).replace('<text','<text font-family="Berkshire Swash"'+(' text-anchor="middle"' if 'text-anchor' not in v['s'] else ''),1).replace('class="sign"','')));continue
        f,a1=kleur(v['f']);f=schoon(f);k,a2=kleur(v['k'] or '');k=schoon(k);s=(abs(v['m'][0]*v['m'][3]-v['m'][1]*v['m'][2]))**.5 or 1;op=v['o']*(a1 if f!='none' else a2)
        if f in('url(#glow)','url(#moon)'):
            if lamp is not None and 'e' in v:
                x,y,r,_=v['e'];m=v['m'];lamp.append((m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5],r*s*op))
            continue
        omtrek=k==INKT and f!='none' and v['w']*s>=3
        if g is None or (omtrek and n>=per):g=nieuw(diep if uit else (3 if fig else 0));n=0
        n+=1;g.t='matrix(%s)'%','.join(map(str,v['m']));x='opacity="%.2f"'%op if op<1 else ''
        if v.get('c'):x+=' clip-path="%s"'%v['c']
        if f=='none':
            w=v['w'];q=' stroke-dasharray="%s"'%v['q'] if v.get('q') else ''
            if k==INKT and i<len(l) and l[i].get('d')==v['d'] and l[i]['f']=='none' and l[i]['m']==v['m'] and l[i]['w']<w:
                u=l[i];i+=1;g.streep(v['d'],schoon(kleur(u['k'])[0]),u['w']+(w-u['w'])*(1-lijn)*.9,(w-u['w'])*lijn,x+q)
            elif k==INKT:g.streep(v['d'],'#3a2440',w*.8,0,x+q,eigen=w>9)
            else:g.streep(v['d'],k,w,1.4 if w>7 and op==1 and not q else 0,x+q,eigen=w>7 and op==1)
            continue
        raam=f=='url(#win)';lw=v['w']*lijn if k==INKT else 0
        if k and k!=INKT and k!='none':g.streep(v['d'],k,v['w']*1.1,2,x,eigen=True);g.vorm(v['d'],f,0,x,eigen=op==1);continue
        donker=f==INKT
        g.vorm(v['d'],'#2b1a38' if donker else f,lw,x,eigen=op>.95 and not donker,gloed='#ea9a40' if raam and op==1 else None)
    return uit
