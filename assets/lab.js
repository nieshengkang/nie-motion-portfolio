(() => {
  'use strict';
  const root = document.getElementById('lab');
  if (!root || root.querySelector('.nl-wrap')) return;

  // The catalog is the only data source. Switching projects keeps edits in this tab.
  const catalog = {
    model: {
      title: '模型家族',
      options: {
        qwen: ['Qwen · 自托管', '选可本地部署的通义千问权重。先用中文业务样本测量化后的字段提取，再按并发量配置显存。'],
        deepseek: ['DeepSeek · API', '分别评测推理和对话模型。对简单查询限制推理预算，避免拉长首字等待时间。'],
        gpt: ['OpenAI GPT', '用结构化输出约束字段，服务端仍要验证编号、单位和引用。长记录先按主题切分，控制输入费用。'],
        claude: ['Claude', '可把多份文本放在同一上下文中对读。长输入会增加费用，先去重，并要求每条结论标出原文位置。'],
        gemini: ['Gemini', '选支持图文的版本可同时读取图表和说明。关键数值仍从结构化记录读取，避免误读图片刻度。'],
        doubao: ['豆包 Doubao', '可为中文短问答配置推理接入点。分别测试流式首字延迟、工具参数准确率和限流后的重试。'],
        llama: ['Llama · 自托管', '按硬件预算选权重与量化精度，核对对应版本的许可。用中文专有名词和长文本单独验收。'],
        mistral: ['Mistral · 自托管', '选择许可允许的开放权重版本，先评估中文召回后的回答准确度，再决定是否扩大模型。'],
        kimi: ['Kimi · API', '对照长文档时保留页码和时间戳，按议题分块。先核对引用的原文，再评估上下文长度与费用。'],
        glm: ['智谱 GLM · API', '选择支持工具调用的版本，对必填参数和枚举值做中文样例测试，检查异常返回时能否停止。'],
        minimax: ['MiniMax · API', '先验证具体版本对多轮工具调用的支持，记录首字延迟与调用轮数，并限制单次任务的重试预算。']
      }
    },
    engine: {
      title: '编排框架',
      options: {
        graph: ['LangGraph', '把核对步骤设为条件节点。证据不足时退回补查，限制循环次数，并为每次恢复保留检查点。'],
        sdk: ['OpenAI Agents SDK', '由主智能体把任务交接给专长智能体，交接时只带必要字段。需要配置工具权限和交接失败时的回退。'],
        crew: ['CrewAI', '把两项独立检查并行交给不同角色，汇总时对齐证据。能缩短等待，但会增加模型调用和冲突处理。'],
        dify: ['Dify', '用工作流节点串起检索、条件判断和回答。业务人员可直观看到路径，复杂分支需要额外维护版本和回归样例。'],
        adk: ['Google ADK', '以顺序工作流组织任务，嵌入有限次的复核循环。要为会话状态命名，并给循环设置明确的退出条件。'],
        chain: ['LangChain', '用可替换的模型、工具和中间件组织智能体。每次工具调用前做参数校验，结果返回后检查来源是否完整。'],
        index: ['LlamaIndex', '将文档和结构化记录映射成带来源的节点，用事件驱动工作流组织查询和引用检查。更新文档时同步更新索引。'],
        coze: ['扣子 Coze', '用工作流连接知识库、插件和变量。先确认所选版本支持目标模型，分别检查发布渠道的插件权限和数据范围。'],
        n8n: ['n8n', '用触发器与子工作流串接业务工具。对重复事件做去重，单独处理超时分支，执行历史只保留必要字段。']
      }
    },
    search: {
      title: '检索与向量库',
      options: {
        sql: ['SQL 精确查询', '按授权范围和标识符精确查询，绑定只读参数。适合编号与时间窗口，不负责语义相似匹配。'],
        qdrant: ['Qdrant', '在向量召回前按项目和权限过滤。分块保留来源与时间戳，另行维护向量服务和索引备份。'],
        pg: ['pgvector', '将向量与业务记录放入同一 PostgreSQL 实例，便于关联过滤。高并发检索可能挤占事务资源。'],
        milvus: ['Milvus', '适合大批量语义检索。按业务域分区并压测索引构建、内存和查询延迟，小数据集运维成本偏高。'],
        hybrid: ['BM25 + 向量', '对编号和专有词做关键词匹配，同时检索语义相近的片段。融合排序后按原文去重，维护两套索引。'],
        none: ['仅本次输入', '只分析当前授权的输入，省去索引维护。缺少历史材料时明确标注空缺，不推断过去的记录。']
      }
    },
    tools: {
      title: '工具连接',
      options: {
        mcp: ['MCP · 只读', '经 MCP 暴露白名单查询工具，在服务端核验用户与对象权限。限制返回字段和超时，不开放写操作。'],
        direct: ['函数调用', '用固定参数结构连接单个只读接口，集成开销低。应用负责校验每个参数、控制超时与异常回退。'],
        confirm: ['MCP · 人工确认', '查询与变更分开授权。先展示目标和差异，仅在人工确认后提交，使用幂等标识防止重复操作。'],
        none: ['不调用工具', '只处理用户事先选好的材料。不能在线刷新状态，结果需标明数据截止时间。']
      }
    },
    memory: {
      title: '记忆范围',
      options: {
        short: ['仅本次任务', '完成后清理临时状态。下一次需要重新提供资料，不保留长期偏好。'],
        redis: ['Redis 会话', '按用户与会话隔离上下文并设短期过期时间。过期后重新取证，禁止把旧缓存当作最新状态。'],
        db: ['持久检查点', '只保存流程位置、版本与出处标识，便于中断恢复。定义保留期限和删除入口，恢复时重新核权。'],
        opt: ['授权偏好', '经明确同意后仅保存用户选中的偏好，提供查看和撤回入口。原始对话与敏感明细不随偏好保存。']
      }
    },
    trace: {
      title: '可观测性',
      options: {
        otel: ['OpenTelemetry', '按步骤记录耗时、失败率和调用次数，需要配置采集端与后端。拒绝原文、身份信息及工具参数进入链路。'],
        fuse: ['Langfuse', '将提示版本、费用和评测结果放在一起比较。选择合适的托管方式，仅提交脱敏指标与样本标识。'],
        smith: ['LangSmith', '按节点回放经过脱敏的运行轨迹，便于分析错选工具和检索偏差。先确认追踪数据的存放范围。'],
        local: ['本地指标', '只在本地聚合耗时与错误计数，不记录内容。跨设备排障和集中评测能力有限。']
      }
    },
    policy: {
      title: '结果校验',
      options: {
        rules: ['规则校验', '先验证编号、时间顺序和数值范围，不满足约束的记录进入待核清单。需维护规则与例外条件。'],
        cite: ['逐条引用', '把结论与来源编号配对，检查引文能否回到原始位置。无法定位原文时只保留问题，不输出确定结论。'],
        human: ['人工复核', '把冲突和高影响变更交给指定人员复核，超时后暂停。明确责任人有助于控制风险，但会延长交付时间。'],
        private: ['隐私检查', '生成前移除身份标识，输出时再次检查是否包含敏感明细。异常结果留在本地复核，不直接分享。']
      }
    },
    host: {
      title: '部署方式',
      options: {
        docker: ['Docker 单机', '把工作流和必要依赖放在单机，便于试运行。需单独备份数据并规划机器故障时的恢复。'],
        vpc: ['私有网络', '在私有网络内运行服务，按访问对象划分权限。外部模型与追踪服务须分别配置出口策略。'],
        k8s: ['Kubernetes', '将服务与执行任务分开扩缩容。适合并发波动大的工作负载，需要队列、限流和集群运维。'],
        local: ['本机运行', '将应用和必要服务放在本机，先核算内存与模型资源。逐项核查推理、追踪和工具的网络权限。']
      }
    }
  };

  const presets = [
    {
      id: 'linkflow', name: 'LINKFLOW', title: '货箱追踪', icon: 'box',
      question: '这箱货离开货架后，去了哪儿？',
      picks: ['qwen', 'graph', 'sql', 'mcp', 'redis', 'otel', 'rules', 'docker'],
      nodes: ['确认箱号', '查出库单', '核对交接', '还原路径'],
      jobs: [
        '确认货箱编号、园区和查询时段。先校验可见范围，同号不同批次的货物分开处理。',
        '按货箱编号查出库记录，提取库位、离架时间与任务号。保留原始单据编号。',
        '查看车辆和月台交接记录。将扫描时间与出库单对齐，重复扫码合并，断点标为待核。',
        '按时间列出已确认的站点、对应单据与最后位置。只有计划路线时不宣称已送达。'
      ],
      source: '出库单、月台扫码与装车记录', tool: '按授权箱号查交接记录',
      guard: '只读追踪，不自动调车或修改库存。',
      check: '移除一条月台扫描记录，输出应标明交接缺口，并保留最后一个有凭据的位置。'
    },
    {
      id: 'meeting', name: 'Meeting Copilot', title: '会议核查', icon: 'wave',
      question: '会后改的需求，和会上说的一致吗？',
      picks: ['gpt', 'sdk', 'hybrid', 'mcp', 'short', 'fuse', 'cite', 'vpc'],
      nodes: ['选择版本', '查需求稿', '核对原话', '列出差异'],
      jobs: [
        '限定一场已结束的会议与会前、会后两个版本。按参会权限裁剪内容，去除无关个人信息。',
        '对比新旧需求的适用对象、阈值和生效时间，给每个变更附上版本号、章节和段落。',
        '提取会议中带时间戳的决定，分开记录提议、撤回和确认。把每条决定与对应条款配对。',
        '并排展示旧稿、原话与新稿，区分已体现、遗漏和待确认。为未确认项起草追问。'
      ],
      source: '授权的会议定稿和两版需求文档', tool: '只读查阅所选会议与需求版本',
      guard: '保留原始出处，草稿交给参会人确认，不自动写回纪要。',
      check: '把“仅本次活动”改成“全部订单”，应提示适用范围扩大，并列出对应发言时间。'
    },
    {
      id: 'coding', name: 'AI Coding Starter', title: '协作开发', icon: 'fork',
      question: '功能和测试并行推进，怎么对齐验收？',
      picks: ['claude', 'crew', 'pg', 'confirm', 'db', 'smith', 'human', 'k8s'],
      nodes: ['拆分任务', '起草实现', '设计用例', '合并评审'],
      jobs: [
        '把任务拆成可验证的接口、输入和验收条件，给每个工作区指定边界与负责角色。',
        '在独立工作区起草实现方案，列出受影响的接口和依赖，不覆盖其他任务的改动。',
        '从同一份验收条件设计正常、边界和失败用例，分别标出预期结果与需要的测试数据。',
        '逐条对齐改动和用例。没有执行记录的用例保持“未执行”，冲突与发布决策留给人工。'
      ],
      source: '任务说明、接口约定和验收记录', tool: '核对任务状态与候选变更',
      guard: '涉及合并、发布或删除的动作必须由人确认，凭据不进入模型上下文。',
      check: '给两项任务设置相冲突的接口字段，评审应标明冲突，不能自动通过验收。'
    },
    {
      id: 'mochi', name: 'Mochi Fit Sleep', title: '睡眠回顾', icon: 'moon',
      question: '这周的活动量和睡眠有什么变化？',
      picks: ['llama', 'dify', 'none', 'none', 'short', 'local', 'private', 'local'],
      nodes: ['选定一周', '汇总活动', '核对睡眠', '生成周报'],
      jobs: [
        '让用户选定日期范围和参与统计的指标。统一时区，将跨午夜的睡眠归入同一晚。',
        '按天统计有效佩戴时间、步数和训练时长，排除重叠记录。缺测时段不按零运动计算。',
        '统计有效夜晚的睡眠时长与作息范围，展示缺失记录，区分设备估计和用户自评。',
        '并排列出活动量与睡眠变化，注明有效样本数量。给出可自行尝试的作息记录建议。'
      ],
      source: '用户主动选择的活动与睡眠摘要', tool: '按日期读取已授权的健康摘要',
      guard: '不推断因果关系，不作医疗诊断，原始生理记录不进入长期记忆。',
      check: '删去两晚佩戴数据，周报应标记缺测，按有效夜晚统计，不能将缺测计作失眠。'
    }
  ];

  const icons = {
    box: '<path d="m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5M12 12v10M7.5 4.5l9 5V13"/>',
    wave: '<path d="M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"/>',
    fork: '<circle cx="6" cy="5" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="12" cy="19" r="3"/><path d="M6 8v1c0 5 6 2 6 7m6-8v1c0 5-6 2-6 7"/>',
    moon: '<path d="M18 15a9 9 0 0 1-9-12 9.4 9.4 0 1 0 12 12zM17 2v7m-3.5-3.5h7"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
    save: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
    out: '<path d="M5 19 19 5M6 5h13v13"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    source: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
    check: '<circle cx="11" cy="11" r="8"/><path d="m17 17 5 5M7 11l3 3 5-6"/>',
    result: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    launch: '<circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4Z"/>',
    undo: '<path d="m8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12h-4"/>',
    send: '<path d="M3 12h18m-7-7 7 7-7 7"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>';
  const action = (name, text, symbol) =>
    `<button type="button" data-nl-action="${name}">${icon(symbol)}${text}</button>`;
  const actions = action('copy', '复制方案', 'copy') + action('save', '导出 .md', 'save');
  const fields = Object.keys(catalog);
  const defaults = p => Object.fromEntries(fields.map((key, i) => [key, p.picks[i]]));
  const selections = presets.map(defaults);
  let current = 0, previous = null, pending = null, lastRun = null;
  // Only catalog identifiers may travel in a link. Never interpolate URL text into the report.
  function fromUrl() {
    if (location.pathname !== '/lab') return;
    const query = new URLSearchParams(location.search);
    const index = presets.findIndex(p=>p.id===query.get('project'));
    if (index < 0) return;
    current = index;
    selections[index] = defaults(presets[index]);
    for (const k of fields) {
      const selected = query.get(k);
      if (Object.hasOwn(catalog[k].options, selected)) selections[index][k] = selected;
    }
  }
  function configURL() {
    const chosen = presets[current], standard = defaults(chosen);
    const query = new URLSearchParams({project:chosen.id});
    for (const k of fields) if (get(k) !== standard[k]) query.set(k,get(k));
    return '/lab?'+query;
  }
  function remember() {
    if (location.protocol !== 'file:') history.replaceState(history.state,'',configURL());
  }
  fromUrl();
  addEventListener('popstate',()=>{
    dialog.close();
    work.close();
    previous = null;
    fromUrl();
    render();
    linked();
  });
  const get = key => selections[current][key];
  const option = key => catalog[key].options[get(key)];
  const value = key => option(key)[0];
  const find = selector => root.querySelector(selector);
  const many = selector => Array.from(root.querySelectorAll(selector));

  root.innerHTML = `
    <div class="nl-wrap">
      <div class="nl-header">
        <div><span class="ink">Agent lab</span><h2 id="lab-title">AI 实验室<span>.</span></h2></div>
        <form class="nl-advisor" autocomplete="off">
          <label for="nl-request">告诉 NIE 你想怎么搭</label>
          <div class="nl-command">
            <input type="text" id="nl-request" maxlength="500" placeholder="例如，会议纪要不能出内网" aria-describedby="nl-privacy">
            <button type="submit">预览选型 ${icon('send')}</button>
          </div>
          <span id="nl-privacy">${icon('lock')}本页用本地规则匹配需求，无需密钥。</span>
        </form>
      </div>
      <div class="nl-presets" role="group" aria-label="场景预设">
        ${presets.map((p, i) => `
          <button type="button" data-nl-project="${i}">
            ${icon(p.icon)}<span><strong>${p.title}</strong><small>${p.name}</small></span>
          </button>`).join('')}
      </div>
      <div class="nl-board">
        <div class="nl-control">
          <div class="nl-head">
            <h3>技术选型</h3>
            <div class="nl-resets">${action('undo', '撤销', 'undo')}${action('reset', '恢复预设', 'reset')}</div>
          </div>
          <div class="nl-fields">
            ${fields.map(key => `
              <label><span>${catalog[key].title}</span>
                <span class="nl-input">
                  <select data-nl-field="${key}" aria-label="${catalog[key].title}">
                    ${Object.entries(catalog[key].options).map(([id, [label]]) =>
                      `<option value="${id}">${label}</option>`).join('')}
                  </select>
                  ${icon('down')}
                </span>
              </label>`).join('')}
          </div>
        </div>
        <div class="nl-preview">
          <div class="nl-head">
            <h3>方案预览</h3><span class="nl-route"></span>
          </div>
          <p class="nl-question"></p>
          <div class="nl-flow" role="group" aria-label="流程节点，选择查看详情"></div>
          <div class="nl-note" aria-live="polite" aria-atomic="true"></div>
          <div class="nl-actions">${action('demo', '试跑示例', 'launch')}${action('view', '完整方案', 'out')}${actions}</div>
          <span role="status" class="nl-status"></span>
        </div>
      </div>
      <dialog class="nl-sheet nl-work" aria-labelledby="nl-work-title">
        <div class="nl-sheet-head">
          <h3 id="nl-work-title"></h3>
          <button type="button" data-nl-action="leave" aria-label="关闭面板" autofocus>${icon('close')}</button>
        </div>
        <div class="nl-body" tabindex="0"></div>
        <div class="nl-actions"></div>
      </dialog>
      <dialog class="nl-sheet nl-report" aria-labelledby="nl-sheet-title">
        <div class="nl-sheet-head">
          <h3 id="nl-sheet-title">完整方案</h3>
          <button type="button" data-nl-action="close" aria-label="关闭方案" autofocus>${icon('close')}</button>
        </div>
        <div class="nl-body" tabindex="0"></div>
        <textarea hidden readonly aria-label="可手动复制的方案"></textarea>
        <div class="nl-actions"><span role="status" class="nl-status"></span>${actions}</div>
      </dialog>
    </div>`;

  const dialog = find('.nl-report'), work = find('.nl-work');
  const content = find('.nl-work .nl-body'), workActions = find('.nl-work .nl-actions');
  const flow = find('.nl-flow');
  const shapes = {
    graph: ['条件回路', 'M50 48H350 M250 48C250 -3 150 -3 150 48'],
    sdk: ['角色交接', 'M50 48H150C193 4 207 4 250 48H350'],
    crew: ['并行协作', 'M50 48C85 48 80 25 150 25H250C315 25 315 48 350 48 M50 48C90 48 95 87 150 87H250C310 87 310 48 350 48'],
    dify: ['顺序工作流', 'M50 48H350'],
    chain: ['工具循环', 'M50 48H350 M250 48C215 0 180 0 150 48'],
    index: ['证据汇总', 'M50 48H350 M50 48C110 4 190 4 250 48'],
    coze: ['插件分支', 'M50 48H350 M150 48Q245 -10 350 48'],
    n8n: ['事件触发', 'M50 48H350 M150 48C150 15 250 15 250 48'],
    adk: ['循环复核', 'M50 48H350 M250 48C153 -3 346 -3 250 48']
  };
  const isCloudModel = (model = get('model')) => !['qwen', 'llama', 'mistral'].includes(model);
  const isIsolatedHost = (host = get('host')) => ['local', 'vpc'].includes(host);
  function boundaries(cfg = selections[current], p = presets[current]) {
    const { model, host, trace, engine, search, tools, memory } = cfg;
    const notes = [p.guard];
    if (isCloudModel(model) && isIsolatedHost(host))
      notes.push('所选模型仍需向外部服务发送输入。若要求数据不出内网，改用自托管模型并检查工具和追踪出口。');
    if (engine === 'sdk' && model !== 'gpt')
      notes.push('为 Agents SDK 配置对应模型适配器，单独验证工具调用与结构化输出。');
    if (engine === 'coze' && isIsolatedHost(host))
      notes.push('核对扣子部署版本的网络出口和模型清单。若使用在线版，工作流数据会离开本地环境。');
    if (engine === 'n8n')
      notes.push('为每次触发生成唯一任务标识，失败重试前先检查上次的执行状态，防止重复写入。');
    if (engine === 'sdk' && (trace === 'local' || isIsolatedHost(host)))
      notes.push('关闭 SDK 默认的外部追踪导出，只将必要指标送往授权位置。');
    if (!isCloudModel(model) && host === 'local')
      notes.push('先在目标设备测量内存峰值和首字延迟，再确定模型尺寸。');
    if (['fuse', 'smith'].includes(trace) && isIsolatedHost(host))
      notes.push('追踪服务也可能传出内容。核对采集字段与存放区域，无法满足要求时切换为本地指标。');
    if (search === 'none' && tools === 'none')
      notes.push('所有证据都需随任务提供，材料缺失时暂停并请求补充。');
    if (search === 'milvus' && host === 'local')
      notes.push('单机先评估轻量部署的索引规模和内存，少量记录可改用精确查询。');
    if (!['sql', 'none'].includes(search))
      notes.push('固定嵌入模型和维度，索引与查询使用同一版本。敏感素材应在受控环境内计算向量。');
    if (engine === 'graph' && memory === 'short')
      notes.push('检查点只在本次任务内有效。进程退出后需要重新开始。');
    if (tools === 'confirm' && p.id !== 'coding')
      notes.push('当前场景以查询为主，建议收窄为只读权限。');
    return notes;
  }

  // Each framework changes how the same four project tasks are connected.
  function route() {
    const [a, b, c, d] = presets[current].nodes;
    const order = {
      graph: `${a} → ${b} → ${c}，材料不足返回补查，证据齐全后${d}。`,
      sdk: `主智能体${a}，交给资料助手${b}，再由复核助手${c}，最后交回主智能体${d}。`,
      crew: `${a}后并行执行「${b}」和「${c}」，两路结果到齐后${d}。`,
      dify: `${a} → ${b} → ${c} → ${d}。逐步校验节点输出，失败时停在当前节点。`,
      chain: `${a}后按需${b}，再${c}。工具返回空值时只补查一次，写明缺口后${d}。`,
      index: `${a}后保留来源标识，${b}时按出处分组。合并原文与检索结果，${c}后${d}。`,
      coze: `${a}后用输入变量${b}。资料完整时${c}，缺失时转入待补分支，最后${d}。`,
      n8n: `收到任务后${a}并去重。子工作流依次${b}、${c}，成功后${d}，超时转入重试队列。`,
      adk: `${a} → ${b} → ${c}。复核未通过时重试一次，仍有缺口则标注后再${d}。`
    };
    return order[get('engine')];
  }
  function steps() {
    const p = presets[current];
    const details = [...p.jobs];
    details[0] += ' 资料范围为' + p.source + '。';
    details[1] += get('search') === 'none' ? ' 只用随任务提供的材料。' : ' 用 ' + value('search') + ' 定位依据。';
    details[2] += get('tools') === 'none' ? ' 仅核对导入记录。' : ' 通过' + value('tools') + '工具' + p.tool + '。';
    details[3] += ' 由 ' + value('model') + ' 起草，提交前进行' + value('policy') + '。';
    return details;
  }

  function report() {
    const p = presets[current];
    return {
      title: p.title + ' · ' + p.name,
      groups: [
        ['任务', [p.question, '使用材料包括' + p.source + '。']],
        ['执行路径 · ' + shapes[get('engine')][0], [route()]],
        ['步骤与依据', steps().map((s, i) => (i + 1) + '. ' + p.nodes[i] + '　' + s)],
        ['选型与取舍', fields.map(k => catalog[k].title + ' / ' + value(k) + '　' + option(k)[1])],
        ['数据流向', dataPath(selections[current], p)],
        ['实施任务', tasks(selections[current], p)],
        ['数据边界与接入检查', boundaries()],
        ['验收示例', [p.check]],
        ['说明', ['这是根据选择在浏览器内整理的设计草案，未调用模型或连接业务系统，不代表项目现有实现。', 'https://nieshengkang.cn' + configURL()]]
      ]
    };
  }
  function markdown() {
    const {title, groups} = report();
    return '# ' + title + '\n\n' + groups.map(([name, rows]) =>
      '## ' + name + '\n\n' + rows.join('\n\n')).join('\n\n') + '\n';
  }

  function showReport() {
    const {title, groups} = report();
    const body = find('.nl-report .nl-body');
    find('#nl-sheet-title').textContent = title;
    body.innerHTML = groups.map(([name, rows]) =>
      '<h4>' + name + '</h4>' + rows.map(row => '<p>' + row + '</p>').join('')).join('');
    body.hidden = false;
    find('textarea').hidden = true;
    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
  }

  function explain(label, text) {
    const panel = find('.nl-note');
    const title = document.createElement('strong');
    title.textContent = label;
    panel.replaceChildren(title, document.createTextNode(text));
  }

  function render(changed = 'engine') {
    const p = presets[current];
    const engine = get('engine');
    const [label, path] = shapes[engine];
    const original = defaults(p);
    const changedFields = fields.filter(k => get(k) !== original[k]);
    many('[data-nl-project]').forEach((el, i) => el.setAttribute('aria-pressed', String(i === current)));
    many('[data-nl-field]').forEach(el => {
      const k = el.dataset.nlField;
      el.value = get(k);
      el.title = value(k);
      el.closest('label').classList.toggle('nl-modified', changedFields.includes(k));
    });
    find('[data-nl-action="reset"]').disabled = changedFields.length === 0;
    find('[data-nl-action="undo"]').hidden = !previous;
    find('.nl-route').textContent = value('engine') + ' / ' + label;
    find('.nl-question').textContent = p.question;
    flow.dataset.route = engine;
    flow.innerHTML = `
      <svg class="nl-wires" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="${path}"/><path d="${path}" pathLength="100"/>
      </svg>` + p.nodes.map((job, i) => `
        <button type="button" data-nl-node="${i}" aria-pressed="false">
          <span>${icon([p.icon, 'source', 'check', 'result'][i])}</span>${job}
        </button>`).join('');
    const caution = isCloudModel() && isIsolatedHost() && ['host', 'model'].includes(changed);
    explain(value(changed), caution ? boundaries()[1] : option(changed)[1]);
    many('.nl-status').forEach(el => el.textContent = '');
  }

  let timeout;
  function announce(message) {
    clearTimeout(timeout);
    const el = find(dialog.open ? '.nl-sheet .nl-status' : '.nl-preview .nl-status');
    el.textContent = message;
    timeout = setTimeout(() => { el.textContent = ''; }, 3000);
  }
  async function copyReport() {
    const text = markdown();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // A local or plain HTTP preview can lack the asynchronous clipboard API.
      const area = find('textarea');
      if (!dialog.open) showReport();
      find('.nl-report .nl-body').hidden = true;
      area.hidden = false;
      area.value = text;
      area.focus();
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* Leave text selected. */ }
      if (!ok) {
        announce('已选中全文，请手动复制');
        return;
      }
      area.hidden = true;
      find('.nl-report .nl-body').hidden = false;
      dialog.close();
    }
    announce('方案已复制');
  }
  function download(text = markdown(), type = 'agent') {
    const file = new Blob([text], {type: 'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'NIE-' + presets[current].id + '-' + type + '.md';
    root.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }

  const shortName = (cfg,key) => catalog[key].options[cfg[key]][0];
  function dataPath(cfg,p){
    return [
      `${p.source} → ${shortName(cfg,'search')} → ${shortName(cfg,'model')} → ${shortName(cfg,'policy')}。`,
      `${shortName(cfg,'host')}。${isCloudModel(cfg.model) ? '模型请求要离开本机，须检查提供方的数据策略。' : '模型可自托管，仍需核实权重来源与运行环境。'}${cfg.trace==='local' ? '仅在本地统计耗时和错误。' : '追踪会送往采集端，须检查存放地点并去掉正文。'}`,
      cfg.tools==='none'?'只处理随任务提供的资料。':`工具采用${shortName(cfg,'tools')}。核实服务地址与权限，限制返回字段。`
    ];
  }
  function tasks(cfg,p){
    return [
      `给${p.source}定义范围、版本号与授权规则，准备一组正常样本和一组异常样本。`,
      `在${shortName(cfg,'host')}环境测试 ${shortName(cfg,'model')}。测量首字延迟、峰值内存与并发上限，核对数据出口。`,
      `用 ${shortName(cfg,'engine')} 串起${p.nodes.join('、')}。${cfg.tools==='none'?'缺材料时转人工补充。':`用${shortName(cfg,'tools')}接入${p.tool}的接口，给空结果和超时写测试。`}`,
      `验收时采用${shortName(cfg,'policy')}，记录脱敏后的运行指标。${p.check}`
    ];
  }

  // The local planner can only return catalog IDs. Neither URLs nor generated reports contain visitor text.
  const starter = {
    private:'数据不能出内网，保留来源与只读查询',
    local:'本机离线运行，只用本次输入',
    lean:'预算有限，先做轻量版',
    parallel:'多角色并行处理，人工复核后交付'
  };
  const examples = [
    '用箱号精确查仓库出库记录，只读接入',
    '会议纪要不能出内网，要能核对原话',
    '让两个 Agent 并行开发，合并前人工复核',
    '离线汇总睡眠，数据只用一次'
  ];
  const byProject = [
    /物流|仓库|仓储|入库|出库|货架|追踪货|车厢|货位|箱号|货箱|linkflow|warehouse|logistics/,
    /小聆|会议|纪要|转写|开会|评审会|原话|meeting|transcript/,
    /开发|代码|工作区|合并|任务分工|盘点|coding|code review|pull request/,
    /睡眠|运动|手环|健康|起床|睡前|煤球|mochi|sleep|wearable/
  ];
  const patterns = [
    ['model', {qwen:/通义|千问|qwen/,llama:/llama/,mistral:/mistral/,claude:/claude/,gpt:/\bgpt/,kimi:/kimi/,deepseek:/deepseek|深度求索/,gemini:/gemini/,doubao:/豆包|doubao/,glm:/智谱|\bglm/,minimax:/minimax/}],
    ['engine',{graph:/langgraph|条件分支|补查|条件回路/,dify:/dify|可视化编排|低代码/,sdk:/agents?\s*sdk/,crew:/crewai|并行|多角色|多智能体|parallel|multi.?agent|多个\s*agent/,chain:/langchain/,coze:/coze|扣子/,n8n:/n8n/,adk:/\badk\b/,index:/llamaindex/}],
    ['search',{none:/不(需要|用|做|要)?(检索|知识库)|只用本次输入|仅本次输入/,qdrant:/qdrant/,pg:/postgres|pgvector/,milvus:/milvus/,sql:/精确|准确匹配|箱号|sql/,hybrid:/语义|混合检索|知识库|向量|bm25|\brag\b|hybrid/}],
    ['tools',{none:/不(?:调用|用|要|连|接|接入|使用)(?:外部)?工具|不用\s*mcp|no tools/,confirm:/确认后写|人工确认|人工授权/,mcp:/只读|mcp|read.only/,direct:/函数调用|function call/}],
    ['memory',{short:/不保留|不记忆|不保存|仅本次|本次任务|用一次|不留存/,db:/断点|检查点|持久化|中断恢复/,redis:/redis|短期会话/,opt:/偏好/}],
    ['trace',{local:/本地指标|不上传日志/,otel:/opentelemetry|otel/,fuse:/langfuse/,smith:/langsmith/}],
    ['policy',{human:/人[工为]复核|人工审核|人工验收|人工把关|human review/,private:/隐私|脱敏/,rules:/规则校验|数值校验/,cite:/原话|来源|引用|证据|出处|citations?/}],
    ['host',{k8s:/集群|高并发|k8s|kubernetes/,docker:/docker|单机|容器/}]
  ];
  function proposals(text){
    const q=text.trim().normalize('NFKC').toLowerCase();
    const match=byProject.findIndex(re=>re.test(q));
    const i=match<0 ? current : match;
    const cfg={...(match<0 || i===current ? selections[i] : defaults(presets[i]))};
    const reasons=[];
    const offline=/离线|本机|单机本地|不联网|断网|本地运行|本地部署|offline|on.device/.test(q);
    const internal=offline || /内网|私有|本地模型|本地化|不.{0,4}出(网|公司|域|企业|本地|院|境)|不.{0,3}(外发|外传|云端|上云)|自托管|vpc|on.prem|private network|stay local/.test(q);
    const lean=/轻量|低成本|便宜|预算有限|省钱|low.cost|low budget/.test(q);
    if(lean){
      Object.assign(cfg,{host:'docker',model:'qwen',memory:'short',trace:'local',engine:'chain'});
      reasons.push('先用单机验证，保留短期状态。自托管仍需核算硬件成本。');
    }
    let hits=0;
    const explicit={};
    for(const [key,options] of patterns){
      const id=Object.keys(options).find(id=>options[id].test(q));
      if(!id)continue;
      hits++;
      explicit[key]=id;
      cfg[key]=id;
    }
    if(internal){
      if(explicit.model&&isCloudModel(explicit.model)) reasons.push('指定的云模型需要外发输入，优先满足数据留在受控环境的要求。');
      if(explicit.trace&&explicit.trace!=='local') reasons.push('暂用本地指标，待核实追踪服务的部署位置后再启用。');
      if(!explicit.model||isCloudModel(cfg.model))cfg.model='qwen';
      if(!explicit.engine||['coze','sdk'].includes(cfg.engine))cfg.engine='graph';
      Object.assign(cfg,{host:offline?'local':'vpc',trace:'local',memory:explicit.memory||'short'});
      if(offline&&!explicit.tools)cfg.tools='none';
      reasons.push(offline?'按本机离线规划，预装权重和依赖。启用前逐项检查网络权限。':'按内网部署规划。模型与指标可留在内网，工具、向量服务仍须另行验证。');
    }
    if(match<0 && !hits && !internal && !lean)return null;
    reasons.push(match<0?'沿用当前场景，对照检测到的约束调整。':`识别到「${presets[i].title}」场景。未提及的选项沿用${i===current?'当前选择':'该场景预设'}。`);
    return {i,cfg,reasons};
  }
  function workOpen(title,html,actions){
    find('#nl-work-title').textContent=title;
    content.innerHTML=html;
    workActions.innerHTML=actions;
    if(dialog.open)dialog.close();
    if(!work.open)work.showModal();
    content.scrollTop=0;
  }
  const bullets = (name,lines)=>`<h4>${name}</h4><ul>${lines.map(s=>`<li>${s}</li>`).join('')}</ul>`;
  function plan(input){
    const field=find('#nl-request');
    field.value=typeof input==='string'?input.slice(0,500):'';
    if(location.pathname!=='/lab' && location.protocol!=='file:'){
      history.replaceState({top:scrollY},'');
      history.pushState(null,'',configURL());
    }
    if(document.body.dataset.scene!=='lab')root.scrollIntoView({behavior:'instant',block:'start'});
    pending=proposals(field.value);
    if(!pending){
      workOpen('从一个需求开始',
        '<p>可以描述项目、技术偏好或数据范围。以下示例只用于本地匹配，设置要等你确认后才会改变。</p><div class="nl-samples">'+examples.map((s,i)=>`<button type="button" data-example="${i}">${icon(presets[i].icon)}${s}${icon('send')}</button>`).join('')+'</div>',
        action('edit','自己写需求','undo'));
      return false;
    }
    const {i,cfg,reasons}=pending, p=presets[i], old=selections[current];
    const changed=fields.filter(k=>cfg[k]!==old[k]);
    const comparison=`<table class="nl-table"><caption>${presets[current].title} → ${p.title}　${changed.length} 项变化</caption><thead><tr><th>技术选型</th><th>当前</th><th>建议</th></tr></thead><tbody>`+
      fields.map(k=>`<tr><th scope="row">${catalog[k].title}</th><td>${shortName(old,k)}</td><td>${cfg[k]===old[k]?'保持不变':`<b>${shortName(cfg,k)}</b>`}</td></tr>`).join('')+'</tbody></table>';
    workOpen('选型预览 · '+p.title,
      `<p>${reasons.join('')}</p>`+comparison+
      bullets('预计数据流向',dataPath(cfg,p))+bullets('需要核实的风险',boundaries(cfg,p))+bullets('实施任务',tasks(cfg,p))+
      '<p>这是本地规则生成的设计建议。套用只会修改本页选项。</p>',
      action('edit','修改需求','undo')+action('apply',changed.length||current!==i?'确认套用':'保留当前配置','check'));
    return true;
  }
  function applyPlan(){
    if(!pending)return;
    const {i,cfg}=pending;
    if(i!==current || fields.some(k=>get(k)!==cfg[k])){
      previous={i:current,target:i,before:{...selections[i]}};
      selections[i]={...cfg};
      current=i;
    }
    work.close();
    remember();
    render();
    find('#nl-request').value='';
    const target=find('[data-nl-action=undo]');
    if(!target.hidden)target.focus({preventScroll:true});
    find('.nl-board').scrollIntoView({behavior:'instant',block:'nearest'});
    announce('已应用所选配置');
  }
  function undoPlan(){
    if(!previous)return;
    selections[previous.target]=previous.before;
    current=previous.i;
    previous=null;
    remember();
    render();
    find(`[data-nl-project="${current}"]`).focus({preventScroll:true});
    announce('已撤销选型');
  }

  // Public, deterministic fixtures. The two controls change the input or remove evidence.
  // Each run executes the four callbacks locally. Model/framework choices are design-only.
  const trials={
    linkflow:{
      prompt:'卸货后，BX-0084 的原货位还能查到吗？',
      source:'/cases/linkflow/?view=vehicles',method:'lookupShipment',
      controls:[['待查货箱','BX-0084','BX-9999'],['交接记录','完整记录','缺月台扫码','缺签收回单']],
      execute(a,b,step){
        const box=a?'BX-9999':'BX-0084';
        const events=step('选取资料',()=>[
          ['BX-0084','出库单 04','从货架离开'],
          ['BX-0084','月台扫码 05','TRK-03 · 原货位 C5'],
          ['BX-0084','余杭回单 06','本站实收 10 箱，车内剩余 0 箱'],
          ['RC-701','入库单 07','货位 R-4-03']
        ].filter((_,i)=>!b||i!==b),rows=>`${box} · 可查 ${rows.length} 条记录`);
        const hits=step('按箱号检索',()=>events.filter(row=>row[0]===box),rows=>`箱号完全匹配 ${rows.length} 条`);
        const chain=step('交接核对',()=>hits.map(([,id,desc])=>id+' · '+desc),rows=>rows.join(' / ')||'当前样本未命中箱号');
        return step('时序校验',()=>{
          if(!chain.length)return [false,'没有匹配的单据，不能报告位置。'];
          if(b===1)return [false,'缺少月台扫码，装车位置待核。回单只能证明已签收，无法补齐交接过程。'];
          if(b===2)return [false,'最后可核实的位置为 TRK-03 的 C5。未找到签收凭据。'];
          return [true,'已签收。车上剩余 0 箱，历史回单仍可查到原货位 C5。'];
        },result=>result[1]);
      }
    },
    meeting:{
      prompt:'会后稿把 15 分钟的关单规则写对了吗？',
      source:'/cases/meeting/?view=review',method:'readTranscript',
      controls:[['修订稿适用范围','仅本次秒杀','所有订单'],['会议材料','包含确认原话','删去确认原话']],
      execute(a,b,step){
        const draft=step('读取修订稿',()=>({scope:a?'所有订单':'仅本次秒杀',limit:15}),r=>`修订稿 §3.2 · ${r.scope}，${r.limit} 分钟关单`);
        const notes=step('检索发言',()=>[
          {time:'24:58',type:'提问',text:'秒杀订单改成 15 分钟，普通订单保持 30 分钟？'},
          {time:'25:14',type:'确认',text:'对，只在这次秒杀活动里试。',scope:'仅本次秒杀',limit:15},
          {time:'25:31',type:'追问',text:'如果钱已经扣了，回调还没到呢？'}
        ].filter(r=>!b||r.type!=='确认').filter(r=>/秒杀|分钟/.test(r.text)),rows=>rows.map(r=>`${r.time} ${r.type} · ${r.text}`).join(' / '));
        const decision=step('定位确认句',()=>notes.find(r=>r.type==='确认'),r=>r?`${r.time} · ${r.scope}，${r.limit} 分钟`:'只检索到提问，不能代替决议');
        return step('比对范围',()=>{
          if(!decision)return [false,'缺少确认发言，先找回原话再给出结论。'];
          if(decision.scope!==draft.scope)return [false,`范围扩大。${decision.time} 仅确认本次秒杀。按新稿，普通订单也会在第 15 分钟被关闭。`];
          return [decision.limit===draft.limit,'范围与时限一致。普通订单仍按 30 分钟处理。'];
        },result=>result[1]);
      }
    },
    coding:{
      prompt:'门店实扫 10 件，主管端能否核对同一张盘点单？',
      source:'/cases/coding/#title-1',method:'readReviewTask',
      controls:[['复核端字段','quantity','count'],['复核任务','同一单号','单号不同','尚未执行']],
      execute(a,b,step){
        const task=step('读取约定',()=>({id:'INV-08',book:12,key:'quantity'}),t=>`${t.id} · 账面 ${t.book} 件，扫码字段 ${t.key}`);
        const scan=step('读取扫码记录',()=>({id:task.id,quantity:10}),s=>`${s.id} · quantity = ${s.quantity}`);
        const review=step('查询复核任务',()=>[
          {id:'INV-08',key:a?'count':'quantity',done:b!==2},
          {id:'INV-09',key:a?'count':'quantity',done:true}
        ].find(row=>row.id===(b===1?'INV-09':task.id)),r=>`${r.id} · 读取 ${r.key} · ${r.done?'已执行':'未执行'}`);
        return step('核对接口',()=>{
          if(!review.done)return [false,'用例未执行，补齐验收记录后再评审。'];
          if(review.id!==scan.id)return [false,'两个页面的盘点单号不同，不能比对数量。'];
          if(review.key!==task.key)return [false,'字段冲突。扫码提交 quantity，复核读取 count，合并前应统一约定。'];
          return [true,`单号与字段一致，主管应看到少 ${task.book-scan[review.key]} 件。合并仍需人工确认。`];
        },result=>result[1]);
      }
    },
    mochi:{
      prompt:'两晚手环没有数据，周报应该怎样计算？',
      source:'/cases/mochi/?view=sleep',method:'readWeek',
      controls:[['夜间记录','七晚齐全','缺两晚','全部缺测'],['统计方式','仅计有效样本','缺测按零计算']],
      execute(a,b,step){
        const week=step('读取样本',()=>[420,390,450,417,445,469,475].map((v,i)=>a===2||a===1&&[2,4].includes(i)?null:v),
          rows=>`卧床时长（分钟） · ${rows.map(n=>n??'缺测').join(' / ')}`);
        const valid=step('筛选记录',()=>week.filter(Number.isFinite),r=>`可用 ${r.length} 晚，缺测 ${week.length-r.length} 晚`);
        const mean=step('汇总时长',()=>valid.length?Math.round(valid.reduce((sum,x)=>sum+x,0)/(b?week.length:valid.length)):null,
          n=>n===null?'无样本，停止计算':`按所选口径平均 ${n} 分钟`);
        return step('分母校验',()=>{
          if(mean===null)return [false,'本周没有有效记录，不能生成平均时长。'];
          if(b&&valid.length<week.length)return [false,'分母包含缺测夜晚，平均值偏低。请改用有效样本重试。'];
          return [true,`${valid.length} 晚平均卧床 ${Math.floor(mean/60)} 小时 ${mean%60} 分钟。卧床时间不能直接代表睡眠质量。`];
        },result=>result[1]);
      }
    }
  };
  function elapsed(ms){
    return ms<0.1?'不足 0.1 ms':ms.toFixed(1)+' ms';
  }
  let completedRun;
  function demo(){
    const p=presets[current], trial=trials[p.id];
    lastRun=null;
    const inputs=trial.controls.map(([label,...choices],i)=>`<label>${label}<span class="nl-input"><select data-sample="${i}">`+
      choices.map((text,j)=>`<option value="${j}">${text}</option>`).join('')+`</select>${icon('down')}</span></label>`).join('');
    workOpen('试跑示例 · '+p.title,
      `<h4 class="nl-scenario">${trial.prompt}</h4><p>浏览器用演示数据执行检索和校验，工具由本地函数模拟。不会调用所选模型、框架或真实业务系统。</p>
       <div class="nl-sample-fields">${inputs}</div>
       <div class="nl-run-note"><span>${icon('source')} ${p.name}</span><a href="${trial.source}" target="_blank" rel="noopener noreferrer">查看关联案例 ${icon('out')}</a></div>
       <div class="nl-trace" aria-live="polite"></div>`,
      action('save-run','导出执行报告','save')+action('execute','运行样例','launch'));
    sampleChanged();
  }
  function sampleChanged(){
    lastRun=null;
    find('[data-nl-action="save-run"]').disabled=true;
    find('.nl-trace').innerHTML='<p>运行后可查看检索依据、工具返回值和实测耗时。换一项条件再试，比较校验结果。</p>';
  }
  function run(){
    const p=presets[current], trial=trials[p.id];
    const indices=many('[data-sample]').map(select=>Number(select.value));
    const input=trial.controls.map(([label,...choices],i)=>`${label} · ${choices[indices[i]]}`).join(' / ');
    const trace=[];
    const tool=get('tools')==='none'?'仅核对输入数据，无工具调用':`${shortName(selections[current],'tools')} · 本地模拟 ${trial.method}()`;
    function step(label,task,describe){
      const at=performance.now();
      const result=task();
      const timing=elapsed(performance.now()-at);
      trace.push({label,timing,text:describe(result)});
      return result;
    }
    const start=performance.now();
    const [ok,conclusion]=trial.execute(...indices,step);
    const total=elapsed(performance.now()-start);
    const result=ok?'通过校验':'待复核';
    const output=find('.nl-trace');
    output.innerHTML=`<div class="nl-conclusion" data-ok="${ok}"><strong>${icon(ok?'check':'result')}${result}</strong><span>${conclusion}</span></div>
      <div class="nl-runtime"><span>${tool}</span><span>本地耗时 ${total}</span></div>
      <ol>${trace.map((row,n)=>`<li><div><b>${row.label}</b><small>${row.timing}</small></div><span>${row.text}</span></li>`).join('')}</ol>`;
    workActions.querySelector('[data-nl-action="save-run"]').disabled=false;
    find('[data-nl-action="execute"]').innerHTML=icon('launch')+'重新运行';
    lastRun=`# ${p.title} · 执行报告\n\n${new Date().toISOString()}\n\n`+
      `本地演示数据与规则，未连接外部工具、模型和业务系统。耗时只反映当前浏览器内的计算。\n\n${input}\n\n${tool}\n\n`+
      `## ${result} · 总耗时 ${total}\n\n${conclusion}\n\n`+
      trace.map((r,i)=>`${i+1}. ${r.label}（${r.timing}）　${r.text}`).join('\n\n')+
      `\n\n[查看关联案例](https://nieshengkang.cn${trial.source})\n\n---\n\n`+markdown();
    completedRun={key:configURL(),body:lastRun};
    document.dispatchEvent(new CustomEvent('nie:lab-done',{detail:{project:p.id}}));
  }
  function linked(){
    if(location.pathname!=='/lab')return;
    const query=new URLSearchParams(location.search), preset=query.get('preset');
    if(Object.hasOwn(starter,preset))plan(starter[preset]);
    else if(query.get('demo')==='1')demo();
  }
  find('.nl-advisor').addEventListener('submit',e=>{
    e.preventDefault();
    plan(find('#nl-request').value);
  });
  work.addEventListener('click',e=>{
    if(e.target!==work)return;
    const r=work.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)work.close();
  });
  work.addEventListener('close',()=>{
    if(work.open)return;
    pending=null;
    lastRun=null;
    if(location.pathname==='/lab'&&/[?&](preset|demo)=/.test(location.search))remember();
  });

  root.addEventListener('change', e => {
    if(e.target.hasAttribute('data-sample'))return sampleChanged();
    const key = e.target.dataset.nlField;
    if (!fields.includes(key) || !Object.hasOwn(catalog[key].options,e.target.value)) return;
    previous=null;
    selections[current][key] = e.target.value;
    remember();
    render(key);
  });

  root.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || !root.contains(btn)) return;
    const {nlProject, nlAction, nlNode} = btn.dataset;
    if (nlProject !== undefined) {
      if(current!==Number(nlProject))previous=null;
      current = Number(nlProject);
      remember();
      render();
    } else if (nlNode !== undefined) {
      many('[data-nl-node]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      explain(presets[current].nodes[nlNode], steps()[nlNode]);
    } else if (nlAction === 'reset') {
      previous=null;
      selections[current] = defaults(presets[current]);
      remember();
      render();
      announce('已恢复当前预设');
    } else if (nlAction === 'view') showReport();
    else if (nlAction === 'close') dialog.close();
    else if (nlAction === 'copy') copyReport();
    else if (nlAction === 'save') download();
    else if (nlAction === 'demo') demo();
    else if (nlAction === 'leave') work.close();
    else if (nlAction === 'apply') applyPlan();
    else if (nlAction === 'undo') undoPlan();
    else if (nlAction === 'edit') {
      work.close();
      find('#nl-request').focus();
    }
    else if (nlAction === 'execute') run();
    else if (nlAction === 'save-run' && lastRun) download(lastRun,'run');
    else if (btn.dataset.example!==undefined) plan(examples[Number(btn.dataset.example)]);
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  });
  render();
  window.NieLab=Object.freeze({
    plan,
    exportReport(type){
      if(type==='run'){
        if(completedRun?.key===configURL())download(completedRun.body,'run');
        else demo();
      }else showReport();
    },
    state:()=>({project:presets[current].id,...selections[current]})
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',linked,{once:true});
  else queueMicrotask(linked);
})();
