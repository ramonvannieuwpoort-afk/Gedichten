// Rooktest voor San Ramonte: speelt heel hoofdstuk 1 door op een iPad, laat een telefoon instappen en begint opnieuw.
// Start eerst: node tests/topo/server.js (vanuit de repo), daarna: node tests/san-ramonte/rooktest.js [map voor foto's]
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');const B='http://localhost:8098/Gedichten/san-ramonte/';
let fouten=0;const check=(ok,w)=>{console.log((ok?'OK   ':'FOUT ')+w);if(!ok)fouten++};
async function app(br,vp,snel=true){const ctx=await br.newContext({viewport:vp,hasTouch:true});
 await ctx.route('https://script.google.com/**',async r=>{const q=r.request();const u='http://localhost:8098/exec'+(q.url().includes('?')?'?'+q.url().split('?')[1]:'');const x=await fetch(u,{method:q.method(),headers:q.method()=='POST'?{'content-type':q.headers()['content-type']}:{},body:q.method()=='POST'?q.postDataBuffer():undefined});await r.fulfill({status:200,body:await x.text(),headers:{'content-type':'application/javascript'}})});
 await ctx.route('**/fonts.g*/**',r=>r.abort());
 const p=await ctx.newPage();p.fouten=[];p.on('pageerror',e=>{p.fouten.push(e.message);console.log('PAGINAFOUT',e.message)});
 await p.addInitScript(s=>{localStorage.setItem('gedichten_access_token','geheim');if(s){const o=window.setTimeout;window.setTimeout=(f,t,...a)=>o(f,t>400&&t<20000?Math.max(20,t/25):t,...a);const r=window.requestAnimationFrame;let k=0;window.requestAnimationFrame=f=>r(t=>f(t*12))}},snel);
 await p.goto(B);return p}
const txt=p=>p.evaluate(()=>document.getElementById('line').textContent);
// wacht tot er iets te kiezen valt of het stil is
async function rustig(p,fn='opts'){await p.waitForFunction(w=>{const o=document.getElementById('opts').children.length,t=document.querySelectorAll('#tas button').length;return w=='opts'?o>0:w=='vrij'?t>0:o>0||t>0},fn,{timeout:12000})}
async function tik(p,id,op){await rustig(p,'vrij');await p.evaluate(i=>document.getElementById(i).dispatchEvent(new MouseEvent('click',{bubbles:true})),id);if(op!==0)await p.waitForTimeout(120)}
async function ding(p,d){await rustig(p,'vrij');await p.evaluate(d=>document.querySelector('[data-ding="'+d+'"]').click(),d)}
global.window={};require('../../san-ramonte/verhaal.js');
// geef het juiste antwoord op wat er gevraagd wordt
async function a(p,z){await rustig(p);const [it,nl]=window.VERHAAL.zinnen[z];const d=await txt(p);const m=await p.evaluate(([it,nl])=>{const o=document.getElementById('opts');
  if(document.getElementById('bouw')){for(const w of it.replace(/[.,!?]/g,'').toLowerCase().split(' ')){const b=[...o.querySelectorAll(':scope>button.w')].find(b=>!b.disabled&&b.textContent===w);if(!b)return 'mist '+w;b.click()}return 'bouw'}
  const b=[...o.querySelectorAll('button')].find(b=>b.firstChild.textContent===it||b.firstChild.textContent===nl);if(!b)return 'niet gevonden: '+[...o.querySelectorAll('button')].map(b=>b.textContent).join('|');b.click();return 'kies'},[it,nl]);
 if(!/bouw|kies/.test(m))throw Error(z+' '+m+' bij '+d);await p.waitForTimeout(150);return d}
