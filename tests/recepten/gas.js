const fs=require('fs');const vm=require('vm');
const sheets={};
function mkSheet(name){const data=[];return {name,data,getName:()=>name,
 getLastRow:()=>{let n=data.length;while(n>0&&data[n-1].every(v=>v===''))n--;return n;},
 getRange:(r,c,nr=1,nc=1)=>({setValues(v){for(let i=0;i<nr;i++){data[r-1+i]=data[r-1+i]||[];for(let j=0;j<nc;j++)data[r-1+i][c-1+j]=v[i][j];}return this},
  getValues(){const o=[];for(let i=0;i<nr;i++){const row=[];for(let j=0;j<nc;j++)row.push((data[r-1+i]||[])[c-1+j]??'');o.push(row)}return o},
  clearContent(){for(let i=0;i<nr;i++)for(let j=0;j<nc;j++){if(data[r-1+i])data[r-1+i][c-1+j]=''}return this},
  setNumberFormat(){return this},setFontWeight(){return this}}),setFrozenRows(){},copyTo(b){const k=mkSheet(name+'_kopie');data.forEach(r=>k.data.push(r.slice()));return k},setName(n){const o=this.name;this.name=n;return this},hideSheet(){return this}}}
const props={SECRET_TOKEN:'geheim'};
const ctx={console,JSON,Math,Date,Number,String,Object,Array,isFinite,
 SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:n=>sheets[n]||null,insertSheet:n=>(sheets[n]=mkSheet(n)),getSheets:()=>Object.values(sheets),getName:()=>'test',deleteSheet:sh=>{for(const k in sheets)if(sheets[k]===sh)delete sheets[k]}}),flush(){}},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]??null,setProperty:(k,v)=>props[k]=v,deleteProperty:k=>delete props[k]})},
 LockService:{getScriptLock:()=>({waitLock(){},tryLock(){return true},releaseLock(){}})},
 CacheService:{getScriptCache:()=>({get:k=>ctx.__cache[k]||null,put:(k,v)=>{ctx.__cache[k]=v}})},__cache:{},
 Utilities:{formatDate:(d,tz,f)=>d.toISOString().slice(0,16),getUuid:()=>require('crypto').randomUUID()},
 Session:{getScriptTimeZone:()=>'Europe/Amsterdam'},
 Logger:{log:console.log},
 ContentService:{createTextOutput:t=>({t,setMimeType(){return this}}),MimeType:{TEXT:1,JSON:2,JAVASCRIPT:3}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','..','apps-script','recepten','src','Code.gs'),'utf8'),ctx);
module.exports={ctx,sheets,props};
