
(() => {
const $ = i => document.getElementById(i), len = $('calcLen'), high = $('calcHigh'), NS = 'http://www.w3.org/2000/svg';
let box = 0;
const line = (c, x1, y1, x2, y2) => '<line class="' + c + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" vector-effect="non-scaling-stroke"/>';
function show() {
  const l = +len.value, h = +high.value, n = l / 3, t = h / 2, k = Math.min(600 / l, 340 / (h + 2)), x0 = 375 - l * k / 2, y0 = 424;
  for (const i of [len, high]) i.style.setProperty('--f', (i.value - i.min) / (i.max - i.min) * 100 + '%');
  $('calcLenOut').textContent = l + ' м'; $('calcHighOut').textContent = h + ' м';
  const area = l * h, put = { calcArea: area, calcFrames: (n + 1) * t, calcLinks: n * t, calcDiag: Math.ceil(n / 2) * t, calcFeet: (n + 1) * 2, calcAnch: Math.max(2, Math.ceil(area / 16)) };
  for (const id in put) { const e = $(id), from = +e.textContent.replace(/\s/g, '') || 0; if (CALM) e.textContent = put[id].toLocaleString('ru-RU'); else { const o = { v: from }; gsap.killTweensOf(e); e._t && e._t.kill(); e._t = gsap.to(o, { v: put[id], duration: 0.35, onUpdate: () => { e.textContent = Math.round(o.v).toLocaleString('ru-RU'); } }); } }
  let s = '<rect class="w" x="' + (x0 - 14) + '" y="' + (y0 - h * k - 14) + '" width="' + (l * k + 28) + '" height="' + (h * k + 14) + '"/>';
  for (let j = 0; j < Math.floor(h / 3); j++) for (let i = 0; i < n; i++) s += '<rect class="' + ((i * 7 + j * 5) % 4 ? 'win' : 'lit') + '" x="' + (x0 + (i * 3 + 0.85) * k) + '" y="' + (y0 - (j * 3 + 2.6) * k) + '" width="' + 1.3 * k + '" height="' + 1.6 * k + '"/>';
  for (let i = 0; i <= n; i++) s += line('s', x0 + i * 3 * k, y0, x0 + i * 3 * k, y0 - (h + 1.1) * k);
  for (let j = 1; j <= t; j++) { const y = y0 - j * 2 * k; s += line('k', x0, y, x0 + l * k, y) + line('r', x0, y - 1.1 * k, x0 + l * k, y - 1.1 * k); for (let i = 0; i < n; i++) if (!(i % 2)) s += line('d', x0 + i * 3 * k, y + 2 * k, x0 + (i + 1) * 3 * k, y); }
  const mx = x0 - 34, mh = 1.75 * k;
  s += '<path class="m" d="M' + mx + ' ' + y0 + 'v' + -mh * 0.8 + 'h' + mh * 0.24 + 'v' + mh * 0.8 + 'z"/><circle class="m" cx="' + (mx + mh * 0.12) + '" cy="' + (y0 - mh * 0.9) + '" r="' + mh * 0.1 + '"/>';
  s += '<text x="375" y="452">' + l + ' м</text><text x="' + Math.min(690, x0 + l * k + 44) + '" y="' + (y0 - h * k / 2) + '">' + h + ' м</text>';
  $('calcDraw').innerHTML = s;
}
len.addEventListener('input', show); high.addEventListener('input', show); show();
$('calcGo').addEventListener('click', () => { const c = document.querySelector('#form textarea'); if (c) c.value = 'Фасад ' + len.value + ' × ' + high.value + ' м, площадь лесов ' + len.value * high.value + ' м².'; });
})();
