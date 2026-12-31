(() => {
  'use strict';
  const modal=document.createElement('dialog');
  modal.id='nie-tool';
  modal.setAttribute('aria-labelledby','nt-title');
  modal.innerHTML='<div class="nt-header"><h2 id="nt-title"></h2><button type="button" title="关闭" aria-label="关闭">×</button></div><div class="nt-content"></div>';
  document.body.append(modal);
  const $=s=>modal.querySelector(s), body=$('.nt-content');
  const el=(tag,text,cls)=>{
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  };
  const button=(text,action,cls)=>{
    const node=el('button',text,cls);
    node.type='button';node.onclick=action;
    return node;
  };
  const newLink=(text,href)=>{
    const a=el('a',text);a.href=href;return a;
  };
  const projects={linkflow:'LINKFLOW',meeting:'小聆会议助手',coding:'AI Coding Starter',mochi:'煤球运动睡眠助手'};
  const offline=location.protocol==='file:';
  const identity=window.NieIdentity;
  const webRoot=new URL('../',document.currentScript.src);
  if(offline)document.querySelectorAll('.dive-entry').forEach(a=>a.href=new URL('dive/index.html'+a.search,webRoot));
  const storage={
    get(k,session=false){try{return (session?sessionStorage:localStorage).getItem('nie:'+k+':v1')}catch{return null}},
    set(k,value,session=false){try{
      const target=session?sessionStorage:localStorage,key='nie:'+k+':v1';
      if(value===null)target.removeItem(key);else target.setItem(key,value);
      return true;
    }catch{return false}}
  };
  const memory=()=>storage.get('memory')==='1';
  function resume(){
    if(!memory())return {};
    try{return JSON.parse(storage.get('resume')||'{}')||{}}catch{return {}}
  }
  function currentCase(page){
    if(typeof page!=='string'||!/^\/cases\/(?:linkflow|meeting|coding|mochi)\/(?:\?|$)/.test(page))return;
    const url=new URL(page,'https://nie.invalid'),id=url.pathname.split('/')[2];
    const safe=new URLSearchParams();
    for(const key of ['view','shot','theme','platform']){
      const value=url.searchParams.get(key);
      if(value&&/^[a-z0-9-]{1,32}$/.test(value))safe.set(key,value);
    }
    return {id,href:url.pathname+(safe.size?'?'+safe:'')};
  }
  function save(page=location.pathname+location.search){
    if(!memory()||offline)return;
    const data=currentCase(page);
    if(!data)return;
    const previous=resume();
    const tag=document.querySelector('.chapter[data-view="'+new URL(data.href,location.origin).searchParams.get('view')+'"]');
    const shot=tag?.querySelector('figure[data-shot="'+tag.dataset.shot+'"] img');
    const title=shot?.alt?.slice(0,55);
    storage.set('resume',JSON.stringify({...previous,...data,title,read:new Date().toISOString().slice(0,10)}));
  }
  document.addEventListener('nie:case-change',e=>save(e.detail?.page));
  if(window.NieStory){
    save();
    let settle;
    addEventListener('scroll',()=>{
      clearTimeout(settle);
      if(memory())settle=setTimeout(()=>{if(!document.querySelector('dialog[open]'))window.NieStory.sync()},350);
    },{passive:true});
  }
  document.addEventListener('nie:lab-done',()=>{
    storage.set('lab:done','1',true);
    if(memory())storage.set('lab:done','1');
  });
  function show(title,kind=''){
    modal.className=kind;
    $('#nt-title').textContent=title;body.replaceChildren();
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  $('.nt-header button').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  });
  const feedback=(record,type)=>{
    const page=record.actions?.find(a=>a.name==='show_screenshot')?.href||record.page;
    const here=currentCase(page);
    const target=here?.id||record.cards[0]?.id||'home';
    const shot=here?new URL(here.href,'https://nie.invalid').searchParams.get('shot')||'':'';
    return fetch('/nie-api/feedback',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({target,shot,type})}).then(r=>r.ok).catch(()=>false);
  };
  function settings(){
    show('语音与记忆');
    const read=el('input');read.type='checkbox';read.checked=storage.get('speak',true)==='1';read.disabled=!window.speechSynthesis;
    const tts=el('label','自动朗读本标签页的新回答');
    tts.prepend(read);
    read.onchange=()=>{storage.set('speak',read.checked?'1':null,true);if(!read.checked)stop()};
    const keep=el('input');keep.type='checkbox';keep.checked=memory();
    const remember=el('label','在此设备记住探索进度');
    remember.prepend(keep);
    const interest=el('select');interest.setAttribute('aria-label','推荐方向');
    const types={auto:'按上次浏览推荐',ai:'AI 与多智能体',visual:'三维与移动体验',all:'全部方向'};
    for(const [id,name] of Object.entries(types))interest.add(new Option(name,id));
    interest.value=Object.hasOwn(types,resume().interest)?resume().interest:'auto';
    interest.disabled=!memory();
    const result=el('p','','nt-status');result.setAttribute('role','status');
    interest.onchange=()=>{if(memory())storage.set('resume',JSON.stringify({...resume(),interest:interest.value}))};
    keep.onchange=()=>{
      const ok=storage.set('memory',keep.checked?'1':null);
      if(!ok){result.textContent='浏览器未允许本地存储。';keep.checked=false;return}
      interest.disabled=!keep.checked;
      if(keep.checked){
        for(const key of ['dive','lab:done'])if(storage.get(key,true))storage.set(key,storage.get(key,true));
        save();interest.onchange();result.textContent='已开启。下次可从 NIE 继续浏览。';
      }else{
        for(const key of ['resume','dive','lab:done'])storage.set(key,null);
        result.textContent='已删除长期记忆，当前标签页的临时进度保留至关闭。';
      }
    };
    const old=currentCase(resume().href);
    const cont=old?newLink('继续浏览 '+projects[old.id]+' →',old.href):null;
    keep.addEventListener('change',()=>{if(cont)cont.hidden=!keep.checked});
    body.append(tts,el('p',(identity.mint?'薄荷故障优先选用本机男声。':'海底工作室用稍高的音调轻快朗读。')+'实际音色取决于设备，部分浏览器会使用系统在线语音服务。'),remember,
      el('p','默认关闭。开启后仅在本机保留推荐方向、最近案例、画面和探索进度。对话仍只留在当前标签页。关闭即删除长期记忆。'),interest,result);
    if(cont)body.append(cont);
    body.append(button('完成',()=>modal.close(),'nt-primary'));
  }
  let speaking,reader,recognizer;
  function stop(){
    if(reader){
      const old=reader;reader=null;old.textContent=old.dataset.label;
      speaking=null;window.speechSynthesis?.cancel();
    }
  }
  function speak(record,b){
    const same=reader===b;stop();if(same)return;
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){b.textContent='暂不支持朗读';return}
    const utter=new SpeechSynthesisUtterance(record.answer);
    utter.lang=record.lang==='en'?'en-US':'zh-CN';
    const local=speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(utter.lang.slice(0,2)));
    const matched=local.filter(v=>v.lang.replace('_','-').toLowerCase()===utter.lang.toLowerCase());
    const voices=matched.length?matched:local;
    const voice=(identity.mint&&voices.find(v=>/\b(?:Kangkang|Yunxi|Yunyang|Yunfeng|David|Mark|Alex|Daniel|Guy|Eddy)\b|康康|云希|云扬|男声/i.test(v.name)))||voices[0];
    utter.pitch=identity.mint ? 1 : 1.16;
    utter.rate=identity.mint ? 1 : 1.06;
    if(voice)utter.voice=voice;
    reader=b;speaking=utter;b.textContent=record.lang==='en'?'Stop':'停止朗读';
    const done=()=>{if(speaking===utter){reader=speaking=null;b.textContent=b.dataset.label}};
    utter.onend=done;
    utter.onerror=()=>{if(speaking===utter){done();b.textContent=record.lang==='en'?'Retry voice':'朗读失败，重试'}};
    try{speechSynthesis.speak(utter)}catch{utter.onerror()}
  }
  function voice(input,lang){
    stop();
    show(lang==='en'?'Voice input':'语音输入');
    const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Recognition){
      body.append(el('p',lang==='en'?'This browser does not support voice recognition. Use the microphone on your keyboard.':'当前浏览器不支持网页语音识别。可使用系统键盘的语音输入，Windows 上可按 Win + H。'),
        button(lang==='en'?'Back to chat':'返回输入',()=>{modal.close();input.focus()},'nt-primary'));
      return;
    }
    const tr=(c,e)=>lang==='en'?e:c;
    const status=el('p',tr('点开始后才会请求麦克风权限。','Press Start to allow microphone access.'),'nt-status');
    status.setAttribute('role','status');
    const result=el('textarea');result.value=input.value;result.maxLength=input.maxLength;result.placeholder=tr('识别结果，可编辑','Edit transcript');result.setAttribute('aria-label',result.placeholder);
    const submit=button(tr('放入输入框','Use text'),()=>{
      const text=result.value.trim();
      modal.close();
      input.value=text.slice(0,input.maxLength);input.dispatchEvent(new Event('input'));input.focus();
    },'nt-primary');
    const start=button(tr('开始说话','Start'),()=>{
      if(recognizer){recognizer.stop();return}
      const speech=new Recognition();recognizer=speech;
      speech.lang=lang==='en'?'en-US':'zh-CN';speech.interimResults=true;speech.continuous=false;
      start.textContent=tr('结束录音','Stop');status.textContent=tr('正在听…','Listening…');
      const prefix=result.value.trim();
      speech.onresult=e=>{
        if(recognizer!==speech)return;
        result.value=(prefix+(prefix?' ':'')+Array.from(e.results,r=>r[0].transcript).join('')).slice(0,input.maxLength);
      };
      speech.onerror=e=>{status.textContent=e.error==='not-allowed'?tr('无法使用麦克风，请在浏览器中允许后重试。','Allow microphone access and retry.'):tr('未能识别，请重试或使用键盘输入。','Recognition failed. Retry or use the keyboard.')};
      speech.onend=()=>{
        if(recognizer!==speech)return;
        recognizer=null;start.textContent=tr('继续说话','Continue');
        if(status.textContent===tr('正在听…','Listening…'))status.textContent=tr('核对文字后再放入对话。','Check your transcript before sending.');
      };
      try{speech.start()}catch{speech.onerror({});speech.onend()}
    });
    body.append(el('p',tr('浏览器可能将语音发送给系统识别服务。本站不保存音频，文字由你核对后手动发送。','Your browser may use an online speech service. This site does not store audio. Review the text before sending.')),result,status,start,submit);
  }
  modal.addEventListener('close',()=>{
    const rec=recognizer;recognizer=null;if(rec)rec.abort();
    const video=body.querySelector('video');
    if(video){video.pause();video.removeAttribute('src');video.load()}
  });
  addEventListener('pagehide',()=>{stop();if(modal.open)modal.close()});
  function compare(action){
    if(!/^(0[1-9]|1\d|20)$/.test(action.shot))return;
    show('Android 与 iOS · 同屏对照','nt-wide');
    const grid=el('div','','nt-phones');
    const n=Number(action.shot), view=n<=6?'login':n<=10?'band':n<=15?'exercise':n<=18?'account':'sleep';
    let theme=action.theme==='night'?'night':'day';
    const toggle=button('',()=>{theme=theme==='day'?'night':'day';paint()});
    function paint(){
      grid.replaceChildren();
      for(const os of ['android','ios']){
        const name=os==='ios'?'iOS':'Android',path='/assets/cases/mochi/app/'+os+'-'+theme+'-'+action.shot+'.webp';
        const figure=el('figure'),link=newLink('',path),img=el('img');
        img.src=path;img.alt=name+' · '+action.shot;link.target='_blank';link.rel='noopener';link.append(img);
        const caption=newLink(name+' · 查看案例 →','/cases/mochi/?view='+view+'&platform='+os+'&theme='+theme+'&shot='+action.shot);
        figure.append(link,caption);grid.append(figure);
      }
      toggle.textContent=theme==='day'?'切换为夜间':'切换为日间';
    }
    paint();
    body.append(grid,el('p',n>=19?'睡前助眠和晨记沿用同一套夜景。':'两端交互设计稿，点击画面查看原图。'),toggle);
  }
  function play(action){
    if(!['stocking','transport'].includes(action.clip))return;
    show(action.clip==='transport'?'车辆出园与到站':'补货上架','nt-wide');
    const v=el('video');v.src='/assets/cases/linkflow/'+action.clip+'.mp4';v.controls=true;v.playsInline=true;v.muted=true;
    const fallback=el('p');
    v.onerror=()=>{if(v.hasAttribute('src'))fallback.textContent='暂时无法播放，可进入完整案例查看分步截图。'};
    body.append(v,fallback,newLink('查看所在章节 →',action.href));v.play().catch(()=>{});
  }
  const allowed=new Set(['choose_ip','navigate_to','show_screenshot','play_demo','compare_screens','generate_tour','configure_lab','export_report']);
  function clean(actions){
    return Array.isArray(actions)?actions.slice(0,4).filter(a=>a&&allowed.has(a.name)&&typeof a.title==='string'&&a.title.length<=128&&
      (a.name==='choose_ip' ? a.href==='/' :
        typeof a.href==='string'&&/^\/(?:dive\/|lab|cases\/(?:meeting|mochi|coding|linkflow)\/)(?:\?[a-z0-9,_=&-]{1,350})?$/.test(a.href))):[];
  }
  function render(record,node,dismiss,fresh,persist){
    const en=record.lang==='en';
    const items=clean(record.actions);
    if(items.length){
      const actions=el('div','','nt-actions');
      for(const action of items){
        const b=button(identity.label(action.title),()=>{
          stop();
          if(action.name==='choose_ip'){
            dismiss();
            document.querySelector('.ip-switch')?.click();
          }
          else if(action.name==='play_demo')play(action);
          else if(action.name==='compare_screens')compare(action);
          else if(action.name==='export_report'&&action.report&&location.pathname==='/lab'&&window.NieLab){
            dismiss();
            window.NieLab.exportReport(action.report);
          }else if(action.name==='configure_lab'&&!action.run&&window.NieLab){
            dismiss();
            const hint=({meeting:'会议核查',mochi:'睡眠回顾',linkflow:'货箱追踪',coding:'协作开发'})[action.project];
            window.NieLab.plan((hint?hint+'。':'')+record.q);
          }else{
            if(action.name==='configure_lab'&&!action.run&&!window.NieLab){
              try{
                sessionStorage.setItem('nie:plan-once',record.q.slice(0,500));
                dismiss();
                location.assign('/lab?project='+new URL(action.href,location.origin).searchParams.get('project'));
                return;
              }catch{}
            }
            dismiss();
            location.assign(action.href);
          }
        });
        b.dataset.action=action.name;actions.append(b);
      }
      node.append(actions);
    }
    const feedbackRow=el('div','','nt-feedback');
    const read=button(en?'Read aloud':'朗读',()=>speak(record,read));read.dataset.label=read.textContent;
    feedbackRow.append(read);
    const options=el('div');
    const thanks=()=>options.replaceChildren(el('span',en?'Feedback received':'谢谢反馈'));
    if(record.voted)thanks();
    else for(const [type,title] of [['helpful',en?'Useful':'有帮助'],['miss',en?'Missed':'没答到'],['wrong',en?'Wrong image':'图不对']]){
      const vote=button(title,async()=>{
        for(const b of options.querySelectorAll('button'))b.disabled=true;
        if(await feedback(record,type)){record.voted=true;thanks();persist()}
        else{vote.textContent=en?'Retry':'再次提交';for(const b of options.querySelectorAll('button'))b.disabled=false}
      });
      options.append(vote);
    }
    feedbackRow.append(options);node.append(feedbackRow);
    if(fresh&&storage.get('speak',true)==='1'&&document.querySelector('#nie-chat[open]'))speak(record,read);
  }
  function shortcuts(node,lang){
    const en=lang==='en',saved=resume(),row=el('div','','nt-links');
    const last=currentCase(saved.href);
    if(last&&last.href!==location.pathname+location.search){
      const link=newLink((en?'Continue · ':'继续看 · ')+(saved.title||projects[last.id]),last.href);
      link.className='nt-resume';row.append(link);
      const news=window.NieUpdates?.[last.id];
      if(news&&news[0]>saved.read)row.append(newLink((en?'Update · ':'新进展 · ')+news[2],'/workbench'));
    }
    const route=['ai','visual','all'].includes(saved.interest)?saved.interest:last?last.id:null;
    if(route)row.append(newLink(en?'Try my route':'我的推荐路线','/dive/?route='+route));
    const mapName=en ? (identity.mint?'Explore map':'Dive map') : identity.label('海底地图');
    row.append(newLink(mapName,'/dive/'),newLink(en?'Log':identity.label('潜航手记'),'/dive/?log=1'));
    node.replaceChildren(row);
  }
  if(window.NieLab&&location.pathname==='/lab'){
    try{
      const request=sessionStorage.getItem('nie:plan-once');
      sessionStorage.removeItem('nie:plan-once');
      if(request)window.addEventListener('load',()=>window.NieLab.plan(request),{once:true});
    }catch{}
  }
  window.NieNavigator={clean,render,settings,voice,stop,shortcuts};
})();
