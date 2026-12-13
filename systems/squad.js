/* 編隊純資料操作；保留六槽、換位及舊戰鬥索引語意。 */
(function(root){
'use strict';
function normalizeSquad(raw,owned){
 const seen=new Set();
 return Array.from({length:6},(_,i)=>{const id=Array.isArray(raw)?raw[i]:null;if(typeof id!=='string'||!owned.includes(id)||seen.has(id))return null;seen.add(id);return id});
}
function placeSquad(slots,id,target,owned){
 if(!Number.isInteger(target)||target<0||target>=6||!owned.includes(id))return null;
 const next=normalizeSquad(slots,owned),from=next.indexOf(id);
 if(from===target)return next;
 const old=next[target];next[target]=id;if(from>=0)next[from]=old;
 return next;
}
function removeSquad(slots,index,owned){const next=normalizeSquad(slots,owned);if(Number.isInteger(index)&&index>=0&&index<6)next[index]=null;return next}

function battleSquadIndices(raw,owned,ids){
 const list=raw===null?ids:Array.isArray(raw)?raw.slice(0,6):[];
 return [...new Set(list.filter(id=>owned.includes(id)&&ids.includes(id)))].slice(0,6).map(id=>ids.indexOf(id));
}

root.BDSquad=Object.freeze({normalizeSquad,placeSquad,removeSquad,battleSquadIndices});
})(globalThis);
