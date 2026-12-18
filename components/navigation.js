/* Quirky · Navigation (Week 9) · Choose family · sidebar, expanded and collapsed
   The panel is one uncut ticket: each category is a stub, with a bite on both sides and a dashed tear line between.
   The panel is flat, so the one thick thing on it is the current page's icon.
   Category titles: the current one is white, the others grey. Pressing a title goes to its first page.
   Current page: an Aurora grain sticker, a little wider than the panel. Each category has its own shape:
   Make = ribbon, Library = ticket, Account = cloud. It travels as a flat block, pushes the bites open as it
   crosses a tear line, and springs into the new shape as it lands.
   Icon: lines that stand up off the sticker on a 4 px dark blue side, and sink when pressed.
   Count: a small white sticker, straight at rest. Hover tips it and lifts a corner; on the current page it stays tipped.
   Collapse: 264 -> 76 on the jump curve; the count sticker shrinks onto its icon, number and all. */
(() => {
'use strict';
const { el, css, GRAD, grainFilter, nextId, register } = window.Q;

css('qnv-css', `
.qnv { --nw: 264px; --pb: #1C1C22; --rh: #27272E; --tear: #4A4A54; position: relative; width: var(--nw); padding: 12px 12px 16px; flex: none; user-select: none; -webkit-user-select: none;
  transition: width var(--t-jump) var(--body); }
.qnv-bg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.qnv-bg path { fill: var(--pb); }
.qnv-bg line { stroke: var(--tear); stroke-width: 1.5; stroke-dasharray: 4 5; }
.qnv.col { --nw: 76px; }
.qnv-top { position: relative; display: flex; align-items: center; gap: 10px; height: 44px; margin-bottom: 4px; }
.qnv-tg { display: grid; place-items: center; width: 52px; height: 44px; flex: none; padding: 0; border: 0; border-radius: 4px; background: none; color: var(--dim); cursor: pointer; outline: none;
  transition: background-color 200ms ease, color 200ms ease, transform var(--t-jump) var(--body); }
.qnv-tg svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.qnv-tg:hover { background: var(--rh); color: var(--text); }
.qnv-tg:active { transform: scale(1.07, .86); transition-duration: var(--t-press); }
.qnv-tg:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }
.qnv-app { font: 800 16px/22px var(--font); white-space: nowrap; color: var(--text); transition: opacity 160ms ease; }
.qnv.col .qnv-app { opacity: 0; }

.qnv-list { position: relative; }
.qnv-sec { height: 48px; margin-top: 10px; padding: 16px 0 0 10px; }
/* category titles: grey, white when you are in that category */
.qnv-key { display: block; height: 22px; padding: 0 5px; border: 0; border-radius: 6px; background: none; cursor: pointer; outline: none; transform-origin: 0 50%;
  font: 800 12px/22px var(--font); letter-spacing: .14em; text-transform: uppercase; color: var(--faint); white-space: nowrap;
  transition: color 200ms ease, transform var(--t-jump) var(--body), opacity 160ms ease; }
.qnv-key:hover, .qnv-key.on { color: var(--text); }
.qnv-key:active { transform: scale(1.05, .86); transition-duration: var(--t-press); }
.qnv-key:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }
.qnv.col .qnv-key { opacity: 0; visibility: hidden; transition: opacity 120ms ease, visibility 0s 120ms; }

/* wider than the panel by 7 px a side: 12 px of padding + 7 */
.qnv-cur { position: absolute; left: -19px; top: 0; width: calc(100% + 38px); height: 44px; pointer-events: none; transform: translateY(var(--cy, 0px)); transition: transform var(--tj, 380ms) var(--body); }
.qnv-cur svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }

.qnv-row { position: relative; display: block; width: 100%; height: 44px; padding: 0; border: 0; border-radius: 4px; background: none; color: var(--dim); cursor: pointer; outline: none; text-align: left;
  transition: background-color 200ms ease, color 200ms ease; }
.qnv-row:not([aria-current]):hover { background: var(--rh); color: var(--text); }
.qnv-row[aria-current] { color: #fff; }
.qnv-row:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }
.qnv-in { position: absolute; inset: 0; display: flex; align-items: center; gap: 14px; padding: 0 12px 0 14px; overflow: hidden; border-radius: 4px; transition: transform var(--t-jump) var(--body); }
.qnv-row:active .qnv-in { transform: scale(1.03, .86); transition-duration: var(--t-press); }
.qnv-ic { position: relative; display: grid; place-items: center; width: 24px; height: 24px; flex: none; }
.qnv-ic > svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
/* the current icon is thick: four stacked 1 px steps make its side. It rises as the sticker lands */
.qnv-ic > svg { --e: 0px; --ec: transparent; filter: drop-shadow(0 var(--e) 0 var(--ec)) drop-shadow(0 var(--e) 0 var(--ec)) drop-shadow(0 var(--e) 0 var(--ec)) drop-shadow(0 var(--e) 0 var(--ec));
  transition: transform 160ms var(--settle), filter 160ms var(--settle), stroke-width 160ms ease; }
.qnv-row[aria-current] .qnv-ic > svg { --e: 1px; --ec: #141B6B; transform: translateY(-2.5px) scale(1.08); stroke-width: 2.8;
  transition: transform 460ms cubic-bezier(.3,2.4,.5,1) 200ms, filter 200ms var(--settle) 200ms, stroke-width 160ms ease 200ms; }
.qnv-row[aria-current]:active .qnv-ic > svg { --e: 0px; transform: translateY(1.5px) scale(1.08); transition-duration: var(--t-press); transition-delay: 0s; }
.qnv-row:not([aria-current]):hover .qnv-ic > svg { animation: wiggle var(--t-wiggle) ease; }
.qnv-lbl { flex: 1; min-width: 0; font: 500 15px/22px var(--font); white-space: nowrap; transition: opacity 160ms ease; }
.qnv-row[aria-current] .qnv-lbl { font-weight: 700; }
.qnv-rs { flex: none; display: grid; place-items: center; min-width: 28px; font: 500 15px/22px var(--mono); color: inherit; transition: opacity 160ms ease, transform var(--t-morph-out) var(--settle); }
.qnv-row[aria-current] .qnv-rs { color: rgba(255,255,255,.8); }
.qnv-rs svg.out { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.qnv.col .qnv-lbl, .qnv.col .qnv-rs { opacity: 0; }
/* count: a white paper sticker, straight and flat at rest. Hover tips it left and lifts a corner; on the current row it stays tipped right,
   as if stuck on by hand. One sits in the right slot, a smaller one on the icon when collapsed */
.qnv-cnt { display: block; width: 28px; height: 28px; transition: transform var(--t-pop) var(--body), rotate var(--t-jump) var(--body); }
.qnv-cnt svg { display: block; width: 100%; height: 100%; overflow: visible; fill: #F4F4F6; stroke: none; }
.qnv-cnt .flap { fill: #A9A9B2; }
.qnv-cnt text { font: 800 14px/1 var(--mono); fill: var(--ink); text-anchor: middle; }
.qnv-row:hover .qnv-rs .qnv-cnt { rotate: -8deg; }
.qnv-row[aria-current] .qnv-rs .qnv-cnt { rotate: 8deg; }
.qnv.col .qnv-rs .qnv-cnt { transform: scale(0); }
.qnv-ic .qnv-cnt { position: absolute; top: -9px; right: -11px; width: 20px; height: 20px; transform: scale(0); }
.qnv-ic .qnv-cnt .paper { stroke: var(--pb); stroke-width: 6; paint-order: stroke; stroke-linejoin: round; }
.qnv-ic .qnv-cnt text { font-size: 16px; }
.qnv.col .qnv-ic .qnv-cnt { transform: none; transition-delay: 120ms, 0s; }

/* collapsed tooltips: a plain dark label, so the sticker keeps the attention */
.qnv-tip { position: absolute; left: calc(100% + 26px); top: 50%; z-index: 4; padding: 5px 10px; border-radius: 6px; background: #26262C; color: var(--text);
  font: 500 13px/18px var(--font); white-space: nowrap; pointer-events: none; translate: 0 -50%; transform: translateX(-4px); opacity: 0; transition: transform 140ms var(--settle), opacity 120ms ease; }
.qnv.col .qnv-row.tip .qnv-tip, .qnv.col .qnv-row:focus-visible .qnv-tip { transform: none; opacity: 1; }
.qnv.static, .qnv.static * { pointer-events: none !important; }

`);

const ICON = {
  side: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>',
  studio: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  remix: '<path d="M4 7h11l-3-3M20 17H9l3 3"/><path d="M4 7v3M20 17v-3"/>',
  pack: '<path d="M5 4h14v9l-6 7H5z"/><path d="M19 13h-6v7"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  shared: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c.8-3.5 3.2-5.5 6-5.5s5.2 2 6 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.5.8 2.6 2.6 3 5.2"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  out: '<path d="M8 16 16 8M9 8h7v7"/>',
};
const ic = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const SECTIONS = [
  ['Make', [['studio', 'Studio'], ['remix', 'Remix'], ['pack', 'Sticker packs', 'count']]],
  ['Library', [['star', 'Saved'], ['shared', 'Shared', 'out'], ['trash', 'Trash', 'text:12']]],
  ['Account', [['gear', 'Settings', 'text:⌘,']]],
];

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const n2 = v => +v.toFixed(2);
// springs: each has x, v, to, k, c; runs until all are at rest
function Springs(draw) {
  const all = []; let raf = 0, last = 0;
  function frame(now) {
    const dt = Math.min(.032, (now - (last || now)) / 1000); last = now; let busy = false;
    all.forEach(s => { s.v += (s.k * (s.to - s.x) - s.c * s.v) * dt; s.x += s.v * dt; if (Math.abs(s.to - s.x) < .004 && Math.abs(s.v) < .02) { s.x = s.to; s.v = 0; } else busy = true; });
    draw();
    if (busy) raf = requestAnimationFrame(frame); else { raf = 0; last = 0; }
  }
  return { add(x, k, c) { const s = { x, v: 0, to: x, k, c }; all.push(s); return s; }, kick() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } } };
}

