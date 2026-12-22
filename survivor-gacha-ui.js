/* Ecos Survivor — máquina gacha: cápsulas que se mezclan, palanca, caída, brillo según rareza, apertura con rayos y confeti, revelado del Pokémon,
   tirada x10, colección y tabla de probabilidades. Solo usa monedas del juego. */
(function(){
const X=window.SVUIX,SG=window.SVGA,SP=window.SV_SP,TAU=Math.PI*2;
const SVGX=window.SVGX={};
const css=document.createElement('style');css.textContent=`
.gx{max-width:860px}.gxm{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;align-items:flex-start}
.gxStage{position:relative;width:320px;max-width:100%;height:400px;border-radius:12px;background:radial-gradient(ellipse at 50% 30%,#2b4a5a,#0f1c26 75%);border:2px solid #355a63;overflow:hidden}
.gxStage canvas{width:100%;height:100%;display:block}
.gxrev{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:4px;pointer-events:none;text-align:center}
.gxrev.on{display:flex;pointer-events:auto;cursor:pointer}
.gxrev .spr{filter:brightness(0);animation:gxsil 1.1s .15s forwards;transform:scale(.4);opacity:0;--tc:#fff}
.gxrev .spr.go{animation:gxpop 1.2s .05s forwards}
@keyframes gxpop{0%{transform:scale(.3) translateY(40px);opacity:0;filter:brightness(0)}35%{transform:scale(1.25) translateY(-14px);opacity:1;filter:brightness(0) drop-shadow(0 0 12px var(--tc))}60%{transform:scale(1.25) translateY(-14px);filter:brightness(3) drop-shadow(0 0 22px var(--tc))}100%{transform:scale(1.6) translateY(-6px);opacity:1;filter:brightness(1) drop-shadow(0 0 12px var(--tc))}}
.gxrev .spr .th{display:block}
.gxn{font:900 22px Nunito,sans-serif;color:#fff;text-shadow:0 2px 0 #000;opacity:0;animation:gxfade .5s .9s forwards;margin-top:38px}
.gxs{font-size:20px;letter-spacing:3px;opacity:0;animation:gxfade .5s 1.05s forwards}
.gxb{display:inline-block;padding:3px 12px;border-radius:99px;font:900 13px Nunito,sans-serif;opacity:0;animation:gxfade .5s 1.2s forwards}
.gxb.new{background:#ffd34a;color:#3a2600}.gxb.dup{background:#2a5560;color:#cfe}
.gxtap{font:800 11px Nunito,sans-serif;color:#b8cdc6;opacity:0;animation:gxfade .5s 1.6s forwards}
@keyframes gxfade{to{opacity:1}}
.gxR{flex:1 1 220px;min-width:220px;text-align:left}
.gxinfo{background:#10202a;border:1px solid #355a63;border-radius:10px;padding:8px 10px;font:700 12.5px Nunito,sans-serif;color:#cfe4dc}
.gxinfo b{color:#ffd34a}.gxbar{height:7px;background:#0a141c;border-radius:4px;overflow:hidden;margin:2px 0 6px}.gxbar i{display:block;height:100%}
.gxres{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:12px}
.gxc{border:2px solid var(--tc);border-radius:10px;background:#10202a;padding:6px 2px;text-align:center;font:800 11px Nunito,sans-serif;color:#fff;animation:gxcard .35s both;box-shadow:0 0 12px -3px var(--tc)}
.gxc .st{color:var(--tc);letter-spacing:1px}.gxc small{display:block;color:#9bb}
@keyframes gxcard{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}
.gxcol{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px;margin-top:8px}
.gxcol .c{border:2px solid var(--tc);border-radius:8px;background:#10202a;padding:3px;text-align:center;font:700 9.5px Nunito,sans-serif;color:#cfe4dc}
.gxcol .c.no .th{filter:brightness(0);opacity:.4}.gxcol .c.no b{color:#567}
.gxtbl{width:100%;border-collapse:collapse;font:700 12.5px Nunito,sans-serif;color:#dfeee8;margin:6px 0}.gxtbl td,.gxtbl th{padding:5px 6px;border-bottom:1px solid #2c4a52;text-align:left}
.gxnames{font:600 10.5px Nunito,sans-serif;color:#9fb5ae;line-height:1.35;text-align:left;margin:2px 0 8px}
`;document.head.appendChild(css);

let cv,cx,raf=0,alive=false,busy=false,skip=false;
const A={state:'idle',t:0,mixT:0,crank:0,shake:0,cap:null,tier:0,parts:[],rays:0,flash:0,caps:[],coin:null};
const PAL=[['#e8453c','#fff'],['#3c8ae8','#fff'],['#f2c230','#fff'],['#8a5ad6','#fff'],['#3cc47a','#fff'],['#ff7fd6','#fff']];
function initCaps(){A.caps=[];for(let i=0;i<15;i++){const p=PAL[i%PAL.length];A.caps.push({x:130+Math.random()*60,y:100+Math.random()*80,vx:0,vy:0,r:16,c:p,a:Math.random()*TAU,w:0})}}
const wait=ms=>new Promise(r=>setTimeout(r,skip?Math.min(ms,40):ms));
const T=t=>SG.TIERS[t];

/* ---------- dibujo ---------- */
function cap(x,y,r,c,a,open){cx.save();cx.translate(x,y);cx.rotate(a);
 const half=(top)=>{cx.beginPath();cx.arc(0,0,r,top?Math.PI:0,top?TAU:Math.PI);cx.closePath();cx.fillStyle=top?c[0]:c[1];cx.fill()};
 half(true);half(false);cx.strokeStyle='#1a1018';cx.lineWidth=2;cx.beginPath();cx.arc(0,0,r,0,TAU);cx.stroke();cx.beginPath();cx.moveTo(-r,0);cx.lineTo(r,0);cx.stroke();
 cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,r*.26,0,TAU);cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();cx.ellipse(-r*.4,-r*.5,r*.22,r*.12,-.6,0,TAU);cx.fill();cx.restore()}
function physics(dt){const C=A.caps,cx0=160,cy0=150,R=108;
 for(const c of C){c.vy+=620*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=c.w*dt;c.vx*=Math.pow(.6,dt);c.w*=Math.pow(.5,dt);
  const dx=c.x-cx0,dy=c.y-cy0,d=Math.hypot(dx,dy);if(d+c.r>R){const nx=dx/d,ny=dy/d,vn=c.vx*nx+c.vy*ny;c.x=cx0+nx*(R-c.r);c.y=cy0+ny*(R-c.r);if(vn>0){c.vx-=1.6*vn*nx;c.vy-=1.6*vn*ny;c.w+=vn*.02*(nx>0?1:-1)}}}
 for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=C[i],b=C[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;if(d<m&&d>.01){const nx=dx/d,ny=dy/d,o=(m-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){a.vx+=nx*rv*.9;a.vy+=ny*rv*.9;b.vx-=nx*rv*.9;b.vy-=ny*rv*.9}}}
 if(A.state==='mix'){A.mixT-=dt;if(Math.random()<dt*14){const c=C[(Math.random()*C.length)|0];c.vx+=(Math.random()-.5)*620;c.vy-=300+Math.random()*340;c.w+=(Math.random()-.5)*14}A.shake=3;if(A.mixT<=0)A.state='idle'}
 else A.shake*=.9}
function spark(x,y,col,n,spd,life,g){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=spd*(.3+Math.random());A.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-spd*.2,t:0,l:life*(.6+Math.random()*.8),c:col,s:2+Math.random()*3,g:g||260,k:Math.random()<.4?'star':'sq',a:Math.random()*TAU})}}
function draw(dt){A.t+=dt;if(A.flash>0)A.flash=Math.max(0,A.flash-dt*2);
 cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,320,400);
 const sx=(Math.random()-.5)*A.shake,sy=(Math.random()-.5)*A.shake;cx.translate(sx,sy);
 /* base de la máquina */
 const g=cx.createLinearGradient(0,250,0,390);g.addColorStop(0,'#e0453a');g.addColorStop(1,'#a8281f');cx.fillStyle=g;cx.beginPath();cx.roundRect?cx.roundRect(62,252,196,138,[10,10,18,18]):cx.rect(62,252,196,138);cx.fill();cx.strokeStyle='#1a1018';cx.lineWidth=3;cx.stroke();
 cx.fillStyle='#f4f4f4';cx.fillRect(62,296,196,12);cx.strokeStyle='#1a1018';cx.lineWidth=3;cx.strokeRect(62,296,196,12);
 /* ranura de moneda */
 cx.fillStyle='#1a1018';cx.fillRect(84,270,34,8);cx.fillStyle='#ffd34a';cx.font='800 10px Nunito,sans-serif';cx.textAlign='center';cx.fillText('MONEDA',101,291);
 /* palanca */
 cx.save();cx.translate(160,302);cx.rotate(A.crank);cx.fillStyle='#2a1a22';cx.beginPath();cx.arc(0,0,24,0,TAU);cx.fill();cx.fillStyle='#ffd34a';cx.fillRect(-4,-30,8,34);cx.beginPath();cx.arc(0,-30,9,0,TAU);cx.fill();cx.strokeStyle='#1a1018';cx.lineWidth=2;cx.stroke();cx.fillStyle='#f4f4f4';cx.beginPath();cx.arc(0,0,9,0,TAU);cx.fill();cx.stroke();cx.restore();
 /* bandeja */
 cx.fillStyle='#14202a';cx.beginPath();cx.roundRect?cx.roundRect(112,340,96,42,8):cx.rect(112,340,96,42);cx.fill();cx.strokeStyle='#1a1018';cx.lineWidth=3;cx.stroke();
 /* cúpula de cristal con cápsulas */
 cx.fillStyle='rgba(180,230,255,.14)';cx.beginPath();cx.arc(160,150,116,0,TAU);cx.fill();
 physics(dt);for(const c of A.caps)cap(c.x,c.y,c.r,c.c,c.a);
 cx.strokeStyle='rgba(220,245,255,.75)';cx.lineWidth=5;cx.beginPath();cx.arc(160,150,116,0,TAU);cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=6;cx.lineCap='round';cx.beginPath();cx.arc(160,150,98,Math.PI*1.12,Math.PI*1.38);cx.stroke();
 cx.fillStyle='#c9d4da';cx.fillRect(116,262,88,12);cx.strokeStyle='#1a1018';cx.lineWidth=2;cx.strokeRect(116,262,88,12);
 /* moneda volando */
 if(A.coin){const c=A.coin;c.t+=dt;const k=Math.min(1,c.t/.45);const x=c.x0+(101-c.x0)*k,y=c.y0+(274-c.y0)*k-Math.sin(k*Math.PI)*50;cx.fillStyle='#ffd34a';cx.strokeStyle='#8a5a00';cx.lineWidth=2;cx.save();cx.translate(x,y);cx.scale(Math.cos(c.t*18),1);cx.beginPath();cx.arc(0,0,10,0,TAU);cx.fill();cx.stroke();cx.restore();if(k>=1)A.coin=null}
 /* cápsula que cae y brilla */
 const q=A.cap;if(q){
  if(q.st==='fall'){q.vy+=900*dt;q.y+=q.vy*dt;q.r=Math.min(26,q.r+dt*30);if(q.y>=352){q.y=352;q.vy=-q.vy*.38;q.b++;A.shake=4;X.beep(120,.08,.05,'sine',-40);if(q.b>=3||Math.abs(q.vy)<60){q.st='rest';q.vy=0;q.rest=0}}}
  else if(q.st==='rest')q.rest+=dt;
  const tc=T(A.tier).c,pu=.6+.4*Math.sin(A.t*8);
  if(q.st==='rest'||q.st==='fall'){const gl=q.st==='rest'?Math.min(1,q.rest*2):0;
   if(gl>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=gl*(.5+.3*pu);cx.fillStyle=tc;cx.beginPath();cx.arc(q.x,q.y,q.r*(2+A.tier*.5+.3*pu),0,TAU);cx.fill();cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
    for(let i=0;i<A.tier+1;i++){if(Math.random()<dt*10)spark(q.x,q.y-6,tc,1,60+A.tier*20,.7,-30)}}
   cap(q.x,q.y,q.r,q.c,Math.sin(A.t*6)*(q.st==='rest'?.12*(1+A.tier*.4):0))}
  else if(q.st==='crack'){q.t+=dt;const e=Math.min(1,q.t/.5);
   for(const h of [0,1]){cx.save();cx.translate(q.x+(h?10:-10)*e*2,q.y+(h?1:-1)*(-e*50+e*e*120));cx.rotate((h?1:-1)*e*3);cx.globalAlpha=1-e;cx.beginPath();cx.arc(0,0,q.r,h?0:Math.PI,h?Math.PI:TAU);cx.closePath();cx.fillStyle=h?'#fff':q.c[0];cx.fill();cx.strokeStyle='#1a1018';cx.lineWidth=2;cx.stroke();cx.restore()}
   cx.globalAlpha=1}}
 /* rayos de luz */
 if(A.rays>0){A.rays=Math.max(0,A.rays-dt*.6);const tc=T(A.tier).c;cx.save();cx.translate(160,300);cx.globalCompositeOperation='lighter';cx.fillStyle=tc;cx.globalAlpha=Math.min(.5,A.rays*.7);
  const n=10+A.tier*4;for(let i=0;i<n;i++){const a=A.t*.7+i*TAU/n;cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(a-.07)*420,Math.sin(a-.07)*420);cx.lineTo(Math.cos(a+.07)*420,Math.sin(a+.07)*420);cx.closePath();cx.fill()}cx.restore();cx.globalAlpha=1}
 /* partículas */
 for(let i=A.parts.length-1;i>=0;i--){const p=A.parts[i];p.t+=dt;if(p.t>=p.l){A.parts.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=dt*6;const a=1-p.t/p.l;cx.globalAlpha=a;cx.fillStyle=p.c;
  if(p.k==='star'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.beginPath();for(let k=0;k<8;k++){const r=k%2?p.s*.5:p.s*1.6,an=k*Math.PI/4;cx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}cx.closePath();cx.fill();cx.restore()}else cx.fillRect(p.x,p.y,p.s,p.s)}
 cx.globalAlpha=1;
 if(A.flash>0){cx.setTransform(1,0,0,1,0,0);cx.fillStyle='rgba(255,255,255,'+Math.min(1,A.flash)+')';cx.fillRect(0,0,320,400)}}
