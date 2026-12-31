(() => {
  'use strict';
  const root = document.documentElement;
  const mint = window.NieIdentity?.mint;
  const theme = document.querySelector('meta[name=theme-color]');
  const key = 'nie:mode';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 'night', transition;
  try { if (localStorage.getItem(key) === 'day') current = 'day'; } catch {}

  function paint() {
    const day = current === 'day';
    root.dataset.mode = current;
    if (theme) theme.content = mint ? (day ? '#f1f7f4':'#0b0b14') : (day ? '#edfffc' : '#042039');
    document.querySelectorAll('.mode-toggle').forEach(el => {
      el.setAttribute('aria-label', el.title = day ? '切换到夜间模式' : '切换到日间模式');
    });
  }
  paint();

  // A small horizon. The sun and moon share the same orbit around the reef.
  const horizon = `<svg aria-hidden="true" viewBox="0 0 80 40">
    <defs>
      <linearGradient id="sky-night" x2="0" y2="1">
        <stop stop-color="#161c53"/><stop offset="1" stop-color="#00688e"/>
      </linearGradient>
      <linearGradient id="sky-day" x2="0" y2="1">
        <stop stop-color="#65d9ff"/><stop offset="1" stop-color="#fff5ac"/>
      </linearGradient>
    </defs>
    <path fill="url(#sky-night)" d="M0 0h80v40H0z"/>
    <g class="blue-sky">
      <path fill="url(#sky-day)" d="M0 0h80v40H0z"/>
      <path fill="#fffdf3" d="M6 17q0-4 5-4c1-7 11-7 12-1q7-1 7 5zm26 7q0-3 4-3c1-5 8-5 9 0q4 0 4 3z"/>
    </g>
    <g class="starlight" fill="#fff5bd">
      <path d="M48 6q.5 4 4 4-3.5.5-4 4-.5-3.5-4-4 3.5 0 4-4M62 13q.5 5 5 5-4.5.5-5 5-.5-4.5-5-5 4.5 0 5-5"/>
      <circle cx="39" cy="18" r="1.2"/><circle cx="70" cy="11" r=".9"/><circle cx="54" cy="20" r=".8"/>
    </g>
    <g class="orbit">
      <circle cx="21" cy="17" r="14" fill="#a4eaff" opacity=".18"/>
      <path fill="#fff9cf" d="M26 7A11 11 0 1 0 31.5 21 9.6 9.6 0 0 1 26 7"/>
      <g transform="rotate(-160 40 40)">
        <circle cx="59" cy="17" r="14.8" fill="#fff9b7" opacity=".64"/>
        <circle cx="59" cy="17" r="10.6" fill="#ffce38" stroke="#fff8c3" stroke-width="1.5"/>
      </g>
    </g>
    <path d="M-2 30Q12 22 27 27T53 27T83 26V43H-2Z" fill="var(--swell)" stroke="var(--foam-line)" stroke-width="1.6"/>
    <path d="M-2 32Q10 36 26 32T56 33T83 31V43H-2Z" fill="var(--tide)"/>
    <path d="M13 32h8m-3 3h6m24-4h7m6-3h4" stroke="#d5ffff" stroke-linecap="round" opacity=".86"/>
  </svg>`;

  // Use the same sampled waterline for the theme boundary and its foam.
  // The page never translates, and the videos stay in their existing elements.
  function shoreline(day) {
    const w = innerWidth, h = innerHeight, dir = day ? 1 : -1;
    const depth = Math.min(170, h * .19);
    const swell = u => depth * (.31 * Math.sin(9*u + .45) + .14 * Math.sin(16*u - 1.7) +
      .07 * Math.cos(26*u) - .36 * (u - .5));
    const line = Array.from({length:101},(_,n) => [n*w/100,swell(n/100)]);
    const edge = (shift=0, offset=0) => line.map(([x,y],i) =>
      `${x.toFixed(1)},${(offset + swell(i/100+shift)).toFixed(1)}`).join(' ');
    const margin = depth * 1.7;
    const sheet = document.createElement('div');
    sheet.className = 'tide-crest';
    sheet.setAttribute('aria-hidden','true');
    sheet.style.height = margin*2 + 'px';
    const sun = day ? '#fff49d' : '#94fff0';
    const light = day ? '#44e3d1' : '#1ac7e5';
    const sea = day ? '#219acb' : '#24589b';
    let spray = '';
    for (let i=0; i<Math.ceil(w/24); i++) {
      const u = (i * .618034 + .07) % 1, x = u*w;
      const y = swell(u) + depth * (.04 + .76 * Math.pow(Math.sin(i*37),2));
      const r = (i%6===0 ? 10 : 2) + 4*Math.cos(i)**2;
      if (i%5===0) {
        spray += `<path fill="${sun}" transform="translate(${x} ${y}) scale(${.6+r/15})" d="M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10"/>`;
      } else {
        spray += `<g transform="translate(${x} ${y})" stroke="#fff" opacity="${.52 + .3*Math.sin(i)}">
          <circle r="${r}" fill="#b2fbff" fill-opacity=".32"/>
          <path d="M${-r*.67} 0q0 ${-r*.63} ${r*.6} ${-r*.67}" fill="none" stroke-width="1.7" stroke-linecap="round"/></g>`;
      }
    }
    sheet.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 ${w} ${2*margin}" preserveAspectRatio="none">
      <g transform="translate(0 ${margin}) scale(1 ${dir})">
        <polyline points="${edge(.055,depth*.18)}" fill="none" stroke="${sea}" stroke-opacity=".26" stroke-width="${depth*.36}"/>
        <polyline points="${edge(-.038,-depth*.11)}" fill="none" stroke="${light}" stroke-opacity=".38" stroke-width="${depth*.29}"/>
        <polyline points="${edge()}" fill="none" stroke="${light}" stroke-width="${depth*.14}"/>
        <polyline points="${edge()}" fill="none" stroke="#ecfffb" stroke-width="5"/>
        <polyline points="${edge(.013,-depth*.18)}" fill="none" stroke="${sun}" stroke-width="2.2" stroke-dasharray="21 10 65 19" opacity=".82"/>
        ${spray}
      </g>
    </svg>`;
    const ends = day ? [-margin, h+margin] : [h+margin,-margin];
    const clip = ends.map(base => ({
      clipPath: `polygon(0 ${day?'0':'100%'}, ${line.map(([x,y]) => `${x}px ${(base+dir*y).toFixed(2)}px`).join(',')}, 100% ${day?'0':'100%'})`
    }));
    const lift = ends.map(base => ({ transform:`translateY(${base-margin}px)` }));
    return {sheet,clip,lift};
  }

  function change(el) {
    if (transition) transition.skipTransition();
    if (reduce.matches || !document.startViewTransition || document.hidden) {
      paint();
      return;
    }
    if (mint) {
        const box = el.getBoundingClientRect();
        const x=box.left+box.width/2, y=box.top+box.height/2;
        const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
        const change = document.startViewTransition(paint);
        change.ready.then(()=>{
          root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{
            duration:560,easing:'cubic-bezier(.2,.72,.26,1)',pseudoElement:'::view-transition-new(root)'
          });
        }).catch(()=>{ /* A newer theme toggle superseded the reveal. */ });
        return;
    }
    const {sheet,clip,lift} = shoreline(current === 'day');
    const trip = document.startViewTransition(() => {
      paint();
      document.body.append(sheet);
    });
    transition = trip;
    trip.ready.then(() => {
      const options = {duration:1050, easing:'cubic-bezier(.32,.04,.29,1)', fill:'both'};
      root.animate(clip, {...options, pseudoElement:'::view-transition-new(root)'});
      root.animate(lift, {...options, pseudoElement:'::view-transition-new(reef-surf)'});
    }).catch(() => trip.skipTransition());
    trip.finished.finally(() => {
      sheet.remove();
      if (transition === trip) transition = null;
    });
  }

  addEventListener('storage', e => {
    if (e.key !== key) return;
    current = e.newValue === 'day' ? 'day' : 'night';
    paint();
  });
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    try { current = localStorage.getItem(key)==='day' ? 'day' : 'night'; } catch {}
    paint();
  });
  document.addEventListener('DOMContentLoaded',() => {
    document.querySelectorAll('.mode-toggle').forEach(el => {
      el.innerHTML = mint ? '<svg class="mode-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/></svg><svg class="mode-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 13.3A9 9 0 1 1 10.7 3.2a7 7 0 0 0 10.1 10.1Z"/></svg>' : horizon;
      el.addEventListener('click', () => {
        current = current === 'day' ? 'night' : 'day';
        try { localStorage.setItem(key,current); } catch {}
        change(el);
      });
    });
    paint();
  });
})();
