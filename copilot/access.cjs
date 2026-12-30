'use strict';
const {scrypt,randomBytes,timingSafeEqual}=require('node:crypto');
const {promisify}=require('node:util');
const derive=promisify(scrypt);
const {fail,check}=require('./storage.cjs');
const random=()=>randomBytes(32).toString('hex');
async function makeHash(password,salt=random()){
  return salt+':'+(await derive(password,salt,48,{N:32768,r:8,p:1,maxmem:64*1024*1024})).toString('hex');
}
async function matches(password,record){
  if(!record||typeof password!=='string'||password.length>128)return false;
  const candidate=await makeHash(password,record.split(':')[0]);
  return candidate.length===record.length&&timingSafeEqual(Buffer.from(candidate),Buffer.from(record));
}
function createAccess(store,secure){
  const sessions=new Map(), windows=new Map();
  const name=secure?'__Host-nie_admin':'nie_admin_dev';
  const cookie=(sid,lifetime)=>name+'='+sid+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+lifetime+(secure?'; Secure':'');
  function limit(id,max,span=60000) {
    const now=Date.now();
    let w=windows.get(id);
    if(!w||now>=w.end){w={count:0,end:now+span};windows.set(id,w);}
    if(++w.count>max)fail('请求过于频繁，请稍后再试。',429);
  }
  function sid(req){return String(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith(name+'='))?.slice(name.length+1);}
  function cleanup(){
    const now=Date.now();
    for(const [k,v] of windows)if(now>=v.end)windows.delete(k);
    for(const [k,end] of sessions)if(now>=end)sessions.delete(k);
  }
  async function authorize(action,req,res,who,body){
    const token=sid(req);
    if(action==='login'){
      limit('login:'+who,8,10*60000);
      limit('login:total',32,60000);
      if(!await matches(body.password,store.get('password')))fail('密码错误或后台尚未初始化',401);
      const value=random();
      sessions.delete(token);
      sessions.set(value,Date.now()+8*3600000);
      res.setHeader('Set-Cookie',cookie(value,28800));
      return true;
    }
    if(!(sessions.get(token)>Date.now()))fail('请登录管理后台',401);
    if(action==='password'){
      limit('password:'+who,6,10*60000);
      check(await matches(body.password,store.get('password')),'原密码错误');
      check(typeof body.newPassword==='string'&&body.newPassword.trim().length>=14&&body.newPassword.length<=128&&body.newPassword!==body.password,'请输入 14 至 128 位新密码');
      store.put('password',await makeHash(body.newPassword));
      sessions.clear();
    }
    if(action==='logout'||action==='password'){
      sessions.delete(token);
      res.setHeader('Set-Cookie',cookie('',0));
      return true;
    }
    return false;
  }
  return {authorize,limit,cleanup};
}
module.exports={createAccess,makeHash};
