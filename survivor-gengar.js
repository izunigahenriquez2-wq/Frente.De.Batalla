/* Survivor: ambientación del portal de Gengar — escaleras a oscuras, llamas moradas, oscuridad y luz (sin brillos de neón). */
(function(){
const GK=window.SVGK={},TAU=Math.PI*2;let fl=[];
const rnd=(a,b)=>a+Math.random()*(b-a);
/* escaleras al sur de la arena: de y=c.y+330 a c.y+1130, 20 escalones de 40 px */
GK.stairs=function(cx,rift,T,x0,y0,x1,y1){const c=rift.c,gk=rift.gk,top=c.y+330,H=16,W=46,N=Math.ceil(gk.L/H),L=N*H,cv=gk.cave;
 if(y1<top-60||y0>top+L+60)return;cx.save();
 const P=cv?['#5a4a3a','#63513f','#8a7358','#2a2018','#1c150f','#34281d','#45362a']:['#403650','#463b57','#5d5072','#231c2e','#1a1424','#2c2238','#2c2238'];
 const i0=Math.max(0,Math.floor((y0-top)/H)-1),i1=Math.min(N-1,Math.ceil((y1-top)/H)+1);
 for(let i=i0;i<=i1;i++){const y=top+i*H;
  cx.fillStyle=i%2?P[0]:P[1];cx.fillRect(c.x-W,y,W*2,H);
  cx.fillStyle=P[2];cx.fillRect(c.x-W,y,W*2,2);/* borde claro del escalón */
  cx.fillStyle=P[3];cx.fillRect(c.x-W,y+H-3,W*2,3);/* sombra bajo el escalón */
  cx.fillStyle='rgba(0,0,0,.22)';cx.fillRect(c.x-W+((i*37)%(W*2-14)),y+6,6,2)}
 /* muros laterales */
 cx.fillStyle=P[4];cx.fillRect(c.x-W-30,top,30,L);cx.fillRect(c.x+W,top,30,L);
 cx.fillStyle=P[5];cx.fillRect(c.x-W-6,top,6,L);cx.fillRect(c.x+W,top,6,L);
 if(cv){/* roca irregular en los muros de la cueva */cx.fillStyle=P[6];for(let i=i0;i<=i1;i+=3){const y=top+i*H,w=8+((i*53)%14);cx.fillRect(c.x-W-w,y,w,H*2);cx.fillRect(c.x+W,y+H,w,H*2)}}
 else{cx.fillStyle='rgba(0,0,0,.35)';for(let i=i0;i<=i1;i+=2){const y=top+i*H;cx.fillRect(c.x-W-30,y,30,2);cx.fillRect(c.x+W,y,30,2)}}
 cx.restore()};
/* llamas moradas pequeñas que flotan en la oscuridad */
GK.flames=function(cx,rift,P,T,dt,lum){const gk=rift.gk;if(!gk)return;
 const want=lum<1?60:10;while(fl.length<want)fl.push({x:P.x+rnd(-330,330),y:P.y+rnd(-260,260),v:rnd(12,30),ph:rnd(0,TAU),s:rnd(.8,1.6),l:rnd(2,5),t:0});
 const a0=.25+.75*(1-lum);
 for(let i=fl.length-1;i>=0;i--){const f=fl[i];f.t+=dt;f.y-=f.v*dt;f.x+=Math.sin(T*1.3+f.ph)*10*dt;
  if(f.t>f.l||Math.hypot(f.x-P.x,f.y-P.y)>460){fl.splice(i,1);continue}
  const k=Math.min(1,f.t*2,(f.l-f.t)*1.5)*a0,fk=Math.sin(T*14+f.ph),s=f.s*1.5*(1+.2*fk);
  cx.globalAlpha=k;cx.fillStyle='#4a1d7a';cx.beginPath();cx.moveTo(f.x,f.y-7*s);cx.quadraticCurveTo(f.x+4*s,f.y-1*s,f.x,f.y+3*s);cx.quadraticCurveTo(f.x-4*s,f.y-1*s,f.x,f.y-7*s);cx.fill();
  cx.fillStyle='#a45cf0';cx.beginPath();cx.moveTo(f.x,f.y-4*s);cx.quadraticCurveTo(f.x+2.4*s,f.y,f.x,f.y+2.4*s);cx.quadraticCurveTo(f.x-2.4*s,f.y,f.x,f.y-4*s);cx.fill();
  cx.fillStyle='#e6c8ff';cx.fillRect(f.x-.6,f.y-.5,1.4,1.8)}
 cx.globalAlpha=1};
/* oscuridad: solo se ve el entorno del jugador; lum 0 = todo negro, 1 = todo iluminado */
GK.dark=function(cx,rift,P,W,H,camx,camy,sx,sy,zoom,boss){const gk=rift.gk;if(!gk||gk.lum>=.999)return;const L=gk.lum;
 const px=W/2+(P.x-camx)*zoom+sx,py=H/2+(P.y-4-camy)*zoom+sy,r=(150+L*L*1500)*zoom,A=.965*(1-L*.6);
 cx.save();const g=cx.createRadialGradient(px,py,r*.25,px,py,r);g.addColorStop(0,'rgba(8,4,16,0)');g.addColorStop(.55,'rgba(8,4,16,'+(A*.35)+')');g.addColorStop(1,'rgba(8,4,16,'+A+')');
 cx.fillStyle=g;cx.fillRect(0,0,W,H);
 if(boss&&boss.hp>0&&L<.6&&!(gk.stage==='climb')){/* en la oscuridad de la megaevolución solo se ven sus ojos */
  const bx=W/2+(boss.x-camx)*zoom+sx,by=H/2+(boss.y-camy)*zoom+sy;cx.fillStyle='#ff3a3a';const e=Math.max(2,boss.r*.16*zoom);cx.fillRect(bx-boss.r*.28*zoom,by-boss.r*.25*zoom,e,e*.6);cx.fillRect(bx+boss.r*.16*zoom,by-boss.r*.25*zoom,e,e*.6)}
 cx.restore()};
})();
