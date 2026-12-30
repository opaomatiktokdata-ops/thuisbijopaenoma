/* Verloop vanaf de eerste video: een lijn per kanaal, per maand. Getallen uit verloop.js.
   account-ui.js roept VerloopUI.zet(kanalen) aan als er een kanaal aan of uit gaat. */
(function(){
"use strict";
const D=window.VERLOOP,host=document.querySelector("#acc-verloop");
if(!D||!host)return;
const nf=new Intl.NumberFormat("nl-NL"),n1=new Intl.NumberFormat("nl-NL",{maximumFractionDigits:1});
const KL={tiktok:"var(--k-tt,#35e0d0)",instagram:"var(--k-ig,#ff7ab8)",facebook:"var(--k-fb,#6ea8ff)",youtube:"var(--k-yt,#ff6b5e)"};
const NM={tiktok:"TikTok",instagram:"Instagram",facebook:"Facebook",youtube:"YouTube"};
const MK=["jan","feb","mrt","apr","mei","jun","jul","aug","sep","okt","nov","dec"];
const ML=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
const rond=n=>n>=1e6?n1.format(n/1e6)+" mln":n>=1e4?nf.format(Math.round(n/100)*100):nf.format(n);
const as=v=>v>=1e6?n1.format(v/1e6)+" mln":v>=1e3?nf.format(v/1e3)+"k":"0";
const dn=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+(s.slice(8,10)||1))/864e5;
let maat="weergaven",kies=null,kan=Object.keys(NM),W=0,H=0,P=[],mx=1;

host.innerHTML=`<div class="acc-kop"><h3>Verloop vanaf onze eerste video</h3><p class="uitl" aria-live="polite" id="uv"></p></div>
<div class="vl-k"><div class="keus" role="group" aria-label="Kies een cijfer"><button type="button" data-v="weergaven" aria-pressed="true">Weergaven</button><button type="button" data-v="likes" aria-pressed="false">Likes</button></div></div>
<div class="vl-g" id="vlg" tabindex="0" role="slider" aria-valuemin="0" aria-label="Verloop, schuif langs de tijd"><svg></svg></div>
<p class="noot">Per maand. Doorgetrokken lijn: cijfers van de platforms zelf. Stippellijn: schatting, daar tellen we elke video in de maand waarin hij geplaatst is. December 2026 loopt t/m 28 december.</p>`;

const g=host.querySelector("#vlg"),svg=g.querySelector("svg"),uit=host.querySelector("#uv");
const X0=dn(D.maanden[0]),X1=dn(D.eind)+1,M={l:46,r:16,t:16,b:28};
const X=d=>M.l+(W-M.l-M.r)*(d-X0)/(X1-X0);
const Y=v=>M.t+(H-M.t-M.b)*(1-v/mx);
const rij=k=>D.kanalen[k][maat];
const echt=(k,p)=>p.m>=D.kanalen[k].echt;

function punten(){
 const n=D.maanden.length;
 return D.maanden.map((m,i)=>{
  const eind=i+1<n?dn(D.maanden[i+1]):X1,naam=ML[+m.slice(5)-1];
  return {d:(dn(m)+eind)/2,m,naam:naam[0].toUpperCase()+naam.slice(1)+" "+m.slice(0,4)+(i===n-1?" (t/m 28)":"")};
 });
}

/* vloeiende lijn die nooit voorbij de echte punten schiet */
function vloei(p){
 const n=p.length,s=[],t=[];
 if(n<2)return [];
 for(let i=0;i<n-1;i++)s.push((p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]));
 for(let i=0;i<n;i++)t.push(i===0?s[0]:i===n-1?s[n-2]:s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]));
 return p.slice(1).map((q,i)=>{
  const a=p[i],h=(q[0]-a[0])/3;
  return "C"+[a[0]+h,a[1]+t[i]*h,q[0]-h,q[1]-t[i+1]*h,q[0],q[1]].map(x=>x.toFixed(1)).join(" ");
 });
}

