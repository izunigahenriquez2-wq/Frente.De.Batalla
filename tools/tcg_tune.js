// Banco de pruebas de listas de mazos: node tools/tcg_tune.js [partidas] [semilla]
const path=require('path');global.window=global;const d=path.join(__dirname,'..');
for(const f of ['tcg-cards.js','tcg-fx-parse.js','tcg-core.js','tcg-ai.js'])require(path.join(d,f));
const T=window.TCG,AI=window.TCGAI;T.prep(window.TCG_CARDS);
const LISTS=require('./tcg_lists.js');
for(const p of T.PRESETS)if(LISTS[p.id])p.list=LISTS[p.id];
for(const p of T.PRESETS){const n=T.buildPreset(p).length;if(n!==20)console.log('TAMAÑO',p.id,n)}
const N=+process.argv[2]||100,S0=+process.argv[3]||1;const P=T.PRESETS;const w={},g={},M={};for(const p of P){w[p.id]=0;g[p.id]=0}
for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];let wa=0,n=0;
 for(let k=0;k<N;k++){const swap=k%2;const da=T.buildPreset(a),db=T.buildPreset(b);
  const G=T.newGame({decks:swap?[db,da]:[da,db],seed:S0*9973+i*131+j*17+k});AI.autoSetup(G,0);AI.autoSetup(G,1);let q=0;
  while(!G.over&&q++<400){const pi=G.pend?G.pend.p:G.cur;AI.playTurn(G,pi,{skill:1})}
  if(G.winner<0)continue;n++;if((G.winner===0)!==!!swap)wa++}
 M[a.id+'|'+b.id]=Math.round(100*wa/n);w[a.id]+=wa;g[a.id]+=n;w[b.id]+=n-wa;g[b.id]+=n}
console.log(P.map(p=>p.id+' '+(100*w[p.id]/g[p.id]).toFixed(0)).join(' | '));

if(process.argv[4]){console.log('      '+P.map(p=>p.id.slice(0,4)).join(' '));for(const a of P)console.log(a.id.slice(0,5).padEnd(6)+P.map(b=>a===b?'  - ':String(M[a.id+'|'+b.id]!=null?M[a.id+'|'+b.id]:100-M[b.id+'|'+a.id]).padStart(3)+' ').join(''))}
