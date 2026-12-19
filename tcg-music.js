/* Frente TCG · música 8-bit lo-fi jazz, sintetizada con Web Audio (sin archivos de audio).
   Voces: lead square (25%/50% duty), acordes square cortos tipo "charleston", bajo triangular caminante, batería de ruido suave,
   eco de cinta, filtro paso bajo cálido y crepitar de vinilo. Todo determinista por pista (RNG con semilla), así el bucle es estable.
   API: TCGMUSIC.set('menu'|'map'|'battle'|'boss'|'shop'|'rest'|'event'), .jingle('win'|'lose'), .toggle(), .setVolume(v), .enabled() */
(function(){
'use strict';
const KEY='fbTcgMusic';
const mf=m=>440*Math.pow(2,(m-69)/12);
function rngOf(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}let a=h>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* acordes: intervalos sobre la fundamental (semitonos) */
const Q={maj9:[0,4,7,11,14],min9:[0,3,7,10,14],dom13:[0,4,7,10,14,21],dom7:[0,4,7,10],dom7b9:[0,4,7,10,13],m7b5:[0,3,6,10],maj7:[0,4,7,11],min7:[0,3,7,10],maj6:[0,4,7,9,14]};
/* escalas para la melodía (semitonos desde la tónica del tema) */
const SC={major:[0,2,4,7,9],minor:[0,3,5,7,10],dorian:[0,2,3,5,7,9,10],blues:[0,3,5,6,7,10]};
const TRACKS={
 menu:{root:0,bpm:76,swing:.3,scale:'major',prog:[[0,'maj9'],[9,'min9'],[2,'min9'],[7,'dom13'],[4,'min9'],[9,'dom7'],[2,'min9'],[7,'dom13']],drums:'soft',dens:.55,lead:'sq50',pad:0,vinyl:1},
 map:{root:5,bpm:88,swing:.28,scale:'major',prog:[[5,'maj9'],[2,'min9'],[7,'min9'],[0,'dom13'],[5,'maj9'],[10,'maj9'],[7,'min9'],[0,'dom13']],drums:'walk',dens:.6,lead:'sq25',pad:0,vinyl:1},
 battle:{root:9,bpm:106,swing:.2,scale:'minor',prog:[[9,'min9'],[2,'min9'],[4,'dom7b9'],[9,'min9'],[5,'maj7'],[11,'m7b5'],[4,'dom7b9'],[9,'min9']],drums:'drive',dens:.8,lead:'sq25',pad:0,vinyl:0,arp:1},
 boss:{root:2,bpm:118,swing:.14,scale:'blues',prog:[[2,'min9'],[10,'maj7'],[7,'min9'],[9,'dom7b9'],[2,'min9'],[3,'maj7'],[9,'dom7b9'],[9,'dom7b9']],drums:'boss',dens:.9,lead:'sq25',pad:0,vinyl:0,arp:1,octave:1},
 shop:{root:7,bpm:98,swing:.33,scale:'major',prog:[[7,'maj9'],[4,'dom7'],[9,'min9'],[2,'dom13'],[7,'maj9'],[11,'min7'],[0,'maj9'],[2,'dom13']],drums:'walk',dens:.7,lead:'sq50',pad:0,vinyl:1},
 rest:{root:5,bpm:62,swing:.3,scale:'major',prog:[[5,'maj9'],[4,'min7'],[2,'min9'],[0,'maj9'],[5,'maj9'],[4,'min7'],[2,'min9'],[7,'dom13']],drums:'none',dens:.32,lead:'sq50',pad:1,vinyl:1},
 event:{root:4,bpm:84,swing:.27,scale:'dorian',prog:[[4,'min9'],[9,'dom13'],[4,'min9'],[2,'maj9'],[4,'min9'],[9,'dom13'],[11,'m7b5'],[4,'dom7b9']],drums:'soft',dens:.5,lead:'sq25',pad:1,vinyl:1}};
const JINGLES={
 win:{bpm:132,notes:[[72,.5],[76,.5],[79,.5],[84,1],[79,.5],[84,2.5]],chords:[[[60,64,67,71],3],[[62,65,69,72],1.5],[[60,64,67,69,74],2]]},
 lose:{bpm:78,notes:[[67,1],[63,1],[60,1],[55,2.5]],chords:[[[48,51,55,58],3],[[43,46,50,53],2.5]]}};

let jingleUntil=0,ctx=null,master=null,musicBus=null,echoIn=null,cur=null,timer=null,state=null,on=true,vol=.5,started=false,jingleTimer=null,pending=null;
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');if(s.on===false)on=false;if(typeof s.vol==='number')vol=Math.max(0,Math.min(1,s.vol))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({on,vol}))}catch(e){}};
const disabled=()=>{try{return /[?&]nomusic|[?&]fast=/.test(location.search)}catch(e){return false}};

/* ---------- gráfico de audio ---------- */
function noiseBuf(c,sec,sparse){const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
 if(sparse){for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*.1;for(let k=0;k<sec*6;k++){const p=Math.random()*n|0;d[p]=(Math.random()<.5?1:-1)*(.4+Math.random()*.6)}}
 else for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b}
function buildGraph(c,dest,withVinyl){
 const g={};g.mix=c.createGain();g.mix.gain.value=1;
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4800;lp.Q.value=.5;
 const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=70;
 g.mix.connect(hp);hp.connect(lp);lp.connect(dest);
 /* eco de cinta */
 const dl=c.createDelay(1);dl.delayTime.value=.27;const fb=c.createGain();fb.gain.value=.28;const dlp=c.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=1800;const wet=c.createGain();wet.gain.value=.45;
 g.echo=c.createGain();g.echo.gain.value=1;g.echo.connect(dl);dl.connect(dlp);dlp.connect(fb);fb.connect(dl);dlp.connect(wet);wet.connect(g.mix);
 /* oscilación lenta de la cinta */
 try{const lfo=c.createOscillator();lfo.frequency.value=.35;const lg=c.createGain();lg.gain.value=.004;lfo.connect(lg);lg.connect(dl.delayTime);lfo.start()}catch(e){}
 g.noise=noiseBuf(c,1,false);
 if(withVinyl){const v=c.createBufferSource();v.buffer=noiseBuf(c,3,true);v.loop=true;const vf=c.createBiquadFilter();vf.type='bandpass';vf.frequency.value=3200;vf.Q.value=.4;const vg=c.createGain();vg.gain.value=.022;v.connect(vf);vf.connect(vg);vg.connect(g.mix);v.start();g.vinyl=v}
 return g}
const pw25=c=>{if(c._pw25)return c._pw25;const n=32,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++)im[k]=2/(k*Math.PI)*Math.sin(k*Math.PI*.25);return c._pw25=c.createPeriodicWave(re,im)};
function tone(c,g,t,m,dur,o){o=o||{};const osc=c.createOscillator();const type=o.type||'square';
 if(type==='pw25')osc.setPeriodicWave(pw25(c));else osc.type=type;osc.frequency.value=mf(m);if(o.det)osc.detune.value=o.det;
 const e=c.createGain(),v=o.v==null?.1:o.v,a=o.a==null?.006:o.a,rel=o.rel==null?.08:o.rel;
 e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+a);
 e.gain.setTargetAtTime(v*(o.sus==null?.55:o.sus),t+a,Math.max(.02,dur*.35));
 e.gain.setTargetAtTime(0,t+dur,rel*.5);
 osc.connect(e);e.connect(o.out||g.mix);if(o.echo){const s=c.createGain();s.gain.value=o.echo;e.connect(s);s.connect(g.echo)}
 if(o.vib){const l=c.createOscillator();l.frequency.value=5.2;const lg=c.createGain();lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(o.vib,t+Math.min(dur*.7,.35));l.connect(lg);lg.connect(osc.detune);l.start(t);l.stop(t+dur+.3)}
 osc.start(t);osc.stop(t+dur+rel*4+.05)}
