/* Quirky · Toolbar (Week 7) · Choose family · "a strip of stickers"
   The top bar of a sticker editor. Three groups, one per button kind from the brief:
   icon only (Undo, Redo, Zoom), icon + label (Sticker, Text, Shape), label only (Preview, Export).
   Two layouts: Split (groups pushed to the edges) and Center (packed in the middle, with dashed
   perforation rules between groups).
   Hover wiggles, press squashes, release pops. Actions (Undo, Redo, Zoom) morph their icon and flash
   white for a moment. Tools (Sticker, Text, Shape) are single select: the chosen icon morphs into its
   own color (Candy, lime, Sunset) and its label turns white. Icon-only buttons get the lime tooltip
   with keycap stickers. Export is the one physical key: a blue keycap whose corner lifts on hover and
   that sinks onto its lip when pressed.
   The loud moment: switching layout tears each group off the bar, carries it over and slaps it
   down in its new place, one group after another. */
(() => {
'use strict';
const { el, css, svgShape, register } = window.Q;

css('qtb-css', `
.qtb { position: relative; flex: none; }
.qtb-bar { position: relative; display: flex; align-items: center; height: 60px; padding: 0 8px; border-radius: 16px; background: #1A1A1F;
  box-shadow: inset 0 0 0 1px var(--track); user-select: none; -webkit-user-select: none; }
.qtb-bar.center { justify-content: center; }
.qtb-sp { flex: 1 1 0; }
.qtb-bar.center .qtb-sp { flex: 0 0 0; }
.qtb-g { position: relative; display: flex; align-items: center; gap: 4px; padding: 4px; border-radius: 12px; }
/* perforation rule between groups: only shown when the groups sit together */
.qtb-d { flex: none; width: 1px; height: 24px; margin: 0 8px; opacity: 0; transition: opacity 240ms ease;
  background: repeating-linear-gradient(180deg, var(--tick) 0 2px, transparent 2px 5px); }
.qtb-bar.center .qtb-d { opacity: 1; }
.qtb-bar.moving .qtb-d { opacity: 0; transition-duration: 120ms; }

/* buttons: quiet tint and a wiggle on hover, squash on press, pop on release */
.qtb-b { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 40px; padding: 0 14px; border: 0; border-radius: 10px;
  background: transparent; color: var(--dim); font: 600 14px/20px var(--font); white-space: nowrap; cursor: pointer; outline: none;
  transition: transform var(--t-jump) var(--body), background-color 160ms ease, color 300ms ease, box-shadow 200ms ease; }
.qtb-b.ic { width: 40px; padding: 0; }
.qtb-b svg { width: 20px; height: 20px; flex: none; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.qtb-b:hover, .qtb-b.hov { background: #24242A; color: var(--text); animation: wiggle var(--t-wiggle) ease; }
.qtb-b:active, .qtb-b.prs { transform: translateY(3px) scale(1.07, .86); transition-duration: var(--t-press); }
.qtb-b:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }

/* actions (Undo, Redo, Zoom): the icon morphs and flashes white, then fades back to grey */
.qtb-b.flash { color: var(--text); transition-duration: 120ms; }

/* tools (Sticker, Text, Shape): single select. The icon morphs into its own color, the label turns white */
.qtb-ico { display: grid; width: 20px; height: 20px; flex: none; }
.qtb-ico svg { grid-area: 1 / 1; transition: opacity 220ms var(--settle); }
.qtb-ico .on { opacity: 0; stroke-width: 2.4; }
.qtb-b.tool[aria-pressed="true"] { color: var(--text); }
.qtb-b.tool[aria-pressed="true"] .qtb-ico .off { opacity: 0; transition: opacity 90ms linear 150ms; }
.qtb-b.tool[aria-pressed="true"] .qtb-ico .on { opacity: 1; transition: opacity 90ms linear 150ms; }

/* Export: the one physical key. Blue keycap on a darker lip that sinks when pressed */
.qtb-b.key::after { content: ''; position: absolute; right: 0; bottom: 0; width: 10px; height: 10px; border-radius: 0 0 10px 0; pointer-events: none;
  background: linear-gradient(315deg, #1A1A1F 50%, #6F86FF 50%, #4F67F0 100%); transform: scale(0); transform-origin: 100% 100%; transition: transform 220ms var(--settle); }
.qtb-b.key:hover::after, .qtb-b.key.hov::after { transform: scale(1); border-radius: 3px 0 10px 0; transition: transform var(--t-jump) var(--body); }
.qtb-b.key:active::after, .qtb-b.key.prs::after { transform: scale(0); transition-duration: var(--t-press); }
.qtb-b.key { margin: 0 0 3px 4px; padding: 0 18px; background: var(--blue); color: #F4F4F6; font-weight: 700;
  box-shadow: 0 3px 0 #1F33A8; transform: none; }
.qtb-b.key:hover, .qtb-b.key.hov { animation: none; background: #4062FF; color: #fff; transform: translateY(-1px) rotate(-1.5deg); box-shadow: 0 4px 0 #1F33A8, 0 10px 16px rgba(0,0,0,.4); }
.qtb-b.key:active, .qtb-b.key.prs { background: #2E4CF0; transform: translateY(3px); box-shadow: 0 0 0 #1F33A8, inset 0 2px 5px rgba(0,0,0,.35); }

/* tooltip: the system's flat lime tip, with keycap stickers for the shortcut */
.qtb-tip { position: absolute; z-index: 4; display: flex; align-items: center; gap: 8px; padding: 6px 8px 6px 10px; border-radius: 8px; background: var(--lime); color: var(--ink);
  font: 700 13px/18px var(--font); white-space: nowrap; translate: -50% 0; transform-origin: 50% 0; transform: rotate(4deg) scale(.9) translateY(-4px); opacity: 0;
  pointer-events: none; transition: transform 160ms var(--settle), opacity 140ms var(--settle); }
.qtb-tip i { position: absolute; left: 50%; bottom: 100%; width: 10px; height: 10px; margin: 0 0 -6px -5px; border-radius: 2px; background: var(--lime); transform: rotate(45deg); }
.qtb-tip.show { transform: none; opacity: 1; transition: transform var(--t-jump) var(--body), opacity 120ms ease; }
.qtb-keys { display: flex; gap: 3px; }
.qtb-keys kbd { display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 4px; border-radius: 5px; background: #F4F4F6; color: #111;
  box-shadow: inset 0 0 0 1.5px #111, 0 2px 0 #8A8A90; font: 700 11px/1 var(--mono); }
.qtb-tip.show kbd { animation: qtb-cap 440ms ease both; animation-delay: calc(200ms + var(--k) * 90ms); }
@keyframes qtb-cap { 45% { transform: translateY(2px); box-shadow: inset 0 0 0 1.5px #111, 0 0 0 #8A8A90; } }

/* modal: the editor around it is decoration */
.qtb-ed { position: relative; width: 820px; height: 440px; padding: 16px; border-radius: 20px; background: #141418; box-shadow: inset 0 0 0 1px var(--track);
  background-image: radial-gradient(circle, #2A2A31 1.2px, transparent 1.7px); background-size: 22px 22px; background-position: 11px 11px; }
.qtb-deco { position: absolute; pointer-events: none; }
.qtb-deco svg { display: block; width: 100%; height: 100%; }
.qtb-ctl { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 24px; font: 600 13px/18px var(--font); color: var(--muted); }
.qtb-seg { display: flex; gap: 2px; padding: 3px; border-radius: 12px; background: #1A1A1F; box-shadow: inset 0 0 0 1px var(--track); }
.qtb-seg button { height: 32px; padding: 0 14px; border: 0; border-radius: 9px; background: transparent; color: var(--muted); font: 700 13px/18px var(--font); cursor: pointer; outline: none;
  transition: background-color 160ms ease, color 160ms ease; }
.qtb-seg button:hover { color: var(--text); }
.qtb-seg button[aria-pressed="true"] { background: #2A2A31; color: var(--text); }
.qtb-seg button:active { transform: scale(1.04, .9); }
.qtb-seg button:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }
`);

const IC = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
  stk: '<path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9.5L21 14.5V5a2 2 0 0 0-2-2z"/><path d="M15 21v-5a1 1 0 0 1 1-1h5"/>',
  text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  shape: '<rect x="3" y="3" width="11" height="11" rx="2"/><circle cx="15.5" cy="15.5" r="5.5"/>',
};
const svg = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
let uid = 0;
// the tool's colored icon: a flat stroke, or a family gradient run across the icon
function svgOn(k, t) {
  if (t.flat) return `<svg class="on" viewBox="0 0 24 24" aria-hidden="true" style="stroke:${t.flat}">${IC[k]}</svg>`;
  const id = 'qtbg' + (++uid), c = window.Q.GRAD[t.grad];
  return `<svg class="on" viewBox="0 0 24 24" aria-hidden="true" style="stroke:url(#${id}) ${c[1]}"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21">${c.map((x, n) => `<stop offset="${n / (c.length - 1)}" stop-color="${x}"/>`).join('')}</linearGradient></defs>${IC[k]}</svg>`;
}
const GROUPS = [
  [{ id: 'undo', label: 'Undo', ic: 'undo', key: '⌘Z' }, { id: 'redo', label: 'Redo', ic: 'redo', key: '⇧⌘Z' }, { id: 'zoom', label: 'Zoom in', ic: 'zoom', key: '⌘=' }],
  [{ id: 'stk', label: 'Sticker', ic: 'stk', both: true, tool: { grad: 'candy' } }, { id: 'text', label: 'Text', ic: 'text', both: true, tool: { flat: '#DDFF5A' } }, { id: 'shape', label: 'Shape', ic: 'shape', both: true, tool: { grad: 'sunset' } }],
  [{ id: 'preview', label: 'Preview' }, { id: 'export', label: 'Export', key: true }],
];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function build({ w, still }) {
  const root = el('div', 'qtb');
  root.style.width = w;
  const btn = b => {
    const cls = b.key === true ? 'qtb-b key' : b.ic && !b.both ? 'qtb-b ic' : b.tool ? 'qtb-b tool' : 'qtb-b';
    const inner = b.ic && !b.both ? svg(b.ic) : b.tool ? `<span class="qtb-ico">${svg(b.ic, 'off')}${svgOn(b.ic, b.tool)}</span><span>${b.label}</span>` : `<span>${b.label}</span>`;
    const pr = b.tool ? ` aria-pressed="false"` : '';
    const lbl = b.ic && !b.both ? ` aria-label="${b.label}" aria-keyshortcuts="${b.key.replace('⌘', 'Meta+').replace('⇧', 'Shift+')}"` : '';
    return `<button class="${cls}" type="button" data-id="${b.id}" tabindex="-1"${lbl}${pr}>${inner}</button>`;
  };
  const g = i => `<div class="qtb-g" role="group">${GROUPS[i].map(btn).join('')}</div>`;
  root.innerHTML = `<div class="qtb-bar" role="toolbar" aria-label="Sticker editor">${g(0)}<i class="qtb-sp"></i><i class="qtb-d" aria-hidden="true"></i>${g(1)}<i class="qtb-d" aria-hidden="true"></i><i class="qtb-sp"></i>${g(2)}</div>
    <span class="qtb-tip" role="tooltip"><span></span><span class="qtb-keys"></span><i></i></span>`;
  const bar = root.querySelector('.qtb-bar'), tip = root.querySelector('.qtb-tip'), groups = [...root.querySelectorAll('.qtb-g')],
    btns = [...root.querySelectorAll('.qtb-b')], byId = id => root.querySelector(`.qtb-b[data-id="${id}"]`);
  const flat = GROUPS.flat();
  let busy = false, tipT = 0, cur = 0;
  btns[0].tabIndex = still ? -1 : 0;

  /* tooltip for icon-only buttons */
  function showTip(b) {
    const d = flat.find(x => x.id === b.dataset.id);
    if (!d || !d.ic || d.both) return hideTip();
    clearTimeout(tipT);
    tip.firstChild.textContent = d.label;
    tip.querySelector('.qtb-keys').innerHTML = [...d.key].map((c, k) => `<kbd style="--k:${k}">${c}</kbd>`).join('');
    const r = b.getBoundingClientRect(), o = root.getBoundingClientRect();
    tip.style.left = (r.left - o.left + r.width / 2) + 'px'; tip.style.top = (r.bottom - o.top + 12) + 'px';
    tip.classList.remove('show'); void tip.offsetWidth; tip.classList.add('show');
  }
  function hideTip() { tip.classList.remove('show'); }
  function setHov(b) {
    btns.forEach(x => x.classList.toggle('hov', x === b));
    if (b) showTip(b); else hideTip();
  }
  const anim = (n, kf, o) => { if (!reduce()) return n.animate(kf, o); };
  // release: the button springs back out of its squash (Export springs up off its lip)
  function pop(b) {
    anim(b, b.classList.contains('key')
      ? [{ transform: 'translateY(3px)', boxShadow: '0 0 0 #1F33A8' }, { transform: 'translateY(-3px)', boxShadow: '0 6px 0 #1F33A8', offset: .45 }, {}]
      : [{ transform: 'translateY(3px) scale(1.07,.86)' }, { transform: 'scale(.96,1.05)', offset: .45 }, { transform: 'none' }],
    { duration: 520, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  }
  // the icon's morph: the Week 8 pop pushed further. Crushes small and twists hard, overshoots big, settles with one wobble
  const MORPH = [{ transform: 'none' }, { transform: 'scale(.3) rotate(-32deg)', offset: .3 }, { transform: 'scale(1.38) rotate(12deg)', offset: .6 },
    { transform: 'scale(.92) rotate(-4deg)', offset: .8 }, { transform: 'none' }];
  const MORPH_O = { duration: 640, easing: 'cubic-bezier(.3,.8,.4,1)' };
  const flashT = new WeakMap();
  function flash(b) {
    clearTimeout(flashT.get(b));
    b.classList.add('flash');
    anim(b.querySelector('svg'), MORPH, MORPH_O);
    flashT.set(b, setTimeout(() => b.classList.remove('flash'), 900));
  }
  const tools = btns.filter(b => b.classList.contains('tool'));
  function select(b, instant) {
    if (b && b.getAttribute('aria-pressed') === 'true') return;
    tools.forEach(x => x.setAttribute('aria-pressed', x === b));
    if (b && !instant) anim(b.querySelector('.qtb-ico'), MORPH, MORPH_O);
  }
  function fire(b) {
    if (b.classList.contains('tool')) select(b);
    else if (b.classList.contains('ic')) flash(b);
  }
  function press(b, then) {
    b.classList.add('prs');
    setTimeout(() => { b.classList.remove('prs'); pop(b); fire(b); then && then(); }, 160);
  }
  // nothing is chosen at first: every tool starts grey

  /* layout switch: every group tears off, travels and slaps down, one after another */
  function setLayout(mode, instant) {
    const center = mode === 'center';
    if (bar.classList.contains('center') === center || busy) return false;
    const before = groups.map(x => x.getBoundingClientRect());
    bar.classList.toggle('center', center);
    if (instant || reduce()) return true;
    busy = true; hideTip();
    bar.classList.add('moving');
    const after = groups.map(x => x.getBoundingClientRect());
    const order = center ? [0, 2, 1] : [1, 0, 2];
    let left = groups.length;
    order.forEach((i, n) => {
      const dx = before[i].left - after[i].left, dir = dx === 0 ? 1 : -Math.sign(dx), node = groups[i];
      node.style.transformOrigin = dir > 0 ? '100% 100%' : '0 100%';
      const lift = `rotate(${dir * -3}deg) scale(1.04)`, up = '0 16px 26px rgba(0,0,0,.55)', bg = '#24242A';
      node.animate([
        { transform: `translateX(${dx}px)`, boxShadow: '0 0 0 rgba(0,0,0,0)', backgroundColor: 'rgba(36,36,42,0)', easing: 'cubic-bezier(.3,.6,.3,1)' },
        { offset: .18, transform: `translate(${dx}px,-10px) ${lift}`, boxShadow: up, backgroundColor: bg, easing: 'cubic-bezier(.45,0,.25,1)' },
        { offset: .72, transform: `translate(0,-10px) rotate(${dir * 2}deg) scale(1.04)`, boxShadow: up, backgroundColor: bg, easing: 'cubic-bezier(.5,0,.8,.4)' },
        { offset: .84, transform: 'translateY(1px) scale(1.05,.9)', boxShadow: '0 1px 2px rgba(0,0,0,.4)', backgroundColor: bg, easing: 'cubic-bezier(.3,1.5,.5,1)' },
        { transform: 'none', boxShadow: '0 0 0 rgba(0,0,0,0)', backgroundColor: 'rgba(36,36,42,0)' },
      ], { duration: 760, delay: n * 70, fill: 'backwards' }).finished.then(() => {
        if (--left) return;
        busy = false; bar.classList.remove('moving');
      });
    });
    return true;
  }

  /* real input */
  if (!still) {
    btns.forEach((b, i) => {
      b.addEventListener('pointerenter', () => setHov(b));
      b.addEventListener('pointerleave', () => { b.classList.remove('hov'); hideTip(); });
      b.addEventListener('focus', () => { cur = i; if (b.matches(':focus-visible')) showTip(b); });
      b.addEventListener('blur', hideTip);
      b.addEventListener('click', () => { pop(b); fire(b); });
    });
    bar.addEventListener('keydown', e => {
      const k = e.key;
      let n = k === 'ArrowRight' ? cur + 1 : k === 'ArrowLeft' ? cur - 1 : k === 'Home' ? 0 : k === 'End' ? btns.length - 1 : null;
      if (k === 'Escape') { hideTip(); return; }
      if (n === null) return;
      e.preventDefault(); e.stopPropagation();
      n = (n + btns.length) % btns.length;
      btns[cur].tabIndex = -1; btns[n].tabIndex = 0; btns[n].focus(); cur = n;
    });
  }

  return { root, bar, setHov, press, setLayout, byId, hideTip, get busy() { return busy; },
    reset() { setHov(null); btns.forEach(b => b.classList.remove('prs', 'flash')); tools.forEach(x => x.setAttribute('aria-pressed', 'false')); groups.forEach(x => x.getAnimations().forEach(a => a.cancel()));
      busy = false; bar.classList.remove('moving'); setLayout('split', true); } };
}

register({
  id: 'toolbar', name: 'Toolbar', week: 7, fam: 'choose',
  lede: 'The top bar of a sticker editor, with the three button kinds from the brief: icon only, icon and label, label only. Hover wiggles and press squashes. Undo, Redo and Zoom morph their icon and flash white; the tools are single select, and the chosen icon morphs into its own color while its label turns white. Icon-only buttons show their shortcut as keycap stickers. Export is the one physical key: its corner lifts on hover and it sinks onto its lip. Switching between Split and Center tears each group off the bar and slaps it down in its new place.',

  // card: hover walks the bar, presses Export, then switches layout and back
  card(host) {
    const T = build({ w: '100%', still: true });
    T.root.classList.add('static');
    host.append(T.root);
    const steps = [
      () => T.setHov(T.byId('undo')), () => T.press(T.byId('undo')), () => T.setHov(T.byId('text')), () => T.press(T.byId('text')),
      () => T.setHov(T.byId('shape')), () => T.press(T.byId('shape')), () => T.setHov(T.byId('export')), () => T.press(T.byId('export')), () => T.setHov(null),
      () => T.setLayout('center'), () => {}, () => T.setHov(T.byId('stk')), () => T.press(T.byId('stk')), () => T.setHov(null),
      () => T.setLayout('split'), () => {},
    ];
    let d = 0, t = 0, k = 0;
    const tick = () => steps[k++ % steps.length]();
    return {
      start() { clearTimeout(d); clearInterval(t); k = 0; d = setTimeout(() => { tick(); t = setInterval(tick, 720); }, 200); },
      stop() { clearTimeout(d); clearInterval(t); T.reset(); },
    };
  },

  modal(host) {
    const T = build({ w: '100%' });
    const ed = el('div', 'qtb-ed');
    ed.append(T.root);
    // decoration: a few stickers on the canvas
    [['flower', 'candy', 120, 150, 170, -8], ['star', 'acid', 96, 420, 220, 10], ['cloud', 'aurora', 130, 600, 150, -4]].forEach(([s, g, z, x, y, r]) => {
      const d = el('span', 'qtb-deco'); d.setAttribute('aria-hidden', 'true');
      Object.assign(d.style, { width: z + 'px', height: z + 'px', left: x + 'px', top: y + 'px', transform: `rotate(${r}deg)` });
      d.innerHTML = svgShape(s, z, z, { grad: g });
      ed.append(d);
    });
    const ctl = el('div', 'qtb-ctl', `<span>Layout</span><div class="qtb-seg" role="group" aria-label="Toolbar layout">
      <button type="button" data-l="split" aria-pressed="true">Split</button><button type="button" data-l="center" aria-pressed="false">Center</button></div>`);
    const seg = [...ctl.querySelectorAll('button')];
    seg.forEach(b => b.addEventListener('click', () => {
      if (T.busy) return;
      T.setLayout(b.dataset.l);
      seg.forEach(x => x.setAttribute('aria-pressed', x === b));
    }));
    const wrap = el('div', 'qtb-wrap');
    wrap.append(ed, ctl);
    host.append(wrap);
  },
});
})();
