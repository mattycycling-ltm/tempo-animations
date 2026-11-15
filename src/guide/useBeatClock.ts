import { useEffect, useRef, useState } from 'react';

let sharedCtx: AudioContext | null = null;

/** Short click; the first beat of each count is higher so it's easy to follow. */
export function playTick(accent: boolean) {
  try {
    sharedCtx ??= new AudioContext();
    const ctx = sharedCtx;
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = accent ? 1100 : 750;
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.6, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  } catch {
    // Audio unavailable (e.g. blocked in this webview) — visuals still work.
  }
}

/**
 * Counts beats at a steady tempo. Uses drift-corrected timeouts so the count
 * stays even over time. Returns the beat index within `count` (0-based).
 */
export function useBeatClock(bpm: number, count: number, sound: boolean) {
  const [beat, setBeat] = useState(0);
  const soundRef = useRef(sound);

  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);

  useEffect(() => {
    const interval = 60_000 / bpm;
    const start = performance.now();
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const i = n % count;
      setBeat(i);
      if (soundRef.current) playTick(i === 0);
      n += 1;
      timer = setTimeout(tick, Math.max(0, start + n * interval - performance.now()));
    };
    tick();
    return () => clearTimeout(timer);
  }, [bpm, count]);

  return beat;
}
