'use strict';

/* ===== YOUR CONTACT DETAILS (fill these in) ===== */
const CONTACT = { email: 'aswinvillody@gmail.com', phone: '+91 96055 68466', linkedin: '', github: '', cv: '' };

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const COLOURS = { struct: '#53617f', hvac: '#22e0ff', chw: '#6f8bff', fire: '#ff4d6d', drain: '#7dff9b', tray: '#ffa64d' };

/* ===================================================================
   1. Small 3D engine. A "run" is a straight pipe, duct or beam.
   =================================================================== */
const run = (layer, from, to, radius) => ({ layer, from, to, radius });
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

class Scene {
  constructor(canvas, parts, options = {}) {
    Object.assign(this, { canvas, parts, angle: -0.65, spin: 0, centre: [5, 2.5, 1.7], span: [13, 8], flow: true, markers: [] }, options);
    this.ctx = canvas.getContext('2d');
    this.onScreen = false;
    new IntersectionObserver(([e]) => { this.onScreen = e.isIntersecting; }).observe(canvas);
    // drag to rotate
    let lastX = null, moved = 0;
    canvas.addEventListener('pointerdown', (e) => { lastX = e.clientX; moved = 0; });
    canvas.addEventListener('pointermove', (e) => {
      if (lastX === null) return;
      this.angle += (e.clientX - lastX) * 0.01;
      moved += Math.abs(e.clientX - lastX);
      lastX = e.clientX;
    });
    canvas.addEventListener('pointerup', (e) => {
      lastX = null;
      if (moved < 6 && this.onTap) this.onTap(e.offsetX, e.offsetY);
    });
    ['pointercancel', 'pointerleave'].forEach((t) => canvas.addEventListener(t, () => { lastX = null; }));
  }

  project([x, y, z], angle = this.angle) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    const dx = x - this.centre[0], dy = y - this.centre[1], dz = z - this.centre[2];
    const rx = dx * Math.cos(angle) - dy * Math.sin(angle);
    const ry = dx * Math.sin(angle) + dy * Math.cos(angle);
    const scale = Math.min(w / this.span[0], h / this.span[1]);
    return {
      x: w * (this.offsetX?.() ?? 0.5) + rx * scale,
      y: h / 2 - (dz * 0.88 + ry * 0.48) * scale,
      depth: ry * 0.88 - dz * 0.48,
      scale
    };
  }

  draw(time) {
    const { canvas, ctx } = this;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';

    // collect short pieces and flowing dots, then paint far to near
    const items = [];
    this.parts.forEach((m) => {
      const grow = m.grow ?? 1;                 // 0..1, used by the scroll story
      if (grow < 0.01) return;
      const end = lerp(m.from, m.to, grow);
      const steps = 14;
      for (let i = 0; i < steps; i++) {
        const a = this.project(lerp(m.from, end, i / steps));
        const b = this.project(lerp(m.from, end, (i + 1) / steps));
        items.push({ a, b, m, depth: (a.depth + b.depth) / 2 });
      }
      if (this.flow && m.layer !== 'struct') {
        const length = Math.hypot(...m.to.map((v, i) => v - m.from[i]));
        const count = Math.max(1, Math.round(length / 1.4));
        for (let i = 0; i < count; i++) {
          const t = ((i + (calm ? 0 : time / 1400)) / count) % 1;
          if (t > grow) continue;
          const p = this.project(lerp(m.from, m.to, t));
          items.push({ dot: p, m, depth: p.depth - 0.4 });
        }
      }
    });

    items.sort((p, q) => q.depth - p.depth).forEach(({ a, b, m, dot }) => {
      if (dot) {
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = COLOURS[m.layer];
        ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(dot.x, dot.y, Math.max(1.6, m.radius * dot.scale * 0.4), 0, 7); ctx.fill();
        ctx.shadowBlur = 0;
        return;
      }
      ctx.strokeStyle = COLOURS[m.layer];
      ctx.lineWidth = m.radius * 2 * a.scale;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });

    // pulsing clash rings
    this.markers.forEach((c) => {
      const p = this.project(c.point);
      const pulse = calm ? 0 : Math.sin(time / 220) * 4;
      ctx.strokeStyle = '#ffc14d';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ffc14d';
      ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(p.x, p.y, 15 + pulse, 0, 7); ctx.stroke();
      ctx.shadowBlur = 0;
    });
  }
}

