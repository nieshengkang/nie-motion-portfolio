'use strict';
require('reflect-metadata');
const { NestFactory }=require('@nestjs/core');
const { Controller, Get, Post, Req, Res, Module }=require('@nestjs/common');
const path=require('node:path');
const {openStore,fail,check,string}=require('./storage.cjs');
const {createAccess,makeHash}=require('./access.cjs');
const cloud=require('./cloud.cjs');
const kb=require('./knowledge.cjs');
const routes=['GET identity.js','GET info','GET reports','POST feedback','POST click','POST chat','GET admin/dashboard','POST admin/appearance','POST admin/editorial','POST admin/login','POST admin/logout',
  'POST admin/password','POST admin/settings','POST admin/test','POST admin/knowledge','POST admin/delete'];
function parseRequest(raw,cfg){
  const question=string(raw.question,1,cfg.maxChars,'提问');
  const lang=raw.lang==='en'?'en':'zh';
  if(cloud.risk.test(question))fail(lang==='en'?'Please remove credentials and private details.':'请移除密钥、密码等敏感内容后重试。');
  const context=(Array.isArray(raw.context)?raw.context:[]).slice(-12)
    .filter(x=>x&&['user','assistant'].includes(x.role)&&typeof x.content==='string'&&!cloud.risk.test(x.content))
    .map(x=>({role:x.role,content:x.content.slice(0,800)}));
  let page='/';
  if(typeof raw.page==='string'&&/^\/(?!\/)/.test(raw.page)&&raw.page.length<500){
    const url=new URL(raw.page,'https://nieshengkang.cn');
    const safe=new URLSearchParams();
    for(const k of ['view','theme','platform','project','shelf','shot','model','engine','search','tools','memory','trace','policy','host']){
      const v=url.searchParams.get(k);
      if(v&&/^[a-z0-9_-]{1,32}$/.test(v))safe.set(k,v);
    }
    page=url.pathname+(safe.size?'?'+safe:'');
  }
  return {question,context,lang,page,ipTheme:raw.ipTheme==='mint'?'mint':'reef'};
}
function events(res){
  res.status(200);
  res.set({'Content-Type':'text/event-stream; charset=utf-8','X-Accel-Buffering':'no','Cache-Control':'no-store, no-transform'});
  res.flushHeaders();
  return event=>{if(!res.destroyed&&!res.writableEnded)res.write('data: '+JSON.stringify(event)+'\n\n');};
}
function makeHandler(store,{origin,fetcher}){
  const secure=origin.startsWith('https://');
  const access=createAccess(store,secure);
  const cleanup=setInterval(()=>{access.cleanup();store.cleanup();},3600000);
  cleanup.unref();
  let concurrency=0,pauseUntil=0;
  const online=cfg=>cloud.ready(cfg,store.apiKey())&&store.funds(cfg)&&Date.now()>=pauseUntil;
  async function handle(route,req,res){
    res.set({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    if(route==='identity.js'){
      // Runs in the page head before first paint. No analytics or model access.
      return res.type('application/javascript').send('window.NIE_DEFAULT_IP='+JSON.stringify(store.defaultIp())+';');
    }
    const addr=secure?req.headers['x-real-ip']:req.socket.remoteAddress;
    const who=store.visitor(String(addr||'local'));
    const raw=req.body||{};
    if(req.method==='POST'){
      if(req.headers.origin!==origin||!req.is('application/json'))fail('仅接受本站请求',403);
      check(raw&&typeof raw==='object'&&!Array.isArray(raw),'请求格式无效');
    }
    if(route.startsWith('admin/')){
      if(req.method==='POST'&&req.headers['x-nie-admin']!=='1') fail('管理请求无效',403);
      const action=route.slice(6);
      if(await access.authorize(action,req,res,who,raw))return res.status(200).json({ok:true});
      const cfg=store.settings();
      switch(action){
        case 'dashboard':
          return res.json({defaultIp:store.defaultIp(),settings:{...cfg,keySet:!!store.apiKey()},stats:store.stats(),editorial:store.editorial(),knowledge:store.documents(),targets:kb.targets.map(({id,title,href})=>({id,title,href}))});
        case 'appearance':
          check(Object.keys(raw).every(k=>k==='defaultIp'),'请仅提交默认主题');
          store.setDefaultIp(raw.defaultIp);
          return res.status(200).json({ok:true,defaultIp:store.defaultIp()});
        case 'editorial':return res.json({ok:true,...store.review(raw)});
        case 'settings':
          store.setSettings(raw);pauseUntil=0;break;
        case 'knowledge':
          return res.status(200).json({ok:true,id:store.writeDoc(raw)});
        case 'delete':
          store.removeDoc(raw.id);break;
        case 'test': {
          access.limit('test:'+who,4);
          check(store.apiKey(),'请先保存百炼 API Key');
          check(cfg.priceConfirmed,'请先确认模型单价');
          const result=await cloud.testConnection(store,cfg,store.apiKey(),fetcher);
          if(result.error){pauseUntil=Date.now()+90000;fail(result.error,502);}
          pauseUntil=0;
          return res.status(200).json(result);
        }
        default:fail('找不到操作',404);
      }
      return res.status(200).json({ok:true});
    }
    const cfg=store.settings();
    if(route==='reports')return res.json({reports:store.reports()});
    if(route==='feedback'){
      access.limit('fb:'+who,60);
      store.feedback(raw);
      return res.json({ok:true});
    }
    if(route==='info'){
      access.limit('info:'+who,80);
      store.visit(who);
      return res.json({welcome:cfg.welcome,online:online(cfg),maxChars:cfg.maxChars,defaultIp:store.defaultIp()});
    }
    if(route==='click'){
      access.limit('click:'+who,40);
      store.click(raw.id,who);
      return res.status(200).json({ok:true});
    }
    const request=parseRequest(raw,cfg);
    access.limit('q:'+who,cfg.perMinute);
    if(store.count(who)>=cfg.perDay)fail(request.lang==='en'?'Daily question limit reached. Please try again tomorrow.':'今日提问次数已用完，明天再来吧。',429);
    store.visit(who);
    const match=kb.retrieve({...request,documents:store.documents().filter(d=>d.active)});
    if(!match.relevant)store.feedback({target:kb.pageInfo(request.page).destination||'home',type:'gap'});
    // Count the matched public subject, never the visitor's wording.
    if(match.relevant&&match.topic!=='项目对比'&&match.topic!=='问候'&&match.sources[0]?.title)
      match.topic=match.sources[0].title;
    const send=events(res);
    const abort=new AbortController();
    res.on('close',()=>abort.abort());
    const signal=AbortSignal.any([abort.signal,AbortSignal.timeout(33000)]);
    try{
      let result=false;
      if(match.relevant&&!match.direct&&match.sources.length&&online(cfg)&&concurrency<4){
        concurrency++;
        try {
          result=await cloud.answer({store,cfg,key:store.apiKey(),who,request,match,signal,send,fetcher});
          if(result==='fallback'&&!abort.signal.aborted)pauseUntil=Date.now()+30000;
        } finally {concurrency--;}
      }
      if(result===true)return;
      if(!result){
        store.local(who,match.topic);
        send({type:'start',mode:'local'});
      }
      send({type:'delta',text:match.answer});
      send({type:'done',mode:'local',cards:match.cards,suggestions:match.suggestions,actions:match.actions});
    } finally {res.end();}
  }
  return {handle,close:()=>clearInterval(cleanup)};
}
async function start({dir,origin,port=0,fetcher,logger=false}) {
  const store=openStore(dir,kb);
  if(!store.get('password'))throw Error('Initialize the administrator password before starting.');
  const service=makeHandler(store,{origin,fetcher});
  class Api {}
  for (const entry of routes) {
    const [method,route]=entry.split(' ');
    const name=route.replace('/','_');
    Api.prototype[name]=async function(req,res){
      try{await service.handle(route,req,res);}
      catch(e){
        if(!res.headersSent)res.status(e.publicStatus||500).json({error:e.publicStatus?e.message:'服务暂时不可用，请稍后再试'});
        else if(!res.writableEnded)res.end();
        if(!e.publicStatus)console.error('Failed request:',route,e.name);
      }
    };
    Req()(Api.prototype,name,0);
    Res()(Api.prototype,name,1);
    (method==='GET'?Get:Post)(route)(Api.prototype,name,Object.getOwnPropertyDescriptor(Api.prototype,name));
  }
  Controller('nie-api')(Api);
  class Copilot {}
  Module({controllers:[Api]})(Copilot);
  const app=await NestFactory.create(Copilot,{logger,bodyParser:false});
  app.getHttpAdapter().getInstance().disable('x-powered-by');
  app.useBodyParser('json',{limit:'48kb'});
  await app.listen(port,'127.0.0.1');
  return {store,port:app.getHttpServer().address().port,close:async()=>{service.close();await app.close();store.db.close();}};
}
if(require.main===module){
  (async()=>{
    process.umask(0o077);
    const dir=process.env.NIE_DATA||'/var/lib/nie-copilot';
    if(process.argv.includes('--init')||process.argv.includes('--reset-admin')){
      const store=openStore(dir,kb);
      if(store.get('password')&&!process.argv.includes('--reset-admin'))throw Error('Administrator exists');
      const chunks=[];
      for await(const chunk of process.stdin)chunks.push(chunk);
      const pwd=Buffer.concat(chunks).toString('utf8').trim();
      check(pwd.length>=14&&pwd.length<=128,'Invalid password length');
      store.put('password',await makeHash(pwd));
      store.db.close();
      return;
    }
    const instance=await start({dir:path.resolve(dir),port:parseInt(process.env.NIE_PORT||'18741',10),origin:process.env.NIE_ORIGIN||'https://nieshengkang.cn'});
    for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>instance.close().then(()=>process.exit(0)));
  })().catch(e=>{console.error('NIE service:',e.message);process.exit(1);});
}
module.exports={start,parseRequest};
