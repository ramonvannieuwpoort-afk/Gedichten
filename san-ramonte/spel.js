// San Ramonte – het spel. Gewone JavaScript, geschikt voor Safari 14 op de oude iPad.
(function(){
'use strict';
var T=window.TEKENING,W=window.VERHAAL,Z=W.zinnen,U=W.uit,M=W.mensen,D=W.dingen;
function $(i){return document.getElementById(i)}
function el(t,txt,cl){var e=document.createElement(t);if(txt)e.textContent=txt;if(cl)e.className=cl;return e}
var S=$('scene'),V=$('view'),TO=$('toneel'),L=$('line'),O=$('opts'),TAS=$('tas'),HU=$('hulp'),ZW=$('zwart'),B=document.body;

/* ---------- stand ----------
   Gedeeld (alle apparaten): ronde, vlag (wat gebeurd is), glas (waarmee het glas gevuld is), z (zinnen per persoon), ezel.
   Alles groeit alleen maar, dus twee apparaten samenvoegen kan altijd zonder iets kwijt te raken.
   Alleen op dit apparaat: lok (plek, wie speelt, geluid). */
var OPSLAG='san-ramonte-v1',LOKAAL='san-ramonte-lokaal-v1',VOL=8;
// Het verhaal van vóór versie 2 begint opnieuw; de geleerde zinnen blijven.
var GRENS=1798831402810;
function leeg(){return {ronde:0,vlag:{},glas:{},z:{Ramon:{},Sanne:{}},ezel:{}}}
var st=leeg(),lok={plek:'pad',wie:'samen',stem:true,tas:false};
function lees(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function heel(s){var n=leeg();if(!s||typeof s!=='object')return n;n.ronde=Number(s.ronde)||0;['vlag','glas','ezel'].forEach(function(k){if(s[k]&&typeof s[k]==='object')n[k]=s[k]});['Ramon','Sanne'].forEach(function(p){if(s.z&&s.z[p])n.z[p]=s.z[p]});if(n.ronde<GRENS){n.ronde=GRENS;n.vlag={};n.glas={}}return n}
st=heel(lees(OPSLAG));(function(l){if(l)Object.keys(lok).forEach(function(k){if(l[k]!==undefined)lok[k]=l[k]})})(lees(LOKAAL));if(!T.fg[lok.plek])lok.plek='pad';
function bewaar(){try{localStorage.setItem(OPSLAG,JSON.stringify(st));localStorage.setItem(LOKAAL,JSON.stringify(lok))}catch(e){}}
// Verschillende rondes: het verhaal van de nieuwste ronde, maar de zinnen van allebei.
function samen(a,b){var n=leeg();n.ronde=Math.max(a.ronde,b.ronde);
 ['vlag','glas'].forEach(function(k){[a,b].filter(function(s){return s.ronde===n.ronde}).forEach(function(s){Object.keys(s[k]).forEach(function(v){n[k][v]=1})})});
 ['Ramon','Sanne'].forEach(function(p){[a,b].forEach(function(s){Object.keys(s.z[p]).forEach(function(i){var x=s.z[p][i],y=n.z[p][i];if(!y||x.t>y.t||(x.t===y.t&&x.n>y.n))n.z[p][i]=x})})});
 [a,b].forEach(function(s){Object.keys(s.ezel).forEach(function(i){var x=s.ezel[i],y=n.ezel[i];if(!y||x.t>y.t||(x.t===y.t&&x.tekst>y.tekst))n.ezel[i]=x})});return n}
function gelijk(a,b){function s(o){return o&&typeof o==='object'?'{'+Object.keys(o).sort().map(function(k){return k+':'+s(o[k])}).join()+'}':JSON.stringify(o)}return s(a)===s(b)}
function is(v){return !!st.vlag[v]}
function zet(){for(var i=0;i<arguments.length;i++)st.vlag[arguments[i]]=1;bewaar();verander();ververs()}
function heb(d){return d==='mappa'||(is('heb_'+d)&&!is('weg_'+d))}
function glasVol(){var n=Object.keys(st.glas).length-VOL*['wonder1','wonder2','deel_pina','deel_rosa','deel_piero','wonder3','wonder4','deel_lucia','deel_matteo','deel_kevin'].filter(is).length;return Math.max(0,Math.min(VOL,n))}
// welk hoofdstuk het in het dorp is, en of de zon schijnt
function hs(){return is('dag6')?6:is('feest')?5:is('h3klaar')?4:is('dag3')?3:is('avond')?2:1}
function zon(){return [1,3,4,6].indexOf(hs())>=0}
function schenk(bron){if(glasVol()>=VOL||st.glas[bron])return;st.glas[bron]=1;bewaar();verander();toonGlas()}

/* ---------- wie speelt ---------- */
var beurt=0;
function speler(){return lok.wie==='samen'?(beurt%2?'Sanne':'Ramon'):lok.wie}
// goed gezegd: telt voor wie aan de beurt is. Na 1, 3, 7, 21 en 45 dagen komt een zin terug.
var DAGEN=[0,0,1,3,7,21,45];
function leer(z,goed,geholpen){var p=st.z[speler()],r=p[z]||{n:0,t:0};p[z]={n:goed?(geholpen?Math.max(1,r.n):Math.min(6,r.n+1)):Math.max(1,r.n-1),t:Date.now()};if(goed&&!geholpen)schenk(z);bewaar();verander()}
function bekend(){return Object.keys(Z).filter(function(z){return st.z.Ramon[z]||st.z.Sanne[z]})}

/* ---------- geluid ---------- */
var AU=new Audio(),los=false,ac=null;AU.preload='auto';
// iOS laat geluid pas toe na een tik: speel bij de eerste tik een stil stukje op dezelfde speler
function ontgrendel(){if(los)return;los=true;if(!AU.src){AU.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';var p=AU.play();if(p&&p.catch)p.catch(function(){})}}
document.addEventListener('touchend',ontgrendel,true);document.addEventListener('click',ontgrendel,true);
function spreek(t,na){var f=window.STEMMEN&&STEMMEN[t];if(!lok.stem||!f)return false;AU.pause();AU.onended=na||null;AU.src=f;var p=AU.play();if(p&&p.catch)p.catch(function(){});return true}
function klank(lijst){if(!lok.stem)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.resume)ac.resume();lijst.forEach(function(k){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+k[1];o.type=k[4]||'sine';o.frequency.value=k[0];g.gain.setValueAtTime(k[3]||.1,t);g.gain.exponentialRampToValueAtTime(.0005,t+k[2]);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+k[2])})}catch(e){}}
var KL={bel:function(){klank([[1760,0,.5],[2640,0,.35,.05],[1760,.22,.5],[2640,.22,.35,.05]])},toren:function(){klank([[220,0,2.4],[441,0,2,.06],[554,0,1.6,.04],[220,1.3,2.4],[441,1.3,2,.06]])},
 brug:function(){klank([[90,0,.5,.2,'sawtooth'],[60,.18,.7,.2,'sawtooth'],[120,.35,.3,.12,'square'],[45,.5,1.1,.22,'sawtooth']])},pak:function(){klank([[660,0,.14],[880,.09,.22]])},
 samen:function(){klank([[523,0,.12],[659,.1,.12],[784,.2,.3]])},tas:function(){klank([[180,0,.08,.08,'triangle'],[240,.05,.1,.06,'triangle']])},tik:function(){klank([[900,0,.04,.08,'square']])},tok:function(){klank([[240,0,.07,.2,'square'],[240,.22,.07,.2,'square']])},
 grendel:function(){klank([[120,0,.12,.2,'square'],[80,.14,.2,.2,'square']])},rammel:function(){klank([[130,0,.07,.16,'square'],[110,.12,.07,.16,'square'],[135,.24,.07,.16,'square'],[90,.4,.16,.18,'square']])},
 water:function(){klank([[600,0,.2,.05],[800,.12,.2,.05],[500,.26,.25,.05],[900,.4,.2,.04]])},pruttel:function(){klank([[160,0,.1,.1],[190,.18,.1,.1],[170,.34,.1,.1],[220,.5,.1,.1],[200,.64,.1,.1],[260,.78,.2,.1]])},
 goed:function(){klank([[784,0,.18,.06],[1047,.1,.3,.06]])},wonder:function(){klank([[523,0,1.6,.06],[659,.14,1.6,.06],[784,.28,1.6,.06],[1047,.42,2,.07],[1319,.56,2.2,.05]])}};

/* ---------- beeld ---------- */
S.innerHTML=T.defs+Object.keys(T.fg).map(function(k){return '<g id="sc-'+k+'">'+T.fg[k]+'</g>'}).join('')+T.wij+'<g id="sc-voor" pointer-events="none">'+T.voor.piazza+'</g><g id="subs"></g>';
var PLEK=Object.keys(T.fg),hx=620,DK=window.SCHILDERIJ;DK.begin();setTimeout(DK.vooruit,12000);
function maat(){var H=V.clientHeight,w=Math.max(H*1.6,Math.min(V.clientWidth,H*(lok.plek==='toren'?1.66:1.92)));TO.style.width=w+'px';DK.maat();kijk(hx)}
function kijk(x){if(TO.clientWidth>V.clientWidth+1)V.scrollLeft=x/1600*TO.clientWidth-V.clientWidth/2}
addEventListener('resize',maat);
function toon(id,aan){$(id).style.display=aan?'':'none'}
function ververs(){
 PLEK.forEach(function(k){toon('sc-'+k,k===lok.plek)});toon('sc-voor',lok.plek==='piazza');
 var dag=zon(),h=hs(),u=lok.plek==='pad'&&dag&&h>2?'paddag':lok.plek==='piazza'&&h===5?'festa':lok.plek==='piazza'&&dag?'dag':lok.plek==='stal'&&is('ochtend')?'ochtend':lok.plek==='albergo'&&dag?'albergodag':lok.plek==='toren'&&!dag?'torennacht':lok.plek==='scuola'&&!dag?'scuolanacht':lok.plek;DK.toon(u);
 toon('brug-heel',!is('brug')||is('klaar5'));toon('brug-stuk',is('brug')&&!is('klaar5'));toon('herderg',!is('brug')||h===6&&!is('hut'));
 toon('geit-hooi',!is('geit_weg'));toon('geit-los',is('geit_weg')&&!is('piazza'));toon('h-foto',is('geit_weg')&&!is('heb_foto'));toon('stal-sok',is('geit_weg')&&!is('heb_calzino'));
 toon('touw-los',is('touw_deur')&&!is('touw_geit')&&!is('stal_open'));toon('touw-gespannen',is('touw_geit')&&!is('stal_open'));
 toon('tazza-tafel',dag&&!is('heb_tazzina'));toon('duiven',dag);var w=is('wijzer')&&h!==5||is('echtewijzer');toon('wijzer-brood',w&&!is('echtewijzer'));toon('wijzer-toren',w);if(is('klok'))wijzerStand(7);
 [['Apro','alle','sette'],['Tavolo','per due','€ 12']][dag?0:1].forEach(function(t,i){$('bord'+(i+1)).textContent=t});
 toon('h-kaas',!dag&&!is('heb_formaggio'));toon('kat-bank',!is('kat_weg'));toon('kat-los',is('kat_weg'));toon('geit-plein',is('einde')&&h<5);
 ververs3(h);
 toon('aureool',glasVol()>=VOL);toon('borden',is('binnen'));toon('wijn',is('wijn'));
 luik(luikOpen);toonGlas();toonTas()}
function ververs3(h){var s=is('school_los');
 ['bordje-stal','bordje-pad'].forEach(function(i){toon(i,h>2)});toon('herder-ver',h===4||h===5);toon('zweden-pad',is('zweden')&&!is('h4klaar'));
 toon('gino-stal',h===5&&!is('gino_ok'));toon('c-gino',h!==5||is('gino_stem'));toon('ginobenen',h!==5||is('gino_stem'));
 toon('h-pallone',!is('uil_weg'));toon('h-uil',!is('uil_weg'));toon('uil2',is('uil_weg'));toon('h-fiori',!is('heb_fiori'));toon('kast-open',is('zussen'));toon('pina-hotel',false);
 toon('school-open',s&&(h===3||h===4)||is('heropend'));toon('stembord',h===4||h===5);toon('matteo-plein',h===4||h===5);toon('kevin-plein',h>2&&h<6);
 var k=h===5;toon('kat-machine',k&&!is('kat_podium'));toon('kat-palco',k&&is('kat_podium'));if(h>2){toon('kat-bank',false);toon('kat-los',!k)}toon('lucia-plein',k&&is('squola'));
 ['stem_pina','stem_rosa','stem_piero','stem_herder','gino_stem'].forEach(function(v,i){$('lamp'+i).firstChild.setAttribute('fill',is(v)?'#ffd84f':'#3a3450')});
 toon('lucia-stil',h<6);toon('lucia-blij',h===6);toon('geit-los',is('geit_weg')&&(!is('piazza')||h===5));toon('klas',h===6&&!is('heb_diploma'));toon('krijt-oud',!is('bord_schoon'));toon('krijt-nieuw',h===6);if(h===6)krijtregels(0);else if(is('geschreven'))krijtregels(5);toon('foto-hangt',is('foto_hangt'));
 toon('c-lucia2',!(k&&is('squola')));toon('h-sok2',!is('sok6'))}
var luikOpen=false;function luik(a){luikOpen=a;toon('luik-open',a);toon('luik-dicht',!a)}
function toonGlas(){var n=glasVol();$('glasvul').style.transform='translateY('+(1-n/VOL)*42+'px)';$('glas').className=n>=VOL?'vol':'';$('glas').setAttribute('aria-label','Wijnglas van San Ramonte: '+n+' van '+VOL)}
function zetWij(na){DK.wij(hx,na===undefined?hx:na)}
// de camera glijdt naar wie er praat (alleen als het beeld breder is dan het scherm)
var glij=0;function kijkzacht(x){var me=++glij,van=V.scrollLeft,d=x/1600*TO.clientWidth-V.clientWidth/2,t0=null;if(TO.clientWidth<=V.clientWidth+1)return;d=Math.max(0,Math.min(TO.clientWidth-V.clientWidth,d))-van;if(Math.abs(d)<4)return;
 requestAnimationFrame(function s(t){if(me!==glij)return;if(t0===null)t0=t;var k=Math.min(1,(t-t0)/420);V.scrollLeft=van+d*(k*k*(3-2*k));if(k<1)requestAnimationFrame(s)})}
V.addEventListener('touchstart',function(){glij++},{passive:true});

/* ---------- regel boven in het paneel ---------- */
var nu=null,doel=null,hulp=false,geholpen=false,wonder=false,verteller=null,logboek=[];
function markeer(ouder,t){ // tijdens i-Taal: woorden die jullie al kennen lichten op
 var ken={};bekend().forEach(function(z){Z[z][0].toLowerCase().replace(/[.,!?]/g,'').split(' ').forEach(function(w){if(w.length>2&&w!=='che')ken[w]=1})});
 t.split(' ').forEach(function(w,i){if(i)ouder.appendChild(document.createTextNode(' '));ouder.appendChild(ken[w.toLowerCase().replace(/[.,!?:]/g,'')]?el('span',w,'ken'):document.createTextNode(w))})}
function teken(){L.textContent='';
 if(nu){var d=el('div');if(nu.denk){d.className='denk';d.appendChild(el('b',nu.wie+' denkt: '));d.appendChild(document.createTextNode(nu.it))}else{d.appendChild(el('b',nu.wie+': '));if(wonder)markeer(d,nu.it);else d.appendChild(document.createTextNode(nu.it))}
  L.appendChild(d);if(!nu.denk&&(wonder||hulp))L.appendChild(el('i',nu.nl||(wonder?'':'Hier kan zelfs Hulp niet tegenop.')))}
 if(verteller)L.appendChild(el('div',verteller));
 if(doel){var s=el('span','','doel');if(lok.wie==='samen'&&doel.beurt)s.appendChild(el('span',speler()+' is aan de beurt. ','beurt'));s.appendChild(document.createTextNode(doel.t));L.appendChild(s)}
 if(wachtTik)L.appendChild(el('span','Tik om verder te gaan','verder'));
 var q=O.querySelectorAll('small');for(var i=0;i<q.length;i++)q[i].style.display=hulp?'':'none';
 HU.textContent=hulp?'Verberg':'Hulp';HU.style.visibility=doel&&doel.streng?'hidden':'';
 $('nog').disabled=!(nu&&!nu.denk&&window.STEMMEN&&STEMMEN[nu.it]);toonTas()}
HU.onclick=function(){if(slot&&!nu)return;sluitWiel();if(!nu&&!doel||vrij()){hint();return}hulp=!hulp;if(hulp&&doel)geholpen=true;teken()};
$('nog').onclick=function(){if(nu&&!nu.denk)spreek(nu.it)};
$('terug').onclick=function(){PG.innerHTML='';PG.appendChild(el('h1','Wat er gezegd is'));PG.appendChild(el('p',logboek.length?'Tik op Italiaans om het nog eens te horen.':'Nog niets. Jullie zijn er net.'));
 logboek.slice(-60).forEach(function(r){var e=el(r.denk?'div':'button','','rij');e.appendChild(el('b',r.wie+(r.denk?' dacht: ':': ')));e.appendChild(document.createTextNode(r.it));if(!r.denk)e.onclick=function(){spreek(r.it)};PG.appendChild(e)});
 knop('Terug naar het spel',dicht);BL.className='blad on';BL.scrollTop=BL.scrollHeight};
function vertel(t){nu=null;doel=null;verteller=t;teken()}

/* ---------- praten, denken, lopen ----------
   Het tempo is dat van de spelers: een regel blijft staan tot iemand tikt. Alleen ['snel',…] loopt door. */
var run=0,over=null,praat=null,slot=false,wachtTik=false;
function vrij(){return !slot&&!O.children.length}
function stilte(){$('subs').textContent='';wachtTik=false;if(praat)praat.setAttribute('class',(praat.getAttribute('class')||'').replace(' talk',''));praat=null;DK.stil()}
function onder(t,x,y,kleur,cl){var ls=[''];t.split(' ').forEach(function(k){var l=ls[ls.length-1];if((l+' '+k).length>26&&l)ls.push(k);else ls[ls.length-1]=l?l+' '+k:k});
 var b=Math.min(x,1600-x)<230?(x<800?250:1350):x;y=Math.max(y,215+ls.length*42);
 ls.forEach(function(l,i){var e=document.createElementNS('http://www.w3.org/2000/svg','text');e.setAttribute('class','sub '+(cl||''));e.setAttribute('x',b);e.setAttribute('y',y-(ls.length-1-i)*42);e.setAttribute('fill',kleur);e.textContent=l;$('subs').appendChild(e)});kijkzacht(x)}
function regel(na,ms){var me=++run,klaar=false;function eind(){if(klaar||me!==run)return;klaar=true;over=null;stilte();if(na)na()}
 if(ms){setTimeout(eind,ms);return}
 setTimeout(function(){if(me===run&&!klaar){over=eind;wachtTik=true;teken()}},280)}
function onthoud(r){nu=r;logboek.push(r);if(logboek.length>80)logboek.shift()}
var laatst;
function zeg(wie,it,nl,na,ms){stilte();O.innerHTML='';doel=null;verteller=null;hulp=false;var c=M[wie];onthoud({wie:c?c.naam:(lok.wie==='samen'?speler():lok.wie),it:it,nl:nl});
 if(c){onder(it,c.at[0],c.at[1],c.kleur);praat=$(wie==='kat'&&is('kat_weg')?'c-kat2':wie==='geit'&&lok.plek==='pad'?'c-geit':wie==='geit'&&is('geit_weg')?'c-geit2':c.el||'-');if(praat)praat.setAttribute('class',(praat.getAttribute('class')||'')+' talk');DK.spreekt(praat?praat.id:'',it,c.at[0]);laatst=c.at[0]}else{onder(it,hx,675,'#fff3cf');DK.zegt((lok.wie==='samen'?speler():lok.wie)==='Ramon'?'R':'S',it,laatst)}
 spreek(it);teken();regel(na,ms)}
function denk(wie,t,na){var p=wie==='R'?'Ramon':'Sanne';stilte();O.innerHTML='';doel=null;verteller=null;onthoud({wie:p,it:t,denk:1});onder(t,hx+(wie==='R'?40:-40),675,'#e9d8ff','gedacht');DK.zegt(wie,t);teken();regel(na)}
// een reeks regels achter elkaar
function reeks(a,na){slot=true;sluitWiel();toonTas();var i=0;(function volgende(){if(i>=a.length){slot=false;if(na)na();else rust();return}var r=a[i++];
 if(typeof r==='function'){r();volgende()}else if(r[0]==='R'||r[0]==='S')denk(r[0],r[1],volgende);else if(r[0]==='wacht'){var me=++run;over=null;setTimeout(function(){if(me===run)volgende()},r[1])}
 else if(r[0]==='lees'){stilte();O.innerHTML='';doel=null;verteller=null;onthoud({wie:'Er staat',it:U[r[1]][0],nl:U[r[1]][1]});teken();spreek(U[r[1]][0]);regel(volgende)}
 else if(r[0]==='zin')zeg(null,Z[r[1]][0],Z[r[1]][1],volgende);
 else if(r[0]==='snel')zeg(r[1],U[r[2]][0],U[r[2]][1],volgende,Math.max(1700,U[r[2]][0].length*72));
 else zeg(r[0],U[r[1]][0],U[r[1]][1],volgende)})()}
// lopen: eerst draaien, dan op gang komen, en rustig tot stilstand; de achterste loopt een fractie na
function loop(x,na,tekst){var me=++run,van=hx,d=x===undefined?0:x-van,af=Math.abs(d),v=af>650?.47:.38,op=190,wacht=130,duur=af/v+op,t0=null;over=null;stilte();sluitWiel();O.innerHTML='';nu=null;doel=null;laatst=undefined;verteller=tekst||null;teken();if(af<5){if(tekst){slot=true;toonTas();setTimeout(function(){if(me===run){slot=false;na()}},450)}else na();return}
 if(af/v<op){v=af/op/1.2;duur=af/v+op}
 function waar(t){t=Math.max(0,Math.min(duur,t));var s=t<op?v*t*t/2/op:t>duur-op?af-v*(duur-t)*(duur-t)/2/op:v*(t-op/2);return van+(d<0?-s:s)}
 slot=true;toonTas();glij++;DK.vertrek(d,v>.4?.47:.55);function stap(t){if(me!==run)return;if(t0===null)t0=t+wacht;var k=t-t0;hx=waar(k);zetWij(waar(k-85));if(TO.clientWidth>V.clientWidth+1)kijk(hx);if(k<duur+85)requestAnimationFrame(stap);else{hx=x;zetWij();DK.aankomst();slot=false;na()}}requestAnimationFrame(stap)}
function naar(plek,x,na){slot=true;sluitWiel();toonTas();stilte();var me=++run;over=null;ZW.style.opacity=1;setTimeout(function(){lok.plek=plek;luikOpen=false;bewaar();hx=x;laatst=undefined;zetWij();ververs();DK.klaar(function(){maat();ZW.style.opacity=0;setTimeout(function(){if(me!==run)return;slot=false;if(na)na();else rust()},350)})},370)}
var TIP={pad:'Kijk rond en tik op iets.',stal:'In de stal van San Ramonte.',piazza:'Op het plein van San Ramonte.',trat:'Binnen bij Pina.',albergo:'In het hotel van Rosa.',toren:'Boven in de klokkentoren.',scuola:'In de school van Lucia.',rifugio:'In de berghut van de herder.'};
function rust(){O.innerHTML='';over=null;slot=false;stilte();vertel(TIP[lok.plek])}

/* ---------- kiezen, bouwen, luisteren ---------- */
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function optie(a,b,f){var e=el('button');e.appendChild(el('b',a));if(b)e.appendChild(el('small',b));e.onclick=f;O.appendChild(e);return e}
function opdracht(t,streng){slot=false;over=null;stilte();O.innerHTML='';hulp=false;geholpen=false;verteller=null;doel={t:t,beurt:1,streng:streng}}
// k: {doel, goed:[zin…], opties:[[zin, wie, uitspraak]…], na(zin), streng, mis(zin)}
function kies(k){opdracht(k.doel+(/[.!?]$/.test(k.doel)?'':'.')+' Wat zeg je?',k.streng);
 mix(k.opties).forEach(function(o){var z=o[0];optie(Z[z][0],Z[z][1],function(){var goed=k.goed.indexOf(z)>=0,gh=geholpen;if(goed){leer(z,true,gh);KL.goed()}else if(!k.mis)k.goed.length===1&&leer(k.goed[0],false);
  var r=[['zin',z]];if(o[2])r.push([o[1],o[2]]);
  reeks(r,function(){if(goed){beurt++;k.na(z,gh)}else if(k.mis)k.mis(z);else{kies(k);nu=null;verteller='Oeps, je zei: “'+Z[z][1]+'” Probeer het nog eens.';teken()}})})});teken()}
function bouw(k){var z=k.zin,w=Z[z][0].split(' '),heb=[],rij=el('div');opdracht(k.doel+'. Bouw de zin zelf.',k.streng);rij.id='bouw';O.appendChild(rij);
 function schoon(t){return t.replace(/[.,!?]/g,'').toLowerCase()}
 var doelzin=w.map(schoon).join(' '),extra=w.length<3?mix(['grazie','dove','molto','alle']).slice(0,2):[];
 mix(w.concat(extra)).forEach(function(t){var b=el('button',schoon(t),'w');b.onclick=function(){if(heb.length>=w.length)return;b.disabled=true;heb.push(schoon(t));var s=el('button',schoon(t),'w');s.onclick=function(){heb.splice(Array.prototype.indexOf.call(rij.children,s),1);rij.removeChild(s);b.disabled=false};rij.appendChild(s);
  if(heb.length===w.length){var gh=geholpen;if(heb.join(' ')===doelzin){leer(z,true,gh);KL.goed();reeks([['zin',z]].concat(k.antwoord?[k.antwoord]:[]),function(){beurt++;k.na(z,gh)})}
   else{if(!k.mis)leer(z,false);reeks([k.fout||['gino','g16']],function(){if(k.mis)k.mis(z);else bouw(k)})}}};O.appendChild(b)});
 if(st.ezel[z]&&!k.nieuw){var e=el('p','Jullie ezelsbruggetje: '+st.ezel[z].tekst);e.style.cssText='flex-basis:100%;margin:4px;color:#8fe0c8';O.appendChild(e)}
 var h=el('small',Z[z][1]);h.style.cssText='flex-basis:100%;margin:4px';O.appendChild(h);teken()}
function luister(k){var z=k.zin,bet=mix(Object.keys(Z).filter(function(i){return i!==z})).slice(0,2);opdracht('Luister. Wat betekent dit?');spreek(Z[z][0]);
 if(!lok.stem||!window.STEMMEN){nu={wie:'Gino',it:Z[z][0],nl:''}}else{nu=null;optie('Nog eens luisteren','',function(){spreek(Z[z][0])}).style.flexBasis='100%'}
 mix([z].concat(bet)).forEach(function(i){optie(Z[i][1],'',function(){var goed=i===z,gh=geholpen;leer(z,goed,gh);if(goed)KL.goed();reeks([[leraar[0],leraar[goed?1:2]]],function(){if(goed){beurt++;k.na(z,gh)}else luister(k)})})});teken()}
function naspreken(z,na){opdracht('Zeg hem hardop na en tik erop.');optie(Z[z][0],Z[z][1],function(){leer(z,true,geholpen);KL.goed();reeks([['zin',z]],function(){beurt++;na()})});teken()}
function ezelsbrug(z,na){opdracht('Verzin samen een ezelsbruggetje voor “'+Z[z][0]+'”');doel.beurt=0;nu=null;var i=el('input');i.id='ezel';i.maxLength=140;i.placeholder='Bijvoorbeeld: poes-zo, vraagt de kat om kaas';i.autocomplete='off';O.appendChild(i);
 optie('Bewaren','',function(){var t=i.value.trim();if(!t){i.focus();return}st.ezel[z]={tekst:t,t:Date.now()};bewaar();verander();i.blur();na()});optie('Overslaan','',function(){i.blur();na()});teken()}
// zelf een onderwerp kiezen; lijst: [Italiaans, betekenis, wat er gebeurt]
function praatover(l){slot=false;over=null;stilte();O.innerHTML='';hulp=false;verteller=null;doel={t:'Waar hebben jullie het over?'};l.forEach(function(o){if(o)optie(o[0],o[1],o[2])});optie('Ciao!','Dag!',rust);teken()}

/* ---------- menu op een ding: Guarda, Prendi, Parla ---------- */
var WI=$('wiel'),ICO={g:'<svg viewBox="0 0 40 40"><path d="M3 20C10 8 30 8 37 20C30 32 10 32 3 20Z" fill="#fff3dc"/><circle cx="20" cy="20" r="7" fill="#3d8b8b"/><circle cx="20" cy="20" r="3" fill="#21132e"/></svg>',
 p:'<svg viewBox="0 0 40 40"><path d="M10 22V12C10 9 14 9 14 12V7C14 4 18 4 18 7V6C18 3 22 3 22 6V8C22 5 26 5 26 8V20L30 16C33 14 35 17 33 19L26 32C24 36 14 37 11 32C9 28 10 25 10 22Z" fill="#eeb595"/></svg>',
 t:'<svg viewBox="0 0 40 40"><path d="M5 8H35V27H20L11 35V27H5Z" fill="#fff3dc"/><path d="M12 15H28M12 21H23" stroke="#21132e" fill="none"/></svg>'};
function sluitWiel(){WI.hidden=true}
function wiel(id){var p=W.plekken[id],r=$(id).getBoundingClientRect(),b=$('beeld').getBoundingClientRect(),w=WI;w.innerHTML='';
 w.appendChild(el('b',p.n));w.appendChild(el('small',p.nl)).style.display='none';var rij=el('div');
 ['g','p','t'].forEach(function(v){var k=el('button');k.innerHTML=ICO[v];k.appendChild(el('span',W.doen[v][0]));k.setAttribute('data-doe',v);k.setAttribute('aria-label',W.doen[v][0]+' '+p.n+': '+W.doen[v][1]+' '+p.nl);k.onclick=function(e){e.stopPropagation();sluitWiel();voer(id,v)};rij.appendChild(k)});w.appendChild(rij);w.hidden=false;
 var x=r.left+r.width/2-b.left-w.offsetWidth/2,y=r.top+Math.min(r.height*.35,120)-b.top-w.offsetHeight/2;w.style.left=Math.max(6,Math.min(b.width-w.offsetWidth-6,x))+'px';w.style.top=Math.max(6,Math.min(b.height-w.offsetHeight-6,y))+'px';
 spreek(p.n);vertel('Guarda, prendi of parla?')}
var NIKS={g:[['S','Niets bijzonders. Maar wel mooi niets.']],p:[['R','Dat laten we hier.']],t:[['R','Het zegt niets terug.']]};
function voer(id,v){var p=W.plekken[id];loop(p.x,function(){var f=DOE[id+':'+v];if(f)f();else reeks((p[v]||NIKS[v]).slice())},W.doen[v][0]+' '+p.n+'.')}

/* ---------- rugzak ---------- */
var gekozen=null,sleep=null;
$('rugzak').innerHTML=T.rugzak;$('rugzak').onclick=function(){if(over){over();return}if(!vrij())return;lok.tas=!lok.tas;gekozen=null;bewaar();KL.tas();rust()};
function toonTas(){TAS.innerHTML='';var aan=vrij()&&lok.tas&&verteller!==null;TAS.className=aan?'open':'';$('rugzak').className=(vrij()?'':'stil')+(lok.tas?' open':'');if(!aan)return;
 Object.keys(D).filter(heb).forEach(function(d){var b=el('button','',gekozen===d?'aan':'');b.innerHTML=T.item[d];b.appendChild(el('span',D[d][0]));b.setAttribute('data-ding',d);b.onclick=function(){if(sleep&&sleep.was){sleep=null;return}tikDing(d)};
  b.addEventListener('pointerdown',function(e){if(!vrij())return;sleep={d:d,x:e.clientX,y:e.clientY,id:e.pointerId}});TAS.appendChild(b)})}
// slepen: op een ander voorwerp of op iets in beeld
document.addEventListener('pointermove',function(e){if(!sleep||sleep.was||e.pointerId!==sleep.id)return;if(!sleep.g){if(Math.abs(e.clientX-sleep.x)+Math.abs(e.clientY-sleep.y)<16)return;sleep.g=el('div','','sleep');sleep.g.innerHTML=T.item[sleep.d];document.body.appendChild(sleep.g)}sleep.g.style.transform='translate('+(e.clientX-38)+'px,'+(e.clientY-50)+'px)'});
function losgelaten(e){if(!sleep||sleep.was||e.pointerId!==sleep.id)return;if(!sleep.g){sleep=null;return}var d=sleep.d;B.removeChild(sleep.g);sleep={was:1};setTimeout(function(){sleep=null},60);if(e.type==='pointercancel'||!vrij())return;
 var o=document.elementFromPoint(e.clientX,e.clientY),i=o&&o.closest('[data-ding]'),h=o&&o.closest('.hot');gekozen=null;if(i&&i.getAttribute('data-ding')!==d)combineer(d,i.getAttribute('data-ding'));else if(h)gebruik(d,h.id);else teken()}
document.addEventListener('pointerup',losgelaten);document.addEventListener('pointercancel',losgelaten);
function tikDing(d){if(slot)return;sluitWiel();if(gekozen&&gekozen!==d){var a=gekozen;gekozen=null;combineer(a,d);return}
 if(gekozen===d){gekozen=null;if(d==='mappa'){kaartblad();rust();return}reeks([[D[d][2],D[d][3]]].concat(d==='foto'?[['lees','b1']]:[]));return}
 gekozen=d;spreek(D[d][0]);vertel('Usa '+D[d][0]+' con…');L.appendChild(el('i','Tik op iets om het te gebruiken, of nog eens om het te bekijken.'))}
var fout2=0;
function combineer(a,b){var s=[a,b].sort().join('+'),tekst='Usa '+D[a][0]+' con '+D[b][0]+'.';
 function maak(weg,nieuw,r){return loop(undefined,function(){zet.apply(null,weg.map(function(w){return 'weg_'+w}).concat('heb_'+nieuw));KL.samen();reeks(r)},tekst)}
 if(s==='mokacalda+tazzina')return maak(['mokacalda','tazzina'],'caffe',[['S','Un caffè. Klein, maar hij meent het.']]);
 if(s==='paneduro+spago')return maak(['paneduro'],'lancetta',[['R','Een lus, een knoop, en er is nog touw over.'],['S','Als je scheel kijkt, is het net een wijzer.']]);
 if(s==='formaggio+spago')return maak(['formaggio','spago'],'hengel',[['R','Kaas. Aan een touwtje. We zijn aan het vissen naar een burgemeester.']]);
 if(s==='spagokaas+strudel')return maak(['strudel','spagokaas'],'pacchetto',[['S','Een strik erom. Nu is het een cadeau.'],['R','Het ruikt wel een beetje naar burgemeester.']]);
 if(s==='biglietto+foto'){return loop(undefined,function(){zet('bewijs');KL.samen();reeks([['S','Achter op de foto staan namen. Kijk: Gino, tweede rij. Met een krul aan de G!'],['R','Een varkensstaart. Precies dezelfde.'],['S','Hebbes.']])},tekst)}
 if(s==='corda+pallone'){if(!is('mat2')){return loop(undefined,function(){reeks([['S','Die bal is van Matteo. Eerst aan hem laten zien.']])},tekst)}return maak(['pallone'],'pallacorda',[['R','Een bal met een staart. En een heel lange.'],['S','Dit is óf een uitvinding, óf een vlieger die is opgegeven.']])}
 if(s==='ricetta1+ricetta2')return maak(['ricetta1','ricetta2'],'ricetta',[['S','De scheur past precies. En nu staat er onderaan een hele zin.'],['R','Da fare sempre… in due.'],['S','Altijd met z’n tweeën te maken. Oma wist het.']]);
 if(s==='corda+ragu'){if(hs()!==5){return loop(undefined,function(){reeks([['S','Touw in de saus? Pina zou huilen. Nu nog niet.']])},tekst)}return maak(['corda','ragu'],'esca',[['R','Het laatste bodempje ragù, helemaal ingetrokken.'],['S','Ik heb nog nooit een touw gezien waar ik trek van kreeg.']])}
 if(s==='foto+metafoto')return maak(['foto','metafoto'],'fotointera',[['S','Hij past.'],['R','Op de ene helft kijkt Gino opzij. Op de andere helft staat Lucia.']]);
 var g=W.grap[s]||[['R','Ik hou ze tegen elkaar. Ze hebben elkaar niets te zeggen.'],['S','Op de foto zou het leuk staan. Verder niet.'],['R','Misschien in een ander spel.'],['S','Nee. Maar ik waardeer de gedachte.']][fout2++%4];
 if(!W.grap[s]&&s.indexOf('mappa')>=0)g=['S','De kaart lost niets op. Dat is zo’n beetje het verhaal van deze vakantie.'];
 loop(undefined,function(){reeks([g])},tekst)}
function krijg(d){zet('heb_'+d);KL.pak();$('rugzak').classList.add('hup');setTimeout(function(){$('rugzak').classList.remove('hup')},700)}

/* ---------- de kaart: waar zijn we, en hoe staat het met de brug ---------- */
var PLANK=[['Gino','klok'],['Don Piero','klok'],['Nonna Pina','poort'],['Rosa','bed'],['Lucia','h3klaar'],['de herder','stem_herder'],['Matteo','stem_piero'],['Kevin','kevin_ok']];
function planken(){return PLANK.filter(function(p){return is(p[1])})}
function brugje(){var n=planken().length,s='<svg viewBox="0 0 420 96" class="brugje"><path d="M0 34H46V96H0ZM374 34H420V96H374Z" fill="#5f8f6a" stroke="#21132e" stroke-width="4"/><path d="M40 20Q210 62 380 20M44 38Q210 84 376 38" fill="none" stroke="#8a5630" stroke-width="5"/>';
 for(var i=0;i<8;i++){var x=52+i*40,y=46+Math.sin((i+.5)/8*Math.PI)*17;s+='<rect x="'+x+'" y="'+y+'" width="34" height="13" rx="3" '+(i<n?'fill="#c98a3e" stroke="#21132e" stroke-width="4"':'fill="none" stroke="#a98a5a" stroke-width="2" stroke-dasharray="4 5"')+'/>'}return s+'</svg>'}
function kaartblad(){PG.innerHTML='';PG.appendChild(el('h1','La mappa'));PG.appendChild(el('p','Salzburg is doorgestreept. Daaronder hebben jullie zelf iets getekend.'));
 var l=[['Il ponte: de brug',1],['La stalla: de stal','stal'],['La piazza: het plein','piazza'],['L’albergo: het hotel van Rosa','albergo'],['La torre: de klokkentoren','toren_open'],['La trattoria: bij Pina','poort'],[is('heropend')?'La scuola: de school. Open!':'La scuola: de school. Te koop.','school'],['Il sentiero: het bergpad','dag3'],[is('hut')?'Il rifugio: de berghut. We zijn er geweest!':'Il rifugio: de berghut. Daar willen we heen.',1]].filter(function(p){return p[1]===1||is(p[1])});
 l.forEach(function(p){PG.appendChild(el('div',p[0],'rij'))});
 if(is('brug')){var d=el('div');d.innerHTML=brugje();PG.appendChild(d);var n=planken();PG.appendChild(el('p',n.length?'De nieuwe brug: '+n.length+' van de 8 planken. Dankzij '+n.map(function(p){return p[0]}).join(', ')+'.':'De brug is stuk. Alleen het dorp kan hem maken. Maar het dorp kent ons nog niet.'))}
 knop('Terug naar het spel',dicht);BL.className='blad on'}

/* ---------- oefenen: houdt zinnen levend en vult het glas ----------
   leraar: wie lesgeeft, met de uitspraak voor goed en voor fout. In de school is dat Lucia. */
var GINO=['gino','g15','g16'],leraar=GINO;
function aanDeBeurt(){var p=st.z[speler()],n=Date.now(),a=mix(bekend());a.sort(function(x,y){function wacht(z){var r=p[z];return r?r.t+DAGEN[r.n]*864e5-n:-864e5*50}return wacht(x)-wacht(y)});return a[0]}
function oefen(z,na){var r=st.z[speler()][z],n=r?r.n:0;
 function klaar(x,gh){for(var i=1;i<160;i++)if(!st.glas['o'+i]){if(!gh)schenk('o'+i);break}na()}
 if(n<2)kies({doel:Z[z][2],goed:[z],opties:mix(bekend().filter(function(i){return i!==z})).slice(0,3).concat(z).map(function(i){return [i,leraar[0],leraar[i===z?1:2]]}),na:klaar});
 else if(n%2||Z[z][0].split(' ').length<2)luister({zin:z,na:klaar});else bouw({doel:Z[z][2],zin:z,fout:[leraar[0],leraar[2]],antwoord:[leraar[0],leraar[1]],na:klaar})}
function oefenRonde(aantal,na){var i=0;(function v(){if(i++>=aantal){na();return}oefen(aanDeBeurt(),v)})()}
function herhaal(){leraar=GINO;reeks([['gino','g14']],function(){oefenRonde(3,function(){reeks([['gino','g15']].concat(glasVol()>=VOL?[['S','Kijk, het standbeeld gloeit.']]:[]))})})}

/* ========== HOOFDSTUK 1: DE KLOK ========== */
var DOE={};
/* ---------- bergpad ---------- */
function herder(){loop(840,function(){reeks([['snel','herder','h1'],['snel','herder','h1b'],['snel','herder','h1c'],['snel','herder','h1d']],hopeloos)})}
function hopeloos(){var over3=[['Sì.',[['herder','h2']]],['Pizza?',[['wacht',900],['R','Hij kijkt heel lang naar de lucht.']]],['Gracias!',[['herder','h3']]]];
 (function vraag(t){slot=false;over=null;stilte();O.innerHTML='';doel={t:t};
  over3.forEach(function(x){optie(x[0],'',function(){over3.splice(over3.indexOf(x),1);O.innerHTML='';doel=null;slot=true;onthoud({wie:speler(),it:x[0],nl:x[0]});onder(x[0],hx,675,'#fff3cf');teken();
   regel(function(){reeks(x[1],function(){if(over3.length<2)brug();else{nu=null;vraag('Hij wacht nog steeds. Wat zeg je?')}})})})});teken()})('Hij wacht op antwoord. Wat zeg je?')}
function brug(){reeks([['herder','h4'],function(){krijg('campanella')},['S','Hij geeft ons een belletje. En nu loopt hij weg, over de brug.'],function(){zet('brug');KL.brug();B.classList.add('schud');setTimeout(function(){B.classList.remove('schud')},1100)},['wacht',1300],['R','Dat was de brug.'],['S','Dat was de enige weg naar onze hut.'],['R','Volgens mij zei hij dat het een mooie brug was.'],['S','Zijn geit is er nog. En die kijkt alsof ze iets weet.']])}
DOE['c-herder:t']=herder;
DOE['c-geit:t']=function(){if(!is('brug')){reeks([['geit','beee'],['R','Duidelijk.']]);return}loop(1330,function(){reeks([['geit','beee'],['R','Ze loopt weg. Erachteraan dan maar?']],function(){naar('stal',420,function(){if(is('stal')){rust();return}zet('stal');reeks([['S','Het hele dorp is donker. Alleen deze deur stond open.'],['R','Een stal. Droog, warm, en met ontbijtkoek in de tas kan ons niets gebeuren.'],['S','Nu nog een plek om te liggen. De geit staat precies voor het hooi.']])})})})};
DOE['h-brug:g']=function(){reeks(is('brug')?[['R','Er hangen nog drie planken. De rest ligt beneden.']]:W.plekken['h-brug'].g)};
DOE['h-ravijn:g']=function(){reeks([['R',is('brug')?'Diep. En nu met brug erin.':'Diep. Heel diep.']])};

/* ---------- de stal ---------- */
DOE['c-geit1:t']=function(){reeks([['geit','beee'],['S','Ze blijft staan waar ze staat. Maar haar oren gaan omhoog als onze rugzak rinkelt.']])};
DOE['c-geit2:t']=function(){reeks([['geit','beee']].concat(is('ochtend')&&!is('stal_open')?[['R','Ze ruikt naar ontbijtkoek.']]:[['S','Nuvola. We worden vrienden, geloof ik.']]))};
DOE['h-hooi:g']=function(){reeks(!is('geit_weg')?[['S','Zacht hooi. Met een geit ervoor.']]:!is('ochtend')?[['S','Een berg hooi, groot genoeg voor twee.']]:is('r2')&&!is('heb_spago')?[['R','Hooi. Bovenop ligt niets. Ónder zou nog kunnen.']]:[['R','Hier hebben we geslapen. Je ziet nog precies waar Sanne lag, en waar ik eruit gerold ben.']])};
DOE['h-hooi:t']=function(){reeks([['R','Maak je niet druk, hooi. We zijn zo weer weg.']])};
DOE['h-hooi:p']=function(){if(!is('geit_weg')){reeks([['S','Dan moet die geit eerst opzij.']]);return}if(!is('ochtend')){nacht();return}
 if(is('r2')&&!is('heb_spago')){krijg('spago');reeks([['R','Hebbes! Een touw.']],function(){kies({doel:'Gino roept iets wat op een vraag lijkt. '+Z.z18[2],goed:['z18'],opties:[['z18'],['z16','buiten','n3'],['z17','buiten','g16'],['z3','buiten','g16']],na:function(){rust()}})});return}
 reeks([['R',is('heb_spago')?'Genoeg hooi voor vandaag. Het zit in mijn sokken.':'Ik kan hier de hele dag in zoeken. Waar zoek ik eigenlijk naar?']])};
DOE['h-emmer:g']=function(){reeks(is('r2')&&!is('heb_spago')?[['S','Achter de emmer ligt niets. Zou sotto wel achter betekenen?']]:W.plekken['h-emmer'].g)};
DOE['h-poster:g']=function(){reeks([['lees','b2'],['S','Scuola, dat is school. Van 1987. Niemand heeft hem ooit weggehaald.']])};
DOE['h-raam:g']=function(){reeks([['S',is('ochtend')?'De zon is op. En daar is onze berg, met de hut erop.':'De maan. Zelfs die schijnt hier rustiger.']])};
DOE['h-foto:p']=function(){krijg('foto');reeks([['R','Een oude klassenfoto. De helft is eraf gescheurd.'],['lees','b1'],['S','Maestra. Dat riep die herder ook!']])};
DOE['h-sok:p']=function(){krijg('calzino');reeks([['R','Ik neem hem mee.'],['S','Waarom?'],['R','Dat weten we pas in het laatste hoofdstuk.']])};
function nacht(){reeks([['R','Hooi. Beter dan Salzburg.'],['S','Eén nachtje. Morgen zoeken we een echte weg naar de hut.'],function(){ZW.style.opacity=.72},['wacht',900],['buiten','n1'],function(){KL.grendel()},['wacht',700],['S','Hoorde je dat? Iemand zei iets tegen de geit.'],['R','Het klonk lief. Zullen wij het ook zeggen?']],function(){naspreken('z15',function(){reeks([['geit','beee'],function(){ZW.style.opacity=1},['wacht',1100],function(){zet('ochtend');ZW.style.transition='opacity 1.6s';ZW.style.opacity=0},['wacht',1500],function(){ZW.style.transition=''},
 ['S','Goedemorgen. Ik heb stro in mijn oor.'],['R','Onze ontbijtkoek is weg.'],['S','De hele koek? … De geit kijkt erg tevreden.'],['R','Dat was ons laatste eten.'],['buiten','n2'],['S','Er staat iemand achter de deur!']])})})}
DOE['h-uitstal:g']=function(){if(!is('ochtend')){reeks([['S','Daarachter is het dorp. Maar overal is het licht uit. Morgen verder.']]);return}reeks([['S','Dicht. Er zit een grendel op, aan de buitenkant. Door de kier kun je hem net zien.'],['R','Een kier. Daar past bijna niets door. Mijn vinger in elk geval niet.']])};
DOE['h-uitstal:p']=function(){reeks([['R',is('ochtend')?'Ik trek. Hij trekt terug.':'Laat maar. Buiten is alles donker.']])};
DOE['h-uitstal:t']=function(){if(!is('ochtend')){reeks([['R','Er antwoordt alleen een krekel.']]);return}
 if(!is('r1')){reeks([['buiten','n2']],function(){kies({doel:'Achter de deur staat iemand. '+Z.z16[2],goed:['z16'],opties:[['z16','buiten','n4'],['z15','buiten','n3'],['z14','buiten','g16'],['z12','buiten','g16']],na:function(){zet('r1');reeks([['S','Hij denkt dat de geit praat.'],['R','Zeg iets terug. Iets menselijks.']],roep2)}})});return}
 if(!is('r2')){roep2();return}
 reeks([['buiten','n6'],['S','La corda… sotto il fieno. Het is vast iets om te trekken.']])};
function roep2(){kies({doel:Z.z17[2],goed:['z17'],opties:[['z17','buiten','n5'],['z13','buiten','n8'],['z14','buiten','n8'],['z16','buiten','n4']],na:function(){zet('r2');reeks([function(){KL.rammel()},['wacht',700],['buiten','n6'],['R','Hij rammelt aan de grendel. Die zit klem.'],['S','Maar hij zei ook waar we iets kunnen vinden. La corda.']])}})}
function touwOpDeur(){if(!is('ochtend')){reeks([['S','Morgen. Nu eerst slapen.']]);return}if(is('stal_open')){reeks([['R','Die deur is al open. Ik laat hem niet weer dicht.']]);return}if(is('touw_deur')){reeks([['S','Dat zit al goed vast.']]);return}
 zet('touw_deur');KL.pak();reeks([['R','Door de kier, om de grendel, en weer terug. Hebbes.'],['R','Ik trek! … Ik trek harder! … Nee.'],['S','We hebben iemand nodig die nooit loslaat.']])}
function touwOpGeit(){if(is('stal_open')){reeks([['S','Ze heeft genoeg getrokken voor vandaag.']]);return}if(!is('touw_deur')){reeks([['S','Een geit aan een touw. En het andere eind? Dat moet ook ergens aan vast.']]);return}if(is('touw_geit')){reeks([['R','Ze zit al vast. Nu moet ze alleen nog lopen.']]);return}
 zet('touw_geit');KL.pak();reeks([['geit','beee'],['S','Ze vindt het prima. Ze staat alleen stil.']])}
function belGeit(){if(is('touw_geit')&&!is('stal_open')){loop(1180,function(){reeks([function(){KL.bel()},['wacht',700],['geit','beee'],function(){KL.brug();B.classList.add('schud');setTimeout(function(){B.classList.remove('schud')},900);zet('stal_open')},['wacht',900],['R','Ze trok de grendel zo uit de muur!'],['buiten','n7'],['S','En het touw is nog heel. Dat houden we.']])});return}
 reeks([function(){KL.bel()},['wacht',600],['geit','beee'],['S','Ze komt meteen naar ons toe. Ze zou een kar meetrekken voor dat belletje.']])}

/* ---------- het plein, overdag ---------- */
function naarPlein(x){naar('piazza',x||760,function(){var v=verder();if(v){v();return}if(!is('piazza')){zet('piazza');reeks([['S','Oh. Wat mooi.'],['R','En nergens iets te eten.'],['S','Daar zit de man van de grendel, denk ik.']])}else rust()})}
function gino(){
 if(!is('avond')){
  if(!is('gd1')){reeks([['gino','g0']],function(){kies({doel:'Die stem ken je. '+Z.z16[2],goed:['z16'],opties:[['z16','gino','g6'],['z15','gino','n3'],['z14','gino','g7'],['z18','gino','g16']],na:function(){zet('gd1');ginoDag()}})});return}
  if(!is('g4')){ginoDag();return}
  praatover([["L'orologio?",'De klok?',function(){zet('klokweet');reeks([['gino','g21'],['S','Rotto. Stuk. En iemand heeft dat gedaan.'],['gino','g22'],['R','Hij kijkt opeens heel geïnteresseerd naar zijn schoenen.']])}],
   is('rosa_koffie')&&!is('heb_moka')?['Il bar?','Is er hier koffie?',function(){kies({doel:'Gino heeft een koffiepotje naast zich staan. '+Z.z19[2],goed:['z19'],opties:[['z19','gino','g23'],['z14','gino','g7'],['z22','gino','g7'],['z8','gino','g16']],na:function(){krijg('moka');reeks([['R','Hij geeft ons het potje. Er zit niets in.'],['S','Vuota. En acqua, dat ken ik. Water.']])}})}]:null,
   ['Il pane?','Het brood?',function(){reeks([['gino','g20'],['R','Hij slaat ermee op het bankje. Tok, tok, tok.'],['S','Hij voert het aan de duiven. Ze komen er niet doorheen.']])}],
   heb('foto')?['La foto?','Deze foto?',fotoGino]:null,
   ['Ripetiamo?','Zullen we herhalen?',herhaal]]);return}
 ginoAvond()}
function ginoDag(){
 if(!is('g2')){reeks([['gino','g2']],function(){kies({doel:Z.z2[2],goed:['z2'],opties:[['z2','gino','g3'],['z16','gino','g6'],['z6','gino','g7'],['z15','gino','n3']],na:function(){zet('g2');reeks([['S','Hij wijst naar ons, en dan in de verte. Hij wil weten waar we vandaan komen!']],ginoDag)}})});return}
 if(!is('g3')){reeks([['gino','g2']],function(){kies({doel:Z.z3[2],goed:['z3'],opties:[['z3','gino','g4'],['z2','gino','g16'],['z6','gino','g7'],['z18','gino','g16']],na:function(){zet('g3');reeks([['R','Ik denk dat hij vroeg of we lopend zijn gekomen.']],ginoDag)}})});return}
 kies({doel:Z.z4[2],goed:['z4'],opties:[['z4','gino','g5'],['z3','gino','g4'],['z2','gino','g16'],['z6','gino','g7']],na:function(){zet('g4');reeks([['S','Hij zei iets over mooi. En daarna werd hij stil.'],['gino','g20'],['R','Dat ging over dat brood in zijn hand. Hij slaat ermee op het bankje. Tok, tok.']])}})}
function fotoGino(){reeks([['wacht',600],['S','Hij kijkt er heel lang naar. En dan naar die dichte school.'],['R','Hij geeft hem voorzichtig terug.']])}
DOE['c-gino:t']=gino;
DOE['c-gino:g']=function(){reeks(!is('g4')?[['S','Een man met een pet en een snor. Hij knikt alsof hij ons al kent.']]:is('avond')?[['S','Hij zit rechter dan vanmiddag.']]:[['S','Zijn bankje staat precies tegenover de school. Dat is geen toeval.']])};
DOE['h-klok:g']=function(){if(is('wijzer'))reeks([['R','Onze broodwijzer. De duiven hebben hem al gezien.']]);else{zet('klokgezien');reeks([['S','Hij staat stil. En kijk: de kleine wijzer is weg.'],['R','Zou iemand dat ooit nog maken?']])}};
DOE['h-school:g']=function(){zet('school');reeks([['S','Alles is dichtgetimmerd. Maar iemand heeft de stoep geveegd.'],['lees','b6'],['R','Te koop. Wie koopt er nou een school?']])};
DOE['h-bord:g']=function(){if(!is('avond')){reeks([['lees','b4'],['S','Er stond eerst ‘sete’. Iemand heeft er met rood krijt een t bij gezet.'],['R','Sete is dorst. Dat klopte ook wel.']]);return}
 if(!is('bordzin'))reeks([['R','Per due. Voor twee? Dit lijkt me een handige zin.']],function(){naspreken('z11',function(){zet('bordzin');reeks([['S','Un tavolo per due. Die hebben we zo nodig.']])})});else reeks([['zin','z11']])};
DOE['h-beeld:g']=function(){if(glasVol()>=VOL){$('glas').onclick();return}reeks([['lees','s1'],['R','Hij staat scheef. Dat zal de eerste fles geweest zijn.']])};
DOE['h-tazza:p']=function(){krijg('tazzina');reeks([['S','We lenen het. Lenen is ook een soort bestellen.']])};
DOE['c-piero:g']=function(){reeks(is('avond')?[['S','Hij praat, hij lacht, hij praat. Hij haalt geen adem.']]:[['S','Een pastoor met vriendelijke ogen. Hij zegt niets. Echt helemaal niets.']])};
DOE['c-piero:t']=function(){
 if(is('avond')){reeks([['snel','piero','d1'],['snel','piero','d2'],['snel','piero','d3'],['R','Ik verstond funghi. Paddenstoelen.'],['S','Hij heeft veertig jaar in te halen. Laat hem maar.']]);return}
 if(is('kat1')&&!is('toren_open')&&!is('heb_chiavetorre')){reeks([['wacht',500],['S','Hij klopt in de lucht. Hij maakt een buiging. En dan stapt hij keurig naar binnen, in niets.'],['R','Is dat een antwoord? Het voelt als een antwoord.']]);return}
 reeks([['wacht',500],['S','Hij wijst naar zijn mond. Dan naar de torenklok.'],['R','Nu steekt hij zeven vingers op. Zeven… wat?']])};
/* de burgemeester, vertaald door Gino */
DOE['c-kat:g']=function(){reeks(is('avond')&&is('p5')?[['R','Hij ligt ergens op. Ik zie iets glimmen.']]:[['S','Een kat met een lintje. Hij kijkt alsof hij hier de baas is.'],['R','Er hangt een sleutel aan dat lintje.']])};
DOE['c-kat:t']=function(){
 if(is('avond')){reeks([['kat','miao']].concat(is('p5')?[['S','Hij ligt ergens op, en hij ligt daar goed.']]:[['R','Hij heeft dienst.']]));return}
 if(is('heb_chiavetorre')){reeks([['kat','miao'],['S','We mogen gaan, geloof ik.']]);return}
 if(!is('g4')){reeks([['kat','miao'],['S','We spreken geen kats. Die man ernaast misschien wel.']]);return}
 if(!is('kat1')||!is('matteo')){reeks([['kat','miao']].concat(is('kat1')?[]:[['gino','g26'],['R','Dat was één miauw.']],[['gino','g27'],['S','Permesso. Een vergunning? Een papiertje met een stempel?']]),function(){zet('kat1');rust()});return}
 reeks([['kat','miao'],['gino','g27']],function(){kies({doel:'De burgemeester kijkt jullie aan. Hij wacht op iets',goed:['z21'],opties:[['z21','gino','g28'],['z19','gino','g16'],['z17','gino','g7'],['z4','gino','g16']],na:function(){krijg('chiavetorre');reeks([['R','Het was geen papiertje. Je moest het gewoon vrágen.'],['S','Zo simpel. Zo Italiaans.']])}})})};

/* ---------- de deur van Pina ---------- */
var moetOefenen=null,fouten={};
function deur(){if(is('avond')){deurAvond();return}
 reeks([function(){luik(true)},['pinaluik','p1']],function(){
  if(is('doel')){reeks([['pinaluik','p22'],function(){luik(false)},['S','Zeven uur. Op een klok die stilstaat.']]);return}
  kies({doel:'Ze wil het luikje alweer dichtdoen. '+Z.z22[2],goed:['z22'],opties:[['z22','pinaluik','p22'],['z14','pinaluik','p6'],['z15','pinaluik','p4'],['z8','pinaluik','p2']],na:function(){zet('doel');reeks([function(){luik(false)},['R','Sette. Zeven. Ze wees naar de torenklok.'],['S','Die staat stil. En er zit niet eens een kleine wijzer op.'],['R','Dus het wordt hier nooit zeven uur?'],['S','Dus we krijgen hier nooit iets te eten. Tenzij iemand die klok maakt.']])}})})}
DOE['h-deur:t']=deur;

/* ---------- het hotel ---------- */
function naarHotel(){loop(1330,function(){naar('albergo',330,function(){
 if(is('avond')){if(!is('rosa_avond')&&is('lucia')){zet('rosa_avond');reeks([['rosa','o13']]);return}rust();return}
 if(!is('albergo')){zet('albergo');reeks([['rosa','o0'],['R','Wat zegt ze? Deden we iets fout?'],function(){toon('c-matteo',true);KL.pak()},['matteo','o0b'],['rosa','o0c'],function(){zet('matteo');toon('c-matteo',false)},['S','Dat jongetje liep gewoon door. Hij zei één woord, en iedereen ging opzij.']]);return}rust()})})}
DOE['c-rosa:t']=function(){
 if(is('avond')){rosaAvond();return}
 if(heb('caffe')){koffieKlaar();return}
 if(!is('rosa1')){reeks([['rosa','o1']],function(){kies({doel:Z.z16[2],goed:['z16'],opties:[['z16'],['z15','rosa','o5'],['z2','rosa','o5'],['z18','rosa','o5']],na:function(){zet('rosa1');rosaDag()}})});return}
 rosaDag()};
function rosaDag(){praatover([!is('heb_pane')?['Il pane?','Het brood?',function(){if(is('rosa_koffie')){reeks([['rosa','o2']]);return}kies({doel:Z.z29[2],goed:['z29'],opties:[['z29','rosa','o2'],['z14','rosa','o5'],['z17','rosa','o5'],['z4','rosa','o5']],na:function(){zet('rosa_koffie');reeks([['S','Eerst un caffè. Zij ook al.'],['R','Waar halen we hier koffie vandaan?']])}})}]:null,
 ['Don Piero?','De pastoor?',function(){reeks([['rosa','o6'],['S','Scommessa? En weer dat sette. Alles wacht hier op zeven uur.']])}],
 ["L'orologio?",'De klok?',function(){reeks([['rosa','w9'],['S','Dat klonk verdrietig. Maar ik verstond alleen sette.']])}]])}
function koffieKlaar(){kies({doel:Z.z20[2],goed:['z20'],opties:[['z20'],['z10','rosa','o5'],['z19','rosa','o5'],['z18','rosa','o5']],na:function(){zet('weg_caffe','heb_tazza','heb_pane');KL.pak();reeks([['rosa','o3'],['R','Brood! Echt brood! Ik eet alvast de helft op.'],['S','Laat de andere helft heel.'],['S','Kijk nou hoe het hangt. Het is zo vers dat het flauwvalt.']],function(){kies({doel:Z.z7[2],goed:['z7'],opties:[['z7','rosa','o4'],['z14','rosa','o5'],['z17','rosa','o5'],['z15','rosa','o5']],na:rust})})}})}
DOE['h-brood:p']=function(){reeks([['rosa','o0'],['S','Eerst vragen. Dat is hier een thema.']])};
DOE['h-belletje:p']=function(){KL.bel();reeks([['rosa','o5'],['R','Sorry. Het moest even.']])};
DOE['h-trap:g']=function(){reeks([['S',is('bed')?'Boven staat een echt bed. Met een echt kussen.':'Boven zijn de kamers. Met bedden. Zonder hooi.']])};

/* ---------- de toren ---------- */
DOE['h-torendeur:g']=function(){reeks([['lees','b5'],['S','Sindaco. Dat is toch die kat?']])};
DOE['h-torendeur:p']=function(){reeks([['R',heb('chiavetorre')?'Op slot. Maar we hebben een sleutel.':'Op slot.']])};
function torenOpen(){loop(600,function(){KL.brug();zet('toren_open','weg_chiavetorre');reeks([['R','Hij draait! … En hij breekt.'],['S','De helft van de sleutel zit nog in het slot.'],['gino','g7']],function(){kies({doel:'Gino steekt vragend zijn handen op. Vertel wat er met de sleutel is',goed:['z24'],opties:[['z24','gino','g29'],['z13','gino','g16'],['z18','gino','g16'],['z9','gino','g16']],na:function(){reeks([['R','Rotto. Dat zei hij ook over de klok. En over de brug, trouwens.']],naarToren)}})})})}
function naarToren(){naar('toren',330,function(){if(is('toren')){if(is('wijzer')&&!is('klok'))draai();else rust();return}zet('toren');reeks([['S','Veertig jaar stof. En de raderen draaien gewoon.'],['R','Alles doet het nog. Er is alleen niets om aan te wijzen.']])})}
DOE['h-klokas:g']=function(){if(is('wijzer')&&!is('klok')){draai();return}reeks(is('klok')?[['R','Zeven uur, aangewezen door een stokbrood. Ik ben nog nooit zo trots geweest.']]:[['S','De grote wijzer zit er nog. De kleine is eraf. Niet afgebroken: netjes losgeschroefd.'],['R','Iemand heeft dit dus met opzet gedaan.'],['S','Er past iets langs op dat asje. Langs en hards.']])};
var uur=4;
function wijzerStand(u){$('wijzer-draai').setAttribute('transform','translate(800 430) rotate('+u*30+')')}
function draai(){opdracht('De wijzer zit vast. Hoe laat moet het worden?');doel.beurt=0;wijzerStand(uur);var z=uur===7?Z.z23:U['u'+uur];nu={wie:'De klok',it:z[0],nl:z[1]};
 optie('Ancora','Nog een uur verder',function(){uur=uur%12+1;draai();KL.tik();spreek(nu.it)});
 optie('Basta','Zo is het goed',function(){if(uur!==7){reeks([['lees','b4'],['S','Zou Pina nu al opengaan?']],draai);return}bouw({doel:Z.z23[2],zin:'z23',fout:['gino','g16'],na:slot1})});teken()}
function slot1(){zet('klok','avond');KL.toren();naar('piazza',760,function(){toon('c-piero',true);
 reeks([['S','De klok slaat! Voor het eerst in veertig jaar.'],['R','En de zon zakt. Alsof hij erop stond te wachten.'],['snel','piero','d1'],['snel','piero','d2'],['R','De pastoor praat!'],['S','De pastoor stopt niet meer met praten.'],['gino','g30'],['S','Gino is helemaal bleek. Hij kijkt naar de fontein, alsof daar iemand staat.']],function(){zet('h1klaar');
  slotkaart('Einde van hoofdstuk 1: De klok','Het is zeven uur in San Ramonte. Gino en don Piero hebben elk een plank voor de brug klaargelegd.','Verder met hoofdstuk 2')})})}

/* ---------- het wonder en het wijnglas ---------- */
function wonderAan(){wonder=true;B.classList.add('wonder');KL.wonder()}
function wonderUit(){wonder=false;B.classList.remove('wonder')}
var DELEN=[['pina','Nonna Pina','pina'],['rosa','Rosa','rosa'],['piero','Don Piero','piero'],['lucia','Lucia','lucia2','wonder3'],['matteo','Matteo, met limonade','matteo2','stem_piero'],['kevin','Kevin','kevin','kevin_ok']];
$('glas').onclick=function(){if(!vrij())return;var n=glasVol();gekozen=null;sluitWiel();
 if(n<VOL){vertel('Het glas van San Ramonte: '+n+' van de '+VOL+'. Elke zin die jullie zelf goed zeggen, schenkt bij. Met Hulp niet.');return}
 if(is('dag3')){glas3();return}
 if(!is('avond')&&!is('wonder1')){if(lok.plek!=='piazza'||!is('doel')||!is('albergo')){reeks([['S',lok.plek==='piazza'?'Ons glas is vol! Maar laten we eerst iedereen leren kennen. '+(is('doel')?'In dat hotel zijn we nog niet geweest.':'Bij die trattoria brandt licht.'):'Ons glas is vol. We bewaren het voor op het plein, daar wordt gepraat.']]);return}
  loop(760,function(){reeks([['S','Het standbeeld gloeit. En ineens…'],wonderAan,function(){luik(true);toon('rosa-raam',true)},['pinaluik','w5'],['rosaraam','w6'],['kat','miao'],['rosaraam','w7'],['pinaluik','w8'],['rosaraam','w9'],['pinaluik','w10'],wonderUit,function(){luik(false);toon('rosa-raam',false);zet('wonder1')},['gino','g31'],['R','We verstonden alles! En nu weer niets.'],['S','Ze praten alleen via de kat. En er stond iemand met bloemen bij de fontein.'],['R','Gino zegt dat het mooi weer is. Hij zweet.']])});return}
 if(!is('avond')){reeks([['R','Weer vol! Dat bewaren we voor vanavond.']]);return}
 if(!is('wonder2')){if(lok.plek!=='piazza'){reeks([['S','We bewaren het voor op het plein. Gino zit daar zo stil.']]);return}if(!is('g1')){reeks([['R','Eerst even goedenavond zeggen tegen Gino.']]);return}
  loop(930,function(){reeks([wonderAan,['gino','w1'],['gino','w2'],['gino','w3'],['gino','w4'],wonderUit,['gino','g17'],function(){zet('wonder2')},['S','Die bloemen bij de fontein. Dat was hij.'],['R','Bang voor zeven uur. En in de toren lag een briefje: ik heb de schroevendraaier geleend. Gino.'],['S','Hij zei nog iets, daarnet. Dat verstond ik niet meer. Maar het klonk als wachten.']])});return}
 if(!is('bed')){reeks([['S','Weer vol. We bewaren het tot we een bed hebben. Dan proosten we met iemand.']]);return}
 proost()};
function proost(){var l=DELEN.filter(kanDelen);if(!l.length){reeks([['R','Het glas is weer vol. Dat bewaren we voor het volgende hoofdstuk.']]);return}
 slot=false;O.innerHTML='';stilte();nu=null;verteller=null;doel={t:'Jullie glas is vol. Met wie proosten jullie? Wat diegene vertelt, blijft onder jullie.'};
 l.forEach(function(d){optie(d[1],'',function(){toost(d)})});optie('Nog even bewaren','',function(){if(!is('einde'))slot2();else rust()});teken()}
function toost(d){var waar={pina:['trat',860],rosa:['albergo',720],piero:['piazza',420],lucia:['scuola',800],matteo:['piazza',470],kevin:['piazza',1060]}[d[0]];
 naar(waar[0],waar[1],function(){naspreken('z28',function(){reeks([wonderAan].concat({pina:['k1','k2','k3','k4'],rosa:['q1','q2','q3','q4'],piero:['e1','e2','e3','e4'],lucia:['l28','l29','l30'],matteo:['m10','m11','m12'],kevin:['j9','j10','j11']}[d[0]].map(function(u){return [d[2],u]}),[wonderUit,function(){zet('deel_'+d[0])}],
  {pina:[['S','Ze mist haar. En ze zegt al jaren het tegenovergestelde.'],['R','Tegen een kat.']],rosa:[['R','Veertig cadeaus. Die kast zit dus vol met Pina.'],['S','En zij hebben allebei de helft van hetzelfde recept.']],piero:[['S','Nu praat hij de hele dag, omdat hij bang is voor de stilte.'],['R','En hij weet wie het was. Wij ook, denk ik.']],lucia:[['R','Iemand legt steeds krijt op haar vensterbank. Recht tegenover een bankje.'],['S','Veertig jaar krijt. Dat is ook een soort liefdesbrief.']],matteo:[['R','Hij leest voor aan een geit. Ik krijg iets in mijn oog.'],['S','Limonade, zeker.']],kevin:[['S','Zondag belt zijn moeder. Dan heeft hij wat te vertellen.']]}[d[0]]),function(){if(!is('einde'))slot2();else rust()})})})}

/* ========== HOOFDSTUK 2: DE EERSTE AVOND ========== */
function ginoAvond(){
 if(!is('g1')){reeks([['gino','g1'],['R','Hij zegt iets anders dan vanmorgen.']],function(){naspreken('z1',function(){zet('g1');reeks([['S','Overdag buongiorno, ’s avonds buonasera.'],['R','En er staat kaas naast hem. Zag je die kaas?']])})});return}
 if(moetOefenen){var z=moetOefenen;reeks([['gino','g14']],function(){oefen(z,function(){moetOefenen=null;reeks([['R','Nu durf ik wel weer bij Pina te kloppen.']])})});return}
 praatover([!is('heb_formaggio')?['Il formaggio?','De kaas?',function(){kaas(false)}]:null,
  ["L'orologio?",'De klok?',function(){reeks([['gino','g30'],['S',is('wonder2')?'Hij durft er nog steeds niet naar te kijken.':'Hij kijkt niet naar de klok. Hij kijkt naar de fontein.']])}],
  heb('foto')?['La foto?','Deze foto?',fotoGino]:null,['Ripetiamo?','Zullen we herhalen?',herhaal]])}
function kaas(gepakt){
 if(!is('g5')){reeks((gepakt?[['gino','g8'],['S','Vragen dus. Netjes.']]:[['R','Hij kijkt naar de kaas. En naar ons. En naar de kaas.']]).concat([['gino','g9']]),function(){bouw({doel:Z.z5[2],zin:'z5',nieuw:1,antwoord:['gino','g10'],na:function(){zet('g5');if(st.ezel.z5)kaas2();else ezelsbrug('z5',kaas2)}})});return}
 kaas2()}
function kaas2(){
 if(!is('g6')){kies({doel:Z.z6[2],goed:['z6'],opties:[['z6','gino','g11'],['z2','gino','g16'],['z4','gino','g16'],['z3','gino','g4']],na:function(){zet('g6');kaas2()}});return}
 kies({doel:Z.z7[2],goed:['z7'],opties:[['z7','gino','g12'],['z14','gino','g7'],['z15','gino','g7'],['z8','gino','g16']],na:function(){krijg('formaggio');reeks([['R','Een hele kaas! Ik blijf hier wonen.']])}})}
DOE['h-kaas:p']=function(){if(!is('g1')){ginoAvond();return}kaas(true)};
function deurAvond(){
 if(is('poort')){naar('trat',860,binnen);return}
 function open(){luik(true)}function toe(){luik(false)}
 if(!is('p5')){reeks([open,['pinaluik','p21'],['S','Open, maar op slot. Ze vraagt wat we willen.']],klop);return}
 if(!is('heb_chiave')){reeks([open,['pinaluik','p5'],toe,['R','La chiave, sotto il sindaco. Sotto, dat kennen we van het hooi.']]);return}
 if(!is('wonder2')){reeks([open,['pinaluik','p19'],toe,['S','Gino. Ze zei iets over Gino.']]);return}
 if(lok.wie!=='samen'){slot=false;stilte();nu=null;doel=null;verteller='Dit gesprek doen jullie samen. Is '+(lok.wie==='Ramon'?'Sanne':'Ramon')+' er ook?';O.innerHTML='';optie('Ja, we zijn er allebei','',function(){lok.wie='samen';beurt=0;bewaar();poort()});optie('Nee, nog niet','',rust);teken();return}
 if(moetOefenen){reeks([['S','Eerst oefenen met Gino. Dan pas weer kloppen.']]);return}
 poort()}
function klop(){var nodig=['z8','z9'].filter(function(z){return !is('d_'+z)});
 if(!nodig.length){reeks([['pinaluik','p5'],function(){zet('p5');luik(false)},['R','La chiave, sotto il sindaco. Sotto. Dat kennen we van het hooi!'],['S','Hij ligt er dus op.']]);return}
 kies({doel:nodig.length===2?'Vertel wat er met jullie is: honger, en koud':nodig[0]==='z8'?'Ze gelooft dat jullie het koud hebben. En jullie lege maag?':'Ze weet van de honger. En die rillingen?',goed:nodig,opties:[['z8','pinaluik','p2'],['z9','pinaluik','p3'],['z15','pinaluik','p4'],['z1','pinaluik','p6']],na:function(z){zet('d_'+z);klop()}})}
var POORT=[[null,'z1'],['p7','z10'],['p8','z3'],['p9','z8'],[null,'z5','bouw'],['p10','z11','bouw']];
function poort(){moetOefenen=null;fouten={Ramon:0,Sanne:0};luik(true);
 if(Object.keys(POORT).every(function(i){return !is('poort'+i)}))reeks([['S','Dit is de grote. Om de beurt, zonder Hulp. We hebben alle tijd.']],beurtPoort);else beurtPoort()}
function beurtPoort(){var i=0;while(i<POORT.length&&is('poort'+i))i++;
 if(i>=POORT.length){zet('poort');reeks([['pinaluik','p12'],['R','Ze zei entrate. Dat klinkt als binnen!']],function(){naar('trat',1180,binnen)});return}
 var b=POORT[i],z=b[1],voor=b[0]?[['pinaluik',b[0]]]:[];if(moetOefenen)return;
 function goed(){schenk('p'+i);zet('poort'+i);if(z==='z10')zet('weg_chiave');beurtPoort()}
 function mis(){var p=speler();leer(z,false);if(++fouten[p]>1){moetOefenen=z;reeks([['pinaluik','p11'],function(){luik(false)},[p==='Ramon'?'R':'S','Ik wist het even niet meer. Gino wil vast met ons oefenen.']])}else reeks(voor,function(){vraag('Nog één kans. ')})}
 function vraag(extra){var d=(extra||'')+(z==='z1'&&!extra?'Het luikje is open. Ze wacht. ':z==='z5'&&!extra?'Ze houdt een lepel saus voor jullie neus. ':'')+(z==='z10'?'Ze houdt haar hand op':z==='z3'||z==='z8'||z==='z11'?'Geef antwoord':Z[z][2]);
  if(b[2])bouw({doel:z==='z11'?(extra||'')+'De deur staat op een kier. '+Z.z11[2]:d,zin:z,streng:1,fout:['pinaluik','p13'],na:goed,mis:mis});
  else kies({doel:d,goed:[z],streng:1,opties:mix(['z2','z3','z4','z6','z7','z8','z9','z10','z16','z20','z22'].filter(function(x){return x!==z&&!(z==='z8'&&x==='z9')&&!(z==='z10'&&x==='z20')})).slice(0,3).concat(z).map(function(x){return x===z?[x]:[x,'pinaluik','p13']}),na:goed,mis:mis})}
 if(voor.length)reeks(voor,function(){vraag()});else vraag()}

/* ---------- binnen bij Pina ---------- */
function binnen(){if(is('conto')){rust();return}
 if(!is('permesso2')){kies({doel:'Pina houdt de deur open. Jullie staan op de drempel',goed:['z21'],opties:[['z21','pina','p24'],['z14','pina','p13'],['z15','pina','p13'],['z2','pina','p13']],na:function(){zet('permesso2');loop(860,binnen)}});return}
 if(!is('binnen')){reeks([['pina','p17'],function(){zet('binnen')},['S','Gnocchi. En een haard. Ik hou van dit dorp.']],tafel);return}rust()}
function tafel(){
 if(!is('wijn')){kies({doel:Z.z12[2],goed:['z12'],opties:[['z12','pina','p14'],['z13','pina','p20'],['z11','pina','p13'],['z19','pina','p13']],na:function(){zet('wijn');reeks([['R','Dit is het beste dat ik ooit gegeten heb. Zelfs zonder de honger.'],['S','Kijk rustig even rond. Het is hier zo mooi.']])}});return}
 if(!is('eten')){kies({doel:Z.z13[2],goed:['z13'],opties:[['z13','pina','p15'],['z9','pina','p3'],['z14','pina','p20'],['z2','pina','p13']],na:function(){zet('eten');tafel()}});return}
 if(!is('conto')){bouw({doel:Z.z14[2],zin:'z14',fout:['pina','p13'],antwoord:['pina','p16'],na:function(){reeks([['S','Domani. Morgen. We hoeven nu niet te betalen!'],['pina','p23']],function(){zet('conto','heb_strudel');KL.pak();reeks([['R','Een strudel. Voor Rosa. Van Pina!'],['S','Ze zei het heel snel. En ze werd rood.']])})}});return}
 reeks([['pina','p23']])}
DOE['c-pina:t']=function(){if(is('bed'))reeks([['pina','p20'],['R','Ik kan niet meer. … Nou, vooruit.']]);else tafel()};
DOE['h-foto2:g']=function(){zet('foto2');reeks([['S','Gino. Jong, en zonder snor. En naast hem een vrouw met een bosje bloemen.'],['R','Ze kijken allebei precies de andere kant op.'],['S','Dat zijn dezelfde bloemen als in de toren. Denk ik.']])};
DOE['h-foto2:p']=function(){reeks([['pina','p13'],['S','Pina kijkt. Ze kijkt altijd.']])};
function buiten(){loop(1330,function(){if(!is('eten')){reeks([['S','We zijn net binnen. Eerst eten.']]);return}if(!is('conto')){reeks([['S','We hebben nog niet eens afgerekend.']]);return}if(!is('lucia')){lucia();return}naarPlein(340)})}
function lucia(){naar('piazza',340,function(){toon('c-lucia',true);slot=true;
 reeks([['wacht',700],['S','Daar. Bij de school.'],['R','Ze heeft een rood krijtje in haar hand.'],['S','Ze raakt de deur aan. Alsof ze er iemand achter verwacht.'],function(){$('ginolijf').setAttribute('transform','translate(0 -16)')},['R','Kijk, Gino staat op.'],['wacht',900],function(){$('ginolijf').removeAttribute('transform');toon('c-lucia',false)},['S','En hij gaat weer zitten.'],function(){luik(true)},['pinaluik','p18']],function(){kies({doel:Z.z15[2],goed:['z15'],opties:[['z15'],['z16','pinaluik','p6'],['z1','pinaluik','p6'],['z12','pinaluik','p4']],na:function(){luik(false);zet('lucia');reeks([['R','Ragazzi! Vanmorgen waren we nog turisti.'],['S','En nu? Hooi, of een echt bed?']])}})})})}

/* ---------- een bed ---------- */
function rosaAvond(){
 if(is('bed')){reeks([['rosa','o14']]);return}
 if(!is('lucia')){reeks([['rosa','o13'],['S','Eerst eten. Dan pas slapen.']]);return}
 if(!is('ros1')){kies({doel:Z.z25[2],goed:['z25'],opties:[['z25','rosa','o7'],['z29','rosa','o5'],['z22','rosa','o5'],['z11','rosa','o5']],na:function(){zet('ros1');rosaAvond()}});return}
 if(!is('ros2')){kies({doel:'Ze vraagt hoe lang. '+Z.z26[2],goed:['z26'],opties:[['z26','rosa','o8'],['z23','rosa','o5'],['z11','rosa','o5'],['z3','rosa','o5']],na:function(){zet('ros2');rosaAvond()}});return}
 if(!is('ros3')){bouw({doel:Z.z27[2],zin:'z27',fout:['rosa','o5'],antwoord:['rosa','o9'],na:function(){zet('ros3');reeks([['R','Regali. Cadeaus, geloof ik. Alleen cadeaus.'],['S','We hebben een strudel in een tas. Dat is nog geen cadeau.']])}});return}
 if(heb('pacchetto')){pakje();return}reeks([['rosa','o9'],['S','Het moet er dus uitzien als een cadeau.']])}
function pakje(){if(!is('ros3')){rosaAvond();return}reeks([['rosa','o10'],['wacht',600],['rosa','o11'],['S','Ze ruikt eraan. Ze wordt heel stil.'],['rosa','o12']],function(){zet('weg_pacchetto','heb_chiavecamera','bed');KL.pak();for(var i=0;i<8;i++)schenk('r'+i);
 reeks([['R','Een bed! Een echt bed!'],['S','Ze schenkt ons glas helemaal vol. Van het huis.']],proost)})}
function slot2(){zet('einde');naar('albergo',1120,function(){slotkaart('Einde van hoofdstuk 2: De eerste avond','Jullie kennen nu '+bekend().length+' zinnen. Pina en Rosa hebben elk een plank voor de brug klaargelegd.','Terug naar het dorp')})}
function slotkaart(kop,tekst,kn,na){var t=$('titel');t.innerHTML='';t.hidden=false;KL.toren();rust();t.appendChild(el('h1','San Ramonte'));t.appendChild(el('div',kop,'kop'));var b=el('div');b.innerHTML=brugje();t.appendChild(b);t.appendChild(el('div',tekst));var k=el('button',kn,'knop');k.onclick=function(){t.hidden=true;if(na)na()};t.appendChild(k)}

/* ---------- uitgangen: één tik en je gaat ---------- */
var UIT={
 'h-uitstal':function(){if(!is('stal_open'))return false;loop(330,function(){naarPlein()})},
 'h-stal':function(){loop(200,function(){naar('stal',420)})},
 'h-hotel':naarHotel,'h-uithotel':function(){loop(260,function(){naarPlein(1330)})},
 'h-torendeur':function(){if(!is('toren_open'))return false;loop(600,naarToren)},'h-uittoren':function(){loop(260,function(){naarPlein(600)})},
 'h-deur':function(){if(!is('poort'))return false;loop(330,function(){naar('trat',is('permesso2')?860:1180,binnen)})},
 'h-uittrat':buiten,'h-trat':function(){tik('h-deur')},
 'h-naarpad':function(){loop(200,function(){naar('pad',1000)})},'h-terugstal':function(){loop(1080,function(){naar('stal',330)})},
 'h-school':function(){if(!is('school_los'))return false;naarSchool()},'h-uitscuola':function(){loop(260,function(){naarPlein(470)})},
 'h-uitrifugio':function(){loop(200,function(){naar('pad',620)})},
 'h-hut':function(){if(!is('hut'))return false;loop(600,naarHut)},
 'c-geit3':function(){return false}};
DOE['c-geit3:t']=function(){reeks([['R','Nuvola! Is het bedtijd?'],['geit','beee']],function(){naar('stal',420)})};

/* ---------- voorwerp gebruiken op iets ---------- */
function gebruik(d,op){if(op==='h-trat')op='h-deur';var p=W.plekken[op];if(!p){UIT[op]();return}
 loop(p.x,function(){gebruik2(d,op)},'Usa '+D[d][0]+' con '+p.n+'.')}
function gebruik2(d,op){if(is('dag3')&&gebruik3(d,op))return;
 if(d==='mappa'){reeks(op==='c-kat'?[['kat','miao'],['S','Hij gaat erop zitten. Is dat een stempel?'],['R','Dat is een kat op een kaart.']]:op==='c-gino'?[['gino','g7'],['R','Ook hier klopt de kaart niet.']]:[['R','Ook hier klopt de kaart niet.']]);return}
 if(d==='campanella'){
  if(op==='c-geit1'||op==='h-hooi'&&!is('geit_weg')){reeks([function(){KL.bel()},['wacht',700],['geit','beee'],function(){zet('geit_weg')},['S','Ze komt meteen! En kijk, er ligt van alles in het hooi.'],['R','En er is plek om te slapen.']]);return}
  if(op==='c-geit2'){belGeit();return}
  KL.bel();reeks([['R',op==='c-kat'?'De burgemeester reageert niet op belletjes.':lok.plek==='stal'?'De geit kijkt op. Maar dat was niet de bedoeling.':'Ergens ver weg antwoordt een geit.']]);return}
 if(d==='spago'){if(op==='h-uitstal'){touwOpDeur();return}if(op==='c-geit2'){touwOpGeit();return}if(op==='c-kat'){reeks([['kat','miao'],['S','Alleen touw? Hij heeft zijn waardigheid.']]);return}}
 if(d==='foto'){if(op==='c-gino'){fotoGino();return}if(op==='h-foto2'){zet('fotos');reeks([['S','Hetzelfde gezicht! De vrouw met de bloemen is de juf van onze foto.'],['R','En de helft die mist… zou Gino daarop staan?']]);return}if(op==='c-rosa'){reeks([['rosa','b1'],['S','Ze zegt het zachtjes. Ze kent de juf dus ook.']]);return}if(op==='h-school'){reeks([['S','Dezelfde deur als op de foto. Alleen zonder planken.']]);return}}
 if(d==='moka'){if(op==='h-fontein'){zet('weg_moka','heb_mokapiena');KL.water();reeks([['R','Gevuld tot het streepje. Zo hoort het, denk ik.']]);return}if(op==='c-gino'){reeks([['gino','g23'],['S','Vuota. Hij draait het potje om. Er komt niets uit.']]);return}if(op==='h-emmer'){reeks([['R','Water uit een geitenemmer. Dat proef je, denk ik.']]);return}}
 if(d==='mokapiena'&&op==='c-gino'){reeks([['gino','g24'],function(){KL.pruttel()},['wacht',1100],function(){zet('weg_mokapiena','heb_mokacalda')},['gino','g25'],['S','Het ruikt heerlijk. Maar hij wijst op zijn lege hand. Er mist iets.']]);return}
 if((d==='mokapiena'||d==='mokacalda')&&op==='h-fuoco'){reeks([['R','Pina’s vuur is voor Pina’s pannen.']]);return}
 if(d==='mokacalda'&&op==='c-rosa'){reeks([['rosa','o5'],['S','Zo uit het potje? Ze is een dame.']]);return}
 if(d==='mokacalda'&&op==='h-tazza'){zet('heb_tazzina');combineer('mokacalda','tazzina');return}
 if((d==='tazzina'||d==='tazza')&&op==='h-fontein'){reeks([['S','Een kopje water. Lekker. En weer leeg.']]);return}
 if(d==='caffe'){if(op==='c-rosa'){koffieKlaar();return}if(op==='c-gino'){reeks([['gino','g7'],['R','Hij wijst naar het hotel. Hij weet voor wie deze is.']]);return}if(op==='c-piero'){reeks([['S','Hij ruikt eraan, slaat een kruis, en geeft hem terug.']]);return}}
 if(d==='pane'){if(op==='h-tafeltje'){reeks([['S','In de zon ermee.'],function(){ZW.style.opacity=.6},['wacht',900],function(){ZW.style.opacity=0;zet('weg_pane','heb_paneduro');KL.tok()},['R','Hij is hard. Keihard. Tok, tok.'],['S','Duro come il legno.']]);return}
  if(op==='h-klokas'){reeks([['R','Ik steek het op het asje. Het zakt langzaam naar beneden.'],['S','Half zes. Nu zes uur. Nu is het brood eraf.']]);return}if(op==='h-duiven'){reeks([['S','Nee! Dit brood heeft een toekomst.']]);return}if(op==='c-gino'){reeks([['gino','g20'],['S','Dit is van vandaag. Hij bedoelt dat van gisteren.']]);return}if(op==='h-fuoco'){reeks([['R','Toast.']]);return}}
 if(d==='paneduro'){if(op==='h-klokas'){reeks([['R','Hij past precies. En hij valt er precies weer af.'],['S','Hij moet ergens mee vast.']]);return}if(op==='h-duiven'){reeks([['S','Ze tikken erop, en geven het op.']]);return}}
 if(d==='lancetta'&&op==='h-klokas'){
  if(!is('doel')){reeks([['S','Wacht. Hoe laat moet het eigenlijk worden?'],['R','Laten we dat eerst uitzoeken.']]);return}
  if(!is('wonder1')){reeks([['S',glasVol()>=VOL?'Wacht even. Beneden staan Pina en Rosa te praten, en ons glas is vol.':'Wacht even. Beneden hoor ik Pina en Rosa. Zonde dat we ze niet verstaan. Ons glas is nog niet vol.'],['R','Die klok wacht al veertig jaar. Hij kan nog wel even.']]);return}
  zet('wijzer','weg_lancetta');KL.samen();uur=4;reeks([['R','Hij zit! Hij zit echt vast!'],['S','De raderen grijpen erin. We kunnen hem draaien.']],draai);return}
 if(d==='chiavetorre'&&(op==='h-torendeur'||op==='h-toren')){torenOpen();return}
 if(op==='c-kat'){
  if(d==='hengel'){if(!is('p5')){reeks([['S','Waarom zouden we de burgemeester storen?']]);return}
   reeks([['kat','miao'],function(){zet('kat_weg','weg_hengel','heb_spagokaas','heb_chiave');KL.pak()},['R','Daar gaat hij. Statig, maar snel.'],['S','Hij heeft de kaas. Wij hebben het touw nog.'],['gino','g13']],function(){naspreken('z10',function(){rust()})});return}
  if(d==='formaggio'){reeks([['kat','miao'],['R','Hij neemt een hapje en gaat weer liggen. Hij wil de kaas, maar ook zijn plekje.']]);return}
  if(d==='calzino'){reeks([['kat','miao'],['S','Hij heeft er al vier nodig. Eén is een belediging.']]);return}}
 if(op==='c-kat2'&&d==='spagokaas'){reeks([['kat','miao'],['R','Hij volgt het touw met zijn ogen. Dat onthouden we.']]);return}
 if(op==='h-deur'&&d==='chiave'){deurAvond();return}
 if(op==='c-rosa'){if(d==='pacchetto'){pakje();return}if(d==='strudel'){reeks([['rosa','o9'],['S','Ze kijkt ernaar. Ze kijkt er lang naar.']]);return}}
 if(op==='c-gino'&&d==='formaggio'){reeks([['gino','g12']]);return}
 if(d==='chiavecamera'&&op==='h-trap'){slaapTwee();return}
 if(d==='calzino'){reeks([['S','Die sok past nergens bij. Dat is zijn hele karakter.']]);return}
 reeks([[['R','Dat werkt hier niet. Maar het was het proberen waard.'],['S','Nee. Al zou ik het wel graag zien.'],['R','Ik probeer het. … Ik doe alsof ik het niet geprobeerd heb.'],['S','Daar is het niet voor. Waar dan wel voor?']][fout2++%4]])}
/* ========== HOOFDSTUK 3 TOT EN MET 6 ==========
   hs() zegt in welk hoofdstuk het dorp is. vanaf3 legt nieuwe gesprekken over de oude heen;
   geeft een nieuw gesprek false terug, dan geldt wat er al stond. */
function vanaf3(id,f){var oud=DOE[id],a=id.split(':');DOE[id]=function(){if(is('dag3')&&f(hs())!==false)return;if(oud)oud();else reeks((W.plekken[a[0]][a[1]]||NIKS[a[1]]).slice())}}
// een vraag met vaste foute antwoorden
function vraag(doel,z,wie,goedU,foutU,anders,na,streng){kies({doel:doel||Z[z][2],goed:[z],streng:streng,opties:[goedU?[z,wie,goedU]:[z]].concat(anders.map(function(x){return [x,wie,foutU]})),na:na})}
function stem(v){return ['stem_pina','stem_rosa','stem_piero','stem_herder'].filter(is).length}
function lijnen(){return [is('stem_pina'),is('stem_piero'),is('stem_herder')].filter(Boolean).length}
// zijn alle beloftes binnen? Dan staan er wandelaars op het pad.
function gestemd(na){var n=stem();reeks([['R',n===4?'Vier lampjes! Alleen dat van Gino is nog donker.':'Er brandt een lampje op het stembord. Nog '+(4-n)+', en dan Gino.']],function(){if(n===4&&is('wonder4'))zet('zweden');(na||rust)()})}
// wat betekent dit? Zonder i-Taal, met de betekenis erbij voor als het misgaat
function begrijp(wie,uit,goed,fout,na){var t=U[uit][0];function stel(){opdracht('Wat zei '+M[wie].naam+'?',1);nu={wie:M[wie].naam,it:t,nl:''};
  mix([goed].concat(fout)).forEach(function(o){optie(o,'',function(){if(o===goed){KL.goed();na()}else{reeks([[wie,uit]],function(){stel();verteller='Nog een keer luisteren.';teken()})}})});teken()}
 reeks([[wie,uit]],stel)}

/* ---------- naar bed, en de ochtend van hoofdstuk 3 ---------- */
function slaapTwee(){reeks([['R','Kamer twee. Er ligt een chocolaatje op het kussen.'],['S','Lág een chocolaatje.'],function(){ZW.style.opacity=1},['wacht',1200],function(){zet('dag3','weg_chiavecamera');ZW.style.transition='opacity 1.6s';ZW.style.opacity=0},['wacht',1500],function(){ZW.style.transition=''},
 ['S','Geen stro. Geen geit. Wat een luxe.'],['R','De sleutel zit vast in het slot. Laten we dat ‘altijd welkom’ noemen.']],ontbijt)}
function ontbijt(){reeks([['rosa','o15']],function(){vraag('Ze vraagt iets over jullie nacht. '+Z.z30[2],'z30','rosa','o16','o5',['z9','z26','z15'],function(){zet('heb_corda','ontbijt');KL.pak();reeks([['R','Warme broodjes! En ons touw!'],['rosa','o17'],['S','La maestra. Parte domenica. Zondag gebeurt er iets met de juf.'],['R','Laten we op het plein gaan vragen.']])})})}
vanaf3('h-trap:g',function(){reeks([['S','Kamer twee is van ons. Zolang we willen, zegt Rosa.']])});

/* ---------- Kevin en de machine ---------- */
function kevin(h){
 if(h===3){if(!is('kevin')){zet('kevin');reeks([['kevin','j1'],['machine','x1'],['S','Zei die machine nou dat hij een paard is?'],['machine','x2'],['R','Domenica. Alweer zondag. En hij wees naar de school.'],['S','Die jongen verkoopt praatmachines. En dat praathok komt in de school.'],['R','Hij durft ons niet eens aan te kijken. Zie je dat?']]);return}
  reeks([['kevin','j1'],['machine','x3'],['R','Ik ben al veel dingen genoemd.']]);return}
 if(h===4){reeks([['kevin','j1'],['machine','x4'],['S','Hij eet droge crackers. Al dagen, geloof ik.']]);return}
 reeks(is('kevin_ok')?[['kevin','j12'],['S','Hij zegt het tegen iedereen. Ook tegen de fontein.']]:[['kevin','j1'],['machine','x3'],['R','Hij kijkt naar het eten op de tafels. En dan weer naar zijn schoenen.'],['S','Iemand moet hem iets aanbieden.']])}
vanaf3('c-kevin:t',kevin);
vanaf3('h-machine:t',function(){reeks([['machine',is('kevin_ok')?'x5':['x3','x4','x1'][fout2++%3]],['R',is('kevin_ok')?'Hij slaapt. Voor het eerst verstaan we hem.':'We hebben een moeilijk gesprek.']])});
vanaf3('h-machine:g',function(){zet('bordrood');reeks([['lees','b7'],['S','Er stond eerst ‘machina’, met één c. Iemand heeft er in het rood een c bij gezet.']].concat(is('heb_gesso')?[]:[['R','Diezelfde iemand als bij het bord van Pina. En kijk, er ligt een krijtje bovenop.']]))});
vanaf3('h-machine:p',function(){if(!is('heb_gesso')){krijg('gesso');reeks([['S','Een rood krijtje. Hij is vast van iemand die heel precies is.'],['R','En die hier is weggerend.']]);return}return false});

/* ---------- Don Piero ---------- */
vanaf3('c-piero:t',function(h){
 if(h===3){if(!is('piano')){reeks([['snel','piero','d4'],['S','Maestra. Autobus. Domenica. En de rest ging als een trein.']],function(){vraag('','z36','piero','e5','d1',['z12','z25','z30'],function(){zet('piano');reeks([['piero','e6'],['piero','e7'],['R','Hij praat langzaam! Je hoeft het dus alleen maar te vragen.'],['S','De school wordt een kantoor. En de juf vertrekt zondag, voorgoed.'],['R','Niet als wij eerst met haar praten.']])})});return}
  reeks([['piero','e6'],['S','Zondag al. We moeten haar vinden.']]);return}
 if(h===4){if(is('stem_piero')){reeks([['piero','e18']]);return}
  if(is('mat3')){voorlezen();return}
  zet('piero4');reeks([['piero','e8'],['piero','e9'],['S','Un bambino che legge. Een kind dat leest. Ik ken er maar één.']]);return}
 if(h===5){if(is('squola')){finale();return}if(is('klaar5')&&!is('keuze')){keuze();return}reeks([[['piero','e17'],['piero','e13']][is('echtewijzer')?0:1],['S','Er moet nog van alles gebeuren.']]);return}
 reeks([['piero','e18']])});
vanaf3('c-piero:g',function(){reeks([['S','Hij haalt weer adem tussen de zinnen. Het staat hem goed.']])});

/* ---------- Gino, hoofdstuk 3 tot en met 6 ---------- */
vanaf3('c-gino:g',function(){reeks([['S',hs()===6?'Zijn bankje staat nog steeds tegenover de school. Nu kijkt er iemand terug.':'Hij zit op zijn bankje en kijkt naar de school. Alsof er elk moment iemand naar buiten kan komen.']])});
vanaf3('c-gino:t',function(h){
 if(h===3){praatover([['La maestra?','De juf?',function(){if(is('dove')){reeks([['gino','g33']]);return}vraag('','z37','gino','g32','g7',['z36','z30','z5'],function(){zet('dove');reeks([['S','Hij wordt zo rood als Pina’s saus.'],['gino','g33'],['R','Una luce, dentro la scuola. Er is dus iemand binnen.']])})}],
   is('schroeven')&&!is('heb_cacciavite')?['Il cacciavite?','De schroevendraaier?',function(){if(is('ontkend')){reeks([['gino','g34'],['R','Hij blijft erbij. We moeten het hem laten zíén.']]);return}vraag('','z31','gino','g34','g7',['z29','z25','z22'],function(){zet('ontkend');reeks([['R','Maar in de toren ligt een briefje waarop staat dat hij hem geleend heeft.'],['S','Dan halen we dat briefje. Netjes, met bewijs.']])})}]:null,
   ['Ripetiamo?','Zullen we herhalen?',herhaal]]);return}
 if(h===4){praatover([['Il tuo voto?','Jouw stem?',function(){reeks([['gino','g53'],['S','Hij zweet weer. Het is elf graden.']])}],['Ripetiamo?','Zullen we herhalen?',herhaal]]);return}
 if(h===6){if(!is('heb_metafoto')){reeks([['gino','g52'],function(){krijg('metafoto')},['S','Een jongen met een pet. Die kijkt helemaal niet naar de camera.'],['R','Hij kijkt naar de juf. Toen al.']]);return}
  praatover([['Il caffè?','De koffie?',function(){reeks([['gino','g54'],['R','Hij heeft het uitgerekend.']])}],['Ripetiamo?','Zullen we herhalen?',herhaal]]);return}
 return false});
vanaf3('h-kist:g',function(){if(is('heb_biglietto'))reeks([['R','Nu is hij helemaal leeg.']]);else reeks([['lees','b8'],['S','Veertig jaar geleden. En nooit teruggebracht.']])});
vanaf3('h-kist:p',function(){if(is('heb_biglietto')||!is('schroeven'))return false;krijg('biglietto');reeks([['lees','b8'],['R','Wat een krul aan die G. Dat is bijna een varkensstaart.']])});

/* ---------- de school ---------- */
vanaf3('h-school:g',function(h){if(is('school_los'))reeks([['S','Eén plank minder. Het lijkt wel alsof hij een oog opendoet.']]);else reeks([['lees','b6'],['S','Binnen zag Gino licht. En de stoep is alweer geveegd.'],['R','Maar de deur zit dicht met een plank. Met vier schroeven.']],function(){zet('schroeven');rust()})});
vanaf3('h-school:p',function(){if(is('school_los'))return false;zet('schroeven');reeks([['R','Dichtgeschroefd. Met mijn nagel krijg ik ze niet los.'],['S','Cacciavite. Dat is een schroevendraaier. Ik heb het opgezocht voor we vertrokken, geen idee waarom.']])});
function naarSchool(){loop(470,function(){naar('scuola',330,function(){
 if(hs()===3&&!is('lucia1')){ontmoet();return}
 if(hs()===6&&!is('klas6')){zet('klas6');reeks([['lucia2','l21'],['S','Ze zitten er allemaal. Pina past net niet achter haar bankje.'],['R','En Kevin heeft een pen. Een echte.']]);return}rust()})})}
function ontmoet(){reeks([['lucia2','l1']],function(){vraag('Je staat ineens in haar school. '+Z.z21[2],'z21','lucia2','l2','l2',['z14','z28','z11'],function(){vraag('Ze schrok. '+Z.z34[2],'z34','','','l2',['z23','z6','z16'],function(){reeks([['S','Ze laat haar schouders zakken. Ze had een bezem vast, als een zwaard.']],function(){vraag('','z33','lucia2','l3','l1',['z37','z22','z36'],function(){zet('lucia1');lucia3()})})})})})}
function lucia3(){
 if(!is('ripeti')){reeks([['snel','lucia2','l4'],['R','Dat waren minstens dertig woorden.']],function(){vraag('','z35','lucia2','l5','l1',['z15','z41','z12'].map(function(z){return z==='z41'?'z25':z}),function(){zet('ripeti');lucia3()})});return}
 if(!is('wil')){reeks([['S','Niemand wil nog leren. Ze kijkt ons aan alsof wij ook zo weer weg zijn.']],function(){bouw({doel:'Bewijs het tegendeel. '+Z.z32[2],zin:'z32',fout:['lucia2','l27'],antwoord:['lucia2','l6'],na:function(){zet('wil');reeks([['lucia2','l7'],['R','Scrivete. Schrijven. En ze zoekt haar gesso.']],heb('gesso')?krijtje:null)}})});return}
 if(!is('krijtje')){if(heb('gesso')){krijtje();return}reeks([['lucia2','l7'],['S','Gesso is krijt. Ze heeft rode vingers.']]);return}
 if(!is('bord_schoon')){reeks([['lucia2','l9'],['S','Torno subito. Ik ben zo terug. 1987.'],['R','We hebben iets zachts nodig. En nat.']]);return}
 if(!is('geschreven')){reeks([['lucia2','l10']],function(){schrijf('z32',function(){zet('geschreven');reeks([['lucia2','l11'],['S','Ze veegt iets uit haar oog. Krijtstof, zegt ze.']],function(){if(!is('wonder3')&&glasVol()<VOL)reeks([['R','Ze wil nog iets vertellen. Dat zou ik graag helemaal verstaan.'],['S','Ons glas is nog niet vol. Gino wil vast herhalen.']]);else if(!is('wonder3'))reeks([['S','Ons glas is vol. En ze wil iets vertellen.']]);else rust()})})});return}
 return luciaPraat()}
function krijtje(){zet('krijtje');reeks([['lucia2','l8'],['S','Zij is het dus. Zij verbetert alle bordjes in het dorp.'],['R','Ze wordt net zo rood als haar krijtje.'],['lucia2','l9'],['S','Torno subito, staat er. Ik ben zo terug. Dat was in 1987.']])}
function luciaPraat(){var h=hs();leraar=['lucia2','l26','l27'];
 if(h<5){if(!is('wonder3')){reeks([['lucia2','l31'],['S','Ze wil nog iets zeggen. Ze begint eraan, en houdt weer op.']].concat(glasVol()>=VOL?[['R','Ons glas is vol. Nu kan het.']]:[]));return}
  praatover([['Ripetiamo?','Zullen we herhalen?',function(){reeks([['lucia2','l31']],function(){oefenRonde(3,function(){reeks([['lucia2','l17']])})})}],['La domenica?','Zondag?',function(){reeks([['lucia2','l32'],['R','We mogen niets zeggen. Ik bijt op mijn tong.']])}]]);return}
 if(h===5){reeks([['lucia2','l32'],['S','Haar koffer staat al bij de deur.'],['R','Niets zeggen. Niets zeggen. Het is een verrassing.']]);return}
 if(!is('heb_diploma')){if(!is('foto_hangt')){reeks([['lucia2','l21'],['S','Ze kijkt steeds naar die lege plek op de muur.']]);return}examen();return}
 lessen()}
vanaf3('c-lucia2:t',function(){if(!is('lucia1')){ontmoet();return}lucia3()});
vanaf3('h-lavagna:g',function(h){if(h===6){reeks([['S','Buongiorno! Lezione uno. Het staat er alsof het er altijd al stond.']]);return}if(is('geschreven'))reeks([['R','Vijf keer. Die van mij staat een beetje scheef.'],['S','Die van jou is de mooiste.']]);else if(is('bord_schoon'))reeks([['S','Schoon. Voor het eerst sinds 1987.']]);else reeks([['R','Torno subito. La maestra, 1987.'],['S','Ik ben zo terug. En niemand heeft het ooit durven uitvegen.']])});
// vijf keer schrijven, met steeds minder voorbeeld
function plat(t){return t.toLowerCase().normalize('NFD').replace(/[^a-z ]/g,'').replace(/ +/g,' ').trim()}
function krijtregels(n){var g=$('krijtregels');g.textContent='';for(var i=0;i<n;i++){var e=document.createElementNS('http://www.w3.org/2000/svg','text');e.setAttribute('class','sign');e.setAttribute('x',800+(i%2)*14);e.setAttribute('y',338+i*48);e.setAttribute('font-size',36);e.setAttribute('fill','#fff');e.textContent=Z.z32[0];g.appendChild(e)}}
function schrijf(z,na){var n=0,t=Z[z][0];function voorbeeld(){return t.split('').map(function(c,i){if(!/[a-zàèéìòù]/i.test(c))return c;var b=!i||t[i-1]===' ';return n===0||n===1&&i%3||n===2&&i%2||n===3&&b?c:n===4?'':'·'}).join('').trim()}
 (function keer(mis){opdracht('Schrijf op het bord, keer '+(n+1)+' van 5: '+Z[z][1]);nu=null;if(mis)verteller='Net niet. Kijk nog eens goed.';
  var v=voorbeeld(),b=el('p',v||'Nu uit jullie hoofd.');b.style.cssText='flex-basis:100%;margin:4px;font-size:24px;letter-spacing:2px;color:#ffd0c8';O.appendChild(b);
  var i=el('input');i.id='schrift';i.maxLength=60;i.autocomplete='off';i.setAttribute('autocapitalize','off');i.setAttribute('autocorrect','off');i.spellcheck=false;O.appendChild(i);
  function klaar(){if(plat(i.value)===plat(t)){i.blur();n++;krijtregels(n);KL.tik();if(n===5){leer(z,true,geholpen);beurt++;spreek(t);na()}else{beurt++;keer()}}else keer(1)}
  i.onkeydown=function(e){if(e.key==='Enter')klaar()};optie('Scrivi','Schrijf',klaar).style.flexBasis='30%';teken()})()}

/* ---------- de burgemeester ---------- */
function sindaco(h){
 if(h===3){if(!is('wonder3')){reeks([['katplein','miao'],['gino','g27'],['R','Nog niet. Eerst moeten we weten wát we vragen.']]);return}
  reeks([['katplein','miao'],['S','Hij kijkt ons aan. Waarom moet die school open?']],function(){vraag('Vertel de burgemeester wat jullie willen','z32','gino','g38','g16',['z14','z15','z5'],function(){reeks([['gino','g39'],['R','Pina, Rosa, don Piero, de herder. En ‘een ander’. Hij kijkt weer naar zijn schoenen.'],['gino','g40'],['S','Een verrassing voor Lucia. We mogen dus niets verklappen.']],slot3)})});return}
 reeks([['katplein','miao'],['S',h===6?'Hij heeft de school geopend en is toen gaan slapen. Zo hoort het.':'Cinque voti. Hij telt ze één voor één, met zijn staart.']])}
vanaf3('c-kat2:t',sindaco);vanaf3('c-kat2:g',function(){reeks([['S','De burgemeester. Zijn lintje zit recht. Zijn buik niet.']])});
function slot3(){zet('h3klaar');slotkaart('Einde van hoofdstuk 3: De juf','Lucia heeft ook een plank neergelegd. ‘Die lag nog in de klas’, zei ze. Nu nog vijf stemmen, en zij mag niets weten.','Verder met hoofdstuk 4',function(){reeks([['R','Vijf stemmen. We beginnen gewoon bij iemand die ons eten geeft.'],['S','Of bij don Piero. Die ziet er vandaag zo nadenkend uit.']])})}

/* ========== HOOFDSTUK 4: VIJF STEMMEN ========== */
/* ---------- Pina en Rosa ---------- */
vanaf3('c-pina:t',function(h){
 if(h===3){reeks([['pina','p36'],['S','La maestra. Triste. Ze eet niet meer.']]);return}
 if(h===4&&!is('stem_pina')){praatover([['Il tuo voto?','Uw stem?',function(){zet('pina4');reeks([['pina','p25'],['S','Ze stemt ja als Rosa haar ragù goed vindt. Dat kan nog leuk worden.']].concat(heb('tazza')&&!is('heb_ragu')?[['pina','p26'],['R','Ze zoekt iets kleins om het in te doen.']]:[]))}],
   is('proef')&&!is('heb_ricetta1')?['La ricetta?','Het recept?',function(){reeks([['pina','p29'],['R','We mochten niets zeggen. Ik knik. Heel klein.'],['S','Ze ziet het. Ze ziet alles.']],function(){bouw({doel:Z.z41[2],zin:'z41',fout:['pina','p13'],antwoord:['pina','p28'],na:function(){krijg('ricetta1');reeks([['S','Een half recept. Precies afgescheurd.']])}})})}]:null]);return}
 reeks([['pina',h===5?'p34':is('stem_pina')&&h>3?(fout2++%2?'p33':'p35'):'p20']])});
function ragu(){if(hs()!==4||!is('pina4')){reeks([['pina','p13'],['R','Ze begrijpt niet wat ik met dat kopje wil. Ik ook niet, eigenlijk.']]);return}
 vraag('Ze roert in de grote pan. '+Z.z39[2],'z39','pina','p27','p13',['z37','z14','z26'],function(){zet('weg_tazza','heb_ragu');KL.pak();reeks([['R','Het kopje is weer vol! Het heeft nu een tweede carrière.'],['S','Ze zei: un segreto. Een geheim. Dat proeven we dus niet.']])})}
vanaf3('c-rosa:t',function(h){
 if(h===3){reeks([['rosa','o17']]);return}
 if(h===4&&!is('stem_pina')){praatover([['Il tuo voto?','Uw stem?',function(){reeks([['rosa','o9'],['S','Over Pina wil ze het niet hebben. Over iets anders ook niet.']])}],
   ['La ricetta?','Het recept?',function(){if(is('heb_ricetta2')){reeks([['rosa','o22']]);return}if(!is('proef')){reeks([['rosa','o27']]);return}vraag('','z41','rosa','o22','o5',['z29','z35','z25'],function(){krijg('ricetta2');reeks([['R','De andere helft! Zij dacht dat Pina die gestolen had.'],['S','En Pina dacht precies hetzelfde.']])})}]]);return}
 reeks([['rosa',h===5?'o25':fout2++%2?'o26':'o28']])});
function proef(){reeks([['rosa','o18'],['wacht',700],['S','Eén lepeltje. Ze doet haar ogen dicht.'],['rosa','o19'],['R','Ze is om! Maar ze mag het niet zeggen.'],['rosa','o20']],function(){vraag('Ze vraagt wat er nog bij moet. '+Z.z40[2],'z40','rosa','o21','o5',['z41','z39','z28'],function(){zet('proef');reeks([['S','Er zit nog een bodempje in het kopje.'],['R','Oma. Ze hebben allebei een halve oma in hun recept zitten.']])})})}
function zussen(){vraag('','z42','pina','p30','p13',['z14','z40','z39'],function(){zet('weg_ricetta','zus');reeks([['S','Ze leest het nog een keer. En nog een keer.'],['R','Ze doet haar schort af.']],zussen2)})}
function zussen2(){naar('albergo',520,function(){toon('pina-hotel',true);slot=true;reeks([['wacht',700],['S','Ze heeft nog nooit aan deze kant van het plein gestaan.'],['pinahotel','p31'],['wacht',900],['rosa','o23'],['wacht',800],['R','Ik durf niet te kijken.'],['S','Ze houden elkaar vast. Ik durf wel te kijken.'],function(){zet('zussen');KL.samen()},['R','De kast! Veertig cadeaus!'],['rosa','o24'],['pinahotel','p32'],['S','Ramon. Sanne. Ze kent onze namen.'],['R','Turisti. Ragazzi. En nu dit.']],function(){zet('stem_pina','stem_rosa');toon('pina-hotel',false);KL.goed();gestemd()})})}
vanaf3('h-kast:g',function(){if(!is('zussen'))return false;reeks([['S','Hij staat wijd open. Veertig jaar verjaardagen.'],['R','Er zit een sjaal bij. En nog een sjaal. En een kaasrasp.']])});
vanaf3('h-kast:t',function(){if(!is('zussen'))return false;reeks([['S','Eindelijk alles kwijt, hè?']])});

/* ---------- Matteo ---------- */
vanaf3('c-matteo2:t',function(h){
 if(h===4){if(!is('mat1')){reeks([['matteo2','m1'],['S','Hij kan het niet, zegt hij. Hij durft niet, denk ik.']],function(){vraag('','z43','matteo2','m2','m6',['z14','z36','z26'],function(){zet('mat1');reeks([['matteo2','m3'],['R','Zijn bal ligt in de toren, naast de uil. En die slaapt tot mezzogiorno.'],['S','Dus als het mezzogiorno wordt… vliegt hij weg.']])})});return}
  if(!is('mat2')){if(heb('pallone')){balTerug();return}reeks([['matteo2','m3']]);return}
  if(!is('mat3')){lezen();return}reeks([['matteo2',is('stem_piero')?'m8':'m21']]);return}
 reeks([['matteo2',h===5?'m21':'m8']])});
function balTerug(){zet('mat2');KL.pak();reeks([['matteo2','m4'],['R','We mogen hem nog even houden. Hij heeft nu iets anders aan zijn hoofd.'],['S','Hij kijkt naar de kerkdeur. En dan naar zijn telefoon.']],lezen)}
// de zin van Matteo, het goede woord, het woord dat er bijna op lijkt (met betekenis), en wat Sanne erover zegt
var PAREN=[['m13','palla','bal','pala','schep','Twee keer een l, dan blijf je even hangen.'],['m14','sette','zeven','sete','dorst','Dat stond ook op het bord van Pina.'],['m15','nonno','opa','nono','negende','Opa, of negende. Eén n verschil.'],['m16','penna','pen','pena','verdriet','Mooi. Hij gaat al rechter staan.']];
function lezen(){vraag('Hij wil het proberen, maar hij wiebelt van de ene voet op de andere. '+Z.z45[2],'z45','matteo2','m5','m6',['z34','z9','z48'],function(){reeks([['S','Hij leest een zin en wijst een woord aan. Eén letter of twee? Dat vindt hij het moeilijkst.']],function(){paar(0)})})}
function paar(i){if(i>=PAREN.length){zet('mat3');reeks([['matteo2','m7'],['S','Hij las het. Helemaal zelf.'],['R','Nu nog hardop, voor don Piero.']]);return}
 var r=PAREN[i],zin=U[r[0]][0],gat=zin.replace(r[1],'…');function zegt(){onder(gat,M.matteo2.at[0],M.matteo2.at[1],M.matteo2.kleur);spreek(zin)}
 opdracht('Matteo leest. Welk woord hoort op de puntjes?');nu={wie:'Matteo',it:gat,nl:U[r[0]][1].replace(r[2],'…')};zegt();optie('Nog eens luisteren','',zegt).style.flexBasis='100%';
 mix([[r[1],r[2]],[r[3],r[4]]]).forEach(function(k){optie(k[0],k[1],function(){if(k[0]===r[1]){KL.goed();beurt++;reeks([['matteo2',r[0]],['S',k[0]+': '+k[1]+'. '+r[5]]],function(){paar(i+1)})}else reeks([['S',k[0]+' is '+k[1]+'. Dat zou een rare zin worden.'],['matteo2','m6']],function(){paar(i)})})});teken()}
function voorlezen(){reeks([['piero','e8'],['wacht',500],['S','Matteo komt naast ons staan. Hij heeft zijn telefoon in zijn zak gestopt.'],['matteo2','m8'],['wacht',1100],['R','Don Piero zegt niets. Hij zegt echt niets.'],['piero','e10'],['piero','e11'],['piero','e12']],function(){zet('stem_piero');KL.goed();gestemd()})}
/* de toren: de uil slaapt tot twaalf uur */
function twaalf(){opdracht('De wijzer draait nog. Hoe laat moet het worden?');doel.beurt=0;wijzerStand(uur);var z=uur===7?Z.z23:U['u'+uur];nu={wie:'De klok',it:z[0],nl:z[1]};
 optie('Ancora','Nog een uur verder',function(){uur=uur%12+1;twaalf();KL.tik();spreek(nu.it)});
 optie('Basta','Zo is het goed',function(){if(uur!==12){reeks([['R','De uil doet één oog open. En weer dicht.']],twaalf);return}
  bouw({doel:Z.z44[2],zin:'z44',fout:['gino','g16'],na:function(){reeks([function(){KL.toren()},['wacht',1500],['R','Ik voel mijn tanden!'],function(){zet('uil_weg','heb_pallone');KL.pak()},['S','De uil vliegt op, en de bal rolt zo naar ons toe.'],['R','En de wijzer zakt vanzelf terug naar zeven. Hij is er gehecht aan geraakt.']],function(){uur=7;wijzerStand(7);rust()})}})});teken()}
vanaf3('h-klokas:g',function(h){if(h===4&&is('mat1')&&!is('uil_weg')){twaalf();return}if(h===5&&!is('echtewijzer')){reeks([['R','Ons stokbrood is op. Er hangt alleen nog een touwtje.'],['S','Gino heeft de echte wijzer nog. Dat moet wel.']]);return}
 reeks([['S',is('echtewijzer')?'De echte wijzer. Hij loopt alsof er nooit iets gebeurd is.':'Zeven uur. Er zitten snavelafdrukken in onze wijzer.']])});
vanaf3('h-pallone:p',function(){if(!is('mat1')){reeks([['S','Een bal naast een slapende uil. Van wie zou die zijn?']]);return}reeks([['R','Ik kan er niet bij. En hij slaapt, met één klauw op de bal.'],['S','Tot mezzogiorno, zei Matteo. En wij staan in een klok.']])});

/* ---------- de herder aan de overkant ---------- */
function herderOver(){
 if(hs()>4){reeks([['herder2','h13']]);return}
 if(is('stem_herder')){reeks([['herder2','h12'],['R','Hij is al begonnen. Ik hoor hem zagen.']]);return}
 if(!is('her1')){reeks([['herder2','h5']],function(){vraag('','z47','herder2','h6','h5',['z41','z22','z37'],function(){vraag('','z46','herder2','h7','h5',['z39','z48','z31'],function(){zet('her1');reeks([['herder2','h8'],['S','Solo. Alleen. Hij zwaait, en hij zegt dat hij alleen is.'],['R','Hij woont in de hut waar wij heen wilden.'],['herder2','h9']],function(){vraag('Zijn stem moet naar deze kant. Dat kost even tijd. '+Z.z50[2],'z50','herder2','h13','h5',['z38','z15','z44'],function(){reeks([['S','We hebben een touw.'],['R','Ik gooi! … Het valt recht naar beneden. Er moet iets zwaars aan.']])})})})})});return}
 reeks([['herder2','h9'],['R','We moeten iets naar de overkant krijgen. Iets wat vliegt.']])}
vanaf3('c-herder2:t',herderOver);
function werp(){zet('weg_pallacorda','heb_salame','stem_herder');KL.brug();reeks([['wacht',500],['R','Hij vliegt! Kijk hem vliegen!'],['herder2','h10'],['S','Hij bindt er iets aan. Trekken maar!'],['R','Een briefje waarop ‘sì’ staat. En een salami zo lang als Matteo.'],['herder2','h11'],['S','Haar boek. In de school was één leeg plekje op de plank.'],['herder2','h12']],function(){KL.goed();gestemd()})}

/* ---------- twee wandelaars ---------- */
vanaf3('c-zweden:t',function(){reeks([['astrid','a1'],['nils','i1'],['S','Ze hebben geen idee. Ze begrijpen er helemaal niets van.'],['R','Dat ken ik. Dat waren wij.']],function(){vraag('Ze willen over de brug. '+Z.z48[2],'z48','astrid','a2','a1',['z23','z40','z14'],function(){reeks([['geit','beee'],['S','Kijk eens wie daar aankomt.']],function(){bouw({doel:Z.z49[2],zin:'z49',fout:['astrid','a1'],antwoord:['astrid','a3'],na:function(){reeks([['nils','i2'],['astrid','a4'],['R','De brug is stuk. Volg de geit. En groet de juf.'],['S','Dat is wat die herder al die tijd riep.']],slot4)}})})})})});
function slot4(){zet('h4klaar','feest');slotkaart('Einde van hoofdstuk 4: Vijf stemmen','Vier stemmen, zeven planken, en twee wandelaars achter een geit. Alleen Gino heeft nog niets gezegd.','Verder met hoofdstuk 5',begin5)}

/* ========== HOOFDSTUK 5: HET FEEST ========== */
function begin5(){naar('piazza',760,function(){zet('feest1');KL.tok();reeks([['S','Het is feest! Lampionnen, vlaggetjes, en overal stoelen.'],['piero','e13'],['R','Onze wijzer! De duiven hebben hem opgegeten.'],['S','Zonder wijzer geen zeven uur. En zonder zeven uur begint de stemming niet.'],['R','En kijk eens naar dat bankje. Waar is Gino?']])})}
vanaf3('h-klok:g',function(h){reeks(h===5&&!is('echtewijzer')?[['R','Er zit geen wijzer meer op. Alleen nog een tevreden duif.']]:is('echtewijzer')?[['S','De echte wijzer. Hij blinkt.']]:[['R','Onze broodwijzer. Elke dag een hapje korter.'],['S','Die duiven hebben een planning.']])});
vanaf3('h-duiven:g',function(h){if(h<5)return false;reeks([['R','Ze zijn rond. Ze zijn zo rond als onze wijzer was.']])});
/* Kevin */
vanaf3('c-kevin:g',function(h){if(h===5&&is('kevin_ok')){reeks([['S','Zijn koptelefoon hangt om zijn nek. Hij heeft oren. Mooie oren.']]);return}return false});
function salami(){if(hs()!==5){reeks([['R','Hij schudt zijn hoofd. Overdag durft hij niet eens te kauwen.']]);return}
 bouw({doel:Z.z51[2],zin:'z51',fout:['machine','x3'],antwoord:['kevin','j6'],na:function(){zet('weg_salame','kevin_ok','heb_microfono');KL.pak();reeks([['machine','x5'],['S','Hij heeft de stekker eruit getrokken.'],['kevin','j7'],['R','De salami is op. Helemaal. Hij had honger sinds dinsdag.'],['kevin','j8']],klaar5)}})}
/* de burgemeester op zijn podium */
vanaf3('c-kat3:t',function(){reeks([['katmachine','miao'],['S','Hij hoort op zijn podium. Maar de machine is warm, en het podium is van hout.']])});
vanaf3('c-kat5:t',function(){reeks([['katpodium','miao'],['R','Hij is er klaar voor. Hij slaapt alvast.']])});
/* Gino in de stal */
vanaf3('c-gino2:t',function(){if(!is('gino5')){reeks([['gino2','g41'],['S','Lei. Lucia. Hij is niet bang om te stemmen. Hij is bang dat ze hem hoort.']],function(){vraag('Dat heb je ook tegen Matteo gezegd. '+Z.z45[2],'z45','gino2','g42','g7',['z14','z36','z24'],function(){zet('gino5');reeks([['R','Troppo tardi. Te laat, zegt hij.'],['S','Hij had toen bloemen. En die liggen er nog.']])})});return}reeks([['gino2','g42'],['S','We hebben iets nodig wat hem aan toen herinnert.']])});
vanaf3('h-fiori:p',function(h){if(h!==5||is('heb_fiori')||!is('gino5'))return false;krijg('fiori');reeks([['S','Nu komen we ze halen. Voor degene van wie ze zijn.']])});
function bloemen(){reeks([['gino2','g43']],function(){bouw({doel:Z.z52[2],zin:'z52',fout:['gino2','g16'],antwoord:['gino2','g44'],na:function(){zet('weg_fiori','gino_ok','heb_lancettavera');KL.pak();reeks([['R','De echte wijzer. Hij had hem al die tijd in zijn jas.'],['S','Hij houdt de bloemen vast. Hij gaat ze echt geven, denk ik.']])}})})}
function echteWijzer(){zet('weg_lancettavera','echtewijzer');KL.samen();wijzerStand(6.9);reeks([['R','Klik. Die zit voor de komende honderd jaar.'],['S','Bijna zeven uur. Nog heel even.']],klaar5)}
function klaar5(){if(!is('klaar5')&&is('echtewijzer')&&is('micro')&&is('kat_podium')){zet('klaar5');reeks([['S','De wijzer, de microfoon en de burgemeester. Alles is er.'],['R','Don Piero staat op het plein te zwaaien. Met allebei zijn armen.']])}else rust()}
/* de keuze */
function keuze(){reeks([['piero','e14'],['R','De brug. De brug is klaar!'],['S','En de hut is vrij. Vannacht.'],['R','Echte bedden, uitzicht, stilte. Daar kwamen we voor.'],['S','Maar over een kwartier is de stemming. En wij zouden iets zeggen.']],function(){slot=false;O.innerHTML='';stilte();nu=null;verteller=null;doel={t:'Acht planken. De weg naar de hut is open. Wat doen jullie?'};
  optie('Andiamo al rifugio.','We gaan naar de hut.',function(){naar('pad',620,function(){reeks([['S','Hij is prachtig. Hij is helemaal heel.'],['R','Tien minuten, zei de kaart.'],['wacht',900],['S','Hoor je dat? Ze zetten de stoelen klaar.'],['R','Als wij nu gaan, wie zegt er dan iets voor Lucia?'],['S','De hut staat er morgen ook nog.']],blijf)})});
  optie('Restiamo.','We blijven.',function(){reeks([['R','Die hut wacht al de hele reis op ons. Hij kan nog wel een nacht.'],['S','Ik had gehoopt dat je dat zou zeggen.']],blijf)});teken()})}
function blijf(){bouw({doel:Z.z53[2],zin:'z53',fout:['gino','g16'],na:function(){zet('keuze');function rest(){reeks([['S','Nu nog één ding. Lucia zit in haar school met haar koffer, en ze mag niets weten.'],['R','Hoe krijg je een juf naar buiten zonder te zeggen waarom?']])}if(lok.plek==='pad')naar('piazza',760,rest);else rest()}})}
/* Lucia lokken met een spelfout */
function squola(){opdracht('Jullie hebben een rood krijtje en een leeg bordje. Wat schrijven jullie?');doel.beurt=0;nu=null;
 [['La scuola è aperta.','De school is open.'],['La squola è aperta.','De school is open. Maar dan…'],['La pizza è pronta.','De pizza is klaar.']].forEach(function(o,i){optie(o[0],o[1],function(){if(i!==1){reeks([['S',i?'Dan komt alleen Ramon.':'Mooi geschreven. Foutloos. Daar komt ze dus niet voor naar buiten.']],squola);return}
  zet('squola');reeks([['lees','b10'],['R','Met een q. Het doet een beetje pijn.'],['wacht',900],['S','De deur van de school gaat open.'],['lucia4','l18'],['R','Daar is ze. Met haar krijtje.']],finale)})});teken()}
/* de stemming */
var REDE=[['z55','e16'],['z1',null],['z3',null],['z32',null],['z54',null,1]];
function finale(){function door(){if(!is('zeven')){zet('zeven');wijzerStand(7);KL.toren();reeks([['wacht',1400],['S','Zeven uur. Echt zeven uur.'],['piero','e15'],['R','Iedereen kijkt naar ons.'],['S','Om de beurt. Zonder Hulp. We hebben alle tijd.']],rede);return}rede()}
 if(lok.plek!=='piazza')naar('piazza',560,door);else loop(560,door)}
function rede(){var i=0;while(i<REDE.length&&is('rede'+i))i++;if(i>=REDE.length){ginoSpreekt();return}var r=REDE[i],z=r[0],voor=r[1]?[['piero',r[1]]]:[];
 function goed(){zet('rede'+i);rede()}
 function stel(){var d=['Hij vraagt of het mag beginnen. ','De microfoon piept. ','Vertel eerst wie jullie zijn. ','En waarom staan jullie hier? ','En dan het belangrijkste. '][i]+Z[z][2];
  if(r[2])bouw({doel:d,zin:z,streng:1,fout:['matteo2','m6'],na:goed});else vraag(d,z,'','','',mix(['z2','z8','z14','z15','z24','z40','z48']).slice(0,3),goed,1)}
 if(voor.length)reeks(voor,stel);else stel()}
function ginoSpreekt(){if(is('gino_stem')){opening();return}toon('c-gino',true);toon('ginobenen',true);
 reeks([['piero','e17'],['wacht',900],['S','Er schraapt iemand zijn keel. Achter de fontein.'],['R','Gino. Met bloemen.'],['S','Het standbeeld gloeit. Nog één keer.'],wonderAan,['gino','g45'],['gino','g46'],['wacht',500],wonderUit,['R','Nee! Niet nu! Het licht gaat uit!'],['S','Stil. Luister.']],function(){
  begrijp('gino','g47','Ik heb de klok stilgezet. Ik was bang.',['Ik heb de klok verkocht. Ik had honger.','De klok is te laat. Ik ga naar huis.'],function(){
  begrijp('gino','g48','Het spijt me, Lucia.',['Welkom, Lucia.','Tot morgen, Lucia.'],function(){
  begrijp('gino','g49','De school is van iedereen. Ik stem ja.',['De school is te duur. Ik stem nee.','De school is dicht. Ik ga slapen.'],function(){zet('gino_stem');KL.goed();
  begrijp('gino','g50','Het is zeven uur. Wil je een koffie?',['Het is te laat. Waar is de koffie?','Het zijn zeven koffie. Wie betaalt?'],function(){
   reeks([['R','Het standbeeld is al de hele tijd uit.'],['S','En we hebben hem verstaan. Elk woord.'],['wacht',700]],opening)})})})})})}
function opening(){toon('c-gino',true);toon('ginobenen',true);reeks([['lucia4','l19'],['wacht',1100],['lucia4','l20'],['katpodium','miao'],['gino','g51'],function(){zet('heropend');KL.toren()},['S','Vijf lampjes. En licht in de school!'],['R','Lucia kijkt naar het bordje. Dan naar ons. Dan naar het krijtje in jouw hand.'],['lucia4','l18'],['S','Mi dispiace.'],['R','Ze lacht. Ze lacht echt.']],function(){zet('h5klaar','dag6');slotkaart('Einde van hoofdstuk 5: Het feest','Vijf stemmen, acht planken. Kevin legde de laatste. De school is open, en Gino en Lucia drinken koffie. Om zeven uur ’s avonds.','Verder met hoofdstuk 6',begin6)})}

/* ========== HOOFDSTUK 6: DE EERSTE SCHOOLDAG EN DE HUT ========== */
function begin6(){naar('piazza',760,function(){zet('ochtend6');reeks([['S','Goedemorgen, dorp. Hoor je dat?'],['R','De schoolbel. Er is weer een schoolbel.'],['S','En Gino zit op zijn bankje. Hij houdt iets vast.']])})}
function examen(){leraar=['lucia2','l26','l27'];reeks([['lucia2','l22'],['R','De hele klas kijkt toe. Zelfs de burgemeester is wakker.']],function(){oefenRonde(5,function(){reeks([['lucia2','l23'],function(){krijg('diploma')},['lees','b11'],['S','Een diploma. Met een pootafdruk.'],['lucia2','l24'],['R','De hut! Met z’n allen!'],['S','Kom mee. Langs de stal, en dan over ónze brug.']])})})}
/* de herder begrijpen, zonder wonder */
vanaf3('c-herder:g',function(){reeks([['S','Dezelfde baard, dezelfde staf. Maar nu lacht hij.']])});
vanaf3('c-herder:t',function(){if(is('begrepen')){andiamo();return}
 reeks([['R','Daar staat hij weer. Precies waar hij de eerste avond stond.']],function(){vraag('','z56','herder','h14','h5',['z37','z69','z31'],function(){vraag('','z57','herder','h15','h5',['z46','z39','z51'],function(){
 reeks([['S','Vraag hem eens wat hij toen riep. Die eerste avond.']],function(){
 begrijp('herder','h1b','De brug is stuk! Ga er niet over!',['De brug is mooi! Kom er gauw op!','De brug is duur! Eerst betalen!'],function(){
 begrijp('herder','h1c','Volg de geit, zij kent de weg!',['Voer de geit, zij heeft honger!','Vang de geit, zij is ontsnapt!'],function(){
 begrijp('herder','h1d','En doe de groeten aan de juf!',['En neem de bus naar de juf!','En pas op voor de juf!'],function(){zet('begrepen');
 reeks([['herder','h16'],['S','Hij zei het allemaal. De hele reis, in drie zinnen.'],['R','En wij zeiden: pizza?']],andiamo)})})})})})})})});
function andiamo(){bouw({doel:Z.z59[2],zin:'z59',fout:['herder','h5'],na:function(){loop(600,function(){reeks([function(){KL.bel()},['geit','beee'],['S','Acht planken. Gino, don Piero, Pina, Rosa, Lucia, de herder, Matteo en Kevin.'],['R','Ze kraken geen van allen.']],function(){zet('hut');naarHut()})})}})}
function naarHut(){naar('rifugio',800,function(){if(is('hut1')){rust();return}zet('hut1');reeks([['herder3','h17'],['S','Het lichtje van de eerste avond. Nu zijn wij het lichtje.'],['R','Er is soep. Er is kaas. Er is een geit binnen.']])})}
vanaf3('h-ruit:g',function(){if(is('uitzicht')){reeks([['zin','z58'],['R','Je ziet de toren. Hij loopt gelijk.']]);return}vraag('','z58','herder3','h16','h5',['z40','z57','z24'],function(){zet('uitzicht');reeks([['S','Daar beneden is het dorp. Ons dorp.'],['R','Tien minuten, zei de kaart. We hebben er een hele reis over gedaan.']])})});
function sok(){zet('weg_calzino','sok6');KL.samen();reeks([['herder3','h18'],['R','Ik zei het toch. In de stal. Het laatste hoofdstuk.'],['S','Ik zeg nooit meer iets over die sok.']])}
vanaf3('c-herder3:t',function(){if(is('finito')){reeks([['herder3','h19']]);return}if(!is('sok6')||!is('uitzicht')){reeks([['herder3','h17'],['S',is('sok6')?'Laten we eerst even uit het raam kijken.':'Hij loopt op één sok. Valt jou dat ook op?']]);return}
 reeks([['R','Hij tikt tegen zijn glas. Iedereen kijkt naar ons.']],function(){naspreken('z28',function(){reeks([['gino3','g54'],['lucia3','l20'],['pina3','p32'],['kevin3','j12'],['matteo3','m9'],['kat4','miao'],['S','We verstaan ze allemaal. Ook de kat.'],['R','Zonder wonder. Het glas is gewoon een glas. Met wijn.'],['S','Nog één zin. Voor als we weer weg moeten.']],function(){bouw({doel:Z.z60[2],zin:'z60',fout:['lucia3','l27'],na:function(){zet('finito');
  slotkaart('Fine','Jullie kennen '+bekend().length+' zinnen, een dorp, en een geit. Lucia heeft nog lessen genoeg, tot jullie echt gaan. Torniamo presto.','Blijf nog even')}})})})})});
[['c-gino3','gino3','g54'],['c-lucia3','lucia3','l28'],['c-pina3','pina3','p33'],['c-rosa3','rosa3','o28'],['c-piero3','piero3','e11'],['c-kevin3','kevin3','j11'],['c-zweden3','zweden3','a4'],['c-matteo3','matteo3','m12'],['c-kat4','kat4','miao'],['c-geit4','geit','beee']].forEach(function(r){DOE[r[0]+':t']=function(){reeks([[r[1],r[2]]])}});

/* ---------- lessen op school: voor na het verhaal, tot de vakantie ---------- */
function lessen(){leraar=['lucia2','l26','l27'];reeks([['lucia2','l25']],function(){praatover(W.lessen.map(function(l){var n=l[2].filter(function(z){return bekend().indexOf(z)>=0}).length;return [l[0],l[1]+' ('+n+' van '+l[2].length+')',function(){les(l)}]}).concat([['Ripetiamo?','Alles door elkaar herhalen',function(){oefenRonde(5,function(){reeks([['lucia2','l17']])})}]]))})}
function les(l){var nieuw=l[2].filter(function(z){return bekend().indexOf(z)<0}).slice(0,3),i=0;
 (function v(){if(i<nieuw.length){var z=nieuw[i++];reeks([['S',['Nieuw: ','Nog een: ','En deze: '][i-1]+Z[z][1]]],function(){naspreken(z,v)});return}
  var ken=mix(l[2].filter(function(z){return bekend().indexOf(z)>=0})),j=0;(function o(){if(j>=Math.min(nieuw.length?4:6,ken.length)){reeks([['lucia2','l17']]);return}oefen(ken[j++],o)})()})()}

/* ---------- glas delen en wonderen vanaf hoofdstuk 3 ---------- */
function glas3(){var h=hs();
 if(h===3&&!is('wonder3')){if(!is('geschreven')){reeks([['S','Vol. We bewaren het voor iemand die iets te vertellen heeft.']]);return}if(lok.plek!=='scuola'){reeks([['R','We bewaren het voor Lucia. In de school.']]);return}
  loop(800,function(){reeks([wonderAan,['lucia2','l13'],['lucia2','l14'],['lucia2','l15'],['lucia2','l16'],wonderUit,function(){zet('wonder3')},['lucia2','l12'],['S','Ze zou het nooit vragen. Dus dat moeten wij doen.'],['R','Bij de burgemeester. Via Gino. Natuurlijk weer via Gino.']],function(){vraag('Ze laat jullie uit. '+Z.z38[2],'z38','','','l1',['z30','z14','z39'],rust)})});return}
 if(h===4&&!is('wonder4')&&lijnen()){if(lok.plek!=='piazza'){reeks([['S','Dat bewaren we voor het plein. Kevin staat daar altijd te mompelen.']]);return}
  loop(1060,function(){reeks([wonderAan,['kevin','j2'],['kevin','j3'],['kevin','j4'],['kevin','j5'],wonderUit,function(){zet('wonder4');if(stem()===4)zet('zweden')},['kevin','j1'],['R','Hij kan het gewoon! Hij oefent stiekem.'],['S','Hij is bang om iets fout te zeggen. Daar heeft hij een hele machine voor gebouwd.']])});return}
 if(DELEN.some(kanDelen))proost();else reeks([['R','Ons glas is vol. Dat bewaren we voor een goed moment.']])}
function kanDelen(d){return !is('deel_'+d[0])&&(!d[3]||is(d[3]))&&(d[0]!=='lucia'||hs()!==5)&&(d[0]!=='matteo'&&d[0]!=='kevin'||hs()<6)}
vanaf3('h-stembord:g',function(){var n=stem()+(is('gino_stem')?1:0);reeks([['S','Vijf lampjes: Pina, Rosa, don Piero, de herder en Gino.'],['R',n===5?'Allemaal aan!':'Er branden er '+n+'.']])});

/* ---------- voorwerpen vanaf hoofdstuk 3 ---------- */
function gebruik3(d,op){var h=hs();
 if(d==='biglietto'){if(op==='c-gino'){if(!is('bewijs')){reeks([['gino','g35'],['S','Hij heeft gelijk. We moeten laten zien dat het zíjn G is.'],['R','Waar staat zijn naam nog meer?']]);return 1}
   reeks([['gino','g36'],['S','Hij haalt hem uit zijn binnenzak. Hij had hem gewoon bij zich.'],['gino','g37']],function(){zet('weg_biglietto','heb_cacciavite');KL.pak();reeks([['R','Veertig jaar lang een schroevendraaier op je hart dragen.'],['S','Hij wilde haar deur ook openmaken. Denk ik.']])});return 1}
  if(op==='h-balk'){reeks([['S','De G in de balk heeft ook zo’n krul! Maar een balk kunnen we hem niet laten zien.'],['R','Er is vast nog iets met zijn naam erop. Iets kleiners.']]);return 1}}
 if(d==='cacciavite'&&op==='h-school'&&!is('school_los')){loop(470,function(){reeks([function(){KL.tik()},['wacht',400],function(){KL.tik()},['wacht',400],function(){KL.tik();zet('school_los')},['R','Drie. Vier. En de plank is los!'],['S','Er brandt licht, binnen.']],naarSchool)});return 1}
 if(d==='gesso'){if(op==='c-lucia2'){if(is('krijtje')){reeks([['lucia2','l12']]);return 1}if(is('lucia1')&&is('wil')){krijtje();return 1}lucia3();return 1}
  if(op==='h-bord'||op==='h-stembord'){if(h===5&&is('keuze')&&!is('squola')){squola();return 1}reeks([['S','Een berichtje? Nu nog niet. Eerst moet alles klaar zijn.']]);return 1}
  if(op==='h-lavagna'){reeks([['S',is('bord_schoon')?'Rood op groen. Laat Lucia het maar zeggen.':'Het bord is vol met 1987.']]);return 1}}
 if(d==='calzino'){if(op==='h-fontein'){zet('sok_nat');KL.water();reeks([['R','Een natte sok. Mijn moeder zou trots zijn.']]);return 1}
  if(op==='h-lavagna'&&!is('bord_schoon')){if(!is('krijtje')){reeks([['S','Dat kunnen we niet zomaar uitvegen. Dat is van haar.']]);return 1}if(!is('sok_nat')){reeks([['R','Ik wrijf het krijt alleen maar rond. Nu staat er: Trn sbt.'],['S','Hij moet nat zijn.']]);return 1}
   zet('bord_schoon');KL.water();reeks([['S','Daar gaat 1987. Heel voorzichtig.'],['R','De sok! Hij is eindelijk ergens goed voor!'],['S','Was hem uit. Je weet nooit waar hij nog voor is.']],lucia3);return 1}
  if(op==='h-sok2'){sok();return 1}if(op==='c-herder3'){sok();return 1}if(op==='c-herder2'){reeks([['herder2','h5'],['S','Hij ziet niet wat we vasthouden. Hij is te ver weg.']]);return 1}}
 if(d==='tazza'&&(op==='c-pina'||op==='h-pan')){ragu();return 1}
 if(d==='ragu'){if(op==='c-rosa'){if(is('proef'))reeks([['rosa','o19']]);else proef();return 1}if(op==='c-kat3'||op==='c-kat2'){reeks([[op==='c-kat3'?'katmachine':'katplein','miao'],['S','Hij ruikt het. Hij komt half overeind. Maar een kopje loopt niet weg, dus hij ook niet.']]);return 1}if(op==='c-pina'){reeks([['pina','p29']]);return 1}}
 if(d==='ricetta1'&&op==='c-rosa'||d==='ricetta2'&&op==='c-pina'){reeks([['S','Eerst de helften bij elkaar. Dan zien ze het samen.']]);return 1}
 if(d==='ricetta'){if(op==='c-pina'){zussen();return 1}if(op==='c-rosa'){reeks([['rosa','q4'],['S','Ze durft niet te kloppen. Dan moet Pina het doen.']]);return 1}}
 if(d==='pallone'){if(op==='c-matteo2'){if(is('mat2'))reeks([['matteo2','m4']]);else balTerug();return 1}if(op==='c-herder2'){reeks([['R','Dan is hij de bal kwijt, en wij ook. Er moet iets aan vast.']]);return 1}}
 if(d==='corda'&&op==='c-herder2'){reeks([['R','Touw vliegt niet. Ik heb het net bewezen.'],['S','Er moet iets zwaars aan. Iets ronds.']]);return 1}
 if(d==='corda'&&(op==='c-kat3'||op==='c-kat2')){reeks([['S','De kaasgeur is eraf. Hij kijkt dwars door ons heen.']]);return 1}
 if(d==='pallacorda'){if(op==='c-herder2'){if(!is('her1'))herderOver();else werp();return 1}if(op==='h-ravijn'||op==='h-brug'){reeks([['S','Niet erin. Eroverheen. Naar de herder.']]);return 1}}
 if(d==='salame'){if(op==='c-kevin'){salami();return 1}if(op==='c-pina'){reeks([['pina','p13'],['S','Ze snuffelt eraan. Ze knikt. Bewaren voor vanavond, betekent dat.']]);return 1}if(op==='c-kat3'||op==='c-kat2'){reeks([['S','Dan zijn we hem in één keer kwijt. De salami én de burgemeester.']]);return 1}}
 if(d==='esca'&&op==='c-kat3'){zet('weg_esca','kat_podium');KL.samen();reeks([['katmachine','miao'],['R','Hij komt! Langzaam lopen. Niet rennen. Niet rennen!'],['S','Op zijn podium. En hij heeft het touw ook opgegeten.'],['R','Drie nachten heeft het ons geholpen. Het was een goed touw.']],klaar5);return 1}
 if(d==='microfono'&&(op==='h-stembord'||op==='c-kat5')){zet('weg_microfono','micro');KL.bel();reeks([['R','Test, test. Uno, due, trattoria.'],['S','Ergens op de berg zwaait een herder.']],klaar5);return 1}
 if(d==='fiori'){if(op==='c-gino2'){bloemen();return 1}if(op==='c-lucia2'){reeks([['S','Nee. Dat moet hij zelf doen.']]);return 1}}
 if(d==='lancettavera'&&op==='h-klokas'){echteWijzer();return 1}
 if(d==='fotointera'&&op==='h-muur'){zet('weg_fotointera','weg_cacciavite','foto_hangt');KL.tik();reeks([['R','Vier schroeven. Die van de deur, met de schroevendraaier van Gino.'],['S','De schroevendraaier laten we hier. Hij is thuis.'],['R','Het licht valt er precies op.']]);return 1}
 if(d==='foto'&&op==='h-muur'){reeks([['S','Precies de goede plek. Maar het is nog maar een halve klas.']]);return 1}
 if(d==='foto'&&(op==='c-lucia2')){reeks([['lucia2','b1'],['S','Ze wijst ze een voor een aan. En dan stopt haar vinger bij de scheur.']]);return 1}
 if(d==='foto'&&op==='c-gino'&&h===3){reeks([['S','Hij kijkt naar de scheur. Hij weet waar de rest is. Dat zie je.']]);return 1}
 if(d==='mappa'&&op==='c-zweden'){reeks([['R','Ze hebben er zelf ook al een die niet klopt.']]);return 1}
 if(d==='campanella'&&/^c-geit/.test(op)){reeks([function(){KL.bel()},['wacht',500],['geit','beee'],['S','Werkt altijd.']]);return 1}
 if(d==='diploma'){reeks([['R','Ik laat het aan iedereen zien. Ook aan jou.']]);return 1}}
// overgangen voor een apparaat dat midden in een scène opnieuw begint
function verder(){if(is('ontbijt')||!is('dag3')){if(is('zus')&&!is('zussen'))return zussen2;if(is('zussen')&&!is('stem_rosa'))return function(){zet('stem_pina','stem_rosa');rust()};if(stem()===4&&is('wonder4')&&!is('zweden'))zet('zweden');if(is('feest')&&!is('feest1'))return begin5;if(is('echtewijzer')&&is('micro')&&is('kat_podium')&&!is('klaar5'))return klaar5;if(is('squola')&&!is('heropend'))return finale;if(is('heropend')&&!is('dag6'))return function(){zet('h5klaar','dag6');begin6()};if(is('dag6')&&!is('ochtend6'))return begin6;return null}
 return function(){naar('albergo',720,ontbijt)}}
// de volgende stap, voor Hulp
function wat3(){var h=hs();
 if(h===2)return null;
 if(h===3){if(!is('kevin'))return 'kevin';if(!is('piano'))return 'piero3';if(!is('dove'))return 'maestra';
  if(!is('school_los')){if(!is('schroeven'))return 'schroeven';if(heb('cacciavite'))return 'losdraaien';if(!is('ontkend'))return 'lenen';if(!is('heb_biglietto'))return 'briefje';return is('bewijs')?'tonen':'bewijs'}
  if(!is('wil'))return 'juf';if(!is('krijtje'))return heb('gesso')?'krijtgeven':'krijt';if(!is('bord_schoon'))return is('sok_nat')?'vegen':'sok';if(!is('geschreven'))return 'schrijven';
  if(!is('wonder3'))return glasVol()>=VOL?'wonder3':'vullen';return 'sindaco3'}
 if(h===4){if(is('zweden'))return 'zweden';if(glasVol()>=VOL&&lijnen()&&!is('wonder4'))return 'wonder4';
  if(!is('stem_pina')&&(is('pina4')||!is('piero4'))){if(!is('pina4'))return 'stempina';if(heb('tazza'))return 'kopjeragu';if(!is('proef'))return 'raguros';if(heb('ricetta'))return 'receptgeven';return heb('ricetta1')&&heb('ricetta2')?'plakken':'recepten'}
  if(!is('stem_piero')){if(!is('mat1'))return 'matteo1';if(!is('uil_weg'))return 'bal';if(!is('mat2'))return 'balgeven';return is('mat3')?'voorlezen':'lezen'}
  if(!is('stem_herder'))return !is('her1')?'herder2':heb('pallacorda')?'werpen':'gooien';
  return 'vullen'}
 if(h===5){if(is('squola'))return 'stemmen';if(is('keuze'))return 'squola';if(is('klaar5'))return 'keuze';
  if(!is('echtewijzer'))return !is('gino5')?'gino5':heb('lancettavera')?'wijzer5':heb('fiori')?'bloemengeven':'bloemen';
  if(!is('kevin_ok'))return 'kevin5';if(!is('micro'))return 'micro5';return heb('esca')?'kat5b':'kat5a'}
 if(!is('foto_hangt'))return !is('heb_metafoto')?'gino6':heb('fotointera')?'muur6':'foto6';if(!is('heb_diploma'))return 'examen';if(!is('hut'))return 'pad6';if(!is('finito'))return !is('uitzicht')?'hut6':!is('sok6')?'sok6':'proost6';return 'les'}
function tik(id){if(over){over();return}if(slot||O.children.length)return;if(!WI.hidden){sluitWiel();if(tik.laatst===id){rust();return}}tik.laatst=id;
 if(gekozen){var d=gekozen;gekozen=null;gebruik(d,id);return}if(UIT[id]&&UIT[id]()!==false)return;wiel(id)}
S.querySelector('#sc-piazza').insertAdjacentHTML('beforeend','<g class="hot" id="h-stal" tabindex="0" role="button" aria-label="Terug naar de stal"><path d="M1010 905H1150L1176 929L1150 953H1010Z" transform="translate(-960 26) scale(1)" fill="#a86c42" stroke="#21132e" stroke-width="5"/><text class="sign" x="120" y="964" font-size="27" fill="#ffe9c0">La stalla</text></g>');
Array.prototype.forEach.call(S.querySelectorAll('.hot'),function(e){e.addEventListener('click',function(v){v.stopPropagation();tik(e.id)});e.addEventListener('keydown',function(v){if(v.key==='Enter'||v.key===' '){v.preventDefault();tik(e.id)}})});
$('wij').setAttribute('pointer-events','none');
S.addEventListener('click',function(e){if(over){over();return}if(slot||O.children.length)return;if(!WI.hidden){sluitWiel();rust();return}gekozen=null;var m=S.getScreenCTM();loop(Math.max(lok.plek==='pad'?600:190,Math.min(1380,(e.clientX-m.e)/m.a)),rust)});
$('panel').addEventListener('click',function(e){if(over&&!e.target.closest('button'))over()});

/* ---------- Hulp: alleen als je erom vraagt, in drie stapjes ---------- */
var hintNr=0,hintVan='';
function wat(){if(is('dag3'))return wat3();
 if(lok.plek==='pad')return is('brug')?'geitpad':'herder';
 if(!is('ochtend'))return is('geit_weg')?'slapen':'geitstal';
 if(!is('stal_open'))return !is('r2')?'roepen':!is('heb_spago')?'touw':!is('touw_geit')?'grendel':'trekken';
 if(!is('piazza'))return 'naarbuiten';
 if(!is('avond')){if(!is('g4'))return 'kennis';if(!is('doel'))return 'honger';if(glasVol()>=VOL&&!is('wonder1')&&is('albergo'))return 'wonder';
  if(heb('chiavetorre'))return 'torendeur';if(heb('lancetta')&&is('toren_open'))return is('wonder1')?'ophangen':'vullen';
  if(heb('paneduro'))return 'binden';if(heb('pane'))return 'drogen';if(heb('caffe'))return 'brengen';if(heb('mokacalda'))return 'kopje';if(heb('mokapiena'))return 'zetten';if(heb('moka'))return 'water';
  if(is('rosa_koffie')&&!is('heb_moka'))return 'koffie';
  if(!is('toren_open'))return !is('kat1')?'klok':!is('matteo')?'permesso':'permesso2';return 'wijzer'}
 if(!is('bed')){if(!is('p5'))return 'honger';if(!is('heb_chiave'))return heb('formaggio')?'touwweg':'sleutel';
  if(!is('wonder2'))return glasVol()>=VOL?'wonder':'vullen';if(moetOefenen)return 'oefen';if(!is('poort'))return 'poort';if(!is('conto'))return 'eten';if(!is('lucia'))return 'weg';return is('ros3')?'cadeau':'bed'}
 return glasVol()>=VOL&&DELEN.some(kanDelen)?'proost':'slapen3'}
function hint(){var w=wat(),h=W.hulp[w];if(hintVan!==w){hintVan=w;hintNr=0}var i=Math.min(hintNr,2);hintNr++;gekozen=null;reeks([[i%2?'R':'S',h[i]]],function(){rust();if(i<2){verteller+=' Nog een keer Hulp geeft een grotere hint.';teken()}})}

/* ---------- boekje en menu ---------- */
// per hoofdstuk: de vlag die zegt dat het uit is, en alles wat er dan gebeurd is
var HOOFD=[['h1klaar','brug stal geit_weg ochtend r1 r2 touw_deur touw_geit stal_open piazza gd1 g2 g3 g4 doel klokweet klokgezien albergo matteo rosa1 rosa_koffie kat1 toren_open toren wijzer klok avond h1klaar wonder1 heb_campanella heb_foto heb_calzino heb_spago heb_tazzina weg_tazzina heb_tazza heb_moka weg_moka heb_mokapiena weg_mokapiena heb_mokacalda weg_mokacalda heb_caffe weg_caffe heb_pane weg_pane heb_paneduro weg_paneduro heb_lancetta weg_lancetta heb_chiavetorre weg_chiavetorre'],
 ['einde','g1 g5 g6 heb_formaggio weg_formaggio weg_spago heb_hengel weg_hengel kat_weg heb_spagokaas weg_spagokaas heb_chiave weg_chiave d_z8 d_z9 p5 bordzin wonder2 poort poort0 poort1 poort2 poort3 poort4 poort5 permesso2 binnen wijn eten conto heb_strudel weg_strudel lucia ros1 ros2 ros3 heb_pacchetto weg_pacchetto heb_chiavecamera bed einde foto2 fotos school'],
 ['h3klaar','dag3 weg_chiavecamera ontbijt heb_corda kevin piano dove schroeven ontkend heb_biglietto weg_biglietto bewijs heb_cacciavite school_los lucia1 ripeti wil heb_gesso bordrood krijtje sok_nat bord_schoon geschreven wonder3 h3klaar'],
 ['h4klaar','pina4 weg_tazza heb_ragu proef heb_ricetta1 weg_ricetta1 heb_ricetta2 weg_ricetta2 heb_ricetta weg_ricetta zus zussen stem_pina stem_rosa piero4 mat1 uil_weg heb_pallone weg_pallone mat2 mat3 stem_piero her1 heb_pallacorda weg_pallacorda heb_salame stem_herder wonder4 zweden h4klaar feest'],
 ['h5klaar','feest1 gino5 heb_fiori weg_fiori gino_ok heb_lancettavera weg_lancettavera echtewijzer weg_salame kevin_ok heb_microfono weg_microfono micro weg_corda weg_ragu heb_esca weg_esca kat_podium klaar5 keuze squola zeven rede0 rede1 rede2 rede3 rede4 gino_stem heropend h5klaar dag6']];
var BL=$('blad'),PG=$('pagina');
function dicht(){BL.className='blad'}
function knop(t,f,cl){var b=el('button',t,'knop '+(cl||''));b.onclick=f;PG.appendChild(b);return b}
$('bk').onclick=function(){PG.innerHTML='';var b=bekend();PG.appendChild(el('h1','Zinnenboekje'));PG.appendChild(el('p',b.length?'Tik op een zin om hem te horen en de betekenis te zien.':'Nog leeg. Praat met iemand, dan komen jullie zinnen hier te staan.'));
 var NIV=['nog niet','gehoord','gezegd','bijna vast','vast','heel vast','voor altijd'];
 b.forEach(function(z){var e=el('button','','rij'),s=el('small','Ramon: '+NIV[(st.z.Ramon[z]||{n:0}).n]+' · Sanne: '+NIV[(st.z.Sanne[z]||{n:0}).n]);e.appendChild(el('b',Z[z][0]));e.appendChild(s);if(st.ezel[z])e.appendChild(el('small','Ezelsbruggetje: '+st.ezel[z].tekst));e.onclick=function(){s.textContent=Z[z][1];spreek(Z[z][0])};PG.appendChild(e)});
 knop('Terug naar het spel',dicht);BL.className='blad on'};
$('mn').onclick=function(){PG.innerHTML='';PG.appendChild(el('h1','Menu'));var s=el('p');s.id='syncStatus';PG.appendChild(s);toonSync();
 if(vrij())knop('Wie speelt: '+lok.wie,function(){lok.wie=lok.wie==='samen'?'Ramon':lok.wie==='Ramon'?'Sanne':'samen';bewaar();this.textContent='Wie speelt: '+lok.wie},'licht');
 knop('Geluid: '+(lok.stem?'aan':'uit'),function(){lok.stem=!lok.stem;if(!lok.stem)AU.pause();bewaar();this.textContent='Geluid: '+(lok.stem?'aan':'uit')},'licht');
 function opnieuw(tekst,vlaggen){var zeker=false;knop(tekst,function(){if(!zeker){zeker=true;this.textContent='Zeker weten? Het verhaal gaat overal terug, jullie zinnen blijven';return}var z=st.z,e=st.ezel;st=leeg();st.z=z;st.ezel=e;st.ronde=Date.now();vlaggen.forEach(function(v){st.vlag[v]=1;if(/^wonder/.test(v))for(var i=0;i<VOL;i++)st.glas['v'+v.slice(6)+i]=1});bewaar();verander();dicht();stop();if(vlaggen.length)lok.plek='piazza';beginVoor()},'licht')}
 opnieuw('Opnieuw vanaf hoofdstuk 1',[]);HOOFD.forEach(function(h,i){if(is(h[0]))opnieuw('Opnieuw vanaf hoofdstuk '+(i+2),HOOFD.slice(0,i+1).reduce(function(a,b){return a.concat(b[1].split(' '))},[]))});
 knop('Naar de Gedichten',function(){location.href='../'},'licht');knop('Terug naar het spel',dicht);BL.className='blad on'};
function stop(){run++;over=null;slot=false;gekozen=null;moetOefenen=null;uur=4;stilte();sluitWiel();O.innerHTML='';AU.pause();wonderUit();$('titel').hidden=true;toon('c-lucia',false);toon('c-matteo',false);toon('rosa-raam',false);toon('pina-hotel',false);krijtregels(0);leraar=GINO;ZW.style.opacity=0;ZW.style.transition='';$('ginolijf').removeAttribute('transform');lok.plek='pad';DK.aankomst()}

/* ---------- samen met Google Sheets (zelfde manier als Topo) ---------- */
var GOOGLE="https://script.google.com/macros/s/AKfycbximcSly2Yp2TyiIzJWdNZ2gt5QcQ5Is9rf4ITK3SHQfMaWQH6NCAUGYMw3kgJvHl36kQ/exec";
var sync={bezig:false,vuil:false,laatst:0,goed:0,fout:'',timer:null,pogingen:0};
function code(){try{return localStorage.getItem('gedichten_access_token')||''}catch(e){return ''}}
function verander(){sync.vuil=true;sync.pogingen=0;clearTimeout(sync.timer);sync.timer=setTimeout(synchroniseer,1500)}
function ophalen(){return new Promise(function(ja,nee){var n='ramonteTerug'+Date.now()+Math.floor(Math.random()*1e5),s=document.createElement('script'),af=false,t=setTimeout(function(){op();nee(new Error('Google reageert niet'))},20000);
 function op(){if(af)return;af=true;clearTimeout(t);window[n]=function(){};if(s.parentNode)s.parentNode.removeChild(s)}
 window[n]=function(d){op();if(!d||!d.success)nee(new Error((d&&d.error)||'Ongeldig antwoord'));else ja(d)};s.onerror=function(){op();nee(new Error('Geen verbinding'))};
 s.src=GOOGLE+'?action=ramonte&token='+encodeURIComponent(code())+'&callback='+n+'&_='+Date.now();document.head.appendChild(s)})}
function versturen(){var f=new FormData();f.append('action','ramonte_sync');f.append('token',code());var d=heel(st);d.zinnen={};bekend().forEach(function(z){d.zinnen[z]=Z[z][0]});f.append('data',JSON.stringify(d));return fetch(GOOGLE,{method:'POST',mode:'no-cors',body:f})}
function synchroniseer(){if(!code()){sync.fout='geen-code';toonSync();return Promise.resolve()}if(sync.bezig){return Promise.resolve()}sync.bezig=true;toonSync();
 return (sync.vuil?versturen():Promise.resolve()).then(ophalen).then(function(d){var g=heel(d.stand),oud=st,n=samen(st,g);sync.laatst=sync.goed=Date.now();sync.fout='';
  var nieuweRonde=n.ronde!==oud.ronde;st=n;sync.vuil=!gelijk(n,g);bewaar();
  if(nieuweRonde&&begonnen){stop();beginVoor()}else if(!gelijk(n,oud)){if(vrij()&&WI.hidden)ververs();else toonGlas()}})
 .catch(function(e){sync.laatst=Date.now();sync.fout=e&&e.message||'mislukt'}).then(function(){sync.bezig=false;toonSync();if(sync.vuil&&sync.pogingen<4){sync.pogingen++;clearTimeout(sync.timer);sync.timer=setTimeout(synchroniseer,2000*Math.pow(3,sync.pogingen-1))}})}
function toonSync(){var e=$('syncStatus');if(!e)return;e.textContent=sync.fout==='geen-code'?'Nog niet gekoppeld: open op dit apparaat één keer de Gedichten-app. Tot die tijd blijft jullie voortgang alleen hier.':sync.bezig?'Bezig met bijwerken…':sync.fout?'Google is nu niet bereikbaar. Jullie voortgang is hier bewaard en gaat later mee.':sync.goed?'Voortgang gedeeld met jullie andere apparaten.':''}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&Date.now()-sync.laatst>20000)synchroniseer()});
addEventListener('online',function(){synchroniseer()});
setInterval(function(){if(document.visibilityState==='visible'&&Date.now()-sync.laatst>120000)synchroniseer()},30000);

