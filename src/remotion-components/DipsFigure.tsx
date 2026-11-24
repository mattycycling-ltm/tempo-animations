import React from "react";
import { Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FIGURE_WIDTH,
  FIGURE_VIEWBOX,
  HEAD_R,
  SW_LIMB,
  SW_ARM,
  SW_TORSO,
  C_BODY,
  C_BACK,
  useFigureTheme,
} from "./figureConstants";
import { solveIK } from "./kinematics";

export const DipsFigure: React.FC<{
  startFrame: number;
  bpm: number;
  /** 2 = down on one beat, up on the next; 4 = two beats down, two up. */
  beatsPerRep?: 2 | 4;
  top?: string | number;
}> = ({ startFrame, bpm, beatsPerRep = 2, top = "10%" }) => {
  const frame = useCurrentFrame();
  const theme = useFigureTheme();
  const { fps } = useVideoConfig();

  // 1 rep = 2 beats (or 4 when counted slower)
  const beatFrames = fps * (60 / bpm);
  const repFrames = beatFrames * beatsPerRep;
  const progress = (Math.max(0, frame - startFrame) % repFrames) / repFrames;

  // Dips Timing (shown for 2 beats; a 4-beat rep keeps the same proportions):
  // 0.00 -> 0.40: Lowering phase (Beat 1)
  // 0.40 -> 0.50: Hold at bottom
  // 0.50 -> 0.90: Push back up (Beat 2)
  // 0.90 -> 1.00: Rest/lockout at top
  let lift = 1;
  if (progress < 0.40) {
    const t = progress / 0.40;
    const eased = Easing.inOut(Easing.quad)(t);
    lift = interpolate(eased, [0, 1], [1, 0]);
  } else if (progress < 0.50) {
    lift = 0;
  } else if (progress < 0.90) {
    const t = (progress - 0.50) / 0.40;
    const eased = Easing.out(Easing.cubic)(t);
    lift = interpolate(eased, [0, 1], [0, 1]);
  } else {
    lift = 1;
  }

  // Dip handles are static
  const handX = 90;
  const handY = 130;

  // Vertical body movement (shoulders and hips move down and slightly forward)
  const bodyY = interpolate(lift, [0, 1], [50, 0]);
  const leanX = interpolate(lift, [0, 1], [8, 0]); // slight forward lean on descent

  // Shoulders and Hips coordinates
  const shoulderX = 90 + leanX;
  const shoulderY = 70 + bodyY;
  const hipX = 85 + leanX;
  const hipY = 125 + bodyY;
  const headCX = shoulderX + 3;
  const headCY = shoulderY - HEAD_R - 4;

  // Solve for elbows flare backward (to the left) using IK solver
  const elbow = solveIK(shoulderX, shoulderY, handX, handY, 30, 30, 1);
  const elbowX = elbow.x;
  const elbowY = elbow.y;

  // Legs are bent at the knees (thigh runs down-forward, shin runs back-up)
  const kneeX = hipX + 18;
  const kneeY = hipY + 30;
  const footX = kneeX - 22;
  const footY = kneeY + 12;

  // Offsets for back-side limbs (3D depth)
  const backOffsetX = -4;
  const backOffsetY = -3;
  
  const backShoulderX = shoulderX + backOffsetX;
  const backShoulderY = shoulderY + backOffsetY;
  const backHandX = handX + backOffsetX;
  const backHandY = handY + backOffsetY;

  const backElbow = solveIK(backShoulderX, backShoulderY, backHandX, backHandY, 30, 30, 1);
  const backElbowX = backElbow.x;
  const backElbowY = backElbow.y;
  
  const backHipX = hipX + backOffsetX;
  const backHipY = hipY + backOffsetY;
  const backKneeX = kneeX + backOffsetX;
  const backKneeY = kneeY + backOffsetY;
  const backFootX = footX + backOffsetX;
  const backFootY = footY + backOffsetY;

  // Glow peaks right at 0.95 when they lock out at the top!
  const bodyColor = interpolateColors(
    progress,
    [0, 0.8, 0.95, 1],
    [C_BODY, C_BODY, theme.glow, C_BODY]
  );
  
  const glowAmount = interpolate(progress, [0, 0.8, 0.95, 1], [0, 0, 16, 0]);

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
        overflow="visible"
        style={{ height: 'auto', filter: `drop-shadow(0 0 ${glowAmount}px ${theme.glow})` }}
      >
        {/* Dip bar station (Parallel bars) */}
        {/* Support post */}
        <line x1="90" y1="130" x2="90" y2="210" stroke="#333" strokeWidth="4" />
        <line x1="86" y1="130" x2="86" y2="210" stroke="#222" strokeWidth="4" opacity={0.6} />
        {/* Handle bar */}
        <line x1="70" y1="130" x2="110" y2="130" stroke="#444" strokeWidth="6" strokeLinecap="round" />

        {/* Back Leg (dimmed) */}
        <line x1={backHipX} y1={backHipY} x2={backKneeX} y2={backKneeY} stroke={C_BACK} strokeWidth={SW_LIMB} strokeLinecap="round" opacity={0.6} />
        <line x1={backKneeX} y1={backKneeY} x2={backFootX} y2={backFootY} stroke={C_BACK} strokeWidth={SW_LIMB} strokeLinecap="round" opacity={0.6} />

        {/* Back Arm (dimmed) */}
        <line x1={backShoulderX} y1={backShoulderY} x2={backElbowX} y2={backElbowY} stroke={C_BACK} strokeWidth={SW_ARM} strokeLinecap="round" opacity={0.6} />
        <line x1={backElbowX} y1={backElbowY} x2={backHandX} y2={backHandY} stroke={C_BACK} strokeWidth={SW_ARM} strokeLinecap="round" opacity={0.6} />
        <circle cx={backHandX} cy={backHandY} r={4.5} fill={C_BACK} opacity={0.6} />

        {/* Torso */}
        <line x1={shoulderX} y1={shoulderY} x2={hipX} y2={hipY} stroke={bodyColor} strokeWidth={SW_TORSO} strokeLinecap="round" />

        {/* Head */}
        <circle cx={headCX} cy={headCY} r={HEAD_R} fill={bodyColor} />

        {/* Front Leg (full opacity) */}
        <line x1={hipX} y1={hipY} x2={kneeX} y2={kneeY} stroke={bodyColor} strokeWidth={SW_LIMB} strokeLinecap="round" />
        <line x1={kneeX} y1={kneeY} x2={footX} y2={footY} stroke={bodyColor} strokeWidth={SW_LIMB} strokeLinecap="round" />

        {/* Front Arm (full opacity) */}
        <line x1={shoulderX} y1={shoulderY} x2={elbowX} y2={elbowY} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />
        <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />
        <circle cx={handX} cy={handY} r={5} fill={theme.accent} />
      </svg>
    </div>
  );
};
