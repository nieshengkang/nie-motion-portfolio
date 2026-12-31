'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const kb=require('./knowledge.cjs');
const {parseRequest}=require('./server.cjs');
const ask=(question,ipTheme,lang='zh')=>kb.retrieve(parseRequest({question,ipTheme,lang},{maxChars:500}));
test('character selection is an explicit client-side action for either theme',()=>{
  for(const ip of ['mint','reef']){
    for(const q of ['我想换成海绵宝宝','切换到男生IP','怎么换形象','我想切换主题','Switch to Mint Bug']){
      const r=ask(q,ip);
      assert.equal(r.direct,true);
      assert.equal(r.actions[0].name,'choose_ip');
      assert.equal(r.actions[0].href,'/');
      assert.ok(r.answer.includes(ip==='reef'?'海底工作室':'薄荷故障'));
    }
    assert.ok(ask('煤球怎么切换夜间主题',ip).actions?.[0]?.name!=='choose_ip');
  }
  assert.equal(ask('change character','mint','en').actions[0].title,'Choose character');
});
test('both topic vocabularies work without changing the published library',()=>{
  const original=JSON.stringify(kb.knowledge);
  for(const q of ['探索地图','海底地图','Open the exploration map']){
    assert.equal(ask(q,'mint').actions[0].title,'打开探索地图');
    assert.equal(ask(q,'reef').actions[0].title,'打开海底地图');
  }
  assert.match(ask('我要看潜航手记','mint').answer,/探索手记/);
  assert.match(ask('探索手记','reef').answer,/潜航手记/);
  assert.equal(ask('Open the explorer log','mint','en').actions[0].href,'/dive/?log=1');
  assert.equal(JSON.stringify(kb.knowledge),original);
});
