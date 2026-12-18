/* Quirky · the Design Space: the big one (design-space.html) and the small one under each component.
   The layout is the proposal's: eyebrow, big title, numbered sections, framed boards with dark cells inside.
   Five sections: Intent, Shapes, Color, Depth, Motion. The content is what was built, not what the proposal planned.
   Every board is played by hand: hover (or focus) a cell, press a key.
   Shapes morph for real: both outlines are read as a distance from the center at 360 angles, and the distances are blended. */
(() => {
'use strict';
const { el, css, f, SHAPES, GRAD, gradDef, grainFilter, svgShape, gradRect, nextId } = window.Q;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

css('qds-css', `
.qds { max-width: 1248px; margin: 0 auto; padding: 24px 0 160px; display: flex; flex-direction: column; gap: 72px; }
.qds svg { display: block; }
.qds [tabindex], .qds button { outline: none; }
.qds [tabindex]:focus-visible, .qds button:focus-visible { outline: 2px dashed var(--text); outline-offset: 3px; }
.qds-eye { margin: 0 0 10px; font: 500 14px/22px var(--mono); letter-spacing: .2em; text-transform: uppercase; color: var(--dim); }
.qds-title { display: flex; align-items: last baseline; gap: 32px; }
.qds-title h2 { flex: none; margin: 0; font: 800 104px/1 var(--font); letter-spacing: -.035em; }
.qds-title p { margin: 0; max-width: 480px; font: 400 17px/26px var(--font); color: var(--dim); text-wrap: pretty; }
.qds-sec { display: flex; align-items: baseline; gap: 14px; margin: 0 0 20px; }
.qds-sec span { font: 500 13px/20px var(--mono); color: var(--muted); }
.qds-sec h3 { margin: 0; font: 700 24px/30px var(--font); }
.qds-sec p { margin: 0 0 0 auto; max-width: 480px; font: 400 14px/22px var(--font); color: var(--dim); text-align: right; text-wrap: balance; }
.qds-b { padding: 32px; border-radius: 24px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
.qds-b + .qds-b { margin-top: 20px; }
.qds-bh { margin: 0 0 18px; font: 500 12px/18px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--dim); }
.qds-c { padding: 18px; border-radius: 18px; background: var(--block); box-shadow: inset 0 0 0 1px var(--line); }
.qds h4 { margin: 0; font: 700 18px/24px var(--font); }
.qds h4 small { display: block; font: 400 12px/18px var(--mono); color: var(--dim); }
.qds-c p { margin: 4px 0 0; font: 400 14px/21px var(--font); color: var(--dim); text-wrap: balance; }

/* Intent */
.qds-intent { display: grid; grid-template-columns: 1.1fr 1fr; gap: 40px; align-items: center; }
.qds-line { margin: 0; font: 800 56px/1.04 var(--font); letter-spacing: -.03em; }
.qds-line em { font-style: normal; color: var(--lime); }
.qds-stats { display: flex; gap: 36px; margin-top: 26px; }
.qds-stats b { display: block; font: 800 44px/1 var(--font); letter-spacing: -.02em; }
.qds-stats small { font: 500 12px/18px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--dim); }
.qds-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }

/* Shapes */
.qds-gram { display: grid; grid-template-columns: 170px repeat(3, minmax(0, 1fr)); gap: 18px 20px; align-items: center; }
.qds-ch { font: 500 12px/16px var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--dim); text-align: center; }
.qds-g { min-height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 16px 8px; border-radius: 16px; background: var(--block); cursor: default; }
.qds-g .d { height: 80px; display: grid; place-items: center; }
.qds-g > span { font: 400 12px/16px var(--mono); color: var(--dim); }
.qds-lib { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 32px 12px; }
.qds-cell { border-radius: 12px; text-align: center; font: 400 13px/18px var(--mono); color: var(--text); cursor: default; }
.qds-cell .d { height: 76px; display: grid; place-items: center; margin-bottom: 12px; }
.qds-cell small { display: block; font-size: 12px; color: var(--dim); text-wrap: balance; }
.qds-cell i { display: inline-block; margin-left: 6px; padding: 0 6px; border-radius: 4px; background: var(--track); color: #A6A6AE; font-size: 11px; font-style: normal; }

/* Color */
.qds-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.qds-fl { height: 56px; margin-top: 12px; display: flex; align-items: flex-end; padding: 8px 10px; border-radius: 12px; font: 500 12px/16px var(--mono); }
.qds-gr { position: relative; height: 76px; margin: 12px 0; border-radius: 12px; overflow: hidden; color: var(--ink); }
.qds-gr svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.qds-gr span { position: absolute; left: 10px; bottom: 8px; font: 500 12px/16px var(--mono); }
.qds-c p.u { color: var(--text); font-weight: 700; font-size: 13px; line-height: 19px; text-wrap: balance; }
.qds-neu { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 16px; }
.qds-neu div { display: grid; grid-template-columns: 36px 1fr; column-gap: 12px; align-items: center; }
.qds-neu i { width: 36px; height: 36px; border-radius: 50%; grid-row: span 2; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .14); }
.qds-neu b { font: 700 13px/18px var(--font); }
.qds-neu span { font: 400 12px/16px var(--mono); color: var(--dim); }
.qds-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }

/* Depth + Motion stages */
.qds-stage { height: 132px; display: grid; place-items: center; }
.qds-key { height: 56px; padding: 0 30px; border: 0; border-radius: 14px; background: #F4F4F6; color: var(--ink); font: 700 18px/24px var(--font); cursor: pointer; box-shadow: 0 8px 0 #8A8A90; transform: translateY(-4px); transition: transform var(--t-jump) var(--body), box-shadow var(--t-jump) var(--body); }
.qds-key:active { transform: translateY(4px); box-shadow: 0 0 0 #8A8A90; transition-duration: var(--t-press); }
.qds-stage.tip { isolation: isolate; }
.qds-tip { position: relative; padding: 12px 20px; border-radius: 12px; background: var(--lime); box-shadow: 0 5px 0 #8DA62B; color: var(--ink); font: 700 18px/24px var(--font); }
.qds-tip::before, .qds-tip::after { content: ''; position: absolute; left: 50%; width: 14px; height: 14px; margin-left: -7px; border-radius: 3px; transform: rotate(45deg); background: #8DA62B; bottom: -10px; z-index: -1; }
.qds-tip::after { background: var(--lime); bottom: -5px; z-index: 0; }
.qds-flat { width: 220px; border-radius: 14px; background: #202026; font: 500 16px/24px var(--font); color: #B4B4BC; }
.qds-flat span { display: block; padding: 11px 18px; }
.qds-flat span + span { border-top: 2px dashed #4A4A55; }
.qds-mo { cursor: default; }
.qds-mo dl { margin: 12px 0 0; display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; font: 400 12px/17px var(--mono); }
.qds-mo dt { color: var(--dim); }
.qds-mo dd { margin: 0; text-align: right; text-wrap: balance; }
.qds-trk { position: relative; width: 184px; height: 40px; border-radius: 10px; background: var(--track-hover); overflow: hidden; }
.qds-trk > i { position: absolute; left: 4px; top: 4px; width: 56px; height: 32px; border-radius: 7px; background: var(--text); }
.qds-trk.thin { height: 32px; border-radius: 8px; overflow: visible; }
.qds-trk.thin > i { left: 80px; width: 24px; height: 24px; border-radius: 5px; }
.qds-trk > b { position: absolute; inset: 0 34px 0 0; border-radius: 10px; background: var(--lime); overflow: hidden; }
.qds-trk > b > span { position: absolute; inset: 0; opacity: 0; }
.qds-trk > b svg { width: 100%; height: 100%; }
`);

/* ---------- morph: outline -> distance from the center at N angles ---------- */
const N = 360, cache = {};
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
function radii(shape, w, h) {
  const key = [shape, w, h].join(); if (cache[key]) return cache[key];
  probe.setAttribute('d', SHAPES[shape](w, h));
  const L = probe.getTotalLength(), M = 1440, pts = [];
  for (let i = 0; i < M; i++) { const p = probe.getPointAtLength(L * i / M), x = p.x - w / 2, y = p.y - h / 2; pts.push([(Math.atan2(y, x) / (2 * Math.PI) + 1) % 1 * N, Math.hypot(x, y)]); }
  pts.sort((a, b) => a[0] - b[0]);
  const out = []; let j = 0;
  for (let a = 0; a < N; a++) {
    while (j < M && pts[j][0] < a) j++;
    const q = pts[j % M], p = pts[(j - 1 + M) % M], qa = q[0] + (j >= M ? N : 0), pa = p[0] - (j === 0 ? N : 0), t = qa === pa ? 0 : (a - pa) / (qa - pa);
    out.push(p[1] + (q[1] - p[1]) * t);
  }
  return (cache[key] = out);
}
function blend(A, B, t, w, h) {
  let d = '';
  for (let a = 0; a < N; a++) { const r = Math.max(1, A[a] + (B[a] - A[a]) * t), k = a / N * 2 * Math.PI; d += (a ? 'L' : 'M') + f(w / 2 + r * Math.cos(k)) + ',' + f(h / 2 + r * Math.sin(k)); }
  return d + 'Z';
}
// one sticker that can be its base (plain) or itself (loud). t runs past 1 and comes back: that is the spring
const DASH = 'fill="none" stroke="#F4F4F6" stroke-width="2.6" stroke-dasharray="8 5.5" stroke-linejoin="round"'; // the small Design Space: no color, cut lines only
const dashed = (shape, w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${SHAPES[shape](w, h)}" ${DASH}/></svg>`;
// flat = 'line' draws it as a white outline, like the shape library in the proposal
function sticker(w, h, base, shape, flat, grad) {
  const id = nextId('ds'), host = el('div');
  host.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs>${gradDef(id + 'g', grad)}${grainFilter(id + 'f', 7)}</defs><path class="a" ${flat === 'dash' ? DASH : flat === 'line' ? 'fill="none" stroke="#F4F4F6" stroke-width="2" stroke-linejoin="round"' : `fill="${flat}"`}/><path class="b" fill="url(#${id}g)" filter="url(#${id}f)" style="opacity:0"/></svg>`;
  const svg = host.firstChild, [pa, pb] = svg.querySelectorAll('path');
  let t = 0, raf = 0;
  const draw = v => { t = v; const d = v === 0 ? SHAPES[base](w, h) : v === 1 ? SHAPES[shape](w, h) : blend(radii(base, w, h), radii(shape, w, h), v, w, h); pa.setAttribute('d', d); pb.setAttribute('d', d); };
  function to(goal, done) {
    cancelAnimationFrame(raf);
    if (reduce()) { draw(goal); if (done) done(); return; }
    const from = t, t0 = performance.now(), dur = goal ? 520 : 200;
    const run = now => {
      const x = Math.min(1, Math.max(0, (now - t0) / dur));
      if (x >= 1) { draw(goal); if (done) done(); return; }
      const e = goal ? 1 - Math.pow(2, -9 * x) * Math.cos(x * 10) : 1 - (1 - x) ** 3;
      draw(from + (goal - from) * e);
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
  }
  const loud = on => { pb.style.transition = 'opacity 160ms ease'; pb.style.opacity = on ? 1 : 0; };
  return { svg, draw, to, loud };
}

const section = (n, title, text, ...boards) => { const b = el('section', '', `<header class="qds-sec"><span>${n}</span><h3>${title}</h3><p>${text}</p></header>`); b.setAttribute('aria-label', title); b.append(...boards); return b; };
const board = (head, html = '') => el('div', 'qds-b', (head ? `<p class="qds-bh">${head}</p>` : '') + html);
const cell = (title, text) => `<div class="qds-c"><h4>${title}</h4><p>${text}</p></div>`;
const onPlay = (n, go, stop) => {
  n.addEventListener('mouseenter', go); n.addEventListener('mouseleave', stop);
  n.addEventListener('focus', () => { if (n.matches(':focus-visible')) go(); }); n.addEventListener('blur', stop);
};

/* ---------- 01 Intent ---------- */
function intent() {
  const b = board('', `<div><p class="qds-line">One tone: stickers.<br>Quiet base,<br><em>one loud moment.</em></p>
    <div class="qds-stats"><div><b>10</b><small>Components</small></div><div><b>13</b><small>Shapes</small></div><div><b>4</b><small>Color families</small></div></div></div>
    <div class="qds-2">${cell('Plain base', 'Panels, tracks and rows stay simple, dark and flat.')}${cell('One focus', 'Only the thing you pick or the thing that matters most turns into a sticker.')}${cell('Shapes grow', 'Every odd shape grows out of a circle or a rounded rectangle.')}${cell('Sticker physics', 'Stickers peel, sink, tear off and spring back. They never melt or blur.')}</div>`);
  b.classList.add('qds-intent');
  return section('01', 'Intent', 'Every component shares one material and one rule, so ten very different parts read as a single family.', b);
}

/* ---------- 02 Shapes ---------- */
const LIB = [['pill', 'Pill', 'Buttons', 1], ['block', 'Block', 'Selectors, Slider, Toolbar', 1], ['circle', 'Circle', 'Badges, Loader', 1], ['ticket', 'Ticket', 'Navigation, Buttons', 'aurora'], ['ribbon', 'Ribbon', 'Navigation, Buttons', 'candy'], ['bowtie', 'Bow tie', 'Buttons', 'acid'], ['wavy', 'Wavy edge', 'Loader', 'sunset'],
  ['cloud', 'Cloud', 'Navigation, List, Text Input', 'aurora'], ['flower', 'Flower', 'List, Menu', 'acid'], ['asterisk', 'Asterisk', 'Badges, List, Text Input', 'candy'], ['scallop', 'Scallop', 'Loader, List', 'sunset'], ['sparkle', 'Sparkle', 'Slider, Text Input', 'acid'], ['squircle', 'Squircle', 'Buttons', 'aurora']];
const WIDE = ['pill', 'block', 'ticket', 'ribbon', 'bowtie', 'wavy'];
function shapes() {
  const gb = board('Shape grammar · hover a cell'), g = el('div', 'qds-gram', '<span></span><span class="qds-ch">Base</span><span class="qds-ch">Hover</span><span class="qds-ch">Selected</span>'); gb.append(g);
  const row = (name, note, w, h, base, hov, shape, flat, grad, caps) => {
    g.append(el('div', '', `<h4>${name}<small>${note}</small></h4>`));
    const still = svgShape(base, w, h, { flat }), s = sticker(w, h, base, shape, flat, grad);
    s.draw(1); s.loud(true);
    [still, svgShape(hov, w, h, { flat }), s.svg].forEach((art, i) => {
      const c = el('div', 'qds-g'), d = el('div', 'd'); if (typeof art === 'string') d.innerHTML = art; else d.append(art);
      c.append(d, el('span', '', caps[i])); g.append(c);
      if (i === 0) return;
      c.tabIndex = 0;
      const turn = base === 'circle';
      if (i === 1 && !turn) d.style.rotate = '-5deg'; // as in the proposal: still, it already shows the tilt
      onPlay(c, () => {
        if (i === 2) { s.loud(false); s.to(0, () => { s.loud(true); s.to(1); }); }
        else if (!reduce()) d.firstElementChild.animate((turn ? [0, 45] : [0, -4, 3, -1, 0]).map(v => ({ rotate: v + 'deg' })), { duration: turn ? 520 : 460, easing: turn ? 'cubic-bezier(.3,1.5,.5,1)' : 'ease' });
      }, () => {});
    });
  };
  row('Circle family', 'dots, badges, stickers', 76, 76, 'circle', 'scallop', 'flower', '#DDFF5A', 'acid', ['circle, flat', 'turns 45°', 'grows into a flower']);
  row('Rect family', 'rows, keys, labels', 148, 56, 'block', 'block', 'ribbon', '#3355FF', 'aurora', ['block, flat', 'wiggles', 'grows into a ribbon']);

  const lb = board('Shape library · hover to watch it grow'), l = el('div', 'qds-lib'); lb.append(l);
  LIB.forEach(([shape, name, use, grad]) => {
    const wide = WIDE.includes(shape), isBase = grad === 1, w = wide ? 132 : 72, h = wide ? 48 : 72;
    const s = sticker(w, h, wide ? 'block' : 'circle', shape, 'line', isBase ? 'acid' : grad), c = el('div', 'qds-cell'), d = el('div', 'd');
    s.draw(1); d.append(s.svg); c.append(d, document.createTextNode(name)); if (isBase) c.append(el('i', '', 'base')); c.append(el('small', '', use)); l.append(c);
    if (isBase) return;
    c.tabIndex = 0;
    onPlay(c, () => s.to(0, () => { s.loud(true); s.to(1); }), () => { s.loud(false); s.to(1); });
  });
  return section('02', 'Shapes', 'Two parent shapes, three steps. The quirky outline only appears when something is chosen.', gb, lb);
}

/* ---------- 03 Color ---------- */
function color() {
  const fams = [['Action', 'Things you do', '#D946EF', '#111', 'Magenta', 'Candy', 'candy', 'Buttons, Badges, Menu, Toolbar, List'], ['Feedback', 'Things the system tells you', '#FF2A2A', '#111', 'Red', 'Sunset', 'sunset', 'Loader, List, Toolbar, Buttons'], ['Input', 'Values you set', '#DDFF5A', '#111', 'Lime', 'Acid', 'acid', 'Selectors, Slider, Text Input, Badges, List'], ['Choose', 'Places and items you pick', '#3355FF', '#fff', 'Blue', 'Aurora', 'aurora', 'Navigation, List, Buttons']];
  const neu = [['Page', '#000000'], ['Surface', '#101013'], ['Line', '#1F1F25'], ['Track', '#26262C'], ['Text', '#F4F4F6'], ['Ink', '#111111']];
  return section('03', 'Color', 'Four families, each with one flat color and one grainy gradient. Components borrow from each other when they need to.',
    board('Color families', `<div class="qds-4">${fams.map(([n, d, c, ink, fn, gn, grad, use]) => `<div class="qds-c"><h4>${n}<small>${d}</small></h4><div class="qds-fl" style="background:${c};color:${ink}">${fn} ${c}</div><div class="qds-gr">${gradRect(260, 76, grad)}<span${grad === 'aurora' ? ' style="color:#fff"' : ''}>${gn}</span></div><p class="u">${use}</p></div>`).join('')}</div>`),
    board('Neutrals · dark mode', `<div class="qds-neu">${neu.map(([n, c]) => `<div><i style="background:${c}"></i><b>${n}</b><span>${c}</span></div>`).join('')}</div>`),
    board('Rules', `<div class="qds-3">${cell('Flat rests', 'A flat color is the normal state of a sticker.')}${cell('Gradient speaks', 'A gradient marks what is chosen, or what carries a message.')}${cell('Same pair, always', 'A flat color always turns into its own gradient, so lime becomes Acid and blue becomes Aurora.')}</div>`));
}

/* ---------- 04 Depth ---------- */
function depth() {
  return section('04', 'Depth', 'Some parts are thick and some are flat. What a part does when you press it decides which.',
    board('Thick or flat · press the first one', `<div class="qds-3">
      <div class="qds-c"><div class="qds-stage"><button type="button" class="qds-key">Press me</button></div><h4>It sinks</h4><p>You can press it. Send, Export, the Slider knob and the Text Input field.</p></div>
      <div class="qds-c"><div class="qds-stage tip"><div class="qds-tip">Sticker packs</div></div><h4>The edge stays</h4><p>It only tells you something. Badges and tooltips.</p></div>
      <div class="qds-c"><div class="qds-stage"><div class="qds-flat"><span>Make</span><span>Library</span></div></div><h4>It is flat</h4><p>It holds other things. Panels in Navigation, List, Menu and Toolbar.</p></div></div>`));
}

/* ---------- 05 Motion ---------- */
const SP = 'cubic-bezier(.3,1.8,.5,1)', ST = 'cubic-bezier(.2,.7,.3,1)';
const TIME = { Wiggle: '460 ms', Squash: '90 ms down', Pop: '520 ms', Turn: '520 ms', Jump: '380 ms', Morph: '420 in, 220 out', Tilt: '160 ms back', Tease: '520 ms' };
const MO = [
  ['Wiggle', 'You hover it', 'Buttons, Toolbar, Text Input', () => svgShape('ribbon', 148, 52, { grad: 'candy' }), [0, -4, 3, -1, 0].map(d => ({ rotate: d + 'deg' })), { duration: 460, easing: 'ease' }],
  ['Squash', 'You press it', 'Buttons, Toolbar, Selectors', () => svgShape('block', 140, 52, { flat: '#3355FF' }), [{ transform: 'none' }, { transform: 'translateY(3px) scale(1.07,.86)', offset: .18 }, { transform: 'translateY(3px) scale(1.07,.86)', offset: .45, easing: SP }, { transform: 'none' }], { duration: 800 }],
  ['Pop', 'Something new arrives', 'Badges, Buttons, Selectors', () => svgShape('scallop', 72, 72, { grad: 'sunset' }), [{ transform: 'none' }, { transform: 'scale(.55) rotate(-14deg)', offset: .38 }, { transform: 'scale(1.12) rotate(5deg)', offset: .72 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.8,.4,1)' }],
  ['Turn', 'A small round one reacts', 'Badges, Text Input', () => svgShape('asterisk', 72, 72, { grad: 'acid' }), [{ rotate: '0deg' }, { rotate: '45deg' }], { duration: 520, easing: 'cubic-bezier(.3,1.5,.5,1)' }],
  ['Jump', 'The choice moves', 'Navigation, Selectors, Text Input', () => '<div class="qds-trk"><i data-a></i></div>', [{ transform: 'none', easing: SP }, { transform: 'translateX(60px)', offset: .2 }, { transform: 'translateX(60px)', offset: .33, easing: SP }, { transform: 'translateX(120px)', offset: .53 }, { transform: 'translateX(120px)', offset: .75, easing: SP }, { transform: 'none' }], { duration: 1900 }],
  ['Morph', 'Plain becomes special', 'Navigation, Slider, Loader', null],
  ['Tilt', 'You drag it', 'Slider', () => '<div class="qds-trk thin"><i data-a></i></div>', [{ transform: 'none' }, { transform: 'translateX(44px) rotate(10deg)', offset: .2 }, { transform: 'translateX(68px)', offset: .35 }, { transform: 'translateX(-40px) rotate(-10deg)', offset: .62 }, { transform: 'translateX(-68px)', offset: .8 }, { transform: 'none' }], { duration: 1600, easing: 'ease-in-out' }],
  ['Tease', 'You are almost there', 'Slider', () => `<div class="qds-trk"><b><span data-a>${gradRect(150, 40, 'acid')}</span></b></div>`, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' }],
];
// the stage for one move; it plays while `n` is hovered or focused
// own: { art, morph: [base, shape, flat, grad] } lets a component play it with its own shape
function mover(m, n, own = {}) {
  const [, , , art0, kf, o] = m, art = art0 && own.art && !/track|trk/.test(String(art0)) ? own.art : art0, mp = own.morph || ['circle', 'flower', '#D946EF', 'candy'], wide = mp[0] === 'block' && mp[1] !== 'sparkle', st = el('div', 'qds-stage'); let tm = 0, on = false, s = null;
  if (art) st.innerHTML = art(); else { s = sticker(wide ? 148 : 84, wide ? 56 : 84, ...mp); s.draw(0); st.append(s.svg); }
  const act = st.querySelector('[data-a]') || st.firstElementChild;
  const play = () => {
    if (!on || reduce() || !n.isConnected) return;
    const again = ms => { clearTimeout(tm); tm = setTimeout(play, ms); };
    if (s) { s.loud(!own.plain); s.to(1, () => { tm = setTimeout(() => { s.loud(false); s.to(0, () => again(500)); }, 500); }); return; }
    act.animate(kf, o).onfinish = () => again(500);
  };
  onPlay(n, () => { if (on) return; on = true; play(); }, () => { if (!on) return; on = false; clearTimeout(tm); if (s) { s.loud(false); s.to(0); } });
  n.tabIndex = 0;
  return st;
}
function motion() {
  const g = el('div', 'qds-4');
  MO.forEach(m => {
    const [name, when, use] = m, n = el('div', 'qds-c qds-mo');
    n.append(mover(m, n), el('h4', '', `${name}<small>${when}</small>`), el('dl', '', `<dt>Time</dt><dd>${TIME[name]}</dd><dt>Used in</dt><dd>${use}</dd>`)); g.append(n);
  });
  return section('05', 'Motion', 'Eight moves, and each one always means the same thing. Hover a card to play it.', g);
}

/* ---------- The small one, under each component ----------
   Layout from her sketch: the name, beside it what kind of component it is and one short intro; then Shape, Color and
   Motion as rows of cards with a dashed line between the rows. Only the Color row has color.
   A card is as wide as what it shows needs: long shapes, tracks and gradients get more room, round shapes and flat colors less.
   shape: [shape, what it is for, 'square' for a block as tall as it is wide] · color: [name, what it is for] · motion: [name, when it happens] · morph: [from, to] */
const FLAT = { Lime: ['#DDFF5A', '#111'], Blue: ['#3355FF', '#fff'], White: ['#F4F4F6', '#111'] };
const SMALL = {
  navigation: { type: 'Sidebar, expanded and collapsed', intro: 'Takes you between pages. It is cut like a ticket, one stub for each category, and a sticker marks the page you are on.', shape: [['ribbon', 'Pages in Make'], ['ticket', 'Pages in Library'], ['cloud', 'Pages in Account']], color: [['Aurora', 'Current page'], ['White', 'Count sticker']], motion: [['Jump', 'You change the page'], ['Morph', 'You change the category'], ['Wiggle', 'You hover a row']], morph: ['block', 'ribbon'] },
  buttons: { type: 'Primary, secondary and tertiary buttons, with a button group', intro: 'Starts an action. The more important the action, the louder its sticker. Remix gives the whole set new shapes and colors.', shape: [['ticket', 'Primary'], ['bowtie', 'Secondary'], ['pill', 'Tertiary']], color: [['Candy', 'Primary'], ['Blue', 'Secondary'], ['Acid', 'Tertiary'], ['Lime', 'Button group']], motion: [['Wiggle', 'You hover a button'], ['Squash', 'You press it'], ['Pop', 'You let go'], ['Turn', 'You hover an icon button']] },
  loader: { type: 'Determinate progress bar', intro: 'Shows how much is done. A circle carries the percentage along the track, and the faster it goes, the bigger the waves behind it.', shape: [['circle', 'Carries the percentage'], ['wavy', 'The fill while it runs'], ['scallop', 'Finished']], color: [['Sunset', 'The fill'], ['White', 'The circle and the check']], motion: [['Morph', 'It finishes']], morph: ['circle', 'scallop'] },
  badges: { type: 'Dot and count badges, plain and rich tooltips', intro: 'Badges on an icon say something is new, or how many. Tooltips explain it when you hover.', shape: [['circle', 'Says something is new'], ['asterisk', 'Says how many']], color: [['Blue', 'Dot badge'], ['Candy', 'Count badge'], ['Acid', 'Rich tooltip'], ['Lime', 'Plain tooltip']], motion: [['Pop', 'A badge arrives'], ['Jump', 'You hover the dot'], ['Turn', 'The count changes']], main: 'asterisk' },
  selectors: { type: 'Toggles and checkboxes', intro: 'Turns settings on and off in a list. A toggle works right away, and a checkbox lets you pick more than one.', shape: [['block', 'Toggle'], ['block', 'Checkbox', 'square']], color: [['Acid', 'Toggle on'], ['Lime', 'Box ticked'], ['White', 'Toggle knob']], motion: [['Jump', 'You flip a toggle'], ['Pop', 'You tick a box'], ['Squash', 'A label turns bold'], ['Wiggle', 'You hover a row']] },
  list: { type: 'Task list with subtasks', intro: 'Keeps tasks sorted by status. Each status has its own shape, and a task changes shape as you tick its subtasks.', shape: [['flower', 'All'], ['cloud', 'Upcoming'], ['asterisk', 'In progress'], ['scallop', 'Done']], color: [['Acid', 'All'], ['Aurora', 'Upcoming'], ['Candy', 'In progress'], ['Sunset', 'Done']], motion: [['Squash', 'You press a task'], ['Wiggle', 'You hover an attachment'], ['Pop', 'An attachment opens']] },
  menu: { type: 'Dropdown menu with submenus', intro: 'Holds the actions for one sticker. It opens from the three-dot button and peels open like a sticker coming off its backing.', shape: [['flower', 'The sticker you edit'], ['block', 'Shortcut keys']], color: [['Candy', 'The sticker'], ['White', 'Shortcut keys'], ['Lime', 'Short messages']], motion: [['Wiggle', 'You hover an item'], ['Squash', 'You press an item'], ['Turn', 'A submenu opens'], ['Pop', 'A pack count goes up']] },
  slider: { type: 'Stepped slider', intro: 'Sets one value in six steps, from Off to Wild. It stays plain until the last step, where the knob turns into a sticker.', shape: [['block', 'The knob'], ['sparkle', 'The knob at Wild']], color: [['Lime', 'The fill'], ['Acid', 'The fill at Wild'], ['White', 'The knob']], motion: [['Tilt', 'You drag the knob'], ['Tease', 'You reach Max'], ['Morph', 'You reach Wild'], ['Wiggle', 'You hover the track']], morph: ['block', 'sparkle'] },
  toolbar: { type: 'Top toolbar, split or centered', intro: 'Keeps the tools of a sticker editor within reach. It has icon buttons, icon and text buttons, and text buttons.', shape: [['block', 'Icon only', 'square'], ['block', 'Icon and label'], ['block', 'Label only', 'short']], color: [['Blue', 'Export'], ['Candy', 'Sticker tool'], ['Lime', 'Text tool'], ['Sunset', 'Shape tool']], motion: [['Wiggle', 'You hover a tool'], ['Squash', 'You press a tool'], ['Morph', 'You pick a tool']] },
  'text-input': { type: 'Multi-line message field', intro: 'Lets you write a message, add images and links, and pick a mode. The message flies off as a sticker when you send it.', shape: [['cloud', 'Mist mode'], ['sparkle', 'Tide mode'], ['asterisk', 'Depth mode']], color: [['Acid', 'Modes and the active edge'], ['White', 'Send']], motion: [['Wiggle', 'You hover an attachment'], ['Jump', 'Attachments trade places'], ['Turn', 'A star moves by itself'], ['Morph', 'You change the mode']], morph: ['circle', 'cloud'] },
};
css('qds-small', `
.qds.small { max-width: none; padding: 0; gap: 0; }
.qds-sh { display: flex; align-items: last baseline; gap: 48px; margin-bottom: 30px; }
.qds-sh h2 { flex: none; margin: 0; font: 800 48px/1.1 var(--font); letter-spacing: -.025em; }
.qds-sh p { margin: 0; flex: 1; min-width: 0; font: 400 15px/22px var(--font); color: #A6A6AE; text-wrap: pretty; }
.qds-sh b { display: block; font-weight: 700; color: var(--text); }
.qds.small section + section { margin-top: 22px; padding-top: 20px; border-top: 2px dashed #34343D; }
.qds.small .qds-sec { margin-bottom: 12px; gap: 8px; }
.qds.small .qds-sec span { font: 700 16px/22px var(--font); color: var(--muted); }
.qds.small .qds-sec h3 { font-size: 16px; line-height: 22px; }
.qds-n { display: grid; gap: 16px; }
.qds-steps { display: flex; align-items: center; justify-content: center; gap: 36px; }
.qds-steps > i { width: 72px; border-top: 2.6px dashed #55555F; }
.qds.small .qds-c { padding: 10px 14px; border-radius: 12px; background: #141418; box-shadow: none; cursor: default; }
.qds.small .qds-c h4 { font-size: 14px; line-height: 18px; }
.qds.small .qds-c h4 small { font-size: 12px; line-height: 16px; }
.qds-n .qds-stage { height: 68px; margin-bottom: 4px; }
.qds-n .qds-stage > * { zoom: .6; }
.qds-n .qds-gr, .qds-n .qds-fl { height: 40px; margin: 0 0 8px; border-radius: 8px; }
.qds-n .qds-trk { background: none; box-shadow: none; outline: 2.6px dashed #6E6E78; }
.qds-n .qds-trk > i { background: none; border: 2.6px dashed #F4F4F6; }
.qds-n .qds-trk > b { background: none; border: 2.6px dashed #F4F4F6; }
.qds-n .qds-trk > b > span { background: #F4F4F6; }
.qds-n .qds-trk > b > span svg { display: none; }
`);
window.Q.smallSpace = (host, id, name) => {
  const d = SMALL[id]; if (!d) return;
  const root = el('div', 'qds small', `<header class="qds-sh"><h2>${name}</h2><p><b>${d.type}</b>${d.intro}</p></header>`);
  const sec = (n, title, cards) => {
    const x = el('section', '', `<header class="qds-sec"><span>${n}</span><h3>${title}</h3></header>`), g = el('div', 'qds-n');
    g.style.gridTemplateColumns = cards.map(c => `minmax(0, ${c.room}fr)`).join(' ');
    x.setAttribute('aria-label', title); g.append(...cards); x.append(g); root.append(x);
  };
  sec('01', 'Shape', d.shape.map(([shape, use, size]) => {
    const wide = WIDE.includes(shape), base = wide ? 'block' : 'circle', n = el('div', 'qds-c'), st = el('div', 'qds-stage');
    const s = sticker(size === 'square' ? 72 : size === 'short' ? 120 : wide ? 172 : 104, size === 'square' ? 72 : wide ? 62 : 104, base, shape, 'dash', 'acid'); s.draw(1);
    st.append(s.svg); n.append(st, el('h4', '', `${LIB.find(l => l[0] === shape)[1]}<small>${use}</small>`));
    n.room = size === 'square' ? 1 : size === 'short' ? 1.3 : wide ? 1.7 : 1;
    if (shape !== base) { n.tabIndex = 0; onPlay(n, () => s.to(0, () => s.to(1)), () => s.to(1)); }
    return n;
  }));
  sec('02', 'Color', d.color.map(([c, use]) => Object.assign(el('div', 'qds-c', `${FLAT[c] ? `<div class="qds-fl" style="background:${FLAT[c][0]};color:${FLAT[c][1]}">${FLAT[c][0]}</div>` : `<div class="qds-gr">${gradRect(300, 88, c.toLowerCase())}</div>`}<h4>${c}<small>${use}</small></h4>`), { room: FLAT[c] ? 1 : 1.7 })));
  const s0 = d.main || d.shape[0][0], w0 = WIDE.includes(s0), [from, to] = d.morph || ['circle', 'flower'];
  sec('03', 'Motion', d.motion.map(([k, when]) => {
    const n = el('div', 'qds-c');
    n.append(mover(MO.find(m => m[0] === k), n, { plain: true, art: () => dashed(s0, w0 ? 148 : 84, w0 ? 54 : 84), morph: [from, to, 'dash', 'acid'] }), el('h4', '', `${k}<small>${when}</small>`));
    const long = k === 'Morph' ? WIDE.includes(to) : w0;
    n.room = ['Jump', 'Tilt', 'Tease'].includes(k) ? 1.7 : long ? 1.4 : 1;
    if (d.motion.length === 1) { // alone in its row: show where it starts and ends, with the live one between them
      const st = n.firstElementChild; st.classList.add('qds-steps');
      st.insertAdjacentHTML('afterbegin', dashed(from, 84, 84) + '<i></i>'); st.insertAdjacentHTML('beforeend', '<i></i>' + dashed(to, 84, 84));
    }
    return n;
  }));
  host.append(root);
};

window.Q.designSpace = host => {
  host = host.appendChild(el('div', 'qds'));
  host.append(el('header', '', `<p class="qds-eye">Final · Design Space</p><div class="qds-title"><h2>Quirky</h2><p>Ten components from this semester, rebuilt as one family of stickers: odd outlines, grainy gradients and wobbly motion, kept in check by plain panels.</p></div>`), intent(), shapes(), color(), depth(), motion());
};
})();
