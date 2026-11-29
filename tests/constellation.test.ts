import { describe, expect, it } from 'vitest';
import { CONFIG, createParticles, linkStrength, particleCount, shiftParticles, stepParticles, wrap } from '../src/presentation/scripts/constellationModel';

const seq = (vals: number[]) => { let i = 0; return () => vals[i++ % vals.length]; };

describe('constellation model', () => {
  it('scales the particle count with the screen and caps it', () => {
    expect(particleCount(1440, 900)).toBe(81);
    expect(particleCount(375, 812)).toBe(CONFIG.minParticles);
    expect(particleCount(3840, 2160)).toBe(CONFIG.maxParticles);
  });

  it('links close particles more strongly and never beyond the limit', () => {
    expect(linkStrength(0, 100)).toBe(1);
    expect(linkStrength(50, 100)).toBe(0.5);
    expect(linkStrength(100, 100)).toBe(0);
    expect(linkStrength(150, 100)).toBe(0);
  });

  it('wraps positions around the screen edges', () => {
    expect(wrap(-10, 100)).toBe(90);
    expect(wrap(110, 100)).toBe(10);
    expect(wrap(50, 100)).toBe(50);
  });

  it('pushes particles away from the cursor', () => {
    const p = { x: 110, y: 100, vx: 0, vy: 0, c: 0 };
    stepParticles([p], 1000, 1000, { x: 100, y: 100 }, 1, () => 0.5);
    expect(p.vx).toBeGreaterThan(0);
    expect(p.x).toBeGreaterThan(110);
  });

  it('leaves far particles alone apart from drift, and caps speed', () => {
    const far = { x: 900, y: 900, vx: 0, vy: 0, c: 0 };
    stepParticles([far], 1000, 1000, { x: 0, y: 0 }, 1, () => 0.5);
    expect(far.vx).toBe(0);
    const fast = { x: 500, y: 500, vx: 50, vy: 0, c: 0 };
    stepParticles([fast], 1000, 1000, null, 1, () => 0.5);
    expect(Math.hypot(fast.vx, fast.vy)).toBeLessThanOrEqual(CONFIG.maxSpeed + 1e-9);
  });

  it('creates particles inside the screen and shifts them with scroll', () => {
    const ps = createParticles(10, 200, 100, 3, seq([0.1, 0.9, 0.4, 0.6, 0.99]));
    for (const p of ps) {
      expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x).toBeLessThan(200);
      expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThan(100);
      expect(p.c).toBeLessThan(3);
    }
    const one = [{ x: 0, y: 95, vx: 0, vy: 0, c: 0 }];
    shiftParticles(one, 10, 100);
    expect(one[0].y).toBe(5);
  });
});
