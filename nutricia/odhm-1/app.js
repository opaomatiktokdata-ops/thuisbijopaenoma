(function(){
"use strict";
const D=window.BD,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const nf=new Intl.NumberFormat("nl-NL"),nf1=new Intl.NumberFormat("nl-NL",{maximumFractionDigits:1});
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const mmss=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
const Q=new URLSearchParams(location.search),STIL=Q.has("stil");
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
{const q=Q.get("vh");if(q)document.documentElement.style.setProperty("--vh",q+"px")}
const v=$("#v"),sp=$("#sp"),dur=D.duur;

/* segmentkleuren: een set voor de strook, de banden in de grafiek en de scrubber */
/* Kleuren komen uit /thema/thema.css (licht en donker). De waarde achter de komma is de donkere kleur,
   voor als het thema niet is ingeladen. Wisselen van thema kleurt alles vanzelf mee. */
const kv=(n,f)=>`var(--${n},${f})`;
const SEGK=["#e8a838","#35c28d","#3987e5","#56c5ea","#9085e9","#d95926"].map((f,i)=>kv("seg-"+(i+1),f));
D.segments.forEach((s,i)=>{s.c=SEGK[i%SEGK.length];s.d=s.end-s.start});
const segVan=t=>{const i=D.segments.findIndex(s=>t>=s.start&&t<s.end);return i<0?D.segments.length-1:i};
const KLR={facebook:kv("k-fb","#6ea8ff"),instagram:kv("k-ig","#ff7ab8"),tiktok:kv("k-tt","#35e0d0"),youtube:kv("k-yt","#ff6b5e")};
/* data.js geeft per kanaal een vaste (donkere) kleur mee: die van het thema gaat voor */
const KN={};D.kanalen.forEach(k=>KN[k.id]={...k,kleur:KLR[k.id]||k.kleur});
const kk=k=>(KN[k.id]||k).kleur;
const GK={scheiding:kv("graf-scheiding","rgba(10,10,12,.9)"),nr:kv("graf-nr","#0a0a0c"),raster:kv("graf-raster","rgba(160,185,230,.12)"),raster100:kv("graf-raster-100","rgba(160,185,230,.3)"),as:kv("graf-as","#7f899d"),kop:kv("graf-kop","#fff"),rand:kv("graf-rand","#0a0a0c"),label:kv("graf-label","rgba(10,10,12,.88)")};

/* TikTok geeft hele procenten (trapjes): glad maken met een glijdend gemiddelde van ±2, de steile start blijft ongemoeid */
D.kanalen.forEach(k=>{if(k.id!=="tiktok")return;const r=k.ret;k.ret=r.map(([t,p],i)=>{if(t<6)return [t,p];const w=Math.min(2,i-5,r.length-1-i);let s=0,n=0;for(let j=i-w;j<=i+w;j++){s+=r[j][1];n++}return [t,s/n]})});
const glad=pts=>{if(pts.length<3)return "M"+pts.map(p=>p.join(",")).join("L");let d="M"+pts[0][0].toFixed(1)+","+pts[0][1].toFixed(1);for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];d+="C"+c1.map(x=>x.toFixed(1))+" "+c2.map(x=>x.toFixed(1))+" "+p2[0].toFixed(1)+","+p2[1].toFixed(1)}return d};
function at(arr,t){if(t<=arr[0][0])return arr[0][1];for(let i=1;i<arr.length;i++){if(t<=arr[i][0]){const a=arr[i-1],b=arr[i],f=(t-a[0])/(b[0]-a[0]||1);return a[1]+(b[1]-a[1])*f}}return arr[arr.length-1][1]}

/* ---------- opbouw: vijf delen, de enige plek met de namen ---------- */
$("#delen").innerHTML=D.segments.map((s,i)=>`<button class="deel" type="button" data-i="${i}" style="--c:${s.c}" title="${esc(s.summary)}"><span class="kopr"><span class="nr">${s.n}</span><time>${mmss(s.start)} tot ${mmss(s.end)}</time></span><b>${esc(s.title)}</b><p>${esc(s.kort||s.summary)}</p><i class="vg"></i></button>`).join("");
const deelEl=$$(".deel");
deelEl.forEach(b=>b.onclick=()=>{seek(D.segments[+b.dataset.i].start);speel();b.blur()});

