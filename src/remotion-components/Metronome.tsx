import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

export const Metronome: React.FC<{ bpm: number; durationInFrames: number; beatsPerRep?: number }> = ({
  bpm,
  durationInFrames,
  beatsPerRep = 4,
}) => {
  const { fps } = useVideoConfig();
  const beatFrames = fps * (60 / bpm);
  const numBeats = Math.ceil(durationInFrames / beatFrames);

  return (
    <>
      {Array.from({ length: numBeats }).map((_, i) => {
        const beatFrame = Math.round(i * beatFrames);
        if (beatFrame >= durationInFrames) return null;
        
        const isDownbeat = i % beatsPerRep === 0;
        const soundFile = isDownbeat ? "tick_high.ogg" : "tick_low.ogg";

        return (
          <Sequence key={i} from={beatFrame} durationInFrames={Math.ceil(beatFrames)}>
            <Audio src={staticFile(soundFile)} volume={isDownbeat ? 1.0 : 0.6} />
          </Sequence>
        );
      })}
    </>
  );
};