/* ---------- begin ---------- */
var begonnen=false,STARTTEKST='Italiaans leren in een bergdorp. Zes hoofdstukken, in jullie eigen tempo.';
function beginVoor(){begonnen=false;$('start').hidden=false;$('start').className='blad on';var k=$('startknoppen');k.innerHTML='';
 [['Samen','samen'],['Ramon alleen','Ramon'],['Sanne alleen','Sanne']].forEach(function(a){var b=el('button',a[0],'knop');b.onclick=function(){lok.wie=a[1];beurt=Math.floor(Math.random()*2);bewaar();begin()};k.appendChild(b)})}
function begin(){var wacht=code()&&!sync.goed&&!sync.fout;if(wacht){$('starttekst').textContent='Even kijken waar jullie gebleven waren…';$('startknoppen').innerHTML='';var t0=Date.now(),t=setInterval(function(){if(sync.goed||sync.fout||Date.now()-t0>5000){clearInterval(t);echt()}},150)}else echt()}
function echt(){$('start').hidden=true;$('starttekst').textContent=STARTTEKST;begonnen=true;
 // een apparaat dat later instapt, begint waar het verhaal is
 var p=lok.plek;if(is('piazza')){if(p==='pad'&&!is('dag3'))p='piazza'}else p=is('stal')?'stal':'pad';
 if(p==='trat'&&!is('poort')||p==='toren'&&!is('toren_open')||p==='albergo'&&!is('albergo')||p==='scuola'&&!is('lucia1')||p==='rifugio'&&!is('hut'))p='piazza';var v=verder();if(v){lok.plek='piazza';ververs();v();return}
 if(is('klok')&&!is('h1klaar')){lok.plek='piazza';slot1();return}
 naar(p,{pad:620,stal:420,trat:is('permesso2')?860:1180,albergo:720,toren:640,piazza:760,scuola:700,rifugio:800}[p],function(){
  if(p==='pad'&&!is('brug'))reeks([['R','Volgens de kaart zijn we over tien minuten bij de hut.'],['S','Dat zei je twee uur geleden ook.'],['R','Kijk, daar brandt licht, op de berg! Daar slapen we vannacht. Alleen nog even die brug over.'],['S','Er komt iemand aan. Hij zwaait.']],function(){if(heb('campanella'))brug();else herder()});
  else if(p==='trat')binnen();else if(p==='toren'&&is('wijzer')&&!is('klok'))draai();else rust()})}
$('start').style.backgroundImage='linear-gradient(rgba(20,10,40,.35),rgba(20,10,40,.72)),url(beeld/pad.webp)';ververs();maat();zetWij();rust();beginVoor();synchroniseer();
window.RAMONTE={stand:function(){return st},lok:lok,samen:samen,heel:heel,synchroniseer:synchroniseer,zet:zet,is:is,glas:glasVol,sync:sync,schenk:schenk,wat:wat,tik:tik};
})();
