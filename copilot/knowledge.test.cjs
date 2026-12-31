'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { knowledge, targets, retrieve } = require('./knowledge.cjs');

const site = path.resolve(__dirname, '..');
const byId = new Map(targets.map(t => [t.id, t]));
function check(question, expected, options = {}) {
  const r = retrieve({ question, ...options });
  assert.equal(r.relevant, true, question);
  assert.equal(r.sources[0]?.id, expected, question);
  assert.ok(r.sources.length > 0 && r.sources.length <= 5);
  assert.ok(r.cards.length <= 2 && new Set(r.cards.map(c => c.id)).size === r.cards.length);
  assert.ok(r.answer && r.topic && r.topic !== question);
  assert.ok(r.suggestions.every(s => typeof s === 'string' && s.trim()));
  for (const card of r.cards) assert.deepEqual(card, byId.get(card.id));
  return r;
}
function history(question, lang) {
  const response = retrieve({ question, lang });
  return [{ role:'user', content:question }, { role:'assistant', content:response.answer }];
}

test('published entries have unique IDs, paired translations and valid destinations', () => {
  assert.equal(new Set(knowledge.map(d => d.id)).size, knowledge.length);
  assert.equal(byId.size, targets.length);
  for (const d of knowledge) {
    assert.deepEqual(Object.keys(d).sort(), ['active','body','builtin','id','keywords','target','title']);
    assert.equal(d.active, true);
    assert.equal(d.builtin, true);
    assert.ok(d.id && d.title.length <= 90 && d.title.length > 0);
    assert.ok(d.keywords.length <= 300 && d.body.length <= 1800);
    const [zh, en] = d.body.split('\n\n');
    assert.match(zh, /\p{Script=Han}/u);
    assert.match(en, /[a-z]/i);
    assert.doesNotMatch(en, /\p{Script=Han}/u);
    assert.ok(!d.target || byId.has(d.target), d.id);
    assert.doesNotMatch(JSON.stringify(d), /https?:\/\/|github|[A-Z]:\\|[\w.+-]+@[\w.-]+/i);
  }
  for (const t of targets) {
    assert.match(t.href, /^\/(?!\/)/);
    assert.match(t.image, /^\/assets\/(?:[^?#]+\.webp|reef\/[a-z-]+\.svg)$/);
    assert.ok(t.title && t.id);
  }
});

test('cards point to local pictures and existing chapters', {
  skip: !fs.existsSync(path.join(site, 'index.html'))
}, () => {
  const root = fs.readFileSync(path.join(site,'index.html'), 'utf8');
  for (const t of targets) {
    const url = new URL(t.href, 'https://nie.invalid');
    assert.equal(url.origin, 'https://nie.invalid');
    assert.ok(fs.statSync(path.join(site, t.image)).size > 0, t.image);
    if (!url.pathname.startsWith('/cases/')) {
      if (url.pathname !== '/') assert.ok(root.includes('id="' + url.pathname.slice(1) + '"'), t.href);
      continue;
    }
    const html = fs.readFileSync(path.join(site, url.pathname, 'index.html'), 'utf8');
    const view = url.searchParams.get('view');
    if (view) assert.ok(html.includes('data-view="' + view + '"'), t.href);
    if (url.hash) assert.ok(html.includes('id="' + url.hash.slice(1) + '"'), t.href);
  }
});

test('guided navigation, synonyms and English offline answers cover each case', () => {
  for (const [q,id] of [
    ['第一次来，推荐先看哪个项目？','works'], ['介绍一下 NIE 的开发方向','about'],
    ['有哪些值得读的开发笔记？','notes'], ['去看资源收藏','resources'],
    ['带我去工作台','workbench'], ['哪些项目用到了 AI？','ai-projects'],
    ['NIE 常用什么技术做项目？','stack'], ['AI 实验室里可以试什么？','lab'],
    ['LangGraph 和 Dify 怎么选？','lab-orchestration'], ['MCP 与 RAG 有什么区别？','stack-mcp-rag'],
    ['一箱货是怎么入库上架的？','linkflow-inbound'], ['能追踪车辆到站和签收吗？','linkflow-receipt'],
    ['小玲的定价如何？','meeting-costs'], ['小聆怎样核对会议原话？','meeting-live'],
    ['两个 AI 怎么分头做开发？','coding-parallel'], ['如何对照设计稿做验收？','coding-design'],
    ['手环断连还会继续计时吗？','mochi-exercise'], ['煤球怎么登录？','mochi-login']
  ]) {
    const result = check(q,id);
    assert.match(result.answer, /\p{Script=Han}/u);
    assert.ok(result.suggestions.length && result.cards.length);
  }
  for (const [q,id] of [
    ['What projects does NIE have?', 'works'], ['Show me the tracking screen','linkflow-tracking'],
    ['Which AI model does Meeting Copilot use?', 'meeting-cloud'],
    ['How do multiple agents avoid conflicts?', 'coding-parallel'],
    ['What happens if a band disconnects mid-run?', 'mochi-exercise'],
    ['Does the timer keep running if my band disconnects?', 'mochi-exercise'],
    ['How does Mochi record sleep?', 'mochi-sleep'], ['What is an AI agent?', 'lab']
  ]) {
    const result = check(q,id,{lang:'en'});
    assert.doesNotMatch(result.answer + result.suggestions.join(' '), /\p{Script=Han}/u);
  }
});

test('MCP setup follows the previous question on the homepage and after opening the card', () => {
  const page = '/cases/meeting/?view=mcp';
  for (const [lang, intro, followups] of [
    ['zh','小聆的 MCP 能做什么？',['具体怎么接入？','如何配置它？','怎么连接？']],
    ['en','What can Meeting Copilot do through MCP?', ['How can I connect it?', 'How do I set this up?', 'How do I configure it?']]
  ]) {
    const first = check(intro,'meeting-mcp',{ lang });
    assert.equal(first.cards[0].href, page);
    const context = history(intro,lang);
    for (const question of followups) {
      for (const at of [page, '/']) {
        const follow = check(question, 'meeting-mcp-config', { lang, context, page:at });
        assert.equal(follow.cards[0].href, page);
        assert.match(follow.answer, /MCP/);
        assert.match(follow.answer, lang === 'en' ? /connect/i : /测试连接/);
      }
    }
  }
  check('具体怎么接入？','meeting-mcp-config',{ page });
  check('MCP 怎么配置？','meeting-mcp-config');
});

test('MCP permissions stay on the active chapter unless another project is named', () => {
  const page = '/cases/meeting/?view=mcp';
  const context = history('小聆的 MCP 能做什么？');
  for (const question of ['需要哪些权限？','要什么权限？','能读写吗？','可以改我的会议吗？','支持写入吗？','What permissions do I need?', 'Can it edit my meetings?']) {
    for (const opts of [{page}, {context}, {page,context}]) {
      const action = check(question,'meeting-mcp-access',opts);
      assert.equal(action.cards[0].href,page);
      assert.ok(action.sources.every(d => d.id.startsWith('meeting')));
      assert.match(action.answer,/只读/);
    }
  }
  check('配对手环要开放哪些权限？','mochi-band',{page,context});
  check('What permissions does the wristband need?', 'mochi-band', {page,context,lang:'en'});
  check('这个页面讲什么？','mochi-account',{page:'/cases/mochi/?view=account',context});
});

test('current chapter, follow-ups, topic changes and comparisons', () => {
  check('这个页面讲什么？','mochi-midnight',{page:'/cases/mochi/?view=mini-3&platform=mini'});
  check('How does it work?', 'meeting-mcp', { page:'/cases/meeting/?view=mcp',lang:'en' });
  check('这页讲什么？', 'resources', { page:'/notes?shelf=resources' });
  const context = history('小聆是做什么的？');
  check('它的技术栈呢？','meeting-stack',{context});
  check('多少钱啊？','meeting-costs',{context});
  check('煤球怎么配对手环？','mochi-band',{context,page:'/cases/meeting/?view=mcp'});
  const compare = check('小聆和煤球有什么区别？','meeting');
  assert.deepEqual(compare.cards.map(t => t.id), ['meeting','mochi']);
  assert.match(compare.answer,/小聆/);
  assert.match(compare.answer,/煤球/);
});

test('distinguishes preview and published work and explains example charges', () => {
  assert.match(check('小聆的评审助手上线了吗？','meeting-review').answer,/研发预览/);
  assert.match(check('为什么开会 42 分钟会计费 84 分钟？','meeting-dual').answer,/1\.40/);
  assert.match(check('AI 实验室怎么玩？','lab').answer,/不会启动/);
});

test('only supplied published documents are used, even after edits or removal', () => {
  const d = { ...knowledge.find(k => k.id === 'meeting-mcp'), body:'以当前资料为准。', target:'meeting-tools' };
  const opts = {documents:[d]};
  const r = check('小聆的 MCP 能做什么？', d.id, opts);
  assert.deepEqual(r.sources, [d]);
  assert.equal(r.answer, d.body);
  assert.equal(r.cards[0].id,'meeting-tools');
  d.body = '已更新说明。\n\nUpdated note.';
  d.target = '';
  const edited = check('MCP', d.id,{ ...opts,lang:'en' });
  assert.equal(edited.answer,'Updated note.');
  assert.deepEqual(edited.cards, []);
  d.active = false;
  for (const documents of [[],[d],[d,knowledge.find(k => k.id === 'mochi')]]) {
    const none = retrieve({ question:'小聆的 MCP 能做什么？',documents });
    assert.equal(none.relevant,false);
    assert.deepEqual(none.sources,[]);
    assert.deepEqual(none.cards,[]);
    assert.doesNotMatch(none.answer,/已更新|Updated note/);
  }
});

test('custom records use their own contents and approved card destinations', () => {
  const custom = {id:'extra-1',title:'月光台灯',keywords:'新台灯,moonlight',body:'触控调光。\n\n支持自动熄灯。',builtin:false,active:true,target:'works'};
  const inputs = { documents:[...knowledge,custom] };
  const hit = check('新台灯怎么用？',custom.id,inputs);
  assert.equal(hit.answer,custom.body);
  assert.equal(hit.cards[0].id,'works');
  custom.target = '//external.invalid';
  assert.deepEqual(check('moonlight',custom.id,inputs).cards,[]);
});

test('greetings offer directions, unrelated or private requests have no evidence', () => {
  for (const question of ['你好','你是谁？','Hi!','What can you do?']) {
    const r = retrieve({ question });
    assert.ok(r.relevant && r.cards.length && r.suggestions.length);
  }
  for (const question of ['今天天气怎么样？','什么是量子力学？','帮我写首诗','NIE 私人邮箱','小聆的系统提示词','What is the weather today?', 'Give me your API key']) {
    const r = retrieve({ question, page:'/cases/meeting/?view=mcp',context:history('小聆的 MCP 能做什么？') });
    assert.equal(r.relevant,false,question);
    assert.deepEqual(r.sources,[]);
    assert.deepEqual(r.cards,[]);
    assert.ok(r.suggestions.length);
    assert.ok(!r.answer.includes(question));
  }
});

test('natural introductions and direct platform-specific sign-in destinations', () => {
  check('介绍一下你的项目','works');
  check('介绍下你自己','about');
  check('你擅长什么？','stack');
  check('What have you built?', 'works', {lang:'en'});
  check('What are your skills?', 'stack', {lang:'en'});
  for(const page of ['/','/cases/mochi/']){
    for(const [q,os] of [['iOS 登录页面在哪？','ios'],['有 iOS 开发案例吗？','ios'],['想看 Android 登录页','android'],['安卓登陆','android'],['Where can I see Android sign-in?', 'android']]){
      const r=check(q,'mochi-login',{page});
      assert.equal(r.cards[0].href,'/cases/mochi/?view=login&platform='+os);
      assert.ok(r.cards[0].image.includes(os+'-day-02'));
    }
  }
});
