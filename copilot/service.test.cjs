'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {start}=require('./server.cjs');
const {makeHash}=require('./access.cjs');
const {openStore}=require('./storage.cjs');
const kb=require('./knowledge.cjs');

const random=()=>randomBytes(20).toString('hex');
const origin='http://127.0.0.1';
async function fixture(t,fetcher=async()=>{throw Error('unexpected provider request');}){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nie-test-'));
  const password=random();
  const seed=openStore(dir,kb);
  seed.put('password',await makeHash(password));
  seed.db.close();
  const app=await start({dir,origin,fetcher});
  t.after(async()=>{await app.close();fs.rmSync(dir,{recursive:true,force:true});});
  let cookie='';
  async function request(route,body,extra={}){
    const res=await fetch('http://127.0.0.1:'+app.port+'/nie-api/'+route,{
      method:body?'POST':'GET',body:body&&JSON.stringify(body),
      headers:{origin,'Content-Type':'application/json','X-NIE-Admin':'1',cookie,...extra}});
    if(route==='admin/login'&&res.ok)cookie=res.headers.get('set-cookie').split(';')[0];
    return res;
  }
  async function chat(question,options={}){
    const res=await request('chat',{question,...options});
    assert.equal(res.status,200);
    assert.match(res.headers.get('content-type'),/event-stream/);
    return (await res.text()).trim().split('\n\n').map(s=>JSON.parse(s.slice(6)));
  }
  async function login(){
    const res=await request('admin/login',{password});
    assert.equal(res.status,200);
    assert.match(res.headers.get('set-cookie'),/HttpOnly; SameSite=Strict/);
  }
  return {request,chat,password,login,store:app.store};
}
function simulatedStream(...deltas){
  const chunks=deltas.map(delta=>({choices:[{delta}]}));
  chunks.push({choices:[],usage:{prompt_tokens:126,completion_tokens:22}});
  const buf=Buffer.from(chunks.map(c=>'data: '+JSON.stringify(c)+'\r\n\r\n').join('')+'data: [DONE]\n\n');
  return new Response(new ReadableStream({start(controller){
    for(let i=0;i<buf.length;i+=5)controller.enqueue(buf.subarray(i,i+5));
    controller.close();
  }}),{headers:{'content-type':'text/event-stream'}});
}

test('local guide, privacy, access control, knowledge edits and current-day counts',async t=>{
  const {request,chat,password,login}=await fixture(t);
  const dashboard=()=>request('admin/dashboard');
  assert.equal((await dashboard()).status,401);
  assert.equal((await request('info')).status,200);
  assert.equal((await (await request('info')).json()).online,false);
  assert.equal((await request('chat',{question:'MCP'},{origin:'https://example.org'})).status,403);
  assert.equal((await request('chat',{question:'a'.repeat(501)})).status,400);
  const first=await chat('小聆的 MCP 怎么用？');
  assert.equal(first.at(-1).mode,'local');
  const card=first.at(-1).cards[0];
  assert.equal(card.href,'/cases/meeting/?view=mcp');
  assert.equal((await request('click',{id:card.id})).status,200);
  await request('click',{id:card.id});
  const next=await chat('费用呢？',{page:card.href,context:[{role:'user',content:'小聆的 MCP 怎么用？'},{role:'assistant',content:first[1].text}]});
  assert.equal(next.at(-1).cards[0].href,'/cases/meeting/?view=costs');
  await login();
  const dash=await (await dashboard()).json();
  assert.equal(dash.stats.today.chats,2);
  assert.equal(dash.stats.today.local,2);
  assert.equal(dash.stats.clicks[0].count,1);
  assert.equal(dash.stats.today.visitors,1);
  assert.ok(!JSON.stringify(dash).includes('小聆的 MCP 怎么用？'));
  assert.equal((await request('admin/test',{})).status,400);
  const doc={title:'新增案例条目',body:'这是本次联调添加的条目',keywords:'灯塔示例',active:true,target:card.id};
  const {id}=await (await request('admin/knowledge',doc)).json();
  assert.ok(id);
  assert.match((await chat('灯塔示例'))[1].text,/本次联调/);
  assert.equal((await request('admin/knowledge',{...doc,id,active:false})).status,200);
  assert.doesNotMatch((await chat('灯塔示例'))[1].text,/本次联调/);
  assert.equal((await request('admin/delete',{id})).status,200);
  assert.equal((await request('admin/password',{password,newPassword:random()})).status,200);
  assert.equal((await dashboard()).status,401);
});

