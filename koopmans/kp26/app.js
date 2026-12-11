(function(){
"use strict";
const D=window.BD,$=(s,e=document)=>e.querySelector(s);
const nf=new Intl.NumberFormat("nl-NL");
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const MND=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
const dat=iso=>{if(!iso)return"";const [y,m,d]=iso.split("-").map(Number);return d+" "+MND[m-1]+" "+y};
const mmss=t=>{t=Math.floor(t);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
const num=x=>x==null?'<span class="geen">–</span>':nf.format(x);
const som=a=>a.reduce((s,x)=>s+(x||0),0);
const S=D.stand||{};
document.querySelectorAll("[data-stand]").forEach(e=>{const d=S[e.dataset.stand];if(d)e.textContent=dat(d)});

const C=D.campagnen,R=C.flatMap(c=>c.reels),ST=C.flatMap(c=>c.stories);
document.querySelectorAll("[data-n]").forEach(e=>e.textContent=R.length);
const kv=(n,f)=>`var(--${n},${f})`;
const KC=["#3987e5","#9085e9","#ff7ab8","#35c28d","#e8a838","#d95926"].map((f,i)=>kv("kc-"+(i+1),f));
const rgba=(c,o)=>`color-mix(in srgb,${c} ${Math.round(o*100)}%,transparent)`;
const rv=(rs,k)=>som(rs.map(r=>r[k])),sv=ss=>som(ss.map(s=>s.views));
const zonder=rs=>rs.filter(r=>r.inter==null).length;

const KL={facebook:["Facebook",kv("k-fb","#6ea8ff")],instagram:["Instagram",kv("k-ig","#ff7ab8")],tiktok:["TikTok",kv("k-tt","#35e0d0")],youtube:["YouTube",kv("k-yt","#ff6b5e")]},KORT={facebook:"FB",instagram:"IG",tiktok:"TikTok",youtube:"YT"};
const dl=(rs)=>{const t={};rs.forEach(r=>(r.kanalen||[]).forEach(([id,n])=>t[id]=(t[id]||0)+n));return Object.entries(t).sort((a,b)=>b[1]-a[1])};
const bar=(arr)=>`<div class="kdelen">${arr.map(([id,n])=>`<i style="flex:${n} 1 0;background:${KL[id][1]}" title="${KL[id][0]} ${nf.format(n)}"></i>`).join("")}</div>`;
const leg=(arr)=>`<p class="kl">${arr.map(([id,n])=>`<span><i style="background:${KL[id][1]}"></i>${KL[id][0]} <b>${nf.format(n)}</b></span>`).join("")}</p>`;
const kp=[
 ["Weergaven",rv(R,"views"),"alle video's en kanalen opgeteld",1],
 ["Interacties",rv(R,"inter"),"likes, reacties, gedeeld en opgeslagen, opgeteld"],
 ["Gedeeld",rv(R,"gedeeld"),"per video opgeteld, niet elk kanaal geeft dit"],
 ["Opgeslagen",rv(R,"saves"),"per video opgeteld, niet elk kanaal geeft dit"],
 ["Reacties",rv(R,"reacties"),"per video opgeteld"],
 ["Video's",R.length,"van de zes video's in 2026"]];
$("#kpis").innerHTML=kp.map(([k,v,sub,g],i)=>{const c=KC[i];return `<div class="kpi${g?" groot":""}" style="--gl:${rgba(c,.26)}"><span>${k}</span><b>${nf.format(v)}</b><small class="ksub">${esc(sub)}</small>${g?bar(dl(R)):""}</div>`}).join("");
$("#tleg").innerHTML=leg(dl(R));
$("#tnoot").textContent="Alle totalen zijn een optelling van de cijfers hieronder. Instagram van de eerste drie video's staat op het account van Koopmans Bakken en is voor het laatst gemeten op 8 juli 2026. Die aantallen kunnen sindsdien zijn gestegen. Een streepje betekent dat het kanaal het cijfer niet geeft.";
$("#tsub").textContent=`${R.length} video's op Instagram, Facebook, TikTok en YouTube, stand ${dat(S.auto)}.`;

function curve(a,dur,id){if(!a||a.length<2)return"";const w=300,h=64;const pts=a.map(([t,p])=>[t/dur*w,h-2-p/100*(h-6)]);
 const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:${kv("k-ig","#ff7ab8")}" stop-opacity=".4"/><stop offset="1" style="stop-color:${kv("k-ig","#ff7ab8")}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#g${id})"/><path d="${d}" fill="none" style="stroke:${kv("k-ig","#ff7ab8")}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`}
const at=(a,t)=>{let b=a[0];for(const x of a){if(x[0]<=t)b=x;else break}return b[1]};
const pijl='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg>';

function reelKaart(r){
 const st=[["Weergaven",r.views],["Interacties",r.inter],["Gedeeld",r.gedeeld],["Opgeslagen",r.saves],["Reacties",r.reacties],["Kanalen",(r.kanalen||[]).length]];
 const k=(r.kanalen||[]).slice().sort((a,b)=>b[1]-a[1]);
 const heeftIG=(r.kanalen||[]).some(x=>x[0]==="instagram");
 const ret=r.ret?`<div class="rt"><div class="rt-k"><span>Kijkers die blijven kijken op ${esc(r.ret_bron||"")}</span>${[[10,"10 s"],[30,"30 s"],[60,"1 min"]].filter(([s])=>s<r.duur&&at(r.ret,s)<=100).map(([s,l])=>`<em>na ${l} <b>${Math.round(at(r.ret,s))}%</b></em>`).join("")}</div>${curve(r.ret,r.duur,r.id)}<div class="rt-x"><span>0:00</span><span>${mmss(r.duur)}</span></div></div>`:`<p class="geen-ret">Het kijkgedrag van deze video is niet beschikbaar.</p>`;
 const stand=r.ig_stand?`<span class="kt">Instagram voor het laatst gemeten op ${dat(r.ig_stand)}</span>`:"";
 const knop=`<a class="knop" href="${r.detail}">Bekijk de volledige terugblik${pijl}</a>`;
 return `<article class="rk"><img class="th" src="${r.thumb}" alt="" loading="lazy"><div class="rb"><header><small>${dat(r.datum)} · ${mmss(r.duur)} min</small><h3>${esc(r.naam)}</h3><p>${esc(r.sub)}</p></header>
 <div class="st">${st.map(([k2,v],i)=>`<div class="${i===0?"w":""}"><span>${k2}</span><b>${num(v)}</b></div>`).join("")}</div>${bar(k)}${leg(k)}${stand}${ret}${knop}</div></article>`}
function storyKaart(s){
 const extra=[["Reacties",s.reacties],["Gedeeld",s.gedeeld],["Stickertikken",s.sticker]].filter(x=>x[1]!=null);
 return `<article class="sk2"><span class="bdg">Story</span><h3>${esc(s.naam)}</h3><small>${dat(s.datum)}</small><div class="sv"><span>Weergaven</span><b>${nf.format(s.views)}</b></div>${extra.length?`<div class="sx">${extra.map(([k,v])=>`<div><span>${k}</span><b>${nf.format(v)}</b></div>`).join("")}</div>`:""}</article>`}

/* ---------- uitgelicht: de nieuwste video ---------- */
(function(){
 const c=C.find(x=>x.id==="uitgelicht");if(!c)return;const r=c.reels[0];
 const k=(r.kanalen||[]).slice().sort((a,b)=>b[1]-a[1]);
 const g=[["Interacties",r.inter],["Gedeeld",r.gedeeld],["Opgeslagen",r.saves],["Reacties",r.reacties],["Kanalen",k.length]];
 $("#uitgelicht").innerHTML=`<div class="hv"><video src="${c.video}" poster="${c.poster}" controls playsinline preload="none"></video></div>
 <div class="hr"><small class="hk">Uitgelicht · Koopmans x Opa &amp; Oma</small><h2>${esc(r.naam)}</h2>
 <p class="hsub"><b>${esc(c.thema)}</b> · live ${dat(r.datum)} · ${mmss(r.duur)} min</p>
 <div class="hw"><div><span>Weergaven</span><b>${num(r.views)}</b></div></div>${bar(k)}${leg(k)}
 <div class="hg">${g.map(([n,v])=>`<div><span>${n}</span><b>${num(v)}</b></div>`).join("")}</div>
 ${r.ret?`<div class="rt hc"><div class="rt-k"><span>Kijkers die blijven kijken op ${esc(r.ret_bron||"")}</span>${[[3,"3 s"],[30,"30 s"],[60,"1 min"]].filter(([s])=>at(r.ret,s)<=100).map(([s,l])=>`<em>na ${l} <b>${Math.round(at(r.ret,s))}%</b></em>`).join("")}</div>${curve(r.ret,r.duur,"hero")}<div class="rt-x"><span>0:00</span><span>${mmss(r.duur)}</span></div></div>`:""}
 <a class="knop" href="${r.detail}">Bekijk de volledige terugblik${pijl}</a></div>`;
})();

$("#campagnes").innerHTML=C.filter(c=>c.id!=="uitgelicht").map(c=>{
 const rs=c.reels,ss=c.stories,datums=[...rs.map(r=>r.datum),...ss.map(s=>s.datum)].sort();
 const per=datums[0]===datums[datums.length-1]?dat(datums[0]):`${dat(datums[0])} tot ${dat(datums[datums.length-1])}`;
 const tel=[["Weergaven",rv(rs,"views")],["Interacties",rv(rs,"inter")],["Gedeeld",rv(rs,"gedeeld")],["Opgeslagen",rv(rs,"saves")],["Reacties",rv(rs,"reacties")]];
 const sub="";const ex="";
 return `<section class="pan sec camp" id="c-${c.id}"><div class="ch"><div><h2>${esc(c.naam)}</h2><p class="sub">${c.thema?esc(c.thema)+" · ":""}${per}</p></div></div>
 ${rs.length>1?`<div class="ctot">${tel.map(([k,v],i)=>`<div class="${i===0?"w":""}"><span>${k}</span><b>${nf.format(v)}</b></div>`).join("")}</div>`:""}
 <div class="reels">${rs.map(reelKaart).join("")}</div>
 </section>`}).join("");

$("#voet").textContent=`Cijfers uit Instagram, Facebook, TikTok en YouTube, stand ${dat(S.auto)}. Kijkgedrag gemeten rond ${dat(S.ret)}.`;
})();
