(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio:4/5)');
  const narrow = matchMedia('(max-width:850px)');
  const header = $('.topbar');
  const menu = $('.menu');
  const sections = all('main > section');
  const navLinks = all('#nav a');
  const projects = all('.project');
  const projectNav = $('.project-nav');
  const shortcuts = all('.project-nav a');
  const album = $('#look');
  const caseView = $('#case-view');
  const hero = $('.hero .art');
  const switcher = $('.switch-pose');
  const playback = $('.playback');
  const films = new Set(window.NIE_CLIPS || []);
  const clip = id => 'nie-' + id + '.mp4';
  const playOnce = new Set(['01', '01m', '04x', '07', '08'].map(clip));
  let activeArt, activePlayer, paused = reduced.matches, poseIndex = 0;
  let queued = false;

  function toggleMenu(open) {
    header.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '收起导航' : '打开导航');
  }
  menu.addEventListener('click', () => toggleMenu(!header.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) toggleMenu(false);
  });
  narrow.addEventListener('change', () => toggleMenu(false));

  // The hero poses share the same illustration layout, with separate phone photography.
  const poses = () => portrait.matches ? [['close-v','递出键帽'],['full-v','全身']]
    : [['close','递出键帽'],['middle','拿起键帽'],['full','全身']];
  const digits = n => String(n).padStart(2,'0');
  function drawPoses() {
    const track = $('#pose-track');
    track.replaceChildren();
    $('#pose-total').textContent = digits(poses().length);
    poses().forEach(([, label], i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', String(i === poseIndex));
      button.onclick = () => setPose(i);
      track.append(button);
    });
  }

  let request = 0;
  async function setPose(i, force = false) {
    if (poseIndex === i && !force) return;
    const id = ++request;
    poseIndex = i;
    $('#pose-count').textContent = digits(i + 1);
    all('#pose-track button').forEach((b,k) => b.setAttribute('aria-pressed', String(i === k)));
    const image = new Image();
    image.alt = '';
    image.src = 'assets/' + poses()[i][0] + '.webp';
    try { await image.decode(); } catch { return; }
    if (id !== request) return;
    const frame = document.createElement('picture');
    frame.append(image);
    for (const stale of all('picture.retire', hero)) stale.remove();
    const previous = $('picture', hero);
    previous?.classList.add('retire');
    frame.classList.add('enter');
    hero.prepend(frame);
    if (previous) {
      hero.insertBefore(previous,frame);
      setTimeout(() => previous.remove(), reduced.matches ? 0 : 650);
    }
  }
  function cyclePose() {
    switcher.classList.add('press');
    setTimeout(() => switcher.classList.remove('press'),170);
    setPose((poseIndex + 1) % poses().length);
  }
  switcher.addEventListener('click', cyclePose);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
    if (e.key.toLowerCase() === 'n' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey &&
        !album.open && !caseView.open && !header.classList.contains('open') && !switcher.hidden && activeArt === hero) {
      cyclePose();
    }
  });
  drawPoses();

  // Load only the scene in view. A broken or unsupported clip leaves the original still visible.
  function playlist(art) {
    if (!art) return [];
    let id = art.dataset.film;
    if (id === '01') {
      if (portrait.matches) return films.has(clip('01m')) ? [clip('01m')] : [];
      if (films.has(clip('01'))) return [clip('01')];
      return ['01-1','01-2'].map(clip).filter(name => films.has(name));
    }
    if (id === '04x' && !films.has(clip(id))) id = '04';
    return films.has(clip(id)) ? [clip(id)] : [];
  }
  function updateControls() {
    const movie = !!activePlayer;
    const finished = !!activePlayer?.finished;
    playback.hidden = !movie;
    playback.classList.toggle('paused', paused || finished);
    playback.title = finished ? '重播视频' : paused ? '播放视频' : '暂停视频';
    playback.setAttribute('aria-label',playback.title);
    const showPoses = activeArt !== hero || !movie;
    switcher.hidden = !showPoses;
    $('.poses').hidden = !showPoses;
  }
  function stopMovie() {
    const old = activePlayer;
    activePlayer = null;
    for (const v of old?.videos || []) {
      v.pause();
      v.removeAttribute('src');
      v.load();
      v.remove();
    }
  }
  function playCurrent() {
    const player = activePlayer;
    if (!player || player.finished) return;
    const video = player.videos[player.index];
    if (document.hidden || album.open || caseView.open || paused) {
      video.pause();
      return;
    }
    video.play().catch(error => {
      if (activePlayer !== player || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        paused = true;
        updateControls();
      } else {
        stopMovie();
        updateControls();
      }
    });
  }
  function selectMedia(art, force = false) {
    if (art === activeArt && !force) return;
    stopMovie();
    activeArt = art;
    const names = playlist(art);
    if (names.length) {
      const player = { videos:[], index:0, finished:false };
      activePlayer = player;
      names.forEach((name, i) => {
        const v = document.createElement('video');
        v.defaultMuted = v.muted = true;
        v.loop = names.length === 1 && !playOnce.has(name);
        v.playsInline = true;
        v.preload = paused ? 'none' : 'auto';
        v.setAttribute('aria-hidden','true');
        v.addEventListener('error', () => {
          if (activePlayer !== player) return;
          stopMovie();
          updateControls();
        });
        v.addEventListener('playing', () => {
          if (player !== activePlayer || player.index !== i) return;
          for (const other of player.videos) other.classList.toggle('playing', other === v);
        });
        v.addEventListener('ended', () => {
          if (player !== activePlayer) return;
          if (playOnce.has(name)) {
            // Leave the last frame visible without pausing subsequent sections.
            player.finished = true;
            updateControls();
            return;
          }
          if (names.length < 2) return;
          player.index = (i + 1) % names.length;
          player.videos[player.index].currentTime = 0;
          playCurrent();
        });
        v.src = 'videos/' + name;
        art.append(v);
        player.videos.push(v);
      });
      playCurrent();
    }
    updateControls();
  }
  playback.addEventListener('click',() => {
    if (activePlayer?.finished) {
      activePlayer.finished = false;
      activePlayer.videos[activePlayer.index].currentTime = 0;
      paused = false;
    } else {
      paused = !paused;
    }
    updateControls();
    playCurrent();
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    updateControls();
    playCurrent();
  });
  portrait.addEventListener('change', () => {
    poseIndex = 0;
    drawPoses();
    setPose(0,true);
    selectMedia(activeArt,true);
  });
  document.addEventListener('visibilitychange',playCurrent);

  function current(links,id) {
    for (const a of links) {
      if (a.hash === '#' + id) {
        if (!a.hasAttribute('aria-current')) a.setAttribute('aria-current','location');
      } else a.removeAttribute('aria-current');
    }
  }
  function refresh() {
    queued = false;
    const mid = innerHeight * .48;
    const section = sections.findLast(s => s.getBoundingClientRect().top <= mid) || sections[0];
    const bounds = projects.map(p => p.getBoundingClientRect());
    const ix = Math.max(0,bounds.findLastIndex(b => b.top <= mid));
    current(navLinks, section.id);
    current(shortcuts, projects[ix].id);
    projectNav.classList.toggle('within', section.id === 'works');
    header.classList.toggle('down',scrollY > 48);
    projects.forEach((p,i) => {
      if (i === projects.length-1) return;
      const fade = Math.min(1,Math.max(.05,bounds[i+1].top / (innerHeight * .85)));
      const value = fade.toFixed(2);
      if (p.style.getPropertyValue('--hold') !== value) p.style.setProperty('--hold',value);
    });
    const focus = section.id === 'works' ? projects[ix] : section;
    selectMedia($('.art', focus));
  }
  function schedule() {
    if (!queued) requestAnimationFrame(refresh);
    queued = true;
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('pageshow',schedule);
  document.fonts.ready.then(schedule);
  refresh();

  // Use each panel's normal-flow position, even while an earlier panel is sticky.
  function projectTop(n) {
    return $('#works').getBoundingClientRect().top + scrollY +
      projects.slice(0,n).reduce((offset,p) => offset + p.offsetHeight,0);
  }
  shortcuts.forEach((a,i) => a.addEventListener('click',e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null,'',a.hash);
    window.scrollTo({ top:projectTop(i), behavior:reduced.matches ? 'instant' : 'smooth' });
  }));
  projects.forEach((p,i) => p.addEventListener('focusin',e => {
    if (e.target.matches(':focus-visible') && Math.abs(projectTop(i) - scrollY) > innerHeight * .46)
      window.scrollTo({top:projectTop(i),behavior:'instant'});
  }));

  $('.look-link').onclick = () => { album.showModal(); playCurrent(); };
  $('.exit', album).onclick = () => album.close();
  album.onclick = e => { if (e.target === album) album.close(); };
  album.addEventListener('close',playCurrent);
  const selectButton = b => {
    for (const sibling of b.parentElement.children) sibling.setAttribute('aria-pressed',String(sibling === b));
  };
  all('.shots button').forEach(b => b.onclick = () => {
    selectButton(b);
    const img = $('.photo img');
    img.alt = 'NIE ' + b.textContent;
    img.src = 'assets/' + b.dataset.shot + '.webp';
  });

  // Each scene has a short caption and one desktop view or two complementary phone screens.
  const cases = {
    linkflow: [
      ['园区全景', '从园区俯视图定位入库口、分拣中心和装卸区，左侧面板同步展示各区的作业进度。',
        ['campus', '物流园区鸟瞰图与作业总览']],
      ['小车转运', '跟随 AGV-05 进入仓库，沿地面箭头查看托盘从接驳点到货架的搬运路线。',
        ['transfer', 'AGV-05 在货架前转运托盘']],
      ['自动上架', '镜头转到货架正面，查看托盘在第 4 层的落位，右侧时间线记录每一步入库操作。',
        ['shelves', '立体货架与自动上架流程']],
      ['雨夜视角', '切换到夜间和降雨天气，观察车道、月台和仓库外墙的照明变化。',
        ['night', '夜雨中的仓库与装卸区']]
    ],
    meeting: [
      ['会前资料', '把订单风控需求、规则表和支付接口说明放进知识库，先确认这次评审要参考哪些版本。',
        ['library', '小聆知识库及需求文档预览']],
      ['实时转写', '评审进行时，左侧按发言人记录原话，中间提炼讨论重点，右侧可以直接向小聆提问。',
        ['meeting', '风控引擎需求评审的实时会议界面']],
      ['悬浮提示', '接口超过 200 毫秒该怎么办？小聆找出旧版需求的对应条款，提醒你追问超时后的处理方式。',
        ['floating', '小聆悬浮窗中的历史依据和建议追问']],
      ['会后纪要', '会后打开历史记录，核对核心结论和待办事项，再把纪要导出为 Markdown。',
        ['minutes', '需求评审纪要与行动事项']]
    ],
    mochi: [
      ['昼夜首页', '白天，煤球邀请你出门走走。到了晚上，首页换成深蓝色，提醒你放松一下，准备好眠。',
        ['day-home', '煤球的白天首页'], ['night-home', '煤球的夜间首页']],
      ['运动打卡', '从本周打卡页选一组肩颈拉伸，跟着煤球做十分钟。中途可以暂停，练完再看本周累计时长。',
        ['weekly', '运动打卡和每周运动时长'], ['stretch', '肩颈拉伸倒计时']],
      ['安心好眠', '在睡前页面选一段雨声与猫呼噜，设好播放时长，放下手机就可以休息了。',
        ['sleep', '好眠计划与睡眠趋势'], ['sounds', '雨声与猫呼噜定时播放']],
      ['晨间记录', '起床后给昨晚的睡眠打个分，回顾近七天的变化，再替煤球挑一顶喜欢的帽子。',
        ['journal', '晨间感受与一周睡眠记录'], ['outfit', '煤球的猫咪装扮页']]
    ]
  };
  const steps = $('.case-steps',caseView);
  const images = $('.case-images',caseView);
  let scenes, sceneIndex;
  function showScene(index) {
    sceneIndex = (index + scenes.length) % scenes.length;
    const [label, caption, ...screens] = scenes[sceneIndex];
    selectButton(steps.children[sceneIndex]);
    $('#case-count').textContent = digits(sceneIndex+1) + ' / ' + digits(scenes.length);
    $('#case-description').textContent = caption;
    images.replaceChildren(...screens.map(([file,alt]) => {
      const link = document.createElement('a');
      const img = new Image();
      img.src = 'assets/cases/' + file + '.webp';
      img.alt = alt;
      link.href = img.src;
      link.target = '_blank';
      link.rel = 'noopener';
      link.title = '查看大图';
      link.setAttribute('aria-label', label + '，在新标签页查看' + alt + '原图');
      link.append(img);
      return link;
    }));
  }
  all('[data-case]').forEach(button => button.onclick = () => {
    const id = button.dataset.case;
    scenes = cases[id];
    $('#case-title').textContent = $('#' + id + ' h4').textContent;
    $('.release',caseView).hidden = id !== 'meeting';
    caseView.style.setProperty('--accent',getComputedStyle(button).getPropertyValue('--highlight'));
    steps.replaceChildren(...scenes.map(([label], i) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.onclick = () => showScene(i);
      return b;
    }));
    showScene(0);
    caseView.showModal();
    playCurrent();
  });
  $('.exit',caseView).onclick = () => caseView.close();
  $('.previous',caseView).onclick = () => showScene(sceneIndex-1);
  $('.next',caseView).onclick = () => showScene(sceneIndex+1);
  caseView.onclick = e => { if (e.target === caseView) caseView.close(); };
  caseView.addEventListener('close',playCurrent);
  caseView.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowRight','ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    showScene(sceneIndex + (e.key === 'ArrowRight' ? 1 : -1));
    if (steps.contains(e.target)) steps.children[sceneIndex].focus();
  });

  const icons = {
    React:$('.left .tech-icon').innerHTML,
    'Three.js':$('.right .tech-icon').innerHTML,
    Electron:'<g stroke="currentColor" fill="none" stroke-width="3"><ellipse cx="50" cy="50" rx="48" ry="18" transform="rotate(25 50 50)"/><ellipse cx="50" cy="50" rx="48" ry="18" transform="rotate(85 50 50)"/><ellipse cx="50" cy="50" rx="48" ry="18" transform="rotate(-35 50 50)"/></g><g fill="currentColor"><circle cx="50" cy="50" r="6"/><circle cx="93" cy="70" r="5"/><circle cx="46" cy="2" r="5"/><circle cx="10" cy="77" r="5"/></g>',
    FastAPI:'<circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width="4"/><path fill="currentColor" d="M56 13 25 56h19l-4 32 35-48H53Z"/>',
    "NestJS":'<path transform="translate(2 2) scale(4)" fill="currentColor" d="M14.131.047c-.173 0-.334.037-.483.087.316.21.49.49.576.806.007.043.019.074.025.117a.681.681 0 0 1 .013.112c.024.545-.143.614-.26.936-.18.415-.13.861.086 1.22a.74.74 0 0 0 .074.137c-.235-1.568 1.073-1.803 1.314-2.293.019-.428-.334-.713-.613-.911a1.37 1.37 0 0 0-.732-.21zM16.102.4c-.024.143-.006.106-.012.18-.006.05-.006.112-.012.161-.013.05-.025.1-.044.149-.012.05-.03.1-.05.149l-.067.142c-.02.025-.031.05-.05.075l-.037.055a2.152 2.152 0 0 1-.093.124c-.037.038-.068.081-.112.112v.006c-.037.031-.074.068-.118.1-.13.099-.278.173-.415.266-.043.03-.087.056-.124.093a.906.906 0 0 0-.118.099c-.043.037-.074.074-.111.118-.031.037-.068.08-.093.124a1.582 1.582 0 0 0-.087.13c-.025.05-.043.093-.068.142-.019.05-.037.093-.05.143a2.007 2.007 0 0 0-.043.155c-.006.025-.006.056-.012.08-.007.025-.007.05-.013.075 0 .05-.006.105-.006.155 0 .037 0 .074.006.111 0 .05.006.1.019.155.006.05.018.1.03.15.02.049.032.098.05.148.013.03.031.062.044.087l-1.426-.552c-.241-.068-.477-.13-.719-.186l-.39-.093c-.372-.074-.75-.13-1.128-.167-.013 0-.019-.006-.031-.006A11.082 11.082 0 0 0 8.9 2.855c-.378.025-.756.074-1.134.136a12.45 12.45 0 0 0-.837.174l-.279.074c-.092.037-.18.08-.266.118l-.205.093c-.012.006-.024.006-.03.012-.063.031-.118.056-.174.087a2.738 2.738 0 0 0-.236.118c-.043.018-.086.043-.124.062a.559.559 0 0 1-.055.03c-.056.032-.112.063-.162.094a1.56 1.56 0 0 0-.148.093c-.044.03-.087.055-.124.086-.006.007-.013.007-.019.013-.037.025-.08.056-.118.087l-.012.012-.093.074c-.012.007-.025.019-.037.025-.031.025-.062.056-.093.08-.006.013-.019.02-.025.025-.037.038-.074.069-.111.106-.007 0-.007.006-.013.012a1.742 1.742 0 0 0-.111.106c-.007.006-.007.012-.013.012a1.454 1.454 0 0 0-.093.1c-.012.012-.03.024-.043.036a1.374 1.374 0 0 1-.106.112c-.006.012-.018.019-.024.03-.05.05-.093.1-.143.15l-.018.018c-.1.106-.205.211-.317.304-.111.1-.229.192-.347.273a3.777 3.777 0 0 1-.762.421c-.13.056-.267.106-.403.149-.26.056-.527.161-.756.18-.05 0-.105.012-.155.018l-.155.037-.149.056c-.05.019-.099.044-.148.068-.044.031-.093.056-.137.087a1.011 1.011 0 0 0-.124.106c-.043.03-.087.074-.124.111-.037.043-.074.08-.105.124-.031.05-.068.093-.093.143a1.092 1.092 0 0 0-.087.142c-.025.056-.05.106-.068.161-.019.05-.037.106-.056.161-.012.05-.025.1-.03.15 0 .005-.007.012-.007.018-.012.056-.012.13-.019.167C.006 7.95 0 7.986 0 8.03a.657.657 0 0 0 .074.31v.006c.019.037.044.075.069.112.024.037.05.074.08.111.031.031.068.069.106.1a.906.906 0 0 0 .117.099c.149.13.186.173.378.272.031.019.062.031.1.05.006 0 .012.006.018.006 0 .013 0 .019.006.031a1.272 1.272 0 0 0 .08.298c.02.037.032.074.05.111.007.013.013.025.02.031.024.05.049.093.073.137l.093.13c.031.037.069.08.106.118.037.037.074.068.118.105 0 0 .006.006.012.006.037.031.074.062.112.087a.986.986 0 0 0 .136.08c.043.025.093.05.142.069a.73.73 0 0 0 .124.043c.007.006.013.006.025.012.025.007.056.013.08.019-.018.335-.024.65.026.762.055.124.328-.254.6-.688-.036.428-.061.93 0 1.079.069.155.44-.329.763-.862 4.395-1.016 8.405 2.02 8.826 6.31-.08-.67-.905-1.041-1.283-.948-.186.458-.502 1.047-1.01 1.413.043-.41.025-.83-.062-1.24a4.009 4.009 0 0 1-.769 1.562c-.588.043-1.177-.242-1.487-.67-.025-.018-.031-.055-.05-.08-.018-.043-.037-.087-.05-.13a.515.515 0 0 1-.037-.13c-.006-.044-.006-.087-.006-.137v-.093a.992.992 0 0 1 .031-.13c.013-.043.025-.086.044-.13.024-.043.043-.087.074-.13.105-.298.105-.54-.087-.682a.706.706 0 0 0-.118-.062c-.024-.006-.055-.018-.08-.025l-.05-.018a.847.847 0 0 0-.13-.031.472.472 0 0 0-.13-.019 1.01 1.01 0 0 0-.136-.012c-.031 0-.062.006-.093.006a.484.484 0 0 0-.137.019c-.043.006-.086.012-.13.024a1.068 1.068 0 0 0-.13.044c-.043.018-.08.037-.124.056-.037.018-.074.043-.118.062-1.444.942-.582 3.148.403 3.787-.372.068-.75.148-.855.229l-.013.012c.267.161.546.298.837.416.397.13.818.247 1.004.297v.006a5.996 5.996 0 0 0 1.562.112c2.746-.192 4.996-2.281 5.405-5.033l.037.161c.019.112.043.23.056.347v.006c.012.056.018.112.025.162v.024c.006.056.012.112.012.162.006.068.012.136.012.204v.1c0 .03.007.067.007.098 0 .038-.007.075-.007.112v.087c0 .043-.006.08-.006.124 0 .025 0 .05-.006.08 0 .044-.006.087-.006.137-.006.018-.006.037-.006.055l-.02.143c0 .019 0 .037-.005.056-.007.062-.019.118-.025.18v.012l-.037.174v.018l-.037.167c0 .007-.007.02-.007.025a1.663 1.663 0 0 1-.043.168v.018c-.019.062-.037.118-.05.174-.006.006-.006.012-.006.012l-.056.186c-.024.062-.043.118-.068.18-.025.062-.043.124-.068.18-.025.062-.05.117-.074.18h-.007c-.024.055-.05.117-.08.173a.302.302 0 0 1-.019.043c-.006.006-.006.013-.012.019a5.867 5.867 0 0 1-1.742 2.082c-.05.031-.099.069-.149.106-.012.012-.03.018-.043.03a2.603 2.603 0 0 1-.136.094l.018.037h.007l.26-.037h.006c.161-.025.322-.056.483-.087.044-.006.093-.019.137-.031l.087-.019c.043-.006.086-.018.13-.024.037-.013.074-.02.111-.031.62-.15 1.221-.354 1.798-.595a9.926 9.926 0 0 1-3.85 3.142c.714-.05 1.426-.167 2.114-.366a9.903 9.903 0 0 0 5.857-4.68 9.893 9.893 0 0 1-1.667 3.986 9.758 9.758 0 0 0 1.655-1.376 9.824 9.824 0 0 0 2.61-5.268c.21.98.272 1.99.18 2.987 4.474-6.241.371-12.712-1.346-14.416-.006-.013-.012-.019-.012-.031-.006.006-.006.006-.006.012 0-.006 0-.006-.007-.012 0 .074-.006.148-.012.223a8.34 8.34 0 0 1-.062.415c-.03.136-.068.273-.105.41-.044.13-.093.266-.15.396a5.322 5.322 0 0 1-.185.378 4.735 4.735 0 0 1-.477.688c-.093.111-.192.21-.292.31a3.994 3.994 0 0 1-.18.155l-.142.124a3.459 3.459 0 0 1-.347.241 4.295 4.295 0 0 1-.366.211c-.13.062-.26.118-.39.174a4.364 4.364 0 0 1-.818.223c-.143.025-.285.037-.422.05a4.914 4.914 0 0 1-.297.012 4.66 4.66 0 0 1-.422-.025 3.137 3.137 0 0 1-.421-.062 3.136 3.136 0 0 1-.415-.105h-.007c.137-.013.273-.025.41-.05a4.493 4.493 0 0 0 .818-.223c.136-.05.266-.112.39-.174.13-.062.248-.13.372-.204.118-.08.235-.161.347-.248.112-.087.217-.18.316-.279.105-.093.198-.198.291-.304.093-.111.18-.223.26-.334.013-.019.026-.044.038-.062.062-.1.124-.199.18-.298a4.272 4.272 0 0 0 .334-.775c.044-.13.075-.266.106-.403.025-.142.05-.278.062-.415.012-.142.025-.285.025-.421 0-.1-.007-.199-.013-.298a6.726 6.726 0 0 0-.05-.415 4.493 4.493 0 0 0-.092-.415c-.044-.13-.087-.267-.137-.397-.05-.13-.111-.26-.173-.384-.069-.124-.137-.248-.211-.366a6.843 6.843 0 0 0-.248-.34c-.093-.106-.186-.212-.285-.317a3.878 3.878 0 0 0-.161-.155c-.28-.217-.57-.421-.862-.607a1.154 1.154 0 0 0-.124-.062 2.415 2.415 0 0 0-.589-.26Z"/>',
    "Docker":'<path transform="translate(2 2) scale(4)" fill="currentColor" d="M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.887c0 .102.082.185.185.186m-2.93 0h2.12a.186.186 0 00.184-.186V6.29a.185.185 0 00-.185-.185H8.1a.185.185 0 00-.185.185v1.887c0 .102.083.185.185.186m-2.964 0h2.119a.186.186 0 00.185-.186V6.29a.185.185 0 00-.185-.185H5.136a.186.186 0 00-.186.185v1.887c0 .102.084.185.186.186m5.893 2.715h2.118a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.93 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.083.185.185.185m-2.964 0h2.119a.185.185 0 00.185-.185V9.006a.185.185 0 00-.184-.186h-2.12a.186.186 0 00-.186.186v1.887c0 .102.084.185.186.185m-2.92 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.082.185.185.185M23.763 9.89c-.065-.051-.672-.51-1.954-.51-.338.001-.676.03-1.01.087-.248-1.7-1.653-2.53-1.716-2.566l-.344-.199-.226.327c-.284.438-.49.922-.612 1.43-.23.97-.09 1.882.403 2.661-.595.332-1.55.413-1.744.42H.751a.751.751 0 00-.75.748 11.376 11.376 0 00.692 4.062c.545 1.428 1.355 2.48 2.41 3.124 1.18.723 3.1 1.137 5.275 1.137.983.003 1.963-.086 2.93-.266a12.248 12.248 0 003.823-1.389c.98-.567 1.86-1.288 2.61-2.136 1.252-1.418 1.998-2.997 2.553-4.4h.221c1.372 0 2.215-.549 2.68-1.009.309-.293.55-.65.707-1.046l.098-.288Z"/>',
    "Flutter":'<path transform="translate(2 2) scale(4)" fill="currentColor" d="M14.314 0L2.3 12 6 15.7 21.684.013h-7.357zm.014 11.072L7.857 17.53l6.47 6.47H21.7l-6.46-6.468 6.46-6.46h-7.37z"/>',
    "Android 原生":'<path transform="translate(2 2) scale(4)" fill="currentColor" d="M18.4395 5.5586c-.675 1.1664-1.352 2.3318-2.0274 3.498-.0366-.0155-.0742-.0286-.1113-.043-1.8249-.6957-3.484-.8-4.42-.787-1.8551.0185-3.3544.4643-4.2597.8203-.084-.1494-1.7526-3.021-2.0215-3.4864a1.1451 1.1451 0 0 0-.1406-.1914c-.3312-.364-.9054-.4859-1.379-.203-.475.282-.7136.9361-.3886 1.5019 1.9466 3.3696-.0966-.2158 1.9473 3.3593.0172.031-.4946.2642-1.3926 1.0177C2.8987 12.176.452 14.772 0 18.9902h24c-.119-1.1108-.3686-2.099-.7461-3.0683-.7438-1.9118-1.8435-3.2928-2.7402-4.1836a12.1048 12.1048 0 0 0-2.1309-1.6875c.6594-1.122 1.312-2.2559 1.9649-3.3848.2077-.3615.1886-.7956-.0079-1.1191a1.1001 1.1001 0 0 0-.8515-.5332c-.5225-.0536-.9392.3128-1.0488.5449zm-.0391 8.461c.3944.5926.324 1.3306-.1563 1.6503-.4799.3197-1.188.0985-1.582-.4941-.3944-.5927-.324-1.3307.1563-1.6504.4727-.315 1.1812-.1086 1.582.4941zM7.207 13.5273c.4803.3197.5506 1.0577.1563 1.6504-.394.5926-1.1038.8138-1.584.4941-.48-.3197-.5503-1.0577-.1563-1.6504.4008-.6021 1.1087-.8106 1.584-.4941z"/>'
  };
  all('.toolsets button').forEach(b => b.onclick = () => {
    selectButton(b);
    const pair = b.dataset.pair.split('|');
    all('.tech').forEach((hand,index) => {
      $('.tech-icon',hand).innerHTML = icons[pair[index]];
      $('strong',hand).textContent = pair[index];
      if (!reduced.matches) hand.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:420,delay:index*65,fill:'backwards',easing:'cubic-bezier(.2,.85,.24,1)'});
    });
    $('#tech-info').textContent = pair.join(' 和 ');
  });

  const copy = $('#copy');
  let timer;
  copy.onclick = async () => {
    const url = 'https://github.com/nieshengkang';
    try {
      await navigator.clipboard.writeText(url);
      copy.textContent = '已复制链接';
    } catch {
      const box = document.createElement('textarea');
      box.value = url;
      box.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.append(box);
      box.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch {}
      box.remove();
      copy.focus({preventScroll:true});
      if (!ok) window.prompt('复制 GitHub 主页链接',url);
      copy.textContent = ok ? '已复制链接' : '复制主页链接';
    }
    clearTimeout(timer);
    timer = setTimeout(() => copy.textContent = '复制主页链接',2000);
  };
})();
