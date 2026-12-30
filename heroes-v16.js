'use strict';
// V16 · Héroes. 31 Pokémon jugables con rol fijo, kit propio (ATQ, Q, W, E, R), pasiva única y estadísticas por rol.
// Sin clases ni naturalezas. Internamente el rol usa una clase para talentos y equipo, pero no se elige.
window.ECOS_ROLES16={
 T:{name:'Tanque',job:'guardian',icon:'silk_scarf',desc:'Aguanta el daño y abre el combate.'},
 L:{name:'Luchador',job:'striker',icon:'choice_band',desc:'Combate cuerpo a cuerpo con buena vida y daño.'},
 K:{name:'Carry',job:'engineer',icon:'scope_lens',desc:'Daño sostenido a distancia, frágil.'},
 A:{name:'Asesino',job:'assassin',icon:'quick_claw',desc:'Velocidad y daño explosivo sobre un objetivo.'},
 M:{name:'Mago',job:'mage',icon:'twisted_spoon',desc:'Habilidades de gran poder y alcance.'},
 S:{name:'Apoyo',job:'support',icon:'potion',desc:'Cura, protege y potencia al equipo.'},
 C:{name:'Control',job:'chronomancer',icon:'magnet',desc:'Frena, duerme y condiciona al enemigo.'}
};
// Estadísticas base por rol: [vida, velocidad, multiplicador de daño]
window.ECOS_HEROES16=(()=>{
 const R={T:[165,160,.85],L:[130,185,1.1],K:[108,180,1.35],A:[98,205,1.28],M:[92,182,1.2],S:[125,178,.85],C:[112,176,1.0]};
 // id|rol|ajusteVida|ajusteVel|ajusteDaño|tipos|pasiva(id,valor,nombre,descripción)|ATQ|Q|W|E(nombre,plantilla)|R(nombre,plantilla)
 // Habilidad: Nombre~modo~tipo~poder~maná~recarga~descripción
 const rows=`
9|T|0|0|0|water|armor,.12,Caparazón,Recibes un 12 % menos de daño.|Placaje~melee~hit~44|Coraza~shield~water~0~26~13~Escudo de 4 s para ti y tus aliados cercanos.|Surf~field~water~85~32~11~Ola que daña a todos los enemigos a tu alrededor.|Bastión Marino,guard|Hidrocañón,beam
143|T|25|-10|-.05|normal|regen,.02,Digestión,Recuperas un 2 % de tu vida máxima por segundo.|Golpe~melee~hit~44|Descanso~rest~psychic~0~28~20~Duermes 2 s y recuperas el 45 % de tu vida.|Golpe Cuerpo~dash~hit~85~31~10~Embestida que daña y atraviesa.|Pisotón Pesado,quake|Gigaimpacto,rush
464|T|5|-5|0|rock|stunhit,.1,Piel Rocosa,Tus golpes tienen un 10 % de aturdir al enemigo.|Pedrada~melee~rock~46|Terremoto~field~rock~100~38~13~Sacude el suelo y daña a los enemigos cercanos.|Taladro~dash~rock~80~29~10~Excavas hacia delante dañando lo que cruzas.|Pilar Rocoso,quake|Roca Colosal,meteors
197|T|-8|10|0|ghost|slowhit,1.2,Mirada Lunar,Tus golpes ralentizan al enemigo durante 1,2 s.|Mordisco~melee~ghost~46|Mirada Lunar~slow~ghost~0~24~11~Ralentiza a los enemigos cercanos 5 s.|Tajo Umbrío~cleave~ghost~70~27~9~Corte amplio que alcanza a varios enemigos.|Anillo Lunar,orbit|Luna Negra,mirage
98|T|-12|5|10|water|dmg,.12,Pinzas Fuertes,Infliges un 12 % más de daño.|Agarre Tenaza~melee~water~46|Agarre~stun~water~0~26~11~Aturde a los enemigos cercanos 1,8 s.|Martillazo~field~water~90~30~10~Golpe en área alrededor de ti.|Cangrejazo,dashq|Guillotina,rush
6|L|0|0|0|fire|execute,.2,Llama Interior,Infliges un 20 % más de daño a enemigos con menos del 35 % de vida.|Arañazo~melee~hit~44|Lanzallamas~cone~fire~90~32~10~Cono de fuego frente a ti.|Golpe Aéreo~cleave~hit~60~24~9~Tajo amplio que golpea a varios enemigos.|Rueda de Fuego,orbit|Ultra Llamarada,nova
68|L|8|-10|13|hit|lifesteal,.08,Cuatro Brazos,Recuperas el 8 % del daño que infliges.|Golpe~melee~hit~44|Demolición~cleave~hit~75~28~10~Golpe pesado que alcanza a varios enemigos.|Puño Dinámico~stun~hit~0~25~10~Aturde a los enemigos cercanos 1,8 s.|Sumisión,dashq|A Bocajarro,rage
59|L|-5|15|0|fire|spd,.1,Rapidez,Te mueves un 10 % más rápido.|Mordisco~melee~fire~46|Colmillo Ígneo~dash~fire~110~37~11~Embestida de fuego que daña a lo que cruzas.|Llamarada~beam~fire~110~36~11~Rayo de fuego en línea recta.|Rastro Ígneo,trail|Envite Ígneo,rush
212|L|-5|0|0|star|crit,.12,Técnico,+12 % de probabilidad de golpe crítico.|Cortefuria~melee~star~44|Tijera X~cleave~star~70~26~9~Doble tajo en arco.|Chupavidas~leech~leaf~80~29~10~Zona que drena vida y te cura.|Doble Filo,orbit|Danza Espada,blades
448|L|-5|5|0|star|cdr,.08,Aura,Tus habilidades se recargan un 8 % más rápido.|Puño Certero~melee~hit~44|Velocidad Extrema~dash~star~80~28~9~Te lanzas hacia delante golpeando.|Pulso Aural~shot~star~85~28~9~Esfera de aura que daña a distancia.|Aura Esfera,bounce|Aura Máxima,beam
257|L|-5|0|5|fire|lowhp,.3,Mar Llamas,Infliges un 30 % más de daño con menos del 40 % de vida.|Puño Fuego~melee~fire~46|Patada Ígnea~dash~fire~85~28~9~Patada voladora que atraviesa enemigos.|Golpe Fuego~cleave~fire~70~26~9~Combo de puños ardientes en arco.|Patada Salto Alta,dashq|Tormenta de Puños,rage
445|K|0|5|0|rock|crit,.12,Piel de Lija,+12 % de probabilidad de golpe crítico.|Garra Dragón~melee~rock~46|Tajo Dragón~cleave~rock~80~28~9~Corte en arco de energía dragón.|Excavar~dash~rock~95~30~10~Te lanzas bajo tierra y emerges dañando lo que cruzas.|Terremoto,quake|Cometa Draco,meteors
373|K|0|0|5|star|dmg,.1,Furia Dragón,Infliges un 10 % más de daño.|Mordisco~melee~hit~46|Pulso Dragón~beam~star~85~30~10~Rayo de energía dragón en línea recta.|Alas Acero~cleave~star~65~25~9~Golpe de ala en arco.|Ráfaga Dragón,fan|Cometa Draco,meteors
94|A|-3|-8|14|ghost|opening,.25,Sigilo,Infliges un 25 % más de daño a enemigos con la vida llena.|Lengüetazo~melee~ghost~39|Garra Umbría~cleave~ghost~70~27~9~Zarpazo amplio que alcanza a varios enemigos.|Hipnosis~sleep~ghost~0~28~12~Duerme a los enemigos cercanos 3 s.|Bola Sombra,bounce|Pesadilla,hole
461|A|0|8|0|star|crit,.15,Garras Gélidas,+15 % de probabilidad de golpe crítico.|Arañazo~melee~hit~44|Tajo Hielo~cleave~star~75~27~9~Corte helado en arco.|Golpe Furia~dash~hit~95~30~10~Te lanzas atravesando a los enemigos.|Cuchillas de Hielo,boomer|Ventisca Cortante,blades
254|A|0|5|0|leaf|spd,.1,Reflejos,Te mueves un 10 % más rápido.|Hoja Aguda~melee~leaf~46|Hoja Aguda~cleave~leaf~70~26~9~Cortes de hoja en arco.|Corte Furia~dash~leaf~85~28~9~Te lanzas dejando un tajo.|Hojas Giratorias,orbit|Ciclón de Hojas,petals
359|A|2|-5|5|ghost|execute,.3,Presagio,Infliges un 30 % más de daño a enemigos con menos del 35 % de vida.|Mordisco~melee~ghost~46|Tajo Umbrío~cleave~ghost~75~27~9~Corte oscuro en arco.|Cuchilla Nocturna~dash~ghost~90~30~10~Te lanzas dejando un tajo.|Cuchillada Antigua,boomer|Aire Afilado,blades
25|M|0|5|5|spark|cdr,.1,Pararrayos,Tus habilidades se recargan un 10 % más rápido.|Impactrueno~shot~spark~40|Ataque Rápido~haste~hit~0~20~8~Velocidad y esquiva breve.|Electrotela~slow~spark~55~23~9~Ralentiza a los enemigos cercanos 5 s.|Onda Trueno,chain|Trueno,storm
65|M|-8|10|2|psychic|sp,.15,Mente Brillante,Tus habilidades hacen un 15 % más de daño.|Confusión~shot~psychic~46|Psicorrayo~beam~psychic~65~26~9~Rayo psíquico en línea recta.|Teletransporte~blink~psychic~0~22~8~Te desplazas al instante.|Confusión,vortex|Psíquico,hole
282|M|3|-2|0|psychic|ultgain,.3,Sincronía,La definitiva se carga un 30 % más rápido.|Confusión~shot~psychic~44|Brillo Mágico~fan~star~65~26~9~Abanico de destellos.|Psíquico~beam~psychic~90~32~11~Rayo psíquico potente.|Fuerza Lunar,chain|Danza Lunar,sanct
121|M|3|20|0|water|crit,.12,Núcleo,+12 % de probabilidad de golpe crítico.|Pistola Agua~shot~water~40|Hidropulso~beam~water~60~24~9~Rayo de agua en línea recta.|Giro Rápido~field~water~80~28~10~Giras dañando a los enemigos a tu alrededor.|Cañón Estrella,turret|Gran Constelación,meteors
462|M|13|-15|0|spark|armor,.08,Imán,Recibes un 8 % menos de daño.|Onda Voltio~shot~spark~46|Rayo~beam~spark~90~32~10~Rayo eléctrico en línea recta.|Onda Voltio~stun~spark~0~26~11~Aturde a los enemigos cercanos 1,8 s.|Foco Resplandor,turret|Electrocañón,beam
133|S|-5|7|5|hit|cdr,.08,Adaptable,Tus habilidades se recargan un 8 % más rápido.|Placaje~melee~hit~44|Refuerzo~regen~hit~0~24~12~Regeneración de 8 s para ti y tus aliados.|Ataque Rápido~haste~hit~0~20~8~Velocidad y esquiva breve.|Barrera Mimo,guard|Adaptación Final,sanct
242|S|0|0|-10|hit|aura,.02,Cura Natural,Tú y tus aliados cercanos recuperáis un 2 % de vida por segundo.|Golpe~melee~hit~44|Cura Total~heal~hit~0~30~10~Curas un 30 % de la vida a ti y a tus aliados.|Pantalla de Luz~shield~psychic~0~26~12~Escudo de 4 s para el equipo.|Huevo Curativo,pulse|Sanación Total,sanct
241|S|8|8|0|hit|healpower,.25,Leche Fresca,Tus curaciones son un 25 % más potentes.|Golpe~melee~hit~44|Batido Lácteo~heal~hit~0~28~9~Curas un 30 % de la vida a ti y a tus aliados.|Rodar~dash~hit~70~26~9~Ruedas hacia delante golpeando.|Barrera Mimo,guard|Giro Estruendoso,rush
131|S|5|-6|-5|water|armor,.1,Caparazón Marino,Recibes un 10 % menos de daño.|Pistola Agua~shot~water~40|Canto~sleep~water~0~18~10~Duerme a los enemigos cercanos 3 s.|Surf~field~water~80~30~10~Ola alrededor de ti.|Rayo Aurora,boomer|Ventisca,frost
182|S|-3|-4|0|leaf|aura,.012,Clorofila,Tú y tus aliados cercanos recuperáis un 1,2 % de vida por segundo.|Absorber~shot~leaf~40|Drenadoras~leech~leaf~80~28~10~Zona que drena vida y cura a tus aliados.|Somnífero~sleep~leaf~0~22~10~Duerme a los enemigos cercanos 3 s.|Seducción Esporas,vortex|Gigadrenado,sanct
3|C|10|-5|0|leaf|regen,.015,Espesura,Recuperas un 1,5 % de tu vida máxima por segundo.|Látigo Cepa~cleave~leaf~46|Somnífero~sleep~leaf~0~20~10~Duerme a los enemigos cercanos 3 s.|Drenadoras~leech~leaf~80~29~10~Zona que drena vida y cura a tus aliados.|Bomba Semilla,mines|Rayo Solar,beam
477|C|8|-15|0|ghost|slowhit,1.2,Presión,Tus golpes ralentizan al enemigo durante 1,2 s.|Puño Sombra~melee~ghost~46|Hipnosis~sleep~ghost~0~20~10~Duerme a los enemigos cercanos 3 s.|Garra Umbría~cleave~ghost~75~27~9~Zarpazo amplio que alcanza a varios enemigos.|Mina Sombría,mines|Pesadilla,hole
38|C|-6|12|0|fire|cdr,.1,Cola de Zorro,Tus habilidades se recargan un 10 % más rápido.|Ascuas~shot~fire~40|Fuego Fatuo~firezone~fire~60~26~10~Zona de fuego que quema durante 7 s.|Danza Llama~slow~fire~0~22~10~Ralentiza a los enemigos cercanos 5 s.|Fuego Fatuo,orbit|Nova Ígnea,nova
186|C|8|-3|0|water|ultgain,.25,Lluvia,La definitiva se carga un 25 % más rápido.|Pistola Agua~shot~water~40|Danza Lluvia~slow~water~0~24~10~Ralentiza a los enemigos cercanos 5 s.|Hidrobomba~beam~water~105~34~11~Rayo de agua potente.|Remolino,vortex|Surfear,rings`.trim().split('\n');
 const H={},order=[];
 const TYPES={water:['water'],normal:['normal'],rock:['rock'],ghost:['ghost'],fire:['fire'],hit:['fighting'],star:['steel'],leaf:['grass'],psychic:['psychic'],spark:['electric'],poison:['poison']};
 for(const line of rows){
  const [id,role,dh,ds,dd,kind,pas,atk,q,w,e,r]=line.split('|'),base=R[role],[pid,pv,pn,...pd]=pas.split(',');
  const mv=(s,i)=>{const [name,mode,k,power,mana,cool,desc]=s.split('~');return{name,mode,kind:k,power:+power,mana:+(mana||0),cool:+(cool||.42),desc:desc||({melee:'Golpe frontal.',shot:'Proyectil.',cleave:'Golpe amplio.'}[mode]||'Ataque básico.'),source:'species'};};
  const [en,et]=e.split(','),[rn,rt]=r.split(',');
  H[+id]={id:+id,role,hp:base[0]+ +dh,speed:base[1]+ +ds,dm:+(base[2]+ +dd/100).toFixed(3),kind,moves:[mv(atk),mv(q),mv(w)],c:[en,et],u:[rn,rt],pas:{id:pid,v:+pv,n:pn,d:pd.join(',')}};
  order.push(+id);
 }
 return {H,order,R};
})();

