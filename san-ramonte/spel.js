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
function leeg(){return {ronde:0,vlag:{},glas:{},z:{Ramon:{},Sanne:{}},ezel:{}}}
var st=leeg(),lok={plek:'pad',wie:'samen',stem:true};
function lees(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function heel(s){var n=leeg();if(!s||typeof s!=='object')return n;n.ronde=Number(s.ronde)||0;['vlag','glas','ezel'].forEach(function(k){if(s[k]&&typeof s[k]==='object')n[k]=s[k]});['Ramon','Sanne'].forEach(function(p){if(s.z&&s.z[p])n.z[p]=s.z[p]});return n}
st=heel(lees(OPSLAG));(function(l){if(l)Object.keys(lok).forEach(function(k){if(l[k]!==undefined)lok[k]=l[k]})})(lees(LOKAAL));if(!T.bg[lok.plek])lok.plek='pad';
function bewaar(){try{localStorage.setItem(OPSLAG,JSON.stringify(st));localStorage.setItem(LOKAAL,JSON.stringify(lok))}catch(e){}}
function samen(a,b){if(a.ronde!==b.ronde)return a.ronde>b.ronde?a:b;var n=leeg();n.ronde=a.ronde;
 ['vlag','glas'].forEach(function(k){[a,b].forEach(function(s){Object.keys(s[k]).forEach(function(v){n[k][v]=1})})});
 ['Ramon','Sanne'].forEach(function(p){[a,b].forEach(function(s){Object.keys(s.z[p]).forEach(function(i){var x=s.z[p][i],y=n.z[p][i];if(!y||x.t>y.t||(x.t===y.t&&x.n>y.n))n.z[p][i]=x})})});
 [a,b].forEach(function(s){Object.keys(s.ezel).forEach(function(i){var x=s.ezel[i],y=n.ezel[i];if(!y||x.t>y.t||(x.t===y.t&&x.tekst>y.tekst))n.ezel[i]=x})});return n}
function gelijk(a,b){function s(o){return o&&typeof o==='object'?'{'+Object.keys(o).sort().map(function(k){return k+':'+s(o[k])}).join()+'}':JSON.stringify(o)}return s(a)===s(b)}
function is(v){return !!st.vlag[v]}
function zet(){for(var i=0;i<arguments.length;i++)st.vlag[arguments[i]]=1;bewaar();verander();ververs()}
function heb(d){return d==='mappa'||(is('heb_'+d)&&!is('weg_'+d))}
function glasVol(){var n=Object.keys(st.glas).length-VOL*((is('wonder1')?1:0)+(is('wonder2')?1:0));return Math.max(0,Math.min(VOL,n))}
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
 goed:function(){klank([[784,0,.18,.06],[1047,.1,.3,.06]])},wonder:function(){klank([[523,0,1.6,.06],[659,.14,1.6,.06],[784,.28,1.6,.06],[1047,.42,2,.07],[1319,.56,2.2,.05]])}};

/* ---------- beeld ---------- */
S.innerHTML=T.defs+'<g id="sc-pad">'+T.fg.pad+'</g><g id="sc-stal">'+T.fg.stal+'</g><g id="sc-piazza">'+T.fg.piazza+'</g><g id="sc-trat">'+T.fg.trat+'</g>'+T.wij+'<g id="sc-voor" pointer-events="none">'+T.voor.piazza+'</g><g id="subs"></g>';
var PLEK=Object.keys(T.bg),hx=620,urls={};
PLEK.forEach(function(k){urls[k]=URL.createObjectURL(new Blob([T.bg[k]],{type:'image/svg+xml'}))});
function maat(){var H=V.clientHeight,w=Math.max(H*1.6,Math.min(V.clientWidth,H*1.92));TO.style.width=w+'px';kijk(hx)}
function kijk(x){if(TO.clientWidth>V.clientWidth+1)V.scrollLeft=x/1600*TO.clientWidth-V.clientWidth/2}
addEventListener('resize',maat);
function toon(id,aan){$(id).style.display=aan?'':'none'}
function ververs(){
 PLEK.forEach(function(k){toon('sc-'+k,k===lok.plek)});toon('sc-voor',lok.plek==='piazza');
 toon('brug-heel',!is('brug'));toon('brug-stuk',is('brug'));toon('herderg',!is('brug'));
 toon('geit-hooi',!is('geit_weg'));toon('geit-los',is('geit_weg'));toon('h-spago',!is('heb_spago'));toon('h-foto',!is('heb_foto'));
 toon('h-kaas',!is('heb_formaggio'));toon('kat-bank',!is('kat_weg'));toon('kat-los',is('kat_weg'));toon('geit-plein',is('einde'));
 toon('aureool',glasVol()>=VOL);toon('borden',is('binnen'));toon('wijn',is('wijn'));
 luik(luikOpen);toonGlas();toonTas()}
var luikOpen=false;function luik(a){luikOpen=a;toon('luik-open',a);toon('luik-dicht',!a)}
function toonGlas(){var n=glasVol();$('glasvul').style.transform='translateY('+(1-n/VOL)*42+'px)';$('glas').className=n>=VOL?'vol':'';$('glas').setAttribute('aria-label','Wijnglas van San Ramonte: '+n+' van '+VOL)}
function zetWij(dy){$('wij').setAttribute('transform','translate('+hx.toFixed(1)+' '+(965-(dy||0)).toFixed(1)+')')}

/* ---------- regel boven in het paneel ---------- */
var nu=null,doel=null,hulp=false,geholpen=false,wonder=false,verteller=null;
function markeer(ouder,t){ // tijdens i-Taal: woorden die jullie al kennen lichten op
 var ken={};bekend().forEach(function(z){Z[z][0].toLowerCase().replace(/[.,!?]/g,'').split(' ').forEach(function(w){if(w.length>2)ken[w]=1})});
 t.split(' ').forEach(function(w,i){if(i)ouder.appendChild(document.createTextNode(' '));ouder.appendChild(ken[w.toLowerCase().replace(/[.,!?:]/g,'')]?el('span',w,'ken'):document.createTextNode(w))})}
