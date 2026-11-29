/**
 * Pinned horizontal gallery: while the visitor scrolls down through the section, the row of
 * screens slides from its first to its last item; then the page continues.
 *
 * - The section's height is set to one screen plus the row's overflow, so the vertical scroll
 *   distance equals the horizontal travel (1 px down = 1 px sideways).
 * - Work happens only while the section is near the screen, once per frame, and writes one CSS
 *   variable (a transform: no layout).
 * - Right-to-left pages slide the other way.
 * - Reduced motion: stays a normal swipeable row.
 * The math is in domain/timeline.ts (pinnedProgress, tested).
 */
import { pinnedProgress } from '../../domain/timeline';

export function initPinnedGallery(section: HTMLElement): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const track = section.querySelector<HTMLElement>('[data-shots-track]');
  if (!track) return;
  const rtl = document.documentElement.dir === 'rtl';

  let travel = 0;
  let frame = 0;

  const measure = () => {
    section.classList.add('is-pinned');
    travel = Math.max(0, track.scrollWidth - window.innerWidth);
    section.style.setProperty('--pin-h', `${window.innerHeight + travel}px`);
    update();
  };

  const update = () => {
    frame = 0;
    const p = pinnedProgress(section.getBoundingClientRect().top, travel);
    const shift = (rtl ? 1 : -1) * p * travel;
    track.style.setProperty('--shift', `${shift.toFixed(1)}px`);
    // While the gallery fills the screen, the top bar slides away to give the phones full height.
    const box = section.getBoundingClientRect();
    document.documentElement.classList.toggle('gallery-pinned', box.top <= 1 && box.bottom >= window.innerHeight - 1);
  };
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };

  // The screens are lazy (they are far down the page), but once the gallery is near, load them all:
  // they slide in by transform, which lazy loading can notice too late (a blank phone for a moment).
  const loadAll = () => track.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { loadAll(); obs.disconnect(); } }, { rootMargin: '100% 0px' }).observe(section);

  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    } else {
      window.removeEventListener('scroll', onScroll);
      update();
    }
  });
  io.observe(section);

  let resizeTimer = 0;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(measure, 150); }, { passive: true });
  // Images are lazy: measure again once each one has its size.
  track.querySelectorAll('img').forEach((img) => { if (!img.complete) img.addEventListener('load', measure, { once: true }); });
  measure();
}
