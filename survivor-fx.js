/* Ecos Survivor — efectos visuales: partículas, decoración del suelo, animaciones de sprites PMD, ambiente y música. */
(function(){
const SP=window.SV_SP,TY=SV.TYPES,TAU=Math.PI*2;
const FX=window.SVFX={};
/* ---------- imágenes ---------- */
const IM={};
FX.img=function(url){let i=IM[url];if(!i){i=IM[url]=new Image();i.ld=0;i.onload=()=>{i.ld=1};i.onerror=()=>{i.ld=-1};i.src=url}return i};
const SHEET={W:'Walk',I:'Idle',A:'Attack',S:'Shoot',C:'Charge',H:'Hurt'};
/* devuelve [imagen,w,h,dur[]] de una animación, o la de caminar si falta */
FX.sheet=function(dex,k){const sp=SP[dex];if(!sp)return null;let meta=k==='W'?sp[7]:sp[8][k];let key=k;if(!meta){meta=sp[7];key='W'}
 let im=FX.img('assets/actors/'+dex+'/'+SHEET[key]+'-Anim.png');
 if(im.ld!==1&&key!=='W'){const w=FX.img('assets/actors/'+dex+'/Walk-Anim.png');if(w.ld===1){im=w;meta=sp[7]}}
 return im.ld===1?[im,meta[0],meta[1],meta[2]]:null};
FX.fxStrip=function(name){const i=FX.img('assets/fx/'+name+'.None.png');if(i.ld!==1)return null;if(!i.m){const h=i.naturalHeight;i.m=[h,Math.max(1,Math.round(i.naturalWidth/h))]}return i};
/* frame de una animación: t en segundos desde su inicio; loop=true repite; len=duración objetivo para una sola pasada */
FX.frame=function(dur,t,loop,len){const tot=dur.reduce((a,b)=>a+b,0)||.1;const k=len?tot/len:1;let x=t*k;if(loop)x%=tot;else if(x>=tot)return dur.length-1;let a=0;for(let i=0;i<dur.length;i++){a+=dur[i];if(x<a)return i}return dur.length-1};

/* sprite de brillo cacheado por color: dibujarlo es mucho más barato que crear un degradado radial por frame */
const GL={};FX.glowSprite=function(col){let c=GL[col];if(c)return c;c=GL[col]=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,col);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c};
/* ---------- partículas ---------- */
const PT=FX.PT=[];
FX.reset=()=>{PT.length=0;FX.rings.length=0;FX.slashes.length=0;FX.fl=0;FX.banner=null;FX.bars=0};
FX.rings=[];FX.slashes=[];FX.fl=0;FX.flCol='#fff';FX.banner=null;FX.bars=0;
FX.spark=function(x,y,col,n,spd,life,o){o=o||{};if(PT.length>(FX.cap||1100))return;for(let i=0;i<n;i++){const a=o.a!=null?o.a+(Math.random()-.5)*(o.spread||1.2):Math.random()*TAU,v=(spd||80)*(.4+Math.random()*.9);
 PT.push({k:'s',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:(life||.4)*(.6+Math.random()*.8),c:col,s:o.s||2.2,g:o.g||0,d:o.d||2.2})}};
FX.smoke=function(x,y,n,col,sz){if(PT.length>(FX.cap||1100))return;for(let i=0;i<n;i++)PT.push({k:'m',x:x+(Math.random()-.5)*10,y:y+(Math.random()-.5)*8,vx:(Math.random()-.5)*40,vy:-10-Math.random()*30,t:0,l:.5+Math.random()*.4,c:col||'#b9c2c8',s:(sz||6)*(.7+Math.random()*.6),g:0,d:2})};
FX.glow=function(x,y,col,sz,life){if(PT.length>(FX.cap||1100)*.9)return;PT.push({k:'g',x,y,vx:0,vy:0,t:0,l:life||.25,c:col,s:sz,g:0,d:0})};
FX.star=function(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=40+Math.random()*90;PT.push({k:'*',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,t:0,l:.6+Math.random()*.4,c:col,s:3+Math.random()*3,g:160,d:1.5})}};
FX.ring=function(x,y,r0,r1,col,life,w){if(FX.rings.length<60)FX.rings.push({x,y,r0,r1,c:col,t:0,l:life||.4,w:w||3})};
FX.slash=function(x,y,a,r,col,life){FX.slashes.push({x,y,a,r,c:col,t:0,l:life||.24})};
FX.flash=function(col,a){FX.fl=Math.max(FX.fl,a||.5);FX.flCol=col||'#fff'};
FX.text=function(x,y,s,col,sz){PT.push({k:'t',x,y,vx:0,vy:-30,t:0,l:1.1,c:col,s:sz||16,txt:s,g:0,d:.8})};
FX.update=function(dt){
 for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.t+=dt;if(p.t>=p.l){PT.splice(i,1);continue}const k=Math.pow(.5,dt*p.d);p.vx*=k;p.vy*=k;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 for(let i=FX.rings.length-1;i>=0;i--){const r=FX.rings[i];r.t+=dt;if(r.t>=r.l)FX.rings.splice(i,1)}
 for(let i=FX.slashes.length-1;i>=0;i--){const r=FX.slashes[i];r.t+=dt;if(r.t>=r.l)FX.slashes.splice(i,1)}
 FX.fl=Math.max(0,FX.fl-dt*1.6);if(FX.banner){FX.banner.t+=dt;if(FX.banner.t>FX.banner.l)FX.banner=null}};
