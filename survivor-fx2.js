/* Survivor · FX2 — efectos procedurales por tipo, decals, luces dinámicas, niebla y aberración cromática.
   Todo se dibuja por código (sin PNG de efectos) con mezcla aditiva y capas: núcleo + halo + estela + impacto + marca en el suelo. */
(function(){
const FX=window.SVFX;
const TAU=Math.PI*2,R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v;
const FX2=window.FX2={q:0,P:[],D:[],B:[],L:[],FL:[],ca:0,cap:420,ib:16};
const QN=[1,.6,.3];
const nq=n=>Math.max(1,Math.round(n*QN[FX2.q||0]));
/* paleta por tipo: [principal, secundario, núcleo] */
const PAL={fire:['#ff7a21','#ffd24a','#fff3c4'],water:['#3aa0ff','#9fe0ff','#effbff'],electric:['#ffe23a','#fff6a0','#ffffff'],grass:['#4fd15a','#b9f07a','#f4ffd0'],ice:['#9be8ff','#e0faff','#ffffff'],
 psychic:['#ff5fa8','#ffb0dc','#fff0f8'],ghost:['#8a5cd6','#c9a6ff','#f1e6ff'],dark:['#6a5a8a','#a490c8','#e3dcf2'],fighting:['#e0533a','#ffb08a','#fff0e6'],rock:['#b59a62','#e2cf9c','#fff6dc'],
 ground:['#c49a54','#ecd08c','#fff4d4'],steel:['#aebdcc','#e4edf5','#ffffff'],poison:['#b252d8','#e2a0f6','#faeaff'],bug:['#9fd13a','#d8f27a','#f6ffd0'],flying:['#a8c0ff','#e0eaff','#ffffff'],
 normal:['#e8e2d4','#fff','#fff'],fairy:['#ff9ed8','#ffd6f0','#fff'],dragon:['#6a5cff','#a89cff','#efeaff']};
const pal=t=>PAL[t]||PAL.normal;
function push(p){if(FX2.P.length<FX2.cap*QN[FX2.q||0]+80)FX2.P.push(p)}
function pt(k,x,y,vx,vy,l,s,c,o){const p={k,x,y,vx,vy,t:0,l,s,c,g:0,d:1.5,r:R()*TAU,vr:0,a:0};if(o)for(const q in o)p[q]=o[q];push(p)}
/* ---------- luces ---------- */
FX2.light=function(x,y,r,c,l,a){if(FX2.L.length<24)FX2.L.push({x,y,r,c,t:0,l:l||.25,a:a==null?.8:a})};
FX2.lt=function(x,y,r,c,a){if(FX2.FL.length>16||r<18)return;FX2.FL.push([x,y,r,c,a==null?.6:a])};
/* ---------- decals en el suelo ---------- */
FX2.decal=function(x,y,r,k,life){const D=FX2.D;if(D.length>=36)D.shift();D.push({x,y,r,k,t:0,l:life||6,s:R()*1000|0})};
function drawDecal(cx,d,T){const f=d.t/d.l,a=f<.06?f/.06:Math.max(0,1-Math.pow(f,2.2));if(a<=0)return;let s=d.s;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 cx.save();cx.translate(d.x,d.y);
 if(d.k==='scorch'){cx.globalAlpha=a*.55;cx.fillStyle='#120a06';cx.beginPath();for(let i=0;i<14;i++){const an=i/14*TAU,rr=d.r*(.7+rn()*.4);cx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.62)}cx.closePath();cx.fill();
  cx.globalCompositeOperation='lighter';cx.globalAlpha=a*Math.max(0,1-f*4)*.5;cx.strokeStyle='#ff7a21';cx.lineWidth=2;cx.beginPath();for(let i=0;i<14;i++){const an=i/14*TAU,rr=d.r*(.62+rn()*.3);cx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.62)}cx.closePath();cx.stroke()}
 else if(d.k==='frost'){cx.globalAlpha=a*.5;cx.fillStyle='#d6f6ff';cx.beginPath();cx.ellipse(0,0,d.r,d.r*.62,0,0,TAU);cx.fill();cx.globalAlpha=a*.9;cx.strokeStyle='#fff';cx.lineWidth=1.3;for(let i=0;i<7;i++){const an=i/7*TAU+rn()*.4,L=d.r*(.5+rn()*.5);cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(an)*L,Math.sin(an)*L*.62);cx.stroke()}}
 else if(d.k==='puddle'){cx.globalAlpha=a*.5;cx.fillStyle='#2f78c8';cx.beginPath();cx.ellipse(0,0,d.r,d.r*.55,0,0,TAU);cx.fill();cx.globalAlpha=a*.55;cx.strokeStyle='#bfe8ff';cx.lineWidth=1.2;const rr=d.r*(.4+.6*((d.t*1.4)%1));cx.beginPath();cx.ellipse(0,0,rr,rr*.55,0,0,TAU);cx.stroke()}
 else if(d.k==='crack'){cx.globalAlpha=a*.8;cx.strokeStyle='#1c130b';cx.lineWidth=2;cx.lineCap='round';for(let i=0;i<6;i++){let an=rn()*TAU,x=0,y=0;cx.beginPath();cx.moveTo(0,0);for(let j=0;j<4;j++){an+=(rn()-.5)*.9;const L=d.r*.28;x+=Math.cos(an)*L;y+=Math.sin(an)*L*.7;cx.lineTo(x,y)}cx.stroke()}}
 else if(d.k==='goo'){cx.globalAlpha=a*.55;cx.fillStyle='#6a2a86';cx.beginPath();for(let i=0;i<12;i++){const an=i/12*TAU,rr=d.r*(.6+rn()*.5);cx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.6)}cx.closePath();cx.fill();cx.globalCompositeOperation='lighter';cx.globalAlpha=a*.35;cx.fillStyle='#d27aff';cx.beginPath();cx.ellipse(-d.r*.2,-d.r*.1,d.r*.25,d.r*.1,0,0,TAU);cx.fill()}
 else if(d.k==='rune'){cx.globalCompositeOperation='lighter';cx.globalAlpha=a*.55;cx.strokeStyle=d.c||'#ff7ac8';cx.lineWidth=1.6;cx.beginPath();cx.ellipse(0,0,d.r,d.r*.6,0,0,TAU);cx.stroke();cx.rotate(d.t*.6);for(let i=0;i<5;i++){const an=i/5*TAU;cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(an)*d.r*.85,Math.sin(an)*d.r*.5);cx.stroke()}}
 else if(d.k==='leaf'){cx.globalAlpha=a*.45;cx.fillStyle='#2f6a2c';for(let i=0;i<7;i++){const an=rn()*TAU,rr=rn()*d.r;cx.save();cx.translate(Math.cos(an)*rr,Math.sin(an)*rr*.6);cx.rotate(rn()*TAU);cx.beginPath();cx.ellipse(0,0,6,2.6,0,0,TAU);cx.fill();cx.restore()}}
 cx.restore()}