/* ===== Simple figure for the hero and the scroll story ===== */
function building() {
  const parts = [
    run('hvac', [0, 2.2, 2.8], [10, 2.2, 2.8], 0.3),
    run('hvac', [5.8, 2.2, 2.8], [5.8, 0.5, 2.8], 0.18),
    run('chw', [0, 3.4, 2.75], [10, 3.4, 2.75], 0.09),
    run('chw', [0, 3.8, 2.75], [10, 3.8, 2.75], 0.09),
    run('fire', [3, 0, 2.35], [3, 5, 2.35], 0.08),
    run('drain', [7.5, 0, 2.25], [7.5, 5, 2.25], 0.1)
  ];
  for (const x of [0, 5, 10]) {
    parts.push(run('struct', [x, 0, 3.3], [x, 5, 3.3], 0.13));
    for (const y of [0, 5]) parts.push(run('struct', [x, y, 0], [x, y, 3.3], 0.12));
  }
  return parts;
}

// a bigger span draws a smaller figure
const buildingView = { centre: [5, 2.5, 1.7], span: [17, 10] };
const hero = new Scene($('#heroCanvas'), building(), {
  ...buildingView, spin: 0.0022,
  offsetX: () => (innerWidth <= 860 ? 0.5 : lang === 'ar' ? 0.3 : 0.7)
});
// the hero figure is sized for the screen, also after rotating a phone
const sizeHero = () => { hero.span = innerWidth > 860 ? [31, 18] : [19, 12]; };
sizeHero();
addEventListener('resize', sizeHero);
const story = new Scene($('#storyCanvas'), building(), { ...buildingView, spin: 0.0016 });

/* ===================================================================
   2. Scroll story: reveal one system per step
   =================================================================== */
const ORDER = ['struct', 'hvac', 'chw', 'fire', 'drain'];
let shown = 1;
story.parts.forEach((p) => { p.grow = p.layer === 'struct' ? 1 : 0; });

function updateStory() {
  const middle = innerHeight * (innerWidth > 860 ? 0.5 : 0.72);
  let current = $$('.step')[0];
  $$('.step').forEach((s) => { if (s.getBoundingClientRect().top < middle) current = s; });
  $$('.step').forEach((s) => s.classList.toggle('on', s === current));
  shown = Number(current.dataset.show);
  $('#stageLabel').textContent = t(current.dataset.name);
  $('#stageLabel').style.color = current.style.getPropertyValue('--c');
}

/* ===================================================================
   3. Clash game: three missions. Choose a height for each service
   until nothing collides.
   =================================================================== */
const HEIGHTS = { High: 3.05, Mid: 2.35, Low: 2.0 };
const START_Z = 2.8;
const SERVICES = {
  fire:  { name: 'Fire main', x: 3,   radius: 0.08 },
  drain: { name: 'Drain pipe', x: 7.5, radius: 0.1 }
};
const MISSIONS = [
  { title: 'Save the sprinkler', brief: 'The fire main runs straight into the duct. Find it a new height.', move: ['fire'] },
  { title: 'Double trouble', brief: 'Now the drain wants the same space too. Clear both.', move: ['fire', 'drain'] },
  { title: 'The cable tray strikes back', brief: 'An orange cable tray just arrived, and it will not move. Think again.', move: ['fire', 'drain'], tray: true }
];

let mission = 0, moves = 0, total = 0, startedAt = 0, finished = false;
let heights = {};

