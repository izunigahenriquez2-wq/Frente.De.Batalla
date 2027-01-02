/* Ecos Survivor — lógica de la partida (sin DOM: se puede simular desde pruebas). */
(function(){
const SVG=window.SVG={};const SP=window.SV_SP,TY=SV.TYPES;
const KEY='ecosSurvivor1';
/* ---------- guardado ---------- */
SVG.defSave=()=>({coins:0,owned:{4:1,7:1,1:1,25:1,133:1},meta:{},stages:{meadow:1},best:{},runs:0,kills:0,sound:0,lastPartner:4,lastStage:'meadow',seen:{},gacha:{pe:0,pl:0,total:0},ech:1,lastEch:1,wins:0});
SVG.load=function(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
 const d=SVG.defSave();if(!s||typeof s!=='object')return(SVG.S=d);for(const k in d)if(s[k]===undefined)s[k]=d[k];return(SVG.S=s)};
SVG.persist=function(){try{localStorage.setItem(KEY,JSON.stringify(SVG.S))}catch(e){}};
SVG.S=SVG.load();

/* ---------- utilidades ---------- */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TAU=Math.PI*2,dist2=(a,b)=>(a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y);
let G=null;SVG.G=()=>G;
function emit(){if(G.vis)G.ev.push(Array.prototype.slice.call(arguments))}
const R=()=>G.rng();
const pick=a=>a[(R()*a.length)|0];
function metaMods(){const o={};for(const m of SV.META){const l=SVG.S.meta[m.id]||0;if(l){const f=m.f(l);for(const k in f)o[k]=(o[k]||0)+f[k]}}return o}

/* ---------- arranque de partida ---------- */
SVG.newRun=function(o){
 o=o||{};const dex=o.partner||4,st=SV.STAGES[o.stage]?o.stage:'meadow',seed=(o.seed!=null?o.seed:(Math.random()*1e9)|0)>>>0;
 const sp=SP[dex];if(!sp)throw new Error('Especie sin sprite '+dex);
 const ech=Math.max(1,Math.min(SV.ECH_MAX,o.ech|0||1));
 G={pass:SV.passive(dex).id,shellCd:0,barCd:6,still:!!o.still,hb:0,ech,eK:SV.ech(ech),finalDone:false,seed,rng:mulberry(seed),t:0,stage:st,st:SV.STAGES[st],weather:'clear',wT:0,over:false,won:false,paused:false,mode:'run',bot:!!o.bot,
  P:{anT:0,anK:'A',x:0,y:0,dex,vx:0,vy:0,face:0,hp:1,mhp:1,spd:90,lv:1,xp:0,evo:0,inv:0,guard:0,moves:[],items:{},def:0,sash:0,rev:0,regenT:0,hurt:0,coins:0},
  E:[],pr:[],ep:[],pk:[],zones:[],traps:[],decoy:null,mast:{},strikes:[],fx:[],tele:[],beams:[],arcs:[],txt:[],chests:[],orbs:[],
  kills:0,coins:0,spawnAcc:0,eliteT:90,swarmT:100,bossIdx:0,bossT:180,riftT:150,portal:null,rift:null,stash:null,
  pending:0,ipend:0,cardMode:'lv',cards:null,rr:0,toasts:[],bonds:[],boss:null,shake:0,hitStop:0,id:1,tpick:null,sound:[],ev:[],vis:false,stats:{dmg:0,taken:0}};
 SVT.setStage(st,0,()=>G);const P=G.P;const first=SV.PARTNER_MOVE[dex]||SV.MOVE_START[sp[1][0]]||'tackle';
 P.moves.push({id:first,lv:1,cd:.3,bond:null});
 G.mm=metaMods();G.rr=(G.mm.rr||0)+1;P.rev=G.mm.rev||0;
 recalc(true);P.hp=P.mhp;G.pending=0;/* sin carta inicial: la primera elección llega al subir de nivel */
 toast('Pasiva: '+SV.passive(dex).n,'');G.weather=pick(G.st.weather);G.wT=95+R()*40;
 return G};

/* ---------- estadísticas derivadas ---------- */
function partnerBonus(dex,evo){const b={hp:0,dmg:0,cd:0,spd:0,def:0,regen:0,xp:0};const t=SV.trait(dex);
 if(/Fogoso/.test(t))b.fire=.12;if(/Tortuga/.test(t))b.hp+=.16;if(/Clorofila/.test(t))b.regen+=.2;if(/Estático/.test(t))b.spd+=.08;
 if(/Mente aguda/.test(t))b.cd+=.08;if(/Fuerte:/.test(t))b.dmg+=.08;if(/Robusto/.test(t))b.def+=2;if(/Dragón:/.test(t)){b.dmg+=.10;b.hp+=.08}
 if(/Glotón/.test(t)){b.hp+=.2;b.regen+=.3}if(/Velocista/.test(t))b.spd+=.12;if(/Confuso/.test(t))b.xp+=.10;if(/aguanta/.test(t))b.hp+=.10;
 if(/Sombra/.test(t)){b.dmg+=.12;b.hp-=.08}if(/Dragonite/.test(t)){b.dmg+=.10;b.hp+=.10;b.spd+=.05}if(/Mewtwo/.test(t)){b.dmg+=.15;b.cd+=.10}
 if(/Flotante/.test(t))b.dodge=.06;if(/Resistente/.test(t))b.hp+=.10;
 b.hp+=SV.PARTNER_BONUS.hp*evo;b.dmg+=SV.PARTNER_BONUS.dmg*evo;return b}
function recalc(first){
 const P=G.P,sp=SP[P.dex],pb=partnerBonus(P.dex,P.evo),mm=G.mm;
 const M={dmg:1.25+(mm.dmg||0)+pb.dmg,cd:0,area:0,crit:.05,hp:1+(mm.hp||0)+pb.hp,spd:1+(mm.spd||0)+pb.spd,mag:1+(mm.mag||0),xp:1+(mm.xp||0)+pb.xp,coin:1+(mm.coin||0),
  def:(mm.def||0)+pb.def,regen:(mm.regen||0)+pb.regen*1,ls:0,luck:mm.luck||0,type:{},sash:0,dodge:pb.dodge||0};
 M.cd=(mm.cd||0)+pb.cd;M.critMul=G.pass==='crit'?2.5:2;
 if(G.pass==='crit')M.crit+=.12;if(G.pass==='dodge'){M.dodge+=.10;M.spd+=.06}
 if(G.pass==='adapt'){const ts=new Set(P.moves.map(m=>SV.MOVES[m.id].t));M.dmg+=.04*Math.min(4,ts.size)}
 if(pb.fire)M.type.fire=pb.fire;
 for(const id in P.items){const it=SV.ITEMS[id],l=P.items[id];if(!it)continue;
  if(it.type)M.type[it.type]=(M.type[it.type]||0)+.15*l;
  if(it.dmg)M.dmg+=it.dmg*l;if(it.hp)M.hp+=it.hp*l;if(it.cd)M.cd+=it.cd*l;if(it.crit)M.crit+=it.crit*l;if(it.area)M.area+=it.area*l;
  if(it.coin)M.coin+=it.coin*l;if(it.xp)M.xp+=it.xp*l;if(it.ls)M.ls+=it.ls*l;if(it.spd)M.spd+=it.spd*l;if(it.def)M.def+=it.def*l;if(it.mag)M.mag+=it.mag*l;
  if(it.sash)M.sash+=l}
 M.cd=Math.min(.6,M.cd);P.mhpBase=Math.round((60+sp[2]*.65)*Math.max(.3,M.hp));
 const old=P.mhp||0;P.mhp=P.mhpBase;if(!first&&P.mhp>old)P.hp+=P.mhp-old;P.hp=Math.min(P.hp,P.mhp);
 /* regeneración de objetos que dependen de PS máximos */
 M.regen=(mm.regen||0)+pb.regen;for(const id in P.items){const it=SV.ITEMS[id];if(it&&it.regen)M.regen+=it.regen*P.items[id]*P.mhp}
 P.spd=(80+(sp[3]-100)*.3)*M.spd;P.def=M.def;P.sashMax=M.sash;if(first)P.sash=M.sash;else P.sash=Math.min(P.sashMax,P.sash);G.M=M}

/* ---------- XP y nivel ---------- */
const xpNeed=L=>Math.round((4+L*2.6+L*L*.1)*1.35);
SVG.xpNeed=xpNeed;
function addXp(v){const P=G.P;P.xp+=v*G.M.xp;while(P.xp>=xpNeed(P.lv)){P.xp-=xpNeed(P.lv);P.lv++;G.pending++;emit('lvl',P.lv);if(G.pass==='heal')P.hp=Math.min(P.mhp,P.hp+P.mhp*.10);partnerEvolveCheck()}}
function partnerEvolveCheck(){const P=G.P,sp=SP[P.dex],lvs=SV.PARTNER_EVO_LV;
 if(P.evo<lvs.length&&P.lv>=lvs[P.evo]&&sp[5]&&sp[5].length){
  let nx=sp[5][0];if(sp[5].length>1){/* Eevee: la evolución afín a tus movimientos */
   const want={fire:136,water:134,electric:135,psychic:196,dark:197,grass:470,ice:471,fairy:700};let best=null,bs=0;const c={};
   for(const m of P.moves){const t=SV.MOVES[m.id].t;c[t]=(c[t]||0)+m.lv}
   for(const t in c)if(want[t]&&sp[5].includes(want[t])&&c[t]>bs){bs=c[t];best=want[t]}nx=best||pick(sp[5])}
  if(!SP[nx])return;const hpf=P.hp/P.mhp;P.dex=nx;P.evo++;P.evoFlash=1;
  recalc();P.hp=Math.min(P.mhp,Math.max(P.hp,P.mhp*hpf)+P.mhp*.25);toast('¡Tu Pokémon evolucionó a '+SP[nx][0]+'!','evo');emit('pevo');G.sound.push(['cry',nx])}}

/* ---------- tarjetas de nivel ---------- */
function ownedMove(id){return G.P.moves.find(m=>m.id===id)}
function evoReady(m){const d=SV.MOVES[m.id];return d.ev&&m.lv>=SV.MAXLV&&SV.MOVES[d.ev]&&!!G.P.items['t_'+d.t]}
SVG.makeCards=function(mode){const IT=mode==='item';
 const P=G.P,cards=[],ptype=SP[P.dex][1][0],ownT=new Set(P.moves.map(m=>SV.MOVES[m.id].t));
 if(IT)for(const m of P.moves)if(evoReady(m)){const d=SV.MOVES[SV.MOVES[m.id].ev];cards.push({k:'evo',id:m.id,n:d.n,ico:':o_evo:',t:d.t,rar:3,d:'¡EVOLUCIÓN! '+SV.MOVES[m.id].n+' → '+d.n+'. '+d.d})}
 const pool=[];
 if(IT)for(const id in SV.ITEMS){const it=SV.ITEMS[id];if(it.combo&&!P.items[id]&&it.need.every(n=>(P.items[n]||0)>=2)){const a=SV.ITEMS[it.need[0]],b=SV.ITEMS[it.need[1]];cards.push({k:'fuse',id,n:'Fusión: '+it.n,ico:it.ico,rar:3,d:a.n+' + '+b.n+' → '+it.d})}}
 const nm=P.moves.length<SV.MOVE_SLOTS;
 if(nm&&!IT)for(const id in SV.MOVES){const d=SV.MOVES[id];if(d.evo||ownedMove(id))continue;
   let w=1;if(SP[P.dex][1].includes(d.t))w=4;else if(ownT.has(d.t))w=1.5;pool.push({k:'move',id,n:d.n,ico:TY[d.t][1],t:d.t,rar:1,w,d:d.d})}
 if(!IT)for(const m of P.moves){const d=SV.MOVES[m.id];if(m.lv<SV.MAXLV&&!d.evo||(d.evo&&m.lv<SV.MAXLV))pool.push({k:'moveup',id:m.id,n:d.n+' Nv.'+(m.lv+1),ico:TY[d.t][1],t:d.t,rar:1,w:3,d:SV.upText(d,m.lv+1)})}
 const ni=Object.keys(P.items).length;
 if(IT)for(const id in SV.ITEMS){const it=SV.ITEMS[id],l=P.items[id]||0;
  if(it.boss||it.combo||l>=it.max)continue;if(!l&&ni>=SV.ITEM_MAX)continue;
  let w=l?2.2:1;if(it.type){w=ownT.has(it.type)?(l?3.2:3):.25}
  pool.push({k:l?'itemup':'item',id,n:it.n+(l?' Nv.'+(l+1):''),ico:it.ico,rar:l?1:2,w,d:it.d,t:it.type})}
 const total=()=>pool.reduce((a,b)=>a+b.w,0);
 const want=3;while(cards.length<want&&pool.length){let x=R()*total(),i=0;for(;i<pool.length;i++){x-=pool[i].w;if(x<0)break}const c=pool.splice(Math.min(i,pool.length-1),1)[0];cards.push(c)}
 if(cards.length<want){cards.push({k:'heal',n:'Baya Aranja',ico:':oran_berry:',d:'Recuperas el 35% de tu vida.',rar:0});if(cards.length<want)cards.push({k:'coins',n:'Bolsa de monedas',ico:':n_coin_p:',d:'+60 monedas.',rar:0})}
 return cards.slice(0,Math.max(want,cards.filter(c=>c.k==='evo'||c.k==='fuse').length))};
SVG.pickCard=function(c){const P=G.P;
 if(c.k==='move'){P.moves.push({id:c.id,lv:1,cd:.2,bond:null});G.sound.push(['up'])}
 else if(c.k==='moveup'){const m=ownedMove(c.id);m.lv++}
 else if(c.k==='evo'){const m=ownedMove(c.id),d=SV.MOVES[m.id],nd=SV.MOVES[d.ev];const oid=m.id;m.id=nd.id;m.lv=SV.MAXLV;m.cd=.2;for(const q of P.moves)if(q.bond===oid)q.bond=nd.id;for(const b of G.bonds)for(let i=0;i<2;i++)if(b[i]===oid)b[i]=nd.id;toast('¡'+d.n+' evolucionó a '+nd.n+'!','evo');G.sound.push(['evo'])}
 else if(c.k==='item'||c.k==='itemup'){P.items[c.id]=(P.items[c.id]||0)+1;if(c.id==='sash')P.sash++;recalc()}
else if(c.k==='fuse'){const it=SV.ITEMS[c.id];for(const n of it.need)delete P.items[n];P.items[c.id]=1;recalc();if(it.sash)P.sash=Math.min(P.sashMax,P.sash+1);toast('¡Fusión! '+it.n,'evo');G.sound.push(['evo'])}
 else if(c.k==='heal')P.hp=Math.min(P.mhp,P.hp+P.mhp*.35);
 else if(c.k==='coins'){G.coins+=60}
 recalc();afterCard()};
function openCards(mode){G.cardMode=mode||'lv';G.cards=SVG.makeCards(G.cardMode);G.mode='cards'}
/* niveles → habilidades; cofres rojos (jefes y élites) → objetos */
function afterCard(){G.cards=null;if(G.cardMode==='item')G.ipend=Math.max(0,(G.ipend||0)-1);else G.pending=Math.max(0,G.pending-1);
 if(G.ipend>0)openCards('item');else if(G.pending>0)openCards('lv');else G.mode=G.rift?'rift':'run'}
SVG.reroll=function(){if(G.rr>0&&G.cards){G.rr--;G.cards=SVG.makeCards(G.cardMode)}};
SVG.skipCard=function(){const P=G.P;P.hp=Math.min(P.mhp,P.hp+P.mhp*.1);G.coins+=15;afterCard()};

function toast(s,k){G.toasts.push({s,k:k||'',t:0})}

/* ---------- enemigos ---------- */
const NOSPAWN=new Set([144,145,146,150,151,149,132,235,129]);
let EVOLVED=null;function isBase(d){if(!EVOLVED){EVOLVED=new Set();for(const k in SP)for(const x of (SP[k][5]||[]))EVOLVED.add(x)}return d<=151&&!EVOLVED.has(d)}
function archOf(dex,sp){if(SV.ARCH_OVERRIDE[dex])return SV.ARCH_OVERRIDE[dex];for(const t of sp[1])if(SV.ARCH_TYPE[t])return SV.ARCH_TYPE[t];return'chase'}
const hpScale=m=>1+.34*m+.03*m*m;
let POOL=null;
function enemyPool(){if(POOL)return POOL;POOL=[];for(const k in SP){const d=+k;if(NOSPAWN.has(d)||!isBase(d))continue;POOL.push({dex:d,sp:SP[k],bst:SP[k][4],arch:archOf(d,SP[k]),min:Math.max(0,(SP[k][4]-250)/42)})}return POOL}
const ARCH_MIN={chase:0,fast:.4,tank:1.5,ranged:1.6,charger:2.4,thief:2.2,healer:3,shield:3.4,summoner:4.5};
function archGate(a,m){const t=ARCH_MIN[a]||0;return m<t?0:Math.min(1,(m-t)/1.2+.15)}
const PHASES=[[0,'Calma inicial'],[2,'Fase 2: llegan los tiradores'],[4,'Fase 3: marea creciente'],[6,'Fase 4: ofensiva total'],[8,'Fase 5: tormenta de combate'],[10,'Fase 6: asedio'],[11,'Fase final: ¡resiste! El jefe final se acerca']];
function pickEnemy(){const m=G.t/60,L=enemyPool(),st=G.st.types;let tot=0;const ws=[];
 for(const e of L){let w=0;if(m>=e.min){w=1-Math.max(0,m-e.min-4.5)*.16;w=Math.max(.06,w);const match=e.sp[1].some(t=>st.includes(t));w*=match?4:.35;w*=archGate(e.arch,m);if(e.sp[6]==='épico')w*=.45}ws.push(w);tot+=w}
 let x=R()*tot;for(let i=0;i<L.length;i++){x-=ws[i];if(x<0)return L[i]}return L[0]}
function mkEnemy(e,x,y,o){o=o||{};const m=G.t/60,sp=e.sp,bst=e.bst,k=hpScale(m)*(G.st.hard||1);
 const arch=o.arch||e.arch;let hp=bst*.085*k,spd=(34+(sp[3]-60)*.16)*(1+Math.min(.5,m*.02)),dmg=(2+bst/90)*(1+.15*m),r=9+bst/90,xp=(bst<300?1.3:bst<400?2.5:bst<500?4:6)*(1+.025*m);
 if(arch==='fast'){spd*=1.35;hp*=.7}else if(arch==='tank'){spd*=.72;hp*=1.8;dmg*=1.2}else if(arch==='ranged'){spd*=.85;hp*=.85}else if(arch==='charger'){hp*=1.25}else if(arch==='thief'){hp*=1.1;spd*=1.1}
 else if(arch==='healer'){hp*=.9;spd*=.85}else if(arch==='shield'){spd*=.7;hp*=1.4}else if(arch==='summoner'){spd*=.8;hp*=1.2}
 let sc=1;if(o.elite){hp*=6;dmg*=1.3;sc=1.3;xp*=6}if(o.boss){hp=bst*2.4*k*(o.bossK||1);dmg*=1.05;sc=Math.max(1,Math.min(1.7,104/((sp[7]&&sp[7][1])||48)));xp=60;spd*=.8;r*=1.6}
 if(o.hpK)hp*=o.hpK;
 {const q=G.eK;hp*=o.boss?q.boss:q.hp;dmg*=q.dmg*(1+.5*(G.camp||0));if(!o.boss)spd*=q.spd}
 const en={id:G.id++,x,y,dex:e.dex,sp,hp,mhp:hp,spd,dmg,r:r*sc,sc,arch,types:sp[1],t0:R()*10,atk:0,flash:0,kx:0,ky:0,slow:0,slowT:0,stun:0,shield:0,xp,elite:!!o.elite,boss:!!o.boss,
  st:'move',stT:0,act:R()*3+1,orb:0,carry:0,fx:0,face:0,dying:0,tag:o.tag||'',spawn:.4,anT:0,anK:'A',hurtT:0};
 if(arch==='shield'){en.shT=2+R()*3}return en}
function formation(m){const tpl=pickEnemy(),a0=R()*TAU,P=G.P,rad=viewR()+40,n=Math.min(14,4+Math.round(m*.7)),kind=R();
 const put=(ang,off,lat)=>{const cx_=P.x+Math.cos(ang)*rad,cy_=P.y+Math.sin(ang)*rad,px=-Math.sin(ang),py=Math.cos(ang);G.E.push(mkEnemy(tpl,cx_+px*lat+Math.cos(ang)*off,cy_+py*lat+Math.sin(ang)*off,{}))};
 if(kind<.4){for(let i=0;i<n;i++)put(a0,(i%3)*14,(i-n/2)*17);toast('¡Muro de '+tpl.sp[0]+'!','warn')}
 else if(kind<.75){for(let i=0;i<n;i++)put(a0+(i%2?Math.PI:0),Math.floor(i/2)*12,((i>>1)-n/4)*18);toast('¡Pinza de '+tpl.sp[0]+'!','warn')}
 else{for(let i=0;i<n;i++)put(a0+(i/n)*Math.PI*1.2-.6,0,0);toast('¡Media luna de '+tpl.sp[0]+'!','warn')}}
function spawnRing(n,rad,tpl){for(let i=0;i<n;i++){const a=TAU*i/n;const e=mkEnemy(tpl||pickEnemy(),G.P.x+Math.cos(a)*rad,G.P.y+Math.sin(a)*rad,{});G.E.push(e)}}
function viewR(){return G.vr||360}
SVG.setView=function(w,h){G.vr=Math.hypot(w,h)/2};
function spawnDirector(dt){const m=G.t/60;
 const cap=Math.min(300,60+24*m)+(G.camp||0)*80,wave=1+Math.min(.2,.06+.02*m)*Math.sin(G.t*TAU/48-1.2),rate=(1.0+.44*m)*wave*G.eK.rate*(1+2.2*(G.camp||0));
 G.spawnAcc+=rate*dt;
 if(G.phase==null)G.phase=0;while(G.phase+1<PHASES.length&&m>=PHASES[G.phase+1][0]){G.phase++;toast(PHASES[G.phase][1],'warn');emit('phase',G.phase)}
 G.formT=(G.formT==null?75:G.formT)-dt;if(G.formT<=0&&m>=1.2){G.formT=Math.max(55,85-m*2)+R()*15;formation(m)}
 while(G.spawnAcc>=1){G.spawnAcc-=1;if(G.E.length>=cap)continue;
  const a=R()*TAU,d=viewR()+50+R()*70,e=mkEnemy(pickEnemy(),G.P.x+Math.cos(a)*d,G.P.y+Math.sin(a)*d);G.E.push(e)}
 G.eliteT-=dt*G.eK.rate;if(G.eliteT<=0&&m>=1){G.eliteT=70+R()*20;
  /* un jefe de portal ya derrotado puede volver como élite normal (uno a la vez, sin fase 2) */
  const bt=(G.beaten||[]).filter(d=>!G.E.some(x=>x.rb===d&&!x.dying));
  if(bt.length&&R()<.45){const d=pick(bt),sp0=SP[d];if(sp0){const a=R()*TAU,dd=viewR()+60,en=mkEnemy({dex:d,sp:sp0,bst:sp0[4],arch:archOf(d,sp0)},G.P.x+Math.cos(a)*dd,G.P.y+Math.sin(a)*dd,{elite:1,hpK:.45});en.rb=d;en.sc=Math.min(en.sc,1.6);G.E.push(en);toast('¡'+sp0[0]+' ha regresado!','warn');return}}
  let e=pickEnemy();for(let i=0;i<5&&e.bst<330;i++)e=pickEnemy();
  const a=R()*TAU,d=viewR()+60,en=mkEnemy(e,G.P.x+Math.cos(a)*d,G.P.y+Math.sin(a)*d,{elite:1});G.E.push(en);toast('¡Aparece un '+e.sp[0]+' élite!','warn')}
 G.swarmT-=dt;if(G.swarmT<=0&&m>=1.5){G.swarmT=95+R()*25;const tpl=pickEnemy();spawnRing(Math.min(46,22+Math.round(m*2.5)),viewR()+30,tpl);toast('¡Horda de '+tpl.sp[0]+'!','warn')}
 G.bossT-=dt;if(G.bossT<=0&&!G.boss&&!G.rift){G.bossT=180;spawnBoss()}
 G.riftT-=dt;if(G.riftT<=0&&!G.portal&&!G.rift){G.riftT=160;spawnPortal()}
 G.wT-=dt;if(G.wT<=0){G.wT=100+R()*40;const o=G.st.weather.filter(w=>w!==G.weather);G.weather=pick(o.length?o:G.st.weather);toast('El clima cambió: '+SV.WEATHER[G.weather][0],'')}}
function spawnBoss(){const dex=SV.BOSSES[Math.min(G.bossIdx,SV.BOSSES.length-1)];G.bossIdx++;const sp=SP[dex];if(!sp)return;
 const a=R()*TAU,e=mkEnemy({dex,sp,bst:sp[4],arch:'boss'},G.P.x+Math.cos(a)*(viewR()*.7),G.P.y+Math.sin(a)*(viewR()*.7),{boss:1,arch:'boss',bossK:Math.min(1,.55+.15*G.bossIdx)});
 e.bAtk=0;e.bCd=2;e.bName=sp[0];G.E.push(e);G.boss=e;if(SVG.B)SVG.B.init(e,{plain:1});toast('¡JEFE! '+e.bName,'boss');emit('boss',e);G.sound.push(['cry',dex]);G.sound.push(['boss'])}
function spawnPortal(){const a=R()*TAU,d=240+R()*80;G.riftUsed=G.riftUsed||new Set();let pool=SV.RIFTS.filter(r=>!G.riftUsed.has(r[0]));if(!pool.length){G.riftUsed.clear();pool=SV.RIFTS.slice()}
 /* IronJaw y Onix pesan el doble para que se vean pronto */const ws=pool.map(r=>(r[0]===1160||r[0]===95)?2:1);let x=R()*ws.reduce((q,w)=>q+w,0),ri=0;for(;ri<pool.length-1;ri++){x-=ws[ri];if(x<0)break}const r=pool[ri];G.riftUsed.add(r[0]);G.portal=SVT.free({x:G.P.x+Math.cos(a)*d,y:G.P.y+Math.sin(a)*d,dex:r[0],type:r[1],t:0},34);toast('Se abrió un portal legendario. ¡Entra!','rift')}

/* ---------- daño ---------- */
function typeMod(m){return 1+(G.M.type[m.t]||0)}
function weatherMod(t){const w=SV.WEATHER[G.weather][2];return w[t]||1}
function addTxt(x,y,s,col,big){if(G.txt.length>70)G.txt.shift();G.txt.push({x,y,s,col,t:0,big})}

/* ---------- reacciones elementales (late game) ----------
   Un tipo está «dominado» si tienes un movimiento de ese tipo al máximo (o evolucionado) y su objeto elemental.
   Tus golpes dominados dejan un aura en el enemigo; un golpe dominado de OTRO tipo compatible detona una reacción. */
const RX={'fire|water':'vapor','fire|ice':'melt','fire|grass':'combust','fire|flying':'swirl','fire|poison':'blast','electric|water':'shock','ice|water':'freeze','grass|water':'sustain','electric|ice':'super','electric|flying':'storm','flying|ice':'blizz','fire|rock':'magma','fire|ground':'magma'};
SV.RX=RX;SV.RXN={vapor:['Vapor','#dfe9f2'],melt:['Derretir','#ffb066'],combust:['Combustión','#ff8a3d'],swirl:['Torbellino Ígneo','#ffa04a'],blast:['Explosión Tóxica','#d97aff'],shock:['Electrocución','#ffe14a'],freeze:['Congelación','#a8f0ff'],sustain:['Sustento','#7bf29a'],super:['Superconductor','#9fd0ff'],storm:['Tormenta','#fff07a'],blizz:['Ventisca','#d6f4ff'],magma:['Magma','#ff6a2a']};
function calcMast(){const m={},P=G.P;for(const pm of P.moves){const d=SV.MOVES[pm.id];if((pm.lv>=SV.MAXLV||d.evo)&&P.items['t_'+d.t])m[d.t]=P.items['t_'+d.t]}
 for(const t in m)if(!G.mast[t]){toast('¡Dominio de '+SV.TYPES[t][0]+'! Tus golpes dejan aura: combina elementos','evo')}
 G.mast=m}
function aoeHit(x,y,r,dmg,type,except,o){for(const q of G.E){if(q===except||q.dying||q.hp<=0)continue;const dx=q.x-x,dy=q.y-y,dd=Math.hypot(dx,dy);if(dd<r+q.r)hitEnemy(q,dmg,type,Object.assign({rx:1,nocrit:1,kx:dx/(dd||1),ky:dy/(dd||1)},o||{}))}}
function aura(e,d,type){
 const a=e.aura;
 if(!a||a.t===type||(e.rxT>0)){if(!e.rxT||e.rxT<=0)e.aura={t:type,l:6};return}
 const key=[a.t,type].sort().join('|'),r=RX[key];if(!r||G.rxB<=0)return;
 G.rxB--;e.aura=null;e.rxT=.45;const S=1+.25*(G.mast[type]||1),boss=e.boss;
 const x=e.x,y=e.y;let col=SV.RXN[r][1];
 switch(r){
  case'vapor':hitEnemy(e,d*.6*S,'water',{rx:1,nocrit:1});G.zones.push({x,y,r:62,t:0,dur:2.2,tick:0,dmg:d*.12*S,type:'water',slow:1,m:'steam'});break;
  case'melt':hitEnemy(e,d*1.0*S,'fire',{rx:1,nocrit:1});break;
  case'combust':{const bd=d*.22*S;e.burn={t:5,tk:.5,d:bd};for(const q of G.E)if(q!==e&&!q.dying&&!q.boss&&dist2(q,e)<85*85)q.burn={t:4,tk:.5,d:bd*.8};break}
  case'swirl':aoeHit(x,y,95,d*.7*S,'fire',e,{kb:90});break;
  case'blast':aoeHit(x,y,100,d*1.1*S,'fire',e,{kb:60});hitEnemy(e,d*.6*S,'fire',{rx:1,nocrit:1});G.shake=Math.max(G.shake,.14);break;
  case'shock':{let n=0;for(const q of G.E){if(n>=4)break;if(q===e||q.dying||q.hp<=0||dist2(q,e)>150*150)continue;n++;G.arcs.push({x1:x,y1:y,x2:q.x,y2:q.y,t:0,col:'#ffe14a'});hitEnemy(q,d*.8*S,'electric',{rx:1,nocrit:1,stun:.4})}break}
  case'freeze':e.stun=Math.max(e.stun||0,boss?.35:1.8);e.brittle=3;if(boss){e.slow=Math.max(e.slow,.5);e.slowT=2.5}break;
  case'sustain':{const h=Math.min(G.P.mhp*.015*S,G.hb);if(h>0){G.hb-=h;G.P.hp=Math.min(G.P.mhp,G.P.hp+h)}break}
  case'super':e.vuln=5;break;
  case'storm':aoeHit(x,y,95,d*.7*S,'electric',e,{stun:.3});break;
  case'blizz':for(const q of G.E){if(q.dying||dist2(q,e)>120*120)continue;q.slow=Math.max(q.slow,.5);q.slowT=3;if(q!==e)hitEnemy(q,d*.5*S,'ice',{rx:1,nocrit:1})}break;
  case'magma':G.zones.push({x,y,r:56,t:0,dur:3,tick:0,dmg:d*.3*S,type:'fire',m:'magma'});break;
 }
 addTxt(x,y-e.r-14,SV.RXN[r][0],col,true);emit('react',x,y,a.t||type,type,r)}
function hitEnemy(e,dmg,type,o){o=o||{};if(e.dying||e.hp<=0||e.bInv)return 0;
 let d=dmg*SV.eff(type,e.types)*weatherMod(type);let crit=false;if(!o.nocrit&&R()<G.M.crit){d*=G.M.critMul||2;crit=true}
 if(G.pass==='burn'&&(type==='fire'||type==='poison')&&!e.burn&&!e.boss&&R()<.35)e.burn={t:3,tk:.5,d:d*.6/6,pz:type==='poison'};
 if(G.pass==='chain'&&!e.boss&&R()<.08)e.stun=Math.max(e.stun||0,.6);
 if(e.brittle>0){d*=1.3;e.brittle=0}if(e.vuln>0)d*=1.3;
 if(e.shield>0){const a=Math.min(e.shield,d);e.shield-=a;d-=a}
 e.hp-=d;if(!e.rboss){e.flash=.12;e.hurtT=.2}e.lastType=type;G.stats.dmg+=d;emit('hit',e,d,type,crit);
 if((o.kx||o.ky)&&!e.rboss){const k=o.kb||0;e.kx+=o.kx*k;e.ky+=o.ky*k}
 if(!e.rboss){if(o.slow){e.slow=Math.max(e.slow,o.slow);e.slowT=1.6}if(o.stun)e.stun=Math.max(e.stun,o.stun)}
 if(G.M.ls>0&&d>0&&G.hb>0){const h=Math.min(d*G.M.ls,G.P.mhp*.008,G.hb);G.hb-=h;G.P.hp=Math.min(G.P.mhp,G.P.hp+h)}
 const eff=SV.eff(type,e.types);addTxt(e.x,e.y-e.r,String(Math.round(d)),crit?'#ffe14a':eff>1.2?'#ff9d5c':eff<.8?'#9ab':'#fff',crit||eff>1.2);
 if(!o.rx&&e.hp>0&&G.mast[type])aura(e,d,type);
 if(e.hp<=0&&e.rboss&&SVG.B&&SVG.B.revive&&SVG.B.revive(e))return d;
 if(e.hp<=0)killEnemy(e);return d}
function dropPk(kind,x,y,v){if(G.pk.length>520){const i=G.pk.findIndex(p=>p.kind==='gem');if(i>=0)G.pk.splice(i,1)}G.pk.push({kind,x,y,v:v||1,t:0,pull:false})}
function killEnemy(e){if(e.dying)return;e.dying=.4;e.hp=0;G.kills++;emit('kill',e);if(e.kami&&SVG.B)SVG.B.kami(e);if(e.boss&&SVG.B)SVG.B.die(e);
 const luck=1+G.M.luck;
 if(e.carry>0){dropPk('coin',e.x,e.y,Math.round(e.carry*1.5))}
 dropPk('gem',e.x+(R()-.5)*8,e.y+(R()-.5)*8,e.xp);
 if(R()<.16*luck||e.elite||e.boss){dropPk('coin',e.x+6,e.y,Math.max(1,Math.round((e.boss?40:e.elite?10:1+e.sp[4]/300)*G.M.coin)))}
 const q=R();if(q<.0035*luck)dropPk('berry',e.x,e.y);else if(q<.0055*luck)dropPk('magnet',e.x,e.y);else if(q<.0068*luck)dropPk('bomb',e.x,e.y);else if(q<.0072*luck)dropPk('candy',e.x,e.y);
 if(e.elite)G.chests.push(SVT.free({x:e.x,y:e.y,t:0,kind:'elite'},16));
 if(e.boss){G.chests.push(SVT.free({x:e.x,y:e.y,t:0,kind:'boss'},16));if(G.boss===e)G.boss=null;toast('¡Jefe derrotado!','boss');G.shake=.5;G.sound.push(['boom'])}
 if(e.rboss&&G.rift){G.rift.won=true}
 if(e.arch==='summoner'||e.arch==='healer'){}
}

/* ---------- movimientos del jugador ---------- */
function nearest(x,y,rng,skip){let b=null,bd=rng*rng;for(const e of G.E){if(e.dying||e.hp<=0||(skip&&skip.has(e.id)))continue;const d=(e.x-x)*(e.x-x)+(e.y-y)*(e.y-y);if(d<bd){bd=d;b=e}}return b}
function nearestN(x,y,rng,n){const L=[];for(const e of G.E){if(e.dying||e.hp<=0)continue;const d=(e.x-x)*(e.x-x)+(e.y-y)*(e.y-y);if(d<rng*rng)L.push([d,e])}L.sort((a,b)=>a[0]-b[0]);return L.slice(0,n).map(x=>x[1])}
function fxAdd(name,x,y,size,dur,o){if(G.fx.length>160)G.fx.shift();G.fx.push(Object.assign({n:name,x,y,s:size,t:0,dur:dur||.45},o||{}))}
function mdmg(m,s,bond){return s.dmg*G.M.dmg*typeMod(m)*(bond?1.3:1)*(G.pass==='fury'?1+.45*(1-Math.max(0,G.P.hp)/G.P.mhp):1)}
function fireMove(pm,bondParent){
 const P=G.P,m=SV.MOVES[pm.id],s=SV.moveStat(m,pm.lv),area=1+G.M.area,dmg=mdmg(m,s,pm.bond||bondParent);
 const tgt=nearest(P.x,P.y,420);const dir=tgt?Math.atan2(tgt.y-P.y,tgt.x-P.x):(P.vx||P.vy?Math.atan2(P.vy,P.vx):P.lastAng||0);
 const n=s.nn+((G.pass==='extra'&&(m.k==='shot'||m.k==='homing'))?1:0)+((G.pass==='chain'&&m.k==='chain')?2:0);
 switch(m.k){
  case'shot':case'homing':{if(!tgt)return false;const spread=n>1?(m.k==='homing'?.9:.36+.04*n):0,step=n>1?spread/(n-1):0;
   for(let i=0;i<n;i++){const a=dir+(i-(n-1)/2)*step;
    G.pr.push({x:P.x,y:P.y,vx:Math.cos(a)*m.sp,vy:Math.sin(a)*m.sp,dmg,type:m.t,r:m.r*area,p:m.p+(m.p?Math.floor(pm.lv/3):0),life:2.2,fx:m.fx[0],hit:m.fx[1],aoe:s.aoe*area,home:m.k==='homing',slow:m.slow,id:G.id++,hs:new Set(),m:m.id})}break}
  case'chain':{if(!tgt)return false;let cur=tgt,last={x:P.x,y:P.y},hit=new Set();
   for(let i=0;i<n&&cur;i++){hit.add(cur.id);G.arcs.push({x1:last.x,y1:last.y,x2:cur.x,y2:cur.y,t:0,col:TY[m.t][2]});fxAdd(m.fx[1],cur.x,cur.y,46,.35);hitEnemy(cur,dmg*(1-.12*i),m.t);
    last=cur;cur=nearest(cur.x,cur.y,m.r*area,hit)}break}
  case'slash':{const rr0=m.r*area;if(!G.E.some(e=>!e.dying&&dist2(e,P)<(rr0+90)*(rr0+90)))return false;const ang=tgt?dir:(P.vx||P.vy?Math.atan2(P.vy,P.vx):P.lastAng||0);P.lastAng=ang;const rr=m.r*area;
   for(let k=0;k<(m.nn>1&&m.evo?2:1);k++){const a2=ang+(k?Math.PI:0);emit('slash',P.x,P.y,a2,rr,m.t);fxAdd(m.fx[1],P.x+Math.cos(a2)*rr*.55,P.y+Math.sin(a2)*rr*.55,rr*1.25,.35);
    for(const e of G.E){if(e.dying)continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>rr+e.r)continue;let da=Math.abs(((Math.atan2(dy,dx)-a2+Math.PI*3)%TAU)-Math.PI);if(da<1.05||d<e.r+14)hitEnemy(e,dmg,m.t,{kx:dx/(d||1),ky:dy/(d||1),kb:50})}}
   break}
  case'burst':{const rr=m.r*area;if(!G.E.some(e=>!e.dying&&dist2(e,P)<(rr*1.1+30)*(rr*1.1+30)))return false;emit('burst',P.x,P.y,rr,m.t);fxAdd(m.fx[1],P.x,P.y,rr*2.1,.6);G.shake=Math.max(G.shake,.12);
   for(const e of G.E){if(e.dying)continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d<=rr+e.r)hitEnemy(e,dmg,m.t,{kx:dx/(d||1),ky:dy/(d||1),kb:m.knock||0,stun:m.stun})}break}
  case'aura':{const rr=m.r*area;if(!G.E.some(e=>!e.dying&&dist2(e,P)<(rr*1.1+30)*(rr*1.1+30)))return false;emit('aura',P.x,P.y,rr,m.t);fxAdd(m.fx[1],P.x,P.y,rr*2.1,.5,{follow:1,al:.38});
   for(const e of G.E){if(e.dying)continue;if(dist2(e,P)<=(rr+e.r)*(rr+e.r))hitEnemy(e,dmg,m.t,{slow:m.slow,nocrit:1})}break}
  case'beam':{if(!tgt)return false;const len=m.len*area,w=m.r*area;
   for(let i=0;i<n;i++){const a=dir+(n>1?(i-(n-1)/2)*.38:0);G.beams.push({x:P.x,y:P.y,a,len,w,t:0,dur:m.dur||.3,col:TY[m.t][2],fx:m.fx[1],dmg,type:m.t,done:false,follow:1})}break}
  case'boom':{if(!tgt)return false;for(let i=0;i<n;i++){const a=dir+(n>1?(i-(n-1)/2)*.5:0);
   G.pr.push({x:P.x,y:P.y,vx:Math.cos(a)*m.sp,vy:Math.sin(a)*m.sp,dmg,type:m.t,r:m.r*area,p:99,life:m.dur*2,fx:m.fx[0],hit:m.fx[1],boom:m.dur,id:G.id++,hs:new Set(),m:m.id,rehit:true})}break}
  case'zone':{const T=nearestN(P.x,P.y,330,n);if(!T.length)return false;
   for(const e of T)G.zones.push({x:e.x,y:e.y,r:m.r*area,t:0,dur:m.dur,tick:0,dmg:dmg*.6,type:m.t,heal:m.heal||0,fx:m.fx[1],m:m.id})
   break}
  case'rain':{const T=nearestN(P.x,P.y,380,n+4);if(!T.length)return false;for(let i=0;i<n;i++){let x,y;if(T.length&&R()<.75){const e=pick(T);x=e.x+(R()-.5)*24;y=e.y+(R()-.5)*24}else{const a=R()*TAU,d=40+R()*240;x=P.x+Math.cos(a)*d;y=P.y+Math.sin(a)*d}
   G.strikes.push({x,y,t:-i*.07,delay:.45,r:m.r*area,dmg,type:m.t,fx:m.fx[1],proj:m.fx[0],stun:m.stun,slow:m.slow,own:1})}break}
  case'orbit':break;
  case'dig':{if(P.dig||!G.E.some(e=>!e.dying&&dist2(e,P)<300*300))return false;P.dig={t:m.dur+(n-1)*.5,tk:0,dmg,r:m.r*area,ty:m.t,m:m.id};emit('dig',P.x,P.y,0);G.shake=Math.max(G.shake,.15);G.sound.push(['boom']);break}
  case'vortex':{let best=null,bn=0;for(const e of G.E){if(e.dying||dist2(e,P)>330*330)continue;let c=0;for(const o of G.E)if(!o.dying&&dist2(o,e)<110*110)c++;if(c>bn){bn=c;best=e}}if(!best)return false;G.zones.push({x:best.x,y:best.y,r:m.r*area,t:0,dur:m.dur+(n-1)*.5,tick:0,dmg,type:m.t,pull:1,m:m.id});emit('vortex',best.x,best.y,m.r*area,m.t);break}
  case'dash':{if(!tgt&&!(P.vx||P.vy))return false;const a=tgt?dir:Math.atan2(P.vy,P.vx),L=m.len*(1+G.M.area*.5),ex=Math.cos(a),ey=Math.sin(a),x0=P.x,y0=P.y;
   for(const e of G.E){if(e.dying||e.hp<=0)continue;const rx=e.x-x0,ry=e.y-y0,al=rx*ex+ry*ey;if(al<-10||al>L+10)continue;const pe=Math.abs(rx*ey-ry*ex);if(pe<m.r*area+e.r)hitEnemy(e,dmg,m.t,{kx:-ey,ky:ex,kb:40,stun:.2})}
   P.x+=ex*L;P.y+=ey*L;SVT.push(P,9,'ground');if(G.rift&&!(G.rift.gk&&G.rift.gk.stage==='climb')){const c=G.rift.c,dx=P.x-c.x,dy=P.y-c.y,d=Math.hypot(dx,dy);if(d>G.rift.R-14){P.x=c.x+dx/d*(G.rift.R-14);P.y=c.y+dy/d*(G.rift.R-14)}}
   P.inv=Math.max(P.inv,.35);P.lastAng=a;emit('dash',x0,y0,P.x,P.y,m.t);break}
  case'decoy':{if(G.decoy||!G.E.some(e=>!e.dying&&dist2(e,P)<380*380))return false;G.decoy={x:P.x+Math.cos(dir)*70,y:P.y+Math.sin(dir)*70,t:0,dur:m.dur+(n-1)*.7,r:m.r*area,dmg:dmg*3,type:m.t};emit('decoy',G.decoy.x,G.decoy.y,0);break}
  case'trap':{if(!G.E.some(e=>!e.dying&&dist2(e,P)<420*420))return false;for(let i=0;i<n;i++){if(G.traps.length>=8)G.traps.shift();const a=R()*TAU,d=i?24+R()*34:0;G.traps.push({x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,t:0,arm:.5,life:m.dur,r:m.r*area,dmg,type:m.t})}break}
  case'guard':{if(!G.E.some(e=>!e.dying&&dist2(e,P)<160*160))return false;P.guard=Math.max(P.guard,m.dur*(1+.15*(pm.lv-1)));fxAdd('Protect',P.x,P.y,70,m.dur,{follow:1,al:.7})}break;
 }
 if(!bondParent){P.anT=.32;P.anK=(m.k==='slash'||m.k==='dash')?'A':(m.k==='shot'||m.k==='homing'||m.k==='beam'||m.k==='boom'||m.k==='chain')?'S':'C';P.anFace=dir;P.castAt=G.ct;emit('cast',pm.id,dir,tgt)}
 if(pm.bond){const o=ownedMove(pm.bond);if(o&&!bondParent)fireMove(o,true)}
 return true}

