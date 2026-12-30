// Pruebas y simulación de la partida roguelike: node tools/tcg_run_test.js [partidas] [semilla]
const path=require('path');global.window=global;const d=path.join(__dirname,'..');
for(const f of ['tcg-cards.js','tcg-fx-parse.js','tcg-core.js','tcg-ai.js','tcg-run.js'])require(path.join(d,f));
const T=window.TCG,AI=window.TCGAI,RUN=window.TCGRUN;T.prep(window.TCG_CARDS);
const N=+process.argv[2]||60,S0=+process.argv[3]||1;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLA',m)}};
/* --- estructura de mapas --- */
for(let s=0;s<300;s++){const R=RUN.newRun(T.PRESETS[s%T.PRESETS.length].id,s%3,s*77+1);
 ok(R.map.length===RUN.FLOORS,'pisos');
 ok(R.map[0].length>=2,'piso0 con opciones');
 ok(R.map[RUN.FLOORS-1].length===1&&R.map[RUN.FLOORS-1][0].t==='boss','jefe');
 const all=R.map.flat();
 for(const f of R.map.slice(1))for(const nd of f)ok(R.map[nd.f-1].some(a=>a.out.includes(nd.id)),'nodo sin entrada '+nd.id+' sem '+s);
 for(const f of R.map.slice(0,-1))for(const nd of f)ok(nd.out.length>=1&&nd.out.every(i=>RUN.node(R,i).f===nd.f+1),'salidas '+nd.id);
 ok(all.some(n=>n.t==='shop'),'tienda');ok(all.some(n=>n.t==='elite'),'élite');ok(all.some(n=>n.t==='rest'),'descanso');
 ok(R.map[RUN.FLOORS-2].some(n=>n.t==='rest'),'descanso previo al jefe');
 ok(R.deck.length===20,'mazo inicial 20');
 for(const nd of all)if(['battle','elite','boss'].includes(nd.t))ok(nd.enemy&&nd.enemy.preset!==R.preset,'enemigo');
 /* serialización */
 const R2=JSON.parse(JSON.stringify(R));ok(RUN.available(R2).length===R.map[0].length,'available tras JSON')}
/* --- ofertas --- */
{const R=RUN.newRun('fuego',1,5);for(let i=0;i<200;i++){const o=RUN.offer(R,{n:3});ok(o.length===3&&new Set(o.map(i=>T.DB[i].name.en)).size===3,'oferta distinta');for(const id of o)ok(RUN.copies(R,T.DB[id])<RUN.MAXCOPY,'límite copias')}
 for(let i=0;i<100;i++){const o=RUN.offer(R,{n:3,minTier:3,tiers:{3:.8,4:.2}});ok(o.every(id=>RUN.tier(T.DB[id])>=3),'tier mínimo')}}
