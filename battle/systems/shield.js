/* 護盾：保留 V8.13 判定，注入依賴，不直接存取 DOM 或玩家存檔。 */
(function(root){
'use strict';
function absorb(u,amount,diamondEnabled){let damage=amount*(u.shield>0?.35:1);if(diamondEnabled&&u.diamondShield>0){damage*=.01;const absorbed=Math.min(u.diamondShield,damage);u.diamondShield=Math.max(0,u.diamondShield-absorbed);damage-=absorbed}return damage}
function timed(u,duration){u.shield=duration}
function clear(u){u.diamondShield=0;u.shield=0}
function initial(t,enabled){return enabled?t.hp:0}
root.BDBattleShield=Object.freeze({absorb,timed,clear,initial});
})(globalThis);
