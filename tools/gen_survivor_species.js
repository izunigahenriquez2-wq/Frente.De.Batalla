/* Genera survivor-species.js (nombre, tipos, stats y hoja de caminar PMD) a partir de los datos de Ecos. Uso: node tools/gen_survivor_species.js */
const fs=require('fs');global.window=global;global.KANTO_DEX={};global.RPG_SPECIES={};global.ECOS_TECH={classes:{},compat:{}};
for(const f of ['actors-data.js','actors-v11-data.js','actors-v12-data.js','families-v8-data.js'])eval(fs.readFileSync(f,'utf8'));
const P=window.PMD_DATA,D=ECOS_FAMILIES.dex,out={};
for(const k of Object.keys(D)){const d=D[k],w=P[k]&&P[k].Walk;if(!w||!fs.existsSync('assets/'+w.file))continue;
  const an={};for(const [key,nm] of [['I','Idle'],['A','Attack'],['H','Hurt'],['S','Shoot'],['C','Charge']]){const a=P[k][nm];if(a&&fs.existsSync('assets/'+a.file))an[key]=[a.w,a.h,a.dur.map(x=>+x.toFixed(3))]}
  out[k]=[d.name,d.types,d.hp,d.speed,d.bst,d.evos||[],d.rarity,[w.w,w.h,w.dur.map(x=>+x.toFixed(3))],an]}
/* jefes de Ecos que no están en la Pokédex de familias (IronJaw, Miltank, Lucario, Blaziken, Deoxys, Giratina…) */
const EXTRA={1160:['IronJaw',['water','dark'],150,172,560],241:['Miltank',['normal'],95,170,490],448:['Lucario',['fighting','steel'],70,175,525],257:['Blaziken',['fire','fighting'],80,170,530],386:['Deoxys',['psychic'],50,215,600],487:['Giratina',['ghost','dragon'],150,150,680],1150:['Mega Mewtwo Y',['psychic'],106,220,780]};
for(const k of Object.keys(EXTRA)){if(out[k])continue;const w=P[k]&&P[k].Walk;if(!w||!fs.existsSync('assets/'+w.file))continue;const x=EXTRA[k],an={};
  for(const [key,nm] of [['I','Idle'],['A','Attack'],['H','Hurt'],['S','Shoot'],['C','Charge']]){const a=P[k][nm];if(a&&fs.existsSync('assets/'+a.file))an[key]=[a.w,a.h,a.dur.map(q=>+q.toFixed(3))]}
  out[k]=[x[0],x[1],x[2],x[3],x[4],[],'jefe',[w.w,w.h,w.dur.map(q=>+q.toFixed(3))],an]}
fs.writeFileSync('survivor-species.js','/* generado por tools/gen_survivor_species.js — [nombre,tipos,hp,vel,bst,evoluciones,rareza,[ancho,alto,duraciones] de la hoja Walk, {I,A,H,S,C: Idle/Attack/Hurt/Shoot/Charge}] */\nwindow.SV_SP='+JSON.stringify(out)+';\n');
console.log(Object.keys(out).length,'especies');
