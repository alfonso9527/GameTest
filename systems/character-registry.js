/* 角色資料註冊中心 v1：純資料，無 DOM、存檔或戰鬥狀態寫入。 */
(function(root){
'use strict';
const records=new Map(),RARITIES=Object.freeze(['N','R','SR','SSR','MY']),STAT_KEYS=['hp','attack','attackInterval','moveSpeed','dodgeSpeed'];
let sealed=false,cache=null;
function deepFreeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const child of Object.values(v))deepFreeze(child);Object.freeze(v)}return v}
const clone=v=>JSON.parse(JSON.stringify(v));
function validate(d){
 if(!d||typeof d!=='object'||!d.catalog||typeof d.catalog.id!=='string'||!/^[a-z][a-z0-9_]*$/.test(d.catalog.id))throw Error('角色 ID 無效');
 const c=d.catalog;if(!RARITIES.includes(c.rarity)||!['name','role','color','portrait'].every(k=>typeof c[k]==='string'&&c[k].length))throw Error(c.id+' 基本資料無效');
 if(!Number.isSafeInteger(d.battleIndex)||d.battleIndex<0||typeof d.starter!=='boolean')throw Error(c.id+' 戰鬥索引或初始收藏無效');
 if(!STAT_KEYS.every(k=>Number.isFinite(d.stats?.[k])&&d.stats[k]>0))throw Error(c.id+' 五維無效');
 if(!d.battle||!['name','skill','portrait','callSign','hairColor'].every(k=>typeof d.battle[k]==='string'&&d.battle[k].length)||!Number.isFinite(d.battle.range)||d.battle.range<=0)throw Error(c.id+' 戰鬥基礎資料無效');
 if(!Array.isArray(d.skills)||new Set(d.skills.map(s=>s.key)).size!==d.skills.length||!d.skills.every(s=>s&&typeof s.key==='string'&&typeof s.name==='string'&&Array.isArray(s.params)&&Number.isInteger(s.requiredTier)&&s.requiredTier>=0&&s.requiredTier<=4))throw Error(c.id+' 技能說明無效');
 if(!Array.isArray(d.additional)||![0,5].includes(d.additional.length)||!d.additional.every(x=>Array.isArray(x)&&x.length===2&&x.every(v=>typeof v==='string')))throw Error(c.id+' 附加說明無效');
 if(d.switchSkill!==null&&(!d.switchSkill||typeof d.switchSkill.name!=='string'))throw Error(c.id+' 切換技說明無效');
}
function register(def){if(sealed)throw Error('角色 registry 已封存');validate(def);if(records.has(def.catalog.id)||[...records.values()].some(d=>d.battleIndex===def.battleIndex))throw Error('重複角色 ID 或戰鬥索引');const entry=deepFreeze(clone(def));records.set(entry.catalog.id,entry);return entry}
function seal(expected){
 if(sealed)return cache;
 const ordered=[...records.values()].sort((a,b)=>a.battleIndex-b.battleIndex);
 if(ordered.length!==expected.length||ordered.some((d,i)=>d.battleIndex!==i||d.catalog.id!==expected[i]))throw Error('角色清單未完整載入或既有索引不符');
 const ids=ordered.map(d=>d.catalog.id);
 cache=deepFreeze({ids,catalog:ordered.map(d=>d.catalog),starters:ordered.filter(d=>d.starter).map(d=>d.catalog.id),stats:Object.fromEntries(ordered.map(d=>[d.catalog.id,d.stats])),rarities:Object.fromEntries(ordered.map(d=>[d.catalog.id,d.catalog.rarity]))});sealed=true;return cache;
}
function ready(){if(!sealed)throw Error('角色 registry 尚未封存');return cache}
function get(id){return records.get(id)||null}
function battleTypes(){return ready().ids.map(id=>{const d=get(id),s=d.stats,b=d.battle;return {name:b.name,hp:s.hp,atk:s.attack,rate:s.attackInterval,range:b.range,color:d.catalog.color,skill:b.skill}})}
function battleArt(){const a=ready().ids.map(id=>get(id).battle);return {portraits:a.map(b=>b.portrait),callSigns:a.map(b=>b.callSign),hairColors:a.map(b=>b.hairColor)}}
const fallbackSkills=[{"key":"J","kind":"normal","name":"普通攻擊","description":"目前測試戰鬥中的普通攻擊。正式技能說明待設定。","icon":"normal","params":[],"requiredTier":0},{"key":"K","kind":"active","name":"主動技能（待定）","description":"","icon":"active","params":[],"requiredTier":0},{"key":"L","kind":"ultimate","name":"限定技（待定）","description":"","icon":"special","params":[],"requiredTier":0},{"key":"P1","kind":"passive","name":"被動技能一（待定）","description":"","icon":"passive","params":[],"requiredTier":1},{"key":"P2","kind":"passive","name":"被動技能二（待定）","description":"","icon":"passive","params":[],"requiredTier":2},{"key":"P3","kind":"passive","name":"被動技能三（待定）","description":"","icon":"passive","params":[],"requiredTier":3},{"key":"P4","kind":"passive","name":"被動技能四（待定）","description":"","icon":"passive","params":[],"requiredTier":4}];
function skillSlots(id){return clone(get(id)?.skills||fallbackSkills)}
function additionalEffects(id){return clone(get(id)?.additional||[])}
function switchSkill(id){const s=get(id)?.switchSkill;return s?clone(s):null}
root.BDCharacters=Object.freeze({register,seal,ready,get,battleTypes,battleArt,skillSlots,additionalEffects,switchSkill,RARITIES});
})(globalThis);
