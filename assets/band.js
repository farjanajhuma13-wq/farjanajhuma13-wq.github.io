/* Home page figure: band diagram of an illuminated p-n junction.
   Depletion approximation, symmetric doping 1e16 cm^-3, relative permittivity 12,
   band gap 1.4 eV, Fermi levels 0.15 eV from the band edges, so Vbi = 1.1 V. */
{
const cv = document.getElementById('band'), c = cv.getContext('2d');
const vEl = document.getElementById('bias'), lEl = document.getElementById('wave'), btn = document.getElementById('pause');
const vo = document.getElementById('biasOut'), lo = document.getElementById('waveOut'), cap = document.getElementById('bandCap');
const EG = 1.4, D = 0.15, VBI = EG - 2 * D, X = 1.25; // x axis runs from -X to X micrometres
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let V = 0, L = 620, w = 0, h = 0, paused = still, seen = true, items = [], next = 0, last = 0;

const W = () => 0.515 * Math.sqrt(VBI - V);          // depletion width, micrometres
const U = x => {                                     // band shift relative to the p side, eV
  const d = W() / 2, B = VBI - V;
  if (x <= -d) return 0; if (x >= d) return -B;
  const t = (x + d) / (2 * d);
  return t < .5 ? -2 * B * t * t : -B + 2 * B * (1 - t) * (1 - t);
};
const px = x => w * (.5 + x / (2 * X));
const py = E => h * .5 - (E - (EG - (VBI - V)) / 2) * h / 5.3;
const colour = nm => {
  if (nm > 720) return '#d9cdd2';
  const s = [[400, 178, 130, 255], [450, 120, 160, 255], [490, 90, 225, 255], [530, 110, 255, 120], [580, 255, 236, 60], [620, 255, 160, 60], [720, 255, 110, 100]];
  let i = 1; while (nm > s[i][0]) i++;
  const a = s[i - 1], b = s[i], t = (nm - a[0]) / (b[0] - a[0]);
  return `rgb(${[1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * t))})`;
};
const line = (f, a = -X, b = X) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const x = a + (b - a) * i / 90; c[i ? 'lineTo' : 'moveTo'](px(x), py(f(x))); } c.stroke(); };
const dot = (x, E, solid) => { c.beginPath(); c.arc(px(x), py(E) + (solid ? -9 : 9), 6, 0, 7); c.lineWidth = 2; c.strokeStyle = c.fillStyle = '#ffd021'; solid ? c.fill() : c.stroke(); };
const wave = (x, y, col) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); const p = 7 + (L - 400) / 60; for (let i = 0; i <= 54; i++) c[i ? 'lineTo' : 'moveTo'](x + 6 * Math.sin(i / p * 6.283) * Math.sin(i / 54 * 3.1416), y - 54 + i); c.stroke(); };

function draw() {
  c.clearRect(0, 0, w, h);
  const d = W() / 2, ec = x => EG + U(x), ev = x => U(x), fs = w < 460 ? 13 : 15;
  c.fillStyle = '#6b1d41'; c.fillRect(px(-d), 0, px(d) - px(-d), h);
  c.lineWidth = 3.5; c.strokeStyle = '#fff'; line(ec); line(ev);
  c.lineWidth = 1.5; c.strokeStyle = '#ecd9e1'; c.setLineDash([7, 6]);
  line(() => D, -X, d); line(() => D + V, -d, X); c.setLineDash([]);
  c.font = `500 ${fs}px Archivo, sans-serif`; c.fillStyle = '#fff';
  c.textAlign = 'left'; c.fillText('Conduction band', 2, py(EG) - 12); c.fillText('Valence band', 2, py(0) + 38);
  c.fillText('p-type', 2, h - 8);
  c.textAlign = 'right'; c.fillText('n-type', w - 2, h - 8);
  if (w > 380) { c.fillStyle = '#ecd9e1'; c.fillText('Fermi level', w - 2, py(D + V) + 20); }
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(w < 460 ? W().toFixed(2) + ' µm' : `Field region ${W().toFixed(2)} µm`, px(0), h - 8);
  for (const p of items) {
    if (p.s === 0) wave(px(p.x), p.y, colour(p.l));
    else { c.globalAlpha = Math.max(0, Math.min(1, p.f)); dot(p.xe, ec(p.xe) + p.hot, true); dot(p.xh, ev(p.xh), false); c.globalAlpha = 1; }
  }
}
function step(dt) {
  next -= dt;
  if (next <= 0) { next = 1.15; items.push({ s: 0, x: (Math.random() - .5) * W() * .7, y: 0, l: L }); }
  for (const p of items) {
    if (p.s === 0) {
      p.y += h * .5 * dt; const E = 1239.84 / p.l;
      if (E >= EG && p.y >= py(U(p.x) + EG / 2)) Object.assign(p, { s: 1, xe: p.x, xh: p.x, hot: E - EG, f: 1.6 });
      if (p.y > h + 60) p.f = -1;
    } else {
      p.hot *= Math.exp(-6 * dt); const v = (.25 + .22 * (VBI - V)) * dt;
      p.xe += v; p.xh -= v; if (p.xe > X * .75) p.f -= 1.6 * dt;
    }
  }
  items = items.filter(p => !(p.f <= 0));
}
function posed() { items = 1239.84 / L >= EG ? [{ s: 0, x: 0, y: py(EG) - 24, l: L }, { s: 1, xe: W() * .32, xh: -W() * .32, hot: 0, f: 1 }] : [{ s: 0, x: 0, y: h * .8, l: L }]; }
function read() {
  V = +vEl.value; L = +lEl.value;
  const E = 1239.84 / L, ok = E >= EG;
  vo.textContent = (V > 0 ? '+' : V < 0 ? '−' : '') + Math.abs(V).toFixed(2) + ' V';
  lo.textContent = `${L} nm, ${E.toFixed(2)} eV`;
  cap.textContent = !ok ? `Light at ${L} nm carries less energy than the 1.4 eV gap, so it passes straight through. Shorten the wavelength below about 885 nm to free charge.`
    : V < -.02 ? 'As a photodetector: reverse bias widens the field region, so more of the charge freed by light is swept out and read as a signal.'
    : V > .02 ? 'As a solar cell: the junction pushes light-generated current against a forward voltage, and that delivers power.'
    : 'At zero bias, the built-in field alone separates each electron (filled) from its hole (open). Move the sliders to turn the junction into a photodetector or a solar cell.';
  if (paused) { posed(); draw(); }
}
function size() { const r = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; c.setTransform(r, 0, 0, r, 0, 0); if (paused) posed(); draw(); }
function loop(t) { if (paused || !seen) return; step(Math.min(.05, (t - last) / 1000)); last = t; draw(); requestAnimationFrame(loop); }
const go = () => { last = performance.now(); requestAnimationFrame(loop); };
vEl.oninput = lEl.oninput = read;
btn.textContent = paused ? 'Play' : 'Pause';
btn.onclick = () => { paused = !paused; btn.textContent = paused ? 'Play' : 'Pause'; if (!paused) { items = []; next = 0; go(); } };
new ResizeObserver(size).observe(cv);
new IntersectionObserver(e => { const was = seen; seen = e[0].isIntersecting; if (seen && !was) go(); }).observe(cv);
document.fonts?.ready.then(draw);
read(); size(); go();
}
