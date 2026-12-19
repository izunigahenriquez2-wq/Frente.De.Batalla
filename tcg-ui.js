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
const nm=c=>(c.name.es||c.name.en)+(c.mut?' '+[...c.mut].map(k=>(window.TCGRUN&&TCGRUN.MUTS[k]||{ic:''}).ic).join(''):'');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SYMN={'{G}':'G','{R}':'R','{W}':'W','{L}':'L','{P}':'P','{F}':'F','{D}':'D','{M}':'M','{N}':'N','{C}':'C'};
const ELET={G:'🌿',R:'🔥',W:'💧',L:'⚡',P:'🔮',F:'👊',D:'🌙',M:'⚙️',N:'🐉',C:'⭐'};
const ei=(t,x)=>`<svg class="ei" viewBox="0 0 24 24" role="img" aria-label="${TN[t]||''}"${x?` style="${x}"`:''}><title>${TN[t]||''}</title><use href="#e-${TC[t]?t:'C'}"/></svg>`;
const cost=a=>`<span class="cost">${a.map(t=>ei(t)).join('')}</span>`;
const txt=s=>esc(s||'').replace(/\{(\w)\}/g,(m,t)=>ei(t)).replace(/\n/g,'<br>');
/* ---------- sonido ---------- */
const A=window.TCGANIM;A.colors=TC;let SND=true;
const sfx={hit:()=>A.snd.hit(40),weak:()=>A.snd.weak(),heal:()=>A.snd.heal(),ko:()=>A.snd.ko(),card:()=>A.snd.click(),coin:()=>A.snd.coin(),en:()=>A.snd.energy('C'),win:()=>A.snd.win(),lose:()=>A.snd.lose()};
const RUNTIER=c=>/Four Diamond|Star|Crown/.test(c.rar||'')?4:0;
/* ---------- imágenes de cartas ---------- */
const SETID={PA:'P-A'};
function imgUrls(c){const s=SETID[c.set]||c.set,n=String(c.n).padStart(3,'0');return['https://assets.tcgdex.net/es/tcgp/'+s+'/'+n+'/high.webp','https://assets.tcgdex.net/en/tcgp/'+s+'/'+n+'/high.webp']}
function fallbackCard(c){
 const t=c.tp||'C',col=TC[t]||'#ccc';const d=document.createElement('div');d.className='cf';d.style.setProperty('--c1',col);d.style.setProperty('--c2','#f4efe0');
 if(c.cat==='Pokemon'){d.innerHTML=`<div class="h"><b>${esc(nm(c))}</b><span>${c.hp} PS</span></div><div class="art">${ELET[t]}</div>`+c.atk.map(a=>`<div class="a">${cost(a.cs)} <b>${esc(a.name.es||a.name.en)}</b> ${esc(a.dmg||'')}</div>`).join('')+(c.ab&&c.ab.length?c.abil.map(a=>`<div class="a">✦ ${esc(a.name.es||a.name.en)}</div>`).join(''):'')+`<div class="ft"><span>${c.wk?'Deb. '+ei(c.wk):''}</span><span>Ret. ${c.retreat}</span></div>`}
 else{d.innerHTML=`<div class="h"><b>${esc(nm(c))}</b></div><div class="art">${c.trainer==='Supporter'?'🧑':c.fossil?'🦴':'🎒'}</div><div class="a">${esc(c.trainer||'')}</div><div class="a" style="font-size:.9em">${txt(c.eff.es||c.eff.en)}</div>`}
 return d}
function cardEl(c){const el=document.createElement('div');el.className='card'+(c.ex||RUNTIER(c)>=4?' holo':'');const urls=imgUrls(c);let i=0;
 const im=document.createElement('img');im.alt=nm(c);im.draggable=false;
 im.onerror=()=>{i++;if(i<urls.length)im.src=urls[i];else{im.remove();el.appendChild(fallbackCard(c))}};im.src=urls[0];el.appendChild(im);if(c.mut){const b=document.createElement('span');b.className='mutb';b.textContent='🧬'+c.mut.length;el.appendChild(b)}return el}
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
function menu(){try{window.TCGMUSIC&&TCGMUSIC.set('menu')}catch(e){}ui.G=null;ui.hook=null;$('handwrap').style.display='none';root.innerHTML='';closeSheet();$('turnTxt').textContent='Frente de Batalla · TCG';$('runhud').innerHTML='';
 const run=window.TCGRUN.load();
 overlay(`<div class="logo">TCG<small>AVENTURA ROGUELIKE</small></div><p class="sub">Recorre el mapa, mejora tu mazo con cartas reales de Pokémon TCG Pocket y derrota al líder del gimnasio.</p>
 <div class="col"><button class="btn" id="mRun" style="background:linear-gradient(#f0b429,#c47f0a);box-shadow:0 3px 0 #6b4300;font-size:16px;padding:12px">${run?'▶ Continuar aventura':'🗺 Nueva aventura'}</button><button class="btn alt" id="mColl">📚 Álbum (${window.TCGRUNUI?window.TCGRUNUI.albumStats().o:'…'}/${T.canonCards().filter(T.playable).length})</button><button class="btn alt" id="mUp">⭐ Mejoras (${SAVE.stars||0})</button><button class="btn alt" id="mHelp">❓ Cómo se juega</button><a class="btn ghost" href="index.html" style="text-align:center;text-decoration:none">← Volver al portal</a></div>
 <p class="sub">Aventuras ganadas ${SAVE.runWins||0}/${SAVE.runs||0} · Mejor piso ${(SAVE.bestFloor||0)?SAVE.bestFloor+1:0} · Récord ${SAVE.bestScore||0}</p>
 <div class="foot">Proyecto de fans sin fines de lucro. Pokémon y las cartas del Juego de Cartas Coleccionables Pokémon son © Nintendo / Creatures Inc. / GAME FREAK inc.</div>`);
 $('mRun').onclick=()=>window.TCGRUNUI.home();$('mColl').onclick=()=>window.TCGRUNUI.album();$('mUp').onclick=()=>window.TCGRUNUI.upgrades();$('mHelp').onclick=help}
