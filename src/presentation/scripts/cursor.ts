/**
 * Cursor follower: a soft dawn glow behind the content and a small ring that trails the pointer
 * and grows over anything clickable. The system cursor stays (hiding it hurts usability).
 *
 * - Only on devices with a fine pointer that can hover (mouse, trackpad); never on touch.
 * - Off under "reduced motion".
 * - The animation loop runs only while the ring is catching up, then stops (no idle frames).
 * - Moves with transforms only (no layout).
 */
const EASE_RING = 0.22;
const EASE_GLOW = 0.08;
const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, summary, .gallery li';

export function initCursor(): void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  glow.setAttribute('aria-hidden', 'true');
  ring.setAttribute('aria-hidden', 'true');
  document.body.append(glow, ring);

  let tx = innerWidth / 2, ty = innerHeight / 2; // target (pointer)
  let rx = tx, ry = ty;                          // ring position
  let gx = tx, gy = ty;                          // glow position
  let raf = 0;

  const step = () => {
    rx += (tx - rx) * EASE_RING;
    ry += (ty - ry) * EASE_RING;
    gx += (tx - gx) * EASE_GLOW;
    gy += (ty - gy) * EASE_GLOW;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    const settled = Math.abs(tx - gx) < 0.3 && Math.abs(ty - gy) < 0.3 && Math.abs(tx - rx) < 0.3 && Math.abs(ty - ry) < 0.3;
    raf = settled ? 0 : requestAnimationFrame(step);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    tx = e.clientX;
    ty = e.clientY;
    document.documentElement.classList.add('cursor-on');
    const hot = (e.target as Element | null)?.closest?.(INTERACTIVE);
    ring.classList.toggle('is-hot', !!hot);
    kick();
  }, { passive: true });

  window.addEventListener('pointerdown', () => ring.classList.add('is-down'), { passive: true });
  window.addEventListener('pointerup', () => ring.classList.remove('is-down'), { passive: true });
  document.documentElement.addEventListener('pointerleave', () => document.documentElement.classList.remove('cursor-on'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } });
}
