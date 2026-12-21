
(() => {
const all = [...document.querySelectorAll('#assemble article')], wide = matchMedia('(min-width:900px)').matches;
const draw = (a, k) => { const ls = a.querySelectorAll('svg [pathLength]'); ls.forEach((l, i) => l.style.setProperty('--o', 1 - Math.max(0, Math.min(1, k * 1.6 - i / ls.length * 0.6)))); a.querySelector('svg').style.setProperty('--m', k > 0.75 ? 1 : 0); };
if (!CALM) {
  if (wide) ScrollTrigger.create({ trigger: '#assemble .track', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => { const v = Math.min(3.999, s.progress * 4), n = Math.floor(v); all.forEach((a, i) => a.classList.toggle('on', i === n)); draw(all[n], Math.max(0.45, (v - n) * 2)); } });
  else all.forEach(a => ScrollTrigger.create({ trigger: a, start: 'top 95%', end: 'top 45%', scrub: true, onUpdate: s => draw(a, Math.max(0.3, s.progress * 1.2)) }));
}
})();
