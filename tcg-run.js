/* Frente de Batalla TCG — Fase 2: estructura de la partida roguelike (mapa, enemigos, recompensas, tienda, descanso, eventos, guardado).
   Lógica pura y determinista (semilla guardada en la partida); sin DOM, se prueba con node tools/tcg_run_test.js */
(function(){
const T=window.TCG,AI=window.TCGAI;
const RUN={};
const KEY='fbTcgRun1';
const MAXCOPY=3,MINDECK=12,FLOORS=10;      /* pisos 0..9, el 9 es el jefe */
const ACTS=2;RUN.ACTS=ACTS;
RUN.MAXCOPY=MAXCOPY;RUN.MINDECK=MINDECK;RUN.FLOORS=FLOORS;
RUN.DIFF=[
 {n:'Fácil',lives:4,skill:-.2,hp:-15,coin:1.25},
 {n:'Normal',lives:3,skill:-.1,hp:-10,coin:1},
 {n:'Difícil',lives:3,skill:0,hp:0,coin:.85}];
RUN.NODE={forge:{ic:'⚒️',n:'Forja'},chest:{ic:'🧰',n:'Cofre'},battle:{ic:'⚔️',n:'Combate'},elite:{ic:'👑',n:'Élite'},shop:{ic:'🛒',n:'Tienda'},rest:{ic:'🏕️',n:'Descanso'},event:{ic:'❓',n:'Misterio'},boss:{ic:'🏆',n:'Líder'}};
/* líder de gimnasio (Entrenador real del juego) que lidera cada mazo */
RUN.LEADER={fuego:'Blaine',agua:'Misty',planta:'Erika',rayo:'Lt. Surge',psiquico:'Sabrina',lucha:'Brock',oscuro:'Koga',metal:'Giovanni',normal:'Blue'};
const CLASES=['Entrenador','Aficionado','Excursionista','Pescador','Joven','Cazabichos','Karateka','Campista'];

/* ---------- Fase 3: reliquias (objetos permanentes de la aventura) y rasgos de rival ---------- */
/* r = rareza 1-3; mod = modificador de combate del motor; run = efecto de aventura */
RUN.RELICS={
 garra:{n:'Garra Afilada',ic:'🗡️',r:2,mod:{dmg:10},d:'Tus ataques hacen +10 de daño.'},
 escudo:{n:'Escudo Rocoso',ic:'🛡️',r:2,mod:{guard:10},d:'Tus Pokémon reciben −10 de daño de los ataques.'},
 baya:{n:'Baya Oran',ic:'🍒',r:1,mod:{regen:10},d:'Al empezar tu turno, tu Pokémon Activo herido se cura 10.'},
 banda:{n:'Banda Victoria',ic:'🎗️',r:2,mod:{koHeal:30},d:'Cuando dejas KO a un Pokémon rival, tu Activo se cura 30.'},
 cinta:{n:'Cinta Elemental',ic:'🎀',r:1,mod:{startEnergy:1},d:'Empiezas el combate con 1 Energía ya unida a tu Pokémon Activo.'},
 mochila:{n:'Mochila Grande',ic:'🎒',r:1,mod:{extraCards:1},d:'Robas 1 carta extra en tu mano inicial.'},
 botas:{n:'Botas Ligeras',ic:'👟',r:1,mod:{ret:1},d:'Retirarte cuesta 1 Energía menos.'},
 moneda:{n:'Moneda de la Suerte',ic:'🪙',r:2,mod:{luck:.15},d:'Tus lanzamientos de moneda salen cara un 15% más a menudo.'},
 iman:{n:'Imán de Energía',ic:'🧲',r:2,mod:{firstEnergy:1},d:'Recibes Energía también en tu primer turno.'},
 cristal:{n:'Cristal Neutro',ic:'🔮',r:3,mod:{noWeak:1},d:'Tus Pokémon ignoran su debilidad (no reciben +20).'},
 bolsa:{n:'Bolsa Monedero',ic:'👛',r:1,run:'coin',d:'+8 monedas extra por cada combate ganado.'},
 socio:{n:'Tarjeta de Socio',ic:'💳',r:2,run:'disc',d:'Todo cuesta un 25% menos en las tiendas.'},
 corazon:{n:'Corazón de Oro',ic:'💖',r:3,run:'heart',d:'+1 vida máxima (y recuperas 1 vida).'},
 lupa:{n:'Lupa',ic:'🔍',r:2,run:'lupa',d:'Las recompensas de combate ofrecen 4 cartas en lugar de 3.'},
 brillo:{n:'Brillo Raro',ic:'✨',r:3,run:'shine',d:'Las cartas raras aparecen con más frecuencia en recompensas y tiendas.'}};
RUN.RELIC_PRICE=[0,70,100,140];
/* rasgos de rivales (élites, jefes y algunos combates avanzados) */
RUN.PERKS={
 acorazado:{n:'Acorazado',ic:'🛡️',mod:{guard:10},d:'Recibe −10 de daño de los ataques.'},
 cazador:{n:'Cazador',ic:'🗡️',mod:{dmg:10},d:'Sus ataques hacen +10 de daño.'},
 curandero:{n:'Curandero',ic:'🍒',mod:{regen:10},d:'Su Activo herido se cura 10 al empezar su turno.'},
 veloz:{n:'Veloz',ic:'⚡',mod:{startEnergy:1},d:'Empieza con 1 Energía en su Activo.'},
 estratega:{n:'Estratega',ic:'🎒',mod:{extraCards:1},d:'Roba 1 carta extra al inicio.'},
 afortunado:{n:'Afortunado',ic:'🍀',mod:{luck:.15},d:'Sus monedas salen cara más a menudo.'},
 vengador:{n:'Vengador',ic:'🎗️',mod:{koHeal:20},d:'Al dejarte un KO, su Activo se cura 20.'},
 coloso:{n:'Coloso',ic:'🪨',hp:20,d:'Sus Pokémon tienen +20 PS.'}};
/* ---------- Fase 5: mutaciones de cartas (construcción progresiva) ---------- */
/* Una carta mutada tiene id 'BASE~codigo' y se registra en T.DB como copia modificada. Máx. 2 mutaciones por carta. */
RUN.MUTS={
 h:{n:'Robusto',ic:'💪',d:'+20 PS',ok:c=>c.cat==='Pokemon'&&!c.fossil},
 a:{n:'Afilado',ic:'🗡️',d:'+10 de daño en todos sus ataques',ok:c=>c.cat==='Pokemon'&&(c.atk||[]).some(a=>a.dn>0)},
 r:{n:'Ligero',ic:'🪶',d:'Retirada −1 Energía',ok:c=>c.cat==='Pokemon'&&c.retreat>0},
 c:{n:'Eficiente',ic:'⚡',d:'Su primer ataque cuesta 1 Energía menos',ok:c=>c.cat==='Pokemon'&&c.atk&&c.atk[0]&&c.atk[0].cs.length>1}};
RUN.baseId=id=>String(id).split('~')[0];
RUN.mutOf=id=>String(id).split('~')[1]||'';
RUN.ensure=function(id){if(T.DB[id])return T.DB[id];const b=RUN.baseId(id),m=RUN.mutOf(id),base=T.DB[b];if(!base||!m)return null;
 if(![...m].every(k=>RUN.MUTS[k]&&RUN.MUTS[k].ok(base)))return null;
 const c=JSON.parse(JSON.stringify(base));
 for(const k of m){if(k==='h')c.hp+=20;
  else if(k==='a'){for(const a of c.atk)if(a.dn>0){a.dn+=10;if(a.dmg!=null)a.dmg=String(a.dmg).replace(/\d+/,n=>+n+10)}}
  else if(k==='r')c.retreat=Math.max(0,c.retreat-1);
  else if(k==='c'){const a=c.atk[0];const i=a.cs.indexOf('C');a.cs.splice(i>=0?i:a.cs.length-1,1)}}
 c.id=id;c.mut=m;T.DB[id]=c;return c};
RUN.mutOptions=function(R,idx,store){const id=R.deck[idx];if(id==null)return[];const base=T.DB[RUN.baseId(id)],have=RUN.mutOf(id);
 if(have.length>=2)return[];const k=idx+':'+id;store.opts=store.opts||{};
 if(!store.opts[k]){const av=Object.keys(RUN.MUTS).filter(m=>!have.includes(m)&&RUN.MUTS[m].ok(base)&&RUN.ensure(RUN.baseId(id)+'~'+[...have,m].sort().join('')));store.opts[k]=shuffled(R,av).slice(0,3)}
 return store.opts[k]};
RUN.canMutate=function(R,idx){const id=R.deck[idx];if(id==null)return false;const c=T.DB[id];return !!c&&c.cat==='Pokemon'&&RUN.mutOf(id).length<2&&Object.keys(RUN.MUTS).some(m=>!RUN.mutOf(id).includes(m)&&RUN.MUTS[m].ok(T.DB[RUN.baseId(id)]))};
RUN.applyMut=function(R,idx,code,store){const opts=RUN.mutOptions(R,idx,store);if(!opts.includes(code))return false;
 const nid=RUN.baseId(R.deck[idx])+'~'+[...RUN.mutOf(R.deck[idx]),code].sort().join('');if(!RUN.ensure(nid))return false;R.deck[idx]=nid;R.stats.muts=(R.stats.muts||0)+1;return true};

/* ---------- Fase 4: metaprogresión (estrellas, mejoras permanentes) y ascensiones ---------- */
RUN.MAXASC=5;
RUN.ASC=[
 'Sin ascensión.',
 'Ascensión 1: los rivales tienen +10 PS.',
 'Ascensión 2: ganas un 20% menos de monedas.',
 'Ascensión 3: élites y jefes tienen un rasgo extra.',
 'Ascensión 4: empiezas con 1 vida menos.',
 'Ascensión 5: rivales más hábiles y el cambio de acto solo cura 2 vidas.'];
RUN.UPS={
 purse:{n:'Monedero',ic:'👛',max:3,cost:[8,16,28],d:l=>'Empiezas cada aventura con +'+10*l+' monedas.'},
 life:{n:'Corazón extra',ic:'💗',max:2,cost:[30,60],d:l=>'Empiezas con +'+l+' vida'+(l>1?'s':'')+'.'},
 relic:{n:'Equipo inicial',ic:'🎁',max:2,cost:[25,50],d:l=>l===1?'Empiezas con una reliquia común al azar.':'Empiezas con una reliquia común o rara al azar.'},
 shop:{n:'Carnet de cliente',ic:'🏷️',max:2,cost:[15,30],d:l=>'Las tiendas cuestan un '+10*l+'% menos.'}};
RUN.ALBUM_MS=[[.1,5],[.25,10],[.5,20],[.75,30],[1,60]];
/* estrellas ganadas al terminar una aventura */
RUN.starsFor=function(R){const sc=RUN.score(R);return Math.max(1,Math.round(sc/15)+(R.over==='win'?10+5*(R.asc||0):0))};
const has=(R,k)=>(R.relics||[]).some(id=>RUN.RELICS[id]&&RUN.RELICS[id].run===k);
RUN.has=has;
function sumMods(list){const m={};for(const x of list)for(const k in x)m[k]=(m[k]||0)+x[k];return m}
RUN.mods=R=>sumMods((R.relics||[]).map(id=>RUN.RELICS[id]).filter(r=>r&&r.mod).map(r=>r.mod));
RUN.perkMods=spec=>sumMods((spec.perks||[]).map(k=>RUN.PERKS[k]).filter(p=>p&&p.mod).map(p=>p.mod));
RUN.sp=(R,p)=>Math.max(1,Math.round(p*(has(R,'disc')?.75:1)*(1-.1*(R.shopDisc||0))));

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

RUN.relicOffer=function(R,n){const own=new Set(R.relics||[]);const av=Object.keys(RUN.RELICS).filter(k=>!own.has(k));const out=[];
 for(let i=0;i<n&&av.length;i++){const k=wpick(R,av,k=>[0,1,.6,.3][RUN.RELICS[k].r]);out.push(k);av.splice(av.indexOf(k),1)}return out};
RUN.giveRelic=function(R,id){if(!RUN.RELICS[id]||(R.relics||[]).includes(id))return false;R.relics=R.relics||[];R.relics.push(id);
 if(RUN.RELICS[id].run==='heart'){R.maxLives++;R.lives++}return true};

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
  const w={battle:.46,event:.2,shop:f>=2?.1:0,rest:f>=3?.1:0,elite:f>=3?(f>=5?.2:.1):0,forge:f>=2?.08:0,chest:f>=1?.07:0};
  nd.t=wpick(R,Object.keys(w).filter(k=>w[k]>0),k=>w[k])}
 /* garantías: una tienda en pisos 2-5, una élite en 4-7, un descanso en 4-6, tienda extra en el piso previo al jefe */
 const guarantee=(type,from,to)=>{const all=[];for(let f=from;f<=to;f++)for(const nd of floors[f])all.push(nd);
  if(all.some(n=>n.t===type))return;const c=all.filter(n=>n.t==='battle'||n.t==='event');if(c.length)pickOne(R,c).t=type};
 guarantee('shop',2,5);guarantee('elite',4,7);guarantee('rest',4,6);guarantee('forge',2,7);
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

/* ---------- mazos rivales aleatorios (Fase 5) ---------- */
const TNAME={R:'Fuego',W:'Agua',G:'Planta',L:'Rayo',P:'Psíquico',F:'Lucha',D:'Oscuro',M:'Metal',N:'Dragón',C:'Normal'};
RUN.TNAME=TNAME;
RUN.genDeck=function(R,opt){opt=opt||{};const P=pool().filter(c=>c.cat==='Pokemon'&&!c.fossil&&c.set!=='PA'||c.cat==='Pokemon'&&c.set==='PA'&&!c.ex&&false);
 const next={};for(const c of P)if(c.from)(next[c.from]=next[c.from]||[]).push(c);
 const types=opt.types||['R','W','G','L','P','F','D','M'];const t1=opt.t1||pickOne(R,types);const t2=opt.t2!==undefined?opt.t2:(rnd(R)<.5?pickOne(R,types.filter(x=>x!==t1)):null);
 const cnt={};const deck=[];const add=(c,k)=>{if(!c)return;for(let i=0;i<k;i++){if(deck.length>=20||(cnt[c.name.en]||0)>=2)return;deck.push(c.id);cnt[c.name.en]=(cnt[c.name.en]||0)+1}};
 const exN=()=>deck.filter(id=>T.DB[id].ex).length;
 const chain=b=>{const out=[b];let cur=b;for(let d=0;d<2;d++){const n=next[cur.name.en];if(!n||!n.length)break;const e=n.filter(x=>!x.ex||exN()<3);if(!e.length)break;cur=pickOne(R,e);out.push(cur)}return out};
  const pw=c=>(c.atk||[]).reduce((m,a)=>Math.max(m,a.dn||0),0)+c.hp/4+(c.ex?25:0);
 const best=b=>{let top=pw(b);for(const n of(next[b.name.en]||[])){const v=pw(n);const sub=(next[n.name.en]||[]).reduce((m,x)=>Math.max(m,pw(x)),0);top=Math.max(top,v,sub)}return top};
 const lineFor=t=>{const bs=P.filter(c=>c.basic&&c.tp===t&&next[c.name.en]&&!cnt[c.name.en]);return bs.length?wpick(R,bs,c=>Math.pow(best(c),2.5)):null};
 const lines=[];const L1=lineFor(t1);if(L1)lines.push(L1);const L1b=lineFor(t1);if(L1b&&L1b!==L1)lines.push(L1b);if(t2){const L2=lineFor(t2);if(L2)lines.push(L2)}
 const chain2=b=>{const out=[b];let cur=b;for(let d=0;d<2;d++){const n=(next[cur.name.en]||[]).filter(x=>!x.ex||exN()<3);if(!n.length)break;cur=wpick(R,n,x=>Math.pow(pw(x),2));out.push(cur)}return out};
 for(const b of lines){const ch=chain2(b);ch.forEach((c,i)=>add(c,i===ch.length-1&&ch.length>2?1:2))}
 const solos=P.filter(c=>c.basic&&(c.tp===t1||c.tp===t2)&&!next[c.name.en]&&c.hp>=70).sort((a,b)=>pw(b)-pw(a)).slice(0,8);
 for(let i=0;i<2&&solos.length;i++){const c=wpick(R,solos,x=>pw(x));add(c,c.ex?1:2)}
 const TR=pool().filter(c=>c.cat==='Trainer'&&!c.fossil&&RUN.tier(c)<=2);const byN=n=>TR.find(c=>c.name.en===n);
 add(byN("Professor's Research"),2);add(byN('Poké Ball'),2);add(byN('Potion'),rnd(R)<.6?2:1);
 const LEAD={G:'Erika',W:'Misty',R:'Blaine',F:'Brock',L:'Lt. Surge',P:'Sabrina'};
 const sup=[LEAD[t1],'Giovanni',LEAD[t2]].filter(Boolean);add(byN(pickOne(R,sup)),2);if(rnd(R)<.5)add(byN('Giovanni'),1);
 const basics=P.filter(c=>c.basic&&(c.tp===t1||c.tp===t2)&&c.hp>=60).sort((a,b)=>pw(b)-pw(a));
 for(const c of basics){if(deck.length>=20)break;add(c,1)}
 for(const c of P.filter(c=>c.basic).sort((a,b)=>pw(b)-pw(a))){if(deck.length>=20)break;add(c,1)}
 return{ids:deck.slice(0,20),t1,t2,name:'Improvisado '+TNAME[t1]+(t2?'/'+TNAME[t2]:'')}};

/* ---------- enemigos ---------- */
function enemySpec(R,nd){
 const act=R.act||1,f=nd.f,ef=f+FLOORS*(act-1),kind=nd.t==='boss'?'boss':nd.t==='elite'?'elite':'battle';const D=RUN.DIFF[R.diff];
 const mine=R.preset;const presets=T.PRESETS.filter(p=>p.id!==mine);
 const p=pickOne(R,presets);
 let skill=.5+Math.min(ef,14)*.04+D.skill+(kind==='elite'?.1:0);if(kind==='boss')skill=1;if((R.asc||0)>=5)skill+=.1;skill=Math.max(.3,Math.min(1,skill));
 let hpd=ef<2?-10:ef<5?0:ef<10?10:12;if(kind==='elite')hpd+=10;if(kind==='boss')hpd=25;hpd+=D.hp+((R.asc||0)>=1?10:0);hpd=Math.max(-20,hpd);
 /* rasgos: élites y jefes 1 por acto, combates normales avanzados 30% */
 const np=kind==='boss'?(act>1?1:0):kind==='elite'?1:(ef>=12&&rnd(R)<.25?1:0);
 const mild=['curandero','veloz','estratega','afortunado','vengador'];
 const extra=(R.asc||0)>=3&&(kind==='boss'||kind==='elite')?1:0;
 const perks=shuffled(R,act>1||extra&&kind==='boss'?Object.keys(RUN.PERKS):mild).slice(0,np+extra);
 const name=kind==='boss'?(act>1?'Campeón ':'Líder ')+(RUN.LEADER[p.id]||'del gimnasio'):(kind==='elite'?'Entrenador Élite':pickOne(R,CLASES));
 let list=null,deckName=p.name,etype=p.type;
 if(kind!=='boss'&&nd.f>=1&&rnd(R)<(kind==='elite'?.35:.45)){const g=RUN.genDeck(R);list=g.ids;deckName=g.name;etype=g.t1}
 return{kind,preset:p.id,deck:deckName,name,skill:+skill.toFixed(2),hpd,type:etype,floor:f,act,perks,list}}
/* mazo enemigo ya armado (clones de Pokémon con PS ajustados) */
RUN.enemyDeck=function(spec){const p=T.PRESETS.find(x=>x.id===spec.preset);const d=spec.list?spec.list.map(id=>T.DB[id]).filter(Boolean):T.buildPreset(p);
 const hpd=(spec.hpd||0)+((spec.perks||[]).includes('coloso')?RUN.PERKS.coloso.hp:0);
 return d.map(c=>{if(c.cat==='Pokemon'&&!c.fossil&&hpd){const k=Object.assign({},c);k.hp=Math.max(30,c.hp+hpd);return k}return c})};
RUN.myDeck=function(R){return R.deck.map(id=>T.DB[id])};

/* ---------- inicio y estado ---------- */
RUN.newRun=function(presetId,diff,seed,opt){opt=opt||{};const up=opt.up||{},asc=Math.max(0,Math.min(RUN.MAXASC,opt.asc|0));const p=T.PRESETS.find(x=>x.id===presetId)||T.PRESETS[0];
 const D=RUN.DIFF[diff==null?1:diff];
 const lv=Math.max(1,D.lives+(up.life|0)-(asc>=4?1:0));
 const R={v:1,seed:seed==null?(Math.random()*4e9|0):seed,preset:p.id,diff:diff==null?1:diff,lives:lv,maxLives:lv,coins:40+10*(up.purse|0),asc,shopDisc:up.shop|0,relics:[],act:1,deck:T.buildPreset(p).map(c=>c.id),
  map:null,pos:null,cur:null,stage:'map',inBattle:false,shop:null,evt:null,reward:null,over:null,removed:0,stats:{wins:0,losses:0,draws:0,elites:0,floor:0,gold:0,cards:0},log:[]};
 R.rs=R.seed|0;R.map=genMap(R);
 if(up.relic){const pool2=Object.keys(RUN.RELICS).filter(k=>RUN.RELICS[k].r<=(up.relic>1?2:1));if(pool2.length)RUN.giveRelic(R,pickOne(R,pool2))}

 for(const fl of R.map)for(const nd of fl)if(nd.t==='battle'||nd.t==='elite'||nd.t==='boss')nd.enemy=enemySpec(R,nd);
 return R};

/* entra a un nodo: devuelve el nodo; el cliente muestra la pantalla según R.stage */
RUN.enter=function(R,id){const nd=RUN.node(R,id);if(!nd||R.over)return null;
 if(!RUN.available(R).includes(nd))return null;
 R.cur=nd.id;R.stats.floor=Math.max(R.stats.floor,nd.f+FLOORS*((R.act||1)-1));
 if(nd.t==='battle'||nd.t==='elite'||nd.t==='boss'){R.stage='battle';R.inBattle=false}
 else if(nd.t==='shop'){R.stage='shop';R.shop=R.shop&&R.shop.node===nd.id?R.shop:genShop(R,nd)}
 else if(nd.t==='rest'){R.stage='rest'}
 else if(nd.t==='forge'||nd.t==='chest'){R.stage='event';R.evt=R.evt&&R.evt.node===nd.id?R.evt:{node:nd.id,id:nd.t,res:null}}
 else{R.stage='event';R.evt=R.evt&&R.evt.node===nd.id?R.evt:genEvent(R,nd)}
 return nd};
function leave(R){const nd=RUN.node(R,R.cur);if(nd){nd.done=true;R.pos=nd.id}R.cur=null;R.stage='map';R.shop=null;R.evt=null;R.reward=null;R.inBattle=false}
RUN.leave=leave;
RUN.canLeaveNow=R=>!R.inBattle;

/* ---------- combate ---------- */
RUN.battleSpec=function(R){const nd=RUN.node(R,R.cur);if(!nd||!nd.enemy)return null;R.inBattle=true;return Object.assign({node:nd.id},nd.enemy,{bonus:!!R.bonusFight,mods:[RUN.mods(R),RUN.perkMods(nd.enemy)]})};
function coinsFor(R,spec,mult){const D=RUN.DIFF[R.diff];const f=spec.floor;
 let g=spec.kind==='elite'?30+f*3+ri(R,10):spec.kind==='boss'?0:14+f*2+ri(R,7);return Math.round(g*D.coin*((R.asc||0)>=2?.8:1)*(mult||1))+(has(R,'coin')?8:0)}
/* resultado: w = 0 gana el jugador, 1 pierde, -1 empate. Devuelve {reward?, over?} */
RUN.battleDone=function(R,w,spec){R.inBattle=false;const nd=RUN.node(R,R.cur);spec=spec||nd.enemy;
 if(R.bonusFight){R.bonusFight=false}
 if(w===0){R.stats.wins++;if(spec.kind==='elite')R.stats.elites++;
  if(spec.kind==='boss'){nd.done=true;R.pos=nd.id;R.cur=null;
   if((R.act||1)<ACTS){const coins=60;R.coins+=coins;R.stats.gold+=coins;R.actInfo={relics:RUN.relicOffer(R,3),coins,taken:false};R.stage='act';return{act:true}}
   R.over='win';R.stage='end';return{over:'win'}}
  const mult=spec.bonus?1.5:1;const coins=coinsFor(R,spec,mult);
  const nC=has(R,'lupa')?4:3,sh=has(R,'shine')?1.6:1;let cards;if(spec.kind==='elite'){cards=RUN.offer(R,{n:nC,minTier:2,tiers:{2:.45,3:.4,4:.15}});
   /* élite: al menos una carta de tier 3+ */
   if(!cards.some(id=>RUN.tier(T.DB[id])>=3)){const x=RUN.offer(R,{n:1,minTier:3,tiers:{3:.8,4:.2},exclude:new Set(cards.map(i=>T.DB[i].name.en))});if(x.length)cards[cards.length-1]=x[0]}}
  else{const f=Math.min(14,spec.floor+FLOORS*((spec.act||1)-1));const tiers={1:Math.max(.2,.6-.04*f),2:.3,3:(.1+.02*f)*sh,4:(.02+.01*f)*sh};cards=RUN.offer(R,{n:nC,tiers})}
  R.coins+=coins;R.stats.gold+=coins;R.reward={coins,cards,taken:false,kind:spec.kind,relics:spec.kind==='elite'?RUN.relicOffer(R,2):[],relicTaken:false};R.stage='reward';return{reward:R.reward}}
 if(w<0){R.stats.draws++;if(spec.kind==='boss'){R.stage='battle';return{retry:true,draw:true}}const coins=Math.round(coinsFor(R,spec,.5));R.coins+=coins;R.stats.gold+=coins;leave(R);return{draw:true,coins}}
 R.stats.losses++;R.lives--;
 if(R.lives<=0){R.lives=0;R.over='lose';R.stage='end';R.cur=null;return{over:'lose'}}
 if(spec.kind==='boss'){R.stage='battle';return{retry:true}}     /* el jefe se repite hasta quedarte sin vidas */
 leave(R);return{lost:true,lives:R.lives}};
RUN.takeRelic=function(R,id){const r=R.reward;if(!r||r.relicTaken||!r.relics||(id!=null&&!r.relics.includes(id)))return false;if(id!=null)RUN.giveRelic(R,id);r.relicTaken=true;return true};
/* fin del acto I: elige una reliquia y pasa al acto II con un mapa nuevo */
RUN.nextAct=function(R,relicId){const a=R.actInfo;if(R.stage!=='act'||!a||a.taken)return false;
 if(relicId!=null){if(!a.relics.includes(relicId))return false;RUN.giveRelic(R,relicId)}
 a.taken=true;R.act=(R.act||1)+1;R.lives=(R.asc||0)>=5?Math.min(R.maxLives,R.lives+2):R.maxLives;
 R.map=genMap(R);for(const fl of R.map)for(const nd of fl)if(nd.t==='battle'||nd.t==='elite'||nd.t==='boss')nd.enemy=enemySpec(R,nd);
 R.pos=null;R.cur=null;R.stage='map';R.shop=null;R.evt=null;R.reward=null;R.actInfo=null;return true};
RUN.takeCard=function(R,idx){const r=R.reward;if(!r||r.taken)return false;if(r.relics&&r.relics.length&&!r.relicTaken)return false;
 if(idx>=0){const id=r.cards[idx];if(!id)return false;R.deck.push(id);R.stats.cards++}
 else{const g=10;R.coins+=g;R.stats.gold+=g}      /* saltar: +10 monedas */
 r.taken=true;leave(R);return true};

/* ---------- tienda ---------- */
function genShop(R,nd){const f=nd.f;const inf=deckInfo(R);
 const tiers={1:.35,2:.35,3:.22+.01*f,4:.05+.01*f};
 const ids=RUN.offer(R,{n:5,tiers:has(R,'shine')?{1:.25,2:.3,3:.3,4:.15}:tiers});
 const items=ids.map(id=>{const c=T.DB[id];const p=Math.max(8,Math.round(RUN.price(c)*(.85+rnd(R)*.3)));return{id,price:p,sold:false}});
 const rl=RUN.relicOffer(R,1)[0];return{node:nd.id,items,removeUsed:false,healUsed:false,mutUsed:false,relic:rl?{id:rl,price:Math.round(RUN.RELIC_PRICE[RUN.RELICS[rl].r]*(.9+rnd(R)*.2)),sold:false}:null}}
RUN.removePrice=R=>RUN.sp(R,25+15*R.removed);
RUN.healPrice=R=>RUN.sp(R,50);
RUN.itemPrice=(R,it)=>RUN.sp(R,it.price);
RUN.relicPrice=(R,it)=>RUN.sp(R,it.price);
RUN.buy=function(R,idx){const s=R.shop;if(!s||R.stage!=='shop')return{ok:false,why:'No hay tienda'};const it=s.items[idx];if(!it||it.sold)return{ok:false,why:'Agotado'};
 const c=T.DB[it.id];const pr=RUN.itemPrice(R,it);if(R.coins<pr)return{ok:false,why:'Monedas insuficientes'};if(RUN.copies(R,c)>=MAXCOPY)return{ok:false,why:'Ya tienes '+MAXCOPY+' copias'};
 R.coins-=pr;it.sold=true;R.deck.push(it.id);R.stats.cards++;return{ok:true}};
RUN.mutPrice=R=>RUN.sp(R,60);
RUN.buyMut=function(R,idx,code){const s=R.shop;if(!s||s.mutUsed||R.stage!=='shop')return{ok:false,why:'Ya usado'};if(R.coins<RUN.mutPrice(R))return{ok:false,why:'Monedas insuficientes'};
 if(!RUN.canMutate(R,idx))return{ok:false,why:'No admite mutación'};if(!RUN.applyMut(R,idx,code,s))return{ok:false,why:'Mutación no válida'};R.coins-=RUN.mutPrice(R);s.mutUsed=true;return{ok:true}};
RUN.buyRelic=function(R){const s=R.shop,it=s&&s.relic;if(!it||it.sold||R.stage!=='shop')return{ok:false,why:'Agotada'};const p=RUN.relicPrice(R,it);if(R.coins<p)return{ok:false,why:'Monedas insuficientes'};
 R.coins-=p;it.sold=true;RUN.giveRelic(R,it.id);return{ok:true}};
RUN.buyHeal=function(R){const s=R.shop;if(!s||s.healUsed)return{ok:false,why:'Ya usado'};if(R.lives>=R.maxLives)return{ok:false,why:'Vidas al máximo'};if(R.coins<RUN.healPrice(R))return{ok:false,why:'Monedas insuficientes'};
 R.coins-=RUN.healPrice(R);R.lives++;s.healUsed=true;return{ok:true}};
RUN.buyRemove=function(R,deckIdx){const s=R.shop;if(!s||s.removeUsed)return{ok:false,why:'Ya usado'};const p=RUN.removePrice(R);if(R.coins<p)return{ok:false,why:'Monedas insuficientes'};
 if(R.deck.length<=MINDECK)return{ok:false,why:'El mazo no puede tener menos de '+MINDECK+' cartas'};if(deckIdx<0||deckIdx>=R.deck.length)return{ok:false,why:'Carta no válida'};
 R.coins-=p;R.deck.splice(deckIdx,1);R.removed++;s.removeUsed=true;return{ok:true}};

/* ---------- descanso ---------- */
RUN.restHeal=function(R){if(R.stage!=='rest')return false;if(R.lives<R.maxLives)R.lives++;else{R.coins+=20;R.stats.gold+=20}leave(R);return true};
RUN.restRemove=function(R,deckIdx){if(R.stage!=='rest')return{ok:false};if(R.deck.length<=MINDECK)return{ok:false,why:'El mazo no puede tener menos de '+MINDECK+' cartas'};if(deckIdx<0||deckIdx>=R.deck.length)return{ok:false};
 R.deck.splice(deckIdx,1);R.removed++;leave(R);return{ok:true}};
/* entrenar: mejora un Pokémon cambiándolo por su evolución (misma línea) si existe */
RUN.keepMut=function(oldId,toId){const m=RUN.mutOf(oldId);if(!m)return toId;const n=toId+'~'+m;return RUN.ensure(n)?n:toId};
RUN.evolveOptions=function(R){const out=[];R.deck.forEach((id,i)=>{const c=T.DB[id];if(c.cat!=='Pokemon')return;
 const nx=pool().filter(x=>x.cat==='Pokemon'&&x.from===c.name.en&&RUN.copies(R,x)<MAXCOPY);if(nx.length)out.push({i,to:nx.map(x=>x.id)})});return out};
RUN.restTrain=function(R,deckIdx,toId){if(R.stage!=='rest')return{ok:false};const o=RUN.evolveOptions(R).find(x=>x.i===deckIdx);if(!o||!o.to.includes(toId))return{ok:false,why:'No evoluciona'};
 R.deck[deckIdx]=RUN.keepMut(R.deck[deckIdx],toId);leave(R);return{ok:true}};

/* ---------- eventos ---------- */
const EVENTS={
 gift:{t:'Caja de regalo',d:'Un paquete misterioso descansa junto al camino.',ch:[{k:'open',t:'Abrirla'},{k:'skip',t:'Dejarla (+10 monedas de propina)'}]},
 gamble:{t:'El Apostador',d:'Un entrenador ofrece jugarse monedas a cara o cruz: 30 monedas a la apuesta.',ch:[{k:'bet',t:'Apostar 30 (50%: +70 / −30)',need:30},{k:'skip',t:'Rechazar'}]},
 spring:{t:'Manantial curativo',d:'Un agua cristalina brota entre las rocas.',ch:[{k:'drink',t:'Beber (+1 vida; con vidas al máximo, +25 monedas)'},{k:'bottle',t:'Llenar un frasco (+15 monedas)'}]},
 prof:{t:'Profesor errante',d:'Un profesor curioso revisa tus cartas.',ch:[{k:'remove',t:'Quitar una carta del mazo'},{k:'dup',t:'Copiar una carta (hasta '+MAXCOPY+')'},{k:'skip',t:'Seguir'}]},
 trade:{t:'Intercambio',d:'Un coleccionista cambia una de tus cartas por otra mejor… o distinta.',ch:[{k:'trade',t:'Intercambiar una carta'},{k:'skip',t:'Rechazar'}]},
 forge:{t:'Forja de mutaciones',d:'Un herrero Pokémon puede alterar a uno de tus Pokémon para siempre: más PS, más daño, retirada barata o ataques más baratos.',ch:[{k:'mutate',t:'Mutar un Pokémon del mazo'},{k:'skip',t:'Marcharse'}]},
 chest:{t:'Cofre del camino',d:'Un cofre con cerradura vieja. Puede contener cualquier cosa.',ch:[{k:'loot',t:'Abrir el cofre'}]},
 lab:{t:'Laboratorio abandonado',d:'Un frasco burbujea con una sustancia extraña. Puede fortalecer… o no.',ch:[{k:'drinkmut',t:'Aplicar al azar a un Pokémon (50%: mutación gratis / 50%: pierdes 1 vida)'},{k:'skip',t:'No arriesgar'}]},
 caravan:{t:'Caravana de cartas',d:'Una caravana intercambia cartas viejas por monedas o por cartas nuevas.',ch:[{k:'sellall',t:'Vender cartas duplicadas (+12 monedas c/u, máx. 1 de cada)'},{k:'swap',t:'Cambiar una carta por otra mejor al azar'},{k:'skip',t:'Seguir'}]},
 shrine:{t:'Santuario de reliquias',d:'Un altar antiguo guarda una reliquia. Exige un sacrificio.',ch:[{k:'blood',t:'Ofrecer 1 vida (necesitas 2 o más)'},{k:'pay',t:'Ofrecer 60 monedas',need:60},{k:'skip',t:'Marcharse'}]},
 sage:{t:'Sabio del bosque',d:'Un anciano puede despertar el poder oculto de uno de tus Pokémon.',ch:[{k:'train',t:'Evolucionar gratis un Pokémon del mazo'},{k:'skip',t:'Seguir'}]},
 merchant:{t:'Mercader de reliquias',d:'Un viajero vende un objeto muy curioso.',ch:[{k:'buy',t:'Comprar la reliquia (100 monedas)',need:100},{k:'skip',t:'Rechazar'}]},
 challenge:{t:'Desafío de élite',d:'Un entrenador legendario te reta. Si ganas: carta rara y una reliquia.',ch:[{k:'fight',t:'Aceptar el desafío'},{k:'flee',t:'Rechazar'}]},
 ambush:{t:'¡Combate sorpresa!',d:'Un entrenador te desafía por sorpresa. La recompensa es mayor.',ch:[{k:'fight',t:'Aceptar el reto'},{k:'flee',t:'Huir (pierdes 10 monedas)'}]}};
RUN.EVENTS=EVENTS;
function genEvent(R,nd){if(nd.t==='forge'||nd.t==='chest')return{node:nd.id,id:nd.t,res:null};const own=(R.relics||[]).length,tot=Object.keys(RUN.RELICS).length;
 const ids=Object.keys(EVENTS).filter(k=>(k!=='trade'||R.deck.length>=MINDECK)&&((k!=='shrine'&&k!=='merchant')||own<tot)&&(k!=='sage'||RUN.evolveOptions(R).length)&&(k!=='forge'&&k!=='chest')&&(k!=='lab'||R.deck.some((x,i)=>RUN.canMutate(R,i)))&&(k!=='caravan'||R.deck.length>=MINDECK+2)&&(k!=='challenge'||nd.f>=2));
 const e={node:nd.id,id:pickOne(R,ids),res:null};if(e.id==='shrine'||e.id==='merchant')e.relic=RUN.relicOffer(R,1)[0];return e}
/* choice: clave del elegido; arg: para 'remove','dup','trade' índice de mazo. Devuelve {ok, msg, battle?, need?} */
RUN.eventChoice=function(R,key,arg,arg2){const e=R.evt;if(!e||R.stage!=='event'||e.res)return{ok:false};const done=msg=>{e.res=msg;return{ok:true,msg}};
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
  case'loot':{const roll=rnd(R);
   if(roll<.4){const g=45+ri(R,40);R.coins+=g;R.stats.gold+=g;return done('Encuentras '+g+' monedas.')}
   if(roll<.75){const x=RUN.offer(R,{n:1,minTier:3,tiers:{3:.8,4:.2}})[0];if(x){R.deck.push(x);R.stats.cards++;e.card=x;return done('¡Una carta rara: '+(T.DB[x].name.es||T.DB[x].name.en)+'!')}}
   const rl=RUN.relicOffer(R,1)[0];if(rl){RUN.giveRelic(R,rl);e.relic=rl;e.chestRelic=true;return done('¡Una reliquia: '+RUN.RELICS[rl].n+'!')}
   R.coins+=60;return done('Encuentras 60 monedas.')}
  case'mutate':{const idxs=R.deck.map((x,i)=>i).filter(i=>RUN.canMutate(R,i));if(!idxs.length)return done('Ningún Pokémon admite mutación.');if(arg==null)return{ok:false,need:'mut'};
   if(arg2==null)return{ok:false,need:'mutopt',opts:RUN.mutOptions(R,arg,e)};
   if(!RUN.applyMut(R,arg,arg2,e))return{ok:false,why:'Mutación no válida'};e.card=R.deck[arg];return done((T.DB[RUN.baseId(R.deck[arg])].name.es||'Pokémon')+' adquiere '+RUN.MUTS[arg2].n+' ('+RUN.MUTS[arg2].d+').')}
  case'drinkmut':{const idxs=R.deck.map((x,i)=>i).filter(i=>RUN.canMutate(R,i));if(!idxs.length)return done('No ocurre nada.');
   if(rnd(R)<.5){const i=pickOne(R,idxs);const o=RUN.mutOptions(R,i,e);if(o.length&&RUN.applyMut(R,i,pickOne(R,o),e)){e.card=R.deck[i];return done('¡Funcionó! '+(T.DB[RUN.baseId(R.deck[i])].name.es||'Un Pokémon')+' ha mutado.')}}
   if(R.lives>1){R.lives--;return done('Sale mal: pierdes 1 vida.')}return done('Sale mal, pero te salvas por poco.')}
  case'sellall':{const seen={},ix=[];R.deck.forEach((id,i)=>{const n=T.DB[id].name.en;if(seen[n]!=null)ix.push(i);else seen[n]=i});const take=ix.slice(0,Math.max(0,R.deck.length-MINDECK));if(!take.length)return{ok:false,why:'Sin duplicados que vender'};
   R.deck=R.deck.filter((id,i)=>!take.includes(i));const g=12*take.length;R.coins+=g;R.stats.gold+=g;return done('Vendes '+take.length+' duplicadas por '+g+' monedas.')}
  case'swap':{if(arg==null)return{ok:false,need:'deck'};const c=T.DB[R.deck[arg]];if(!c)return{ok:false};const t=RUN.tier(c);
   const sub=pool().filter(x=>RUN.tier(x)>=Math.min(4,t+(rnd(R)<.5?1:0))&&x.cat===c.cat&&x.name.en!==c.name.en&&RUN.copies(R,x)<MAXCOPY);const x=sub.length?pickOne(R,sub):null;if(!x)return{ok:false,why:'Nadie ofrece nada mejor'};
   R.deck[arg]=x.id;e.card=x.id;return done('Cambias '+(c.name.es||c.name.en)+' por '+(x.name.es||x.name.en)+'.')}
  case'blood':{if(R.lives<2)return{ok:false,why:'Necesitas 2 vidas o más'};R.lives--;RUN.giveRelic(R,e.relic);return done('Pierdes 1 vida. La reliquia es tuya.')}
  case'pay':{if(R.coins<60)return{ok:false,why:'Monedas insuficientes'};R.coins-=60;RUN.giveRelic(R,e.relic);return done('Pagas 60 monedas y obtienes la reliquia.')}
  case'buy':{if(R.coins<100)return{ok:false,why:'Monedas insuficientes'};R.coins-=100;RUN.giveRelic(R,e.relic);return done('Compras la reliquia por 100 monedas.')}
  case'train':{const o=RUN.evolveOptions(R);if(!o.length)return done('No hay nada que evolucionar.');if(arg==null)return{ok:false,need:'evo'};const op=o.find(x=>x.i===arg);if(!op)return{ok:false,why:'No evoluciona'};
   const to0=arg2!=null&&op.to.includes(arg2)?arg2:op.to[0];const old=T.DB[R.deck[arg]];const to=RUN.keepMut(R.deck[arg],to0);R.deck[arg]=to;e.card=to;return done((old.name.es||old.name.en)+' evoluciona a '+(T.DB[to].name.es||T.DB[to].name.en)+'.')}
  case'fight':{const nd=RUN.node(R,R.cur);const ch=e.id==='challenge';const spec=enemySpec(R,Object.assign({},nd,{t:ch?'elite':'battle'}));spec.name=ch?'Élite Legendario':'Retador';if(ch&&!(spec.perks||[]).length)spec.perks=[pickOne(R,Object.keys(RUN.PERKS))];nd.enemy=spec;R.bonusFight=true;R.stage='battle';R.inBattle=false;return{ok:true,battle:true}}
  case'flee':{R.coins=Math.max(0,R.coins-10);return done('Huyes y pierdes algunas monedas.')}}
 return{ok:false}};
