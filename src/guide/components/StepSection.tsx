import type { ReactNode } from 'react';
import { ArrowDown } from 'lucide-react';
import { content, STEPS } from '../content';
import { goToSection } from '../lib/hooks';
import { RichText } from './RichText';

/**
 * The frame around every step: "Step N of 5" badge, title, intro text, the
 * step's own content, and a big "Next: step N+1" button (not on the last step).
 * Titles and ids come from STEPS in content.ts.
 */
export function StepSection({ n, body, children }: { n: number; body?: string; children: ReactNode }) {
  const step = STEPS[n - 1];
  const next = STEPS[n];
  const titleId = `${step.id}-title`;

  return (
    <section id={step.id} className="step reveal" aria-labelledby={titleId}>
      <header className="step-head">
        <p className="step-badge">{content.step.badge(n)}</p>
        <h2 id={titleId} className="step-title" tabIndex={-1}>
          {step.title}
        </h2>
      </header>
      {body && (
        <p className="step-body">
          <RichText text={body} />
        </p>
      )}
      {children}
      {next && (
        <button type="button" className="tile next-step" onClick={() => goToSection(next.id)}>
          <span className="next-step-text">
            <span className="next-step-label">{content.step.next(n + 1)}</span>
            <span className="next-step-title">{next.title}</span>
          </span>
          <ArrowDown aria-hidden className="next-step-icon" />
        </button>
      )}
    </section>
  );
}
