'use strict';
/* Survivor · efectos con sprites (reemplazan los brillos dibujados por código).
   Packs: Pixel Magic Effects (Pixelwright), Pixel Burst VFX (dotplays), PixelSpark VFX (CC0),
   Super Pixel Effects Gigapack (unTied Games), Effect & FX Pixel. Ver CREDITOS.txt.
   Cada ataque usa el efecto de su tipo: fuego→fire_*, agua→azul, planta→verde, psíquico→rosa… */
window.SVSP=(()=>{
const D=window.SV_VFXD||{},IM={},V={on:true};
const live=[];
function img(k){const d=D[k];if(!d)return null;let m=IM[k];if(!m){m=IM[k]=new Image();m.src=d.f}return m.complete&&m.naturalWidth?m:null}
V.has=k=>!!D[k];
V.preload=function(){for(const k in D){if(/^(pb|ps\.(hit|leaf|dash|level|coin|smoke|heal|shield|stun|water))/.test(k)||/^pm\.(fire_bolt|frost_shard|arcane_orb|magic_trail|elemental_hit|fire_impact|frost_impact)\.[a-z]+\.(64|32)$/.test(k))img(k)}};
/* tipo → colores preferidos de Pixel Magic (el primero que exista para ese efecto) */
const PREF={normal:['gold'],fire:['fire'],water:['blue','ice'],electric:['gold','blue'],grass:['green'],ice:['ice','blue'],fighting:['fire','gold'],poison:['poison','violet','green'],ground:['earth','gold'],flying:['ice','green','blue'],psychic:['pink','violet'],bug:['green'],rock:['earth','gold'],ghost:['shadow','violet'],dragon:['violet','blue'],dark:['shadow','violet'],steel:['ice','gold'],fairy:['pink','violet']};
V.pm=function(effect,type,size){const sz=size||64,pr=PREF[type]||PREF.normal;for(const c of pr){const k='pm.'+effect+'.'+c+'.'+sz;if(D[k])return k}
 for(const c of ['gold','violet','blue','green','fire','ice']){const k='pm.'+effect+'.'+c+'.'+sz;if(D[k])return k}return null};
V.pmS=function(effect,type,px){const sz=px<=40?32:px<=80?64:96;return V.pm(effect,type,sz)||V.pm(effect,type,64)};

/* efectos de una sola reproducción */
V.spawn=function(key,x,y,size,o){const d=D[key];if(!d||live.length>150)return;o=o||{};live.push({k:key,x,y,s:size||d.w,rot:o.rot||0,t:-(o.delay||0),al:o.al==null?1:o.al,fps:o.fps||d.fps,flipX:o.flipX,follow:o.follow,gr:o.gr})};
V.spawnPm=function(effect,type,x,y,px,o){const k=V.pmS(effect,type,px);if(k)V.spawn(k,x,y,px,o);return !!k};
V.update=function(dt){for(let i=live.length-1;i>=0;i--){const e=live[i];e.t+=dt;if(e.follow){e.x=e.follow.x;e.y=e.follow.y}const d=D[e.k];if(e.t*e.fps>=d.n)live.splice(i,1)}};
function put(cx,k,fr,x,y,size,rot,al,flipX,groundAdj){const d=D[k],im=img(k);if(!im)return false;
 cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);if(flipX)cx.scale(-1,1);cx.globalAlpha=al;cx.imageSmoothingEnabled=false;
 const s=size,off=d.g?(k.indexOf('summon_circle')>=0?.156:.297)*s:0;cx.drawImage(im,fr*d.w,0,d.w,d.h,-s/2,-s/2-off,s,s*d.h/d.w);cx.restore();return true}
V.draw=function(cx,gr){for(const e of live){if(e.t<0||!!e.gr!==!!gr)continue;const d=D[e.k],fr=Math.min(d.n-1,Math.floor(e.t*e.fps));put(cx,e.k,fr,e.x,e.y,e.s,e.rot,e.al,e.flipX)}};
/* bucle (proyectiles, zonas, auras) */
V.loop=function(cx,key,x,y,size,T,rot,al,flipX){const d=D[key];if(!d)return false;return put(cx,key,Math.floor(T*d.fps)%d.n,x,y,size,rot||0,al==null?1:al,flipX)};
/* hoja estirada de un punto a otro (rayos y haces): el sprite apunta a la derecha */
V.stretch=function(cx,key,x1,y1,x2,y2,thick,T,al){const d=D[key],im=img(key);if(!d||!im)return false;const L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1),fr=Math.floor(T*d.fps)%d.n;
 cx.save();cx.translate(x1,y1);cx.rotate(a);cx.globalAlpha=al==null?1:al;cx.imageSmoothingEnabled=false;cx.drawImage(im,fr*d.w,0,d.w,d.h,0,-thick/2,L,thick);cx.restore();return true};
