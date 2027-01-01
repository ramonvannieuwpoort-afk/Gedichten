// Rooktest voor San Ramonte: speelt hoofdstuk 1 en 2 door op een iPad, laat een telefoon instappen en begint opnieuw.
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
async function kiestekst(p,t,wat){await door(p,'opts');const ok=await p.evaluate(t=>{const b=[...document.querySelectorAll('#opts button')].find(b=>b.firstChild.textContent===t);if(b)b.click();return !!b},t);if(!ok)throw Error('geen keuze '+t+': '+await p.evaluate(()=>document.getElementById('opts').innerText));await p.waitForTimeout(40);await door(p,wat)}
global.window={};require('../../san-ramonte/verhaal.js');
// geef het juiste antwoord op wat er gevraagd wordt
async function a(p,z,wat){await door(p,'opts');const [it,nl]=window.VERHAAL.zinnen[z];const m=await p.evaluate(([it,nl])=>{const o=document.getElementById('opts');
  if(document.getElementById('bouw')){for(const w of it.replace(/[.,!?]/g,'').toLowerCase().split(' ')){const b=[...o.querySelectorAll(':scope>button.w')].find(b=>!b.disabled&&b.textContent===w);if(!b)return 'mist '+w;b.click()}return 'bouw'}
  const b=[...o.querySelectorAll('button')].find(b=>b.firstChild.textContent===it||b.firstChild.textContent===nl);if(!b)return 'niet gevonden: '+[...o.querySelectorAll('button')].map(b=>b.textContent).join('|');b.click();return 'kies'},[it,nl]);
 if(!/^(bouw|kies)$/.test(m))throw Error(z+' '+m+' bij '+await txt(p));await p.waitForTimeout(40);await door(p,wat)}
(async()=>{const b=await chromium.launch();const p=await app(b,{width:1024,height:768});const map=process.argv[2],s=(n,q=p)=>map?q.screenshot({path:map+'/r-'+n+'.png'}):null;
const is=v=>p.evaluate(v=>RAMONTE.is(v),v),glas=()=>p.evaluate(()=>RAMONTE.glas()),wat=()=>p.evaluate(()=>RAMONTE.wat());
const stap=async(w)=>{const h=await wat();check(h===w,'hulp weet de volgende stap: '+w+(h===w?'':' (zei '+h+')'))};
// ---- hoofdstuk 1
await p.waitForTimeout(300);await p.click('#startknoppen button:first-child');await p.waitForFunction(()=>document.querySelector('#line .verder'));
const r1=await txt(p);await p.waitForTimeout(1200);check(r1===await txt(p),'tekst wacht op een tik');await s('tik');
await kiestekst(p,'Pizza?','opts');await kiestekst(p,'Sì.','vrij');check(await is('brug')&&await heeft(p,'campanella'),'brug stuk, belletje gekregen');await stap('geitpad');
await doe(p,'c-geit','t','vrij');check(await plek(p)=='stal','in de stal');await stap('geitstal');await s('nacht');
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
const st=await p.evaluate(()=>{const x=RAMONTE.stand();return [JSON.stringify(x).length,Object.keys(x.vlag).length,Object.keys(x.glas).length]});console.log('stand: tekens, vlaggen, glas',st.join(' '));check(st[0]<8500&&st[1]<300,'past in Google');
// ---- opnieuw vanaf hoofdstuk 2, dan vanaf 1
const op=async t=>{await p.click('#mn');const k=await p.$('#pagina .knop:has-text("'+t+'")');await k.click();await k.click();await p.waitForTimeout(1500);await q.evaluate(()=>RAMONTE.synchroniseer());await q.waitForTimeout(900)};
await op('Opnieuw vanaf hoofdstuk 2');check(await q.evaluate(()=>RAMONTE.is('h1klaar')&&!RAMONTE.is('p5')&&RAMONTE.glas()===0),'opnieuw vanaf hoofdstuk 2');await p.click('#startknoppen button');await p.waitForTimeout(300);await door(p,'vrij');await stap('honger');
await op('Opnieuw vanaf hoofdstuk 1');check(await q.evaluate(()=>!RAMONTE.is('brug')&&!document.getElementById('start').hidden&&!!RAMONTE.stand().z.Ramon.z1),'opnieuw vanaf 1, zinnen blijven');
// ---- samenvoegen: nieuw verhaal op het ene apparaat wist geen zinnen van het andere
check(await p.evaluate(()=>{const a=RAMONTE.heel({ronde:0,vlag:{brug:1},glas:{z1:1},z:{Ramon:{z1:{n:3,t:5}},Sanne:{}},ezel:{}}),c=RAMONTE.heel({ronde:Date.now(),vlag:{stal:1},glas:{},z:{Ramon:{z2:{n:1,t:6}},Sanne:{}},ezel:{}}),m=RAMONTE.samen(a,c);return !a.vlag.brug&&m.z.Ramon.z1&&m.z.Ramon.z2&&m.vlag.stal&&!m.vlag.brug}),'oude voortgang: verhaal opnieuw, zinnen blijven');
check(!p.fouten.length&&!q.fouten.length,'geen scriptfouten');await b.close();process.exit(fouten?1:0)})().catch(async e=>{console.log('STOP',e.message.slice(0,600),e.stack.split('\n').filter(l=>/rooktest/.test(l)).slice(0,4).join(' '));process.exit(1)})
// herhalen met Gino: het antwoord staat in de opdracht
async function oefen(p){for(let i=0;i<14;i++){if(await door(p)==='vrij')return;const z=await p.evaluate(()=>{const t=document.getElementById('line').textContent;for(const k in VERHAAL.zinnen)if(t.includes(VERHAAL.zinnen[k][2]))return k;return null});
 if(z)await a(p,z);else{await p.evaluate(i=>{const b=document.querySelectorAll('#opts button');b[1+i%3].click()},i);await p.waitForTimeout(40)}}}
