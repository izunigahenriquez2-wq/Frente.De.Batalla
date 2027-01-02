/* Ecos Survivor — ambiente de cueva (Onix) y tormenta de arena sin daño (fase 3). Solo dibujo en pantalla; sin lógica de juego. */
(function(){
const TAU=Math.PI*2,CV=window.SVCV={},dust=[],sand=[];const rnd=(a,b)=>a+Math.random()*(b-a);
/* cueva: viñeta cálida oscura, polvo flotando y estalactitas en el borde superior de la pantalla */
CV.cave=function(cx,rift,W,H,T,dt){if(!rift||!rift.gk||!rift.gk.cave)return;
 cx.save();const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(30,18,8,0)');g.addColorStop(1,'rgba(14,8,3,.7)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 cx.fillStyle='rgba(20,12,5,.92)';const n=Math.ceil(W/46)+1;for(let i=0;i<n;i++){const x=i*46+((i*29)%17),h=16+((i*37)%34);cx.beginPath();cx.moveTo(x-18,0);cx.lineTo(x+18,0);cx.lineTo(x+((i*13)%9)-4,h);cx.closePath();cx.fill()}
 while(dust.length<36)dust.push({x:rnd(0,W),y:rnd(0,H),v:rnd(5,16),s:rnd(.8,2),p:rnd(0,TAU)});
 cx.fillStyle='#d9b98a';for(const d of dust){d.y+=d.v*dt;d.x+=Math.sin(T*.7+d.p)*6*dt;if(d.y>H){d.y=-4;d.x=rnd(0,W)}cx.globalAlpha=.25+.2*Math.sin(T*2+d.p);cx.fillRect(d.x,d.y,d.s,d.s)}
 cx.restore()};
/* tormenta de arena: velo ocre + rachas horizontales. No hace daño ni afecta al jugador. */
CV.sand=function(cx,rift,W,H,T,dt){if(!rift||!rift.sand)return;rift.sand=Math.min(1,rift.sand+dt/2.5);const k=rift.sand;
 cx.save();cx.globalAlpha=.34*k;cx.fillStyle='#c79a55';cx.fillRect(0,0,W,H);
 const g=cx.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(120,80,30,.35)');g.addColorStop(1,'rgba(230,190,120,.1)');cx.globalAlpha=k;cx.fillStyle=g;cx.fillRect(0,0,W,H);
 while(sand.length<140*k)sand.push({x:rnd(0,W),y:rnd(0,H),v:rnd(500,900),l:rnd(18,60),a:rnd(.25,.7)});
 cx.strokeStyle='#ecd3a0';cx.lineWidth=1.4;for(const p of sand){p.x-=p.v*dt;p.y+=p.v*.08*dt;if(p.x<-p.l){p.x=W+rnd(0,80);p.y=rnd(0,H)}cx.globalAlpha=p.a*k;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x+p.l,p.y-p.l*.08);cx.stroke()}
 cx.restore()};
/* llama suelta (se recorta el soporte de antorcha del sprite) */
const FL=new Image();FL.src='assets/vfx/ps/torch_flame_loop_48.png';
function flame(cx,x,y,sz,T,ph,al){if(!FL.complete||!FL.naturalWidth)return;const fr=Math.floor((T+ph)*12)%8;cx.globalAlpha=al;cx.drawImage(FL,fr*48,0,48,33,x-sz/2,y-sz*.69,sz,sz*33/48);cx.globalAlpha=1}
/* suelo caliente del jefe: zonas de fuego persistentes (sprites de llama) */
CV.bz=function(cx,G,T){const L=G.bz;if(!L||!L.length)return;
 for(const z of L){const w=Math.min(1,z.t/z.warm),out=Math.min(1,(z.dur-z.t)/.8),al=Math.max(0,Math.min(w,out));
  cx.save();cx.globalAlpha=al*(z.t>z.warm?.42:.22+.2*Math.sin(T*16));const g=cx.createRadialGradient(z.x,z.y,z.r*.2,z.x,z.y,z.r);g.addColorStop(0,'rgba(255,120,30,.9)');g.addColorStop(1,'rgba(150,20,0,.25)');cx.fillStyle=g;cx.beginPath();cx.arc(z.x,z.y,z.r,0,TAU);cx.fill();cx.restore();
  if(z.t>z.warm*.6){const n=Math.max(3,Math.round(z.r/16));for(let i=0;i<n;i++){const a=i*2.4,d=z.r*.62*Math.sqrt((i+.5)/n);flame(cx,z.x+Math.cos(a)*d,z.y+Math.sin(a)*d*.8,50,T,i*.13,al)}}}};
/* Mar de Llamas: borde de fuego que se cierra hacia el centro; fuera del círculo se quema */
CV.sea=function(cx,rift,T){const s=rift&&rift.sea;if(!s)return;const c=rift.c,Rc=s.Rc,Ro=rift.R+160;
 cx.save();cx.beginPath();cx.arc(c.x,c.y,Ro,0,TAU);cx.arc(c.x,c.y,Rc,0,TAU,true);cx.clip('evenodd');
 const g=cx.createRadialGradient(c.x,c.y,Rc,c.x,c.y,Ro);g.addColorStop(0,'rgba(255,110,20,.62)');g.addColorStop(.25,'rgba(190,40,5,.7)');g.addColorStop(1,'rgba(60,8,0,.85)');cx.fillStyle=g;cx.fillRect(c.x-Ro,c.y-Ro,Ro*2,Ro*2);cx.restore();
 {for(const [off,sz,ph] of [[18,62,0],[-2,50,.5]]){const R=Rc+off,n=Math.round(TAU*R/(sz*.55));for(let i=0;i<n;i++){const a=i*TAU/n;flame(cx,c.x+Math.cos(a)*R,c.y+Math.sin(a)*R+sz*.3,sz*1.05,T,i*.11+ph,.95)}}}
 if(s.pre>0){const Rn=Math.max(s.min,s.Rt-s.amt);cx.save();cx.strokeStyle='#ffb347';cx.globalAlpha=.55+.4*Math.sin(T*14);cx.lineWidth=4;cx.setLineDash([16,12]);cx.lineDashOffset=-T*40;cx.beginPath();cx.arc(c.x,c.y,Rn,0,TAU);cx.stroke();cx.restore()}};
})();
