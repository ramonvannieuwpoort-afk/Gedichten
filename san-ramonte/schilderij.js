/* San Ramonte: het geschilderde beeld.
   De tekening in #scene blijft bestaan als onzichtbare laag met de klikplekken, en is de baas: alles wat daar aan, uit
   of verschoven wordt, doet het schilderij na (v-<id> hoort bij <id>). Bewegen gebeurt alleen met transform en opacity. */
window.SCHILDERIJ=(function(){
var D=window.DOEK,V=D.vel,$=function(i){return document.getElementById(i)},S,W,LG=[],KLAD={},plek='',sleutel='',licht=-1,stukken=[],poppen=[],levend=[],mijn={},s,r,RK=matchMedia('(prefers-reduced-motion:reduce)').matches;
var SL={piazza:['piazza',1],dag:['piazza',0],festa:['piazza',1],pad:['pad',1],paddag:['pad',0],stal:['stal',1],ochtend:['stal',0],trat:['trat',2],albergo:['albergo',2],albergodag:['albergo',0],toren:['toren',0],torennacht:['toren',1],scuola:['scuola',0],scuolanacht:['scuola',1],rifugio:['rifugio',2]};
var LET={gino:'g',pina:'p',piero:'o',rosa:'q',herder:'h',lucia:'l',lucia_blij:'l',matteo:'m',kevin:'k',astrid:'a',nils:'n',geit:'t',kat:'c',uil:'u'},VEL={};
['vg1','vg2','vg3'].forEach(function(v){for(var n in V[v].d)VEL[n.charAt(0)]=v});
function el(k,ouder,css){var e=document.createElement('div');if(k)e.className=k;if(css)e.style.cssText=css;if(ouder)ouder.appendChild(e);return e}
function bron(n){return 'beeld/'+n+'.webp'}
/* ---------- laden: bewaart alleen de beelden van deze plek ---------- */
function laad(n,na){var b=KLAD[n];if(!b){b=KLAD[n]={i:new Image(),w:[],ok:false};b.i.onload=b.i.onerror=function(){b.ok=true;var w=b.w;b.w=[];w.forEach(function(f){f()})};b.i.src=bron(n)}if(b.ok)na();else b.w.push(na)}
function nodig(k){var p=SL[k][0],l=SL[k][1],a=p==='piazza'?['lucht','berg','heuvel','dorp','voor','wolk0','wolk1','wolk2','klein','bordstal'].map(function(n){return n+l}).concat(k==='festa'?['festa1']:[]):[k];
 return a.concat(['p-'+p+l,'wij'+l],Object.keys(velnodig(D.plek[p].b,{})).map(function(v){return v+l}))}
function velnodig(b,o){b.forEach(function(n){if(n&&n.p)o[VEL[LET[n.p]]]=1;else if(n&&n.k)velnodig(n.k,o)});return o}
/* ---------- stukjes uit een verzamelbeeld, met hun draaipunt op (px,py) ---------- */
function stuk(v,n,ouder,px,py,k){var M=V[v],d=M.d[n];if(!d)return null;var j=el('j '+(k||''),ouder,'left:'+(d[6]-px)+'px;top:'+(d[7]-py)+'px'),b=el('b',j,'left:'+(d[4]-d[6])+'px;top:'+(d[5]-d[7])+'px;width:'+d[2]+'px;height:'+d[3]+'px;background-size:'+M.w+'px '+M.h+'px;background-position:-'+d[0]+'px -'+d[1]+'px');
 stukken.push([b,v]);j.px=d[6];j.py=d[7];return j}
function voorwerp(p,n,ouder){var M=D.plek[p],d=M.d[n];if(!d)return;var b=el('b',ouder,'left:'+d[4]+'px;top:'+d[5]+'px;width:'+d[2]+'px;height:'+d[3]+'px;background-size:'+M.w+'px '+M.h+'px;background-position:-'+d[0]+'px -'+d[1]+'px');stukken.push([b,'p-'+p])}
function beeld(n,ouder,x,y,z,k){var m=D.lagen[n],i=new Image();i.alt='';z=z||1;i.style.cssText='left:'+(x===undefined?m[0]:x)+'px;top:'+(y===undefined?m[1]:y)+'px;width:'+m[2]*z+'px;height:'+m[3]*z+'px';if(k)i.className=k;ouder.appendChild(i);stukken.push([i,n,1]);return i}
function m2(t){return 'matrix('+[t.a,t.b,t.c,t.d,t.e,t.f].map(function(v){return +v.toFixed(4)}).join(',')+')'}
/* ---------- bewoners ---------- */
var OG=['gewoon','dicht','blij','boos','verlegen'],MO=['dicht','frons','open','o'];
function pop(naam,ouder){var n=LET[naam],v=VEL[n],p=el('s pop '+naam.split('_')[0]+(naam==='lucia_blij'?' blij':' gewoon'),ouder),f=function(a,o,k){return stuk(v,n+a,o||p,(o||p).px||0,(o||p).py||0,k)};
 var br={geit:150,kat:78,uil:60,matteo:84}[naam]||120;el('schim',p,'left:'+-br/2+'px;top:-11px;width:'+br+'px;height:'+(br*.19)+'px');
 f('_staart',p,'staart');f('_benen');f('_romp',p,'adem');f('_stok');var a=f('_arm',p,'arm garm');if(a)f('_hand',a,'ghand');f('_arml',p,'arml');f('_armr',p,'arm armr');
 var h=f('_hoofd',p,'hoofd')||p;f('_blos',h,'blos');MO.forEach(function(m){f('_m_'+m,h,'m m_'+m)});f('_snor',h);f('_snavel',h,'snavel');OG.forEach(function(o){f('_o_'+o,h,'o o_'+o)});
 h.style.animationDelay=-Math.random()*3+'s';poppen.push(p);return p}
function gevoel(p,g){OG.forEach(function(o){p.classList.remove(o)});p.classList.add(g)}
/* ---------- de plek opbouwen uit de boom van de tekening ---------- */
function bouw(b,ouder,p){b.forEach(function(n){
 if(typeof n==='string'){voorwerp(p,n,ouder);return}
 if(n.p){var q=pop(n.p,ouder);if(n.p==='gino'&&p==='piazza')q.style.transform='translate3d(-9px,2px,0) scale(.97)';return}
 if(n.l){var h=document.createElementNS('http://www.w3.org/2000/svg','svg');h.setAttribute('class','lv');h.setAttribute('width',10);h.setAttribute('height',10);ouder.appendChild(h);levend.push([n.l,h]);return}
 if(n.i==='h-duiven'){[[826,912,.8,1],[892,934,.92,-1],[948,903,.74,1]].forEach(function(d,i){var e=el('s',ouder,'transform:translate('+d[0]+'px,'+d[1]+'px) scale('+d[2]*d[3]+','+d[2]+')');el('schim',e,'left:-26px;top:3px;width:52px;height:10px');stuk('klein','duif',e,0,0,'pik').style.animationDelay=-i*1.3+'s'});return}
 if(n.i==='rosa-raam'){var w=el('s',ouder),c=el('klem raampje',w,'left:1288px;top:452px;width:84px;height:112px');w.id='v-rosa-raam';mijn[n.i]=w;var rs=pop('rosa',el('s',c,'transform:translate(42px,205px) scale(.66)'));return}
 var e=el('s '+(n.c||''),ouder),in_=e;if(n.i){e.id='v-'+n.i;mijn[n.i]=e}
 if(n.t)e.style.transform='matrix('+n.t.join(',')+')';if(n.d)e.style.animationDelay=n.d;
 if(n.k&&n.k.length===1&&n.k[0].i==='c-pinaluik'){var kl=el('klem',e,'left:265px;top:645px;width:68px;height:66px');in_=el('s',kl,'left:-265px;top:-645px')}
 if(n.c==='vlam'){var d=D.plek[p].d[n.k[0]];if(d)e.style.transformOrigin=(d[4]+d[2]/2)+'px '+(d[5]+d[3])+'px'}
 if(n.k)bouw(n.k,in_,p)})}
function spiegel(id){var b=$(id),e=mijn[id];if(!b||!e)return;e.style.display=b.style.display;var t=b.transform&&b.transform.baseVal.consolidate();if(t)e.style.transform=m2(t.matrix);else if(b.getAttribute('transform')===null)e.style.transform='';
 var praat=/\btalk\b/.test(b.getAttribute('class')||'');e.classList.toggle('talk',praat)}
function kopie(l){var b=$(l[0]);if(!b)return;if(b.tagName==='tspan')b=b.parentNode;l[1].innerHTML=b.outerHTML.replace(/ id="[^"]*"/g,'')}
function zie(ms){var k={},lv=false;ms.forEach(function(m){var t=m.target;if(m.type==='attributes'&&t.id&&mijn[t.id])k[t.id]=1;if(!lv)levend.forEach(function(l){var b=$(l[0]);if(b&&(b.contains(t)||t===b))lv=true})});for(var i in k)spiegel(i);if(lv)levend.forEach(kopie)}
/* ---------- sfeer per plek ---------- */
function gloed(x,y,rr,k){return el('gloed '+(k||''),W,'left:'+(x-rr)+'px;top:'+(y-rr)+'px;width:'+2*rr+'px;height:'+2*rr+'px;animation-delay:'+-Math.random()*4+'s')}
function vliegjes(a){if(licht!==1||RK)return;a.forEach(function(p,i){el('vlieg',W,'left:'+p[0]+'px;top:'+p[1]+'px;animation-duration:'+(9+i%4*1.7)+'s,'+(2.1+i%3*.7)+'s;animation-delay:-'+i*2.3+'s,-'+i*.9+'s')})}
function stof(x,y,b,h){if(RK)return;for(var i=0;i<9;i++)el('stof',W,'left:'+(x+Math.random()*b)+'px;top:'+(y+Math.random()*h)+'px;animation-duration:'+(8+Math.random()*7)+'s;animation-delay:-'+Math.random()*12+'s')}
function laag(f){var e=el('l',W);LG.push([e,f]);return e}
function opbouw(k){var p=SL[k][0];plek=p;sleutel=k;licht=SL[k][1];W.innerHTML='';LG=[];stukken=[];poppen=[];levend=[];mijn={};
 var hoofd=W;
 if(p==='piazza'){beeld('lucht',laag(.3));var wo=laag(.26);[['wolk0',205,1,190,-128],['wolk1',70,1,150,-29],['wolk2',50,1,230,-150],['wolk1',300,.7,260,-72]].forEach(function(w){var i=beeld(w[0],wo,0,w[1],w[2],'drijf');i.style.animationDuration=w[3]+'s';i.style.animationDelay=w[4]+'s'});
  beeld('berg',laag(.18));beeld('heuvel',laag(.08));hoofd=W;beeld('dorp',W);
  for(var i=0;i<4;i++){var q=el('s',W,'transform:translate(180px,16px)'),j=stuk('klein','rook',q,0,0,'rook');j.style.animationDelay=-i*1.75+'s'}
  W.insertAdjacentHTML('beforeend','<svg class="lv" width="10" height="10"><path d="M406 434Q525 468 646 440" fill="none" stroke="#4a3148" stroke-width="2.6"/></svg>');
  [['was0',452,443],['was2',509,449],['was1',606,444]].forEach(function(w,i){stuk('klein',w[0],el('s',W,'transform:translate('+w[1]+'px,'+w[2]+'px) scale(.6)'),0,0,'was').style.animationDelay=-i*1.3+'s'});
  [[772,784,0],[930,790,-1.2],[884,800,-2.3],[800,797,-.7]].forEach(function(w){el('kring',W,'left:'+w[0]+'px;top:'+w[1]+'px;animation-delay:'+w[2]+'s')});
  if(licht){gloed(118,690,230);gloed(305,720,170);gloed(1408,690,250)}if(k==='festa'){beeld('festa',W);gloed(810,560,380,'zacht')}}
 else{var ach=new Image();ach.alt='';ach.style.cssText='left:0;top:0;width:1600px;height:1000px';W.appendChild(ach);ach.src=bron(k);
  if(p==='trat')gloed(215,690,300);if(p==='rifugio')gloed(200,690,330);if(k==='stal')gloed(540,330,190);if(k==='ochtend')stof(560,470,420,380);if(k==='scuola')stof(900,520,400,330);if(k==='toren')stof(1050,700,430,200)}
 bouw(D.plek[p].b,W,p);
 W.appendChild(s.e);W.appendChild(r.e);
 if(p==='piazza'){beeld('voor',laag(-.22));beeld('bordstal',W);vliegjes([[420,830],[560,760],[690,880],[980,840],[1060,690],[1260,900],[1330,760],[500,640],[1180,600]])}
 if(p==='pad')vliegjes([[520,820],[690,740],[840,860],[1010,760],[1180,850],[1400,790],[1540,720],[90,760]]);
 for(var id in mijn)spiegel(id);levend.forEach(kopie);verf()}
function verf(){stukken.concat(WS).forEach(function(b){var u=bron(b[1]+licht);if(b[2])b[0].src=u;else b[0].style.backgroundImage='url('+u+')'})}
/* ---------- wandelaars: vijf kijkrichtingen, links is gespiegeld ----------
   richting in graden: 0 naar ons toe, 90 rechts, 180 met de rug, 270 links. Het hoofd gaat altijd een stapje voor op het lijf. */
var WS=[];
function wandelaar(n,sch){var p=el('s wij gewoon'),oud=stukken;stukken=[];el('schim',p,'left:-54px;top:-12px;width:112px;height:25px');var bob=el('s bob',p),B=el('s lijf',bob),H=el('s kop',bob),A=el('s arm1',bob),f=function(a,o,k){return stuk('wij',n+a,o,o.px||0,o.py||0,k)},q;
 q=el('s v v180',B);f('_l180',q);f('_al180',q,'adem');f('_ar180',q,'adem');f('_t180',q,'adem');q=el('s v v135',B);f('_t135',q);
 q=el('s v v90',B);var a=f('_arm_a',q,'zarm ver');f('_hand_a',a,'zhand');a=f('_dij_a',q,'dij ver');f('_kuit_a',a,'kuit');a=f('_dij_v',q,'dij');f('_kuit_v',a,'kuit');f('_t90',q);
 q=el('s v v45',B);f('_t45',q);q=el('s v v0',B);f('_l0',q);f('_al0',q);f('_ar0',q);f('_t0',q);
 [0,45,90,135,180].forEach(function(t){var h=f('_h'+t,H,'w w'+t+' knik');if(t>90)return;f('_b'+t,h,'blos');MO.forEach(function(m){f('_m'+t+'_'+m,h,'m m_'+m)});f('_neus'+t,h);OG.forEach(function(o){f('_o'+t+'_'+o,h,'o o_'+o)})});
 a=f('_arm_v',A,'zarm');f('_hand_v',a,'zhand');WS=WS.concat(stukken);stukken=oud;
 var z={e:p,bob:bob,n:n,sch:sch,lijf:180,kop:180,dl:180,dk:180,t:0};beeldhoek(z);return z}
function kl(h){h=(h%360+360)%360;return h>180?[360-h,1]:[h,0]}
function beeldhoek(z){var b=kl(z.lijf),h=kl(z.kop),c='s wij '+['gewoon','blij','boos','verlegen'].filter(function(g){return z.e.classList.contains(g)})[0]+(z.e.classList.contains('praat')?' praat':'')+(z.e.classList.contains('loopt')&&b[0]===90?' loopt stapt':z.e.classList.contains('loopt')?' loopt':'');
 z.e.className=c+' l'+b[0]+(b[1]?' lsp':'')+' k'+h[0]+(h[1]?' ksp':'')}
// een stap van 45 graden richting het doel; van links naar rechts gaat via de voorkant, dan zie je hun gezicht
function stapje(van,naar){if(van===naar)return van;var d=((naar-van)%360+360)%360;if(d===180)return(van+(van===90||van===180?-45:45)+360)%360;return(van+(d<180?45:-45)+360)%360}
function draai(z,lijf,kop){z.dl=lijf;z.dk=kop===undefined?lijf:kop;if(!z.t)tik(z)}
function tik(z){var k=stapje(z.kop,z.dk),l=z.lijf,v=Math.abs(((k-z.lijf+540)%360)-180);if(z.lijf!==z.dl&&(v>=90||k===z.kop))l=stapje(z.lijf,z.dl);if(k===z.kop&&l===z.lijf){z.t=0;return}
 z.kop=k;z.lijf=l;beeldhoek(z);z.t=setTimeout(function(){tik(z)},58)}
function rust(ms){clearTimeout(rust.t);rust.t=setTimeout(function(){[s,r].forEach(function(z){z.e.classList.remove('praat');gevoel(z.e,'gewoon');draai(z,180)})},ms||0)}
var wx=620;
function zet(z,x,dy){z.e.style.transform='translate3d('+x.toFixed(1)+'px,'+(965-(z.n==='s'?5:0))+'px,0) scale('+z.sch+')'}
function camera(){if(!LG.length)return;var v=$('view'),t=$('toneel'),b=t.clientWidth,c;if(b>v.clientWidth+1){var k=1600/b;c=(v.scrollLeft+v.clientWidth/2)*k-800}else c=(wx-800)*.45;LG.forEach(function(l){l[0].style.transform='translate3d('+(c*l[1]).toFixed(1)+'px,0,0)'})}
var EMO={},uitleg={boos:'g8 g9 g21 p1 p6 p7 p13 p21 p22 o0 o9 w5 w6 l2 l18 l4 l5 h3 o2',verlegen:'g7 g22 g11 w2 w3 w4 w7 w8 w9 g34 g36 g37 g41 g42 g43 g45 g46 g47 g48 g53 k1 k2 k3 k4 o6 q1 q2 q3 q4 m1 m10 m11 m6 j1 j2 j5 h7 h8 l13 l14 l16 l31 l32 p36 o17 e4 e5 e6 n6 h1b a1 a2',blij:'p12 p14 p17 p18 p24 o3 o11 o12 o14 o16 o21 o26 g10 g12 g23 g24 g28 l6 l10 l12 l20 l24 l28 j3 j6 j10 j11 e10 e11 h19 i2 m7 e18 g54 p30 p31 p32'};
function voel(t){return EMO[t]||(/!/.test(t)?'blij':'gewoon')}
/* ---------- wat het spel aanroept ---------- */
var API={
 begin:function(){S=$('schilderij');W=el('s',S);for(var g in uitleg)uitleg[g].split(' ').forEach(function(k){var z=VERHAAL.uit[k];if(z)EMO[z[0]]=g});
  s=wandelaar('s',1.02);r=wandelaar('r',1.1);API.wij(620,620);
  new MutationObserver(zie).observe($('scene'),{attributes:true,attributeFilter:['style','transform','class','fill'],childList:true,characterData:true,subtree:true});$('view').addEventListener('scroll',camera);
  (function k(){setTimeout(function(){var a=poppen.concat(s.e,r.e);a.forEach(function(p){if(Math.random()<.45)(function(){p.classList.add('knipper');setTimeout(function(){p.classList.remove('knipper')},130)})()});k()},1500+Math.random()*1300)})();
  // af en toe kijkt een van de twee even opzij, naar de ander of naar iets op de plek
  if(!RK)(function k(){setTimeout(function(){var z=Math.random()<.5?s:r;if(z.kop===180&&z.lijf===180&&!z.e.classList.contains('loopt')){var h=Math.random()<.6?(z===s?135:225):(z===s?225:135);draai(z,180,h);setTimeout(function(){if(z.dl===180&&z.dk===h)draai(z,180)},1300)}k()},5000+Math.random()*6000)})()},
 maat:function(){var t=$('toneel'),k=t.clientWidth/1600;S.style.transform='scale('+k+')';camera()},
 // toont een plek; na() komt zodra alles geladen is (of na vier seconden)
 toon:function(k){if(k===sleutel||k===API.wil)return;API.wil=k;var l=nodig(k),n=l.length,t=0,af=function(){if(!t){t=1;if(API.wil===k){API.wil='';for(var b in KLAD)if(l.indexOf(b)<0)delete KLAD[b];opbouw(k);camera()}var w=API.w;API.w=[];w.forEach(function(f){f()})}};l.forEach(function(b){laad(b,function(){if(!--n)af()})});if(!t)setTimeout(af,4000)},
 w:[],wil:'',
 klaar:function(na){if(API.wil)API.w.push(na);else na()},
 wij:function(x,xa){wx=x;var ri=API.ri||1;zet(s,(ri>0?xa:x)-56);zet(r,(ri>0?x:xa)+56);camera()},
 vertrek:function(d,cyc){clearTimeout(rust.t);API.ri=d<0?-1:1;[s,r].forEach(function(z){z.e.style.setProperty('--st',cyc+'s');z.e.classList.remove('praat');z.e.classList.add('loopt');gevoel(z.e,'gewoon');draai(z,d<0?270:90)})},
 aankomst:function(){[s,r].forEach(function(z){z.e.classList.remove('loopt');beeldhoek(z)});rust(260)},
 stil:function(){[s,r].forEach(function(z){z.e.classList.remove('praat')});rust(900);poppen.forEach(function(p){if(!p.parentNode||p.classList.contains('lucia')&&p.classList.contains('blij'))return;if(p.vast)return;gevoel(p,'gewoon')})},
 // een bewoner praat: gezicht erbij, en de wandelaars kijken diens kant op
 spreekt:function(id,t,x){var e=mijn[id];if(e){var q=e.querySelectorAll('.pop'),g=voel(t);for(var i=0;i<q.length;i++)if(!(q[i].classList.contains('lucia')&&g==='gewoon'&&q[i].classList.contains('blij')))gevoel(q[i],g)}clearTimeout(rust.t);var h=x>wx?135:225;[s,r].forEach(function(z){draai(z,180,Math.abs(x-wx)<90?180:h)})},
 // een van de wandelaars praat: draait zich half naar ons toe, de ander kijkt opzij
 zegt:function(w,t,x){clearTimeout(rust.t);var a=w==='S'?s:r,b=a===s?r:s,h=x===undefined?(a===s?45:315):(x>wx?45:315);gevoel(a.e,voel(t));gevoel(b.e,'gewoon');b.e.classList.remove('praat');a.e.classList.add('praat');beeldhoek(a);draai(a,h);draai(b,180,b===r?225:135)},
 // in alle rust de rest vast ophalen, zodat deuren snel opengaan en het spel ook zonder wifi beeld heeft
 vooruit:function(){var a=[];for(var k in SL)nodig(k).forEach(function(b){if(a.indexOf(b)<0)a.push(b)});(function v(){var b=a.shift();if(!b||!window.fetch)return;fetch(bron(b)).then(function(x){return x.blob()}).catch(function(){}).then(function(){setTimeout(v,400)})})()}};
return API})();
