/* Frente de Batalla TCG — Fase 2: estructura de la partida roguelike (mapa, enemigos, recompensas, tienda, descanso, eventos, guardado).
   Lógica pura y determinista (semilla guardada en la partida); sin DOM, se prueba con node tools/tcg_run_test.js */
(function(){
const T=window.TCG,AI=window.TCGAI;
const RUN={};
const KEY='fbTcgRun1';
const MAXCOPY=3,MINDECK=12,FLOORS=10;      /* pisos 0..9, el 9 es el jefe */
RUN.MAXCOPY=MAXCOPY;RUN.MINDECK=MINDECK;RUN.FLOORS=FLOORS;
RUN.DIFF=[
 {n:'Fácil',lives:4,skill:-.15,hp:-10,coin:1.25},
 {n:'Normal',lives:3,skill:0,hp:0,coin:1},
 {n:'Difícil',lives:3,skill:.08,hp:10,coin:.85}];
RUN.NODE={battle:{ic:'⚔️',n:'Combate'},elite:{ic:'👑',n:'Élite'},shop:{ic:'🛒',n:'Tienda'},rest:{ic:'🏕️',n:'Descanso'},event:{ic:'❓',n:'Misterio'},boss:{ic:'🏆',n:'Líder'}};
/* líder de gimnasio (Entrenador real del juego) que lidera cada mazo */
RUN.LEADER={fuego:'Blaine',agua:'Misty',planta:'Erika',rayo:'Lt. Surge',psiquico:'Sabrina',lucha:'Brock',oscuro:'Koga',metal:'Giovanni',mew:'Sabrina'};
const CLASES=['Entrenador','Aficionado','Excursionista','Pescador','Joven','Cazabichos','Karateka','Campista'];

/* ---------- aleatoriedad con estado guardable ---------- */
function rnd(R){R.rs=(R.rs+0x6D2B79F5)|0;let t=Math.imul(R.rs^R.rs>>>15,1|R.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ri=(R,n)=>Math.floor(rnd(R)*n);
const pickOne=(R,a)=>a[ri(R,a.length)];
function shuffled(R,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(R,i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function wpick(R,items,w){let tot=0;for(const x of items)tot+=w(x);if(tot<=0)return null;let r=rnd(R)*tot;for(const x of items){r-=w(x);if(r<=0)return x}return items[items.length-1]}

/* ---------- cartas ---------- */
RUN.tier=function(c){const r=c.rar||'';if(r==='One Diamond')return 1;if(r==='Two Diamond')return 2;if(r==='Three Diamond')return 3;if(r==='Four Diamond')return 4;if(/Star|Crown/.test(r))return 4;return c.ex?3:2};
RUN.price=function(c){return[0,18,32,55,85][RUN.tier(c)]};
let POOL=null;
function pool(){if(POOL)return POOL;POOL=T.canonCards().filter(c=>T.playable(c));return POOL}
const TRTYPE={'Blaine':'R','Misty':'W','Erika':'G','Lt. Surge':'L','Sabrina':'P','Brock':'F','Koga':'D'};
function deckInfo(R){const names={},froms={},types=new Set(),cnt={};
 for(const id of R.deck){const c=T.DB[id];if(!c)continue;cnt[c.name.en]=(cnt[c.name.en]||0)+1;
  if(c.cat==='Pokemon'){names[c.name.en]=1;if(c.from)froms[c.from]=1;if(c.tp&&c.tp!=='C')types.add(c.tp);for(const a of c.atk||[])for(const e of a.cs)if(e!=='C')types.add(e)}}
 return{names,froms,types,cnt}}
RUN.copies=function(R,c){let n=0;for(const id of R.deck)if(T.DB[id].name.en===c.name.en)n++;return n};
function isRelated(c,inf){if(c.cat!=='Pokemon')return false;return !!(inf.names[c.name.en]||inf.froms[c.name.en]||(c.from&&inf.names[c.from]))}
function inType(c,inf){if(c.cat==='Pokemon')return inf.types.has(c.tp)||c.tp==='C';const t=TRTYPE[c.name.en];return !!t&&inf.types.has(t)}
/* elige n cartas distintas para ofrecer: opts {tiers:{1:w,..}, minTier, n, exclude:Set de nombres, trainers:boolean} */
RUN.offer=function(R,opts){const inf=deckInfo(R),n=opts.n||3,out=[],used=new Set(opts.exclude||[]);
 const ok=c=>!used.has(c.name.en)&&RUN.copies(R,c)<MAXCOPY&&RUN.tier(c)>=(opts.minTier||1);
 const tw=opts.tiers||{1:.55,2:.3,3:.12,4:.03};
 for(let k=0;k<n;k++){
  const tier=+wpick(R,[1,2,3,4].filter(t=>t>=(opts.minTier||1)),t=>tw[t]||0.01);
  const mode=rnd(R);
  let cand=pool().filter(c=>ok(c)&&RUN.tier(c)===tier);
  let sub=[];
  if(mode<.5)sub=cand.filter(c=>isRelated(c,inf));
  if(!sub.length&&mode<.8)sub=cand.filter(c=>inType(c,inf));
  if(!sub.length)sub=cand;
  if(!sub.length)sub=pool().filter(ok);
  if(!sub.length)break;
  /* los Pokémon de tier alto y las líneas completas pesan más; evita fósiles sueltos */
  const c=wpick(R,sub,c=>c.fossil?.4:1);used.add(c.name.en);out.push(c.id)}
 return out};

/* ---------- mapa ---------- */
const LANES=4;
function genMap(R){
 const floors=[];
 const lanesFor=f=>f===0?3:f===FLOORS-1?1:f===FLOORS-2?2:(rnd(R)<.5?3:4);
 for(let f=0;f<FLOORS;f++){
  let ls;if(f===FLOORS-1)ls=[1];else{ls=shuffled(R,[0,1,2,3]).slice(0,lanesFor(f)).sort((a,b)=>a-b)}
  floors.push(ls.map(l=>({id:f+'-'+l,f,l,t:'battle',out:[],done:false})))}
 /* tipos */
 for(let f=0;f<FLOORS;f++)for(const nd of floors[f]){
  if(f===0){nd.t='battle';continue}
  if(f===FLOORS-1){nd.t='boss';continue}
  if(f===FLOORS-2){nd.t='rest';continue}
  const w={battle:.5,event:.2,shop:f>=2?.1:0,rest:f>=3?.1:0,elite:f>=3?(f>=5?.2:.1):0};
  nd.t=wpick(R,Object.keys(w).filter(k=>w[k]>0),k=>w[k])}
 /* garantías: una tienda en pisos 2-5, una élite en 4-7, un descanso en 4-6, tienda extra en el piso previo al jefe */
 const guarantee=(type,from,to)=>{const all=[];for(let f=from;f<=to;f++)for(const nd of floors[f])all.push(nd);
  if(all.some(n=>n.t===type))return;const c=all.filter(n=>n.t==='battle'||n.t==='event');if(c.length)pickOne(R,c).t=type};
 guarantee('shop',2,5);guarantee('elite',4,7);guarantee('rest',4,6);
 /* piso previo al jefe: uno es tienda si hay dos nodos */
 const pre=floors[FLOORS-2];if(pre.length>1&&rnd(R)<.7)pre[ri(R,pre.length)].t='shop';if(!pre.some(n=>n.t==='rest'))pre[0].t='rest';
 /* conexiones */
 for(let f=0;f<FLOORS-1;f++){const A=floors[f],B=floors[f+1];
  for(const a of A){let near=B.filter(b=>Math.abs(b.l-a.l)<=1);if(!near.length){const d=Math.min(...B.map(b=>Math.abs(b.l-a.l)));near=B.filter(b=>Math.abs(b.l-a.l)===d)}
   const k=near.length>1&&rnd(R)<.6?2:1;for(const b of shuffled(R,near).slice(0,k))if(!a.out.includes(b.id))a.out.push(b.id)}
  for(const b of B){if(!A.some(a=>a.out.includes(b.id))){const d=Math.min(...A.map(a=>Math.abs(a.l-b.l)));const a=pickOne(R,A.filter(a=>Math.abs(a.l-b.l)===d));a.out.push(b.id)}}}
 return floors}
RUN.node=function(R,id){for(const fl of R.map)for(const n of fl)if(n.id===id)return n;return null};
RUN.available=function(R){if(R.over)return[];if(R.cur)return[RUN.node(R,R.cur)];if(R.pos==null)return R.map[0].slice();return RUN.node(R,R.pos).out.map(i=>RUN.node(R,i))};

/* ---------- enemigos ---------- */
function enemySpec(R,nd){
 const f=nd.f,kind=nd.t==='boss'?'boss':nd.t==='elite'?'elite':'battle';const D=RUN.DIFF[R.diff];
 const mine=R.preset;const presets=T.PRESETS.filter(p=>p.id!==mine);
 const p=pickOne(R,presets);
 let skill=.5+f*.05+D.skill+(kind==='elite'?.1:0);if(kind==='boss')skill=1;skill=Math.max(.3,Math.min(1,skill));
 let hpd=f<2?-10:f<5?0:10;if(kind==='elite')hpd+=10;if(kind==='boss')hpd=30;hpd+=D.hp;hpd=Math.max(-20,hpd);
 const name=kind==='boss'?'Líder '+(RUN.LEADER[p.id]||'del gimnasio'):(kind==='elite'?'Entrenador Élite':pickOne(R,CLASES));
 return{kind,preset:p.id,deck:p.name,name,skill:+skill.toFixed(2),hpd,type:p.type,floor:f}}
/* mazo enemigo ya armado (clones de Pokémon con PS ajustados) */
RUN.enemyDeck=function(spec){const p=T.PRESETS.find(x=>x.id===spec.preset);const d=T.buildPreset(p);
 return d.map(c=>{if(c.cat==='Pokemon'&&!c.fossil&&spec.hpd){const k=Object.assign({},c);k.hp=Math.max(30,c.hp+spec.hpd);return k}return c})};
RUN.myDeck=function(R){return R.deck.map(id=>T.DB[id])};

/* ---------- inicio y estado ---------- */
RUN.newRun=function(presetId,diff,seed){const p=T.PRESETS.find(x=>x.id===presetId)||T.PRESETS[0];
 const D=RUN.DIFF[diff==null?1:diff];
 const R={v:1,seed:seed==null?(Math.random()*4e9|0):seed,preset:p.id,diff:diff==null?1:diff,lives:D.lives,maxLives:D.lives,coins:40,deck:T.buildPreset(p).map(c=>c.id),
  map:null,pos:null,cur:null,stage:'map',inBattle:false,shop:null,evt:null,reward:null,over:null,removed:0,stats:{wins:0,losses:0,draws:0,elites:0,floor:0,gold:0,cards:0},log:[]};
 R.rs=R.seed|0;R.map=genMap(R);
 for(const fl of R.map)for(const nd of fl)if(nd.t==='battle'||nd.t==='elite'||nd.t==='boss')nd.enemy=enemySpec(R,nd);
 return R};

/* entra a un nodo: devuelve el nodo; el cliente muestra la pantalla según R.stage */
RUN.enter=function(R,id){const nd=RUN.node(R,id);if(!nd||R.over)return null;
 if(!RUN.available(R).includes(nd))return null;
 R.cur=nd.id;R.stats.floor=Math.max(R.stats.floor,nd.f);
 if(nd.t==='battle'||nd.t==='elite'||nd.t==='boss'){R.stage='battle';R.inBattle=false}
 else if(nd.t==='shop'){R.stage='shop';R.shop=R.shop&&R.shop.node===nd.id?R.shop:genShop(R,nd)}
 else if(nd.t==='rest'){R.stage='rest'}
 else{R.stage='event';R.evt=R.evt&&R.evt.node===nd.id?R.evt:genEvent(R,nd)}
 return nd};
function leave(R){const nd=RUN.node(R,R.cur);if(nd){nd.done=true;R.pos=nd.id}R.cur=null;R.stage='map';R.shop=null;R.evt=null;R.reward=null;R.inBattle=false}
RUN.leave=leave;
RUN.canLeaveNow=R=>!R.inBattle;

/* ---------- combate ---------- */
RUN.battleSpec=function(R){const nd=RUN.node(R,R.cur);if(!nd||!nd.enemy)return null;R.inBattle=true;return Object.assign({node:nd.id},nd.enemy,{bonus:!!R.bonusFight})};
function coinsFor(R,spec,mult){const D=RUN.DIFF[R.diff];const f=spec.floor;
 let g=spec.kind==='elite'?30+f*3+ri(R,10):spec.kind==='boss'?0:14+f*2+ri(R,7);return Math.round(g*D.coin*(mult||1))}
/* resultado: w = 0 gana el jugador, 1 pierde, -1 empate. Devuelve {reward?, over?} */
RUN.battleDone=function(R,w,spec){R.inBattle=false;const nd=RUN.node(R,R.cur);spec=spec||nd.enemy;
 if(R.bonusFight){R.bonusFight=false}
 if(w===0){R.stats.wins++;if(spec.kind==='elite')R.stats.elites++;
  if(spec.kind==='boss'){R.over='win';R.stage='end';nd.done=true;R.pos=nd.id;R.cur=null;return{over:'win'}}
  const mult=spec.bonus?1.5:1;const coins=coinsFor(R,spec,mult);
  let cards;if(spec.kind==='elite'){cards=RUN.offer(R,{n:3,minTier:2,tiers:{2:.45,3:.4,4:.15}});
   /* élite: al menos una carta de tier 3+ */
   if(!cards.some(id=>RUN.tier(T.DB[id])>=3)){const x=RUN.offer(R,{n:1,minTier:3,tiers:{3:.8,4:.2},exclude:new Set(cards.map(i=>T.DB[i].name.en))});if(x.length)cards[cards.length-1]=x[0]}}
  else{const f=spec.floor;const tiers={1:Math.max(.2,.6-.04*f),2:.3,3:.1+.02*f,4:.02+.01*f};cards=RUN.offer(R,{n:3,tiers})}
  R.coins+=coins;R.stats.gold+=coins;R.reward={coins,cards,taken:false,kind:spec.kind};R.stage='reward';return{reward:R.reward}}
 if(w<0){R.stats.draws++;if(spec.kind==='boss'){R.stage='battle';return{retry:true,draw:true}}const coins=Math.round(coinsFor(R,spec,.5));R.coins+=coins;R.stats.gold+=coins;leave(R);return{draw:true,coins}}
 R.stats.losses++;R.lives--;
 if(R.lives<=0){R.lives=0;R.over='lose';R.stage='end';R.cur=null;return{over:'lose'}}
 if(spec.kind==='boss'){R.stage='battle';return{retry:true}}     /* el jefe se repite hasta quedarte sin vidas */
 leave(R);return{lost:true,lives:R.lives}};
RUN.takeCard=function(R,idx){const r=R.reward;if(!r||r.taken)return false;
 if(idx>=0){const id=r.cards[idx];if(!id)return false;R.deck.push(id);R.stats.cards++}
 else{const g=10;R.coins+=g;R.stats.gold+=g}      /* saltar: +10 monedas */
 r.taken=true;leave(R);return true};

/* ---------- tienda ---------- */
function genShop(R,nd){const f=nd.f;const inf=deckInfo(R);
 const tiers={1:.35,2:.35,3:.22+.01*f,4:.05+.01*f};
 const ids=RUN.offer(R,{n:5,tiers});
 const items=ids.map(id=>{const c=T.DB[id];const p=Math.max(8,Math.round(RUN.price(c)*(.85+rnd(R)*.3)));return{id,price:p,sold:false}});
 return{node:nd.id,items,removeUsed:false,healUsed:false}}
RUN.removePrice=R=>25+15*R.removed;
RUN.healPrice=()=>50;
RUN.buy=function(R,idx){const s=R.shop;if(!s||R.stage!=='shop')return{ok:false,why:'No hay tienda'};const it=s.items[idx];if(!it||it.sold)return{ok:false,why:'Agotado'};
 const c=T.DB[it.id];if(R.coins<it.price)return{ok:false,why:'Monedas insuficientes'};if(RUN.copies(R,c)>=MAXCOPY)return{ok:false,why:'Ya tienes '+MAXCOPY+' copias'};
 R.coins-=it.price;it.sold=true;R.deck.push(it.id);R.stats.cards++;return{ok:true}};
RUN.buyHeal=function(R){const s=R.shop;if(!s||s.healUsed)return{ok:false,why:'Ya usado'};if(R.lives>=R.maxLives)return{ok:false,why:'Vidas al máximo'};if(R.coins<RUN.healPrice())return{ok:false,why:'Monedas insuficientes'};
 R.coins-=RUN.healPrice();R.lives++;s.healUsed=true;return{ok:true}};
RUN.buyRemove=function(R,deckIdx){const s=R.shop;if(!s||s.removeUsed)return{ok:false,why:'Ya usado'};const p=RUN.removePrice(R);if(R.coins<p)return{ok:false,why:'Monedas insuficientes'};
 if(R.deck.length<=MINDECK)return{ok:false,why:'El mazo no puede tener menos de '+MINDECK+' cartas'};if(deckIdx<0||deckIdx>=R.deck.length)return{ok:false,why:'Carta no válida'};
 R.coins-=p;R.deck.splice(deckIdx,1);R.removed++;s.removeUsed=true;return{ok:true}};

/* ---------- descanso ---------- */
RUN.restHeal=function(R){if(R.stage!=='rest')return false;if(R.lives<R.maxLives)R.lives++;else{R.coins+=20;R.stats.gold+=20}leave(R);return true};
RUN.restRemove=function(R,deckIdx){if(R.stage!=='rest')return{ok:false};if(R.deck.length<=MINDECK)return{ok:false,why:'El mazo no puede tener menos de '+MINDECK+' cartas'};if(deckIdx<0||deckIdx>=R.deck.length)return{ok:false};
 R.deck.splice(deckIdx,1);R.removed++;leave(R);return{ok:true}};
/* entrenar: mejora un Pokémon cambiándolo por su evolución (misma línea) si existe */
RUN.evolveOptions=function(R){const out=[];R.deck.forEach((id,i)=>{const c=T.DB[id];if(c.cat!=='Pokemon')return;
 const nx=pool().filter(x=>x.cat==='Pokemon'&&x.from===c.name.en&&RUN.copies(R,x)<MAXCOPY);if(nx.length)out.push({i,to:nx.map(x=>x.id)})});return out};
RUN.restTrain=function(R,deckIdx,toId){if(R.stage!=='rest')return{ok:false};const o=RUN.evolveOptions(R).find(x=>x.i===deckIdx);if(!o||!o.to.includes(toId))return{ok:false,why:'No evoluciona'};
 R.deck[deckIdx]=toId;leave(R);return{ok:true}};

/* ---------- eventos ---------- */
const EVENTS={
 gift:{t:'Caja de regalo',d:'Un paquete misterioso descansa junto al camino.',ch:[{k:'open',t:'Abrirla'},{k:'skip',t:'Dejarla (+10 monedas de propina)'}]},
 gamble:{t:'El Apostador',d:'Un entrenador ofrece jugarse monedas a cara o cruz: 30 monedas a la apuesta.',ch:[{k:'bet',t:'Apostar 30 (50%: +70 / −30)',need:30},{k:'skip',t:'Rechazar'}]},
 spring:{t:'Manantial curativo',d:'Un agua cristalina brota entre las rocas.',ch:[{k:'drink',t:'Beber (+1 vida; con vidas al máximo, +25 monedas)'},{k:'bottle',t:'Llenar un frasco (+15 monedas)'}]},
 prof:{t:'Profesor errante',d:'Un profesor curioso revisa tus cartas.',ch:[{k:'remove',t:'Quitar una carta del mazo'},{k:'dup',t:'Copiar una carta (hasta '+MAXCOPY+')'},{k:'skip',t:'Seguir'}]},
 trade:{t:'Intercambio',d:'Un coleccionista cambia una de tus cartas por otra mejor… o distinta.',ch:[{k:'trade',t:'Intercambiar una carta'},{k:'skip',t:'Rechazar'}]},
 ambush:{t:'¡Combate sorpresa!',d:'Un entrenador te desafía por sorpresa. La recompensa es mayor.',ch:[{k:'fight',t:'Aceptar el reto'},{k:'flee',t:'Huir (pierdes 10 monedas)'}]}};
RUN.EVENTS=EVENTS;
function genEvent(R,nd){const ids=Object.keys(EVENTS).filter(k=>k!=='trade'||R.deck.length>=MINDECK);return{node:nd.id,id:pickOne(R,ids),res:null}}
/* choice: clave del elegido; arg: para 'remove','dup','trade' índice de mazo. Devuelve {ok, msg, battle?, need?} */
RUN.eventChoice=function(R,key,arg){const e=R.evt;if(!e||R.stage!=='event'||e.res)return{ok:false};const done=msg=>{e.res=msg;return{ok:true,msg}};
 switch(key){
  case'skip':{if(e.id==='gift'){R.coins+=10;R.stats.gold+=10;return done('Recibes 10 monedas.')}return done('Sigues tu camino.')}
  case'open':{const x=RUN.offer(R,{n:1,minTier:2,tiers:{2:.55,3:.35,4:.1}})[0];if(!x)return done('La caja está vacía.');R.deck.push(x);R.stats.cards++;e.card=x;return done('¡Obtienes '+(T.DB[x].name.es||T.DB[x].name.en)+'!')}
  case'bet':{if(R.coins<30)return{ok:false,why:'Monedas insuficientes'};if(rnd(R)<.5){R.coins+=70;R.stats.gold+=70;return done('¡Ganas! +70 monedas.')}R.coins-=30;return done('Pierdes 30 monedas.')}
  case'drink':{if(R.lives<R.maxLives){R.lives++;return done('Recuperas 1 vida.')}R.coins+=25;R.stats.gold+=25;return done('Ya estás al máximo: +25 monedas.')}
  case'bottle':{R.coins+=15;R.stats.gold+=15;return done('+15 monedas.')}
  case'remove':{if(R.deck.length<=MINDECK)return{ok:false,why:'El mazo no puede tener menos de '+MINDECK+' cartas'};if(arg==null||arg<0||arg>=R.deck.length)return{ok:false,need:'deck'};R.deck.splice(arg,1);R.removed++;return done('Carta quitada.')}
  case'dup':{if(arg==null)return{ok:false,need:'deck'};const c=T.DB[R.deck[arg]];if(!c)return{ok:false};if(RUN.copies(R,c)>=MAXCOPY)return{ok:false,why:'Ya tienes '+MAXCOPY+' copias'};R.deck.push(c.id);R.stats.cards++;return done('Copia añadida: '+(c.name.es||c.name.en)+'.')}
  case'trade':{if(arg==null)return{ok:false,need:'deck'};const c=T.DB[R.deck[arg]];if(!c)return{ok:false};const t=Math.min(4,RUN.tier(c)+1);
   const sub=pool().filter(x=>RUN.tier(x)===t&&x.cat===c.cat&&x.name.en!==c.name.en&&RUN.copies(R,x)<MAXCOPY);const x=sub.length?pickOne(R,sub):null;if(!x)return{ok:false,why:'Nadie ofrece nada mejor'};
   R.deck[arg]=x.id;e.card=x.id;return done('Cambias '+(c.name.es||c.name.en)+' por '+(x.name.es||x.name.en)+'.')}
  case'fight':{const nd=RUN.node(R,R.cur);const spec=enemySpec(R,Object.assign({},nd,{t:'battle'}));spec.name='Retador';nd.enemy=spec;R.bonusFight=true;R.stage='battle';R.inBattle=false;return{ok:true,battle:true}}
  case'flee':{R.coins=Math.max(0,R.coins-10);return done('Huyes y pierdes algunas monedas.')}}
 return{ok:false}};
RUN.eventLeave=function(R){if(R.stage==='event'&&R.evt&&R.evt.res){leave(R);return true}return false};

/* ---------- guardado ---------- */
RUN.save=function(R){try{if(R&&!R.over)localStorage.setItem(KEY,JSON.stringify(R));else localStorage.removeItem(KEY)}catch(e){}};
RUN.load=function(){try{const s=localStorage.getItem(KEY);if(!s)return null;const R=JSON.parse(s);if(!R||R.v!==1||!Array.isArray(R.deck)||!R.map)return null;
 R.deck=R.deck.filter(id=>T.DB[id]);
 /* si se cerró en pleno combate, cuenta como derrota */
 if(R.inBattle){R.inBattle=false;R.bonusFight=false;R.stats.losses++;R.lives--;
  if(R.lives<=0){R.lives=0;R.over='lose';R.stage='end'}else{const nd=RUN.node(R,R.cur);if(nd&&nd.t!=='boss'){nd.done=true;R.pos=nd.id;R.cur=null;R.stage='map';R.shop=null;R.evt=null}else R.stage='battle'}}
 return R}catch(e){return null}};
RUN.clear=function(){try{localStorage.removeItem(KEY)}catch(e){}};

/* resumen del recorrido */
RUN.score=function(R){return R.stats.floor*10+R.stats.wins*5+R.stats.elites*10+(R.over==='win'?100:0)+R.lives*5};

window.TCGRUN=RUN;
if(typeof module!=='undefined')module.exports=RUN;
})();
