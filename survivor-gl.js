'use strict';
/* Survivor · capa Phaser 4.
   Phaser dibuja el suelo (mapa procedural por trozos, sin repetición visible) y compone encima el
   lienzo 2D del juego (entidades, efectos) con filtros de pantalla: bloom y gradación de color.
   Si WebGL no está disponible, SVGL.on queda en false y el juego sigue con el dibujado 2D de siempre. */
window.SVGL=(()=>{
const S={on:false,ready:false,failed:false};
const CH=16,TS=24,CW=CH*TS;                 // trozo = 16×16 tiles de 24 px
let game=null,scene=null,cvSrc=null,glCanvas=null,tex=null,ov=null,bloom=null,grade=null,vig=null;
let st={t:0,stage:'',camx:0,camy:0,zoom:1,W:0,H:0,DPR:1,q:0,on:false,lastT:0};
const chunks=new Map(),TILEIMG={};let curStage='',curKey='';

/* ---------- ruido ---------- */
const hash=(x,y,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967296};
const sm=t=>t*t*(3-2*t);
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),fx=sm(x-xi),fy=sm(y-yi);
 const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
const seedOf=k=>{let s=7;for(const ch of k)s=(Math.imul(s,31)+ch.charCodeAt(0))|0;return s};

/* ---------- datos de suelo por escenario ---------- */
function groundDef(stage){
 const d=(window.SV_TILES||{})[stage];
 if(d){let im=TILEIMG[d.tile];if(!im){im=TILEIMG[d.tile]=new Image();im.src='assets/tiles/'+d.tile+'.png'}
  if(im.complete&&im.naturalWidth)return{kind:'tiles',d,im}}
 return null}

function paintChunk(cx0,cy0,stage,def,seed,fallback){
 const c=document.createElement('canvas');c.width=c.height=CW;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const tx0=cx0*CH,ty0=cy0*CH;
 if(def){const {d,im}=def;
  for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){
   const tx=tx0+i,ty=ty0+j,n1=vnoise(tx/9,ty/9,seed),n2=vnoise(tx/3.4,ty/3.4,seed+5),r=hash(tx,ty,seed+9);
   const useDet=d.detail.length&&((n1>.64&&r>.42)||r>.972);
   const list=useDet?d.detail:d.calm,idx=useDet?Math.floor(r*list.length*7)%list.length:(Math.floor(n2*list.length*1.7)+(r>.82?1:0))%list.length,t=list[idx];
   g.drawImage(im,t[0],t[1],TS,TS,i*TS,j*TS,TS,TS);
   const sh=(.5-n1)*.22;if(sh>0.01){g.fillStyle='rgba(0,0,0,'+sh+')';g.fillRect(i*TS,j*TS,TS,TS)}else if(sh<-.01){g.fillStyle='rgba(255,255,230,'+(-sh*.35)+')';g.fillRect(i*TS,j*TS,TS,TS)}}
  SVT.paint(g,im,cx0*CW,cy0*CW,cx0*CW,cy0*CW,(cx0+1)*CW,(cy0+1)*CW);
  if(d.tint){g.globalCompositeOperation='multiply';g.fillStyle=d.tint[0];g.globalAlpha=Math.min(1,d.tint[1]*1.6);g.fillRect(0,0,CW,CH*TS);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 }else{ // sin tileset: bloques con ruido a partir de los colores del escenario
  const cols=fallback&&fallback.bg||['#2d4a2b','#305230','#2a4428'];
  for(let j=0;j<CH*2;j++)for(let i=0;i<CH*2;i++){const tx=tx0*2+i,ty=ty0*2+j,n=vnoise(tx/6,ty/6,seed),r=hash(tx,ty,seed);
   g.fillStyle=cols[Math.min(cols.length-1,Math.floor((n*.7+r*.3)*cols.length))];g.fillRect(i*12,j*12,12,12)}}
 return c}

/* ---------- escena ---------- */
function ensureChunks(sc){
 const def=groundDef(st.stage),seed=seedOf(st.stage),key=st.stage+(def?'T':'F');
 if(key!==curKey){for(const [,o] of chunks){o.img.destroy();sc.textures.remove(o.k)}chunks.clear();curKey=key}
 const z=st.DPR*st.zoom,vw=sc.scale.width/z,vh=sc.scale.height/z,cx=st.camx,cy=st.camy;
 const x0=Math.floor((cx-vw/2)/CW)-0,x1=Math.floor((cx+vw/2)/CW),y0=Math.floor((cy-vh/2)/CW),y1=Math.floor((cy+vh/2)/CW);
 let made=0;
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const k=i+','+j;if(chunks.has(k))continue;if(made>=8)break;made++;
  const c=paintChunk(i,j,st.stage,def,seed,st.sdef),name='gk'+key+k,t=sc.textures.addCanvas(name,c);
  t.setFilter&&t.setFilter(Phaser.Textures.FilterMode.NEAREST);
  const img=sc.add.image(i*CW,j*CW,name).setOrigin(0,0).setDepth(0);chunks.set(k,{img,k:name,i,j})}
 for(const [k,o] of chunks){if(o.i<x0-2||o.i>x1+2||o.j<y0-2||o.j>y1+2){o.img.destroy();sc.textures.remove(o.k);chunks.delete(k)}}
}

