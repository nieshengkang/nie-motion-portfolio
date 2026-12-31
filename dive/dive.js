(() => {
'use strict';
const $=s=>document.querySelector(s);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';

const mint=window.NieIdentity?.mint ?? (window.NIE_DEFAULT_IP!=='reef');
document.documentElement.dataset.ip=mint?'mint':'reef';
const bookName=mint?'探索手记':'潜航手记';
const mapName=mint?'探索地图':'海底探索地图';
const routeName=mint?'全部项目':'全站潜航';
$('#logName').textContent=bookName;
document.title=mint?'NIE. MINT BUG · 探索地图':'NIE. 海底工作室 · 海底探索地图';
if(!mint){
  $('meta[name="theme-color"]').content='#033052';
  $('meta[property="og:image"]').content='https://nieshengkang.cn/assets/reef/lagoon.webp';
}
const db={
  meeting:{
    name:'小聆会议助手',short:'会议核查',tag:'评审助手预览',bg:'../assets/reef/meeting.webp',url:'/cases/meeting/?view=review&shot=counter',
    q:'第 18 分钟，<br>这单该关吗？',
    clue:'一笔<b>普通订单</b>已确认未付款。会后新稿写着「所有订单 15 分钟后关闭」。你会怎么做？',
    buttons:['继续等待','现在关单'],right:0,peek:'先查会议原话',proof:1,
    pictures:[
      ['../assets/cases/meeting/evidence.webp','会议原话','在 24 分 58 秒，提问者询问普通订单是否仍有 30 分钟。到 25 分 14 秒，答复把 15 分钟的范围限定在这次秒杀。'],
      ['../assets/cases/meeting/counter.webp','反例推演','左边按会议结论还会等 12 分钟，右边按修订稿已经关单。同一笔普通订单，刚好暴露了两份规则的分歧。']
    ],
    why:'普通订单有 30 分钟付款。会议在 25 分 14 秒确认，15 分钟只适用于本次秒杀。新稿把这条规则扩大到了所有订单。',
    title:'还可以等 12 分钟。',insight:'需求里的适用范围也要验收。把同一笔订单代入两份规则，才能看出谁被提前关单。',
    options:['普通订单','本次秒杀'],slider:[1,35,18,'分钟','订单创建后的分钟数'],
    explain:(n,v)=>{
      const left=(n?15:30)-v;
      const act=left>0?'还可等 '+left+' 分钟':'确认未付后关单';
      const draft=v<15?'还可等 '+(15-v)+' 分钟':'确认未付后关单';
      return '会议结论 · '+act+'<br>修订稿 · '+draft+'。'+(act===draft?'此时处理结果一致。':'新稿会提前结束付款。');
    }
  },
  coding:{
    name:'AI Coding Starter',short:'协作开发',tag:'设计验收',bg:'../assets/reef/coding.webp',url:'/cases/coding/?view=design&shot=design',
    q:'两端都通过了，<br>能合并了吗？',
    clue:'两个 Agent 分别做了门店扫码和主管复核，页面测试都通过了。账面 12 件，实扫 10 件。合并前还要查什么？',
    buttons:['各自通过就够了','核对同一张单'],right:1,peek:'先看设计交付清单',proof:0,
    pictures:[
      ['../assets/cases/coding/design.webp','界面预览','仓库看板、扫码盘点和差异复核各有任务入口。用同一张盘点单串起后两端，把验收证据挂回任务。'],
      ['../assets/cases/coding/ui.webp','设计交付清单','门店端和主管端分别追踪。任务各自完成后，还要确认复核端读到了这次扫码的记录。']
    ],
    why:'主管端应该能找到同一单号、同一商品，且显示少了 2 件。试着改变单号或扫码数量，看验收结果怎么变。',
    title:'先核对同一张单。',insight:'两个 Agent 共用一条验收用例。先对单号和商品，再核数量差，分别记录验收、合并与发布。',
    options:['单号相同','单号不同'],slider:[8,16,10,'件','实扫数量'],
    explain:(n,v)=>'账面 12 件，实扫 '+v+' 件。'+(n?'复核端单号不同，即使差额正确也无法通过。':'单号、商品相同，复核端应显示'+(v===12?'无差异。':(v<12?'少 ':'多 ')+Math.abs(12-v)+' 件。'))
  },
  linkflow:{
    name:'LINKFLOW',short:'三维物流',tag:'物流仿真',bg:'../assets/reef/linkflow.webp',url:'/cases/linkflow/?view=vehicles&shot=vehicle-receipt',
    q:'车已经空了，<br>货位还要留吗？',
    clue:'余杭站签收了 10 箱货，TRK-03 车上剩 0 箱。司机还想查 BX-0084 原来放在哪。你会怎么处理？',
    buttons:['清空所有记录','只释放当前货位'],right:1,peek:'先看最后一箱卸货',proof:1,
    pictures:[
      ['../assets/cases/linkflow/vehicle-arrival.webp','到站卸货','车辆抵达杭州余杭枢纽，BX-0084 从 TRK-03 移到卸货线。卸货后，当前位置就可以再次装箱。'],
      ['../assets/cases/linkflow/vehicle-receipt.webp','签收回单','签收后的车辆载重已经归零。回单仍记录该车次 BX-0084 的原货位 C5，可用于交接追溯。']
    ],
    why:'卸货时释放当前货位，把装载关系留在这次运输的回单里。下一趟车继续使用 C5，也能查到上一趟的 BX-0084。',
    title:'留历史，放空 C5。',insight:'当前占用和历史装载分开存。按车次查货位，空车也能回答上一箱货装在哪里。',
    options:['卸货前','签收后','下一车次'],init:1,
    explain:n=>['C5 正由 BX-0084 占用，不能再分给另一只箱子。','车上 0 箱，本站实收 10 箱。C5 可用，回单保留原箱号。','假设 C5 装了新箱。按当前车次查是新箱，按上一车次查仍是 BX-0084。'][n]
  },
  mochi:{
    name:'煤球运动睡眠助手',short:'移动体验',tag:'Android 交互稿',bg:'../assets/reef/mochi.webp',url:'/cases/mochi/?view=exercise&platform=android&theme=day&shot=13',
    q:'手环断连了，<br>心率怎么画？',
    clue:'你还在慢跑，手环却掉线了 30 秒。计时一直在走，这一段心率曲线该怎么处理？',
    buttons:['中间留白','用直线连起来'],right:0,peek:'先看运动界面',proof:1,
    pictures:[
      ['../assets/cases/mochi/app/android-day-12.webp','实时运动','手环正常采样时，心率、计时和运动距离都在更新。留意心率曲线的末端。'],
      ['../assets/cases/mochi/app/android-day-13.webp','手环断连','训练计时仍在继续。上次同步时间和最近的读数一起保留，曲线在缺测时段留白。']
    ],
    why:'运动会话继续计时。缺测期间没有新的心率读数，恢复后从新采样点接着画。把空白补成 0 还会拉低平均值。',
    title:'让曲线断开。',insight:'运动计时和设备采样分开处理。缺失的数据留白，只用有效样本计算平均心率。',
    options:['手环断连','错误补零','重新连接'],
    explain:n=>{
      const start='M6 29 23 24 40 31 57 13 73 25 90 18 108 24';
      const end='M181 30 198 16 215 26 232 20 249 31 266 16 285 23 306 14';
      return '<svg style="height:56px;width:100%;max-width:358px;margin:2px 0 6px" viewBox="0 0 312 56" role="img" aria-label="示意曲线"><path stroke="#8adee33d" d="M6 50H306"/><rect x="109" y="4" width="70" height="46" fill="#85cbff24" stroke="none"/><path stroke="#72e8db" stroke-width="3" d="'+start+(n===2?end:'')+'"/>'+(n===1?'<path stroke="#ff927c" stroke-width="3" d="M108 24 115 50H174L181 30"/><path stroke="#72e8db" stroke-width="3" d="'+end+'"/>':'')+'</svg>'+['计时继续，灰色区域暂时没有采样。','补零凭空造出一次心率骤降，平均值也会失真。','从新采样点重新起线，中间 30 秒仍然留白。'][n]+'（示意数据）';
    }
  }
};
const all=Object.keys(db), main=$('#main'), ocean=$('#ocean'), modal=$('#modal'), body=$('#body');

// Only curated project IDs cross pages. No free-form goals or quiz answers are persisted.
const storeKey='nie:dive:v1', consentKey='nie:memory:v1', labKey='nie:lab:done:v1';
const lab='/lab?project=meeting&model=qwen&engine=graph&search=hybrid&tools=mcp&memory=short&trace=local&policy=cite&host=vpc';
const labDemo='/lab?project=meeting&demo=1';
const domain='https://nieshengkang.cn';
const stations={
  meeting:{name:'深海声呐站',badge:'原话侦探',shots:['evidence','counter'],tech:'把适用对象、时间阈值和付款状态拆成独立条件。用同一组订单同时跑两套规则，保存产生差异的原话时间戳，才能回查误关单的原因。'},
  coding:{name:'海底研发所',badge:'协作验收员',shots:['design','ui'],tech:'用盘点单号和商品编号关联两端。两个 Agent 分开实现扫码与复核，将同一条盘点记录写进集成测试，单号、差额都相符才通过。'},
  linkflow:{name:'海底物流港',badge:'货位追踪员',shots:['vehicle-arrival','vehicle-receipt'],tech:'把车次、货位和箱号的关系作为装载历史保存。三维场景只渲染当前占用，签收回单按车次读历史，这样重用 C5 也能回查。'},
  mochi:{name:'珊瑚休息舱',badge:'数据观察员',shots:['12','13'],tech:'用 Flutter 实现时，可让运动会话独立管理计时，传感器只更新带时间戳的读数。曲线在缺测处断开，统计时排除空值。'},
  lab:{name:'深海实验室',badge:'方案实验员'}
};
if(mint){
  const names={meeting:'小聆',coding:'AI Coding',linkflow:'LINKFLOW',mochi:'煤球',lab:'AI 实验室'};
  for(const key of all)db[key].bg='../assets/'+key+'.webp';
  for(const key of Object.keys(stations))stations[key].name=names[key];
}
const routes={all,ai:['meeting','coding'],visual:['linkflow','mochi']};
let route=[...all],current='',lens='product',mode=routeName;
let lastStop='',records=new Set(),seen={},memory=false,labVisited=false, routeAtRest=[];
const tracked=new Set();
function track(type,target){
  const tag=target+'-'+type;
  if(tracked.has(tag)||location.protocol==='file:')return;
  tracked.add(tag);
  fetch('/nie-api/feedback',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({type,target})}).catch(()=>{});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="/cases/"]');
  const key=a?.getAttribute('href').split('/')[2];
  if(all.includes(key))track('case',key);
});
function unique(keys){
  return Array.isArray(keys)?[...new Set(keys.filter(k=>all.includes(k)))]:[];
}
function get(name,local=false){
  try{return (local?localStorage:sessionStorage).getItem(name)}catch{return null}
}
function put(name,value,local=false){
  try{
    const store=local?localStorage:sessionStorage;
    if(value===null)store.removeItem(name);else store.setItem(name,value);
    return true;
  }catch{return false}
}
function restore(){
  memory=get(consentKey,true)==='1';
  labVisited=get(labKey)==='1'||(memory&&get(labKey,true)==='1');
  const saved=get(storeKey,memory)||get(storeKey);
  if(!saved)return;
  let data;
  try{data=JSON.parse(saved)}catch{return}
  if(!data||typeof data!=='object')return;
  records=new Set(unique(data.visited));
  lastStop=all.includes(data.last)?data.last:'';
  routeAtRest=unique(data.route);
  seen={};
  for(const key of all)if(/^\d{4}-\d\d-\d\d$/.test(data.seen?.[key]))seen[key]=data.seen[key];
}
function persist(){
  if(current){
    lastStop=current;
    routeAtRest=route.slice();
    seen[current]=latest[current][0];
  }
  const data=JSON.stringify({visited:[...records],last:lastStop,route:routeAtRest,seen});
  put(storeKey,data);
  if(get(consentKey,true)==='1')put(storeKey,data,true);
}
const web=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+icon('external')+'</a>';
function caseUrl(key,index){
  return db[key].url.replace(/shot=[\w-]+/,'shot='+stations[key].shots[index]);
}
function setRoute(keys){
  const picked=unique(keys);
  route=picked.length?picked:[...all];
  const r=route.join(',');
  mode=r===routes.ai.join(',')?'AI 专线':r===routes.visual.join(',')?'三维与移动':r===all.join(',')?routeName:'自选路线';
}
function routeCode(keys){
  return Object.keys(routes).find(r=>routes[r].join(',')===keys.join(','))||keys.join(',');
}
function go(k,keys=route){
  if(modal.open)modal.close();
  setRoute(keys);
  const target='?route='+routeCode(route)+'&project='+k;
  if(location.search!==target&&location.protocol!=='file:')history.pushState(null,'',target);
  show(k);
}
function readUrl(user=false){
  if(modal.open)modal.close();
  const query=new URLSearchParams(location.search);
  const code=query.get('route')||'';
  const selected=Object.hasOwn(routes,code)?routes[code]:unique(code.split(','));
  const project=query.get('project');
  const single=all.includes(project);
  if(single||selected.length){
    setRoute(selected.length&&(!single||selected.includes(project))?selected:all);
    show(single?project:route[0],null,user);
  }else map(user);
  if(query.get('log')==='1')log();
}
$('#chart').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||location.protocol==='file:')return;
  e.preventDefault();
  history.pushState(null,'','./');map(true);
};
window.addEventListener('popstate',()=>readUrl(true));
function refresh(){
  restore();
  if(!current&&!modal.open)map(false);
  else if(modal.open&&$('#resume'))log();
}
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
window.addEventListener('storage',e=>{if([consentKey,storeKey,labKey].includes(e.key))refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});

