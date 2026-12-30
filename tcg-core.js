/* Frente de Batalla TCG — motor de combate estilo Pokémon TCG Pocket.
   Lógica pura (sin DOM): mazo de 20, Zona de Energía, 3 puntos, banca de 3, estados, evolución, habilidades y entrenadores.
   Los efectos se interpretan desde el texto oficial (tcg-fx-parse.js). */
(function(){
const FX=window.TCGFX;
const TG={Grass:'G',Fire:'R',Water:'W',Lightning:'L',Psychic:'P',Fighting:'F',Darkness:'D',Metal:'M',Dragon:'N',Colorless:'C'};
const TN={G:'Planta',R:'Fuego',W:'Agua',L:'Rayo',P:'Psíquico',F:'Lucha',D:'Oscuro',M:'Metal',N:'Dragón',C:'Incoloro'};
const TCOL={G:'#5cb85c',R:'#ee6a3a',W:'#4a9be8',L:'#f2c82a',P:'#b062d6',F:'#c1713a',D:'#4a4a62',M:'#9aa6b2',N:'#c9a14a',C:'#d9d4c8'};
const T={TG,TN,TCOL,DB:{},list:[],canon:{}};

/* ---------- datos ---------- */
const RAR={'One Diamond':1,'Two Diamond':2,'Three Diamond':3,'Four Diamond':4,'One Star':5,'Two Star':6,'Three Star':7,'Crown':8,'None':0};
function prep(cards){
 for(const c of cards){
  c.rk=RAR[c.rar]||0;
  if(c.cat==='Pokemon'){c.tp=c.types&&c.types[0]?TG[c.types[0]]:'C';c.wk=c.weak?TG[c.weak]:null;c.ex=c.suf==='EX';c.stg={Basic:0,Stage1:1,Stage2:2}[c.stage];c.basic=c.stage==='Basic';
   for(const a of c.atk){a.cs=a.cost.map(x=>TG[x]);const m=/^(\d+)/.exec(a.dmg||'');a.dn=m?+m[1]:0;a.mod=/×/.test(a.dmg)?'x':/\+/.test(a.dmg)?'+':'';const r=a.eff?FX.parse(a.eff.en):{ops:[],rest:''};a.ops=r.ops;a.rest=r.rest}
   c.ab=(c.abil||[]).map(a=>a.name.en)}
  else{c.fossil=/Play this card as if it were a 40-HP/.test(c.eff.en);if(c.fossil){c.hp=40;c.tp='C';c.retreat=99;c.atk=[];c.ab=[];c.stg=0;c.basic=false;c.wk=null;c.ex=false}
   else{const r=FX.parse(c.eff.en);c.ops=r.ops;c.rest=r.rest}}
  T.DB[c.id]=c;T.list.push(c);
  const key=c.cat==='Pokemon'?c.name.en+'|'+c.hp+'|'+JSON.stringify(c.atk.map(a=>[a.cost,a.dmg,a.eff&&a.eff.en]))+'|'+JSON.stringify(c.abil||0):c.name.en+'|'+c.eff.en;
  c.canon=key;(T.canon[key]=T.canon[key]||[]).push(c)}
 for(const k in T.canon)T.canon[k].sort((a,b)=>a.rk-b.rk)}

/* ---------- habilidades (tabla por nombre oficial) ---------- */
const ABIL={
 'Powder Heal':{act:1,can:(G,pi)=>G.p[pi].slots().some(s=>s.slot.dmg>0),run(G,pi,sl){for(const s of G.p[pi].slots())healSlot(G,pi,s.slot,20)}},
 'Fragrance Trap':{act:1,active:1,tgt:'oppBenchBasic',can:(G,pi)=>G.p[1-pi].bench.some(s=>s&&s.c.basic),run(G,pi,sl,tgt){gustSlot(G,1-pi,tgt)}},
 'Water Shuriken':{act:1,tgt:'oppAny',run(G,pi,sl,tgt){hitSlot(G,pi,1-pi,tgt,20,{plain:1})}},
 'Volt Charge':{act:1,run(G,pi,sl){attachEn(G,pi,sl,'L')}},
 'Sleep Pendulum':{act:1,run(G,pi){if(flip(G))setStatus(G,1-pi,G.p[1-pi].act,'asleep')}},
 'Psy Shadow':{act:1,can:(G,pi)=>{const a=G.p[pi].act;return a&&a.c.tp==='P'},run(G,pi){attachEn(G,pi,G.p[pi].act,'P')}},
 'Gas Leak':{act:1,active:1,run(G,pi){setStatus(G,1-pi,G.p[1-pi].act,'poisoned')}},
 'Drive Off':{act:1,can:(G,pi)=>G.p[1-pi].bench.some(Boolean),run(G,pi){forceSwitch(G,1-pi)}},
 'Data Scan':{act:1,run(G,pi){const d=G.p[pi].deck;emit(G,'peek',pi,d.length?[d[d.length-1].id]:[])}},
 'Wash Out':{act:1,multi:1,can:(G,pi)=>{const a=G.p[pi].act;return a&&a.c.tp==='W'&&G.p[pi].bench.some(s=>s&&s.c.tp==='W'&&s.en.includes('W'))},tgt:'ownBenchWater',run(G,pi,sl,tgt){const s=G.p[pi].bench[tgt];s.en.splice(s.en.indexOf('W'),1);G.p[pi].act.en.push('W');emit(G,'energy',pi,-1,'W')}},
 'Counterattack':{passive:'counter',n:20},'Rough Skin':{passive:'counter',n:20},
 'Shell Armor':{passive:'minus',n:10},'Hard Coat':{passive:'minus',n:20},
 'Shadowy Spellbind':{passive:'noSupp'},'Primeval Law':{passive:'noEvoActive'},'Jungle Totem':{passive:'double'}
};
T.ABIL=ABIL;

/* ---------- utilidades ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function emit(G,...e){if(G.rec)G.ev.push(e)}
function log(G,pi,msg){G.log.push([G.turn,pi,msg]);if(G.log.length>200)G.log.shift();emit(G,'log',pi,msg)}
function shuffle(G,a){for(let i=a.length-1;i>0;i--){const j=G.rng()*(i+1)|0;const x=a[i];a[i]=a[j];a[j]=x}return a}
function flip(G){const m=(G.mods&&G.mods[G.cur]&&G.mods[G.cur].luck)||0;const h=G.rng()<.5+m;emit(G,'coin',h);return h}
function nm(c){return c.name.es||c.name.en}
function mkPlayer(deck){const P={deck:deck.slice(),hand:[],disc:[],act:null,bench:[null,null,null],pts:0,att:false,supp:false,ret:false,buf:{plus:0,names:null,retMinus:0},nt:{},shield:0,used:{},usedLast:{},usedNow:{},koTurn:-9,ez:{cur:null},evoNow:null};
 P.slots=function(){const r=[];if(this.act)r.push({s:-1,slot:this.act});for(let i=0;i<3;i++)if(this.bench[i])r.push({s:i,slot:this.bench[i]});return r};
 const ts={};for(const c of deck)if(c.cat==='Pokemon'||c.fossil){/* tipos de energía = tipos de Pokémon del mazo (sin incoloro) */}
 P.types=[];for(const c of deck){if(c.cat==='Pokemon'&&c.tp!=='C'&&!P.types.includes(c.tp))P.types.push(c.tp);for(const a of (c.atk||[]))for(const e of a.cs)if(e!=='C'&&!P.types.includes(e)&&c.cat==='Pokemon')P.types.push(e)}
 if(!P.types.length)P.types=['C'];return P}
