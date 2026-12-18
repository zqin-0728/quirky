/* Quirky · Buttons (Week 8) · Action family · direction A "sticker physics"
   Primary: Candy grain ticket (asterisk when icon only). Hover wiggles and the grain shimmers,
            press squashes it like a thumb on a sticker, release pops it.
   Remix (from Week 8) steps every sticker through four looks, shape and color; Undo steps back. Look 1 is the set described here.
   Secondary: flat blue bowtie (squircle when icon only).
   Tertiary: Acid outline pill (circle when icon only), turns 45° on hover.
   Disabled: the sticker not placed yet, a dashed outline on the backing paper. Undo starts there
             and the sticker slaps in (pop) after the first Remix.
   Mode group (Dark / Light / Mixed): the selected black sticker jumps; container and selected shape follow the look. Light adds ink outlines.
   Display (Compact / Standard / Labeled), kept from Week 8. */
(() => {
'use strict';
const { el, css, svgShape, SHAPES, register } = window.Q;

css('qbt-css', `
.qbt { --qf-bg: transparent; --qf-line: transparent; --qf-text: var(--text); --qf-dim: var(--dim); --qf-faint: var(--faint);
  --qf-track: var(--track); --qf-track-hover: var(--track-hover); --qf-dis: var(--disabled);
  display: flex; flex-direction: column; align-items: center; color: var(--qf-text); user-select: none; -webkit-user-select: none; }
.qbt[data-mode="light"] { --qf-bg: #F2EEE4; --qf-line: #E2DCCD; --qf-text: #111; --qf-dim: rgba(17,17,17,.58); --qf-faint: rgba(17,17,17,.4);
  --qf-track: #E2DCCD; --qf-track-hover: #D8D1C0; --qf-dis: rgba(17,17,17,.3); }
.qbt-frame { width: 640px; padding: 48px 40px 32px; border-radius: 24px; background: var(--qf-bg); box-shadow: inset 0 0 0 1px var(--qf-line);
  transition: background-color 420ms ease, box-shadow 420ms ease, color 300ms ease; }
.qbt-frame:not([data-mode="light"]) { --qf-bg: var(--surface); --qf-line: var(--line); }

/* mode group: Block tier, the selected block jumps */
.qbt-grp { position: relative; width: 360px; height: 52px; flex: none; }
.qbt-gbg { position: absolute; inset: 0; pointer-events: none; }
.qbt-gbg svg { position: absolute; top: 0; height: 52px; display: block; }
.qbt-gbg path { transition: fill 240ms ease; }
/* Remix: the container squashes flat, swaps its shape, springs back */
.qbt-grp.swap { animation: qbt-swap var(--t-pop) var(--pop-ease); }
@keyframes qbt-swap { 0% { transform: none; } 38% { transform: scale(1.05, .5); } 72% { transform: scale(.98, 1.1); } 100% { transform: none; } }
.qbt-blk { position: absolute; left: 0; top: 6px; width: 112px; height: 40px; transform: translateX(var(--bx, 8px)); transition: transform var(--t-jump) var(--body); pointer-events: none; }
.qbt-blk svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.qbt-grp:active .qbt-blk svg { transform: scale(1.07, .86); transition: transform var(--t-press) ease; }
.qbt-opt { position: absolute; top: 0; width: 116px; height: 52px; padding: 0; border: 0; background: none; cursor: pointer; outline: none; z-index: 1;
  font: 800 13px/20px var(--font); letter-spacing: .16em; text-transform: uppercase; color: var(--g-dim); transition: color 240ms ease; }
.qbt-opt:hover { color: var(--g-ink); }
.qbt-opt[aria-checked="true"] { color: var(--g-on); }
.qbt-opt:nth-of-type(1) { left: 6px; } .qbt-opt:nth-of-type(2) { left: 122px; } .qbt-opt:nth-of-type(3) { left: 238px; }
.qbt-opt:focus-visible { outline: 2px dashed var(--g-ink); outline-offset: 4px; border-radius: 10px; }
.qbt-cap { margin: 14px 0 0; font: 500 12px/18px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--qf-faint); }

/* the buttons */
.qbt-row { display: flex; align-items: center; gap: 20px; margin-top: 44px; }
.qbt.card-mode .qbt-row { margin-top: 36px; }
.qbt-b { position: relative; display: inline-flex; flex: none; width: 60px; height: 60px; padding: 0; border: 0; background: none; cursor: pointer; outline: none;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.qbt-body { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; transition: transform var(--t-jump) var(--body); }
.qbt-shape { position: absolute; inset: 0; pointer-events: none; }
.qbt-shape svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.qbt-shape .spin { transform-box: fill-box; transform-origin: center; transition: transform var(--t-turn) var(--spin); }
.qbt-lab { position: relative; display: inline-flex; align-items: center; white-space: nowrap; font: 700 18px/24px var(--font); letter-spacing: -.005em; color: var(--lab, #fff); transition: color 300ms ease; }
.qbt-b .ico { display: inline-flex; width: 22px; height: 22px; flex: none; overflow: hidden; transition: width 380ms ease, opacity 220ms ease; }
.qbt-b .ic { width: 22px; height: 22px; flex: none; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.qbt-b .txt { display: inline-block; max-width: 220px; margin-left: 10px; overflow: hidden; transition: max-width 380ms ease, margin 380ms ease, opacity 220ms ease; }
.qbt-b.k-i .txt { max-width: 0; margin-left: 0; opacity: 0; }
.qbt-b.k-t .ico { width: 0; opacity: 0; }
.qbt-b.k-t .txt { margin-left: 0; }
.qbt-b .txt.bump { animation: qbt-bump var(--t-jump) var(--body); }
@keyframes qbt-bump { 0% { transform: translateY(7px); opacity: .2; } 100% { transform: none; opacity: 1; } }
/* hover: a quick wiggle, badge shapes turn 45° */
.qbt-b:not(.dis):hover .qbt-body, .qbt-b.st-hover .qbt-body { animation: wiggle var(--t-wiggle) ease; transform: scale(1.04); }
.qbt-b:not(.dis):hover .turns .spin, .qbt-b.st-hover .turns .spin { transform: rotate(45deg); }
/* press: squashed like a sticker under a thumb */
.qbt-b:not(.dis):active .qbt-body, .qbt-b.st-press .qbt-body { transform: scale(1.07, .86) translateY(3px); transition-duration: var(--t-press); animation: none; }
/* release: the loud one pops; a disabled sticker slapping in pops too */
.qbt-b.pop .qbt-body { animation: pop var(--t-pop) var(--pop-ease) !important; }
.qbt-b:focus-visible .qbt-body { outline: 2px dashed var(--qf-text); outline-offset: 6px; border-radius: 14px; }
/* disabled: the empty spot on the backing paper */
.qbt-b.dis { cursor: default; }
.qbt-b.dis .qbt-shape { color: var(--qf-dis); }
.qbt-b.dis .qbt-shape path { stroke-dasharray: 7 6; }
.qbt-b.dis .qbt-lab { color: var(--qf-dis); }
/* tooltip for icon-only */
.qbt-b.tip::after { content: attr(data-tip); position: absolute; left: 50%; bottom: calc(100% + 12px); transform: translate(-50%, 4px);
  padding: 4px 10px; border-radius: 8px; white-space: nowrap; font: 700 13px/18px var(--font); color: var(--qf-bg, #000); background: var(--qf-text);
  opacity: 0; transition: opacity 160ms ease, transform 240ms ease; pointer-events: none; z-index: 5; }
.qbt-frame:not([data-mode="light"]) .qbt-b.tip::after { color: var(--ink); }
.qbt-b.tip:not(.dis):hover::after, .qbt-b.tip:focus-visible::after, .qbt-b.tip.tip-show::after { opacity: 1; transform: translate(-50%, 0); }

.qbt-hint { margin: 32px 0 0; font: 500 14px/20px var(--font); color: var(--qf-faint); }

/* display versions, kept from Week 8 */
.qbt-ver { display: flex; align-items: center; gap: 4px; margin-top: 32px; padding-top: 20px; width: 100%; justify-content: center; box-shadow: inset 0 1px 0 var(--qf-line); }
.qbt-frame:not([data-mode="light"]) .qbt-ver { box-shadow: inset 0 1px 0 var(--line); }
.qbt-ver-h { margin-right: 10px; font: 500 12px/18px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--qf-faint); }
.qbt-v { padding: 6px 10px; border: 0; background: none; cursor: pointer; outline: none; font: 700 14px/20px var(--font); color: var(--qf-dim);
  text-decoration: underline 2px transparent; text-underline-offset: 7px; transition: color 200ms ease, text-decoration-color 200ms ease; }
.qbt-v:hover { color: var(--qf-text); }
.qbt-v[aria-checked="true"] { color: var(--qf-text); text-decoration-color: var(--magenta); }
.qbt-v:focus-visible { outline: 2px dashed var(--qf-text); outline-offset: 2px; border-radius: 6px; }
`);

const ICON = {
  remix: '<path d="M4 7h11l-3-3M20 17H9l3 3"/><path d="M4 7v3M20 17v-3"/>',
  save: '<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/>',
  undo: '<path d="M9 7 4.5 11.5 9 16"/><path d="M5 11.5h9.5a5 5 0 0 1 0 10H11"/>',
  check: '<path d="M5.5 12.5 10 17l8.5-9.5"/>',
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const VERSIONS = { compact: ['i', 'i', 'i'], standard: ['it', 't', 'i'], labeled: ['it', 'it', 'it'] };
const MODES = { dark: 'Black page · neon stickers', light: 'Paper page · printed stickers, ink outlines', mixed: 'Black page · a paper sticker among the neon' };
const TIERS = [
  { tier: 'primary', icon: 'remix', text: 'Remix', name: 'Remix', alt: 'Remixed!' },
  { tier: 'secondary', icon: 'save', text: 'Save style', name: 'Save style', alt: 'Saved!' },
  { tier: 'tertiary', icon: 'undo', text: 'Undo', name: 'Undo remix', alt: 'Undo' },
];

/* Remix steps through these. The first is this component's own set, the other three come from Week 8.
   g = mode group: box shape, selected shape, color · r / s / u = Remix, Save, Undo: shape with text, shape icon only, color */
const LOOKS = [
  { name: 'Candy', g: { box: 'box', sel: 'ticket', flat: 'lime' }, r: { wide: 'ticket', badge: 'asterisk', grad: 'candy' }, s: { wide: 'bowtie', badge: 'squircle', flat: 'blue' }, u: { wide: 'pill', badge: 'circle', grad: 'acid' } },
  { name: 'Electric', g: { box: 'pill', sel: 'pill', flat: 'magenta' }, r: { wide: 'pill', badge: 'scallop', grad: 'aurora' }, s: { wide: 'ticket', badge: 'circle', flat: 'lime' }, u: { wide: 'pill', badge: 'asterisk', grad: 'candy' } },
  { name: 'Sunset', g: { box: 'bowtie', sel: 'block', flat: 'blue' }, r: { wide: 'ribbon', badge: 'flower', grad: 'sunset' }, s: { wide: 'cloud', badge: 'scallop', flat: 'white' }, u: { wide: 'block', badge: 'circle', grad: 'aurora' } },
  { name: 'Acid', g: { box: 'ticket', sel: 'bowtie', flat: 'white' }, r: { wide: 'cloud', badge: 'squircle', grad: 'acid' }, s: { wide: 'pill', badge: 'circle', flat: 'magenta' }, u: { wide: 'bowtie', badge: 'scallop', grad: 'sunset' } },
];
const FLAT = { lime: ['#DDFF5A', '#111'], blue: ['#3355FF', '#fff'], magenta: ['#D946EF', '#111'], white: ['#F4F4F6', '#111'] };
const KEY = { primary: 'r', secondary: 's', tertiary: 'u' };

let TXT = null;
function measure() {
  const c = document.createElement('canvas').getContext('2d');
  c.font = "700 18px 'Bricolage Grotesque', system-ui, sans-serif";
  TXT = TIERS.map(t => Math.max(c.measureText(t.text).width, c.measureText(t.alt).width) + 2);
}
const widthOf = (kind, tw) => Math.ceil(kind === 'i' ? 60 : kind === 't' ? 56 + tw : 88 + tw);

/* one sticker button */
function Btn(spec, root) {
  const b = el('button', 'qbt-b');
  b.type = 'button'; b.dataset.tier = spec.tier; b.setAttribute('aria-label', spec.name);
  b.innerHTML = `<span class="qbt-body"><span class="qbt-shape"></span><span class="qbt-lab"><span class="ico">${ic(spec.icon)}</span><span class="txt">${spec.text}</span></span></span>`;
  const shapeHost = b.querySelector('.qbt-shape'), txt = b.querySelector('.txt'), ico = b.querySelector('.ico');
  const o = { el: b, spec, kind: 'it', dis: false, look: 0 };
  o.render = () => {
    const m = root.dataset.mode, w = parseFloat(b.style.width) || b.offsetWidth || 60, badge = o.kind === 'i';
    const L = LOOKS[o.look][KEY[spec.tier]], shape = badge ? L.badge : L.wide;
    let opt, lab;
    if (spec.tier === 'primary') { opt = { grad: L.grad }; lab = L.grad === 'aurora' ? '#fff' : '#111'; if (m === 'light') Object.assign(opt, { stroke: '#111', sw: 2 }); }
    else if (spec.tier === 'secondary') {
      if (m === 'mixed') { opt = { flat: '#F4F4F6', stroke: '#111', sw: 2 }; lab = '#111'; }
      else { opt = { flat: FLAT[L.flat][0] }; lab = FLAT[L.flat][1]; if (m === 'light') Object.assign(opt, { stroke: '#111', sw: 2 }); }
    } else { opt = { stroke: 'grad', grad: L.grad, sw: 3 }; lab = 'var(--qf-text)'; }
    if (o.dis) { opt = { stroke: 'currentColor', sw: 2 }; }
    shapeHost.innerHTML = svgShape(shape, w, 60, opt);
    shapeHost.classList.toggle('turns', badge);
    b.style.setProperty('--lab', lab);
  };
  o.setKind = k => {
    o.kind = k;
    b.classList.remove('k-i', 'k-t', 'k-it'); b.classList.add('k-' + k);
    b.classList.toggle('tip', k === 'i'); b.dataset.tip = spec.name;
  };
  o.setDis = (d, anim) => {
    o.dis = d; b.classList.toggle('dis', d); b.setAttribute('aria-disabled', d ? 'true' : 'false');
    o.render(); if (anim) o.pop();
  };
  o.pop = () => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); };
  b.addEventListener('animationend', e => { if (e.animationName === 'pop') b.classList.remove('pop'); });
  let ft = 0;
  o.flash = (text, icon, ms) => {
    clearTimeout(ft);
    txt.textContent = text; txt.classList.remove('bump'); void txt.offsetWidth; txt.classList.add('bump');
    if (icon) ico.innerHTML = ic(icon);
    if (o.kind === 'i') { b.dataset.tip = text; b.classList.add('tip-show'); }
    ft = setTimeout(() => { txt.textContent = spec.text; ico.innerHTML = ic(spec.icon); b.dataset.tip = spec.name; b.classList.remove('tip-show'); }, ms);
  };
  // the grain shimmers while the loud one is hovered
  if (spec.tier === 'primary') {
    let t = 0, seed = 3;
    b.addEventListener('pointerenter', () => { if (o.dis) return; clearInterval(t); t = setInterval(() => { seed = (seed + 7) % 97; const n = b.querySelector('feTurbulence'); if (n) n.setAttribute('seed', seed); }, 90); });
    b.addEventListener('pointerleave', () => clearInterval(t));
  }
  return o;
}

/* radio row helper with roving focus; arrows stay inside (the gallery uses ← → to switch modals) */
function radios(opts, onPick) {
  opts.forEach((o, i) => {
    o.addEventListener('click', () => onPick(i));
    o.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); e.stopPropagation();
      const j = (i + d + opts.length) % opts.length; onPick(j); opts[j].focus();
    });
  });
  return i => opts.forEach((o, j) => { o.setAttribute('aria-checked', j === i ? 'true' : 'false'); o.tabIndex = j === i ? 0 : -1; });
}

