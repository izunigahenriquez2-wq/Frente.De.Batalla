// V15 · Meta-progresión del circo: Fichas, Camerino (mejoras permanentes) y escalera de dificultad.
//  Las Fichas se ganan al terminar una función (salas superadas, estrellas, victoria) y se gastan en el Camerino.
//  Los Pokémon (héroes) se siguen reclutando con Poké en el Gremio, como antes.
window.ECOS_META15=function(A){
 'use strict';
 const KEY='ecosMidwayMeta',esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const PERKS=[
  {id:'vig',n:'Vigor',d:'+5 % PS por nivel',max:5,c:[15,25,40,60,90],mod:{hp:.05}},
  {id:'fue',n:'Fuerza',d:'+4 % de daño por nivel',max:5,c:[15,25,40,60,90],mod:{dmg:.04}},
  {id:'rit',n:'Ritmo',d:'+3 % de recarga de habilidades por nivel',max:5,c:[12,20,32,48,70],mod:{cdr:.03}},
  {id:'pie',n:'Pies ligeros',d:'+2 % de velocidad por nivel',max:5,c:[10,18,28,42,60],mod:{speed:.02}},
  {id:'esc',n:'Lentejuelas',d:'+2 % de armadura por nivel',max:5,c:[12,20,32,48,70],mod:{armor:.02}},
  {id:'ens',n:'Ensayo general',d:'+8 % de experiencia por nivel',max:5,c:[10,18,28,42,60]},
  {id:'bol',n:'Bolsillos hondos',d:'+40 de oro al empezar por nivel',max:5,c:[10,18,28,42,60]},
  {id:'reg',n:'Regateo',d:'−4 % en los precios del Backstage por nivel',max:5,c:[12,20,32,48,70]},
  {id:'taq',n:'Taquilla',d:'+8 % de Fichas ganadas por nivel',max:5,c:[20,35,55,80,120]},
  {id:'vip',n:'Entrada VIP',d:'Empiezas con una vida de reserva más',max:1,c:[160]}];
 const DIFFS=[
  {n:'Payaso',hp:1,dm:1,f:1,d:'La función de siempre.'},
  {n:'Comodín',hp:1.2,dm:1.1,f:1.2,d:'Enemigos +20 % PS y +10 % daño.'},
  {n:'Bufón',hp:1.45,dm:1.2,f:1.5,d:'Enemigos +45 % PS y +20 % daño.'},
  {n:'Arlequín',hp:1.75,dm:1.35,f:1.9,d:'Enemigos +75 % PS y +35 % daño.'},
  {n:'Rey Marioneta',hp:2.1,dm:1.5,f:2.4,d:'+110 % PS, +50 % daño, precios +15 %.'},
  {n:'Locura',hp:2.6,dm:1.75,f:3.2,d:'+160 % PS, +75 % daño, precios +15 %, solo 1 vida.'}];
 let ms={fichas:0,perks:{},unlocked:0,sel:0,won:{},runs:0,wins:0,best:0};
 function load(){try{const m=JSON.parse(localStorage.getItem(KEY));if(m&&typeof m==='object'){ms.fichas=Math.max(0,Math.floor(+m.fichas)||0);ms.perks={};for(const p of PERKS){const l=Math.floor(+(m.perks||{})[p.id])||0;if(l>0)ms.perks[p.id]=Math.min(p.max,l);}
  ms.unlocked=Math.max(0,Math.min(DIFFS.length-1,Math.floor(+m.unlocked)||0));ms.sel=Math.min(ms.unlocked,Math.max(0,Math.floor(+m.sel)||0));ms.won=m.won&&typeof m.won==='object'?m.won:{};ms.runs=+m.runs||0;ms.wins=+m.wins||0;ms.best=+m.best||0;}}catch{}}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(ms));}catch{}}
 load();
 const lvl=id=>ms.perks[id]||0;
 const dif=()=>{const g=A.g;return DIFFS[g&&g.dif15!=null?g.dif15:ms.sel]||DIFFS[0];};
 const old={menu:A.menu,begin:A.begin,makePlayer:A.makePlayer,stats:A.stats,damage:A.damage,finish:A.finish,step:A.step,summaryHTML:A.summaryHTML};
 A.v15.meta={ms,PERKS,DIFFS,lvl,dif};
 // precios del Backstage
 A.v15.priceMul=()=>{const g=A.g;const d=g&&g.dif15!=null?g.dif15:ms.sel;return Math.max(.5,(1-.04*lvl('reg'))*(d>=4?1.15:1));};

 // ---------- efectos de las mejoras ----------
 A.makePlayer=function(...x){const a=old.makePlayer.apply(this,x);
  if(lvl('bol'))a.gold=(a.gold||0)+40*lvl('bol');
  if(a.lives!=null){if(lvl('vip'))a.lives=Math.min(3,a.lives+1);if(ms.sel>=5)a.lives=1;}return a;};
 A.stats=function(a){const ratio=a.max?a.hp/a.max:1;old.stats.call(this,a);if(!A.g)return;const f={};
  for(const p of PERKS)if(p.mod&&lvl(p.id))for(const [k,v] of Object.entries(p.mod))f[k]=(f[k]||0)+v*lvl(p.id);
  if(f.hp){a.max=Math.round(a.max*(1+f.hp));a.hp=Math.min(a.max,Math.max(a.hp,a.max*ratio));}
  if(f.dmg)a.damage*=1+f.dmg;if(f.speed)a.speed=Math.min(295,a.speed*(1+f.speed));
  if(f.cdr)a.cdr=Math.min(.45,(a.cdr||0)+f.cdr);if(f.armor)a.armor=Math.min(.45,(a.armor||0)+f.armor);
  if(lvl('ens'))a.xpBonus=(a.xpBonus||0)+.08*lvl('ens');};
 // ---------- dificultad ----------
 A.begin=function(...x){const r=old.begin.apply(this,x);const g=A.g;if(g&&g.mw15){g.dif15=ms.sel;if(ms.sel>0)A.toast('Dificultad: '+DIFFS[ms.sel].n+' · '+DIFFS[ms.sel].d);}return r;};
 A.step=function(dt){const g=A.g;if(g&&g.mw15&&(g.dif15||0)>0){const d=DIFFS[g.dif15];for(const e of A.enemies){if(e.dif15||e.roshan)continue;e.dif15=1;e.hp*=d.hp;e.max*=d.hp;e.bar=e.hp;}}return old.step.call(this,dt);};
 A.damage=function(a,d,...r){const g=A.g;if(g&&g.mw15&&(g.dif15||0)>0&&A.players.includes(a))d*=DIFFS[g.dif15].dm;return old.damage.call(this,a,d,...r);};

 // ---------- fin de la función: Fichas ----------
 A.finish=function(win){const g=A.g;if(g&&g.mw15&&!g.ended&&!g.fin15&&A.NET.role!=='client'){
  const m=g.mw15,rooms=win?15:Math.max(0,m.room-1),d=g.dif15||0,D=DIFFS[d];
  let base=rooms*3+(g.stars||0)*2+(win?60:0),first=0;
  if(win&&!ms.won[d]){first=100;ms.won[d]=1;}
  const total=Math.round((base*D.f+first)*(1+.08*lvl('taq')));
  g.fin15={rooms,stars:g.stars||0,d,total,first,base};ms.fichas+=total;ms.runs++;if(win){ms.wins++;if(d>=ms.unlocked&&d<DIFFS.length-1){ms.unlocked=d+1;g.fin15.unlock=DIFFS[d+1].n;}}
  ms.best=Math.max(ms.best,rooms);save();}
  return old.finish.call(this,win);};
 A.summaryHTML=function(win){const base=old.summaryHTML?old.summaryHTML.call(this,win):'',f=A.g&&A.g.fin15;if(!f)return base;
  return '<div class="fichas15"><b>🎟 +'+f.total+' Fichas</b> <small>('+f.rooms+' salas · '+f.stars+' ★ · '+DIFFS[f.d].n+(f.first?' · primera victoria +'+f.first:'')+')</small>'+(f.unlock?'<br>🔓 ¡Nueva dificultad: '+f.unlock+'!':'')+'<br><small>Gástalas en el Camerino del menú. Total: '+ms.fichas+'</small></div>'+base;};

 // ---------- menú ----------
 const css=document.createElement('style');css.textContent='.fichas15{margin:10px 0;padding:10px 12px;border:1px solid rgba(255,210,120,.5);border-radius:10px;background:rgba(255,200,80,.08)}.perk15{display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center;padding:7px 10px;border:1px solid rgba(255,255,255,.18);border-radius:9px;margin:5px 0;text-align:left}.perk15 small{opacity:.75}.perk15 .pips{letter-spacing:2px;color:#ffd24a}.perkList15{background:rgba(8,20,30,.85);border-radius:10px;padding:6px;max-height:52vh;overflow:auto;padding-right:4px}.dif15{margin-top:8px}.dif15 small{display:block;opacity:.75;margin-top:3px}';document.head.appendChild(css);
 const $=id=>document.getElementById(id);
 function decorate(){try{
  const nav=document.querySelector('.homeNav');if(!nav||$('camBtn'))return;
  const bd=document.querySelector('.guildBadge small');if(bd)bd.textContent='15 salas · 3 actos · 1–4 artistas';
  const nt=document.querySelector('.homeNote p');if(nt)nt.textContent='Oleadas en la arena, jefes de circo, Backstage con tienda y una gran final. Cada Pokémon es un héroe.';
  const b=document.createElement('button');b.id='camBtn';b.innerHTML='<b>Camerino</b><small>🎟 '+ms.fichas+' Fichas · mejoras permanentes</small>';b.onclick=camerino;nav.insertBefore(b,nav.querySelector('.homeSecondary'));
  const note=document.querySelector('.homeNote');if(note){const box=document.createElement('div');box.className='dif15';
   box.innerHTML='<div class="formRow"><label for="difSel">Dificultad</label> <select id="difSel">'+DIFFS.map((d,i)=>i<=ms.unlocked?'<option value="'+i+'"'+(i===ms.sel?' selected':'')+'>'+d.n+' (×'+d.f+' Fichas)</option>':'').join('')+'</select></div><small id="difDesc"></small>';
   note.appendChild(box);
   const upd=()=>{$('difDesc').textContent=DIFFS[ms.sel].d+(ms.unlocked<DIFFS.length-1?' · Vence la función para desbloquear «'+DIFFS[ms.unlocked+1].n+'».':'');};upd();
   $('difSel').onchange=()=>{ms.sel=+$('difSel').value;save();upd();};}
 }catch(e){console.warn('meta15',e);}}
 // ui.js redefine A.menu después de los plugins: se envuelve cuando todo ha cargado
 function hook(){if(A.menu&&A.menu._m15)return;const om=A.menu;A.menu=function(...x){const r=om.apply(this,x);decorate();return r;};A.menu._m15=1;if(A.state==='menu')decorate();}
 if(document.readyState==='complete')setTimeout(hook,0);else window.addEventListener('load',()=>setTimeout(hook,0));
 function camerino(){A.state='shop';
  const rows=PERKS.map(p=>{const l=lvl(p.id),cost=l<p.max?p.c[l]:0;return '<div class="perk15"><div><b>'+esc(p.n)+'</b> <span class="pips">'+'●'.repeat(l)+'○'.repeat(p.max-l)+'</span><br><small>'+esc(p.d)+'</small></div><button data-perk="'+p.id+'" '+(l>=p.max||ms.fichas<cost?'disabled':'')+'>'+(l>=p.max?'Máximo':'🎟 '+cost)+'</button></div>';}).join('');
  A.panel('<div class="eyebrow">CAMERINO · MEJORAS PERMANENTES</div><h2>🎟 '+ms.fichas+' Fichas</h2><p>Funciones jugadas: '+ms.runs+' · Victorias: '+ms.wins+' · Mejor sala: '+ms.best+'/15. Las mejoras valen para toda la expedición. En una sala online se usan las del anfitrión.</p><div class="perkList15">'+rows+'</div><div class="actions"><button id="camBack">Volver</button></div>');
  document.querySelectorAll('[data-perk]').forEach(b=>b.onclick=()=>{const p=PERKS.find(x=>x.id===b.dataset.perk),l=lvl(p.id);if(!p||l>=p.max)return;const c=p.c[l];if(ms.fichas<c)return;ms.fichas-=c;ms.perks[p.id]=l+1;save();camerino();});
  $('camBack').onclick=()=>A.menu();}
};