/* haz largo: repite el cuerpo cada `step` px */
V.tile=function(cx,key,x,y,ang,len,size,T,al){const d=D[key];if(!d||!img(key))return false;for(let p=size*.4;p<len+size*.4;p+=size*.62)V.loop(cx,key,x+Math.cos(ang)*p,y+Math.sin(ang)*p,size,T+p*.004,ang,al);return true};

/* ---------- qué efecto usa cada ataque ---------- */
/* proyectil de un movimiento: clave del sprite, tamaño (px de mundo), giro continuo opcional */
const PROJ={
 ember:()=>['pm.fire_bolt.fire.64',40],fireblast:()=>['pm.fire_bolt.fire.96',64],
 watergun:()=>['pb.water_proj',38],
 shadowball:()=>['pb.dark_proj',44],dragonpulse:()=>['pm.fire_bolt.violet.64',50],mudshot:()=>['pb.earth_proj',36],
 confusion:()=>['pm.arcane_orb.violet.64',34],fairywind:()=>['pm.magic_trail.pink.64',40],swift:()=>['pm.magic_trail.gold.64',34],
 shadowclaw:()=>['pm.arcane_orb.shadow.64',34],triattack:()=>['pm.arcane_orb.blue.64',38],
 energyball:()=>['pm.arcane_orb.green.64',40],psyshock:()=>['pm.arcane_orb.pink.64',34],focusblast:()=>['pm.arcane_orb.earth.64',52],thunderbolt:()=>['pb.volt_proj',46],aerialace:()=>['pb.wind_proj',38,9],
 gust:()=>['pb.wind_proj',44,10],bravebird:()=>['pb.wind_proj',70,8],rockthrow:()=>['pb.earth_proj',34,5],stoneedge:()=>['pb.earth_proj',42,5]};
V.proj=function(mid,type,r){const f=PROJ[mid];if(f){const a=f();return{k:a[0],s:Math.max(a[1],r*2.8),spin:a[2]||0}}
 // proyectiles genéricos (enemigos y sin tabla) por tipo
 const T={fire:'pb.fire_proj',water:'pb.water_proj',electric:'pb.volt_proj',ice:'pb.ice_proj',ground:'pb.earth_proj',rock:'pb.earth_proj',flying:'pb.wind_proj',ghost:'pb.dark_proj',dark:'pb.dark_proj',fairy:'pb.holy_proj',normal:'pb.holy_proj'}[type];
 if(T)return{k:T,s:Math.max(30,r*3.6),spin:0};
 const pk={grass:['ps.leaf_wind_swirl.48',6],bug:['pm.magic_trail.green.64',0],poison:['pm.arcane_orb.green.64',0],psychic:['pm.arcane_orb.violet.64',0],dragon:['pm.fire_bolt.violet.64',0],fighting:['pm.fire_bolt.fire.64',0],steel:['pm.magic_trail.blue.64',0]}[type]||['pm.magic_trail.gold.64',0];
 return{k:pk[0],s:Math.max(30,r*3.6),spin:pk[1]}};
V.drawProj=function(cx,p,ang,T){const pr=V.proj(p.m,p.type,p.r||6);if(!D[pr.k]||!img(pr.k))return false;
 V.loop(cx,pr.k,p.x,p.y,pr.s,T+(p.id||0)*.13,pr.spin?T*pr.spin:ang,1);return true};
/* impacto al golpear: efecto de una vez por tipo y tamaño */
V.hit=function(x,y,type,crit,ang){
 if(crit){V.spawnPm('critical_hit',type==='normal'?'normal':type,x,y,64,{});return}
 const m={fire:'fire_impact',ice:'frost_impact',ground:'crush_hit',rock:'crush_hit',fighting:'pierce_hit',steel:'slash_hit',bug:'slash_hit',normal:'bullet_hit',flying:'slash_hit'}[type]||'elemental_hit';
 V.spawnPm(m,type,x,y,m==='crush_hit'?64:32,{rot:m==='slash_hit'||m==='pierce_hit'?(ang||0):0,al:.95})};