RUN.eventLeave=function(R){if(R.stage==='event'&&R.evt&&R.evt.res){leave(R);return true}return false};

/* ---------- guardado ---------- */
RUN.save=function(R){try{if(R&&!R.over)localStorage.setItem(KEY,JSON.stringify(R));else localStorage.removeItem(KEY)}catch(e){}};
RUN.load=function(){try{const s=localStorage.getItem(KEY);if(!s)return null;const R=JSON.parse(s);if(!R||R.v!==1||!Array.isArray(R.deck)||!R.map)return null;
 R.deck=R.deck.filter(id=>RUN.ensure(id));R.relics=(R.relics||[]).filter(id=>RUN.RELICS[id]);R.act=R.act||1;R.asc=R.asc||0;R.shopDisc=R.shopDisc||0;
 /* si se cerró en pleno combate, cuenta como derrota */
 if(R.inBattle){R.inBattle=false;R.bonusFight=false;R.stats.losses++;R.lives--;
  if(R.lives<=0){R.lives=0;R.over='lose';R.stage='end'}else{const nd=RUN.node(R,R.cur);if(nd&&nd.t!=='boss'){nd.done=true;R.pos=nd.id;R.cur=null;R.stage='map';R.shop=null;R.evt=null}else R.stage='battle'}}
 return R}catch(e){return null}};
RUN.clear=function(){try{localStorage.removeItem(KEY)}catch(e){}};

/* resumen del recorrido */
RUN.score=function(R){return R.stats.floor*10+(R.relics||[]).length*5+R.stats.wins*5+R.stats.elites*10+(R.over==='win'?100:0)+R.lives*5};

window.TCGRUN=RUN;
if(typeof module!=='undefined')module.exports=RUN;
})();
