import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { PushupFigure } from "./remotion-components/PushupFigure";
import { Background } from "./remotion-components/Background";
import { WalkingFigure } from "./remotion-components/WalkingFigure";
import { RunningFigure } from "./remotion-components/RunningFigure";
import { PullupFigure } from "./remotion-components/PullupFigure";
import { SitupFigure } from "./remotion-components/SitupFigure";
import { JumpropeFigure } from "./remotion-components/JumpropeFigure";
import { DipsFigure } from "./remotion-components/DipsFigure";
import { BurpeeFigure } from "./remotion-components/BurpeeFigure";
import type { BurpeeVariant } from "./remotion-components/BurpeeFigure";
import { Metronome } from "./remotion-components/Metronome";
import { PreviewOverlay } from "./remotion-components/PreviewOverlay";

// ─── Base Components with Metronomes & HUD Overlays ─────────────────────────

export const SitupAnimation: React.FC<{ bpm?: number }> = ({ bpm = 85 }) => {
  const { durationInFrames } = useVideoConfig();
  const intensity = bpm <= 85 ? "LOW" : bpm <= 100 ? "MID" : "HIGH";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      <SitupFigure startFrame={0} bpm={bpm} top="15%" />
      <Metronome bpm={bpm} durationInFrames={durationInFrames} />
      <PreviewOverlay title="ABS / SIT-UPS" bpm={bpm} intensity={intensity} repsToBeat="1-4" />
    </AbsoluteFill>
  );
};

export const PullupAnimation: React.FC<{ bpm?: number }> = ({ bpm = 90 }) => {
  const { durationInFrames } = useVideoConfig();
  const intensity = bpm <= 90 ? "LOW" : bpm <= 100 ? "MID" : "HIGH";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      <PullupFigure startFrame={0} bpm={bpm} top="15%" />
      <Metronome bpm={bpm} durationInFrames={durationInFrames} />
      <PreviewOverlay title="PULL-UPS" bpm={bpm} intensity={intensity} repsToBeat="1-4" />
    </AbsoluteFill>
  );
};

export const PushupAnimation: React.FC<{ bpm?: number; beatsPerRep?: 2 | 4 }> = ({ bpm = 120, beatsPerRep = 4 }) => {
  const { durationInFrames } = useVideoConfig();
  const intensity = bpm <= 120 ? "LOW" : bpm <= 135 ? "MID" : "HIGH";
  const repsToBeat = beatsPerRep === 2 ? "1-2" : "1-4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      <PushupFigure startFrame={0} bpm={bpm} beatsPerRep={beatsPerRep} top="15%" />
      <Metronome bpm={bpm} durationInFrames={durationInFrames} beatsPerRep={beatsPerRep} />
      <PreviewOverlay title="PUSH-UPS" bpm={bpm} intensity={intensity} repsToBeat={repsToBeat} />
    </AbsoluteFill>
  );
};

export const DipsAnimation: React.FC<{ bpm?: number }> = ({ bpm = 70 }) => {
  const { durationInFrames } = useVideoConfig();
  const intensity = bpm <= 70 ? "LOW" : bpm <= 85 ? "MID" : "HIGH";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      <DipsFigure startFrame={0} bpm={bpm} top="15%" />
      <Metronome bpm={bpm} durationInFrames={durationInFrames} beatsPerRep={2} />
      <PreviewOverlay title="DIPS" bpm={bpm} intensity={intensity} repsToBeat="1-2" />
    </AbsoluteFill>
  );
};

export const BurpeeAnimation: React.FC<{ bpm?: number; title?: string; intensity?: "LOW" | "MID" | "HIGH"; variant?: BurpeeVariant }> = ({ 
  bpm = 100, 
  title = "BURPEES", 
  intensity = "MID",
  variant = "FULL"
}) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      <BurpeeFigure startFrame={0} bpm={bpm} top="13%" variant={variant} />
      <Metronome bpm={bpm} durationInFrames={durationInFrames} beatsPerRep={8} />
      <PreviewOverlay title={title} bpm={bpm} intensity={intensity} repsToBeat="1-8" />
    </AbsoluteFill>
  );
};

export const RunningAnimation: React.FC<{ bpm: number; beatsPerRep?: 1 | 2 }> = ({ bpm, beatsPerRep = 1 }) => {
  const { durationInFrames } = useVideoConfig();
  let intensity: "LOW" | "MID" | "HIGH" = "LOW";
  if (bpm >= 130) intensity = "MID";
  if (bpm >= 150) intensity = "HIGH";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      <RunningFigure startFrame={0} bpm={bpm} top="15%" />
      <Metronome bpm={bpm} durationInFrames={durationInFrames} beatsPerRep={beatsPerRep} />
      <PreviewOverlay title="RUNNING" bpm={bpm} intensity={intensity} repsToBeat={beatsPerRep === 1 ? "1-1" : "1-2"} />
    </AbsoluteFill>
  );
};

export const WalkingAnimation: React.FC<{ bpm?: number }> = ({ bpm = 80 }) => {
  const { durationInFrames } = useVideoConfig();
  const intensity = bpm <= 80 ? "LOW" : bpm <= 95 ? "MID" : "HIGH";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      <WalkingFigure startFrame={0} bpm={bpm} top="15%" />
      <Metronome bpm={bpm} durationInFrames={durationInFrames} beatsPerRep={1} />
      <PreviewOverlay title="WALKING" bpm={bpm} intensity={intensity} repsToBeat="1-1" />
    </AbsoluteFill>
  );
};

export const JumpropeAnimation: React.FC<{ bpm?: number }> = ({ bpm = 110 }) => {
  const { durationInFrames } = useVideoConfig();
  const intensity = bpm <= 110 ? "LOW" : bpm <= 130 ? "MID" : "HIGH";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      <JumpropeFigure startFrame={0} bpm={bpm} top="15%" />
      <Metronome bpm={bpm} durationInFrames={durationInFrames} beatsPerRep={1} />
      <PreviewOverlay title="JUMPROPE" bpm={bpm} intensity={intensity} repsToBeat="1-1" />
    </AbsoluteFill>
  );
};
