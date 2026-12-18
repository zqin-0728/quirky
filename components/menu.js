/* Quirky · Menu (Week 6) · Choose family · "the menu stays quiet, the sticker acts"
   A menu for one sticker on a canvas, opened only from its ⋯ button. Rules carried over from the Week 6
   retro desk menu: pressing a row only shows Pressed and the
   action runs on release inside it; drag out before releasing to cancel; submenus open after 200 ms
   and an aim triangle keeps them open while the pointer heads for them; a blank click or Esc closes.
   Rows: icon + label, right shortcut / chevron / count badge / icon / check, dashed section rules.
   The menu itself: it peels off its backing from the corner nearest the pointer and its rows pop in;
   shortcuts are white paper keycap stickers that press down on hover; submenus slap on 12 px beside
   the menu (chevron turns 90°); hovering Peel off curls the row's corner as a preview.
   Hover is a quiet tint with an icon wiggle; press squashes.
   The loud moment belongs to the sticker: it duplicates, spins, flips, recolors, morphs, flies to
   a pack or peels off, and Copy link / Export / Add to pack answer with a lime note at the top of the canvas. */
(() => {
'use strict';
const { el, css, svgShape, SHAPES, nextId, register } = window.Q;

css('qmn-css', `
.qmn { position: relative; flex: none; }
.qmn-cv { position: relative; width: var(--cw); height: var(--ch); border-radius: 20px; background: #141418; box-shadow: inset 0 0 0 1px var(--track);
  background-image: radial-gradient(circle, #2A2A31 1.2px, transparent 1.7px); background-size: 22px 22px; background-position: 11px 11px;
  user-select: none; -webkit-user-select: none; }
/* card: no canvas, just ⋯ and its menu, centered as one group */
.qmn-cv.bare { background: none; box-shadow: none; }
.qmn-cv.bare .qmn-dots { right: 8px; top: 8px; }
.qmn-dots { position: absolute; right: 14px; top: 14px; display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 10px;
  background: #24242A; color: var(--dim); cursor: pointer; outline: none; transition: color 200ms ease, transform var(--t-jump) var(--body); }
.qmn-dots svg { width: 20px; height: 20px; fill: currentColor; }
.qmn-dots:hover, .qmn-dots[aria-expanded="true"] { color: var(--text); }
.qmn-dots:hover { animation: wiggle var(--t-wiggle) ease; }
.qmn-dots:active { transform: scale(1.07, .86); transition-duration: var(--t-press); animation: none; }
.qmn-dots:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }

/* the sticker: outer = position, mid = rotate/flip (transitions), art = one-shot pops */
.qmn-stk { position: absolute; left: var(--sx); top: var(--sy); width: var(--ss); height: var(--ss); margin: calc(var(--ss) / -2) 0 0 calc(var(--ss) / -2);
  pointer-events: none; }
.qmn-mid { position: absolute; inset: 0; transform: rotate(var(--r, 0deg)) scaleX(var(--fx, 1)); transition: transform var(--t-turn) var(--spin); }
.qmn-art, .qmn-art svg { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
.qmn-copy { position: absolute; width: var(--ss); height: var(--ss); pointer-events: none; }
.qmn-copy svg { display: block; width: 100%; height: 100%; }

/* Peel off: the corner rolls up, shows the white back, and leaves the cut line behind */
.qmn-peel { position: absolute; left: -30px; top: -30px; width: calc(100% + 60px); height: calc(100% + 60px); overflow: visible; }
.qmn-cut { fill: none; stroke: #5A5A64; stroke-width: 2; stroke-dasharray: 7 6; stroke-linejoin: round; }

.qmn-tip { position: absolute; z-index: 4; top: 20px; left: 50%; display: flex; align-items: center; gap: 6px; padding: 6px 12px 6px 9px; border-radius: 8px;
  background: var(--lime); color: var(--ink); font: 700 13px/18px var(--font); white-space: nowrap;
  translate: -50% 0; transform-origin: 50% 0; transform: translateY(-16px) rotate(5deg) scale(.92); opacity: 0; pointer-events: none;
  transition: transform 260ms var(--settle), opacity 200ms var(--settle); }
.qmn-tip svg { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.qmn-tip.in { transform: translateY(-10px) rotate(-4deg) scale(.92); transition: none; }
.qmn-tip.show { transform: none; opacity: 1; transition: transform var(--t-jump) var(--body), opacity 120ms ease; }
.qmn-tip.re { animation: qmn-re var(--t-jump) var(--body); }
@keyframes qmn-re { 0% { transform: none; } 35% { transform: scale(1.08, .9); } 100% { transform: none; } }

/* menus */
.qmn-m { position: absolute; z-index: 5; width: 236px; padding: 6px; border-radius: 16px; background: #1A1A1F; outline: none;
  box-shadow: inset 0 0 0 1px var(--track), 0 16px 40px rgba(0,0,0,.55); transform-origin: var(--ox, 0) var(--oy, 0);
  animation: qmn-in var(--t-jump) var(--body); }
.qmn-m.sub { width: 200px; }
.qmn-m.out { animation: qmn-out 200ms var(--settle) forwards; pointer-events: none; }

/* open: the menu peels off its backing from the corner nearest the pointer, then the rows pop in */
@property --c { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --rc { syntax: '<length>'; inherits: true; initial-value: 0px; }
.qmn-m.main { animation: none; }
.qmn-m.main.peel, .qmn-m.main.out { clip-path: polygon(var(--c) 0, 100% 0, 100% 100%, 0 100%, 0 var(--c)); }
.qmn-m.main.tr.peel, .qmn-m.main.tr.out { clip-path: polygon(0 0, calc(100% - var(--c)) 0, 100% var(--c), 100% 100%, 0 100%); }
.qmn-m.main.peel { animation: qmn-peel 820ms cubic-bezier(.35,.55,.3,1) both; }
.qmn-m.main.out { animation: qmn-unpeel 340ms cubic-bezier(.5,0,.75,0) forwards; }
@keyframes qmn-peel { 0% { --c: 170px; opacity: 0; transform: rotate(-2deg) translateY(3px); } 10% { opacity: 1; } 100% { --c: 0px; opacity: 1; transform: none; } }
@keyframes qmn-unpeel { 0% { --c: 0px; opacity: 1; } 80% { opacity: 1; } 100% { --c: 190px; opacity: 0; } }
.qmn-flap { position: absolute; left: 0; top: 0; z-index: 3; width: var(--c); height: var(--c); pointer-events: none;
  clip-path: polygon(100% 0, 0 100%, 100% 100%); background: linear-gradient(135deg, #4A4A55 50%, #2B2B32 100%); }
.qmn-m.tr .qmn-flap { left: auto; right: 0; clip-path: polygon(0 0, 0 100%, 100% 100%); background: linear-gradient(225deg, #4A4A55 50%, #2B2B32 100%); }
.qmn-m.main.peel .qmn-row { animation: qmn-row 480ms var(--body) backwards; animation-delay: calc(140ms + var(--i) * 40ms); }
@keyframes qmn-row { 0% { opacity: 0; transform: translateY(-5px) scale(.96); } 100% { opacity: 1; transform: none; } }

/* submenu: its own panel that slaps on beside the parent */
.qmn-m.sub { animation-duration: 560ms; }
@keyframes qmn-in { 0% { opacity: 0; transform: rotate(-4deg) scale(.9) translateY(4px); } 40% { opacity: 1; } 100% { opacity: 1; transform: none; } }
@keyframes qmn-out { to { opacity: 0; transform: scale(.96); } }
.qmn-sep { height: 1px; margin: 6px 10px; background: repeating-linear-gradient(90deg, var(--track) 0 2px, transparent 2px 4px); }
.qmn-row { position: relative; display: flex; align-items: center; height: var(--rh, 38px); padding: 0 10px; border-radius: 10px; color: var(--text); cursor: pointer; outline: none;
  transition: background-color 120ms ease; touch-action: none; }
.qmn-in { display: flex; align-items: center; gap: 12px; width: 100%; pointer-events: none; transition: transform var(--t-jump) var(--body); }
.qmn-ic { display: grid; place-items: center; width: 20px; height: 20px; flex: none; color: var(--dim); }
.qmn-ic svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.qmn-ic .sw { width: 14px; height: 14px; border-radius: 50%; }
.qmn-ic .sh svg { width: 18px; height: 18px; }
.qmn-lb { flex: 1; min-width: 0; font: 500 14px/20px var(--font); white-space: nowrap; }
/* labels that act out their own command on hover; the halo in the row color keeps the front word readable over its ghosts */
.qmn-lb b { position: relative; display: inline-block; font-weight: inherit; transition: transform var(--t-turn) var(--spin); }
.qmn-row[data-id="flip"].hov .qmn-lb b { transform: scaleX(-1); }
.qmn-row[data-id="dup"] .qmn-lb b::before, .qmn-row[data-id="dup"] .qmn-lb b::after { content: attr(data-t); position: absolute; left: 0; top: 0; opacity: 0; transition: transform var(--t-jump) var(--body), opacity 140ms ease; }
.qmn-row[data-id="dup"] .qmn-lb b { isolation: isolate; }
.qmn-row[data-id="dup"].hov .qmn-lb b { -webkit-text-stroke: 4px #24242A; paint-order: stroke fill; }
.qmn-row[data-id="dup"] .qmn-lb b::before { z-index: -1; color: #9A9AA2; } .qmn-row[data-id="dup"] .qmn-lb b::after { z-index: -2; color: #5C5C66; }
.qmn-row[data-id="dup"].hov .qmn-lb b::before { transform: translate(7px, 4px); opacity: 1; }
.qmn-row[data-id="dup"].hov .qmn-lb b::after { transform: translate(14px, 8px); opacity: 1; }
/* Peel off: the words lift off the row and fly away; their cut line stays until the next sticker lands */
.qmn-lb { position: relative; }
.qmn-ghost { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
.qmn-ghost path { fill: none; stroke: #FF5A5A; stroke-width: 1.6; stroke-dasharray: 2.2 1.3; }
.qmn-word { position: absolute; z-index: 6; font: 500 14px/20px var(--font); white-space: nowrap; color: #FF5A5A; pointer-events: none; }
.qmn-key { display: flex; gap: 3px; }
/* shortcuts as keycap stickers: white paper, ink line, a grey lip; pressed once on hover */
.qmn-key kbd { display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 5px; background: #F4F4F6; color: #111;
  box-shadow: inset 0 0 0 1.5px #111, 0 2px 0 #8A8A90; font: 700 11px/1 var(--mono); transition: transform 90ms ease, box-shadow 90ms ease; }
.qmn-row.hov .qmn-key kbd { animation: qmn-cap 440ms ease both; animation-delay: calc(var(--k) * 90ms); }
.qmn-row.prs .qmn-key kbd { animation: none; transform: translateY(2px); box-shadow: inset 0 0 0 1.5px #111, 0 0 0 #8A8A90; }
@keyframes qmn-cap { 45% { transform: translateY(2px); box-shadow: inset 0 0 0 1.5px #111, 0 0 0 #8A8A90; } }
.qmn-chev, .qmn-out-ic, .qmn-ck { display: grid; place-items: center; width: 16px; height: 16px; color: var(--faint); }
.qmn-chev svg, .qmn-out-ic svg, .qmn-ck svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.qmn-ck { color: var(--lime); }
.qmn-bdg { min-width: 24px; height: 20px; padding: 0 6px; border-radius: 6px; display: inline-grid; place-items: center; background: #26262C; font: 600 12px/16px var(--mono); color: var(--dim); font-variant-numeric: tabular-nums; }
.qmn-bdg.bump { animation: pop var(--t-pop) var(--pop-ease); background: var(--lime); color: var(--ink); }
.qmn-row.hov, .qmn-row.open { background: #24242A; }
.qmn-row.hov .qmn-ic, .qmn-row.open .qmn-ic { color: var(--text); }
.qmn-row.hov .qmn-ic { animation: wiggle var(--t-wiggle) ease; }
.qmn-row.open .qmn-chev { color: var(--text); }
.qmn-chev svg { transition: transform var(--t-turn) var(--spin); }
.qmn-row.open .qmn-chev svg { transform: rotate(90deg); }
.qmn-row.prs { background: #2C2C33; }
.qmn-row.prs .qmn-in { transform: scale(1.03, .86); transition-duration: var(--t-press); }
.qmn-row.danger, .qmn-row.danger .qmn-ic { color: #FF5A5A; }
/* Peel off previews itself: on hover the row's corner curls up */
.qmn-row.danger { --rc: 0px; transition: background-color 120ms ease, --rc 620ms var(--body);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--rc)), calc(100% - var(--rc)) 100%, 0 100%); }
.qmn-row.danger.hov, .qmn-row.danger.prs { --rc: 14px; }
.qmn-curl { position: absolute; right: 0; bottom: 0; width: max(0px, var(--rc)); height: max(0px, var(--rc)); pointer-events: none;
  clip-path: polygon(0 0, 100% 0, 0 100%); background: linear-gradient(315deg, #5C3238 50%, #34232A 100%); }
.qmn-row:focus-visible { box-shadow: inset 0 0 0 2px var(--text); }
.qmn-cap { margin: 14px 0 0; text-align: center; font: 500 12px/18px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--faint); }
.qmn.static, .qmn.static * { pointer-events: none !important; }
`);

const P = {
  dup: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  rot: '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v4h-4"/>',
  flip: '<path d="M12 3v18"/><path d="M8 7L3 17h5z"/><path d="M16 7l5 10h-5z"/>',
  color: '<path d="M12 3.5c3 3.6 6 6.9 6 10a6 6 0 0 1-12 0c0-3.1 3-6.4 6-10z"/>',
  shape: '<rect x="3.5" y="3.5" width="10" height="10" rx="2.5"/><circle cx="15" cy="15" r="5.5"/>',
  pack: '<path d="M4 8.5L12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M4 8.5l8 4.5 8-4.5M12 13v7"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
  exp: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  peel: '<path d="M5 5h14v8l-6 6H5z"/><path d="M19 13h-4a2 2 0 0 0-2 2v4"/>',
  chev: '<path d="M9 6l6 6-6 6"/>', out: '<path d="M8 16L16 8M9 8h7v7"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
const SW = { candy: ['Candy', '#FF4FD8'], aurora: ['Aurora', '#9B4DFF'], sunset: ['Sunset', '#FF6A3D'], acid: ['Acid', '#DDFF5A'] };
const SH = { flower: 'Flower', star: 'Star', ticket: 'Ticket', cloud: 'Cloud' };
const PACKS = { spring: ['Spring', 12], night: ['Night', 8], doodle: ['Doodle', 6] };
const MAIN = [
  [{ id: 'dup', label: 'Duplicate', ic: 'dup', key: '⌘D' }, { id: 'rot', label: 'Rotate', ic: 'rot', key: '⌘R' }, { id: 'flip', label: 'Flip', ic: 'flip', key: '⇧⌘H' }],
  [{ id: 'color', label: 'Recolor', ic: 'color', sub: 'color' }, { id: 'shape', label: 'Shape', ic: 'shape', sub: 'shape' }, { id: 'pack', label: 'Add to pack', ic: 'pack', sub: 'pack' }],
  [{ id: 'copy', label: 'Copy link', ic: 'link', key: '⌘L' }, { id: 'export', label: 'Export', ic: 'exp', out: true }],
  [{ id: 'peel', label: 'Peel off', ic: 'peel', key: '⌘⌫', danger: true }],
];
// square of side B cut by the line (B - x) + y = c: the part that stays down, or the part past the fold
function cutPoly(B, c, keep) {
  const pts = [[0, 0], [B, 0], [B, B], [0, B]], out = [], side = p => B - p[0] + p[1] - c;
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4], da = side(a), db = side(b), ia = keep ? da <= 0 : da > 0, ib = keep ? db <= 0 : db > 0;
    if (ia) out.push(a);
    if (ia !== ib) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
}
// "Peel off" as one pen line (no outline), so its dashes stay sharp at 14 px
const PEEL_E = x => `M${x},11.1h6.2a3.1,3.5 0 1 0 -1.1,2.5`;
const PEEL_LINE = `M1.5,15V4.8h3.4a2.9,2.9 0 0 1 0,5.8h-3.4${PEEL_E(10)}${PEEL_E(18)}M27,4V15`
  + 'M35.2,11.3a3.3,3.6 0 1 0 6.6,0a3.3,3.6 0 1 0 -6.6,0M48,4.5h-.7q-1.6,0 -1.6,1.9V15M43.8,8h3.9M53.2,4.5h-.7q-1.6,0 -1.6,1.9V15M49.2,8h3.9';
const SUB_DELAY = 200, SWITCH_DELAY = 120, AIM_MS = 450;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const D = ms => (reduce() ? 0 : ms);

function build(o) {
  const { cw, ch, ss, sx, sy, rh, still, bare } = o;
  const root = el('div', 'qmn');
  root.innerHTML = `<div class="qmn-cv" style="--cw:${cw}px;--ch:${ch}px;--ss:${ss}px;--sx:${sx}px;--sy:${sy}px${rh ? `;--rh:${rh}px` : ''}">
    <span class="qmn-stk" role="img"><span class="qmn-mid"><span class="qmn-art"></span></span></span>
    <button class="qmn-dots" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Sticker actions"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>
    <span class="qmn-tip" role="status"><b></b><span></span></span></div>`;
  if (bare) { root.querySelector('.qmn-stk').hidden = true; root.querySelector('.qmn-cv').classList.add('bare'); }
  const cv = root.querySelector('.qmn-cv'), stk = root.querySelector('.qmn-stk'), mid = root.querySelector('.qmn-mid'), art = root.querySelector('.qmn-art'),
    dots = root.querySelector('.qmn-dots'), tip = root.querySelector('.qmn-tip');
  let S, main = null, sub = null, subOf = null, hov = null, timer = 0, aimPt = null, prs = null, opener = null, busy = false, tipT = 0;

  function paint() {
    art.innerHTML = svgShape(S.shape, ss, ss, { grad: S.grad });
    mid.style.setProperty('--r', S.rot + 'deg'); mid.style.setProperty('--fx', S.fx);
    stk.setAttribute('aria-label', `Sticker, ${SW[S.grad][0]} ${SH[S.shape].toLowerCase()}`);
  }
  const once = (node, kf, opt) => { if (!reduce()) return node.animate(kf, opt); };

  /* ---------- menu DOM ---------- */
  function rowHTML(r) {
    const right = r.key ? `<span class="qmn-key" aria-label="${r.key}">${[...r.key].map((c, k) => `<kbd style="--k:${k}">${c}</kbd>`).join('')}</span>` : r.sub ? `<span class="qmn-chev">${svg('chev')}</span>` : r.out ? `<span class="qmn-out-ic">${svg('out')}</span>` : '';
    return `<div class="qmn-row${r.danger ? ' danger' : ''}" role="menuitem" tabindex="-1" data-id="${r.id}"${r.sub ? ` data-sub="${r.sub}" aria-haspopup="menu" aria-expanded="false"` : ''}${r.label === 'Export' ? ' aria-label="Export, opens a file"' : ''}>
      <span class="qmn-in"><span class="qmn-ic">${svg(r.ic)}</span><span class="qmn-lb"><b data-t="${r.label}">${r.label}</b></span>${right}</span>${r.danger ? '<span class="qmn-curl"></span>' : ''}</div>`;
  }
  function subHTML(k) {
    if (k === 'color') return Object.entries(SW).map(([g, [n, c]]) => `<div class="qmn-row" role="menuitemradio" aria-checked="${S.grad === g}" tabindex="-1" data-id="color" data-arg="${g}"><span class="qmn-in"><span class="qmn-ic"><span class="sw" style="background:${c}"></span></span><span class="qmn-lb">${n}</span>${S.grad === g ? `<span class="qmn-ck">${svg('check')}</span>` : ''}</span></div>`).join('');
    if (k === 'shape') return Object.entries(SH).map(([s, n]) => `<div class="qmn-row" role="menuitemradio" aria-checked="${S.shape === s}" tabindex="-1" data-id="shape" data-arg="${s}"><span class="qmn-in"><span class="qmn-ic"><span class="sh">${svgShape(s, 18, 18, { flat: 'currentColor' })}</span></span><span class="qmn-lb">${n}</span>${S.shape === s ? `<span class="qmn-ck">${svg('check')}</span>` : ''}</span></div>`).join('');
    return Object.entries(PACKS).map(([p, [n]]) => `<div class="qmn-row" role="menuitem" tabindex="-1" data-id="pack" data-arg="${p}"><span class="qmn-in"><span class="qmn-ic">${svg('pack')}</span><span class="qmn-lb">${n}</span><span class="qmn-bdg" aria-label="${S.packs[p]} stickers">${S.packs[p]}</span></span></div>`).join('');
  }
  const rows = m => [...m.querySelectorAll('.qmn-row')];
  const rel = r => { const c = cv.getBoundingClientRect(), b = r.getBoundingClientRect(), k = c.width / cv.offsetWidth; return { l: (b.left - c.left) / k, t: (b.top - c.top) / k, r: (b.right - c.left) / k, b: (b.bottom - c.top) / k }; };

  function openMenu(x, y, from, kb, right) {
    closeMenu(true);
    opener = from;
    main = el('div', 'qmn-m main'); main.setAttribute('role', 'menu'); main.setAttribute('aria-label', 'Sticker actions'); main.tabIndex = -1;
    main.innerHTML = MAIN.map(g => g.map(rowHTML).join('')).join('<div class="qmn-sep" role="separator"></div>') + '<span class="qmn-flap"></span>';
    rows(main).forEach((r, i) => r.style.setProperty('--i', i));
    cv.append(main);
    const w = main.offsetWidth, h = main.offsetHeight;
    const left = Math.max(8, Math.min(right ? x - w : x, cw - w - 8)), top = Math.max(8, Math.min(y, ch - h - 8));
    main.style.left = left + 'px'; main.style.top = top + 'px';
    main.style.setProperty('--ox', (x - left) + 'px'); main.style.setProperty('--oy', (y - top) + 'px');
    // peel from the top corner nearest the pointer
    main.classList.toggle('tr', x - left > w / 2);
    if (!reduce()) { const m = main; m.classList.add('peel'); m.addEventListener('animationend', e => { if (e.target === m) m.classList.remove('peel'); }); }
    dots.setAttribute('aria-expanded', 'true');
    if (still) return;
    if (kb) rows(main)[0].focus({ preventScroll: true }); else main.focus({ preventScroll: true });
  }
  function closeMenu(instant, keepFocus) {
    clearTimeout(timer); closeSub(true); prs = null; hov = null;
    if (main) { const m = main; main = null; if (instant || reduce()) m.remove(); else { m.classList.remove('peel'); m.classList.add('out'); setTimeout(() => m.remove(), 350); } }
    dots.setAttribute('aria-expanded', 'false');
    if (keepFocus && !still) dots.focus({ preventScroll: true });
  }
  function openSub(r, kb) {
    if (subOf === r) return;
    closeSub(true);
    subOf = r; r.classList.add('open'); r.setAttribute('aria-expanded', 'true');
    sub = el('div', 'qmn-m sub'); sub.setAttribute('role', 'menu'); sub.setAttribute('aria-label', r.textContent.trim());
    sub.innerHTML = subHTML(r.dataset.sub);
    cv.append(sub);
    const b = rel(r), w = sub.offsetWidth, h = sub.offsetHeight;
    // its own panel beside the parent menu, 12 px apart
    const mb = rel(main);
    let left = mb.r + 12, side = 'r';
    if (left + w > cw - 4) { left = mb.l - w - 12; side = 'l'; }
    if (left < 4) { left = Math.max(4, cw - w - 4); side = 'r'; }
    const top = Math.max(8, Math.min(b.t - 6, ch - h - 8));
    sub.style.left = left + 'px'; sub.style.top = top + 'px'; sub.dataset.side = side;
    sub.style.setProperty('--ox', side === 'r' ? '0px' : w + 'px'); sub.style.setProperty('--oy', (b.t - top + 19) + 'px');
    if (kb && !still) rows(sub)[0].focus({ preventScroll: true });
  }
  function closeSub(instant) {
    if (subOf) { subOf.classList.remove('open'); subOf.setAttribute('aria-expanded', 'false'); }
    subOf = null;
    if (sub) { const m = sub; sub = null; if (instant || reduce()) m.remove(); else { m.classList.add('out'); setTimeout(() => m.remove(), 210); } }
  }
  function setHov(r) {
    if (hov === r) return;
    if (hov) hov.classList.remove('hov');
    hov = r; if (r) r.classList.add('hov');
  }
  // entering a main row: highlight now; a submenu row opens after 200 ms, other rows close the open submenu after 120 ms
  function enter(r) {
    clearTimeout(timer); setHov(r);
    if (r.dataset.sub) { if (subOf !== r) timer = setTimeout(() => openSub(r), subOf ? SWITCH_DELAY : SUB_DELAY); }
    else if (subOf) timer = setTimeout(closeSub, SWITCH_DELAY);
  }
  // is p inside the triangle from where the pointer was to the submenu's near edge?
  function aiming(a, p) {
    if (!sub || !a) return false;
    const c = cv.getBoundingClientRect(), k = c.width / cv.offsetWidth, s = sub.getBoundingClientRect();
    const x = sub.dataset.side === 'r' ? s.left : s.right;
    const t1 = { x, y: s.top - 8 * k }, t2 = { x, y: s.bottom + 8 * k };
    const sg = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
    const d1 = sg(p, a, t1), d2 = sg(p, t1, t2), d3 = sg(p, t2, a);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  /* ---------- the sticker acts ---------- */
  // a lime note at the top of the canvas: it drops in tilted and straightens; a repeat just swaps the words and bumps
  function say(text, icon) {
    clearTimeout(tipT);
    tip.firstChild.innerHTML = svg(icon); tip.lastChild.textContent = text;
    if (tip.classList.contains('show')) { tip.classList.remove('re'); void tip.offsetWidth; tip.classList.add('re'); }
    else { tip.classList.remove('re'); tip.classList.add('in'); void tip.offsetWidth; tip.classList.remove('in'); tip.classList.add('show'); }
    tipT = setTimeout(() => tip.classList.remove('show', 're'), 1300);
  }
  // the Peel off label does what it says: it lifts from its bottom edge, then flies off and leaves a dashed outline
  function peelLabel() {
    const b = main && main.querySelector('.qmn-row[data-id="peel"] .qmn-lb b');
    if (!b || reduce() || b.style.opacity === '0') return () => {};
    const at = rel(b), w = el('span', 'qmn-word', b.textContent);
    w.style.left = at.l + 'px'; w.style.top = at.t + 'px'; cv.append(w);
    b.insertAdjacentHTML('afterend', `<svg class="qmn-ghost" width="${b.offsetWidth}" height="20" viewBox="0 0 53.5 20" preserveAspectRatio="none" aria-hidden="true"><path d="${PEEL_LINE}"/></svg>`);
    const g = b.nextSibling; b.style.opacity = '0';
    w.animate([
      { transform: 'perspective(220px) rotateX(0deg) rotate(0deg)', transformOrigin: '100% 0%', easing: 'cubic-bezier(.3,.6,.4,1)' },
      { transform: 'perspective(220px) translateY(-3px) rotateX(48deg) rotate(9deg)', transformOrigin: '100% 0%', offset: .45, easing: 'cubic-bezier(.6,0,.9,.6)' },
      { transform: 'perspective(220px) translate(26px,-96px) rotateX(20deg) rotate(30deg)', transformOrigin: '100% 0%', opacity: 1, offset: .85 },
      { transform: 'perspective(220px) translate(36px,-130px) rotateX(0deg) rotate(38deg)', transformOrigin: '100% 0%', opacity: 0 },
    ], { duration: 820, fill: 'forwards' }).finished.then(() => w.remove(), () => w.remove());
    return () => {
      g.remove(); b.style.opacity = '';
      b.animate([{ transform: 'translateY(-8px) scale(1.25) rotate(-6deg)', opacity: 0 }, { transform: 'scale(1.06, .82)', opacity: 1, offset: .5 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.4,1)' });
    };
  }
  // Peel off: rolls up from the bottom-left corner, flies away, leaves its cut line, then a fresh one slaps on
  let peelRun = 0;
  function peelOff() {
    const my = ++peelRun, live = () => my === peelRun;
    busy = true;
    const word = peelLabel();
    if (reduce()) { art.style.opacity = 0; setTimeout(() => { if (live()) { art.style.opacity = ''; busy = false; } }, 600); return; }
    const M = 30, B = ss + 2 * M, id = nextId('peel'), d = SHAPES[S.shape](ss, ss), h = ss / 2;
    const T = `translate(${M + h} ${M + h}) rotate(${S.rot}) scale(${S.fx} 1) translate(${-h} ${-h})`;
    const box = el('span');
    box.innerHTML = `<svg class="qmn-peel" viewBox="0 0 ${B} ${B}" aria-hidden="true"><defs>
        <clipPath id="${id}k"><polygon/></clipPath><clipPath id="${id}f"><polygon/></clipPath><clipPath id="${id}p"><path d="${d}" transform="${T}"/></clipPath>
        <linearGradient id="${id}s" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9A9AA6"/><stop offset=".35" stop-color="#E2E2E8"/><stop offset="1" stop-color="#F4F4F6"/></linearGradient></defs>
      <path class="qmn-cut" d="${d}" transform="${T}"/>
      <g class="fr" clip-path="url(#${id}k)"><g transform="${T}">${svgShape(S.shape, ss, ss, { grad: S.grad })}</g></g>
      <g class="fly"><g class="bk"><g clip-path="url(#${id}f)"><g clip-path="url(#${id}p)"><rect width="${B}" height="${B}" fill="url(#${id}s)"/></g></g></g></g></svg>`;
    const sv = box.firstChild, [kp, fp] = sv.querySelectorAll('clipPath polygon'), gr = sv.querySelector(`#${id}s`), bk = sv.querySelector('.bk'), fly = sv.querySelector('.fly'), fr = sv.querySelector('.fr');
    stk.append(sv); art.style.visibility = 'hidden';
    // the fold line runs from the bottom-left corner to the top right; what is past it is mirrored over
    const from = 2 * B - 2 * M * .7, to = M * 1.2, TM = 1050, t0 = performance.now();
    const ease = t => (t < .3 ? .22 * (1 - Math.pow(1 - t / .3, 2)) : .22 + .78 * Math.pow((t - .3) / .7, 1.9)); // lifts, hangs on, rips
    const fold = now => {
      if (!live()) return;
      const p = Math.min(1, (now - t0) / TM), c = from + (to - from) * ease(p), x = B / 2, y = c - B / 2;
      kp.setAttribute('points', cutPoly(B, c, true)); fp.setAttribute('points', cutPoly(B, c, false));
      bk.setAttribute('transform', `matrix(0 1 1 0 ${B - c} ${c - B})`);
      gr.setAttribute('x1', x); gr.setAttribute('y1', y); gr.setAttribute('x2', x - 40); gr.setAttribute('y2', y + 40);
      if (p < 1) { requestAnimationFrame(fold); return; }
      fr.remove();
      fly.style.cssText = 'transform-box:fill-box;transform-origin:50% 50%';
      fly.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(46px,-70px) rotate(24deg) scale(.86)', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
      setTimeout(() => {
        if (!live()) return;
        art.style.visibility = ''; word();
        const a = art.animate([
          { transform: 'translateY(-26px) scale(1.4) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.1, .84) rotate(3deg)', opacity: 1, offset: .5 },
          { transform: 'scale(.97, 1.05)', offset: .78 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.3,.8,.4,1)' });
        setTimeout(() => { if (live()) sv.remove(); }, 240);
        a.finished.then(() => { if (live()) busy = false; }, () => {});
      }, 900);
    };
    requestAnimationFrame(fold);
  }
  function run(id, arg) {
    if (busy) return;
    const bump = () => once(art, [{ transform: 'scale(1)' }, { transform: 'scale(1.12, .9)', offset: .35 }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.3,1.8,.5,1)' });
    if (id === 'dup') {
      const c = el('span', 'qmn-copy'); c.innerHTML = svgShape(S.shape, ss, ss, { grad: S.grad });
      c.style.left = (sx - ss / 2 + 34) + 'px'; c.style.top = (sy - ss / 2 + 26) + 'px';
      c.style.transform = `rotate(${S.rot + 8}deg) scaleX(${S.fx})`;
      cv.insertBefore(c, dots);
      once(c, [{ transform: `translate(-34px,-26px) rotate(${S.rot}deg) scaleX(${S.fx}) scale(.9)`, opacity: .4 }, { transform: c.style.transform }], { duration: 520, easing: 'cubic-bezier(.3,1.8,.5,1)' });
      setTimeout(() => { const a = once(c, [{ opacity: 1 }, { opacity: 0, transform: `${c.style.transform} scale(.85)` }], { duration: 260, fill: 'forwards' }); a ? a.finished.then(() => c.remove()) : c.remove(); }, 1400);
    } else if (id === 'rot') { S.rot += 45; paint(); }
    else if (id === 'flip') { S.fx *= -1; paint(); }
    else if (id === 'color') { S.grad = arg; paint(); bump(); }
    else if (id === 'shape') { S.shape = arg; paint(); once(art, [{ transform: 'scale(.55) rotate(-25deg)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.8,.5,1)' }); }
    else if (id === 'pack') {
      S.packs[arg]++;
      const a = once(stk, [{ transform: 'none' }, { transform: `translate(${cw - sx - 40}px, ${ch - sy - 40}px) scale(.18)`, opacity: 1, offset: .45 }, { transform: `translate(${cw - sx - 40}px, ${ch - sy - 40}px) scale(.18)`, opacity: 0, offset: .55 }, { transform: 'scale(.6)', opacity: 0, offset: .56 }, { transform: 'none', opacity: 1 }],
        { duration: 1200, easing: 'cubic-bezier(.3,1,.5,1)' });
      setTimeout(() => say(`Added to ${PACKS[arg][0]} · ${S.packs[arg]}`, 'pack'), D(1150));
    } else if (id === 'copy') { bump(); say('Link copied!', 'link'); }
    else if (id === 'export') { bump(); say('Exported!', 'exp'); }
    else if (id === 'peel') {
      peelOff();
    }
  }
  function choose(r) {
    if (!r || r.dataset.sub) return;
    // the menu stays open after a choice; only a blank click, Esc or ⋯ closes it
    const id = r.dataset.id, arg = r.dataset.arg;
    run(id, arg);
    const m = r.closest('.qmn-m');
    if (m && m === sub) refreshSub(r);
  }
  // keep the open submenu in step: move the check, bump the pack count
  function refreshSub(r) {
    if (r.dataset.id === 'pack') {
      const b = r.querySelector('.qmn-bdg'); b.textContent = S.packs[r.dataset.arg]; b.setAttribute('aria-label', `${S.packs[r.dataset.arg]} stickers`);
      b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
      return;
    }
    rows(sub).forEach(x => {
      const on = x === r; x.setAttribute('aria-checked', on);
      const c = x.querySelector('.qmn-ck');
      if (on && !c) x.querySelector('.qmn-in').insertAdjacentHTML('beforeend', `<span class="qmn-ck">${svg('check')}</span>`);
      if (!on && c) c.remove();
    });
    const c = r.querySelector('.qmn-ck svg'); if (c) once(c, [{ transform: 'scale(.4)' }, { transform: 'scale(1.25)', offset: .5 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.8,.5,1)' });
  }

  /* ---------- pointer: press shows Pressed, release inside runs, release outside cancels ---------- */
  // the ⋯ button is the only way in; the menu hangs from its bottom-right corner
  const fromDots = kb => { const b = rel(dots); openMenu(b.r, b.b + 8, dots, kb, true); };
  dots.addEventListener('click', e => {
    if (main) { closeMenu(false, true); return; }
    if (!busy) fromDots(e.detail === 0);
  });
  cv.addEventListener('pointermove', e => {
    const r = e.target.closest('.qmn-row'); const p = { x: e.clientX, y: e.clientY };
    if (prs) prs.classList.toggle('prs', r === prs);
    if (!r) { aimPt = p; return; }
    if (r.closest('.qmn-m') === sub) { clearTimeout(timer); setHov(r); aimPt = null; return; }
    if (subOf && r !== subOf && aiming(aimPt, p)) { clearTimeout(timer); timer = setTimeout(() => enter(r), AIM_MS); aimPt = p; return; }
    aimPt = p;
    if (hov !== r || (r.dataset.sub && subOf !== r && !timer)) enter(r);
  });
  cv.addEventListener('pointerleave', () => { if (hov && !subOf) setHov(null); });
  cv.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const r = e.target.closest('.qmn-row');
    if (r) { e.preventDefault(); if (r.dataset.sub) { clearTimeout(timer); openSub(r); setHov(r); return; } prs = r; r.classList.add('prs'); return; }
    if (main && !e.target.closest('.qmn-m') && !e.target.closest('.qmn-dots')) closeMenu();
  });
  const up = e => {
    if (!prs) return;
    const r = document.elementFromPoint(e.clientX, e.clientY)?.closest('.qmn-row'), p = prs;
    prs.classList.remove('prs'); prs = null;
    if (r === p) choose(p);
  };
  window.addEventListener('pointerup', up);

  /* ---------- keyboard ---------- */
  cv.addEventListener('keydown', e => {
    if (!main) return;
    const m = e.target.closest('.qmn-m'); if (!m) return;
    if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' ', 'Escape'].includes(e.key)) e.stopPropagation();
    const list = rows(m), i = list.indexOf(e.target);
    const go = j => { const r = list[(j + list.length) % list.length]; r.focus({ preventScroll: true }); if (m === main) { setHov(r); } else setHov(r); };
    if (e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); go(i < 0 ? -1 : i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight' && m === main && e.target.dataset.sub) { e.preventDefault(); openSub(e.target, true); }
    else if ((e.key === 'ArrowLeft' || e.key === 'Escape') && m === sub) { e.preventDefault(); e.stopPropagation(); const p = subOf; closeSub(); p.focus({ preventScroll: true }); setHov(p); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(false, true); }
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('qmn-row')) { e.preventDefault(); if (e.target.dataset.sub) openSub(e.target, true); else choose(e.target); }
    else if (e.key === 'Tab') closeMenu(false, false);
  });

  function reset() {
    S = { shape: 'flower', grad: 'candy', rot: 0, fx: 1, packs: Object.fromEntries(Object.entries(PACKS).map(([k, v]) => [k, v[1]])) };
    closeMenu(true); clearTimeout(tipT); tip.classList.remove('show'); busy = false;
    peelRun++; art.style.visibility = art.style.opacity = ''; cv.querySelectorAll('.qmn-peel, .qmn-word').forEach(n => n.remove());
    cv.querySelectorAll('.qmn-copy').forEach(c => c.remove());
    paint();
  }
  reset();
  if (still) root.querySelectorAll('button').forEach(b => { b.tabIndex = -1; });
  return {
    root, reset, openMenu, fromDots, closeMenu, openSub, closeSub, setHov, choose, run, peelLabel,
    destroy() { window.removeEventListener('pointerup', up); },
    row: (id, arg) => cv.querySelector(`.qmn-row[data-id="${id}"]${arg ? `[data-arg="${arg}"]` : ''}`),
    get S() { return S; },
  };
}

register({
  id: 'menu', name: 'Menu', week: 6, fam: 'choose',
  lede: 'A context menu for one sticker. Only its ⋯ button opens it. It keeps the Week 6 rules: press shows Pressed and release runs it, drag out to cancel, submenus with an aim triangle, Esc or a blank click to close. The menu peels off its backing as it opens, its shortcuts are keycap stickers that press down on hover, and Peel off curls its corner as a preview. Labels act out their own command: Flip mirrors itself and Duplicate grows ghosts; a click on Peel off makes its own words fly away. The sticker takes the loud moment: it duplicates, spins, flips, recolors, changes shape, flies into a pack, or really peels off: its corner rolls up to show the white back, and a dashed cut line waits for the next one.',

  // card: the menu hangs open from ⋯ above the sticker; hover runs through a few actions
  card(host) {
    // card: only the menu. Hover loops its own moves: peel open, rows hovered (keycaps press), Peel off curls, curl away
    const M = build({ cw: 252, ch: 417, ss: 84, sx: 126, sy: 400, rh: 34, still: true, bare: true });
    M.root.classList.add('static');
    M.root.style.translate = '0 -22px'; // optical centering: the panel, not the panel plus its button
    host.append(M.root);
    const open = () => M.fromDots(false);
    requestAnimationFrame(open);
    const steps = [
      () => M.setHov(M.row('dup')), () => M.setHov(M.row('rot')), () => M.setHov(M.row('flip')), () => M.setHov(M.row('color')),
      () => M.setHov(M.row('copy')), () => M.setHov(M.row('peel')), () => M.peelLabel(), () => {}, () => { M.setHov(null); M.closeMenu(); }, () => open(), () => {},
    ];
    let d = 0, t = 0, k = 0;
    return {
      start() { clearTimeout(d); clearInterval(t); k = 0; d = setTimeout(() => { steps[k++ % steps.length](); t = setInterval(() => steps[k++ % steps.length](), 760); }, 200); },
      stop() { clearTimeout(d); clearInterval(t); M.reset(); open(); },
    };
  },

  modal(host) {
    const M = build({ cw: 720, ch: 480, ss: 150, sx: 160, sy: 250 });
    const cap = el('p', 'qmn-cap'); cap.textContent = 'Open the menu with ⋯';
    host.append(M.root); M.root.append(cap);
    // first viewport: the menu slaps on beside the sticker once
    setTimeout(() => { if (M.root.isConnected) M.fromDots(false); }, 650);
  },
});
})();