function drum(c,g,t,kind,vel){vel=vel==null?1:vel;
 if(kind==='k'){const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(135,t);o.frequency.exponentialRampToValueAtTime(42,t+.11);const e=c.createGain();e.gain.setValueAtTime(.34*vel,t);e.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(e);e.connect(g.mix);o.start(t);o.stop(t+.22)}
 else{const s=c.createBufferSource();s.buffer=g.noise;s.playbackRate.value=.95+Math.random()*.1;const f=c.createBiquadFilter();const e=c.createGain();
  if(kind==='s'){f.type='bandpass';f.frequency.value=1900;f.Q.value=.7;e.gain.setValueAtTime(.2*vel,t);e.gain.exponentialRampToValueAtTime(.001,t+.16);
   const o=c.createOscillator();o.type='triangle';o.frequency.setValueAtTime(210,t);o.frequency.exponentialRampToValueAtTime(130,t+.07);const oe=c.createGain();oe.gain.setValueAtTime(.12*vel,t);oe.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(oe);oe.connect(g.mix);o.start(t);o.stop(t+.1)}
  else{f.type='highpass';f.frequency.value=kind==='o'?6000:7500;e.gain.setValueAtTime((kind==='o'?.07:.05)*vel,t);e.gain.exponentialRampToValueAtTime(.001,t+(kind==='o'?.14:.035))}
  s.connect(f);f.connect(e);e.connect(g.mix);s.start(t);s.stop(t+.25)}}

