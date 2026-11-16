import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

/* ── Motion & scrolling ─────────────────────────────────────────────────── */

export function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** Scroll an element to the top of the screen (below the sticky top bar). */
export function scrollToEl(el: Element | null, { smooth = true } = {}) {
  if (!el) return;
  if (smooth && !prefersReducedMotion()) {
    el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    return;
  }
  // behavior 'auto' would still glide, because <html> has scroll-behavior:
  // smooth (base.css). Switch that off for this one jump.
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  el.scrollIntoView({ block: 'start' });
  html.style.scrollBehavior = previous;
}

/** Jump to a section and move keyboard/screen-reader focus to its heading. */
export function goToSection(id: string, { smooth = true } = {}) {
  const section = document.getElementById(id);
  scrollToEl(section, { smooth });
  section?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
}

/* ── Visibility ─────────────────────────────────────────────────────────── */

/** True while the element is on screen. Used to pause beats nobody can see. */
export function useInView<T extends Element>(ref: RefObject<T | null>, rootMargin = '0px') {
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

function subscribeVisibility(l: () => void) {
  document.addEventListener('visibilitychange', l);
  return () => document.removeEventListener('visibilitychange', l);
}

/** False while the app is in the background or the screen is off. */
export function usePageVisible() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState !== 'hidden',
    () => true,
  );
}

/* ── Page structure ─────────────────────────────────────────────────────── */

/**
 * Index (in `ids`) of the section crossing the middle of the screen.
 * Keeps the last value while the middle line sits in a gap between sections.
 */
export function useCurrentSection(ids: readonly string[]) {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(ids.indexOf(e.target.id));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);
  return current;
}

/** Adds `.is-in` to every `.reveal` element inside `root` as it scrolls into view. */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const els = root.current?.querySelectorAll('.reveal') ?? [];
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [root]);
}

/**
 * Deep links: opening the page as …/#step-3 jumps straight to step 3 and
 * focuses its heading.
 *
 * Two things would otherwise make it land in the wrong place:
 * - the section's fade-in starts 28px lower (see .reveal), so it is shown in
 *   place immediately, with no transition;
 * - text reflows when the web font arrives, so the jump waits for fonts.
 */
export function useJumpToHashOnLoad(ids: readonly string[]) {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = ids.includes(id) ? document.getElementById(id) : null;
    if (!el) return;
    el.style.transition = 'none';
    el.classList.add('is-in');
    let cancelled = false;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      goToSection(id, { smooth: false });
      el.style.transition = '';
    });
    return () => {
      cancelled = true;
    };
  }, [ids]);
}
