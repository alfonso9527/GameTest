/* 傷害：保留 V8.13 判定，注入依賴，不直接存取 DOM 或玩家存檔。 */
(function(root){
'use strict';
function enemyHealthBars(group){const count=group.hpBars===2&&group.hp>=2?2:1;return count===2?[Math.ceil(group.hp/2),Math.floor(group.hp/2)]:[group.hp]}
function advanceBossHealthBar(e,bossEnemy){if(!bossEnemy(e)||e.hp>0||!Array.isArray(e.hpBars)||e.hpBarIndex+1>=e.hpBars.length)return false;e.hpBarIndex++;e.max=e.hpBars[e.hpBarIndex];e.hp=e.max;if(e.bossEyeUsed){e.weaknessRemaining=0;e.weaknessRecoverAt=null;e.weaknessFullyBrokenUntil=null;e.weaknessProtectedUntil=null}return true}
function dealEnemyDamage(u,e,amount,{canTargetEnemy,revealTarget,recoverEnemyWeakness,breakWukongEye,passiveDamageMultiplier,bossEnemy,healReserveWukong,onDamage=()=>{}}){
 if(e.hp<=0||!canTargetEnemy(u,e)||!(amount>0))return 0;
 revealTarget(u,e);recoverEnemyWeakness(e);
 const old=e.hp,execute=breakWukongEye(u,e);
 e.hp=execute?0:Math.max(0,e.hp-amount*passiveDamageMultiplier(u));
 const dealt=old-e.hp;
 if(e.hp<=0&&!advanceBossHealthBar(e,bossEnemy))healReserveWukong(u);
 onDamage(u,e,dealt,execute);return dealt;
}
function damageHero(u,amount,{giantActive,dodgeInvulnerable,hasWukongPassive,onDamage=()=>{}}){if(!u||u.retired||giantActive(u)||dodgeInvulnerable(u)||!(amount>0))return false;const old=u.hp,oldShield=u.diamondShield;const damage=root.BDBattleShield.absorb(u,amount,hasWukongPassive(u,2));u.hp-=damage;onDamage(u,old-u.hp,oldShield);return true}
function hitFrom(u,radius,damage,cone,sourceIndex,{enemies,canTargetEnemy,pos,dealEnemyDamage,burst,color}){let targets=enemies.filter(e=>{if(e.hp<=0||!canTargetEnemy(u,e))return false;const [x,y]=pos(e),dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);return d<=radius&&(!cone||d<35||(dx*u.dx+dy*u.dy)/Math.max(1,d)>.30)}).sort((a,b)=>b.p-a.p);if(cone&&sourceIndex===2)targets=targets.slice(0,1);for(const e of targets){dealEnemyDamage(u,e,damage);const [x,y]=pos(e);burst(x,y,color,28)}return targets.length}

function heal(u,amount,maxHp){const old=u.hp;u.hp=Math.min(maxHp,old+amount);return u.hp-old}
root.BDBattleDamage=Object.freeze({enemyHealthBars,advanceBossHealthBar,dealEnemyDamage,damageHero,hitFrom,heal});
})(globalThis);
