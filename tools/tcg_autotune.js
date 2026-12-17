// Búsqueda local para equilibrar los mazos iniciales: node tools/tcg_autotune.js [iteraciones] [partidas/pareja]
const path=require('path'),fs=require('fs');global.window=global;const d=path.join(__dirname,'..');
for(const f of ['tcg-cards.js','tcg-fx-parse.js','tcg-core.js','tcg-ai.js'])require(path.join(d,f));
const T=window.TCG,AI=window.TCGAI;T.prep(window.TCG_CARDS);
const LISTS=JSON.parse(JSON.stringify(require('./tcg_lists.js')));
const IT=+process.argv[1+1]||100,N=+process.argv[3]||120;
const P=T.PRESETS;
const TY={fuego:['R'],agua:['W'],planta:['G'],rayo:['L'],psiquico:['P'],lucha:['F'],oscuro:['P','D'],metal:['M'],normal:['C']};
const LOCK={fuego:['Arcanine ex'],agua:['Blastoise ex'],planta:['Venusaur ex'],rayo:['Pikachu ex'],psiquico:['Gardevoir'],lucha:['Machamp'],oscuro:['Gengar ex'],metal:['Melmetal'],normal:['Wigglytuff ex']};
const GEN=["Professor's Research",'Poké Ball','Potion','Giovanni','Sabrina','X Speed'];
const LEAD={fuego:'Blaine',agua:'Misty',planta:'Erika',rayo:'Lt. Surge',psiquico:'Sabrina',lucha:'Brock',oscuro:'Koga',metal:'Giovanni',normal:'Blue'};
const canon=T.canonCards().filter(c=>T.playable(c)&&!c.fossil);
const byName={};for(const c of canon)byName[c.name.en]=byName[c.name.en]||c;
function poolFor(id){const names=new Set(GEN);names.add(LEAD[id]);for(const c of canon)if(c.cat==='Pokemon'&&TY[id].includes(c.tp)&&c.tier!==9)names.add(c.name.en);return [...names].filter(n=>byName[n])}
const POOL={};for(const p of P)POOL[p.id]=poolFor(p.id);
function valid(id,list){const cnt={};let n=0;for(const [nm,k] of list){cnt[nm]=(cnt[nm]||0)+k;n+=k}
 if(n!==20)return false;
 for(const nm in cnt){const c=byName[nm];if(!c)return false;const mx=c.cat==='Pokemon'||c.trainer==='Supporter'?2:3;if(cnt[nm]>mx)return false;
  if(c.cat==='Pokemon'&&c.from&&!cnt[c.from])return false}
 for(const nm of LOCK[id])if(!cnt[nm])return false;
 let basics=0;for(const nm in cnt){const c=byName[nm];if(c.cat==='Pokemon'&&c.basic)basics+=cnt[nm]}
 if(basics<6)return false;
 /* cada línea evolutiva presente necesita su evolución final o ser Básico: no deja Fase 1 sin base (ya validado) */
 return true}
function expand(list){const a=[];for(const [n,k] of list)for(let i=0;i<k;i++)a.push(n);return a}
function compress(a){const m={};for(const n of a)m[n]=(m[n]||0)+1;return Object.entries(m)}
function evalAll(L,seed){for(const p of P)p.list=L[p.id];const w={},g={};for(const p of P){w[p.id]=0;g[p.id]=0}
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];let wa=0,n=0;
  for(let k=0;k<N;k++){const swap=k%2;const da=T.buildPreset(a),db=T.buildPreset(b);const G=T.newGame({decks:swap?[db,da]:[da,db],seed:seed*9973+i*131+j*17+k});AI.autoSetup(G,0);AI.autoSetup(G,1);let q=0;
   while(!G.over&&q++<400){const pi=G.pend?G.pend.p:G.cur;AI.playTurn(G,pi,{skill:1})}
   if(G.winner<0)continue;n++;if((G.winner===0)!==!!swap)wa++}
  w[a.id]+=wa;g[a.id]+=n;w[b.id]+=n-wa;g[b.id]+=n}
 const r={};let obj=0;for(const p of P){r[p.id]=100*w[p.id]/g[p.id];obj+=(r[p.id]-50)**2}return{r,obj}}
let cur=LISTS,best=evalAll(cur,1);let rs=12345;const rnd=()=>{rs=(rs*1664525+1013904223)>>>0;return rs/4294967296};
console.log('inicio',best.obj.toFixed(0),JSON.stringify(Object.fromEntries(Object.entries(best.r).map(([k,v])=>[k,Math.round(v)]))));
for(let it=0;it<IT;it++){
 /* elige el mazo más alejado de 50 con prob. alta */
 const ids=Object.keys(best.r).sort((a,b)=>Math.abs(best.r[b]-50)-Math.abs(best.r[a]-50));
 const id=rnd()<.6?ids[Math.floor(rnd()*3)]:ids[Math.floor(rnd()*ids.length)];
 const arr=expand(cur[id]);const out=arr.splice(Math.floor(rnd()*arr.length),1)[0];
 const add=POOL[id][Math.floor(rnd()*POOL[id].length)];arr.push(add);
 /* sesgo: si el mazo gana demasiado, preferir quitar cartas fuertes; si pierde, añadir fuertes (no se modela, lo decide la evaluación) */
 const cand=Object.assign({},cur,{[id]:compress(arr)});if(!valid(id,cand[id]))continue;
 const e=evalAll(cand,2+it);
 /* se compara contra el estado actual reevaluado con la misma semilla para reducir ruido */
 const base=evalAll(cur,2+it);
 if(e.obj<base.obj-2){cur=cand;best=e;console.log(it,id,out,'→',add,'obj',e.obj.toFixed(0),JSON.stringify(Object.fromEntries(Object.entries(e.r).map(([k,v])=>[k,Math.round(v)]))))}}
fs.writeFileSync(path.join(__dirname,'tcg_lists.out.json'),JSON.stringify(cur));
console.log('FIN');
