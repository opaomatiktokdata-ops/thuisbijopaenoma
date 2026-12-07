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

const R=D.reels,ST=D.stories;
const rv=k=>som(R.map(r=>r[k])),sv=som(ST.map(s=>s.views));
const KC=["#3987e5","#9085e9","#ff7ab8","#35c28d","#e8a838","#d95926"];
const rgba=(h,o)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${o})`;
$("#tsub").textContent=`Drie Reels en vier Stories uit de campagnes van Halloween en Sinterklaas, stand ${dat(S.auto)}.`;
const kp=[
 ["Weergaven",rv("views")+sv,`Reels ${nf.format(rv("views"))} plus Stories ${nf.format(sv)}, opgeteld`,1],
 ["Bereik",rv("bereik"),"Reels, per Reel opgeteld"],
 ["Netto interacties",rv("inter"),"Reels, per Reel opgeteld"],
 ["Gedeeld",rv("gedeeld"),"Reels, per Reel opgeteld"],
 ["Opgeslagen",rv("saves"),"Reels, per Reel opgeteld"],
 ["Reacties",rv("reacties"),"Reels, per Reel opgeteld"]];
$("#kpis").innerHTML=kp.map(([k,v,sub,g],i)=>{const c=KC[i];return `<div class="kpi${g?" groot":""}" style="--gl:${rgba(c,.26)}"><span>${k}</span><b>${nf.format(v)}</b><small class="ksub">${esc(sub)}</small></div>`}).join("");
$("#tnoot").textContent="Alle totalen zijn een optelling van de cijfers hieronder. Bereik is per Reel opgeteld, dus een account dat meer dan een Reel zag telt meerdere keren mee.";

function curve(a,dur){if(!a||a.length<2)return"";const w=300,h=64,mx=100;const pts=a.map(([t,p])=>[t/dur*w,h-2-p/mx*(h-6)]);
 const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g${dur|0}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff7ab8" stop-opacity=".4"/><stop offset="1" stop-color="#ff7ab8" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#g${dur|0})"/><path d="${d}" fill="none" stroke="#ff7ab8" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`}
const at=(a,t)=>{let b=a[0];for(const x of a){if(x[0]<=t)b=x;else break}return b[1]};
$("#reelrij").innerHTML=R.map(r=>{
 const st=[["Weergaven",r.views],["Bereik",r.bereik],["Netto interacties",r.inter],["Gedeeld",r.gedeeld],["Opgeslagen",r.saves],["Reacties",r.reacties]];
 const ret=r.ret?`<div class="rt"><div class="rt-k"><span>Kijkers die blijven kijken</span><em>na 3 s <b>${Math.round(at(r.ret,3))}%</b></em><em>na 30 s <b>${Math.round(at(r.ret,30))}%</b></em></div>${curve(r.ret,r.duur)}<div class="rt-x"><span>0:00</span><span>${mmss(r.duur)}</span></div></div>`:"";
 const kt=r.kijktijd?`<span class="kt">Gemiddelde kijktijd <b>${esc(r.kijktijd)}</b></span>`:"";
 const knop=r.detail?`<a class="knop" href="${r.detail}">Bekijk de volledige terugblik<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg></a>`:`<a class="knop los" href="${r.url}" target="_blank" rel="noopener">Bekijk op Instagram<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg></a>`;
 return `<article class="rk"><img class="th" src="${r.thumb}" alt="" loading="lazy"><div class="rb"><header><small>${dat(r.datum)} · ${mmss(r.duur)} min</small><h3>${esc(r.naam)}</h3><p>${esc(r.sub)}</p></header>
 <div class="st">${st.map(([k,v],i)=>`<div class="${i===0?"w":""}"><span>${k}</span><b>${num(v)}</b></div>`).join("")}</div>${kt}${ret}${knop}</div></article>`}).join("");

$("#storyrij").innerHTML=ST.map(s=>{
 const extra=[["Bereik",s.bereik],["Reacties",s.reacties],["Gedeeld",s.gedeeld],["Stickertikken",s.sticker]].filter(x=>x[1]!=null);
 return `<article class="sk2"><span class="bdg">Story · ${esc(s.campagne)}</span><h3>${esc(s.naam)}</h3><small>${dat(s.datum)}</small><div class="sv"><span>Weergaven</span><b>${nf.format(s.views)}</b></div>${extra.length?`<div class="sx">${extra.map(([k,v])=>`<div><span>${k}</span><b>${nf.format(v)}</b></div>`).join("")}</div>`:""}</article>`}).join("");
const E=D.story_extra;
$("#snoot").textContent=`De drie Halloween-Stories hadden samen ${nf.format(E.klikken)} klikken op links en ${nf.format(E.antwoorden)} antwoorden (Meta Business Suite, ${dat(E.stand)}). Die cijfers staan niet per Story in Business Suite.`;
$("#voet").textContent=`Reels uit Instagram en Meta Business Suite, stand ${dat(S.auto)}. Stories uit Meta Business Suite, Halloween van ${dat(D.stand.story_halloween)} en Sinterklaas van ${dat(D.stand.story_sinterklaas)}. Kijkgedrag gemeten op ${dat(S.ret)}.`;
})();
