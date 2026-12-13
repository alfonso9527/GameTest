/* 共用冷卻及多做；不改充能/限定技規則。 */
(function(root){
'use strict';
function doMoreCount(raw,id){
 const inv=raw?.inventory?.do_more??raw;
 const copies=Number.isInteger(inv?.copies)?Math.max(0,Math.min(10,inv.copies)):0;
 const slots=raw?.loadouts?.[id];
 return Array.isArray(slots)?Math.min(copies,slots.slice(0,10).filter(v=>v==='do_more').length):0;
}
function moreCooldown(base,count){return Math.ceil(base*(100-5*Math.max(0,Math.min(10,count)))/100)}
function moreChance(count){return count>=10?1:count>=7?.6:count>=5?.2:0}
const MORE_FIELDS=Object.freeze({K:'skillCd',U:'seaStaffCd',I:'bindCd',O:'cloneCd'});

function applyMoreCooldown(u,key,base,count,clock,random=Math.random){
 const field=MORE_FIELDS[key];if(!field)return false;
 u[field]=moreCooldown(base,count);
 if(u.clone||count<5)return false;
 u.moreFirstSkills??=new Set();
 const eligible=count===10?!u.moreFirstSkills.has(key):u.moreFirstSkills.size===0;
 u.moreFirstSkills.add(key);
 if(!eligible||random()>=moreChance(count))return false;
 u[field]=0;u.moreFlashUntil=clock+2;u.moreLastSkill=key;return true;
}

function advance(member,dt){for(const k of ['cd','skillCd','seaStaffCd','bindCd','cloneCd','dodgeCd','shield'])member[k]=Math.max(0,member[k]-dt)}
root.BDBattleCooldown=Object.freeze({doMoreCount,moreCooldown,moreChance,MORE_FIELDS,applyMoreCooldown,advance});
})(globalThis);
