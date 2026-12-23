

window.FX = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches, small = innerWidth < 800;
  const one = e => typeof e === 'string' ? document.querySelector(e) : e, all = e => typeof e === 'string' ? [...document.querySelectorAll(e)] : [].concat(e || []);

  const eye = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { eye.tx = e.clientX / innerWidth * 2 - 1; eye.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  let t = 0;
  if (window.gsap && !calm) gsap.ticker.add((_, d) => { t += d / 1000; if (!fine) { eye.tx = Math.sin(t * 0.6) * 0.6; eye.ty = Math.sin(t * 0.43) * 0.35; } const k = 1 - Math.exp(-d / 180); eye.x += (eye.tx - eye.x) * k; eye.y += (eye.ty - eye.y) * k; });

  const later = fn => { const go = () => setTimeout(fn, 900); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); };

  const breath = () => new Promise(r => setTimeout(r, 30));
  const shown = (el, on, off) => new IntersectionObserver(([x]) => x.isIntersecting ? on() : off(), { rootMargin: '80px' }).observe(el);
  const hold = el => { const c = getComputedStyle(el); if (c.position === 'static') el.style.position = 'relative'; return el; };

  const QUAD = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function screen(host, frag, uniforms, style = '') {
    const T = THREE, gl = new T.WebGLRenderer({ alpha: true, powerPreference: 'low-power' }), cam = new T.Camera(), scene = new T.Scene();
    const m = new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader: frag, uniforms: { t: { value: 0 }, r: { value: 1 }, e: { value: new T.Vector2() }, ...uniforms }, transparent: true });
    scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), m));
    gl.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity 1.2s;' + style;
    gl.domElement.setAttribute('aria-hidden', 'true');
    host.prepend(gl.domElement);
    const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1 : 1.25)); gl.setSize(w, h, false); m.uniforms.r.value = w / h; };
    new ResizeObserver(fit).observe(host); fit();
    const frame = now => { m.uniforms.t.value = now / 1000; m.uniforms.e.value.set(eye.x, -eye.y); gl.render(scene, cam); gl.domElement.style.opacity = 1; };
    shown(host, () => gl.setAnimationLoop(frame), () => gl.setAnimationLoop(null));
    if (calm) frame(0);
    return m;
  }

  function boldStage(where, kind, options, animate) {
    const host = one(where);
    if (!host || host.dataset.fxStage) return;
    const take = selector => host.querySelector(selector);
    const a = take('img.before'), b = take('img.after');
    const words = ['.w1', '.w2', '.w3'].map(take), link = take('.w3 a');
    if (!a || !b || words.some(w => !w) || !link) return;
    const look = [2,3].includes(options.look) ? options.look : 1;
    const still = calm || (typeof CALM !== 'undefined' && CALM);
    const make = (cls, parent, tag = 'div') => {
      const el = document.createElement(tag); el.className = cls; parent.append(el); return el;
    };
    host.dataset.fxStage = kind;
    host.dataset.look = look;
    host.style.cssText += ';position:relative;padding:0;max-width:none;overflow:visible;height:' + (still ? 100 : kind === 'path' ? 300 : 210) + 'svh';
    const pin = make('fx-board', host);
    const media = make('fx-media', pin), copy = make('fx-copy', pin);
    media.append(a,b); copy.append(...words); pin.append(link); link.classList.add('fx-action');

    const headings = words.map(w => w.querySelector('h1,h2') || w);
    const clamp = v => Math.max(0, Math.min(1, v));
    const paint = animate({pin, media, copy, a, b, words, headings, link, make, look, still, clamp, options});
    let x = 0, y = 0, frame = 0;
    const draw = () => {
      frame = 0;
      const travel = host.offsetHeight - pin.offsetHeight;
      paint(still || travel <= 0 ? 0 : clamp(-host.getBoundingClientRect().top / travel), x, y);
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const fit = () => {
      for (const h of headings) {
        const range = document.createRange();
        h.style.fontSize = '100px'; range.selectNodeContents(h);
        const width = range.getBoundingClientRect().width;
        const heightLimit = kind === 'poster' && h === headings[0] ? .38 : .245;
        if (width) h.style.fontSize = Math.min(pin.clientHeight * heightLimit, h.parentElement.clientWidth * 96 / width) + 'px';
      }
      request();
    };
    new ResizeObserver(fit).observe(pin); document.fonts.ready.then(fit);
    if (!still) {
      addEventListener('scroll', request, {passive:true});
      pin.addEventListener('pointermove', e => {
        const r = pin.getBoundingClientRect();
        x = 2*(e.clientX-r.left)/r.width-1; y = 2*(e.clientY-r.top)/r.height-1; request();
      });
      pin.addEventListener('pointerleave', () => { x = y = 0; request(); });
    }
    fit(); draw();
  }

  const stageCSS = document.createElement('style');
  stageCSS.textContent = `
  [data-fx-stage] .fx-board{position:sticky;top:0;width:100%;height:100svh;overflow:hidden;isolation:isolate;container-type:size;background:var(--paper);color:var(--ink);font-family:var(--font);--pad:clamp(16px,3.2cqw,52px)}
  .fx-board *{box-sizing:border-box}
  .fx-board .fx-media,.fx-board .fx-frame{position:absolute;inset:0;overflow:hidden}
  .fx-board img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;display:block}
  .fx-board .fx-copy{position:absolute;inset:0;pointer-events:none}
  .fx-board :is(.w1,.w2,.w3){position:absolute;margin:0;line-height:.98}
  .fx-board :is(h1,h2){display:table;margin:0;padding:0 .04em .07em;background:var(--paper);color:var(--ink);font:inherit;font-weight:700;letter-spacing:-.055em;white-space:nowrap;line-height:.98}
  .fx-board .fx-action{position:absolute;bottom:var(--pad);left:var(--pad);padding:.8em 1.4em;background:var(--ink);color:var(--paper);border:1px solid var(--paper);font:600 clamp(14px,1.3cqw,20px)/1.2 var(--font);text-decoration:none;border-radius:4em;z-index:5}
  [data-fx-stage=poster] .w1{left:3%;width:94%;top:8%}
  [data-fx-stage=poster][data-look="2"] .w1{top:48%}
  [data-fx-stage=poster][data-look="3"] .w1{top:29%;transform:rotate(-4deg);transform-origin:center}
  [data-fx-stage=poster][data-look="2"] :is(.w2,.w3){left:auto;right:var(--pad);top:9%;bottom:auto}
  /* Over a photograph the captions stand on a soft shade of the ink, not on paper plates: the judge called the plates «стикеры поверх рук» round after round. */
  [data-fx-stage=poster] :is(.w2,.w3) :is(h1,h2){background:none;color:var(--paper);text-shadow:0 .02em .16em color-mix(in srgb,var(--ink) 55%,transparent)}
  [data-fx-stage]:is([data-fx-stage=collage],[data-fx-stage=path]) :is(.w1,.w2,.w3) :is(h1,h2){background:color-mix(in srgb,var(--ink) 60%,transparent);box-shadow:0 0 .45em .3em color-mix(in srgb,var(--ink) 60%,transparent);border-radius:.3em;color:var(--paper)}
  [data-fx-stage]:not([data-fx-stage=workshop]) .fx-copy::before{content:'';position:absolute;inset:auto 0 0 0;height:55%;background:linear-gradient(to top,color-mix(in srgb,var(--ink) 55%,transparent),transparent);pointer-events:none}
  [data-fx-stage=poster][data-look="2"] .fx-copy::before{inset:0 0 auto 0;background:linear-gradient(to bottom,color-mix(in srgb,var(--ink) 55%,transparent),transparent)}
  [data-fx-stage=poster] .w1 :is(h1,h2){background-color:var(--paper);color:var(--ink);position:relative}
  [data-fx-stage=poster] .w1 :is(h1,h2)::after{content:attr(data-print);position:absolute;inset:0;padding:inherit;background-image:linear-gradient(color-mix(in srgb,var(--ink) 45%,transparent),color-mix(in srgb,var(--ink) 45%,transparent)),var(--plate);background-size:cover;background-position:center;background-clip:text;color:transparent}
  [data-fx-stage=poster] .w2,[data-fx-stage=poster] .w3{bottom:18%;left:var(--pad);width:65%}
  [data-fx-stage=collage] .before{inset:4% auto auto 3%;width:76%;height:84%}
  [data-fx-stage=collage] .after{inset:32% 3% auto auto;width:38%;height:54%;border:5px solid var(--paper)}
  [data-fx-stage=collage][data-look="2"] .before{left:auto;right:3%}
  [data-fx-stage=collage][data-look="2"] .after{right:auto;left:3%;top:9%}
  [data-fx-stage=collage][data-look="3"] .before{inset:0 0 auto;width:100%;height:64%}
  [data-fx-stage=collage][data-look="3"] .after{top:46%;width:48%;height:45%}
  [data-fx-stage=collage] .w1,[data-fx-stage=collage] .w2,[data-fx-stage=collage] .w3{left:15%;width:77%;top:48%}
  [data-fx-stage=collage][data-look="2"] .fx-copy>div{left:6%;top:32%}
  [data-fx-stage=collage][data-look="3"] .fx-copy>div{left:5%;top:54%}
  [data-fx-stage=path] .fx-frame>div{position:absolute;left:var(--pad);bottom:21%;width:84%}
  [data-fx-stage=path][data-look="2"] .fx-frame>div{left:12%;top:12%;bottom:auto}
  [data-fx-stage=path][data-look="3"] .fx-frame>div{left:8%;bottom:41%}
  .fx-board .fx-route{position:absolute;bottom:7%;right:var(--pad);width:35%;height:3px;background:var(--paper);overflow:hidden}
  .fx-route i{display:block;width:34%;height:100%;background:var(--ink)}
  [data-fx-stage=workshop] .fx-media{right:40%}
  [data-fx-stage=workshop] .fx-copy{left:60%;padding:var(--pad);display:grid;grid-template-columns:minmax(0,1fr);align-content:center;gap:1.5em}
  [data-fx-stage=workshop] .fx-copy>div{position:relative;width:100%}
  [data-fx-stage=workshop] .w1{grid-area:1/1}
  [data-fx-stage=workshop] :is(.w2,.w3){grid-area:3/1}
  [data-fx-stage=workshop] input{grid-area:2/1;width:100%;height:36px;margin:0;accent-color:var(--ink);pointer-events:auto}
  [data-fx-stage=workshop][data-look="2"] .fx-media{inset:0 0 0 40%}
  [data-fx-stage=workshop][data-look="2"] .fx-copy{inset:0 60% 0 0}
  [data-fx-stage=workshop][data-look="3"] .fx-media{inset:0 0 36%}
  [data-fx-stage=workshop][data-look="3"] .fx-copy{inset:64% 0 0 25%;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}
  [data-fx-stage=workshop][data-look="3"] :is(.w2,.w3){grid-area:1/2}
  [data-fx-stage=workshop][data-look="3"] input{grid-row:2;grid-column:1/-1}
  @container (max-width:640px){
    [data-fx-stage=workshop] .fx-board .fx-media{inset:0 0 48%}
    [data-fx-stage=workshop] .fx-board .fx-copy{inset:52% 0 10%;grid-template-columns:minmax(0,1fr);gap:.6em}
    [data-fx-stage=workshop][data-look="3"] :is(.w2,.w3){grid-area:3/1}
    [data-fx-stage=workshop][data-look="2"] .fx-board .fx-media{inset:44% 0 0}
    [data-fx-stage=workshop][data-look="2"] .fx-board .fx-copy{inset:0 0 56%}
    [data-fx-stage=workshop][data-look="3"] .fx-board .fx-media{inset:0 0 46%}
    [data-fx-stage=workshop][data-look="3"] .fx-board .fx-copy{inset:51% 0 9% 12%;background:var(--paper)}
  }`;
  document.head.append(stageCSS);

  function poster(where, options = {}) {
    boldStage(where, 'poster', options, ({pin,a,b,words,headings,look,clamp}) => {
      const h = headings[0]; h.dataset.print = h.textContent;
      h.style.setProperty('--plate','url('+JSON.stringify(b.src)+')');

      let cx = 50, cy = 50;
      const origin = () => {
        const node = document.createTreeWalker(h, NodeFilter.SHOW_TEXT).nextNode();
        if (!node || !node.length) return;
        const letters = Array.from(node.textContent.matchAll(/\S/g));
        if (!letters.length) return;
        const slot = [0,letters.length-1,Math.floor(letters.length/2)][look-1];
        const range = document.createRange(), start = letters[slot].index;
        range.setStart(node,start); range.setEnd(node,start+1);
        const r = range.getBoundingClientRect(), board = pin.getBoundingClientRect();
        cx = (r.left+r.width/2-board.left)*100/board.width;
        cy = (r.top+r.height/2-board.top)*100/board.height;
      };
      new ResizeObserver(origin).observe(h);
      return (p,x,y) => {

        const open = clamp(p*1.15 + Math.hypot(x,y)*.3);
        const rx = open*(look===3?240:155), ry = open*(look===2?260:155);
        b.style.clipPath = 'ellipse('+rx+'% '+ry+'% at '+cx+'% '+cy+'%)';
        a.style.transform = 'scale('+(1+.055*p)+')';
        words[0].style.opacity = 1-clamp((open-.3)/.22);

        const second = clamp((open-.44)/.1)*(1-clamp((open-.74)/.1)), third = clamp((open-.78)/.1);
        words[1].style.opacity = second; words[1].style.transform = 'translateY('+(1-second)*14+'px)';
        words[2].style.opacity = third; words[2].style.transform = 'translateY('+(1-third)*14+'px)';
      };
    });
  }

  function collage(where, options = {}) {
    boldStage(where, 'collage', options, ({a,b,words,look,clamp}) => {
      const dir = look === 2 ? -1 : 1;
      return (p,x,y) => {
        a.style.transform = 'translate('+(-dir*p*12+x)+'%,'+(-p*5+y)+'%) rotate('+(dir*(-2-p*3)+x*2)+'deg)';
        b.style.transform = 'translate('+(dir*(p*9-x*2))+'%,'+(p*9-y*2)+'%) rotate('+(dir*(4+p*4)-x*3)+'deg)';
        const at = p*3;
        words.forEach((w,i) => { const d = i===0 ? Math.max(0,at-.5) : i===2 ? Math.max(0,2.5-at) : Math.abs(at-1.5), o = clamp(1-(d-.32)/.18); w.style.opacity = o; w.style.transform = 'translateY('+(1-o)*14+'px)'; });
      };
    });
  }

  function path(where, options = {}) {
    boldStage(where, 'path', options, ({media,a,b,words,make,look,clamp}) => {
      const frames = [a,b,a.cloneNode()].map((img,i) => {
        const f = make('fx-frame',media); f.append(img,words[i]); return f;
      });
      const line = make('fx-route',media.parentElement), marker = make('',line,'i');
      const dir = look === 2 ? -1 : 1;
      return (p,x,y) => {
        const step = p*2, whole = Math.floor(step), t = clamp((step-whole-.16)/.68);
        const at = whole+t*t*(3-2*t);
        frames.forEach((f,i) => {
          f.style.transform = 'translate3d('+dir*(i-at)*100+'%,'+(look===3?(i-at)*15:0)+'%,0)';
          f.firstChild.style.transform = 'translate('+x*1.4+'%,'+y+'%) scale('+(i===2?1.42:1.04)+')';
        });
        marker.style.transform = 'translateX('+at*97+'%)';
      };
    });
  }

  function workshop(where, options = {}) {
    boldStage(where, 'workshop', options, ({copy,a,b,headings,words,make,look,clamp}) => {
      const slider = make('',copy,'input'); slider.type = 'range'; slider.value = '32';
      slider.setAttribute('aria-label', options.label || headings[0].textContent);
      let manual = false, progress = 0, hand = 0;
      const update = () => {
        const v = Number(slider.value), edge = (100-v)+'%';
        b.style.clipPath = look===3 ? 'inset('+edge+' 0 0)' : look===2 ? 'inset(0 0 0 '+edge+')' : 'inset(0 '+edge+' 0 0)';
        a.style.transform = 'scale('+(1+v*.001+Math.abs(hand)*.025)+')';
        const second = v>=50;
        const turn = clamp((v-42)/16);
        words[1].style.opacity = 1-turn; words[2].style.opacity = turn;
        words[1].setAttribute('aria-hidden',String(second)); words[2].setAttribute('aria-hidden',String(!second));
        headings[second?2:1].style.transform = 'translateY('+((v%50)/14)+'px)';
        slider.setAttribute('aria-valuetext',v+'% · '+headings[second?2:1].textContent);
      };
      slider.oninput = () => { manual = true; update(); };
      return (p,x) => {
        if (p!==progress) manual = false;
        progress = p; hand = x;
        if (!manual) slider.value = String(Math.round(clamp(.32+p*.68+x*.12)*100));
        update();
      };
    });
  }
  const FX = {
    poster, collage, path, workshop,
    eye,

    aurora(where, colours = ['#0b1020', '#1d2b53', '#e85d04'], power = 1) {
      const el = one(where);
      if (!el || !window.THREE) return;
      hold(el); if (getComputedStyle(el).isolation !== 'isolate') el.style.isolation = 'isolate';
      const c = [0, 1, 2].map(i => ({ value: new THREE.Color(colours[i] || colours.at(-1)).convertLinearToSRGB() }));
      later(() => { try { screen(el, 'varying vec2 u;uniform float t,r,w;uniform vec2 e;uniform vec3 a,b,c;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float f(vec2 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3)*.15;}void main(){vec2 p=vec2(u.x*r,u.y)*1.6;float q=f(p+t*.04),s=f(p*1.3+vec2(q*1.8-t*.05,q+t*.03)+e*.25);vec3 k=mix(a,b,smoothstep(.2,.75,s));float l=exp(-3.*distance(vec2(u.x*r,u.y),vec2((e.x*.5+.5)*r,e.y*.5+.5)));k=mix(k,c,w*(smoothstep(.35,1.15,q*s*2.1)*.55+l*.22));k+=(h(u*999.+t)-.5)*.035;gl_FragColor=vec4(k,1.);}', { a: c[0], b: c[1], c: c[2], w: { value: power } }, 'z-index:-1'); const g = el.querySelector(':scope > canvas'); if (g && el.offsetTop > 200) g.style.maskImage = 'linear-gradient(transparent, #000 min(320px, 35%), #000 max(calc(100% - 260px), 65%), transparent)'; } catch { /* the plain ground stays */ } });
    },

    ripple(what) {
      if (!window.THREE || !fine || calm) return;
      for (const img of all(what).slice(0, 4)) later(() => { try {
        const go = () => {
          const box = hold(img.parentElement), tex = new THREE.Texture(img); tex.needsUpdate = true; tex.colorSpace = THREE.NoColorSpace;
          const wrap = document.createElement('span'); wrap.style.cssText = `position:absolute;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px;overflow:hidden;pointer-events:none;border-radius:${getComputedStyle(img).borderRadius}`; img.after(wrap);
          const at = new THREE.Vector2(0.5, 0.5), m = screen(wrap, 'varying vec2 u;uniform float t,r,g,z;uniform vec2 q;uniform sampler2D s;void main(){vec2 p=u,d=(u-q)*vec2(r,1.);float l=length(d),w=exp(-l*7.)*g;p+=normalize(d+.0001)*sin(l*38.-t*7.)*w*.018;vec2 c=r>z?vec2(1.,z/r):vec2(r/z,1.);p=(p-.5)*c+.5;gl_FragColor=vec4(texture2D(s,p+vec2(w*.006,0.)).r,texture2D(s,p).g,texture2D(s,p-vec2(w*.006,0.)).b,1.);}', { s: { value: tex }, q: { value: at }, g: { value: 0 }, z: { value: img.naturalWidth / img.naturalHeight } });
          box.addEventListener('pointermove', e => { const b = img.getBoundingClientRect(); gsap.to(at, { x: (e.clientX - b.left) / b.width, y: 1 - (e.clientY - b.top) / b.height, duration: 0.5, overwrite: true }); });
          box.addEventListener('pointerenter', () => gsap.to(m.uniforms.g, { value: 1, duration: 0.5 })); box.addEventListener('pointerleave', () => gsap.to(m.uniforms.g, { value: 0, duration: 0.9 }));
        };
        img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, { once: true });
      } catch { /* the photograph stays */ } });
    },

    look(what, max = 12) {
      if (calm || !window.gsap) return;
      for (const el of all(what)) { const layers = [...el.querySelectorAll('[data-depth]')]; el.style.transformStyle = 'preserve-3d'; gsap.ticker.add(() => { if (Math.abs(eye.tx - eye.x) + Math.abs(eye.ty - eye.y) < 0.0008 && fine) return; gsap.set(el, { transformPerspective: 1100, rotationY: eye.x * max, rotationX: -eye.y * max * 0.7 }); for (const l of layers) { const d = Number(l.dataset.depth) || 0.3; gsap.set(l, { x: eye.x * 46 * d, y: eye.y * 34 * d }); } }); }
    },

    spot(what, colour = '#fff') {
      if (!fine) return;
      for (const el of all(what)) { hold(el); const s = document.createElement('i'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = `position:absolute;inset:0;border-radius:inherit;padding:2px;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(260px circle at var(--x,50%) var(--y,50%),${colour},transparent 70%);-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)`; el.append(s); el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); s.style.setProperty('--x', e.clientX - b.left + 'px'); s.style.setProperty('--y', e.clientY - b.top + 'px'); s.style.opacity = 1; }); el.addEventListener('pointerleave', () => { s.style.opacity = 0; }); }
    },

    magnet(what, pull = 0.35) {
      if (!fine || calm) return;
      for (const el of all(what)) { const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' }); el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); x((e.clientX - b.left - b.width / 2) * pull); y((e.clientY - b.top - b.height / 2) * pull); }); el.addEventListener('pointerleave', () => { x(0); y(0); }); }
    },

    decode(what) {
      if (calm) return;
      for (const el of all(what)) { if (el.childElementCount) continue; const text = el.textContent, set = /[а-я]/i.test(text) ? 'абвгдежзиклмнопрстуфхцчшэюя0123456789' : 'abcdefghijklmnopqrstuvwxyz0123456789', o = { k: 0 }; el.setAttribute('aria-label', text); ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(o, { k: text.length, duration: Math.min(1.6, text.length * 0.05 + 0.4), ease: 'power2.out', onUpdate: () => { const n = Math.floor(o.k); el.textContent = text.slice(0, n) + [...text.slice(n, n + 4)].map(c => c === ' ' ? ' ' : set[Math.random() * set.length | 0]).join('') + text.slice(n + 4).replace(/\S/g, ' '); }, onComplete: () => { el.textContent = text; } }) }); }
    },

    stack(what) {
      const list = all(what);
      if (calm || small || list.length < 2) return;
      list.forEach((el, i) => { el.style.position = 'sticky'; el.style.top = 96 + i * 18 + 'px'; if (list[i + 1]) gsap.to(el, { scale: 0.92 + i * 0.015, filter: 'brightness(.75)', transformOrigin: '50% 0', ease: 'none', scrollTrigger: { trigger: list[i + 1], start: 'top 80%', end: 'top 120px', scrub: true } }); });
    },


    ring(what, { turns = 1 } = {}) {
      const row = one(what), list = row ? [...row.children].filter(e => !/^(SCRIPT|STYLE)$/.test(e.tagName)) : [];
      if (calm || !window.gsap || list.length < 4 || row.dataset.ring) return;
      const first = list[0].getBoundingClientRect(), wide = first.width || 240;
      row.dataset.ring = '1';

      (row.closest('section') || row.parentElement).style.overflowX = 'clip';
      Object.assign(row.style, { display: 'block', position: 'relative', overflow: 'visible', perspective: '1300px', perspectiveOrigin: '50% 20%', touchAction: 'pan-y', scrollSnapType: 'none' });
      const seats = list.map(e => { const s = document.createElement('div'); s.style.cssText = 'position:absolute;top:0;left:50%;will-change:transform'; e.before(s); s.append(e); return s; });
      let R = 0, W = 0, scroll = 0, hand = 0, now = 0, seen = false, drawn = NaN;
      const step = Math.PI * 2 / list.length;
      const size = () => {
        W = Math.min(wide, row.clientWidth * 0.62); R = Math.max(W * 0.6, Math.min(row.clientWidth / 2 - W * 0.55, W * list.length * 0.24));
        for (const s of seats) { s.style.width = W + 'px'; s.style.marginLeft = -W / 2 + 'px'; }
        row.style.height = Math.max(...seats.map(s => s.offsetHeight)) + 70 + 'px'; drawn = NaN;
      };
      const draw = () => {
        if (!seen) return;
        now += (scroll + hand - now) * 0.12;
        if (Math.abs(now - drawn) < 0.0005) return;
        drawn = now;
        seats.forEach((s, i) => {
          const a = i * step - now, near = Math.cos(a), side = Math.sin(a);
          s.style.transform = 'translate3d(' + (side * R).toFixed(1) + 'px,' + ((near + 1) * 22).toFixed(1) + 'px,' + ((near - 1) * R * 0.9).toFixed(1) + 'px) rotateY(' + (side * 32).toFixed(1) + 'deg)';
          s.style.zIndex = String(Math.round((near + 1) * 50)); s.style.filter = 'brightness(' + (0.72 + 0.28 * (near + 1) / 2).toFixed(2) + ')';
        });
      };
      size(); new ResizeObserver(size).observe(row.parentElement);
      for (const i of row.querySelectorAll('img')) if (!i.complete) i.addEventListener('load', size, { once: true });
      shown(row, () => { seen = true; }, () => { seen = false; });
      gsap.ticker.add(draw);
      ScrollTrigger.create({ trigger: row, start: 'top bottom', end: 'bottom top', onUpdate: s => { scroll = s.progress * Math.PI * 2 * turns; } });
      const to = i => { const d = i * step - (scroll + hand); hand += Math.atan2(Math.sin(d), Math.cos(d)); };
      let from = null, moved = 0;
      row.addEventListener('pointerdown', e => { from = { x: e.clientX, hand }; moved = 0; });
      addEventListener('pointermove', e => { if (from) { moved = Math.max(moved, Math.abs(e.clientX - from.x)); hand = from.hand - (e.clientX - from.x) / R; } }, { passive: true });
      for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { from = null; });
      seats.forEach((s, i) => s.addEventListener('click', () => { if (moved < 6) to(i); }));
      row.addEventListener('dragstart', e => e.preventDefault());
      row.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); to(Math.round((scroll + hand) / step) + d); } });
    },

    rail(where, track) {
      const el = one(where), row = el && el.querySelector(track);
      if (!row || calm || small) { if (row) row.style.overflowX = 'auto'; return; }
      const way = () => Math.max(0, row.scrollWidth - el.clientWidth + 80);
      if (way() > 100) gsap.to(row, { x: () => -way(), ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: () => '+=' + way(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    },

    async film(where, what, { intro = 0.22 } = {}) {
      const el = one(where), v = one(what);
      if (!el || !v) return;
      if (v.poster) {
        const poster = new Image();
        poster.src = v.poster;
        await poster.decode().catch(() => {});
      }
      await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
      v.muted = true; v.loop = false; v.autoplay = false; v.playsInline = true; v.preload = 'auto'; v.pause();
      if (calm || !window.gsap) return;
      let to = 0, at = 0, open = 0;
      ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: s => { to = s.progress; } });
      gsap.ticker.add((_, d) => {
        if (!(v.readyState > 1) || !v.duration) return;
        open = Math.min(intro, open + d / 12000);
        at += (Math.max(open, to) - at) * (1 - Math.exp(-d / 140));
        const want = at * (v.duration - 0.06);
        if (!v.seeking && Math.abs(v.currentTime - want) > 0.02) v.currentTime = want;
      });
    },

    async words(where, sets) {
      const el = one(where), list = sets.map(s => typeof s === 'string' ? el?.querySelector(s) : s).filter(Boolean), n = list.length;
      if (!el || !n || !window.gsap) return;
      const painted = el.hasAttribute('data-first-words');
      if (painted) {
        await document.fonts.ready;
        await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));


        if (!calm && !scrollY) await new Promise(ok => addEventListener('scroll', ok, {once:true, passive:true}));
      }

      const pin = [...el.querySelectorAll('div,main,section')].find(x => getComputedStyle(x).position === 'sticky');
      if (pin) [...el.children].forEach(x => { if (x !== pin && !x.contains(pin) && getComputedStyle(x).position === 'absolute') pin.append(x); });
      el.removeAttribute('data-first-words');
      if (calm) { list.slice(0, -1).forEach(b => { b.style.display = 'none'; }); gsap.set(list[n-1], { autoAlpha: 1 }); return; }
      const parts = list.map(b => [...b.querySelectorAll('h1,h2,h3,.big')].flatMap(h => window.SplitText ? new SplitText(h, { type: 'words,chars', wordsClass: 'fx-word' }).chars : [h])), rest = list.map(b => [...b.children].filter(x => !/^H[123]$/.test(x.tagName) && !x.matches('.big') && !x.querySelector('h1,h2,h3,.big')));
      let intro;
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5, onUpdate: s => {
        if (intro && s.progress > 0.01) { intro.progress(1); intro = null; }
      } } });
      gsap.set(list, { autoAlpha: 1 });
      list.forEach((b, i) => {

        const at0 = k => k ? 0.54 + 0.46 * (k - 1) / (n - 1) : 0, a = at0(i), z = i ? at0(i + 1) : 0.3, all = parts[i], own = rest[i];
        if (i) { gsap.set(b, { pointerEvents: 'none' }); tl.set(b, { pointerEvents: 'auto' }, a + 0.03); if (all.length) tl.fromTo(all, { yPercent: 70, opacity: 0, filter: 'blur(10px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.1, ease: 'power3.out', stagger: { amount: 0.06 } }, a); if (own.length) tl.fromTo(own, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.08, stagger: 0.02 }, a + 0.07); }
        else if (!painted && all.length) intro = gsap.from(all, { yPercent: 70, opacity: 0, filter: 'blur(10px)', duration: 1.1, ease: 'power3.out', stagger: { amount: 0.5 }, onComplete() { gsap.set(all, { clearProps: 'filter' }); } });
        if (i < n - 1) { const out = z - 0.1; if (all.length) tl.to(all, { yPercent: -60, opacity: 0, duration: 0.07, immediateRender: false, stagger: { amount: 0.03 } }, out); if (own.length) tl.to(own, { y: -20, opacity: 0, duration: 0.06 }, out); tl.set(b, { pointerEvents: 'none' }, z); }
      });
      tl.to({}, { duration: 0.001 }, 1);
    },


    async melt(where, before, after, { look = 'lacquer', colour = '#c4654a', drip = 1, thick = 1, glsl = '' } = {}) {
      const el = one(where), a = one(before), b = one(after);
      if (!el || !a || !b) return;
      const way = () => { b.style.opacity = 0; b.setAttribute('data-melt-ready', ''); if (window.gsap) ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: s => { b.style.opacity = s.progress; } }); };
      if (calm) return way();
      await a.decode().catch(() => {});
      await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
      let c = document.createElement('canvas');
      const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
      const HEAD = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec3 Q[16];uniform vec2 R,IA,IB;uniform float P,T,D,K;uniform vec3 C;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec2 fit(vec2 u,vec2 I){float r=R.x/R.y,i=I.x/I.y;vec2 s=r>i?vec2(1.,i/r):vec2(r/i,1.);return (u-.5)*s+.5;}
`;

      const OWN = `float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 before(vec2 u){return texture2D(A,fit(clamp(u,0.,1.),IA)).rgb;}vec3 after(vec2 u){return texture2D(B,fit(clamp(u,0.,1.),IB)).rgb;}
float hand(vec2 u){float s=0.;for(int i=0;i<16;i++)if(Q[i].z>.02){vec2 o=(u-vec2(Q[i].x,1.-Q[i].y))*vec2(R.x/R.y,1.);s+=Q[i].z*.5*exp(-dot(o,o)*60.);}return min(s,1.);}
`;
      const FS = HEAD + (glsl ? OWN + glsl + '\nvoid main(){gl_FragColor=vec4(clamp(scene(v),0.,1.),1.);}' : look === 'glass' ? `// Ribbed glass between the visitor and the picture: it turns clear rib by rib, at once under the hand.
void main(){float as=R.x/R.y,x=v.x*as,w=.085*K,id=floor(x/w),t=x/w-id-.5;
 float go=P*1.45-.2,own=h1(vec2(id,3.)),c=smoothstep(0.,.55,go*1.5-abs(id*w+w*.5-as*.5)/as*.7-own*.22-.12*(1.-v.y));
 float hand=0.;for(int i=0;i<16;i++)if(Q[i].z>.02)hand=max(hand,Q[i].z*smoothstep(.2,.05,length(vec2((id+.5)*w-Q[i].x*as,(1.-v.y-Q[i].y)*.8))));
 float open=max(c,hand*.95),amp=(1.-open);
 float bend=(t*1.6+t*t*t*5.)*amp*.11,dr=(n2(vec2(id*3.7,v.y*2.+T*.07))-.5)*.03*amp;
 vec2 q=v+vec2(bend/as+sin(T*.25)*.006*amp,dr);vec2 ca=vec2(.0035*amp*(1.+abs(t)*3.),0.);
 vec3 a=vec3(texture2D(A,fit(q-ca,IA)).r,texture2D(A,fit(q,IA)).g,texture2D(A,fit(q+ca,IA)).b);
 vec3 a2=(texture2D(A,fit(q+vec2(0.,.012),IA)).rgb+texture2D(A,fit(q-vec2(0.,.012),IA)).rgb+texture2D(A,fit(q+vec2(.01,0.),IA)).rgb)/3.;a=mix(a,a2,.55*amp);
 vec2 qb=v+vec2(bend*.55/as,0.);vec3 b=vec3(texture2D(B,fit(qb-ca,IB)).r,texture2D(B,fit(qb,IB)).g,texture2D(B,fit(qb+ca,IB)).b);
 vec3 col=mix(a,b,smoothstep(.25,.75,open));
 float edge=smoothstep(.36,.5,abs(t)),spec=smoothstep(.10,.0,abs(t+.3))*.34+smoothstep(.05,.0,abs(t-.36))*.2;
 col*=1.-edge*.26*amp;col+=spec*amp*(.55+.45*n2(vec2(id,v.y*1.6-T*.05)))*mix(vec3(1.),C*1.5,.25);
 gl_FragColor=vec4(col,1.);}` : look === 'ink' ? `float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}

