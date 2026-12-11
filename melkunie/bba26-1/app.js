(function(){
"use strict";
/* Een pagina, een of meer video's: BD.videos[i] heeft zijn eigen delen, kijkersbehoud, cijfers, kijkersprofiel en reacties.
   Is er meer dan een video, dan wisselt het tabblad boven de speler alles tegelijk. */
const BDA=window.BD,V=BDA.videos;
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const nf=new Intl.NumberFormat("nl-NL"),nf1=new Intl.NumberFormat("nl-NL",{maximumFractionDigits:1});
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const mmss=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
const MND="januari februari maart april mei juni juli augustus september oktober november december".split(" ");
const datum=iso=>{const p=iso.split("-");return +p[2]+" "+MND[p[1]-1]+" "+p[0]};
const Q=new URLSearchParams(location.search),STIL=Q.has("stil");
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
{const q=Q.get("vh");if(q)document.documentElement.style.setProperty("--vh",q+"px")}
const v=$("#v"),sp=$("#sp");
let D=V[0],dur=D.duur,vi=0;

/* Kleuren komen uit /thema/thema.css (licht en donker). De waarde achter de komma is de donkere kleur,
   voor als het thema niet is ingeladen. Wisselen van thema kleurt alles vanzelf mee. */
const kv=(n,f)=>`var(--${n},${f})`;
/* segmentkleuren: een set voor de strook, de banden in de grafiek en de scrubber */
const SEGK=["#e8a838","#35c28d","#3987e5","#56c5ea","#9085e9","#d95926"].map((f,i)=>kv("seg-"+(i+1),f));
V.forEach(x=>x.segments.forEach((s,i)=>{s.c=SEGK[i%SEGK.length];s.d=s.end-s.start}));
const segVan=t=>{const i=D.segments.findIndex(s=>t>=s.start&&t<s.end);return i<0?D.segments.length-1:i};
const KN={facebook:{id:"facebook",naam:"Facebook",kleur:kv("k-fb","#6ea8ff")},instagram:{id:"instagram",naam:"Instagram",kleur:kv("k-ig","#ff7ab8")},tiktok:{id:"tiktok",naam:"TikTok",kleur:kv("k-tt","#35e0d0")},youtube:{id:"youtube",naam:"YouTube",kleur:kv("k-yt","#ff6b5e")}};
/* data.js geeft per kanaal een vaste (donkere) kleur mee: die van het thema gaat voor */
const kk=k=>(KN[k.id]||k).kleur;
const GK={scheiding:kv("graf-scheiding","rgba(10,10,12,.9)"),nr:kv("graf-nr","#0a0a0c"),raster:kv("graf-raster","rgba(160,185,230,.12)"),raster100:kv("graf-raster-100","rgba(160,185,230,.3)"),as:kv("graf-as","#7f899d"),kop:kv("graf-kop","#fff"),rand:kv("graf-rand","#0a0a0c"),label:kv("graf-label","rgba(10,10,12,.88)")};
const KORT={facebook:"FB",instagram:"IG",tiktok:"TikTok",youtube:"YT"};
const glad=pts=>{if(pts.length<3)return "M"+pts.map(p=>p.join(",")).join("L");let d="M"+pts[0][0].toFixed(1)+","+pts[0][1].toFixed(1);for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];d+="C"+c1.map(x=>x.toFixed(1))+" "+c2.map(x=>x.toFixed(1))+" "+p2[0].toFixed(1)+","+p2[1].toFixed(1)}return d};
function at(arr,t){if(t<=arr[0][0])return arr[0][1];for(let i=1;i<arr.length;i++){if(t<=arr[i][0]){const a=arr[i-1],b=arr[i],f=(t-a[0])/(b[0]-a[0]||1);return a[1]+(b[1]-a[1])*f}}return arr[arr.length-1][1]}

/* ---------- opbouw: de delen, de enige plek met de namen ---------- */
let deelEl=[],scrSeg=[],strookEl=[],aan={},strookNu=-1;
const graf=$("#graf"),svg=$("#svg");let W=0,H=0;const M={l:42,r:14,t:34,b:28};let YMAX=108;
const X=t=>M.l+(W-M.l-M.r)*t/dur,Y=p=>M.t+(H-M.t-M.b)*(1-p/YMAX);
const heeftRet=()=>D.kanalen&&D.kanalen.length>0;

