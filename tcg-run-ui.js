/* Frente de Batalla TCG — Fase 2: pantallas de la aventura roguelike (inicio, mapa, combate, recompensas, tienda, descanso, eventos, fin). */
(function(){
const T=window.TCG,RUN=window.TCGRUN,U=window.TCGUI,$=id=>document.getElementById(id);
const {overlay,closeOv,cardEl,toast,ei,esc,nm,detail,sfx,SAVE,save}=U;const A=window.TCGANIM;
const LAST={lives:null,coins:null};
SAVE.runs=SAVE.runs||0;SAVE.runWins=SAVE.runWins||0;SAVE.bestFloor=SAVE.bestFloor||0;SAVE.bestScore=SAVE.bestScore||0;SAVE.runDiff=SAVE.runDiff==null?1:SAVE.runDiff;SAVE.runDeck=SAVE.runDeck||'fuego';
SAVE.stars=SAVE.stars||0;SAVE.up=SAVE.up||{};SAVE.ascMax=SAVE.ascMax||0;SAVE.runAsc=SAVE.runAsc||0;SAVE.album=SAVE.album||{o:{},s:{}};SAVE.album.o=SAVE.album.o||{};SAVE.album.s=SAVE.album.s||{};SAVE.albumClaim=SAVE.albumClaim||[];
let R=null;
/* ---------- álbum: cartas vistas y obtenidas ---------- */
const canonId=c=>T.canon[c.canon][0].id;
function mark(kind,ids){let ch=false;for(const id of ids){const c=T.DB[id];if(!c)continue;const k=canonId(c);if(kind==='o'&&!SAVE.album.o[k]){SAVE.album.o[k]=1;SAVE.album.s[k]=1;ch=true}else if(kind==='s'&&!SAVE.album.s[k]){SAVE.album.s[k]=1;ch=true}}if(ch)save()}
function scanAlbum(){if(!R)return;mark('o',R.deck);if(R.reward&&R.reward.cards)mark('s',R.reward.cards);if(R.shop&&R.shop.items)mark('s',R.shop.items.map(i=>i.id))}
const hearts=(l,m)=>'<span class="hearts">'+'♥'.repeat(l)+'<i>'+'♥'.repeat(Math.max(0,m-l))+'</i></span>';
const pName=id=>(T.PRESETS.find(p=>p.id===id)||{}).name||id;
const SK=s=>s<.55?'Novato':s<.75?'Hábil':s<.92?'Veterano':'Experto';
const TIERN=['','◆','◆◆','◆◆◆','◆◆◆◆'];
const tierOf=c=>RUN.tier(c);
function persist(){RUN.save(R);scanAlbum()}
const MU=t=>{try{window.TCGMUSIC&&TCGMUSIC.set(t)}catch(e){}},JG=k=>{try{window.TCGMUSIC&&TCGMUSIC.jingle(k)}catch(e){}};
const RL=id=>RUN.RELICS[id];
function relicInfo(id){const r=RL(id);if(r)toast(r.ic+' '+r.n+': '+r.d,3600)}
function perkInfo(k){const p=RUN.PERKS[k];if(p)toast(p.ic+' '+p.n+': '+p.d,3600)}
const relChips=(list,cls)=>(list||[]).map(id=>{const r=RL(id);return r?`<span class="rel ${cls||''}" onclick="TCGRUNUI.relicInfo('${id}')" title="${esc(r.n)}">${r.ic}</span>`:''}).join('');
const perkChips=list=>(list||[]).map(k=>{const p=RUN.PERKS[k];return p?`<span class="rel perk" onclick="TCGRUNUI.perkInfo('${k}')" title="${esc(p.n)}">${p.ic}</span>`:''}).join('');
const perkText=list=>(list||[]).map(k=>{const p=RUN.PERKS[k];return p?`<span class="pkt">${p.ic} <b>${esc(p.n)}</b>: ${esc(p.d)}</span>`:''}).join('');
const relCard=(id,price,extra)=>{const r=RL(id);return`<div class="rcard r${r.r}" data-rid="${id}"><div class="rci">${r.ic}</div><b>${esc(r.n)}</b><small>${esc(r.d)}</small>${price!=null?`<em>🪙 ${price}</em>`:''}${extra||''}</div>`};
const actTxt=()=>`Acto ${R.act||1}/${RUN.ACTS}`;
function resetBoard(){U.ui.G=null;U.ui.hook=null;$('board').innerHTML='';$('handwrap').style.display='none';$('turnTxt').textContent='Aventura · Frente de Batalla'}
function statusBar(){return`<div class="rbar"><span title="Vidas" id="rLives">${hearts(R.lives,R.maxLives)}</span><span title="Monedas">🪙 <b id="rCoins">${R.coins}</b></span><button class="fb" id="rDeck">🃏 Mazo (${R.deck.length})</button></div>${(R.relics||[]).length?`<div class="relrow">${relChips(R.relics)}</div>`:''}`}
/* anima cambios de vidas y monedas respecto a la última pantalla mostrada */
function animStatus(){if(!R)return;const c=$('rCoins'),l=$('rLives');
 if(LAST.coins!=null&&c&&R.coins!==LAST.coins){const from=LAST.coins;A.count(c,from,R.coins,700);c.classList.add('bump');if(R.coins>from)A.snd.gold()}
 if(LAST.lives!=null&&l&&R.lives<LAST.lives){const h=l.querySelector('.hearts');if(h)h.classList.add('lose');A.snd.heartLoss()}
 if(LAST.lives!=null&&l&&R.lives>LAST.lives){A.snd.heal();const h=l.querySelector('.hearts');if(h)h.classList.add('bump')}
 LAST.coins=R.coins;LAST.lives=R.lives}
function stagger(){document.querySelectorAll('.rgrid .rcol').forEach((e,i)=>e.style.setProperty('--i',i))}
function bindStatus(back){const b=$('rDeck');if(b)b.onclick=()=>deckList(back);animStatus();stagger()}
/* barra superior durante el combate */
let HUDL={lives:null,coins:null};
function hudHTML(){if(!R||R.stage!=='battle'||R.over)return'';const nd=RUN.node(R,R.cur);const e=nd&&nd.enemy;const bc=HUDL.coins!=null&&HUDL.coins!==R.coins?' bump':'',bl=HUDL.lives!=null&&HUDL.lives!==R.lives?' lose':'';HUDL={lives:R.lives,coins:R.coins};
 return`<span class="rh">${hearts(R.lives,R.maxLives).replace('class="hearts"','class="hearts'+bl+'"')}</span><span class="rh${bc}">🪙 <b>${R.coins}</b></span><span class="rh">🃏 ${R.deck.length}</span><span class="rh">A${R.act||1} · P<b>${nd?nd.f+1:'?'}</b>/${RUN.FLOORS}</span>${e?`<span class="rh">${e.kind==='boss'?'🏆':e.kind==='elite'?'👑':'⚔️'} ${esc(e.name)}</span>${perkChips(e.perks)}`:''}${relChips(R.relics,'hud')}`}
function livesHTML(){return R?hearts(R.lives,R.maxLives)+' &nbsp;🪙 '+R.coins+((R.relics||[]).length?'<div class="relrow">'+relChips(R.relics)+'</div>':''):''}
function cardTag(c,extra){return`<div class="rc"><div class="cc" data-c="${c.id}"></div><div class="rt">${TIERN[tierOf(c)]}</div>${extra||''}</div>`}
function fillCards(back){document.querySelectorAll('.cc').forEach(e=>{const c=T.DB[e.dataset.c];if(!c)return;const el=cardEl(c);el.onclick=ev=>{ev.stopPropagation();detail(c,back)};e.appendChild(el)})}
function groups(){const g=[];const seen={};R.deck.forEach((id,i)=>{if(seen[id]!=null){g[seen[id]].n++}else{seen[id]=g.length;g.push({id,i,n:1})}});
 return g.sort((a,b)=>{const A=T.DB[a.id],B=T.DB[b.id];return (A.cat===B.cat?0:A.cat==='Pokemon'?-1:1)||(A.tp||'').localeCompare(B.tp||'')||A.name.en.localeCompare(B.name.en)})}

/* ---------- inicio ---------- */
function home(){MU('menu');
 const saved=RUN.load();
 if(saved){R=saved;
  if(R.over){RUN.clear();R=null;return newScreen()}
  overlay(`<div class="logo">AVENTURA<small>ROGUELIKE TCG</small></div><p class="sub">Tienes una aventura en curso.<br>${esc(pName(R.preset))} · ${RUN.DIFF[R.diff].n} · ${actTxt()} · piso ${R.stats.floor%RUN.FLOORS+1}/${RUN.FLOORS}<br>${hearts(R.lives,R.maxLives)} · 🪙 ${R.coins} · 🃏 ${R.deck.length} · 🎁 ${(R.relics||[]).length}</p>
  <div class="col"><button class="btn" id="rc">▶ Continuar aventura</button><button class="btn red" id="rn">Abandonar y empezar otra</button><button class="btn ghost" id="rb">Volver</button></div>`);
  $('rc').onclick=()=>resume();$('rb').onclick=U.menu;
  $('rn').onclick=()=>{overlay(`<h2>¿Abandonar la aventura?</h2><p class="sub">Perderás todo el progreso de esta aventura.</p><div class="col"><button class="btn red" id="y">Sí, abandonar</button><button class="btn ghost" id="n">Cancelar</button></div>`);$('y').onclick=()=>{R.over='lose';finishRun(true,true)};$('n').onclick=home};
  return}
 newScreen()}
function newScreen(){let sel=SAVE.runDeck;let df=SAVE.runDiff;let asc=Math.min(SAVE.runAsc||0,SAVE.ascMax||0);
 const draw=()=>{const ds=T.PRESETS;overlay(`<h2>Nueva aventura</h2><p class="sub">Elige tu mazo inicial. Recorre 2 actos de ${RUN.FLOORS} pisos, mejora tu mazo con cartas reales y reliquias, y derrota al líder y al campeón.</p>
  <div class="decks">${ds.map(p=>{const d=T.buildPreset(p);const star=d.find(c=>c.cat==='Pokemon'&&c.ex)||d.find(c=>c.cat==='Pokemon'&&c.stg===2)||d[0];return`<div class="dk ${p.id===sel?'on':''}" data-id="${p.id}">${ei(p.type)}<div>${esc(p.name)}</div><div class="cardsm" data-c="${star.id}"></div></div>`}).join('')}</div>
  <div class="seg">${RUN.DIFF.map((d,i)=>`<button class="btn alt ${df===i?'':'ghost'}" data-d="${i}">${d.n}<br><small>${d.lives} vidas</small></button>`).join('')}</div>
  ${SAVE.ascMax>0?`<div class="seg" style="align-items:center"><button class="btn alt ghost" id="am">−</button><div class="sub" style="flex:3;margin:0;text-align:center"><b>Ascensión ${asc}</b><br><small>${esc(RUN.ASC[asc])}</small></div><button class="btn alt ghost" id="ap">+</button></div>`:''}
  <p class="sub" style="margin:2px 0 8px">⭐ ${SAVE.stars} · Aventuras ganadas ${SAVE.runWins}/${SAVE.runs} · mejor piso ${SAVE.bestFloor+(SAVE.bestFloor?1:0)||0}</p>
  <div class="col"><button class="btn" id="go">🗺 ¡Comenzar!</button><button class="btn alt" id="up">⭐ Mejoras permanentes</button><button class="btn ghost" id="dv">Ver lista del mazo</button><button class="btn ghost" id="bk">Volver</button></div>`);
  document.querySelectorAll('.cardsm').forEach(e=>e.appendChild(cardEl(T.DB[e.dataset.c])));
  document.querySelectorAll('.dk').forEach(e=>e.onclick=()=>{sel=e.dataset.id;SAVE.runDeck=sel;save();draw()});
  document.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>{df=+e.dataset.d;SAVE.runDiff=df;save();draw()});
  const am=$('am'),ap=$('ap');if(am)am.onclick=()=>{asc=Math.max(0,asc-1);SAVE.runAsc=asc;save();draw()};if(ap)ap.onclick=()=>{asc=Math.min(SAVE.ascMax,asc+1);SAVE.runAsc=asc;save();draw()};
  $('up').onclick=()=>upgrades(draw);
  $('go').onclick=()=>{R=RUN.newRun(sel,df,undefined,{up:SAVE.up,asc});SAVE.runs++;save();persist();resume()};$('bk').onclick=U.menu;$('dv').onclick=()=>U.deckView(T.PRESETS.find(p=>p.id===sel),draw)};draw()}

/* continúa según la etapa guardada */
function resume(){closeOv();resetBoard();
 switch(R.stage){case'battle':return enemyIntro();case'reward':return rewardScreen();case'shop':return shopScreen();case'rest':return restScreen();case'event':return eventScreen();case'end':return finishRun(false);case'act':return actScreen();default:return mapScreen()}}

/* ---------- mapa ---------- */
function mapScreen(){MU('map');R.stage='map';persist();closeOv();resetBoard();
 const H=RUN.FLOORS*64;const av=RUN.available(R);const avIds=new Set(av.map(n=>n.id));
 let lines='';for(const fl of R.map)for(const n of fl)for(const o of n.out){const m=RUN.node(R,o);const x1=(n.l+.5)*100,y1=H-(n.f*64+32),x2=(m.l+.5)*100,y2=H-(m.f*64+32);
  const hot=(R.pos===n.id||(R.pos==null&&false))&&avIds.has(o);const past=n.done&&m.done;lines+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${hot?'hot':past?'past':''}"/>`}
 let nodes='';for(const fl of R.map)for(const n of fl){const d=RUN.NODE[n.t];const isAv=avIds.has(n.id);
  const hint=n.enemy?`<span class="nt">${ei(n.enemy.type)}</span>`:'';
  nodes+=`<button class="mn ${n.t} ${n.done?'done':''} ${isAv?'av':''}" data-id="${n.id}" style="left:${(n.l+.5)*25}%;bottom:${n.f*64+10}px" title="${d.n}">${d.ic}${hint}</button>`}
 const cur=R.pos?RUN.node(R,R.pos).f+1:0;
 overlay(`${statusBar()}<h2 style="text-align:center;margin:4px 0">${actTxt()} · Piso ${Math.min(cur+1,RUN.FLOORS)} de ${RUN.FLOORS}${R.asc?` · <small>Asc ${R.asc}</small>`:''}</h2>
  <div class="mapw" id="mapw"><div class="map" style="height:${H}px"><svg viewBox="0 0 400 ${H}" preserveAspectRatio="none">${lines}</svg>${nodes}</div></div>
  <div class="leg"><span>⚔️ Combate</span><span>👑 Élite</span><span>🛒 Tienda</span><span>🏕️ Descanso</span><span>❓ Misterio</span><span>🏆 Líder</span><span>⚒️ Forja</span><span>🧰 Cofre</span></div>
  <div class="col" style="margin-top:8px"><button class="btn ghost" id="rx">Guardar y salir al menú</button></div>`,'mapov');
 bindStatus(mapScreen);
 const w=$('mapw');const tgt=document.querySelector('.mn.av');if(w&&tgt){w.scrollTop=Math.max(0,tgt.offsetTop-w.clientHeight/2)}else if(w)w.scrollTop=w.scrollHeight;
 document.querySelectorAll('.mn').forEach(b=>b.onclick=()=>{const n=RUN.node(R,b.dataset.id);
  if(!avIds.has(n.id)){toast(n.done?'Ya completado':'Aún no puedes ir allí',1100);return}
  A.snd.map();nodeConfirm(n)});
 $('rx').onclick=()=>{persist();U.menu()}}
function nodeConfirm(n){const d=RUN.NODE[n.t];
 if(n.enemy){const e=n.enemy;overlay(`<h2>${d.ic} ${esc(d.n)}</h2><p class="sub"><b>${esc(e.name)}</b><br>Mazo ${ei(e.type)} ${esc(e.deck)}<br>Nivel: ${SK(e.skill)}${e.hpd?` · ${e.hpd>0?'+':''}${e.hpd} PS a sus Pokémon`:''}${(e.perks||[]).length?'<br>'+perkText(e.perks):''}</p><div class="col"><button class="btn" id="go">Ir</button><button class="btn ghost" id="bk">Volver al mapa</button></div>`);
  $('go').onclick=()=>{RUN.enter(R,n.id);persist();closeOv();enemyIntro()};$('bk').onclick=mapScreen;return}
 RUN.enter(R,n.id);persist();closeOv();
 ({shop:shopScreen,rest:restScreen,event:eventScreen,forge:eventScreen,chest:eventScreen})[n.t]()}

/* ---------- combate ---------- */
function enemyIntro(){closeOv();resetBoard();const nd=RUN.node(R,R.cur);const e=nd.enemy;
 overlay(`<div class="logo" style="font-size:26px">${e.kind==='boss'?'🏆 ':e.kind==='elite'?'👑 ':'⚔️ '}${esc(e.name)}<small>${esc(e.deck)}</small></div>
  <p class="sub">${ei(e.type)} Nivel ${SK(e.skill)}${e.hpd?` · ${e.hpd>0?'+':''}${e.hpd} PS a sus Pokémon`:''}${(e.perks||[]).length?'<br>'+perkText(e.perks):''}<br>Tu mazo: ${R.deck.length} cartas · ${hearts(R.lives,R.maxLives)}${(R.relics||[]).length?'<div class="relrow">'+relChips(R.relics)+'</div>':''}${e.kind==='boss'?'<br><b>Si pierdes, repites el combate perdiendo 1 vida.</b>':''}</p>
  <div class="col"><button class="btn" id="go">⚔ ¡Combatir!</button><button class="btn ghost" id="dk">Ver mi mazo</button></div>`);
 $('go').onclick=()=>fight();$('dk').onclick=()=>deckList(enemyIntro)}
function fight(){const spec=RUN.battleSpec(R);MU(spec.kind==='boss'?'boss':'battle');persist();mark('s',RUN.enemyDeck(spec).map(c=>c.id));
 HUDL={lives:R.lives,coins:R.coins};U.startBattle({mine:RUN.myDeck(R),opp:RUN.enemyDeck(spec),mods:spec.mods,opName:spec.name+' · '+spec.deck,skill:spec.skill,deckId:R.preset,vs:{kind:spec.kind,type:spec.type,name:spec.name,deck:spec.deck,level:SK(spec.skill),hpd:spec.hpd,perks:spec.perks||[],relics:R.relics||[]},
  hook:(G,abandon)=>battleEnd(G,spec,abandon)})}
function battleEnd(G,spec,abandon){const w=G.winner;if(!abandon)JG(w===0?'win':w===1?'lose':'');const res=RUN.battleDone(R,w,spec);persist();
 const head=w===0?'¡VICTORIA!':w===1?'DERROTA':'EMPATE';
 const info=`Puntos: tú ${G.p[0].pts} – ${G.p[1].pts} · ${G.turn} turnos`;
 if(res.act)return actScreen(head,info);
 if(res.over==='win')return finishRun(false);
 if(res.over==='lose')return finishRun(false);
 if(res.reward)return R.reward.relics&&R.reward.relics.length&&!R.reward.relicTaken?relicReward(head,info):rewardScreen(head,info);
 if(w===1)A.snd.heartLoss();overlay(`<div class="logo">${head}</div><p class="sub">${info}<br>${res.draw?(res.retry?'Empate contra el líder: repites el combate sin perder vidas.':'Empate: sin carta de recompensa. +'+res.coins+' 🪙'):res.retry?`Pierdes 1 vida. <b>El líder te espera: repites el combate.</b>`:'Pierdes 1 vida y sigues adelante sin recompensa.'}<br>${hearts(R.lives,R.maxLives)}</p><div class="col"><button class="btn" id="ct">Continuar</button></div>`);
 $('ct').onclick=()=>{closeOv();res.retry?enemyIntro():mapScreen()}}

/* ---------- reliquias: botín de élite y fin de acto ---------- */
function relicPick(list,btnTxt,cb){document.querySelectorAll('[data-rl]').forEach(b=>b.onclick=async()=>{document.querySelectorAll('[data-rl]').forEach(x=>x.style.pointerEvents='none');
 const id=b.dataset.rl;const card=b.closest('.rcol').querySelector('.rcard');if(card){card.classList.add('got');A.snd.win();A.glow&&0}await new Promise(r=>setTimeout(r,A.dur?A.dur(650):650));cb(id)})}
function relicReward(head,info){MU('map');resetBoard();closeOv();const r=R.reward;
 overlay(`${head?`<div class="logo" style="font-size:28px">${head}</div><p class="sub">${info||''}</p>`:''}${statusBar()}<h2 style="text-align:center">🎁 Elige una reliquia</h2><p class="sub">Botín de élite: las reliquias son permanentes durante toda la aventura.</p>
  <div class="rgrid">${r.relics.map(id=>`<div class="rcol">${relCard(id)}<button class="btn" data-rl="${id}">Llevármela</button></div>`).join('')}</div>`);
 bindStatus(()=>relicReward(head,info));
 relicPick(r.relics,'',id=>{RUN.takeRelic(R,id);persist();toast('Reliquia obtenida',1300);rewardScreen()})}
function actScreen(head,info){MU('map');resetBoard();closeOv();const a=R.actInfo;
 overlay(`${head?`<div class="logo" style="font-size:28px">${head}</div><p class="sub">${info||''}</p>`:''}<div class="logo" style="font-size:24px">🏆 ¡ACTO ${R.act||1} SUPERADO!<small>+${a.coins} 🪙 · recuperas todas tus vidas</small></div>
  <p class="sub">Elige una reliquia para el Acto ${(R.act||1)+1}. Los rivales serán más fuertes y los campeones traen rasgos especiales.</p>
  <div class="rgrid">${a.relics.map(id=>`<div class="rcol">${relCard(id)}<button class="btn" data-rl="${id}">Llevármela</button></div>`).join('')}</div>`);
 A.snd.win();A.confetti&&A.confetti();
 relicPick(a.relics,'',id=>{RUN.nextAct(R,id);persist();toast('¡Comienza el Acto '+R.act+'!',1600);mapScreen()})}

/* ---------- recompensa ---------- */
function rewardScreen(head,info){MU('map');resetBoard();closeOv();const r=R.reward;if(!r){return mapScreen()}
 const back=()=>rewardScreen();
 overlay(`${head?`<div class="logo" style="font-size:28px">${head}</div><p class="sub">${info||''}</p>`:''}${statusBar()}<h2 style="text-align:center">Elige una carta</h2><p class="sub">+${r.coins} 🪙 ganadas. Toca una carta para verla.</p>
  <div class="rgrid">${r.cards.map((id,i)=>`<div class="rcol">${cardTag(T.DB[id])}<button class="btn" data-i="${i}">Elegir</button></div>`).join('')}</div>
  <div class="col" style="margin-top:8px"><button class="btn ghost" id="sk">Saltar (+10 🪙)</button></div>`);
 fillCards(back);bindStatus(back);
 document.querySelectorAll('[data-i]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.i;document.querySelectorAll('[data-i]').forEach(x=>x.style.pointerEvents='none');const src=b.parentElement.querySelector('.card');const fromR=A.rc(src),toR=A.rc($('rDeck'));
  if(src)src.style.visibility='hidden';A.snd.buy();if(fromR&&toR)await A.fly({from:fromR,to:toR,w:fromR.width*.6,h:fromR.height*.6,html:'<div style="width:100%;height:100%;border-radius:6px;background:linear-gradient(135deg,#ffd34a,#c98a00);box-shadow:0 0 18px #ffd34a"></div>',dur:600,arc:90,trail:'#ffd34a',endScale:.3,rot:20});
  RUN.takeCard(R,i);persist();toast('Carta añadida al mazo',1200);mapScreen()});
 $('sk').onclick=()=>{RUN.takeCard(R,-1);persist();mapScreen()}}

/* ---------- tienda ---------- */
function shopScreen(){MU('shop');resetBoard();closeOv();const s=R.shop;
 const redo=()=>shopScreen();
 overlay(`${statusBar()}<h2 style="text-align:center">🛒 Tienda</h2><p class="sub">Compra cartas y reliquias, cura una vida o quita cartas flojas.${RUN.has(R,'disc')?' <b>💳 −25%</b>':''}</p>
  <div class="rgrid s5">${s.items.map((it,i)=>{const c=T.DB[it.id],pr=RUN.itemPrice(R,it);return`<div class="rcol ${it.sold?'sold':''}">${cardTag(c)}<button class="btn ${it.sold||R.coins<pr?'dis':''}" data-b="${i}">${it.sold?'Vendida':'🪙 '+pr}</button></div>`}).join('')}</div>
  ${s.relic?`<div class="rcol relshop ${s.relic.sold?'sold':''}" style="margin-top:8px">${relCard(s.relic.id)}<button class="btn ${s.relic.sold||R.coins<RUN.relicPrice(R,s.relic)?'dis':''}" id="sbr">${s.relic.sold?'Vendida':'🎁 Reliquia · 🪙 '+RUN.relicPrice(R,s.relic)}</button></div>`:''}
  <div class="col" style="margin-top:8px"><button class="btn alt ${s.mutUsed||R.coins<RUN.mutPrice(R)?'dis':''}" id="sm">🧬 Mutar un Pokémon · 🪙 ${RUN.mutPrice(R)}${s.mutUsed?' (usado)':''}</button><button class="btn alt ${s.healUsed||R.lives>=R.maxLives||R.coins<RUN.healPrice(R)?'dis':''}" id="sh">♥ Curar 1 vida · 🪙 ${RUN.healPrice(R)}</button>
  <button class="btn alt ${s.removeUsed||R.coins<RUN.removePrice(R)||R.deck.length<=RUN.MINDECK?'dis':''}" id="sr">🗑 Quitar una carta · 🪙 ${RUN.removePrice(R)}</button><button class="btn" id="sl">Salir de la tienda</button></div>`);
 fillCards(redo);bindStatus(redo);
 document.querySelectorAll('[data-b]').forEach(b=>b.onclick=async()=>{const src=b.parentElement.querySelector('.card');const fromR=A.rc(src),toR=A.rc($('rDeck'));const r=RUN.buy(R,+b.dataset.b);if(!r.ok)return toast(r.why,1200);A.snd.buy();persist();
  if(fromR&&toR){document.querySelectorAll('[data-b]').forEach(x=>x.style.pointerEvents='none');await A.fly({from:fromR,to:toR,w:fromR.width*.6,h:fromR.height*.6,html:'<div style="width:100%;height:100%;border-radius:6px;background:linear-gradient(135deg,#ffd34a,#c98a00);box-shadow:0 0 18px #ffd34a"></div>',dur:560,arc:80,trail:'#ffd34a',endScale:.3,rot:15})}
  redo()});
 const sbr=$('sbr');if(sbr)sbr.onclick=()=>{const r=RUN.buyRelic(R);if(!r.ok)return toast(r.why,1200);A.snd.buy();persist();toast('¡Reliquia obtenida!',1400);redo()};
 $('sm').onclick=()=>{if(s.mutUsed)return toast('Ya usado',1000);if(R.coins<RUN.mutPrice(R))return toast('Monedas insuficientes',1200);mutFlow(s,(idx,code)=>{const r=RUN.buyMut(R,idx,code);persist();if(!r.ok)toast(r.why,1400);else toast('¡Mutación aplicada!',1400);redo()},redo)};
 $('sh').onclick=()=>{const r=RUN.buyHeal(R);if(!r.ok)return toast(r.why,1200);sfx.heal();persist();redo()};
 $('sr').onclick=()=>{if(s.removeUsed)return toast('Ya lo usaste',1100);if(R.coins<RUN.removePrice(R))return toast('Monedas insuficientes',1200);if(R.deck.length<=RUN.MINDECK)return toast('Mínimo '+RUN.MINDECK+' cartas',1300);
  pickFromDeck('Quitar una carta del mazo',()=>true,redo,idx=>{const r=RUN.buyRemove(R,idx);if(!r.ok)toast(r.why,1200);else sfx.card();persist();redo()})};
 $('sl').onclick=()=>{RUN.leave(R);persist();mapScreen()}}

/* ---------- descanso ---------- */
function restScreen(){MU('rest');resetBoard();closeOv();const evo=RUN.evolveOptions(R);const full=R.lives>=R.maxLives;
 overlay(`${statusBar()}<h2 style="text-align:center">🏕️ Descanso</h2><p class="sub">Elige una opción para esta parada.</p>
  <div class="col"><button class="btn" id="r1">♥ ${full?'Descansar (+20 🪙, vidas al máximo)':'Descansar: recuperas 1 vida'}</button>
  <button class="btn alt ${R.deck.length<=RUN.MINDECK?'dis':''}" id="r2">🗑 Quitar una carta del mazo</button>
  <button class="btn alt ${evo.length?'':'dis'}" id="r3">✨ Entrenar: evolucionar un Pokémon del mazo${evo.length?'':' (ninguno puede)'}</button></div>`);
 bindStatus(restScreen);
 $('r1').onclick=()=>{RUN.restHeal(R);sfx.heal();persist();mapScreen()};
 $('r2').onclick=()=>pickFromDeck('Quitar una carta del mazo',()=>true,restScreen,idx=>{const r=RUN.restRemove(R,idx);if(!r.ok)return toast(r.why,1300);persist();mapScreen()});
 $('r3').onclick=()=>{if(!evo.length)return;const ok=new Set(evo.map(o=>o.i));
  pickFromDeck('¿Qué Pokémon entrenar?',(c,i)=>ok.has(i),restScreen,idx=>{const o=evo.find(x=>x.i===idx);
   const choose=id=>{const r=RUN.restTrain(R,idx,id);if(!r.ok)return toast(r.why||'No válido',1300);sfx.win();persist();toast('¡Evolución!',1300);mapScreen()};
   if(o.to.length===1)return choose(o.to[0]);
   overlay(`<h2>Elige la evolución</h2><div class="rgrid">${o.to.map(id=>`<div class="rcol">${cardTag(T.DB[id])}<button class="btn" data-e="${id}">Elegir</button></div>`).join('')}</div><div class="col" style="margin-top:8px"><button class="btn ghost" id="bk">Volver</button></div>`);
   fillCards(restScreen);document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>choose(b.dataset.e));$('bk').onclick=restScreen},true)}}

