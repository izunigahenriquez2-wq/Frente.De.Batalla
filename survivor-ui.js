/* Ecos Survivor — interfaz: render en canvas, menús, controles táctiles/teclado, sonido. */
(function(){
const $=id=>document.getElementById(id),SP=window.SV_SP,TY=SV.TYPES,S=()=>SVG.S;
const cv=$('cv'),cx=cv.getContext('2d');let W=0,H=0,DPR=1,Z=2.2;
const TAU=Math.PI*2;
/* ---------- imágenes ---------- */
const IM={};
function img(url){let i=IM[url];if(!i){i=IM[url]=new Image();i.ld=0;i.onload=()=>{i.ld=1};i.onerror=()=>{i.ld=-1};i.src=url}return i}
const FXM={};
function fx(name){const i=img('assets/fx/'+name+'.None.png');if(i.ld!==1)return null;if(!FXM[name]){const h=i.naturalHeight;FXM[name]=[h,Math.max(1,Math.round(i.naturalWidth/h))]}return i}
function spr(dex){const sp=SP[dex];if(!sp)return null;const i=img('assets/actors/'+dex+'/Walk-Anim.png');return i.ld===1?i:null}
function drawSpr(dex,x,y,face,t,size,o){o=o||{};const sp=SP[dex],i=spr(dex);if(!sp)return;
 const w=sp[7][0],h=sp[7][1],n=sp[7][2].length,dur=sp[7][2][0]||.07;
 const k=(2-Math.round(face/(Math.PI/4))+16)%8;let f=o.still?0:Math.floor(t/(dur*1.7))%n;
 const dw=w*size,dh=h*size;
 /* sombra */
 cx.fillStyle='rgba(0,0,0,.28)';cx.beginPath();cx.ellipse(x,y+dh*.30,dw*.3,dh*.1,0,0,TAU);cx.fill();
 if(!i){cx.fillStyle='#9ab';cx.beginPath();cx.arc(x,y,10*size,0,TAU);cx.fill();return}
 if(o.alpha!=null)cx.globalAlpha=o.alpha;
 cx.drawImage(i,f*w,k*h,w,h,x-dw/2,y-dh*.62,dw,dh);
 if(o.flash){cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,o.flash);cx.drawImage(i,f*w,k*h,w,h,x-dw/2,y-dh*.62,dw,dh);cx.globalCompositeOperation='source-over'}
 cx.globalAlpha=1}
/* ---------- sonido ---------- */
let AC=null;function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC}
function beep(f,d,v,type,sl){if(!S().sound)return;const a=ac();if(!a)return;try{const o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.value=f;if(sl)o.frequency.linearRampToValueAtTime(f+sl,a.currentTime+d);g.gain.value=v||.04;g.gain.linearRampToValueAtTime(0,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}}
const cries={};function cry(dex){if(!S().sound)return;try{let a=cries[dex];if(!a)a=cries[dex]=new Audio('cries/'+dex+'.mp3');a.volume=.35;a.currentTime=0;a.play().catch(()=>{})}catch(e){}}
let lastCoin=0;
function playSounds(G){for(const s of G.sound){const k=s[0];if(k==='coin'){const n=performance.now();if(n-lastCoin>70){lastCoin=n;beep(880,.05,.025,'triangle',300)}}else if(k==='hurt')beep(120,.12,.06,'sawtooth',-50);else if(k==='up'){beep(520,.1,.05,'triangle',300);setTimeout(()=>beep(780,.14,.05,'triangle',200),90)}else if(k==='evo'){beep(440,.12,.05,'triangle',200);setTimeout(()=>beep(660,.12,.05,'triangle',200),110);setTimeout(()=>beep(990,.2,.05,'triangle',200),230)}else if(k==='boom')beep(90,.35,.08,'sawtooth',-60);else if(k==='boss')beep(150,.4,.07,'sawtooth',60);else if(k==='cry')cry(s[1])}G.sound.length=0}

/* ---------- fondo ---------- */
let PAT=null,PATkey='';
function makePattern(st){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const cols=st.bg;
 for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){g.fillStyle=cols[((x+y)/32+((x/32)*7%3|0))%3|0];g.fillRect(x,y,32,32)}
 let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;g.fillStyle=st.deco;
 for(let i=0;i<46;i++){const x=rnd()*256|0,y=rnd()*256|0;g.globalAlpha=.35+rnd()*.3;if(st.ico==='⛰️'||st.ico==='🏚️'){g.fillRect(x,y,3+rnd()*5|0,2)}else if(st.ico==='🌊'){g.fillRect(x,y,2,2);g.fillRect(x+3,y+1,2,1)}else{g.fillRect(x,y,1,4);g.fillRect(x+2,y+1,1,3);g.fillRect(x-2,y+1,1,3)}}
 g.globalAlpha=1;return cx.createPattern(c,'repeat')}