function bouwOpbouw(){
 const dl=$("#delen");if(D.segments.length!==6)dl.style.gridTemplateColumns=`repeat(${D.segments.length},minmax(0,1fr))`;
 dl.innerHTML=D.segments.map((s,i)=>`<button class="deel" type="button" data-i="${i}" style="--c:${s.c}" title="${esc(s.summary)}"><span class="kopr"><span class="nr">${s.n}</span><time>${mmss(s.start)} tot ${mmss(s.end)}</time></span><b>${esc(s.title)}</b><p>${esc(s.kort||s.summary)}</p><i class="vg"></i></button>`).join("");
 deelEl=$$(".deel",dl);
 deelEl.forEach(b=>b.onclick=()=>{seek(D.segments[+b.dataset.i].start);speel();b.blur()});
 const r=heeftRet();
 YMAX=108;(D.kanalen||[]).forEach(k=>k.ret.forEach(p=>{if(p[1]>YMAX)YMAX=Math.ceil(p[1]/25)*25}));
 $(".gk").style.display=r?"":"none";graf.style.display=r?"":"none";$("#noot-graf").style.display=r?"":"none";
 const st=$("#strook")||{style:{},innerHTML:"",none:1};if(!st.none){st.style.display=r?"none":"";$("#noot-strook").style.display=r?"none":""}
 $(".eerste").classList.toggle("zondergraf",!r);
 aan={};(D.kanalen||[]).forEach(k=>aan[k.id]=true);
 $("#live").innerHTML=(D.kanalen||[]).map(k=>`<button class="chip" type="button" data-k="${k.id}" style="--c:${kk(k)}" aria-pressed="true"><i></i>${k.naam}<b id="p-${k.id}">100%</b></button>`).join("");
 $$(".chip").forEach(b=>b.onclick=()=>{if(D.kanalen.length<2)return;const k=b.dataset.k;aan[k]=!aan[k];b.classList.toggle("uit",!aan[k]);b.setAttribute("aria-pressed",aan[k]);tekenGraf();b.blur()});
 if(!r&&!st.none){st.innerHTML=D.shots.map((s,i)=>`<button type="button" class="fs" data-i="${i}" aria-label="Naar ${mmss(s.start)}"><img src="${esc(s.thumb)}" alt="" loading="lazy"><time>${mmss(s.start)}</time></button>`).join("");
  strookEl=$$(".fs",st);strookEl.forEach(b=>b.onclick=()=>{seek(D.shots[+b.dataset.i].start);speel();b.blur()});strookNu=-1}
 else{strookEl=[];st.innerHTML=""}
 $("#scrs").innerHTML=D.segments.map(s=>`<span style="--c:${s.c};left:${(s.start/dur*100).toFixed(3)}%;width:${(s.d/dur*100).toFixed(3)}%"><i></i></span>`).join("");
 scrSeg=$$("#scrs span");
 $("#td").textContent=mmss(dur);scr.setAttribute("aria-valuemax",Math.round(dur));
 $$("[data-stand=ret]").forEach(e=>{const d=(D.stand&&D.stand.ret)||(BDA.stand&&BDA.stand.ret);if(d)e.textContent=datum(d)});
}

/* ---------- retentiegrafiek ---------- */
function tekenGraf(){
 if(!heeftRet())return;
 W=graf.clientWidth;H=graf.clientHeight;if(!W||!H)return;
 svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
 let h="";
 D.segments.forEach((s,i)=>{const x=X(s.start),w=X(s.end)-x;
  h+=`<rect class="band" data-i="${i}" x="${x.toFixed(1)}" y="${M.t}" width="${w.toFixed(1)}" height="${H-M.t-M.b}" style="fill:${s.c}" opacity=".09"/>`;
  if(i)h+=`<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${M.t}" y2="${H-M.b}" style="stroke:${GK.scheiding}" stroke-width="2"/>`;
  h+=`<rect x="${(x+1).toFixed(1)}" y="${M.t-4}" width="${Math.max(0,w-2).toFixed(1)}" height="3" rx="1.5" style="fill:${s.c}"/>`;
  h+=`<circle cx="${(x+w/2).toFixed(1)}" cy="${M.t-17}" r="9" style="fill:${s.c}"/><text x="${(x+w/2).toFixed(1)}" y="${M.t-13.2}" font-size="11" font-weight="700" style="fill:${GK.nr}" text-anchor="middle">${s.n}</text>`});
 [0,25,50,75,100,125,150].filter(p=>p<=YMAX).forEach(p=>{h+=`<line x1="${M.l}" x2="${W-M.r}" y1="${Y(p)}" y2="${Y(p)}" style="stroke:${p===100?GK.raster100:GK.raster}"${p===100?' stroke-dasharray="3 4"':""}/><text x="${M.l-8}" y="${Y(p)+4}" font-size="11" style="fill:${GK.as}" text-anchor="end">${p}%</text>`});
 [0,30,60,90,120,150].filter(t=>t<=dur).forEach(t=>{h+=`<text x="${X(t)}" y="${H-9}" font-size="11" style="fill:${GK.as}" text-anchor="${t?"middle":"start"}">${mmss(t)}</text>`});
 D.kanalen.forEach(k=>{if(!aan[k.id])return;const pts=glad(k.ret.map(([t,p])=>[X(t),Y(p)]));h+=`<path d="${pts}" fill="none" style="stroke:${kk(k)}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`});
 h+=`<g id="ph"><line id="phl" y1="${M.t}" y2="${H-M.b}" style="stroke:${GK.kop}" stroke-width="1.5"/><g id="phd"></g></g>`;
 svg.innerHTML=h;segNu=-1;ph(true)}

