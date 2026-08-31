import React from "react";
import { AbsoluteFill } from "remotion";

const grainSvg = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .25 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>`;

export const Background: React.FC = () => {
  return (
    <>
      {/* grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)
          `,
          backgroundSize: "72px 72px",
        }}
      />
      {/* grain */}
      <AbsoluteFill
        style={{
          backgroundImage: `url("${grainSvg}")`,
          opacity: 0.35,
          mixBlendMode: "overlay",
        }}
      />
    </>
  );
};
