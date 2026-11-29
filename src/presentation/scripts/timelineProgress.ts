/**
 * Journey timeline: the line fills as the visitor scrolls, and each step lights up when the line
 * reaches its dot.
 *
 * - The progress math lives in domain/timeline.ts (tested); this file only reads layout and writes styles.
 * - Scroll work runs only while the timeline is on screen, at most once per frame, and writes a
 *   single CSS variable (the fill is a GPU transform, no layout).
 * - Reduced motion or no IntersectionObserver: nothing changes, everything stays visible.
 */
import { reachedCount, timelineProgress } from '../../domain/timeline';

/** Where on the screen the "pen" is: 60% down the viewport. */
const ANCHOR = 0.6;

export function initTimelineProgress(list: HTMLElement): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const fill = list.querySelector<HTMLElement>('[data-fill]');
  const entries = [...list.querySelectorAll<HTMLElement>('[data-entry]')];
  if (!fill || entries.length === 0) return;

  list.classList.add('is-live');
  let frame = 0;

  const update = () => {
    frame = 0;
    const anchorY = window.innerHeight * ANCHOR;
    const box = list.getBoundingClientRect();
    const p = timelineProgress(box.top, box.height, anchorY);
    fill.style.setProperty('--p', p.toFixed(4));
    const dots = entries.map((e) => {
      const d = e.firstElementChild!.getBoundingClientRect();
      return d.top + d.height / 2;
    });
    const n = reachedCount(dots, anchorY);
    entries.forEach((e, i) => e.classList.toggle('is-reached', i < n));
  };
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };

  // Listen to scroll only while the timeline is near the screen.
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      onScroll();
    } else {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      update(); // settle in the right state when leaving (fully filled when scrolled past)
    }
  }, { rootMargin: '20% 0px' });
  io.observe(list);
  update();
}