(async()=>{const b=await chromium.launch();const p=await app(b,{width:1024,height:768});const s=n=>process.argv[2]?p.screenshot({path:process.argv[2]+'/s-'+n+'.png'}):null;
const is=v=>p.evaluate(v=>RAMONTE.is(v),v),glas=()=>p.evaluate(()=>RAMONTE.glas());
await p.waitForTimeout(300);await s('start');await p.click('#startknoppen button:first-child');
await rustig(p);await s('herder');await p.click('#opts button:nth-child(2)');await p.waitForTimeout(200);await rustig(p);await p.click('#opts button:nth-child(1)');
await rustig(p,'vrij');check(await is('brug'),'brug stuk, belletje gekregen');await s('pad');
await tik(p,'c-geit');await rustig(p,'vrij');check(await p.evaluate(()=>RAMONTE.lok.plek)=='stal','in de stal');
await tik(p,'h-spago');await rustig(p,'vrij');check(!await is('heb_spago'),'touw nog niet te pakken achter de geit');
await ding(p,'campanella');await tik(p,'c-geit1');await rustig(p,'vrij');check(await is('geit_weg'),'belletje lokt geit');await s('stal');
await tik(p,'h-spago');await tik(p,'h-foto');await rustig(p,'vrij');check(await is('heb_foto')&&await is('heb_spago'),'touw en foto');
await tik(p,'h-uitstal');await rustig(p,'vrij');
await tik(p,'h-deur');await rustig(p,'vrij');check(!await is('p5'),'deur blijft dicht voor Gino');
await tik(p,'c-gino');await a(p,'z1');await rustig(p);
// fout antwoord eerst
await p.evaluate(()=>[...document.querySelectorAll('#opts button')].find(b=>b.textContent.startsWith('Che buono')).click());await p.waitForTimeout(150);await rustig(p);check(/Oeps/.test(await txt(p)),'fout antwoord: nog eens');
await a(p,'z2');await a(p,'z3');await rustig(p);await s('gino');await a(p,'z4');await rustig(p,'vrij');
await tik(p,'h-kaas');await rustig(p);await s('bouw');await a(p,'z5');await rustig(p);await p.fill('#ezel','Poes-zo, vraagt de kat');await s('ezel');await p.click('#opts button:has-text("Bewaren")');await a(p,'z6');await a(p,'z7');await rustig(p,'vrij');check(await p.evaluate(()=>!!document.querySelector('[data-ding=formaggio]')),'kaas in rugzak');
await tik(p,'h-deur');await a(p,'z8');await a(p,'z9');await rustig(p,'vrij');check(await is('p5'),'Pina vertelt over de sleutel');check(await glas()==8,'glas vol: '+await glas());await s('glasvol');
await ding(p,'formaggio');await tik(p,'c-kat');await rustig(p,'vrij');check(!await is('kat_weg'),'alleen kaas werkt niet');
await ding(p,'formaggio');await ding(p,'spago');await rustig(p,'vrij');await ding(p,'hengel');await tik(p,'c-kat');await a(p,'z10');await rustig(p,'vrij');check(await is('heb_chiave'),'sleutel via kaashengel');
await tik(p,'h-deur');await rustig(p,'vrij');check(!await is('poort'),'eerst Gino, dan poort');
await p.click('#glas');await p.waitForFunction(()=>/quella finestra/.test(document.getElementById('line').textContent));await s('wonder');await rustig(p,'vrij');check(await is('wonder1')&&await glas()==0,'wonder gebruikt, glas leeg');
await tik(p,'h-bord');await a(p,'z11');
await tik(p,'h-deur');await rustig(p);await s('poort');
// twee fouten van dezelfde persoon
const fout=()=>p.evaluate(()=>{const o=[...document.querySelectorAll('#opts button')].filter(b=>!/^Buonasera/.test(b.textContent));o[0].click()});
await fout();await p.waitForTimeout(150);await rustig(p);check(/Nog één kans/.test(await txt(p)),'één fout mag');await fout();await rustig(p,'vrij');
await tik(p,'h-deur');await rustig(p,'vrij');check(/./.test(await txt(p))&&!await is('poort0'),'na twee fouten eerst oefenen');
await tik(p,'c-gino');await a(p,'z1');await rustig(p,'vrij');
await tik(p,'h-deur');for(const z of['z1','z10','z3','z8','z5','z11']){await rustig(p);console.log('  poort:',(await a(p,z)))}
await rustig(p);check(await is('poort'),'poort open');await s('binnen');await a(p,'z12');await rustig(p);await s('tafel');await a(p,'z13');await a(p,'z14');await rustig(p,'vrij');check(await glas()==8,'glas opnieuw vol: '+await glas());
await p.click('#glas');await p.waitForTimeout(200);await rustig(p,'vrij');check(await is('wonder2'),'Pina afgeluisterd');
await tik(p,'h-uittrat');await p.waitForFunction(()=>document.getElementById('c-lucia').style.display!='none');await p.waitForTimeout(150);await s('lucia');await a(p,'z15');await p.waitForFunction(()=>!document.getElementById('titel').hidden);await p.waitForTimeout(400);await s('titel');check(await is('einde'),'einde');
await p.click('#titel button');await tik(p,'c-gino');for(let i=0;i<3;i++){await rustig(p);const d=await txt(p);const z=await p.evaluate(()=>{const o=document.getElementById('opts');for(const k in VERHAAL.zinnen){const[it,nl,d]=VERHAAL.zinnen[k];if(document.getElementById('line').textContent.includes(d))return k}return null});console.log('  oefen:',d,z);
 if(z)await a(p,z);else{const n=await p.evaluate(()=>document.querySelectorAll('#opts button').length);for(let j=1;j<4;j++){await p.evaluate(j=>document.querySelectorAll('#opts button')[j].click(),j);await p.waitForTimeout(300);await p.waitForTimeout(300);if(!/Wat betekent/.test(await txt(p)))break}}}
await rustig(p,'vrij');await p.click('#bk');await s('boekje');await p.click('#pagina .knop');await p.click('#mn');await p.waitForTimeout(500);await s('menu');
await p.evaluate(()=>RAMONTE.synchroniseer());await p.waitForTimeout(1500);
// tweede apparaat stapt in
const q=await app(b,{width:390,height:844});await q.waitForTimeout(300);await q.click('#startknoppen button:nth-child(3)');await q.waitForTimeout(800);await rustig(q,'vrij');check(await q.evaluate(()=>RAMONTE.is('einde')&&RAMONTE.lok.plek=='piazza'),'telefoon gaat verder waar de iPad was');if(process.argv[2])await q.screenshot({path:process.argv[2]+'/s-tel.png'});
check(JSON.stringify(await q.evaluate(()=>RAMONTE.stand().ezel)).includes('Poes-zo'),'ezelsbruggetje op telefoon');
const st=await p.evaluate(()=>JSON.stringify(RAMONTE.stand()).length);console.log('grootte stand',st);check(st<8500,'past in Google');
// alleen spelen: het grote gesprek blijft voor samen
const e=await app(b,{width:844,height:390});await e.evaluate(()=>RAMONTE.zet('brug','heb_campanella','stal','piazza','g1','g2','g3','g4','p5','heb_formaggio','heb_chiave','wonder1'));
check(await e.evaluate(()=>RAMONTE.lok.wie)=='samen','standaard samen');await e.close();
// opnieuw beginnen
await p.evaluate(()=>{document.querySelectorAll('#pagina .knop')[2].click();document.querySelectorAll('#pagina .knop')[2].click()});await p.waitForTimeout(1500);await q.evaluate(()=>RAMONTE.synchroniseer());await q.waitForTimeout(1200);check(await q.evaluate(()=>!RAMONTE.is('einde')&&!document.getElementById('start').hidden&&!!RAMONTE.stand().z.Ramon.z1),'opnieuw beginnen werkt op beide, zinnen blijven');
check(!p.fouten.length&&!q.fouten.length,'geen scriptfouten');await b.close();process.exit(fouten?1:0)})().catch(e=>{console.log('STOP',e.message.slice(0,500));process.exit(1)})
