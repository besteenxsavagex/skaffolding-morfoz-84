

(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap) return;
  const me = document.currentScript, all = (q, r = document) => [...r.querySelectorAll(q)], fine = matchMedia('(hover: hover) and (pointer: fine)').matches, wide = innerWidth > 800;
  const start = () => {
    const pins = ScrollTrigger.getAll().map(t => t.pin).filter(Boolean);
    const busy = e => !!e.closest('[data-still]') || pins.some(p => p.contains(e)) || [e, e.parentElement, ...all('*', e).slice(0, 40)].some(x => x && gsap.getTweensOf(x).length) || getComputedStyle(e).animationName !== 'none';
    const size = e => e.getBoundingClientRect(), shown = e => { const r = size(e); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden'; };
    const below = e => size(e).top + scrollY > innerHeight * 0.92, taken = new Set(), mine = e => [...taken].some(t => t === e || t.contains(e));
    const sections = all('main > section, main > * > section, body > section'), first = sections[0];

    for (const h of all('main h2, main h3, section h2, section h3')) {
      if (taken.has(h) || !shown(h) || !below(h) || busy(h) || h.textContent.trim().length > 140 || h.closest('button,summary,a')) continue;
      taken.add(h);
      const s = new SplitText(h, { type: 'words', mask: 'words' });
      gsap.from(s.words, { yPercent: 115, rotate: 4, duration: 0.9, ease: 'power4.out', stagger: 0.055, scrollTrigger: { trigger: h, start: 'top 90%', once: true }, onComplete: () => s.revert() });
    }

    for (const box of all('main *')) {
      const kids = [...box.children].filter(k => shown(k) && !['SCRIPT', 'STYLE', 'OPTION', 'BR'].includes(k.tagName)), flow = getComputedStyle(box).display;
      if (kids.length < 3 || kids.length > 16 || !/grid|flex|block/.test(flow) || box.closest('svg,form,nav,header,footer,p,h1,h2,h3,select') || !kids.every(k => k.tagName === kids[0].tagName && getComputedStyle(k).position !== 'absolute') || size(kids[0]).height < 44) continue;
      const list = kids.filter(k => below(k) && !busy(k) && !mine(k) && !k.querySelector('section'));
      if (list.length < 3 || kids[0].tagName === 'SECTION') continue;
      list.forEach(k => taken.add(k));
      gsap.from(list, { y: 70, opacity: 0, rotationX: -14, transformPerspective: 900, transformOrigin: '50% 100%', duration: 0.95, ease: 'power3.out', stagger: 0.09, clearProps: 'transform,opacity', scrollTrigger: { trigger: box, start: 'top 86%', once: true } });

      if (fine) for (const k of list) if (k.closest('a') || k.querySelector('a[href],button')) tilt(k);
    }

    for (const p of all('main p, main blockquote, main ul, main dl, main form, main table')) if (shown(p) && below(p) && !mine(p) && !busy(p) && !p.closest('svg')) { taken.add(p); gsap.from(p, { y: 34, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: p, start: 'top 93%', once: true } }); }

    for (const i of all('main img, main picture > img, main video')) {
      const r = size(i);
      if (r.width < 140 || r.height < 110 || busy(i) || mine(i)) continue;
      taken.add(i);
      if (below(i)) gsap.fromTo(i, { clipPath: 'inset(14% 9% 14% 9% round 22px)', scale: 1.12 }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top 96%', end: 'top 35%', scrub: 0.6 } });
      else gsap.to(i, { scale: 1.14, yPercent: 5, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top top', end: 'bottom top', scrub: 0.6 } });
    }

    for (const svg of all('main svg')) {
      if (size(svg).width < 90 || busy(svg) || svg.closest('a,button')) continue;
      const lines = all('path,line,polyline,polygon,circle,ellipse,rect', svg).filter(e => { const c = getComputedStyle(e); return c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0 && c.strokeDasharray === 'none' && (c.fill === 'none' || e.tagName === 'line'); }).slice(0, 60);
      if (lines.length < 2 || !below(svg)) continue;
      lines.forEach(e => e.setAttribute('pathLength', '1'));
      gsap.fromTo(lines, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', stagger: 0.04, scrollTrigger: { trigger: svg, start: 'top 85%', end: 'top 30%', scrub: 0.8 } });
    }

    const counts = all('script:not([src])').some(s => s !== me && s.textContent.length < 40000 && /(textContent|innerText|innerHTML) ?=/.test(s.textContent));
    for (const e of all('main *')) {
      const t = counts || e.childElementCount ? '' : e.textContent.trim(), m = /^(\D{0,4})(\d{1,3}(?:[ , ]\d{3})+|\d+)(\D{0,8})$/.exec(t);
      if (!m || parseFloat(getComputedStyle(e).fontSize) < 26 || !below(e) || busy(e) || e.closest('svg,form,time')) continue;
      const to = Number(m[2].replace(/\D/g, '')), gap = /\D/.exec(m[2])?.[0] || '';
      if (to < 5 || (to > 1900 && to < 2100 && !gap)) continue;
      const o = { v: 0 }, put = () => { const s = String(Math.round(o.v)); e.textContent = m[1] + (gap ? s.replace(/\B(?=(\d{3})+$)/g, gap) : s) + m[3]; };
      ScrollTrigger.create({ trigger: e, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: put, onComplete: () => { e.textContent = t; } }) });
    }

    if (first && !pins.some(p => p.contains(first) || p === first)) {
      const parts = [...(all('h1', first)[0]?.parentElement?.children || [])].filter(e => shown(e) && !busy(e) && !e.querySelector('canvas,video') && getComputedStyle(e).position !== 'absolute').slice(0, 6);
      parts.forEach((e, n) => gsap.to(e, { y: -50 - n * 28, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: first, start: '35% top', end: 'bottom top', scrub: 0.4 } }));
    }

    const head = document.querySelector('body > header, header'), logo = head && (head.querySelector('[class*=logo i],[class*=brand i]') || head.querySelector('a svg,svg')?.parentElement || head.querySelector('a'));
    if (logo && !logo.closest('nav') && !busy(logo)) {
      const draw = logo.querySelector('svg'), bits = draw ? all('path,rect,circle,polygon,polyline,line,ellipse', draw).filter(e => !e.closest('defs,mask,clipPath')).slice(0, 14) : [];
      if (bits.length) {
        gsap.from(bits, { scale: 0.2, opacity: 0, rotate: -30, transformOrigin: '50% 50%', duration: 0.8, ease: 'back.out(2)', stagger: 0.07, clearProps: 'transform,opacity' });
        if (fine) logo.addEventListener('pointerenter', () => { if (!gsap.isTweening(bits[0])) gsap.fromTo(bits, { rotate: 0, scale: 1 }, { keyframes: [{ rotate: 14, scale: 1.16, duration: 0.18 }, { rotate: 0, scale: 1, duration: 0.55, ease: 'elastic.out(1,0.45)' }], transformOrigin: '50% 50%', stagger: 0.04, clearProps: 'transform' }); });
      } else if (logo.childElementCount === 0 && logo.textContent.trim().length < 24) {
        const t = new SplitText(logo, { type: 'chars' });
        gsap.from(t.chars, { yPercent: 110, opacity: 0, duration: 0.6, ease: 'back.out(2)', stagger: 0.03 });
        if (fine) logo.addEventListener('pointerenter', () => { if (!gsap.isTweening(t.chars[0])) gsap.to(t.chars, { keyframes: [{ yPercent: -22, duration: 0.15 }, { yPercent: 0, duration: 0.4, ease: 'bounce.out' }], stagger: 0.025 }); });
      }
      if (!logo.closest('a,button') && !logo.querySelector('a,button')) { logo.style.cursor = 'pointer'; logo.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' })); }
    }

    const ground = e => { const c = getComputedStyle(e).backgroundColor; return /rgba\(.*, 0\)|transparent/.test(c) ? '' : c; };
    sections.forEach((s, i) => {
      const last = sections[i - 1];
      if (!last || s.previousElementSibling !== last || s.closest('[data-still]') || [s, last].some(x => pins.some(p => p === x || p.contains(x) || x.contains(p)))) return;
      const c = getComputedStyle(s), pic = e => getComputedStyle(e).backgroundImage !== 'none' || all('img,video,canvas', e).some(x => size(x).width > innerWidth * 0.9 && size(x).height > 300) ? 'pic' + sections.indexOf(e) : '', a = pic(last) || ground(last) || ground(document.body), b = pic(s) || ground(s);
      if (!ground(s) || a === b || c.clipPath !== 'none' || c.marginTop !== '0px' || !['static', 'relative'].includes(c.position) || c.borderTopLeftRadius !== '0px' || [s, last].some(x => /polygon|path|ellipse/.test(getComputedStyle(x, '::before').clipPath + getComputedStyle(x, '::after').clipPath + getComputedStyle(x).clipPath))) return;
      const r = wide ? 64 : 32;
      s.style.marginTop = -r + 'px'; s.style.position = 'relative'; s.style.paddingTop = parseFloat(c.paddingTop) + r / 2 + 'px';
      last.style.paddingBottom = parseFloat(getComputedStyle(last).paddingBottom) + r + 'px';
      if (c.overflowX === 'visible') s.style.overflow = 'clip';
      gsap.fromTo(s, { borderTopLeftRadius: r, borderTopRightRadius: r }, { borderTopLeftRadius: 0, borderTopRightRadius: 0, ease: 'none', scrollTrigger: { trigger: s, start: 'top 60%', end: 'top top', scrub: true } });
    });

    const bar = document.createElement('div'), b = all('main .btn, main a[class*=btn], main button').map(x => getComputedStyle(x).backgroundColor).find(c => c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c));
    bar.setAttribute('aria-hidden', 'true');
    bar.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:3px;transform-origin:0 50%;transform:scaleX(0);z-index:2147483000;pointer-events:none;background:' + (b || 'currentColor');
    document.body.append(bar);
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    if (window.Motion) for (const e of all('.btn, a[class*=btn], button:not([disabled])')) {
      if (gsap.getTweensOf(e).length || !shown(e)) continue;
      const to = s => Motion.animate(e, { scale: s }, { type: 'spring', stiffness: 420, damping: 18 });
      if (fine) Motion.hover(e, () => { to(1.05); return () => to(1); });
      Motion.press(e, () => { to(0.95); return () => to(fine ? 1.05 : 1); });
    }
    function tilt(e) {
      const x = gsap.quickTo(e, 'rotationY', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(e, 'rotationX', { duration: 0.5, ease: 'power3' });
      e.addEventListener('pointermove', v => { const r = size(e); gsap.set(e, { transformPerspective: 900 }); x(((v.clientX - r.left) / r.width - 0.5) * 9); y((0.5 - (v.clientY - r.top) / r.height) * 9); });
      e.addEventListener('pointerleave', () => { x(0); y(0); });
    }

    if (wide) for (const e of all('main h2')) if (!busy(e) && below(e) && !mine(e.parentElement)) gsap.fromTo(e, { x: 24 }, { x: -24, ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
    ScrollTrigger.refresh();
  };
  const go = () => { try { start(); } catch (e) { console.warn('motion', e); } };
  const ready = () => (document.fonts?.ready || Promise.resolve()).then(() => setTimeout(go, 60));
  if (document.readyState === 'complete') ready(); else addEventListener('load', ready, { once: true });
})();
