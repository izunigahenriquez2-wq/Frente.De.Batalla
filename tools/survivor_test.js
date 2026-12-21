/* Pruebas del Survivor sin navegador: simulación con bot, jefes de portal (cada uno), fase 2, sin repetición de portales. Uso: node tools/survivor_test.js */
const fs=require('fs');global.window=global;global.localStorage={getItem(){return null},setItem(){}};
for(const f of ['survivor-data.js','survivor-species.js','survivor-bossdata.js','survivor-core.js','survivor-boss.js'])eval.call(global,fs.readFileSync(f,'utf8'));
let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FALLO',m)}};
const nan=g=>[g.P.x,g.P.y,g.P.hp].some(v=>!isFinite(v))||g.E.some(e=>!isFinite(e.x)||!isFinite(e.y)||!isFinite(e.hp));
/* 1) partidas completas */
for(const [p,s] of [[4,'meadow'],[25,'cave'],[7,'coast'],[1,'tower'],[133,'volcano']]){const r=SVG.simulate({partner:p,stage:s,minutes:15,seed:p*7});ok(r.t>60,'sim corta '+p+' '+s);console.log('sim',p,s,'t='+r.t,'alive='+r.alive,'lv='+r.lv,'E='+r.E)}
/* 2) cada jefe de portal */
const seen=[];const K=SVG.K;
for(const [dex,type] of SV.RIFTS){const g=SVG.newRun({partner:4,stage:'meadow',seed:dex,bot:true});g.noSave=true;SVG.setView(640,360);g.P.mhp=1e6;g.P.hp=1e6;
 g.portal={x:g.P.x,y:g.P.y,dex,type,t:0};let t=0,ph2=false,dex2=null;const dt=1/30;
 while(t<400&&!g.over){SVG.step(dt);t+=dt;if(g.P.hp<5e5)g.P.hp=1e6;
  /* el jugador no mata: forzamos daño al jefe para llegar a fase 2 y a la muerte */
  const b=g.boss;if(b&&g.rift&&!b.bInv&&t>8){K.hitEnemy(b,b.mhp*.006,'normal',{nocrit:1})}
  if(b&&b.phase===2){ph2=true;dex2=b.dex}
  if(nan(g)){ok(false,'NaN '+dex);break}
  if(g.rift===null&&t>5)break}
 ok(g.rift===null,'portal '+dex+' no terminó (t='+Math.round(t)+')');console.log('jefe',dex,SV_SP[dex][0],'fase2='+ph2,dex2&&dex2!==dex?'→'+SV_SP[dex2][0]:'','t='+Math.round(t),'items='+Object.keys(g.P.items).filter(i=>SV.ITEMS[i].boss).join(','))}
/* 3) portales sin repetición */
const g=SVG.newRun({partner:4,stage:'meadow',seed:3,bot:true});SVG.setView(640,360);
for(let i=0;i<SV.RIFTS.length;i++){g.portal=null;g.riftT=0;g.t=200+i;/* forzar spawn */ SVG.step(.001);if(!g.portal){g.riftT=0;SVG.step(.001)}if(g.portal){seen.push(g.portal.dex);g.portal=null}g.rift=null}
console.log('portales',seen.join(','));ok(new Set(seen).size===seen.length,'portales repetidos');
/* 4) pool de enemigos solo primera fase */
const evo=new Set();for(const k in SV_SP)for(const x of SV_SP[k][5])evo.add(x);
const seenE=new Set();const g2=SVG.newRun({partner:4,stage:'meadow',seed:9,bot:true});SVG.setView(640,360);g2.P.mhp=1e6;g2.P.hp=1e6;for(let i=0;i<30*600;i++){SVG.step(1/30);g2.P.hp=1e6;for(const e of g2.E)if(!e.boss&&!e.summoner)seenE.add(e.dex)}
console.log('especies de enemigos vistas:',seenE.size);ok([...seenE].every(d=>!evo.has(d)&&d<=151),'enemigo evolucionado en el pool: '+[...seenE].filter(d=>evo.has(d)||d>151).join(','));
console.log(bad?('FALLOS '+bad):'TODO OK');process.exit(bad?1:0);
