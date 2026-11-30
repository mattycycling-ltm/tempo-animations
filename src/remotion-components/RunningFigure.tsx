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
  useFigureTheme,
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
  /**
   * Steps per beat: 1 = one foot lands on each beat; 0.5 = one step every
   * two beats (an easier pace); 2 = two quick steps per beat.
   */
  stepsPerBeat?: 0.5 | 1 | 2;
  /** Flash each foot as it lands, so every step is easy to see (guide page). */
  showSteps?: boolean;
  top?: string | number;
}> = ({ startFrame, bpm, stepsPerBeat = 1, showSteps = false, top = "10%" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useFigureTheme();

  // 1 running stride cycle = 2 steps = 2 beats (4 beats at one step every two
  // beats, 1 beat at two steps per beat)
  const beatFrames = fps * (60 / bpm);
  const cycleFrames = (beatFrames * 2) / stepsPerBeat;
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
  // With showSteps (guide page), the stride is shifted so each foot is
  // planted exactly on its count: in this gait a foot meets the ground at
  // about 0.1 of its own cycle, so the left (back) leg plants at progress 0
  // (on the beat) and the right (front) leg at 0.5. YouTube renders keep
  // the original timing.
  const pA = showSteps ? (progress + 0.6) % 1 : progress;
  const pB = (pA + 0.5) % 1;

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

  // Step flash: the left leg (B, back) plants at progress 0, on the beat; the
  // right leg (A, front) at 0.5. Each landing lights the foot and sends a
  // small ripple along the ground, fading over a third of a step.
  const FLASH = 0.16; // share of the stride cycle (a step is half of it)
  const flashB = showSteps ? interpolate(progress, [0, FLASH], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const flashA = showSteps && progress >= 0.5 ? interpolate(progress, [0.5, 0.5 + FLASH], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const landA = { x: footAX, y: footAY + bounce };
  const landB = { x: footBX, y: footBY + bounce };
  const stepFlash = (f: number, at: { x: number; y: number }, key: string) =>
    f > 0 ? (
      <g key={key}>
        <ellipse cx={at.x} cy={GROUND_Y} rx={8 + 14 * (1 - f)} ry={2.5 + 2 * (1 - f)} fill="none" stroke={theme.accent} strokeWidth={2} opacity={0.8 * f} />
        <circle cx={at.x} cy={at.y} r={7} fill={theme.accent} opacity={f} style={{ filter: `drop-shadow(0 0 ${6 * f}px ${theme.glow})` }} />
      </g>
    ) : null;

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

        {/* Step flashes (guide only): behind the body so the legs stay clear */}
        {stepFlash(flashB, landB, "b")}
        {stepFlash(flashA, landA, "a")}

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
