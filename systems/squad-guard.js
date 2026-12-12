/* 共用正式編隊驗證及遮罩；不改寫存檔。 */
(function(root){
'use strict';
const lobby='index.html?v=1.23#squad';
function read(user,store=root.localStorage){
 if(!user?.id)return {owned:[],squad:[],conflicts:[],empty:true};
 const registry=root.BDCharacters,shared=root.CultivationStats;
 const raw=store.getItem('bd-owned-characters-v1:'+user.id),saved=raw===null?registry.ready().starters:JSON.parse(raw);
 const rawSquad=store.getItem('bd-squad-v1:'+user.id),slots=rawSquad===null?[]:JSON.parse(rawSquad);
 if(!Array.isArray(saved)||!Array.isArray(slots))throw Error('編隊或收藏資料格式錯誤');
 const owned=[...new Set(saved.filter(id=>registry.get(id)))],squad=[...new Set(slots.slice(0,6).filter(id=>owned.includes(id)))];
 return {owned,squad,conflicts:root.BDAttachmentSkills.squadConflicts(shared.loadProgress(user),owned,squad,shared.characterProgress),empty:squad.length===0};
}
function label(c){const name=id=>root.BDCharacters.get(id)?.catalog?.name||id;return name(c.host)+'（'+c.key+' 槽）← '+name(c.source)+'（附加來源）'}
function issue(user){try{const r=read(user);return r.conflicts.length?{title:'編隊附加衝突',conflicts:r.conflicts,message:'附加來源角色不能與宿主同隊。請調整編隊或解除附加後再進入作戰。'}:r.empty?{title:'尚未設定出戰編隊',conflicts:[],message:'請先編入至少一名出戰角色。'}:null}catch(e){return {title:'無法讀取編隊',conflicts:[],message:e.message||'請返回編隊檢查資料。'}}}
function show({title='編隊附加衝突',conflicts=[],message='請先解除附加或移出其中一名角色。',confirmText='確認',onConfirm=()=>{}}={}){
 const d=root.document,old=d.getElementById('squadGuardDialog');if(old?.open)return false;if(old)old.remove();
 const dialog=d.createElement('dialog');dialog.id='squadGuardDialog';dialog.setAttribute('aria-labelledby','squadGuardTitle');
 const make=(tag,cls,txt)=>{const e=d.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const h=make('h2','guardTitle',title);h.id='squadGuardTitle';dialog.append(h,make('p','guardMessage',message));
 if(conflicts.length){const list=make('ul','guardList','');for(const c of conflicts)list.append(make('li','',label(c)));dialog.append(list)}
 const button=make('button','guardConfirm',confirmText);button.type='button';dialog.append(button);
 dialog.addEventListener('cancel',e=>e.preventDefault());button.onclick=()=>{dialog.close();dialog.remove();onConfirm()};
 d.body.append(dialog);if(typeof dialog.showModal==='function'){dialog.showModal();button.focus()}else{dialog.remove();root.alert(title+'\n'+message+'\n'+conflicts.map(label).join('\n'));onConfirm()}return true;
}
function block(problem,{returnToSquad=true}={}){if(!problem)return false;show({...problem,confirmText:returnToSquad?'確認，前往編隊':'確認',onConfirm:returnToSquad?()=>root.location.assign(lobby):()=>{}});return true}
root.BDSquadGuard=Object.freeze({read,label,issue,show,block,lobby});
})(globalThis);
