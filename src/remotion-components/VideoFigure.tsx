import React from "react";
import { OffthreadVideo, useVideoConfig, staticFile, Loop } from "remotion";

export const VideoFigure: React.FC<{
  src: string;
  bpm: number;
  beatsPerRep: number;
  sourceRepDurationInSeconds: number; 
  startOffsetFrames?: number;
  top?: string | number;
  sourceVideoDurationInSeconds?: number;
}> = ({ src, bpm, beatsPerRep, sourceRepDurationInSeconds, startOffsetFrames = 0, top = "10%", sourceVideoDurationInSeconds }) => {
  const { fps } = useVideoConfig();

  // 1. Calculate how long the HUD expects a rep to take
  const beatDurationSeconds = 60 / bpm;
  const expectedRepDurationSeconds = beatDurationSeconds * beatsPerRep;
  
  // 2. Determine the time-warp multiplier
  const playbackRate = sourceRepDurationInSeconds / expectedRepDurationSeconds;

  // 3. Determine loop duration
  const loopDuration = sourceVideoDurationInSeconds ? Math.round((sourceVideoDurationInSeconds * fps) / playbackRate) : undefined;

  const videoElement = (
    <OffthreadVideo 
      src={staticFile(src)} 
      playbackRate={playbackRate}
      startFrom={startOffsetFrames}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
      }}
    />
  );

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top,
        transform: "translateX(-50%)",
        width: "100%",
        height: "100%",
        zIndex: 4,
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
      }}
    >
      {loopDuration ? (
        <Loop durationInFrames={loopDuration}>
          {videoElement}
        </Loop>
      ) : (
        videoElement
      )}
      
      {/* Glass Blur Edge Fade Overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "radial-gradient(circle, transparent 40%, rgba(10, 10, 10, 0.8) 100%)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          WebkitMaskImage: "radial-gradient(circle, transparent 40%, black 90%)",
          maskImage: "radial-gradient(circle, transparent 40%, black 90%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