function loop(ts){if(!alive)return;raf=requestAnimationFrame(loop);const dt=Math.min(.05,(ts-(loop.l||ts))/1000);loop.l=ts;if(cx)draw(dt)}

/* ---------- secuencia de una tirada ---------- */
function mixSound(){for(let i=0;i<7;i++)setTimeout(()=>X.noise(.05,.05,1800+Math.random()*900),i*130)}
async function animOne(r,opts){opts=opts||{};const fast=!!opts.fast,tc=T(r.tier).c;
 A.tier=r.tier;A.coin={t:0,x0:40,y0:230};X.beep(900,.07,.04,'triangle',300);await wait(fast?140:480);X.beep(1300,.06,.04,'triangle',-100);
 A.state='mix';A.mixT=fast?.45:1.5;mixSound();const t0=performance.now();const spin=()=>{A.crank+=.25;if(A.state==='mix')requestAnimationFrame(spin)};spin();
 await wait(fast?420:1500);
 const p=PAL[(Math.random()*PAL.length)|0];A.cap={x:160,y:268,vy:0,r:17,c:p,st:'fall',b:0,t:0};A.caps.pop();X.beep(220,.12,.05,'square',-120);
 await wait(fast?480:1250);
 /* la cápsula brilla del color de la rareza antes de abrirse (pista) */
 if(r.tier>=2)X.beep(r.tier===3?880:660,.18,.05,'triangle',200);
 if(!opts.tap)await wait(fast?(r.tier>=2?500:220):(r.tier>=2?1300:800));else await new Promise(res=>{const f=()=>{cv.removeEventListener('pointerdown',f);res()};cv.addEventListener('pointerdown',f);setTimeout(f,2600)});
 /* apertura */
 A.cap.st='crack';A.cap.t=0;A.flash=r.tier===3?1.4:.9;A.rays=1.2;spark(160,340,tc,18+r.tier*22,260+r.tier*60,.9+r.tier*.2);spark(160,340,'#ffffff',10,200,.6);A.shake=r.tier===3?10:5;
 jingle(r.tier);X.cry(r.dex);await wait(fast?220:450);
 const rev=document.getElementById('gxrev');if(!fast){rev.style.setProperty('--tc',tc);
  rev.innerHTML=SVI.html(`<div class="spr go" style="--tc:${tc}">${X.thumb(r.dex,64)}</div><div class="gxn">${SP[r.dex][0]}</div><div class="gxs" style="color:${tc}">${'★'.repeat(T(r.tier).star)}</div><div class="gxb ${r.isNew?'new':'dup'}">${r.isNew?'¡NUEVO!':'Repetido · +'+r.refund+' monedas'}</div><div>${X.chips(SP[r.dex][1])}</div><div class="gxtap">toca para continuar</div>`);rev.classList.add('on')
  await new Promise(res=>{const f=()=>{rev.removeEventListener('pointerdown',f);res()};rev.addEventListener('pointerdown',f);setTimeout(()=>{if(skip)f()},50);if(!opts.noAuto)setTimeout(f,6000)});
  rev.classList.remove('on');rev.innerHTML=''}
 A.cap=null;A.rays=0;A.state='idle';if(A.caps.length<15)A.caps.push({x:160,y:60,vx:0,vy:0,r:16,c:PAL[(Math.random()*PAL.length)|0],a:0,w:0})}
