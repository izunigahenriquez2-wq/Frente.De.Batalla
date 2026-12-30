/* Pruebas de la máquina gacha: tasas, garantías y economía. Uso: node tools/gacha_test.js */
global.window=global;require('../survivor-species.js');require('../survivor-gacha.js');
let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FALLO',m)}};
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
console.log('pool',SVGA.pool.map(l=>l.length).join('/'),'total',SVGA.total);
const N=300000,rng=mulberry(7);const S={coins:0,owned:{},gacha:{pe:0,pl:0,total:0}};const cnt=[0,0,0,0];let gapE=0,maxE=0,gapL=0,maxL=0,sumL=0,nL=0;
for(let i=0;i<N;i++){S.owned={};const r=SVGA.pull(S,rng);cnt[r.tier]++;gapE++;gapL++;if(r.tier>=2){maxE=Math.max(maxE,gapE);gapE=0}if(r.tier===3){maxL=Math.max(maxL,gapL);sumL+=gapL;nL++;gapL=0}}
console.log('tasas efectivas',cnt.map(c=>(c/N*100).toFixed(2)+'%').join(' '),'| máx. hueco épico+',maxE,'| máx. hueco legendario',maxL,'| media legendario',(sumL/nL).toFixed(1));
ok(maxE<=SVGA.HARD_E,'garantía épica');ok(maxL<=SVGA.HARD_L,'garantía legendaria');
/* diez tiradas: siempre al menos un Raro */
let fail=0;for(let i=0;i<20000;i++){const T={coins:900,owned:{},gacha:{pe:0,pl:0,total:0}};const o=SVGA.buy(T,10,rng);if(!o.some(r=>r.tier>=1))fail++}ok(!fail,'x10 sin raro: '+fail);
/* compra y repetidos */
const U={coins:SVGA.COST,owned:{},gacha:{pe:0,pl:0,total:0}};ok(SVGA.buy(U,10)===null,'sin saldo x10');const o=SVGA.buy(U,1);ok(o&&U.coins===0,'cobro x1');
const V={coins:0,owned:{},gacha:{pe:0,pl:0,total:0}};for(const d of SVGA.pool.flat())V.owned[d]=1;V.coins=SVGA.COST;const q=SVGA.buy(V,1);ok(!q[0].isNew&&q[0].refund>0&&V.coins>0,'repetido devuelve monedas');
/* coleccionar todo: tiradas esperadas */
let tot=0,runs=40;for(let k=0;k<runs;k++){const W={coins:0,owned:{},gacha:{pe:0,pl:0,total:0}};let n=0;while(SVGA.owned(W)<SVGA.total-SVGA.FREE.length+Object.keys(W.owned).filter(d=>SVGA.FREE.includes(+d)).length&&n<20000){SVGA.pull(W,rng);n++}tot+=n}
console.log('tiradas medias para completar la colección:',Math.round(tot/runs),'(≈ '+Math.round(tot/runs*SVGA.COST10/10)+' monedas)');
console.log(bad?'FALLOS '+bad:'TODO OK');process.exit(bad?1:0);