/* ---------- composición determinista de una pista ---------- */
function compose(name){const T=TRACKS[name],R=rngOf('fb-'+name);const spb=8;const bars=T.prog.length,steps=bars*spb;
 const out={T,bars,steps,mel:new Array(steps).fill(null),bass:new Array(steps).fill(null),comp:new Array(steps).fill(null),drum:new Array(steps).fill(null),arp:new Array(steps).fill(null)};
 const scale=SC[T.scale];const pcs=scale.map(x=>(x+T.root)%12);
 const chordMidi=(i)=>{const [r,q]=T.prog[i%bars];return Q[q].map(x=>48+((r+x)%12)+(x>=12?12:0)+(r+x>=12&&x<12?0:0))};
 const nearScale=(m)=>{let b=m,bd=99;for(let d=-2;d<=2;d++){const p=((m+d)%12+12)%12;if(pcs.includes(p)&&Math.abs(d)<bd){bd=Math.abs(d);b=m+d}}return b};
 /* bajo caminante */
 for(let b=0;b<bars;b++){const [r,q]=T.prog[b],nr=T.prog[(b+1)%bars][0];const root=36+((r)%12)+(r<5?12:0),fifth=root+7,third=root+(Q[q][1]);
  const next=36+(nr%12)+(nr<5?12:0);const approach=next+(R()<.5?-1:1);
  const bs=T.drums==='boss'||T.drums==='drive'?[root,root,fifth,approach]:[root,third,fifth,approach];
  for(let k=0;k<4;k++){if(T.drums==='none'&&k%2===1)continue;out.bass[b*8+k*2]={m:bs[k],d:T.drums==='none'?1.8:.9}}
  if(T.drums==='boss'||T.drums==='drive'){for(let k=0;k<4;k++)if(R()<.5)out.bass[b*8+k*2+1]={m:bs[k===3?0:k],d:.4}}}
 /* acordes charleston / pad */
 for(let b=0;b<bars;b++){const [r,q]=T.prog[b];const ch=Q[q];const v=[ch[1],ch[3],ch[4]||ch[2]].map(x=>60+((r+x)%12)-(((r+x)%12)>7?12:0));
  if(T.pad){out.comp[b*8]={ns:v,d:3.6,pad:1};if(R()<.5)out.comp[b*8+4]={ns:v.slice(0,2).map(x=>x+12),d:1.5,pad:1}}
  else{const pat=R()<.5?[0,3]:[0,5];if(R()<.4)pat.push(7);for(const p of pat)out.comp[b*8+p]={ns:v,d:p===0?.9:.45}}}
 /* arpegios para combate/jefe */
 if(T.arp){for(let b=0;b<bars;b++){const [r,q]=T.prog[b];const ch=Q[q].map(x=>72+((r+x)%12));for(let k=0;k<8;k++){if(k%2===0||R()<.35)out.arp[b*8+k]={m:ch[k%ch.length]-(k>3?12:0),d:.25}}}}
 /* melodía: motivo de 2 compases repetido con variaciones */
 const rhythms=T.dens<.45?[[0,0,0,0,1,0,0,0],[1,0,0,0,0,0,1,0],[0,0,1,0,0,0,0,0]]:[[1,0,1,1,0,1,0,0],[1,0,0,1,1,0,1,0],[1,1,0,1,0,0,1,0],[0,1,1,0,1,0,1,1],[1,0,1,0,1,1,0,1]];
 const motif=[];for(let k=0;k<2;k++){const rt=rhythms[R()*rhythms.length|0];const notes=[];let last=null;for(let s=0;s<8;s++){if(!rt[s]||R()>T.dens+.25)continue;
   const [r,q]=T.prog[k];const tones=Q[q].map(x=>(r+x)%12);let m;
   if(last==null){const cands=[];for(let o=67;o<=79;o++)if(tones.includes(o%12)||pcs.includes(o%12))cands.push(o);m=cands[R()*cands.length|0]}
   else{const step=[-4,-3,-2,-1,-1,1,1,2,3,5][R()*10|0];m=last+step;m=Math.max(65,Math.min(83,m));m=s%4===0?chordNear(m,tones):nearScale(m)}
   last=m;notes.push([s,m])}motif.push(notes)}
 function chordNear(m,tones){let b=m,bd=99;for(let d=-3;d<=3;d++){if(tones.includes(((m+d)%12+12)%12)&&Math.abs(d)<bd){bd=Math.abs(d);b=m+d}}return b}
 for(let b=0;b<bars;b++){const base=motif[b%2];const [r,q]=T.prog[b];const tones=Q[q].map(x=>(r+x)%12);
  const rest=(b%4===3&&T.dens<.7);if(rest&&R()<.6)continue;
  for(const [s,m] of base){let mm=m;if(b>=2){mm=chordNear(m+(b%4===2?2:b%4===3?-2:0),tones)}if(b===bars-1&&s>=6)mm=tones.includes(pcs[0])?m:nearScale(m);
   if(T.dens<.45&&R()<.3)continue;out.mel[b*8+s]={m:Math.max(60,Math.min(86,mm)),d:(T.dens<.45?1.6:.8)+(R()<.3?.7:0)}}}
 /* batería */
 for(let b=0;b<bars;b++){const o=b*8;const dr=T.drums;
  if(dr==='none'){if(b%2===0)out.drum[o+4]=[['h',.6]];continue}
  const ev=(s,k,v)=>{(out.drum[o+s]=out.drum[o+s]||[]).push([k,v])};
  if(dr==='soft'){ev(0,'k',.9);ev(4,'s',.45);if(R()<.5)ev(3,'k',.6);for(let s=0;s<8;s+=1)if(s%2===0||R()<.3)ev(s,'h',s%4===0?.7:.45)}
  else if(dr==='walk'){ev(0,'k',1);ev(4,'s',.55);if(R()<.55)ev(5,'k',.7);if(R()<.3)ev(2,'k',.5);for(let s=0;s<8;s++)if(s%2===0||s===7||R()<.4)ev(s,'h',s%4===0?.75:.5)}
  else if(dr==='drive'){ev(0,'k',1);ev(2,'k',.55);ev(4,'s',.8);ev(6,'k',R()<.5?.8:.5);if(R()<.4)ev(7,'k',.6);for(let s=0;s<8;s++)ev(s,s===7&&R()<.3?'o':'h',s%2===0?.7:.5);if(b%4===3){ev(6,'s',.5);ev(7,'s',.6)}}
  else if(dr==='boss'){ev(0,'k',1.1);ev(2,'k',.7);ev(4,'s',.95);ev(6,'k',.9);ev(5,'k',R()<.4?.8:0);for(let s=0;s<8;s++)ev(s,s%4===3?'o':'h',s%2===0?.8:.55);if(b%2===1){ev(6,'s',.6);ev(7,'s',.8)}}}
 return out}

