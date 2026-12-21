
(() => {
(()=>{
const sec=document.getElementById('delivery');
if(!sec)return;
const roads=sec.querySelectorAll('.dl-road');
const mkad=sec.querySelector('.dl-mkad');
const cities=sec.querySelectorAll('.dl-city');
const origin=sec.querySelector('.dl-origin');
const dot=sec.querySelector('.dl-city-dot');
const truck=sec.querySelector('.dl-truck');
const tpath=document.getElementById('dl-truck-path');
const steps=sec.querySelectorAll('.dl-step');
const nums=sec.querySelectorAll('.dl-num');
const lead=sec.querySelector('.dl-lead');
const h2=sec.querySelector('h2');
const mapWrap=sec.querySelector('.dl-map-wrap');

if(CALM)return;

roads.forEach(r=>{const l=r.getTotalLength();gsap.set(r,{strokeDasharray:l,strokeDashoffset:l})});
gsap.set(mkad,{opacity:0});
gsap.utils.toArray('.dl-city').forEach(g=>{const c=g.querySelector('circle');gsap.set(g,{svgOrigin:(c.getAttribute('cx')||200)+' '+(c.getAttribute('cy')||200),smoothOrigin:false,opacity:0,scale:0})});
gsap.set(origin,{svgOrigin:'299 101',smoothOrigin:false,opacity:0,scale:0});
gsap.set(dot,{scale:0,transformOrigin:'center',transformBox:'fill-box'});
gsap.set([h2,lead],{opacity:0,y:40});
gsap.set(steps,{opacity:0,x:-50});
gsap.set(nums,{scale:0,transformOrigin:'center'});
gsap.set(mapWrap,{opacity:0,scale:.92});

const pathLen=tpath.getTotalLength();
const truckProxy={t:0};

const tl=gsap.timeline({scrollTrigger:{trigger:sec,start:'top 70%',end:'bottom 30%',toggleActions:'play none none none'}});

tl.to(h2,{opacity:1,y:0,duration:.7,ease:'power3.out'})
  .to(lead,{opacity:1,y:0,duration:.6,ease:'power3.out'},'-=.4')
  .to(mapWrap,{opacity:1,scale:1,duration:.8,ease:'power2.out'},'-=.5')
  .to(dot,{scale:1,duration:.5,ease:'back.out(2.5)'},'-=.4')
  .to(roads,{strokeDashoffset:0,duration:1,stagger:.04,ease:'power2.inOut'},'-=.3')
  .to(mkad,{opacity:1,duration:.7},'-=.7')
  .to(cities,{opacity:1,scale:1,duration:.45,stagger:.09,ease:'back.out(2)'},'-=.5')
  .to(origin,{opacity:1,scale:1,duration:.6,ease:'back.out(3)'},'-=.2')
  .to(steps,{opacity:1,x:0,duration:.7,stagger:.18,ease:'power3.out'},.2)
  .to(nums,{scale:1,duration:.4,stagger:.18,ease:'back.out(3)'},.3)
  .to(truck,{opacity:1,duration:.2},'-=.3')
  .to(truckProxy,{t:1,duration:2,ease:'power1.inOut',onUpdate(){
    const pt=tpath.getPointAtLength(truckProxy.t*pathLen);
    const pt2=tpath.getPointAtLength(Math.min(truckProxy.t*pathLen+1,pathLen));
    const ang=Math.atan2(pt2.y-pt.y,pt2.x-pt.x)*180/Math.PI;
    truck.setAttribute('transform','translate('+pt.x+','+pt.y+') rotate('+ang+')');
  }},'-=.2');

if(typeof FX!=='undefined'){
  FX.aurora('#delivery',['#1E2328','#2a3038','#E85D04']);
}
})();
})();