/* ---------- alles wat met de video meeloopt ---------- */
let lastT=-1,segNu=-1;
const tn=$("#tn"),kl=$("#kl"),scr=$("#scr"),scrk=$("#scrk");
function ph(force){
 const t=Math.min(dur,v.currentTime||0);if(!force&&Math.abs(t-lastT)<.02)return;lastT=t;
 const tt=mmss(t);if(tn.textContent!==tt){tn.textContent=tt;kl.textContent=tt;scr.setAttribute("aria-valuenow",Math.round(t))}
 /* scrubber */
 scrk.style.setProperty("--x",(t/dur*100).toFixed(2)+"%");
 scrSeg.forEach((e,i)=>{const s=D.segments[i];if(s)e.style.setProperty("--f",(Math.max(0,Math.min(1,(t-s.start)/s.d))*100).toFixed(1)+"%")});
 /* actief deel */
 const si=segVan(t);
 if(deelEl[si])deelEl[si].style.setProperty("--f",(100*(t-D.segments[si].start)/D.segments[si].d).toFixed(1)+"%");
 if(si!==segNu){segNu=si;deelEl.forEach((e,i)=>e.classList.toggle("nu",i===si));$$(".band",svg).forEach((e,i)=>e.setAttribute("opacity",i===si?.2:.09))}
 /* filmstrook als er geen kijkersbehoud is */
 if(strookEl.length){const k=D.shots.findIndex(x=>t>=x.start&&t<x.end),ki=k<0?D.shots.length-1:k;
  if(ki!==strookNu){strookNu=ki;strookEl.forEach((e,i)=>e.classList.toggle("nu",i===ki));const e=strookEl[ki],c=e.parentNode;if(!sp.classList.contains("sleep")&&(!c.matches(":hover")))c.scrollTo({left:e.offsetLeft-c.clientWidth/2+e.clientWidth/2,behavior:reduce?"auto":"smooth"})}}
 /* afspeellijn */
 if(!heeftRet())return;
 D.kanalen.forEach(k=>{const e=$("#p-"+k.id);if(e)e.textContent=Math.round(at(k.ret,t))+"%"});
 const l=$("#phl");if(!l||!W)return;const x=X(t);l.setAttribute("x1",x);l.setAttribute("x2",x);
 const items=D.kanalen.filter(k=>aan[k.id]).map(k=>({k,p:at(k.ret,t)})).sort((a,b)=>Y(a.p)-Y(b.p));
 let prev=-99;const left=x>W-64;let g="";const bw=36;
 items.forEach(it=>{const y=Y(it.p);it.dy=Math.max(y,prev+19);prev=it.dy});
 const over=prev+9-(H-M.b);if(over>0)items.forEach(it=>it.dy-=over);
 items.forEach(it=>{const y=Y(it.p),bx=left?x-10-bw:x+10;
  g+=`<circle cx="${x}" cy="${y}" r="4.5" style="fill:${kk(it.k)};stroke:${GK.rand}" stroke-width="2"/>`;
  g+=`<rect x="${bx}" y="${it.dy-9}" width="${bw}" height="18" rx="9" style="fill:${GK.label};stroke:${kk(it.k)}" stroke-opacity=".65"/><text x="${bx+bw/2}" y="${it.dy+4}" font-size="11" font-weight="700" style="fill:${kk(it.k)}" text-anchor="middle">${Math.round(it.p)}%</text>`});
 const pd=$("#phd");if(pd)pd.innerHTML=g}
