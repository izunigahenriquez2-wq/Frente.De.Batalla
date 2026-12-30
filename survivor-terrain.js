'use strict';
/* Survivor · terreno con obstáculos reales.
   Estanques (agua/lava/hielo según la zona) y matorrales (muros del tileset) colocados por celdas con un
   hash determinista: la lógica (colisión) y el dibujado (Phaser o 2D) leen exactamente el mismo mapa. */
window.SVT=(()=>{
const T={TS:24,CELL:36,clear:560};
let seed=0,on=false,ctxG=()=>null;const cells=new Map();
const hash=(x,y,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967296};
T.setStage=function(stage,sd,get){let s=7;for(const ch of String(stage))s=(Math.imul(s,31)+ch.charCodeAt(0))|0;seed=s^(sd|0);cells.clear();on=true;if(get)ctxG=get};
T.off=()=>{const G=ctxG();return !on||!!(G&&G.rift)};
function feat(ci,cj){const k=ci+','+cj;let f=cells.get(k);if(f!==undefined)return f;f=null;
 if(hash(ci,cj,seed)<.56){const pond=hash(ci,cj,seed+1)<.55,w=pond?5+((hash(ci,cj,seed+2)*5)|0):3+((hash(ci,cj,seed+2)*4)|0),h=pond?4+((hash(ci,cj,seed+3)*4)|0):3+((hash(ci,cj,seed+3)*3)|0);
  const tx=ci*T.CELL+3+((hash(ci,cj,seed+4)*(T.CELL-6-w))|0),ty=cj*T.CELL+3+((hash(ci,cj,seed+5)*(T.CELL-6-h))|0);
  const x=tx*T.TS,y=ty*T.TS,pw=w*T.TS,ph=h*T.TS;
  if(Math.hypot(x+pw/2,y+ph/2)>T.clear+Math.max(pw,ph)/2)f={kind:pond?'pond':'thicket',tx,ty,w,h,x,y,pw,ph}}
 cells.set(k,f);return f}
/* rectángulos que tocan [x0,x1]×[y0,y1] */
T.near=function(x0,y0,x1,y1){if(T.off())return[];const out=[],cs=T.CELL*T.TS;
 for(let j=Math.floor(y0/cs);j<=Math.floor(y1/cs);j++)for(let i=Math.floor(x0/cs);i<=Math.floor(x1/cs);i++){const f=feat(i,j);if(f&&f.x<x1&&f.x+f.pw>x0&&f.y<y1&&f.y+f.ph>y0)out.push(f)}return out};
/* modo de movimiento de un actor: ground (nada lo cruza), swim (cruza estanques), fly (cruza todo) */
T.modeOf=function(types){if(!types)return'ground';if(types.includes('flying')||types.includes('ghost'))return'fly';if(types.includes('water'))return'swim';return'ground'};
const INSET=5;
function blocks(f,mode){return mode==='fly'?false:mode==='swim'?f.kind==='thicket':true}
/* saca al actor (x,y,r) fuera de los obstáculos; devuelve true si lo movió */
T.push=function(o,r,mode){if(T.off()||mode==='fly')return false;let moved=false;
 for(let pass=0;pass<2;pass++){let any=false;
  for(const f of T.near(o.x-r-2,o.y-r-2,o.x+r+2,o.y+r+2)){if(!blocks(f,mode))continue;
   const L=f.x+INSET-r,R=f.x+f.pw-INSET+r,U=f.y+INSET-r,D=f.y+f.ph-INSET+r;
   if(o.x>L&&o.x<R&&o.y>U&&o.y<D){const dl=o.x-L,dr=R-o.x,du=o.y-U,dd=D-o.y,m=Math.min(dl,dr,du,dd);
    if(m===dl)o.x=L;else if(m===dr)o.x=R;else if(m===du)o.y=U;else o.y=D;any=moved=true}}
  if(!any)break}
 return moved};
/* punto libre más cercano (para portales y cofres) */
T.free=function(o,r){T.push(o,r||14,'ground');return o};
T.blocked=function(x,y,pad){if(T.off())return false;for(const f of T.near(x-pad,y-pad,x+pad,y+pad))if(x>f.x-pad&&x<f.x+f.pw+pad&&y>f.y-pad&&y<f.y+f.ph+pad)return true;return false};
/* dibuja los tiles de los obstáculos que caen en [x0,x1]×[y0,y1] sobre g (el origen de g es el mundo (ox,oy)) */
T.paint=function(g,im,ox,oy,x0,y0,x1,y1){if(!im||T.off())return;const TS=T.TS;
 for(const f of T.near(x0,y0,x1,y1)){const base=f.kind==='pond'?144:0;
  for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const px=(f.tx+i)*TS,py=(f.ty+j)*TS;if(px+TS<=x0||px>=x1||py+TS<=y0||py>=y1)continue;
   const c=i===0?0:i===f.w-1?2:1,r=j===0?0:j===f.h-1?2:1;g.drawImage(im,base+c*TS,r*TS,TS,TS,px-ox,py-oy,TS,TS)}}};
return T})();
