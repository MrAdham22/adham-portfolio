/**
 * Cursor background: a soft dawn glow behind the content that drifts after the pointer.
 * The system cursor stays (hiding it hurts usability).
 *
 * - Only on devices with a fine pointer that can hover (mouse, trackpad); never on touch.
 * - Off under "reduced motion".
 * - The loop runs only while the glow is catching up, then stops (no idle frames).
 * - Moves with transforms only (no layout).
 */
const EASE = 0.08;

export function initCursor(): void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);

  let tx = innerWidth / 2, ty = innerHeight / 2; // pointer
  let gx = tx, gy = ty;                          // glow
  let raf = 0;

  const step = () => {
    gx += (tx - gx) * EASE;
    gy += (ty - gy) * EASE;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    raf = Math.abs(tx - gx) < 0.3 && Math.abs(ty - gy) < 0.3 ? 0 : requestAnimationFrame(step);
  };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    tx = e.clientX;
    ty = e.clientY;
    document.documentElement.classList.add('cursor-on');
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => document.documentElement.classList.remove('cursor-on'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } });
}