/* ---------- eventos ---------- */
function eventScreen(){MU('event');resetBoard();closeOv();const e=R.evt,def=RUN.EVENTS[e.id];
 if(e.res){overlay(`${statusBar()}<h2 style="text-align:center">${esc(def.t)}</h2><p class="sub">${esc(e.res)}</p>${e.relic&&(R.relics||[]).includes(e.relic)&&(e.id==='shrine'||e.id==='merchant'||e.chestRelic)?`<div class="rgrid"><div class="rcol">${relCard(e.relic)}</div></div>`:''}${e.card?`<div class="rgrid"><div class="rcol">${cardTag(T.DB[e.card])}</div></div>`:''}<div class="col" style="margin-top:8px"><button class="btn" id="ct">Continuar</button></div>`);
  fillCards(eventScreen);bindStatus(eventScreen);$('ct').onclick=()=>{RUN.eventLeave(R);persist();mapScreen()};return}
 overlay(`${statusBar()}<h2 style="text-align:center">${e.id==='forge'?'⚒️':e.id==='chest'?'🧰':'❓'} ${esc(def.t)}</h2><p class="sub">${esc(def.d)}</p>${e.relic&&(e.id==='shrine'||e.id==='merchant')?`<div class="rgrid"><div class="rcol">${relCard(e.relic)}</div></div>`:''}<div class="col">${def.ch.map((c,i)=>`<button class="btn ${c.need&&R.coins<c.need?'dis':''}" data-k="${c.k}">${esc(c.t)}</button>`).join('')}</div>`);
 bindStatus(eventScreen);
 document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;
  const run=arg=>{const r=RUN.eventChoice(R,k,arg);persist();
   if(!r.ok&&r.need==='deck'){return deckNeed(k)}
   if(!r.ok){toast(r.why||'No se puede',1300);return eventScreen()}
   if(r.battle){return enemyIntro()}
   eventScreen()};
  if(k==='remove'||k==='dup'||k==='trade'||k==='swap')return deckNeed(k);
  if(k==='mutate')return mutFlow(R.evt,(idx,code)=>{const r=RUN.eventChoice(R,'mutate',idx,code);persist();if(!r.ok)toast(r.why||'No válido',1300);else{A.snd.win();}eventScreen()},eventScreen);
  if(k==='train')return trainEvent();
  run()})}