/* ---------- partícula de clima ---------- */
const WP=[];function weatherDraw(G,t){const w=G.weather;if(w==='clear')return;
 const n=w==='rain'?90:w==='hail'?60:w==='sand'?70:w==='fog'?0:0;
 if(WP.length<n)while(WP.length<n)WP.push({x:Math.random()*W,y:Math.random()*H,v:.6+Math.random()*.8});
 cx.save();cx.setTransform(DPR,0,0,DPR,0,0);
 if(w==='rain'){cx.strokeStyle='rgba(170,200,255,.55)';cx.lineWidth=1;cx.beginPath();for(const p of WP){p.y+=700*p.v/60;p.x-=120*p.v/60;if(p.y>H){p.y=-10;p.x=Math.random()*W}if(p.x<0)p.x=W;cx.moveTo(p.x,p.y);cx.lineTo(p.x+4,p.y-14)}cx.stroke();cx.fillStyle='rgba(20,40,90,.12)';cx.fillRect(0,0,W,H)}
 else if(w==='hail'){cx.fillStyle='rgba(235,250,255,.8)';for(const p of WP){p.y+=520*p.v/60;p.x-=60*p.v/60;if(p.y>H){p.y=-6;p.x=Math.random()*W}cx.fillRect(p.x,p.y,3,3)}cx.fillStyle='rgba(120,170,230,.1)';cx.fillRect(0,0,W,H)}
 else if(w==='sand'){cx.fillStyle='rgba(225,190,110,.5)';for(const p of WP){p.x+=520*p.v/60;p.y+=40*p.v/60;if(p.x>W){p.x=-6;p.y=Math.random()*H}cx.fillRect(p.x,p.y,6,2)}cx.fillStyle='rgba(200,150,60,.16)';cx.fillRect(0,0,W,H)}
 else if(w==='sun'){const g=cx.createRadialGradient(W*.85,-H*.1,10,W*.85,-H*.1,W*.9);g.addColorStop(0,'rgba(255,230,140,.35)');g.addColorStop(1,'rgba(255,200,80,0)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 else if(w==='fog'){const g=cx.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,Math.max(W,H)*.65);g.addColorStop(0,'rgba(200,190,230,0)');g.addColorStop(1,'rgba(200,190,230,.35)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 cx.restore()}

/* ---------- dibujar un fx en tira ---------- */
function drawStrip(name,x,y,size,frac,o){o=o||{};const im=fx(name);if(!im)return false;const m=FXM[name],h=m[0],n=m[1];const fr=o.loop?Math.floor(frac*n*1.0)%n:Math.min(n-1,Math.floor(frac*n));
 cx.save();if(o.al!=null)cx.globalAlpha=o.al;cx.translate(x,y);if(o.rot)cx.rotate(o.rot);cx.drawImage(im,fr*h,0,h,h,-size/2,-size/2,size,size);cx.restore();return true}

/* ---------- render principal ---------- */
let camx=0,camy=0,T=0;
function render(G,dt){T+=dt;const P=G.P;
 cx.setTransform(DPR,0,0,DPR,0,0);cx.fillStyle='#10212b';cx.fillRect(0,0,W,H);
 camx+=(P.x-camx)*Math.min(1,dt*12);camy+=(P.y-camy)*Math.min(1,dt*12);if(Math.abs(P.x-camx)>400||Math.abs(P.y-camy)>400){camx=P.x;camy=P.y}
 let sx=0,sy=0;if(G.shake>0){sx=(Math.random()-.5)*G.shake*22;sy=(Math.random()-.5)*G.shake*22}
 cx.setTransform(DPR*Z,0,0,DPR*Z,DPR*(W/2-camx*Z+sx),DPR*(H/2-camy*Z+sy));
 const vw=W/Z,vh=H/Z,x0=camx-vw/2-60,y0=camy-vh/2-60,x1=camx+vw/2+60,y1=camy+vh/2+60;
 const key=G.stage;if(PATkey!==key){PAT=makePattern(G.st);PATkey=key}
 if(G.rift){/* arena */
  const c=G.rift.c,col=TY[G.rift.type][2];cx.fillStyle='#0c0a16';cx.fillRect(x0,y0,x1-x0,y1-y0);
  const g=cx.createRadialGradient(c.x,c.y,20,c.x,c.y,G.rift.R);g.addColorStop(0,'#2a2548');g.addColorStop(1,'#15112a');cx.fillStyle=g;cx.beginPath();cx.arc(c.x,c.y,G.rift.R,0,TAU);cx.fill();
  cx.strokeStyle=col;cx.lineWidth=4;cx.globalAlpha=.8;cx.beginPath();cx.arc(c.x,c.y,G.rift.R,0,TAU);cx.stroke();cx.globalAlpha=.25;cx.lineWidth=14;cx.stroke();cx.globalAlpha=1}
 else{cx.fillStyle=PAT;cx.fillRect(x0,y0,x1-x0,y1-y0)}
 /* tele */
 for(const t of G.tele){if(t.t<0)continue;const f=Math.min(1,t.t/t.dur);cx.save();
  if(t.k==='circle'){cx.fillStyle='rgba(255,60,60,.16)';cx.strokeStyle='rgba(255,90,90,.85)';cx.lineWidth=2;cx.beginPath();cx.arc(t.x,t.y,t.r,0,TAU);cx.fill();cx.stroke();cx.fillStyle='rgba(255,70,70,.32)';cx.beginPath();cx.arc(t.x,t.y,t.r*f,0,TAU);cx.fill()}
  else{cx.translate(t.x,t.y);cx.rotate(t.a);cx.fillStyle='rgba(255,60,60,.14)';cx.strokeStyle='rgba(255,90,90,.8)';cx.lineWidth=2;cx.fillRect(0,-t.w,t.len,t.w*2);cx.strokeRect(0,-t.w,t.len,t.w*2);cx.fillStyle='rgba(255,70,70,.3)';cx.fillRect(0,-t.w,t.len*f,t.w*2)}
  cx.restore()}
 /* zonas */
 for(const z of G.zones){const col=TY[z.type][2],a=Math.min(1,(z.dur-z.t)/.6);cx.globalAlpha=.28*a;cx.fillStyle=col;cx.beginPath();cx.arc(z.x,z.y,z.r,0,TAU);cx.fill();cx.globalAlpha=.7*a;cx.strokeStyle=col;cx.lineWidth=2;cx.stroke();cx.globalAlpha=1;
  if(z.fx)drawStrip(z.fx,z.x,z.y,z.r*1.6,(T*1.4)%1,{loop:1,al:.65*a})}
 /* avisos de rayo */
 for(const s of G.strikes){if(s.t<0)continue;const f=s.t/s.delay;cx.strokeStyle=TY[s.type][2];cx.globalAlpha=.8;cx.lineWidth=2;cx.beginPath();cx.arc(s.x,s.y,s.r*(.4+.6*f),0,TAU);cx.stroke();cx.globalAlpha=.25;cx.fillStyle=TY[s.type][2];cx.fill();cx.globalAlpha=1}
 /* pickups */
 for(const p of G.pk){if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;const bob=Math.sin(T*5+p.x)*1.5;
  if(p.kind==='gem'){const c=p.v>=8?'#e07bff':p.v>=3?'#59e08a':'#5ac8ff';cx.fillStyle=c;cx.strokeStyle='#fff';cx.lineWidth=1;const r=p.v>=8?6:p.v>=3?4.8:3.8;cx.beginPath();cx.moveTo(p.x,p.y-r+bob);cx.lineTo(p.x+r*.8,p.y+bob);cx.lineTo(p.x,p.y+r+bob);cx.lineTo(p.x-r*.8,p.y+bob);cx.closePath();cx.fill();cx.stroke()}
  else if(p.kind==='coin'){cx.fillStyle='#ffd34a';cx.strokeStyle='#a87a10';cx.lineWidth=1;cx.beginPath();cx.ellipse(p.x,p.y+bob,4.5*Math.abs(Math.cos(T*4+p.y))+1,4.5,0,0,TAU);cx.fill();cx.stroke()}
  else{cx.font='15px sans-serif';cx.textAlign='center';cx.fillText(p.kind==='berry'?'🍎':p.kind==='magnet'?'🧲':p.kind==='bomb'?'💣':'🍬',p.x,p.y+5+bob)}}
 for(const c of G.chests){cx.font='22px sans-serif';cx.textAlign='center';const b=Math.sin(T*4)*2;cx.fillText(c.kind==='boss'?'🎁':'📦',c.x,c.y+7+b);cx.strokeStyle='rgba(255,230,120,'+(.4+.3*Math.sin(T*6))+')';cx.lineWidth=2;cx.beginPath();cx.arc(c.x,c.y,18,0,TAU);cx.stroke()}
 /* portal */
 if(G.portal){const p=G.portal,col=TY[p.type][2];for(let i=0;i<3;i++){cx.strokeStyle=col;cx.globalAlpha=.8-i*.2;cx.lineWidth=3;cx.beginPath();cx.ellipse(p.x,p.y,26-i*6,34-i*8,T*(1+i*.4)*(i%2?-1:1),0,TAU);cx.stroke()}cx.globalAlpha=.3;cx.fillStyle=col;cx.beginPath();cx.ellipse(p.x,p.y,24,32,0,0,TAU);cx.fill();cx.globalAlpha=1;cx.font='bold 9px sans-serif';cx.fillStyle='#fff';cx.textAlign='center';cx.fillText('PORTAL',p.x,p.y-42)}
 /* entidades ordenadas por y */
 const L=[];
 for(const e of G.E){if(e.x<x0-40||e.x>x1+40||e.y<y0-40||e.y>y1+40)continue;L.push(e)}
 L.push(P);L.sort((a,b)=>a.y-b.y);
 for(const e of L){
  if(e===P){const al=(P.inv>0&&Math.floor(T*20)%2)?.45:1;
   if(P.guard>0){cx.strokeStyle='rgba(120,220,255,.85)';cx.lineWidth=3;cx.beginPath();cx.arc(P.x,P.y,26,0,TAU);cx.stroke()}
   drawSpr(P.dex,P.x,P.y,P.face||0,T,1,{still:!(P.vx||P.vy),alpha:al,flash:P.hurt>0?.7:0});
   if(P.evoFlash>0){P.evoFlash-=dt;cx.globalAlpha=Math.max(0,P.evoFlash);cx.fillStyle='#fff';cx.beginPath();cx.arc(P.x,P.y,30,0,TAU);cx.fill();cx.globalAlpha=1}
   /* barra de vida */
   const bw=34;cx.fillStyle='rgba(0,0,0,.65)';cx.fillRect(P.x-bw/2-1,P.y+24,bw+2,6);cx.fillStyle=P.hp/P.mhp>.35?'#5be07a':'#ff6a5a';cx.fillRect(P.x-bw/2,P.y+25,bw*Math.max(0,P.hp/P.mhp),4);continue}
  const sc=e.sc||1,a=e.dying>0?Math.max(0,e.dying/.25):1;
  if(e.elite||e.boss){cx.save();cx.shadowColor=e.boss?'#ff5a5a':'#ffd34a';cx.shadowBlur=14;}
  drawSpr(e.dex,e.x,e.y,e.face||0,T+e.t0,sc*(e.boss?1:1),{alpha:a,flash:e.flash>0?.8:0,still:e.stun>0});
  if(e.elite||e.boss)cx.restore();
  if(e.shield>0){cx.strokeStyle='rgba(120,200,255,.7)';cx.lineWidth=2;cx.beginPath();cx.arc(e.x,e.y,e.r+4,0,TAU);cx.stroke()}
  if(e.stun>0){cx.font='10px sans-serif';cx.textAlign='center';cx.fillText('💫',e.x,e.y-e.r-6)}
  if(e.fleeing){cx.font='11px sans-serif';cx.textAlign='center';cx.fillText('🪙',e.x,e.y-e.r-6)}
  if(e.arch==='charger'&&e.st==='wind'){cx.strokeStyle='rgba(255,80,80,.7)';cx.lineWidth=2;cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x+Math.cos(e.ca)*140,e.y+Math.sin(e.ca)*140);cx.stroke()}
  if(!e.boss&&(e.elite||e.hp<e.mhp)&&e.dying<=0){const bw=e.elite?30:18;cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(e.x-bw/2,e.y-e.r-9,bw,3);cx.fillStyle=e.elite?'#ffd34a':'#ff6a5a';cx.fillRect(e.x-bw/2,e.y-e.r-9,bw*Math.max(0,e.hp/e.mhp),3)}}
 /* órbitas */
 for(const o of G.orbs){if(!drawStrip(o.fx||'Rock_Piece_Rotating',o.x,o.y,o.r*2.4,(T*1.2)%1,{loop:1})){cx.fillStyle='#b8a46a';cx.beginPath();cx.arc(o.x,o.y,o.r*.8,0,TAU);cx.fill()}}
 /* proyectiles del jugador */
 for(const p of G.pr){if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;const ang=Math.atan2(p.vy,p.vx);
  const ok=p.fx&&drawStrip(p.fx,p.x,p.y,Math.max(22,p.r*2.8),(T*1.3+p.id*.13)%1,{loop:1,rot:p.boom?T*14:ang});
  if(!ok){cx.fillStyle=TY[p.type][2];cx.beginPath();cx.arc(p.x,p.y,p.r,0,TAU);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1;cx.stroke()}}
 /* proyectiles enemigos */
 for(const p of G.ep){if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;cx.fillStyle=TY[p.type][2];cx.strokeStyle='#220';cx.lineWidth=2;cx.beginPath();cx.arc(p.x,p.y,p.r,0,TAU);cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.7)';cx.beginPath();cx.arc(p.x-2,p.y-2,2.4,0,TAU);cx.fill()}
 /* rayos */
 for(const b of G.beams){const f=1-b.t/b.dur;cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.globalAlpha=.85*f;cx.fillStyle=b.col;cx.fillRect(0,-b.w*.7,b.len,b.w*1.4);cx.fillStyle='#fff';cx.fillRect(0,-b.w*.28,b.len,b.w*.56);cx.restore()}
 for(const a of G.arcs){}
 /* arcos eléctricos */
 for(let i=G.arcs.length-1;i>=0;i--){const a=G.arcs[i];a.t+=dt;if(a.t>.2){G.arcs.splice(i,1);continue}cx.strokeStyle=a.col;cx.lineWidth=3;cx.globalAlpha=1-a.t/.2;cx.beginPath();cx.moveTo(a.x1,a.y1);const n=5;for(let k=1;k<n;k++){const f=k/n;cx.lineTo(a.x1+(a.x2-a.x1)*f+(Math.random()-.5)*14,a.y1+(a.y2-a.y1)*f+(Math.random()-.5)*14)}cx.lineTo(a.x2,a.y2);cx.stroke();cx.globalAlpha=1}
 /* efectos */
 for(const f of G.fx){if(f.follow){f.x=P.x;f.y=P.y}drawStrip(f.n,f.x,f.y,f.s,f.t/f.dur,{loop:f.follow&&f.n!=='Protect'?0:0,al:f.al})}
 /* textos de daño */
 cx.textAlign='center';for(const t of G.txt){const k=t.t/.8;cx.globalAlpha=1-k*k;cx.font=(t.big?'800 13px':'700 10px')+' Nunito,sans-serif';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.8)';cx.strokeText(t.s,t.x,t.y-k*24);cx.fillStyle=t.col;cx.fillText(t.s,t.x,t.y-k*24)}cx.globalAlpha=1;
 /* HUD */
 cx.setTransform(DPR,0,0,DPR,0,0);weatherDraw(G,T);hud(G)}

function hud(G){const P=G.P;cx.textBaseline='alphabetic';
 /* flecha del portal / cofres */
 const arrow=(tx,ty,col,ico)=>{const dx=tx-P.x,dy=ty-P.y;if(Math.abs(dx)<W/Z/2-20&&Math.abs(dy)<H/Z/2-20)return;const a=Math.atan2(dy,dx),r=Math.min(W,H)/2-34,x=W/2+Math.cos(a)*r*(W/H>1.4?1.5:1),y=H/2+Math.sin(a)*r;cx.save();cx.translate(Math.max(24,Math.min(W-24,x)),Math.max(70,Math.min(H-24,y)));cx.rotate(a);cx.fillStyle=col;cx.beginPath();cx.moveTo(14,0);cx.lineTo(-8,-9);cx.lineTo(-8,9);cx.closePath();cx.fill();cx.rotate(-a);cx.font='14px sans-serif';cx.textAlign='center';cx.fillText(ico,0,-14);cx.restore()};
 if(G.portal)arrow(G.portal.x,G.portal.y,TY[G.portal.type][2],'🌀');
 for(const c of G.chests)arrow(c.x,c.y,'#ffd34a','📦');
 /* barra de XP */
 const need=SVG.xpNeed(P.lv);cx.fillStyle='rgba(0,0,0,.55)';cx.fillRect(0,0,W,16);cx.fillStyle='#5ac8ff';cx.fillRect(0,0,W*Math.min(1,P.xp/need),16);
 cx.font='800 11px Nunito,sans-serif';cx.textAlign='right';cx.fillStyle='#fff';cx.fillText('Nv. '+P.lv,W-8,12);
 /* tiempo */
 const t=Math.floor(G.t),mm=String(Math.floor(t/60)).padStart(2,'0'),ss=String(t%60).padStart(2,'0');
 cx.textAlign='center';cx.font='900 22px Nunito,sans-serif';cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,.7)';cx.strokeText(mm+':'+ss,W/2,40);cx.fillStyle='#fff';cx.fillText(mm+':'+ss,W/2,40);
 cx.font='700 10px Nunito,sans-serif';cx.fillStyle='#cfe';cx.fillText((G.rift?'⚔ PORTAL LEGENDARIO':G.won?'∞ MODO INFINITO':'Meta '+SV.WIN_MIN+':00')+'  ·  '+SV.WEATHER[G.weather][1]+' '+SV.WEATHER[G.weather][0],W/2,54);
 /* vida */
 cx.textAlign='left';cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(8,22,130,14);cx.fillStyle=P.hp/P.mhp>.35?'#5be07a':'#ff6a5a';cx.fillRect(9,23,128*Math.max(0,P.hp/P.mhp),12);
 cx.font='800 10px Nunito,sans-serif';cx.fillStyle='#fff';cx.fillText(Math.ceil(Math.max(0,P.hp))+' / '+P.mhp+(P.rev?'  ✨'+P.rev:'')+(P.sash?'  🧵'+P.sash:''),13,33);
 /* monedas / kills */
 cx.textAlign='right';cx.font='800 13px Nunito,sans-serif';cx.fillStyle='#ffd34a';cx.fillText('🪙 '+Math.floor(G.coins),W-56,36);cx.fillStyle='#e8eee8';cx.fillText('☠ '+G.kills,W-56,52);
 /* iconos de movimientos y objetos */
 let ix=8;const iy=44;
 for(const m of P.moves){const d=SV.MOVES[m.id];cx.fillStyle='rgba(0,0,0,.55)';cx.fillRect(ix,iy,30,30);cx.strokeStyle=TY[d.t][2];cx.lineWidth=2;cx.strokeRect(ix,iy,30,30);
  cx.font='16px sans-serif';cx.textAlign='center';cx.fillStyle='#fff';cx.fillText(d.evo?'🌟':TY[d.t][1],ix+15,iy+20);
  if(m.cdMax&&d.k!=='orbit'){const f=Math.max(0,Math.min(1,m.cd/m.cdMax));cx.fillStyle='rgba(0,0,0,.5)';cx.fillRect(ix,iy+30*(1-f),30,30*f)}
  cx.font='800 9px Nunito,sans-serif';cx.fillStyle='#ffe';cx.fillText(m.lv>=SV.MAXLV?'MAX':m.lv,ix+15,iy+28);if(m.bond||m.isBondChild){cx.fillText('🔗',ix+24,iy+9)}ix+=33}
 ix=8;const jy=iy+34;
 for(const id in P.items){const it=SV.ITEMS[id];cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(ix,jy,24,24);cx.font='13px sans-serif';cx.textAlign='center';cx.fillStyle='#fff';cx.fillText(it.ico,ix+12,jy+16);cx.font='800 8px Nunito,sans-serif';cx.fillStyle='#ffd34a';cx.fillText(P.items[id],ix+20,jy+22);ix+=26}
 /* jefe */
 if(G.boss&&G.boss.hp>0){const b=G.boss,bw=Math.min(380,W*.6),bx=W/2-bw/2,by=H-34;cx.fillStyle='rgba(0,0,0,.7)';cx.fillRect(bx-2,by-2,bw+4,14);cx.fillStyle=G.rift?TY[G.rift.type][2]:'#ff5a5a';cx.fillRect(bx,by,bw*Math.max(0,b.hp/b.mhp),10);cx.font='800 11px Nunito,sans-serif';cx.textAlign='center';cx.fillStyle='#fff';cx.fillText((G.rift?'LEGENDARIO · ':'JEFE · ')+b.bName,W/2,by-5)}
 /* avisos */
 let ty=H-60-(G.boss?24:0);cx.textAlign='center';
 for(const t of G.toasts.slice(-3)){const a=Math.min(1,(4-t.t)*2,t.t*5);cx.globalAlpha=a;cx.font='800 13px Nunito,sans-serif';const w=cx.measureText(t.s).width+22;cx.fillStyle=t.k==='boss'?'rgba(150,30,30,.85)':t.k==='evo'?'rgba(60,40,140,.88)':t.k==='rift'?'rgba(40,80,150,.88)':t.k==='chest'?'rgba(120,90,10,.88)':t.k==='warn'?'rgba(120,70,10,.85)':'rgba(10,20,30,.8)';
  cx.fillRect(W/2-w/2,ty-15,w,22);cx.fillStyle='#fff';cx.fillText(t.s,W/2,ty);ty-=26;cx.globalAlpha=1}
 /* viñeta de vida baja */
 if(P.hp/P.mhp<.3){const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(255,0,0,0)');g.addColorStop(1,'rgba(255,0,0,'+(.18+.1*Math.sin(T*8))+')');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 /* joystick */
 if(joy.on){cx.globalAlpha=.55;cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(joy.x0,joy.y0,46,0,TAU);cx.stroke();cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();cx.arc(joy.x0+joy.dx*46,joy.y0+joy.dy*46,20,0,TAU);cx.fill();cx.globalAlpha=1}}

/* ---------- entrada ---------- */
const keys={};const joy={on:false,id:null,x0:0,y0:0,dx:0,dy:0};
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)&&inRun())e.preventDefault();
 if(k==='escape'||k==='p'){if(inRun())togglePause();else if(paused)togglePause()}
 if(k==='m'){S().sound=S().sound?0:1;SVG.persist();toast2(S().sound?'Sonido activado':'Sonido desactivado')}});
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
function kinput(){let x=0,y=0;if(keys.a||keys.arrowleft)x--;if(keys.d||keys.arrowright)x++;if(keys.w||keys.arrowup)y--;if(keys.s||keys.arrowdown)y++;return{x,y}}
cv.addEventListener('pointerdown',e=>{if(!inRun()||joy.on)return;if(e.pointerType==='mouse'&&e.button!==0)return;joy.on=true;joy.id=e.pointerId;joy.x0=e.clientX;joy.y0=e.clientY;joy.dx=joy.dy=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!joy.on||e.pointerId!==joy.id)return;let dx=(e.clientX-joy.x0)/46,dy=(e.clientY-joy.y0)/46;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;joy.x0=e.clientX-dx*46;joy.y0=e.clientY-dy*46}joy.dx=dx;joy.dy=dy});
const endJoy=e=>{if(e.pointerId===joy.id){joy.on=false;joy.dx=joy.dy=0}};cv.addEventListener('pointerup',endJoy);cv.addEventListener('pointercancel',endJoy);
cv.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- estado de la interfaz ---------- */
let mode='menu',paused=false,G=null,last=0,sel={partner:null,stage:null};
const inRun=()=>mode==='run'&&G&&!G.over&&G.mode!=='cards'&&G.mode!=='won'&&!paused;
function ov(html,cls){const o=$('ov');o.className='ov '+(cls||'');o.innerHTML=html;o.style.display=html?'flex':'none'}
function toast2(s){const t=$('tt');t.textContent=s;t.style.opacity=1;clearTimeout(toast2.h);toast2.h=setTimeout(()=>t.style.opacity=0,1800)}
function thumb(dex,sz){const sp=SP[dex];if(!sp)return'';const w=sp[7][0],h=sp[7][1];const k=Math.min(sz/w,sz/h);return`<span class="th" style="width:${sz}px;height:${sz}px"><span style="display:block;width:${w}px;height:${h}px;background:url(assets/actors/${dex}/Walk-Anim.png) 0 0 no-repeat;transform:scale(${k});transform-origin:0 0;image-rendering:pixelated;margin:${(sz-h*k)/2}px 0 0 ${(sz-w*k)/2}px"></span></span>`}
const chips=ts=>ts.map(t=>`<i class="chip" style="background:${TY[t][2]}">${TY[t][1]} ${TY[t][0]}</i>`).join('');
const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