function mkSlot(G,c){return{c,stack:[c],dmg:0,en:[],t:G.turn,st:{},shield:0,prevent:null,counter:0,boost:null,abU:-9,evo:-9}}
const hp=s=>s.c.hp;
function nameOf(s){return s.c.name.en}
function enList(G,pi,slot){const P=G.p[pi];let dbl=false;for(const x of P.slots())if(x.slot.c.ab&&x.slot.c.ab.includes('Jungle Totem'))dbl=true;if(!dbl)return slot.en;const r=[];for(const e of slot.en){r.push(e);if(e==='G'&&slot.c.tp==='G')r.push(e)}return r}
function canPay(cost,ens){const h={};for(const e of ens)h[e]=(h[e]||0)+1;let c=0;for(const t of cost){if(t==='C'){c++;continue}if(h[t]>0)h[t]--;else return false}let rest=0;for(const k in h)rest+=h[k];return rest>=c}
function retreatCost(G,pi){const P=G.p[pi];if(!P.act)return 0;return Math.max(0,P.act.c.retreat-P.buf.retMinus-((G.mods&&G.mods[pi]&&G.mods[pi].ret)||0))}
function draw(G,pi,n){const P=G.p[pi];let d=0;for(let i=0;i<n;i++){if(!P.deck.length||P.hand.length>=10)break;P.hand.push(P.deck.pop());d++}if(d)emit(G,'draw',pi,d);return d}
function heal(G,pi,slot,n){const h=Math.min(n,slot.dmg);if(h>0){slot.dmg-=h;emit(G,'heal',pi,slotIdx(G,pi,slot),h)}return h}
const healSlot=heal;
function slotIdx(G,pi,slot){const P=G.p[pi];if(P.act===slot)return -1;return P.bench.indexOf(slot)}
function slotAt(G,pi,s){return s===-1?G.p[pi].act:G.p[pi].bench[s]}
function setStatus(G,pi,slot,s){if(!slot)return;const ex=['asleep','confused','paralyzed'];if(ex.includes(s)){for(const k of ex)delete slot.st[k]}slot.st[s]=1;emit(G,'status',pi,slotIdx(G,pi,slot),s);log(G,1-pi,nm(slot.c)+': '+{asleep:'Dormido',confused:'Confuso',paralyzed:'Paralizado',poisoned:'Envenenado',burned:'Quemado'}[s])}
function attachEn(G,pi,slot,t){slot.en.push(t);emit(G,'energy',pi,slotIdx(G,pi,slot),t)}
function discardEn(G,pi,slot,n,t){let d=0;for(let i=0;i<n;i++){let k=t?slot.en.indexOf(t):slot.en.length-1;if(k<0)break;slot.en.splice(k,1);d++}if(d)emit(G,'energy',pi,slotIdx(G,pi,slot),-d);return d}
function clearStatus(slot){slot.st={}}
function totalEn(s){return s.en.length}
function isBasicPokemon(c){return c.cat==='Pokemon'&&c.basic}
function oppHas(G,pi,passive){const a=G.p[pi].act;return !!(a&&a.c.ab&&a.c.ab.some(n=>ABIL[n]&&ABIL[n].passive===passive))}

/* ---------- daño ---------- */
function hitSlot(G,src,tp,s,amount,o){o=o||{};const sl=slotAt(G,tp,s);if(!sl)return 0;const P=G.p[tp];let d=amount;
 if(d<=0)return 0;
 const atkT=o.type;
 if(o.weak&&s===-1&&atkT&&sl.c.wk===atkT&&!(G.mods&&G.mods[tp]&&G.mods[tp].noWeak))d+=20;
 if(o.attack&&G.mods&&G.mods[src]&&G.mods[src].dmg&&tp!==src)d+=G.mods[src].dmg;
 if(o.weak&&s===-1)d+=o.plus||0;
 if(o.attack){d-=P.shield;d-=sl.shield;if(G.mods&&G.mods[tp]&&G.mods[tp].guard)d-=G.mods[tp].guard;for(const n of sl.c.ab||[]){const a=ABIL[n];if(a&&a.passive==='minus')d-=a.n}
  if(o.atkMinus)d-=o.atkMinus;
  if(sl.prevent&&sl.prevent.dmg!==false&&sl.prevent.until>=G.turn)d=0}
 d=Math.max(0,d);if(d<=0)return 0;
 sl.dmg+=d;emit(G,'dmg',tp,s,d,o.weak&&s===-1&&atkT&&sl.c.wk===atkT);
 if(o.attack){/* contraataque (habilidad pasiva o efecto de ataque) */
  for(const n of sl.c.ab||[]){const a=ABIL[n];if(a&&a.passive==='counter'&&s===-1&&o.from){const f=slotAt(G,src,-1);if(f)G.counterQ.push([src,-1,a.n])}}
  if(sl.counter&&sl.counterUntil>=G.turn&&o.from&&s===-1)G.counterQ.push([src,-1,sl.counter])}
 return d}

/* ---------- KO, puntos, final ---------- */
function koSlot(G,pi,s){const P=G.p[pi],sl=slotAt(G,pi,s);const val=sl.c.ex?2:1;
 for(const c of sl.stack)P.disc.push(c);emit(G,'ko',pi,s,nm(sl.c));log(G,pi,nm(sl.c)+' fue derrotado');
 if(s===-1)P.act=null;else P.bench[s]=null;
 G.p[1-pi].pts+=val;emit(G,'pts',1-pi,G.p[1-pi].pts);P.koTurn=G.turn;
 const kh=G.mods&&G.mods[1-pi]&&G.mods[1-pi].koHeal;if(kh){const a=G.p[1-pi].act;if(a)heal(G,1-pi,a,kh)}}
