import React from "react";
import { Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FIGURE_WIDTH,
  FIGURE_VIEWBOX,
  HEAD_R,
  THIGH,
  SHIN,
  UA,
  FA,
  SW_TORSO,
  SW_LIMB,
  SW_ARM,
  C_BODY,
  C_BACK,
} from "./figureConstants";



// Geometric Inverse Kinematics solver:
// Returns the middle joint coordinate (elbow/knee) for a given start and end point,
// keeping the lengths of the two segments (len1, len2) constant.
// flip (1 or -1) controls the bend direction.
function solveIK(
  p1x: number, p1y: number,
  p2x: number, p2y: number,
  len1: number,
  len2: number,
  flip: number
) {
  const dx = p2x - p1x;
  const dy = p2y - p1y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  
  // Clamp target distance to exactly maximum length to allow 100% straight limbs
  const d = Math.max(5, Math.min(dist, len1 + len2));
  
  const cosA = (len1 * len1 + d * d - len2 * len2) / (2 * len1 * d);
  const a = Math.acos(Math.max(-1, Math.min(1, cosA)));
  
  const angle = Math.atan2(dy, dx) + flip * a;
  return {
    x: p1x + Math.cos(angle) * len1,
    y: p1y + Math.sin(angle) * len1,
  };
}

export type BurpeeVariant = "SIMPLE" | "MODERATE" | "FULL";

