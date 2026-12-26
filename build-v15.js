// V15 · Build de la run: Souvenirs (por tipo y clase, uno al empezar cada sala) y Aumentos (por rareza, desde la tienda o jefes).
window.ECOS_BUILD15=function(A){
 'use strict';
 const $=id=>document.getElementById(id),esc=A.escape,S=window.RPG_SPECIES;
 const old={stats:A.stats,hurt:A.hurt,step:A.step,cleanActor:A.cleanActor,makePlayer:A.makePlayer,requestAction:A.requestAction,netAction:A.NET.callbacks.action};
 const host=()=>A.NET.role!=='client',M=()=>A.g&&A.g.mw15,dist=A.distance;

 // ---------- datos ----------
 const LBL={dmg:['daño','%'],hp:['vida máx.','%'],speed:['velocidad','%'],crit:['prob. de crítico','%'],cdr:['reducción de enfriamiento','%'],armor:['defensa','%'],mp:['PM máx.','%'],mpRegen:['PM/s','n'],leech:['robo de vida','%'],skill:['potencia de movimientos','%'],heal:['curación','%'],xp:['experiencia','%'],
  lowHp:['daño con menos del 50 % de PS','%'],execute:['daño a enemigos con menos del 30 % de PS','%'],onKillHeal:['de PS máx. al derrotar enemigos','%'],onKillCd:['s menos de enfriamiento al derrotar','s'],mpOnHit:['PM por golpe','n'],
  splash:['del daño en área alrededor del objetivo','%'],chain:['del daño salta a otro enemigo cercano','%'],burn:['del daño como quemadura (3 s)','%'],vsBoss:['daño a jefes','%'],vsElite:['daño a élites','%'],regenPct:['de PS máx. por segundo','%1']};
 const fmt=(k,v)=>{const [t,u]=LBL[k]||[k,'%'];return u==='n'?'+'+v+' '+t:u==='s'?'−'+v+' '+t:u==='%1'?'+'+(Math.round(v*1000)/10)+' % '+t:'+'+Math.round(v*100)+' % '+t;};
 const describe=m=>Object.entries(m).map(([k,v])=>fmt(k,v)).join(' · ');
 const SV={},AUG={};
 const KIND={
  fire:['🔥','Fuego',[['Brasas Vivas',{burn:.6}],['Llamarada Final',{splash:.35}],['Corazón de Magma',{dmg:.1,lowHp:.15}]]],
  water:['💧','Agua',[['Marea Viva',{leech:.05,regenPct:.003}],['Ola Expansiva',{splash:.3}],['Presión Abisal',{skill:.12,mp:.08}]]],
  leaf:['🌿','Planta',[['Savia Curativa',{onKillHeal:.03,regenPct:.003}],['Espinas Vivas',{chain:.35}],['Fotosíntesis',{regenPct:.006,hp:.08}]]],
  spark:['⚡','Eléctrico',[['Cadena Eléctrica',{chain:.5}],['Sobrecarga',{crit:.08,speed:.05}],['Pararrayos',{mpOnHit:2,cdr:.06}]]],
  hit:['⭐','Normal',[['Adaptabilidad',{dmg:.08,hp:.08}],['Ímpetu Normal',{speed:.08,onKillCd:.4}],['Golpe Doble',{crit:.1,execute:.2}]]],
  psychic:['🔮','Psíquico',[['Mente Abierta',{skill:.15,mp:.12}],['Premonición',{cdr:.08,armor:.05}],['Fuerza Psíquica',{execute:.25,mpRegen:1}]]]};
 const JOB={
  guardian:['🛡️','Guardián',[['Bastión Viviente',{hp:.12,armor:.05}],['Represalia',{dmg:.08,lowHp:.2}],['Muro Imparable',{armor:.07,regenPct:.004}]]],
  striker:['⚔️','Atacante',[['Instinto Asesino',{crit:.08,execute:.2}],['Furia Desatada',{dmg:.1,speed:.04}],['Cazador de Jefes',{vsBoss:.2,vsElite:.2}]]],
  support:['✨','Apoyo',[['Aura Serena',{heal:.15,mpRegen:1}],['Segunda Oportunidad',{onKillHeal:.03,leech:.03}],['Sintonía',{cdr:.08,skill:.1}]]],
  explorer:['🧭','Explorador',[['Ojo de Buscador',{xp:.15,crit:.05}],['Pies Ligeros',{speed:.08,cdr:.05}],['Botín de Guerra',{dmg:.06,xp:.1,onKillMp:0}]]]};
 const GEN=[['Filo Afilado',{dmg:.07}],['Piel Dura',{hp:.1}],['Zapatos de Feria',{speed:.06}],['Ojo de Águila',{crit:.06}],['Reloj de Bolsillo',{cdr:.06}],['Chaleco de Lona',{armor:.05}],['Sed de Sangre',{leech:.04}],['Caramelo Raro',{xp:.12}],['Pase Backstage',{regenPct:.003,mpRegen:.5}],['Doble Función',{splash:.2}],['Eco Cósmico',{chain:.25}],['Cazador de Élites',{vsElite:.25}],['Golpe de Gracia',{execute:.18}],['Ánimo de Público',{onKillHeal:.015,dmg:.04}]];
 for(const [kd,[em,nm,list]] of Object.entries(KIND))list.forEach(([n,m],i)=>{SV['sv_'+kd+i]={id:'sv_'+kd+i,name:n,em,tag:nm,mod:m,kind:kd};});
 for(const [jb,[em,nm,list]] of Object.entries(JOB))list.forEach(([n,m],i)=>{SV['sv_'+jb+i]={id:'sv_'+jb+i,name:n,em,tag:nm,mod:m,job:jb};});
 GEN.forEach(([n,m],i)=>{SV['sv_g'+i]={id:'sv_g'+i,name:n,em:'🎟️',tag:'General',mod:m};});
 const RAR=['common','uncommon','rare','legendary','ancient'],RN=['Común','Poco común','Raro','Legendario','Ancestral'],RC=['#c9d2cf','#7fe08f','#6fb9ff','#ffb35c','#ff6b8a'];
 const AL=[
  [0,'Filo Pulido',{dmg:.06}],[0,'Chaleco Acolchado',{hp:.08}],[0,'Pasos Ágiles',{speed:.06}],[0,'Ojo Atento',{crit:.04}],[0,'Cronómetro',{cdr:.05}],[0,'Colmillo',{leech:.04}],[0,'Tomo Menor',{skill:.08}],[0,'Chispa de Sabiduría',{xp:.1}],[0,'Brisa Calma',{regenPct:.004}],[0,'Cuenco de Maná',{mpRegen:1,mp:.08}],
  [1,'Onda de Choque',{splash:.25}],[1,'Rayo Errante',{chain:.3}],[1,'Corazón Voraz',{onKillHeal:.02,dmg:.04}],[1,'Verdugo',{execute:.22}],[1,'Rabia',{lowHp:.22}],[1,'Coraza Sólida',{armor:.06,hp:.06}],
  [2,'Fuego Fatuo',{burn:.8,dmg:.06}],[2,'Matajefes',{vsBoss:.3,vsElite:.2}],[2,'Frenesí',{crit:.1,speed:.06}],[2,'Mente Veloz',{cdr:.1,skill:.1}],[2,'Vampiro Pálido',{leech:.07,hp:.1}],[2,'Doble Eco',{splash:.3,chain:.3}],
  [3,'Furia Cósmica',{dmg:.12,crit:.1,cdr:.08}],[3,'Corazón Titán',{hp:.3,armor:.08,regenPct:.006}],[3,'Tormenta Perpetua',{chain:.6,mpOnHit:3}],[3,'Cazador de Reyes',{vsBoss:.5,execute:.3}],
  [4,'Singularidad',{dmg:.3,cdr:.15,crit:.12}],[4,'Eterno Retorno',{leech:.1,regenPct:.01,hp:.25}]];
 AL.forEach(([r,n,m],i)=>{AUG['au'+i]={id:'au'+i,name:n,r,mod:m};});
 const TIER=[[60,30,9,1,0],[30,40,22,8,0],[10,30,40,18,2],[0,15,40,35,10]],COST=[250,500,800,1200];
 const rollRar=(t,bonus=0)=>{const w=TIER[Math.min(3,t)].slice();w[3]+=bonus;w[4]+=bonus/3;const tot=w.reduce((s,x)=>s+x,0);let r=Math.random()*tot;for(let i=0;i<5;i++){r-=w[i];if(r<=0)return i;}return 0;};
 A.v15.build={SV,AUG,describe,COST};

 // ---------- agregación y stats ----------
 function agg(a){const key=(a.sv||[]).join()+'|'+(a.aug||[]).join();if(a._bk===key&&a._bf)return a._bf;const f={};
  for(const id of [...(a.sv||[]),...(a.aug||[])]){const d=SV[id]||AUG[id];if(!d)continue;for(const [k,v] of Object.entries(d.mod))f[k]=(f[k]||0)+v;}
  a._bk=key;a._bf=f;return f;}
 A.makePlayer=function(...x){const a=old.makePlayer.apply(this,x);a.sv=[];a.aug=[];a.pq=[];a.augBuys=0;return a;};
 A.cleanActor=function(a){const o=old.cleanActor.call(this,a);if(a.sv&&a.sv.length)o.sv=a.sv;if(a.aug&&a.aug.length)o.aug=a.aug;if(a.pq&&a.pq.length)o.pq=a.pq;o.augBuys=a.augBuys;return o;};
 A.stats=function(a){const ratio=a.max?a.hp/a.max:1;old.stats.call(this,a);const f=agg(a);if(!Object.keys(f).length)return;
  if(f.hp){a.max=Math.round(a.max*(1+f.hp));a.hp=Math.min(a.max,Math.max(a.hp,a.max*ratio));}
  if(f.dmg)a.damage*=1+f.dmg;if(f.speed)a.speed=Math.min(295,a.speed*(1+f.speed));if(f.crit)a.crit=Math.min(.65,(a.crit||0)+f.crit);
  if(f.cdr)a.cdr=Math.min(.45,(a.cdr||0)+f.cdr);if(f.armor)a.armor=Math.min(.45,(a.armor||0)+f.armor);
  if(f.mp){a.maxMp=Math.round(a.maxMp*(1+f.mp));a.mp=Math.min(a.mp??a.maxMp,a.maxMp);}
  if(f.mpRegen)a.mpRegen=(a.mpRegen||0)+f.mpRegen;if(f.leech)a.leech=(a.leech||0)+f.leech;if(f.skill)a.skillPower=(a.skillPower||1)+f.skill;
  if(f.heal)a.healPower=(a.healPower||1)+f.heal;if(f.xp)a.xpBonus=(a.xpBonus||0)+f.xp;};

 // ---------- efectos al golpear ----------
 const isP=a=>!!a&&A.players.includes(a);
 A.hurt=function(e,d,owner,p){
  if(!isP(owner)||(p&&(p.b15||p.thorns))||!(owner.sv&&owner.sv.length||owner.aug&&owner.aug.length))return old.hurt.call(this,e,d,owner,p);
  const f=agg(owner);let m=1;
  if(f.lowHp&&owner.hp<owner.max*.5)m+=f.lowHp;if(f.execute&&e.hp<e.max*.3)m+=f.execute;if(f.vsBoss&&e.boss)m+=f.vsBoss;if(f.vsElite&&e.elite)m+=f.vsElite;
  const before=e.hp,dd=d*m,r=old.hurt.call(this,e,dd,owner,p);
  if(before>0&&f.mpOnHit&&e.hp<before)owner.mp=Math.min(owner.maxMp,owner.mp+f.mpOnHit);
  if(before>0){
   if(f.splash){for(const x of A.enemies){if(x!==e&&x.hp>0&&!x.sub&&dist(x,e)<95)old.hurt.call(this,x,dd*f.splash,owner,{b15:1});}}
   if(f.chain){let best=null,bd=240;for(const x of A.enemies){if(x!==e&&x.hp>0&&!x.sub){const q=dist(x,e);if(q<bd){bd=q;best=x;}}}if(best){old.hurt.call(this,best,dd*f.chain,owner,{b15:1});A.fx('spark',best.x,best.y,1,.25);}}
   if(f.burn&&e.hp>0){e.b15=Math.max(e.b15||0,3);e.b15d=Math.max(e.b15d||0,dd*f.burn/6);e.b15o=owner.pid;}
  }
  if(before>0&&e.hp<=0&&!e.sub&&!e.fled){
   if(f.onKillHeal)owner.hp=Math.min(owner.max,owner.hp+owner.max*f.onKillHeal);
   if(f.onKillCd){owner.q=Math.max(0,(owner.q||0)-f.onKillCd);owner.e=Math.max(0,(owner.e||0)-f.onKillCd);}
  }
  return r;};
 let tick=0;
 A.step=function(dt){old.step.call(this,dt);const g=A.g;if(!g||!g.mw15||!host()||A.state!=='play'||g.paused||g.ended||g.assetLoading)return;
  for(const a of A.players){if(a.down||a.disconnected||!a.sv)continue;const f=agg(a);if(f.regenPct&&a.hp<a.max)a.hp=Math.min(a.max,a.hp+a.max*f.regenPct*dt);}
  tick+=dt;if(tick<.5)return;const step=tick;tick=0;
  for(const e of A.enemies){if(!(e.b15>0)||e.hp<=0)continue;e.b15-=step;const ow=A.players.find(x=>x.pid===e.b15o);if(e.b15d&&ow)old.hurt.call(this,e,e.b15d,ow,{b15:1,dot:1});if(e.b15<=0){e.b15=0;e.b15d=0;}}};

 // ---------- ofertas ----------
 const kindOf=a=>(S[a.id]&&S[a.id].kind)||'hit';
 function offerSv(a,n=3){const k=kindOf(a),own=new Set(a.sv||[]);
  const pool=Object.values(SV).filter(s=>!own.has(s.id)&&(!s.kind||s.kind===k)&&(!s.job||s.job===a.job));
  const sp=pool.filter(s=>s.kind||s.job),gen=pool.filter(s=>!s.kind&&!s.job),o=[];
  const take=(arr)=>{if(!arr.length)return;o.push(arr.splice(Math.floor(Math.random()*arr.length),1)[0].id);};
  take(sp);take(sp);take(Math.random()<.5&&sp.length?sp:gen);while(o.length<n&&(gen.length||sp.length))take(gen.length?gen:sp);return o.filter((x,i)=>o.indexOf(x)===i).slice(0,n);}
 function offerAug(a,tier,bonus=0){const own=new Set(a.aug||[]),o=[];let guard=0;
  while(o.length<3&&guard++<40){const r=rollRar(tier,bonus),pool=Object.values(AUG).filter(x=>x.r===r&&!own.has(x.id)&&!o.includes(x.id));if(pool.length)o.push(pool[Math.floor(Math.random()*pool.length)].id);}return o;}
 const push=(a,q)=>{(a.pq=a.pq||[]).push(q);};
 A.v15.hooks.intro=function(m){if(m.kind==='sideshow')return;m.introHold=30;for(const a of A.players){if(a.disconnected)continue;const o=offerSv(a);if(o.length)push(a,{k:'sv',o});}};
 A.v15.hooks.holdIntro=function(m,dt){const pend=A.players.filter(a=>!a.disconnected&&a.pq&&a.pq.length&&a.pq[0].k==='sv');if(!pend.length)return false;
  m.introHold=(m.introHold||0)-dt;if(m.introHold<=0){for(const a of pend)resolve(a,Math.floor(Math.random()*a.pq[0].o.length));return false;}return true;};
 const prevBack=A.v15.hooks.backstage;
 A.v15.hooks.backstage=function(m){if(prevBack)prevBack(m);if(m.kind==='boss'||m.kind==='final')for(const a of A.players){if(a.disconnected)continue;const o=offerAug(a,2,m.kind==='final'?10:0);push(a,{k:'aug',o,boss:1});}};
 function resolve(a,i){const q=a.pq&&a.pq[0];if(!q)return;const id=q.o[i];if(!id)return;(q.k==='sv'?(a.sv=a.sv||[]):(a.aug=a.aug||[])).push(id);a.pq.shift();A.stats(a);A.fx('star',a.x,a.y,3,.7);
  const d=SV[id]||AUG[id];A.toast(a.name+' obtuvo '+(q.k==='sv'?'el souvenir ':'el aumento ')+d.name+'.');}
 // compra de aumentos en la tienda (la UI de la tienda llama a estas funciones)
 A.v15.cmds=A.v15.cmds||{};
 A.v15.cmds.aug=function(a){const n=a.augBuys||0;if(n>=COST.length){A.toast('Ya compraste todos los aumentos.');return;}if((a.pq||[]).some(q=>q.k==='aug')){A.toast('Elige primero tu aumento pendiente.');return;}
  if((a.gold||0)<COST[n]){A.toast('Oro insuficiente ('+COST[n]+').');return;}a.gold-=COST[n];a.augBuys=n+1;push(a,{k:'aug',o:offerAug(a,n)});};
 A.v15.shopRow=function(a){const n=a.augBuys||0,c=COST[n];const can=n<COST.length&&(a.gold||0)>=c;
  return `<div class="row"><button class="sm" data-c="aug" ${can?'':'disabled'}>🧿 Aumento · ${n>=COST.length?'agotados':c+' oro'}</button><span class="sm" style="flex:.6;color:#9fb">${(a.aug||[]).length} aumentos · ${(a.sv||[]).length} souvenirs</span></div>`;};
 const H=(a,arg)=>{if(!a||a.disconnected)return;const [c,n]=String(arg).split(':');if(c==='pick')resolve(a,+n);};
 A.requestAction=function(type,key){if(type==='build15'){const [pid,arg]=String(key).split('|');if(A.NET.role==='client')A.NET.action(type,key);else H(A.players.find(p=>p.pid===pid)||A.me(),arg);return;}return old.requestAction.call(this,type,key);};
 A.NET.callbacks.action=(pid,type,key)=>{if(type==='build15'){const [,arg]=String(key).split('|');return H(A.players.find(a=>a.pid===pid),arg);}return old.netAction?old.netAction(pid,type,key):undefined;};

 // ---------- interfaz ----------
 const css=document.createElement('style');css.textContent=`#pick15{position:absolute;left:50%;top:92px;transform:translateX(-50%);z-index:9;background:#0b1c2af5;border:1px solid #e4c68b99;border-radius:12px;padding:10px 12px 12px;color:#e8eee8;font:600 13px system-ui,sans-serif;box-shadow:0 8px 30px #000a;text-align:center}
 #pick15 h3{margin:0 0 8px;font-size:13px;letter-spacing:.1em;color:#e4c68b}#pick15 .cards{display:flex;gap:8px}
 #pick15 .card{width:182px;background:#17323f;border:2px solid var(--c);border-radius:9px;padding:9px 8px;cursor:pointer;text-align:left;color:inherit;font:inherit}#pick15 .card:hover{background:#21475a}
 #pick15 .card .em{font-size:22px}#pick15 .card b{display:block;margin:3px 0 2px}#pick15 .card i{font-style:normal;font-size:11px;color:var(--c)}#pick15 .card p{margin:5px 0 0;font-size:12px;color:#cfe0d8;font-weight:500;line-height:1.3}
 #build15{position:absolute;left:26px;top:242px;z-index:6;display:flex;flex-wrap:wrap;gap:3px;width:272px}#build15 span{background:#0b1c2acc;border:1px solid var(--c);border-radius:5px;padding:1px 4px;font-size:13px;cursor:default}`;document.head.appendChild(css);
 let pk=null,bd=null,lastP='',lastB='';
 const who=()=>{if(A.localMode==='local')return A.players.find(p=>!p.disconnected&&p.pq&&p.pq.length)||A.players.find(p=>!p.disconnected);return A.me();};
 function mount(){const gv=$('gameview');if(!gv)return false;if(!pk||!pk.isConnected){pk=document.createElement('div');pk.id='pick15';pk.style.display='none';gv.appendChild(pk);
  pk.addEventListener('mousedown',e=>e.preventDefault());pk.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;A.requestAction('build15',pk.dataset.pid+'|pick:'+b.dataset.i);});
  bd=document.createElement('div');bd.id='build15';gv.appendChild(bd);}return true;}
 const cardOf=id=>{const d=SV[id]||AUG[id];if(!d)return null;const isA=!!AUG[id],c=isA?RC[d.r]:'#8fd1ff';return{d,c,em:isA?'🧿':d.em,tag:isA?RN[d.r]:'Souvenir · '+d.tag};};
 function render(){if(!mount())return;const play=A.state==='play'&&A.g&&A.g.mw15,a=play&&who();
  if(!play||!a){pk.style.display='none';bd.style.display='none';return;}
  const q=a.pq&&a.pq[0],sigP=q?a.pid+JSON.stringify(q)+A.uiMode:'';
  if(sigP!==lastP){lastP=sigP;if(!q||A.uiMode)pk.style.display='none';else{pk.dataset.pid=a.pid;
   pk.innerHTML=`<h3>${A.localMode==='local'?esc(a.name)+' · ':''}${q.k==='sv'?'ELIGE UN SOUVENIR':q.boss?'RECOMPENSA DE JEFE · ELIGE UN AUMENTO':'ELIGE UN AUMENTO'}</h3><div class="cards">${q.o.map((id,i)=>{const c=cardOf(id);return `<button class="card" data-i="${i}" style="--c:${c.c}"><span class="em">${c.em}</span><b>${esc(c.d.name)}</b><i>${c.tag}</i><p>${describe(c.d.mod)}</p></button>`;}).join('')}</div>`;pk.style.display='block';}}
  const sigB=a.pid+(a.sv||[]).join()+(a.aug||[]).join();if(sigB!==lastB){lastB=sigB;bd.style.display='flex';
   bd.innerHTML=[...(a.sv||[]).map(id=>[id,0]),...(a.aug||[]).map(id=>[id,1])].map(([id,x])=>{const c=cardOf(id);return c?`<span style="--c:${c.c}" title="${esc(c.d.name+' · '+c.tag+' — '+describe(c.d.mod))}">${c.em}</span>`:'';}).join('');}}
 setInterval(render,150);
};
