/* 保留原 0.05 秒 frame cap 與 12% 子彈時間。 */
(function(root){
'use strict';
function createFrameClock(start){let last=start;return Object.freeze({step(now){const dt=Math.min(.05,(now-last)/1000);last=now;return dt}})}
function scale({giant,tactical,drag,selected,kyleBullet,speed,bullet=.12}){return giant||tactical||drag||selected||kyleBullet?bullet:speed}
function selfScale(options){return options.kyleBullet&&!options.tactical&&!options.drag&&!options.selected?options.speed:scale(options)}
function remaining(readyAt,now){return Math.max(0,readyAt-now)}
root.BDBattleClock=Object.freeze({createFrameClock,scale,selfScale,remaining});
})(globalThis);