FX2.drawDecals=function(cx,T,x0,y0,x1,y1){for(const d of FX2.D){if(d.x<x0||d.x>x1||d.y<y0||d.y>y1)continue;drawDecal(cx,d,T)}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'};
/* ---------- rayos (zigzag con ramas) ---------- */
function zig(x1,y1,x2,y2,jit,n){const pts=[[x1,y1]],dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;for(let i=1;i<n;i++){const f=i/n,o=(R()-.5)*jit*(1-Math.abs(f-.5)*.6);pts.push([x1+dx*f+nx*o,y1+dy*f+ny*o])}pts.push([x2,y2]);return pts}
FX2.bolt=function(x1,y1,x2,y2,c,w,l,br){if(FX2.B.length>14)return;const pts=zig(x1,y1,x2,y2,Math.hypot(x2-x1,y2-y1)*.28,7),br_=[];
 if(br!==0)for(let i=2;i<pts.length-1;i++)if(R()<.45){const p=pts[i],a=Math.atan2(y2-y1,x2-x1)+(R()-.5)*1.6,L=Math.hypot(x2-x1,y2-y1)*(.2+R()*.25);br_.push(zig(p[0],p[1],p[0]+Math.cos(a)*L,p[1]+Math.sin(a)*L,L*.3,4))}
 FX2.B.push({pts,br:br_,c:c||'#ffe23a',w:w||2.4,t:0,l:l||.2})};
function drawBolt(cx,b){const a=1-b.t/b.l;cx.globalCompositeOperation='lighter';cx.lineJoin='round';cx.lineCap='round';
 for(const path of [b.pts].concat(b.br)){const main=path===b.pts;for(const [lw,col,aa] of [[b.w*4,b.c,.28],[b.w*1.6,b.c,.9],[b.w*.7,'#fff',1]]){cx.strokeStyle=col;cx.lineWidth=main?lw:lw*.6;cx.globalAlpha=a*aa*(Math.random()<.2?.55:1);cx.beginPath();cx.moveTo(path[0][0],path[0][1]);for(const p of path)cx.lineTo(p[0],p[1]);cx.stroke()}}
 cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
/* ---------- impactos por tipo ---------- */
FX2.impact=function(x,y,type,pw,ang){pw=pw||1;if(pw<1.4){if(FX2.ib<=0)return;FX2.ib--}else if(FX2.ib<-6)return;else FX2.ib-=1;const [c1,c2,c3]=pal(type),big=pw>=1.4;ang=ang==null?-Math.PI/2:ang;
 FX2.light(x,y,28+pw*34,c1,.22+pw*.08,.7);
 /* destello + líneas de velocidad radiales (común) */
 if(pw>=.9){const n=nq(6+pw*4);for(let i=0;i<n;i++){const a=i/n*TAU+R()*.4;pt('ln',x,y,0,0,.18+R()*.12,1.6,c2,{a,len:10+pw*14+R()*14,d:0})}}
 switch(type){
 case'fire':{for(let i=0,n=nq(5+pw*6);i<n;i++){const a=ang+(R()-.5)*2.6;pt('e',x,y,Math.cos(a)*(40+R()*90*pw),Math.sin(a)*(40+R()*90*pw)-30,.45+R()*.5,2.6+R()*3,c1,{g:-60,d:1.8,c2})}
  for(let i=0,n=nq(2+pw*2);i<n;i++)pt('sm',x+(R()-.5)*8,y,(R()-.5)*20,-22-R()*26,.7+R()*.5,5+R()*4*pw,'#2a1d18',{d:1.2});
  if(pw>=1)FX2.decal(x,y+4,14+pw*10,'scorch',5+pw*2);if(big)FX.ring(x,y,3,22+pw*18,'#ffd24a',.3,2);break}
 case'water':{for(let i=0,n=nq(6+pw*6);i<n;i++){const a=-Math.PI/2+(R()-.5)*2.2;pt('dr',x,y,Math.cos(a)*(50+R()*100*pw),Math.sin(a)*(50+R()*100*pw),.5+R()*.35,1.8+R()*1.6,c2,{g:280,d:.4})}
  FX.ring(x,y+2,2,16+pw*16,c2,.35,1.6);if(pw>=1)FX2.decal(x,y+5,14+pw*9,'puddle',4);if(big)for(let i=0;i<nq(5);i++)pt('bb',x+(R()-.5)*16,y,(R()-.5)*20,-30-R()*30,.7,2+R()*2,c2);break}
 case'electric':{for(let i=0,n=nq(2+pw*2);i<n;i++){const a=R()*TAU,L=16+R()*22*pw;FX2.bolt(x,y,x+Math.cos(a)*L,y+Math.sin(a)*L,c1,1.6,.16+R()*.08,0)}
  for(let i=0,n=nq(4+pw*4);i<n;i++){const a=R()*TAU;pt('ln',x,y,Math.cos(a)*(80+R()*120),Math.sin(a)*(80+R()*120),.2+R()*.15,1.4,c2,{a,len:6,d:3,spd:1})}
  FX2.light(x,y,60+pw*30,c1,.12,.9);break}
 case'grass':{for(let i=0,n=nq(4+pw*5);i<n;i++){const a=R()*TAU,v=30+R()*80*pw;pt('lf',x,y,Math.cos(a)*v,Math.sin(a)*v-40,.7+R()*.5,3+R()*2.4,R()<.5?c1:c2,{g:110,d:1.4,vr:(R()-.5)*14})}
  for(let i=0,n=nq(3);i<n;i++)pt('wp',x+(R()-.5)*12,y,(R()-.5)*14,-14-R()*16,.9,2.4,c2);if(pw>=1.4)FX2.decal(x,y+3,16,'leaf',4);break}
 case'ice':{for(let i=0,n=nq(5+pw*4);i<n;i++){const a=R()*TAU,v=40+R()*90*pw;pt('sh',x,y,Math.cos(a)*v,Math.sin(a)*v-30,.5+R()*.4,3+R()*3.6,c1,{g:200,d:1.6,vr:(R()-.5)*16,c2})}
  for(let i=0,n=nq(3);i<n;i++)pt('st',x+(R()-.5)*14,y+(R()-.5)*12,0,-12,.5+R()*.3,2.4+R()*2,'#fff');if(pw>=.9)FX2.decal(x,y+4,14+pw*8,'frost',5);break}
 case'psychic':{FX.ring(x,y,2,18+pw*20,c1,.35,2.4);FX.ring(x,y,1,12+pw*12,c3,.28,1.4);
  for(let i=0,n=nq(5+pw*3);i<n;i++){const a=R()*TAU,d=14+R()*18;pt('wp',x+Math.cos(a)*d,y+Math.sin(a)*d,-Math.cos(a)*30,-Math.sin(a)*30,.45,2.6,c2)}if(big)FX2.decal(x,y+4,22,'rune',2.2,c1);break}
 case'ghost':{for(let i=0,n=nq(4+pw*3);i<n;i++)pt('wp',x+(R()-.5)*14,y+(R()-.5)*10,(R()-.5)*30,-24-R()*34,.8+R()*.5,3+R()*3,R()<.5?c1:c2,{wob:1});
  pt('sm',x,y,0,-10,.7,10+pw*6,'#20103a',{d:1});break}
 case'dark':{for(let i=0,n=nq(3+pw*2);i<n;i++)pt('sm',x+(R()-.5)*10,y+(R()-.5)*8,(R()-.5)*50,-10-R()*30,.6+R()*.4,6+R()*5,'#1a1226',{d:1.3});
  for(let i=0,n=nq(3);i<n;i++)pt('ln',x,y,0,0,.22,2,c2,{a:R()*TAU,len:14+R()*12,d:0});break}
 case'fighting':{FX.ring(x,y,2,20+pw*20,c2,.25,3);for(let i=0,n=nq(5);i<n;i++){const a=R()*TAU;pt('sm',x,y+4,Math.cos(a)*50,Math.sin(a)*24,.4,4+R()*3,'#d8c8a0',{d:3})}
  pt('stb',x,y,0,0,.2,14+pw*10,c3);if(pw>=1)FX2.decal(x,y+4,16,'crack',5);break}
 case'rock':case'ground':{for(let i=0,n=nq(4+pw*5);i<n;i++){const a=-Math.PI/2+(R()-.5)*2.4,v=50+R()*110*pw;pt('sh',x,y,Math.cos(a)*v,Math.sin(a)*v,.6+R()*.4,2.6+R()*3.4,type==='rock'?'#8a7550':'#7c5a30',{g:300,d:.8,vr:(R()-.5)*14,c2:c2})}
  for(let i=0,n=nq(4);i<n;i++){const a=R()*TAU;pt('sm',x,y+3,Math.cos(a)*40,Math.sin(a)*18,.6,5+R()*4,'#b9a98a',{d:2.2})}if(pw>=1)FX2.decal(x,y+4,14+pw*8,'crack',6);break}
 case'steel':{for(let i=0,n=nq(5+pw*3);i<n;i++){const a=ang+(R()-.5)*2;pt('ln',x,y,Math.cos(a)*(120+R()*120),Math.sin(a)*(120+R()*120),.18+R()*.16,1.6,c2,{a,len:8,d:3,spd:1})}pt('stb',x,y,0,0,.22,16+pw*8,'#fff');break}
 case'poison':{for(let i=0,n=nq(4+pw*3);i<n;i++){const a=-Math.PI/2+(R()-.5)*2.4;pt('dr',x,y,Math.cos(a)*(40+R()*70),Math.sin(a)*(40+R()*70),.6,2+R()*2,c1,{g:200,d:.6})}
  for(let i=0,n=nq(3);i<n;i++)pt('bb',x+(R()-.5)*12,y,(R()-.5)*16,-20-R()*24,.8,2+R()*2,c2);if(pw>=1)FX2.decal(x,y+4,14+pw*7,'goo',5);break}
 case'bug':{for(let i=0,n=nq(5+pw*3);i<n;i++){const a=R()*TAU,v=50+R()*90;pt('e',x,y,Math.cos(a)*v,Math.sin(a)*v,.35+R()*.3,2+R()*2,c1,{d:2.4,c2})}break}
 case'flying':{for(let i=0;i<2;i++)FX.slash(x,y,ang+(R()-.5)*1.6,10+pw*8,c2,.22);for(let i=0,n=nq(3+pw*2);i<n;i++)pt('lf',x,y,(R()-.5)*90,-20-R()*60,.8,3,'#fff',{g:40,d:1.2,vr:(R()-.5)*8,ft:1});break}
 case'fairy':{for(let i=0,n=nq(5+pw*4);i<n;i++){const a=R()*TAU,v=20+R()*70;pt('st',x,y,Math.cos(a)*v,Math.sin(a)*v-20,.6+R()*.5,2.6+R()*2.4,R()<.5?c1:'#fff',{d:1.6,g:30})}FX.ring(x,y,2,16+pw*14,c1,.3,2);break}
 case'dragon':{for(let i=0,n=nq(5+pw*5);i<n;i++){const a=R()*TAU,v=40+R()*100*pw;pt('e',x,y,Math.cos(a)*v,Math.sin(a)*v,.4+R()*.4,2.4+R()*2.4,i%2?c1:c2,{d:1.8,c2})}FX.ring(x,y,3,20+pw*18,c2,.3,2.4);break}
 default:{for(let i=0,n=nq(4+pw*4);i<n;i++){const a=R()*TAU,v=50+R()*100;pt('e',x,y,Math.cos(a)*v,Math.sin(a)*v,.3+R()*.25,2+R()*2,c1,{d:2.4,c2})}pt('stb',x,y,0,0,.18,10+pw*8,'#fff')}}};
/* lanzamiento: fogonazo en la boca del ataque */
FX2.cast=function(x,y,a,type){const [c1,c2,c3]=pal(type);FX2.light(x,y,46,c1,.16,.7);
 for(let i=0,n=nq(5);i<n;i++){const s=a+(R()-.5)*.9;pt('e',x,y,Math.cos(s)*(70+R()*90),Math.sin(s)*(70+R()*90),.25+R()*.2,2+R()*1.6,i%2?c1:c2,{d:2.6,c2})}
 pt('ln',x,y,0,0,.14,2.4,c3,{a,len:22,d:0});pt('ln',x,y,0,0,.14,1.6,c2,{a:a+.35,len:15,d:0});pt('ln',x,y,0,0,.14,1.6,c2,{a:a-.35,len:15,d:0})};
/* proyectil: núcleo brillante + cometa + partículas propias del tipo (se llama por proyectil y frame) */
FX2.proj=function(cx,p,type,ang,T,dt,tr){const [c1,c2,c3]=pal(type),r=p.r||6;
 /* cometa aditivo */
 if(tr&&tr.length>2){cx.globalCompositeOperation='lighter';
  for(let i=1;i<tr.length;i++){const f=i/tr.length;cx.globalAlpha=f*.5;cx.strokeStyle=c1;cx.lineCap='round';cx.lineWidth=r*(.4+1.5*f);cx.beginPath();cx.moveTo(tr[i-1][0],tr[i-1][1]);cx.lineTo(tr[i][0],tr[i][1]);cx.stroke()}
  for(let i=1;i<tr.length;i++){const f=i/tr.length;cx.globalAlpha=f*.7;cx.strokeStyle=c3;cx.lineWidth=r*(.15+.5*f);cx.beginPath();cx.moveTo(tr[i-1][0],tr[i-1][1]);cx.lineTo(tr[i][0],tr[i][1]);cx.stroke()}
  cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 FX2.lt(p.x,p.y,r*7,c1,.55);
 if(FX2.q<2&&R()<dt*(FX2.q?22:40)){const bx=p.x-Math.cos(ang)*r,by=p.y-Math.sin(ang)*r;
  switch(type){
  case'fire':pt('e',bx+(R()-.5)*5,by+(R()-.5)*5,-Math.cos(ang)*20+(R()-.5)*30,-Math.sin(ang)*20-20,.35+R()*.2,2+R()*2,c1,{g:-50,d:2,c2});break;
  case'electric':FX2.bolt(p.x,p.y,p.x+(R()-.5)*34,p.y+(R()-.5)*34,c1,1.1,.1,0);break;
  case'water':pt('dr',bx,by,(R()-.5)*30,(R()-.5)*30,.35,1.6,c2,{g:200,d:1});break;
  case'grass':pt('lf',bx,by,(R()-.5)*30,(R()-.5)*30+10,.6,2.6,c1,{g:50,d:1.4,vr:(R()-.5)*12});break;
  case'ice':pt('st',bx+(R()-.5)*6,by+(R()-.5)*6,0,6,.45,2.4,'#fff');break;
  case'ghost':case'dark':case'psychic':pt('wp',bx,by,(R()-.5)*18,(R()-.5)*18,.55,2.6,c1,{wob:1});break;
  case'poison':pt('bb',bx,by,(R()-.5)*14,-10,.6,1.8,c2);break;
  case'fairy':pt('st',bx,by,(R()-.5)*20,(R()-.5)*20,.5,2.2,R()<.5?c1:'#fff');break;
  default:pt('e',bx,by,(R()-.5)*20,(R()-.5)*20,.25,1.8,c1,{d:2.4,c2})}}};
/* ---------- onda de choque con distorsión (refracción falsa) ---------- */
FX2.shock=function(x,y,r,c,l){if(FX2.S&&FX2.S.length>5)return;(FX2.S=FX2.S||[]).push({x,y,r,c:c||'#fff',t:0,l:l||.5})};
/* ---------- actualización ---------- */
FX2.update=function(dt){FX2.q=window.__fxq||0;FX2.ib=[16,9,4][FX2.q];const P=FX2.P;
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>=p.l){P.splice(i,1);continue}const k=Math.pow(.5,dt*p.d);if(!p.spd){p.vx*=k;p.vy*=k}else{p.vx*=Math.pow(.5,dt*p.d*2);p.vy*=Math.pow(.5,dt*p.d*2)}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.wob)p.x+=Math.sin(p.t*9+p.r)*18*dt}
 for(const L of [FX2.D,FX2.B,FX2.L,FX2.S||[],FX2.SL])for(let i=L.length-1;i>=0;i--){const o=L[i];o.t+=dt;if(o.t>=o.l)L.splice(i,1)}
 FX2.ca=Math.max(0,FX2.ca-dt*1.8)};
