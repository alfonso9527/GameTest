'use strict';
function renderGoldShop(user,notice=''){
 const root=$('shopPanel'),scroll=root.querySelector('.shopInventory')?.scrollTop||0;root.replaceChildren();root.append(shopMainTabs(user,'gold'));
 const E=(tag,cls='',label='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=label;return el};
 let p,t,gold;try{p=loadProgress(user);t=readTraits(user);gold=traitShopGold(t)}catch(e){root.append(E('p','shopStatus','金幣商店讀取失敗：'+e.message));return}
 const top=E('div','shopTop'),heading=E('div');heading.append(E('h3','','金幣商店'),E('p','','購買帳號共用招募及培養道具。'));
 const wallet=E('div','shopBalance shopGold');wallet.append(E('span','','持有金幣'),E('strong','',gold.toLocaleString('zh-TW')));top.append(heading,wallet);root.append(top,E('p','shopHint','價格暫定，僅使用遊戲內免費取得的金幣。'));
 const inventory=E('div','shopInventory'),grid=E('div','shopGrid goldShopGrid');
 for(const [id,def] of Object.entries(GOLD_SHOP_ITEMS)){
  const stock=goldShopStock(p,t,id),max=goldShopMax(p,t,id);let qty=max?1:0;
  const item=E('div','shopItem shopTraitItem'),icon=E('div','shopTraitIcon'),symbol=E('span','goldItemSymbol '+id,def.icon);symbol.setAttribute('aria-hidden','true');icon.append(symbol);
  const info=E('div','shopItemInfo');info.append(E('strong','',def.name),E('small','','持有 '+stock.toLocaleString('zh-TW')+' '+def.unit),E('p','shopTraitEffect',def.description),E('div','shopPrice shopGold','單價 '+def.price+' 金幣'));
  const row=E('div','shopQuantity'),minus=E('button','','−'),num=E('input','goldShopQty'),plus=E('button','','+'),all=E('button','','最大'),total=E('div','shopPrice shopGold'),buy=E('button','shopTrade primary');
  minus.type=plus.type=all.type=buy.type='button';num.type='number';num.min=max?'1':'0';num.max=String(max);num.step='1';num.setAttribute('aria-label',def.name+' 購買數量');minus.setAttribute('aria-label',def.name+' 減少數量');plus.setAttribute('aria-label',def.name+' 增加數量');
  const refresh=()=>{num.value=String(qty);num.disabled=!max;minus.disabled=qty<=1;plus.disabled=qty>=max;all.disabled=!max||qty===max;total.textContent='合計 '+(qty*def.price).toLocaleString('zh-TW')+' 金幣';buy.disabled=!qty;buy.textContent=qty?'購買 '+qty.toLocaleString('zh-TW')+' '+def.unit:'無法購買'};
  num.onchange=()=>{const v=Number(num.value);qty=max?Math.max(1,Math.min(max,Number.isFinite(v)?Math.floor(v):1)):0;refresh()};minus.onclick=()=>{qty=Math.max(1,qty-1);refresh()};plus.onclick=()=>{qty=Math.min(max,qty+1);refresh()};all.onclick=()=>{qty=max;refresh()};
  buy.onclick=()=>{if(currentUser()?.id!==user.id||route().page?.id!=='shop'||qty<1||!buy.isConnected)return;buy.disabled=true;try{const r=commitGoldShopTrade(user,id,qty);renderGoldShop(user,r.ok?'已購買 '+def.name+' × '+r.qty.toLocaleString('zh-TW')+'，消耗 '+r.cost.toLocaleString('zh-TW')+' 金幣':r.error)}catch(e){renderGoldShop(user,'購買失敗：'+e.message)}};
  row.append(minus,num,plus,all);info.append(row,total,buy);item.append(icon,info);grid.append(item);refresh();
 }
 inventory.append(grid);root.append(inventory);inventory.scrollTop=scroll;
 const footer=E('div','shopFooter'),status=E('p','shopStatus',notice||'購買後立即入庫並自動儲存。');status.setAttribute('role','status');footer.append(status,E('p','shopHint','抽卡券可在招募時使用；突破材料可在正式角色養成頁使用。'));root.append(footer);
}

function shopMainTabs(user,active){
 const nav=document.createElement('nav');nav.className='shopMainTabs';nav.setAttribute('aria-label','商店分類');
 for(const [key,label] of [['gold','金幣商店'],['characters','角色碎片商店'],['traits','特質商店']]){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(active===key));
  b.onclick=()=>{if(currentUser()?.id!==user.id||route().page?.id!=='shop')return;if(key===active)return;if(key==='gold')renderGoldShop(user);else if(key==='traits')renderTraitShop(user);else renderShop(user)};
  nav.append(b);
 }return nav;
}