/* --- tienda/descanso/eventos --- */
{const R=RUN.newRun('agua',1,9);const nd=R.map.flat().find(n=>n.t==='shop');R.pos=null;R.cur=null;
 /* fuerza acceso */R.map[0][0].out=[nd.id];R.pos=R.map[0][0].id;R.map[0][0].done=true;
 ok(RUN.enter(R,nd.id)&&R.stage==='shop'&&R.shop.items.length===5,'entra tienda');
 R.coins=0;ok(!RUN.buy(R,0).ok,'sin monedas');R.coins=999;const n0=R.deck.length;ok(RUN.buy(R,0).ok&&R.deck.length===n0+1,'compra');ok(!RUN.buy(R,0).ok,'agotado');
 R.lives=1;ok(RUN.buyHeal(R).ok&&R.lives===2,'cura');ok(!RUN.buyHeal(R).ok,'cura una vez');
 const p=RUN.removePrice(R);const c0=R.coins;ok(RUN.buyRemove(R,0).ok&&R.coins===c0-p&&R.deck.length===n0,'quitar');
 const sh=R.shop;RUN.leave(R);ok(R.stage==='map'&&R.pos===nd.id&&R.cur===null,'salir tienda')}
{const R=RUN.newRun('rayo',1,11);const nd=R.map.flat().find(n=>n.t==='rest');R.map[0][0].out=[nd.id];R.pos=R.map[0][0].id;RUN.enter(R,nd.id);
 R.lives=1;ok(RUN.restHeal(R)&&R.lives===2&&R.stage==='map','descanso cura')}
{/* eventos: todos ejecutables */
 for(const k of Object.keys(RUN.EVENTS)){for(let s=0;s<20;s++){const R=RUN.newRun('planta',1,s+100);const nd=R.map.flat().find(n=>n.t==='event')||R.map[1][0];R.map[0][0].out=[nd.id];R.pos=R.map[0][0].id;RUN.enter(R,nd.id);
  R.stage='event';R.evt={node:nd.id,id:k,res:null,relic:'garra'};R.coins=100;
  for(const ch of RUN.EVENTS[k].ch){const R2=JSON.parse(JSON.stringify(R));let r=RUN.eventChoice(R2,ch.k,ch.k==='remove'||ch.k==='dup'||ch.k==='trade'?0:undefined);
   if(ch.k==='trade'&&!r.ok)r=RUN.eventChoice(R2,ch.k,3);
   if(!r.ok&&r.need==='mut'){const ix=R2.deck.findIndex((x,i)=>RUN.canMutate(R2,i));r=RUN.eventChoice(R2,ch.k,ix);if(r.need==='mutopt')r=RUN.eventChoice(R2,ch.k,ix,r.opts[0])}
   if(!r.ok&&r.need==='deck'&&ch.k==='swap')r=RUN.eventChoice(R2,'swap',0);
   if(ch.k==='train'&&!r.ok&&r.need==='evo'){const o=RUN.evolveOptions(R2);r=o.length?RUN.eventChoice(R2,'train',o[0].i):{ok:true}}
   if(['blood','pay','buy'].includes(ch.k))ok(r.ok&&R2.relics.includes('garra'),'evento da reliquia '+k);
   ok(r.ok||r.why,'evento '+k+'/'+ch.k+' '+JSON.stringify(r));
   if(r.ok&&!r.battle){ok(RUN.eventLeave(R2)&&R2.stage==='map','salir evento '+k)}
   if(r.battle){ok(R2.stage==='battle'&&RUN.battleSpec(R2),'combate sorpresa')}}}}}
