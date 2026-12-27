// Sustituye cualquier emoji por un icono de objeto Pokémon (assets/items). Red de seguridad para todos los juegos.
// Si un emoji no tiene equivalente, simplemente se elimina. ♀ y ♂ se conservan (son parte de nombres oficiales).
(function(){
 'use strict';
 const KEEP=new Set(['♀','♂']);
 const M={
  // tipos
  '🔥':'n_crest_fire','💧':'n_crest_water','🌿':'n_crest_grass','🍃':'n_crest_grass','🌱':'n_crest_grass','🍀':'n_crest_grass','⚡':'n_crest_electric','🔮':'n_crest_psychic','🧠':'n_crest_psychic','👊':'n_crest_fighting','💪':'n_crest_fighting','🌙':'n_crest_dark','🌑':'n_crest_dark','⚙':'n_crest_steel','🧲':'magnet','🐉':'n_crest_dragon','❄':'n_crest_ice','🧊':'n_ice_cube','🦴':'n_crest_ground','⛰':'n_crest_ground','🪨':'n_crest_rock','🐛':'n_crest_bug','🪽':'n_crest_flying','🪶':'n_gold_feather','☠':'n_crest_ghost','👻':'n_crest_ghost','☁':'n_crest_flying','🌧':'n_crest_water','🌊':'n_crest_water','🌫':'n_crest_ghost','☀':'n_gold_gem','⭐':'n_falling_star','🌟':'n_falling_star','✨':'n_star_feather','💫':'n_orb_light',
  // estado de partida
  '♥':'revive','❤':'revive','💖':'revive','💗':'revive','💚':'revive','💔':'revive','🩸':'revive','🪙':'n_coin_p','💰':'n_coin_p','👛':'n_coin_p','💳':'amulet_coin','🏷':'amulet_coin','💤':'n_sleep_seed','😵':'n_orb_slumber','✋':'n_pebble','💥':'n_blast_seed','💢':'n_blast_seed',
  // lugares y acciones
  '⚔':'n_iron_horn','🗡':'n_gold_fang','🛡':'hard_stone','🏹':'scope_lens','👑':'n_gold_gem','🏆':'n_explorer_medal','🏅':'n_explorer_medal','🎖':'n_explorer_medal','🎁':'n_chest_red','🗺':'n_travel_pack','🛒':'amulet_coin','🛍':'amulet_coin','🏕':'potion','🏠':'potion','🏘':'n_travel_pack','❓':'n_pyramid','❔':'n_pyramid','❗':'n_pyramid','⚒':'n_toolbox','🧰':'n_toolbox','🎒':'n_travel_pack','📦':'n_travel_pack','🧺':'n_travel_pack','🪣':'n_blue_flask','🗑':'n_pebble','🧬':'n_pink_cube','📚':'n_gold_scroll','📖':'n_gold_scroll','📜':'n_gold_scroll','☰':'n_gold_scroll','🔍':'n_xray_specs','👁':'n_xray_specs','🍒':'oran_berry','🍎':'oran_berry','🍓':'oran_berry','🎗':'n_sky_ribbon','🎀':'n_sky_ribbon','👟':'n_gold_wings','🎵':'n_echo_note','🎶':'n_echo_note','🔊':'n_echo_note','📺':'n_xray_specs','🔑':'Key_Brown.None','🔓':'Key_Brown.None','🔒':'Key_Brown.None','🧑':'n_explorer_medal','👪':'n_explorer_medal','👥':'n_explorer_medal','🎮':'n_explorer_medal','🥚':'lucky_egg','🐟':'n_sea_pearl','☝':'n_pebble','💩':'n_rock_brown','😢':'n_blue_flask','🌀':'n_orb_slumber','⚽':'n_pebble','🎠':'n_gold_wings','🛋':'n_travel_pack','🌐':'n_echo_note','💬':'n_echo_note','🧭':'n_travel_pack','✅':'n_gold_berry','✔':'n_gold_berry','❌':'n_thorn_iron','✖':'n_thorn_iron','⚠':'n_thorn_gold','⚖':'n_psy_ring','🔔':'soothe_bell','🕹':'n_explorer_medal','🎯':'scope_lens','🔥':'n_crest_fire'};
 const RX=/(?:\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])\uFE0F?/gu;
 const keyOf=g=>g.replace(/\uFE0F/g,'');
 const cache={};
 const file=g=>{const k=M[keyOf(g)];return k?'assets/items/'+k+'.png':null;};
 const img=src=>{let i=cache[src];if(!i){i=cache[src]=new Image();i.src=src;}return i;};
 const css=document.createElement('style');css.textContent='.pkemo{height:1.2em;width:1.2em;vertical-align:-.25em;image-rendering:pixelated;display:inline-block;pointer-events:none;margin:0 .05em}';
 (document.head||document.documentElement).appendChild(css);
 const SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,CANVAS:1,NOSCRIPT:1,OPTION:1,TITLE:1};
 const strip=s=>s.replace(RX,m=>KEEP.has(m[0])?m:'').replace(/ {2,}/g,' ');
 function conv(t){const p=t.parentNode;if(!p||SKIP[p.nodeName]||p.isContentEditable)return;const s=t.nodeValue;if(!s)return;RX.lastIndex=0;if(!RX.test(s))return;RX.lastIndex=0;
  const fr=document.createDocumentFragment();let last=0,m;
  while((m=RX.exec(s))){if(KEEP.has(m[0][0]))continue;if(m.index>last)fr.appendChild(document.createTextNode(s.slice(last,m.index)));
   const f=file(m[0]);if(f){const im=document.createElement('img');im.className='pkemo';im.src=f;im.alt='';im.draggable=false;fr.appendChild(im);}last=m.index+m[0].length;}
  if(last<s.length)fr.appendChild(document.createTextNode(s.slice(last)));p.replaceChild(fr,t);}
 function attrs(n){for(const a of ['title','aria-label','placeholder','alt']){const v=n.getAttribute&&n.getAttribute(a);if(v){RX.lastIndex=0;if(RX.test(v)){RX.lastIndex=0;n.setAttribute(a,strip(v).trim());}}}}
 function walk(n){if(n.nodeType===3){conv(n);return;}if(n.nodeType!==1||SKIP[n.nodeName])return;attrs(n);
  const w=document.createTreeWalker(n,4,null),a=[];let x;while((x=w.nextNode()))a.push(x);for(const t of a)conv(t);
  if(n.querySelectorAll)for(const e of n.querySelectorAll('[title],[aria-label],[placeholder],[alt]'))attrs(e);}
 let q=new Set(),sch=0;const flush=()=>{sch=0;const l=[...q];q=new Set();for(const n of l)if(n.isConnected)walk(n);};
 const add=n=>{q.add(n);if(!sch)sch=requestAnimationFrame(flush);};
 try{new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')add(m.target);else if(m.type==='attributes')add(m.target);else m.addedNodes.forEach(n=>{if(n.nodeType===1||n.nodeType===3)add(n);});}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder','alt']});}catch(e){}
 const boot=()=>{add(document.body||document.documentElement);if(document.title){RX.lastIndex=0;if(RX.test(document.title))document.title=strip(document.title).trim();}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
 // canvas: dibuja el icono en lugar del emoji
 const px=f=>{const m=/(\d+(?:\.\d+)?)px/.exec(f||'');return m?+m[1]:16;};
 function patch(name){const orig=CanvasRenderingContext2D.prototype[name];
  CanvasRenderingContext2D.prototype[name]=function(text,x,y,mw){if(typeof text!=='string'){return orig.apply(this,arguments);}RX.lastIndex=0;if(!RX.test(text))return orig.apply(this,arguments);RX.lastIndex=0;
   const parts=[];let last=0,m;while((m=RX.exec(text))){if(KEEP.has(m[0][0]))continue;if(m.index>last)parts.push(text.slice(last,m.index));const f=file(m[0]);if(f)parts.push({f});last=m.index+m[0].length;}if(last<text.length)parts.push(text.slice(last));
   const sz=px(this.font),al=this.textAlign;let tot=0;for(const p of parts)tot+=typeof p==='string'?this.measureText(p).width:sz;
   let cx=al==='center'?x-tot/2:(al==='right'||al==='end')?x-tot:x;this.save();this.textAlign='left';
   for(const p of parts){if(typeof p==='string'){orig.call(this,p,cx,y);cx+=this.measureText(p).width;}else{const im=img(p.f);if(name==='fillText'&&im.complete&&im.naturalWidth){const o=this.imageSmoothingEnabled;this.imageSmoothingEnabled=false;const bl=this.textBaseline,top=bl==='middle'?y-sz/2:bl==='top'||bl==='hanging'?y:y-sz*.85;this.drawImage(im,cx,top,sz,sz);this.imageSmoothingEnabled=o;}cx+=sz;}}
   this.restore();};}
 patch('fillText');patch('strokeText');
 window.pkEmojiStrip=strip;
})();