/* ---------- dibujado de partículas y rayos (espacio mundo) ---------- */
FX2.draw=function(cx,T){const GS=FX.glowSprite;
 for(let pass=0;pass<2;pass++){cx.globalCompositeOperation=pass?'source-over':'lighter';
 for(const p of FX2.P){if((p.k==='sm'||p.k==='sh'||p.k==='lf')!==!!pass)continue;const f=p.t/p.l,a=1-f;
  switch(p.k){
  case'e':{cx.globalCompositeOperation='lighter';const s=p.s*(1-f*.55);cx.globalAlpha=a*.85;cx.drawImage(GS(p.c),p.x-s*2.2,p.y-s*2.2,s*4.4,s*4.4);cx.globalAlpha=a*(f<.55?1:0);cx.fillStyle=p.c2||'#fff';cx.fillRect(p.x-s*.35,p.y-s*.35,s*.7,s*.7);break}
  case'wp':{cx.globalCompositeOperation='lighter';cx.globalAlpha=a*.7;const s=p.s*(1.4+f);cx.drawImage(GS(p.c),p.x-s*2,p.y-s*2,s*4,s*4);break}
  case'sm':{cx.globalCompositeOperation='source-over';cx.globalAlpha=a*.42;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*(.7+f*1.2),0,TAU);cx.fill();break}
  case'sh':{cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,a*2);cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);const s=p.s;cx.fillStyle=p.c;cx.beginPath();cx.moveTo(s,0);cx.lineTo(-s*.7,s*.6);cx.lineTo(-s*.5,-s*.7);cx.closePath();cx.fill();cx.strokeStyle=p.c2||'#fff';cx.lineWidth=1;cx.globalAlpha*=.8;cx.stroke();cx.restore();break}
  case'dr':{cx.globalCompositeOperation='lighter';cx.globalAlpha=a*.9;const sp=Math.hypot(p.vx,p.vy),L=Math.min(10,sp*.035)+p.s;cx.strokeStyle=p.c;cx.lineWidth=p.s;cx.lineCap='round';const nx=sp?p.vx/sp:0,ny=sp?p.vy/sp:0;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-nx*L,p.y-ny*L);cx.stroke();break}
  case'lf':{cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,a*2);cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.scale(1,Math.abs(Math.cos(p.t*7+p.s))*.8+.2);cx.fillStyle=p.c;cx.beginPath();cx.ellipse(0,0,p.s*1.6,p.s*.8,0,0,TAU);cx.fill();cx.restore();break}
  case'bb':{cx.globalCompositeOperation='lighter';cx.globalAlpha=a*.8;cx.strokeStyle=p.c;cx.lineWidth=1;cx.beginPath();cx.arc(p.x,p.y,p.s*(1+f*.5),0,TAU);cx.stroke();cx.fillStyle='#fff';cx.fillRect(p.x-p.s*.4,p.y-p.s*.5,1.2,1.2);break}
  case'st':{cx.globalCompositeOperation='lighter';cx.globalAlpha=a;cx.fillStyle=p.c;const s=p.s*(.5+.5*Math.sin(p.t*28));cx.beginPath();cx.moveTo(p.x,p.y-s*1.5);cx.lineTo(p.x+s*.28,p.y);cx.lineTo(p.x,p.y+s*1.5);cx.lineTo(p.x-s*.28,p.y);cx.closePath();cx.fill();cx.beginPath();cx.moveTo(p.x-s*1.5,p.y);cx.lineTo(p.x,p.y+s*.28);cx.lineTo(p.x+s*1.5,p.y);cx.lineTo(p.x,p.y-s*.28);cx.closePath();cx.fill();break}
  case'ln':{cx.globalCompositeOperation='lighter';const e=1-Math.pow(1-f,2),dx=Math.cos(p.a),dy=Math.sin(p.a),d0=p.spd?0:p.len*.35*e,d1=p.spd?p.len:p.len*(.35+e*.9);cx.globalAlpha=a;cx.strokeStyle=p.c;cx.lineWidth=p.s*(1-f*.6);cx.lineCap='round';cx.beginPath();cx.moveTo(p.x+dx*d0,p.y+dy*d0);cx.lineTo(p.x+dx*d1*(p.spd?1:1),p.y+dy*d1);cx.stroke();break}
  case'stb':{cx.globalCompositeOperation='lighter';cx.globalAlpha=a;cx.fillStyle=p.c;const s=p.s*(.4+f*.8);for(let i=0;i<4;i++){cx.save();cx.translate(p.x,p.y);cx.rotate(i*Math.PI/4);cx.beginPath();cx.moveTo(-s,0);cx.lineTo(0,-s*.1);cx.lineTo(s,0);cx.lineTo(0,s*.1);cx.closePath();cx.fill();cx.restore()}break}}}}
 for(const b of FX2.B)drawBolt(cx,b);drawSlashes(cx);
 /* ondas de choque: anillo con refracción (borde luminoso + borde oscuro) */
 for(const s of FX2.S||[]){const f=s.t/s.l,e=1-Math.pow(1-f,2.4),r=s.r*e,a=(1-f);cx.globalCompositeOperation='lighter';cx.globalAlpha=a*.55;cx.strokeStyle=s.c;cx.lineWidth=Math.max(1,10*(1-f));cx.beginPath();cx.arc(s.x,s.y,r,0,TAU);cx.stroke();cx.globalAlpha=a*.9;cx.strokeStyle='#fff';cx.lineWidth=Math.max(.8,2.4*(1-f));cx.stroke();cx.globalCompositeOperation='source-over';cx.globalAlpha=a*.3;cx.strokeStyle='#000';cx.lineWidth=Math.max(1,5*(1-f));cx.beginPath();cx.arc(s.x,s.y,r*.93,0,TAU);cx.stroke()}
 cx.globalAlpha=1;cx.globalCompositeOperation='source-over'};
