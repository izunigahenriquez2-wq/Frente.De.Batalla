// Simulador/validador del motor TCG: node tools/tcg_sim.js [partidas] [semilla]
const fs=require('fs'),path=require('path');global.window=global;
const d=path.join(__dirname,'..');for(const f of ['tcg-cards.js','tcg-fx-parse.js','tcg-core.js','tcg-ai.js'])require(path.join(d,f));
const T=window.TCG,AI=window.TCGAI;T.prep(window.TCG_CARDS);
const N=+process.argv[2]||200,S0=+process.argv[3]||1;
function count(P){let n=P.deck.length+P.hand.length+P.disc.length;for(const x of P.slots())n+=x.slot.stack.length;if(P.limbo)n+=P.limbo.stack.length;return n}
let errs=0,turns=0,fw=0,draws=0,why={},by={},maxT=0;const t0=Date.now();
for(let g=0;g<N;g++){
 const rng=T.mulberry32(S0*100003+g);const a=T.randomDeck(rng),b=T.randomDeck(rng);
 const G=T.newGame({decks:[a.deck,b.deck],seed:S0*7919+g});
 try{
  AI.autoSetup(G,0);AI.autoSetup(G,1);
  let guard=0;
  while(!G.over&&guard++<400){
   const pi=G.pend?G.pend.p:G.cur;const n=AI.playTurn(G,pi,{skill:1});
   for(const q of [0,1]){const c=count(G.p[q]);if(c!==20)throw new Error('conservación '+c+' j'+q+' turno '+G.turn)}
   for(const q of [0,1])for(const x of G.p[q].slots()){if(x.slot.dmg<0||x.slot.en.some(e=>!e))throw new Error('slot inválido')}
   if(n===0&&!G.over)throw new Error('IA sin acción turno '+G.turn+' pend='+JSON.stringify(G.pend))}
  if(!G.over)throw new Error('no termina');
  turns+=G.turn;maxT=Math.max(maxT,G.turn);why[G.why]=(why[G.why]||0)+1;
  if(G.winner<0)draws++;else{if(G.winner===G.first)fw++;for(const [w,l] of [[G.winner===0?a:b,G.winner===0?b:a]]){by[w.p.id]=by[w.p.id]||[0,0];by[l.p.id]=by[l.p.id]||[0,0];by[w.p.id][0]++;by[l.p.id][1]++}}
 }catch(e){errs++;if(errs<=5)console.log('ERROR juego',g,e.stack.split('\n').slice(0,4).join(' | '),'mazos',a.p.id,b.p.id)}}
console.log({partidas:N,errores:errs,turnosMedios:(turns/N).toFixed(1),maxTurnos:maxT,empates:draws,ganaPrimero:(fw/(N-draws)).toFixed(2),motivos:why,ms:Date.now()-t0});
console.log(Object.entries(by).map(([k,v])=>k+': '+(100*v[0]/(v[0]+v[1])|0)+'% ('+(v[0]+v[1])+')').join('\n'));
