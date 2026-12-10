/* 大聖新版厚塗素材：繪圖專用，保留舊版及原戰鬥判定。 */
window.WukongArt=(()=>{
 const names=['walk','attack','dodge','skill','staff','seaCast','seaStaff','bind','clone','giant'],dir='assets/characters/sun_wukong_great_sage/thick/',key='bd-wukong-art-mode-v1';
 let images={},mode='classic',ready=false,busy=false,status='讀取素材中';
 try{mode=localStorage.getItem(key)==='thick'?'thick':'classic'}catch{}
 const $=id=>document.getElementById(id);
 function active(){return ready&&mode==='thick'}
 function refresh(){$('wukongArtButton').textContent=active()?'大聖：新版':'大聖：原版';$('wukongArtStatus').textContent=status+'｜目前：'+(active()?'厚塗版':'原版');$('wukongArtClassic').disabled=mode==='classic';$('wukongArtThick').disabled=!ready||active()||busy}
 function setMode(v){mode=v==='thick'&&ready?'thick':'classic';try{localStorage.setItem(key,mode)}catch{}refresh()}
 function db(){return new Promise((resolve,reject)=>{const q=indexedDB.open('bd-wukong-art-v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('packs');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
 async function storage(write,pack){const d=await db();try{return await new Promise((resolve,reject)=>{const tx=d.transaction('packs',write?'readwrite':'readonly'),st=tx.objectStore('packs'),r=write?st.put(pack,'active'):st.get('active');tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{d.close()}}
 function decode(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.naturalWidth===4096&&im.naturalHeight===512?resolve(im):reject(Error('素材尺寸不符'));im.onerror=()=>reject(Error('圖片載入失敗'));im.src=src})}
 async function load(p){if(p&&(p.schema!==1||p.frames!==8||p.cell!==512||!p.images))throw Error('素材包版本不符');const pairs=await Promise.all(names.map(async n=>{const src=p?p.images[n]:dir+n+'.webp';if(p&&(!/^data:image\/(?:webp|png);base64,/.test(src||'')||src.length>6000000))throw Error('缺少或不支援 '+n);return [n,await decode(src)]}));images=Object.fromEntries(pairs);ready=true}
 function paint(ctx,name,frame,x,y,size,facing=1,anchor='feet'){if(!active()||!images[name])return false;const i=Math.max(0,Math.min(7,Math.floor(frame)||0));ctx.save();ctx.translate(x,y);ctx.scale(facing<0?-1:1,1);ctx.imageSmoothingEnabled=true;const top=anchor==='center'?-size/2:anchor==='ground'?-size*464/512:-size*464/512+size*.12;ctx.drawImage(images[name],i*512,0,512,512,-size/2,top,size,size);ctx.restore();return true}
 function init(){const dlg=$('wukongArtDialog');$('wukongArtButton').onclick=()=>{refresh();dlg.showModal()};$('wukongArtClose').onclick=()=>dlg.close();$('wukongArtClassic').onclick=()=>setMode('classic');$('wukongArtThick').onclick=()=>setMode('thick');
 $('wukongArtFile').onchange=async e=>{const file=e.target.files?.[0];if(!file||busy)return;e.target.value='';if(file.size>50000000){status='素材包太大';refresh();return}busy=true;status='讀取素材中';refresh();try{const p=JSON.parse(await file.text());await load(p);status='新版十組動畫已載入';setMode('thick');try{await storage(true,p);status='新版十組動畫已保存於本機'}catch{status='已載入；保存失敗，重新開啟需再匯入'}}catch(e){status='匯入失敗：'+e.message}finally{busy=false;refresh()}};
 busy=true;refresh();(async()=>{try{let p;try{p=await storage(false)}catch{}if(p){try{await load(p)}catch{await load(null)}}else await load(null);status='新版十組動畫已載入'}catch{status='未有新版素材，請匯入 JSON；原版可正常使用'}finally{busy=false;refresh()}})()}
 return {init,active,paint};
})();