function makeOverlay(sc){
 if(ov){ov.destroy();ov=null}if(sc.textures.exists('svov'))sc.textures.remove('svov');
 tex=sc.textures.addCanvas('svov',cvSrc);ov=sc.add.image(0,0,'svov').setOrigin(.5,.5).setDepth(10)}

function build(sc){
 scene=sc;const cam=sc.cameras.main;cam.setBackgroundColor('#10212b');
 makeOverlay(sc);
 try{
  const r=Phaser.Actions.AddEffectBloom(cam,{threshold:.62,blurRadius:3,blurSteps:4,blurQuality:0,blendAmount:.55});
  bloom=r[0];
  grade=cam.filters.external.addColorMatrix();
  vig=cam.filters.external.addVignette(.5,.5,.78,.38);
 }catch(e){console.warn('SVGL filtros',e)}
 S.ready=true}

function update(){
 if(!scene||!S.ready)return;
 const now=performance.now(),live=st.on&&now-st.lastT<250;
 if(glCanvas)glCanvas.style.display=live?'block':'none';
 if(cvSrc)cvSrc.style.opacity=live?'0':'';
 if(!live)return;
 const sc=scene,cam=sc.cameras.main,w=cvSrc.width,h=cvSrc.height;
 if(sc.scale.width!==w||sc.scale.height!==h){sc.scale.resize(w,h);makeOverlay(sc)}
 const z=st.DPR*st.zoom;cam.setZoom(z);cam.centerOn(st.camx-st.sx/st.zoom,st.camy-st.sy/st.zoom);
 ensureChunks(sc);
 // el lienzo 2D ya viene con la cámara aplicada: lo colocamos para que cubra la pantalla exacta
 ov.setPosition(cam.midPoint.x,cam.midPoint.y).setScale(1/z);tex.refresh();
 if(bloom)bloom.parallelFilters.active=st.q<2;
 if(vig)vig.strength=st.q<2?.38:.25;
}

S.init=function(cv){
 if(game||S.failed||!window.Phaser)return;
 cvSrc=cv;
 try{
  const gl=document.createElement('canvas');
  game=new Phaser.Game({type:Phaser.WEBGL,canvas:gl,width:cv.width||800,height:cv.height||600,backgroundColor:'#10212b',
   banner:false,audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false,gamepad:false},
   render:{pixelArt:false,antialias:false,roundPixels:false},scale:{mode:Phaser.Scale.NONE,autoCenter:Phaser.Scale.NO_CENTER},
   scene:{key:'svgl',create(){build(this)},update}});
  glCanvas=gl;gl.id='glcv';gl.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:none;pointer-events:none;image-rendering:auto';
  cv.parentNode.insertBefore(gl,cv);S.on=true;
 }catch(e){console.warn('SVGL no disponible',e);S.failed=true;S.on=false;if(glCanvas)glCanvas.remove()}
};

/* se llama cada cuadro tras dibujar el lienzo 2D */
S.frame=function(o){if(!S.on)return;Object.assign(st,o);st.on=true;st.lastT=performance.now()};
S.stop=function(){st.on=false};
S.setSdef=function(d){st.sdef=d};
return S})();
