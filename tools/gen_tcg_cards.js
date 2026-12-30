// Genera tcg-cards.js desde el repo tcgdex/cards-database (carpeta Pokémon TCG Pocket)
const fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];
const sets=(process.argv[4]||'Genetic Apex:A1,Mythical Island:A1a').split(',').map(s=>s.split(':'));
const L=o=>o?{en:o.en,es:o.es||o.en}:null;
const cards=[];
for(const [dir,id] of sets){
 const d=path.join(root,dir);
 for(const f of fs.readdirSync(d).filter(x=>/^\d+\.ts$/.test(x)).sort()){
  let src=fs.readFileSync(path.join(d,f),'utf8').replace(/^import.*$/mg,'').replace(/export default card/,'').replace(/const card: Card =/,'var card=').replace(/set: Set,/,'');
  let c;try{c=new Function(src+';return card')()}catch(e){console.error('ERR',dir,f,e.message);continue}
  const n=+f.slice(0,3);
  const o={id:id+'-'+n,set:id,n,name:L(c.name),cat:c.category,rar:c.rarity,ill:c.illustrator};
  if(c.category==='Pokemon'){o.hp=c.hp;o.types=c.types;o.stage=c.stage;if(c.evolveFrom)o.from=c.evolveFrom.en;if(c.suffix)o.suf=c.suffix;o.retreat=c.retreat||0;
   if(c.weaknesses&&c.weaknesses[0])o.weak=c.weaknesses[0].type;o.dex=c.dexId&&c.dexId[0];
   o.atk=(c.attacks||[]).map(a=>({cost:a.cost||[],name:L(a.name),dmg:a.damage==null?'':String(a.damage),eff:L(a.effect)}));
   if(c.abilities&&c.abilities.length)o.abil=c.abilities.map(a=>({name:L(a.name),eff:L(a.effect),type:a.type}));}
  else{o.trainer=c.trainerType;o.eff=L(c.effect)}
  cards.push(o)}}
fs.writeFileSync(out,'window.TCG_CARDS='+JSON.stringify(cards)+';\n');
console.log(cards.length,'cartas',fs.statSync(out).size,'bytes');
