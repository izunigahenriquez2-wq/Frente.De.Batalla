// V15 · Bazar del Puerto: 3 ofertas (una con 20 % de descuento), oferta limitada, rerolls crecientes,
// objetos fijables entre salas y vidas extra. Funciona en solitario, local y online (el host valida todo).
window.ECOS_SHOP15=function(A){
 'use strict';
 const I=window.RPG_ITEMS,L=window.ECOS_LOOT,$=id=>document.getElementById(id),esc=A.escape;
 const old={requestAction:A.requestAction,netAction:A.NET.callbacks.action,cleanActor:A.cleanActor,makePlayer:A.makePlayer};
 const BASE={c:30,m:36,r:72,l:200,u:480},RN={c:'Común',m:'Mágico',r:'Raro',l:'Legendario',u:'Único'};
 const rar=k=>(L&&I[k]?L.rarityOf(I[k]):'c'),host=()=>A.NET.role!=='client';
 const M=()=>A.g&&A.g.mw15;const I15={ico:(k,c)=>A.v15.ico(k,c)};
 const price=(k,mul=1)=>Math.round((BASE[rar(k)]||30)*2*(1+(A.g?A.g.floor:1)*.012)*mul*(A.v15.priceMul?A.v15.priceMul():1));
 const lifeCost=a=>Math.min(960,600+120*(a.lifeBuys||0));
 const rrCost=a=>(a.freeRR>0)?0:Math.min(400,75+25*((a.shop&&a.shop.rr)||0));
 const CONS={potion:25,ether:25};
 A.makePlayer=function(...x){const a=old.makePlayer.apply(this,x);a.lifeBuys=0;a.freeRR=0;return a;};
 A.cleanActor=function(a){const o=old.cleanActor.call(this,a);if(a.shop)o.shop=a.shop;o.lifeBuys=a.lifeBuys;o.freeRR=a.freeRR;return o;};

 // ---------- generación (host) ----------
 const roll=(a,min)=>A.lootRoll('shop',A.g.floor,{min,jobs:[a.job]}).key;
 function mk(a,min,mul){const k=roll(a,min);return{k,p:price(k,mul),dc:mul<1?Math.round((1-mul)*100):0,pin:false,taken:false};}
 function gen(a){const prev=a.shop||{},offers=[];
  for(let i=0;i<3;i++){const o=prev.offers&&prev.offers[i];offers.push(o&&o.pin&&!o.taken?o:mk(a,'m',i===2?.8:1));}
  a.shop={offers,lim:mk(a,'r',.65),rr:prev.rr||0};a.shop.lim.lim=true;}
 function reroll(a){const s=a.shop,c=rrCost(a);if((a.gold||0)<c){A.toast('Monedas insuficientes para rebarajar ('+c+').');return;}
  a.gold-=c;if(a.freeRR>0)a.freeRR--;s.rr++;
  s.offers=s.offers.map((o,i)=>o.pin&&!o.taken?o:mk(a,'m',i===2?.8:1));}
 function buyItem(a,o){if(!o||o.taken)return;if((a.gold||0)<o.p){A.toast('Monedas insuficientes.');return;}
  a.gold-=o.p;o.taken=true;o.pin=false;a.bag[o.k]=(a.bag[o.k]||0)+1;
  if(I[o.k].type==='gear'&&!a.gear.includes(o.k)&&a.gear.length<(window.ECOS_GEAR_MAX||3))A.equip(a,o.k);
  A.stats(a);A.fx('star',a.x,a.y,2,.5);A.toast(a.name+' compró '+I[o.k].name+'.');}
 const H=(a,arg)=>{const m=M();if(!a||!m||m.phase!=='backstage'||a.down||a.disconnected)return;if(!a.shop)gen(a);
  const [cmd,n]=String(arg).split(':'),s=a.shop,i=+n;
  if(cmd==='buy')buyItem(a,s.offers[i]);
  else if(cmd==='lim')buyItem(a,s.lim);
  else if(cmd==='pin'){const o=s.offers[i];if(o&&!o.taken)o.pin=!o.pin;}
  else if(cmd==='rr')reroll(a);
  else if(cmd==='cons'){const k=n,p=CONS[k];if(!p)return;if((a.gold||0)<p){A.toast('Monedas insuficientes.');return;}a.gold-=p;a.bag[k]=(a.bag[k]||0)+1;}
  else if(cmd==='life'){const c=lifeCost(a);if((a.lives||0)>=3){A.toast('Ya tienes el máximo de vidas.');return;}if((a.gold||0)<c){A.toast('Monedas insuficientes ('+c+').');return;}a.gold-=c;a.lives=(a.lives||0)+1;a.lifeBuys=(a.lifeBuys||0)+1;A.fx('star',a.x,a.y,3,.7);A.toast(a.name+' compró una vida extra.');}
  else if(A.v15.cmds&&A.v15.cmds[cmd])A.v15.cmds[cmd](a,n);
  else if(cmd==='ready'){m.ready=m.ready||{};m.ready[a.pid]=!m.ready[a.pid];}
 };
 A.requestAction=function(type,key){if(type==='shop15'){const [pid,arg]=String(key).split('|');if(A.NET.role==='client')A.NET.action(type,key);else H(A.players.find(p=>p.pid===pid)||A.me(),arg);return;}return old.requestAction.call(this,type,key);};
 A.NET.callbacks.action=(pid,type,key)=>{if(type==='shop15'){const [,arg]=String(key).split('|');return H(A.players.find(a=>a.pid===pid),arg);}return old.netAction?old.netAction(pid,type,key):undefined;};

 // ---------- ganchos de Midway ----------
 A.v15.hooks.backstage=function(m){m.ready={};for(const a of A.players)if(!a.disconnected)gen(a);};
 A.v15.hooks.allReady=function(m){const ps=A.players.filter(a=>!a.disconnected);return ps.length>0&&ps.every(a=>m.ready&&m.ready[a.pid]);};

 // ---------- interfaz ----------
 const css=document.createElement('style');css.textContent=`#shop15{position:absolute;left:14px;top:292px;width:310px;z-index:7;background:#0b1c2af0;border:1px solid #9ebba466;border-radius:10px;padding:8px 10px 10px;color:#e8eee8;font:600 12.5px system-ui,sans-serif;box-shadow:0 6px 24px #0009}
 #shop15 .hd{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px}#shop15 .hd b{letter-spacing:.08em;font-size:11px;color:#e4c68b}#shop15 .gold{color:#ffd86b}
 #shop15 .row{display:flex;gap:4px;margin-bottom:4px}#shop15 button{font:inherit;color:inherit;background:#17323f;border:1px solid #9ebba444;border-radius:6px;padding:5px 7px;cursor:pointer;text-align:left}
 #shop15 button:hover:not(:disabled){background:#21475a}#shop15 button:disabled{opacity:.45;cursor:default}#shop15 .buy{flex:1;display:flex;align-items:center;gap:6px;min-width:0}
 #shop15 .buy .nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#shop15 .pr{color:#ffd86b;white-space:nowrap}#shop15 .dc{color:#8cf2a0;font-size:11px}
 #shop15 .pin{width:30px;text-align:center;padding:5px 0}#shop15 .pin.on{background:#6b5a1d}#shop15 .lim{border-color:#e4c68b99}
 #shop15 .r-m .nm{color:#8fd1ff}#shop15 .r-r .nm{color:#d6a8ff}#shop15 .r-l .nm{color:#ffb35c}#shop15 .r-u .nm{color:#ff7a7a}
 #shop15 .sm{font-size:11.5px;flex:1;text-align:center}#shop15 .ready{flex:1;background:#245b3a}#shop15 .ready.on{background:#2f8a52}
 #shop15 .tabs{display:flex;gap:4px;margin-bottom:6px}#shop15 .tabs button{flex:1;text-align:center}#shop15 .tabs .sel{background:#2d5a6f}
 #shop15 .ic{width:22px;height:22px;flex:none;display:flex;align-items:center;justify-content:center}
 #shop15min{position:absolute;left:14px;top:292px;z-index:7;background:#0b1c2af0;border:1px solid #9ebba466;border-radius:8px;color:#e4c68b;font:700 12px system-ui;padding:6px 10px;cursor:pointer}`;document.head.appendChild(css);
 let box=null,mini=null,open=true,sel=null,lastSig='',lastPhase='';
 function mount(){const gv=$('gameview');if(!gv)return false;if(!box||!box.isConnected){box=document.createElement('div');box.id='shop15';box.style.display='none';gv.appendChild(box);
  box.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault();});box.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b||b.disabled)return;const c=b.dataset.c;if(c==='close'){open=false;lastSig='';return;}if(c.startsWith('tab:')){sel=c.slice(4);lastSig='';return;}A.requestAction('shop15',(shopper()||{}).pid+'|'+c);});
  mini=document.createElement('button');mini.id='shop15min';mini.textContent='Bazar';mini.style.display='none';mini.onmousedown=e=>e.preventDefault();mini.onclick=()=>{open=true;lastSig='';};gv.appendChild(mini);}return true;}
 const shopper=()=>{if(A.localMode==='local'){return A.players.find(p=>p.pid===sel&&!p.disconnected)||A.players.find(p=>!p.disconnected);}return A.me();};
 const rowItem=(o,cmd,i,a,extra='')=>{const k=o.k,r=rar(k),can=!o.taken&&(a.gold||0)>=o.p;
  return `<div class="row"><button class="buy r-${r} ${extra}" data-c="${cmd}${i==null?'':':'+i}" ${o.taken||!can?'disabled':''} title="${esc((I[k].desc||'')+' · '+(RN[r]||''))}"><span class="ic">${A.iconTag?A.iconTag(k):''}</span><span class="nm">${esc(I[k].name)}</span>${o.dc?`<span class="dc">-${o.dc}%</span>`:''}<span class="pr">${o.taken?'Vendido':o.p}</span></button>${o.lim?'':`<button class="pin ${o.pin?'on':''}" data-c="pin:${i}" title="Fijar: la oferta se queda para el próximo bazar" ${o.taken?'disabled':''}>Fijar</button>`}</div>`;};
 function render(){if(!mount())return;const m=M(),show=A.state==='play'&&m&&m.phase==='backstage'&&!A.uiMode;
  if(!show){box.style.display='none';mini.style.display='none';if(lastPhase==='backstage'){open=true;lastSig='';}lastPhase=m?m.phase:'';return;}
  lastPhase='backstage';const a=shopper();if(!a){box.style.display='none';return;}
  const sig=JSON.stringify([open,a.pid,a.gold|0,a.lives,a.augBuys,(a.pq||[]).length,a.shop,m.ready,m.t>0&&Math.ceil(m.t),A.players.map(p=>p.pid+p.disconnected)]);if(sig===lastSig)return;lastSig=sig;
  if(!open){box.style.display='none';mini.style.display='block';return;}mini.style.display='none';box.style.display='block';
  const s=a.shop;if(!s){box.innerHTML='<div class="hd"><b>BAZAR DEL PUERTO</b></div><div class="sm">Preparando ofertas…</div>';return;}
  const ps=A.players.filter(p=>!p.disconnected),nReady=ps.filter(p=>m.ready&&m.ready[p.pid]).length,rc=rrCost(a),lc=lifeCost(a);
  const tabs=A.localMode==='local'&&ps.length>1?`<div class="tabs">${ps.map(p=>`<button data-c="tab:${p.pid}" class="${p.pid===a.pid?'sel':''}">${esc(p.name)} · ${Math.floor(p.gold||0)}</button>`).join('')}</div>`:'';
  box.innerHTML=`<div class="hd"><b>BAZAR DEL PUERTO</b><span class="gold">${Math.floor(a.gold||0)}${I15.ico('coin_p')}</span><button data-c="close" style="padding:2px 7px">×</button></div>${tabs}
  ${s.offers.map((o,i)=>rowItem(o,'buy',i,a)).join('')}
  ${rowItem(s.lim,'lim',null,a,'lim')}<div class="row" style="margin-top:-2px"><span class="sm" style="color:#e4c68b;text-align:left">${I15.ico('falling_star')} Oferta limitada: solo en este Puerto</span></div>
  <div class="row"><button class="sm" data-c="rr" ${(a.gold||0)<rc?'disabled':''}>Rebarajar · ${rc?rc+I15.ico('coin_p'):'gratis'}</button><button class="sm" data-c="life" ${(a.lives||0)>=3||(a.gold||0)<lc?'disabled':''}>${I15.ico('revive')} Vida · ${(a.lives||0)>=3?'máx.':lc}</button></div>
  <div class="row"><button class="sm" data-c="cons:potion" ${(a.gold||0)<CONS.potion?'disabled':''}>${I15.ico('potion')} Poción · ${CONS.potion}</button><button class="sm" data-c="cons:ether" ${(a.gold||0)<CONS.ether?'disabled':''}>${I15.ico('ether')} Éter · ${CONS.ether}</button></div>
  ${A.v15.shopRow?A.v15.shopRow(a):''}
  <div class="row"><button class="ready ${m.ready&&m.ready[a.pid]?'on':''}" data-c="ready" style="text-align:center">${m.ready&&m.ready[a.pid]?'Tripulante listo':'¡Zarpar a la siguiente sala!'} (${nReady}/${ps.length})</button></div>`;}
 setInterval(render,150);
};
