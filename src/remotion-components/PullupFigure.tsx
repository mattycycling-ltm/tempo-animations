import React from "react";
import { Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FIGURE_WIDTH,
  FIGURE_VIEWBOX,
  SX, SY,
  HX, HY,
  HEAD_R,
  THIGH, SHIN,
  SW_LIMB, SW_ARM, SW_TORSO,
  C_BODY, C_BACK, C_ACCENT,
} from "./figureConstants";

// Geometric Inverse Kinematics solver:
// Returns the middle joint coordinate (elbow) for a given start (shoulder) and end (hand) point,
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

export const PullupFigure: React.FC<{
  startFrame: number;
  bpm: number;
  top?: string | number;
}> = ({ startFrame, bpm, top = "10%" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1 rep = 4 beats
  const beatFrames = fps * (60 / bpm);
  const repFrames  = beatFrames * 4;
  const progress   = (Math.max(0, frame - startFrame) % repFrames) / repFrames;

  // Timed segments for a realistic 4-beat pull-up concentric/eccentric cycle:
  // 0.00 -> 0.10: Tension / prep hang at bottom
  // 0.10 -> 0.45: Strong concentric pull up
  // 0.45 -> 0.55: Squeeze / hold at the top
  // 0.55 -> 0.90: Controlled eccentric descent
  // 0.90 -> 1.00: Dead hang reset at bottom
  let pull = 0;
  if (progress < 0.10) {
    pull = 0;
  } else if (progress < 0.45) {
    const t = (progress - 0.10) / 0.35;
    pull = Easing.out(Easing.cubic)(t); // explosive/strong pull up
  } else if (progress < 0.55) {
    pull = 1;
  } else if (progress < 0.90) {
    const t = (progress - 0.55) / 0.35;
    const eased = Easing.inOut(Easing.quad)(t); // smooth lowering
    pull = interpolate(eased, [0, 1], [1, 0]);
  } else {
    pull = 0;
  }

  const bodyY = interpolate(pull, [0, 1], [0, -55]);

  // Shoulder moves with the body
  const shoulderX = SX;
  const shoulderY = SY + bodyY;

  // Solve for elbows flaring outward using IK solver
  // Left arm: grip is (55, 20), shoulder is (shoulderX, shoulderY)
  const lElbow = solveIK(55, 20, shoulderX, shoulderY, 36, 34, 1);
  const lElbowX = lElbow.x;
  const lElbowY = lElbow.y;

  // Right arm: grip is (125, 20), shoulder is (shoulderX, shoulderY)
  const rElbow = solveIK(125, 20, shoulderX, shoulderY, 36, 34, -1);
  const rElbowX = rElbow.x;
  const rElbowY = rElbow.y;

  // Foot endpoints (legs hang below hip)
  const lFootX = HX - 5;
  const lFootY = HY + THIGH + SHIN;
  const rFootX = HX + 5;
  const rFootY = HY + THIGH + SHIN;
  
  // Glow peaks right at 0.50 when their chin is over the bar!
  const bodyColor = interpolateColors(
    progress,
    [0.35, 0.5, 0.65],
    [C_BODY, "#00ffcc", C_BODY]
  );
  
  const glowAmount = interpolate(progress, [0.35, 0.5, 0.65], [0, 16, 0]);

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

        {/* Bar */}
        <line x1="30" y1="20" x2="150" y2="20" stroke="#444" strokeWidth="6" strokeLinecap="round" />

        {/* Left arm: grip → elbow → shoulder */}
        <line x1="55" y1="20" x2={lElbowX} y2={lElbowY} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />
        <line x1={lElbowX} y1={lElbowY} x2={shoulderX} y2={shoulderY} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />

        {/* Right arm: grip → elbow → shoulder */}
        <line x1="125" y1="20" x2={rElbowX} y2={rElbowY} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />
        <line x1={rElbowX} y1={rElbowY} x2={shoulderX} y2={shoulderY} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />

        {/* Body group — translates up/down */}
        <g transform={`translate(0, ${bodyY})`}>

          {/* Torso */}
          <line x1={SX} y1={SY} x2={HX} y2={HY} stroke={bodyColor} strokeWidth={SW_TORSO} strokeLinecap="round" />

          {/* Head */}
          <circle cx={SX} cy={SY - HEAD_R - 4} r={HEAD_R} fill={bodyColor} />

          {/* Legs */}
          <line x1={HX - 5} y1={HY} x2={lFootX} y2={lFootY} stroke={C_BACK} strokeWidth={SW_LIMB} strokeLinecap="round" />
          <line x1={HX + 5} y1={HY} x2={rFootX} y2={rFootY} stroke={C_BACK} strokeWidth={SW_LIMB} strokeLinecap="round" />

        </g>

        {/* Grip dots — fixed on bar */}
        <circle cx="55"  cy="20" r="5" fill={C_ACCENT} />
        <circle cx="125" cy="20" r="5" fill={C_ACCENT} />

      </svg>
    </div>
  );
};
