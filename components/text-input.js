/* Quirky · Text Input (Week 10) · Input family · "write it, stick it, send it"
   A message field. Kept from Week 10: the Serene placeholder that writes itself in letter by letter
   and changes with the mode, and the Nostalgic page decoration (three four-point stars around the
   field, same places and sizes), now Acid grain stickers in the shape of the current mode (Mist cloud, Tide sparkle, Depth asterisk) that turn now and then and morph when the mode changes.
   The field: a slab on a 6px lip. Hover brightens it, press sinks it all the way, and it stays half sunk while it has
   the focus, on a 3px Acid lip. Leaving it lets it spring back up.
   Attachments wiggle once on hover and can be dragged (or moved with the arrow keys) into another order: the one that is
   passed jumps over. A dashed frame, the same line as the Menu's "Peel off", stays where something was lifted, removed
   or sent, so it also marks where a dragged one will land.
   A mode acts out its name when picked: Mist lifts the field and lets it float down, Tide rocks it once, Depth pulls it
   under and lets it come up. In the list, the icon does the same on hover. The send arrow peeks up on hover and shoots
   out of its key on send; a new one comes up from below.
   Small details: deleted letters tip over and fall out of the field; sending an empty field makes it shake its head;
   adding a link opens the icon's two rings and clasps them together.
   Multi-line: the field grows on a spring as lines are added, up to five, then scrolls.
   Image and Link are icon buttons in the tool row (white tooltip); Link opens a small address field
   in place. Attachments slap into the top of the field; hovering one shows ×, and removing it peels
   it off from the corner. Send is flat grey while empty; it pops up into a white keycap once there is
   something to send, and sinks onto its lip when pressed. Each mode is a small Acid sticker that morphs on change.
   The loud moment: on send, the text and its attachments become one white paper sticker that peels
   off the field and flies away; the field is empty again and the placeholder writes itself back. */
