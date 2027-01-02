/* Ecos Survivor — interfaz: render en canvas con animaciones, efectos, HUD, menús, controles y sonido. */
(function(){
const $=id=>document.getElementById(id),SP=window.SV_SP,TY=SV.TYPES,S=()=>SVG.S,FX=window.SVFX;
const cv=$('cv'),cxMain=cv.getContext('2d'),hv=$('hudcv'),hx=hv.getContext('2d');let cx=cxMain,W=0,H=0,DPR=1,HD=1,Z=2.2;
const TAU=Math.PI*2,tc=t=>TY[t]?TY[t][2]:'#fff',EF=SV.EFX;
const ui={q:0,qE:16,qLo:0,qHi:0,vig:null,ph:0,step:0,camx:0,camy:0,lx:0,ly:0,zp:0,slowT:0,hpD:1,xpF:0,coinP:0,pop:{},T:0,dust:0,kick:[0,0],ghost:[],gt:0,bossHit:0,lvF:0};
/* ---------- sonido ---------- */
let AC=null;function ac(){return FX.audio()}
function beep(f,d,v,type,sl){if(!S().sound)return;const a=ac();if(!a)return;try{const o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.value=f;if(sl)o.frequency.linearRampToValueAtTime(Math.max(30,f+sl),a.currentTime+d);g.gain.value=v||.04;g.gain.linearRampToValueAtTime(0,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}}
function noise(d,v,f0){if(!S().sound)return;const a=ac();if(!a)return;try{const n=a.sampleRate*d,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain(),fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f0||900;s.buffer=b;g.gain.value=v||.05;s.connect(fl);fl.connect(g);g.connect(a.destination);s.start()}catch(e){}}
const cries={};function cry(dex){if(!S().sound)return;try{let a=cries[dex];if(!a)a=cries[dex]=new Audio('cries/'+dex+'.mp3');a.volume=.35;a.currentTime=0;a.play().catch(()=>{})}catch(e){}}
let lastCoin=0,lastHit=0,lastCast=0;
function playSounds(G){for(const s of G.sound){const k=s[0],n=performance.now();
  if(k==='coin'){if(n-lastCoin>60){lastCoin=n;beep(880+Math.random()*200,.05,.025,'triangle',300)}}
  else if(k==='hurt'){beep(130,.15,.07,'sawtooth',-70);noise(.08,.05,1400)}
  else if(k==='up'){beep(520,.1,.05,'triangle',300);setTimeout(()=>beep(780,.14,.05,'triangle',200),90)}
  else if(k==='evo'){beep(440,.12,.05,'triangle',200);setTimeout(()=>beep(660,.12,.05,'triangle',200),110);setTimeout(()=>beep(990,.22,.05,'triangle',200),230)}
  else if(k==='boom'){beep(80,.4,.09,'sawtooth',-50);noise(.4,.1,500)}else if(k==='boss'){beep(110,.5,.08,'sawtooth',50);noise(.5,.06,300)}else if(k==='cry')cry(s[1])}
 G.sound.length=0}
function sfxHit(d,crit){const n=performance.now();if(n-lastHit<45)return;lastHit=n;beep(crit?520:200+Math.min(160,d),.05,crit?.035:.02,crit?'square':'triangle',-60)}
function sfxCast(k){const n=performance.now();if(n-lastCast<70)return;lastCast=n;
 if(k==='shot'||k==='homing'||k==='boom')beep(700,.07,.02,'square',-350);else if(k==='slash')noise(.07,.04,2200);else if(k==='burst'||k==='aura')beep(160,.14,.04,'sine',-60);else if(k==='beam')beep(300,.16,.03,'sawtooth',500);else if(k==='chain'||k==='rain')beep(1100,.06,.025,'square',-700)}

/* ---------- eventos del juego → efectos ---------- */
if(window.SVSP){const oImp=FX2.impact;FX2.impact=function(x,y,type,sc,a){if(!SVSP.impact(x,y,type,sc||1,a))oImp.apply(this,arguments)};FX.glow=function(){};FX2.light=function(){};SVSP.preload()}
function handleEvents(G){const P=G.P,ev=G.ev;if(!ev.length)return;
 for(const e of ev){switch(e[0]){
  case'hit':{const en=e[1],col=tc(e[3]);const n=e[4]?9:3+((Math.random()*3)|0);const a=Math.atan2(en.y-P.y,en.x-P.x);
   if(FX2.ib>0||e[4]){FX.spark(en.x,en.y-4,col,Math.ceil(n/2),e[4]?160:100,.28,{a,spread:1.6});FX.glow(en.x,en.y-4,col,e[4]?30:18,.16)}FX2.impact(en.x,en.y-4,e[3],e[4]?1.7:.6,a);if(e[4]){FX2.ca=Math.max(FX2.ca,.3);if(en.boss||en.elite)G.hitStop=Math.max(G.hitStop,.035)}
   if(e[4]){FX.ring(en.x,en.y-4,3,26,'#ffe14a',.28,2.5);FX.slash(en.x,en.y-4,Math.random()*TAU,16,'#ffe14a',.2)}
   sfxHit(e[2],e[4]);break}
  case'kill':{const en=e[1],col=tc(en.lastType||'normal'),big=en.elite||en.boss;FX2.impact(en.x,en.y-3,en.lastType||'normal',big?2:.9);if(big){FX2.shock(en.x,en.y,en.r*4,col,.5);FX2.light(en.x,en.y,en.r*5,col,.4,.9)}if(window.SVPV)SVPV.once('deathpoof',en.x,en.y+en.r*.4,big?Math.max(1.6,en.r/14):Math.max(.7,en.r/22));else FX.smoke(en.x,en.y,big?9:4,'#c9d2d8',en.r*.5);FX.spark(en.x,en.y-3,col,big?24:8,120,.45);FX.glow(en.x,en.y-3,col,en.r*(big?3:1.8),.25);
   if(big){FX.ring(en.x,en.y,6,en.r*3,col,.5,4);FX.star(en.x,en.y-6,'#ffe27a',en.boss?30:12)}
   if(en.boss){ui.zp=.07;FX.flash('#fff',.5);G.hitStop=Math.max(G.hitStop,.12)}break}
  case'cast':{const m=SV.MOVES[e[1]],col=tc(m.t),a=e[2];ui.pop[e[1]]=1;if(window.SVSP&&m.k==='slash'&&SVSP.cast(e[1],m.t,P.x,P.y-3,a,m.r*(1+G.M.area))){ui.kick=[Math.cos(a)*-1.2,Math.sin(a)*-1.2];sfxCast(m.k);break}
   FX2.cast(P.x+Math.cos(a)*12,P.y-4+Math.sin(a)*12,a,m.t);FX.glow(P.x+Math.cos(a)*12,P.y-4+Math.sin(a)*12,col,30,.18);FX.spark(P.x+Math.cos(a)*10,P.y-4+Math.sin(a)*10,col,5,110,.28,{a,spread:.8});
   if(m.k==='slash'){const rr=m.r*(1+G.M.area);FX.slash(P.x,P.y-3,a,rr*.95,col,.26);FX.ring(P.x,P.y,10,rr*.7,col,.22,2)}
   else if(m.k==='chain')FX.ring(P.x,P.y-4,4,28,col,.25,2);else if(m.k==='aura')FX.ring(P.x,P.y,10,m.r*(1+G.M.area),col,.45,3);
   ui.kick=[Math.cos(a)*-1.2,Math.sin(a)*-1.2];sfxCast(m.k);break}
  case'slash':FX2.slash(e[1],e[2],e[3],e[4],e[5]);break;
  case'aura':FX2.aura(e[1],e[2],e[3],e[4]);break;
  case'dig':if(window.SVSP)SVSP.spawnPm('earth_spike','ground',e[1],e[2]+8,e[3]?96:64,{});FX2.impact(e[1],e[2]+6,'ground',e[3]?2.2:1.8);FX2.shock(e[1],e[2],e[3]?130:60,'#c49a54',.5);FX2.decal(e[1],e[2]+4,e[3]?42:26,'crack',7);if(e[3])FX2.ca=Math.max(FX2.ca,.45);break;
  case'vortex':if(window.SVSP&&SVSP.has('ef.03.blue'))SVSP.spawn('ef.03.blue',e[1],e[2],e[3]*2.2,{});else FX2.shock(e[1],e[2],e[3]*1.3,tc(e[4]),.6);break;
  case'dash':if(window.SVSP&&SVSP.has('ps.dash_afterimage_gust.64')){SVSP.spawn('ps.dash_afterimage_gust.64',(e[1]+e[3])/2,(e[2]+e[4])/2,Math.max(48,Math.hypot(e[3]-e[1],e[4]-e[2])*1.1),{rot:Math.atan2(e[4]-e[2],e[3]-e[1])})}else FX2.dash(e[1],e[2],e[3],e[4],e[5]);break;
  case'decoy':if(window.SVSP)SVSP.spawnPm('teleport','normal',e[1],e[2],64,{});else FX2.impact(e[1],e[2],'normal',1.3);FX2.shock(e[1],e[2],50,'#ffe9b0',.35);break;
  case'react':FX2.react(e[1],e[2],e[3],e[4],e[5]);break;
  case'burst':{const r=e[3],col=tc(e[4]);if(window.SVSP&&SVSP.burst(e[1],e[2],r,e[4])){FX2.ca=Math.max(FX2.ca,.15);break}FX2.shock(e[1],e[2],r*1.1,col,.5);for(let i=0;i<8;i++){const a=i/8*TAU+Math.random()*.4;FX2.impact(e[1]+Math.cos(a)*r*.75,e[2]+Math.sin(a)*r*.75,e[4],.9,a)}FX2.light(e[1],e[2],r*1.6,col,.4,.8);FX.ring(e[1],e[2],r*.15,r,col,.5,6);FX.ring(e[1],e[2],r*.05,r*.8,'#fff',.35,2);for(let i=0;i<10;i++){const a=i/10*TAU;FX.smoke(e[1]+Math.cos(a)*r*.7,e[2]+Math.sin(a)*r*.7,1,'#d9d2c0',8)}FX.glow(e[1],e[2],col,r*1.2,.3);ui.zp=Math.max(ui.zp,.025);break}
  case'slam':{const col=tc(e[4]);FX2.shock(e[1],e[2],e[3]*1.2,'#ff8a6a',.6);FX2.decal(e[1],e[2],e[3]*.7,'crack',7);for(let i=0;i<7;i++){const a=Math.random()*TAU,d=Math.random()*e[3]*.8;FX2.impact(e[1]+Math.cos(a)*d,e[2]+Math.sin(a)*d,e[4],1.2,a)}FX2.ca=Math.max(FX2.ca,.5);FX2.light(e[1],e[2],e[3]*1.8,col,.45,.8);FX.ring(e[1],e[2],e[3]*.2,e[3]*1.05,'#ff5a5a',.45,5);FX.ring(e[1],e[2],e[3]*.1,e[3]*.7,col,.35,3);for(let i=0;i<14;i++){const a=Math.random()*TAU,d=Math.random()*e[3];FX.spark(e[1]+Math.cos(a)*d,e[2]+Math.sin(a)*d,'#d8c8a0',1,80,.5,{a:-Math.PI/2,spread:1.4,g:200,s:3})}FX.smoke(e[1],e[2],8,'#b9a98a',9);ui.zp=Math.max(ui.zp,.03);beep(70,.25,.07,'sawtooth',-30);break}
  case'strike':{const col=tc(e[4]);if(window.SVSP&&SVSP.strike(e[1],e[2],e[3],e[4])){FX2.ca=Math.max(FX2.ca,.12);break}FX2.impact(e[1],e[2],e[4],1.8);FX2.shock(e[1],e[2],e[3]*1.4,col,.45);if(e[4]==='electric')FX2.bolt(e[1],e[2]-200,e[1],e[2],col,3,.25,1);FX2.light(e[1],e[2],e[3]*2.4,col,.35,.9);FX.spark(e[1],e[2],col,12,140,.4,{a:-Math.PI/2,spread:2.4,g:120});FX.glow(e[1],e[2]-12,col,e[3]*1.6,.28);FX.ring(e[1],e[2],4,e[3]*1.1,col,.35,3);beep(180,.1,.03,'square',-100);break}
  case'pimp':{const col=tc(e[3]);FX.spark(e[1],e[2],col,5,90,.25);if(e[4])FX.ring(e[1],e[2],4,e[4],col,.3,3);break}
  case'pick':{const k=e[1];if(k==='gem'){FX.spark(e[2],e[3],e[4]>=8?'#e07bff':e[4]>=3?'#59e08a':'#5ac8ff',3,60,.25)}else if(k==='coin'){if(window.SVSP)SVSP.spawn('ps.coin_pickup_glint.32',e[2],e[3]-4,26,{});else FX.spark(e[2],e[3],'#ffd34a',4,70,.3);ui.coinP=1}
   else if(k==='berry'){if(window.SVPV)SVPV.once('heal',P.x,P.y+8,.9);FX.star(P.x,P.y-6,'#7dff9a',8);FX.text(P.x,P.y-22,'+VIDA','#7dff9a',13)}else if(k==='magnet'){FX.ring(P.x,P.y,10,90,'#7fd0ff',.45,3);FX.text(P.x,P.y-22,'¡IMÁN!','#7fd0ff',14)}
   else if(k==='bomb'){FX.ring(P.x,P.y,10,380,'#ff9a3a',.5,6);FX.flash('#ffb060',.45);ui.zp=.05}else if(k==='candy'){FX.star(P.x,P.y-6,'#ff9de2',16);FX.text(P.x,P.y-24,'¡CARAMELO!','#ff9de2',15)}break}
  case'chest':{if(window.SVPV){SVPV.once('chest',e[1],e[2]+14,1.1);SVPV.once('glint',e[1],e[2],1.2)}FX.star(e[1],e[2]-6,'#ffd34a',22);FX.ring(e[1],e[2],6,70,'#ffd34a',.6,4);FX.glow(e[1],e[2],'#ffd34a',80,.4);FX.flash('#ffe9a0',.22);beep(660,.1,.05,'triangle',300);break}
  case'lvl':{if(window.SVSP)SVSP.spawn('ps.level_up_pillar.48',P.x,P.y-14,84,{follow:P});FX.ring(P.x,P.y,8,70,'#7fe0ff',.5,4);FX.ring(P.x,P.y,4,46,'#fff',.35,2);FX.star(P.x,P.y-8,'#bfeaff',14);FX.text(P.x,P.y-40,'¡NIVEL '+e[1]+'!','#7fe0ff',17);FX.flash('#bfe8ff',.22);ui.xpF=1;ui.lvF=1;break}
  case'pevo':{FX2.shock(P.x,P.y,260,'#ff9de2',.8);FX2.ca=.6;FX.flash('#ffffff',.95);for(let i=0;i<4;i++)FX.ring(P.x,P.y,6,50+i*38,i%2?'#ff9de2':'#fff',.6+i*.12,4);FX.star(P.x,P.y-8,'#fff',36);FX.glow(P.x,P.y,'#fff',120,.7);ui.zp=.09;G.shake=Math.max(G.shake,.35);break}
  case'phurt':{if(window.SVPV)SVPV.once('hitspark',P.x,P.y-4,.7);FX2.ca=Math.max(FX2.ca,.35);FX.flash('#ff2a2a',.16+Math.min(.22,e[1]/80));const ht=e[3]||(e[2]&&typeof e[2]==='object'&&e[2].types?e[2].types[0]:null),hc=ht?tc(ht):'#fff';FX.spark(P.x,P.y-4,hc,8,120,.3);FX.ring(P.x,P.y-4,4,26,ht?hc:'#ff6a6a',.25,3);if(ht&&EF[ht])SVG.K.fxAdd(EF[ht].hit,P.x,P.y-4,46,.34);ui.kick=[(Math.random()-.5)*5,(Math.random()-.5)*5];break}
  case'eshoot':{const en=e[1],col=tc(en.types[0]);FX2.cast(en.x+Math.cos(e[2])*en.r*.6,en.y+Math.sin(e[2])*en.r*.6-3,e[2],en.types[0]);FX.glow(en.x+Math.cos(e[2])*en.r*.6,en.y+Math.sin(e[2])*en.r*.6-3,col,14,.14);FX.spark(en.x+Math.cos(e[2])*en.r*.6,en.y+Math.sin(e[2])*en.r*.6-3,col,3,70,.2,{a:e[2],spread:.7});break}
  case'bwind':{const en=e[1];FX2.charge(en.x,en.y,en.r,en.bType||en.types[0]);FX.ring(en.x,en.y,en.r*.4,en.r*1.3,tc(en.bType||en.types[0]),.4,3);break}
  case'bphase':{const en=e[1],col=tc(en.bType||en.types[0]);FX2.shock(en.x,en.y,en.r*7,col,.9);FX2.ca=.8;FX2.light(en.x,en.y,en.r*8,col,.6,1);FX.flash(col,.55);for(let i=0;i<3;i++)FX.ring(en.x,en.y,10,en.r*(2.5+i),i%2?'#fff':col,.7+i*.15,5);ui.zp=.06;G.shake=Math.max(G.shake,.4);beep(90,.6,.08,'sawtooth',60);break}
  case'bevo':{const en=e[1];FX.flash('#ffffff',.9);FX.star(en.x,en.y-8,'#fff',40);FX.glow(en.x,en.y,'#fff',en.r*3,.7);for(let i=0;i<4;i++)FX.ring(en.x,en.y,8,en.r*(1.5+i*.7),i%2?'#ffd34a':'#fff',.6+i*.1,4);ui.zp=.09;break}
  case'boss':{FX.banner={name:e[1].bName,sub:e[1].title||'',t:0,l:2.7,leg:!!G.rift,type:G.rift?G.rift.type:e[1].types[0]};ui.slowT=1.1;FX.flash('#ff4a4a',.3);break}
  case'rift':FX.flash('#d8c8ff',.8);break;
  case'phase':FX.flash('#ffd0a0',.25);FX.ring(P.x,P.y,10,300,'#ffb060',.9,5);ui.zp=Math.max(ui.zp,.02);beep(150,.3,.06,'sawtooth',40);break;
 }}
 ev.length=0}

/* ---------- fondo ---------- */
let PAT=null,PATkey="",PATold=false;
const TILEIMG={};
function tilePattern(stage){const d=(window.SV_TILES||{})[stage];if(!d)return null;let im=TILEIMG[d.tile];if(!im){im=TILEIMG[d.tile]=new Image();im.src='assets/tiles/'+d.tile+'.png'}if(!im.complete||!im.naturalWidth)return null;
 const N=20,c=document.createElement('canvas');c.width=c.height=N*24;const g=c.getContext('2d');g.imageSmoothingEnabled=false;let s=stage.length*977+13;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const l=rnd()>.86&&d.detail.length?d.detail:d.calm,t=l[(rnd()*l.length)|0];g.drawImage(im,t[0],t[1],24,24,x*24,y*24,24,24)}
 if(d.tint){g.globalCompositeOperation='multiply';g.globalAlpha=1;g.fillStyle=d.tint[0];g.globalAlpha=Math.min(1,d.tint[1]*1.6);g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 return cx.createPattern(c,'repeat')}
function makePattern(st){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const cols=st.bg;
 for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){g.fillStyle=cols[((x+y)/32+((x/32)*7%3|0))%3|0];g.fillRect(x,y,32,32)}
 let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<120;i++){const x=rnd()*256|0,y=rnd()*256|0;g.globalAlpha=.05+rnd()*.08;g.fillStyle=rnd()<.5?'#000':'#fff';g.fillRect(x,y,2+rnd()*10|0,2)}
 g.globalAlpha=1;return cx.createPattern(c,'repeat')}

/* ---------- clima ---------- */
const WP=[];function weatherDraw(G,dt){const w=G.rift?null:G.weather;if(w==='clear')return;
 const n=w==='rain'?110:w==='hail'?60:w==='sand'?90:0;
 while(WP.length<n)WP.push({x:Math.random()*W,y:Math.random()*H,v:.6+Math.random()*.8});
 cx.save();cx.setTransform(DPR,0,0,DPR,0,0);
 if(window.SVPV&&SVPV.weather(cx,w,W,H,ui.T)){cx.restore();return}
 if(w==='rain'){cx.strokeStyle='rgba(170,200,255,.5)';cx.lineWidth=1;cx.beginPath();for(let i=0;i<n;i++){const p=WP[i];p.y+=900*p.v*dt;p.x-=160*p.v*dt;if(p.y>H){p.y=-10;p.x=Math.random()*W}if(p.x<0)p.x=W;cx.moveTo(p.x,p.y);cx.lineTo(p.x+5,p.y-16)}cx.stroke();cx.fillStyle='rgba(20,40,90,.14)';cx.fillRect(0,0,W,H)}
 else if(w==='hail'){cx.fillStyle='rgba(235,250,255,.85)';for(let i=0;i<n;i++){const p=WP[i];p.y+=620*p.v*dt;p.x-=70*p.v*dt;if(p.y>H){p.y=-6;p.x=Math.random()*W}cx.fillRect(p.x,p.y,3,3)}cx.fillStyle='rgba(120,170,230,.1)';cx.fillRect(0,0,W,H)}
 else if(w==='sand'){cx.fillStyle='rgba(225,190,110,.5)';for(let i=0;i<n;i++){const p=WP[i];p.x+=640*p.v*dt;p.y+=50*p.v*dt;if(p.x>W){p.x=-6;p.y=Math.random()*H}cx.fillRect(p.x,p.y,7,2)}cx.fillStyle='rgba(200,150,60,.17)';cx.fillRect(0,0,W,H)}
 else if(w==='sun'){const g=cx.createRadialGradient(W*.85,-H*.1,10,W*.85,-H*.1,W*.9);g.addColorStop(0,'rgba(255,230,140,.38)');g.addColorStop(1,'rgba(255,200,80,0)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 else if(w==='fog'){const g=cx.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,Math.max(W,H)*.65);g.addColorStop(0,'rgba(200,190,230,0)');g.addColorStop(1,'rgba(200,190,230,.38)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 cx.restore()}

/* ---------- utilidades de dibujo ---------- */
function rrect(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function strip(name,x,y,size,frac,o){o=o||{};const im=FX.fxStrip(name);if(!im)return false;const h=im.m[0],n=im.m[1];const fr=o.loop?Math.floor(frac*n)%n:Math.min(n-1,Math.floor(frac*n));
 cx.save();if(o.al!=null)cx.globalAlpha=o.al;if(o.add)cx.globalCompositeOperation='lighter';cx.translate(x,y);if(o.rot)cx.rotate(o.rot);cx.drawImage(im,fr*h,0,h,h,-size/2,-size/2,size,size);cx.restore();return true}
function glowDot(x,y,r,col,a){if(ui.q>=2&&r<40)return;cx.globalCompositeOperation='lighter';cx.globalAlpha=a*.4;cx.drawImage(FX.glowSprite(col),x-r,y-r,r*2,r*2);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}

/* ---------- render principal ---------- */
function render(G,dt){ui.T+=dt;const T=ui.T,P=G.P;
 window.__fxq=ui.q||0;FX.update(dt);FX2.update(dt);if(window.SVSP)SVSP.update(dt);if(window.SVPV)SVPV.update(dt);handleEvents(G);
 ui.zp=Math.max(0,ui.zp-dt*.25);ui.slowT=Math.max(0,ui.slowT-dt);ui.xpF=Math.max(0,ui.xpF-dt*1.5);ui.lvF=Math.max(0,ui.lvF-dt);ui.coinP=Math.max(0,ui.coinP-dt*3);ui.bossHit=Math.max(0,ui.bossHit-dt*3);
 for(const k in ui.pop)ui.pop[k]=Math.max(0,ui.pop[k]-dt*5);
 const zoom=Z*(1+ui.zp);
 /* cámara con adelanto hacia el movimiento */
 const mv=Math.hypot(P.vx,P.vy)||1,lax=(P.vx/mv)*(P.vx||P.vy?30:0),lay=(P.vy/mv)*(P.vx||P.vy?22:0);
 ui.lx+=(lax-ui.lx)*Math.min(1,dt*3);ui.ly+=(lay-ui.ly)*Math.min(1,dt*3);
 const tx=P.x+ui.lx,ty=P.y+ui.ly;ui.camx+=(tx-ui.camx)*Math.min(1,dt*10);ui.camy+=(ty-ui.camy)*Math.min(1,dt*10);
 if(Math.abs(tx-ui.camx)>400||Math.abs(ty-ui.camy)>400){ui.camx=tx;ui.camy=ty}
 const camx=ui.camx,camy=ui.camy;
 let sx=0,sy=0;if(G.shake>0){const tr_=Math.min(1,G.shake*2.2),a=tr_*tr_*28+G.shake*4;sx=(Math.random()-.5)*a;sy=(Math.random()-.5)*a}
 sx+=ui.kick[0];sy+=ui.kick[1];ui.kick[0]*=.8;ui.kick[1]*=.8;
 const GLon=!!(window.SVGL&&SVGL.on&&SVGL.ready);cx.setTransform(DPR,0,0,DPR,0,0);if(GLon)cx.clearRect(0,0,W,H);else{cx.fillStyle='#10212b';cx.fillRect(0,0,W,H)}
 cx.setTransform(DPR*zoom,0,0,DPR*zoom,DPR*(W/2-camx*zoom+sx),DPR*(H/2-camy*zoom+sy));FX.dev=DPR*zoom;
 const vw=W/zoom,vh=H/zoom,x0=camx-vw/2-60,y0=camy-vh/2-60,x1=camx+vw/2+60,y1=camy+vh/2+60;
 const key=G.stage;if(PATkey!==key||PATold){const tp=tilePattern(key);PAT=tp||makePattern(G.st);PATkey=key;PATold=!tp}
 if(G.rift){const c=G.rift.c,col=tc(G.rift.type);FX2.drawArena(cx,G.rift,T,x0,y0,x1,y1);if(window.SVGK&&G.rift.gk){SVGK.stairs(cx,G.rift,T,x0,y0,x1,y1);if(!G.rift.gk.cave)SVGK.flames(cx,G.rift,G.P,T,dt,G.rift.gk.lum)}
  if(window.SVCV){SVCV.bz(cx,G,T);SVCV.sea(cx,G.rift,T)}
  /* runas giratorias */
  cx.save();cx.translate(c.x,c.y);cx.rotate(T*.1);cx.strokeStyle=col;cx.globalAlpha=.25;cx.lineWidth=2;for(const rr of [.35,.62,.88]){cx.beginPath();cx.setLineDash([14,10]);cx.arc(0,0,G.rift.R*rr,0,TAU);cx.stroke()}cx.setLineDash([]);cx.restore();
  cx.strokeStyle=col;cx.lineWidth=4;cx.globalAlpha=.85;cx.beginPath();cx.arc(c.x,c.y,G.rift.R,0,TAU);cx.stroke();cx.globalAlpha=.2+.1*Math.sin(T*3);cx.lineWidth=16;cx.stroke();cx.globalAlpha=1}
 else if(!GLon){cx.fillStyle=PAT;cx.imageSmoothingEnabled=false;cx.fillRect(x0,y0,x1-x0,y1-y0);const td=(window.SV_TILES||{})[G.stage],ti=td&&TILEIMG[td.tile];if(ti&&ti.complete)SVT.paint(cx,ti,0,0,x0,y0,x1,y1);cx.imageSmoothingEnabled=true}
 /* decoración */
 let tall=[];const lights=[];
 if(!G.rift){const chs=FX.chunksFor(G.stage,x0-40,y0-70,x1+40,y1+70);for(let ch of chs){ch=ch._tf||(ch._tf=ch.filter(o=>!SVT.blocked(o.x,o.y,16)));FX.drawGround(cx,ch,T,G.stage);for(const o of ch)if(FX.tall([o]).length&&o.x>x0-30&&o.x<x1+30&&o.y>y0-30&&o.y<y1+70)tall.push(o)}}
 FX2.drawDecals(cx,T,x0,y0,x1,y1);for(const t of G.traps)FX2.trap(cx,t,T);
 /* telegrafías */
 for(const t of G.tele){if(t.t<0)continue;const f=Math.min(1,t.t/t.dur),pulse=.5+.5*Math.sin(T*18);cx.save();
  if(window.SVPV&&SVPV.tele(cx,t,f,pulse,T)){cx.restore();continue}
  if(t.k==='circle'){const tcol=t.type?tc(t.type):'#ff3a3a';cx.globalAlpha=.12+.08*pulse;cx.fillStyle=tcol;cx.beginPath();cx.arc(t.x,t.y,t.r,0,TAU);cx.fill();cx.globalAlpha=1;cx.strokeStyle=t.nodmg?tcol:'rgba(255,100,100,.9)';cx.lineWidth=2.5;cx.setLineDash([10,6]);cx.lineDashOffset=-T*30;cx.stroke();cx.setLineDash([]);
   FX2.tele(cx,t,tcol,f,T,dt);cx.globalAlpha=.2+.26*f;cx.fillStyle=t.nodmg?tcol:'#ff4646';cx.beginPath();cx.arc(t.x,t.y,t.r*f,0,TAU);cx.fill();cx.globalAlpha=1;if(t.nodmg){cx.restore();continue}cx.font='bold 14px sans-serif';cx.textAlign='center';cx.fillStyle='rgba(255,255,255,'+(.5+.5*pulse)+')';cx.fillText(':warn:',t.x,t.y+5)}
  else{cx.translate(t.x,t.y);cx.rotate(t.a);cx.fillStyle='rgba(255,50,50,'+(.1+.06*pulse)+')';cx.fillRect(0,-t.w,t.len,t.w*2);cx.strokeStyle='rgba(255,100,100,.9)';cx.lineWidth=2;cx.setLineDash([12,8]);cx.lineDashOffset=-T*40;cx.strokeRect(0,-t.w,t.len,t.w*2);cx.setLineDash([]);cx.fillStyle='rgba(255,70,70,'+(.2+.25*f)+')';cx.fillRect(0,-t.w,t.len*f,t.w*2);
   cx.fillStyle='rgba(255,200,200,.5)';for(let i=0;i<6;i++){const px=((T*160+i*90)%t.len);cx.beginPath();cx.moveTo(px,-8);cx.lineTo(px+12,0);cx.lineTo(px,8);cx.lineTo(px+4,0);cx.closePath();cx.fill()}}
  cx.restore()}
 /* zonas */
 for(const z of G.zones){const col=tc(z.type),a=Math.min(1,(z.dur-z.t)/.6,z.t*4+.2);if(window.SVSP&&SVSP.zone(cx,z,T,a))continue;
  const g=cx.createRadialGradient(z.x,z.y,2,z.x,z.y,z.r);g.addColorStop(0,col+'88');g.addColorStop(1,col+'11');cx.globalAlpha=a*.85;cx.fillStyle=g;cx.beginPath();cx.arc(z.x,z.y,z.r,0,TAU);cx.fill();
  cx.globalAlpha=.85*a;cx.strokeStyle=col;cx.lineWidth=2;cx.setLineDash([8,6]);cx.lineDashOffset=T*20;cx.beginPath();cx.arc(z.x,z.y,z.r*(.96+.04*Math.sin(T*6)),0,TAU);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;FX2.zone(cx,z,T,dt,a);
  if(Math.random()<.35)FX.spark(z.x+(Math.random()-.5)*z.r*1.4,z.y+(Math.random()-.5)*z.r*1.4,col,1,25,.6,{a:-Math.PI/2,spread:.6,s:2.6});
  if(z.fx)strip(z.fx,z.x,z.y,z.r*1.5,(T*1.2)%1,{loop:1,al:.55*a})}
 /* rayos que caen */
 for(const s of G.strikes){if(s.t<0)continue;const f=Math.min(1,s.t/s.delay),col=tc(s.type);
  if(s.type==='ice'&&window.SVSP){/* granizo: sombras en el suelo y pedruscos que caen, sin círculo ni pilar */
   for(let i=0;i<7;i++){const h=Math.sin(i*12.9+s.x)*43758.5,a=(h-Math.floor(h))*6.283,h2=Math.sin(i*78.2+s.y)*12345.6,d=Math.sqrt(h2-Math.floor(h2))*s.r*.8,ix=s.x+Math.cos(a)*d,iy=s.y+Math.sin(a)*d,ff=Math.max(0,Math.min(1,f*1.25-i*.05));if(ff<=0)continue;
    cx.fillStyle='rgba(0,0,0,'+(.12+.12*ff)+')';cx.beginPath();cx.ellipse(ix,iy,3+4*ff,1.5+2*ff,0,0,TAU);cx.fill();
    const hy=iy-150*(1-ff*ff);cx.fillStyle='#dff6ff';cx.strokeStyle='#7fc4e8';cx.lineWidth=1;cx.beginPath();cx.moveTo(ix,hy-6);cx.lineTo(ix+4,hy);cx.lineTo(ix,hy+6);cx.lineTo(ix-4,hy);cx.closePath();cx.fill();cx.stroke()}
   continue}
  cx.strokeStyle=col;cx.globalAlpha=.85;cx.lineWidth=2;cx.beginPath();cx.arc(s.x,s.y,s.r*(.35+.65*f),0,TAU);cx.stroke();cx.globalAlpha=.18+.2*f;cx.fillStyle=col;cx.beginPath();cx.arc(s.x,s.y,s.r*f,0,TAU);cx.fill();cx.globalAlpha=1;
  FX2.pillar(cx,s,s.type,f);const hy=s.y-170*(1-f*f);glowDot(s.x,hy,18+8*f,col,.9);cx.strokeStyle=col;cx.globalAlpha=.7;cx.lineWidth=3;cx.beginPath();cx.moveTo(s.x,hy-26);cx.lineTo(s.x,hy);cx.stroke();cx.globalAlpha=1}
 /* pickups */
 for(const p of G.pk){if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;const bounce=p.t<.45?Math.abs(Math.sin(p.t/.45*Math.PI*1.5))*(1-p.t/.45)*14:0,bob=Math.sin(T*5+p.x)*1.4,yy=p.y-bounce+bob;
  if(p.pull){cx.strokeStyle='rgba(255,255,255,.25)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-(P.x-p.x)*.12,p.y-(P.y-p.y)*.12);cx.stroke()}
  cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(p.x,p.y+5,4,1.6,0,0,TAU);cx.fill();
  if(p.kind==='gem'){const c=p.v>=8?'#e07bff':p.v>=3?'#59e08a':'#5ac8ff',r=p.v>=8?6.5:p.v>=3?5:4;glowDot(p.x,yy,r*3.2,c,.5);cx.fillStyle=c;cx.strokeStyle='#fff';cx.lineWidth=1;cx.beginPath();cx.moveTo(p.x,yy-r);cx.lineTo(p.x+r*.8,yy);cx.lineTo(p.x,yy+r);cx.lineTo(p.x-r*.8,yy);cx.closePath();cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.7)';cx.fillRect(p.x-r*.3,yy-r*.5,1.4,r*.5);
   if(Math.sin(T*4+p.x*.3)>.93){cx.fillStyle='#fff';cx.fillRect(p.x-1,yy-r-3,2,6);cx.fillRect(p.x-3,yy-1,6,2)}}
  else if(p.kind==='coin'){glowDot(p.x,yy,12,'#ffd34a',.4);const sq=Math.abs(Math.cos(T*4+p.y));cx.fillStyle='#ffd34a';cx.strokeStyle='#a87a10';cx.lineWidth=1;cx.beginPath();cx.ellipse(p.x,yy,4.6*sq+1,4.6,0,0,TAU);cx.fill();cx.stroke();cx.fillStyle='#fff3a8';cx.fillRect(p.x-.5,yy-2.5,1,5)}
  else{glowDot(p.x,yy,14,'#fff',.25);cx.font='16px sans-serif';cx.textAlign='center';cx.fillText(p.kind==='berry'?':oran_berry:':p.kind==='magnet'?':magnet:':p.kind==='bomb'?':n_blast_seed:':':n_gummi_gold:',p.x,yy+5)}}
 for(const c of G.chests){const b=Math.sin(T*4)*2;glowDot(c.x,c.y-4,34,'#ffd34a',.45+.15*Math.sin(T*6));cx.fillStyle='rgba(0,0,0,.3)';cx.beginPath();cx.ellipse(c.x,c.y+8,12,4,0,0,TAU);cx.fill();cx.font='24px sans-serif';cx.textAlign='center';cx.fillText(':n_chest_red:',c.x,c.y+7+b);if(Math.random()<.2)FX.spark(c.x+(Math.random()-.5)*20,c.y,'#ffe27a',1,30,.6,{a:-Math.PI/2,spread:.5})}
 /* portal */
 if(G.portal){const p=G.portal,col=tc(p.type);if(!(window.SVPV&&SVPV.portal(cx,p.x,p.y,p.type,T))){glowDot(p.x,p.y,70,col,.5)}
  if(Math.random()<.6)FX.spark(p.x+(Math.random()-.5)*40,p.y+(Math.random()-.5)*50,col,1,40,.7,{a:-Math.PI/2,spread:.5});cx.font='bold 9px sans-serif';cx.fillStyle='#fff';cx.textAlign='center';cx.fillText('PORTAL · '+SP[p.dex][0].toUpperCase(),p.x,p.y-48)}
 if(window.SVSP)SVSP.draw(cx,true);if(window.SVPV)SVPV.draw(cx,true);
 /* orden en profundidad: enemigos, jugador, objetos altos */
 const L=[];
 for(const e of G.E){if(e.x<x0-50||e.x>x1+50||e.y<y0-50||e.y>y1+50)continue;L.push({y:e.y+7*(e.sc||1),e})}
 L.push({y:P.y+7,e:P});for(const o of tall)L.push({y:o.y,o});L.sort((a,b)=>a.y-b.y);
 /* historial para estela del jugador */
 ui.gt+=dt;if(ui.gt>.045){ui.gt=0;ui.ghost.push([P.x,P.y]);if(ui.ghost.length>5)ui.ghost.shift()}
 cx.fillStyle='rgba(0,0,0,.28)';cx.beginPath();for(const it of L){const e=it.e;if(!e||e===P||e.dying>0)continue;const sp=SP[e.dex];if(!sp)continue;const sc=e.sc||1,sw=(sp[7][0]||32)*sc*.34;cx.moveTo(e.x+sw,e.y+7*sc+1);cx.ellipse(e.x,e.y+7*sc+1,sw,sw*.36,0,0,TAU)}cx.fill();
 for(const it of L){
  if(it.o){FX.drawTall(cx,it.o,T,lights);continue}
  const e=it.e;
  if(e===P){drawPlayer(G,T,dt);continue}
  drawEnemy(G,e,T)}
 if(ui.q<2)FX.drawLights(cx,lights,T);
 /* órbitas con estela */
 for(const o of G.orbs){const col=tc(SV.MOVES[o.m].t);if(window.SVSP&&SVSP.drawProj(cx,{x:o.x,y:o.y,m:o.m,type:SV.MOVES[o.m].t,r:o.r*.6,id:0},0,T))continue;FX2.proj(cx,{x:o.x,y:o.y,r:o.r*.6},SV.MOVES[o.m].t,Math.atan2(o.y-P.y,o.x-P.x)+1.57,T,dt,null);for(let k=3;k>=1;k--){const a=-k*.16,dx=o.x-P.x,dy=o.y-P.y,gx=P.x+dx*Math.cos(a)-dy*Math.sin(a),gy=P.y+dx*Math.sin(a)+dy*Math.cos(a);cx.globalAlpha=.16*(4-k);cx.fillStyle=col;cx.beginPath();cx.arc(gx,gy,o.r*(.9-k*.12),0,TAU);cx.fill()}cx.globalAlpha=1;
  glowDot(o.x,o.y,o.r*2.4,col,.5);if(!strip(o.fx||'Rock_Piece_Rotating',o.x,o.y,o.r*2.4,(T*1.2)%1,{loop:1,rot:T*8})){cx.fillStyle=col;cx.beginPath();cx.arc(o.x,o.y,o.r*.8,0,TAU);cx.fill()}}
 /* auras de movimientos continuos */
 for(const pm of P.moves){const m=SV.MOVES[pm.id];if(m.k!=='aura')continue;const r=m.r*(1+G.M.area),col=tc(m.t);if(window.SVSP&&SVSP.aura(cx,P.x,P.y,r,m.t,T))continue;const g=cx.createRadialGradient(P.x,P.y,r*.2,P.x,P.y,r);g.addColorStop(0,col+'00');g.addColorStop(.85,col+'22');g.addColorStop(1,col+'66');cx.fillStyle=g;cx.beginPath();cx.arc(P.x,P.y,r,0,TAU);cx.fill();
  cx.strokeStyle=col;cx.globalAlpha=.55;cx.lineWidth=2;cx.setLineDash([12,10]);cx.lineDashOffset=-T*40;cx.beginPath();cx.arc(P.x,P.y,r*(.97+.03*Math.sin(T*5)),0,TAU);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;
  if(Math.random()<.5){const a=Math.random()*TAU;FX.spark(P.x+Math.cos(a)*r*.9,P.y+Math.sin(a)*r*.9,col,1,40,.5,{a:a+Math.PI/2,spread:.4,s:2.8})}}
 /* proyectiles del jugador con estela */
 for(const p of G.pr){if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;const ang=Math.atan2(p.vy,p.vx),col=tc(p.type);
  const tr=p._tr||(p._tr=[]);if(!tr.length||Math.hypot(p.x-tr[tr.length-1][0],p.y-tr[tr.length-1][1])>4){tr.push([p.x,p.y]);if(tr.length>11)tr.shift()}
  if(window.SVSP&&SVSP.drawProj(cx,p,ang,T))continue;
  FX2.proj(cx,p,p.type,ang,T,dt,tr);
  glowDot(p.x,p.y,p.r*2.8,col,.6);
  const ok=p.fx&&strip(p.fx,p.x,p.y,Math.max(24,p.r*3),(T*1.4+p.id*.13)%1,{loop:1,rot:p.boom?T*14:ang});
  if(!ok){cx.fillStyle=col;cx.beginPath();cx.arc(p.x,p.y,p.r,0,TAU);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.2;cx.stroke()}}
 /* proyectiles enemigos: el efecto de su tipo (llama, burbuja, descarga, hoja…) orientado según su trayectoria */
 for(const p of G.ep){if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;const col=tc(p.type),f=EF[p.type]||EF.normal,nm=p.vis==='ring'?f.ring:f.shot,ang=Math.atan2(p.vy,p.vx),sz=Math.max(24,p.r*(p.boss?3.8:3.4));
  if(window.SVSP&&SVSP.drawProj(cx,p,ang,T))continue;
  glowDot(p.x,p.y,p.r*2.4,col,.4);
  FX2.proj(cx,p,p.type,ang,T,dt,null);
  if(!strip(nm,p.x,p.y,sz,(T*1.6+p.id*.13)%1,{loop:1,rot:ang})){cx.fillStyle=col;cx.beginPath();cx.arc(p.x,p.y,p.r*.7,0,TAU);cx.fill()}}
 /* rayos de jefes */
 if(G.eb)for(const b of G.eb){const f=EF[b.type]||EF.normal,col=tc(b.type),k=b.t<.1?b.t/.1:Math.max(0,1-(b.t-.1)/(b.dur-.1)),w=b.w*(.6+.4*k);if(window.SVSP&&SVSP.beam(cx,b,T,Math.max(.05,k)))continue;cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);
  cx.globalCompositeOperation='lighter';cx.globalAlpha=.55*k;cx.fillStyle=col;cx.fillRect(0,-w*1.2,b.len,w*2.4);cx.globalCompositeOperation='source-over';cx.globalAlpha=k;cx.fillStyle='#fff';cx.fillRect(0,-w*.25,b.len,w*.5);cx.restore();
  FX2.beam(cx,b,b.type,k,T,dt);
  for(let d=24;d<b.len;d+=52)strip(f.beam,b.x+Math.cos(b.a)*d,b.y+Math.sin(b.a)*d,w*3.2,(T*2+d*.01)%1,{loop:1,rot:b.a,al:k})}
 /* rayos */
 for(const b of G.beams){const f=1-b.t/b.dur,w=b.w*(.55+.45*Math.sin(Math.min(1,b.t/b.dur)*Math.PI));if(window.SVSP&&SVSP.beam(cx,b,T,f))continue;cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);
  cx.globalCompositeOperation='lighter';const g=cx.createLinearGradient(0,-w,0,w);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,b.col);g.addColorStop(1,'rgba(0,0,0,0)');cx.globalAlpha=.9*f;cx.fillStyle=g;cx.fillRect(0,-w*1.4,b.len,w*2.8);
  cx.globalCompositeOperation='source-over';cx.globalAlpha=f;cx.fillStyle='#fff';cx.fillRect(0,-w*.22,b.len,w*.44);
  cx.globalAlpha=f*.9;cx.fillStyle='#fff';for(let i=0;i<5;i++){const px=((T*400+i*b.len/5)%b.len);cx.beginPath();cx.arc(px,Math.sin(T*30+i)*w*.4,2.4,0,TAU);cx.fill()}
  cx.restore();FX2.beam(cx,{x:b.x,y:b.y,a:b.a,len:b.len,w:b.w*1.5},b.type,f,T,dt);glowDot(b.x+Math.cos(b.a)*14,b.y+Math.sin(b.a)*14,34,b.col,.7*f)}
 /* arcos eléctricos */
 for(let i=G.arcs.length-1;i>=0;i--){const a=G.arcs[i];a.t+=dt;if(a.t>.22){G.arcs.splice(i,1);continue}const al=1-a.t/.22;if(window.SVPV&&SVPV.bolt(cx,a))continue;
  if(!a.f){a.f=1;FX2.bolt(a.x1,a.y1,a.x2,a.y2,a.col,2.2,.22,1);FX2.light(a.x2,a.y2,50,a.col,.2,.7)}
  const pts=[[a.x1,a.y1]];const n=6;for(let k=1;k<n;k++){const f=k/n;pts.push([a.x1+(a.x2-a.x1)*f+(Math.random()-.5)*16,a.y1+(a.y2-a.y1)*f+(Math.random()-.5)*16])}pts.push([a.x2,a.y2]);
  for(const [lw,c,aa] of [[7,a.col,.35],[3.2,a.col,.9],[1.4,'#fff',1]]){cx.strokeStyle=c;cx.lineWidth=lw;cx.globalAlpha=al*aa;cx.globalCompositeOperation='lighter';cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(const p of pts)cx.lineTo(p[0],p[1]);cx.stroke()}
  cx.globalCompositeOperation='source-over';cx.globalAlpha=1;glowDot(a.x2,a.y2,18,a.col,.6*al)}
 /* efectos de tira y partículas */
 for(const f of G.fx){if(f.follow){f.x=P.x;f.y=P.y}strip(f.n,f.x,f.y,f.s,f.t/f.dur,{al:f.al!=null?f.al:1})}
 FX.drawParticles(cx);FX2.draw(cx,T);if(window.SVSP)SVSP.draw(cx);if(window.SVPV)SVPV.draw(cx);
 /* números de daño */
 cx.textAlign='center';for(const t of G.txt){const k=t.t/.8,pop=k<.15?1+(1-k/.15)*.7:1;cx.save();cx.translate(t.x,t.y-k*26-(t.big?4:0));cx.scale(pop,pop);cx.globalAlpha=Math.min(1,(1-k)*1.8);cx.font=(t.big?'900 15px':'800 11px')+' Nunito,sans-serif';cx.lineWidth=3.5;cx.strokeStyle='rgba(0,0,0,.85)';cx.strokeText(t.s,0,0);cx.fillStyle=t.col;cx.fillText(t.s,0,0);cx.restore()}cx.globalAlpha=1;
 /* —— pantalla —— */
 cx.setTransform(DPR,0,0,DPR,0,0);
 FX2.screen(cx,{stage:G.stage,W,H,T,camx,camy,arena:G.rift?FX2.arena(G.rift):null});
 cx.setTransform(DPR*zoom,0,0,DPR*zoom,DPR*(W/2-camx*zoom+sx),DPR*(H/2-camy*zoom+sy));FX2.lt(P.x,P.y-4,130,'#ffe6b0',.45);if(G.boss&&G.boss.hp>0)FX2.lt(G.boss.x,G.boss.y,G.boss.r*3.2,tc(G.boss.bType||G.boss.types[0]),.5);FX2.drawLights(cx,T,G.rift?(FX2.arena(G.rift).lum||1):(FX2.LUM[G.stage]||1));cx.setTransform(DPR,0,0,DPR,0,0);
 if(window.SVPV&&!G.rift&&G.stage==='meadow'){if(ui.q<2)SVPV.ambient(cx,W,H,T,camx,camy)}else if(ui.q<1)FX.ambient(cx,G.stage,W,H,T,dt);weatherDraw(G,dt);
 /* viñeta */
 {if(!ui.vig||ui.vig.width!==cv.width){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g2=c.getContext('2d');g2.scale(DPR,DPR);const g=g2.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,10,.38)');g2.fillStyle=g;g2.fillRect(0,0,W,H);ui.vig=c}cx.drawImage(ui.vig,0,0,W,H)}
 ui.ab=FX2.aberr(cx,cv,W,H,ui.ab);
 if(FX.fl>0){cx.globalAlpha=Math.min(1,FX.fl);cx.fillStyle=FX.flCol;cx.fillRect(0,0,W,H);cx.globalAlpha=1}
 if(window.SVGK&&G.rift&&G.rift.gk&&!G.rift.gk.cave){SVGK.dark(cx,G.rift,P,W,H,camx,camy,sx,sy,zoom,G.boss)}
 if(window.SVCV&&G.rift){SVCV.cave(cx,G.rift,W,H,ui.T,dt);SVCV.sand(cx,G.rift,W,H,ui.T,dt)}
 if(window.SVGL&&SVGL.on){SVGL.setSdef(G.st);SVGL.frame({stage:G.stage,camx,camy,sx,sy,zoom,DPR,W,H,q:ui.q||0,T})}
 cx=hx;hx.setTransform(HD,0,0,HD,0,0);hx.clearRect(0,0,W,H);hx.imageSmoothingEnabled=false;
 hud(G,dt);drawDialog(G);if(FX.banner)drawBanner();
 cx=cxMain;moveTip(G)}

/* ---------- personajes ---------- */
function drawPlayer(G,T,dt){const P=G.P,moving=!!(P.vx||P.vy);if(window.SVPV){if(P.sleep>0)SVPV.loop(cx,'st_sleep',P.x,P.y-6,1.1,T,.95);if(P.dot&&P.dot.t>0)SVPV.loop(cx,'st_poison',P.x,P.y+12,.8,T,.9)}
 /* luz suave bajo el jugador para destacarlo */
 glowDot(P.x,P.y+6,44,'#ffffff',.14);
 /* estela */
 if(moving){for(let i=0;i<ui.ghost.length;i++){const g=ui.ghost[i];cx.globalAlpha=.06+i*.025;FX.drawSprite(cx,P.dex,g[0],g[1],P.face||0,{k:'W',t:T*(P.spd/90),size:1,shadow:0})}cx.globalAlpha=1;
  ui.dust-=dt;if(ui.dust<=0){ui.dust=.13;FX.smoke(P.x,P.y+8,1,'#d8d2c0',3.4)}}
 const blink=(P.inv>0&&Math.floor(T*22)%2)?.4:1;
 let o={size:1,alpha:blink},face=P.face||0;
 if(P.hurt>.05){o.k='H';o.t=.25-P.hurt;o.len=.25;o.flash=.6}
 else if(P.anT>0&&P.anFace!=null){o.k=P.anK;o.t=.32-P.anT;o.len=.32;face=P.anFace;o.loop=false}
 else if(moving){o.k='W';const sp_=Math.hypot(P.vx,P.vy);ui.ph+=sp_*dt/44;o.ph=ui.ph}
 else{o.k='I';o.t=T}
 let bob=0;if(moving&&o.k==='W'){const w=Math.sin(ui.ph*TAU*2);bob=-Math.abs(w)*2.2;o.rot=Math.sin(ui.ph*TAU)*.05+Math.max(-.08,Math.min(.08,P.vx/900));o.sy=1+.05*w;o.sx=1-.04*w;
  const st=Math.floor(ui.ph*2);if(st!==ui.step){ui.step=st;FX.smoke(P.x-(P.vx>0?4:P.vx<0?-4:0),P.y+9,1,'#d8d2c0',2.6);if(G.stage==='glacier')FX.spark(P.x,P.y+8,'#ffffff',2,30,.3);else if(G.stage==='volcano')FX.spark(P.x,P.y+8,'#ff9a3a',1,30,.3)}}
 else{const sp=Math.sin(T*3);o.sy=1+.015*sp;o.sx=1-.01*sp;ui.ph=ui.ph%1}
 o.dy=bob;
 if(P.evoFlash>0){P.evoFlash-=dt;o.flash=Math.max(o.flash||0,P.evoFlash)}
 if(P.dig)FX2.digMound(cx,P,T);else FX.drawSprite(cx,P.dex,P.x,P.y,face,o);
 if(G.decoy)FX2.decoyDraw(cx,G.decoy,T);
 if(P.guard>0&&window.SVSP&&SVSP.loop(cx,'pm.shield_bubble.blue.96',P.x,P.y-4,64,T,0,.95)){}else if(P.guard>0){FX2.shield(cx,P.x,P.y,T);cx.strokeStyle='rgba(140,230,255,.9)';cx.lineWidth=2.5;cx.beginPath();cx.arc(P.x,P.y,27,0,TAU);cx.stroke();const g=cx.createRadialGradient(P.x,P.y,10,P.x,P.y,27);g.addColorStop(0,'rgba(140,230,255,0)');g.addColorStop(1,'rgba(140,230,255,.35)');cx.fillStyle=g;cx.fill();cx.save();cx.translate(P.x,P.y);cx.rotate(T*2);cx.strokeStyle='rgba(255,255,255,.6)';cx.lineWidth=1.5;cx.beginPath();cx.arc(0,0,23,0,1.1);cx.stroke();cx.restore()}
 /* barra de vida bajo el jugador */
 const bw=36,by=P.y+20;cx.fillStyle='rgba(0,0,0,.65)';rrect(P.x-bw/2-1,by,bw+2,7,3);cx.fill();const f=Math.max(0,P.hp/P.mhp);cx.fillStyle=f>.5?'#5be07a':f>.25?'#ffc44a':'#ff5a4a';rrect(P.x-bw/2,by+1,Math.max(2,bw*f),5,2.5);cx.fill()}
function drawEnemy(G,e,T){const sc=e.sc||1,P=G.P;if(e.hid>0){cx.fillStyle='rgba(0,0,0,.22)';cx.beginPath();cx.ellipse(e.x,e.y+e.r*.5,e.r*.9,e.r*.3,0,0,TAU);cx.fill();return}if(window.SVPV)SVPV.status(cx,e,T);if(e.maura&&window.SVSP)SVSP.loop(cx,'pm.buff_aura.fire.96',e.x,e.y+e.r*.15,e.r*3.6,T,0,.75);if(e.stun>0&&window.SVSP)SVSP.loop(cx,'ps.stun_stars_loop.32',e.x,e.y-(e.r||10)*1.5,26,T,0,1);if(e.aura)FX2.auraMark(cx,e,T);
 if(e.spawn>0&&!e._sp){e._sp=1;if(Math.hypot(e.x-P.x,e.y-P.y)<G.vr+80)FX.ring(e.x,e.y+4,3,16*sc,'rgba(255,255,255,.7)',.3,1.5)}
 const f=e.spawn>0?1-e.spawn/.4:1,ease=1-Math.pow(1-f,3);let size=sc*(e.spawn>0?.5+.5*ease:1),alpha=e.spawn>0?ease:1,rot=0,sx=1,sy=1,flash=e.flash>0?.8:0,dy=0;
 let o={size,alpha};
 if(e.dying>0){const d=1-e.dying/.4;o.k='H';o.t=.12;o.len=.2;alpha=Math.max(0,1-d*d);size=sc*(1+d*.25);rot=d*.9*(e.id%2?1:-1);sy=1-d*.4;sx=1+d*.2;flash=.9*(1-d);dy=-d*10}
 else if(e.hurtT>0){o.k='H';o.t=.2-e.hurtT;o.len=.2;const q=e.hurtT/.2;sx=1+.2*q;sy=1-.2*q}
 else if(e.anT>0){o.k=e.anK;const len=e.anK==='C'?.65:.3;o.t=len-e.anT;o.len=len;o.loop=false}
 else{o.k='W';if(e._px==null){e._px=e.x;e._py=e.y;e._ph=e.t0}const mvd=Math.hypot(e.x-e._px,e.y-e._py);e._px=e.x;e._py=e.y;e._ph+=Math.min(mvd,12)/(40*Math.max(.8,sc));o.ph=e._ph;o.still=e.stun>0;if(mvd>.05&&!e.stun){const w=Math.sin(e._ph*TAU*2);o.dy=-Math.abs(w)*1.6*sc;o.sy=1+.04*w;o.sx=1-.03*w}}
 let face=e.face||0;if(e.anT>0)face=Math.atan2(P.y-e.y,P.x-e.x);
 /* aura de élites / jefes */
 if((e.elite||e.boss)&&e.dying<=0){const col=e.boss?'#ff4a4a':'#ffd34a',r=e.r*(1.6+.12*Math.sin(T*5));glowDot(e.x,e.y,r*1.8,col,.45);cx.strokeStyle=col;cx.globalAlpha=.7;cx.lineWidth=2;cx.setLineDash([8,6]);cx.lineDashOffset=-T*24;cx.beginPath();cx.ellipse(e.x,e.y+7*sc,r,r*.38,0,0,TAU);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;
  if(Math.random()<.18)FX.spark(e.x+(Math.random()-.5)*e.r*2,e.y+(Math.random()-.5)*e.r,col,1,30,.7,{a:-Math.PI/2,spread:.5})}
 if(e.arch==='healer'&&e.dying<=0&&Math.random()<.03)FX.text(e.x+(Math.random()-.5)*14,e.y-e.r,'+','#7dff9a',14);
 if(e.slow>0&&e.dying<=0&&Math.random()<.15)FX.spark(e.x+(Math.random()-.5)*e.r*2,e.y,'#bfe8ff',1,20,.5,{a:-Math.PI/2});
 if(e.boss&&e.bs==='trans')flash=.5+.5*Math.sin(T*30);o.size=size;o.alpha=alpha;o.rot=o.rot||rot;o.sx=(o.sx||1)*sx;o.sy=(o.sy||1)*sy;o.flash=flash;o.dy=(o.dy||0)+dy-(e.z||0);
 if(e.boss&&e.bs==='windup'&&e.dying<=0){const col=tc(e.bType||e.types[0]),k=1-Math.max(0,e.bt)/(e.bw||1);glowDot(e.x,e.y,e.r*(1.2+.8*k),col,.25+.4*k);cx.strokeStyle=col;cx.globalAlpha=.8;cx.lineWidth=2.5;cx.beginPath();cx.arc(e.x,e.y,e.r*(2.2-1.3*k),0,TAU);cx.stroke();cx.globalAlpha=1}
 o.shadow=e.dying>0?1:0;FX.drawSprite(cx,e.dex,e.x,e.y,face,o);
 if(e.boss&&e.bInv&&e.dying<=0){cx.strokeStyle='rgba(190,230,255,.85)';cx.lineWidth=3;cx.beginPath();cx.arc(e.x,e.y-e.z*0,e.r+8+Math.sin(T*8)*2,0,TAU);cx.stroke();cx.fillStyle='rgba(190,230,255,.14)';cx.fill()}
 if(e.boss&&e.call&&e.dying<=0){const a=Math.min(1,e.call.t*6,(e.call.l-e.call.t)*3);cx.globalAlpha=a;cx.font='900 12px Nunito,sans-serif';cx.textAlign='center';cx.lineWidth=3.5;cx.strokeStyle='rgba(0,0,0,.85)';const ct=e.call.s.toUpperCase();cx.strokeText(ct,e.x,e.y-e.r-12);cx.fillStyle=tc(e.bType||e.types[0]);cx.fillText(ct,e.x,e.y-e.r-12);cx.globalAlpha=1}
 if(e.shield>0){cx.strokeStyle='rgba(120,200,255,.75)';cx.lineWidth=2;cx.beginPath();cx.arc(e.x,e.y,e.r+4,0,TAU);cx.stroke();cx.fillStyle='rgba(120,200,255,.12)';cx.fill()}
 if(e.stun>0){for(let i=0;i<3;i++){const a=T*6+i*TAU/3;cx.fillStyle='#ffe14a';cx.fillRect(e.x+Math.cos(a)*e.r*.8-1.5,e.y-e.r-5+Math.sin(a)*3-1.5,3,3)}}
 if(e.fleeing){cx.font='11px sans-serif';cx.textAlign='center';cx.fillText(':n_coin_p:',e.x,e.y-e.r-6)}
 if(e.arch==='charger'&&e.st==='wind'){cx.strokeStyle='rgba(255,80,80,.75)';cx.lineWidth=2.5;cx.setLineDash([8,6]);cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x+Math.cos(e.ca)*150,e.y+Math.sin(e.ca)*150);cx.stroke();cx.setLineDash([]);cx.fillStyle='rgba(255,80,80,.9)';cx.font='bold 14px sans-serif';cx.textAlign='center';cx.fillText('!',e.x,e.y-e.r-8)}
 if(!e.boss&&(e.elite||e.hp<e.mhp)&&e.dying<=0){const bw=e.elite?32:20;cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(e.x-bw/2,e.y-e.r-10,bw,3.5);cx.fillStyle=e.elite?'#ffd34a':'#ff6a5a';cx.fillRect(e.x-bw/2,e.y-e.r-10,bw*Math.max(0,e.hp/e.mhp),3.5)}}

/* ---------- HUD ---------- */
function hud(G,dt){const P=G.P;cx.textBaseline='alphabetic';
 const arrow=(tx,ty,col,ico)=>{const dx=tx-P.x,dy=ty-P.y;if(Math.abs(dx)<W/Z/2-20&&Math.abs(dy)<H/Z/2-20)return;const a=Math.atan2(dy,dx),r=Math.min(W,H)/2-40,x=W/2+Math.cos(a)*r*(W/H>1.4?1.5:1),y=H/2+Math.sin(a)*r;cx.save();cx.translate(Math.max(26,Math.min(W-26,x)),Math.max(80,Math.min(H-26,y)));const pu=1+.12*Math.sin(ui.T*6);cx.scale(pu,pu);cx.rotate(a);cx.fillStyle=col;cx.strokeStyle='rgba(0,0,0,.6)';cx.lineWidth=2;cx.beginPath();cx.moveTo(15,0);cx.lineTo(-8,-10);cx.lineTo(-8,10);cx.closePath();cx.fill();cx.stroke();cx.rotate(-a);cx.font='15px sans-serif';cx.textAlign='center';cx.fillText(ico,0,-16);cx.restore()};
 if(G.portal)arrow(G.portal.x,G.portal.y,tc(G.portal.type),':o_stairs:');for(const c of G.chests)arrow(c.x,c.y,'#ffd34a',':n_chest_red:');
 /* XP */
 const need=SVG.xpNeed(P.lv),xf=Math.min(1,P.xp/need);const gx=cx.createLinearGradient(0,0,W,0);gx.addColorStop(0,'#3aa8ff');gx.addColorStop(1,'#7ff0ff');
 cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(0,0,W,16);cx.fillStyle=gx;cx.fillRect(0,0,W*xf,16);cx.fillStyle='rgba(255,255,255,.22)';cx.fillRect(0,0,W*xf,5);
 cx.fillStyle='rgba(255,255,255,'+(.5*ui.xpF)+')';cx.fillRect(0,0,W,16);
 for(let i=1;i<10;i++){cx.fillStyle='rgba(0,0,0,.18)';cx.fillRect(W*i/10,0,1,16)}
 cx.font='900 11px Nunito,sans-serif';cx.textAlign='right';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.7)';const nl='Nv. '+P.lv;cx.strokeText(nl,W-8,12);cx.fillStyle='#fff';cx.fillText(nl,W-8,12);
 /* tiempo */
 const t=Math.floor(G.t),mm=String(Math.floor(t/60)).padStart(2,'0'),ss=String(t%60).padStart(2,'0');
 cx.textAlign='center';cx.font='900 24px Nunito,sans-serif';cx.lineWidth=5;cx.strokeStyle='rgba(0,0,0,.75)';cx.strokeText(mm+':'+ss,W/2,42);cx.fillStyle='#fff';cx.fillText(mm+':'+ss,W/2,42);
 const pw=Math.min(150,W*.3),pf=Math.min(1,G.t/(SV.WIN_MIN*60));cx.fillStyle='rgba(0,0,0,.5)';cx.fillRect(W/2-pw/2,47,pw,4);cx.fillStyle=G.won?'#ffd34a':'#9fe8b6';cx.fillRect(W/2-pw/2,47,pw*pf,4);
 cx.font='900 12px Nunito,sans-serif';cx.lineWidth=3.4;cx.strokeStyle='rgba(0,0,0,.85)';const sub_=(G.rift?(G.rift.final?':swords: JEFE FINAL':':swords: PORTAL LEGENDARIO'):G.won?'∞ MODO INFINITO':'Jefe final '+SV.WIN_MIN+':00')+'  ·  Dif. '+G.ech+'  ·  '+SV.WEATHER[G.weather][1]+' '+SV.WEATHER[G.weather][0];cx.strokeText(sub_,W/2,63);cx.fillStyle='#d6f0e4';cx.fillText((G.rift?(G.rift.final?':swords: JEFE FINAL':':swords: PORTAL LEGENDARIO'):G.won?'∞ MODO INFINITO':'Jefe final '+SV.WIN_MIN+':00')+'  ·  Dif. '+G.ech+'  ·  '+SV.WEATHER[G.weather][1]+' '+SV.WEATHER[G.weather][0],W/2,63);
 /* vida con estela de daño + retrato con expresión (igual que Ecos) */
 const hf=Math.max(0,P.hp/P.mhp);ui.hpD+=(hf-ui.hpD)*Math.min(1,dt*(hf<ui.hpD?2.5:12));
 {const now=performance.now(),mo=ui.mood||(ui.mood={hp:P.hp,dex:P.dex,pain:0,joy:0,lv:P.lv});
  if(mo.hp-P.hp>.5)mo.pain=now+500;if(P.dex!==mo.dex)mo.joy=Math.max(mo.joy,now+2200);if(P.lv>mo.lv)mo.joy=Math.max(mo.joy,now+900);if(P.hp-mo.hp>P.mhp*.04&&hf>.02)mo.joy=Math.max(mo.joy,now+500);
  mo.hp=P.hp;mo.dex=P.dex;mo.lv=P.lv;
  const emo=now<mo.pain?'Pain':now<mo.joy?'Joyous':hf<=.25?'Teary-Eyed':hf<=.5?'Angry':'Normal',EC={Pain:'#ee7b6e',Joyous:'#9bd98a',Angry:'#e0674f','Teary-Eyed':'#e8b95e',Normal:'#d8c68c'}[emo];
  const sh=emo==='Pain'?(Math.random()-.5)*4:0,fx0=8+sh,fy0=24,fs=54;
  cx.save();if(emo==='Pain'||emo==='Joyous'){cx.shadowColor=EC;cx.shadowBlur=14}
  cx.fillStyle='#0b1d28';cx.fillRect(fx0-2,fy0-2,fs+4,fs+4);cx.restore();
  const B=SVG.B,im=FX.img('assets/pmdface/'+P.dex+'.png');cx.fillStyle='#10242f';cx.fillRect(fx0,fy0,fs,fs);cx.imageSmoothingEnabled=false;
  if(im.ld===1&&im.width>=320)cx.drawImage(im,Math.max(0,B.EMO.indexOf(emo))*40,0,40,40,fx0,fy0,fs,fs);else{const pt=FX.img('assets/portraits/'+P.dex+'.png');if(pt.ld===1)cx.drawImage(pt,fx0,fy0,fs,fs)}
  if(emo==='Pain'){cx.fillStyle='rgba(255,60,50,.28)';cx.fillRect(fx0,fy0,fs,fs)}
  cx.strokeStyle=EC;cx.lineWidth=2.5;cx.strokeRect(fx0,fy0,fs,fs);cx.lineWidth=1;cx.strokeStyle='#0b1d28';cx.strokeRect(fx0-2,fy0-2,fs+4,fs+4);
  /* nombre y nivel */
  const sp=SP[P.dex];cx.font='900 12px Nunito,sans-serif';cx.textAlign='left';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.85)';const nm=(sp?sp[0]:'')+'  Nv.'+P.lv;cx.strokeText(nm,fx0+fs+9,fy0+11);cx.fillStyle='#fff';cx.fillText(nm,fx0+fs+9,fy0+11);
  /* barra */
  const bx=fx0+fs+8,by=fy0+17,bw_=Math.min(190,W*.42),bh_=20;cx.fillStyle='#0b1d28';rrect(bx-2,by-2,bw_+4,bh_+4,8);cx.fill();cx.fillStyle='#24323a';rrect(bx,by,bw_,bh_,6);cx.fill();
  cx.fillStyle='#fff';rrect(bx,by,Math.max(0,bw_*ui.hpD),bh_,6);cx.fill();
  const hc=hf>.5?['#8cf7a8','#2fbf5a']:hf>.25?['#ffe08a','#e09a1a']:['#ff9a8a','#d32f2f'],hg=cx.createLinearGradient(0,by,0,by+bh_);hg.addColorStop(0,hc[0]);hg.addColorStop(1,hc[1]);cx.fillStyle=hg;rrect(bx,by,Math.max(0,bw_*hf),bh_,6);cx.fill();
  cx.save();rrect(bx,by,bw_,bh_,6);cx.clip();cx.fillStyle='rgba(255,255,255,.25)';cx.fillRect(bx,by,bw_,5);cx.fillStyle='rgba(0,0,0,.22)';const seg=Math.max(1,Math.round(P.mhp/50));for(let i=1;i<Math.min(seg,24);i++)cx.fillRect(bx+bw_*i/Math.min(seg,24),by,1,bh_);if(hf<.25){cx.fillStyle='rgba(255,40,40,'+(.18+.14*Math.sin(ui.T*9))+')';cx.fillRect(bx,by,bw_,bh_)}cx.restore();
  cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=1;rrect(bx,by,bw_,bh_,6);cx.stroke();
  cx.font='900 12px Nunito,sans-serif';cx.textAlign='left';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.8)';const ht=Math.ceil(Math.max(0,P.hp))+' / '+P.mhp+(P.rev?'   :revive:'+P.rev:'')+(P.sash?'   :focus_band:'+P.sash:'');cx.strokeText(ht,bx+7,by+15);cx.fillStyle='#fff';cx.fillText(ht,bx+7,by+15)}
 /* monedas / kills */
 cx.textAlign='right';cx.font='900 14px Nunito,sans-serif';const cp=1+ui.coinP*.25;cx.save();cx.translate(W-56,38);cx.scale(cp,cp);cx.lineWidth=3.5;cx.strokeStyle='rgba(0,0,0,.7)';const ctx_=':n_coin_p: '+Math.floor(G.coins);cx.strokeText(ctx_,0,0);cx.fillStyle='#ffd34a';cx.fillText(ctx_,0,0);cx.restore();
 const kt=':pokeball: '+G.kills;cx.strokeText(kt,W-56,56);cx.fillStyle='#e8eee8';cx.fillText(kt,W-56,56);
 /* movimientos */
 let ix=8;const iy=88;ui.hot=[];
 for(const m of P.moves){ui.hot.push({x:ix,y:iy,w:32,h:32,k:'m',id:m.id});const d=SV.MOVES[m.id],col=tc(d.t),pp=ui.pop[m.id]||0,s=1+pp*.2;cx.save();cx.translate(ix+16,iy+16);cx.scale(s,s);
  const g=cx.createLinearGradient(0,-16,0,16);g.addColorStop(0,'#26414a');g.addColorStop(1,'#10202a');cx.fillStyle=g;rrect(-16,-16,32,32,7);cx.fill();cx.strokeStyle=d.evo?'#ffd34a':col;cx.lineWidth=2.2;rrect(-16,-16,32,32,7);cx.stroke();
  if(d.evo){cx.shadowColor='#ffd34a';cx.shadowBlur=8;cx.stroke();cx.shadowBlur=0}
  cx.font='17px sans-serif';cx.textAlign='center';cx.fillStyle='#fff';cx.fillText(d.evo?':o_evo:':TY[d.t][1],0,5);
  if(m.cdMax&&d.k!=='orbit'&&d.k!=='aura'){const f=Math.max(0,Math.min(1,m.cd/m.cdMax));if(f>0&&m.cd>.05){cx.fillStyle='rgba(0,0,0,.62)';cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,22,-Math.PI/2,-Math.PI/2+TAU*f);cx.closePath();cx.save();rrect(-16,-16,32,32,7);cx.clip();cx.fill();cx.restore();cx.font='900 13px Nunito,sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.9)';const ct=m.cd>=10?String(Math.ceil(m.cd)):m.cd.toFixed(1);cx.strokeText(ct,0,5);cx.fillStyle='#fff';cx.fillText(ct,0,5)}}
  if(pp>0){cx.fillStyle='rgba(255,255,255,'+pp*.5+')';rrect(-16,-16,32,32,7);cx.fill()}
  for(let i=0;i<SV.MAXLV;i++){cx.fillStyle=i<m.lv?(m.lv>=SV.MAXLV?'#ffd34a':col):'rgba(255,255,255,.2)';cx.fillRect(-12+i*5.2,11,4,2.4)}
  if(m.bond||m.isBondChild){cx.font='9px sans-serif';cx.fillText(':soothe_bell:',11,-9)}cx.restore();ix+=36}
 ix=8;const jy=iy+38;
 for(const id in P.items){const it=SV.ITEMS[id];ui.hot.push({x:ix,y:jy,w:24,h:24,k:'i',id});cx.fillStyle='rgba(0,0,0,.5)';rrect(ix,jy,24,24,6);cx.fill();if(it.type&&G.mast[it.type]){cx.save();cx.shadowColor='#ffd34a';cx.shadowBlur=8;cx.strokeStyle='#ffd34a';cx.lineWidth=2;rrect(ix,jy,24,24,6);cx.stroke();cx.restore()}cx.font='13px sans-serif';cx.textAlign='center';cx.fillStyle='#fff';cx.fillText(it.ico,ix+12,jy+16);cx.fillStyle='#ffd34a';for(let i=0;i<P.items[id];i++)cx.fillRect(ix+4+i*5,jy+20,4,2);ix+=27}
 /* jefe */
 if(G.boss&&G.boss.hp>0&&!(G.rift&&G.rift.gk&&G.rift.gk.stage==='climb')){const b=G.boss,bw=Math.min(400,W*.62),bx=W/2-bw/2,by=H-38,col=G.rift?tc(G.rift.type):'#ff5a5a';cx.fillStyle='rgba(0,0,0,.75)';rrect(bx-3,by-3,bw+6,17,6);cx.fill();
  const bg=cx.createLinearGradient(0,by,0,by+11);bg.addColorStop(0,col);bg.addColorStop(1,'#401010');cx.fillStyle=bg;rrect(bx,by,Math.max(4,bw*Math.max(0,b.hp/b.mhp)),11,4);cx.fill();
  for(let i=1;i<10;i++){cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(bx+bw*i/10,by,1,11)}if(b.phase!==2){cx.fillStyle='#ffd34a';cx.fillRect(bx+bw*.5-1,by-3,2,17)}
  cx.font='900 12px Nunito,sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.8)';const bt=(G.rift?':n_gold_gem: ':':pokeball: ')+b.bName+(b.title?' · '+b.title:'');cx.strokeText(bt,W/2,by-6);cx.fillStyle='#fff';cx.fillText(bt,W/2,by-6)}
 /* avisos */
 let ty=H-62-(G.boss?26:0);cx.textAlign='center';
 for(const t of G.toasts.slice(-3)){const a=Math.min(1,(4-t.t)*2,t.t*6),slide=Math.max(0,1-t.t*8)*20;cx.globalAlpha=a;cx.font='800 13px Nunito,sans-serif';const w=cx.measureText(t.s).width+26;
  cx.fillStyle=t.k==='boss'?'rgba(150,30,30,.9)':t.k==='evo'?'rgba(60,40,140,.92)':t.k==='rift'?'rgba(40,80,150,.92)':t.k==='chest'?'rgba(120,90,10,.92)':t.k==='warn'?'rgba(130,70,10,.9)':'rgba(10,20,30,.85)';
  rrect(W/2-w/2,ty-15+slide,w,23,8);cx.fill();cx.strokeStyle='rgba(255,255,255,.25)';cx.lineWidth=1;cx.stroke();cx.fillStyle='#fff';cx.fillText(t.s,W/2,ty+slide);ty-=28;cx.globalAlpha=1}
 /* viñeta de vida baja */
 if(hf<.3){const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(255,0,0,0)');g.addColorStop(1,'rgba(255,0,0,'+(.2+.12*Math.sin(ui.T*8))+')');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 /* joystick */
 if(joy.on){cx.globalAlpha=.5;cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(joy.x0,joy.y0,46,0,TAU);cx.stroke();cx.fillStyle='rgba(255,255,255,.14)';cx.fill();cx.globalAlpha=.7;cx.fillStyle='rgba(255,255,255,.65)';cx.beginPath();cx.arc(joy.x0+joy.dx*46,joy.y0+joy.dy*46,20,0,TAU);cx.fill();cx.globalAlpha=1}}