/* ---------- menús ---------- */
function title(){mode='menu';G=null;const s=S();
 ov(`<div class="panel title"><div class="logo">ECOS<small>SUPERVIVIENTES</small></div><p class="sub">Sobrevive a hordas de Pokémon, evoluciona tus movimientos y derrota a jefes y legendarios.</p>
 <div class="coins">🪙 ${s.coins} monedas · ☠ ${s.kills} derrotados · ${s.runs} partidas</div>
 <button class="btn big" onclick="SVUI.pickPartner()">▶ Jugar</button><button class="btn" onclick="SVUI.shop()">🛒 Mejoras permanentes</button><button class="btn" onclick="SVUI.help()">❓ Cómo jugar</button>
 <button class="btn ghost" onclick="SVUI.snd()">${s.sound?'🔊 Sonido: sí':'🔇 Sonido: no'}</button><a class="btn ghost" href="dungeon.html">← Volver a Ecos</a></div>`)}
function help(){ov(`<div class="panel help"><h2>Cómo jugar</h2><ul>
 <li><b>Moverte:</b> WASD / flechas, o arrastra el dedo (joystick flotante). Tus movimientos atacan solos.</li>
 <li><b>Subir de nivel:</b> recoge gemas azules. Elige 1 de 3 cartas: movimiento nuevo, mejora o objeto equipado (máx. 4 movimientos y 6 objetos).</li>
 <li><b>Evolución de movimientos:</b> sube un movimiento al nivel MAX y equipa el objeto de su tipo (p. ej. Carbón para fuego) para evolucionarlo; los cofres de jefes también lo hacen.</li>
 <li><b>Tu Pokémon evoluciona</b> al nivel 12 y 26 (más vida y daño).</li>
 <li><b>Tipos y clima:</b> los ataques superefectivos hacen más daño; el clima potencia o debilita tipos.</li>
 <li><b>Enemigos:</b> los hay que curan, protegen, invocan, embisten, disparan o <b>roban monedas</b> (¡derrota al ladrón!). Los élite sueltan cofre.</li>
 <li><b>Jefes</b> cada 3 min con 4 ataques telegrafiados (círculos y líneas rojas: ¡esquívalos!).</li>
 <li><b>Portales legendarios:</b> entra en un portal para enfrentar a un legendario en una arena; al ganar obtienes un cofre y un <b>Vínculo</b> (dos movimientos se lanzan juntos con +30% de daño).</li>
 <li>Sobrevive ${SV.WIN_MIN} minutos para ganar; luego puedes seguir en modo infinito. Las monedas se gastan en mejoras permanentes y en nuevos compañeros.</li></ul>
 <button class="btn" onclick="SVUI.title()">Volver</button></div>`,'scroll')}
