(() => {
  'use strict';

  // Draw only the water along the edges. The artwork, text and exported frames stay separate.
  const desk = document.currentScript.hasAttribute('data-reef-workbench');
  const sections = desk ? [document.body] : [...document.querySelectorAll('#home, #contact')];
  const switches = [...document.querySelectorAll('[data-reef-toggle]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const key = desk ? 'nie:storyboard:water' : 'nie:reef:water';
  const { sin, cos, PI, min, max } = Math;
  const tau = PI * 2;
  const clamp = n => min(1, max(0, n));
  const light = () => document.documentElement.dataset.mode === 'day';

  // The blade starts at the seabed. A travelling wave increases in amplitude toward the tip.
  // Each row is [root, height, lean, width, bend phase, palette].
  const beds = [
    [[6,166,22,15,2,0],[24,111,35,15,3,0],[2,94,34,16,1,1],[12,145,-6,22,1,1],
      [22,90,20,11,0,2],[18,69,49,14,4,1],[-5,78,20,21,2,0],[13,46,31,12,3,2]],
    [[11,135,31,20,1,0],[28,92,51,17,2,0],[6,193,9,18,3,1],[26,122,28,16,4,2],
      [15,86,20,24,2,1],[-7,108,24,17,0,0],[21,65,51,13,4,1],[14,62,15,12,1,2]]
  ];
  const colors = [
    ['#03264a','#065f77','#10adad','#58e5da'],
    ['#043c55','#068a80','#37d994','#acf7c1'],
    ['#07515a','#4aae77','#b6e774','#fff9a6']
  ];

  function kelp(c, row, t) {
    const [root, length, lean, breadth, phase, palette] = row;
    const [base, middle, top, shine] = colors[palette];
    const fill = c.createLinearGradient(0, 0, 0, -length);
    fill.addColorStop(0, base);
    fill.addColorStop(.56, middle);
    fill.addColorStop(1, top);
    const current = t * .93 + phase * .22;
    const points = [];
    for (let i = 0; i <= 23; i++) {
      const u = i / 23;
      const bend = u * 6.7 - current + phase;
      const x = root + lean * u + length * (.088 * sin(bend) * u + .08 * u * u * sin(current - u));
      const y = 5 - length * u + 2.5 * u * sin(bend);
      const w = breadth * .5 * Math.pow(sin(PI * (.12 + .88 * u)), .73) * (.93 + .2 * sin(bend * 2));
      points.push([x, y, w]);
    }
    c.beginPath();
    for (const [x,y,w] of points) c.lineTo(x - w,y);
    for (let i = points.length - 1; i >= 0; --i) {
      const [x,y,w] = points[i];
      c.lineTo(x + w,y);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    // A folded edge and a hairline of refracted light follow the same centreline.
    c.beginPath();
    for (const [x,y,w] of points) c.lineTo(x + w * .83,y);
    for (let i = points.length - 1; i >= 0; --i) {
      const [x,y,w] = points[i];
      c.lineTo(x + w * sin(i * .32 - current) * .68,y);
    }
    c.fillStyle = '#072a5945';
    c.fill();
    c.beginPath();
    for (const [x,y,w] of points.slice(6)) c.lineTo(x - w * .73,y);
    c.strokeStyle = shine + '8f';
    c.lineWidth = 1.05;
    c.stroke();
  }

  function frond(c, t) {
    const stem = u => 24 + 56 * u + 8 * sin(5 * u - t) * u;
    c.beginPath();
    for (let i = 0; i <= 18; i++) c.lineTo(stem(i / 18),3 - 3 * i);
    c.strokeStyle = '#49b29f';
    c.lineWidth = 2;
    c.stroke();
    for (let i = 1; i <= 9; i++) {
      const u = i / 9, len = 15 - 6 * u;
      c.save();
      c.translate(stem(u),3 - u * 54);
      c.rotate((i % 2 ? -.45 : 1.13) + .17 * sin(t + u * 5));
      c.beginPath();
      c.moveTo(0,1);
      c.bezierCurveTo(-5,-5,-4,-len,0,-len);
      c.bezierCurveTo(4,-len,6,-7,0,1);
      c.fillStyle = i % 2 ? '#63d6a9' : '#2bb599';
      c.fill();
      c.restore();
    }
  }

  // A transparent centre, two rim reflections and a small double glint.
  function pearl(c, x, y, r, alpha, phase, day) {
    c.save();
    c.translate(x, y);
    c.globalAlpha *= alpha;
    if (r < 2.3) {
      c.fillStyle = day ? '#078695c9' : '#b3fcffe0';
      c.beginPath();
      c.arc(0,0,r,0,tau);
      c.fill();
      c.restore();
      return;
    }
    const flex = min(r * .003, .055) * sin(phase);
    c.scale(1 + flex, .96 - flex);
    const sheen = c.createRadialGradient(0,0,.19 * r,0,0,r);
    sheen.addColorStop(0,'#a4ffff00');
    sheen.addColorStop(.76, day ? '#1090c416' : '#38e8fa20');
    sheen.addColorStop(1, day ? '#149baa70' : '#8beeff75');
    c.beginPath();
    c.arc(0,0,r,0,tau);
    c.fillStyle = sheen;
    c.fill();
    c.strokeStyle = day ? '#008daab5' : '#b5fbffde';
    c.lineWidth = min(1.4,.64 + r * .04);
    c.stroke();
    c.lineCap = 'round';
    const rim = (a,b,width,color) => {
      c.beginPath();
      c.arc(0,0,r * .77,a,b);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    };
    const shift = .11 * sin(phase * .6);
    rim(3.62 + shift,4.23 + shift,max(1.35,r * .18),'#ffffff');
    if (r >= 6) {
      rim(4.58 + shift,4.61 + shift,r * .14,'#ffffff');
      rim(.23,1.01,r * .09,'#76ffeb');
      rim(1.21,1.94,r * .09,'#ffbfed');
    }
    c.restore();
  }

  // Staggered vents, with larger bubbles overtaking the small ones after release.
  function bubbles(c, w, h, t, scale, center, day, mobile) {
    const speed = center ? .74 : 1;
    const spread = center ? .5 : desk ? .37 : mobile ? .38 : .22;
    const period = center ? 11.2 : 9.6;
    const vents = center ? [0,4.9] : [0,2.25,5.9,7.65];
    for (const [j,delay] of vents.entries()) {
      const origin = w * (spread + .095 * sin(7 * j + 1));
      const drift = min(23,w * (center ? .14 : desk ? .066 : mobile ? .098 : .105));
      for (let i = 0; i < (desk ? 3 : 3 + j % 3); i++) {
        const seed = j * 7 + i * 19;
        const age = (t - delay - i * .325 + period) % period;
        const size = (i === 0 ? 15 + cos(seed) * 3.2 : i === 2 ? 7.6 : 3.8) * scale * speed;
        const life = 7.2 - min(size / scale,16) * .093 + .18 * sin(seed);
        if (age >= life) continue;
        const u = age / life;
        // A short initial acceleration settles into almost constant vertical speed.
        const rise = (u - .035 * (1 - Math.exp(-u / .035))) / .965;
        const y = h * (1 - rise * (.96 - .12 * (1 + cos(3 * j)))) - 3 * scale;
        const fan = drift * sin(seed + .5) * (.44 + u);
        const x = origin + fan + drift * (u + sin(age * 2 + j) * (.3 + u));
        const a = clamp(age / .28) * clamp((1 - u) * 4);
        pearl(c,x,y,size * (.8 + .26 * u),a,age * 5 + seed,day);
      }
    }
    for (let i = 0; i < 13; i++) {
      const u = (t / 11 + .618 * i) % 1;
      const x = (.44 + .29 * sin(i * 13) + .055 * sin(9 * u)) * w;
      pearl(c,x,h * (1 - u),(.9 + .68 * cos(i)) * scale,.65 * sin(PI * u),0,day);
    }
  }

  function surface(section, side) {
    const canvas = document.createElement('canvas');
    const c = canvas.getContext('2d');
    const center = side === 'center';
    const right = side === 'right';
    const home = section.id === 'home';
    canvas.className = 'reef-water';
    canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{
      position: desk ? 'fixed' : 'absolute', bottom:'0', zIndex:desk ? '0' : '-2',
      pointerEvents:'none', userSelect:'none',
      [right ? 'right' : 'left']: center ? (home ? '36%' : '44%') : '0'
    });
    section.insertBefore(canvas,desk ? null : section.querySelector('.art'));
    let w, h, lane, scale, ratio, mobile, plantSize;
    function resize(width,height) {
      mobile = width < 720;
      canvas.hidden = center && mobile;
      if (canvas.hidden) return;
      const unit = min(width / 1380,height / 900);
      scale = desk ? (mobile ? .45 : .68) : min(1.38,max(mobile ? .61 : .8,unit));
      plantSize = desk ? min(.83,max(.28,width / 1860)) :
        min(1.5,max(mobile ? .45 : .66,unit)) * (home ? 1 : .94);
      w = desk ? min(115,max(34,width * .085)) : center ? min(250,width * .14) : min(330,width * (mobile ? .21 : .16));
      // The offline tool has a narrow gutter beside its thumbnails and copy.
      lane = desk ? min(w,max(16,width * .04,(width - 1660) / 2)) : w;
      if (desk) scale = min(.7, lane * .018);
      h = min(960,height * (desk ? .54 : center ? .39 : mobile ? .49 : .67));
      if (!desk && mobile && !right && !home) h = min(h,153);
      ratio = min(2,window.devicePixelRatio || 1);
      canvas.width = Math.ceil(w * ratio);
      canvas.height = Math.ceil(h * ratio);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
    }
    function render(time) {
      if (canvas.hidden || !w || !h) return;
      const t = time + (home ? 1.9 : 4.5) + (right ? 3.6 : center ? 2 : 0);
      c.setTransform(ratio,0,0,ratio,0,0);
      c.clearRect(0,0,w,h);
      c.save();
      c.globalAlpha = desk ? (mobile ? .56 : .87) : center ? .72 : 1;
      if (right) {
        c.translate(w,0);
        c.scale(-1,1);
      }
      bubbles(c,lane,h,t,scale,center,light(),mobile);
      if (!center) {
        c.translate(0,h);
        c.scale(desk ? min(plantSize,lane / 71) : plantSize,plantSize);
        if (!desk) {
          c.save();
          c.globalAlpha *= .8;
          c.translate(right ? 72 : 55, 2);
          c.scale(right ? .66 : .48, right ? .49 : .28);
          for (const blade of beds[+!right].slice(1,6)) kelp(c,blade,t + 1.8);
          c.restore();
        }
        for (const blade of beds[+right]) kelp(c,blade,t);
        c.scale(.76,.8);
        frond(c,t * .87);
      }
      c.restore();
    }
    return {resize,render};
  }

  const scenes = sections.map(section => ({
    section, visible:desk,
    layers: (desk ? ['left','right'] : ['left','right','center']).map(side => surface(section,side))
  }));
  let override = null;
  try { override = localStorage.getItem(key); } catch {}
  const enabled = () => override === null ? !reduce.matches : override === 'on';
  let time = 0, last = 0, frame = 0;
  function paint() {
    for (const scene of scenes) {
      if (scene.visible) for (const layer of scene.layers) layer.render(time);
    }
  }
  function tick(ms) {
    if (!last) last = ms;
    if (ms - last >= 1000 / 30 - 1) {
      time += min(96,ms - last) / 1000;
      last = ms;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const running = enabled();
    const label = running ? '暂停水景' : '开启水景';
    for (const btn of switches) {
      btn.hidden = false;
      btn.title = label;
      btn.setAttribute('aria-label',label);
      btn.setAttribute('aria-pressed',String(running));
      if (desk) btn.textContent = label;
    }
    if (document.hidden || document.querySelector('dialog[open]')) return;
    for (const scene of scenes) {
      scene.visible = desk || (scene.intersects && (scene.section.id === 'home' || !scene.section.querySelector('video.playing:not(.finished)')));
    }
    paint();
    if (running && scenes.some(s => s.visible)) frame = requestAnimationFrame(tick);
  }
  function layout() {
    for (const {section,layers} of scenes) {
      const width = desk ? document.documentElement.clientWidth : section.clientWidth;
      const height = desk ? innerHeight : section.clientHeight;
      for (const layer of layers) layer.resize(width,height);
    }
    paint();
  }
  for (const btn of switches) btn.addEventListener('click',() => {
    override = enabled() ? 'off' : 'on';
    try { localStorage.setItem(key,override); } catch {}
    sync();
  });
  if (!desk) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) scenes.find(s => s.section === entry.target).intersects = entry.isIntersecting;
      sync();
    });
    const films = new MutationObserver(sync);
    const resize = new ResizeObserver(layout);
    for (const section of sections) {
      observer.observe(section);
      resize.observe(section);
      films.observe(section.querySelector('.art'),{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
    }
    new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});
  }
  const modals = new MutationObserver(sync);
  for (const dialog of document.querySelectorAll('dialog')) modals.observe(dialog,{attributes:true,attributeFilter:['open']});
  reduce.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('resize',layout);
  layout();
  sync();
})();
