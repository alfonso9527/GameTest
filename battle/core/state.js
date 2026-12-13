/* 場次初始化與實體識別；舊 app 即時 scalar 綁定暫保留。 */
(function(root){
'use strict';
function create(){
 let round=0,serial=0;
 const events=root.BDBattleEvents.create({onError:(err,type)=>console.warn('戰鬥觀察事件錯誤',type,err)});
 function identify(entity,kind){
  if(!Object.hasOwn(entity,'entityId'))Object.defineProperty(entity,'entityId',{value:round+':'+kind+':'+(++serial),enumerable:false,writable:false,configurable:false});
  return entity;
 }
 function reset(types,{kyleIndex,diamondShieldFor,life}){
  round++;serial=0;
  const roster=types.map((t,i)=>identify({i,hp:t.hp,dir:0,dx:1,dy:0,cd:0,skillCd:0,kyleCharges:i===kyleIndex&&t.tier>=1?2:1,kyleRechargeAt:null,kyleUltimateUsed:false,kyleUltimateReadyAt:0,kyleClock:0,kyleEntryFreeUltimate:false,kyleFirstSwitchUsed:false,kyleNextSwitchFree:false,seaStaffCd:0,bindCd:0,cloneCd:0,moreFirstSkills:new Set(),moreFlashUntil:0,moreLastSkill:'',giantUsed:false,giantEnded:false,giantUntil:0,giantStart:0,giantGrowthElapsed:0,returnReady:false,returnUsed:false,retired:false,dodgeCd:0,dodge:0,dodgeInvulnUntil:-1,dodgeHits:new Set(),diamondShield:diamondShieldFor(t,i),borrowedUltimateUsed:{},debuffs:{},shield:0,anim:-10,walk:0},'player'));
  return {roster,hero:null,enemies:[],enemyDeathVisuals:[],fx:[],queue:[],staffCast:null,seaStaffCast:null,clones:[],cloneActions:[],wave:0,life,kills:0,phase:false,paused:false,ended:false,tacticalOpen:false,clock:0,nextWave:0,switchReadyAt:0,spawn:[],ultimateUsed:false,drag:null,hover:null,speed:1,selectedUnit:null};
 }
 function idOf(entity){return entity?.entityId??null}
 function emit(type,fields){return events.emit(type,{...fields,round})}
 return Object.freeze({reset,identify,idOf,emit,on:events.on,get round(){return round}});
}
root.BDBattleState=Object.freeze({create});
})(globalThis);