/* ---------- jugador: actualización ---------- */
function moveBond(pm){return pm.bond}
function updMoves(dt){const P=G.P;
 for(const pm of P.moves){if(pm.bond&&!ownedMove(pm.bond))pm.bond=null}/* vínculo roto: el otro ataque desapareció */
 for(const pm of P.moves)if(pm.isBondChild&&!P.moves.some(q=>q.bond===pm.id))pm.isBondChild=false;
 for(const pm of P.moves){const m=SV.MOVES[pm.id];if(m.k==='orbit')continue;
  if(pm.isBondChild)continue;
  const s=SV.moveStat(m,pm.lv);let cd=s.cd*(1-G.M.cd);if(pm.bond){const o=ownedMove(pm.bond);if(o)cd=Math.max(cd,SV.moveStat(SV.MOVES[o.id],o.lv).cd*(1-G.M.cd))}
  pm.cd-=dt;if(pm.cd<=0){const ok=fireMove(pm);pm.cd=ok===false?.08:cd;pm.cdMax=cd}}
 /* órbitas: posiciones y daño continuo */
 G.orbs.length=0;
 for(const pm of P.moves){const m=SV.MOVES[pm.id];if(m.k!=='orbit')continue;const s=SV.moveStat(m,pm.lv),area=1+G.M.area,rad=m.r*area*1.0,n=s.nn,dmg=mdmg(m,s,pm.bond);
  pm.ang=(pm.ang||0)+m.sp*dt;
  for(let i=0;i<n;i++){const a=pm.ang+TAU*i/n,x=P.x+Math.cos(a)*rad,y=P.y+Math.sin(a)*rad;G.orbs.push({x,y,m:pm.id,fx:m.fx[0],r:13*area});
   for(const e of G.E){if(e.dying)continue;const rr=13*area+e.r;if((e.x-x)*(e.x-x)+(e.y-y)*(e.y-y)<rr*rr&&(e.orbT===undefined||G.ct-e.orbT>s.cd*(1-G.M.cd)+.1||e.orbM!==pm.id)){e.orbT=G.ct;e.orbM=pm.id;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;hitEnemy(e,dmg,m.t,{kx:dx/d,ky:dy/d,kb:40})}}}}
}
function hurtPlayer(d,src,ty){const P=G.P;if(P.inv>0||P.guard>0||P.dig||G.over)return;
 if(G.pass==='barrier'&&G.barCd<=0){G.barCd=18;P.inv=.7;addTxt(P.x,P.y-24,'Barrera','#ff9ad8');fxAdd('Protect',P.x,P.y,80,.6,{follow:1,al:.8});G.sound.push(['up']);return}
 if(G.M.dodge&&R()<G.M.dodge){addTxt(P.x,P.y-24,'Esquiva','#9fe8ff');return}
 d=Math.max(1,d-P.def);P.hp-=d;G.stats.taken+=d;const sk=typeof src==='string'?src:src?(src.boss?'bossbody':src.arch):'proj';G.stats.by=G.stats.by||{};G.stats.by[sk]=(G.stats.by[sk]||0)+d;P.inv=.45;P.hurt=.25;addTxt(P.x,P.y-24,'-'+Math.round(d),'#ff6a6a');
 if(G.pass==='shell'&&G.shellCd<=0&&P.hp>0){G.shellCd=5;fxAdd('Aqua_Ring',P.x,P.y,330,.6);for(const e of G.E){if(e.dying||e.boss)continue;const dx=e.x-P.x,dy=e.y-P.y,dd=Math.hypot(dx,dy)||1;if(dd<160){e.kx+=dx/dd*170;e.ky+=dy/dd*170;e.stun=Math.max(e.stun||0,.6)}}}
emit('phurt',d,src,ty);G.sound.push(['hurt']);G.shake=Math.max(G.shake,.08);
 if(P.hp<=0){if(P.sash>0){P.sash--;P.hp=1;P.inv=1.5;toast('¡Banda Focus te salvó!','');return}
  if(G.rift&&!G.rift.final){G.exitReq=1;P.hp=1;P.inv=3;return}
  if(P.rev>0){P.rev--;P.hp=P.mhp*.5;P.inv=2.5;toast('¡Revives!','evo');G.sound.push(['up']);for(const e of G.E)if(dist2(e,P)<260*260&&!e.boss){const dx=e.x-P.x,dy=e.y-P.y,dd=Math.hypot(dx,dy)||1;e.kx+=dx/dd*260;e.ky+=dy/dd*260;e.stun=1}fxAdd('Giga_Impact_Front',P.x,P.y,300,.7);return}
  endRun(false)}}

