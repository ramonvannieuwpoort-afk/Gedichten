// Rooktest voor San Ramonte: speelt alle zes hoofdstukken door op een iPad, laat een telefoon instappen en begint opnieuw.
// Start eerst: node tests/topo/server.js (vanuit de repo), daarna: node tests/san-ramonte/rooktest.js [map voor foto's]
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');const B='http://localhost:8098/Gedichten/san-ramonte/';
let fouten=0;const check=(ok,w)=>{console.log((ok?'OK   ':'FOUT ')+w);if(!ok)fouten++};
async function app(br,vp,snel=true){const ctx=await br.newContext({viewport:vp,hasTouch:true});
 await ctx.route('https://script.google.com/**',async r=>{const q=r.request();const u='http://localhost:8098/exec'+(q.url().includes('?')?'?'+q.url().split('?')[1]:'');const x=await fetch(u,{method:q.method(),headers:q.method()=='POST'?{'content-type':q.headers()['content-type']}:{},body:q.method()=='POST'?q.postDataBuffer():undefined});await r.fulfill({status:200,body:await x.text(),headers:{'content-type':'application/javascript'}})});
 await ctx.route('**/fonts.g*/**',r=>r.abort());
 const p=await ctx.newPage();p.fouten=[];p.on('pageerror',e=>{p.fouten.push(e.message);console.log('PAGINAFOUT',e.message)});
 await p.addInitScript(s=>{localStorage.setItem('gedichten_access_token','geheim');if(s){const o=window.setTimeout;window.setTimeout=(f,t,...a)=>o(f,t>=280&&t<20000?Math.max(5,t/40):t,...a);const r=window.requestAnimationFrame;let k=0;window.requestAnimationFrame=f=>r(t=>f(t*12))}},snel);
 await p.goto(B);return p}
const txt=p=>p.evaluate(()=>document.getElementById('line').textContent);
const plek=p=>p.evaluate(()=>RAMONTE.lok.plek);
// tik door tot er iets te kiezen valt ('opts'), of tot het stil is ('vrij')
async function door(p,wat){for(let i=0;i<900;i++){const s=await p.evaluate(()=>{const v=document.querySelector('#line .verder');if(v){document.getElementById('line').click();return 'tik'}return document.getElementById('opts').children.length?'opts':document.getElementById('rugzak').className.includes('stil')?'bezig':'vrij'});
  if(s===wat||(!wat&&(s==='opts'||s==='vrij')))return s;if(wat&&(s==='opts'||s==='vrij')){await p.waitForTimeout(60);const t=await p.evaluate(()=>document.getElementById('opts').children.length?'opts':document.getElementById('rugzak').className.includes('stil')||document.querySelector('#line .verder')?'bezig':'vrij');if(t===s)throw Error('verwachtte '+wat+', kreeg '+s+': '+await txt(p)+' | '+await p.evaluate(()=>document.getElementById('opts').innerText))}
  await p.waitForTimeout(12)}throw Error('blijft hangen: '+await txt(p))}
