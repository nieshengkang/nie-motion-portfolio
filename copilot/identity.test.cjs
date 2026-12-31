'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {openStore}=require('./storage.cjs');
const {makeHash}=require('./access.cjs');
const {start}=require('./server.cjs');
const kb=require('./knowledge.cjs');

test('an existing portfolio defaults to mint and keeps its content when appearance changes',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nie-appearance-'));
  let store=openStore(dir,kb);
  t.after(()=>{store.db.close();fs.rmSync(dir,{recursive:true,force:true});});
  store.setSettings({maxChars:420,dailyBudget:3,apiKey:randomBytes(24).toString('hex')});
  const settings=store.settings(),key=store.apiKey();
  for(const draft of store.editorial().drafts){
    store.review({id:draft.id,revision:draft.revision,action:'publish',...draft.proposed});
  }
  const docs=store.documents(),reports=store.reports();
  assert.equal(store.defaultIp(),'mint');
  store.setDefaultIp('reef');
  store.db.close();
  store=openStore(dir,kb);
  assert.equal(store.defaultIp(),'reef');
  assert.deepEqual(store.settings(),settings);
  assert.ok(store.apiKey()===key);
  assert.deepEqual(store.documents(),docs);
  assert.deepEqual(store.reports(),reports);
  assert.ok(store.editorial().drafts.every(d=>d.status==='approved'));
  store.setSettings({welcome:'欢迎',defaultIp:'mint'});
  assert.equal(store.defaultIp(),'reef');
  store.setDefaultIp('mint');
  assert.equal(store.settings().welcome,'欢迎');
  assert.ok(store.apiKey()===key);
});

test('only administrators may change the default IP, which is served before first paint',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nie-appearance-http-'));
  const password=randomBytes(20).toString('hex'),origin='http://127.0.0.1';
  const seed=openStore(dir,kb);
  seed.put('password',await makeHash(password));
  seed.db.close();
  const app=await start({dir,origin});
  t.after(async()=>{await app.close();fs.rmSync(dir,{recursive:true,force:true});});
  const base=origin+':'+app.port+'/nie-api/';
  let cookie='';
  const get=route=>fetch(base+route,{headers:{cookie}});
  const post=(route,body)=>fetch(base+'admin/'+route,{
    method:'POST',body:JSON.stringify(body),headers:{origin,cookie,'X-NIE-Admin':'1','Content-Type':'application/json'}
  });
  const checkPublic=async expected=>{
    const script=await get('identity.js');
    assert.equal(script.status,200);
    assert.match(script.headers.get('content-type'),/^application\/javascript/);
    assert.equal(script.headers.get('cache-control'),'no-store');
    assert.equal(await script.text(),'window.NIE_DEFAULT_IP="'+expected+'";');
  };
  await checkPublic('mint');
  assert.equal(app.store.stats().today.visitors,0);
  assert.equal((await post('appearance',{defaultIp:'reef'})).status,401);
  const login=await post('login',{password});
  assert.equal(login.status,200);
  cookie=login.headers.get('set-cookie').split(';')[0];
  for(const body of [{},{defaultIp:42},{defaultIp:'other'},{defaultIp:'reef',model:'qwen-turbo'}]){
    assert.equal((await post('appearance',body)).status,400);
  }
  await checkPublic('mint');
  for(const defaultIp of ['reef','mint']){
    const result=await post('appearance',{defaultIp});
    assert.deepEqual(await result.json(),{ok:true,defaultIp});
    await checkPublic(defaultIp);
    assert.equal((await (await get('info')).json()).defaultIp,defaultIp);
    assert.equal((await (await get('admin/dashboard')).json()).defaultIp,defaultIp);
  }
});
