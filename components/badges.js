/* Quirky · Badges & Tooltips (Week 2) · Feedback family
   Rule: simple = flat, with content = gradient.
   Anchors: plain line icons (Notifications, Sticker packs, Saved), no container.
   Dot badge: flat blue circle with a 2px lip, pops in, shrinks out when read; hovered, it hops once.
   Count badge: Candy grain asterisk with a 2px lip, ink mono number; a new count or a hover turns it 45°, the number stays upright.
   Plain tooltip: flat lime, ink text, 3px lip, slaps on like a sticker (tilt -4°, .9 -> straight on the jump curve).
   Rich tooltip: Acid grain card, ink text, 3px lip, 20px clear of the badge, a larger tail to keep pointing at the icon,
   one solid ink action ("Open pack"). Tooltips themselves never jump: the action has to stay easy to hit. */
(() => {
'use strict';
const { el, css, svgShape, gradRect, register } = window.Q;

css('qbg-css', `
.qbg { position: relative; display: flex; flex-direction: column; align-items: center; user-select: none; -webkit-user-select: none; }
.qbg-row { display: flex; align-items: center; gap: var(--qbg-gap, 72px); }
.qbg-a { position: relative; display: inline-flex; }
.qbg-ic { position: relative; display: grid; place-items: center; width: 64px; height: 64px; padding: 0; border: 0; border-radius: 14px; background: none;
  color: var(--dim); cursor: pointer; outline: none; transition: color 200ms ease, transform var(--t-jump) var(--body); }
.qbg-ic svg { width: 40px; height: 40px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.qbg-ic:hover, .qbg-a.show .qbg-ic, .qbg-ic:focus-visible { color: var(--text); }
.qbg-ic:active { transform: scale(1.07, .86) translateY(2px); transition-duration: var(--t-press); }
.qbg-ic:focus-visible { outline: 2px dashed var(--text); outline-offset: 2px; }

/* dot badge: flat blue, a cut ring of the page around it */
.qbg-dot { position: absolute; top: 10px; right: 10px; width: 16px; height: 16px; border-radius: 50%; background: var(--blue);
  box-shadow: 0 2px 0 #1B2F99, 0 0 0 3px var(--qbg-bg, var(--surface)), 0 2px 0 3px var(--qbg-bg, var(--surface)); pointer-events: none; transition: transform var(--t-morph-out) var(--settle), opacity var(--t-morph-out) var(--settle); }
.qbg-dot.off { transform: scale(0); opacity: 0; }
.qbg-dot.pop { animation: pop var(--t-pop) var(--pop-ease); }
.qbg-dot.hop { animation: qbg-hop var(--t-jump) var(--body); }
@keyframes qbg-hop { 0% { transform: none; } 40% { transform: translateY(-7px) scale(1.15, .9); } 100% { transform: none; } }

/* count badge: Candy scallop */
.qbg-cnt { position: absolute; top: -6px; right: -10px; width: 38px; height: 38px; display: grid; place-items: center; pointer-events: none;
  transition: transform var(--t-morph-out) var(--settle), opacity var(--t-morph-out) var(--settle); }
.qbg-cnt .lip { position: absolute; inset: 0; filter: drop-shadow(0 2px 0 #A03A6E); } /* 2px lip, stays below while the sticker turns */
.qbg-cnt .sc { position: absolute; inset: 0; transition: transform var(--t-turn) var(--spin); }
.qbg-cnt .sc svg { display: block; width: 100%; height: 100%; }
.qbg-cnt b { position: relative; font: 700 13px/16px var(--mono); color: var(--ink); }
.qbg-cnt b.bump { animation: qbg-bump var(--t-jump) var(--body); }
@keyframes qbg-bump { 0% { transform: translateY(6px); opacity: .2; } 100% { transform: none; opacity: 1; } }
.qbg-cnt.off { transform: scale(0); opacity: 0; }
.qbg-cnt.pop { animation: pop var(--t-pop) var(--pop-ease); }

/* tooltips slap on like a sticker, leave without a bounce */
.qbg-tip { position: absolute; left: 50%; bottom: calc(100% + 12px); z-index: 3; transform-origin: 50% 100%;
  translate: -50% 0; transform: rotate(-4deg) scale(.9) translateY(4px); opacity: 0; pointer-events: none;
  transition: transform 160ms var(--settle), opacity 140ms var(--settle); }
.qbg-a.show .qbg-tip { transform: none; opacity: 1; pointer-events: auto; transition: transform var(--t-jump) var(--body), opacity 120ms ease; }
.qbg-tip::before { content: ''; position: absolute; left: 0; right: 0; top: 100%; height: var(--gap, 14px); } /* hover bridge */
.qbg-tip.plain { padding: 6px 10px; border-radius: 8px; background: var(--lime); box-shadow: 0 3px 0 #8DA62B; color: var(--ink); font: 700 13px/18px var(--font); white-space: nowrap; }
.qbg-tip .tail { position: absolute; z-index: -1; left: 50%; top: 100%; width: 10px; height: 10px; margin: -3px 0 0 -5px; border-radius: 2px; background: #8DA62B; transform: rotate(45deg); }
.qbg-tip.rich { bottom: calc(100% + 29px); --gap: 30px; width: 232px; padding: 16px 16px 15px; border-radius: 16px; color: var(--ink); white-space: normal; }
.qbg-tip.rich::after { content: ''; position: absolute; z-index: -1; inset: 3px 0 -3px; border-radius: 16px; background: linear-gradient(90deg, #3E9E7A, #2476B8); }
.qbg-tip.rich .bg { position: absolute; inset: 0; overflow: hidden; border-radius: 16px; }
.qbg-tip.rich .bg svg { display: block; width: 100%; height: 100%; }
.qbg-tip.rich .tail { z-index: auto; width: 18px; height: 18px; margin: -8px 0 0 -9px; border-radius: 3px; background: linear-gradient(135deg, transparent 50%, #2F8A9A 50%); box-shadow: none; }
.qbg-tip.rich .tail::before { content: ''; position: absolute; inset: -2px 2px 2px -2px; border-radius: 3px; background: linear-gradient(135deg, transparent 48%, #70CCDC 48%); }
.qbg-tip.rich h4 { position: relative; margin: 0; font: 800 16px/22px var(--font); }
.qbg-tip.rich p { position: relative; margin: 2px 0 12px; font: 500 13px/18px var(--font); color: rgba(17,17,17,.72); }
.qbg-act { position: relative; display: block; width: fit-content; margin-left: auto; height: 28px; padding: 0 12px; border: 0; border-radius: 14px; background: var(--ink);
  font: 700 12px/16px var(--font); color: #FFF; cursor: pointer; outline: none; transition: transform var(--t-jump) var(--body); }
.qbg-act:hover { animation: wiggle var(--t-wiggle) ease; transform: scale(1.04); }
.qbg-act:active { transform: scale(1.07, .86) translateY(2px); transition-duration: var(--t-press); animation: none; }
.qbg-act:focus-visible { outline: 2px dashed var(--ink); outline-offset: 3px; }
.qbg-act[hidden] { display: none; }
.qbg.static, .qbg.static * { pointer-events: none !important; }

.qbg-frame { width: 600px; padding: 180px 40px 32px; border-radius: 24px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
.qbg-send { display: inline-flex; align-items: center; gap: 8px; height: 44px; margin-top: 48px; padding: 0 18px; border: 0; border-radius: 8px; background: var(--track);
  font: 700 15px/20px var(--font); color: var(--text); cursor: pointer; outline: none; transition: background-color 200ms ease, transform var(--t-jump) var(--body); }
.qbg-send svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.qbg-send:hover { background: var(--track-hover); animation: wiggle var(--t-wiggle) ease; }
.qbg-send:active { transform: scale(1.07, .86) translateY(2px); transition-duration: var(--t-press); animation: none; }
.qbg-send:focus-visible { outline: 2px dashed var(--text); outline-offset: 4px; }
.qbg-hint { margin: 16px 0 0; font: 500 14px/20px var(--font); color: var(--faint); }
`);

const ICON = {
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  pack: '<path d="M5 4h14v9l-6 7H5z"/><path d="M19 13h-6v7"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  send: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="M11 13l9-9"/>',
};
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
let uid = 0;

function build(root, live) {
  const say = live ? (t => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); }) : () => {};
  const row = el('div', 'qbg-row');
  const anchor = (key, label, tipHTML, cls) => {
    const a = el('span', 'qbg-a'), tid = 'qbgt' + (++uid);
    a.innerHTML = `<button class="qbg-ic" type="button" aria-label="${label}" aria-describedby="${tid}">${ic(key)}</button><span class="qbg-tip ${cls}" id="${tid}" role="tooltip">${tipHTML}<i class="tail"></i></span>`;
    row.append(a); return a;
  };
  const bell = anchor('bell', 'Notifications', 'Notifications', 'plain');
  const pack = anchor('pack', 'Sticker packs', `<span class="bg">${gradRect(232, 116, 'acid')}</span><h4></h4><p></p><button class="qbg-act" type="button">Open pack</button>`, 'rich');
  const star = anchor('star', 'Saved', 'Saved', 'plain');
  root.append(row);

  const dot = el('span', 'qbg-dot'); bell.querySelector('.qbg-ic').append(dot);
  const cnt = el('span', 'qbg-cnt', `<span class="lip"><span class="sc">${svgShape('asterisk', 38, 38, { grad: 'candy' })}</span></span><b></b>`);
  pack.querySelector('.qbg-ic').append(cnt);
  const num = cnt.querySelector('b'), sc = cnt.querySelector('.sc'),
    h4 = pack.querySelector('h4'), p = pack.querySelector('.rich p'), act = pack.querySelector('.qbg-act');
  [dot, cnt].forEach(b => b.addEventListener('animationend', () => b.classList.remove('pop', 'hop')));
  const hop = () => { dot.classList.remove('hop'); void dot.offsetWidth; dot.classList.add('hop'); };
  const pop = b => { b.classList.remove('off', 'pop'); void b.offsetWidth; b.classList.add('pop'); };

  // hover: the dot hops, the asterisk turns
  const turn = () => { S.turn += 45; sc.style.transform = `rotate(${S.turn}deg)`; };
  const nudge = a => { if (a === bell && S.dot) hop(); if (a === pack && S.n) turn(); };
  const S = { n: 3, dot: true, turn: 0 };
  function renderCount(bump) {
    num.textContent = S.n > 9 ? '9+' : S.n;
    h4.textContent = S.n ? `${S.n} new sticker${S.n > 1 ? 's' : ''}` : 'All opened';
    p.textContent = S.n ? 'Spring pack just dropped' : 'New packs land here';
    act.hidden = !S.n;
    pack.querySelector('.qbg-ic').setAttribute('aria-label', S.n ? `Sticker packs, ${S.n} new` : 'Sticker packs');
    if (bump) { num.classList.remove('bump'); void num.offsetWidth; num.classList.add('bump'); turn(); }
  }
  function setCount(n) {
    const was = S.n; S.n = Math.max(0, n);
    if (!was && S.n) { renderCount(false); pop(cnt); }
    else if (S.n && S.n !== was) renderCount(true);
    else if (!S.n) { cnt.classList.add('off'); renderCount(false); }
  }
  function setDot(on) {
    S.dot = on;
    if (on) pop(dot); else dot.classList.add('off');
    bell.querySelector('.qbg-ic').setAttribute('aria-label', on ? 'Notifications, unread' : 'Notifications');
  }
  renderCount(false);
  bell.querySelector('.qbg-ic').setAttribute('aria-label', 'Notifications, unread');

  // tooltips: show on hover or focus, a short delay in, out at once; Esc hides
  const show = (a, on) => a.classList.toggle('show', on);
  [bell, pack, star].forEach(a => {
    let t = 0;
    const open = () => { clearTimeout(t); t = setTimeout(() => show(a, true), 220); };
    const shut = () => { clearTimeout(t); show(a, false); };
    a.addEventListener('pointerenter', () => { nudge(a); open(); });
    a.addEventListener('pointerleave', shut);
    a.addEventListener('focusin', () => { clearTimeout(t); show(a, true); });
    a.addEventListener('focusout', e => { if (!a.contains(e.relatedTarget)) shut(); });
    a.addEventListener('keydown', e => { if (e.key === 'Escape' && a.classList.contains('show')) { e.stopPropagation(); shut(); } });
  });
  bell.querySelector('.qbg-ic').addEventListener('click', () => { if (S.dot) { setDot(false); say('Notifications read'); } });
  act.addEventListener('click', () => { setCount(0); say('Pack opened'); pack.querySelector('.qbg-ic').focus(); });
  pack.querySelector('.qbg-ic').addEventListener('click', () => show(pack, !pack.classList.contains('show')));

  // entrance: the badges arrive one after the other, like stickers slapped on
  function intro(delay = 450) {
    dot.classList.add('off'); cnt.classList.add('off');
    setTimeout(() => pop(dot), delay);
    setTimeout(() => pop(cnt), delay + 140);
  }
  return { bell, pack, star, S, show, setCount, setDot, say, intro, hop, nudge,
    reset() { S.n = 3; S.turn = 0; sc.style.transform = ''; cnt.classList.remove('off'); dot.classList.remove('off'); S.dot = true; bell.querySelector('.qbg-ic').setAttribute('aria-label', 'Notifications, unread'); renderCount(false); [bell, pack, star].forEach(a => show(a, false)); } };
}

