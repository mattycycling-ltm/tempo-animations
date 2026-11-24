import React from "react";
import { Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FIGURE_WIDTH,
  HEAD_R,
  SW_LIMB,
  SW_ARM,
  SW_TORSO,
  C_BODY,
  C_BACK,
  UA,
  FA,
  useFigureTheme,
} from "./figureConstants";
import { solveIK } from "./kinematics";

export const PushupFigure: React.FC<{
  startFrame: number;
  bpm: number;
  beatsPerRep?: 2 | 4;
  top?: string | number;
}> = ({ startFrame, bpm, beatsPerRep = 4, top = "10%" }) => {
  const frame = useCurrentFrame();
  const theme = useFigureTheme();
  const { fps } = useVideoConfig();

  const beatFrames = fps * (60 / bpm);
  const repFrames = beatFrames * beatsPerRep;

  const frameInRep = Math.max(0, frame - startFrame) % repFrames;
  const progress = frameInRep / repFrames;

  // Timed segments for a realistic push-up cycle:
  // 0.00 -> 0.40: Lowering phase
  // 0.40 -> 0.50: Brief hold at the bottom
  // 0.50 -> 0.90: Push back up
  // 0.90 -> 1.00: Rest/lock-out at the top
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

  const toeX = 20;
  const toeY = 200;
  const handX = 130;
  const handY = 200;

  // Rigid plank rotates around toe pivot
  // Up = 26° (full extension), Down = 12° (chest near floor)
  const angleUp = (26 * Math.PI) / 180;
  const angleDown = (12 * Math.PI) / 180;
  const bodyAngle = interpolate(lift, [0, 1], [angleDown, angleUp]);

  // All body points computed from toe pivot + body angle — one rigid unit
  const hipX = toeX + 72 * Math.cos(bodyAngle);
  const hipY = toeY - 72 * Math.sin(bodyAngle);
  const shoulderX = toeX + 132 * Math.cos(bodyAngle);
  const shoulderY = toeY - 132 * Math.sin(bodyAngle);
  const headCX = toeX + 148 * Math.cos(bodyAngle);
  const headCY = toeY - 148 * Math.sin(bodyAngle);

  // Solve for elbows flare backward (to the left) using IK solver
  const elbow = solveIK(shoulderX, shoulderY, handX, handY, UA, FA, 1);
  const elbowX = elbow.x;
  const elbowY = elbow.y;

  // Back-side offsets for depth
  const backOffsetX = -4;
  const backOffsetY = -4;
  const toeBX = toeX + backOffsetX;
  const toeBY = toeY + backOffsetY;
  const hipBX = hipX + backOffsetX;
  const hipBY = hipY + backOffsetY;
  const shoulderBX = shoulderX + backOffsetX;
  const shoulderBY = shoulderY + backOffsetY;
  const handBX = handX + backOffsetX;
  const handBY = handY + backOffsetY;

  const backElbow = solveIK(shoulderBX, shoulderBY, handBX, handBY, UA, FA, 1);
  const elbowBX = backElbow.x;
  const elbowBY = backElbow.y;

  // Glow peaks right at 0.90 when they lock out the pushup!
  const bodyColor = interpolateColors(
    progress,
    [0, 0.8, 0.9, 1],
    [C_BODY, C_BODY, theme.glow, C_BODY]
  );
  
  const glowAmount = interpolate(progress, [0, 0.8, 0.9, 1], [0, 0, 16, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top,
        transform: "translateX(-50%)",
        width: FIGURE_WIDTH * 1.5,
        zIndex: 4,
      }}
    >
      <svg 
        viewBox="0 100 180 120" 
        width="100%" 
        overflow="visible"
        style={{ height: 'auto', filter: `drop-shadow(0 0 ${glowAmount}px ${theme.glow})` }}
      >
        {/* Ground */}
        <line x1="20" y1="200" x2="160" y2="200" stroke="#333" strokeWidth="2" />

        {/* Back hand */}
        <circle cx={handBX} cy={handBY} r={5} fill={C_BACK} opacity={0.6} />

        {/* Back arm */}
        <line
          x1={shoulderBX}
          y1={shoulderBY}
          x2={elbowBX}
          y2={elbowBY}
          stroke={C_BACK}
          strokeWidth={SW_ARM}
          strokeLinecap="round"
          opacity={0.6}
        />
        <line
          x1={elbowBX}
          y1={elbowBY}
          x2={handBX}
          y2={handBY}
          stroke={C_BACK}
          strokeWidth={SW_ARM}
          strokeLinecap="round"
          opacity={0.6}
        />

        {/* Back leg */}
        <line
          x1={toeBX}
          y1={toeBY}
          x2={hipBX}
          y2={hipBY}
          stroke={C_BACK}
          strokeWidth={SW_LIMB}
          strokeLinecap="round"
          opacity={0.6}
        />

        {/* Front leg */}
        <line
          x1={toeX}
          y1={toeY}
          x2={hipX}
          y2={hipY}
          stroke={bodyColor}
          strokeWidth={SW_LIMB}
          strokeLinecap="round"
        />

        {/* Torso (hips to shoulders) */}
        <line
          x1={hipX}
          y1={hipY}
          x2={shoulderX}
          y2={shoulderY}
          stroke={bodyColor}
          strokeWidth={SW_TORSO}
          strokeLinecap="round"
        />

        {/* Front arm */}
        <line
          x1={shoulderX}
          y1={shoulderY}
          x2={elbowX}
          y2={elbowY}
          stroke={bodyColor}
          strokeWidth={SW_ARM}
          strokeLinecap="round"
        />
        <line
          x1={elbowX}
          y1={elbowY}
          x2={handX}
          y2={handY}
          stroke={bodyColor}
          strokeWidth={SW_ARM}
          strokeLinecap="round"
        />

        {/* Front hand */}
        <circle cx={handX} cy={handY} r={5} fill={bodyColor} />

        {/* Head */}
        <circle cx={headCX} cy={headCY} r={HEAD_R} fill={bodyColor} />

        {/* Toe anchor points (Accent colored) */}
        <circle cx={toeX} cy={toeY} r={5} fill={theme.accent} />
        <circle cx={toeBX} cy={toeBY} r={5} fill={theme.accent} opacity={0.6} />
      </svg>
    </div>
  );
};