/* ---------- enemigos: IA ---------- */
function boundArena(o){if(!G.rift)return;const c=G.rift.c,R2=G.rift.R-o.r;const dx=o.x-c.x,dy=o.y-c.y,d=Math.hypot(dx,dy);if(d>R2){o.x=c.x+dx/d*R2;o.y=c.y+dy/d*R2}}
function bossAI(e,dt){const P=G.P;e.bCd-=dt;
 if(e.st==='move'||e.st==='idle'){const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;if(d>e.r+60){e.x+=dx/d*e.spd*.55*dt;e.y+=dy/d*e.spd*.55*dt}
  if(e.bCd<=0){e.bAtk=(e.bAtk+1+((R()*2)|0))%4;const t=e.bType||e.types[0];
   if(e.bAtk===0){e.st='slam';e.stT=0;G.tele.push({k:'circle',x:e.x,y:e.y,r:150+e.r*.5,t:0,dur:1.0,own:e.id,type:t,dmg:e.dmg*2.2,fx:'Earthquake_Ranger'})}
   else if(e.bAtk===1){e.st='charge';e.stT=0;e.ca=Math.atan2(dy,dx);G.tele.push({k:'line',x:e.x,y:e.y,a:e.ca,len:520,w:e.r*1.6,t:0,dur:.95,own:e.id,type:t,dmg:e.dmg*2.4})}
   else if(e.bAtk===2){e.st='ring';e.stT=0;e.ringN=0}
   else{e.st='rain';e.stT=0;for(let i=0;i<6;i++){const a=R()*TAU,d2=R()*220;G.tele.push({k:'circle',x:P.x+Math.cos(a)*d2*(i?1:.2),y:P.y+Math.sin(a)*d2*(i?1:.2),r:62,t:-i*.12,dur:1.25,type:t,dmg:e.dmg*1.2,fx:i%2?'Eruption':'Explosion'})}
    if(!G.rift&&G.E.length<340)for(let i=0;i<3;i++){const en=mkEnemy(pickEnemy(),e.x+(R()-.5)*120,e.y+(R()-.5)*120,{});G.E.push(en)}}
   e.bCd=3.1-Math.min(1,G.t/1200)}}
 else if(e.st==='slam'){e.stT+=dt;if(e.stT>1.15){e.st='move'}}
 else if(e.st==='charge'){e.stT+=dt;if(e.stT>.95&&e.stT<1.45){const sp=e.spd*6.5;e.x+=Math.cos(e.ca)*sp*dt;e.y+=Math.sin(e.ca)*sp*dt;
   const dx=P.x-e.x,dy=P.y-e.y;if(dx*dx+dy*dy<(e.r+14)*(e.r+14)&&!e.chHit){e.chHit=true;hurtPlayer(e.dmg*2.4,'charge')}}
  if(e.stT>1.6){e.st='move';e.chHit=false}}
 else if(e.st==='ring'){e.stT+=dt;const k=Math.floor(e.stT/.45);if(k>=e.ringN&&e.ringN<3){e.ringN++;const n=9+e.ringN*2,off=R()*TAU;for(let i=0;i<n;i++){const a=off+TAU*i/n;G.ep.push({x:e.x,y:e.y,vx:Math.cos(a)*(105+e.ringN*12),vy:Math.sin(a)*(105+e.ringN*12),dmg:e.dmg*.7,r:8,life:5,type:e.bType||e.types[0],id:G.id++,boss:1})}}
  if(e.stT>1.5)e.st='move'}
 else{e.st='move'}
}
function enemyAI(e,dt){const P=G.P;
 e.flash=Math.max(0,e.flash-dt);e.hurtT=Math.max(0,e.hurtT-dt);e.anT=Math.max(0,e.anT-dt);e.spawn=Math.max(0,e.spawn-dt);if(e.stun>0){e.stun-=dt;return}
 if(e.slowT>0){e.slowT-=dt;if(e.slowT<=0)e.slow=0}
 e.stT+=dt;
 /* empuje (retroceso) */
 if(e.kx||e.ky){e.x+=e.kx*dt*6;e.y+=e.ky*dt*6;e.kx*=Math.pow(.02,dt);e.ky*=Math.pow(.02,dt);if(Math.abs(e.kx)<1)e.kx=0;if(Math.abs(e.ky)<1)e.ky=0}
 if(e.rboss){rbossAI(e,dt);boundArena(e);return}
 if(e.boss&&e.bName){(SVG.B?SVG.B.ai:bossAI)(e,dt);boundArena(e);return}
 const TG=(G.decoy&&!e.boss&&dist2(G.decoy,e)<430*430)?G.decoy:P,dx=TG.x-e.x,dy=TG.y-e.y,d=Math.hypot(dx,dy)||1,sp=e.spd*(1-e.slow);
 let mx=dx/d,my=dy/d,k=1;
 switch(e.arch){
  case'ranged':{if(d<200){k=-.6}else if(d<260)k=0;e.act-=dt;if(e.act<=0&&d<330){e.act=3.2+R()*1.4;const a=Math.atan2(dy,dx);e.anT=.3;e.anK='S';G.ep.push({x:e.x,y:e.y,vx:Math.cos(a)*125,vy:Math.sin(a)*125,dmg:e.dmg*.6,r:7,life:3.2,type:e.types[0],id:G.id++,vis:'shot'});emit('eshoot',e,a)}break}
  case'charger':{if(e.st==='move'){if(e.stT>e.act+2.2&&d<300){e.st='wind';e.stT=0;e.ca=Math.atan2(dy,dx);e.anT=.65;e.anK='C'}}else if(e.st==='wind'){k=0;if(e.stT>.65){e.st='dash';e.stT=0}}else if(e.st==='dash'){mx=Math.cos(e.ca);my=Math.sin(e.ca);k=3.6;if(e.stT>.55){e.st='move';e.stT=0;e.act=R()*2}}break}
  case'fast':{break}
  case'healer':{e.act-=dt;if(e.act<=0){e.act=2.6;let n=0;for(const o of G.E){if(o!==e&&!o.dying&&o.hp<o.mhp&&dist2(o,e)<130*130){o.hp=Math.min(o.mhp,o.hp+o.mhp*.08);n++}}if(n)fxAdd('Heal_Bell_Bell',e.x,e.y-10,40,.6)}break}
  case'shield':{e.shT-=dt;if(e.shT<=0){e.shT=6;for(const o of G.E){if(!o.dying&&dist2(o,e)<150*150&&o.shield<o.mhp*.2)o.shield=o.mhp*.2}fxAdd('Protect',e.x,e.y,90,.7,{al:.6})}break}
  case'summoner':{e.act-=dt;if(e.act<=0&&G.E.length<Math.min(300,70+24*G.t/60)&&!G.rift){e.act=6.5;for(let i=0;i<2;i++){const m=pickEnemy();let tries=0;while(m.bst>330&&tries++<6)pick([m]);const en=mkEnemy(m,e.x+(R()-.5)*50,e.y+(R()-.5)*50,{hpK:.6});en.xp*=.5;G.E.push(en)}}
   if(d<240)k=.2;break}
  case'thief':{if(e.fleeing){mx=-dx/d;my=-dy/d;k=1.15;if(d>600){e.dying=.01;e.hp=0}}break}
 }
 e.x+=mx*sp*k*dt;e.y+=my*sp*k*dt;e.face=Math.atan2(my*k,mx*k);
 /* contacto */
 e.atk-=dt;const rr=e.r+12;if(d<rr&&e.atk<=0&&!e.fleeing){e.atk=.8;e.anT=.3;e.anK='A';
  if(e.arch==='thief'&&G.coins>0){const st=Math.min(G.coins,Math.ceil(G.coins*.12)+4);G.coins-=st;e.carry=st;e.fleeing=true;toast('¡'+e.sp[0]+' te robó '+st+' monedas! Derrótalo.','warn');G.sound.push(['hurt'])}
  else hurtPlayer(e.dmg,e)}
 boundArena(e)}
