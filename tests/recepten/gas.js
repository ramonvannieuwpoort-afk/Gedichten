const fs=require('fs');const vm=require('vm');
const sheets={};
function mkSheet(name){const data=[];return {name,data,getName:()=>name,
 getLastRow:()=>{let n=data.length;while(n>0&&data[n-1].every(v=>v===''))n--;return n;},
 getRange:(r,c,nr=1,nc=1)=>({setValues(v){for(let i=0;i<nr;i++){data[r-1+i]=data[r-1+i]||[];for(let j=0;j<nc;j++)data[r-1+i][c-1+j]=v[i][j];}return this},
  getValues(){const o=[];for(let i=0;i<nr;i++){const row=[];for(let j=0;j<nc;j++)row.push((data[r-1+i]||[])[c-1+j]??'');o.push(row)}return o},
  clearContent(){for(let i=0;i<nr;i++)for(let j=0;j<nc;j++){if(data[r-1+i])data[r-1+i][c-1+j]=''}return this},
  setNumberFormat(){return this},setFontWeight(){return this}}),setFrozenRows(){},copyTo(b){const k=mkSheet(name+'_kopie');data.forEach(r=>k.data.push(r.slice()));return k},setName(n){const o=this.name;this.name=n;return this},hideSheet(){return this}}}
const props={SECRET_TOKEN:'geheim'};
// Google staat 9 kB per eigenschap toe
const maat=v=>{if(Buffer.byteLength(String(v))>9216)throw new Error('Argument too large: value')};
const ctx={console,JSON,Math,Date,Number,String,Object,Array,isFinite,
 SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:n=>sheets[n]||null,insertSheet:n=>(sheets[n]=mkSheet(n)),getSheets:()=>Object.values(sheets),getName:()=>'test',deleteSheet:sh=>{for(const k in sheets)if(sheets[k]===sh)delete sheets[k]}}),flush(){}},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]??null,setProperty:(k,v)=>{maat(v);props[k]=v},getProperties:()=>({...props}),setProperties:o=>{Object.values(o).forEach(maat);Object.assign(props,o)},deleteProperty:k=>delete props[k]})},
 LockService:{getScriptLock:()=>({waitLock(){},tryLock(){return true},releaseLock(){}})},
 CacheService:{getScriptCache:()=>({get:k=>ctx.__cache[k]||null,put:(k,v)=>{ctx.__cache[k]=v}})},__cache:{},
 Utilities:{formatDate:(d,tz,f)=>d.toISOString().slice(0,16),getUuid:()=>require('crypto').randomUUID()},
 Session:{getScriptTimeZone:()=>'Europe/Amsterdam'},
 Logger:{log:console.log},
 // Nep-Claude: geeft altijd een vast antwoord met voorstellen terug.
 UrlFetchApp:{fetch:(url,o)=>{const body=JSON.parse(o.payload);const sys=body.system.map(x=>x.text).join('\n');const m=sys.match(/\n(r[a-z0-9]{6,24}) \|/);ctx.__claudeLaatste=body;
  const laatste=body.messages[body.messages.length-1];const tekst=JSON.stringify(laatste.content);
  if(/BEKIJKTEST/.test(tekst)&&m)return {getResponseCode:()=>200,getContentText:()=>JSON.stringify({content:[{type:'tool_use',id:'r1',name:'recept_bekijken',input:{receptId:m[1]}}],stop_reason:'tool_use',usage:{input_tokens:1,output_tokens:1}})};
  if(/tool_result/.test(tekst)&&/Stappen|basis/.test(tekst))return {getResponseCode:()=>200,getContentText:()=>JSON.stringify({content:[{type:'text',text:'Nagekeken.'},{type:'tool_use',id:'t9',name:'lijst_toevoegen',input:{winkel:'AH',items:[{naam:'Nakijktest'}]}}],stop_reason:'tool_use',usage:{input_tokens:1,output_tokens:1}})};
  const content=[{type:'text',text:'Komt eraan.'},{type:'tool_use',id:'t1',name:'lijst_toevoegen',input:{winkel:'AH',items:[{naam:'Claudetest citroen',hoeveelheid:2,eenheid:'st'}]}}];
  if(m)content.push({type:'tool_use',id:'t2',name:'lijst_voor_recept',input:{receptId:m[1],personen:4,winkel:'AH'}});
  return {getResponseCode:()=>200,getContentText:()=>JSON.stringify({content,usage:{input_tokens:1,output_tokens:1}})}}},
 ContentService:{createTextOutput:t=>({t,setMimeType(){return this}}),MimeType:{TEXT:1,JSON:2,JAVASCRIPT:3}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','..','apps-script','recepten','src','Code.gs'),'utf8'),ctx);
module.exports={ctx,sheets,props};
