/* Ecos Survivor — lógica de la máquina gacha (sin DOM). Probabilidades públicas, garantía suave y dura, repetidos que devuelven monedas.
   Solo se gasta moneda del juego: no hay dinero real. */
(function(){
const SG=window.SVGA={},SP=window.SV_SP;
SG.FREE=[1,4,7,25,133];                         /* iniciales de Kanto + Pikachu + Eevee: jugables desde el principio */
SG.TIERS=[{k:'common',n:'Común',c:'#c4ced6',star:1,base:.62,refund:25},{k:'rare',n:'Raro',c:'#5ac8ff',star:2,base:.27,refund:60},
 {k:'epic',n:'Épico',c:'#c77dff',star:3,base:.085,refund:150},{k:'legend',n:'Legendario',c:'#ffd34a',star:4,base:.025,refund:400}];
SG.COST=60;SG.COST10=500;
SG.SOFT_E=20;SG.HARD_E=40;SG.SOFT_L=60;SG.HARD_L=90;SG.SOFT_STEP_E=.04;SG.SOFT_STEP_L=.03;
const LEG=new Set([130,131,142,143,144,145,146,149,150,151]);
SG.tierOf=function(d){const s=SP[d];if(!s)return 0;if(LEG.has(d))return 3;const b=s[4];return b<340?0:b<470?1:2};
SG.pool=[[],[],[],[]];for(let d=1;d<=151;d++){if(!SP[d]||SG.FREE.includes(d)||SV.EVOLVED.has(d))continue;SG.pool[SG.tierOf(d)].push(d)}
SG.total=SG.pool.reduce((a,l)=>a+l.length,0)+SG.FREE.length;
/* probabilidades reales de la SIGUIENTE tirada según el contador de garantía */
SG.rates=function(g){g=g||{pe:0,pl:0};const T=SG.TIERS;
 let leg=g.pl+1>=SG.HARD_L?1:T[3].base+Math.max(0,g.pl-(SG.SOFT_L-1))*SG.SOFT_STEP_L;
 let ep=g.pe+1>=SG.HARD_E?1:T[2].base+T[3].base+Math.max(0,g.pe-(SG.SOFT_E-1))*SG.SOFT_STEP_E;
 leg=Math.min(1,leg);ep=Math.min(1,Math.max(ep,leg));const epic=ep-leg,rest=1-ep,rare=rest*T[1].base/(T[0].base+T[1].base);
 return[rest-rare,rare,epic,leg]};
function roll(g,rng,minTier){const r=SG.rates(g);let x=rng(),t=0;for(;t<3;t++){x-=r[t];if(x<0)break}t=Math.min(3,t);if(minTier&&t<minTier)t=minTier;return t}
SG.pull=function(S,rng,minTier){rng=rng||Math.random;const g=S.gacha||(S.gacha={pe:0,pl:0,total:0});
 const t=roll(g,rng,minTier||0),L=SG.pool[t],dex=L[Math.floor(rng()*L.length)];
 g.total++;if(t>=2)g.pe=0;else g.pe++;if(t===3)g.pl=0;else g.pl++;
 const isNew=!S.owned[dex];let refund=0;if(isNew)S.owned[dex]=1;else{refund=SG.TIERS[t].refund;S.coins+=refund}
 return{dex,tier:t,isNew,refund}};
/* compra: n=1 o 10. Devuelve la lista de resultados o null si no hay monedas. La 10ª tirada garantiza al menos un Raro. */
SG.buy=function(S,n,rng){const cost=n===10?SG.COST10:SG.COST;if(S.coins<cost)return null;S.coins-=cost;const out=[];
 for(let i=0;i<n;i++){const last=i===n-1&&n===10&&!out.some(r=>r.tier>=1);out.push(SG.pull(S,rng,last?1:0))}return out};
SG.owned=S=>Object.keys(S.owned).length;
})();