function shop(){const s=S();let h=`<div class="panel shop"><h2>Mejoras permanentes</h2><div class="coins">🪙 ${s.coins}</div><div class="grid">`;
 for(const m of SV.META){const l=s.meta[m.id]||0,max=l>=m.max,c=SV.metaCost(m,l);h+=`<div class="card sm"><div class="ico">${m.ico}</div><b>${m.n}</b><small>${m.d}</small><div class="pips">${'●'.repeat(l)}${'○'.repeat(m.max-l)}</div><button class="btn ${max?'ghost':s.coins>=c?'':'dis'}" onclick="SVUI.buyMeta('${m.id}')">${max?'MAX':'🪙 '+c}</button></div>`}
 ov(h+`</div><button class="btn" onclick="SVUI.title()">Volver</button></div>`,'scroll')}
function buyMeta(id){const s=S(),m=SV.META.find(x=>x.id===id),l=s.meta[id]||0;if(l>=m.max)return;const c=SV.metaCost(m,l);if(s.coins<c){toast2('No tienes suficientes monedas');return}s.coins-=c;s.meta[id]=l+1;SVG.persist();beep(660,.1,.05,'triangle',200);shop()}
function pickPartner(){const s=S();let h=`<div class="panel part"><h2>Elige tu compañero</h2><div class="coins">🪙 ${s.coins}</div><div class="grid">`;
 for(const k of Object.keys(SV.PARTNERS)){const d=+k,sp=SP[d];if(!sp)continue;const own=s.owned[d],pr=SV.PARTNERS[d][0];
  h+=`<div class="card ${own?'':'lock'} ${sel.partner===d?'on':''}" onclick="SVUI.selPartner(${d})">${thumb(d,64)}<b>${sp[0]}</b><div>${chips(sp[1])}</div><small>PS ${sp[2]} · VEL ${sp[3]}</small><small class="tr">${SV.PARTNERS[d][1]}</small>${own?'':`<button class="btn ${s.coins>=pr?'':'dis'}" onclick="event.stopPropagation();SVUI.buy(${d})">🔒 🪙 ${pr}</button>`}</div>`}
 ov(h+`</div><div class="row"><button class="btn" onclick="SVUI.title()">Volver</button><button class="btn big" onclick="SVUI.pickStage()">Siguiente →</button></div></div>`,'scroll')}
