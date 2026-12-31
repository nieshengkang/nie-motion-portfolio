'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {openStore}=require('./storage.cjs');
const kb=require('./knowledge.cjs');
const {release}=require('./editorial.cjs');

function fixture(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nie-editorial-'));
  const source=structuredClone(release());
  let store;
  function open(){
    store?.db.close();
    store=openStore(dir,kb,source);
    return store;
  }
  t.after(()=>{store.db.close();fs.rmSync(dir,{recursive:true,force:true});});
  open();
  const find=id=>store.editorial().drafts.find(d=>d.id===id);
  const apply=(draft,action,extra={})=>store.review({id:draft.id,revision:draft.revision,action,...(draft.saved||draft.proposed),...extra});
  return {source,get store(){return store;},find,apply,open};
}
test('startup stages each public project and month once, preserving local work',t=>{
  const {source,store,find,apply,open}=fixture(t);
  assert.deepEqual(store.reports(),[]);
  assert.equal(store.documents().length,kb.knowledge.length);
  assert.ok(store.editorial().drafts.every(x=>x.status==='pending'));
  const item=find('project-meeting');
  const n=store.editorial().drafts.length;
  apply(item,'save',{body:'保留已编辑版本'});
  assert.throws(()=>apply(item,'publish'),/刷新/);
  assert.equal(open().editorial().drafts.length,n);
  assert.equal(find(item.id).revision,item.revision+1);
  const current=source.projects.find(p=>p.key==='meeting');
  current.shots[0].text='案例有了新的公开图注。';
  current.events.unshift(['2027-01-02','作品站更新','新工作台']);
  assert.equal(open().editorial().drafts.length,n+1);
  const fresh=find(item.id);
  assert.match(fresh.proposed.body,/新的公开图注/);
  assert.match(fresh.proposed.body,/新工作台/);
  assert.equal(fresh.saved.body,'保留已编辑版本');
  assert.equal(find('report-2027-01').status,'pending');
  apply(fresh,'reject');
  open();
  assert.equal(find(item.id).status,'rejected');
  apply(find(item.id),'restore');
  assert.equal(find(item.id).saved.body,'保留已编辑版本');
});

test('publishing a draft never silently rewrites library edits or duplicates the publication',t=>{
  const {source,store,find,apply,open}=fixture(t);
  const item=find('project-linkflow');
  apply(item,'publish');
  const k=find(item.id).current;
  assert.ok(k.active);
  assert.equal(store.documents().length,kb.knowledge.length+1);
  store.writeDoc({...k,body:'人工校准的条目',active:false});
  source.projects.find(p=>p.key==='linkflow').stack+=' 新的说明。';
  open();
  const updated=find(item.id);
  assert.equal(updated.status,'pending');
  assert.equal(updated.current.body,'人工校准的条目');
  assert.equal(updated.current.active,false);
  assert.throws(()=>apply(updated,'publish'),/替换/);
  assert.throws(()=>apply(updated,'publish',{replace:true,current:k}),/刷新/);
  apply(updated,'publish',{replace:true,current:updated.current});
  assert.match(find(item.id).current.body,/新的说明/);
  assert.equal(find(item.id).current.id,k.id);
  assert.equal(open().documents().length,kb.knowledge.length+1);
});

test('only approved month content is public, private revisions can be rejected or withdrawn',t=>{
  const {source,store,find,apply,open}=fixture(t);
  const item=store.editorial().drafts.find(d=>d.category==='report');
  const selected=source.projects.find(p=>p.events.some(e=>e[0].startsWith(item.month)));
  apply(item,'publish',{body:'已发布的月报'});
  const publicCopy=[{month:item.month,title:item.proposed.title,body:'已发布的月报'}];
  assert.deepEqual(store.reports(),publicCopy);
  selected.events.unshift([item.month+'-01','产品开发','某个新进展']);
  const updated=open();
  assert.equal(find(item.id).status,'pending');
  assert.deepEqual(updated.reports(),publicCopy);
  apply(find(item.id),'save',{body:'待确认事项'});
  apply(find(item.id),'reject');
  assert.deepEqual(updated.reports(),publicCopy);
  apply(find(item.id),'restore');
  apply(find(item.id),'publish',{replace:true});
  assert.equal(updated.reports()[0].body,'待确认事项');
  apply(find(item.id),'withdraw');
  assert.deepEqual(updated.reports(),[]);
  assert.equal(find(item.id).saved.body,'待确认事项');
});

test('aggregate reactions use public target and screenshot IDs only',t=>{
  const {store}=fixture(t);
  const bad='unpublished query text';
  store.feedback({target:'meeting',shot:'mcp-topology',type:'wrong'});
  store.feedback({target:'meeting-mcp',shot:'mcp-topology',type:'miss'});
  store.feedback({target:'meeting-mcp',shot:'mcp-topology',type:'wrong'});
  store.feedback({target:'mochi-band',shot:'08',type:'helpful'});
  store.feedback({target:'dive',type:'export'});
  store.feedback({target:'linkflow',type:'start'});
  store.feedback({target:'meeting-mcp',shot:bad,type:'gap'});
  assert.throws(()=>store.feedback({target:'meeting',type:'wrong',text:bad}));
  assert.throws(()=>store.feedback({target:bad,type:'helpful'}));
  assert.throws(()=>store.feedback({target:'mochi',type:bad}));
  const stats=store.editorial();
  assert.equal(JSON.stringify(stats).includes(bad),false);
  assert.deepEqual(stats.totals,{helpful:1,wrong:2,miss:1,gap:1});
  assert.equal(stats.feedback[0].shot,'mcp-topology');
  assert.equal(stats.feedback[0].target,'meeting-mcp');
  assert.equal(stats.feedback[0].wrong,2);
  assert.equal(stats.feedback.find(r=>r.target==='mochi-band').shot,'08');
  assert.equal(stats.funnel[0].start,1);
  assert.equal(stats.funnel[1].export,1);
  const counters=store.db.prepare('SELECT * FROM reactions').all();
  assert.ok(counters.every(x=>!Object.hasOwn(x,'visitor')));
  assert.equal(JSON.stringify(counters).includes(bad),false);
  store.db.exec("UPDATE reactions SET day='2000-01-01'");
  store.cleanup();
  assert.equal(store.editorial().feedback.length,0);
});