/* ---------- luces (se dibujan tras el etalonaje, en espacio mundo) ---------- */
FX2.LUM={glacier:.3,coast:.5,meadow:.55};
FX2.drawLights=function(cx,T,amb){amb=amb==null?1:amb;const GS=FX.glowSprite;cx.globalCompositeOperation='lighter';
 for(const l of FX2.L){const f=l.t/l.l,a=l.a*(1-f)*(1-f*.3),r=l.r*(1+f*.25);cx.globalAlpha=a*amb;cx.drawImage(GS(l.c),l.x-r,l.y-r,r*2,r*2)}
 for(const l of FX2.FL){cx.globalAlpha=l[4]*amb;const r=l[2];cx.drawImage(GS(l[3]),l[0]-r,l[1]-r,r*2,r*2)}
 FX2.FL.length=0;cx.globalAlpha=1;cx.globalCompositeOperation='source-over'};
/* ---------- etalonaje por escenario + niebla + rayos de luz (espacio pantalla) ---------- */
const GRADE={meadow:['#fff4d8',.0,'#ffe9a8'],cave:['#7d7a96',.0,'#6a7cff'],coast:['#fff8ec',.0,'#bfe8ff'],tower:['#8c78b8',.0,'#b080ff'],forest:['#7fa890',.0,'#9affb0'],volcano:['#b8786a',.0,'#ff7a30'],glacier:['#d2e2ff',.0,'#bfe0ff']};
const FOG={cave:['#7a8aa8',.16],tower:['#b090e0',.2],forest:['#9fd0a8',.14],glacier:['#ffffff',.14],volcano:['#ff8a50',.07],coast:['#ffffff',.05]};
let fogC=null;
function mkFog(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');let s=11;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const x=rn()*512,y=rn()*512,r=40+rn()*90;for(const ox of [-512,0,512])for(const oy of [-512,0,512]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}return c}
const tintCache={};
function tinted(col){let c=tintCache[col];if(c)return c;c=tintCache[col]=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.drawImage(fogC,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,512,512);return c}
FX2.screen=function(cx,o){/* o:{stage,W,H,T,camx,camy,boss,arena} */
 const q=FX2.q,st=o.stage,g=o.arena?[o.arena.grade||'#8a86b0']:GRADE[st]||['#fff'];
 /* niebla en capas con parallax */
 if(q<2){const f=o.arena?[o.arena.fog||'#9a90c0',o.arena.fogA||.12]:FOG[st];if(f){if(!fogC)fogC=mkFog();const im=tinted(f[0]);
  for(let L=0;L<1;L++){const sc=L?1.6:1,par=L?.5:.3,dx=-(o.camx*par)+o.T*(L?-9:6),dy=-(o.camy*par)+o.T*(L?3:-2),sz=512*sc;cx.globalAlpha=f[1]*(L?.8:1);
   const ox=((dx%sz)+sz)%sz,oy=((dy%sz)+sz)%sz;for(let x=ox-sz;x<o.W;x+=sz)for(let y=oy-sz;y<o.H;y+=sz)cx.drawImage(im,x,y,sz,sz)}cx.globalAlpha=1}}
 /* rayos de luz diagonales (praderas, bosque, costa) */
 if(q<2&&(st==='meadow'||st==='forest'||st==='coast')&&!o.arena){if(!FX2._ray){const c=document.createElement('canvas');c.width=128;c.height=8;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'rgba(255,240,180,0)');gr.addColorStop(.5,'rgba(255,240,180,1)');gr.addColorStop(1,'rgba(255,240,180,0)');g.fillStyle=gr;g.fillRect(0,0,128,8);FX2._ray=c}
  cx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const x=((i*o.W/2.6+o.T*8*(i%2?1:-.6)-o.camx*.12)%(o.W*1.3)+o.W*1.3)%(o.W*1.3)-o.W*.15,w=70+i*30;cx.globalAlpha=(.05+.025*Math.sin(o.T*.6+i*2))*(st==='forest'?1.3:1);cx.save();cx.translate(x,0);cx.transform(1,0,-.45,1,0,0);cx.drawImage(FX2._ray,-40,0,w+80,o.H*1.1);cx.restore()}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
 /* etalonaje (multiply) */
 if(g[0]!=='#fff'&&g[0]!=='#fff8ec'&&g[0]!=='#fff4d8'){cx.globalCompositeOperation='multiply';cx.fillStyle=g[0];cx.fillRect(0,0,o.W,o.H);cx.globalCompositeOperation='source-over'}};
FX2.aberr=function(cx,cv,W,H,tmp){if(FX2.ca<=.02||FX2.q>0)return tmp;const a=Math.min(1,FX2.ca),sh=Math.max(1,a*6);
 if(!tmp){tmp=document.createElement('canvas')}if(tmp.width!==cv.width||tmp.height!==cv.height){tmp.width=cv.width;tmp.height=cv.height}
 const g=tmp.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(cv,0,0);
 cx.globalCompositeOperation='lighter';
 cx.globalAlpha=.35*a;cx.drawImage(tmp,-sh,0,W,H);cx.drawImage(tmp,sh,0,W,H);
 cx.globalAlpha=1;cx.globalCompositeOperation='source-over';return tmp};


/* ================= ATAQUES DE JEFE ================= */
/* rayo procedural: halo ondulante + núcleo blanco + chispas a lo largo + luz y marca en el extremo */
FX2.beam=function(cx,b,type,k,T,dt){const [c1,c2,c3]=pal(type),w=b.w*(.6+.4*k),L=b.len;cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.globalCompositeOperation='lighter';
 for(const [m,col,al] of [[2.6,c1,.22],[1.7,c1,.4],[1,c2,.55]]){cx.globalAlpha=al*k;cx.fillStyle=col;cx.beginPath();const n=Math.max(8,L/22|0);
  for(let i=0;i<=n;i++){const x=L*i/n,o=Math.sin(x*.05-T*18+m)*w*.18*m;cx.lineTo(x,-w*m*.5+o)}for(let i=n;i>=0;i--){const x=L*i/n,o=Math.sin(x*.05-T*18+m*2)*w*.18*m;cx.lineTo(x,w*m*.5+o)}cx.closePath();cx.fill()}
 if(type==='electric'||type==='dragon'){cx.globalAlpha=k;cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();for(let x=0;x<=L;x+=18)cx.lineTo(x,(Math.random()-.5)*w*.9);cx.stroke()}
 cx.globalAlpha=k;cx.fillStyle=c3;cx.fillRect(0,-w*.16,L,w*.32);
 /* anillos que viajan por el rayo */
 cx.globalAlpha=.5*k;cx.strokeStyle=c2;cx.lineWidth=1.6;for(let i=0;i<5;i++){const x=((T*380+i*L/5)%L);cx.beginPath();cx.ellipse(x,0,w*.12,w*.62,0,0,TAU);cx.stroke()}
 cx.restore();cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 const ex=b.x+Math.cos(b.a)*L,ey=b.y+Math.sin(b.a)*L;FX2.lt(b.x,b.y,w*3.4,c1,.8*k);FX2.lt(ex,ey,w*3,c1,.7*k);
 if(R()<dt*40*k){const d=R()*L;pt('e',b.x+Math.cos(b.a)*d+(R()-.5)*w,b.y+Math.sin(b.a)*d+(R()-.5)*w,(R()-.5)*60,-20-R()*40,.4,2+R()*2,c1,{d:2,c2})}
 if(R()<dt*12*k){FX2.impact(ex,ey,type,.7,b.a+Math.PI)}};