/* Gengar: escaleras a oscuras → luz y presentación → combate; la luz también se apaga en la megaevolución */
function gkTick(e,dt){const gk=G.rift.gk,P=G.P,c=G.rift.c,top=c.y+330;gk.t+=dt;
 const dl=gk.lumT-gk.lum,sp=dl>0?1.15:3.2;gk.lum+=Math.sign(dl)*Math.min(Math.abs(dl),sp*dt);
 if(gk.stage==='climb'){if(P.y>top){P.x=clamp2(P.x,c.x-40,c.x+40);if(P.y>top+gk.L+110)P.y=top+gk.L+110}
  if(P.y<=top-8){gk.t=0;toast('¡'+e.bName+' te desafía!','boss');emit('boss',e);G.sound.push(['cry',e.dex]);G.sound.push(['boss']);
   if(gk.cave){gk.stage='fight';if(SVG.B)SVG.B.intro(e)}else{gk.stage='reveal';gk.lumT=1}}
  return true}
 if(gk.stage==='reveal'){const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;if(d>200){e.x+=dx/d*340*dt;e.y+=dy/d*340*dt}e.face=Math.atan2(dy,dx);
  if(gk.lum>=.999&&d<=210){gk.stage='fight';gk.lum=1;if(SVG.B)SVG.B.intro(e)}return true}
 return false}