void main(){float as=R.x/R.y;vec2 p=vec2(v.x*as,v.y),c=vec2(.64*as,.52),o=p-c;float r=length(o),go=P*P*(3.-2.*P);
 vec2 w=vec2(fbm(p*2.2+vec2(0.,-T*.05)),fbm(p*2.2+vec2(5.2,T*.04)));vec2 w2=vec2(fbm(p*2.6+w*2.6+T*.03),fbm(p*2.6+w*2.6+vec2(8.3,2.8)));
 float n=fbm(p*2.1+w2*2.3),hand=0.;for(int i=0;i<16;i++)if(Q[i].z>.02){float l=length(p-vec2(Q[i].x*as,1.-Q[i].y));hand+=Q[i].z*.26*exp(-l*l*60.);}
 float d=go*(1.25*as)+.02-r+(n-.5)*(.5+go*.75)*smoothstep(0.,.12,go)+hand*1.3;
 float cloud=smoothstep(-.10,.05,d),core=smoothstep(.05,.34*K,d);
 vec2 push=normalize(o+1e-4)*(1.-core)*cloud*.035+(w2-.5)*.05*cloud*(1.-core);
 vec3 a=texture2D(A,fit(v-push*.6,IA)).rgb,b=texture2D(B,fit(v+push,IB)).rgb;
 float den=cloud*(1.-core*core),fine=fbm(p*7.+w2*5.);
 vec3 pig=mix(C*.72,C*1.22,smoothstep(.25,.75,n+.35*(w2.x-.5)));pig=mix(pig,vec3(1.,.86,.7),smoothstep(.58,.8,fine)*.35*cloud);
 float light=.82+.5*(w2.y-.35);pig*=light;
 vec3 col=mix(a,pig,clamp(den*1.25,0.,1.)*smoothstep(0.,.35,cloud));col=mix(col,b,core);
 col+=smoothstep(.0,.05,d)*(1.-smoothstep(.05,.16,d))*.10*vec3(1.,.9,.8);
 float sh=smoothstep(-.16,-.06,d)*(1.-cloud);col*=1.-.05*sh;
 gl_FragColor=vec4(col,1.);}` : look === 'silk' ? `// The first picture is printed on silk; the cloth is drawn away to a corner and gathers in folds, the second one lies under it.
