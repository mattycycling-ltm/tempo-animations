import React from "react";
import { useCurrentFrame } from "remotion";

export const Timeline: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const pct = Math.min(100, (frame / totalFrames) * 100);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 4,
        background: "#1a1a1a",
        zIndex: 7,
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${pct}%`,
          background: "#ff2e2e",
        }}
      />
    </div>
  );
};
