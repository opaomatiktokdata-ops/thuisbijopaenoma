/* Sectie "Een jaar met Opa & Oma". Leest alle cijfers uit window.BD (data.js), zelf geen getallen. */
(function(){
var BD=window.BD||{},V=(BD.videos||[])[0],sec=document.getElementById("vervolg");
if(!V||!sec)return;
var nl=function(n){return Math.round(n).toLocaleString("nl-NL")};
var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var tot=0,kp=(V.kpis||[]).find(function(k){return k.k==="Weergaven"});if(kp)tot=kp.v;
var pk=(V.kpis||[]).find(function(k){return k.k==="Ten opzichte van de KPI"});
var pct=pk&&pk.pct&&pk.pct[0]?pk.pct[0][1]:0,kpiTxt=pk&&pk.pct&&pk.pct[0]?pk.pct[0][0]:"";
var nk=(V.tabel||[]).length;
var t=[];
if(tot)t.push('<div class="vt"><b>'+nl(tot)+'</b><span>weergaven, alle kanalen opgeteld</span></div>');
if(nk)t.push('<div class="vt"><b>'+nk+'</b><span>kanalen met eigen cijfers, kijkersbehoud en reacties</span></div>');
if(pct>=150)t.push('<div class="vt"><b>'+pct+'%</b><span>ten opzichte van de KPI '+esc(kpiTxt)+'</span></div>');
document.getElementById("vk-bewijs").innerHTML=t.join("");
/* echte reacties over het product, alleen als ze in data.js staan */
var C=(V.lijsten&&V.lijsten.alle)||[],zoek=["vla-flip","hartje van cacke"],q=[];
zoek.forEach(function(z){var r=C.find(function(c){return c.t&&c.t.indexOf(z)>-1});if(r)q.push(r)});
document.getElementById("vk-quotes").innerHTML=q.map(function(r){
 var nm={instagram:"Instagram",facebook:"Facebook",youtube:"YouTube",tiktok:"TikTok"}[r.p]||r.p;
 return '<blockquote><p>'+esc(r.t).replace(/\n/g,"<br>")+'</p><footer>'+nm+', '+r.l+' likes</footer></blockquote>'}).join("");
if(!q.length){var h=document.getElementById("vk-quotes");h.previousElementSibling.hidden=true;h.hidden=true}
/* pakketten: 4, 6, 12 (anker rechts). Elke kaart staat op zichzelf en toont alles wat bij dat pakket hoort. */
var CHK='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var B=["<b>Samen</b> kiezen we de producten en concepten","Opname, montage en ondertitels","Op <b>Instagram, Facebook, TikTok en YouTube</b>, met collab-uitnodiging","<b>Maximaal twee revisierondes</b> per video","<b>Terugblikpagina</b> met live resultaten","Melkunie mag de video's <b>organisch reposten</b>"];
var PK=[
 {k:"t4",n:4,naam:"Op Visite",zin:"Vier keer per jaar komt Melkunie op visite.",m:[1,4,7,10],plus:["<b>4 video's</b> en <b>4 stories</b>"].concat(B)},
 {k:"t6",n:6,naam:"Vaste Gast",zin:"Om de maand schuift Melkunie aan.",m:[0,2,4,6,8,10],van:"Op Visite",
  plus:["<b>6 video's</b> in plaats van 4, met <b>12 stories</b>, twee per video","<b>Geen betaalde samenwerking met andere merken</b> in melk, vla, yoghurt en kwark, 4 weken rond elke video"]},
 {k:"t12 top",n:12,naam:"Melkunie in Huis",zin:"Elke maand, een heel jaar ambassadeur.",m:[0,1,2,3,4,5,6,7,8,9,10,11],van:"Vaste Gast",
  plus:["<b>12 video's</b> in plaats van 6, met <b>24 stories</b>, twee per video","<b>Het hele jaar</b> geen betaalde samenwerking met andere merken in melk, vla, yoghurt en kwark"]}];
var kaarten='<div class="vkaarten">'+PK.map(function(p){var d="";for(var i=0;i<12;i++)d+='<i'+(p.m.indexOf(i)>-1?' class="aan"':'')+'></i>';
 return '<div class="vkaart '+p.k+'"><div class="vkop"><div class="vn"><span>'+p.n+'</span><em>video\'s</em></div><b class="vnaam">'+p.naam+'</b><p>'+p.zin+'</p><div class="vritme" aria-hidden="true">'+d+'</div></div>'+
  (p.van?'<p class="vvan"><span>Alles uit <b>'+p.van+'</b></span></p>':'')+(p.plus.length?'<ul class="vits">'+p.plus.map(function(x){return '<li>'+CHK+'<span>'+x+'</span></li>'}).join("")+'</ul>':'')+'</div>'}).join("")+'</div>';
var basis='<div class="vall"><h3>In elk pakket</h3><div class="vt"><div class="vti"><span class="vic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13 7l4 4"/></svg></span><strong>Samen kiezen we de producten en concepten</strong></div><div class="vti"><span class="vic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.3-4.4L4 8.5"/><path d="M4 4.5v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.4l1.7-1.9"/><path d="M20 19.5v-4h-4"/></svg></span><strong>Maximaal twee revisierondes per video</strong></div><div class="vti"><span class="vic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V4M4 20h16"/><path d="M8 15l4-4 3 3 5-6"/></svg></span><strong>Terugblikpagina met live resultaten per video, altijd bijgewerkt</strong></div><div class="vti"><span class="vic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="7" rx="2"/><rect x="14" y="4" width="7" height="7" rx="2"/><rect x="3" y="13" width="7" height="7" rx="2"/><rect x="14" y="13" width="7" height="7" rx="2"/></svg></span><strong>Instagram, Facebook, TikTok en YouTube</strong></div></div></div>';
var noot='<p class="vnoot"><sup>*</sup> Kaas, boter en room vallen daarbuiten, en in de gewone video\'s koken Opa en Oma met wat ze zelf in huis hebben.</p>';
document.getElementById("vk-stack").innerHTML=kaarten;
document.getElementById("vk-garantie").innerHTML='<b>Waarom nu</b><p>Filmen buigt mee met het leven van Opa en Oma. Daardoor zijn er ongeveer drie samenwerkingen per maand mogelijk, en de seizoensplekken zoals Kerst en Pasen zijn als eerste vol.</p>';
sec.hidden=false;
})();