(() => {
'use strict';
const { el, css, svgShape, register } = window.Q;

css('qti-css', `
.qti { position: relative; flex: none; width: var(--w); --fs: 16px; --lh: 24px; --ib: 32px; --sb: 36px; }
.qti.big { --fs: 18px; --lh: 26px; --ib: 40px; --sb: 40px; }
.qti.big .qti-f { padding: 18px 12px 12px 20px; border-radius: 20px; }
.qti.big .qti-tools { margin-top: 16px; }
.qti-f { position: relative; isolation: isolate; padding: 14px 10px 10px 16px; border-radius: 16px; cursor: text; --lip: 6px; transition: transform var(--t-jump) var(--body); }
.qti-f::before, .qti-f::after, .qti-lip { content: ''; position: absolute; left: 0; right: 0; top: 0; border-radius: inherit; pointer-events: none; }
.qti-f::before, .qti-lip { z-index: -2; bottom: calc(0px - var(--lip)); background: #1C1C22; transition: bottom var(--t-jump) var(--body), opacity 200ms ease; }
.qti-lip { z-index: -1; background: linear-gradient(90deg, #DDFF5A, #5AF0C8 55%, #3DA9FF); opacity: 0; }
.qti-f::after { z-index: -1; bottom: 0; background: #32323B; transition: background-color 200ms ease; }
.qti-f:hover::after, .qti-f.hov::after { background: #393943; }
.qti-f:focus-within, .qti-f.foc { --lip: 3px; transform: translateY(3px); }
.qti-f:focus-within::after, .qti-f.foc::after { background: #26262D; }
.qti-f:focus-within .qti-lip, .qti-f.foc .qti-lip { opacity: 1; }
.qti-f.prs { --lip: 0px; transform: translateY(6px); transition-duration: var(--t-press); }
.qti-f.prs::before, .qti-f.prs .qti-lip { transition-duration: var(--t-press); }
/* a deleted letter on its way out */
.qti-drop { position: absolute; z-index: 4; color: var(--text); font: 400 var(--fs)/var(--lh) var(--font); white-space: pre; pointer-events: none; }
.qti-mir { position: absolute; left: 0; right: 0; top: 0; visibility: hidden; font: 400 var(--fs)/var(--lh) var(--font); white-space: pre-wrap; overflow-wrap: break-word; pointer-events: none; }

/* attachments */
.qti-atts { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px; margin: 0 6px 12px 0; }
.qti-atts:empty { display: none; }
.qti-att { position: relative; flex: none; border-radius: 10px; outline: none; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.qti-att.lnk { border-radius: 16px; }
.qti-att:focus-visible { outline: 2px dashed var(--text); outline-offset: 3px; }
.qti-att:hover:not(.gone, .drag) .qti-face { animation: wiggle var(--t-wiggle) ease; }
/* the dashed frame left behind */
.qti-hole { position: absolute; left: 0; top: 0; overflow: visible; opacity: 0; pointer-events: none; }
.qti-hole rect { fill: none; stroke: #8A8A90; stroke-width: 1.6; stroke-dasharray: 2.2 1.3; }
.qti-att:is(.gone, .drag) .qti-hole { opacity: 1; }
.qti-att.gone { pointer-events: none; }
.qti-att.away .qti-face { visibility: hidden; }
.qti-att.drag { z-index: 5; cursor: grabbing; }
.qti-att.drag .qti-face { box-shadow: 0 10px 18px rgba(0,0,0,.45); }
.qti-att:is(.gone, .drag) .qti-x { visibility: hidden; }
.qti-face { position: relative; display: flex; align-items: center; overflow: hidden; background: #24242A; }
.qti-att.img .qti-face { width: 52px; height: 52px; border-radius: 10px; justify-content: center; }
.qti-att.img .qti-face svg { width: 40px; height: 40px; display: block; }
.qti-att.img .qti-face img { width: 100%; height: 100%; object-fit: cover; }
.qti-att.lnk .qti-face { background: #44444F; height: 32px; gap: 8px; padding: 0 12px 0 10px; border-radius: 16px; font: 600 13px/18px var(--font); color: var(--text); }
.qti-att.lnk .qti-face span { max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qti-att.lnk .qti-face svg { width: 16px; height: 16px; flex: none; fill: none; stroke: var(--lime); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.qti-x { position: absolute; right: -7px; top: -7px; z-index: 2; display: grid; place-items: center; width: 20px; height: 20px; padding: 0; border: 0; border-radius: 50%;
  background: #F4F4F6; color: #111; box-shadow: inset 0 0 0 1.5px #111; cursor: pointer; outline: none; transform: scale(0); transition: transform 160ms var(--settle); }
.qti-x svg { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; }
.qti-att:hover .qti-x, .qti-att:focus-visible .qti-x, .qti-att:has(:focus-visible) .qti-x, .qti-att.hov .qti-x { transform: scale(1); transition: transform var(--t-jump) var(--body); }
.qti-x:active { transform: scale(1.07, .86) !important; }
.qti-x:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }
.qti-flap { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; z-index: 3; }

/* text */
.qti-txt { position: relative; margin-right: 6px; }
.qti-ta { display: block; width: 100%; height: var(--lh); margin: 0; padding: 0; border: 0; outline: none; resize: none; overflow: hidden; background: transparent;
  color: var(--text); font: 400 var(--fs)/var(--lh) var(--font); caret-color: var(--lime); transition: height var(--t-jump) var(--spin); }
.qti-ta.scroll { overflow-y: auto; }
.qti-ph { position: absolute; left: 0; top: 0; color: #A6A6AE; font: 400 var(--fs)/var(--lh) var(--font); white-space: nowrap; pointer-events: none; transition: color 200ms ease, opacity 120ms ease; }
/* the placeholder writes itself in: every letter hops up and lands */
.qti-ph > span > i { display: inline-block; font-style: normal; white-space: pre; animation: qti-hop 420ms cubic-bezier(.3,1.5,.5,1) backwards; }
@keyframes qti-hop { 0% { opacity: 0; transform: translateY(9px) scale(.6) rotate(-10deg); } 45% { opacity: 1; transform: translateY(-5px) scale(1.12) rotate(4deg); } 100% { transform: none; } }
.qti-f:focus-within .qti-ph, .qti-f.foc .qti-ph { color: var(--muted); }
.qti-f.has .qti-ph { opacity: 0; }
.qti-f.sending .qti-ta { color: transparent; }

/* tool row */
.qti-tools { display: flex; align-items: center; gap: 2px; margin-top: 12px; }
.qti-sp { flex: 1; }
.qti-ib, .qti-mode { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: var(--ib); padding: 0; border: 0; border-radius: 8px; background: transparent;
  color: var(--dim); cursor: pointer; outline: none; transition: background-color 160ms ease, color 160ms ease, transform var(--t-jump) var(--body); }
.qti-ib { width: var(--ib); }
.qti-ib svg { overflow: visible; } .qti-att.lnk svg { overflow: visible; }
.qti-ib svg, .qti-mode > svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.qti-ib:hover, .qti-ib.hov, .qti-mode:hover, .qti-mode.hov { background: rgba(255,255,255,.08); color: var(--text); animation: wiggle var(--t-wiggle) ease; }
.qti-ib:active, .qti-mode:active { transform: scale(1.07, .86) translateY(1px); transition-duration: var(--t-press); }
.qti-ib[aria-expanded="true"] { color: var(--lime); }
.qti-ib:focus-visible, .qti-mode:focus-visible, .qti-send:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }
.qti-url { width: 0; overflow: hidden; transition: width var(--t-jump) var(--spin); }
.qti-url.open { width: 196px; }
.qti-url input { width: 184px; height: 30px; margin: 1px 0 1px 6px; padding: 0 10px; border: 0; border-radius: 8px; outline: none; background: rgba(0,0,0,.28); color: var(--text);
  font: 500 13px/18px var(--font); box-shadow: inset 0 0 0 1px transparent; transition: box-shadow 160ms ease; }
.qti-url input::placeholder { color: var(--faint); }
.qti-url input:focus { box-shadow: inset 0 0 0 1.5px rgba(244,244,246,.32); }
.qti-mode { padding: 0 8px 0 8px; font: 600 13px/18px var(--font); }
.qti.big .qti-mode { font-size: 14px; }

/* every mode is a small hollow sticker on the mode button and in the list */

.qti-mode > svg { width: 14px; height: 14px; transition: transform var(--t-turn) var(--spin); }
.qti-mode[aria-expanded="true"] { background: rgba(255,255,255,.08); color: var(--text); }
.qti-mode[aria-expanded="true"] > svg { transform: rotate(180deg); }

/* send: flat and grey while empty; once there is something to send it pops up into a white keycap
   (paper white, ink line, a grey lip) that sinks onto its lip when pressed */
.qti-send { display: grid; place-items: center; width: var(--sb); height: var(--sb); margin: 0 0 0 6px; padding: 0; border: 0; border-radius: 12px; background: rgba(255,255,255,.1); color: var(--muted);
  box-shadow: inset 0 0 0 2px transparent, 0 0 0 #8A8A90; cursor: pointer; outline: none;
  transition: background-color 200ms ease, color 200ms ease, box-shadow var(--t-jump) var(--body), transform var(--t-jump) var(--body); }
.qti-send svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.qti-send svg { overflow: visible; transition: translate var(--t-jump) var(--body); }
.qti-send.on:hover svg { translate: 0 -3px; }
.qti-send.on { background: #F4F4F6; color: #111; box-shadow: inset 0 0 0 2px #111, 0 4px 0 #8A8A90; transform: translateY(-4px); }
.qti-send.on:hover { box-shadow: inset 0 0 0 2px #111, 0 5px 0 #8A8A90; transform: translateY(-5px); }
.qti-send.on:active, .qti-send.on.prs { box-shadow: inset 0 0 0 2px #111, 0 0 0 #8A8A90; transform: none; transition-duration: var(--t-press); }
.qti-send:not(.on):active { transform: scale(1.07, .86); transition-duration: var(--t-press); }

/* mode list */
.qti-menu { position: absolute; z-index: 6; width: 232px; padding: 6px; border-radius: 14px; background: #1A1A1F; box-shadow: inset 0 0 0 1px var(--track), 0 16px 40px rgba(0,0,0,.55);
  transform-origin: 100% 100%; animation: qti-in var(--t-jump) var(--body); outline: none; }
.qti-menu.out { animation: qti-out 180ms var(--settle) forwards; pointer-events: none; }
@keyframes qti-in { 0% { opacity: 0; transform: rotate(3deg) scale(.9) translateY(6px); } 40% { opacity: 1; } 100% { opacity: 1; transform: none; } }
@keyframes qti-out { to { opacity: 0; transform: scale(.96); } }
.qti-opt { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 10px; cursor: pointer; }
.qti-opt.hov { background: #24242A; }
.qti-opt div { flex: 1; min-width: 0; }
.qti-opt b { display: block; font: 600 14px/20px var(--font); color: var(--text); }
.qti-opt small { display: block; font: 400 12px/18px var(--font); color: var(--muted); }
.qti-opt .qti-ms { width: 18px; height: 18px; }
.qti-opt i { display: grid; place-items: center; width: 16px; height: 16px; color: var(--lime); }
.qti-opt i svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.qti-opt[aria-selected="true"] b { font-weight: 700; }
.qti-opt[aria-selected="true"] i svg { animation: pop var(--t-pop) var(--pop-ease); }

/* the tooltip: a white board above the tool buttons */
.qti-tip { position: absolute; z-index: 5; padding: 6px 10px; border-radius: 8px; background: #F4F4F6; color: #111; font: 700 13px/18px var(--font); white-space: nowrap;
  translate: -50% -100%; transform-origin: 50% 100%; transform: rotate(-4deg) scale(.9) translateY(4px); opacity: 0; pointer-events: none;
  transition: transform 160ms var(--settle), opacity 140ms var(--settle); }
.qti-tip i { position: absolute; left: 50%; top: 100%; width: 10px; height: 10px; margin: -6px 0 0 -5px; border-radius: 2px; background: #F4F4F6; transform: rotate(45deg); }
.qti-tip.show { transform: none; opacity: 1; transition: transform var(--t-jump) var(--body), opacity 120ms ease; }

/* the sent message: one white paper sticker */
.qti-paper { position: absolute; z-index: 7; display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; border-radius: 12px; background: #F4F4F6; color: #111;
  box-shadow: inset 0 0 0 2px #111; pointer-events: none; transform-origin: 0 100%; }
.qti-paper p { margin: 0; font: 500 15px/22px var(--font); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.qti-paper .row { display: flex; gap: 6px; }
.qti-paper .row span { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 6px; background: #E2E2E6; overflow: hidden; }
.qti-paper .row svg, .qti-paper .row img { width: 22px; height: 22px; object-fit: cover; }

/* decoration: the Nostalgic stars, as Acid grain sparkles */
.qti-star { position: absolute; pointer-events: none; transition: transform var(--t-turn) var(--spin); }
.qti-star svg { display: block; width: 100%; height: 100%; }
.qti-stage { position: relative; display: flex; align-items: center; justify-content: center; width: 900px; height: 420px; }
`);

const IC = {
  img: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.7"/><path d="M4.5 17.5l5-5 4 4 2.5-2.5 4 4"/>',
  link: '<path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.54 3.54 0 0 0-5-5l-1 1"/><path d="M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.54 3.54 0 0 0 5 5l1-1"/>',
  up: '<path d="M12 19V5.5"/><path d="M6 11.5l6-6 6 6"/>',
  x: '<path d="M7 7l10 10M17 7 7 17"/>',
  chev: '<path d="m6 15 6-6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
// the Serene modes: each has its own placeholder
const MODES = [
  { id: 'mist', name: 'Mist', desc: 'Quick, light answers', ph: 'Ask something quick…', shape: 'cloud' },
  { id: 'tide', name: 'Tide', desc: 'Balanced, for every day', ph: 'Ask anything…', shape: 'sparkle' },
  { id: 'depth', name: 'Depth', desc: 'Thinks things through', ph: 'Think through anything…', shape: 'asterisk' },
];
const SAMPLES = [['flower', 'candy'], ['star', 'acid'], ['cloud', 'aurora'], ['scallop', 'sunset']];
const MAX_LINES = 5;
// the cloud's square form sits on its diagonal; turn it 45° so its lobes stand upright
const upright = (shape, z) => { const v = svgShape(shape, z, z, { grad: 'acid' }); return shape === 'cloud' ? v.replace('<svg ', '<svg style="transform:rotate(45deg)" ') : v; };
const stk = (m, z) => upright(m.shape, z);
// the mode list draws each shape hollow: an Acid gradient outline
const hollow = (m, z) => { const v = svgShape(m.shape, z, z, { grad: 'acid', stroke: 'grad', sw: 1.8 }); return m.shape === 'cloud' ? v.replace('<svg ', '<svg style="transform:rotate(45deg)" ') : v; };
// the morph: shrink and twist hard, swap the shape at the smallest point, overshoot, settle
const MORPH = [{ transform: 'none' }, { transform: 'scale(.3) rotate(-32deg)', offset: .3 }, { transform: 'scale(1.38) rotate(12deg)', offset: .6 },
  { transform: 'scale(.92) rotate(-4deg)', offset: .8 }, { transform: 'none' }];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const anim = (n, kf, o) => (reduce() ? null : n.animate(kf, o));

// rectangle W×H cut by the line x + y = c: the part that stays, and the part that folds over
function cutPoly(W, H, c, keep) {
  const pts = [[0, 0], [W, 0], [W, H], [0, H]], out = [];
  const inside = p => (keep ? p[0] + p[1] <= c : p[0] + p[1] > c);
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4], ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) { const da = a[0] + a[1] - c, db = b[0] + b[1] - c, t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

function build({ w, still, big, onMode }) {
  const root = el('div', 'qti' + (big ? ' big' : ''));
  root.style.setProperty('--w', w + 'px');
  const tid = 'qti' + Math.random().toString(36).slice(2, 7);
  root.innerHTML = `
    <div class="qti-f"><i class="qti-lip"></i>
      <div class="qti-atts" role="list" aria-label="Attachments"></div>
      <div class="qti-txt"><textarea class="qti-ta" rows="1" aria-label="Message" spellcheck="false"></textarea><span class="qti-ph" aria-hidden="true"><span></span></span></div>
      <div class="qti-tools">
        <button class="qti-ib" type="button" data-t="img" aria-label="Add image">${svg('img')}</button>
        <button class="qti-ib" type="button" data-t="link" aria-label="Add link" aria-expanded="false" aria-controls="${tid}u">${svg('link')}</button>
        <span class="qti-url" id="${tid}u"><input type="url" placeholder="Paste a link" aria-label="Link address" tabindex="-1" spellcheck="false"></span>
        <i class="qti-sp"></i>
        <button class="qti-mode" type="button" aria-haspopup="listbox" aria-expanded="false"><i class="qti-ms"></i><span></span>${svg('chev')}</button>
        <button class="qti-send" type="button" aria-label="Send" aria-disabled="true">${svg('up')}</button>
      </div>
    </div>
    <span class="qti-tip" role="tooltip"><span></span><i></i></span>
    <input type="file" accept="image/*" multiple hidden>`;
  const $ = s => root.querySelector(s);
  const field = $('.qti-f'), atts = $('.qti-atts'), ta = $('.qti-ta'), ph = $('.qti-ph'), phT = ph.firstChild,
    imgB = $('[data-t="img"]'), linkB = $('[data-t="link"]'), url = $('.qti-url'), urlIn = url.querySelector('input'),
    modeB = $('.qti-mode'), ms = $('.qti-ms'), send = $('.qti-send'), tip = $('.qti-tip'), file = $('input[type="file"]');
  let mode = MODES[1], menu = null, phTimer = 0, sending = false, sample = 0;
  if (still) root.querySelectorAll('button, textarea, input').forEach(n => { n.tabIndex = -1; });
  const modeName = modeB.querySelector('span');
  modeName.textContent = mode.name; ms.innerHTML = hollow(mode, 15);
  modeB.setAttribute('aria-label', `Mode: ${mode.name}`);

  // morph the mode's sticker to the new shape, swapping at the smallest point
  function morphTo(m) {
    if (reduce()) { ms.innerHTML = hollow(m, 15); return; }
    ms.animate(MORPH, { duration: 640, easing: 'cubic-bezier(.3,.8,.4,1)' });
    setTimeout(() => { ms.innerHTML = hollow(m, 15); }, 190);
  }

  /* placeholder: erases what it says, then writes the new words in letter by letter */
  function typePh(text, { erase = true, delay = 0 } = {}) {
    clearTimeout(phTimer);
    ta.setAttribute('aria-placeholder', text);
    if (reduce()) { phT.textContent = text; return; }
    // each new letter is its own span so it can hop in; the old words are taken back one letter at a time
    const write = i => {
      const c = el('i'); c.textContent = text[i - 1]; phT.append(c);
      if (i < text.length) phTimer = setTimeout(() => write(i + 1), 45);
    };
    const wipe = () => {
      if (erase && phT.lastChild) { phT.lastChild.remove(); phTimer = setTimeout(wipe, 16); }
      else { phT.textContent = ''; phTimer = setTimeout(() => write(1), 90); }
    };
    phTimer = setTimeout(wipe, delay);
  }

  /* height: grows on a spring with each new line, up to five lines, then scrolls */
  function fit() {
    const old = ta.style.height;
    ta.style.transition = 'none'; ta.style.height = '0px';
    const LH = parseFloat(getComputedStyle(ta).lineHeight) || 24;
    const lines = Math.max(1, Math.round(ta.scrollHeight / LH));
    ta.style.height = old; void ta.offsetHeight; ta.style.transition = '';
    ta.style.height = Math.min(lines, MAX_LINES) * LH + 'px';
    ta.classList.toggle('scroll', lines > MAX_LINES);
  }
  // deleted letters: measure where they stood, then let a copy of each tip over and fall out of the field
  let prev = '';
  function drop(old, at, n) {
    if (reduce() || n < 1) return;
    const box = $('.qti-txt'), from = Math.max(at, at + n - 40), mir = el('div', 'qti-mir');
    mir.append(old.slice(0, from));
    const spans = [...old.slice(from, at + n)].map(c => { const x = el('span'); x.textContent = c; mir.append(x); return x; });
    mir.append(old.slice(at + n)); box.append(mir);
    const H = field.offsetHeight - box.offsetTop + 30, max = ta.offsetHeight;
    spans.map(x => [x.textContent, x.offsetLeft, x.offsetTop - ta.scrollTop]).forEach(([c, x, y], i) => {
      if (!c.trim() || y < 0 || y > max) return;
      const g = el('span', 'qti-drop'), side = i % 2 ? -1 : 1, a = 70 + (i * 37) % 60;
      g.textContent = c; g.setAttribute('aria-hidden', 'true'); g.style.left = x + 'px'; g.style.top = y + 'px'; box.append(g);
      g.animate([
        { transform: 'none', opacity: 1, easing: 'cubic-bezier(.3,.6,.4,1)' },
        { transform: `translate(${side * 3}px,-7px) rotate(${side * 14}deg)`, opacity: 1, offset: .25, easing: 'cubic-bezier(.5,0,.85,.6)' },
        { transform: `translate(${side * 12}px,${(H - y) * .8}px) rotate(${side * a * .8}deg)`, opacity: 1, offset: .86 },
        { transform: `translate(${side * 15}px,${H - y + 10}px) rotate(${side * a}deg)`, opacity: 0 },
      ], { duration: 680, delay: Math.min(i, 12) * 14, fill: 'backwards' }).finished.then(() => g.remove(), () => g.remove());
    });
    mir.remove();
  }
  // nothing to send: the field shakes its head and the placeholder hops
  // a mode acts out its name; translate, rotate and scale stay clear of the field's own press and focus transform
  let acting = [];
  function act(m) {
    acting.forEach(a => a && a.cancel());
    const o = { duration: 900, easing: 'ease-in-out' };
    if (m.id === 'mist') acting = [anim(field, [{ translate: '0 0' }, { translate: '0 -18px', rotate: '.5deg', offset: .34 }, { translate: '0 -15px', rotate: '-.4deg', offset: .58 }, { translate: '0 2px', rotate: '0deg', offset: .9 }, { translate: '0 0' }], { ...o, duration: 1100 })];
    else if (m.id === 'tide') acting = [anim(field, [0, -2, 1.7, -1, .5, 0].map(d => ({ rotate: `${d}deg`, translate: `${d * 4}px ${-Math.abs(d)}px` })), { ...o, duration: 1100 })];
    else {
      const lip = getComputedStyle(field, '::before').bottom, sink = [{ bottom: lip }, { bottom: '0px', offset: .26 }, { bottom: '0px', offset: .6 }, { bottom: lip, offset: .84 }, { bottom: lip }];
      acting = [anim(field, [{ translate: '0 0', scale: '1', filter: 'brightness(1)' }, { translate: '0 14px', scale: '.965', filter: 'brightness(.62)', offset: .26 }, { translate: '0 12px', scale: '.97', filter: 'brightness(.62)', offset: .6 }, { translate: '0 -5px', scale: '1.006', filter: 'brightness(1)', offset: .84 }, { translate: '0 0', scale: '1', filter: 'brightness(1)' }], { ...o, duration: 1000 }),
        anim(field, sink, { ...o, duration: 1000, pseudoElement: '::before' }), anim($('.qti-lip'), sink, { ...o, duration: 1000 })];
    }
  }
  // the same, small, for the icon in the list
  const ICON_ACT = {
    mist: [{ translate: '0 0' }, { translate: '0 -6px', offset: .4 }, { translate: '0 -5px', offset: .6 }, { translate: '0 0' }],
    tide: [0, -24, 20, -10, 0].map(d => ({ rotate: `${d}deg` })),
    depth: [{ translate: '0 0', scale: '1' }, { translate: '0 5px', scale: '.7', offset: .35 }, { translate: '0 5px', scale: '.7', offset: .6 }, { translate: '0 0', scale: '1' }],
  };
  function shake() {
    anim(field, [0, -10, 9, -7, 4, 0].map(x => ({ translate: `${x}px`, rotate: `${x / 9}deg` })), { duration: 460, easing: 'ease-out' });
    anim(ph, [{ translate: '0 0' }, { translate: '0 -9px' }, { translate: '0 2px' }, { translate: '0 0' }], { duration: 420, easing: 'ease-out' });
  }
  // a link is in: the two rings of the icon part, then clasp
  function clasp(icon, delay) {
    const [a, b] = icon.querySelectorAll('path'), o = { duration: 520, delay, easing: 'cubic-bezier(.3,.8,.4,1)' };
    [[a, 1], [b, -1]].forEach(([p, d]) => anim(p, [{ transform: 'none' }, { transform: `translate(${4 * d}px,${-4 * d}px)`, offset: .38 }, { transform: `translate(${4 * d}px,${-4 * d}px)`, offset: .52, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translate(${-1.5 * d}px,${1.5 * d}px)`, offset: .74 }, { transform: 'none' }], o));
    anim(icon, [{ scale: '1' }, { scale: '1', offset: .72 }, { scale: '1.3', offset: .84 }, { scale: '1' }], o);
  }
  function sync() {
    prev = ta.value;
    field.classList.toggle('has', ta.value.length > 0);
    const on = ta.value.trim().length > 0 || live().length > 0;
    if (on !== send.classList.contains('on')) {
      send.classList.toggle('on', on);
      send.setAttribute('aria-disabled', !on);
      // pops up out of the bar with a small overshoot
      if (on) anim(send, [{ transform: 'none', boxShadow: 'inset 0 0 0 2px #111, 0 0 0 #8A8A90' }, { transform: 'translateY(-7px)', boxShadow: 'inset 0 0 0 2px #111, 0 7px 0 #8A8A90', offset: .5 }, { transform: 'translateY(-4px)', boxShadow: 'inset 0 0 0 2px #111, 0 4px 0 #8A8A90' }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    }
  }

  /* attachments: slap in, peel off, change places */
  const live = () => [...atts.children].filter(n => !n._gone);
  const number = () => live().forEach((n, i, all) => n.setAttribute('aria-label', `${n._a.type === 'img' ? 'Image' : 'Link'}: ${n._a.name}, ${i + 1} of ${all.length}. Arrow keys move it, Delete removes it`));
  // run a layout change, then bring every attachment that moved from where it was: jumpers arc over, the rest slide
  function shift(change, jumps = () => false) {
    const sib = live().filter(n => !n.classList.contains('drag')), before = sib.map(n => n.getBoundingClientRect());
    sib.forEach(n => n.getAnimations().forEach(a => a.cancel()));
    change();
    sib.forEach((n, i) => {
      const a = n.getBoundingClientRect(), x = before[i].left - a.left, y = before[i].top - a.top;
      if (!x && !y) return;
      if (jumps(n)) anim(n, [
        { transform: `translate(${x}px,${y}px) scale(1.08,.84)`, easing: 'cubic-bezier(.2,.7,.4,1)' },
        { transform: `translate(${x * .5}px,${y * .5 - 30}px) scale(.94,1.08)`, offset: .42, easing: 'cubic-bezier(.6,0,.8,.5)' },
        { transform: 'scale(1.1,.82)', offset: .74 }, { transform: 'scale(.97,1.05)', offset: .88 }, { transform: 'none' }], { duration: 440 });
      else anim(n, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    });
    number();
  }
  // b trades places with its neighbour n; it is always b that moves in the page, so n keeps the pointer and the focus
  const pass = (n, b, jumper) => shift(() => {
    if (n.compareDocumentPosition(b) & 4) atts.insertBefore(b, n); else n.after(b);
  }, m => m === jumper);
  function movable(node) {
    const face = node.querySelector('.qti-face');
    node.tabIndex = 0;
    node.addEventListener('mousedown', e => e.preventDefault()); // keep the caret in the message
    node.addEventListener('keydown', e => {
      if (e.target !== node || node._gone) return;
      const all = live(), i = all.indexOf(node), b = e.key === 'ArrowLeft' ? all[i - 1] : e.key === 'ArrowRight' ? all[i + 1] : null;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); peel(node); }
      else if (b) { e.preventDefault(); e.stopPropagation(); pass(node, b, node); }
      else if (e.key.startsWith('Arrow')) e.stopPropagation();
    });
    node.addEventListener('pointerdown', e => {
      if (e.button || node._gone || e.target.closest('button')) return;
      const r0 = node.getBoundingClientRect(), gx = e.clientX - r0.left, gy = e.clientY - r0.top;
      let on = false, pose = 'none';
      const move = ev => {
        if (!on) {
          if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 4) return;
          on = true; node.getAnimations().forEach(a => a.cancel()); node.classList.add('drag');
          anim(face, [{ scale: '1' }, { scale: '1.14', offset: .5 }, { scale: '1' }], { duration: 260, easing: 'ease-out' });
        }
        const W = node.offsetWidth, cx = ev.clientX - gx + W / 2, cy = ev.clientY - gy + node.offsetHeight / 2;
        // its middle has crossed a neighbour's middle: that neighbour jumps over
        for (let k = live().length; k--;) {
          const all = live(), i = all.indexOf(node), o = node.offsetParent.getBoundingClientRect();
          const inRow = n => cy > o.top + n.offsetTop - 8 && cy < o.top + n.offsetTop + n.offsetHeight + 8;
          const mid = n => o.left + n.offsetLeft + n.offsetWidth / 2;
          const next = all.slice(i + 1).some(n => inRow(n) && cx > mid(n)), back = all.slice(0, i).some(n => inRow(n) && cx < mid(n));
          if (!next && !back) break;
          const b = all[i + (next ? 1 : -1)]; pass(node, b, b);
        }
        const r = node.getBoundingClientRect();
        pose = `translate(${ev.clientX - gx - r.left}px,${ev.clientY - gy - r.top}px) rotate(-6deg) scale(1.08)`;
        face.style.transform = pose;
      };
      const up = () => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        if (!on) return;
        face.style.transform = '';
        const a = anim(face, [{ transform: pose }, { transform: 'scale(1.14,.8)', offset: .42 }, { transform: 'scale(.95,1.07)', offset: .72 }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.3,.8,.4,1)' });
        const end = () => node.classList.remove('drag');
        if (a) a.finished.then(end, end); else end();
      };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
  }
  // the dashed frames shrink away and what is left moves up
  function clear(nodes) {
    nodes = nodes.filter(n => n.isConnected); if (!nodes.length) return;
    const end = () => { shift(() => nodes.forEach(n => n.remove())); fit(); sync(); };
    if (reduce()) return end();
    nodes.forEach(n => n.querySelector('.qti-hole').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }));
    if (live().length) { setTimeout(end, 200); return; }
    // the last ones: the row closes with them
    const h = atts.offsetHeight;
    setTimeout(() => {
      if (live().length || !nodes[0].isConnected) return end();
      atts.animate([{ height: h + 'px', marginBottom: '12px' }, { height: '0px', marginBottom: '0px' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(end, end);
    }, 160);
  }
  function addAtt(a) {
    const node = el('div', 'qti-att ' + (a.type === 'img' ? 'img' : 'lnk'));
    node.setAttribute('role', 'listitem');
    node._a = a;
    const face = a.type === 'img'
      ? (a.src ? `<img src="${a.src}" alt="">` : svgShape(a.shape, 40, 40, { grad: a.grad }))
      : `${svg('link')}<span>${a.host}</span>`;
    node.innerHTML = `<svg class="qti-hole" aria-hidden="true"><rect/></svg><div class="qti-face">${face}</div>
      <button class="qti-x" type="button" aria-label="Remove ${a.name}"${still ? ' tabindex="-1"' : ''}>${svg('x')}</button>`;
    node.querySelector('.qti-x').addEventListener('click', e => { e.stopPropagation(); peel(node); });
    atts.append(node);
    const fr = node.querySelector('.qti-hole'), W = node.offsetWidth, H = node.offsetHeight;
    fr.setAttribute('width', W); fr.setAttribute('height', H);
    Object.entries({ x: .8, y: .8, width: W - 1.6, height: H - 1.6, rx: a.type === 'img' ? 9 : 15 }).forEach(([k, v]) => fr.firstChild.setAttribute(k, v));
    if (!still) movable(node);
    number();
    const tilt = atts.children.length % 2 ? -8 : 8;
    anim(node, [
      { transform: `translateY(-14px) scale(1.3) rotate(${tilt}deg)`, opacity: 0 },
      { transform: `scale(.9, .86) rotate(${-tilt / 3}deg)`, opacity: 1, offset: .55 },
      { transform: `scale(1.04) rotate(${tilt / 8}deg)`, offset: .8 },
      { transform: 'none' },
    ], { duration: 520, easing: 'cubic-bezier(.3,.8,.4,1)' });
    fit(); sync();
    return node;
  }
  // peel: the corner folds over along a line that sweeps across the attachment, then the rest slides in
  function peel(node, then) {
    if (node._gone) return; node._gone = true; node.classList.add('gone'); sync(); number();
    const face = node.querySelector('.qti-face'), W = face.offsetWidth, H = face.offsetHeight;
    const NS = 'http://www.w3.org/2000/svg', flap = document.createElementNS(NS, 'svg');
    flap.setAttribute('class', 'qti-flap'); flap.setAttribute('width', W); flap.setAttribute('height', H);
    flap.innerHTML = '<polygon fill="#D9D9DE" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/>';
    node.append(flap);
    const poly = flap.firstChild, T = reduce() ? 1 : 560, t0 = performance.now();
    const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const frame = now => {
      const p = Math.min(1, (now - t0) / T), c = (W + H) * (1 - ease(p));
      const keep = cutPoly(W, H, c, true), fold = cutPoly(W, H, c, false).map(([x, y]) => [c - y, c - x]);
      face.style.clipPath = keep.length ? `polygon(${keep.map(([x, y]) => `${x}px ${y}px`).join(',')})` : 'inset(50%)';
      poly.setAttribute('points', fold.map(q => q.join(',')).join(' '));
      if (p < 1) return requestAnimationFrame(frame);
      flap.remove(); setTimeout(() => clear([node]), reduce() ? 0 : 500);
      if (!still && document.activeElement === document.body) ta.focus();
      then && then();
    };
    requestAnimationFrame(frame);
  }
  const addSample = () => { const [shape, grad] = SAMPLES[sample++ % SAMPLES.length]; return addAtt({ type: 'img', shape, grad, name: `${shape} sticker` }); };

  /* link: the address field opens in place in the tool row */
  function openUrl(open) {
    url.classList.toggle('open', open);
    linkB.setAttribute('aria-expanded', open);
    urlIn.tabIndex = open ? 0 : -1;
    if (open) setTimeout(() => urlIn.focus(), 60); else urlIn.value = '';
  }
  function addLink() {
    let v = urlIn.value.trim(), u;
    try { u = new URL(/^[a-z]+:\/\//i.test(v) ? v : 'https://' + v); } catch (e) { u = null; }
    if (!u || !u.hostname.includes('.')) { anim(urlIn, [{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '3deg' }, { rotate: '-1deg' }, { rotate: '0deg' }], { duration: 460 }); return; }
    const host = u.hostname.replace(/^www\./, '');
    const node = addAtt({ type: 'link', host, name: host });
    openUrl(false); ta.focus();
    clasp(linkB.querySelector('svg'), 0); clasp(node.querySelector('.qti-face svg'), 380);
  }

  /* tooltip */
  function showTip(b) {
    tip.firstChild.textContent = b.getAttribute('aria-label').replace('Add ', '').replace(/^./, c => c.toUpperCase());
    const r = b.getBoundingClientRect(), o = root.getBoundingClientRect();
    tip.style.left = (r.left - o.left + r.width / 2) + 'px'; tip.style.top = (r.top - o.top - 10) + 'px';
    tip.classList.remove('show'); void tip.offsetWidth; tip.classList.add('show');
  }
  const hideTip = () => tip.classList.remove('show');

  /* mode list */
  function openMenu(kb) {
    if (menu) return closeMenu();
    hideTip();
    menu = el('div', 'qti-menu', MODES.map(m => `<div class="qti-opt" role="option" id="${tid}${m.id}" data-id="${m.id}" aria-selected="${m === mode}">
      <i class="qti-ms">${hollow(m, 18)}</i><div><b>${m.name}</b><small>${m.desc}</small></div><i>${m === mode ? svg('check') : ''}</i></div>`).join(''));
    menu.setAttribute('role', 'listbox'); menu.setAttribute('aria-label', 'Mode'); menu.tabIndex = -1;
    root.append(menu);
    const r = modeB.getBoundingClientRect(), o = root.getBoundingClientRect();
    menu.style.left = (r.right - o.left - 232) + 'px'; menu.style.top = (r.top - o.top - menu.offsetHeight - 8) + 'px';
    modeB.setAttribute('aria-expanded', 'true');
    const opts = [...menu.querySelectorAll('.qti-opt')];
    let hi = MODES.indexOf(mode);
    const hov = i => { if (!opts[i].classList.contains('hov')) anim(opts[i].querySelector('.qti-ms'), ICON_ACT[MODES[i].id], { duration: 620, easing: 'ease-in-out' }); hi = i; opts.forEach((x, k) => x.classList.toggle('hov', k === i)); menu.setAttribute('aria-activedescendant', opts[i].id); };
    if (kb) hov(hi);
    opts.forEach((x, i) => { x.addEventListener('pointerenter', () => hov(i)); x.addEventListener('click', () => pick(MODES[i])); });
    menu.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hov((hi + (e.key === 'ArrowDown' ? 1 : -1) + 3) % 3); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(MODES[hi]); }
      else if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
      else if (e.key === 'Tab') closeMenu();
      else return;
      e.stopPropagation();
    });
    if (!still) menu.focus();
  }
  function closeMenu(refocus) {
    if (!menu) return;
    const m = menu; menu = null;
    m.classList.add('out'); setTimeout(() => m.remove(), 190);
    modeB.setAttribute('aria-expanded', 'false');
    if (refocus) modeB.focus();
  }
  function pick(m) {
    const opts = menu ? [...menu.querySelectorAll('.qti-opt')] : [];
    opts.forEach(x => { const on = x.dataset.id === m.id; x.setAttribute('aria-selected', on); x.querySelector('i:last-child').innerHTML = on ? svg('check') : ''; });
    const changed = m !== mode;
    mode = m;
    if (changed) {
      modeName.textContent = m.name; modeB.setAttribute('aria-label', `Mode: ${m.name}`);
      morphTo(m);
      onMode && onMode(m);
      anim(modeName, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      typePh(m.ph);
    }
    setTimeout(() => { closeMenu(!still); if (changed) act(m); }, changed ? 260 : 0);
  }

  /* send: the text and attachments become one paper sticker that peels off and flies away */
  function doSend() {
    if (sending) return;
    if (!send.classList.contains('on')) return shake();
    sending = true; closeMenu(); openUrl(false);
    // the arrow turns lime as it leaves the white key, then a new one comes up
    anim(send.firstElementChild, [
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.3,.6,.4,1)' },
      { transform: 'translateY(4px) scale(1.1,.85)', color: '#111', opacity: 1, offset: .12, easing: 'cubic-bezier(.4,0,.7,.4)' },
      { transform: 'translateY(-26px) scale(.9,1.25)', color: '#DDFF5A', opacity: 1, offset: .26 },
      { transform: 'translateY(-120px) scale(.9,1.25)', color: '#DDFF5A', opacity: 0, offset: .5, easing: 'step-end' },
      { transform: 'translateY(12px) scale(.8)', opacity: 0, offset: .62, easing: 'cubic-bezier(.3,.8,.4,1)' },
      { transform: 'translateY(-4px) scale(1.05)', opacity: 1, offset: .84 },
      { transform: 'none', opacity: 1 }], { duration: 900 });
    const o = root.getBoundingClientRect(), tr = ta.getBoundingClientRect(), ar = atts.getBoundingClientRect();
    const gone = live(), items = gone.map(n => n._a), text = ta.value.trim();
    const paper = el('div', 'qti-paper', `${items.length ? `<div class="row">${items.map(a => `<span>${a.type === 'img' ? (a.src ? `<img src="${a.src}" alt="">` : svgShape(a.shape, 22, 22, { grad: a.grad })) : svg('link')}</span>`).join('')}</div>` : ''}${text ? `<p></p>` : ''}`);
    if (text) paper.querySelector('p').textContent = text;
    paper.setAttribute('aria-hidden', 'true');
    root.append(paper);
    const top = (items.length ? ar.top : tr.top) - o.top - 10;
    Object.assign(paper.style, { left: (tr.left - o.left - 12) + 'px', top: top + 'px', maxWidth: Math.max(160, tr.width - 20) + 'px' });
    // the paper covers the words first; the field empties once the paper has lifted off it
    field.classList.add('sending');
    gone.forEach(n => { n._gone = true; n.classList.add('gone', 'away'); });
    setTimeout(() => { field.classList.remove('sending'); ta.value = ''; fit(); sync(); }, reduce() ? 0 : 320);
    setTimeout(() => clear(gone), reduce() ? 0 : 820);
    const done = () => { paper.remove(); sending = false; };
    const a = anim(paper, [
      { transform: 'scale(.96)', opacity: 0, boxShadow: 'inset 0 0 0 2px #111, 0 0 0 rgba(0,0,0,0)' },
      { transform: 'none', opacity: 1, offset: .12, boxShadow: 'inset 0 0 0 2px #111, 0 0 0 rgba(0,0,0,0)' },
      { transform: 'translateY(-10px) rotate(-5deg) scale(1.03)', offset: .34, boxShadow: 'inset 0 0 0 2px #111, 0 18px 30px rgba(0,0,0,.55)', easing: 'cubic-bezier(.5,0,.75,0)' },
      { transform: 'translate(150px, -260px) rotate(22deg) scale(.82)', opacity: 0, boxShadow: 'inset 0 0 0 2px #111, 0 30px 40px rgba(0,0,0,.3)' },
    ], { duration: 900, easing: 'cubic-bezier(.3,.6,.3,1)' });
    if (a) a.finished.then(done); else done();
    phT.textContent = '';
    typePh(mode.ph, { erase: false, delay: 700 });
  }

  /* real input */
  if (!still) {
    field.addEventListener('pointerdown', e => {
      if (e.target.closest('button, input, .qti-att')) return;
      field.classList.add('prs');
      const up = () => { field.classList.remove('prs'); removeEventListener('pointerup', up); };
      addEventListener('pointerup', up);
      if (e.target !== ta) { e.preventDefault(); ta.focus(); }
    });
    ta.addEventListener('input', () => {
      // the caret sits where the letters were, so it says which ones are gone
      const n = prev.length - ta.value.length, at = ta.selectionStart;
      if (n > 0 && ta.value === prev.slice(0, at) + prev.slice(at + n)) drop(prev, at, n);
      fit(); sync();
    });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        if (!send.classList.contains('on')) return doSend();
        send.classList.add('prs'); setTimeout(() => { send.classList.remove('prs'); doSend(); }, 110);
      }
    });
    [imgB, linkB].forEach(b => {
      b.addEventListener('pointerenter', () => showTip(b));
      b.addEventListener('pointerleave', hideTip);
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) showTip(b); });
      b.addEventListener('blur', hideTip);
    });
    imgB.addEventListener('click', () => { hideTip(); file.click(); });
    file.addEventListener('change', () => {
      [...file.files].filter(f => f.type.startsWith('image/')).forEach(f => addAtt({ type: 'img', src: URL.createObjectURL(f), name: f.name }));
      file.value = ''; ta.focus();
    });
    linkB.addEventListener('click', () => { hideTip(); openUrl(!url.classList.contains('open')); });
    urlIn.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); addLink(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); openUrl(false); linkB.focus(); }
    });
    modeB.addEventListener('click', e => openMenu(e.detail === 0));
    send.addEventListener('click', doSend);
    document.addEventListener('pointerdown', e => {
      if (!root.isConnected) return;
      if (menu && !menu.contains(e.target) && !modeB.contains(e.target)) closeMenu();
    }, true);
  }
  typePh(mode.ph, { erase: false, delay: still ? 0 : 500 });
  if (still) { clearTimeout(phTimer); phT.textContent = mode.ph; }

  return {
    root, field, ta, send, addSample, addAtt, peel, doSend, typePh, fit, sync, openMenu, closeMenu, pick, showTip, hideTip, imgB, drop,
    get mode() { return mode; }, get atts() { return live(); },
    reset() {
      clearTimeout(phTimer); closeMenu(); hideTip(); openUrl(false);
      root.querySelectorAll('.qti-paper, .qti-drop').forEach(n => n.remove()); sending = false;
      ta.value = ''; atts.innerHTML = ''; fit(); sync();
      field.classList.remove('foc', 'prs', 'hov'); send.classList.remove('prs');
      phT.textContent = mode.ph;
    },
  };
}

// the decoration stickers around the field take the shape of the current mode
function stars(host, list, shape) {
  let cur = shape;
  const paint = (n, z) => { n.innerHTML = upright(cur, z); };
  const nodes = list.map(([x, y, z]) => {
    const s = el('span', 'qti-star'); s.setAttribute('aria-hidden', 'true');
    Object.assign(s.style, { left: x, top: y, width: z + 'px', height: z + 'px' });
    s._z = z; s._r = 0; paint(s, z); host.append(s); return s;
  });
  // now and then one turns: 45° for the sparkle and asterisk, 90° for the four-lobed cloud so it always lands upright
  const turn = () => {
    if (reduce()) return;
    const s = nodes[Math.floor(Math.random() * nodes.length)];
    s._r += cur === 'cloud' ? 90 : 45; s.style.transform = `rotate(${s._r}deg)`;
  };
  // a new mode: each sticker morphs into the new shape, one after another, and stands upright
  const setShape = sh => {
    if (sh === cur) return; cur = sh;
    nodes.forEach((s, i) => {
      s._r = Math.round(s._r / 90) * 90; s.style.transform = `rotate(${s._r}deg)`;
      if (reduce()) return paint(s, s._z);
      setTimeout(() => {
        s.animate(MORPH, { duration: 640, easing: 'cubic-bezier(.3,.8,.4,1)', composite: 'add' });
        setTimeout(() => paint(s, s._z), 190);
      }, i * 80);
    });
  };
  return { nodes, turn, setShape };
}

register({
  id: 'text-input', name: 'Text Input', week: 10, fam: 'input',
  lede: 'A message field. The placeholder writes itself in letter by letter and changes with the mode. The field is a slab: click it and it sinks, and its lip turns Acid while you write. It grows on a spring as lines are added. Deleted letters tip over and fall out, sending an empty field makes it shake its head, and a new link clasps its two rings together. Images and links slap into the top of the field, wiggle on hover and peel off when removed, leaving a dashed frame for a moment. Drag one to change the order: the one it passes jumps over, and the frame shows where it will land. Send pops up into a white keycap once there is something to send and sinks when pressed, and its arrow shoots out with the message. Each mode is an Acid sticker (Mist cloud, Tide sparkle, Depth asterisk) and acts out its name: Mist floats the field, Tide rocks it, Depth pulls it under.  The stickers around the field, placed like the Week 10 Nostalgic stars, take the shape of the current mode and morph when it changes. On send, the message becomes one paper sticker that peels off and flies away.',

  // card: a quick message is written, a sticker is attached, then it is sent
  card(host) {
    const T = build({ w: 283, still: true });
    T.root.classList.add('static');
    const st = stars(T.root, [['-34px', '-40px', 22], ['-6px', '-18px', 11], ['calc(100% + 8px)', 'calc(100% + 6px)', 18]], T.mode.shape);
    host.append(T.root);
    let timers = [], loop = 0;
    const at = (ms, f) => timers.push(setTimeout(f, ms));
    const A = 'Plan a busy', CUT = 4, B = 'quiet weekend';
    const run = () => {
      T.reset();
      at(200, () => T.field.classList.add('foc'));
      const type = (str, t) => { [...str].forEach((c, i) => at(t + i * 55, () => { T.ta.value += c; T.sync(); })); return t + str.length * 55; };
      let t1 = type(A, 500) + 500;
      for (let i = 0; i < CUT; i++) at(t1 + i * 90, () => { const v = T.ta.value; T.ta.value = v.slice(0, -1); T.drop(v, v.length - 1, 1); T.sync(); });
      t1 = type(B, t1 + CUT * 90 + 350);
      at(t1 + 300, () => T.addSample());
      at(t1 + 1300, () => st.turn());
      at(t1 + 1500, () => T.send.classList.add('prs'));
      at(t1 + 1640, () => { T.send.classList.remove('prs'); T.doSend(); });
      at(t1 + 3400, () => T.field.classList.remove('foc'));
      at(t1 + 3900, run);
    };
    return {
      start() { timers.forEach(clearTimeout); timers = []; at(200, run); },
      stop() { timers.forEach(clearTimeout); timers = []; T.reset(); },
    };
  },

  modal(host) {
    const stage = el('div', 'qti-stage');
    let st;
    const T = build({ w: 680, big: true, onMode: m => st && st.setShape(m.shape) });
    stage.append(T.root);
    // the Nostalgic stars: same places and sizes, around the centre of the stage
    st = stars(stage, [['calc(50% - 420px)', 'calc(50% - 170px)', 34], ['calc(50% - 380px)', 'calc(50% - 132px)', 16], ['calc(50% + 380px)', 'calc(50% + 90px)', 28]], T.mode.shape);
    host.append(stage);
    const iv = setInterval(() => { if (!stage.isConnected) return clearInterval(iv); st.turn(); }, 3200);
  },
});
})();
