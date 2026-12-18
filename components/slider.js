/* Quirky · Slider (Week 4) · Input family
   A · Stepped: block track, square step marks. Plain lime fill and a white block knob,
       until the last step ("Wild"): the fill turns Acid with grain and the knob morphs into a Sparkle sticker,
       which shoots past the end of the track and springs back in.
   (A continuous split version was dropped on 2026-12-11; it lives in versions/slider-with-continuous.js) */
(() => {
'use strict';
const { el, css, gradRect, SHAPES, nextId, register } = window.Q;

css('qsl-css', `
.qsl { --kn: 24px; --kin: 4px; --th: 32px; width: var(--w); user-select: none; -webkit-user-select: none; }
.qsl-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 20px; }
.qsl-name { font: 700 16px/24px var(--font); color: var(--text); }
.qsl-val { display: inline-block; font: 700 16px/24px var(--font); color: var(--dim); transition: color 200ms ease; }
.qsl-val.bump { animation: qsl-bump var(--t-jump) var(--body); }
.qsl.wild .qsl-val { color: var(--lime); font-weight: 800; }
@keyframes qsl-bump { 0% { transform: translateY(7px); opacity: .2; } 100% { transform: none; opacity: 1; } }
.qsl-ends { display: flex; justify-content: space-between; margin-bottom: 36px; font: 500 12px/18px var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--faint); }

/* A · stepped track */
.qsl-track { position: relative; height: var(--th); cursor: pointer; outline: none; touch-action: none; }
.qsl-track:focus-visible { outline: 2px dashed var(--text); outline-offset: 6px; border-radius: 10px; }
.qsl-bed { position: absolute; inset: 0; overflow: hidden; border-radius: 8px; background: var(--track); transition: background-color 200ms ease; }
.qsl-track:hover .qsl-bed { background: var(--track-hover); }
.qsl-fill { position: absolute; left: 0; top: 0; bottom: 0; width: var(--fw); border-radius: 8px; background: var(--lime); overflow: hidden; transition: width var(--t-jump) var(--body); }
@property --s1 { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --s2 { syntax: '<length>'; inherits: true; initial-value: 0px; }
.qsl-acid, .qsl-tease { position: absolute; left: 0; top: 0; bottom: 0; width: var(--w); }
.qsl-acid svg, .qsl-tease svg { display: block; width: 100%; height: 100%; }
/* High and Max: Acid seeps in from the knob end; Wild: all of it */
.qsl-acid { -webkit-mask-image: linear-gradient(90deg, transparent var(--s1), #000 var(--s2)); mask-image: linear-gradient(90deg, transparent var(--s1), #000 var(--s2)); transition: --s1 var(--t-jump) var(--body), --s2 var(--t-jump) var(--body); }
/* Max: a full flash that retreats (the tease) */
.qsl-tease { opacity: 0; }
.qsl-mk { position: absolute; top: calc(50% - 2px); width: 4px; height: 4px; margin-left: -2px; border-radius: 1px; background: var(--tick); transition: background-color 200ms ease; }
.qsl-mk.on { background: rgba(17, 17, 17, .45); }
.qsl-knob { position: absolute; top: var(--kin); left: var(--kx); width: var(--kn); height: var(--kn); transition: left var(--t-jump) var(--body); }
.qsl-kin { position: absolute; inset: 0; rotate: var(--tilt, 0deg); transition: transform var(--t-jump) var(--body), rotate 160ms ease; }
.qsl-kb { position: absolute; inset: 0; border-radius: 4px; background: var(--text); box-shadow: inset 0 0 0 2px var(--ink); transition: transform var(--t-morph-out) var(--settle), opacity var(--t-morph-out) var(--settle); }
.qsl-spk { position: absolute; left: -16px; top: -16px; width: 56px; height: 56px; opacity: 0; transform: scale(.3) rotate(-30deg); transition: transform var(--t-morph-out) var(--settle), opacity 160ms var(--settle); pointer-events: none; }
.qsl-spk .sh { position: absolute; inset: 0; transition: transform var(--t-turn) var(--spin); }
.qsl-spk svg { position: absolute; inset: 0; display: block; }
.qsl-rays { position: absolute; inset: -14px; opacity: 0; }
.qsl-rays i { position: absolute; left: calc(50% - 1px); top: 0; width: 2px; height: 8px; border-radius: 1px; background: var(--lime); transform-origin: 1px 42px; }
.qsl.wild .qsl-kb { transform: scale(.4); opacity: 0; }
.qsl.wild .qsl-spk { opacity: 1; transform: none; transition: transform var(--t-morph-in) var(--body) 60ms, opacity 140ms ease 60ms, translate var(--t-jump) var(--spin), filter var(--t-jump) var(--settle); }
.qsl.wild .qsl-rays { opacity: .9; animation: qsl-burst var(--t-pop) var(--pop-ease) 120ms backwards; }
@keyframes qsl-burst { 0% { opacity: 0; transform: scale(.5); } 60% { opacity: 1; transform: scale(1.15); } 100% { opacity: .9; transform: none; } }
.qsl-track:hover .qsl-kin { animation: wiggle var(--t-wiggle) ease; }
.qsl.wild .qsl-track:hover .qsl-kin { animation: none; }
.qsl.wild .qsl-track:hover .qsl-spk .sh { transform: rotate(45deg); }
.qsl.pressed .qsl-kin { transform: scale(1.2, .86); transition-duration: var(--t-press), 160ms; animation: none; }
/* thick knob: a white block standing on a grey lip; pressing sinks it, release springs it back up */
.qsl:not(.wild) .qsl-kb { transform: translateY(-3px); box-shadow: inset 0 0 0 2px var(--ink), 0 3px 0 #8A8A90;
  transition: transform var(--t-jump) var(--spin), box-shadow var(--t-jump) var(--settle), opacity var(--t-morph-out) var(--settle); }
.qsl.pressed:not(.wild) .qsl-kb { transform: none; box-shadow: inset 0 0 0 2px var(--ink), 0 0 0 #8A8A90; transition-duration: var(--t-press); }
/* Wild: the sparkle sticker keeps the same lip */
.qsl.wild .qsl-spk { translate: 0 -3px; filter: drop-shadow(0 3px 0 #8A8A90); }
.qsl.wild.pressed .qsl-spk { translate: 0 0; filter: drop-shadow(0 0 0 #8A8A90); transition: translate var(--t-press) ease, filter var(--t-press) ease; }
.qsl-spk { transition: transform var(--t-morph-out) var(--settle), opacity 160ms var(--settle), translate var(--t-jump) var(--spin), filter var(--t-jump) var(--settle); }
.qsl.static, .qsl.static * { pointer-events: none; }

/* modal frame */
.qsl-frame { width: 600px; padding: 32px 40px 40px; border-radius: 24px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
`);

/* ---------- A · Stepped ---------- */
const STEPS = ['Off', 'Low', 'Medium', 'High', 'Max', 'Wild'];
const START = 2, LAST = STEPS.length - 1;

// white paper sticker with a 2 px ink cut line (Week 8 Mixed paper stickers)
function sparkleSVG(s) {
  const d = SHAPES.sparkle(s - 4, s - 4);
  return `<svg width="${s}" height="${s}" viewBox="-2 -2 ${s} ${s}" aria-hidden="true"><path d="${d}" fill="#F4F4F6" stroke="#111111" stroke-width="2" stroke-linejoin="round"/></svg>`;
}

function stepped(width, value, live) {
  const root = el('div', 'qsl' + (live ? '' : ' static'));
  root.style.setProperty('--w', width + 'px');
  const nameId = nextId('qsln');
  const travel = width - 8 - 24, kx = i => 4 + travel * i / LAST, cx = i => kx(i) + 12;
  root.innerHTML = `<div class="qsl-head"><span class="qsl-name" id="${nameId}">Intensity</span><span class="qsl-val"></span></div>
    <div class="qsl-ends"><span>Calm</span><span>Loud</span></div>
    <div class="qsl-track" role="slider" aria-labelledby="${nameId}" aria-valuemin="0" aria-valuemax="${LAST}"${live ? ' tabindex="0"' : ''}>
      <div class="qsl-bed"><div class="qsl-fill"><div class="qsl-acid">${gradRect(width, 32, 'acid')}</div><div class="qsl-tease">${gradRect(width, 32, 'acid')}</div></div>
        ${STEPS.map((_, i) => `<i class="qsl-mk" style="left:${cx(i)}px"></i>`).join('')}</div>
      <div class="qsl-knob"><div class="qsl-kin"><div class="qsl-kb"></div>
        <div class="qsl-spk"><div class="sh">${sparkleSVG(56)}</div><div class="qsl-rays">${Array.from({ length: 8 }, (_, k) => `<i style="rotate:${k * 45 + 22.5}deg"></i>`).join('')}</div></div></div></div>
    </div>`;
  const track = root.querySelector('.qsl-track'), val = root.querySelector('.qsl-val'), marks = [...root.querySelectorAll('.qsl-mk')], tease = root.querySelector('.qsl-tease'), knob = root.querySelector('.qsl-knob');
  let shoot = null;
  // how much Acid seeps back from the knob end, as a share of the fill: High 15%, Max 40%, Wild all
  const SEEP = { 3: .15, 4: .4 };
  let cur = -1;
  function set(i, animate) {
    i = Math.max(0, Math.min(LAST, i));
    if (i === cur) return;
    cur = i;
    root.style.setProperty('--kx', kx(i) + 'px');
    const fw = kx(i) + 28;
    root.style.setProperty('--fw', fw + 'px');
    if (i === LAST) { root.style.setProperty('--s1', '-40px'); root.style.setProperty('--s2', '0px'); }
    else if (SEEP[i]) { root.style.setProperty('--s1', fw - fw * SEEP[i] + 'px'); root.style.setProperty('--s2', fw + 'px'); }
    else { root.style.setProperty('--s1', fw + 'px'); root.style.setProperty('--s2', fw + 1 + 'px'); }
    if (i === 4 && animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      tease.animate([{ opacity: 0 }, { opacity: .95, offset: .2 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
    marks.forEach((m, k) => m.classList.toggle('on', k <= i));
    val.textContent = STEPS[i];
    if (animate) { val.classList.remove('bump'); void val.offsetWidth; val.classList.add('bump'); }
    // the sticker moment replays its burst each time Wild is reached
    if (i === LAST && animate) root.classList.remove('wild'), void root.offsetWidth;
    root.classList.toggle('wild', i === LAST);
    if (shoot) { shoot.cancel(); shoot = null; }
    if (i === LAST && animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) shoot = knob.animate([
      { transform: 'none', easing: 'cubic-bezier(.2,.7,.3,1)' },
      { transform: 'translateX(64px) scale(1.24, .82)', offset: .24, easing: 'cubic-bezier(.5,0,.5,1)' },
      { transform: 'translateX(-34px) scale(.82, 1.18)', offset: .46, easing: 'cubic-bezier(.4,0,.5,1)' },
      { transform: 'translateX(18px) scale(1.1, .92)', offset: .65, easing: 'cubic-bezier(.4,0,.5,1)' },
      { transform: 'translateX(-8px) scale(.96, 1.04)', offset: .82, easing: 'cubic-bezier(.4,0,.5,1)' },
      { transform: 'none' }], { duration: 1400 });
    track.setAttribute('aria-valuenow', i); track.setAttribute('aria-valuetext', STEPS[i]);
  }
  set(value, false);

  if (live) {
    const near = x => { const r = track.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (x - r.left - 16) / (r.width - 32))) * LAST); };
    let down = false, lastX = 0, tiltT = 0;
    track.addEventListener('pointerdown', e => { down = true; lastX = e.clientX; track.setPointerCapture(e.pointerId); root.classList.add('pressed'); set(near(e.clientX), true); });
    track.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - lastX; lastX = e.clientX;
      root.style.setProperty('--tilt', Math.max(-10, Math.min(10, dx * 1.8)) + 'deg');
      clearTimeout(tiltT); tiltT = setTimeout(() => root.style.setProperty('--tilt', '0deg'), 110);
      set(near(e.clientX), true);
    });
    const end = () => { if (!down) return; down = false; root.classList.remove('pressed'); root.style.setProperty('--tilt', '0deg'); };
    track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
    track.addEventListener('keydown', e => {
      const m = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
      if (e.key in m) set(cur + m[e.key], true); else if (e.key === 'Home') set(0, true); else if (e.key === 'End') set(LAST, true); else return;
      e.preventDefault(); e.stopPropagation();
    });
  }
  return { root, set, get: () => cur };
}

register({
  id: 'slider', name: 'Slider', week: 4, fam: 'input',
  lede: 'A stepped slider that stays quiet, a lime fill and a white block knob on a block track, until the last step: there the fill turns Acid and the knob morphs into a Sparkle sticker that shoots past the end of the track and springs back in, the one loud moment.',

  // card: the stepped slider, static; on hover it climbs to Wild
  card(host) {
    const s = stepped(560, LAST, false);
    s.root.style.translate = '-10px -12px'; // optical centering: the track is the heavy part, and the sparkle hangs past the right end
    host.append(s.root);
    const seq = [1, 2, 3, 4, 5];
    let t = 0, k = 0;
    return {
      // Wild holds longer, so the sparkle finishes springing back before the next round
      start() { clearTimeout(t); k = 0; const go = () => { const v = seq[k++ % seq.length]; s.set(v, true); t = setTimeout(go, v === LAST ? 2300 : 700); }; t = setTimeout(go, 300); },
      stop() { clearTimeout(t); s.set(LAST, false); },
    };
  },

  modal(host) {
    const fr = el('section', 'qsl-frame');
    fr.setAttribute('aria-label', 'Slider');
    fr.append(stepped(520, START, true).root);
    host.append(fr);
  },
});
})();
