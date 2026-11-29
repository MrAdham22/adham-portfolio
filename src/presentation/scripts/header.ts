/** Header behaviour: glass background after scrolling, theme toggle, mobile menu, active section. */
export function initHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;

  // Glass background once the page has scrolled (one passive listener, no layout reads in a loop).
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Theme toggle: saved in localStorage, applied to <html data-theme>.
  document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* private mode: theme still applies for this visit */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#fbf5f2' : '#15132b');
    window.dispatchEvent(new CustomEvent('themechange', { detail: next }));
  });

  // Mobile menu: full screen, closes on link tap and on Escape, returns focus to the button.
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  if (btn && menu) {
    const set = (open: boolean) => {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', (open ? btn.dataset.labelClose : btn.dataset.labelOpen) ?? '');
      menu.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
      document.body.classList.toggle('menu-open', open);
      header.classList.toggle('is-scrolled', open || window.scrollY > 8);
    };
    btn.addEventListener('click', () => set(menu.hidden));
    menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) set(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); }
    });
    matchMedia('(min-width: 721px)').addEventListener('change', (e) => { if (e.matches) set(false); });
  }

  // Highlight the nav link of the section on screen.
  const links = new Map<string, HTMLAnchorElement>();
  document.querySelectorAll<HTMLAnchorElement>('.nav-links a').forEach((a) => links.set(a.hash.slice(1), a));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => a.classList.remove('is-active'));
        links.get(e.target.id)?.classList.add('is-active');
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}