/* ---------- reproducción ---------- */
function ensure(){if(disabled())return false;
 if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;try{ctx=new AC()}catch(e){return false}
  master=ctx.createGain();master.gain.value=on?vol*.8:0;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;master.connect(comp);comp.connect(ctx.destination)}
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true}
function scheduleStep(st,i,t){const T=st.song.T,sp=60/T.bpm/2,N=st.song.steps,k=i%N,g=st.g,c=ctx;
 const sw=(k%2===1?T.swing*sp*.66:0);const tt=t+sw;const hum=()=>Math.random()*.011;
 const b=st.song.bass[k];if(b)tone(c,g,tt+hum(),b.m,b.d*sp*2*.5,{type:'triangle',v:.34,a:.01,sus:.7,rel:.06});
 const cp=st.song.comp[k];if(cp)for(const m of cp.ns)tone(c,g,tt+hum(),m,cp.d*sp*(cp.pad?1:1),{type:cp.pad?'triangle':'pw25',v:cp.pad?.07:.045,a:cp.pad?.12:.004,sus:cp.pad?.7:.2,rel:cp.pad?.25:.05,echo:.35});
 const ar=st.song.arp[k];if(ar)tone(c,g,tt+hum(),ar.m,ar.d,{type:'pw25',v:.032,a:.003,sus:.3,rel:.04,echo:.5});
 const ml=st.song.mel[k];if(ml){const d=ml.d*sp;tone(c,g,tt+hum(),ml.m,d,{type:T.lead==='sq50'?'square':'pw25',v:T.lead==='sq50'?.065:.085,a:.008,sus:.6,rel:.09,vib:d>.4?14:0,echo:.55});
  if(T.octave)tone(c,g,tt+hum(),ml.m-12,d,{type:'square',v:.04,a:.008,sus:.5,rel:.08})}
 const dr=st.song.drum[k];if(dr)for(const [kind,v] of dr)if(v>0)drum(c,g,tt+hum(),kind,v*(.9+Math.random()*.2))}