function selPartner(d){if(!S().owned[d]){toast2('Compra este compañero con monedas');return}sel.partner=d;S().lastPartner=d;pickPartner()}
function buy(d){const s=S(),pr=SV.PARTNERS[d][0];if(s.coins<pr){toast2('No tienes suficientes monedas');return}s.coins-=pr;s.owned[d]=1;sel.partner=d;SVG.persist();beep(660,.1,.05,'triangle',200);cry(d);pickPartner()}
function pickStage(){const s=S();if(!sel.partner||!s.owned[sel.partner])sel.partner=s.lastPartner&&s.owned[s.lastPartner]?s.lastPartner:4;if(!sel.stage)sel.stage=s.lastStage||'meadow';
 let h=`<div class="panel stg"><h2>Elige el escenario</h2><div class="grid">`;
 for(const k in SV.STAGES){const st=SV.STAGES[k],open=s.stages[k];h+=`<div class="card ${open?'':'lock'} ${sel.stage===k?'on':''}" onclick="SVUI.selStage('${k}')"><div class="ico">${st.ico}</div><b>${st.n}</b><small>${st.desc}</small><div>${st.types.slice(0,5).map(t=>`<i class="chip s">${TY[t][1]}</i>`).join('')}</div><small>${st.weather.map(w=>SV.WEATHER[w][1]).join(' ')}</small><small>${open?'Mejor: '+(s.best[k]?fmtT(s.best[k]):'—'):'🔒 Sobrevive '+fmtT(st.unlock)+' en cualquier escenario'}</small></div>`}
 ov(h+`</div><div class="row"><button class="btn" onclick="SVUI.pickPartner()">← Atrás</button><button class="btn big" onclick="SVUI.start()">¡Comenzar!</button></div></div>`,'scroll')}
