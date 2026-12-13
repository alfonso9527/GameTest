/* 只負責選幀，播放時間及原素材不變。 */
(function(root){
'use strict';
function spriteFrame(a,elapsed){const n=Math.max(0,Math.floor(elapsed*a.fps));return a.loop?n%a.frames:Math.min(n,a.frames-1)}

root.BDAnimationFrame=Object.freeze({spriteFrame});
})(globalThis);
