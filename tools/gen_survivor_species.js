/* Genera survivor-species.js (nombre, tipos, stats y hoja de caminar PMD) a partir de los datos de Ecos. Uso: node tools/gen_survivor_species.js */
const fs=require('fs');global.window=global;global.KANTO_DEX={};global.RPG_SPECIES={};global.ECOS_TECH={classes:{},compat:{}};
for(const f of ['actors-data.js','actors-v11-data.js','actors-v12-data.js','families-v8-data.js'])eval(fs.readFileSync(f,'utf8'));
const P=window.PMD_DATA,D=ECOS_FAMILIES.dex,out={};
for(const k of Object.keys(D)){const d=D[k],w=P[k]&&P[k].Walk;if(!w||!fs.existsSync('assets/'+w.file))continue;
  out[k]=[d.name,d.types,d.hp,d.speed,d.bst,d.evos||[],d.rarity,[w.w,w.h,w.dur.map(x=>+x.toFixed(3))]]}
fs.writeFileSync('survivor-species.js','/* generado por tools/gen_survivor_species.js — [nombre,tipos,hp,vel,bst,evoluciones,rareza,[ancho,alto,duraciones] de la hoja Walk] */\nwindow.SV_SP='+JSON.stringify(out)+';\n');
console.log(Object.keys(out).length,'especies');