/* ---------- kanaalchips met live percentage ---------- */
const aan={};D.kanalen.forEach(k=>aan[k.id]=true);
$("#live").innerHTML=D.kanalen.map(k=>`<button class="chip" type="button" data-k="${k.id}" style="--c:${kk(k)}" aria-pressed="true"><i></i>${k.naam}<b id="p-${k.id}">100%</b></button>`).join("");
$$(".chip").forEach(b=>b.onclick=()=>{const k=b.dataset.k;aan[k]=!aan[k];b.classList.toggle("uit",!aan[k]);b.setAttribute("aria-pressed",aan[k]);tekenGraf();b.blur()});

/* ---------- retentiegrafiek ---------- */
const graf=$("#graf"),svg=$("#svg");let W=0,H=0;const M={l:42,r:14,t:34,b:28},YMAX=130;
const X=t=>M.l+(W-M.l-M.r)*t/dur,Y=p=>M.t+(H-M.t-M.b)*(1-p/YMAX);
function tekenGraf(){
 W=graf.clientWidth;H=graf.clientHeight;if(!W||!H)return;
 svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
 let h="";
 D.segments.forEach((s,i)=>{const x=X(s.start),w=X(s.end)-x;
  h+=`<rect class="band" data-i="${i}" x="${x.toFixed(1)}" y="${M.t}" width="${w.toFixed(1)}" height="${H-M.t-M.b}" style="fill:${s.c}" opacity=".09"/>`;
  if(i)h+=`<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${M.t}" y2="${H-M.b}" style="stroke:${GK.scheiding}" stroke-width="2"/>`;
  h+=`<rect x="${(x+1).toFixed(1)}" y="${M.t-4}" width="${Math.max(0,w-2).toFixed(1)}" height="3" rx="1.5" style="fill:${s.c}"/>`;
  h+=`<circle cx="${(x+w/2).toFixed(1)}" cy="${M.t-17}" r="9" style="fill:${s.c}"/><text x="${(x+w/2).toFixed(1)}" y="${M.t-13.2}" font-size="11" font-weight="700" style="fill:${GK.nr}" text-anchor="middle">${s.n}</text>`});
 [0,25,50,75,100,125].forEach(p=>{h+=`<line x1="${M.l}" x2="${W-M.r}" y1="${Y(p)}" y2="${Y(p)}" style="stroke:${p===100?GK.raster100:GK.raster}"${p===100?' stroke-dasharray="3 4"':""}/><text x="${M.l-8}" y="${Y(p)+4}" font-size="11" style="fill:${GK.as}" text-anchor="end">${p}%</text>`});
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
 scrSeg.forEach((e,i)=>{const s=D.segments[i];e.style.setProperty("--f",(Math.max(0,Math.min(1,(t-s.start)/s.d))*100).toFixed(1)+"%")});
 /* actief deel */
 const si=segVan(t);
 deelEl[si].style.setProperty("--f",(100*(t-D.segments[si].start)/D.segments[si].d).toFixed(1)+"%");
 if(si!==segNu){segNu=si;deelEl.forEach((e,i)=>e.classList.toggle("nu",i===si));$$(".band",svg).forEach((e,i)=>e.setAttribute("opacity",i===si?.2:.09))}
 /* afspeellijn */
 D.kanalen.forEach(k=>{$("#p-"+k.id).textContent=Math.round(at(k.ret,t))+"%"});
 const l=$("#phl");if(!l||!W)return;const x=X(t);l.setAttribute("x1",x);l.setAttribute("x2",x);
 const items=D.kanalen.filter(k=>aan[k.id]).map(k=>({k,p:at(k.ret,t)})).sort((a,b)=>Y(a.p)-Y(b.p));
 let prev=-99;const left=x>W-64;let g="";const bw=36;
 items.forEach(it=>{const y=Y(it.p);it.dy=Math.max(y,prev+19);prev=it.dy});
 const over=prev+9-(H-M.b);if(over>0)items.forEach(it=>it.dy-=over);
 items.forEach(it=>{const y=Y(it.p),bx=left?x-10-bw:x+10;
  g+=`<circle cx="${x}" cy="${y}" r="4.5" style="fill:${kk(it.k)};stroke:${GK.rand}" stroke-width="2"/>`;
  g+=`<rect x="${bx}" y="${it.dy-9}" width="${bw}" height="18" rx="9" style="fill:${GK.label};stroke:${kk(it.k)}" stroke-opacity=".65"/><text x="${bx+bw/2}" y="${it.dy+4}" font-size="11" font-weight="700" style="fill:${kk(it.k)}" text-anchor="middle">${Math.round(it.p)}%</text>`});
 $("#phd").innerHTML=g}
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
document.addEventListener("oo-thema",()=>{tekenGraf();if(typeof pies!=="undefined")pies.forEach(p=>p.mesh&&p.mesh.forEach((m,i)=>{const c=los(p.reg.cols[i%p.reg.cols.length]);m.material.color.set(c);m.material.emissive.set(c)}))});