function help(){overlay(`<h2>Cómo se juega</h2><div class="rules"><ul>
 <li><b>La aventura:</b> elige un mazo de 20 cartas y recorre un mapa de ${window.TCGRUN.FLOORS} pisos. Cada nodo es un combate ⚔️, una élite 👑, una tienda 🛒, un descanso 🏕️ o un misterio ❓. El último es un <b>líder de gimnasio</b>; al vencerlo pasas al <b>Acto II</b> (otro mapa, rivales más duros) y el final es el <b>Campeón</b>.</li>
 <li><b>Forja ⚒️ y mutaciones 🧬:</b> en las forjas, la tienda y algunos misterios puedes mutar un Pokémon (+20 PS, +10 daño, retirada −1 o primer ataque más barato; máx. 2 por carta). Los cofres 🧰 guardan monedas, cartas raras o reliquias. Algunos rivales usan mazos improvisados.</li>
 <li><b>Música 🎵:</b> estilo 8-bit lo-fi jazz sintetizado; el botón de arriba la silencia.</li>
 <li><b>Reliquias 🎁:</b> objetos permanentes con poderes (+daño, escudo, curación, energía inicial, descuentos…). Las ganas al vencer élites 👑 y jefes, o las compras en tienda y misterios. Toca sus iconos para leerlas. Las élites y campeones tienen <b>rasgos</b> (iconos rojos) que cambian cómo luchan.</li>
 <li><b>Vidas ♥:</b> si pierdes un combate pierdes una vida; sin vidas, la aventura termina. Las <b>monedas 🪙</b> sirven en la tienda.</li>
 <li><b>Tu mazo crece:</b> tras cada victoria eliges 1 de 3 cartas. Quita cartas flojas, evoluciona Pokémon en los descansos y ten ojo con los tipos de energía de tu mazo.</li>
 <li><b>En combate</b> ganas con <b>3 puntos</b>: derrotar a un Pokémon da 1 punto; si es ex, 2.</li>
 <li><b>Zona de Energía:</b> cada turno aparece 1 energía de un tipo de tu mazo. Únela a un Pokémon (1 vez por turno). Quien empieza no la recibe en su primer turno.</li>
 <li><b>Mesa:</b> 1 Activo y hasta 3 en Banca. Retirarse cuesta energía (1 vez por turno). Roba 1 carta al empezar tu turno; mano máxima 10.</li>
 <li><b>Evolución:</b> desde el segundo turno de cada jugador, sobre un Pokémon que lleve al menos un turno en juego.</li>
 <li><b>Entrenadores:</b> Objetos sin límite; <b>Apoyo</b> 1 por turno. Los fósiles se juegan como Pokémon de 40 PS.</li>
 <li><b>Atacar termina tu turno.</b> Debilidad: +20 de daño. Estados: Dormido, Paralizado, Confuso, Envenenado, Quemado.</li>
 <li>Toca una carta para verla grande y ver sus acciones. Toca el cuadro de energía para unirla.</li>
 <li>El progreso se guarda solo: puedes salir y continuar luego. Si cierras en pleno combate, cuenta como derrota.</li></ul></div><button class="btn" id="hb">Entendido</button>`);$('hb').onclick=menu}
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
function cardInfoHTML(c,slot){let h=`<h3>${esc(nm(c))}</h3>`;if(c.mut)h+=`<div class="mutinfo">🧬 Mutaciones: ${[...c.mut].map(k=>{const m=TCGRUN.MUTS[k];return m?esc(m.ic+' '+m.n+' ('+m.d+')'):''}).join(' · ')}</div>`;
 if(c.cat==='Pokemon'){h+=`<div>${ei(c.tp)} ${esc({Basic:'Básico',Stage1:'Fase 1',Stage2:'Fase 2'}[c.stage]||'')}${c.ex?' · <b>ex</b> (2 puntos)':''} · <b>${c.hp} PS</b>${slot?` <span style="color:#ff9a8a">(−${slot.dmg})</span>`:''}${c.from?` · evoluciona de ${esc(c.from)}`:''}</div>`;
  for(const a of c.abil||[])h+=`<div class="mv"><div class="t"><span>✦ Habilidad: ${esc(a.name.es||a.name.en)}</span></div><small>${txt(a.eff.es||a.eff.en)}</small></div>`;
  for(const a of c.atk)h+=`<div class="mv"><div class="t"><span>${cost(a.cs)} ${esc(a.name.es||a.name.en)}</span><span>${esc(a.dmg||'')}</span></div>${a.eff?`<small>${txt(a.eff.es||a.eff.en)}</small>`:''}</div>`;
  h+=`<div style="margin-top:4px">Debilidad: ${c.wk?ei(c.wk)+' +20':'—'} · Retirada: ${c.retreat>=99?'no':c.retreat}</div>`}
 else h+=`<div>${esc({Item:'Objeto',Supporter:'Apoyo'}[c.trainer]||c.trainer||'')}</div><div class="mv"><small>${txt(c.eff.es||c.eff.en)}</small></div>`;
 return h}
function detail(c,back){const o=overlay(`<div style="display:flex;gap:12px;flex-wrap:wrap"><div style="width:min(46vw,220px);flex:none" id="dc"></div><div style="flex:1;min-width:180px;font-size:13px">${cardInfoHTML(c)}<div class="sub" style="text-align:left">${esc(c.id)} · ${esc(c.rar)}</div></div></div><div style="margin-top:10px"><button class="btn ghost" id="b4">Cerrar</button></div>`);
 $('dc').appendChild(cardEl(c));$('b4').onclick=()=>{if(back)back();else closeOv()}}

