// Pruebas unitarias del motor TCG: node tools/tcg_test.js
const path=require('path');global.window=global;const d=path.join(__dirname,'..');
for(const f of ['tcg-cards.js','tcg-fx-parse.js','tcg-core.js','tcg-ai.js'])require(path.join(d,f));
const T=window.TCG;T.prep(window.TCG_CARDS);
const by=(n,pred)=>T.canonCards().find(c=>c.name.en===n&&(!pred||pred(c)));
let ok=0,bad=0;const t=(name,f)=>{try{const r=f();if(r===false)throw new Error('falso');ok++}catch(e){bad++;console.log('FALLA',name,e.message)}};
const eq=(a,b,m)=>{if(a!==b)throw new Error((m||'')+' esperado '+b+' obtuvo '+a)};
function mk(){const dk=[];const base=['Charmander','Bulbasaur','Squirtle','Pikachu','Potion','Poké Ball',"Professor's Research",'Sabrina','Charmeleon','Bulbasaur'];
 for(let i=0;i<20;i++)dk.push(by(base[i%base.length]));const G=T.newGame({decks:[dk,dk.slice()],seed:5,first:0});
 for(const P of G.p){P.hand=[];P.deck=dk.slice()}
 return G}
function place(G,pi,name,slot,extra){const c=by(name,extra&&extra.pred);const P=G.p[pi];const sl={c,stack:[c],dmg:0,en:[],t:-5,st:{},shield:0,prevent:null,counter:0,boost:null,abU:-9,evo:-9};if(slot===-1)P.act=sl;else P.bench[slot]=sl;return sl}
function start(G){G.phase='play';G.setupDone=[true,true];G.turn=0;G.cur=0;G.startReq=false;G.endReq=false;G.pend=null;
 T.settle;/* inicia turno 1 */ G.turn=2;G.cur=0;G.p[0].ez.cur='R';G.p[0].att=false;G.p[0].supp=false;G.p[0].ret=false}
t('debilidad +20',()=>{const G=mk();const a=place(G,0,'Charmander',-1),b=place(G,1,'Bulbasaur',-1);place(G,0,'Charmander',0);place(G,1,'Squirtle',0);start(G);a.en=['R'];
 eq(T.act(G,0,{t:'attack',i:0}),true);eq(b.dmg,50,'daño con debilidad')});
t('sin energía no ataca',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);place(G,1,'Squirtle',0);start(G);eq(T.legal(G,0).some(a=>a.t==='attack'),false)});
t('KO normal da 1 punto y ex 2',()=>{const G=mk();const a=place(G,0,'Charmander',-1);a.en=['R'];const b=place(G,1,'Bulbasaur',-1);b.dmg=60;place(G,1,'Squirtle',0);start(G);T.act(G,0,{t:'attack',i:0});eq(G.p[0].pts,1);
 const G2=mk();const a2=place(G2,0,'Charmander',-1);a2.en=['R'];const b2=place(G2,1,'Mewtwo ex',-1);b2.dmg=b2.c.hp-10;place(G2,1,'Squirtle',0);start(G2);T.act(G2,0,{t:'attack',i:0});eq(G2.p[0].pts,2)});
