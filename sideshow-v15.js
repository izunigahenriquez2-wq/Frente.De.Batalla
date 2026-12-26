// V15 · Sideshows: minijuegos cooperativos entre actos.
//  Sala 5  · «Lluvia de Monedas»: recoge monedas y esquiva los cohetes.
//  Sala 10 · «Juego de las Copas»: sigue la copa con el premio y párate sobre ella.
window.ECOS_SIDESHOW15=function(A){
 'use strict';
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),M=()=>A.g&&A.g.mw15,host=()=>A.NET.role!=='client';
 const alive=()=>A.players.filter(a=>!a.down&&!a.disconnected);
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const old={render:A.render};
 const nP=()=>Math.max(1,A.players.filter(a=>!a.disconnected).length);

 // ---------- inicio ----------
 A.v15.hooks.ssStart=function(m){
  for(const a of A.players){if(a.disconnected)continue;a.down=false;a.respawn=0;a.hp=a.max;a.inv=999;}
  m.ssGold=0;m.ssStars=0;
  if(m.room<=5)startCoins(m);else startCups(m);
  A.toast(m.ss.g==='coins'?'SIDESHOW · ¡Lluvia de Monedas! Recoge monedas, esquiva los cohetes.':'SIDESHOW · ¡Juego de las Copas! Sigue la copa con el premio.');};
 A.v15.hooks.ssStep=function(m,dt){const s=m.ss;if(!s)return true;for(const a of A.players)if(!a.disconnected)a.inv=Math.max(a.inv||0,.5);
  const done=s.g==='coins'?coinsStep(m,dt):cupsStep(m,dt);
  if(done){for(const a of A.players)if(!a.disconnected)a.inv=1.5;m.ss=null;}return done;};

 // ---------- Lluvia de Monedas ----------
 function startCoins(m){m.ss={g:'coins',coins:[],rk:[],bo:[],n:0,t:42,big:'42',msg:'Monedas: 0',cT:0,rT:2.2,lost:0};}
 function spot(){for(let i=0;i<30;i++){const x=rnd(6,50)*48,y=rnd(6,34)*48;if(A.v15.tileOk(x,y))return[Math.round(x),Math.round(y)];}const c=A.g.spawn;return[Math.round(c.x),Math.round(c.y)];}
 function coinsStep(m,dt){const s=m.ss,ps=alive();s.t-=dt;
  // monedas
  s.cT-=dt;if(s.cT<=0&&s.coins.length<12+nP()*2){s.cT=.45;s.coins.push(spot());}
  for(let i=s.coins.length-1;i>=0;i--){const c=s.coins[i];for(const p of ps){if(Math.hypot(p.x-c[0],p.y-c[1])<40){s.coins.splice(i,1);s.n++;A.fx('star',c[0],c[1],1,.25);break;}}}
  // cohetes
  const prog=1-s.t/42;s.rT-=dt;if(s.rT<=0&&s.t>2){s.rT=Math.max(.45,1.15-prog*.7)/Math.max(1,nP()*.6);
   const tg=ps.length&&Math.random()<.65?ps[Math.floor(Math.random()*ps.length)]:null,pos=tg?[Math.round(tg.x+tg.vx*.4),Math.round(tg.y+tg.vy*.4)]:spot();
   s.rk.push({x:pos[0],y:pos[1],a:0,tel:Math.max(.8,1.25-prog*.4)});}
  for(let i=s.rk.length-1;i>=0;i--){const r=s.rk[i];r.a+=dt;if(r.a>=r.tel){s.rk.splice(i,1);s.bo.push({x:r.x,y:r.y,a:0});A.fx('smash',r.x,r.y,2,.5);
    for(const p of ps){if(Math.hypot(p.x-r.x,p.y-r.y)<90){const loss=Math.min(s.n,Math.max(2,Math.round(s.n*.08)));s.n-=loss;s.lost+=loss;A.toast(p.name+' recibió un cohete: −'+loss+' monedas');
      const d=Math.hypot(p.x-r.x,p.y-r.y)||1,nx=p.x+(p.x-r.x)/d*80,ny=p.y+(p.y-r.y)/d*80;if(A.v15.tileOk(nx,ny)){p.x=nx;p.y=ny;}}}}}
  for(let i=s.bo.length-1;i>=0;i--){s.bo[i].a+=dt;if(s.bo[i].a>.45)s.bo.splice(i,1);}
  s.big=Math.max(0,Math.ceil(s.t))+' s';s.msg='Monedas del equipo: '+s.n;
  if(s.t<=0){const k=.7+.3*nP(),th=[18,36,54].map(x=>Math.round(x*k));m.ssStars=th.filter(x=>s.n>=x).length;m.ssGold=Math.round(s.n*(3+m.room*.6));
   A.toast('¡Fin! '+s.n+' monedas · '+'★'.repeat(m.ssStars)+'☆'.repeat(3-m.ssStars)+' · +'+m.ssGold+' de oro extra');return true;}
  return false;}

 // ---------- Juego de las Copas ----------
 const ROUNDS=3;
 function slotXY(i){const c=A.g.spawn;return[c.x+(i-1)*270,c.y];}
 function startCups(m){m.ss={g:'cups',round:1,st:'intro',t:2.5,pos:[0,1,2].map(i=>slotXY(i).map(Math.round)),ball:Math.floor(Math.random()*3),picks:{},ok:0,tot:0,sw:[],si:0,slot:[0,1,2],msg:'Prepárense…',big:'Ronda 1/3'};}
 function pickOf(p,s){let best=-1,bd=130;for(let i=0;i<3;i++){const d=Math.hypot(p.x-s.pos[i][0],p.y-s.pos[i][1]);if(d<bd){bd=d;best=i;}}return best;}
 function cupsStep(m,dt){const s=m.ss;s.t-=dt;
  if(s.st==='intro'){s.msg='Ronda '+s.round+'/'+ROUNDS+' · mira dónde está el premio';s.big='';if(s.t<=0){s.st='show';s.t=2.4;s.msg='¡Memoriza la copa con el premio!';}}
  else if(s.st==='show'){s.big=Math.ceil(s.t)+'';if(s.t<=0){s.st='shuffle';const n=4+s.round*3;s.sw=[];for(let i=0;i<n;i++){let a=Math.floor(Math.random()*3),b=(a+1+Math.floor(Math.random()*2))%3;s.sw.push([a,b]);}s.si=0;s.st2=0;s.dur=Math.max(.32,.62-s.round*.08);s.t=s.dur;s.msg='Barajando…';s.big='';}}
  else if(s.st==='shuffle'){const [a,b]=s.sw[s.si],u=1-Math.max(0,s.t)/s.dur,pa=slotXY(s.slot[a]),pb=slotXY(s.slot[b]),arc=Math.sin(u*Math.PI)*70;
   s.pos[a]=[Math.round(pa[0]+(pb[0]-pa[0])*u),Math.round(pa[1]+(pb[1]-pa[1])*u-arc)];s.pos[b]=[Math.round(pb[0]+(pa[0]-pb[0])*u),Math.round(pb[1]+(pa[1]-pb[1])*u+arc)];
   if(s.t<=0){const sa=s.slot[a];s.slot[a]=s.slot[b];s.slot[b]=sa;for(const i of [a,b])s.pos[i]=slotXY(s.slot[i]).map(Math.round);s.si++;if(s.si>=s.sw.length){s.st='pick';s.t=8;s.msg='¡Párense sobre la copa con el premio!';}else s.t=s.dur;}}
  else if(s.st==='pick'){s.big=Math.ceil(s.t)+' s';for(const p of alive())s.picks[p.pid]=pickOf(p,s);
   if(s.t<=0){s.st='reveal';s.t=3.2;s.msg='';let okN=0;const ps=alive();
    for(const p of ps){s.tot++;if(s.picks[p.pid]===s.ball){s.ok++;okN++;const g=Math.round(40+m.room*10);p.gold=(p.gold||0)+g;A.fx('star',p.x,p.y,3,.6);}}
    s.msg=okN===ps.length&&ps.length?'¡Todos acertaron!':okN?okN+' de '+ps.length+' acertaron':'Nadie acertó…';A.toast('Ronda '+s.round+': '+s.msg+(okN?' +'+Math.round(40+m.room*10)+' oro c/u':''));}}
  else if(s.st==='reveal'){s.big='';if(s.t<=0){if(s.round>=ROUNDS){const r=s.tot?s.ok/s.tot:0;m.ssStars=r>=.99?3:r>=.6?2:r>0?1:0;m.ssGold=0;A.toast('¡Fin del juego! Aciertos '+s.ok+'/'+s.tot+' · '+'★'.repeat(m.ssStars)+'☆'.repeat(3-m.ssStars));return true;}
   s.round++;s.st='show';s.t=2.2;s.ball=Math.floor(Math.random()*3);s.picks={};s.msg='Ronda '+s.round+'/'+ROUNDS+' · ¡memoriza!';s.big='';}}
  return false;}

 // ---------- dibujo ----------
 A.render=function(alpha){old.render.call(this,alpha);const g=A.g,m=g&&g.mw15,s=m&&m.ss;if(!s||A.state!=='play')return;
  const ctx=A.ctx;ctx.save();ctx.translate(A.VW/2,A.VH/2);ctx.scale(A.zoom,A.zoom);ctx.translate(-A.camera.x,-A.camera.y);const T=performance.now()/1000;
  if(s.g==='coins'){
   for(const c of s.coins){const bob=Math.sin(T*5+c[0])*3;ctx.fillStyle='rgba(255,220,90,.25)';ctx.beginPath();ctx.arc(c[0],c[1],22,0,7);ctx.fill();ctx.fillStyle='#ffd24a';ctx.strokeStyle='#a8741a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(c[0],c[1]+bob,13,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff3b8';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText('₽',c[0],c[1]+bob+5);}
   for(const r of s.rk){const u=Math.min(1,r.a/r.tel);ctx.strokeStyle=`rgba(255,80,60,${.5+.4*u})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(r.x,r.y,90,0,7);ctx.stroke();ctx.fillStyle=`rgba(255,60,40,${.12+.3*u})`;ctx.beginPath();ctx.arc(r.x,r.y,90*u,0,7);ctx.fill();
    const h=(1-u)*420;ctx.fillStyle='#ddd';ctx.fillRect(r.x-6,r.y-h-30,12,30);ctx.fillStyle='#f55';ctx.beginPath();ctx.moveTo(r.x-6,r.y-h);ctx.lineTo(r.x+6,r.y-h);ctx.lineTo(r.x,r.y-h+14);ctx.fill();}
   for(const b of s.bo){const u=b.a/.45;ctx.fillStyle=`rgba(255,170,60,${.7*(1-u)})`;ctx.beginPath();ctx.arc(b.x,b.y,90*(.5+u*.6),0,7);ctx.fill();}
  }else if(s.g==='cups'){
   for(let i=0;i<3;i++){const [x,y]=s.pos[i],lift=(s.st==='show'||s.st==='reveal')?1:0,n=Object.values(s.picks).filter(v=>v===i).length;
    ctx.fillStyle=n?'rgba(120,255,160,.2)':'rgba(255,255,255,.07)';ctx.strokeStyle=n?'#8cf2a0':'rgba(255,255,255,.35)';ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.beginPath();ctx.ellipse(x,y+26,120,70,0,0,7);ctx.fill();ctx.stroke();ctx.setLineDash([]);
    const showBall=(s.st==='show'||s.st==='reveal')&&i===s.ball;if(showBall){ctx.fillStyle='#fff';ctx.strokeStyle='#e4a000';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y+14,16,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#e4a000';ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.fillText('★',x,y+20);}
    const cy=y-(showBall?58:(lift&&s.st==='reveal'?10:0));ctx.fillStyle=i===s.ball&&s.st==='reveal'?'#ffd24a':'#c84b3a';ctx.strokeStyle='#5a1d14';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-48,cy-46);ctx.lineTo(x+48,cy-46);ctx.lineTo(x+62,cy+30);ctx.lineTo(x-62,cy+30);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff2d0';ctx.fillRect(x-48,cy-20,96,10);if(n){ctx.fillStyle='#d9ffe0';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.fillText('✔ ×'+n,x,y+110);}}}
  ctx.restore();};
};
