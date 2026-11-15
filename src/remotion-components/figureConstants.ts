import { createContext, useContext } from "react";

// ─── Shared figure constants ──────────────────────────────────────────────────
// All workout figures must import from here to stay visually consistent.
//
// NOTE ON OVERRIDES: Some exercises intentionally override FIGURE_WIDTH and
// FIGURE_VIEWBOX to reframe the SVG canvas for their body orientation:
//   - PushupFigure  → 1.5× width, viewBox "0 100 180 120" (horizontal plank)
//   - SitupFigure   → 1.8× width, viewBox "-60 -15 270 200" (reclined angle)
//   - CyclistFigure → custom width 560, viewBox "40 -30 220 250" (bike + rider)
// This is intentional — do not "fix" these back to the defaults.

// Container
export const FIGURE_WIDTH   = 700;
export const FIGURE_VIEWBOX = "0 0 180 220";

// Body anchor points (in SVG coordinate space)
export const SX = 90;   // shoulder X (horizontal center)
export const SY = 80;   // shoulder Y
export const HX = 90;   // hip X
export const HY = 140;  // hip Y

// Segment lengths
export const HEAD_R  = 16;  // head radius
export const UA      = 30;  // upper arm
export const FA      = 28;  // forearm
export const THIGH   = 38;  // hip → knee
export const SHIN    = 34;  // knee → foot

// Stroke widths
export const SW_TORSO = 9;
export const SW_LIMB  = 7;
export const SW_ARM   = 6;

// Colors
export const C_BODY   = "#f5f1ea";  // main body / front limbs
export const C_BACK   = "#777";     // back/secondary limbs
export const C_ACCENT = "#ff2e2e";  // accent (grip dots, highlights)
export const C_GLOW   = "#00ffcc";  // rep-completion glow

// ─── Theme override ───────────────────────────────────────────────────────────
// Figures read accent/glow from this context. The default keeps the original
// YouTube-overlay look; a host (e.g. the MyBeatSpeed guide page) can wrap a
// composition in <FigureThemeContext.Provider> to recolor without forking.
export interface FigureTheme {
  accent: string;
  glow: string;
}
export const DEFAULT_FIGURE_THEME: FigureTheme = { accent: C_ACCENT, glow: C_GLOW };
export const FigureThemeContext = createContext<FigureTheme>(DEFAULT_FIGURE_THEME);
export const useFigureTheme = () => useContext(FigureThemeContext);

// ─── Base interface for figure components ─────────────────────────────────────
// All figure components should accept at least these props.
// Some figures extend this with additional props (e.g. beatsPerRep, variant).
export interface BaseFigureProps {
  startFrame: number;
  bpm: number;
  top?: string | number;
}