/* telegrafía circular: runa giratoria + motas que convergen */
FX2.tele=function(cx,t,col,f,T,dt){const [c1,c2]=pal(t.type||'fire'),r=t.r;cx.save();cx.translate(t.x,t.y);cx.globalCompositeOperation='lighter';cx.strokeStyle=c1;cx.lineWidth=1.6;cx.globalAlpha=.55;cx.rotate(T*.8);
 for(const m of [.62,.84]){cx.beginPath();cx.setLineDash([r*.12,r*.1]);cx.arc(0,0,r*m,0,TAU);cx.stroke()}cx.setLineDash([]);
 const n=5;cx.rotate(-T*1.6);cx.beginPath();for(let i=0;i<=n*2;i+=2){const an=i/(n*2)*TAU*2;cx.lineTo(Math.cos(an)*r*.58,Math.sin(an)*r*.58)}cx.stroke();cx.restore();cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 if(R()<dt*(FX2.q?14:30)){const a=R()*TAU;pt('e',t.x+Math.cos(a)*r,t.y+Math.sin(a)*r*.9,-Math.cos(a)*r*1.1*(.8+f),-Math.sin(a)*r*.99*(.8+f),.5,2+R()*1.6,c1,{d:.2,c2})}
 FX2.lt(t.x,t.y,r*1.2,c1,.25+.35*f)};
/* carga del jefe antes de atacar */
FX2.charge=function(x,y,r,type){const [c1,c2,c3]=pal(type);FX2.light(x,y,r*4,c1,.5,.8);for(let i=0,n=nq(16);i<n;i++){const a=R()*TAU,d=r*(2.2+R()*1.6);pt('e',x+Math.cos(a)*d,y+Math.sin(a)*d,-Math.cos(a)*d*2.2,-Math.sin(a)*d*2.2,.45,2.4+R()*2,i%2?c1:c2,{d:.3,c2:c3})}};
/* pilar de luz de golpes que caen del cielo */
FX2.pillar=function(cx,s,type,f){const [c1,c2,c3]=pal(type),w=s.r*(.35+.65*f);cx.globalCompositeOperation='lighter';
 const g=cx.createLinearGradient(0,s.y-260,0,s.y);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,c1);cx.fillStyle=g;cx.globalAlpha=.1+.35*f*f;cx.fillRect(s.x-w*.5,s.y-260,w,260);
 cx.globalAlpha=.3+.5*f;cx.fillStyle=c3;cx.fillRect(s.x-w*.08,s.y-260,w*.16,260);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';FX2.lt(s.x,s.y,s.r*1.6,c1,.35*f)};

/* ================= ATAQUES DEL JUGADOR POR CATEGORÍA ================= */
FX2.SL=[];
/* tajo: media luna barrida con borde incandescente y chispas */
FX2.slash=function(x,y,a,r,type){const [c1,c2,c3]=pal(type);if(FX2.SL.length>8)FX2.SL.shift();FX2.SL.push({x,y,a,r,t:0,l:.28,c1,c2,c3,w:1.05});FX2.light(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*1.2,c1,.2,.6)};
function drawSlashes(cx){for(const q of FX2.SL){const f=q.t/q.l,head=Math.min(1,f/.45),a0=q.a-q.w,a1=a0+2*q.w*head,fade=1-Math.max(0,(f-.3)/.7);if(fade<=0)continue;
 cx.save();cx.translate(q.x,q.y);cx.globalCompositeOperation='lighter';
 for(const [k,col,al] of [[1,q.c1,.35],[.78,q.c2,.6],[.55,q.c3,.95]]){const ro=q.r*(.92+.12*f),ri=q.r*(.5+.18*k);cx.globalAlpha=al*fade;cx.fillStyle=col;cx.beginPath();cx.arc(0,0,ro*k+ (1-k)*6,a0,a1);cx.arc(Math.cos(q.a)*-q.r*.22,Math.sin(q.a)*-q.r*.22,ri,a1,a0,true);cx.closePath();cx.fill()}
 cx.globalAlpha=fade;cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(0,0,q.r*(.92+.12*f),Math.max(a0,a1-.5),a1);cx.stroke();cx.restore();
 if(f<.5&&R()<.7)pt('e',q.x+Math.cos(a1)*q.r,q.y+Math.sin(a1)*q.r,Math.cos(a1+1.57)*90,Math.sin(a1+1.57)*90,.3,2,q.c2,{d:2.4,c2:q.c3})}
 cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
/* aura: anillo y motas orbitando hacia fuera */
FX2.aura=function(x,y,r,type){const [c1,c2]=pal(type);FX2.shock(x,y,r,c1,.45);FX2.light(x,y,r*1.4,c1,.3,.5);for(let i=0,n=nq(14);i<n;i++){const a=i/n*TAU,sp=r*1.6;pt('wp',x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.2,Math.cos(a)*sp+Math.cos(a+1.57)*60,Math.sin(a)*sp+Math.sin(a+1.57)*60,.5,2.6,i%2?c1:c2,{d:2.2})}};
/* zona persistente por tipo */
FX2.zone=function(cx,z,T,dt,a){if(z.pull)return FX2.vortex(cx,z,T,dt,a);if(z.m==='steam'){if(R()<dt*20)pt('wp',z.x+(R()-.5)*z.r*1.4,z.y+(R()-.5)*z.r*.8,0,-24,1,5+R()*4,'#e8f2fa');return}const [c1,c2,c3]=pal(z.type),r=z.r,t=z.t;cx.save();cx.translate(z.x,z.y);cx.globalCompositeOperation='lighter';let s=(z.x*7+z.y*13)|0||1;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 switch(z.type){
 case'fire':case'dragon':for(let i=0;i<9;i++){const an=rn()*TAU,d=Math.sqrt(rn())*r*.85,x=Math.cos(an)*d,y=Math.sin(an)*d*.7,h=(10+rn()*16)*(.7+.3*Math.sin(T*9+i*2));cx.globalAlpha=a*.7;const g=cx.createLinearGradient(0,y,0,y-h);g.addColorStop(0,c1);g.addColorStop(1,'rgba(255,200,80,0)');cx.fillStyle=g;cx.beginPath();cx.moveTo(x-5,y);cx.quadraticCurveTo(x-2+Math.sin(T*7+i)*3,y-h*.6,x,y-h);cx.quadraticCurveTo(x+2,y-h*.5,x+5,y);cx.fill()}
  if(R()<dt*10)pt('e',z.x+(R()-.5)*r*1.4,z.y+(R()-.5)*r*.8,0,-30,.8,2,c1,{g:-30,d:1,c2});break;
 case'water':for(let i=0;i<3;i++){const ph=(T*.7+i/3)%1;cx.globalAlpha=a*.6*(1-ph);cx.strokeStyle=c2;cx.lineWidth=2;cx.beginPath();cx.ellipse(0,0,r*ph,r*ph*.62,0,0,TAU);cx.stroke()}
  if(R()<dt*8)pt('dr',z.x+(R()-.5)*r,z.y+(R()-.5)*r*.6,0,-70,.5,1.8,c2,{g:260,d:.3});break;
 case'ice':for(let i=0;i<8;i++){const an=rn()*TAU,d=Math.sqrt(rn())*r*.8,x=Math.cos(an)*d,y=Math.sin(an)*d*.7,h=(8+rn()*14)*Math.min(1,t*4);cx.globalAlpha=a*.75;cx.fillStyle=c2;cx.beginPath();cx.moveTo(x-3,y);cx.lineTo(x,y-h);cx.lineTo(x+3,y);cx.fill();cx.globalAlpha=a*.5;cx.fillStyle='#fff';cx.beginPath();cx.moveTo(x-1,y);cx.lineTo(x,y-h);cx.lineTo(x+1,y);cx.fill()}
  if(R()<dt*8)pt('st',z.x+(R()-.5)*r*1.4,z.y+(R()-.5)*r*.8,0,-8,.6,2.4,'#fff');break;
 case'electric':if(R()<dt*7){const an=R()*TAU,d=R()*r;FX2.bolt(z.x+Math.cos(an)*d,z.y+Math.sin(an)*d*.7,z.x+Math.cos(an)*d+(R()-.5)*30,z.y+Math.sin(an)*d*.7-26-R()*20,c1,1.4,.12,0)}break;
 case'poison':if(R()<dt*9)pt('bb',z.x+(R()-.5)*r*1.4,z.y+(R()-.5)*r*.8,0,-22,.9,2+R()*2.4,c2);cx.globalCompositeOperation='source-over';cx.globalAlpha=a*.25;cx.fillStyle='#4a1a66';cx.beginPath();cx.ellipse(0,0,r*.9,r*.55,0,0,TAU);cx.fill();break;
 case'grass':if(R()<dt*10)pt('lf',z.x+(R()-.5)*r*1.4,z.y+(R()-.5)*r*.8,(R()-.5)*20,-24,1,2.6,R()<.5?c1:c2,{g:-6,d:.8,vr:4});break;
 default:cx.globalAlpha=a*.5;cx.strokeStyle=c1;cx.lineWidth=1.6;cx.rotate(T*.7);for(let i=0;i<6;i++){const an=i/6*TAU;cx.beginPath();cx.moveTo(Math.cos(an)*r*.3,Math.sin(an)*r*.3*.7);cx.lineTo(Math.cos(an+.5)*r*.85,Math.sin(an+.5)*r*.85*.7);cx.stroke()}
  if(R()<dt*8)pt('wp',z.x+(R()-.5)*r*1.4,z.y+(R()-.5)*r*.8,0,-18,.9,2.6,c1)}
 cx.restore();cx.globalAlpha=1;cx.globalCompositeOperation='source-over';FX2.lt(z.x,z.y,r*1.1,c1,.3*a)};
/* escudo hexagonal de Protección */
FX2.shield=function(cx,x,y,T){cx.save();cx.translate(x,y);cx.globalCompositeOperation='lighter';const r=28;
 for(let i=0;i<6;i++){const a0=i/6*TAU+T*.8,a1=(i+1)/6*TAU+T*.8;cx.globalAlpha=.25+.2*Math.sin(T*6+i);cx.fillStyle='#8ce6ff';cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(a0)*r,Math.sin(a0)*r);cx.lineTo(Math.cos(a1)*r,Math.sin(a1)*r);cx.closePath();cx.fill();cx.globalAlpha=.9;cx.strokeStyle='#dffaff';cx.lineWidth=1.2;cx.stroke()}
 cx.restore();cx.globalAlpha=1;cx.globalCompositeOperation='source-over';FX2.lt(x,y,60,'#8ce6ff',.4)};

