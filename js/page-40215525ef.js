
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!CALM) { const lenis = new Lenis(); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
