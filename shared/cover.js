/* Quirky · the cover's stickers. Same layout as the proposal cover, with the materials the components use now:
   data-lip   a 6px thick edge; pressing sinks the sticker onto it
   data-cap   keeps its shape; on hover it rises into a keycap with a grey edge (Text Input's Send, Menu's shortcuts)
   data-jump  crouches, hops and lands on hover
   data-curl  flat at rest; on hover the bottom right corner peels up and shows the dashed outline it was stuck on */
(() => {
'use strict';
const { f, nextId, SHAPES, gradDef, grainFilter, css } = window.Q;
const dark = { aurora: ['#1F33A8', '#5A2AA0', '#A02A86'], candy: ['#A02A86', '#A8501A', '#A88A24'] }; // the edges of gradient stickers
const LIP = 6, CAP = '#8A8A90';

css('q-cover', `
.stk-body, .stk-face { position: absolute; inset: 0; }
.stk-body svg, .stk-face svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.stk-face { display: flex; align-items: center; justify-content: center; transition: translate var(--t-jump) var(--body); }
.stk > .lbl { visibility: hidden; } /* keeps the sticker's size; the visible word sits on the face */
.stk[data-lip] { cursor: pointer; user-select: none; -webkit-user-select: none; }
.stk[data-lip] .stk-face { translate: 0 ${-LIP / 2}px; }
.stk[data-lip]:active .stk-face { translate: 0 ${LIP / 2}px; transition: translate var(--t-press) ease; }
.stk[data-cap]:not(:hover) .stk-face { translate: 0 0; transition: translate var(--t-morph-out) var(--settle); }
.stk[data-cap]:hover, .stk[data-curl]:hover, .stk[data-jump]:hover { animation: none; }
/* only the face jumps: the box stays put, so the pointer never loses it mid-air */
.stk[data-jump] .stk-face { transform-origin: 50% 100%; }
.stk[data-jump]:hover .stk-face { animation: stk-jump 560ms both; }
@keyframes stk-jump {
  0% { translate: 0 0; scale: 1; animation-timing-function: ease-out; }
  16% { translate: 0 0; scale: 1.05 .88; animation-timing-function: cubic-bezier(.2, .7, .4, 1); }
  48% { translate: 0 -24px; scale: 1; animation-timing-function: cubic-bezier(.6, 0, .8, .4); }
  74% { translate: 0 0; scale: 1.05 .9; animation-timing-function: ease-out; }
  88% { translate: 0 -4px; scale: 1; }
  100% { translate: 0 0; scale: 1; }
}
.stk[data-cap] .stk-body { opacity: 0; transition: opacity 120ms ease; }
.stk[data-cap]:hover .stk-body { opacity: 1; }
`);

const open = (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
// the thick edge: the shape repeated downwards, pixel by pixel
const stack = (d, paint) => Array.from({ length: LIP }, (_, i) => `<path d="${d}" transform="translate(0 ${LIP / 2 - i})" ${paint}/>`).join('');

/* The corner folds along a 45° crease, x + y = K. What lies past the crease is cut off the front
   and mirrored back over it as the paper's grey back, so the flap always matches the shape. */
function curl(n, w, h, d, col) {
  const id = nextId('cu'), svg = n.querySelector('.stk-face svg'), corner = w - h * .3 + h, REST = 0, HOVER = 28;
  // the place it is stuck on, kept just inside the edge so nothing shows while it lies flat
  n.querySelector('.stk-body').innerHTML = open(w, h) + `<path d="${SHAPES.ticket(w - 4, h - 4)}" transform="translate(2 2)" fill="none" stroke="#8A8A90" stroke-width="2" stroke-dasharray="5 4"/></svg>`;
  svg.innerHTML = `<defs><clipPath id="${id}a"><polygon/></clipPath><clipPath id="${id}b"><polygon/></clipPath>
    <linearGradient id="${id}g" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F0F0F4"/><stop offset="1" stop-color="#9C9CA8"/></linearGradient></defs>
    <path d="${d}" fill="${col}" clip-path="url(#${id}a)"/><g class="flap"><path d="${d}" fill="url(#${id}g)" clip-path="url(#${id}b)"/></g>`;
  const [front, past] = svg.querySelectorAll('polygon'), g = svg.querySelector('linearGradient'), flap = svg.querySelector('.flap');
  const over = document.createElement('span'); // the flap lies over the word, not under it
  over.innerHTML = open(w, h) + '</svg>'; over.firstChild.append(flap); n.querySelector('.stk-face').append(over.firstChild);
  let t = REST, raf = 0;
  const draw = v => {
    t = v; const K = corner - v, far = w + h;
    front.setAttribute('points', `${-far},${-far} ${f(K + far)},${-far} ${-far},${f(K + far)}`);
    past.setAttribute('points', `${f(K + far)},${-far} ${far * 2},${far * 2} ${-far},${f(K + far)}`);
    flap.style.display = v > .2 ? '' : 'none';
    flap.setAttribute('transform', `matrix(0 -1 -1 0 ${f(K)} ${f(K)})`);
    const x = w - h * .3 - v / 2, y = h - v / 2; // shade from the corner's tip to the crease
    [['x1', x + v / 2], ['y1', y + v / 2], ['x2', x], ['y2', y]].forEach(([k, q]) => g.setAttribute(k, f(q)));
  };
  const to = (goal, dur) => {
    cancelAnimationFrame(raf);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(goal);
    const from = t, t0 = performance.now(), spring = goal === HOVER;
    const run = now => {
      const x = Math.min(1, Math.max(0, (now - t0) / dur));
      if (x >= 1) return draw(goal);
      draw(from + (goal - from) * (spring ? 1 - Math.pow(2, -9 * x) * Math.cos(x * 9) : 1 - (1 - x) ** 3));
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
  };
  draw(REST);
  n.onmouseenter = () => to(HOVER, 420); n.onmouseleave = () => to(REST, 220);
  if (n.matches(':hover')) to(HOVER, 420);
}

window.Q.cover = scope => scope.querySelectorAll('.stk').forEach(n => {
  const w = n.offsetWidth, h = n.offsetHeight; if (!w || !h) return;
  const { shape, flat, grad, ink = '#fff' } = n.dataset, id = nextId('cv');
  n.querySelectorAll('.stk-body, .stk-face').forEach(x => x.remove());
  n.style.setProperty('--ink', ink);
  const word = n.querySelector(':scope > .lbl').innerHTML;
  const body = document.createElement('span'), face = document.createElement('span');
  body.className = 'stk-body'; face.className = 'stk-face'; face.setAttribute('aria-hidden', 'true');
  const d = SHAPES[shape](w, h);
  const defs = grad ? `<defs>${gradDef(id + 'g', grad)}${grainFilter(id + 'f', 7)}</defs>` : '';
  if ('cap' in n.dataset) body.innerHTML = open(w, h) + stack(d, `fill="${CAP}"`) + '</svg>';
  else if ('lip' in n.dataset)
    body.innerHTML = open(w, h) + `<defs><linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="1">${dark[grad].map((k, i) => `<stop offset="${[0, .55, 1][i]}" stop-color="${k}"/>`).join('')}</linearGradient></defs>` + stack(d, `fill="url(#${id}l)"`) + '</svg>';
  face.innerHTML = open(w, h) + defs + `<g class="spin"${grad ? ` filter="url(#${id}f)"` : ''}><path d="${d}" fill="${grad ? `url(#${id}g)` : flat}"/></g></svg><span class="lbl">${word}</span>`;
  n.append(body, face);
  if ('curl' in n.dataset) curl(n, w, h, d, flat);
});
})();
