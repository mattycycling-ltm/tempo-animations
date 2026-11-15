import { useSyncExternalStore } from 'react';

/* ── Audio ────────────────────────────────────────────────────────────────
   One shared AudioContext for the whole page. Ticks are scheduled on the
   audio clock (sample-accurate) a little ahead of time, so they never wobble
   even when the main thread is busy. */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    ctx ??= new AudioContext();
    return ctx;
  } catch {
    return null; // Audio unavailable in this webview: the visuals still work.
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

/**
 * Play a short click `delaySec` from now. The first beat of each count is
 * higher-pitched so it's easy to follow. Returns a function that cancels it.
 */
export function playTick(accent: boolean, delaySec = 0): () => void {
  const c = getCtx();
  if (!c) return () => {};
  if (c.state === 'suspended') void c.resume();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.frequency.value = accent ? 1100 : 750;
  const t = c.currentTime + Math.max(0, delaySec);
  gain.gain.setValueAtTime(0, c.currentTime);
  gain.gain.setValueAtTime(0.6, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.08);
  return () => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // already finished
    }
  };
}

/** How late sound reaches the ear (speaker/Bluetooth), in ms. */
export function outputLatencyMs() {
  if (!ctx) return 0;
  return ((ctx.outputLatency || 0) + (ctx.baseLatency || 0)) * 1000;
}

/* ── One sound at a time ──────────────────────────────────────────────────
   Several parts of the page can play a beat. Turning one on turns the others
   off, so people never hear two beats clashing. */

let owner: string | null = null;
const ownerListeners = new Set<() => void>();

function setOwner(next: string | null) {
  owner = next;
  ownerListeners.forEach((l) => l());
}

function subscribeOwner(l: () => void) {
  ownerListeners.add(l);
  return () => ownerListeners.delete(l);
}

/** Silence every beat on the page (e.g. when the intro video starts). */
export function stopAllSound() {
  if (owner !== null) setOwner(null);
}

export function useSoundOwner(id: string): [boolean, (on: boolean) => void] {
  const current = useSyncExternalStore(subscribeOwner, () => owner, () => null);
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

/* ── Page visibility ──────────────────────────────────────────────────────
   Stop beats when the app is in the background or the screen is off. */

function subscribeVisibility(l: () => void) {
  document.addEventListener('visibilitychange', l);
  return () => document.removeEventListener('visibilitychange', l);
}

export function usePageVisible() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState !== 'hidden',
    () => true,
  );
}