function seek(t){v.currentTime=Math.max(0,Math.min(dur-.05,t));ph(true)}
function speel(){const p=v.play();if(p&&p.catch)p.catch(()=>{})}
function wissel(){v.paused?speel():v.pause()}
function grafT(e){const r=graf.getBoundingClientRect();return Math.max(0,Math.min(dur,(e.clientX-r.left-M.l)/(W-M.l-M.r)*dur))}
let gdrag=false;
graf.addEventListener("pointerdown",e=>{gdrag=true;graf.setPointerCapture(e.pointerId);seek(grafT(e))});
graf.addEventListener("pointermove",e=>{if(gdrag)seek(grafT(e))});
["pointerup","pointercancel"].forEach(n=>graf.addEventListener(n,()=>gdrag=false));
new ResizeObserver(()=>tekenGraf()).observe(graf);
/* thema gewisseld: grafiek opnieuw tekenen in de kleuren van het nieuwe thema */
document.addEventListener("oo-thema",()=>tekenGraf());

/* ---------- eigen speler ---------- */
const scrt=$("#scrt"),scrtImg=$("img",scrt),scrtTx=$("span",scrt);
const zetPauze=()=>sp.classList.toggle("pauze",v.paused);
["play","pause","ended"].forEach(n=>v.addEventListener(n,zetPauze));
v.addEventListener("click",wissel);
$("#bgroot").onclick=e=>{wissel();e.currentTarget.blur()};
$("#bpp").onclick=e=>{wissel();e.currentTarget.blur()};
function scrT(e){const r=scr.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))}
function scrTip(e){const f=scrT(e),t=f*dur,r=scr.getBoundingClientRect();const sh=D.shots.find(x=>t>=x.start&&t<x.end)||D.shots[D.shots.length-1];
 const src=sh.thumb;if(scrtImg.getAttribute("src")!==src)scrtImg.setAttribute("src",src);scrtTx.textContent=mmss(t);
 scrt.style.setProperty("--tx",Math.max(30,Math.min(r.width-30,f*r.width))+"px")}
