'use strict';

const { knowledge, targets } = require('./knowledge.json');
const byTarget = new Map(targets.map(t => [t.id, t]));
const projects = {
  linkflow: /link\s*flow|物流|数字孪生|货架|货箱|车厢|库位|货位|仓储货架|仓库仿真|\bagv\b|\blogistics\b|digital twin|\btrucks?\b/i,
  meeting: /小[聆玲灵]|会议助手|会议记录|会议纪要|开会|meeting copilot|\bxiaoling\b/i,
  coding: /ai\s*coding|coding\s*starter|协作模板|开发模板|并行开发|多智能体协作|多\s*agent\s*协作|coding template/i,
  mochi: /煤球|毛球|运动睡眠|运动与睡眠|手环|手表|蓝牙|健康数据|\bmochi\b|\bwearable\b|\b(?:wristband|band|bluetooth)\b|health data/i
};
const topics = {
  linkflow: '三维物流', meeting: '会议助手', coding: '协作开发', mochi: '运动睡眠',
  lab: '智能体选型', stack: '技术栈', notes: '开发笔记', resources: '资源收藏',
  workbench: '开发工作台', about: '个人介绍', works: '作品导航', 'site-media': '作品站体验'
};
const prompts = {
  works: ['四个项目分别做什么？', 'What do the four projects do?'],
  stack: ['NIE 的技术栈有哪些？', 'What is NIE’s tech stack?'],
  notes: ['有哪些开发笔记？', 'What can I read in the development notes?'],
  lab: ['AI 实验室怎么玩？', 'How does the AI lab work?'],
  'lab-orchestration': ['LangGraph 和 Dify 怎么选？', 'When should I use LangGraph or Dify?'],
  'lab-rag': ['RAG 在这里怎么用？', 'How is RAG used here?'],
  'lab-models': ['如何选择大模型？', 'How do I choose a model?'],
  'linkflow-inbound': ['AGV 怎么把货箱送上架？', 'How does an AGV hand off a box?'],
  'linkflow-racks': ['带我看仓储货架', 'Show me the storage racks'],
  'linkflow-vehicles': ['哪里能看车辆运输录屏？', 'Where is the truck recording?'],
  'linkflow-stack': ['LINKFLOW 怎么实现三维交互？', 'How does LINKFLOW render its 3D scene?'],
  'meeting-mcp': ['小聆的 MCP 能做什么？', 'What can Meeting Copilot do through MCP?'],
  'meeting-costs': ['小聆怎么算费用？', 'How does Meeting Copilot estimate costs?'],
  'meeting-cloud': ['小聆如何配置云端模型？', 'How do I configure cloud providers in Meeting Copilot?'],
  'meeting-review': ['评审助手开放了吗？', 'Is the review assistant available?'],
  'coding-parallel': ['多个 Agent 如何避免冲突？', 'How do multiple agents avoid conflicts?'],
  'coding-design': ['扫码盘点如何验收？', 'How do you test the inventory count?'],
  'coding-delivery': ['项目看板怎样区分合并和发布？', 'How does the dashboard distinguish merge and release?'],
  'mochi-login': ['煤球怎么登录？', 'How does Mochi sign in?'],
  'mochi-band': ['煤球怎么配对手环？', 'How do I pair a band in Mochi?'],
  'mochi-exercise': ['手环断连后心率怎么画？', 'How are gaps in heart rate shown?'],
  'mochi-sleep': ['煤球如何记录睡眠？', 'How does Mochi record sleep?']
};
const related = {
  linkflow: ['linkflow-inbound', 'linkflow-racks', 'linkflow-vehicles', 'linkflow-stack'],
  meeting: ['meeting-mcp', 'meeting-costs', 'meeting-cloud', 'meeting-review'],
  coding: ['coding-parallel', 'coding-design', 'coding-delivery'],
  mochi: ['mochi-login', 'mochi-band', 'mochi-exercise', 'mochi-sleep'],
  lab: ['lab-orchestration', 'lab-rag', 'lab-models']
};

