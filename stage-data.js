/* 關卡資料 schema 1；純本機測試，無正式通關獎勵。 */
(function(root){
'use strict';
const ENEMIES={normal:{name:'狼妖',hp:240,v:.62,atk:55},fast:{name:'鴉妖',hp:155,v:.95,atk:40},heavy:{name:'野豬妖',hp:650,v:.36,atk:100},wraith_beast:{name:'貓妖',hp:155,v:.85,atk:40},snake:{name:'蛇妖',hp:360,v:.65,atk:70},bear:{name:'熊妖',hp:700,v:.34,atk:110},boss:{name:'暴君',hp:1500,v:.31,atk:145}};
const THEMES={forest:{name:'森林邊境',road:'#59666d',ground:['#40574d','#354b46'],inner:'#293d35',top:'#617668',bottom:'#182c27',detail:['#516b52','#69836a']},ruins:{name:'灰燼遺跡',road:'#71666a',ground:['#51464a','#423b42'],inner:'#383038',top:'#786a71',bottom:'#261f27',detail:['#6b5559','#9a7770']},desert:{name:'荒漠',road:'#8e795b',ground:['#786141','#665338'],inner:'#56452e',top:'#a38a5e',bottom:'#3c3020',detail:['#9c804f','#c6a16a']},snow:{name:'寒霜',road:'#71848d',ground:['#566c7a','#485b68'],inner:'#3e5362',top:'#92aebc',bottom:'#293a48',detail:['#8099a9','#bacdd5']}};
const KEY='bd-local-stages-v1', DEFAULT_ID='TD-01';
const defaultPath=[[0,2],[1,2],[2,2],[3,2],[3,3],[4,3],[5,3],[6,3],[6,2],[7,2],[8,2],[9,2]];
function oldKinds(w){return Array.from({length:4+w*2},(_,i)=>w===1&&i===0?'wraith_beast':i===1?'snake':i===2?'bear':w===5&&i%6===0?'boss':w>=3&&i%4===0?'heavy':w>=2&&i%3===0?(i%6===3?'wraith_beast':'fast'):'normal')}
function defaultStage(){return {schema:1,id:DEFAULT_ID,name:'邊境防線・測試關卡',theme:'forest',life:5,path:defaultPath.map(p=>p.slice()),waves:Array.from({length:5},(_,i)=>{const groups=[];for(const kind of oldKinds(i+1)){const last=groups[groups.length-1];if(last?.kind===kind)last.count++;else groups.push({kind,count:1,hp:ENEMIES[kind].hp})}return {groups}})}}
function validate(s){
 const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 if(!s||s.schema!==1||typeof s.id!=='string'||! /^[A-Za-z0-9_-]{1,40}$/.test(s.id)||typeof s.name!=='string'||!s.name.trim()||s.name.length>60||!Object.hasOwn(THEMES,s.theme)||!int(s.life,1,999))throw Error('關卡基本資料無效');
 if(!Array.isArray(s.path)||s.path.length<2||s.path.length>60)throw Error('路徑至少兩格、最多六十格');
 const seen=new Set();s.path.forEach((p,i)=>{if(!Array.isArray(p)||p.length!==2||!int(p[0],0,9)||!int(p[1],0,5)||seen.has(p.join(','))||(i&&Math.abs(p[0]-s.path[i-1][0])+Math.abs(p[1]-s.path[i-1][1])!==1))throw Error('路徑必須相鄰、不可重複或超出地圖');seen.add(p.join(','))});
 if(!Array.isArray(s.waves)||!int(s.waves.length,1,30))throw Error('波次須為 1–30');
 for(const w of s.waves){if(!w||!Array.isArray(w.groups)||!int(w.groups.length,1,100))throw Error('每波至少一組敵人');let total=0;for(const e of w.groups){if(!e||!Object.hasOwn(ENEMIES,e.kind)||!int(e.count,1,500)||!int(e.hp,1,100000000))throw Error('敵人類型、數量或生命值無效');total+=e.count}if(total>500)throw Error('每波最多 500 隻')}
 return {schema:1,id:s.id,name:s.name.trim(),theme:s.theme,life:s.life,path:s.path.map(p=>p.slice()),waves:s.waves.map(w=>({groups:w.groups.map(e=>({kind:e.kind,count:e.count,hp:e.hp}))}))};
}
function expand(stage,w){return (stage.waves[w-1]?.groups||[]).flatMap(e=>Array.from({length:e.count},()=>({kind:e.kind,hp:e.hp})))}
function read(){let data=[];try{data=JSON.parse(root.localStorage.getItem(KEY)||'[]')}catch{}if(!Array.isArray(data))return [];const list=[];for(const item of data.slice(0,100)){try{const s=validate(item);if(s.id!==DEFAULT_ID&&!list.some(x=>x.id===s.id))list.push(s)}catch{}}return list}
function list(){return [defaultStage(),...read()]}
function get(id){return list().find(s=>s.id===id)||defaultStage()}
function save(s){s=validate(s);if(s.id===DEFAULT_ID)throw Error('原始測試關卡不可覆蓋，請另存新關卡');const a=read(),i=a.findIndex(x=>x.id===s.id);if(i<0){if(a.length>=100)throw Error('最多保存 100 個自訂關卡');a.push(s)}else a[i]=s;root.localStorage.setItem(KEY,JSON.stringify(a));return s}
function remove(id){if(id===DEFAULT_ID)throw Error('原始關卡不可刪除');root.localStorage.setItem(KEY,JSON.stringify(read().filter(s=>s.id!==id)))}
root.BDStages={ENEMIES,THEMES,DEFAULT_ID,defaultStage,validate,expand,list,get,save,remove,oldKinds};
})(globalThis);