function checkKO(G){const order=[1-G.cur,G.cur];
 for(let k=0;k<4;k++){let any=false;for(const pi of order){const P=G.p[pi];for(const x of P.slots()){if(x.slot.dmg>=x.slot.c.hp){koSlot(G,pi,x.s);any=true}}}if(!any)break}
 const a=G.p[0].pts>=3,b=G.p[1].pts>=3;
 if(a||b){endGame(G,a&&b?-1:a?0:1,'puntos');return}
 const n0=G.p[0].slots().length,n1=G.p[1].slots().length;
 if(!n0||!n1){endGame(G,!n0&&!n1?-1:!n0?1:0,'sin Pokémon')}}
function endGame(G,w,why){if(G.over)return;G.over=true;G.winner=w;G.why=why;G.pend=null;emit(G,'over',w,why);log(G,w,w<0?'Empate':'Gana el jugador '+(w+1)+' ('+why+')')}
function settle(G){
 for(let guard=0;guard<10;guard++){
  if(G.over)return;
  checkKO(G);if(G.over)return;
  while(G.counterQ.length){const [pi,s,n]=G.counterQ.shift();if(slotAt(G,pi,s))hitSlot(G,1-pi,pi,s,n,{plain:1});checkKO(G);if(G.over)return}
  for(const pi of [1-G.cur,G.cur]){if(!G.p[pi].act&&G.p[pi].bench.some(Boolean)){G.pend={p:pi,kind:'promote'};return}}
  G.pend=null;
  if(G.endReq){G.endReq=false;endTurn(G);continue}
  if(G.startReq){G.startReq=false;startTurn(G);continue}
  return}}
/* Implementación segura de cambio forzado: el activo pasa a la banca (hueco libre) y el dueño elige nuevo activo */
function forceSwitch(G,pi){const P=G.p[pi];if(!P.act||!P.bench.some(Boolean))return false;const free=P.bench.findIndex(s=>!s);
 if(free<0){/* banca llena (3): intercambio con elección → marcamos pend con el activo guardado */P.limbo=P.act;P.act=null;clearStatus(P.limbo)}
 else{clearStatus(P.act);P.bench[free]=P.act;P.act=null}
 emit(G,'switch',pi);return true}
function gustSlot(G,pi,s){const P=G.p[pi];const sl=P.bench[s];if(!sl||!P.act)return;const old=P.act;clearStatus(old);P.act=sl;P.bench[s]=old;emit(G,'switch',pi);log(G,pi,nm(sl.c)+' pasa a la zona activa')}

/* ---------- partida ---------- */
T.newGame=function(o){
 const seed=o.seed==null?(Math.random()*4e9|0):o.seed;const rng=mulberry32(seed);
 const G={seed,rng,turn:0,cur:0,first:0,p:[null,null],phase:'setup',pend:null,over:false,winner:null,why:'',log:[],ev:[],rec:!!o.rec,counterQ:[],endReq:false,startReq:false,setupDone:[false,false],bot:o.bot||[0,1]};
 G.mods=[Object.assign({},o.mods&&o.mods[0]),Object.assign({},o.mods&&o.mods[1])];
 G.p[0]=mkPlayer(o.decks[0]);G.p[1]=mkPlayer(o.decks[1]);
 for(const P of G.p){shuffle(G,P.deck);
  /* mano inicial de 5 con al menos 1 Básico garantizado */
  const bi=P.deck.findIndex(c=>c.cat==='Pokemon'&&c.basic);
  if(bi>=0){P.hand.push(P.deck.splice(bi,1)[0])}
  while(P.hand.length<5+((G.mods[G.p.indexOf(P)]&&G.mods[G.p.indexOf(P)].extraCards)||0)&&P.deck.length)P.hand.push(P.deck.shift());
  shuffle(G,P.hand)}
 G.first=o.first!=null?o.first:(rng()<.5?0:1);G.cur=G.first;return G};
/* colocar Pokémon iniciales: act = índice de mano (Básico), bench = índices de mano */
T.setup=function(G,pi,act,bench){if(G.phase!=='setup'||G.setupDone[pi])return false;const P=G.p[pi];
 const picks=[act].concat(bench||[]);const uniq=new Set(picks);if(uniq.size!==picks.length||picks.length>4)return false;
 for(const i of picks){const c=P.hand[i];if(!c||!(c.cat==='Pokemon'&&c.basic))return false}
 const cards=picks.map(i=>P.hand[i]);const sorted=picks.slice().sort((a,b)=>b-a);for(const i of sorted)P.hand.splice(i,1);
 P.act=mkSlot(G,cards[0]);for(let k=1;k<cards.length;k++)P.bench[k-1]=mkSlot(G,cards[k]);G.setupDone[pi]=true;
 if(G.setupDone[0]&&G.setupDone[1]){for(const q of [0,1]){const n=G.mods[q].startEnergy||0,Q=G.p[q];for(let i=0;i<n&&Q.act;i++)attachEn(G,q,Q.act,Q.types[G.rng()*Q.types.length|0])}G.phase='play';G.turn=0;G.cur=G.first;G.startReq=false;startTurn(G)}return true};
function startTurn(G){
 G.turn++;if(G.turn>60){const a=G.p[0].pts,b=G.p[1].pts;endGame(G,a===b?-1:a>b?0:1,'límite de turnos');return}
 const P=G.p[G.cur];P.att=false;P.supp=false;P.ret=false;P.buf={plus:0,names:null,retMinus:0};P.usedNow={};P.evoNow=null;
 for(const x of P.slots()){/* efectos "hasta tu próximo turno" ya se limpian al final */}
 draw(G,G.cur,1);
 const M=(G.mods&&G.mods[G.cur])||{};
 if(M.regen&&P.act&&P.act.dmg>0)heal(G,G.cur,P.act,M.regen);
 P.ez.cur=(G.turn===1&&!M.firstEnergy)?null:P.types[G.rng()*P.types.length|0];
 emit(G,'turn',G.cur,G.turn,P.ez.cur);log(G,G.cur,'— Turno '+G.turn+' —')}
