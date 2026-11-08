import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FIGURE_WIDTH,
  FIGURE_VIEWBOX,
  SX,
  SY,
  HX,
  HY,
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

const rad = (d: number) => (d * Math.PI) / 180;

// Biomechanical model for walking gait:
// Returns the thigh and knee angles for a given phase progress p (0 to 1)
const getWalkAngles = (p: number) => {
  // Thigh swing: positive is forward/right, negative is backward/left
  const thigh = interpolate(
    p,
    [0, 0.25, 0.5, 0.75, 1],
    [22, 0, -18, -2, 22],
    { easing: Easing.inOut(Easing.sin) }
  );

  // Knee angle (relative to thigh): 0 is straight, positive bends backward
  const knee = interpolate(
    p,
    [0, 0.25, 0.5, 0.75, 1],
    [5, 15, 5, 35, 5],
    { easing: Easing.inOut(Easing.sin) }
  );

  return { thigh, knee };
};

// Returns the upper arm swing angle for walking progress phase p (0 to 1)
const getWalkArmAngle = (p: number) => {
  // Arm swings opposite to leg swing, smaller range than running
  return interpolate(
    p,
    [0, 0.5, 1],
    [-20, 20, -20],
    { easing: Easing.inOut(Easing.sin) }
  );
};

export const WalkingFigure: React.FC<{
  startFrame: number;
  bpm: number;
  top?: string | number;
}> = ({ startFrame, bpm, top = "10%" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1 walk cycle = 2 beats (one left + one right step)
  const beatFrames = fps * (60 / bpm);
  const cycleFrames = beatFrames * 2;
  const progress = (Math.max(0, frame - startFrame) % cycleFrames) / cycleFrames;

  // Bounce: very subtle vertical movement during walk (3px)
  const bounce = interpolate(
    progress,
    [0, 0.25, 0.5, 0.75, 1],
    [0, -3, 0, -3, 0],
    { easing: Easing.inOut(Easing.ease) }
  );

  // Subtle forward lean for walking (3px)
  const leanSX = SX + 3;
  const leanHX = HX;

  // Phase offset for Leg B/Arm B (180 degrees / half cycle offset)
  const pA = progress;
  const pB = (progress + 0.5) % 1;

  // Leg A (Front/Right Leg)
  const legA = getWalkAngles(pA);
  const kneeAX = leanHX + THIGH * Math.sin(rad(legA.thigh));
  const kneeAY = HY + THIGH * Math.cos(rad(legA.thigh));
  const footAX = kneeAX + SHIN * Math.sin(rad(legA.thigh - legA.knee));
  const footAY = kneeAY + SHIN * Math.cos(rad(legA.thigh - legA.knee));

  // Leg B (Back/Left Leg)
  const legB = getWalkAngles(pB);
  const kneeBX = leanHX + THIGH * Math.sin(rad(legB.thigh));
  const kneeBY = HY + THIGH * Math.cos(rad(legB.thigh));
  const footBX = kneeBX + SHIN * Math.sin(rad(legB.thigh - legB.knee));
  const footBY = kneeBY + SHIN * Math.cos(rad(legB.thigh - legB.knee));

  // Arm A (Front Arm)
  const armA_ua = getWalkArmAngle(pA);
  const elbowAX = leanSX + UA * Math.sin(rad(armA_ua));
  const elbowAY = SY + UA * Math.cos(rad(armA_ua));
  const handAX = elbowAX + FA * Math.sin(rad(armA_ua + 20)); // relaxed 20-degree bend
  const handAY = elbowAY + FA * Math.cos(rad(armA_ua + 20));

  // Arm B (Back Arm)
  const armB_ua = getWalkArmAngle(pB);
  const elbowBX = leanSX + UA * Math.sin(rad(armB_ua));
  const elbowBY = SY + UA * Math.cos(rad(armB_ua));
  const handBX = elbowBX + FA * Math.sin(rad(armB_ua + 20));
  const handBY = elbowBY + FA * Math.cos(rad(armB_ua + 20));

  // Ground line Y (matches maximum leg reach perfectly to keep feet flat)
  const GROUND_Y = 211;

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
      <svg viewBox={FIGURE_VIEWBOX} width="100%" style={{ height: 'auto' }} overflow="visible">
        {/* Ground */}
        <line x1="20" y1={GROUND_Y} x2="160" y2={GROUND_Y} stroke="#333" strokeWidth="2" />

        {/* Bouncing walking body */}
        <g transform={`translate(0, ${bounce})`}>
          {/* Back Leg (Left Leg) - Rendered behind, dimmed */}
          <line
            x1={leanHX}
            y1={HY}
            x2={kneeBX}
            y2={kneeBY}
            stroke={C_BACK}
            strokeWidth={SW_LIMB}
            strokeLinecap="round"
            opacity={0.6}
          />
          <line
            x1={kneeBX}
            y1={kneeBY}
            x2={footBX}
            y2={footBY}
            stroke={C_BACK}
            strokeWidth={SW_LIMB}
            strokeLinecap="round"
            opacity={0.6}
          />

          {/* Back Arm (Left Arm) - Rendered behind, dimmed */}
          <line
            x1={leanSX}
            y1={SY}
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

          {/* Torso */}
          <line
            x1={leanSX}
            y1={SY}
            x2={leanHX}
            y2={HY}
            stroke={C_BODY}
            strokeWidth={SW_TORSO}
            strokeLinecap="round"
          />

          {/* Head */}
          <circle cx={leanSX} cy={SY - HEAD_R - 4} r={HEAD_R} fill={C_BODY} />

          {/* Front Leg (Right Leg) - Rendered in front, full opacity */}
          <line
            x1={leanHX}
            y1={HY}
            x2={kneeAX}
            y2={kneeAY}
            stroke={C_BODY}
            strokeWidth={SW_LIMB}
            strokeLinecap="round"
          />
          <line
            x1={kneeAX}
            y1={kneeAY}
            x2={footAX}
            y2={footAY}
            stroke={C_BODY}
            strokeWidth={SW_LIMB}
            strokeLinecap="round"
          />

          {/* Front Arm (Right Arm) - Rendered in front, full opacity */}
          <line
            x1={leanSX}
            y1={SY}
            x2={elbowAX}
            y2={elbowAY}
            stroke={C_BODY}
            strokeWidth={SW_ARM}
            strokeLinecap="round"
          />
          <line
            x1={elbowAX}
            y1={elbowAY}
            x2={handAX}
            y2={handAY}
            stroke={C_BODY}
            strokeWidth={SW_ARM}
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
};
