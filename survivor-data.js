/* Ecos Survivor — datos: tipos, movimientos, objetos, mejoras permanentes, escenarios, clima, jefes y portales.
   Mecánicas inspiradas en PokéSurvivor / Vampire Survivors (movimientos automáticos, 3 cartas por nivel, evolución de movimientos,
   objetos equipados, portales legendarios, jefes con 4 ataques, monedas y mejoras permanentes). Sprites: PMDCollab (ver CREDITOS.txt). */
(function(){
const SV={};window.SV=SV;

/* ---------- tipos ---------- */
SV.TYPES={normal:['Normal',':t_normal:','#c8c8b4'],fire:['Fuego',':t_fire:','#ff8a3d'],water:['Agua',':t_water:','#4aa3ff'],electric:['Eléctrico',':t_electric:','#ffe14a'],
 grass:['Planta',':t_grass:','#5ed16a'],ice:['Hielo',':t_ice:','#a6ecf5'],fighting:['Lucha',':t_fighting:','#d65a4a'],poison:['Veneno',':t_poison:','#b45ad6'],
 ground:['Tierra',':t_ground:','#d8b45a'],flying:['Volador',':t_flying:','#a9b9ff'],psychic:['Psíquico',':t_psychic:','#ff6fb0'],bug:['Bicho',':t_bug:','#a9c93a'],
 rock:['Roca',':t_rock:','#b8a46a'],ghost:['Fantasma',':t_ghost:','#8a6ad6'],dragon:['Dragón',':t_dragon:','#6a6aff'],dark:['Siniestro',':t_dark:','#7a6a60'],
 steel:['Acero',':t_steel:','#b0c0d0'],fairy:['Hada',':t_fairy:','#ffa6e0']};
/* atacante → [superefectivo, poco eficaz, inmune] */
SV.CHART={normal:[[],['rock','steel'],['ghost']],fire:[['grass','ice','bug','steel'],['fire','water','rock','dragon'],[]],
 water:[['fire','ground','rock'],['water','grass','dragon'],[]],electric:[['water','flying'],['electric','grass','dragon'],['ground']],
 grass:[['water','ground','rock'],['fire','grass','poison','flying','bug','dragon','steel'],[]],ice:[['grass','ground','flying','dragon'],['fire','water','ice','steel'],[]],
 fighting:[['normal','ice','rock','dark','steel'],['poison','flying','psychic','bug','fairy'],['ghost']],poison:[['grass','fairy'],['poison','ground','rock','ghost'],['steel']],
 ground:[['fire','electric','poison','rock','steel'],['grass','bug'],['flying']],flying:[['grass','fighting','bug'],['electric','rock','steel'],[]],
 psychic:[['fighting','poison'],['psychic','steel'],['dark']],bug:[['grass','psychic','dark'],['fire','fighting','poison','flying','ghost','steel','fairy'],[]],
 rock:[['fire','ice','flying','bug'],['fighting','ground','steel'],[]],ghost:[['psychic','ghost'],['dark'],['normal']],dragon:[['dragon'],['steel'],['fairy']],
 dark:[['psychic','ghost'],['fighting','dark','fairy'],[]],steel:[['ice','rock','fairy'],['fire','water','electric','steel'],[]],fairy:[['fighting','dragon','dark'],['fire','poison','steel'],[]]};
/* multiplicador de un tipo de ataque contra los tipos del defensor (la inmunidad cuenta como 0,4 para no bloquear la partida) */
SV.eff=function(at,def){const c=SV.CHART[at];if(!c)return 1;let m=1;for(const d of def){if(c[0].includes(d))m*=1.5;else if(c[1].includes(d))m*=.7;else if(c[2].includes(d))m*=.4}return Math.max(.4,Math.min(2.25,m))};

/* ---------- movimientos ----------
   k: shot|chain|slash|burst|beam|boom|zone|rain|orbit|aura|homing|guard
   dmg, cd (s), n (proyectiles/objetivos), r (radio), p (perforación), sp (velocidad), aoe (explosión al impactar), dur
   fx: [proyectil, impacto]   ev: id del movimiento al que evoluciona (requiere nivel 5 + objeto del tipo, o un cofre)   */
const M={};SV.MOVES=M;
function mv(id,n,t,k,o){M[id]=Object.assign({id,n,t,k,dmg:10,cd:1.2,nn:1,r:40,p:0,sp:320,aoe:0,dur:0,fx:['',''],ev:null,d:''},o)}
/* --- base --- */
mv('ember','Ascuas','fire','shot',{dmg:11,cd:1.0,nn:1,r:13,sp:340,aoe:34,fx:['Ember','Blast_Burn'],ev:'fireblast',d:'Dispara bolas de fuego al enemigo más cercano.'});
mv('watergun','Pistola Agua','water','shot',{dmg:13,cd:1.0,nn:2,r:12,sp:360,fx:['Bubbles_Blue','Water_Spout_Splash'],ev:'surf',d:'Dos chorros de burbujas en abanico.'});
mv('razorleaf','Hoja Afilada','grass','shot',{dmg:8,cd:0.95,nn:3,r:12,sp:380,p:1,fx:['Razor_Leaf','Leaf_Storm_Hit'],ev:'petal',d:'Tres hojas que atraviesan un enemigo.'});
mv('thundershock','Impactrueno','electric','chain',{dmg:12,cd:1.3,nn:3,r:170,fx:['','Spark'],ev:'thunder',d:'Descarga que salta entre enemigos cercanos.'});
mv('tackle','Placaje','normal','slash',{dmg:15,cd:0.85,nn:1,r:62,fx:['','Hit_Neutral'],ev:'gigaimpact',d:'Golpe cuerpo a cuerpo en arco frontal.'});
mv('confusion','Confusión','psychic','homing',{dmg:11,cd:1.2,nn:2,r:15,sp:230,fx:['Light_Ball_Purple','Psycho_Cut'],ev:'psychic',d:'Orbes psíquicos que persiguen a los enemigos.'});
mv('shadowball','Bola Sombra','ghost','shot',{dmg:16,cd:1.5,nn:1,r:15,sp:300,aoe:46,fx:['Shadow_Ball','Shadow_Force_Hit'],ev:'shadowclaw',d:'Esfera que explota al impactar.'});
mv('dragonpulse','Pulso Dragón','dragon','shot',{dmg:13,cd:1.3,nn:1,r:16,sp:420,p:2,fx:['Dragon_Pulse_Ball','Hit_Neutral'],ev:'dracometeor',d:'Onda veloz que perfora a varios enemigos.'});
mv('rockthrow','Lanzarrocas','rock','orbit',{dmg:9,cd:0.6,nn:2,r:80,sp:3.2,fx:['Rock_Piece_Rotating',''],ev:'stoneedge',d:'Rocas que giran a tu alrededor.'});
mv('mudshot','Disparo Lodo','ground','shot',{dmg:10,cd:1.15,nn:2,r:13,sp:300,fx:['Mud_Shot_Ball','Mud_Bomb_Hit'],ev:'earthquake',slow:.35,d:'Barro que ralentiza a los enemigos.'});
mv('darkpulse','Pulso Umbrío','dark','beam',{dmg:17,cd:1.9,nn:1,r:26,len:230,dur:.3,fx:['','Dark_Pulse_Front'],ev:'nightpulse',d:'Rayo oscuro en línea hacia el objetivo.'});
mv('irontail','Cola Férrea','steel','slash',{dmg:17,cd:1.0,nn:1,r:68,fx:['','Iron_Head'],ev:'flashcannon',d:'Barrido metálico en arco frontal.'});
mv('hail','Granizo','ice','rain',{dmg:11,cd:1.6,nn:3,r:44,fx:['Hail','Ice_Fang_Hit'],ev:'blizzard',slow:.3,d:'Granizo que cae sobre enemigos aleatorios.'});
mv('bugbuzz','Zumbido','bug','aura',{dmg:7,cd:0.6,nn:1,r:92,fx:['','Bug_Buzz'],ev:'xscissor',d:'Onda sonora continua alrededor de ti.'});
mv('sludge','Residuos','poison','zone',{dmg:6,cd:2.2,nn:1,r:56,dur:3.2,fx:['','Poison_Trap_Spike'],ev:'gunkshot',d:'Charcos tóxicos bajo los enemigos.'});
mv('karatechop','Golpe Kárate','fighting','slash',{dmg:21,cd:0.8,nn:1,r:54,fx:['','Arm_Thrust'],ev:'closecombat',d:'Tajo rápido y fuerte, corto alcance.'});
mv('gust','Viento Cortante','flying','boom',{dmg:11,cd:1.4,nn:1,r:18,sp:300,p:9,fx:['Razor_Wind','Hit_Neutral'],ev:'bravebird',dur:1.1,d:'Ráfaga que va y vuelve atravesando enemigos.'});
mv('fairywind','Viento Feérico','fairy','homing',{dmg:10,cd:1.1,nn:2,r:15,sp:260,fx:['Light_Ball_Pink','Mirror_Shot_Hit'],ev:'triattack',d:'Destellos hada que buscan a su presa.'});
mv('leechseed','Drenadoras','grass','zone',{dmg:5,cd:2.6,nn:1,r:62,dur:3.5,heal:.6,fx:['','Synthesis_Sparkle'],ev:null,d:'Semillas que roban vida y te curan.'});
mv('dig','Excavar','ground','dig',{dmg:26,cd:60,nn:1,r:46,dur:4,fx:['',''],ev:null,d:'Te metes bajo tierra 4 s: invulnerable, más veloz y dañas todo lo que cruzas. Emerges con una explosión que aturde.'});
mv('whirlpool','Torbellino','water','vortex',{dmg:9,cd:9,nn:1,r:80,dur:3.5,fx:['',''],ev:null,d:'Un remolino arrastra a los enemigos hacia su centro y los daña sin parar. Ideal para juntarlos.'});
mv('quickattack','Ataque Rápido','normal','dash',{dmg:24,cd:4,nn:1,r:30,len:150,fx:['',''],ev:null,d:'Te lanzas en línea recta, dañas a quien cruces y eres intocable un instante.'});
mv('substitute','Sustituto','normal','decoy',{dmg:40,cd:16,nn:1,r:110,dur:5,fx:['',''],ev:null,d:'Deja un señuelo que atrae a los enemigos cercanos 5 s y explota al terminar.'});
mv('toxicspikes','Púas Tóxicas','poison','trap',{dmg:20,cd:5,nn:1,r:55,dur:25,fx:['',''],ev:null,d:'Siembras minas que explotan al pisarlas: dañan, envenenan y ralentizan. Controlas el terreno.'});
mv('protect','Protección','normal','guard',{dmg:0,cd:11,nn:1,r:34,dur:1.3,fx:['','Protect'],ev:null,d:'Escudo que te vuelve invulnerable un instante.'});
mv('swift','Rapidez','normal','homing',{dmg:8,cd:0.9,nn:3,r:12,sp:300,fx:['Swift_Star','Hit_Neutral'],ev:'hyperbeam',d:'Estrellas que nunca fallan.'});
/* --- MT / movimientos de MT reales de los juegos (con Hoja Afilada, Cola Férrea, etc., amplían el repertorio) --- */
mv('flamethrower','Lanzallamas','fire','beam',{dmg:19,cd:1.7,nn:1,r:26,len:230,dur:.4,fx:['','Blast_Burn'],d:'MT38. Chorro de fuego en línea hacia el objetivo.'});
mv('icebeam','Rayo Hielo','ice','beam',{dmg:17,cd:1.8,nn:1,r:24,len:250,dur:.35,slow:.4,fx:['','Ice_Fang_Hit'],d:'MT13. Rayo gélido que ralentiza.'});
mv('thunderbolt','Rayo','electric','shot',{dmg:15,cd:1.25,nn:1,r:14,sp:520,p:3,fx:['Spark','Spark'],d:'MT24. Descarga veloz que atraviesa a tres enemigos.'});
mv('energyball','Energibola','grass','shot',{dmg:16,cd:1.4,nn:1,r:15,sp:320,aoe:46,fx:['Razor_Leaf','Leaf_Storm_Hit'],d:'MT53. Esfera de energía natural que explota al impactar.'});
mv('rockslide','Avalancha','rock','rain',{dmg:14,cd:1.7,nn:4,r:44,fx:['','Eruption'],d:'MT80. Rocas que caen sobre varios enemigos.'});
mv('aerialace','Golpe Aéreo','flying','homing',{dmg:10,cd:0.9,nn:2,r:14,sp:360,fx:['Razor_Wind','Brave_Bird_Hit'],d:'MT40. Tajos de viento que nunca fallan.'});
mv('dragonclaw','Garra Dragón','dragon','slash',{dmg:23,cd:0.95,nn:1,r:66,fx:['','Hit_Neutral'],d:'MT02. Zarpazo dracónico en arco frontal.'});
mv('poisonjab','Puya Nociva','poison','slash',{dmg:19,cd:0.85,nn:1,r:58,fx:['','Poison_Trap_Spike'],d:'MT84. Estocada envenenada de corto alcance.'});
mv('psyshock','Psicocarga','psychic','shot',{dmg:15,cd:1.2,nn:2,r:13,sp:360,fx:['Light_Ball_Purple','Psycho_Cut'],d:'MT29. Dos ondas psíquicas rápidas.'});
mv('focusblast','Onda Certera','fighting','shot',{dmg:26,cd:1.9,nn:1,r:16,sp:300,aoe:56,fx:['Light_Ball_Pink','Close_Combat'],d:'MT52. Bola de energía lenta con explosión enorme.'});
mv('earthpower','Tierra Viva','ground','burst',{dmg:21,cd:2.2,nn:1,r:100,knock:30,fx:['','Earthquake_Ranger'],d:'MT26. El suelo estalla a tu alrededor.'});
mv('dazzlinggleam','Brillo Mágico','fairy','burst',{dmg:17,cd:1.8,nn:1,r:105,knock:20,fx:['','Mirror_Shot_Hit'],d:'Destello que daña a todos los cercanos.'});
mv('signalbeam','Rayo Señal','bug','beam',{dmg:16,cd:1.6,nn:1,r:22,len:240,dur:.35,fx:['','Bug_Buzz'],d:'Rayo de luz multicolor en línea.'});
mv('snarl','Alarido','dark','burst',{dmg:15,cd:1.7,nn:1,r:95,knock:25,fx:['','Dark_Pulse_Front'],d:'Grito que sacude a los enemigos cercanos.'});
mv('icywind','Viento Hielo','ice','zone',{dmg:7,cd:2.3,nn:2,r:60,dur:3,slow:.5,fx:['','Sheer_Cold_Front'],d:'Corrientes heladas que ralentizan mucho.'});
/* --- evoluciones --- */
mv('fireblast','Llamarada','fire','shot',{dmg:20,cd:1.0,nn:3,r:18,sp:340,aoe:78,p:1,fx:['Ember','Fire_Blast'],d:'Tres bolas gigantes con explosión enorme.',evo:1});
mv('surf','Surf','water','burst',{dmg:30,cd:2.4,nn:1,r:190,fx:['','Aqua_Ring'],knock:70,d:'Ola que arrasa a tu alrededor y empuja.',evo:1});
mv('petal','Danza Pétalo','grass','aura',{dmg:13,cd:0.45,nn:1,r:125,fx:['','Petal_Dance_Front'],d:'Torbellino de pétalos continuo.',evo:1});
mv('thunder','Trueno','electric','rain',{dmg:34,cd:1.5,nn:5,r:74,stun:.5,fx:['','Discharge_Hit'],d:'Rayos del cielo con aturdimiento.',evo:1});
mv('gigaimpact','Giga Impacto','normal','burst',{dmg:62,cd:3.6,nn:1,r:150,fx:['','Giga_Impact_Front'],knock:50,d:'Embestida devastadora en área.',evo:1});
mv('psychic','Psíquico','psychic','burst',{dmg:28,cd:1.5,nn:1,r:150,fx:['','Psycho_Boost_Back'],knock:35,d:'Pulso mental que sacude a todos cerca.',evo:1});
mv('shadowclaw','Garra Umbría','ghost','homing',{dmg:21,cd:1.0,nn:4,r:20,sp:280,aoe:52,fx:['Shadow_Ball','Shadow_Claw_Hit'],d:'Garras de sombra que explotan al encontrar presa.',evo:1});
mv('dracometeor','Cometa Draco','dragon','rain',{dmg:32,cd:1.4,nn:8,r:66,fx:['','Eruption'],d:'Lluvia de meteoros draconianos.',evo:1});
mv('stoneedge','Roca Afilada','rock','orbit',{dmg:19,cd:0.5,nn:6,r:104,sp:3.6,fx:['Stone_Edge_Rock',''],d:'Seis cuchillas de roca en órbita.',evo:1});
mv('earthquake','Terremoto','ground','burst',{dmg:40,cd:2.8,nn:1,r:235,stun:.6,fx:['','Earthquake_Ranger'],d:'Sacude toda la zona y aturde.',evo:1});
mv('nightpulse','Pulso Noche','dark','beam',{dmg:26,cd:1.5,nn:3,r:30,len:300,dur:.35,fx:['','Dark_Pulse_Front'],d:'Tres rayos oscuros en abanico.',evo:1});
mv('flashcannon','Foco Resplandor','steel','beam',{dmg:42,cd:1.6,nn:1,r:40,len:380,dur:.35,fx:['','Flash_Cannon_Release'],d:'Cañón de luz que atraviesa todo.',evo:1});
mv('blizzard','Ventisca','ice','aura',{dmg:14,cd:0.5,nn:1,r:135,slow:.55,fx:['','Sheer_Cold_Front'],d:'Tormenta helada que ralentiza y daña.',evo:1});
mv('xscissor','Tijera X','bug','slash',{dmg:28,cd:0.7,nn:2,r:78,fx:['','X_Scissor'],d:'Doble corte cruzado de gran alcance.',evo:1});
mv('gunkshot','Lanzamugre','poison','zone',{dmg:12,cd:1.8,nn:3,r:78,dur:3.6,fx:['','Gunk_Shot_Hit'],d:'Tres charcos enormes de veneno.',evo:1});
mv('closecombat','Close Combat','fighting','burst',{dmg:26,cd:0.9,nn:1,r:92,fx:['','Close_Combat'],knock:20,d:'Lluvia de golpes alrededor de ti.',evo:1});
mv('bravebird','Pájaro Osado','flying','boom',{dmg:21,cd:1.1,nn:3,r:24,sp:340,p:12,fx:['Razor_Wind','Brave_Bird_Hit'],dur:1.2,d:'Tres ráfagas que atraviesan todo.',evo:1});
mv('triattack','Triataque','fairy','homing',{dmg:19,cd:0.8,nn:4,r:18,sp:300,aoe:56,fx:['Light_Ball_Pink','Tri_Attack_Hit'],d:'Cuatro orbes con explosión triple.',evo:1});
mv('hyperbeam','Hiperrayo','normal','beam',{dmg:55,cd:2.4,nn:1,r:46,len:420,dur:.45,fx:['','Giga_Impact_Front'],d:'Rayo colosal que arrasa en línea.',evo:1});
SV.MOVE_START={fire:'ember',water:'watergun',grass:'razorleaf',electric:'thundershock',normal:'tackle',psychic:'confusion',ghost:'shadowball',dragon:'dragonpulse',
 rock:'rockthrow',ground:'mudshot',dark:'darkpulse',steel:'irontail',ice:'hail',bug:'bugbuzz',poison:'sludge',fighting:'karatechop',flying:'gust',fairy:'fairywind'};
SV.PARTNER_MOVE={133:'swift'};/* movimiento inicial distinto al de su tipo */
/* movimientos evolucionados: «Nombre+» del movimiento base */
for(const k in M){const b=M[k];if(b.ev&&M[b.ev]&&!M[b.ev].plus){M[b.ev].n=b.n+'+';M[b.ev].plus=1}}
SV.MAXLV=5;SV.MOVE_SLOTS=5;
/* estadísticas efectivas de un movimiento al nivel lv (1-5) */
SV.moveStat=function(m,lv){const e=m.evo?SV.MAXLV:lv;const L=Math.max(1,Math.min(SV.MAXLV,lv));
 return{dmg:m.dmg*(1+.25*(L-1)),cd:m.cd*(1-.06*(L-1)),nn:m.nn+(L>=3?1:0)+(L>=5?1:0),r:m.r*(1+.12*Math.floor((L-1)/2)),aoe:m.aoe?m.aoe*(1+.1*(L-1)):0}};
SV.upText=function(m,lv){/* qué mejora el nivel lv (2-5) */
 const cnt=({shot:'proyectil',homing:'proyectil',chain:'salto',slash:'golpe',beam:'rayo',boom:'ráfaga',zone:'charco',rain:'impacto',orbit:'roca',aura:'',burst:'',guard:'',dig:'',vortex:'',dash:'',decoy:'',trap:'mina'})[m.k];
 if(lv===2||lv===4)return '+25% daño'+(lv===4?', −6% enfriamiento':'');
 if(lv===3)return cnt?'+1 '+cnt+', +12% área':'+12% área';
 if(lv===5)return cnt?'+1 '+cnt+', +12% área, MAX':'+12% área, MAX';return''};

/* ---------- objetos equipados ---------- */
const I={};SV.ITEMS=I;
function it(id,n,ico,d,o){I[id]=Object.assign({id,n,ico,d,max:3},o)}
/* de tipo: +dmg a movimientos de ese tipo; necesarios para evolucionar movimientos de ese tipo */
const TI={fire:['Carbón',':h_charcoal:'],water:['Agua Mística',':h_mystic_water:'],grass:['Semilla Milagro',':h_miracle_seed:'],electric:['Imán',':magnet:'],normal:['Pañuelo Seda',':silk_scarf:'],psychic:['Cuchara Torcida',':twisted_spoon:'],
 ghost:['Hechizo',':h_spell_tag:'],dragon:['Colmillo Dragón',':h_dragon_fang:'],rock:['Piedra Dura',':hard_stone:'],ground:['Arena Fina',':h_soft_sand:'],dark:['Gafas Negras',':black_glasses:'],steel:['Revest. Metálico',':metal_powder:'],
 ice:['Antiderretir',':h_never_melt_ice:'],bug:['Polvo Plata',':silver_powder:'],poison:['Flecha Venenosa',':h_poison_barb:'],fighting:['Cinta Negra',':black_belt:'],flying:['Pico Afilado',':h_sharp_beak:'],fairy:['Placa Duende',':h_pixie_plate:']};
for(const t in TI)it('t_'+t,TI[t][0],TI[t][1],'+15% daño de movimientos de tipo '+SV.TYPES[t][0]+' por nivel. Necesario para evolucionarlos. Con un movimiento de este tipo al máximo, tus golpes aplican aura elemental y desatan reacciones.',{type:t});
it('leftovers','Restos',':leftovers:','Recuperas 0,4% de tu vida por segundo por nivel.',{regen:.004});
it('band','Cinta Fuerte',':choice_band:','+10% daño a todos los movimientos por nivel.',{dmg:.10});
it('orb','Vidasfera',':h_life_orb:','+18% daño por nivel, pero −6% de vida máxima.',{dmg:.18,hp:-.06});
it('claw','Garra Rápida',':quick_claw:','−7% de enfriamiento por nivel.',{cd:.07});
it('lens','Periscopio',':scope_lens:','+7% de golpe crítico por nivel.',{crit:.07});
it('wide','Lente Amplia',':h_wide_lens:','+12% de área por nivel.',{area:.12});
it('amulet','Moneda Amuleto',':amulet_coin:','+20% de monedas por nivel.',{coin:.2});
it('egg','Huevo Suerte',':lucky_egg:','+12% de experiencia por nivel.',{xp:.12});
it('sash','Banda Focus',':focus_band:','Sobrevives a un golpe mortal con 1 PS (1 vez por nivel y partida).',{sash:1});
it('bell','Campana Concha',':shell_bell:','Recuperas 1,2% del daño que infliges por nivel.',{ls:.012});
it('feather','Pluma Veloz',':h_swift_feather:','+7% velocidad de movimiento por nivel.',{spd:.07});
it('eviolite','Mineral Evolutivo',':h_eviolite:','+2 defensa por nivel.',{def:2});
it('scarf','Buscaobjetos',':h_item_finder:','+25% de radio de recogida por nivel.',{mag:.25});
/* ---------- combinaciones (como en Dota): dos objetos a nivel 2+ se funden en uno superior y liberan un espacio ---------- */
function cb(id,n,ico,d,need,o){I[id]=Object.assign({id,n,ico,d,max:1,combo:1,need},o)}
cb('choice_scarf','Pañuelo Elección',':h_choice_scarf:','+24% daño, +16% velocidad, −6% enfriamiento.',['band','feather'],{dmg:.24,spd:.16,cd:.06});
cb('razor_claw','Garra Afilada',':h_razor_claw:','+20% crítico, −12% enfriamiento.',['lens','claw'],{crit:.20,cd:.12});
cb('expert_belt','Cinto Experto',':h_expert_belt:','+34% daño y +8% crítico, sin penalizar tu vida.',['band','orb'],{dmg:.34,crit:.08});
cb('assault_vest','Chaleco Asalto',':h_assault_vest:','+6 defensa, +12% vida y aguanta un golpe mortal (1 vez).',['sash','eviolite'],{def:6,hp:.12,sash:1});
cb('zoom_lens','Lente Zoom',':h_zoom_lens:','+12% crítico y +30% de área.',['lens','wide'],{crit:.12,area:.30});
cb('big_nugget','Maxipepita',':h_big_nugget:','+60% monedas y +30% experiencia.',['amulet','egg'],{coin:.6,xp:.3});
cb('soothe_bell','Cascabel Alivio',':soothe_bell:','Regeneras 0,8% de tu vida/s y recuperas 2% del daño.',['leftovers','bell'],{regen:.008,ls:.02});
SV.ITEM_MAX=6;

/* ---------- mejoras permanentes (se compran con monedas en el menú) ---------- */
SV.META=[
 {id:'hp',n:'Vigor',ico:':sitrus_berry:',d:'+8% vida máxima',max:6,base:60,f:l=>({hp:.08*l})},
 {id:'atk',n:'Fuerza',ico:':protein:',d:'+5% daño',max:6,base:80,f:l=>({dmg:.05*l})},
 {id:'spd',n:'Zancada',ico:':carbos:',d:'+3% velocidad',max:5,base:70,f:l=>({spd:.03*l})},
 {id:'cd',n:'Reflejos',ico:':quick_claw:',d:'−3% enfriamiento',max:5,base:100,f:l=>({cd:.03*l})},
 {id:'mag',n:'Imanes',ico:':magnet:',d:'+12% radio de recogida',max:5,base:50,f:l=>({mag:.12*l})},
 {id:'xp',n:'Sabiduría',ico:':tm_case:',d:'+5% experiencia',max:6,base:90,f:l=>({xp:.05*l})},
 {id:'coin',n:'Avaricia',ico:':n_coin_p:',d:'+6% monedas',max:6,base:70,f:l=>({coin:.06*l})},
 {id:'def',n:'Armadura',ico:':metal_powder:',d:'+1 defensa',max:5,base:110,f:l=>({def:l})},
 {id:'reg',n:'Regeneración',ico:':potion:',d:'+0,15 PS/s',max:5,base:90,f:l=>({regen:.15*l})},
 {id:'rr',n:'Relanzar',ico:':escape_rope:',d:'+1 relanzamiento de cartas',max:3,base:160,f:l=>({rr:l})},
 {id:'rev',n:'Revivir',ico:':revive:',d:'+1 vida extra por partida',max:2,base:500,f:l=>({rev:l})},
 {id:'luck',n:'Suerte',ico:':h_clover:',d:'+6% cartas raras y drops',max:5,base:120,f:l=>({luck:.06*l})}];
SV.metaCost=(m,l)=>Math.round(m.base*Math.pow(1.55,l));

/* ---------- Pokémon compañero ---------- */
/* id → [precio, rasgo] ; precio 0 = disponible. El tipo del primer movimiento sale del tipo de la especie. */
/* solo Pokémon de primera fase: estas especies evolucionadas no son jugables */
SV.EVOLVED=new Set([2,3,5,6,8,9,11,12,14,15,17,18,20,22,24,26,28,30,31,33,34,36,38,40,42,44,45,47,49,51,53,55,57,59,61,62,64,65,67,68,70,71,73,75,76,78,80,82,85,87,89,91,94,97,99,101,103,105,110,112,117,119,121,130,134,135,136,139,141,148,149]);
SV.PARTNERS={4:[0,'Fogoso: +8% daño de fuego'],7:[0,'Tortuga: +16% vida'],1:[0,'Clorofila: regenera 0,2 PS/s'],25:[0,'Estático: +8% velocidad'],133:[0,'Adaptable: evoluciona según tus movimientos'],
 63:[300,'Mente aguda: −8% enfriamiento'],92:[300,'Flotante: +6% esquiva'],66:[250,'Fuerte: +8% daño'],74:[250,'Robusto: +2 defensa'],147:[600,'Dragón: +10% daño, +8% vida'],
 143:[700,'Glotón: +20% vida, regenera 0,3 PS/s'],123:[500,'Velocista: +12% velocidad'],54:[200,'Confuso: +10% experiencia'],129:[150,'Magikarp... ¡aguanta! +10% vida'],
 150:[2500,'Mewtwo: +15% daño, −10% enfriamiento']};
/* rasgo de un compañero: los que tienen entrada propia la usan; el resto, uno según su tipo principal */
const GT={fire:'Fogoso: +8% daño de fuego',water:'Tortuga: +16% vida',grass:'Clorofila: regenera 0,2 PS/s',electric:'Estático: +8% velocidad',psychic:'Mente aguda: −8% enfriamiento',fighting:'Fuerte: +8% daño',
 rock:'Robusto: +2 defensa',ground:'Robusto: +2 defensa',steel:'Robusto: +2 defensa',dragon:'Dragón: +10% daño, +8% vida',normal:'Resistente: aguanta +10% vida',ghost:'Flotante: +6% esquiva',dark:'Sombra: +12% daño, −8% vida',
 flying:'Velocista: +12% velocidad',bug:'Confuso: +10% experiencia',poison:'Fuerte: +8% daño',ice:'Mente aguda: −8% enfriamiento',fairy:'Resistente: aguanta +10% vida'};
SV.trait=function(d){if(SV.PARTNERS[d])return SV.PARTNERS[d][1];const s=window.SV_SP[d];return s?(GT[s[1][0]]||'Compañero'):'Compañero'};
/* pasivas únicas: cada compañero cambia la forma de jugar (por especie o, si no tiene propia, según su tipo) */
SV.PASS={burn:['Llama Viva','Tus ataques de fuego y veneno queman: 35% de prob. de prender al enemigo (+60% de daño en 3 s).'],
 shell:['Caparazón','Al recibir daño liberas una onda que empuja y aturde a los cercanos (cada 5 s).'],
 extra:['Doble Disparo','Tus proyectiles lanzan uno extra.'],
 chain:['Pararrayos','Tus descargas saltan +2 veces y tus golpes tienen 8% de aturdir.'],
 adapt:['Adaptable','+4% de daño por cada tipo distinto entre tus movimientos (hasta +16%).'],
 fury:['Furia','Hasta +45% de daño cuanta menos vida te quede.'],
 barrier:['Barrera','Cada 18 s un escudo anula el siguiente golpe.'],
 dodge:['Ligereza','+10% de esquiva y +6% de velocidad.'],
 crit:['Ojo Certero','+12% de crítico y los críticos hacen ×2,5.'],
 frost:['Aura Gélida','Los enemigos cercanos van un 25% más lentos.'],
 heal:['Pulso Feérico','Al subir de nivel recuperas un 10% de tu vida.']};
const PT={fire:'burn',poison:'burn',water:'shell',steel:'shell',rock:'shell',ground:'shell',grass:'extra',bug:'extra',electric:'chain',fighting:'fury',dragon:'fury',psychic:'barrier',ghost:'dodge',flying:'dodge',dark:'crit',normal:'adapt',fairy:'heal',ice:'frost'};
const PO={133:'adapt',150:'barrier',94:'crit',143:'shell',149:'fury',129:'dodge',65:'barrier',92:'dodge'};
SV.passive=function(d){const s=window.SV_SP[d];const k=PO[d]||(s?PT[s[1][0]]:'adapt')||'adapt';return Object.assign({id:k},{n:SV.PASS[k][0],d:SV.PASS[k][1]})};
SV.PARTNER_EVO_LV=[12,26];       /* niveles a los que el compañero evoluciona */
SV.PARTNER_BONUS={hp:.12,dmg:.10};/* por evolución */

/* ---------- escenarios y clima ---------- */
SV.STAGES={
 meadow:{n:'Bosque Verde',ico:':pk43:',bg:['#3f7d3a','#4a8c43','#37722f'],deco:'#2e6a2a',types:['normal','grass','bug','poison','flying','fairy'],weather:['clear','rain','sun','fog'],unlock:0,desc:'Praderas abiertas. Bichos, aves y plantas.'}};
SV.WEATHER={clear:['Despejado',':w_clear:',{}],rain:['Lluvia',':w_rain:',{water:1.3,fire:.7,electric:1.1}],sun:['Sol intenso',':w_sun:',{fire:1.3,water:.7,grass:1.1}],
 sand:['Tormenta de arena',':w_sand:',{rock:1.25,ground:1.25,steel:1.2,fire:.9}],hail:['Granizo',':w_hail:',{ice:1.3,fire:.8,grass:.9}],fog:['Niebla',':w_fog:',{ghost:1.2,fairy:1.15,psychic:1.1}]};

/* ---------- enemigos: arquetipos y especies destacadas ---------- */
SV.ARCH_OVERRIDE={52:'thief',53:'thief',92:'summoner',93:'summoner',94:'summoner',113:'healer',242:'healer',35:'healer',36:'healer',39:'healer',40:'healer',173:'healer',174:'healer',
 90:'shield',91:'shield',128:'charger',111:'charger',112:'charger',78:'charger',77:'charger',59:'charger',115:'charger',143:'tank',95:'tank',208:'tank',
 12:'fast',15:'fast',123:'fast',142:'fast',18:'fast',21:'fast',22:'fast',41:'fast',42:'fast',169:'fast',129:'chase',130:'charger'};
SV.ARCH_TYPE={flying:'fast',bug:'fast',electric:'fast',rock:'tank',steel:'tank',ground:'tank',psychic:'ranged',water:'ranged',fire:'ranged',dark:'ranged',ghost:'ranged',
 fighting:'chase',poison:'ranged',normal:'chase',grass:'chase',ice:'ranged',fairy:'healer',dragon:'charger'};
/* jefes: [dex, intervalo de aparición]. Cada 3 min. */
SV.BOSSES=[76,143,68,112,115,65,103,106,107,134,135];/* jefes periódicos (cada 3 min); Onix, IronJaw y los legendarios van a los portales */
/* legendarios de los portales: [dex, tipo del arena] */
SV.RIFTS=[[1160,'water'],[95,'rock'],[144,'ice'],[145,'electric'],[146,'fire'],[151,'psychic'],[149,'dragon'],[130,'water'],[94,'ghost'],[448,'fighting'],[257,'fire'],[487,'ghost'],[386,'psychic'],[241,'normal'],[99,'water']];
/* botín único al vencer a un jefe de portal (objeto de Ecos) */
it('ironjaw_hook','Garfio de IronJaw',':n_iron_horn:','+22% daño y recuperas 8% del daño que infliges. Botín único de IronJaw.',{dmg:.22,ls:.08,max:1,boss:1});
it('stone_plate','Coraza Pétrea',':n_pyramid:','+3 defensa y +12% de vida. Botín único de Onix.',{def:3,hp:.12,max:1,boss:1});
SV.BOSS_DROP={1160:'ironjaw_hook',95:'stone_plate'};
/* efectos de ataque de los enemigos por tipo (tiras de assets/fx): proyectil, anillo, impacto, zona, pilar, rayo */
SV.EFX={normal:{shot:'Swift_Star',ring:'Swift_Star',hit:'Hit_Neutral',area:'Giga_Impact_Front',zone:'Giga_Impact_Front',pillar:'Rock_Smash',beam:'Swift_Star'},
 fire:{shot:'Ember',ring:'Fire_Spin_Fireball',hit:'Flare_Blitz_Hit_Front',area:'Eruption',zone:'Lava_Plume_Fire',pillar:'Sacred_Fire_Pillar',beam:'Flamethrower'},
 water:{shot:'Bubbles_Blue',ring:'Bubbles_Blue',hit:'Water_Spout_Splash',area:'Water_Spout_Splash',zone:'Water_Column_Ranger',pillar:'Water_Column_Ranger',beam:'Hydro_Cannon'},
 electric:{shot:'Spark',ring:'Spark',hit:'Discharge_Hit',area:'Discharge_Hit',zone:'Shock_Wave',pillar:'Charge_Beam_Hit',beam:'Shock_Wave'},
 grass:{shot:'Razor_Leaf',ring:'Magical_Leaf',hit:'Leaf_Storm_Hit',area:'Petal_Dance_Front',zone:'Leech_Seed_Sprout',pillar:'Vine_Whip_2',beam:'Energy_Ball'},
 ice:{shot:'Ice_Ball',ring:'Hail',hit:'Ice_Fang_Hit',area:'Sheer_Cold_Front',zone:'Ice_Pieces',pillar:'Ice_Shard_Hit',beam:'Icy_Wind_Particle'},
 fighting:{shot:'Aura_Sphere',ring:'Aura_Sphere',hit:'Close_Combat',area:'Close_Combat',zone:'Focus_Blast_Hit',pillar:'Force_Palm_Hit',beam:'Aura_Sphere'},
 poison:{shot:'Sludge',ring:'Sludge',hit:'Poison_Jab',area:'Gunk_Shot_Hit',zone:'Poison_Trap_Spike',pillar:'Poison_Trap_Spike',beam:'Sludge'},
 ground:{shot:'Mud_Shot_Ball',ring:'Mud_Bomb_Ball',hit:'Mud_Bomb_Hit',area:'Earthquake_Ranger',zone:'Fissure',pillar:'Earth_Power_Eruption',beam:'Mud'},
 flying:{shot:'Razor_Wind',ring:'Gust',hit:'Brave_Bird_Hit',area:'Wing_Attack',zone:'Gust',pillar:'Sky_Uppercut',beam:'Razor_Wind'},
 psychic:{shot:'Light_Ball_Purple',ring:'Confuse_Ray',hit:'Psycho_Cut',area:'Psycho_Boost_Back',zone:'Zen_Headbutt_Hit',pillar:'Psycho_Cut_Cut',beam:'Confuse_Ray'},
 bug:{shot:'Signal_Beam',ring:'Bug_Buzz',hit:'X_Scissor',area:'Bug_Buzz',zone:'X_Scissor',pillar:'Megahorn_Front',beam:'Signal_Beam'},
 rock:{shot:'Stone_Edge_Rock',ring:'Rock_Piece_Rotating',hit:'Rock_Smash',area:'Rock_Wrecker_Hit',zone:'Stealth_Rock_Front',pillar:'Rock_Smash_Front',beam:'Stone_Edge_Rock'},
 ghost:{shot:'Shadow_Ball',ring:'Will_O_Wisp',hit:'Shadow_Claw_Hit',area:'Shadow_Force_Hit',zone:'Curse',pillar:'Shadow_Force_Hit',beam:'Shadow_Ball'},
 dragon:{shot:'Dragon_Pulse_Ball',ring:'Dragon_Pulse_Ball',hit:'Slash',area:'Earth_Power_Eruption',zone:'Dark_Pulse_Front',pillar:'Dragon_Pulse_Ball',beam:'Dragon_Pulse_Ball'},
 dark:{shot:'Shadow_Ball',ring:'Spite',hit:'Night_Slash_Hit',area:'Dark_Pulse_Front',zone:'Torment',pillar:'Sucker_Punch_Hit',beam:'Shadow_Ball'},
 steel:{shot:'Magnet_Bomb',ring:'Metal_Claw',hit:'Iron_Head',area:'Flash_Cannon_Release',zone:'Metal_Burst_Hit',pillar:'Gyro_Ball_Hit',beam:'Flash_Cannon_Release'},
 fairy:{shot:'Light_Ball_Pink',ring:'Sweet_Kiss_Angel',hit:'Mirror_Shot_Hit',area:'Tri_Attack_Hit',zone:'Synthesis_Sparkle',pillar:'Sweet_Kiss_Angel',beam:'Light_Ball_Pink'}};

/* ---------- pickups ---------- */
SV.WIN_MIN=12;/* al llegar aquí aparece el jefe final */
SV.ECH_MAX=8;SV.ech=k=>({hp:1+.18*(k-1),dmg:1+.12*(k-1),rate:1+.08*(k-1),boss:1+.2*(k-1),spd:k>=5?1.05:1,coin:1+.15*(k-1)});
})();