function build(root, full) {
  if (!TXT) measure();
  root.dataset.mode = 'dark';
  const live = el('p', 'sr'); live.setAttribute('aria-live', 'polite');
  const say = t => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); };

  // mode group
  const grp = el('div', 'qbt-grp');
  grp.setAttribute('role', 'radiogroup'); grp.setAttribute('aria-label', 'Color mode');
  grp.innerHTML = '<span class="qbt-gbg"></span><span class="qbt-blk"></span>' + ['Dark', 'Light', 'Mixed'].map(n => `<button class="qbt-opt" type="button" role="radio">${n}</button>`).join('');
  const cap = el('p', 'qbt-cap', MODES.dark);
  const row = el('div', 'qbt-row');
  const btns = TIERS.map(t => Btn(t, root));
  btns.forEach(b => row.append(b.el));
  const [remix, save, undo] = btns;
  root.append(grp);
  if (full) root.append(cap);
  root.append(row, live);

  const keys = ['dark', 'light', 'mixed'];
  const markMode = radios([...grp.querySelectorAll('.qbt-opt')], i => setMode(keys[i], true));
  // the mode group: 360 x 52; shapes with cut-in ends reach 16 px further so the selected block never pokes out
  let look = 0;
  function drawGroup() {
    const G = LOOKS[look].g, [flat, ink] = FLAT[G.flat], out = G.box === 'box' ? 0 : G.box === 'pill' ? 6 : 16, w = 360 + 2 * out, light = root.dataset.mode === 'light', sw = light ? 2 : 0;
    const d = G.box === 'box' ? SHAPES.rrect(w - sw, 52 - sw, 12) : SHAPES[G.box](w - sw, 52 - sw);
    grp.querySelector('.qbt-gbg').innerHTML = `<svg style="left:${-out}px;width:${w}px" viewBox="${-sw / 2} ${-sw / 2} ${w} 52" aria-hidden="true"><path d="${d}" fill="${flat}" stroke="${light ? '#111' : 'none'}" stroke-width="${sw}" stroke-linejoin="round"/></svg>`;
    grp.querySelector('.qbt-blk').innerHTML = svgShape(G.sel, 112, 40, { flat: '#0A0A0C' });
    grp.style.setProperty('--g-ink', ink); grp.style.setProperty('--g-dim', ink === '#fff' ? 'rgba(255,255,255,.78)' : 'rgba(17,17,17,.68)');
    grp.style.setProperty('--g-on', G.flat === 'blue' ? '#fff' : flat);
  }
  grp.addEventListener('animationend', e => { if (e.target === grp) grp.classList.remove('swap'); });
  // every sticker pops in turn and changes shape and color at its smallest
  let swaps = [];
  function applyLook(i, anim) {
    swaps.forEach(clearTimeout); swaps = [];
    look = i;
    if (!anim || matchMedia('(prefers-reduced-motion: reduce)').matches) { btns.forEach(b => { b.look = i; b.render(); }); drawGroup(); return; }
    const later = (fn, ms) => swaps.push(setTimeout(fn, ms));
    grp.classList.remove('swap'); void grp.offsetWidth; grp.classList.add('swap');
    later(drawGroup, 190);
    btns.forEach((b, k) => { later(b.pop, 70 * (k + 1)); later(() => { b.look = i; b.render(); }, 70 * (k + 1) + 190); });
  }
  function setMode(m, announce) {
    const i = keys.indexOf(m);
    root.dataset.mode = m; cap.textContent = MODES[m];
    grp.style.setProperty('--bx', (8 + i * 116) + 'px');
    drawGroup();
    markMode(i); btns.forEach(b => b.render());
    if (announce) say(`${m[0].toUpperCase() + m.slice(1)} mode`);
  }

  // versions
  let tween = 0, version = 'standard';
  function setVersion(v, instant) {
    version = v;
    const kinds = VERSIONS[v], from = btns.map(b => parseFloat(b.el.style.width) || b.el.offsetWidth), to = btns.map((b, i) => widthOf(kinds[i], TXT[i]));
    btns.forEach((b, i) => b.setKind(kinds[i]));
    cancelAnimationFrame(tween);
    if (instant) { btns.forEach((b, i) => { b.el.style.width = to[i] + 'px'; b.render(); }); return; }
    const t0 = performance.now(), D = 520, back = t => 1 + 2.6 * Math.pow(t - 1, 3) + 1.6 * Math.pow(t - 1, 2);
    const step = now => {
      const t = Math.min(1, (now - t0) / D), e = back(t);
      btns.forEach((b, i) => { b.el.style.width = Math.max(52, from[i] + (to[i] - from[i]) * e) + 'px'; b.render(); });
      if (t < 1) tween = requestAnimationFrame(step);
    };
    tween = requestAnimationFrame(step);
  }

  // actions
  const history = [];
  let offT = 0, onLook = () => {};
  function doRemix() {
    history.push(look); if (history.length > 20) history.shift();
    clearTimeout(offT);
    if (undo.dis) undo.setDis(false);
    applyLook((look + 1) % LOOKS.length, true);
    remix.flash('Remixed!', null, 900);
    say(`Remixed: look ${look + 1} of ${LOOKS.length}, ${LOOKS[look].name}`); onLook(look);
  }
  function doUndo() {
    if (!history.length) return;
    applyLook(history.pop(), true); onLook(look);
    if (!history.length) offT = setTimeout(() => {
      if (document.activeElement === undo.el) remix.el.focus();
      undo.setDis(true);
    }, 420);
    say('Undid the last remix');
  }
  function doSave() { save.flash('Saved!', 'check', 1200); say('Style saved'); }
  remix.el.addEventListener('click', doRemix);
  save.el.addEventListener('click', doSave);
  undo.el.addEventListener('click', () => { if (!undo.dis) doUndo(); });

  setVersion('standard', true);
  undo.setDis(true);
  setMode('dark');

  return { root, remix, save, undo, doRemix, doUndo, history, setMode, setVersion, say,
    onLook(fn) { onLook = fn; },
    reset() { clearTimeout(offT); history.length = 0; applyLook(0, false); undo.setDis(true); } };
}