function teken(){L.textContent='';
 if(nu){var d=el('div');if(nu.denk){d.className='denk';d.appendChild(el('b',nu.wie+' denkt: '));d.appendChild(document.createTextNode(nu.it))}else{d.appendChild(el('b',nu.wie+': '));if(wonder)markeer(d,nu.it);else d.appendChild(document.createTextNode(nu.it))}
  L.appendChild(d);if(!nu.denk&&(wonder||hulp))L.appendChild(el('i',nu.nl||(wonder?'':'Hier kan zelfs Hulp niet tegenop.')))}
 if(verteller)L.appendChild(el('div',verteller));
 if(doel){var s=el('span','','doel');if(lok.wie==='samen'&&doel.beurt)s.appendChild(el('span',speler()+' is aan de beurt. ','beurt'));s.appendChild(document.createTextNode(doel.t));L.appendChild(s)}
 var q=O.querySelectorAll('small');for(var i=0;i<q.length;i++)q[i].style.display=hulp?'':'none';
 HU.textContent=hulp?'Verberg':'Hulp';HU.style.visibility=doel&&doel.streng?'hidden':'';toonTas()}
HU.onclick=function(){if(slot&&!nu)return;if(!nu&&!doel||vrij()){hint();return}hulp=!hulp;if(hulp)geholpen=true;teken()};
function vertel(t){nu=null;doel=null;verteller=t;teken()}

/* ---------- praten, denken, lopen ---------- */
var run=0,over=null,praat=null,slot=false;
function vrij(){return !slot&&!O.children.length}
function stilte(){$('subs').textContent='';if(praat)praat.setAttribute('class',(praat.getAttribute('class')||'').replace(' talk',''));praat=null}
function onder(t,x,y,kleur,cl){var ls=[''];t.split(' ').forEach(function(k){var l=ls[ls.length-1];if((l+' '+k).length>26&&l)ls.push(k);else ls[ls.length-1]=l?l+' '+k:k});
 var b=Math.min(x,1600-x)<230?(x<800?250:1350):x;y=Math.max(y,215+ls.length*42);
 ls.forEach(function(l,i){var e=document.createElementNS('http://www.w3.org/2000/svg','text');e.setAttribute('class','sub '+(cl||''));e.setAttribute('x',b);e.setAttribute('y',y-(ls.length-1-i)*42);e.setAttribute('fill',kleur);e.textContent=l;$('subs').appendChild(e)});kijk(x)}
function regel(ms,stem,na){var me=++run,klaar=false;function eind(){if(klaar||me!==run)return;klaar=true;over=null;stilte();if(na)na()}
 var t0=Date.now(),sp=stem&&spreek(stem,function(){setTimeout(eind,Math.max(450,1500-(Date.now()-t0)))});setTimeout(eind,sp?ms+6000:ms);setTimeout(function(){if(me===run&&!klaar)over=eind},250)}
function zeg(wie,it,nl,na){stilte();O.innerHTML='';doel=null;verteller=null;hulp=false;var c=M[wie];nu={wie:c?c.naam:(lok.wie==='samen'?speler():lok.wie),it:it,nl:nl};
 if(c){onder(it,c.at[0],c.at[1],c.kleur);praat=$(wie==='kat'&&is('kat_weg')?'c-kat2':wie==='geit'&&is('geit_weg')?'c-geit2':c.el);if(praat)praat.setAttribute('class',(praat.getAttribute('class')||'')+' talk')}else onder(it,hx,675,'#fff3cf');
 teken();regel(Math.max(1900,it.length*85),it,na)}
function denk(wie,t,na){var p=wie==='R'?'Ramon':'Sanne';stilte();O.innerHTML='';doel=null;verteller=null;nu={wie:p,it:t,denk:1};onder(t,hx+(wie==='R'?40:-40),675,'#e9d8ff','gedacht');teken();regel(Math.max(2200,t.length*68),null,na)}
// een reeks regels achter elkaar; tijdens een reeks kan alleen een regel worden overgeslagen
function reeks(a,na){slot=true;var i=0;(function volgende(){if(i>=a.length){slot=false;if(na)na();else rust();return}var r=a[i++];
 if(typeof r==='function'){r();volgende()}else if(r[0]==='R'||r[0]==='S')denk(r[0],r[1],volgende);else if(r[0]==='wacht'){var me=++run;setTimeout(function(){if(me===run)volgende()},r[1])}
 else if(r[0]==='lees'){stilte();O.innerHTML='';doel=null;verteller=null;nu={wie:'Er staat',it:U[r[1]][0],nl:U[r[1]][1]};teken();regel(3000,U[r[1]][0],volgende)}
 else if(r[0]==='zin')zeg(null,Z[r[1]][0],Z[r[1]][1],volgende);
 else zeg(r[0],U[r[1]][0],U[r[1]][1],volgende)})()}
function loop(x,na){var me=++run,g=$('wij'),van=hx,d=Math.abs(x-van),duur=Math.max(1,d*2.4),t0=null;over=null;stilte();O.innerHTML='';nu=null;doel=null;verteller=null;teken();if(d<5){na();return}
 slot=true;g.setAttribute('class','walk');function stap(t){if(me!==run)return;if(t0===null)t0=t;var k=Math.min(1,(t-t0)/duur);hx=van+(x-van)*k;zetWij(Math.abs(Math.sin((t-t0)/110))*5);if(TO.clientWidth>V.clientWidth+1)kijk(hx);if(k<1)requestAnimationFrame(stap);else{g.removeAttribute('class');slot=false;na()}}requestAnimationFrame(stap)}