function endTurn(G){
 const P=G.p[G.cur],O=G.p[1-G.cur];
 /* chequeo Pokémon (ambos bandos) */
 const owners=[G.cur,1-G.cur];
 for(const pi of owners){const A=G.p[pi].act;if(!A)continue;
  if(A.st.poisoned){hitSlot(G,1-pi,pi,-1,10,{plain:1});log(G,pi,nm(A.c)+' sufre veneno')}
  if(A.st.burned){hitSlot(G,1-pi,pi,-1,20,{plain:1});log(G,pi,nm(A.c)+' sufre quemaduras');if(flip(G)){delete A.st.burned}}
  if(A.st.asleep&&flip(G)){delete A.st.asleep;emit(G,'status',pi,-1,'wake')}
  if(A.st.paralyzed&&pi===G.cur){delete A.st.paralyzed;emit(G,'status',pi,-1,'wake')}}
 P.usedLast=P.usedNow;P.nt={};O.shield=0;
 for(const x of O.slots()){if(x.slot.shield&&x.slot.shieldUntil<G.turn+1){}}
 for(const pi of [0,1])for(const x of G.p[pi].slots()){if(x.slot.shieldUntil!=null&&x.slot.shieldUntil<=G.turn){x.slot.shield=0;x.slot.shieldUntil=null}}
 P.buf={plus:0,names:null,retMinus:0};
 G.cur=1-G.cur;G.startReq=true;emit(G,'endturn',1-G.cur)}

/* ---------- efectos ---------- */
const PRE=new Set(['tailsNothing','cmore','coinsEach','coinsPerEn','coinsUntil','bothHeads','moreOppEn','moreOppBench','perBenchType','perBench','moreBenchName','extraEn','ifStatus','ifLastKO','ifOppDamaged','ifSelfDamaged','ifOppEx','ifOppEvo','ifTool','ifUsedLast','ifEvolvedNow','perUseGame','coinsUntilMore','copyAtk']);
function benchOf(P){return P.bench.filter(Boolean)}
function ownNames(c,names){return names.some(n=>c.name.en===n||c.name.en.replace(/ ex$/,'')===n)}
function runPre(G,pi,ctx,op){const P=G.p[pi],O=G.p[1-pi];const sl=ctx.slot;
 switch(op.k){
  case'tailsNothing':if(!flip(G))ctx.nothing=true;break;
  case'cmore':ctx.coinLast=flip(G);if(ctx.coinLast)ctx.dmg+=op.n;break;
  case'coinsEach':{let h=0;for(let i=0;i<op.n;i++)if(flip(G))h++;ctx.dmg=h*op.d;break}
  case'coinsPerEn':{let h=0;for(let i=0;i<sl.en.length;i++)if(flip(G))h++;ctx.dmg=h*op.d;break}
  case'coinsUntil':{let h=0;while(flip(G))h++;ctx.dmg=h*op.d;break}
  case'coinsUntilMore':{let h=0;while(flip(G))h++;ctx.dmg+=h*op.d;break}
  case'bothHeads':{const a=flip(G),b=flip(G);if(a&&b)ctx.dmg+=op.n;break}
  case'moreOppEn':ctx.dmg+=op.n*(O.act?O.act.en.length:0);break;
  case'moreOppBench':ctx.dmg+=op.n*benchOf(O).length;break;
  case'perBenchType':ctx.dmg=op.d*benchOf(P).filter(s=>s.c.tp===op.t).length;break;
  case'perBench':ctx.dmg=op.d*benchOf(P).length;break;
  case'moreBenchName':ctx.dmg+=op.n*benchOf(P).filter(s=>s.c.name.en===op.name||s.c.name.en.replace(/ ex$/,'')===op.name).length;break;
  case'extraEn':{const cost=ctx.atk.cs;const need=cost.filter(t=>t===op.t).length+op.e;if(sl.en.filter(e=>e===op.t).length>=need)ctx.dmg+=op.n;break}
  case'ifStatus':if(O.act&&O.act.st[op.s])ctx.dmg+=op.n;break;
  case'ifLastKO':if(P.koTurn===G.turn-1)ctx.dmg+=op.n;break;
  case'ifOppDamaged':if(O.act&&O.act.dmg>0)ctx.dmg+=op.n;break;
  case'ifSelfDamaged':if(sl.dmg>0)ctx.dmg+=op.n;break;
  case'ifOppEx':if(O.act&&O.act.c.ex)ctx.dmg+=op.n;break;
  case'ifOppEvo':if(O.act&&O.act.c.stg>0)ctx.dmg+=op.n;break;
  case'ifTool':break;
  case'ifUsedLast':if(P.usedLast[op.atk])ctx.dmg+=op.n;break;
  case'ifEvolvedNow':if(sl.evo===G.turn)ctx.dmg+=op.n;break;
  case'perUseGame':ctx.dmg=op.d*(P.used[op.atk]||0);break;
  case'copyAtk':{const oa=O.act;let best=null;if(oa)for(const a of oa.c.atk){if(canPay(a.cs,enList(G,pi,sl))&&(!best||a.dn>best.dn))best=a}
   if(!best)ctx.nothing=true;else{ctx.copy=best;ctx.dmg=best.dn}break}}}
