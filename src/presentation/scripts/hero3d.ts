/**
 * Mounts the hero 3D scene: a phone showing NixUra screens inside a dawn-coloured particle orb.
 *
 * Performance rules (phones first):
 *  - The static phone image is the first paint. three.js loads only on the visitor's first
 *    interaction (pointer, touch, scroll, key) or after the page has been idle a few seconds,
 *    so it never competes with the first paint or the first tap.
 *  - Very weak devices, "save data" and no-WebGL keep the static phone.
 *  - The scene itself renders at most 60 fps and stops off screen or in a background tab.
 */
const IDLE_START_MS = 3500;

export function mountHero3d(stage: HTMLElement): void {
  if (weakDevice()) return;

  let started = false;
  const events = ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown'] as const;
  const start = () => {
    if (started) return;
    started = true;
    events.forEach((e) => window.removeEventListener(e, start));
    if (!supportsWebGL()) return; // checked late: creating a test context has a cost too
    import('./hero3dScene')
      .then(({ createHeroScene }) => createHeroScene(stage))
      .catch(() => { /* keep the static phone if the scene fails */ });
  };
  events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));

  const afterLoad = () => setTimeout(() => idle(start), IDLE_START_MS);
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, { once: true });
}

function weakDevice(): boolean {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 2) return true;
  return (nav.hardwareConcurrency ?? 4) < 3;
}

function idle(fn: () => void): void {
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) ric(fn, { timeout: 2000 });
  else fn();
}

function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