const klik=(p,id)=>p.evaluate(i=>document.getElementById(i).dispatchEvent(new MouseEvent('click',{bubbles:true})),id);
// uitgang of iets zonder menu
async function ga(p,id,wat){await door(p,'vrij');await klik(p,id);await p.waitForTimeout(40);await door(p,wat)}
// menu: g = Guarda, p = Prendi, t = Parla
async function doe(p,id,v,wat){await door(p,'vrij');await klik(p,id);const ok=await p.evaluate(v=>{const b=document.querySelector('#wiel:not([hidden]) [data-doe='+v+']');if(b)b.click();return !!b},v);if(!ok)throw Error('geen menu bij '+id);await p.waitForTimeout(40);await door(p,wat)}
async function pak(p,d){await door(p,'vrij');const ok=await p.evaluate(d=>{if(!document.getElementById('tas').classList.contains('open'))document.getElementById('rugzak').click();const b=document.querySelector('[data-ding="'+d+'"]');if(b)b.click();return !!b},d);if(!ok)throw Error(d+' zit niet in de rugzak')}
async function gebruik(p,d,op,wat){await pak(p,d);await klik(p,op);await p.waitForTimeout(40);await door(p,wat)}
async function combi(p,a,b){await pak(p,a);await p.evaluate(d=>document.querySelector('[data-ding="'+d+'"]').click(),b);await p.waitForTimeout(40);await door(p,'vrij')}
const heeft=(p,d)=>p.evaluate(d=>RAMONTE.is('heb_'+d)&&!RAMONTE.is('weg_'+d),d);
async function kiestekst(p,t,wat){await door(p,'opts');const ok=await p.evaluate(t=>{const b=[...document.querySelectorAll('#opts button')].find(b=>b.firstChild.textContent===t);const z=!!b&&b.offsetHeight>0;if(z)b.click();return z},t);if(!ok)throw Error('geen keuze '+t+': '+await p.evaluate(()=>document.getElementById('opts').innerText));await p.waitForTimeout(40);await door(p,wat)}
global.window={};require('../../san-ramonte/verhaal.js');
// geef het juiste antwoord op wat er gevraagd wordt
async function a(p,z,wat){await door(p,'opts');const [it,nl]=window.VERHAAL.zinnen[z];const m=await p.evaluate(([it,nl])=>{const o=document.getElementById('opts');
  if(document.getElementById('bouw')){for(const w of it.replace(/[.,!?]/g,'').toLowerCase().split(' ')){const b=[...o.querySelectorAll(':scope>button.w')].find(b=>!b.disabled&&b.textContent===w&&b.offsetHeight>0);if(!b)return 'mist '+w;b.click()}return 'bouw'}
  const b=[...o.querySelectorAll('button')].find(b=>b.firstChild.textContent===it||b.firstChild.textContent===nl);if(b&&!b.offsetHeight)return 'onzichtbaar';if(!b)return 'niet gevonden: '+[...o.querySelectorAll('button')].map(b=>b.textContent).join('|');b.click();return 'kies'},[it,nl]);
 if(!/^(bouw|kies)$/.test(m))throw Error(z+' '+m+' bij '+await txt(p));await p.waitForTimeout(40);await door(p,wat)}