function naar(plek,x,na){slot=true;toonTas();var me=++run;ZW.style.opacity=1;setTimeout(function(){lok.plek=plek;luikOpen=false;bewaar();$('achter').src=urls[plek];hx=x;zetWij();ververs();maat();ZW.style.opacity=0;setTimeout(function(){if(me!==run)return;slot=false;if(na)na();else rust()},350)},370)}
var TIP={pad:'Kijk rond en tik op iets.',stal:'In de stal. Tik op iets, of gebruik iets uit je rugzak.',piazza:'Op het plein van San Ramonte.',trat:'Binnen bij Pina.'};
function rust(){O.innerHTML='';over=null;slot=false;vertel(TIP[lok.plek])}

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
 var doelzin=w.map(schoon).join(' '),extra=w.length<3?mix(['grazie','dove','sono','molto']).slice(0,2):[];
 mix(w.concat(extra)).forEach(function(t){var b=el('button',schoon(t),'w');b.onclick=function(){if(heb.length>=w.length)return;b.disabled=true;heb.push(schoon(t));var s=el('button',schoon(t),'w');s.onclick=function(){heb.splice(Array.prototype.indexOf.call(rij.children,s),1);rij.removeChild(s);b.disabled=false};rij.appendChild(s);
  if(heb.length===w.length){var gh=geholpen;if(heb.join(' ')===doelzin){leer(z,true,gh);KL.goed();reeks([['zin',z]].concat(k.antwoord?[k.antwoord]:[]),function(){beurt++;k.na(z,gh)})}
   else{if(!k.mis)leer(z,false);reeks([k.fout||['gino','g16']],function(){if(k.mis)k.mis(z);else bouw(k)})}}};O.appendChild(b)});
 if(st.ezel[z]&&!k.nieuw){var e=el('p','Jullie ezelsbruggetje: '+st.ezel[z].tekst);e.style.cssText='flex-basis:100%;margin:4px;color:#8fe0c8';O.appendChild(e)}
 var h=el('small',Z[z][1]);h.style.cssText='flex-basis:100%;margin:4px';O.appendChild(h);teken()}
function luister(k){var z=k.zin,bet=mix(Object.keys(Z).filter(function(i){return i!==z})).slice(0,2);opdracht('Luister. Wat betekent dit?');spreek(Z[z][0]);
 if(!lok.stem||!window.STEMMEN){nu={wie:'Gino',it:Z[z][0],nl:''}}else optie('Nog eens luisteren','',function(){spreek(Z[z][0])}).style.flexBasis='100%';
 mix([z].concat(bet)).forEach(function(i){optie(Z[i][1],'',function(){var goed=i===z,gh=geholpen;leer(z,goed,gh);if(goed)KL.goed();reeks([['gino',goed?'g15':'g16']],function(){if(goed){beurt++;k.na(z,gh)}else luister(k)})})});teken()}
function naspreken(z,na){opdracht('Zeg hem hardop na en tik erop.');optie(Z[z][0],Z[z][1],function(){leer(z,true,geholpen);KL.goed();reeks([['zin',z]],function(){beurt++;na()})});teken()}
function ezelsbrug(z,na){opdracht('Verzin samen een ezelsbruggetje voor “'+Z[z][0]+'”');doel.beurt=0;nu=null;var i=el('input');i.id='ezel';i.maxLength=140;i.placeholder='Bijvoorbeeld: poes-zo, vraagt de kat om kaas';i.autocomplete='off';O.appendChild(i);
 optie('Bewaren','',function(){var t=i.value.trim();if(!t){i.focus();return}st.ezel[z]={tekst:t,t:Date.now()};bewaar();verander();i.blur();na()});optie('Overslaan','',function(){i.blur();na()});teken()}

/* ---------- rugzak ---------- */
var gekozen=null;
function toonTas(){TAS.innerHTML='';if(!vrij()||verteller===null)return;Object.keys(D).filter(heb).forEach(function(d){var b=el('button','',gekozen===d?'aan':'');b.innerHTML=T.item[d];b.appendChild(document.createTextNode(D[d][0]));b.setAttribute('data-ding',d);b.onclick=function(){tikDing(d)};TAS.appendChild(b)})}
function tikDing(d){if(slot)return;if(gekozen&&gekozen!==d){var a=gekozen;gekozen=null;combineer(a,d);return}
 if(gekozen===d){gekozen=null;reeks([[D[d][2],D[d][3]]].concat(d==='foto'?[['lees','b1']]:[]));return}
 gekozen=d;spreek(D[d][0]);vertel(D[d][0]+' gekozen. Tik op iets of iemand om het te gebruiken, op een ander voorwerp om te combineren, of nog eens om te bekijken.')}
function combineer(a,b){var s=[a,b].sort().join('+');if(s==='formaggio+spago'){zet('weg_formaggio','weg_spago','heb_hengel');KL.pak();reeks([['R','Kaas. Aan een touwtje. We zijn aan het vissen naar een burgemeester.']]);return}
 reeks([[beurt%2?'R':'S',s.indexOf('mappa')>=0?'De kaart lost niets op. Dat is zo’n beetje het verhaal van vandaag.':'Dat past niet bij elkaar. Ik heb het geprobeerd.']])}
function krijg(d){zet('heb_'+d);KL.pak()}

/* ---------- oefenen met Gino: houdt zinnen levend en vult het glas ---------- */
function aanDeBeurt(){var p=st.z[speler()],n=Date.now(),a=bekend().filter(function(z){return z!=='z15'||is('einde')});a=mix(a);a.sort(function(x,y){function wacht(z){var r=p[z];return r?r.t+DAGEN[r.n]*864e5-n:-864e5*50}return wacht(x)-wacht(y)});return a[0]}
function oefen(z,na){var r=st.z[speler()][z],n=r?r.n:0;
 function klaar(x,gh){for(var i=1;i<80;i++)if(!st.glas['o'+i]){if(!gh)schenk('o'+i);break}na()}
 if(n<2)kies({doel:Z[z][2],goed:[z],opties:mix(bekend().filter(function(i){return i!==z})).slice(0,3).concat(z).map(function(i){return [i,'gino',i===z?'g15':'g16']}),na:klaar});
 else if(n%2||Z[z][0].split(' ').length<2)luister({zin:z,na:klaar});else bouw({doel:Z[z][2],zin:z,antwoord:['gino','g15'],na:klaar})}
function oefenRonde(aantal,na){var i=0;(function v(){if(i++>=aantal){na();return}oefen(aanDeBeurt(),v)})()}

