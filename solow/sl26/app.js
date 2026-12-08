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
document.querySelectorAll("[data-n]").forEach(e=>e.textContent=e.dataset.n==="reels"?R.length:ST.length);
const KC=["#3987e5","#9085e9","#ff7ab8","#35c28d","#e8a838","#d95926"];
const rgba=(h,o)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${o})`;
const rv=(rs,k)=>som(rs.map(r=>r[k])),sv=ss=>som(ss.map(s=>s.views));
const zonder=rs=>rs.filter(r=>r.inter==null).length;

$("#tsub").textContent=`${C.length} campagnes, ${R.length} Reels en ${ST.length} Stories, stand ${dat(S.auto)}.`;
const kp=[
 ["Weergaven",rv(R,"views")+sv(ST),`Reels ${nf.format(rv(R,"views"))} plus Stories ${nf.format(sv(ST))}, opgeteld`,1],
 ["Bereik",rv(R,"bereik"),"Reels, per Reel opgeteld"],
 ["Netto interacties",rv(R,"inter"),zonder(R)?"Reels waarvoor Instagram netto interacties geeft":"Reels, per Reel opgeteld"],
 ["Gedeeld",rv(R,"gedeeld"),"Reels, per Reel opgeteld"],
 ["Opgeslagen",rv(R,"saves"),"Reels, per Reel opgeteld"],
 ["Reacties",rv(R,"reacties"),"Reels, per Reel opgeteld"]];
$("#kpis").innerHTML=kp.map(([k,v,sub,g],i)=>{const c=KC[i];return `<div class="kpi${g?" groot":""}" style="--gl:${rgba(c,.26)}"><span>${k}</span><b>${nf.format(v)}</b><small class="ksub">${esc(sub)}</small></div>`}).join("");
$("#tnoot").textContent="Alle totalen zijn een optelling van de cijfers hieronder. Bereik is per Reel opgeteld, dus een account dat meer dan een Reel zag telt meerdere keren mee. Facebook-weergaven van het filmpje van februari zijn niet meegeteld."+(zonder(R)?` Voor ${zonder(R)} Reel${zonder(R)>1?"s":""} geeft Instagram geen netto interacties.`:"");

function curve(a,dur,id){if(!a||a.length<2)return"";const w=300,h=64;const pts=a.map(([t,p])=>[t/dur*w,h-2-p/100*(h-6)]);
 const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff7ab8" stop-opacity=".4"/><stop offset="1" stop-color="#ff7ab8" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#g${id})"/><path d="${d}" fill="none" stroke="#ff7ab8" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`}
const at=(a,t)=>{let b=a[0];for(const x of a){if(x[0]<=t)b=x;else break}return b[1]};
const pijl='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg>';

function reelKaart(r){
 const st=[["Weergaven",r.views],["Bereik",r.bereik],["Netto interacties",r.inter],["Gedeeld",r.gedeeld],["Opgeslagen",r.saves],["Reacties",r.reacties]];
 const ret=r.ret?`<div class="rt"><div class="rt-k"><span>Kijkers die blijven kijken</span><em>na 3 s <b>${Math.round(at(r.ret,3))}%</b></em><em>na 30 s <b>${Math.round(at(r.ret,30))}%</b></em></div>${curve(r.ret,r.duur,r.id)}<div class="rt-x"><span>0:00</span><span>${mmss(r.duur)}</span></div></div>`
  :`<p class="geen-ret">Het kijkgedrag van deze Reel is niet meer op te vragen, Instagram bewaart het ongeveer 90 dagen.</p>`;
 const kt=r.kijktijd?`<span class="kt">Gemiddelde kijktijd <b>${esc(r.kijktijd)}</b></span>`:"";
 const fb=r.fb_views?`<span class="kt">Ook op Facebook <b>${nf.format(r.fb_views)}</b> weergaven</span>`:"";
 const stand=r.stand?`<span class="kt">Cijfers van ${dat(r.stand)}</span>`:"";
 const knop=r.detail?`<a class="knop" href="${r.detail}">Bekijk de volledige terugblik${pijl}</a>${r.id!=="sinterklaas"?`<a class="klein" href="${r.url}" target="_blank" rel="noopener">Bekijk op Instagram</a>`:""}`:`<a class="knop los" href="${r.url}" target="_blank" rel="noopener">Bekijk op Instagram${pijl}</a>`;
 return `<article class="rk"><img class="th" src="${r.thumb}" alt="" loading="lazy"><div class="rb"><header><small>${dat(r.datum)} · ${mmss(r.duur)} min</small><h3>${esc(r.naam)}</h3><p>${esc(r.sub)}</p></header>
 <div class="st">${st.map(([k,v],i)=>`<div class="${i===0?"w":""}"><span>${k}</span><b>${num(v)}</b></div>`).join("")}</div>${kt}${fb}${stand}${ret}${knop}</div></article>`}
function storyKaart(s){
 const extra=[["Bereik",s.bereik],["Reacties",s.reacties],["Gedeeld",s.gedeeld],["Stickertikken",s.sticker]].filter(x=>x[1]!=null);
 return `<article class="sk2"><span class="bdg">Story</span><h3>${esc(s.naam)}</h3><small>${dat(s.datum)}</small><div class="sv"><span>Weergaven</span><b>${nf.format(s.views)}</b></div>${extra.length?`<div class="sx">${extra.map(([k,v])=>`<div><span>${k}</span><b>${nf.format(v)}</b></div>`).join("")}</div>`:""}</article>`}

