(function(){
"use strict";
const D=window.BD,$=(s,e=document)=>e.querySelector(s);
const nf=new Intl.NumberFormat("nl-NL");
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const MND=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
const dat=iso=>{if(!iso)return"";const [y,m,d]=iso.split("-").map(Number);return d+" "+MND[m-1]+" "+y};
const som=a=>a.reduce((s,x)=>s+(x||0),0);
const kv=(n,f)=>`var(--${n},${f})`;
const S=D.stand||{};
document.querySelectorAll("[data-stand]").forEach(e=>{const d=S[e.dataset.stand];if(d)e.textContent=dat(d)});
const C=D.campagnen,R=C.flatMap(c=>c.reels);
document.querySelectorAll("[data-n]").forEach(e=>e.textContent=R.length);
const rv=(rs,k)=>som(rs.map(r=>r[k]));
const KL={instagram:["Instagram",kv("k-ig","#ff7ab8")],facebook:["Facebook",kv("k-fb","#6ea8ff")],tiktok:["TikTok",kv("k-tt","#35e0d0")],youtube:["YouTube",kv("k-yt","#ff6b5e")]};
const bar=a=>`<div class="kdelen">${a.map(([id,n])=>`<i style="flex:${n} 1 0;background:${KL[id][1]}" title="${KL[id][0]} ${nf.format(n)}"></i>`).join("")}</div>`;
const leg=a=>`<p class="kl">${a.map(([id,n])=>`<span><i style="background:${KL[id][1]}"></i>${KL[id][0]} <b>${nf.format(n)}</b></span>`).join("")}</p>`;
/* vaste volgorde: TikTok, Instagram, Facebook, YouTube */
const samen=rs=>{const t={};rs.forEach(r=>r.kanalen.forEach(([id,n])=>{t[id]=(t[id]||0)+n}));return ["tiktok","instagram","facebook","youtube"].filter(id=>t[id]).map(id=>[id,t[id]])};
/* Alle video's op een scherm: nieuwste kwartaal eerst, elk kwartaal is in en uit te klappen */
const kw=r=>"Q"+Math.ceil(+r.datum.slice(5,7)/3)+" "+r.datum.slice(0,4);
const G=new Map();R.slice().sort((a,b)=>b.datum.localeCompare(a.datum)).forEach(r=>{const k=kw(r);G.has(k)||G.set(k,[]);G.get(k).push(r)});
const kaart=r=>`<a class="vk" href="${r.detail}" title="${esc(r.sub)}"><span class="vt"><img src="${r.thumb}" alt="" loading="lazy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg></span><span class="vb"><time datetime="${r.datum}">${dat(r.datum)}</time><b class="vn">${esc(r.naam)}</b>${r.label?`<em class="lab">${esc(r.label)}</em>`:""}<span class="vc"><b>${nf.format(r.views)}</b> weergaven</span><span class="vi">${nf.format(r.inter)} interacties</span>${bar(samen([r]))}</span></a>`;
const smal=matchMedia("(max-width:700px)").matches;
$("#kwartalen").innerHTML=[...G].map(([k,rs],i)=>{const id=k.replace(" ","-"),open=!smal||i<2;
 return `<section class="pan kwart${open?"":" dicht"}" id="${id}" style="--n:${rs.length}"><h2><button type="button" aria-expanded="${open}" aria-controls="${id}-v"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg><span>${k}</span><small>${rs.length} video${rs.length>1?"'s":""} · <b>${nf.format(rv(rs,"views"))}</b> weergaven<i> · <b>${nf.format(rv(rs,"inter"))}</b> interacties</i></small></button></h2><div class="kv-u" id="${id}-v"${open?"":" inert"}><div><div class="vks">${rs.map(kaart).join("")}</div></div></div></section>`}).join("");
$("#kwartalen").addEventListener("click",e=>{const b=e.target.closest("h2 button");if(!b)return;const s=b.closest(".kwart"),dicht=s.classList.toggle("dicht");b.setAttribute("aria-expanded",!dicht);s.querySelector(".kv-u").inert=dicht});
/* Totalen van alle video's samen */
const TV=rv(R,"views"),TI=rv(R,"inter");
$("#totaal").innerHTML=`<div class="kpi groot tk"><span>Totaal aantal weergaven</span><b>${nf.format(TV)}</b>${bar(samen(R))}${leg(samen(R))}</div>`+[["Video's",R.length,"samen gemaakt"],["Interacties",TI,"likes, reacties, gedeeld en opgeslagen"],["Reacties",rv(R,"reacties"),"onder alle video's samen"],["Gemiddeld per video",Math.round(TV/R.length),"weergaven"]].map(([k,n,s])=>`<div class="kpi"><span>${k}</span><b>${nf.format(n)}</b><small class="ksub">${s}</small></div>`).join("");
$("#tnoot").textContent="TikTok rondt weergaven af, bij Hachee zijn ook Instagram en Facebook afgerond. De mosselvideo staat sinds oktober ook op ons YouTube-kanaal, die weergaven zitten niet in Q3.";
$("#voet").textContent=`Cijfers uit Instagram, Facebook, TikTok en YouTube, stand ${dat(S.auto)}.`;
})();

/* kop: het onderdeel dat in beeld is krijgt de gekozen kleur */
(function(){
const ks=[...document.querySelectorAll("#nav a")],acc=document.getElementById("account");if(!acc||ks.length<2)return;
let bezig=0;
const zet=()=>{bezig=0;const i=acc.getBoundingClientRect().top<innerHeight*.45?1:0;
 ks.forEach((a,n)=>{a.classList.toggle("aan",n===i);n===i?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current")})};
const plan=()=>{if(!bezig)bezig=requestAnimationFrame(zet)};
addEventListener("scroll",plan,{passive:true});addEventListener("resize",plan);addEventListener("load",plan);zet();
})();
