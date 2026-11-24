import { useEffect, useRef, useState } from 'react';
import { outputDelayMs, playTick } from './audio';

/** Beat n (0-based, from the start) is accented if it ends a count. */
function isAccent(on: boolean, n: number, count: number) {
  return on && n % count === count - 1;
}

/** Never wait longer than this before the first beat, however slow the speaker. */
const MAX_LEAD_MS = 300;

/**
 * Counts beats at a steady tempo while `active`, and beeps on every beat
 * while `sound` is on. With `accent`, the last beat of each count sounds
 * higher ("sound off on the 4"); without it every beep is the same. Returns the current `beat` within `count` (0-based)
 * and `tick`, which goes up by one on every beat (key pulses by it) and is -1
 * while waiting for the first beat, so nothing flashes before it's heard.
 *
 * The count on screen uses drift-corrected timers. Each beep is queued on the
 * audio clock one beat ahead, so it lands exactly, and `playTick` starts it
 * early by the speaker's delay, so what you hear matches what you see.
 */
export function useBeatClock(
  bpm: number,
  count: number,
  { active, sound, accent = true }: { active: boolean; sound: boolean; accent?: boolean },
) {
  const [tick, setTick] = useState(-1);
  const soundRef = useRef(sound);
  const startRef = useRef<number | null>(null);
  const cancelNextRef = useRef<() => void>(() => {});
  const timingRef = useRef({ interval: 60_000 / bpm, count });
  const accentRef = useRef(accent);
  useEffect(() => {
    accentRef.current = accent;
  }, [accent]);

  useEffect(() => {
    soundRef.current = sound;
    cancelNextRef.current();
    const start = startRef.current;
    if (!sound || start === null) return;
    // Sound switched on mid-count: queue the very next beat straight away.
    const { interval, count: c } = timingRef.current;
    const n = Math.max(0, Math.floor((performance.now() - start) / interval) + 1);
    cancelNextRef.current = playTick(isAccent(accentRef.current, n, c), (start + n * interval - performance.now()) / 1000);
  }, [sound]);

  useEffect(() => {
    if (!active) {
      startRef.current = null;
      return;
    }
    const interval = 60_000 / bpm;
    timingRef.current = { interval, count };
    // With sound on, start a moment from now so even the first beep can be
    // queued early enough to be heard on the beat.
    const lead = soundRef.current ? Math.min(outputDelayMs() + 20, MAX_LEAD_MS) : 0;
    const start = performance.now() + lead;
    startRef.current = start;
    let n = 0;
    const cancelFirst = soundRef.current ? playTick(isAccent(accentRef.current, 0, count), lead / 1000) : () => {};

    const onBeat = () => {
      setTick(n);
      n += 1;
      const nextAt = start + n * interval;
      if (soundRef.current) {
        cancelNextRef.current = playTick(isAccent(accentRef.current, n, count), (nextAt - performance.now()) / 1000);
      }
      timer = setTimeout(onBeat, Math.max(0, nextAt - performance.now()));
    };
    let timer = setTimeout(onBeat, lead);
    return () => {
      clearTimeout(timer);
      cancelFirst();
      cancelNextRef.current();
      startRef.current = null;
      setTick(-1); // the next run waits for its first beat again
    };
  }, [bpm, count, active]);

  return { beat: Math.max(tick, 0) % count, tick };
}