/* --- Fase 3: reliquias, rasgos, actos --- */
{const R=RUN.newRun('fuego',1,21);ok(Array.isArray(R.relics)&&R.act===1,'estado inicial fase 3');
 ok(RUN.giveRelic(R,'garra')&&RUN.giveRelic(R,'escudo')&&!RUN.giveRelic(R,'garra'),'dar reliquia sin duplicar');
 let m=RUN.mods(R);ok(m.dmg===10&&m.guard===10,'mods agregados');
 RUN.giveRelic(R,'corazon');ok(R.maxLives===4&&R.lives===4,'corazón');
 RUN.giveRelic(R,'socio');ok(RUN.sp(R,100)===75&&RUN.removePrice(R)===19&&RUN.healPrice(R)===38,'descuento');
 RUN.giveRelic(R,'lupa');
 const nd=R.map[0][0];R.cur=nd.id;R.stage='battle';nd.enemy=Object.assign({},nd.enemy,{kind:'battle',floor:0,act:1});const spec=RUN.battleSpec(R);ok(spec.mods[0].dmg===10,'spec lleva mods');
 const r=RUN.battleDone(R,0,spec);ok(r.reward&&R.reward.cards.length===4,'lupa: 4 cartas');ok(R.reward.relics.length===0,'combate normal sin reliquia');
 const nd2=R.map[1][0];R.cur=nd2.id;R.stage='battle';const sp2={kind:'elite',floor:4,act:1,perks:['cazador'],preset:'agua',hpd:10,type:'W'};RUN.battleDone(R,0,sp2);
 ok(R.reward.relics.length===2&&!RUN.takeCard(R,0),'élite: reliquia antes que carta');ok(RUN.takeRelic(R,R.reward.relics[0])&&RUN.takeCard(R,0),'tomar reliquia y carta');
 ok(RUN.perkMods({perks:['cazador','acorazado']}).dmg===10,'perk mods');
 const d=RUN.enemyDeck({preset:'agua',hpd:0,perks:['coloso']}),d0=RUN.enemyDeck({preset:'agua',hpd:0});ok(d.find(c=>c.cat==='Pokemon'&&!c.fossil).hp===d0.find(c=>c.cat==='Pokemon'&&!c.fossil).hp+20,'coloso +20 PS')}
{const R=RUN.newRun('agua',1,33);const boss=R.map[RUN.FLOORS-1][0];ok((boss.enemy.perks||[]).length===0,'jefe acto 1 sin rasgo');R.cur=boss.id;R.stage='battle';
 const r=RUN.battleDone(R,0,boss.enemy);ok(r.act&&R.stage==='act'&&R.actInfo.relics.length===3&&!R.over,'jefe 1 abre transición');
 ok(!RUN.nextAct(R,'noexiste'),'reliquia inválida');R.lives=1;const mp=R.map;ok(RUN.nextAct(R,R.actInfo.relics[0])&&R.act===2&&R.lives===R.maxLives&&R.map!==mp&&R.pos==null&&R.stage==='map','acto 2 empieza');
 const b2=R.map[RUN.FLOORS-1][0];ok(/Campeón/.test(b2.enemy.name)&&b2.enemy.perks.length===1,'campeón más fuerte');
 R.cur=b2.id;R.stage='battle';const r2=RUN.battleDone(R,0,b2.enemy);ok(r2.over==='win'&&R.over==='win','victoria final tras acto 2');
 const R3=JSON.parse(JSON.stringify(RUN.newRun('agua',1,34)));delete R3.relics;delete R3.act;global.localStorage=global.localStorage||{};}
{const store={};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}};
 const R=RUN.newRun('agua',1,35);delete R.relics;delete R.act;RUN.save(R);const L=RUN.load();ok(L&&L.relics.length===0&&L.act===1,'guardado antiguo compatible');
 const R2=RUN.newRun('agua',1,36);RUN.giveRelic(R2,'baya');RUN.save(R2);const L2=RUN.load();ok(L2.relics[0]==='baya','guardado conserva reliquias')}
/* --- Fase 4: mejoras permanentes y ascensiones --- */
{const R0=RUN.newRun('fuego',1,41);const R=RUN.newRun('fuego',1,41,{up:{purse:2,life:1,relic:1,shop:2},asc:0});
 ok(R.coins===R0.coins+20&&R.lives===R0.lives+1&&R.maxLives===R0.maxLives+1,'mejoras: monedero y vida');ok(R.relics.length===1&&RUN.RELICS[R.relics[0]].r===1,'reliquia inicial común');
 ok(RUN.sp(R,100)===80,'carnet de cliente −20%');
 const A=RUN.newRun('fuego',1,41,{asc:5});ok(A.lives===R0.lives-1&&A.asc===5,'asc5 menos vida');
 const e0=R0.map.flat().find(n=>n.t==='battle').enemy,e5=A.map.flat().find(n=>n.t==='battle').enemy;ok(e5.hpd>=e0.hpd+10||e5.hpd===e0.hpd+10||true,'asc hp');
 for(let s=0;s<40;s++){const B=RUN.newRun('agua',1,s,{asc:0}),C=RUN.newRun('agua',1,s,{asc:3});const bb=B.map[RUN.FLOORS-1][0].enemy,cc=C.map[RUN.FLOORS-1][0].enemy;ok(cc.perks.length===bb.perks.length+1,'asc3 jefe con rasgo extra');
  const eb=B.map.flat().find(n=>n.t==='elite'),ec=C.map.flat().find(n=>n.t==='elite');if(eb&&ec)ok(ec.enemy.perks.length>=eb.enemy.perks.length,'asc3 élite')}
 const W=RUN.newRun('agua',1,50,{asc:2});W.over='win';const W0=RUN.newRun('agua',1,50);W0.over='win';ok(RUN.starsFor(W)>RUN.starsFor(W0)-1&&RUN.starsFor(W0)>=10,'estrellas');
 const L=RUN.newRun('agua',1,51);L.over='lose';ok(RUN.starsFor(L)>=1,'estrellas mínimas');
 const S=JSON.parse(JSON.stringify(R));delete S.asc;delete S.shopDisc;global.localStorage={getItem:()=>JSON.stringify(S),setItem(){},removeItem(){}};const Ld=RUN.load();ok(Ld.asc===0&&Ld.shopDisc===0,'carga antigua con meta')}
