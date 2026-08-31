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
import { VideoFigure } from "./remotion-components/VideoFigure";
import { TimeRemappedVideo } from "./remotion-components/TimeRemappedVideo";
import { VariableSpeedVideo } from "./remotion-components/VariableSpeedVideo";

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

export const PullupAnimationV2: React.FC<{ 
  bpm?: number; 
  videoSrc: string;
  sourceRepDurationInSeconds?: number;
  startOffsetFrames?: number;
  sourceVideoDurationInSeconds?: number;
  useTimeRemapping?: boolean;
  useVariableSpeed?: boolean;
}> = ({ bpm = 90, videoSrc, sourceRepDurationInSeconds = 2.0, startOffsetFrames = 0, sourceVideoDurationInSeconds, useTimeRemapping = false, useVariableSpeed = false }) => {
  const { durationInFrames } = useVideoConfig();
  const intensity = bpm <= 90 ? "LOW" : bpm <= 100 ? "MID" : "HIGH";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      {useVariableSpeed ? (
        <VariableSpeedVideo 
          src={videoSrc}
          bpm={bpm}
          beatsPerRep={4}
          top="-15%"
        />
      ) : useTimeRemapping ? (
        <TimeRemappedVideo 
          src={videoSrc}
          bpm={bpm}
          beatsPerRep={4}
          top="-15%"
        />
      ) : (
        <VideoFigure 
          src={videoSrc}
          bpm={bpm}
          beatsPerRep={4}
          sourceRepDurationInSeconds={sourceRepDurationInSeconds}
          startOffsetFrames={startOffsetFrames}
          sourceVideoDurationInSeconds={sourceVideoDurationInSeconds}
          top="-15%"
        />
      )}
      <Metronome bpm={bpm} durationInFrames={durationInFrames} beatsPerRep={4} />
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

export const PushupAnimationV2: React.FC<{ 
  bpm?: number; 
  beatsPerRep?: 2 | 4;
  videoSrc: string;
  sourceRepDurationInSeconds?: number;
  startOffsetFrames?: number;
}> = ({ bpm = 120, beatsPerRep = 2, videoSrc, sourceRepDurationInSeconds = 1.5, startOffsetFrames = 0 }) => {
  const { durationInFrames } = useVideoConfig();
  const intensity = bpm <= 120 ? "LOW" : bpm <= 135 ? "MID" : "HIGH";
  const repsToBeat = beatsPerRep === 2 ? "1-2" : "1-4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Background />
      <VideoFigure 
        src={videoSrc}
        bpm={bpm}
        beatsPerRep={beatsPerRep}
        sourceRepDurationInSeconds={sourceRepDurationInSeconds}
        startOffsetFrames={startOffsetFrames}
        top="-15%"
      />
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

// ─── 21 Registered BPM Preview Loops ──────────────────────────────────────────

// Abs/Sit-ups
export const SitupAnimation85: React.FC = () => <SitupAnimation bpm={85} />;
export const SitupAnimation100: React.FC = () => <SitupAnimation bpm={100} />;
export const SitupAnimation115: React.FC = () => <SitupAnimation bpm={115} />;

// Pull-ups
export const PullupAnimation90: React.FC = () => <PullupAnimation bpm={90} />;
export const PullupAnimation100: React.FC = () => <PullupAnimation bpm={100} />;
export const PullupAnimation110: React.FC = () => <PullupAnimation bpm={110} />;

export const PullupAnimation90_V2: React.FC = () => <PullupAnimationV2 bpm={90} videoSrc="ai_pullup_90.mov" startOffsetFrames={0} sourceRepDurationInSeconds={4.0} sourceVideoDurationInSeconds={13.53} useVariableSpeed={true} />;

// Push-ups (6 variations for 1-4 and 1-2 cadences)
export const PushupAnimation120_1_4: React.FC = () => <PushupAnimation bpm={120} beatsPerRep={4} />;
export const PushupAnimation120_1_2: React.FC = () => <PushupAnimation bpm={120} beatsPerRep={2} />;
export const PushupAnimation135_1_4: React.FC = () => <PushupAnimation bpm={135} beatsPerRep={4} />;
export const PushupAnimation135_1_2: React.FC = () => <PushupAnimation bpm={135} beatsPerRep={2} />;
export const PushupAnimation150_1_4: React.FC = () => <PushupAnimation bpm={150} beatsPerRep={4} />;
export const PushupAnimation150_1_2: React.FC = () => <PushupAnimation bpm={150} beatsPerRep={2} />;

export const PushupAnimation120_1_2_V2: React.FC = () => <PushupAnimationV2 bpm={120} beatsPerRep={2} videoSrc="ai_pushup_120.mov" startOffsetFrames={0} sourceRepDurationInSeconds={2.0} />;

// Dips
export const DipsAnimation70: React.FC = () => <DipsAnimation bpm={70} />;
export const DipsAnimation85: React.FC = () => <DipsAnimation bpm={85} />;
export const DipsAnimation100: React.FC = () => <DipsAnimation bpm={100} />;

// Simple Burpees (70-90)
export const SimpleBurpeeAnimation70: React.FC = () => <BurpeeAnimation bpm={70} title="SIMPLE BURPEES" intensity="LOW" variant="SIMPLE" />;
export const SimpleBurpeeAnimation80: React.FC = () => <BurpeeAnimation bpm={80} title="SIMPLE BURPEES" intensity="MID" variant="SIMPLE" />;
export const SimpleBurpeeAnimation90: React.FC = () => <BurpeeAnimation bpm={90} title="SIMPLE BURPEES" intensity="HIGH" variant="SIMPLE" />;

// Moderate Burpees (110-130)
export const ModerateBurpeeAnimation110: React.FC = () => <BurpeeAnimation bpm={110} title="MODERATE BURPEES" intensity="LOW" variant="MODERATE" />;
export const ModerateBurpeeAnimation120: React.FC = () => <BurpeeAnimation bpm={120} title="MODERATE BURPEES" intensity="MID" variant="MODERATE" />;
export const ModerateBurpeeAnimation130: React.FC = () => <BurpeeAnimation bpm={130} title="MODERATE BURPEES" intensity="HIGH" variant="MODERATE" />;

// Full Burpees (80-100)
export const FullBurpeeAnimation80: React.FC = () => <BurpeeAnimation bpm={80} title="FULL BURPEES" intensity="LOW" variant="FULL" />;
export const FullBurpeeAnimation90: React.FC = () => <BurpeeAnimation bpm={90} title="FULL BURPEES" intensity="MID" variant="FULL" />;
export const FullBurpeeAnimation100: React.FC = () => <BurpeeAnimation bpm={100} title="FULL BURPEES" intensity="HIGH" variant="FULL" />;

// Running
export const RunningAnimation110_1_1: React.FC = () => <RunningAnimation bpm={110} beatsPerRep={1} />;
export const RunningAnimation110_1_2: React.FC = () => <RunningAnimation bpm={110} beatsPerRep={2} />;
export const RunningAnimation130_1_1: React.FC = () => <RunningAnimation bpm={130} beatsPerRep={1} />;
export const RunningAnimation130_1_2: React.FC = () => <RunningAnimation bpm={130} beatsPerRep={2} />;
export const RunningAnimation150_1_1: React.FC = () => <RunningAnimation bpm={150} beatsPerRep={1} />;
export const RunningAnimation150_1_2: React.FC = () => <RunningAnimation bpm={150} beatsPerRep={2} />;

// Walking
export const WalkingAnimation80: React.FC = () => <WalkingAnimation bpm={80} />;
export const WalkingAnimation95: React.FC = () => <WalkingAnimation bpm={95} />;
export const WalkingAnimation115: React.FC = () => <WalkingAnimation bpm={115} />;

// Jumprope
export const JumpropeAnimation110: React.FC = () => <JumpropeAnimation bpm={110} />;
export const JumpropeAnimation130: React.FC = () => <JumpropeAnimation bpm={130} />;
export const JumpropeAnimation150: React.FC = () => <JumpropeAnimation bpm={150} />;