/* ---------- diálogos al estilo Mystery Dungeon (caras PMD) ---------- */
function drawFace(face,emo,x,y,sz){const B=SVG.B;let im,sx,sy,w=40;
 if(face===1160){im=FX.img('assets/pmdface/ironjaw32.png');const q=B.IRONFACE[emo]||B.IRONFACE.Normal;sx=q[1]*40;sy=q[0]*40}
 else{im=FX.img('assets/pmdface/'+face+'.png');sx=Math.max(0,B.EMO.indexOf(emo==='Shouting'?'Angry':emo))*40;sy=0}
 cx.fillStyle='rgba(8,14,22,.9)';cx.fillRect(x,y,sz,sz);if(im.ld===1){cx.imageSmoothingEnabled=false;cx.drawImage(im,sx,sy,40,40,x,y,sz,sz)}
 cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=2;cx.strokeRect(x,y,sz,sz)}
function wrapText(s,maxW){const out=[];let cur='';for(const w of s.split(' ')){const t=cur?cur+' '+w:w;if(cx.measureText(t).width>maxW&&cur){out.push(cur);cur=w}else cur=t}if(cur)out.push(cur);return out}
function drawDialog(G){const blk=!!G.dlg,s=blk?G.dlg.seq[G.dlg.i]:G.bub;if(!s)return;
 const shown=blk?Math.floor(G.dlg.c):Math.floor(Math.min(s.text.length,G.bub.t*48)),txt=s.text.slice(0,shown),bw=Math.min(600,W-20),bh=blk?96:84,x=W/2-bw/2,bb=(FX.banner&&FX.banner.t>0?H*.1:0),y=blk?H-bh-18-bb-(G.boss&&G.boss.hp>0?26:0):H-bh-(G.boss?64:30)-bb;
 if(blk){cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(0,0,W,H)}
 cx.save();const g=cx.createLinearGradient(0,y,0,y+bh);g.addColorStop(0,s.menace?'rgba(70,16,24,.96)':'rgba(18,36,52,.96)');g.addColorStop(1,s.menace?'rgba(36,8,14,.96)':'rgba(8,18,28,.96)');
 cx.fillStyle=g;rrect(x,y,bw,bh,10);cx.fill();cx.strokeStyle=s.menace?'#ff7a7a':'#bfe8ff';cx.lineWidth=2;cx.stroke();
 drawFace(s.face,s.emo,x+10,y+10,bh-20);
 cx.textAlign='left';cx.textBaseline='alphabetic';cx.font='900 13px Nunito,sans-serif';cx.fillStyle=s.menace?'#ff9a8a':'#ffd34a';cx.fillText(s.who,x+bh+2,y+24);
 cx.font='700 14px Nunito,sans-serif';cx.fillStyle='#fff';const L=wrapText(txt,bw-bh-24);for(let i=0;i<L.length&&i<3;i++)cx.fillText(L[i],x+bh+2,y+46+i*19);
 if(blk&&G.dlg.c>=s.text.length){cx.globalAlpha=.5+.5*Math.sin(ui.T*7);cx.fillStyle='#ffd34a';cx.font='900 12px Nunito,sans-serif';cx.textAlign='right';cx.fillText('▼ toca o pulsa Espacio',x+bw-12,y+bh-10)}
 cx.restore()}
