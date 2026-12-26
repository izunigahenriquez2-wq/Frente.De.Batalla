// V15 · Mecánicas de circo para los jefes de Midway: Rueda del Timón, Faro, Garfios y Barril trampa.
window.ECOS_BOSS15=function(A){
 'use strict';
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),M=()=>A.g&&A.g.mw15,host=()=>A.NET.role!=='client';
 const old={step:A.step,render:A.render,applyState:A.applyState};
 let recv=0;
 A.applyState=function(s){old.applyState.call(this,s);recv=performance.now();};

 // Qué mecánicas usa cada jefe: [lista], cadencia en segundos
 function plan(m){
  if(m.kind==='final')return m.form===2?{list:['wheel2','fog','hook','barrel'],gap:12}:{list:['wheel','hook','fog'],gap:16};
  return [null,{list:['wheel'],gap:20},{list:['fog','hook'],gap:20},{list:['hook','barrel','wheel'],gap:18}][m.act];}
 const boss=()=>A.enemies.find(e=>e.boss&&e.hp>0);
 const alive=()=>A.players.filter(a=>!a.down&&!a.disconnected);

 // ---------- creación de efectos ----------
 function start(m,k){const b=boss();if(!b)return;const c=A.g.spawn,fx=m.fx=m.fx||[];
  if(k==='wheel'||k==='wheel2'){const n=k==='wheel2'?6:m.kind==='final'?4:3;fx.push({k:'wheel',x:c.x,y:c.y,a:Math.random()*6.28,age:0,tel:1.7,dur:9,n,om:(Math.random()<.5?-1:1)*(m.kind==='final'?.5:.42),len:640,wid:30,flip:k==='wheel2'});A.toast('¡Rueda del Timón! Muévanse con el giro.');}
  else if(k==='fog'){fx.push({k:'fog',x:c.x,y:c.y,age:0,tel:1.6,dur:8,r:175,orb:260,ph:Math.random()*6.28});A.toast('¡Faro! Quédense dentro de la luz.');}
  else if(k==='hook'){const t=alive().map(a=>({pid:a.pid,x:a.x,y:a.y}));if(!t.length)return;fx.push({k:'hook',age:0,tel:1.4,dur:.3,list:t.map(q=>[Math.round(q.x),Math.round(q.y)]),pids:t.map(q=>q.pid),done:0});A.toast('¡Garfios! Prepárense para el tirón.');}
  else if(k==='barrel'){const ps=alive();if(!ps.length)return;const a=ps[Math.floor(Math.random()*ps.length)];
   const e=A.enemy(100,a.x,a.y);e.hp=e.max=e.bar=Math.round(b.max*.012*(1+.4*(ps.length-1)))+60;e.r=28;e.scale=3;e.name='Barril trampa';e.baseSpeed=0;e.speed=0;e.damage=0;e.mwBarrel=a.pid;e.noLoot=true;A.enemies.push(e);
   a.mwRoot=8;a.mwRX=a.x;a.mwRY=a.y;A.toast('¡'+a.name+' quedó atrapado en un barril! Rómpanlo.');}
 }

 A.v15.startFx=k=>start(M(),k);
 // ---------- proceso por frame (host) ----------
 function proc(m,dt){const fx=m.fx||[];const b=boss();
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.age+=dt;const live=f.age>f.tel;
   if(f.k==='wheel'&&live){const ang=f.a+f.om*(f.age-f.tel);for(const p of alive()){if(p.inv>.2)continue;const dx=p.x-f.x,dy=p.y-f.y;if(Math.hypot(dx,dy)<80)continue;
     for(let s=0;s<f.n;s++){const th=ang+s*6.2832/f.n,al=dx*Math.cos(th)+dy*Math.sin(th),pe=Math.abs(-dx*Math.sin(th)+dy*Math.cos(th));
      if(al>0&&al<f.len&&pe<f.wid+14){A.damage(p,(b?b.damage:30)*1.25,'hit');p.inv=Math.max(p.inv||0,.7);A.fx('smash',p.x,p.y,1,.3);break;}}}}
   else if(f.k==='fog'&&live){const t=f.age-f.tel,sx=f.x+Math.cos(f.ph+t*.5)*f.orb,sy=f.y+Math.sin(f.ph+t*.5)*f.orb*.7;f.sx=sx;f.sy=sy;f.acc=(f.acc||0)+dt;
    if(f.acc>=.5){f.acc=0;for(const p of alive())if(Math.hypot(p.x-sx,p.y-sy)>f.r){A.damage(p,(b?b.damage:30)*.5,'hit');A.fx('smash',p.x,p.y,.6,.2);}}}
   else if(f.k==='hook'&&live&&!f.done){f.done=1;for(const pid of f.pids){const p=A.players.find(x=>x.pid===pid);if(!p||p.down||!b)continue;const ang=Math.atan2(p.y-b.y,p.x-b.x),r=b.r+60;
     const nx=b.x+Math.cos(ang)*r,ny=b.y+Math.sin(ang)*r;if(A.tileAt(nx,ny)){p.x=nx;p.y=ny;p.prevX=nx;p.prevY=ny;}A.damage(p,b.damage*1.1,'hit');A.fx('smash',p.x,p.y,1.2,.4);}}
   if(f.age>f.tel+f.dur)fx.splice(i,1);}
  // barriles / raíces
  for(const p of A.players){if(!(p.mwRoot>0))continue;const bar=A.enemies.find(e=>e.mwBarrel===p.pid&&e.hp>0);p.mwRoot-=dt;
   if(!bar||p.mwRoot<=0||p.down){p.mwRoot=0;if(bar){bar.hp=0;bar.dead=.4;}A.fx('star',p.x,p.y,2,.4);continue;}
   p.x=p.mwRX;p.y=p.mwRY;p.vx=0;p.vy=0;p.inv=Math.max(p.inv||0,.25);bar.x=p.mwRX;bar.y=p.mwRY;}
 }

 A.step=function(dt){old.step.call(this,dt);const g=A.g,m=g&&g.mw15;if(!m||!host()||A.state!=='play'||g.paused||g.ended||g.assetLoading)return;
  if(m.kind!=='boss'&&m.kind!=='final'){m.fx=[];return;}
  const b=boss();
  if(m.phase!=='fight'||!b||b.invuln||b.bossState==='intro'||b.bossState==='flee'||b.bossState==='roar'||m.encoreT>0){if(m.phase!=='fight'||!b){m.fx=[];}proc(m,dt);return;}
  const pl=plan(m);if(!pl)return;m.bt=(m.bt==null?7:m.bt)-dt;
  if(m.bt<=0){m.bt=pl.gap;const k=pl.list[Math.floor(Math.random()*pl.list.length)];start(m,k);}
  proc(m,dt);};

 // ---------- dibujo (todos los clientes) ----------
 A.render=function(alpha){old.render.call(this,alpha);const g=A.g,m=g&&g.mw15;if(!m||!m.fx||!m.fx.length||A.state!=='play')return;
  const ctx=A.ctx,ex=host()?0:Math.min(.15,(performance.now()-recv)/1000);
  ctx.save();ctx.translate(A.VW/2,A.VH/2);ctx.scale(A.zoom,A.zoom);ctx.translate(-A.camera.x,-A.camera.y);
  for(const f of m.fx){const age=f.age+ex,tel=age<f.tel,u=tel?age/f.tel:1;
   if(f.k==='wheel'){const ang=f.a+f.om*Math.max(0,age-f.tel);ctx.lineCap='round';
    for(let s=0;s<f.n;s++){const th=ang+s*6.2832/f.n,x2=f.x+Math.cos(th)*f.len,y2=f.y+Math.sin(th)*f.len;
     ctx.strokeStyle=tel?`rgba(255,90,70,${.25+.35*u})`:'rgba(255,70,70,.9)';ctx.lineWidth=tel?4:f.wid*2;ctx.beginPath();ctx.moveTo(f.x+Math.cos(th)*80,f.y+Math.sin(th)*80);ctx.lineTo(x2,y2);ctx.stroke();
     if(!tel){ctx.strokeStyle='#ffe0b0';ctx.lineWidth=5;ctx.stroke();}}
    ctx.fillStyle='rgba(60,20,20,.5)';ctx.beginPath();ctx.arc(f.x,f.y,80,0,7);ctx.fill();}
   else if(f.k==='fog'){const t=Math.max(0,age-f.tel),sx=f.sx!=null&&!host()?f.sx:f.x+Math.cos(f.ph+t*.5)*f.orb,sy=f.sy!=null&&!host()?f.sy:f.y+Math.sin(f.ph+t*.5)*f.orb*.7;
    if(!tel){const R=4000;ctx.fillStyle='rgba(30,0,50,.72)';ctx.beginPath();ctx.rect(f.x-R,f.y-R,R*2,R*2);ctx.arc(sx,sy,f.r,0,6.2832,true);ctx.fill('evenodd');}
    ctx.strokeStyle=tel?'rgba(255,240,150,.8)':'rgba(255,240,170,.95)';ctx.lineWidth=4;ctx.setLineDash(tel?[10,8]:[]);ctx.beginPath();ctx.arc(sx,sy,f.r,0,7);ctx.stroke();ctx.setLineDash([]);}
   else if(f.k==='hook'&&tel){for(const [x,y] of f.list){ctx.strokeStyle=`rgba(255,80,60,${.4+.5*u})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,60*(1.15-u*.4),0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(x-18,y-18);ctx.lineTo(x+18,y+18);ctx.moveTo(x+18,y-18);ctx.lineTo(x-18,y+18);ctx.stroke();}}}
  ctx.restore();};
};
