/* Frente de Batalla TCG — motor de efectos visuales y sonido (partículas, vuelos de carta, impactos, banners).
   Todo se dibuja en una capa fija (#fx) con la Web Animations API; no toca el estado del juego. */
(function(){
const A={muted:false,speed:(/[?&]fast=(\d+)/.exec(location.search)||[0,1])[1]*1||1,colors:{},icons:{}};
A.reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const D=ms=>Math.max(1,ms/A.speed*(A.reduced?.5:1));
A.dur=D;
A.wait=ms=>new Promise(r=>setTimeout(r,D(ms)));
const rnd=(a,b)=>a+Math.random()*(b-a);
/* ---------- sonido sintetizado ---------- */
let AC=null;
function ctx(){if(A.muted)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function tone(f,d,v,type,slide,delay){const c=ctx();if(!c)return;try{const t0=c.currentTime+(delay||0)/A.speed,o=c.createOscillator(),g=c.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t0);if(slide)o.frequency.linearRampToValueAtTime(Math.max(30,f+slide),t0+d);g.gain.setValueAtTime(v||.04,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+d+.02)}catch(e){}}
function noise(d,v,fc,delay){const c=ctx();if(!c)return;try{const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=fc||1800;const g=c.createGain();g.gain.value=v||.06;s.connect(f);f.connect(g);g.connect(c.destination);s.start(c.currentTime+(delay||0)/A.speed)}catch(e){}}
const TF={R:200,W:330,G:262,L:500,P:392,F:150,D:180,M:440,N:300,C:350};
A.snd={
 click:()=>tone(520,.05,.03,'triangle'),
 draw:()=>{noise(.09,.03,3500);tone(700,.06,.015,'triangle',200)},
 place:()=>{noise(.12,.05,900);tone(140,.12,.05,'sine',-60)},
 energy:t=>{const f=TF[t]||350;tone(f*2,.12,.035,'sine',f*.8);tone(f*3,.1,.02,'triangle',0,60)},
 unenergy:()=>tone(500,.2,.03,'sine',-350),
 charge:t=>{const f=TF[t]||300;tone(f,.35,.03,'sawtooth',f*1.4)},
 hit:d=>{noise(.16,Math.min(.14,.05+d/900),d>=100?900:2200);tone(160,.16,.06,'sawtooth',-90);if(d>=100)tone(70,.3,.08,'sine',-30)},
 weak:()=>{tone(900,.12,.05,'square',300);tone(1200,.14,.04,'square',300,90)},
 heal:()=>{tone(660,.14,.035,'triangle',200);tone(880,.18,.03,'triangle',200,110);tone(1100,.2,.025,'sine',0,220)},
 status:k=>{if(k==='poisoned')tone(220,.3,.04,'sawtooth',-120);else if(k==='burned'){noise(.25,.05,3000);tone(300,.2,.03,'sawtooth',200)}else if(k==='asleep'){tone(500,.4,.03,'sine',-250)}else if(k==='paralyzed'){tone(900,.05,.05,'square');tone(600,.05,.05,'square',0,70);tone(1000,.05,.05,'square',0,140)}else if(k==='confused'){tone(400,.3,.04,'triangle',200)}else tone(800,.2,.03,'sine',300)},
 evolve:()=>{[392,494,587,784,988].forEach((f,i)=>tone(f,.22,.045,'triangle',0,i*95))},
 ko:()=>{tone(260,.5,.07,'sawtooth',-220);noise(.35,.07,700)},
 pts:()=>{[784,988,1175].forEach((f,i)=>tone(f,.18,.05,'square',0,i*90))},
 turn:mine=>{tone(mine?660:330,.12,.04,'triangle',mine?200:-80);tone(mine?880:260,.16,.035,'triangle',0,110)},
 coin:()=>{tone(1400,.08,.04,'triangle',200);tone(1700,.12,.03,'triangle',0,90)},
 trainer:()=>{tone(523,.1,.04,'triangle');tone(659,.1,.04,'triangle',0,90);tone(784,.16,.04,'triangle',0,180)},
 swap:()=>{noise(.18,.04,1500);tone(300,.18,.03,'triangle',300)},
 ability:()=>{tone(600,.25,.035,'sine',400);tone(900,.25,.025,'triangle',0,120)},
 win:()=>{[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.2,.05,'square',0,i*120))},
 lose:()=>{[392,349,311,262].forEach((f,i)=>tone(f,.3,.05,'sawtooth',-20,i*200))},
 gold:()=>{tone(1200,.08,.04,'triangle');tone(1600,.12,.04,'triangle',0,70)},
 buy:()=>{tone(900,.06,.04,'square');tone(1300,.1,.04,'square',0,60)},
 heartLoss:()=>{tone(300,.4,.06,'sawtooth',-200);noise(.2,.05,600)},
 map:()=>tone(440,.08,.03,'triangle',120)
};
/* ---------- capa de efectos ---------- */
function layer(){let l=document.getElementById('fx');if(!l){l=document.createElement('div');l.id='fx';document.body.appendChild(l)}return l}
A.layer=layer;
const rc=el=>el&&el.getBoundingClientRect?el.getBoundingClientRect():null;A.rc=rc;
A.mid=r=>r?{x:r.left+r.width/2,y:r.top+r.height/2}:{x:innerWidth/2,y:innerHeight/2};
function el(css,html,parent){const d=document.createElement('div');d.style.cssText='position:fixed;pointer-events:none;'+css;if(html!=null)d.innerHTML=html;(parent||layer()).appendChild(d);return d}
A.el=el;
function run(node,kf,opt){return new Promise(res=>{try{const a=node.animate(kf,Object.assign({fill:'forwards'},opt,{duration:D(opt.duration||500),delay:opt.delay?D(opt.delay):0}));a.onfinish=()=>res(node);a.oncancel=()=>res(node)}catch(e){res(node)}})}
A.run=run;
const rm=n=>{try{n.remove()}catch(e){}};
/* partículas: chispas radiales */
A.burst=function(pt,o){o=o||{};const n=o.n||12,col=o.color||'#fff',sp=o.spread||60,dur=o.dur||600,sz=o.size||8,shape=o.shape||'circle',ch=o.char;
 const ps=[];for(let i=0;i<n;i++){const ang=o.dir!=null?o.dir+rnd(-(o.cone||.6),o.cone||.6):rnd(0,Math.PI*2),dist=rnd(sp*.4,sp),s=rnd(sz*.6,sz*1.4);
  const d=el(`left:${pt.x}px;top:${pt.y}px;width:${s}px;height:${s}px;margin:${-s/2}px;${ch?`font-size:${s*1.6}px;line-height:${s}px;text-align:center;`:`border-radius:${shape==='circle'?'50%':shape==='star'?'2px':'0'};background:${col};box-shadow:0 0 ${s}px ${col};`}`,ch||'');
  ps.push(run(d,[{transform:'translate(0,0) scale(1) rotate(0)',opacity:1},{transform:`translate(${Math.cos(ang)*dist}px,${Math.sin(ang)*dist+(o.grav||0)}px) scale(.1) rotate(${rnd(-240,240)}deg)`,opacity:0}],{duration:dur*rnd(.7,1.2),easing:'cubic-bezier(.1,.7,.3,1)',delay:o.stagger?i*o.stagger:0}).then(rm))}
 return Promise.all(ps)};
A.ring=function(pt,color,size,dur){const s=size||90;const d=el(`left:${pt.x}px;top:${pt.y}px;width:${s}px;height:${s}px;margin:${-s/2}px;border-radius:50%;border:4px solid ${color||'#fff'};box-shadow:0 0 18px ${color||'#fff'},inset 0 0 14px ${color||'#fff'}`);return run(d,[{transform:'scale(.2)',opacity:1},{transform:'scale(2)',opacity:0}],{duration:dur||550,easing:'ease-out'}).then(rm)};
A.flash=function(color,alpha,dur){const d=el(`inset:0;background:${color||'#fff'};`);return run(d,[{opacity:alpha||.5},{opacity:0}],{duration:dur||300}).then(rm)};
A.glow=function(rect,color,dur){if(!rect)return Promise.resolve();const d=el(`left:${rect.left-8}px;top:${rect.top-8}px;width:${rect.width+16}px;height:${rect.height+16}px;border-radius:12px;box-shadow:0 0 28px 10px ${color},inset 0 0 22px ${color};`);return run(d,[{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1.04)',offset:.4},{opacity:0,transform:'scale(1.12)'}],{duration:dur||700}).then(rm)};
/* tiembla un elemento o el tablero */
A.shake=function(node,mag,dur){if(!node||A.reduced)return Promise.resolve();const m=mag||6,k=[];for(let i=0;i<8;i++)k.push({transform:`translate(${i%2?m:-m}px,${(i%3-1)*m*.4}px) rotate(${i%2?m/4:-m/4}deg)`});k.push({transform:'none'});return run(node,k,{duration:dur||360,easing:'linear',fill:'none'})};
/* texto flotante (daño, etiquetas) */
A.text=function(pt,txt,o){o=o||{};const d=el(`left:${pt.x}px;top:${pt.y}px;transform:translate(-50%,-50%);font-weight:900;font-size:${o.size||26}px;color:${o.color||'#fff'};text-shadow:0 0 4px #000,0 0 9px #000,2px 2px 0 ${o.stroke||'#c00'};white-space:nowrap;z-index:5;letter-spacing:1px`,txt);
 return run(d,[{transform:'translate(-50%,-30%) scale(.3)',opacity:0},{transform:'translate(-50%,-70%) scale(1.35)',opacity:1,offset:.18},{transform:'translate(-50%,-90%) scale(1)',opacity:1,offset:.6},{transform:`translate(-50%,${-(o.rise||160)}%) scale(.9)`,opacity:0}],{duration:o.dur||1100,easing:'ease-out'}).then(rm)};
/* vuelo de un objeto de A a B con arco */
A.fly=function(o){const f=A.mid(o.from),t=A.mid(o.to);const w=o.w||30,h=o.h||o.w||30;
 const d=el(`left:${f.x}px;top:${f.y}px;width:${w}px;height:${h}px;margin:${-w/2}px 0 0 ${-h/2}px;${o.css||''}`,o.html||'',null);
 const mx=(f.x+t.x)/2+(o.bendX||0),my=(f.y+t.y)/2-(o.arc==null?60:o.arc);
 const kf=[{transform:'translate(0,0) scale(.6) rotate(0)',opacity:o.fadeIn?0:1},{transform:`translate(${mx-f.x}px,${my-f.y}px) scale(1.15) rotate(${(o.rot||0)/2}deg)`,opacity:1,offset:.5},{transform:`translate(${t.x-f.x}px,${t.y-f.y}px) scale(${o.endScale||.9}) rotate(${o.rot||0}deg)`,opacity:o.fadeOut?0:1}];
 const p=run(d,kf,{duration:o.dur||500,easing:o.ease||'cubic-bezier(.4,.1,.3,1)',delay:o.delay||0});
 if(o.trail){const iv=setInterval(()=>{const r=d.getBoundingClientRect();if(r.width)A.burst({x:r.left+r.width/2,y:r.top+r.height/2},{n:2,color:o.trail,spread:18,dur:350,size:6})},D(50));p.then(()=>clearInterval(iv))}
 return p.then(n=>{rm(n)})};
/* banner de pantalla completa */
A.banner=function(text,sub,o){o=o||{};const d=el(`left:0;right:0;top:${o.top||'38%'};text-align:center;z-index:9;padding:10px 0;background:linear-gradient(90deg,transparent,${o.bg||'rgba(0,0,0,.75)'} 18%,${o.bg||'rgba(0,0,0,.75)'} 82%,transparent)`,
 `<div style="font-size:${o.size||34}px;font-weight:900;letter-spacing:4px;color:${o.color||'#ffe27a'};text-shadow:0 0 12px ${o.glow||'#ffb21a'},2px 2px 0 #000">${text}</div>${sub?`<div style="font-size:13px;font-weight:800;letter-spacing:2px;color:#cfe6df;margin-top:2px">${sub}</div>`:''}`);
 return run(d,[{transform:'translateX(-60%)',opacity:0},{transform:'translateX(0)',opacity:1,offset:.22},{transform:'translateX(0)',opacity:1,offset:.78},{transform:'translateX(60%)',opacity:0}],{duration:o.dur||1100,easing:'ease-out'}).then(rm)};
/* confeti de victoria */
A.confetti=function(){const cols=['#ffd34a','#ff6b6b','#4bd1a0','#5aa9ff','#c58bff'];const ps=[];for(let i=0;i<70;i++){const x=rnd(0,innerWidth),s=rnd(6,11);const d=el(`left:${x}px;top:-20px;width:${s}px;height:${s*1.6}px;background:${cols[i%5]};z-index:80`);ps.push(run(d,[{transform:'translateY(0) rotate(0)',opacity:1},{transform:`translate(${rnd(-90,90)}px,${innerHeight+40}px) rotate(${rnd(300,900)}deg)`,opacity:.9}],{duration:rnd(1800,3200),delay:rnd(0,900),easing:'ease-in'}).then(rm))}return Promise.all(ps)};
/* cuenta numérica animada */
A.count=function(node,from,to,dur,fmt){if(!node)return;const t0=performance.now(),d=D(dur||600);const st=()=>{const k=Math.min(1,(performance.now()-t0)/d);node.textContent=(fmt?fmt(Math.round(from+(to-from)*k)):Math.round(from+(to-from)*k));if(k<1)requestAnimationFrame(st)};st()};
/* sacudida sutil del contenedor principal en golpes fuertes */
A.quake=function(mag){const b=document.getElementById('app');return A.shake(b,mag||8,420)};
/* efectos por tipo de energía: emoji y color de la ráfaga */
A.typeFx=t=>({R:{ch:'🔥',col:'#ff7a2a'},W:{ch:'💧',col:'#4aa8ff'},G:{ch:'🍃',col:'#5bd16a'},L:{ch:'⚡',col:'#ffe14a'},P:{ch:'🔮',col:'#c070ff'},F:{ch:'👊',col:'#d08a4a'},D:{ch:'🌙',col:'#7a5aa8'},M:{ch:'✦',col:'#b8c4d0'},N:{ch:'🐉',col:'#d4a017'},C:{ch:'⭐',col:'#f0f0f0'}}[t]||{ch:'⭐',col:'#fff'});
window.TCGANIM=A;
})();
