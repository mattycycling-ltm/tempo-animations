import { useRef } from 'react';
import { ArrowDown, ChevronRight, Clock } from 'lucide-react';
import { content, STEPS } from './content';
import { goToSection, useCurrentSection, useJumpToHashOnLoad, useReveal } from './lib/hooks';
import { Button, Card, Chip, IconCircle } from './components/ui';
import { Topbar } from './components/Topbar';
import { StepSection } from './components/StepSection';
import { IntroVideo } from './components/IntroVideo';
import { Step1Beat } from './steps/Step1Beat';
import { Step2Move } from './steps/Step2Move';
import { Step3Speed } from './steps/Step3Speed';
import { Step4Pace } from './steps/Step4Pace';
import { Step5Safety } from './steps/Step5Safety';
import './GuidePage.css';

const STEP_IDS = STEPS.map((s) => s.id);
/** Sections tracked by the top bar: intro (0), steps (1–5), closing (6). */
const TRACKED_SECTIONS = ['intro', ...STEP_IDS, 'closing'];

/**
 * The whole guide, top to bottom. Text lives in content.ts; each step's
 * interactive part lives in steps/.
 */
export function GuidePage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const current = useCurrentSection(TRACKED_SECTIONS);
  useReveal(rootRef);
  useJumpToHashOnLoad(STEP_IDS);

  const { hero, overview, closing } = content;

  return (
    <>
      {/* Outside .page so its background spans the full width on big screens. */}
      <Topbar current={current} />

      <div className="page" ref={rootRef}>
        <main>
          <div id="intro">
            <section className="hero" aria-labelledby="hero-title">
              <Chip>{hero.eyebrow}</Chip>
              <h1 id="hero-title" className="hero-title">
                {hero.titleStart} <span className="grad-text">{hero.titleAccent}</span>
              </h1>
              <p className="hero-lead">{hero.lead}</p>
              <p className="hero-meta">
                <Clock aria-hidden />
                {hero.duration}
              </p>
              <IntroVideo />
            </section>

            <Card className="overview" role="navigation" aria-labelledby="overview-label">
              <p id="overview-label" className="overview-label">
                {overview.label}
              </p>
              <ol className="overview-list">
                {STEPS.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="overview-link"
                      onClick={(e) => {
                        e.preventDefault();
                        goToSection(s.id);
                      }}
                    >
                      <IconCircle size="sm" tone="soft" className="overview-num">
                        {i + 1}
                      </IconCircle>
                      <span className="overview-title">{s.title}</span>
                      <ChevronRight aria-hidden className="overview-arrow" />
                    </a>
                  </li>
                ))}
              </ol>
              <Button block iconEnd={<ArrowDown aria-hidden />} onClick={() => goToSection(STEPS[0].id)}>
                {overview.start}
              </Button>
            </Card>
          </div>

          <StepSection n={1} body={content.step1.body}>
            <Step1Beat />
          </StepSection>
          <StepSection n={2} body={content.step2.body}>
            <Step2Move />
          </StepSection>
          <StepSection n={3} body={content.step3.body}>
            <Step3Speed />
          </StepSection>
          <StepSection n={4} body={content.step4.body}>
            <Step4Pace />
          </StepSection>
          <StepSection n={5}>
            <Step5Safety />
          </StepSection>

          <section id="closing" className="reveal" aria-labelledby="closing-title">
            <Card center tone="glow" className="closing">
              <img src="/mbs-mark.png" alt="" className="closing-mark" width={88} height={88} loading="lazy" />
              <h2 id="closing-title" className="closing-title" tabIndex={-1}>
                {closing.titleStart} <span className="grad-text">{closing.titleAccent}</span>
              </h2>
              <p className="closing-body">{closing.body}</p>
              <Button variant="ghost" onClick={() => goToSection(STEPS[0].id)}>
                {closing.back}
              </Button>
            </Card>
          </section>
        </main>

        <footer className="page-footer">{content.footer(new Date().getFullYear())}</footer>
      </div>
    </>
  );
}
