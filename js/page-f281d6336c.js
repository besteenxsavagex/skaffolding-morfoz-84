
(() => {
(()=>{
  const q='#trust';
  const CALM=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const steps=document.querySelectorAll(q+' .trust-step');
  const panels=document.querySelectorAll(q+' .trust-panel');
  const prog=document.querySelector(q+' .trust-progress i');
  let active=0;

  function activate(i){
    if(i===active)return;
    steps[active]?.classList.remove('is-active');
    panels[active]?.classList.remove('is-active');
    active=i;
    steps[i]?.classList.add('is-active');
    panels[i]?.classList.add('is-active');
    if(prog)prog.style.transform=`scaleX(${(i+1)/steps.length})`;
  }

  steps.forEach(s=>{
    s.addEventListener('click',()=>activate(+s.dataset.i));
  });

  if(prog)prog.style.transform='scaleX(0.2)';

  if(typeof gsap==='undefined'||typeof ScrollTrigger==='undefined')return;
  if(CALM){
    document.querySelectorAll(q+' .trust-v line, '+q+' .trust-h line, '+q+' .trust-brace line').forEach(l=>l.style.strokeDashoffset='0');
    document.querySelectorAll(q+' .trust-d circle').forEach(c=>c.style.opacity='1');
    return;
  }

  const vLines=document.querySelectorAll(q+' .trust-v line');
  const hLines=document.querySelectorAll(q+' .trust-h line');
  const braces=document.querySelectorAll(q+' .trust-brace line');
  const nodes=document.querySelectorAll(q+' .trust-d circle');

  gsap.timeline({scrollTrigger:{trigger:q,start:'top 80%',end:'30% bottom',scrub:true}})
    .to(vLines,{strokeDashoffset:0,duration:2,stagger:.12,ease:'none'})
    .to(hLines,{strokeDashoffset:0,duration:1.5,stagger:.15,ease:'none'},'-=1.4')
    .to(braces,{strokeDashoffset:0,duration:1,stagger:.1,ease:'none'},'-=1')
    .to(nodes,{opacity:1,scale:1,duration:.3,stagger:.08,ease:'power2.out'},'-=.6');

  const title=document.querySelector(q+' .trust-title');
  const sub=document.querySelector(q+' .trust-sub');
  if(title){
    gsap.timeline({scrollTrigger:{trigger:q,start:'top 78%',toggleActions:'play none none none'}})
      .from(title,{y:50,opacity:0,duration:.8,ease:'power3.out'})
      .from(sub,{y:30,opacity:0,duration:.6,ease:'power2.out'},'-=.45');
  }

  steps.forEach((s,i)=>{
    gsap.from(s,{x:-30,opacity:0,duration:.5,ease:'power2.out',
      scrollTrigger:{trigger:s,start:'top 90%',toggleActions:'play none none none'},delay:i*.08});
  });

  const photos=document.querySelectorAll(q+' .trust-photo img');
  photos.forEach(img=>{
    gsap.fromTo(img,{yPercent:6},{yPercent:-6,ease:'none',
      scrollTrigger:{trigger:img.parentElement,start:'top bottom',end:'bottom top',scrub:true}});
  });
})();
})();