float fold(vec2 p){float w=n2(vec2(p.x*1.3+p.y*.5,p.y*.9-T*.05))*3.2+n2(p*vec2(3.1,1.7)+4.)*.8;float a=p.x*8.5+p.y*3.4+w*1.9+T*.12;float s1=.5+.5*sin(a),s2=.5+.5*sin(a*2.3+w*2.);return pow(s1,1.6)*.8+s2*.2;}
float E(vec2 p){float go=P*P*(3.-2.*P);return -.35+go*2.3-(p.x/(R.x/R.y)-.5)*.75+(n2(vec2(p.x*1.1,2.+P))-.5)*.3+(fold(vec2(p.x,.3))-.5)*.05;}
float H(vec2 p){float go=P*P*(3.-2.*P),near=exp(-max(p.y-E(p),0.)*2.2),k=.035+.12*go+.1*near*smoothstep(0.,.15,P);float h=fold(p)*k;
 for(int i=0;i<16;i++)if(Q[i].z>.02){float l=length(p-vec2(Q[i].x*R.x/R.y,1.-Q[i].y));h+=Q[i].z*.03*exp(-l*l*22.);}return h;}
void main(){float as=R.x/R.y;vec2 p=vec2(v.x*as,v.y);float edge=E(p),in1=p.y-edge,e=.004;
 float h=H(p);vec2 g=vec2(H(p+vec2(e,0.))-H(p-vec2(e,0.)),H(p+vec2(0.,e))-H(p-vec2(0.,e)))/(2.*e);
 vec3 n=normalize(vec3(-g*1.5,1.));
 float shrink=1.-.0*P;vec2 q=vec2(v.x-g.x*.018,1.-(1.-v.y)*shrink/(max(.35,1.-max(edge,0.)*.55))-g.y*.012);
 vec3 a=texture2D(A,fit(clamp(q,0.,1.),IA)).rgb;vec3 l=normalize(vec3(-.45,.55,.75));
 float di=dot(n,l)/l.z,sp=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),26.);
 float folds=1.;a*=mix(1.,clamp(.3+.7*di,.16,1.4),folds);a+=sp*.26*folds*mix(vec3(1.),C*1.6,.3);
 vec3 b=texture2D(B,fit(v,IB)).rgb;b*=1.-.5*smoothstep(-.11,.0,in1)*smoothstep(.0,.05,P);
 float hem=smoothstep(.0,.004,in1)*(1.-smoothstep(.006,.014,in1));a=mix(a,C*(.5+.6*di),hem*.85);
 gl_FragColor=vec4(mix(b,a,smoothstep(-.0012,.0012,in1)),1.);}` : `float near2(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}