/* ---------- partida ---------- */
/* combate genérico: o={mine,opp,opName,skill,deckId,hook(G,abandon)}; con hook (modo aventura) el resultado lo gestiona la aventura */
function startBattle(o){closeOv();ui.hook=o.hook||null;
 ui.skill=o.skill;ui.over=false;ui.D=null;ui.pend=null;
 const G=T.newGame({decks:[o.mine,o.opp],mods:o.mods,rec:true});ui.G=G;ui.opName=o.opName;ui.deckId=o.deckId;ui.sel=null;ui.tm=null;ui.busy=true;
 G.log.length=0;$('handwrap').style.display='';
 AI.autoSetup(G,OP);G.ev.length=0;
 /* tablero vacío mientras suena la presentación */
 ui.D=emptyD();render();
 vsSplash(o).then(()=>{ui.D=null;ui.busy=false;render();setupPhase()})}
function emptyD(){const G=ui.G;return{p:[0,1].map(pi=>({act:null,limbo:null,bench:[null,null,null],pts:0,deck:G.p[pi].deck.length,hand:G.p[pi].hand.length}))}}
function vsSplash(o){return new Promise(res=>{const v=o.vs||{};const tc=v.type?TC[v.type]:'#c33';
 const mineType=(o.mine.find(c=>c.cat==='Pokemon'&&c.tp&&c.tp!=='C')||{}).tp||'C';
 const ov=document.createElement('div');ov.className='ov vs';ov.id='vs';
 ov.innerHTML=`<div class="vsl" style="--c:${TC[mineType]}"><div class="vt">TÚ</div><div class="vi">${ELET[mineType]}</div><div class="vs2">${window.TCGRUNUI&&TCGRUNUI.livesHTML?TCGRUNUI.livesHTML():''}</div></div><div class="vsx">VS</div><div class="vsr" style="--c:${tc}"><div class="vt">${esc(v.name||o.opName)}</div><div class="vi">${v.type?ELET[v.type]:'❓'}</div><div class="vs2">${esc(v.deck||'')}${v.level?'<br>Nivel '+esc(v.level):''}${v.hpd?` · ${v.hpd>0?'+':''}${v.hpd} PS`:''}</div>${(v.perks||[]).length&&window.TCGRUNUI?'<div class="relrow">'+TCGRUNUI.perkChips(v.perks)+'</div>':''}${v.kind==='boss'?'<div class="vk">LÍDER</div>':v.kind==='elite'?'<div class="vk">ÉLITE</div>':''}</div>`;
 document.body.appendChild(ov);A.snd.turn(false);
 setTimeout(()=>{A.snd.ko&&0;A.flash('#fff',.35,260)},A.dur(650));
 setTimeout(()=>{ov.classList.add('out');setTimeout(()=>{ov.remove();res()},A.dur(380))},A.dur(1500))})}
function setupPhase(){const G=ui.G;const P=G.p[ME];const basics=P.hand.map((c,i)=>({c,i})).filter(x=>x.c.cat==='Pokemon'&&x.c.basic);
 const st={act:null,bench:[]};ui.setup=st;
 const draw=()=>{const o=overlay(`<h2>Prepara tu mesa</h2><p class="sub">Elige tu <b>Pokémon Activo</b>${st.act==null?'':' y hasta 3 en la <b>Banca</b>'}. Los demás Básicos se quedan en tu mano.</p><div class="coll" id="sg"></div><div style="margin-top:10px" class="col"><button class="btn ${st.act==null?'dis':''}" id="sd">Listo</button></div>`);
  const g=$('sg');basics.forEach(x=>{const w=document.createElement('div');w.style.position='relative';const el=cardEl(x.c);const role=st.act===x.i?'ACTIVO':st.bench.includes(x.i)?'BANCA':'';
   if(role){const tg=document.createElement('div');tg.className='tag';tg.style.cssText='top:4px;left:4px;background:var(--gold);color:#222';tg.textContent=role;w.appendChild(tg);el.classList.add('glow')}
   el.onclick=()=>{if(st.act===x.i){st.act=null;st.bench=[]}else if(st.bench.includes(x.i))st.bench=st.bench.filter(i=>i!==x.i);else if(st.act==null)st.act=x.i;else if(st.bench.length<3)st.bench.push(x.i);draw()};
   w.appendChild(el);g.appendChild(w)});
  $('sd').onclick=async()=>{if(st.act==null)return;closeOv();const pre=new Set(G.p[ME].hand);T.setup(G,ME,st.act,st.bench);ui.setup=null;ui.pend=new Set(G.p[ME].hand.filter(c=>!pre.has(c)));ui.busy=true;await dealIn();await playEvents();ui.busy=false;toast(G.first===ME?'¡Empiezas tú!':'Empieza la IA',1300);await afterAction()}};draw()}
async function dealIn(){const G=ui.G;const D=emptyD();ui.D=D;
 const ds=[0,0];for(const e of G.ev)if(e[0]==='draw')ds[e[1]]+=e[2];
 for(const pi of [0,1]){D.p[pi].hand=G.p[pi].hand.length-ds[pi];D.p[pi].deck=G.p[pi].deck.length+ds[pi]}
 renderBoard();await A.wait(250);
 for(const pi of [ME,OP])for(const s of [-1,0,1,2]){const sl=T.slotAt(G,pi,s);if(!sl)continue;const d=mkd(sl);d.dmg=0;d.en=[];d.st={};setD(pi,s,d);renderBoard();await placeFx(pi,s);await A.wait(120)}}