function trainEvent(){const evo=RUN.evolveOptions(R);if(!evo.length){toast('Nada que evolucionar',1300);return eventScreen()}const ok=new Set(evo.map(o=>o.i));
 pickFromDeck('¿Qué Pokémon despierta el sabio?',(c,i)=>ok.has(i),eventScreen,idx=>{const o=evo.find(x=>x.i===idx);
  const go=id=>{const r=RUN.eventChoice(R,'train',idx,id);persist();if(!r.ok)toast(r.why||'No válido',1300);else{sfx.win();}eventScreen()};
  if(o.to.length===1)return go(o.to[0]);
  overlay(`<h2>Elige la evolución</h2><div class="rgrid">${o.to.map(id=>`<div class="rcol">${cardTag(T.DB[id])}<button class="btn" data-e="${id}">Elegir</button></div>`).join('')}</div><div class="col" style="margin-top:8px"><button class="btn ghost" id="bk">Volver</button></div>`);
  fillCards(eventScreen);document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>go(b.dataset.e));$('bk').onclick=eventScreen},true)}
function deckNeed(k){const t={remove:'Quitar una carta',dup:'Copiar una carta',trade:'Intercambiar una carta',swap:'Cambiar una carta por otra mejor'}[k];
 const filt=k==='dup'?c=>RUN.copies(R,c)<RUN.MAXCOPY:()=>true;
 pickFromDeck(t,filt,eventScreen,idx=>{const r=RUN.eventChoice(R,k,idx);persist();if(!r.ok)toast(r.why||'No se puede',1400);eventScreen()})}

