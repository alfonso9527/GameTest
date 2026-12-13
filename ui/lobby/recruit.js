'use strict';
function renderRecruit(user,results=[],status=''){
 const root=$('recruitPanel');root.replaceChildren();
 const E=(tag,cls='',label='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=label;return el};
 let gold,traits,tickets;try{loadProgress(user);traits=readTraits(user);gold=traitShopGold(traits);tickets=recruitTickets(traits)}catch(e){root.append(E('p','recruitStatus','招募資料讀取失敗：'+e.message));return}
 const catalog=Object.fromEntries(CHARACTER_CATALOG.map(c=>[c.id,c]));
 const header=E('div','recruitHeader'),heading=E('div');heading.append(E('h3','','角色招募 · 測試卡池'),E('p','recruitHint','優先使用抽卡券，不足的張數以免費遊戲金幣支付；不涉及現金。原卡池機率維持不變。'));header.append(heading,E('span','recruitRemaining','金幣 '+gold.toLocaleString('zh-TW')+' ｜ 抽卡券 '+tickets.toLocaleString('zh-TW')));root.append(header);
 const main=E('div','recruitMain'),display=E('div','recruitResult');
 if(results.length===10){
  display.classList.add('recruitBatch');const grid=E('div','recruitBatchGrid');
  display.append(E('p','recruitResultText','十連抽結果 · '+results.filter(r=>!r.duplicate).length+' 名新角色'));
  results.forEach((r,i)=>{const c=catalog[r.id],item=E('div','recruitBatchItem'),art=createRarityArt(c,'','recruit-batch-'+i);if(art)item.append(art);item.append(E('small',r.duplicate?'':'newCharacter',r.duplicate?'副本 +1':'新角色'));grid.append(item)});display.append(grid);
 }else if(results.length===1&&catalog[results[0].id]){
  const result=results[0];
  const c=catalog[result.id],art=createRarityArt(c,'','recruit-result');if(art)display.append(art);
  display.append(E('p','recruitResultText',result.duplicate?'取得 '+c.name+' · 附加素材 +1':'取得新角色：'+c.name));
 }else{display.append(E('h3','','角色招募'),E('p','recruitResultText','選擇單抽或十連抽，顯示本次取得角色。'))}
 const pool=E('div','recruitPool');pool.append(E('h4','','稀有度機率（基礎 → 目前）'));
 for(const row of effectiveRecruitRates()){
  const style=CARD_RARITY_STYLES[row.key],chars=CHARACTER_CATALOG.filter(c=>c.rarity===row.key),line=E('div','recruitRateRow'),label=E('strong','',style.label),rate=E('span','',row.baseRate+'% → '+row.rate+'%');
  label.style.color=style.bright;line.append(label,rate,E('span','',chars.length?chars.length+' 名角色':'併入 '+CARD_RARITY_STYLES[row.mergedInto].label));pool.append(line);
  const grid=E('div','recruitPoolGrid');
  for(const c of chars){const item=E('div','recruitPoolItem'),art=createRarityArt(c,'','recruit-pool');if(art)item.append(art);item.append(E('span','',c.name));grid.append(item)}
  if(chars.length)pool.append(grid);
 }main.append(display,pool);root.append(main);
 const one=recruitPayment(traits,1),batch=recruitPayment(traits,10);
 const actions=E('div','recruitActions'),draw=E('button','primary','單抽 · '+recruitPaymentLabel(one)),ten=E('button','primary','十連抽 · '+recruitPaymentLabel(batch)),back=E('button','','查看角色收藏');
 draw.type=ten.type=back.type='button';draw.disabled=!one.ready;ten.disabled=!batch.ready;
 let busy=false;const submit=(count,quote)=>{if(busy||currentUser()?.id!==user.id||route().page?.id!=='recruit')return;busy=true;draw.disabled=ten.disabled=true;try{const result=claimRecruitGold(user,count,quote);refreshHeaderGold(user);renderRecruit(user,result.results,'已保存 '+count+' 張角色卡，消耗 '+recruitPaymentLabel(result))}catch(e){refreshHeaderGold(user);renderRecruit(user,[],'取得失敗：'+e.message)}};
 draw.onclick=()=>submit(1,one);ten.onclick=()=>submit(10,batch);back.onclick=()=>go('training');const note=E('p','recruitStatus',status||(!one.ready?'抽卡券及金幣不足。':'抽卡券優先，費用如按鈕所示，十連無額外保底。'));note.setAttribute('role','status');actions.append(draw,ten,back,note);root.append(actions);
}


