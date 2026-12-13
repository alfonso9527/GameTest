const {portraits,callSigns,hairColors}=BDCharacters.battleArt();
const $=id=>document.getElementById(id),cv=$('cv'),ctx=cv.getContext('2d'),W=90,H=90;
const stage=BDStages.get(new URLSearchParams(location.search).get('stage')),scene=BDStages.THEMES[stage.theme];
const weaknessTutorial=stage.id===BDStages.TUTORIAL_ID;
const kylePreview=weaknessTutorial||new URLSearchParams(location.search).get('kylePreview')==='1';
const kyleSwitchPreview=weaknessTutorial||kylePreview&&new URLSearchParams(location.search).get('kyleSwitchPreview')==='1';
const MAP_COLS=stage.cols,MAP_ROWS=stage.rows,MAP_WIDTH=MAP_COLS*W,MAP_HEIGHT=MAP_ROWS*H;
cv.width=MAP_WIDTH;cv.height=MAP_HEIGHT;
const routes=stage.routes,ground=new Set(stage.roads.map(p=>p.join(','))),high=new Set(),entry=routes[0][0];
const entries=routes.map(p=>p[0]),defenses=[...new Map(routes.map(p=>[p[p.length-1].join(','),p[p.length-1]])).values()];
const entryCells=new Set(entries.map(p=>p.join(','))),defenseCells=new Set(defenses.map(p=>p.join(',')));
const enemyPath=e=>routes[e.route??0]||routes[0];
$('stageTitle').textContent=stage.id+' · '+stage.name+' · '+MAP_COLS+'×'+MAP_ROWS;
const types=BDCharacters.battleTypes();

const BATTLE_CHARACTER_IDS=BDCharacters.ready().ids;
const KYLE_INDEX=BATTLE_CHARACTER_IDS.indexOf('kyle');
function isKyle(u){return !!u&&u.i===KYLE_INDEX}
// 角色頭像及戰鬥名稱已由 registry 按固定索引建立。
const BATTLE_BASE_TYPES=types.map((t,i)=>{const b=BDCharacters.get(BATTLE_CHARACTER_IDS[i]).stats;return {...t,level:1,tier:0,moveSpeed:b.moveSpeed,dodgeSpeed:b.dodgeSpeed}});
let battleStatsNotice='';
const KYLE_ART_DIR='assets/characters/kyle/';
const KYLE_ART_KEYS=['portrait','walk','attack','skill_frames','skill_fx_frames','dodge_frames'];
const KYLE_DODGE_FPS=18;
const KYLE_ART_VERSIONS={portrait:'2',walk:'2',attack:'ff786346',skill_frames:'439470d4',skill_fx_frames:'7e196ffd',dodge_frames:'5351c127'};
function kyleAssetURL(key){return KYLE_ART_DIR+key+'.webp?v='+KYLE_ART_VERSIONS[key]}
const KYLE_SKILL_FPS=12,KYLE_SKILL_RELEASE=3/KYLE_SKILL_FPS,KYLE_SKILL_DURATION=KYLE_SKILL_RELEASE+6/KYLE_SKILL_FPS;
const KYLE_SKILL_COOLDOWN=3; // 拔刀術正式冷卻：成功施放時起算。
const KYLE_SKILL_DAMAGE=1,KYLE_TRIPLE_COUNT=3,KYLE_SIX_COUNT=6,KYLE_TRIPLE_MULTIPLIER=2,KYLE_ULTIMATE_COOLDOWN=18;
const KYLE_SWITCH_BREAK_PERCENT=100; // 使用者正式確認：弱點強襲倍率為攻擊力 × 100%。
let kyleCast=null;
function hasKylePassive(u,tier){return isKyle(u)&&types[KYLE_INDEX].tier>=tier}
function kyleChargeMax(u){return hasKylePassive(u,1)?2:1}
function kyleChargePeriod(u){return moreCooldown(KYLE_SKILL_COOLDOWN,moreCount(u))}
function hasKyleAdditional(u,rank){return isKyle(u)&&(types[KYLE_INDEX].additionalRank||0)>=rank}
function kyleNow(u){return u?.kyleClock??clock}
function kyleFreeUltimate(u){return hasKyleAdditional(u,3)&&u.kyleEntryFreeUltimate===true}
function kyleBulletActive(){return !!kyleCast&&hero===kyleCast.owner&&hero.hp>0&&!ended&&(kyleCast.borrowed?kyleCast.bulletTime===true:hasKyleAdditional(hero,2))}
// 附加4：本場首次成功切入凱爾免換角CD；附加5：再免緊接的下一次成功換角。
function kyleSwitchCooldown(previous,incoming,now=clock){const k=roster?.[KYLE_INDEX];if(!k||!previous||!incoming||previous===incoming)return SWITCH_COOLDOWN;if(k.kyleNextSwitchFree){k.kyleNextSwitchFree=false;return 0}if(incoming===k&&hasKyleAdditional(k,4)&&!k.kyleFirstSwitchUsed){k.kyleFirstSwitchUsed=true;if(hasKyleAdditional(k,5))k.kyleNextSwitchFree=true;return 0}return SWITCH_COOLDOWN}
function syncKyleCharges(u,now=kyleNow(u)){
 const max=kyleChargeMax(u),period=kyleChargePeriod(u);if(!Number.isInteger(u.kyleCharges))u.kyleCharges=max;
 if(Number.isFinite(u.kyleRechargeAt)&&now+1e-9>=u.kyleRechargeAt){const gained=1+Math.floor(Math.max(0,now-u.kyleRechargeAt+1e-9)/period);u.kyleCharges=Math.min(max,u.kyleCharges+gained);u.kyleRechargeAt=u.kyleCharges<max?u.kyleRechargeAt+gained*period:null}
 return u.kyleCharges;
}
function kyleChargeCooldown(u,now=kyleNow(u)){if(!u)return 0;syncKyleCharges(u,now);return Number.isFinite(u.kyleRechargeAt)?Math.max(0,u.kyleRechargeAt-now):0}
function spendKyleCharge(u,now=kyleNow(u),random=Math.random){if(syncKyleCharges(u,now)<=0)return false;u.kyleCharges--;if(!Number.isFinite(u.kyleRechargeAt))u.kyleRechargeAt=now+kyleChargePeriod(u);const n=moreCount(u);if(n>=5){u.moreFirstSkills??=new Set();const eligible=n===10?!u.moreFirstSkills.has('K'):u.moreFirstSkills.size===0;u.moreFirstSkills.add('K');if(eligible&&random()<moreChance(n)){u.kyleCharges=Math.min(kyleChargeMax(u),u.kyleCharges+1);if(u.kyleCharges===kyleChargeMax(u))u.kyleRechargeAt=null;u.moreFlashUntil=clock+2;u.moreLastSkill='K'}}return true}
function kyleUltimateName(u){return hasKylePassive(u,2)?'六重拔刀術':'三重拔刀術'}
function kyleUltimateCooldown(u,now=kyleNow(u)){return hasKylePassive(u,4)&&!kyleFreeUltimate(u)?Math.max(0,(u.kyleUltimateReadyAt||0)-now):0}
function kyleUltimateSpent(u){return !hasKylePassive(u,4)&&!!u.kyleUltimateUsed}
function kyleUltimateUnavailable(u){return kyleUltimateSpent(u)||kyleUltimateCooldown(u)>1e-9}
const kyleArt={ready:false,images:{},urls:[]};
// 正式與獨立試玩皆使用凱爾自己的索引與素材。
function loadKyleImage(key,src){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>{
   const expected=key==='portrait'?[1086,1448]:key.endsWith('_frames')?[3072,512]:[2048,682];
   if(img.naturalWidth!==expected[0]||img.naturalHeight!==expected[1])return reject(Error(key+' 圖片尺寸不符'));
   resolve(img);
  };
  img.onerror=()=>reject(Error(key+' 圖片載入失敗'));
  img.src=src;
 });
}
async function installKyleArt(sources,urls=[]){
 const images=await Promise.all(KYLE_ART_KEYS.map(key=>loadKyleImage(key,sources[key])));
 for(const url of kyleArt.urls)URL.revokeObjectURL(url);
 kyleArt.urls=urls;kyleArt.images=Object.fromEntries(KYLE_ART_KEYS.map((key,i)=>[key,images[i]]));
 kyleArt.ready=true;portraits[KYLE_INDEX]=sources.portrait;
 $('kyleArtStatus').textContent='素材已載入：立繪、移動、普攻、獨立拔刀術／斬擊波及閃避六幀。';
 $('kyleArtButton').textContent='凱爾素材 ✓';
 if(kylePreview){$('battleStatsStatus').textContent='凱爾素材就緒 · 按開始作戰 · WASD / J / K / L / Shift';if(!phase&&!hero)autoDeployKyle()}
 ui();
}
async function importKyleArt(file){
 if(file.size>3000000)throw Error('素材包過大');
 const pack=JSON.parse(await file.text());
 const renderPack=typeof pack.skill_frames==='string'&&typeof pack.skill_fx_frames==='string'&&typeof pack.dodge_frames==='string';
 if(!renderPack&&(pack.schema!==1||pack.character!=='kyle'))throw Error('不是凱爾素材包');
 const sources={},urls=[];
 try{
  for(const key of KYLE_ART_KEYS){
   const value=renderPack?(pack[key]?'data:image/webp;base64,'+pack[key]:null):pack.images?.[key];
   if(value==null&&(renderPack||key.endsWith('_frames'))){sources[key]=kyleAssetURL(key);continue}
   if(typeof value!=='string'||!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error(key+' 格式錯誤');
   const raw=atob(value.slice(value.indexOf(',')+1));
   if(raw.slice(0,4)!=='RIFF'||raw.slice(8,12)!=='WEBP')throw Error(key+' 非 WebP');
   const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
   const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
   urls.push(url);sources[key]=url;
  }
  await installKyleArt(sources,urls);
 }catch(err){for(const url of urls)URL.revokeObjectURL(url);throw err}
}
// 獨立試玩才自動部署：用既有合法道路判定，仍需玩家按開始作戰。
function autoDeployKyle(){
 if(!kylePreview||!kyleArt.ready||phase||hero)return false;
 const route=routes[0],mid=Math.floor(route.length/2);
 const candidates=[...route.slice(mid),...route.slice(0,mid),...stage.roads];
 for(const [col,row] of candidates){
  const p={x:col*W+W/2,y:row*H+H/2};
  if(valid(p)&&deployCharacter(KYLE_INDEX,p)){message(kyleSwitchPreview?'凱爾已部署；開始作戰後 Tab 切換壁壘，再切回凱爾測試弱點強襲。':'凱爾已部署，按開始作戰即可測試移動、普攻、拔刀術、三重拔刀術及閃避。');return true}
 }
 $('battleStatsStatus').textContent='凱爾素材就緒 · 本關無合法部署點';
 return false;
}
function initKylePreview(){
 if(!kylePreview&&!battleSquad.includes(KYLE_INDEX)&&!battleSquad.some(index=>Object.values(types[index].borrowedSkills||{}).some(s=>s.id==='kyle')))return;
 const dialog=$('kyleArtDialog'),input=$('kyleArtFile'),button=$('kyleArtButton');
 button.hidden=false;
 if(kylePreview){$('returnLobby').href=weaknessTutorial?'stage-select.html?v=35':'index.html?v=1.24&kylePreview=1#training/kyle/level';$('returnLobby').textContent=weaknessTutorial?'返回選關':'返回凱爾培養'}
 button.onclick=()=>dialog.showModal();$('kyleArtClose').onclick=()=>dialog.close();
 input.onchange=async()=>{
  if(!input.files?.[0])return;
  input.disabled=true;
  try{await importKyleArt(input.files[0]);dialog.close()}
  catch(err){$('kyleArtStatus').textContent='匯入失敗：'+err.message}
  finally{input.disabled=false;input.value=''}
 };
 input.disabled=true;
 installKyleArt(Object.fromEntries(KYLE_ART_KEYS.map(key=>[key,kyleAssetURL(key)])))
 .catch(err=>{$('battleStatsStatus').textContent='凱爾素材載入失敗：'+err.message;$('kyleArtStatus').textContent='正式素材載入失敗：'+err.message;button.textContent='凱爾素材異常';if(kylePreview&&!dialog.open)dialog.showModal()})
 .finally(()=>{input.disabled=false});
}
// 普攻／移動沿用原圖；拔刀術及閃避使用分離後的 512×512 獨立幀，原始檔另行保留。
function drawKyleSprite(x,y,angle,u,scale){
 if(!kyleArt.ready)return false;
 const elapsed=u?clock-u.anim:Infinity;
 const visualCast=u?.clone?(u.borrowedKyleCasts?.at(-1)||u.kyleCast):kyleCast?.owner===u?kyleCast:null;
 const skillElapsed=visualCast?visualCast.elapsed%KYLE_SKILL_DURATION:Infinity;
 const dodgeElapsed=u?clock-(u.dodgeAnim??-100):Infinity;
 const dodging=dodgeElapsed>=0&&dodgeElapsed<6/KYLE_DODGE_FPS;
 const skill=!dodging&&skillElapsed>=0&&skillElapsed<6/KYLE_SKILL_FPS;
 const attacking=!dodging&&!skill&&elapsed>=0&&elapsed<6/24;
 const walking=!dodging&&!skill&&!attacking&&!!u?.walk;
 const action=dodging?'dodge_frames':skill?'skill_frames':walking?'walk':'attack';
 const frame=dodging?Math.min(5,Math.floor(dodgeElapsed*KYLE_DODGE_FPS)):skill?Math.min(5,Math.floor(skillElapsed*KYLE_SKILL_FPS)):attacking?Math.min(5,Math.floor(elapsed*24)):walking?Math.floor(Math.max(0,clock-(u.walkStart??clock))*12)%6:0;
 const img=kyleArt.images[action],left=Math.round(frame*img.width/6),right=Math.round((frame+1)*img.width/6);
 const ratio=72/(2048/6),prepared=action.endsWith('_frames');
 const facing=skill?visualCast.facing:dodging?(u.dodgeFacing??staffFacing(u)):(u?.spriteFacing??(Math.cos(angle)<0?-1:1));
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale*facing,scale);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(img,left,0,right-left,img.height,prepared?-256*ratio:-36,20-(prepared?400:505)*ratio,(right-left)*ratio,img.height*ratio);
 ctx.restore();return true;
}
// 正式確認：拔刀術 100% ATK；三重拔刀術每段 200% ATK，三段共 600%。
function kyleSkillTiles(u,facing=staffFacing(u),depthMax=hasKyleAdditional(u,1)?3:2){
 const c=Math.floor(u.x/W),r=Math.floor(u.y/H),tiles=[];
 for(let depth=1;depth<=depthMax;depth++)for(let dy=-1;dy<=1;dy++){
  const x=c+depth*facing,y=r+dy;
  if(x>=0&&x<MAP_COLS&&y>=0&&y<MAP_ROWS)tiles.push([x,y]);
 }
 return tiles;
}
function startKyleSkill(u,triple=false){
 if(kyleCast||!kyleArt.ready||!u||u.hp<=0||u.retired||u.dodge>0)return false;
 if(triple?kyleUltimateUnavailable(u):!spendKyleCharge(u))return false;
 const facing=staffFacing(u),count=triple?(hasKylePassive(u,2)?KYLE_SIX_COUNT:KYLE_TRIPLE_COUNT):1;
 kyleCast={owner:u,start:clock,elapsed:0,depth:hasKyleAdditional(u,1)?3:2,facing,col:Math.floor(u.x/W),row:Math.floor(u.y/H),tiles:kyleSkillTiles(u,facing),count,hitsDone:0,multiplier:KYLE_SKILL_DAMAGE*(triple?KYLE_TRIPLE_MULTIPLIER:1),breakWeakness:hasKylePassive(u,3),name:triple?kyleUltimateName(u):'拔刀術'};
 u.walk=0;
 if(triple){const free=kyleFreeUltimate(u);u.kyleEntryFreeUltimate=false;if(hasKylePassive(u,4))u.kyleUltimateReadyAt=free?kyleNow(u):kyleNow(u)+KYLE_ULTIMATE_COOLDOWN;else u.kyleUltimateUsed=true;message(kyleCast.name+' · 施放中'+(free?'｜首次施放無冷卻':''))}
 return true;
}
function updateKyleSkill(dt){
 const c=kyleCast;if(!c)return;
 if(hero!==c.owner||hero.hp<=0||hero.retired||ended){kyleCast=null;return}
 if(!advanceKyleCast(c,dt))kyleCast=null;
}
function advanceKyleCast(c,dt){
 c.elapsed+=dt;const age=c.elapsed;
 // 每段各自檢查當下的敵人所在格；跨越動畫時間點時亦不漏判或重判。
 while(c.hitsDone<c.count&&age+1e-9>=c.hitsDone*KYLE_SKILL_DURATION+KYLE_SKILL_RELEASE){
  c.hitsDone++;
  const tiles=new Set(c.tiles.map(p=>p.join(',')));let hits=0,broken=0;
  for(const e of enemies){
   if(e.hp<=0||!canTargetEnemy(c.owner,e))continue;
   const [x,y]=pos(e);
   if(!tiles.has(Math.floor(x/W)+','+Math.floor(y/H)))continue;
   if(c.breakWeakness){const n=breakEnemyWeakness(c.owner,e,1,c.multiplier*100);broken+=n;if(n)burst(x,y,'#ff555f',25)}
   if(e.hp>0)dealEnemyDamage(c.owner,e,types[c.owner.i].atk*c.multiplier);hits++;
  }
  if(!c.owner.clone)message(c.name+(c.count>1?' '+c.hitsDone+'/'+c.count:'')+' · 命中 '+hits+' 名敵人'+(c.breakWeakness?'｜擊破 '+broken+' 個弱點':''));
 }
 return age+1e-9<c.count*KYLE_SKILL_DURATION;
}
function drawKyleSkillWave(c=kyleCast){
 if(!c)return;
 const elapsed=c.elapsed%KYLE_SKILL_DURATION-KYLE_SKILL_RELEASE;
 if(elapsed<0||elapsed>=6/KYLE_SKILL_FPS)return;
 const img=kyleArt.images.skill_fx_frames;if(!img)return;
 const f=Math.min(5,Math.floor(elapsed*KYLE_SKILL_FPS)),left=Math.round(f*img.width/6),right=Math.round((f+1)*img.width/6);
 const x=(c.col+(c.facing>0?1:-c.depth))*W,y=(c.row-1)*H;
 ctx.save();
 ctx.beginPath();
 for(const [tx,ty] of c.tiles)ctx.rect(tx*W,ty*H,W,H);
 ctx.clip();
 ctx.fillStyle='rgba(100,180,255,.10)';
 for(const [tx,ty] of c.tiles)ctx.fillRect(tx*W,ty*H,W,H);
 ctx.translate(x+c.depth*W/2,y+1.5*H);ctx.scale(c.facing,1);ctx.imageSmoothingEnabled=true;
 const scale=Math.min(2*W/452,3*H/408),dh=img.height*scale,dw=(right-left)*scale*c.depth/2;
 ctx.drawImage(img,left,0,right-left,img.height,-dw/2,-dh/2,dw,dh);
 ctx.restore();
}
function wukongAdditionalRank(p,id){const n=p?.additional?.[id]?.rank;return Number.isInteger(n)?Math.max(0,Math.min(5,n)):0}
function hasAdditional(u,rank){return !!u&&u.i===5&&(types[5].additionalRank||0)>=rank}
function staffCooldown(u){return STAFF_COOLDOWN-(hasAdditional(u,1)?3:0)}
function seaCooldown(u){return SEA_STAFF_COOLDOWN-(hasAdditional(u,2)?3:0)}
function bindDuration(u){return hasAdditional(u,3)?15:BIND_DURATION}
function cloneDuration(u){return hasAdditional(u,4)?30:CLONE_DURATION}
function cloneCooldown(u){return CLONE_COOLDOWN-(hasAdditional(u,4)?20:0)}
function healReserveWukong(killer){
 if(!killer)return 0;let healed=0;
 for(const u of roster||[]){if(u===hero||u.retired||u.hp<=0||killer.i===u.i)continue;
  const enabled=hasAdditional(u,5)||Object.values(types[u.i].borrowedSkills||{}).some(s=>s.id==='sun_wukong_great_sage'&&s.key==='L'&&s.giantRescue);
  if(!enabled)continue;const old=u.hp;u.hp=Math.min(types[u.i].hp,old+types[u.i].hp*.001);healed+=u.hp-old;
 }return healed;
}

// 多做: validate actual inventory and equipped slots; never use preview data.
function doMoreCount(raw,id){
 const inv=raw?.inventory?.do_more??raw;
 const copies=Number.isInteger(inv?.copies)?Math.max(0,Math.min(10,inv.copies)):0;
 const slots=raw?.loadouts?.[id];
 return Array.isArray(slots)?Math.min(copies,slots.slice(0,10).filter(v=>v==='do_more').length):0;
}
function moreCooldown(base,count){return Math.ceil(base*(100-5*Math.max(0,Math.min(10,count)))/100)}
function moreCount(u){return u&&!u.clone?types[u.i].doMoreCount||0:0}
function moreChance(count){return count>=10?1:count>=7?.6:count>=5?.2:0}
const MORE_FIELDS={K:'skillCd',U:'seaStaffCd',I:'bindCd',O:'cloneCd'};
function applyMoreCooldown(u,key,base,random=Math.random){
 const field=MORE_FIELDS[key];if(!field)return false;
 const count=moreCount(u);u[field]=moreCooldown(base,count);
 if(u.clone||count<5)return false;
 u.moreFirstSkills??=new Set();
 const eligible=count===10?!u.moreFirstSkills.has(key):u.moreFirstSkills.size===0;
 u.moreFirstSkills.add(key);
 if(!eligible||random()>=moreChance(count))return false;
 u[field]=0;u.moreFlashUntil=clock+2;u.moreLastSkill=key;return true;
}
function updateMoreUI(){
 const u=hero,el=$('moreStatus'),n=moreCount(u);el.hidden=!n;if(!n)return;
 const fields=(u.i===5?['K','U','I','O']:['K',...Object.keys(types[u.i].borrowedSkills||{})]).filter(k=>!['passive','ultimate'].includes(types[u.i].borrowedSkills?.[k]?.kind));
 const used=u.moreFirstSkills?.size||0,remaining=n===10?fields.filter(k=>!u.moreFirstSkills?.has(k)).length:n>=5&&!used?1:0;
 el.textContent='多做 '+n+' 顆 · CD −'+n*5+'%'+(n>=5?' · 首次刷新剩 '+remaining+' 次':'')+(clock<(u.moreFlashUntil??0)?' · '+u.moreLastSkill+' 已刷新！':'');
}