/* the three category shapes. a = how far it has grown out of a flat block: 0 = block, 1 = full shape */
const FORM = {
  Make(w, h, a) { const n = Math.max(0, h * .23 * a), m = h / 2; return `M0,0H${w}L${n2(w - n)},${m}L${w},${h}H0L${n2(n)},${m}Z`; },
  Library(w, h, a) {
    const c = Math.max(0, h * .3 * a), m = h / 2, k = c * 4 / 3;
    return `M${n2(c)},0H${n2(w - c)}V${n2(m - c)}c${n2(k)},0 ${n2(k)},${n2(2 * c)} 0,${n2(2 * c)}V${h}H${n2(c)}V${n2(m + c)}c${n2(-k)},0 ${n2(-k)},${n2(-2 * c)} 0,${n2(-2 * c)}Z`;
  },
  Account(w, h, a) {
    const i = Math.max(0, h * .2 * a), nx = Math.max(2, Math.round(w / (h * .64))), ny = 1, sx = (w - 2 * i) / nx, sy = (h - 2 * i) / ny, k = i * 4 / 3;
    let p = `M${n2(i)},${n2(i)}`;
    for (let q = 0; q < nx; q++) p += `c0,${n2(-k)} ${n2(sx)},${n2(-k)} ${n2(sx)},0`;
    for (let q = 0; q < ny; q++) p += `c${n2(k)},0 ${n2(k)},${n2(sy)} 0,${n2(sy)}`;
    for (let q = 0; q < nx; q++) p += `c0,${n2(k)} ${n2(-sx)},${n2(k)} ${n2(-sx)},0`;
    for (let q = 0; q < ny; q++) p += `c${n2(-k)},0 ${n2(-k)},${n2(-sy)} 0,${n2(-sy)}`;
    return p + 'Z';
  },
};
/* the current-page sticker: flat while it travels, springs into its category's shape on landing */
function Sticker(host) {
  const id = nextId('nv'), g = GRAD.aurora;
  host.innerHTML = `<svg aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".55" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></linearGradient>${grainFilter(id + 'f', 23)}</defs><g filter="url(#${id}f)"><path fill="url(#${id}g)"/></g></svg>`;
  const path = host.querySelector('path'); let form = 'Make', t = 0;
  const draw = () => { const w = host.offsetWidth, h = host.offsetHeight; if (w) path.setAttribute('d', FORM[form](w, h, A.x)); };
  const sp = Springs(() => draw()), A = sp.add(1, 300, 10);
  new ResizeObserver(draw).observe(host);
  return {
    draw,
    set(f) { clearTimeout(t); form = f; A.x = A.to = 1; A.v = 0; draw(); },
    travel(f, ms) {
      if (reduce()) { this.set(f); return; }
      clearTimeout(t); A.to = 0; A.k = 900; A.c = 50; sp.kick();
      t = setTimeout(() => { form = f; A.to = 1; A.k = 300; A.c = 10; A.v = 14; sp.kick(); }, ms);
    },
  };
}

