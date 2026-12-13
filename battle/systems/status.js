/* 狀態控制：保留 V8.13 判定，注入依賴，不直接存取 DOM 或玩家存檔。 */
(function(root){
'use strict';
function isBound(e,now){return Number.isFinite(e.bindUntil)&&now<e.bindUntil}
function enemyActionDelta(e,dt,now){
 const until=Math.max(e.bindUntil??-Infinity,e.stunUntil??-Infinity);return Math.max(0,Math.min(dt,now-until));
}
function applyHeroDebuff(u,key,duration,now,{hasWukongPassive,giantActive}){
 if(!u||u.retired||hasWukongPassive(u,1)||giantActive(u,now)||!(duration>0))return false;
 u.debuffs??={};u.debuffs[key]=Math.max(u.debuffs[key]??-Infinity,now+duration);return true;
}
function hasHeroDebuff(u,key,now,hasWukongPassive){return !!u&&!hasWukongPassive(u,1)&&(u.debuffs?.[key]??-Infinity)>now}
function dodgeInvulnerable(u,now){return !!u&&(u.dodge>0||now<(u.dodgeInvulnUntil??-Infinity))}
function beginDodgeState(u,clock,hasWukongPassive){
 u.dodge=DODGE_MOVE_SECONDS;u.dodgeAnim=clock;u.dodgeCd=1.2;
 u.dodgeInvulnUntil=clock+DODGE_MOVE_SECONDS+(hasWukongPassive(u,4)?CLOUD_EXTRA_INVULN:0);u.dodgeHits=new Set();
}
function enemyConcealed(e){return e.concealed===true}
function breakEnemyConcealment(e){if(!enemyConcealed(e)||e.hp<=0)return false;e.concealed=false;return true}
function canBreakConcealment(u,hasWukongPassive){return !!u&&(hasWukongPassive(u,3)||u.breakConcealment===true)}
// 純判定，不可在篩選攻擊範圍前就解除隱匿。
function canTargetEnemy(u,e,hasWukongPassive){return !enemyConcealed(e)||canBreakConcealment(u,hasWukongPassive)}
function revealTarget(u,e,hasWukongPassive){return canBreakConcealment(u,hasWukongPassive)&&breakEnemyConcealment(e)}
function isStunned(e,now){return (e.stunUntil??-Infinity)>now}

const CLOUD_STUN_SECONDS=1,CLOUD_EXTRA_INVULN=.5,DODGE_MOVE_SECONDS=.18;
function stun(e,now,duration){e.stunUntil=Math.max(e.stunUntil??-Infinity,now+duration)}
// replace: 原生 I；extendFinite: 切換技；extend: 借用 I。
function bind(e,now,duration,mode='replace'){
 if(!isBound(e,now)){e.bindStart=now;e.bindPoseAttack=e.blocked?Math.max(0,(e.cd-.8)*3):0}
 const until=now+duration;
 e.bindUntil=mode==='replace'?until:mode==='extendFinite'?Math.max(Number.isFinite(e.bindUntil)?e.bindUntil:-Infinity,until):Math.max(e.bindUntil??-Infinity,until);
}

root.BDBattleStatus=Object.freeze({CLOUD_STUN_SECONDS,CLOUD_EXTRA_INVULN,DODGE_MOVE_SECONDS,isBound,enemyActionDelta,applyHeroDebuff,hasHeroDebuff,dodgeInvulnerable,beginDodgeState,enemyConcealed,breakEnemyConcealment,canBreakConcealment,canTargetEnemy,revealTarget,isStunned,stun,bind});
})(globalThis);