/* ---------- eigen speler ---------- */
$("#scrs").innerHTML=D.segments.map(s=>`<span style="--c:${s.c};left:${(s.start/dur*100).toFixed(3)}%;width:${(s.d/dur*100).toFixed(3)}%"><i></i></span>`).join("");
const scrSeg=$$("#scrs span"),scrt=$("#scrt"),scrtImg=$("img",scrt),scrtTx=$("span",scrt);
$("#td").textContent=mmss(dur);
const zetPauze=()=>sp.classList.toggle("pauze",v.paused);
["play","pause","ended"].forEach(n=>v.addEventListener(n,zetPauze));
v.addEventListener("click",wissel);
$("#bgroot").onclick=e=>{wissel();e.currentTarget.blur()};
$("#bpp").onclick=e=>{wissel();e.currentTarget.blur()};
function scrT(e){const r=scr.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))}
function scrTip(e){const f=scrT(e),t=f*dur,r=scr.getBoundingClientRect();const sh=D.shots.find(x=>t>=x.start&&t<x.end)||D.shots[D.shots.length-1];
 const src="assets/thumbs/"+sh.thumb;if(scrtImg.getAttribute("src")!==src)scrtImg.setAttribute("src",src);scrtTx.textContent=mmss(t);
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
 if(e.key===" "||e.code==="Space"){e.preventDefault();wissel();wakker()}
 else if(e.key==="ArrowRight"){e.preventDefault();seek((v.currentTime||0)+5)}
 else if(e.key==="ArrowLeft"){e.preventDefault();seek((v.currentTime||0)-5)}
 else if(e.key==="m"||e.key==="M"){$("#bm").click()}
 else if(e.key==="f"||e.key==="F"){vol()}});
(function loop(){ph();requestAnimationFrame(loop)})();

