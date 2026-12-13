/* 地形與碰撞：注入本場地圖，不依賴 DOM 或角色索引。 */
(function(root){
'use strict';
function create({ground,MAP_WIDTH,MAP_HEIGHT,PLAYER_RADIUS,entry,clamp}){
function roadAt(x,y){return Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<MAP_WIDTH&&y>=0&&y<MAP_HEIGHT&&ground.has(Math.floor(x/90)+','+Math.floor(y/90))}
function walkable(x,y,r=PLAYER_RADIUS){
 if(!roadAt(x,y)||x-r<0||x+r>MAP_WIDTH||y-r<0||y+r>MAP_HEIGHT)return false;
 for(let ty=Math.floor((y-r)/90);ty<=Math.floor((y+r)/90);ty++)for(let tx=Math.floor((x-r)/90);tx<=Math.floor((x+r)/90);tx++){
  if(ground.has(tx+','+ty))continue;
  const nx=clamp(x,tx*90,(tx+1)*90),ny=clamp(y,ty*90,(ty+1)*90);
  if((x-nx)**2+(y-ny)**2<r*r)return false;
 }
 return true;
}
function valid(p){return !!p&&walkable(p.x,p.y)}
function moveOnTerrain(u,dx,dy){
 if(!walkable(u.x,u.y)){u.x=u.safeX;u.y=u.safeY;if(!walkable(u.x,u.y)){u.x=entry[0]*90+45;u.y=entry[1]*90+45}}
 const ox=u.x,oy=u.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2));
 for(let i=0;i<n;i++){
  const x=u.x+dx/n,y=u.y+dy/n;
  if(walkable(x,y)){u.x=x;u.y=y}
  else{if(walkable(x,u.y))u.x=x;if(walkable(u.x,y))u.y=y}
 }
 if(!walkable(u.x,u.y)){u.x=ox;u.y=oy}
 u.safeX=u.x;u.safeY=u.y;
 return Math.hypot(u.x-ox,u.y-oy)>0.001;
}

return Object.freeze({roadAt,walkable,valid,moveOnTerrain});
}
root.BDBattleTerrain=Object.freeze({create});
})(globalThis);
