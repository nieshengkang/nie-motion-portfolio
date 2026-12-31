(() => {
  'use strict';

  const root = document.getElementById('workbench');
  if (!root || root.querySelector('#bench-title')) return;

  // Dates refer to the source project unless explicitly marked as a portfolio update.
  // Keep the local history references here so subsequent edits can be checked.
  const projects = [
    {
      id: 'linkflow', name: 'LINKFLOW', title: '智慧物流中心数字孪生',
      icon: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5v4"/>',
      images: [['night', 'LINKFLOW 夜间物流园区总览']],
      intro: '我把一箱货的行程串成了三维回放。选中货位就能看上架过程，跟着车辆还能看到卸货和签收。',
      // Portfolio 46ae1ed. LINKFLOW 7224f3d, 8f8ff18, a0af45f.
      history: [
        ['2026-12-31', '作品站更新', '海底地图新增货位追踪体验，可在 NIE 里点播车辆运输和补货上架。'],
        ['2026-12-30', '作品站更新', '新增两段操作录屏，分别演示补货上架和车辆运输。'],
        ['2026-12-29', '项目开发', '调度员可以跟踪车辆出园、到站卸货，最后查看签收回执。'],
        ['2026-12-22', '项目开发', '回放中可以单独定位货位，对照货物路线和设备信号。'],
        ['2026-12-21', '项目开发', '搭建仓库看板，让看板数据与三维货运回放同步。']
      ]
    },
    {
      id: 'meeting', name: 'Meeting Copilot', title: '小聆 · AI 会议助手',
      icon: '<path d="M3 10v4m4.5-9v14M12 2v20m4.5-15v10m4.5-7v4"/>',
      images: [['meeting', '小聆的实时转写、发言解释和追问界面']],
      intro: '我想在开会时就能查清一条需求的来历。小聆把讨论、解释和文档原文放在一起，会后还能检索纪要。',
      // Portfolio f4a194c. Desktop e9115c5, v1.13.2 and v1.12.2 release notes.
      history: [
        ['2026-12-31', '作品站更新', '加入第 18 分钟的关单推演，NIE 可以定位并讲解具体截图。'],
        ['2026-12-30', '作品站更新', '小聆案例扩充至 34 个界面，补充云端配置、MCP 接入和费用统计。'],
        ['2026-12-28', '桌面试用', '在 v1.15.3 本地试用版中调整会议工作台、历史纪要和设置页的布局。'],
        ['2026-12-24', '产品发布', '发布 Windows 版 v1.13.2，修复首次导览遮挡隐私授权弹窗的问题。'],
        ['2026-12-19', '产品发布', '发布 v1.12.2，支持通过本地只读 MCP 服务检索会议和知识库。']
      ]
    },
    {
      id: 'coding', name: 'AI Coding Starter', title: '多智能体协作开发模板',
      icon: '<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><path d="M6 7.5v9M18 7.5C18 15 6 10 6 16"/>',
      images: [['coding/home', '多智能体协作模板的项目进度看板']],
      intro: '多个 AI 同时写代码，哪些任务已经合并，哪些还在等验收？我把任务、分支和设计稿放进同一个项目看板。',
      // Portfolio feed652. Starter 431a5af, cacbecf, 1d4a069.
      history: [
        ['2026-12-31', '作品站更新', '新增双端盘点验收互动和实验室协作样例。'],
        ['2026-12-30', '作品站更新', '用仓储盘点案例展示扫码、复核两项任务如何分头开发。'],
        ['2026-12-29', '项目开发', '新增桌面项目看板，启动项目时可以选择新版或经典布局。'],
        ['2026-12-29', '项目开发', '把移动端和桌面端设计稿关联到对应的开发任务与验收记录。'],
        ['2026-11-20', '模板初版', '整理出第一版协作模板，为并行开发划分独立工作区。']
      ]
    },
    {
      id: 'mochi', name: 'Mochi Fit Sleep', title: '煤球 · 运动与睡眠助手',
      icon: '<path d="M19 15A9 9 0 0 1 9 4a9 9 0 1 0 10 11Z"/><path d="m17 2 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z"/>',
      images: [
        ['mochi/app/ios-day-02', '煤球日间登录方式设计'],
        ['mochi/app/android-night-07', '夜间手环配对设计'],
        ['mochi/app/ios-night-19', '睡前助眠设计']
      ],
      intro: '我给煤球设计了日间和夜间两套界面。白天跟着它运动打卡，晚上听雨放松，第二天醒来再记下感受。',
      // Portfolio 46ae1ed. Mochi 114ae54, 1bf8dde, 9413a6c.
      history: [
        ['2026-12-31', '作品站更新', '新增手环断连互动，可在 NIE 里并排查看 Android 和 iOS 设计。'],
        ['2026-12-30', '作品站更新', '补齐登录和手环设计，可切换 Android、iOS 及日间、夜间主题。'],
        ['2026-12-21', '项目开发', '完成晨记服务，支持回看近七天的记录和修改记录日期。'],
        ['2026-12-18', '界面设计', '完成双端 App 概念稿，分别设计登录、配对手环和运动回顾。'],
        ['2026-12-17', '交互原型', '完成小程序的图标精修和交互原型。']
      ]
    }
  ];

  const svg = path => `<svg viewBox="0 0 24 24" class="wb-symbol" aria-hidden="true">${path}</svg>`;
  const arrow = svg('<path d="M4 12h16m-7-7 7 7-7 7"/>');
  const tabId = item => 'wb-tab-' + item.id;
  const panelId = item => 'wb-panel-' + item.id;
  const offline = location.protocol === 'file:';
  const caseUrl = item => `cases/${item.id}/${offline ? 'index.html' : ''}`;

  function panel(item, index) {
    const images = item.images.map(([file, alt]) =>
      `<img loading="lazy" decoding="async" src="assets/cases/${file}.webp" alt="${alt}">`
    ).join('');
    const notes = item.history.map(([date, type, text]) =>
      `<li class="wb-note${type === '作品站更新' ? ' wb-site' : ''}">
        <div class="wb-stamp"><time datetime="${date}">${date.replaceAll('-', '.')}</time><span>${type}</span></div>
        <p>${text}</p>
      </li>`
    ).join('');
    return `<div id="${panelId(item)}" class="wb-panel" role="tabpanel" aria-labelledby="${tabId(item)}"${index ? ' hidden' : ''}>
      <div class="wb-feature">
        <div class="wb-visual${item.images.length > 1 ? ' wb-phones' : ''}">${images}</div>
        <div class="wb-overview">
          <h3>${item.title}</h3>
          <p>${item.intro}</p>
          <a class="wb-case" href="${caseUrl(item)}" aria-label="查看案例 · ${item.name}">查看案例 ${arrow}</a>
        </div>
      </div>
      <div class="wb-log">
        <h3>项目时间轴</h3>
        <ol>${notes}</ol>
      </div>
    </div>`;
  }

  root.innerHTML = `<div class="wb-body">
    <span class="ink" aria-hidden="true">Build log</span>
    <h2 id="bench-title">开发工作台<span>.</span></h2>
    <div class="wb-tabs" role="tablist" aria-label="选择项目查看开发记录">
      ${projects.map((item, index) =>
        `<button type="button" role="tab" id="${tabId(item)}" aria-controls="${panelId(item)}"
          aria-selected="${!index}" tabindex="${index ? -1 : 0}">${svg(item.icon)}${item.name}</button>`
      ).join('')}
    </div>
    ${projects.map(panel).join('')}
  </div>`;

  const tabs = [...root.querySelectorAll('[role="tab"]')];
  window.NieUpdates=Object.fromEntries(projects.map(p=>[p.id,p.history[0]]));
  if(!offline)fetch('/nie-api/reports').then(res=>res.ok?res.json():null).then(data=>{
    if(!Array.isArray(data?.reports)||!data.reports.length)return;
    const shelf=document.createElement('div');
    shelf.className='wb-reports';
    for(const report of data.reports){
      const details=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p');
      summary.textContent=report.title;
      p.textContent=report.body;
      details.append(summary,p);
      shelf.append(details);
    }
    root.querySelector('.wb-body').append(shelf);
  }).catch(()=>{});
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  function activate(index) {
    tabs.forEach((tab, i) => {
      tab.tabIndex = i === index ? 0 : -1;
      tab.setAttribute('aria-selected', String(i === index));
      panels[i].hidden = i !== index;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      let next;
      switch (event.key) {
        case 'ArrowRight': next = (index + 1) % tabs.length; break;
        case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
        case 'ArrowUp':
        case 'ArrowDown':
          if (tabs[0].offsetTop === tabs[2].offsetTop) return;
          next = (index + 2) % tabs.length;
          break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      activate(next);
      tabs[next].focus({ preventScroll: true });
    });
  });

  // The home page restores its scroll position from history.state when leaving a case.
  if (!offline) {
    const selected = projects.findIndex(item => item.id === history.state?.benchProject);
    if (selected >= 0) activate(selected);
    root.querySelectorAll('.wb-case').forEach((link, index) => {
      link.addEventListener('click', event => {
        if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        history.replaceState({ ...history.state, top: scrollY, benchProject: projects[index].id }, '');
      });
    });
  }
})();
