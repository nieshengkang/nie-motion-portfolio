(() => {
  'use strict';
  const all = (selector,root = document) => [...root.querySelectorAll(selector)];
  const sections = all('.chapter');
  let chapters = sections;
  const anchors = all('.anchors button');
  const nav = document.querySelector('nav');
  const progress = document.querySelector('.progress');
  const narrow = matchMedia('(max-width:850px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');

  // Only request the illustrations for this IP. Product screenshots are shared.
  const ip = window.NieIdentity?.ip || 'mint';
  all('.case-guide img,.more img').forEach(img => {
    if (img.dataset[ip]) img.src = img.dataset[ip];
  });

  // Keep gallery geometry stable while the selected screenshot decodes.
  function prepareImage(img) {
    const card = img.parentElement;
    card.classList.remove('failed');
    card.classList.add('pending');
    card.setAttribute('aria-busy','true');
    const source = img.src;
    function finish(ok) {
      if (img.src !== source || !img.complete || !card.classList.contains('pending')) return;
      card.classList.toggle('failed',!ok);
      card.classList.remove('pending');
      card.removeAttribute('aria-busy');
      if (ok && img.animate && !reduced.matches && card.classList.contains('near')) {
        img.animate([{opacity:.32},{opacity:1}],{duration:300,easing:'ease-out'});
      }
      if (card.matches('.shot')) {
        card.setAttribute('aria-label',ok?'查看'+img.alt+'原图（新标签页）':'重新加载'+img.alt);
      }
    }
    img.onerror = () => finish(false);
    img.onload = () => {
      if (!img.decode) return finish(true);
      img.decode().then(()=>finish(true),()=>finish(img.naturalWidth>0));
    };
    if (img.complete) finish(img.naturalWidth>0);
  }
  const media = all('.shot img,.preview img');
  media.forEach(prepareImage);
  all('.frames .shot').forEach(link => {
    const preview = document.querySelector(`[aria-controls="${link.parentElement.id}"] img`);
    link.style.setProperty('--poster',`url("${preview.src}")`);
  });
  document.addEventListener('click',event => {
    const link = event.target.closest('.shot.failed');
    if (!link) return;
    event.preventDefault();
    const img = link.querySelector('img');
    img.src = link.href;
    prepareImage(img);
  });

  if ('IntersectionObserver' in window) {
    const observeMedia = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) target.classList.toggle('near',isIntersecting);
    },{rootMargin:'100px'});
    media.forEach(img=>observeMedia.observe(img.parentElement));
    const arrive = new IntersectionObserver(entries => {
      let order = 0;
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        arrive.unobserve(target);
        if (reduced.matches || !target.animate) continue;
        target.animate([
          {opacity:.12,transform:'translateY(12px)'},
          {opacity:1,transform:'translateY(0)'}
        ],{duration:400,delay:Math.min(order++,4)*45,easing:'cubic-bezier(.18,.72,.24,1)',fill:'backwards'});
      }
    });
    all('.choices button,.tiles button,.phone-grid figure').forEach(card=>arrive.observe(card));
  }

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
  const requestedShot=params.get('shot');
  const framesIn=section=>all('.phone-grid figure, .frames figure',section);
  const shotOf=figure=>figure.dataset.screen || figure.querySelector('.shot').getAttribute('href').split('/').pop().replace(/\.webp$/,'');
  for(const chapter of sections){
    const items=framesIn(chapter);
    for(const figure of items)figure.dataset.shot=shotOf(figure);
    const match=chapter===requested && items.find(f=>f.dataset.shot===requestedShot);
    chapter.dataset.shot=(match||items[0])?.dataset.shot||'';
    if(chapter.classList.contains('phones')){
      for(const f of items){
        const button=document.createElement('button');
        button.className='explain-shot';button.textContent='讲解这张图';
        button.onclick=()=>{
          chapter.dataset.shot=f.dataset.shot;
          remember(chapter);
          document.dispatchEvent(new CustomEvent('nie:explain',{detail:{page:location.pathname+location.search}}));
        };
        f.querySelector('figcaption').append(button);
      }
    }
  }
  function prioritize(section) {
    const img = section.querySelector('.frames figure:not([hidden]) img');
    if (!img || img.complete) return;
    img.fetchPriority = 'high';
    img.loading = 'eager';
  }
  function remember(section) {
    if (!section?.dataset.view || location.protocol === 'file:') return;
    const url = new URL(location.href);
    url.hash='';
    url.searchParams.set('view',section.dataset.view);
    url.searchParams.set('shot',section.dataset.shot);
    for(const f of all('.phone-grid figure',section))f.classList.toggle('nie-focused',f.dataset.shot===section.dataset.shot);
    if (devices) {
      url.searchParams.set('platform',platform);
      if (platform === 'mini') url.searchParams.delete('theme');
      else url.searchParams.set('theme',theme);
    }
    if(url.href!==location.href)history.replaceState(history.state,'',url);
    document.dispatchEvent(new CustomEvent('nie:case-change',{detail:{page:url.pathname+url.search}}));
  }
  function visit(section, behavior='auto') {
    remember(section);
    prioritize(section);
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
        if (img.getAttribute('src')!==file) {
          img.src = file;
          prepareImage(img);
        }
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
  window.NieStory={
    sync(){
      if(nav.getBoundingClientRect().top>innerHeight*.55)return;
      const sec=visibleChapter();
      const visible=all('.phone-grid figure',sec).filter(f=>f.getBoundingClientRect().bottom>nav.offsetHeight+36&&f.getBoundingClientRect().top<innerHeight*.8);
      if(visible.length&&!visible.some(f=>f.dataset.shot===sec.dataset.shot))sec.dataset.shot=visible[0].dataset.shot;
      remember(sec);
    }
  };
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
    prioritize(requested);
    const restore = () => {
      const figure=requestedShot&&all('.phone-grid figure',requested).find(f=>f.dataset.shot===requestedShot);
      if(figure)figure.classList.add('nie-focused');
      (figure||requested).scrollIntoView({block:'start',behavior:'instant'});
    };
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
        explain.hidden = true;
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
    function select(index,save=true) {
      current = (index + slides.length) % slides.length;
      section.dataset.shot=slides[current].dataset.shot;
      if(save)remember(section);
      if (video) {
        video.pause();
        video.hidden = true;
        section.querySelector('.explain-shot')?.removeAttribute('hidden');
        counter.hidden = false;
        demo.setAttribute('aria-pressed','false');
        demo.lastChild.textContent = demo.dataset.label;
      }
      if (note) note.textContent = choices[current].dataset.text;
      slides.forEach((figure,n) => {
        figure.hidden = n !== current;
        choices[n].setAttribute('aria-pressed',String(n === current));
      });
      prioritize(section);
      section.querySelector('.caption b').textContent = String(current+1).padStart(2,'0');
      section.querySelector('.caption em').textContent = choices[current].querySelector('strong').textContent;
    }
    if(section===requested&&requestedShot){
      const index=slides.findIndex(f=>f.dataset.shot===requestedShot);
      if(index>=0)select(index,false);
    }
    const explain=document.createElement('button');
    explain.className='explain-shot';explain.textContent='让 NIE 讲这一屏';
    explain.onclick=()=>{
      remember(section);
      document.dispatchEvent(new CustomEvent('nie:explain',{detail:{page:location.pathname+location.search}}));
    };
    section.querySelector('.display').append(explain);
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
