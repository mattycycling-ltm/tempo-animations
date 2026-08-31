import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, Video } from "remotion";

export const AiWorkoutBlock: React.FC<{
  workoutName: string;
  bpm: number;
  beatsPerRep: number;
  introDurationFrames: number;
  workoutDurationFrames: number;
  videoSrc?: string;
  renderFigure?: (isHud: boolean) => React.ReactNode;
}> = ({ workoutName, bpm, beatsPerRep, introDurationFrames, workoutDurationFrames, videoSrc, renderFigure }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 10 seconds intro, then workout video
  const totalDuration = introDurationFrames + workoutDurationFrames;
  
  // Metronome pulsing logic
  const beatFrames = fps * (60 / Math.max(bpm, 1));
  const beatPhase = Math.max(0, Math.min(1, Math.abs(frame % beatFrames) / beatFrames));
  
  // Calculate current beat number (1 to beatsPerRep)
  const currentCount = (Math.floor(frame / beatFrames) % beatsPerRep) + 1;
  
  const pulseScale = interpolate(beatPhase, [0, 0.5, 1], [1, 1.2, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulseOpacity = interpolate(beatPhase, [0, 0.5, 1], [1, 0.5, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderBeatTracker = () => {
    if (beatsPerRep === 1) {
      const isPulse = (frame % beatFrames) < 6;
      return (
        <div
          style={{
            width: "100%",
            height: "180px",
            borderRadius: "32px",
            backgroundColor: "rgba(255, 255, 255, 0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: isPulse ? "0 0 60px rgba(0, 255, 204, 0.25)" : "none",
            border: `4px solid ${isPulse ? "rgba(0, 255, 204, 0.6)" : "rgba(255, 255, 255, 0.08)"}`,
            transition: "all 0.1s ease-out",
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            margin: "64px",
            width: "calc(100% - 128px)", // account for margin on both sides
            zIndex: 10
          }}
        >
          <span
            style={{
              fontSize: "64px",
              fontWeight: 900,
              color: isPulse ? "#00ffcc" : "rgba(255, 255, 255, 0.2)",
              letterSpacing: "4px",
              textTransform: "uppercase",
              textShadow: isPulse ? "0 0 32px rgba(0, 255, 204, 0.8)" : "none",
            }}
          >
            BEAT TICK
          </span>
        </div>
      );
    }

    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${beatsPerRep}, 1fr)`,
          gap: "24px",
          width: "100%",
          padding: "64px",
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 10
        }}
      >
        {Array.from({ length: beatsPerRep }).map((_, idx) => {
          const isActive = idx + 1 === currentCount;
          return (
            <div
              key={idx}
              style={{
                height: beatsPerRep > 4 ? "120px" : "240px",
                borderRadius: "32px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "80px",
                fontWeight: 900,
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                color: isActive ? "#00ffcc" : "rgba(255, 255, 255, 0.2)",
                border: `4px solid ${isActive ? "rgba(0, 255, 204, 0.6)" : "rgba(255, 255, 255, 0.08)"}`,
                transform: isActive ? "scale(1.02)" : "scale(1)",
                transition: "all 0.1s ease-out",
                boxShadow: isActive ? "inset 0 0 40px rgba(0, 255, 204, 0.15), 0 0 40px rgba(0, 255, 204, 0.15)" : "none",
                textShadow: isActive ? "0 0 32px rgba(0, 255, 204, 0.8)" : "none"
              }}
            >
              {idx + 1}
            </div>
          );
        })}
      </div>
    );
  };

  const renderTypography = () => (
    <div style={{ position: "absolute", top: 64, left: 64, zIndex: 10, display: "flex", flexDirection: "column", gap: 32 }}>
      {/* Main Title */}
      <h1
        style={{
          margin: 0,
          fontSize: "80px",
          fontWeight: 950,
          letterSpacing: "4px",
          color: "#ffffff",
          textTransform: "uppercase",
          textShadow: "0 4px 24px rgba(0,0,0,0.8)",
          lineHeight: 1,
        }}
      >
        {workoutName}
      </h1>
      
      {/* Hero BPM */}
      <div
        style={{
          fontSize: "140px",
          fontWeight: 950,
          color: "#ffffff",
          display: "flex",
          alignItems: "baseline",
          gap: "16px",
          lineHeight: "1",
          textShadow: "0 4px 32px rgba(255,255,255,0.1)",
        }}
      >
        {bpm}
        <span
          style={{
            fontSize: "40px",
            color: "rgba(255, 255, 255, 0.45)",
            fontWeight: 700,
          }}
        >
          BPM
        </span>
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "black", color: "white", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      
      {/* 1. THE INTRO */}
      <Sequence durationInFrames={introDurationFrames}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          {/* Background full-screen figure animation */}
          {renderFigure && (
            <div style={{ position: "absolute", width: "100%", height: "100%", opacity: 0.5, zIndex: 0 }}>
               {renderFigure(false)}
            </div>
          )}
        </AbsoluteFill>
      </Sequence>

      {/* 2. THE WORKOUT (AI Video Background) */}
      <Sequence from={introDurationFrames} durationInFrames={workoutDurationFrames}>
        <AbsoluteFill style={{ backgroundColor: "#000" }}>
          {/* Full-screen AI video background */}
          {videoSrc ? (
            <Video
              src={videoSrc}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
              volume={0}
            />
          ) : (
            <AbsoluteFill style={{ backgroundColor: "#111" }} />
          )}
          {/* Dark overlay to keep UI elements readable */}
          <AbsoluteFill style={{ backgroundColor: "rgba(0, 0, 0, 0.45)", zIndex: 1 }} />
        </AbsoluteFill>

        {/* Small HUD Overlay */}
        <AbsoluteFill style={{ padding: 40, pointerEvents: "none" }}>
          {/* Small figure metronome in the corner - NO BOX, FREELY FLOATING */}
          <div
            style={{
              position: "absolute",
              top: 50,
              right: 50,
              width: 300,
              height: 300,
              zIndex: 10,
              display: "flex",
              justifyContent: "center",
              alignItems: "center"
            }}
          >
            {/* Using a square 1080x1080 simulated screen forces all figures to center uniformly based on hudTop="50%" */}
            <div style={{ 
                width: 1080, 
                height: 1080, 
                transform: "scale(0.35)", 
                position: "relative",
                display: "flex",
                justifyContent: "center"
            }}>
              {renderFigure && renderFigure(true)}
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
      
      {/* Global Overlays - Persistent across both sequences */}
      {renderTypography()}
      {renderBeatTracker()}

    </AbsoluteFill>
  );
};