let battleSquad=[],battleEntryBlocked=false;
const {battleSquadIndices}=BDSquad;
function battleOwnedCharacters(account){const key='bd-owned-characters-v1:'+account.id,raw=localStorage.getItem(key),owned=raw===null?[...BDCharacters.ready().starters]:JSON.parse(raw);if(!Array.isArray(owned))throw Error('收藏格式錯誤');const grant='bd-test-kyle-granted-v1:'+account.id;if(localStorage.getItem(grant)!=='1'){if(!owned.includes('kyle')){owned.push('kyle');localStorage.setItem(key,JSON.stringify(owned))}localStorage.setItem(grant,'1')}return owned}
function loadBattleSquad(account){
 const ids=BATTLE_CHARACTER_IDS;
 if(!account)return ids.slice(0,6).map((_,i)=>i);
 try{
  const raw=localStorage.getItem('bd-squad-v1:'+account.id),owned=battleOwnedCharacters(account);
  return battleSquadIndices(raw===null?[]:JSON.parse(raw),Array.isArray(owned)?owned:[],ids);
 }catch(err){console.warn('編隊資料讀取失敗',err);return []}
}

let codexBattleAccount=null,codexKills=Object.create(null),codexSettled=false;
const codexTrial=kylePreview||new URLSearchParams(location.search).get('trial')==='1';
const rewardTrial=codexTrial||new URLSearchParams(location.search).has('addPreview');let rewardSettlement=null;
function characterAttachments(progress,owned,shared,host,squad=[]){const raw=progress?.additional?.[host],rank=wukongAdditionalRank(progress,host),seen=new Set(),skills={},bonus={hp:0,attack:0};for(const [key,req] of [['U',1],['I',3],['O',5]]){const v=raw?.slots?.[key],id=v?.id;if(rank<req||!id||id===host||!owned.includes(id)||seen.has(id)||!BATTLE_CHARACTER_IDS.includes(id)||BDAttachmentSkills.sameSquad(squad,host,id))continue;let c;try{c=shared.characterProgress(progress,id)}catch{continue}if(c.level!==120||c.tier!==4)continue;seen.add(id);const b=shared.numericStats(id,c);bonus.hp+=b.hp;bonus.attack+=b.attack;const selected=BDAttachmentSkills.resolve(v,progress);if(selected)skills[key]=selected}return {bonus,skills}}
function syncBattleStats(){
 if(kylePreview){
  const shared=globalThis.CultivationStats;let c={level:1,tier:0},b=null,error=null,addRank=0;
  try{if(!weaknessTutorial){const user=shared.getBattleAccount(),p=shared.loadKylePreviewProgress(user);c=shared.characterProgress(p,'kyle');const rank=p.additional?.kyle?.rank;addRank=Number.isInteger(rank)?Math.max(0,Math.min(5,rank)):0}b=shared.numericStats('kyle',c)}catch(err){error=err;c={level:1,tier:0};addRank=0;try{b=shared.numericStats('kyle',c)}catch{}}
  Object.assign(types[KYLE_INDEX],BATTLE_BASE_TYPES[KYLE_INDEX],b?{hp:b.hp,atk:b.attack,rate:b.attackInterval,moveSpeed:b.moveSpeed,dodgeSpeed:b.dodgeSpeed}:{hp:1250,atk:180,rate:1/2.38,moveSpeed:235,dodgeSpeed:780},{name:'動畫試玩',skill:'拔刀術',level:c.level,tier:c.tier,additionalRank:addRank,doMoreCount:0,borrowedSkills:{}});
  if(weaknessTutorial)Object.assign(types[1],BATTLE_BASE_TYPES[1]);
  codexBattleAccount=null;battleSquad=kyleSwitchPreview?[KYLE_INDEX,1]:[KYLE_INDEX];
  $('battleStatsStatus').textContent='凱爾 Lv.'+c.level+' · N 一般／正式五維'+(error?' · 培養讀取失敗':'')+' · 不計圖鑑';
  battleStatsNotice='正在載入凱爾原圖；WASD 移動、J 普攻、K 拔刀術、L '+(c.tier>=2?'六重拔刀術':'三重拔刀術')+'、Shift 閃避。';
  return;
 }
 let snapshot=BATTLE_BASE_TYPES,account=null,error=null,attachmentConflicts=[];
 const previewParam=new URLSearchParams(location.search).get('addPreview'),preview=/^[0-5]$/.test(previewParam??'')?Number(previewParam):null;
 try{
  const shared=globalThis.CultivationStats;
  if(!shared)throw Error('共用能力模組未載入');
  account=shared.getBattleAccount();
  const progress=account?shared.loadProgress(account):{characters:{}};
  const codexBonus=BDEnemyCodex.bonus(account);const owned=account?battleOwnedCharacters(account):[];battleSquad=loadBattleSquad(account);const squadIds=battleSquad.map(i=>BATTLE_CHARACTER_IDS[i]);attachmentConflicts=BDAttachmentSkills.squadConflicts(progress,owned,squadIds,shared.characterProgress);
  let traitData={};if(account){try{traitData=JSON.parse(localStorage.getItem('bd-traits-v1:'+account.id)||'{}')}catch(err){console.warn('特性資料讀取失敗',err)}}
  snapshot=BATTLE_CHARACTER_IDS.map((id,i)=>{
   const c=shared.characterProgress(progress,id),a=characterAttachments(progress,owned,shared,id,squadIds),b=shared.numericStats(id,c,codexBonus);
   return {...BATTLE_BASE_TYPES[i],hp:b.hp+a.bonus.hp,atk:b.attack+a.bonus.attack,rate:b.attackInterval,moveSpeed:b.moveSpeed,dodgeSpeed:b.dodgeSpeed,level:c.level,tier:c.tier,additionalRank:wukongAdditionalRank(progress,id),doMoreCount:doMoreCount(traitData,id),borrowedSkills:a.skills};
  });
 }catch(err){error=err}
 codexBattleAccount=error?null:account;
 if(error)battleSquad=loadBattleSquad(account);
 snapshot.forEach((t,i)=>Object.assign(types[i],{additionalRank:0,doMoreCount:0,borrowedSkills:{}},t));if(preview!==null)types[5].additionalRank=preview;
 const status=$('battleStatsStatus');
 status.textContent=(error?'培養讀取失敗 · 基礎數值':account?'培養數值已同步':'未登入 · 基礎數值')+(preview!==null?' · 附加測試 '+preview:'')+(attachmentConflicts.length?' · 同隊附加衝突 '+attachmentConflicts.length+' 槽停用':'');
 status.style.color=error||attachmentConflicts.length?'#f0a2a2':'#83dfcc';
 battleStatsNotice=error?'培養資料讀取失敗：'+(error.message||'請返回大廳重新登入')+'。目前使用基礎數值。':attachmentConflicts.length?'同隊附加衝突：'+attachmentConflicts.map(x=>callSigns[BATTLE_CHARACTER_IDS.indexOf(x.host)]+' '+x.key+' ← '+callSigns[BATTLE_CHARACTER_IDS.indexOf(x.source)]).join('；')+'。這些附加的技能及能力加成暫停。':'';
}

let staffCast=null,seaStaffCast=null,clones=[],cloneActions=[];
const SWITCH_COOLDOWN=weaknessTutorial?1:3;let switchReadyAt=0;
let roster, hero, enemies, fx, queue, wave, life, kills, phase, paused, ended, clock, spawn, nextWave, ultimateUsed, drag, hover, speed, refresh=0;
const BULLET_TIME=.12;
let touchX=0,touchY=0,touchAttackHeld=false,selectedUnit=null,joystickPointer=null,attackPointer=null,tacticalOpen=false;
const keys=new Set(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let tutorialBroken=0,tutorialDamage=0,tutorialRecovered=false,tutorialBreakAchieved=false,tutorialFailure='';
function updateWeaknessLesson(){
 if(!weaknessTutorial)return;
 const l=BDStages.TUTORIAL_LESSONS[Math.max(0,wave-1)];$('weaknessLesson').hidden=false;
 const set=(id,v)=>{const el=$(id);if(el.textContent!==v)el.textContent=v};
 set('weaknessLessonTitle','TR-01 · '+(wave||1)+'/4 '+l.title);
 set('weaknessLessonHint',phase?l.hint:'固定 Lv.1 凱爾與壁壘。開始作戰後依提示換角（手機點戰術，再點角色與地面）。');
 const protectedEnemy=enemies.find(e=>e.hp>0&&weaknessProtected(e));const fullyBrokenEnemy=enemies.find(e=>e.hp>0&&Number.isFinite(e.weaknessFullyBrokenUntil));const windowText=protectedEnemy?'｜弱點保護 '+Math.ceil(protectedEnemy.weaknessProtectedUntil-clock)+'秒':fullyBrokenEnemy?'｜擊殺窗口 '+Math.ceil(Math.max(0,fullyBrokenEnemy.weaknessFullyBrokenUntil-clock))+'秒':'';
 set('weaknessLessonProgress',phase?'本波擊破 '+tutorialBroken+'/'+l.required+'｜弱點傷害 '+Math.round(tutorialDamage)+windowText+(wave===4?(enemies.some(e=>enemyConcealed(e))?'｜魚妖隱匿中':'｜等待現身或已現身'):'')+(l.recovery?'｜恢復示範 '+(tutorialRecovered?'完成':'未完成'):'')+(wave>0&&tutorialWavePassed()?'｜目標達成，清除怪物':''):'不消耗資源、不計圖鑑');
}
function tutorialWavePassed(){if(!weaknessTutorial)return true;const l=BDStages.TUTORIAL_LESSONS[wave-1];return (tutorialBreakAchieved||tutorialBroken>=l.required)&&(!l.recovery||tutorialRecovered)}
function message(s){$('status').textContent=s}
function guardFormalBattle(){if(codexTrial||new URLSearchParams(location.search).has('addPreview'))return false;let account;try{account=CultivationStats.getBattleAccount()}catch(e){battleEntryBlocked=true;BDSquadGuard.block({title:'無法讀取帳號',message:e.message,conflicts:[]});return true}if(!account)return false;const problem=BDSquadGuard.issue(account);battleEntryBlocked=!!problem;if(problem)BDSquadGuard.block(problem);return battleEntryBlocked}
function reset(){battleEntryBlocked=false;tutorialBroken=tutorialDamage=0;tutorialRecovered=false;tutorialBreakAchieved=false;tutorialFailure='';kyleCast=null;syncBattleStats();guardFormalBattle();rewardSettlement=BDStageRewards.createSettlement(stage,codexBattleAccount,{trial:rewardTrial});$('rewardResult').replaceChildren();codexKills=Object.create(null);codexSettled=false;roster=types.map((t,i)=>({i,hp:t.hp,dir:0,dx:1,dy:0,cd:0,skillCd:0,kyleCharges:i===KYLE_INDEX&&t.tier>=1?2:1,kyleRechargeAt:null,kyleUltimateUsed:false,kyleUltimateReadyAt:0,kyleClock:0,kyleEntryFreeUltimate:false,kyleFirstSwitchUsed:false,kyleNextSwitchFree:false,seaStaffCd:0,bindCd:0,cloneCd:0,moreFirstSkills:new Set(),moreFlashUntil:0,moreLastSkill:'',giantUsed:false,giantEnded:false,giantUntil:0,giantStart:0,giantGrowthElapsed:0,returnReady:false,returnUsed:false,retired:false,dodgeCd:0,dodge:0,dodgeInvulnUntil:-1,dodgeHits:new Set(),diamondShield:(i===5&&t.tier>=2||BDAttachmentSkills.hasPassive(t.borrowedSkills,'sun_wukong_great_sage',2))?t.hp:0,borrowedUltimateUsed:{},debuffs:{},shield:0,anim:-10,walk:0}));hero=null;enemies=[];enemyDeathVisuals=[];catSpawned=snakeSpawned=bearSpawned=0;reportEnemyArt();fx=[];queue=[];staffCast=null;seaStaffCast=null;clones=[];cloneActions=[];wave=0;life=stage.life;kills=0;phase=paused=ended=tacticalOpen=false;clock=nextWave=switchReadyAt=0;spawn=[];ultimateUsed=false;drag=hover=null;speed=1;keys.clear();selectedUnit=null;clearTouchControls();$('dragGhost').style.display='none';$('overlay').style.display='none';$('pause').textContent='暫停';$('speed').textContent='1×';message(battleStatsNotice||(battleSquad.length?'拖曳一名角色至戰場，再開始作戰。':'編隊為空，請返回大廳編入至少一名角色。'));if(kylePreview&&kyleArt.ready){$('battleStatsStatus').textContent='凱爾素材就緒 · 按開始作戰 · WASD / J / K / L / Shift';autoDeployKyle()}ui()}
// 與培養頁 CARD_RARITY_FRAMES 共用相同資產及輪廓參數；不繪製名稱與數值。
const BATTLE_CARD_FRAMES={"N":{"src":"assets/ui/card_frames/card_frame_N.png","label":"一般","w":199,"h":282,"opening":"M16 42 L31 54 L58 29 L48 17 H181 L187 24 V247 L169 269 H37 L16 248 Z","outer":"M8 17 L30 2 L49 8 H179 L194 19 L194 262 L182 278 H20 L8 264 V43 L4 29 Z","art":[16,17,171,252]},"MY":{"src":"assets/ui/card_frames/card_frame_MY.png","label":"神話","w":225,"h":320,"opening":"M21 71 L41 84 L76 53 L62 39 H96 L114 49 L134 39 H203 L204 148 C191 153 188 165 174 170 C158 183 140 180 123 193 C111 204 107 215 94 217 C71 219 51 229 21 251 Z","outer":"M7 39 L12 28 L25 24 L18 13 L29 19 L24 5 L51 13 L72 25 L83 22 L96 25 L96 12 L108 23 L115 0 L124 23 L136 13 L132 27 L148 22 L161 15 L190 5 L201 5 L184 20 L207 23 L221 17 L217 37 L214 56 L214 229 L218 245 L218 270 L210 288 L215 298 L199 304 L176 304 L151 305 L130 307 L115 319 L100 307 L73 304 L50 303 L30 304 L16 298 L11 287 L16 269 L9 250 L12 227 L12 156 L9 147 L13 135 L13 80 L7 56 Z","art":[20,38,185,246]}};
const BATTLE_CARD_RARITIES=BDCharacters.ready().rarities;
// 編隊／培養頁同款名字牌；只繪製姓名，不繪製定位、等級或血量。
function battleCardNamePlate(i,prefix){
 const c={id:BATTLE_CHARACTER_IDS[i],rarity:BATTLE_CARD_RARITIES[BATTLE_CHARACTER_IDS[i]],name:callSigns[i]};
 const escapeSvg=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 function svgNode(tag,attrs={}){return {tag,attrs,children:[],textContent:'',append(...nodes){this.children.push(...nodes)}}}
 function serialize(n){return '<'+n.tag+Object.entries(n.attrs).map(([k,v])=>' '+k+'="'+escapeSvg(v)+'"').join('')+'>'+escapeSvg(n.textContent)+n.children.map(serialize).join('')+'</'+n.tag+'>'}
 const CARD_RARITY_STYLES={
 N:{label:'一般',edge:'#548fdf',bright:'#b3dbff',base:'#111d30'},
 R:{label:'稀有',edge:'#9470d2',bright:'#e1c8ff',base:'#211830'},
 SR:{label:'珍寶',edge:'#e3933c',bright:'#ffe1ac',base:'#302014'},
 SSR:{label:'傳說',edge:'#d85559',bright:'#ffc4c1',base:'#30171c'},
 MY:{label:'神話',edge:'#c99b46',bright:'#ffe4a4',base:'#101012'},
 unset:{label:'未定階級',edge:'#758895',bright:'#dae5ec',base:'#14222e'}
};
function rarityStyle(c){return CARD_RARITY_STYLES[c.rarity]||CARD_RARITY_STYLES.unset}

 const CARD_NAME_PLATE_STYLES={sun_wukong_great_sage:'wukong'};
function createCardNamePlate(c,gold){
 const plate=svgNode('g',{class:'cardNamePlate'});
 if(CARD_NAME_PLATE_STYLES[c.id]==='wukong'){
  plate.append(svgNode('path',{d:'M27 231 Q17 230 15 241 Q18 255 29 258 L41 255 H184 L196 258 Q207 255 210 241 Q208 230 198 231 L185 228 H40 Z',fill:'#101012',stroke:gold,'stroke-width':2.5,'stroke-linejoin':'round'}));
  plate.append(svgNode('path',{d:'M35 233 H190 L201 242 L190 253 H35 L24 242 Z',fill:'#171411',stroke:'#a67a33','stroke-width':.85}));
  for(const x of [23,202])plate.append(svgNode('path',{d:'M'+x+' 237 l5 5 -5 5 -5 -5 Z',fill:'#efca75',stroke:'#6e451c','stroke-width':.7}));
 }else{const p=rarityStyle(c);plate.append(svgNode('path',{d:'M25 230 H200 V255 H25 Z',fill:p.base,stroke:p.edge,'stroke-width':1.5}));}
 const title=svgNode('text',{x:112.5,y:247,'text-anchor':'middle',fill:rarityStyle(c).bright,'font-size':Math.min(18,153/Math.max(1,[...c.name].length)),'font-weight':'bold','font-family':'Noto Serif TC, Microsoft JhengHei, serif',stroke:'#34210c','stroke-width':.65,'paint-order':'stroke fill'});title.textContent=c.name;plate.append(title);return plate;
}


 const gradient=svgNode('linearGradient',{id:prefix+'gold',x1:0,y1:0,x2:0,y2:1});
 for(const [offset,color] of [['0%','#fff1b0'],['28%','#b7862d'],['53%','#f4d67b'],['75%','#79501b'],['100%','#e7bc61']])gradient.append(svgNode('stop',{offset,'stop-color':color}));
 return '<defs>'+serialize(gradient)+'</defs>'+serialize(createCardNamePlate(c,'url(#'+prefix+'gold)'));
}
function battleCardArt(i,instance='dock'){
 const frame=BATTLE_CARD_FRAMES[BATTLE_CARD_RARITIES[BATTLE_CHARACTER_IDS[i]]];
 // 凱爾試玩沿用既有 N 稀有度卡框及凱爾立繪。
 if(!frame)return '<img draggable="false" class="portrait" src="'+portraits[i]+'" alt="">';
 const prefix='battle-card-'+instance+'-'+i+'-',scale=Math.min(225/frame.w,320/frame.h),x=(225-frame.w*scale)/2,y=(320-frame.h*scale)/2,[ax,ay,aw,ah]=frame.art;
 return '<svg class="battleCardArt" viewBox="0 0 225 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="'+prefix+'opening" clipPathUnits="userSpaceOnUse"><path d="'+frame.opening+'"/></clipPath><clipPath id="'+prefix+'outer" clipPathUnits="userSpaceOnUse"><path d="'+frame.outer+'"/></clipPath></defs><g transform="translate('+x+' '+y+') scale('+scale+')" clip-path="url(#'+prefix+'outer)"><image href="'+frame.src+'" width="'+frame.w+'" height="'+frame.h+'" preserveAspectRatio="xMidYMid meet"/><image href="'+portraits[i]+'" x="'+ax+'" y="'+ay+'" width="'+aw+'" height="'+ah+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#'+prefix+'opening)"/></g>'+battleCardNamePlate(i,prefix)+'</svg>';
}
// 換角使用戰鬥時間；首次部署、空場補位不受換角鎖限制。
function switchCooldownRemaining(){return phase&&hero?Math.max(0,switchReadyAt-clock):0}
function switchCooling(){return switchCooldownRemaining()>1e-9}
function cardVisible(i){return battleSquad.includes(i)&&hero?.i!==i}
function timeScale(){return (giantGrowing(hero)||tacticalOpen||drag||selectedUnit!==null||kyleBulletActive())?BULLET_TIME:speed}
function kyleSelfTimeScale(){return kyleBulletActive()&&!tacticalOpen&&!drag&&selectedUnit===null?speed:timeScale()}
function ui(){ updateWeaknessLesson();updateBossHud();const placing=!!drag||selectedUnit!==null,growing=giantGrowing(hero),kyleSlow=kyleBulletActive(),slow=placing||growing||tacticalOpen||kyleSlow;syncMobileLayout(placing);$('battle').classList.toggle('bulletTime',slow);$('bulletNotice').hidden=!slow;$('bulletNotice').textContent=growing?'法天象地 · 子彈時間 12%':kyleSlow?'拔刀術 · 子彈時間 12%':'子彈時間 · 12%';$('cancelPlacement').hidden=selectedUnit===null;$('touchAttack').disabled=!hero||!phase||paused||ended||heroMovementLocked(hero);$('touchSkill').disabled=!hero||!phase||paused||ended||giantActive(hero)||hero.skillCd>0||staffActive(hero)||seaStaffActive(hero);$('touchDodge').disabled=!hero||paused||ended||hero.dodgeCd>0||staffActive(hero)||heroMovementLocked(hero); $('life').textContent=life;$('wave').textContent=wave+'/'+stage.waves.length;$('kills').textContent=kills;$('hp').textContent=hero?Math.ceil(hero.hp)+' / '+types[hero.i].hp:'—';updatePassiveUI();updateMoreUI();$('start').disabled=battleEntryBlocked||phase||!hero||ended||placing;$('pause').disabled=!phase||ended;$('mode').textContent=hero?callSigns[hero.i]+' · Lv.'+types[hero.i].level+' · '+types[hero.i].name:'未部署';$('info').textContent=hero?'攻擊力 '+types[hero.i].atk+('｜附加 '+(types[hero.i].additionalRank||0))+'｜J 普攻 '+(hero.cd>0?hero.cd.toFixed(1)+'s':'就緒')+'｜K '+(isKyle(hero)?syncKyleCharges(hero)+'/'+kyleChargeMax(hero)+(kyleChargeCooldown(hero)>0?' · '+kyleChargeCooldown(hero).toFixed(1)+'s':''):giantActive(hero)?'禁用':hero.skillCd>0?hero.skillCd.toFixed(1)+'s':'就緒')+'｜L '+(isKyle(hero)&&hasKylePassive(hero,4)?(kyleUltimateCooldown(hero)>0?kyleUltimateCooldown(hero).toFixed(1)+'s':'可用'):ultimateUnavailable(hero)?'已使用':'可用'):'場上僅能有一名角色';updateSeaStaffUI();updateBindUI();updateCloneUI();updateGiantUI();updateSkillIcons();$('dodgeState').textContent=hero&&hero.dodgeCd>0?hero.dodgeCd.toFixed(1)+'s':'就緒';$('retreat').disabled=!hero||phase;$('mobileRetreat').disabled=!hero||phase; if(!drag){const cooling=switchCooling();const html=battleSquad.map(i=>{const t=types[i];return !cardVisible(i)?'':'<button type="button" class="unit '+(roster[i].retired?'retired':selectedUnit===i?'selected':'')+(cooling?' switchCooling':'')+'" style="--c:'+t.color+'" data-unit="'+i+'" aria-label="'+callSigns[i]+'" '+(roster[i].hp<=0||roster[i].retired||i===KYLE_INDEX&&!kyleArt.ready||giantActive(hero)||seaStaffActive(hero)||ended||cooling?'disabled':'')+'>'+battleCardArt(i)+(cooling?'<span class="switchCountdown" aria-hidden="true"></span>':'')+'</button>'}).join('');if($('cards').dataset.html!==html){$('cards').innerHTML=html;$('cards').dataset.html=html}if(cooling){const seconds=switchCooldownRemaining().toFixed(1)+'s';for(const label of $('cards').querySelectorAll('.switchCountdown'))label.textContent=seconds}}}
function point(e){const r=cv.getBoundingClientRect(),w=cv.clientWidth||r.width,h=cv.clientHeight||r.height;return {x:(e.clientX-r.left-cv.clientLeft)*MAP_WIDTH/w,y:(e.clientY-r.top-cv.clientTop)*MAP_HEIGHT/h}}
const PLAYER_RADIUS=22;
const ENEMY_RADIUS=22;
// Both actors use exactly the same road mask. Outside the map is solid.
const battleTerrain=BDBattleTerrain.create({ground,MAP_WIDTH,MAP_HEIGHT,PLAYER_RADIUS,entry,clamp});
function roadAt(...args){return battleTerrain.roadAt(...args)}
function walkable(...args){return battleTerrain.walkable(...args)}
function valid(...args){return battleTerrain.valid(...args)}
function moveOnTerrain(...args){return battleTerrain.moveOnTerrain(...args)}
function ghost(e){const g=$('dragGhost');g.style.display='block';g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';g.style.transform='translate(-50%,-50%)';g.style.borderColor=valid(hover)?'#70e5a0':'#ff7777'}
$('cards').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-unit]');if(!b||b.disabled||switchCooling()||ended||(phase&&!tacticalOpen)||drag||giantActive(hero)||e.button!==0||hero?.i===+b.dataset.unit||roster[+b.dataset.unit].hp<=0||roster[+b.dataset.unit].retired)return;e.preventDefault();selectedUnit=null;drag={i:+b.dataset.unit,id:e.pointerId,startX:e.clientX,startY:e.clientY,touch:e.pointerType==='touch'||e.pointerType==='pen'};hover=point(e);$('dragGhost').classList.add('framedGhost');$('dragGhost').innerHTML=battleCardArt(drag.i,'ghost');b.setPointerCapture(e.pointerId);ghost(e);ui()});
window.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId){hover=point(e);ghost(e)}});

