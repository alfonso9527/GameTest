/* 附加技能選擇：共用白名單，尚未移植的技能不允許裝配。 */
(function(root){
'use strict';
const W='sun_wukong_great_sage',K='kyle';
const extra=Object.freeze({[W]:Object.freeze(['U','I','O','L','P1','P2','P3','P4']),[K]:Object.freeze(['L'])});
function options(id){return root.BDCharacters.skillSlots(id).filter(s=>s.key!=='J').map(s=>({...s,supported:!!root.BDCharacters.get(id)&&(s.key==='K'||!!extra[id]?.includes(s.key))}))}
function supported(id,key){return options(id).some(s=>s.key===key&&s.supported)}
function selected(slot){if(!slot)return null;const key=Object.hasOwn(slot,'skillKey')?slot.skillKey:slot.useSkill===true?'K':null;return typeof key==='string'&&supported(slot.id,key)?key:null}
function resolve(slot){const key=selected(slot);if(!key)return null;const s=options(slot.id).find(s=>s.key===key);return {id:slot.id,key,kind:s.kind,name:s.name}}
function hasPassive(entries,id,tier){return Object.values(entries||{}).some(s=>s?.id===id&&s.key==='P'+tier&&s.kind==='passive')}
root.BDAttachmentSkills=Object.freeze({options,supported,selected,resolve,hasPassive});
})(globalThis);