/* ---------- cijfers ---------- */
function tel(el,doel,ms=1100){if(reduce||STIL){el.textContent=nf.format(doel);return}const t0=performance.now();(function f(n){const p=Math.min(1,(n-t0)/ms),e=1-Math.pow(1-p,4);el.textContent=nf.format(Math.round(doel*e));if(p<1)requestAnimationFrame(f)})(t0)}
function spark(a,c,n){const mx=Math.max(...a),mn=Math.min(...a),w=200,h=28;const pts=a.map((y,i)=>[i/(a.length-1)*w,h-2-(y-mn)/(mx-mn||1)*(h-6)]);const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sg${n}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:${c}" stop-opacity=".35"/><stop offset="1" style="stop-color:${c}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#sg${n})"/><path d="${d}" fill="none" style="stroke:${c}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`}
const KC=["#3987e5","#9085e9","#35c28d","#e8a838","#d95926","#6ea8ff","#6ea8ff","#ff7ab8"].map((f,i)=>kv("kc-"+(i+1),f));
const rgba=(c,o)=>`color-mix(in srgb,${c} ${Math.round(o*100)}%,transparent)`;
$("#kpis").innerHTML=D.kpis.filter(k=>!/bereik|tot het eind|% bekeken|volledig bekeken/i.test(k.k+" "+(k.sub||""))).map((k,i)=>{const c=KC[i%KC.length];
 const kop=k.pct?"":`<b${k.tekst?"":` data-v="${k.v}"`}>${k.tekst?esc(k.tekst):"0"}</b>`;
 const sub=k.sub?(k.lade?`<button class="ksub klik" type="button" data-l="${k.lade}">${esc(k.sub)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg></button>`:`<small class="ksub">${esc(k.sub)}</small>`):"";
 let onder="";
 if(k.delen)onder=`<div class="kdelen">${k.delen.map(([id,n])=>`<i style="flex:${n} 1 0;background:${KN[id].kleur}" title="${KN[id].naam} ${nf.format(n)}"></i>`).join("")}</div>`;
 else if(k.pct)onder=`<div class="kpct">${k.pct.map(([id,p])=>`<div style="--c:${KN[id].kleur};--w:${p}%" title="${KN[id].naam}"><b>${p}%</b><i></i><em>${({facebook:"FB",instagram:"IG",tiktok:"TikTok",youtube:"YT"})[id]}</em></div>`).join("")}</div>`;
 else onder=spark(D.spark[k.spark],c,i);
 return `<div class="kpi${k.groot?" groot":""}" style="--gl:${rgba(c,.26)}"><span>${esc(k.k)}</span>${kop}${sub}${onder}</div>`}).join("");

const T=D.tabel,cols=[["Weergaven","views"],["Likes","likes"],["Reacties","comments"],["Gedeeld","shares"],["Opgeslagen","saves"]];
const f=x=>x==null?'<span class="geen">geen data</span>':nf.format(x);
$("#tab").innerHTML=`<thead><tr><th>Kanaal</th>${cols.map(c=>`<th>${c[0]}</th>`).join("")}<th>Gem. kijktijd</th></tr></thead><tbody>`+D.kanalen.map(k=>{const r=T[k.id];
 const lk=f(r.likes)+(r.likes_extra?`<small class="tsub">${esc(r.likes_extra)}</small>`:"");
 return `<tr style="--c:${kk(k)}"><td><i></i>${k.naam}</td><td>${f(r.views)}</td><td>${lk}</td><td>${f(r.comments)}</td><td>${f(r.shares)}</td><td>${f(r.saves)}</td><td>${Math.round(r.avg)} sec</td></tr>`}).join("")+"</tbody>";
$("#noot").textContent="Cijfers zoals het kanaal ze zelf meet. YouTube deelt geen aantal opgeslagen.";

/* ---------- wie keek er ---------- */
const PAL=["#3987e5","#d95926","#9085e9","#35c28d","#e8a838","#6ea8ff","#ff7ab8"].map((f,i)=>kv("pal-"+(i+1),f)),GEN=["#9085e9","#3987e5","#e8a838"].map((f,i)=>kv("gen-"+(i+1),f)),AGE=["#6ea8ff","#3987e5","#35c28d","#e8a838","#d95926","#9085e9","#ff7ab8"].map((f,i)=>kv("age-"+(i+1),f));
/* three.js kan geen var() lezen: de kleur van dit moment uit het thema halen */
const los=c=>{const m=/^var\((--[\w-]+),(.+)\)$/.exec(c);if(!m)return c;return getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim()||m[2]};

const R=47,C=2*Math.PI*R;
function donut(id,stukken,cols,mid,midS){REG[id]={stukken,cols};const tot=stukken.reduce((a,s)=>a+s[1],0);let off=0;
 const arcs=stukken.map((s,i)=>{const l=s[1]/tot*C,a=`<circle data-i="${i}" cx="60" cy="60" r="${R}" style="stroke:${cols[i%cols.length]}" stroke-dasharray="${l.toFixed(2)} ${(C-l).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>`;off+=l;return a}).join("");
 const leg=stukken.map((s,i)=>`<li data-i="${i}"><i style="background:${cols[i%cols.length]}"></i><span class="n">${esc(s[0])}</span><span class="p">${nf1.format(s[1])}%</span></li>`).join("");
 return [`<div class="dn" data-d="${id}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" stroke="rgba(255,255,255,.05)"/>${arcs}</svg><div class="mid"><b>${mid}</b><span>${midS}</span></div></div>`,`<ul class="leg" data-d="${id}">${leg}</ul>`]}
function hover(box){$$(".leg li",box).forEach(li=>{const d=li.parentNode.dataset.d,dn=$(`.dn[data-d="${d}"]`,box);li.onmouseenter=()=>{dn.classList.add("hov");$$("circle[data-i]",dn).forEach(c=>c.classList.toggle("on",c.dataset.i===li.dataset.i));li.classList.add("on")};li.onmouseleave=()=>{dn.classList.remove("hov");li.classList.remove("on")}})}

/* ---------- 3D-taarten (zelfde opzet als de financepagina: three.js, ExtrudeGeometry, clearcoat, sleep om te draaien) ---------- */
const HAS3D=(()=>{try{if(!window.THREE)return false;const c=document.createElement("canvas");return !!(c.getContext("webgl2")||c.getContext("webgl"))}catch(e){return false}})();
const REG={};let pies=[];
let tipEl=null;function tip(h,x,y){if(!tipEl){tipEl=document.createElement("div");tipEl.id="tip";document.body.appendChild(tipEl)}tipEl.innerHTML=h;tipEl.style.opacity=1;tipEl.style.left=Math.min(innerWidth-180,x+14)+"px";tipEl.style.top=(y+14)+"px"}
function tipUit(){if(tipEl)tipEl.style.opacity=0}
class Pie3D{
 constructor(box,reg,leg){const T=window.THREE;this.box=box;this.reg=reg;this.leg=leg;this.rot=-.5;this.vr=0;this.hover=-1;this.kies=-1;this.lg=-1;this.laatst=performance.now();this.auto=!STIL;this.dead=false;
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;box.prepend(R.domElement);this.R=R;
  this.sc=new T.Scene();this.cam=new T.PerspectiveCamera(32,1,.1,100);
  this.sc.add(new T.HemisphereLight(0xcfe0ff,0x10131c,1.5));
  const d=new T.DirectionalLight(0xffffff,2.6);d.position.set(3,8,4);this.sc.add(d);
  const a=new T.PointLight(0x5aa0ff,28,18);a.position.set(-4,2,-3);this.sc.add(a);
  const b=new T.PointLight(0xb08cff,18,16);b.position.set(4,1,4);this.sc.add(b);
  this.g=new T.Group();this.sc.add(this.g);
  const ring=new T.Mesh(new T.TorusGeometry(2.42,.012,8,128),new T.MeshBasicMaterial({color:0x6da7ec,transparent:true,opacity:.55}));ring.rotation.x=Math.PI/2;ring.position.y=-.02;this.sc.add(ring);
  const v=new T.Mesh(new T.CircleGeometry(2.42,96),new T.MeshBasicMaterial({color:0x3987e5,transparent:true,opacity:.07}));v.rotation.x=-Math.PI/2;v.position.y=-.03;this.sc.add(v);
  this.ray=new T.Raycaster();this.mp=new T.Vector2(9,9);
  const tot=reg.stukken.reduce((s,x)=>s+x[1],0);let ang=0;
  this.hoek=reg.stukken.map(s=>{const dd=s[1]/tot*Math.PI*2,o={a:ang,d:dd,h:.02};ang+=dd;return o});this.naar=this.hoek.map(h=>({...h,h:1}));this.van=this.hoek.map(h=>({...h}));this.t0=performance.now();this.dur=1400;this.rotIn=-2.2;this.off=this.hoek.map(()=>({o:0}));
  this.mesh=reg.stukken.map((s,i)=>{const m=new T.Mesh(new T.BufferGeometry(),new T.MeshPhysicalMaterial({color:los(reg.cols[i%reg.cols.length]),metalness:.2,roughness:.32,clearcoat:1,clearcoatRoughness:.25,emissive:los(reg.cols[i%reg.cols.length]),emissiveIntensity:.1}));m.userData.i=i;this.g.add(m);return m});
  if(STIL){this.hoek=this.naar.map(h=>({...h}));this.t0=null;this.rotIn=0;this.mesh.forEach((_,i)=>this.bouw(i))}
  this.events();this.grootte();this.ro=new ResizeObserver(()=>this.grootte());this.ro.observe(box);this.loop()}
 grootte(){const w=this.box.clientWidth,h=this.box.clientHeight;if(!w||!h)return;this.R.setSize(w,h,false);this.cam.aspect=w/h;const af=8.3;this.cam.position.set(0,af*.8,af);this.cam.lookAt(0,-.15,0);this.cam.updateProjectionMatrix()}
 events(){const c=this.R.domElement;let drag=null;
  c.addEventListener("pointermove",e=>{const b=c.getBoundingClientRect();this.mp.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);this.mx=e.clientX;this.my=e.clientY;if(drag!==null){const dx=e.clientX-drag;drag=e.clientX;this.rot+=dx*.008;this.vr=dx*.008;if(Math.abs(dx)>1)this.gesl=true}});
  c.addEventListener("pointerleave",()=>{this.mp.set(9,9);tipUit();this.hover=-1;this.sync()});
  c.addEventListener("pointerdown",e=>{drag=e.clientX;this.gesl=false;this.auto=false});
  addEventListener("pointerup",()=>{drag=null});
  c.addEventListener("click",()=>{if(!this.gesl&&this.hover>=0)this.kies=this.kies===this.hover?-1:this.hover;this.sync()})}
 sync(){const act=this.lg>=0?this.lg:(this.hover>=0?this.hover:this.kies);$$("li",this.leg).forEach((li,i)=>li.classList.toggle("on",i===act))}
 bouw(i){const T=window.THREE,h=this.hoek[i],a0=h.a,a1=h.a+Math.max(h.d,.0005),s=new T.Shape();
  s.absarc(0,0,2.4,a0,a1,false);s.absarc(0,0,1.28,a1,a0,true);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:.72*h.h,bevelEnabled:true,bevelThickness:.035,bevelSize:.03,bevelSegments:3,curveSegments:Math.max(8,Math.round((a1-a0)*26))});g.rotateX(-Math.PI/2);
  const m=this.mesh[i];m.geometry.dispose();m.geometry=g}
 stop(){this.dead=true;this.ro.disconnect();this.mesh.forEach(m=>{m.geometry.dispose();m.material.dispose()});this.R.dispose();try{this.R.forceContextLoss()}catch(e){}this.R.domElement.remove()}
 loop(){if(this.dead)return;requestAnimationFrame(()=>this.loop());
  const nu=performance.now(),dt=Math.min(.05,(nu-this.laatst)/1000);this.laatst=nu;
  const zicht=this.box.getBoundingClientRect();if(document.hidden||zicht.bottom<-50||zicht.top>innerHeight+50)return;
  if(this.t0){const f=Math.min(1,(nu-this.t0)/this.dur),e=1-Math.pow(1-f,4);this.hoek=this.naar.map((n,i)=>{const v=this.van[i];return{a:v.a+(n.a-v.a)*e,d:v.d+(n.d-v.d)*e,h:v.h+(n.h-v.h)*e}});this.mesh.forEach((_,i)=>this.bouw(i));this.rotIn=(1-e)*-2.2;if(f>=1){this.t0=null;this.rotIn=0}}
  if(this.auto&&this.hover<0&&this.lg<0)this.rot+=dt*.09;
  this.rot+=this.vr*.94;this.vr*=.9;this.g.rotation.y=this.rot+(this.rotIn||0);
  this.ray.setFromCamera(this.mp,this.cam);const hit=this.ray.intersectObjects(this.mesh)[0],i=hit?hit.object.userData.i:-1;
  if(i!==this.hover){this.hover=i;if(i<0)tipUit();this.R.domElement.style.cursor=i>=0?"pointer":"";this.sync()}
  if(i>=0&&this.mx!=null){const s=this.reg.stukken[i],tot=this.reg.stukken.reduce((q,x)=>q+x[1],0);tip(`<div class="t">${esc(s[0])}</div><div class="r"><span>Aandeel</span><b>${nf1.format(s[1]/tot*100)}%</b></div>`,this.mx,this.my)}
  const doel=this.lg>=0?this.lg:(i>=0?i:this.kies);
  this.mesh.forEach((m,j)=>{const h=this.hoek[j],mid=h.a+h.d/2,aan=j===doel,o=this.off[j];o.o+=((aan?1:0)-o.o)*.16;m.position.set(Math.cos(mid)*o.o*.22,o.o*.16,-Math.sin(mid)*o.o*.22);m.material.emissiveIntensity=.1+o.o*.35});
  this.R.render(this.sc,this.cam)}
}
function mount3d(box){pies.forEach(p=>p.stop());pies=[];if(!HAS3D)return;
 $$(".dn[data-d]",box).forEach(dn=>{const id=dn.dataset.d,reg=REG[id],leg=$(`.leg[data-d="${id}"]`,box);if(!reg)return;
  try{const p=new Pie3D(dn,reg,leg);pies.push(p);dn.classList.add("t3");
   $$("li",leg).forEach((li,i)=>{li.onmouseenter=()=>{p.lg=i;p.sync()};li.onmouseleave=()=>{p.lg=-1;p.sync()};li.onclick=()=>{p.kies=p.kies===i?-1:i;p.sync()};li.style.cursor="pointer"})}
  catch(e){dn.classList.remove("t3")}})}


