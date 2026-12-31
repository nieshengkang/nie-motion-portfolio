'use strict';
// Render standalone case studies. Only static pages and their assets go to the web server.
const fs = require('node:fs');
const path = require('node:path');
const gallery = require('./stories.json');
const app = require('./mochi-app.json');
const siteViews = {
  '园区总览':['park','先看清整座园区'],
  '补货入库':['inbound','货物如何找到自己的货位？'],
  '仓储货架':['racks','从一排货架，找到一个货位','stocking','补货上架'],
  '出库装车':['outbound','从货架到冷链车'],
  '运输车辆':['vehicles','从车厢配载到卸货签收','transport','车辆出园与到站'],
  '调度与追踪':['tracking','交接出了问题，去哪里查？'],
  '园区运维':['operations','巡检、用电和天气变化']
};
const meetingViews = {
  '会前准备':['prepare','开会前，先试音、选资料'],
  '实时会议':['live','听到疑问，随时核对原文'],
  '会后复盘':['recap','从一句发言到一条待办'],
  '云端配置':['cloud','哪些数据会发给模型？'],
  'MCP 接入':['mcp','让 AI 客户端查阅会议'],
  '费用统计':['costs','一场会议花了多少钱？'],
  '评审助手':['review','改了关单时间，哪些地方要跟着变？'],
  '常用工具':['tools','查术语、找资料、用快捷键']
};
const meta = {
  linkflow: {
    guide:'sailor',
    brand:'LINKFLOW', title:'智慧物流中心数字孪生', kind:'三维可视化',
    cover:['night'],
    description:'一箱货从园区到收货站，要经过几次交接？在立体仓库里定位货架和层位，打开车厢剖面核对配载，再沿运输路线追到签收。',
    chapters:Object.values(siteViews).map(view=>view[1])
  },
  meeting: {
    guide:'studio',
    brand:'Meeting Copilot', title:'小聆 · AI 会议助手', kind:'桌面应用',
    cover:['meeting','floating'],
    description:'开会时，小聆把发言和相关文档放在一起，方便当场核对。散会后，可以通过 MCP 查阅纪要，也能按模型核算这场会的预估费用。',
    chapters:Object.values(meetingViews).map(view=>view[1])
  },
  coding: {
    guide:'tools',
    brand:'AI Coding Starter',title:'多智能体协作开发模板',kind:'开发工具',
    cover:['coding/design'],
    description:'用仓储盘点项目走一遍并行开发。不同 AI 分头处理扫码和复核，负责人能看到代码合到了哪里、设计稿有没有对应的实现。',
    chapters:['写完、合并、发布，差在哪一步？','让设计稿和实现对得上']
  },
  mochi: {
    guide:'welcome',
    brand:'Mochi Fit Sleep',title:'煤球 · 运动与睡眠助手',kind:'Android · iOS · 微信小程序',
    cover:['mochi/app/ios-day-02','mochi/app/android-night-07'],
    description:'从登录、配对手环，到跑步时的心率曲线和睡前的雨声。切换 Android 和 iOS，对照同一页的日间与夜间设计，也可以看煤球的小程序原型。',
    chapters:['同一个家，两种光线','忙里偷闲，练上十分钟','睡前听雨，醒来记一笔','今天，给煤球戴点什么？']
  }
};
const ids = Object.keys(meta);
const num = n => String(n).padStart(2, '0');
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon = (type='out') => `<svg class="symbol ${type}" viewBox="0 0 24 24" aria-hidden="true"><path d="${type==='expand'?'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6':'M3 12h17m-7-7 7 7-7 7'}"/></svg>`;
const img = file => `../../assets/cases/${file}.webp`;
function ensure(file) {
  if (!fs.existsSync(path.join(__dirname,'assets/cases',file))) throw new Error('Missing media: '+file);
}
function mobileSection(group,i) {
  const pictures = group.screens.map(s=>{
    const base = 'mochi/app/';
    for (const platform of ['android','ios']) for (const theme of ['day','night'])
      ensure(`${base}${platform}-${theme}-${num(s.id)}.webp`);
    const screen = {file:base+'android-day-'+num(s.id),title:s.title};
    return `<figure data-screen="${num(s.id)}">${shot(screen)}
      <figcaption><strong>${esc(s.title)}</strong>
      <p${s.ios?` data-ios="${esc(s.ios)}" data-android="${esc(s.text)}"`:''}>${esc(s.text)}</p></figcaption></figure>`;
  });
  return `<section class="chapter phones app-pages" data-view="${group.key}" aria-labelledby="app-${i}">
    <div class="label"><b>${num(i+1)}</b><i></i>${esc(group.label)}</div>
    <h2 id="app-${i}">${esc(group.heading)}</h2>
    <div class="phone-grid count-${pictures.length}">${pictures.join('\n')}</div>
  </section>`;
}
function deviceBar(){
  return `<div class="wrap devices">
    <div class="systems" role="group" aria-label="切换平台">
      <button data-platform="android" aria-pressed="true">Android</button>
      <button data-platform="ios" aria-pressed="false">iOS</button>
      <button data-platform="mini" aria-pressed="false">微信小程序</button>
    </div>
    <div class="themes" role="group" aria-label="切换界面主题">
      <button data-theme="day" aria-pressed="true"><svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M18 18l1.4 1.4m0-14.8L18 6M6 18l-1.4 1.4"/></svg>日间</button>
      <button data-theme="night" aria-pressed="false"><svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z"/></svg>夜间</button>
    </div>
  </div>`;
}
function thumbnail(file) {
  const src = `../../assets/thumbs/${file}.webp`;
  if (!fs.existsSync(path.join(__dirname,'assets/thumbs',file+'.webp')))
    throw new Error('Missing thumbnail for '+file+'. Run node build-thumbs.cjs first.');
  return `<span class="preview"><img src="${src}" width="288" height="180" loading="lazy" decoding="async" alt=""></span>`;
}
function exhibit(view,label,i,slides,header) {
  const [key,,clip,caption]=view;
  if (clip) ensure('linkflow/'+clip+'.mp4');
  return `<section class="chapter exhibit" data-view="${key}" aria-labelledby="title-${i}">
    <div class="exhibit-head"><div>${header}</div>
      ${clip?`<button class="play-demo" aria-pressed="false"><svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l12 8-12 8z" fill="currentColor"/></svg>${caption}实录</button>`:
        '<p class="lab-note">开发预览 · 部分功能仍在测试中</p>'}
    </div>
    <div class="showcase">
      <div class="display">
        <div class="frames">
          ${slides.map((s,n)=>`<figure id="panel-${i}-${n}" ${n?'hidden':''}>${shot(s)}</figure>`).join('\n')}
          ${clip?`<video controls playsinline muted preload="none" hidden aria-label="${caption}实录" src="../../assets/cases/linkflow/${clip}.mp4"></video>`:''}
        </div>
        <div class="caption" aria-live="polite">
          <span><b>01</b> / ${num(slides.length)}　<em>${esc(slides[0].title)}</em></span>
          <button aria-label="上一张">${icon('back')}</button><button aria-label="下一张">${icon('right')}</button>
        </div>
        <p class="explain">${esc(slides[0].text)}</p>
      </div>
      <div class="tiles" role="group" aria-label="${label}界面">
        ${slides.map((s,n)=>`<button aria-pressed="${n===0}" data-text="${esc(s.text)}" aria-controls="panel-${i}-${n}">
          ${thumbnail(s.file)}<strong>${esc(s.title)}</strong></button>`).join('\n')}
      </div>
    </div>
  </section>`;
}
function shot(s, priority=false) {
  return `<a class="shot" href="${img(s.file)}" target="_blank" rel="noopener" aria-label="查看${esc(s.title)}原图（新标签页）">
    <img src="${img(s.file)}" alt="${esc(s.title)}" ${priority?'fetchpriority="high"':'loading="lazy" decoding="async"'}>${icon('expand')}</a>`;
}
function groupView(id, label, i, slides) {
  const phones = id==='mochi';
  const header = `<div class="label"><b>${num(i+1)}</b><i></i>${esc(label)}</div>
    <h2 id="title-${i}">${esc(meta[id].chapters[i])}</h2>`;
  const view = id==='linkflow' ? siteViews[label] : id==='meeting' ? meetingViews[label] : null;
  if (view && (view[2] || view[0]==='review')) return exhibit(view,label,i,slides,header);
  const attrs = view ? ` data-view="${view[0]}"` :
    phones ? ` data-mini data-view="mini-${i+1}" hidden` : ` data-view="${i?'design':'progress'}"`;
  const contents = phones
    ? `${header}<div class="phone-grid">${slides.map(s=>`<figure>${shot(s)}<figcaption><strong>${esc(s.title)}</strong><p>${esc(s.text)}</p></figcaption></figure>`).join('\n')}</div>`
    : `<div class="notes">${header}
        <div class="choices" role="group" aria-label="${esc(label)}界面">
        ${slides.map((s,n)=>`<button aria-pressed="${n===0}" aria-controls="panel-${i}-${n}">
          ${thumbnail(s.file)}
          <span><strong>${esc(s.title)}</strong><span class="desc">${esc(s.text)}</span></span>${icon('right')}</button>`).join('\n')}
        </div>
      </div>
      <div class="display">
        <div class="frames">${slides.map((s,n)=>`<figure id="panel-${i}-${n}" ${n?'hidden':''}>${shot(s)}</figure>`).join('\n')}</div>
        <div class="caption">
          <span aria-live="polite"><b>01</b> / ${num(slides.length)}　<em>${esc(slides[0].title)}</em></span>
          <button aria-label="上一张">${icon('back')}</button><button aria-label="下一张">${icon('right')}</button>
        </div>
      </div>`;
  return `<section aria-labelledby="title-${i}" class="chapter ${phones?'phones':'walkthrough'}"${attrs}>${contents}</section>`;
}
function render(id,index) {
  const m=meta[id], screens=gallery[id];
  if (!fs.existsSync(path.join(__dirname,'assets/reef',m.guide+'.svg')))
    throw new Error('Missing case guide for '+id);
  for (const s of screens) {
    if(!/^[a-z0-9/-]+$/.test(s.file) || !fs.existsSync(path.join(__dirname,'assets/cases',s.file+'.webp')))
      throw new Error('Missing image: '+s.file);
  }
  const groups=[...new Set(screens.map(s=>s.group))];
  if(groups.length!==m.chapters.length) throw new Error('Check chapter titles for '+id);
  const mobile = id==='mochi';
  if (mobile && (screens.length < 16 || app.flatMap(group=>group.screens.map(s=>num(s.id))).join('') !==
      Array.from({length:20},(_,i)=>num(i+1)).join(''))) throw new Error('Incomplete Mochi gallery');
  if (id==='linkflow' && groups.join('|')!==Object.keys(siteViews).join('|')) throw new Error('Check LINKFLOW section order');
  if (id==='meeting' && groups.join('|')!==Object.keys(meetingViews).join('|')) throw new Error('Check meeting section order');
  const next=ids[(index+1)%ids.length];
  const url='https://nieshengkang.cn/cases/'+id+'/';
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#0b0b13">
  <title>${m.brand} · ${m.title} | NIE.</title>
  <meta name="description" content="${m.description}">
  <link rel="canonical" href="${url}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${m.brand} · ${m.title}">
  <meta property="og:description" content="${m.description}">
  <meta property="og:image" content="https://nieshengkang.cn/assets/cases/${m.cover[0]}.webp">
  <link rel="icon" href="../../assets/mark.svg?v=dual1" type="image/svg+xml">
  <script src="/nie-api/identity.js"></script>
  <script src="../../assets/identity.js?v=dual1"></script>
  <link rel="stylesheet" href="../../assets/identity.css?v=dual1">
  <script src="../../assets/mode.js?v=dual1"></script>
  <link rel="stylesheet" href="../../assets/story.css?v=dual1">
  <script>NieIdentity.styles('mode')</script>
  <link rel="stylesheet" href="../../assets/chat.css?v=dual1">
  <script defer src="../../assets/story.js?v=dual1"></script>
  <script defer src="../../assets/studio.js?v=dual1"></script>
  <script defer src="../../assets/navigator.js?v=dual1"></script>
  <script defer src="../../assets/chat.js?v=dual1"></script>
</head>
<body class="${id}">
  <header>
    <div class="wrap bar">
      <a class="brand" href="../../" aria-label="NIE 首页"><img src="../../assets/mark.svg?v=dual1" width="34" height="34" alt="">NIE<span>.</span></a>
      <a href="/dive/?project=${id}" class="dive-entry" aria-label="体验本项目互动场景">动手试试</a>
      <span data-ip-slot></span>
      <button class="mode-toggle" aria-label="切换到日间模式"></button>
      <a class="return" href="../../${id}" data-section="${id}" aria-label="返回作品">${icon('back')}<span>返回作品</span></a>
    </div>
  </header>
  <main>
    <div class="hero">
      <div class="wrap lead">
        <div class="intro">
          <div class="label"><b>${num(index+1)} / 04</b><i></i>${m.kind}</div>
          <h1>${m.brand}</h1>
          <p class="subtitle">${m.title}</p>
          <p class="summary">${m.description}</p>
          <div class="actions">
            <button id="start">${mobile?'浏览 App 设计':'浏览 '+screens.length+' 个界面'}${icon('down')}</button>
            ${mobile?`<button data-jump="mini-1">小程序 ${screens.length} 屏 ${icon('right')}</button>`:''}
            ${id==='linkflow'?`<div class="jump-links"><button data-jump="racks">仓储货架 ${icon('down')}</button><button data-jump="vehicles">运输车辆 ${icon('down')}</button></div>`:''}
            ${id==='meeting'?`<div class="jump-links">${Object.entries(meetingViews).slice(3,6).map(([label,[key]])=>`<button data-jump="${key}">${label} ${icon('down')}</button>`).join('')}</div>`:''}
          </div>
        </div>
        <div class="showpiece">
          <div class="case-guide" aria-hidden="true">
            <svg viewBox="0 0 42 36" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M4 17 10 4M15 22 34 8M23 32 39 28"/></svg>
            <img data-reef="../../assets/reef/${m.guide}.svg" alt="">
          </div>
          <div class="cover">${m.cover.map((file,i)=>shot(mobile?{file,title:i?'Android 夜间添加手环':'iOS 日间选择登录方式'}:screens.find(s=>s.file===file),true)).join('\n')}</div>
        </div>
      </div>
    </div>
    <nav aria-label="案例章节">${mobile?deviceBar():''}<div class="wrap anchors">
      <a class="mini" aria-label="返回作品" href="../../${id}" data-section="${id}">${icon('back')}<span>${m.brand}</span></a>
      ${mobile?app.map((g,i)=>`<button aria-controls="app-${i}"><small>${num(i+1)}</small>${esc(g.label)}</button>`).join('\n'):''}
      ${groups.map((label,i)=>`<button aria-controls="title-${i}" ${mobile?'hidden':i?'':'aria-current="location"'}><small>${num(i+1)}</small>${esc(label)}</button>`).join('\n')}
    </div><div class="progress"></div></nav>
    <div class="wrap chapters">
      ${mobile?app.map(mobileSection).join('\n'):''}
      ${groups.map((label,i)=>groupView(id,label,i,screens.filter(s=>s.group===label))).join('\n')}
    </div>
    <a class="more" href="../${next}/" data-next>
      <div class="wrap"><div><span>下一个作品</span><strong>${meta[next].brand} ${icon('right')}</strong></div>
        <img data-mint="../../assets/${next}.webp" data-reef="../../assets/reef/${next}.webp" alt="" loading="lazy"></div>
    </a>
  </main>
  <footer class="wrap"><a href="../../${id}" data-section="${id}">${icon('back')}返回作品</a><button id="top">回到顶部 ${icon('up')}</button></footer>
</body>
</html>
`;
}
ids.forEach((id,i)=>{
  const dir=path.join(__dirname,'cases',id);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'index.html'),render(id,i).replace(/ +$/gm,'').replace(/\n{2,}/g,'\n'));
  console.log(id,gallery[id].length + (id==='mochi' ? 4 * app.flatMap(group=>group.screens).length : 0));
});
// Theme-only releases regenerate the HTML without writing new editorial snapshots.
if (process.argv.includes('--pages-only')) return;
// Build the server's frame registry from the same source as the published galleries.
const frames=[];
for (const id of ids) {
  const labels=[...new Set(gallery[id].map(item=>item.group))];
  for (const {file,title,text,group} of gallery[id]) {
    const i=labels.indexOf(group);
    const view=id==='meeting'?meetingViews[group][0]:id==='linkflow'?siteViews[group][0]:
      id==='mochi'?'mini-'+(i+1):i?'design':'progress';
    frames.push({id,view,shot:file.split('/').at(-1),file,title,text});
  }
}
for (const {key:view,screens} of app) for (const {id,title,text,ios} of screens) {
  frames.push({id:'mochi',view,shot:num(id),title,text,ios});
}
fs.writeFileSync(path.join(__dirname,'copilot/screens.json'),'[\n'+frames.map(f=>'  '+JSON.stringify(f)).join(',\n')+'\n]\n');
require('./copilot/sync-editorial.cjs').sync();
