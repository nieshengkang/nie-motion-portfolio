// Site-wide character selection is independent of day/night mode and Agent memory.
(() => {
  'use strict';
  const base = new URL('./',document.currentScript.src);
  const key = 'nie:ip:v1';
  const valid = value => value === 'mint' || value === 'reef';
  const fallback = window.NIE_DEFAULT_IP === 'reef' ? 'reef' : 'mint';
  const title = {mint:'薄荷故障', reef:'海底工作室'};
  function preference() {
    for (const area of ['localStorage','sessionStorage']) {
      try {
        const value = window[area].getItem(key);
        if (valid(value)) return value;
      } catch {}
    }
    return '';
  }
  function save(value) {
    for (const area of ['localStorage','sessionStorage']) {
      try {
        if (value) window[area].setItem(key,value);
        else window[area].removeItem(key);
        if (value && preference()===value) return true;
      } catch {}
    }
    return preference()===value;
  }
  const ip = preference() || fallback;
  const mint = ip === 'mint';
  const html = document.documentElement;
  html.dataset.ip = ip;
  const src = file => new URL(file,base).href;
  const logo = src(mint ? 'mark-mint.svg?v=dual1' : 'mark.svg?v=reef5');
  // Insert only the chosen theme's styles, in the same order as the page's other sheets.
  function styles(...names) {
    for (const name of names) {
      if (!['mode','studio','home'].includes(name)) continue;
      const css = document.createElement('link');
      css.rel='stylesheet';
      css.setAttribute('blocking','render');
      css.href=src((name==='home' ? (mint?'mint':'reef') : (mint?'mint-':'')+name)+'.css?v=dual1');
      document.head.append(css);
    }
  }
  function label(text) {
    if (!mint || typeof text!=='string') return text;
    return text.replace(/海底探索地图|海底地图/g,'探索地图').replace(/潜航手记/g,'探索手记')
      .replace(/海底工作室/g,'数字工作室').replace(/Dive map/g,'Explore map').replace(/Dive log/g,'Explorer log');
  }
  function mount() {
    for (const node of document.querySelectorAll('template[data-skin]')) {
      if(node.dataset.skin===ip) node.replaceWith(node.content);
      else node.remove();
    }
    for(const el of document.querySelectorAll('img[src*="/mark.svg"],link[rel="icon"][href*="/mark.svg"]')){
      el.setAttribute(el.tagName==='IMG'?'src':'href',logo);
    }
    if(mint) for(const a of document.querySelectorAll('a.dive-entry'))a.textContent=label(a.textContent);
  }
  window.NieIdentity=Object.freeze({ip,mint,logo,label,styles,mount,arrival:mint?'nie:arrived':'nie:reef:arrived'});
  function switchTo(value,dialog) {
    if(!save(value)){
      dialog.querySelector('.ip-status').textContent='浏览器未允许保存偏好，请开启本地存储后重试。';
      return;
    }
    const next=value||fallback;
    if(next===ip){dialog.close();return}
    // Keep the currently viewed project when scrolling between SPA routes.
    if (document.body.classList.contains('portfolio')) {
      history.replaceState({...history.state,top:scrollY},'');
      try {sessionStorage.setItem(next==='mint'?'nie:arrived':'nie:reef:arrived','1')} catch {}
    }
    location.reload();
  }
  function init() {
    mount();
    const slots=document.querySelectorAll('[data-ip-slot]');
    if(!slots.length) return;
    const dialog=document.createElement('dialog');
    dialog.id='ip-chooser';
    dialog.setAttribute('aria-labelledby','ip-title');
    dialog.innerHTML='<div class="ip-sheet"><div class="ip-heading"><h2 id="ip-title">切换形象</h2>'+
      '<button type="button" class="ip-close" aria-label="关闭形象选择"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18 18 6"/></svg></button></div>'+
      '<div class="ip-options"></div><button type="button" class="ip-follow" data-ip-choice="">'+
      '<span>跟随网站默认</span><small>当前为'+title[fallback]+'</small><i></i></button>'+
      '<p class="ip-status" role="status"></p></div>';
    const options=dialog.querySelector('.ip-options');
    const status=dialog.querySelector('.ip-status');
    for(const name of ['mint','reef']){
      const btn=document.createElement('button');
      btn.type='button';
      btn.dataset.ipChoice=name;
      btn.innerHTML='<span class="ip-portrait"><img loading="lazy" alt="" src="'+src(name==='mint'?'face.webp':'reef/avatar.svg')+'"></span>'+
        '<strong>'+title[name]+'</strong><small>'+(name==='mint'?'MINT BUG':'海绵宝宝')+'</small><i></i>';
      options.append(btn);
    }
    document.body.append(dialog);
    dialog.querySelector('.ip-close').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    for(const btn of dialog.querySelectorAll('[data-ip-choice]'))btn.onclick=()=>switchTo(btn.dataset.ipChoice,dialog);
    const show=()=>{
      const value=preference();
      for (const btn of dialog.querySelectorAll('[data-ip-choice]')) {
        const choice=btn.dataset.ipChoice;
        btn.setAttribute('aria-pressed',String(choice===value));
      }
      status.textContent=value?'仅在此浏览器记住你的选择，探索进度不变。':'正在跟随网站默认形象，可单独为此浏览器选择。';
      dialog.showModal();
    };
    for(const slot of slots){
      const btn=document.createElement('button');
      btn.type='button';
      btn.className='ip-switch';
      btn.title='切换形象 · '+title[ip];
      btn.setAttribute('aria-label',btn.title);
      btn.setAttribute('aria-haspopup','dialog');
      btn.setAttribute('aria-controls',dialog.id);
      btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7a10 10 0 0 1 16 0m0-4v4h-4M20 17a10 10 0 0 1-16 0m0 4v-4h4"/><circle cx="12" cy="10" r="2.25"/><path d="M8 16c.6-3.6 7.4-3.6 8 0"/></svg><span>换形象</span>';
      btn.onclick=show;
      slot.append(btn);
    }
    addEventListener('pageshow',e=>{
      if(e.persisted&&(preference()||fallback)!==ip)location.reload();
    });
  }
  document.addEventListener('DOMContentLoaded',init,{once:true});
})();
