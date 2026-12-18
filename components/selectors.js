/* Quirky · Selectors (Week 3) · Input family · Block tier (version B)
   Toggle: rect 56 x 32 r8, Acid track when on, white block knob jumps and gains a 2 px ink line.
   Checkbox: r4 box -> flat lime block that pops, ink check draws. */
(() => {
'use strict';
const { el, css, gradRect, register } = window.Q;

css('qsel-css', `
.qsel { --knob: 24px; --knob-in: 4px; --tg-h: 32px; --tg-w: 56px; --box: 24px; --box-stroke: 2px;
  --row-h: 56px; --row-pad: 20px; --row-gap: 16px; --row-r: 12px; width: 100%; }
.qsel .sec { margin: 0; padding: 18px 20px 6px; font: 800 13px/18px var(--font); letter-spacing: .16em; text-transform: uppercase; color: var(--text); }
.qsel .sec:first-child { padding-top: 0; }
.qsel .row { position: relative; display: flex; align-items: center; gap: var(--row-gap); min-height: var(--row-h); padding: 0 var(--row-pad); border-radius: var(--row-r); cursor: pointer; transition: background-color 200ms ease; user-select: none; -webkit-user-select: none; }
.qsel .row:hover { background: var(--row-hover); }
.qsel .lbl { flex: 1; min-width: 0; font: 500 16px/24px var(--font); color: var(--text); }
.qsel .lbl { transform-origin: 0 70%; }
.qsel .row:has(input:checked) .lbl { font-weight: 800; }
/* turning on: the words get squashed first, then spring back bold */
.qsel .lbl.sq { animation: qsel-sq 460ms ease; }
@keyframes qsel-sq { 0% { font-weight: 500; transform: none; animation-timing-function: ease-out; } 28% { font-weight: 500; transform: scale(1.1, .62); animation-timing-function: cubic-bezier(.3,1.5,.5,1); }
  29% { font-weight: 800; } 66% { font-weight: 800; transform: scale(.97, 1.12); } 100% { font-weight: 800; transform: none; } }
.qsel .row:has(input:focus-visible) { outline: 2px dashed var(--text); outline-offset: 2px; }
.qsel .tg input, .qsel .cbx input { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.qsel.static, .qsel.static * { pointer-events: none; }

/* toggle */
.qsel .tg { position: relative; display: inline-block; flex: none; width: var(--tg-w); height: var(--tg-h); }
.qsel .tg-track { position: absolute; inset: 0; overflow: hidden; border-radius: 8px; background: var(--track); transition: background-color 240ms ease; }
.qsel .acid { position: absolute; inset: 0; opacity: 0; transition: opacity 240ms ease; }
.qsel .acid svg { display: block; width: 100%; height: 100%; }
.qsel .tg-knob { position: absolute; left: var(--knob-in); top: var(--knob-in); width: var(--knob); height: var(--knob); transition: transform var(--t-jump) var(--body); }
.qsel .kn-in { position: absolute; inset: 0; transition: transform var(--t-jump) var(--body); }
.qsel .kb { position: absolute; inset: 0; border-radius: 4px; background: var(--text); transition: box-shadow 200ms ease; }
.qsel .tg input:checked ~ .tg-track .acid { opacity: 1; }
.qsel .tg input:checked ~ .tg-knob { transform: translateX(calc(var(--tg-w) - var(--knob) - 2 * var(--knob-in))); }
.qsel .tg input:checked ~ .tg-knob .kb { box-shadow: inset 0 0 0 2px var(--ink); }
.qsel .row:hover .tg input:not(:checked) ~ .tg-track { background: var(--track-hover); }
.qsel .row:hover .tg .kn-in { animation: wiggle var(--t-wiggle) ease; }
.qsel .row:active .tg .kn-in { transform: scale(1.2, .86); transition-duration: var(--t-press); animation: none; }

/* checkbox */
.qsel .cbx { position: relative; display: inline-block; flex: none; width: var(--box); height: var(--box); }
.qsel .cb-in { position: absolute; inset: 0; transition: transform var(--t-jump) var(--body); }
.qsel .box { position: absolute; inset: 0; border-radius: 4px; box-shadow: inset 0 0 0 var(--box-stroke) var(--faint); transition: box-shadow 200ms ease, background-color 160ms ease; }
.qsel .ck { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.qsel .ck path { fill: none; stroke: var(--ink); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 18; stroke-dashoffset: 18; transition: stroke-dashoffset 120ms ease; }
.qsel .cbx input:checked ~ .cb-in .box { background: var(--lime); box-shadow: none; animation: pop var(--t-pop) var(--pop-ease); }
.qsel .cbx input:checked ~ .cb-in .ck path { stroke-dashoffset: 0; transition: stroke-dashoffset var(--t-check) ease 180ms; }
.qsel .row:hover .cbx input:not(:checked) ~ .cb-in .box { box-shadow: inset 0 0 0 var(--box-stroke) var(--dim); }
.qsel .row:hover .cbx .cb-in { animation: wiggle var(--t-wiggle) ease; }
.qsel .row:active .cbx .cb-in { transform: scale(1.07, .86); transition-duration: var(--t-press); animation: none; }

/* full component frame (modal) */
.qsel-frame { width: 360px; padding: 12px 12px 16px; border-radius: 24px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
.qsel-frame .qs-h { padding: 16px 20px 8px; }
.qsel-frame .qs-h h3 { margin: 0; font: 700 24px/30px var(--font); }
.qsel-frame .qs-h p { margin: 2px 0 0; font: 500 12px/18px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--faint); }
.qsel-frame .sec, .qsel-frame .sec:first-child { padding-top: 18px; }
`);

let n = 0;
const CHECK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 12.4l3.6 3.6 7.4-7.6"/></svg>';
function toggle(on, live) {
  const t = el('span', 'tg');
  t.innerHTML = `<input type="checkbox" role="switch" id="qsel${++n}"${on ? ' checked' : ''}${live ? '' : ' tabindex="-1"'}>`
    + `<span class="tg-track"><span class="acid">${gradRect(56, 32, 'acid')}</span></span><span class="tg-knob"><span class="kn-in"><span class="kb"></span></span></span>`;
  return t;
}
function check(on, live) {
  const c = el('span', 'cbx');
  c.innerHTML = `<input type="checkbox" id="qsel${++n}"${on ? ' checked' : ''}${live ? '' : ' tabindex="-1"'}><span class="cb-in"><span class="box"></span>${CHECK}</span>`;
  return c;
}
function row(kind, label, on, live) {
  const r = el('label', 'row');
  const ctl = kind === 'toggle' ? toggle(on, live) : check(on, live);
  const l = el('span', 'lbl', label);
  if (kind === 'toggle') r.append(l, ctl); else r.append(ctl, l);
  const box = ctl.querySelector('input');
  r.htmlFor = box.id;
  box.addEventListener('change', () => { l.classList.remove('sq'); if (box.checked) { void l.offsetWidth; l.classList.add('sq'); } });
  l.addEventListener('animationend', () => l.classList.remove('sq'));
  return r;
}
function group(title, kind, items, live) {
  const id = 'qselg' + (++n);
  const frag = document.createDocumentFragment();
  frag.append(el('p', 'sec', title));
  frag.lastChild.id = id;
  const g = el('div'); g.setAttribute('role', 'group'); g.setAttribute('aria-labelledby', id);
  items.forEach(([label, on]) => g.append(row(kind, label, on, live)));
  frag.append(g);
  return frag;
}

const TOGGLES = [['Wobble on hover', true], ['Peel sound', false], ['Grain texture', true]];
const CHECKS = [['Ribbons', true], ['Clouds', true], ['Asterisks', false], ['Flowers', false]];

register({
  id: 'selectors', name: 'Selectors', week: 3, fam: 'input',
  lede: 'Toggles and checkboxes in a labelled settings list. They repeat and can be on many at once, so they stay plain blocks, like the Week 8 button group. Lime and the Acid gradient carry the character; Week 8 motion does the rest: the knob jumps, the ticked box pops, rows wiggle on hover, and a label squashes before it springs back bold.',

  // card: trimmed (Behaviour, 3 toggles), static, loops on hover
  card(host) {
    const root = el('div', 'qsel static');
    root.append(group('Behaviour', 'toggle', TOGGLES, false));
    host.append(root);
    const first = root.querySelector('input');
    let timer = 0, delay = 0;
    const flip = () => { first.checked = !first.checked; first.dispatchEvent(new Event('change')); };
    return {
      start() { clearTimeout(delay); clearInterval(timer); delay = setTimeout(() => { flip(); timer = setInterval(flip, 1200); }, 400); },
      stop() { clearTimeout(delay); clearInterval(timer); first.checked = TOGGLES[0][1]; },
    };
  },

  // modal: the full working list
  modal(host) {
    const fr = el('section', 'qsel qsel-frame');
    fr.setAttribute('aria-label', 'Sticker settings');
    fr.append(el('div', 'qs-h', '<h3>Sticker settings</h3><p>Toggle · Checkbox</p>'));
    fr.append(group('Behaviour', 'toggle', TOGGLES, true));
    fr.append(group('Shapes in your pack', 'check', CHECKS, true));
    host.append(fr);
  },
});
})();
