
(() => {
(function(){
  if(CALM)return;
  var rows=document.querySelectorAll('#prices .prices-row');
  var sub=document.querySelector('#prices .prices-sub');
  var note=document.querySelector('#prices .prices-note');
  var btn=document.querySelector('#prices .btn');
  var photo=document.querySelector('#prices .prices-photo');
  var h2=document.querySelector('#prices h2');
  var tl=gsap.timeline({scrollTrigger:{trigger:'#prices',start:'top 78%',once:true}});
  tl.from(h2,{y:36,opacity:0,duration:.7,ease:'power3.out'})
    .from(sub,{y:24,opacity:0,duration:.5,ease:'power3.out'},'-=.35');
  rows.forEach(function(r,i){
    tl.from(r,{x:-40,opacity:0,duration:.55,ease:'power3.out'},'-=.28');
    tl.from(r.querySelector('.prices-val'),{scale:.7,opacity:0,duration:.35,ease:'back.out(2)'},'-=.18');
  });
  tl.from(note,{opacity:0,duration:.4},'-=.15')
    .from(btn,{y:20,opacity:0,duration:.5,ease:'power3.out'},'-=.2');
  gsap.to(photo,{yPercent:-55,scrollTrigger:{trigger:'#prices',start:'top bottom',end:'bottom top',scrub:true}});
  gsap.to('#prices .prices-grid',{yPercent:15,scrollTrigger:{trigger:'#prices',start:'top bottom',end:'bottom top',scrub:true}});
})();
})();
