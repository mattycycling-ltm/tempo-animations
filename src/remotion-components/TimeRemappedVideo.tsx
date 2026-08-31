import React from "react";
import { OffthreadVideo, Sequence, useVideoConfig, staticFile, Loop } from "remotion";

export const TimeRemappedVideo: React.FC<{
  src: string;
  bpm: number;
  beatsPerRep: number; // usually 4
  top?: string | number;
}> = ({ src, bpm, beatsPerRep, top = "10%" }) => {
  const { fps } = useVideoConfig();

  // 1. Calculate the exact frame math for the timeline
  const framesPerBeat = Math.round((60 / bpm) * fps); // e.g., 90 bpm -> 20 frames
  const expectedRepDurationFrames = framesPerBeat * beatsPerRep; // e.g., 80 frames

  // 2. Phase 1: Going Up (Beat 1 to Beat 3)
  const upDurationFrames = framesPerBeat * 2; // e.g., 40 frames
  const upSourceFrames = 219 - 185; // 34 frames of raw video
  const upPlaybackRate = upSourceFrames / upDurationFrames; // e.g., 0.85

  // 3. Phase 2: Going Down (Beat 3 to Beat 1)
  const downDurationFrames = framesPerBeat * 2; // e.g., 40 frames
  const downSourceFrames = 255 - 219; // 36 frames of raw video
  const downPlaybackRate = downSourceFrames / downDurationFrames; // e.g., 0.9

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
      <Loop durationInFrames={expectedRepDurationFrames}>
        {/* FIRST SEQUENCE: THE PULL-UP (0 to Beat 3) */}
        <Sequence from={0} durationInFrames={upDurationFrames}>
          <OffthreadVideo 
            src={staticFile(src)} 
            startFrom={185}
            playbackRate={upPlaybackRate}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        </Sequence>

        {/* SECOND SEQUENCE: THE NEGATIVE (Beat 3 to End) */}
        <Sequence from={upDurationFrames} durationInFrames={downDurationFrames}>
          <OffthreadVideo 
            src={staticFile(src)} 
            startFrom={219}
            playbackRate={downPlaybackRate}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        </Sequence>
      </Loop>
      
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
