
'use strict';
const $=id=>document.getElementById(id);
const {recruitTickets,shopBalance,traitShopGold}=BDResources;
const commitResourceEntries=entries=>BDSave.commit(entries);
const ACCOUNTS='bd-local-accounts-v1',SESSION='bd-local-session-v1';
const CHARACTER_CATALOG=BDCharacters.ready().catalog;
// 凱爾已正式上架；保留舊試玩網址及獨立存檔，不轉移免費試玩資源。
const kyleCultivationPreview=new URLSearchParams(location.search).get('kylePreview')==='1';
function canPreviewKyle(user){return !!user&&(kyleCultivationPreview||isAdmTestAccount(user))}
const KYLE_PREVIEW_CHARACTER=Object.freeze({id:'kyle',rarity:'N',name:'見習劍士－凱爾',role:'一般 N · 近戰（開發試玩）',color:'#548fdf',portrait:'assets/characters/kyle/portrait.webp',fullPortrait:'assets/characters/kyle/portrait.webp'});
const STARTER_CHARACTERS=BDCharacters.ready().starters;
const COLLECTION_PREFIX='bd-owned-characters-v1:';
function ownedCharacters(user){const key=COLLECTION_PREFIX+user.id;let data=localStorage.getItem(key);if(data===null){data=JSON.stringify(STARTER_CHARACTERS);localStorage.setItem(key,data)}const saved=JSON.parse(data);if(!Array.isArray(saved))throw Error('角色收藏資料格式錯誤');const grantKey='bd-test-wukong-granted-v1:'+user.id;if(localStorage.getItem(grantKey)!=='1'){if(!saved.includes('sun_wukong_great_sage'))saved.push('sun_wukong_great_sage');localStorage.setItem(key,JSON.stringify(saved));localStorage.setItem(grantKey,'1')}const kyleGrant='bd-test-kyle-granted-v1:'+user.id;if(localStorage.getItem(kyleGrant)!=='1'){if(!saved.includes('kyle')){saved.push('kyle');localStorage.setItem(key,JSON.stringify(saved))}localStorage.setItem(kyleGrant,'1')}return [...new Set(saved)].filter(id=>CHARACTER_CATALOG.some(c=>c.id===id))}
// Rarity/position metadata always shares one geometry. Only the palette changes.
const CARD_RARITY_STYLES={
 N:{label:'一般',edge:'#548fdf',bright:'#b3dbff',base:'#111d30'},
 R:{label:'稀有',edge:'#9470d2',bright:'#e1c8ff',base:'#211830'},
 SR:{label:'珍寶',edge:'#e3933c',bright:'#ffe1ac',base:'#302014'},
 SSR:{label:'傳說',edge:'#d85559',bright:'#ffc4c1',base:'#30171c'},
 MY:{label:'神話',edge:'#c99b46',bright:'#ffe4a4',base:'#101012'},
 unset:{label:'未定階級',edge:'#758895',bright:'#dae5ec',base:'#14222e'}
};
function rarityStyle(c){return CARD_RARITY_STYLES[c.rarity]||CARD_RARITY_STYLES.unset}
function createCardMetadata(c,progressLabel='',y=0){
 const style=rarityStyle(c),group=svgNode('g',{class:'cardMetadata',transform:'translate(0 '+y+')'});
 group.append(svgNode('path',{d:'M46 1 H179 L190 13 L179 26 H46 L35 13 Z',fill:style.base,stroke:style.edge,'stroke-width':1.4}));
 for(const x of [43,182])group.append(svgNode('path',{d:'M'+x+' 10 l3 3 -3 3 -3 -3 Z',fill:style.bright}));
 const role=svgNode('text',{x:112.5,y:11,'text-anchor':'middle',fill:style.bright,'font-size':10,'font-weight':700});role.textContent=style.label+' · '+(c.position||c.role||'未定定位');group.append(role);
 const level=svgNode('text',{x:112.5,y:22,'text-anchor':'middle',fill:style.bright,'font-size':9.5});level.textContent=progressLabel;group.append(level);
 return group;
}
function createCardMetadataSvg(c,progressLabel){
 const svg=svgNode('svg',{class:'cardMetadataSvg',viewBox:'0 0 225 28',preserveAspectRatio:'xMidYMid meet',role:'img','aria-label':rarityStyle(c).label+' '+(c.position||c.role||'未定定位')+' '+progressLabel});
 svg.append(createCardMetadata(c,progressLabel));return svg;
}
// Unique name plates are independent of rarity metadata.
const CARD_NAME_PLATE_STYLES={sun_wukong_great_sage:'wukong'};
function createCardNamePlate(c,gold){
 const plate=svgNode('g',{class:'cardNamePlate'});
 if(CARD_NAME_PLATE_STYLES[c.id]==='wukong'){
  plate.append(svgNode('path',{d:'M27 231 Q17 230 15 241 Q18 255 29 258 L41 255 H184 L196 258 Q207 255 210 241 Q208 230 198 231 L185 228 H40 Z',fill:'#101012',stroke:gold,'stroke-width':2.5,'stroke-linejoin':'round'}));
  plate.append(svgNode('path',{d:'M35 233 H190 L201 242 L190 253 H35 L24 242 Z',fill:'#171411',stroke:'#a67a33','stroke-width':.85}));
  for(const x of [23,202])plate.append(svgNode('path',{d:'M'+x+' 237 l5 5 -5 5 -5 -5 Z',fill:'#efca75',stroke:'#6e451c','stroke-width':.7}));
 }else{const p=rarityStyle(c);plate.append(svgNode('path',{d:'M25 230 H200 V255 H25 Z',fill:p.base,stroke:p.edge,'stroke-width':1.5}));}
 const title=svgNode('text',{x:112.5,y:247,'text-anchor':'middle',fill:rarityStyle(c).bright,'font-size':Math.min(18,153/Math.max(1,[...c.name].length)),'font-weight':'bold','font-family':'Noto Serif TC, Microsoft JhengHei, serif',stroke:'#34210c','stroke-width':.65,'paint-order':'stroke fill'});title.textContent=c.name;plate.append(title);return plate;
}

// Original frame files remain untouched. Per-template contour clips hide baked exterior backgrounds.
const CARD_RARITY_FRAMES={
 N:{src:'assets/ui/card_frames/card_frame_N.png',label:'一般',w:199,h:282,opening:'M16 42 L31 54 L58 29 L48 17 H181 L187 24 V247 L169 269 H37 L16 248 Z',outer:'M8 17 L30 2 L49 8 H179 L194 19 L194 262 L182 278 H20 L8 264 V43 L4 29 Z',art:[16,17,171,252]},
 MY:{src:'assets/ui/card_frames/card_frame_MY.png',label:'神話',w:225,h:320,opening:'M21 71 L41 84 L76 53 L62 39 H96 L114 49 L134 39 H203 L204 148 C191 153 188 165 174 170 C158 183 140 180 123 193 C111 204 107 215 94 217 C71 219 51 229 21 251 Z',outer:'M7 39 L12 28 L25 24 L18 13 L29 19 L24 5 L51 13 L72 25 L83 22 L96 25 L96 12 L108 23 L115 0 L124 23 L136 13 L132 27 L148 22 L161 15 L190 5 L201 5 L184 20 L207 23 L221 17 L217 37 L214 56 L214 229 L218 245 L218 270 L210 288 L215 298 L199 304 L176 304 L151 305 L130 307 L115 319 L100 307 L73 304 L50 303 L30 304 L16 298 L11 287 L16 269 L9 250 L12 227 L12 156 L9 147 L13 135 L13 80 L7 56 Z',art:[20,38,185,246]}
};
function createRarityArt(c,progressLabel='',instance=''){
 const frame=CARD_RARITY_FRAMES[c.rarity];if(!frame)return null;
 const svg=svgNode('svg',{class:'rarityCanvas',viewBox:'0 0 225 320',preserveAspectRatio:'xMidYMid meet',role:'img','aria-label':frame.label+' '+c.name+' '+progressLabel});
 const prefix='rarity-'+c.id+'-'+instance+'-',defs=svgNode('defs'),clip=svgNode('clipPath',{id:prefix+'opening',clipPathUnits:'userSpaceOnUse'}),outer=svgNode('clipPath',{id:prefix+'outer',clipPathUnits:'userSpaceOnUse'});
 clip.append(svgNode('path',{d:frame.opening}));outer.append(svgNode('path',{d:frame.outer}));defs.append(clip,outer);
 const grad=svgNode('linearGradient',{id:prefix+'gold',x1:0,y1:0,x2:0,y2:1});for(const [offset,color] of [['0%','#fff1b0'],['28%','#b7862d'],['53%','#f4d67b'],['75%','#79501b'],['100%','#e7bc61']])grad.append(svgNode('stop',{offset,'stop-color':color}));defs.append(grad);svg.append(defs);
 // Uniform scaling only, even when the source PNG differs slightly in aspect ratio.
 const scale=Math.min(225/frame.w,320/frame.h),x=(225-frame.w*scale)/2,y=(320-frame.h*scale)/2;
 const art=svgNode('g',{transform:'translate('+x+' '+y+') scale('+scale+')','clip-path':'url(#'+prefix+'outer)'});
 art.append(svgNode('image',{href:frame.src,x:0,y:0,width:frame.w,height:frame.h,preserveAspectRatio:'xMidYMid meet'}));
 const [ax,ay,aw,ah]=frame.art;
 art.append(svgNode('image',{href:c.fullPortrait||c.portrait,x:ax,y:ay,width:aw,height:ah,preserveAspectRatio:'xMidYMid slice','clip-path':'url(#'+prefix+'opening)'}));svg.append(art);
 svg.append(createCardNamePlate(c,'url(#'+prefix+'gold)'),createCardMetadata(c,progressLabel,261));
 return svg;
}


const SQUAD_STORE='bd-squad-v1:';
const {normalizeSquad,placeSquad,removeSquad}=BDSquad;
function loadSquad(user,owned){const raw=localStorage.getItem(SQUAD_STORE+user.id);return normalizeSquad(raw===null?[]:JSON.parse(raw),owned)}
function attachmentSquad(owned){const user=currentUser();return user?loadSquad(user,owned):[]}
function squadConflictLabel(x){const name=id=>CHARACTER_CATALOG.find(c=>c.id===id)?.name||id;return name(x.host)+' 的 '+x.key+' 附加來源 '+name(x.source)+' 已在同隊'}
// Free development test only. Base rarity rates remain fixed; unimplemented tiers merge downward.
const RECRUIT_RATES=Object.freeze([{key:'N',rate:60},{key:'R',rate:20},{key:'SR',rate:15},{key:'SSR',rate:4},{key:'MY',rate:1}].map(Object.freeze));
function effectiveRecruitRates(catalog=CHARACTER_CATALOG){
 const rows=RECRUIT_RATES.map(({key,rate})=>({key,baseRate:rate,rate:0,count:catalog.filter(c=>c.rarity===key).length,mergedInto:null}));
 // The lowest tier must contain a character so every draw can resolve downward.
 if(!rows[0].count)throw Error('一般階級尚無角色，無法建立向下合併卡池');
 for(let i=0;i<rows.length;i++){
  let j=i;while(j>0&&!rows[j].count)j--;
  rows[j].rate+=rows[i].baseRate;
  if(j!==i)rows[i].mergedInto=rows[j].key;
 }
 return rows;
}
function recruitRarity(value,rates=effectiveRecruitRates()){
 const roll=Math.max(0,Math.min(99.99999999999999,value*100));let threshold=0;
 for(const row of rates){threshold+=row.rate;if(row.rate>0&&roll<threshold)return row.key}
 return [...rates].reverse().find(row=>row.rate>0).key;
}
function applyRecruitTest(p,owned,random=Math.random,catalog=CHARACTER_CATALOG){
 const rates=effectiveRecruitRates(catalog),rarity=recruitRarity(random(),rates),pool=catalog.filter(c=>c.rarity===rarity);
 if(!pool.length)throw Error('卡池配置錯誤');
 const id=pool[Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length)))].id,duplicate=owned.includes(id);
 if(duplicate){
  const state=additionalState(p,id);
  if(state.copies>=Number.MAX_SAFE_INTEGER)throw Error('附加素材數量已達上限');
  state.copies++;p.additional??={};p.additional[id]=state;
 }
 return {rarity,id,duplicate,owned:duplicate?[...owned]:[...owned,id]};
}
const RECRUIT_GOLD_COST=100; // 暫定測試價格，與特質商店共用遊戲金幣。
function recruitPayment(traits,count){
 if(count!==1&&count!==10)throw Error('僅支援單抽或十連抽');
 const tickets=Math.min(count,recruitTickets(traits)),cost=(count-tickets)*RECRUIT_GOLD_COST,gold=traitShopGold(traits);
 return {tickets,cost,ready:gold>=cost};
}
function recruitPaymentLabel(q){return [q.tickets?q.tickets.toLocaleString('zh-TW')+' 張券':'',q.cost?q.cost.toLocaleString('zh-TW')+' 金幣':''].filter(Boolean).join(' + ')}
function applyRecruitGold(p,owned,traits,count,random=Math.random,catalog=CHARACTER_CATALOG){
 const {tickets,cost,ready}=recruitPayment(traits,count),gold=traitShopGold(traits);
 if(!ready)throw Error('抽卡券及金幣不足');
 const results=[];let nextOwned=[...owned];
 for(let i=0;i<count;i++){const reward=applyRecruitTest(p,nextOwned,random,catalog);nextOwned=reward.owned;results.push(reward)}
 traits.gold=gold-cost;traits.recruitTickets=recruitTickets(traits)-tickets;
 return {results,owned:nextOwned,cost,tickets,gold:traits.gold};
}
function claimRecruitGold(user,count,expected=null){
 if(count!==1&&count!==10)throw Error('僅支援單抽或十連抽');
 // 必須讀永久存檔，不從特質試玩預覽取金幣。
 const traits=readTraits(user);
 const quote=recruitPayment(traits,count);if(!quote.ready)throw Error('抽卡券及金幣不足');
 if(expected&&(expected.tickets!==quote.tickets||expected.cost!==quote.cost))throw Error('資源已變更，請重新確認費用');
 const owned=ownedCharacters(user),p=loadProgress(user),result=applyRecruitGold(p,owned,traits,count);
 const entries=[[COLLECTION_PREFIX+user.id,JSON.stringify(result.owned)],[PROGRESS_PREFIX+user.id,JSON.stringify(p)],[TRAIT_STORE+user.id,JSON.stringify(traits)]];
 commitResourceEntries(entries);
 traitPreviews.delete(user.id);
 return result;
}