function selStage(k){if(!S().stages[k]){toast2('Escenario bloqueado');return}sel.stage=k;S().lastStage=k;pickStage()}
function snd(){const s=S();s.sound=s.sound?0:1;SVG.persist();title();if(s.sound)beep(660,.1,.05,'triangle',200)}

/* ---------- partida ---------- */
function start(){const s=S();SVG.persist();ov('');mode='run';paused=false;
 G=SVG.newRun({partner:sel.partner||4,stage:sel.stage||'meadow'});SVG.setView(W/Z,H/Z);camx=G.P.x;camy=G.P.y;
 /* precarga de sprites de la zona */
 const stT=G.st.types;spr(G.P.dex);for(const k in SP)if(SP[k][1].some(t=>stT.includes(t))&&SP[k][4]<420)spr(+k);for(const b of SV.BOSSES.slice(0,3))spr(b);
 $('pbtn').style.display='block';cry(G.P.dex)}
function togglePause(){if(!G||G.over||mode!=='run')return;paused=!paused;
 if(paused){let h=`<div class="panel"><h2>Pausa</h2><div class="stat">Nv. ${G.P.lv} · ${fmtT(G.t)} · ☠ ${G.kills} · 🪙 ${Math.floor(G.coins)}</div>
  <div class="mv">${G.P.moves.map(m=>{const d=SV.MOVES[m.id];return`<div>${TY[d.t][1]} <b>${d.n}</b> Nv.${m.lv>=SV.MAXLV?'MAX':m.lv}${m.bond?' 🔗':''}<small>${d.d}</small></div>`}).join('')}${Object.keys(G.P.items).map(i=>`<div>${SV.ITEMS[i].ico} <b>${SV.ITEMS[i].n}</b> Nv.${G.P.items[i]}<small>${SV.ITEMS[i].d}</small></div>`).join('')}</div>
  <button class="btn big" onclick="SVUI.pause()">▶ Continuar</button><button class="btn ghost" onclick="SVUI.snd2()">${S().sound?'🔊 Sonido: sí':'🔇 Sonido: no'}</button><button class="btn ghost" onclick="SVUI.quit()">Terminar partida y cobrar</button></div>`;ov(h,'scroll')}else ov('')}
