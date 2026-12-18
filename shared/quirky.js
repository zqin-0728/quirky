/* Quirky · shared layer: palette, Week 8 shape library, drawing helpers, component registry */
(() => {
'use strict';
const f = n => +n.toFixed(2);
let uid = 0;
const nextId = (p = 'q') => p + (++uid);

/* ---------- Palette ---------- */
const GRAD = {
  candy: ['#FF4FD8', '#FF8A3D', '#FFE45C'],
  aurora: ['#3355FF', '#9B4DFF', '#FF4FD8'],
  acid: ['#DDFF5A', '#5AF0C8', '#3DA9FF'],
  sunset: ['#FF2A2A', '#FF6A3D', '#FFB84D'],
};
const FAM = {
  action: { name: 'Action', flat: '#D946EF', ink: '#fff', grad: 'candy' },
  feedback: { name: 'Feedback', flat: '#FF2A2A', ink: '#fff', grad: 'sunset' },
  input: { name: 'Input', flat: '#DDFF5A', ink: '#111', grad: 'acid' },
  choose: { name: 'Choose', flat: '#3355FF', ink: '#fff', grad: 'aurora' },
};

/* ---------- Shapes (Week 8 library, plus sparkle, wavy edge, star) ---------- */
function pill(w, h) { const r = h / 2; return `M${f(r)},0H${f(w - r)}A${f(r)},${f(r)} 0 0 1 ${f(w - r)},${f(h)}H${f(r)}A${f(r)},${f(r)} 0 0 1 ${f(r)},0Z`; }
function rrect(w, h, r) { return `M${r},0H${f(w - r)}Q${f(w)},0 ${f(w)},${r}V${f(h - r)}Q${f(w)},${f(h)} ${f(w - r)},${f(h)}H${r}Q0,${f(h)} 0,${f(h - r)}V${r}Q0,0 ${r},0Z`; }
function block(w, h) { return rrect(w, h, 8); }
function bowtie(w, h) { const c = h * .3, m = h / 2; return `M0,0H${f(w)}V${f(m - c)}A${f(c)},${f(c)} 0 0 0 ${f(w)},${f(m + c)}V${f(h)}H0V${f(m + c)}A${f(c)},${f(c)} 0 0 0 0,${f(m - c)}Z`; }
function ticket(w, h) { const c = h * .3, m = h / 2; return `M${f(c)},0H${f(w - c)}V${f(m - c)}A${f(c)},${f(c)} 0 0 1 ${f(w - c)},${f(m + c)}V${f(h)}H${f(c)}V${f(m + c)}A${f(c)},${f(c)} 0 0 1 ${f(c)},${f(m - c)}Z`; }
function ribbon(w, h) { const n = h * .3; return `M0,0H${f(w)}L${f(w - n)},${f(h / 2)}L${f(w)},${f(h)}H0L${f(n)},${f(h / 2)}Z`; }
function cloud(w, h) {
  const d = h * .34; let i = d / 2, k, m, st, ss;
  for (let it = 0; it < 2; it++) {
    k = Math.max(2, Math.round((w - 2 * i) / d)); st = (w - 2 * i) / k;
    m = Math.max(1, Math.round((h - 2 * i) / d)); ss = (h - 2 * i) / m;
    i = Math.max(st, ss) / 2;
  }
  const x0 = i, x1 = w - i, y0 = i, y1 = h - i, arc = (x, y, r) => `A${f(r)},${f(r)} 0 0 1 ${f(x)},${f(y)}`;
  let p = `M${f(x0)},${f(y0)}`;
  for (let j = 1; j <= k; j++) p += arc(x0 + st * j, y0, st / 2);
  for (let j = 1; j <= m; j++) p += arc(x1, y0 + ss * j, ss / 2);
  for (let j = 1; j <= k; j++) p += arc(x1 - st * j, y1, st / 2);
  for (let j = 1; j <= m; j++) p += arc(x0, y1 - ss * j, ss / 2);
  return p + 'Z';
}
function wavy(w, h) {
  const a = h * .05, n = Math.max(4, Math.round(w / (h * .42))), s = w / n;
  let p = `M0,${f(a)}`;
  for (let i = 0; i < n; i++) p += `Q${f(s * i + s / 2)},${f(i % 2 ? 3 * a : -a)} ${f(s * (i + 1))},${f(a)}`;
  p += `L${f(w)},${f(h - a)}`;
  for (let i = 0; i < n; i++) p += `Q${f(w - s * i - s / 2)},${f(i % 2 ? h - 3 * a : h + a)} ${f(w - s * (i + 1))},${f(h - a)}`;
  return p + 'Z';
}
function star(w, h, n = 8) {
  const s = Math.min(w, h), cx = w / 2, cy = h / 2, R = s / 2, hw = s * (n <= 4 ? .17 : n <= 6 ? .15 : .14), ri = hw / Math.sin(Math.PI / n), pts = [];
  for (let k = 0; k < n; k++) {
    const a = k * 2 * Math.PI / n - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    pts.push([cx + R * ca + hw * sa, cy + R * sa - hw * ca], [cx + R * ca - hw * sa, cy + R * sa + hw * ca]);
    const b = a + Math.PI / n; pts.push([cx + ri * Math.cos(b), cy + ri * Math.sin(b)]);
  }
  return 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
}
function asterisk(w, h) {
  const s = Math.min(w, h), cx = w / 2, cy = h / 2, R = s / 2, hw = s * .14, ri = hw / Math.sin(Math.PI / 8), pts = [];
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a);
    pts.push([cx + R * ca + hw * sa, cy + R * sa - hw * ca], [cx + R * ca - hw * sa, cy + R * sa + hw * ca]);
    const b = a + Math.PI / 8; pts.push([cx + ri * Math.cos(b), cy + ri * Math.sin(b)]);
  }
  return 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
}
function flower(w, h) {
  const s = Math.min(w, h), cx = w / 2, cy = h / 2, n = 8, rv = s * .3, pr = s * .17; let p = '';
  for (let k = 0; k <= n; k++) { const a = (k + .5) / n * Math.PI * 2, x = cx + rv * Math.cos(a), y = cy + rv * Math.sin(a); p += k === 0 ? `M${f(x)},${f(y)}` : `A${f(pr)},${f(pr)} 0 1 1 ${f(x)},${f(y)}`; }
  return p + 'Z';
}
function scallop(w, h) {
  const s = Math.min(w, h), cx = w / 2, cy = h / 2, n = 12, rv = s * .42, pr = s * .115; let p = '';
  for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, x = cx + rv * Math.cos(a), y = cy + rv * Math.sin(a); p += k === 0 ? `M${f(x)},${f(y)}` : `A${f(pr)},${f(pr)} 0 0 1 ${f(x)},${f(y)}`; }
  return p + 'Z';
}
function sparkle(w, h) {
  const s = Math.min(w, h), cx = w / 2, cy = h / 2, R = s / 2, k = s * .07;
  return `M${f(cx)},${f(cy - R)}Q${f(cx + k)},${f(cy - k)} ${f(cx + R)},${f(cy)}Q${f(cx + k)},${f(cy + k)} ${f(cx)},${f(cy + R)}Q${f(cx - k)},${f(cy + k)} ${f(cx - R)},${f(cy)}Q${f(cx - k)},${f(cy - k)} ${f(cx)},${f(cy - R)}Z`;
}
function circle(w, h) { const r = Math.min(w, h) / 2; return `M${f(w / 2 - r)},${f(h / 2)}A${f(r)},${f(r)} 0 1 1 ${f(w / 2 + r)},${f(h / 2)}A${f(r)},${f(r)} 0 1 1 ${f(w / 2 - r)},${f(h / 2)}Z`; }
function squircle(w, h) { const r = Math.min(w, h) * .3; return rrect(w, h, f(r)); }
const SHAPES = { pill, rrect, block, bowtie, ticket, ribbon, cloud, wavy, star, asterisk, flower, scallop, sparkle, circle, squircle };