/* ---------- render ---------- */
function hpClass(s){const f=(s.c.hp-s.dmg)/s.c.hp;return f<.3?'low':f<.6?'mid':''}
function slotHTML(pi,s,sl){const id=`s${pi}_${s}`;const w=document.createElement('div');w.className='slot'+(s<0?' act':'');w.id=id;w.dataset.p=pi;w.dataset.s=s;
 if(!sl){const e=document.createElement('div');e.className='empty';w.appendChild(e);return w}
 const el=cardEl(sl.c);w.appendChild(el);w.style.setProperty('--tc',TC[sl.c.tp]||'#fff');for(const k of Object.keys(sl.st))w.classList.add('st-'+k);
 if(ui.tm&&ui.tm.targets.some(t=>t.p===pi&&t.s===s))el.classList.add('glow');
 const b=document.createElement('div');b.className='badges';
 b.innerHTML=`<div class="hpbar ${hpClass(sl)}"><i style="width:${Math.max(0,100*(sl.c.hp-sl.dmg)/sl.c.hp)}%"></i><span class="hptxt">${Math.max(0,sl.c.hp-sl.dmg)}/${sl.c.hp}</span></div>`;w.appendChild(b);if(sl.en.length){const ep=document.createElement('div');ep.className='enpill';ep.innerHTML=sl.en.map(t=>ei(t)).join('');w.appendChild(ep)}
 const stt=Object.keys(sl.st);if(stt.length){const d=document.createElement('div');d.className='stat';d.innerHTML=stt.map(k=>`<span title="${k}">${{asleep:'💤',poisoned:'☠️',burned:'🔥',confused:'😵',paralyzed:'⚡'}[k]}</span>`).join('');w.appendChild(d)}
 if(sl.stack.length>1){const t=document.createElement('div');t.className='tag';t.textContent=['','Fase 1','Fase 2'][sl.c.stg]||'';if(t.textContent)w.appendChild(t)}
 w.onclick=()=>onSlot(pi,s);return w}
function sideEl(pi){const G=ui.G,D=ui.D?ui.D.p[pi]:null,P=D||G.p[pi];const d=document.createElement('div');d.className='side '+(pi===ME?'me':'opp');
 const pts=D?D.pts:G.p[pi].pts,deckN=D?D.deck:G.p[pi].deck.length,handN=D?D.hand:G.p[pi].hand.length;
 const hud=document.createElement('div');hud.className='hud';
 hud.innerHTML=`<span>${pi===ME?'Tú':'IA'}</span><span class="orbs">${[0,1,2].map(i=>`<i class="orb ${i<pts?'on':''}" id="ob${pi}_${i}"></i>`).join('')}</span><span id="dk${pi}">🂠 ${deckN}</span>${pi===OP?`<span class="backs" id="hn1">${'<i></i>'.repeat(handN)}</span>`:`<span id="hn0">✋ ${handN}</span>`}`;
 const act=document.createElement('div');act.className='row';act.appendChild(slotHTML(pi,P.act?-1:(P.limbo?-2:-1),P.act||P.limbo||null));
 const ben=document.createElement('div');ben.className='row';for(let i=0;i<3;i++)ben.appendChild(slotHTML(pi,i,P.bench[i]));
 d.append(act,ben,hud);
 return d}
function renderBoard(){const G=ui.G;if(!G)return;
 root.innerHTML='';root.append(sideEl(OP));const mid=document.createElement('div');mid.className='mid';mid.textContent=G.phase==='setup'?'preparación':(G.over?'fin de la partida':(G.cur===ME?'tu turno · '+G.turn:'turno de la IA · '+G.turn));root.append(mid);root.append(sideEl(ME));
 if(ui.tm){const p=document.createElement('div');p.className='prompt';p.innerHTML=`<span>${esc(ui.tm.prompt)}</span>${ui.tm.cancel===false?'':'<button class="ib" id="tmx">Cancelar</button>'}`;root.append(p);const x=p.querySelector('#tmx');if(x)x.onclick=()=>{ui.tm=null;render()}}}
function render(){const G=ui.G;if(!G)return;
 renderBoard();
 $('turnTxt').textContent=G.over?'Fin':(G.phase==='setup'?'Preparación':(G.cur===ME?`Tu turno (${G.turn})`:`Turno de la IA (${G.turn})`));
 $('runhud').innerHTML=window.TCGRUNUI&&TCGRUNUI.hudHTML?TCGRUNUI.hudHTML():'';
 renderHand();renderActs();renderLog()}
function renderHand(){const G=ui.G,P=G.p[ME];const h=$('hand');h.innerHTML='';const L=T.legal(G,ME);
 const n=P.hand.length;P.hand.forEach((c,i)=>{const el=cardEl(c);const can=L.some(a=>a.h===i);if(!can||G.cur!==ME||G.pend)el.classList.add('no');if(ui.sel&&ui.sel.hand===i)el.classList.add('sel');if(ui.pend&&ui.pend.has(c))el.classList.add('pend');const m=i-(n-1)/2;el.style.setProperty('--r',(m*(n>6?2:3))+'deg');el.style.setProperty('--y',(Math.abs(m)*(n>6?1.5:3))+'px');el.dataset.h=i;el.onclick=()=>onHand(i);h.appendChild(el)})}
function renderActs(){const G=ui.G,P=G.p[ME];const a=$('acts');a.innerHTML='';if(G.phase==='setup')return;
 const mine=G.cur===ME&&!G.pend&&!G.over&&!ui.busy;
 const ez=document.createElement('div');const ready=mine&&P.ez.cur&&!P.att;ez.className='ez'+(ready?' ready':'')+(ui.ezFlash&&P.ez.cur?' newen':'');ui.ezFlash=false;ez.id='ezb';ez.innerHTML=`Energía: ${P.ez.cur?ei(P.ez.cur):'—'}${P.att?' (usada)':''}`;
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
 const pre=new Set(G.p[ME].hand);takeD();
 const ok=T.act(G,ME,a);if(!ok){ui.D=null;toast('Acción no válida');render();return}
 ui.pend=new Set(G.p[ME].hand.filter(c=>!pre.has(c)));ui.busy=true;
 renderBoard();renderHand();renderActs();await playEvents();ui.busy=false;await afterAction()}
