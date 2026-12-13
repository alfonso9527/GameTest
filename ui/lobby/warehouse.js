'use strict';
function renderWarehouse(user){
 if(!user||currentUser()?.id!==user.id)return;
 const root=$('warehousePanel'),oldScroll=root.querySelector('.warehouseList')?.scrollTop||0;
 if(warehouseSelection.userId!==user.id)warehouseSelection={userId:user.id,category:'all',itemId:null};
 const E=(tag,cls='',label='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=label;return el};
 let items;
 try{items=warehouseItems(loadProgress(user),readTraits(user))}catch(e){root.replaceChildren(E('p','warehouseEmpty','倉庫資料讀取失敗：'+e.message));return}
 const view=warehouseView(items,warehouseSelection.category,warehouseSelection.itemId);
 warehouseSelection.category=view.category;warehouseSelection.itemId=view.selected?.id||null;
 root.replaceChildren();
 const top=E('div','warehouseHeader');top.append(E('strong','','帳號共用倉庫'),E('span','','持有 '+items.filter(i=>i.quantity>0).length+' 種資源與道具'));root.append(top);
 const tabs=E('nav','warehouseTabs');tabs.setAttribute('aria-label','倉庫道具分類');
 for(const [key,label] of WAREHOUSE_CATEGORIES){
  const button=E('button','',label);button.type='button';button.setAttribute('aria-pressed',String(view.category===key));
  button.onclick=()=>{if(currentUser()?.id!==user.id||route().page?.id!=='warehouse')return;warehouseSelection.category=key;warehouseSelection.itemId=null;renderWarehouse(user);const list=root.querySelector('.warehouseList');if(list)list.scrollTop=0};tabs.append(button);
 }root.append(tabs);
 const icon=item=>{const el=E('div','warehouseIcon');el.style.setProperty('--item-color',item.color);el.setAttribute('aria-hidden','true');
  if(item.traitId)el.append(traitRune(item.traitId));else if(item.portrait){const img=E('img');img.alt='';img.src=item.portrait;img.onerror=()=>{el.replaceChildren(E('span','',item.icon))};el.append(img)}else el.textContent=item.icon;
  return el;
 };
 const body=E('div','warehouseBody'),list=E('div','warehouseList'),grid=E('div','warehouseGrid'),detail=E('div','warehouseDetail');list.tabIndex=0;list.setAttribute('role','region');list.setAttribute('aria-label','倉庫道具列表，可上下捲動');detail.tabIndex=0;detail.setAttribute('role','region');detail.setAttribute('aria-label','道具詳細資料');
 for(const item of view.visible){
  const card=E('button','warehouseItem');card.type='button';card.setAttribute('aria-pressed',String(view.selected?.id===item.id));card.setAttribute('aria-label',item.name+'，持有 '+item.quantity+' '+item.unit);
  card.append(icon(item),E('strong','',item.name),E('small','','× '+item.quantity.toLocaleString('zh-TW')));
  card.onclick=()=>{if(currentUser()?.id!==user.id||route().page?.id!=='warehouse')return;warehouseSelection.itemId=item.id;renderWarehouse(user);const selected=root.querySelector('.warehouseItem[aria-pressed="true"]');if(selected)selected.focus({preventScroll:true})};grid.append(card);
 }
 if(!view.visible.length)grid.append(E('p','warehouseEmpty','目前沒有此分類的道具。'));
 list.append(grid);
 if(view.selected){
  const item=view.selected,head=E('div','warehouseDetailHead'),text=E('div');text.append(E('small','',WAREHOUSE_CATEGORIES.find(([id])=>id===item.category)?.[1]||''),E('h3','',item.name));head.append(icon(item),text);detail.append(head,E('small','','持有數量'),E('div','warehouseDetailCount',item.quantity.toLocaleString('zh-TW')+' '+item.unit));
  if(item.level!==undefined)detail.append(E('p','','特質等級：Lv.'+item.level));
  for(const [label,value] of [['道具說明',item.description],['取得方式',item.source],['使用途徑',item.usage]])detail.append(E('small','',label),E('p','',value));
 }else detail.append(E('p','warehouseEmpty','取得道具後，即可於此查看詳細資訊。'));
 body.append(list,detail);root.append(body,E('p','warehouseNote','道具自動堆疊，無格數限制。倉庫僅供查看，購買及消耗仍由原系統處理。'));list.scrollTop=oldScroll;
}
function refreshOpenWarehouse(){
 const state=route();if(state.user&&state.page?.id==='warehouse'&&!$('warehousePanel').hidden)renderWarehouse(state.user);
}