function nav(){
  $('#count').textContent=total()||'';
  $('#trip').textContent=mode+'  ·  '+(route.indexOf(current)+1)+' / '+route.length;
  $('#path').className=route.length===1?'single':'';
  $('#path').innerHTML=route.map(k=>'<div class="stop"><button data-id="'+k+'" '+(k===current?'aria-current="step"':'')+' class="'+(records.has(k)?'done':'')+'" aria-label="'+db[k].name+(records.has(k)?'，已完成':'')+'"><i>'+icon(records.has(k)?'check':k)+'</i>'+db[k].short+'</button></div>').join('');
  document.querySelectorAll('.stop button').forEach(b=>b.onclick=()=>go(b.dataset.id));
}
function show(k,answer=null,user=true){
  ocean.classList.remove("map");
  track("start",k);
  current=k;
  const d=db[k], solved=answer!==null, idx=route.indexOf(k), last=idx===route.length-1;
  if(solved){
    records.add(k); track("complete",k);
  }
  persist();
  $('#back').style.backgroundImage='url('+d.bg+')';ocean.classList.toggle('answered',solved);
  const identity='<div class="eyebrow">'+icon(k)+d.name+'<span class="sep">/</span><small>'+d.tag+'</small></div>';
  if(!solved){
    main.innerHTML='<div class="copy">'+identity+'<h1 tabindex="-1">'+d.q+'</h1><p class="blurb">'+d.clue+'</p><div class="actions">'+d.buttons.map((v,i)=>'<button class="'+(i?'second':'primary')+'" data-answer="'+i+'">'+v+'</button>').join('')+'</div><button id="peek" class="peek">'+icon('expand')+d.peek+'</button></div>';
    main.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>show(k,+b.dataset.answer));
    $('#peek').onclick=()=>evidence(k==='coding'?1:0);
  }else{
    const proof=d.pictures[d.proof],range=d.slider, greeting=answer===d.right?'你判断对了。':[
      '现在关单，会少给用户 12 分钟。',
      '两边都算对，也可能把差异送到另一张单。',
      '清空记录，交接就没法追溯了。',
      '直线会让人以为中间也有读数。'
    ][all.indexOf(k)];
    const buttons='<div id="options" class="choices">'+d.options.map((v,i)=>'<button data-opt="'+i+'">'+v+'</button>').join('')+'</div>';
    const control=range?'<label class="reading"><input id="dial" type="range" min="'+range[0]+'" max="'+range[1]+'" value="'+range[2]+'" aria-label="'+range[4]+'"><output for="dial" id="value"></output></label>':'';
    main.innerHTML='<div class="copy">'+identity+'<h1 tabindex="-1">'+d.title+'</h1><p class="verdict">'+greeting+d.why+'</p><div class="lens choices" aria-label="选择讲解视角"><button data-lens="product">产品视角</button><button data-lens="tech">技术视角</button></div><div class="controls">'+buttons+control+'<p class="hint" aria-live="polite" id="detail"></p></div><div class="actions"><button id="next" class="primary">'+(last?'查看'+bookName:'下一站 · '+db[route[idx+1]].short)+icon('arrow')+'</button><button id="retry" class="reset">'+icon('reset')+'再试一次</button></div></div><figure><button id="shot" aria-label="查看案例原图"><img src="'+proof[0]+'" alt="'+proof[1]+'"><span>'+icon('expand')+'查原图</span></button><figcaption><span>案例原图 · '+proof[1]+'</span>'+web(d.url,'查看完整案例')+'</figcaption></figure>';
    let option=d.init||0;
    document.querySelectorAll("[data-lens]").forEach(b=>b.onclick=()=>{lens=b.dataset.lens;update()});
    const update=()=>{
      document.querySelectorAll('[data-opt]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.opt===option)));
      const number=range?+$('#dial').value:0;
      if(k==='meeting'){
        const remaining=(option?15:30)-number;
        $('h1').textContent=remaining>0?'还可以等 '+remaining+' 分钟。':'已到关单时间。';

        $('figcaption span').textContent='原图 · 普通订单第 18 分钟';
      }
      if(k==='linkflow'){
        const pic=d.pictures[option===0?0:1];
        $('#shot img').src=pic[0];$('#shot img').alt=pic[1];$('figcaption span').textContent='案例原图 · '+pic[1];
      }
      document.querySelectorAll('[data-lens]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lens===lens)));
      const initial=option===(d.init||0)&&(!range||number===range[2]);
      $('.verdict').textContent=lens==='tech'?stations[k].tech:(initial?greeting:'')+d.why;
      $('figcaption a').href=caseUrl(k,k==='linkflow'&&option===0?0:d.proof);

      if(range)$('#value').textContent=(k==='coding'?'实扫 ':'第 ')+number+' '+range[3];
      $('#detail').innerHTML=d.explain(option,number);
    };
    if(range)$('#dial').oninput=()=>{track('change',k);update()};
    document.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{if(+b.dataset.opt!==option)track('change',k);option=+b.dataset.opt;update()});update();
    $('#next').onclick=()=>last?log():go(route[idx+1]);$('#retry').onclick=()=>show(k);$('#shot').onclick=()=>evidence(k==='linkflow'&&option===0?0:d.proof);
  }
  nav();
  if(user){window.scrollTo(0,0);$('h1').focus({preventScroll:true})}
}
function openDialog(title,markup,big=false){
  $('#dtitle').textContent=title;body.innerHTML=markup;modal.classList.toggle('large',big);
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
$('#exit').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
function evidence(index){
  track('proof',current);
  const d=db[current];
  openDialog('NIE 讲这一屏','<div class="zoomWrap"><div id="viewport" tabindex="0" aria-label="案例原图，放大后可以滚动查看"><img class="real" id="evidence" alt=""></div><button id="zoom" aria-pressed="false">'+icon('expand')+'<span>放大</span></button></div><p aria-live="polite" id="caption"></p><div class="sourceNav"><div class="choices">'+d.pictures.map((p,i)=>'<button data-proof="'+i+'">'+p[1]+'</button>').join('')+'</div>'+web(d.url,'完整案例')+'</div>',true);
  const frame=$('#viewport'),zoom=$('#zoom');
  function scale(big){
    frame.classList.toggle('zoomed',big);
    zoom.setAttribute('aria-pressed',String(big));
    $('#zoom span').textContent=big?'缩小':'放大';
    frame.scrollTo(big?(frame.scrollWidth-frame.clientWidth)*.5:0,big?(frame.scrollHeight-frame.clientHeight)*.46:0);
  }
  zoom.onclick=()=>scale(!frame.classList.contains('zoomed'));
  $('#evidence').onclick=zoom.onclick;
  function set(i){
    scale(false);
    const pic=d.pictures[i];$('#evidence').src=pic[0];$('#evidence').alt=d.name+' · '+pic[1];$('#caption').textContent=pic[2];
    $('.sourceNav a').href=caseUrl(current,i);
    document.querySelectorAll('[data-proof]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.proof===i)));
  }
  set(index);document.querySelectorAll('[data-proof]').forEach(b=>b.onclick=()=>set(+b.dataset.proof));
}

// Use published workbench entries. Compare the last seen revision only on returning visits.
const latest={
  meeting:['2026-12-31','小聆加入第 18 分钟的关单推演，NIE 可以定位并讲解具体截图。'],
  linkflow:['2026-12-31','新增货位追踪体验，可在 NIE 里点播车辆运输和补货上架。'],
  coding:['2026-12-31','新增双端盘点验收互动和实验室协作样例。'],
  mochi:['2026-12-31','新增手环断连互动，可在 NIE 里并排查看 Android 和 iOS 设计。']
};
const lit=k=>k==='lab'?labVisited:records.has(k);
const total=()=>records.size+Number(labVisited);
const title=()=>(mint?['初次探索','入门玩家','任务达人','项目侦探','全站探索者','全成就玩家']:['初次下潜','浅海见习生','珊瑚探索者','深海领航员','四海观察员','全域潜航员'])[total()];
const locations=mint?{meeting:[15,18],coding:[85,18],linkflow:[85,63],mochi:[15,63],lab:[50,91]}:{meeting:[21,19],coding:[79,17],linkflow:[82,70],mochi:[18,72],lab:[50,44]};
const arc=mint?mintBoard():'<svg class="trail" viewBox="0 0 900 720" preserveAspectRatio="none" aria-hidden="true">'+
  '<g stroke-width="1.3" stroke="#b4ffed" opacity=".21"><ellipse cx="450" cy="317" rx="284" ry="266"/><ellipse cx="450" cy="317" rx="206" ry="196"/><ellipse cx="450" cy="317" rx="136" ry="127"/><path d="M450 0V643M126 317h650M450 31v29m283 258h30m-596 0h-29M450 575v34"/></g>'+
  '<path stroke="#bfefff" stroke-width="3.8" stroke-dasharray="4 14" d="M189 137C309 212 489 3 711 122S823 367 738 504S436 699 162 518C-2 395 78 196 189 137"/>'+
  '<path stroke="#ffdf50" stroke-width="3" stroke-dasharray="4 13" d="M162 518Q333 566 325 414T450 317M450 317Q564 319 566 278T711 122"/>'+
  '<g stroke="#fffbd7" stroke-width="5"><path d="m370 121 14 5-8 14M829 316l9 13 13-9M499 642l-13-12 14-11M57 324l12-12 10 13"/></g></svg>';
const flask='<svg viewBox="0 0 112 112" aria-hidden="true" class="flask">'+
  '<path d="M40 17h32v8h-5v16l24 42q3 12-9 12H30q-12 0-9-12l24-42V25h-5Z" fill="#8bf8f9" fill-opacity=".4" stroke="#d3feff" stroke-width="5"/>'+
  '<path d="M42 60q10-11 22-3l6 1 15 26q1 4-3 4H30q-4 0-3-4Z" fill="#ffdf50" stroke="none"/>'+
  '<circle cx="47" cy="73" r="6" fill="#fffcec" stroke="none"/><circle cx="60" cy="64" r="3" fill="#fffcec" stroke="none"/><circle cx="59" cy="39" r="3" stroke="#fff3b6" stroke-width="2"/><circle cx="23" cy="43" r="6" stroke="#fffcef" stroke-width="2"/><path d="M80 34h16m-8-8v16" stroke="#fffcef" stroke-width="4"/></svg>';
// Original 16×16 sprites. The active station and the corresponding log stamp
// share their palette and silhouette, independently of the selected route.
function pixel(key){
  const sprites={
    wink:['#ffdd70','#de8f47',[
      '.....aaaaaa.....','...aawwwwwwaa...','..awaaaaaaaaaa..','.awaaaaaaaaaaaa.','.awaaaaaaaaaaaa.',
      'awaaabbaaaaaaaas','awaaabbaabbaaaas','awaaabbaaaabbaas','aaaaaaaaaaaaaaas','aaabaaaaaaaabaas',
      'aaasbbaaaabbaass','.aaasbbbbbbaass.','.aaaaassssaaass.','..aaaaaaaaasss..','...aassssssss...','.....ssssss.....'
    ]],
    meeting:['#94f0c5','#398977',[
      '......aaaa......','.....awwwas.....','....awaaaaas....','....awsaasas....','....awaaaaas....',
      '....awsaasas....','.aa.awaaaaas.aa.','.as.awsaasas.as.','.as..aaaaas..as.','.aas..ssss..aas.',
      '..aas......aas..','...aaasssaaas...','.....aaaaas.....','.......as.......','.....aaaaaa.....','....ssaaaass....'
    ]],
    coding:['#cca7fc','#8565c9',[
      '................','.aaaaaaaaaaaaaa.','.awwwwwwwwwwwas.','.abbbbbbbbbbbbs.','.abbbaabbaabbbs.',
      '.abbaabbbbaabbs.','.abaabbbbbbaabs.','.abbaabbbbaabbs.','.abbbaabbaabbbs.','.abbbbbbbbbbbbs.',
      '.asssssssssssss.','wwwwwwwaawwwwwww','aaassaaaaaassaaa','.ssssssssssssss.','................','................'
    ]],
    linkflow:['#ffcb84','#c27a55',[
      '......wwwa......','....wwwwaaaa....','..wwwwaassaaaa..','wwwwaassaaaassaa','awaaassaaassaaas',
      'aaawwaaaassaaass','aaaaawwaaswassss','aaaaaaawwwssssss','aaawwaawasssssss','aaawwaawasssssss',
      'aaaaaaawasssssss','aaaaaaawasssssss','..aaaaawasssss..','....aaawasss....','......awas......','................'
    ]],
    mochi:['#ff94ae','#c75b8b',[
      '.....aaaaaa.....','.....assssa.....','...aaaaaaaaaa...','..awwwwwwwwaas..','..awbbbbbbbbas..',
      '..abbbbbbbbbas..','..abbbbabbbaasaa','..abbababbaaassa','..aaabaabbbbas..','..abbbbabaabas..',
      '..abbbbbbbbbas..','..aasssssssaas..','...aaaaaaaaaa...','.....assssa.....','.....aaaaaa.....','.....ssssss.....'
    ]],
    lab:['#aff6ce','#429978',[
      '....wwwwwwww....','....aaaaaaas....','..a..aw..as.....','.aaa.aw..as..a..','..a..aw..as.aaa.',
      '.....aw..as..a..','....aw....as....','....aw..aaas....','...awaaaaaaas...','...awassaaaas...',
      '..awaaaaaaaaas..','..awaaaaassaas..','.awwaaaaaaaaass.','.awaaaaaaaaaaas.','.aaaaaaaaaaaaas.','..ssssssssssss..'
    ]]
  };
  const [accent,shadow,rows]=sprites[key];
  const paths={a:'',w:'',b:'',s:''};
  rows.forEach((row,y)=>row.replace(/([awbs])\1*/g,(group,ink,x)=>{
    paths[ink]+='M'+x+' '+y+'h'+group.length+'v1h-'+group.length+'z';
    return group;
  }));
  const fill={a:accent,s:shadow,b:'#18152a',w:'#fff9df'};
  return '<svg aria-hidden="true" class="pixel" viewBox="0 0 16 16" stroke="none" shape-rendering="crispEdges">'+
    Object.entries(paths).map(([ink,d])=>d?'<path fill="'+fill[ink]+'" d="'+d+'"/>':'').join('')+'</svg>';
}
function mintBoard(){
  return '<svg class="trail" viewBox="0 0 900 720" preserveAspectRatio="none" aria-hidden="true">'+
    '<g stroke-width="2" stroke="#a8f5da" opacity=".27"><path d="M135 130h97l42-42h95m162 0h94l42 42h98v324H631l-62 62v66l-73 73h-92l-73-73v-66l-62-62H135V130"/>'+
    '<path stroke-dasharray="5 9" d="M135 130 256 130l96 96h50m363-96H644l-96 96h-50M135 454h77l28-28h108m417 28h-77l-28-28H552M199 278v37l28 28h77M701 278v37l-28 28h-77"/></g>'+
    '<g stroke="#d1b5ff" stroke-width="3" stroke-dasharray="2 15" stroke-linecap="square" opacity=".88"><path d="M119 130v323m662-323v323M139 464h125l52 52v74l84 83h100l84-83v-74l52-52h125"/></g>'+
    '<g stroke="none" fill="#beffe0"><path d="M129 309h12v12h-12zm630 0h12v12h-12zM299 339h8v8h-8zm294 0h8v8h-8zM365 84h8v8h-8zm162 0h8v8h-8z"/></g>'+
    '<g stroke="#b8f7d8" stroke-width="3"><path d="M258 30v17m-8-9h16m432 518v19m-9-9h18M637 281v14m-7-7h14m-441 266v18m-9-9h18"/></g>'+
    '</svg><div class="mintPlayer" aria-hidden="true"></div>';
}
function generatePin(k){
  const isLab=k==='lab',done=lit(k),[x,y]=locations[k];
  const text=stations[k].name;
  const subject=isLab?'运行 AI 样例':db[k].short;
  const changed=seen[k]&&seen[k]!==latest[k][0];
  const label=(done?'已点亮，':'')+text+'，'+subject+(changed?'，有更新':'');
  const kind=isLab?'a':'button',href=isLab?'href="'+labDemo+'"':'';
  const art=mint?pixel(k):isLab?flask:'<img src="'+db[k].bg+'" alt="" draggable="false">';
  return '<'+kind+' '+href+' class="pin '+(done?'lit':'')+'" data-pin="'+k+'" aria-label="'+label+'" style="left:'+x+'%;top:'+y+'%">'+
    '<span class="port">'+art+
    (done?'<i>'+icon('check')+'</i>':changed?'<i>新</i>':'')+'</span>'+
    '<span class="pinText"><b>'+text+'</b><small>'+subject+'</small></span></'+kind+'>';
}
function map(user){
  current='';setRoute(all);
  ocean.className='map';
  $('#back').style.backgroundImage=mint?'':'url("../assets/reef/lagoon.webp")';
  $('#count').textContent=total()||'';
  const next=routeAtRest.find(k=>!records.has(k))||all.find(k=>!records.has(k));
  const changed=all.find(k=>seen[k]&&seen[k]!==latest[k][0]);
  const tip=changed?'<a id="news" href="../workbench">作品站有更新 · '+latest[changed][1]+icon('external')+'</a>':'';
  const continueTour=lastStop&&!records.has(lastStop)?lastStop:next;
  const primary=continueTour?(lastStop?'继续 · '+db[continueTour].short:mint?'开始探索':'开始潜航'):labVisited?'查看全部成就':'去实验室点亮最后一站';
  main.innerHTML='<section class="mapIntro"><div class="mapStatus">'+icon('badge')+'<span>'+title()+'</span><span>已点亮 '+total()+' / 5</span></div>'+
    '<h1 tabindex="-1">'+mapName+(mint?pixel('wink'):'')+'</h1><p>选一站，试着解决一道项目难题。<br>四个作品和一次 AI 实验，等你点亮。</p>'+
    '<div class="actions"><button class="primary" id="begin">'+primary+icon('arrow')+'</button>'+
    (continueTour?'<button class="tourPick" id="quick">两分钟看 AI</button>':'')+'</div>'+tip+'</section>'+
    '<nav class="atlas" aria-label="'+mapName+'">'+arc+Object.keys(locations).map(generatePin).join('')+'</nav>';
  $('#begin').onclick=()=>{
    if(continueTour){
      const resume=routeAtRest.includes(continueTour)?routeAtRest:all;
      go(continueTour,resume);
    }else if(labVisited)log();
    else location.assign(labDemo);
  };
  if($('#quick'))$('#quick').onclick=()=>go('meeting',routes.ai);
  document.querySelectorAll('button[data-pin]').forEach(p=>p.onclick=()=>{
    const key=p.dataset.pin;
    const at=all.indexOf(key);
    const circuit=all.slice(at).concat(all.slice(0,at));
    go(key,circuit);
  });
  if(user){window.scrollTo(0,0);$('h1').focus({preventScroll:true})}
}

function achievements(){
  return '<div class="stamps">'+Object.keys(stations).map(k=>{
    const tag=lit(k)?'已点亮':'待点亮';
    return '<span class="'+(lit(k)?'on':'')+'" aria-label="'+stations[k].badge+'，'+tag+'">'+
       '<i>'+(mint?pixel(k):icon(k))+'</i>'+stations[k].badge+'</span>';
  }).join('')+'</div>';
}
function entries(){
  const visited=[...records];
  return visited.map(k=>({
    name:db[k].name,link:db[k].url,summary:db[k].insight,tech:stations[k].tech,tag:stations[k].badge
  })).concat(labVisited?[{
    name:'AI 实验室',link:'/lab',summary:'完成了一次样例实验。可以回到实验室调整模型与工具，观察输出怎样变化。',tech:'用同一组输入比较方案，核对依据、工具权限和异常分支。',tag:stations.lab.badge
  }]:[]);
}
function downloadLog(){
  const content='# NIE '+(mint?'MINT BUG':'海底工作室')+' · 我的'+bookName+'\n\n'+title()+' · 点亮 '+total()+' / 5\n\n'+
    entries().map(item=>'## '+item.name+' · '+item.tag+'\n\n'+item.summary+'\n\n'+item.tech+'\n\n[查看项目]('+domain+item.link+')').join('\n\n')+'\n';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));
  a.download='NIE-'+bookName+'.md';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  track('export','dive');
}
async function shareRoute(){
  const visited=[...records];
  const url=domain+(visited.length?'/dive/?route='+routeCode(visited):labVisited?labDemo:'/dive/');
  const target=$('#shareStatus');
  try{
    if(navigator.share){await navigator.share({title:mint?'NIE · 我的探索路线':'NIE · 我走过的海底路线',url});return}
    await navigator.clipboard.writeText(url);
    target.textContent='已复制路线链接。只包含项目顺序。';
  }catch(e){
    if(e.name==='AbortError')return;
    const field=document.createElement('input');
    field.readOnly=true;field.value=url;field.setAttribute('aria-label','复制这条路线');
    target.replaceChildren('可以手动复制路线链接。',field);field.select();
  }
}
function log(){
  const remaining=route.filter(k=>!records.has(k)),next=remaining[0]||all.find(k=>!records.has(k));
  const label=next?'继续 · '+db[next].short:!labVisited?'去实验室运行样例':'再选一条路线';
  const items=entries();
  const note=items.length?'本次已点亮 '+total()+' 个地点。':'答完一道项目题或运行一次实验室样例，就可以在这里领取徽章。';
  const controls=items.length?'<div class="bookTools"><button id="save">'+icon('save-icon')+'下载手记</button><button id="paper">打印 / PDF</button><button id="share">'+icon('share-icon')+'分享路线</button></div><p id="shareStatus" role="status">分享链接只含项目顺序，不含你的答案。</p>':'';
  openDialog(bookName+' · '+title(),'<p>'+note+'</p>'+achievements()+controls+
    '<div class="actions"><button class="primary" id="resume">'+label+icon('arrow')+'</button><button id="toMap">'+icon('map')+'探索地图</button></div>'+
    items.map(item=>'<div class="logRow"><b>'+item.name+'</b><p>'+item.summary+'</p><details><summary>技术思路</summary><p>'+item.tech+'</p></details>'+web(item.link,'查看项目')+'</div>').join('')+
    '<div class="preferences"><p id="policy"></p><button id="memory"></button>'+(items.length?'<button id="clear">清空进度</button>':'')+'</div>');
  $('#resume').onclick=()=>{
    modal.close();
    if(next)go(next,route.includes(next)?route:all);
    else if(!labVisited)location.assign(labDemo);
    else guide();
  };
  $('#toMap').onclick=()=>{modal.close();$('#chart').click()};
  if(items.length){
    $('#save').onclick=downloadLog;
    $('#paper').onclick=()=>{
      const details=[...body.querySelectorAll('details:not([open])')];
      details.forEach(d=>d.open=true);track('export','dive');window.print();
      details.forEach(d=>d.open=false);
    };
    $('#share').onclick=shareRoute;
    $('#clear').onclick=()=>{
      const b=$('#clear');b.textContent='确认清空五站进度';
      b.onclick=()=>{
        [storeKey,labKey].forEach(key=>{put(key,null);put(key,null,true)});
        records.clear();labVisited=false;lastStop='';routeAtRest=[];seen={};
        if(current)nav();else map(false);
        log();
      };
    };
  }
  renderPolicy();
}
function renderPolicy(){
  const enabled=get(consentKey,true)==='1';
  $('#policy').textContent=(enabled?'本机记忆已开启。关闭会清掉持久记录，保留本标签页进度。':'进度仅在本标签页保留。')+' 全站记忆可在此浏览器保存最近的案例画面、兴趣、地图进度和实验完成状态。';
  $('#memory').textContent=enabled?'关闭并清除本机记忆':'开启本机记忆';
  $('#memory').onclick=()=>{
    if(!put(consentKey,enabled?null:'1',true)){
      $('#policy').textContent='此浏览器无法更改本机记忆设置。';return;
    }
    for(const key of [storeKey,labKey,'nie:resume:v1']){
      const val=get(key,!enabled?false:true);
      if(val)put(key,val,!enabled);
      if(enabled)put(key,null,true);
    }
    memory=!enabled;
    renderPolicy();
  };
}


