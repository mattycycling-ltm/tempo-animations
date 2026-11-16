import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Play } from 'lucide-react';
import { content } from '../content';
import { stopAllSound } from '../lib/audio';
import { Chip, IconCircle } from './ui';

/**
 * Branded cover with a big play button. The video only downloads once tapped
 * (saves data), then plays inline with normal controls. Starting it silences
 * any beat that is playing.
 */
export function IntroVideo() {
  const [started, setStarted] = useState(false);
  const { src, poster, label, length, captions } = content.video;
  const videoRef = useRef<HTMLVideoElement>(null);

  const start = () => {
    stopAllSound();
    // Swap the cover for the player right now (not after this handler), so
    // the video is on screen when play() runs.
    flushSync(() => setStarted(true));
    const video = videoRef.current;
    if (!video) return;
    // The cover button is gone: put keyboard and screen-reader users on the
    // player's controls instead of losing their place.
    video.focus({ preventScroll: true });
    // play() has to run inside the tap itself: phones and app webviews only
    // allow sound that a tap starts directly. If it's still refused, the
    // player's own controls are right there.
    video.play().catch(() => {});
  };

  return (
    <div className="video-card">
      {/* Always in the page so the tap can start it; hidden until then.
          preload="none": nothing downloads before the tap. */}
      <video
        ref={videoRef}
        className="video-el"
        src={src}
        poster={started ? poster : undefined}
        preload="none"
        controls
        playsInline
        hidden={!started}
        onPlay={stopAllSound}
      >
        {captions ? <track kind="captions" src={captions} srcLang="en" label="English" default /> : null}
      </video>
      {!started && (
        <button type="button" className="video-poster" onClick={start}>
          <IconCircle size="xl" tone="solid" className="video-play">
            <Play fill="currentColor" strokeWidth={0} />
          </IconCircle>
          <span className="video-label">
            {label} <Chip tone="neutral">{length}</Chip>
          </span>
        </button>
      )}
    </div>
  );
}