function clamp2(v,a,b){return Math.max(a,Math.min(b,v))}
function rbossAI(e,dt){e.kx=e.ky=0;e.stun=0;e.slow=0;if(G.rift.gk&&gkTick(e,dt))return;e.bName=e.bName||e.sp[0];e.bType=G.rift.type;(SVG.B?SVG.B.ai:bossAI)(e,dt)}

/* ---------- portal / arena legendaria ---------- */
function enterRift(pt0){const pt=pt0||G.portal,sp=SP[pt.dex];if(!sp){G.portal=null;return}
 G.traps=[];G.decoy=null;G.stash={E:G.E,ep:G.ep,pk:G.pk,zones:G.zones,strikes:G.strikes,tele:G.tele,chests:G.chests,pos:{x:G.P.x,y:G.P.y},boss:G.boss,pr:G.pr,beams:G.beams};
 G.E=[];G.ep=[];G.pk=[];G.zones=[];G.strikes=[];G.tele=[];G.chests=[];G.pr=[];G.beams=[];G.boss=null;
 const c={x:3e5,y:3e5};G.rift={c,R:pt.final?480:430,final:!!pt.final,type:pt.type,dex:pt.dex,dex0:pt.dex,won:false,t:0,hpStart:G.P.hp};G.P.x=c.x;G.P.y=c.y+300;G.P.vx=G.P.vy=0;
 const e=mkEnemy({dex:pt.dex,sp,bst:sp[4],arch:'boss'},c.x,c.y-120,{boss:1,arch:'boss',bossK:pt.final?1.7:1.1});e.rboss=true;e.bName=sp[0];e.bType=pt.type;e.bAtk=0;e.bCd=2.4;e.xp=0;e.sc*=1.15;e.r*=1.15;G.E.push(e);G.boss=e;G.portal=null;
 const cave=pt.dex===95&&!pt.final,gk=((pt.dex===94||cave)&&!pt.final)?(G.rift.gk={stage:'climb',lum:cave?1:0,lumT:cave?1:0,t:0,cave,L:Math.round(clamp2(G.P.spd,90,400)*8)}):null;if(gk){G.P.y=c.y+330+gk.L+60;e.bInv=1}
 G.mode='rift';if(SVG.B)SVG.B.init(e,{rift:1});emit('rift');
 if(!gk){toast(pt.final?'¡JEFE FINAL: '+e.bName+'!':'¡'+e.bName+' te desafía!','boss');emit('boss',e);G.sound.push(['cry',pt.dex]);G.sound.push(['boss']);if(SVG.B)SVG.B.intro(e)}}
