import { useMemo, useSyncExternalStore } from 'react';
import { parseLook, type Look } from './look';

/* The person's character, saved in this browser. The Character lab writes
   it; the guide's Step 2 reads it to show their own character. Saved per
   device and browser (the app would need to store it with their account to
   follow them across devices). */

const KEY = 'mbs-lab-look';
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // Storage blocked (private window, webview setting).
  }
}

/** The saved character, or null if they haven't made one (or it can't be read). */
export function readLook(): Look | null {
  try {
    return parseLook(JSON.parse(readRaw() ?? 'null'));
  } catch {
    return null;
  }
}

export function saveLook(look: Look) {
  try {
    localStorage.setItem(KEY, JSON.stringify(look));
  } catch {
    // Not saved; it still works for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  // Changes made in another tab (e.g. the lab open next to the guide).
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) l();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener('storage', onStorage);
  };
}

/** The saved character, kept up to date. */
export function useSavedLook(): Look | null {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => {
    try {
      return parseLook(JSON.parse(raw ?? 'null'));
    } catch {
      return null;
    }
  }, [raw]);
}