FX.drawParticles=function(cx){
 for(const p of PT){const f=p.t/p.l,a=1-f;
  if(p.k==='s'){cx.globalCompositeOperation='lighter';cx.globalAlpha=a;cx.fillStyle=p.c;const s=p.s*(1-f*.5);cx.fillRect(p.x-s/2,p.y-s/2,s,s);cx.globalCompositeOperation='source-over'}
  else if(p.k==='m'){cx.globalAlpha=a*.45;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*(.6+f),0,TAU);cx.fill()}
  else if(p.k==='g'){cx.globalCompositeOperation='lighter';cx.globalAlpha=a*.8;cx.drawImage(FX.glowSprite(p.c),p.x-p.s,p.y-p.s,p.s*2,p.s*2);cx.globalCompositeOperation='source-over'}
  else if(p.k==='*'){cx.globalCompositeOperation='lighter';cx.globalAlpha=a;cx.fillStyle=p.c;const s=p.s*(.6+.4*Math.sin(p.t*30));cx.beginPath();cx.moveTo(p.x,p.y-s*1.4);cx.lineTo(p.x+s*.4,p.y);cx.lineTo(p.x,p.y+s*1.4);cx.lineTo(p.x-s*.4,p.y);cx.closePath();cx.fill();cx.beginPath();cx.moveTo(p.x-s*1.4,p.y);cx.lineTo(p.x,p.y+s*.4);cx.lineTo(p.x+s*1.4,p.y);cx.lineTo(p.x,p.y-s*.4);cx.closePath();cx.fill();cx.globalCompositeOperation='source-over'}
  else if(p.k==='t'){const sc=p.t<.12?1+(1-p.t/.12)*.6:1;cx.save();cx.translate(p.x,p.y);cx.scale(sc,sc);cx.globalAlpha=Math.min(1,a*2);cx.font='900 '+p.s+'px Nunito,sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,.8)';cx.strokeText(p.txt,0,0);cx.fillStyle=p.c;cx.fillText(p.txt,0,0);cx.restore()}}
 cx.globalAlpha=1;
 for(const r of FX.rings){const f=r.t/r.l,e=1-Math.pow(1-f,2.2);cx.globalAlpha=(1-f)*.9;cx.strokeStyle=r.c;cx.lineWidth=r.w*(1-f*.6);cx.beginPath();cx.arc(r.x,r.y,r.r0+(r.r1-r.r0)*e,0,TAU);cx.stroke()}
 for(const s of FX.slashes){const f=s.t/s.l,sw=Math.min(1,f*3.2),a0=s.a-1.15,a1=a0+2.3*sw,fade=1-Math.max(0,(f-.35)/.65);cx.save();cx.translate(s.x,s.y);cx.globalAlpha=fade;
  for(let k=0;k<3;k++){cx.beginPath();cx.arc(0,0,s.r*(.72+k*.09),a0+(k?0.08*k:0),a1,false);cx.lineWidth=(k===1?7:4)*(1-f*.5);cx.lineCap='round';cx.strokeStyle=k===1?'#fff':s.c;cx.stroke()}
  cx.restore()}
 cx.globalAlpha=1};

/* ---------- animación de sprites PMD ---------- */
/* o: {k:'W|I|A|S|C|H', t:segundos, loop, len, size, alpha, flash, tint, still, sx:(escala x), sy, rot, dy} */
FX.drawSprite=function(cx,dex,x,y,face,o){const sp=SP[dex];if(!sp)return;o=o||{};let size=o.size||1;if(FX.dev&&!o.rot&&!o.free){const k=Math.max(1,Math.round(size*FX.dev));size=k/FX.dev}
 const sh=FX.sheet(dex,o.k||'W');const gy=7*size;
 /* sombra */
 if(o.shadow!==0){const sw=(sp[7][0]||32)*size*.34*(o.shadow||1);cx.fillStyle='rgba(0,0,0,'+(.3*(o.alpha==null?1:o.alpha))+')';cx.beginPath();cx.ellipse(x,y+gy+1,sw,sw*.36,0,0,TAU);cx.fill()}
 if(!sh){cx.fillStyle='#9ab';cx.beginPath();cx.arc(x,y,9*size,0,TAU);cx.fill();return}
 const [im,w,h,dur]=sh;const row=(2-Math.round(face/(Math.PI/4))+16)%8;
 const loop=o.loop!==false&&((o.k||'W')==='W'||o.k==='I');let tt=o.t||0;if(o.ph!=null)tt=o.ph*(dur.reduce((q,r)=>q+r,0)||.5);let f=o.still?0:FX.frame(dur,tt,loop,o.len);
 const rows=Math.max(1,Math.round(im.naturalHeight/h));const rr=Math.min(row,rows-1);
 const dw=w*size,dh=h*size;
 cx.save();cx.imageSmoothingEnabled=false;cx.translate(x,y+gy);if(o.rot)cx.rotate(o.rot);cx.scale(o.sx||1,o.sy||1);
 if(o.alpha!=null)cx.globalAlpha=o.alpha;
 cx.drawImage(im,f*w,rr*h,w,h,-dw/2,-dh/2-gy+(o.dy||0),dw,dh);
 if(o.flash){cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,o.flash)*(o.alpha==null?1:o.alpha);cx.drawImage(im,f*w,rr*h,w,h,-dw/2,-dh/2-gy+(o.dy||0),dw,dh)}
 cx.restore();cx.globalCompositeOperation='source-over';cx.globalAlpha=1};