const SHOP_PRICES=Object.freeze({N:10,R:20,SR:40,SSR:100,MY:300});
const SHOP_BUY_MULTIPLIER=2;
function shopQuote(c,mode){
 const sell=SHOP_PRICES[c?.rarity];
 if(!Number.isSafeInteger(sell)||sell<=0||!['sell','buy'].includes(mode))return null;
 return mode==='sell'?sell:sell*SHOP_BUY_MULTIPLIER;
}
function tradeCharacterCopies(p,owned,id,mode,qty,catalog=CHARACTER_CATALOG){
 const c=catalog.find(x=>x.id===id),price=shopQuote(c,mode);
 if(!c||!owned.includes(id)||price===null)return {ok:false,error:'只能交易已持有角色的重複卡'};
 if(!Number.isSafeInteger(qty)||qty<1)return {ok:false,error:'數量不合法'};
 const balance=shopBalance(p),state=additionalState(p,id),amount=qty*price;
 if(!Number.isSafeInteger(amount))return {ok:false,error:'交易數量過大'};
 if(mode==='sell'&&state.copies<qty)return {ok:false,error:'未使用的重複角色不足'};
 if(mode==='buy'&&balance<amount)return {ok:false,error:'碎片不足'};
 const nextBalance=balance+(mode==='sell'?amount:-amount),nextCopies=state.copies+(mode==='sell'?-qty:qty);
 if(!Number.isSafeInteger(nextBalance)||nextBalance<0||!Number.isSafeInteger(nextCopies)||nextCopies<0)return {ok:false,error:'數量已達上限'};
 p.characterShards=nextBalance;p.additional??={};p.additional[id]={...state,copies:nextCopies};
 return {ok:true,id,mode,qty,amount,balance:nextBalance,copies:nextCopies};
}
function commitShopTrade(user,id,mode,qty){
 const p=loadProgress(user),owned=ownedCharacters(user),result=tradeCharacterCopies(p,owned,id,mode,qty);
 if(result.ok)localStorage.setItem(PROGRESS_PREFIX+user.id,JSON.stringify(p));
 return result;
}



const TRAIT_SHOP_START_GOLD=1000;
const TRAIT_SHOP_PRICE=100;
function tradeTraitCopies(data,id,qty,defs=TRAIT_DEFS){
 if(!Object.hasOwn(defs,id)||!data.inventory?.[id])return {ok:false,error:'此特質尚未開放'};
 if(!Number.isSafeInteger(qty)||qty<1)return {ok:false,error:'數量不合法'};
 const entry=data.inventory[id],gold=traitShopGold(data),cost=qty*TRAIT_SHOP_PRICE;
 if(!Number.isSafeInteger(entry.copies)||entry.copies<0||entry.copies>10)return {ok:false,error:'特質資料格式錯誤'};
 if(qty>10-entry.copies)return {ok:false,error:'每種特質最多持有 10 顆'};
 if(!Number.isSafeInteger(cost)||cost>gold)return {ok:false,error:'金幣不足'};
 data.gold=gold-cost;entry.copies+=qty;
 return {ok:true,id,qty,cost,gold:data.gold,copies:entry.copies};
}
function commitTraitShopTrade(user,id,qty){
 // Read permanent inventory, never the temporary trait preview.
 const data=readTraits(user),result=tradeTraitCopies(data,id,qty);
 if(result.ok){localStorage.setItem(TRAIT_STORE+user.id,JSON.stringify(data));traitPreviews.delete(user.id);refreshHeaderGold(user)}
 return result;
}
// 共用資源同步寫入：先計算全部數值，遇一般寫入錯誤回復已成功寫入的欄位。
const GOLD_SHOP_ITEMS=Object.freeze({
 recruit_ticket:Object.freeze({name:'抽卡券',unit:'張',price:RECRUIT_GOLD_COST,icon:'券',description:'每張可支付一次角色招募，單抽及十連皆適用。'}),
 breakthrough_material:Object.freeze({name:'突破材料',unit:'份',price:50,icon:'材',description:'帳號共用材料，用於角色突破。'})
});
function goldShopStock(p,t,id){
 if(id==='recruit_ticket')return recruitTickets(t);
 if(id==='breakthrough_material'){if(!Number.isSafeInteger(p.materials)||p.materials<0)throw Error('突破材料資料格式錯誤');return p.materials}
 throw Error('未知商品');
}
function goldShopMax(p,t,id){
 if(!Object.hasOwn(GOLD_SHOP_ITEMS,id))return 0;
 return Math.min(Math.floor(traitShopGold(t)/GOLD_SHOP_ITEMS[id].price),Number.MAX_SAFE_INTEGER-goldShopStock(p,t,id));
}
function applyGoldShopTrade(p,t,id,qty){
 if(!Object.hasOwn(GOLD_SHOP_ITEMS,id))return {ok:false,error:'未知商品'};
 if(!Number.isSafeInteger(qty)||qty<1)return {ok:false,error:'數量不合法'};
 const def=GOLD_SHOP_ITEMS[id],stock=goldShopStock(p,t,id),gold=traitShopGold(t),cost=qty*def.price;
 if(!Number.isSafeInteger(cost)||cost>gold)return {ok:false,error:'金幣不足'};
 if(qty>Number.MAX_SAFE_INTEGER-stock)return {ok:false,error:'庫存已達上限'};
 if(id==='recruit_ticket')t.recruitTickets=stock+qty;else p.materials=stock+qty;
 t.gold=gold-cost;
 return {ok:true,id,qty,cost,gold:t.gold,stock:stock+qty};
}
function commitGoldShopTrade(user,id,qty){
 const p=loadProgress(user),t=readTraits(user),r=applyGoldShopTrade(p,t,id,qty);
 if(r.ok){
  const entries=[[TRAIT_STORE+user.id,JSON.stringify(t)]];
  if(id==='breakthrough_material')entries.unshift([PROGRESS_PREFIX+user.id,JSON.stringify(p)]);
  commitResourceEntries(entries);traitPreviews.delete(user.id);refreshHeaderGold(user);
 }
 return r;
}
// 倉庫是唯讀的帳號資源視圖；不另存數量，也不讀取特質／角色試玩資料。
const WAREHOUSE_CATEGORIES=Object.freeze([['all','全部'],['currency','貨幣'],['recruit','招募道具'],['cultivation','培養材料'],['trait','特質'],['copies','角色副本']].map(Object.freeze));
const WAREHOUSE_RESOURCE_DEFS=Object.freeze([
 {id:'gold',category:'currency',name:'金幣',unit:'枚',icon:'金',color:'#f0cb78',read:(p,t)=>traitShopGold(t),description:'帳號共用的遊戲內貨幣。',source:'初始測試金幣、已設定金幣獎勵的本機關卡；正式任務待開放。',usage:'金幣商店、特質商店及角色招募。'},
 {id:'character_shards',category:'currency',name:'角色碎片',unit:'枚',icon:'碎',color:'#a7b7f4',read:p=>shopBalance(p),description:'出售尚未使用的重複角色卡所取得的共用貨幣。',source:'角色碎片商店出售副本、已設定碎片獎勵的本機關卡。',usage:'兌換已持有角色的副本。'},
 {id:'recruit_ticket',category:'recruit',name:GOLD_SHOP_ITEMS.recruit_ticket.name,unit:'張',icon:'券',color:'#e8c879',read:(p,t)=>recruitTickets(t),description:GOLD_SHOP_ITEMS.recruit_ticket.description,source:'金幣商店、已設定抽卡券獎勵的本機關卡。',usage:'角色招募優先消耗抽卡券。'},
 {id:'breakthrough_material',category:'cultivation',name:GOLD_SHOP_ITEMS.breakthrough_material.name,unit:'份',icon:'材',color:'#a0e2d2',read:(p,t)=>goldShopStock(p,t,'breakthrough_material'),description:GOLD_SHOP_ITEMS.breakthrough_material.description,source:'初始測試材料、金幣商店、已設定材料獎勵的本機關卡。',usage:'正式角色的四階突破。'},
 {id:'trait_material',category:'cultivation',name:'特質養成材料',unit:'份',icon:'質',color:'#bc9ee5',read:(p,t)=>t.materials,description:'預留的共用特質強化材料。',source:'已設定特質養成材料獎勵的本機關卡。',usage:'特質等級強化規則尚未開放。'}
].map(Object.freeze));
function warehouseItems(p,t,catalog=CHARACTER_CATALOG,defs=TRAIT_DEFS,types=TRAIT_TYPES){
 const entries=WAREHOUSE_RESOURCE_DEFS.map(({read,...def})=>({...def,quantity:read(p,t)}));
 for(const [id,def] of Object.entries(defs)){
  const item=t.inventory[id];if(!item||item.copies<=0)continue;
  const type=types.find(row=>row[0]===def.type);
  entries.push({id:'trait:'+id,traitId:id,category:'trait',name:def.name,unit:'顆',quantity:item.copies,level:item.level,color:type?.[2]||'#83dfcc',icon:'質',description:def.effect,source:'特質商店；其他正式取得方式待開放。',usage:'角色特質裝配；同一特質可供多名角色使用。顯示永久持有總數，包含已裝配。'});
 }
 for(const c of catalog){
  const {copies}=additionalState(p,c.id);if(copies<=0)continue;
  entries.push({id:'copy:'+c.id,category:'copies',name:c.name+'・副本',unit:'張',quantity:copies,color:CARD_RARITY_STYLES[c.rarity]?.bright||'#83dfcc',icon:'卡',portrait:c.portrait,description:'尚未用於附加階級的重複角色卡。',source:'取得重複角色、角色碎片商店兌換。',usage:'角色附加或出售換取角色碎片。已消耗的副本不計入。'});
 }
 return entries;
}
function warehouseView(items,category,selected){
 const key=WAREHOUSE_CATEGORIES.some(([id])=>id===category)?category:'all';
 const visible=key==='all'?items:items.filter(item=>item.category===key);
 return {category:key,visible,selected:visible.find(item=>item.id===selected)||visible[0]||null};
}

let warehouseSelection={userId:null,category:'all',itemId:null};
function showCollection(user){const grid=$('collectionGrid');grid.replaceChildren();$('collectionEmpty').hidden=true;let owned;try{owned=ownedCharacters(user)}catch{$('collectionCount').textContent='讀取失敗';$('collectionEmpty').textContent='無法讀取角色收藏，請確認本機儲存功能。';$('collectionEmpty').hidden=false;return}$('collectionCount').textContent='持有 '+owned.length+' / '+CHARACTER_CATALOG.length;$('collectionEmpty').textContent='尚未持有角色。';$('collectionEmpty').hidden=owned.length>0;for(const c of [...CHARACTER_CATALOG.filter(c=>owned.includes(c.id)&&!(kyleCultivationPreview&&c.id==='kyle')),...(kyleCultivationPreview?[KYLE_PREVIEW_CHARACTER]:[])]){const card=document.createElement('div');card.className='characterCard'+(CARD_RARITY_FRAMES[c.rarity]?' hasFrame rarity'+c.rarity:'');card.style.setProperty('--rarity-glow',rarityStyle(c).edge+'66');card.setAttribute('role','button');card.tabIndex=0;card.setAttribute('aria-label','培養 '+c.name);card.onclick=()=>go('training/'+c.id+'/level');card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click()}};card.style.setProperty('--character-color',c.color);let progressLabel;try{const cp=characterProgress(c.id==='kyle'&&kyleCultivationPreview?CultivationStats.loadKylePreviewProgress(user):loadProgress(user),c.id);progressLabel='Lv. '+cp.level+' · 第 '+cp.tier+' 階'}catch{progressLabel='培養資料讀取失敗'}const rarityArt=createRarityArt(c,progressLabel);if(rarityArt){card.append(rarityArt);grid.append(card);continue}const art=document.createElement('div');art.className='characterArt';const img=document.createElement('img');img.src=c.fullPortrait||c.portrait;img.alt=c.name;if(c.fullPortrait)img.style.objectFit='contain';art.append(img);const info=document.createElement('div');info.className='characterInfo';const id=document.createElement('small');id.textContent=CARD_RARITY_FRAMES[c.rarity]?CARD_RARITY_FRAMES[c.rarity].label+' · '+c.role:c.id.toUpperCase();const name=document.createElement('h3');name.textContent=c.name;info.append(id,name);info.append(createCardMetadataSvg(c,progressLabel));card.append(art,info);grid.append(card)}}