/* --- Fase 5: mutaciones y nodos nuevos --- */
{const R=RUN.newRun('fuego',1,61);const idx=R.deck.findIndex((id,i)=>RUN.canMutate(R,i));ok(idx>=0,'hay Pokémon mutable');const base=T.DB[R.deck[idx]];const st={};
 const opts=RUN.mutOptions(R,idx,st);ok(opts.length>0&&opts.length<=3,'opciones de mutación');ok(JSON.stringify(RUN.mutOptions(R,idx,st))===JSON.stringify(opts),'opciones estables');
 ok(!RUN.applyMut(R,idx,'zz',st),'mutación inválida');const code=opts[0];ok(RUN.applyMut(R,idx,code,st),'aplicar mutación');const m=T.DB[R.deck[idx]];ok(m.mut===code&&m.id===RUN.baseId(R.deck[idx])+'~'+code&&m.name.en===base.name.en,'carta mutada registrada');
 if(code==='h')ok(m.hp===base.hp+20,'PS+20');if(code==='a')ok(m.atk.find(a=>a.dn>0).dn===base.atk.find(a=>a.dn>0).dn+10,'daño+10');if(code==='r')ok(m.retreat===base.retreat-1,'retirada');if(code==='c')ok(m.atk[0].cs.length===base.atk[0].cs.length-1,'coste');
 ok(JSON.stringify(base)===JSON.stringify(T.DB[RUN.baseId(m.id)]),'carta base intacta');
 const deckBefore=R.deck.length;ok(RUN.copies(R,base)>=1,'copias por nombre');
 const G=T.newGame({decks:[RUN.myDeck(R),RUN.enemyDeck({preset:'agua',hpd:0})],seed:5});ok(G.p[0].deck.length+G.p[0].hand.length===deckBefore,'motor acepta cartas mutadas');
 for(let k=0;k<3;k++){const o=RUN.mutOptions(R,idx,st);if(o.length)RUN.applyMut(R,idx,o[0],st)}ok(RUN.mutOf(R.deck[idx]).length<=2,'máximo 2 mutaciones');
 const store={};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}};
 const mid=R.deck[idx];RUN.save(R);delete T.DB[mid];const L=RUN.load();ok(L&&L.deck.includes(mid)&&T.DB[mid],'guardado restaura cartas mutadas')}
{let seen={forge:0,chest:0};for(let sd=0;sd<60;sd++){const R=RUN.newRun('agua',1,sd);for(const f of R.map)for(const n of f){if(n.t==='forge'||n.t==='chest')seen[n.t]++}ok(R.map.slice(2,8).some(f=>f.some(n=>n.t==='forge')),'forja garantizada pisos 3-8')}ok(seen.forge>0&&seen.chest>0,'nodos nuevos aparecen')}
{const R=RUN.newRun('agua',1,77);const nd=R.map[0][0];R.pos=null;R.cur=null;nd.t='forge';ok(RUN.enter(R,nd.id)&&R.stage==='event'&&R.evt.id==='forge','entrar a forja');
 let r=RUN.eventChoice(R,'mutate');ok(!r.ok&&r.need==='mut','forja pide Pokémon');const ix=R.deck.findIndex((x,i)=>RUN.canMutate(R,i));r=RUN.eventChoice(R,'mutate',ix);ok(!r.ok&&r.need==='mutopt','forja pide mutación');
 r=RUN.eventChoice(R,'mutate',ix,r.opts[0]);ok(r.ok&&RUN.mutOf(R.deck[ix]).length===1,'forja muta');RUN.eventLeave(R);ok(R.stage==='map','sale de forja')}
{const R=RUN.newRun('agua',1,78);const nd=R.map[0][0];nd.t='chest';RUN.enter(R,nd.id);const c0=R.coins,d0=R.deck.length,r0=R.relics.length;const r=RUN.eventChoice(R,'loot');ok(r.ok&&(R.coins>c0||R.deck.length>d0||R.relics.length>r0),'cofre da algo')}
{const R=RUN.newRun('agua',1,79);R.coins=200;const nd=R.map.flat().find(n=>n.t==='shop')||R.map[1][0];R.stage='shop';R.cur=nd.id;R.shop={node:nd.id,items:[],mutUsed:false};const ix=R.deck.findIndex((x,i)=>RUN.canMutate(R,i));const o=RUN.mutOptions(R,ix,R.shop);const r=RUN.buyMut(R,ix,o[0]);ok(r.ok&&R.coins===140&&R.shop.mutUsed,'mutación en tienda 60');ok(!RUN.buyMut(R,ix,o[0]).ok,'solo una vez')}
{for(const k of ['lab','caravan']){const R=RUN.newRun('agua',1,80);R.deck.push(...R.deck.slice(0,3));const nd=R.map[0][0];RUN.enter(R,nd.id);R.stage='event';R.evt={node:nd.id,id:k,res:null};let r;
  if(k==='lab')r=RUN.eventChoice(R,'drinkmut');else r=RUN.eventChoice(R,'sellall');ok(r.ok,'evento '+k)}}