const LG=document.documentElement.classList.contains("lg");
const LRIJ=["13-17","18-24","25-34","35-44","45-54","55-64","65+"],LPLEK={"13-24":"18-24","55+":"55-64"},OUD=/^(55|65)/;
const lmax=Math.max(...D.doel.flatMap(d=>d.leeftijd.map(x=>x[1])));
function vulDoel(){
 const g=$("#dgrid");
 if(LG){g.innerHTML=D.kanalen.map(k=>{const d=D.doel.find(x=>x.id===k.id),top=d.gender[0],mx=d.leeftijd.reduce((a,b)=>b[1]>a[1]?b:a);
   const G=donut("g-"+k.id,d.gender,GEN,Math.round(top[1])+"%",esc(top[0].toLowerCase())),A=donut("a-"+k.id,d.leeftijd,AGE,esc(mx[0]),"grootste groep");
   return `<div class="kol" style="--c:${kk(k)}"><div class="kh"><b><i></i>${k.naam}</b></div>${G[0]}${G[1]}<div class="lijn"></div>${A[0]}${A[1]}</div>`}).join("");
  hover(g);mount3d(g);return}
 g.classList.add("balken");
 g.innerHTML=D.kanalen.map(k=>{const d=D.doel.find(x=>x.id===k.id),vr=d.gender[0];
  const split=d.gender.map((s,i)=>`<i style="flex:${s[1]} 1 0;background:${GEN[i%GEN.length]}"></i>`).join("");
  const gl=d.gender.map((s,i)=>`<span><i style="background:${GEN[i%GEN.length]}"></i>${esc(s[0])} ${nf1.format(s[1])}%</span>`).join("");
  const perRij={};d.leeftijd.forEach(x=>perRij[LPLEK[x[0]]||x[0]]=x);
  const lf=LRIJ.map(r=>{const x=perRij[r];if(!x)return `<li class="leeg"></li>`;return `<li class="${OUD.test(x[0])?"oud":""}"><span class="n">${esc(x[0])}</span><i style="--w:${(x[1]/lmax*100).toFixed(1)}%"></i><b>${nf1.format(x[1])}%</b></li>`}).join("");
  return `<div class="kol" style="--c:${kk(k)}"><div class="kh"><b><i></i>${k.naam}</b></div><div class="gkop"><b>${Math.round(vr[1])}%</b> vrouw</div><div class="gsplit">${split}</div><div class="gleg">${gl}</div><div class="lijn"></div><ul class="lft">${lf}</ul></div>`}).join("")}
