/* Pruebas del Survivor sin navegador: simulación con bot, jefes de portal (cada uno), fase 2, sin repetición de portales. Uso: node tools/survivor_test.js */
const fs=require('fs');global.window=global;global.localStorage={getItem(){return null},setItem(){}};
for(const f of ['survivor-data.js','survivor-species.js','survivor-bossdata.js','survivor-bossid.js','survivor-terrain.js','survivor-core.js','survivor-boss.js'])eval.call(global,fs.readFileSync(f,'utf8'));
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
const seenE=new Set();const g2=SVG.newRun({partner:4,stage:'meadow',seed:9,bot:true});SVG.setView(640,360);g2.P.mhp=1e6;g2.P.hp=1e6;for(let i=0;i<30*600;i++){SVG.step(1/30);g2.P.hp=1e6;for(const e of g2.E)if(!e.boss&&!e.summoner&&!e.rb)seenE.add(e.dex)}
console.log('especies de enemigos vistas:',seenE.size);ok([...seenE].every(d=>!evo.has(d)&&d<=151),'enemigo evolucionado en el pool: '+[...seenE].filter(d=>evo.has(d)||d>151).join(','));
/* 5) jefe final + dificultades */
{const g=SVG.newRun({partner:4,stage:'meadow',seed:77,bot:true,ech:3});g.noSave=true;SVG.setView(640,360);g.P.mhp=1e6;g.P.hp=1e6;
 ok(g.ech===3&&Math.abs(g.eK.hp-1.36)<1e-9,'escalón 3 mal');
 ok(!SV.RIFTS.some(r=>r[0]===150),'Mewtwo sigue en portales');
 let t=0,started=false,ph2=false,evo=null,fin=false;const dt=1/30;g.t=SV.WIN_MIN*60-5;
 while(t<600&&!g.over){SVG.step(dt);t+=dt;if(g.P.hp<5e5)g.P.hp=1e6;const b=g.boss;
  if(g.rift&&g.rift.final){started=true;if(b&&!b.bInv&&t>12)K.hitEnemy(b,b.mhp*.005,'normal',{nocrit:1});if(b&&b.phase===2){ph2=true;evo=b.dex}}
  if(nan(g)){ok(false,'NaN final');break}
  if(g.won){fin=true;break}}
 ok(started,'el jefe final no apareció');ok(ph2,'jefe final sin fase 2');ok(evo===1150,'Mewtwo no evolucionó a Mega Y');ok(fin&&g.finalKill,'victoria final no llegó (t='+Math.round(t)+')');
 console.log('jefe final: inicio ok, fase2='+ph2,'→',evo&&SV_SP[evo][0],'t='+Math.round(t));
 SVG.continueRun();for(let i=0;i<300;i++)SVG.step(dt);ok(!g.rift,'no debe repetirse el jefe final');}
{/* morir en la arena final termina la partida (sin expulsión) */
 const g=SVG.newRun({partner:4,stage:'meadow',seed:5,bot:true});g.noSave=true;SVG.setView(640,360);g.t=SV.WIN_MIN*60;SVG.step(.05);ok(g.rift&&g.rift.final,'arena final no abrió');
 g.P.sash=0;g.P.rev=0;g.P.hp=1;g.P.inv=0;SVG.K.hurtPlayer(50,'x');ok(g.over&&!g.win,'morir en el jefe final no termina la partida')}
{/* escalado de enemigos por dificultad */
 const hp=e=>{const g=SVG.newRun({partner:4,stage:'meadow',seed:1,bot:true,ech:e});g.noSave=true;const sp=SV_SP[19];return SVG.K.mkEnemy({dex:19,sp,bst:sp[4],arch:'melee'},0,0,{})};
 const a=hp(1),b=hp(8);ok(b.mhp>a.mhp*2.1&&b.dmg>a.dmg*1.8,'escalado débil '+a.mhp+'/'+b.mhp);console.log('escalón 8 vs 1: vida ×'+(b.mhp/a.mhp).toFixed(2)+' daño ×'+(b.dmg/a.dmg).toFixed(2))}
{/* desbloqueo */
 const sv=SVG.S;SVG.S={...SVG.defSave(),ech:1};const prev=SVG.persist;SVG.persist=()=>{};
 const g=SVG.newRun({partner:4,stage:'meadow',seed:2,ech:1});g.pending=0;g.cards=null;g.mode='run';SVG.step(.001);g.t=SV.WIN_MIN*60;
 SVG.step(.05);g.E.forEach(e=>{});const b=g.boss;SVG.K.hitEnemy(b,b.mhp*5,'normal',{nocrit:1});
 for(let i=0;i<4000&&!g.won;i++){if(g.dlg)SVG.B.dlgNext();SVG.step(1/30);if(g.boss&&g.rift&&!g.boss.bInv)SVG.K.hitEnemy(g.boss,g.boss.mhp*.2,'normal',{nocrit:1});g.P.hp=g.P.mhp}
 ok(g.won&&SVG.S.ech===2,'no desbloqueó la dificultad 2 (ech='+SVG.S.ech+' mode='+g.mode+')');SVG.S=sv;SVG.persist=prev}
console.log(bad?('FALLOS '+bad):'TODO OK');process.exit(bad?1:0);