/* ---------- uitgelicht: Sinterklaas/Kerst ---------- */
(function(){
 const c=C.find(x=>x.id==="sinterklaas");if(!c)return;const r=c.reels[0],s=c.stories[0];
 const pct=c.kpi&&r.views!=null?Math.round(r.views/c.kpi*100):null;
 const k=[["Bereik",r.bereik],["Netto interacties",r.inter],["Gedeeld",r.gedeeld],["Opgeslagen",r.saves],["Reacties",r.reacties]];
 const story=s?`<p class="hs">Story van ${dat(s.datum)}, <b>${nf.format(s.views)}</b> weergaven${s.bereik!=null?`, bereik ${nf.format(s.bereik)}`:""}${s.reacties!=null?`, ${nf.format(s.reacties)} reacties`:""}${s.gedeeld!=null?`, ${nf.format(s.gedeeld)} gedeeld`:""}${s.sticker!=null?`, ${nf.format(s.sticker)} stickertikken`:""}.</p>`:"";
 $("#pakjesavond").innerHTML=`<div class="hv"><video src="${c.video}" poster="${c.poster}" controls playsinline preload="none"></video></div>
 <div class="hr"><small class="hk">Uitgelicht · SoLow x Grow Up</small><h2>${esc(c.naam.replace(/^SoLow /,""))}</h2>
 <p class="hsub"><b>${esc(r.naam)}</b> · ${esc(c.thema)} · ${esc(r.sub)} · live ${dat(r.datum)} · ${mmss(r.duur)} min</p>
 <div class="hw"><div><span>Weergaven</span><b>${num(r.views)}</b></div>${pct!=null?`<div class="hkpi" title="Weergaven gedeeld door de KPI van ${nf.format(c.kpi)}, een rekensom"><b>${pct}%</b><span>weergaven gedeeld door de KPI van ${nf.format(c.kpi)}</span></div>`:""}</div>
 <div class="hg">${k.map(([n,v])=>`<div><span>${n}</span><b>${num(v)}</b></div>`).join("")}${r.kijktijd?`<div><span>Gemiddelde kijktijd</span><b>${esc(r.kijktijd)}</b></div>`:""}</div>
 ${r.ret?`<div class="rt hc"><div class="rt-k"><span>Kijkers die blijven kijken</span><em>na 3 s <b>${Math.round(at(r.ret,3))}%</b></em><em>na 30 s <b>${Math.round(at(r.ret,30))}%</b></em><em>na 1 min <b>${Math.round(at(r.ret,60))}%</b></em></div>${curve(r.ret,r.duur,"hero")}<div class="rt-x"><span>0:00</span><span>${mmss(r.duur)}</span></div></div>`:""}
 ${story}
 <a class="knop" href="${r.detail}">Bekijk de volledige terugblik${pijl}</a></div>`;
})();

$("#campagnes").innerHTML=C.filter(c=>c.id!=="sinterklaas").map(c=>{
 const rs=c.reels,ss=c.stories,datums=[...rs.map(r=>r.datum),...ss.map(s=>s.datum)].sort();
 const per=datums[0]===datums[datums.length-1]?dat(datums[0]):`${dat(datums[0])} tot ${dat(datums[datums.length-1])}`;
 const tel=[["Weergaven",rv(rs,"views")+sv(ss)],["Bereik",rv(rs,"bereik")],...(zonder(rs)?[]:[["Netto interacties",rv(rs,"inter")]]),["Gedeeld",rv(rs,"gedeeld")],["Opgeslagen",rv(rs,"saves")],["Reacties",rv(rs,"reacties")]];
 const sub=ss.length?`Reels ${nf.format(rv(rs,"views"))} plus Stories ${nf.format(sv(ss))}, opgeteld`:"";
 const ex=c.story_extra?`<p class="noot">De Halloween-Stories hadden samen ${nf.format(c.story_extra.klikken)} klikken op links en ${nf.format(c.story_extra.antwoorden)} antwoorden (Meta Business Suite, ${dat(c.story_extra.stand)}). Die cijfers staan niet per Story in Business Suite.</p>`:"";
 return `<section class="pan sec camp" id="c-${c.id}"><div class="ch"><div><h2>${esc(c.naam)}</h2><p class="sub">${c.thema?esc(c.thema)+" · ":""}${per}</p></div>${c.detail?`<a class="knop" href="${c.detail}">Bekijk de volledige terugblik${pijl}</a>`:""}</div>
 <div class="ctot">${tel.map(([k,v],i)=>`<div class="${i===0?"w":""}"><span>${k}</span><b>${nf.format(v)}</b>${i===0&&sub?`<small>${sub}</small>`:""}</div>`).join("")}</div>
 <div class="reels">${rs.map(reelKaart).join("")}</div>
 ${ss.length?`<h3>Stories</h3><div class="stories">${ss.map(storyKaart).join("")}</div>${ex}`:""}</section>`}).join("");

const stGraph=Object.values(S).length;
$("#voet").textContent=`Reels uit Instagram en Meta Business Suite, stand ${dat(S.auto)}. Het WK-filmpje en het filmpje van februari staan op de laatste Instagram-meting (zie de datum bij de kaart). Stories uit Meta Business Suite. Kijkgedrag gemeten rond ${dat(S.ret)}.`;
})();