/* ---------- mutaciones ---------- */
const mutTxt=m=>[...(m||'')].map(k=>RUN.MUTS[k]?RUN.MUTS[k].ic+' '+RUN.MUTS[k].n:'').join(', ');
function mutFlow(store,apply,back){
 pickFromDeck('¿Qué Pokémon quieres mutar?',(c,i)=>RUN.canMutate(R,i),back,idx=>{const opts=RUN.mutOptions(R,idx,store);persist();const c=T.DB[R.deck[idx]];
  if(!opts.length){toast('Sin mutaciones posibles',1300);return back()}
  overlay(`<h2>🧬 Elige la mutación</h2><p class="sub">${esc(c.name.es||c.name.en)}${c.mut?' · ya tiene: '+esc(mutTxt(c.mut)):''}. Máximo 2 mutaciones por carta; es permanente.</p>
   <div class="rgrid" style="margin-bottom:8px"><div class="rcol">${cardTag(c)}</div></div>
   <div class="ups">${opts.map(k=>`<div class="upr"><div class="upi">${RUN.MUTS[k].ic}</div><div class="upd"><b>${esc(RUN.MUTS[k].n)}</b><br><small>${esc(RUN.MUTS[k].d)}</small></div><button class="btn" data-m="${k}">Mutar</button></div>`).join('')}</div>
   <div class="col" style="margin-top:8px"><button class="btn ghost" id="bk">Volver</button></div>`);
  fillCards(back);document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-m]').forEach(x=>x.style.pointerEvents='none');A.snd.win();apply(idx,b.dataset.m)});$('bk').onclick=back})}

/* ---------- mazo ---------- */
function deckList(back){const g=groups();
 overlay(`<h2>Tu mazo · ${R.deck.length} cartas</h2><p class="sub">Máx. ${RUN.MAXCOPY} copias por nombre · mínimo ${RUN.MINDECK} cartas.</p><div class="coll">${g.map(x=>`<div style="position:relative"><div class="cc" data-c="${x.id}"></div><b class="cnt">×${x.n}</b></div>`).join('')}</div><div style="margin-top:10px"><button class="btn ghost" id="bk">Volver</button></div>`);
 fillCards(()=>deckList(back));$('bk').onclick=back}
function pickFromDeck(title,filt,back,cb,single){const g=groups().filter(x=>filt(T.DB[x.id],x.i));
 overlay(`<h2>${esc(title)}</h2><p class="sub">(pulsa «Elegir» bajo la carta; toca la imagen para verla).</p><div class="rgrid s5">${g.map(x=>`<div class="rcol"><div style="position:relative">${cardTag(T.DB[x.id])}<b class="cnt">×${x.n}</b></div><button class="btn alt" data-p="${x.i}">Elegir</button></div>`).join('')}</div><div style="margin-top:10px"><button class="btn ghost" id="bk">Volver</button></div>`);
 fillCards(()=>pickFromDeck(title,filt,back,cb,single));
 document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{closeOv();cb(+b.dataset.p)});$('bk').onclick=back}

/* ---------- mejoras permanentes (estrellas) ---------- */
function upgrades(back){const draw=()=>{overlay(`<h2>⭐ Mejoras permanentes</h2><p class="sub">Ganas estrellas al terminar cada aventura (más si ganas o subes de ascensión). Tienes <b>${SAVE.stars} ⭐</b>.</p>
  <div class="ups">${Object.keys(RUN.UPS).map(k=>{const u=RUN.UPS[k],l=SAVE.up[k]||0,mx=l>=u.max,c=u.cost[l];return`<div class="upr"><div class="upi">${u.ic}</div><div class="upd"><b>${esc(u.n)}</b> <span class="pips">${'●'.repeat(l)}${'○'.repeat(u.max-l)}</span><br><small>${esc(l?u.d(l):u.d(1))}${!mx&&l?'<br>Siguiente: '+esc(u.d(l+1)):''}</small></div><button class="btn ${mx||SAVE.stars<c?'dis':''}" data-u="${k}">${mx?'Máx.':c+' ⭐'}</button></div>`}).join('')}</div>
  <div class="col" style="margin-top:8px"><button class="btn ghost" id="bk">Volver</button></div>`);
  document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const k=b.dataset.u,u=RUN.UPS[k],l=SAVE.up[k]||0;if(l>=u.max)return;const c=u.cost[l];if(SAVE.stars<c)return toast('Te faltan estrellas',1200);
   SAVE.stars-=c;SAVE.up[k]=l+1;save();A.snd.buy();draw()});
  $('bk').onclick=back||U.menu};draw()}

