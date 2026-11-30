import { useSyncExternalStore } from 'react';

/* ── Beat sound ───────────────────────────────────────────────────────────
   One shared AudioContext for the whole page. Clicks are scheduled on the
   audio clock (sample-accurate) a little ahead of time, so they don't wobble
   even when the main thread is busy. */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    ctx ??= new AudioContext();
    return ctx;
  } catch {
    return null; // No audio in this webview: the visuals still work.
  }
}

/**
 * Call from inside a tap/click handler. iOS (and some Android webviews) only
 * allow sound after it has been started directly by a user gesture.
 */
export function unlockAudio() {
  const c = getCtx();
  if (!c) return;
  if (c.state === 'suspended') void c.resume();
  // A silent one-sample buffer "primes" output on older iOS.
  const src = c.createBufferSource();
  src.buffer = c.createBuffer(1, 1, 22050);
  src.connect(c.destination);
  src.start(0);
}

/** Seconds from scheduling a sound to it reaching the ear (speaker or Bluetooth). */
function outputDelaySec(c: AudioContext) {
  return (c.outputLatency || 0) + (c.baseLatency || 0);
}

/**
 * Play one short beep `delaySec` from now. The accent beat is higher and a
 * little louder, so it's easy to follow; `soft` is a quiet, lower tick for a
 * step between beats. Returns a function that cancels the beep.
 *
 * The beep is started early by the output delay, so it is *heard* exactly on
 * the beat, in time with the flash on screen (this matters most on Bluetooth,
 * which can add a fifth of a second). Callers schedule at least one beat
 * ahead, which leaves room for that.
 */
export function playTick(accent: boolean, delaySec = 0, soft = false): () => boolean {
  const c = getCtx();
  if (!c) return () => true;
  if (c.state === 'suspended') void c.resume();
  const t = c.currentTime + Math.max(0, delaySec - outputDelaySec(c));
  const osc = c.createOscillator();
  const env = c.createGain();
  osc.type = 'sine'; // a clean, round beep
  // Accent and normal are a fifth apart: clearly different, still pleasant.
  // Soft is the quiet, lower in-between tick (running 2-1's even steps).
  osc.frequency.value = accent ? 1320 : soft ? 660 : 880;
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(accent ? 0.9 : soft ? 0.22 : 0.6, t + 0.003); // 3ms fade-in: no pop
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); // short, crisp tail
  osc.connect(env).connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.1);
  // Cancelling only silences a beep that hasn't started yet. One that is
  // already sounding is left to finish its 0.1s: cutting it off mid-tone is
  // what makes a click or pop. Returns false if the beep was left playing.
  return () => {
    if (c.currentTime >= t) return false;
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // Already finished.
    }
    return true;
  };
}

/** How long sound takes to reach the ear, in ms (0 before audio has started). */
export function outputDelayMs() {
  return ctx ? outputDelaySec(ctx) * 1000 : 0;
}

/* ── One sound at a time ──────────────────────────────────────────────────
   Several parts of the page can play a beat. Turning one on turns the others
   off (and pauses the intro video), so people never hear two things clash. */

let owner: string | null = null;
const listeners = new Set<() => void>();

function setOwner(next: string | null) {
  owner = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Silence every beat on the page (e.g. when the intro video starts). */
export function stopAllSound() {
  if (owner !== null) setOwner(null);
}

/**
 * `[isOn, setOn]` for one sound source on the page. `id` must be unique.
 * Turning it on (from a tap handler) unlocks audio, stops other sources and
 * pauses any playing video.
 */
export function useSoundOwner(id: string): [boolean, (on: boolean) => void] {
  const current = useSyncExternalStore(subscribe, () => owner, () => null);
  const set = (on: boolean) => {
    if (on) {
      unlockAudio();
      document.querySelectorAll('video').forEach((v) => v.pause());
      setOwner(id);
    } else if (owner === id) {
      setOwner(null);
    }
  };
  return [current === id, set];
}