/* ---------- Gino ---------- */
function gino(){loop(930,function(){
 if(!is('g1')){reeks([['gino','g1']],function(){naspreken('z1',function(){zet('g1');gino2()})});return}
 if(!is('g4')){gino2();return}
 if(!is('heb_formaggio')){kaas(false);return}
 if(moetOefenen){var z=moetOefenen;reeks([['gino','g14']],function(){oefen(z,function(){moetOefenen=null;reeks([['R','Nu durf ik wel weer bij Pina te kloppen.']])})});return}
 if(is('heb_chiave')&&!is('wonder1')&&glasVol()<VOL){reeks([['gino','g14']],function vul(){if(glasVol()>=VOL){gloeit();return}oefen(aanDeBeurt(),vul)});return}
 if(is('einde')){reeks([['gino','g19'],['gino','g14']],function(){oefenRonde(3,function(){reeks([['gino','g15']])})});return}
 if(glasVol()>=VOL&&!is('wonder1')){gloeit();return}
 reeks([['gino','g14']],function(){oefenRonde(2,function(){reeks([['gino','g15']].concat(glasVol()>=VOL&&!is('wonder1')?[['S','Kijk, dat standbeeld. Gloeit dat nou?']]:[]))})})})}
function gino2(){
 if(!is('g2')){reeks([['gino','g2']],function(){kies({doel:Z.z2[2],goed:['z2'],opties:[['z2','gino','g3'],['z1','gino','g6'],['z6','gino','g7']],na:function(){zet('g2');reeks([['S','Hij wijst naar ons, en dan in de verte. Hij wil weten waar we vandaan komen!']],gino2)}})});return}
 if(!is('g3')){reeks([['gino','g2']],function(){kies({doel:Z.z3[2],goed:['z3'],opties:[['z3','gino','g4'],['z2','gino','g16'],['z6','gino','g7'],['z1','gino','g6']],na:function(){zet('g3');reeks([['R','Ik denk dat hij vroeg of we lopend zijn gekomen.']],gino2)}})});return}
 if(!is('g4')){kies({doel:Z.z4[2],goed:['z4'],opties:[['z4','gino','g5'],['z3','gino','g4'],['z2','gino','g16'],['z6','gino','g7']],na:function(){zet('g4');reeks([['S','Hij zei iets over mooi. En daarna werd hij stil.'],['R','Die kaas ziet er trouwens goed uit.']])}})}}
function kaas(gepakt){
 if(!is('g5')){reeks((gepakt?[['gino','g8'],['S','Vragen dus. Netjes.']]:[['R','Hij kijkt naar de kaas. En naar ons. En naar de kaas.']]).concat([['gino','g9']]),function(){bouw({doel:Z.z5[2],zin:'z5',nieuw:1,antwoord:['gino','g10'],na:function(){zet('g5');ezelsbrug('z5',function(){kaas2()})}})});return}
 kaas2()}
function kaas2(){
 if(!is('g6')){kies({doel:Z.z6[2],goed:['z6'],opties:[['z6','gino','g11'],['z2','gino','g16'],['z4','gino','g16'],['z3','gino','g4']],na:function(){zet('g6');kaas2()}});return}
 naspreken('z7',function(){krijg('formaggio');reeks([['gino','g12'],['R','Een hele kaas! Ik blijf hier wonen.']])})}
function gloeit(){reeks([['S','Het standbeeld gloeit! En ons glas is vol.'],['R','Tik erop. Wat kan er misgaan?']])}

/* ---------- i-Taal: het wonder van San Ramonte ---------- */
function wonderAan(){wonder=true;B.classList.add('wonder');KL.wonder()}
function wonderUit(){wonder=false;B.classList.remove('wonder')}
$('glas').onclick=function(){if(!vrij())return;var n=glasVol();gekozen=null;
 if(n<VOL){vertel('Het glas van San Ramonte: '+n+' van de '+VOL+'. Elke zin die jullie zelf goed zeggen, schenkt bij. Met Hulp niet.');return}
 if(!is('wonder1')){if(lok.plek!=='piazza'){reeks([['S','Hier is niemand om te verstaan. We bewaren het voor op het plein.']]);return}
  if(!is('heb_formaggio')){reeks([['R','Eerst even verder met Gino praten.']]);return}
  loop(930,function(){reeks([wonderAan,['gino','w1'],['gino','w2'],['gino','w3'],function(){wonderUit()},['gino','w4'],['gino','g17'],function(){zet('wonder1')},['R','Veertig jaar. Voor één kop koffie.'],['S','Wat zei hij nou als laatste? Dat moeten we onthouden.']])});return}
 if(lok.plek==='trat'&&is('conto')&&!is('wonder2')){reeks([['S','Pina praat in de keuken. Zullen we luisteren?'],wonderAan,['pina','k1'],['pina','k2'],function(){wonderUit();zet('wonder2')},['R','Haar broer? Gino is haar broer!']]);return}
 if(is('wonder2')||is('einde')){reeks([['R','Het glas is weer vol. Dat bewaren we voor het volgende hoofdstuk.']]);return}
 reeks([['S','We bewaren het wonder nog even. Misschien valt er binnen bij Pina iets te horen.']])};

/* ---------- de deur van Pina ---------- */
var moetOefenen=null,fouten={};
function deur(){loop(330,function(){
 if(is('poort')){naar('trat',860,binnen);return}
 function open(){luik(true)}
 if(!is('g1')){reeks([open,['pinaluik','p1'],function(){luik(false)},['R','Dicht. Laten we eerst met die man op het bankje praten.']]);return}
 if(!is('p5')){reeks([open,['pinaluik','p1']],klop);return}
 if(!is('heb_chiave')){reeks([open,['pinaluik','p5'],function(){luik(false)},['R','De sleutel. Onder… iemand.'],['S','Iemand met een lintje, denk ik.']]);return}
 if(!is('wonder1')){reeks([open,['pinaluik','p19'],function(){luik(false)},['S','Gino. Ze zei iets over Gino.']]);return}
 if(lok.wie!=='samen'){doel=null;nu=null;verteller='Dit gesprek doen jullie samen. Is '+(lok.wie==='Ramon'?'Sanne':'Ramon')+' er ook?';O.innerHTML='';optie('Ja, we zijn er allebei','',function(){lok.wie='samen';beurt=0;bewaar();poort()});optie('Nee, nog niet','',rust);teken();return}
 if(moetOefenen){reeks([['S','Eerst oefenen met Gino. Dan pas weer kloppen.']]);return}
 poort()})}
