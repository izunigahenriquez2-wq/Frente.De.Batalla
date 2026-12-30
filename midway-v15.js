// V15 · Modo travesía pirata: salas-arena con temporizador, Puerto, vidas y Giratina.
// Sustituye la exploración por pisos. 15 salas: 3 actos × (3 combates + jefe) + 2 sideshows + final.
window.ECOS_MIDWAY15=function(A){
 'use strict';
 const T=48,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),$=id=>document.getElementById(id),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const ROOMS=15,MW=56,MH=40;
 // kind de cada sala (1..15)
 const KIND=['','combat','combat','combat','boss','sideshow','combat','combat','combat','boss','sideshow','combat','combat','combat','boss','final'];
 const actOf=r=>r<=5?1:r<=10?2:3;
 const BOSS_POOL={1:[0,1,2,3],2:[4,5,6,7],3:[8,9,10,11]};
 const old={nextFloor:A.nextFloor,step:A.step,damage:A.damage,render:A.render,hud:A.hud,packState:A.packState,packWorld:A.packWorld,applyState:A.applyState,
  bossFloor:A.bossFloor,stage:A.stage,cleanActor:A.cleanActor,inputFor:A.inputFor,makePlayer:A.makePlayer};
 const host=()=>A.NET.role!=='client';
 const M=()=>A.g&&A.g.mw15;

 // ---------- Vocabulario pirata e iconos Pokémon compartidos ----------
 const ZN=['','Bahía de Kanto','Mar de Tormentas','Abismo del Capitán'],ZT=['','BeachCave','StormySea1','BrineCave'];
 const ITM=()=>window.RPG_ITEMS||{};
 const ico=(k,cls)=>{const it=ITM()[k];return it?`<img class="${cls||'ico15'}" src="assets/items/${it.icon}.png" alt="${A.escape(it.name)}" title="${A.escape(it.name)}">`:'';};
 const starsH=(n,max=3)=>{let h='';for(let i=0;i<max;i++)h+=ico('falling_star',i<n?'ico15':'ico15 off');return `<span class="stars15" title="Estrellas: ${n} de ${max}">${h}</span>`;};
 const livesH=n=>n>0?Array.from({length:n},()=>ico('revive')).join(''):ico('revive','ico15 off');
 const imgCache={},img=k=>{const it=ITM()[k];if(!it)return null;if(!imgCache[k]){const i=new Image();i.src='assets/items/'+it.icon+'.png';imgCache[k]=i;}return imgCache[k];};
 {const st=document.createElement('style');st.textContent='.ico15{width:1.3em;height:1.3em;image-rendering:pixelated;vertical-align:-.3em;margin:0 1px}.ico15.off{filter:grayscale(1) brightness(.7);opacity:.45}.ico15.big{width:2em;height:2em}';document.head.appendChild(st);}
 const pad2=n=>String(n).padStart(2,'0'),fmt=s=>Math.floor(s/60)+':'+pad2(Math.floor(s%60));

 // ---------- Estado de la run ----------
 function newRun(g){return{room:1,kind:'combat',act:1,phase:'intro',t:3,tmax:0,safe:null,rt:0,rosh:false,spawnT:0,elites:0,bossSpawned:false,lastKills:g.kills||0,roomKills:0,ready:0};}
 A.makePlayer=function(pid,profile,index){const a=old.makePlayer.call(this,pid,profile,index);a.lives=2;a.respawn=0;return a;};

 // ---------- Escenario ----------
 function buildArena(g){
  const rng=A.seeded(g.seed+g.mw15.room*7757);
  g.mw=MW;g.mh=MH;g.map=Array(MW*MH).fill(0);g.fog=Array(MW*MH).fill(1);
  const x0=4,y0=4,w=48,h=32;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)g.map[y*MW+x]=1;
  const cx=28,cy=20;
  // pilares para romper líneas de visión
  const n=g.mw15.room===10?0:6+Math.floor(rng()*6);
  for(let i=0;i<n;i++){const px=x0+3+Math.floor(rng()*(w-8)),py=y0+3+Math.floor(rng()*(h-8));if(Math.hypot(px-cx,py-cy)<7)continue;const s=1+Math.floor(rng()*2);for(let yy=0;yy<=s;yy++)for(let xx=0;xx<=s;xx++)g.map[(py+yy)*MW+px+xx]=0;}
  g.rooms=[{x:x0,y:y0,w,h,cx,cy}];g.spawn={x:cx*T+24,y:cy*T+24};g.stairs={x:-9000,y:-9000};g.spawnPoints=[];
  g.chests=[];g.events=[];g.traps=[];g.water=[];g.gates=[];g.obstacles=[];g.bossDefeated=false;g.blueWave=0;g.stairsKnown=false;g.secret=null;g.v13=null;g.altar=null;g.floorMod=null;g.npc12=null;
 }
 const walkAt=(x,y)=>A.tileAt?A.tileAt(x,y):true;
 function tileOk(x,y){const g=A.g;const tx=Math.floor(x/T),ty=Math.floor(y/T);return tx>0&&ty>0&&tx<g.mw-1&&ty<g.mh-1&&g.map[ty*g.mw+tx]===1;}

 // ---------- Cambios de reglas globales ----------
 A.bossFloor=function(){const m=M();if(m)return m.kind==='boss'||m.kind==='final';return old.bossFloor();};
 A.stage=function(){const s=old.stage();const m=M();if(!m)return s;
  const B=window.RPG_BIOMES||[],b0=B[0]||{},b9=B[9]||{},b11=B[11]||{},ac=Math.max(1,Math.min(3,m.act||1));
  const pool=ac===1?(b0.pool||s.pool):ac===2?[...(b0.pool||[]),...(b9.pool||[])]:[...(b9.pool||[]),...(b11.pool||[])];
  const elite=ac===1?(b0.elite||s.elite):ac===2?[...(b0.elite||[]),...(b9.elite||[])]:[...(b9.elite||[]),...(b11.elite||[])];
  const sea={tile:m.kind==='final'?'MiracleSea':ZT[ac],zone:ZN[ac],name:ZN[ac],pool:pool.length?pool:s.pool,elite:elite.length?elite:s.elite,color:['','#9dd8df','#8fb3d6','#7d93b8'][ac],water:true};
  if(m.kind==='boss'||m.kind==='final'){const def=m.bossDef||ECOS_STAGES[m.bi==null?13:m.bi];return{...s,...def,...sea,leader:def.leader?(/^Capit/.test(def.leader)?def.leader:'Capitán '+def.leader):def.leader,color:def.color||sea.color,pool:s.pool};}
  return{...s,...sea};};
 function pickBoss(g,m){const act=m.act;if(m.kind==='final')return 13;const list=BOSS_POOL[act],r=A.seeded(g.seed+act*991)();return list[Math.floor(r*list.length)];}

 A.nextFloor=function(first=false){
  const g=A.g;if(!g)return;
  if(!g.mw15)g.mw15=newRun(g);
  const m=g.mw15;m.kind=KIND[m.room];m.act=actOf(m.room);m.phase='intro';m.t=3;m.safe=null;m.rt=0;m.rosh=false;m.spawnT=0;m.elites=0;m.bossSpawned=false;m.roomKills=0;m.lastKills=g.kills||0;m.ready={};m.deaths=0;m.fightT=0;
  m.tmax=m.kind==='combat'?70+m.act*8:0;m.bi=(m.kind==='boss'||m.kind==='final')?pickBoss(g,m):null;m.bossDef=m.bi==null?null:ECOS_STAGES[m.bi];
  g.floor=1+(m.room-1)*3;g.revision++;
  A.enemies=[];A.shots=[];A.effects=[];A.loot=[];A.hazards=[];A.tasks=[];
  buildArena(g);
  A.players.forEach((a,i)=>{a.x=g.spawn.x+(i%2)*60-30;a.y=g.spawn.y+Math.floor(i/2)*56-20;a.prevX=a.x;a.prevY=a.y;a.vx=0;a.vy=0;a.action=null;a.inv=2;a.input=0;a.oldInput=0;a.burst=0;
   if(a.down||a.respawn>0){a.down=false;a.respawn=0;a.hp=Math.round(a.max*.5);}
   if(!first){a.hp=Math.min(a.max,a.hp+Math.round(a.max*.25));a.q=0;a.e=0;a.rskill=0;}});
  A.camera.x=A.players[0].x;A.camera.y=A.players[0].y;
  g.flow=null;g.flowTime=0;
  const act=['',ZN[1],ZN[2],ZN[3]][m.act];
  A.toast(m.kind==='final'?'FINAL · La batalla del Capitán':m.kind==='boss'?act+' · Jefe del mar':m.kind==='sideshow'?'Escala · ¡Isla a la vista!':act+' · Sala '+m.room+' / '+ROOMS);
  // precarga de sprites
  g.assetLoading=true;const rev=g.revision,biome=window.RPG_BIOMES.filter(b=>b.from<=g.floor).at(-1)||{pool:[],elite:[]};
  const ids=[...new Set([...A.players.map(a=>a.id),...biome.pool,...(biome.elite||[]),m.bossDef?.id,487,100,1160].filter(Boolean))];
  Promise.all(ids.map(id=>A.loadActor(id).catch(()=>0))).then(()=>{if(A.g?.revision===rev)A.g.assetLoading=false;});
  if(A.NET.role==='host'){A.NET.world(A.packWorld());A.NET.state(A.packState());}
  if(A.v15.hooks.intro)A.v15.hooks.intro(m);
  A.hud();
 };

 // ---------- Spawns ----------
 function biome(){const s=A.stage();return{pool:s.pool,elite:s.elite};}
 function spawnPos(){const g=A.g,ps=A.active();for(let i=0;i<30;i++){const x=(6+Math.random()*44)*T,y=(6+Math.random()*28)*T;if(!tileOk(x,y))continue;if(ps.every(p=>dist(p,{x,y})>520))return{x,y};}
  for(let i=0;i<30;i++){const x=(6+Math.random()*44)*T,y=(6+Math.random()*28)*T;if(tileOk(x,y))return{x,y};}return{x:g.spawn.x,y:g.spawn.y};}
 function scale(e,k,dmg){e.hp*=k;e.max=e.hp;e.bar=e.hp;if(dmg)e.damage=(e.damage||17+A.g.floor*.16)*dmg;}
 function spawnOne(elite){const m=M(),b=biome(),pool=elite?(b.elite?.length?b.elite:b.pool):b.pool,id=pool[Math.floor(Math.random()*pool.length)],p=spawnPos();
  const e=A.enemy(id,p.x,p.y);scale(e,1+m.room*.05,1+m.room*.02);
  if(elite){scale(e,4.5,1.5);e.elite=true;e.r=22;e.scale=3;e.name='Contramaestre';}
  A.enemies.push(e);return e;}
 function spawnWave(dt){const m=M(),nP=Math.max(1,A.active().length),prog=1-m.t/m.tmax;m.spawnT-=dt;if(m.spawnT>0)return;m.spawnT=.8;
  const cap=Math.round((20+m.room*2.4+7*(nP-1))*(.7+.8*prog)),alive=A.enemies.filter(e=>e.hp>0).length;
  if(alive<cap){const n=Math.min(cap-alive,2+Math.floor(m.room/4));for(let i=0;i<n;i++)spawnOne(false);}
  const want=(prog>.3?1:0)+(prog>.65?1:0);while(m.elites<want&&m.room>=2){m.elites++;const k=1+Math.floor(m.room/6);for(let i=0;i<k;i++)spawnOne(true);A.toast('¡Contramaestres a bordo!');}}
 function spawnBossNow(){const m=M(),g=A.g;m.bossSpawned=true;m.form=1;m.bt=null;m.fx=[];m.encoreT=0;
  if(m.kind==='final'&&A.spawnBossEntity){const ib=A.spawnBossEntity(1160,g.spawn.x,g.spawn.y-380,'iron');ib.name='Capitán IronJaw';}else A.spawnBoss();const b=A.enemies.find(e=>e.boss);if(b){const k=m.kind==='final'?(m.form?7:9):3+m.act*1.6;b.hp*=k;b.max=b.hp;b.bar=b.hp;b.x=g.spawn.x;b.y=g.spawn.y-380;b.prevX=b.x;b.prevY=b.y;}}
 function spawnRoshan(){const g=A.g,ps=A.active(),c=ps[0]||{x:g.spawn.x,y:g.spawn.y};let p=spawnPos();
  const e=A.enemy(487,p.x,p.y);e.hp=e.max=e.bar=1e9;e.r=38;e.scale=4;e.name='Giratina Cósmico';e.roshan=true;e.baseSpeed=135;e.damage=60+M().room*4;A.enemies.push(e);M().gt=4;
  A.toast('¡GIRATINA CÓSMICO emerge del Mundo Distorsión! Corre al Puerto.');}
 function giratinaStep(dt){const m=M(),r=A.enemies.find(e=>e.roshan&&e.hp>0);if(!r)return;m.gt=(m.gt||5)-dt;if(m.gt<=0){m.gt=6;r.dashT=.85;A.fx('star',r.x,r.y,3,.5);}if(r.dashT>0){r.dashT-=dt;r.baseSpeed=360;r.flash=.1;}else r.baseSpeed=135;}

 // ---------- Final en dos formas (IronJaw · El Bis) ----------
 const oldHurt=A.hurt;
 A.hurt=function(e,d,owner,p){const m=M();
  if(m&&m.kind==='final'&&e&&e.boss&&m.form===1&&e.hp>0&&!e.invuln&&host()&&d>=e.hp-1){d=Math.max(0,e.hp-1);if(!m.encoreT)beginEncore(e);}
  return oldHurt.call(this,e,d,owner,p);};
 function banner(txt,t=4){const m=M();m.banner=txt;m.bannerT=t;}
 function beginEncore(e){const m=M();m.encoreT=5.5;m.form=1.5;e.hp=Math.max(1,e.hp);e.invuln=true;e.bossState='roar';e.stateTime=9;e.warning=null;e.sched=[];A.hazards=[];A.shots=A.shots.filter(b=>!b.hostile);
  for(const x of A.enemies)if(!x.boss&&x.hp>0){x.hp=0;x.dead=.4;}m.fx=[];banner('¿VICTORIA?',5);A.toast('¡IronJaw cae de rodillas… pero el mar aún no se ha calmado!');A.fx('smash',e.x,e.y,4,.7);}
 function encoreStep(dt){const m=M(),b=A.enemies.find(e=>e.boss&&(e.hp>0));if(!m||!(m.encoreT>0)||!b)return;m.encoreT-=dt;b.invuln=true;b.hp=Math.max(1,b.hp);
  if(m.encoreT<=0){m.encoreT=0;m.form=2;b.hp=b.max;b.bar=b.hp;b.invuln=false;b.phase=2;b.bossState='approach';b.stateTime=0;b.name='IronJaw · Furia Abisal';b.damage*=1.25;b.baseSpeed=(b.baseSpeed||140)*1.12;b.sched=[];m.bt=5;
   banner('¡FURIA ABISAL!',4);A.toast('¡FURIA ABISAL! IronJaw vuelve con más rabia.');A.fx('smash',b.x,b.y,5,.9);for(const a of A.players)if(!a.down&&!a.disconnected)a.hp=Math.min(a.max,a.hp+Math.round(a.max*.35));}}
 // ---------- Vidas ----------
 A.damage=function(a,d,...r){
  if(!M())return old.damage.call(this,a,d,...r);
  const wasDown=a.down,fin=A.finish;A.finish=()=>{};
  try{old.damage.call(this,a,d,...r);}finally{A.finish=fin;}
  if(!wasDown&&a.down&&host()){if(M())M().deaths=(M().deaths||0)+1;a.lives=Math.max(0,(a.lives||0)-1);if(a.lives>0){a.respawn=5.5;A.toast(a.name+' reaparece en 5 s · Vidas: '+a.lives);}else{a.respawn=0;A.toast(a.name+' no tiene más vidas hasta la próxima sala.');}}
 };
 function lifeStep(dt){const g=A.g;
  for(const a of A.players){if(a.disconnected)continue;if(a.down&&a.respawn>0){a.respawn-=dt;if(a.respawn<=0){a.respawn=0;a.down=false;a.revive=0;a.hp=Math.round(a.max*.6);a.inv=4;a.action=null;A.fx('star',a.x,a.y,3,.7);}}}
  const team=A.players.filter(a=>!a.disconnected);
  if(team.length&&team.every(a=>a.down&&!(a.respawn>0))&&!g.ended)A.finish(false);}

 // ---------- Flujo de sala ----------
 function inSafe(a,s){return dist(a,s)<s.r;}
 function pickSafe(){const g=A.g,ps=A.active(),c=ps.length?{x:ps.reduce((s,a)=>s+a.x,0)/ps.length,y:ps.reduce((s,a)=>s+a.y,0)/ps.length}:g.spawn;
  const cand=[[9,9],[47,9],[9,31],[47,31],[28,8],[28,32]].map(([x,y])=>({x:x*T+24,y:y*T+24,r:150})).filter(p=>tileOk(p.x,p.y));
  cand.sort((a,b)=>dist(b,c)-dist(a,c));return cand[0]||{x:g.spawn.x,y:g.spawn.y,r:150};}
 function startRun(){const m=M();m.phase='run';m.safe=pickSafe();m.rt=m.kind==='combat'?20:0;
  for(const e of A.enemies)if(!e.boss&&e.hp>0&&!e.roshan){e.hp=0;e.dead=.5;A.fx('smash',e.x,e.y,1,.4);}
  A.toast(m.kind==='combat'?'¡Tiempo! Corran al Puerto (muelle).':'¡Jefe vencido! Vayan al Puerto.');}
 function stars(m){if(m.kind==='sideshow')return m.ssStars||0;if(m.kind==='combat'){const k=.55+.06*m.room,th=[30,60,90].map(x=>Math.round(x*k));return th.filter(x=>m.roomKills>=x).length;}return 1+(m.deaths?0:1)+((m.fightT||999)<120?1:0);}
 function startBackstage(){const g=A.g,m=M();m.phase='backstage';m.safe=null;m.ready={};m.t=m.kind==='sideshow'?25:55;
  A.enemies=[];A.shots=A.shots.filter(b=>!b.hostile);A.hazards=[];
  const st=stars(m);m.stars=st;g.stars=(g.stars||0)+st;const noDeath=!m.deaths&&m.kind!=='sideshow';
  const base=Math.round((110+m.room*38)*.5),bonus=st*(30+m.room*10);let gold=Math.round((base+bonus)*(noDeath?1.1:1));if(m.kind==='sideshow')gold=Math.round((110+m.room*38)*.6+(m.ssGold||0)+bonus);
  for(const a of A.players){if(a.disconnected)continue;a.gold=(a.gold||0)+gold;
   if(a.down){a.down=false;a.respawn=0;a.hp=Math.round(a.max*.5);a.inv=2;}
   a.hp=Math.min(a.max,a.hp+Math.round(a.max*.3));
   if(m.kind!=='sideshow')A.gainXP(a,30+m.room*8);}
  A.award(m.kind==='boss'?30:m.kind==='final'?80:10);
  if(A.v15.hooks.backstage)A.v15.hooks.backstage(m);
  A.toast('Puerto · '+(m.kind==='sideshow'?'':st+' de 3 estrellas · ')+'+'+gold+' monedas'+(noDeath?' (sin caídas +10 %)':''));}
 function advance(){const m=M(),g=A.g;if(m.room>=ROOMS){A.finish(true);return;}m.room++;A.nextFloor(false);}

 function mwStep(dt){const g=A.g,m=g.mw15,ps=A.active();
  // oro por bajas
  const dk=(g.kills||0)-m.lastKills;if(dk>0){m.lastKills=g.kills;m.roomKills+=dk;for(const a of A.players)if(!a.disconnected)a.gold=(a.gold||0)+dk*(1.0+m.room*.12);}
  lifeStep(dt);if(g.ended)return;if(m.bannerT>0)m.bannerT-=dt;encoreStep(dt);
  if(m.phase==='intro'){if(A.v15.hooks.holdIntro&&A.v15.hooks.holdIntro(m,dt))return;m.t-=dt;if(m.t<=0){if(m.kind==='combat'){m.phase='fight';m.t=m.tmax;}else if(m.kind==='sideshow'){m.phase='fight';m.t=0;if(A.v15.hooks.ssStart)A.v15.hooks.ssStart(m);else startBackstage();}else{m.phase='fight';m.t=0;spawnBossNow();}}return;}
  if(m.phase==='fight'&&m.kind==='sideshow'){if(!A.v15.hooks.ssStep||A.v15.hooks.ssStep(m,dt))startBackstage();return;}
  if(m.phase==='fight'){m.fightT=(m.fightT||0)+dt;
   if(m.kind==='combat'){m.t-=dt;spawnWave(dt);if(m.t<=0){m.t=0;startRun();}}
   else{if(m.bossSpawned&&!A.enemies.some(e=>e.boss&&e.hp>0))startRun();}
   return;}
  if(m.phase==='run'){
   if(m.kind==='combat'){m.rt-=dt;if(!m.rosh&&m.rt<=0){m.rosh=true;spawnRoshan();}if(m.rosh)giratinaStep(dt);}
   if(ps.length&&ps.every(a=>inSafe(a,m.safe)))startBackstage();
   return;}
  if(m.phase==='backstage'){m.t-=dt;if(A.v15.hooks.allReady&&A.v15.hooks.allReady(m)&&m.t>2)m.t=2;if(m.t<=0)advance();}
 }
 A.step=function(dt){old.step.call(this,dt);const g=A.g;if(!g||!g.mw15||A.state!=='play'||g.paused||g.ended||g.assetLoading||!host())return;mwStep(dt);};

 // ---------- Red ----------
 A.cleanActor=function(a){const o=old.cleanActor.call(this,a);if(a.pid){o.lives=a.lives;o.respawn=a.respawn;o.gold=a.gold;}if(a.roshan)o.roshan=1;if(a.elite)o.elite=1;return o;};
 const pubM=m=>m&&({ss:m.ss,fx:m.fx,form:m.form,banner:m.bannerT>0?m.banner:'',encoreT:m.encoreT,stars:m.stars,ready:m.ready,bi:m.bi,room:m.room,kind:m.kind,act:m.act,phase:m.phase,t:m.t,tmax:m.tmax,safe:m.safe,rt:m.rt,rosh:m.rosh});
 A.packWorld=function(){const w=old.packWorld.call(this);w.mw15=pubM(A.g.mw15);return w;};
 A.packState=function(){const s=old.packState.call(this);s.mw15=pubM(A.g.mw15);return s;};
 A.applyState=function(s){const g=A.g,fresh=g&&s.runId===g.runId&&s.floor===g.floor&&!(g.lastSeq&&s.seq<=g.lastSeq);old.applyState.call(this,s);if(fresh&&s.mw15&&g.mw15)Object.assign(g.mw15,s.mw15);};

 // ---------- HUD (DOM) ----------
 const css=document.createElement('style');css.textContent=`body[data-screen="game"] .floorHud{visibility:hidden}#mw15hud{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:6;text-align:center;pointer-events:none;font-family:system-ui,sans-serif;text-shadow:0 2px 4px #000c;color:#f3e6bf}
 #mw15hud .r1{font-size:12px;letter-spacing:.14em;opacity:.85}#mw15hud .tm{font-size:34px;font-weight:800;line-height:1.05}#mw15hud .tm.low{color:#ff8a7a}#mw15hud .ms{font-size:13px;margin-top:2px}
 #mw15hud .lv{margin-top:5px;font-size:12px;display:flex;gap:10px;justify-content:center}#mw15hud .lv span{background:#0b1c2acc;border:1px solid #9ebba455;border-radius:6px;padding:2px 7px}`;document.head.appendChild(css);
 let hudEl=null;
 function hudBox(){if(hudEl&&hudEl.isConnected)return hudEl;const gv=$('gameview');if(!gv)return null;hudEl=document.createElement('div');hudEl.id='mw15hud';gv.appendChild(hudEl);return hudEl;}
 const ACT=['',ZN[1].toUpperCase(),ZN[2].toUpperCase(),ZN[3].toUpperCase()],KN={combat:'ABORDAJE',boss:'JEFE DEL MAR',sideshow:'ESCALA',final:'BATALLA FINAL'};
 function drawHud(){const g=A.g,m=g&&g.mw15,box=hudBox();if(!box)return;if(!m||A.state!=='play'){box.style.display='none';return;}box.style.display='block';
  let big='',msg='';
  if(m.phase==='intro'){big=Math.max(1,Math.ceil(m.t));msg=A.players.some(p=>p.pq&&p.pq.length&&p.pq[0].k==='sv')?'Elige tu botín…':'¡A sus puestos!';}
  else if(m.phase==='fight'&&m.kind==='sideshow'){big=m.ss&&m.ss.big!=null?m.ss.big:'';msg=m.ss&&m.ss.msg||'';}
  else if(m.phase==='fight'){if(m.kind==='combat'){big=fmt(m.t);msg='Sobrevive hasta que acabe el tiempo';}else{big='';msg=m.banner||(m.form===2?'FURIA ABISAL · derrota a IronJaw':m.kind==='final'?'Derrota a IronJaw':'Derrota al jefe');}}
  else if(m.phase==='run'){big=m.kind==='combat'&&!m.rosh?Math.max(0,Math.ceil(m.rt))+' s':'';msg=m.rosh?"¡GIRATINA te persigue! Todos al muelle":'Todos al Puerto (muelle)';}
  else{big=Math.max(0,Math.ceil(m.t))+' s';msg=m.kind==='sideshow'?'Puerto · compra en el bazar y pulsa «Zarpar»':'Puerto · compra en el bazar y pulsa «Zarpar»';}
  const lives=A.players.filter(p=>!p.disconnected).map(p=>`<span>${A.escape(p.name)} ${livesH(Math.max(0,p.lives||0))}${p.down&&p.respawn>0?' · '+Math.ceil(p.respawn)+'s':''} · ${Math.floor(p.gold||0)} ${ico('coin_p')}</span>`).join('');
  box.innerHTML=`<div class="r1">${ACT[m.act]} · SALA ${m.room}/${ROOMS} · ${KN[m.kind]}</div><div class="tm ${m.phase==='fight'&&m.t<10&&m.kind==='combat'?'low':''}">${big}</div><div class="ms">${msg}</div><div class="lv">${lives}</div>`;}
 setInterval(drawHud,100);
 A.hud=function(){old.hud.call(this);const g=A.g,m=g&&g.mw15;if(!m)return;const f=$('floor'),goal=$('goal');if(f)f.textContent='SALA '+m.room+' / '+ROOMS+' · '+A.stage().zone;if(goal)goal.textContent=m.phase==='backstage'?'Puerto':m.phase==='run'?'Corre al Puerto':m.kind==='combat'?'Sobrevive':'Derrota al jefe';};

 // ---------- Render: Backstage / marcador de clic ----------
 const marks=[];const mouse={target:null,chase:null,held:false,sx:0,sy:0,err:0};A.v15={marks,mouse,hooks:{},tileOk:(x,y)=>tileOk(x,y),ico,starsH,livesH,img,ZN};
 A.render=function(alpha){old.render.call(this,alpha);const g=A.g,m=g&&g.mw15,ctx=A.ctx;if(!g||A.state!=='play')return;
  ctx.save();ctx.translate(A.VW/2,A.VH/2);ctx.scale(A.zoom,A.zoom);ctx.translate(-A.camera.x,-A.camera.y);
  if(m&&m.safe&&(m.phase==='run')){const s=m.safe,p=.5+.5*Math.sin(A.clock*4);ctx.fillStyle=`rgba(176,120,60,${.30+.14*p})`;ctx.strokeStyle='#e9b46c';ctx.lineWidth=3;ctx.setLineDash([12,8]);ctx.beginPath();ctx.ellipse(s.x,s.y,s.r,s.r*.62,0,0,7);ctx.fill();ctx.stroke();ctx.setLineDash([]);ctx.save();ctx.clip();ctx.strokeStyle='rgba(60,34,12,.55)';ctx.lineWidth=2;ctx.setLineDash([]);for(let k=-s.r;k<s.r;k+=26){ctx.beginPath();ctx.moveTo(s.x+k,s.y-s.r);ctx.lineTo(s.x+k,s.y+s.r);ctx.stroke();}ctx.restore();ctx.fillStyle='#fff1d6';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.fillText('PUERTO',s.x,s.y+5);}
  for(let i=marks.length-1;i>=0;i--){const k=marks[i];k.life-=1/60;if(k.life<=0){marks.splice(i,1);continue;}const u=k.life/.5;ctx.strokeStyle=k.enemy?`rgba(255,110,90,${u})`:`rgba(120,255,150,${u})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(k.x,k.y,22*(1.3-u*.3),11*(1.3-u*.3),0,0,7);ctx.stroke();}
  ctx.restore();};

 // ---------- Movimiento con clic derecho (estilo Dota) ----------

 function toWorld(e){const r=A.cv.getBoundingClientRect(),px=(e.clientX-r.left)*(A.VW/r.width),py=(e.clientY-r.top)*(A.VH/r.height);return{x:A.camera.x+(px-A.VW/2)/A.zoom,y:A.camera.y+(py-A.VH/2)/A.zoom};}
 function issue(e){const w=toWorld(e);if(!A.me()||A.me().down)return;
  const en=A.enemies.find(x=>x.hp>0&&dist(x,w)<x.r+26);
  if(en){mouse.chase=en.eid;mouse.target=null;marks.push({x:en.x,y:en.y,life:.5,enemy:true});}
  else{mouse.chase=null;mouse.target={x:w.x,y:w.y};marks.push({x:w.x,y:w.y,life:.5});}}
 const gv=()=>$('gameview');
 function bind(){const el=gv();if(!el)return setTimeout(bind,200);
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('mousedown',e=>{if(e.button!==2||A.state!=='play'||A.uiMode)return;e.preventDefault();mouse.held=true;mouse.sx=e.clientX;mouse.sy=e.clientY;issue(e);});
  window.addEventListener('mousemove',e=>{if(!mouse.held)return;mouse.sx=e.clientX;mouse.sy=e.clientY;if(!mouse.chase)issue(e);});
  window.addEventListener('mouseup',e=>{if(e.button===2)mouse.held=false;});}
 bind();
 const OCT=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]; // derecha, abajo-der, abajo, ...
 const BIT={r:8,l:4,u:1,d:2};
 A.inputFor=function(index){let m=old.inputFor.call(this,index);
  if(index!==0||A.state!=='play')return m;
  if(m&15){mouse.target=null;mouse.chase=null;return m;}
  const me=A.me();if(!me||me.down){mouse.target=null;mouse.chase=null;return m;}
  let tgt=mouse.target,stop=12,attack=false;
  if(mouse.chase){const en=A.enemies.find(x=>x.eid===mouse.chase&&x.hp>0);if(!en){mouse.chase=null;return m;}tgt=en;const ranged=A.S[me.id]?.kind!=='hit';stop=ranged?250:70;attack=true;}
  if(!tgt)return m;
  const dx=tgt.x-me.x,dy=tgt.y-me.y,d=Math.hypot(dx,dy);
  if(attack&&d<=stop+40)m|=16;           // ataque básico al llegar
  if(d<=stop){if(!attack)mouse.target=null;return m;}
  // 8 direcciones con difusión de error para que el rumbo medio sea exacto
  const ang=Math.atan2(dy,dx)+mouse.err;let o=Math.round(ang/(Math.PI/4));mouse.err=ang-o*(Math.PI/4);o=((o%8)+8)%8;
  const [ox,oy]=OCT[o];if(ox>0)m|=BIT.r;if(ox<0)m|=BIT.l;if(oy>0)m|=BIT.d;if(oy<0)m|=BIT.u;
  return m;};

 A.guide=function(){A.panel('<div class="eyebrow">TRAVESÍA PIRATA</div><h2>Quince salas surcando los mares de Kanto a Sinnoh</h2><p>Tres mares de tres abordajes y un jefe, con dos Escalas en islas y una batalla final contra el Capitán IronJaw.<br>En cada abordaje la cubierta se llena de enemigos: sobrevive hasta que acabe el tiempo y corre al muelle del Puerto. Si te demoras, aparece Giratina Cósmico y te persigue.<br>Empiezas con 2 vidas. Al caer reapareces a los pocos segundos; sin vidas esperas a la siguiente sala. Si toda la tripulación se queda sin vidas, el barco se hunde.<br>Mueves con el clic derecho (mantenlo para seguir el cursor; sobre un enemigo lo persigues y atacas). Q W E R son las habilidades de tu héroe, A ataca y Espacio esquiva. Puedes cambiarlo en Controles.<br>En el Puerto descansas, cobras monedas y compras en el bazar (objetos, rebarajar, vidas y Reliquias).<br>Al empezar cada sala eliges un Botín según tu tipo y tu rol; los jefes del mar te dan una Reliquia.</p><button id="guideBackMw">Volver</button>');$('guideBackMw').onclick=A.menu;};
 window.ECOS_MIDWAY=true;window.ECOS_A=A;
};
