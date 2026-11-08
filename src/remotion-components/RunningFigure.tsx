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

// Biomechanical model for running gait:
// Returns the thigh and knee angles for a given phase progress p (0 to 1)
const getLegAngles = (p: number) => {
  // Thigh swing: positive is forward/right (high knee lift), negative is backward/left
  const thigh = interpolate(
    p,
    [0, 0.25, 0.5, 0.75, 1],
    [45, 15, -35, -5, 45], // thigh drives higher forward (45) and recovers faster (-5)
    { easing: Easing.inOut(Easing.sin) }
  );

  // Knee angle (relative to thigh): 0 is straight, positive bends backward
  const knee = interpolate(
    p,
    [0, 0.25, 0.5, 0.75, 1],
    [20, 40, 10, 95, 20], // knee bends more at contact (20) and recovery (95)
    { easing: Easing.inOut(Easing.sin) }
  );

  return { thigh, knee };
};

// Returns the upper arm swing angle for a given progress phase p (0 to 1)
const getArmAngle = (p: number) => {
  // Arm swings opposite to leg swing
  return interpolate(
    p,
    [0, 0.5, 1],
    [-35, 35, -35], // swing range increased to 35 for more energy
    { easing: Easing.inOut(Easing.sin) }
  );
};

export const RunningFigure: React.FC<{
  startFrame: number;
  bpm: number;
  top?: string | number;
}> = ({ startFrame, bpm, top = "10%" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1 running stride cycle = 2 beats
  const beatFrames = fps * (60 / bpm);
  const cycleFrames = beatFrames * 2;
  const progress = (Math.max(0, frame - startFrame) % cycleFrames) / cycleFrames;

  // Bounce: reduced from 10px to 5px to eliminate the "galloping cartoon/zombie" feel
  const bounce = interpolate(
    progress,
    [0, 0.25, 0.5, 0.75, 1],
    [0, -5, 0, -5, 0],
    { easing: Easing.inOut(Easing.ease) }
  );

  // Slight forward lean
  const leanSX = SX + 8;
  const leanHX = HX;

  // Phase offset for Leg B/Arm B (180 degrees / half cycle offset)
  const pA = progress;
  const pB = (progress + 0.5) % 1;

  // Leg A (Front/Right Leg)
  const legA = getLegAngles(pA);
  const kneeAX = leanHX + THIGH * Math.sin(rad(legA.thigh));
  const kneeAY = HY + THIGH * Math.cos(rad(legA.thigh));
  const footAX = kneeAX + SHIN * Math.sin(rad(legA.thigh - legA.knee));
  const footAY = kneeAY + SHIN * Math.cos(rad(legA.thigh - legA.knee));

  // Leg B (Back/Left Leg)
  const legB = getLegAngles(pB);
  const kneeBX = leanHX + THIGH * Math.sin(rad(legB.thigh));
  const kneeBY = HY + THIGH * Math.cos(rad(legB.thigh));
  const footBX = kneeBX + SHIN * Math.sin(rad(legB.thigh - legB.knee));
  const footBY = kneeBY + SHIN * Math.cos(rad(legB.thigh - legB.knee));

  // Arm A (Front Arm) - coordinated with Leg A (pumps backward when leg A is forward)
  const armA_ua = getArmAngle(pA);
  const elbowAX = leanSX + UA * Math.sin(rad(armA_ua));
  const elbowAY = SY + UA * Math.cos(rad(armA_ua));
  // Elbow bend is dynamic: tighter/more bent at the back (45 deg) to pull hand back,
  // and more open at the front (95 deg) for a high pump.
  const elbowBendA = interpolate(armA_ua, [-35, 35], [45, 95]);
  const handAX = elbowAX + FA * Math.sin(rad(armA_ua + elbowBendA));
  const handAY = elbowAY + FA * Math.cos(rad(armA_ua + elbowBendA));

  // Arm B (Back Arm) - coordinated with Leg B
  const armB_ua = getArmAngle(pB);
  const elbowBX = leanSX + UA * Math.sin(rad(armB_ua));
  const elbowBY = SY + UA * Math.cos(rad(armB_ua));
  const elbowBendB = interpolate(armB_ua, [-35, 35], [45, 95]);
  const handBX = elbowBX + FA * Math.sin(rad(armB_ua + elbowBendB));
  const handBY = elbowBY + FA * Math.cos(rad(armB_ua + elbowBendB));

  // Ground line Y (foot strikes land perfectly on this line at progress 0 and 0.5)
  const GROUND_Y = 205;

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

        {/* Bouncing runner body */}
        <g transform={`translate(0, ${bounce})`}>
          {/* Back Leg (Left Leg) - Rendered behind torso, dimmed */}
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

          {/* Back Arm (Left Arm) - Rendered behind torso, dimmed */}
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
          {/* Torso (Leans forward) */}
          <line
            x1={leanSX}
            y1={SY}
            x2={leanHX}
            y2={HY}
            stroke={C_BODY}
            strokeWidth={SW_TORSO}
            strokeLinecap="round"
          />

          {/* Head (Shifted with lean) */}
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