// 凱爾弱點強襲：登場格＋四個相鄰格，每個有效目標擊破一個一般弱點。
function kyleSwitchTiles(u){
 const col=Math.floor(u.x/W),row=Math.floor(u.y/H);
 return [[col,row],[col,row-1],[col,row+1],[col-1,row],[col+1,row]].filter(([c,r])=>c>=0&&c<MAP_COLS&&r>=0&&r<MAP_ROWS);
}
function kyleSwitchTargets(u,units=enemies){
 const tiles=new Set(kyleSwitchTiles(u).map(([c,r])=>c+','+r));
 return units.filter(e=>{if(!(e.hp>0))return false;const [x,y]=pos(e);return tiles.has(Math.floor(x/W)+','+Math.floor(y/H))});
}
// Automatic switch-in skill: only a successful in-combat replacement triggers it.
const WUKONG_SWITCH_BIND_DURATION=3;
function triggerSwitchSkill(u,previous){
 if(!phase||!u||u.clone||u.retired||!previous||previous===u)return false;
 if(isKyle(u)){let broken=0,instant=0,defeated=0,damage=0;for(const e of kyleSwitchTargets(u)){const before=e.hp,n=breakEnemyWeakness(u,e,1,KYLE_SWITCH_BREAK_PERCENT);if(n){broken+=n;if(e.weaknessInitial===1&&e.hp<=0)instant++;else{damage+=before-e.hp;if(e.hp<=0)defeated++}const [x,y]=pos(e);burst(x,y,'#ff555f',32)}}message('切換技 · 弱點強襲：擊破 '+broken+' 個弱點，瞬殺 '+instant+' 名，傷害 '+Math.round(damage)+'，傷害擊倒 '+defeated+' 名');return true}
 if(u.i!==5)return false;
 let count=0;
 for(const e of enemies){
  if(!(e.hp>0))continue;
  if(!isBound(e)){e.bindStart=clock;e.bindPoseAttack=e.blocked?Math.max(0,(e.cd-.8)*3):0}
  e.bindUntil=Math.max(Number.isFinite(e.bindUntil)?e.bindUntil:-Infinity,clock+WUKONG_SWITCH_BIND_DURATION);
  count++;
 }
 message('切換技 · 定身術：全場定住 '+count+' 名敵人，持續 '+WUKONG_SWITCH_BIND_DURATION+' 秒');
 return true;
}

function deployCharacter(i,p){
 if(battleEntryBlocked)return false;
 if(kylePreview&&i!==KYLE_INDEX&&!(kyleSwitchPreview&&i===1))return false;
 if(i===KYLE_INDEX&&!kyleArt.ready){message('凱爾素材尚未就緒。');return false;}
 if(ended||(phase&&!tacticalOpen)||switchCooling()||giantActive(hero)||seaStaffActive(hero)||!battleSquad.includes(i)||!valid(p)||!roster[i]||roster[i].hp<=0||roster[i].retired||hero?.i===i)return false;
 const previous=hero;
 if(kyleCast?.owner===previous)kyleCast=null;
 if(previous?.i!==5&&staffCast?.owner===previous)staffCast=null;
 if(previous){if(previous.returnUsed)previous.retired=true;previous.dodge=0;previous.dodgeInvulnUntil=-1;previous.walk=0;previous.anim=-10;previous.dodgeAnim=-100;previous.normalTiles=null;}
 hero=roster[i];if(hero.returnReady){hero.returnReady=false;hero.returnUsed=true}Object.assign(hero,{x:p.x,y:p.y,safeX:p.x,safeY:p.y,dodge:0,walk:0,anim:-10,dodgeAnim:-100,walkStart:clock,normalTiles:null});
 if(phase&&isKyle(hero))hero.kyleEntryFreeUltimate=hasKyleAdditional(hero,3);
 if(phase&&previous)switchReadyAt=clock+kyleSwitchCooldown(previous,hero);
 const switched=triggerSwitchSkill(hero,previous);
 for(const e of enemies)e.blocked=false;
 if(!switched)message(previous?callSigns[previous.i]+' 已下場，'+callSigns[i]+' 接替作戰。':'部署成功。WASD 移動，J 攻擊。');
 // 僅成功部署才關閉戰術抽屜；失敗、取消、準備部署均不受影響。
 if(phase&&tacticalOpen){
  paused=false;$('pause').textContent='暫停';
  selectedUnit=null;setTacticalOpen(false);
 }
 return true;
}
window.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const p=point(e),i=drag.i,tap=drag.touch&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<12;drag=hover=null;$('dragGhost').style.display='none';if(tap){selectedUnit=i;message('已選擇 '+callSigns[i]+'，請點擊灰色道路部署。')}else if(!deployCharacter(i,p)&&!ended)message('無法部署：請拖到灰色道路內，原角色維持上場。');ui()});
function cancelDrag(){if(!drag&&selectedUnit===null)return;drag=hover=null;selectedUnit=null;$('dragGhost').style.display='none';ui()}
window.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag()});window.addEventListener('blur',cancelDrag);$('cards').addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)cancelDrag()});$('cancelPlacement').onclick=cancelDrag;cv.addEventListener('pointerdown',e=>{if(selectedUnit===null||drag||ended)return;e.preventDefault();const i=selectedUnit;if(deployCharacter(i,point(e))){selectedUnit=null;ui()}else message('請點擊灰色道路內的合法位置。')});window.addEventListener('keydown',e=>{if(e.code==='Escape')cancelDrag()});document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrag()});
// 測試關第一波展示貓妖、蛇妖、熊妖；生成不依賴圖片載入。
function beginWave(){wave++;queue=BDStages.expand(stage,wave);spawn=routes.map(()=>.2);nextWave=0;if(weaknessTutorial){tutorialBroken=tutorialDamage=0;tutorialRecovered=false;tutorialBreakAchieved=false;for(const u of roster)u.hp=types[u.i].hp;updateWeaknessLesson()}message('第 '+wave+' 波開始'+(queue.some(e=>BDStages.enemyRank(e)==='boss')?'｜Boss 來襲':''))}
function pos(e){const path=enemyPath(e),n=Math.min(path.length-2,Math.floor(e.p)),f=e.p-n;return [(path[n][0]+(path[n+1][0]-path[n][0])*f)*90+45,(path[n][1]+(path[n+1][1]-path[n][1])*f)*90+45]}
function settleCodex(){
 if(codexSettled)return '';codexSettled=true;
 if(codexTrial)return '｜試玩不計圖鑑';
 if(!codexBattleAccount||!Object.keys(codexKills).length)return '';
 try{const r=BDEnemyCodex.record(codexBattleAccount,codexKills);return '｜圖鑑新增 '+r.newKinds+' 種'+(r.after.attack>r.before.attack?'｜全角色攻擊 +'+(r.after.attack-r.before.attack)+'、體力 +'+(r.after.hp-r.before.hp):'')}
 catch(e){console.warn('圖鑑結算失敗',e);return '｜圖鑑保存失敗'}
}
function showStageRewards(win){
 const box=$('rewardResult');box.replaceChildren();
 try{
  const result=rewardSettlement?.(win);
  const p=document.createElement('p');p.className='rewardSettlementNote';
  if(result?.status==='granted'){
   p.textContent='通關獎勵（已存入倉庫）';box.append(p);
   const grid=document.createElement('div');grid.className='rewardSettlementGrid';
   for(const item of BDStages.rewardEntries(result.rewards)){const el=document.createElement('div');el.textContent=item.name+' × '+item.quantity.toLocaleString('zh-TW');grid.append(el)}box.append(grid);return;
  }
  p.textContent=result?.status==='trial'?'試玩／教學不發放通關獎勵':result?.status==='defeat'?'未通關，不發放獎勵':result?.status==='no-account'?'帳號未登入或已變更，未發放獎勵':result?.status==='already-settled'?'本場已結算':'本關未設定通關獎勵';box.append(p);
 }catch(e){const p=document.createElement('p');p.className='rewardSettlementError';p.textContent='獎勵保存失敗：'+e.message;box.append(p);console.warn('通關獎勵結算失敗',e)}
}
function finish(win){if(ended)return;ended=true;kyleCast=null;tacticalOpen=false;cancelDrag();keys.clear();clearTouchControls();$('result').textContent=weaknessTutorial?(win?'弱點教學完成':'教學未完成'):(win?'作戰成功':'防線失守');$('summary').textContent=(weaknessTutorial?(win?'已完成四項弱點練習。':tutorialFailure||'請保護防線並依提示完成擊破。')+'｜':'')+'擊退 '+kills+' 名敵人｜剩餘防線 '+life+'｜第 '+wave+' 波'+settleCodex();showStageRewards(win);$('overlay').style.display='grid';ui()}
function moveVector(){const kx=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft')),ky=+(keys.has('KeyS')||keys.has('ArrowDown'))- +(keys.has('KeyW')||keys.has('ArrowUp'));const x=kx||ky?kx:touchX,y=kx||ky?ky:touchY,n=Math.hypot(x,y);if(giantActive(hero))return giantMoveVector(x,y);return n?[x/n,y/n]:[0,0]}
function face(x,y){if(!x&&!y)return;hero.dx=x;hero.dy=y;if(Math.abs(x)>0.001)hero.spriteFacing=x<0?-1:1;hero.dir=Math.abs(x)>=Math.abs(y)?(x>=0?0:2):(y>=0?1:3)}
function burst(x,y,color,r=45){fx.push({x,y,color,r,t:.35,max:.35})}
function hit(radius,damage,cone=false,sourceIndex=hero.i){return hitFrom(hero,radius,damage,cone,sourceIndex)}
function hitFrom(u,radius,damage,cone=false,sourceIndex=u.i){const t=types[u.i];let targets=enemies.filter(e=>{if(e.hp<=0||!canTargetEnemy(u,e))return false;const [x,y]=pos(e),dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);return d<=radius&&(!cone||d<35||(dx*u.dx+dy*u.dy)/Math.max(1,d)>.30)}).sort((a,b)=>b.p-a.p);if(cone&&sourceIndex===2)targets=targets.slice(0,1);for(const e of targets){dealEnemyDamage(u,e,damage);const [x,y]=pos(e);burst(x,y,t.color,28)}return targets.length}

const STAFF_WINDUP=.4,STAFF_OUT=.55,STAFF_BACK=.35,STAFF_END=1.6,STAFF_DAMAGE=2.4,STAFF_COOLDOWN=6;
function forwardProjection(x,y,ox,oy,dx,dy){return (x-ox)*dx+(y-oy)*dy}
function frontMapDistance(x,y,dx,dy){return Math.max(1,...[[0,0],[MAP_WIDTH,0],[0,MAP_HEIGHT],[MAP_WIDTH,MAP_HEIGHT]].map(([a,b])=>forwardProjection(a,b,x,y,dx,dy)))}
function staffEdgeDistance(x,y,dx,dy){const xs=dx>0?(MAP_WIDTH-x)/dx:dx<0?-x/dx:Infinity,ys=dy>0?(MAP_HEIGHT-y)/dy:dy<0?-y/dy:Infinity;return Math.max(0,Math.min(xs,ys))}
function staffFor(u){return u?.clone?u.staffCast:staffCast?.owner===u?staffCast:null}
function staffActive(u){const c=staffFor(u);return !!c&&clock-c.start<STAFF_END}
function staffFacing(u){return (u.spriteFacing??(u.dx<0?-1:1))<0?-1:1}
function createStaffCast(u){const facing=staffFacing(u);return {owner:u,fullMap:giantActive(u),start:clock,dx:facing,dy:0,facing,released:false,targets:[],hit:new Set(),x:u.x,y:u.y}}
function startStaff(u){if(!u||u.retired||giantActive(u)||u.skillCd>0)return false;staffCast=createStaffCast(u);applyMoreCooldown(u,'K',staffCooldown(u));message('金箍棒投擲：攻擊前方全區域');return true}
function updateStaff(c=staffCast){
 if(!c)return false;const t=clock-c.start;
 if(t>=STAFF_WINDUP&&!c.released){
  c.released=true;c.ox=c.owner.x;c.oy=c.owner.y;c.edge=staffEdgeDistance(c.ox,c.oy,c.dx,c.dy);c.extent=frontMapDistance(c.ox,c.oy,c.dx,c.dy);
  if(c.fullMap)c.extent=Math.max(c.ox,cv.width-c.ox,1);
  c.targets=enemies.filter(e=>e.hp>0&&canTargetEnemy(c.owner,e)).map(e=>{const [x,y]=pos(e);const p=forwardProjection(x,y,c.ox,c.oy,c.dx,c.dy);return {e,projection:c.fullMap?Math.abs(p):p}}).filter(v=>v.projection>=0);
 }
 if(c.released){
  const progress=Math.max(0,Math.min(1,(t-STAFF_WINDUP)/STAFF_OUT));const distance=c.extent*progress;
  for(const {e,projection} of c.targets)if(!c.hit.has(e)&&projection<=distance){c.hit.add(e);if(e.hp>0&&enemies.includes(e)){dealEnemyDamage(c.owner,e,types[c.owner.i].atk*STAFF_DAMAGE);const [x,y]=pos(e);burst(x,y,'#ffe18b',36)}}
  const edgeX=c.ox+c.dx*c.edge,edgeY=c.oy+c.dy*c.edge;
  if(t<STAFF_WINDUP+STAFF_OUT){c.x=c.ox+c.dx*c.edge*progress;c.y=c.oy+c.dy*c.edge*progress}
  else{const f=Math.min(1,(t-STAFF_WINDUP-STAFF_OUT)/STAFF_BACK);c.x=edgeX+(c.owner.x-edgeX)*f;c.y=edgeY+(c.owner.y-edgeY)*f}
 }
 if(t>=STAFF_END){if(c===staffCast)staffCast=null;return false}return true;
}
function staffPoseElapsed(t){if(t<.4)return t;if(t<.5)return .4;if(t<.95)return .5;if(t<1.3)return .6;return Math.min(.99,.7+(t-1.3))}
// The visible staff grows to the map HEIGHT, not the map width.
const STAFF_NORMAL_LENGTH=58;
// Approximate visible shaft length in each 96px sprite cell, measured from the artwork.
const STAFF_SHAFT_PIXELS=[74,78,78,86,80,82,76,86];
function staffVisualLength(t,mapHeight=MAP_HEIGHT){
 const flight=t-STAFF_WINDUP,remaining=STAFF_OUT+STAFF_BACK-flight;
 const growth=Math.max(0,Math.min(1,flight/.08,remaining/.12));
 const smooth=growth*growth*(3-2*growth);
 return STAFF_NORMAL_LENGTH+(mapHeight-STAFF_NORMAL_LENGTH)*smooth;
}
function drawStaff(c=staffCast){
 if(!c||!c.released)return;const t=clock-c.start;
 if(t>=STAFF_WINDUP+STAFF_OUT+STAFF_BACK)return;
 const a=WUKONG_ANIMATIONS.staff,img=a.image,length=staffVisualLength(t,cv.height);
 if(WukongArt.active()){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(Math.atan2(c.dy,c.dx)+(t>=STAFF_WINDUP+STAFF_OUT?Math.PI:0));WukongArt.paint(ctx,'staff',Math.floor((t-STAFF_WINDUP)*20)%8,0,0,length*1.65,1,'center');ctx.restore();return;}
 ctx.save();ctx.translate(c.x,c.y);ctx.rotate(Math.atan2(c.dy,c.dx)+(t>=STAFF_WINDUP+STAFF_OUT?Math.PI:0));
 if(img.complete&&img.naturalWidth===768&&img.naturalHeight===96){
  const frame=spriteFrame(a,t-STAFF_WINDUP),size=length*96/STAFF_SHAFT_PIXELS[frame];
  ctx.imageSmoothingEnabled=true;ctx.drawImage(img,frame*96,0,96,96,-size/2,-size/2,size,size);
 }else{
  ctx.rotate(t*22);ctx.strokeStyle='#e9bd57';ctx.lineCap='round';ctx.lineWidth=Math.max(6,length*.075);
  ctx.beginPath();ctx.moveTo(-length/2,0);ctx.lineTo(length/2,0);ctx.stroke();
 }
 ctx.restore();
}



