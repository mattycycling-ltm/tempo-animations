import React from "react";
import { interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FIGURE_WIDTH,
  FIGURE_VIEWBOX,
  SX, SY,
  HX, HY,
  HEAD_R,
  THIGH, SHIN,
  SW_LIMB, SW_ARM, SW_TORSO,
  C_BODY, C_BACK,
  useFigureTheme,
} from "./figureConstants";
import { solveIK } from "./kinematics";
import { glideMotion } from "./beatMotion";

export const PullupFigure: React.FC<{
  startFrame: number;
  bpm: number;
  top?: string | number;
}> = ({ startFrame, bpm, top = "10%" }) => {
  const frame = useCurrentFrame();
  const theme = useFigureTheme();
  const { fps } = useVideoConfig();

  // 1 rep = 4 beats
  const beatFrames = fps * (60 / bpm);
  const repFrames  = beatFrames * 4;
  const progress   = (Math.max(0, frame - startFrame) % repFrames) / repFrames;

  // Pull-up on the beat count (Up, Up, Down, Down), starting from a hang.
  // 1-2 up, 3-4 down: one smooth glide up, chin over the bar while count 2
  // is lit, then down to a full hang while count 4 is lit. Never a stop
  // halfway.
  // pull: 0 = hanging, 1 = chin over the bar.
  const pull = glideMotion(progress, [0, 1, 0], 0.875);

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
    [C_BODY, theme.glow, C_BODY]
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
        overflow="visible"
        style={{ height: 'auto', filter: `drop-shadow(0 0 ${glowAmount}px ${theme.glow})` }}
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
        <circle cx="55"  cy="20" r="5" fill={theme.accent} />
        <circle cx="125" cy="20" r="5" fill={theme.accent} />

      </svg>
    </div>
  );
};
