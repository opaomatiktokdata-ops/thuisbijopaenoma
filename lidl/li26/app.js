(function(){
"use strict";
const D=window.BD,$=(s,e=document)=>e.querySelector(s);
const nf=new Intl.NumberFormat("nl-NL");
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const MND=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
const dat=iso=>{if(!iso)return"";const [y,m,d]=iso.split("-").map(Number);return d+" "+MND[m-1]+" "+y};
const mmss=t=>{t=Math.floor(t);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
const som=a=>a.reduce((s,x)=>s+(x||0),0);
const kv=(n,f)=>`var(--${n},${f})`;
const S=D.stand||{};
document.querySelectorAll("[data-stand]").forEach(e=>{const d=S[e.dataset.stand];if(d)e.textContent=dat(d)});
const C=D.campagnen,Q=C.find(c=>c.id==="q3").reels,R=C.flatMap(c=>c.reels);
document.querySelectorAll("[data-n]").forEach(e=>e.textContent=R.length);
const KC=["#3987e5","#9085e9","#ff7ab8","#35c28d","#e8a838","#d95926"].map((f,i)=>kv("kc-"+(i+1),f));
const rgba=(c,o)=>`color-mix(in srgb,${c} ${Math.round(o*100)}%,transparent)`;
const rv=(rs,k)=>som(rs.map(r=>r[k]));
/* "meta" = Instagram en Facebook samen: Instagram telt gekoppelde Facebook-weergaven al mee */
const KL={meta:["Instagram en Facebook",kv("k-ig","#ff7ab8")],instagram:["Instagram",kv("k-ig","#ff7ab8")],facebook:["Facebook",kv("k-fb","#6ea8ff")],tiktok:["TikTok",kv("k-tt","#35e0d0")],youtube:["YouTube",kv("k-yt","#ff6b5e")]};
const bar=a=>`<div class="kdelen">${a.map(([id,n])=>`<i style="flex:${n} 1 0;background:${KL[id][1]}" title="${KL[id][0]} ${nf.format(n)}"></i>`).join("")}</div>`;
const leg=a=>`<p class="kl">${a.map(([id,n])=>`<span><i style="background:${KL[id][1]}"></i>${KL[id][0]} <b>${nf.format(n)}</b></span>`).join("")}</p>`;
/* in het totaal worden losse Instagram- en Facebookcijfers bij "meta" opgeteld */
const samen=rs=>{const t={};rs.forEach(r=>r.kanalen.forEach(([id,n])=>{const x=id==="instagram"||id==="facebook"?"meta":id;t[x]=(t[x]||0)+n}));return Object.entries(t).sort((a,b)=>b[1]-a[1])};
const kp=[
 ["Weergaven",rv(Q,"views"),"alle video's en kanalen opgeteld",1],
 ["Interacties",rv(Q,"inter"),"likes, reacties, gedeeld en opgeslagen"],
 ["Reacties",rv(Q,"reacties"),"per video opgeteld"],
 ["Opgeslagen",rv(Q,"saves"),"niet elk kanaal geeft dit"]];
$("#kpis").innerHTML=kp.map(([k,v,sub,g],i)=>`<div class="kpi${g?" groot":""}" style="--gl:${rgba(KC[i],.26)}"><span>${k}</span><b>${nf.format(v)}</b><small class="ksub">${esc(sub)}</small>${g?bar(samen(Q)):""}</div>`).join("");
$("#tleg").innerHTML=leg(samen(Q));
$("#tsub").textContent=`${Q.length} video's`;
$("#tnoot").textContent="Bij de video's op de kanalen van Lidl telt Instagram de weergaven op Facebook mee, daarom staan die twee samen. TikTok rondt weergaven af. De mosselvideo staat sinds oktober ook op ons YouTube-kanaal, die weergaven zitten niet in dit totaal.";

const pijl='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg>';
function kaart(r){
 const k=r.kanalen.slice().sort((a,b)=>b[1]-a[1]);
 const st=[["Weergaven",r.views],["Interacties",r.inter],["Reacties",r.reacties],["Gedeeld",r.gedeeld],["Opgeslagen",r.saves]].filter(x=>x[1]!=null);
 const nw=r.detail?"":' target="_blank" rel="noopener"';
 const knop=r.detail?`<a class="knop" href="${r.detail}">Bekijk video en cijfers${pijl}</a>`:`<a class="knop los" href="${r.url}"${nw}>Bekijk op Instagram${pijl}</a>`;
 return `<article class="rk"><a class="thl" href="${r.detail||r.url}"${nw} aria-label="Bekijk ${esc(r.naam)}"><img class="th" src="${r.thumb}" alt="" loading="lazy"><span class="sp" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z"/></svg></span></a><div class="rb"><header><small>${dat(r.datum)} · ${mmss(r.duur)} min</small><h3>${esc(r.naam)}</h3><p>${esc(r.sub)}</p></header>
 <div class="st">${st.map(([n,v],i)=>`<div class="${i?"":"w"}"><span>${n}</span><b>${nf.format(v)}</b></div>`).join("")}</div>${bar(k)}${leg(k)}${knop}</div></article>`}
/* Q3 2026 staat bovenaan met de cijfers, daarna elk kwartaal apart, nieuwste eerst */
const kw=r=>"Q"+Math.ceil(+r.datum.slice(5,7)/3)+" "+r.datum.slice(0,4);
$("#q3reels").innerHTML=Q.map(kaart).join("");
const G=new Map();R.filter(r=>!Q.includes(r)).sort((a,b)=>b.datum.localeCompare(a.datum)).forEach(r=>{const k=kw(r);G.has(k)||G.set(k,[]);G.get(k).push(r)});
$("#campagnes").innerHTML=[...G].map(([k,rs])=>`<section class="pan sec camp" id="${k.replace(" ","-")}"><h2>${k}</h2><p class="sub">${rs.length} video${rs.length>1?"'s":""} · ${nf.format(rv(rs,"views"))} weergaven</p><div class="reels klein">${rs.map(kaart).join("")}</div></section>`).join("");
$("#voet").textContent=`Cijfers uit Instagram, Facebook, TikTok en YouTube, stand ${dat(S.auto)}.`;
})();
