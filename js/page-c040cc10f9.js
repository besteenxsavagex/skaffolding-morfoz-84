
(() => {
LESA('#hero');
const head = document.querySelector('.site-header'), fill = head.querySelector('.tiers i');
const links = [...head.querySelectorAll('.site-nav a[href^="#"]:not(.btn)')];
const onScroll = () => {
  const all = document.documentElement.scrollHeight - innerHeight;
  head.classList.toggle('compact', scrollY > 40);
  fill.style.transform = `scaleX(${all > 0 ? scrollY / all : 0})`;
  let now = null;
  for (const a of links) { const s = document.querySelector(a.hash); if (s && s.getBoundingClientRect().top < innerHeight * 0.4) now = a; }
  links.forEach(a => a.classList.toggle('here', a === now));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
head.querySelectorAll('.site-nav a').forEach(a => a.addEventListener('click', () => { document.getElementById('nav-toggle').checked = false; }));
document.addEventListener('pointermove', e => {
  const b = e.target.closest && e.target.closest('.btn');
  document.querySelectorAll('.btn[data-near]').forEach(x => { if (x !== b) { x.removeAttribute('data-near'); x.style.translate = ''; } });
  if (!b || CALM || e.pointerType === 'touch') return;
  const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  b.dataset.near = 1;
  b.style.setProperty('--x', x + 'px');
  b.style.setProperty('--y', y + 'px');
  b.style.translate = `${(x / r.width - 0.5) * 10}px ${(y / r.height - 0.5) * 8}px`;
}, { passive: true });
if (!CALM) {
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#hero .track', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
  tl.to('#hero .intro', { autoAlpha: 0, y: -50, duration: 0.5 }, 0.5).to('#hero .hint', { autoAlpha: 0, duration: 0.2 }, 0.1);
  document.querySelectorAll('#hero .notes li').forEach((li, i) => {
    tl.fromTo(li, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 1.1 + i);
    if (i < 2) tl.to(li, { autoAlpha: 0, y: -50, duration: 0.3 }, 1.8 + i);
  });
  tl.to({}, { duration: 0.6 });
}
})();
