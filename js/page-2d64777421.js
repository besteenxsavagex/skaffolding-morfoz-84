
(() => {
/* ===== About section animations ===== */
(()=>{
if(CALM)return;
const tl=gsap.timeline({scrollTrigger:{trigger:'#about',start:'top 75%',toggleActions:'play none none none'}});
tl.from('#about .about-title',{y:40,opacity:0,duration:.7,ease:'power3.out'})
  .from('#about .about-lead',{y:30,opacity:0,duration:.6,ease:'power3.out'},'-=.35')
  .from('#about .about-card',{y:40,opacity:0,duration:.6,stagger:.12,ease:'power2.out'},'-=.3');

gsap.to('#about .about-pipes line',{strokeDashoffset:0,duration:1.6,stagger:.15,ease:'power2.inOut',
  scrollTrigger:{trigger:'#about',start:'top 80%',toggleActions:'play none none none'}});
gsap.to('#about .about-hlines line',{strokeDashoffset:0,duration:1.2,stagger:.1,delay:.4,ease:'power2.inOut',
  scrollTrigger:{trigger:'#about',start:'top 80%',toggleActions:'play none none none'}});
gsap.to('#about .about-nodes circle',{opacity:1,duration:.4,stagger:.1,delay:.8,ease:'power2.out',
  scrollTrigger:{trigger:'#about',start:'top 70%',toggleActions:'play none none none'}});

gsap.to('#about .about-scaffold-line .abl',{'--abl-o':0,duration:1.4,ease:'power2.inOut',
  scrollTrigger:{trigger:'#about .about-visual',start:'top 85%',toggleActions:'play none none none'}});
gsap.to('#about .about-scaffold-line .ab-frame line',{'--ab-o':0,duration:1,stagger:.04,ease:'power2.inOut',delay:.3,
  scrollTrigger:{trigger:'#about .about-visual',start:'top 85%',toggleActions:'play none none none'}});

gsap.to('#about .about-bg',{y:-60,ease:'none',
  scrollTrigger:{trigger:'#about',start:'top bottom',end:'bottom top',scrub:true}});
})();

/* ===== Form section animations ===== */
(()=>{
if(CALM)return;
const tl=gsap.timeline({scrollTrigger:{trigger:'#form',start:'top 75%',toggleActions:'play none none none'}});
tl.from('#form h2',{y:50,opacity:0,duration:.8,ease:'power3.out'})
  .from('#form .form-sub',{y:35,opacity:0,duration:.6,ease:'power3.out'},'-=.4')
  .from('#form .form-contacts',{y:25,opacity:0,duration:.5,ease:'power2.out'},'-=.3')
  .from('#form .form-card',{y:60,opacity:0,duration:.9,ease:'power3.out'},'-=.5');

gsap.fromTo('#form .fg-v line',{strokeDashoffset:1},{strokeDashoffset:0,duration:1.4,stagger:.08,ease:'power2.inOut',
  scrollTrigger:{trigger:'#form',start:'top 80%',toggleActions:'play none none none'}});
gsap.fromTo('#form .fg-h line',{strokeDashoffset:1},{strokeDashoffset:0,duration:1.1,stagger:.07,delay:.3,ease:'power2.inOut',
  scrollTrigger:{trigger:'#form',start:'top 80%',toggleActions:'play none none none'}});
gsap.fromTo('#form .fg-d line',{strokeDashoffset:1},{strokeDashoffset:0,duration:.9,stagger:.12,delay:.7,ease:'power2.inOut',
  scrollTrigger:{trigger:'#form',start:'top 80%',toggleActions:'play none none none'}});
gsap.fromTo('#form .fg-n circle',{scale:0,transformOrigin:'center center'},{scale:1,duration:.35,stagger:.06,delay:1,ease:'back.out(2.5)',
  scrollTrigger:{trigger:'#form',start:'top 80%',toggleActions:'play none none none'}});

gsap.fromTo('#form .fp',{strokeDashoffset:1},{strokeDashoffset:0,duration:1.2,stagger:.15,ease:'power2.inOut',
  scrollTrigger:{trigger:'#form',start:'top 70%',toggleActions:'play none none none'}});
gsap.fromTo('#form .fn',{scale:0,transformOrigin:'center center'},{scale:1,duration:.3,stagger:.1,delay:.8,ease:'back.out(3)',
  scrollTrigger:{trigger:'#form',start:'top 70%',toggleActions:'play none none none'}});

gsap.to('#form .form-grid',{y:-80,ease:'none',
  scrollTrigger:{trigger:'#form',start:'top bottom',end:'bottom top',scrub:true}});


})();
})();
