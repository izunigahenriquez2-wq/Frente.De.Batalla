/* Genera survivor-bossdata.js a partir de los jefes de Ecos (patrones, nombres de ataque, diálogos, evolución a fase 2). Uso: node tools/gen_survivor_bosses.js */
const fs=require('fs');global.window=global;global.RPG_SPECIES={};global.RPG_BOSS_NAMES={};
eval(fs.readFileSync('bosses-v11-data.js','utf8'));
const B=window.ECOS_BOSSES,out={};
const put=(id,d)=>{out[id]={n:d.name||null,title:d.title||null,fx:d.fxType||null,p1:d.p1,p2:d.p2,nm:d.nm||{},ev:d.evolve||null,boost:d.boost||null,minions:d.minions||null,say:d.say||null,spd:d.spd||null}};
for(const k of Object.keys(B)){const d=B[k];put(d.id||k,d)}
const SU=window.ECOS_SUBS||{};for(const k of Object.keys(SU)){const d=SU[k];put(d.id,d)}
put(1160,window.ECOS_IRONJAW);
fs.writeFileSync('survivor-bossdata.js','/* generado por tools/gen_survivor_bosses.js desde bosses-v11-data.js */\nwindow.SV_BOSS='+JSON.stringify(out)+';\n');console.log(Object.keys(out).join(','));
