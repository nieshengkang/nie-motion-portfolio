(() => {
  'use strict';
  const root = document.documentElement;
  const theme = document.querySelector('meta[name=theme-color]');
  const key = 'nie:mode';
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let current = 'night';
  try { if (localStorage.getItem(key) === 'day') current = 'day'; } catch {}
  root.dataset.mode = current;
  function paint() {
    const day = current === 'day';
    root.dataset.mode = current;
    if (theme) theme.content = day ? '#f1f7f4' : '#0b0b14';
    document.querySelectorAll('.mode-toggle').forEach(el => {
      el.setAttribute('aria-label',el.title = day ? '切换到夜间模式' : '切换到日间模式');
    });
  }
  paint();
  addEventListener('storage',e => {
    if (e.key !== key) return;
    current = e.newValue === 'day' ? 'day' : 'night';
    paint();
  });
  addEventListener('pageshow',e => {
    if (!e.persisted) return;
    try { current = localStorage.getItem(key)==='day' ? 'day' : 'night'; } catch {}
    paint();
  });
  document.addEventListener('DOMContentLoaded',() => {
    document.querySelectorAll('.mode-toggle').forEach(el => {
      el.innerHTML = '<svg class="mode-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/></svg><svg class="mode-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 13.3A9 9 0 1 1 10.7 3.2a7 7 0 0 0 10.1 10.1Z"/></svg>';
      el.addEventListener('click',() => {
        current = current === 'day' ? 'night' : 'day';
        try { localStorage.setItem(key,current); } catch {}
        if (reduced.matches || !document.startViewTransition) return paint();
        const box = el.getBoundingClientRect();
        const x=box.left+box.width/2, y=box.top+box.height/2;
        const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
        const change = document.startViewTransition(paint);
        change.ready.then(()=>{
          root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{
            duration:560,easing:'cubic-bezier(.2,.72,.26,1)',pseudoElement:'::view-transition-new(root)'
          });
        }).catch(()=>{ /* A newer theme toggle superseded the reveal. */ });
      });
    });
    paint();
  });
})();