vulDoel();
$("#dnoot").textContent="Elk kanaal meet op een eigen manier (Facebook weergaven van 3 seconden, TikTok kijkers, YouTube weergaven). TikTok rapporteert 55+ als een groep.";

/* ---------- wat kijkers zeggen ---------- */
const TH=D.themas;
$("#rsub").textContent=`${nf.format(TH.totaal)} reacties op vier kanalen, elke reactie ingedeeld op hoofdthema.`;
const UG=["rgba(53,194,141,.26)","rgba(232,168,56,.24)"];
$("#uit").innerHTML=TH.uitgelicht.map((u,i)=>`<button class="ut" type="button" data-l="${u.id}" style="--gl:${UG[i%2]}" aria-haspopup="dialog"><span class="kopu"><b>${u.n} reacties</b><em>${esc(u.p)}</em></span><p>${esc(u.t)}</p><span class="meer">Bekijk alle ${u.n}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg></span></button>`).join("");
/* lade met alle reacties achter een tegel */
const PNAAM={facebook:"Facebook",instagram:"Instagram",tiktok:"TikTok",youtube:"YouTube"};
const lade=document.createElement("div");lade.id="lade";lade.setAttribute("aria-hidden","true");
lade.innerHTML=`<div class="scrim" data-x></div><aside class="blad" role="dialog" aria-modal="true" aria-labelledby="lt"><header><div><h2 id="lt"></h2><p class="sub">Letterlijk overgenomen en gesorteerd op likes. Namen zijn weggelaten.</p></div><button class="x" type="button" data-x aria-label="Sluiten"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="tabs" id="lf"></div><div class="lijst" id="ll"></div></aside>`;
document.body.appendChild(lade);
let ladeId=null,ladeF="alle",ladeVan=null;
function ladeVul(){const L=D.lijsten[ladeId],rij=ladeF==="alle"?L:L.filter(x=>x.p===ladeF);
 $("#lf").innerHTML=[["alle","Alle",L.length]].concat(D.kanalen.map(k=>[k.id,k.naam,L.filter(x=>x.p===k.id).length])).map(([id,n,c])=>`<button type="button" data-f="${id}" class="${id===ladeF?"aan":""}"${id!=="alle"?` style="--c:${KN[id].kleur}"`:""}>${id!=="alle"?"<i></i>":""}${n}<span>${c}</span></button>`).join("");
 $$("#lf button").forEach(b=>b.onclick=()=>{ladeF=b.dataset.f;ladeVul();$("#ll").scrollTop=0});
 $("#ll").innerHTML=rij.map(c=>`<div class="rc"><p>${esc(c.t)}</p><footer><b style="--c:${KN[c.p].kleur}"><i></i>${PNAAM[c.p]}</b><span>${c.l} ${c.l===1?"like":"likes"}</span></footer></div>`).join("")}