function klop(){var nodig=['z8','z9'].filter(function(z){return !is('d_'+z)});
 if(!nodig.length){reeks([['pinaluik','p5'],function(){zet('p5');luik(false)},['R','De sleutel. Onder… iemand.'],['S','Wie is hier de burgemeester?']]);return}
 kies({doel:nodig.length===2?'Vertel wat er met jullie is: honger, en koud':nodig[0]==='z8'?'Ze gelooft dat jullie het koud hebben. En jullie lege maag?':'Ze weet van de honger. En die rillingen?',goed:nodig,opties:[['z8','pinaluik','p2'],['z9','pinaluik','p3'],['z15','pinaluik','p4'],['z1','pinaluik','p6']],na:function(z){zet('d_'+z);klop()}})}
var POORT=[[null,'z1'],['p7','z10'],['p8','z3'],['p9','z8'],[null,'z5','bouw'],['p10','z11','bouw']];
function poort(){moetOefenen=null;fouten={Ramon:0,Sanne:0};luik(true);
 if(Object.keys(POORT).every(function(i){return !is('poort'+i)}))reeks([['S','Nu of nooit. Om de beurt, en zonder Hulp.']],beurtPoort);else beurtPoort()}
function beurtPoort(){var i=0;while(i<POORT.length&&is('poort'+i))i++;
 if(i>=POORT.length){zet('poort');reeks([['pinaluik','p12'],['R','Ze zei entrate. Dat klinkt als binnen!']],function(){naar('trat',860,binnen)});return}
 var b=POORT[i],z=b[1],voor=b[0]?[['pinaluik',b[0]]]:[];if(moetOefenen){return}
 function goed(){schenk('p'+i);zet('poort'+i);if(z==='z10')zet('weg_chiave');beurtPoort()}
 function mis(){var p=speler();leer(z,false);if(++fouten[p]>1){moetOefenen=z;reeks([['pinaluik','p11'],function(){luik(false)},[p==='Ramon'?'R':'S','Ik wist het even niet meer. Gino wil vast met ons oefenen.']])}else reeks(voor,function(){vraag('Nog één kans. ')})}
 function vraag(extra){var d=(extra||'')+(z==='z1'&&!extra?'Het luikje is open. Ze wacht. ':z==='z5'&&!extra?'Ze houdt een lepel saus voor jullie neus. ':'')+(z==='z10'?'Ze houdt haar hand op':z==='z3'||z==='z8'||z==='z11'?'Geef antwoord':Z[z][2]);
  if(b[2])bouw({doel:z==='z11'?(extra||'')+'De deur staat op een kier. '+Z.z11[2]:d,zin:z,streng:1,fout:['pinaluik','p13'],na:goed,mis:mis});
  else kies({doel:d,goed:[z],streng:1,opties:mix(['z1','z2','z3','z4','z6','z7','z8','z9','z10'].filter(function(x){return x!==z&&!(z==='z8'&&x==='z9')})).slice(0,3).concat(z).map(function(x){return x===z?[x]:[x,'pinaluik','p13']}),na:goed,mis:mis})}
 if(voor.length)reeks(voor,function(){vraag()});else vraag()}

/* ---------- binnen ---------- */
function binnen(){if(is('einde')){reeks([['pina','p20']]);return}
 if(!is('binnen')){reeks([['pina','p17'],function(){zet('binnen')},['S','Gnocchi. En een haard. Ik hou van dit dorp.']],tafel);return}tafel()}
function tafel(){
 if(!is('wijn')){kies({doel:Z.z12[2],goed:['z12'],opties:[['z12','pina','p14'],['z13','pina','p20'],['z11','pina','p13'],['z14','pina','p13']],na:function(){zet('wijn');tafel()}});return}
 if(!is('eten')){reeks([['R','Dit is het beste dat ik ooit gegeten heb. Zelfs zonder de honger.']],function(){kies({doel:Z.z13[2],goed:['z13'],opties:[['z13','pina','p15'],['z9','pina','p3'],['z14','pina','p20'],['z2','pina','p13']],na:function(){zet('eten');tafel()}})});return}
 if(!is('conto')){bouw({doel:Z.z14[2],zin:'z14',fout:['pina','p13'],antwoord:['pina','p16'],na:function(){zet('conto');reeks([['S','Domani. Dat woord kennen we van Gino.']].concat(glasVol()>=VOL&&!is('wonder2')?[['R','Het glas is weer vol. En Pina praat in zichzelf in de keuken…']]:[]),function(){vertel('Het is laat. Ga naar buiten als jullie klaar zijn.')})}});return}
 reeks([['pina','p20']])}
function buiten(){loop(1330,function(){if(is('conto')&&!is('einde')){einde();return}if(!is('einde')){reeks([['S','We hebben nog niet eens afgerekend.']],tafel);return}naar('piazza',340)})}
function einde(){naar('piazza',340,function(){toon('c-lucia',true);slot=true;
 reeks([['wacht',900],['S','Daar. Bij dat donkere gebouw.'],['wacht',1200],['R','Ze raakt de deur aan. Alsof ze er iemand achter verwacht.'],function(){$('ginolijf').setAttribute('transform','translate(0 -16)')},['S','En kijk, Gino staat op.'],['wacht',900],function(){$('ginolijf').removeAttribute('transform');toon('c-lucia',false)},['R','En hij gaat weer zitten.'],function(){luik(true)},['pinaluik','p18']],function(){naspreken('z15',function(){luik(false);zet('einde');slotkaart()})})})}
function slotkaart(){var t=$('titel');t.innerHTML='';t.hidden=false;KL.toren();rust();t.appendChild(el('h1','San Ramonte'));t.appendChild(el('div','Einde van hoofdstuk 1: De eerste avond'));var n=bekend().length;t.appendChild(el('div','Jullie kennen nu '+n+' zinnen. Kom morgen terug: Gino vraagt ze dan nog eens.'));var k=el('button','Terug naar het dorp','knop');k.onclick=function(){t.hidden=true};t.appendChild(k)}