function teken(){
 W=g.clientWidth;H=g.clientHeight;
 if(!W||!H)return;
 P=punten();
 svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
 const top=Math.max(4,...kan.flatMap(k=>rij(k).map(v=>v||0)));
 const e=Math.pow(10,Math.floor(Math.log10(top/4)));
 const stap=[1,2,2.5,5,10].map(x=>x*e).find(x=>x*4>=top);
 mx=stap*Math.ceil(top/stap);
 let h="";
 for(let v=0;v<=mx+1;v+=stap)h+=`<line x1="${M.l}" x2="${W-M.r}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--graf-raster)"/><text x="${M.l-8}" y="${Y(v)+4}" text-anchor="end">${as(v)}</text>`;
 D.maanden.forEach(m=>{
  const mo=+m.slice(5),x=X(dn(m));
  if(mo===1)h+=`<line x1="${x}" x2="${x}" y1="${M.t}" y2="${H-M.b}" style="stroke:var(--graf-raster-100)" stroke-dasharray="3 4"/><text class="j" x="${x}" y="${H-9}" text-anchor="middle">${m.slice(0,4)}</text>`;
  else if(W>700?mo%3===1:mo===7)h+=`<text x="${x}" y="${H-9}" text-anchor="middle">${MK[mo-1]}</text>`;
 });
 kan.forEach(k=>{
  const q=[];
  rij(k).forEach((v,i)=>{if(v!=null)q.push([X(P[i].d),Y(v),echt(k,P[i])])});
  if(!q.length)return;
  const c=vloei(q),begin=i=>`M${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)}`;
  let a=q.findIndex(p=>p[2]);
  if(a<0)a=q.length-1;
  if(a>0)h+=`<path d="${begin(0)+c.slice(0,a).join("")}" style="stroke:${KL[k]}" stroke-dasharray="2 6" opacity=".8"/>`;
  if(a<q.length-1)h+=`<path d="${begin(a)+c.slice(a).join("")}" style="stroke:${KL[k]}"/>`;
 });
 svg.innerHTML=h+'<g id="vlp"></g>';
 wijs(kies);
}

function wijs(i){
 const laag=svg.querySelector("#vlp");
 if(!laag)return;
 g.setAttribute("aria-valuemax",P.length-1);
 if(i==null){
  kies=null;laag.innerHTML="";uit.textContent="Schuif over de grafiek voor de aantallen";
  g.setAttribute("aria-valuenow",P.length-1);g.setAttribute("aria-valuetext",P[P.length-1].naam);
  return;
 }
 kies=i=Math.max(0,Math.min(P.length-1,i));
 const x=X(P[i].d),bw=78,links=x>W-bw-30;
 const it=kan.map(k=>({k,v:rij(k)[i],s:!echt(k,P[i])})).filter(o=>o.v!=null).sort((a,b)=>b.v-a.v);
 let vorig=-99;
 it.forEach(o=>{o.y=Y(o.v);o.dy=Math.max(o.y,vorig+21,M.t+9);vorig=o.dy});
 const over=vorig+10-(H-M.b);
 if(over>0&&it.length){it[it.length-1].dy-=over;for(let j=it.length-2;j>=0;j--)it[j].dy=Math.min(it[j].dy,it[j+1].dy-21)}
 let h=`<line x1="${x}" x2="${x}" y1="${M.t}" y2="${H-M.b}" style="stroke:var(--graf-kop)" stroke-width="1.5"/>`;
 it.forEach(o=>{
  const bx=links?x-12-bw:x+12;
  h+=`<circle cx="${x}" cy="${o.y}" r="4.5" style="fill:${KL[o.k]};stroke:var(--graf-rand)" stroke-width="2"/><rect x="${bx}" y="${o.dy-10}" width="${bw}" height="19" rx="9.5" style="fill:var(--graf-label);stroke:${KL[o.k]}" stroke-opacity=".65"/><text class="w" x="${bx+bw/2}" y="${o.dy+4}" text-anchor="middle" style="fill:${KL[o.k]}">${o.s?"±":""}${rond(o.v)}</text>`;
 });
 laag.innerHTML=h;
 const tekst=P[i].naam+", samen "+(it.some(o=>o.s)?"±":"")+rond(it.reduce((s,o)=>s+o.v,0))+" "+maat;
 uit.textContent=tekst;
 g.setAttribute("aria-valuenow",i);
 g.setAttribute("aria-valuetext",tekst+". "+it.map(o=>NM[o.k]+" "+rond(o.v)).join(", "));
}

function bij(e){
 const x=e.clientX-g.getBoundingClientRect().left;
 let b=0;
 P.forEach((p,i)=>{if(Math.abs(X(p.d)-x)<Math.abs(X(P[b].d)-x))b=i});
 wijs(b);
}
g.addEventListener("pointermove",bij);
g.addEventListener("pointerdown",bij);
g.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")wijs(null)});
g.addEventListener("keydown",e=>{
 const s=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;
 if(!s)return;
 e.preventDefault();
 wijs(kies==null?P.length-1:kies+s);
});
host.querySelectorAll(".keus button").forEach(b=>b.addEventListener("click",()=>{
 maat=b.dataset.v;
 b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));
 teken();
}));
new ResizeObserver(teken).observe(g);
window.VerloopUI={zet(k){kan=k;teken()}};
})();