function runPost(G,pi,ctx,op){const P=G.p[pi],O=G.p[1-pi],sl=ctx.slot,oa=O.act;
 const coinOK=()=>!op.coin||flip(G);
 switch(op.k){
  case'status':if(oa&&coinOK())setStatus(G,1-pi,oa,op.s);break;
  case'statusSelf':setStatus(G,pi,sl,op.s);break;
  case'nt':if(coinOK())O.nt[op.w]=op.n==null?true:op.n;break;
  case'shield':for(const x of P.slots()){x.slot.shield=op.n;x.slot.shieldUntil=G.turn+1}break;
  case'selfMinus':sl.shield=op.n;sl.shieldUntil=G.turn+1;break;
  case'prevent':if(coinOK())sl.prevent={until:G.turn+1,dmg:true};break;
  case'selfCounter':sl.counter=op.n;sl.counterUntil=G.turn+1;break;
  case'healSelf':if(coinOK())heal(G,pi,sl,op.n);break;
  case'healDrain':heal(G,pi,sl,ctx.dealt||0);break;
  case'healAll':for(const x of P.slots())heal(G,pi,x.slot,op.n);break;
  case'discSelf':if(op.all)discardEn(G,pi,sl,99);else discardEn(G,pi,sl,op.n,op.t);break;
  case'discOpp':if(oa&&oa.en.length&&coinOK()){const k=G.rng()*oa.en.length|0;const t=oa.en[k];oa.en.splice(k,1);emit(G,'energy',1-pi,-1,-1)}break;
  case'discAny':{const pool=[];for(const q of [pi,1-pi])for(const x of G.p[q].slots())x.slot.en.forEach((e,i)=>pool.push([q,x.slot,i]));if(pool.length){const [q,s2]=pool[G.rng()*pool.length|0];s2.en.splice(s2.en.indexOf(s2.en[0]),1);emit(G,'energy',q,slotIdx(G,q,s2),-1)}break}
  case'recoil':hitSlot(G,1-pi,pi,-1,op.n,{plain:1});break;
  case'recoilTails':if(ctx.coinLast===false)hitSlot(G,1-pi,pi,-1,op.n,{plain:1});break;
  case'splashAll':for(let i=0;i<3;i++)if(O.bench[i])hitSlot(G,pi,1-pi,i,op.n,{attack:1});break;
  case'splashOne':{const t=ctx.tgt!=null&&ctx.tgt.p===1-pi?ctx.tgt.s:autoTarget(G,pi,op.n,op.bench);if(slotAt(G,1-pi,t))hitSlot(G,pi,1-pi,t,op.n,{attack:1});break}
  case'hitOne':{const t=ctx.tgt!=null&&ctx.tgt.p===1-pi?ctx.tgt.s:autoTarget(G,pi,op.n,op.bench);if(slotAt(G,1-pi,t))hitSlot(G,pi,1-pi,t,op.n,{attack:1,weak:t===-1,type:sl.c.tp,from:1});break}
  case'splashOwnBench':{const t=P.bench.findIndex(Boolean);if(t>=0)hitSlot(G,1-pi,pi,t,op.n,{plain:1});break}
  case'splashOwn':{const all=P.slots();const x=all[all.length-1];if(x)hitSlot(G,1-pi,pi,x.s,op.n,{plain:1});break}
  case'randomHits':for(let i=0;i<op.n;i++){const all=O.slots();if(!all.length)break;const x=all[G.rng()*all.length|0];hitSlot(G,pi,1-pi,x.s,op.d,{attack:1,weak:x.s===-1,type:sl.c.tp,from:1})}break;
  case'draw':draw(G,pi,op.n);break;
  case'switchSelf':{const t=ctx.tgt&&ctx.tgt.p===pi&&ctx.tgt.s>=0?ctx.tgt.s:bestBench(G,pi);if(t>=0&&P.bench[t])gustSlot(G,pi,t);break}
  case'switchOpp':forceSwitch(G,1-pi);break;
  case'zoneAttach':zoneAttach(G,pi,sl,op,ctx);break;
  case'zoneAttachNames':{const pk=ctx.tgt&&slotAt(G,pi,ctx.tgt.s);const x=pk&&ownNames(pk.c,op.names)?{slot:pk}:P.slots().find(s=>ownNames(s.slot.c,op.names));if(x)attachEn(G,pi,x.slot,op.t);break}
  case'zoneAttachUntil':{let h=0;while(flip(G))h++;const x=ctx.tgt&&slotAt(G,pi,ctx.tgt.s)?{slot:slotAt(G,pi,ctx.tgt.s)}:P.slots().filter(s=>s.slot.c.tp===op.tt).sort((a,b)=>b.slot.en.length-a.slot.en.length)[0];if(x)for(let i=0;i<h;i++)attachEn(G,pi,x.slot,op.t);break}
  case'fetchType':{const i=P.deck.findIndex(c=>c.cat==='Pokemon'&&c.tp===op.t);if(i>=0){const idxs=P.deck.map((c,k)=>c.cat==='Pokemon'&&c.tp===op.t?k:-1).filter(k=>k>=0);const k=idxs[G.rng()*idxs.length|0];if(P.hand.length<10)P.hand.push(P.deck.splice(k,1)[0])}break}
  case'fetchBasic':{const idxs=P.deck.map((c,k)=>c.cat==='Pokemon'&&c.basic?k:-1).filter(k=>k>=0);if(idxs.length&&P.hand.length<10){P.hand.push(P.deck.splice(idxs[G.rng()*idxs.length|0],1)[0]);emit(G,'draw',pi,1)}break}
  case'fetchAny':{const idxs=P.deck.map((c,k)=>c.cat==='Pokemon'?k:-1).filter(k=>k>=0);if(idxs.length&&P.hand.length<10)P.hand.push(P.deck.splice(idxs[G.rng()*idxs.length|0],1)[0]);break}
  case'fetchBench':{const idxs=P.deck.map((c,k)=>c.cat==='Pokemon'&&c.basic&&c.name.en===op.name?k:-1).filter(k=>k>=0);const f=P.bench.findIndex(s=>!s);if(idxs.length&&f>=0){P.bench[f]=mkSlot(G,P.deck.splice(idxs[G.rng()*idxs.length|0],1)[0]);emit(G,'play',pi,f)}break}
  case'discHand':if(O.hand.length&&coinOK()){const k=G.rng()*O.hand.length|0;O.disc.push(O.hand.splice(k,1)[0])}break;
  case'shuffleActive':if(oa&&coinOK()&&O.bench.some(Boolean)){const a=O.act;for(const c of a.stack)O.deck.push(c);shuffle(G,O.deck);O.act=null;emit(G,'switch',1-pi)}break;
  case'shuffleDraw':{const n=O.hand.length;for(const c of P.hand)P.deck.push(c);P.hand=[];shuffle(G,P.deck);draw(G,pi,n);break}
  case'millBoth':for(const q of [pi,1-pi])for(let i=0;i<op.n;i++){const c=G.p[q].deck.pop();if(c)G.p[q].disc.push(c)}break;
  case'gust':{if(coinOK()){const t=ctx.tgt&&ctx.tgt.p===1-pi&&ctx.tgt.s>=0?ctx.tgt.s:bestOppBench(G,pi);if(t>=0&&O.bench[t])gustSlot(G,1-pi,t)}break}
  case'nextBoost':sl.boost={atk:op.atk,n:op.n,until:G.turn+2};break;
  case'peek':{const d=P.deck;emit(G,'peek',pi,d.slice(-op.n).reverse().map(c=>c.id));break}
  case'noop':break;
  case'redCard':{for(const c of O.hand)O.deck.push(c);O.hand=[];shuffle(G,O.deck);draw(G,1-pi,3);break}
  case'turnPlus':P.buf.plus+=op.names?0:op.n;if(op.names)P.buf.names={names:op.names,n:op.n,prev:P.buf.names};break;
  case'retreatMinus':P.buf.retMinus+=op.n;break;
  case'healOne':if(ctx.tgt){const t=slotAt(G,pi,ctx.tgt.s);if(t)heal(G,pi,t,op.n)}break;
  case'bounce':{const a=P.act;if(a&&op.names.some(n=>a.c.name.en===n)){for(const c of a.stack)P.hand.push(c);P.act=null;emit(G,'switch',pi)}break}
  case'moveAll':{const a=P.act;if(a&&(!op.names||ownNames(a.c,op.names)))for(const b of benchOf(P)){const n=b.en.filter(e=>e===op.t).length;for(let i=0;i<n;i++){b.en.splice(b.en.indexOf(op.t),1);a.en.push(op.t)}}break}
  case'flute':{const i=O.disc.findIndex(c=>c.cat==='Pokemon'&&c.basic);const f=O.bench.findIndex(s=>!s);if(i>=0&&f>=0){O.bench[f]=mkSlot(G,O.disc.splice(i,1)[0])}break}
  case'slab':{const d=P.deck;if(d.length){const c=d[d.length-1];if(c.cat==='Pokemon'&&c.tp===op.t){P.hand.push(d.pop())}else d.unshift(d.pop())}break}
 }}