function ceiling() {
  const parts = [
    run('hvac', [0, 2.2, 2.8], [10, 2.2, 2.8], 0.3),
    run('chw', [0, 3.4, 2.75], [10, 3.4, 2.75], 0.09),
    run('chw', [0, 3.8, 2.75], [10, 3.8, 2.75], 0.09)
  ];
  if (MISSIONS[mission].tray) parts.push(run('tray', [0, 1, 2.35], [10, 1, 2.35], 0.1));
  Object.entries(SERVICES).forEach(([key, s]) => {
    // services not in this mission are already parked out of the way
    const z = MISSIONS[mission].move.includes(key) ? heights[key] : HEIGHTS.Low;
    parts.push(run(key, [s.x, 0, z], [s.x, 5, z], s.radius));
  });
  for (const x of [0, 5, 10]) {
    parts.push(run('struct', [x, 0, 3.3], [x, 5, 3.3], 0.15));
    for (const y of [0, 5]) parts.push(run('struct', [x, y, 0], [x, y, 3.3], 0.12));
  }
  return parts;
}

function distanceToRun(p, { from, to }) {
  const d = to.map((v, i) => v - from[i]);
  const t = Math.max(0, Math.min(1, d.reduce((s, v, i) => s + v * (p[i] - from[i]), 0) / d.reduce((s, v) => s + v * v, 0)));
  return Math.hypot(...lerp(from, to, t).map((v, i) => v - p[i]));
}

/* A hard clash: two different systems closer than the sum of their radii. */
function findClashes(parts) {
  const found = [];
  parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => {
    if (a.layer === b.layer) return;
    let best = { distance: Infinity };
    for (let s = 0; s <= 400; s++) {
      const point = lerp(a.from, a.to, s / 400);
      const distance = distanceToRun(point, b);
      if (distance < best.distance) best = { distance, point };
    }
    if (best.distance < a.radius + b.radius) {
      found.push({ point: best.point, service: [a.layer, b.layer].find((l) => l in SERVICES) });
    }
  }));
  return found;
}

const game = new Scene($('#gameCanvas'), [], { span: [12.5, 7] });

function refreshGame() {
  game.parts = ceiling();
  game.markers = findClashes(game.parts);
  const n = game.markers.length;
  $('#clashCount').textContent = t('{n} clashes', { n });
  $('#clashCount').classList.toggle('clear', n === 0);
  $('#moves').textContent = t('Moves: {n}', { n: moves });
}

const seconds = () => (startedAt ? Math.round((performance.now() - startedAt) / 1000) : 0);
setInterval(() => { if (!finished) $('#timer').textContent = t('Time: {n}s', { n: seconds() }); }, 500);

function loadMission(index) {
  mission = index;
  moves = 0;
  startedAt = 0;
  finished = false;
  const m = MISSIONS[mission];
  heights = Object.fromEntries(m.move.map((key) => [key, START_Z]));
  $('#missionTitle').textContent = t('Mission {a} of {b}: {title}', { a: mission + 1, b: MISSIONS.length, title: t(m.title) });
  $('#missionBrief').textContent = t(m.brief);
  $('#complete').hidden = true;
  $('#timer').textContent = t('Time: {n}s', { n: 0 });

  // one row of height buttons per movable service
  $('#controls').replaceChildren(...m.move.map((key) => {
    const row = document.createElement('div');
    row.className = 'route';
    row.dataset.service = key;
    row.style.setProperty('--c', COLOURS[key]);
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', `${SERVICES[key].name} height`);
    const name = document.createElement('span');
    name.textContent = t(SERVICES[key].name);
    row.append(name);
    Object.keys(HEIGHTS).forEach((level) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = t(level);
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => move(key, level, row, button));
      row.append(button);
    });
    return row;
  }));
  refreshGame();
}

function move(key, level, row, button) {
  if (finished || heights[key] === HEIGHTS[level]) return;
  startedAt ||= performance.now();
  heights[key] = HEIGHTS[level];
  moves++;
  row.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  refreshGame();
  if (game.markers.length === 0) completeMission();
}

