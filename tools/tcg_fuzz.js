// Ejecuta cada ataque, habilidad y entrenador jugable en una situación estándar y comprueba que no falle.
const path=require('path');global.window=global;const d=path.join(__dirname,'..');
for(const f of ['tcg-cards.js','tcg-fx-parse.js','tcg-core.js','tcg-ai.js'])require(path.join(d,f));
const T=window.TCG;T.prep(window.TCG_CARDS);const AI=window.TCGAI;
const by=n=>T.canonCards().find(c=>c.name.en===n&&T.playable(c));
const cnt=P=>{let n=P.deck.length+P.hand.length+P.disc.length;for(const x of P.slots())n+=x.slot.stack.length;if(P.limbo)n+=P.limbo.stack.length;return n};
function sl(G,c,en){return{c,stack:[c],dmg:0,en:en||[],t:-5,st:{},shield:0,prevent:null,counter:0,boost:null,abU:-9,evo:-9}}
function scene(card,seed){const base=['Bulbasaur','Charmander','Squirtle','Pikachu','Potion','Poké Ball',"Professor's Research",'Sabrina','Weedle','Pidgey'];const dk=[];for(let i=0;i<20;i++)dk.push(by(base[i%10]));
 const G=T.newGame({decks:[dk,dk.slice()],seed,first:0});G.phase='play';G.setupDone=[true,true];G.turn=4;G.cur=0;
 const P=G.p[0],O=G.p[1];for(const X of [P,O]){X.hand=[];}
 /* mover cartas: el conteo debe sumar 20 → rellenar con mazo */
 P.act=sl(G,card,['R','W','G','L','P','F','D','M','N','C','C','C','C','C','C','C'].slice(0,10));P.act.en=[];for(const t of ['R','W','G','L','P','F','D','M','N'])P.act.en.push(t,t,t,t);
 P.bench[0]=sl(G,by('Bulbasaur'),['G']);P.bench[1]=sl(G,by('Charmander'),['R']);
 O.act=sl(G,by('Squirtle'),['W','W']);O.bench[0]=sl(G,by('Pikachu'),['L']);O.bench[1]=sl(G,by('Weedle'));O.bench[2]=sl(G,by('Pidgey'));
 P.ez.cur='R';
 /* ajustar mazos para conservar 20 */
 for(const X of [P,O]){let n=X.slots().reduce((a,x)=>a+x.slot.stack.length,0);X.deck=X.deck.slice(0,20-n-X.hand.length-X.disc.length)}
 P.deck=P.deck.slice();return G}
let fails=0,runs=0;
for(const c of T.canonCards().filter(T.playable)){
 if(c.cat==='Pokemon'){
  for(let i=0;i<c.atk.length;i++){
   const G0=scene(c,1);const L=T.legal(G0,0).filter(a=>a.t==='attack'&&a.i===i);
   if(!L.length){fails++;console.log('ataque no legal',c.id,c.name.en,c.atk[i].name.en,c.atk[i].cost.join('/'));continue}
   for(const a of L){for(let seed=1;seed<=3;seed++){const G=scene(c,seed);try{const b0=[cnt(G.p[0]),cnt(G.p[1])];T.act(G,0,a);if(G.pend){const pi=G.pend.p;T.act(G,pi,AI.promote(G,pi))}runs++;
     for(const q of [0,1])if(cnt(G.p[q])!==b0[q])throw new Error('conteo '+q+' '+b0[q]+'->'+cnt(G.p[q]))}catch(e){fails++;console.log('ERROR',c.id,c.name.en,c.atk[i].name.en,e.message);break}}}}
  for(const n of c.ab||[]){const ab=T.ABIL[n];if(!ab.act)continue;const G=scene(c,2);const L=T.legal(G,0).filter(a=>a.t==='ability'&&a.s===-1&&a.n===n);
   if(!L.length){console.log('habilidad no usable en escena (puede ser válido)',c.id,n);continue}
   for(const a of L){try{const G2=scene(c,3);T.act(G2,0,a);runs++}catch(e){fails++;console.log('ERROR hab',c.id,n,e.message)}}}}
 else if(!c.fossil){
  const G0=scene(by('Pikachu'),1);G0.p[0].hand=[c];G0.p[0].deck.pop();const L=T.legal(G0,0).filter(a=>a.t==='trainer');
  if(!L.length)console.log('entrenador sin jugada en escena',c.id,c.name.en);
  for(const a of L){try{const G=scene(by('Pikachu'),4);G.p[0].hand=[c];G.p[0].deck.pop();T.act(G,0,a);runs++}catch(e){fails++;console.log('ERROR ent',c.id,c.name.en,e.message)}}}}
function cnt0(G,q,tot){return 20}
console.log('ejecuciones',runs,'fallos',fails);if(fails)process.exitCode=1;
/* --- entrenadores situacionales --- */
{let f2=0;const cases=[
 ['Erika',G=>{G.p[0].bench[0].dmg=40}],['Misty',G=>{G.p[0].bench[0]=sl(G,by('Staryu')||by('Squirtle'),[])}],
 ['Koga',G=>{G.p[0].act=sl(G,by('Weezing'),[])}],['Brock',G=>{G.p[0].bench[0]=sl(G,by('Onix'),[])}],
 ['Lt. Surge',G=>{G.p[0].act=sl(G,by('Electabuzz'),[]);G.p[0].bench[0]=sl(G,by('Pikachu'),['L','L'])}],
 ['Pokémon Flute',G=>{G.p[1].bench[2]=null;G.p[1].disc=[by('Bulbasaur')];G.p[1].deck.pop()}],
 ['Budding Expeditioner',G=>{G.p[0].act=sl(G,by('Mew ex'),[])}],['Potion',G=>{G.p[0].act.dmg=30}],['Red Card',G=>{G.p[1].hand=[by('Potion'),by('Potion'),by('Potion')];G.p[1].deck.pop();G.p[1].deck.pop();G.p[1].deck.pop()}]];
 for(const [n,fn] of cases){const c=by(n);const G=scene(by('Pikachu'),7);G.p[0].hand=[c];G.p[0].deck.pop();fn(G);
  const b0=[cnt(G.p[0]),cnt(G.p[1])];const L=T.legal(G,0).filter(a=>a.t==='trainer');if(!L.length){f2++;console.log('SIN JUGADA',n);continue}
  try{T.act(G,0,L[0]);for(const q of [0,1])if(cnt(G.p[q])!==b0[q]&&n!=='Pokémon Flute')throw new Error('conteo')}catch(e){f2++;console.log('ERROR',n,e.message)}}
 console.log('situacionales fallos',f2);if(f2)process.exit(1)}