(async()=>{const b=await chromium.launch();const p=await app(b,{width:1024,height:768});const map=process.argv[2],s=(n,q=p)=>map?q.screenshot({path:map+'/r-'+n+'.png'}):null;
const is=v=>p.evaluate(v=>RAMONTE.is(v),v),glas=()=>p.evaluate(()=>RAMONTE.glas()),wat=()=>p.evaluate(()=>RAMONTE.wat());
const stap=async(w)=>{const h=await wat();check(h===w,'hulp weet de volgende stap: '+w+(h===w?'':' (zei '+h+')'))};
// ---- hoofdstuk 1
await p.waitForTimeout(300);await p.click('#startknoppen button:first-child');await p.waitForFunction(()=>document.querySelector('#line .verder'));
const r1=await txt(p);await p.waitForTimeout(1200);check(r1===await txt(p),'tekst wacht op een tik');await s('tik');
await kiestekst(p,'Pizza?','opts');await kiestekst(p,'Sì.','vrij');check(await is('brug')&&await heeft(p,'campanella'),'brug stuk, belletje gekregen');await stap('geitpad');
await doe(p,'c-geit','t','vrij');check(await plek(p)=='stal','in de stal');
const doek=()=>p.evaluate(()=>{const f=[];document.querySelectorAll('#schilderij [id^=v-]').forEach(e=>{const b=document.getElementById(e.id.slice(2));if(b&&b.style.display!==e.style.display)f.push(e.id)});return{f:f.join(),pop:document.querySelectorAll('#schilderij .pop').length,wij:document.querySelectorAll('#schilderij .wij').length}});
const schilder=async w=>{const d=await doek();check(!d.f&&d.pop>0&&d.wij===2,'schilderij klopt met het spel: '+w+(d.f?' ('+d.f+')':''))};await schilder('stal');await stap('geitstal');await s('nacht');
await doe(p,'h-hooi','p','vrij');check(!await is('ochtend'),'hooi pas vrij zonder geit');
await pak(p,'campanella');await s('rugzak');await klik(p,'c-geit1');await p.waitForTimeout(40);await door(p,'vrij');check(await is('geit_weg'),'belletje lokt geit');await stap('slapen');
await doe(p,'h-foto','p','vrij');await doe(p,'h-sok','p','vrij');
await doe(p,'h-hooi','p','opts');await a(p,'z15','vrij');check(await is('ochtend'),'nacht geslapen');await stap('roepen');await s('ochtend');
await doe(p,'h-uitstal','p','vrij');check(await plek(p)=='stal','deur op slot');
await doe(p,'h-uitstal','t','opts');await a(p,'z16','opts');await a(p,'z17','vrij');await stap('touw');
await doe(p,'h-emmer','g','vrij');await doe(p,'h-hooi','p','opts');await a(p,'z18','vrij');check(await heeft(p,'spago'),'touw onder het hooi');await stap('grendel');
await gebruik(p,'spago','c-geit2','vrij');check(!await is('touw_geit'),'touw eerst aan de deur');await gebruik(p,'spago','h-uitstal','vrij');await gebruik(p,'spago','c-geit2','vrij');await stap('trekken');await s('touw');
await gebruik(p,'campanella','c-geit2','vrij');check(await is('stal_open')&&await heeft(p,'spago'),'geit trekt de deur open, touw blijft');await stap('naarbuiten');
await ga(p,'h-uitstal','vrij');check(await plek(p)=='piazza'&&!await is('avond'),'plein bij dag');await s('dag');await stap('kennis');
await doe(p,'c-kat','t','vrij');check(!await is('kat1'),'kat pas met vertaler');
await doe(p,'c-gino','t','opts');await a(p,'z16','opts');
await p.evaluate(()=>[...document.querySelectorAll('#opts button')].find(b=>b.textContent.startsWith('Che buono')).click());await p.waitForTimeout(40);await door(p,'opts');check(/Oeps/.test(await txt(p)),'fout antwoord: nog eens');
await a(p,'z2','opts');await a(p,'z3','opts');await a(p,'z4','vrij');await stap('honger');
await klik(p,'h-deur');await s('wiel');await p.evaluate(()=>document.querySelector('[data-doe=g]').click());await p.waitForTimeout(40);await door(p,'vrij');
await doe(p,'h-deur','t','opts');await a(p,'z22','vrij');check(await is('doel'),'doel: zeven uur');await doe(p,'h-klok','g','vrij');await doe(p,'h-bord','g','vrij');await doe(p,'h-school','g','vrij');await stap('klok');
await doe(p,'c-gino','t','opts');await kiestekst(p,"L'orologio?",'vrij');await doe(p,'c-piero','t','vrij');
await doe(p,'c-kat','t','vrij');check(await is('kat1')&&!await heeft(p,'chiavetorre'),'permesso gevraagd, nog niet begrepen');await stap('permesso');
await doe(p,'h-tazza','p','vrij');
await ga(p,'h-hotel','vrij');check(await is('matteo')&&await plek(p)=='albergo','Matteo zegt permesso');await s('hotel');
await doe(p,'c-rosa','t','opts');await a(p,'z16','opts');await kiestekst(p,'Il pane?','opts');await a(p,'z29','vrij');check(await is('rosa_koffie'),'Rosa wil koffie');
await ga(p,'h-uithotel','vrij');check(await glas()==8,'glas vol in hoofdstuk 1');await stap('wonder');await p.click('#glas');
await p.waitForFunction(()=>{if(document.body.classList.contains('wonder')&&/strudel/.test(document.getElementById('line').textContent))return true;const v=document.querySelector('#line .verder');if(v)document.getElementById('line').click()});await p.waitForTimeout(400);await s('wonder');await door(p,'vrij');check(await is('wonder1')&&await glas()==0,'roddel verstaan, glas leeg');await stap('koffie');await doe(p,'c-gino','t','opts');await kiestekst(p,'Il bar?','opts');await a(p,'z19','vrij');await stap('water');
await gebruik(p,'moka','h-fontein','vrij');await stap('zetten');await gebruik(p,'mokapiena','c-gino','vrij');await stap('kopje');await combi(p,'mokacalda','campanella');check(await heeft(p,'mokacalda'),'foute combinatie kost niets');
await combi(p,'mokacalda','tazzina');check(await heeft(p,'caffe'),'koffie in kopje');await stap('brengen');await ga(p,'h-hotel','vrij');await gebruik(p,'caffe','c-rosa','opts');await a(p,'z20','opts');await a(p,'z7','vrij');check(await heeft(p,'pane')&&await heeft(p,'tazza'),'brood gekregen, leeg kopje blijft');
await ga(p,'h-uithotel','vrij');await stap('drogen');await gebruik(p,'pane','h-tafeltje','vrij');await combi(p,'paneduro','spago');check(await heeft(p,'lancetta')&&await heeft(p,'spago'),'broodwijzer, touw blijft');
await doe(p,'c-kat','t','opts');await a(p,'z21','vrij');check(await heeft(p,'chiavetorre'),'Permesso? geeft de torensleutel');
await gebruik(p,'chiavetorre','h-torendeur','opts');await a(p,'z24','vrij');check(await plek(p)=='toren'&&!await heeft(p,'chiavetorre'),'sleutel breekt, toren open');await s('toren');
await stap('ophangen');await gebruik(p,'lancetta','h-klokas','opts');await kiestekst(p,'Basta','opts');check(!await is('klok'),'vier uur is niet goed');for(let i=0;i<3;i++)await kiestekst(p,'Ancora','opts');await s('wijzer');await kiestekst(p,'Basta','opts');await a(p,'z23');
await p.waitForFunction(()=>{const v=document.querySelector('#line .verder');if(v)document.getElementById('line').click();return !document.getElementById('titel').hidden});check(await is('avond')&&await is('h1klaar'),'einde hoofdstuk 1');await p.waitForTimeout(700);await s('einde1');await p.click('#titel button');
// ---- hoofdstuk 2
await s('avond');await stap('honger');await doe(p,'c-gino','t','opts');await a(p,'z1','vrij');
await doe(p,'h-deur','t','opts');await a(p,'z8','opts');await a(p,'z9','vrij');check(await is('p5'),'sleutel ligt onder de burgemeester');await stap('sleutel');
await doe(p,'h-kaas','p','opts');await a(p,'z5','opts');await p.fill('#ezel','Poes-zo, vraagt de kat');await kiestekst(p,'Bewaren','opts');await a(p,'z6','opts');await a(p,'z7','vrij');check(await heeft(p,'formaggio'),'kaas gekregen');await stap('touwweg');
await gebruik(p,'formaggio','c-kat','vrij');check(!await is('kat_weg'),'alleen kaas werkt niet');await combi(p,'formaggio','spago');await gebruik(p,'hengel','c-kat','opts');await a(p,'z10','vrij');check(await heeft(p,'chiave')&&await heeft(p,'spagokaas'),'sleutel gevist, touw blijft');
await doe(p,'h-bord','g','opts');await a(p,'z11','vrij');
for(let i=0;await glas()<8&&i<6;i++){await doe(p,'c-gino','t','opts');await kiestekst(p,'Ripetiamo?');await oefen(p)}
await stap('wonder');await doe(p,'h-deur','t','vrij');check(!await is('poort'),'eerst Gino');await p.click('#glas');await p.waitForTimeout(60);await door(p,'vrij');check(await is('wonder2'),'Gino vertelt');await stap('poort');
await doe(p,'h-deur','t','opts');const fout=()=>p.evaluate(()=>{[...document.querySelectorAll('#opts button')].filter(b=>!/^Buonasera/.test(b.textContent))[0].click()});
await fout();await p.waitForTimeout(40);await door(p,'opts');check(/Nog één kans/.test(await txt(p)),'één fout mag');await fout();await p.waitForTimeout(40);await door(p,'vrij');await stap('oefen');
await doe(p,'c-gino','t');for(let i=0;i<4&&await wat()==='oefen';i++)await a(p,'z1');await door(p,'vrij');
await doe(p,'h-deur','t','opts');for(const z of['z1','z10','z3','z8','z5','z11'])await a(p,z,'opts');check(await is('poort'),'deur open');await a(p,'z21','opts');await s('binnen');check(await is('permesso2'),'permesso bij binnenkomst');
await a(p,'z12','vrij');await s('tafel');await doe(p,'h-foto2','g','vrij');await gebruik(p,'foto','h-foto2','vrij');await doe(p,'c-pina','t','opts');await a(p,'z13','opts');await a(p,'z14','vrij');check(await heeft(p,'strudel'),'strudel voor Rosa');await stap('weg');
await ga(p,'h-uittrat','opts');await a(p,'z15','vrij');await stap('bed');
await ga(p,'h-hotel','vrij');await doe(p,'c-rosa','t','opts');await a(p,'z25','opts');await a(p,'z26','opts');await a(p,'z27','vrij');await stap('cadeau');await gebruik(p,'strudel','c-rosa','vrij');check(!await is('bed'),'losse strudel wordt geweigerd');
await combi(p,'strudel','spagokaas');await s('pakje');await gebruik(p,'pacchetto','c-rosa','opts');check(await is('bed')&&await glas()==8,'bed en vol glas');await s('proost');
await kiestekst(p,'Rosa','opts');await p.evaluate(()=>document.querySelector('#opts button').click());await p.waitForFunction(()=>{const v=document.querySelector('#line .verder');if(v)document.getElementById('line').click();return !document.getElementById('titel').hidden});await p.waitForTimeout(700);await s('einde2');check(await is('einde')&&await is('deel_rosa'),'geheim van Rosa, einde hoofdstuk 2');
await p.click('#titel button');await pak(p,'mappa');await p.evaluate(()=>document.querySelector('[data-ding=mappa]').click());await p.waitForTimeout(200);await s('kaart');check(/4 van de 8/.test(await p.innerText('#pagina')),'vier planken');await p.click('#pagina .knop');
await p.click('#terug');await s('terug');await p.click('#pagina .knop');await p.click('#hulp');await door(p,'vrij');
await p.evaluate(()=>RAMONTE.synchroniseer());await p.waitForTimeout(1500);
// ---- tweede apparaat stapt in
const q=await app(b,{width:390,height:844});await q.waitForTimeout(300);await q.click('#startknoppen button:nth-child(3)');await q.waitForTimeout(900);await door(q,'vrij');check(await q.evaluate(()=>RAMONTE.is('einde')&&RAMONTE.lok.plek=='piazza'),'telefoon gaat verder waar de iPad was');
await pak(q,'foto');await s('tel',q);await klik(q,'c-gino');await q.waitForTimeout(60);await door(q,'vrij');await klik(q,'c-piero');await s('telwiel',q);
check(JSON.stringify(await q.evaluate(()=>RAMONTE.stand().ezel)).includes('Poes-zo'),'ezelsbruggetje op telefoon');
const st=await p.evaluate(()=>{const x=RAMONTE.stand();return [JSON.stringify(x).length,Object.keys(x.vlag).length,Object.keys(x.glas).length]});console.log('stand na hoofdstuk 2: tekens, vlaggen, glas',st.join(' '));
// ---- hoofdstuk 3
const vul=async()=>{for(let i=0;await glas()<8&&i<9;i++){await doe(p,'c-gino','t','opts');await kiestekst(p,'Ripetiamo?');await oefen(p)}};
const titel=async n=>{await p.waitForFunction(()=>{const v=document.querySelector('#line .verder');if(v)document.getElementById('line').click();return !document.getElementById('titel').hidden});await p.waitForTimeout(700);await s('einde'+n);check((await p.innerText('#titel')).includes('hoofdstuk '+n),'einde hoofdstuk '+n);await p.click('#titel button');await p.waitForTimeout(60);await door(p,'vrij')};
const weet=async(nl)=>{await door(p,'opts');const ok=await p.evaluate(t=>{const b=[...document.querySelectorAll('#opts button')].find(b=>b.textContent===t);if(b)b.click();return !!b},nl);if(!ok)throw Error('geen '+nl);await p.waitForTimeout(40);await door(p)};
await stap('slapen3');await ga(p,'h-hotel','vrij');await gebruik(p,'chiavecamera','h-trap','opts');check(await is('dag3'),'geslapen bij Rosa');await a(p,'z30','vrij');check(await heeft(p,'corda'),'touw terug');await stap('kevin');
await ga(p,'h-uithotel','vrij');await s('dag3');await doe(p,'c-kevin','t','vrij');await stap('piero3');await doe(p,'c-piero','t','opts');await a(p,'z36','vrij');await stap('maestra');
await doe(p,'c-gino','t','opts');await kiestekst(p,'La maestra?','opts');await a(p,'z37','vrij');await stap('schroeven');await doe(p,'h-school','p','vrij');await stap('lenen');
await doe(p,'c-gino','t','opts');await kiestekst(p,'Il cacciavite?','opts');await a(p,'z31','vrij');await stap('briefje');await ga(p,'h-torendeur','vrij');await doe(p,'h-kist','p','vrij');await stap('bewijs');await ga(p,'h-uittoren','vrij');
await gebruik(p,'biglietto','c-gino','vrij');check(!await heeft(p,'cacciavite'),'eerst bewijs');await combi(p,'biglietto','foto');await stap('tonen');await gebruik(p,'biglietto','c-gino','vrij');await stap('losdraaien');
await gebruik(p,'cacciavite','h-school','opts');check(await plek(p)=='scuola','in de school');await s('school');for(const z of['z21','z34','z33','z35'])await a(p,z,'opts');await a(p,'z32','vrij');await stap('krijt');
await ga(p,'h-uitscuola','vrij');await doe(p,'h-machine','g','vrij');await doe(p,'h-machine','p','vrij');await stap('krijtgeven');await ga(p,'h-school','vrij');await gebruik(p,'gesso','c-lucia2','vrij');await stap('sok');await gebruik(p,'calzino','h-lavagna','vrij');check(!await is('bord_schoon'),'droge sok veegt niet');
await ga(p,'h-uitscuola','vrij');await gebruik(p,'calzino','h-fontein','vrij');await ga(p,'h-school','vrij');await gebruik(p,'calzino','h-lavagna','opts');
await p.fill('#schrift','Volgiamo imparare');await kiestekst(p,'Scrivi','opts');check(/keer 1 van 5/.test(await txt(p)),'schrijffout: nog eens');
for(let i=0;i<5;i++){await p.fill('#schrift','vogliamo imparare');if(i==2)await s('schrijven');await p.evaluate(()=>[...document.querySelectorAll('#opts button')].pop().click());await p.waitForTimeout(40)}await door(p,'vrij');check(await is('geschreven'),'vijf keer geschreven');
if(await glas()<8){await stap('vullen');await ga(p,'h-uitscuola','vrij');await vul();await ga(p,'h-school','vrij')}await stap('wonder3');await p.click('#glas');await p.waitForTimeout(60);await door(p,'opts');await a(p,'z38','vrij');check(await is('wonder3'),'Lucia vertelt');
await ga(p,'h-uitscuola','vrij');await stap('sindaco3');await doe(p,'c-kat2','t','opts');await a(p,'z32');await titel(3);
// ---- hoofdstuk 4
await stap('stempina');await s('dag4');await ga(p,'h-deur','vrij');await doe(p,'c-pina','t','opts');await kiestekst(p,'Il tuo voto?','vrij');await stap('kopjeragu');await gebruik(p,'tazza','c-pina','opts');await a(p,'z39','vrij');await stap('raguros');await ga(p,'h-uittrat','vrij');
await ga(p,'h-hotel','vrij');await gebruik(p,'ragu','c-rosa','opts');await a(p,'z40','vrij');await stap('recepten');await doe(p,'c-rosa','t','opts');await kiestekst(p,'La ricetta?','opts');await a(p,'z41','vrij');await ga(p,'h-uithotel','vrij');
await ga(p,'h-deur','vrij');await doe(p,'c-pina','t','opts');await kiestekst(p,'La ricetta?','opts');await a(p,'z41','vrij');await stap('plakken');await combi(p,'ricetta1','ricetta2');await stap('receptgeven');await gebruik(p,'ricetta','c-pina','opts');
await a(p,'z42');await door(p,'vrij');check(await is('stem_pina')&&await is('stem_rosa')&&await plek(p)=='albergo','zussen samen, twee stemmen');await s('zussen');await ga(p,'h-uithotel','vrij');await stap('matteo1');
await doe(p,'c-piero','t','vrij');await doe(p,'c-matteo2','t','opts');await a(p,'z43','vrij');await stap('bal');await ga(p,'h-torendeur','vrij');await s('uil');await doe(p,'h-pallone','p','vrij');await doe(p,'h-klokas','g','opts');
for(let i=0;i<12;i++){if(/mezzogiorno/.test(await txt(p)))break;await kiestekst(p,'Ancora','opts')}await kiestekst(p,'Basta','opts');await a(p,'z44','vrij');check(await heeft(p,'pallone'),'uil weg, bal gevallen');await combi(p,'pallone','corda');check(await heeft(p,'pallone'),'bal eerst aan Matteo laten zien');await stap('balgeven');await ga(p,'h-uittoren','vrij');
await gebruik(p,'pallone','c-matteo2','opts');await a(p,'z45','opts');await s('woorden');for(let i=0;i<40&&await door(p)==='opts';i++){await p.evaluate(i=>document.querySelectorAll('#opts button')[1+i%2].click(),i);await p.waitForTimeout(40)}check(await is('mat3'),'Matteo leest');if(await glas()<8)await stap('voorlezen');await doe(p,'c-piero','t','vrij');check(await is('stem_piero'),'don Piero stemt ja');
if(await glas()<8){await vul()}if(!await is('wonder4')){await stap('wonder4');await p.click('#glas');await p.waitForTimeout(60);await door(p,'vrij')}check(await is('wonder4'),'Kevin oefent stiekem');await stap('herder2');
await ga(p,'h-stal','vrij');await ga(p,'h-naarpad','vrij');check(await plek(p)=='pad','op het bergpad');await s('paddag');await doe(p,'c-herder2','t','opts');for(const z of['z47','z46'])await a(p,z,'opts');await a(p,'z50','vrij');await stap('gooien');await combi(p,'pallone','corda');await stap('werpen');await gebruik(p,'pallacorda','c-herder2','vrij');check(await is('stem_herder')&&await heeft(p,'salame'),'stem en salami over het ravijn');
await stap('zweden');await s('zweden');await doe(p,'c-zweden','t','opts');await a(p,'z48','opts');await a(p,'z49');await titel(4);
// ---- hoofdstuk 5
await s('feest');await schilder('feest');await stap('gino5');await ga(p,'h-stal','vrij');await doe(p,'c-gino2','t','opts');await a(p,'z45','vrij');await s('ginostal');await stap('bloemen');await ga(p,'h-uitstal','vrij');await ga(p,'h-torendeur','vrij');await doe(p,'h-fiori','p','vrij');await ga(p,'h-uittoren','vrij');await ga(p,'h-stal','vrij');
await gebruik(p,'fiori','c-gino2','opts');await a(p,'z52','vrij');await stap('wijzer5');await ga(p,'h-uitstal','vrij');await ga(p,'h-torendeur','vrij');await gebruik(p,'lancettavera','h-klokas','vrij');await ga(p,'h-uittoren','vrij');await stap('kevin5');
await gebruik(p,'salame','c-kevin','opts');await a(p,'z51','vrij');await stap('micro5');await gebruik(p,'microfono','h-stembord','vrij');await stap('kat5a');await combi(p,'corda','ragu');await stap('kat5b');await gebruik(p,'esca','c-kat3','vrij');check(await is('kat_podium')&&await is('klaar5'),'burgemeester op zijn podium');
await stap('keuze');await doe(p,'c-piero','t','opts');await s('keuze');await kiestekst(p,'Andiamo al rifugio.','opts');check(await plek(p)=='pad','bij de brug');await s('brugklaar');await a(p,'z53','vrij');check(await plek(p)=='piazza','toch gebleven');await stap('squola');
await gebruik(p,'gesso','h-bord','opts');await kiestekst(p,'La scuola è aperta.','opts');await kiestekst(p,'La squola è aperta.','opts');await s('stemming');for(const z of['z55','z1','z3','z32','z54'])await a(p,z,'opts');
for(const t of['Ik heb de klok stilgezet. Ik was bang.','Het spijt me, Lucia.','De school is van iedereen. Ik stem ja.'])await weet(t);await s('ginospreekt');await p.evaluate(()=>[...document.querySelectorAll('#opts button')].find(b=>/Wil je een koffie/.test(b.textContent)).click());await titel(5);check(await is('heropend'),'school open');
// ---- hoofdstuk 6
await stap('gino6');await doe(p,'c-gino','t','vrij');await stap('foto6');await combi(p,'foto','metafoto');await stap('muur6');await ga(p,'h-school','vrij');await s('klas');await gebruik(p,'fotointera','h-muur','vrij');await stap('examen');
await doe(p,'c-lucia2','t');await oefen(p);check(await heeft(p,'diploma'),'diploma gehaald');await stap('pad6');await ga(p,'h-uitscuola','vrij');await ga(p,'h-stal','vrij');await ga(p,'h-naarpad','vrij');await s('pad6');
await doe(p,'c-herder','t','opts');await a(p,'z56','opts');await a(p,'z57','opts');for(const t of['De brug is stuk! Ga er niet over!','Volg de geit, zij kent de weg!','En doe de groeten aan de juf!'])await weet(t);await a(p,'z59','vrij');check(await plek(p)=='rifugio','in de hut');await s('hut');
await stap('hut6');await doe(p,'h-ruit','g','opts');await a(p,'z58','vrij');await stap('sok6');await gebruik(p,'calzino','h-sok2','vrij');await stap('proost6');await doe(p,'c-herder3','t','opts');await a(p,'z28','opts');await a(p,'z60');
await p.waitForFunction(()=>!document.getElementById('titel').hidden);await p.waitForTimeout(500);await s('fine');await p.click('#titel button');check(await is('finito'),'verhaal uit');await stap('les');
await ga(p,'h-uitrifugio','vrij');await ga(p,'h-terugstal','vrij');await ga(p,'h-uitstal','vrij');await ga(p,'h-school','vrij');await doe(p,'c-lucia2','t','opts');await s('lessen');await kiestekst(p,'In montagna','opts');for(const z of['z73','z74','z75'])await a(p,z,'opts');await oefen(p);check(await p.evaluate(()=>!!(RAMONTE.stand().z.Ramon.z73||RAMONTE.stand().z.Sanne.z73)),'les op school');
await pak(p,'mappa');await p.evaluate(()=>document.querySelector('[data-ding=mappa]').click());await p.waitForTimeout(200);await s('kaart6');check(/8 van de 8/.test(await p.innerText('#pagina')),'acht planken');await p.click('#pagina .knop');
// alles vol: past de stand nog in Google?
await p.evaluate(()=>{const x=RAMONTE.stand();for(const w of['Ramon','Sanne'])for(const z in VERHAAL.zinnen)x.z[w][z]={n:6,t:Date.now()};for(let i=1;i<40;i++)x.ezel['z'+i]={tekst:'è '.repeat(60),t:1};RAMONTE.zet('finito')});await p.evaluate(()=>RAMONTE.synchroniseer());await p.waitForTimeout(1500);await q.evaluate(()=>RAMONTE.synchroniseer());await q.waitForTimeout(1200);
check(await q.evaluate(()=>RAMONTE.is('finito')&&Object.keys(RAMONTE.stand().z.Ramon).length===90&&Object.keys(RAMONTE.stand().ezel).length>=39),'volle stand komt heel aan op de telefoon');
const v2=await p.evaluate(()=>Object.keys(RAMONTE.stand().vlag).length+' vlaggen, '+Object.keys(RAMONTE.stand().glas).length+' glas');console.log('eindstand:',v2);
// ---- opnieuw vanaf hoofdstuk 2, dan vanaf 1
const op=async t=>{await p.click('#mn');const k=await p.$('#pagina .knop:has-text("'+t+'")');await k.click();await k.click();await p.waitForTimeout(1500);await q.evaluate(()=>RAMONTE.synchroniseer());await q.waitForTimeout(900)};
for(const [h,w]of[[6,'gino6'],[5,'gino5'],[4,'stempina'],[3,'slapen3']]){await op('Opnieuw vanaf hoofdstuk '+h);await p.click('#startknoppen button');await p.waitForTimeout(400);await door(p,'vrij');await stap(w);check(await glas()===0,'glas leeg bij hoofdstuk '+h)}
await op('Opnieuw vanaf hoofdstuk 2');check(await q.evaluate(()=>RAMONTE.is('h1klaar')&&!RAMONTE.is('p5')&&RAMONTE.glas()===0),'opnieuw vanaf hoofdstuk 2');await p.click('#startknoppen button');await p.waitForTimeout(300);await door(p,'vrij');await stap('honger');
await op('Opnieuw vanaf hoofdstuk 1');check(await q.evaluate(()=>!RAMONTE.is('brug')&&!document.getElementById('start').hidden&&!!RAMONTE.stand().z.Ramon.z1),'opnieuw vanaf 1, zinnen blijven');
// ---- samenvoegen: nieuw verhaal op het ene apparaat wist geen zinnen van het andere
check(await p.evaluate(()=>{const a=RAMONTE.heel({ronde:0,vlag:{brug:1},glas:{z1:1},z:{Ramon:{z1:{n:3,t:5}},Sanne:{}},ezel:{}}),c=RAMONTE.heel({ronde:Date.now(),vlag:{stal:1},glas:{},z:{Ramon:{z2:{n:1,t:6}},Sanne:{}},ezel:{}}),m=RAMONTE.samen(a,c);return !a.vlag.brug&&m.z.Ramon.z1&&m.z.Ramon.z2&&m.vlag.stal&&!m.vlag.brug}),'oude voortgang: verhaal opnieuw, zinnen blijven');
check(!p.fouten.length&&!q.fouten.length,'geen scriptfouten');await b.close();process.exit(fouten?1:0)})().catch(async e=>{console.log('STOP',e.message.slice(0,600),e.stack.split('\n').filter(l=>/rooktest/.test(l)).slice(0,4).join(' '));process.exit(1)})
// herhalen met Gino: het antwoord staat in de opdracht
async function oefen(p){for(let i=0;i<14;i++){if(await door(p)==='vrij')return;const z=await p.evaluate(()=>{const t=document.getElementById('line').textContent;const k=Object.keys(VERHAAL.zinnen).filter(k=>t.includes(VERHAAL.zinnen[k][2])).sort((a,b)=>VERHAAL.zinnen[b][2].length-VERHAAL.zinnen[a][2].length);return k[0]||null});
 if(z)await a(p,z);else{await p.evaluate(i=>{const b=document.querySelectorAll('#opts button');b[1+i%3].click()},i);await p.waitForTimeout(40)}}}
