// Testserver voor het Topo-spel: draait de Gedichten-Code.gs in de nagebootste Google-omgeving
// (../recepten/gas.js) en serveert de site. Gebruik: node tests/topo/server.js  (poort 8098)
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..');
process.argv[2]=path.join(root,'apps-script','gedichten','src','Code.gs');
const {ctx,sheets,props}=require('../recepten/gas.js');
http.createServer(async (req,res)=>{
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/exec'){
  if(req.method==='GET'){const out=ctx.doGet({parameter:Object.fromEntries(u.searchParams)});res.setHeader('Content-Type','application/javascript');res.end(out.t);return}
  const delen=[];for await(const c of req)delen.push(c);
  const fd=await new Response(Buffer.concat(delen),{headers:{'content-type':req.headers['content-type']||''}}).formData();
  const out=ctx.doPost({parameter:Object.fromEntries(fd.entries())});res.end(out.t);return}
 if(u.pathname==='/stand'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({rijen:(sheets['Topo-spel']||{data:[]}).data,stand:props.TOPO_STAND||null}));return}
 let f=path.join(root,decodeURIComponent(u.pathname).replace(/^\/Gedichten/,''));if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){res.statusCode=404;res.end();return}res.setHeader('Content-Type',f.endsWith('.html')?'text/html':'application/javascript');res.end(d)});
}).listen(8098,()=>console.log('up'));
