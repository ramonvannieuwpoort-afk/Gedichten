// haal.js: haalt de tekeningen uit tekening.js en splitst ze in stilstaande stukken (om te schilderen) en een boom van bewegende delen
const {chromium}=require(process.env.PWM);const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.addScriptTag({path:process.argv[2]+'/tekening.js'});
const uit=await p.evaluate(()=>{const T=TEKENING,NS='http://www.w3.org/2000/svg',ru={},bo={},bg={};
const LEEF=/^(path|ellipse|circle|rect|text)$/;const LEVEND=/^(bord[1-5]|krijtregels|krijt-nieuw|lamp[0-4])$/;
const mat=e=>{const t=e.transform&&e.transform.baseVal.consolidate();return t?t.matrix:null};const m6=m=>[m.a,m.b,m.c,m.d,m.e,m.f].map(v=>+v.toFixed(4));
function vorm(e,M){const a={m:m6(M)},g=n=>{for(let x=e;x&&x.getAttribute;x=x.parentNode){const v=x.getAttribute(n);if(v!==null)return v;if(n==='opacity')break}return null};
 let d=e.getAttribute('d');const n=k=>+(e.getAttribute(k)||0);
 if(e.tagName==='text'){a.s=e.outerHTML.replace(/ xmlns="[^"]*"/,'').replace(/ transform="[^"]*"/,'');return a}
 if(e.tagName==='ellipse'||e.tagName==='circle'){const x=n('cx'),y=n('cy'),r=n('rx')||n('r'),q=n('ry')||n('r');d=`M${x-r} ${y}A${r} ${q} 0 1 1 ${x+r} ${y}A${r} ${q} 0 1 1 ${x-r} ${y}Z`;a.e=[x,y,r,q]}
 if(e.tagName==='rect'){const x=n('x'),y=n('y');d=`M${x} ${y}h${n('width')}v${n('height')}h${-n('width')}Z`;a.r=1}
 a.d=d;a.f=g('fill')||'#000';a.k=g('stroke');a.w=+(g('stroke-width')||1);a.o=+(e.getAttribute('opacity')||1);const q=e.getAttribute('stroke-dasharray');if(q)a.q=q;const c=g('clip-path');if(c)a.c=c;return a}
const dyn=e=>e.id&&e.tagName!=='clipPath'||/\b(arm|mo|eye|tail|tap|smoke|hot)\b/.test(e.getAttribute('class')||'')||/transform-origin/.test(e.getAttribute('style')||'');
function heeft(e){if(dyn(e))return true;for(const c of e.children)if(heeft(c))return true;return false}
function run(l){if(!l.length)return null;const s=JSON.stringify(l);let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;const k='r'+h.toString(36);ru[k]=l;return k}
function plat(e,M,l){if(e.tagName==='clipPath'||e.tagName==='defs')return;const t=mat(e);if(t)M=M.multiply(t);if(LEEF.test(e.tagName)){const f=e.getAttribute('fill');if(f==='transparent')return;const o=/url\(#(glow|moon)\)/.test(f||'')&&false;l.push(vorm(e,M));return}let op=+(e.getAttribute('opacity')||1);const i=l.length;for(const c of e.children)plat(c,M,l);if(op<1)for(let j=i;j<l.length;j++)l[j].o*=op}
const I=()=>document.createElementNS(NS,'svg').createSVGMatrix();
function boom(e){const k=[];let l=[];const klaar=()=>{const r=run(l);if(r)k.push(r);l=[]};for(const c of e.children){
  if(LEVEND.test(c.id)||c.querySelector&&c.tagName==='text'&&c.querySelector('[id]')){klaar();k.push({l:c.id||c.querySelector('[id]').id,t:mat(c)&&m6(mat(c)),s:c.outerHTML});continue}
  if(!heeft(c)){plat(c,I(),l);continue}
  klaar();const n={};if(c.id)n.i=c.id;const q=(c.getAttribute('class')||'').replace(/\bhot\b/,'').trim();if(q)n.c=q;const t=mat(c);if(t)n.t=m6(t);const st=c.getAttribute('style')||'';const o=/transform-origin:\s*([-\d.]+)px ([-\d.]+)px/.exec(st);if(o)n.o=[+o[1],+o[2]];if(/display:\s*none/.test(st))n.h=1;const de=/animation-delay:([\d.]+s)/.exec(st);if(de)n.d=de[1];n.k=LEEF.test(c.tagName)?[run([vorm(c,I())])]:boom(c);if(n.k.length||n.i)k.push(n)}klaar();return k}
const h=document.createElementNS(NS,'svg');document.body.appendChild(h);
for(const k in T.fg){h.innerHTML=T.defs+T.fg[k];bo[k]=boom(h)}h.innerHTML=T.defs+T.voor.piazza;bo.voor=boom(h);
for(const k in T.bg){const d=new DOMParser().parseFromString(T.bg[k],'image/svg+xml').documentElement;const s=document.importNode(d,true);h.innerHTML='';h.appendChild(s);const l=[];for(const c of s.children)plat(c,I(),l);bg[k]=l;if(k==='dag')bg._dd=s.querySelector('defs').innerHTML}
h.innerHTML=T.defs;return{ru,bo,bg,defs:h.querySelector('defs').innerHTML+'<clipPath id="luik"><path d="M268 640H336V706H268Z"/></clipPath>'}});
fs.writeFileSync('x/alles.json',JSON.stringify(uit));console.log(Object.keys(uit.ru).length,'stukken',Object.entries(uit.bg).map(([k,v])=>k+':'+v.length).join(' '));await b.close()})()
