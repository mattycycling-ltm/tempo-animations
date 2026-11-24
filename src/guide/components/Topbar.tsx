import { Check } from 'lucide-react';
import { content, STEPS } from '../content';
import { cx } from '../lib/cx';
import { Chip } from './ui';

/**
 * Sticky top bar: brand on the left, "N of 4" on the right, and a
 * progress line underneath.
 * `current`: 0 = intro, 1…STEPS.length = that step, above that = finished.
 */
export function Topbar({ current }: { current: number }) {
  const done = current > STEPS.length;
  const label = current === 0 ? content.topbar.intro : done ? content.topbar.done : content.topbar.step(current);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-row">
          <img src="/mbs-mark.png" alt="" className="topbar-mark" width={36} height={36} />
          <span className="topbar-name">
            <span className="topbar-name-full">{content.brand}</span>
            <span className="topbar-name-short">{content.brandShort}</span>
          </span>
          {label && <Chip icon={done ? <Check aria-hidden /> : undefined}>{label}</Chip>}
        </div>
        <div className="progress" aria-hidden>
          {STEPS.map((s, i) => (
            <span
              key={s.id}
              className={cx('progress-seg', i + 1 < current && 'is-done', i + 1 === current && 'is-now')}
            />
          ))}
        </div>
      </div>
    </header>
  );
}