/* ---------- decoración del suelo ---------- */
const CH=200,chunks=new Map();
function hash(a,b,s){let h=(a*374761393+b*668265263+s*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
function mkChunk(cxk,cyk,stage){const L=[];let seed=(cxk*92821+cyk*68917)|0,n=0;const rnd=()=>{seed=(seed*1664525+1013904223)|0;return((seed>>>8)&0xffff)/65536};
 const add=(k,c,v)=>L.push({k,x:cxk*CH+rnd()*CH,y:cyk*CH+rnd()*CH,v:v!=null?v:rnd(),c:c||0,r:rnd()});
 if(stage==='meadow'){for(let i=0;i<20;i++)add('tuft');for(let i=0;i<7;i++)add('flower',(rnd()*5)|0);if(rnd()<.55)add('rock');if(rnd()<.5)add('bush');if(rnd()<.32)add('tree');if(rnd()<.2)add('stump');if(rnd()<.1)add('bigtree');if(rnd()<.18)add('pine');for(let i=0;i<2;i++)if(rnd()<.35)add('mush',(rnd()*2)|0);if(rnd()<.5)add('pebble');if(rnd()<.3)add('branch')}
 else if(stage==='cave'){for(let i=0;i<7;i++)add('pebble');for(let i=0;i<2+((rnd()*3)|0);i++)add('crack');if(rnd()<.5)add('rock');if(rnd()<.35)add('stalag');if(rnd()<.22)add('crystal',(rnd()*3)|0);if(rnd()<.18)add('torch')}
 else if(stage==='coast'){for(let i=0;i<10;i++)add('shell',(rnd()*3)|0);for(let i=0;i<4;i++)add('puddle');for(let i=0;i<6;i++)add('foam');if(rnd()<.4)add('rock');if(rnd()<.3)add('palm');if(rnd()<.2)add('crab')}
 else if(stage==='forest'){for(let i=0;i<12;i++)add('fern');for(let i=0;i<5;i++)add('mush',(rnd()*3)|0);for(let i=0;i<3;i++)add('leaf',(rnd()*3)|0);if(rnd()<.5)add('log');if(rnd()<.55)add('pine');if(rnd()<.35)add('bigtree');if(rnd()<.3)add('rock')}
 else if(stage==='volcano'){for(let i=0;i<4;i++)add('lcrack');for(let i=0;i<5;i++)add('ash');if(rnd()<.45)add('lava');if(rnd()<.5)add('basalt');if(rnd()<.3)add('vent');if(rnd()<.22)add('spire');if(rnd()<.2)add('ember')}
 else if(stage==='glacier'){for(let i=0;i<10;i++)add('snowt');for(let i=0;i<3;i++)add('drift');if(rnd()<.35)add('ice');if(rnd()<.5)add('spine');if(rnd()<.4)add('snowpine');if(rnd()<.28)add('iceshard',(rnd()*2)|0);if(rnd()<.2)add('rock')}
 else{for(let i=0;i<3;i++)add('crack');for(let i=0;i<8;i++)add('rune');if(rnd()<.3)add('candle');if(rnd()<.25)add('pillar');if(rnd()<.2)add('grave');if(rnd()<.18)add('web')}
 return L}
FX.chunksFor=function(stage,x0,y0,x1,y1){const out=[];const key0=stage;
 for(let cy=Math.floor(y0/CH);cy<=Math.floor(y1/CH);cy++)for(let cx_=Math.floor(x0/CH);cx_<=Math.floor(x1/CH);cx_++){const k=stage+':'+cx_+':'+cy;let c=chunks.get(k);if(!c){c=mkChunk(cx_,cy,stage);chunks.set(k,c);if(chunks.size>260){const it=chunks.keys();for(let i=0;i<60;i++)chunks.delete(it.next().value)}}out.push(c)}
 return out};
const FL=['#ff7a9c','#ffe27a','#ffffff','#b98cff','#ff9c5a'];
/* dibuja objetos bajos (en el suelo) */
FX.drawGround=function(cx,list,T,stage){
 for(const o of list){const x=o.x,y=o.y;
  switch(o.k){
   case'tuft':{const sw=Math.sin(T*2+x*.05)*1.6;cx.strokeStyle='rgba(30,90,30,.75)';cx.lineWidth=1.3;cx.beginPath();cx.moveTo(x-2,y);cx.lineTo(x-3+sw,y-5-o.v*3);cx.moveTo(x,y);cx.lineTo(x+sw,y-7-o.v*3);cx.moveTo(x+2,y);cx.lineTo(x+3+sw,y-5-o.v*3);cx.stroke();break}
   case'flower':{const sw=Math.sin(T*2.2+x)*1;cx.strokeStyle='#2f7a2f';cx.lineWidth=1;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+sw,y-6);cx.stroke();cx.fillStyle=FL[o.c%5];cx.beginPath();cx.arc(x+sw,y-7,2.3,0,TAU);cx.fill();cx.fillStyle='#fff7a8';cx.beginPath();cx.arc(x+sw,y-7,.9,0,TAU);cx.fill();break}
   case'pebble':cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(x,y+1,3.4,1.6,0,0,TAU);cx.fill();cx.fillStyle='#8a7a68';cx.beginPath();cx.ellipse(x,y,3,2,0,0,TAU);cx.fill();break;
   case'crack':cx.strokeStyle='rgba(20,12,6,.5)';cx.lineWidth=1.4;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+8*o.v,y+5);cx.lineTo(x+14*o.v,y+3);cx.lineTo(x+20*o.r,y+9);cx.stroke();break;
   case'shell':cx.fillStyle=['#ffd9c9','#fff2c9','#f7b8d0'][o.c%3];cx.beginPath();cx.arc(x,y,2.4,Math.PI,TAU);cx.fill();cx.strokeStyle='rgba(120,70,50,.6)';cx.lineWidth=.7;cx.stroke();break;
   case'puddle':{cx.fillStyle='rgba(80,170,210,.45)';cx.beginPath();cx.ellipse(x,y,16+o.v*8,6+o.v*3,0,0,TAU);cx.fill();cx.strokeStyle='rgba(255,255,255,'+(.25+.2*Math.sin(T*2+x))+')';cx.lineWidth=1;cx.beginPath();cx.ellipse(x,y,12+o.v*6,4+o.v*2,0,0,TAU);cx.stroke();break}
   case'foam':cx.fillStyle='rgba(255,255,255,'+(.35+.25*Math.sin(T*1.5+x))+')';cx.beginPath();cx.ellipse(x,y,5,1.8,0,0,TAU);cx.fill();break;
   case'rune':{cx.strokeStyle='rgba(190,150,255,'+(.2+.18*Math.sin(T*1.5+x))+')';cx.lineWidth=1.2;cx.beginPath();cx.arc(x,y,5+o.v*4,0,TAU);cx.moveTo(x-4,y);cx.lineTo(x+4,y);cx.moveTo(x,y-4);cx.lineTo(x,y+4);cx.stroke();break}
   case'web':cx.strokeStyle='rgba(255,255,255,.25)';cx.lineWidth=.8;cx.beginPath();for(let i=0;i<5;i++){const a=i*TAU/5;cx.moveTo(x,y);cx.lineTo(x+Math.cos(a)*14,y+Math.sin(a)*14)}cx.stroke();break;
   case'fern':{const sw=Math.sin(T*1.8+x*.06)*1.5;cx.strokeStyle='rgba(60,150,70,.85)';cx.lineWidth=1.4;cx.beginPath();for(let i=-2;i<=2;i++){cx.moveTo(x,y);cx.quadraticCurveTo(x+i*4,y-8,x+i*7+sw,y-6-Math.abs(i)*-1.5)}cx.stroke();break}
   case'mush':{cx.fillStyle='#e8e0c8';cx.fillRect(x-1,y-4,2,4);cx.fillStyle=['#e0553a','#c78cff','#ffcf4a'][o.c%3];cx.beginPath();cx.ellipse(x,y-4,4,2.6,0,Math.PI,TAU);cx.fill();cx.fillStyle='rgba(255,255,255,.7)';cx.fillRect(x-1.5,y-6,1.2,1.2);break}
   case'leaf':cx.fillStyle=['#c9a23a','#b3562c','#7aa83a'][o.c%3];cx.beginPath();cx.ellipse(x,y,3,1.5,o.v*3,0,TAU);cx.fill();break;
   case'lcrack':{const f=.6+.4*Math.sin(T*2+x*.03);cx.strokeStyle='rgba(255,120,30,'+(.55*f)+')';cx.lineWidth=2.2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+10*o.v,y+6);cx.lineTo(x+18*o.v,y+2);cx.lineTo(x+26*o.r,y+10);cx.stroke();cx.strokeStyle='rgba(255,230,120,'+(.6*f)+')';cx.lineWidth=.8;cx.stroke();break}
   case'ash':cx.fillStyle='rgba(20,12,10,.35)';cx.beginPath();cx.ellipse(x,y,4+o.v*4,1.8,0,0,TAU);cx.fill();break;
   case'lava':{const f=.75+.25*Math.sin(T*2.4+x);cx.fillStyle='#2a0e08';cx.beginPath();cx.ellipse(x,y,26+o.v*10,11+o.v*4,0,0,TAU);cx.fill();const g=cx.createRadialGradient(x,y,2,x,y,24+o.v*8);g.addColorStop(0,'rgba(255,230,120,'+f+')');g.addColorStop(.5,'rgba(255,110,30,'+(.85*f)+')');g.addColorStop(1,'rgba(160,40,10,.6)');cx.fillStyle=g;cx.beginPath();cx.ellipse(x,y,22+o.v*8,9+o.v*3,0,0,TAU);cx.fill();break}
   case'snowt':cx.fillStyle='rgba(255,255,255,.75)';cx.beginPath();cx.ellipse(x,y,3.4,1.4,0,0,TAU);cx.fill();cx.fillStyle='rgba(150,190,215,.5)';cx.fillRect(x-2,y+1,4,1);break;
   case'drift':cx.fillStyle='rgba(255,255,255,.65)';cx.beginPath();cx.ellipse(x,y,16+o.v*8,4.5,0,0,TAU);cx.fill();cx.fillStyle='rgba(160,195,220,.55)';cx.beginPath();cx.ellipse(x+2,y+2,14+o.v*6,2.5,0,0,TAU);cx.fill();break;
   case'ice':{cx.fillStyle='rgba(130,205,240,.55)';cx.beginPath();cx.ellipse(x,y,22+o.v*8,10+o.v*3,0,0,TAU);cx.fill();cx.strokeStyle='rgba(255,255,255,'+(.5+.25*Math.sin(T*1.4+x))+')';cx.lineWidth=1.1;cx.beginPath();cx.moveTo(x-12,y-2);cx.lineTo(x-2,y+1);cx.lineTo(x+6,y-3);cx.moveTo(x+2,y+1);cx.lineTo(x+10,y+4);cx.stroke();break}
   case'spine':cx.strokeStyle='rgba(200,230,245,.8)';cx.lineWidth=1.2;cx.beginPath();for(let i=-1;i<=1;i++){cx.moveTo(x+i*3,y);cx.lineTo(x+i*4,y-5-Math.abs(i)*-2)}cx.stroke();break;
   case'crab':{const sx=Math.sin(T*3+x)*2;cx.fillStyle='#e0603a';cx.beginPath();cx.ellipse(x+sx,y,4,2.8,0,0,TAU);cx.fill();cx.fillRect(x+sx-5,y-3,2,2);cx.fillRect(x+sx+3,y-3,2,2);break}
  }}};