register({
  id: 'buttons', name: 'Buttons', week: 8, fam: 'action',
  lede: 'Three emphasis tiers cut from one sticker sheet. Primary is the one loud moment: a grainy Candy ticket that wiggles on hover, squashes under a press and pops on release. Secondary is a flat blue bowtie, tertiary an Acid outline pill. A disabled button is a sticker not placed yet, a dashed outline left on the backing paper: Undo starts that way, and its sticker slaps in after the first Remix. In the mode group, a black sticker jumps between Dark, Light and Mixed. Remix steps the whole set through four looks, every shape and color at once, and Undo steps back.',

  // card: mode group + the three buttons, static; on hover Remix runs through the looks and Undo walks back
  card(host) {
    const root = el('div', 'qbt card-mode');
    host.append(root);
    const api = build(root, false);
    root.querySelectorAll('button').forEach(b => { b.tabIndex = -1; });
    let d = 0, t = 0, pt = 0, back = false;
    const press = (b, fn) => { b.el.classList.add('st-press'); pt = setTimeout(() => { b.el.classList.remove('st-press'); fn(); }, 140); };
    const cycle = () => {
      if (!api.history.length) back = false; else if (api.history.length >= LOOKS.length - 1) back = true;
      if (back) press(api.undo, api.doUndo); else press(api.remix, api.doRemix);
    };
    return {
      start() { clearTimeout(d); clearInterval(t); d = setTimeout(() => { cycle(); t = setInterval(cycle, 1500); }, 350); },
      stop() { clearTimeout(d); clearInterval(t); clearTimeout(pt); root.querySelectorAll('.st-press').forEach(b => b.classList.remove('st-press')); api.reset(); },
    };
  },

  // modal: the full working set, framed like a page so the mode group can change it
  modal(host) {
    const root = el('section', 'qbt qbt-frame');
    root.setAttribute('aria-label', 'Sticker buttons');
    host.append(root);
    const api = build(root, true);
    const hint = el('p', 'qbt-hint'); root.append(hint);
    const show = i => { hint.textContent = `Look ${i + 1} of ${LOOKS.length} · ${LOOKS[i].name}`; };
    show(0); api.onLook(show);
    const ver = el('div', 'qbt-ver');
    ver.setAttribute('role', 'radiogroup'); ver.setAttribute('aria-label', 'Display version');
    ver.innerHTML = '<span class="qbt-ver-h" aria-hidden="true">Display</span>' + ['Compact', 'Standard', 'Labeled'].map(n => `<button class="qbt-v" type="button" role="radio">${n}</button>`).join('');
    root.append(ver);
    const vk = ['compact', 'standard', 'labeled'];
    const markV = radios([...ver.querySelectorAll('.qbt-v')], i => { markV(i); api.setVersion(vk[i]); api.say(`${['Compact', 'Standard', 'Labeled'][i]} display`); });
    markV(1);
  },
});
})();