function drawBanner(){const b=FX.banner,f=b.t/b.l,a=Math.min(1,b.t*5,(b.l-b.t)*3),bar=Math.min(1,b.t*4,(b.l-b.t)*3)*H*.1;
 cx.fillStyle='#000';cx.globalAlpha=.85;cx.fillRect(0,0,W,bar);cx.fillRect(0,H-bar,W,bar);cx.globalAlpha=a;
 const col=b.leg?tc(b.type):'#ff5a5a';cx.textAlign='center';const sl=(1-Math.min(1,b.t*4))*60;
 cx.font='800 '+Math.max(11,H*.028)+'px Nunito,sans-serif';cx.fillStyle='#fff';cx.letterSpacing='4px';cx.fillText(b.sub||(b.leg?'¡LEGENDARIO!':'¡JEFE!'),W/2-sl,H*.42);
 cx.font='900 '+Math.max(26,H*.1)+'px Nunito,sans-serif';cx.lineWidth=8;cx.strokeStyle='rgba(0,0,0,.85)';cx.letterSpacing='2px';cx.strokeText(b.name.toUpperCase(),W/2+sl,H*.54);cx.fillStyle=col;cx.shadowColor=col;cx.shadowBlur=24;cx.fillText(b.name.toUpperCase(),W/2+sl,H*.54);cx.shadowBlur=0;cx.letterSpacing='0px';cx.globalAlpha=1}