async function afterAction(){const G=ui.G;if(!G)return;render();
 if(G.over)return finish();
 /* la IA actúa si le toca o debe elegir activo */
 if(G.phase==='play'&&((G.pend&&G.pend.p===OP)||(!G.pend&&G.cur===OP))){await aiLoop();return}
 if(G.pend&&G.pend.p===ME){ui.tm=null;targetMode('Tu Pokémon Activo fue derrotado: elige el siguiente',G.p[ME].bench.map((s,i)=>s?{p:ME,s:i}:null).filter(Boolean).concat(G.p[ME].limbo?[{p:ME,s:-2}]:[]),t=>doAct({t:'promote',s:t.s}),false);return}
 renderHand()}
async function aiLoop(){const G=ui.G;ui.busy=true;render();let guard=0;
 while(!G.over&&guard++<40){const pi=OP;const myTurn=!G.pend&&G.cur===OP,pend=G.pend&&G.pend.p===OP;if(!myTurn&&!pend)break;
  await A.wait(G.pend?450:700);const a=AI.next(G,OP,{skill:ui.skill});if(!a)break;
  const pre=new Set(G.p[ME].hand);takeD();
  const ok=T.act(G,OP,a);if(!ok){T.act(G,OP,{t:'end'})}
  ui.pend=new Set(G.p[ME].hand.filter(c=>!pre.has(c)));
  renderBoard();renderHand();await playEvents()}
 ui.busy=false;render();
 if(G.over)return finish();
 if(G.pend&&G.pend.p===ME){await afterAction();return}
 if(G.cur===ME)toast('¡Tu turno!',1200)}