let sdrag=false;
scr.addEventListener("pointerdown",e=>{sdrag=true;sp.classList.add("sleep");scr.setPointerCapture(e.pointerId);seek(scrT(e)*dur);scrTip(e)});
scr.addEventListener("pointermove",e=>{scrTip(e);if(sdrag)seek(scrT(e)*dur)});
["pointerup","pointercancel"].forEach(n=>scr.addEventListener(n,()=>{sdrag=false;sp.classList.remove("sleep")}));
/* geluid */
const vr=$("#vr");let volVoor=1;
function zetVol(){const x=v.muted?0:v.volume;sp.classList.toggle("stil",x===0);vr.value=x;vr.style.setProperty("--v",(x*100)+"%")}
$("#bm").onclick=e=>{if(v.muted||v.volume===0){v.muted=false;if(v.volume===0)v.volume=volVoor||1}else{volVoor=v.volume;v.muted=true}e.currentTarget.blur()};
vr.addEventListener("input",()=>{v.muted=false;v.volume=+vr.value});
vr.addEventListener("change",()=>vr.blur());
v.addEventListener("volumechange",zetVol);zetVol();
/* volledig scherm */
function vol(){const fs=document.fullscreenElement||document.webkitFullscreenElement;
 if(fs){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
 else{const f=sp.requestFullscreen||sp.webkitRequestFullscreen;if(f)try{const p=f.call(sp);if(p&&p.catch)p.catch(()=>{})}catch(e){}}}
$("#bf").onclick=e=>{vol();e.currentTarget.blur()};
v.addEventListener("dblclick",vol);
/* bediening verdwijnt als de muis stil ligt tijdens afspelen */
let rustT=0;
function wakker(){sp.classList.remove("rust");clearTimeout(rustT);rustT=setTimeout(()=>sp.classList.add("rust"),2600)}
sp.addEventListener("pointermove",wakker);sp.addEventListener("pointerdown",wakker);
/* toetsen */
document.addEventListener("keydown",e=>{const tag=e.target.tagName;if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(document.documentElement.classList.contains("lade-op"))return;
 if(tag==="INPUT"||tag==="TEXTAREA")return;
 if(e.key===" "||e.code==="Space"){if(tag==="BUTTON")return;e.preventDefault();wissel();wakker()}
 else if(e.key==="ArrowRight"){e.preventDefault();seek((v.currentTime||0)+5)}
 else if(e.key==="ArrowLeft"){e.preventDefault();seek((v.currentTime||0)-5)}
 else if(e.key==="m"||e.key==="M"){$("#bm").click()}
 else if(e.key==="f"||e.key==="F"){vol()}});
(function loop(){ph();requestAnimationFrame(loop)})();

/* ---------- cijfers ---------- */
function tel(el,doel,ms=1100){if(reduce||STIL){el.textContent=nf.format(doel);return}const t0=performance.now();(function f(n){const p=Math.min(1,(n-t0)/ms),e=1-Math.pow(1-p,4);el.textContent=nf.format(Math.round(doel*e));if(p<1)requestAnimationFrame(f)})(t0)}
const KC=["#3987e5","#9085e9","#ff7ab8","#35c28d","#e8a838","#d95926","#6ea8ff","#9085e9"].map((f,i)=>kv("kc-"+(i+1),f));
const rgba=(c,o)=>`color-mix(in srgb,${c} ${Math.round(o*100)}%,transparent)`;
function spark(a,c,n){const mx=Math.max(...a),mn=Math.min(...a),w=200,h=28;const pts=a.map((y,i)=>[i/(a.length-1)*w,h-2-(y-mn)/(mx-mn||1)*(h-6)]);const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sg${n}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:${c}" stop-opacity=".35"/><stop offset="1" style="stop-color:${c}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#sg${n})"/><path d="${d}" fill="none" style="stroke:${c}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`}
function bouwKpis(){
 $("#kpis").innerHTML=D.kpis.filter(k=>!/bereik|tot het eind|% bekeken|volledig bekeken/i.test(k.k+" "+(k.sub||""))).map((k,i)=>{const c=KC[i%KC.length];
  const enkel=k.pct&&k.pct.length===1&&!KN[k.pct[0][0]]?k.pct[0]:null;
  const kaal=!k.delen&&!k.pct&&!(k.spark&&D.spark&&D.spark[k.spark]);
  const komma=kaal&&k.sub?k.sub.indexOf(", "):-1;
  const subt=enkel?enkel[0]:k.delen?"":komma>0?k.sub.slice(0,komma):k.sub;
  const kop=enkel?`<b>${enkel[1]}%</b>`:k.pct?"":`<b${k.tekst?"":` data-v="${k.v}"`}>${k.tekst?esc(k.tekst):"0"}</b>`;
  const sub=subt?(k.lade?`<button class="ksub klik" type="button" data-l="${k.lade}">${esc(subt)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg></button>`:`<small class="ksub">${esc(subt)}</small>`):"";
  let onder="";
  if(k.delen){const tot=k.delen.reduce((s,[,n])=>s+n,0)||1;
   onder=`<div class="kleg">${k.delen.map(([id,n])=>`<div style="--c:${KN[id].kleur}" title="${KN[id].naam} ${nf.format(n)}"><b>${Math.round(n/tot*100)}%</b><em>${esc(KORT[id]||KN[id].naam)}</em></div>`).join("")}</div><div class="kdelen">${k.delen.map(([id,n])=>`<i style="flex:${n} 1 0;background:${KN[id].kleur}" title="${KN[id].naam} ${nf.format(n)}"></i>`).join("")}</div>`}
  else if(enkel){const w=Math.max(0,Math.min(100,enkel[1]));onder=`<div class="kdelen"><i style="flex:${w} 1 0;background:${c}"></i>${w<100?`<i class="rest" style="flex:${100-w} 1 0"></i>`:""}</div>`}
  else if(k.pct)onder=`<div class="kpct">${k.pct.map(([id,p])=>{const pl=KN[id];return `<div style="--c:${pl?pl.kleur:KN.instagram.kleur};--w:${Math.min(100,p)}%" title="${esc(pl?pl.naam:id)}"><b>${p}%</b><i></i><em>${esc(pl?KORT[id]:id)}</em></div>`}).join("")}</div>`;
  else if(k.spark&&D.spark&&D.spark[k.spark])onder=spark(D.spark[k.spark],c,i);
  else if(komma>0){const dl=(D.kpis.find(x=>x.delen)||{}).delen||[];onder=`<div class="kvoet">${/kanalen/i.test(k.sub.slice(komma))?`<span class="kst">${dl.map(([id])=>`<i style="background:${KN[id].kleur}"></i>`).join("")}</span>`:""}<em>${esc(k.sub.slice(komma+2))}</em></div>`}
  return `<div class="kpi${k.groot?" groot":""}${k.breed?" breed":""}" style="--gl:${rgba(c,.26)}"><span>${esc(k.k)}</span>${kop}${sub}${onder}</div>`}).join("");
 $$(".kpi .klik").forEach(b=>b.onclick=()=>ladeOpen(b.dataset.l,b));
 const p=$("#cijfers");if(p.classList.contains("in"))toon(p)}

const f=x=>x==null?'<span class="geen">–</span>':(typeof x==="number"?nf.format(x):esc(x));
const KOL=[["views","Weergaven"],["inter","Netto interacties"],["likes","Likes"],["reacties","Reacties"],["gedeeld","Gedeeld"],["saves","Opgeslagen"],["avg","Gem. kijktijd"],["volgers","Nieuwe volgers"],["klikken","Linkklikken"],["sticker","Stickertikken"]];
const MND2="januari februari maart april mei juni juli augustus september oktober november december".split(" ");
function cel(r,k){const x=r[k];if(x==null)return '<span class="geen">–</span>';
 if(k==="avg")return typeof x==="number"?Math.round(x)+" sec":esc(x);
 return typeof x==="number"?nf.format(x):esc(x)}
function bouwTabel(){
 const rij=V.flatMap(x=>x.tabel.map(r=>({...r,vid:x.id}))).concat((BDA.stories||[]).map(r=>({...r,story:1})));
 const kol=KOL.filter(([k])=>rij.some(r=>r[k]!=null));
 const kan=rij.some(r=>r.pl);
 const stand=r=>{if(!r.stand)return"";const p=r.stand.split("-");return `<small class="tsub">stand ${+p[2]} ${MND2[p[1]-1]}</small>`};
 $("#tab").innerHTML=`<thead><tr><th>${kan?"Kanaal":"Onderdeel"}</th>${kol.map(([,n])=>`<th>${n}</th>`).join("")}</tr></thead><tbody>`+rij.map(r=>`<tr class="${r.vid&&r.vid===D.id&&V.length>1?"nu":""}" style="--c:${(KN[r.pl]||KN.instagram).kleur}"><td><i></i>${esc(r.naam)}${r.datum&&r.story?`<small>${esc(r.datum)}</small>`:""}${stand(r)}</td>${kol.map(([k])=>`<td>${cel(r,k)}</td>`).join("")}</tr>`).join("")+"</tbody>";
 const tot=rij.reduce((a,r)=>a+(typeof r.views==="number"?r.views:0),0);
 const _n=$("#noot");if(_n)_n.textContent=(BDA.noot||"")+(BDA.stand&&BDA.stand.auto?`, stand ${datum(BDA.stand.auto)}.`:".")}

/* ---------- wie keek er ---------- */
const GEN=["#9085e9","#3987e5","#e8a838"].map((f,i)=>kv("gen-"+(i+1),f));
const OUD=/^(55|65)/;
function vulDoel(){
 const g=$("#dgrid");if(!g||!D.doel)return;
 const d=D.doel,c=KN.instagram.kleur,vr=d.gender[0],VC=[GEN[0],GEN[2]];
 const lmax=Math.max(...d.leeftijd.map(x=>x[1]));
 g.className="dgrid balken "+(d.volgers?"drie":"twee");
 const split=d.gender.map((s,i)=>`<i style="flex:${s[1]} 1 0;background:${GEN[i%GEN.length]}"></i>`).join("");
 const gl=d.gender.map((s,i)=>`<span><i style="background:${GEN[i%GEN.length]}"></i>${esc(s[0])} ${nf1.format(s[1])}%</span>`).join("");
 const lf=d.leeftijd.map(x=>`<li class="${OUD.test(x[0])?"oud":""}"><span class="n">${esc(x[0])}</span><i style="--w:${(x[1]/lmax*100).toFixed(1)}%"></i><b>${nf1.format(x[1])}%</b></li>`).join("");
 let h=`<div class="kol" style="--c:${c}"><div class="kh"><b><i></i>Geslacht</b></div><div class="gkop"><b>${Math.round(vr[1])}%</b> vrouw</div><div class="gsplit">${split}</div><div class="gleg">${gl}</div></div><div class="kol" style="--c:${c}"><div class="kh"><b><i></i>Leeftijd</b></div><ul class="lft">${lf}</ul></div>`;
 if(d.volgers){const vsp=d.volgers.map((s,i)=>`<i style="flex:${s[1]} 1 0;background:${VC[i%2]}"></i>`).join("");
  const vgl=d.volgers.map((s,i)=>`<span><i style="background:${VC[i%2]}"></i>${esc(s[0])} ${nf1.format(s[1])}%</span>`).join("");
  h+=`<div class="kol" style="--c:${c}"><div class="kh"><b><i></i>Volgers en niet-volgers</b></div><div class="gkop"><b>${Math.round(d.volgers[0][1])}%</b> niet-volgers</div><div class="gsplit">${vsp}</div><div class="gleg">${vgl}</div></div>`}
 g.innerHTML=h;
 $("#dnoot").textContent=BDA.doelnoot||""}

/* ---------- wat kijkers zeggen ---------- */
let TH=D.themas;
const PNAAM={facebook:"Facebook",instagram:"Instagram",tiktok:"TikTok",youtube:"YouTube"};
const UG=["rgba(53,194,141,.26)","rgba(232,168,56,.24)"];
const lade=document.createElement("div");lade.id="lade";lade.setAttribute("aria-hidden","true");
lade.innerHTML=`<div class="scrim" data-x></div><aside class="blad" role="dialog" aria-modal="true" aria-labelledby="lt"><header><div><h2 id="lt"></h2><p class="sub">Letterlijk overgenomen en gesorteerd op likes. Namen zijn weggelaten.</p></div><button class="x" type="button" data-x aria-label="Sluiten"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="tabs" id="lf"></div><div class="lijst" id="ll"></div></aside>`;
document.body.appendChild(lade);
let ladeId=null,ladeF="alle",ladeVan=null;
function ladeVul(){const L=D.lijsten[ladeId],rij=ladeF==="alle"?L:L.filter(x=>x.p===ladeF);
 const pls=D.kanalen_reacties||[];
 if(pls.length<2)$("#lf").style.display="none";else{$("#lf").style.display="";$("#lf").innerHTML=[["alle","Alle",L.length]].concat(pls.map(id=>[id,KN[id].naam,L.filter(x=>x.p===id).length])).map(([id,n,c])=>`<button type="button" data-f="${id}" class="${id===ladeF?"aan":""}"${id!=="alle"?` style="--c:${KN[id].kleur}"`:""}>${id!=="alle"?"<i></i>":""}${n}<span>${c}</span></button>`).join("")}
 $$("#lf button").forEach(b=>b.onclick=()=>{ladeF=b.dataset.f;ladeVul();$("#ll").scrollTop=0});
 $("#ll").innerHTML=rij.map(c=>`<div class="rc"><p>${esc(c.t)}</p><footer><b style="--c:${KN[c.p].kleur}"><i></i>${PNAAM[c.p]}</b><span>${c.l} ${c.l===1?"like":"likes"}</span></footer></div>`).join("")}
function ladeOpen(id,van){ladeId=id;ladeF="alle";ladeVan=van;$("#lt").textContent=(TH&&TH.uitgelicht?TH.uitgelicht:D.uitgelicht).find(u=>u.id===id).titel;ladeVul();$("#ll").scrollTop=0;lade.classList.add("op");lade.setAttribute("aria-hidden","false");document.documentElement.classList.add("lade-op");$(".x",lade).focus({preventScroll:true})}
function ladeDicht(){if(!ladeId)return;ladeId=null;lade.classList.remove("op");lade.setAttribute("aria-hidden","true");document.documentElement.classList.remove("lade-op");if(ladeVan&&document.contains(ladeVan))ladeVan.focus({preventScroll:true})}
$$("[data-x]",lade).forEach(e=>e.onclick=ladeDicht);
document.addEventListener("keydown",e=>{if(ladeId&&e.key==="Escape"){e.preventDefault();ladeDicht()}});
function bouwReacties(){
 TH=D.themas;
 const sec=$("#reacties");
 if(!D.comments||!D.comments.length){sec.style.display="none";const l=$$("#nav a").find(a=>a.getAttribute("href")==="#reacties");if(l)l.style.display="none";return}
 sec.style.display="";
 const pls=D.kanalen_reacties||[...new Set(D.comments.map(c=>c.platform))];
 const namen=pls.map(id=>KN[id].naam);const lijst=namen.length>1?namen.slice(0,-1).join(", ")+" en "+namen[namen.length-1]:namen[0];
 const tot=TH?TH.totaal:(D.lijsten&&D.lijsten.alle?D.lijsten.alle.length:D.comments.length);
 $("#rsub").textContent=TH?`${nf.format(tot)} reacties van kijkers op ${lijst}, elke reactie ingedeeld op hoofdthema.`:`Reacties van kijkers op ${lijst}, letterlijk overgenomen.`;
 const UI=TH?TH.uitgelicht:(D.uitgelicht||[]);
 $("#uit").innerHTML=UI.map((u,i)=>`<button class="ut" type="button" data-l="${u.id}" style="--gl:${UG[i%2]}" aria-haspopup="dialog"><span class="kopu"><b>Meer reacties</b><em>${esc(u.p||"")}</em></span><p>${esc(u.t)}</p><span class="meer">Bekijk meer reacties<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg></span></button>`).join("");
 $$("#uit .ut").forEach(b=>b.onclick=()=>ladeOpen(b.dataset.l,b));
 const th=$("#themas"),hh=$("#h-themas");
 if(TH){const thMx=Math.max(...TH.rijen.map(r=>r[1]));hh.style.display="";th.style.display="";
  th.innerHTML=TH.rijen.map(r=>`<div class="th${r[0].startsWith("Alleen emoji")?" rest":""}"${r[0].startsWith("Alleen emoji")?' style="--c:${kv("th-rest","#55607a")}"':""}><span class="n">${esc(r[0])}</span><i style="--w:${(r[1]/thMx*100).toFixed(1)}%"></i><b>${r[1]}</b><span class="p">${nf1.format(r[2])}%</span></div>`).join("")}
 else{hh.style.display="none";th.style.display="none"}
 $("#rc").innerHTML=D.comments.map(c=>`<div class="rc"><p>${esc(c.text)}</p><footer><b style="--c:${KN[c.platform].kleur}"><i></i>${PNAAM[c.platform]}</b>${c.likes?`<span>${c.likes} likes</span>`:""}</footer></div>`).join("")}

/* ---------- onthullen + navigatie ---------- */
const toon=e=>{e.classList.add("in");$$(".kpi b[data-v]",e).forEach(b=>{tel(b,+b.dataset.v);b.removeAttribute("data-v")})};
if(STIL||!("IntersectionObserver" in window))$$(".rv").forEach(toon);
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;toon(e.target);io.unobserve(e.target)}),{threshold:.06});$$(".rv").forEach(e=>io.observe(e))}
const navA=$$("#nav a");let navSlot=0;
const navZet=i=>navA.forEach((a,j)=>a.classList.toggle("aan",j===i));
navA.forEach((a,i)=>a.addEventListener("click",()=>{navSlot=performance.now()+900;navZet(i)}));
if("IntersectionObserver" in window){const spy=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting||performance.now()<navSlot)return;const i=navA.findIndex(a=>a.getAttribute("href")==="#"+e.target.id);if(i>=0)navZet(i)}),{rootMargin:"-25% 0px -65% 0px"});$$(".sec[id]").forEach(s=>spy.observe(s))}
navZet(0);