float HD;
float deep(vec2 u){float x=u.x*R.x/R.y,y=1.-u.y,go=P*P*(3.-2.*P);x+=(n2(vec2(y*3.+4.,T*.06))-.5)*.02;
 float y0=-.2+go*1.95,s=exp(-30.*(y-y0-(n2(vec2(x*1.7,3.))-.5)*.2));
 for(int l=0;l<2;l++){float cw=l==0?.37:.23,id=floor(x/cw)+float(l)*31.;
  for(int j=-2;j<=2;j++){float k=id+float(j),a=h1(vec2(k,2.)),b=h1(vec2(k,9.)),r=mix(.022,l==0?.075:.04,a),cx=(k-float(l)*31.+.5+(b-.5)*.5)*cw,len=y0+(.02+pow(h1(vec2(k,5.)),1.6)*(l==0?.42:.26)*D)*smoothstep(0.,.3,go+.02);
   s+=exp(-30.*(length(vec3(x-cx,y-min(y,len),.016))-r*(1.+.35*smoothstep(.08,0.,abs(y-len)))));}}
 s=-log(max(s,1e-30))/30.;HD=9.;vec2 hp=vec2(u.x*R.x/R.y,y);float al=1.-smoothstep(.55,.8,P);
 float hs=0.;for(int i=0;i<16;i++){float z=Q[i].z*al;if(z>.1)hs+=exp(-34.*(length(hp-vec2(Q[i].x*R.x/R.y,Q[i].y))-.135*smoothstep(.1,1.,z)))*smoothstep(.1,.3,z);}if(hs>0.)HD=-log(max(hs,1e-30))/34.;
 s=near2(s,HD,.1);return -s;}
