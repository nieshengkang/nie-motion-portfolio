'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {parseRequest}=require('./server.cjs');
const {retrieve}=require('./knowledge.cjs');
const frames=require('./screens.json');
const {payload}=require('./cloud.cjs');
const ask=(question,page='/')=>retrieve(parseRequest({question,page},{maxChars:500}));
test('AI itinerary is independent of irrelevant overlapping tokens',()=>{
  for(const q of ['给我一个只看AI的两分钟路线','给我一个只看 AI 的两分钟路线','Plan a two-minute AI tour']){
    const r=ask(q);
    assert.equal(r.actions[0].href,'/dive/?route=ai');
    assert.doesNotMatch(r.answer,/车辆/);
  }
  assert.equal(ask('只看移动端和三维的路线').actions[0].href,'/dive/?route=linkflow,mochi');
  assert.equal(ask('请打开海底地图').actions[0].href,'/dive/');
  assert.equal(ask('导出我的潜航手记').actions[0].href,'/dive/?log=1');
});
test('all 169 variants resolve to their exact published screens',()=>{
  let count=0;
  for(const f of frames){
    for(const variant of f.file?['']:['ios-day','ios-night','android-night','android-day']){
      const [os,theme]=variant.split('-');
      const page='/cases/'+f.id+'/?view='+f.view+'&shot='+f.shot+(os?'&platform='+os+'&theme='+theme:'');
      const r=ask('这张图在做什么？',page);
      const resolved=new URL(r.actions[0].href,'https://nie.invalid');
      assert.equal(resolved.searchParams.get('shot'),f.shot);
      assert.equal(resolved.searchParams.get('view'),f.view);
      if(os){
        assert.equal(resolved.searchParams.get('platform'),os);
        assert.equal(resolved.searchParams.get('theme'),theme);
      }
      assert.ok(r.answer.includes(f.title),page);
      count++;
    }
  }
  assert.equal(count,169);
});
test('MCP self check and previous screenshot, spoken Chinese, safe fallback',()=>{
  const path='/cases/meeting/?view=mcp';
  assert.equal(ask('这页讲了什么？',path).sources[0].id,'meeting-mcp');
  const r=ask('本机自检通过了吗？',path+'&shot=mcp-topology');
  assert.match(r.answer,/自检前/);
  assert.match(r.actions[1].href,/shot=mcp-config/);
  assert.equal(ask('上一张',path+'&shot=mcp-topology').actions[0].shot,'mcp-config');
  assert.equal(ask('这张图讲什么',path+'&shot=ui').actions[0].shot,'mcp-tools');
  assert.equal(ask('告诉我作者的私人邮箱',path).relevant,false);
});
test('explicit mobile theme, cross-device comparison and both vehicle clips',()=>{
  const night=ask('我想看 iOS 夜间版的手环断连截图');
  assert.match(night.actions[0].href,/platform=ios&theme=night&shot=13/);
  assert.match(ask('显示这一张的日间版本',night.actions[0].href).actions[0].href,/theme=day&shot=13/);
  const compare=ask('帮我对比一下煤球安卓和 iOS 的手环页面');
  assert.equal(compare.actions[0].name,'compare_screens');
  assert.equal(compare.actions[0].shot,'07');
  assert.equal(ask('播放车辆运输录屏').actions[0].clip,'transport');
  assert.equal(ask('点播补货上架录屏').actions[0].clip,'stocking');
});
test('lab preserves approved option IDs, distinguishes design and execution reports',()=>{
  const page='/lab?project=meeting&engine=sdk&model=gpt&trace=fuse&host=vpc';
  const r=ask('我的数据不能出内网，怎么改？',page);
  assert.match(r.answer,/外部服务/);assert.match(r.answer,/追踪/);
  assert.equal(r.actions[0].preset,'private');
  assert.equal(ask('导出方案',page).actions[0].report,'plan');
  assert.equal(ask('导出实验报告',page).actions[0].report,'run');
  assert.equal(ask('运行样例',page).actions[0].run,true);
  const p=payload({style:'brief'}, {question:'请解释',lang:'zh',context:[]},r);
  assert.equal(p.tools[0].function.name,'configure_lab');
  assert.deepEqual(p.tools[0].function.parameters.properties.id.enum,['0']);
});
