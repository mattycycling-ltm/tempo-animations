/**
 * Brand colors for code that can't read CSS variables, such as the Remotion
 * stick figures (SVG drawn in JavaScript).
 *
 * These MUST match ./tokens.css. In development, `checkTokenDrift()` (called
 * from main.tsx) prints a console warning if they ever differ.
 */
export const BRAND = {
  /** --color-bg */
  bg: '#000000',
  /** --color-surface: cards and the workout stage */
  surface: '#0d0d0f',
  /** --color-accent: MyBeatSpeed magenta */
  accent: '#e12ed2',
} as const;

const CSS_NAMES: Record<keyof typeof BRAND, string> = {
  bg: '--color-bg',
  surface: '--color-surface',
  accent: '--color-accent',
};

/** Development-only: warn if tokens.ts and tokens.css disagree. */
export function checkTokenDrift() {
  if (!import.meta.env.DEV) return;
  const styles = getComputedStyle(document.documentElement);
  for (const key of Object.keys(BRAND) as (keyof typeof BRAND)[]) {
    const css = styles.getPropertyValue(CSS_NAMES[key]).trim().toLowerCase();
    if (css && css !== BRAND[key]) {
      console.warn(`[tokens] ${CSS_NAMES[key]} is ${css} in tokens.css but ${BRAND[key]} in tokens.ts`);
    }
  }
}
