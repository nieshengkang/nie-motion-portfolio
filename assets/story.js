(() => {
  'use strict';
  const all = (selector,root = document) => [...root.querySelectorAll(selector)];
  const sections = all('.chapter');
  let chapters = sections;
  const anchors = all('.anchors button');
  const nav = document.querySelector('nav');
  const progress = document.querySelector('.progress');
  const narrow = matchMedia('(max-width:850px)');

  if (location.protocol === 'file:') {
    all('[data-section]').forEach(a => a.href = '../../index.html?section=' + a.dataset.section);
    document.querySelector('.brand').href = '../../index.html';
    document.querySelector('[data-next]').href += 'index.html';
  }

  const devices = document.querySelector('.devices');
  const params = new URLSearchParams(location.search);
  const platforms = all('[data-platform]');
  const themes = all('[data-theme]');
  let platform = 'android', theme = 'day';
  const requested = sections.find(s => s.dataset.view === params.get('view'));
  function remember(section) {
    if (!section?.dataset.view || location.protocol === 'file:') return;
    const url = new URL(location.href);
    url.searchParams.set('view',section.dataset.view);
    if (devices) {
      url.searchParams.set('platform',platform);
      if (platform === 'mini') url.searchParams.delete('theme');
      else url.searchParams.set('theme',theme);
    }
    history.replaceState(null,'',url);
  }
  function visit(section, behavior='auto') {
    remember(section);
    section.scrollIntoView({block:'start',behavior});
  }
  function changeDevice(system,mode) {
    platform = system;
    theme = mode;
    const mini = system === 'mini';
    platforms.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.platform===platform)));
    themes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===theme)));
    document.querySelector('.themes').hidden = mini;
    sections.forEach((section,i)=>{
      section.hidden = section.hasAttribute('data-mini') !== mini;
      anchors[i].hidden = section.hidden;
    });
    chapters = sections.filter(s=>!s.hidden);
    if (!mini) {
      const label = (system==='ios'?'iOS':'Android') + (mode==='day'?' 日间':' 夜间');
      all('[data-screen]').forEach(figure=>{
        const file = `../../assets/cases/mochi/app/${system}-${mode}-${figure.dataset.screen}.webp`;
        const img = figure.querySelector('img');
        const title = label + ' · ' + figure.querySelector('strong').textContent;
        if (img.getAttribute('src')!==file) img.src = file;
        img.alt = title;
        const link = figure.querySelector('a');
        link.href = file;
        link.setAttribute('aria-label','查看'+title+'原图（新标签页）');
        const text = figure.querySelector('[data-ios]');
        if (text) text.textContent = text.dataset[system];
      });
    }
  }
  const visibleChapter = () => chapters.findLast(el=>el.getBoundingClientRect().top<=nav.offsetHeight+innerHeight*.22) || chapters[0];
  if (devices) {
    const initial = requested ? (requested.hasAttribute('data-mini') ? 'mini' : (params.get('platform')==='ios'?'ios':'android'))
      : (platforms.find(b=>b.dataset.platform===params.get('platform'))?.dataset.platform || 'android');
    changeDevice(initial,params.get('theme')==='night'?'night':'day');
    devices.addEventListener('click',e=>{
      const button = e.target.closest('button');
      if (!button || button.getAttribute('aria-pressed')==='true') return;
      const old = visibleChapter();
      changeDevice(button.dataset.platform || platform,button.dataset.theme || theme);
      if (old.hidden || nav.getBoundingClientRect().top>1) visit(old.hidden?chapters[0]:old,'instant');
      else remember(old);
      updateNavigation();
    });
  }
  anchors.forEach((button,i) => button.onclick = () => visit(sections[i]));
  document.querySelector('#start').onclick = () => {
    if (devices && platform==='mini') changeDevice('android',theme);
    visit(chapters[0]);
  };
  all('[data-jump]').forEach(button=>button.onclick=()=>{
    const section = sections.find(s=>s.dataset.view===button.dataset.jump);
    if (section.hidden) changeDevice('mini',theme);
    visit(section);
  });
  document.querySelector('#top').onclick = () => scrollTo({top:0});

  let queued = false;
  function updateNavigation() {
    queued = false;
    const index = sections.indexOf(visibleChapter());
    anchors.forEach((button,i) => {
      if (index === i) button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    });
    const total = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty('--pct',total > 0 ? Math.min(1,Math.max(0,scrollY/total)) : 0);
  }
  function schedule() {
    if (!queued) requestAnimationFrame(updateNavigation);
    queued = true;
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('pageshow',schedule);
  if (requested) {
    const restore = () => requested.scrollIntoView({block:'start',behavior:'instant'});
    restore();
    document.fonts.ready.then(restore);
  }
  updateNavigation();

  all('.walkthrough,.exhibit').forEach(section => {
    const slides = all('.frames figure',section);
    const choices = all('.choices button,.tiles button',section);
    const frames = section.querySelector('.frames');
    const [prev,next] = all('.caption button',section);
    const video = frames.querySelector('video');
    const demo = section.querySelector('.play-demo');
    const note = section.querySelector('.explain');
    const counter = section.querySelector('.caption span');
    let current = 0;
    if (video) {
      const label = demo.lastChild.textContent;
      demo.dataset.label = label;
      const monitor = new IntersectionObserver(([entry])=>{
        if (!entry.isIntersecting) video.pause();
      });
      monitor.observe(frames);
      demo.onclick = () => {
        if (!video.hidden) return select(current);
        slides[current].hidden = true;
        video.hidden = false;
        choices[current].setAttribute('aria-pressed','false');
        demo.setAttribute('aria-pressed','true');
        demo.lastChild.textContent = '返回界面';
        counter.hidden = true;
        note.textContent = label;
        if (video.ended) video.currentTime = 0;
        video.play().catch(()=>{ /* Native controls are available if autoplay is disabled. */ });
      };
      video.addEventListener('error',()=>select(current));
    }
    function select(index) {
      current = (index + slides.length) % slides.length;
      if (video) {
        video.pause();
        video.hidden = true;
        counter.hidden = false;
        demo.setAttribute('aria-pressed','false');
        demo.lastChild.textContent = demo.dataset.label;
        note.textContent = choices[current].dataset.text;
      }
      slides.forEach((figure,n) => {
        figure.hidden = n !== current;
        choices[n].setAttribute('aria-pressed',String(n === current));
      });
      section.querySelector('.caption b').textContent = String(current+1).padStart(2,'0');
      section.querySelector('.caption em').textContent = choices[current].querySelector('strong').textContent;
    }
    choices.forEach((button,i) => button.onclick = () => {
      select(i);
      if (narrow.matches && frames.getBoundingClientRect().top < nav.offsetHeight)
        section.scrollIntoView({block:'start'});
    });
    prev.onclick = () => select(current-1);
    next.onclick = () => select(current+1);
    section.addEventListener('keydown',e => {
      if (e.target===video || e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      select(current + (e.key === 'ArrowRight' ? 1 : -1));
      if (choices.includes(e.target)) choices[current].focus({preventScroll:true});
      if (frames.contains(e.target)) slides[current].querySelector('a').focus({preventScroll:true});
    });
    let start;
    frames.addEventListener('touchstart', e => {
      start = e.target!==video && e.touches.length === 1 ? e.touches[0] : null;
    },{passive:true});
    frames.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)*1.6) {
        e.preventDefault();
        select(current + (dx < 0 ? 1 : -1));
      }
    },{passive:false});
  });
})();