/* ---------- álbum de cartas ---------- */
const ALB={all:null,page:1};
function albumStats(){const all=T.canonCards().filter(T.playable);let o=0,sn=0;for(const c of all){if(SAVE.album.o[c.canon&&canonId(c)])o++;else if(SAVE.album.s[canonId(c)])sn++}return{all,o,sn,total:all.length}}
function album(filt){filt=filt||{st:'all',t:'all',k:'all',q:'',n:60};const S=albumStats();const pct=S.o/S.total;
 const ms=RUN.ALBUM_MS.map(([p,st])=>({p,st,ok:pct>=p-1e-9,got:SAVE.albumClaim.includes(p)}));const claim=ms.filter(m=>m.ok&&!m.got);
 const state=c=>SAVE.album.o[canonId(c)]?'o':SAVE.album.s[canonId(c)]?'s':'u';
 const list=S.all.filter(c=>{const s=state(c);return(filt.st==='all'||filt.st===s)&&(filt.t==='all'||c.tp===filt.t)&&(filt.k==='all'||(filt.k==='pk'?c.cat==='Pokemon':c.cat==='Trainer'))&&(!filt.q||(s!=='u'&&(nm(c).toLowerCase().includes(filt.q.toLowerCase())||c.name.en.toLowerCase().includes(filt.q.toLowerCase()))))}).sort((a,b)=>a.set.localeCompare(b.set)||a.n-b.n);
 const show=list.slice(0,filt.n);
 overlay(`<h2>📚 Álbum · ${S.o}/${S.total}</h2><div class="albbar"><i style="width:${(pct*100).toFixed(1)}%"></i></div>
  <p class="sub" style="margin:4px 0">Descubre cartas al tenerlas en tu mazo (✔), verlas en ofertas o en mazos rivales (👁). Metas: ${ms.map(m=>`<span class="ms ${m.got?'got':m.ok?'ok':''}">${Math.round(m.p*100)}% → ${m.st}⭐</span>`).join(' ')}</p>
  ${claim.length?`<div class="col"><button class="btn" id="cl">🎁 Reclamar ${claim.reduce((a,m)=>a+m.st,0)} ⭐</button></div>`:''}
  <input class="s" id="q" placeholder="Buscar por nombre…" value="${esc(filt.q)}"><div class="filters">${[['all','Todas'],['o','✔ Obtenidas'],['s','👁 Vistas'],['u','? Por descubrir']].map(([k,n])=>`<button class="fb ${filt.st===k?'on':''}" data-st="${k}">${n}</button>`).join('')}</div>
  <div class="filters">${['all','G','R','W','L','P','F','D','M','N','C'].map(t=>`<button class="fb ${filt.t===t?'on':''}" data-t="${t}">${t==='all'?'Todos':ei(t)}</button>`).join('')}<button class="fb ${filt.k==='pk'?'on':''}" data-k="pk">Pokémon</button><button class="fb ${filt.k==='tr'?'on':''}" data-k="tr">Entrenador</button></div>
  <div class="coll">${show.map(c=>{const s=state(c);return s==='u'?`<div class="cc unk"><span>?</span></div>`:`<div class="cc ${s==='s'?'seen':''}" data-c="${c.id}"></div>`}).join('')}</div>
  ${list.length>show.length?`<div class="col" style="margin-top:6px"><button class="btn alt" id="mo">Ver más (${show.length}/${list.length})</button></div>`:`<div class="sub">${list.length} cartas</div>`}<div style="margin-top:10px"><button class="btn ghost" id="b3">Volver</button></div>`);
 document.querySelectorAll('.cc[data-c]').forEach(e=>{const c=T.DB[e.dataset.c];const el=cardEl(c);el.onclick=()=>detail(c,()=>album(filt));e.appendChild(el)});
 document.querySelectorAll('[data-st]').forEach(e=>e.onclick=()=>{filt.st=e.dataset.st;filt.n=60;album(filt)});
 document.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{filt.t=e.dataset.t;filt.n=60;album(filt)});
 document.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{filt.k=filt.k===e.dataset.k?'all':e.dataset.k;filt.n=60;album(filt)});
 const cl=$('cl');if(cl)cl.onclick=()=>{for(const m of claim){SAVE.albumClaim.push(m.p);SAVE.stars+=m.st}save();A.snd.win();toast('+'+claim.reduce((a,m)=>a+m.st,0)+' ⭐',1500);album(filt)};
 const mo=$('mo');if(mo)mo.onclick=()=>{filt.n+=60;album(filt)};
 $('q').oninput=e=>{filt.q=e.target.value;clearTimeout(album.h);album.h=setTimeout(()=>{album(filt);const q=$('q');q.focus();q.setSelectionRange(99,99)},250)};$('b3').onclick=U.menu}