/* U: 定海一棒 — character/weapon sheets use independently anchored frames. */
const SEA_STAFF_COOLDOWN=12,SEA_STAFF_DAMAGE=10,SEA_STAFF_RELEASE=.40,SEA_STAFF_IMPACT=.95,SEA_STAFF_RETURN=1.95,SEA_STAFF_CATCH=2.40,SEA_STAFF_END=2.60;
const SEA_CAST_FRAMES=[[0,250,151,245],[250,500,388,245],[500,786,632,245],[786,1025,917,245],[1025,1285,1165,245],[1285,1536,1422,245]];
const SEA_WEAPON_CELL=192,SEA_WEAPON_LENGTH=128;
const SEA_WAVE_CELL=192,SEA_WAVE_FRAMES=8,SEA_WAVE_DURATION=.8;
const seaWaveImage=new Image();seaWaveImage.src='assets/characters/sun_wukong_great_sage/sea_wave.webp?v=7.30';
const seaArt={cast:null,weapon:null},seaArtSource={cast:'未載入',weapon:'未載入'};
function seaArtStatus(){const el=$('seaArtStatus');if(el)el.textContent='角色：'+seaArtSource.cast+'｜棍子：'+seaArtSource.weapon}
function keySeaArt(img,kind){
 if(kind==='weapon'){
  if(img.naturalWidth===1344&&img.naturalHeight===192)return img;
  if(img.naturalWidth!==2048||img.naturalHeight!==682)throw Error('棍子素材須為 1344 × 192 或原始 2048 × 682');
  const sheet=document.createElement('canvas');sheet.width=1344;sheet.height=192;const cx=sheet.getContext('2d');
  const frames=[[0,307,166,326,260],[307,600,455,324,290],[600,985,779,313,329],[985,1104,1040,316,330],[1104,1452,1300,313,324],[1452,1741,1596,324,285],[1741,2048,1880,326,260]];
  frames.forEach(([l,r,x,y,len],i)=>{const k=128/len;cx.save();cx.beginPath();cx.rect(i*192,0,192,192);cx.clip();cx.drawImage(img,l,100,r-l,420,i*192+96-(x-l)*k,96-(y-100)*k,(r-l)*k,420*k);cx.restore()});return sheet;
 }
 if(img.naturalWidth!==1536||img.naturalHeight!==512)throw Error('角色原圖須為 1536 × 512');
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=512;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0);const data=c.getImageData(0,0,1536,512),p=data.data;
 if(kind==='cast'){
  // Flood only the dark exterior so enclosed dark costume details stay opaque.
  const w=1536,h=512,n=w*h,seen=new Uint8Array(n),queue=new Int32Array(n);let read=0,write=0;
  function add(i){if(i<0||i>=n||seen[i])return;seen[i]=1;const j=i*4;if(Math.max(p[j],p[j+1],p[j+2])<=23)queue[write++]=i;else seen[i]=2}
  for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
  while(read<write){const i=queue[read++],x=i%w; p[i*4+3]=0;if(x>0)add(i-1);if(x<w-1)add(i+1);add(i-w);add(i+w)}
 }else{
  // Soft key for golden trails and dust; avoid a black rectangle behind the effect.
  for(let i=0;i<p.length;i+=4){const m=Math.max(p[i],p[i+1],p[i+2]),a=clamp((m-5)/42,0,1);p[i+3]=Math.round(a*255);if(a>0&&a<1){for(let k=0;k<3;k++)p[i+k]=Math.min(255,Math.round(Math.max(0,p[i+k]-5)/a))}}
 }
 c.putImageData(data,0,0);return canvas;
}
function loadSeaArt(kind,url,label,local=false){
 const img=new Image();
 img.onload=()=>{try{if(!local&&seaArtSource[kind]==='本機素材')return;seaArt[kind]=keySeaArt(img,kind);seaArtSource[kind]=label;seaArtStatus()}catch(err){if(!seaArt[kind])seaArtSource[kind]='尺寸或格式不符';seaArtStatus()}finally{if(local)URL.revokeObjectURL(url)}};
 img.onerror=()=>{if(!seaArt[kind])seaArtSource[kind]='未載入（使用暫用特效）';seaArtStatus();if(local)URL.revokeObjectURL(url)};
 img.src=url;
}
function initSeaArt(){
 for(const [kind,id,name] of [['cast','seaCastFile','sea_cast.webp'],['weapon','seaWeaponFile','sea_staff.webp']]){
  $(id).addEventListener('change',e=>{const f=e.target.files?.[0];if(f)loadSeaArt(kind,URL.createObjectURL(f),'本機素材',true)});
  loadSeaArt(kind,'assets/characters/sun_wukong_great_sage/'+name+(kind==='weapon'?'?v=7.29':''),'正式素材');
 }
 seaArtStatus();
}
function seaStaffFor(u){return u?.clone?u.seaCast:seaStaffCast?.owner===u?seaStaffCast:null}
function seaStaffActive(u){const c=seaStaffFor(u);return !!c&&clock-c.start<SEA_STAFF_END}
function createSeaCast(u){return {owner:u,facing:staffFacing(u),start:clock,damage:types[u.i].atk*SEA_STAFF_DAMAGE,hit:false,released:false,ox:u.x,oy:u.y}}
function startSeaStaff(u){
 if(!u||u.i!==5||u.retired||giantActive(u)||u.seaStaffCd>0||seaStaffCast)return false;
 applyMoreCooldown(u,'U',seaCooldown(u));u.anim=clock;u.walk=0;
 seaStaffCast=createSeaCast(u);
 message('定海一棒：金箍棒即將降臨戰場中央');return true;
}
function updateSeaStaff(c=seaStaffCast){
 if(!c)return false;const t=clock-c.start;
 if(!c.released&&t+1e-8>=SEA_STAFF_RELEASE){c.released=true;c.ox=c.owner.x+c.facing*18;c.oy=c.owner.y-3}
 if(!c.hit&&t+1e-8>=SEA_STAFF_IMPACT){
  c.hit=true;let count=0;
  for(const e of enemies){if(e.hp<=0||!canTargetEnemy(c.owner,e))continue;dealEnemyDamage(c.owner,e,c.damage);count++;const [x,y]=pos(e);burst(x,y,'#ffda83',45)}
  if(!c.owner.clone)message('定海一棒：全場命中 '+count+' 名敵人 · '+Math.round(c.damage*passiveDamageMultiplier(c.owner))+' 基礎傷害');
 }
 if(t+1e-8>=SEA_STAFF_END){if(c===seaStaffCast)seaStaffCast=null;return false}return true;
}

function updateSeaStaffUI(){
 const button=$('seaStaffButton'),touch=$('touchSeaStaff'),u=hero,visible=!!u&&u.i===5;
 button.hidden=!visible;touch.hidden=!visible;$('seaArtPanel').hidden=!visible;
 $('touchActions').classList.toggle('hasSeaStaff',visible);
 $('mobileSeaArt').hidden=!visible||phase;
 if(!visible)return;
 const cd=u.seaStaffCd||0,busy=!!seaStaffCast,disabled=!phase||paused||ended||giantActive(u)||cd>0||u.dodge>0||staffActive(u)||busy;
 button.disabled=touch.disabled=disabled;
 button.textContent='U · 定海一棒　'+(giantActive(u)?'變身禁用':cd>0?cd.toFixed(1)+'s':'就緒');
 $('touchSeaStaffCd').textContent=giantActive(u)?'禁用':cd>0?Math.ceil(cd)+'s':busy?'施放中':'就緒';
 touch.setAttribute('aria-label','U 定海一棒 '+$('touchSeaStaffCd').textContent);
}
function seaCastFrame(t){return t<.12?0:t<.28?1:t<SEA_STAFF_RELEASE?2:t<SEA_STAFF_CATCH?3:t<2.51?4:5}
function seaWeaponPose(t,c,x,y){
 if(t<SEA_STAFF_RELEASE||t>=SEA_STAFF_CATCH)return null;
 const maxLength=cv.height;
 if(t<SEA_STAFF_IMPACT){const p=clamp((t-SEA_STAFF_RELEASE)/(SEA_STAFF_IMPACT-SEA_STAFF_RELEASE),0,1);
 return {frame:Math.min(3,Math.floor(p*4)),x:c.ox+(x-c.ox)*p,y:c.oy+(y-maxLength/2-c.oy)*p-100*Math.sin(Math.PI*p),length:58+(maxLength-58)*p,angle:-p*Math.PI/2,ground:false}}
 if(t<SEA_STAFF_RETURN)return {frame:3,x,y,length:maxLength,angle:-Math.PI/2,ground:true};
 const p=clamp((t-SEA_STAFF_RETURN)/(SEA_STAFF_CATCH-SEA_STAFF_RETURN),0,1),handX=c.owner.x+c.facing*18,handY=c.owner.y-3;
 return {frame:Math.min(6,3+Math.floor(p*4)),x:x+(handX-x)*p,y:y-maxLength/2+(handY-(y-maxLength/2))*p-55*Math.sin(Math.PI*p),length:maxLength-(maxLength-58)*p,angle:-Math.PI/2+Math.PI/2*p,ground:false};
}
function drawSeaWeapon(pose){
 const k=pose.length/SEA_WEAPON_LENGTH,half=SEA_WEAPON_CELL*k/2;
 const centerY=pose.ground?pose.y-pose.length/2:pose.y;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(seaArt.weapon,pose.frame*SEA_WEAPON_CELL,0,SEA_WEAPON_CELL,SEA_WEAPON_CELL,pose.x-half,centerY-half,half*2,half*2);ctx.restore();
}
function drawSeaFrame(canvas,rect,x,y,scale,facing=1){
 const [left,right,ax,ay]=rect;ctx.save();ctx.translate(x,y);ctx.scale(scale*facing,scale);ctx.imageSmoothingEnabled=true;ctx.drawImage(canvas,left,0,right-left,512,left-ax,-ay,right-left,512);ctx.restore();
}
function drawSeaCastSprite(u,x,y,scale){
 if(!seaArt.cast||!seaStaffActive(u))return false;
 const c=seaStaffFor(u);drawSeaFrame(seaArt.cast,SEA_CAST_FRAMES[seaCastFrame(clock-c.start)],x,y,.29*scale,c.facing);return true;
}
function seaWaveFrame(after){return after>=0&&after<SEA_WAVE_DURATION?Math.min(SEA_WAVE_FRAMES-1,Math.floor(after/SEA_WAVE_DURATION*SEA_WAVE_FRAMES)):-1}
function drawSeaWave(after,x,y){
 const frame=seaWaveFrame(after);if(frame<0)return;
 const p=after/SEA_WAVE_DURATION;
 if(seaWaveImage.complete&&seaWaveImage.naturalWidth===SEA_WAVE_CELL*SEA_WAVE_FRAMES&&seaWaveImage.naturalHeight===SEA_WAVE_CELL){
  const scale=Math.hypot(cv.width/2,cv.height/2)/68,half=SEA_WAVE_CELL*scale/2;
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=1-Math.max(0,(p-.85)/.15);
  ctx.drawImage(seaWaveImage,frame*SEA_WAVE_CELL,0,SEA_WAVE_CELL,SEA_WAVE_CELL,x-half,y-half,half*2,half*2);ctx.restore();
 }else{
  const r=Math.hypot(cv.width/2,cv.height/2)*p;ctx.save();ctx.globalAlpha=(1-p)*.65;ctx.strokeStyle='#ffd98e';ctx.shadowColor='#ffb84f';ctx.shadowBlur=15;ctx.lineWidth=4+12*(1-p);ctx.beginPath();ctx.arc(x,y,Math.max(1,r),0,Math.PI*2);ctx.stroke();ctx.restore();
 }
}

