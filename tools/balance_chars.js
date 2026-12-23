/* Balance por personaje: cada compañero inicial y una muestra por pasiva, 12 min con bot, 3 escenarios. Uso: node tools/balance_chars.js */
const fs=require('fs');global.window=global;global.localStorage={getItem(){return null},setItem(){}};
for(const f of ['survivor-data.js','survivor-species.js','survivor-bossdata.js','survivor-core.js','survivor-boss.js'])eval.call(global,fs.readFileSync(f,'utf8'));
const ids=(process.argv[2]||'4,7,1,25,133').split(',').map(Number),dt=1/30;
const res=[];
for(const d of ids){let ts=0,lv=0,dm=0,fin=0,n=0;for(const stage of ['meadow','cave','coast']){for(const seed of [1,2,3,4]){const g=SVG.newRun({partner:d,stage,seed:seed*11+d,bot:true});g.noSave=true;SVG.setView(640,360);
 while(!g.over&&!g.won&&g.t<60*13)SVG.step(dt);n++;ts+=g.t;lv+=g.P.lv;dm+=g.stats.dmg/Math.max(1,g.t);if(g.won)fin++}}
 res.push({d,name:SV_SP[d][0],pass:SV.passive(d).id,t:ts/n/60,lv:lv/n,dps:dm/n,fin,n});
 console.log(String(d).padEnd(4),SV_SP[d][0].padEnd(11),SV.passive(d).id.padEnd(8),'vida media',(ts/n/60).toFixed(1)+'min','nv',(lv/n).toFixed(1),'dps',(dm/n).toFixed(0),'jefe final',fin+'/'+n)}
