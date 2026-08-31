import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const BpmPulse: React.FC<{ bpm: number }> = ({ bpm }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beatFrames = fps * (60 / bpm);
  const beatProgress = (frame % beatFrames) / beatFrames;

  const scale = interpolate(beatProgress, [0, 0.5, 1], [1, 1.6, 1]);
  const opacity = interpolate(beatProgress, [0, 0.5, 1], [1, 0.4, 1]);

  return (
    <div
      style={{
        position: "absolute",
        top: 42,
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        alignItems: "center",
        gap: 16,
        fontSize: 16,
        letterSpacing: "0.25em",
        textTransform: "uppercase",
        color: "#777",
        fontFamily: "JetBrains Mono, monospace",
        zIndex: 6,
        whiteSpace: "nowrap",
      }}
    >
      <span>BEAT</span>
      <span
        style={{
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: "#ff2e2e",
          transform: `scale(${scale})`,
          opacity,
          display: "inline-block",
        }}
      />
      <span>{bpm} BPM</span>
    </div>
  );
};
