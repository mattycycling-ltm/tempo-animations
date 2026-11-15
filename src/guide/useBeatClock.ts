import { useEffect, useRef, useState, type RefObject } from 'react';
import { outputLatencyMs, playTick } from './beatAudio';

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

export function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** Scroll an element into view, gently unless the person prefers less motion. */
export function scrollToEl(el: Element | null) {
  el?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

// The screen shows a beat about one frame after we schedule it.
const VISUAL_LATENCY_MS = 20;

/**
 * Counts beats at a steady tempo while `active`. The visual count uses
 * drift-corrected timeouts; the click sound is scheduled on the audio clock one
 * beat ahead, so it stays exact. Returns the beat index within `count` and a
 * function that says how far (ms) a tap was from the nearest beat.
 */
export function useBeatClock(bpm: number, count: number, { active, sound }: { active: boolean; sound: boolean }) {
  const [beat, setBeat] = useState(0);
  const soundRef = useRef(sound);
  const startRef = useRef<number | null>(null);
  const cancelNextRef = useRef<() => void>(() => {});
  const timingRef = useRef({ interval: 60_000 / bpm, count });

  useEffect(() => {
    soundRef.current = sound;
    cancelNextRef.current();
    const start = startRef.current;
    if (!sound || start === null) return;
    // Sound switched on mid-count: queue the very next beat straight away.
    const { interval, count: c } = timingRef.current;
    const n = Math.floor((performance.now() - start) / interval) + 1;
    cancelNextRef.current = playTick(n % c === 0, (start + n * interval - performance.now()) / 1000);
  }, [sound]);

  useEffect(() => {
    if (!active) {
      startRef.current = null;
      return;
    }
    const interval = 60_000 / bpm;
    timingRef.current = { interval, count };
    const start = performance.now();
    startRef.current = start;
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;

    if (soundRef.current) playTick(true);
    const tick = () => {
      setBeat(n % count);
      n += 1;
      const nextAt = start + n * interval;
      // Queue the next click on the audio clock now, so it lands exactly on time.
      if (soundRef.current) cancelNextRef.current = playTick(n % count === 0, (nextAt - performance.now()) / 1000);
      timer = setTimeout(tick, Math.max(0, nextAt - performance.now()));
    };
    tick();
    return () => {
      clearTimeout(timer);
      cancelNextRef.current();
      startRef.current = null;
    };
  }, [bpm, count, active]);

  /** Signed ms from the nearest beat: negative = early, positive = late. */
  const offsetFromBeat = (time: number): number | null => {
    const start = startRef.current;
    if (start === null) return null;
    const interval = 60_000 / bpm;
    const latency = soundRef.current ? Math.max(outputLatencyMs(), VISUAL_LATENCY_MS) : VISUAL_LATENCY_MS;
    const rel = time - latency - start;
    return rel - Math.round(rel / interval) * interval;
  };

  return { beat, offsetFromBeat };
}
