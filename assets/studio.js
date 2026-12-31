(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const site = new URL('../', document.currentScript.src);
  const landing = document.body.classList.contains('portfolio');
  const { mint, logo, label, arrival } = window.NieIdentity;
  const canShowLook = Boolean(document.querySelector('#look') && document.querySelector('.look-link'));
  let english = false;
  const boy = `<svg viewBox="0 0 148 148" class="nie-mini" aria-hidden="true" fill="none" stroke="#151725" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
    <g class="nie-body">
      <path fill="#353147" d="M29 140q2-34 24-40l40-1q20 4 25 41z"/>
      <path fill="#b0edc3" d="m44 109 7-11h41l12 12-5 16-26-13-23 14z"/>
      <path fill="#fff5dc" d="m58 110 15 8 14-8-3 30H60z"/>
      <path d="M61 115l10 17 12-17" stroke-width="2"/>
      <rect x="65" y="125" width="15" height="15" rx="3" fill="#aaf2c8" stroke-width="2"/>
      <path d="M69 136v-7l7 7v-7" stroke-width="2.4"/>
      <g class="nie-head">
        <path fill="#272237" d="M25 80C3 37 40 7 77 11c49-1 59 35 46 70l4 9-11-2 2 13-13-7-18 12-40-6-16-2-3-12-10 1z"/>
        <path fill="#ffceb1" d="M35 73c-16-7-18 15-4 17h6c7 34 66 34 72-1 18 5 23-22 3-17l-5-26-70 3z"/>
        <path fill="#ffaea3" stroke="none" d="M42 88a8 4 0 1 0 16 0 8 4 0 0 0-16 0m47 0a8 4 0 1 0 16 0 8 4 0 0 0-16 0"/>
        <path d="m49 67 10 2m27-1 10-3" stroke-width="3"/>
        <g class="nie-eyes" stroke="none" fill="#251e34">
          <ellipse cx="54" cy="80" rx="5" ry="7.7"/><ellipse cx="91" cy="79" rx="5" ry="7.7"/>
          <g fill="white"><circle cx="55.5" cy="77.5" r="1.8"/><circle cx="92.5" cy="76.5" r="1.8"/></g>
        </g>
        <path class="nie-smile" d="M66 93q6 6 14-1"/>
        <path fill="#272237" d="M29 53q-1 14 9 26l5-21q4 4 6 4l6-8q5 9 14 13l-3-12q10 9 19 9l-6-11q7 5 14 5l2-8q14 9 16 29l8-27-13-16H42z"/>
        <path d="m39 56 1-4m21 4 3 4m34-12 7 5" stroke="#625672" stroke-width="2.5"/>
        <g transform="rotate(-8 72 39)">
          <path fill="#90cf9e" d="M26 43C24 19 45 6 69 6c25-4 47 11 48 37z"/>
          <path d="M37 31q1-7 7-13m6 10 5-12m9 10 3-13m12 11V13m13 13-3-10m16 14-4-9" stroke="#639775" stroke-width="2.6"/>
          <path fill="#b2e6af" d="M22 42q-1-9 6-10 44-11 86-2 6 1 6 8l1 11q0 5-5 5-43-10-89 3-6 1-6-6z"/>
          <path d="M29 39v12m41-20v13m10-13v13m10-12v12m10-11v12m10-10v12" stroke="#83bc8e" stroke-width="3"/>
          <path d="m37 31 4 6 7 1-5 5 1 7-7-4-6 4 1-7-5-4 7-1z" stroke-width="2" fill="#ceaffc"/>
          <circle cx="58" cy="36" r="10" fill="#ffda62" stroke-width="2.3"/>
          <path stroke-width="1.9" d="M55 33v2m6-2v2m-7 3q4 5 8 0"/>
        </g>
      </g>
      <g class="nie-phones" fill="#595269">
        <rect x="36" y="99" width="17" height="25" rx="7" transform="rotate(-18 44 112)"/>
        <rect x="92" y="99" width="17" height="25" rx="7" transform="rotate(18 100 112)"/>
        <path stroke="#c6adfb" d="m42 106 4 11m56-11-4 11" stroke-width="2.8"/>
      </g>
      <g class="nie-arm">
        <path fill="#433b58" d="m108 139-6-16q1-11 10-12l12 3q8 16-1 25z"/>
        <path fill="#ffceb1" d="M107 113q-10-12-5-17 3-2 7 4l-2-13c0-5 5-5 6-1l3 8v-9c0-5 6-5 6 0v9l3-7c2-4 7-1 6 3l-2 8 4-4c4-2 6 2 4 5l-11 16z" stroke-width="2.6"/>
        <path fill="#91d7aa" d="m103 110 24 2-1 8-23-2z"/>
      </g>
      <g class="nie-spark" fill="#ffdd72" stroke-width="2.5"><path d="m130 43 3 9 9 3-9 3-3 9-3-9-8-3 8-3z"/></g>
    </g>
  </svg>`;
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
        <a href="/dive/" class="dive-entry">海底地图</a>
        <a href="/dive/?log=1" class="dive-entry">潜航手记</a>
      </div>
      <div class="guide-bottom">${mint ? '<button id="mini-action">换个动作</button>' : ''}<button id="mini-hide">收起头像</button></div>
    </div>
    <button id="mini-toggle" title="打开 NIE 快捷助手" aria-label="打开 NIE 快捷助手" aria-expanded="false" aria-controls="guide-panel">
      ${mint ? boy : '<img class="nie-mini" width="72" height="72" alt="" draggable="false">'}
      <img class="mini-mark" width="30" height="30" hidden alt="">
    </button>`;
  document.body.append(guide);
  const panel = guide.querySelector('#guide-panel'), toggle=guide.querySelector('#mini-toggle');
  const hint=guide.querySelector('#mini-hint');
  const avatar=toggle.querySelector('.nie-mini'), mark=toggle.querySelector('.mini-mark');
  if(!mint)avatar.src=new URL('assets/reef/avatar.svg',site).href;
  else for(const a of guide.querySelectorAll('.dive-entry'))a.textContent=label(a.textContent);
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
  const act = ['wave','think','sleep','blink'];
  let last=0;
  function pose(n) {
    last=n;
    guide.dataset.pose=act[n];
    hint.textContent=english ? ['Where to next?','Thinking of what to build next.','Taking a quick nap.','Ready to explore!'][n]
      : ['嗨，想逛哪个项目？','正在思考下一步要做的功能。','打个盹，点一下就醒。','眨眨眼，继续逛吧！'][n];
  }
  if (mint) guide.querySelector('#mini-action').onclick=()=>pose((last+1)%act.length);
  function minimize(value){
    guide.classList.toggle('tiny',value);
    avatar.toggleAttribute('hidden',value);
    mark.hidden=!value;
    try { sessionStorage.setItem('nie:tiny',String(value)); } catch {}
  }
  function open(value,focus=false) {
    if (value) {
      minimize(false);
      if (mint) pose(0);
      if (document.querySelector('.topbar.open')) document.querySelector('.menu').click();
    }
    if(!value)delete guide.dataset.pose;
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
      ? [canShowLook?'Portraits':'About NIE','Projects','Workbench','AI lab','Notes','Bookmarks','Dive map','Dive log','Minimize','Chat with NIE']
      : [canShowLook?'角色相册':'认识 NIE','精选作品','开发工作台','AI 实验室','开发笔记','资源收藏','海底地图','潜航手记','收起头像','和 NIE 聊聊'];
    if(mint)texts.splice(8,0,english?'New pose':'换个动作');
    [...guide.querySelectorAll('.guide-jumps > *, .guide-bottom button'),chat].forEach((el,i)=>el.textContent=label(texts[i]));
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
  curtain.innerHTML=mint ? `<div class="arrival-stage">${boy}<div class="arrival-laptop"><img src="${logo}" width="28" height="28" alt=""></div></div>
    <p>${greeting()}，欢迎来到 NIE 的工作室</p><div class="arrival-line"></div><button>跳过</button>` : `<div class="arrival-stage" aria-hidden="true">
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
    try { sessionStorage.setItem(arrival,'1'); } catch {}
    curtain.remove();
  };
  document.addEventListener('keydown',skip);
  curtain.querySelector('button').onclick=finish;
  const poster = document.querySelector('.hero .art img');
  const ready=poster?.decode?.()||Promise.resolve();
  ready.catch(()=>{}).then(()=>setTimeout(finish,reduced.matches?0:Math.max(0,1260-performance.now()+entered)));
  setTimeout(finish,2300);
})();