function drawSeaStaff(c=seaStaffCast){
 if(!c)return;
 const t=clock-c.start,x=cv.width/2,y=cv.height/2,pose=seaWeaponPose(t,c,x,y);
 ctx.save();
 if(t<SEA_STAFF_IMPACT){const p=clamp(t/SEA_STAFF_IMPACT,0,1);ctx.strokeStyle='#e9bd57';ctx.lineWidth=2;ctx.globalAlpha=.4+p*.5;ctx.beginPath();ctx.ellipse(x,y,42+p*26,19+p*12,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1}
 if(t>=SEA_STAFF_IMPACT)drawSeaWave(t-SEA_STAFF_IMPACT,x,y);
 if(pose){
  if(WukongArt.active()){const frame=t<SEA_STAFF_IMPACT?Math.min(3,Math.floor(clamp((t-SEA_STAFF_RELEASE)/(SEA_STAFF_IMPACT-SEA_STAFF_RELEASE),0,1)*4)):t<SEA_STAFF_RETURN?4+Math.min(2,Math.floor((t-SEA_STAFF_IMPACT)*3)):7;WukongArt.paint(ctx,'seaStaff',frame,pose.x,pose.ground?pose.y:pose.y+pose.length*.5,pose.length*1.3,1,'ground')}
   else if(seaArt.weapon)drawSeaWeapon(pose);
  else{ctx.save();ctx.translate(pose.x,pose.ground?pose.y-pose.length/2:pose.y);ctx.rotate(pose.angle);const len=pose.length,w=Math.max(6,len*.074);const grad=ctx.createLinearGradient(0,-w/2,0,w/2);grad.addColorStop(0,'#74431f');grad.addColorStop(.5,'#fff1ac');grad.addColorStop(1,'#67421e');ctx.fillStyle=grad;ctx.shadowColor='#ffba50';ctx.shadowBlur=15;ctx.fillRect(-len/2,-w/2,len,w);ctx.shadowBlur=0;ctx.fillStyle='#e9bd57';const band=Math.min(54,len*.12);ctx.fillRect(-len/2,-w*.65,band,w*1.3);ctx.fillRect(len/2-band,-w*.65,band,w*1.3);ctx.restore()}
 }
 ctx.restore();
}

// Wukong normal attack: two horizontal columns by three vertical rows.
const WUKONG_TILE=90;
function wukongNormalTiles(u){
 const col=Math.floor(u.x/WUKONG_TILE),row=Math.floor(u.y/WUKONG_TILE),facing=staffFacing(u),tiles=[];
 for(const x of [col,col+facing])for(let y=row-1;y<=row+1;y++)if(x>=0&&x<MAP_COLS&&y>=0&&y<MAP_ROWS)tiles.push([x,y]);
 return tiles;
}
function wukongNormalHit(u,damage){
 damage*=giantActive(u)?giantMultiplier():1;
 const full=giantActive(u),tiles=full?Array.from({length:Math.ceil(cv.width/WUKONG_TILE)*Math.ceil(cv.height/WUKONG_TILE)},(_,k)=>[k%Math.ceil(cv.width/WUKONG_TILE),Math.floor(k/Math.ceil(cv.width/WUKONG_TILE))]):wukongNormalTiles(u),area=new Set(tiles.map(([x,y])=>x+','+y));u.normalFullMap=full;
 u.normalTiles=tiles;u.normalFlash=clock;u.normalFxFacing=staffFacing(u);u.normalFxX=(Math.floor(u.x/WUKONG_TILE)+.5+u.normalFxFacing*.5)*WUKONG_TILE;u.normalFxY=(Math.floor(u.y/WUKONG_TILE)+.5)*WUKONG_TILE;
 let hits=0;
 for(const e of enemies){if(e.hp<=0)continue;const [x,y]=pos(e);if(!full&&!area.has(Math.floor(x/WUKONG_TILE)+','+Math.floor(y/WUKONG_TILE)))continue;if(!canTargetEnemy(u,e))continue;dealEnemyDamage(u,e,damage);hits++;burst(x,y,types[u.i].color,28)}
 return hits;
}
// Pure golden sweep: no separate weapon sprite or rectangular tile flash.
const NORMAL_FX_START=3/24,NORMAL_FX_DURATION=3/24;
function normalSweepProgress(elapsed){const p=(elapsed-NORMAL_FX_START)/NORMAL_FX_DURATION;return p>=0&&p<1?p:-1}
function sweepPoint(angle,rx,ry,cx){return [cx+Math.cos(angle)*rx,Math.sin(angle)*ry]}
function sweepRibbon(ctx,from,to,rx,ry,cx,thickness){
 const n=36;ctx.beginPath();
 for(let i=0;i<=n;i++){const t=i/n,[x,y]=sweepPoint(from+(to-from)*t,rx,ry,cx);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
 for(let i=n;i>=0;i--){const t=i/n,k=Math.pow(Math.sin(Math.PI*t),.75),[x,y]=sweepPoint(from+(to-from)*t,rx-thickness*k,ry-thickness*k*.84,cx);ctx.lineTo(x,y)}
 ctx.closePath();
}
function drawWukongNormalArea(u=hero){
 if(!u||!u.normalTiles||u.i!==5&&!u.normalFullMap)return;
 const p=normalSweepProgress(clock-u.normalFlash);if(p<0)return;
 if(u.normalFullMap){drawGiantSweep(p,u.normalFxFacing);return;}
 const alpha=Math.min(1,.45+p*6)*Math.pow(1-p,.45);
 const from=-1.49+Math.max(0,p-.55)*1.35,to=-.15+Math.min(1,p/.48)*1.64;
 const cx=-51,rx=137,ry=128;
 ctx.save();ctx.translate(u.normalFxX,u.normalFxY);ctx.scale(u.normalFxFacing,1);
 // Keep the light inside the intended 180 x 270 world-unit attack rectangle.
 ctx.beginPath();ctx.rect(-90,-135,180,270);ctx.clip();
 ctx.globalCompositeOperation='lighter';
 ctx.globalAlpha=alpha*.35;ctx.fillStyle='#e7a130';ctx.shadowColor='#ffbb51';ctx.shadowBlur=20;
 sweepRibbon(ctx,from,to,rx,ry,cx,40);ctx.fill();
 ctx.shadowBlur=0;
 const gold=ctx.createLinearGradient(-65,-120,85,110);
 gold.addColorStop(0,'rgba(255,185,65,0.04)');gold.addColorStop(.35,'rgba(255,187,70,.55)');gold.addColorStop(.65,'rgba(255,234,160,.83)');gold.addColorStop(1,'rgba(255,156,37,.12)');
 ctx.globalAlpha=alpha*.7;ctx.fillStyle=gold;
 sweepRibbon(ctx,from,to,rx,ry,cx,29);ctx.fill();
 ctx.globalAlpha=alpha*.93;ctx.fillStyle='#ffe6a1';ctx.shadowColor='#ffbd48';ctx.shadowBlur=9;
 sweepRibbon(ctx,from+.03,to-.02,rx-4,ry-4,cx,5);ctx.fill();
 ctx.shadowBlur=0;ctx.globalAlpha=alpha*.54;ctx.fillStyle='#fff4d6';
 sweepRibbon(ctx,from+.12,to-.09,rx-11,ry-10,cx,2.5);ctx.fill();
 ctx.globalAlpha=alpha*.34;ctx.fillStyle='#eeb961';
 sweepRibbon(ctx,from+.14,to-.04,rx-28,ry-24,cx,4);ctx.fill();
 // Short tapered glints, all attached to the same sweep.
 for(let j=0;j<5;j++){const t=.22+j*.14,ang=from+(to-from)*t;ctx.globalAlpha=alpha*(.13+.06*(j%3));ctx.strokeStyle='#ffe1a0';ctx.lineWidth=1.5;ctx.beginPath();const q=sweepPoint(ang,rx-19-(j%2)*13,ry-17-(j%2)*12,cx);ctx.moveTo(...q);ctx.lineTo(q[0]+Math.sin(ang)*11,q[1]-Math.cos(ang)*11);ctx.stroke()}
 ctx.restore();
}


/* I: 定身術 — one-time 3x3 snapshot, per-enemy control and gold ring. */
const BIND_COOLDOWN=15,BIND_DURATION=3,BIND_BUILD=.2,BIND_FADE=.35,BIND_CELL=160,BIND_FRAMES=8;
const bindRingImage=new Image();bindRingImage.src='assets/characters/sun_wukong_great_sage/bind_ring.webp?v=7.31';
function bindInRange(u,e){
 const [x,y]=pos(e),tx=Math.floor(u.x/W),ty=Math.floor(u.y/H);
 return Math.abs(Math.floor(x/W)-tx)<=1&&Math.abs(Math.floor(y/H)-ty)<=1;
}
function startBind(u){
 if(!u||u.i!==5||u.retired||giantActive(u)||u.bindCd>0)return false;
 applyMoreCooldown(u,'I',BIND_COOLDOWN);u.thickBindStart=clock;let count=0;
 for(const e of enemies){if(e.hp<=0||!bindInRange(u,e)||!canTargetEnemy(u,e))continue;
  revealTarget(u,e);
  if(!isBound(e)){e.bindStart=clock;e.bindPoseAttack=e.blocked?Math.max(0,(e.cd-.8)*3):0}e.bindUntil=clock+bindDuration(u);
  count++;
 }
 if(!u.clone)message('定身術：定住 '+count+' 名敵人，持續 '+bindDuration(u)+' 秒');return true;
}
function isBound(e,now=clock){return Number.isFinite(e.bindUntil)&&now<e.bindUntil}
function enemyActionDelta(e,dt,now=clock){
 const until=Math.max(e.bindUntil??-Infinity,e.stunUntil??-Infinity);return Math.max(0,Math.min(dt,now-until));
}
function bindVisual(e,now=clock){
 if(!Number.isFinite(e.bindStart)||!Number.isFinite(e.bindUntil))return null;
 const age=now-e.bindStart,after=now-e.bindUntil;if(age<0||after>=BIND_FADE)return null;
 const fade=clamp(after/BIND_FADE,0,1);
 return {frame:age<BIND_BUILD?Math.min(BIND_FRAMES-1,Math.floor(age/BIND_BUILD*BIND_FRAMES)):BIND_FRAMES-1,alpha:1-fade,scale:1-.08*fade};
}
function drawBindRing(e,x,y,actorScale){
 const v=bindVisual(e);if(!v)return;
 const size=84*actorScale*v.scale,half=size/2;
 ctx.save();ctx.globalAlpha=v.alpha;ctx.imageSmoothingEnabled=true;
 if(bindRingImage.complete&&bindRingImage.naturalWidth===BIND_CELL*BIND_FRAMES&&bindRingImage.naturalHeight===BIND_CELL)
  ctx.drawImage(bindRingImage,v.frame*BIND_CELL,0,BIND_CELL,BIND_CELL,x-half,y-5-half,size,size);
 else{ctx.strokeStyle='#ffe1a0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y-5,size*.37,-Math.PI/2,-Math.PI/2+Math.PI*2*(v.frame+1)/BIND_FRAMES);ctx.stroke()}
 ctx.restore();
}
function updateBindUI(){
 const u=hero,visible=!!u&&u.i===5,button=$('bindButton'),touch=$('touchBind');
 button.hidden=touch.hidden=!visible;if(!visible)return;
 const cd=u.bindCd||0,disabled=!phase||paused||ended||giantActive(u)||cd>0||u.dodge>0||staffActive(u)||seaStaffActive(u);
 button.disabled=touch.disabled=disabled;
 button.textContent='I · 定身術　'+(giantActive(u)?'變身禁用':cd>0?cd.toFixed(1)+'s':'就緒');
 $('touchBindCd').textContent=giantActive(u)?'禁用':cd>0?Math.ceil(cd)+'s':'就緒';
 touch.setAttribute('aria-label','I 定身術 '+$('touchBindCd').textContent);
}


/* O: 身外化身. Every accepted main action is echoed once by each live clone. */
const CLONE_DURATION=12,CLONE_COOLDOWN=60,CLONE_DELAY=.5;
function cloneTile(x,y){return Math.floor(x/W)+','+Math.floor(y/H)}
function cloneSpawnPlan(u,random=Math.random,forceMax=hasAdditional(u,4)){
 const tiles=[...ground].map(k=>k.split(',').map(Number)).map(([x,y])=>({x:(x+.5)*W,y:(y+.5)*H})).filter(p=>walkable(p.x,p.y));
 const occupied=new Set([cloneTile(u.x,u.y)]);
 for(const e of enemies)if(e.hp>0){const [x,y]=pos(e);occupied.add(cloneTile(x,y))}
 for(const c of clones)if(clock<c.expires)occupied.add(cloneTile(c.x,c.y));
 const free=tiles.filter(p=>!occupied.has(cloneTile(p.x,p.y))),max=Math.min(Math.max(0,tiles.length-2),free.length);
 if(!max)return [];
 const count=forceMax?max:1+Math.floor(random()*max);
 // Partial Fisher-Yates sampling, no duplicated tiles.
 for(let k=0;k<count;k++){const j=k+Math.floor(random()*(free.length-k));[free[k],free[j]]=[free[j],free[k]]}
 return free.slice(0,count);
}
function startClones(u,key='O',borrowed=null){
 if(!u||u.clone||u.retired||giantActive(u)||u[MORE_FIELDS[key]]>0||clones.length)return false;
 const plan=cloneSpawnPlan(u,Math.random,borrowed?borrowed.cloneMax===true:hasAdditional(u,4));
 if(!plan.length){message('身外化身：沒有可召喚的空格');return false}
 applyMoreCooldown(u,key,borrowed?(borrowed.cooldown??CLONE_COOLDOWN):cloneCooldown(u));u.thickCloneStart=clock;const facing=staffFacing(u),duration=borrowed?(borrowed.cloneDuration??CLONE_DURATION):cloneDuration(u);
 clones=plan.map(p=>({i:u.i,source:u,clone:true,x:p.x,y:p.y,dx:facing,dy:0,spriteFacing:facing,walk:0,anim:-100,bindCd:0,born:clock,expires:clock+duration,staffCast:null,seaCast:null}));
 cloneActions=[];for(const c of clones)burst(c.x,c.y,'#ffe2a1',32);
 message('身外化身：召喚 '+clones.length+' 個分身，持續 '+duration+' 秒');return true;
}
function queueCloneAction(u,kind,borrowed=null){
 if(!u||u.clone||!clones.some(c=>c.source===u&&clock+CLONE_DELAY<c.expires))return false;
 // 快照記錄實際成功的技能，而不是僅記錄 U/I/O 鍵；不複製限定技、常駐被動或再召喚。
 if(borrowed){if(borrowed.kind!=='active'||borrowed.id==='sun_wukong_great_sage'&&borrowed.key==='O')return false}
 else if(!['J','K','U','I'].includes(kind))return false;
 cloneActions.push({due:clock+CLONE_DELAY,source:u,kind,borrowed:borrowed?{...borrowed}:null,facing:staffFacing(u),dx:u.dx,dy:u.dy});return true;
}
function executeCloneAction(c,a){
 c.spriteFacing=a.facing;c.dx=a.dx??a.facing;c.dy=a.dy??0;c.anim=clock;
 const t=types[c.i];
 if(a.borrowed){executeBorrowedEffect(c,a.borrowed);return}
 if(a.kind==='J'){
  if(c.i===5)wukongNormalHit(c,t.atk);
  else if(isKyle(c))kyleNormalHit(c,t.atk);
  else{hitFrom(c,t.range,t.atk,true);burst(c.x+c.dx*Math.min(t.range*.65,120),c.y+c.dy*Math.min(t.range*.65,120),t.color,Math.min(t.range*.6,100))}
 }else if(a.kind==='K'){
  if(c.i===5)c.staffCast=createStaffCast(c);
  else if(isKyle(c)){
   const facing=a.facing,depth=hasKyleAdditional(c,1)?3:2;
   c.kyleCast={owner:c,start:clock,elapsed:0,depth,facing,col:Math.floor(c.x/W),row:Math.floor(c.y/H),tiles:kyleSkillTiles(c,facing,depth),count:1,hitsDone:0,multiplier:KYLE_SKILL_DAMAGE,breakWeakness:hasKylePassive(c,3),name:'拔刀術'};
  }else if(c.i===4){burst(c.x,c.y,t.color,65)} // 分身不具生命值，不替本體治療。
  else{hitFrom(c,c.i===2?360:175,t.atk*2.4,c.i===2);burst(c.x,c.y,t.color,110)}
 }else if(a.kind==='U'&&c.i===5)c.seaCast=createSeaCast(c);
 else if(a.kind==='I'&&c.i===5){c.bindCd=0;startBind(c)}
}
function updateClones(dt=0){
 clones=clones.filter(c=>clock+1e-8<c.expires);
 if(!clones.length){cloneActions=[];return}
 // 先推進已開始的凱爾分身斬擊，再派發新動作，避免首幀重算。
 for(const c of clones){if(c.kyleCast&&!advanceKyleCast(c.kyleCast,dt))c.kyleCast=null;if(c.borrowedKyleCasts)c.borrowedKyleCasts=c.borrowedKyleCasts.filter(cast=>advanceKyleCast(cast,dt))}
 while(cloneActions.length&&cloneActions[0].due<=clock+1e-8){
  const a=cloneActions.shift();for(const c of clones)if(c.source===a.source&&a.due<c.expires)executeCloneAction(c,a);
 }
 for(const c of clones){if(c.staffCast&&!updateStaff(c.staffCast))c.staffCast=null;if(c.seaCast&&!updateSeaStaff(c.seaCast))c.seaCast=null}
}
function drawClone(c){
 const alpha=.8*clamp((clock-c.born)/.2,0,1)*clamp((c.expires-clock)/.25,0,1);
 ctx.save();ctx.globalAlpha=alpha;groundRing(c.x,c.y,PLAYER_RADIUS,'#e9bd57',.9);
 actor(c.i,c.x,c.y,Math.atan2(c.dy,c.dx),Math.max(0,1-(clock-c.anim)/.25),0,false,false,1,c);ctx.restore();
}
function updateCloneUI(){
 const u=hero,visible=u?.i===5,button=$('cloneButton'),touch=$('touchClone');
 button.hidden=touch.hidden=!visible;if(!visible)return;
 const cd=u.cloneCd||0,remaining=clones.length?Math.max(0,clones[0].expires-clock):0;
 button.disabled=touch.disabled=!phase||paused||ended||giantActive(u)||clones.length>0||cd>0||u.dodge>0||staffActive(u)||seaStaffActive(u);
 button.textContent='O · 身外化身　'+(giantActive(u)?'變身禁用':cd>0?cd.toFixed(1)+'s':'就緒')+(clones.length?'｜'+clones.length+' 體 · '+remaining.toFixed(1)+'s':'');
 $('touchCloneCd').textContent=giantActive(u)?'禁用':clones.length?clones.length+'體 '+Math.ceil(remaining)+'s':cd>0?Math.ceil(cd)+'s':'就緒';
 touch.setAttribute('aria-label','O 身外化身 '+$('touchCloneCd').textContent);
}


/* L: 法天象地. The duration derives from the number of vertical map tiles. */
const GIANT_GROWTH_SECONDS=2.4;
function giantGrowing(u){return !!u&&!u.clone&&!u.retired&&u.giantUsed===true&&!u.giantEnded&&u.giantGrowthElapsed<GIANT_GROWTH_SECONDS}
function heroMovementLocked(u){return !!u&&(seaStaffActive(u)||giantGrowing(u)||kyleCast?.owner===u)}
function giantGrowthProgress(u){return clamp((u.giantGrowthElapsed??GIANT_GROWTH_SECONDS)/GIANT_GROWTH_SECONDS,0,1)}
function giantGrowthEase(u){const p=giantGrowthProgress(u);return p*p*(3-2*p)}
function updateGiantGrowth(realDt){
 const u=hero;if(!giantGrowing(u)||!(realDt>0))return false;
 u.giantGrowthElapsed=Math.min(GIANT_GROWTH_SECONDS,u.giantGrowthElapsed+realDt);
 if(GIANT_GROWTH_SECONDS-u.giantGrowthElapsed<1e-8)u.giantGrowthElapsed=GIANT_GROWTH_SECONDS;
 const p=giantGrowthEase(u);
 u.x=u.giantFromX+(u.giantToX-u.giantFromX)*p;u.y=u.giantFromY+(cv.height/2-u.giantFromY)*p;
 if(u.giantGrowthElapsed>=GIANT_GROWTH_SECONDS){moveGiant(u,0);u.giantStart=clock;u.giantUntil=clock+giantDuration();message('法天象地完成：'+giantMultiplier()+' × '+giantMultiplier()+' 格 · 無敵 · '+giantDuration()+' 秒');return true}
 return false;
}
function giantMultiplier(){return Math.max(1,Math.round(cv.height/H))}
function giantDuration(){return giantMultiplier()*10}
// Giant form ignores the road mask; its full square stays inside horizontal map bounds.
function giantBounds(){const half=Math.min(cv.height,cv.width)/2;return [half,cv.width-half]}
function moveGiant(u,dx){
 const [left,right]=giantBounds(),oldX=u.x;u.x=clamp(u.x+dx,left,right);u.y=cv.height/2;
 return Math.abs(u.x-oldX)>.001;
}
function giantMoveVector(x,y){return [Math.abs(x)>.001?Math.sign(x):0,0]}

function giantActive(u,now=clock){return !!u&&!u.clone&&!u.retired&&u.giantUsed===true&&now<u.giantUntil}
function ultimateUnavailable(u){return !u||u.retired||(isKyle(u)?kyleUltimateUnavailable(u):u.i===5?u.giantUsed:ultimateUsed)}
function startGiant(u,borrowed=null){
 if(!u||u.clone||u.retired||u.giantUsed||staffActive(u)||seaStaffActive(u))return false;
 u.giantUsed=true;u.giantRescue=borrowed?borrowed.giantRescue===true:hasAdditional(u,5);u.giantStart=clock;u.giantUntil=Infinity;u.giantGrowthElapsed=0;u.giantFromX=u.x;u.giantFromY=u.y;const [left,right]=giantBounds();u.giantToX=clamp(u.x,left,right);u.cd=0;u.anim=-100;u.normalTiles=null;u.walk=0;u.dodgeAnim=-100;
 const facing=staffFacing(u);u.dx=facing;u.dy=0;u.spriteFacing=facing;u.dir=facing>0?0:2;cancelDrag();
 // The transformation is not an extra clone or a second deployed character.
 burst(u.x,u.y,'#ffd67a',180);message('法天象地：巨大化中 · 子彈時間');return true;
}
function updateGiant(){
 const u=roster?.find(member=>member.giantUsed&&!member.giantEnded&&!member.retired);if(!u||giantGrowing(u)||clock+1e-8<u.giantUntil)return false;
 u.giantEnded=true;const rescued=u.giantRescue===true&&u.diamondShield>0&&u.hp>0;
 if(rescued){u.diamondShield=0;u.shield=0;u.hp*=.01;u.returnReady=true}else u.retired=true;
 u.normalTiles=null;u.walk=0;u.dodge=0;u.dodgeInvulnUntil=-1;
 if(staffCast?.owner===u)staffCast=null;if(seaStaffCast?.owner===u)seaStaffCast=null;
 if(hero===u){hero=null;keys.clear();clearTouchControls();for(const e of enemies)e.blocked=false}
 message(rescued?'附加五：消耗全部護盾及剩餘生命99%，取得一次重新部署資格。':'法天象地結束：'+callSigns[u.i]+' 本場永久退場，請部署其他角色。');return true;
}
function damageHero(u,amount){if(!u||u.retired||giantActive(u)||dodgeInvulnerable(u)||!(amount>0))return false;let damage=amount*(u.shield>0?.35:1);if(hasWukongPassive(u,2)&&u.diamondShield>0){damage*=.01;const absorbed=Math.min(u.diamondShield,damage);u.diamondShield=Math.max(0,u.diamondShield-absorbed);damage-=absorbed}u.hp-=damage;return true}
function updateGiantUI(){
 const u=hero,active=giantActive(u),growing=giantGrowing(u),remaining=active?(growing?giantDuration():Math.max(0,u.giantUntil-clock)):0;
 const button=$('giantButton'),touch=$('touchUltimate');button.hidden=u?.i!==5;
 const disabled=!u||!phase||paused||ended||ultimateUnavailable(u)||u.dodge>0||staffActive(u)||seaStaffActive(u);
 touch.disabled=button.disabled=disabled;touch.classList.toggle('giantKey',u?.i===5);$('touchSkill').textContent=active?'禁用':'技能';
 touch.textContent=u?.i===5?(growing?'巨大化中':active?'法天 '+Math.ceil(remaining)+'s':'法天象地'):'限定技';
 button.textContent='L · 法天象地　'+(growing?'巨大化中':active?remaining.toFixed(1)+'s':u?.giantUsed?'已使用':'就緒');
 $('giantNotice').hidden=!active;$('giantTimer').textContent=growing?'巨大化 '+Math.round(giantGrowthProgress(u)*100)+'% · 無敵':remaining.toFixed(1)+'s · 無敵 · 普攻 '+giantMultiplier()*100+'%';$('giantBarFill').style.width=(growing?100*giantGrowthProgress(u):active?100*remaining/giantDuration():0)+'%';
}
function drawGiantSweep(p,facing){
 ctx.save();ctx.globalCompositeOperation='lighter';const x=facing>0?p*cv.width:(1-p)*cv.width,g=ctx.createLinearGradient(x-170,0,x+170,0);
 g.addColorStop(0,'#ffb84a00');g.addColorStop(.5,'#ffe6a188');g.addColorStop(1,'#ffb84a00');ctx.fillStyle=g;ctx.globalAlpha=Math.sin(Math.PI*p)*.9;ctx.fillRect(0,0,cv.width,cv.height);ctx.restore();
}
function drawGiant(u){
 // The artwork is fitted to a square matching the entire map height.
 const growing=giantGrowing(u),p=growing?giantGrowthEase(u):1,size=64+(cv.height-64)*p,half=size/2,x=u.x,y=u.y;
 ctx.save();ctx.globalAlpha=.24*p;ctx.fillStyle='#d5a546';ctx.fillRect(x-half,y-half,size,size);ctx.restore();
 ctx.save();ctx.strokeStyle='#ffe1a0';ctx.lineWidth=2;ctx.globalAlpha=.6*p;ctx.strokeRect(x-half+1,y-half+1,size-2,size-2);ctx.restore();
 ctx.save();ctx.globalAlpha=1-.14*p;actor(u.i,x,y,Math.atan2(u.dy,u.dx),Math.max(0,1-(clock-u.anim)/.25),u.walk,false,false,size/64,u);ctx.restore();
}


/* Wukong P1-P4. Unlocks follow the cultivated breakthrough tier. */
const CLOUD_STUN_SECONDS=1,CLOUD_EXTRA_INVULN=.5,DODGE_MOVE_SECONDS=.18;
function hasWukongPassive(u,tier){return !!u&&(u.i===5&&types[5].tier>=tier||!u.clone&&BDAttachmentSkills.hasPassive(types[u.i].borrowedSkills,'sun_wukong_great_sage',tier))}
function passiveDamageMultiplier(u){return hasWukongPassive(u,1)?1.2:1}
function smallEnemy(e){return BDStages.enemyRank(e)==='normal'}
function bossEnemy(e){return BDStages.enemyRank(e)==='boss'}
// 既有總HP分配至各條，特殊瞬殺與普通傷害均不得溢出至下一條。
function enemyHealthBars(group){const count=group.hpBars===2&&group.hp>=2?2:1;return count===2?[Math.ceil(group.hp/2),Math.floor(group.hp/2)]:[group.hp]}
function advanceBossHealthBar(e){if(!bossEnemy(e)||e.hp>0||!Array.isArray(e.hpBars)||e.hpBarIndex+1>=e.hpBars.length)return false;e.hpBarIndex++;e.max=e.hpBars[e.hpBarIndex];e.hp=e.max;if(e.bossEyeUsed){e.weaknessRemaining=0;e.weaknessRecoverAt=null;e.weaknessFullyBrokenUntil=null;e.weaknessProtectedUntil=null}return true}
function wukongEyeEligible(e){return e.hp>0&&(smallEnemy(e)||bossEnemy(e)&&!e.bossEyeUsed&&e.weaknessInitial>0)}
function wukongEyeSlots(e){const n=e.weaknessInitial||0;return n<=1?1:n-1}
function wukongEyeActive(e){return wukongEyeEligible(e)&&!weaknessProtected(e)&&eyeRevealed(e)}
// 隱匿共用接口：種類設定初始狀態；角色能力／技能可透過破隱接口移除。
function enemyConcealed(e){return e.concealed===true}
function breakEnemyConcealment(e){if(!enemyConcealed(e)||e.hp<=0)return false;e.concealed=false;return true}
function canBreakConcealment(u){return !!u&&(hasWukongPassive(u,3)||u.breakConcealment===true)}
// 純判定，不可在篩選攻擊範圍前就解除隱匿。
function canTargetEnemy(u,e){return !enemyConcealed(e)||canBreakConcealment(u)}
function revealTarget(u,e){return canBreakConcealment(u)&&breakEnemyConcealment(e)}
function updateConcealmentReveals(){
 for(const e of enemies){if(e.hp<=0||!enemyConcealed(e))continue;if(eyeRevealed(e))breakEnemyConcealment(e)}
}
// 一般弱點：部分擊破每5秒無新擊破恢復1個；全破10秒存活後全部恢復並保護15秒。每次有效擊破刷新10秒暈眩。
const WEAKNESS_RECOVERY_SECONDS=5,WEAKNESS_STUN_SECONDS=10,WEAKNESS_PROTECTION_SECONDS=15;
function weaknessProtected(e,now=clock){return Number.isFinite(e.weaknessProtectedUntil)&&now<e.weaknessProtectedUntil}
function weaknessProtectionColor(e,now=clock){const t=Math.max(0,Math.min(1,1-(e.weaknessProtectedUntil-now)/WEAKNESS_PROTECTION_SECONDS));return 'rgb(255,'+Math.round(210+(83-210)*t)+','+Math.round(91+(94-91)*t)+')'}
function recoverEnemyWeakness(e,now=clock){
 if(!(e.hp>0)||e.weaknessInitial<=1||bossEnemy(e)&&e.bossEyeUsed)return false;
 if(Number.isFinite(e.weaknessProtectedUntil)&&now>=e.weaknessProtectedUntil)e.weaknessProtectedUntil=null;
 if(e.weaknessRemaining===0&&Number.isFinite(e.weaknessFullyBrokenUntil)&&now>=e.weaknessFullyBrokenUntil){
  e.weaknessRemaining=e.weaknessInitial;e.weaknessRecoverAt=null;
  e.weaknessProtectedUntil=e.weaknessFullyBrokenUntil+WEAKNESS_PROTECTION_SECONDS;e.weaknessFullyBrokenUntil=null;
  if(now>=e.weaknessProtectedUntil)e.weaknessProtectedUntil=null;
  if(weaknessTutorial)tutorialBroken=0;
  return true;
 }
 if(weaknessProtected(e,now)||e.weaknessRemaining<=0||e.weaknessRemaining>=e.weaknessInitial||!Number.isFinite(e.weaknessRecoverAt)||now+1e-9<e.weaknessRecoverAt)return false;
 const restored=Math.min(e.weaknessInitial-e.weaknessRemaining,1+Math.floor(Math.max(0,now-e.weaknessRecoverAt+1e-9)/WEAKNESS_RECOVERY_SECONDS));
 e.weaknessRemaining+=restored;
 e.weaknessRecoverAt=e.weaknessRemaining<e.weaknessInitial?e.weaknessRecoverAt+restored*WEAKNESS_RECOVERY_SECONDS:null;
 if(weaknessTutorial){tutorialBroken=Math.max(0,tutorialBroken-restored);tutorialRecovered=true}
 return true;
}
function breakEnemyWeakness(u,e,amount=1,attackPercent=0){
 if(!u||!(e.hp>0)||!smallEnemy(e)||!canTargetEnemy(u,e)||!Number.isInteger(amount)||amount<1||!Number.isInteger(e.weaknessInitial)||e.weaknessInitial<1||e.weaknessInitial>4||!Number.isInteger(e.weaknessRemaining)||!Number.isFinite(attackPercent)||attackPercent<0)return 0;
 recoverEnemyWeakness(e);
 if(e.weaknessRemaining<=0||weaknessProtected(e))return 0;
 // 眼瞳在悟空範圍內為專屬槽位；一般擊破只可處理仍為紅色的槽位。
 if(wukongEyeActive(e)){amount=Math.min(amount,Math.max(0,e.weaknessRemaining-wukongEyeSlots(e)));if(amount<=0)return 0}
 const atk=types[u.i]?.atk;if(e.weaknessInitial>1&&(!Number.isFinite(atk)||atk<0))return 0;
 const broken=Math.min(amount,e.weaknessRemaining);e.weaknessRemaining-=broken;
 revealTarget(u,e);
 const before=e.hp;
 if(e.weaknessInitial===1)e.hp=0;
 else e.hp=Math.max(0,e.hp-atk*broken*attackPercent/100);
 if(e.hp>0){
  e.stunUntil=Math.max(e.stunUntil??-Infinity,clock+WEAKNESS_STUN_SECONDS);
  if(e.weaknessRemaining===0){e.weaknessRecoverAt=null;e.weaknessFullyBrokenUntil=clock+WEAKNESS_STUN_SECONDS}
  else e.weaknessRecoverAt=clock+WEAKNESS_RECOVERY_SECONDS;
 }
 if(weaknessTutorial){tutorialBroken+=broken;if(tutorialBroken>=BDStages.TUTORIAL_LESSONS[wave-1].required)tutorialBreakAchieved=true;if(e.weaknessInitial>1)tutorialDamage+=before-e.hp;updateWeaknessLesson()}
 if(e.hp<=0)healReserveWukong(u);
 return broken;
}
// 火眼金睛每次有效傷害命中擊破1個；最後一擊全破才執行瞬殺。無弱點小怪仍可生成1個專屬眼瞳。
function breakWukongEye(u,e){
 if(!hasWukongPassive(u,3)||!wukongEyeEligible(e)||weaknessProtected(e))return false;
 if(smallEnemy(e)&&e.weaknessInitial===0)return true;
 if(!(e.weaknessRemaining>0))return false;
 e.weaknessRemaining--;
 if(e.weaknessRemaining===0){e.weaknessRecoverAt=null;e.weaknessFullyBrokenUntil=null;if(bossEnemy(e))e.bossEyeUsed=true;return true}
 e.weaknessRecoverAt=clock+WEAKNESS_RECOVERY_SECONDS;
 if(smallEnemy(e))e.stunUntil=Math.max(e.stunUntil??-Infinity,clock+WEAKNESS_STUN_SECONDS);
 return false;
}
function dealEnemyDamage(u,e,amount){
 if(e.hp<=0||!canTargetEnemy(u,e)||!(amount>0))return 0;
 revealTarget(u,e);recoverEnemyWeakness(e);
 const old=e.hp,execute=breakWukongEye(u,e);
 e.hp=execute?0:Math.max(0,e.hp-amount*passiveDamageMultiplier(u));
 const dealt=old-e.hp;
 if(e.hp<=0&&!advanceBossHealthBar(e))healReserveWukong(u);
 return dealt;
}
function applyHeroDebuff(u,key,duration,now=clock){
 if(!u||u.retired||hasWukongPassive(u,1)||giantActive(u,now)||!(duration>0))return false;
 u.debuffs??={};u.debuffs[key]=Math.max(u.debuffs[key]??-Infinity,now+duration);return true;
}
function hasHeroDebuff(u,key,now=clock){return !!u&&!hasWukongPassive(u,1)&&(u.debuffs?.[key]??-Infinity)>now}
function dodgeInvulnerable(u,now=clock){return !!u&&(u.dodge>0||now<(u.dodgeInvulnUntil??-Infinity))}
function beginDodgeState(u){
 u.dodge=DODGE_MOVE_SECONDS;u.dodgeAnim=clock;u.dodgeCd=1.2;
 u.dodgeInvulnUntil=clock+DODGE_MOVE_SECONDS+(hasWukongPassive(u,4)?CLOUD_EXTRA_INVULN:0);u.dodgeHits=new Set();
}
function distanceToSegment(px,py,ax,ay,bx,by){
 const dx=bx-ax,dy=by-ay,len=dx*dx+dy*dy,t=len?clamp(((px-ax)*dx+(py-ay)*dy)/len,0,1):0;
 return Math.hypot(px-(ax+t*dx),py-(ay+t*dy));
}
function cloudDodgeSweep(u,ax,ay,bx,by){
 if(!hasWukongPassive(u,4)||Math.hypot(bx-ax,by-ay)<.001)return 0;
 u.dodgeHits??=new Set();let hits=0;
 for(const e of enemies){if(e.hp<=0||!smallEnemy(e)||!canTargetEnemy(u,e)||u.dodgeHits.has(e))continue;
  const [x,y]=pos(e);if(distanceToSegment(x,y,ax,ay,bx,by)>PLAYER_RADIUS+ENEMY_RADIUS)continue;
  revealTarget(u,e);u.dodgeHits.add(e);e.stunUntil=Math.max(e.stunUntil??-Infinity,clock+CLOUD_STUN_SECONDS);hits++;
 }
 return hits;
}
function isStunned(e,now=clock){return (e.stunUntil??-Infinity)>now}
function eyeInNormalRange(u,e){
 if(!hasWukongPassive(u,3))return false;
 if(giantActive(u))return true;
 const [x,y]=pos(e),tx=Math.floor(x/W),ty=Math.floor(y/H);
 if(u.i===5)return wukongNormalTiles(u).some(([a,b])=>a===tx&&b===ty);
 if(isKyle(u)){const tile=kyleAttackTile(u);return !!tile&&tile[0]===tx&&tile[1]===ty}
 const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);return d<=types[u.i].range&&(d<35||(dx*u.dx+dy*u.dy)/Math.max(1,d)>.30);
}
function eyeRevealed(e){return eyeInNormalRange(hero,e)||clones.some(c=>eyeInNormalRange(c,e))}
function drawPassiveEnemy(e,x,y){
 if(isStunned(e))drawStunLines(e,x,y);
 if(smallEnemy(e)&&e.weaknessInitial===0&&wukongEyeActive(e))drawWukongEye(x+25,y-22,false,.85);
 if(bossEnemy(e)&&wukongEyeActive(e))drawEnemyWeaknesses(e,x,y,Math.max(20,y-135));
}
function updatePassiveUI(){
 const el=$('diamondHud'),u=hero;
 el.textContent=hasWukongPassive(u,2)?Math.ceil(u.diamondShield||0)+' / '+types[u.i].hp:'—';
}

// 凱爾：普攻僅命中面向的相鄰一格，以敵人中心所在格判定。
function kyleAttackTile(u){
 const facing=(u.spriteFacing??(u.dx<0?-1:1))<0?-1:1;
 const col=Math.floor(u.x/W)+facing,row=Math.floor(u.y/H);
 return col>=0&&col<MAP_COLS&&row>=0&&row<MAP_ROWS?[col,row]:null;
}
// 使用者正式確認：凱爾普通攻擊倍率為攻擊力 × 100%。
function kyleNormalHit(u,damage){
 const tile=kyleAttackTile(u);if(!tile)return 0;
 const [col,row]=tile;let hits=0;
 for(const e of enemies){
  if(e.hp<=0||!canTargetEnemy(u,e))continue;
  const [x,y]=pos(e);
  if(Math.floor(x/W)!==col||Math.floor(y/H)!==row)continue;
  dealEnemyDamage(u,e,damage);burst(x,y,types[u.i].color,20);hits++;
 }
 return hits;
}
// U/I/O 可選已移植的來源原生技能或常駐被動；不繼承來源其他效果。
function borrowedSkill(u,key){
 if(!u||u.clone||!['U','I','O'].includes(key))return null;
 const s=types[u.i].borrowedSkills?.[key],index=BATTLE_CHARACTER_IDS.indexOf(s?.id);
 if(index<0||index===u.i)return null;
 const base=s.cooldown??(index===KYLE_INDEX?KYLE_SKILL_COOLDOWN:6);
 return {...s,index,base,field:MORE_FIELDS[key],slot:key};
}
function borrowedSkillBlocked(u,s){return !u||!s||s.kind==='passive'||s.kind==='ultimate'&&!!u.borrowedUltimateUsed?.[s.slot]||!phase||paused||ended||tacticalOpen||u.retired||u.hp<=0||u.dodge>0||giantGrowing(u)||giantActive(u)||seaStaffActive(u)||staffActive(u)||!!kyleCast||(s.index===5&&s.key==='K'&&!!staffCast)||(s.index===5&&s.key==='O'&&clones.length>0)||(s.index===5&&s.key==='L'&&u.giantUsed)||(s.key==='U'&&!!seaStaffCast)||(s.index===KYLE_INDEX&&!kyleArt.ready)||(isKyle(u)&&clock-(u.dodgeAnim??-100)<6/KYLE_DODGE_FPS)}
// 同一效果入口接受本體或分身；冷卻、限定次數與施放鎖定只由本體處理。
function executeBorrowedEffect(u,s){
 u.anim=clock;
 if(s.index===KYLE_INDEX){
  const facing=staffFacing(u),triple=s.key==='L',depth=s.depth??2;
  const cast={owner:u,start:clock,elapsed:0,depth,facing,col:Math.floor(u.x/W),row:Math.floor(u.y/H),tiles:kyleSkillTiles(u,facing,depth),count:triple?KYLE_TRIPLE_COUNT:1,hitsDone:0,multiplier:KYLE_SKILL_DAMAGE*(triple?KYLE_TRIPLE_MULTIPLIER:1),breakWeakness:false,name:s.name,borrowed:true,bulletTime:s.bulletTime===true};
  if(u.clone){(u.borrowedKyleCasts??=[]).push(cast)}else{kyleCast=cast;u.walk=0}
 }else if(s.index===5&&s.key==='U'){const cast=createSeaCast(u);if(u.clone)u.seaCast=cast;else{u.walk=0;seaStaffCast=cast}}
 else if(s.index===5&&s.key==='I'){u.thickBindStart=clock;for(const e of enemies){if(e.hp<=0||!bindInRange(u,e)||!canTargetEnemy(u,e))continue;revealTarget(u,e);if(!isBound(e)){e.bindStart=clock;e.bindPoseAttack=e.blocked?Math.max(0,(e.cd-.8)*3):0}e.bindUntil=Math.max(e.bindUntil??-Infinity,clock+(s.bindDuration??BIND_DURATION))}}
 else if(s.index===5){const cast=createStaffCast(u);if(u.clone)u.staffCast=cast;else staffCast=cast}
 else if(s.index===4){if(!u.clone)u.hp=Math.min(types[u.i].hp,u.hp+450);burst(u.x,u.y,types[u.i].color,65)}
 else{if(s.index===1&&!u.clone)u.shield=3;hitFrom(u,s.index===2?360:175,types[u.i].atk*2.4,s.index===2,s.index);burst(u.x,u.y,types[u.i].color,110)}
}
function useBorrowedSkill(u,key){
 const s=borrowedSkill(u,key);if(borrowedSkillBlocked(u,s)||u[s.field]>1e-9)return false;
 if(s.index===5&&s.key==='O')return startClones(u,key,s);
 if(s.index===5&&s.key==='L'){if(!startGiant(u,s))return false;u.borrowedUltimateUsed??={};u.borrowedUltimateUsed[key]=true;return true}
 if(s.kind==='ultimate'){u.borrowedUltimateUsed??={};u.borrowedUltimateUsed[key]=true}else applyMoreCooldown(u,key,s.base);
 executeBorrowedEffect(u,s);
 queueCloneAction(u,key,s);
 message(key+' · '+s.name+' 已使用');return true
}
function attack(kind){if(kylePreview&&!['J','K','L'].includes(kind))return;if(!hero||!phase||paused||ended||tacticalOpen||hero.dodge>0||hero.retired)return;const u=hero,t=types[u.i];if(borrowedSkill(u,kind)){useBorrowedSkill(u,kind);return}if(kyleCast?.owner===u)return;if(giantGrowing(u))return;if(giantActive(u)){if(kind==='J'&&u.cd<=0){u.cd=t.rate;u.anim=clock;wukongNormalHit(u,t.atk);queueCloneAction(u,'J')}return}if(isKyle(u)){if(kyleCast||staffActive(u)||!kyleArt.ready||clock-(u.dodgeAnim??-100)<6/KYLE_DODGE_FPS)return;if(kind==='K'||kind==='L'){if(startKyleSkill(u,kind==='L')&&kind==='K')queueCloneAction(u,'K');return}if(['U','I','O'].includes(kind))return}if(giantGrowing(u)||giantActive(u)&&kind!=='J')return;if(staffActive(u)||seaStaffActive(u))return;if(kind==='J'){if(u.cd>0)return;u.cd=t.rate;u.anim=clock;if(isKyle(u)){kyleNormalHit(u,t.atk)}else if(u.i===5){wukongNormalHit(u,t.atk)}else{hit(t.range,t.atk,true);burst(u.x+u.dx*Math.min(t.range*.65,120),u.y+u.dy*Math.min(t.range*.65,120),t.color,Math.min(t.range*.6,100));}queueCloneAction(u,'J')}
else if(kind==='K'){if(u.skillCd>0)return;if(u.i===5){if(startStaff(u))queueCloneAction(u,'K');return}applyMoreCooldown(u,'K',6);u.anim=clock;if(u.i===4){u.hp=Math.min(t.hp,u.hp+450);burst(u.x,u.y,t.color,65)}else{if(u.i===1)u.shield=3;hit(u.i===2?360:u.i===5?200:175,t.atk*2.4,u.i===2);burst(u.x,u.y,t.color,110)}message(t.skill+' 已使用');queueCloneAction(u,'K')}
else if(kind==='U'&&u.i===5){if(startSeaStaff(u))queueCloneAction(u,'U')}
else if(kind==='I'&&u.i===5){if(startBind(u))queueCloneAction(u,'I')}
else if(kind==='O'&&u.i===5){startClones(u)}
else if(kind==='L'&&u.i===5){startGiant(u)}
else if(kind==='L'&&!ultimateUsed){ultimateUsed=true;u.anim=clock;hit(260,t.atk*5,false);burst(u.x,u.y,'#ffe18b',260);message('單場限定技能已使用')}
}
function dodge(){if(giantActive(hero)||isKyle(hero)&&(!phase||kyleCast||!kyleArt.ready))return;if(!hero||paused||ended||tacticalOpen||hero.dodgeCd>0||staffActive(hero)||heroMovementLocked(hero))return;const v=moveVector();if(v[0]||v[1])face(...v);beginDodgeState(hero);if(isKyle(hero)){hero.dodgeFacing=staffFacing(hero);hero.anim=-100;}else burst(hero.x,hero.y,'#9ae9ff',35)}
const controls=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','KeyJ','KeyK','KeyL','KeyU','KeyI','KeyO','Space']);
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='Tab'&&phase&&!ended){e.preventDefault();if(!e.repeat)setTacticalOpen(!tacticalOpen);return}if(!controls.has(e.code))return;e.preventDefault();if(e.code==='Space'){if(!e.repeat&&phase&&!ended)$('pause').click();return}if(tacticalOpen)return;keys.add(e.code);if(e.repeat)return;if(e.code.startsWith('Shift'))dodge();if(['KeyJ','KeyK','KeyL','KeyU','KeyI','KeyO'].includes(e.code))attack(e.code.slice(3))});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear()});
$('start').onclick=()=>{if(hero&&!phase&&!ended&&!drag&&selectedUnit===null){if(guardFormalBattle())return;phase=true;if(isKyle(hero))hero.kyleEntryFreeUltimate=hasKyleAdditional(hero,3);tacticalOpen=false;keys.clear();clearTouchControls();beginWave();ui()}};
$('pause').onclick=()=>{if(!phase||ended)return;paused=!paused;keys.clear();clearTouchControls();if(paused)setTacticalOpen(true);$('pause').textContent=paused?'繼續':'暫停';ui()};
$('tacticalToggle').onclick=()=>setTacticalOpen(!tacticalOpen);
$('exitBattle').onclick=()=>{if(confirm('確定退出本次作戰並返回大廳？'))location.href=weaknessTutorial?'stage-select.html?v=35':kylePreview?'index.html?v=1.24&kylePreview=1#training/kyle/level':'index.html?v=1.24'};
$('speed').onclick=()=>{speed=speed===1?2:1;$('speed').textContent=speed+'×'};
$('reset').onclick=reset;$('retreat').onclick=()=>{if(!phase){hero=null;message('可以重新拖曳角色。');ui()}};$('mobileRetreat').onclick=()=>$('retreat').click();$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>message('無法全螢幕，仍可正常遊玩。'));else message('此瀏覽器不支援網頁全螢幕，仍可正常遊玩。')};

 // 六種小怪使用橫向六幀 WebP；Boss 保留舊圖。素材可選擇本機匯入。
 const ENEMY_ART_TYPES={normal:'wolf',fast:'crow',heavy:'boar',wraith_beast:'wraith_beast',snake:'snake',bear:'bear',fish:'fish',boss:'tyrant'};
 const NEW_ENEMY_NAMES={wraith_beast:'貓妖',snake:'蛇妖',bear:'熊妖',fish:'魚妖'};
 const ENEMY_ART_ACTIONS=['move','attack','death'];
 const ENEMY_ART_FPS={move:12,attack:12,death:8};
 const BOSS_ART={move:{frames:8,fps:8},attack:{frames:11,fps:10},death:{frames:11,fps:8}};
 function enemyArtSpec(kind,action){if(kind==='boss'){const s=BOSS_ART[action];return {frames:s.frames,fps:s.fps,width:s.frames*320,height:256}}return {frames:6,fps:action==='move'?({wraith_beast:16,snake:10,bear:8,fish:12}[kind]??ENEMY_ART_FPS.move):ENEMY_ART_FPS[action],width:2048,height:682}}
 const ENEMY_ART={};let enemyDeathVisuals=[],catSpawned=0,snakeSpawned=0,bearSpawned=0;
 function enemyArtReady(im,kind,action){const s=enemyArtSpec(kind,action);return !!im&&im.complete&&im.naturalWidth===s.width&&im.naturalHeight===s.height}
 function wraithBeastReady(){return ENEMY_ART_ACTIONS.every(action=>enemyArtReady(ENEMY_ART.wraith_beast?.[action],'wraith_beast',action))}
 function reportEnemyArt(){
  const status=$('enemyArtStatus');if(!status)return;
  const count=kind=>ENEMY_ART_ACTIONS.filter(action=>enemyArtReady(ENEMY_ART[kind]?.[action],kind,action)).length;
  const baseLoaded=['normal','fast','heavy'].reduce((n,kind)=>n+count(kind),0),cat=count('wraith_beast'),snake=count('snake'),bear=count('bear'),fish=count('fish'),boss=count('boss');
  status.textContent='原有小怪動畫 '+baseLoaded+'/9；貓妖 '+cat+'/3、蛇妖 '+snake+'/3、熊妖 '+bear+'/3、魚妖 '+fish+'/3、暴君 '+boss+'/3'+(cat+snake+bear+fish+boss===15?'（動畫齊全）':'（素材未齊，仍會出場）')+'；本場生成：貓妖 '+catSpawned+'、蛇妖 '+snakeSpawned+'、熊妖 '+bearSpawned+' 隻';
 }
 function initEnemyArt(){
  const localFish=BDStages.loadFishArt();
  for(const [kind,name] of Object.entries(ENEMY_ART_TYPES)){
   ENEMY_ART[kind]={};
   for(const action of ENEMY_ART_ACTIONS){
    const im=new Image();ENEMY_ART[kind][action]=im;
    im.onload=im.onerror=()=>{if(ENEMY_ART[kind]?.[action]===im)reportEnemyArt()};
    const src='assets/enemies/'+name+'/'+action+(kind==='snake'||kind==='bear'||kind==='boss'?'.png':'.webp')+(kind==='fish'?'?v=7.99':'?v=7.64');
    if(kind==='fish'&&localFish?.['fish/'+action]){
     im.onerror=()=>{if(ENEMY_ART[kind]?.[action]!==im)return;im.onerror=()=>reportEnemyArt();im.src=src};
     im.src='data:image/webp;base64,'+localFish['fish/'+action];
    }else im.src=src;
   }
  }
  reportEnemyArt();
 }
 function enemyArtFrame(action,elapsed,kind){const s=enemyArtSpec(kind,action),i=Math.max(0,Math.floor((elapsed||0)*s.fps));return action==='move'?i%s.frames:Math.min(s.frames-1,i)}
 function enemyFacing(e){
  if(e.artFacing===1||e.artFacing===-1)return e.artFacing;
  const path=enemyPath(e),n=Math.min(path.length-2,Math.floor(e.p)),dx=path[n+1][0]-path[n][0];return dx<0?-1:1;
 }
 // 攻擊動畫與移動鎖共用同一組幀數／FPS，不依賴圖片是否載入。
 function enemyAttackDuration(e){const s=enemyArtSpec(e.k,'attack');return s.frames/s.fps}
 function enemyAttackRemaining(e){return Number.isFinite(e.artAttack)?Math.max(0,enemyAttackDuration(e)-e.artAttack):0}
 function enemyAttacking(e){return enemyAttackRemaining(e)>1e-9}
 function enemyArtPose(e){if(enemyAttacking(e))return ['attack',e.artAttack];if(e.blocked)return e.k==='boss'?['move',0]:['attack',0];return ['move',e.artWalk||0]}
 function updateEnemyAction(e,dt){
  if(e.hp<=0)return;
  const actionDt=enemyActionDelta(e,dt);if(actionDt<=0)return;
  const [x,y]=pos(e),lockedFor=enemyAttackRemaining(e);
  if(Number.isFinite(e.artAttack))e.artAttack=Math.min(enemyAttackDuration(e),e.artAttack+actionDt);
  e.cd=Math.max(0,e.cd-actionDt);
  const near=hero&&Math.hypot(x-hero.x,y-hero.y)<48;
  e.blocked=!!near&&hero.dodge<=0;
  // 離開攻擊範圍、閃避或換角均不能提前解除當次攻擊的位移鎖。
  if(enemyAttacking(e))return;
  if(e.blocked){
   if(e.cd<=1e-9){
    e.artAttack=0;
    if(enemyConcealed(e))breakEnemyConcealment(e);
    if(Math.abs(hero.x-x)>1)e.artFacing=hero.x<x?-1:1;
    const damaged=damageHero(hero,e.atk);e.cd=1.1;
    if(damaged)burst(hero.x,hero.y,'#f59aa4',22);
   }
   return;
  }
  // 本更新跨越攻擊結束時，僅使用結束後剩餘時間移動，不補走攻擊期間距離。
  const moveDt=Math.max(0,actionDt-lockedFor);
  if(moveDt<=1e-9)return;
  const np=Math.min(enemyPath(e).length-1,e.p+e.v*moveDt),[nx,ny]=pos({p:np,route:e.route});
  if(walkable(nx,ny,ENEMY_RADIUS)){
   e.p=np;e.artWalk=(e.artWalk||0)+moveDt;
   if(Math.abs(nx-x)>.001)e.artFacing=nx<x?-1:1;
  }
 }
 function drawEnemyArt(kind,action,elapsed,x,y,facing){
  let im=ENEMY_ART[kind]?.[action];
  if((Object.hasOwn(NEW_ENEMY_NAMES,kind)||kind==='boss')&&action!=='death'&&!enemyArtReady(im,kind,action)&&enemyArtReady(ENEMY_ART[kind]?.move,kind,'move')){im=ENEMY_ART[kind].move;action='move';elapsed=0;}
  if(!enemyArtReady(im,kind,action))return false;
  const frames=enemyArtSpec(kind,action).frames,frame=enemyArtFrame(action,elapsed,kind),sx=Math.round(frame*im.naturalWidth/frames),ex=Math.round((frame+1)*im.naturalWidth/frames);
  const w=kind==='boss'?190:kind==='fish'?94:kind==='snake'?120:kind==='bear'?112:kind==='heavy'?84:kind==='fast'?66:72,h=w*im.naturalHeight/(ex-sx);
  // 蛇、熊三組動畫已統一腳底基準 y=440；維持腳底定位及原始比例。
  const dy=kind==='boss'?18-h*236/256:kind==='fish'?12-h*({move:480,attack:610,death:560}[action]||480)/682:kind==='snake'||kind==='bear'?18-h*440/682:-h/2;
  ctx.save();ctx.translate(x,y);ctx.scale(kind==='fish'?-facing:facing,1);ctx.imageSmoothingEnabled=true;ctx.drawImage(im,sx,0,ex-sx,im.naturalHeight,-w/2,dy,w,h);ctx.restore();return true;
 }
 function enqueueEnemyDeath(e){
  if(!enemyArtReady(ENEMY_ART[e.k]?.death,e.k,'death')||enemyConcealed(e)&&!eyeRevealed(e))return;
  const [x,y]=pos(e);enemyDeathVisuals.push({kind:e.k,x,y,facing:enemyFacing(e),age:0});
 }
 function advanceEnemyDeath(dt){enemyDeathVisuals=enemyDeathVisuals.filter(e=>{const s=enemyArtSpec(e.kind,'death');return (e.age+=dt)<s.frames/s.fps})}
 async function importEnemyArt(file){
  if(!file||file.size>12*1024*1024)throw Error('素材包不存在或過大');
  const raw=JSON.parse(await file.text()),next={};
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('素材包格式錯誤');
  // 相容原有九張素材包；也允許只載入單一敵人的完整三張素材。
  const selected=Object.entries(ENEMY_ART_TYPES).filter(([,name])=>ENEMY_ART_ACTIONS.some(action=>Object.hasOwn(raw,name+'/'+action)));
  if(!selected.length)throw Error('素材包未包含支援的敵人');
  await Promise.all(selected.map(async ([kind,name])=>{
   next[kind]={};
   await Promise.all(ENEMY_ART_ACTIONS.map(async action=>{
    const value=raw[name+'/'+action];if(typeof value!=='string'||value.length>2e6||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error(name+'/'+action+' 素材格式錯誤');
    const im=new Image();im.src=(value.startsWith('iVBORw0KGgo')?'data:image/png;base64,':'data:image/webp;base64,')+value;await im.decode();
    if(!enemyArtReady(im,kind,action)){const s=enemyArtSpec(kind,action);throw Error(name+'/'+action+' 必須是 '+s.width+'×'+s.height+' PNG 或 WebP')}
    next[kind][action]=im;
   }));
  }));
  for(const kind of Object.keys(next))ENEMY_ART[kind]=next[kind];
  reportEnemyArt();
 }
 function setupEnemyArtImport(){
  const input=$('enemyArtFile'),status=$('enemyArtStatus');
  input.onchange=async()=>{if(!input.files?.[0])return;input.disabled=true;try{await importEnemyArt(input.files[0]);status.textContent+='（本次頁面）'}catch(err){status.textContent='載入失敗：'+err.message}finally{input.disabled=false;input.value=''}};
 }

// 各入口各自保留原 1.45 秒出怪間隔；同一波可同時由多個入口出怪。
function spawnStageEnemies(dt){
 for(let route=0;route<routes.length;route++){
  const index=queue.findIndex(e=>e.route===route);if(index<0)continue;
  if((spawn[route]-=dt)>0)continue;
  const group=queue.splice(index,1)[0],k=group.kind,a=BDStages.ENEMIES[k],hpBars=enemyHealthBars(group);
  enemies.push({k,rank:group.rank,route,p:0,hp:hpBars[0],max:hpBars[0],hpBars,hpBarIndex:0,bossEyeUsed:false,weaknessInitial:group.weaknessCount,weaknessRemaining:group.weaknessCount,weaknessRecoverAt:null,weaknessFullyBrokenUntil:null,weaknessProtectedUntil:null,v:weaknessTutorial?.30:a.v,atk:weaknessTutorial?10:a.atk,cd:0,blocked:false,concealed:group.concealed===true});
  if(k==='wraith_beast')catSpawned++;else if(k==='snake')snakeSpawned++;else if(k==='bear')bearSpawned++;
  if(Object.hasOwn(NEW_ENEMY_NAMES,k))reportEnemyArt();
  spawn[route]=1.45;
 }
}
function tick(dt,kyleDt=dt){clock+=dt;if(roster?.[KYLE_INDEX]){roster[KYLE_INDEX].kyleClock+=kyleDt;syncKyleCharges(roster[KYLE_INDEX])}for(const e of enemies)recoverEnemyWeakness(e);updateKyleSkill(kyleDt);updateGiant();for(const member of roster)for(const k of ['cd','skillCd','seaStaffCd','bindCd','cloneCd','dodgeCd','shield'])member[k]=Math.max(0,member[k]-((isKyle(member)||kyleBulletActive()&&kyleCast?.owner===member)?kyleDt:dt));if(hero){const u=hero;if(heroMovementLocked(u)){u.walk=0;u.dodge=Math.max(0,u.dodge-dt)}else{let [x,y]=moveVector();if(u.dodge>0){x=u.dx;y=u.dy}else if(x||y)face(x,y);const v=u.dodge>0?types[u.i].dodgeSpeed:types[u.i].moveSpeed;const wasWalking=u.walk,wasDodging=u.dodge>0,oldX=u.x,oldY=u.y,moveDt=wasDodging?Math.min(dt,u.dodge):dt;u.walk=(giantActive(u)?moveGiant(u,x*v*moveDt):moveOnTerrain(u,x*v*moveDt,y*v*moveDt))?Math.hypot(x,y):0;if(wasDodging)cloudDodgeSweep(u,oldX,oldY,u.x,u.y);if(u.walk&&!wasWalking)u.walkStart=clock;u.dodge=Math.max(0,u.dodge-dt);if(keys.has('KeyJ')||touchAttackHeld)attack('J')}}
if(!phase){fx=fx.filter(f=>(f.t-=dt)>0);return}
spawnStageEnemies(dt);
updateConcealmentReveals();
for(const e of enemies)updateEnemyAction(e,dt);
updateConcealmentReveals();
updateStaff();updateSeaStaff();updateClones(dt);enemies=enemies.filter(e=>{if(e.hp<=0){enqueueEnemyDeath(e);kills++;codexKills[e.k]=(codexKills[e.k]||0)+1;return false}if(e.p>=enemyPath(e).length-1){life--;return false}return true});if(life<=0||hero?.hp<=0){life=Math.max(0,life);finish(false);return}
if(!queue.length&&!enemies.length){if(!tutorialWavePassed()){tutorialFailure='本波未完成弱點擊破目標，請再次作戰，先依提示使用切換技。';finish(false);return}if(wave===stage.waves.length){finish(true);return}nextWave+=dt;if(nextWave>=5)beginWave()}fx=fx.filter(f=>(f.t-=dt)>0)}
function px(x,y,w,h,c,a=1){ctx.save();ctx.globalAlpha*=a;ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));ctx.restore()}
function pxStroke(x,y,w,h,c){ctx.strokeStyle=c;ctx.lineWidth=1;ctx.strokeRect(Math.round(x)+.5,Math.round(y)+.5,Math.round(w),Math.round(h))}
function pixelAura(x,y,c,t){for(let i=0;i<8;i++){let a=i*Math.PI/4,dx=Math.round(Math.cos(a)*(14+t*7)),dy=Math.round(Math.sin(a)*(8+t*5));px(x+dx-1,y+dy-1,3,3,c,.55)}}
function pixelBurst(x,y,c,t){for(let i=0;i<8;i++){let a=i*Math.PI/4,dx=Math.round(Math.cos(a)*(8+t*18)),dy=Math.round(Math.sin(a)*(8+t*18));px(x+dx-2,y+dy-2,4,4,c,1-t*.55)}}