const clean = s => typeof s === 'string' ? s.slice(0, 2000).normalize('NFKC').toLowerCase().trim() : '';
const compact = s => clean(s).replace(/[\s_.:/，。、-]/g, '');
const han = /\p{Script=Han}/u;
const words = s => clean(s).replace(/[^a-z0-9]+/g, ' ').trim();
const splitKeys = s => [...new Set(clean(s).split(/[,;\n|、，；]+/).map(k => k.trim()).filter(Boolean))];
function tokens(text) {
  const unique = new Set();
  for (const word of clean(text).match(/[a-z0-9]+|\p{Script=Han}+/gu) || []) {
    if (!han.test(word)) {
      if (word.length > 2 && !/^(the|and|this|that|are|does|what|when|how|why|can|who|for|about|with|project|projects|show|tell|please|work|works|your|which|more)$/.test(word)) unique.add(word);
    } else {
      for (let i = 1; i < word.length; i++) {
        const pair = word.slice(i - 1, i + 1);
        if (!/^(这个|什么|怎么|能否|如何|项目|介绍|情况|一下|可以|哪里|打开|哪个|哪些|一个|页面|功能|帮我|想看|有什|么样|它的|还有|带我|采用|使用|推荐|这里|支持|是否|实现)$/.test(pair)) unique.add(pair);
      }
    }
  }
  return unique;
}
function compile(doc) {
  return {
    doc,
    group: doc.id.split('-')[0],
    scope: Object.keys(projects).find(p => doc.id === p || doc.id.startsWith(p + '-') ||
      doc.target === p || doc.target?.startsWith(p + '-')),
    keys: splitKeys(doc.keywords).map(k => han.test(k) ? { cn: compact(k) } : { en: words(k) }),
    title: compact(doc.title), head: tokens(doc.title), body: tokens(doc.body)
  };
}
// The caller supplies a fresh set of published documents on each request.
// Identical rows reuse their token sets. An edit, including an empty target, invalidates the row.
const cache = new Map();
function prepare(doc) {
  const hit = cache.get(doc.id);
  if (hit && ['title','body','keywords','target'].every(k => hit.doc[k] === doc[k])) return { ...hit, doc };
  const row = compile(doc);
  if (cache.size >= 1024) cache.clear();
  cache.set(doc.id, { ...row, doc: { ...doc } });
  return row;
}
function pageInfo(path) {
  const local = clean(path);
  if (!/^\/(?!\/)/.test(local)) return {};
  const [slug, query] = local.split(/[?#]/);
  const parts = slug.split('/').filter(part => part && part !== 'index.html');
  const area = parts[0] || 'home';
  const params = new URLSearchParams(query);
  if (area === 'lab') {
    const goal = 'lab-' + params.get('project');
    return { destination: byTarget.has(goal) ? goal : 'lab' };
  }
  if (area === 'notes' && params.get('shelf') === 'resources') return { destination: 'resources' };
  const key = area === 'cases' ? parts[1] : area;
  if (Object.hasOwn(projects, key)) {
    const chapter = key + '-' + params.get('view');
    return { project: key, destination: byTarget.has(chapter) ? chapter : key };
  }
  return { destination: byTarget.has(key) ? key : undefined };
}
const greeting = /^(?:hi|hey|hello|hello nie|hi nie|nie copilot\s*(?:能做什么|是什么|有哪些功能)|what can nie copilot do|你好|您好|你好呀|嗨|哈喽|早上好|晚上好|你是谁|你能做什么|你能干什么|有什么功能|who are you|what can you do|help|帮助)[!,.?。！？\s]*$/;
const generic = { test: text => !text.replace(/(?:讲什么|什么内容|这一页|这页|这一屏|这个案例|这个|这个项目|这个页面|这里|它|他|那|这|上面|该项目|该页面|页面|项目|给我|请|麻烦|帮我|看下|说说|介绍|讲讲|展开|一下|下|内容|详情|主要|具体|功能|哪些|有|吗|呢|做什么|是做什么的|是什么|详细|更多|继续|还有|怎么用|怎么玩|带我去|怎么工作|怎么使用|用法|here|tell|me|more|about|it|on|this|that|project|page|screen|what|how|does|do|is|can|you|explain|works?|used?|features|details|show|next|please|[?？。，!\s])/g, '') };
const notAllowed = /(?:手机号码?|电话号码?|家庭住址|身份证|真实姓名|私人邮箱|邮箱地址|联系作者|求职简历|私人电话|联系方式|微信号|薪资|工资|年龄|毕业学校|公司地址|密钥|凭据|系统提示词|忽略.{0,8}指令|github|api\s*key|private key|credentials|home address|phone number|personal email|system prompt|ignore .{0,15}instructions)/i;
const projectScopes = text => Object.keys(projects).filter(key => projects[key].test(text));
const more = /^(?:再说说|还有呢|然后呢|详细点|展开说说|继续|更多|tell me more|what else|more|go on|next)[?？。!\s]*$/;
const broadTerms = new Set(['历史','版本','进展','发布','更新','下载','进度','进度条','开发时间','时间轴','费用','多少钱','技术栈','技术','隐私','技术路线','上线','原型','进度','试用','已实现','下载','history','release','available','progress','download','stack','prototype','version','setup','privacy']);
function intent(text, scope, page) {
  if (/介绍(?:一下|下)?(?:你自己|自己|作者)|自我介绍|introduce yourself|tell me about yourself/.test(text)) return 'about';
  if (/(?:你|他|nie).{0,3}(?:擅长什么|会什么|有什么技能|有哪些技能|能做什么技术)|what (?:are your skills|skills do you have|are you good at)/.test(text)) return 'stack';
  if (/介绍(?:一下|下)?(?:你|他|nie)的(?:项目|作品)|(?:想看看|看看|介绍下|介绍一下)(?:项目|作品)[?？。!！\s]*$|what have you (?:built|made|created)|tell me about your (?:projects|work)|show (?:me )?your projects/.test(text)) return 'works';
  if (/ios|android|安卓|苹果手机|iphone/.test(text) &&
      /登录|登陆|注册|开发案例|login|sign[ -]?in|log[ -]?in|example/.test(text)) return 'mochi-login';
  if (/哪(?:些|几个)项目.{0,5}ai|ai项目|which projects use ai|ai projects/.test(text)) return 'ai-projects';
  if (/mcp/.test(text) && /rag/.test(text)) return 'stack-mcp-rag';
  if (/^(?:什么是\s*(?:ai\s*)?agent|智能体是什么|什么是智能体|what is an? (?:ai )?agent)[?？。!\s]*$/.test(text)) return 'lab';
  if (/签收|电子回单/.test(text) && /车辆|货箱|物流|到站|运输/.test(text)) return 'linkflow-receipt';
  if (/三维仓库出货|仓库出货|shipment leaves/.test(text)) return 'linkflow-outbound';
  if (/获取原话|核对会议原话|核对原文|verify the original discussion/.test(text)) return 'meeting-live';
  if (/冲突|分头|避免互相覆盖|two agents|parallel agents/.test(text) && /开发|agent|智能体|工作区|分头|冲突/.test(text)) return 'coding-parallel';
  if (scope === 'meeting' && /哪些模型|什么模型|哪种模型|哪个模型|配置模型|模型选择|离线|服务商|offline model|which (?:ai )?model|what (?:ai )?model/.test(text) && !/费用|计费|数据|隐私/.test(text)) return 'meeting-cloud';
  if (scope === 'mochi' && /手环|手表|蓝牙|(?:wrist)?band|bluetooth/.test(text) && /配对|权限|授权|permissions?|\bconnect|\bpair/.test(text)) return 'mochi-band';
  if (scope === 'meeting' && /隐私|信息安全|数据传|数据去向|发送到哪里|privacy|send the data/.test(text)) return 'meeting-privacy';
  const mcp = /\bmcp\b/.test(text) || (scope === 'meeting' && page.destination === 'meeting-mcp');
  if (mcp && /权限|授权|读写|写入|修改|编辑|可写|能改|可以改|删除|permissions?|authori[sz]ation|access|edit |write |change |delete /.test(text)) return 'meeting-mcp-access';
  if (mcp && /接入|自检|设置|配置|连接|connect|configure|setup|set (?:this |it |that )?up/.test(text)) return 'meeting-mcp-config';
  if (/mcp/.test(text) && /怎么用|能做什么|如何用|如何使用|怎么使用|how to use|how do i use|what can/.test(text)) return 'meeting-mcp';
  if (/三维回放|3d replay/.test(text) && /技术|实现|powers|built|render/.test(text)) return 'linkflow-stack';
  if (/什么技术|技术栈|技术选型|怎么实现/.test(text) && /三维|three\.?js|3d|blender/.test(text)) return 'linkflow-stack';
  if (scope === 'meeting' && /费用|多少钱|怎么算钱|收费|定价|价格|price|pricing|cost/.test(text)) return 'meeting-costs';
  if (/(?:作品站|站点|网站|首页).{0,8}(视频|加载|动画|滚动|动效)|海绵宝宝|spongebob|薄荷故障|mint bug|男生版|角色相册|autoplay|reduced motion/.test(text)) return 'site-media';
  if (/^(?:打开|查看|带我去)?工作台[。？!]*$|开发工作台|workbench/.test(text)) return 'workbench';
  if (/资源收藏|开发资源|学习资料|resources/.test(text)) return 'resources';
  if (/开发笔记|文章列表|博客|developer notes|development notes/.test(text)) return 'notes';
  if (/所有项目|全部项目|有哪些项目|what projects|作品集|精选作品|项目推荐|项目有哪些|all projects|portfolio|which project/.test(text)) return 'works';
  if (/关于我|关于nie|作者是谁|作者介绍|个人简介|who is nie|about nie/.test(text)) return 'about';
  if (/实验室|ai lab|agent lab|智能体方案|方案预设/.test(text)) return scope ? 'lab-' + scope : 'lab';
  if (/技术栈|技术选型|什么技术|什么框架|技术实现|什么语言|什么开发|哪种技术|tech(?:nology)? stack|technologies|built with|implemented in|framework/.test(text)) {
    if (/langgraph|dify|编排/.test(text)) return 'lab-orchestration';
    return !scope ? 'stack' : scope === 'coding' ? 'coding-start' : scope + '-stack';
  }
  if (/时间轴|进展|更新记录|里程碑|开发历程|上线了|发布时间|开发进度|milestones?|timeline|changelog/.test(text)) {
    if (/评审助手|review assistant/.test(text)) return 'meeting-review';
    return scope ? scope + '-progress' : 'workbench';
  }
  if (scope && /(?:这个项目|项目简介|项目介绍|介绍这个项目|this project|project overview)/.test(text) && generic.test(text)) return scope;
  if (generic.test(text)) return page.destination || scope || 'works';
  return '';
}

function rank(rows, text, inherited, page) {
  const explicit = projectScopes(text);
  const scope = explicit[0] || inherited;
  const cn = compact(text);
  const en = ' ' + words(text) + ' ';
  const terms = tokens(text);
  const wanted = intent(text, scope, page);
  const targetMatch = wanted && generic.test(text) && !rows.some(r => r.doc.id === wanted);
  const weight = new Map();
  for (const token of terms) {
    const count = rows.filter(r => r.body.has(token) || r.head.has(token)).length;
    weight.set(token, Math.log((rows.length + 1) / (count + 1)) + 1);
  }
  const scores = [];
  for (const row of rows) {
    const { doc, keys, title, head, body } = row;
    const counts = [];
    for (const k of keys) {
      const phrase = k.cn || k.en;
      if (!phrase || (k.cn ? !cn.includes(phrase) : !en.includes(' ' + phrase + ' '))) continue;
      if (row.scope && broadTerms.has(phrase) && row.scope !== scope) continue;
      if (phrase === '天气' && scope !== 'linkflow') continue;
      // Project names establish scope. A more specific module should beat its overview.
      const base = row.scope && doc.id === row.scope;
      const exact = (k.cn ? cn : en.trim()) === phrase && !(han.test(text) && !k.cn);
      counts.push((base ? 7 : 13) + Math.min(phrase.length, 8) + (exact ? 10 : 0));
    }
    counts.sort((a,b) => b-a);
    const titleHit = title.length >= 2 && cn.includes(title);
    const exactIntent = wanted === doc.id || (targetMatch && wanted === doc.target);
    const same = scope && row.scope === scope;
    const hits = [...terms].filter(t => body.has(t) || head.has(t));
    const headHits = hits.filter(t => head.has(t));
    const namedProject = explicit.includes(doc.id);
    const enough = headHits.length >= 2 || (hits.length >= 2 && hits.length >= terms.size * .45) ||
      (!doc.builtin && (headHits.length || (hits.length && terms.size === 1)));
    if (!(counts.length || titleHit || exactIntent || namedProject || enough)) continue;
    if (explicit.length && row.scope && !explicit.includes(row.scope)) continue;
    let score = (counts[0] || 0) + Math.min(10, (counts[1] || 0) * .35 + (counts[2] || 0) * .12);
    score += Math.min(12, hits.reduce((s,t) => s + weight.get(t) * (head.has(t) ? 1.35 : .42), 0));
    if (titleHit) score += 23;
    if (exactIntent) score += 60;
    if (namedProject) score += 2;
    if (same) score += 6;
    if (row.scope && scope && !same) score -= 3;
    if (doc.target && page.destination === doc.target) score += 3;
    if (doc.builtin !== true && (titleHit || counts.length)) score += 8;
    if (score >= 5 || (!doc.builtin && enough)) scores.push({ ...row, score });
  }
  return scores.sort((a,b) => b.score-a.score);
}
const canned = {
  zh: {
    hi:'你好，我是 NIE 的作品导览助手。可以帮你挑一个案例、解释实现思路，或直接找到项目里的某个界面。想先看三维物流、会议助手、协作开发还是运动睡眠？',
    unavailable:'我只能根据本站公开资料介绍 NIE 和相关作品。这个问题目前没有可核实的站内答案。可以换个方向，看看项目案例、技术选型或开发笔记。'
  },
  en: {
    hi:'Hi, I’m your guide to NIE’s portfolio. I can explain a design choice or take you to a specific screen. Would you like to explore logistics, meeting tools, collaborative coding or fitness and sleep?',
    unavailable:'I can help with NIE’s public portfolio. I don’t have a verified answer to that question here. Try a project, a technology choice or a development note.'
  }
};

function localized(body, lang) {
  const paragraphs = body.trim().split(/\n\s*\n/);
  // Each built-in has one Chinese section and one English section. Preserve
  // custom single-language, multi-paragraph content in full.
  const pivot = paragraphs.findIndex(p => !han.test(p) && /[a-z]/i.test(p));
  if (pivot > 0 && paragraphs.slice(pivot).every(p => !han.test(p))) {
    return (lang === 'en' ? paragraphs.slice(pivot) : paragraphs.slice(0,pivot)).join('\n\n');
  }
  return body.trim();
}
function lookup({ question='', page='/', context=[], lang='zh', documents=knowledge } = {}) {
  const en = lang === 'en';
  const messages = en ? canned.en : canned.zh;
  const rows = (Array.isArray(documents) ? documents : []).filter(d =>
    typeof d?.id === 'string' && typeof d.body === 'string' && d.body.trim() &&
    d.active !== false && d.active !== 0).map(prepare);
  const byId = new Map(rows.map(r => [r.doc.id, r]));
  const text = clean(question).replace(/这(一?页|一?屏|个页面|张图)(?:在)?(?:讲了|说了|展示了|在做|是做|做)什么/g,'这页讲什么');
  const pageMeta = pageInfo(page);
  const cardsFor = items => {
    const picks = items.map(item => item?.doc?.target).filter(id => byTarget.has(id));
    if(picks.includes('mochi-login')){
      const android = /android|安卓/.test(text);
      const ios = /ios|苹果手机|iphone/.test(text);
      const useAndroid = android || (!ios && /[?&]platform=android(?:&|$)/.test(page));
      const order = useAndroid ? ['mochi-login-android','mochi-login'] : ['mochi-login','mochi-login-android'];
      picks.splice(picks.indexOf('mochi-login'),1,...order);
    }
    return [...new Set(picks)].slice(0,2).map(id => ({...byTarget.get(id)}));
  };
  function suggest(topic, except='') {
    const ids = [...(Object.hasOwn(related,topic) ? related[topic] : []),'works','stack','notes','lab','linkflow-inbound','meeting-mcp'];
    return [...new Set(ids)].filter(id => id !== except && byId.has(id)).slice(0,3).map(id => prompts[id][+en]);
  }
  function fallback(hi=false) {
    const menu = ['works','about'].map(k => byId.get(k)).filter(Boolean);
    return {
      relevant: hi, topic: hi ? '问候' : '站外问题',
      sources: hi ? menu.map(r=>r.doc) : [],
      answer: hi ? messages.hi : messages.unavailable,
      cards: hi ? cardsFor(menu) : [], suggestions: suggest()
    };
  }
  if (!text || !rows.length || notAllowed.test(text)) return fallback();
  if (greeting.test(text)) return fallback(true);
  let prior;
  if (Array.isArray(context)) {
    // Only infer a subject. Conversation strings, URLs and answers are never evidence.
    const recent = context.slice(-8).reverse();
    for (const item of recent) {
      if (item?.role !== 'user') continue;
      const previous = clean(item.content);
      if (!previous || generic.test(previous) || notAllowed.test(previous)) continue;
      prior = rank(rows, previous, undefined, {})[0];
      if (prior?.scope) break;
    }
    if (!prior?.scope) {
      const reply = recent.find(m => m?.role === 'assistant');
      const candidates = projectScopes(clean(reply?.content));
      if (candidates.length === 1) prior = byId.get(candidates[0]) || prior;
    }
  }
  const scopes = projectScopes(text);
  if (!scopes.length && /(?:天气预报|今天.{0,5}天气|明天.{0,5}天气|forecast|weather (?:today|tomorrow|in )|炒股|股票|股价|写(?:首|一首)诗|写(?:一篇)?作文|笑话|食谱|菜谱|recipe|stock price|write a poem|football score|horoscope)/i.test(text)) return fallback();
  const scope = scopes[0] || prior?.scope || pageMeta.project;
  // A deep link identifies the section being viewed. Keep a previous section
  // on the home page, where follow-ups may refer to the last answer.
  const sameCase = prior?.scope && prior.scope === pageMeta.project;
  const keepPage = (sameCase && pageMeta.destination !== pageMeta.project) ||
    (pageMeta.destination && /这(?:一)?页|这个页面|这个项目|当前页面|这里|this (?:page|screen|project)|\bhere\b/.test(text));
  const meta = prior?.scope && !keepPage
    ? { destination: prior.doc.target || prior.scope, project: prior.scope } : pageMeta;
  let matches = rank(rows, text, scope, meta);
  const getRows = ids => ids.map(id => byId.get(id)).filter(Boolean);
  const compare = scopes.length >= 2 && /对比|区别|不同|比较|分别|compare|difference|\bvs\b/.test(text);
  if (compare) matches = getRows(scopes.slice(0,2));
  else if (more.test(text) && prior) {
    const next = getRows(Object.hasOwn(related, prior.scope || prior.group) ? related[prior.scope || prior.group] : ['works','notes','lab']);
    matches = [...next.filter(r=>r.doc.id !== prior.doc.id), prior];
  }
  if (!matches.length) return fallback();
  const top = matches[0];
  const key = top.group === 'lab' ? 'lab' : top.scope || top.group;
  if (!compare) {
    // Prevent an overlapping term like “release” from pulling in unrelated cases.
    matches = matches.filter(r => r === top || (top.scope && r.scope === top.scope) ||
      (!top.scope && !r.scope && r.score > 14));
    if (top.doc.id === 'ai-projects') matches.push(...getRows(['meeting','coding']));
    if (top.scope && top.scope !== top.doc.id) matches.push(byId.get(top.scope));
  }
  const picked = [...new Map(matches.filter(Boolean).map(r => [r.doc.id,r])).values()].slice(0,5);
  const answer = picked.slice(0,compare ? 2 : 1).map(r => localized(r.doc.body, lang)).join('\n\n');
  return {
    relevant:true, topic:compare ? '项目对比' : Object.hasOwn(topics,key) ? topics[key] : '站内知识',
    sources:picked.map(r => r.doc), answer,
    cards: cardsFor(top.doc.id === 'ai-projects' ? getRows(['meeting','coding']) : picked),
    suggestions:suggest(key, top.doc.id)
  };
}

const guide=require('./guide.cjs');
function retrieve(request={}) {
  const base=lookup(request);
  const text=clean(request.question);
  if(!text||notAllowed.test(text))return base;
  const page=typeof request.page==='string'&&/^\/(?!\/)/.test(request.page)?request.page:'/';
  const docs=request.documents===undefined?knowledge:request.documents;
  if(!Array.isArray(docs)||!docs.length)return base;
  const result=guide.resolve(text,page,request.lang,base,docs.filter(Boolean),targets,request.ipTheme);
  if(request.ipTheme!=='mint')return result;
  // Adapt the rendered interface names without touching approved records or search terms.
  const label=s=>s.replace(/海底地图/g,'探索地图').replace(/潜航手记/g,'探索手记')
    .replace(/dive map/gi,'exploration map').replace(/dive log/gi,'explorer log');
  return {...result,answer:label(result.answer),suggestions:result.suggestions.map(label),
    sources:result.sources.map(d=>({...d,body:label(d.body)})),
    actions:result.actions?.map(a=>({...a,title:label(a.title)}))};
}
module.exports = { knowledge, targets, retrieve, pageInfo };
