/* Alleen de retentiegrafiek in liquid glass (Ivar 04-12). Afgeleid van app-lg.js. */
/* Liquid glass voor de proefvariant. Per glaselement een eigen SVG-filter:
   feImage (verplaatsingskaart op maat van het element) + feDisplacementMap per kleurkanaal.
   De kaart buigt de achtergrond in een randzone naar binnen, zoals een bolle glasrand.
   Chrome ondersteunt backdrop-filter:url(#id); lukt dat niet, dan blijft de gewone blur uit style-lg.css staan. */
(function(){
"use strict";
const NS="http://www.w3.org/2000/svg",defs=document.querySelector("#lgdefs defs");if(!defs)return;
/* [selector, randbreedte px, sterkte, blur] */
const SOORT=[["#graf",22,2.0,2]];
const cache=new Map();let nr=0;
function kaart(w,h,r,bez){
 const s=Math.max(.25,Math.min(1,360/Math.max(w,h))),cw=Math.max(2,Math.round(w*s)),chh=Math.max(2,Math.round(h*s));
 const cv=document.createElement("canvas");cv.width=cw;cv.height=chh;const cx=cv.getContext("2d"),im=cx.createImageData(cw,chh),d=im.data;
 const hw=w/2,hh=h/2;r=Math.min(r,hw,hh);
 for(let y=0;y<chh;y++)for(let x=0;x<cw;x++){
  const px=(x+.5)/s-hw,py=(y+.5)/s-hh,qx=Math.abs(px)-(hw-r),qy=Math.abs(py)-(hh-r);
  let nx=0,ny=0,dist;
  if(qx>0&&qy>0){const l=Math.hypot(qx,qy)||1;dist=l-r;nx=qx/l*Math.sign(px);ny=qy/l*Math.sign(py)}
  else if(qx>qy){dist=qx-r;nx=Math.sign(px)}else{dist=qy-r;ny=Math.sign(py)}
  const diep=-dist;let m=0;
  if(diep<bez){const t=1-Math.max(0,diep)/bez;m=1-Math.sqrt(Math.max(0,1-t*t))}
  const i=(y*cw+x)*4;d[i]=128-127*nx*m;d[i+1]=128-127*ny*m;d[i+2]=128;d[i+3]=255}
 cx.putImageData(im,0,0);return cv.toDataURL("image/png")}
const el=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
function filter(w,h,r,bez,sterkte,blur){
 const key=[w,h,Math.round(r),bez,sterkte,blur].join("|");if(cache.has(key))return cache.get(key);
 const id="lg"+(++nr),f=el("filter",{id,x:0,y:0,width:w,height:h,filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse","color-interpolation-filters":"sRGB"});
 const img=el("feImage",{x:0,y:0,width:w,height:h,preserveAspectRatio:"none",result:"kaart"});
 img.setAttribute("href",kaart(w,h,r,bez));img.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",img.getAttribute("href"));f.appendChild(img);
 f.appendChild(el("feGaussianBlur",{in:"SourceGraphic",stdDeviation:blur,result:"zacht"}));
 const S=bez*sterkte,kan=[["r",1.12,"1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"],["g",1,"0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"],["b",.88,"0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"]];
 kan.forEach(([n,f2,m])=>{f.appendChild(el("feDisplacementMap",{in:"zacht",in2:"kaart",scale:(S*f2).toFixed(1),xChannelSelector:"R",yChannelSelector:"G",result:"d"+n}));f.appendChild(el("feColorMatrix",{in:"d"+n,type:"matrix",values:m,result:n}))});
 f.appendChild(el("feBlend",{in:"r",in2:"g",mode:"screen",result:"rg"}));
 f.appendChild(el("feBlend",{in:"rg",in2:"b",mode:"screen",result:"rgb"}));
 f.appendChild(el("feColorMatrix",{in:"rgb",type:"saturate",values:"1.35"}));
 defs.appendChild(f);cache.set(key,id);return id}
function zet(e,bez,sterkte,blur){
 const w=e.offsetWidth,h=e.offsetHeight;if(w<4||h<4)return;
 const cs=getComputedStyle(e),br=cs.borderTopLeftRadius;let r=parseFloat(br)||0;if(br.includes("%"))r=Math.min(w,h)*r/100;
 const b=Math.min(bez,Math.min(w,h)*.5);
 e.style.setProperty("--lgf",`url(#${filter(w,h,r,b,sterkte,blur)})`)}
function alles(){SOORT.forEach(([sel,bez,st,bl])=>document.querySelectorAll(sel).forEach(e=>zet(e,bez,st,bl)))}
/* werkt url() als backdrop-filter? zo niet: niets zetten, de blur blijft */
const proef=document.createElement("div");proef.style.cssText="backdrop-filter:url(#lgproef)";
if(!proef.style.backdropFilter){document.documentElement.classList.add("graf-terugval");return}
alles();
let t=0;const later=()=>{clearTimeout(t);t=setTimeout(alles,120)};
if("ResizeObserver" in window){const ro=new ResizeObserver(later);SOORT.forEach(([sel])=>document.querySelectorAll(sel).forEach(e=>ro.observe(e)))}
addEventListener("resize",later);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(later);
window.__lg={filters:()=>cache.size};
})();