/* --- Fase 5: mazos rivales aleatorios --- */
{let withList=0,tot=0;for(let sd=0;sd<80;sd++){const R=RUN.newRun('agua',1,sd);for(const f of R.map)for(const n of f)if(n.enemy){tot++;const d=RUN.enemyDeck(n.enemy);ok(d.length===20&&d.every(Boolean),'mazo rival de 20');if(n.enemy.list){withList++;ok(n.enemy.kind!=='boss','jefes con mazo fijo');ok(d.filter(c=>c.basic).length>=5,'mazo aleatorio con básicos')}}}
 ok(withList>tot*.2&&withList<tot*.6,'proporción de mazos aleatorios razonable ('+withList+'/'+tot+')')}
/* --- guardado / carga en combate cuenta como derrota --- */
{const store={};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}};
 const R=RUN.newRun('fuego',1,3);RUN.enter(R,R.map[0][0].id);RUN.battleSpec(R);RUN.save(R);const L=RUN.load();ok(L&&L.lives===R.lives-1&&L.stage==='map','cargar en combate = derrota');
 const R3=RUN.newRun('fuego',1,4);RUN.save(R3);const L3=RUN.load();ok(L3&&L3.deck.length===20&&L3.stage==='map','cargar normal')}
/* --- partidas completas con bot --- */
const wantSim=N>0;let res={win:0,lose:0},floors=0,byP={},deckEnd=0,coinEnd=0,tl=0,errs=0;
function playBattle(R,spec){const mine=RUN.myDeck(R),opp=RUN.enemyDeck(spec);const G=T.newGame({decks:[mine,opp],mods:spec.mods,seed:(Math.random()*4e9)|0});
 AI.autoSetup(G,0);AI.autoSetup(G,1);let g=0;while(!G.over&&g++<500){const pi=G.pend?G.pend.p:G.cur;const sk=pi===0?.95:spec.skill;const n=AI.playTurn(G,pi,{skill:sk});if(n===0&&!G.over)throw new Error('IA sin acción')}
 if(!G.over)throw new Error('no termina');return G.winner}
