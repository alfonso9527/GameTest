'use strict';
// 過渡期介面模組：依賴大廳 app 的共用狀態，後續改以明確 context 注入。
function renderSquad(user,selected=null,notice='',attemptConflicts=[]){
 const root=$('squadPanel'),oldScroll=root.querySelector('.squadInventory')?.scrollTop||0;root.replaceChildren();
 const E=(tag,cls='',label='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=label;return el};
 let owned,slots,p;
 try{owned=ownedCharacters(user);slots=loadSquad(user,owned);p=loadProgress(user)}catch(e){root.append(E('p','squadStatus','編隊資料讀取失敗：'+e.message));return}
 const valid=()=>currentUser()?.id===user.id&&route().page?.id==='squad';
 const save=(next,msg)=>{if(!valid()||!next)return;try{const latestOwned=ownedCharacters(user),latest=loadProgress(user),before=loadSquad(user,latestOwned),candidate=normalizeSquad(next,latestOwned),conflicts=BDAttachmentSkills.newSquadConflicts(latest,latestOwned,before,candidate,characterProgress);if(conflicts.length){renderSquad(user,selected,'不能編入：'+conflicts.map(squadConflictLabel).join('；'),conflicts);BDSquadGuard.show({title:'無法編入角色',conflicts,message:'這些角色存在附加關係，不能同時出戰。請先解除附加或移出另一名角色。'});return}localStorage.setItem(SQUAD_STORE+user.id,JSON.stringify(candidate));renderSquad(user,null,msg)}catch(e){renderSquad(user,selected,'儲存失敗：'+e.message)}};
 const place=(id,i)=>{if(!valid())return;save(placeSquad(loadSquad(user,owned),id,i,owned),'已儲存編隊')};
 const remove=i=>{if(!valid())return;save(removeSquad(loadSquad(user,owned),i,owned),'已移除角色')};
 const chars=CHARACTER_CATALOG.filter(c=>owned.includes(c.id)),byId=Object.fromEntries(chars.map(c=>[c.id,c])),existingConflicts=BDAttachmentSkills.squadConflicts(p,owned,slots,characterProgress),highlightSources=new Set([...existingConflicts,...attemptConflicts].map(x=>x.source));
 let dragging=null;
 const head=E('div','squadHead'),title=E('h3','','出戰編隊'),count=E('span','squadCount',slots.filter(Boolean).length+' / 6');head.append(title,count);root.append(head);
 root.append(E('p','squadHint','拖曳角色至上方欄位，或先點選角色再點選欄位。已編入的角色可交換位置，按 × 移除。同隊角色不可互為附加來源。'));
 function card(c,instance){
  const b=E('button','squadCardBody filled rarity'+(c.rarity||'N')+(selected===c.id?' selected':''));b.type='button';if(highlightSources.has(c.id)){b.classList.add('squadAttachmentConflict');b.title='附加來源衝突：請調整編隊'}b.setAttribute('aria-label',c.name+'，選擇編隊角色'+(highlightSources.has(c.id)?'，附加來源衝突':''));
  let level='';try{const cp=characterProgress(p,c.id);level='Lv. '+cp.level+' · 第 '+cp.tier+' 階'}catch{}
  const art=createRarityArt(c,level,instance);
  if(art)b.append(art);else{const img=E('img');img.src=c.fullPortrait||c.portrait;img.alt=c.name;img.style.cssText='width:100%;height:100%;object-fit:contain;pointer-events:none';b.append(img)}
  b.draggable=true;b.ondragstart=e=>{dragging=c.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',c.id);b.classList.add('selected')};b.ondragend=()=>{dragging=null;root.querySelectorAll('.dropTarget').forEach(el=>el.classList.remove('dropTarget'));b.classList.toggle('selected',selected===c.id)};
  return b;
 }
 const sc=E('div','squadTop'),grid=E('div','squadSlots');
 slots.forEach((id,i)=>{
  const item=E('div','squadSlot'),label=E('div','squadSlotLabel');label.append(E('span','','位置 '+String(i+1).padStart(2,'0')));
  if(id){const x=E('button','','×');x.type='button';x.setAttribute('aria-label','移除 '+byId[id].name);x.onclick=()=>remove(i);label.append(x)}
  const b=id?card(byId[id],'squad-slot-'+i):E('button','squadCardBody');b.type='button';
  if(!id){b.setAttribute('aria-label','空編隊位置 '+(i+1));const empty=E('span','squadEmpty');empty.append(E('strong','','＋'),E('span','','拖入角色'));b.append(empty)}
  b.onclick=()=>{if(!valid())return;if(selected&&selected!==id){place(selected,i);return}if(id)renderSquad(user,selected===id?null:id,selected===id?'已取消選擇':'已選擇 '+byId[id].name+'，請點選目標位置');else renderSquad(user,null,'請先從下方選擇角色')};
  b.ondragover=e=>{if(dragging){e.preventDefault();e.dataTransfer.dropEffect='move';b.classList.add('dropTarget')}};
  b.ondragleave=()=>b.classList.remove('dropTarget');
  b.ondrop=e=>{e.preventDefault();b.classList.remove('dropTarget');const id=dragging||e.dataTransfer.getData('text/plain');dragging=null;if(owned.includes(id))place(id,i)};
  item.append(label,b);grid.append(item);
 });sc.append(grid);root.append(sc);
 const tools=E('div','squadTools'),clear=E('button','','清空編隊'),cancel=E('button','','取消選擇'),launch=E('a','btn primary','使用編隊進入作戰');
 clear.type=cancel.type='button';clear.disabled=!slots.some(Boolean);cancel.disabled=!selected;
 clear.onclick=()=>save(Array(6).fill(null),'已清空編隊');cancel.onclick=()=>renderSquad(user,null,'已取消選擇');
 launch.href='stage-select.html?v=35';launch.onclick=e=>{const problem=BDSquadGuard.issue(user);if(problem){e.preventDefault();BDSquadGuard.block(problem,{returnToSquad:false})}};tools.append(clear,cancel,launch);root.append(tools,E('p','squadStatus',notice||(existingConflicts.length?'舊裝配衝突：'+existingConflicts.map(squadConflictLabel).join('；')+'。目前禁止出戰，請移除紅框來源角色或解除附加。':'編隊變更自動儲存。')));
 const poolHead=E('div','squadHead');poolHead.append(E('h3','','已持有角色'),E('span','squadCount',chars.length+' 名'));root.append(poolHead);
 const poolScroll=E('div','squadInventory'),pool=E('div','squadOwned');
 for(const c of chars){const idx=slots.indexOf(c.id),item=E('div','squadPoolCard'+(idx>=0?' inSquad':'')),b=card(c,'squad-pool');b.onclick=()=>{if(valid())renderSquad(user,selected===c.id?null:c.id,selected===c.id?'已取消選擇':'已選擇 '+c.name+'，請點選上方位置')};item.append(b,E('span','squadAssigned',highlightSources.has(c.id)?'附加來源衝突':idx>=0?'已編入位置 '+(idx+1):BDAttachmentSkills.newSquadConflicts(p,owned,slots,[...slots,c.id],characterProgress).length?'附加衝突（需調整編隊）':'可編入'));pool.append(item)}
 poolScroll.append(pool);root.append(poolScroll);poolScroll.scrollTop=oldScroll;
}