function jingle(t){const n=[[523,659],[523,659,784],[523,659,784,1047],[523,659,784,1047,1319,1568]][t];n.forEach((f,i)=>setTimeout(()=>X.beep(f,.18,.05,t===3?'square':'triangle',40),i*90));if(t>=2)X.noise(.3,.05,3000)}

/* ---------- interfaz ---------- */
function info(){const s=X.S(),g=s.gacha||(s.gacha={pe:0,pl:0,total:0}),r=SG.rates(g);
 const el=document.getElementById('gxinfo');if(!el)return;
 el.innerHTML=`Probabilidad de la <b>próxima</b> tirada:<br>${SG.TIERS.map((t,i)=>`<span style="color:${t.c}">${t.n} ${(r[i]*100).toFixed(1)}%</span>`).join(' · ')}
 <div style="margin-top:6px">Épico o mejor garantizado en <b>${Math.max(1,SG.HARD_E-g.pe)}</b> tiradas</div><div class="gxbar"><i style="width:${Math.min(100,g.pe/SG.HARD_E*100)}%;background:#c77dff"></i></div>
 Legendario garantizado en <b>${Math.max(1,SG.HARD_L-g.pl)}</b> tiradas<div class="gxbar"><i style="width:${Math.min(100,g.pl/SG.HARD_L*100)}%;background:#ffd34a"></i></div>
 Colección: <b>${SG.owned(s)}/${SG.total}</b> · tiradas totales: ${g.total}`;
 document.getElementById('gxc').innerHTML=SVI.html(':n_coin_p: '+s.coins+' monedas');X.refresh();
 for(const [id,n,c] of [['gx1',1,SG.COST],['gx10',10,SG.COST10]]){const b=document.getElementById(id);if(b){b.className='btn '+(n===1?'big':'')+(s.coins<c?' dis':'');b.disabled=busy}}}
