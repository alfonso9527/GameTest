'use strict';
// V2 重構基準：直接執行正式模組，無玩家資料、無瀏覽器 DOM、無外部套件。
// 每個案例用獨立記憶體存檔；刻意固定亂數以驗證冷卻。
module.exports=function runBaseline({load,read,execute,report=()=>{}}){
 const IDS=['vanguard','defender','sniper','caster','medic','sun_wukong_great_sage','kyle'],W=IDS[5],K=IDS[6];
 const files=['systems/character-registry.js',...IDS.map(id=>'characters/'+id+'/character.js'),'characters/manifest.js','cultivation-stats.js','systems/attachment-skills.js','stage-data.js','systems/save.js','systems/resources.js','systems/squad.js','battle/core/terrain.js','battle/animation/frame.js','stage-rewards.js','enemy-codex.js','systems/squad-guard.js'];
 const eq=(actual,expected)=>{if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('預期 '+JSON.stringify(expected)+'；實際 '+JSON.stringify(actual))};
 const ok=v=>{if(!v)throw Error('條件不成立')};
 const throws=fn=>{let thrown=false;try{fn()}catch{thrown=true}ok(thrown)};
 function memory(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),entries:()=>[...m]}}
 function fixture(){const localStorage=memory(),sessionStorage=memory(),env={localStorage,sessionStorage};load(files,env);const user={id:'fixture',name:'ADM'};localStorage.setItem('bd-local-accounts-v1',JSON.stringify([user]));sessionStorage.setItem('bd-local-session-v1',user.id);localStorage.setItem('bd-owned-characters-v1:'+user.id,JSON.stringify(IDS));return {...env,user}}
 let passed=0,failed=0;
 function test(name,fn){try{fn(fixture());passed++;report({name,ok:true})}catch(e){failed++;report({name,ok:false,error:e.message})}}
 function progress(rank=5){return {schema:2,materials:30,characters:{[W]:{level:120,tier:4},[K]:{level:120,tier:4}},additional:{[W]:{rank,slots:{U:{id:K,skillKey:'K'}}},[K]:{rank:5,slots:{}}}}}
 test('七個既有角色索引不可重排',e=>eq(e.BDCharacters.ready().ids,IDS));
 test('六個原始初始收藏維持不變',e=>eq(e.BDCharacters.ready().starters,IDS.slice(0,6)));
 test('角色定義唯讀，戰鬥資料獨立副本',e=>{const a=e.BDCharacters.battleTypes();a[5].atk=0;ok(e.BDCharacters.battleTypes()[5].atk>0);ok(Object.isFrozen(e.BDCharacters.get(W).stats))});
 test('角色技能說明副本不污染原始資料',e=>{const a=e.BDCharacters.skillSlots(W);a[0].name='改';ok(e.BDCharacters.skillSlots(W)[0].name!=='改')});
 test('凱爾五維基準',e=>{const s=e.CultivationStats.numericStats(K);eq([s.hp,s.attack,s.moveSpeed,s.dodgeSpeed],[1250,180,235,780]);ok(Math.abs(s.attackSpeed-2.38)<.001)});
 test('四次突破及滿級 HP 成長',e=>{const S=e.CultivationStats;eq([1,30,31,70,71,90,91,110,111,120].map(l=>S.grownStat(1250,l)),[1250,1279,1418,1847,2247,2836,3748,4907,9915,10944])});
 test('攻速、移速、閃避速度不隨等級變化',e=>{const S=e.CultivationStats,a=S.numericStats(K),b=S.numericStats(K,{level:120,tier:4});eq([a.attackInterval,a.moveSpeed,a.dodgeSpeed],[b.attackInterval,b.moveSpeed,b.dodgeSpeed])});
 test('舊培養 schema 遷移保留角色',e=>{e.localStorage.setItem('bd-cultivation-v1:fixture',JSON.stringify({materials:12,characters:{[K]:{level:30,tier:1}}}));const p=e.CultivationStats.loadProgress(e.user);eq([p.schema,p.materials,p.characters[K].level,p.characters[K].tier],[2,12,30,0])});
 test('不接受錯誤等級階級',e=>throws(()=>e.CultivationStats.characterProgress({characters:{[K]:{level:120,tier:3}}},K)));
 test('舊 useSkill 保持 K；明確空值不借用',e=>{const A=e.BDAttachmentSkills;eq(A.selected({id:K,useSkill:true}),'K');eq(A.selected({id:K,useSkill:true,skillKey:null}),null)});
 test('悟空九個可移植技能與凱爾 K/L',e=>{const A=e.BDAttachmentSkills;eq(A.options(W).filter(s=>s.supported).map(s=>s.key),['K','U','I','O','L','P1','P2','P3','P4']);eq(A.options(K).filter(s=>s.supported).map(s=>s.key),['K','L']);ok(!A.supported(K,'P1'))});
 test('來源附加強化依來源階級而非宿主',e=>{const p=progress(0),A=e.BDAttachmentSkills;eq(A.resolve({id:K,skillKey:'K'},p).depth,3);eq(A.resolve({id:W,skillKey:'O'},p).cloneDuration,12)});
 test('悟空 K/U/I/O/L 各階段參數',e=>{const A=e.BDAttachmentSkills;eq([A.profile(W,'K',1).cooldown,A.profile(W,'U',2).cooldown,A.profile(W,'I',3).bindDuration,A.profile(W,'O',4).cooldown,A.profile(W,'O',4).cloneDuration,A.profile(W,'L',5).giantRescue],[3,9,15,40,30,true])});
 test('借用技能說明繼承來源附加',e=>{const A=e.BDAttachmentSkills,s=A.describe({id:W,skillKey:'O'},progress());ok(s.params.some(x=>x[0]==='存在時間'&&x[1]==='30 秒'));ok(s.params.some(x=>x[0]==='來源附加階級'&&x[1]==='5'))});
 test('同隊宿主與附加來源互斥，僅能力亦互斥',e=>{const p=progress(),A=e.BDAttachmentSkills,S=e.CultivationStats;eq(A.squadConflicts(p,IDS,[W,K],S.characterProgress),[{host:W,source:K,key:'U'}]);p.additional[W].slots.U.skillKey=null;eq(A.squadConflicts(p,IDS,[W,K],S.characterProgress).length,1)});
 test('新增衝突拒絕；移除來源或替換宿主可行',e=>{const p=progress(),A=e.BDAttachmentSkills,S=e.CultivationStats;eq(A.newSquadConflicts(p,IDS,[W],[W,K],S.characterProgress).length,1);eq(A.newSquadConflicts(p,IDS,[W,K],[W],S.characterProgress).length,0);eq(A.newSquadConflicts(p,IDS,[W],[K],S.characterProgress).length,0)});
 test('空編隊及衝突編隊阻擋，合法編隊放行且不改存檔',e=>{const G=e.BDSquadGuard;eq(G.issue(e.user).title,'尚未設定出戰編隊');e.localStorage.setItem('bd-cultivation-v1:fixture',JSON.stringify(progress()));e.localStorage.setItem('bd-squad-v1:fixture',JSON.stringify([W,K]));const before=e.localStorage.entries();eq(G.issue(e.user).conflicts.length,1);eq(e.localStorage.entries(),before);e.localStorage.setItem('bd-squad-v1:fixture',JSON.stringify([W]));eq(G.issue(e.user),null);ok(G.lobby.endsWith('#squad'))});
 test('壞編隊存檔不得放行',e=>{e.localStorage.setItem('bd-squad-v1:fixture','bad');eq(e.BDSquadGuard.issue(e.user).title,'無法讀取編隊')});
 test('內建關卡 schema10 與零預設獎勵',e=>{const D=e.BDStages;for(const s of [D.defaultStage(),D.tutorialStage()]){eq(s.schema,10);eq(D.rewardEntries(s.rewards),[]);ok(s.waves.length>0)}});
 test('禁止覆蓋及刪除內建關卡',e=>{throws(()=>e.BDStages.save(e.BDStages.defaultStage()));throws(()=>e.BDStages.remove('TR-01'))});
 test('獎勵驗證拒絕負值、小數及未知種類',e=>{for(const v of [{gold:-1},{gold:1.1},{gold:1000001},{unknown:1}])throws(()=>e.BDStages.normalizeRewards(v))});
 const reward={id:'fixture-stage',rewards:{gold:25,characterShards:7,recruitTickets:2,breakthroughMaterials:3,traitMaterials:4}};
 test('通關一次發放五種資源；同場不可重複',e=>{const settle=e.BDStageRewards.createSettlement(reward,e.user);eq(settle(true).status,'granted');eq(settle(true).status,'already-settled');const p=e.CultivationStats.loadProgress(e.user),t=JSON.parse(e.localStorage.getItem('bd-traits-v1:fixture'));eq([p.materials,p.characterShards,t.gold,t.recruitTickets,t.materials],[33,7,1025,2,4])});
 test('敗北、教學及試玩不發獎勵',e=>{const R=e.BDStageRewards,before=e.localStorage.entries();eq(R.createSettlement(reward,e.user)(false).status,'defeat');eq(R.createSettlement(reward,e.user,{trial:true})(true).status,'trial');eq(R.createSettlement({...reward,id:'TR-01'},e.user)(true).status,'trial');eq(e.localStorage.entries(),before)});
 test('帳號變更不可領取原帳號獎勵',e=>{const s=e.BDStageRewards.createSettlement(reward,e.user);e.sessionStorage.removeItem('bd-local-session-v1');eq(s(true).status,'no-account')});
 test('資源計算不修改輸入與安全整數上限',e=>{const p={materials:30},t={gold:10};e.BDStageRewards.applyRewards(p,t,reward.rewards);eq(p,{materials:30});eq(t,{gold:10});throws(()=>e.BDStageRewards.applyRewards(p,{gold:Number.MAX_SAFE_INTEGER},{gold:1}))});
 test('圖鑑依種類解鎖而非擊殺總數',e=>{const C=e.BDEnemyCodex;C.record(e.user,{normal:10});eq(C.bonus(e.user),{attack:10,hp:100});C.record(e.user,{fast:1,heavy:1});eq(C.bonus(e.user),{attack:20,hp:200})});
 // 過渡期：抽取原始戰鬥函式，不複製其實作；遷移到模組後換成正式 import。
 const game=read('battle/app.js');
 function part(a,b){const x=game.indexOf(a),y=game.indexOf(b,x+1);if(x<0||y<0)throw Error('戰鬥接口已移動：'+a+'；請改接正式模組');return game.slice(x,y)}
 test('多做冷卻無條件進位、每個技能首發刷新',e=>{const out=execute("const types=[{doMoreCount:10}],clock=0;"+part('function moreCooldown(','function applyMoreCooldown(')+part('function applyMoreCooldown(','function updateMoreUI(')+"\nconst u={i:0};const first=applyMoreCooldown(u,'K',6,()=>0),second=applyMoreCooldown(u,'K',6,()=>0),third=applyMoreCooldown(u,'U',9,()=>0);return [moreCooldown(9,10),first,second,third,u.skillCd,u.seaStaffCd];");eq(out,[5,true,false,true,3,0])});
 test('戰鬥附加實際 HP/ATK 與同隊防護',e=>{const out=execute("const BATTLE_CHARACTER_IDS=IDS,wukongAdditionalRank=A.rankOf,BDAttachmentSkills=A;"+part('function characterAttachments(','function syncBattleStats(')+"\nreturn [characterAttachments(p,IDS,S,IDS[5],[IDS[5]]),characterAttachments(p,IDS,S,IDS[5],[IDS[5],IDS[6]])];",{IDS,A:e.BDAttachmentSkills,S:e.CultivationStats,p:progress()});const stats=e.CultivationStats.numericStats(K,{level:120,tier:4});eq(out[0].bonus,{hp:stats.hp,attack:stats.attack});eq(out[0].skills.U.depth,3);eq(out[1],{bonus:{hp:0,attack:0},skills:{}})});
 test('分身記錄實際借用技能並延遲0.5秒；排除限定、被動、再召喚',e=>{const out=execute("const clock=2,CLONE_DELAY=.5,cloneActions=[],u={i:5,dx:1,dy:0},clones=[{source:u,expires:10}],staffFacing=()=>1;"+part('function queueCloneAction(','function executeCloneAction(')+"\nconst s={id:'kyle',key:'K',kind:'active',depth:3};const a=queueCloneAction(u,'U',s);s.depth=2;return [a,cloneActions[0].due,cloneActions[0].borrowed.depth,queueCloneAction(u,'U',{id:'kyle',key:'L',kind:'ultimate'}),queueCloneAction(u,'O',{id:'sun_wukong_great_sage',key:'O',kind:'active'}),queueCloneAction(u,'I',{id:'kyle',key:'P1',kind:'passive'})];");eq(out,[true,2.5,3,false,false,false])});
 test('共用資源保留金幣、券、碎片預設及上限',e=>{const R=e.BDResources;eq([R.traitShopGold({}),R.recruitTickets({}),R.shopBalance({})],[1000,0,0]);throws(()=>R.traitShopGold({gold:-1}));throws(()=>R.add(Number.MAX_SAFE_INTEGER,1,0,'測試'))});
 test('共用寫入遇第二欄失敗恢復第一欄',e=>{const m=memory();m.setItem('a','old');const store={...m,setItem(k,v){if(k==='b')throw Error('模擬寫入失敗');m.setItem(k,v)}};throws(()=>e.BDSave.commit([['a','new'],['b','bad']],store));eq(m.entries(),[['a','old']])});
 test('編隊共用資料操作保留換位、移除、重複及上限',e=>{const S=e.BDSquad;eq(S.normalizeSquad([W,W,K],IDS),[W,null,K,null,null,null]);eq(S.placeSquad([W,K],W,1,IDS),[K,W,null,null,null,null]);eq(S.removeSquad([W,K],0,IDS),[null,K,null,null,null,null]);eq(S.battleSquadIndices([W,W,K],IDS,IDS),[5,6])});
 test('地形共用模組限制牆壁及越界，移動不穿牆',e=>{const T=e.BDBattleTerrain.create({ground:new Set(['0,0','1,0']),MAP_WIDTH:270,MAP_HEIGHT:180,PLAYER_RADIUS:22,entry:[0,0],clamp:(n,a,b)=>Math.max(a,Math.min(b,n))});ok(T.walkable(45,45));ok(!T.walkable(225,45));ok(!T.walkable(5,45));const u={x:45,y:45,safeX:45,safeY:45};T.moveOnTerrain(u,250,0);ok(T.walkable(u.x,u.y)&&u.x<=158);eq(u.safeX,u.x)});
 test('動畫選幀循環及單次停止',e=>{const F=e.BDAnimationFrame.spriteFrame;eq([F({frames:6,fps:12,loop:true},.5),F({frames:6,fps:12,loop:false},.5),F({frames:6,fps:12,loop:false},-1)],[0,5,0])});
 return {passed,failed};
};