function renderTraitShop(user,notice=''){
 const root=$('shopPanel'),scroll=root.querySelector('.shopInventory')?.scrollTop||0;root.replaceChildren();
 const E=(tag,cls='',label='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=label;return el};
 root.append(shopMainTabs(user,'traits'));
 let data,gold;try{data=readTraits(user);gold=traitShopGold(data)}catch(e){root.append(E('p','shopStatus','特質商店讀取失敗：'+e.message));return}
 const valid=()=>currentUser()?.id===user.id&&route().page?.id==='shop';
 const top=E('div','shopTop'),heading=E('div');heading.append(E('h3','','特質商店'),E('p','','使用金幣直接購買指定特質，所有角色共用。'));
 const wallet=E('div','shopBalance shopGold');wallet.append(E('span','','持有金幣'),E('strong','',gold.toLocaleString('zh-TW')));top.append(heading,wallet);root.append(top,E('p','shopHint','目前每顆 '+TRAIT_SHOP_PRICE+' 金幣，價格暫定。'));
 const inventory=E('div','shopInventory'),grid=E('div','shopGrid');
 for(const [id,def] of Object.entries(TRAIT_DEFS)){
  const entry=data.inventory[id],type=TRAIT_TYPES.find(t=>t[0]===def.type),max=Math.min(10-entry.copies,Math.floor(gold/TRAIT_SHOP_PRICE));
  let qty=max>0?1:0;
  const item=E('div','shopItem shopTraitItem'),icon=E('div','shopTraitIcon');icon.append(traitRune(id));item.style.borderColor=(type?.[2]||'#83dfcc')+'66';
  const info=E('div','shopItemInfo'),name=E('strong','',def.name);name.style.color=type?.[2]||'#83dfcc';
  info.append(name,E('small','',(type?.[1]||'特質')+' · 持有 '+entry.copies+' / 10 · Lv.'+entry.level),E('p','shopTraitEffect',def.effect));
  const row=E('div','shopQuantity'),minus=E('button','','−'),num=E('span'),plus=E('button','','+'),all=E('button','','最大'),total=E('div','shopPrice shopGold'),buy=E('button','shopTrade primary');
  minus.type=plus.type=all.type=buy.type='button';minus.setAttribute('aria-label',def.name+' 減少數量');plus.setAttribute('aria-label',def.name+' 增加數量');all.setAttribute('aria-label',def.name+' 最大購買數量');
  const refresh=()=>{num.textContent=String(qty);minus.disabled=qty<=1;plus.disabled=qty>=max;all.disabled=!max||qty===max;total.textContent='消耗 '+(qty*TRAIT_SHOP_PRICE).toLocaleString('zh-TW')+' 金幣';buy.disabled=qty<=0;buy.textContent=entry.copies>=10?'已達持有上限':max<=0?'金幣不足':'購買 '+qty+' 顆'};
  minus.onclick=()=>{qty=Math.max(1,qty-1);refresh()};plus.onclick=()=>{qty=Math.min(max,qty+1);refresh()};all.onclick=()=>{qty=max;refresh()};
  buy.onclick=()=>{if(!valid()||qty<=0)return;buy.disabled=true;try{const result=commitTraitShopTrade(user,id,qty);renderTraitShop(user,result.ok?'已購買 '+def.name+' × '+result.qty+'，金幣 −'+result.cost:result.error)}catch(e){renderTraitShop(user,'購買失敗：'+e.message)}};
  row.append(minus,num,plus,all);info.append(row,total,buy);item.append(icon,info);grid.append(item);refresh();
 }
 inventory.append(grid);root.append(inventory);inventory.scrollTop=scroll;
 const footer=E('div','shopFooter'),status=E('p','shopStatus',notice||'購買完成後自動儲存至正式特質收藏。');status.setAttribute('role','status');footer.append(status,E('p','shopHint','每種特質最多持有 10 顆。金幣、角色碎片與特質養成材料各自獨立；初始測試金幣 '+TRAIT_SHOP_START_GOLD.toLocaleString('zh-TW')+'，正式取得方式待定。'));root.append(footer);
}

function renderShop(user,mode='sell',notice=''){
 const root=$('shopPanel'),scroll=root.querySelector('.shopInventory')?.scrollTop||0;root.replaceChildren();root.append(shopMainTabs(user,'characters'));
 const E=(tag,cls='',label='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=label;return el};
 let p,owned,balance;
 try{p=loadProgress(user);owned=ownedCharacters(user);balance=shopBalance(p)}catch(e){root.append(E('p','shopStatus','商店資料讀取失敗：'+e.message));return}
 const valid=()=>currentUser()?.id===user.id&&route().page?.id==='shop';
 const top=E('div','shopTop'),heading=E('div');heading.append(E('h3','','角色碎片商店'),E('p','','出售重複角色，或兌換已持有角色的附加素材。'));
 const wallet=E('div','shopBalance');wallet.append(E('span','','持有碎片'),E('strong','',balance.toLocaleString('zh-TW')));top.append(heading,wallet);root.append(top);
 const tabs=E('div','shopTabs');
 for(const [key,label] of [['sell','出售重複角色'],['buy','兌換重複角色']]){
  const b=E('button','',label);b.type='button';b.setAttribute('aria-pressed',String(mode===key));b.onclick=()=>{if(valid())renderShop(user,key)};tabs.append(b);
 }root.append(tabs);
 const inventory=E('div','shopInventory'),grid=E('div','shopGrid');
 const chars=CHARACTER_CATALOG.filter(c=>owned.includes(c.id)&&shopQuote(c,mode)!==null);
 for(const c of chars){
  const state=additionalState(p,c.id),price=shopQuote(c,mode),style=rarityStyle(c);
  const item=E('div','shopItem'),artBox=E('div','shopArt'),art=createRarityArt(c,'','shop-'+mode);
  item.style.borderColor=style.edge+'66';
  if(art)artBox.append(art);else{const img=E('img');img.src=c.fullPortrait||c.portrait;img.alt=c.name;artBox.append(img)}
  const info=E('div','shopItemInfo'),name=E('strong','',c.name);name.style.color=style.bright;
  info.append(name,E('small','',style.label+' · 重複卡 '+state.copies.toLocaleString('zh-TW')+' 張'),E('small','','已解鎖附加 '+state.rank+' / 5'));
  const max=mode==='sell'?state.copies:Math.min(Math.floor(balance/price),Number.MAX_SAFE_INTEGER-state.copies);
  let qty=max>0?1:0;
  const row=E('div','shopQuantity'),minus=E('button','','−'),num=E('span','',''),plus=E('button','','+'),all=E('button','','最大');
  minus.type=plus.type=all.type='button';minus.setAttribute('aria-label',c.name+' 減少數量');plus.setAttribute('aria-label',c.name+' 增加數量');all.setAttribute('aria-label',c.name+' 最大交易數量');
  const total=E('div','shopPrice'),trade=E('button',mode==='buy'?'shopTrade primary':'shopTrade');
  trade.type='button';
  const refresh=()=>{num.textContent=qty.toLocaleString('zh-TW');minus.disabled=qty<=1;plus.disabled=qty>=max;all.disabled=!max||qty===max;total.textContent=(mode==='sell'?'獲得 ':'消耗 ')+(price*qty).toLocaleString('zh-TW')+' 碎片';trade.disabled=qty<=0;trade.textContent=max===0?(mode==='sell'?'無重複卡可出售':'碎片不足或已達上限'):(mode==='sell'?'出售 ':'兌換 ')+qty.toLocaleString('zh-TW')+' 張'};
  minus.onclick=()=>{qty=Math.max(1,qty-1);refresh()};plus.onclick=()=>{qty=Math.min(max,qty+1);refresh()};all.onclick=()=>{qty=max;refresh()};
  trade.onclick=()=>{if(!valid()||qty<=0)return;trade.disabled=true;try{
   const result=commitShopTrade(user,c.id,mode,qty);
   renderShop(user,mode,result.ok?(mode==='sell'?'已出售 ':'已兌換 ')+c.name+' × '+result.qty+'，碎片 '+(mode==='sell'?'+':'−')+result.amount:result.error);
  }catch(e){renderShop(user,mode,'交易失敗：'+e.message)}};
  row.append(minus,num,plus,all);info.append(E('small','',mode==='sell'?'單張收購 '+price+' 碎片':'單張兌換 '+price+' 碎片'),row,total,trade);item.append(artBox,info);grid.append(item);refresh();
 }
 if(!chars.length)grid.append(E('p','shopHint','目前沒有可交易的已持有角色。'));
 inventory.append(grid);root.append(inventory);inventory.scrollTop=scroll;
 const footer=E('div','shopFooter'),status=E('p','shopStatus',notice||'交易完成後自動儲存。');status.setAttribute('role','status');footer.append(status,E('p','shopHint','僅可出售未使用的重複卡；本體、附加階級、培養與編隊不受影響。兌換固定價格，不消耗現金。'));root.append(footer);
}

