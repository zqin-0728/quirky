/* Quirky · Loader (Week 1) · Feedback family · determinate
   Zero: a straight empty block track, a white paper circle (2 px ink) parked at the left.
   Progress: the circle rolls right and drags the fill, a thick Sunset grain band, into a wavy edge.
             The wave size follows the speed: fast = big waves; a stall springs it back to straight.
   The percentage sits inside the circle and rolls with it, so it is often upside down; each stall springs it upright.
   Completed: the wave snaps flat with a little overshoot, the circle pops and morphs into a
              scallop check sticker, which then leaves and the loader returns to zero. */
(() => {
'use strict';
const { el, css, SHAPES, GRAD, grainFilter, nextId, register } = window.Q;

css('qld-css', `
.qld { width: var(--w); user-select: none; -webkit-user-select: none; }
.qld-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 12px; }
.qld-name { font: 700 16px/24px var(--font); color: var(--text); }
.qld-val { display: inline-block; margin-left: auto; font: 700 16px/24px var(--font); font-variant-numeric: tabular-nums; color: var(--dim); transition: color 200ms ease; }
.qld-val.bump { animation: qld-bump var(--t-jump) var(--body); }
.qld.done .qld-val { color: var(--text); font-weight: 800; }
@keyframes qld-bump { 0% { transform: translateY(7px); opacity: .2; } 100% { transform: none; opacity: 1; } }
.qld svg.qld-bar { display: block; width: var(--w); height: 64px; overflow: visible; }
.qld-kn, .qld-ok { transform-box: fill-box; transform-origin: center; }
.qld-kn { transition: transform var(--t-morph-out) var(--settle), opacity var(--t-morph-out) var(--settle); }
.qld-ok { transform: scale(.3) rotate(-30deg); opacity: 0; filter: drop-shadow(0 0 0 #8A8A90); transition: transform var(--t-morph-out) var(--settle), opacity 160ms var(--settle), filter 160ms var(--settle), translate 160ms var(--settle); }
.qld-ok .ck { fill: none; stroke: var(--ink); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 30; stroke-dashoffset: 30; transition: stroke-dashoffset 120ms ease; }
.qld.done .qld-kn { transform: scale(.4); opacity: 0; }
/* once the check is drawn, the sticker rises onto a grey lip, like a keycap */
.qld.done .qld-ok { transform: none; opacity: 1; translate: 0 -3px; filter: drop-shadow(0 3px 0 #8A8A90); transition: transform var(--t-morph-in) var(--body) 60ms, opacity 140ms ease 60ms, translate var(--t-jump) var(--spin) 480ms, filter 240ms var(--settle) 480ms; }
.qld.done .qld-ok .ck { stroke-dashoffset: 0; transition: stroke-dashoffset var(--t-check) ease 300ms; }
/* the number rolls with the circle */
.qld-num { font: 800 10.5px/1 var(--font); letter-spacing: -.02em; fill: #111; text-anchor: middle; font-variant-numeric: tabular-nums; }
.qld-num.full { font-size: 9.5px; }

.qld-frame { width: 600px; padding: 32px 40px 36px; border-radius: 24px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
.qld-go { display: inline-flex; align-items: center; gap: 8px; height: 44px; margin-top: 20px; padding: 0 18px; border: 0; border-radius: 8px; background: var(--track);
  font: 700 15px/20px var(--font); color: var(--text); cursor: pointer; outline: none; transition: background-color 200ms ease, color 200ms ease, transform var(--t-jump) var(--body); }
.qld-go svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.qld-go:not(:disabled):hover { background: var(--track-hover); animation: wiggle var(--t-wiggle) ease; }
.qld-go:not(:disabled):active { transform: scale(1.07, .86) translateY(2px); transition-duration: var(--t-press); animation: none; }
.qld-go:disabled { cursor: default; color: var(--disabled); background: transparent; box-shadow: inset 0 0 0 2px var(--line); }
.qld-go:focus-visible { outline: 2px dashed var(--text); outline-offset: 4px; }
`);

const H = 24, R = 20, CY = 32, TOP = CY - H / 2, BOT = CY + H / 2, RAD = 8, LAMBDA = 30;
// a real load: bursts and stalls. [to %, ms]
// SCRIPT runs in the modal; CALM is the gallery card, where bursts this fast were dizzying
const CALM = [[16, 410], [16, 650], [41, 660], [46, 1100], [79, 495], [79, 580], [92, 430], [100, 480]];
const SCRIPT = [[16, 300], [16, 650], [41, 420], [46, 1100], [79, 340], [79, 620], [92, 260], [93, 520], [100, 240]];
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function make(W, script = SCRIPT) {
  const id = nextId('ld'), g = GRAD.sunset;
  const root = el('div', 'qld'); root.style.setProperty('--w', W + 'px');
  const sc = SHAPES.scallop(46, 46);
  root.innerHTML = `<div class="qld-head"><span class="qld-name" id="${id}n">Printing sticker sheet</span><span class="qld-val"></span></div>
  <svg class="qld-bar" viewBox="0 0 ${W} 64" role="progressbar" aria-labelledby="${id}n" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
    <defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="${g[0]}"/><stop offset=".55" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></linearGradient>${grainFilter(id + 'f', 11)}</defs>
    <rect x="0" y="${TOP}" width="${W}" height="${H}" rx="${RAD}" fill="#26262C"/>
    <g filter="url(#${id}f)"><path class="qld-fill" fill="url(#${id}g)" d=""/></g>
    <g class="qld-at">
      <g class="qld-kn"><circle cx="0" cy="0" r="${R - 1}" fill="#F4F4F6" stroke="#111" stroke-width="2"/><g class="qld-roll"><text class="qld-num" y="3.8">0%</text></g></g>
      <g class="qld-ok"><path d="${sc}" transform="translate(-23 -23)" fill="#F4F4F6" stroke="#111" stroke-width="2" stroke-linejoin="round"/><path class="ck" d="M-8.5 .5l5.5 5.5 11-12"/></g>
    </g>
  </svg>`;
  const svg = root.querySelector('svg'), fill = root.querySelector('.qld-fill'), at = root.querySelector('.qld-at'), val = root.querySelector('.qld-val'), roll = root.querySelector('.qld-roll'), num = root.querySelector('.qld-num');

  const S = { p: 0, amp: 0, av: 0, target: 0, phase: 0, k: 260, c: 10, calm: false, a: 0, w: 0, up: null };
  const hx = p => R + (W - 2 * R) * p / 100;
  function draw() {
    const x1 = hx(S.p), n = Math.max(2, Math.ceil(x1 / 4)), A = S.amp;
    const y = (x, base) => {
      if (x <= RAD || x1 <= RAD) return base;
      const t = (x - RAD) / Math.max(1, x1 - RAD), env = Math.pow(Math.sin(Math.PI * Math.min(1, t)), .7);
      return base + A * env * Math.sin((x - S.phase) * 2 * Math.PI / LAMBDA);
    };
    let d = `M0,${TOP + RAD}Q0,${TOP} ${RAD},${TOP}`;
    for (let i = 1; i <= n; i++) { const x = RAD + (x1 - RAD) * i / n; d += `L${x.toFixed(1)},${y(x, TOP).toFixed(2)}`; }
    for (let i = n; i >= 1; i--) { const x = RAD + (x1 - RAD) * i / n; d += `L${x.toFixed(1)},${y(x, BOT).toFixed(2)}`; }
    d += `L${RAD},${BOT}Q0,${BOT} 0,${BOT - RAD}Z`;
    fill.setAttribute('d', d);
    at.setAttribute('transform', `translate(${x1.toFixed(1)} ${CY})`);
    roll.setAttribute('transform', `rotate(${(S.a * 180 / Math.PI).toFixed(1)})`);
  }
  let shown = -1;
  function setVal(text, bump) {
    if (val.textContent === text) return;
    val.textContent = text;
    if (bump) { val.classList.remove('bump'); void val.offsetWidth; val.classList.add('bump'); }
  }
  function showPct() { const v = Math.round(S.p); if (v !== shown) { shown = v; num.textContent = v + '%'; num.classList.toggle('full', v === 100); svg.setAttribute('aria-valuenow', v); } }

  // the number: rolls with the circle while it travels; when it stalls, a spring turns it the short way upright
  const TAU = Math.PI * 2;
  function spin(dx, speed, dt) {
    if (reduce()) { S.a = 0; return; }
    if (running && speed > 90) { S.a += dx / R; S.w = speed / R; S.up = null; return; }
    if (S.up === null) S.up = Math.round((S.a + Math.min(S.w, 6) * .12) / TAU) * TAU;
    S.w += (110 * (S.up - S.a) - 12 * S.w) * dt; S.a += S.w * dt;
  }

  // one loop drives progress, the wave spring, the wave travel and the rolling number
  let gen = 0, raf = 0, last = 0, seg = 0, segT = 0, from = 0, running = false, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function frame(now) {
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const p0 = S.p;
    if (running && seg < script.length) {
      const [to, ms] = script[seg]; segT += dt * 1000;
      const t = Math.min(1, segT / ms);
      S.p = from + (to - from) * ease(t);
      if (t >= 1) { seg++; segT = 0; from = to; if (seg === script.length) complete(); }
    }
    const speed = Math.abs(S.p - p0) / 100 * (W - 2 * R) / Math.max(dt, 1e-3); // px/s
    S.target = S.calm || reduce() ? 0 : Math.min(11, speed * .016);
    S.av += (S.k * (S.target - S.amp) - S.c * S.av) * dt; S.amp += S.av * dt;
    S.phase += (40 + speed * .6) * dt; // waves travel along the band, faster when it runs
    spin((S.p - p0) / 100 * (W - 2 * R), speed, dt);
    draw(); if (running) showPct();
    const settled = !running && Math.abs(S.amp) < .02 && Math.abs(S.av) < .02 && (S.up === null || (Math.abs(S.a - S.up) < .01 && Math.abs(S.w) < .05));
    if (settled) { S.amp = 0; S.av = 0; S.w = 0; if (S.up !== null) S.a = S.up; draw(); raf = 0; last = 0; return; }
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };

  function complete() {
    running = false;
    S.p = 100; showPct();
    // snap flat with a little overshoot: a stiff spring, kicked the other way
    S.k = 420; S.c = 11; S.av = -S.amp * 30; S.calm = true;
    // one thing at a time: flat wave, circle turns into the check, the check is drawn, it stands up, then the word
    later(() => root.classList.add('done'), 180);
    later(() => setVal('Printed!', true), 960);
    later(() => reset(true), 2600);
    api.onDone && api.onDone();
  }
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function reset(anim) {
    clear(); running = false; root.classList.remove('done'); S.calm = true; setVal('');
    if (!anim) { S.a = 0; S.w = 0; S.up = null; S.p = 0; S.amp = 0; S.av = 0; shown = -1; showPct(); draw(); return; }
    // the check leaves, then the band slides home quietly
    later(() => {
      const p1 = S.p, t0 = performance.now(), my = gen, a1 = reduce() ? 0 : Math.round((W - 2 * R) / R / TAU) * TAU; // it rolls back the way it came
      const back = now => { if (my !== gen) return; const t = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - t, 3); S.p = p1 * (1 - e); S.a = a1 * (1 - e); showPct(); draw(); if (t < 1) requestAnimationFrame(back); else { shown = -1; showPct(); api.onReset && api.onReset(); } };
      requestAnimationFrame(back);
    }, 240);
  }
  function start() {
    clear(); gen++; root.classList.remove('done');
    setVal(''); S.a = 0; S.w = 0; S.up = null;
    running = true; seg = 0; segT = 0; from = 0; S.p = 0; S.calm = false; S.k = 260; S.c = 10; shown = -1;
    kick();
  }
  function setStatic(p) { clear(); gen++; running = false; setVal(''); S.a = 0; S.w = 0; S.up = null; S.p = p; S.amp = 0; S.av = 0; shown = -1; showPct(); draw(); }
  const api = { root, start, reset, setStatic, isRunning: () => running };
  draw();
  return api;
}

register({
  id: 'loader', name: 'Loader', week: 1, fam: 'feedback',
  lede: 'A determinate loader. At zero it is a straight block track with a white paper circle parked at the left. As the load runs, the circle drags the fill, a thick Sunset grain band, into a wavy edge, and the wave size follows the speed: a burst throws big waves, a stall springs them back to straight. The percentage rides inside the circle and rolls with it, upside down half the time, and every stall springs it upright. At 100% the wave snaps flat, the circle turns into a scallop check sticker that stands up once its check is drawn, then the loader quietly returns to zero.',

  // card: static mid-load; on hover it runs a full load, check included
  card(host) {
    const L = make(283, CALM);
    L.root.style.translate = '0 5px'; // optical centering: the bar's box has empty space under it
    host.append(L.root);
    L.setStatic(64);
    let d = 0, loop = 0;
    L.onReset = () => { if (loop) loop = setTimeout(() => L.start(), 500); };
    return {
      start() { clearTimeout(d); clearTimeout(loop); loop = 1; d = setTimeout(() => L.start(), 250); },
      stop() { clearTimeout(d); clearTimeout(loop); loop = 0; L.setStatic(64); L.root.classList.remove('done'); },
    };
  },

  // modal: waits at 0% until Print is pressed
  modal(host) {
    const fr = el('section', 'qld-frame');
    fr.setAttribute('aria-label', 'Loader');
    const L = make(520);
    const go = el('button', 'qld-go', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><path d="M7 14h10v6H7z"/></svg><span>Print sticker sheet</span>');
    go.type = 'button';
    const live = el('p', 'sr'); live.setAttribute('aria-live', 'polite');
    go.addEventListener('click', () => { go.disabled = true; go.lastChild.textContent = 'Printing…'; L.start(); });
    L.onDone = () => { live.textContent = 'Sticker sheet printed'; };
    L.onReset = () => { go.disabled = false; go.lastChild.textContent = 'Print sticker sheet'; };
    fr.append(L.root, go, live);
    host.append(fr);
  },
});
})();