/* ---------- estado visual (D): copia del tablero que se va actualizando evento a evento ---------- */
function mkd(sl){return sl?{c:sl.c,stack:sl.stack.slice(),dmg:sl.dmg,en:sl.en.slice(),st:Object.assign({},sl.st)}:null}
function takeD(){const G=ui.G;ui.D={p:[0,1].map(pi=>{const P=G.p[pi];return{act:mkd(P.act),limbo:mkd(P.limbo),bench:P.bench.map(mkd),pts:P.pts,deck:P.deck.length,hand:P.hand.length}})}}
const dSlot=(pi,s)=>{const P=ui.D.p[pi];return s===-1?(P.act||P.limbo):s===-2?P.limbo:P.bench[s]};
function setD(pi,s,v){const P=ui.D.p[pi];if(s===-1)P.act=v;else if(s===-2)P.limbo=v;else P.bench[s]=v}
function syncSide(pi){const P=ui.G.p[pi],D=ui.D.p[pi];D.act=mkd(P.act);D.limbo=mkd(P.limbo);D.bench=P.bench.map(mkd)}
const el$=(pi,s)=>$('s'+pi+'_'+s)||(s===-1?$('s'+pi+'_-2'):null);
const typeOfAtk=(sl,i)=>{const a=sl&&sl.c.atk[i];if(!a)return sl&&sl.c.tp||'C';const t=a.cs.find(x=>x!=='C');return t||(sl.c.tp&&sl.c.tp!=='C'?sl.c.tp:'C')};
const STFX={poisoned:['☠️','#b050d0','Envenenado'],burned:['🔥','#ff7a2a','Quemado'],asleep:['💤','#7a9be0','Dormido'],paralyzed:['⚡','#ffe14a','Paralizado'],confused:['💫','#e07ae0','Confuso']};
async function placeFx(pi,s){const w=el$(pi,s);if(!w)return;const r=A.rc(w);A.snd.place();
 A.ring(A.mid(r),'rgba(255,255,255,.7)',Math.max(50,r.width*.9),420);A.burst({x:r.left+r.width/2,y:r.bottom-6},{n:8,color:'rgba(255,255,255,.8)',spread:40,dur:420,size:6,dir:-Math.PI/2,cone:1.4});
 await A.run(w,[{transform:'translateY(-80px) scale(1.55)',opacity:0},{transform:'translateY(6px) scale(.97)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.3,1.1,.6,1)',fill:'none'})}
function tweenHp(pi,s,oldL,newL){const w=el$(pi,s);if(!w)return;const i=w.querySelector('.hpbar i'),t=w.querySelector('.hptxt'),b=w.querySelector('.hpbar');if(!i)return;
 const max=(dSlot(pi,s)||{c:{hp:1}}).c.hp;i.style.transition='none';i.style.width=(100*oldL/max)+'%';void i.offsetWidth;i.style.transition='width '+(A.dur(520)/1000)+'s ease';i.style.width=(100*newL/max)+'%';
 A.count(t,oldL,newL,520,v=>v+'/'+max);const f=newL/max;b.classList.toggle('low',f<.3);b.classList.toggle('mid',f>=.3&&f<.6)}
async function playEvents(){const G=ui.G;const evs=G.ev.splice(0);if(!ui.D)takeD();
 const ctx={atk:null,lastKo:null};
 for(const e of evs){try{await playEv(e,ctx)}catch(err){console.error('anim',err)}}
 ui.D=null;ui.pend=null;ui.dealt=null;render()}
async function playEv(e,ctx){const G=ui.G,k=e[0];
 switch(k){
 case'turn':{const [,cur,tn]=e;if(G.phase!=='play')return;const mine=cur===ME;ctx.atk=null;A.snd.turn(mine);if(mine)ui.ezFlash=true;
  await A.banner(mine?'TU TURNO':'TURNO RIVAL','Turno '+tn,{color:mine?'#9ff0b8':'#ffb0a5',glow:mine?'#2fbf5a':'#d33',dur:900,size:30,top:'40%'});break}
 case'draw':{const [,pi,n]=e;const D=ui.D.p[pi];const from=A.rc($('dk'+pi)),to=pi===ME?A.rc($('hand')):A.rc($('hn1'));
  const fl=[];for(let i=0;i<n;i++){fl.push(A.fly({from,to,w:26,h:36,css:'border-radius:4px;background:linear-gradient(135deg,#d33,#7a1c1c);border:1px solid #fff9;box-shadow:0 2px 6px #0008;z-index:4',dur:430,delay:i*140,arc:50,rot:pi===ME?0:180}));setTimeout(()=>A.snd.draw(),A.dur(i*140+260))}
  await Promise.all(fl);D.hand+=n;D.deck=Math.max(0,D.deck-n);
  if(pi===ME&&ui.pend){ui.dealt=ui.pend;ui.pend=null;renderBoard();renderHand();ui.dealt=null}else renderBoard();break}
 case'play':{const [,pi,f]=e;const t=T.slotAt(G,pi,f);if(!t)break;const d=mkd(t);d.dmg=0;d.en=[];d.st={};d.stack=[t.stack[0]];d.c=t.stack[0];setD(pi,f,d);const D=ui.D.p[pi];D.hand=Math.max(0,D.hand-1);renderBoard();await placeFx(pi,f);break}
 case'evolve':{const [,pi,s]=e;const t=T.slotAt(G,pi,s),d=dSlot(pi,s);if(!d||!t)break;const D=ui.D.p[pi];D.hand=Math.max(0,D.hand-1);
  const r=A.rc(el$(pi,s));A.snd.evolve();A.flash('#fff',.45,400);A.glow(r,'#fff6b0',500);await A.wait(280);
  d.c=t.c;d.stack=t.stack.slice();renderBoard();const w2=el$(pi,s),r2=A.rc(w2),m=A.mid(r2);
  A.ring(m,'#ffe27a',Math.max(110,r2.width*1.6),800);A.burst(m,{n:20,color:'#ffe27a',spread:110,dur:800,size:9,stagger:15});A.burst(m,{n:8,spread:90,dur:900,ch:'✦',size:10});
  A.text({x:m.x,y:r2.top},'¡EVOLUCIÓN!',{color:'#fff6b0',stroke:'#b8860b',size:24,dur:1300});
  await A.run(w2,[{transform:'scale(.6) rotateY(180deg)',filter:'brightness(4)'},{transform:'scale(1.16) rotateY(0deg)',filter:'brightness(1.7)',offset:.55},{transform:'none',filter:'none'}],{duration:720,easing:'ease-out',fill:'none'});await A.wait(250);break}
 case'energy':{const [,pi,s,t]=e;const d=dSlot(pi,s);if(!d)break;
  if(typeof t==='string'){const src=pi===ME?(A.rc($('ezb'))||A.rc($('hand'))):(A.rc($('hn1'))||A.rc($('dk1')));const w=el$(pi,s);const to=A.rc(w);const col=TC[t]||'#fff';
   A.snd.energy(t);await A.fly({from:src,to,w:26,html:ei(t,'width:26px;height:26px;font-size:15px;line-height:24px;display:block;box-shadow:0 0 12px '+col),dur:480,arc:40,trail:col,css:'z-index:6',endScale:1});
   d.en.push(t);renderBoard();const w2=el$(pi,s);const chip=w2&&w2.querySelector('.enpill .ei:last-child');if(chip)A.run(chip,[{transform:'scale(2.4)',filter:'brightness(2.5)'},{transform:'scale(1)',filter:'none'}],{duration:380,fill:'none',easing:'ease-out'});
   A.ring(A.mid(A.rc(w2)),col,80,450);A.burst(A.mid(A.rc(w2)),{n:8,color:col,spread:40,dur:450,size:6});await A.wait(260)}
  else if(typeof t==='number'&&t<0){const n=-t;const w=el$(pi,s);const m=A.mid(A.rc(w));A.snd.unenergy();for(let i=0;i<n&&d.en.length;i++){const x=d.en.pop();A.fly({from:A.rc(w),to:{left:m.x-10,top:m.y-110,width:20,height:20},w:22,html:ei(x,'width:22px;height:22px;font-size:13px;line-height:20px;display:block'),dur:620,arc:10,fadeOut:true,delay:i*90,css:'z-index:6'})}renderBoard();await A.wait(420+n*60)}
  break}
 case'trainer':{const [,pi,id]=e;const c=T.DB[id];const D=ui.D.p[pi];D.hand=Math.max(0,D.hand-1);renderBoard();
  const wrap=A.el('left:50%;top:44%;width:min(44vw,190px);z-index:6;transform:translate(-50%,-50%)');const ce=cardEl(c);wrap.appendChild(ce);
  const lb=document.createElement('div');lb.style.cssText='text-align:center;font-weight:900;margin-top:6px;text-shadow:0 0 6px #000,0 0 6px #000;font-size:15px;color:#ffe27a';lb.textContent=(pi===ME?'Usas ':'La IA usa ')+nm(c);wrap.appendChild(lb);
  A.snd.trainer();await A.run(wrap,[{transform:'translate(-50%,-20%) scale(.3) rotate(-14deg)',opacity:0},{transform:'translate(-50%,-50%) scale(1.06) rotate(0)',opacity:1,offset:.22},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.82},{transform:'translate(-50%,-95%) scale(.7)',opacity:0}],{duration:1350,easing:'ease-out'});wrap.remove();break}
 case'ability':{const [,pi,s,n]=e;const w=el$(pi,s);const r=A.rc(w);if(!r)break;A.snd.ability();A.glow(r,'#9fe8ff',700);A.text({x:r.left+r.width/2,y:r.top},'✦ '+n,{color:'#bff0ff',stroke:'#0a6a8a',size:18,dur:1200});await A.wait(650);break}
 case'attack':{const [,pi,i]=e;const sl=dSlot(pi,-1);if(!sl)break;const t=typeOfAtk(sl,i),ty=A.typeFx(t);ctx.atk={pi,t,ty};
  const aw=el$(pi,-1),dw=el$(1-pi,-1);const ar=A.rc(aw),dr=A.rc(dw);if(!ar)break;const an=sl.c.atk[i];
  A.banner(an?(an.name.es||an.name.en):'Ataque',(pi===ME?'Tu ':'')+nm(sl.c),{color:ty.col,glow:ty.col,dur:1000,size:24,top:'34%',bg:'rgba(0,0,0,.7)'});
  A.snd.charge(t);A.glow(ar,ty.col,520);A.burst(A.mid(ar),{n:14,color:ty.col,spread:60,dur:520,stagger:10});await A.wait(440);
  if(dr){const m=A.mid(ar),m2=A.mid(dr);const dx=(m2.x-m.x)*.35,dy=(m2.y-m.y)*.35;
   const lunge=A.run(aw,[{transform:'none'},{transform:`translate(${-dx*.25}px,${-dy*.25}px) scale(1.05)`,offset:.3},{transform:`translate(${dx}px,${dy}px) scale(1.14)`,offset:.62},{transform:'none'}],{duration:440,easing:'ease-in-out',fill:'none'});
   const pr=A.fly({from:ar,to:dr,w:30,html:ty.ch,css:'font-size:26px;line-height:30px;text-align:center;filter:drop-shadow(0 0 8px '+ty.col+');z-index:6',dur:380,delay:150,arc:20,trail:ty.col,endScale:1.5,rot:pi===ME?40:-40});
   await Promise.all([lunge,pr]);A.burst(A.mid(dr),{n:12,color:ty.col,spread:70,dur:500,ch:ty.ch,size:9})}break}
 case'dmg':{const [,pi,s,d,weak]=e;const sl=dSlot(pi,s);const w=el$(pi,s);if(!sl||!w){syncSide(pi);renderBoard();break}
  const r=A.rc(w),m=A.mid(r);const ty=ctx.atk?ctx.atk.ty:{col:'#fff',ch:'✦'};const max=sl.c.hp,oldL=Math.max(0,max-sl.dmg);
  A.snd.hit(d);if(weak)setTimeout(()=>A.snd.weak(),A.dur(120));
  A.flash(ty.col,Math.min(.4,.1+d/420),240);A.ring(m,ty.col,Math.max(90,r.width),460);A.burst(m,{n:10+Math.min(22,d/7|0),color:ty.col,spread:60+Math.min(80,d),dur:560});
  if(d>=100)A.quake(11);else if(d>=50)A.quake(5);
  A.text({x:m.x,y:r.top+r.height*.3},'-'+d,{size:Math.min(52,24+d/5),color:weak?'#ffe27a':'#fff',stroke:weak?'#b36b00':'#c00',dur:1200});
  if(weak){A.text({x:m.x,y:r.top},'¡DEBILIDAD!',{size:15,color:'#ffe27a',stroke:'#7a3d00',dur:1300});A.burst(m,{n:8,spread:80,dur:700,ch:'⚡',size:10})}
  await A.shake(w,Math.min(14,4+d/12),380);
  sl.dmg+=d;renderBoard();tweenHp(pi,s,oldL,Math.max(0,max-sl.dmg));await A.wait(520);break}
 case'heal':{const [,pi,s,h]=e;const sl=dSlot(pi,s);const w=el$(pi,s);if(!sl||!w){syncSide(pi);renderBoard();break}
  const r=A.rc(w),m=A.mid(r),max=sl.c.hp,oldL=Math.max(0,max-sl.dmg);A.snd.heal();sl.dmg=Math.max(0,sl.dmg-h);renderBoard();tweenHp(pi,s,oldL,Math.max(0,max-sl.dmg));
  A.glow(A.rc(el$(pi,s)),'#7dff9a',700);A.burst(m,{n:12,color:'#7dff9a',spread:60,dur:900,dir:-Math.PI/2,cone:1,grav:-30,ch:'✚',size:9});A.text({x:m.x,y:r.top+r.height*.3},'+'+h,{size:30,color:'#7dff9a',stroke:'#0a6a22',dur:1100});await A.wait(650);break}
 case'status':{const [,pi,s,st]=e;const sl=dSlot(pi,s);const w=el$(pi,s);if(!sl||!w)break;const r=A.rc(w),m=A.mid(r);
  if(st==='wake'){delete sl.st.asleep;delete sl.st.paralyzed;renderBoard();A.snd.status('wake');A.burst(m,{n:10,color:'#fff6b0',spread:55,dur:700,ch:'✦',size:10});A.text({x:m.x,y:r.top},'¡Recuperado!',{size:16,color:'#d8ffe0',stroke:'#0a6a22',dur:1100});await A.wait(450);break}
  const fx=STFX[st];if(['asleep','confused','paralyzed'].includes(st)){delete sl.st.asleep;delete sl.st.confused;delete sl.st.paralyzed}sl.st[st]=1;
  A.snd.status(st);A.glow(r,fx?fx[1]:'#fff',650);renderBoard();if(fx){A.ring(m,fx[1],100,520);A.burst(m,{n:10,color:fx[1],spread:55,dur:800,ch:fx[0],size:10,dir:-Math.PI/2,cone:1.4,grav:-20});A.text({x:m.x,y:r.top},fx[0]+' '+fx[2],{size:17,color:fx[1],stroke:'#000',dur:1300})}await A.wait(600);break}
 case'ko':{const [,pi,s,name]=e;const w=el$(pi,s);const r=A.rc(w);const card=w&&w.querySelector('.card');const d=dSlot(pi,s);ctx.lastKo=r;ctx.atk=ctx.atk;
  A.snd.ko();const big=d&&d.c.ex;
  if(card&&r){const mk=clip=>{const g=A.el(`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.width*1.4}px;clip-path:${clip};z-index:7`);g.appendChild(card.cloneNode(true));return g};
   const L=mk('inset(0 50% 0 0)'),Rr=mk('inset(0 0 0 50%)');const m=A.mid(r);
   setD(pi,s===-2?-2:s,null);if(s===-1&&ui.D.p[pi].limbo&&false){}renderBoard();
   A.burst(m,{n:big?34:22,color:TC[d?d.c.tp:'C']||'#aaa',spread:big?150:110,dur:800,grav:70,stagger:8});A.text(m,big?'¡KO! ex':'¡KO!',{size:big?44:36,color:'#fff',stroke:'#c00',dur:1300});A.quake(big?9:5);
   toast(name+' fue derrotado',1300);
   await Promise.all([A.run(L,[{transform:'none',filter:'none'},{transform:'translate(-3px,0) rotate(-2deg)',filter:'brightness(1.8)',offset:.2},{transform:'translate(-6px,2px)',filter:'brightness(1.8)',offset:.35},{transform:'translate(-46px,90px) rotate(-22deg)',opacity:0,filter:'grayscale(1)'}],{duration:900,easing:'ease-in'}).then(n=>n.remove()),A.run(Rr,[{transform:'none',filter:'none'},{transform:'translate(3px,0) rotate(2deg)',filter:'brightness(1.8)',offset:.2},{transform:'translate(6px,2px)',filter:'brightness(1.8)',offset:.35},{transform:'translate(46px,110px) rotate(24deg)',opacity:0,filter:'grayscale(1)'}],{duration:900,easing:'ease-in'}).then(n=>n.remove())])}
  else{setD(pi,s,null);renderBoard()}break}
 case'pts':{const [,pi,n]=e;const D=ui.D.p[pi];const from=ctx.lastKo||A.rc(el$(1-pi,-1));const gain=n-D.pts;A.snd.pts();
  const fl=[];for(let q=0;q<gain;q++){const to=A.rc($('ob'+pi+'_'+(D.pts+q)));if(to&&from)fl.push(A.fly({from,to,w:24,html:'⭐',css:'font-size:22px;line-height:24px;text-align:center;filter:drop-shadow(0 0 8px #ffd34a);z-index:8',dur:650,delay:q*180,arc:80,trail:'#ffd34a',endScale:.7}))}
  await Promise.all(fl);D.pts=n;renderBoard();for(let q=1;q<=gain;q++){const o=$('ob'+pi+'_'+(n-q));if(o){const m=A.mid(A.rc(o));A.ring(m,'#ffd34a',50,500);A.burst(m,{n:10,color:'#ffd34a',spread:40,dur:600,size:6})}}await A.wait(250);break}
 case'promote':{const [,pi,s]=e;const D=ui.D.p[pi];const fromR=A.rc(el$(pi,s));
  if(s===-2){D.act=D.limbo;D.limbo=null}else{D.act=D.bench[s];D.bench[s]=null;if(D.limbo){const f=D.bench.findIndex(x=>!x);D.bench[f<0?s:f]=D.limbo;D.limbo=null}}
  A.snd.swap();renderBoard();const w=el$(pi,-1);const to=A.rc(w);
  if(w&&fromR&&to){const dx=fromR.left-to.left,dy=fromR.top-to.top,sc=fromR.width/to.width;await A.run(w,[{transform:`translate(${dx}px,${dy}px) scale(${sc})`},{transform:'translate(0,0) scale(1.1)',offset:.8},{transform:'none'}],{duration:520,easing:'cubic-bezier(.3,1.1,.5,1)',fill:'none'});A.ring(A.mid(to),'rgba(255,255,255,.8)',90,420)}break}
 case'switch':{const [,pi]=e;syncSide(pi);A.snd.swap();renderBoard();const w=el$(pi,-1);const r=A.rc(w);
  if(w){A.ring(A.mid(r),'#bfe9ff',90,450);await A.run(w,[{transform:'scale(.55) rotate(-10deg)',opacity:.2,filter:'brightness(2.4)'},{transform:'scale(1.1) rotate(2deg)',opacity:1,offset:.6},{transform:'none',filter:'none'}],{duration:520,easing:'ease-out',fill:'none'})}break}
 case'coin':{coin(e[1]);await A.wait(900);break}
 case'peek':{toast('Miras: '+(e[2].length?e[2].map(i=>nm(T.DB[i])).join(', '):'nada'),2400);await A.wait(500);break}
 case'endturn':ctx.atk=null;break}}