function startFinal(){G.finalDone=true;G.portal=null;enterRift({dex:150,type:'psychic',final:true})}
function exitRift(win){const s=G.stash,P=G.P;G.bq=[];G.bub=null;G.dlg=null;if(win&&!G.rift.final){G.beaten=G.beaten||[];if(!G.beaten.includes(G.rift.dex0))G.beaten.push(G.rift.dex0)}s.fin=!!(G.rift&&G.rift.final);
 /* conservar lo recogido: monedas y gemas ya se sumaron directamente */
 G.E=s.E;G.ep=s.ep;G.pk=s.pk;G.zones=s.zones;G.strikes=s.strikes;G.tele=s.tele;G.chests=s.chests;G.pr=s.pr;G.beams=s.beams;G.boss=s.boss;
 P.x=s.pos.x;P.y=s.pos.y;P.vx=P.vy=0;
 if(win){G.chests.push({x:P.x+30,y:P.y,t:0,kind:'rift'});makeBond();bossDrop();G.coins+=Math.round((s.fin?300:120)*G.M.coin);toast(s.fin?'¡JEFE FINAL DERROTADO!':'¡Legendario derrotado! Obtienes un Vínculo y un cofre.','boss')}
 else{P.hp=Math.max(P.mhp*.4,P.hp);P.inv=2;toast('Fuiste expulsado del portal…','warn')}
 G.rift=null;G.stash=null;G.mode=(G.pending>0||G.ipend>0)?'cards':'run';if((G.pending>0||G.ipend>0)&&!G.cards)openCards(G.ipend>0?'item':'lv')}
function finalWin(){G.won=true;G.winPrompt=true;G.mode='won';G.cards=null;G.finalKill=true;
 const S=SVG.S;if(!G.bot&&!G.noSave){S.wins=(S.wins||0)+1;if(G.ech>=(S.ech||1)&&G.ech<SV.ECH_MAX){S.ech=G.ech+1;G.unlocked=S.ech}SVG.persist()}}
function bossDrop(){const id=(SV.BOSS_DROP||{})[G.rift&&G.rift.dex0||0];if(!id||!SV.ITEMS[id])return;const P=G.P;if(!P.items[id]){P.items[id]=1;recalc();toast('¡Botín único: '+SV.ITEMS[id].n+'!','evo');G.sound.push(['evo'])}}
function makeBond(){const P=G.P,L=P.moves.filter(m=>!m.bond&&!m.isBondChild&&SV.MOVES[m.id].k!=='orbit'&&SV.MOVES[m.id].k!=='guard').sort((a,b)=>b.lv-a.lv);
 if(L.length<2||G.bonds.length>=4)return;const a=L[0],b=L[1];a.bond=b.id;b.isBondChild=true;G.bonds.push([a.id,b.id]);toast('Vínculo: '+SV.MOVES[a.id].n+' + '+SV.MOVES[b.id].n+' se lanzan juntos (+30% daño).','rift')}

/* ---------- cofres ---------- */
function openChest(c){const P=G.P;emit('chest',c.x,c.y,c.kind);
 G.ipend=(G.ipend||0)+(c.kind==='boss'?2:1);/* jefe: 2 elecciones de objeto; élite o legendario: 1 */
 const cn=Math.round((c.kind==='boss'?90:c.kind==='rift'?60:30)*G.M.coin);G.coins+=cn;toast('Cofre rojo: elige un objeto (+'+cn+' :n_coin_p:)','chest');G.sound.push(['up'])}

/* ---------- fin de la partida ---------- */
function endRun(win){if(G.over)return;G.over=true;G.mode='over';G.win=win;
 const mins=G.t/60,bonus=Math.round(mins*8+G.kills*.05+(win?120:0));G.earnMult=G.eK.coin;G.earn=Math.round((G.coins+bonus)*G.eK.coin);G.bonus=bonus;
 const S=SVG.S;if(!G.bot&&!G.noSave){S.coins+=G.earn;S.runs++;S.kills+=G.kills;const b=S.best[G.stage]||0;if(G.t>b)S.best[G.stage]=Math.round(G.t);
  let mx=0;for(const k in S.best)mx=Math.max(mx,S.best[k]);for(const k in SV.STAGES)if(!S.stages[k]&&mx>=SV.STAGES[k].unlock)S.stages[k]=1;
  SVG.persist()}}
SVG.endRun=endRun;
SVG.K={G:()=>G,R,pick,mkEnemy,hurtPlayer,fxAdd,toast,emit,pickEnemy,TAU,dist2,addTxt,hitEnemy,boundArena,viewR,killEnemy,rec:recalc};

