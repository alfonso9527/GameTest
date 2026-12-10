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
root.BDEnemyCodex=Object.freeze({PREFIX,MILESTONES,read,summary,bonus,record});
})(globalThis);