const WUKONG_SPRITE_DIR='assets/characters/sun_wukong_great_sage/';
const WUKONG_ANIMATIONS={walk:{frames:6,fps:12,loop:true},attack:{frames:6,fps:24,loop:false},dodge:{frames:6,fps:18,loop:false},skill:{frames:10,fps:10,loop:false,size:96},staff:{frames:8,fps:20,loop:true,size:96}};
for(const [name,a] of Object.entries(WUKONG_ANIMATIONS)){a.image=new Image();a.image.src=WUKONG_SPRITE_DIR+name+'.png';}
function spriteFrame(...args){return BDAnimationFrame.spriteFrame(...args)}
function wukongPose(u,now){if(staffActive(u))return ['skill',staffPoseElapsed(now-staffFor(u).start)];const dodgeElapsed=now-(u.dodgeAnim??-100),attackElapsed=now-u.anim;if(dodgeElapsed>=0&&dodgeElapsed<6/18)return ['dodge',dodgeElapsed];if(attackElapsed>=0&&attackElapsed<6/24)return ['attack',attackElapsed];return ['walk',u.walk?Math.max(0,now-(u.walkStart??now)):0]}
function drawWukongSprite(x,y,angle,u,scale){
 if(WukongArt.active()){
  const facing=u?staffFacing(u):(Math.cos(angle)<0?-1:1);let name='walk',frame=0;
  if(u){const age=clock-u.anim,dodgeAge=clock-(u.dodgeAnim??-100),bindAge=clock-(u.thickBindStart??-100),cloneAge=clock-(u.thickCloneStart??-100);
   if(giantGrowing(u)){name='giant';frame=Math.min(7,Math.floor(giantGrowthProgress(u)*8))}
   else if(giantActive(u)&&!(age>=0&&age<6/24)){name='giant';frame=7}
   else if(seaStaffActive(u)){name='seaCast';frame=Math.min(7,Math.floor((clock-seaStaffFor(u).start)/SEA_STAFF_END*8))}
   else if(staffActive(u)){name='skill';frame=Math.min(7,Math.floor(staffPoseElapsed(clock-staffFor(u).start)*8))}
   else if(dodgeAge>=0&&dodgeAge<6/18){name='dodge';frame=Math.floor(dodgeAge/(6/18)*8)}
   else if(age>=0&&age<6/24){name='attack';frame=Math.floor(age/(6/24)*8)}
   else if(bindAge>=0&&bindAge<.65){name='bind';frame=Math.floor(bindAge/.65*8)}
   else if(cloneAge>=0&&cloneAge<.8){name='clone';frame=Math.floor(cloneAge/.8*8)}
   else if(u.walk){frame=Math.floor(Math.max(0,clock-(u.walkStart??clock))*12)%8}
  }
  const giant=u&&giantActive(u);if(WukongArt.paint(ctx,name,frame,x,y,(giant?64:88)*scale,facing,giant?'center':'feet'))return true;
 }
 if(u&&drawSeaCastSprite(u,x,y,scale))return true;const [name,elapsed]=u?wukongPose(u,clock):['walk',0],a=WUKONG_ANIMATIONS[name],img=a.image,size=a.size||64;if(!img.complete||img.naturalWidth!==a.frames*size||img.naturalHeight!==size)return false;ctx.save();ctx.translate(Math.round(x),Math.round(y));// Upright high-angle artwork: mirror horizontally, never rotate the image.
 const facing=u?(name==='skill'?staffFor(u).facing:(u.spriteFacing??(u.dx<0?-1:1))):(Math.cos(angle)<0?-1:1);ctx.scale(scale*facing,scale);ctx.imageSmoothingEnabled=false;ctx.drawImage(img,spriteFrame(a,elapsed)*size,0,size,size,-32,-32,64,64);ctx.restore();return true}