/* ---------- fin de la aventura ---------- */
function finishRun(silent,abandon){closeOv();resetBoard();const won=R.over==='win';MU('menu');if(!abandon&&!silent)JG(won?'win':'lose');
 const sc=RUN.score(R);if(!R.counted){R.counted=1;R.starsGot=RUN.starsFor(R);SAVE.stars+=R.starsGot;if(won)SAVE.ascMax=Math.max(SAVE.ascMax,Math.min(RUN.MAXASC,(R.asc||0)+1));SAVE.bestFloor=Math.max(SAVE.bestFloor,R.stats.floor);SAVE.bestScore=Math.max(SAVE.bestScore,sc);if(won)SAVE.runWins++;save();RUN.clear()}
 if(abandon){R=null;return U.menu()}
 overlay(`<div class="logo">${won?'¡CAMPEÓN!':'FIN DE LA AVENTURA'}</div><p class="sub">${won?`Derrotaste al ${esc(RUN.node(R,R.map[RUN.FLOORS-1][0].id).enemy.name)} y completaste los 2 actos.`:'Te quedaste sin vidas.'}<br>Acto ${R.act||1} · piso ${R.stats.floor%RUN.FLOORS+1}/${RUN.FLOORS} · ${(R.relics||[]).length} reliquias · victorias ${R.stats.wins} · élites ${R.stats.elites}<br>Cartas añadidas ${R.stats.cards} · mazo final ${R.deck.length} · 🪙 ${R.stats.gold} ganadas<br><b>Puntuación ${sc}</b> (récord ${SAVE.bestScore})<br><b>+${R.starsGot||0} ⭐</b> (total ${SAVE.stars})${won&&(R.asc||0)<RUN.MAXASC?`<br>🔓 ¡Ascensión ${Math.min(RUN.MAXASC,(R.asc||0)+1)} desbloqueada!`:''}</p>
  <div class="col"><button class="btn" id="n1">🗺 Nueva aventura</button><button class="btn alt" id="n2">Ver mi mazo final</button><button class="btn ghost" id="n3">Menú</button></div>`);
 if(won){A.snd.win();A.confetti()}else A.snd.lose();
 $('n1').onclick=()=>{R=null;newScreen()};$('n2').onclick=()=>deckList(()=>finishRun(true));$('n3').onclick=()=>{R=null;U.menu()}}

window.TCGRUNUI={album,upgrades,albumStats,mark,relicInfo,perkInfo,relChips,perkChips,hudHTML,livesHTML,home,resume,get run(){return R},set run(v){R=v}};
if(U.menu&&!U.ui.G&&document.getElementById('mColl'))U.menu();
})();