/* ---------- bergpad ---------- */
function herder(){loop(840,function(){reeks([['herder','h1']],hopeloos)})}
function hopeloos(){
 var over3=[['Sì.',[['herder','h2']]],['Pizza?',[['wacht',1200],['R','Hij kijkt heel lang naar de lucht.']]],['Gracias!',[['herder','h3']]]];
 (function vraag(t){slot=false;over=null;O.innerHTML='';doel={t:t};
  over3.forEach(function(x){optie(x[0],'',function(){over3.splice(over3.indexOf(x),1);O.innerHTML='';doel=null;slot=true;nu={wie:speler(),it:x[0],nl:x[0]};onder(x[0],hx,675,'#fff3cf');teken();
   regel(1300,null,function(){reeks(x[1],function(){if(over3.length<2)brug();else{nu=null;vraag('Hij wacht nog steeds. Wat zeg je?')}})})})});teken()})('Wat zeg je?')}
function brug(){reeks([['herder','h4'],function(){krijg('campanella')},['S','Hij geeft ons een belletje. En nu loopt hij weg.'],function(){zet('brug');KL.brug();B.classList.add('schud');setTimeout(function(){B.classList.remove('schud')},1100)},['wacht',1300],['R','Dat was de brug.'],['S','Volgens mij zei hij dat het een mooie brug was.'],['R','Die geit kijkt ons aan alsof ze iets weet.']])}

/* ---------- aantikken ---------- */
var DOE={
 'c-herder':herder,
 'c-geit':function(){if(!is('brug')){reeks([['S','Een geit. Die is vast van die man.']]);return}loop(1330,function(){reeks([['geit','beee'],['R','Ze loopt weg. Erachteraan dan maar?']],function(){naar('stal',420,function(){if(is('stal'))rust();else{zet('stal');reeks([['S','Een stal. Het is hier tenminste warm.'],['R','Ze gaat precies voor het hooi staan.']])}})})})},
 'h-ravijn':function(){reeks([['R',is('brug')?'Terug kan niet meer.':'Diep. Heel diep.']])},
 'h-wijzer':function(){reeks([['S','San Ramonte. Staat dat op onze kaart?'],['R','Op onze kaart staat Salzburg.']])},
 'c-geit1':function(){loop(1000,function(){reeks([['geit','beee'],['S','Ze wijkt geen centimeter. Ze kijkt steeds naar onze rugzak.']])})},
 'c-geit2':function(){reeks([['geit','beee'],['R','Ze heet Nuvola. Dat staat op haar halsband. Wolk.']])},
 'h-hooi':function(){if(!is('geit_weg'))DOE['c-geit1']();else reeks([['S','Hooi. Hier slapen we straks dus in.']])},
 'h-emmer':function(){reeks([['R','Een emmer. Met water. Hoop ik.']])},
 'h-poster':function(){loop(500,function(){reeks([['lees','b2'],['S','Scuola, dat is school. Van 1987. Niemand heeft hem ooit weggehaald.']])})},
 'h-spago':function(){if(!is('geit_weg')){DOE['c-geit1']();return}loop(1150,function(){krijg('spago');reeks([['R','Lo spago. Touw. Altijd handig.']])})},
 'h-foto':function(){if(!is('geit_weg')){DOE['c-geit1']();return}loop(1250,function(){krijg('foto');reeks([['R','Een oude klassenfoto. De helft is eraf gescheurd.'],['lees','b1'],['S','Maestra. Dat riep die herder ook!']])})},
 'h-uitstal':function(){loop(300,function(){naar('piazza',760,function(){if(is('piazza'))rust();else{zet('piazza');reeks([['S','Oh. Wat mooi.'],['R','En het ruikt naar eten.']])}})})},
 'c-gino':gino,
 'h-kaas':function(){loop(930,function(){if(!is('g4')){reeks([['gino','g8'],['S','Misschien eerst even kennismaken.']],gino);return}kaas(true)})},
 'c-kat':function(){loop(1040,function(){reeks([['kat','miao']].concat(is('p5')?[['R','Hij ligt ergens op. Ik zie iets glimmen.'],['S','Optillen lukt niet. Hij wordt gewoon zwaarder.']]:[['S','Een kat met een lintje. Hij kijkt alsof hij hier de baas is.']]))})},
 'c-kat2':function(){reeks([['kat','miao'],['S','Hij heeft zijn kaas. Hij is tevreden met zijn beleid.']])},
 'c-geit3':function(){loop(1250,function(){reeks([['R','Nuvola! Is het bedtijd?']],function(){naar('stal',420)})})},
 'h-deur':deur,'h-trat':deur,
 'h-bord':function(){loop(480,function(){nu=null;if(!st.z[speler()].z11)reeks([['R','Per due. Voor twee? Dit lijkt me een handige zin.']],function(){naspreken('z11',function(){reeks([['S','Un tavolo per due. Die hebben we zo nodig.']])})});else reeks([['zin','z11']])})},
 'h-school':function(){loop(560,function(){reeks([['S','Alles is dichtgetimmerd. Maar iemand heeft de stoep geveegd.']])})},
 'h-toren':function(){KL.toren();reeks([['R','De klok loopt twintig minuten achter. Het dorp ook.']])},
 'h-berg':function(){reeks([['S','Kijk, een hut met licht. Daar wil ik heen.'],['R','Dat hoofdstuk moet nog komen.']])},
 'h-hotel':function(){loop(1300,function(){reeks([['lees','b3'],['R','Het briefje is helemaal vergeeld.']])})},
 'h-beeld':function(){loop(720,function(){if(glasVol()>=VOL&&!is('wonder1')){$('glas').onclick();return}reeks([['lees','s1'],['R','Hij staat scheef. Dat zal de eerste fles geweest zijn.']])})},
 'c-pina':function(){if(!is('einde')&&!is('conto'))tafel();else reeks([['pina','p20']])},
 'h-fuoco':function(){reeks([['S','Mijn tenen doen het weer.']])},
 'h-vino':function(){reeks([['R','Acht flessen. Wij zijn met z’n tweeën. Het past precies.']])},
 'h-menu':function(){reeks([['S','Gnocchi, polenta, strudel, en dan nog eens gnocchi.']])},
 'h-uittrat':buiten};
