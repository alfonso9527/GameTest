/* 附加技能選擇：共用白名單，尚未移植的技能不允許裝配。 */
(function(root){
'use strict';
const W='sun_wukong_great_sage',K='kyle';
const extra=Object.freeze({[W]:Object.freeze(['U','I','O','L','P1','P2','P3','P4']),[K]:Object.freeze(['L'])});
function options(id){return root.BDCharacters.skillSlots(id).filter(s=>s.key!=='J').map(s=>({...s,supported:!!root.BDCharacters.get(id)&&(s.key==='K'||!!extra[id]?.includes(s.key))}))}
function supported(id,key){return options(id).some(s=>s.key===key&&s.supported)}
function selected(slot){if(!slot)return null;const key=Object.hasOwn(slot,'skillKey')?slot.skillKey:slot.useSkill===true?'K':null;return typeof key==='string'&&supported(slot.id,key)?key:null}
function rankOf(progress,id){const n=progress?.additional?.[id]?.rank;return Number.isInteger(n)?Math.min(5,Math.max(0,n)):0}
// 只繼承被選中技能的來源附加強化，不遞迴繼承其他裝配或被動。
function profile(id,key,rank=0){
 const r=Number.isInteger(rank)?Math.min(5,Math.max(0,rank)):0;
 const p={sourceRank:r};
 if(id===W){
  if(key==='K')p.cooldown=r>=1?3:6;
  if(key==='U')p.cooldown=r>=2?9:12;
  if(key==='I'){p.cooldown=15;p.bindDuration=r>=3?15:3}
  if(key==='O'){p.cooldown=r>=4?40:60;p.cloneDuration=r>=4?30:12;p.cloneMax=r>=4}
  if(key==='L')p.giantRescue=r>=5;
 }else if(id===K&&(key==='K'||key==='L')){
  if(key==='K')p.cooldown=3;
  p.depth=r>=1?3:2;p.bulletTime=r>=2;p.entryFree=key==='L'&&r>=3;
 }
 return p;
}
function resolve(slot,progress){const key=selected(slot);if(!key)return null;const s=options(slot.id).find(s=>s.key===key);return {id:slot.id,key,kind:s.kind,name:s.name,...profile(slot.id,key,rankOf(progress,slot.id))}}
function describe(slot,progress){
 const p=resolve(slot,progress);if(!p)return null;
 const s=options(p.id).find(s=>s.key===p.key);
 const set=(label,value)=>{const row=s.params.find(x=>x[0]===label);if(row)row[1]=value;else s.params.push([label,value])};
 if(p.cooldown!==undefined)set('冷卻',p.cooldown+' 秒');
 if(p.bindDuration!==undefined){set('持續時間',p.bindDuration+' 秒');if(p.bindDuration===15)s.description=s.description.replace('3 秒','15 秒')}
 if(p.cloneMax){set('分身數量','固定可移動格數 −2（受空格限制）');set('存在時間','30 秒');s.description='在可移動空格召喚最多可移動格數減2個自身分身，延遲0.5秒模仿原生攻擊及可複製主動技能，持續30秒。'}
 if(p.giantRescue){set('結束代價','有金剛護盾時消耗全部護盾及當下生命99%，取得一次再上場資格');set('場下回血','隊友每擊殺一名敵人回復最大生命0.1%');s.description=s.description.replace('結束後，本場戰鬥無法再次上場，也無法釋放任何技能。','結束時若仍有金剛護盾，可消耗全部護盾及99%當下生命換取一次再次上場資格；否則退場。場下每次隊友擊殺回復最大生命0.1%。')}
 if(p.depth===3){set('範圍','前方 3 × 3 格');s.description=s.description.replace('前方兩格深','前方三格深')}
 if(p.bulletTime)set('子彈時間','戰場12%／自身正常');
 if(p.entryFree)set('首次施放','每次上場後首次免CD；借用版原有單場一次限制仍保留');
 set('來源附加階級',String(p.sourceRank));
 return s;
}
function hasPassive(entries,id,tier){return Object.values(entries||{}).some(s=>s?.id===id&&s.key==='P'+tier&&s.kind==='passive')}
// 編隊互斥僅針對同一隊中的宿主和來源，不影響未入隊宿主的保存裝配。
function sameSquad(squad,host,source){return host!==source&&Array.isArray(squad)&&squad.includes(host)&&squad.includes(source)}
function squadConflicts(progress,owned,squad,characterProgress){
 const result=[];
 if(!Array.isArray(squad))return result;
 for(const host of new Set(squad.filter(id=>id&&owned.includes(id)))){
  const raw=progress?.additional?.[host],rank=rankOf(progress,host),seen=new Set();
  for(const [key,req] of [['U',1],['I',3],['O',5]]){
   const source=raw?.slots?.[key]?.id;
   if(rank<req||!source||source===host||!owned.includes(source)||seen.has(source)||!root.BDCharacters.get(source))continue;
   let c;try{c=characterProgress(progress,source)}catch{continue}
   if(c.level!==120||c.tier!==4)continue;
   seen.add(source);
   if(sameSquad(squad,host,source))result.push({host,source,key});
  }
 }
 return result;
}
function newSquadConflicts(progress,owned,before,after,characterProgress){
 const id=x=>x.host+'|'+x.source+'|'+x.key;
 const old=new Set(squadConflicts(progress,owned,before,characterProgress).map(id));
 return squadConflicts(progress,owned,after,characterProgress).filter(x=>!old.has(id(x)));
}
root.BDAttachmentSkills=Object.freeze({options,supported,selected,resolve,hasPassive,rankOf,profile,describe,sameSquad,squadConflicts,newSquadConflicts});
})(globalThis);
