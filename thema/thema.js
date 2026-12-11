/* Thema Opa & Oma: elke keer dat de pagina opent is hij licht (wit-bruin).
   De schakelaar wisselt alleen de weergave van dit moment, er wordt niets bewaard.
   Staat in de <head>, zonder defer: de klasse op <html> staat er dus voor de eerste verf, geen flits.
   Voorvertoning in donker: ?thema=donker.
   Na elke wissel: event "oo-thema" op document (detail.donker), app.js tekent dan de grafiek opnieuw. */
(function(){
"use strict";
var d=document,h=d.documentElement,knop=null;
var q=/[?&]thema=(donker|licht)(&|$)/.exec(location.search);
var donker=!!q&&q[1]==="donker";
function zet(){
 h.classList.toggle("donker",donker);
 var m=d.querySelector('meta[name="theme-color"]');
 if(!m&&d.head){m=d.createElement("meta");m.name="theme-color";d.head.appendChild(m)}
 if(m)m.content=donker?"#0a0a0c":"#FFFFFF";
 if(knop)knop.setAttribute("aria-pressed",donker?"true":"false")}
zet();
function wissel(naar){
 if(naar===donker)return;
 /* de sectie die bovenaan in beeld staat blijft op haar plek, ook als koppen in het andere thema iets hoger zijn */
 var anker=null,top=0,secs=d.querySelectorAll(".sec[id]");
 for(var i=0;i<secs.length;i++){var r=secs[i].getBoundingClientRect();if(r.bottom>80&&secs[i].offsetParent){anker=secs[i];top=r.top;break}}
 donker=naar;
 h.classList.add("thema-wissel");zet();
 if(anker&&window.scrollY>0){var dy=anker.getBoundingClientRect().top-top;if(dy){var sb=h.style.scrollBehavior;h.style.scrollBehavior="auto";window.scrollBy(0,dy);h.style.scrollBehavior=sb}}
 clearTimeout(wissel.t);wissel.t=setTimeout(function(){h.classList.remove("thema-wissel")},340);
 var ev;try{ev=new CustomEvent("oo-thema",{detail:{donker:donker}})}catch(e){ev=d.createEvent("Event");ev.initEvent("oo-thema",false,false)}
 d.dispatchEvent(ev)}
function bouw(){
 if(knop)return;
 knop=d.createElement("button");knop.type="button";knop.className="thema-knop";
 knop.setAttribute("aria-label","Donkere weergave");knop.title="Donkere weergave";
 knop.innerHTML='<span class="tk-spoor" aria-hidden="true"><span class="tk-knop"><svg class="tk-zon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/></svg><svg class="tk-maan" viewBox="0 0 24 24"><path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8z"/></svg></span></span>';
 knop.addEventListener("click",function(){wissel(!donker)});
 var kop=d.querySelector(".kop-in");
 if(!kop){knop.classList.add("los");d.body.appendChild(knop);zet();return}
 /* telefoon + knop "alle campagnes" in de kop: dan is er geen plek, de schakelaar gaat onder de pagina */
 var mq=window.matchMedia("(max-width:480px)");
 function plaats(){var onder=mq.matches&&!!kop.querySelector(".alle"),main=d.querySelector("main");
  if(onder&&main){if(knop.previousElementSibling!==main)main.parentNode.insertBefore(knop,main.nextSibling)}
  else if(knop.parentNode!==kop)kop.appendChild(knop);
  knop.classList.toggle("onder",onder&&!!main)}
 plaats();if(mq.addEventListener)mq.addEventListener("change",plaats);else if(mq.addListener)mq.addListener(plaats);
 zet()}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",bouw);else bouw();
window.OOThema={get donker(){return donker},zet:function(naar){wissel(naar==="donker"||naar===true)}};
})();
