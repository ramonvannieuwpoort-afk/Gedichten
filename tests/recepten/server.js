// Testserver: draait Code.gs in een nagebootste Google-omgeving (gas.js) en serveert de site.
// Gebruik: node server.js <pad naar Code.gs> <map van de site>  (poort 8099)
const http=require('http'),fs=require('fs'),path=require('path'),vm=require('vm');
const {ctx}=require('./gas.js');
const site=path.resolve(process.argv[3]||path.join(__dirname,'..','..'));
vm.runInContext('installeer()',ctx);
http.createServer((req,res)=>{
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/exec'){
  if(req.method==='GET'){const p=Object.fromEntries(u.searchParams);const out=ctx.doGet({parameter:p});res.setHeader('Content-Type','application/javascript');res.end(out.t);return}
  let b='';req.on('data',c=>b+=c);req.on('end',()=>{const p=Object.fromEntries(new URLSearchParams(b));const out=ctx.doPost({parameter:p});res.end(out.t)});return}
 let f=path.join(site,decodeURIComponent(u.pathname).replace(/^\/Gedichten/,''));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){res.statusCode=404;res.end();return}res.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/octet-stream');res.end(d)});
}).listen(8099,()=>console.log('up'));
