/* 共用 localStorage 同步寫入；一般寫入失敗時回復已寫欄位，不保證跨分頁或崩潰原子性。 */
(function(root){
'use strict';
function commit(entries,store=root.localStorage){
 const before=entries.map(([key])=>store.getItem(key)),written=[];
 try{for(let i=0;i<entries.length;i++){store.setItem(...entries[i]);written.push(i)}}
 catch(err){for(const i of written.reverse()){const key=entries[i][0];if(before[i]===null)store.removeItem(key);else store.setItem(key,before[i])}throw err}
}

root.BDSave=Object.freeze({commit});
})(globalThis);
