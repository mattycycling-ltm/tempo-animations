import type { PageView } from '../components/Navbar';
import { PlaygroundEmbed } from '../components/PlaygroundEmbed';

interface PlaygroundViewProps {
  onNavigate: (page: PageView, params?: Record<string, string>) => void;
}

export function PlaygroundView({ onNavigate: _onNavigate }: PlaygroundViewProps) {
  return (
    <div className="page-view playground-view">
      <section className="apple-hero-section text-center">
        <span className="apple-eyebrow">Tempo Sandbox</span>
        <h1 className="apple-hero-headline">Pick an exercise. Set the pace.</h1>
        <p className="apple-hero-sub max-w-xl mx-auto">
          Try any exercise at any BPM. No structured workout — just you, the beat, and the movement.
        </p>
      </section>

      <PlaygroundEmbed />
    </div>
  );
}
