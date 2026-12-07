import { useEffect, useRef, useState } from 'react';
import { playTick } from '../guide/lib/audio';

/**
 * Drives the workout: `phase` counts beats (1.0 = one beat) and grows every
 * frame at the current speed, so changing the speed never makes the
 * character jump. Each beat's sound is scheduled on the audio clock a few
 * frames early, so it is heard exactly as the feet land.
 */
export function useBeatLoop({
  bpm,
  running,
  sound,
  accentEvery = 0,
}: {
  bpm: number;
  running: boolean;
  sound: boolean;
  /** Beats per count: the last beat of each gets the higher beep (0 = no accent). */
  accentEvery?: number;
}) {
  const [phase, setPhase] = useState(0);
  const [beats, setBeats] = useState(0);
  const phaseRef = useRef(0);
  const bpmRef = useRef(bpm);
  const soundRef = useRef(sound);
  const scheduledRef = useRef(0); // the last beat number whose sound is queued
  const accentRef = useRef(accentEvery);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);
  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);
  useEffect(() => {
    accentRef.current = accentEvery;
  }, [accentEvery]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    // Don't replay the sound for a beat that was queued before a pause.
    scheduledRef.current = Math.floor(phaseRef.current);
    const frame = (now: number) => {
      // After a long gap (tab in the background) carry on from where it was.
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const rate = bpmRef.current / 60; // beats per second
      const prev = phaseRef.current;
      const ph = prev + dt * rate;
      const next = Math.floor(ph) + 1;
      const toNext = (next - ph) / rate; // seconds until the next landing
      if (soundRef.current && scheduledRef.current < next && toNext < 0.08) {
        // Beat `next` starts count (next % n) + 1, so the last count is next % n === n - 1.
        const n = accentRef.current;
        playTick(n > 0 && next % n === n - 1, toNext);
        scheduledRef.current = next;
      }
      if (Math.floor(ph) > Math.floor(prev)) setBeats((b) => b + 1);
      phaseRef.current = ph;
      setPhase(ph);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  /** Back to the start of count 1 (e.g. after switching workout). */
  const restart = () => {
    phaseRef.current = 0;
    scheduledRef.current = 0;
    setPhase(0);
    setBeats(0);
  };

  return { phase, beats, resetBeats: () => setBeats(0), restart };
}
