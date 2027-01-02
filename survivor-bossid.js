/* Survivor: identidad de los jefes de portal (título, repertorio, nombres de ataque, voz, refuerzos). Se mezcla con SV_BOSS. */
(function(){
const B=window.SV_BOSS=window.SV_BOSS||{};
const ID={
 95:{n:'Onix',title:'Serpiente de las Cavernas',fx:'rock',spd:150,ev:208,ev3:1208,grow:1.12,agg:1,minion2:1,
  boost:{dmg:1.3,spd:1.25,hp:1},boost3:{dmg:1.25,spd:1.2,hp:1},
  p1:['charge','zones','slam'],p2:['tail','pillars','rain','combo','burrow','charge'],p3:['combo','burrow','rain','tail','pillars','slam','charge'],
  nm:{charge:'Placaje',zones:'Avalancha',slam:'Terremoto',tail:'Cola de Hierro',pillars:'Roca Afilada',rain:'Tumba de Rocas',combo:'Embestida triple',burrow:'Excavar',minions:'Refuerzos'},minions:[74,75],
  say:{intro:[['Angry','¡GRRROOOAR! ¡Nadie cruza mis túneles de roca!'],['Normal','Mi cuerpo es la montaña. Has entrado en mi vientre.']],
   phase2:[['Angry','¡¡GRAAAWRR!!'],['Shouting','¡Mi cuerpo se endurece… se convierte en ACERO!']],
   phase3:[['Pain','Imposible… ¡mi acero se resquebraja!'],['Shouting','¡¡SE ACABÓ!! ¡¡Que la tormenta de arena lo sepulte todo!!']],
   death:[['Pain','Mis rocas… mi acero… se desmoronan…']]}},
 257:{n:'Blaziken',title:'Llama Fulgurante',fx:'fire',spd:150,ev:257,evName:'Mega Blaziken',grow:1.15,aura:1,sea:1,heat:1,boost:{dmg:1.2,spd:1.15,hp:1},
  p1:['leap','fan','charge','combo'],p2:['star','rain','fan','sweep','leap','charge'],
  nm:{leap:'Patada Salto Alta',fan:'Lanzallamas',charge:'Envite Ígneo',star:'Rueda Fuego',rain:'Meteoros de fuego',combo:'Triple patada',sweep:'Barrido ardiente'},
  say:{intro:[['Angry','¡Mis llamas son más veloces que tus ojos!']],phase2:[['Angry','¡Mi llama trasciende! ¡¡MEGAEVOLUCIÓN!!'],['Shouting','¡Arde, arena! ¡Bienvenido al Mar de Llamas!']],death:[['Pain','Se apagó la llama… bien peleado.']]}},
 144:{n:'Articuno',title:'Dama de la Ventisca',fx:'ice',spd:155,p1:['ring','fan','zones'],p2:['spiral','beam','rain','pull'],
  nm:{ring:'Aire Aurora',fan:'Viento Hielo',zones:'Cristales de Hielo',spiral:'Torbellino Polar',beam:'Rayo Hielo',rain:'Granizo',pull:'Ventisca Absoluta'},
  say:{intro:[['Normal','El frío eterno guarda este lugar. Vuelve por donde viniste.']],phase2:[['Angry','¡Que se congele el aire que respiras!']],death:[['Normal','El hielo… también se derrite…']]}},
 145:{n:'Zapdos',title:'Señor de la Tormenta',fx:'spark',spd:185,p1:['charge','fan','zones'],p2:['combo','rain','star','beam'],
  nm:{charge:'Pájaro Trueno',fan:'Chispa',zones:'Campo Eléctrico',combo:'Triple Relámpago',rain:'Tormenta Eléctrica',star:'Rueda Voltio',beam:'Rayo'},
  say:{intro:[['Angry','¡Siente el trueno! ¡Esta tormenta es mía!']],phase2:[['Shouting','¡¡RELÁMPAGOS SIN FIN!!']],death:[['Pain','Mis rayos… se apagan…']]}},
 146:{n:'Moltres',title:'Ave de las Cenizas',fx:'fire',spd:160,p1:['fan','leap','charge'],p2:['rain','beam','star','sweep'],
  nm:{fan:'Lanzallamas',leap:'Pájaro Osado',charge:'Envite Ígneo',rain:'Lluvia de Brasas',beam:'Rayo Solar',star:'Llamarada',sweep:'Ala de Fuego'},
  say:{intro:[['Angry','Mi fuego renace una y otra vez. ¿Y el tuyo?']],phase2:[['Shouting','¡¡ARDERÁN LAS CENIZAS!!']],death:[['Normal','De las brasas… volveré a nacer.']]}},
 151:{n:'Mew',title:'Travieso Místico',fx:'psychic',spd:200,minions:[132],p1:['blink','barrage','ring'],p2:['spiral','star','summon','beam'],
  nm:{blink:'Teletransporte',barrage:'Pulso Psíquico',ring:'Aura Psico',spiral:'Transformación',star:'Metrónomo',summon:'¡Mira, un clon!',beam:'Psicorrayo'},
  say:{intro:[['Happy','¡Hihi! ¿Quieres jugar conmigo? ¡Atrápame si puedes!']],phase2:[['Joyous','¡Ahora sí me pongo seria!']],death:[['Happy','¡Qué divertido! Hasta la próxima.']]}},
 149:{n:'Dragonite',title:'Mensajero Alado',fx:'dragon',spd:175,p1:['fan','charge','leap'],p2:['beam','rain','combo','sweep'],
  nm:{fan:'Pulso Dragón',charge:'Velocidad Extrema',leap:'Aterrizaje Draco',beam:'Hiperrayo',rain:'Cometa Draco',combo:'Cola Dragón',sweep:'Vendaval'},
  say:{intro:[['Normal','Vuelo sobre tormentas. ¿Te atreves a enfrentarme?']],phase2:[['Angry','¡Mis alas desatan el huracán!']],death:[['Normal','Buen combate, entrenador…']]}},
 130:{n:'Gyarados',title:'Furia del Mar',fx:'water',spd:150,p1:['slam','charge','zones'],p2:['rain','beam','pull','tail'],
  nm:{slam:'Cascada',charge:'Mordisco',zones:'Maremoto',rain:'Hidrobomba',beam:'Hiperrayo',pull:'Remolino',tail:'Cola Dragón'},
  say:{intro:[['Angry','¡GRAAAAH! ¡Las aguas rugen cuando me enojo!']],phase2:[['Shouting','¡¡HIDRO BRAMIDO!!']],death:[['Pain','Las olas… me arrastran…']]}},
 94:{n:'Gengar',title:'Sombra Burlona',fx:'ghost',spd:160,ev:1094,boost:{dmg:1.35,spd:1.4,hp:1},minions:[92,93],p1:['hypno','shadowball','vanish','sludge'],p2:['shadowball','vanish','sludge','spiral','pull'],
  nm:{hypno:'Hipnosis',dream:'Come Sueños',shadowball:'Bola Sombra',vanish:'Invisibilidad',sludge:'Bomba Lodo',spiral:'Bola Sombra Giratoria',pull:'Mal de Ojo'},
  say:{intro:[['Joyous','Jejeje… Has subido hasta aquí a oscuras. Qué valiente… o qué tonto.'],['Normal','Soy Gengar. Aquí, hasta tu sombra me pertenece.']],phase2:[['Angry','Ya me aburrí de jugar. ¡Se apagan las luces!'],['Shouting','¡¡MEGAEVOLUCIÓN!!']],death:[['Dizzy','Jejeje… la luz… siempre gana… por hoy…']]}},
 99:{minions:[98]}
};
for(const k in ID)B[k]=Object.assign({},B[k]||{},ID[k]);
})();