register({
  id: 'badges', name: 'Badges & Tooltips', week: 2, fam: 'feedback',
  lede: 'Badges stay on the icon, tooltips only come with the pointer. The dot badge says something is new, the Candy asterisk says how many. Hovered, the dot hops once and the asterisk turns 45° while its number stays upright. The plain tooltip is a flat lime label that names the icon. The rich tooltip is an Acid card that says more and carries one action, Open pack. Both slap on like a sticker, tilted, then straight, and leave without a bounce. One thin lip under every piece makes them read as the same vinyl.',

  // card: static with the rich tooltip open; on hover it cycles through the states
  card(host) {
    const root = el('div', 'qbg static');
    root.style.paddingTop = '146px'; root.style.setProperty('--qbg-gap', '40px');
    host.append(root);
    const B = build(root, null);
    root.querySelectorAll('button').forEach(b => { b.tabIndex = -1; });
    B.show(B.pack, true);
    const steps = [
      () => { B.show(B.pack, false); B.show(B.bell, true); B.nudge(B.bell); },
      () => { B.show(B.bell, false); B.setCount(B.S.n + 1); },
      () => { B.setDot(false); B.show(B.star, true); },
      () => { B.show(B.star, false); B.setDot(true); B.show(B.pack, true); B.nudge(B.pack); },
    ];
    let d = 0, t = 0, k = 0;
    return {
      start() { clearTimeout(d); clearInterval(t); k = 0; B.intro(80); d = setTimeout(() => { steps[k++ % 4](); t = setInterval(() => steps[k++ % 4](), 1300); }, 900); },
      stop() { clearTimeout(d); clearInterval(t); B.reset(); B.show(B.pack, true); },
    };
  },

  // modal: working anchors, plus a button that sends a sticker
  modal(host) {
    const fr = el('section', 'qbg qbg-frame');
    fr.setAttribute('aria-label', 'Badges and tooltips');
    host.append(fr);
    const live = el('p', 'sr'); live.setAttribute('aria-live', 'polite');
    const B = build(fr, live);
    const send = el('button', 'qbg-send', `${ic('send')}<span>Send a sticker</span>`);
    send.type = 'button';
    B.setCount(0); B.setDot(false); // start empty: the first send brings the badges in
    send.addEventListener('click', () => {
      const dotIn = !B.S.dot;
      if (dotIn) B.setDot(true); else B.hop();
      setTimeout(() => { B.setCount(B.S.n + 1); B.say(`${B.S.n} new sticker${B.S.n > 1 ? 's' : ''}`); }, dotIn ? 140 : 0);
    });
    fr.append(send, el('p', 'qbg-hint', 'Send a sticker to bring the badges in; hover the icons for tooltips'), live);
  },
});
})();
