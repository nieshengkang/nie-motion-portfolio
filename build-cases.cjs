'use strict';
// Render standalone case studies. Only static pages and their assets go to the web server.
const fs = require('node:fs');
const path = require('node:path');
const gallery = require('./stories.json');
const meta = {
  linkflow: {
    brand:'LINKFLOW', title:'智慧物流中心数字孪生', kind:'三维可视化',
    cover:['night'],
    description:'一箱货要经过几次交接才能离开仓库？从园区上空进入立体仓库，跟着托盘、小车和输送线，找到货物停留的每一个位置。',
    repo:'linkflow-digital-twin', chapters:['先看清整座园区','货物如何找到自己的货位？','从货架到冷链车','交接出了问题，去哪里查？']
  },
  meeting: {
    brand:'Meeting Copilot', title:'小聆 · AI 会议助手', kind:'桌面应用',
    cover:['meeting','floating'],
    description:'会议里有人问，接口超过 200 毫秒该怎么办？小聆一边记录发言，一边从旧版需求里找到依据，让你当场就能核对。',
    repo:'meeting-copilot', chapters:['把这次评审的资料备好','从一句发言到一条待办','双手留在键盘上']
  },
  coding: {
    brand:'AI Coding Starter',title:'多智能体协作开发模板',kind:'开发工具',
    cover:['coding/design'],
    description:'用仓储盘点项目走一遍并行开发。不同 AI 分头处理扫码和复核，负责人能看到代码合到了哪里、设计稿有没有对应的实现。',
    repo:'ai-coding-starter',chapters:['写完、合并、发布，差在哪一步？','让设计稿和实现对得上']
  },
  mochi: {
    brand:'Mochi Fit Sleep',title:'煤球 · 运动与睡眠助手',kind:'微信小程序原型',
    cover:['day-home','night-home'],
    description:'从早上醒来的第一声问候，到关灯前的雨声，煤球陪你过一天。点开一次轻运动，或在第二天记下醒来的感受。',
    repo:'mochi-fit-sleep',chapters:['同一个家，两种光线','忙里偷闲，练上十分钟','睡前听雨，醒来记一笔','今天，给煤球戴点什么？']
  }
};
const ids = Object.keys(meta);
const num = n => String(n).padStart(2, '0');
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon = (type='out') => `<svg class="symbol ${type}" viewBox="0 0 24 24" aria-hidden="true"><path d="${type==='expand'?'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6':'M3 12h17m-7-7 7 7-7 7'}"/></svg>`;
const img = file => `../../assets/cases/${file}.webp`;
function shot(s, priority=false) {
  return `<a class="shot" href="${img(s.file)}" target="_blank" rel="noopener" aria-label="查看${esc(s.title)}原图（新标签页）">
    <img src="${img(s.file)}" alt="${esc(s.title)}" ${priority?'fetchpriority="high"':'loading="lazy"'}>${icon('expand')}</a>`;
}
function groupView(id, label, i, slides) {
  const phones = id==='mochi';
  const header = `<div class="label"><b>${num(i+1)}</b><i></i>${esc(label)}</div>
    <h2 id="title-${i}">${esc(meta[id].chapters[i])}</h2>`;
  const contents = phones
    ? `${header}<div class="phone-grid">${slides.map(s=>`<figure>${shot(s)}<figcaption><strong>${esc(s.title)}</strong><p>${esc(s.text)}</p></figcaption></figure>`).join('\n')}</div>`
    : `<div class="notes">${header}
        <div class="choices" role="group" aria-label="${esc(label)}界面">
        ${slides.map((s,n)=>`<button aria-pressed="${n===0}" aria-controls="panel-${i}-${n}">
          <img src="${img(s.file)}" alt="" loading="lazy">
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
  return `<section aria-labelledby="title-${i}" class="chapter ${phones?'phones':'walkthrough'}">${contents}</section>`;
}
function render(id,index) {
  const m=meta[id], screens=gallery[id];
  for (const s of screens) {
    if(!/^[a-z0-9/-]+$/.test(s.file) || !fs.existsSync(path.join(__dirname,'assets/cases',s.file+'.webp')))
      throw new Error('Missing image: '+s.file);
  }
  const groups=[...new Set(screens.map(s=>s.group))];
  if(groups.length!==m.chapters.length) throw new Error('Check chapter titles for '+id);
  const next=ids[(index+1)%ids.length];
  const repo='https://github.com/nieshengkang/'+m.repo;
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
  <link rel="icon" href="../../assets/mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../../assets/story.css">
  <script defer src="../../assets/story.js"></script>
</head>
<body class="${id}">
  <header>
    <div class="wrap bar">
      <a class="brand" href="../../" aria-label="NIE 首页"><img src="../../assets/mark.svg" width="34" height="34" alt="">NIE<span>.</span></a>
      <a class="return" href="../../${id}" data-section="${id}">${icon('back')}返回作品</a>
      <a class="repo" href="${repo}" target="_blank" rel="noopener">查看源码 ${icon()}</a>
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
            <button id="start">浏览 ${screens.length} 个界面${icon('down')}</button>
            ${id==='meeting'?`<a href="${repo}/releases/latest" rel="noopener" target="_blank">Windows 版${icon()}</a>`:''}
          </div>
        </div>
        <div class="cover">${m.cover.map(file=>shot(screens.find(s=>s.file===file),true)).join('\n')}</div>
      </div>
    </div>
    <nav aria-label="案例章节"><div class="wrap anchors">
      <a class="mini" aria-label="返回作品" href="../../${id}" data-section="${id}">${icon('back')}<span>${m.brand}</span></a>
      ${groups.map((label,i)=>`<button aria-controls="title-${i}" ${i?'':'aria-current="location"'}><small>${num(i+1)}</small>${esc(label)}</button>`).join('\n')}
    </div><div class="progress"></div></nav>
    <div class="wrap chapters">
      ${groups.map((label,i)=>groupView(id,label,i,screens.filter(s=>s.group===label))).join('\n')}
    </div>
    <a class="more" href="../${next}/" data-next>
      <div class="wrap"><div><span>下一个作品</span><strong>${meta[next].brand} ${icon('right')}</strong></div>
        <img src="../../assets/${next}.webp" alt="" loading="lazy"></div>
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
  fs.writeFileSync(path.join(dir,'index.html'),render(id,i).replace(/ +$/gm,''));
  console.log(id,gallery[id].length);
});