function tick(){if(!st()||!ctx)return;const s=state;const sp=60/s.song.T.bpm/2;
 while(s.next<ctx.currentTime+.25){scheduleStep(s,s.i,s.next);s.i++;s.next+=sp}}
const st=()=>state;
function startTrack(name){if(!TRACKS[name])return;if(!ensure())return;stopCurrent(.7);
 const song=compose(name);const bus=ctx.createGain();bus.gain.value=0;bus.gain.linearRampToValueAtTime(1,ctx.currentTime+.9);bus.connect(master);
 const g=buildGraph(ctx,bus,!!song.T.vinyl);state={name,song,g,bus,i:0,next:ctx.currentTime+.12};cur=name;
 clearInterval(timer);timer=setInterval(tick,30);tick()}
function stopCurrent(fade){if(!state)return;const old=state;state=null;clearInterval(timer);
 try{old.bus.gain.cancelScheduledValues(ctx.currentTime);old.bus.gain.setValueAtTime(old.bus.gain.value,ctx.currentTime);old.bus.gain.linearRampToValueAtTime(0,ctx.currentTime+(fade||.5))}catch(e){}
 setTimeout(()=>{try{if(old.g.vinyl)old.g.vinyl.stop();old.bus.disconnect()}catch(e){}},((fade||.5)+1.2)*1000)}

