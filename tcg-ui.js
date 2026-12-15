/* Frente de Batalla TCG — interfaz: menú, mazos, colección, tablero, animaciones y turno de la IA. */
(function(){
const T=window.TCG,AI=window.TCGAI,$=id=>document.getElementById(id);
T.prep(window.TCG_CARDS);
const TC=T.TCOL,TN=T.TN;
const SAVEK='fbTcg1';
let SAVE={wins:0,losses:0,draws:0,diff:1,deck:'fuego',best:0};
try{Object.assign(SAVE,JSON.parse(localStorage.getItem(SAVEK)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(SAVEK,JSON.stringify(SAVE))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const nm=c=>c.name.es||c.name.en;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SYMN={'{G}':'G','{R}':'R','{W}':'W','{L}':'L','{P}':'P','{F}':'F','{D}':'D','{M}':'M','{N}':'N','{C}':'C'};
const ELET={G:'🌿',R:'🔥',W:'💧',L:'⚡',P:'🔮',F:'👊',D:'🌙',M:'⚙️',N:'🐉',C:'⭐'};
const ei=(t,x)=>`<span class="ei" style="background:${TC[t]||'#999'}${x?';'+x:''}" title="${TN[t]||''}">${ELET[t]||'?'}</span>`;
const cost=a=>`<span class="cost">${a.map(t=>ei(t)).join('')}</span>`;
const txt=s=>esc(s||'').replace(/\{(\w)\}/g,(m,t)=>ei(t)).replace(/\n/g,'<br>');
/* ---------- sonido ---------- */
let AC=null,SND=true;
function beep(f,d,v,type,sl){if(!SND)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.value=f;if(sl)o.frequency.linearRampToValueAtTime(Math.max(40,f+sl),AC.currentTime+d);g.gain.value=v||.04;g.gain.linearRampToValueAtTime(0,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const sfx={hit:()=>{beep(180,.12,.06,'sawtooth',-80)},weak:()=>{beep(320,.15,.06,'square',-150)},heal:()=>beep(660,.2,.04,'triangle',300),ko:()=>beep(120,.4,.07,'sawtooth',-90),card:()=>beep(520,.05,.03,'triangle'),coin:()=>beep(900,.1,.04,'triangle',400),en:()=>beep(740,.1,.04,'sine',200),win:()=>{beep(520,.15,.05,'triangle',200);setTimeout(()=>beep(780,.25,.05,'triangle',300),140)}};

/* ---------- imágenes de cartas ---------- */
const SETID={A1:'A1',A1a:'A1a',PA:'P-A'};
function imgUrls(c){const s=SETID[c.set]||c.set,n=String(c.n).padStart(3,'0');return['https://assets.tcgdex.net/es/tcgp/'+s+'/'+n+'/high.webp','https://assets.tcgdex.net/en/tcgp/'+s+'/'+n+'/high.webp']}
function fallbackCard(c){
 const t=c.tp||'C',col=TC[t]||'#ccc';const d=document.createElement('div');d.className='cf';d.style.setProperty('--c1',col);d.style.setProperty('--c2','#f4efe0');
 if(c.cat==='Pokemon'){d.innerHTML=`<div class="h"><b>${esc(nm(c))}</b><span>${c.hp} PS</span></div><div class="art">${ELET[t]}</div>`+c.atk.map(a=>`<div class="a">${cost(a.cs)} <b>${esc(a.name.es||a.name.en)}</b> ${esc(a.dmg||'')}</div>`).join('')+(c.ab&&c.ab.length?c.abil.map(a=>`<div class="a">✦ ${esc(a.name.es||a.name.en)}</div>`).join(''):'')+`<div class="ft"><span>${c.wk?'Deb. '+ei(c.wk):''}</span><span>Ret. ${c.retreat}</span></div>`}
 else{d.innerHTML=`<div class="h"><b>${esc(nm(c))}</b></div><div class="art">${c.trainer==='Supporter'?'🧑':c.fossil?'🦴':'🎒'}</div><div class="a">${esc(c.trainer||'')}</div><div class="a" style="font-size:.9em">${txt(c.eff.es||c.eff.en)}</div>`}
 return d}
function cardEl(c){const el=document.createElement('div');el.className='card';const urls=imgUrls(c);let i=0;
 const im=document.createElement('img');im.alt=nm(c);im.draggable=false;
 im.onerror=()=>{i++;if(i<urls.length)im.src=urls[i];else{im.remove();el.appendChild(fallbackCard(c))}};im.src=urls[0];el.appendChild(im);return el}
function backEl(){const e=document.createElement('div');e.className='card';e.style.background='linear-gradient(135deg,#c33,#7a1c1c)';return e}

/* ---------- estado de la UI ---------- */
const ui={G:null,deck:null,oppDeck:null,sel:null,tm:null,busy:false,logOpen:false,skill:1,setup:null,over:false,lastEv:[]};
const ME=0,OP=1;
const root=$('board');
function toast(s,ms){const t=document.createElement('div');t.className='toast';t.textContent=s;$('toasts').appendChild(t);setTimeout(()=>t.remove(),ms||1600)}
function overlay(html,cls){closeOv();const o=document.createElement('div');o.className='ov '+(cls||'');o.id='ov';o.innerHTML=`<div class="panel">${html}</div>`;document.body.appendChild(o);return o}
function closeOv(){const o=$('ov');if(o)o.remove()}
function closeSheet(){const s=$('sheet');if(s)s.remove();ui.sel=null}

/* ---------- menús ---------- */
function menu(){ui.G=null;$('handwrap').style.display='none';root.innerHTML='';closeSheet();$('turnTxt').textContent='Frente de Batalla · TCG';
 overlay(`<div class="logo">TCG<small>FRENTE DE BATALLA</small></div><p class="sub">Combate de cartas estilo Pokémon TCG Pocket con cartas reales.<br>Fase 2 · aventura roguelike</p>
 <div class="col"><button class="btn" id="mRun" style="background:linear-gradient(#f0b429,#c47f0a);box-shadow:0 3px 0 #6b4300">🗺 Aventura roguelike${window.TCGRUN&&window.TCGRUN.load()?' (continuar)':''}</button><button class="btn" id="mPlay">⚔ Duelo rápido contra la IA</button><button class="btn alt" id="mColl">📚 Colección (${T.canonCards().filter(T.playable).length} cartas)</button><button class="btn alt" id="mHelp">❓ Cómo se juega</button><a class="btn ghost" href="index.html" style="text-align:center;text-decoration:none">← Volver al portal</a></div>
 <p class="sub">Victorias ${SAVE.wins} · Derrotas ${SAVE.losses} · Empates ${SAVE.draws}</p>
 <div class="foot">Proyecto de fans sin fines de lucro. Pokémon y las cartas del Juego de Cartas Coleccionables Pokémon son © Nintendo / Creatures Inc. / GAME FREAK inc.</div>`);
 $('mRun').onclick=()=>window.TCGRUNUI.home();$('mPlay').onclick=pickDeck;$('mColl').onclick=()=>collection();$('mHelp').onclick=help}
function help(){overlay(`<h2>Cómo se juega</h2><div class="rules"><ul>
 <li><b>Mazo de 20 cartas</b> (máx. 2 copias por nombre). Roba 1 carta al empezar tu turno. Mano máxima: 10.</li>
 <li><b>Gana quien consiga 3 puntos.</b> Derrotar a un Pokémon da 1 punto; si es ex, 2.</li>
 <li><b>Zona de Energía:</b> cada turno aparece 1 energía de uno de los tipos de tu mazo. Puedes unirla a un Pokémon (1 vez por turno). Quien empieza no recibe energía en su primer turno.</li>
 <li><b>Mesa:</b> 1 Pokémon Activo y hasta 3 en Banca. Retirarse cuesta energía igual al coste de retirada (1 vez por turno).</li>
 <li><b>Evolución:</b> desde el segundo turno de cada jugador, sobre un Pokémon que lleve al menos un turno en juego.</li>
 <li><b>Entrenadores:</b> Objetos sin límite; <b>Apoyo</b> 1 por turno. Los fósiles se juegan como Pokémon de 40 PS.</li>
 <li><b>Atacar termina tu turno.</b> La debilidad suma +20 de daño. Estados: Dormido, Paralizado, Confuso, Envenenado y Quemado.</li>
 <li>Toca una carta para verla grande y ver sus acciones. Toca el cuadro de energía para unirla.</li>
 <li>Empate o 30 turnos por jugador: gana quien tenga más puntos.</li></ul></div><button class="btn" id="hb">Entendido</button>`);$('hb').onclick=menu}
function pickDeck(){let sel=SAVE.deck;const ds=T.PRESETS;
 const draw=()=>{overlay(`<h2>Elige tu mazo</h2><div class="decks">${ds.map(p=>{const d=T.buildPreset(p);const star=d.find(c=>c.cat==='Pokemon'&&c.ex)||d.find(c=>c.cat==='Pokemon'&&c.stg===2)||d[0];return`<div class="dk ${p.id===sel?'on':''}" data-id="${p.id}">${ei(p.type)}<div>${esc(p.name)}</div><div class="cardsm" data-c="${star.id}"></div></div>`}).join('')}</div>
 <div class="seg"><button class="btn alt ${SAVE.diff===0?'':'ghost'}" data-d="0">Fácil</button><button class="btn alt ${SAVE.diff===1?'':'ghost'}" data-d="1">Normal</button><button class="btn alt ${SAVE.diff===2?'':'ghost'}" data-d="2">Difícil</button></div>
 <div class="col"><button class="btn" id="go">⚔ ¡A combatir!</button><button class="btn ghost" id="dv">Ver lista del mazo</button><button class="btn ghost" id="bk">Volver</button></div>`);
  document.querySelectorAll('.cardsm').forEach(e=>e.appendChild(cardEl(T.DB[e.dataset.c])));
  document.querySelectorAll('.dk').forEach(e=>e.onclick=()=>{sel=e.dataset.id;SAVE.deck=sel;save();draw()});
  document.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>{SAVE.diff=+e.dataset.d;save();draw()});
  $('go').onclick=()=>start(sel);$('bk').onclick=menu;$('dv').onclick=()=>deckView(ds.find(p=>p.id===sel),draw)};draw()}
function deckView(p,back){const d=T.buildPreset(p);const cnt={};for(const c of d)cnt[c.id]=(cnt[c.id]||0)+1;const ids=Object.keys(cnt);
 overlay(`<h2>${esc(p.name)}</h2><div class="coll">${ids.map(i=>`<div style="position:relative"><div class="cc" data-c="${i}"></div><b style="position:absolute;right:2px;bottom:2px;background:#000c;border-radius:99px;padding:0 7px;font-size:12px">×${cnt[i]}</b></div>`).join('')}</div><div style="margin-top:10px"><button class="btn ghost" id="b2">Volver</button></div>`);
 document.querySelectorAll('.cc').forEach(e=>{const c=T.DB[e.dataset.c];const el=cardEl(c);el.onclick=()=>detail(c);e.appendChild(el)});$('b2').onclick=back}
function collection(filt){filt=filt||{t:'all',q:'',k:'all'};const all=T.canonCards().filter(T.playable);
 const list=all.filter(c=>(filt.t==='all'||c.tp===filt.t)&&(filt.k==='all'||(filt.k==='pk'?c.cat==='Pokemon':c.cat==='Trainer'))&&(!filt.q||nm(c).toLowerCase().includes(filt.q.toLowerCase())||c.name.en.toLowerCase().includes(filt.q.toLowerCase()))).sort((a,b)=>a.set.localeCompare(b.set)||a.n-b.n);
 const show=list.slice(0,120);
 overlay(`<h2>Colección · ${list.length} cartas</h2><input class="s" id="q" placeholder="Buscar por nombre…" value="${esc(filt.q)}"><div class="filters">${['all','G','R','W','L','P','F','D','M','N','C'].map(t=>`<button class="fb ${filt.t===t?'on':''}" data-t="${t}">${t==='all'?'Todos':ELET[t]}</button>`).join('')}<button class="fb ${filt.k==='pk'?'on':''}" data-k="pk">Pokémon</button><button class="fb ${filt.k==='tr'?'on':''}" data-k="tr">Entrenador</button></div>
 <div class="coll">${show.map(c=>`<div class="cc" data-c="${c.id}"></div>`).join('')}</div>${list.length>show.length?`<div class="sub">Mostrando ${show.length} de ${list.length}: usa los filtros</div>`:''}<div style="margin-top:10px"><button class="btn ghost" id="b3">Volver</button></div>`);
 document.querySelectorAll('.cc').forEach(e=>{const c=T.DB[e.dataset.c];const el=cardEl(c);el.onclick=()=>detail(c,()=>collection(filt));e.appendChild(el)});
 document.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{filt.t=e.dataset.t;collection(filt)});
 document.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{filt.k=filt.k===e.dataset.k?'all':e.dataset.k;collection(filt)});
 $('q').oninput=e=>{filt.q=e.target.value;clearTimeout(collection.h);collection.h=setTimeout(()=>{collection(filt);const q=$('q');q.focus();q.setSelectionRange(99,99)},250)};$('b3').onclick=menu}
function cardInfoHTML(c,slot){let h=`<h3>${esc(nm(c))}</h3>`;
 if(c.cat==='Pokemon'){h+=`<div>${ei(c.tp)} ${esc({Basic:'Básico',Stage1:'Fase 1',Stage2:'Fase 2'}[c.stage]||'')}${c.ex?' · <b>ex</b> (2 puntos)':''} · <b>${c.hp} PS</b>${slot?` <span style="color:#ff9a8a">(−${slot.dmg})</span>`:''}${c.from?` · evoluciona de ${esc(c.from)}`:''}</div>`;
  for(const a of c.abil||[])h+=`<div class="mv"><div class="t"><span>✦ Habilidad: ${esc(a.name.es||a.name.en)}</span></div><small>${txt(a.eff.es||a.eff.en)}</small></div>`;
  for(const a of c.atk)h+=`<div class="mv"><div class="t"><span>${cost(a.cs)} ${esc(a.name.es||a.name.en)}</span><span>${esc(a.dmg||'')}</span></div>${a.eff?`<small>${txt(a.eff.es||a.eff.en)}</small>`:''}</div>`;
  h+=`<div style="margin-top:4px">Debilidad: ${c.wk?ei(c.wk)+' +20':'—'} · Retirada: ${c.retreat>=99?'no':c.retreat}</div>`}
 else h+=`<div>${esc({Item:'Objeto',Supporter:'Apoyo'}[c.trainer]||c.trainer||'')}</div><div class="mv"><small>${txt(c.eff.es||c.eff.en)}</small></div>`;
 return h}
function detail(c,back){const o=overlay(`<div style="display:flex;gap:12px;flex-wrap:wrap"><div style="width:min(46vw,220px);flex:none" id="dc"></div><div style="flex:1;min-width:180px;font-size:13px">${cardInfoHTML(c)}<div class="sub" style="text-align:left">${esc(c.id)} · ${esc(c.rar)}</div></div></div><div style="margin-top:10px"><button class="btn ghost" id="b4">Cerrar</button></div>`);
 $('dc').appendChild(cardEl(c));$('b4').onclick=()=>{if(back)back();else closeOv()}}

/* ---------- partida ---------- */
function start(deckId){closeOv();const p=T.PRESETS.find(x=>x.id===deckId)||T.PRESETS[0];const mine=T.buildPreset(p);
 const rng=T.mulberry32(Date.now()&0xffffff);const cand=T.PRESETS.filter(x=>x.id!==p.id);const op=cand[rng()*cand.length|0];
 startBattle({mine,opp:T.buildPreset(op),opName:op.name,skill:[.55,.85,1][SAVE.diff],deckId})}
/* combate genérico: o={mine,opp,opName,skill,deckId,hook(G,abandon)}; con hook (modo aventura) el resultado lo gestiona la aventura */
function startBattle(o){closeOv();ui.hook=o.hook||null;
 ui.skill=o.skill;ui.over=false;
 const G=T.newGame({decks:[o.mine,o.opp],rec:true});ui.G=G;ui.opName=o.opName;ui.deckId=o.deckId;ui.sel=null;ui.tm=null;ui.busy=false;
 G.log.length=0;$('handwrap').style.display='';
 AI.autoSetup(G,OP);render();setupPhase()}
function setupPhase(){const G=ui.G;const P=G.p[ME];const basics=P.hand.map((c,i)=>({c,i})).filter(x=>x.c.cat==='Pokemon'&&x.c.basic);
 const st={act:null,bench:[]};ui.setup=st;
 const draw=()=>{const o=overlay(`<h2>Prepara tu mesa</h2><p class="sub">Elige tu <b>Pokémon Activo</b>${st.act==null?'':' y hasta 3 en la <b>Banca</b>'}. Los demás Básicos se quedan en tu mano.</p><div class="coll" id="sg"></div><div style="margin-top:10px" class="col"><button class="btn ${st.act==null?'dis':''}" id="sd">Listo</button></div>`);
  const g=$('sg');basics.forEach(x=>{const w=document.createElement('div');w.style.position='relative';const el=cardEl(x.c);const role=st.act===x.i?'ACTIVO':st.bench.includes(x.i)?'BANCA':'';
   if(role){const tg=document.createElement('div');tg.className='tag';tg.style.cssText='top:4px;left:4px;background:var(--gold);color:#222';tg.textContent=role;w.appendChild(tg);el.classList.add('glow')}
   el.onclick=()=>{if(st.act===x.i){st.act=null;st.bench=[]}else if(st.bench.includes(x.i))st.bench=st.bench.filter(i=>i!==x.i);else if(st.act==null)st.act=x.i;else if(st.bench.length<3)st.bench.push(x.i);draw()};
   w.appendChild(el);g.appendChild(w)});
  $('sd').onclick=()=>{if(st.act==null)return;closeOv();T.setup(G,ME,st.act,st.bench);ui.setup=null;toast(G.first===ME?'¡Empiezas tú!':'Empieza la IA');afterAction()}};draw()}

/* ---------- render ---------- */
function hpClass(s){const f=(s.c.hp-s.dmg)/s.c.hp;return f<.3?'low':f<.6?'mid':''}
function slotHTML(pi,s,sl){const id=`s${pi}_${s}`;const w=document.createElement('div');w.className='slot'+(s<0?' act':'');w.id=id;w.dataset.p=pi;w.dataset.s=s;
 if(!sl){const e=document.createElement('div');e.className='empty';w.appendChild(e);return w}
 const el=cardEl(sl.c);w.appendChild(el);
 if(ui.tm&&ui.tm.targets.some(t=>t.p===pi&&t.s===s))el.classList.add('glow');
 const b=document.createElement('div');b.className='badges';
 b.innerHTML=`<div class="hpbar ${hpClass(sl)}"><i style="width:${Math.max(0,100*(sl.c.hp-sl.dmg)/sl.c.hp)}%"></i><span class="hptxt">${Math.max(0,sl.c.hp-sl.dmg)}/${sl.c.hp}</span></div><div class="ens">${sl.en.map(t=>ei(t)).join('')}</div>`;w.appendChild(b);
 const stt=Object.keys(sl.st);if(stt.length){const d=document.createElement('div');d.className='stat';d.innerHTML=stt.map(k=>`<span title="${k}">${{asleep:'💤',poisoned:'☠️',burned:'🔥',confused:'😵',paralyzed:'⚡'}[k]}</span>`).join('');w.appendChild(d)}
 if(sl.stack.length>1){const t=document.createElement('div');t.className='tag';t.textContent=['','Fase 1','Fase 2'][sl.c.stg]||'';if(t.textContent)w.appendChild(t)}
 w.onclick=()=>onSlot(pi,s);return w}
function sideEl(pi){const G=ui.G,P=G.p[pi];const d=document.createElement('div');d.className='side '+(pi===ME?'me':'opp');
 const hud=document.createElement('div');hud.className='hud';
 hud.innerHTML=`<span>${pi===ME?'Tú':'IA'}</span><span class="orbs">${[0,1,2].map(i=>`<i class="orb ${i<P.pts?'on':''}"></i>`).join('')}</span><span>🂠 ${P.deck.length}</span>${pi===OP?`<span class="backs">${P.hand.map(()=>'<i></i>').join('')}</span>`:`<span>✋ ${P.hand.length}</span>`}`;
 const act=document.createElement('div');act.className='row';act.appendChild(slotHTML(pi,P.act?-1:(P.limbo?-2:-1),P.act||P.limbo||null));
 const ben=document.createElement('div');ben.className='row';for(let i=0;i<3;i++)ben.appendChild(slotHTML(pi,i,P.bench[i]));
 if(pi===OP){d.append(act,ben,hud)}else{d.append(act,ben,hud)}
 return d}
function render(){const G=ui.G;if(!G)return;
 root.innerHTML='';root.append(sideEl(OP));const mid=document.createElement('div');mid.className='mid';mid.textContent=G.phase==='setup'?'preparación':(G.over?'fin de la partida':(G.cur===ME?'tu turno · '+G.turn:'turno de la IA · '+G.turn));root.append(mid);root.append(sideEl(ME));
 if(ui.tm){const p=document.createElement('div');p.className='prompt';p.innerHTML=`<span>${esc(ui.tm.prompt)}</span>${ui.tm.cancel===false?'':'<button class="ib" id="tmx">Cancelar</button>'}`;root.append(p);const x=p.querySelector('#tmx');if(x)x.onclick=()=>{ui.tm=null;render()}}
 $('turnTxt').textContent=G.over?'Fin':(G.phase==='setup'?'Preparación':(G.cur===ME?`Tu turno (${G.turn})`:`Turno de la IA (${G.turn})`));
 renderHand();renderActs();renderLog()}
function renderHand(){const G=ui.G,P=G.p[ME];const h=$('hand');h.innerHTML='';const L=T.legal(G,ME);
 P.hand.forEach((c,i)=>{const el=cardEl(c);const can=L.some(a=>a.h===i);if(!can||G.cur!==ME||G.pend)el.classList.add('no');if(ui.sel&&ui.sel.hand===i)el.classList.add('sel');el.onclick=()=>onHand(i);h.appendChild(el)})}
function renderActs(){const G=ui.G,P=G.p[ME];const a=$('acts');a.innerHTML='';if(G.phase==='setup')return;
 const mine=G.cur===ME&&!G.pend&&!G.over&&!ui.busy;
 const ez=document.createElement('div');const ready=mine&&P.ez.cur&&!P.att;ez.className='ez'+(ready?' ready':'');ez.innerHTML=`Energía: ${P.ez.cur?ei(P.ez.cur):'—'}${P.att?' (usada)':''}`;
 ez.onclick=()=>{if(!ready)return;const t=P.slots().map(x=>({p:ME,s:x.s}));if(t.length===1)return doAct({t:'attach',s:t[0].s});targetMode('Elige un Pokémon para unirle la energía',t,tg=>doAct({t:'attach',s:tg.s}))};a.appendChild(ez);
 const bR=document.createElement('button');bR.className='btn alt'+(mine&&T.legal(G,ME).some(x=>x.t==='retreat')?'':' dis');bR.textContent='↩ Retirar';bR.onclick=()=>retreat();a.appendChild(bR);
 const bA=document.createElement('button');bA.className='btn red'+(mine&&T.legal(G,ME).some(x=>x.t==='attack')?'':' dis');bA.textContent='⚔ Atacar';bA.onclick=()=>openSlot(ME,-1);a.appendChild(bA);
 const bE=document.createElement('button');bE.className='btn'+(mine?'':' dis');bE.textContent='Terminar turno ▶';bE.onclick=()=>{if(T.legal(G,ME).some(x=>x.t==='attack')&&!confirmEnd.ok){toast('Puedes atacar. Pulsa otra vez para terminar sin atacar');confirmEnd.ok=true;setTimeout(()=>confirmEnd.ok=false,2500);return}confirmEnd.ok=false;doAct({t:'end'})};a.appendChild(bE)}
const confirmEnd={ok:false};
function renderLog(){let p=$('logp');if(!ui.logOpen){if(p)p.remove();return}if(!p){p=document.createElement('div');p.id='logp';document.body.appendChild(p)}
 p.innerHTML=ui.G.log.slice(-60).reverse().map(l=>`<div class="${l[2].startsWith('—')?'lt':'l'+l[1]}">${esc(l[2])}</div>`).join('')}

/* ---------- interacción ---------- */
function targetMode(prompt,targets,cb,cancel){closeSheet();ui.tm={prompt,targets,cb,cancel};render()}
function onSlot(pi,s){if(ui.tm){const t=ui.tm.targets.find(x=>x.p===pi&&x.s===s);if(t){const cb=ui.tm.cb;ui.tm=null;cb(t)}return}
 const G=ui.G;if(G.pend&&G.pend.p===ME&&G.pend.kind==='promote'){if(pi===ME&&((s>=0&&G.p[ME].bench[s])||(s===-2&&G.p[ME].limbo)))return doAct({t:'promote',s});return}
 openSlot(pi,s)}
function slotSheet(pi,s){const G=ui.G,sl=T.slotAt(G,pi,s);return sl}
function openSlot(pi,s){const G=ui.G;const sl=T.slotAt(G,pi,s);if(!sl)return;closeSheet();
 const L=pi===ME&&G.cur===ME&&!G.pend&&!ui.busy?T.legal(G,ME):[];
 const sh=document.createElement('div');sh.id='sheet';const big=document.createElement('div');big.className='big';big.appendChild(cardEl(sl.c));const info=document.createElement('div');info.className='info';
 let h=cardInfoHTML(sl.c,sl);if(sl.en.length)h+=`<div>Energías: ${sl.en.map(t=>ei(t)).join('')}</div>`;const stt=Object.keys(sl.st);if(stt.length)h+=`<div>Estado: ${stt.map(k=>({asleep:'💤 Dormido',poisoned:'☠️ Envenenado',burned:'🔥 Quemado',confused:'😵 Confuso',paralyzed:'⚡ Paralizado'}[k])).join(', ')}</div>`;
 info.innerHTML=h;
 if(pi===ME&&s===-1){/* ataques */
  const box=document.createElement('div');box.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
  sl.c.atk.forEach((a,i)=>{const legal=L.filter(x=>x.t==='attack'&&x.i===i);const b=document.createElement('button');b.className='btn red'+(legal.length?'':' dis');b.innerHTML=`⚔ ${esc(a.name.es||a.name.en)} ${esc(a.dmg||'')}`;
   b.onclick=()=>{closeSheet();if(!legal.length)return;if(legal.length===1&&!legal[0].tgt)return doAct(legal[0]);const tg=legal.map(x=>x.tgt);targetMode('Elige el objetivo del ataque',tg,t=>doAct(legal.find(x=>x.tgt.p===t.p&&x.tgt.s===t.s)))};box.appendChild(b)});info.appendChild(box)}
 if(pi===ME){const box=document.createElement('div');box.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:6px';
  for(const n of sl.c.ab||[]){const ab=T.ABIL[n];if(!ab||!ab.act)continue;const legal=L.filter(x=>x.t==='ability'&&x.s===s&&x.n===n);const b=document.createElement('button');b.className='btn alt'+(legal.length?'':' dis');b.textContent='✦ '+n;
   b.onclick=()=>{closeSheet();if(!legal.length)return;if(legal.length===1)return doAct(legal[0]);const tg=legal.map(x=>x.tgt&&typeof x.tgt==='object'?x.tgt:{p:ME,s:x.tgt});targetMode('Elige el objetivo de la habilidad',tg,t=>doAct(legal.find(x=>x.tgt&&typeof x.tgt==='object'?(x.tgt.p===t.p&&x.tgt.s===t.s):x.tgt===t.s)))};box.appendChild(b)}
  if(s===-1){const rt=L.filter(x=>x.t==='retreat');const b=document.createElement('button');b.className='btn alt'+(rt.length?'':' dis');b.textContent='↩ Retirar ('+T.retreatCost(G,ME)+')';b.onclick=()=>{closeSheet();retreat()};box.appendChild(b)}
  if(sl.c.fossil&&L.some(x=>x.t==='dropFossil'&&x.s===s)){const b=document.createElement('button');b.className='btn ghost';b.textContent='Descartar fósil';b.onclick=()=>{closeSheet();doAct({t:'dropFossil',s})};box.appendChild(b)}
  if(box.children.length)info.appendChild(box)}
 const cl=document.createElement('button');cl.className='btn ghost';cl.style.marginTop='8px';cl.textContent='Cerrar';cl.onclick=closeSheet;info.appendChild(cl);
 sh.append(big,info);document.body.appendChild(sh)}
function retreat(){const G=ui.G;const rt=T.legal(G,ME).filter(x=>x.t==='retreat');if(!rt.length){toast(G.p[ME].ret?'Ya te retiraste este turno':'No puedes retirar ahora (energía o bloqueo)');return}
 targetMode('Elige tu nuevo Pokémon Activo ('+T.retreatCost(G,ME)+' energía)',rt.map(x=>({p:ME,s:x.s})),t=>doAct({t:'retreat',s:t.s}))}
function onHand(i){const G=ui.G;const c=G.p[ME].hand[i];if(!c)return;closeSheet();ui.tm=null;
 const L=G.cur===ME&&!G.pend&&!ui.busy&&!G.over?T.legal(G,ME).filter(a=>a.h===i):[];
 ui.sel={hand:i};render();
 const sh=document.createElement('div');sh.id='sheet';const big=document.createElement('div');big.className='big';big.appendChild(cardEl(c));const info=document.createElement('div');info.className='info';info.innerHTML=cardInfoHTML(c);
 const box=document.createElement('div');box.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
 const add=(txt,cls,fn)=>{const b=document.createElement('button');b.className='btn '+cls;b.textContent=txt;b.onclick=fn;box.appendChild(b)};
 const bench=L.find(a=>a.t==='bench'),evo=L.filter(a=>a.t==='evolve'),tr=L.filter(a=>a.t==='trainer');
 if(bench)add('Poner en la banca','',()=>{closeSheet();doAct(bench)});
 if(evo.length)add('Evolucionar','',()=>{closeSheet();if(evo.length===1)return doAct(evo[0]);targetMode('Elige qué Pokémon evoluciona',evo.map(x=>({p:ME,s:x.s})),t=>doAct(evo.find(x=>x.s===t.s)))});
 if(tr.length)add('Usar','',()=>{closeSheet();if(tr.length===1&&!tr[0].tgt)return doAct(tr[0]);targetMode('Elige el objetivo',tr.map(x=>x.tgt),t=>doAct(tr.find(x=>x.tgt.p===t.p&&x.tgt.s===t.s)))});
 if(!L.length){const why=G.cur!==ME?'No es tu turno':c.cat==='Trainer'&&c.trainer==='Supporter'&&G.p[ME].supp?'Ya usaste un Apoyo este turno':c.cat==='Pokemon'&&!c.basic?(G.turn<=2?'Aún no puedes evolucionar (primer turno)':'No hay Pokémon válido para evolucionar'):'No se puede jugar ahora';const d=document.createElement('div');d.style.cssText='color:#ffb0a5;font-weight:800;margin-top:6px';d.textContent=why;info.appendChild(d)}
 info.appendChild(box);const cl=document.createElement('button');cl.className='btn ghost';cl.style.marginTop='8px';cl.textContent='Cerrar';cl.onclick=()=>{closeSheet();render()};info.appendChild(cl);sh.append(big,info);document.body.appendChild(sh)}

/* ---------- ejecutar acciones y eventos ---------- */
async function doAct(a){const G=ui.G;if(ui.busy||G.over)return;closeSheet();ui.tm=null;ui.sel=null;
 const ok=T.act(G,ME,a);if(!ok){toast('Acción no válida');render();return}
 sfx.card();render();await playEvents();await afterAction()}
async function afterAction(){const G=ui.G;if(!G)return;render();
 if(G.over)return finish();
 /* la IA actúa si le toca o debe elegir activo */
 if(G.phase==='play'&&((G.pend&&G.pend.p===OP)||(!G.pend&&G.cur===OP))){await aiLoop();return}
 if(G.pend&&G.pend.p===ME){ui.tm=null;targetMode('Tu Pokémon Activo fue derrotado: elige el siguiente',G.p[ME].bench.map((s,i)=>s?{p:ME,s:i}:null).filter(Boolean).concat(G.p[ME].limbo?[{p:ME,s:-2}]:[]),t=>doAct({t:'promote',s:t.s}),false);return}
 renderHand()}
async function aiLoop(){const G=ui.G;ui.busy=true;render();let guard=0;
 while(!G.over&&guard++<40){const pi=OP;const myTurn=!G.pend&&G.cur===OP,pend=G.pend&&G.pend.p===OP;if(!myTurn&&!pend)break;
  await sleep(G.pend?500:750);const a=AI.next(G,OP,{skill:ui.skill});if(!a)break;
  const wasTurn=G.cur;if(a.t==='attack'){const nameA=G.p[OP].act.c.atk[a.i];toast('IA: '+(nameA.name.es||nameA.name.en),1400)}
  const ok=T.act(G,OP,a);if(!ok){T.act(G,OP,{t:'end'})}
  render();await playEvents()}
 ui.busy=false;render();
 if(G.over)return finish();
 if(G.pend&&G.pend.p===ME){await afterAction();return}
 if(G.cur===ME)toast('¡Tu turno!',1200)}
async function playEvents(){const G=ui.G;const evs=G.ev.splice(0);
 for(const e of evs){const k=e[0];
  if(k==='dmg'){const [,pi,s,d,weak]=e;pop(pi,s,'-'+d,weak?'weak':'');hit(pi,s);weak?sfx.weak():sfx.hit();await sleep(260)}
  else if(k==='heal'){pop(e[1],e[2],'+'+e[3],'heal');sfx.heal()}
  else if(k==='ko'){const el=$('s'+e[1]+'_'+e[2]);if(el)el.classList.add('ko');sfx.ko();toast(e[3]+' fue derrotado',1300);await sleep(500)}
  else if(k==='coin'){coin(e[1]);await sleep(700)}
  else if(k==='status'){const m={asleep:'💤 Dormido',poisoned:'☠️ Envenenado',burned:'🔥 Quemado',confused:'😵 Confuso',paralyzed:'⚡ Paralizado',wake:'¡Se recuperó!'}[e[3]];if(m)toast(m,1100)}
  else if(k==='energy'&&e[4]!==undefined&&typeof e[4]==='string'){sfx.en()}
  else if(k==='evolve'){toast('¡Evolución!',1000);sfx.win()}
  else if(k==='peek'){toast('Miras: '+(e[2].length?e[2].map(i=>nm(T.DB[i])).join(', '):'nada'),2400)}
  else if(k==='pts'){sfx.win()}}
 if(evs.length)render()}
function pop(pi,s,t,cls){const w=$('s'+pi+'_'+s);if(!w)return;const d=document.createElement('div');d.className='dmgpop '+(cls||'');d.textContent=t;w.appendChild(d);setTimeout(()=>d.remove(),1000)}
function hit(pi,s){const w=$('s'+pi+'_'+s);if(!w)return;w.classList.remove('hit');void w.offsetWidth;w.classList.add('hit')}
function coin(h){sfx.coin();const c=document.createElement('div');c.className='coin';c.textContent=h?'★':'✖';document.body.appendChild(c);setTimeout(()=>c.remove(),950);toast(h?'¡Cara!':'¡Cruz!',900)}
function finish(){const G=ui.G;if(ui.over)return;ui.over=true;render();
 if(ui.hook){const h=ui.hook;ui.hook=null;sfx[G.winner===ME?'win':'ko']();setTimeout(()=>h(G,false),900);return}
 const w=G.winner;if(w===ME){SAVE.wins++;sfx.win()}else if(w===OP){SAVE.losses++;sfx.ko()}else SAVE.draws++;save();
 setTimeout(()=>{overlay(`<div class="logo">${w===ME?'¡VICTORIA!':w===OP?'DERROTA':'EMPATE'}</div><p class="sub">Puntos: tú ${G.p[ME].pts} – IA ${G.p[OP].pts} · ${G.turn} turnos · ${esc(G.why)}<br>Rival: ${esc(ui.opName)}</p>
  <div class="col"><button class="btn" id="rm">↻ Revancha</button><button class="btn alt" id="nd">Cambiar de mazo</button><button class="btn ghost" id="mm">Menú</button></div>`);
  $('rm').onclick=()=>start(ui.deckId);$('nd').onclick=pickDeck;$('mm').onclick=menu},900)}

/* ---------- barra superior ---------- */
$('bMenu').onclick=()=>{if(ui.G&&!ui.G.over){const o=overlay(`<h2>Pausa</h2><div class="col"><button class="btn" id="pr">▶ Continuar</button><button class="btn ghost" id="ps">${SND?'🔊 Sonido: sí':'🔇 Sonido: no'}</button><button class="btn red" id="pq">Abandonar partida</button></div>`);
  $('pr').onclick=closeOv;$('ps').onclick=()=>{SND=!SND;$('ps').textContent=SND?'🔊 Sonido: sí':'🔇 Sonido: no'};$('pq').onclick=()=>{if(ui.hook){const h=ui.hook;ui.hook=null;const G=ui.G;G.over=true;G.winner=OP;G.why='abandono';ui.over=true;closeOv();h(G,true);return}SAVE.losses++;save();menu()}}else menu()};
$('bLog').onclick=()=>{ui.logOpen=!ui.logOpen;renderLog()};
window.TCGUI={ui,start,startBattle,render,menu,doAct,afterAction,AI,overlay,closeOv,cardEl,toast,ei,esc,nm,detail,cardInfoHTML,txt,sfx,SAVE,save,ELET,cost,deckView,collection};
menu();
})();
