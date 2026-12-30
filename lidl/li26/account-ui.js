/* Accountstatistieken: alle getallen komen uit account.js (gemaakt uit accountcijfers.json). */
(function(){
"use strict";
const A=window.ACC;if(!A)return;
const $=s=>document.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const nf=new Intl.NumberFormat("nl-NL"),n1=new Intl.NumberFormat("nl-NL",{maximumFractionDigits:1});
const KL={tiktok:"var(--k-tt,#35e0d0)",instagram:"var(--k-ig,#ff7ab8)",facebook:"var(--k-fb,#6ea8ff)",youtube:"var(--k-yt,#ff6b5e)"};
const LFT=["var(--age-2,#3987e5)","var(--age-3,#35c28d)","var(--age-4,#e8a838)","var(--age-5,#d95926)"];
/* afgerond, want TikTok en YouTube geven zelf ook afgeronde getallen */
const rond=n=>n>=1e6?n1.format(n/1e6)+" mln":nf.format(Math.round(n/100)*100);
const kort=rond;
/* half naar even, net als in de PDF */
const even=p=>{const f=Math.floor(p),r=p-f;return Math.abs(r-.5)<1e-9?f+f%2:Math.round(p)};
const K=A.kanalen,aan=new Set(K.map(k=>k.id)),J=A.jaren,L=J.length-1;
const MET=[["weergaven","Weergaven"],["interacties","Interacties"],["profiel","Profielbezoeken"],["nieuw","Nieuwe volgers"],["kijktijd","Kijktijd"]];
let met="weergaven";
const som=a=>a.reduce((s,x)=>s+(x||0),0),act=()=>K.filter(k=>aan.has(k.id)),alle=()=>aan.size===K.length;
const wt=v=>v==null?"n.v.t.":met==="kijktijd"?v+" sec":rond(v);
const keer=(b,a)=>b/a<1.5?(b>=a?"+":"")+Math.round((b/a-1)*100)+"%":n1.format(b/a)+"×";
const groei=k=>A.groei_tekst[k.id]||keer(k.jaar[L],k.jaar[L-1])+" t.o.v. "+J[L-1];

$("#acc-kan").innerHTML=K.map(k=>`<button class="chip" type="button" data-k="${k.id}" aria-pressed="true" style="--c:${KL[k.id]}"><i></i>${k.naam}</button>`).join("");
$$("#acc-kan button").forEach(b=>b.onclick=()=>{const id=b.dataset.k;if(aan.has(id)){if(aan.size===1)return;aan.delete(id)}else aan.add(id);
 b.classList.toggle("uit",!aan.has(id));b.setAttribute("aria-pressed",aan.has(id));teken()});

/* vaste opmaak, daarna alleen breedtes en teksten bijwerken zodat balken rustig bewegen */
$("#acc-30").innerHTML=`<div class="acc-kop"><h3>Afgelopen 30 dagen</h3><p class="uitl" aria-live="polite" id="u30"></p></div><div class="keus" role="group" aria-label="Kies een cijfer">${MET.map(([m,n])=>`<button type="button" data-m="${m}" aria-pressed="${m===met}">${n}</button>`).join("")}</div>
<div class="bl">${K.map(k=>`<div class="br" data-k="${k.id}" style="--c:${KL[k.id]}"><span>${k.naam}</span><i></i><b></b></div>`).join("")}</div>`;
$$("#acc-30 .keus button").forEach(b=>b.onclick=()=>{met=b.dataset.m;$$("#acc-30 .keus button").forEach(x=>x.setAttribute("aria-pressed",x===b));teken()});

$("#acc-jaar").innerHTML=`<div class="acc-kop"><h3>Groei per jaar</h3><p class="uitl" aria-live="polite" id="uj"></p></div><div class="jg">${K.map(k=>`<div class="jk" data-k="${k.id}" style="--c:${KL[k.id]}"><div class="jb">${J.map((j,i)=>k.jaar[i]==null?`<span class="leeg"><em>–</em><small>${j}</small></span>`:`<button type="button" data-i="${i}" aria-label="${k.naam} ${j}, ${k.circa[i]?"ongeveer ":""}${rond(k.jaar[i])} weergaven"><em>${k.circa[i]?"±":""}${kort(k.jaar[i])}</em><i></i><small>${j}</small></button>`).join("")}</div><b>${k.naam}</b><span class="gr">${groei(k)}</span></div>`).join("")}</div>`;

$("#acc-doel").innerHTML=`<div class="acc-kop"><h3>Wie kijken er</h3><p class="uitl" aria-live="polite" id="ud"></p></div><p class="kl">${A.labels.map((l,i)=>`<span><i style="background:${LFT[i]}"></i>${l}</span>`).join("")}</p>
<div class="dl">${K.map(k=>`<div class="dr" data-k="${k.id}"><span>${k.naam}</span><div class="ds">${k.leeftijd.map((p,i)=>`<button type="button" data-i="${i}" style="--p:${p};--c:${LFT[i]}" aria-label="${k.naam}, ${A.labels[i]}, ${n1.format(p)} procent">${p>=8?even(p)+"%":""}</button>`).join("")}</div><b>${k.vrouw}%<small> vrouw</small></b></div>`).join("")}</div>`;

/* exacte waarde bij aanwijzen, tikken of met de tabtoets */
const van=e=>K.find(k=>k.id===e.closest("[data-k]").dataset.k);
function lees(sel,uit,tekst,leeg){$$(sel).forEach(e=>{const z=()=>{$$(sel).forEach(x=>x.classList.toggle("nu",x===e));$(uit).textContent=tekst(e)};
 e.addEventListener("pointerenter",z);e.addEventListener("focus",z);e.addEventListener("click",z)});$(uit).textContent=leeg}
lees(".jb button","#uj",e=>{const k=van(e),i=+e.dataset.i;return `${k.naam} ${J[i]} ${k.circa[i]?"±":""}${rond(k.jaar[i])} weergaven`},"Wijs een balk aan voor het aantal");
lees(".ds button","#ud",e=>{const k=van(e),i=+e.dataset.i;return `${k.naam} ${A.labels[i]} ${n1.format(k.leeftijd[i])}%`},"Wijs een vlak aan voor het precieze percentage");

function teken(){
 if(window.VerloopUI)VerloopUI.zet(act().map(k=>k.id));
 const a=act(),tj=som(a.map(k=>k.jaar[L])),tv=som(a.map(k=>k.jaar[L-1]));
 const een=a.length===1&&A.groei_tekst[a[0].id];
 const g=alle()?A.groei_totaal:een?een:tv?keer(tj,tv):"nieuw kanaal";
 const wie=alle()?"alle kanalen samen":a.map(k=>k.naam).join(", ");
 const kp=[["Weergaven in "+J[L],rond(tj),wie],["Groei",g,een?wie:"ten opzichte van "+J[L-1]],["Volgers",rond(som(a.map(k=>k.d30.volgers))),wie],["Gemiddeld per video","±"+nf.format(A.gem),"weergaven, alle kanalen samen"]];
 $("#acc-kpi").innerHTML=kp.map(([k,v,s],i)=>`<div class="kpi${i?"":" groot"}"><span>${k}</span><b>${v}</b><small class="ksub">${s}</small></div>`).join("");
 const mx=Math.max(...a.map(k=>k.d30[met]||0));
 $$("#acc-30 .br").forEach(e=>{const k=van(e),v=k.d30[met];e.classList.toggle("weg",!aan.has(k.id));e.querySelector("i").style.setProperty("--w",(v&&mx?Math.min(100,v/mx*100):0)+"%");e.querySelector("b").textContent=wt(v)});
 $("#u30").textContent=met==="kijktijd"?"gemiddeld per weergave":"samen "+rond(som(a.map(k=>k.d30[met])));
 const jm=Math.max(...a.flatMap(k=>k.jaar).map(x=>x||0));
 $$(".jk").forEach(e=>{const k=van(e);e.classList.toggle("weg",!aan.has(k.id));$$("button",e).forEach(b=>b.querySelector("i").style.setProperty("--h",Math.max(1,Math.min(100,k.jaar[+b.dataset.i]/jm*100))+"%"))});
 $$(".dr").forEach(e=>e.classList.toggle("weg",!aan.has(e.dataset.k)));
}
$("#acc-noot").textContent=`Afgelopen 30 dagen is ${A.periode}. ${A.jaar_noot?A.jaar_noot+". ":""}± betekent ongeveer. Cijfers uit ${A.bronnen}.`;
teken();
})();
