/* Pruebas de habilidades nuevas y reacciones elementales. Uso: node tools/survivor_rx_test.js */
const fs=require('fs');global.window=global;global.localStorage={getItem(){return null},setItem(){}};
for(const f of ['survivor-data.js','survivor-species.js','survivor-bossdata.js','survivor-core.js','survivor-boss.js'])eval.call(global,fs.readFileSync(f,'utf8'));
let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FALLO',m)}};
const K=SVG.K;
function mk(seed){const g=SVG.newRun({partner:4,stage:'meadow',seed,bot:true});g.noSave=true;g.still=true;SVG.setView(640,360);g.P.mhp=1e7;g.P.hp=1e7;g.P.moves.length=0;return g}
function spawn(g,n,d){for(let i=0;i<n;i++){const e=K.mkEnemy?K.mkEnemy(SV_SP[19]?19:16,g.P.x+d+(i%5)*10,g.P.y+(i/5|0)*10,{}):null;if(e)g.E.push(e)}}
/* cada habilidad nueva dispara sin errores */
for(const id of ['dig','whirlpool','quickattack','substitute','toxicspikes']){
 const g=mk(5);g.P.moves.push({id,lv:3,cd:0,bond:null});
 for(let i=0;i<20;i++){const e=Object.assign({},K.sampleEnemy?K.sampleEnemy():{});}
 let fired=false,t=0;
 /* spawnea enemigos reales vía el director */
 for(let i=0;i<30*40&&!g.over;i++){SVG.step(1/30);t+=1/30;if(g.P.hp<1e6)g.P.hp=1e7;if(g.P.dig||g.decoy||g.traps.length||g.zones.some(z=>z.pull))fired=true;if([g.P.x,g.P.y,g.P.hp].some(v=>!isFinite(v))){ok(false,'NaN '+id);break}}
 const pm=g.P.moves[0];ok(pm.cdMax>0,id+' nunca se lanzó (cdMax)');console.log('habilidad',id,'lanzada=',pm.cdMax>0,'kills=',g.kills);
 if(id==='dig'){ok(SV.MOVES.dig.cd===60,'cd excavar');}
}
/* reacciones */
{const g=mk(9);const P=g.P;P.items.t_fire=2;P.items.t_water=2;P.items.t_electric=1;P.moves.push({id:'fireblast',lv:5,cd:99,bond:null},{id:'surf',lv:5,cd:99,bond:null},{id:'thunder',lv:5,cd:99,bond:null});
 for(let i=0;i<40;i++)SVG.step(1/30);
 ok(g.mast.fire===2&&g.mast.water===2&&g.mast.electric===1,'dominio mal calculado '+JSON.stringify(g.mast));
 const mkE=()=>{const e=g.E.find(x=>!x.dying&&!x.boss&&x.hp>1e3)||null;return e};
 /* enemigo de prueba con mucha vida */
 for(const e of g.E){e.hp=e.mhp=1e6}
 const e=g.E.find(x=>!x.dying&&!x.boss);ok(!!e,'hay enemigo');
 if(e){g.rxB=8;const ev=[];K.hitEnemy(e,100,'fire');ok(e.aura&&e.aura.t==='fire','aura fuego');
  const m0=g.mast;g.mast={};let h1=e.hp;K.hitEnemy(e,100,'water');const base=h1-e.hp;g.mast=m0;e.aura={t:'fire',l:6};g.rxB=8;e.rxT=0;const hp0=e.hp;K.hitEnemy(e,100,'water');ok(!e.aura,'vapor consume aura');ok(hp0-e.hp>base*1.5,'vapor suma daño extra '+(hp0-e.hp)+' vs '+base);
  e.rxT=0;K.hitEnemy(e,100,'water');e.rxT=0;g.rxB=8;K.hitEnemy(e,100,'electric');ok(e.aura===null||e.aura.t!=='water','electrocución consume aura');
  e.rxT=0;e.aura=null;K.hitEnemy(e,100,'ice');ok(!e.aura,'ice sin dominio no deja aura')}
 /* sin dominio no hay reacción */
 g.mast={};e&&K.hitEnemy(e,100,'fire');ok(e&&!e.aura,'sin dominio no hay aura')}
/* diálogos: no se acumulan entre jefes */
{const g=mk(3);g.bq=[{text:'x',enc:0}];g.encId=2;SVG.B.tick(.1);ok(g.bq.length===0,'cola de frases antigua no se limpió')}
console.log(bad?'FALLOS '+bad:'TODO OK');process.exit(bad?1:0)