function actor(i,x,y,angle,attack=0,walk=0,enemy=false,buff=false,scale=1,unit=null){
 if(!enemy&&i===KYLE_INDEX&&drawKyleSprite(x,y,angle,unit,scale))return;
 if(!enemy&&i===5&&drawWukongSprite(x,y,angle,unit,scale))return;
 const color=enemy?['#c96670','#e5a65d','#a484c5','#ed5f77'][i]:types[i].color;
 const hair=enemy?'#53616c':hairColors[i],step=walk?Math.round(Math.sin(clock*15+i)*3):0;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
 ctx.fillStyle='#07141b70';ctx.beginPath();ctx.ellipse(2,3,18,16,0,0,Math.PI*2);ctx.fill();
 if(buff)pixelAura(0,0,color,(Math.sin(clock*6)+1)/2);
 ctx.rotate(angle);
 // Top-down sprite: facing right in local coordinates.
 px(-15,-10+step,10,7,'#17232f');px(-15,3-step,10,7,'#17232f');
 px(-9,-13,20,26,'#1c2934');px(-7,-11,16,22,color);px(-8,-8,5,16,'#ffffff26');
 px(-6,-8,16,16,hair);px(-4,-10,12,20,hair);px(7,-5,5,10,enemy?'#8e9ca8':'#efd0b8');
 px(0,-13,9,5,'#35485b');px(0,8,9,5,'#35485b');
 const l=Math.round(attack*8);
 if(enemy){px(9+l,-5,9,10,color);px(15+l,-3,4,6,'#e6a2a4')}
 else if(i===1){px(12+l,-15,6,30,'#263a51');px(14+l,-12,6,24,color);px(16+l,-3,4,6,'#d9e9ff')}
 else if(i===2){px(7,6,25+l,5,'#17232f');px(25+l,5,7,7,'#b6c6d2');if(attack>.5)px(33+l,4,6,9,'#ffe09b')}
 else if(i===3){px(4,12,25,4,'#59436e');px(25+l,8,8,12,color)}
 else if(i===5){px(-9,-13,20,4,'#b94336');px(-9,9,20,4,'#b94336');px(-6,-11,15,3,'#e9bd57');px(7,-9,5,18,'#f0d493');ctx.save();ctx.translate(10,10);ctx.rotate(-attack*1.5);px(-17,-2,57,5,'#a85132');px(-17,-3,8,7,'#e9bd57');px(32,-3,8,7,'#e9bd57');ctx.restore()}else if(i===4){px(8,7,13,12,'#e0e9ef');px(13,8,3,10,color);px(10,11,9,3,color)}
 else{px(8+l,8,24,4,'#dbe5ef');px(9+l,5,4,10,color)}
 ctx.restore();
}
function drawTile(x,y,k){
 const a=x*90,b=y*90,road=ground.has(k);
 let base=road?scene.road:scene.ground[(x+y)%2];
 if(entryCells.has(k))base='#884951';if(defenseCells.has(k))base='#326f90';
 px(a,b,90,90,base);
 if(road){
  px(a+4,b+4,82,2,'#ffffff12');px(a+4,b+84,82,2,'#101b2420');
  for(let j=0;j<4;j++)px(a+10+j*20,b+42,8,2,'#ffffff12');
  // Continuous outline only where road touches solid terrain.
  if(!ground.has((x-1)+','+y))px(a,b,3,90,'#a5b9b5');
  if(!ground.has((x+1)+','+y))px(a+87,b,3,90,'#a5b9b5');
  if(!ground.has(x+','+(y-1)))px(a,b,90,3,'#a5b9b5');
  if(!ground.has(x+','+(y+1)))px(a,b+87,90,3,'#a5b9b5');
 }else{
  px(a+5,b+5,80,80,scene.inner);px(a+5,b+5,80,5,scene.top);px(a+5,b+80,80,5,scene.bottom);
  for(let j=0;j<4;j++){const dx=11+((x*23+y*13+j*31)%65),dy=11+((x*17+y*29+j*19)%65);px(a+dx,b+dy,7,4,scene.detail[0]);px(a+dx+2,b+dy-3,3,4,scene.detail[1])}
 }
}
function groundRing(x,y,r,color,alpha=1){ctx.save();ctx.globalAlpha*=alpha;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();ctx.restore()}
// 保留原有多 Boss 配置；各自血量獨立顯示。
// 種類只決定原美術及動作；階級決定血條和名稱。
// 魚妖素材缺失時才使用簡單輪廓與地下波紋，不冒用其他怪物動畫。
function drawFishPlaceholder(e,x,y){
 const hidden=enemyConcealed(e),phase=(e.artWalk||0)*8;
 ctx.save();ctx.translate(x,y);
 if(hidden){
  ctx.strokeStyle='#85c9c880';ctx.lineWidth=2;
  for(let n=0;n<3;n++){const r=9+n*7+(Math.sin(phase+n)*2);ctx.beginPath();ctx.ellipse(0,0,r,r*.37,0,0,Math.PI*2);ctx.stroke()}
 }else{
  ctx.scale(enemyFacing(e),1);const lift=enemyAttacking(e)?-Math.sin(Math.PI*clamp(e.artAttack/enemyAttackDuration(e),0,1))*18:Math.sin(phase)*2;
  ctx.translate(0,lift);
  ctx.fillStyle='#38666f';ctx.strokeStyle='#9ad2ce';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,0,22,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-16,0);ctx.lineTo(-30,-10);ctx.lineTo(-27,0);ctx.lineTo(-30,10);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffe2a6';ctx.beginPath();ctx.arc(14,-2,2,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function drawFishArt(e,x,y){const [action,elapsed]=enemyConcealed(e)?['move',e.artWalk||0]:enemyAttacking(e)?['attack',e.artAttack]:['move',e.artWalk||0];if(!drawEnemyArt('fish',action,elapsed,x,y,enemyFacing(e)))drawFishPlaceholder(e,x,y)}
// 紅色裂痕以固定槽位顯示：未擊破為閉合外框，已擊破分成左右張開的兩半。
function drawCrackIcon(x,y,open,color='#ff535e',scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.strokeStyle=color;ctx.lineWidth=1.65;ctx.lineJoin='round';ctx.lineCap='round';
 const gap=open?2.8:0;ctx.globalAlpha*=open?.65:1;
 ctx.beginPath();ctx.moveTo(-gap,-8);ctx.lineTo(-6-gap,-5);ctx.lineTo(-8-gap,2);ctx.lineTo(-3-gap,8);ctx.lineTo(-1-gap,4);ctx.lineTo(2-gap,0);ctx.lineTo(-2-gap,-3);ctx.closePath();ctx.stroke();
 ctx.beginPath();ctx.moveTo(gap,-8);ctx.lineTo(6+gap,-4);ctx.lineTo(8+gap,2);ctx.lineTo(4+gap,7);ctx.lineTo(-3+gap,8);ctx.lineTo(-1+gap,4);ctx.lineTo(2+gap,0);ctx.lineTo(-2+gap,-3);ctx.closePath();ctx.stroke();ctx.restore();
}
// 金色空心眼框＋紅色火焰瞳仁；已破閉眼分離線，區別金色保護裂痕。
const WUKONG_EYE_ICON=new Image();WUKONG_EYE_ICON.src='assets/ui/wukong_weakness_eye.webp?v=1';
function drawWukongEye(x,y,open,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.lineWidth=1.5;ctx.strokeStyle='#ffe18b';ctx.lineJoin='round';ctx.lineCap='round';
 if(open){ctx.globalAlpha*=.5;ctx.beginPath();ctx.moveTo(-10,-4);ctx.quadraticCurveTo(0,-10,10,-4);ctx.moveTo(-10,4);ctx.quadraticCurveTo(0,10,10,4);ctx.stroke()}
 else if(WUKONG_EYE_ICON.complete&&WUKONG_EYE_ICON.naturalWidth>0){ctx.drawImage(WUKONG_EYE_ICON,-11,-7.046875,22,14.09375)}
 else{ctx.beginPath();ctx.moveTo(-10,0);ctx.quadraticCurveTo(0,-12,10,0);ctx.quadraticCurveTo(0,12,-10,0);ctx.closePath();ctx.stroke();ctx.fillStyle='#ff343b';ctx.beginPath();ctx.moveTo(0,-6);ctx.bezierCurveTo(5,-2,5,2,0,5);ctx.bezierCurveTo(-5,3,-3,-1,-2,-3);ctx.quadraticCurveTo(-2,1,0,-6);ctx.fill()}
 ctx.restore();
}
function drawEnemyWeaknesses(e,x,y,barY){
 const n=e.weaknessInitial;if(!n)return;
 const center=clamp(x,10+(n-1)*11,MAP_WIDTH-10-(n-1)*11),cy=Math.max(11,barY-12);
 const locked=weaknessProtected(e),color=locked?weaknessProtectionColor(e):'#ff535e';
 const eyes=wukongEyeActive(e)?Math.min(n,wukongEyeSlots(e)):0;
 for(let j=0;j<n;j++){const cx=center+(j-(n-1)/2)*22,open=j>=e.weaknessRemaining;if(j<eyes)drawWukongEye(cx,cy,open);else drawCrackIcon(cx,cy,open,color)}
 if(locked){
  const width=n*22-4,fraction=clamp((e.weaknessProtectedUntil-clock)/WEAKNESS_PROTECTION_SECONDS,0,1);px(center-width/2,cy+10,width,2,'#392129');px(center-width/2,cy+10,width*fraction,2,color);
  // 保護標記：中央小鎖，避免與悟空側邊的黃色特殊弱點混淆。
  ctx.save();ctx.translate(center,Math.max(7,cy-15));ctx.strokeStyle='#ffe18b';ctx.lineWidth=1.5;ctx.fillStyle='#18232d';ctx.beginPath();ctx.arc(0,-2,3,Math.PI,0);ctx.stroke();ctx.fillRect(-5,-2,10,7);ctx.strokeRect(-5,-2,10,7);ctx.restore();
 }else if(Number.isFinite(e.weaknessFullyBrokenUntil)){
  const width=n*22-4,fraction=clamp((e.weaknessFullyBrokenUntil-clock)/WEAKNESS_STUN_SECONDS,0,1);px(center-width/2,cy+10,width,2,'#392129');px(center-width/2,cy+10,width*fraction,2,'#ff535e');
 }else if(Number.isFinite(e.weaknessRecoverAt)&&e.weaknessRemaining>0&&e.weaknessRemaining<n){
  const fraction=clamp((e.weaknessRecoverAt-clock)/WEAKNESS_RECOVERY_SECONDS,0,1),width=n*22-4;
  px(center-width/2,cy+10,width,2,'#392129');px(center-width/2,cy+10,width*fraction,2,'#ff535e');
 }
}
function drawStunLines(e,x,y){
 const remaining=Math.max(0,(e.stunUntil??0)-clock);if(!remaining)return;
 const h=e.k==='fish'?(enemyAttacking(e)?140:64):e.k==='bear'||e.k==='snake'?78:e.k==='boss'?135:26;
 const cy=Math.max(9,y-h-35),cx=clamp(x,28,MAP_WIDTH-28),t=clock*3.2;
 ctx.save();ctx.strokeStyle='#ffe18b';ctx.fillStyle='#ffe18b';ctx.lineWidth=1.8;ctx.lineCap='round';
 for(let j=0;j<3;j++){const a=t+j*Math.PI*2/3;ctx.beginPath();ctx.ellipse(cx,cy,22,6,0,a,a+.7);ctx.stroke();const sx=cx+22*Math.cos(a+.7),sy=cy+6*Math.sin(a+.7);ctx.beginPath();ctx.moveTo(sx-2,sy);ctx.lineTo(sx+2,sy);ctx.moveTo(sx,sy-2);ctx.lineTo(sx,sy+2);ctx.stroke()}
 ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#142330';ctx.lineWidth=3;const label=Math.ceil(remaining)+'s';ctx.strokeText(label,cx,cy);ctx.fillText(label,cx,cy);ctx.restore();
}
function drawEnemyRankHud(e,x,y){
 const rank=BDStages.enemyRank(e);if(rank==='boss')return;
 const elite=rank==='elite',barY=Math.max(2,y-(e.k==='boss'?135:e.k==='fish'?(enemyAttacking(e)?140:64):e.k==='snake'||e.k==='bear'?78:26));
 px(x-19,barY,38,5,'#10151e');px(x-18,barY+1,36*clamp(e.hp/e.max,0,1),3,elite?'#e9be69':'#ef8791');
 if(rank==='normal'&&e.hp>0&&!enemyConcealed(e)&&e.weaknessInitial>0)drawEnemyWeaknesses(e,x,y,barY);
 if(elite){ctx.save();ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.lineWidth=3;ctx.strokeStyle='#10151e';ctx.fillStyle='#ffe1a0';const name='精英 · '+BDStages.ENEMIES[e.k].name;const ty=Math.max(15,barY-2);ctx.strokeText(name,x,ty);ctx.fillText(name,x,ty);ctx.restore()}
}
function updateBossHud(){
 const hud=$('bossHealthHud'),battle=$('battle'),active=phase&&!ended?enemies.filter(e=>BDStages.enemyRank(e)==='boss'&&e.hp>0&&!enemyConcealed(e)):[];
 hud.hidden=!active.length;battle.classList.toggle('bossActive',!!active.length);
 const html=active.map(e=>{const hp=Math.max(0,Math.ceil(e.hp)),max=e.max,name=BDStages.ENEMIES[e.k].name,bars=e.hpBars||[max],idx=e.hpBarIndex||0,tracks=bars.map((m,j)=>{const value=j<idx?0:j===idx?hp:m,pct=Math.max(0,Math.min(100,value/m*100));return '<div class="bossHealthTrack" role="progressbar" aria-label="'+name+' 第'+(j+1)+'條生命值" aria-valuemin="0" aria-valuenow="'+value+'" aria-valuemax="'+m+'"><i style="width:'+pct+'%;opacity:'+(j>idx?.55:1)+'"></i></div>'}).join('');return '<div class="bossHealthRow"><div class="bossHealthTitle"><strong>'+name+' · Boss · '+(idx+1)+'/'+bars.length+'條</strong><span>'+hp+' / '+max+'</span></div><div class="bossHealthBars">'+tracks+'</div></div>'}).join('');
 if(hud.dataset.html!==html){hud.innerHTML=html;hud.dataset.html=html}
 battle.style.setProperty('--boss-hud-height',active.length?hud.offsetHeight+'px':'0px');
}
// 拖曳指向格：嚴格限制在地圖內，紅色定位不改原本部署碰撞判定。
function placementTile(p){
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.y<0||p.x>=MAP_WIDTH||p.y>=MAP_HEIGHT)return null;
 return {x:Math.floor(p.x/90)*90,y:Math.floor(p.y/90)*90,allowed:valid(p)};
}
function drawPlacementTile(p){
 const tile=placementTile(p);if(!tile)return;
 ctx.save();ctx.fillStyle=tile.allowed?'rgba(238,67,67,.30)':'rgba(238,67,67,.45)';ctx.fillRect(tile.x,tile.y,90,90);
 ctx.strokeStyle='#ff6666';ctx.lineWidth=3;ctx.strokeRect(tile.x+2,tile.y+2,86,86);
 if(!tile.allowed){ctx.strokeStyle='#ffaaaa';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(tile.x+32,tile.y+32);ctx.lineTo(tile.x+58,tile.y+58);ctx.moveTo(tile.x+58,tile.y+32);ctx.lineTo(tile.x+32,tile.y+58);ctx.stroke()}
 ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,MAP_WIDTH,MAP_HEIGHT);ctx.imageSmoothingEnabled=false;
 for(let y=0;y<MAP_ROWS;y++)for(let x=0;x<MAP_COLS;x++)drawTile(x,y,x+','+y);

 ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffd5d5';entries.forEach(([x,y],i)=>ctx.fillText(entries.length===1?'入口':'入口 '+(i+1),x*90+45,y*90+16));ctx.fillStyle='#bde9ff';defenses.forEach(([x,y])=>ctx.fillText('防線',x*90+45,y*90+16));
 if(drag&&placementTile(hover)){drawPlacementTile(hover);const ok=valid(hover);groundRing(hover.x,hover.y,PLAYER_RADIUS,ok?'#7ef3bf':'#ff7777');ctx.save();ctx.globalAlpha=ok?.65:.35;actor(drag.i,hover.x,hover.y,0);ctx.restore()}
 for(const v of enemyDeathVisuals)drawEnemyArt(v.kind,'death',v.age,v.x,v.y,v.facing);
 for(const e of enemies){if(enemyConcealed(e)&&e.hp>0&&!eyeRevealed(e)){const [x,y]=pos(e);if(e.k==='fish')drawFishArt(e,x,y);else{ctx.save();ctx.globalAlpha=.38;groundRing(x,y,ENEMY_RADIUS,'#94a3b8',.7);ctx.restore()}}}
 const list=enemies.filter(e=>!enemyConcealed(e)||eyeRevealed(e)).map(e=>{const [x,y]=pos(e);return {e,x,y}});if(giantActive(hero))drawGiant(hero);else if(hero)list.push({u:hero,x:hero.x,y:hero.y});for(const c of clones)list.push({u:c,x:c.x,y:c.y});list.sort((a,b)=>a.y-b.y);
 for(const {x,y,u,e} of list){
  if(u?.clone){drawClone(u)}
  else if(u){const t=types[u.i];groundRing(x,y,PLAYER_RADIUS,'#81e5cd',.85);ctx.save();if(dodgeInvulnerable(u))ctx.globalAlpha=.55;actor(u.i,x,y,Math.atan2(u.dy,u.dx),Math.max(0,1-(clock-u.anim)/.25),u.walk,false,u.shield>0,1,u);ctx.restore();const hpY=isKyle(u)?y-54:y-30;px(x-24,hpY,48,5,'#10151e');px(x-23,hpY+1,46*Math.max(0,u.hp/t.hp),3,'#70e5a1');if(hasWukongPassive(u,2)){px(x-24,y-36,48,5,'#10151e');px(x-23,y-35,46*clamp(u.diamondShield/t.hp,0,1),3,'#83dbf4')}}
  else if(e.k==='fish'){drawFishArt(e,x,y);drawBindRing(e,x,y,.8);drawPassiveEnemy(e,x,y);if(!enemyConcealed(e))drawEnemyRankHud(e,x,y)}
  else{const i=['normal','fast','heavy','boss'].indexOf(e.k==='wraith_beast'?'fast':e.k==='snake'||e.k==='bear'?'heavy':e.k),scale=i===3?1.1:.8,path=enemyPath(e),n=Math.min(path.length-2,Math.floor(e.p)),d=path[n+1],c=path[n];const [action,elapsed]=enemyArtPose(e);if(!drawEnemyArt(e.k,action,elapsed,x,y,enemyFacing(e)))actor(i,x,y,Math.atan2(d[1]-c[1],d[0]-c[0]),isBound(e)?(e.bindPoseAttack||0):isStunned(e)?0:e.blocked?Math.max(0,(e.cd-.8)*3):0,isBound(e)||isStunned(e)||e.blocked||enemyAttacking(e)?0:1,true,false,scale);drawBindRing(e,x,y,scale);drawPassiveEnemy(e,x,y);drawEnemyRankHud(e,x,y)}
 }
 drawKyleSkillWave();
 drawWukongNormalArea();
 for(const c of clones){drawWukongNormalArea(c);if(c.kyleCast)drawKyleSkillWave(c.kyleCast);for(const cast of c.borrowedKyleCasts||[])drawKyleSkillWave(cast);if(c.staffCast)drawStaff(c.staffCast);if(c.seaCast)drawSeaStaff(c.seaCast)}
 drawStaff();
 drawSeaStaff();
 for(const f of fx){const t=1-f.t/f.max;pixelBurst(f.x,f.y,f.color,t);groundRing(f.x,f.y,Math.max(4,f.r*t),f.color,1-t)}
 if(nextWave>0){ctx.fillStyle='#fff';ctx.fillText('下一波 '+Math.ceil(5-nextWave)+' 秒',MAP_WIDTH/2,28)}
}

