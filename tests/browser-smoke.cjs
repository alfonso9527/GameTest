'use strict';
// 真正 Chromium 測試：只使用隔離虛構帳號，測試不會碰玩家存檔。
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const server=http.createServer(async(req,res)=>{
 try{
  const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!p.startsWith(root+path.sep))throw Error('非法路徑');
  const body=await fs.readFile(p);res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store'});res.end(body);
 }catch{res.writeHead(404);res.end()}
});
async function run(){
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const base='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true});
 try{
  for(const mobile of [false,true]){
   const context=await browser.newContext(mobile?{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:1440,height:900}});
   try{
    await context.addInitScript(()=>{
     if(sessionStorage.getItem('bd-smoke-initialized'))return;
     sessionStorage.setItem('bd-smoke-initialized','1');
     const user={id:'smoke-fixture',name:'fixture'},W='sun_wukong_great_sage',K='kyle',id=user.id;
     localStorage.setItem('bd-local-accounts-v1',JSON.stringify([user]));
     sessionStorage.setItem('bd-local-session-v1',id);
     localStorage.setItem('bd-owned-characters-v1:'+id,JSON.stringify([W,K]));
     localStorage.setItem('bd-test-wukong-granted-v1:'+id,'1');
     localStorage.setItem('bd-test-kyle-granted-v1:'+id,'1');
     localStorage.setItem('bd-cultivation-v1:'+id,JSON.stringify({schema:2,materials:30,characters:{[W]:{level:120,tier:4},[K]:{level:120,tier:4}},additional:{[W]:{rank:1,slots:{U:{id:K,skillKey:'K'}}}}}));
     localStorage.setItem('bd-squad-v1:'+id,JSON.stringify([W,K,null,null,null,null]));
    });
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400&&/\.(js|css)(?:\?|$)/.test(r.url()))errors.push(r.status()+' '+r.url())});
    await page.goto(base+'stage-select.html?v=37');
    await page.locator('.stageCard a').first().click();
    await page.locator('#squadGuardDialog[open]').waitFor({state:'visible'});
    assert.match(await page.locator('#squadGuardDialog').innerText(),/凱爾/);
    await page.locator('#squadGuardDialog button').click();
    await page.waitForURL('**/index.html?v=1.26#squad');
    await page.locator('#squadPanel:not([hidden]) .squadSlot').first().waitFor({state:'visible'});
    assert.equal(await page.locator('.squadSlots .squadAttachmentConflict').count(),1);
    // 移除來源後應立即取消警示且保存原宿主。
    await page.locator('.squadSlot').nth(1).locator('.squadSlotLabel button').click();
    await page.waitForFunction(()=>document.querySelectorAll('.squadSlots .squadAttachmentConflict').length===0);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('bd-squad-v1:smoke-fixture'))),['sun_wukong_great_sage',null,null,null,null,null]);
    // 驗證拆出的四個 UI script 及主要養成頁可正常執行。
    for(const [route,id] of [['shop','shopPanel'],['warehouse','warehousePanel'],['recruit','recruitPanel'],['training','trainingCollection']]){
     await page.goto(base+'index.html?v=1.26#'+route);
     await page.locator('#'+id+':not([hidden])').waitFor({state:'visible'});
     assert.ok((await page.locator('#'+id).innerText()).trim().length>0,route+' 無內容');
    }
    await page.goto(base+'game.html?v=8.14&stage=TD-01');
    await page.waitForFunction(()=>typeof roster!=='undefined'&&Array.isArray(roster)&&battleSquad.length===1);
    assert.equal(await page.locator('#squadGuardDialog[open]').count(),0);
    await page.evaluate(()=>{window.__smokeEvents=[];for(const type of ['deployment','battleStart','enemySpawned'])battleRuntime.on(type,e=>window.__smokeEvents.push(e));});
    // 使用正式部署接口驗證已抽離的地形。此處不測滑鼠拖曳手勢。
    assert.equal(await page.evaluate(()=>deployCharacter(5,{x:entry[0]*W+W/2,y:entry[1]*H+H/2})),true);
    await page.locator('#start').click();
    await page.waitForFunction(()=>phase===true&&wave===1);
    await page.waitForFunction(()=>window.__smokeEvents.some(e=>e.type==='enemySpawned'));
    const trace=await page.evaluate(()=>({events:window.__smokeEvents,heroId:hero.entityId,ids:roster.map(x=>x.entityId)}));
    assert.equal(new Set(trace.ids).size,trace.ids.length);assert.equal(trace.events[0].type,'deployment');assert.equal(trace.events[0].entityId,trace.heroId);assert.equal(trace.events[1].type,'battleStart');assert.ok(trace.events.some(e=>e.type==='enemySpawned'&&!trace.ids.includes(e.entityId)));
    // 運行正式 app 適配器，隔離虛構敵人，不寫入戰鬥結算。
    const mechanics=await page.evaluate(()=>{const e={rank:'normal',hp:10000,weaknessInitial:1,weaknessRemaining:1,concealed:false},u=hero,old=u.hp,shield=u.diamondShield;const dealt=dealEnemyDamage(u,e,1);const x={hp:100,bindUntil:clock+10};BDBattleStatus.bind(x,clock,3,'extend');return {dealt,hp:e.hp,heroUnchanged:u.hp===old&&u.diamondShield===shield,bind:x.bindUntil>=clock+9,modules:!!(BDBattleDamage&&BDBattleWeakness&&BDBattleShield&&BDBattleStatus)}});
    assert.equal(mechanics.hp,0);assert.equal(mechanics.dealt,10000);assert.ok(mechanics.heroUnchanged&&mechanics.bind&&mechanics.modules);
    assert.deepEqual(errors,[],'頁面執行錯誤');
    console.log('PASS '+(mobile?'mobile landscape':'desktop')+'：選關阻擋、紅框、編隊保存、四個大廳頁、戰鬥部署與開始');
   }finally{await context.close()}
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
