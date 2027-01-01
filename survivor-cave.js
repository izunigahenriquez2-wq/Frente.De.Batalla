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
})();