function ladeOpen(id,van){ladeId=id;ladeF="alle";ladeVan=van;$("#lt").textContent=TH.uitgelicht.find(u=>u.id===id).titel;ladeVul();$("#ll").scrollTop=0;lade.classList.add("op");lade.setAttribute("aria-hidden","false");document.documentElement.classList.add("lade-op");$(".x",lade).focus({preventScroll:true})}
function ladeDicht(){if(!ladeId)return;ladeId=null;lade.classList.remove("op");lade.setAttribute("aria-hidden","true");document.documentElement.classList.remove("lade-op");if(ladeVan)ladeVan.focus({preventScroll:true})}
$$("#uit .ut,.kpi .klik").forEach(b=>b.onclick=()=>ladeOpen(b.dataset.l,b));
$$("[data-x]",lade).forEach(e=>e.onclick=ladeDicht);
document.addEventListener("keydown",e=>{if(ladeId&&e.key==="Escape"){e.preventDefault();ladeDicht()}});
const thMx=Math.max(...TH.rijen.map(r=>r[1]));
$("#themas").innerHTML=TH.rijen.map(r=>`<div class="th${r[0]==="Overig"?" rest":""}"${r[0]==="Overig"?' style="--c:${kv("th-rest","#55607a")}"':""}><span class="n">${esc(r[0])}</span><i style="--w:${(r[1]/thMx*100).toFixed(1)}%"></i><b>${r[1]}</b><span class="p">${nf1.format(r[2])}%</span></div>`).join("");
const PN={facebook:"Facebook",instagram:"Instagram",tiktok:"TikTok",youtube:"YouTube"};
$("#rc").innerHTML=D.comments.map(c=>`<div class="rc"><p>${esc(c.text)}</p><footer><b style="--c:${KN[c.platform].kleur}"><i></i>${PN[c.platform]}</b>${c.likes?`<span>${c.likes} likes</span>`:""}</footer></div>`).join("");

