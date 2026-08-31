import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

interface PreviewOverlayProps {
  title: string;
  bpm: number;
  intensity: "LOW" | "MID" | "HIGH";
  repsToBeat: string;
}

const intensityColors = {
  LOW: "#3b82f6",  // Blue
  MID: "#f97316",  // Orange
  HIGH: "#ef4444", // Red
};

export const PreviewOverlay: React.FC<PreviewOverlayProps> = ({
  title,
  bpm,
  intensity,
  repsToBeat,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intensityColor = intensityColors[intensity];

  // Parse reps count from cadence string (e.g. "1-8" -> 8, "1-4" -> 4, "1-2" -> 2, "1-1" -> 1)
  const repsCount = repsToBeat === "1-8" ? 8 : repsToBeat === "1-4" ? 4 : repsToBeat === "1-2" ? 2 : 1;

  const beatFrames = fps * (60 / bpm);
  const repFrames = beatFrames * repsCount;
  const progress = Math.max(0, frame) % repFrames;
  const currentBeatIndex = Math.floor(progress / beatFrames);

  // Determine exercise movement phase
  const workout = title.toUpperCase();
  let phaseText = "⏱️ CONTINUOUS";
  let phaseColor = "rgba(255, 255, 255, 0.5)";

  if (workout.includes("PUSH-UPS") || workout.includes("SIT-UPS")) {
    if (repsCount === 4) {
      if (currentBeatIndex < 2) {
        phaseText = "↓ DOWN (ECCENTRIC)";
        phaseColor = "#3b82f6"; // blue
      } else {
        phaseText = "↑ UP (CONCENTRIC)";
        phaseColor = "#10b981"; // green
      }
    } else if (repsCount === 2) {
      if (currentBeatIndex === 0) {
        phaseText = "↓ DOWN (ECCENTRIC)";
        phaseColor = "#3b82f6";
      } else {
        phaseText = "↑ UP (CONCENTRIC)";
        phaseColor = "#10b981";
      }
    }
  } else if (workout.includes("BURPEES")) {
    if (currentBeatIndex < 2) {
      phaseText = "↓ SQUAT / KICK";
      phaseColor = "#3b82f6";
    } else if (currentBeatIndex < 6) {
      if (workout.includes("SIMPLE") || workout.includes("MODERATE")) {
        phaseText = "⏸️ HOLD PLANK";
        phaseColor = "#eab308"; // yellow
      } else {
        if (currentBeatIndex < 4) {
          phaseText = "↓ PUSH-UP (DOWN)";
          phaseColor = "#ef4444";
        } else {
          phaseText = "↑ PUSH-UP (UP)";
          phaseColor = "#10b981";
        }
      }
    } else {
      if (workout.includes("SIMPLE")) {
        phaseText = "↑ STAND UP";
        phaseColor = "#10b981";
      } else {
        phaseText = "⚡ JUMP";
        phaseColor = "#f97316";
      }
    }
  } else if (workout.includes("PULL-UPS")) {
    if (currentBeatIndex < 2) {
      phaseText = "↑ UP (CONCENTRIC)";
      phaseColor = "#10b981";
    } else {
      phaseText = "↓ DOWN (ECCENTRIC)";
      phaseColor = "#3b82f6";
    }
  } else if (workout.includes("RUNNING") || workout.includes("WALKING")) {
    if (repsCount === 2) {
      if (currentBeatIndex === 0) {
        phaseText = "👟 RIGHT STRIKE";
        phaseColor = "#00ffcc";
      } else {
        phaseText = "👟 LEFT STRIKE";
        phaseColor = "#3b82f6";
      }
    }
  } else if (workout.includes("DIPS")) {
    if (currentBeatIndex === 0) {
      phaseText = "↓ DOWN (ECCENTRIC)";
      phaseColor = "#3b82f6";
    } else {
      phaseText = "↑ UP (CONCENTRIC)";
      phaseColor = "#10b981";
    }
  }

  const renderBeatTracker = () => {
    if (repsCount === 1) {
      const isPulse = (frame % beatFrames) < 6;
      return (
        <div
          style={{
            width: "100%",
            height: "240px",
            borderRadius: "32px",
            backgroundColor: "rgba(255, 255, 255, 0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: isPulse ? "0 0 60px rgba(0, 255, 204, 0.25)" : "none",
            border: `4px solid ${isPulse ? "rgba(0, 255, 204, 0.6)" : "rgba(255, 255, 255, 0.08)"}`,
            transition: "all 0.1s ease-out",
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
          gridTemplateColumns: repsCount > 4 ? "repeat(4, 1fr)" : `repeat(${repsCount}, 1fr)`,
          gap: "24px",
          width: "100%",
          height: repsCount > 4 ? "360px" : "240px",
        }}
      >
        {Array.from({ length: repsCount }).map((_, idx) => {
          const isActive = idx === currentBeatIndex;
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                borderRadius: "32px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "80px", // MASSIVE numbers
                fontWeight: 900,
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                color: isActive ? "#00ffcc" : "rgba(255, 255, 255, 0.2)",
                boxShadow: isActive ? "inset 0 0 40px rgba(0, 255, 204, 0.15), 0 0 40px rgba(0, 255, 204, 0.15)" : "none",
                transform: isActive ? "scale(1.02)" : "scale(1)",
                border: `4px solid ${isActive ? "rgba(0, 255, 204, 0.6)" : "rgba(255, 255, 255, 0.08)"}`,
                textShadow: isActive ? "0 0 32px rgba(0, 255, 204, 0.8)" : "none",
                transition: "all 0.1s ease-out",
              }}
            >
              {idx + 1}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "50%", // 960px tall
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between", // Spread out title, metrics, and beats
        padding: "64px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#ffffff",
        zIndex: 10,
        pointerEvents: "none",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        background:
          "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(10,10,10,0.85) 15%, rgba(10,10,10,0.95) 100%)",
      }}
    >
      {/* Separator glow line */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "8%",
          right: "8%",
          height: "2px",
          background:
            "linear-gradient(90deg, transparent, rgba(0,255,204,0.35), rgba(0,255,204,0.65), rgba(0,255,204,0.35), transparent)",
          boxShadow: "0 0 16px rgba(0,255,204,0.2)",
        }}
      />

      {/* Top Zone: Premium Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%" }}>
        
        {/* Left Side: Accent Line & Title */}
        <div style={{ display: "flex", alignItems: "stretch", gap: "24px" }}>
          
          {/* Glowing Vertical Accent Line */}
        <div
          style={{
            width: "8px",
            borderRadius: "4px",
            background: "linear-gradient(180deg, #00ffcc 0%, rgba(0,255,204,0.1) 100%)",
            boxShadow: "0 0 20px rgba(0,255,204,0.5)",
          }}
        />

        {/* Text Stack */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          
          {/* Tracking Prefix */}
          <div
            style={{
              fontSize: "28px",
              fontWeight: 800,
              color: "rgba(0, 255, 204, 0.8)",
              textTransform: "uppercase",
              letterSpacing: "6px",
              marginBottom: "12px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div style={{ width: "14px", height: "14px", backgroundColor: "#00ffcc", borderRadius: "50%", boxShadow: "0 0 12px #00ffcc" }} />
            {repsCount > 1 ? `BEAT ${currentBeatIndex + 1} OF ${repsCount}` : "CONTINUOUS PACE"}
          </div>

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
            {title}
          </h1>
        </div>
        </div>

        {/* Right Side: Intensity Badge */}
        <div style={{ paddingTop: "8px" }}>
          <span
            style={{
              fontSize: "48px",
              fontWeight: 900,
              color: "#ffffff",
              backgroundColor: intensityColor,
              padding: "16px 48px",
              borderRadius: "48px",
              letterSpacing: "2px",
              display: "inline-block",
              boxShadow: `0 8px 32px ${intensityColor}50`,
            }}
          >
            {intensity}
          </span>
        </div>

      </div>

      {/* Middle Zone: Metrics Grid */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        
        {/* Left: Hero BPM */}
        <div>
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

        {/* Right: Phase Text */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-end", textAlign: "right" }}>
          <div
            style={{
              fontSize: "40px",
              fontWeight: 800,
              color: phaseColor,
              padding: "16px 40px",
              borderRadius: "48px",
              border: `2px solid ${phaseColor}80`,
              backgroundColor: `${phaseColor}10`,
              boxShadow: `inset 0 0 16px ${phaseColor}20, 0 8px 32px ${phaseColor}20`,
              textShadow: `0 0 20px ${phaseColor}40`,
            }}
          >
            {phaseText}
          </div>
        </div>

      </div>

      {/* Bottom Zone: Massive Beat Tracker */}
      <div style={{ width: "100%" }}>
        {renderBeatTracker()}
      </div>

    </div>
  );
};