// voorwerp gebruiken op iets
function gebruik(d,op){
 if(d==='campanella'&&(op==='c-geit1'||op==='h-hooi')){loop(900,function(){KL.bel();reeks([['wacht',700],['geit','beee'],function(){zet('geit_weg')},['S','Ze komt meteen! En kijk wat er in het hooi ligt.']])});return}
 if(d==='campanella'){KL.bel();reeks([['R',op==='c-kat'?'De burgemeester reageert niet op belletjes.':'Ergens ver weg antwoordt een geit.']]);return}
 if(op==='c-kat'){
  if(d==='hengel'){if(!is('p5')){reeks([['S','Waarom zouden we de burgemeester storen?']]);return}
   loop(1000,function(){reeks([['kat','miao'],function(){zet('kat_weg','weg_hengel','heb_chiave');KL.pak()},['R','Daar gaat hij. Statig, maar snel.'],['gino','g13']],function(){naspreken('z10',function(){reeks(glasVol()>=VOL&&!is('wonder1')?[['S','Kijk dat standbeeld eens. Het gloeit!']]:[['S','Nu naar Pina. Of eerst nog even naar Gino?']])})})});return}
  if(d==='formaggio'){reeks([['kat','miao'],['R','Hij neemt een hapje en gaat weer liggen. Hij wil de kaas, maar ook zijn plekje.']]);return}
  if(d==='spago'){reeks([['kat','miao'],['S','Alleen touw? Hij heeft zijn waardigheid.']]);return}}
 if((op==='h-deur'||op==='h-trat')&&d==='chiave'){deur();return}
 if(op==='c-gino'&&d==='foto'){loop(930,function(){reeks([['wacht',600],['S','Hij kijkt er heel lang naar. En dan naar dat donkere gebouw.']])});return}
 if(op==='c-gino'&&d==='formaggio'){reeks([['gino','g12']]);return}
 if(d==='mappa'){reeks([['R','Ook hier klopt de kaart niet.']]);return}
 reeks([[beurt%2?'R':'S','Dat werkt hier niet. Maar het was het proberen waard.']])}
function tik(id){if(over){over();return}if(slot)return;if(gekozen){var d=gekozen;gekozen=null;gebruik(d,id);return}DOE[id]()}
Object.keys(DOE).forEach(function(id){var e=$(id);if(!e)return;e.addEventListener('click',function(v){v.stopPropagation();tik(id)});e.addEventListener('keydown',function(v){if(v.key==='Enter'||v.key===' '){v.preventDefault();tik(id)}})});
$('wij').setAttribute('pointer-events','none');
S.addEventListener('click',function(e){if(over){over();return}if(slot)return;gekozen=null;var m=S.getScreenCTM();loop(Math.max(lok.plek==='pad'?600:190,Math.min(1380,(e.clientX-m.e)/m.a)),rust)});
L.addEventListener('click',function(){if(over)over()});

/* ---------- hints: wat is de volgende stap ---------- */
var hintNr=0,hintVan='';
function hint(){var h;
 if(lok.plek==='pad')h=is('brug')?['Terug kan niet. Wie weet hier de weg?','Tik op de geit.']:['Die man wil ons iets vertellen.','Tik op de herder.'];
 else if(lok.plek==='stal')h=!is('geit_weg')?['Ze kijkt steeds naar onze rugzak.','Zou ze naar dat belletje luisteren? Tik op la campanella, en dan op de geit.']:!is('heb_spago')?['Er ligt iets in het hooi.','Pak het touw.']:['Buiten hoor ik een fontein.','Ga door de deur naar het dorp.'];
 else if(lok.plek==='trat')h=is('conto')?['Het is laat.','Ga door de deur naar buiten.']:['Pina wacht tot jullie iets zeggen.','Tik op Pina.'];
 else if(!is('g4'))h=['Die man op het bankje lijkt aardig.','Praat met Gino.'];
 else if(!is('heb_formaggio'))h=['Die kaas ruikt goed.','Tik op de kaas naast Gino.'];
 else if(!is('p5'))h=['Er brandt licht bij de trattoria.','Klop op de deur van Pina.'];
 else if(!is('heb_chiave'))h=heb('hengel')?['Die kat houdt van kaas.','Tik op de kaashengel, en dan op de kat.']:!is('heb_spago')?['We hebben iets nodig om de kaas aan vast te maken.','In de stal lag touw. Loop links over het plein terug.']:['Hij wil de kaas, maar ook zijn plekje. Hij moet erachteraan kunnen lopen.','Combineer il formaggio met lo spago.'];
 else if(!is('wonder1'))h=glasVol()>=VOL?['Het standbeeld gloeit.','Tik op het wijnglas.']:['Ons glas is nog niet vol.','Praat met Gino. Elke goede zin schenkt bij.'];
 else if(moetOefenen)h=['Pina wil dat we iets beter kennen.','Oefen eerst met Gino.'];
 else if(!is('poort'))h=['We hebben alles wat Pina wil.','Klop aan bij Pina. Tik op het menubord als jullie die zin nog niet kennen.'];
 else if(!is('einde'))h=['Het eten wordt koud.','Ga de trattoria binnen.'];
 else h=['Het is stil in het dorp.','Praat met Gino om jullie zinnen warm te houden.'];
 if(hintVan!==h[0]){hintVan=h[0];hintNr=0}var t=h[Math.min(hintNr,1)];hintNr++;gekozen=null;
 reeks([[hintNr%2?'S':'R',t]])}

/* ---------- boekje en menu ---------- */
var BL=$('blad'),PG=$('pagina');
function dicht(){BL.className='blad'}
function knop(t,f,cl){var b=el('button',t,'knop '+(cl||''));b.onclick=f;PG.appendChild(b);return b}
$('bk').onclick=function(){PG.innerHTML='';var b=bekend();PG.appendChild(el('h1','Zinnenboekje'));PG.appendChild(el('p',b.length?'Tik op een zin om hem te horen en de betekenis te zien.':'Nog leeg. Praat met iemand, dan komen jullie zinnen hier te staan.'));
 var NIV=['nog niet','gehoord','gezegd','bijna vast','vast','heel vast','voor altijd'];
 b.forEach(function(z){var e=el('button','','rij'),s=el('small','Ramon: '+NIV[(st.z.Ramon[z]||{n:0}).n]+' · Sanne: '+NIV[(st.z.Sanne[z]||{n:0}).n]);e.appendChild(el('b',Z[z][0]));e.appendChild(s);if(st.ezel[z])e.appendChild(el('small','Ezelsbruggetje: '+st.ezel[z].tekst));e.onclick=function(){s.textContent=Z[z][1];if(vrij()||!slot)spreek(Z[z][0])};PG.appendChild(e)});
 knop('Terug naar het spel',dicht);BL.className='blad on'};
