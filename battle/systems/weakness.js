/* 弱點：保留 V8.13 判定，注入依賴，不直接存取 DOM 或玩家存檔。 */
(function(root){
'use strict';
const WEAKNESS_RECOVERY_SECONDS=5,WEAKNESS_STUN_SECONDS=10,WEAKNESS_PROTECTION_SECONDS=15;
function weaknessProtected(e,now){return Number.isFinite(e.weaknessProtectedUntil)&&now<e.weaknessProtectedUntil}
function weaknessProtectionColor(e,now){const t=Math.max(0,Math.min(1,1-(e.weaknessProtectedUntil-now)/WEAKNESS_PROTECTION_SECONDS));return 'rgb(255,'+Math.round(210+(83-210)*t)+','+Math.round(91+(94-91)*t)+')'}
function recoverEnemyWeakness(e,now,{bossEnemy,onRecovery=()=>{}}){
 if(!(e.hp>0)||e.weaknessInitial<=1||bossEnemy(e)&&e.bossEyeUsed)return false;
 if(Number.isFinite(e.weaknessProtectedUntil)&&now>=e.weaknessProtectedUntil)e.weaknessProtectedUntil=null;
 if(e.weaknessRemaining===0&&Number.isFinite(e.weaknessFullyBrokenUntil)&&now>=e.weaknessFullyBrokenUntil){
  e.weaknessRemaining=e.weaknessInitial;e.weaknessRecoverAt=null;
  e.weaknessProtectedUntil=e.weaknessFullyBrokenUntil+WEAKNESS_PROTECTION_SECONDS;e.weaknessFullyBrokenUntil=null;
  if(now>=e.weaknessProtectedUntil)e.weaknessProtectedUntil=null;
  onRecovery('full',e.weaknessInitial);
  return true;
 }
 if(weaknessProtected(e,now)||e.weaknessRemaining<=0||e.weaknessRemaining>=e.weaknessInitial||!Number.isFinite(e.weaknessRecoverAt)||now+1e-9<e.weaknessRecoverAt)return false;
 const restored=Math.min(e.weaknessInitial-e.weaknessRemaining,1+Math.floor(Math.max(0,now-e.weaknessRecoverAt+1e-9)/WEAKNESS_RECOVERY_SECONDS));
 e.weaknessRemaining+=restored;
 e.weaknessRecoverAt=e.weaknessRemaining<e.weaknessInitial?e.weaknessRecoverAt+restored*WEAKNESS_RECOVERY_SECONDS:null;
 onRecovery('partial',restored);
 return true;
}
function breakEnemyWeakness(u,e,amount,attackPercent,{clock,smallEnemy,canTargetEnemy,recover,wukongEyeActive,wukongEyeSlots,attackOf,revealTarget,onBreak=()=>{},healReserveWukong,stun}){
 if(!u||!(e.hp>0)||!smallEnemy(e)||!canTargetEnemy(u,e)||!Number.isInteger(amount)||amount<1||!Number.isInteger(e.weaknessInitial)||e.weaknessInitial<1||e.weaknessInitial>4||!Number.isInteger(e.weaknessRemaining)||!Number.isFinite(attackPercent)||attackPercent<0)return 0;
 recover(e);
 if(e.weaknessRemaining<=0||weaknessProtected(e,clock))return 0;
 // 眼瞳在悟空範圍內為專屬槽位；一般擊破只可處理仍為紅色的槽位。
 if(wukongEyeActive(e)){amount=Math.min(amount,Math.max(0,e.weaknessRemaining-wukongEyeSlots(e)));if(amount<=0)return 0}
 const atk=attackOf(u);if(e.weaknessInitial>1&&(!Number.isFinite(atk)||atk<0))return 0;
 const broken=Math.min(amount,e.weaknessRemaining);e.weaknessRemaining-=broken;
 revealTarget(u,e);
 const before=e.hp;
 if(e.weaknessInitial===1)e.hp=0;
 else e.hp=Math.max(0,e.hp-atk*broken*attackPercent/100);
 if(e.hp>0){
  stun(e,clock,WEAKNESS_STUN_SECONDS);
  if(e.weaknessRemaining===0){e.weaknessRecoverAt=null;e.weaknessFullyBrokenUntil=clock+WEAKNESS_STUN_SECONDS}
  else e.weaknessRecoverAt=clock+WEAKNESS_RECOVERY_SECONDS;
 }
 onBreak(e,broken,before);
 if(e.hp<=0)healReserveWukong(u);
 return broken;
}
// 火眼金睛每次有效傷害命中擊破1個；最後一擊全破才執行瞬殺。無弱點小怪仍可生成1個專屬眼瞳。
function breakWukongEye(u,e,{clock,hasWukongPassive,wukongEyeEligible,smallEnemy,bossEnemy,stun}){
 if(!hasWukongPassive(u,3)||!wukongEyeEligible(e)||weaknessProtected(e,clock))return false;
 if(smallEnemy(e)&&e.weaknessInitial===0)return true;
 if(!(e.weaknessRemaining>0))return false;
 e.weaknessRemaining--;
 if(e.weaknessRemaining===0){e.weaknessRecoverAt=null;e.weaknessFullyBrokenUntil=null;if(bossEnemy(e))e.bossEyeUsed=true;return true}
 e.weaknessRecoverAt=clock+WEAKNESS_RECOVERY_SECONDS;
 if(smallEnemy(e))stun(e,clock,WEAKNESS_STUN_SECONDS);
 return false;
}
function wukongEyeEligible(e,{smallEnemy,bossEnemy}){return e.hp>0&&(smallEnemy(e)||bossEnemy(e)&&!e.bossEyeUsed&&e.weaknessInitial>0)}
function wukongEyeSlots(e){const n=e.weaknessInitial||0;return n<=1?1:n-1}
function wukongEyeActive(e,now,{eligible,eyeRevealed}){return eligible(e)&&!weaknessProtected(e,now)&&eyeRevealed(e)}

root.BDBattleWeakness=Object.freeze({WEAKNESS_RECOVERY_SECONDS,WEAKNESS_STUN_SECONDS,WEAKNESS_PROTECTION_SECONDS,weaknessProtected,weaknessProtectionColor,recoverEnemyWeakness,breakEnemyWeakness,breakWukongEye,wukongEyeEligible,wukongEyeSlots,wukongEyeActive});
})(globalThis);