function snd2(){const s=S();s.sound=s.sound?0:1;SVG.persist();paused=false;togglePause()}
function quit(){paused=false;ov('');SVG.finishRun(false);showOver()}
function showCards(){const c=G.cards;if(!c)return;
 let h=`<div class="panel cards"><h2>¡Nivel ${G.P.lv}!</h2><div class="grid3">`;
 c.forEach((x,i)=>{const rar=x.k==='evo'?'evo':x.k==='item'||x.k==='itemup'?'item':x.k==='move'?'new':'';
  h+=`<div class="card pick ${rar}" onclick="SVUI.card(${i})"><div class="ico">${x.ico}</div><b>${x.n}</b>${x.t?`<div>${chips([x.t])}</div>`:''}<small>${x.d}</small><em>${{move:'NUEVO MOVIMIENTO',moveup:'MEJORA',item:'OBJETO NUEVO',itemup:'MEJORA DE OBJETO',evo:'¡EVOLUCIÓN!',heal:'RECUPERAR',coins:'MONEDAS'}[x.k]}</em></div>`});
 h+=`</div><div class="row"><button class="btn ${G.rr>0?'':'dis'}" onclick="SVUI.reroll()">🔄 Relanzar (${G.rr})</button><button class="btn ghost" onclick="SVUI.skip()">Saltar (+10% vida, +15🪙)</button></div></div>`;ov(h,'dim')}