const M={
 tracks:Object.keys(TRACKS),
 current:()=>cur,
 enabled:()=>on,
 volume:()=>vol,
 /* cambia de pista; si aún no hubo gesto del usuario, queda pendiente hasta el primer toque */
 set(name){if(!TRACKS[name])return;pending=name;if(disabled())return;if(!started)return;if(jingleUntil>Date.now()){cur=name;return}if(cur===name&&state)return;if(!on){cur=name;return}startTrack(name)},
 jingle(kind){const J=JINGLES[kind];if(!J||disabled()||!on||!started||!ensure())return;const back=cur;stopCurrent(.25);clearTimeout(jingleTimer);
  const c=ctx,bus=c.createGain();bus.gain.value=1;bus.connect(master);const g=buildGraph(c,bus,false);const t0=c.currentTime+.3,bt=60/J.bpm;
  let t=t0;for(const [m,d] of J.notes){tone(c,g,t,m,d*bt,{type:'pw25',v:.11,echo:.4,vib:d>1?12:0,rel:.12});tone(c,g,t,m-12,d*bt,{type:'square',v:.04});t+=d*bt}
  let u=t0;for(const [ns,d] of J.chords){for(const m of ns)tone(c,g,u,m,d*bt,{type:'triangle',v:.07,a:.02,rel:.2});u+=d*bt}
  const total=Math.max(t,u)-c.currentTime+1.8;jingleUntil=Date.now()+total*1000;jingleTimer=setTimeout(()=>{try{bus.disconnect()}catch(e){}jingleUntil=0;if(cur&&on&&!state)startTrack(cur)},total*1000)},
 toggle(){on=!on;save();if(master)master.gain.setTargetAtTime(on?vol*.8:0,ctx.currentTime,.08);
  if(on){if(started&&!state&&(cur||pending))startTrack(cur||pending)}else if(state){const old=state;stopCurrent(.3);cur=old.name}
  ui();return on},
 setVolume(v){vol=Math.max(0,Math.min(1,v));save();if(master&&on)master.gain.setTargetAtTime(vol*.8,ctx.currentTime,.05)},
 /* se llama desde el primer gesto del usuario (los navegadores bloquean el audio antes) */
 unlock(){if(started)return;started=true;if(!ensure())return;if(pending&&on)startTrack(pending)},
 /* render offline para pruebas: devuelve AudioBuffer con `sec` segundos de la pista */
 async render(name,sec){const OC=window.OfflineAudioContext;const c=new OC(2,Math.ceil(44100*sec),44100);const song=compose(name),bus=c.createGain();bus.connect(c.destination);
  const g=buildGraph(c,bus,!!song.T.vinyl),sp=60/song.T.bpm/2,s={song,g};const keep=ctx;ctx=c;let i=0,t=0;try{while(t<sec){scheduleStep(s,i,t);i++;t+=sp}}finally{ctx=keep}
  return c.startRendering()},
 compose};
function ui(){const b=document.getElementById('musicBtn');if(b){b.textContent=on?'🎵':'🔇';b.title=on?'Música activada (clic para silenciar)':'Música silenciada (clic para activar)';b.classList.toggle('off',!on)}}
function mountUI(){if(document.getElementById('musicBtn')||disabled())return;const b=document.createElement('button');b.id='musicBtn';b.type='button';b.setAttribute('aria-label','Música');b.onclick=e=>{e.stopPropagation();M.unlock();M.toggle()};document.body.appendChild(b);ui()}
const unlockOnce=()=>{M.unlock();window.removeEventListener('pointerdown',unlockOnce,true);window.removeEventListener('keydown',unlockOnce,true)};
window.addEventListener('pointerdown',unlockOnce,true);window.addEventListener('keydown',unlockOnce,true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountUI);else mountUI();
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(on)ctx.resume().catch(()=>{})});
window.TCGMUSIC=M;
})();