/* ================= HABILIDADES ESPECIALES Y REACCIONES ================= */
FX2.trap=function(cx,t,T){const [c1,c2]=pal(t.type),armed=t.t>=t.arm,pu=armed?.6+.4*Math.sin(T*6+t.x):.3,a=Math.min(1,(t.life-t.t)/1.5);cx.save();cx.translate(t.x,t.y);cx.globalAlpha=a;
 cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(0,3,11,5,0,0,TAU);cx.fill();cx.fillStyle='#2a1a33';cx.beginPath();cx.ellipse(0,1,9,4.5,0,0,TAU);cx.fill();
 cx.fillStyle=c1;for(let i=0;i<6;i++){const an=i/6*TAU;cx.beginPath();cx.moveTo(Math.cos(an)*3,Math.sin(an)*1.6);cx.lineTo(Math.cos(an+.3)*8,Math.sin(an+.3)*4);cx.lineTo(Math.cos(an)*5,Math.sin(an)*2.5-7);cx.closePath();cx.fill()}
 cx.globalCompositeOperation='lighter';cx.globalAlpha=a*pu*.7;cx.strokeStyle=c2;cx.lineWidth=1.4;cx.beginPath();cx.ellipse(0,1,12+Math.sin(T*6)*1.5,6,0,0,TAU);cx.stroke();cx.restore();cx.globalCompositeOperation='source-over';cx.globalAlpha=1};
FX2.decoyDraw=function(cx,C,T){const f=C.t/C.dur,a=1;cx.save();cx.translate(C.x,C.y);
 cx.globalCompositeOperation='lighter';cx.globalAlpha=.25+.15*Math.sin(T*8);cx.strokeStyle='#ffe9b0';cx.lineWidth=1.5;cx.setLineDash([6,6]);cx.lineDashOffset=-T*14;cx.beginPath();cx.ellipse(0,4,C.r*.9,C.r*.55,0,0,TAU);cx.stroke();cx.setLineDash([]);cx.globalCompositeOperation='source-over';cx.globalAlpha=a;
 cx.fillStyle='rgba(0,0,0,.3)';cx.beginPath();cx.ellipse(0,10,10,4,0,0,TAU);cx.fill();const wob=Math.sin(T*10)*(.04+f*.12);cx.rotate(wob);
 cx.fillStyle='#d9b28a';cx.beginPath();cx.ellipse(0,0,10,12,0,0,TAU);cx.fill();cx.strokeStyle='#8a6a48';cx.lineWidth=1.2;cx.stroke();
 cx.fillStyle='#e8c8a0';cx.beginPath();cx.arc(0,-13,8,0,TAU);cx.fill();cx.stroke();cx.strokeStyle='#4a3420';cx.lineWidth=1.4;for(const dx of[-3,3]){cx.beginPath();cx.moveTo(dx-1.6,-15);cx.lineTo(dx+1.6,-12);cx.moveTo(dx+1.6,-15);cx.lineTo(dx-1.6,-12);cx.stroke()}
 cx.beginPath();cx.moveTo(-3,-9);cx.lineTo(3,-9);cx.stroke();cx.setLineDash([2,2]);cx.beginPath();cx.moveTo(0,-4);cx.lineTo(0,9);cx.stroke();cx.setLineDash([]);
 if(f>.6){cx.globalAlpha=(f-.6)/.4*(.5+.5*Math.sin(T*30));cx.fillStyle='#fff';cx.beginPath();cx.ellipse(0,0,11,13,0,0,TAU);cx.fill()}cx.restore();cx.globalAlpha=1;FX2.lt(C.x,C.y,60,'#ffe9b0',.3)};
FX2.digMound=function(cx,P,T){cx.save();cx.translate(P.x,P.y+7);cx.fillStyle='rgba(0,0,0,.3)';cx.beginPath();cx.ellipse(0,3,17,6,0,0,TAU);cx.fill();
 const g=cx.createRadialGradient(-3,-4,1,0,0,16);g.addColorStop(0,'#c49a54');g.addColorStop(1,'#6e4e26');cx.fillStyle=g;cx.beginPath();cx.ellipse(0,0,14+Math.sin(T*14)*1.2,7,0,0,TAU);cx.fill();
 cx.fillStyle='#8a6636';for(let i=0;i<5;i++){const an=i*1.9+T*3;cx.beginPath();cx.arc(Math.cos(an)*9,Math.sin(an)*3.6-2,1.7+((i*7)%3)*.4,0,TAU);cx.fill()}cx.restore();
 if(R()<.5)pt('sm',P.x+(R()-.5)*16,P.y+8,(R()-.5)*30,-10-R()*20,.5,3+R()*3,'#9a7a4a',{d:2});if(R()<.4)pt('sh',P.x,P.y+6,(R()-.5)*90,-60-R()*50,.5,2+R()*2,'#7c5a30',{g:300,d:.8,vr:8,c2:'#ecd08c'})};
FX2.auraMark=function(cx,e,T){const c=pal(e.aura.t)[0],a=e.aura,r=e.r+3,k=Math.min(1,a.l/1.2);cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.85*k;const GS=FX.glowSprite(c);
 for(let i=0;i<2;i++){const an=T*3+i*Math.PI;cx.drawImage(GS,e.x+Math.cos(an)*r-5,e.y-e.r*.5+Math.sin(an)*r*.45-5,10,10)}cx.globalAlpha=.35*k;cx.strokeStyle=c;cx.lineWidth=1.2;cx.beginPath();cx.ellipse(e.x,e.y-e.r*.5,r,r*.45,0,0,TAU);cx.stroke();cx.restore();cx.globalCompositeOperation='source-over';cx.globalAlpha=1};
FX2.dash=function(x0,y0,x1,y1,type){const [c1,c2,c3]=pal(type),a=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);FX2.light((x0+x1)/2,(y0+y1)/2,L*.7,c1,.25,.6);
 for(let d=0;d<L;d+=nq(1)*10){const x=x0+Math.cos(a)*d,y=y0+Math.sin(a)*d;pt('ln',x,y+(R()-.5)*14,0,0,.22+R()*.12,1.4+R()*1.4,R()<.5?c1:c2,{a:a+Math.PI,len:14+R()*22,d:0})}
 pt('stb',x0,y0,0,0,.2,16,c3);pt('stb',x1,y1,0,0,.24,22,c3);FX2.shock(x1,y1,38,c1,.3)};
FX2.react=function(x,y,ta,tb,key){const pa=pal(ta),pb=pal(tb),big={swirl:95,blast:100,storm:95,blizz:120,magma:60,shock:150}[key]||58;FX2.impact(x,y,ta,1.5);FX2.impact(x,y,tb,1.5);
 FX2.shock(x,y,big,pa[0],.5);FX2.shock(x,y,big*.7,pb[0],.4);FX2.light(x,y,big*1.6,pa[1],.35,.9);
 for(let i=0,n=nq(10);i<n;i++){const a=i/n*TAU;pt('st',x+Math.cos(a)*8,y+Math.sin(a)*8,Math.cos(a)*90,Math.sin(a)*90,.5,3,i%2?pa[1]:pb[1],{d:2})}};
/* remolino (zona con atracción) */
FX2.vortex=function(cx,z,T,dt,a){const [c1,c2,c3]=pal(z.type),r=z.r;cx.save();cx.translate(z.x,z.y);cx.globalCompositeOperation='lighter';
 for(let arm=0;arm<4;arm++){cx.globalAlpha=a*.55;cx.strokeStyle=arm%2?c2:c1;cx.lineWidth=3-arm*.35;cx.beginPath();for(let i=0;i<=26;i++){const f=i/26,an=T*5+arm*TAU/4+f*5.2,rr=r*1.35*(1-f*.92);cx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.62)}cx.stroke()}
 cx.globalAlpha=a*.5;const g=cx.createRadialGradient(0,0,2,0,0,r*.6);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');cx.globalCompositeOperation='source-over';cx.fillStyle=g;cx.beginPath();cx.ellipse(0,0,r*.6,r*.4,0,0,TAU);cx.fill();cx.restore();
 if(R()<dt*(FX2.q?18:34)){const an=R()*TAU,d=r*1.6;pt('e',z.x+Math.cos(an)*d,z.y+Math.sin(an)*d*.62,-Math.cos(an)*d*1.4,-Math.sin(an)*d*.9,.8,2+R()*1.6,R()<.5?c1:c2,{d:.3,c2:c3})}FX2.lt(z.x,z.y,r*1.2,c1,.3*a)};