window.ECOS_HEROES16_PLUGIN=function(A){
 const {H,order}=window.ECOS_HEROES16,ROLES=window.ECOS_ROLES16,S=RPG_SPECIES,D=window.KANTO_DEX,C=RPG_CLASSES,dist=A.distance;
 const NAMES={9:'Blastoise',143:'Snorlax',464:'Rhyperior',197:'Umbreon',98:'Krabby',6:'Charizard',68:'Machamp',59:'Arcanine',212:'Scizor',448:'Lucario',257:'Blaziken',445:'Garchomp',373:'Salamence',94:'Gengar',461:'Weavile',254:'Sceptile',359:'Absol',25:'Pikachu',65:'Alakazam',282:'Gardevoir',121:'Starmie',462:'Magnezone',133:'Eevee',242:'Blissey',241:'Miltank',131:'Lapras',182:'Bellossom',3:'Venusaur',477:'Dusknoir',38:'Ninetales',186:'Politoed'};
 const TYPE_OF={9:['water'],143:['normal'],464:['ground','rock'],197:['dark'],98:['water'],6:['fire','flying'],68:['fighting'],59:['fire'],212:['bug','steel'],448:['fighting','steel'],257:['fire','fighting'],445:['dragon','ground'],373:['dragon','flying'],94:['ghost','poison'],461:['dark','ice'],254:['grass'],359:['dark'],25:['electric'],65:['psychic'],282:['psychic','fairy'],121:['water','psychic'],462:['electric','steel'],133:['normal'],242:['normal'],241:['normal'],131:['water','ice'],182:['grass'],3:['grass','poison'],477:['ghost'],38:['fire'],186:['water']};
 // ---------- Datos de especie ----------
 for(const id of order){
  const h=H[id];let s=S[id]||D[id];
  if(!s){s={name:NAMES[id],kind:h.kind,types:TYPE_OF[id],bst:500,price:0,rarity:'raro',learnset:[],root:id,playable:true,evolutionLine:id};}
  s.name=NAMES[id];s.kind=h.kind;s.types=TYPE_OF[id];s.hp=h.hp;s.speed=h.speed;s.moves=h.moves.map(m=>({...m}));s.evos=[];delete s.next;s.at=undefined;
  s.buyable=true;s.free=true;s.price=0;s.playable=true;s.root=id;s.role=h.role;
  S[id]=s;D[id]=s;
 }
 for(const k of Object.keys(D)){if(!H[k]){D[k].buyable=false;D[k].free=false;}}
 window.ECOS_ROSTER16=order.slice();
 // Kits de definitiva y habilidad 3 (plantillas de kit-v14)
 const L=A.v14.LINES;for(const id of order){L[id]={a:H[id].c,u:H[id].u};}
 // Roles = clases internas
 for(const [k,r] of Object.entries(ROLES)){const c=C[r.job];if(c){c.name=r.name;c.desc=r.desc;c.icon=r.icon;c.hp=1;c.dmg=1;c.speed=1;}}
 const heroOf=a=>a&&H[a.id];
 // Movimientos de especie
 const oldSM=A.v8.speciesMoves;A.v8.speciesMoves=function(a){const h=heroOf(a);return h?h.moves.map(m=>({...m})):oldSM.call(this,a);};
 // La técnica de clase (ranura 3) desaparece
 if(A.tal12&&A.v14.run){const oldRun=A.v14.run;A.v14.run=function(a,m){if(!heroOf(a)||!A.tal12)return oldRun.call(this,a,m);return A.tal12.hook(a,m,()=>oldRun.call(this,a,m));};}
 const oldTune=A.v14.tune;A.v14.tune=function(a,list){const r=oldTune?oldTune.call(this,a,list):list;if(heroOf(a)){r[3]=null;for(let i=6;i<r.length;i++)r[i]=null;}return r;};
 const oldUse=A.useItem;A.useItem=function(a,key){const it=RPG_ITEMS[key];if(it&&it.technique&&heroOf(a)){A.toast('Cada héroe usa solo sus propias habilidades.');return;}return oldUse.call(this,a,key);};
 // Jugador: rol fijo, sin naturaleza ni evolución
 const oldMake=A.makePlayer;A.makePlayer=function(pid,profile,index){const h=H[profile?.base]||H[25];profile={...profile,base:h.id,job:ROLES[h.role].job,nature:null};const a=oldMake.call(this,pid,profile,index);a.nature=null;a.role=h.role;A.stats(a);a.hp=a.max;return a;};
 // Estadísticas
 const oldStats=A.stats;A.stats=function(a){const ratio=a.max?a.hp/a.max:1;oldStats.call(this,a);const h=heroOf(a);if(!h)return;
  a.damage*=h.dm;const p=h.pas;
  if(p.id==='armor')a.armor=Math.min(.45,(a.armor||0)+p.v);
  else if(p.id==='dmg')a.damage*=1+p.v;
  else if(p.id==='spd')a.speed=Math.min(295,a.speed*(1+p.v));
  else if(p.id==='crit')a.crit=Math.min(.65,(a.crit||0)+p.v);
  else if(p.id==='cdr')a.cdr=Math.min(.45,(a.cdr||0)+p.v);
  else if(p.id==='sp')a.skillPower=(a.skillPower||1)*(1+p.v);
  else if(p.id==='healpower')a.healPower=(a.healPower||1)+p.v;
  a.ultGain=1+(p.id==='ultgain'?p.v:0);
  a.hp=Math.min(a.max,Math.max(1,a.max*ratio));};
 // Pasivas de combate
 const oldHurt=A.hurt;A.hurt=function(e,d,who,p){const h=who&&A.players.includes(who)?heroOf(who):null;if(!h||!e||e.hp<=0)return oldHurt.call(this,e,d,who,p);
  const ps=h.pas;
  if(ps.id==='execute'&&e.hp<e.max*.35)d*=1+ps.v;
  else if(ps.id==='opening'&&e.hp>=e.max*.98)d*=1+ps.v;
  else if(ps.id==='lowhp'&&who.hp<who.max*.4)d*=1+ps.v;
  const r=oldHurt.call(this,e,d,who,p);
  if(ps.id==='lifesteal'&&!who.down)who.hp=Math.min(who.max,who.hp+d*ps.v);
  else if(ps.id==='stunhit'&&Math.random()<ps.v)e.stun=Math.max(e.stun||0,.7);
  else if(ps.id==='slowhit')e.slow=Math.max(e.slow||0,ps.v);
  return r;};
 const oldStep=A.step;A.step=function(dt){const r=oldStep.call(this,dt);if(A.NET.role==='client'||!A.g||A.state!=='play'||A.g.paused)return r;
  for(const a of A.players){const h=heroOf(a);if(!h||a.down||a.disconnected)continue;const p=h.pas;
   if(p.id==='regen')a.hp=Math.min(a.max,a.hp+a.max*p.v*dt);
   else if(p.id==='aura')for(const b of A.players)if(!b.down&&!b.disconnected&&dist(a,b)<300)b.hp=Math.min(b.max,b.hp+b.max*p.v*dt);}
  return r;};
 A.heroes16={H,order,ROLES};
};
