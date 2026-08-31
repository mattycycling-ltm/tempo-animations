// ─── Shared figure constants ──────────────────────────────────────────────────
// All workout figures must import from here to stay visually consistent.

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
