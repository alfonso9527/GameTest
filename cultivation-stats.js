// Shared by the cultivation screen and combat. No progress writes.
(function(root){
'use strict';
// 凱爾 Lv.1 正式五維（2026-12-11 使用者確認）；攻速精確為每秒 2.38 次。
const CHARACTER_BASE_STATS={"vanguard":{"hp":1250,"attack":180,"attackInterval":0.42,"moveSpeed":235,"dodgeSpeed":780},"defender":{"hp":2400,"attack":140,"attackInterval":0.55,"moveSpeed":235,"dodgeSpeed":780},"sniper":{"hp":1000,"attack":190,"attackInterval":0.48,"moveSpeed":235,"dodgeSpeed":780},"caster":{"hp":1100,"attack":230,"attackInterval":0.65,"moveSpeed":235,"dodgeSpeed":780},"medic":{"hp":1350,"attack":150,"attackInterval":0.48,"moveSpeed":235,"dodgeSpeed":780},"sun_wukong_great_sage":{"hp":1700,"attack":220,"attackInterval":0.48,"moveSpeed":235,"dodgeSpeed":780},"kyle":{"hp":1250,"attack":180,"attackInterval":1/2.38,"moveSpeed":235,"dodgeSpeed":780}};


const TIER_CAPS=[30,70,90,110,120];
const TIER_COSTS=[3,6,10,10]; // Fourth breakthrough cost is provisional.
const TIER_MULTIPLIERS=[1,1.1,1.2,1.3,2];
const TIER_GROWTH=[1,11,31,61,101];
const STARTER_MATERIALS=30;
const PROGRESS_PREFIX='bd-cultivation-v1:';
function tierAtLevel(level){return TIER_CAPS.findIndex(cap=>level<=cap)}

function grownStat(base,level){
 let value=base;
 for(let l=2;l<=level;l++){
  const tier=tierAtLevel(l);
  if(tier>0&&l===TIER_CAPS[tier-1]+1)value=Math.round(value*TIER_MULTIPLIERS[tier]);
  value+=TIER_GROWTH[tier];
  if(l===120)value+=120;
 }
 return value;
}
function numericStats(id,c={level:1,tier:0},bonus={}){const b=CHARACTER_BASE_STATS[id];if(!b)throw Error('角色能力資料不存在');const extra=k=>Number.isSafeInteger(bonus[k])&&bonus[k]>=0?bonus[k]:0;return {...b,hp:grownStat(b.hp,c.level)+extra('hp'),attack:grownStat(b.attack,c.level)+extra('attack'),attackSpeed:1/b.attackInterval}}

function loadProgress(user){
 const raw=localStorage.getItem(PROGRESS_PREFIX+user.id);
 if(raw===null)return {schema:2,materials:STARTER_MATERIALS,characters:{}};
 const p=JSON.parse(raw);
 if(!p||!Number.isSafeInteger(p.materials)||p.materials<0||!p.characters||typeof p.characters!=='object'||Array.isArray(p.characters))throw Error('培養資料格式錯誤');
 if(p.schema===undefined){
  const oldCaps=[30,70,90,120];
  for(const [id,c] of Object.entries(p.characters)){
   if(!c||!Number.isInteger(c.tier)||c.tier<1||c.tier>4||!Number.isInteger(c.level)||c.level<1||c.level>oldCaps[c.tier-1]||(c.tier>1&&c.level<oldCaps[c.tier-2]))throw Error('舊版培養資料格式錯誤');
   const level=c.tier>1?Math.max(c.level,oldCaps[c.tier-2]+1):c.level;
   p.characters[id]={level,tier:tierAtLevel(level)};
  }
  p.schema=2;
 }
 if(p.schema!==2)throw Error('不支援的培養資料版本');
 return p;
}
function characterProgress(p,id){
 const c=p.characters[id]||{level:1,tier:0};
 if(!Number.isInteger(c.level)||c.level<1||c.level>120||c.tier!==tierAtLevel(c.level))throw Error('角色培養資料格式錯誤');
 return c;
}

// 獨立角色試玩進度：不讀寫正式培養材料、收藏、圖鑑或編隊。
const KYLE_PREVIEW_PREFIX='bd-kyle-preview-v1:';
function loadKylePreviewProgress(user){
 const fresh={schema:2,materials:STARTER_MATERIALS,characters:{}};
 if(!user?.id)return fresh;
 const raw=localStorage.getItem(KYLE_PREVIEW_PREFIX+user.id);
 if(raw===null)return fresh;
 const p=JSON.parse(raw);
 if(p?.schema!==2||!Number.isSafeInteger(p.materials)||p.materials<0||p.materials>STARTER_MATERIALS||!p.characters||Object.keys(p.characters).some(id=>id!=='kyle'))throw Error('凱爾試玩資料格式錯誤');
 characterProgress(p,'kyle');return p;
}
function saveKylePreviewProgress(user,p){
 if(!user?.id)throw Error('請先登入');
 characterProgress(p,'kyle');
 if(p.schema!==2||!Number.isSafeInteger(p.materials)||p.materials<0||p.materials>STARTER_MATERIALS||Object.keys(p.characters).some(id=>id!=='kyle'))throw Error('凱爾試玩資料格式錯誤');
 localStorage.setItem(KYLE_PREVIEW_PREFIX+user.id,JSON.stringify(p));
}
function getBattleAccount(){
 const id=sessionStorage.getItem('bd-local-session-v1');
 if(!id)return null;
 const accounts=JSON.parse(localStorage.getItem('bd-local-accounts-v1')||'[]');
 if(!Array.isArray(accounts))throw Error('本機帳號資料格式錯誤');
 const user=accounts.find(a=>a&&a.id===id);
 if(!user)throw Error('登入資料已失效，請返回大廳重新登入');
 return user;
}
root.CultivationStats=Object.freeze({CHARACTER_BASE_STATS,TIER_CAPS,TIER_COSTS,TIER_MULTIPLIERS,TIER_GROWTH,STARTER_MATERIALS,PROGRESS_PREFIX,tierAtLevel,grownStat,numericStats,loadProgress,characterProgress,getBattleAccount,loadKylePreviewProgress,saveKylePreviewProgress});
})(globalThis);