/* the panel: one silhouette with a bite on both sides of every tear line */
const BITE = 9;
function Panel(nav, seams) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'qnv-bg'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<path/>${seams.map(() => '<line/>').join('')}`;
  nav.prepend(svg);
  const face = svg.querySelector('path'), lines = svg.querySelectorAll('line');
  let ys = [];
  function draw() {
    const w = nav.offsetWidth, h = nav.offsetHeight, r = 4; if (!w) return;
    ys = seams.map(s => s.parentNode.offsetTop + s.offsetTop);
    // depth may go below 0: the edge bulges out while the sticker squeezes through
    let d = `M${r},0H${w - r}Q${w},0 ${w},${r}`;
    ys.forEach((y, i) => { const k = n2(B[i].x * 4 / 3); d += `V${y - BITE}c${-k},0 ${-k},${2 * BITE} 0,${2 * BITE}`; });
    d += `V${h - r}Q${w},${h} ${w - r},${h}H${r}Q0,${h} 0,${h - r}`;
    for (let i = ys.length - 1; i >= 0; i--) { const k = n2(B[i].x * 4 / 3); d += `V${ys[i] + BITE}c${k},0 ${k},${-2 * BITE} 0,${-2 * BITE}`; }
    d += `V${r}Q0,0 ${r},0Z`;
    face.setAttribute('d', d);
    lines.forEach((l, i) => { l.setAttribute('x1', 18); l.setAttribute('x2', w - 18); l.setAttribute('y1', ys[i]); l.setAttribute('y2', ys[i]); });
  }
  const sp = Springs(() => draw()), B = seams.map(() => sp.add(BITE, 320, 11));
  new ResizeObserver(draw).observe(nav);
  return {
    draw,
    // the sticker went from y0 to y1: every seam in between is pushed open in turn, then springs back
    squeeze(y0, y1) {
      if (reduce()) return;
      const hit = seams.map((s, i) => [s.offsetTop, i]).filter(([y]) => y > Math.min(y0, y1) && y < Math.max(y0, y1));
      if (y1 < y0) hit.reverse();
      hit.forEach(([, i], q) => {
        setTimeout(() => { B[i].to = -5; B[i].k = 700; B[i].c = 34; sp.kick(); }, 20 + q * 70);
        setTimeout(() => { B[i].to = BITE; B[i].k = 320; B[i].c = 9; sp.kick(); }, 190 + q * 70);
      });
    },
  };
}

/* the count sticker: f is how much of the bottom-right corner is lifted; 0 = a plain rounded square */
function Count(n) {
  const host = el('span', 'qnv-cnt', `<svg viewBox="0 0 28 28" aria-hidden="true"><path class="paper"/><path class="flap"/><text y="18.5">${n}</text></svg>`);
  const [paper, flap] = host.querySelectorAll('path'), num = host.querySelector('text');
  const draw = () => {
    const f = Math.max(0, F.x), p = n2(27 - Math.max(5, f)), m = n2(27 - Math.min(5, f) / 2 - Math.max(0, f - 5) / 2), q = Math.max(2.5, 10 - Math.max(5, f));
    paper.setAttribute('d', `M6,1H22Q27,1 27,6V${p}Q${m},${m} ${p},27H6Q1,27 1,22V6Q1,1 6,1Z`);
    flap.setAttribute('d', f < 5 ? `M27,${p}Q${n2(27 - f)},${n2(27 - f)} ${p},27Q${m},${m} 27,${p}Z` : `M27,${p}H${n2(p + q)}Q${p},${p} ${p},${n2(p + q)}V27Z`);
    num.setAttribute('x', n2(14 - Math.min(1.5, f / 6)));
  };
  const sp = Springs(() => draw()), F = sp.add(0, 320, 11);
  draw();
  return { host, lift(f) { F.to = f; if (reduce()) { F.x = f; draw(); } else sp.kick(); } };
}

let uid = 0;
function build(live) {
  const nav = el('nav', 'qnv');
  nav.setAttribute('aria-label', 'Sticker studio');
  const listId = 'qnvl' + (++uid);
  nav.innerHTML = `<div class="qnv-top"><button class="qnv-tg" type="button" aria-expanded="true" aria-controls="${listId}" aria-label="Collapse sidebar">${ic('side')}</button><span class="qnv-app">Sticker studio</span></div>`;
  const list = el('div', 'qnv-list'); list.id = listId;
  const cur = el('div', 'qnv-cur');
  list.append(cur);
  const rows = [], secs = [], keys = {};
  SECTIONS.forEach(([sec, items]) => {
    const head = el('div', 'qnv-sec', `<button class="qnv-key" type="button" aria-label="${sec}, go to ${items[0][1]}">${sec}</button>`);
    list.append(head); secs.push(head); keys[sec] = head.firstChild;
    keys[sec].addEventListener('click', () => { const f = rows.find(x => x.dataset.sec === sec); select(f, true); say(f); });
    items.forEach(([key, label, right]) => {
      const r = el('button', 'qnv-row');
      r.type = 'button'; r.dataset.sec = sec;
      let rs = '';
      if (right === 'count') rs = ' ';
      else if (right === 'out') rs = ic('out', 'out');
      else if (right && right.startsWith('text:')) rs = right.slice(5);
      r.innerHTML = `<span class="qnv-in"><span class="qnv-ic">${ic(key)}</span><span class="qnv-lbl">${label}</span>${rs ? `<span class="qnv-rs">${rs}</span>` : ''}</span><span class="qnv-tip" aria-hidden="true">${label}</span>`;
      if (right === 'count') {
        const big = Count(3), small = Count(3);
        r.querySelector('.qnv-rs').replaceChildren(big.host); r.querySelector('.qnv-ic').append(small.host);
        let over = false;
        r.mood = () => { big.lift(over ? 13 : r.hasAttribute('aria-current') ? 9 : 0); small.lift(over ? 13 : 0); };
        r.addEventListener('pointerenter', () => { over = true; r.mood(); });
        r.addEventListener('pointerleave', () => { over = false; r.mood(); });
        r.setAttribute('aria-label', `${label}, 3 new`);
      }
      else if (right === 'out') r.setAttribute('aria-label', `${label}, opens outside`);
      r.dataset.label = label;
      list.append(r); rows.push(r);
    });
  });
  nav.append(list);
  const mark = Sticker(cur), panel = Panel(nav, secs);
  const tg = nav.querySelector('.qnv-tg');

  let curRow = null, onPick = null;
  const say = r => { if (live) live.textContent = r.dataset.label; };
  function select(r, anim) {
    if (r === curRow) return;
    rows.forEach(x => x.removeAttribute('aria-current'));
    r.setAttribute('aria-current', 'page');
    rows.forEach(x => x.mood && x.mood());
    const sec = r.dataset.sec, cross = curRow && curRow.dataset.sec !== sec, y = r.offsetTop;
    Object.entries(keys).forEach(([n, k]) => { k.classList.toggle('on', n === sec); });
    cur.style.transition = anim ? '' : 'none';
    cur.style.setProperty('--tj', cross ? '520ms' : '380ms');
    if (anim) { mark.travel(sec, cross ? 380 : 280); if (cross) panel.squeeze(curRow.offsetTop, y); }
    cur.style.setProperty('--cy', y + 'px');
    if (!anim) { mark.set(sec); void cur.offsetWidth; cur.style.transition = ''; }
    curRow = r;
    onPick && onPick(r, anim);
  }
  rows.forEach(r => {
    r.addEventListener('click', () => { select(r, true); say(r); });
    r.addEventListener('pointerenter', () => r.classList.add('tip'));
    r.addEventListener('pointerleave', () => r.classList.remove('tip'));
  });
  function setCollapsed(c) {
    nav.classList.toggle('col', c);
    tg.setAttribute('aria-expanded', c ? 'false' : 'true');
    tg.setAttribute('aria-label', c ? 'Expand sidebar' : 'Collapse sidebar');
  }
  tg.addEventListener('click', () => setCollapsed(!nav.classList.contains('col')));
  return { nav, rows, select, setCollapsed, set onPick(f) { onPick = f; }, keys, init() { select(rows[0], false); mark.draw(); panel.draw(); } };
}

register({
  id: 'navigation', name: 'Navigation', week: 9, fam: 'choose',
  lede: 'A sidebar cut like a ticket that has not been torn yet: every category is a stub, with a bite on each side and a dashed tear line between. The panel is flat, so one thing on it can be thick: the icon of the current page, which rises off its sticker. Pressing a category title jumps to its first page. The current page is an Aurora sticker stuck on a little too wide, and each category has its own shape: ribbon for Make, ticket for Library, cloud for Account. Crossing a tear line, the sticker pushes the bites open and lands in its new shape. The count is a small sticker that sits straight until you hover, then tips and lifts a corner, and stays crooked once its page is open. Collapsed, it shrinks onto its icon and a plain label names each page.',

  // card: the expanded sidebar, static; on hover the current page hops around and it collapses once
  card(host) {
    const N = build(null);
    N.nav.classList.add('static');
    host.append(N.nav);
    N.nav.querySelectorAll('button').forEach(b => { b.tabIndex = -1; });
    requestAnimationFrame(() => N.init());
    const R = N.rows;
    const steps = [() => N.select(R[1], true), () => N.select(R[3], true), () => N.select(R[6], true), () => N.setCollapsed(true), () => N.select(R[4], true),
      () => { R[4].classList.add('tip'); }, () => { R[4].classList.remove('tip'); N.setCollapsed(false); }, () => N.select(R[0], true)];
    let d = 0, t = 0, k = 0;
    return {
      start() { clearTimeout(d); clearInterval(t); k = 0; d = setTimeout(() => { steps[k++ % steps.length](); t = setInterval(() => steps[k++ % steps.length](), 1050); }, 250); },
      stop() { clearTimeout(d); clearInterval(t); R.forEach(r => r.classList.remove('tip')); N.setCollapsed(false); N.select(R[0], false); },
    };
  },

  // modal: the sidebar on its own
  modal(host) {
    const live = el('p', 'sr'); live.setAttribute('aria-live', 'polite');
    const N = build(live);
    host.append(N.nav, live);
    requestAnimationFrame(() => N.init());
  },
});
})();