function coin(h){A.snd.coin();const c=document.createElement('div');c.className='coin';c.textContent=h?'★':'✖';c.style.animationDuration=(A.dur(900)/1000)+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),A.dur(950));toast(h?'¡Cara!':'¡Cruz!',900)}
function finish(){const G=ui.G;if(ui.over)return;ui.over=true;render();
 if(ui.hook){const h=ui.hook;ui.hook=null;G.winner===ME?A.snd.win():A.snd.lose();if(G.winner===ME)A.confetti();setTimeout(()=>h(G,false),A.dur(1300));return}
 setTimeout(()=>{overlay(`<div class="logo">${G.winner===ME?'¡VICTORIA!':G.winner===OP?'DERROTA':'EMPATE'}</div><div class="col"><button class="btn" id="mm">Menú</button></div>`);$('mm').onclick=menu},900)}

/* ---------- barra superior ---------- */
$('bMenu').onclick=()=>{if(ui.G&&!ui.G.over){const o=overlay(`<h2>Pausa</h2><div class="col"><button class="btn" id="pr">▶ Continuar</button><button class="btn ghost" id="ps">${SND?'🔊 Sonido: sí':'🔇 Sonido: no'}</button><button class="btn red" id="pq">${ui.hook?'Abandonar combate (pierdes 1 vida)':'Salir al menú'}</button></div>`);
  $('pr').onclick=closeOv;$('ps').onclick=()=>{SND=!SND;A.muted=!SND;$('ps').textContent=SND?'🔊 Sonido: sí':'🔇 Sonido: no'};$('pq').onclick=()=>{if(ui.hook){const h=ui.hook;ui.hook=null;const G=ui.G;G.over=true;G.winner=OP;G.why='abandono';ui.over=true;closeOv();h(G,true);return}SAVE.losses++;save();menu()}}else menu()};
$('bLog').onclick=()=>{ui.logOpen=!ui.logOpen;renderLog()};
window.TCGUI={ui,takeD,startBattle,render,menu,doAct,afterAction,AI,overlay,closeOv,cardEl,toast,ei,esc,nm,detail,cardInfoHTML,txt,sfx,SAVE,save,ELET,cost,deckView,collection};
menu();
})();
