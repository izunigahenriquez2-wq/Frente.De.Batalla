// Evalúa mazos rivales aleatorios (RUN.genDeck) contra los mazos base. node tools/tcg_randdeck.js [N]
const path=require('path');global.window=global;const d=path.join(__dirname,'..');
for(const f of ['tcg-cards.js','tcg-fx-parse.js','tcg-core.js','tcg-ai.js','tcg-run.js'])require(path.join(d,f));
const T=window.TCG;T.prep(window.TCG_CARDS);const AI=window.TCGAI,RUN=window.TCGRUN;
const N=+process.argv[2]||200;let w=0,g=0,bad=0,sizes={},errs=0;const byT={};
function play(a,b,seed){const G=T.newGame({decks:[a,b],seed});AI.autoSetup(G,0);AI.autoSetup(G,1);let k=0;while(!G.over&&k++<800){const pi=G.pend?G.pend.p:G.cur;AI.playTurn(G,pi,{skill:.9})}return G.over?G.winner:-1}
for(let i=0;i<N;i++){const R={rs:i*977+3};const gd=RUN.genDeck(R);sizes[gd.ids.length]=(sizes[gd.ids.length]||0)+1;
 const ok=gd.ids.every(id=>T.DB[id]);if(!ok){bad++;continue}
 const deck=gd.ids.map(id=>T.DB[id]);const base=T.PRESETS[i%T.PRESETS.length];
 try{const r1=play(deck,T.buildPreset(base),i);const r0=play(T.buildPreset(base),deck,i+1);const win=(r1===0)+(r0===1);w+=win;g+=2;(byT[gd.t1]=byT[gd.t1]||[0,0]);byT[gd.t1][0]+=win;byT[gd.t1][1]+=2}catch(e){errs++;if(errs<3)console.log('ERR',e.message)}}
console.log({decks:N,tamaños:sizes,inválidos:bad,errores:errs,'win% vs presets':(100*w/g).toFixed(1)});
console.log(Object.entries(byT).map(([k,v])=>k+':'+(100*v[0]/v[1]).toFixed(0)+'%').join(' '));
