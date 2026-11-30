import React from "react";
import { Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import {
  C_BODY,
  C_BACK,
  SW_TORSO,
  SW_LIMB,
  SW_ARM,
  FIGURE_WIDTH,
  useFigureTheme,
} from "./figureConstants";
import { glideMotion } from "./beatMotion";

export const SitupFigure: React.FC<{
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

  // Offset animation from startFrame
  const frameInRep = Math.max(0, frame - startFrame) % repFrames;
  const progress = frameInRep / repFrames;

  // Sit-up on the beat count, 1-2 down, 3-4 up: sitting up as count 1
  // lights, one smooth glide down that reaches the floor while count 2 is
  // still lit. Then a quicker glide up from count 3, back at the starting
  // point (sitting up) halfway through count 4, and waiting there so count 1
  // starts the next move down from the start. Never a stop halfway.
  // -64 is lying back with the back flat on the floor, 30 is sitting up.
  const rotation = glideMotion(progress, [30, -64, 30], [0.875, 0.75]);

  // Head lag: continuously fluid with the body
  const headLag = interpolate(
    progress,
    [0, 0.25, 0.5, 0.75, 1],
    [0, 15, 0, -15, 0], 
    { easing: Easing.inOut(Easing.sin) }
  );

  // Arm flare: elbows pull back continuously as they rise
  const armFlare = interpolate(
    progress, 
    [0, 0.5, 1], 
    [0, -10, 0],
    { easing: Easing.inOut(Easing.sin) }
  );

  // Glow peaks briefly when the rep is completed (sitting up again)
  const bodyColor = interpolateColors(
    progress,
    [0, 0.05, 0.95, 1],
    [theme.glow, C_BODY, C_BODY, theme.glow]
  );
  
  const glowAmount = interpolate(progress, [0, 0.05, 0.95, 1], [16, 0, 0, 16]);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top,
        transform: "translateX(-50%)",
        width: FIGURE_WIDTH * 1.8,
        zIndex: 4,
      }}
    >
      <svg 
        viewBox="-60 -15 270 200" 
        width="100%" 
        overflow="visible"
        style={{ height: 'auto', filter: `drop-shadow(0 0 ${glowAmount}px ${theme.glow})` }}
      >
        {/* Ground */}
        <line x1="-45" y1="150" x2="170" y2="150" stroke="#333" strokeWidth="2" />

        {/* Back Leg (dimmed, offset slightly for depth) */}
        <path
          d="M44,136 L84,106 L124,136"
          stroke={C_BACK}
          strokeWidth={SW_LIMB}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.6}
        />
        <circle cx="44" cy="136" r={4} fill={C_BACK} opacity={0.6} />

        {/* Front Leg (full opacity) */}
        <path
          d="M40,140 L80,110 L120,140"
          stroke={bodyColor}
          strokeWidth={SW_LIMB}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="140" r="5" fill={theme.accent} />

        {/* Rotating upper body group */}
        <g
          style={{
            transformOrigin: "40px 140px",
            transform: `rotate(${rotation}deg)`,
          }}
        >
          {/* Back arm (hands guarding face, dimmed) */}
          <line
            x1="20"
            y1="95"
            x2={36 + armFlare}
            y2="100"
            stroke={C_BACK}
            strokeWidth={SW_ARM}
            strokeLinecap="round"
            opacity={0.6}
          />
          <line
            x1={36 + armFlare}
            y1="100"
            x2="23"
            y2="85"
            stroke={C_BACK}
            strokeWidth={SW_ARM}
            strokeLinecap="round"
            opacity={0.6}
          />
          <circle cx="23" cy="85" r="4" fill={C_BACK} opacity={0.6} />

          {/* Torso */}
          <line
            x1="40"
            y1="140"
            x2="20"
            y2="95"
            stroke={bodyColor}
            strokeWidth={SW_TORSO}
            strokeLinecap="round"
          />

          {/* Head with Lag */}
          <g style={{ transformOrigin: "20px 95px", transform: `rotate(${headLag}deg)` }}>
            <circle cx="15" cy="85" r="13" fill={bodyColor} />
          </g>

          {/* Front arm (hands guarding face, red hand dot, full opacity) */}
          <line
            x1="20"
            y1="95"
            x2={38 + armFlare}
            y2="102"
            stroke={bodyColor}
            strokeWidth={SW_ARM}
            strokeLinecap="round"
          />
          <line
            x1={38 + armFlare}
            y1="102"
            x2="25"
            y2="87"
            stroke={bodyColor}
            strokeWidth={SW_ARM}
            strokeLinecap="round"
          />
          <circle cx="25" cy="87" r="4" fill={theme.accent} />
        </g>
      </svg>
    </div>
  );
};
