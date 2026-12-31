'use strict';

const frames=require('./screens.json');
const snapshot=require('./editorial.json');
function release(){
  return {projects:snapshot.projects.map(p=>({
    ...p,shots:frames.filter(f=>f.id===p.key).map(({shot,view,title,text,ios})=>({key:shot,view,title,text,ios}))
  }))};
}
const eventTypes=new Set(['helpful','miss','wrong','gap','start','change','proof','case','complete','export']);
const feedbackTypes=new Set(['helpful','miss','wrong','gap']);
const label=(key,p)=>key==='meeting'?'小聆':key==='mochi'?'煤球':p.name;
const highlights={
  meeting:['mcp-tools','counter','usage-prices'],linkflow:['vehicle-receipt','tracking','rack-occupancy'],
  coding:['branches','design','ui'],mochi:['13','08','bedtime']
};

function composeProject(p,previous){
  const old=new Map(previous?.shots?.map(x=>[x.key,x]));
  const shots=new Map(p.shots.map(x=>[x.key,x]));
  const edits=previous?p.shots.filter(s=>JSON.stringify(old.get(s.key))!==JSON.stringify(s)):[];
  const choices=[...new Set([...edits,...(highlights[p.key]||[]).map(k=>shots.get(k)),...p.shots])].filter(Boolean);
  const name=label(p.key,p);
  const recent=p.events.slice(0,3).map(([date,group,text])=>date+' · '+group+'　'+text);
  const excerpts=choices.slice(0,3).map(s=>'《'+s.title+'》'+s.text+(s.ios?' '+s.ios:''));
  const note=p.key==='meeting'?'评审助手是研发预览。':p.key==='mochi'?'手环连接和健康授权为交互稿。':'';
  const heading=p.title.startsWith(name)?p.title:name+' · '+p.title;
  const body=[heading+'。'+note,...excerpts,p.stack,...recent].filter(Boolean).join('\n');
  return {title:name+' · 案例看点与近期进展',body:body.slice(0,1800),keywords:name+'看点,'+name+'近况,'+name+'路线导览',target:p.key};
}
function composeMonth(month,entries){
  const groups=new Map();
  for(const [project,date,kind,text] of entries){
    if(!groups.has(project))groups.set(project,[]);
    groups.get(project).push(date.slice(5).replace('-',' 月 ')+' 日 · '+kind+'　'+text);
  }
  const sections=[...groups].map(([name,rows])=>name+'\n'+rows.join('\n'));
  return {
    title:month.slice(0,4)+' 年 '+Number(month.slice(5))+' 月 · 工作室开发月报',
    body:['本月 '+groups.size+' 个项目共记录 '+entries.length+' 项进展。',...sections].join('\n\n').slice(0,12000)
  };
}

