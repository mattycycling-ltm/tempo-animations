import React from "react";
import { interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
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
  useFigureTheme,
} from "./figureConstants";
import { solveIK } from "./kinematics";
import { glideMotion } from "./beatMotion";

const rad = (d: number) => (d * Math.PI) / 180;

/**
 * Bodyweight squat, side view, facing right. 4-count, 1-2 down, 3-4 up:
 * starts standing tall, one smooth glide down that reaches the bottom while
 * count 2 is lit, then one smooth glide up that is standing again while
 * count 4 is lit. Never a stop halfway. Feet stay
 * planted right under the hips, so standing tall the foot, knee and waist
 * are one straight vertical line; the body goes straight down and up with an
 * upright back, and the arms reach out in front for balance.
 */
export const SquatFigure: React.FC<{
  startFrame: number;
  bpm: number;
  top?: string | number;
}> = ({ startFrame, bpm, top = "10%" }) => {
  const frame = useCurrentFrame();
  const theme = useFigureTheme();
  const { fps } = useVideoConfig();

  // 1 rep = 4 beats
  const beatFrames = fps * (60 / bpm);
  const repFrames = beatFrames * 4;
  const progress = (Math.max(0, frame - startFrame) % repFrames) / repFrames;

  // depth: 0 = standing tall, 1 = bottom of the squat. 1-2 Down, 3-4 Up.
  const depth = glideMotion(progress, [0, 1, 0], 0.875);

  // Feet planted right under the hips (standing: foot, knee, waist in a line)
  const footX = 90;
  const footY = 212;

  // Hips go straight down (only a touch back)
  const hipX = 90 - 5 * depth;
  const hipY = 140 + 32 * depth; // thighs about level at the bottom

  // Back stays straight and upright: just a slight lean at the bottom
  const torsoLen = 58;
  const lean = 6 * depth; // degrees from upright, toward the front
  const shoulderX = hipX + Math.sin(rad(lean)) * torsoLen;
  const shoulderY = hipY - Math.cos(rad(lean)) * torsoLen;
  const headCX = shoulderX + Math.sin(rad(lean)) * (HEAD_R + 6);
  const headCY = shoulderY - Math.cos(rad(lean)) * (HEAD_R + 6);

  // Knees bend forward (flip -1 = toward the front)
  const knee = solveIK(hipX, hipY, footX, footY, THIGH, SHIN, -1);

  // Arms: hanging by the sides when standing, reaching straight out in front at the bottom
  const armAngle = interpolate(depth, [0, 1], [80, 5]); // degrees below horizontal
  const reach = UA + FA - 4;
  const handX = shoulderX + Math.cos(rad(armAngle)) * reach;
  const handY = shoulderY + Math.sin(rad(armAngle)) * reach;
  const elbow = solveIK(shoulderX, shoulderY, handX, handY, UA, FA, 1);

  // Back-side limbs, offset for depth
  const bx = -4;
  const by = -3;
  const backKnee = solveIK(hipX + bx, hipY + by, footX + bx, footY + by, THIGH, SHIN, -1);
  const backElbow = solveIK(shoulderX + bx, shoulderY + by, handX + bx, handY + by, UA, FA, 1);

  // Glow as they reach standing tall (end of beat 1)
  // Glow when the rep is done (standing tall again)
  const bodyColor = interpolateColors(progress, [0, 0.05, 0.94, 1], [theme.glow, C_BODY, C_BODY, theme.glow]);
  const glowAmount = interpolate(progress, [0, 0.05, 0.94, 1], [16, 0, 0, 16]);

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
        style={{ height: "auto", filter: `drop-shadow(0 0 ${glowAmount}px ${theme.glow})` }}
      >
        {/* Ground */}
        <line x1="40" y1="216" x2="150" y2="216" stroke="#333" strokeWidth="2" />

        {/* Back leg and arm (dimmed) */}
        <g opacity={0.6} stroke={C_BACK} strokeLinecap="round">
          <line x1={hipX + bx} y1={hipY + by} x2={backKnee.x} y2={backKnee.y} strokeWidth={SW_LIMB} />
          <line x1={backKnee.x} y1={backKnee.y} x2={footX + bx} y2={footY + by} strokeWidth={SW_LIMB} />
          <line x1={shoulderX + bx} y1={shoulderY + by} x2={backElbow.x} y2={backElbow.y} strokeWidth={SW_ARM} />
          <line x1={backElbow.x} y1={backElbow.y} x2={handX + bx} y2={handY + by} strokeWidth={SW_ARM} />
        </g>

        {/* Torso and head */}
        <line x1={shoulderX} y1={shoulderY} x2={hipX} y2={hipY} stroke={bodyColor} strokeWidth={SW_TORSO} strokeLinecap="round" />
        <circle cx={headCX} cy={headCY} r={HEAD_R} fill={bodyColor} />

        {/* Front leg */}
        <line x1={hipX} y1={hipY} x2={knee.x} y2={knee.y} stroke={bodyColor} strokeWidth={SW_LIMB} strokeLinecap="round" />
        <line x1={knee.x} y1={knee.y} x2={footX} y2={footY} stroke={bodyColor} strokeWidth={SW_LIMB} strokeLinecap="round" />
        <line x1={footX - 3} y1={footY + 1} x2={footX + 10} y2={footY + 1} stroke={bodyColor} strokeWidth={SW_LIMB - 1} strokeLinecap="round" />

        {/* Front arm */}
        <line x1={shoulderX} y1={shoulderY} x2={elbow.x} y2={elbow.y} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />
        <line x1={elbow.x} y1={elbow.y} x2={handX} y2={handY} stroke={bodyColor} strokeWidth={SW_ARM} strokeLinecap="round" />
        <circle cx={handX} cy={handY} r={5} fill={theme.accent} />
      </svg>
    </div>
  );
};