function completeMission() {
  finished = true;
  const best = MISSIONS[mission].move.length;
  const stars = moves === best ? 3 : moves <= best + 2 ? 2 : 1;
  const score = Math.max(100, 1000 - (moves - best) * 100 - seconds() * 5);
  total += score;
  const last = mission === MISSIONS.length - 1;
  $('#completeTitle').textContent = t(last ? 'All missions complete!' : 'Mission complete!');
  $('#stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('#score').textContent = last
    ? t('Total score {n}. You think like a BIM coordinator.', { n: total })
    : t('Score {n}, moves: {m}', { n: score, m: moves });
  $('#next').textContent = t(last ? 'Play again' : 'Next mission');
  $('#hire').hidden = !last;
  $('#complete').hidden = false;
  confetti();
}

function confetti() {
  if (calm) return;
  const box = $('.game');
  const colours = ['#22e0ff', '#a46bff', '#ff4d9d', '#ffc14d', '#7dff9b'];
  for (let i = 0; i < 80; i++) {
    const bit = document.createElement('i');
    bit.className = 'confetti';
    bit.style.background = colours[i % colours.length];
    box.append(bit);
    const x = (Math.random() - 0.5) * box.clientWidth;
    const y = (Math.random() - 0.7) * box.clientHeight;
    bit.animate([
      { transform: 'translate(0, 0) rotate(0)', opacity: 1 },
      { transform: `translate(${x}px, ${y}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${x * 1.1}px, ${y + 180}px) rotate(900deg)`, opacity: 0 }
    ], { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => bit.remove();
  }
}

// tapping a clash ring points you to the service that can move
game.onTap = (x, y) => {
  const hit = game.markers.find((c) => {
    const p = game.project(c.point);
    return Math.hypot(p.x - x, p.y - y) < 28;
  });
  const row = hit && $(`.route[data-service="${hit.service}"]`);
  row?.animate([{ background: 'rgba(255,193,77,.45)' }, { background: 'transparent' }], 900);
};
$('#next').addEventListener('click', () => {
  if (mission === MISSIONS.length - 1) total = 0;
  loadMission((mission + 1) % MISSIONS.length);
});
$('#reset').addEventListener('click', () => loadMission(mission));

/* ===================================================================
   4. One animation loop for all the canvases
   =================================================================== */
function frame(time) {
  [hero, story, game].forEach((scene) => {
    if (!scene.onScreen) return;
    if (!calm) scene.angle += scene.spin;
    if (scene === story) {
      scene.parts.forEach((p) => {
        const target = ORDER.indexOf(p.layer) < shown ? 1 : 0;
        p.grow = calm ? target : p.grow + (target - p.grow) * 0.07;
      });
    }
    scene.draw(time);
  });
  requestAnimationFrame(frame);
}

/* ===================================================================
   5. Page effects: progress bar, reveals, counters, typing, tilt, flip
   =================================================================== */
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('.progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
  updateStory();
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

function countUp(el) {
  const target = Number(el.dataset.count);
  const start = target > 100 ? target - 40 : 0;
  const began = performance.now();
  (function tick(now) {
    const t = Math.min(1, Math.max(0, (now - began) / 1100));
    el.textContent = Math.round(start + (target - start) * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(tick);
  })(began);
}

const revealer = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  if (!calm) e.target.querySelectorAll('[data-count]').forEach(countUp);
  revealer.unobserve(e.target);
}), { threshold: 0.12 });
$$('.reveal').forEach((el) => revealer.observe(el));

// highlight the current section in the navigation
const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
  const link = $(`nav a[href="#${e.target.id}"]`);
  link?.classList.toggle('active', e.isIntersecting);
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach((s) => spy.observe(s));

// typing headline
const PHRASES = ['design HVAC systems', 'coordinate MEP in BIM', 'plan fire protection', 'check welds and piping'];
if (!calm) {
  let phrase = 0, length = PHRASES[0].length, direction = -1;
  (function type() {
    length += direction;
    const word = t(PHRASES[phrase]);
    $('#typed').textContent = word.slice(0, length);
    let wait = direction > 0 ? 60 : 30;
    if (direction > 0 && length >= word.length) { direction = -1; wait = 1600; }
    else if (length === 0) { direction = 1; phrase = (phrase + 1) % PHRASES.length; }
    setTimeout(type, wait);
  })();
}

// duplicate the tool list so the marquee loops without a gap
$$('.marquee ul').forEach((list) => [...list.children].forEach((li) => {
  const copy = li.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  list.append(copy);
}));

// 3D tilt that follows the mouse
if (!calm) $$('.tilt').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});

$$('.flip').forEach((card) => card.addEventListener('click', () => {
  card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
}));

