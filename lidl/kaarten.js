/* Kaarten onderaan elke Lidl-pagina: de video die je bekijkt in het midden, de vorige links en de volgende rechts.
   Zelfde beweging als de kaarten op de homepage van de OS (een veer, kaarten die in 3D omslaan).
   Zonder script blijven de drie gewone kaarten uit de pagina staan. */
(function(){
"use strict";
const K=[{"id": "an25-1", "naam": "Andijviestamppot", "datum": "2025-03-29", "thumb": "../li26/assets/thumbs/an.jpg"}, {"id": "li25-1", "naam": "Linzensoep", "datum": "2025-07-16", "thumb": "../li26/assets/thumbs/li.jpg"}, {"id": "bb25-1", "naam": "Barbecue", "datum": "2025-09-07", "thumb": "../li26/assets/thumbs/bb.jpg"}, {"id": "er25-1", "naam": "Erwtensoep", "datum": "2025-11-21", "thumb": "../li26/assets/thumbs/er.jpg"}, {"id": "km25-1", "naam": "Kerstmenu", "datum": "2025-12-24", "thumb": "../li26/assets/thumbs/km.jpg"}, {"id": "sp26-1", "naam": "Spruitjes", "datum": "2026-01-27", "thumb": "../li26/assets/thumbs/sp.jpg"}, {"id": "va26-1", "naam": "Valentijn", "datum": "2026-02-14", "thumb": "../li26/assets/thumbs/va.jpg"}, {"id": "pq26-1", "naam": "Paasquiche", "datum": "2026-04-07", "thumb": "../li26/assets/thumbs/pq.jpg"}, {"id": "as26-1", "naam": "Asperges met zalm", "datum": "2026-04-26", "thumb": "../li26/assets/thumbs/as.jpg"}, {"id": "rb26-1", "naam": "Rabarbercompote", "datum": "2026-05-16", "thumb": "../li26/assets/thumbs/rb.jpg"}, {"id": "zs26-1", "naam": "Zomerse zalmsalade", "datum": "2026-06-08", "thumb": "../li26/assets/thumbs/zs.jpg"}, {"id": "ms26-1", "naam": "Mosselen", "datum": "2026-07-04", "thumb": "../li26/assets/thumbs/ms.jpg"}, {"id": "mr26-1", "naam": "Reacties op de mosselen", "datum": "2026-07-24", "thumb": "../li26/assets/thumbs/mr.jpg", "label": "Bonusvideo"}, {"id": "av26-1", "naam": "AVG'tje met bonen", "datum": "2026-08-18", "thumb": "../li26/assets/thumbs/av.jpg"}, {"id": "kl26-1", "naam": "Kliekjesdag", "datum": "2026-09-07", "thumb": "../li26/assets/thumbs/kl.jpg"}, {"id": "ha26-1", "naam": "Hachee", "datum": "2026-10-09", "thumb": "../li26/assets/thumbs/ha.jpg"}, {"id": "kv26-1", "naam": "Kerst bij opa en oma", "datum": "2026-12-09", "thumb": "../li26/assets/thumbs/kv.jpg"}];
const sec=document.getElementById("meer"),oud=sec&&sec.querySelector(".kaarten");if(!oud)return;
const hier=location.pathname.split("/").filter(x=>x&&x!=="index.html").pop();let nu=K.findIndex(k=>k.id===hier);if(nu<0)return;
const RM=matchMedia("(prefers-reduced-motion: reduce)"),SMAL=matchMedia("(max-width:600px)");
const M="januari februari maart april mei juni juli augustus september oktober november december".split(" ");
const dat=s=>{const p=s.split("-");return +p[2]+" "+M[p[1]-1]+" "+p[0]};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const klem=(v,a,b)=>Math.max(a,Math.min(b,v)),N=K.length;
const pijl=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const wrap=document.createElement("div");wrap.className="flip";
wrap.innerHTML=`<div class="flip-v" role="group" aria-label="Video's van opa en oma met Lidl">${K.map((k,i)=>`<a class="flip-k" href="../${k.id}/" data-i="${i}" draggable="false"><img src="${k.thumb}" alt="" loading="${Math.abs(i-nu)<4?"eager":"lazy"}" draggable="false"><span class="flip-t"><small>${dat(k.datum)}</small><b>${esc(k.naam)}</b><em>${i===nu?"Deze video":(k.label?esc(k.label)+" · ":"")+"Bekijk"}</em></span></a>`).join("")}</div>
<div class="flip-b"><button type="button" data-r="-1" aria-label="Vorige video">${pijl("M14.5 6 8.5 12l6 6")}<span>Vorige</span></button><button type="button" data-r="1" aria-label="Volgende video"><span>Volgende</span>${pijl("M9.5 6l6 6-6 6")}</button></div>`;
oud.replaceWith(wrap);
sec.querySelector(".sub").textContent="Blader door alle video's van opa en oma met Lidl.";
const veld=wrap.querySelector(".flip-v"),A=[...wrap.querySelectorAll(".flip-k")],B=[...wrap.querySelectorAll(".flip-b button")];
let pos=nu,doel=nu,snel=0,raf=0,laatst=0,druk=null,blok=0,W=200,wt=0;
function plaats(d){
 const a=Math.abs(d),s=Math.sign(d),c=Math.min(a,1),sm=SMAL.matches;
 const x=s*(c*W*(sm?.82:.92)+Math.max(0,a-1)*W*(sm?.3:.5));
 if(RM.matches)return[`translateX(${x.toFixed(1)}px) scale(${(1-c*.12).toFixed(3)})`,a>2.5?0:1];
 const z=-(c*(sm?110:150)+Math.max(0,a-1)*100);
 return[`translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(-s*c*(sm?30:44)).toFixed(2)}deg)`,a>1.6?klem(1-(a-1.6)/1.2,0,1):1]}
function teken(){
 const m=klem(Math.round(pos),0,N-1);
 A.forEach((e,i)=>{const d=i-pos,[t,o]=plaats(d);e.style.transform=t;e.style.opacity=o.toFixed(3);e.style.visibility=o<.02?"hidden":"";e.style.zIndex=100-Math.round(Math.abs(d)*10);
  e.style.setProperty("--dof",(Math.min(Math.abs(d),2)*.2).toFixed(3));e.classList.toggle("mid",i===m);e.tabIndex=i===m?0:-1;e.setAttribute("aria-hidden",i===m?"false":"true")});
 B[0].disabled=doel<=0;B[1].disabled=doel>=N-1}
function stap(t){raf=0;const dt=klem((t-laatst)/1000,.001,.034);laatst=t;
 if(!druk||!druk.weg){if(RM.matches){pos=doel;snel=0}else{const k=150;snel+=(k*(doel-pos)-2*Math.sqrt(k)*.86*snel)*dt;pos+=snel*dt;if(Math.abs(doel-pos)<.001&&Math.abs(snel)<.01){pos=doel;snel=0}}}
 teken();if(pos!==doel&&!(druk&&druk.weg))ga();else if(!druk)klaar()}
function ga(){if(!raf){laatst=performance.now();raf=requestAnimationFrame(stap)}}
function naar(i){clearTimeout(wt);clearTimeout(rust);doel=klem(i,0,N-1);if(doel!==nu)haal(doel);ga()}
/* Liggen de kaarten stil op een andere video, dan wisselt de rest van de pagina mee zonder te herladen.
   De kaarten zelf worden niet aangeraakt en blijven op dezelfde plek in beeld. */
const pad=i=>new URL("../"+K[i].id+"/",location.href).href,gehaald={},WAS=document.querySelector(".kop .tt")&&document.querySelector("main .inhoud");
function haal(i){return gehaald[i]||(gehaald[i]=(async()=>{const u=pad(i),tekst=async x=>{const r=await fetch(x);if(!r.ok)throw r.status;return r.text()};
 const doc=new DOMParser().parseFromString(await tekst(u),"text/html"),s=n=>new URL([...doc.scripts].map(x=>x.getAttribute("src")||"").find(x=>x.startsWith(n)),u).href;
 const[data,app]=await Promise.all([tekst(s("data.js")),tekst(s("app.js"))]);
 const im=new Image();im.src=new URL(doc.querySelector("#v").getAttribute("poster"),u).href;await Promise.race([im.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
 return{doc,data,app}})().catch(e=>{delete gehaald[i];throw e}))}
let rust=0,ronde=0;
function klaar(){clearTimeout(rust);if(doel!==nu)rust=setTimeout(()=>wissel(doel,true),40)}
const delen=()=>[...document.querySelectorAll(".kop .tt,.kop .meta,main .kant,main .inhoud>:not(#meer)")];
const vaag=(els,van,naar,ms)=>RM.matches?Promise.resolve():Promise.all(els.map(e=>e.animate({opacity:[van,naar]},{duration:ms,easing:"ease-out",fill:naar?"none":"forwards"}).finished)).catch(()=>{});
async function wissel(i,push){const r=++ronde;if(!WAS){location.href=pad(i);return}
 let p;try{p=await haal(i)}catch(_){if(r===ronde)location.href=pad(i);return}
 if(r!==ronde||i!==doel)return;
 const oude=delen();await vaag(oude,1,0,150);
 if(r!==ronde||i!==doel){oude.forEach(e=>e.getAnimations().forEach(a=>a.cancel()));return}
 const y=veld.getBoundingClientRect().top,film=document.getElementById("v");if(film)film.pause();
 if(push){history.scrollRestoration="manual";history.pushState(null,"",pad(i));history.scrollRestoration="manual"}
 const d=p.doc,neem=e=>document.importNode(e,true),q=s=>document.querySelector(s);
 document.title=d.title;for(const s of[".kop .tt",".kop #nav",".kop .meta","main .kant"])q(s).replaceWith(neem(d.querySelector(s)));
 const inh=q("main .inhoud");let na=false;[...inh.children].forEach(e=>{if(e!==sec)e.remove()});
 [...d.querySelector("main .inhoud").children].forEach(e=>{if(e.id==="meer"){na=true;return}const n=neem(e);na?inh.append(n):inh.insertBefore(n,sec)});
 nu=i;A.forEach((e,j)=>e.querySelector("em").textContent=j===nu?"Deze video":(K[j].label?K[j].label+" · ":"")+"Bekijk");
 new Function(p.data)();new Function(p.app)();
 const st=window.BD.stand||{};document.querySelectorAll("[data-stand]").forEach(e=>{if(st[e.dataset.stand])e.textContent=dat(st[e.dataset.stand])});
 vast(y);teken();vaag(delen(),0,1,320)}
/* Houdt de kaarten op hun plek, ook als er boven nog iets van hoogte verandert. Stopt zodra iemand zelf scrolt. */
let los1=null;function vast(y){if(los1)los1();const zet=()=>{const d=veld.getBoundingClientRect().top-y;if(Math.abs(d)>.5)scrollBy({top:d,behavior:"instant"})};zet();
 const ro=new ResizeObserver(zet);ro.observe(sec.parentElement);const n=["wheel","touchmove","keydown"],t=setTimeout(()=>los1&&los1(),1500);
 los1=()=>{ro.disconnect();clearTimeout(t);n.forEach(x=>removeEventListener(x,los1));los1=null};n.forEach(x=>addEventListener(x,los1,{passive:true}))}
addEventListener("pagehide",()=>{history.scrollRestoration="auto"});
addEventListener("popstate",()=>{const h=location.pathname.split("/").filter(x=>x&&x!=="index.html").pop(),i=K.findIndex(k=>k.id===h);if(i<0||i===nu)return;clearTimeout(rust);doel=i;ga();wissel(i,false)});
wrap.querySelector(".flip-b").addEventListener("click",e=>{const b=e.target.closest("button");if(b)naar(doel+ +b.dataset.r)});
veld.addEventListener("click",e=>{const a=e.target.closest(".flip-k");if(!a)return;
 if(performance.now()-blok<350){e.preventDefault();return}
 const i=+a.dataset.i;if(e.metaKey||e.ctrlKey)return;
 if(i!==Math.round(pos)){e.preventDefault();naar(i)}else if(i!==nu){e.preventDefault();clearTimeout(rust);wissel(i,true)}else{e.preventDefault();scrollTo({top:0,behavior:RM.matches?"auto":"smooth"})}});
veld.addEventListener("keydown",e=>{const r={ArrowLeft:-1,ArrowRight:1}[e.key];if(!r)return;e.preventDefault();e.stopPropagation();naar(doel+r);A[doel].tabIndex=0;A[doel].focus({preventScroll:true})});
veld.addEventListener("pointerdown",e=>{if(e.button)return;clearTimeout(rust);druk={id:e.pointerId,x:e.clientX,y:e.clientY,pos,weg:false,s:[[performance.now(),e.clientX]]}});
veld.addEventListener("pointermove",e=>{if(!druk||e.pointerId!==druk.id)return;const dx=e.clientX-druk.x;
 if(!druk.weg){if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-druk.y))return;druk.weg=true;try{veld.setPointerCapture(e.pointerId)}catch(_){}}
 let p=druk.pos-dx/(W*.8);if(p<0)p*=.35;else if(p>N-1)p=N-1+(p-N+1)*.35;pos=p;druk.s.push([performance.now(),e.clientX]);if(druk.s.length>6)druk.s.shift();teken()});
function los(e){if(!druk||e.pointerId!==druk.id)return;const d=druk;druk=null;if(!d.weg){ga();return}blok=performance.now();
 const a=d.s[0],b=d.s[d.s.length-1],v=b[0]>a[0]?-(b[1]-a[1])/((b[0]-a[0])/1000)/(W*.8):0;snel=RM.matches?0:v;naar(Math.round(pos+v*.2))}
veld.addEventListener("pointerup",los);veld.addEventListener("pointercancel",los);
veld.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();clearTimeout(rust);pos=klem(pos+e.deltaX/(W*1.6),0,N-1);doel=Math.round(pos);snel=0;teken();clearTimeout(wt);wt=setTimeout(()=>naar(Math.round(pos)),130)},{passive:false});
function maat(){W=A[0].offsetWidth||200;teken()}
addEventListener("resize",maat);maat();
})();