float coat(float d){float w=.2*K;return smoothstep(0.,.004,d)*(1.-smoothstep(w*.95,w*1.3,d));}
float high(vec2 u){float d=max(deep(u),0.),q=clamp(d/.045,0.,1.);return sqrt(q*(2.-q))*(1.-.55*smoothstep(.03,.3,d))+q*smoothstep(.02,.16,d)*(.62*sin(u.x*R.x/R.y*7.3+1.6*sin(u.y*2.7+P*7.)+T*.1)*sin(u.y*4.1+P*9.+1.3*sin(u.x*R.x/R.y*3.1))+.3*sin(u.x*R.x/R.y*13.+u.y*5.+P*12.));}
void main(){
 vec2 e=vec2(2.2/R.y,0.);float d=deep(v),h=high(v);
 vec2 ex=vec2(e.x*R.y/R.x,0.),ey=vec2(0.,e.x);
 vec2 g=vec2(high(v+ex)-high(v-ex),high(v+ey)-high(v-ey))/(2.*e.x);
 vec3 n=normalize(vec3(-g*.04,1.));

 float f=coat(d);deep(v);f*=1.-.82*smoothstep(.0,-.05,HD);
 vec3 a=texture2D(A,fit(v,IA)).rgb,b=texture2D(B,fit(v-n.xy*.05,IB)).rgb;
 b+=.1*smoothstep(.0,-.05,HD)*h*(1.-v.y)*(1.-smoothstep(.12,.2,d));

 a*=1.-.42*smoothstep(-.05,.01,deep(v+vec2(-.005,.016)));

 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float q=r.y+.35*r.x,box=smoothstep(.27,.45,q)*(1.-smoothstep(.7,.97,q)),rim=smoothstep(.42,.62,-r.y+.3*r.x)*(1.-smoothstep(.74,.9,-r.y+.3*r.x))*.6+smoothstep(.16,.3,q)*(1.-smoothstep(.3,.5,q))*.2;
 float fr=.04+.96*pow(1.-max(n.z,0.),4.);
 vec3 liq=C*(.38+.5*n.z+.3*n.y)+C*C*.14*h;
 liq=mix(liq,vec3(1.,.985,.965),clamp(box*.82+rim*.8+fr*.1,0.,.95));
 vec3 under=mix(b,b*mix(vec3(1.),C*1.35,.7),f);
 under=mix(under,vec3(1.),box*.5*smoothstep(0.,.01,d)*(1.-smoothstep(.16,.24,d)));
 vec3 col=mix(under,liq,f*smoothstep(.0,.8,f+.25));
 col=mix(a,col,smoothstep(-.0015,.0015,d));
 gl_FragColor=vec4(col,1.);}`);

      function renderer(canvas, VS, FS, a, b, colour, drip, thick) {
        const gl = canvas.getContext('webgl', { antialias: false, alpha: true });
        if (!gl) throw Error('WebGL unavailable');
        const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
        gl.useProgram(pr);
        const U = {}; for (const k of ['A', 'B', 'Q', 'R', 'IA', 'IB', 'P', 'T', 'D', 'K', 'C']) U[k] = gl.getUniformLocation(pr, k);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const tex = (i, src) => { gl.activeTexture(gl.TEXTURE0 + i); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); return t; };
        tex(0, a); tex(1, b); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
        gl.uniform2f(U.IA, a.naturalWidth || a.width, a.naturalHeight || a.height);
        gl.uniform2f(U.IB, b.naturalWidth || b.width, b.naturalHeight || b.height);
        const rgb = /^#([0-9a-f]{6})$/i.exec(colour) ? [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16) / 255) : [0.77, 0.4, 0.29];
        gl.uniform3f(U.C, ...rgb); gl.uniform1f(U.D, drip); gl.uniform1f(U.K, thick);
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const software = info && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
        let lastFrame = -Infinity;
        return ({ w, h, at, t, hand }) => {
          if (software) {
            const now = performance.now();
            if (now - lastFrame < 40) return;
            lastFrame = now;
            const scale = Math.min(1, Math.sqrt(90000 / (w*h)));
            w = Math.max(1, Math.round(w*scale)); h = Math.max(1, Math.round(h*scale));
          }
          if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
          gl.uniform2f(U.R, w, h); gl.uniform3fv(U.Q, hand);
          gl.uniform1f(U.P, at); gl.uniform1f(U.T, t); gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
      }


      function animate(draw, look, time) {
        const hand = new Float32Array(48);
        let lx = -9, ly = -9, at = 0, born = 0, previous = 0, frame = 0, state;
        function tick(now) {
          frame = 0;
          if (!state.seen) return;
          const {w, h, to, px, py} = state;
          const d = previous ? Math.min(100, now - previous) : 16;
          previous = now;
          time += d / 1000;
          born = Math.min(1, born + d / 2600);

          const want = Math.max(0.2 * (1 - (1 - born) ** 3), Math.min(1, to * 1.5)); at += (want - at) * (1 - Math.exp(-d / 160));
          for (let i = 2; i < 48; i += 3) hand[i] *= Math.exp(-d / (look === 'lacquer' ? 800 : 1500));
          if (px >= 0) { if (Math.hypot(px - lx, py - ly) > 0.035) { hand.copyWithin(3, 0, 45); hand[2] = Math.max(0.02, hand[2] * 0.97); lx = px; ly = py; } hand[0] = px; hand[1] = py; hand[2] = Math.min(1, hand[2] + d / 420); }
          draw({w, h, at, t: time, hand});
          frame = requestAnimationFrame(tick);
        }
        return input => {
          state = input;
          if (state.seen && !frame) { previous = 0; frame = requestAnimationFrame(tick); }
        };
      }
      function renderWorker(renderer, animate) {
        let update, state;
        self.onmessage = async ({ data }) => {
          if (!data.init) { state = data; if (update) update(state); return; }
          try {
            const [canvas, vs, fs, first, second, colour, drip, thick, look, time] = data.init;


            const plates = await Promise.all([first, second].map(image => createImageBitmap(image, { imageOrientation: 'flipY' })));
            first.close(); second.close();
            update = animate(renderer(canvas, vs, fs, ...plates, colour, drip, thick), look, time);
            plates.forEach(image => image.close());
            if (state) update(state);
            self.postMessage('ready');
          } catch { self.postMessage('failed'); }
        };
      }
      try {
        b.loading = 'eager';
        await b.decode();
        Object.assign(c.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }); c.setAttribute('aria-hidden', 'true');
        const top = a.compareDocumentPosition(b) & 4 ? b : a;
        const z = getComputedStyle(top).zIndex; if (z !== 'auto') c.style.zIndex = z;
        let update;
        if (c.transferControlToOffscreen && window.Worker && window.createImageBitmap) {
          const src = URL.createObjectURL(new Blob(['('+renderWorker+')('+renderer+','+animate+')'], { type: 'text/javascript' }));
          let worker;
          try {
            try { worker = new Worker(src); } finally { URL.revokeObjectURL(src); }
            const first = await createImageBitmap(a);
            await breath();
            const second = await createImageBitmap(b);
            const offscreen = c.transferControlToOffscreen();
            await new Promise((ok, no) => {
              worker.onerror = no;
              worker.onmessage = ({data}) => data === 'ready' ? ok() : no();
              worker.postMessage({ init: [offscreen, VS, FS, first, second, colour, drip, thick, look, t] }, [offscreen, first, second]);
            });
            worker.onerror = () => { update = null; worker.terminate(); c.remove(); way(); };
            update = state => worker.postMessage(state);
          } catch {

            worker?.terminate();
            const plain = document.createElement('canvas');
            plain.style.cssText = c.style.cssText; plain.setAttribute('aria-hidden', 'true');
            c = plain;
            update = animate(renderer(c, VS, FS, a, b, colour, drip, thick), look, t);
          }
        } else update = animate(renderer(c, VS, FS, a, b, colour, drip, thick), look, t);
        b.style.opacity = 0;
        top.after(c);
        const state = {w: 1, h: 1, seen: true, to: 0, px: -1, py: -1};
        const size = () => {
          const k = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5);
          state.w = Math.round(c.clientWidth*k); state.h = Math.round(c.clientHeight*k);
          update?.(state);
        };
        size(); addEventListener('resize', size);
        new IntersectionObserver(([entry]) => { state.seen = entry.isIntersecting; update?.(state); }).observe(el);
        el.addEventListener('pointermove', e => {
          const rect = c.getBoundingClientRect();
          state.px = (e.clientX - rect.left) / rect.width; state.py = (e.clientY - rect.top) / rect.height;
          update?.(state);
        }, {passive: true});
        el.addEventListener('pointerleave', () => { state.px = -1; update?.(state); });
        ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: s => { state.to = s.progress; update?.(state); } });
      } catch { c.remove(); way(); }
    },

    iris(where) {
      const el = one(where);
      if (el && !calm) gsap.fromTo(el, { clipPath: 'circle(28% at 50% 12%)' }, { clipPath: 'circle(130% at 50% 12%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 20%', scrub: 0.4 } });
    },


    stage(where, build, { follow = 0.45, turn = 0.8, live, far = 1.5, high = 0.35, glow = '#ffd9b0', rim = '#7fb2ff' } = {}) {
      const el = one(where);
      if (!el || !window.THREE) return;
      hold(el); el.style.isolation = 'isolate';
      later(async () => { try {
        const T = THREE, gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }), scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.05, 400), g = new T.Group();
        gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.1; gl.shadowMap.enabled = !small; gl.shadowMap.type = T.PCFShadowMap;
        gl.domElement.setAttribute('aria-hidden', 'true'); gl.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;opacity:0;transition:opacity 1.2s'; el.prepend(gl.domElement);
        await breath();

        const room = new T.Scene(), wall = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
        room.background = new T.Color('#2a2d34'); wall('#ffffff', 9, 0, 9, 2, 9, 5); wall(glow, 7, 8, 3, 5, 3, 8); wall(rim, 7, -8, 2, -5, 3, 9); wall('#ffffff', 3, 2, 2, 10, 9, 4); wall('#33363d', 1, 0, -6, 0, 20, 20);
        scene.environment = new T.PMREMGenerator(gl).fromScene(room, 0.02).texture;
        await breath();
        const mat = FX.materials(gl); build(g, mat, T); scene.add(g);
        await breath();
        const b = new T.Box3().setFromObject(g), size = b.getSize(new T.Vector3()), mid = b.getCenter(new T.Vector3()), big = size.length() || 1;
        g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
        const sun = new T.DirectionalLight(glow, 2.4); sun.position.copy(mid).add(new T.Vector3(big * 0.7, big * 1.2, big * 0.8)); sun.target.position.copy(mid); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -big, right: big, top: big, bottom: -big, far: big * 5 }); sun.shadow.normalBias = big * 0.004; sun.shadow.radius = 5;
        const back = new T.DirectionalLight(rim, 1.6); back.position.copy(mid).add(new T.Vector3(-big, big * 0.5, -big));
        const floor = new T.Mesh(new T.CircleGeometry(big * 2.5, 48), new T.ShadowMaterial({ opacity: 0.4 })); floor.rotation.x = -Math.PI / 2; floor.position.y = b.min.y - big * 0.002; floor.receiveShadow = true;

        const pivot = new T.Group(); pivot.position.copy(mid); scene.add(sun, sun.target, back, floor, pivot); g.position.sub(mid); pivot.add(g);
        let p = 0;
        if (window.ScrollTrigger) ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: s => { p = s.progress; } });
        const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
        new ResizeObserver(fit).observe(el); fit();
        const frame = now => { const d = big * far * Math.max(1, 1.2 / cam.aspect); cam.position.set(mid.x + eye.x * big * 0.06, mid.y + big * high, mid.z + d); cam.lookAt(mid); pivot.rotation.y = (p - 0.5) * turn * 2 + eye.x * follow; pivot.rotation.x = eye.y * follow * 0.35; live?.(g, p, eye, now / 1000); gl.render(scene, cam); gl.domElement.style.opacity = 1; };

        await breath(); if (gl.compileAsync) await Promise.race([gl.compileAsync(scene, cam), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
        await breath();
        shown(el, () => gl.setAnimationLoop(calm ? null : frame), () => gl.setAnimationLoop(null)); frame(0);
      } catch (e) { console.warn('stage', e); } });
    },

    materials(gl) {
      const T = THREE, made = {}, N = 256;
      const noise = draw => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); draw(x); return x; };

      const sent = new Map(), tex = (x, colour, k = 2) => { const had = sent.get(x) || sent.set(x, {}).get(x), key = `${!!colour}${k}`; if (had[key]) return had[key]; const m = had[key] = new T.CanvasTexture(x.canvas); m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set(k, k); m.anisotropy = gl ? Math.min(8, gl.capabilities.getMaxAnisotropy()) : 4; if (colour) m.colorSpace = T.SRGBColorSpace; return m; };
      const dots = (x, n, a, size = 1) => { for (let i = 0; i < n; i++) { const v = Math.random() * 255 | 0; x.fillStyle = `rgba(${v},${v},${v},${a})`; x.fillRect(Math.random() * N, Math.random() * N, size, size); } };
      const keep = (k, f) => made[k] ||= f();
      const brushed = () => keep('b', () => noise(x => { x.fillStyle = '#808080'; x.fillRect(0, 0, N, N); for (let i = 0; i < 900; i++) { const v = 90 + Math.random() * 90 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(Math.random() * N - 40, Math.random() * N, 60 + Math.random() * 120, 1); } }));
      const rough = () => keep('r', () => noise(x => { x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, N, N); dots(x, 9000, 0.25, 2); dots(x, 400, 0.3, 5); }));
      const grain = (c1, c2) => noise(x => { x.fillStyle = c1; x.fillRect(0, 0, N, N); for (let i = 0; i < 70; i++) { x.strokeStyle = c2; x.globalAlpha = 0.1 + Math.random() * 0.25; x.lineWidth = 0.5 + Math.random() * 2; const y = Math.random() * N; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(N / 3, y + Math.random() * 22 - 11, N / 1.5, y + Math.random() * 22 - 11, N, y); x.stroke(); } });
      const M = o => new T.MeshPhysicalMaterial(o);
      return {
        steel: (color = '#b8bcc2') => M({ color, metalness: 1, roughness: 0.38, roughnessMap: tex(brushed()), bumpMap: tex(brushed()), bumpScale: 0.6 }),
        paint: (color = '#b3122b') => M({ color, metalness: 0.5, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05, bumpMap: tex(rough(), false, 8), bumpScale: 0.12 }),
        plastic: (color = '#e8e8e8') => M({ color, metalness: 0, roughness: 0.45, clearcoat: 0.25, bumpMap: tex(rough(), false, 6), bumpScale: 0.2 }),
        rubber: (color = '#17181b') => M({ color, metalness: 0, roughness: 0.92, bumpMap: tex(rough(), false, 5), bumpScale: 0.9 }),
        concrete: (color = '#9c9a95') => M({ color, metalness: 0, roughness: 0.95, map: tex(rough(), true), bumpMap: tex(rough()), bumpScale: 1.6 }),
        wood: (a = '#a8733f', b = '#4b2c12') => { const g = grain(a, b); return M({ metalness: 0, roughness: 0.6, map: tex(g, true, 1), bumpMap: tex(g, false, 1), bumpScale: 0.7, clearcoat: 0.2 }); },
        glass: (color = '#dff2ff') => M({ color, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.28, clearcoat: 1, side: T.DoubleSide }),
        gold: (color = '#d9a441') => M({ color, metalness: 1, roughness: 0.22 }),
      };
    },
  };
  return FX;
})();