/* ---------- paso de simulación ---------- */
SVG.step=function(dt,input){if(!G||G.over)return;
 if(G.mode==='won'&&!G.bot)return;
 if(G.mode==='cards'){if(G.bot){const c=G.cards,w=x=>x.k==='evo'?9:x.k==='move'?4:x.k==='moveup'?3:x.k==='item'?1.5:1;let t=0;for(const x of c)t+=w(x);let r=G.rng()*t,ch=c[0];for(const x of c){r-=w(x);if(r<0){ch=x;break}}SVG.pickCard(ch)}return}
 if(G.paused)return;
 if(G.dlg){SVG.B&&SVG.B.dlgTick(dt);return}
 if(G.hitStop>0){G.hitStop-=dt;return}
 const P=G.P;G.ct=(G.ct||0)+dt;if(!G.rift)G.t+=dt;/* el reloj del jefe final se detiene dentro de un portal */
 /* movimiento */
 if(P.sleep>0)P.sleep-=dt;if(P.dot&&P.dot.t>0){P.dot.t-=dt;P.dot.k-=dt;if(P.dot.k<=0){P.dot.k=.5;P.hp=Math.max(1,P.hp-P.dot.d);addTxt(P.x,P.y-20,String(Math.round(P.dot.d)),'#b56cff')}}
 const frz=G.rift&&G.E.some(o=>o.rboss&&o.bs==='trans');let ix=0,iy=0;if(P.sleep>0||frz){}else if(G.bot&&G.still){}else if(G.bot){const b=botMove();ix=b[0];iy=b[1]}else if(input){ix=input.x||0;iy=input.y||0}
 const il=Math.hypot(ix,iy);if(il>1){ix/=il;iy/=il}
 const spm=P.dig?1.5:1;P.vx=ix*P.spd*spm;P.vy=iy*P.spd*spm;P.x+=P.vx*dt;P.y+=P.vy*dt;if(il>.1){P.face=Math.atan2(iy,ix);P.lastAng=P.face}
 if(G.rift&&!(G.rift.gk&&G.rift.gk.stage==='climb')){const c=G.rift.c,dx=P.x-c.x,dy=P.y-c.y,d=Math.hypot(dx,dy);if(d>G.rift.R-14){P.x=c.x+dx/d*(G.rift.R-14);P.y=c.y+dy/d*(G.rift.R-14)}}
 if(!P.dig)SVT.push(P,9,'ground');
 P.anT=Math.max(0,(P.anT||0)-dt);P.inv=Math.max(0,P.inv-dt);P.guard=Math.max(0,P.guard-dt);P.hurt=Math.max(0,P.hurt-dt);
 G.hb=Math.min(P.mhp*.06,G.hb+P.mhp*.03*dt);G.shellCd-=dt;G.barCd-=dt;
 if(G.pass==='frost')for(const e of G.E){if(!e.dying&&!e.boss&&dist2(e,P)<120*120){e.slow=Math.max(e.slow,.25);e.slowT=Math.max(e.slowT,.4)}}
 updSpecial(dt);
 for(const e of G.E)if(e.burn){e.burn.t-=dt;e.burn.tk-=dt;if(e.burn.tk<=0){e.burn.tk=.5;hitEnemy(e,e.burn.d,'fire',{nocrit:1})}if(e.burn&&e.burn.t<=0)e.burn=null}
 /* anti-campeo: quedarse quieto atrae hordas cada vez más grandes */
 G.cs=(G.cs||0)+dt;if(G.cs>=1){G.cs=0;const q=G.cq||(G.cq={x:P.x,y:P.y});if(Math.hypot(P.x-q.x,P.y-q.y)<100)G.campT=(G.campT||0)+1;else{G.campT=Math.max(0,(G.campT||0)-3);q.x=P.x;q.y=P.y}}
 G.camp=G.t<90||G.rift?0:Math.min(1,Math.max(0,((G.campT||0)-5)/9));if(G.camp>0&&!G.campW){G.campW=1;toast('¡Muévete! Las hordas se aglomeran…','warn')}else if(G.camp===0)G.campW=0;
 if(G.M.regen>0&&P.hp<P.mhp)P.hp=Math.min(P.mhp,P.hp+G.M.regen*dt);
 if(!G.rift)spawnDirector(dt);else{G.rift.t+=dt;G.riftT=Math.max(G.riftT,60)}
 if(G.portal){G.portal.t+=dt;if(dist2(G.portal,P)<40*40)enterRift();else if(G.portal.t>75){G.portal=null;toast('El portal se cerró','')}}
 if(!(P.sleep>0)&&!frz)updMoves(dt);
 for(const e of G.E)enemyAI(e,dt);
 separate();
 updProj(dt);updEnemyProj(dt);updZones(dt);updStrikes(dt);updTele(dt);updBz(dt);updBeams(dt);if(SVG.B)SVG.B.update(dt);updPickups(dt);
 for(let i=G.E.length-1;i>=0;i--){const e=G.E[i];if(e.dying>0){e.dying-=dt;if(e.dying<=0)G.E.splice(i,1)}else if(!G.rift&&dist2(e,P)>(viewR()*1.9)*(viewR()*1.9)&&!e.boss){/* reciclar lejanos */
   const a=R()*TAU,d=viewR()+60;e.x=P.x+Math.cos(a)*d;e.y=P.y+Math.sin(a)*d}}
 if(G.exitReq&&G.rift){G.exitReq=0;exitRift(false)}
 if(G.rift&&G.rift.won&&G.E.every(e=>e.dying||e.hp<=0||!e.rboss)){const fin=G.rift.final;exitRift(true);if(fin)finalWin()}
 if(!G.finalDone&&G.t>=SV.WIN_MIN*60&&!G.rift&&G.mode==='run')startFinal();
 for(const t of G.toasts)t.t+=dt;G.toasts=G.toasts.filter(t=>t.t<4);
 for(const t of G.txt)t.t+=dt;G.txt=G.txt.filter(t=>t.t<.8);
 for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<f.dur);
 G.shake=Math.max(0,G.shake-dt);
 if((G.pending>0||G.ipend>0)&&G.mode!=='cards'&&G.mode!=='won')openCards(G.ipend>0?'item':'lv');
 if(G.bot&&G.mode==='won'){G.mode='run'}
};
SVG.continueRun=function(){if(G.mode==='won'){G.mode='run';G.winPrompt=false;toast('¡Modo infinito! Sigue sobreviviendo.','boss')}};
SVG.finishRun=function(win){endRun(win)};
/* Bestiario: combate de práctica contra un jefe de portal (sin guardar nada) */
{const ex0=exitRift;exitRift=function(w){ex0(w);if(G.practice){G.over=true;G.mode='over';G.pracDone=w?1:2}}}
SVG.practiceKit=function(dex){G.practice=1;G.noSave=true;const P=G.P,sp=SP[P.dex],ty=sp[1];
 const ids=Object.keys(SV.MOVES).filter(id=>!P.moves.some(m=>m.id===id)&&(ty.includes(SV.MOVES[id].t)||SV.MOVES[id].t==='normal'));
 for(let i=0;i<3&&ids.length;i++){const id=ids.splice((R()*ids.length)|0,1)[0];P.moves.push({id,lv:3,cd:.3,bond:null})}
 for(const m of P.moves)m.lv=3;/* nivel estándar de media partida, sin objetos */
 G.t=600;P.lv=10;
 recalc(true);P.hp=P.mhp;const r=SV.RIFTS.find(q=>q[0]===dex);
 G.portal={x:P.x+30,y:P.y,dex,type:r?r[1]:'normal',t:0}};

function separate(){for(const e of G.E){if(e.dying)continue;if(e._tm===undefined)e._tm=SVT.modeOf(e.types);SVT.push(e,e.r,e._tm)}/* separación suave entre enemigos con rejilla */
 const cs=34,grid=new Map();
 for(const e of G.E){if(e.dying)continue;const k=((e.x/cs)|0)*73856093^((e.y/cs)|0)*19349663;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(e)}
 for(const e of G.E){if(e.dying||e.boss)continue;const cx=(e.x/cs)|0,cy=(e.y/cs)|0;let n=0;
  for(let ox=-1;ox<=1&&n<7;ox++)for(let oy=-1;oy<=1&&n<7;oy++){const a=grid.get((cx+ox)*73856093^(cy+oy)*19349663);if(!a)continue;
   for(const o of a){if(o===e||o.boss)continue;const dx=e.x-o.x,dy=e.y-o.y,d2=dx*dx+dy*dy,m=e.r+o.r-4;if(d2<m*m&&d2>.01){const d=Math.sqrt(d2),f=(m-d)*.35;e.x+=dx/d*f;e.y+=dy/d*f;n++}}}}}

function updProj(dt){const P=G.P;
 for(let i=G.pr.length-1;i>=0;i--){const p=G.pr[i];p.life-=dt;
  if(p.home){let t=p.tg&&!p.tg.dying&&p.tg.hp>0?p.tg:null;if(!t){t=nearest(p.x,p.y,360,p.hs);p.tg=t}
   if(t){const a=Math.atan2(t.y-p.y,t.x-p.x),sp=Math.hypot(p.vx,p.vy),ca=Math.atan2(p.vy,p.vx);let da=((a-ca+Math.PI*3)%TAU)-Math.PI;const turn=Math.sign(da)*Math.min(Math.abs(da),5.5*dt);p.vx=Math.cos(ca+turn)*sp;p.vy=Math.sin(ca+turn)*sp}}
  if(p.boom){const age=p.boom*2-p.life;if(age>p.boom&&!p.back){p.back=true;p.hs.clear()}if(p.back){const dx=P.x-p.x,dy=P.y-p.y,d=Math.hypot(dx,dy)||1,sp=Math.hypot(p.vx,p.vy)||200;p.vx=dx/d*sp*1.1;p.vy=dy/d*sp*1.1;if(d<18)p.life=0}}
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  let dead=p.life<=0;
  if(!dead)for(const e of G.E){if(e.dying||e.hp<=0||p.hs.has(e.id))continue;const rr=p.r+e.r;if((e.x-p.x)*(e.x-p.x)+(e.y-p.y)*(e.y-p.y)<rr*rr){
    const d=Math.hypot(p.vx,p.vy)||1;hitEnemy(e,p.dmg,p.type,{kx:p.vx/d,ky:p.vy/d,kb:25,slow:p.slow});p.hs.add(e.id);if(p.hit&&!p.aoe)fxAdd(p.hit,e.x,e.y,Math.max(34,p.r*3.2),.35);emit('pimp',e.x,e.y,p.type,p.aoe);
    if(p.aoe){fxAdd(p.hit,p.x,p.y,p.aoe*2,.5);for(const o of G.E){if(o!==e&&!o.dying&&dist2(o,p)<(p.aoe+o.r)*(p.aoe+o.r))hitEnemy(o,p.dmg*.6,p.type,{nocrit:1})}}
    if(p.p<=0){dead=true;break}p.p--}}
  if(dead)G.pr.splice(i,1)}}
function updEnemyProj(dt){const P=G.P;for(let i=G.ep.length-1;i>=0;i--){const p=G.ep[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.life<=0){G.ep.splice(i,1);continue}
  const rr=p.r+10;if((P.x-p.x)*(P.x-p.x)+(P.y-p.y)*(P.y-p.y)<rr*rr){const open=!(P.inv>0||P.guard>0||P.dig);hurtPlayer(p.dmg,p.boss?'ring':'shot',p.type);if(open&&p.fx==='sleep'){P.sleep=Math.max(P.sleep||0,1.7);addTxt(P.x,P.y-30,'¡Dormido!','#c9a8ff',true);if(SVG.B&&SVG.B.dream)SVG.B.dream(p.own)}G.ep.splice(i,1)}}}
function updSpecial(dt){const P=G.P;
 G.rxB=8;G.mt=(G.mt||0)-dt;if(G.mt<=0){G.mt=.5;calcMast()}
 for(const e of G.E){if(e.rxT>0)e.rxT-=dt;if(e.vuln>0)e.vuln-=dt;if(e.brittle>0)e.brittle-=dt;if(e.aura){e.aura.l-=dt;if(e.aura.l<=0)e.aura=null}}
 /* excavar */
 const D=P.dig;if(D){D.t-=dt;D.tk-=dt;P.inv=Math.max(P.inv,.1);if(D.tk<=0){D.tk=.25;for(const e of G.E){if(e.dying||e.hp<=0)continue;if(dist2(e,P)<(D.r+e.r)*(D.r+e.r))hitEnemy(e,D.dmg*.5,D.ty,{nocrit:1,kx:(e.x-P.x),ky:(e.y-P.y),kb:.15,stun:.15})}}
  if(D.t<=0){P.dig=null;P.inv=Math.max(P.inv,.6);const r=D.r*2.4;emit('burst',P.x,P.y,r,D.ty);emit('dig',P.x,P.y,1);G.shake=Math.max(G.shake,.35);for(const e of G.E){if(e.dying||e.hp<=0)continue;const dx=e.x-P.x,dy=e.y-P.y,dd=Math.hypot(dx,dy);if(dd<r+e.r)hitEnemy(e,D.dmg*2.2,D.ty,{kx:dx/(dd||1),ky:dy/(dd||1),kb:90,stun:.9})}}}
 /* sustituto */
 const C=G.decoy;if(C){C.t+=dt;if(C.t>=C.dur){emit('burst',C.x,C.y,C.r,C.type);G.shake=Math.max(G.shake,.2);for(const e of G.E){if(e.dying||e.hp<=0)continue;const dx=e.x-C.x,dy=e.y-C.y,dd=Math.hypot(dx,dy);if(dd<C.r+e.r)hitEnemy(e,C.dmg,C.type,{kx:dx/(dd||1),ky:dy/(dd||1),kb:60})}G.decoy=null}}
 /* minas */
 for(let i=G.traps.length-1;i>=0;i--){const t=G.traps[i];t.t+=dt;if(t.t>t.life){G.traps.splice(i,1);continue}if(t.t<t.arm)continue;
  let trig=false;for(const e of G.E){if(!e.dying&&e.hp>0&&dist2(e,t)<(e.r+14)*(e.r+14)){trig=true;break}}
  if(trig){G.traps.splice(i,1);emit('burst',t.x,t.y,t.r,t.type);for(const e of G.E){if(e.dying||e.hp<=0)continue;if(dist2(e,t)<(t.r+e.r)*(t.r+e.r)){hitEnemy(e,t.dmg,t.type,{slow:.4});if(!e.boss&&e.hp>0)e.burn={t:3,tk:.5,d:t.dmg*.12,pz:t.type==='poison'}}}}}}
