(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const gate = $('#gate'), shell = $('#console'), screen = $('#screen');
  const dialog = $('#modal'), view = $('#dialog-view'), filters = $('#filters');
  const paths = {
    arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6 6-6-6 6-6',next:'m9 6 6 6-6 6',
    menu:'M3 6h18M3 12h18M3 18h18',close:'M6 6l12 12M18 6 6 18',
    overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    chart:'M4 20V4M4 20h17M9 15v-5m5 5V6m5 9v-3',
    pie:'M10 3a9 9 0 1 0 11 11H10zM14 2a9 9 0 0 1 8 8h-8z',
    book:'M12 6C10 4 6 3 2 4v15c4-1 8 0 10 2 2-2 6-3 10-2V4c-4-1-8 0-10 2v15',
    chat:'M7 4h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H9l-6 4V8a4 4 0 0 1 4-4ZM7 9h10M7 13h6',
    palette:'M12 3a9 9 0 0 0 0 18h1a2 2 0 0 0 1.6-3.2l-.7-.9A1.8 1.8 0 0 1 15.4 14H18a3 3 0 0 0 3-3c0-4.4-4-8-9-8ZM7 12h.6M10 8h.6M15 8h.6',
    sliders:'M3 6h5m4 0h9M3 18h10m4 0h4M8 3h4v6H8zM13 15h4v6h-4z',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
    external:'M13 4h7v7M20 4l-9 9M8 5H4v15h15v-4',
    logout:'M11 3H4v18h7M9 12h12m-5-5 5 5-5 5',
    refresh:'M4 5v6h6m10 8v-6h-6M4 11a8 8 0 0 1 15-3M20 13a8 8 0 0 1-15 3',
    visitors:'M6 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M3 20a7 6 0 0 1 14 0M17 5a4 4 0 0 1 0 7m1 3q3 1 3 5',
    coin:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM8 7l4 5 4-5M8 12h8M8 15h8m-4-3v6',
    plus:'M4 12h16M12 4v16',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'
  };
  function icon(name){
    return '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
  }
  $$('i[data-icon]').forEach(el => {el.outerHTML=icon(el.dataset.icon)});
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;
  const fmt = v => num(v).toLocaleString('zh-CN',{maximumFractionDigits:4});
  function money(v){
    const n=num(v);
    if(n>0 && n<0.000001) return '不足 0.000001 元';
    return '¥'+n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:6});
  }
  const empty = label => '<p class="empty">'+esc(label)+'</p>';
  const tag = (label,cls='') => '<span class="tag '+cls+'">'+esc(label)+'</span>';
  const btn = (action,label,cls='secondary',extra='') =>
    '<button type="button" class="'+cls+'" data-act="'+action+'" '+extra+'>'+label+'</button>';
  const panel = (title,body,sub='',tools='') =>
    '<section class="panel"><div class="panel-head"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+tools+'</div>'+body+'</section>';
  const status = (yes,positive,negative) => yes ? tag(positive) : tag(negative,'off');
  const pages = Object.fromEntries($$('[data-page]').map(el=>[el.dataset.page, el.textContent.trim()]));
  const compact = matchMedia('(max-width:930px)');
  const cleanFields = ['region','model','temperature','maxTokens','maxChars','perMinute','perDay','dailyBudget','monthlyBudget','inputPrice','outputPrice','style','welcome','enabled','priceConfirmed'];
  let data, page='home', period='today', group='daily', busy=false, dirty=false, toastTimer, libPage=1;
  let modalHandler, modalFocus, modalDirty=false;
  let reviewFilter='pending';
  const login = $('#login');

  function toast(msg){
    clearTimeout(toastTimer);
    $('#toast').textContent=msg;
    toastTimer=setTimeout(()=>{$('#toast').textContent=''},3400);
  }
  function menu(open){
    document.body.classList.toggle('drawer',open);
    $('.shade').hidden=!open;
    $('#open-menu').setAttribute('aria-expanded',String(open));
    $('.workspace').inert=open;
    if(open) $('#menu [aria-current]').focus();
  }
  function resetSession(msg='',success=false){
    if(dialog.open) dialog.close();
    menu(false);
    data=null;
    dirty=modalDirty=false;
    page='home';period='today';group='daily';libPage=1;
    reviewFilter='pending';
    shell.hidden=true;
    screen.replaceChildren();filters.replaceChildren();view.replaceChildren();
    $('#notice').hidden=true;$('#toast').textContent='';
    gate.hidden=false;$('#checking').hidden=true;login.hidden=false;
    login.reset();$('#login-error').textContent=msg;$('#login-error').classList.toggle('success',success);
    document.title='登录 · NIE. 运营后台';
    $('#login-pass').focus();
  }
  async function request(path, payload){
    const post = payload !== undefined;
    let response;
    try{
      response = await fetch('/nie-api/admin/'+path,{
        method:post?'POST':'GET',credentials:'same-origin',cache:'no-store',redirect:'error',
        headers:post?{'Content-Type':'application/json','X-NIE-Admin':'1'}:{},
        body:post?JSON.stringify(payload):undefined
      });
    } catch {throw new Error('无法连接管理服务，请检查网络后重试。')}
    let result;
    try {result=await response.json()} catch {throw new Error('管理服务响应异常，请稍后重试。')}
    if(!response.ok || (post && !result?.ok)){
      if(response.status===401 && path!=='login'){
        resetSession(data?'登录状态已过期，请重新登录。':'');
        return null;
      }
      if(response.status===429)throw new Error('操作过于频繁，请稍后重试。');
      if(response.status===401)throw new Error('密码不正确，请重新输入。');
      const message = typeof result?.error==='string' && !/sk-|api[_ -]?key\s*[:=]/i.test(result.error) ? result.error.slice(0,180) : '';
      throw new Error(message || '操作未完成，请检查配置后重试。');
    }
    return result;
  }
  function failure(message){
    if(!gate.hidden) {
      $('#checking').hidden=true;login.hidden=false;$('#login-error').textContent=message;
    } else if(dialog.open){
      $('.error',view).textContent=message;
    } else {
      $('#notice').textContent=message;
      $('#notice').hidden=false;
      $('#notice').scrollIntoView({block:'nearest'});
    }
  }
  async function run(fn){
    if(busy)return;
    busy=true;
    $('#notice').hidden=true;$('#login-error').textContent='';$('#login-error').classList.remove('success');
    const err=$('.error',view);if(err)err.textContent='';
    const disabled=$$('button:enabled,input:enabled,select:enabled,textarea:enabled');
    disabled.forEach(x=>x.disabled=true);
    screen.setAttribute('aria-busy','true');
    try{await fn()}catch(e){failure(e.message)}
    finally{
      disabled.forEach(x=>x.disabled=false);
      busy=false;
      screen.setAttribute('aria-busy','false');
      if(!gate.hidden && !login.hidden)$('#login-pass').focus();
    }
  }
  async function dashboard(msg){
    const next = await request('dashboard');
    if(!next)return;
    if(!next.settings || !next.stats || !Array.isArray(next.knowledge) || !Array.isArray(next.targets))
      throw new Error('面板数据不完整，请稍后刷新。');
    data=next;
    const pending=next.editorial?.drafts.filter(d=>d.status==='pending').length||0;
    $('#review-count').hidden=!pending;
    $('#review-count').textContent=String(pending);
    dirty=false;
    if(dialog.open)dialog.close();
    gate.hidden=true; shell.hidden=false;
    $('#updated').textContent='更新于 '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
    render();
    if(msg)toast(msg);
  }
  async function save(path,payload,msg){
    const result=await request(path,payload);
    if(!result)return;
    if(dialog.open)dialog.close();
    dirty=false;
    try{
      const search=$('#search')?.value, state=$('#active-filter')?.value;
      await dashboard(msg);
      if(page==='library'&&data){
        if(path==='knowledge'&&!payload.id){
          const index=data.knowledge.findIndex(k=>k.id===result.id);
          libPage=index<0?1:Math.floor(index/10)+1;
        }else{
          $('#search').value=search||'';
          $('#active-filter').value=state||'all';
        }
        showEntries();
        const active=$$('.entry').find(row=>$('.text-btn',row)?.dataset.entry===(payload.id||result.id));
        if(active)active.scrollIntoView({block:'nearest'});
      }
    }catch {
      screen.replaceChildren();filters.replaceChildren();
      failure('已保存，但面板刷新失败。请点击刷新重新加载。');
    }
  }

  function choose(values,selected,key){
    filters.innerHTML='<div class="chips" role="group" aria-label="统计维度">'+Object.entries(values).map(([id,text])=>
      btn('change',text,'','data-'+key+'="'+id+'" aria-pressed="'+String(selected===id)+'"')).join('')+'</div>';
  }
  const metric = (key,title,v,tip) =>
    '<div class="metric"><div class="metric-title">'+title+icon(key)+'</div><strong class="value">'+esc(v)+'</strong><small>'+esc(tip)+'</small></div>';
  const track = (title,label,n,total,cls='') =>
    '<div class="track '+cls+'"><div class="row"><span>'+esc(title)+'</span><b>'+esc(label)+'</b></div><progress aria-label="'+esc(title)+'" max="'+Math.max(1,total)+'" value="'+Math.max(0,n)+'"></progress></div>';
  function ranked(rows,alt=false){
    if(!rows.length)return empty('暂无统计记录');
    const max=Math.max(1,...rows.map(x=>num(x.count)));
    return '<div class="tracks">'+rows.map(x=>track(x.label,fmt(x.count)+' 次',num(x.count),max,alt?'alt':'')).join('')+'</div>';
  }
  function trend(rows){
    const days=[...rows].sort((a,b)=>String(a.label).localeCompare(String(b.label))).slice(-14);
    if(!days.length)return empty('暂无每日数据');
    const peak=Math.max(0,...days.flatMap(d=>[num(d.visitors),num(d.chats)]));
    const x=i=>days.length===1?265:52+430*i/(days.length-1);
    const y=n=>182-160*num(n)/(peak||1);
    const parts=['<div class="chart"><svg viewBox="0 0 500 200" preserveAspectRatio="none" role="img" aria-label="访客与对话变化趋势">'];
    for(let j=0;j<5;j++){
      const lineY=22+j*40, mark=peak*(4-j)/4;
      const label=mark>=10000?fmt(Math.round(mark/1000)/10)+'万':fmt(mark);
      parts.push('<path d="M48 '+lineY+' H500" stroke="#e1ece8" stroke-dasharray="4 4"/>');
      if(peak && j%2===0)parts.push('<text x="39" y="'+(lineY+5)+'" font-size="13" fill="#59716a" text-anchor="end">'+label+'</text>');
    }
    for(const [key,color] of [['visitors','#087557'],['chats','#7961bd']]){
      const points=days.map((d,i)=>x(i)+','+y(d[key])).join(' ');
      parts.push('<polyline points="'+points+'" stroke="'+color+'" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
      days.forEach((d,i)=>parts.push('<circle cx="'+x(i)+'" cy="'+y(d[key])+'" r="3.8" fill="'+color+'" stroke="white" stroke-width="1.5"><title>'+esc(d.label)+'　访客 '+fmt(d.visitors)+'　对话 '+fmt(d.chats)+'</title></circle>'));
    }
    parts.push('</svg></div><div class="chart-labels"><span>'+esc(days[0].label)+'</span><span>峰值 '+fmt(peak)+'</span><span>'+esc(days.at(-1).label)+'</span></div>');
    return parts.join('');
  }
  function budget(name,n,limit){
    return track(name,limit?money(n)+' / '+money(limit):'已关闭云端',limit?num(n)/num(limit):0,1,!limit || n>=limit*.8?'risk':'');
  }

  function overview(){
    choose({today:'今天',month:'本月'},period,'period');
    const {stats,settings:s}=data,r=stats[period];
    const metrics=metric('visitors','访客数',fmt(r.visitors),'打开助手的访客，按网络地址去重')+
      metric('chat','对话次数',fmt(r.chats),'云端 '+fmt(r.cloud)+' · 本地 '+fmt(r.local))+
      metric('layers','Token 用量',fmt(r.inputTokens+r.outputTokens),'输入 '+fmt(r.inputTokens)+' · 输出 '+fmt(r.outputTokens))+
      metric('coin','预估费用',money(r.cost),'含连接测试，按配置单价估算');
    const budgetBox='<div class="tracks">'+budget('今日预算',stats.today.cost,s.dailyBudget)+budget('本月预算',stats.month.cost,s.monthlyBudget)+'</div>';
    const state=!s.enabled?'云端已停用':!s.keySet?'待配置密钥':!s.priceConfirmed?'待确认单价':!s.dailyBudget||!s.monthlyBudget?'预算已关闭':stats.today.cost>=s.dailyBudget||stats.month.cost>=s.monthlyBudget?'已达预算':'云端已配置';
    const count=data.editorial?.drafts.filter(d=>d.status==='pending').length||0;
    const alert=count?'<div class="review-notice tip safe"><span>有 '+count+' 份知识条目或月报等你审核。发布前仅在后台可见。</span>'+btn('review','去审核 '+icon('arrow'),'text-btn')+'</div>':'';
    return '<div class="metrics">'+metrics+'</div>'+alert+'<div class="split">'+
      panel('访客与对话',trend(stats.daily),'最近 14 天','<div class="actions"><span class="line-key">访客</span><span class="line-key alt">对话</span></div>')+
      panel('预算进度',budgetBox+'<div class="form-foot dim"><span>'+esc(s.model)+'</span>'+btn('settings','配置模型','text-btn')+'</div>','',tag(state,state==='云端已配置'?'':'pending'))+'</div>'+
      '<div class="pair">'+panel('本月常见问题',ranked(stats.topics.slice(0,5)),'按提问次数排序',btn('insights','查看全部','text-btn'))+
      panel('本月案例点击',ranked(stats.clicks.slice(0,5),true),'同一访客的同一案例每天计一次',btn('insights','查看全部','text-btn'))+'</div>';
  }
  function usageTable(rows,label){
    if(!rows.length)return empty('暂无用量记录');
    const columns=[label,'访客','对话','云端','本地','输入 Token','输出 Token','预估费用'];
    return '<div class="table-wrap" role="region" tabindex="0" aria-label="'+label+'用量表"><table><thead><tr>'+
      columns.map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(r=>'<tr><td>'+esc(r.label)+'</td>'+['visitors','chats','cloud','local','inputTokens','outputTokens'].map(k=>'<td>'+fmt(r[k])+'</td>').join('')+'<td>'+esc(money(r.cost))+'</td></tr>').join('')+'</tbody></table></div>';
  }
  function billing(){
    choose({daily:'每日',monthly:'每月',models:'模型'},group,'group');
    const {stats}=data;
    const rows=[...stats[group]];
    if(group!=='models')rows.sort((a,b)=>String(b.label).localeCompare(String(a.label)));
    return '<div class="metrics">'+[stats.today,stats.month].map((r,i)=>{
      const key=i?'本月':'今日';
      return metric('layers',key+' Token',fmt(r.inputTokens+r.outputTokens),'输入 '+fmt(r.inputTokens)+' · 输出 '+fmt(r.outputTokens))+
        metric('coin',key+'预估费用',money(r.cost),'云端对话 '+fmt(r.cloud)+' 次');
    }).join('')+'</div>'+panel(group==='models'?'本月模型用量':'用量明细',usageTable(rows,{daily:'日期',monthly:'月份',models:'模型'}[group]),
      '费用单位为人民币，实际费用以百炼账单为准。');
  }
  function insights(){
    return feedbackOverview()+'<div class="pair">'+panel('本月问题主题',ranked(data.stats.topics),'仅显示分类与数量，不展示原始对话。')+
      panel('本月案例点击',ranked(data.stats.clicks,true),'同一访客同一天点击同一案例只计一次。')+'</div>';
  }
  function feedbackOverview(){
    const m=data.editorial;
    if(!m)return '';
    const stats=metric('chat','有帮助',fmt(m.totals.helpful),'本月访客主动评价')+
      metric('chat','没答到',fmt(m.totals.miss),'优先检查回答是否切题')+
      metric('layers','图不对',fmt(m.totals.wrong),'检查章节与画面关联')+
      metric('book','未命中资料',fmt(m.totals.gap),'含站外问题和资料缺口');
    function label(r){
      const dest=data.targets.find(t=>t.id===r.target);
      if(!dest||!/^\/(?!\/)/.test(dest.href))return esc(r.label);
      const url=new URL(dest.href,location.origin);
      if(url.origin!==location.origin)return esc(r.label);
      if(r.shot){
        if(r.view)url.searchParams.set('view',r.view);
        url.searchParams.set('shot',r.shot);
        url.hash='';
      }
      return '<a class="target-link" href="'+esc(url.href)+'" target="_blank" rel="noopener noreferrer">'+esc(r.label)+icon('external')+'</a>';
    }
    function counts(rows,fields,name){
      if(!rows.length)return empty('本月暂无记录');
      return '<div class="table-wrap" role="region" tabindex="0" aria-label="'+name+'"><table class="counts"><thead><tr><th scope="col">项目与画面</th>'+
        Object.values(fields).map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+
        rows.map(r=>'<tr><td>'+label(r)+'</td>'+Object.keys(fields).map(k=>'<td data-label="'+esc(fields[k])+'">'+fmt(r[k])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    }
    return '<div class="metrics">'+stats+'</div>'+
      panel('本月反馈与知识缺口',counts(m.feedback,{miss:'没答到',wrong:'图不对',gap:'未命中资料',helpful:'有帮助'},'按画面统计反馈'),
        '按没答到、图不对和未命中资料的合计次数排序。点击画面核对原图。只统计分类与数量。',btn('library','管理知识库','text-btn'))+
      panel('本月探索路径',counts(m.funnel,{start:'开始体验',complete:'完成作答',change:'切换条件',proof:'核对原图',case:'查看案例',export:'导出手记'},'互动节点次数'),
        '统计各步触发次数。访客可以跳过步骤或提前看原图，数据不代表独立访客数。');
  }
  function library(){
    return panel('知识条目','<div class="knowledge-tools"><input aria-label="搜索知识" placeholder="搜索标题、正文或关键词" type="search" id="search">'+
      '<select aria-label="按启用状态筛选" id="active-filter"><option value="all">全部状态</option><option value="on">已启用</option><option value="off">已停用</option></select>'+
      btn('new',icon('plus')+'新增条目','primary',data.knowledge.length>=200?'disabled':'')+
      '</div><div id="entries"></div>','内置条目可编辑或停用，自建条目可以删除。',tag(data.knowledge.length+' / 200','off'));
  }
  function showEntries(){
    const q=$('#search').value.trim().toLowerCase(),state=$('#active-filter').value;
    const rows=data.knowledge.filter(k=>(state==='all'||k.active===(state==='on')) &&
      [k.title,k.body,k.keywords].some(v=>String(v).toLowerCase().includes(q)));
    const pages=Math.max(1,Math.ceil(rows.length/10));
    libPage=Math.min(libPage,pages);
    $('#entries').innerHTML=rows.length?rows.slice((libPage-1)*10,libPage*10).map(k=>{
      const attr='data-entry="'+esc(k.id)+'"';
      const linked=data.targets.find(t=>t.id===k.target)?.title;
      return '<article class="entry"><div><div class="entry-title"><h3>'+esc(k.title)+'</h3>'+
        status(k.active,'已启用','已停用')+(k.builtin?tag('内置','off'):'')+'</div><p>'+esc(k.body)+'</p>'+
        (k.keywords?'<small>关键词　'+esc(k.keywords)+'</small>':'')+(linked?'<small>关联页面　'+esc(linked)+'</small>':'')+
        '</div><div class="actions">'+btn('edit','编辑','text-btn',attr)+btn('toggle',k.active?'停用':'启用','text-btn',attr)+
        (k.builtin?'':btn('delete','删除','text-btn warn',attr))+'</div></article>';
    }).join('')+'<div class="form-foot"><small>共 '+rows.length+' 条 · 第 '+libPage+' / '+pages+' 页</small><div class="actions">'+
      btn('prev','上一页','ghost',libPage===1?'disabled':'')+btn('next','下一页','ghost',libPage===pages?'disabled':'')+'</div></div>':empty('未找到知识条目');
  }
  const options=(items,value)=>items.map(([id,label])=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(label)+'</option>').join('');
  const field=(title,name,content,hint='')=>'<label><span>'+title+'</span>'+content+(hint?'<small>'+hint+'</small>':'')+'</label>';
  const check=(title,name,checked)=>'<label class="check"><input type="checkbox" name="'+name+'" '+(checked?'checked':'')+'>'+title+'</label>';
  const area=(title,name,value,count,rows,required=true)=>field(title,name,
    '<textarea name="'+name+'" rows="'+rows+'" maxlength="'+count+'" '+(required?'required':'')+'>'+esc(value)+'</textarea>');
  const submit=(text,cls='primary')=>'<button type="submit" class="'+cls+'">'+text+'</button>';
  const end=(text='保存设置',extra='')=>'<div class="form-foot"><p class="error" role="alert"></p><div class="actions">'+extra+submit(text)+'</div></div>';
  function openModal(title,content,handler){
    modalFocus=document.activeElement;modalDirty=false;modalHandler=handler;
    $('#dialog-title').textContent=title;
    view.innerHTML='<form id="modal-form" class="grid-form" method="post">'+content+'</form>';
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function confirmAction(title,info,label,action,remove=false){
    openModal(title,'<p>'+esc(info)+'</p><div class="form-foot"><p class="error" role="alert"></p><div class="actions">'+
      btn('dismiss','取消','secondary','autofocus')+submit(label,remove?'danger':'primary')+'</div></div>',action);
  }
  function record(k){
    const {id,title,body,keywords,target,active}=k;
    return {id,title,body,keywords,target,active};
  }
  function editor(k){
    const targets=[['','不关联页面'],...data.targets.map(t=>[t.id,t.title])];
    openModal(k?'编辑知识条目':'新增知识条目',
      field('标题','title','<input name="title" value="'+esc(k?.title)+'" maxlength="90" required autofocus>')+
      area('正文','body',k?.body,1800,7)+
      field('关键词','keywords','<input name="keywords" value="'+esc(k?.keywords)+'" maxlength="300" placeholder="可填写与条目有关的关键词">')+
      field('关联页面','target','<select name="target">'+options(targets,k?.target||'')+'</select>')+
      check('启用此条目','active',k?.active??true)+end('保存条目',btn('dismiss','取消')),async f=>{
        const item=k?record(k):{};
        for(const key of ['title','body','keywords','target'])item[key]=f.elements.namedItem(key).value.trim();
        if(!item.title||!item.body)throw new Error('标题和正文不能为空。');
        item.active=f.elements.active.checked;
        await save('knowledge',item,'知识条目已保存');
      });
  }

  function review(){
    if(!data.editorial)return empty('当前服务尚未启用内容审核。');
    const all=data.editorial.drafts;
    const tabs={pending:'待审核',approved:'已通过',rejected:'已驳回'};
    choose(Object.fromEntries(Object.entries(tabs).map(([id,title])=>[id,title+' '+all.filter(d=>d.status===id).length])),reviewFilter,'review');
    const list=all.filter(d=>d.status===reviewFilter);
    function group(category,title,hint){
      const rows=list.filter(d=>d.category===category);
      const body=rows.map(d=>{
        const pending=d.status==='pending',approved=d.status==='approved';
        const item=d.saved||(approved&&d.current)||d.proposed;
        const attr='data-draft="'+esc(d.id)+'"';
        let actions=pending?btn('inspect','预览并编辑','secondary',attr)+btn('reject','驳回','text-btn warn',attr):
          btn('inspect','查看全文','text-btn',attr)+btn('restore',approved?'重新编辑':'恢复审核','secondary',attr);
        if(d.current&&category==='report')actions+=btn('withdraw','撤下月报','text-btn warn',attr);
        const badges=(d.saved&&pending?tag('已保存草稿','pending'):'')+
          (d.current?(d.current.active===false?tag('知识条目已停用','off'):tag(approved?'已发布':'另有已发布版本')):approved?tag('已从知识库移除','off'):'');
        return '<article class="entry"><div><div class="entry-title"><h3>'+esc(item.title)+'</h3>'+badges+'</div>'+
          '<p>'+esc(item.body.replace(/\s*\n+\s*/g,'　'))+'</p><small>'+esc(d.updated)+' 更新</small></div><div class="actions">'+actions+'</div></article>';
      }).join('');
      return panel(title,body||empty('暂无'+tabs[reviewFilter]+'的'+title),hint,tag(rows.length+' 份','off'));
    }
    return group('knowledge','项目知识','每次发布站点时，按工作台、案例与技术资料的变动生成草稿。审核通过后供 NIE 检索。')+
      group('report','开发月报','汇总同月的公开工作台记录。发布后访客可以查看，撤下后保留草稿。');
  }
  function reviewAction(action,id){
    const item=data.editorial.drafts.find(d=>d.id===id);
    if(!item)return;
    const {category,status,revision,current,proposed,saved}=item;
    const report=category==='report';
    const entry=saved||(status==='approved'&&current)||proposed;
    if(action==='inspect'){
      const plain=(text)=>'<p class="draft-full">'+esc(text)+'</p>';
      const compare=(label,doc)=>'<details class="draft-compare"><summary>'+esc(label)+'</summary><h3>'+esc(doc.title)+'</h3>'+plain(doc.body)+'</details>';
      if(status!=='pending'){
        openModal(status==='approved'?'已审核内容':'已驳回草稿',
          '<h3>'+esc(entry.title)+'</h3>'+plain(entry.body)+(current&&status==='rejected'?compare('查看线上版本',current):'')+
          '<div class="actions end">'+btn('dismiss','关闭')+'</div>',()=>dialog.close());
        return;
      }
      const targets=[['','不关联页面'],...data.targets.map(t=>[t.id,t.title])];
      const warning=report?'发布后，访客可以查看本月月报。':'发布后，此条目会启用，NIE 可在回答中引用。';
      const inputs=field('标题','title','<input maxlength="90" name="title" required value="'+esc(entry.title)+'">')+
        area('正文','body',entry.body,report?12000:1800,report?12:8)+
        (report?'':field('关键词','keywords','<input maxlength="300" name="keywords" value="'+esc(entry.keywords)+'">')+
          field('关联页面','target','<select name="target">'+options(targets,entry.target||'')+'</select>'));
      const footer='<div class="form-foot"><p class="error" role="alert"></p><div class="actions">'+btn('dismiss','取消','text-btn')+
        '<button type="submit" value="save" class="secondary">保存草稿</button>'+
        '<button type="submit" value="publish" class="primary">'+(report?'发布月报':'发布到知识库')+'</button></div></div>';
      openModal(report?'审核开发月报':'审核项目知识',
        '<p class="tip safe">'+warning+'请核对公开范围和研发状态。</p>'+
        (saved?compare('对照最新生成的文稿',proposed):'')+(current?compare('对照当前发布内容',current):'')+
        inputs+(current?check('发布时替换当前版本'+(current.active===false?'并重新启用':''),'replace',false):'')+footer,async(f,button)=>{
          const act=button==='publish'?'publish':'save';
          const payload={id,revision,action:act};
          for(const key of report?['title','body']:['title','body','keywords','target'])
            payload[key]=f.elements.namedItem(key).value.trim();
          if(current&&act==='publish'){
            if(!f.elements.namedItem('replace').checked)throw Error('请勾选确认替换当前版本。');
            payload.replace=true;
            if(!report)payload.current=current;
          }
          await save('editorial',payload,act==='publish'?(report?'月报已发布':'知识条目已发布'):'草稿已保存，尚未发布');
        });
      return;
    }
    const controls={
      restore:['恢复审核','将这份内容放回待审核列表。原有发布内容保持不变。','恢复审核','已恢复到待审核列表'],
      reject:['驳回草稿','驳回后不会发布这份草稿。你仍可从已驳回列表恢复。','确认驳回','草稿已驳回'],
      withdraw:['撤下月报','访客将不再看到这个月的月报。其他月份不受影响。','确认撤下','月报已撤下']
    };
    const [title,desc,button,done]=controls[action];
    confirmAction(title,'“'+entry.title+'”　'+desc,button,()=>save('editorial',{id,revision,action},done),action!=='restore');
  }

  function appearance(){
    const current=data.defaultIp==='reef'?'reef':'mint';
    const themes=[
      ['mint','MINT BUG','男生 IP · 薄荷绿','close.webp'],
      ['reef','海底工作室','海绵宝宝 · 海洋蓝','reef/reef-01-poster.webp']
    ];
    const cards=themes.map(([id,title,detail,image])=>
      '<label class="ip-card"><img src="../assets/'+image+'" alt="" width="480" height="270">'+
      '<span class="ip-meta"><input type="radio" name="defaultIp" value="'+id+'" required'+(id===current?' checked':'')+'>'+
      '<span><strong>'+title+'</strong><small>'+detail+'</small></span>'+
      (id===current?tag('当前默认'):'')+'</span></label>').join('');
    return '<form id="appearance" method="post" autocomplete="off">'+panel('默认主题',
      '<div class="ip-options" role="radiogroup" aria-label="作品站默认主题">'+cards+'</div>'+
      '<div class="form-foot"><small>两套主题共用项目、智能助手和探索记录。昼夜模式可独立切换。</small>'+
      '<div class="actions"><button type="submit" class="primary" disabled>保存默认主题</button></div></div>',
      '保存后，首次访问或跟随网站设置的访客会在下次加载时看到此主题。手动选过主题的访客会保留自己的选择。')+'</form>';
  }
  function persona(){
    const s=data.settings;
    return '<form class="grid-form" id="persona" method="post">'+panel('角色与欢迎语',
      '<div class="stack">'+area('欢迎语','welcome',s.welcome,120,3,false)+area('角色风格','style',s.style,600,7,false)+
      '<small>欢迎语最多 120 字，角色风格最多 600 字。请勿写入个人资料或访问凭据。</small>'+end('保存角色')+'</div>',
      '设定助手的首次问候和答复方式。')+'</form>';
  }
  const numeric = {
    temperature:['温度',0,1,'any','数值越高，回答的随机性越强。'],
    maxTokens:['单次输出上限（Token）',128,1200,1],
    maxChars:['单次提问上限（字符）',50,1000,1],
    perMinute:['每位访客每分钟上限（次）',1,30,1],
    perDay:['每位访客每日上限（次）',1,300,1],
    dailyBudget:['每日预算（元）',0,10000,'any'],
    monthlyBudget:['每月预算（元）',0,10000,'any'],
    inputPrice:['输入单价（元 / 百万 Token）',0.0001,10000,'any'],
    outputPrice:['输出单价（元 / 百万 Token）',0.0001,10000,'any']
  };
  function numberField(k){
    const [label,min,max,step,hint]=numeric[k];
    return field(label,k,'<input type="number" name="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+num(data.settings[k])+'" required>',
      (hint||'')+'范围 '+min+' 至 '+max);
  }
  function settings(){
    const s=data.settings;
    const models=['qwen-plus','qwen-flash','qwen-turbo','qwen-max'];
    const service=panel('百炼模型','<div class="stack">'+check('启用云端回答','enabled',s.enabled)+
      '<div class="form-grid">'+field('模型','model','<select name="model">'+options(models.map(x=>[x,x]),s.model)+'</select>')+
      field('服务地域','region','<select name="region">'+options([['beijing','北京'],['singapore','新加坡']],s.region)+'</select>')+
      numberField('temperature')+numberField('maxTokens')+'</div>'+
      field('写入新密钥','apiKey','<input type="password" name="apiKey" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="240" minlength="12" placeholder="留空保留现有密钥">',
        '只在更换时填写。密钥应与服务地域一致，保存后无法查看。')+
      '<div class="actions">'+btn('test','测试已保存的连接')+'<small id="test-result" role="status">测试可能产生少量费用。</small></div></div>',
      '连接测试仅使用已保存的配置。',status(s.keySet,'已配置密钥','未配置密钥'));
    const prices=panel('单价与预算','<div class="form-grid">'+numberField('inputPrice')+numberField('outputPrice')+
      '<div class="wide stack"><div id="price-tip" class="tip" '+(s.priceConfirmed?'hidden':'')+'>当前价格待核对。未确认单价前，云端调用将暂停。</div>'+
      check('我已核对所选模型和地域的人民币单价','priceConfirmed',s.priceConfirmed)+'</div>'+
      numberField('dailyBudget')+numberField('monthlyBudget')+
      '<small class="wide">任一预算设为 0 时，云端回答将暂停。费用按输入与输出 Token 估算，实际扣费以服务商账单为准。</small></div>',
      '示例价格仅用于估算。更换地域、模型或单价后需重新确认。');
    const limits=panel('访问配额','<div class="form-grid">'+numberField('maxChars')+numberField('perMinute')+numberField('perDay')+'</div>');
    return '<form class="grid-form" id="settings" method="post" autocomplete="off">'+service+prices+limits+end('保存模型与预算')+'</form>';
  }
  function account(){
    return '<form id="password" class="narrow" method="post">'+panel('修改管理员密码',
      '<div class="stack">'+field('当前密码','password','<input type="password" name="password" autocomplete="current-password" required>')+
      field('新密码','newPassword','<input type="password" name="newPassword" autocomplete="new-password" minlength="14" maxlength="128" required>','请使用 14 至 128 个字符。')+
      field('确认新密码','repeat','<input type="password" name="repeat" autocomplete="new-password" minlength="14" maxlength="128" required>')+
      end('修改密码')+'</div>','修改成功后请使用新密码重新登录。')+'</form>';
  }
  function render(){
    const renderers={home:overview,billing,insights,review,library,persona,settings,appearance,account};
    filters.replaceChildren();
    $('#notice').hidden=true;
    for(const b of $$('[data-page]')){
      if(b.dataset.page===page)b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    }
    document.title=pages[page]+' · NIE. 运营后台';
    $('#page-title').textContent=$('#current').textContent=pages[page];
    screen.innerHTML=renderers[page]();
    if(page==='library')showEntries();
  }
  function updateSettings(f){
    const next=Object.fromEntries(cleanFields.map(k=>[k,data.settings[k]]));
    for(const el of f.elements){
      if(cleanFields.includes(el.name))next[el.name]=el.type==='checkbox'?el.checked:
        el.type==='number'?el.valueAsNumber:el.value.trim();
    }
    const key=f.elements.namedItem('apiKey');
    if(key){
      if(key.value)next.apiKey=key.value;
      key.value='';
      if(next.apiKey&&!/^[!-~]{12,240}$/.test(next.apiKey))throw new Error('密钥应为 12 至 240 个可打印字符，不能包含空格。');
    }
    return save('settings',next,'设置已保存');
  }
  async function updatePassword(f){
    const a=f.elements.namedItem('password'),b=f.elements.newPassword,c=f.elements.repeat;
    if(b.value!==c.value)throw new Error('两次输入的新密码不一致。');
    if(a.value===b.value)throw new Error('新密码须与当前密码不同。');
    const result=request('password',{password:a.value,newPassword:b.value});
    f.reset();
    if(await result)resetSession('密码已更新，请重新登录。',true);
  }
  const mayLeave=()=>!dirty || window.confirm('尚有未保存的修改，确认放弃并离开吗？');
  function navigate(next){
    if(page===next){menu(false);return}
    if(!mayLeave())return;
    menu(false);page=next;dirty=false;libPage=1;
    render();
    window.scrollTo(0,0);
    $('#content').focus({preventScroll:true});
  }
  function dismiss(){
    if(!modalDirty||window.confirm('确认放弃本次修改吗？'))dialog.close();
  }

  document.addEventListener('submit',e=>{
    e.preventDefault();
    const form=e.target;
    run(async()=>{
      if(form===login){
        const future=request('login',{password:$('#login-pass').value});
        login.reset();
        if(await future)await dashboard();
      }else if(form.id==='password')await updatePassword(form);
      else if(form.id==='appearance')await save('appearance',{defaultIp:form.elements.defaultIp.value},'默认主题已更新');
      else if(form.id==='persona'||form.id==='settings')await updateSettings(form);
      else if(form.id==='modal-form'&&modalHandler)await modalHandler(form,e.submitter?.value);
    });
  });
  $('#open-menu').onclick=()=>menu(true);
  $('.shade').onclick=()=>menu(false);
  compact.addEventListener('change',()=>menu(false));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&document.body.classList.contains('drawer')){
      menu(false);$('#open-menu').focus();
    }
  });
  $('#refresh').onclick=()=>{
    if(mayLeave())run(()=>dashboard('数据已刷新'));
  };
  $('#logout').onclick=()=>{
    if(!mayLeave())return;
    menu(false);
    run(async()=>{if(await request('logout',{}))resetSession()});
  };
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy)dismiss()});
  dialog.addEventListener('close',()=>{
    view.replaceChildren();
    modalDirty=false;modalHandler=null;
    if(modalFocus?.isConnected)modalFocus.focus();
    modalFocus=null;
  });
  view.addEventListener('input',()=>{modalDirty=true});
  screen.addEventListener('input',e=>{
    const field=e.target;
    if(field.id==='search'||field.id==='active-filter'){
      libPage=1;showEntries();return;
    }
    if(!field.form)return;
    if(field.name==='defaultIp'){
      dirty=field.value!==data.defaultIp;
      $('button[type=submit]',field.form).disabled=!dirty;
      return;
    }
    dirty=true;
    if(['model','region','inputPrice','outputPrice'].includes(field.name)){
      field.form.elements.priceConfirmed.checked=false;
      $('#price-tip').hidden=false;
    }
    if(field.name==='priceConfirmed')$('#price-tip').hidden=field.checked;
  });
  window.addEventListener('beforeunload',e=>{
    if(dirty||modalDirty){e.preventDefault();e.returnValue=''}
  });
  window.addEventListener('pageshow',e=>{
    if(e.persisted){resetSession();run(()=>dashboard())}
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||busy||b.disabled)return;
    if(b.dataset.page){navigate(b.dataset.page);return}
    const act=b.dataset.act;
    if(!act)return;
    const k=data?.knowledge.find(item=>String(item.id)===b.dataset.entry);
    if(act==='change'){
      if(b.dataset.period)period=b.dataset.period;
      if(b.dataset.group)group=b.dataset.group;
      if(b.dataset.review)reviewFilter=b.dataset.review;
      render();$('[aria-pressed=true]',filters).focus({preventScroll:true});
    }else if(act==='settings'||act==='insights'||act==='review'||act==='library'){
      if(act==='review')reviewFilter='pending';
      navigate(act);
    }else if(b.dataset.draft)reviewAction(act,b.dataset.draft);
    else if(act==='new')editor();
    else if(act==='edit'&&k)editor(k);
    else if(act==='delete'&&k&&!k.builtin){
      confirmAction('删除知识条目','确定删除“'+k.title+'”吗？删除后无法恢复。','确认删除',
        ()=>save('delete',{id:k.id},'已删除知识条目'),true);
    }else if(act==='toggle'&&k){
      run(()=>save('knowledge',{...record(k),active:!k.active},k.active?'条目已停用':'条目已启用'));
    }else if(act==='prev'||act==='next'){
      libPage+=act==='next'?1:-1;
      showEntries();
      $('#search').scrollIntoView({block:'center'});
      $('#search').focus({preventScroll:true});
    }else if(act==='dismiss')dismiss();
    else if(act==='test'){
      if(dirty){$('#test-result').textContent='有未保存的设置，请先保存再测试。';return}
      run(async()=>{
        const el=$('#test-result');
        el.textContent='正在测试连接…';
        try{
          const reply=await request('test',{});
          if(reply)el.textContent='连接成功，模型已响应。';
        }catch(e){el.textContent=e.message}
      });
    }
  });
  run(()=>dashboard());
})();