export const BurpeeFigure: React.FC<{ 
  startFrame: number; 
  bpm: number; 
  top?: string | number;
  variant?: BurpeeVariant;
}> = ({
  startFrame,
  bpm,
  top = "10%",
  variant = "FULL",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1 burpee = 8 beats (8-count bodybuilder burpee)
  const beatFrames = fps * (60 / bpm);
  const repFrames = beatFrames * 8;
  const progress = (Math.max(0, frame - startFrame) % repFrames) / repFrames;

  // Keyframe timeline for side-profile burpee with smooth athletic timing:
  //   0.0: Standing
  //   0.15: Squatting (hands and feet on floor)
  //   0.22: Mid-air Kick-Back (smooth leg extension transition)
  //   0.30: Plank High (land in plank)
  //   0.42: Plank Low (controlled push-up descent)
  //   0.46: Plank Low Hold (isometric hold at bottom)
  //   0.58: Plank High (power push-up drive)
  //   0.66: Mid-air Knee Tuck (smooth knee drive forward)
  //   0.73: Squat Landing
  //   0.78: Pre-jump load (compression before jump)
  //   0.90: Jump Peak (explosion & hangtime)
  //   1.0: Standing Landing
  const timeline = [0, 0.15, 0.22, 0.30, 0.42, 0.46, 0.58, 0.66, 0.73, 0.78, 0.90, 1.0];
  const ease = { easing: Easing.inOut(Easing.ease) };

  let hipX_arr = [90, 90, 80, 77, 82, 82, 77, 80, 90, 90, 90, 90];
  let hipY_arr = [140, 170, 172, 174, 195, 195, 174, 172, 170, 172, 105, 140];
  
  let shldrX_arr = [90, 145, 138, 134, 139, 139, 134, 138, 145, 142, 90, 90];
  let shldrY_arr = [80, 147, 154, 147, 188, 188, 147, 154, 147, 152, 45, 80];
  
  let headX_arr = [90, 158, 151, 147, 152, 152, 147, 151, 158, 155, 90, 90];
  let headY_arr = [60, 137, 144, 137, 180, 180, 137, 144, 137, 142, 25, 60];
  
  let footX_arr = [90, 90, 25, 10, 10, 10, 10, 65, 90, 90, 90, 90];
  let footY_arr = [205, 205, 190, 205, 205, 205, 205, 180, 205, 205, 177, 205];
  
  let handX_arr = [90, 145, 140, 134, 134, 134, 134, 140, 145, 130, 90, 90];
  let handY_arr = [115, 205, 205, 205, 205, 205, 205, 205, 205, 180, 10, 115];

  if (variant === "SIMPLE" || variant === "MODERATE") {
    // Skip Push-up (Indices 4, 5, 6 become identical to Index 3: Plank High)
    for (let i = 4; i <= 6; i++) {
      hipX_arr[i] = hipX_arr[3]; hipY_arr[i] = hipY_arr[3];
      shldrX_arr[i] = shldrX_arr[3]; shldrY_arr[i] = shldrY_arr[3];
      headX_arr[i] = headX_arr[3]; headY_arr[i] = headY_arr[3];
      footX_arr[i] = footX_arr[3]; footY_arr[i] = footY_arr[3];
      handX_arr[i] = handX_arr[3]; handY_arr[i] = handY_arr[3];
    }
  }

  if (variant === "SIMPLE") {
    // Skip Jump (Indices 9, 10, 11 smooth transition to Standing)
    // Standing is Index 0. Index 8 is Squat Landing.
    for (let i = 9; i <= 11; i++) {
      // Set to standing, interpolate smoothly over the last 3 frames
      const t = (i - 8) / 3; // 0.33, 0.66, 1.0
      hipX_arr[i] = hipX_arr[8] + (hipX_arr[0] - hipX_arr[8]) * t;
      hipY_arr[i] = hipY_arr[8] + (hipY_arr[0] - hipY_arr[8]) * t;
      shldrX_arr[i] = shldrX_arr[8] + (shldrX_arr[0] - shldrX_arr[8]) * t;
      shldrY_arr[i] = shldrY_arr[8] + (shldrY_arr[0] - shldrY_arr[8]) * t;
      headX_arr[i] = headX_arr[8] + (headX_arr[0] - headX_arr[8]) * t;
      headY_arr[i] = headY_arr[8] + (headY_arr[0] - headY_arr[8]) * t;
      footX_arr[i] = footX_arr[8] + (footX_arr[0] - footX_arr[8]) * t;
      footY_arr[i] = footY_arr[8] + (footY_arr[0] - footY_arr[8]) * t;
      handX_arr[i] = handX_arr[8] + (handX_arr[0] - handX_arr[8]) * t;
      handY_arr[i] = handY_arr[8] + (handY_arr[0] - handY_arr[8]) * t;
    }
  }

  const hipX = interpolate(progress, timeline, hipX_arr, ease);
  const hipY = interpolate(progress, timeline, hipY_arr, ease);

  const shldrX = interpolate(progress, timeline, shldrX_arr, ease);
  const shldrY = interpolate(progress, timeline, shldrY_arr, ease);

  const headX = interpolate(progress, timeline, headX_arr, ease);
  const headY = interpolate(progress, timeline, headY_arr, ease);

  const footX = interpolate(progress, timeline, footX_arr, ease);
  const footY = interpolate(progress, timeline, footY_arr, ease); 

  const handX = interpolate(progress, timeline, handX_arr, ease);
  const handY = interpolate(progress, timeline, handY_arr, ease);

  // ── 3D DEPTH LAYER OFFSETS (offset back limbs for depth) ──
  const BACK_OFFSET_X = -4;
  const BACK_OFFSET_Y = -2;

  // ── FRONT LIMBS (Right side) ──
  // Knee AX, AY (bends forward/downward = -1)
  const kneeA = solveIK(hipX, hipY, footX, footY, THIGH, SHIN, -1);
  // Elbow AX, AY (bends backward/left = flip parameter is 1)
  const elbowA = solveIK(shldrX, shldrY, handX, handY, UA, FA, 1);

  // ── BACK LIMBS (Left side, offset) ──
  const backHipX = hipX + BACK_OFFSET_X;
  const backHipY = hipY + BACK_OFFSET_Y;
  const backFootX = footX + BACK_OFFSET_X;
  const backFootY = footY + BACK_OFFSET_Y;
  const kneeB = solveIK(backHipX, backHipY, backFootX, backFootY, THIGH, SHIN, -1);

  const backShldrX = shldrX + BACK_OFFSET_X;
  const backShldrY = shldrY + BACK_OFFSET_Y;
  const backHandX = handX + BACK_OFFSET_X;
  const backHandY = handY + BACK_OFFSET_Y;
  const elbowB = solveIK(backShldrX, backShldrY, backHandX, backHandY, UA, FA, 1);

  // Ground line Y
  const GROUND_Y = 205;

  // Glow peaks right at 0.90 at the peak of the explosive jump (or 0.95 at stand-up for SIMPLE)!
  const glowPeak = variant === "SIMPLE" ? 0.95 : 0.90;
  
  const bodyColor = interpolateColors(
    progress,
    [0, 0.78, glowPeak, 1],
    [C_BODY, C_BODY, "#00ffcc", C_BODY]
  );
  
  const glowAmount = interpolate(progress, [0, 0.78, glowPeak, 1], [0, 0, 16, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top,
        transform: "translateX(-50%)",
        width: FIGURE_WIDTH,
        zIndex: 4,
      }}
    >
      <svg 
        viewBox={FIGURE_VIEWBOX} 
        width="100%" 
        height="auto" 
        overflow="visible"
        style={{ filter: `drop-shadow(0 0 ${glowAmount}px #00ffcc)` }}
      >
        {/* Ground */}
        <line x1="20" y1={GROUND_Y} x2="160" y2={GROUND_Y} stroke="#333" strokeWidth="2" />

        {/* Back Leg (Left) - Dimmed */}
        <line x1={backHipX} y1={backHipY} x2={kneeB.x} y2={kneeB.y} stroke={C_BACK} strokeWidth={SW_LIMB} strokeLinecap="round" opacity={0.6} />
        <line x1={kneeB.x} y1={kneeB.y} x2={backFootX} y2={backFootY} stroke={C_BACK} strokeWidth={SW_LIMB} strokeLinecap="round" opacity={0.6} />

        {/* Back Arm (Left) - Dimmed */}
        <line x1={backShldrX} y1={backShldrY} x2={elbowB.x} y2={elbowB.y} stroke={C_BACK} strokeWidth={SW_ARM} strokeLinecap="round" opacity={0.6} />
        <line x1={elbowB.x} y1={elbowB.y} x2={backHandX} y2={backHandY} stroke={C_BACK} strokeWidth={SW_ARM} strokeLinecap="round" opacity={0.6} />

        {/* Torso */}
        <line x1={shldrX} y1={shldrY} x2={hipX} y2={hipY} stroke={bodyColor} strokeWidth={SW_TORSO} strokeLinecap="round" />

        {/* Head */}
        <circle cx={headX} cy={headY} r={HEAD_R} fill={bodyColor} />

        {/* Front Leg (Right) - Full opacity */}
        <line x1={hipX} y1={hipY} x2={kneeA.x} y2={kneeA.y} stroke={bodyColor} strokeWidth={SW_LIMB} strokeLinecap="round" />
        <line x1={kneeA.x} y1={kneeA.y} x2={footX} y2={footY} stroke={bodyColor} strokeWidth={SW_LIMB} strokeLinecap="round" />

        {/* Front Arm (Right) - Full opacity */}
        <line x1={shldrX} y1={shldrY} x2={elbowA.x} y2={elbowA.y} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />
        <line x1={elbowA.x} y1={elbowA.y} x2={handX} y2={handY} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />
      </svg>
    </div>
  );
};
