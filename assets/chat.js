(() => {
  'use strict';
  const toggle = document.getElementById('mini-toggle');
  if (!toggle || document.getElementById('nie-chat')) return;
  const site = new URL('../', document.currentScript.src);
  const file = location.protocol === 'file:';
  const phone = matchMedia('(max-width: 620px), (max-height: 500px) and (pointer: coarse)');
  // Keep the existing tab's conversation when the visitor changes IP.
  const key = 'nie:chat:reef:v1';
  const identity=window.NieIdentity;
  // Card images follow the active IP even when a turn was saved in the other skin.
  const portraits=identity.mint
    ? {home:'close.webp',about:'face.webp',works:'linkflow.webp',stack:'tools.webp',lab:'coding.webp'}
    : {home:'reef/share.webp',about:'reef/avatar.svg',works:'reef/linkflow.webp',stack:'reef/tools.svg',lab:'reef/coding.webp'};
  const tools=window.NieNavigator;
  const projects = {linkflow:'LINKFLOW', meeting:'Meeting Copilot', mochi:'Mochi Fit Sleep', coding:'AI Coding Starter'};
  const prompts = {
    home: [
      ['给我一个只看 AI 的两分钟路线','Plan a two-minute AI tour'],
      ['帮我对比安卓和 iOS 的手环页面','Compare Android and iOS band screens'],
      ['帮我播放车辆运输录屏','Play the truck delivery demo']
    ],
    linkflow: [
      ['一箱货是怎么入库上架的？','How does a box get onto a shelf?'],
      ['能追踪车辆到站和签收吗？','Can I track trucks from dispatch to delivery?'],
      ['三维回放用了什么技术？','What powers the 3D replay?']
    ],
    meeting: [
      ['小聆怎样核对会议原话？','How can I verify the original discussion?'],
      ['MCP 提供哪些只读工具？','Which read-only tools are available via MCP?'],
      ['一场会议的费用怎么算？','How is the cost of a meeting estimated?']
    ],
    coding: [
      ['两个 AI 怎么分头做开发？','How do two agents share a development task?'],
      ['怎么知道任务是否已经发布？','How can I check if a change has shipped?'],
      ['如何对照设计稿做验收？','How are designs checked against the result?']
    ],
    mochi: [
      ['手环断连还会继续计时吗？','Does the timer keep running if my band disconnects?'],
      ['怎么记录昨晚的睡眠？','How does the morning sleep check-in work?'],
      ['小程序和手机 App 有什么区别？','How does the mini program differ from the app?']
    ]
  };
  const detailPrompts = {
    racks:['不同货架的库位怎么区分？','How can I tell which shelf positions are occupied?'],
    vehicles:['怎么在车厢里定位一个箱子？','Can I locate a specific box in a truck?'],
    operations:['园区里怎么给行人让路？','How do warehouse robots yield to people?'],
    tracking:['充电桩故障后怎么改派？','What happens when a charging point fails?'],
    mcp:['如何让 AI 只读查询会议纪要？','How can an AI read meeting minutes without editing them?'],
    costs:['为什么开会 42 分钟会计费 84 分钟？','Why can a 42-minute call count as 84 minutes?'],
    cloud:['哪些数据会发送到云端？','What data goes to cloud providers?'],
    review:['评审时怎么追溯需求变更？','How can I trace a change in requirements?'],
    band:['配对手环要开放哪些权限？','What permissions does a fitness band need?'],
    exercise:['运动途中手环断开了怎么办？','What happens if a band disconnects mid-run?'],
    sleep:['晨间记录怎么回顾一周的作息？','Can I review a week of sleep check-ins?'],
    account:['如何管理健康数据授权？','How do I manage health data permissions?'],
    notes:['有哪些值得读的开发笔记？','Which development notes should I read?'],
    lab:['会议数据不能出内网，怎么配？','Configure the lab for a private network'],
    stack:['NIE 常用什么技术做项目？','Which technologies does NIE use?'],
    about:['介绍一下 NIE 的开发方向','What kind of software does NIE build?'],
    workbench:['哪些项目用到了 AI？','Which projects use AI?']
  };
  const icons = {
    mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8',
    settings:'M4 7h4m4 0h8M4 17h9m4 0h3M8 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0m5 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
    menu:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
    close:'M6 6l12 12M18 6 6 18', arrow:'M4 12h15m-6-6 6 6-6 6',
    send:'M12 20V4M5 11l7-7 7 7', stop:'M6 6h12v12H6z',
    delete:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    privacy:'M12 3 4 6v5q0 6 8 10 8-4 8-10V6z M9 12l2 2 4-4',
    down:'M12 4v16m-7-7 7 7 7-7',
    star:'M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10z'
  };
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    const path = document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','nc-icon');
    path.setAttribute('d',icons[name]);
    svg.append(path);
    return svg;
  }
  function label(node, text) {
    node.title = text;
    node.setAttribute('aria-label', text);
  }
  const chat = el('dialog');
  chat.id = 'nie-chat';
  chat.setAttribute('aria-labelledby','nc-title');
  // The template is fixed. No service responses, query strings or visitor input enter this markup.
  chat.innerHTML = '<div class="nc-top">'+
    '<div class="nc-face"></div><div class="nc-identity"><strong id="nc-title">NIE</strong><span class="nc-source"></span></div>'+
    '<button type="button" class="nc-lang"></button><button type="button" class="nc-menu"></button>'+
    '<button type="button" class="nc-close" autofocus></button></div>'+
    '<div class="nc-window">'+
      '<div class="nc-scroll" tabindex="0"><div class="nc-intro">'+
        '<div class="nc-drawing" aria-hidden="true"></div><h3></h3><p></p></div>'+
        '<div class="nc-list"></div><div class="nc-prompts"></div>'+
      '</div><button class="nc-latest" type="button" hidden></button></div>'+
    '<div class="nc-base"><div class="nc-confirm" hidden><span></span><button type="button" class="nc-no"></button>'+
      '<button type="button" class="nc-yes"></button></div>'+
      '<div class="nc-rail"><span class="nc-place"></span><button type="button" class="nc-clear"></button></div>'+
      '<form class="nc-form"><textarea rows="1" id="nc-input" aria-describedby="nc-policy" enterkeyhint="send"></textarea>'+
      '<button type="submit" class="nc-send"></button></form>'+
      '<p id="nc-policy"></p></div><div class="nc-live" role="status" aria-live="polite" aria-atomic="true"></div>';
  document.body.append(chat);
  const pick = cls => chat.querySelector(cls);
  const intro = pick('.nc-intro'), box = pick('.nc-scroll'), list = pick('.nc-list');
  const form = pick('form'), input = pick('textarea'), send = pick('.nc-send');
  const clear = pick('.nc-clear'), confirm = pick('.nc-confirm'), latest = pick('.nc-latest');
  const chips = pick('.nc-prompts'), langButton = pick('.nc-lang'), status = pick('.nc-source');
  const notice = pick('.nc-live'), policy = pick('#nc-policy');
  const avatar = toggle.querySelector('.nie-mini');
  const settings=el('button','nc-options'),mic=el('button','nc-mic'),links=el('div','nc-extra');
  mic.type=settings.type='button';
  mic.append(icon('mic'));settings.append(icon('settings'));
  send.before(mic);langButton.before(settings);
  intro.append(links);
  mic.onclick=()=>tools.voice(input,lang);
  settings.onclick=tools.settings;
  chat.addEventListener('close',tools.stop);
  for (const cls of ['.nc-face','.nc-drawing']) {
    const copy = avatar.cloneNode(true);
    copy.removeAttribute('hidden');
    pick(cls).append(copy);
  }
  pick('.nc-drawing').append(icon('star'),icon('star'));
  pick('.nc-menu').append(icon('menu'),el('span'));
  pick('.nc-close').append(icon('close'));
  latest.append(icon('down'));
  toggle.setAttribute('aria-haspopup','dialog');
  toggle.setAttribute('aria-controls','nie-chat guide-panel');
  let lang = 'zh', records = [], maxChars = 500, mode = '', welcome = '';
  let active = null, failed = null, view, keepLatest = true, infoTask;
  const tr = (zh,en) => lang === 'en' ? en : zh;
  const str = (text,max=300) => typeof text === 'string' ? text.slice(0,max) : '';
  const questionList = q => Array.isArray(q) ? q.map(x=>str(x,128).trim()).filter(Boolean).slice(0,3) : [];

  function sitePath(raw, image=false) {
    if (typeof raw !== 'string' || raw.length > 500 || !/^\/(?!\/)/.test(raw) || /[\\\s\u0000-\u001f]/.test(raw)) return '';
    try {
      const url = new URL(raw, 'https://nie.invalid/');
      if (url.origin !== 'https://nie.invalid') return '';
      const valid = image ? /^\/assets\/(?:(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:webp|png|avif|jpe?g)|reef\/[a-z0-9_-]+\.svg)$/i :
        /^\/(?:(?:cases\/)?(?:linkflow|meeting|mochi|coding)|about|stack|works|workbench|contact|lab|notes)?\/?$/;
      if (!valid.test(url.pathname)) return '';
      if (url.hash && (image || !/^#title-\d+$/.test(url.hash))) return '';
      return url.pathname + url.search + url.hash;
    } catch { return ''; }
  }
  function cardsOf(data){
    if (!Array.isArray(data)) return [];
    return data.slice(0,4).map(c => ({
      id:str(c?.id,80), title:str(c?.title,100), href:sitePath(c?.href), image:sitePath(c?.image,true)
    })).filter(c=>c.href && c.title && c.id);
  }
  function restore() {
    try {
      lang = sessionStorage.getItem('nie:chat-lang')==='en' ? 'en' : 'zh';
      const saved = JSON.parse(sessionStorage.getItem(key) || '[]');
      if (!Array.isArray(saved)) return;
      records = saved.slice(-18).filter(r=>r?.q && r?.answer).map(r=>({
        q:str(r.q,2000), answer:str(r.answer,16000), cards:cardsOf(r.cards),
        mode:r.mode==='cloud'?'cloud':'local', lang:r.lang==='en'?'en':'zh',
        suggestions:questionList(r.suggestions), page:str(r.page,500),actions:tools.clean(r.actions),voted:r.voted===true
      }));
    } catch { records=[]; }
  }
  function persist(){
    try {
      if (records.length) sessionStorage.setItem(key,JSON.stringify(records.slice(-18)));
      else sessionStorage.removeItem(key);
    } catch { /* An in-memory session is sufficient in private browsing. */ }
  }
  function context() {
    const match=location.pathname.match(/\/cases\/(meeting|linkflow|mochi|coding)(?:\/|$)/);
    const params=new URLSearchParams(location.search);
    const scene=document.body.dataset.scene || params.get('section') || 'home';
    const selected=scene==='works' ? document.querySelector('.project-nav a[aria-current]')?.dataset.section : scene;
    const lab=scene==='lab' ? params.get('project') : '';
    const project=match?.[1] || (Object.hasOwn(projects,lab) ? lab : '') || (Object.hasOwn(projects,selected) ? selected : '');
    const query=new URLSearchParams();
    for (const [k,v] of params) {
      if (['view','shelf','platform','theme','project','shot'].includes(k) && /^[a-z0-9-]{1,32}$/.test(v)) query.set(k,v);
    }
    if(scene==='lab'&&window.NieLab)for(const [k,v] of Object.entries(window.NieLab.state()))query.set(k,v);
    const sub=query.get('view');
    const chapter=match && [...document.querySelectorAll('main [data-view]')].find(node=>node.dataset.view===sub);
    const section=chapter?.querySelector('.label')?.lastChild?.textContent.trim() || '';
    const detail=match ? sub : scene;
    const rootPath=match ? '/cases/'+project+'/' : scene==='home' ? '/' : '/'+(scene==='works' && project ? project : scene);
    const frame=chapter&&[...chapter.querySelectorAll('figure[data-shot]')].find(f=>f.dataset.shot===query.get('shot'));
    return {page:rootPath+(query.size?'?'+query:''),project,detail,section:frame?.querySelector('img')?.alt||section};
  }
  function alternatives(){
    const last=records.at(-1);
    if (last?.page===view.page && last.lang===lang && last.suggestions.length) return last.suggestions;
    const promptsForPage=(prompts[view.project] || prompts.home).slice();
    if (Object.hasOwn(detailPrompts,view.detail)) promptsForPage.unshift(detailPrompts[view.detail]);
    if(view.page.includes('shot='))promptsForPage.unshift(['请讲解这一屏','Explain this screen']);
    return promptsForPage.slice(0,3).map(pair=>tr(...pair));
  }
  function paintStatus(){
    const state=active?.mode || mode;
    status.textContent=active && !active.answer ? tr('思考中…','Thinking…') :
      state==='cloud' ? tr('AI 导览','AI guide') : state==='local' ? tr('本地知识库','Local guide') :
      state==='offline' ? tr('暂时离线','Offline') : tr('正在连接…','Connecting…');
    chat.dataset.service=state;
    pick('.nc-intro p').textContent=mode==='offline' ?
      tr('暂时无法连接对话服务，可以先用快捷导航浏览作品。','Chat is unavailable. Use shortcuts to explore the projects.') :
      view.detail==='lab' ? tr('描述你的需求，先看看方案会改动哪些选项。','Describe your needs to preview a plan.') :
      view.project ? tr('可以问我这个项目的功能、设计和技术实现。','Ask me about its features, design or implementation.') :
      lang==='zh' && welcome ? welcome :
      tr('我能介绍这里的四个项目，也能帮你找到具体的功能页面。','I can introduce all four projects and point you to specific screens.');
    policy.replaceChildren(icon('privacy'),document.createTextNode(
      tr('记录保留在本标签页。问题和上下文会发给服务端，可能由云端 AI 处理。请勿发送敏感信息。',
         'History stays in this tab. Questions and context go to the server and may reach a cloud AI. Avoid sensitive details.')));
  }
  function setFollowups() {
    chips.replaceChildren();
    if (active || failed) return;
    const header=el('span','nc-ask',records.length ? tr('继续问','Follow up') : tr('试试这样问','Try asking'));
    chips.append(header);
    for (const q of alternatives()) {
      const choice=el('button','nc-prompt',q);
      choice.type='button';
      choice.append(icon('arrow'));
      choice.onclick=()=>ask(q);
      chips.append(choice);
    }
  }
  function paintControls(){
    const pending=Boolean(active);
    const hasInput=Boolean(input.value.trim());
    clear.hidden=!(records.length || failed || pending);
    send.disabled=!pending && !hasInput;
    send.replaceChildren(icon(pending?'stop':'send'));
    label(send,pending?tr('停止回答','Stop response'):tr('发送','Send'));
    send.classList.toggle('nc-stop',pending);
    input.maxLength=maxChars;
    input.placeholder=tr('问问 NIE…','Ask NIE…');
    input.setAttribute('aria-label',tr('输入问题','Your question'));
    paintStatus();
  }
  function translate(){
    chat.lang=lang==='en' ? 'en' : 'zh-CN';
    langButton.textContent=tr('EN','中文');
    label(langButton,tr('Switch to English','切换到中文'));
    label(pick('.nc-menu'),tr('快捷导航','Shortcuts'));
    pick('.nc-menu span').textContent=tr('快捷导航','Shortcuts');
    label(pick('.nc-close'),tr('关闭对话','Close chat'));
    label(latest,tr('回到最新消息','Jump to latest'));
    label(settings,tr('语音与记忆','Voice and memory'));
    label(mic,tr('语音输入','Voice input'));
    tools.shortcuts(links,lang);
    box.setAttribute('aria-label',tr('对话记录','Conversation'));
    clear.replaceChildren(icon('delete'),document.createTextNode(tr('清空记录','Clear chat')));
    confirm.querySelector('span').textContent=tr('清空此会话？','Clear this conversation?');
    pick('.nc-no').textContent=tr('取消','Cancel');
    pick('.nc-yes').textContent=tr('清空','Clear');
    const project=projects[view.project];
    pick('.nc-place').textContent=project ? project+(view.section && lang==='zh'?' · '+view.section:'') :
      tr('NIE 的作品集','NIE’s portfolio');
    pick('.nc-intro h3').textContent=project ? tr('聊聊 ','Explore ')+project :
      identity.mint ? tr('欢迎来到数字工作室','Welcome to NIE’s digital studio') :
      tr('欢迎来到海底工作室','Welcome to NIE’s undersea studio');
    paintControls();
    setFollowups();
    document.dispatchEvent(new CustomEvent('nie:language',{detail:lang}));
  }
  function renderCards(record,node) {
    if(record.answer)tools.render(record,node,dismiss,!records.includes(record),persist);
    if (!record.cards.length) return;
    const group=el('div','nc-cards');
    for(const c of record.cards){
      const link=el('a','nc-link');
      link.href=c.href;
      if (c.image) {
        const img=el('img');
        img.alt='';
        img.src=Object.hasOwn(portraits,c.id) ? new URL('assets/'+portraits[c.id],site).href : c.image;
        img.decoding='async';
        img.onerror=()=>img.remove();
        link.append(img);
      }
      const details=el('span');
      details.append(el('strong','',c.title),el('small','',tr('查看详情','View details')));
      link.append(details,icon('arrow'));
      link.addEventListener('click',()=>{
        if (!file) fetch('/nie-api/click',{method:'POST',credentials:'same-origin',keepalive:true,
          headers:{'Content-Type':'application/json'},body:JSON.stringify({id:c.id})}).catch(()=>{});
      });
      group.append(link);
    }
    node.append(group);
  }
  function row(record){
    const block=el('div','nc-turn');
    const question=el('p','nc-q',record.q);
    const owner=el('div','nc-owner','NIE');
    owner.prepend(icon('star'));
    const text=el('p','nc-answer',record.answer || '');
    text.dir='auto';
    question.dir='auto';
    block.append(question,owner,text);
    list.append(block);
    renderCards(record,block);
    return {block,text,owner};
  }
  function history(){
    list.replaceChildren();
    intro.hidden=Boolean(records.length);
    failed=null;
    records.forEach(row);
    setFollowups();
    paintControls();
  }
  function scroll(force=false){
    if (!chat.open) return;
    if (keepLatest || force) {
      keepLatest=true;
      box.scrollTop=box.scrollHeight;
      latest.hidden=true;
    } else latest.hidden=false;
  }
  // Follow the text while it streams. The cards and follow-ups should not push it out of view.
  function revealAnswer(block){
    if(!chat.open || !keepLatest || !block)return;
    const panel=box.getBoundingClientRect();
    const top=block.getBoundingClientRect().top;
    const bottom=block.querySelector('.nc-answer').getBoundingClientRect().bottom;
    box.scrollTop+=Math.max(top-panel.top-14, bottom-panel.bottom+14);
    keepLatest=box.scrollHeight-box.scrollTop-box.clientHeight<45;
    latest.hidden=keepLatest;
  }
  function resize(){
    input.style.height='auto';
    input.style.height=Math.min(input.scrollHeight,108)+'px';
  }
  function checkInfo(){
    if (infoTask || file) return;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),7000);
    infoTask=fetch('/nie-api/info',{cache:'no-store',credentials:'same-origin',signal:controller.signal})
      .then(res=>{if(!res.ok)throw Error();return res.json();})
      .then(data=>{
        mode=data.online===true?'cloud':'local';
        welcome=str(data.welcome,160);
        if(Number.isInteger(data.maxChars) && data.maxChars>0)maxChars=Math.min(2000,data.maxChars);
      }).catch(()=>{mode='offline';welcome='';})
      .finally(()=>{clearTimeout(timer);infoTask=null;paintControls()});
  }
  // Dispatch complete SSE events only, including multibyte characters split across reads.
  async function stream(res, onEvent) {
    const reader=res.body.getReader(), decoder=new TextDecoder();
    let buffer='';
    try {
      while(true) {
        const chunk=await reader.read();
        buffer+=decoder.decode(chunk.value,{stream:!chunk.done});
        if (chunk.done) buffer+='\n\n';
        const frames=buffer.split(/\r?\n\r?\n/);
        buffer=frames.pop();
        if(buffer.length>100000)throw Error();
        for (const frame of frames) {
          const data=frame.split(/\r?\n/).filter(line=>line.startsWith('data:')).map(line=>line.slice(5).trimStart()).join('\n');
          if (data && onEvent(JSON.parse(data))) return;
        }
        if(chunk.done)throw Error();
      }
    } finally { await reader.cancel().catch(()=>{}); }
  }
  function compactContext(){
    return records.slice(-6).flatMap(r=>[{role:'user',content:r.q.slice(0,800)},{role:'assistant',content:r.answer.slice(0,800)}]);
  }
  function showFailure(job,message){
    job.text.classList.remove('nc-dots');
    failed=job.block;
    const warning=el('div','nc-warning');
    warning.append(el('span','',message));
    const retry=el('button','',tr('重新发送','Retry'));
    retry.type='button';
    retry.onclick=()=>ask(job.q);
    warning.append(retry);
    failed.append(warning);
    notice.textContent=message;
  }
  async function ask(raw,explicitPage='') {
    const q=raw.trim();
    if (!q || active) return;
    if (q.length>maxChars) {
      input.value=q.slice(0,maxChars);
      resize();paintControls();input.focus();
      return;
    }
    if(failed){failed.remove();failed=null;}
    view=context();
    if(explicitPage)view.page=explicitPage;
    tools.stop();
    const request={question:q,page:view.page,context:compactContext(),lang,ipTheme:identity.ip};
    const data={q,answer:'',page:view.page,lang,cards:[],suggestions:[]};
    const job={...row(data),q,controller:new AbortController(),mode:'',answer:''};
    active=job;
    intro.hidden=true;
    chips.replaceChildren();
    confirm.hidden=true;
    job.text.classList.add('nc-dots');
    notice.textContent=tr('NIE 正在思考','NIE is thinking');
    input.value='';
    resize();
    paintControls();
    scroll(true);
    if (!phone.matches) input.focus({preventScroll:true});
    let problem='';
    const timeout=setTimeout(()=>job.controller.abort(),85000);
    try {
      if(file)throw Error();
      const res=await fetch('/nie-api/chat',{
        method:'POST',credentials:'same-origin',signal:job.controller.signal,
        headers:{'Content-Type':'application/json',Accept:'text/event-stream'},
        body:JSON.stringify(request)
      });
      if(!res.ok){
        const response=await res.json().catch(()=>null);
        problem=str(response?.error,240);
        throw Error();
      }
      await stream(res,event=>{
        if(job!==active || job.controller.signal.aborted)return true;
        if(event.type==='error'){
          problem=str(event.message,240);
          throw Error();
        }
        if(event.type==='start' || event.type==='reset'){
          job.mode=event.mode==='cloud'?'cloud':'local';
          if(event.type==='reset'){
            job.answer='';
            job.text.textContent='';
            job.text.classList.add('nc-dots');
          }
          paintStatus();
        } else if(event.type==='delta' && typeof event.text==='string'){
          if(!job.answer)job.text.classList.remove('nc-dots');
          job.answer+=event.text;
          if (job.answer.length>16000)throw Error();
          job.text.textContent=job.answer;
          paintStatus();
          scroll();
        } else if(event.type==='done'){
          if(!job.answer.trim())throw Error();
          data.mode=event.mode==='cloud'?'cloud':'local';
          mode=data.mode;
          data.answer=job.answer;
          data.cards=cardsOf(event.cards);
          data.actions=tools.clean(event.actions);
          data.suggestions=questionList(event.suggestions);
          renderCards(data,job.block);
          records.push(data);
          if (records.length>18){records.shift();list.firstElementChild?.remove();}
          persist();
          notice.textContent=tr('NIE 回答完毕。','NIE replied. ')+data.answer;
          return true;
        }
        return false;
      });
    } catch {
      if (active===job)showFailure(job,job.stopped ? tr('已停止回答。','Reply stopped.') : problem ||
        tr('暂时无法完成回答。请稍后重试，或打开快捷导航。','Could not finish this reply. Retry or use shortcuts.'));
    } finally {
      clearTimeout(timeout);
      if(active===job){
        active=null;
        paintControls();
        setFollowups();
        if(failed)scroll();
        else revealAnswer(job.block);
      }
    }
  }
  function focusComposer(){
    if (!phone.matches) input.focus({preventScroll:true});
    else pick('.nc-close').focus({preventScroll:true});
  }
  function layout(){
    const v=window.visualViewport;
    if(phone.matches && v){
      chat.style.setProperty('--nc-height',Math.round(v.height)+'px');
      chat.style.setProperty('--nc-offset',Math.round(v.offsetTop)+'px');
    }
  }
  function open(sync=true){
    if(sync)window.NieStory?.sync();
    view=context();
    if(!active && !failed)history();
    confirm.hidden=true;
    translate();
    if(!chat.open)chat.showModal();
    toggle.setAttribute('aria-expanded','true');
    layout();
    resize();
    if(active || failed)scroll(true);
    else if(records.length){keepLatest=true;revealAnswer(list.lastElementChild);}
    else box.scrollTop=0;
    focusComposer();
    checkInfo();
  }
  function dismiss(){
    chat.close();
    toggle.setAttribute('aria-expanded','false');
    toggle.focus({preventScroll:true});
  }
  function cancelClear(){
    confirm.hidden=true;
    clear.focus({preventScroll:true});
  }
  clear.onclick=()=>{confirm.hidden=false;pick('.nc-no').focus({preventScroll:true});};
  pick('.nc-no').onclick=cancelClear;
  pick('.nc-yes').onclick=()=>{
    tools.stop();
    active?.controller.abort();
    active=null;
    records=[];
    persist();
    input.value='';
    confirm.hidden=true;
    view=context();
    history();
    resize();
    notice.textContent=tr('会话已清空','Chat cleared');
    box.scrollTop=0;
    latest.hidden=true;
    focusComposer();
  };
  langButton.onclick=()=>{
    lang=lang==='zh'?'en':'zh';
    try {sessionStorage.setItem('nie:chat-lang',lang);} catch {}
    translate();
    chat.querySelectorAll('.nc-link small').forEach(node=>node.textContent=tr('查看详情','View details'));
  };
  pick('.nc-menu').onclick=()=>{
    dismiss();
    document.dispatchEvent(new Event('nie:shortcuts'));
  };
  pick('.nc-close').onclick=dismiss;
  chat.addEventListener('cancel',e=>{
    e.preventDefault();
    if(!confirm.hidden)cancelClear();else dismiss();
  });
  chat.addEventListener('click',e=>{
    if(e.target!==chat)return;
    const r=chat.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
  });
  chat.addEventListener('keydown',e=>e.stopPropagation());
  box.addEventListener('scroll',()=>{
    keepLatest=box.scrollHeight-box.scrollTop-box.clientHeight<45;
    latest.hidden=keepLatest;
  },{passive:true});
  latest.onclick=()=>{scroll(true);focusComposer();};
  input.addEventListener('input',()=>{
    resize();
    send.disabled=!active && !input.value.trim();
  });
  input.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229)return;
    e.preventDefault();
    if(!active)ask(input.value);
  });
  form.onsubmit=e=>{
    e.preventDefault();
    if(active){active.stopped=true;active.controller.abort();}
    else ask(input.value);
  };
  window.visualViewport?.addEventListener('resize',()=>{if(chat.open){layout();scroll();}});
  window.visualViewport?.addEventListener('scroll',()=>{if(chat.open)layout();});
  document.addEventListener('nie:chat',e=>{e.preventDefault();open();});
  document.addEventListener('nie:explain',e=>{
    open(false);
    ask(tr('请讲解这一屏','Explain this screen'),e.detail.page);
  });
  addEventListener('pagehide',()=>{
    if(active){active.controller.abort();active=null;}
    if(chat.open)dismiss();
  });
  addEventListener('pageshow',e=>{
    if(e.persisted){records=[];restore();view=context();history();translate();}
  });
  restore();
  view=context();
  if(file)mode='offline';
  translate();
})();
