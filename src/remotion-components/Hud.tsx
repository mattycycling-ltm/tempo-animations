import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

const fmt = (s: number) => {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
};

type WorkoutType = "abs" | "pushups" | "spincycle" | "pullups" | "dips" | "burpees" | "running" | "walking" | "jumprope";

const HUD_LABELS: Record<WorkoutType, string> = {
  abs: "ABS 01",
  pushups: "PUSH UPS 01",
  spincycle: "SPIN CYCLE 01",
  pullups: "PULL UPS 01",
  dips: "DIPS 01",
  burpees: "BURPEES 01",
  running: "RUNNING 01",
  walking: "WALKING 01",
  jumprope: "JUMP ROPE 01",
};

export const Hud: React.FC<{
  bpm: number;
  intensity: "low" | "mid" | "high";
  workoutType?: WorkoutType;
}> = ({ bpm, intensity, workoutType = "abs" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = frame / fps;

  // Blinking REC dot — once per second
  const blink = Math.floor(elapsed * 2) % 2 === 0 ? 1 : 0.2;

  return (
    <AbsoluteFill
      style={{
        padding: "42px 60px",
        pointerEvents: "none",
        fontFamily: "JetBrains Mono, monospace",
        zIndex: 5,
      }}
    >
      {/* Top bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 18,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "#777",
        }}
      >
        <div>
          <span
            style={{
              display: "inline-block",
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#ff2e2e",
              marginRight: 12,
              opacity: blink,
            }}
          />
          REC · {HUD_LABELS[workoutType]}
        </div>
        <div>{fmt(elapsed)}</div>
      </div>

      {/* Bottom bar */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 60,
          right: 60,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          fontSize: 16,
          letterSpacing: "0.25em",
          textTransform: "uppercase",
          color: "#777",
        }}
      >
        <div style={{ border: "1px solid #333", padding: "10px 16px" }}>
          PLAYLIST · {intensity.toUpperCase()} INTENSITY
        </div>
        <div
          style={{
            border: "1px solid #ff2e2e",
            color: "#ff2e2e",
            padding: "10px 16px",
          }}
        >
          {bpm} BPM
        </div>
      </div>
    </AbsoluteFill>
  );
};
