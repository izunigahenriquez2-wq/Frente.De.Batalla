/* Ecos Survivor — motor de jefes: patrones de ataque de Ecos de la Mazmorra (embestida, abanico, espiral, rayo, salto, torbellino…),
   fase 2 con evolución (Onix → Steelix), diálogos con caras PMD (IronJaw y compañía) y refuerzos. Sin DOM: se puede simular. */
(function(){
const K=SVG.K,TAU=Math.PI*2,SP=window.SV_SP,B=SVG.B={};
const G=()=>K.G(),D=dex=>(window.SV_BOSS||{})[dex]||null,ph=e=>e.phase||1,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const PN={charge:'Embestida',combo:'Embestida triple',fan:'Abanico',barrage:'Ráfaga',ring:'Onda expansiva',spiral:'Espiral',sweep:'Barrido',beam:'Rayo',zones:'Zonas',rain:'Lluvia',pillars:'Pilares',star:'Estrella',slam:'Pisotón',leap:'Salto',blink:'Teletransporte',summon:'Refuerzos',pull:'Torbellino',tail:'Golpe de cola'};
/* repertorio por tipo cuando el jefe no tiene datos propios en Ecos */
const DEFS={fire:[['fan','leap','charge'],['rain','beam','star','sweep']],water:[['barrage','slam','zones'],['beam','rain','pull','sweep']],electric:[['charge','zones','fan'],['combo','rain','beam','star']],
 ghost:[['zones','fan','blink'],['pull','rain','spiral','summon']],psychic:[['blink','fan','zones'],['beam','star','pull','rain']],rock:[['charge','zones','slam'],['tail','pillars','rain','combo']],
 ground:[['charge','zones','slam'],['tail','pillars','rain','combo']],fighting:[['charge','combo','blink'],['star','sweep','beam','pillars']],dragon:[['fan','charge','leap'],['beam','rain','sweep','ring']],
 ice:[['zones','ring','fan'],['rain','spiral','beam','pull']],grass:[['fan','zones','slam'],['rain','pillars','summon','spiral']],poison:[['zones','ring','fan'],['pull','rain','spiral','summon']],
 steel:[['charge','slam','fan'],['tail','pillars','combo','beam']],normal:[['fan','slam','charge'],['ring','rain','spiral','combo']],flying:[['fan','leap','charge'],['rain','sweep','beam','spiral']],
 bug:[['fan','charge','zones'],['rain','spiral','summon','combo']],dark:[['blink','fan','zones'],['pull','rain','beam','star']],fairy:[['fan','ring','zones'],['spiral','rain','beam','star']]};
/* frases propias para los que no las traen de Ecos (se mezclan con SV_BOSS[dex].say) */
const SAY={
 95:{intro:[['Angry','¡GRRROOOAR! ¡Nadie cruza mis túneles de roca!']],phase2:[['Angry','¡¡GRAAAWRR!!'],['Shouting','¡Mi cuerpo se endurece… se convierte en ACERO!']],death:[['Pain','Mis rocas… mi acero… se desmoronan…']]},
 144:{intro:[['Normal','El frío eterno guarda este lugar. Vuelve por donde viniste.']],phase2:[['Angry','¡Que se congele el aire que respiras!']],death:[['Normal','El hielo… también se derrite…']]},
 145:{intro:[['Angry','¡Siente el trueno! ¡Esta tormenta es mía!']],phase2:[['Shouting','¡¡RELÁMPAGOS SIN FIN!!']],death:[['Pain','Mis rayos… se apagan…']]},
 146:{intro:[['Angry','Mi fuego renace una y otra vez. ¿Y el tuyo?']],phase2:[['Shouting','¡¡ARDERÁN LAS CENIZAS!!']],death:[['Normal','De las brasas… volveré a nacer.']]},
 151:{intro:[['Happy','¡Hihi! ¿Quieres jugar conmigo? ¡Atrápame si puedes!']],phase2:[['Joyous','¡Ahora sí me pongo seria!']],death:[['Happy','¡Qué divertido! Hasta la próxima.']]},
 149:{intro:[['Normal','Vuelo sobre tormentas. ¿Te atreves a enfrentarme?']],phase2:[['Angry','¡Mis alas desatan el huracán!']],death:[['Normal','Buen combate, entrenador…']]},
 130:{intro:[['Angry','¡GRAAAAH! ¡Las aguas rugen cuando me enojo!']],phase2:[['Shouting','¡¡HIDRO BRAMIDO!!']],death:[['Pain','Las olas… me arrastran…']]},
 94:{intro:[['Joyous','Jejeje… ¿Sientes un escalofrío? Soy yo, tu sombra.']],phase2:[['Angry','¡Ahora ven la oscuridad de verdad!']],death:[['Dizzy','Jejeje… nos veremos en tus pesadillas…']]}};
const EMO=['Normal','Pain','Dizzy','Crying','Joyous','Angry','Teary-Eyed','Happy'];
const IRONFACE={Normal:[0,0],Happy:[0,1],Pain:[0,2],Crying:[0,3],Joyous:[1,1],Dizzy:[1,0],Angry:[1,2],Shouting:[0,7],'Teary-Eyed':[0,4]};
B.EMO=EMO;B.IRONFACE=IRONFACE;
function lines(e,key){const d=e.bd,sy=d&&d.say||{};return sy[key]||(SAY[e.bdex0]||{})[key]||(key==='intro'?sy.first:null)||null}

/* ---------- diálogos ---------- */
B.say=function(e,key,block,done){const g=G(),L=(e.plain||e.rb)?null:lines(e,key);if(!L||g.bot){done&&done();return}
 const face=e.bdex0===1160?1160:((key==='phase2'||key==='phase3')&&e.bd&&e.bd.ev&&e.bd.ev!==1094?e.bd.ev:e.bdex0),who=e.bd&&e.bd.n||SP[e.bdex0][0];
 const seq=L.map(x=>({emo:x[0],text:x[1],who,face,menace:e.bdex0===1160}));
 if(block){g.dlg={seq,i:0,c:0,t:0,fin:done||null};return}
 if(key!=='intro'){g.bq=[];g.bub=null}/* las frases de fase 2 / final sustituyen a las pendientes */
 g.bq=g.bq||[];for(const s of seq){s.enc=g.encId;g.bq.push(s)}done&&done()};
B.dlgTick=function(dt){const g=G(),d=g.dlg;if(!d)return;d.t+=dt;d.c=Math.min(d.seq[d.i].text.length,d.c+dt*42);if(g.bot){B.dlgNext();B.dlgNext()}};
B.dlgNext=function(){const g=G(),d=g.dlg;if(!d)return;const L=d.seq[d.i].text.length;if(d.c<L){d.c=L;return}
 d.i++;d.c=0;if(d.i>=d.seq.length){g.dlg=null;if(d.fin)d.fin()}};
B.tick=function(dt){const g=G();if(g.bq&&g.bq.length)g.bq=g.bq.filter(x=>x.enc===g.encId);if(g.bub&&g.bub.enc!==g.encId)g.bub=null;if(g.bq&&g.bq.length&&!g.bub){const s=g.bq.shift();g.bub=Object.assign({t:0,dur:2.2+s.text.length*.05},s)}
 if(g.bub){g.bub.t+=dt;if(g.bub.t>=g.bub.dur)g.bub=null}};

/* ---------- utilidades de ataque ---------- */
const efx=t=>(SV.EFX||{})[t]||(SV.EFX||{}).normal||{};
function haz(e,x,y,r,delay,kind,dm,shake){const g=G(),f=efx(e.bType);g.tele.push({k:'circle',x,y,r,t:0,dur:Math.max(.12,delay),own:e.id,type:e.bType,dmg:e.dmg*(dm||1.2),fx:kind==='zone'?(f.zone||f.area):kind==='line'?(f.pillar||f.area):(f.area||'Explosion')})}
function tline(e,a,len,w,dur){G().tele.push({k:'line',x:e.x,y:e.y,a,len,w,t:0,dur,own:e.id,type:e.bType,dmg:0})}
function shot(e,a,spd,vis,r,dm,life,fx){const g=G();if(g.ep.length>380)return;g.ep.push({x:e.x,y:e.y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,dmg:e.dmg*.7*(dm||1),r:r||8,life:life||5,type:e.bType,id:g.id++,boss:1,vis:vis||'shot',own:e.id,fx:fx||null})}
function later(e,t,fn){e.sched.push({t,fn})}
function aim(e){const P=G().P;e.aim=Math.atan2(P.y-e.y,P.x-e.x);e.tx=P.x;e.ty=P.y}
function minions(e){let n=0;for(const o of G().E)if(o.summoner===e.id&&!o.dying&&o.hp>0)n++;return n}
function beam(e,a,len,w,dur,dm){const g=G();(g.eb=g.eb||[]).push({x:e.x,y:e.y,a,len,w,t:0,dur,dmg:e.dmg*(dm||1.6),type:e.bType,hit:false,own:e.id})}

/* ---------- patrones (portados de Ecos de la Mazmorra; radios y velocidades reescalados) ---------- */
const PT={};
PT.charge={wind:.85,rec:1.25,pose:'C',
 pre(e){tline(e,e.aim,420,e.r*.5,.85)},
 run(e){e.ca=e.aim;e.cv=ph(e)>2?410:ph(e)>1?330:280;e.chHit=false;e.trail=0;return .62},
 tick(e,dt){const g=G(),P=g.P;e.x+=Math.cos(e.ca)*e.cv*dt;e.y+=Math.sin(e.ca)*e.cv*dt;
  const dx=P.x-e.x,dy=P.y-e.y;if(!e.chHit&&dx*dx+dy*dy<(e.r+14)*(e.r+14)){e.chHit=true;K.hurtPlayer(e.dmg*2.2,'charge')}
  if(ph(e)>1){e.trail-=dt;if(e.trail<=0){e.trail=.16;haz(e,e.x,e.y,e.r*.55,.35,'zone',.8)}}
  if(heatOn(e)&&e.pat==='combo'){e.trail2=(e.trail2||0)-dt;if(e.trail2<=0){e.trail2=.2;B.heat(e,e.x,e.y,e.r*.7,6)}}},
 end(e){if(e.chain>0){e.chain--;aim(e);e.bs='windup';e.bt=.42;tline(e,e.aim,420,e.r*.5,.42);return true}}};
PT.combo=Object.assign({},PT.charge,{wind:.7,rec:1.6,run(e){e.chain=ph(e)>2?3:2;return PT.charge.run(e)}});
PT.fan={wind:.8,rec:1.1,pose:'S',run(e){const n=3+ph(e)*2;for(let i=0;i<n;i++)shot(e,e.aim+(i-(n-1)/2)*.17,150,'shot',9);if(ph(e)>1)later(e,.45,()=>{for(let i=0;i<6;i++)shot(e,e.aim+(i-2.5)*.15+.06,165,'shot',9)});return 0}};
PT.barrage={wind:.75,rec:1.3,pose:'S',run(e){const n=ph(e)>1?13:8;for(let i=0;i<n;i++)later(e,i*.09,()=>{const P=G().P,a=Math.atan2(P.y-e.y,P.x-e.x)+rnd(-.1,.1);shot(e,a,185,'shot',8,.9);e.anT=.2;e.anK='S'});return 0}};
PT.ring={wind:.95,rec:1.3,pose:'A',run(e){const n=14+ph(e)*4;for(let i=2;i<n-1;i++)shot(e,e.aim+i*TAU/n,112+ph(e)*10,'ring',8);haz(e,e.x,e.y,e.r*1.5,.5,'slam',1.2);if(ph(e)>1)later(e,.6,()=>{for(let i=0;i<n;i++)shot(e,e.aim+(i+.5)*TAU/n,120,'ring',8)});return 0}};
PT.spiral={wind:.8,rec:1.2,pose:'C',run(e){e.sp=0;e.sa=e.aim;return 2.3},tick(e,dt){e.sp-=dt;if(e.sp<=0){e.sp=.1;const arms=1+ph(e);for(let k=0;k<arms;k++)shot(e,e.sa+k*TAU/arms,118,'ring',7,.85);e.sa+=.38}}};
PT.sweep={wind:.9,rec:1.3,pose:'A',pre(e){for(const d of [-.8,0,.8])tline(e,e.aim+d,300,22,.9)},run(e){e.sp=0;e.sa=e.aim;e.actT=0;return 1.4},tick(e,dt){e.actT+=dt;e.sp-=dt;if(e.sp<=0){e.sp=.06;shot(e,e.sa-.8+1.6*clamp(e.actT/1.4,0,1),165,'shot',8,.9)}}};
PT.beam={wind:1,rec:1.5,pose:'S',pre(e){const A=ph(e)>1?[-.34,0,.34]:[0];for(const d of A)tline(e,e.aim+d,520,20,1)},run(e){const A=ph(e)>1?[-.34,0,.34]:[0];for(const d of A)beam(e,e.aim+d,540,16,.75,1.7);return .8}};
PT.zones={wind:.95,rec:1.1,pose:'A',run(e){const g=G();haz(e,e.tx,e.ty,52,.9,'zone',1.35);for(let i=0;i<ph(e)+1;i++){const a=e.aim+i*2.4;haz(e,e.tx+Math.cos(a)*100,e.ty+Math.sin(a)*100,44,1.15+i*.12,'zone',1.3)}return 0}};
PT.rain={wind:.9,rec:1.4,pose:'A',run(e){e.rt=0;return 2.4},tick(e,dt){e.rt-=dt;if(e.rt<=0){e.rt=ph(e)>1?.13:.19;const P=G().P,on=Math.random()<.35,a=rnd(0,TAU),d=on?0:rnd(30,200);haz(e,P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,42,.85,'rain',1.2)}}};
PT.pillars={wind:.85,rec:1.3,pose:'A',run(e){const L=ph(e)>1?[-.45,0,.45]:[0];for(const off of L)for(let i=0;i<7;i++){const a=e.aim+off,d=e.r+40+i*62;haz(e,e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,34,.45+i*.09,'line',1.25)}return 0}};
PT.star={wind:1,rec:1.4,pose:'C',run(e){const arms=ph(e)>1?8:4;for(let k=0;k<arms;k++)for(let i=0;i<5;i++){const a=e.aim+k*TAU/arms,d=e.r+30+i*66;haz(e,e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,32,.5+i*.1,'line',1.2)}
  if(ph(e)>1)later(e,.7,()=>{for(let k=0;k<arms;k++)for(let i=0;i<5;i++){const a=e.aim+(k+.5)*TAU/arms,d=e.r+30+i*66;haz(e,e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,32,.5+i*.1,'line',1.2)}});return 0}};
PT.slam={wind:.95,rec:1.4,pose:'A',run(e){const r=e.r*1.6+40*ph(e);haz(e,e.x,e.y,r,.8,'slam',1.6);later(e,.8,()=>{const n=12+ph(e)*4;for(let i=0;i<n;i++)shot(e,i*TAU/n,128,'ring',8)});if(ph(e)>1)later(e,1.1,()=>haz(e,e.x,e.y,r*1.35,.6,'slam',1.3));return 0}};
PT.tail={wind:.6,rec:1.1,pose:'A',run(e){haz(e,e.x,e.y,e.r*1.4+10*ph(e),.5,'slam',1.4);if(ph(e)>1)haz(e,e.x,e.y,e.r*2.2,.9,'slam',1.2);return 0}};
B.heat=function(e,x,y,r,dur){const g=G();g.bz=g.bz||[];if(g.bz.length>16)g.bz.shift();g.bz.push({x,y,r,t:0,dur:dur||6,warm:.55,tick:0,dmg:e.dmg*.4})};
const heatOn=e=>e.bd&&e.bd.heat&&ph(e)===1;
PT.leap={wind:1.05,rec:1.4,pose:'W',min:110,
 pre(e){e.ls={x:e.x,y:e.y};e.lt={x:e.tx,y:e.ty};haz(e,e.tx,e.ty,70+10*ph(e),1.7,'slam',1.6)},
 run(e){e.actT=0;return .65},
 tick(e,dt){e.actT+=dt;const t=clamp(e.actT/.65,0,1);e.x=e.ls.x+(e.lt.x-e.ls.x)*t;e.y=e.ls.y+(e.lt.y-e.ls.y)*t;e.z=Math.sin(t*Math.PI)*60},
 end(e){e.z=0;K.fxAdd('Giga_Impact_Front',e.x,e.y,150,.45);if(heatOn(e))B.heat(e,e.x,e.y,e.r*1.6,7);if(ph(e)>1)for(let i=0;i<12;i++)shot(e,i*TAU/12,115,'ring',8)}};
PT.blink={wind:.6,rec:1.1,pose:'A',max:700,run(e){const g=G(),P=g.P,go=()=>{const a=rnd(0,TAU);K.fxAdd('Psycho_Boost_Back',e.x,e.y,90,.4);e.x=P.x+Math.cos(a)*190;e.y=P.y+Math.sin(a)*190;K.fxAdd('Psycho_Boost_Back',e.x,e.y,90,.4)};go();
  later(e,.5,()=>{aim(e);const n=3+ph(e)*2;for(let i=0;i<n;i++)shot(e,e.aim+(i-(n-1)/2)*.2,170,'shot',9)});later(e,.65,go);return .9}};
PT.summon={wind:1,rec:1.5,pose:'A',run(e){const g=G(),d=e.bd,pool=(d&&d.minions)||null,n=Math.min(3-minions(e),ph(e)+1);
  for(let i=0;i<n;i++){const a=rnd(0,TAU),x=e.x+Math.cos(a)*e.r*1.3,y=e.y+Math.sin(a)*e.r*1.3;let tpl;
   if(pool&&SP[pool[(Math.random()*pool.length)|0]]){const dx=pool[(Math.random()*pool.length)|0];if(SP[dx])tpl={dex:dx,sp:SP[dx],bst:SP[dx][4],arch:'chase'}}
   tpl=tpl||K.pickEnemy();const m=K.mkEnemy(tpl,x,y,{hpK:.5});m.summoner=e.id;m.xp=0;g.E.push(m);K.fxAdd('Swift_Star',x,y,60,.5)}return 0}};
PT.pull={wind:1,rec:1.6,pose:'C',pre(e){G().tele.push({k:'circle',x:e.x,y:e.y,r:260,t:0,dur:1,own:e.id,type:e.bType,dmg:0,nodmg:1,fx:null})},
 run(e){e.actT=0;return 1.5},
 tick(e,dt){const P=G().P,dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d<300&&d>e.r+20){P.x+=dx/d*62*dt;P.y+=dy/d*62*dt}},
 end(e){haz(e,e.x,e.y,e.r*1.8,.3,'slam',1.7);for(let i=0;i<16;i++)shot(e,i*TAU/16,120,'ring',8)}};

/* ---------- inicialización ---------- */
B.init=function(e,o){const g=G(),d=D(e.dex),sp=SP[e.dex];e.bd=d;e.bdex0=e.dex;e.bName=(d&&d.n)||sp[0];e.title=(d&&d.title)||'';
 const t=o.rift?g.rift.type:sp[1][0];e.bType=t;const def=DEFS[t]||DEFS.normal;e.p1=(d&&d.p1)||def[0];e.p2=(d&&d.p2)||def[1];e.nm=(d&&d.nm)||{};e.p3=(d&&d.p3)||null;e.sumDone=false;
 e.phase=1;e.bs=o.rift?'intro':'idle';e.bt=o.rift?99:2.2;e.pat='';e.lastPat='';e.sched=[];e.z=0;e.chain=0;e.bInv=o.rift?1:0;e.rcv=0;e.call=null;
 e.plain=!!o.plain};
B.intro=function(e){const g=G();g.dlg=null;g.bq=[];g.bub=null;g.encId=(g.encId||0)+1;const fin=()=>{e.bs='idle';e.bt=1;e.bInv=0};
 if(g.bot){fin();return}
 /* diálogo bloqueante de apertura; si no hay frases, una pausa breve de presentación */
 if(lines(e,'intro'))B.say(e,'intro',true,fin);else{e.bs='intro';e.bt=1.6}};

/* ---------- Gengar: Hipnosis → Come Sueños, Bola Sombra, Invisibilidad, Bomba Lodo ---------- */
function hazFx(e,x,y,r,delay,dm,o){haz(e,x,y,r,delay,'zone',dm);Object.assign(g_().tele[g_().tele.length-1],o||{})}
const g_=()=>G();
PT.hypno={wind:.9,rec:1.5,pose:'S',pre(e){for(const d of (ph(e)>1?[-.3,0,.3]:[0]))tline(e,e.aim+d,430,16,.9)},
 run(e){const n=ph(e)>1?5:3;for(let i=0;i<n;i++)shot(e,e.aim+(i-(n-1)/2)*(ph(e)>1?.2:.26),ph(e)>1?125:105,'ring',13,.6,5,'sleep');return .5}};
/* al caer dormido el jugador: Come Sueños (la pareja natural de Hipnosis) */
B.dream=function(id){const g=G(),e=g.E.find(o=>o.id===id);if(!e||e.hp<=0)return;e.call={s:e.nm.dream||'Come Sueños',t:0,l:1.2};
 later(e,.45,()=>{const P=g.P;if(!(P.sleep>0))return;g.tele.push({k:'circle',x:P.x,y:P.y,r:54,t:0,dur:.8,own:e.id,type:'psychic',dmg:e.dmg*1.15,dream:1,fx:'Curse'})})};
PT.shadowball={wind:.8,rec:1.2,pose:'S',run(e){const n=ph(e)>1?5:3;for(let i=0;i<n;i++)later(e,i*(ph(e)>1?.1:.16),()=>{const P=G().P,a=Math.atan2(P.y-e.y,P.x-e.x)+(i-(n-1)/2)*.1;shot(e,a,ph(e)>1?170:145,'shot',14,1.15)});return 0}};
PT.vanish={wind:.5,rec:1.0,pose:'A',run(e){const g=G(),P=g.P;e.hid=1.25;e.bInv=1;K.fxAdd('Psycho_Boost_Back',e.x,e.y,100,.4);
  const a=rnd(0,TAU),d=ph(e)>1?150:210,sx=P.x+Math.cos(a)*d,sy=P.y+Math.sin(a)*d;
  g.tele.push({k:'circle',x:sx,y:sy,r:70,t:0,dur:1.1,own:e.id,type:e.bType,dmg:e.dmg*1.3,fx:'Shadow_Force_Hit'});
  later(e,1.1,()=>{e.hid=0;e.bInv=0;e.x=sx;e.y=sy;K.fxAdd('Psycho_Boost_Back',e.x,e.y,100,.4);aim(e);const n=ph(e)>1?14:9;for(let i=0;i<n;i++)shot(e,e.aim+i*TAU/n,125,'ring',9,.8)});return 1.25},
 tick(e,dt){e.hid=Math.max(0,e.hid-dt)}};
PT.sludge={wind:.85,rec:1.4,pose:'A',run(e){const P=G().P,n=ph(e)>1?5:3;
  for(let i=0;i<n;i++){const a=i*TAU/n+rnd(0,1),d=i?rnd(60,130):0;hazFx(e,P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,i?42:52,1.0+i*.14,1.0,{fxp:'poison',type:'poison',fx:'Sludge'})}return 0}};

/* ---------- Onix: invocación kamikaze, Excavar ---------- */
PT.minions={wind:1.1,rec:1.3,pose:'A',run(e){const g=G();e.call={s:e.nm.minions||'Refuerzos',t:0,l:1.5};
  for(const [dx,side] of [[75,-1],[205,1]]){if(!SP[dx])continue;const a=e.aim+side*1.3,x=e.x+Math.cos(a)*e.r*1.4,y=e.y+Math.sin(a)*e.r*1.4;
   const m=K.mkEnemy({dex:dx,sp:SP[dx],bst:SP[dx][4],arch:'chase'},x,y,{hpK:.5});m.summoner=e.id;m.xp=0;m.kami=1;m.dmg*=1.2;g.E.push(m);K.fxAdd('Swift_Star',x,y,70,.5);K.fxAdd('Giga_Impact_Front',x,y,90,.4)}return 0}};
/* autodestrucción al morir: área marcada en rojo */
B.kami=function(m){const g=G(),b=g.E.find(o=>o.id===m.summoner)||g.boss;g.tele.push({k:'circle',x:m.x,y:m.y,r:96,t:0,dur:1.05,own:0,type:'normal',dmg:(b?b.dmg:m.dmg)*1.7,fx:'Explosion'});g.shake=Math.max(g.shake,.2)};
PT.burrow={wind:.55,rec:.8,pose:'A',run(e){const g=G(),P=g.P;e.hid=3;e.bInv=1;K.fxAdd('Giga_Impact_Front',e.x,e.y,e.r*2,.5);
  const n=ph(e)>2?7:5;for(let i=0;i<n;i++)later(e,.25+i*.36,()=>{const Q=G().P,k=ph(e)>2?2:1;for(let j=0;j<k;j++){const a=rnd(0,TAU),d=j?rnd(50,110):0;haz(e,Q.x+(Q.vx||0)*.45+Math.cos(a)*d,Q.y+(Q.vy||0)*.45+Math.sin(a)*d,36,.55,'line',1.3)}});
  later(e,.25+n*.36,()=>{const Q=G().P,sx=Q.x,sy=Q.y;haz(e,sx,sy,e.r*1.35,.9,'slam',1.8);
   later(e,.9,()=>{e.hid=0;e.bInv=0;e.x=sx;e.y=sy;aim(e);K.fxAdd('Giga_Impact_Front',sx,sy,e.r*2.4,.6);g.shake=.35;const m=ph(e)>2?20:14;for(let i=0;i<m;i++)shot(e,e.aim+i*TAU/m,130,'ring',8)})});
  return .25+n*.36+.95}};

/* ---------- cambio de fase (2 y 3) ---------- */
function transition(e){const g=G(),n=ph(e)+1,key=n>2?'phase3':'phase2',rf=!!g.rift;e.bs='trans';e.bt=99;e.bInv=1;e.phase=n;e.sched=[];e.call=null;e.hid=0;e.z=0;
 g.tele=g.tele.filter(t=>t.own!==e.id);g.ep.length=0;if(g.eb)g.eb.length=0;
 K.emit('bphase',e);g.shake=.4;const gk=g.rift&&g.rift.gk;if(gk&&!gk.cave)gk.lumT=0;
 const go=()=>{const T=rf?2.3:1.7;e.bt=T;if(gk&&!gk.cave)later(e,1.5,()=>{gk.lumT=1});if(n>2&&g.rift)g.rift.sand=g.rift.sand||.001;
  later(e,T*.45,()=>{const d=e.bd,ev=n>2?(d&&d.ev3):(d&&d.ev),bo=(n>2?d&&d.boost3:d&&d.boost)||{dmg:1.25,spd:1.1};
   if(ev&&SP[ev]){const s=SP[ev];e.dex=ev;e.sp=s;e.types=s[1];e.bst=s[4];e.bName=(d&&d.evName)||s[0];if(d&&d.aura)e.maura=1;const gr=(d&&d.grow)||1;e.sc*=gr;e.r=(9+s[4]/90)*1.6*e.sc;e.bType=s[1][0];if(g.rift)g.rift.type=e.bType;K.emit('bevo',e);g.sound.push(['evo']);g.sound.push(['cry',ev>1000?ev-1000:ev])}
   else{K.emit('bevo',e)}
   e.dmg*=bo.dmg;e.spd*=bo.spd;if(n>2)e.hp=e.mhp*.45;else{e.hp=Math.max(e.hp,e.mhp*(ev?.7:.5)+e.mhp*.1);e.hp=Math.min(e.hp,e.mhp)}e.fxt=e.bType});
  later(e,T*.97,()=>{const d=e.bd;if(d&&d.sea&&g.rift){const R=g.rift.R;g.rift.sea={Rc:R,Rt:R,next:5,pre:0,min:140,amt:58,tick:0}}});
  later(e,T*.9,()=>{haz(e,e.x,e.y,e.r*1.8,.4,'slam',1.4);for(let i=0;i<16;i++)shot(e,i*TAU/16,130,'ring',8)})};
 if(lines(e,key)&&!g.bot)B.say(e,key,true,go);else go()}
/* al llegar a 0 en fase 2, si el jefe tiene fase 3, se enfurece en vez de morir */
B.revive=function(e){if(e.plain||ph(e)!==2||!e.bd||!e.bd.ev3||e.bs==='trans')return false;e.hp=1;transition(e);return true};

/* ---------- IA ---------- */
function plan(e){const P=G().P,dd=Math.hypot(P.x-e.x,P.y-e.y);if(!e.sumDone&&ph(e)===1&&e.bd&&e.bd.minion2&&e.hp<=e.mhp*.75){e.sumDone=true;start(e,'minions');return}
 let list=ph(e)>2&&e.p3?[].concat(e.p3,e.p3):ph(e)>1?[].concat(e.p1,e.p2,e.p2):e.p1.slice();
 list=list.filter(n=>{const p=PT[n];return p&&(!p.min||dd>=p.min)&&(!p.max||dd<=p.max)&&n!==e.lastPat&&!(n==='summon'&&minions(e)>=3)});if(!list.length)list=['fan'];
 start(e,list[(Math.random()*list.length)|0])}
function start(e,n){const p=PT[n];e.pat=n;e.lastPat=n;e.bs='windup';aim(e);e.bt=p.wind*(ph(e)>2?.62:ph(e)>1?.82:1)*(e.bd&&e.bd.agg&&ph(e)>1?.85:1);e.call={s:e.nm[n]||PN[n]||n,t:0,l:e.bt+.5};e.bw=e.bt;p.pre&&p.pre(e);K.emit('bwind',e,n)}
B.ai=function(e,dt){const g=G(),P=g.P;
 e.hurtT=Math.max(0,e.hurtT||0);
 for(let i=e.sched.length-1;i>=0;i--){const s=e.sched[i];s.t-=dt;if(s.t<=0){e.sched.splice(i,1);s.fn()}}
 if(e.call){e.call.t+=dt;if(e.call.t>e.call.l)e.call=null}
 const m2=e.bd&&e.bd.minion2;if(m2&&!e.sumDone&&ph(e)===1&&e.hp<=e.mhp*.75&&(e.bs==='idle'||e.bs==='rec')){e.sumDone=true;start(e,'minions')}
 if(!e.plain&&e.bs!=='trans'&&e.bs!=='intro'&&ph(e)===1&&e.hp<=e.mhp*.5&&(!m2||e.sumDone)&&!(e.pat==='minions'&&(e.bs==='windup'||e.bs==='act')))transition(e);
 switch(e.bs){
  case'intro':e.bt-=dt;if(e.bt<=0){e.bs='idle';e.bt=.8;e.bInv=0}break;
  case'trans':e.bt-=dt;if(e.bt<=0){e.bs='idle';e.bt=1;e.bInv=0}break;
  case'idle':{const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;if(d>e.r+60){const mv=(e.bd&&e.bd.agg)?(.6+.22*(ph(e)-1)):.55;e.x+=dx/d*e.spd*mv*dt;e.y+=dy/d*e.spd*mv*dt}e.face=Math.atan2(dy,dx);e.bt-=dt;if(e.bt<=0)plan(e);break}
  case'windup':{e.bt-=dt;if(e.bt<=0){const p=PT[e.pat];e.bs='act';e.bt=p.run(e)||0;e.anK=p.pose==='W'?'A':p.pose;e.anT=p.pose==='C'?.65:.32;e.face=e.aim}break}
  case'act':{const p=PT[e.pat];p.tick&&p.tick(e,dt);e.bt-=dt;if(e.bt<=0){if(p.end&&p.end(e))break;e.bs='rec';e.bt=p.rec*(ph(e)>2?.55:ph(e)>1?.8:1)*(e.bd&&e.bd.agg&&ph(e)>1?.8:1)*(1.15-Math.min(.3,g.t/3000))}break}
  case'rec':e.bt-=dt;if(e.bt<=0){e.bs='idle';e.bt=.25+Math.random()*.3}break;
 }}
B.die=function(e){const g=G();e.hid=0;if(!e.bd&&!e.bdex0)return;if(!e.plain)B.say(e,'death',false);g.tele=g.tele.filter(t=>t.own!==e.id);g.ep.length=0;if(g.eb)g.eb.length=0};
/* rayos enemigos: se llama cada paso del núcleo */
B.update=function(dt){const g=G();if(!g.eb)return;const P=g.P;for(let i=g.eb.length-1;i>=0;i--){const b=g.eb[i];b.t+=dt;
 if(!b.hit&&b.t>.1){const dx=Math.cos(b.a),dy=Math.sin(b.a),ex=P.x-b.x,ey=P.y-b.y,al=ex*dx+ey*dy,pe=Math.abs(ex*dy-ey*dx);if(al>0&&al<b.len&&pe<b.w+9){b.hit=true;K.hurtPlayer(b.dmg,'beam')}}
 if(b.t>=b.dur)g.eb.splice(i,1)}
 B.tick(dt)};
})();
