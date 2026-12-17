// Matriz de victorias entre mazos iniciales: node tools/tcg_balance.js [partidas por pareja] [semilla]
const path=require('path');global.window=global;const d=path.join(__dirname,'..');
for(const f of ['tcg-cards.js','tcg-fx-parse.js','tcg-core.js','tcg-ai.js'])require(path.join(d,f));
const T=window.TCG,AI=window.TCGAI;T.prep(window.TCG_CARDS);
const N=+process.argv[2]||100,S0=+process.argv[3]||1;const P=T.PRESETS;
const only=process.argv[4]?process.argv[4].split(','):null;
const w={},g={};for(const p of P){w[p.id]=0;g[p.id]=0}
const M={};
for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];let wa=0,n=0;
 for(let k=0;k<N;k++){const swap=k%2;const da=T.buildPreset(a),db=T.buildPreset(b);
  const G=T.newGame({decks:swap?[db,da]:[da,db],seed:S0*9973+i*131+j*17+k});AI.autoSetup(G,0);AI.autoSetup(G,1);let q=0;
  while(!G.over&&q++<400){const pi=G.pend?G.pend.p:G.cur;AI.playTurn(G,pi,{skill:1})}
  if(G.winner<0)continue;n++;const winA=(G.winner===0)!==!!swap;if(winA)wa++}
 M[a.id+'|'+b.id]=wa/n;w[a.id]+=wa;g[a.id]+=n;w[b.id]+=n-wa;g[b.id]+=n}
for(const p of P)console.log(p.id.padEnd(9),(100*w[p.id]/g[p.id]).toFixed(1)+'%');
if(process.argv[5])console.log(JSON.stringify(M));