/* ===================================================================
   7. Contact buttons and start
   =================================================================== */
function renderContacts() {
  const ltr = (v) => `\u2066${v}\u2069`;   // keeps numbers in order inside Arabic
  $('#contactLinks').replaceChildren(...[
    [t('Email {v}', { v: ltr(CONTACT.email) }), CONTACT.email, (v) => `mailto:${v}?subject=${encodeURIComponent(t('Job opportunity'))}&body=${encodeURIComponent(t('Hi Aswin, I saw your portfolio. I am interested in hiring you.'))}`],
    [t('Call {v}', { v: ltr(CONTACT.phone) }), CONTACT.phone, (v) => `tel:${v.replace(/\s/g, '')}`],
    ['LinkedIn', CONTACT.linkedin, (v) => v],
    ['GitHub', CONTACT.github, (v) => v],
    [t('Download CV'), CONTACT.cv, (v) => v]
  ].filter(([, value]) => value).map(([label, value, href], i) => {
    const el = document.createElement('a');
    el.className = `btn${i === 0 ? ' primary' : ''}`;
    el.textContent = label;
    el.href = href(value);
    return el;
  }));
}
renderContacts();
$('#year').textContent = new Date().getFullYear();
loadMission(0);
onScroll();
requestAnimationFrame(frame);

/* ===== Safety engineer: strolls, and talks only when tapped ===== */
const JOKES = [
  'Safety first! Tap me.',
  'The duct and the beam wanted the same spot. Now they are not talking.',
  'I fixed one clash. Two more came to the funeral.',
  'My drain had no slope. Neither did my mood.',
  'A pipe walked into a column. That was a hard clash.',
  'Hire Aswin. The beams will thank you.'
];
let joke = 0;
let quiet;
function speak(milliseconds) {
  const mascot = $('.mascot');
  mascot.classList.add('talking');
  clearTimeout(quiet);
  quiet = setTimeout(() => mascot.classList.remove('talking'), milliseconds);
}
$('#bolt').addEventListener('click', () => {
  joke = (joke + 1) % JOKES.length;
  $('#joke').textContent = t(JOKES[joke]);
  speak(4500);
  if (!calm) $('#bolt').animate(
    [{ translate: '0 0' }, { translate: '0 -22px' }, { translate: '0 0' }],
    { duration: 450, easing: 'ease-out' });
});

// a relaxed stroll within half the screen, with a short stop at each end
const walker = $('.mascot');
let position = null, heading = 1, restUntil = 0, previous = 0, pointing = false;
walker.addEventListener('pointerenter', () => { pointing = true; });
walker.addEventListener('pointerleave', () => { pointing = false; });

function walkRange() {
  const wide = document.documentElement.clientWidth;
  if (innerWidth > 860) return [210, wide * 0.5];
  return lang === 'ar' ? [wide * 0.12, wide * 0.5] : [wide * 0.45, wide * 0.8];
}

function stroll(now) {
  const [from, to] = walkRange();
  const step = Math.min(now - previous, 50) / 1000;   // seconds since last frame
  previous = now;
  position ??= from;
  const stopped = calm || pointing || walker.classList.contains('talking') || now < restUntil;
  if (!stopped) {
    position += heading * 34 * step;                   // pixels per second
    if (position >= to || position <= from) {
      heading = position >= to ? -1 : 1;
      restUntil = now + 2200;
    }
  }
  position = Math.max(from, Math.min(to, position));
  walker.style.left = `${position}px`;
  walker.classList.toggle('standing', stopped);
  walker.classList.toggle('facing-left', heading < 0);
  requestAnimationFrame(stroll);
}
requestAnimationFrame(stroll);
/* ===== Language switch: English and Arabic ===== */
function setLanguage(code) {
  lang = code;
  try { localStorage.setItem('lang', code); } catch { /* storage blocked */ }
  translatePage();
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === code)));
  total = 0;
  loadMission(mission);
  updateStory();
  renderContacts();
  $('#joke').textContent = t(JOKES[joke]);
  $('#typed').textContent = t(PHRASES[0]);
}
$$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLanguage(b.dataset.lang)));
setLanguage(lang);
