'use strict';
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const {randomBytes, createHmac} = require('node:crypto');
const {openEditorial} = require('./editorial.cjs');

const defaults = {
  region:'beijing', model:'qwen-plus', temperature:0.45, maxTokens:800, maxChars:500, perMinute:5, perDay:20,
  dailyBudget:5, monthlyBudget:100, inputPrice:0.8, outputPrice:2, enabled:true, priceConfirmed:false,
  welcome:'你好，我是 NIE 的 AI 助手。想先了解哪个项目？',
  style:'用自然、简洁的语言，先给出结论，再结合一个具体案例说明技术取舍。'
};
const fail = (msg,status=400)=>{throw Object.assign(new Error(msg),{publicStatus:status});};
const check = (test,message)=>{if(!test)fail(message);};
const string = (s,min,max,label)=>{
  check(typeof s==='string' && s.trim().length>=min && s.trim().length<=max,label+'长度应为 '+min+' 至 '+max+' 个字符');
  return s.trim();
};
const id = ()=>randomBytes(18).toString('hex');
const dayOf = (now=Date.now())=>new Date(now+8*3600000).toISOString().slice(0,10);
const money = n=>Number(Number(n).toFixed(8));
function validate(raw,old){
  const v={...old};
  for(const key of Object.keys(defaults))if(Object.hasOwn(raw,key)) v[key]=raw[key];
  check(['beijing','singapore'].includes(v.region),'不支持该地域');
  check(['qwen-plus','qwen-flash','qwen-turbo','qwen-max'].includes(v.model),'不支持该模型');
  const ranges={maxTokens:[128,1200],maxChars:[50,1000],perMinute:[1,30],perDay:[1,300],
    dailyBudget:[0,10000],monthlyBudget:[0,10000],inputPrice:[0.0001,10000],outputPrice:[0.0001,10000],temperature:[0,1]};
  for(const [key,[lo,hi]] of Object.entries(ranges)){
    check(Number.isFinite(v[key]) && v[key]>=lo && v[key]<=hi && (hi===10000||key==='temperature'||Number.isInteger(v[key])),key+' 超出范围');
  }
  check(typeof v.enabled==='boolean' && typeof v.priceConfirmed==='boolean','开关值无效');
  if ((old.model!==v.model || old.region!==v.region || old.inputPrice!==v.inputPrice || old.outputPrice!==v.outputPrice) && raw.priceConfirmed!==true) v.priceConfirmed=false;
  v.style=string(v.style,0,600,'风格');
  v.welcome=string(v.welcome,0,120,'欢迎语');
  return v;
}
function openStore(directory,kb,source) {
  fs.mkdirSync(directory,{recursive:true,mode:0o700});
  const db=new DatabaseSync(path.join(directory,'nie.sqlite'));
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA busy_timeout=2000;
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, val TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS docs (id TEXT PRIMARY KEY, doc TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS visits (day TEXT, visitor TEXT, PRIMARY KEY(day,visitor));
    CREATE TABLE IF NOT EXISTS usage (day TEXT, model TEXT, visitor TEXT, topic TEXT,
      chats INTEGER, cloud INTEGER, local INTEGER, inputTokens INTEGER, outputTokens INTEGER, cost REAL);
    CREATE INDEX IF NOT EXISTS visitor_usage ON usage(day,visitor);
    CREATE TABLE IF NOT EXISTS clicks(day TEXT, target TEXT, visitor TEXT, PRIMARY KEY(day,target,visitor));`);
  const run=(sql,...args)=>db.prepare(sql).run(...args);
  const one=(sql,...args)=>db.prepare(sql).get(...args);
  const all=(sql,...args)=>db.prepare(sql).all(...args);
  const get=k=>one('SELECT val FROM meta WHERE key=?',k)?.val;
  const put=(k,v)=>run('INSERT OR REPLACE INTO meta VALUES(?,?)',k,v);
  if(!get('salt'))put('salt',id());
  const salt=get('salt');
  const visitor=ip=>createHmac('sha256',salt).update(dayOf().slice(0,7)+'|'+ip).digest('hex').slice(0,28);
  const settings=()=>({...defaults,...JSON.parse(get('settings')||'{}')});
  // A separate preference keeps theme changes independent of the model configuration.
  const defaultIp=()=>get('defaultIp')==='reef'?'reef':'mint';
  function setDefaultIp(value){
    check(value==='mint'||value==='reef','请选择可用的作品站主题');
    put('defaultIp',value);
  }
  const allTargets=new Map(kb.targets.map(t=>[t.id,t]));
  const builtins=new Map(kb.knowledge.map(entry=>[entry.id,{...entry,builtin:true}]));
  const keyFile=path.join(directory,'bailian.key');
  function setKey(k) {
    check(typeof k==='string' && /^[!-~]{12,240}$/.test(k),'请检查 API Key 格式');
    const tmp=keyFile+'.'+id();
    fs.writeFileSync(tmp,k,{mode:0o600,flag:'wx'});
    fs.renameSync(tmp,keyFile);
  }
  function apiKey(){return fs.existsSync(keyFile)?fs.readFileSync(keyFile,'utf8').trim():'';}
  function setSettings(raw){
    const v=validate(raw,settings());
    if (raw.apiKey) setKey(string(raw.apiKey,12,240,'API Key'));
    put('settings',JSON.stringify(v));
  }
  function documents(){
    const merged=new Map(builtins);
    for(const row of all('SELECT id,doc FROM docs'))merged.set(row.id,JSON.parse(row.doc));
    return [...merged.values()];
  }
  function writeDoc(entry){
    const list=documents(), docId=entry.id||'custom-'+id();
    check(entry.id?list.some(d=>d.id===docId):list.length<200,'资料不存在或已达 200 条');
    check(typeof entry.active==='boolean' && (!entry.target||allTargets.has(entry.target)),'检查启用状态和案例目标');
    const copy={id:docId,builtin:builtins.has(docId),title:string(entry.title,1,90,'标题'),body:string(entry.body,1,1800,'正文'),
      keywords:string(entry.keywords||'',0,300,'关键词'),target:entry.target||'',active:entry.active};
    check(!/github\.com|sk-[A-Za-z0-9_-]{18,}/i.test(copy.body+' '+copy.title+' '+copy.keywords),'请勿保存仓库外链或密钥');
    run('INSERT OR REPLACE INTO docs VALUES(?,?)',docId,JSON.stringify(copy));
    return docId;
  }
  function removeDoc(k){
    check(typeof k==='string'&&!builtins.has(k),'内置条目可停用');
    check(run('DELETE FROM docs WHERE id=?',k).changes===1,'资料不存在');
  }
  function visit(who){
    run('INSERT OR IGNORE INTO visits VALUES(?,?)',dayOf(),who);
  }
  function click(target,who){
    check(allTargets.has(target),'无效案例');
    run('INSERT OR IGNORE INTO clicks VALUES(?,?,?)',dayOf(),target,who);
  }
  function count(who){
    return one('SELECT COALESCE(sum(chats),0) n FROM usage WHERE day=? AND visitor=?',dayOf(),who).n;
  }
  function local(who,topic){
    run("INSERT INTO usage VALUES(?, '本地知识库',?,?,1,0,1,0,0,0)",dayOf(),who,topic);
  }
  // Reserve before the first await. A single systemd worker owns the SQLite writer.
  // Timeout, lost usage frames and crashes leave a conservative amount on the ledger.
  function funds(cfg,cap=0){
    const day=dayOf(), month=day.slice(0,7);
    const total=one('SELECT COALESCE(sum(cost),0) m, COALESCE(sum(CASE WHEN day=? THEN cost ELSE 0 END),0) d FROM usage WHERE day>=?',day,month+'-01');
    return total.d<cfg.dailyBudget && total.m<cfg.monthlyBudget && total.d+cap<=cfg.dailyBudget && total.m+cap<=cfg.monthlyBudget;
  }
  function reserve(cfg,who,topic,inputCap,outputCap,test=false){
    const day=dayOf();
    const cost=(input,output)=>money((cfg.inputPrice*input+cfg.outputPrice*output)/1e6);
    const cap=cost(inputCap,outputCap);
    if(!funds(cfg,cap))return null;
    const row=run('INSERT INTO usage VALUES(?,?,?,?,?,?,?,?,?,?)',day,cfg.model,test?'':who,topic,test?0:1,test?0:1,0,inputCap,outputCap,cap).lastInsertRowid;
    return ({input,output,success=true,rejected=false}={})=>{
      const known=Number.isSafeInteger(input)&&input>=0&&Number.isSafeInteger(output)&&output>=0;
      const a=rejected?0:known?input:inputCap,b=rejected?0:known?output:outputCap;
      run('UPDATE usage SET inputTokens=?,outputTokens=?,cost=?,cloud=?,local=?,model=? WHERE rowid=?',
        a,b,cost(a,b),!test&&success?1:0,!test&&!success?1:0,!success&&rejected&&!test?'本地知识库':cfg.model,row);
    };
  }
  function stats(){
    const day=dayOf(),month=day.slice(0,7);
    const cols=['chats','cloud','local','inputTokens','outputTokens','cost'];
    const sums=cols.map(k=>'COALESCE(sum('+k+'),0) '+k).join(',');
    function period(date){
      const range=date+'%';
      const row=one('SELECT '+sums+' FROM usage WHERE day LIKE ?',range);
      row.visitors=one('SELECT COUNT(DISTINCT visitor) n FROM visits WHERE day LIKE ?',range).n;
      return {...row,cost:money(row.cost),label:date};
    }
    const daily=Array.from({length:30},(_,i)=>period(dayOf(Date.now()-i*86400000)));
    const monthly=Array.from({length:12},(_,i)=>period(new Date(Date.UTC(+day.slice(0,4),+day.slice(5,7)-1-i,1)).toISOString().slice(0,7)));
    const models=all("SELECT model label,COUNT(DISTINCT NULLIF(visitor,'')) visitors,"+sums+" FROM usage WHERE day>=? GROUP BY model ORDER BY chats DESC",month+'-01').map(r=>({...r,cost:money(r.cost)}));
    const topics=all('SELECT topic label,sum(chats) count FROM usage WHERE day>=? AND chats>0 GROUP BY topic ORDER BY count DESC LIMIT 16',month+'-01');
    const clicks=all('SELECT target,count(*) count FROM clicks WHERE day>=? GROUP BY target ORDER BY count DESC LIMIT 20',month+'-01').map(r=>({label:allTargets.get(r.target)?.title||r.target,count:r.count}));
    return {today:daily[0],month:monthly[0],daily,monthly,models,topics,clicks};
  }
  function cleanup(){
    const before=dayOf(Date.now()-398*86400000);
    for(const table of ['usage','visits','clicks','reactions'])run('DELETE FROM '+table+' WHERE day<?',before);
  }
  const editorial=openEditorial({db,run,one,all,dayOf,check,string,allTargets,documents,writeDoc},source);
  cleanup();
  return {db,get,put,visitor,settings,apiKey,setKey,setSettings,defaultIp,setDefaultIp,documents,writeDoc,removeDoc,visit,click,count,local,funds,reserve,stats,cleanup,...editorial};
}
module.exports={openStore,fail,check,string,dayOf,defaults};
