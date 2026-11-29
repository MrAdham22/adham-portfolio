import { describe, expect, it } from 'vitest';
import { reachedCount, timelineProgress } from '../src/domain/timeline';

describe('timeline progress', () => {
  it('is empty before the list reaches the anchor, full after it passes', () => {
    expect(timelineProgress(800, 1000, 500)).toBe(0);
    expect(timelineProgress(-600, 1000, 500)).toBe(1);
  });
  it('fills in proportion while the anchor is inside the list', () => {
    expect(timelineProgress(0, 1000, 500)).toBe(0.5);
    expect(timelineProgress(250, 1000, 500)).toBe(0.25);
  });
  it('treats an empty list as filled', () => {
    expect(timelineProgress(0, 0, 500)).toBe(1);
  });
  it('counts the steps whose dot is at or above the anchor', () => {
    expect(reachedCount([100, 400, 500, 900], 500)).toBe(3);
    expect(reachedCount([600, 900], 500)).toBe(0);
  });
});

import { pinnedProgress } from '../src/domain/timeline';

describe('pinned gallery progress', () => {
  it('is 0 before the section reaches the top, 1 after the pinned stretch', () => {
    expect(pinnedProgress(200, 1000)).toBe(0);
    expect(pinnedProgress(-1500, 1000)).toBe(1);
  });
  it('moves in step with the scroll inside the stretch', () => {
    expect(pinnedProgress(-250, 1000)).toBe(0.25);
  });
  it('stays at 0 when nothing overflows', () => {
    expect(pinnedProgress(-100, 0)).toBe(0);
  });
});