/* ---------- kies een video ---------- */
function kies(i,eerste){
 vi=i;D=V[i];dur=D.duur;lastT=-1;segNu=-1;
 if(!eerste){v.pause();v.setAttribute("src",D.src);v.setAttribute("poster",D.poster);v.load();sp.classList.add("pauze");ladeDicht()}
 bouwOpbouw();bouwKpis();bouwTabel();vulDoel();bouwReacties();
 $$("[data-nuvid]").forEach(e=>e.textContent=D.naam);
 $$("#wissel button").forEach((b,j)=>{b.setAttribute("aria-selected",j===i);b.classList.toggle("aan",j===i)});
 tn.textContent="0:00";kl.textContent="0:00";
 tekenGraf();ph(true)}
if(V.length>1){
 $("#wissel").innerHTML=V.map((x,j)=>`<button type="button" role="tab" data-i="${j}"><b>${esc(x.label)}</b><small>${esc(x.kort||"")}</small></button>`).join("");
 $$("#wissel button").forEach(b=>b.onclick=()=>{const j=+b.dataset.i;if(j!==vi){kies(j);history.replaceState(null,"",j?"?v="+V[j].id:location.pathname)}b.blur()});
 document.body.classList.add("meer-video")}
{const q=Q.get("v"),j=q?V.findIndex(x=>x.id===q):-1;if(j>0){v.setAttribute("src",V[j].src);v.setAttribute("poster",V[j].poster)}kies(j>0?j:0,true)}
{const t=parseFloat(Q.get("t"));if(t>0){const zet=()=>seek(t);v.readyState>=1?zet():v.addEventListener("loadedmetadata",zet,{once:true})}}
window.__ok=true;
})();
