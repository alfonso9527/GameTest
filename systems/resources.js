/* 共用資源查詢及安全整數加法；保留既有預設值與存檔格式。 */
(function(root){
'use strict';
const TRAIT_SHOP_START_GOLD=1000;
function recruitTickets(raw){
 const n=raw?.recruitTickets??0;
 if(!Number.isSafeInteger(n)||n<0)throw Error('抽卡券資料格式錯誤');
 return n;
}
function shopBalance(p){
 const value=p.characterShards??0;
 if(!Number.isSafeInteger(value)||value<0)throw Error('角色碎片資料格式錯誤');
 return value;
}
function traitShopGold(raw){
 const gold=raw?.gold??TRAIT_SHOP_START_GOLD;
 if(!Number.isSafeInteger(gold)||gold<0)throw Error('金幣資料格式錯誤');
 return gold;
}
function amount(value,fallback,label){
 const n=value===undefined?fallback:value;
 if(!Number.isSafeInteger(n)||n<0)throw Error(label+'存檔格式錯誤');
 return n;
}
function add(value,delta,fallback,label){
 const n=amount(value,fallback,label)+delta;
 if(!Number.isSafeInteger(n))throw Error(label+'數量已達上限');
 return n;
}

root.BDResources=Object.freeze({recruitTickets,shopBalance,traitShopGold,amount,add});
})(globalThis);
