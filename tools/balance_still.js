const fs=require('fs');global.window=global;global.localStorage={getItem(){return null},setItem(){}};
for(const f of ['survivor-data.js','survivor-species.js','survivor-bossdata.js','survivor-core.js','survivor-boss.js'])eval.call(global,fs.readFileSync(f,'utf8'));
const dt=1/30;const out=[];
for(const still of [true,false]){let ts=[],lv=[],n=0;for(const p of [4,7,1,25,133]){for(const seed of [1,2,3,4]){const g=SVG.newRun({partner:p,stage:'meadow',seed:seed*7+p,bot:true,still});g.noSave=true;SVG.setView(640,360);
 while(!g.over&&g.t<60*12)SVG.step(dt);ts.push(g.t);lv.push(g.P.lv)}}
 const m=a=>a.reduce((x,y)=>x+y,0)/a.length;console.log(still?'QUIETO':'MOVIL','muerte media(s)',m(ts).toFixed(0),'min',Math.min(...ts).toFixed(0),'max',Math.max(...ts).toFixed(0),'lv',m(lv).toFixed(1),'sobreviven12m',ts.filter(t=>t>=720).length+'/'+ts.length)}
