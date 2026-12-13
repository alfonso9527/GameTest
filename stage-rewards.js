/* 本機通關資源發放；不代表正式伺服器驗證。 */
(function(root){
'use strict';
const TRAIT_PREFIX='bd-traits-v1:',START_GOLD=1000;
function applyRewards(progress,traits,raw){
 const r=root.BDStages.normalizeRewards(raw);
 // 先算完所有欄位再建新物件，不更動傳入資料。
 const p={...progress},t={...traits};
 if(r.characterShards)p.characterShards=root.BDResources.add(p.characterShards,r.characterShards,0,'角色碎片');
 if(r.breakthroughMaterials)p.materials=root.BDResources.add(p.materials,r.breakthroughMaterials,0,'突破材料');
 if(r.gold)t.gold=root.BDResources.add(t.gold,r.gold,START_GOLD,'金幣');
 if(r.recruitTickets)t.recruitTickets=root.BDResources.add(t.recruitTickets,r.recruitTickets,0,'抽卡券');
 if(r.traitMaterials)t.materials=root.BDResources.add(t.materials,r.traitMaterials,0,'特質養成材料');
 return {progress:p,traits:t,rewards:r};
}
function createSettlement(stage,account,{trial=false}={}){
 let settled=false;
 // 每次 reset 建立新結算器；同場無論成功或失敗只進入結算一次。
 return function settle(win){
  if(settled)return {status:'already-settled'};
  settled=true;
  if(!win)return {status:'defeat'};
  if(trial||stage.id===root.BDStages.TUTORIAL_ID)return {status:'trial'};
  const rewards=root.BDStages.normalizeRewards(stage.rewards);
  if(!root.BDStages.rewardEntries(rewards).length)return {status:'empty'};
  const user=root.BDStages.currentLocalUser();
  if(!account?.id||user?.id!==account.id)return {status:'no-account'};
  const shared=root.CultivationStats,progress=shared.loadProgress(user),traitKey=TRAIT_PREFIX+user.id;
  const raw=JSON.parse(root.localStorage.getItem(traitKey)||'{}');
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('特質存檔格式錯誤');
  const next=applyRewards(progress,raw,rewards),entries=[];
  if(rewards.characterShards||rewards.breakthroughMaterials)entries.push([shared.PROGRESS_PREFIX+user.id,JSON.stringify(next.progress)]);
  if(rewards.gold||rewards.recruitTickets||rewards.traitMaterials)entries.push([traitKey,JSON.stringify(next.traits)]);
  root.BDSave.commit(entries);
  return {status:'granted',rewards:next.rewards};
 };
}
root.BDStageRewards=Object.freeze({applyRewards,createSettlement});
})(globalThis);
