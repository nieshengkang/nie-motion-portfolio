'use strict';
// Run in the source checkout before shipping copilot/. Only public text is
// copied. History source comments, raw screenshots and private data never enter
// the snapshot. At runtime editorial.cjs joins this to the released screens.
const fs=require('node:fs');
const path=require('node:path');

function snapshot(root=path.join(__dirname,'..')){
  const read=name=>fs.readFileSync(path.join(root,name),'utf8');
  const timeline=read('assets/bench.js');
  const stories=JSON.parse(read('stories.json'));
  const {knowledge}=JSON.parse(read('copilot/knowledge.json'));
  const items=[];
  // Read the data literal only; never execute a website script at build time.
  const cards=[...timeline.matchAll(/^\s*id:\s*'([a-z0-9-]+)',\s*name:\s*'([^']+)',\s*title:\s*'([^']+)'/gm)];
  for(const [i,match] of cards.entries()){
    const [,key,name,title]=match;
    const block=timeline.slice(match.index,cards[i+1]?.index);
    const intro=block.match(/^\s*intro:\s*'([^']+)'/m)?.[1];
    const history=block.match(/^\s*history:\s*\[([\s\S]*?)^\s*\]\s*$/m)?.[1]||'';
    const events=[...history.matchAll(/\[\s*'(\d{4}-\d{2}-\d{2})',\s*'([^']+)',\s*'([^']+)'\s*\]/g)].map(m=>m.slice(1));
    if(!intro||!events.length||events.length!==history.split(/\r?\n/).filter(x=>x.trim()&&!x.trim().startsWith('//')).length)
      throw Error('Check public timeline format for '+key);
    if(!stories[key]?.length)throw Error('Missing public case studies for '+key);
    const stack=knowledge.find(k=>k.active&&k.id===key+'-stack')?.body.split(/\n\s*\n/)[0]||'';
    items.push({key,name,title,intro,stack,events});
  }
  if(cards.length!==Object.keys(stories).length||new Set(items.map(p=>p.key)).size!==items.length)
    throw Error('Every case needs one public workbench timeline.');
  return {schema:1,projects:items};
}

function sync(){
  const result=snapshot();
  const dest=path.join(__dirname,'editorial.json');
  fs.writeFileSync(dest,JSON.stringify(result,null,2)+'\n','utf8');
  console.log('NIE public snapshot:',result.projects.length,'projects,',result.projects.reduce((n,p)=>n+p.events.length,0),'events.');
}
if(require.main===module)sync();
module.exports={snapshot,sync};