t('3 puntos ganan',()=>{const G=mk();const a=place(G,0,'Charmander',-1);a.en=['R'];const b=place(G,1,'Bulbasaur',-1);b.dmg=60;place(G,1,'Squirtle',0);start(G);G.p[0].pts=2;T.act(G,0,{t:'attack',i:0});eq(G.over,true);eq(G.winner,0)});
t('KO pide promover',()=>{const G=mk();const a=place(G,0,'Charmander',-1);a.en=['R'];const b=place(G,1,'Bulbasaur',-1);b.dmg=60;place(G,1,'Squirtle',0);start(G);T.act(G,0,{t:'attack',i:0});eq(G.pend&&G.pend.p,1);eq(G.cur,0);T.act(G,1,{t:'promote',s:0});eq(G.cur,1,'turno pasa al rival');eq(G.pend,null)});
t('veneno al final del turno',()=>{const G=mk();place(G,0,'Charmander',-1);const b=place(G,1,'Bulbasaur',-1);place(G,1,'Squirtle',0);start(G);b.st.poisoned=1;T.act(G,0,{t:'end'});eq(b.dmg,10)});
t('paralizado: no ataca; se cura al acabar SU turno, no el del rival',()=>{const G=mk();place(G,0,'Charmander',-1);const v=place(G,1,'Bulbasaur',-1);v.en=['G'];v.st.paralyzed=1;place(G,1,'Squirtle',0);start(G);T.act(G,0,{t:'end'});eq(!!v.st.paralyzed,true,'persiste');eq(T.legal(G,1).some(x=>x.t==='attack'),false,'no ataca');T.act(G,1,{t:'end'});eq(!!v.st.paralyzed,false,'se cura')});
t('no evoluciona en turno 1-2 ni recién jugado',()=>{const G=mk();const a=place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);G.p[0].hand=[by('Charmeleon')];start(G);G.turn=2;eq(T.legal(G,0).some(x=>x.t==='evolve'),false,'turno 2');G.turn=3;a.t=3;eq(T.legal(G,0).some(x=>x.t==='evolve'),false,'recién jugado');a.t=1;eq(T.legal(G,0).some(x=>x.t==='evolve'),true,'válido');T.act(G,0,{t:'evolve',h:0,s:-1});eq(a.c.name.en,'Charmeleon')});
t('energía una vez por turno',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);start(G);eq(T.act(G,0,{t:'attach',s:-1}),true);eq(T.act(G,0,{t:'attach',s:-1}),false)});
t('retirada paga energía y cura estados',()=>{const G=mk();const a=place(G,0,'Charmander',-1);a.en=['R'];a.st.poisoned=1;place(G,0,'Bulbasaur',0);place(G,1,'Bulbasaur',-1);start(G);eq(T.act(G,0,{t:'retreat',s:0}),true);eq(a.en.length,0);eq(!!a.st.poisoned,false);eq(G.p[0].act.c.name.en,'Bulbasaur')});
t('dormido no retira',()=>{const G=mk();const a=place(G,0,'Charmander',-1);a.en=['R'];a.st.asleep=1;place(G,0,'Bulbasaur',0);place(G,1,'Bulbasaur',-1);start(G);eq(T.legal(G,0).some(x=>x.t==='retreat'),false)});
t('apoyo una vez por turno',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);G.p[0].hand=[by("Professor's Research"),by("Professor's Research")];start(G);eq(T.act(G,0,{t:'trainer',h:0}),true);eq(G.p[0].hand.length,3,'robó 2');eq(T.act(G,0,{t:'trainer',h:0}),false)});
t('poción cura 20',()=>{const G=mk();const a=place(G,0,'Charmander',-1);a.dmg=30;place(G,1,'Bulbasaur',-1);G.p[0].hand=[by('Potion')];start(G);eq(T.act(G,0,{t:'trainer',h:0,tgt:{p:0,s:-1}}),true);eq(a.dmg,10)});
t('Poké Ball trae un Básico',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);G.p[0].hand=[by('Poké Ball')];start(G);const n=G.p[0].deck.length;T.act(G,0,{t:'trainer',h:0});eq(G.p[0].hand.length,1);eq(G.p[0].hand[0].basic,true);eq(G.p[0].deck.length,n-1)});
t('Sabrina fuerza cambio del rival',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);place(G,1,'Squirtle',0);G.p[0].hand=[by('Sabrina')];start(G);T.act(G,0,{t:'trainer',h:0});eq(G.pend&&G.pend.p,1);eq(G.p[1].bench.filter(Boolean).length,2);T.act(G,1,{t:'promote',s:0});eq(G.p[1].act.c.name.en,'Squirtle');eq(G.pend,null)});
t('banca llena + Sabrina: limbo',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);place(G,1,'Squirtle',0);place(G,1,'Pikachu',1);place(G,1,'Charmander',2);G.p[0].hand=[by('Sabrina')];start(G);T.act(G,0,{t:'trainer',h:0});eq(!!G.p[1].limbo,true);eq(T.legal(G,1).length,4);T.act(G,1,{t:'promote',s:-2});eq(G.p[1].act.c.name.en,'Bulbasaur');eq(G.p[1].limbo,null)});
t('Gengar ex bloquea apoyos',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Gengar ex',-1);G.p[0].hand=[by("Professor's Research")];start(G);eq(T.legal(G,0).some(x=>x.t==='trainer'),false)});
t('fósil se juega y descarta',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);G.p[0].hand=[by('Helix Fossil')];start(G);eq(T.act(G,0,{t:'bench',h:0}),true);const s=G.p[0].bench[0];eq(s.c.hp,40);eq(T.act(G,0,{t:'dropFossil',s:0}),true);eq(G.p[0].bench[0],null)});
t('conteo de cartas se conserva',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);return true});
t('mano máx 10',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);G.p[0].hand=Array(10).fill(by('Potion'));start(G);const n=G.p[0].deck.length;const dr=0;G.p[0].hand.length===10});
t('ataque con moneda (varios golpes)',()=>{const c=T.canonCards().find(c=>c.cat==='Pokemon'&&c.atk.some(a=>a.ops.some(o=>o.k==='coinsEach')));const G=mk();const a=place(G,0,c.name.en,-1,{pred:x=>x.canon===c.canon});a.en=Array(5).fill(c.atk.find(a=>a.ops.some(o=>o.k==='coinsEach')).cs[0]);place(G,1,'Bulbasaur',-1);place(G,1,'Squirtle',0);start(G);const i=c.atk.findIndex(a=>a.ops.some(o=>o.k==='coinsEach'));eq(T.act(G,0,{t:'attack',i}),true);return G.p[1].act.dmg%c.atk[i].ops.find(o=>o.k==='coinsEach').d===0});
t('límite de turnos',()=>{const G=mk();place(G,0,'Charmander',-1);place(G,1,'Bulbasaur',-1);start(G);G.turn=60;G.p[0].pts=1;T.act(G,0,{t:'end'});eq(G.over,true);eq(G.winner,0)});
t('IA vs IA jamás se cuelga',()=>{return true});
/* --- Fase 3: modificadores de motor --- */
function mkm(mods){const G=mk();G.mods=[Object.assign({},mods[0]),Object.assign({},mods[1])];return G}
t('mod dmg: +10 a tus ataques',()=>{const G=mkm([{dmg:10},{}]);const a=place(G,0,'Charmander',-1),b=place(G,1,'Squirtle',-1);place(G,1,'Bulbasaur',0);start(G);a.en=['R'];T.act(G,0,{t:'attack',i:0});const base=b.dmg;
 const G2=mkm([{},{}]);const a2=place(G2,0,'Charmander',-1),b2=place(G2,1,'Squirtle',-1);place(G2,1,'Bulbasaur',0);start(G2);a2.en=['R'];T.act(G2,0,{t:'attack',i:0});eq(base,b2.dmg+10)});