function guide(){
  const samples=['两分钟，只看 AI 项目','三维物流和移动端','会议资料不能出内网','全部项目'];
  openDialog('让 NIE 带路','<p>说说你想看什么，我会先排一条路线。这里用本地规则匹配项目，不上传输入内容。</p><form id="goal"><input maxlength="100" aria-label="想看的方向" placeholder="例如，想看 AI 项目" autocomplete="off"><button class="primary" aria-label="预览路线">'+icon('arrow')+'</button></form><div class="suggest">'+samples.map((s,i)=>'<button data-sample="'+i+'">'+s+'</button>').join('')+'</div><div aria-live="polite" id="preview"></div>');
  const form=$('#goal'),input=form.querySelector('input'),box=$('#preview');
  function plan(){
    const q=input.value.trim().normalize('NFKC').toLowerCase();
    const privateMeeting=/内网|私有化|不出网|不出公司|不外传|本地部署/.test(q);
    const intents={
      meeting:/会议|meeting|小聆|关单|评审|原话|mcp|转写/,
      coding:/协作|验收|并行|coding|多智能体|盘点|多\s*agent|编程|代码/,
      linkflow:/3d|三维|物流|仓储|货架|linkflow|货位|卡车|车辆|货箱|仓库|数字孪生|three\.?js/,
      mochi:/手环|移动|手机|煤球|运动|mochi|flutter|安卓|android|ios|心率|睡眠|蓝牙|健康/
    };
    let keys=all.filter(k=>intents[k].test(q)).sort((a,b)=>q.search(intents[a])-q.search(intents[b]));
    if(!keys.length&&privateMeeting)keys=['meeting'];
    if(!keys.length&&/ai|agent|智能体|人工智能/.test(q))keys=routes.ai;
    if(!keys.length&&/30\s*秒|半分钟|三十秒/.test(q))keys=['meeting'];
    if(!keys.length&&/全站|所有|全部|随便|都看|第一次|全都|项目|推荐|作品|导览|路线|体验/.test(q))keys=all;
    if(!keys.length){box.innerHTML='<p>可以选 AI 协作、会议核查、三维物流或移动体验。想先看哪一个？</p>';return}
    const ai=keys.join(',')==='meeting,coding';
    const setup=privateMeeting&&keys.includes('meeting');
    const notes={meeting:'查一条需求被改错的原因',coding:'验证两个 Agent 的交付结果',linkflow:'跟一只货箱查回单',mochi:'看看缺失的心率怎么画'};
    const desc=setup?'建议用自托管 Qwen、LangGraph 与本地指标。仍需核实向量服务和工具的数据去向。链接只预填技术选项。':ai?'每站约 1 分钟。先找出会议原话和修订稿的差异，再验证两个 Agent 的交付结果。':'约 '+keys.length+' 分钟。'+keys.map(k=>notes[k]).join('，再')+'。';
    box.innerHTML='<strong>'+keys.map(k=>db[k].short).join(' → ')+'</strong><p>'+desc+'</p><div class="actions"><button id="apply" class="primary">开始这条路线</button>'+(setup?web(lab,'在实验室预览方案'):'')+'</div>';
    $('#apply').onclick=()=>go(keys[0],keys);
  }
  form.onsubmit=e=>{e.preventDefault();plan()};input.oninput=()=>{box.innerHTML=''};
  document.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{input.value=samples[+b.dataset.sample];plan()});
}
$('#route').onclick=guide;
$('#log').onclick=log;
restore();
readUrl();

})();
