import React from "react";
import { interpolate, useCurrentFrame, AbsoluteFill } from "remotion";

export const FadeIn: React.FC<{
  children: React.ReactNode;
  duration?: number;
  style?: React.CSSProperties;
}> = ({ children, duration = 12, style }) => {
  const frame = useCurrentFrame();
  const opacity = duration > 0
    ? interpolate(frame, [0, duration], [0, 1], { extrapolateRight: "clamp" })
    : 1;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