/* ================= ARENAS DE JEFE ================= */
const AR={ /* dex → estilo */
 144:'ice',146:'volcano',145:'storm',151:'psychic',150:'psychic',1150:'psychic',386:'psychic',149:'dragon',130:'sea',99:'sea',1160:'sea',94:'ghost',487:'void',448:'fight',257:'volcano',95:'rock',241:'meadow'};
const ST={
 ice:{lum:.28,void:'#0b1a28',c0:'#d7f0fa',c1:'#86b4d2',plate:['#c4e4f2','#b3d6e8','#cfe9f5'],edge:'#eaffff',grade:'#cfe0ff',fog:'#ffffff',fogA:.16,amb:'#bfe8ff'},
 volcano:{void:'#120606',c0:'#3a1c14',c1:'#170a08',plate:['#2a1510','#33190f','#22110c'],edge:'#ff5a1a',grade:'#c89080',fog:'#ff8a50',fogA:.1,amb:'#ff7a30'},
 storm:{void:'#070b14',c0:'#46526a',c1:'#1e2638',plate:['#3a4458','#434e64','#323c50'],edge:'#9fb8e8',grade:'#8c98c0',fog:'#7a8aa8',fogA:.14,amb:'#8ab0ff'},
 psychic:{void:'#07040f',c0:'#3b2a72',c1:'#150c30',plate:['#2c2058','#35276a','#241a4a'],edge:'#ff7ad0',grade:'#a898d8',fog:'#a070e0',fogA:.14,amb:'#ff7ad0'},
 dragon:{void:'#070a1a',c0:'#3a4a96',c1:'#141c44',plate:['#2c3a7c','#34448a','#26326c'],edge:'#ffd24a',grade:'#9aa8e0',fog:'#9ab0ff',fogA:.1,amb:'#ffd86a'},
 sea:{lum:.5,void:'#04101e',c0:'#2a78c0',c1:'#0e3260',plate:['#256cb0','#2a78c0','#205fa0'],edge:'#e8fbff',grade:'#a8d0f0',fog:'#cfeeff',fogA:.08,amb:'#9fe0ff'},
 ghost:{void:'#07040e',c0:'#3a2a58',c1:'#140c26',plate:['#2c2048','#352854','#241a3c'],edge:'#b080ff',grade:'#9078c0',fog:'#b090e0',fogA:.2,amb:'#b080ff'},
 void:{void:'#050208',c0:'#3a1228',c1:'#0e0612',plate:['#2a1020','#33142a','#1e0c18'],edge:'#ff6a3a',grade:'#b07890',fog:'#c05a80',fogA:.18,amb:'#ff6a3a'},
 fight:{lum:.6,void:'#100a06',c0:'#7a6650',c1:'#3e3224',plate:['#6e5c48','#7a6650','#605040'],edge:'#ffb050',grade:'#d8b898',fog:'#ffd6a0',fogA:.05,amb:'#ffa040'},
 rock:{lum:.45,void:'#120d08',c0:'#b8996a',c1:'#6e5632',plate:['#a88a5c','#b8996a','#98794c'],edge:'#e2cf9c',grade:'#d8c0a0',fog:'#d8c090',fogA:.08,amb:'#ffd8a0'},
 meadow:{lum:.4,void:'#0a1408',c0:'#78b45c',c1:'#3c6e32',plate:['#6aa850','#78b45c','#5c9846'],edge:'#fff0a0',grade:'#fff0d0',fog:'#ffffff',fogA:.04,amb:'#ffe8a0'}};
FX2.arena=function(r){const k=AR[r.dex0||r.dex]||{water:'sea',rock:'rock',ice:'ice',electric:'storm',fire:'volcano',psychic:'psychic',dragon:'dragon',ghost:'ghost',fighting:'fight',normal:'meadow'}[r.type]||'psychic';return Object.assign({k},ST[k])};
const AC={};
function bake(a,Rr){const key=a.k+'|'+Rr;if(AC[key])return AC[key];const S=Rr*2+8,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');let s=a.k.length*313+7;const rn=()=>(s=(s*16807)%2147483647)/2147483647;const C=S/2;
 g.save();g.beginPath();g.arc(C,C,Rr,0,TAU);g.clip();
 const gr=g.createRadialGradient(C,C,10,C,C,Rr);gr.addColorStop(0,a.c0);gr.addColorStop(1,a.c1);g.fillStyle=gr;g.fillRect(0,0,S,S);
 /* losas irregulares */
 const N=44;for(let y=-Rr;y<Rr;y+=N)for(let x=-Rr;x<Rr;x+=N){const px=C+x+(rn()-.5)*5,py=C+y+(rn()-.5)*5;if(Math.hypot(x+N/2,y+N/2)>Rr+N)continue;g.globalAlpha=a.k==='sea'?.22:.5;g.fillStyle=a.plate[(rn()*3)|0];g.fillRect(px+2,py+2,N-4,N-4);g.globalAlpha=.16;g.fillStyle='#fff';g.fillRect(px+2,py+2,N-4,2);g.fillStyle='#000';g.fillRect(px+2,py+N-4,N-4,2)}
 g.globalAlpha=1;
 const crack=(n,col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';for(let i=0;i<n;i++){let an=rn()*TAU,x=C+(rn()-.5)*Rr*1.6,y=C+(rn()-.5)*Rr*1.6;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++){an+=(rn()-.5)*1.1;x+=Math.cos(an)*(14+rn()*22);y+=Math.sin(an)*(14+rn()*22);g.lineTo(x,y)}g.stroke()}};
 switch(a.k){
 case'ice':crack(36,'rgba(60,110,150,.55)',1.4);crack(24,'rgba(255,255,255,.7)',1);for(let i=0;i<30;i++){const x=C+(rn()-.5)*Rr*1.8,y=C+(rn()-.5)*Rr*1.8,r=20+rn()*50,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}break;
 case'volcano':crack(30,'rgba(0,0,0,.6)',2);break;
 case'storm':for(let i=0;i<22;i++){const x=C+(rn()-.5)*Rr*1.7,y=C+(rn()-.5)*Rr*1.7,w=14+rn()*34;g.fillStyle='rgba(120,160,230,.28)';g.beginPath();g.ellipse(x,y,w,w*.5,0,0,TAU);g.fill();g.fillStyle='rgba(220,235,255,.35)';g.beginPath();g.ellipse(x-w*.25,y-w*.12,w*.35,w*.12,0,0,TAU);g.fill()}crack(16,'rgba(0,0,0,.5)',1.6);break;
 case'psychic':for(let i=0;i<150;i++){g.fillStyle='rgba(255,255,255,'+(.15+rn()*.6)+')';const z=rn()<.1?2:1;g.fillRect(C+(rn()-.5)*Rr*2,C+(rn()-.5)*Rr*2,z,z)}g.strokeStyle='rgba(255,122,208,.18)';g.lineWidth=1;for(let r=Rr*.2;r<Rr;r+=Rr*.16){g.beginPath();g.arc(C,C,r,0,TAU);g.stroke()}for(let i=0;i<12;i++){g.beginPath();g.moveTo(C,C);g.lineTo(C+Math.cos(i/12*TAU)*Rr,C+Math.sin(i/12*TAU)*Rr);g.stroke()}break;
 case'dragon':g.strokeStyle='rgba(255,210,74,.5)';g.lineWidth=2;for(let r=Rr*.3;r<Rr;r+=Rr*.22){g.beginPath();g.arc(C,C,r,0,TAU);g.stroke()}for(let i=0;i<8;i++){const an=i/8*TAU;g.beginPath();g.moveTo(C+Math.cos(an)*Rr*.3,C+Math.sin(an)*Rr*.3);g.lineTo(C+Math.cos(an)*Rr,C+Math.sin(an)*Rr);g.stroke()}crack(14,'rgba(0,0,0,.4)',1.4);break;
 case'sea':for(let i=0;i<60;i++){const x=C+(rn()-.5)*Rr*2,y=C+(rn()-.5)*Rr*2,w=18+rn()*40;g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1.4;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y-5,x+w,y);g.stroke()}break;
 case'ghost':case'void':crack(24,a.k==='void'?'rgba(255,100,40,.5)':'rgba(180,128,255,.35)',1.6);g.strokeStyle=a.edge;g.globalAlpha=.4;g.lineWidth=2;g.beginPath();g.arc(C,C,Rr*.55,0,TAU);g.stroke();g.globalAlpha=1;for(let i=0;i<14;i++){const an=i/14*TAU,x=C+Math.cos(an)*Rr*.9,y=C+Math.sin(an)*Rr*.9;g.fillStyle='rgba(20,10,30,.7)';g.beginPath();g.moveTo(x-5,y+8);g.lineTo(x-5,y-4);g.arc(x,y-4,5,Math.PI,0);g.lineTo(x+5,y+8);g.closePath();g.fill()}break;
 case'fight':g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=4;g.beginPath();g.arc(C,C,Rr*.62,0,TAU);g.stroke();g.strokeStyle='rgba(200,40,30,.55)';g.lineWidth=5;g.beginPath();g.arc(C,C,Rr*.3,0,TAU);g.stroke();crack(14,'rgba(0,0,0,.4)',1.4);break;
 case'rock':crack(30,'rgba(40,24,10,.65)',2);for(let i=0;i<16;i++){const an=i/16*TAU+rn()*.2,x=C+Math.cos(an)*Rr*.93,y=C+Math.sin(an)*Rr*.93,w=12+rn()*14;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x+3,y+w*.5,w,w*.5,0,0,TAU);g.fill();const q=g.createRadialGradient(x-w*.3,y-w*.3,2,x,y,w);q.addColorStop(0,'#c9b48a');q.addColorStop(1,'#6a5636');g.fillStyle=q;g.beginPath();g.ellipse(x,y,w,w*.8,0,0,TAU);g.fill()}break;
 case'meadow':for(let i=0;i<160;i++){g.fillStyle=['#fff','#ffd24a','#ff9ed8','#9fd0ff'][(rn()*4)|0];g.beginPath();g.arc(C+(rn()-.5)*Rr*2,C+(rn()-.5)*Rr*2,1.4+rn()*1.2,0,TAU);g.fill()}break}
 /* viñeta interior del borde */
 const eg=g.createRadialGradient(C,C,Rr*.78,C,C,Rr);eg.addColorStop(0,'rgba(0,0,0,0)');eg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=eg;g.fillRect(0,0,S,S);
 g.restore();return AC[key]={c,S}}
