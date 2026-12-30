/* Ecos: Supervivientes · iconos de Pokémon en vez de emojis del teclado.
   Los textos usan fichas ":nombre:" (p. ej. ":t_fire:", ":n_coin_p:"). Este módulo las convierte en imágenes:
   - HTML: SVI.html(str) sustituye cada ficha por <img class="svi">.
   - Canvas: se parchean fillText/strokeText para que dibujen el icono (pixel art 24×24 de assets/items, objetos y tech-icons).
   Los iconos de tipo son los "crest" de assets/items; Hada se tiñe a partir del de Normal. Pokéball, aviso "!" y clima son SVG propios. */
(function(){
'use strict';
const I='assets/items/',O='assets/objects/';
const svg=s=>'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'+s+'</svg>');
const MAP={};
const add=(k,src,o)=>{MAP[k]=Object.assign({src},o||{})};
/* tipos (crests de PMD) */
for(const t of ['normal','fire','water','electric','grass','ice','fighting','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel'])add('t_'+t,I+'n_crest_'+t+'.png');
add('t_fairy',I+'n_crest_normal.png',{tint:'#ff7fd6'});
/* objetos sueltos de assets/items: se registran por nombre de archivo */
for(const n of ['amulet_coin','black_belt','black_glasses','bright_powder','carbos','choice_band','escape_rope','fire_stone','focus_band','hard_stone','leftovers','lucky_egg','magnet','metal_powder','oran_berry','protein','quick_claw','revive','scope_lens','shell_bell','silk_scarf','silver_powder','sitrus_berry','soothe_bell','thunder_stone','tm_case','twisted_spoon','water_stone','leppa_berry','lum_berry','chesto_berry','pecha_berry','potion','super_potion',
 'n_apple','n_blast_seed','n_blue_diamond','n_chest_blue','n_chest_green','n_chest_red','n_coin_p','n_coral_scarf','n_coral_twig','n_echo_note','n_explorer_medal','n_falling_star','n_gold_fang','n_gold_feather','n_gold_gem','n_gold_scroll','n_gold_wings','n_green_tonic','n_gummi_gold','n_ice_cube','n_iron_horn','n_magic_sprout','n_orb_light','n_orb_slumber','n_pebble','n_psy_ring','n_pyramid','n_sky_ribbon','n_star_feather','n_talisman','n_thorn_green','n_thorn_pink','n_travel_pack','n_xray_specs','n_pink_cube','n_gold_berry','n_honeycomb'])add(n,I+n+'.png');
for(const n of ['life_orb','miracle_seed','charcoal','mystic_water','spell_tag','dragon_fang','soft_sand','never_melt_ice','poison_barb','sharp_beak','pixie_plate','wide_lens','eviolite','swift_feather','item_finder','choice_scarf','razor_claw','expert_belt','assault_vest','zoom_lens','big_nugget','clover'])add('h_'+n,I+'h_'+n+'.png');
add('key',I+'Key_Brown.None.png');add('o_stairs',O+'Stairs_Down.None.png');add('o_evo',O+'Evolution.None.png');add('swords','assets/tech-icons/swords.png');
add('n_echo_note_off',I+'n_echo_note.png',{slash:1});
/* SVG propios */
add('pokeball',svg('<circle cx="16" cy="16" r="14" fill="#fff" stroke="#1c1c24" stroke-width="2.4"/><path d="M2 16a14 14 0 0 1 28 0z" fill="#e3342f" stroke="#1c1c24" stroke-width="2.4" stroke-linejoin="round"/><rect x="2" y="14.8" width="28" height="2.6" fill="#1c1c24"/><circle cx="16" cy="16" r="4.6" fill="#fff" stroke="#1c1c24" stroke-width="2.4"/><circle cx="16" cy="16" r="1.8" fill="#d8dce4"/><path d="M7.5 8.5a11 11 0 0 1 5-3.2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>'));
add('warn',svg('<circle cx="16" cy="16" r="14" fill="#e3342f" stroke="#fff" stroke-width="2.2"/><rect x="14" y="6.5" width="4" height="12" rx="2" fill="#fff"/><circle cx="16" cy="23.5" r="2.4" fill="#fff"/>'));
add('w_clear',svg('<g stroke="#ffcf3a" stroke-width="2.6" stroke-linecap="round"><path d="M16 2v4M16 26v4M2 16h4M26 16h4M6 6l3 3M23 23l3 3M26 6l-3 3M9 23l-3 3"/></g><circle cx="16" cy="16" r="7" fill="#ffe14a" stroke="#e8a317" stroke-width="2"/>'));
add('w_sun',svg('<g stroke="#ff8a3d" stroke-width="3" stroke-linecap="round"><path d="M16 1.5v5M16 25.5v5M1.5 16h5M25.5 16h5M5.5 5.5l3.5 3.5M23 23l3.5 3.5M26.5 5.5L23 9M9 23l-3.5 3.5"/></g><circle cx="16" cy="16" r="8" fill="#ff6a2b" stroke="#b83a10" stroke-width="2"/><circle cx="13" cy="13" r="2.6" fill="#ffd1a0" opacity=".8"/>'));
add('w_rain',svg('<path d="M9 17a5.5 5.5 0 0 1 .6-11 7 7 0 0 1 13.2 1.8A4.6 4.6 0 0 1 23 17z" fill="#9fb4c8" stroke="#52687d" stroke-width="2" stroke-linejoin="round"/><g stroke="#4aa3ff" stroke-width="2.6" stroke-linecap="round"><path d="M10 21l-1.6 5M16 21l-1.6 5M22 21l-1.6 5"/></g>'));
add('w_hail',svg('<path d="M9 16a5.5 5.5 0 0 1 .6-11 7 7 0 0 1 13.2 1.8A4.6 4.6 0 0 1 23 16z" fill="#c4d6e4" stroke="#6f8ba3" stroke-width="2" stroke-linejoin="round"/><g fill="#e8fbff" stroke="#6fd0e0" stroke-width="1.4"><circle cx="10" cy="22" r="2.3"/><circle cx="16.5" cy="25" r="2.3"/><circle cx="22.5" cy="21.5" r="2.3"/></g>'));
add('w_sand',svg('<g fill="none" stroke="#d8b45a" stroke-width="3" stroke-linecap="round"><path d="M4 9h18a4 4 0 1 0-4-4"/><path d="M4 16h22a4 4 0 1 1-4 4"/><path d="M4 23h13a3.5 3.5 0 1 1-3.5 3.5"/></g>'));
add('w_fog',svg('<g stroke="#b8c8d0" stroke-width="3.4" stroke-linecap="round"><path d="M5 9h22M3 16h24M7 23h22" opacity=".95"/></g><path d="M9 9h8" stroke="#e4eef2" stroke-width="3.4" stroke-linecap="round"/>'));

const TOK=/:([a-z0-9_]+):/g;
const cache={};
function entry(k){const m=MAP[k];if(!m)return null;if(cache[k])return cache[k];
 const e=cache[k]={k,url:m.src,img:new Image(),ready:false,cv:null};
 e.img.onload=()=>{e.ready=true;
  if(m.tint||m.slash){try{const c=document.createElement('canvas');c.width=e.img.naturalWidth||24;c.height=e.img.naturalHeight||24;const g=c.getContext('2d');g.drawImage(e.img,0,0);
   if(m.tint){g.globalCompositeOperation='source-atop';g.fillStyle=m.tint;g.globalAlpha=.55;g.fillRect(0,0,c.width,c.height)}
   if(m.slash){g.globalCompositeOperation='source-over';g.globalAlpha=1;g.strokeStyle='#1c1c24';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(c.width*.12,c.height*.1);g.lineTo(c.width*.88,c.height*.9);g.stroke();g.strokeStyle='#e3342f';g.lineWidth=2.6;g.stroke()}
   e.cv=c;e.url=c.toDataURL();document.querySelectorAll('img.svi[data-k="'+k+'"]').forEach(i=>i.src=e.url)}catch(x){}}};
 e.img.src=m.src;return e}
const SVI={map:MAP,
 has:k=>!!MAP[k],
 url:k=>{const e=entry(k);return e?e.url:''},
 img(k,cls){const e=entry(k);return e?`<img class="svi ${cls||''}" data-k="${k}" src="${e.url}" alt="" draggable="false">`:''},
 html(s){if(typeof s!=='string'||s.indexOf(':')<0)return s;return s.replace(TOK,(m,k)=>MAP[k]?SVI.img(k):m)},
 /* precarga todo (HTML y canvas) */
 preload(){for(const k in MAP)entry(k)},
 draw(cx,k,x,y,size){const e=entry(k);if(!e||!e.ready)return;const src=e.cv||e.img;const so=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=false;cx.drawImage(src,x,y,size,size);cx.imageSmoothingEnabled=so}};

/* canvas: fillText/strokeText con fichas */
const CP=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
if(CP){const oF=CP.fillText,oS=CP.strokeText;
 const parts=s=>{const out=[];let last=0,m,any=false;TOK.lastIndex=0;while((m=TOK.exec(s))){if(!MAP[m[1]])continue;any=true;if(m.index>last)out.push({t:s.slice(last,m.index)});out.push({k:m[1]});last=m.index+m[0].length}if(!any)return null;if(last<s.length)out.push({t:s.slice(last)});return out};
 const run=(orig,fill)=>function(str,x,y,mw){if(typeof str!=='string'||str.indexOf(':')<0)return orig.call(this,str,x,y,mw);const ps=parts(str);if(!ps)return orig.call(this,str,x,y,mw);
  const size=parseFloat((/(\d+(?:\.\d+)?)px/.exec(this.font)||[0,12])[1]),iw=Math.round(size*1.12);let tot=0;for(const p of ps){p.w=p.t!=null?this.measureText(p.t).width:iw+1;tot+=p.w}
  const al=this.textAlign;let cx0=al==='center'?x-tot/2:al==='right'?x-tot:x;this.textAlign='left';
  const mid=this.textBaseline==='middle',top=mid?y-iw/2:y-iw*.86;
  for(const p of ps){if(p.t!=null)orig.call(this,p.t,cx0,y);else if(fill)SVI.draw(this,p.k,Math.round(cx0),Math.round(top),iw);cx0+=p.w}
  this.textAlign=al};
 CP.fillText=run(oF,true);CP.strokeText=run(oS,false)}
SVI.preload();
window.SVI=SVI;
})();