/* ---------- entrada ---------- */
const keys={};const joy={on:false,id:null,x0:0,y0:0,dx:0,dy:0};
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if(G&&G.dlg&&mode==='run'&&(k===' '||k==='enter'||k==='e'||k==='z')){e.preventDefault();SVG.B.dlgNext();return}if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)&&inRun())e.preventDefault();
 if(k==='escape'||k==='p'){if(inRun())togglePause();else if(paused)togglePause()}
 if(k==='m'){S().sound=S().sound?0:1;SVG.persist();syncMusic();toast2(S().sound?'Sonido activado':'Sonido desactivado')}});
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
function kinput(){let x=0,y=0;if(keys.a||keys.arrowleft)x--;if(keys.d||keys.arrowright)x++;if(keys.w||keys.arrowup)y--;if(keys.s||keys.arrowdown)y++;return{x,y}}
cv.addEventListener('pointerdown',e=>{if(G&&G.dlg&&mode==='run'){SVG.B.dlgNext();return}if(!inRun()||joy.on)return;if(e.pointerType==='mouse'&&e.button!==0)return;joy.on=true;joy.id=e.pointerId;joy.x0=e.clientX;joy.y0=e.clientY;joy.dx=joy.dy=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!joy.on||e.pointerId!==joy.id)return;let dx=(e.clientX-joy.x0)/46,dy=(e.clientY-joy.y0)/46;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;joy.x0=e.clientX-dx*46;joy.y0=e.clientY-dy*46}joy.dx=dx;joy.dy=dy});
const endJoy=e=>{if(e.pointerId===joy.id){joy.on=false;joy.dx=joy.dy=0}};cv.addEventListener('pointerup',endJoy);cv.addEventListener('pointercancel',endJoy);
cv.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- estado de la interfaz ---------- */
let mode='menu',paused=false,G=null,last=0,sel={partner:null,stage:null};
const inRun=()=>mode==='run'&&G&&!G.over&&G.mode!=='cards'&&G.mode!=='won'&&!paused;
function syncMusic(){FX.music(!!S().sound&&mode==='run'&&!paused&&G&&!G.over,G&&G.boss)}
function ov(html,cls){const o=$('ov');o.className='ov '+(cls||'');o.innerHTML=(window.SVI?SVI.html(html.replace(/:pk(\d+):/g,(m,d)=>thumb(+d,44))):html);o.style.display=html?'flex':'none'}
function toast2(s){const t=$('tt');t.innerHTML=(window.SVI?SVI.html(String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')):s);t.style.opacity=1;clearTimeout(toast2.h);toast2.h=setTimeout(()=>t.style.opacity=0,1800)}
function thumb(dex,sz){const sp=SP[dex];if(!sp)return'';const w=sp[7][0],h=sp[7][1];const k=Math.min(sz/w,sz/h);return`<span class="th" style="width:${sz}px;height:${sz}px"><span class="thi" style="width:${w}px;height:${h}px;background:url(assets/actors/${dex}/Walk-Anim.png) 0 0 no-repeat;transform:scale(${k});transform-origin:0 0;image-rendering:pixelated;margin:${(sz-h*k)/2}px 0 0 ${(sz-w*k)/2}px"></span></span>`}
const chips=ts=>ts.map(t=>`<i class="chip" style="background:${TY[t][2]}">${TY[t][1]} ${TY[t][0]}</i>`).join('');
const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function countUp(id,to,ms){const el=$(id);if(!el)return;const t0=performance.now();(function f(){const k=Math.min(1,(performance.now()-t0)/ms);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1&&$(id))requestAnimationFrame(f)})()}

/* ---------- menús ---------- */
const DEXI_SVG=window.DEXI_SVG='<svg class="dexi" viewBox="0 0 24 24" width="22" height="22" style="vertical-align:-4px"><rect x="2" y="3" width="20" height="18" rx="3" fill="#d4342c" stroke="#3a0d0a" stroke-width="1.5"/><rect x="2" y="12" width="20" height="9" rx="3" fill="#a8221c"/><rect x="5" y="6" width="9" height="8" rx="1" fill="#9be7f0" stroke="#1d3b40" stroke-width="1.2"/><circle cx="18" cy="8" r="2.2" fill="#ffd34a" stroke="#3a0d0a" stroke-width="1"/><rect x="5" y="16.5" width="5" height="2" fill="#3a0d0a"/><circle cx="16.5" cy="17.5" r="1.6" fill="#3a0d0a"/></svg>';
const DEXI='<img src="assets/pokedex.jpg" width="24" height="24" alt="" style="vertical-align:-5px;border-radius:4px;object-fit:cover" onerror="this.outerHTML=DEXI_SVG">';
function bestiary(){mode='menu';G=null;syncMusic();let h=`<div class="panel part"><h2>${DEXI} Bestiario</h2><div class="coins">Combate de práctica contra cada jefe de portal. No guarda monedas ni progreso.</div><div class="grid">`;
 for(const r of SV.RIFTS){const d=r[0],sp=SP[d];if(!sp)continue;h+=`<div class="card" onclick="SVUI.fight(${d})">${thumb(d,64)}<b>${sp[0]}</b><div>${chips(sp[1])}</div></div>`}
 ov(h+`</div><div class="row"><button class="btn" onclick="SVUI.title()">Volver</button></div></div>`,'scroll')}
function fight(d){sel.prac=d;start()}
function title(){mode='menu';G=null;syncMusic();const s=S();
 ov(`<div class="cv"><div class="st"></div><img class="boss" src="assets/artwork/149.png" alt=""><img class="hero" src="assets/artwork/25.png" alt=""><img class="mob" style="left:2%;height:13%" src="assets/artwork/19.png" alt=""><img class="mob e" style="left:14%;height:17%" src="assets/artwork/41.png" alt=""><img class="mob" style="left:29%;height:19%" src="assets/artwork/74.png" alt=""><img class="mob e" style="left:43%;height:14%" src="assets/artwork/92.png" alt=""><img class="mob" style="left:55%;height:18%" src="assets/artwork/109.png" alt=""><img class="mob e" style="left:66%;height:13%" src="assets/artwork/19.png" alt=""><img class="mob" style="left:78%;height:16%" src="assets/artwork/41.png" alt=""><img class="mob e" style="left:90%;height:18%" src="assets/artwork/74.png" alt=""><div class="hz"></div></div><div class="panel title"><div class="logo">POKÉMON<b>SURVIVOR</b></div>
 <div class="coins">:n_coin_p: ${s.coins} monedas · :pokeball: ${s.kills} derrotados · ${s.runs} partidas</div>
 <button class="btn big" onclick="SVUI.pickPartner()">:pokeball: Jugar</button><button class="btn" onclick="SVUI.shop()">:n_travel_pack: Mejoras permanentes</button><button class="btn" onclick="SVGX.open()">:pokeball: Máquina gacha</button><button class="btn" onclick="SVUI.bestiary()">${DEXI} Bestiario</button><button class="btn" onclick="SVUI.help()">:n_explorer_medal: Cómo jugar</button>
 <button class="btn ghost" onclick="SVUI.snd()">${s.sound?':n_echo_note: Sonido: sí':':n_echo_note_off: Sonido: no'}</button><a class="btn ghost" href="index.html">← Frente de Batalla</a></div>`,'cover')}
function help(){ov(`<div class="panel help"><h2>Cómo jugar</h2><ul>
 <li><b>Moverte:</b> WASD / flechas, o arrastra el dedo (joystick flotante). Tus movimientos atacan solos.</li>
 <li><b>Subir de nivel:</b> recoge gemas azules. Elige 1 de 3 cartas: movimiento nuevo, mejora o objeto equipado (máx. 4 movimientos y 6 objetos).</li>
 <li><b>Evolución de movimientos:</b> sube un movimiento al nivel MAX y equipa el objeto de su tipo (p. ej. Carbón para fuego) para evolucionarlo; los cofres de jefes también lo hacen.</li>
 <li><b>Tu Pokémon evoluciona</b> al nivel 12 y 26 (más vida y daño).</li>
 <li><b>Tipos y clima:</b> los ataques superefectivos hacen más daño (números naranjas); el clima potencia o debilita tipos.</li>
 <li><b>Enemigos:</b> los hay que curan, protegen, invocan, embisten, disparan o <b>roban monedas</b> (¡derrota al ladrón!). Los élite (aura dorada) sueltan cofre.</li>
 <li><b>Jefes</b> cada 3 min con 4 ataques telegrafiados (círculos y líneas rojas: ¡esquívalos!).</li>
 <li><b>Portales legendarios:</b> entra en un portal para enfrentar a un legendario en una arena; al ganar obtienes un cofre y un <b>Vínculo</b> (dos movimientos se lanzan juntos con +30% de daño).</li>
 <li>Sobrevive ${SV.WIN_MIN} minutos: entonces aparece el <b>jefe final</b> (Mewtwo) en su propia arena y, si lo derrotas, ganas (puedes seguir en modo infinito). Ganar en tu dificultad más alta desbloquea la siguiente (hasta 8): enemigos más duros pero más monedas. Las monedas se gastan en mejoras permanentes y en la <b>máquina gacha</b>, donde consigues nuevos compañeros de Kanto (solo empiezas con Bulbasaur, Charmander, Squirtle, Pikachu y Eevee).</li></ul>
 <button class="btn" onclick="SVUI.title()">Volver</button></div>`,'scroll')}
function shop(){const s=S();let h=`<div class="panel shop"><h2>Mejoras permanentes</h2><div class="coins">:n_coin_p: ${s.coins}</div><div class="grid">`;
 for(const m of SV.META){const l=s.meta[m.id]||0,max=l>=m.max,c=SV.metaCost(m,l);h+=`<div class="card sm"><div class="ico">${m.ico}</div><b>${m.n}</b><small>${m.d}</small><div class="pips">${'●'.repeat(l)}${'○'.repeat(m.max-l)}</div><button class="btn ${max?'ghost':s.coins>=c?'':'dis'}" onclick="SVUI.buyMeta('${m.id}')">${max?'MAX':':n_coin_p: '+c}</button></div>`}
 ov(h+`</div><button class="btn" onclick="SVUI.title()">Volver</button></div>`,'scroll')}
function buyMeta(id){const s=S(),m=SV.META.find(x=>x.id===id),l=s.meta[id]||0;if(l>=m.max)return;const c=SV.metaCost(m,l);if(s.coins<c){toast2('No tienes suficientes monedas');return}s.coins-=c;s.meta[id]=l+1;SVG.persist();beep(660,.1,.05,'triangle',200);shop()}
function pickPartner(){const s=S();let h=`<div class="panel part"><h2>Elige tu compañero</h2><div class="coins">:n_coin_p: ${s.coins} · Colección ${Object.keys(s.owned).length}/151</div><div class="grid">`;
 const ids=Object.keys(s.owned).map(Number).filter(d=>SP[d]).sort((a,b)=>a-b);
 for(const d of ids){const sp=SP[d];h+=`<div class="card ${sel.partner===d?'on':''}" onclick="SVUI.selPartner(${d})">${thumb(d,64)}<b>${sp[0]}</b><div>${chips(sp[1])}</div><small>PS ${sp[2]} · VEL ${sp[3]}</small><small class="tr">${SV.trait(d)}<br><b>${SV.passive(d).n}:</b> ${SV.passive(d).d}</small></div>`}
 h+=`<div class="card" onclick="SVGX.open()" style="border-style:dashed;justify-content:center"><div class="ico">:pokeball:</div><b>Máquina gacha</b><small>Consigue más Pokémon de Kanto</small></div>`;
 ov(h+`</div><div class="row"><button class="btn" onclick="SVUI.title()">Volver</button><button class="btn big" onclick="SVUI.pickStage()">Siguiente →</button></div></div>`,'scroll')}
function pickPartnerOld(){const s=S();let h=`<div class="panel part"><h2>Elige tu compañero</h2><div class="coins">:n_coin_p: ${s.coins}</div><div class="grid">`;
 for(const k of Object.keys(SV.PARTNERS)){const d=+k,sp=SP[d];if(!sp||SV.EVOLVED.has(d))continue;const own=s.owned[d],pr=SV.PARTNERS[d][0];
  h+=`<div class="card ${own?'':'lock'} ${sel.partner===d?'on':''}" onclick="SVUI.selPartner(${d})">${thumb(d,64)}<b>${sp[0]}</b><div>${chips(sp[1])}</div><small>PS ${sp[2]} · VEL ${sp[3]}</small><small class="tr">${SV.PARTNERS[d][1]}</small>${own?'':`<button class="btn ${s.coins>=pr?'':'dis'}" onclick="event.stopPropagation();SVUI.buy(${d})">:key: :n_coin_p: ${pr}</button>`}</div>`}
 ov(h+`</div><div class="row"><button class="btn" onclick="SVUI.title()">Volver</button><button class="btn big" onclick="SVUI.pickStage()">Siguiente →</button></div></div>`,'scroll')}
function selPartner(d){if(!S().owned[d]){toast2('Consíguelo en la máquina gacha');return}sel.partner=d;S().lastPartner=d;pickPartner()}
function buy(d){const s=S(),pr=SV.PARTNERS[d][0];if(s.coins<pr){toast2('No tienes suficientes monedas');return}s.coins-=pr;s.owned[d]=1;sel.partner=d;SVG.persist();beep(660,.1,.05,'triangle',200);cry(d);pickPartner()}
function pickStage(){const s=S();if(!sel.partner||!s.owned[sel.partner]||SV.EVOLVED.has(sel.partner))sel.partner=s.lastPartner&&s.owned[s.lastPartner]&&!SV.EVOLVED.has(s.lastPartner)?s.lastPartner:4;if(!sel.stage||!SV.STAGES[sel.stage])sel.stage='meadow';
  const mx=s.ech||1,cur=Math.min(sel.ech||s.lastEch||1,mx);sel.ech=cur;let eh=`<h3 class="echh">Dificultad</h3><div class="echr">`+Array.from({length:SV.ECH_MAX},(_,i)=>{const n=i+1,q=SV.ech(n);return`<button class="btn ech ${n>mx?'lk':''} ${n===cur?'on':''}" onclick="SVUI.selEch(${n})">${n>mx?':key:':n}</button>`}).join('')+`</div><small class="echd">Dif. ${cur}: enemigos +${Math.round((SV.ech(cur).hp-1)*100)}% vida, +${Math.round((SV.ech(cur).dmg-1)*100)}% daño, más hordas · monedas ×${SV.ech(cur).coin.toFixed(2)}. Derrota al jefe final para desbloquear la siguiente.</small>`;
 let h=`<div class="panel stg"><h2>Dificultad y escenario</h2>${eh}<div class="grid">`;
 for(const k in SV.STAGES){const st=SV.STAGES[k],open=s.stages[k];h+=`<div class="card ${open?'':'lock'} ${sel.stage===k?'on':''}" onclick="SVUI.selStage('${k}')"><div class="ico">${st.ico}</div><b>${st.n}</b><small>${st.desc}</small><div>${st.types.slice(0,5).map(t=>`<i class="chip s">${TY[t][1]}</i>`).join('')}</div><small>${st.weather.map(w=>SV.WEATHER[w][1]).join(' ')}</small><small>${open?'Mejor: '+(s.best[k]?fmtT(s.best[k]):'—'):':key: Sobrevive '+fmtT(st.unlock)+' en cualquier escenario'}</small></div>`}
 ov(h+`</div><div class="row"><button class="btn" onclick="SVUI.pickPartner()">← Atrás</button><button class="btn big" onclick="SVUI.start()">¡Comenzar!</button></div></div>`,'scroll')}
function selEch(n){if(n>(S().ech||1)){toast2('Derrota al jefe final en la dificultad '+(n-1)+' para desbloquearla');return}sel.ech=n;S().lastEch=n;pickStage()}
function selStage(k){if(!S().stages[k]){toast2('Escenario bloqueado');return}sel.stage=k;S().lastStage=k;pickStage()}
function snd(){const s=S();s.sound=s.sound?0:1;SVG.persist();title();if(s.sound)beep(660,.1,.05,'triangle',200)}

/* ---------- partida ---------- */
function start(){const s=S();SVG.persist();ov('');mode='run';paused=false;FX.reset();
 G=SVG.newRun({partner:sel.prac?25:(sel.partner||4),stage:sel.stage||'meadow',ech:Math.min(sel.ech||S().lastEch||1,S().ech||1)});G.vis=true;SVG.setView(W/Z,H/Z);ui.camx=G.P.x;ui.camy=G.P.y;ui.hpD=1;ui.ghost=[];ui.pop={};ui.zp=0;ui.slowT=0;
 const stT=G.st.types;FX.sheet(G.P.dex,'W');for(const a of ['A','S','C','H','I'])FX.sheet(G.P.dex,a);for(const k in SP)if(SP[k][1].some(t=>stT.includes(t))&&SP[k][4]<420){FX.sheet(+k,'W');FX.sheet(+k,'H')}for(const b of SV.BOSSES.slice(0,3))FX.sheet(b,'W');
 for(const m in SV.MOVES)for(const f of SV.MOVES[m].fx)if(f)FX.fxStrip(f);
 for(const f of['Explosion','Eruption','Earthquake_Ranger','Protect','Heal_Bell_Bell','Giga_Impact_Front'])FX.fxStrip(f);
 if(sel.prac){SVG.practiceKit(sel.prac);sel.prac=0}$('pbtn').style.display='block';cry(G.P.dex);syncMusic()}
function togglePause(){if(!G||G.over||mode!=='run')return;paused=!paused;syncMusic();
 if(paused){let h=`<div class="panel"><h2>Pausa</h2><div class="stat">Nv. ${G.P.lv} · ${fmtT(G.t)} · :pokeball: ${G.kills} · :n_coin_p: ${Math.floor(G.coins)}</div>
  <div class="mv">${G.P.moves.map(m=>{const d=SV.MOVES[m.id];return`<div>${TY[d.t][1]} <b>${d.n}</b> Nv.${m.lv>=SV.MAXLV?'MAX':m.lv}${m.bond?' :soothe_bell:':''}<small>${d.d}</small></div>`}).join('')}${Object.keys(G.P.items).map(i=>`<div>${SV.ITEMS[i].ico} <b>${SV.ITEMS[i].n}</b> Nv.${G.P.items[i]}<small>${SV.ITEMS[i].d}</small></div>`).join('')}</div>
  <button class="btn big" onclick="SVUI.pause()">:pokeball: Continuar</button><button class="btn ghost" onclick="SVUI.snd2()">${S().sound?':n_echo_note: Sonido: sí':':n_echo_note_off: Sonido: no'}</button><button class="btn ghost" onclick="SVUI.quit()">Terminar partida y cobrar</button></div>`;ov(h,'scroll')}else ov('')}
function snd2(){const s=S();s.sound=s.sound?0:1;SVG.persist();paused=false;togglePause()}
function quit(){paused=false;ov('');SVG.finishRun(false);showOver()}
function showCards(){const c=G.cards;if(!c)return;
 let h=`<div class="panel cards"><h2>${G.cardMode==='item'?'¡Cofre rojo! Elige un objeto':'¡Nivel '+G.P.lv+'! Elige una habilidad'}</h2><div class="grid3">`;
 c.forEach((x,i)=>{const rar=x.k==='evo'||x.k==='fuse'?'evo':x.k==='item'||x.k==='itemup'?'item':x.k==='move'?'new':'';
  h+=`<div class="card pick ${rar}" style="animation-delay:${i*70}ms${x.t?`;--tc:${TY[x.t][2]}`:''}" onclick="SVUI.card(${i})"><div class="ico">${x.ico}</div><b>${x.n}</b>${x.t?`<div>${chips([x.t])}</div>`:''}<small>${x.d}</small><em>${{move:'NUEVO MOVIMIENTO',moveup:'MEJORA',item:'OBJETO NUEVO',itemup:'MEJORA DE OBJETO',evo:'¡EVOLUCIÓN!',fuse:'¡FUSIÓN!',heal:'RECUPERAR',coins:'MONEDAS'}[x.k]}</em></div>`});
 h+=`</div><div class="row"><button class="btn ${G.rr>0?'':'dis'}" onclick="SVUI.reroll()">:escape_rope: Relanzar (${G.rr})</button><button class="btn ghost" onclick="SVUI.skip()">Saltar (+10% vida, +15:n_coin_p:)</button></div></div>`;ov(h,'dim')}
function card(i){const c=G.cards&&G.cards[i];if(!c)return;SVG.pickCard(c);ov('');beep(520,.08,.05,'triangle',200);FX.ring(G.P.x,G.P.y,6,44,tc(c.t||'normal'),.4,3);if(c.k==='evo'){FX.flash('#ffe9a0',.6);FX.star(G.P.x,G.P.y-6,'#ffd34a',24)}}
function reroll(){SVG.reroll();showCards()}
function skip(){SVG.skipCard();ov('')}
function showWon(){ov(`<div class="panel"><div class="logo s">¡VICTORIA!</div><p class="sub">¡Derrotaste al jefe final! · Dificultad ${G.ech} · Nv. ${G.P.lv} · :pokeball: ${G.kills}</p>${G.unlocked?`<p class="sub">:key: ¡Dificultad ${G.unlocked} desbloqueada!</p>`:''}<button class="btn big" onclick="SVUI.cont()">∞ Seguir en modo infinito</button><button class="btn" onclick="SVUI.finish()">Terminar y cobrar</button></div>`,'dim');FX.flash('#ffe9a0',.5)}
function cont(){SVG.continueRun();ov('')}
function finish(){SVG.finishRun(true);showOver()}
function showOver(){$('pbtn').style.display='none';syncMusic();const s=S(),win=G.win;
 ov(`<div class="panel"><div class="logo s">${win?'¡VICTORIA!':'Derrota'}</div><div class="stat big">Dificultad ${G.ech} · Tiempo ${fmtT(G.t)} · Nv. ${G.P.lv} · :pokeball: ${G.kills}</div>
 <p class="sub">Compañero: ${SP[G.P.dex][0]} · ${G.st.n} · ${SV.WEATHER[G.weather][0]}</p><div class="coins">+ :n_coin_p: <span id="earnN">0</span> <small>(${Math.floor(G.coins)} recogidas + ${G.bonus} bonus${G.earnMult>1?' × '+G.earnMult.toFixed(2)+' dificultad':''})</small></div>
 <div class="mv">${G.P.moves.map(m=>{const d=SV.MOVES[m.id];return`<div>${TY[d.t][1]} <b>${d.n}</b> Nv.${m.lv>=SV.MAXLV?'MAX':m.lv}</div>`}).join('')}</div>
 <button class="btn big" onclick="SVUI.again()">↻ Jugar otra vez</button><button class="btn" onclick="SVUI.pickPartner()">Cambiar compañero</button><button class="btn ghost" onclick="SVUI.title()">Menú</button></div>`,'dim');countUp('earnN',G.earn,900)}
function again(){start()}

/* ---------- bucle ---------- */
const menuMons=[4,25,7,1,133,63,92,66,143,147];
/* calidad adaptativa: si los fotogramas tardan, se recortan partículas, brillos y resolución; si sobra, se recupera */
function adapt(raw){if(mode!=='run'||paused||!G||G.over||raw>.5)return;ui.qE+=(raw*1000-ui.qE)*.08;
 if(ui.qE>25){ui.qHi+=raw;ui.qLo=0;if(ui.qHi>1.8&&ui.q<2){ui.q++;ui.qHi=0;ui.qE=18;FX.cap=[1100,480,220][ui.q];resize()}}
 else if(ui.qE<15){ui.qLo+=raw;ui.qHi=0;if(ui.qLo>8&&ui.q>0){ui.q--;ui.qLo=0;FX.cap=[1100,480,220][ui.q];resize()}}else{ui.qHi=0;ui.qLo=0}}
function loop(ts){requestAnimationFrame(loop);const raw=(ts-last)/1000||0;let dt=Math.min(.05,raw);last=ts;adapt(raw);
 if(mode==='run'&&G){
  if(G.mode==='cards'&&!$('ov').firstChild)showCards();
  else if(G.mode==='cards'&&!G.cards)ov('');
  if(G.mode==='won'&&!$('ov').firstChild)showWon();
  if(!paused&&G.mode!=='cards'&&G.mode!=='won'&&!G.over){
   let inp=kinput();if(joy.on&&(joy.dx||joy.dy))inp={x:joy.dx,y:joy.dy};
   const gdt=dt*(ui.slowT>0?.4:1);let n=Math.max(1,Math.ceil(gdt/(1/45)));for(let i=0;i<n;i++)SVG.step(gdt/n,inp)}
  if(G.over&&G.practice){$('pbtn').style.display='none';bestiary()}
  else if(G.over&&!$('ov').querySelector('.logo.s')){ov('');showOver()}
  if(G){playSounds(G);if(Math.floor(ui.T)%4===0)syncMusic();render(G,paused?0:dt)}}
 else if(G){render(G,0)}
 else menuBg(dt)}
function menuBg(dt){hx.setTransform(1,0,0,1,0,0);hx.clearRect(0,0,hv.width,hv.height);ui.T+=dt;const T=ui.T;cx.setTransform(DPR,0,0,DPR,0,0);const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#16364a');g.addColorStop(.6,'#10252f');g.addColorStop(1,'#0a141c');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 for(let i=0;i<50;i++){const x=(i*173+T*(4+i%5))%(W+20),y=(i*97)%H*.7;cx.fillStyle='rgba(255,255,255,'+(.15+.15*Math.sin(T*2+i))+')';cx.fillRect(x,y,2,2)}
 cx.fillStyle='rgba(20,60,50,.5)';cx.beginPath();cx.moveTo(0,H);for(let x=0;x<=W;x+=20)cx.lineTo(x,H*.86+Math.sin(x*.01+T*.3)*10);cx.lineTo(W,H);cx.fill();
 const sc=Math.max(2,Math.min(W,H)/180);cx.setTransform(DPR*sc,0,0,DPR*sc,0,0);FX.dev=DPR*sc;
 for(let i=0;i<menuMons.length;i++){const d=menuMons[i],sp=i%2?1:-1,x=((T*(26+i*4)*(i%2?1:-1)+i*190)%((W/sc)+120)+((W/sc)+120))%((W/sc)+120)-60,y=H/sc*(.78+.1*((i*37)%7)/7);FX.drawSprite(cx,d,x,y,i%2?0:Math.PI,{k:'W',t:T+i,size:1,alpha:.9})}
 cx.setTransform(DPR,0,0,DPR,0,0);FX.update(dt);FX.drawParticles(cx)}


/* ---- tooltip de habilidades y objetos al pasar el mouse ---- */
const mtip=document.createElement('div');mtip.id='mtip';document.body.appendChild(mtip);ui.mx=-1;ui.my=-1;let tipKey='';
window.addEventListener('pointermove',e=>{ui.mx=e.clientX;ui.my=e.clientY});
document.addEventListener('pointerleave',()=>{ui.mx=-1});
function moveTip(G){let h=null;if(ui.mx>=0&&ui.hot)for(const r of ui.hot)if(ui.mx>=r.x&&ui.mx<=r.x+r.w&&ui.my>=r.y&&ui.my<=r.y+r.h){h=r;break}
 if(!h||paused){mtip.style.display='none';tipKey='';return}
 let html='';
 if(h.k==='m'){const pm=G.P.moves.find(m=>m.id===h.id);if(!pm){mtip.style.display='none';return}const d=SV.MOVES[h.id],s=SV.moveStat(d,pm.lv),cd=(s.cd*(1-G.M.cd)).toFixed(1),dm=Math.round(s.dmg*G.M.dmg),lv=pm.lv>=SV.MAXLV?'MAX':'Nv.'+pm.lv;
  const rem=pm.cd>.05&&d.k!=='orbit'?' · listo en <b>'+pm.cd.toFixed(1)+'s</b>':(d.k==='orbit'?'':' · <b style="color:#7bf29a">listo</b>');
  html='<div class="tn">'+(d.evo?':o_evo: ':'')+TY[d.t][1]+' '+d.n+' <span>'+lv+'</span></div><div class="ts">Tipo '+TY[d.t][0]+'</div><div class="tx">'+(d.d||'')+'</div><div class="tr">Daño <b>'+dm+'</b> · Enfriamiento <b>'+cd+'s</b>'+(s.nn>1?' · x<b>'+s.nn+'</b>':'')+rem+'</div>'+(pm.lv<SV.MAXLV&&!d.evo?'<div class="tu">Siguiente nivel: '+SV.upText(d,pm.lv+1)+'</div>':'')+(pm.bond?'<div class="tu">Vinculada con Campana Cura</div>':'')}
 else{const it=SV.ITEMS[h.id];if(!it){mtip.style.display='none';return}html='<div class="tn">'+it.ico+' '+it.n+' <span>x'+(G.P.items[h.id]||1)+'</span></div><div class="tx">'+it.d+'</div>'+(it.type?(G.mast[it.type]?'<div class="tu" style="color:#ffd86a">✦ Dominio activo: tus golpes de este tipo dejan aura y desatan reacciones.</div>':'<div class="tu">Para dominar este tipo: un movimiento suyo al máximo.</div>'):'')}
 if(html!==tipKey){mtip.innerHTML=window.SVI?SVI.html(html):html;tipKey=html}
 mtip.style.display='block';const w=mtip.offsetWidth,hh=mtip.offsetHeight;mtip.style.left=Math.min(innerWidth-w-8,Math.max(8,ui.mx+14))+'px';mtip.style.top=Math.min(innerHeight-hh-8,ui.my+18)+'px'}
function resize(){HD=Math.min(3,window.devicePixelRatio||1);hv.width=innerWidth*HD;hv.height=innerHeight*HD;hv.style.width=innerWidth+'px';hv.style.height=innerHeight+'px';DPR=Math.min(3,window.devicePixelRatio||1)*[1,.9,.78][ui.q||0];ui.vig=null;W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';Z=Math.max(1.5,Math.min(3,Math.min(W,H)/300));if(G)SVG.setView(W/Z,H/Z)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&inRun())togglePause()});
window.addEventListener('resize',resize);document.addEventListener('fullscreenchange',()=>setTimeout(resize,150));

window.SVUIX={ov,thumb,chips,beep,noise,cry,S,toast2,back:()=>title(),refresh:()=>{}};
window.SVUI={bestiary,fight,title,help,shop,buyMeta,pickPartner,selPartner,buy,pickStage,selStage,selEch,start,snd,snd2,pause:togglePause,quit,card,reroll,skip,cont,finish,again,
 full(){const d=document.documentElement;if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{(d.requestFullscreen||d.webkitRequestFullscreen||(()=>{toast2('Pantalla completa no disponible aquí')})).call(d);try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}}};
resize();SVG.load();title();if(window.SVGL&&!/[?&]gl=0/.test(location.search))SVGL.init(cv);requestAnimationFrame(loop);
window.SVTEST={sel,get mode(){return mode},get G(){return G},render,ui,startRun:(p,s)=>{sel.partner=p;sel.stage=s;start()}};
})();