async function pull(n){if(busy)return;const s=X.S();if(s.coins<(n===10?SG.COST10:SG.COST)){X.toast2('No tienes suficientes monedas');return}
 busy=true;skip=false;const out=SG.buy(s,n);SVG.persist();info();document.getElementById('gxres').innerHTML='';
 const sk=document.getElementById('gxskip');sk.style.display='block';
 if(n===1)await animOne(out[0],{tap:false});
 else{for(const r of out){if(skip)break;await animOne(r,{fast:true})}
  A.cap=null;A.state='idle'}
 sk.style.display='none';
 if(n===10){const best=Math.max(...out.map(r=>r.tier));if(best>=2){A.tier=best;A.flash=.8;A.rays=1;jingle(best)}}
 document.getElementById('gxres').innerHTML=SVI.html(out.map((r,i)=>`<div class="gxc" style="--tc:${T(r.tier).c};animation-delay:${i*70}ms">${X.thumb(r.dex,48)}<div>${SP[r.dex][0]}</div><div class="st">${'★'.repeat(T(r.tier).star)}</div><small>${r.isNew?'¡NUEVO!':'+'+r.refund+' :n_coin_p:'}</small></div>`).join(''));
 X.refresh();busy=false;info()}
SVGX.pull=pull;
SVGX.skip=()=>{skip=true};
SVGX.open=function(){const s=X.S();
 X.ov(`<div class="panel gx"><h2>Máquina Gacha</h2><div class="coins" id="gxc"></div>
 <div class="gxm"><div class="gxL"><div class="gxStage"><canvas id="gxcv" width="320" height="400"></canvas><div class="gxrev" id="gxrev"></div></div><button class="btn ghost" id="gxskip" style="display:none" onclick="SVGX.skip()">Saltar animación</button></div>
 <div class="gxR"><div class="gxinfo" id="gxinfo"></div>
  <button class="btn big" id="gx1" onclick="SVGX.pull(1)">Tirar ×1 · ${SG.COST} :n_coin_p:</button><button class="btn" id="gx10" onclick="SVGX.pull(10)">Tirar ×10 · ${SG.COST10} :n_coin_p: <small>(1 Raro seguro)</small></button>
  <div class="row"><button class="btn ghost" onclick="SVGX.coll()">Colección</button><button class="btn ghost" onclick="SVGX.odds()">Probabilidades</button></div>
  <button class="btn ghost" onclick="SVGX.close()">Volver</button>
  <p class="gxnames" style="margin-top:8px">Ganas monedas jugando. Los iniciales de Kanto, Pikachu y Eevee ya son tuyos; el resto de Pokémon de Kanto se consigue aquí. Los repetidos te devuelven monedas.</p></div></div>
 <div class="gxres" id="gxres"></div></div>`,'scroll');
 cv=document.getElementById('gxcv');cx=cv.getContext('2d');initCaps();A.state='idle';A.cap=null;A.parts.length=0;A.rays=0;A.flash=0;alive=true;busy=false;loop.l=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);info()};
