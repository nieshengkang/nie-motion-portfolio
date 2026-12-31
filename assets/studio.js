(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const site = new URL('../', document.currentScript.src);
  const landing = document.body.classList.contains('portfolio');
  const logo = new URL('assets/mark.svg?v=reef5',site).href;
  const canShowLook = Boolean(document.querySelector('#look') && document.querySelector('.look-link'));
  let english = false;
  const portrait = new URL('assets/reef/avatar.svg',site).href;
  function greeting(){
    const h=new Date().getHours();
    return h<5?'夜深了':h<9?'早上好':h<12?'上午好':h<14?'中午好':h<18?'下午好':'晚上好';
  }
  function sayHello(){
    const h=new Date().getHours();
    const text=h<5?'Still up? I’m':h<12?'Morning, I’m':h<18?'Hello, I’m':'Evening, I’m';
    const hello=document.querySelector('.hello');
    if (hello?.firstChild?.nodeType===Node.TEXT_NODE) hello.firstChild.nodeValue=text+' ';
    document.querySelector('#mini-hi').textContent=english ? text+' NIE' : greeting()+'，我是 NIE';
  }
  const guide=document.createElement('aside');
  guide.id='guide';
  guide.setAttribute('aria-label','NIE 快捷助手');
  guide.innerHTML=`<div id="guide-panel" hidden>
      <div class="guide-head"><strong id="mini-hi"></strong><button type="button" id="mini-close" aria-label="关闭快捷助手">×</button></div>
      <p id="mini-hint" aria-live="polite">从哪里开始逛？</p>
      <button type="button" id="mini-chat" hidden>和 NIE 聊聊</button>
      <div class="guide-jumps" role="navigation" aria-label="NIE 快捷入口">
        <button id="mini-look">认识 NIE</button>
        <a href="/works" data-section="works">精选作品</a>
        <a href="/workbench" data-section="workbench">开发工作台</a>
        <a href="/lab" data-section="lab">AI 实验室</a>
        <a href="/notes" data-section="notes" data-panel="notes">开发笔记</a>
        <a href="/notes" data-section="notes" data-panel="resources">资源收藏</a>
      </div>
      <div class="guide-bottom"><button id="mini-hide">收起头像</button></div>
    </div>
    <button id="mini-toggle" title="打开 NIE 快捷助手" aria-label="打开 NIE 快捷助手" aria-expanded="false" aria-controls="guide-panel">
      <img class="nie-mini" width="72" height="72" alt="" draggable="false">
      <img class="mini-mark" width="30" height="30" hidden alt="">
    </button>`;
  document.body.append(guide);
  const panel = guide.querySelector('#guide-panel'), toggle=guide.querySelector('#mini-toggle');
  const hint=guide.querySelector('#mini-hint');
  const avatar=toggle.querySelector('.nie-mini'), mark=toggle.querySelector('.mini-mark');
  avatar.src=portrait;
  mark.src=logo;
  const chat=guide.querySelector('#mini-chat');
  const look=guide.querySelector('#mini-look');
  if (!canShowLook) {
    const link=document.createElement('a');
    link.id='mini-look';
    link.dataset.section='about';
    link.textContent=look.textContent;
    look.replaceWith(link);
  }
  if (!landing) {
    guide.querySelectorAll('[data-section]').forEach(link=>{
      const file=site.protocol==='file:';
      const target=new URL(file ? 'index.html' : link.dataset.section,site);
      if (file) target.searchParams.set('section',link.dataset.section);
      if (link.dataset.panel==='resources') target.searchParams.set('shelf','resources');
      link.href=target.href;
    });
  }
  function minimize(value){
    guide.classList.toggle('tiny',value);
    avatar.hidden=value;
    mark.hidden=!value;
    try { sessionStorage.setItem('nie:tiny',String(value)); } catch {}
  }
  function open(value,focus=false) {
    if (value) {
      minimize(false);
      if (document.querySelector('.topbar.open')) document.querySelector('.menu').click();
    }
    toggle.setAttribute('aria-expanded',String(value));
    toggle.title=value ? (english?'Close shortcuts':'关闭 NIE 快捷助手') :
      chat.hidden ? '打开 NIE 快捷助手' : (english?'Chat with NIE':'和 NIE 聊聊');
    toggle.setAttribute('aria-label',toggle.title);
    panel.hidden=!value;
    if (focus) (value?guide.querySelector('#mini-look'):toggle).focus({preventScroll:true});
  }
  try { if(sessionStorage.getItem('nie:tiny')==='true') minimize(true); } catch {}
  sayHello();
  addEventListener('pageshow',sayHello);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sayHello()});
  function ask(){
    minimize(false);
    open(false,true);
    if (document.dispatchEvent(new Event('nie:chat',{cancelable:true}))) open(true,true);
  }
  toggle.onclick=()=>panel.hidden ? ask() : open(false,true);
  chat.onclick=ask;
  document.addEventListener('nie:shortcuts',()=>open(true,true));
  document.addEventListener('nie:language',e=>{
    english=e.detail==='en';
    chat.hidden=false;
    const texts = english
      ? [canShowLook?'Portraits':'About NIE','Projects','Workbench','AI lab','Notes','Bookmarks','Minimize','Chat with NIE']
      : [canShowLook?'角色相册':'认识 NIE','精选作品','开发工作台','AI 实验室','开发笔记','资源收藏','收起头像','和 NIE 聊聊'];
    [...guide.querySelectorAll('.guide-jumps > *, .guide-bottom button'),chat].forEach((el,i)=>el.textContent=texts[i]);
    hint.textContent=english?'Where would you like to start?':'想先逛哪里？';
    guide.setAttribute('aria-label',english?'NIE assistant':'NIE 快捷助手');
    guide.querySelector('.guide-jumps').setAttribute('aria-label',english?'Shortcuts':'NIE 快捷入口');
    guide.querySelector('#mini-close').setAttribute('aria-label',english?'Close shortcuts':'关闭快捷助手');
    if (panel.hidden) toggle.setAttribute('aria-label',toggle.title=texts.at(-1));
    sayHello();
  });
  guide.querySelector('#mini-close').onclick=()=>open(false,true);
  guide.querySelector('#mini-hide').onclick=()=>{open(false,true);minimize(true);};
  if (canShowLook) look.onclick=()=>{
    open(false,true);
    document.querySelector('.look-link').click();
  };
  guide.querySelectorAll('[data-section]').forEach(link=>link.addEventListener('click',()=>{
    open(false);
  }));
  document.addEventListener('pointerdown',e=>{if(!guide.contains(e.target)&&!panel.hidden)open(false)});
  document.addEventListener('focusin',e=>{if(!guide.contains(e.target)&&!panel.hidden)open(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)open(false,true)});

  // Show the short opening only on the first visit to the home scene.
  if (!landing || !root.hasAttribute('data-arrival')) return;
  if (reduced.matches) {
    root.removeAttribute('data-arrival');
    return;
  }
  const curtain = document.createElement('div');
  curtain.className='opening';
  curtain.innerHTML=`<div class="arrival-stage" aria-hidden="true">
      <i></i><i></i><i></i><i></i>
      <span class="arrival-key">N</span>
    </div>
    <p>${greeting()}，欢迎来到 NIE 的海底工作室</p>
    <div class="arrival-line"></div><button type="button">跳过</button>`;
  document.body.append(curtain);
  let done=false;
  const entered=performance.now();
  const skip=e=>{if(['Escape','Tab'].includes(e.key))finish()};
  const finish=()=>{
    if (done) return;
    done=true;
    root.removeAttribute('data-arrival');
    document.dispatchEvent(new Event('nie:arrived'));
    document.removeEventListener('keydown',skip);
    try { sessionStorage.setItem('nie:reef:arrived','1'); } catch {}
    curtain.remove();
  };
  document.addEventListener('keydown',skip);
  curtain.querySelector('button').onclick=finish;
  const poster = document.querySelector('.hero .art img');
  const ready=poster?.decode?.()||Promise.resolve();
  ready.catch(()=>{}).then(()=>setTimeout(finish,reduced.matches?0:Math.max(0,1260-performance.now()+entered)));
  setTimeout(finish,2300);
})();