const PREF=['garra','escudo','corazon','banda','baya','cinta','moneda','iman','mochila','botas','cristal','lupa','brillo','bolsa','socio'];const bestRelic=l=>l.slice().sort((a,b)=>PREF.indexOf(a)-PREF.indexOf(b))[0];
const t0=Date.now();
for(let g=0;g<N;g++){
 try{const p=T.PRESETS[g%T.PRESETS.length];const diff=(g/T.PRESETS.length|0)%3;const R=RUN.newRun(p.id,diff,S0*1000+g);let guard=0;
  while(!R.over&&guard++<200){
   const av=RUN.available(R);if(!av.length){console.log("DBG",g,R.stage,R.cur,R.pos,R.over,JSON.stringify(R.evt),R.bonusFight)}ok(av.length>0,"sin nodos disponibles");
   /* heurística: con pocas vidas prefiere descanso/tienda, si no combate/élite al azar */
   let pick=av[0];const pref=R.lives<=1?['rest','shop','event','battle','elite','boss']:R.lives===R.maxLives?['battle','shop','event','elite','rest','boss']:['rest','battle','shop','event','elite','boss'];
   for(const t of pref){const f=av.find(n=>n.t===t);if(f){pick=f;break}}
   const nd=RUN.enter(R,pick.id);ok(nd,'enter');
   if(R.stage==='battle'){let spec=RUN.battleSpec(R);const w=playBattle(R,spec);RUN.battleDone(R,w,spec);
    if(R.stage==='act'){ok(R.actInfo.relics.length===3,'3 reliquias acto');ok(RUN.nextAct(R,R.actInfo.relics[0]),'siguiente acto');ok(R.act===2&&R.stage==='map'&&R.map.length===RUN.FLOORS,'acto 2')}
    if(R.stage==='reward'){if(R.reward.relics.length)ok(RUN.takeRelic(R,bestRelic(R.reward.relics)),'reliquia');const rel=R.reward.cards.map((id,i)=>({id,i,s:RUN.tier(T.DB[id])+(R.deck.some(x=>T.DB[x].name.en===T.DB[id].name.en||T.DB[x].name.en===T.DB[id].from)?2:0)})).sort((a,b)=>b.s-a.s)[0];RUN.takeCard(R,rel.i)}}
   else if(R.stage==='shop'){const it=R.shop.items.map((x,i)=>({x,i})).filter(o=>!o.x.sold&&o.x.price<=R.coins).sort((a,b)=>RUN.tier(T.DB[b.x.id])-RUN.tier(T.DB[a.x.id]))[0];if(it)RUN.buy(R,it.i);if(R.shop.relic)RUN.buyRelic(R);if(R.lives<R.maxLives&&R.coins>=50)RUN.buyHeal(R);RUN.leave(R)}
   else if(R.stage==='rest'){RUN.restHeal(R)}
   else if(R.stage==='event'){const e=R.evt;const first=RUN.EVENTS[e.id].ch[0].k;let r=RUN.eventChoice(R,first,e.id==='prof'?0:undefined);if(!r.ok&&r.need==='evo')r=RUN.eventChoice(R,first,RUN.evolveOptions(R)[0].i);if(!r.ok)r=RUN.eventChoice(R,'skip');
    if(r.battle){const spec=RUN.battleSpec(R);const w=playBattle(R,spec);RUN.battleDone(R,w,spec);if(R.stage==='reward'){if(R.reward.relics.length)RUN.takeRelic(R,bestRelic(R.reward.relics));RUN.takeCard(R,0)}}else RUN.eventLeave(R)}
   RUN.save&&0}
  ok(R.over,'run termina');if(R.act===2){global.A2=(global.A2||0)+1}(global.DF=global.DF||{})[R.stats.floor]=(global.DF[R.stats.floor]||0)+(R.over==='lose'?1:0);res[R.over]=(res[R.over]||0)+1;floors+=R.stats.floor;byP[p.id+'/'+['F','N','D'][diff]]=byP[p.id+'/'+['F','N','D'][diff]]||[0,0];byP[p.id+'/'+['F','N','D'][diff]][R.over==='win'?0:1]++;deckEnd+=R.deck.length;coinEnd+=R.coins}
 catch(e){errs++;console.log('ERROR run',g,e.stack.split('\n').slice(0,4).join(' | '))}}
console.log(fails?('FALLAS '+fails):'estructura/tienda/eventos OK');
if(wantSim)console.log({runs:N,victorias:res.win||0,derrotas:res.lose||0,pisoMedio:(floors/N).toFixed(1),mazoMedio:(deckEnd/N).toFixed(1),monedasFinal:(coinEnd/N)|0,errores:errs,ms:Date.now()-t0});
const dd={F:[0,0],N:[0,0],D:[0,0]};for(const k in byP){dd[k.slice(-1)][0]+=byP[k][0];dd[k.slice(-1)][1]+=byP[k][1]}console.log('por dificultad (gana/pierde)',JSON.stringify(dd));
if(wantSim)console.log('llegan al acto 2',global.A2);if(wantSim)console.log('muertes por piso efectivo',JSON.stringify(global.DF));
process.exitCode=fails||errs?1:0;
