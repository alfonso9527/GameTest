// 本機敵人圖鑑：種類首次擊敗解鎖；累計門檻暫定，正式服務須由伺服器結算。
(function(root){
'use strict';
const PREFIX='bd-enemy-codex-v1:';
const MILESTONES=Object.freeze([1,3,5,8].map(count=>Object.freeze({count,attack:10,hp:100})));
function kinds(){return Object.keys(root.BDStages.ENEMIES)}
function normalize(raw){const counts=Object.create(null);for(const k of kinds()){const n=raw?.counts?.[k];counts[k]=Number.isSafeInteger(n)&&n>=0?n:0}return {schema:1,counts}}
function read(user){if(!user?.id)return normalize(null);try{return normalize(JSON.parse(root.localStorage.getItem(PREFIX+user.id)||'null'))}catch{return normalize(null)}}
function summary(data){const counts=normalize(data).counts,unlocked=kinds().filter(k=>counts[k]>0).length;const earned=MILESTONES.filter(m=>unlocked>=m.count);return {unlocked,total:kinds().length,attack:earned.reduce((n,m)=>n+m.attack,0),hp:earned.reduce((n,m)=>n+m.hp,0)}}
function bonus(user){const {attack,hp}=summary(read(user));return {attack,hp}}
function record(user,delta){
 const current=root.BDStages.currentLocalUser();
 if(!user?.id||current?.id!==user.id)throw Error('圖鑑帳號已變更');
 const data=read(user),before=summary(data);
 for(const k of kinds()){const n=delta?.[k];if(Number.isSafeInteger(n)&&n>0)data.counts[k]=Math.min(Number.MAX_SAFE_INTEGER,data.counts[k]+n)}
 const after=summary(data);root.localStorage.setItem(PREFIX+user.id,JSON.stringify(data));return {before,after,newKinds:after.unlocked-before.unlocked};
}
const PORTRAIT_DIRS=Object.freeze({normal:'wolf',fast:'crow',heavy:'boar',wraith_beast:'wraith_beast',snake:'snake',bear:'bear',fish:'fish',boss:'tyrant'});
function portraitPath(kind){return Object.hasOwn(PORTRAIT_DIRS,kind)?'assets/enemies/'+PORTRAIT_DIRS[kind]+'/portrait.webp?v=1':null}
function validatePortraitPack(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('立繪素材包格式錯誤');
 const out={};for(const dir of Object.values(PORTRAIT_DIRS)){const v=raw[dir];if(typeof v!=='string'||v.length>2000000||!v.startsWith('UklGR')||!/^[A-Za-z0-9+/]+={0,2}$/.test(v))throw Error(dir+' 圖片資料無效');out[dir]=v}
 return out;
}
// 獨立 IndexedDB，避免大型圖片占用玩家 localStorage 配額。
function portraitDB(){return new Promise((resolve,reject)=>{const req=root.indexedDB.open('bd-enemy-portraits-v1',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('packs'))req.result.createObjectStore('packs')};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('素材資料庫被其他頁面占用'))})}
async function readPortraitPack(){let db;try{db=await portraitDB();return await new Promise((resolve,reject)=>{const req=db.transaction('packs','readonly').objectStore('packs').get('current');req.onsuccess=()=>resolve(req.result?validatePortraitPack(req.result):null);req.onerror=()=>reject(req.error)})}catch{return null}finally{db?.close()}}
async function savePortraitPack(raw){root.BDStages.requireEditor();const data=validatePortraitPack(raw);
 await Promise.all(Object.values(data).map(async v=>{const im=new root.Image();im.src='data:image/webp;base64,'+v;await im.decode();if(im.naturalWidth<1||im.naturalHeight<1)throw Error('圖片無法解碼')}));
 root.BDStages.requireEditor();const db=await portraitDB();try{root.BDStages.requireEditor();await new Promise((resolve,reject)=>{const tx=db.transaction('packs','readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('素材保存中止'));tx.onerror=()=>reject(tx.error);tx.objectStore('packs').put(data,'current')})}finally{db.close()}
 return data;
}
function portraitSource(kind,pack){const dir=PORTRAIT_DIRS[kind];return dir&&pack?.[dir]?'data:image/webp;base64,'+pack[dir]:portraitPath(kind)}
root.BDEnemyCodex=Object.freeze({PREFIX,MILESTONES,read,summary,bonus,record,portraitPath,portraitSource,validatePortraitPack,readPortraitPack,savePortraitPack});
})(globalThis);
