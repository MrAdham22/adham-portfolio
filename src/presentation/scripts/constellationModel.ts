/**
 * Constellation background: pure particle math (no DOM, no canvas), so it can be unit tested.
 * The renderer in constellation.ts calls these once per frame.
 */

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Index into the palette. */
  c: number;
}

export const CONFIG = {
  /** One particle per this many square pixels of screen. */
  areaPerParticle: 16_000,
  minParticles: 40,
  maxParticles: 120,
  /** Particles closer than this are joined by a line. */
  linkDistance: 110,
  /** The cursor joins particles closer than this, and pushes them away. */
  cursorDistance: 170,
  repelRadius: 120,
  repelForce: 0.06,
  friction: 0.985,
  wander: 0.02,
  maxSpeed: 1.6,
} as const;

/** How many particles a screen of this size gets (more on bigger screens, capped). */
export function particleCount(width: number, height: number): number {
  const n = Math.round((width * height) / CONFIG.areaPerParticle);
  return Math.max(CONFIG.minParticles, Math.min(CONFIG.maxParticles, n));
}

export function createParticles(n: number, width: number, height: number, paletteSize: number, rand = Math.random): Particle[] {
  return Array.from({ length: n }, () => ({
    x: rand() * width,
    y: rand() * height,
    vx: (rand() - 0.5) * 0.3,
    vy: (rand() - 0.5) * 0.3,
    c: Math.floor(rand() * paletteSize),
  }));
}

/** Line strength between two points: 1 when touching, 0 at [max] and beyond. */
export function linkStrength(distance: number, max: number): number {
  return distance >= max ? 0 : 1 - distance / max;
}

/**
 * Moves every particle one frame: gentle wandering, a push away from the cursor, friction,
 * a speed cap, and wrap-around at the screen edges. [dt] is in 60 fps frames (2 at 30 fps).
 */
export function stepParticles(
  ps: Particle[],
  width: number,
  height: number,
  cursor: { x: number; y: number } | null,
  dt = 1,
  rand = Math.random,
): void {
  const { repelRadius, repelForce, friction, wander, maxSpeed } = CONFIG;
  for (const p of ps) {
    if (cursor) {
      const dx = p.x - cursor.x;
      const dy = p.y - cursor.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < repelRadius) {
        const f = repelForce * (1 - d / repelRadius) * dt;
        p.vx += (dx / d) * f * 2;
        p.vy += (dy / d) * f * 2;
      }
    }
    p.vx += (rand() - 0.5) * wander * dt;
    p.vy += (rand() - 0.5) * wander * dt;
    const k = Math.pow(friction, dt);
    p.vx *= k;
    p.vy *= k;
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > maxSpeed) {
      p.vx = (p.vx / speed) * maxSpeed;
      p.vy = (p.vy / speed) * maxSpeed;
    }
    p.x = wrap(p.x + p.vx * dt, width);
    p.y = wrap(p.y + p.vy * dt, height);
  }
}

/** Shifts every particle vertically (used to make the field drift slightly with scrolling). */
export function shiftParticles(ps: Particle[], dy: number, height: number): void {
  for (const p of ps) p.y = wrap(p.y + dy, height);
}

export function wrap(v: number, size: number): number {
  if (size <= 0) return 0;
  return ((v % size) + size) % size;
}