function bestBench(G,pi){const P=G.p[pi];let b=-1,sc=-1;P.bench.forEach((s,i)=>{if(s){const v=s.en.length*3+(hp(s)-s.dmg)/20;if(v>sc){sc=v;b=i}}});return b}
function bestOppBench(G,pi){const O=G.p[1-pi];let b=-1,sc=1e9;O.bench.forEach((s,i)=>{if(s){const v=hp(s)-s.dmg;if(v<sc){sc=v;b=i}}});return b}
function autoTarget(G,pi,n,benchOnly){const O=G.p[1-pi];let b=-1,sc=-1e9;for(const x of O.slots()){if(benchOnly&&x.s===-1)continue;const rem=hp(x.slot)-x.slot.dmg;const v=(n>=rem?1000:0)+(x.slot.c.ex?30:0)+x.slot.en.length*5-rem/10;if(v>sc){sc=v;b=x.s}}return b}
function zoneAttach(G,pi,sl,op,ctx){const P=G.p[pi];let n=op.n||0;
 if(op.coins){n=0;for(let i=0;i<op.coins;i++)if(flip(G))n++}
 if(op.until){n=0;while(flip(G))n++}
 if(op.to==='self'){for(let i=0;i<n;i++)attachEn(G,pi,sl,op.t);return}
 let targets=[];if(op.to==='benchType')targets=benchOf(P).filter(s=>s.c.tp===op.tt);
 else if(op.to==='bench2')targets=ctx.tgts?ctx.tgts.map(i=>P.bench[i]).filter(Boolean):benchOf(P).slice(0,2);
 if(!targets.length)return;
 if(op.to==='benchType'&&ctx.tgt&&ctx.tgt.s>=0&&P.bench[ctx.tgt.s]&&P.bench[ctx.tgt.s].c.tp===op.tt)targets=[P.bench[ctx.tgt.s]];
 for(let i=0;i<n;i++){const t=op.to==='bench2'?targets[i%targets.length]:targets.length===1?targets[0]:targets.slice().sort((a,b)=>a.en.length-b.en.length)[0];if(t)attachEn(G,pi,t,op.t)}}

/* ---------- acciones ---------- */
function slotsMatching(P,f){return P.slots().filter(f)}
function supportBlocked(G,pi){return oppHas(G,1-pi,'noSupp')||G.p[pi].nt.noSupp}
/* Devuelve lista de acciones legales del jugador pi (solo cuando le toca) */
T.legal=function(G,pi){
 const out=[];if(G.over)return out;
 if(G.phase==='setup'){return out}
 if(G.pend){if(G.pend.p!==pi)return out;const P=G.p[pi];
  if(P.limbo){/* banca llena tras cambio forzado: puede elegir cualquier Pokémon de banca o el que se quitó */}
  P.bench.forEach((s,i)=>{if(s)out.push({t:'promote',s:i})});if(P.limbo)out.push({t:'promote',s:-2});return out}
 if(G.cur!==pi)return out;
 const P=G.p[pi],O=G.p[1-pi];
 out.push({t:'end'});
 for(const x of P.slots())if(x.slot.c.fossil&&x.slot.stack.length===1)out.push({t:'dropFossil',s:x.s});
 /* jugar Básicos / fósiles / evolucionar / entrenadores */
 const freeB=P.bench.findIndex(s=>!s);
 P.hand.forEach((c,h)=>{
  if(c.cat==='Pokemon'){
   if(c.basic){if(freeB>=0)out.push({t:'bench',h})}
   else if(G.turn>2){/* evolución */
    for(const x of P.slots()){const s=x.slot;if(s.c.name.en===c.from&&s.evo<G.turn&&s.t<G.turn&&!(s.c.fossil&&false)){if(x.s===-1&&oppHas(G,1-pi,'noEvoActive'))continue;out.push({t:'evolve',h,s:x.s})}}}}
  else if(c.fossil){if(freeB>=0)out.push({t:'bench',h})}
  else{const isSup=c.trainer==='Supporter';if(isSup&&(P.supp||supportBlocked(G,pi)))return;
   const ops=c.ops||[];const need=trainerTargets(G,pi,c);
   if(need===null)return;/* sin objetivo válido */
   if(need.length)for(const tg of need)out.push({t:'trainer',h,tgt:tg});else if(trainerUseful(G,pi,c))out.push({t:'trainer',h})}});
 /* energía de la Zona */
 if(P.ez.cur&&!P.att)for(const x of P.slots())out.push({t:'attach',s:x.s});
 /* retirada */
 const a=P.act;
 if(a){const rc=retreatCost(G,pi);
  if(!P.ret&&!a.c.fossil&&!a.st.asleep&&!a.st.paralyzed&&!P.nt.noRetreat&&a.en.length>=rc&&P.bench.some(Boolean)){P.bench.forEach((s,i)=>{if(s)out.push({t:'retreat',s:i})})}
  /* ataques */
  if(!a.st.asleep&&!a.st.paralyzed&&!P.nt.noAttack){a.c.atk.forEach((at,i)=>{if(canPay(at.cs,enList(G,pi,a))){
    const sp=specialAttackTargets(G,pi,at);if(sp)for(const tg of sp)out.push({t:'attack',i,tgt:tg});else out.push({t:'attack',i})}})}
  /* habilidades */
  for(const x of P.slots()){const s=x.slot;for(const n of s.c.ab||[]){const ab=ABIL[n];if(!ab||!ab.act)continue;if(!ab.multi&&s.abU===G.turn)continue;if(ab.active&&x.s!==-1)continue;if(ab.can&&!ab.can(G,pi))continue;
    if(ab.tgt==='oppAny'){for(const y of O.slots())out.push({t:'ability',s:x.s,n,tgt:{p:1-pi,s:y.s}})}
    else if(ab.tgt==='oppBenchBasic'){O.bench.forEach((b,i)=>{if(b&&b.c.basic)out.push({t:'ability',s:x.s,n,tgt:{p:1-pi,s:i}})})}
    else if(ab.tgt==='ownBenchWater'){P.bench.forEach((b,i)=>{if(b&&b.c.tp==='W'&&b.en.includes('W'))out.push({t:'ability',s:x.s,n,tgt:i})})}
    else out.push({t:'ability',s:x.s,n})}}}
 return out};