/* inicio de lanzamiento (arco, golpe cuerpo a cuerpo) */
V.slashFor={dragonclaw:['cross_slash','dragon'],poisonjab:['pierce_hit','poison'],tackle:['slash_hit','normal'],irontail:['crush_hit','steel'],karatechop:['pierce_hit','fighting'],xscissor:['cross_slash','bug']};
V.cast=function(mid,type,x,y,a,reach){const s=V.slashFor[mid];if(s){V.spawnPm(s[0],s[1],x+Math.cos(a)*reach*.55,y+Math.sin(a)*reach*.55,Math.max(64,reach*1.5),{rot:a});return true}return false};

/* impacto genérico escalado (sustituye al impacto dibujado por código) */
V.impact=function(x,y,type,sc,ang){const big=sc>=1.4,mid=sc>=.8;const px=big?96:mid?64:32;
 const m=big?({fire:'fire_impact',ice:'frost_impact',ground:'crush_hit',rock:'crush_hit'}[type]||'elemental_hit'):V.hitEffect(type);
 return V.spawnPm(m,type,x,y,px,{rot:(m==='slash_hit'||m==='pierce_hit')?(ang||0):0,al:.95})};
V.hitEffect=type=>({fire:'fire_impact',ice:'frost_impact',ground:'crush_hit',rock:'crush_hit',fighting:'pierce_hit',steel:'slash_hit',bug:'slash_hit',normal:'bullet_hit',flying:'slash_hit'}[type]||'elemental_hit');
/* haces: cuerpo repetido de magic_trail en el color del tipo */
const BEAMC={dark:'violet',ghost:'violet',steel:'blue',normal:'gold',psychic:'pink',fairy:'pink',water:'blue',electric:'gold',grass:'green',bug:'green',poison:'green',dragon:'violet',fire:'violet',ice:'blue'};
V.beam=function(cx,b,T,f){const c=BEAMC[b.type]||'violet',k='pm.magic_trail.'+c+'.64';if(!D[k]||!img(k))return false;
 const th=Math.max(34,b.w*2.4);V.tile(cx,k,b.x,b.y,b.a,b.len,th,T,Math.min(1,f*1.4));return true};
/* aura alrededor del jugador: círculo mágico del color del tipo */
const AURAC={bug:'green',grass:'green',ice:'blue',poison:'violet',fire:'fire'};
V.aura=function(cx,x,y,r,type,T){const c=AURAC[type]||'green',k='pm.summon_circle.'+c+'.96';if(!D[k]||!img(k))return false;V.loop(cx,k,x,y+r*.1,r*2.3,T,0,.9);return true};
/* zonas persistentes */
V.zone=function(cx,z,T,a){const m=z.m;let k=null;
 if(m==='sludge'||m==='gunkshot')k='pm.poison_cloud.poison.96';else if(m==='leechseed')k='pm.poison_cloud.green.96';else if(m==='whirlpool')k='ef.03.blue';
 if(!k||!D[k]||!img(k))return false;V.loop(cx,k,z.x,z.y,z.r*2.2,T,0,Math.min(1,a));return true};
/* rayos / meteoritos (hail, thunder, dracometeor): la animación cae sobre la marca */
V.strike=function(x,y,r,type){
 if(type==='electric')return V.spawnPm('lightning_strike','electric',x,y,96,{});
 if(type==='ice'){/* granizo: pedruscos de hielo que caen y se rompen contra el suelo, sin círculos */
  for(let i=0;i<7;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r*.8;V.spawn('ps.ice_shatter.48',x+Math.cos(a)*d,y+Math.sin(a)*d,34,{delay:i*.06,gr:1})}return true}
 if(type==='dragon')return V.spawnPm('fire_impact','dragon',x,y,96,{gr:1});
 return V.impact(x,y,type,1.6)};
/* áreas grandes (surf, gigaimpact, psychic, earthquake, closecombat): siempre bajo los pies */
V.burst=function(x,y,r,type){const px=Math.max(96,Math.min(240,r*2.2));let px2;const g={gr:1,al:.7};px2=Math.min(px,120);
 if(type==='water')return V.spawnPm('mana_burst','water',x,y,px2,g);
 if(type==='psychic')return V.spawnPm('mana_burst','psychic',x,y,px2,g);
 if(type==='ground'){for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;V.spawnPm('earth_spike','ground',x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55+8,80,{delay:i*.05,gr:1})}return V.spawnPm('crush_hit','ground',x,y,Math.min(px,128),{al:.8,gr:1})}
 if(type==='fighting')return V.spawnPm('cross_slash','fighting',x,y,px,g);
 return V.spawnPm('crush_hit',type,x,y,Math.min(px,128),{al:.85,gr:1})};
V.extra={};
return V})();