/* objetos altos o con volumen: se ordenan por y junto a las entidades. Devuelve funciones de dibujo */
FX.tall=function(list){const out=[];for(const o of list){if(['rock','bush','tree','stump','stalag','crystal','torch','palm','candle','pillar','grave','log','pine','bigtree','basalt','vent','spire','ember','snowpine','iceshard','bigtree'].includes(o.k))out.push(o)}return out};
FX.drawTall=function(cx,o,T,lights){const x=o.x,y=o.y;
 const shadow=(w)=>{cx.fillStyle='rgba(0,0,0,.28)';cx.beginPath();cx.ellipse(x,y+1,w,w*.35,0,0,TAU);cx.fill()};
 switch(o.k){
  case'rock':shadow(10);cx.fillStyle='#7d8088';cx.beginPath();cx.moveTo(x-9,y);cx.lineTo(x-6,y-9);cx.lineTo(x+2,y-12);cx.lineTo(x+9,y-5);cx.lineTo(x+10,y);cx.closePath();cx.fill();cx.fillStyle='rgba(255,255,255,.25)';cx.beginPath();cx.moveTo(x-6,y-9);cx.lineTo(x+2,y-12);cx.lineTo(x+1,y-6);cx.closePath();cx.fill();break;
  case'bush':{shadow(12);const sw=Math.sin(T*1.6+x*.1)*.8;cx.fillStyle='#2f7a34';for(const [dx,dy,r] of [[-6,-5,7],[5,-6,7],[0,-9,8],[-1,-3,8]]){cx.beginPath();cx.arc(x+dx+sw*(dy<-6?1:0),y+dy,r,0,TAU);cx.fill()}cx.fillStyle='rgba(255,255,255,.12)';cx.beginPath();cx.arc(x-3+sw,y-11,4,0,TAU);cx.fill();break}
  case'tree':{shadow(16);cx.fillStyle='#6b4a2a';cx.fillRect(x-3,y-24,6,24);const sw=Math.sin(T*1.2+x*.07)*1.4;cx.fillStyle='#276f2c';cx.beginPath();cx.arc(x+sw,y-36,17,0,TAU);cx.fill();cx.fillStyle='#318a38';cx.beginPath();cx.arc(x-6+sw,y-40,11,0,TAU);cx.arc(x+8+sw,y-38,10,0,TAU);cx.fill();cx.fillStyle='rgba(255,255,255,.1)';cx.beginPath();cx.arc(x-6+sw,y-44,6,0,TAU);cx.fill();break}
  case'stump':shadow(8);cx.fillStyle='#6b4a2a';cx.fillRect(x-6,y-8,12,8);cx.fillStyle='#a07840';cx.beginPath();cx.ellipse(x,y-8,6,2.6,0,0,TAU);cx.fill();break;
  case'stalag':shadow(10);cx.fillStyle='#5a4a3c';cx.beginPath();cx.moveTo(x-9,y);cx.lineTo(x-2,y-30);cx.lineTo(x+9,y);cx.closePath();cx.fill();cx.fillStyle='rgba(255,255,255,.12)';cx.beginPath();cx.moveTo(x-2,y-30);cx.lineTo(x+3,y);cx.lineTo(x-4,y);cx.closePath();cx.fill();break;
  case'crystal':{const col=['#7cf0ff','#ff9cf0','#9cff9c'][o.c%3];shadow(9);cx.fillStyle=col;cx.globalAlpha=.9;cx.beginPath();cx.moveTo(x-6,y);cx.lineTo(x-3,y-14);cx.lineTo(x,y-4);cx.lineTo(x+3,y-18);cx.lineTo(x+7,y);cx.closePath();cx.fill();cx.globalAlpha=1;lights&&lights.push([x,y-8,col,34]);break}
  case'torch':shadow(5);cx.fillStyle='#5a3a1a';cx.fillRect(x-1.5,y-16,3,16);{const f=Math.sin(T*14+x)*1.5;cx.fillStyle='#ff9a2a';cx.beginPath();cx.ellipse(x,y-19,3.4,5+f,0,0,TAU);cx.fill();cx.fillStyle='#ffe27a';cx.beginPath();cx.ellipse(x,y-18,1.7,3+f*.6,0,0,TAU);cx.fill()}lights&&lights.push([x,y-18,'#ff9a2a',60]);break;
  case'palm':{shadow(9);cx.strokeStyle='#8a6a3a';cx.lineWidth=4;cx.beginPath();cx.moveTo(x,y);cx.quadraticCurveTo(x+6,y-18,x+3,y-32);cx.stroke();cx.strokeStyle='#2f9a4a';cx.lineWidth=3;const sw=Math.sin(T*1.5+x)*3;for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.7;cx.beginPath();cx.moveTo(x+3,y-32);cx.quadraticCurveTo(x+3+Math.cos(a)*10,y-36+Math.sin(a)*6,x+3+Math.cos(a)*20+sw,y-30+Math.sin(a)*14);cx.stroke()}break}
  case'candle':shadow(4);cx.fillStyle='#e8e0c8';cx.fillRect(x-2,y-9,4,9);cx.fillStyle='#ffd27a';cx.beginPath();cx.ellipse(x,y-12,2,3.4+Math.sin(T*12+x)*.8,0,0,TAU);cx.fill();lights&&lights.push([x,y-12,'#ffcf7a',42]);break;
  case'pillar':shadow(10);cx.fillStyle='#4a3a66';cx.fillRect(x-7,y-34,14,34);cx.fillStyle='#5d4a82';cx.fillRect(x-7,y-34,5,34);cx.fillStyle='#6b5a92';cx.fillRect(x-9,y-36,18,4);cx.fillRect(x-9,y-3,18,3);break;
  case'log':shadow(14);cx.fillStyle='#5a3d22';cx.beginPath();cx.roundRect?cx.roundRect(x-15,y-8,30,9,4):cx.rect(x-15,y-8,30,9);cx.fill();cx.fillStyle='#7a5a34';cx.beginPath();cx.ellipse(x+15,y-3.5,2.6,4.5,0,0,TAU);cx.fill();cx.fillStyle='#3f8a3a';cx.fillRect(x-10,y-9,12,2.4);break;
  case'pine':{shadow(12);cx.fillStyle='#5a3d22';cx.fillRect(x-2.5,y-14,5,14);const sw=Math.sin(T*1.3+x*.05)*1;for(let i=0;i<4;i++){cx.fillStyle=['#1f5a2c','#25682f','#2c7836','#348a3e'][i];cx.beginPath();cx.moveTo(x-16+i*3+sw*i*.3,y-10-i*11);cx.lineTo(x+sw*(i*.4),y-32-i*11);cx.lineTo(x+16-i*3+sw*i*.3,y-10-i*11);cx.closePath();cx.fill()}break}
  case'bigtree':{shadow(22);cx.fillStyle='#4e331c';cx.fillRect(x-6,y-30,12,30);cx.fillStyle='#3d2814';cx.fillRect(x-6,y-30,4,30);const sw=Math.sin(T*1+x*.05)*1.6;for(const [dx,dy,r,c] of [[0,-52,24,'#1f5f2c'],[-14,-44,16,'#26702f'],[15,-46,17,'#2a7a34'],[0,-62,16,'#32893b']]){cx.fillStyle=c;cx.beginPath();cx.arc(x+dx+sw,y+dy,r,0,TAU);cx.fill()}cx.fillStyle='rgba(255,255,200,.08)';cx.beginPath();cx.arc(x-6+sw,y-66,9,0,TAU);cx.fill();break}
  case'basalt':shadow(11);cx.fillStyle='#2f2522';cx.beginPath();cx.moveTo(x-10,y);cx.lineTo(x-8,y-14);cx.lineTo(x-2,y-18);cx.lineTo(x+4,y-14);cx.lineTo(x+10,y-6);cx.lineTo(x+10,y);cx.closePath();cx.fill();cx.fillStyle='rgba(255,120,40,.25)';cx.fillRect(x-8,y-14,2,14);cx.strokeStyle='rgba(255,140,50,'+(.3+.2*Math.sin(T*2+x))+')';cx.lineWidth=1;cx.beginPath();cx.moveTo(x-2,y-18);cx.lineTo(x+1,y-6);cx.stroke();break;
  case'vent':{shadow(9);cx.fillStyle='#3a2a25';cx.beginPath();cx.ellipse(x,y-3,9,4,0,0,TAU);cx.fill();cx.fillStyle='#ff7a2a';cx.beginPath();cx.ellipse(x,y-4,5,2,0,0,TAU);cx.fill();for(let i=0;i<3;i++){const k=(((T*.5+i/3+x*.01)%1)+1)%1;cx.fillStyle='rgba(70,60,60,'+(.35*(1-k))+')';cx.beginPath();cx.arc(x+Math.sin(k*6+i)*4,y-6-k*34,3+k*7,0,TAU);cx.fill()}lights&&lights.push([x,y-4,'#ff7a2a',44]);break}
  case'spire':shadow(10);cx.fillStyle='#35201c';cx.beginPath();cx.moveTo(x-9,y);cx.lineTo(x-3,y-38);cx.lineTo(x+9,y);cx.closePath();cx.fill();cx.fillStyle='rgba(255,100,30,.2)';cx.beginPath();cx.moveTo(x-3,y-38);cx.lineTo(x+4,y);cx.lineTo(x-4,y);cx.closePath();cx.fill();break;
  case'ember':{shadow(5);const f=Math.sin(T*8+x)*1.2;cx.fillStyle='#ff8a2a';cx.beginPath();cx.arc(x,y-4,3.4+f*.4,0,TAU);cx.fill();cx.fillStyle='#ffe27a';cx.beginPath();cx.arc(x,y-4,1.6,0,TAU);cx.fill();lights&&lights.push([x,y-4,'#ff8a2a',36]);break}
  case'snowpine':{shadow(12);cx.fillStyle='#5a4a3a';cx.fillRect(x-2.5,y-12,5,12);for(let i=0;i<4;i++){cx.fillStyle=['#2f5a52','#356a5c','#3c7a68','#448a74'][i];cx.beginPath();cx.moveTo(x-15+i*3,y-9-i*10);cx.lineTo(x,y-30-i*10);cx.lineTo(x+15-i*3,y-9-i*10);cx.closePath();cx.fill();cx.fillStyle='rgba(255,255,255,.88)';cx.beginPath();cx.moveTo(x-8+i*2,y-17-i*10);cx.lineTo(x,y-30-i*10);cx.lineTo(x+8-i*2,y-17-i*10);cx.closePath();cx.fill()}break}
  case'iceshard':{const col=o.c?'#bfe6ff':'#9fd6ff';shadow(8);cx.fillStyle=col;cx.globalAlpha=.88;cx.beginPath();cx.moveTo(x-7,y);cx.lineTo(x-4,y-18);cx.lineTo(x-1,y-6);cx.lineTo(x+2,y-24);cx.lineTo(x+8,y);cx.closePath();cx.fill();cx.globalAlpha=1;cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();cx.moveTo(x+2,y-24);cx.lineTo(x+4,y);cx.lineTo(x,y-4);cx.closePath();cx.fill();lights&&lights.push([x,y-10,'#9fe0ff',26]);break}
  case'grave':shadow(8);cx.fillStyle='#8a8aa0';cx.beginPath();cx.moveTo(x-6,y);cx.lineTo(x-6,y-12);cx.arc(x,y-12,6,Math.PI,0);cx.lineTo(x+6,y);cx.closePath();cx.fill();cx.strokeStyle='rgba(0,0,0,.35)';cx.lineWidth=1;cx.beginPath();cx.moveTo(x,y-14);cx.lineTo(x,y-7);cx.moveTo(x-3,y-11);cx.lineTo(x+3,y-11);cx.stroke();break;
 }};