FX2.drawArena=function(cx,r,T,x0,y0,x1,y1){const a=FX2.arena(r),b=bake(a,r.R),cc=r.c;
 cx.fillStyle=a.void;cx.fillRect(x0,y0,x1-x0,y1-y0);
 /* fondo exterior: estrellas/ceniza lejanas con parallax */
 if(FX2.q<2){for(let i=0;i<26;i++){const px=((i*977%1000)/1000)*(x1-x0)+x0,py=((i*613%1000)/1000)*(y1-y0)+y0;cx.globalAlpha=.25+.25*Math.sin(T*1.3+i);cx.fillStyle=a.edge;cx.fillRect(px,py,1.5,1.5)}cx.globalAlpha=1}
 cx.drawImage(b.c,cc.x-b.S/2,cc.y-b.S/2);
 const R_=r.R;cx.save();cx.beginPath();cx.arc(cc.x,cc.y,R_,0,TAU);cx.clip();
 /* capa animada por estilo */
 cx.globalCompositeOperation='lighter';
 if(a.k==='volcano'||a.k==='void'){const pul=.55+.45*Math.sin(T*2);cx.globalAlpha=.5*pul;const gr=cx.createRadialGradient(cc.x,cc.y,R_*.78,cc.x,cc.y,R_);gr.addColorStop(0,'rgba(255,90,20,0)');gr.addColorStop(1,'rgba(255,90,20,.9)');cx.fillStyle=gr;cx.fillRect(cc.x-R_,cc.y-R_,R_*2,R_*2);
  cx.globalAlpha=.35*pul;cx.strokeStyle='#ff5a1a';cx.lineWidth=2;let s=5;const rn=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<16;i++){let an=rn()*TAU,rr=rn()*R_*.8,x=cc.x+Math.cos(an)*rr,y=cc.y+Math.sin(an)*rr;cx.beginPath();cx.moveTo(x,y);for(let j=0;j<5;j++){an+=(rn()-.5)*1.2;x+=Math.cos(an)*30;y+=Math.sin(an)*30;cx.lineTo(x,y)}cx.stroke()}
  if(R()<.25){const an=R()*TAU,rr=R()*R_*.9;pt('e',cc.x+Math.cos(an)*rr,cc.y+Math.sin(an)*rr,(R()-.5)*20,-30-R()*30,1+R()*.8,2+R()*2,'#ff7a21',{g:-20,d:.6,c2:'#ffd24a'})}}
 else if(a.k==='sea'){cx.globalAlpha=.22;cx.strokeStyle='#bfe8ff';cx.lineWidth=1.6;for(let i=0;i<14;i++){const ph=(T*.25+i/14)%1,rr=R_*ph;cx.globalAlpha=.25*(1-ph);cx.beginPath();cx.arc(cc.x,cc.y,rr,0,TAU);cx.stroke()}
  cx.globalAlpha=.16;cx.fillStyle='#e8fbff';for(let i=0;i<30;i++){const x=cc.x+((i*137.5)%(R_*2))-R_,y=cc.y+((i*83.3+T*14*(i%3+1))%(R_*2))-R_;cx.fillRect(x,y,2,1)}}
 else if(a.k==='psychic'){cx.globalAlpha=.4;cx.strokeStyle='#ff7ad0';cx.lineWidth=2;for(let k=0;k<3;k++){cx.save();cx.translate(cc.x,cc.y);cx.rotate(T*(k%2?-.12:.1)+k);cx.beginPath();for(let i=0;i<6;i++){const an=i/6*TAU;cx.lineTo(Math.cos(an)*R_*(.35+k*.2),Math.sin(an)*R_*(.35+k*.2))}cx.closePath();cx.stroke();cx.restore()}
  if(R()<.3){const an=R()*TAU,rr=R()*R_*.9;pt('st',cc.x+Math.cos(an)*rr,cc.y+Math.sin(an)*rr,0,-10,1.2,2.4+R()*2,'#ffd0f0')}}
 else if(a.k==='dragon'){cx.globalAlpha=.4+.2*Math.sin(T*2);cx.strokeStyle='#ffd24a';cx.lineWidth=2.4;cx.save();cx.translate(cc.x,cc.y);cx.rotate(T*.15);cx.setLineDash([22,16]);for(const f of [.46,.7]){cx.beginPath();cx.arc(0,0,R_*f,0,TAU);cx.stroke()}cx.restore()}
 else if(a.k==='ice'){cx.globalAlpha=.7;for(let i=0;i<12;i++){const x=cc.x+(Math.sin(i*7.7)*.9)*R_,y=cc.y+(Math.cos(i*5.3)*.9)*R_,f=.5+.5*Math.sin(T*2+i*1.7);if(f>.8){cx.fillStyle='#fff';const s_=3*f;cx.fillRect(x-s_,y-.5,s_*2,1);cx.fillRect(x-.5,y-s_,1,s_*2)}}
  if(R()<.5){const an=R()*TAU,rr=R()*R_;pt('e',cc.x+Math.cos(an)*rr,cc.y-R_*.6+R()*30,10+R()*20,22+R()*20,1.6,1.4+R(),'#ffffff',{d:.1,c2:'#fff'})}}
 else if(a.k==='storm'){FX2._st=(FX2._st||0)-1/60;if(FX2._st<=0){FX2._st=2.5+R()*4;const x=cc.x+(R()-.5)*R_*1.5,y=cc.y+(R()-.5)*R_;FX2.bolt(x,y-300,x,y,'#cfe0ff',2.6,.3,1);FX2.light(x,y,260,'#cfe0ff',.35,.9);FX2.shock(x,y,70,'#cfe0ff',.4);FX2.decal(x,y,18,'scorch',4);FX.flash('#cfe0ff',.12)}}
 else if(a.k==='ghost'){if(R()<.35){const an=R()*TAU,rr=R()*R_*.9;pt('wp',cc.x+Math.cos(an)*rr,cc.y+Math.sin(an)*rr,(R()-.5)*14,-20-R()*20,2,4+R()*3,'#b080ff',{wob:1})}}
 else if(a.k==='fight'){for(let i=0;i<8;i++){const an=i/8*TAU+.4,x=cc.x+Math.cos(an)*R_*.92,y=cc.y+Math.sin(an)*R_*.92,f=.8+.2*Math.sin(T*12+i*3);FX2.lt(x,y,90*f,'#ff9a3a',.5);cx.globalAlpha=1;cx.fillStyle='#ffb050';cx.fillRect(x-1.5,y-10,3,10);cx.fillStyle='#ffe9a0';cx.beginPath();cx.ellipse(x,y-12,2.4*f,4.4*f,0,0,TAU);cx.fill()}}
 else if(a.k==='rock'){if(R()<.3){const an=R()*TAU,rr=R()*R_;pt('sm',cc.x+Math.cos(an)*rr,cc.y+Math.sin(an)*rr,20+R()*20,-4,2,10+R()*6,'#d8c090',{d:.3})}}
 else if(a.k==='meadow'){if(R()<.3){const an=R()*TAU,rr=R()*R_;pt('lf',cc.x+Math.cos(an)*rr,cc.y+Math.sin(an)*rr,14,6,3,2.6,'#9fe070',{d:.1,vr:2})}}
 cx.restore();cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 /* borde de la arena con luz propia */
 cx.strokeStyle=a.edge;cx.globalAlpha=.55;cx.lineWidth=5;cx.beginPath();cx.arc(cc.x,cc.y,R_+2,0,TAU);cx.stroke();cx.globalAlpha=1;
 /* aura ambiental en torno al jugador */
 return a};
})();