function openEditorial({db,run,one,all,dayOf,check,string,allTargets,documents,writeDoc},source=release()){
  db.exec(`CREATE TABLE IF NOT EXISTS editions(
    id TEXT PRIMARY KEY, category TEXT NOT NULL, month TEXT NOT NULL, source TEXT NOT NULL,
    proposed TEXT NOT NULL, saved TEXT, status TEXT NOT NULL, revision INTEGER NOT NULL, updated TEXT NOT NULL,
    docId TEXT, live TEXT);
    CREATE TABLE IF NOT EXISTS reactions(
      day TEXT NOT NULL, target TEXT NOT NULL, shot TEXT NOT NULL, type TEXT NOT NULL, count INTEGER NOT NULL,
      PRIMARY KEY(day,target,shot,type));`);

  function atomic(fn){
    db.exec('BEGIN IMMEDIATE');
    try{
      const result=fn();
      db.exec('COMMIT');
      return result;
    }catch(err){db.exec('ROLLBACK');throw err;}
  }
  function sync(id,category,month,raw,compose){
    const item=one('SELECT source FROM editions WHERE id=?',id);
    const serialized=JSON.stringify(raw);
    if(item?.source===serialized)return;
    const proposal=compose(item&&JSON.parse(item.source));
    // A source update creates a pending revision. Keep the editor's saved
    // text and the existing publication until an explicit new approval.
    run(`INSERT INTO editions(id,category,month,source,proposed,status,revision,updated)
      VALUES(?,?,?,?,?,'pending',1,?)
      ON CONFLICT(id) DO UPDATE SET source=excluded.source,proposed=excluded.proposed,
      status='pending',revision=revision+1,updated=excluded.updated`,
      id,category,month,serialized,JSON.stringify(proposal),dayOf());
  }
  const screens=new Map();
  const months=new Map();
  atomic(()=>{
    for(const project of source.projects){
      const {key,shots,events}=project;
      if(!allTargets.has(key))continue;
      for(const s of shots)screens.set(key+'/'+s.key,s);
      sync('project-'+key,'knowledge','',project,old=>composeProject(project,old));
      for(const [date,kind,text] of events){
        const month=date.slice(0,7);
        if(!months.has(month))months.set(month,[]);
        months.get(month).push([label(key,project),date,kind,text]);
      }
    }
    for(const [month,entries] of months)
      sync('report-'+month,'report',month,entries,()=>composeMonth(month,entries));
  });

  function feedback(raw){
    const {type,target,shot=''}=raw;
    check(Object.keys(raw).every(k=>['target','type','shot'].includes(k))&&eventTypes.has(type),'无效反馈类型');
    check(allTargets.has(target)||target==='dive','无效反馈目标');
    // Accept only a released screen ID. Never log free text, fragments or URLs.
    check(typeof shot==='string','无效画面');
    const project=target.split('-')[0];
    const frame=screens.get(project+'/'+shot);
    const chapter=project+'-'+frame?.view;
    const destination=frame&&allTargets.has(chapter)&&!target.startsWith(chapter+'-')?chapter:target;
    run(`INSERT INTO reactions VALUES(?,?,?,?,1)
      ON CONFLICT(day,target,shot,type) DO UPDATE SET count=count+1`,dayOf(),destination,frame?.key||'',type);
  }
  function aggregates(){
    const month=dayOf().slice(0,7);
    const bins=new Map(),funnel={},totals={helpful:0,miss:0,wrong:0,gap:0};
    const items=all(`SELECT target,shot,type,sum(count) AS n FROM reactions WHERE day>=? GROUP BY target,shot,type`,month+'-01');
    for(const {target,shot,type,n} of items){
      const primary=target.split('-')[0];
      const name=allTargets.get(target)?.title||(target==='dive'?'海底地图':target);
      if(feedbackTypes.has(type)){
        const id=target+'/'+shot;
        const screen=screens.get(primary+'/'+shot);
        const label=name+(shot?' · '+(screen?.title||shot):'');
        if(!bins.has(id))bins.set(id,{label,target,shot,view:screen?.view||'',helpful:0,miss:0,wrong:0,gap:0});
        bins.get(id)[type]+=n;
        totals[type]+=n;
      }else{
        const key=allTargets.has(primary)?primary:target;
        if(!Object.hasOwn(funnel,key))funnel[key]={label:allTargets.get(key)?.title||name,start:0,change:0,proof:0,case:0,complete:0,export:0};
        funnel[key][type]+=n;
      }
    }
    const deficits=x=>x.wrong+x.gap+x.miss;
    return {month,totals,feedback:[...bins.values()].sort((a,b)=>deficits(b)-deficits(a)||b.wrong-a.wrong||b.helpful-a.helpful),
      funnel:Object.values(funnel).sort((a,b)=>b.start-a.start)};
  }
  const reports=()=>all("SELECT month,live FROM editions WHERE category='report' AND live IS NOT NULL ORDER BY month DESC LIMIT 24")
    .map(({month,live})=>({month,...JSON.parse(live)}));
  function published(row,docs){
    return row.category==='report'?(row.live&&JSON.parse(row.live)):docs.get(row.docId)||null;
  }
  function editorial(){
    const docs=new Map(documents().map(d=>[d.id,d]));
    const rows=all(`SELECT id,category,month,proposed,saved,status,revision,updated,docId,live
      FROM editions ORDER BY status='pending' DESC,updated DESC,month DESC,id`);
    const drafts=rows.map(row=>{
      const {id,category,month,status,revision,updated,proposed,saved}=row;
      const current=published(row,docs);
      return {id,category,month,status,revision,updated,current,proposed:JSON.parse(proposed),
        saved:saved?JSON.parse(saved):null};
    });
    return {drafts,...aggregates()};
  }
  function review(raw){
    return atomic(()=>{
      const {id,action,revision}=raw;
      check(typeof id==='string'&&['save','publish','reject','withdraw','restore'].includes(action),'无效审核操作');
      const item=one('SELECT * FROM editions WHERE id=?',id);
      check(item&&item.revision===revision,'草稿已更新，请刷新后重新审核');
      const isReport=item.category==='report';
      let {status,saved,docId,live}=item;
      if(action==='withdraw'){
        check(isReport&&live,'当前月份没有已发布的月报');
        if(status==='approved'){saved=live;status='pending';}
        live=null;
      }else if(action==='reject'){
        check(status==='pending','只能驳回待审核的草稿');
        status='rejected';
      }else if(action==='restore'){
        check(status!=='pending','该草稿已在审核列表中');
        if(status==='approved')saved=JSON.stringify(published(item,new Map(documents().map(d=>[d.id,d])))||JSON.parse(item.proposed));
        status='pending';
      }else{
        check(status==='pending','请先恢复到待审核状态');
        const entry={title:string(raw.title,1,90,'标题'),body:string(raw.body,1,isReport?12000:1800,'正文')};
        if(!isReport){
          entry.keywords=string(raw.keywords||'',0,300,'关键词');
          check(!raw.target||allTargets.has(raw.target),'无效案例');
          entry.target=raw.target||'';
        }
        check(!/github\.com|sk-[A-Za-z0-9_-]{18,}/i.test(JSON.stringify(entry)),'请勿保存仓库外链或密钥');
        saved=JSON.stringify(entry);
        if(action==='publish'){
          const docs=new Map(documents().map(d=>[d.id,d]));
          const current=published(item,docs);
          if(current){
            check(raw.replace===true,'请确认替换当前线上版本');
            // A library edit can happen in another tab after this draft was opened.
            if(!isReport)check(Object.keys(current).every(k=>raw.current?.[k]===current[k]),'线上内容已变化，请刷新后重新核对');
          }
          if(isReport)live=saved;
          else{
            check(![...docs.values()].some(d=>d.id!==docId&&d.body===entry.body),'知识库中已有相同正文，请核对');
            docId=writeDoc({...entry,id:current?.id,active:true});
          }
          status='approved';saved=null;
        }
      }
      run('UPDATE editions SET status=?,saved=?,docId=?,live=?,revision=revision+1,updated=? WHERE id=?',
        status,saved,docId,live,dayOf(),id);
      return {id,status};
    });
  }
  return {editorial,review,reports,feedback};
}
module.exports={openEditorial,release};