SVGX.close=function(){alive=false;cancelAnimationFrame(raf);skip=true;busy=false;X.back()};
SVGX.coll=function(){alive=false;cancelAnimationFrame(raf);const s=X.S();let h=`<div class="panel gx"><h2>Colección Kanto</h2><div class="coins">${SG.owned(s)} / ${SG.total}</div><div class="gxcol">`;
 for(let d=1;d<=151;d++){if(!SP[d])continue;const own=!!s.owned[d],t=SG.FREE.includes(d)?0:SG.tierOf(d);h+=`<div class="c ${own?'':'no'}" style="--tc:${own?T(t).c:'#355a63'}">${X.thumb(d,40)}<div><b>${own?SP[d][0]:'???'}</b></div></div>`}
 X.ov(h+`</div><button class="btn" onclick="SVGX.open()">Volver a la máquina</button></div>`,'scroll')};
SVGX.odds=function(){alive=false;cancelAnimationFrame(raf);let h=`<div class="panel gx"><h2>Probabilidades</h2><p class="gxnames">Tasas base por tirada. Con la garantía suave suben cuanto más tiempo pasas sin un Épico o Legendario, hasta la garantía dura. La 10ª tirada del paquete ×10 es siempre Raro o mejor.</p>
 <table class="gxtbl"><tr><th>Rareza</th><th>Base</th><th>Pokémon</th><th>Repetido</th></tr>${SG.TIERS.map((t,i)=>`<tr><td style="color:${t.c}">${'★'.repeat(t.star)} ${t.n}</td><td>${(t.base*100).toFixed(1)}%</td><td>${SG.pool[i].length}</td><td>+${t.refund} :n_coin_p:</td></tr>`).join('')}</table>
 <p class="gxnames">Garantías: Épico o mejor a más tardar en la tirada <b>${SG.HARD_E}</b> (sube desde la ${SG.SOFT_E}) · Legendario a más tardar en la <b>${SG.HARD_L}</b> (sube desde la ${SG.SOFT_L}). Cada Pokémon dentro de su rareza tiene la misma probabilidad.</p>`;
 SG.TIERS.forEach((t,i)=>{h+=`<div style="text-align:left;color:${t.c};font:900 13px Nunito,sans-serif">${t.n}</div><div class="gxnames">${SG.pool[i].map(d=>SP[d][0]).join(', ')}</div>`});
 X.ov(h+`<button class="btn" onclick="SVGX.open()">Volver a la máquina</button></div>`,'scroll')};
})();