const {CHARACTER_BASE_STATS,TIER_CAPS,TIER_COSTS,TIER_MULTIPLIERS,TIER_GROWTH,STARTER_MATERIALS,PROGRESS_PREFIX,tierAtLevel,numericStats,loadProgress,characterProgress}=globalThis.CultivationStats;
const STAT_AXES=[
 {key:'hp',label:'體力',unit:'',color:'#f09499',icon:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z'},
 {key:'attack',label:'攻擊力',unit:'',color:'#efbc72',icon:'M14.5 17.5 3 6V3h3l11.5 11.5 M13 19l6-6 M16 16l5 5 M19 21l2-2'},
 {key:'attackSpeed',label:'攻擊速度',unit:' 次/秒',color:'#e9d47e',icon:'M13 2 3 14h8l-1 8 11-12h-8l1-8Z'},
 {key:'moveSpeed',label:'移動速度',unit:' px/s',color:'#83dfcc',icon:'M14 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M12 9l-3 5 4 3-2 5 M12 9l4 4 4-1 M9 14l-5 5 M12 9 7 9 4 12'},
 {key:'dodgeSpeed',label:'閃避速度',unit:' px/s',color:'#90b9ff',icon:'M3 8h12a3 3 0 1 0-3-3 M2 12h18a3 3 0 1 1-3 3 M5 16h6a3 3 0 1 1-3 3'}
];
function codexStats(id,c){const user=currentUser(),preview=id==='kyle'&&kyleCultivationPreview,b=numericStats(id,c,preview?{}:globalThis.BDEnemyCodex.bonus(user));if(!preview&&user){try{const p=loadProgress(user),state=additionalState(p,id),a=attachmentTotals(p,ownedCharacters(user),id,state);b.hp+=a.hp;b.attack+=a.attack}catch{}}return b}
function characterStats(id,c){const b=codexStats(id,c);return STAT_AXES.map(a=>[a.label,(a.key==='attackSpeed'?(id==='kyle'?b[a.key].toFixed(2):'約 '+Math.round(b[a.key])):String(b[a.key]))+a.unit])}
function radarValues(id,c){const b=codexStats(id,c);return STAT_AXES.map(a=>Math.max(0,Math.min(1,b[a.key]/(Math.max(...Object.keys(CHARACTER_BASE_STATS).map(key=>codexStats(key,c)[a.key]))||1))))}
function svgNode(tag,attrs={}){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));return el}
function statIcon(axis){const icon=svgNode('svg',{viewBox:'0 0 24 24',width:24,height:24,fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});icon.append(svgNode('path',{d:axis.icon}));const box=document.createElement('span');box.className='statIcon';box.style.color=axis.color;box.append(icon);return box}
function renderCharacterStats(id,c){
 const block=document.createElement('div');block.className='characterStats';const heading=document.createElement('h4');heading.textContent='角色能力值';block.append(heading);
 const list=document.createElement('dl');const values=characterStats(id,c);
 STAT_AXES.forEach((axis,i)=>{const row=document.createElement('div');row.className='statRow';const name=document.createElement('dt');name.append(statIcon(axis),document.createTextNode(axis.label));const number=document.createElement('dd');number.textContent=values[i][1];row.append(name,number);list.append(row)});block.append(list);return block;
}
function renderRadar(id,c){
 const block=document.createElement('div');block.className='abilityRadar';const title=document.createElement('h4');title.textContent='能力五維圖';block.append(title);
 const values=radarValues(id,c),svg=svgNode('svg',{viewBox:'0 0 360 224',role:'img','aria-label':'五維能力圖：'+STAT_AXES.map((a,i)=>a.label+' '+Math.round(values[i]*100)+'%').join('、')});
 const cx=180,cy=113,r=80,point=(i,k=1)=>{const a=-Math.PI/2+i*2*Math.PI/5;return [cx+Math.cos(a)*r*k,cy+Math.sin(a)*r*k]},polygon=arr=>arr.map((v,i)=>point(i,v).map(n=>n.toFixed(2)).join(',')).join(' ');
 for(const k of [.25,.5,.75,1])svg.append(svgNode('polygon',{points:polygon(Array(5).fill(k)),fill:k===1?'#192e3a':'none',stroke:'#456071','stroke-width':1, ...(k===1?{'fill-opacity':.7}:{})}));
 // Draw the inner rings after the backdrop so they remain visible.
 for(const k of [.25,.5,.75])svg.append(svgNode('polygon',{points:polygon(Array(5).fill(k)),fill:'none',stroke:'#456071','stroke-width':1}));
 STAT_AXES.forEach((axis,i)=>{const [x,y]=point(i);svg.append(svgNode('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'#506a7b','stroke-width':1}));const [lx,ly]=point(i,1.27),label=svgNode('text',{x:lx,y:ly+4,'text-anchor':i===0?'middle':i<=2?'start':'end',fill:axis.color,'font-size':14,'font-weight':600});label.textContent=axis.label;svg.append(label)});
 svg.append(svgNode('polygon',{points:polygon(values),fill:'#83dfcc','fill-opacity':.28,stroke:'#83dfcc','stroke-width':2.3,'stroke-linejoin':'round'}));
 values.forEach((v,i)=>{const [x,y]=point(i,v);svg.append(svgNode('circle',{cx:x,cy:y,r:3.2,fill:STAT_AXES[i].color,stroke:'#132330','stroke-width':1}))});
 block.append(svg);const note=document.createElement('p');note.className='radarNote';note.textContent='各軸以同等級角色的最高能力值為 100%。';block.append(note);return block;
}
// Local test account only; explicit reset, never automatically on navigation.
function isAdmTestAccount(user){return !!user&&typeof user.name==='string'&&normalizeName(user.name)==='adm'}
function resetAdmCultivation(user){
 if(!isAdmTestAccount(user)||typeof user.id!=='string'||!user.id)throw Error('僅限 ADM 測試帳號');
 const key=PROGRESS_PREFIX+user.id;
 const previous=loadProgress(user);
 const fresh={schema:2,materials:STARTER_MATERIALS,characters:{},...(previous.additional?{additional:previous.additional}:{}),characterShards:shopBalance(previous),...(previous.admWukongGrantV1===true?{admWukongGrantV1:true}:{}),...(Array.isArray(previous.recruitTestV1)?{recruitTestV1:previous.recruitTestV1}:{})};
 localStorage.setItem(key,JSON.stringify(fresh));
 const saved=loadProgress(user);
 if(saved.schema!==2||saved.materials!==STARTER_MATERIALS||Object.keys(saved.characters).length!==0)throw Error('重置後資料驗證失敗');
 return saved;
}
function applyCultivation(p,id,action){
 const c=characterProgress(p,id),cap=TIER_CAPS[c.tier];
 if(action==='level'||action==='level10'){
  if(c.level>=cap)return {ok:false,message:c.tier===4?'已達最高等級':'請先突破'};
  c.level=Math.min(cap,c.level+(action==='level10'?10:1));
 }else if(action==='breakthrough'){
  if(c.tier>=4)return {ok:false,message:'已達最高階級'};
  if(c.level!==cap)return {ok:false,message:'須先達到本階等級上限'};
  const cost=TIER_COSTS[c.tier];
  if(p.materials<cost)return {ok:false,message:'突破材料不足'};
  p.materials-=cost;c.tier++;c.level++;
 }else return {ok:false,message:'未知操作'};
 p.characters[id]=c;p.schema=2;return {ok:true,message:action==='breakthrough'?'突破成功，已升至 Lv.'+c.level+'，並解鎖下一階等級上限':c.level===120?'滿級！體力及攻擊力額外 +120':'升級成功'};
}
function saveCultivation(user,id,action){
 if(!selectedCharacter(user,id))return {ok:false,message:'未持有此角色'};
 if(id==='kyle'&&kyleCultivationPreview&&canPreviewKyle(user)){const p=CultivationStats.loadKylePreviewProgress(user),result=applyCultivation(p,id,action);if(result.ok)CultivationStats.saveKylePreviewProgress(user,p);return result;}
 const p=loadProgress(user),result=applyCultivation(p,id,action);
 if(result.ok)localStorage.setItem(PROGRESS_PREFIX+user.id,JSON.stringify(p));
 return result;
}

const CULTIVATION_TABS=[{id:'level',name:'等級',code:'LEVEL',detail:'角色等級與經驗值介面。'},{id:'breakthrough',name:'突破',code:'BREAKTHROUGH',detail:'角色突破階段介面。'},{id:'skill',name:'技能',code:'SKILL',detail:'角色技能查看與培養介面。'},{id:'trait',name:'特質',code:'TRAIT',detail:'角色特質介面。'},{id:'additional',name:'附加',code:'ADDITIONAL',detail:'角色附加功能介面。'}];
function selectedCharacter(user,id){if(!user||!id)return null;if(id==='kyle'&&kyleCultivationPreview&&canPreviewKyle(user))return KYLE_PREVIEW_CHARACTER;try{return ownedCharacters(user).includes(id)?CHARACTER_CATALOG.find(c=>c.id===id)||null:null}catch{return null}}


let cultivationFitFrame=0;
function chooseCultivationScale(fits){if(fits(1))return 1;let lo=0,hi=1;for(let i=0;i<10;i++){const m=(lo+hi)/2;if(fits(m))lo=m;else hi=m}return lo||1/1024}
function fitCultivation(){
 const frame=$('cultivationFitViewport'),inner=$('cultivationFitInner'),w=frame.clientWidth,h=frame.clientHeight;
 if(!document.body.classList.contains('cultivationOpen')||w<2||h<2)return;
 const skillMode=$('cultivationPanel').classList.contains('skillPanel');
 frame.classList.toggle('skillScrollMode',skillMode);
 inner.style.transform='none';inner.style.minHeight='0';inner.style.height='auto';
 if(skillMode){
  // Keep the skill grid at its natural size; descriptions never change its scale.
  inner.style.width='100%';inner.style.height=h+'px';
  // In very short viewports, preserve a usable description area rather than shrinking icons.
  const required=inner.scrollHeight;if(required>h)inner.style.height=required+'px';
  frame.dataset.fitScale='1.000';return;
 }
 frame.scrollTop=0;
 const fits=scale=>{inner.style.width=(w/scale)+'px';return inner.scrollHeight*scale<=h-1&&inner.scrollWidth*scale<=w+0.5};
 const scale=chooseCultivationScale(fits);
 inner.style.width=(w/scale)+'px';inner.style.minHeight=((h-1)/scale)+'px';inner.style.transform='scale('+scale+')';
 frame.dataset.fitScale=scale.toFixed(3);
}
function queueCultivationFit(){if(cultivationFitFrame)return;cultivationFitFrame=requestAnimationFrame(()=>{cultivationFitFrame=0;fitCultivation()})}
if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(queueCultivationFit);observer.observe($('cultivationFitViewport'))}
window.addEventListener('resize',queueCultivationFit);window.visualViewport?.addEventListener('resize',queueCultivationFit);document.fonts?.ready.then(queueCultivationFit);

function nextBreakthrough(c,materials){
 if(c.tier>=4)return null;
 const requiredLevel=TIER_CAPS[c.tier],cost=TIER_COSTS[c.tier],levelReady=c.level===requiredLevel,materialReady=materials>=cost;
 return {tier:c.tier+1,cap:TIER_CAPS[c.tier+1],requiredLevel,cost,multiplier:TIER_MULTIPLIERS[c.tier+1],growth:TIER_GROWTH[c.tier+1],levelReady,materialReady,ready:levelReady&&materialReady};
}

// Skill layout only. No skill levels, unlock gates or costs are committed yet.
const SKILL_ICONS={
 kyleSwitch:'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z M12 9l3 3-3 3-3-3Z',
 wukongSwing:'M4 20 20 4 M3 17l4 4 M17 3l4 4 M3 12a9 9 0 0 1 9-9 M12 21a9 9 0 0 0 9-9',
 wukongThrow:'M7 9h13v4H7Z M10 9v4 M17 9v4 M2 8h3 M1 11h3 M3 15h8 M19 5l4 6-4 6',
 wukongSea:'M10 2h4v14h-4Z M10 5h4 M10 13h4 M12 16v4 M3 3v9l-2-2 M21 3v9l2-2 M2 21l6-3 4 3 4-3 6 3',
 wukongBind:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z M9 8v8 M15 8v8 M12 2v2 M2 12h2 M20 12h2 M12 20v2',
 wukongClone:'M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M6 21v-3a6 6 0 0 1 12 0v3 M4 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z M1 19v-2a4 4 0 0 1 4-4 M20 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z M23 19v-2a4 4 0 0 0-4-4',
 wukongGiant:'M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M9 22v-7l-4 3-2-3 6-4h6l6 4-2 3-4-3v7 M12 18v4 M3 9V2 M1 4l2-2 2 2 M21 9V2 M19 4l2-2 2 2',
 kyleNormal:'M3 21l6-6 M5 12l7 7 M8 15l-1-4L18 2l4 0-1 5-10 10-3-2Z M12 11l7-7',
 kyleDraw:'M2 21l5-5 M3 13l6 6 M6 16l-1-4L12 5l3-1-1 4-6 8 M16 3c7 4 8 12-5 18 M19 6c2 4 1 8-4 11',
 kyleSix:'M2 21l4-4 M3 14l5 5 M6 16L13 9 M6 2q9 4 0 13 M10 2q9 4 0 14 M14 2q9 4 0 15 M18 3q7 4 0 15 M5 5q4 2-1 7 M21 7q4 5-2 12',
 kyleP1:'M3 21l5-5 M5 12l7 7 M8 15l-1-4L18 2l4 0-1 5-10 10-3-2Z M3 3h6v6H3Z M10 3h5v5',
 kyleP2:'M2 20l5-5 M3 12l6 6 M7 15l8-10 M15 2c8 4 8 14-4 19 M18 5c5 4 3 10-3 14',
 kyleP3:'M12 2v4 M12 18v4 M2 12h4 M18 12h4 M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14 M11 6l-2 6 5-1-2 7',
 kyleP4:'M3 12a9 9 0 1 0 3-7 M3 3v5h5 M9 19l2-6 M8 12l6 2 M11 13l1-4 6-5-1 7-4 3',
 kyleTriple:'M2 21l4-4 M3 14l5 5 M6 16L13 9 M8 2c8 3 8 9-1 14 M14 2c8 5 7 12-3 17 M20 4c5 7 1 14-6 18',
 immortal:'M12 2v4 M12 18v4 M2 12h4 M18 12h4 M5 5l3 3 M16 16l3 3 M19 5l-3 3 M8 16l-3 3 M12 7l5 5-5 5-5-5Z',
 diamond:'M12 2 21 6v7c0 4-4 7-9 9-5-2-9-5-9-9V6Z M12 6l5 6-5 6-5-6Z',
 eye:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M12 2v2 M4 4l2 2 M20 4l-2 2',
 cloud:'M6 17h13a3 3 0 0 0 0-6h-1a5 5 0 0 0-9-3 4 4 0 0 0-5 4 3 3 0 0 0 2 5Z M2 20h12 M2 7h4',
 normal:'M5 19 19 5 M5 5l14 14 M4 13l7 7 M13 4l7 7',
 active:'M4 18 20 6 M10 6h10v10 M4 10h4 M8 3v4',
 special:'M12 2 22 12 12 22 2 12Z M12 7v10 M7 12h10',
 passive:'M12 3 5 7v6c0 4 3 7 7 9 4-2 7-5 7-9V7Z M9 12l2 2 4-5',
 staff:'M4 20 20 4 M3 17l4 4 M17 3l4 4 M6 14c-4-4 2-10 8-8 M10 18c6 2 12-4 8-8'
};
const SKILL_KIND_LABEL={normal:'普通攻擊',active:'主動技能',special:'特殊技',ultimate:'限定技',passive:'被動技能'};
function getSkillSlots(id){return BDCharacters.skillSlots(id)}
function skillUnlocked(slot,tier){return tier>=slot.requiredTier}
const selectedSkillByCharacter=new Map();
function skillElement(tag,className='',text=''){const node=document.createElement(tag);if(className)node.className=className;if(text)node.textContent=text;return node}
function skillIcon(slot){
 const icon=svgNode('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});
 icon.append(svgNode('path',{d:SKILL_ICONS[slot.icon]||SKILL_ICONS.active}));return icon;
}
function renderSkillPanel(character,panel,progress,allProgress){
 const slots=getSkillSlots(character.id),isSpecial=character.id==='sun_wukong_great_sage';
 const rank=additionalState(allProgress,character.id).rank;
 if(character.id==='kyle'){const k=slots.find(x=>x.key==='K'),l=slots.find(x=>x.key==='L'),tier=progress.tier;if(tier>=1){k.description+='可儲存兩次，依序恢復使用次數。';k.params.push(['儲存次數','2 次（每3秒恢復1次）'])}if(tier>=2){l.name='六重拔刀術';l.icon='kyleSix';l.description='連續施放六次拔刀術，每段為普通拔刀術的兩倍傷害，施放期間不可移動、閃避。';l.params=[['使用限制','單場一次'],['傷害','每段攻擊力 × 200%，共六段（合計 1200%）'],['範圍','前方 3 × 2 格'],['施放時間','4.5 秒']]}if(tier>=3){for(const a of [k,l]){a.description+='每段有效命中可擊破一個一般弱點。';a.params.push(['弱點擊破','每段每個目標 1 個'])}}if(tier>=4){l.description+='不受使用次數限制。';l.params[0]=['冷卻','18 秒（成功施放起算）']}if(rank>=1){for(const a of [k,l]){a.description=a.description.replace('前方兩格深','前方三格深');const range=a.params.find(x=>x[0]==='範圍');if(range)range[1]='前方 3 × 3 格'}}if(rank>=2)for(const a of [k,l])a.params.push(['子彈時間','戰場12%／自身正常']);if(rank>=3)l.params.push(['首次施放','每次上場後首次無CD'])}
 if(isSpecial){const byKey=Object.fromEntries(slots.map(v=>[v.key,v]));const set=(key,label,value)=>{const pair=byKey[key].params.find(p=>p[0]===label);if(pair)pair[1]=value};if(rank>=1)set('K','冷卻','3 秒');if(rank>=2)set('U','冷卻','9 秒');if(rank>=3){set('I','持續時間','15 秒');byKey.I.description=byKey.I.description.replace('3 秒','15 秒')}if(rank>=4){set('O','分身數量','固定可移動格數 −2（受空格限制）');set('O','存在時間','30 秒');set('O','冷卻','40 秒');byKey.O.description='在可移動空格召喚最多可移動格數減 2 個分身，原地延遲 0.5 秒模仿攻擊與技能，持續 30 秒。'}if(rank>=5){byKey.L.description=byKey.L.description.replace('結束後，本場戰鬥無法再次上場，也無法釋放任何技能。',WUKONG_ADDITIONAL_EFFECTS[4][1]);set('L','結束代價','有護盾時可換取一次重新部署，否則永久退場');byKey.L.params.push(['場下回血','每名隊友擊殺 +最大生命值 0.1%'])}}
 if(!kyleCultivationPreview){const state=additionalState(allProgress,character.id),owned=ownedCharacters(currentUser());for(const {key} of ADD_SLOTS){const v=state.slots[key];if(!v||!attachmentEligible(allProgress,owned,character.id,v.id,state,key))continue;const chosen=BDAttachmentSkills.resolve(v,allProgress);if(!chosen)continue;const source=BDAttachmentSkills.describe(v,allProgress);if(!source)continue;const borrowed={...source,key,requiredTier:0,kind:source.kind==='passive'?'passive':source.kind==='ultimate'?'ultimate':'active',description:source.description+'（繼承此技能對應的來源附加強化；不繼承來源其他技能、被動或裝配。）',params:[...source.params.map(x=>[...x]),['來源角色',CHARACTER_CATALOG.find(c=>c.id===v.id)?.name||v.id]]};const idx=slots.findIndex(s=>s.key===key);if(idx>=0)slots[idx]=borrowed;else slots.push(borrowed)}}
 const summary=skillElement('div','skillSummary');
 summary.append(skillElement('span','skillCategory',slots.length+' 項技能'),skillElement('strong','skillCount','被動已解鎖 '+slots.filter(x=>/^P[1-4]$/.test(x.key)&&skillUnlocked(x,progress.tier)).length+' / 4'));
 panel.append(summary);
 const grid=skillElement('div','skillGrid'+(isSpecial?' skillGridSpecial':''));grid.setAttribute('aria-label','選擇技能');
 const scrollBody=skillElement('div','skillScrollBody');scrollBody.setAttribute('role','region');scrollBody.setAttribute('aria-label','技能說明');scrollBody.tabIndex=0;
 const detail=skillElement('div','skillDetail');detail.setAttribute('aria-live','polite');
 const buttons=new Map();
 function select(key){
  const slot=slots.find(x=>x.key===key)||slots[0],unlocked=skillUnlocked(slot,progress.tier);selectedSkillByCharacter.set(character.id,slot.key);
  for(const [k,button] of buttons)button.setAttribute('aria-pressed',String(k===slot.key));
  detail.replaceChildren();
  const top=skillElement('div','skillDetailHeader');const art=skillElement('div','skillDetailIcon '+slot.kind);art.append(skillIcon(slot));
  const title=skillElement('div','skillDetailTitle');title.append(skillElement('small','skillType',SKILL_KIND_LABEL[slot.kind]+(slot.kind==='passive'?' · '+slot.key+' · '+(slot.description?'被動效果':'規則待定'):' · '+slot.key)),skillElement('h4','',slot.name));top.append(art,title);detail.append(top);
  if(slot.kind==='passive'){
   const unlock=skillElement('div','skillUnlock '+(unlocked?'unlocked':'locked'),(unlocked?'已解鎖':'尚未解鎖')+' · 第 '+slot.requiredTier+' 階（Lv.'+(TIER_CAPS[slot.requiredTier-1]+1)+'）');
   detail.append(unlock);
  }
  detail.append(skillElement('p','skillDescription',slot.description||'技能名稱、效果及詳細規則尚未設定。'));
  if(slot.params.length){
   const values=skillElement('div','skillParameters');for(const [label,value] of slot.params){const row=skillElement('div','skillParam');row.append(skillElement('span','',label),skillElement('strong','',value));values.append(row)}detail.append(values);
   detail.append(skillElement('small','skillTestNote',isSpecial&&['J','K','U','I','O','L','P1','P2','P3','P4'].includes(slot.key)?'技能數值為固定滿值，無須額外培養。':character.id==='kyle'?'J／K／L 與四項被動已接入戰鬥；被動隨突破解鎖，技能無須額外升級。':'技能設定預覽，尚未連動戰鬥。'));
  }
  scrollBody.scrollTop=0;
  queueCultivationFit();
 }
 for(const slot of slots){
  const unlocked=skillUnlocked(slot,progress.tier);const b=skillElement('button','skillSlot '+slot.kind+(unlocked?'':' skillLocked'));b.type='button';b.setAttribute('data-skill',slot.key);b.setAttribute('aria-label',slot.name+' '+(slot.kind==='passive'?'被動':slot.key));b.title=slot.name;
  const key=skillElement('span','skillKey',slot.key);
  const icon=skillElement('span','skillSlotIcon');icon.append(skillIcon(slot));
  const name=skillElement('strong','skillSlotName',slot.name);
  b.append(key,icon,name);if(slot.kind==='passive'){const state=skillElement('span','skillSlotState',unlocked?'已解鎖':'🔒 '+slot.requiredTier+' 階');b.append(state);b.title=slot.name+'｜'+state.textContent}b.onclick=()=>select(slot.key);buttons.set(slot.key,b);grid.append(b);
 }
 scrollBody.append(detail);panel.append(grid,scrollBody);
 select(selectedSkillByCharacter.get(character.id)||slots[0].key);
}


const WUKONG_ADDITIONAL_EFFECTS=BDCharacters.additionalEffects('sun_wukong_great_sage');
const KYLE_ADDITIONAL_EFFECTS=BDCharacters.additionalEffects('kyle');
const ADD_SLOTS=[{key:'U',rank:1},{key:'I',rank:3},{key:'O',rank:5}];
const additionalPreview=new Map(),additionalPreviewMode=new Set(),additionalPages=new Map();
function additionalState(p,id){
 const raw=p.additional?.[id]||{},rank=Number.isInteger(raw.rank)?Math.max(0,Math.min(5,raw.rank)):0;
 const copies=Number.isSafeInteger(raw.copies)&&raw.copies>=0?raw.copies:0;
 const slots={};
 for(const {key} of ADD_SLOTS){const v=raw.slots?.[key];if(v&&typeof v.id==='string')slots[key]={id:v.id,skillKey:BDAttachmentSkills.selected(v),useSkill:BDAttachmentSkills.selected(v)==='K'}}
 return {rank,copies,slots};
}
function attachmentEligible(p,owned,host,id,state,key,squad=attachmentSquad(owned)){
 if(!owned.includes(id)||id===host||!Object.hasOwn(CHARACTER_BASE_STATS,id)||BDAttachmentSkills.sameSquad(squad,host,id))return false;
 const req=ADD_SLOTS.find(x=>x.key===key);if(!req||state.rank<req.rank)return false;
 const c=characterProgress(p,id);
 return c.level===120&&c.tier===4&&!Object.entries(state.slots).some(([k,v])=>k!==key&&v.id===id);
}
function attachmentTotals(p,owned,host,state){
 const base=numericStats(host,characterProgress(p,host));let hp=0,attack=0;
 for(const {key} of ADD_SLOTS){const v=state.slots[key];if(v&&attachmentEligible(p,owned,host,v.id,state,key)){const b=numericStats(v.id,characterProgress(p,v.id));hp+=b.hp;attack+=b.attack}}
 return {base,hp,attack,totalHP:base.hp+hp,totalAttack:base.attack+attack};
}
function applyAdditional(p,owned,id,action){
 if(!owned.includes(id))throw Error('未持有此角色');
 const state=additionalState(p,id);
 if(action.type==='unlock'){
  if(state.rank>=5||state.copies<1)throw Error('重複角色不足或已達附加上限');
  state.rank++;state.copies--;
 }else if(action.type==='equip'){
  const req=ADD_SLOTS.find(x=>x.key===action.key);if(!req||state.rank<req.rank)throw Error('附加槽未解鎖');
  if(!action.id)delete state.slots[action.key];
  else{if(BDAttachmentSkills.sameSquad(attachmentSquad(owned),id,action.id))throw Error('來源角色與宿主已在同一隊伍，請先調整編隊');if(!attachmentEligible(p,owned,id,action.id,state,action.key))throw Error('不符合附加資格');state.slots[action.key]={id:action.id,skillKey:null,useSkill:false}}
 }else if(action.type==='selectSkill'||action.type==='toggle'){
  const v=state.slots[action.key];if(!v||!attachmentEligible(p,owned,id,v.id,state,action.key))throw Error('未裝配合格角色');
  const key=action.type==='toggle'?(action.value===true?'K':null):action.skillKey||null;
  if(key!==null&&!BDAttachmentSkills.supported(v.id,key))throw Error('此技能尚未支援附加');
  v.skillKey=key;v.useSkill=key==='K';
 }else throw Error('未知操作');
 if(!p.additional)p.additional={};p.additional[id]=state;
 return state;
}
function renderAdditionalPanel(character,panel,user,progress){
 const id=character.id,owned=ownedCharacters(user),previewKey=user.id+':'+id,preview=additionalPreviewMode.has(previewKey);
 let p=progress;
 if(preview){
  if(!additionalPreview.has(previewKey)){
   const demo=JSON.parse(JSON.stringify(progress));
   demo.additional={[id]:{rank:5,copies:0,slots:{}}};
   for(const key of owned)if(key!==id)demo.characters[key]={level:120,tier:4};
   additionalPreview.set(previewKey,demo);
  }
  p=additionalPreview.get(previewKey);
 }
 const state=additionalState(p,id),total=attachmentTotals(p,owned,id,state),isSpecial=id==='sun_wukong_great_sage';
 const redraw=()=>renderCultivationPanel(character,{id:'additional'});
 const act=action=>{
  try{
   if(preview)applyAdditional(p,owned,id,action);
   else{
    const now=currentUser();if(!now||now.id!==user.id||route().character?.id!==id)throw Error('登入或角色已變更');
    const latest=loadProgress(now);applyAdditional(latest,ownedCharacters(now),id,action);
    localStorage.setItem(PROGRESS_PREFIX+now.id,JSON.stringify(latest));
   }
   redraw();
  }catch(e){$('cultivationMessage').textContent=e.message}
 };
 const E=skillElement,subpage=additionalPages.get(previewKey)||'ranks';
 const nav=E('div','addPageNav');nav.setAttribute('role','group');nav.setAttribute('aria-label','附加頁面');
 for(const [key,label] of [['ranks','01　附加階級'],['slots','02　U／I／O 技能裝配']]){const b=E('button','',label);b.type='button';b.setAttribute('aria-pressed',String(subpage===key));b.onclick=()=>{additionalPages.set(previewKey,key);redraw()};nav.append(b)}panel.append(nav);
 const header=E('div','addHeader');header.append(E('strong','','附加 '+state.rank+' / 5'));
 const toggle=E('button','addPreviewButton',preview?'返回實際資料':'介面預覽');toggle.type='button';toggle.onclick=()=>{if(preview)additionalPreviewMode.delete(previewKey);else additionalPreviewMode.add(previewKey);redraw()};header.append(toggle);panel.append(header);
 panel.append(E('p','addNotice',preview?'預覽模式：可模擬附加階級及滿級素材角色，不會保存或影響正式進度；可進入測試戰鬥。':'透過重複角色解鎖附加。技能裝配與能力值加成獨立。'));
 if(subpage==='ranks'){
 if(preview){const row=E('div','addPreviewRanks');for(let rank=0;rank<=5;rank++){const b=E('button','',String(rank));b.type='button';b.setAttribute('aria-pressed',String(state.rank===rank));b.onclick=()=>{const v=additionalState(p,id);v.rank=rank;for(const {key,rank:r} of ADD_SLOTS)if(rank<r)delete v.slots[key];p.additional[id]=v;redraw()};row.append(b)}panel.append(row)}
 const steps=E('div','addRankList');
 for(let rank=1;rank<=5;rank++){
  const slot=ADD_SLOTS.find(x=>x.rank===rank),done=rank<=state.rank,row=E('div','addRankCard'+(done?' done':'')+(rank===state.rank+1?' next':'')),number=E('div','addRankNumber',String(rank).padStart(2,'0')),info=E('div','addRankInfo'),title=E('div','addRankTitle');
  title.append(E('strong','','附加 '+rank),E('span','addRankStatus',done?'已解鎖':rank===state.rank+1?'下一階':'未解鎖'));
  info.append(title,E('p','',isSpecial?WUKONG_ADDITIONAL_EFFECTS[rank-1].join('：'):id==='kyle'?KYLE_ADDITIONAL_EFFECTS[rank-1].join('：'):'專屬特殊能力 '+rank+'：效果待設定'));
  if(slot)info.append(E('span','addRankSlot','解鎖 '+slot.key+' 技能附加位'));
  else info.append(E('span','addMuted','專屬特殊能力解鎖'));
  row.append(number,info);steps.append(row);
 }panel.append(steps);
 const unlock=E('div','addUnlock');unlock.append(E('span','','重複角色：'+state.copies+' 個'));
 const next=E('button','primary',state.rank===5?'已達上限':'解鎖附加 '+(state.rank+1));next.type='button';next.disabled=state.rank===5||state.copies<1||preview;next.onclick=()=>act({type:'unlock'});unlock.append(next);panel.append(unlock);
 if(preview&&isSpecial){const test=E('a','btn primary','測試附加 '+state.rank+' 戰鬥效果');test.href='game.html?v=8.13&addPreview='+state.rank;panel.append(test)}
 queueCultivationFit();return;
 }
 panel.append(E('p','addSlotIntro','選擇附加角色，繼承其培養後的體力與攻擊力及選定技能。宿主與來源不可同隊。'));
 const slotGrid=E('div','addSlotGrid');
 for(const {key,rank} of ADD_SLOTS){
  const ready=state.rank>=rank,v=state.slots[key],valid=v&&attachmentEligible(p,owned,id,v.id,state,key);
  const native=isSpecial?getSkillSlots(id).find(x=>x.key===key)?.name:null;
  const card=E('div','addSlot '+(ready?'':'locked')),top=E('div','addSlotHead');
  top.append(E('strong','addKey',key),E('span','',ready?'已解鎖':'附加 '+rank+' 解鎖'));card.append(top);
  if(native)card.append(E('span','addNative','原生技能：'+native+'（不需附加）'));
  const select=E('select','addSelect');select.setAttribute('aria-label',key+' 附加角色');select.disabled=!ready;
  const none=E('option','','未裝配角色');none.value='';select.append(none);
  for(const other of CHARACTER_CATALOG.filter(x=>owned.includes(x.id)&&x.id!==id)){
   const cp=characterProgress(p,other.id),eligible=attachmentEligible(p,owned,id,other.id,state,key);
   const reason=BDAttachmentSkills.sameSquad(attachmentSquad(owned),id,other.id)?'已在同一隊伍':cp.level!==120||cp.tier!==4?'需 Lv.120／四階':Object.entries(state.slots).some(([k,a])=>k!==key&&a.id===other.id)?'已裝配於其他槽':!ready?'附加槽未解鎖':'';
   const o=E('option','',other.name+' · Lv.'+cp.level+(reason?'（'+reason+'）':''));o.value=other.id;o.disabled=!eligible;select.append(o);
  }
  if(v&&!Array.from(select.options).some(o=>o.value===v.id)){const stale=E('option','','原裝配角色（不符合資格）');stale.value=v.id;stale.disabled=true;select.append(stale)}select.value=v?.id||'';select.onchange=()=>act({type:'equip',key,id:select.value});card.append(select);if(v&&!valid){const conflict=BDAttachmentSkills.sameSquad(attachmentSquad(owned),id,v.id);card.append(E('span','addMuted',conflict?'同隊衝突：技能與能力加成暫停，移出隊伍或選擇未裝配角色。':'原裝配不符合資格，暫停生效。'))}
  const contribution=valid?numericStats(v.id,characterProgress(p,v.id)):{hp:0,attack:0};
  const nums=E('div','addStats');nums.append(E('span','','體力 +'+contribution.hp.toLocaleString()),E('span','','攻擊 +'+contribution.attack.toLocaleString()));card.append(nums);
  const skillSelect=E('select','addSelect');skillSelect.setAttribute('aria-label',key+' 選擇附加技能或被動');skillSelect.disabled=!valid;
  const empty=E('option','','僅能力加成／保留原生技能');empty.value='';skillSelect.append(empty);
  if(valid)for(const s of BDAttachmentSkills.options(v.id)){const o=E('option','',s.key+' · '+s.name+(s.kind==='passive'?'（被動）':'')+(s.supported?'':'（待接入）'));o.value=s.key;o.disabled=!s.supported;skillSelect.append(o)}
  skillSelect.value=valid?BDAttachmentSkills.selected(v)||'':'';skillSelect.onchange=()=>act({type:'selectSkill',key,skillKey:skillSelect.value});card.append(skillSelect);
  const chosen=valid?BDAttachmentSkills.resolve(v,p):null,actual=chosen?chosen.name+' · 來源附加 '+chosen.sourceRank+(chosen.kind==='passive'?'（常駐被動）':''):native||'空槽';
  card.append(E('div','addCurrent','目前技能：'+actual));slotGrid.append(card);
 }
 panel.append(slotGrid);
 const stats=E('div','addTotal');for(const [label,base,bonus,end] of [['最終體力',total.base.hp,total.hp,total.totalHP],['最終攻擊力',total.base.attack,total.attack,total.totalAttack]]){const cell=E('div','');cell.append(E('small','',label),E('strong','',end.toLocaleString()),E('span','','基礎 '+base.toLocaleString()+' + '+bonus.toLocaleString()));stats.append(cell)}panel.append(stats);
 panel.append(E('small','addMuted','附加資格：已持有、Lv.120、四階；不可附加自身、同隊角色或在同一角色重複裝配。能力加成不包含來源角色的附加加成。'+'可選已支援的來源技能或被動，未接入項目不可選；技能繼承來源對應附加強化，使用宿主攻擊力，被動佔用該槽並自動生效。'));
 queueCultivationFit();
}


const TRAIT_TYPES=[['cooldown','冷卻性','#50c5dc'],['attack','攻擊性','#e45757'],['special','特殊性','#e99b43'],['passive','被動性','#a477da'],['active','主動性','#518ce6'],['life','生命性','#4db881'],['myth','神話性','#d4b34f'],['corpse','骸屍性','#a4a4ae']];
const TRAIT_SETS=[[3,'冷卻加成同步作用於裝配角色的所有冷卻型主動技能，不共享隊友'],[5,'本場首次成功施放的冷卻型主動技能有 20% 機率刷新自身 CD'],[7,'首次刷新機率提升至 60%'],[10,'每個冷卻型主動技能首次成功施放時各 100% 刷新一次 CD']];
const BRAVE_SETS=[[3,10],[5,20],[7,40],[10,130]];
function braveBonus(count){count=traitInt(count,0,10);return {flat:count*5,percent:BRAVE_SETS.reduce((sum,[n,p])=>sum+(count>=n?p:0),0)}}
const RAGE_SETS=[[3,1,10,0],[5,1,10,0],[7,1,10,0],[10,10,0,10]];
function rageBonus(count){count=traitInt(count,0,10);let speedTenths=count,flat=count*10,percent=0;for(const [n,s,a,p] of RAGE_SETS){if(count>=n){speedTenths+=s;flat+=a;percent+=p}}return {speed:speedTenths/10,flat,percent}}
function rageSetLabels(){return RAGE_SETS.map(([n,s,a,p])=>[n,n===10?'每秒攻擊次數額外 +1；攻擊力額外 +10%':'攻速額外 +0.1；攻擊力額外 +10'])}
const TRAIT_DEFS={
 do_more:{name:'多做',type:'cooldown',code:'001',effect:'每顆技能冷卻時間 −5%，冷卻結果無條件進位至整數秒。僅作用於裝配者。',icon:'M24 13v11l8 5 M6 23a18 18 0 0 1 30-13l4 4 M40 6v8h-8 M42 25a18 18 0 0 1-30 13l-4-4 M8 42v-8h8'},
 brave:{name:'果敢',type:'attack',code:'002',effect:'每顆攻擊力 +5；等級成長待定。',icon:'M12 36 35 13 M27 13h8v8 M8 29l11 11 M12 36l-5 5'},
 rage:{name:'暴怒',type:'attack',code:'003',effect:'每顆攻速 +0.1 次/秒，攻擊力 +10；等級成長待定。',icon:'M27 7 11 27h12l-2 14 17-22H25Z'}
};
const TRAIT_STORE='bd-traits-v1:';
const traitPreviews=new Map(),traitSelections=new Map();
let traitCategory='cooldown',traitCardId='do_more';
function traitInt(v,min,max,fallback=min){return Number.isInteger(v)?Math.max(min,Math.min(max,v)):fallback}
function normalizeTraits(raw){const inventory={},materials=traitInt(raw?.materials,0,Number.MAX_SAFE_INTEGER),loadouts={};
 for(const id of Object.keys(TRAIT_DEFS)){const entry=raw?.inventory?.[id]??(id==='do_more'?raw:{});inventory[id]={copies:traitInt(entry?.copies,0,10),level:traitInt(entry?.level,1,10)}}
 for(const id of CHARACTER_CATALOG.map(c=>c.id)){const used={},a=raw?.loadouts?.[id];loadouts[id]=Array.from({length:10},(_,i)=>{const v=Array.isArray(a)?a[i]:null;if(!Object.hasOwn(TRAIT_DEFS,v)|| (used[v]||0)>=inventory[v].copies)return null;used[v]=(used[v]||0)+1;return v})}
 return {inventory,materials,loadouts,gold:traitShopGold(raw),recruitTickets:recruitTickets(raw),...(raw?.admWukongGrantV1===true?{admWukongGrantV1:true}:{})};
}
function readTraits(user){return normalizeTraits(JSON.parse(localStorage.getItem(TRAIT_STORE+user.id)||'{}'))}
function refreshHeaderGold(user){try{$('headerGold').textContent=user?traitShopGold(readTraits(user)).toLocaleString('zh-TW'):'—'}catch{$('headerGold').textContent='—'}}
// One-time, ADM-only test inventory grant; no account credentials or other progress changed.
function grantAdmWukongTestItems(user){
 if(!isAdmTestAccount(user)||typeof user.id!=='string'||!user.id)return false;
 const p=loadProgress(user),id='sun_wukong_great_sage';
 let changed=false;
 if(p.admWukongGrantV1!==true){
  ownedCharacters(user);
  const state=additionalState(p,id);state.copies+=5;
  p.additional??={};p.additional[id]=state;p.admWukongGrantV1=true;
  localStorage.setItem(PROGRESS_PREFIX+user.id,JSON.stringify(p));changed=true;
 }
 const t=readTraits(user);
 if(t.admWukongGrantV1!==true){
  t.inventory.do_more={copies:10,level:10};t.admWukongGrantV1=true;
  localStorage.setItem(TRAIT_STORE+user.id,JSON.stringify(t));traitPreviews.delete(user.id);changed=true;
 }
 return changed;
}
function getTraits(user){return traitPreviews.has(user.id)?traitPreviews.get(user.id):readTraits(user)}
function storeTraits(user,data){const next=normalizeTraits(data);if(traitPreviews.has(user.id))traitPreviews.set(user.id,next);else localStorage.setItem(TRAIT_STORE+user.id,JSON.stringify(next));return next}
function traitCooldown(base,count){return Math.ceil(base*(100-5*traitInt(count,0,10))/100)}
function traitChance(count){return count>=10?100:count>=7?60:count>=5?20:0}
function setTraitSlot(data,id,index,value){if(!Object.hasOwn(data.loadouts,id)||!Number.isInteger(index)||index<0||index>=10)return false;
 const a=data.loadouts[id];if(value===null){a[index]=null;return true}if(!Object.hasOwn(TRAIT_DEFS,value)||a[index]===value||a.filter(v=>v===value).length>=data.inventory[value].copies)return false;a[index]=value;return true;
}
// 自動裝配：只填空槽；批次調整同名特質數量時保留其他特質與其位置。
function traitQuantityLimit(data,id,value){
 if(!Object.hasOwn(data.loadouts,id)||!Object.hasOwn(TRAIT_DEFS,value))return 0;
 const a=data.loadouts[id],copies=data.inventory[value]?.copies||0;
 return Math.min(copies,a.filter(v=>v===null||v===value).length);
}
function setTraitQuantity(data,id,value,quantity){
 if(!Object.hasOwn(data.loadouts,id)||!Object.hasOwn(TRAIT_DEFS,value)||!Number.isInteger(quantity)||quantity<0||quantity>traitQuantityLimit(data,id,value))return false;
 const a=data.loadouts[id];let used=a.filter(v=>v===value).length;if(used===quantity)return false;
 if(used<quantity){for(let n=0;n<a.length&&used<quantity;n++)if(a[n]===null){a[n]=value;used++}}
 else{for(let n=a.length-1;n>=0&&used>quantity;n--)if(a[n]===value){a[n]=null;used--}}
 return true;
}
function traitEl(tag,cls='',label=''){return skillElement(tag,cls,label)}
function traitButton(label,fn,disabled=false,primary=false){const b=traitEl('button',primary?'primary':'',label);b.type='button';b.disabled=disabled;b.onclick=fn;return b}
function traitRune(id='do_more'){const wrap=traitEl('span','traitRune');wrap.style.setProperty('--tc',TRAIT_TYPES.find(t=>t[0]===TRAIT_DEFS[id].type)[2]);const icon=svgNode('svg',{viewBox:'0 0 48 48',fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});icon.append(svgNode('circle',{cx:24,cy:24,r:13}),svgNode('path',{d:TRAIT_DEFS[id].icon}));wrap.append(icon);return wrap}
function traitMetric(label,value){const b=traitEl('div');b.append(traitEl('small','',label),traitEl('strong','',value));return b}
function traitSetList(count=null,sets=TRAIT_SETS){const box=traitEl('div','traitSets');for(const [n,desc] of sets){const row=traitEl('div','traitSet'+(count!==null&&count>=n?' active':''));row.append(traitEl('strong','',n+' 顆'+(count!==null&&count>=n?' ✓':'')),traitEl('span','',desc));box.append(row)}return box}
function toggleTraitPreview(user,redraw){if(currentUser()?.id!==user.id)return;if(traitPreviews.has(user.id))traitPreviews.delete(user.id);else{const data=readTraits(user);for(const entry of Object.values(data.inventory))entry.copies=10;data.materials=100;traitPreviews.set(user.id,data)}redraw()}
function renderTraitWorkshop(user){const root=$('traitWorkshop');root.replaceChildren();let d;try{d=getTraits(user)}catch{root.append(traitEl('p','statusLine','特質資料讀取失敗。'));return}
 const preview=traitPreviews.has(user.id),redraw=()=>renderTraitWorkshop(user),valid=()=>currentUser()?.id===user.id&&route().page?.id==='traits';
 const top=traitEl('div','traitTop'),title=traitEl('div');title.append(traitEl('small','eyebrow','TRAIT WORKSHOP / 帳號共用'),traitEl('div','','特質養成材料：'+d.materials));top.append(title,traitEl('span','traitPreview',preview?'介面預覽中 · 不保存':'永久解鎖 · 全角色共用'),traitButton(preview?'離開預覽':'介面預覽',()=>{if(valid())toggleTraitPreview(user,redraw)}));root.append(top);
 const layout=traitEl('div','traitLayout'),nav=traitEl('nav','traitCategories'),list=traitEl('div','traitList'),detail=traitEl('div','traitDetail');
 for(const [key,name,color] of TRAIT_TYPES){const b=traitButton(name,()=>{traitCategory=key;redraw()});b.style.setProperty('--tc',color);b.setAttribute('aria-pressed',String(traitCategory===key));nav.append(b)}
 list.append(traitEl('h3','',TRAIT_TYPES.find(t=>t[0]===traitCategory)[1]),traitEl('small','eyebrow','TRAIT COLLECTION'));
 const cards=Object.keys(TRAIT_DEFS).filter(id=>TRAIT_DEFS[id].type===traitCategory);
 if(!cards.length){list.append(traitEl('div','traitEmpty','尚未推出特質'));detail.append(traitEl('h3','','流派待開放'),traitEl('p','tierHint','名稱、個別效果及套裝規則尚未設定。'))}
 else{
 if(!cards.includes(traitCardId))traitCardId=cards[0];const id=traitCardId,def=TRAIT_DEFS[id],entry=d.inventory[id],color=TRAIT_TYPES.find(t=>t[0]===def.type)[2];
 for(const cid of cards){const item=TRAIT_DEFS[cid],e=d.inventory[cid],card=traitButton('',()=>{traitCardId=cid;redraw()});card.className='traitCard';card.style.setProperty('--tc',color);card.setAttribute('aria-pressed',String(cid===id));const info=traitEl('div');info.append(traitEl('strong','',item.name),traitEl('small','',TRAIT_TYPES.find(t=>t[0]===item.type)[1]+' · Lv.'+e.level),traitEl('small','','持有 '+e.copies+' / 10'));card.append(traitRune(cid),info);list.append(card)}
 detail.append(traitEl('small','eyebrow',def.type.toUpperCase()+' / '+def.code),traitEl('h3','',def.name),traitEl('p','tierHint',def.effect));
 const metrics=traitEl('div','traitMetrics');metrics.append(traitMetric('特質等級','Lv.'+entry.level+' / 10'),traitMetric('永久持有',entry.copies+' / 10'));detail.append(metrics,traitEl('h3','','套裝效果'));
 if(id==='do_more')detail.append(traitSetList());else if(id==='brave')detail.append(traitSetList(null,BRAVE_SETS.map(([n,p])=>[n,'攻擊力'+(n===3?'':'額外')+'提升 '+p+'%'])),traitEl('p','tierHint','預覽：同名果敢套裝百分比累加，10 顆合計 +200%。'));else if(id==='rage')detail.append(traitSetList(null,rageSetLabels()),traitEl('p','tierHint','預覽：同名暴怒套裝累計，10 顆合計攻速 +2.3 次/秒、固定攻擊力 +130、攻擊力 +10%。'));
 const actions=traitEl('div','traitActions');const upgrade=()=>{if(!valid()||!traitPreviews.has(user.id))return;const fresh=getTraits(user),e=fresh.inventory[id];if(!e.copies||e.level>=10)return;e.level++;storeTraits(user,fresh);redraw()};actions.append(traitButton('強化 +1',upgrade,!preview||!entry.copies||entry.level>=10,true));detail.append(actions,traitEl('p','traitPreview',preview?'預覽強化免費；正式材料消耗及等級成長待定。':'正式升級消耗及等級成長待定；可使用介面預覽測試。'));
 if(preview){const tools=traitEl('div','traitActions');for(const delta of [-1,1])tools.append(traitButton(delta<0?'持有 −1':'持有 +1',()=>{if(!valid()||!traitPreviews.has(user.id))return;const fresh=getTraits(user),e=fresh.inventory[id];e.copies=traitInt(e.copies+delta,0,10);storeTraits(user,fresh);redraw()},delta<0?entry.copies===0:entry.copies===10));detail.append(tools)}
 detail.append(traitEl('p','tierHint','取得方式：關卡掉落、商店購買（尚未開放）'));
 const select=traitEl('select','addSelect');for(const c of CHARACTER_CATALOG.filter(c=>ownedCharacters(user).includes(c.id))){const opt=traitEl('option','',c.name);opt.value=c.id;select.append(opt)}
 const navActions=traitEl('div','traitActions');navActions.append(select,traitButton('前往角色裝配',()=>{if(valid()&&select.value)go('training/'+select.value+'/trait')},!select.value));detail.append(navActions);
 }
 layout.append(nav,list,detail);root.append(layout);
}

// 已確認的專屬切換技規格；未定傷害規則不得自行補值。
function getSwitchSkill(id){return BDCharacters.switchSkill(id)}
function renderTraitPageNav(character,panel,subpage='loadout'){
 const nav=skillElement('nav','traitPageNav');nav.setAttribute('aria-label','角色特質分頁');
 for(const [key,label] of [['loadout','特質裝配'],['switch','切換技']]){
  const b=skillElement('button','',label);b.type='button';b.setAttribute('aria-pressed',String(subpage===key));
  b.onclick=()=>go('training/'+character.id+'/trait'+(key==='switch'?'/switch':''));nav.append(b);
 }panel.append(nav);
}
function renderSwitchSkill(character,panel){
 const E=skillElement,def=getSwitchSkill(character.id),card=E('section','switchSkillCard');
 card.style.setProperty('--character-color',character.color||'#83dfcc');
 const head=E('div','switchSkillHead'),icon=E('div','switchSkillIcon');
 icon.append(svgNode('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}));
 icon.firstChild.append(svgNode('path',{d:character.id==='sun_wukong_great_sage'?SKILL_ICONS.wukongBind:character.id==='kyle'?SKILL_ICONS.kyleSwitch:'M3 7h16m-4-4 4 4-4 4M21 17H5m4-4-4 4 4 4'}));
 const name=E('div');name.append(E('small','','SWITCH SKILL / 專屬切換技'),E('strong','',def?.name||'切換技（待設定）'));head.append(icon,name);card.append(head);
 const fields=E('div','switchSkillFields');
 for(const [label,value] of [['適用角色',character.name],['技能類型','切換上場技能'],['觸發時機',def?.trigger||'角色切換上場時'],['技能效果',def?.effect||'待設定'],...(def?.range?[['攻擊範圍',def.range]]:[]),['冷卻時間',def?.cooldown??'待設定'],['實裝狀態',def?.status||'尚未接入戰鬥']]){
  const row=E('div','switchSkillField');row.append(E('span','',label),E('strong','',String(value)));fields.append(row);
 }card.append(fields,E('p','switchSkillNote',def?.note||'此頁保留各角色專屬切換技資料。首次部署是否觸發、冷卻與具體效果均待設定，目前不會改變戰鬥行為。'));panel.append(card);
}

function renderTraitLoadout(character,panel,user){let d;try{d=getTraits(user)}catch{panel.append(traitEl('p','statusLine','特質資料讀取失敗。'));return}
 const key=user.id+':'+character.id,preview=traitPreviews.has(user.id),slots=d.loadouts[character.id],count=slots.filter(Boolean).length,selected=traitSelections.get(key)??0;
 const redraw=(message='')=>renderCultivationPanel(character,{id:'trait'},message),valid=()=>currentUser()?.id===user.id&&route().character?.id===character.id&&route().tab?.id==='trait'&&route().tab?.subpage!=='switch';
 const head=traitEl('div','traitHeading');head.append(traitEl('strong','','裝配 '+count+' / 10'),traitButton(preview?'離開預覽':'介面預覽',()=>{if(valid())toggleTraitPreview(user,redraw)}));panel.append(head);
 if(preview)panel.append(traitEl('p','traitPreview','介面預覽中 · 所有調整不保存'));
 const cooldownCount=slots.filter(v=>v==='do_more').length,attackCount=slots.filter(v=>v&&TRAIT_DEFS[v].type==='attack').length;
 const grid=traitEl('div','traitSlots');slots.forEach((value,i)=>{const b=traitButton('',()=>{traitSelections.set(key,i);redraw()});b.className='traitSlot'+(value?' filled':'');b.setAttribute('aria-pressed',String(i===selected));b.setAttribute('aria-label','欄位 '+(i+1)+(value?' '+TRAIT_DEFS[value].name:' 空置'));if(value){b.style.setProperty('--tc',TRAIT_TYPES.find(t=>t[0]===TRAIT_DEFS[value].type)[2]);b.append(traitRune(value),traitEl('strong','',TRAIT_DEFS[value].name),traitEl('small','','Lv.'+d.inventory[value].level));}else b.append(traitEl('strong','','＋'),traitEl('small','','槽 '+(i+1)));grid.append(b)});panel.append(grid);
 // 點特質直接裝配一顆，另可一次設定該特質的總裝配數。
 const applyQuantity=(id,requested)=>{if(!valid())return;try{
  const fresh=getTraits(user),a=fresh.loadouts[character.id],used=a.filter(v=>v===id).length,limit=traitQuantityLimit(fresh,character.id,id);
  const target=requested==='add'?used+1:requested==='max'?limit:requested;
  if(!Number.isInteger(target)||target<0||target>limit){$('cultivationMessage').textContent='可裝配 '+TRAIT_DEFS[id].name+' 0～'+limit+' 顆（受持有量與空槽限制）。';return}
  if(setTraitQuantity(fresh,character.id,id,target)){storeTraits(user,fresh);redraw(TRAIT_DEFS[id].name+' 已裝配 '+target+' 顆。')}else redraw();
 }catch{$('cultivationMessage').textContent='特質保存失敗。'}};
 const removeSelected=()=>{if(!valid())return;try{const fresh=getTraits(user);if(fresh.loadouts[character.id][selected]!==null&&setTraitSlot(fresh,character.id,selected,null))storeTraits(user,fresh);redraw()}catch{$('cultivationMessage').textContent='特質保存失敗。'}};
 const actions=traitEl('div','traitActions traitQuickActions'),quantityBox=traitEl('div','traitQuantityBox');quantityBox.hidden=true;
 const openQuantity=id=>{
  if(!valid())return;let fresh;try{fresh=getTraits(user)}catch{$('cultivationMessage').textContent='特質資料讀取失敗。';return}
  const used=fresh.loadouts[character.id].filter(v=>v===id).length,limit=traitQuantityLimit(fresh,character.id,id);
  quantityBox.replaceChildren();quantityBox.hidden=false;
  const label=traitEl('label','',''+TRAIT_DEFS[id].name+' 裝配總數（0～'+limit+'）'),input=traitEl('input');input.type='number';input.min='0';input.max=String(limit);input.step='1';input.value=String(used);input.inputMode='numeric';input.setAttribute('aria-label',TRAIT_DEFS[id].name+' 裝配總數');label.append(input);
  const apply=()=>applyQuantity(id,input.value.trim()===''?NaN:Number(input.value));
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();apply()}};
  quantityBox.append(label,traitButton('套用',apply,false,true),traitButton('填滿',()=>applyQuantity(id,'max')),traitButton('取消',()=>{quantityBox.hidden=true}));input.focus();input.select();
 };
 for(const [id,def] of Object.entries(TRAIT_DEFS)){
  const used=slots.filter(v=>v===id).length,copies=d.inventory[id].copies,limit=traitQuantityLimit(d,character.id,id),group=traitEl('div','traitQuickGroup');
  const add=traitButton(def.name+' '+used+'/'+copies,()=>applyQuantity(id,'add'),used>=limit,true);add.title='自動裝配一顆';add.setAttribute('aria-label','裝配一顆 '+def.name+'，已裝配 '+used+'，持有 '+copies);
  group.append(add,traitButton('數量',()=>openQuantity(id),copies===0&&used===0));actions.append(group);
 }
 actions.append(traitButton('卸下選取槽',removeSelected,!slots[selected]),traitButton('前往養成',()=>go('traits')));
 panel.append(traitEl('p','tierHint','點選特質自動填入下一個空槽；「數量」可一次設定裝配總數。選取已裝配槽可單獨卸下。'),actions,quantityBox);
 const metrics=traitEl('div','traitMetrics');metrics.append(traitMetric('冷卻縮減',cooldownCount*5+'%'),traitMetric('首次刷新機率',traitChance(cooldownCount)+'%'));panel.append(metrics,traitEl('h4','','冷卻性 · 多做 套裝'),traitSetList(cooldownCount));if(attackCount){
 const braveCount=slots.filter(v=>v==='brave').length,rageCount=slots.filter(v=>v==='rage').length,bonus=braveBonus(braveCount);
 panel.append(traitEl('h4','','攻擊性 · '+attackCount+' 顆'),traitEl('p','tierHint','果敢 '+braveCount+' 顆／暴怒 '+rageCount+' 顆'));
 if(braveCount){const m=traitEl('div','traitMetrics');m.append(traitMetric('果敢固定攻擊力','+'+bonus.flat),traitMetric('果敢套裝攻擊力','+'+bonus.percent+'%'));panel.append(m,traitSetList(braveCount,BRAVE_SETS.map(([n,p])=>[n,'攻擊力'+(n===3?'':'額外')+'提升 '+p+'%'])))}
 if(rageCount){const rage=rageBonus(rageCount),m=traitEl('div','traitMetrics');m.append(traitMetric('暴怒攻速','+'+rage.speed.toFixed(1)+' 次/秒'),traitMetric('暴怒固定攻擊力','+'+rage.flat),traitMetric('暴怒套裝攻擊力','+'+rage.percent+'%'));panel.append(m,traitSetList(rageCount,rageSetLabels()))}
 }
 const addRank=additionalState(loadProgress(user),character.id).rank;
 const cd=traitEl('div','traitCd');for(const skill of getSkillSlots(character.id)){if(skill.kind!=='active')continue;const param=skill.params.find(x=>x[0]==='冷卻');if(!param)continue;let base=Number.parseFloat(param[1]);if(!Number.isFinite(base))continue;if(character.id==='sun_wukong_great_sage'){if(skill.key==='K'&&addRank>=1)base-=3;if(skill.key==='U'&&addRank>=2)base-=3;if(skill.key==='O'&&addRank>=4)base-=20}const item=traitEl('span','',skill.key+' '+base+' → ');item.append(traitEl('strong','',traitCooldown(base,cooldownCount)+' 秒'));cd.append(item)}if(cd.children.length)panel.append(traitEl('h4','','技能 CD 預覽'),cd);panel.append(traitEl('p','tierHint','多做已連動實際戰鬥，先計算附加再減少冷卻；特質等級成長、果敢與暴怒尚未接入。'));
}

function renderKyleAdditionalPreview(character,panel,user,p){
 const E=skillElement,key=user.id+':kyle',rank=additionalState(p,'kyle').rank,mode=additionalPages.get(key)||'ranks';
 const redraw=()=>renderCultivationPanel(character,{id:'additional'});
 const nav=E('div','addPageNav');nav.setAttribute('aria-label','凱爾附加分頁');
 for(const [id,label] of [['ranks','01　附加階級'],['slots','02　U／I／O 技能裝配']]){const b=E('button','',label);b.type='button';b.setAttribute('aria-pressed',String(mode===id));b.onclick=()=>{additionalPages.set(key,id);redraw()};nav.append(b)}panel.append(nav);
 const head=E('div','addHeader');head.append(E('strong','','附加 '+rank+' / 5'),E('span','addMuted','獨立試玩'));panel.append(head,E('p','addNotice','直接選擇試玩階級，保存至本機凱爾試玩資料，不消耗正式副本或資源。'));
 if(mode==='ranks'){
  const choices=E('div','addPreviewRanks');for(let n=0;n<=5;n++){const b=E('button','',String(n));b.type='button';b.setAttribute('aria-pressed',String(rank===n));b.onclick=()=>{try{const now=currentUser();if(!now||now.id!==user.id||route().character?.id!=='kyle')return;const latest=CultivationStats.loadKylePreviewProgress(now);latest.additional={kyle:{rank:n,copies:0,slots:{}}};CultivationStats.saveKylePreviewProgress(now,latest);redraw()}catch(err){$('cultivationMessage').textContent=err.message}};choices.append(b)}panel.append(choices);
  const steps=E('div','addRankList');for(let n=1;n<=5;n++){const ready=n<=rank,row=E('div','addRankCard'+(ready?' done':'')+(n===rank+1?' next':'')),number=E('div','addRankNumber',String(n).padStart(2,'0')),info=E('div','addRankInfo'),title=E('div','addRankTitle'),slot=ADD_SLOTS.find(x=>x.rank===n);title.append(E('strong','','附加 '+n),E('span','addRankStatus',ready?'已啟用':'未啟用'));info.append(title,E('p','',KYLE_ADDITIONAL_EFFECTS[n-1].join('：')));if(slot)info.append(E('span','addRankSlot','解鎖 '+slot.key+' 技能附加位（預覽）'));row.append(number,info);steps.append(row)}panel.append(steps);
  const test=E('a','btn primary','測試附加 '+rank+' 戰鬥效果（可換角）');test.href='game.html?v=8.13&kylePreview=1&kyleSwitchPreview=1';panel.append(test);
 }else{
  panel.append(E('p','addSlotIntro','U／I／O 依附加 1／3／5 解鎖；正式裝配其他角色的能力及技能仍待接入。'));
  const body=E('div','kylePendingList');for(const {key:slot,rank:n} of ADD_SLOTS){const row=E('div','kylePendingRow');row.append(E('strong','',slot+' 裝配位'),E('span','','附加 '+n+' 解鎖'),E('small','',rank>=n?'已解鎖（預覽）':'未解鎖'));body.append(row)}panel.append(body);
 }queueCultivationFit();
}
function renderCultivationPanel(character,tab,message=''){
 queueCultivationFit();
 const user=currentUser(),panel=$('cultivationPanel'),placeholder=$('cultivationPlaceholder');
 panel.replaceChildren();panel.classList.toggle('levelPanel',tab.id==='level');panel.classList.toggle('breakthroughPanel',tab.id==='breakthrough');panel.classList.toggle('skillPanel',tab.id==='skill');panel.classList.toggle('additionalPanel',tab.id==='additional');panel.classList.toggle('traitPanel',tab.id==='trait');$('cultivationMessage').textContent=message;
 const active=['level','breakthrough','skill','additional','trait'].includes(tab.id);panel.hidden=!active;placeholder.hidden=active;
 const kyle=character.id==='kyle'&&kyleCultivationPreview;
 let p,c;try{p=kyle?CultivationStats.loadKylePreviewProgress(user):loadProgress(user);c=characterProgress(p,character.id)}catch{$('cultivationLevel').textContent='資料讀取失敗';$('cultivationMessage').textContent='無法讀取培養資料。';return}
 const cap=TIER_CAPS[c.tier],maxed=c.tier===4&&c.level===120;
 $('cultivationLevel').textContent='Lv. '+c.level+' · 第 '+c.tier+' 階';
 if(!active)return;
 if(kyle&&tab.id==='additional'){renderKyleAdditionalPreview(character,panel,user,p);return;}
 if(kyle&&tab.id==='trait'){const subpage=tab.subpage==='switch'?'switch':'loadout';renderTraitPageNav(character,panel,subpage);if(subpage==='switch')renderSwitchSkill(character,panel);else{const grid=skillElement('div','kyleTraitPreview');for(let n=1;n<=10;n++)grid.append(skillElement('div','kylePendingRow','空槽 '+n));panel.append(grid,skillElement('p','tierHint','特質裝配欄位預覽：凱爾尚未正式上架，不讀寫正式特質存檔。'));}return;}
 if(tab.id==='skill'){renderSkillPanel(character,panel,c,p);return;}
 if(tab.id==='additional'){renderAdditionalPanel(character,panel,user,p);return;}
 if(tab.id==='trait'){const subpage=tab.subpage==='switch'?'switch':'loadout';renderTraitPageNav(character,panel,subpage);if(subpage==='switch')renderSwitchSkill(character,panel);else renderTraitLoadout(character,panel,user);return;}
 if(tab.id==='level'){
 const summary=document.createElement('div');summary.className='progressSummary';
 const title=document.createElement('strong');title.textContent='Lv. '+c.level+' / '+cap;summary.append(title);
 const caption=document.createElement('div');caption.textContent='第 '+c.tier+' 階 · 最高等級 120'+(kyle?' · 正式基礎五維／獨立試玩':'');summary.append(caption);
 const bar=document.createElement('div');bar.className='progressBar';const fill=document.createElement('i');fill.style.width=(c.level/cap*100)+'%';bar.append(fill);summary.append(bar);panel.append(summary);
 }
 const action=(label,key,disabled,primary=true)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;if(primary)b.className='primary';b.onclick=()=>{try{const now=currentUser();if(!now||now.id!==user.id||route().character?.id!==character.id)return;const result=saveCultivation(now,character.id,key);if(key==='breakthrough'&&result.ok){go('training/'+character.id+'/level');$('cultivationMessage').textContent=result.message;queueCultivationFit()}else renderCultivationPanel(character,tab,result.message)}catch{$('cultivationMessage').textContent='保存失敗，請確認本機儲存功能。'}};return b};
 const buttons=document.createElement('div');buttons.className='cultivationActions';
 if(tab.id==='level'){
  panel.append(renderCharacterStats(character.id,c),renderRadar(character.id,c));
  const hint=document.createElement('p');hint.className='tierHint';hint.textContent=maxed?'已達最高等級。':c.level===cap?'已達本階上限，必須突破才能繼續升級。':'每級體力及攻擊力 +'+TIER_GROWTH[c.tier]+'；三項速度固定。測試升級免費。';panel.append(hint);
  buttons.append(action('升級 +1','level',c.level>=cap),action('升級 +10','level10',c.level>=cap));
  if(c.level===cap&&c.tier<4){const b=document.createElement('button');b.type='button';b.textContent='前往突破';b.onclick=()=>go('training/'+character.id+'/breakthrough');buttons.append(b)}
  if(kyle){const test=document.createElement('a');test.className='btn primary';test.href='game.html?v=8.13&kylePreview=1';test.textContent='以目前試玩數值進入戰鬥';buttons.append(test)}else if(character.id==='kyle'){const test=document.createElement('button');test.className='primary';test.type='button';test.textContent='前往編隊';test.onclick=()=>go('squad');buttons.append(test)}
  panel.append(buttons);
 }else{
  const preview=nextBreakthrough(c,p.materials);
  if(!preview){
   const completed=document.createElement('div');completed.className='breakthroughTarget completed';
   const label=document.createElement('small');label.textContent='突破完成';
   const title=document.createElement('strong');title.textContent='已達最高階級';
   const detail=document.createElement('p');detail.textContent=kyle?'已達最高等級 Lv.120；四個被動技能均已解鎖。':'已解鎖最高等級 Lv.120 與全部四個被動技能，無下一階可突破。';
   completed.append(label,title,detail);panel.append(completed);return;
  }
  const target=document.createElement('div');target.className='breakthroughTarget';
  const label=document.createElement('small');label.textContent='下一階突破預覽';
  const title=document.createElement('strong');title.textContent='第 '+preview.tier+' 階';
  const detail=document.createElement('p');detail.textContent='解鎖等級上限 Lv.'+preview.cap;
  const range=document.createElement('div');range.className='breakthroughRange';range.textContent='新增等級範圍 Lv.'+(preview.requiredLevel+1)+' – '+preview.cap;
  const growth=document.createElement('div');growth.className='breakthroughRange';growth.textContent='體力、攻擊力 ×'+preview.multiplier+'；每級 +'+preview.growth;const passive=getSkillSlots(character.id).find(x=>x.kind==='passive'&&x.requiredTier===preview.tier);const unlock=document.createElement('div');unlock.className='breakthroughRange passiveUnlockPreview';unlock.textContent='解鎖被動 P'+preview.tier+'：'+passive.name;target.append(label,title,detail,range,growth,unlock);panel.append(target);
  const projected=document.createElement('div');projected.className='breakthroughRequirements';const ph=document.createElement('h4');ph.textContent='突破後能力（Lv.'+(preview.requiredLevel+1)+'）';projected.append(ph);const future=codexStats(character.id,{level:preview.requiredLevel+1,tier:preview.tier});for(const [label,key] of [['體力','hp'],['攻擊力','attack']]){const row=document.createElement('div');row.className='breakthroughRequirement';const k=document.createElement('span');k.textContent=label;const v=document.createElement('strong');v.className='ready';v.textContent=String(future[key]);row.append(k,v);projected.append(row)}panel.append(projected);
  const requirements=document.createElement('div');requirements.className='breakthroughRequirements';
  const heading=document.createElement('h4');heading.textContent='突破條件';requirements.append(heading);
  function requirement(name,value,ready){
   const row=document.createElement('div');row.className='breakthroughRequirement';
   const key=document.createElement('span');key.textContent=name;
   const val=document.createElement('strong');val.textContent=value;val.className=ready?'ready':'pending';
   row.append(key,val);requirements.append(row);
  }
  requirement('角色等級','Lv.'+c.level+' / '+preview.requiredLevel,preview.levelReady);
  requirement('突破材料',p.materials+' / '+preview.cost,preview.materialReady);
  panel.append(requirements);
  const hint=document.createElement('p');hint.className='tierHint';hint.textContent='突破時自動提升至 Lv.'+(preview.requiredLevel+1)+'。'+(!preview.levelReady?'請先升至 Lv.'+preview.requiredLevel+'。':!preview.materialReady?'突破材料不足。':'已符合突破條件。');panel.append(hint);
  buttons.append(action('突破至第 '+preview.tier+' 階','breakthrough',!preview.ready));panel.append(buttons);
 }
}

function showCultivation(character,tab){renderCultivationPanel(character,tab);$('cultivationProfile').style.setProperty('--character-color',character.color);$('cultivationPortrait').src=character.fullPortrait||character.portrait;$('cultivationPortrait').alt=character.name;$('cultivationId').textContent=character.id.toUpperCase();$('cultivationName').textContent=character.name;$('cultivationRole').textContent=character.role;$('cultivationCode').textContent=tab.code;$('cultivationTitle').textContent=tab.name;$('cultivationDetail').textContent=tab.detail;$('cultivationNav').replaceChildren(...CULTIVATION_TABS.map(t=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(t.id===tab.id));const label=document.createElement('strong');label.textContent=t.name;const code=document.createElement('small');code.textContent=t.code;b.append(label,code);b.onclick=()=>go('training/'+character.id+'/'+t.id);return b}))}
const sections=[
 {id:'recruit',code:'01 / RECRUIT',name:'抽卡',desc:'角色招募中心',detail:'使用抽卡券及遊戲金幣招募，取得角色或重複角色的附加素材。'},
 {id:'squad',code:'02 / SQUAD',name:'編隊',desc:'管理出戰角色',detail:'拖曳已持有角色至六個編隊位置。'},
 {id:'training',code:'03 / TRAINING',name:'養成',desc:'查看個人已持有角色',detail:'角色收藏'},
 {id:'traits',code:'04 / TRAITS',name:'特質',desc:'特質收集與強化',detail:'帳號共用特質養成中心。'},
 {id:'shop',code:'05 / SHOP',name:'商店',desc:'遊戲內資源與道具',detail:'金幣商店、角色碎片商店及特質商店。'},
 {id:'events',code:'06 / EVENTS',name:'活動',desc:'活動任務與公告',detail:'預留活動列表、任務與公告。'}
];
const warehouseSection=Object.freeze({id:'warehouse',code:'07 / WAREHOUSE',name:'倉庫',desc:'帳號共用資源與道具',detail:'查詢貨幣、培養材料、招募道具、特質與角色副本。'});
function loadAccounts(){const raw=localStorage.getItem(ACCOUNTS);if(!raw)return [];const data=JSON.parse(raw);if(!Array.isArray(data))throw Error('本機帳號資料格式錯誤');return data}
function normalizeName(n){return n.trim().normalize('NFKC').toLowerCase()}
function currentUser(){try{const id=sessionStorage.getItem(SESSION);return loadAccounts().find(a=>a.id===id)||null}catch{return null}}
function toHex(b){return Array.from(b,n=>n.toString(16).padStart(2,'0')).join('')}
function fromHex(h){return Uint8Array.from(h.match(/.{2}/g)||[],x=>parseInt(x,16))}
async function digest(password,salt){if(!window.crypto?.subtle)throw Error('需要 HTTPS 安全環境才能使用本機測試登入。');const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);return toHex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:fromHex(salt),iterations:210000},key,256)))}
let mode='login',busy=false;
function setMode(next){if(busy)return;mode=next;const register=mode==='register';$('loginTab').setAttribute('aria-selected',String(!register));$('registerTab').setAttribute('aria-selected',String(register));$('confirmGroup').hidden=!register;$('confirmPassword').required=register;$('password').autocomplete=register?'new-password':'current-password';$('submit').textContent=register?'建立帳號並登入':'登入指揮中心';$('password').value='';$('confirmPassword').value='';$('msg').textContent=''}
let shownRoute=null,routeTimer=0,curtainTimer=0,pendingRoute=null;
function renderEnemyCodex(user){
 const D=BDEnemyCodex,registry=BDStages.ENEMIES,data=D.read(user),s=D.summary(data),root=$('enemyCodex');
 const E=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
 root.replaceChildren();const head=E('div','codexSummary');head.append(E('strong','','已解鎖 '+s.unlocked+' / '+s.total+' 種'),E('span','','全角色攻擊力 +'+s.attack),E('span','','全角色體力 +'+s.hp));root.append(head);
 const tiers=E('div','codexTiers');for(const m of D.MILESTONES){const done=s.unlocked>=m.count,el=E('div','codexTier'+(done?' earned':''));el.append(E('strong','',m.count+' 種 · '+(done?'已生效':'未達成')),E('small','','攻擊 +'+m.attack+'｜體力 +'+m.hp));tiers.append(el)}root.append(tiers);
 const grid=E('div','codexGrid'),images=[];
 const dialog=E('dialog','codexDetail');dialog.setAttribute('aria-label','敵人圖鑑詳細資料');
 const close=E('button','','關閉');close.type='button';close.onclick=()=>dialog.close();const detail=E('div','codexDetailBody');dialog.append(close,detail);root.append(dialog);
 const setPortrait=(img,id,pack)=>{const src=D.portraitSource(id,pack);if(src){img.hidden=false;img.onerror=()=>{img.hidden=true};img.src=src}else img.hidden=true};
 let pack=null;
 for(const [id,e] of Object.entries(registry)){
  const n=data.counts[id]||0,card=E('button','codexCard'+(n?' unlocked':''));card.type='button';card.setAttribute('aria-label',e.name+'，'+(n?'已解鎖':'未解鎖'));
  const frame=E('div','codexPortrait'),img=E('img');img.alt='';img.loading='lazy';frame.append(img,E('span','codexArtFallback',n?'立繪':'未解鎖'));if(!n)frame.append(E('span','codexLock','未解鎖'));
  setPortrait(img,id,null);images.push([id,img]);card.append(frame,E('strong','',e.name),E('span','','擊敗 '+n.toLocaleString('zh-TW')+' 隻'),E('small','',n?'已解鎖':'首次擊敗後解鎖'));
  card.onclick=()=>{detail.replaceChildren();const title=E('h3','',e.name);detail.append(title);
   if(n){const art=E('img','codexLargePortrait');art.alt=e.name;setPortrait(art,id,pack);detail.append(art,E('p','','預設階級：'+BDStages.RANKS[BDStages.defaultRank(id)]),E('p','','累計擊敗 '+n.toLocaleString('zh-TW')+' 隻'));if(id==='fish')detail.append(E('p','','地下游動時隱匿，首次攻擊或被破隱後可被攻擊。'))}
   else detail.append(E('p','','尚未解鎖。首次擊敗此種類後即可查看完整立繪。'));
   if(!dialog.open)dialog.showModal();
  };grid.append(card);
 }
 D.readPortraitPack().then(p=>{if(!grid.isConnected)return;pack=p;if(p)for(const [id,img] of images)setPortrait(img,id,p)});
 if(BDStages.canEdit()){
  const tools=E('div','codexTools'),btn=E('button','','匯入圖鑑立繪'),input=E('input'),status=E('span','','ADM 素材管理');btn.type='button';input.type='file';input.accept='.json,application/json';input.hidden=true;btn.onclick=()=>{if(BDStages.canEdit())input.click()};
  input.onchange=async()=>{const file=input.files[0];if(!file)return;btn.disabled=true;try{if(file.size>10000000)throw Error('素材包超過 10 MB');const p=await D.savePortraitPack(JSON.parse(await file.text()));pack=p;for(const [id,img] of images)setPortrait(img,id,p);status.textContent='八張立繪已匯入本機'}catch(e){status.textContent='匯入失敗：'+e.message}finally{btn.disabled=false;input.value=''}};
  tools.append(btn,input,status);root.append(tools);
 }root.append(grid,E('p','codexNote','帳號共用・同種類不同階級只算一種。作戰結算時記錄擊敗數（勝負皆可），編輯器直接試玩不計。加成下次作戰生效。門檻與數值為暫定測試設定。'));
}
function route(){const user=currentUser(),[pageId,characterId,tabId,subpageId]=location.hash.slice(1).split('/');const page=user?(pageId==='warehouse'?warehouseSection:sections.find(x=>x.id===pageId)):null;const codex=page?.id==='training'&&characterId==='codex',character=page?.id==='training'&&!codex?selectedCharacter(user,characterId):null;const base=character?(CULTIVATION_TABS.find(t=>t.id===tabId)||CULTIVATION_TABS[0]):null;const tab=base?.id==='trait'?{...base,subpage:subpageId==='switch'?'switch':'loadout'}:base;return {user,page,character,tab,codex,key:user?user.id+':'+(page?.id||'lobby')+(codex?'/codex':character?'/'+character.id+'/'+tab.id+(tab.subpage==='switch'?'/switch':''):''):'login'}}
function renderNow(state,animate=false){const {user,page,character,tab,key,codex}=state;$('auth').hidden=!!user;$('identity').hidden=!user;$('resetAdmProgress').hidden=!isAdmTestAccount(user);$('stageEditor').hidden=!isAdmTestAccount(user);$('lobby').hidden=true;$('module').hidden=true;$('trainingCollection').hidden=true;$('trainingTabs').hidden=true;$('trainingKyle').hidden=!canPreviewKyle(user);$('enemyCodex').hidden=true;$('cultivation').hidden=true;$('traitWorkshop').hidden=true;$('squadPanel').hidden=true;$('recruitPanel').hidden=true;$('shopPanel').hidden=true;$('warehousePanel').hidden=true;$('collectionGrid').replaceChildren();let target=$('auth');if(user){try{grantAdmWukongTestItems(user)}catch(err){console.warn('ADM 測試物資發放失敗',err)}$('headerName').textContent=user.name;refreshHeaderGold(user);$('accountId').textContent='玩家帳號：'+user.name;if(page){target=$('module');$('moduleCode').textContent=character?'03 / CULTIVATION · V1.25':page.code;$('moduleTitle').textContent=character?character.name+'｜培養':page.name;$('moduleDescription').textContent=character?'角色個人培養畫面':page.desc;$('moduleDetail').textContent=page.detail;$('back').textContent=character?'返回角色列表':'返回大廳';const training=page.id==='training';$('modulePlaceholder').hidden=training||page.id==='traits'||page.id==='squad'||page.id==='recruit'||page.id==='shop'||page.id==='warehouse';$('warehousePanel').hidden=page.id!=='warehouse';$('shopPanel').hidden=page.id!=='shop';$('recruitPanel').hidden=page.id!=='recruit';$('squadPanel').hidden=page.id!=='squad';$('traitWorkshop').hidden=page.id!=='traits';$('trainingTabs').hidden=!training||!!character;$('trainingCharacters').setAttribute('aria-pressed',String(!codex));$('trainingCodex').setAttribute('aria-pressed',String(!!codex));$('enemyCodex').hidden=!codex;$('trainingCollection').hidden=!training||!!character||!!codex;$('cultivation').hidden=!character;if(character)showCultivation(character,tab);else if(codex)renderEnemyCodex(user);else if(training)showCollection(user);else if(page.id==='traits')renderTraitWorkshop(user);else if(page.id==='squad')renderSquad(user);else if(page.id==='recruit')renderRecruit(user);else if(page.id==='shop')renderGoldShop(user);else if(page.id==='warehouse')renderWarehouse(user)}else target=$('lobby');target.hidden=false}document.body.classList.toggle('signedIn',!!user);document.body.classList.toggle('cultivationOpen',!!character);document.documentElement.classList.toggle('cultivationOpen',!!character);queueCultivationFit();shownRoute=key;if(animate){target.classList.remove('routeEnter');void target.offsetWidth;target.classList.add('routeEnter')}}
function clearTransition(){clearTimeout(routeTimer);clearTimeout(curtainTimer);pendingRoute=null;const c=$('routeCurtain');c.style.transition='none';c.classList.remove('cover','exit');void c.offsetWidth;c.style.transition=''}
function render(){const state=route();if(pendingRoute===state.key)return;if(shownRoute===null||!state.user){clearTransition();renderNow(state,false);return}if(shownRoute===state.key){if(pendingRoute)clearTransition();return}if(state.character&&shownRoute?.startsWith(state.user.id+':training/'+state.character.id+'/')){clearTransition();renderNow(state,true);return}clearTransition();pendingRoute=state.key;const c=$('routeCurtain');$('routeLabel').textContent=state.character?state.character.name+' / CULTIVATION':state.page?state.page.name+' / '+state.page.code:'指揮中心 / COMMAND LOBBY';c.classList.add('cover');routeTimer=setTimeout(()=>{if(route().key!==state.key){pendingRoute=null;render();return}renderNow(state,true);c.classList.remove('cover');c.classList.add('exit');curtainTimer=setTimeout(clearTransition,350)},420)}
function go(id){if(location.hash!=='#'+id){history.pushState(null,'','#'+id)}render()}
window.addEventListener('popstate',render);
$('menuGrid').replaceChildren(...sections.map(item=>{const b=document.createElement('button');b.className='menu';b.type='button';for(const [tag,cls,value] of [['span','number',item.code],['strong','',item.name],['span','',item.desc]]){const el=document.createElement(tag);el.className=cls;el.textContent=value;b.append(el)}b.onclick=()=>go(item.id);return b}));
$('loginTab').onclick=()=>setMode('login');$('registerTab').onclick=()=>setMode('register');
$('authForm').addEventListener('submit',async e=>{e.preventDefault();if(busy)return;busy=true;$('submit').disabled=true;$('msg').textContent='驗證中…';try{const name=$('username').value.trim(),key=normalizeName(name),password=$('password').value;if(name.length<3||name.length>24||/\s/.test(name))throw Error('請輸入 3–24 個字元且不含空白的帳號。');if(password.length<8)throw Error('測試密碼至少 8 個字元。');let accounts=loadAccounts(),user=accounts.find(a=>a.key===key);if(mode==='register'){if(user)throw Error('此帳號已存在，請登入。');if(password!==$('confirmPassword').value)throw Error('兩次密碼不一致。');const salt=toHex(crypto.getRandomValues(new Uint8Array(16))),hash=await digest(password,salt);accounts=loadAccounts();if(accounts.some(a=>a.key===key))throw Error('此帳號已存在。');user={id:toHex(crypto.getRandomValues(new Uint8Array(16))),name,key,salt,hash,createdAt:new Date().toISOString()};accounts.push(user);localStorage.setItem(ACCOUNTS,JSON.stringify(accounts))}else{if(!user||await digest(password,user.salt)!==user.hash)throw Error('帳號或密碼不正確。')}sessionStorage.setItem(SESSION,user.id);$('authForm').reset();$('msg').textContent='';go(kyleCultivationPreview?'training/kyle/level':'lobby');window.bdCheckVersion?.()}catch(err){$('msg').textContent=err.message||'登入失敗，請確認瀏覽器儲存功能。'}finally{busy=false;$('submit').disabled=false}});
$('stageEditor').onclick=()=>{if(isAdmTestAccount(currentUser()))location.href='stages.html?v=40'};
$('resetAdmProgress').onclick=()=>{
 const user=currentUser();if(!isAdmTestAccount(user))return;
 if(!confirm('確定將 ADM 的所有角色重置為 Lv.1、零階，突破材料恢復 30？角色收藏及帳號不受影響。'))return;
 try{resetAdmCultivation(user);clearTransition();renderNow(route(),false);alert('ADM 培養重置成功：所有角色 Lv.1／零階，突破材料 30。')}
 catch(err){alert('重置失敗：'+(err.message||'無法寫入本機資料'))}
};
$('trainingCharacters').onclick=()=>go('training');$('trainingCodex').onclick=()=>go('training/codex');$('trainingKyle').onclick=()=>{if(canPreviewKyle(currentUser())){const u=new URL(location.href);u.searchParams.set('kylePreview','1');u.hash='training/kyle/level';location.href=u.href}};
$('warehouseEntry').onclick=()=>{if(currentUser())go('warehouse')};
$('logout').onclick=()=>{warehouseSelection={userId:null,category:'all',itemId:null};$('warehousePanel').replaceChildren();sessionStorage.removeItem(SESSION);$('authForm').reset();setMode('login');go('login')};$('back').onclick=()=>go(route().character?'training':'lobby');$('moduleBack').onclick=()=>go('lobby');window.addEventListener('hashchange',render);window.addEventListener('storage',e=>{refreshHeaderGold(currentUser());render();const u=currentUser();if(u&&(e.key===null||e.key===TRAIT_STORE+u.id||e.key===PROGRESS_PREFIX+u.id))refreshOpenWarehouse()});window.addEventListener('focus',refreshOpenWarehouse);window.addEventListener('pageshow',refreshOpenWarehouse);render();
