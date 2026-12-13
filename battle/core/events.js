/* 第一階段觀察事件：同步、固定順序、禁止重入，尚不驅動被動。 */
(function(root){
'use strict';
function create({onError=()=>{}}={}){
 const listeners=new Map();let dispatching=false;
 function on(type,listener){
  if(typeof type!=='string'||!type||typeof listener!=='function')throw Error('事件訂閱格式錯誤');
  const group=listeners.get(type)||new Set();listeners.set(type,group);group.add(listener);
  return ()=>{group.delete(listener);if(!group.size&&listeners.get(type)===group)listeners.delete(type)};
 }
 function emit(type,fields={}){
  if(dispatching)return false;
  const event=Object.freeze({...fields,type});
  dispatching=true;
  try{for(const fn of [...(listeners.get(type)||[])]){try{fn(event)}catch(err){try{onError(err,type)}catch{}}}}finally{dispatching=false}
  return true;
 }
 return Object.freeze({on,emit});
}
root.BDBattleEvents=Object.freeze({create});
})(globalThis);
