// Partidas IA vs IA con modificadores aleatorios (reliquias/rasgos): no deben colgarse ni romper el conteo de cartas. node tools/tcg_modfuzz.js [N]
const path=require('path');global.window=global;const d=path.join(__dirname,'..');
for(const f of ['tcg-cards.js','tcg-fx-parse.js','tcg-core.js','tcg-ai.js','tcg-run.js'])require(path.join(d,f));
const T=window.TCG;T.prep(window.TCG_CARDS);const AI=window.TCGAI,RUN=window.TCGRUN;
const N=+process.argv[2]||300;let bad=0,done=0,wins=[0,0];
const cnt=P=>{let n=P.deck.length+P.hand.length+P.disc.length;for(const x of P.slots())n+=x.slot.stack.length;if(P.limbo)n+=P.limbo.stack.length;return n};
const rk=Object.keys(RUN.RELICS).filter(k=>RUN.RELICS[k].mod),pk=Object.keys(RUN.PERKS).filter(k=>RUN.PERKS[k].mod);
for(let g=0;g<N;g++){try{
 const a=T.PRESETS[g%T.PRESETS.length],b=T.PRESETS[(g*3+1)%T.PRESETS.length];
 const m0={},m1={};const R={relics:rk.filter(()=>Math.random()<.5)};Object.assign(m0,RUN.mods(R));Object.assign(m1,RUN.perkMods({perks:pk.filter(()=>Math.random()<.4)}));
 const G=T.newGame({decks:[T.buildPreset(a),T.buildPreset(b)],mods:[m0,m1],seed:g*7+1});AI.autoSetup(G,0);AI.autoSetup(G,1);let k=0;
 while(!G.over&&k++<600){const pi=G.pend?G.pend.p:G.cur;if(AI.playTurn(G,pi,{skill:.9})===0&&!G.over)throw new Error('IA sin acción')}
 if(!G.over)throw new Error('no termina');
 for(const P of G.p)if(cnt(P)!==20)throw new Error('conteo '+cnt(P));
 done++;wins[G.winner]=(wins[G.winner]||0)+1}catch(e){bad++;if(bad<5)console.log('FALLA',g,e.message)}}
console.log({partidas:done,fallos:bad,victorias:wins});process.exitCode=bad?1:0;
