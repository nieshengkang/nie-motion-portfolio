'use strict';
// All destinations come from the gallery build or the station catalog.
// A model can rank actions, but cannot supply an address, HTML or arbitrary arguments.
const frames=require('./screens.json');
const titles={meeting:'小聆会议核查',coding:'多智能体协作',linkflow:'三维货箱追踪',mochi:'移动端断连体验'};
const english={meeting:'Meeting review',coding:'Agent collaboration',linkflow:'3D logistics',mochi:'Mobile design'};
const signs={meeting:/小[聆玲灵]|开会|会议|原话|关单|mcp|meeting/,coding:/协作|并行|多\s*(?:个\s*)?(?:agent|智能体)|盘点|coding|研发|parallel/,linkflow:/物流|三维|3d|货箱|仓库|园区|货架|车厢|linkflow|truck|rack|货车|冷链|车辆|仓储|回单/,mochi:/煤球|手环|移动端?|健康|睡眠|安卓|ios|android|手机|运动|穿戴|mochi|flutter|band|mobile/};
function resolve(question,page,lang,base,docs,targets,ipTheme){
  const q=question.toLowerCase().normalize('NFKC').trim(), en=lang==='en', tr=(c,e)=>en?e:c;
  const here=new URL(page||'/','https://nie.invalid');
  const p=here.searchParams;
  const lab=here.pathname==='/lab';
  const selectedTheme=/白天|日间|日版|浅色|\bday\b/.test(q)?'day':/夜间|深色|晚上|夜版|夜晚|night/.test(q)||p.get('theme')==='night'?'night':'day';
  const scene=here.pathname.split('/').filter(Boolean).find(key=>Object.hasOwn(titles,key));
  const explicit=Object.keys(signs).filter(k=>signs[k].test(q));
  const active=(id)=>docs.find(x=>x.id===id&&x.active!==false&&x.active!==0);
  const action=(name,title,href,opts={})=>({name,title,href,...opts});
  const names=en?english:titles;
  const suggestions=en?['Plan a two-minute AI tour','Open the dive map','Compare Android and iOS sign-in']:['给我一个只看 AI 的两分钟路线','打开海底地图','对比安卓和 iOS 的手环界面'];
  function reply(topic,answer,actions,ids,follow=suggestions,direct=true){
    const sources=ids.map(active).filter(Boolean);
    if(!sources.length)return base;
    return {relevant:true,topic,answer,actions,cards:[],sources,suggestions:follow,direct};
  }
  if(/^(?:我想|能否|怎么|如何|帮我|我要|请)?(?:切换|换个|换)主题[？?吗吧。!！]*$|(?:换|切回|切到|改为|改成|改回|变成|使用|想看|回到).{0,9}(?:形象|角色|男生|薄荷故障|mint bug|海绵宝宝|海底版|海底工作室|网站主题|ip主题)|(?:角色|形象|默认主题|ip主题|男生版|海绵宝宝|薄荷故障).{0,6}(?:切换|怎么换|在哪换|如何换)|跟随网站默认|(?:change|switch|choose).{0,22}(?:character|avatar|site theme|spongebob|mint bug)/.test(q)){
    const mint=ipTheme==='mint';
    return reply('站点形象',tr('当前是'+(mint?'薄荷故障男生版':'海底工作室版')+'。点下方「切换形象」选择喜欢的版本，也可以选「跟随网站默认」。昼夜设置、对话和探索进度都会保留。',
      'You are viewing '+(mint?'Mint Bug':'the undersea studio')+'. Choose a character below or follow the site default. Your color mode, conversation and progress are shared.'),
      [action('choose_ip',tr('切换形象','Choose character'),'/')],['site-media']);
  }
  if((lab||/实验室|执行报告|实验报告|导出方案/.test(q))&&/导出|下载|export|download/.test(q)&&!/手记/.test(q)){
    const run=/实验报告|执行|运行|run|execution/.test(q);
    const href='/lab?project='+(Object.hasOwn(titles,p.get('project'))?p.get('project'):'meeting')+(run?'&demo=1':'');
    return reply('方案导出',run?tr('可以下载当前配置最近一次样例的执行报告。还没有记录时，先运行一次样例。','Export the most recent matching run or run a sample first.'):tr('打开当前八项选型的完整方案，核对后可复制或下载 Markdown。','Review your current plan and export it as Markdown.'),
      [action('export_report',run?tr('导出执行报告','Export run'):tr('查看并导出方案','Review plan'),href,{report:run?'run':'plan'})],['lab']);
  }
  if(/探索手记|探索记录|潜航手记|潜航记录|参观记录|导出.*(?:手记|报告|笔记)|(?:dive|explor(?:er|ation)) log|export.*report/.test(q)){
    return reply('潜航手记',tr('已体验的项目会汇总到潜航手记。可下载 Markdown，或用打印保存为 PDF。','Open your dive log to review completed stops and export your notes.'),[action('export_report',tr('查看并导出手记','Open dive log'),'/dive/?log=1')],['works']);
  }
  if(/海底地图|探索地图|潜航地图|打开地图|(?:dive|explor(?:e|er|ation)) map/.test(q)){
    return reply('探索地图',tr('四个作品和一个实验室都可以亲自试。点地图上的站点开始，手记会记录你完成的体验。','Choose from four interactive projects and the lab. Your log tracks completed stops.'),[action('navigate_to',tr('打开海底地图','Open map'),'/dive/')],['works']);
  }
  const aimed=/路线|带路|逛逛|带我逛|参观|带我试|导览|体验一下|只看|我负责招人|我是.*(?:招聘|面试官)|我只有.{0,5}(?:秒|分钟)|(?:tour|show me around|walk me through)/.test(q);
  if(aimed&&!/技术路线|运输路线|行驶路线|追踪路线|车辆路线|干线追踪|哪条路线|物流路线/.test(q)){
    const ai=/\bai\b|智能体|人工智能|agent|算法/.test(q);
    let stops=explicit.length?explicit:ai?['meeting','coding']:/视觉|动效|设计|visual/.test(q)?['linkflow','mochi']:['meeting','coding','linkflow','mochi'];
    if(/半分钟|30\s*秒|三十秒/.test(q))stops=stops.slice(0,1);
    if(/两分钟|2\s*分钟|一分钟|1\s*分钟|two.minute/.test(q))stops=stops.slice(0,2);
    if(/招人|招聘|面试官/.test(q)&&!explicit.length&&!ai)stops=['meeting','linkflow','coding'];
    const path=stops.join(',')==='meeting,coding'?'ai':stops.length===4?'all':stops.join(',');
    const focus={meeting:'查出 15 分钟关单规则漏掉的适用范围',coding:'核对两个 Agent 交付的盘点结果',linkflow:'查一辆空车的历史货位',mochi:'看手环断连后如何保留心率缺口'};
    const route=stops.map((k,i)=>(i+1)+'. '+names[k]+(en?'':' · '+focus[k])).join('\n');
    return reply('智能导览',tr('建议按这个顺序体验，每站约半分钟到一分钟。','Try these stops in order. Allow about 30–60 seconds each.')+'\n'+route,
      [action('generate_tour',tr('开始导览 · '+stops.length+' 站','Start tour · '+stops.length+' stops'),'/dive/?route='+path),
       action('navigate_to',tr('自由探索地图','Explore map'),'/dive/')],['works',...stops]);
  }
  const privacy=/内网|不出网|不能.*(?:上云|出公司|发给外部)|不出本机|私有化|private network|on.prem/.test(q);
  const planning=/选型方案|配一套|搭一套|技术方案|架构建议|方案配置|帮我.*(?:选型|配置实验室|设计架构)|我想(?:做|开发|搭建|构建|实现)|架构方案|部署方案|configure.*lab|recommend.*architecture/.test(q);
  if(planning||privacy||(lab&&/风险|现有配置|现在.*模型|这套|怎么改|本地部署|我的配置|这个配置|执行|运行|演示|导出|run|demo/.test(q))){
    const project=explicit[0]||(Object.hasOwn(titles,p.get('project'))?p.get('project'):scene)||'meeting';
    const preset=privacy?'private':/离线|本机|本地部署|offline/.test(q)?'local':/低成本|低预算|便宜|轻量|预算|lean/.test(q)?'lean':/并行|多智能体|parallel/.test(q)?'parallel':'';
    const run=/执行|运行|演示|run|demo/.test(q)&&!privacy;
    const target='/lab?project='+project+(run?'&demo=1':preset?'&preset='+preset:'');
    const selected=p.get('model');
    const checks=[];
    if (lab&&privacy) {
      if(selected&&!['qwen','llama','mistral'].includes(selected))checks.push('当前模型选项需要外部服务');
      if(['fuse','smith'].includes(p.get('trace')))checks.push('还要确认追踪数据的存放位置');
      if(p.get('engine')==='sdk')checks.push('检查 SDK 的默认追踪出口');
    }
    const hint=privacy?(checks.length?checks.join('，')+'。':'')+'建议自托管推理、内网检索和本地指标。还需逐项核实语音、嵌入模型与工具的数据去向。':
      run?'可以用固定样例逐步运行，查看工具输入、检索依据、耗时和校验结果。':'我会按需求建议模型、编排、检索等八项配置，并列出开发任务和待核风险。';
    return reply('实验室顾问',tr(names[project]+'。'+hint+' 实验室只做选型与样例推演。',privacy?'Use self-hosted models and local metrics. Check the network access of embeddings, tools and tracing. The lab only simulates a design.':'Review an eight-part design and run a local sample. No live business data is used.'),
      [action('configure_lab',run?tr('进入样例运行','Open sample'):tr('预览选型与差异','Review plan'),target,{project,run,preset})],['lab-'+project,'lab'],en?suggestions:['会议数据不能出内网，怎么配？','我想做多智能体并行开发','带我去海底地图']);
  }
  const ios=/ios|苹果|iphone/.test(q),android=/安卓|android/.test(q);
  if((ios&&android||/手环|煤球|双端|两端|mochi|移动端/.test(q)||scene==='mochi')&&/对比|比较|并排|差别|compare|side.by.side/.test(q)&&explicit.length<2){
    const current=p.get('shot');
    const exact=frames.find(f=>f.id==='mochi'&&!f.file&&q.includes(f.title));
    const number=exact?.shot||(/登录|登陆|sign.in|login/.test(q)?'02':/隐私|隐私权限/.test(q)?'18':/断连|断开/.test(q)?'13':/手环|band/.test(q)?'07':/睡前|助眠/.test(q)?'19':/晨记/.test(q)?'20':/运动|跑步/.test(q)?'12':current);
    const f=frames.find(x=>!x.file&&x.shot===number)||frames.find(x=>x.shot==='02');
    const theme=selectedTheme;
    const note=f.ios&&f.ios!==f.text?'Android · '+f.text+'\niOS · '+f.ios:'两端采用相同流程。'+f.text;
    return reply('移动端对比',tr('可以并排查看「'+f.title+'」的两份交互稿。'+note,'Compare the same screen on Android and iOS. These are design previews.'),
      [action('compare_screens',tr('并排比较 Android 和 iOS','Compare both platforms'),'/cases/mochi/?view='+f.view+'&platform=android&theme='+theme+'&shot='+f.shot,{shot:f.shot,theme})],['mochi-'+f.view,'mochi']);
  }
  if(/播放|点播|录屏|看.*视频|play.*(?:video|demo|recording)|show.*recording/.test(q)&&
     (explicit.includes('linkflow')||scene==='linkflow'||/补货|运输|上架|到站|重卡|出园|物流/.test(q))){
    const trucks=/车|运输|到站|出园|卸货|truck|delivery/.test(q)||(!/货架|上架|补货/.test(q)&&p.get('view')==='vehicles');
    const clip=trucks?'transport':'stocking',view=trucks?'vehicles':'racks';
    const label=trucks?tr('车辆出园与到站','Truck delivery'):tr('补货上架','Stocking the racks');
    return reply('操作录屏',tr('这段录屏展示 LINKFLOW 的「'+label+'」流程。点播放可以直接查看，也能进入案例看其他视角。','Play the recorded LINKFLOW walkthrough or visit the gallery.'),
      [action('play_demo',tr('播放 · ','Play · ')+label,'/cases/linkflow/?view='+view,{clip}),action('navigate_to',tr('查看所在章节','View chapter'),'/cases/linkflow/?view='+view)],['linkflow-'+view]);
  }
  const id=explicit[0]||scene;
  const shot=p.get('shot'), view=p.get('view');
  const contextual=/这(?:一)?(?:张图|张|幅|个界面|一?屏|一?页|个页面|里)|当前|这图|this (?:screen|page|picture)|what am i looking at/.test(q);
  const framesHere=frames.filter(f=>f.id===scene&&f.view===view);
  const current=framesHere.find(f=>f.shot===shot)||framesHere[0];
  const adjacent=/上一张|下一张|前一张|后一张|next (?:image|screen)|previous (?:image|screen)/.test(q);
  const showing=/想看|打开|展示|带我|看看|跳到|定位|查看|讲解|放大|界面|切到|切换到|图片|截图|这页|自检|show|open|screenshot/.test(q);
  let target;
  if(current&&adjacent){
    const i=framesHere.indexOf(current)+(/上一张|前一张|previous/.test(q)?-1:1);
    target=framesHere[(i+framesHere.length)%framesHere.length];
  }else if(showing){
    target=frames.filter(f=>q.includes(f.title.toLowerCase())&&f.title.length>=3)
      .sort((a,b)=>Number(b.id===id)-Number(a.id===id)||b.title.length-a.title.length)[0];
    if(!target&&/自检/.test(q))target=frames.find(f=>f.shot==='mcp-topology');
    if(!target&&/签收回单|电子回单/.test(q))target=frames.find(f=>f.shot==='vehicle-receipt');
    if(!target&&/断连|断开/.test(q)&&id==='mochi')target=frames.find(f=>f.shot==='13');
    if(!target&&/反例/.test(q))target=frames.find(f=>f.shot==='counter');
  }
  if(!target&&current&&contextual&&(shot||/这张|这一屏|当前截图|这图/.test(q))&&(!explicit.length||explicit.includes(scene)))target=current;
  if(!target&&current&&scene==='mochi'&&!current.file&&/换成|切换到|显示.*版|切到/.test(q))target=current;
  if(target){
    const f=target;
    const group=f.id+'-'+f.view;
    const src=active(group)||active(f.id);
    if(!src)return base;
    const platform=ios?'ios':android?'android':p.get('platform')==='ios'?'ios':'android';
    const theme=selectedTheme;
    const url='/cases/'+f.id+'/?view='+f.view+(f.id==='mochi'?(f.file?'&platform=mini':'&platform='+platform+'&theme='+theme):'')+'&shot='+f.shot;
    const body=platform==='ios'&&f.ios?f.ios:f.text;
    const disclaimer=f.view==='review'?' 这是研发预览。':f.id==='mochi'?' 这是交互设计稿。':'';
    const link=action('show_screenshot',tr('定位 · '+f.title,'Open screen'),url,{shot:f.shot});
    const extra=[];
    if(f.shot==='mcp-topology')extra.push(action('show_screenshot',tr('回看客户端配置','Client setup'),'/cases/meeting/?view=mcp&shot=mcp-config',{shot:'mcp-config'}));
    if(!f.file)extra.push(action('compare_screens',tr('双端对比','Compare devices'),url,{shot:f.shot,theme}));
    const follow=en?['Show the next screen','Plan a two-minute AI tour']:f.file?['看下一张','请讲解这一屏','打开海底地图']:['对比这张图的 Android 和 iOS 版本','看下一张'];
    const result=reply('画面讲解',tr('「'+f.title+'」'+body+disclaimer,f.shot==='mcp-topology'?'This screenshot shows the checks before they run. It does not confirm a successful connection.':'This screen is from '+english[f.id]+'. '+(src.body.split('\n\n')[1]||'Open the matching screen to inspect the design.')),[link,...extra],[src.id],follow,!en&&!/为什么|原理|怎么实现|技术/.test(q));
    result.sources=[{id:src.id,title:'当前画面 · '+f.title,body:body+disclaimer},src];
    return result;
  }
  if(base.relevant&&base.cards?.length){
    const options=[];
    const first=base.cards[0];
    if(first.id==='linkflow-vehicles'||first.id==='linkflow-racks')options.push(action('play_demo',tr('播放操作录屏','Play walkthrough'),first.href,{clip:first.id==='linkflow-vehicles'?'transport':'stocking'}));
    if(first.id==='meeting-review')options.push(action('show_screenshot',tr('查看第 18 分钟的反例','Inspect the 18-minute example'),'/cases/meeting/?view=review&shot=counter',{shot:'counter'}));
    if(first.id.startsWith('mochi-')&&!first.id.includes('mini'))options.push(action('compare_screens',tr('双端对比','Compare platforms'),first.href,{shot:({login:'02',band:'07',exercise:'13',account:'18',sleep:'19'})[first.id.split('-')[1]]||'02',theme:'day'}));
    if(first.id==='works'||first.id==='lab')options.push(action('generate_tour',tr('动手试试四个作品','Try all projects'),'/dive/?route=all'));
    if(options.length)base.actions=options;
  }
  return base;
}
module.exports={resolve};
