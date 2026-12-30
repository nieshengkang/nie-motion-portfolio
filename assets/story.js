(() => {
  'use strict';
  const all = (selector,root = document) => [...root.querySelectorAll(selector)];
  const chapters = all('.chapter');
  const anchors = all('.anchors button');
  const nav = document.querySelector('nav');
  const progress = document.querySelector('.progress');
  const narrow = matchMedia('(max-width:850px)');

  if (location.protocol === 'file:') {
    all('[data-section]').forEach(a => a.href = '../../index.html?section=' + a.dataset.section);
    document.querySelector('.brand').href = '../../index.html';
    document.querySelector('[data-next]').href += 'index.html';
  }

  function visit(index) {
    chapters[index].scrollIntoView({block:'start'});
  }
  anchors.forEach((button,i) => button.onclick = () => visit(i));
  document.querySelector('#start').onclick = () => visit(0);
  document.querySelector('#top').onclick = () => scrollTo({top:0});

  let queued = false;
  function updateNavigation() {
    queued = false;
    const line = nav.offsetHeight + innerHeight * .22;
    const index = Math.max(0,chapters.findLastIndex(el => el.getBoundingClientRect().top <= line));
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
  updateNavigation();

  all('.walkthrough').forEach(section => {
    const slides = all('.frames figure',section);
    const choices = all('.choices button',section);
    const frames = section.querySelector('.frames');
    const [prev,next] = all('.caption button',section);
    let current = 0;
    function select(index) {
      current = (index + slides.length) % slides.length;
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
        frames.scrollIntoView({block:'center'});
    });
    prev.onclick = () => select(current-1);
    next.onclick = () => select(current+1);
    section.addEventListener('keydown',e => {
      if (e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      select(current + (e.key === 'ArrowRight' ? 1 : -1));
      if (choices.includes(e.target)) choices[current].focus({preventScroll:true});
      if (frames.contains(e.target)) slides[current].querySelector('a').focus({preventScroll:true});
    });
    let start;
    frames.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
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
