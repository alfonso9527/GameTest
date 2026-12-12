/* 關卡資料 schema 10（相容 schema 1–9）；本機通關獎勵。 */
(function(root){
'use strict';
const ENEMIES={normal:{name:'狼妖',hp:240,v:.62,atk:55},fast:{name:'鴉妖',hp:155,v:.95,atk:40},heavy:{name:'野豬妖',hp:650,v:.36,atk:100},wraith_beast:{name:'貓妖',hp:155,v:.85,atk:40},snake:{name:'蛇妖',hp:360,v:.65,atk:70},bear:{name:'熊妖',hp:700,v:.34,atk:110},fish:{name:'魚妖',hp:155,v:.95,atk:40,concealedOnSpawn:true,revealOnAttack:true,provisional:true},boss:{name:'暴君',hp:1500,v:.31,atk:145}};
const RANKS=Object.freeze({normal:'小怪',elite:'精英',boss:'Boss'});
function weaknessTotal(entries){return entries.reduce((sum,e)=>sum+e.count,0)}
function defaultConcealed(kind){return ENEMIES[kind]?.concealedOnSpawn===true}
function defaultRank(kind){return kind==='boss'?'boss':'normal'}
function enemyRank(e){return Object.hasOwn(RANKS,e.rank)?e.rank:e.elite?'elite':defaultRank(e.k??e.kind)}
const THEMES={forest:{name:'森林邊境',road:'#59666d',ground:['#40574d','#354b46'],inner:'#293d35',top:'#617668',bottom:'#182c27',detail:['#516b52','#69836a']},ruins:{name:'灰燼遺跡',road:'#71666a',ground:['#51464a','#423b42'],inner:'#383038',top:'#786a71',bottom:'#261f27',detail:['#6b5559','#9a7770']},desert:{name:'荒漠',road:'#8e795b',ground:['#786141','#665338'],inner:'#56452e',top:'#a38a5e',bottom:'#3c3020',detail:['#9c804f','#c6a16a']},snow:{name:'寒霜',road:'#71848d',ground:['#566c7a','#485b68'],inner:'#3e5362',top:'#92aebc',bottom:'#293a48',detail:['#8099a9','#bacdd5']}};
const KEY='bd-local-stages-v1', DEFAULT_ID='TD-01', TUTORIAL_ID='TR-01', MIN_DIM=2, MAX_DIM=24, MAX_WEAKNESSES=4;
const MAX_REWARD=1000000;
const REWARD_DEFS=Object.freeze([
 {id:'gold',name:'金幣',unit:'枚'},
 {id:'characterShards',name:'角色碎片',unit:'枚'},
 {id:'recruitTickets',name:'抽卡券',unit:'張'},
 {id:'breakthroughMaterials',name:'突破材料',unit:'份'},
 {id:'traitMaterials',name:'特質養成材料',unit:'份'}
].map(Object.freeze));
function normalizeRewards(raw){
 if(raw===undefined)raw={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('通關獎勵格式錯誤');
 const out={};for(const d of REWARD_DEFS){const n=Object.hasOwn(raw,d.id)?raw[d.id]:0;if(!Number.isSafeInteger(n)||n<0||n>MAX_REWARD)throw Error(d.name+'獎勵須為 0～'+MAX_REWARD+' 的整數');out[d.id]=n}
 for(const k of Object.keys(raw))if(!REWARD_DEFS.some(d=>d.id===k))throw Error('未知通關獎勵種類');
 return out;
}
function rewardEntries(raw){const rewards=normalizeRewards(raw);return REWARD_DEFS.filter(d=>rewards[d.id]>0).map(d=>({...d,quantity:rewards[d.id]}))}
function rewardText(raw){return rewardEntries(raw).map(d=>d.name+' × '+d.quantity.toLocaleString('zh-TW')).join('、')}
function validSize(cols,rows){return [cols,rows].every(n=>Number.isInteger(n)&&n>=MIN_DIM&&n<=MAX_DIM)}
const defaultPath=[[0,2],[1,2],[2,2],[3,2],[3,3],[4,3],[5,3],[6,3],[6,2],[7,2],[8,2],[9,2]];
function oldKinds(w){return Array.from({length:4+w*2},(_,i)=>w===1&&i===0?'wraith_beast':i===1?'snake':i===2?'bear':w===5&&i%6===0?'boss':w>=3&&i%4===0?'heavy':w>=2&&i%3===0?(i%6===3?'wraith_beast':'fast'):'normal')}
function defaultStage(){return validate({schema:1,id:DEFAULT_ID,name:'邊境防線・測試關卡',theme:'forest',life:5,path:defaultPath.map(p=>p.slice()),waves:Array.from({length:5},(_,i)=>{const groups=[];for(const kind of oldKinds(i+1)){const last=groups[groups.length-1];if(last?.kind===kind)last.count++;else groups.push({kind,count:1,hp:ENEMIES[kind].hp})}return {groups}})})}
// 四向最短路徑；固定搜尋順序讓相同地圖始終生成相同路線。
function cellValid(p,cols=10,rows=6){return Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&p[0]>=0&&p[0]<cols&&Number.isInteger(p[1])&&p[1]>=0&&p[1]<rows}
function findRoute(roads,start,end,cols=10,rows=6){
 if(!validSize(cols,rows)||!cellValid(start,cols,rows)||!cellValid(end,cols,rows)||start.join(',')===end.join(','))return [];
 const road=new Set(roads.map(p=>p.join(','))),from=start.join(','),to=end.join(',');
 if(!road.has(from)||!road.has(to))return [];
 const queue=[start],prev=new Map([[from,null]]);
 for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i],k=x+','+y;
  if(k===to){const out=[];for(let p=to;p!==null;p=prev.get(p))out.push(p.split(',').map(Number));return out.reverse()}
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){const p=[x+dx,y+dy],n=p.join(',');if(cellValid(p,cols,rows)&&road.has(n)&&!prev.has(n)){prev.set(n,k);queue.push(p)}}
 }
 return [];
}
function validate(s){
 // 既有本機存檔與 JSON 自動轉為第一入口，不清除或覆蓋原始資料。
 if(s?.schema===1)s={...s,schema:2,routes:[s.path],waves:Array.isArray(s.waves)?s.waves.map(w=>({...w,groups:Array.isArray(w?.groups)?w.groups.map(e=>({...e,route:0})):w?.groups})):s.waves};
 if(s?.schema===2&&Array.isArray(s.routes)&&s.routes.every(p=>Array.isArray(p)&&p.every(c=>cellValid(c))))s={...s,schema:3,roads:[...new Map(s.routes.flat().map(p=>[p.join(','),p])).values()]};
 if(s?.schema===3)s={...s,schema:4,cols:10,rows:6};
 if(s?.schema===4)s={...s,schema:5,waves:Array.isArray(s.waves)?s.waves.map(w=>({...w,groups:Array.isArray(w?.groups)?w.groups.map(e=>({...e,rank:defaultRank(e?.kind)})):w?.groups})):s.waves};
 if(s?.schema===5)s={...s,schema:6,waves:Array.isArray(s.waves)?s.waves.map(w=>({...w,groups:Array.isArray(w?.groups)?w.groups.map(e=>({...e,weaknessCount:0})):w?.groups})):s.waves};
 if(s?.schema===6)s={...s,schema:7,waves:Array.isArray(s.waves)?s.waves.map(w=>({...w,groups:Array.isArray(w?.groups)?w.groups.map(e=>({...e,weaknesses:e.weaknessCount===0?[]:[{type:'body',dir:'any',count:e.weaknessCount}],concealed:defaultConcealed(e.kind)})):w?.groups})):s.waves};
 if(s?.schema===7)s={...s,schema:8,waves:Array.isArray(s.waves)?s.waves.map(w=>({...w,groups:Array.isArray(w?.groups)?w.groups.map(e=>({...e,weaknessCount:Array.isArray(e.weaknesses)&&e.weaknesses.every(x=>x&&Number.isInteger(x.count)&&x.count>=0)?Math.min(MAX_WEAKNESSES,weaknessTotal(e.weaknesses)):NaN})):w?.groups})):s.waves};
 if(s?.schema===8)s={...s,schema:9,waves:Array.isArray(s.waves)?s.waves.map(w=>({...w,groups:Array.isArray(w?.groups)?w.groups.map(e=>({...e,hpBars:e.rank==='boss'&&e.hp>=2?2:1,weaknessCount:e.rank==='boss'?4:e.weaknessCount})):w?.groups})):s.waves};
 if(s?.schema===9)s={...s,schema:10,rewards:normalizeRewards()};
 const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 if(!s||s.schema!==10||typeof s.id!=='string'||! /^[A-Za-z0-9_-]{1,40}$/.test(s.id)||typeof s.name!=='string'||!s.name.trim()||s.name.length>60||!Object.hasOwn(THEMES,s.theme)||!int(s.life,1,999))throw Error('關卡基本資料無效');
 if(!validSize(s.cols,s.rows))throw Error('橫向、縱向格數須為 2–24 的整數');
 const area=s.cols*s.rows,inMap=p=>cellValid(p,s.cols,s.rows);
 if(!Array.isArray(s.routes)||!int(s.routes.length,1,8))throw Error('入口須為 1–8 個');
 if(!Array.isArray(s.roads)||!int(s.roads.length,2,area)||!s.roads.every(inMap))throw Error('道路格資料無效');
 const roads=new Set(s.roads.map(p=>p.join(',')));if(roads.size!==s.roads.length)throw Error('道路格不可重複');
 const starts=new Set(),ends=new Set();
 for(const path of s.routes){
  if(!Array.isArray(path)||!int(path.length,2,area))throw Error('每條路徑至少兩格，不得超過地圖總格數');
  const seen=new Set();path.forEach((p,i)=>{if(!Array.isArray(p)||p.length!==2||!inMap(p)||seen.has(p.join(','))||!roads.has(p.join(','))||(i&&Math.abs(p[0]-path[i-1][0])+Math.abs(p[1]-path[i-1][1])!==1))throw Error('路徑必須相鄰、不可重複或超出地圖');seen.add(p.join(','))});
  const start=path[0].join(','),end=path[path.length-1].join(',');if(starts.has(start))throw Error('不同入口不得使用同一格');starts.add(start);ends.add(end);
 }
 for(const start of starts)if(ends.has(start))throw Error('入口與防線不可位於同一格');
 if(!Array.isArray(s.waves)||!int(s.waves.length,1,30))throw Error('波次須為 1–30');
 for(const w of s.waves){if(!w||!Array.isArray(w.groups)||!int(w.groups.length,1,100))throw Error('每波至少一組敵人');let total=0;for(const e of w.groups){if(!e||!Object.hasOwn(ENEMIES,e.kind)||!Object.hasOwn(RANKS,e.rank)||!int(e.count,1,500)||!int(e.hp,1,100000000)||!int(e.route,0,s.routes.length-1))throw Error('敵人種類、階級、數量、生命值或入口無效');if(typeof e.concealed!=='boolean'||!int(e.weaknessCount,0,MAX_WEAKNESSES)||(e.rank==='elite'&&e.weaknessCount!==0)||!int(e.hpBars,1,e.rank==='boss'?2:1)||e.hp<e.hpBars)throw Error('弱點須為0–4，精英無弱點；Boss弱點僅火眼金睛有效，血條1–2且總HP不得少於血條數');total+=e.count}if(total>500)throw Error('每波最多 500 隻')}
 const rewards=normalizeRewards(s.rewards);if(s.id===TUTORIAL_ID&&rewardEntries(rewards).length)throw Error('內建教學不發放通關獎勵');
 return {schema:10,id:s.id,name:s.name.trim(),theme:s.theme,life:s.life,rewards,cols:s.cols,rows:s.rows,roads:s.roads.map(p=>p.slice()),routes:s.routes.map(path=>path.map(p=>p.slice())),waves:s.waves.map(w=>({groups:w.groups.map(e=>({kind:e.kind,rank:e.rank,count:e.count,hp:e.hp,route:e.route,weaknessCount:e.weaknessCount,concealed:e.concealed,hpBars:e.hpBars}))}))};
}
function expand(stage,w){return (stage.waves[w-1]?.groups||[]).flatMap(e=>Array.from({length:e.count},()=>({kind:e.kind,rank:e.rank,hp:e.hp,route:e.route,weaknessCount:e.weaknessCount,concealed:e.concealed,hpBars:e.hpBars})))}
// 固定教學：原始關卡資料格式不變；每波一個目標，三排道路供移動與換角。
const TUTORIAL_LESSONS=Object.freeze([
 Object.freeze({title:'單弱點瞬殺',required:1,hint:'熊妖有一個紅色裂痕。按 Tab 換壁壘，冷卻後切回凱爾，十字格內擊破即瞬殺。教學換角冷卻1秒（正式3秒）。'}),
 Object.freeze({title:'多弱點與暈眩',required:3,hint:'熊妖有三個裂痕。每次擊破後5秒內再擊破任一弱點即可重算倒數；每次180傷害及10秒暈眩。全破後10秒內以 J/K 擊倒；逾時弱點全回復並保護15秒，金色轉紅後可再破。'}),
 Object.freeze({title:'弱點恢復',required:2,recovery:true,hint:'狼妖有兩個弱點。先擊破一個，等待5秒使一個裂痕閉合（不回血）；再連續擊破，兩次間隔小於5秒，全破後10秒內擊倒；逾時會進入15秒金色保護。'}),
 Object.freeze({title:'隱匿與現身',required:1,hint:'魚妖隱匿時不能被攻擊。讓它首次攻擊而現身，再切入凱爾擊破單一弱點。'})
]);
function tutorialStage(){
 const cols=11,rows=5,route=Array.from({length:cols},(_,x)=>[x,2]),roads=Array.from({length:3},(_,r)=>Array.from({length:cols},(_,x)=>[x,r+1])).flat();
 const group=(kind,hp,weaknessCount,concealed=false)=>({kind,rank:'normal',count:1,hp,route:0,weaknessCount,concealed,hpBars:1});
 return validate({schema:9,id:TUTORIAL_ID,name:'弱點擊破・凱爾教學',theme:'ruins',life:1,cols,rows,roads,routes:[route],waves:[
 {groups:[group('bear',1200,1)]},
 {groups:[group('bear',900,3)]},
 {groups:[group('normal',1000,2)]},
 {groups:[group('fish',600,1,true)]}
 ]});
}
function isBuiltin(id){return id===DEFAULT_ID||id===TUTORIAL_ID}
function read(){let data=[];try{data=JSON.parse(root.localStorage.getItem(KEY)||'[]')}catch{}if(!Array.isArray(data))return [];const list=[];for(const item of data.slice(0,100)){try{const s=validate(item);if(!isBuiltin(s.id)&&!list.some(x=>x.id===s.id))list.push(s)}catch{}}return list}
function list(){return [defaultStage(),tutorialStage(),...read()]}
function get(id){return list().find(s=>s.id===id)||defaultStage()}
// 僅本機測試權限，並非伺服器身分驗證。正式連線不可相信瀏覽器資料。
function currentLocalUser(){
 try{
  const id=root.sessionStorage.getItem('bd-local-session-v1');
  if(typeof id!=='string'||!id)return null;
  const accounts=JSON.parse(root.localStorage.getItem('bd-local-accounts-v1')||'[]');
  if(!Array.isArray(accounts))return null;
  return accounts.find(a=>a&&a.id===id)||null;
 }catch{return null}
}
function canEdit(){const u=currentLocalUser();return !!u&&typeof u.name==='string'&&u.name.trim().normalize('NFKC').toLowerCase()==='adm'}
function requireEditor(){if(!canEdit())throw Error('僅限 ADM 測試帳號編輯關卡')}
function save(s){requireEditor();s=validate(s);if(isBuiltin(s.id))throw Error('內建關卡不可覆蓋，請另存新關卡');const a=read(),i=a.findIndex(x=>x.id===s.id);if(i<0){if(a.length>=100)throw Error('最多保存 100 個自訂關卡');a.push(s)}else a[i]=s;root.localStorage.setItem(KEY,JSON.stringify(a));return s}
function remove(id){requireEditor();if(isBuiltin(id))throw Error('內建關卡不可刪除');root.localStorage.setItem(KEY,JSON.stringify(read().filter(s=>s.id!==id)))}
// 本機魚妖素材包獨立於關卡／玩家存檔；正式素材路徑可直接由 GitHub Pages 提供。
const FISH_ART_KEY='bd-fish-art-v1', FISH_ACTIONS=['move','attack','death'];
function validateFishArt(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('魚妖素材包格式錯誤');
 const out={};
 for(const action of FISH_ACTIONS){
  const key='fish/'+action,v=raw[key];
  if(typeof v!=='string'||v.length>2000000||!/^[A-Za-z0-9+/]+={0,2}$/.test(v)||!v.startsWith('UklGR'))throw Error(key+' 須為 WebP 圖像資料');
  out[key]=v;
 }
 return out;
}
function loadFishArt(){try{return validateFishArt(JSON.parse(root.localStorage.getItem(FISH_ART_KEY)||'null'))}catch{return null}}
function saveFishArt(raw){requireEditor();const data=validateFishArt(raw);root.localStorage.setItem(FISH_ART_KEY,JSON.stringify(data));return data}
root.BDStages={MAX_REWARD,REWARD_DEFS,normalizeRewards,rewardEntries,rewardText,loadFishArt,saveFishArt,validateFishArt,ENEMIES,RANKS,defaultRank,enemyRank,THEMES,DEFAULT_ID,TUTORIAL_ID,TUTORIAL_LESSONS,isBuiltin,tutorialStage,defaultStage,validate,expand,list,get,save,remove,oldKinds,findRoute,cellValid,validSize,MIN_DIM,MAX_DIM,MAX_WEAKNESSES,weaknessTotal,defaultConcealed,currentLocalUser,canEdit,requireEditor};
})(globalThis);
