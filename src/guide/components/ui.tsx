import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../lib/cx';

/* Thin React wrappers around the classes in design/components.css.
   Docs and do's/don'ts: docs/DESIGN.md → Components. */

/* ── Button ──────────────────────────────────────────────────────────────── */

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary = the main action in a card (one per card); secondary = supporting; ghost = quiet link-style. */
  variant?: 'primary' | 'secondary' | 'ghost';
  /** Stretch to the full width of its container. */
  block?: boolean;
  /** Icon before the label (decorative; mark it aria-hidden). */
  icon?: ReactNode;
  /** Icon after the label. */
  iconEnd?: ReactNode;
  /**
   * Shows the "on" style for toggles whose label says what tapping will do
   * ("Hear the beat" / "Stop the sound"). For a toggle with a fixed label,
   * pass aria-pressed instead; it gets the same style.
   */
  active?: boolean;
}

export function Button({
  variant = 'primary',
  block,
  icon,
  iconEnd,
  active,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', `btn--${variant}`, block && 'btn--block', active && 'is-active', className)}
      {...rest}
    >
      {icon}
      {children}
      {iconEnd}
    </button>
  );
}

/** Round icon-only button. `label` is read out by screen readers. */
export function IconButton({
  label,
  icon,
  className,
  type = 'button',
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { label: string; icon: ReactNode }) {
  return (
    <button type={type} aria-label={label} className={cx('btn btn--secondary btn--icon', className)} {...rest}>
      {icon}
    </button>
  );
}

/* ── Card ────────────────────────────────────────────────────────────────── */

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Center the content in a column with even gaps. */
  center?: boolean;
  /** No inner padding (for edge-to-edge content like the workout stage). */
  flush?: boolean;
  /** accent = magenta outline for important notes; glow = soft magenta light from the top. */
  tone?: 'default' | 'accent' | 'glow';
}

export function Card({ ref, center, flush, tone = 'default', className, ...rest }: CardProps) {
  return (
    <div
      ref={ref}
      className={cx(
        'card',
        center && 'card--center',
        flush && 'card--flush',
        tone !== 'default' && `card--${tone}`,
        className,
      )}
      {...rest}
    />
  );
}

/* ── Chip ────────────────────────────────────────────────────────────────── */

export function Chip({
  tone = 'accent',
  icon,
  className,
  children,
}: {
  tone?: 'accent' | 'neutral';
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cx('chip', tone === 'neutral' && 'chip--neutral', className)}>
      {icon}
      {children}
    </span>
  );
}

/* ── BPM readout ─────────────────────────────────────────────────────────── */

/**
 * A speed shown big: the number, the unit under it, then a word for the pace
 * ("Steady"). The number pops briefly whenever it changes. Add
 * aria-live="polite" when nothing else announces the new speed.
 */
export function BpmReadout({
  bpm,
  unit,
  word,
  size = 'md',
  align = 'center',
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  bpm: number;
  /** e.g. "beats per minute" */
  unit: string;
  /** e.g. "Steady" or "Steady · slowest" */
  word?: ReactNode;
  /** md = 40px number · lg = 48px number */
  size?: 'md' | 'lg';
  align?: 'center' | 'start';
}) {
  return (
    <div className={cx('bpm', size === 'lg' && 'bpm--lg', align === 'start' && 'bpm--start', className)} {...rest}>
      {/* The {' '} spaces aren't visible (flex items) but stop screen readers
          running the parts together ("90beats per minute"). */}
      <span key={bpm} className="bpm-num">
        {bpm}
      </span>{' '}
      <span className="bpm-unit">{unit}</span>
      {word ? <> <span className="bpm-word">{word}</span></> : null}
    </div>
  );
}

/* ── Icon circle ─────────────────────────────────────────────────────────── */

export function IconCircle({
  size = 'md',
  tone = 'outline',
  className,
  children,
}: {
  /** sm 40px · md 48px · lg 72px · xl 88px */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** outline = grey ring · soft = tinted magenta · solid = magenta fill */
  tone?: 'outline' | 'soft' | 'solid';
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden
      className={cx(
        'icon-circle',
        size !== 'md' && `icon-circle--${size}`,
        tone !== 'outline' && `icon-circle--${tone}`,
        className,
      )}
    >
      {children}
    </span>
  );
}
