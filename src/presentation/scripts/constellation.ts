/**
 * Full-page constellation background: faint dots that drift, link up when close, and react to the
 * cursor (lines to it, and a gentle push away). Sits behind the content on a fixed canvas.
 *
 * Performance and comfort rules:
 *  - Mouse/trackpad devices only; off under "reduced motion" (phones keep the calm background).
 *  - Starts on the first mouse move or ~3.5 s after load, never during the first paint.
 *  - 60 fps while the mouse moves, 30 fps when it rests; stops in a background tab.
 *  - Pixel ratio capped at 1.5; particle count scales with the screen (40-120).
 *  - Lines are drawn in a few batches by strength, not one draw call per line.
 * The math lives in constellationModel.ts (unit tested).
 */
import { CONFIG, createParticles, linkStrength, particleCount, shiftParticles, stepParticles, type Particle } from './constellationModel';

const DARK = { dots: ['#e8bcb9', '#f39f5a', '#ae445a'], line: '232, 188, 185', cursor: '243, 159, 90', dotAlpha: 0.75, lineAlpha: 0.22, cursorAlpha: 0.55 };
const LIGHT = { dots: ['#ae445a', '#c9652f', '#862549'], line: '134, 37, 73', cursor: '185, 84, 45', dotAlpha: 0.55, lineAlpha: 0.16, cursorAlpha: 0.45 };
const BUCKETS = 4;
const ACTIVE_MS = 1000 / 60 - 1;
const RESTING_MS = 1000 / 30 - 1;
const REST_AFTER_MS = 2500;
const SCROLL_DRIFT = 0.15;

export function initConstellation(): void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    window.removeEventListener('pointermove', start);
    run();
  };
  window.addEventListener('pointermove', start, { passive: true });
  const afterLoad = () => setTimeout(start, 3500);
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, { once: true });
}

function run(): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'constellation';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W = 0, H = 0;
  let ps: Particle[] = [];
  let theme = document.documentElement.dataset.theme === 'light' ? LIGHT : DARK;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = particleCount(W, H);
    if (ps.length === 0) ps = createParticles(n, W, H, theme.dots.length);
    else if (ps.length < n) ps.push(...createParticles(n - ps.length, W, H, theme.dots.length));
    else ps.length = n;
  };
  resize();
  let resizeTimer = 0;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(resize, 150); }, { passive: true });

  // Cursor (in viewport pixels) and when it last moved.
  let cursor: { x: number; y: number } | null = null;
  let lastMove = performance.now();
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    cursor = { x: e.clientX, y: e.clientY };
    lastMove = performance.now();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cursor = null; });

  // The field drifts a little with scrolling, so it feels attached to the page.
  let lastScroll = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    shiftParticles(ps, -(y - lastScroll) * SCROLL_DRIFT, H);
    lastScroll = y;
  }, { passive: true });

  window.addEventListener('themechange', () => {
    theme = document.documentElement.dataset.theme === 'light' ? LIGHT : DARK;
  });

  const buckets: Path2D[] = [];
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const max = CONFIG.linkDistance;
    const max2 = max * max;
    for (let b = 0; b < BUCKETS; b++) buckets[b] = new Path2D();

    for (let i = 0; i < ps.length; i++) {
      const a = ps[i];
      for (let j = i + 1; j < ps.length; j++) {
        const b = ps[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= max2) continue;
        const s = linkStrength(Math.sqrt(d2), max);
        const k = Math.min(BUCKETS - 1, Math.floor(s * BUCKETS));
        buckets[k].moveTo(a.x, a.y);
        buckets[k].lineTo(b.x, b.y);
      }
    }
    ctx.lineWidth = 1;
    for (let k = 0; k < BUCKETS; k++) {
      ctx.strokeStyle = `rgba(${theme.line}, ${(((k + 1) / BUCKETS) * theme.lineAlpha).toFixed(3)})`;
      ctx.stroke(buckets[k]);
    }

    if (cursor) {
      const cd = CONFIG.cursorDistance;
      for (let k = 0; k < BUCKETS; k++) buckets[k] = new Path2D();
      for (const p of ps) {
        const d = Math.hypot(p.x - cursor.x, p.y - cursor.y);
        if (d >= cd) continue;
        const k = Math.min(BUCKETS - 1, Math.floor(linkStrength(d, cd) * BUCKETS));
        buckets[k].moveTo(p.x, p.y);
        buckets[k].lineTo(cursor.x, cursor.y);
      }
      for (let k = 0; k < BUCKETS; k++) {
        ctx.strokeStyle = `rgba(${theme.cursor}, ${(((k + 1) / BUCKETS) * theme.cursorAlpha).toFixed(3)})`;
        ctx.stroke(buckets[k]);
      }
    }

    ctx.globalAlpha = theme.dotAlpha;
    for (let c = 0; c < theme.dots.length; c++) {
      ctx.fillStyle = theme.dots[c];
      ctx.beginPath();
      for (const p of ps) {
        if (p.c !== c) continue;
        ctx.moveTo(p.x + 1.7, p.y);
        ctx.arc(p.x, p.y, 1.7, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const resting = now - lastMove > REST_AFTER_MS;
    const budget = resting ? RESTING_MS : ACTIVE_MS;
    if (now - last < budget) return;
    const dt = last ? Math.min(3, (now - last) / (1000 / 60)) : 1;
    last = now;
    stepParticles(ps, W, H, cursor, dt);
    draw();
  };
  const play = () => { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  const pause = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));

  requestAnimationFrame(() => canvas.classList.add('is-on')); // one frame later, so the fade-in runs
  play();
}