function clearTouchControls(){touchX=touchY=0;touchAttackHeld=false;joystickPointer=null;attackPointer=null;$('stickKnob').style.transform='translate(0,0)';$('touchAttack').dataset.active='false'}
function steer(e){const r=$('joystick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,n=Math.hypot(x,y),limit=r.width*.30,k=n?Math.min(1,limit/n):0;$('stickKnob').style.transform='translate('+x*k+'px,'+y*k+'px)';touchX=n>8?x/n:0;touchY=n>8?y/n:0}
const joy=$('joystick');joy.addEventListener('pointerdown',e=>{if(tacticalOpen||paused||joystickPointer!==null||e.button!==0)return;e.preventDefault();joystickPointer=e.pointerId;joy.setPointerCapture(e.pointerId);steer(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joystickPointer)steer(e)});
for(const event of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(event,e=>{if(e.pointerId!==joystickPointer)return;joystickPointer=null;touchX=touchY=0;$('stickKnob').style.transform='translate(0,0)'});
const atk=$('touchAttack');atk.addEventListener('pointerdown',e=>{if(atk.disabled||attackPointer!==null||e.button!==0)return;e.preventDefault();attackPointer=e.pointerId;atk.setPointerCapture(e.pointerId);touchAttackHeld=true;atk.dataset.active='true';attack('J')});
for(const event of ['pointerup','pointercancel','lostpointercapture'])atk.addEventListener(event,e=>{if(e.pointerId!==attackPointer)return;attackPointer=null;touchAttackHeld=false;atk.dataset.active='false'});
$('seaStaffButton').onclick=()=>attack('U');$('touchSeaStaff').onclick=()=>attack('U');$('bindButton').onclick=$('touchBind').onclick=()=>attack('I');$('cloneButton').onclick=$('touchClone').onclick=()=>attack('O');
const seaArtDialog=$('mobileSeaArtDialog'),seaArtPanel=$('seaArtPanel'),seaArtHome=seaArtPanel.parentElement,seaArtNext=seaArtPanel.nextSibling;
$('mobileSeaArt').onclick=()=>{if(!hero||hero.i!==5||phase)return;$('mobileSeaArtBody').append(seaArtPanel);seaArtPanel.open=true;seaArtDialog.showModal()};
$('closeSeaArt').onclick=()=>seaArtDialog.close();seaArtDialog.addEventListener('close',()=>{seaArtHome.insertBefore(seaArtPanel,seaArtNext);seaArtPanel.open=false});$('touchDodge').onclick=()=>dodge();$('touchSkill').onclick=()=>attack('K');$('touchUltimate').onclick=$('giantButton').onclick=()=>attack('L');
window.addEventListener('blur',clearTouchControls);window.addEventListener('orientationchange',()=>{clearTouchControls();cancelDrag()});document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTouchControls()});


const mobileBattle=matchMedia('(pointer:coarse),(max-width:800px)');
const mobileLandscape=matchMedia('(orientation:landscape) and (max-height:600px) and (pointer:coarse),(orientation:landscape) and (max-height:600px) and (max-width:800px)');
function setTacticalOpen(open){
 if(!phase||ended)return false;
 if(!open&&paused)return false;
 tacticalOpen=!!open;keys.clear();clearTouchControls();
 if(!open)cancelDrag();
 ui();return true;
}
function syncMobileLayout(placing){
 const app=$('gameApp'),dock=$('battleDock'),toggle=$('tacticalToggle');
 app.classList.toggle('inCombat',!!phase);app.classList.toggle('placing',!!placing);app.classList.toggle('tacticalOpen',!!tacticalOpen);
 dock.inert=!!phase&&!tacticalOpen;
 toggle.setAttribute('aria-expanded',String(!!tacticalOpen));toggle.textContent=tacticalOpen?'Tab 收起':'Tab 戰術';
 $('mobileTopControls').hidden=true;
}
function skillIconState(u,key){
 const borrowed=borrowedSkill(u,key);if(borrowed?.kind==='passive')return {visible:true,label:borrowed.name,ready:1,cd:0,locked:false,state:'被動生效',disabled:true};if(borrowed?.kind==='ultimate'){const spent=!!u.borrowedUltimateUsed?.[key],blocked=borrowedSkillBlocked(u,borrowed);return {visible:true,label:borrowed.name,ready:spent?0:1,cd:0,locked:spent||blocked,state:spent?'已使用':blocked?'禁用':'就緒',disabled:blocked}}if(borrowed){const cd=Math.max(0,u[borrowed.field]||0),blocked=borrowedSkillBlocked(u,borrowed);return {visible:true,label:borrowed.name,ready:clamp(1-cd/moreCooldown(borrowed.base,moreCount(u)),0,1),cd,locked:blocked&&cd<=0,state:cd>0?cd.toFixed(1)+'s':borrowed.index===KYLE_INDEX&&!kyleArt.ready?'素材未就緒':kyleCast?.owner===u?'施放中':blocked?'禁用':'就緒',disabled:blocked||cd>1e-9}}
 if(isKyle(u)||kylePreview&&!u){
  if(!['J','K','L','Shift'].includes(key))return {visible:false,label:'未裝配',ready:0,cd:0,locked:true,state:'未裝配',disabled:true};
  const charges=u?syncKyleCharges(u):0,max=u?kyleChargeMax(u):1,recharge=u?kyleChargeCooldown(u):0,recurring=hasKylePassive(u,4);
  const cd=Math.max(0,key==='K'?(charges>0?0:recharge):key==='Shift'?(u?.dodgeCd||0):key==='L'?kyleUltimateCooldown(u):(u?.cd||0));
  const dodging=!!u&&clock-(u.dodgeAnim??-100)<6/KYLE_DODGE_FPS;
  const spent=key==='L'&&!!u&&kyleUltimateSpent(u);
  const blocked=!u||!phase||paused||ended||tacticalOpen||u.retired||!kyleArt.ready||!!kyleCast||staffActive(u)||dodging||spent||giantGrowing(u)||giantActive(u)&&key!=='J';
  const total=key==='K'?kyleChargePeriod(u):key==='L'&&recurring?KYLE_ULTIMATE_COOLDOWN:key==='Shift'?1.2:types[KYLE_INDEX].rate;
  const state=kyleCast?'施放中':spent?'已使用':dodging?'閃避中':blocked?'禁用':key==='L'&&hasKylePassive(u,4)&&kyleFreeUltimate(u)?'首次免CD':key==='K'&&max>1?charges+'/'+max+(recharge>0?' · '+recharge.toFixed(1)+'s':''):cd>0?cd.toFixed(1)+'s':'就緒';
  return {visible:true,label:key==='L'?kyleUltimateName(u):key==='K'?'拔刀術':key==='Shift'?'閃避':'普通攻擊',ready:spent?0:clamp(1-cd/total,0,1),cd,locked:blocked&&cd<=0,state,disabled:blocked||cd>1e-9};
 }
 const special=u?.i===5,t=u?types[u.i]:null;
 const labels={J:'普通攻擊',K:t?.skill||'技能',L:special?'法天象地':'限定技',U:'定海一棒',I:'定身術',O:'身外化身',Shift:'閃避'};
 const base={J:t?.rate||1,K:special?staffCooldown(u):6,U:special?seaCooldown(u):1,I:BIND_COOLDOWN,O:special?cloneCooldown(u):1,Shift:1.2,L:1};
 const field={J:'cd',K:'skillCd',U:'seaStaffCd',I:'bindCd',O:'cloneCd',Shift:'dodgeCd'};
 const cd=Math.max(0,Number(u?.[field[key]])||0),total=field[key]&&['K','U','I','O'].includes(key)?moreCooldown(base[key],moreCount(u)):base[key];
 const spent=key==='L'&&ultimateUnavailable(u);
 const blocked=!u||!phase||paused||ended||tacticalOpen||u.retired||spent||kyleCast?.owner===u||
 (key==='Shift'?(giantActive(u)||staffActive(u)||heroMovementLocked(u)):(u.dodge>0||giantGrowing(u)||giantActive(u)&&key!=='J'||staffActive(u)||seaStaffActive(u)||key==='O'&&clones.length>0));
 const ready=spent?0:clamp(1-cd/Math.max(total,.001),0,1);
 return {visible:!['U','I','O'].includes(key)||special,label:labels[key],ready,cd,locked:blocked&&cd<=0,state:spent?'已使用':cd>0?(cd<1?cd.toFixed(1):Math.ceil(cd))+'s':blocked?'禁用':'就緒',disabled:blocked||cd>0};
}
function updateSkillIcons(){
 const icons=[['touchAttack','J','⚔'],['touchDodge','Shift','➶'],['touchSkill','K','✦'],['touchUltimate','L','◆'],['touchSeaStaff','U','⇣'],['touchBind','I','◎'],['touchClone','O','✣']];
 for(const [id,key,glyph] of icons){
  const b=$(id),s=skillIconState(hero,key);
  b.hidden=!s.visible;b.disabled=s.disabled;b.dataset.icon=glyph;const borrowed=borrowedSkill(hero,key);if(borrowed?.index===KYLE_INDEX)b.dataset.kyleIcon=borrowed.key;else if(isKyle(hero)&&['J','K','L','Shift'].includes(key))b.dataset.kyleIcon=key==='L'&&hasKylePassive(hero,2)?'L6':key;else delete b.dataset.kyleIcon;if(borrowed?.index===5&&borrowed.kind!=='passive')b.dataset.wukongIcon=borrowed.key;else if(!borrowed&&!kylePreview&&hero?.i===5)b.dataset.wukongIcon=key;else delete b.dataset.wukongIcon;b.dataset.key=key==='Shift'?'⇧':key;b.dataset.state=s.state;b.dataset.locked=String(s.locked);
  b.style.setProperty('--ready',(s.ready*100).toFixed(2)+'%');b.style.setProperty('--gray',String(s.locked?1:1-s.ready));b.style.setProperty('--icon-opacity',String(s.locked?.48:.45+.55*s.ready));
  b.title=key+' · '+s.label+' · '+s.state;b.setAttribute('aria-label',b.title);
  if(['U','I','O'].includes(key)){const side=$(({U:'seaStaffButton',I:'bindButton',O:'cloneButton'})[key]);if(borrowed){side.hidden=false;side.disabled=s.disabled;side.textContent=key+' · '+s.label+'　'+s.state}else if(hero?.i!==5){side.hidden=true;side.disabled=true}const label=b.querySelector('span');if(label)label.textContent=s.label;const small=b.querySelector('small');if(small)small.textContent=s.state}
 }
}
function refreshMobileLayout(){if(typeof phase!=='undefined'){ui();fitBattle()}}
mobileBattle.addEventListener?.('change',refreshMobileLayout);
mobileLandscape.addEventListener?.('change',refreshMobileLayout);

function fitBattle(){const slot=$('battleSlot'),battle=$('battle'),w=slot.clientWidth,h=slot.clientHeight;if(!w||!h)return;const scale=Math.min(w/MAP_WIDTH,h/MAP_HEIGHT);battle.style.width=Math.floor(MAP_WIDTH*scale)+'px';battle.style.height=Math.floor(MAP_HEIGHT*scale)+'px';}
if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(fitBattle);observer.observe($('battleSlot'))}
window.addEventListener('resize',fitBattle);window.visualViewport?.addEventListener('resize',fitBattle);document.addEventListener('fullscreenchange',fitBattle);fitBattle();

let last=performance.now();function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!battleEntryBlocked&&!paused&&!ended){const growing=giantGrowing(hero),scaled=dt*timeScale(),kyleDt=dt*kyleSelfTimeScale();advanceEnemyDeath(scaled);tick(scaled,kyleDt);if(growing&&!ended)updateGiantGrowth(dt)}else if(ended)advanceEnemyDeath(dt);draw();if(phase&&!ended)updateSkillIcons();refresh+=dt;if(refresh>.15){ui();refresh=0}requestAnimationFrame(loop)}initSeaArt();initEnemyArt();setupEnemyArtImport();WukongArt.init();reset();initKylePreview();requestAnimationFrame(loop);
