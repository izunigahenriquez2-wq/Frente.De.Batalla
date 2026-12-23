/* Genera survivor-tiles.js: suelos de tilesets reales de Mundo Misterioso (los mismos de Ecos) por escenario. Uso: node tools/gen_survivor_tiles.js */
global.window=global;const fs=require('fs');
for(const f of ['tile-data.js','biomes-v10-data.js','biomes-v12.js'])eval.call(global,fs.readFileSync(f,'utf8'));
const T=window.ECOS_TILES;
/* escenario → tileset y tinte de ambiente [color, alpha] aplicado al suelo ya construido */
const MAP={meadow:['LushPrairie',['#1c3a14',.28]],cave:['WesternCave1',['#5a4430',.50]],coast:['DesertRegion',['#2a6a80',.18]],tower:['CrystalCave1',['#1a0f3a',.38]],
 forest:['RockAegisCave',['#10301a',.12]],volcano:['SolarCave1',['#5a1408',.52]],glacier:['MtFreeze',['#2a4a70',.16]]};
const out={};for(const k in MAP){const [n,tint]=MAP[k];const t=T[n];if(!t||!fs.existsSync('assets/tiles/'+n+'.png'))throw new Error('falta '+n);out[k]={tile:n,calm:t.calm.slice(0,8),detail:(t.detail||[]).slice(0,10),tint}}
fs.writeFileSync('survivor-tiles.js','/* generado por tools/gen_survivor_tiles.js — tilesets de PMDCollab/Ecos */\nwindow.SV_TILES='+JSON.stringify(out)+';\n');console.log('ok',Object.keys(out).join(','));