function specialAttackTargets(G,pi,at){const O=G.p[1-pi],P=G.p[pi];
 for(const op of at.ops){if(op.k==='hitOne'||op.k==='splashOne'){const l=[];for(const x of O.slots()){if(op.bench&&x.s===-1)continue;l.push({p:1-pi,s:x.s})}return l.length?l:null}
  if(op.k==='switchSelf'){const l=[];P.bench.forEach((s,i)=>{if(s)l.push({p:pi,s:i})});return l.length?l:null}
  if(op.k==='zoneAttach'&&op.to==='benchType'){const l=[];P.bench.forEach((s,i)=>{if(s&&s.c.tp===op.tt)l.push({p:pi,s:i})});return l.length>1?l:null}
  if(op.k==='gust'){const l=[];O.bench.forEach((s,i)=>{if(s)l.push({p:1-pi,s:i})});return l.length?l:null}}
 return null}
/* objetivos de un entrenador: [] = sin objetivo (se usa directo), null = no jugable, lista = opciones */
function trainerTargets(G,pi,c){const P=G.p[pi],ops=c.ops||[];if(!ops.length)return null;
 for(const op of ops){
  if(op.k==='healOne'){const l=P.slots().filter(x=>x.slot.dmg>0&&(!op.t||x.slot.c.tp===op.t)).map(x=>({p:pi,s:x.s}));return l.length?l:null}
  if(op.k==='zoneAttachUntil'){const l=P.slots().filter(x=>x.slot.c.tp===op.tt).map(x=>({p:pi,s:x.s}));return l.length?l:null}
  if(op.k==='zoneAttachNames'){const l=P.slots().filter(x=>ownNames(x.slot.c,op.names)).map(x=>({p:pi,s:x.s}));return l.length?(l.length>1?l:[]):null}
  if(op.k==='bounce'){return P.act&&op.names.includes(P.act.c.name.en)?[]:null}
  if(op.k==='moveAll'){return P.act&&(!op.names||ownNames(P.act.c,op.names))&&P.bench.some(b=>b&&b.en.includes(op.t))?[]:null}
  if(op.k==='switchOpp'){return O_hasBench(G,pi)?[]:null}
  if(op.k==='flute'){return G.p[1-pi].disc.some(x=>x.cat==='Pokemon'&&x.basic)&&G.p[1-pi].bench.some(s=>!s)?[]:null}
  if(op.k==='retreatMinus'){return P.act&&!P.act.c.fossil&&P.act.c.retreat>0?[]:null}
  if(op.k==='turnPlus'){return P.slots().length?[]:null}
 }
 return []}
function O_hasBench(G,pi){return G.p[1-pi].bench.some(Boolean)&&!!G.p[1-pi].act}
function trainerUseful(G,pi,c){const P=G.p[pi];for(const op of c.ops){
  if(op.k==='draw'&&!P.deck.length)return false;
  if(op.k==='fetchBasic'&&!P.deck.some(x=>x.cat==='Pokemon'&&x.basic))return false;
  if(op.k==='fetchType'&&!P.deck.some(x=>x.cat==='Pokemon'&&x.tp===op.t))return false;
  if(op.k==='peek'&&!P.deck.length)return false;
  if(op.k==='redCard'&&!G.p[1-pi].hand.length)return false}return true}
T.trainerTargets=trainerTargets;

T.act=function(G,pi,a){
 if(G.over)return false;
 if(G.phase==='setup')return false;
 const P=G.p[pi],O=G.p[1-pi];
 if(G.pend){if(G.pend.p!==pi||a.t!=='promote')return false;
  if(a.s===-2&&P.limbo){P.act=P.limbo;P.limbo=null;emit(G,'switch',pi)}
  else{const sl=P.bench[a.s];if(!sl)return false;P.act=sl;P.bench[a.s]=null;if(P.limbo){const f=P.bench.findIndex(s=>!s);P.bench[f<0?a.s:f]=P.limbo;P.limbo=null}emit(G,'promote',pi,a.s);log(G,pi,nm(sl.c)+' es el nuevo Pokémon activo')}
  G.pend=null;settle(G);return true}
 if(G.cur!==pi)return false;
 switch(a.t){
  case'end':G.endReq=false;endTurn(G);settle(G);return true;
  case'bench':{const c=P.hand[a.h];if(!c)return false;const f=P.bench.findIndex(s=>!s);if(f<0)return false;if(!(c.basic||c.fossil))return false;P.hand.splice(a.h,1);P.bench[f]=mkSlot(G,c);emit(G,'play',pi,f);log(G,pi,'juega '+nm(c));return true}
  case'evolve':{const c=P.hand[a.h];const sl=slotAt(G,pi,a.s);if(!c||!sl||sl.c.name.en!==c.from||G.turn<=2||sl.t>=G.turn||sl.evo>=G.turn)return false;
   if(a.s===-1&&oppHas(G,1-pi,'noEvoActive'))return false;
   P.hand.splice(a.h,1);sl.c=c;sl.stack.push(c);sl.evo=G.turn;clearStatus(sl);sl.counter=0;emit(G,'evolve',pi,a.s);log(G,pi,'evoluciona a '+nm(c));return true}
  case'attach':{if(!P.ez.cur||P.att)return false;const sl=slotAt(G,pi,a.s);if(!sl)return false;attachEn(G,pi,sl,P.ez.cur);P.att=true;P.ez.cur=null;return true}
  case'retreat':{const sl=P.bench[a.s];const ac=P.act;if(!sl||!ac||P.ret||ac.st.asleep||ac.st.paralyzed||P.nt.noRetreat||ac.c.fossil)return false;const rc=retreatCost(G,pi);if(ac.en.length<rc)return false;
   payEnergy(G,pi,ac,rc);clearStatus(ac);ac.shield=ac.shield;P.act=sl;P.bench[a.s]=ac;P.ret=true;emit(G,'switch',pi);log(G,pi,'retira a '+nm(ac.c));return true}
  case'dropFossil':{const sl=slotAt(G,pi,a.s);if(!sl||!sl.c.fossil||sl.stack.length>1)return false;for(const c of sl.stack)P.disc.push(c);if(a.s===-1)P.act=null;else P.bench[a.s]=null;emit(G,'ko',pi,a.s,nm(sl.c));settle(G);return true}
  case'trainer':return playTrainer(G,pi,a);
  case'ability':return useAbility(G,pi,a);
  case'attack':return doAttack(G,pi,a)}
 return false};