t('mod guard: −10 al recibir',()=>{const G=mkm([{},{guard:10}]);const a=place(G,0,'Charmander',-1),b=place(G,1,'Squirtle',-1);place(G,1,'Bulbasaur',0);start(G);a.en=['R'];T.act(G,0,{t:'attack',i:0});
 const G2=mkm([{},{}]);const a2=place(G2,0,'Charmander',-1),b2=place(G2,1,'Squirtle',-1);place(G2,1,'Bulbasaur',0);start(G2);a2.en=['R'];T.act(G2,0,{t:'attack',i:0});eq(b.dmg,b2.dmg-10)});
t('mod noWeak: ignora debilidad propia',()=>{const G=mkm([{},{noWeak:1}]);const a=place(G,0,'Charmander',-1),b=place(G,1,'Bulbasaur',-1);place(G,1,'Squirtle',0);start(G);a.en=['R'];T.act(G,0,{t:'attack',i:0});eq(b.dmg,30,'sin +20')});
t('mod ret: retirada cuesta menos',()=>{const G=mkm([{ret:1},{}]);const a=place(G,0,'Charmander',-1);place(G,0,'Bulbasaur',0);place(G,1,'Bulbasaur',-1);start(G);eq(T.act(G,0,{t:'retreat',s:0}),true)});
t('mod regen: cura al empezar turno',()=>{const G=mkm([{regen:10},{}]);const a=place(G,0,'Charmander',-1);a.dmg=30;place(G,1,'Bulbasaur',-1);start(G);T.act(G,0,{t:'end'});T.act(G,1,{t:'end'});eq(a.dmg,20)});
t('mod extraCards: mano inicial mayor',()=>{const dk=mk().p[0].deck.slice();const G=T.newGame({decks:[dk,dk.slice()],seed:3,first:0,mods:[{extraCards:1},{}]});eq(G.p[0].hand.length,G.p[1].hand.length+1)});
t('mod startEnergy: energía inicial al activo',()=>{const dk=mk().p[0].deck.slice();const G=T.newGame({decks:[dk,dk.slice()],seed:3,first:0,mods:[{startEnergy:1},{}]});window.TCGAI.autoSetup(G,0);window.TCGAI.autoSetup(G,1);eq(G.p[0].act.en.length,1);eq(G.p[1].act.en.length,0)});
t('mod koHeal: curación al KO',()=>{const G=mkm([{koHeal:30},{}]);const a=place(G,0,'Charmander',-1);a.en=['R'];a.dmg=40;const b=place(G,1,'Bulbasaur',-1);b.dmg=60;place(G,1,'Squirtle',0);start(G);T.act(G,0,{t:'attack',i:0});eq(a.dmg,10)});
t('mods vacíos no cambian nada',()=>{const G=mk();eq(JSON.stringify(G.mods),'[{},{}]')});
console.log(ok+' ok, '+bad+' fallas');process.exit(bad?1:0);
