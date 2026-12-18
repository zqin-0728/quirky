/* Quirky · List (Week 5) · Choose family · sticker tasks on a dashed line
   Four status boxes stay on top, each with its own shape: All flower, Upcoming cloud, In progress asterisk, Done scallop.
   Selecting one only turns its flat color into its gradient: lime Acid, blue Aurora, magenta Candy, orange Sunset.
   Below, the tasks scroll. Left of the dashed line the name, right of it what it is about, with icon + text attachments.
   The shape on the line is the status and follows the subtasks: none ticked Upcoming, some In progress, all Done.
   The last tick is the loud moment: the shape peels off, flies into Done, leaves a dashed outline, and a seal stamps in.
   Name or attachment: one page deeper, inside the same panel. Down arrow: subtasks.
   Content always ends 40px above the panel's edge and fades there when there is more. */
(() => {
'use strict';
const { el, css, svgShape, SHAPES, GRAD, nextId, register } = window.Q;

css('qls', `
.qls { --bg: #17171B; --box: #25252C; --hair: #34343D; position: relative; flex: none; overflow: hidden; border-radius: 24px; background: var(--bg); box-shadow: inset 0 0 0 1px var(--line); user-select: none; -webkit-user-select: none; }
.qls-main { position: absolute; inset: 0; }
.qls button { margin: 0; padding: 0; border: 0; background: none; color: inherit; text-align: left; cursor: pointer; outline: none; }
.qls button:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }
.qls-view { position: absolute; left: 0; right: 0; top: var(--vt); bottom: var(--mb); overflow: hidden auto; scrollbar-width: none; --ft: 0px; --fb: 0px; -webkit-mask: linear-gradient(transparent, #000 var(--ft), #000 calc(100% - var(--fb)), transparent); mask: linear-gradient(transparent, #000 var(--ft), #000 calc(100% - var(--fb)), transparent); }
.qls-view::-webkit-scrollbar { display: none; }
.qls-body { position: relative; overflow: hidden; }
.qls-line { position: absolute; left: calc(var(--lx) - 1.25px); top: 0; width: 2.5px; background: repeating-linear-gradient(#C9C9D0 0 4px, transparent 4px 10px); }

/* status boxes */
.qls .qls-box { position: absolute; top: 24px; height: 72px; border-radius: 8px; background: var(--box); color: var(--dim); transition: background-color 200ms ease, color 200ms ease, transform var(--t-jump) var(--body); }
.qls .qls-box:hover { background: #2E2E36; color: var(--text); }
.qls .qls-box.on { background: #34343D; color: var(--text); }
.qls .qls-box:active { transform: scale(1.04, .9); transition-duration: 200ms, 200ms, var(--t-press); }
.qls-cap { position: absolute; left: 0; right: 0; bottom: 7px; text-align: center; font: 600 14px/20px var(--font); white-space: nowrap; }
.qls-cap b { display: inline-block; margin-left: 6px; font: 600 13px/20px var(--mono); color: var(--muted); }
.qls-box.on .qls-cap { font-weight: 800; }
.qls-cap b.bump { animation: qls-bump var(--t-jump) var(--body); }
@keyframes qls-bump { 0% { transform: translateY(-9px) scale(1.5); color: var(--text); } 100% { transform: none; } }
.qls-sh { position: absolute; left: 50%; top: 25px; width: 0; height: 0; }
.qls-sh svg { position: absolute; display: block; translate: -50% -50%; }
.qls-sh svg + svg { opacity: 0; transition: opacity 200ms ease; }
.qls-box.on .qls-sh svg + svg { opacity: 1; }
.qls-ck { fill: none; stroke: #111; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 44; }
@keyframes qls-stamp { 0% { transform: translateY(-16px) scale(1.7) rotate(-18deg); } 45% { transform: scale(1.18, .74); } 72% { transform: scale(.95, 1.07); } 100% { transform: none; } }
@keyframes qls-draw { from { stroke-dashoffset: 44; } to { stroke-dashoffset: 0; } }

/* rows */
.qls-list, .qls-subs { list-style: none; margin: 0; padding: 0; }
.qls-row { position: absolute; left: 0; top: 0; width: 100%; height: 0; transition: opacity 220ms ease, visibility 0s; }
.qls-row.gone { opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 130ms ease, visibility 0s 130ms; }
.qls-hr { position: absolute; left: 24px; right: 24px; top: 26px; height: 1.5px; margin-top: -.75px; background: var(--hair); transition: background-color 200ms ease; }
.qls-row.hov .qls-hr { background: #5A5A66; }
.qls .qls-name { position: absolute; left: 24px; top: 0; width: 160px; height: 52px; border-radius: 6px; }
.qls-name b { position: relative; display: inline-block; font: 700 17px/22px var(--font); color: var(--text); white-space: nowrap; transform-origin: 0 50%; transition: transform var(--t-jump) var(--body), color 240ms ease; }
.qls-name b::after { content: ''; position: absolute; left: -2px; right: -2px; top: 11px; height: 2px; background: currentColor; transform: scaleX(0); transform-origin: 0 50%; transition: transform 260ms var(--settle); }
.qls-name span { display: block; margin-top: 9px; font: 500 13px/18px var(--mono); color: var(--muted); }
.qls-name:hover b { transform: translateX(4px); }
.qls-name:active b { transform: scale(1.03, .86); transition-duration: var(--t-press), 240ms; }
.qls-row.done .qls-name b { color: var(--muted); }
.qls-row.done .qls-name b::after { transform: none; }
.qls-nd { position: absolute; left: var(--lx); top: 26px; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; background: var(--bg); pointer-events: none; }
.qls-nd > * { position: absolute; left: 50%; top: 50%; translate: -50% -50%; display: block; }
.qls-nd .hole { opacity: 0; } .qls-nd.empty .hole { opacity: 1; } .qls-nd.empty > .on { visibility: hidden; }
.qls-nd > .on.stamp { animation: qls-stamp 420ms var(--pop-ease); }
.qls-nd > .on.stamp .qls-ck { animation: qls-draw 220ms ease 260ms backwards; }
.qls-fly { position: absolute; z-index: 5; width: 0; height: 0; pointer-events: none; transform-style: preserve-3d; }
.qls-fly svg { position: absolute; display: block; translate: -50% -50%; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.qls-fly svg + svg { transform: rotateY(180deg); }

.qls-info { position: absolute; left: calc(var(--lx) + 30px); right: 24px; top: 33px; }
.qls-info p { margin: 0; height: 20px; font: 400 14px/20px var(--font); color: rgba(244,244,246,.72); white-space: nowrap; }
.qls-at { display: flex; gap: 6px; margin-top: 5px; }
.qls .qls-chip { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 9px 0 7px; border-radius: 6px; background: var(--box); font: 600 13px/26px var(--font); color: var(--text); white-space: nowrap; transition: background-color 200ms ease, transform var(--t-jump) var(--body); }
.qls .qls-chip:hover { background: #3A3A44; }
.qls .qls-chip:hover svg { animation: wiggle var(--t-wiggle) ease; }
.qls .qls-chip:active { transform: scale(1.06, .84); transition-duration: 200ms, var(--t-press); }
.qls-i { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.qls .qls-more { position: absolute; right: 18px; top: -5px; display: flex; align-items: center; gap: 4px; height: 28px; padding: 0 4px 0 8px; border-radius: 6px; font: 500 13px/28px var(--mono); color: var(--dim); transition: color 200ms ease, background-color 200ms ease; }
.qls .qls-more:hover { color: var(--text); background: var(--box); }
.qls-more .qls-i { width: 20px; height: 20px; transition: transform var(--t-jump) var(--body); }
.qls-more:active .qls-i { transform: scale(1.2, .7); transition-duration: var(--t-press); }
.qls-row.open .qls-more .qls-i { transform: rotate(180deg); }
.qls-subs { display: grid; grid-template-columns: 1fr 1fr; padding-top: 9px; visibility: hidden; transition: visibility 0s 160ms; }
.qls-row.open .qls-subs { visibility: visible; transition-delay: 0s; }
.qls-subs li { opacity: 0; transform: translateX(-22px) scale(.8); transform-origin: 0 50%; transition: opacity 100ms ease, transform 140ms var(--settle); }
.qls-row.open .qls-subs li { opacity: 1; transform: none; transition: opacity 140ms ease, transform 460ms var(--body); transition-delay: calc(60ms + var(--i) * 50ms); }
.qls .qls-sub { display: flex; align-items: center; gap: 9px; height: 26px; border-radius: 6px; font: 500 14px/26px var(--font); }
.qls-sub i { position: relative; width: 18px; height: 18px; border-radius: 4px; box-shadow: inset 0 0 0 2px #6A6A74; transition: background-color 160ms ease, box-shadow 160ms ease, transform var(--t-jump) var(--body); }
.qls-sub i svg { position: absolute; inset: 0; width: 18px; height: 18px; }
.qls-sub i path { fill: none; stroke: #111; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 18; stroke-dashoffset: 18; transition: stroke-dashoffset var(--t-check) ease; }
.qls-sub:hover i { transform: scale(1.12); }
.qls-sub:active i { transform: scale(1.2, .7); transition-duration: 160ms, 160ms, var(--t-press); }
.qls-sub[aria-checked="true"] { color: var(--muted); }
.qls-sub[aria-checked="true"] i { background: var(--sc); box-shadow: inset 0 0 0 2px var(--sc); }
.qls-sub[aria-checked="true"] path { stroke-dashoffset: 0; }
.qls-none { position: absolute; left: calc(var(--lx) + 30px); top: 26px; margin: 0; font: 600 15px/22px var(--font); color: var(--muted); opacity: 0; transition: opacity 200ms ease; }
.qls-none.on { opacity: 1; transition-delay: 200ms; }

/* the task's page: one column */
.qls-page { position: absolute; inset: 0; background: var(--bg); visibility: hidden; }
.qls-page.on { visibility: visible; }
.qls .qls-back { position: absolute; left: 14px; top: 14px; z-index: 1; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 8px; color: var(--dim); transition: background-color 200ms ease, color 200ms ease, transform var(--t-jump) var(--body); }
.qls-back .qls-i { width: 22px; height: 22px; }
.qls .qls-back:hover { background: var(--box); color: var(--text); }
.qls .qls-back:active { transform: scale(1.07, .86); transition-duration: var(--t-press); }
.qls-page .qls-view { top: 62px; }
.qls-doc { display: flex; flex-direction: column; box-sizing: border-box; min-height: 100%; padding: 0 24px; }
.qls-doc > * { flex: none; }
.qls-doc h3 { margin: 0; font: 800 28px/32px var(--font); color: var(--text); }
.qls-meta { margin: 6px 0 0; font: 500 13px/18px var(--mono); color: var(--muted); }
.qls-txt { margin: 8px 0 0; font: 400 15px/22px var(--font); color: rgba(244,244,246,.72); }
.qls-doc .qls-pv { flex: 1 0 130px; display: flex; align-items: center; justify-content: center; gap: 36px; margin-top: 18px; border-radius: 8px; background: var(--box); overflow: hidden; }
.qls-doc .qls-pv.wrap { display: grid; grid-template-columns: repeat(6, auto); place-content: center; gap: 24px 34px; }
.qls-pv svg { display: block; }
.qls-fact { display: flex; align-items: center; gap: 12px; height: 52px; box-sizing: border-box; border-bottom: 1.5px solid var(--hair); font: 600 15px/22px var(--font); color: var(--text); }
.qls-fact:last-child { height: 46px; border-bottom: 0; }
.qls-fact .qls-i { width: 20px; height: 20px; }
.qls-fact span { margin-left: auto; font: 500 13px/18px var(--mono); color: var(--muted); }
.qls-fact.hit .qls-i { animation: pop var(--t-pop) var(--pop-ease) 420ms; }
.qls-todo { display: grid; grid-template-columns: repeat(4, 1fr); margin: 0; padding: 12px 0 0; list-style: none; }
.qls .qls-todo .qls-sub { height: 34px; font-size: 15px; }

/* gallery card: boxes, line and names */
.qls.small .qls-cap { font-size: 12px; } .qls.small .qls-cap b { display: none; }
.qls.small .qls-hr, .qls.small .qls-info, .qls.small .qls-more { display: none; }
.qls.small .qls-name { left: calc(var(--lx) + 28px); top: 4px; width: 200px; }
.qls.small .qls-name span { margin-top: 2px; }
.qls.small .qls-back { left: 8px; top: 10px; } .qls.small .qls-page .qls-view { top: 54px; }
.qls.small .qls-doc { padding: 0 18px; } .qls.small .qls-doc h3 { font-size: 22px; line-height: 26px; }
.qls.small .qls-doc .qls-pv { flex-basis: 90px; gap: 10px; } .qls.small .qls-pv svg { scale: .8; }
.qls.small .qls-fact { height: 42px; } .qls.small .qls-fact:last-of-type { border-bottom: 0; } .qls.small .qls-todo { display: none; }
.qls.static, .qls.static * { pointer-events: none !important; }
`);

const ICON = {
  link: '<path d="M9.500 14.500l5-5M8 11.500l-2.500 2.500a3.500 3.500 0 0 0 5 5l2.500-2.500M11 7.500l2.500-2.500a3.500 3.500 0 0 1 5 5l-2.500 2.500"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', cal: '<path d="M4 6h16v14H4zM4 10.500h16M8 3v5M16 3v5"/>',
  down: '<path d="M6 9l6 6 6-6"/>', back: '<path d="M15 5l-7 7 7 7"/>',
};
const ic = k => `<svg class="qls-i" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
// each status: shape, size, flat color, gradient
const ST = {
  all: { name: 'All', shape: 'flower', n: [29, 29], c: '#DDFF5A', g: 'acid' },
  up: { name: 'Upcoming', shape: 'cloud', n: [34, 23], c: '#3355FF', g: 'aurora' },
  prog: { name: 'In progress', shape: 'asterisk', n: [27, 27], c: '#D946EF', g: 'candy' },
  done: { name: 'Done', shape: 'scallop', n: [29, 29], c: '#FF7A45', g: 'sunset' },
};
const KEYS = Object.keys(ST);
const TASKS = () => [
  { name: 'Pick shapes', when: 'Today', st: 'prog', text: 'Four odd shapes for the summer pack.', at: [['file', 'shapes.svg', '48 KB'], ['link', 'Shape refs', '12 links'], ['cal', 'Fri, 2 PM', 'Review']], subs: [['Flower', 1], ['Star', 1], ['Ticket', 0], ['Cloud', 0]], pv: 'shapes' },
  { name: 'Choose colors', when: 'Tomorrow', st: 'up', text: 'Two flats and one gradient.', at: [['link', 'Palette', '4 gradients'], ['cal', 'Sat, 10 AM', '1 hour']], subs: [['Candy', 0], ['Aurora', 0], ['Sunset', 0], ['Acid', 0]], pv: 'colors' },
  { name: 'Add grain', when: 'Sunday', st: 'up', text: 'Keep it light on small stickers.', at: [['file', 'grain.png', '1.2 MB'], ['cal', 'Sun, 11 AM', '30 min']], pv: 'grain' },
  { name: 'Print test', when: 'Yesterday', st: 'done', text: 'Twelve stickers on matte vinyl.', at: [['file', 'sheet.pdf', '3 MB'], ['link', 'Print shop', 'Open till 6']], pv: 'sheet' },
];
const PV = {
  shapes: () => [['flower', 58, 58], ['star', 62, 62], ['ticket', 70, 44], ['cloud', 72, 48]].map(([s, w, h]) => svgShape(s, w, h, { flat: '#F4F4F6' })).join(''),
  colors: () => ['candy', 'aurora', 'sunset', 'acid'].map(g => svgShape('squircle', 62, 62, { grad: g })).join(''),
  grain: () => svgShape('flower', 96, 96, { flat: '#D946EF' }) + svgShape('flower', 96, 96, { grad: 'candy' }),
  sheet: () => ['flower', 'cloud', 'asterisk', 'scallop', 'sparkle', 'ticket', 'star', 'squircle', 'flower', 'bowtie', 'cloud', 'asterisk'].map((s, i) => svgShape(s, 34, ['cloud', 'ticket', 'bowtie'].includes(s) ? 24 : 34, { grad: ['sunset', 'aurora', 'candy', 'acid'][i % 4] })).join(''),
};
const check = (w, h, k) => `<path class="qls-ck" d="M${w / 2 - 11 * k},${h / 2 + k}l${7 * k},${7.500 * k} ${14 * k},-${16 * k}" style="stroke-width:${5 * k}"/>`;
const withCheck = (svg, w, h, k) => svg.replace('</svg>', check(w, h, k) + '</svg>');
const subItems = t => t.subs.map(([s, on], k) => `<li style="--i:${k}"><button class="qls-sub" type="button" role="checkbox" aria-checked="${!!on}" data-s="${k}"><i><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4.500 9.300l3.200 3.200 5.800-6.600"/></svg></i>${s}</button></li>`).join('');
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const n2 = v => +v.toFixed(2);

function build(small, live) {
  const W = small ? 341 : 620, LX = small ? 38 : 214, VT = small ? 100 : 104, TOP = small ? 8 : 16, PITCH = small ? 66 : 100, TAIL = small ? 50 : 86, MB = small ? 32 : 40, SUB = 62, NY = 26;
  const H = small ? VT + TOP + PITCH * 3 + TAIL + MB : 552, PX = small ? 16 : 24, BG = small ? 6 : 12, BW = (W - PX * 2 - BG * 3) / 4;
  const root = el('section', 'qls' + (small ? ' small' : '')); root.setAttribute('aria-label', 'Sticker tasks');
  root.style.cssText = `width:${W}px;height:${H}px;--lx:${LX}px;--vt:${VT}px;--mb:${MB}px`;
  const main = el('div', 'qls-main'), page = el('div', 'qls-page'), tasks = TASKS();
  const mark = (k, o) => { const [w, h] = ST[k].n, s = svgShape(ST[k].shape, w, h, o); return k === 'done' ? withCheck(s, w, h, .52) : s; };
  main.innerHTML = `${KEYS.map((k, i) => `<button class="qls-box" type="button" data-k="${k}" style="left:${n2(PX + i * (BW + BG))}px;width:${n2(BW)}px"><span class="qls-sh">${mark(k, { flat: ST[k].c })}${mark(k, { grad: ST[k].g })}</span><span class="qls-cap">${ST[k].name}<b></b></span></button>`).join('')}
    <div class="qls-view"><div class="qls-body"><div class="qls-line"></div><p class="qls-none">Nothing here.</p><ul class="qls-list"></ul></div></div>`;
  root.append(main, page);
  const $ = s => main.querySelector(s), ul = $('.qls-list'), view = $('.qls-view'), body = $('.qls-body'), line = $('.qls-line'), none = $('.qls-none');
  const boxes = Object.fromEntries([...main.querySelectorAll('.qls-box')].map(b => [b.dataset.k, b]));
  // both scroll areas fade at an edge only while there is more behind it
  const fade = v => { v.style.setProperty('--ft', Math.min(24, v.scrollTop) + 'px'); v.style.setProperty('--fb', Math.max(0, Math.min(24, v.scrollHeight - v.clientHeight - v.scrollTop)) + 'px'); };
  view.addEventListener('scroll', () => fade(view), { passive: true });

  const rows = tasks.map((t, i) => {
    const li = el('li', 'qls-row'), id = nextId('lsub');
    const [w, h] = ST[t.st].n;
    li.innerHTML = `<div class="qls-hr"></div><button class="qls-name" type="button"><b>${t.name}</b><span>${t.when}</span></button>
      <span class="qls-nd" aria-hidden="true"></span>
      ${t.subs ? `<button class="qls-more" type="button" aria-expanded="false" aria-controls="${id}" aria-label="Subtasks of ${t.name}"><span class="n"></span>${ic('down')}</button>` : ''}
      <div class="qls-info"><p>${t.text}</p><div class="qls-at">${t.at.map(([k, s], a) => `<button class="qls-chip" type="button" data-a="${a}">${ic(k)}${s}</button>`).join('')}</div>
      ${t.subs ? `<ul class="qls-subs" id="${id}">${subItems(t)}</ul>` : ''}</div>`;
    ul.append(li);
    return li;
  });
  const q = (i, s) => rows[i].querySelector(s);
  function paintNode(i, stamp) {
    const t = tasks[i], nd = q(i, '.qls-nd');
    nd.className = 'qls-nd';
    nd.innerHTML = `<span class="on${stamp ? ' stamp' : ''}">${mark(t.st, { flat: ST[t.st].c })}</span>`;
    rows[i].classList.toggle('done', t.st === 'done'); rows[i].style.setProperty('--sc', ST[t.st].c);
    q(i, '.qls-name').setAttribute('aria-label', `Open ${t.name}, ${ST[t.st].name}`);
  }
  function paintSubs(i) {
    const t = tasks[i]; if (!t.subs) return;
    q(i, '.qls-more .n').textContent = `${t.subs.filter(s => s[1]).length}/${t.subs.length}`;
    rows[i].querySelectorAll('.qls-sub').forEach((b, k) => b.setAttribute('aria-checked', !!t.subs[k][1]));
  }
  function bindSubs(box, i) {
    box.querySelectorAll('.qls-sub').forEach(b => b.addEventListener('click', () => { const s = tasks[i].subs[+b.dataset.s]; s[1] = s[1] ? 0 : 1; b.setAttribute('aria-checked', !!s[1]); paintSubs(i); follow(i); }));
  }
  function counts(bump) {
    KEYS.forEach(k => {
      const n = String(tasks.filter(t => k === 'all' || t.st === k).length), b = boxes[k].querySelector('b');
      if (b.textContent === n) return;
      b.textContent = n; boxes[k].setAttribute('aria-label', `${ST[k].name}, ${n}`);
      if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    });
  }

  // springs: one y per row, plus the length of the list
  const all = [], sp = (x, k, c) => { const s = { x, v: 0, to: x, k, c }; all.push(s); return s; };
  const ys = tasks.map(() => sp(TOP, 300, 21)), tot = sp(0, 300, 34);
  let raf = 0, last = 0, filter = 'all', open = -1;
  const shown = i => !rows[i].classList.contains('gone'), boxX = k => PX + KEYS.indexOf(k) * (BW + BG) + BW / 2;
  function draw() {
    rows.forEach((r, i) => { r.style.transform = `translateY(${n2(ys[i].x)}px)`; });
    const on = ys.filter((_, i) => shown(i)), a = on.length ? on[0].x : 0, b = on.length ? on[on.length - 1].x : 0;
    line.style.transform = `translateY(${n2(a + NY)}px)`; line.style.height = n2(Math.max(0, b - a)) + 'px';
    body.style.height = n2(Math.max(tot.x, tot.to)) + 'px'; fade(view);
  }
  function frame(now) {
    const dt = Math.min(.032, (now - (last || now)) / 1000); last = now; let busy = false;
    for (let k = 0; k < 2; k++) all.forEach(s => { s.v += (s.k * (s.to - s.x) - s.c * s.v) * dt / 2; s.x += s.v * dt / 2; });
    all.forEach(s => { if (Math.abs(s.to - s.x) < .02 && Math.abs(s.v) < .2) { s.x = s.to; s.v = 0; } else busy = true; });
    draw();
    if (busy) raf = requestAnimationFrame(frame); else { raf = 0; last = 0; }
  }
  const snap = () => { all.forEach(s => { s.x = s.to; s.v = 0; }); draw(); };
  const kick = () => { if (reduce()) { snap(); return; } if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  function layout() {
    let y = TOP, n = 0, end = TOP;
    tasks.forEach((t, i) => {
      // a task whose status just changed stays while it is open
      if (filter !== 'all' && t.st !== filter && open !== i) { rows[i].classList.add('gone'); return; }
      ys[i].to = y;
      if (!shown(i)) { ys[i].x = y - 34 - n * 16; ys[i].v = 0; rows[i].classList.remove('gone'); }
      end = y + TAIL + (open === i ? SUB : 0); y += PITCH + (open === i ? SUB : 0); n++;
    });
    tot.to = end;
    none.classList.toggle('on', !n);
  }
  function select(k, anim) {
    if (k === filter && anim) return;
    if (open >= 0) setOpen(open, false, true);
    KEYS.forEach(n => { boxes[n].classList.toggle('on', n === k); boxes[n].setAttribute('aria-pressed', n === k); });
    filter = k; view.scrollTop = 0; layout(); anim ? kick() : snap();
  }
  function setOpen(i, o, quiet) {
    if (o && open >= 0 && open !== i) setOpen(open, false, true);
    open = o ? i : -1;
    rows[i].classList.toggle('open', o); q(i, '.qls-more').setAttribute('aria-expanded', o);
    if (quiet) return;
    layout(); kick();
    if (!o) return;
    // bring the whole task into view, subtasks included
    const a = ys[i].to - 8, b = ys[i].to + TAIL + SUB + 24, v = view.clientHeight, at = view.scrollTop;
    body.style.height = Math.max(tot.x, tot.to) + 'px';
    const to = b > at + v ? Math.min(a, b - v) : a < at ? a : at;
    if (to !== at) view.scrollTo({ top: to, behavior: reduce() ? 'auto' : 'smooth' });
  }

  // the status follows the subtasks. On the last tick the shape peels off the line, flies into the Done box,
  // and the seal stamps where it was
  let tok = 0, timers = [];
  const jobs = tasks.map(() => 0);
  const later = (f, ms) => { const my = tok; timers.push(setTimeout(() => my === tok && f(), ms)); };
  function follow(i) {
    const t = tasks[i], n = t.subs.filter(s => s[1]).length, from = t.st, st = !n ? 'up' : n === t.subs.length ? 'done' : 'prog';
    if (st === from) return;
    const my = ++jobs[i];
    t.st = st; if (t.fly) t.fly.cancel();
    if (live) live.textContent = `${t.name}: ${ST[st].name}`;
    const meta = at === i && page.querySelector('.qls-meta'); if (meta) { meta.textContent = `${ST[st].name} · ${t.when}`; page.style.setProperty('--sc', ST[st].c); }
    if (st !== 'done' || at === i || reduce()) { paintNode(i, at !== i); counts(true); return; }
    const [w, h] = ST[from].n, nd = q(i, '.qls-nd'), y = VT + ys[i].x + NY - view.scrollTop;
    paintNode(i);
    nd.classList.add('empty');
    nd.insertAdjacentHTML('afterbegin', `<svg class="hole" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${SHAPES[ST[from].shape](w, h)}" fill="none" stroke="#8A8A90" stroke-width="1.5" stroke-dasharray="3 2.500"/></svg>`);
    const fly = el('span', 'qls-fly', mark(from, { flat: ST[from].c }) + svgShape(ST[from].shape, w, h, { flat: '#E4E4EA' }));
    fly.style.left = LX + 'px'; fly.style.top = y + 'px'; main.append(fly);
    const dx = boxX('done') - LX, dy = 49 - y, P = 'perspective(260px) ';
    t.fly = fly.animate([
      { transform: P + 'translate(0,0) rotate3d(1,-1,0,0deg)', easing: 'cubic-bezier(.3,.6,.4,1)' },
      { transform: P + 'translate(5px,-7px) rotate3d(1,-1,0,62deg) scale(1.15)', offset: .3, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { transform: P + `translate(${n2(dx * .5)}px,${n2(dy * .72 - 22)}px) rotate3d(1,-1,0,230deg) scale(1.5)`, offset: .68, easing: 'cubic-bezier(.3,.3,.6,1)' },
      { transform: P + `translate(${n2(dx)}px,${n2(dy)}px) rotate3d(1,-1,0,360deg) scale(.8)` },
    ], { duration: 900 });
    t.fly.finished.then(() => fly.remove(), () => fly.remove());
    later(() => counts(true), 860);
    later(() => my === jobs[i] && paintNode(i, true), 1020);
  }

  // the page: the row opens up to fill the panel, its content rises in
  let at = -1, pview = null, anims = [], ptok = 0;
  const stopAnims = () => { anims.forEach(a => a.cancel()); anims = []; };
  const clipOf = i => { const y = VT + ys[i].x - view.scrollTop, a = Math.max(VT, y); return `inset(${n2(a)}px 16px ${n2(Math.max(MB, H - y - PITCH + 8))}px 16px round 12px)`; };
  function fill(i, hit) {
    const t = tasks[i];
    page.innerHTML = `<button class="qls-back" type="button" aria-label="Back to the list">${ic('back')}</button><div class="qls-view"><div class="qls-doc">
      <h3>${t.name}</h3><p class="qls-meta">${ST[t.st].name} · ${t.when}</p><p class="qls-txt">${t.text}</p>
      <div class="qls-pv${t.pv === 'sheet' ? ' wrap' : ''}" aria-hidden="true">${PV[t.pv]()}</div>${t.at.map(([c, a, b], n) => `<div class="qls-fact${n === hit ? ' hit' : ''}">${ic(c)}${a}<span>${b}</span></div>`).join('')}${t.subs ? `<ul class="qls-todo" aria-label="Subtasks">${subItems(t)}</ul>` : ''}</div></div>`;
    page.style.setProperty('--sc', ST[t.st].c);
    pview = page.querySelector('.qls-view'); pview.addEventListener('scroll', () => fade(pview), { passive: true }); fade(pview);
    bindSubs(page, i);
    page.querySelector('.qls-back').addEventListener('click', back);
  }
  function go(i, hit) {
    if (at >= 0) return;
    ptok++; stopAnims(); at = i; fill(i, hit); page.classList.add('on'); main.inert = true;
    if (live) { live.textContent = tasks[i].name; page.querySelector('.qls-back').focus({ preventScroll: true }); }
    if (reduce()) return;
    const pv = page.querySelector('.qls-pv'), rise = [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }];
    anims = [
      page.animate([{ clipPath: clipOf(i), backgroundColor: '#25252C' }, { clipPath: 'inset(0px 0px 0px 0px round 24px)', backgroundColor: '#17171B' }], { duration: 400, easing: 'cubic-bezier(.2,.7,.3,1)' }),
      ...[page.querySelector('.qls-back'), ...page.querySelector('.qls-doc').children].map((n, k) => n.animate(rise, { duration: 420, delay: 120 + k * 45, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' })),
      ...[...pv.children].map((n, k) => n.animate([{ transform: 'scale(.2) rotate(-40deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: 340 + k * 40, easing: 'cubic-bezier(.3,1.8,.5,1)', fill: 'backwards' })),
    ];
  }
  function leave() { page.classList.remove('on'); page.innerHTML = ''; main.inert = false; }
  function back() {
    if (at < 0) return;
    const i = at, my = ++ptok; at = -1;
    const done = () => {
      if (my !== ptok) return;
      stopAnims(); leave(); layout(); kick();
      if (live) { live.textContent = 'Back to the list'; (shown(i) ? q(i, '.qls-name') : boxes[filter]).focus({ preventScroll: true }); }
    };
    if (reduce()) { done(); return; }
    stopAnims();
    const opt = { duration: 320, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' };
    anims = [page.animate([{ clipPath: 'inset(0px 0px 0px 0px round 24px)' }, { clipPath: clipOf(i) }], opt),
      ...[...page.children].map(n => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }))];
    setTimeout(done, 320);
  }

  KEYS.forEach(k => boxes[k].addEventListener('click', () => { select(k, true); if (live) live.textContent = boxes[k].getAttribute('aria-label'); }));
  rows.forEach((r, i) => {
    r.addEventListener('pointerover', () => r.classList.add('hov')); r.addEventListener('pointerleave', () => r.classList.remove('hov'));
    q(i, '.qls-name').addEventListener('click', () => go(i));
    r.querySelectorAll('.qls-chip').forEach(c => c.addEventListener('click', () => go(i, +c.dataset.a)));
    if (!tasks[i].subs) return;
    q(i, '.qls-more').addEventListener('click', () => setOpen(i, open !== i));
    bindSubs(r, i);
  });
  function reset() {
    tok++; ptok++; timers.forEach(clearTimeout); timers = []; stopAnims(); at = -1; leave();
    main.querySelectorAll('.qls-fly').forEach(n => n.remove());
    TASKS().forEach((t, i) => { tasks[i].st = t.st; tasks[i].fly = null; jobs[i]++; if (t.subs) tasks[i].subs = t.subs; paintNode(i); paintSubs(i); });
    cancelAnimationFrame(raf); raf = 0; last = 0; counts(); select('all', false);
  }
  // the card has no checkboxes to press, so it ticks what is left
  const finish = i => { tasks[i].subs.forEach(s => { s[1] = 1; }); paintSubs(i); follow(i); };
  reset();
  return { root, select: k => select(k, true), finish, go, back, reset };
}

register({
  id: 'list', name: 'List', week: 5, fam: 'choose',
  lede: 'Sticker tasks on a dashed line. Four status boxes stay on top, each with its own shape: a flower for All, a cloud for Upcoming, an asterisk for In progress, a scallop seal for Done. The selected shape turns from flat color into its gradient. Names sit left of the line, details and attachments right of it, and the shape on the line is the status. It follows the subtasks: one tick puts a task in progress, the last tick finishes it. The shape peels off, flies into the Done box and leaves a dashed outline until the seal stamps in. Open a name or an attachment and the row fills the panel.',

  // card: statuses change, one task is completed, one opens
  card(host) {
    const L = build(true, null);
    L.root.classList.add('static');
    L.root.querySelectorAll('button').forEach(b => { b.tabIndex = -1; });
    host.append(L.root);
    const steps = [() => L.select('up'), () => L.select('prog'), () => L.select('all'), () => L.finish(0), () => {}, () => L.go(1), () => {}, () => L.back(), () => L.reset()];
    let d = 0, t = 0, k = 0;
    return {
      start() { clearTimeout(d); clearInterval(t); k = 0; d = setTimeout(() => { steps[k++](); t = setInterval(() => steps[k++ % steps.length](), 1050); }, 250); },
      stop() { clearTimeout(d); clearInterval(t); L.reset(); },
    };
  },

  modal(host) {
    const live = el('p', 'sr'); live.setAttribute('aria-live', 'polite');
    host.append(build(false, live).root, live);
  },
});
})();