function updZones(dt){for(let i=G.zones.length-1;i>=0;i--){const z=G.zones[i];z.t+=dt;z.tick-=dt;
  if(z.pull){const R2=z.r*1.8;for(const e of G.E){if(e.dying||e.hp<=0)continue;const dx=z.x-e.x,dy=z.y-e.y,dd=Math.hypot(dx,dy);if(dd<R2&&dd>4){const f=(1-dd/R2)*130*(e.boss?.25:1)*dt;e.x+=dx/dd*f;e.y+=dy/dd*f}}}
  if(z.tick<=0){z.tick=.5;for(const e of G.E){if(e.dying)continue;if(dist2(e,z)<(z.r+e.r)*(z.r+e.r))hitEnemy(e,z.dmg,z.type,{nocrit:1,slow:z.slow?.35:0})}
   if(z.heal&&dist2(G.P,z)<(z.r+10)*(z.r+10)){G.P.hp=Math.min(G.P.mhp,G.P.hp+G.P.mhp*.012*z.heal)}}
  if(z.t>=z.dur)G.zones.splice(i,1)}}
function updStrikes(dt){for(let i=G.strikes.length-1;i>=0;i--){const s=G.strikes[i];s.t+=dt;if(s.t<s.delay)continue;
  fxAdd(s.fx,s.x,s.y,s.r*2.2,.5);emit('strike',s.x,s.y,s.r,s.type);G.shake=Math.max(G.shake,.05);
  for(const e of G.E){if(e.dying)continue;if(dist2(e,s)<(s.r+e.r)*(s.r+e.r))hitEnemy(e,s.dmg,s.type,{stun:s.stun,slow:s.slow})}
  G.strikes.splice(i,1)}}
/* zonas de fuego persistentes del jefe (suelo caliente) y Mar de Llamas (arena que se reduce) */
function updBz(dt){if(!G.rift){if(G.bz&&G.bz.length)G.bz=[];return}const P=G.P,bz=G.bz||(G.bz=[]),b=G.E.find(o=>o.rboss&&!o.dying);
 for(let i=bz.length-1;i>=0;i--){const z=bz[i];z.t+=dt;z.tick-=dt;if(z.t>=z.dur){bz.splice(i,1);continue}
  if(z.t>z.warm&&z.tick<=0&&Math.hypot(P.x-z.x,P.y-z.y)<z.r){z.tick=.5;hurtPlayer(z.dmg,'burn','fire')}}
 const s=G.rift.sea;if(!s||!b||b.bs==='trans')return;
 if(s.pre>0){s.pre-=dt;if(s.pre<=0)s.Rt=Math.max(s.min,s.Rt-s.amt)}else if(s.Rt>s.min){s.next-=dt;if(s.next<=0){s.pre=1.8;s.next=8}}
 s.Rc+=clamp2(s.Rt-s.Rc,-75*dt,0);
 if(Math.hypot(P.x-G.rift.c.x,P.y-G.rift.c.y)>s.Rc){s.tick-=dt;if(s.tick<=0){s.tick=.45;hurtPlayer(b.dmg*.5,'burn','fire')}}}
function updTele(dt){const P=G.P;for(let i=G.tele.length-1;i>=0;i--){const t=G.tele[i];t.t+=dt;if(t.t<t.dur)continue;
  if(t.k==='circle'){emit('slam',t.x,t.y,t.r,t.type);fxAdd(t.fx||'Explosion',t.x,t.y,t.r*2.1,.55,{al:.8});G.shake=Math.max(G.shake,.15);if(!t.nodmg&&dist2(P,t)<(t.r+10)*(t.r+10)){const open=!(P.inv>0||P.guard>0||P.dig),sl=t.dream&&P.sleep>0;hurtPlayer(t.dmg*(sl?2.2:1),t.own?'slam':'rainTele');if(open&&t.fxp==='poison')P.dot={t:4,k:.5,d:Math.max(2,t.dmg*.1)};if(sl&&G.boss){G.boss.hp=Math.min(G.boss.mhp,G.boss.hp+G.boss.mhp*.03);addTxt(G.boss.x,G.boss.y-G.boss.r,'+','#7dff9a',true)}}}
  else if(t.k==='line'){/* el jefe ya embiste; el daño lo aplica bossAI */}
  G.tele.splice(i,1)}}
function updBeams(dt){const P=G.P;for(let i=G.beams.length-1;i>=0;i--){const b=G.beams[i];b.t+=dt;if(b.follow){b.x=P.x;b.y=P.y}
  if(!b.done){b.done=true;const dx=Math.cos(b.a),dy=Math.sin(b.a);
   for(const e of G.E){if(e.dying)continue;const ex=e.x-b.x,ey=e.y-b.y,t=ex*dx+ey*dy;if(t<0||t>b.len)continue;const d=Math.abs(ex*dy-ey*dx);if(d<b.w+e.r){hitEnemy(e,b.dmg,b.type,{kx:dx,ky:dy,kb:12});if(b.fx)fxAdd(b.fx,e.x,e.y,50,.4)}}}
  if(b.t>=b.dur)G.beams.splice(i,1)}}
function updPickups(dt){const P=G.P,mg=70*G.M.mag;
 for(let i=G.pk.length-1;i>=0;i--){const p=G.pk[i];p.t+=dt;const dx=P.x-p.x,dy=P.y-p.y,d=Math.hypot(dx,dy)||1;
  if(p.pull||(p.kind!=='berry'&&p.kind!=='bomb'&&d<mg)){p.pull=true;const sp=(240+Math.max(0,300-d))*1.3;p.x+=dx/d*sp*dt;p.y+=dy/d*sp*dt}
  if(d<16){
   emit('pick',p.kind,p.x,p.y,p.v);if(p.kind==='gem')addXp(p.v);else if(p.kind==='coin'){G.coins+=p.v;G.sound.push(['coin'])}
   else if(p.kind==='berry'){P.hp=Math.min(P.mhp,P.hp+P.mhp*.25);addTxt(P.x,P.y-24,'+Baya','#7dff9a')}
   else if(p.kind==='magnet'){for(const o of G.pk)o.pull=true;toast('¡Imán!','')}
   else if(p.kind==='bomb'){fxAdd('Explosion',P.x,P.y,420,.7);G.shake=.3;for(const e of G.E)if(!e.boss&&!e.dying&&dist2(e,P)<380*380)hitEnemy(e,80+G.t*.5,'fire',{nocrit:1});toast('¡Bomba!','')}
   else if(p.kind==='candy'){addXp(xpNeed(P.lv)-P.xp+.01);toast('¡Caramelo Raro!','evo')}
   G.pk.splice(i,1)}}
 for(let i=G.chests.length-1;i>=0;i--){const c=G.chests[i];c.t+=dt;if(dist2(c,P)<30*30){openChest(c);G.chests.splice(i,1)}}}

/* ---------- bot de pruebas ---------- */
function botMove(){const P=G.P;let ax=0,ay=0,near=0;
 for(const e of G.E){if(e.dying)continue;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),rr=e.boss?240:120;if(d<rr){const w=(rr-d)/rr;ax+=dx/(d||1)*w;ay+=dy/(d||1)*w;near++}}
 for(const p of G.ep){const dx=P.x-p.x,dy=P.y-p.y,d=Math.hypot(dx,dy);if(d<110){ax+=dx/(d||1);ay+=dy/(d||1)}}
 for(const t of G.tele){const dx=P.x-t.x,dy=P.y-t.y,d=Math.hypot(dx,dy);if(t.k==='circle'&&d<t.r+50){ax+=dx/(d||1)*4;ay+=dy/(d||1)*4}else if(t.k==='line'){const ux=Math.cos(t.a),uy=Math.sin(t.a),rx=P.x-t.x,ry=P.y-t.y,al=rx*ux+ry*uy,pe=rx*uy-ry*ux;if(al>-40&&al<t.len&&Math.abs(pe)<t.w+50){const sg=pe>=0?1:-1;ax+=uy*sg*4;ay+=-ux*sg*4}}}
 let tx=0,ty=0,b=null,bd=1e9;
 for(const p of G.pk){const d=dist2(p,P);if(d<bd&&d<480*480){bd=d;b=p}}for(const c of G.chests){const d=dist2(c,P);if(d<bd*4||d<700*700){bd=d;b=c}}
 if(G.portal&&G.t%25<10&&G.P.hp>G.P.mhp*.6)b=G.portal;
 if(G.rift&&G.E[0]){const e=G.E[0],d=Math.hypot(e.x-P.x,e.y-P.y);if(d>260){tx=e.x-P.x;ty=e.y-P.y;b=null}else if(d<170){tx=P.x-e.x;ty=P.y-e.y}}
 if(b){tx=b.x-P.x;ty=b.y-P.y}
 const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;if(!b&&!G.rift){/* sin objetivo: orbitar para no quedar acorralado */tx=Math.cos(G.t*.3);ty=Math.sin(G.t*.3)}
 const al=Math.hypot(ax,ay);if(al>0){ax/=al;ay/=al}const k=Math.min(2.2,near/3);
 return[ax*k*1.4+tx*(1.1-.4*Math.min(1,k)),ay*k*1.4+ty*(1.1-.4*Math.min(1,k))]}
SVG.botMove=botMove;

/* ---------- simulación completa (pruebas de equilibrio) ---------- */
SVG.simulate=function(o){o=Object.assign({partner:4,stage:'meadow',minutes:15,seed:1,meta:{}},o);const bak=SVG.S.meta;SVG.S.meta=o.meta||{};
 const g=SVG.newRun({partner:o.partner,stage:o.stage,seed:o.seed,bot:true});g.noSave=true;SVG.setView(640,360);
 const dt=1/30,max=o.minutes*60;let lvTrack=[];
 while(!g.over&&g.t<max){SVG.step(dt);if(Math.abs(g.t%60)<dt)lvTrack.push(g.P.lv)}
 SVG.S.meta=bak;
 return{t:Math.round(g.t),alive:!g.over,lv:g.P.lv,kills:g.kills,coins:g.coins,hp:Math.round(g.P.hp),mhp:g.P.mhp,moves:g.P.moves.map(m=>m.id+':'+m.lv).join(','),items:Object.keys(g.P.items).join(','),lvTrack,dmg:Math.round(g.stats.dmg),taken:Math.round(g.stats.taken),evo:g.P.evo,bonds:g.bonds.length,E:g.E.length,by:g.stats.by,boss:!!g.boss}};
})();
