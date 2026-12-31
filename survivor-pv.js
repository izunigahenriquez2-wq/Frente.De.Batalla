/* Survivor: decorado del Bosque Verde (set "pixel 16 woods") y efectos ambientales / de portal (PVFX Foundry, CC0). */
(function(){
const PV=window.SVPV={},D=window.SV_PV||{},imgs={},TAU=Math.PI*2;
function img(src){let i=imgs[src];if(!i){i=imgs[src]=new Image();i.src=src}return i}
PV.preload=function(){for(const k in D)img(D[k].f);img('assets/woods/woods.png')};
/* dibuja el frame i de un efecto anclado a su pivote */
PV.frame=function(cx,k,i,x,y,sc,al){const d=D[k];if(!d)return false;const im=img(d.f);if(!im.complete||!im.naturalWidth)return true;
 i=((i%d.n)+d.n)%d.n;cx.save();cx.imageSmoothingEnabled=false;if(al!=null)cx.globalAlpha=al;cx.drawImage(im,(i%d.c)*d.w,((i/d.c)|0)*d.h,d.w,d.h,Math.round(x-d.px*sc),Math.round(y-d.py*sc),d.w*sc,d.h*sc);cx.restore();return true};
PV.loopFrame=function(k,T,ph){const d=D[k];return d?Math.floor((T*1000/d.ms+(ph||0)))%d.n:0};
PV.loop=function(cx,k,x,y,sc,T,al,ph){return PV.frame(cx,k,PV.loopFrame(k,T,ph),x,y,sc,al)};
/* efectos de una sola vez (mundo) */
const live=[];
PV.once=function(k,x,y,sc,o){if(!D[k])return false;o=o||{};live.push({k,x,y,sc:sc||1,t:-(o.delay||0),gr:o.gr?1:0,al:o.al,dx:o.dx||0});return true};
PV.update=function(dt){for(let i=live.length-1;i>=0;i--){const e=live[i];e.t+=dt;const d=D[e.k];if(e.t*1000>=d.n*d.ms)live.splice(i,1)}};
PV.draw=function(cx,gr){for(const e of live){if(e.t<0||!!e.gr!==!!gr)continue;const d=D[e.k];PV.frame(cx,e.k,Math.min(d.n-1,Math.floor(e.t*1000/d.ms)),e.x,e.y,e.sc,e.al)}};
/* capas ambientales a pantalla completa (se repiten en mosaico y se mueven con la cámara) */
PV.screen=function(cx,k,W,H,T,sc,al,camx,camy,par){const d=D[k];if(!d)return;const im=img(d.f);if(!im.complete||!im.naturalWidth)return;
 const i=PV.loopFrame(k,T),tw=d.w*sc,th=d.h*sc,ox=-(((camx||0)*(par||0))%tw+tw)%tw,oy=-(((camy||0)*(par||0))%th+th)%th;
 cx.save();cx.imageSmoothingEnabled=false;cx.globalAlpha=al;const sx=(i%d.c)*d.w,sy=((i/d.c)|0)*d.h;
 for(let y=oy-th;y<H;y+=th)for(let x=ox-tw;x<W;x+=tw)cx.drawImage(im,sx,sy,d.w,d.h,Math.round(x),Math.round(y),tw,th);cx.restore()};
PV.ambient=function(cx,W,H,T,camx,camy){PV.screen(cx,'sunbeams',W,H,T,3,.4,camx,camy,.15);PV.screen(cx,'fireflies',W,H,T,3,.85,camx,camy,.5);PV.screen(cx,'leaves',W,H,T,2.5,.4,camx,camy,.7)};
/* rayo encadenado: el sprite se estira entre dos puntos */
PV.bolt=function(cx,a){const d=D.chain;if(!d)return false;const im=img(d.f);if(!im.complete||!im.naturalWidth)return true;
 const dx=a.x2-a.x1,dy=a.y2-a.y1,L=Math.hypot(dx,dy)||1,f=Math.min(d.n-1,Math.floor(a.t/.22*d.n));
 cx.save();cx.imageSmoothingEnabled=false;cx.translate(a.x1,a.y1);cx.rotate(Math.atan2(dy,dx));cx.scale(L/160,Math.min(1.2,.5+L/200));
 cx.drawImage(im,(f%d.c)*d.w,((f/d.c)|0)*d.h,d.w,d.h,-d.px,-d.py,d.w,d.h);cx.restore();return true};
/* portal de jefe: variante de color según el tipo */
const PVAR={fire:'portal_ember',dragon:'portal_ember',fighting:'portal_ember',rock:'portal_ember',ground:'portal_ember',ghost:'portal_void',dark:'portal_void',psychic:'portal_spirit',fairy:'portal_spirit',ice:'portal_spirit',flying:'portal_spirit',poison:'portal_venom',grass:'portal_venom',bug:'portal_venom'};
PV.portal=function(cx,x,y,type,T){const k=PVAR[type]||'portal',sh=cx.fillStyle;cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(x,y+20,18,6,0,0,TAU);cx.fill();cx.fillStyle=sh;
 return PV.loop(cx,k,x,y+26,1.2,T,1)};
/* ---- decorado del Bosque Verde ---- */
const R={big:[274,9,61,72,30,66],tree:[274,91,30,38,15,34],pine:[307,96,27,33,13,29],rock:[223,35,18,14,9,13],peb:[243,40,10,7,5,6],branch:[259,38,11,11,5,10],bush:[224,51,16,14,8,12],pfl:[257,53,13,12,6,11],mush:[227,69,12,11,6,10],bmush:[242,73,12,8,6,7],stump:[230,79,21,18,10,15],yfl:[80,83,16,12,8,11],pnk:[96,83,16,12,8,11],t1:[111,79,10,10,5,9],t2:[135,79,10,9,5,8],t3:[99,69,10,10,5,9],gb:[120,87,17,10,8,9]};
function sp(cx,k,x,y,sc){const r=R[k],im=img('assets/woods/woods.png');if(!im.complete||!im.naturalWidth)return;cx.imageSmoothingEnabled=false;cx.drawImage(im,r[0],r[1],r[2],r[3],Math.round(x-r[4]*sc),Math.round(y-r[5]*sc),r[2]*sc,r[3]*sc)}
const F=window.SVFX;if(F&&F.drawTall){const oT=F.drawTall,oG=F.drawGround;
 F.drawTall=function(cx,o,T,lights){const sw=Math.sin(T*1.2+o.x*.07)*.4;
  switch(o.k){
   case'bigtree':sp(cx,'big',o.x+sw,o.y,1.15);return;
   case'tree':sp(cx,o.r<.5?'tree':'pine',o.x+sw,o.y,1.3);return;
   case'pine':sp(cx,'pine',o.x+sw,o.y,1.3);return;
   case'rock':sp(cx,'rock',o.x,o.y,1.5);return;
   case'bush':sp(cx,'bush',o.x+sw,o.y,1.6);return;
   case'stump':sp(cx,'stump',o.x,o.y,1.4);return;
  }return oT.apply(this,arguments)};
 F.drawGround=function(cx,list,T,stage){const rest=[];
  for(const o of list){switch(o.k){
   case'flower':sp(cx,['yfl','pnk','pfl'][o.c%3],o.x,o.y,1.3);break;
   case'mush':sp(cx,o.c%2?'mush':'bmush',o.x,o.y,1.3);break;
   case'pebble':sp(cx,'peb',o.x,o.y,1.3);break;
   case'branch':sp(cx,'branch',o.x,o.y,1.3);break;
   default:rest.push(o)}}
  if(rest.length)oG.call(this,cx,rest,T,stage)};
 PV.preload()}
})();