/* ---------- Drawing ---------- */
function grainFilter(id, seed) {
  return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed}" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 -.45" result="g"/>
    <feComposite in="g" in2="SourceGraphic" operator="in" result="gm"/>
    <feBlend in="gm" in2="SourceGraphic" mode="overlay"/></filter>`;
}
function gradDef(id, g) {
  const st = GRAD[g];
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${st[0]}"/><stop offset=".55" stop-color="${st[1]}"/><stop offset="1" stop-color="${st[2]}"/></linearGradient>`;
}
// o: { flat, grad, stroke ('grad' or a color), sw }
function svgShape(shape, w, h, o = {}) {
  const id = nextId('u'), sw = o.sw || 0, inset = sw / 2;
  let defs = '', fill = o.flat || 'none', stroke = 'none', filt = '';
  if (o.grad) {
    defs = gradDef(id + 'g', o.grad) + grainFilter(id + 'f', (uid * 7) % 90);
    filt = ` filter="url(#${id}f)"`;
    if (o.stroke === 'grad') stroke = `url(#${id}g)`; else fill = `url(#${id}g)`;
  }
  if (o.stroke && o.stroke !== 'grad') stroke = o.stroke;
  const d = SHAPES[shape](w - sw, h - sw);
  return `<svg width="${w}" height="${h}" viewBox="${-inset} ${-inset} ${w} ${h}" aria-hidden="true"><defs>${defs}</defs><g class="spin"${filt}><path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/></g></svg>`;
}
// full-bleed grainy gradient rect (clipped by its container's radius)
function gradRect(w, h, g) {
  const id = nextId('r');
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs>${gradDef(id + 'g', g)}${grainFilter(id + 'f', (uid * 5) % 90)}</defs><g filter="url(#${id}f)"><rect width="${w}" height="${h}" fill="url(#${id}g)"/></g></svg>`;
}

/* ---------- Stickers that size to their label (cover) ---------- */
function renderStickers(scope = document) {
  scope.querySelectorAll('.stk').forEach(el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    let body = el.querySelector(':scope > .stk-body');
    if (!body) { body = document.createElement('span'); body.className = 'stk-body'; el.prepend(body); }
    const o = { flat: el.dataset.flat, grad: el.dataset.grad, stroke: el.dataset.stroke, sw: +el.dataset.sw || 0 };
    body.innerHTML = svgShape(el.dataset.shape, w, h, o);
    body.firstChild.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    el.style.setProperty('--ink', el.dataset.ink || '#fff');
  });
}

/* ---------- Small DOM helpers ---------- */
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const css = (id, text) => { if (document.getElementById(id)) return; const s = el('style'); s.id = id; s.textContent = text; document.head.append(s); };

/* ---------- Component registry ----------
   Each component file calls Q.register({
     id, name, week, fam,
     lede: 'one paragraph for the modal',
     card(host)  -> { start(), stop() }   // static best state; start/stop = hover demo loop
     modal(host) -> optional cleanup fn   // the full, working design
     ds(host)    -> optional              // Design Space below the fold
   }) */
const registry = {};
const register = c => { registry[c.id] = c; };

window.Q = { f, nextId, GRAD, FAM, SHAPES, grainFilter, gradDef, svgShape, gradRect, renderStickers, el, css, registry, register };
})();