$('mn').onclick=function(){PG.innerHTML='';PG.appendChild(el('h1','Menu'));var s=el('p');s.id='syncStatus';PG.appendChild(s);toonSync();
 if(vrij())knop('Wie speelt: '+lok.wie,function(){lok.wie=lok.wie==='samen'?'Ramon':lok.wie==='Ramon'?'Sanne':'samen';bewaar();this.textContent='Wie speelt: '+lok.wie},'licht');
 knop('Geluid: '+(lok.stem?'aan':'uit'),function(){lok.stem=!lok.stem;if(!lok.stem)AU.pause();bewaar();this.textContent='Geluid: '+(lok.stem?'aan':'uit')},'licht');
 var zeker=false;knop('Hoofdstuk opnieuw beginnen',function(){if(!zeker){zeker=true;this.textContent='Zeker weten? Het verhaal begint overal opnieuw, jullie zinnen blijven';return}var z=st.z,e=st.ezel;st=leeg();st.z=z;st.ezel=e;st.ronde=Date.now();bewaar();verander();dicht();stop();beginVoor()},'licht');
 knop('Naar de Gedichten',function(){location.href='../'},'licht');knop('Terug naar het spel',dicht);BL.className='blad on'};
function stop(){run++;over=null;slot=false;gekozen=null;moetOefenen=null;stilte();AU.pause();wonderUit();$('titel').hidden=true;toon('c-lucia',false);$('ginolijf').removeAttribute('transform');lok.plek='pad';$('wij').removeAttribute('class')}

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
  if(nieuweRonde&&begonnen){stop();beginVoor()}else if(!gelijk(n,oud)){if(vrij())ververs();else toonGlas()}})
 .catch(function(e){sync.laatst=Date.now();sync.fout=e&&e.message||'mislukt'}).then(function(){sync.bezig=false;toonSync();if(sync.vuil&&sync.pogingen<4){sync.pogingen++;clearTimeout(sync.timer);sync.timer=setTimeout(synchroniseer,2000*Math.pow(3,sync.pogingen-1))}})}
function toonSync(){var e=$('syncStatus');if(!e)return;e.textContent=sync.fout==='geen-code'?'Nog niet gekoppeld: open op dit apparaat één keer de Gedichten-app. Tot die tijd blijft jullie voortgang alleen hier.':sync.bezig?'Bezig met bijwerken…':sync.fout?'Google is nu niet bereikbaar. Jullie voortgang is hier bewaard en gaat later mee.':sync.goed?'Voortgang gedeeld met jullie andere apparaten.':''}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&Date.now()-sync.laatst>20000)synchroniseer()});
addEventListener('online',function(){synchroniseer()});
setInterval(function(){if(document.visibilityState==='visible'&&Date.now()-sync.laatst>120000)synchroniseer()},30000);

/* ---------- begin ---------- */
var begonnen=false;
function beginVoor(){begonnen=false;$('start').hidden=false;$('start').className='blad on';var k=$('startknoppen');k.innerHTML='';
 [['Samen','samen'],['Ramon alleen','Ramon'],['Sanne alleen','Sanne']].forEach(function(a){var b=el('button',a[0],'knop');b.onclick=function(){lok.wie=a[1];beurt=Math.floor(Math.random()*2);bewaar();begin()};k.appendChild(b)})}
function begin(){var wacht=code()&&!sync.goed&&!sync.fout;if(wacht){$('starttekst').textContent='Even kijken waar jullie gebleven waren…';$('startknoppen').innerHTML='';var t0=Date.now(),t=setInterval(function(){if(sync.goed||sync.fout||Date.now()-t0>5000){clearInterval(t);echt()}},150)}else echt()}
function echt(){$('start').hidden=true;$('starttekst').textContent='Italiaans leren in een bergdorp. Hoofdstuk 1: De eerste avond.';begonnen=true;
 // een apparaat dat later instapt, begint waar het verhaal is
 var p=lok.plek;if(p==='pad'&&is('stal'))p=is('piazza')?'piazza':'stal';if(p==='trat'&&!is('poort'))p='piazza';if(!Object.keys(st.vlag).length)p='pad';
 naar(p,p==='pad'?620:p==='stal'?420:p==='trat'?860:760,function(){if(p==='pad'&&!is('brug')){reeks([['R','Volgens de kaart zijn we er over tien minuten.'],['S','Dat zei je twee uur geleden ook.'],['R','Er komt iemand aan.']],function(){if(heb('campanella'))brug();else herder()})}else if(p==='trat'&&!is('conto'))binnen();else rust()})}
// de stal blijft bereikbaar vanaf het plein
S.querySelector('#sc-piazza').insertAdjacentHTML('beforeend','<g class="hot" id="h-stal" tabindex="0" role="button" aria-label="Terug naar de stal"><path d="M1010 905H1150L1176 929L1150 953H1010Z" transform="translate(-960 26) scale(1)" fill="#a86c42" stroke="#21132e" stroke-width="5"/><text class="sign" x="120" y="964" font-size="27" fill="#ffe9c0">La stalla</text></g>');
DOE['h-stal']=function(){loop(200,function(){naar('stal',420)})};$('h-stal').addEventListener('click',function(v){v.stopPropagation();tik('h-stal')});
$('start').style.backgroundImage='linear-gradient(rgba(20,10,40,.35),rgba(20,10,40,.72)),url('+urls.pad+')';$('achter').src=urls[lok.plek];ververs();maat();zetWij();rust();beginVoor();synchroniseer();
window.RAMONTE={stand:function(){return st},lok:lok,samen:samen,heel:heel,synchroniseer:synchroniseer,zet:zet,is:is,glas:glasVol,sync:sync};
})();
