import React from "react";
import { Easing, useCurrentFrame, useVideoConfig } from "remotion";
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
  SW_TORSO,
  SW_LIMB,
  SW_ARM,
  C_BODY,
  C_BACK,
  useFigureTheme,
} from "./figureConstants";

const rad = (d: number) => (d * Math.PI) / 180;

export const JumpropeFigure: React.FC<{
  startFrame: number;
  bpm: number;
  top?: string | number;
}> = ({ startFrame, bpm, top = "10%" }) => {
  const frame = useCurrentFrame();
  const theme = useFigureTheme();
  const { fps } = useVideoConfig();

  // 1 jump cycle = 1 beat (standard jump rope tempo)
  const beatFrames = fps * (60 / bpm);
  const cycleFrames = beatFrames;
  const progress = (Math.max(0, frame - startFrame) % cycleFrames) / cycleFrames;

  // Jump physics:
  // Pre-jump bend: progress 0.0 -> 0.15
  // Air time: progress 0.15 -> 0.85 (peak at 0.5)
  // Landing/absorb: progress 0.85 -> 1.0
  let bodyY = 0;
  let thighAngle = 0;
  let kneeAngle = 0;

  if (progress >= 0.15 && progress <= 0.85) {
    const t = (progress - 0.15) / 0.70;
    const jumpHeight = 24; // height of jump in pixels
    bodyY = -jumpHeight * Math.sin(t * Math.PI);
    
    // In the air, bend knees backward slightly to clear the rope dynamically
    const airProgress = Math.sin(t * Math.PI);
    thighAngle = 8 * airProgress;
    kneeAngle = 22 * airProgress;
  } else {
    let groundProgress = 0;
    if (progress < 0.15) {
      const t = progress / 0.15;
      groundProgress = 1 - Easing.inOut(Easing.quad)(t);
    } else {
      const t = (progress - 0.85) / 0.15;
      groundProgress = Easing.inOut(Easing.quad)(t);
    }
    // Landing/prep bend (knees forward, hips down)
    thighAngle = 12 * groundProgress;
    kneeAngle = 24 * groundProgress;
  }

  // Core coordinates (with vertical jump movement)
  const curHX = HX;
  const curHY = HY + bodyY;
  const curSX = SX;
  const curSY = SY + bodyY;

  // Front Leg (Right Leg)
  const kneeAX = curHX + THIGH * Math.sin(rad(thighAngle));
  const kneeAY = curHY + THIGH * Math.cos(rad(thighAngle));
  const footAX = kneeAX + SHIN * Math.sin(rad(thighAngle - kneeAngle));
  const footAY = kneeAY + SHIN * Math.cos(rad(thighAngle - kneeAngle));

  // Back Leg (Left Leg) - offset slightly for depth
  const kneeBX = (curHX - 4) + THIGH * Math.sin(rad(thighAngle));
  const kneeBY = (curHY - 4) + THIGH * Math.cos(rad(thighAngle));
  const footBX = kneeBX + SHIN * Math.sin(rad(thighAngle - kneeAngle));
  const footBY = kneeBY + SHIN * Math.cos(rad(thighAngle - kneeAngle));

  // Wrist/hand rotation (creates the rope spin)
  // The rope spins 360 degrees per cycle
  const ropeAngle = progress * 2 * Math.PI - Math.PI / 2;
  const handAngle = ropeAngle + Math.PI; // offset wrist position slightly for torque

  // Front Arm (Right Arm)
  const elbowAX = curSX - 12;
  const elbowAY = curSY + 30;
  const handAX = elbowAX + 15 + 4 * Math.cos(handAngle);
  const handAY = elbowAY + 4 + 4 * Math.sin(handAngle);

  // Back Arm (Left Arm) - offset slightly for depth
  const elbowBX = curSX - 16;
  const elbowBY = curSY + 26;
  const handBX = elbowBX + 15 + 4 * Math.cos(handAngle);
  const handBY = elbowBY + 4 + 4 * Math.sin(handAngle);

  // Rope bezier calculations
  // Loop parameters (radius of rotation)
  const Rx = 76;
  const Ry = 115;
  const handCenterX = (handAX + handBX) / 2;
  const handCenterY = (handAY + handBY) / 2;

  // Peak of the rope
  const ropeX = handCenterX + Rx * Math.cos(ropeAngle);
  const ropeY = handCenterY + Ry * Math.sin(ropeAngle);

  // Perpendicular tangent vector at rope peak for control points
  const tx = -Rx * Math.sin(ropeAngle);
  const ty = Ry * Math.cos(ropeAngle);

  const cpRope1X = ropeX - 0.28 * tx;
  const cpRope1Y = ropeY - 0.28 * ty;
  const cpRope2X = ropeX + 0.28 * tx;
  const cpRope2Y = ropeY + 0.28 * ty;

  // Hand control points
  const cpHandAX = handAX + 0.45 * Rx * Math.cos(ropeAngle - Math.PI / 3);
  const cpHandAY = handAY + 0.45 * Ry * Math.sin(ropeAngle - Math.PI / 3);
  const cpHandBX = handBX + 0.45 * Rx * Math.cos(ropeAngle + Math.PI / 3);
  const cpHandBY = handBY + 0.45 * Ry * Math.sin(ropeAngle + Math.PI / 3);

  // Draw rope in front or behind body based on rotation hemisphere
  const isRopeFront = Math.sin(ropeAngle) > 0;

  const ropeElement = (
    <path
      d={`M ${handAX} ${handAY} 
          C ${cpHandAX} ${cpHandAY}, ${cpRope1X} ${cpRope1Y}, ${ropeX} ${ropeY} 
          C ${cpRope2X} ${cpRope2Y}, ${cpHandBX} ${cpHandBY}, ${handBX} ${handBY}`}
      fill="none"
      stroke={theme.accent}
      strokeWidth="3.5"
      strokeLinecap="round"
      opacity={0.9}
    />
  );

  const GROUND_Y = 212;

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

        {/* Rope behind the body */}
        {!isRopeFront && ropeElement}

        {/* Back Leg (dimmed) */}
        <line
          x1={curHX - 4}
          y1={curHY - 4}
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

        {/* Back Arm (dimmed) */}
        <line
          x1={curSX - 4}
          y1={curSY - 4}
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
          x1={curSX}
          y1={curSY}
          x2={curHX}
          y2={curHY}
          stroke={C_BODY}
          strokeWidth={SW_TORSO}
          strokeLinecap="round"
        />

        {/* Head */}
        <circle cx={curSX} cy={curSY - HEAD_R - 4} r={HEAD_R} fill={C_BODY} />

        {/* Front Leg */}
        <line
          x1={curHX}
          y1={curHY}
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

        {/* Front Arm */}
        <line
          x1={curSX}
          y1={curSY}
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

        {/* Hands highlights */}
        <circle cx={handAX} cy={handAY} r="4" fill={C_BODY} />

        {/* Rope in front of the body */}
        {isRopeFront && ropeElement}
      </svg>
    </div>
  );
};