test('streaming, approved tool IDs, usage, per-user limits and fallback on provider outage',async t=>{
  const key=random(), calls=[];
  const {request,chat,login,store}=await fixture(t,async(url,init)=>{
    assert.equal(url,'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions');
    assert.equal(init.headers.Authorization,'Bearer '+key);
    const body=JSON.parse(init.body);
    calls.push(body);
    if(calls.length===1)return simulatedStream({content:'OK'});
    if(calls.length===2)return simulatedStream(
      {tool_calls:[{index:0,id:'call_1',function:{name:'show_case',arguments:'{"id":"meeting'}}]},
      {tool_calls:[{index:0,function:{arguments:'-mcp"}'}}]});
    if(calls.length===3)return simulatedStream({content:'小聆'},{content:'的工具'});
    if(calls.length===4)return new Response(null,{status:429});
    throw Error('unexpected call');
  });
  await login();
  assert.ok((await request('admin/settings',{apiKey:key,perDay:3})).ok);
  assert.equal((await (await request('info')).json()).online,false);
  assert.ok((await request('admin/settings',{priceConfirmed:true})).ok);
  assert.equal((await (await request('info')).json()).online,true);
  assert.equal((await request('admin/test',{})).status,200);
  const answer=await chat('带我看小聆的 MCP');
  assert.equal(answer.at(-1).mode,'cloud');
  assert.equal(answer.at(-1).cards[0].id,'meeting-mcp');
  assert.equal(answer.slice(1,-1).map(x=>x.text).join(''),'小聆的工具');
  assert.equal(calls[2].messages.at(-1).role,'tool');
  assert.equal(calls[1].stream_options.include_usage,true);
  const failure=await chat('iOS 登录页面在哪？');
  assert.ok(failure.some(x=>x.type==='reset'));
  assert.equal(failure.at(-1).mode,'local');
  assert.equal(failure.at(-1).cards[0].href,'/cases/mochi/?view=login&platform=ios');
  assert.equal((await chat('仓储货架'))[0].mode,'local');
  assert.equal(calls.length,4);
  assert.equal((await request('chat',{question:'还有吗'})).status,429);
  const dashboard=await (await request('admin/dashboard')).json();
  assert.equal(dashboard.settings.keySet,true);
  assert.equal(JSON.stringify(dashboard).includes(key),false);
  assert.equal(store.get('settings').includes(key),false);
  const {today}=dashboard.stats;
  assert.equal(today.chats,3);
  assert.equal(today.cloud,1);
  assert.equal(today.local,2);
  assert.equal(today.inputTokens,378);
  assert.equal(today.outputTokens,66);
  assert.equal(today.cost,0.0004344);
  assert.ok((await request('admin/settings',{region:'singapore'})).ok);
  assert.equal((await (await request('info')).json()).online,false);
});

test('reserves before requests, limits spending and refuses unknown navigation targets',async t=>{
  let count=0;
  const {store,chat,request}=await fixture(t,async()=>{
    count++;
    return simulatedStream({tool_calls:[{id:'call_2',function:{name:'show_case',arguments:'{"id":"other-site"}'}}]});
  });
  store.setSettings({apiKey:random(),priceConfirmed:true,dailyBudget:0.001,monthlyBudget:1,perMinute:2});
  const settle=store.reserve(store.settings(),'','连接测试',1000,100,true);
  assert.ok(settle);
  assert.equal(store.reserve(store.settings(),'','连接测试',1,10,true),null);
  assert.equal((await chat('Show the trucks',{lang:'en'})).at(-1).mode,'local');
  assert.equal(count,0);
  settle({rejected:true});
  store.setSettings({dailyBudget:5});
  const result=await chat('运输车辆');
  assert.equal(count,1);
  assert.equal(result.at(-1).mode,'local');
  assert.doesNotMatch(JSON.stringify(result),/other-site/);
  assert.equal((await request('chat',{question:'煤球'})).status,429);
});