function card(i){const c=G.cards&&G.cards[i];if(!c)return;SVG.pickCard(c);ov('');beep(520,.08,.05,'triangle',200)}
function reroll(){SVG.reroll();showCards()}
function skip(){SVG.skipCard();ov('')}
function showWon(){ov(`<div class="panel"><div class="logo s">¡VICTORIA!</div><p class="sub">¡Sobreviviste ${SV.WIN_MIN} minutos! Nv. ${G.P.lv} · ☠ ${G.kills}</p><button class="btn big" onclick="SVUI.cont()">∞ Seguir en modo infinito</button><button class="btn" onclick="SVUI.finish()">Terminar y cobrar</button></div>`,'dim')}
function cont(){SVG.continueRun();ov('')}
function finish(){SVG.finishRun(true);showOver()}
function showOver(){$('pbtn').style.display='none';const s=S(),win=G.win;
 ov(`<div class="panel"><div class="logo s">${win?'¡VICTORIA!':'Derrota'}</div><div class="stat big">⏱ ${fmtT(G.t)} · Nv. ${G.P.lv} · ☠ ${G.kills}</div>
 <p class="sub">Compañero: ${SP[G.P.dex][0]} · ${G.st.n} · ${SV.WEATHER[G.weather][0]}</p><div class="coins">+ 🪙 ${G.earn} <small>(${Math.floor(G.coins)} recogidas + ${G.bonus} bonus)</small></div>
 <div class="mv">${G.P.moves.map(m=>{const d=SV.MOVES[m.id];return`<div>${TY[d.t][1]} <b>${d.n}</b> Nv.${m.lv>=SV.MAXLV?'MAX':m.lv}</div>`}).join('')}</div>
 <button class="btn big" onclick="SVUI.again()">↻ Jugar otra vez</button><button class="btn" onclick="SVUI.pickPartner()">Cambiar compañero</button><button class="btn ghost" onclick="SVUI.title()">Menú</button></div>`,'dim')}
function again(){start()}

/* ---------- bucle ---------- */
function loop(ts){requestAnimationFrame(loop);let dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(mode==='run'&&G){
  if(G.mode==='cards'&&!$('ov').firstChild)showCards();
  else if(G.mode==='cards'&&!G.cards)ov('');
  if(G.mode==='won'&&!$('ov').firstChild)showWon();
  if(!paused&&G.mode!=='cards'&&G.mode!=='won'&&!G.over){
   let inp=kinput();if(joy.on&&(joy.dx||joy.dy))inp={x:joy.dx,y:joy.dy};
   let n=Math.max(1,Math.ceil(dt/(1/45)));for(let i=0;i<n;i++)SVG.step(dt/n,inp)}
  if(G.over&&!$('ov').querySelector('.logo.s')){ov('');showOver()}
  playSounds(G);render(G,dt)}
 else if(G){render(G,0)}
 else{/* fondo de menú: ligera animación */
  cx.setTransform(DPR,0,0,DPR,0,0);const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#14303a');g.addColorStop(1,'#0b1620');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  T+=dt;const L=[4,25,7,1,133,63,92];for(let i=0;i<L.length;i++){const d=L[i],x=((T*40+i*190)%(W+200))-100,y=H*.82+Math.sin(i*2)*20;if(spr(d)){cx.setTransform(DPR*2,0,0,DPR*2,0,0);drawSpr(d,x/2,y/2,0,T+i,1);cx.setTransform(DPR,0,0,DPR,0,0)}}}}

function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';Z=Math.max(1.5,Math.min(3,Math.min(W,H)/300));if(G)SVG.setView(W/Z,H/Z)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&inRun())togglePause()});
window.addEventListener('resize',resize);document.addEventListener('fullscreenchange',()=>setTimeout(resize,150));

window.SVUI={title,help,shop,buyMeta,pickPartner,selPartner,buy,pickStage,selStage,start,snd,snd2,pause:togglePause,quit,card,reroll,skip,cont,finish,again,
 full(){const d=document.documentElement;if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{(d.requestFullscreen||d.webkitRequestFullscreen||(()=>{toast2('Pantalla completa no disponible aquí')})).call(d);try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}}};
resize();SVG.load();title();requestAnimationFrame(loop);
/* gancho de pruebas */
window.SVTEST={sel,get mode(){return mode},get G(){return G},render,startRun:(p,s)=>{sel.partner=p;sel.stage=s;start()}};
})();