function payEnergy(G,pi,sl,n){/* descarta n energías prefiriendo las que no necesitan sus ataques */
 const need={};for(const at of sl.c.atk)for(const t of at.cs)need[t]=Math.max(need[t]||0,at.cs.filter(x=>x===t).length);
 const left=sl.en.slice();const removed=[];
 for(let i=0;i<n&&left.length;i++){let k=left.findIndex(e=>!need[e]);if(k<0){const cnt={};left.forEach(e=>cnt[e]=(cnt[e]||0)+1);k=left.findIndex(e=>cnt[e]>(need[e]||0));if(k<0)k=left.length-1}removed.push(left.splice(k,1)[0])}
 sl.en=left;if(removed.length)emit(G,'energy',pi,-1,-removed.length)}
function playTrainer(G,pi,a){const P=G.p[pi];const c=P.hand[a.h];if(!c||c.cat!=='Trainer'||c.fossil)return false;
 const sup=c.trainer==='Supporter';if(sup&&(P.supp||supportBlocked(G,pi)))return false;
 const need=trainerTargets(G,pi,c);if(need===null)return false;if(need.length&&(!a.tgt||!need.some(t=>t.s===a.tgt.s)))return false;
 P.hand.splice(a.h,1);P.disc.push(c);if(sup)P.supp=true;
 log(G,pi,'usa '+nm(c));emit(G,'trainer',pi,c.id);
 const ctx={slot:P.act,tgt:a.tgt,pi};for(const op of c.ops)runPost(G,pi,ctx,op);
 settle(G);return true}
function useAbility(G,pi,a){const P=G.p[pi];const sl=slotAt(G,pi,a.s);if(!sl)return false;const ab=ABIL[a.n];if(!ab||!ab.act||!(sl.c.ab||[]).includes(a.n))return false;
 if(!ab.multi&&sl.abU===G.turn)return false;if(ab.active&&a.s!==-1)return false;if(ab.can&&!ab.can(G,pi))return false;
 if(!ab.multi)sl.abU=G.turn;log(G,pi,nm(sl.c)+' usa '+a.n);emit(G,'ability',pi,a.s,a.n);
 ab.run(G,pi,sl,ab.tgt==='ownBenchWater'?a.tgt:ab.tgt?a.tgt.s:undefined);settle(G);return true}
function doAttack(G,pi,a){const P=G.p[pi],O=G.p[1-pi],sl=P.act;if(!sl||!O.act)return false;
 const atk=sl.c.atk[a.i];if(!atk)return false;
 if(sl.st.asleep||sl.st.paralyzed||P.nt.noAttack)return false;if(!canPay(atk.cs,enList(G,pi,sl)))return false;
 log(G,pi,nm(sl.c)+' usa '+(atk.name.es||atk.name.en));emit(G,'attack',pi,a.i);
 P.usedNow[atk.name.en]=(P.usedNow[atk.name.en]||0)+1;P.used[atk.name.en]=(P.used[atk.name.en]||0)+1;
 G.endReq=true;
 if(P.nt.coinAtk&&!flip(G)){log(G,pi,'¡El ataque falló!');settle(G);return true}
 if(sl.st.confused&&!flip(G)){log(G,pi,'¡Está confuso y falla!');settle(G);return true}
 const ctx={slot:sl,atk,dmg:atk.dn,tgt:a.tgt,nothing:false,coinLast:null,pi,dealt:0};
 let ops=atk.ops;
 if(sl.boost&&sl.boost.atk===atk.name.en&&sl.boost.until>=G.turn)ctx.dmg+=sl.boost.n;
 for(const op of ops)if(PRE.has(op.k)){runPre(G,pi,ctx,op);if(ctx.nothing)break}
 if(ctx.nothing){log(G,pi,'¡No hace nada!');settle(G);return true}
 let postOps=ops;
 if(ctx.copy){postOps=ctx.copy.ops;ctx.atk=ctx.copy;for(const op of ctx.copy.ops)if(PRE.has(op.k)&&op.k!=='copyAtk'){runPre(G,pi,ctx,op);if(ctx.nothing)break}if(ctx.nothing){settle(G);return true}}
 /* daño al activo */
 if(ctx.dmg>0||(atk.dmg&&atk.dn>0)){
  let plus=P.buf.plus;if(P.buf.names){let n=P.buf.names;while(n){if(ownNames(sl.c,n.names))plus+=n.n;n=n.prev}}
  const am=P.nt.atkMinus||0;
  ctx.dealt=hitSlot(G,pi,1-pi,-1,ctx.dmg,{attack:1,weak:1,type:sl.c.tp,plus,atkMinus:am,from:1})}
 for(const op of postOps)if(!PRE.has(op.k))runPost(G,pi,ctx,op);
 settle(G);return true}

/* ---------- mazos ---------- */
T.canonCards=function(){const r=[];for(const k in T.canon)r.push(T.canon[k][0]);return r};
T.playable=function(c){
 if(c.cat==='Pokemon'){for(const a of c.atk)if(a.rest)return false;for(const n of c.ab||[])if(!ABIL[n])return false;return true}
 if(c.fossil)return true;return !c.rest&&c.ops&&c.ops.length>0};
window.TCG=T;T.prep=prep;T.settle=settle;T.mulberry32=mulberry32;T.enList=enList;T.canPay=canPay;T.retreatCost=retreatCost;T.slotAt=slotAt;T.nm=nm;T.oppHas=oppHas;T.supportBlocked=supportBlocked;
if(typeof module!=='undefined')module.exports=T;
})();