/* iluminación aditiva de objetos luminosos */
FX.drawLights=function(cx,lights,T){cx.globalCompositeOperation='lighter';for(const l of lights){const f=.7+.3*Math.sin(T*9+l[0]);const g=cx.createRadialGradient(l[0],l[1],0,l[0],l[1],l[3]*f);g.addColorStop(0,l[2]);g.addColorStop(1,'rgba(0,0,0,0)');cx.globalAlpha=.32;cx.fillStyle=g;cx.fillRect(l[0]-l[3],l[1]-l[3],l[3]*2,l[3]*2)}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'};

/* ---------- partículas ambientales en pantalla ---------- */
const AMB=[];
FX.ambient=function(cx,stage,W,H,T,dt){const n=stage==='meadow'?34:stage==='cave'?36:stage==='coast'?30:stage==='glacier'?70:stage==='volcano'?50:stage==='forest'?38:40;
 while(AMB.length<n)AMB.push({x:Math.random()*W,y:Math.random()*H,v:.4+Math.random()*.9,p:Math.random()*TAU,s:1+Math.random()*2});
 for(const a of AMB){a.p+=dt*1.5;
  if(stage==='meadow'){a.x+=(18+a.v*10)*dt;a.y+=Math.sin(a.p)*14*dt+6*dt;cx.fillStyle='rgba(255,250,200,'+(.45+.3*Math.sin(a.p*2))+')';cx.beginPath();cx.arc(a.x,a.y,a.s*.9,0,TAU);cx.fill()}
  else if(stage==='cave'){a.y-=8*a.v*dt;a.x+=Math.sin(a.p)*8*dt;cx.fillStyle='rgba(220,200,170,'+(.25+.15*Math.sin(a.p*2))+')';cx.fillRect(a.x,a.y,a.s,a.s)}
  else if(stage==='forest'){a.y+=Math.sin(a.p*.6)*10*dt;a.x+=Math.cos(a.p*.5)*12*dt;cx.globalCompositeOperation='lighter';const g=.4+.5*Math.max(0,Math.sin(a.p*1.3));cx.fillStyle='rgba(200,255,120,'+g+')';cx.beginPath();cx.arc(a.x,a.y,a.s*1.3,0,TAU);cx.fill();cx.fillStyle='rgba(200,255,120,'+g*.1+')';cx.beginPath();cx.arc(a.x,a.y,a.s*4,0,TAU);cx.fill();cx.globalCompositeOperation='source-over'}
  else if(stage==='volcano'){a.y-=(30+a.v*40)*dt;a.x+=Math.sin(a.p)*14*dt+10*dt;cx.globalCompositeOperation='lighter';cx.fillStyle='rgba(255,'+(110+(a.s*40|0))+',40,'+(.5+.3*Math.sin(a.p*3))+')';cx.fillRect(a.x,a.y,a.s*1.3,a.s*1.3);cx.globalCompositeOperation='source-over'}
  else if(stage==='glacier'){a.y+=(22+a.v*30)*dt;a.x+=Math.sin(a.p*.7)*14*dt-10*dt;cx.fillStyle='rgba(255,255,255,'+(.65+.25*Math.sin(a.p))+')';cx.beginPath();cx.arc(a.x,a.y,a.s*.9,0,TAU);cx.fill()}
  else if(stage==='coast'){a.y-=16*a.v*dt;a.x+=Math.sin(a.p)*10*dt;cx.strokeStyle='rgba(255,255,255,'+(.3+.2*Math.sin(a.p))+')';cx.lineWidth=1;cx.beginPath();cx.arc(a.x,a.y,a.s*1.6,0,TAU);cx.stroke()}
  else{a.y-=12*a.v*dt;a.x+=Math.sin(a.p)*14*dt;cx.globalCompositeOperation='lighter';cx.fillStyle='rgba(170,120,255,'+(.4+.3*Math.sin(a.p*2))+')';cx.beginPath();cx.arc(a.x,a.y,a.s*1.1,0,TAU);cx.fill();cx.globalCompositeOperation='source-over'}
  if(a.x>W+10)a.x=-10;if(a.x<-10)a.x=W+10;if(a.y<-10)a.y=H+10;if(a.y>H+10)a.y=-10}};

/* ---------- música procedural ligera ---------- */
let AC=null,mTimer=null,mStep=0,mOn=false,mBoss=false;
FX.audio=function(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC};
const SC=[0,3,5,7,10,12,15,17],SCB=[0,1,4,5,7,8,11,12];
function note(f,t,d,v,type){const a=AC;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
FX.music=function(on,boss){mBoss=!!boss;if(on===mOn)return;mOn=on;clearInterval(mTimer);if(!on)return;if(!FX.audio())return;
 const base=110;mStep=0;mTimer=setInterval(()=>{if(!AC)return;const t=AC.currentTime+.05,sc=mBoss?SCB:SC,s=mStep++,q=mBoss?.14:.2;
  if(s%2===0){const root=[0,0,5,7][(s>>3)&3];note(base*Math.pow(2,(root)/12),t,q*3.2,.035,'triangle')}
  const k=sc[(s*3+((s>>2)%3)*2)%sc.length];if(s%4!==3||mBoss)note(base*4*Math.pow(2,k/12),t,q*1.8,.018,mBoss?'sawtooth':'square');
  if(mBoss&&s%2===1)note(base*Math.pow(2,sc[s%sc.length]/12),t,.08,.03,'square')},mBoss?150:210)};
})();
