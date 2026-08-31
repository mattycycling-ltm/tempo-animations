import React from "react";
import { OffthreadVideo, Sequence, useVideoConfig, staticFile, Loop } from "remotion";

export const VariableSpeedVideo: React.FC<{
  src: string;
  bpm: number;
  beatsPerRep: number; // usually 4
  top?: string | number;
}> = ({ src, bpm: _bpm, beatsPerRep: _beatsPerRep, top = "10%" }) => {
  const { fps: _fps } = useVideoConfig();

  // 1. Scene Definitions (Frame ranges in the raw 13.53s video)
  // Scene 1: Back view pull-up attempts (Frames 0 to 185)
  const scene1Start = 0;
  const scene1End = 185;
  const scene1RawFrames = scene1End - scene1Start;
  
  // Scene 2: The perfect front-view pull-up (Frames 185 to 255)
  // We want to force this specific scene to match EXACTLY one 4-beat rep (80 frames).
  const scene2Start = 185;
  const scene2End = 255;
  const scene2RawFrames = scene2End - scene2Start;
  
  // Scene 3: The remainder of the video
  const scene3Start = 255;
  const scene3End = 406; // 13.53s * 30fps
  const scene3RawFrames = scene3End - scene3Start;

  // 2. Playback Speeds & Timeline Placement
  // We want Scene 2 to play very fast (e.g. 1.6x) to catch up to the beat perfectly.
  // We will play Scene 1 at a standard 1.25x speed.
  const speed1 = 1.25;
  const speed2 = 1.60;
  const speed3 = 1.75; // Aggressive speed ramp to force the side view pull-up onto the beat!

  // Calculate how many frames each scene will take up on the timeline after speed adjustments
  const timelineDuration1 = Math.round(scene1RawFrames / speed1); // ~148 frames
  const timelineDuration2 = Math.round(scene2RawFrames / speed2); // ~44 frames
  const timelineDuration3 = Math.round(scene3RawFrames / speed3); // ~121 frames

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
      <Loop durationInFrames={timelineDuration1 + timelineDuration2 + timelineDuration3}>
        
        {/* SCENE 1 */}
        <Sequence from={0} durationInFrames={timelineDuration1}>
          <OffthreadVideo 
            src={staticFile(src)} 
            startFrom={scene1Start}
            playbackRate={speed1}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </Sequence>

        {/* SCENE 2: The money shot (Perfectly speed ramped) */}
        <Sequence from={timelineDuration1} durationInFrames={timelineDuration2}>
          <OffthreadVideo 
            src={staticFile(src)} 
            startFrom={scene2Start}
            playbackRate={speed2}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </Sequence>

        {/* SCENE 3 */}
        <Sequence from={timelineDuration1 + timelineDuration2} durationInFrames={timelineDuration3}>
          <OffthreadVideo 
            src={staticFile(src)} 
            startFrom={scene3Start}
            playbackRate={speed3}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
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