/* ---------- onthullen + navigatie ---------- */
const toon=e=>{e.classList.add("in");$$(".kpi b[data-v]",e).forEach(b=>{tel(b,+b.dataset.v);b.removeAttribute("data-v")})};
if(STIL||!("IntersectionObserver" in window))$$(".rv").forEach(toon);
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;toon(e.target);io.unobserve(e.target)}),{threshold:.06});$$(".rv").forEach(e=>io.observe(e))}
const navA=$$("#nav a");let navSlot=0;
const navZet=i=>navA.forEach((a,j)=>a.classList.toggle("aan",j===i));
navA.forEach((a,i)=>a.addEventListener("click",()=>{navSlot=performance.now()+900;navZet(i)}));
if("IntersectionObserver" in window){const spy=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting||performance.now()<navSlot)return;const i=navA.findIndex(a=>a.getAttribute("href")==="#"+e.target.id);if(i>=0)navZet(i)}),{rootMargin:"-25% 0px -65% 0px"});$$(".sec[id]").forEach(s=>spy.observe(s))}
navZet(0);
{const t=parseFloat(Q.get("t"));if(t>0){const zet=()=>seek(t);v.readyState>=1?zet():v.addEventListener("loadedmetadata",zet,{once:true})}}
tekenGraf();
window.__ok=true;
})();
