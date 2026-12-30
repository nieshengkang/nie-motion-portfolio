(() => {
  'use strict';
  const root = document.getElementById('notes');
  if (!root || root.querySelector('[data-shelf]')) return;

  const cases = {
    linkflow: 'LINKFLOW',
    meeting: 'Meeting Copilot',
    mochi: 'Mochi Fit Sleep',
    coding: 'AI Coding Starter'
  };
  const topics = ['全部', 'AI 协作', '三维物流', '移动健康', '交互体验'];
  const entries = [
    {
      topic: 2, project: 'linkflow', view: 'inbound',
      title: '一箱货，怎么从小车交到货架？',
      intro: '跟着 RC-701 走一趟，看看货箱到了架前，库存为什么还没变。',
      cover: 'linkflow/hall', images: ['transfer', 'shelves'],
      caption: 'AGV-05 在架前交接，升降台把 RC-701 送到第四层。',
      steps: [
        ['先跟箱号走', '纸箱经过扫码称重台，搭上 AGV-05，再交给升降台。镜头里换了三种设备，追踪对象始终是 RC-701。把箱号作为查询入口，切换镜头时就能继续跟着这一箱走。'],
        ['对齐交接前后的坐标', '如果纸箱的位置一直相对小车计算，小车一走，纸箱也会被带走。用 Three.js 实现时，可以在交接那一帧保留纸箱的世界坐标，再换算成升降台的局部坐标。这样换了参照物，画面里的箱子也不会跳一下。'],
        ['用回放检查入账时机', '把进度条停在升降台抵达第四层之前，R-4-03 可以预留，库存还不能增加。等上架完成，清单才记入 24 件。再拖回交接前重播一次，检查同一箱有没有被算两遍。']
      ]
    },
    {
      topic: 1, project: 'meeting', view: 'mcp',
      title: '让 AI Agent 只读查阅会议',
      intro: '问一句「上次讨论的关单时间是多少」，AI 需要哪些权限，才能找到原话？',
      images: ['meeting/mcp-tools'], caption: '小聆的 MCP 接入页列出八项只读工具。',
      steps: [
        ['把问题拆成三次读取', '先用 search_meetings 找到提过「关单」的会议，再用 get_summary 看结论，最后用 get_transcript 核对谁在什么上下文里说了这句话。拿到会议 ID 后，后两次读取都限定在同一场会议。'],
        ['给查询留出边界', '逐句转写每页最多返回 200 句。长会可以按页取回相关段落，保留原话前后的问答。知识库检索则使用本地 BM25，适合先找订单号、接口名这类明确的词。'],
        ['把接入和授权分开检查', '客户端通过标准输入输出启动本地 MCP 服务，数据库以只读方式打开。只读依然能读到会议内容，所以要确认客户端可信，并在分享前核对返回的片段。看不到明确结论时，就保留待确认状态。']
      ]
    },
    {
      topic: 3, project: 'mochi', view: 'exercise',
      title: '手环断连，心率曲线该怎么画？',
      intro: '跑步计时还在走，传感器却没了信号。给这两件事各自保留一个状态。',
      images: ['mochi/app/android-day-12', 'mochi/app/android-day-13'], phone: true,
      caption: '同一组 Android 运动交互稿，分别展示正常采集与手环断连。',
      steps: [
        ['让计时器继续走', '这组交互稿里，跑步开始后，即使手环断连，训练仍在继续。用 Flutter 实现时，可以让运动会话维护起止时间和暂停时长，另用一份状态记录手环连接情况。'],
        ['给缺失的数据留白', '每次心率采样都带上时间。断连后保留最后一次读数，并标明同步时间。画曲线时从断点处分段，恢复连接后再起一段。把缺失值填成零，会让图上出现一次虚假的心率骤降。'],
        ['专门测一次中途断连', '在计时中途断开设备，再重新连接。检查计时有没有归零、曲线有没有跨过空白、报告里有没有把缺失时段算进平均心率。三项分别对应会话、图表和统计。']
      ]
    },
    {
      topic: 1, project: 'coding',
      title: '两个 Agent 并行开发，怎么验收？',
      intro: '门店负责扫码，主管负责复核。两个页面都完成后，还得让同一条差异记录跑通。',
      images: ['coding/design'], caption: '从盘点和复核的设计稿进入对应任务，逐项查看实现与验收证据。',
      steps: [
        ['先写一条两端共用的用例', '拿仓储盘点做例子。账面有 12 件，门店扫到 10 件，主管端应该收到哪条差异？先约定盘点单号、商品编号和数量的含义，再决定由哪一端计算差额。'],
        ['给每个 Agent 一个独立工作区', '一个实现扫码盘点，一个实现差异复核。任务卡写清负责的页面、允许修改的文件和验收条件。两端都依赖的字段由一处维护，避免各自改出一套接口。'],
        ['最后核对同一条记录', '在合并后的版本里，用同一个盘点单号从头走一次。确认扫码数量、复核差额和处理结果可以相互对应。把这次验收记录挂回任务，在看板上分别核对已完成、已合并和已发布的范围。']
      ]
    },
    {
      topic: 2, project: 'linkflow', view: 'vehicles',
      title: '车厢卸空后，为什么还要留着货位？',
      intro: '跟着 BX-0084 到余杭站。签收之后，空车也应该能回答「这箱货原来放在哪」。',
      images: ['linkflow/vehicle-receipt'], caption: 'TRK-03 已签收，车内载重归零，仍可选中原货位 C5。',
      steps: [
        ['区分两个时间点', '余杭站卸货时，BX-0084 从 TRK-03 的 C5 位置移上卸货线。此时要释放货位，方便下一批装车。等到签收时，又需要回查这只箱子的装车位置。'],
        ['让历史跟着车次走', '可以用「车次、货位、箱号」保存这次装载关系，当前占用只看尚未卸货的记录。下一趟车继续使用 C5，也不会覆盖上一趟的交接依据。'],
        ['对照三个读数', '打开签收后的车辆剖面，核对车上还有 0 箱、本站实收 10 箱、原货位 C5 仍能查到 BX-0084。这三个值能同时成立，历史查询和当前载重就分清了。']
      ]
    },
    {
      topic: 4, project: 'meeting', view: 'costs',
      title: '42 分钟的会，怎么记了 84 分钟？',
      intro: '同一场会议有两路声音。把服务商的计量单位摆出来，用户才能自己复算。',
      images: ['meeting/usage-prices'], caption: '费用页按服务商和模型列出语音时长与输入、输出的参考单价。',
      steps: [
        ['先把时间单位讲清楚', '小聆分别采集系统声和麦克风。两路都连续识别 42 分钟，就有 84 分钟的音频用量。若其中一路只开了 10 分钟，合计就是 52 分钟。'],
        ['给出能复算的数字', '以示例里的每小时 1 元为例，84 分钟除以 60，再乘单价，预估识别费是 1.40 元。解释和纪要还会消耗模型输入、输出 Token，需要按各自单价另算。'],
        ['让明细保留当时的选择', '服务商切换后，把原先模型的用量留在独立的一行，点开能看单价来源。页面同时标明估算口径和参考价格的更新时间，实际扣费以服务商账单为准。']
      ]
    },
    {
      topic: 3, project: 'mochi', view: 'mini-3',
      title: '跨过午夜的一觉，记在哪一天？',
      intro: '晚上十一点半躺下，次日七点起床。日历、晨记和周报需要用同一个日期。',
      images: ['mochi/bedtime', 'journal'], phone: true,
      caption: '小程序的作息填写和晨间回顾，用起床日串起同一晚的记录。',
      steps: [
        ['用起床日期归档', '周日 23:30 上床，周一 07:00 起床，这条记录放在周一。醒来填写感受时，打开当天的格子就能看到刚过去的一晚，跨周也不必回到上一页寻找。'],
        ['分开保存日期和时长', '用完整的上床和起床时间计算间隔。这个例子得到 7 小时 30 分钟，代表卧床时长。仅凭这两个时间点，无法知道用户实际睡着了多久。'],
        ['再试一组补记', '周二回填周日那一晚，记录依旧应归到周一。修改起床日期时，检查日历和七日回顾是否同步移动，尤其要留意月底和跨周的两格。']
      ]
    },
    {
      topic: 4, project: 'linkflow', view: 'vehicles',
      title: '切到下一屏，上一段视频怎么办？',
      intro: '从首页的角色镜头到案例里的运输回放，视频有两种不同的出场方式。',
      images: ['linkflow/vehicle-fleet'], caption: '运输车辆章节可以在月台静帧和车辆运输回放之间切换。',
      steps: [
        ['让第一帧先到', '首页先把静帧放在预定位置。镜头进入当前画面后才挂载视频，等浏览器真正开始播放，再把视频淡入。网络变慢或自动播放被拦截时，访客仍能看清主角和标题。'],
        ['离场时分两种处理', '首页只留当前镜头，上一段暂停后移除视频源并释放播放器。案例里的运输回放由访客主动打开，离开视口时先暂停，回来后可以接着看。'],
        ['测一次快速往返', '把网络调慢，连续滑过两个项目再返回。上一个镜头的播放事件可能晚到，处理事件前要确认它仍是当前播放器。最后再检查一次关闭自动播放时，静帧能否独立撑住版面。']
      ]
    }
  ];

  const resources = [
    [1, '在 VS Code 中接入 MCP', '配置本地 MCP 服务，逐项检查 Agent 可以使用的工具。', 'https://code.visualstudio.com/docs/agent-customization/mcp-servers'],
    [1, 'Electron 上下文隔离', '把桌面能力收在窄接口里，逐项决定渲染进程可以调用什么。', 'https://www.electronjs.org/docs/latest/tutorial/context-isolation'],
    [2, 'Three.js 射线拾取', '把鼠标落点转换成射线，在成排的货架中选中具体货位。', 'https://threejs.org/docs/pages/Raycaster.html'],
    [2, 'Three.js 对象与坐标', '用父子节点理解局部坐标，推演货物从小车移交给升降台的过程。', 'https://threejs.org/docs/pages/Object3D.html'],
    [3, 'Flutter 状态管理', '划分运动会话和设备连接状态，让计时器与曲线各自更新。', 'https://docs.flutter.dev/data-and-backend/state-mgmt/simple'],
    [3, 'Android Health Connect', '查阅健康数据类型和读取权限，规划手环授权与撤回流程。', 'https://developer.android.com/health-and-fitness/health-connect'],
    [4, 'web.dev 视频延迟加载', '比较封面图、预加载策略和视口检测，控制首屏的视频请求。', 'https://web.dev/articles/lazy-loading-video'],
    [4, 'MDN 媒体播放事件', '区分开始请求播放和画面实际播放，选择静帧淡出的时机。', 'https://developer.mozilla.org/zh-CN/docs/Web/API/HTMLMediaElement/playing_event']
  ].map(([topic, title, intro, href]) => ({ topic, title, intro, href }));

  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
  const book = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 8h4m-4 5h4m-4 4h4m4-9h5m-5 4h3"/></svg>';
  const mark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v15l-7-4z"/></svg>';
  const caseImage = file => `assets/cases/${file}.webp`;
  const caseLink = item => `cases/${item.project}/${location.protocol === 'file:' ? 'index.html' : ''}${item.view ? '?view=' + item.view : ''}`;
  const number = i => String(i + 1).padStart(2, '0');
  let shelf = 'notes';
  let topic = 0;
  let activeEntries = [];
  let opener;

  root.innerHTML = `
    <div class="nj-wrap">
      <div class="nj-head">
        <div><span class="ink" aria-hidden="true">Field notes</span>
        <h2 id="notes-title">开发笔记<span>.</span></h2></div>
        <div class="nj-switch" role="group" aria-label="切换笔记与资源">
          <button type="button" data-shelf="notes" aria-pressed="true">${book}开发笔记</button>
          <button type="button" data-shelf="resources" aria-pressed="false">${mark}资源收藏</button>
        </div>
      </div>
      <div class="nj-topics" role="group" aria-label="按主题筛选">
        ${topics.map((name, i) => `<button type="button" data-nj-topic="${i}" aria-pressed="${i === 0}">${name}</button>`).join('')}
      </div>
      <div class="nj-live" role="status"></div>
      <div class="nj-results"></div>
      <dialog class="nj-reader" aria-labelledby="nj-heading">
        <div class="nj-reader-top">
          <span class="nj-tag"></span>
          <button type="button" data-nj-close aria-label="关闭笔记" autofocus>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </div>
        <div class="nj-body"></div>
      </dialog>
    </div>`;

  const results = root.querySelector('.nj-results');
  const reader = root.querySelector('.nj-reader');
  const body = reader.querySelector('.nj-body');
  const close = reader.querySelector('[data-nj-close]');
  const title = root.querySelector('#notes-title');
  const thumb = item => item.cover || item.images[0];
  function feature(item, i) {
    const images = item.phone ? item.images : [thumb(item)];
    return `<button type="button" data-nj-read="${i}" aria-haspopup="dialog" class="nj-feature">
      <span class="nj-img${item.phone ? ' nj-phone' : ''}">
        ${images.map(file => `<img src="${caseImage(file)}" alt="" loading="lazy" decoding="async">`).join('')}
      </span>
      <span class="nj-meta">${activeEntries.length > 2 ? number(i) + ' · ' : ''}${topics[item.topic]}<i></i>${cases[item.project]}</span>
      <span class="nj-name">${item.title}${arrow}</span>
      <span class="nj-desc">${item.intro}</span>
    </button>`;
  }
  function line(item, i) {
    return `<button type="button" data-nj-read="${i}" aria-haspopup="dialog" class="nj-row">
      <span class="nj-code" aria-hidden="true">${number(i)}</span>
      <span>${item.title}</span><small>${topics[item.topic]}</small>${arrow}
    </button>`;
  }
  function link(item) {
    return `<a class="nj-link" href="${item.href}" target="_blank" rel="noopener noreferrer">
      <span class="nj-meta">${topics[item.topic]}<i></i>${new URL(item.href).hostname.replace(/^www\./,'')}</span>
      <span class="nj-name">${item.title}${arrow}</span>
      <span class="nj-desc">${item.intro}</span>
      <span class="nj-live">在新标签页打开</span></a>`;
  }
  function render() {
    const showingNotes = shelf === 'notes';
    const items = (showingNotes ? entries : resources).filter(item => !topic || item.topic === topic);
    root.querySelector('.nj-live').textContent = `${topics[topic]}，${items.length}${showingNotes ? ' 篇笔记' : ' 份资源'}`;
    if (!showingNotes) {
      results.innerHTML = `<div class="nj-links">${items.map(link).join('')}</div>`;
      return;
    }
    activeEntries = items;
    results.innerHTML = items.length <= 2
      ? `<div class="nj-pair">${items.map(feature).join('')}</div>`
      : `<div class="nj-index">${feature(items[0], 0)}
        <div class="nj-list">${items.slice(1).map((item, i) => line(item, i + 1)).join('')}</div></div>`;
  }
  function read(i) {
    const item = activeEntries[i];
    const next = (i + 1) % activeEntries.length;
    const steps = item.steps.map(([heading, text]) => `<h4>${heading}</h4><p>${text}</p>`);
    reader.querySelector('.nj-tag').textContent = `${topics[item.topic]}  /  ${cases[item.project]}`;
    body.innerHTML = `<h3 id="nj-heading" tabindex="-1">${item.title}</h3>
      <p class="nj-intro">${item.intro}</p>${steps[0]}
      <figure class="${item.phone ? 'nj-handsets' : ''}">
        <div>${item.images.map(file => `<img src="${caseImage(file)}" alt="" decoding="async">`).join('')}</div>
        <figcaption>${item.caption}</figcaption>
      </figure>${steps.slice(1).join('')}
      <div class="nj-actions">
        <a href="${caseLink(item)}" aria-label="查看 ${cases[item.project]} 相关案例">查看相关案例${arrow}</a>
        <button type="button" data-nj-next="${next}" aria-label="下一篇，${activeEntries[next].title}">下一篇${arrow}</button>
      </div>`;
    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
    body.querySelector('h3').focus({preventScroll: true});
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || !root.contains(button)) return;
    const data = button.dataset;
    if (data.shelf) {
      if (shelf === data.shelf) return;
      shelf = data.shelf;
      if (location.protocol !== 'file:' && location.pathname === '/notes') {
        history.replaceState(history.state,'',shelf==='notes'?'/notes':'/notes?shelf=resources');
      }
      root.querySelectorAll('[data-shelf]').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
      title.firstChild.textContent = shelf === 'notes' ? '开发笔记' : '资源收藏';
      root.querySelector('.ink').textContent = shelf === 'notes' ? 'Field notes' : 'Bookmarks';
      render();
    } else if (data.njTopic !== undefined) {
      topic = Number(data.njTopic);
      root.querySelectorAll('[data-nj-topic]').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
      render();
    } else if (data.njRead !== undefined) {
      opener = button;
      read(Number(data.njRead));
    } else if (data.njNext !== undefined) {
      read(Number(data.njNext));
    } else if (button === close) reader.close();
  });
  // Native modal focus confinement and Escape keep the reader independent of the character album.
  reader.addEventListener('click', event => {
    if (event.target !== reader) return;
    const rect = reader.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) reader.close();
  });
  reader.addEventListener('close', () => {
    body.replaceChildren();
    if (opener?.isConnected) opener.focus({preventScroll: true});
  });
  function restoreShelf() {
    const key = new URLSearchParams(location.search).get('shelf') === 'resources' ? 'resources' : 'notes';
    if (key !== shelf) root.querySelector('[data-shelf="'+key+'"]').click();
  }
  render();
  restoreShelf();
  addEventListener('popstate',restoreShelf);
})();
