/* Frente de Batalla TCG — IA, constructor de mazos y mazos iniciales. */
(function(){
const T=window.TCG;
const AI={};
const nm=c=>c.name.en;
function ownNames(c,names){return names.some(n=>c.name.en===n||c.name.en.replace(/ ex$/,'')===n)}

/* ---------- estimación de daño ---------- */
function estDmg(G,pi,slot,atk){const P=G.p[pi],O=G.p[1-pi];let d=atk.dn;
 for(const op of atk.ops){switch(op.k){
  case'cmore':d+=op.n/2;break;case'coinsEach':d=op.n*op.d/2;break;case'coinsPerEn':d=slot.en.length*op.d/2;break;case'coinsUntil':d=op.d;break;case'coinsUntilMore':d+=op.d;break;
  case'bothHeads':d+=op.n/4;break;case'moreOppEn':d+=op.n*(O.act?O.act.en.length:0);break;case'moreOppBench':d+=op.n*O.bench.filter(Boolean).length;break;
  case'perBenchType':d=op.d*P.bench.filter(s=>s&&s.c.tp===op.t).length;break;case'perBench':d=op.d*P.bench.filter(Boolean).length;break;
  case'moreBenchName':d+=op.n*P.bench.filter(s=>s&&s.c.name.en.replace(/ ex$/,'')===op.name).length;break;
  case'extraEn':{const need=atk.cs.filter(t=>t===op.t).length+op.e;if(slot.en.filter(e=>e===op.t).length>=need)d+=op.n;break}
  case'ifStatus':if(O.act&&O.act.st[op.s])d+=op.n;break;case'ifOppDamaged':if(O.act&&O.act.dmg>0)d+=op.n;break;case'ifSelfDamaged':if(slot.dmg>0)d+=op.n;break;
  case'ifOppEx':if(O.act&&O.act.c.ex)d+=op.n;break;case'ifOppEvo':if(O.act&&O.act.c.stg>0)d+=op.n;break;case'ifLastKO':if(P.koTurn===G.turn-1)d+=op.n;break;
  case'perUseGame':d=op.d*(P.used[op.atk]||0);break;case'ifUsedLast':if(P.usedLast[op.atk])d+=op.n;break;case'ifEvolvedNow':if(slot.evo===G.turn)d+=op.n;break;
  case'tailsNothing':d/=2;break;case'hitOne':d+=op.n*.8;break;case'splashAll':d+=op.n*.6*O.bench.filter(Boolean).length;break;case'splashOne':d+=op.n*.6;break;case'randomHits':d+=op.n*op.d*.5;break;
  case'copyAtk':{let b=0;if(O.act)for(const a of O.act.c.atk)if(T.canPay(a.cs,T.enList(G,pi,slot)))b=Math.max(b,a.dn);d=b;break}}}
 if(d>0){const t=O.act;if(t){if(t.c.wk===slot.c.tp)d+=20;d+=P.buf.plus;for(const n of t.c.ab||[]){const a=T.ABIL[n];if(a&&a.passive==='minus')d-=a.n}d-=O.shield||0}}
 return Math.max(0,d)}
function atkScore(G,pi,slot,atk){const O=G.p[1-pi];const d=estDmg(G,pi,slot,atk);const t=O.act;let sc=d;
 if(t){const rem=t.c.hp-t.dmg;if(d>=rem)sc+=500+(t.c.ex?200:0)}
 for(const op of atk.ops){switch(op.k){
  case'status':sc+=({paralyzed:25,asleep:18,poisoned:14,burned:14,confused:10}[op.s]||8)*(op.coin?.5:1);break;
  case'healSelf':sc+=Math.min(op.n,slot.dmg)*.6;break;case'healDrain':sc+=Math.min(d,slot.dmg)*.6;break;
  case'discSelf':sc-=14*(op.all?slot.en.length:op.n||1);break;case'recoil':sc-=op.n*.8;break;case'draw':sc+=8;break;
  case'nt':sc+=op.w==='noAttack'?18:6;break;case'shield':case'selfMinus':sc+=6;break;case'discOpp':sc+=10*(op.coin?.5:1);break;case'zoneAttach':sc+=8;break;case'switchOpp':sc+=6;break}}
 return sc}

/* ---------- selección de Pokémon inicial ---------- */
AI.setup=function(G,pi){const P=G.p[pi];const cand=P.hand.map((c,i)=>({c,i})).filter(x=>x.c.cat==='Pokemon'&&x.c.basic);
 const sc=x=>{const c=x.c;const cheap=c.atk.length?Math.min(...c.atk.map(a=>a.cs.length)):9;return c.hp/10+(c.ex?-8:0)-cheap*2-(c.retreat*1.5)};
 cand.sort((a,b)=>sc(b)-sc(a));const act=cand[0];if(!act)return null;
 const bench=cand.slice(1,4).map(x=>x.i);return{act:act.i,bench}};

/* ---------- elección de siguiente acción ---------- */
function slotVal(G,pi,x){const s=x.slot;return s.c.hp-s.dmg+s.en.length*10+(s.c.ex?15:0)}
AI.promote=function(G,pi){const P=G.p[pi];let best=null,bs=-1e9;
 const lst=[];P.bench.forEach((s,i)=>{if(s)lst.push({s:i,slot:s})});if(P.limbo)lst.push({s:-2,slot:P.limbo});
 for(const x of lst){const s=x.slot;let v=(s.c.hp-s.dmg)/10;let can=0;for(const a of s.c.atk){if(T.canPay(a.cs,T.enList(G,pi,s)))can=Math.max(can,a.dn)}v+=can/4+s.en.length*2-(s.c.ex?2:0);if(v>bs){bs=v;best=x.s}}
 return{t:'promote',s:best}};
function needEnergyVal(G,pi,x,type){const s=x.slot;let best=0;
 for(const a of s.c.atk){const have=T.enList(G,pi,s).slice();let missing=0;const h={};for(const e of have)h[e]=(h[e]||0)+1;let col=0;
  for(const t of a.cs){if(t==='C'){col++;continue}if(h[t]>0)h[t]--;else missing++}let rest=0;for(const k in h)rest+=h[k];missing+=Math.max(0,col-rest);
  if(missing<=0)continue;const typeNeed=a.cs.some(t=>t===type)&&(()=>{const hh=s.en.filter(e=>e===type).length;return a.cs.filter(t=>t===type).length>hh})();
  if(missing===1&&(typeNeed||a.cs.every(t=>t==='C')||type==='C'||true)){const ok=typeNeed||a.cs.filter(t=>t!=='C').every(t=>true);const v=(typeNeed?60:30)+a.dn/2;if(typeNeed||missing===1)best=Math.max(best,v)}
  else if(missing===2&&typeNeed)best=Math.max(best,25+a.dn/6)
  else if(typeNeed)best=Math.max(best,10)}
 return best}
AI.next=function(G,pi,o){o=o||{};const skill=o.skill==null?1:o.skill;const rnd=G.rng;
 if(G.pend&&G.pend.p===pi)return AI.promote(G,pi);
 const L=T.legal(G,pi);if(!L.length)return null;const P=G.p[pi],O=G.p[1-pi];
 const by=t=>L.filter(a=>a.t===t);
 const sloppy=rnd()>skill;
 /* 1. bajar Básicos */
 const bench=by('bench');if(bench.length){const hs=bench.map(a=>({a,c:P.hand[a.h]}));hs.sort((x,y)=>(y.c.fossil?-1:1)-(x.c.fossil?-1:1)||(y.c.hp+(y.c.atk&&y.c.atk.length?10:0))-(x.c.hp+(x.c.atk&&x.c.atk.length?10:0)));
  const nb=P.bench.filter(Boolean).length;const h=hs[0];if(h&&!(h.c.fossil&&nb>=2)&&!(sloppy&&rnd()<.4))return h.a}
 /* 2. habilidades útiles */
 for(const a of by('ability')){const sl=T.slotAt(G,pi,a.s);const n=a.n;
  if(n==='Data Scan'||n==='Sleep Pendulum'&&O.act&&(O.act.st.asleep||O.act.st.paralyzed))continue;
  if(n==='Wash Out'){const act=P.act;if(act&&act.c.atk.some(at=>!T.canPay(at.cs,T.enList(G,pi,act))&&at.cs.length<=act.en.length+1))return a;continue}
  if(n==='Water Shuriken'){if(a.tgt&&a.tgt.p===1-pi){const t=T.slotAt(G,1-pi,a.tgt.s);if(t&&(t.c.hp-t.dmg<=20||a.tgt.s===-1))return a}continue}
  if(n==='Fragrance Trap'){if(a.tgt&&a.tgt.p===1-pi){const t=T.slotAt(G,1-pi,a.tgt.s);const w=O.bench.reduce((m,s)=>s&&s.c.basic?Math.min(m,s.c.hp-s.dmg):m,999);if(t&&t.c.hp-t.dmg===w&&w<=100)return a}continue}
  if(n==='Powder Heal'&&P.slots().some(x=>x.slot.dmg>=20))return a;
  if(n==='Volt Charge'||n==='Psy Shadow'||n==='Gas Leak'||n==='Drive Off'&&O.act&&O.act.en.length>=2)return a;
  if(n==='Sleep Pendulum')return a}
 /* 3. evolucionar */
 const ev=by('evolve');if(ev.length&&!(sloppy&&rnd()<.3)){ev.sort((a,b)=>(b.s===-1?1:0)-(a.s===-1?1:0)+ (P.hand[b.h].hp-P.hand[a.h].hp)/100);return ev[0]}
 /* 4. entrenadores */
 const tr=by('trainer');
 const attacks=by('attack');const canAttack=attacks.length>0;
 let bestA=null,bestS=-1e9;for(const a of attacks){const s=atkScore(G,pi,P.act,P.act.c.atk[a.i]);if(s>bestS){bestS=s;bestA=a}}
 for(const a of tr){const c=P.hand[a.h];const n=nm(c);
  if(n==="Professor's Research"&&P.hand.length<=8)return a;
  if(n==='Poké Ball'&&P.bench.some(s=>!s)&&P.hand.length<=9)return a;
  if(n==='Pokédex'&&P.hand.length<9&&rnd()<.5)return a;
  if(n==='Mythical Slab'&&P.hand.length<10)return a;
  if(n==='Potion'||n==='Erika'){const t=a.tgt&&T.slotAt(G,pi,a.tgt.s);if(t){const need=n==='Potion'?20:30;const act=a.tgt.s===-1;if(t.dmg>=need&&(act||t.c.ex||t.dmg>=40)&&(t.c.hp-t.dmg<=t.c.hp*.6||t.dmg>=need*1.5))return a}continue}
  if(n==='Giovanni'||n==='Blaine'){if(canAttack&&bestS>0&&(n==='Giovanni'||P.act&&ownNames(P.act.c,['Ninetales','Rapidash','Magmar'])))return a;continue}
  if(n==='Misty'||n==='Brock'){if(P.slots().some(x=>needEnergyVal(G,pi,x,n==='Misty'?'W':'F')>0))return a;continue}
  if(n==='Lt. Surge'){return a}
  if(n==='Sabrina'){if(O.act&&O.act.en.length>=2&&O.bench.some(Boolean)&&rnd()<.7)return a;continue}
  if(n==='Red Card'){if(O.hand.length>=4)return a;continue}
  if(n==='Blue'){if(O.act&&O.act.en.length>=1&&P.act&&P.act.dmg>0)return a;continue}
  if(n==='Leaf'||n==='X Speed'){if(P.act&&P.act.c.retreat>0&&P.act.en.length<P.act.c.retreat+0&&P.bench.some(Boolean)&&!attacks.length)return a;continue}
  if(n==='Koga'||n==='Budding Expeditioner'){if(P.act&&P.act.dmg>=P.act.c.hp*.6)return a;continue}
  if(n==='Pokémon Flute'){if(O.disc.some(x=>x.cat==='Pokemon'&&x.basic&&x.hp<=60)&&O.bench.filter(Boolean).length<2)return a;continue}
  if(n==='Hand Scope'){continue}}
 /* 5. energía */
 const at=by('attach');if(at.length&&!(sloppy&&rnd()<.3)){const type=P.ez.cur;let best=null,bv=-1;
  for(const a of at){const x={s:a.s,slot:T.slotAt(G,pi,a.s)};let v=needEnergyVal(G,pi,x,type);if(a.s===-1)v+=8;v+=x.slot.c.ex?3:0;if(x.slot.c.fossil)v=-1;if(v>bv){bv=v;best=a}}
  if(best&&bv>0)return best;
  if(at.length){/* nada urgente: reparte en el activo o el más prometedor */const bb=at.filter(a=>{const sl=T.slotAt(G,pi,a.s);return !sl.c.fossil&&sl.c.atk.length}).sort((a,b)=>(T.slotAt(G,pi,b.s).c.atk.length?1:0)-(T.slotAt(G,pi,a.s).c.atk.length?1:0)||b.s-a.s);if(bb.length&&P.hand.length<9||(bb.length&&rnd()<.5))return bb.find(a=>a.s===-1)||bb[0]}}
 /* 6. retirada táctica */
 const rt=by('retreat');
 if(rt.length&&P.act&&!(sloppy&&rnd()<.5)){const act=P.act;const usable=act.c.atk.some(a=>T.canPay(a.cs,T.enList(G,pi,act)));
  let threat=0;if(O.act)for(const a of O.act.c.atk)if(T.canPay(a.cs,T.enList(G,1-pi,O.act)))threat=Math.max(threat,a.dn+(act.c.wk===O.act.c.tp?20:0));
  const doomed=threat>=act.c.hp-act.dmg&&threat>0;
  let bestB=null,bs=-1;for(const a of rt){const b=P.bench[a.s];if(!b)continue;const can=b.c.atk.some(at2=>T.canPay(at2.cs,T.enList(G,pi,b)));const hpLeft=b.c.hp-b.dmg;const v=(can?100:0)+hpLeft/5+(hpLeft>threat?30:0)-(b.c.ex?5:0);if(v>bs){bs=v;bestB=a}}
  const cost=T.retreatCost(G,pi);
  if(bestB){const b=P.bench[bestB.s];const bCan=b.c.atk.some(at2=>T.canPay(at2.cs,T.enList(G,pi,b)));
   if((!usable&&bCan)||(doomed&&(b.c.hp-b.dmg>threat)&&cost<=1&&!(act.c.ex&&false))||(act.c.fossil))return bestB}}
 /* 7. atacar */
 if(bestA&&!(sloppy&&rnd()<.15)){
  /* con objetivos: elegir el mejor */
  const A=attacks.filter(a=>a.i===bestA.i);if(A.length>1){let b=null,bsc=-1e9;for(const a of A){const t=T.slotAt(G,a.tgt.p,a.tgt.s);let v;if(a.tgt.p===pi)v=(t.c.hp-t.dmg)/10+t.en.length*3;else v=((t.c.hp-t.dmg)<=60?200:0)+(t.c.ex?30:0)+t.en.length*6-(t.c.hp-t.dmg)/10;if(v>bsc){bsc=v;b=a}}return b}
  return bestA}
 /* 8. fin de turno */
 return{t:'end'}};
/* Ejecuta toda la jugada de la IA (útil para simulaciones). Devuelve nº de acciones. */
AI.playTurn=function(G,pi,o){let n=0;while(!G.over&&((G.pend&&G.pend.p===pi)||(G.cur===pi&&!G.pend))&&n<60){const a=AI.next(G,pi,o);if(!a)break;const ok=T.act(G,pi,a);n++;if(!ok){if(a.t!=='end'){T.act(G,pi,{t:'end'})}break}
  if(a.t==='end'||a.t==='attack'&&!G.over&&G.cur!==pi)break;if(G.cur!==pi&&!G.pend)break}return n};
AI.autoSetup=function(G,pi){const s=AI.setup(G,pi);if(s)T.setup(G,pi,s.act,s.bench)};

/* ---------- constructor de mazos ---------- */
const canonByName={};
function buildIndex(){if(canonByName._done)return;for(const c of T.canonCards()){if(!T.playable(c))continue;(canonByName[c.name.en]=canonByName[c.name.en]||[]).push(c)}canonByName._done=true}
function pick(name,stage){buildIndex();const l=canonByName[name]||[];return l.find(c=>stage==null||c.stg===stage)||l[0]}
/* línea evolutiva completa desde una carta final */
function lineOf(c){const chain=[c];let cur=c;while(cur.from){const p=pick(cur.from);if(!p)break;chain.unshift(p);cur=p}return chain}
T.lineOf=lineOf;
const TRAIN=n=>pick(n);
/* mazos iniciales de ejemplo: [nombre visible, cartas final de líneas, entrenadores] */
const PRESETS=[
 {id:'fuego',list:[["Growlithe", 2], ["Arcanine ex", 2], ["Vulpix", 2], ["Ninetales", 2], ["Magmar", 1], ["Blaine", 2], ["Professor's Research", 2], ["Poké Ball", 2], ["Potion", 2], ["Giovanni", 2], ["Blacephalon", 1]],name:'Llamarada de Charizard',type:'R',lines:[['Charizard ex',2],['Growlithe',2],['Moltres ex',1]],trainers:[['Blaine',1]]},
 {id:'agua',list:[["Squirtle", 2], ["Wartortle", 2], ["Blastoise ex", 1], ["Staryu", 1], ["Articuno ex", 1], ["Golduck", 1], ["Psyduck", 1], ["Misty", 2], ["Professor's Research", 1], ["Poké Ball", 1], ["Potion", 2], ["Giovanni", 1], ["Marill", 1], ["Cramorant", 1], ["Ducklett", 1], ["Manaphy", 1]],name:'Marea de Blastoise',type:'W',lines:[['Blastoise ex',2],['Staryu',2],['Articuno ex',1]],trainers:[['Misty',2]]},
 {id:'planta',list:[["Bulbasaur", 2], ["Ivysaur", 2], ["Venusaur ex", 1], ["Exeggcute", 2], ["Exeggutor", 1], ["Scyther", 2], ["Erika", 2], ["Professor's Research", 2], ["Poké Ball", 2], ["Potion", 2], ["Giovanni", 1], ["Caterpie", 1]],name:'Jardín de Venusaur',type:'G',lines:[['Venusaur ex',2],['Butterfree',2],['Exeggutor',1]],trainers:[['Erika',2]]},
 {id:'rayo',list:[["Pikachu ex", 2], ["Zapdos ex", 1], ["Electabuzz", 1], ["Zapdos", 1], ["Pincurchin", 1], ["Lt. Surge", 1], ["Professor's Research", 2], ["Poké Ball", 2], ["Potion", 3], ["Giovanni", 2], ["Pachirisu", 1], ["Tynamo", 1], ["Dedenne", 1], ["Magnemite", 1]],name:'Tormenta de Pikachu',type:'L',lines:[['Pikachu ex',2],['Zapdos ex',1],['Electabuzz',2]],trainers:[['Lt. Surge',1]]},
 {id:'psiquico',list:[["Ralts", 2], ["Kirlia", 2], ["Gardevoir", 2], ["Abra", 1], ["Kadabra", 1], ["Alakazam", 1], ["Mewtwo", 1], ["Sabrina", 1], ["Professor's Research", 2], ["Poké Ball", 2], ["Potion", 2], ["Giovanni", 1], ["Jynx", 2]],name:'Mente de Mewtwo',type:'P',lines:[['Mewtwo ex',2],['Gardevoir',2],['Alakazam',1]],trainers:[['Sabrina',1],['Giovanni',1]]},
 {id:'lucha',list:[["Machop", 2], ["Machoke", 2], ["Machamp", 1], ["Geodude", 2], ["Graveler", 2], ["Golem", 1], ["Brock", 2], ["Professor's Research", 2], ["Poké Ball", 2], ["Potion", 2], ["Mankey", 1], ["Primeape", 1]],name:'Fuerza de Machamp',type:'F',lines:[['Machamp',2],['Golem',2],['Mankey',1]],trainers:[['Brock',2]]},
 {id:'oscuro',list:[["Gastly", 2], ["Haunter", 2], ["Gengar ex", 1], ["Gengar", 1], ["Drowzee", 2], ["Hypno", 2], ["Mr. Mime", 2], ["Professor's Research", 1], ["Poké Ball", 2], ["Potion", 5]],name:'Sombras de Gengar',type:'P',lines:[['Gengar ex',2],['Weezing',2],['Hypno',1]],trainers:[['Koga',1],['Sabrina',1]]},
 {id:'metal',list:[["Pawniard", 2], ["Bisharp", 2], ["Stakataka", 2], ["Mawile", 1], ["Meltan", 1], ["Melmetal", 2], ["Giovanni", 2], ["Professor's Research", 2], ["Poké Ball", 3], ["Potion", 2], ["Sabrina", 1]],name:'Coraza Metálica',type:'M',lines:[['Melmetal',2],['Bisharp',2],['Dusk Mane Necrozma',1],['Skarmory',1]],trainers:[['Giovanni',2]]},
 {id:'normal',list:[["Jigglypuff", 1], ["Wigglytuff ex", 1], ["Tauros", 1], ["Kangaskhan", 2], ["Chansey", 1], ["Blue", 1], ["Stufful", 1], ["Potion", 2], ["Rayquaza", 1], ["Snorlax", 2], ["Wigglytuff", 1], ["Giovanni", 1], ["Doduo", 1], ["Farfetch'd", 1], ["Dodrio", 1], ["Rayquaza ex", 2]],name:'Fuerza Bruta',type:'C',lines:[['Wigglytuff ex',2],['Tauros',2],['Kangaskhan',2]],trainers:[['Blue',2]]}
];
T.PRESETS=PRESETS;
/* arma un mazo de 20 cartas */
T.buildPreset=function(p){buildIndex();if(p.list){const out=[];for(const [n,k] of p.list){const c=pick(n);if(!c)throw new Error('carta no encontrada: '+n);for(let i=0;i<k;i++)out.push(c)}return out}const deck=[];const add=(c,n)=>{if(!c)return;for(let i=0;i<n;i++)if(deck.filter(x=>x.name.en===c.name.en).length<2&&deck.length<20)deck.push(c)};
 for(const [n,k] of p.lines){let c=pick(n);if(!c)continue;const ch=lineOf(c);for(const x of ch)add(x,k===1&&x===c?1:2>=ch.length?2:(x.stg===0?2:x===c?k:2))}
 for(const [n,k] of p.trainers||[])add(TRAIN(n),k);
 for(const n of ['Professor\'s Research','Poké Ball','Potion','Sabrina','Giovanni'])if(deck.length<20)add(TRAIN(n),2);
 /* rellenar con Básicos del tipo */
 buildIndex();const fill=T.canonCards().filter(c=>T.playable(c)&&c.cat==='Pokemon'&&c.basic&&c.tp===p.type&&c.set!=='PA').sort((a,b)=>b.hp-a.hp);
 for(const c of fill){if(deck.length>=20)break;add(c,2)}
 for(const n of ["Professor's Research","Poké Ball","Potion"])while(deck.length<20&&deck.filter(x=>x.name.en===n).length<2)deck.push(TRAIN(n));
 return deck.slice(0,20)};
T.randomDeck=function(rng){const p=PRESETS[rng()*PRESETS.length|0];return{p,deck:T.buildPreset(p)}};
window.TCGAI=AI;
if(typeof module!=='undefined')module.exports=AI;
})();
