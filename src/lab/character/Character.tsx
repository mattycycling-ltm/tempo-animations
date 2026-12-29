import { useId } from 'react';
import type { Look } from './look';
import type { Pose } from './jumpRope';
import { SideCharacter } from './SideCharacter';

/* The cartoon character, seen from the front (the side view is in
   SideCharacter.tsx and is picked by `look.view`), drawn in SVG from a `look`
   (body, skin, hair, clothes) and a `pose` (from the workout). Limbs are
   thick rounded strokes in skin color; clothes are drawn over them, so any
   pose works with any outfit. Drawing units: x = 0 is the middle, the
   ground is at y = 280. */

const GROUND = 280;
const INK = '#1a1418'; // eyes, mouth, rope handles
const SHOE = '#f4f4f6';
const SOLE = '#9b9ba6';
const ROPE = '#b65cff';

interface Pt {
  x: number;
  y: number;
}

/** Two-bone limb: where the middle joint goes so both bones reach `end`. */
function joint(start: Pt, end: Pt, l1: number, l2: number, outward: 1 | -1): Pt {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const base = Math.atan2(dy, dx);
  const ang = base - outward * a;
  return { x: start.x + l1 * Math.cos(ang), y: start.y + l1 * Math.sin(ang) };
}

const line = (a: Pt, b: Pt) => `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
const mix = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** The body from the front, as one smooth outline: rounded shoulders, sides
 *  that curve in to the waist and out over the hips, a rounded bottom. The top
 *  and the shorts are bands of this shape, so the waist has no square corners. */
function bodyPath(top: number, sh: number, wa: number, hp: number, waistY: number, hipY: number) {
  const bottom = hipY + 7;
  const half = (s: 1 | -1) =>
    s === 1
      ? `L ${sh - 9} ${top} Q ${sh} ${top} ${sh} ${top + 9} C ${sh} ${top + 38} ${wa} ${waistY - 16} ${wa} ${waistY} C ${wa} ${waistY + 6} ${hp} ${hipY - 6} ${hp} ${hipY} Q ${hp} ${bottom} ${hp - 6} ${bottom}`
      : `L ${-hp + 6} ${bottom} Q ${-hp} ${bottom} ${-hp} ${hipY} C ${-hp} ${hipY - 6} ${-wa} ${waistY + 6} ${-wa} ${waistY} C ${-wa} ${waistY - 16} ${-sh} ${top + 38} ${-sh} ${top + 9} Q ${-sh} ${top} ${-sh + 9} ${top}`;
  return `M ${-sh + 9} ${top} ${half(1)} ${half(-1)} Z`;
}

/** `title` is read out by screen readers; leave it out when the drawing is decoration. */
export function Character({
  look,
  pose,
  title,
  className = 'character',
  crop = false,
}: {
  look: Look;
  pose: Pose;
  title?: string;
  className?: string;
  /** Tight framing around the body (thumbnails). */
  crop?: boolean;
}) {
  const glowId = useId();
  const topId = useId();
  const shortsId = useId();
  const bodyClipId = useId();
  if (look.view === 'side' || pose.rig) return <SideCharacter look={look} pose={pose} title={title} className={className} crop={crop} />;
  const woman = look.body === 'woman';
  const { lift, bend } = pose;
  const squat = pose.squat ?? 0;
  const squatting = pose.squat !== undefined;

  // ── Body measurements ──
  // Build widens or narrows the body and thickens or thins the limbs.
  const wide = look.build === 'slim' ? -3 : look.build === 'strong' ? 4 : 0;
  const shoulderHalf = (woman ? 22 : 27) + wide;
  const waistHalf = (woman ? 15 : 18) + wide;
  const hipHalf = (woman ? 16 : 14) + wide * 0.5;
  const legW = 15 + wide * 0.75;
  const armW = 11 + wide * 0.6;
  const sleeveW = armW + 4;
  const thigh = 37;
  const shin = 36;

  const footY = GROUND - 6 - lift;
  const hipY = footY - (thigh + shin - 2) + 10 * bend + 28 * squat; // knees bend → hips drop (to about knee height in a squat)
  const waistY = hipY - 14;
  const shoulderY = hipY - 82;
  const headY = shoulderY - 30;
  const headR = 21;

  // ── Legs ──
  const legs = ([-1, 1] as const).map((s) => {
    const hip = { x: s * (hipHalf - 5), y: hipY };
    // Squats: feet a little wider than the hips.
    const ankle = { x: s * (hipHalf - 3 + (squatting ? 9 : 0)), y: footY - 6 };
    // Front view: the knee bends toward us, so it sits between hip and ankle
    // and only moves out to the side a little as it bends.
    const knee = mix(hip, ankle, 0.5);
    knee.x += s * (1 + 7 * bend + 15 * squat); // squats: knees push out over the toes
    return { s, hip, knee, ankle };
  });

  // ── Arms ──
  // Jump rope: hands turn the rope in small circles at hip height.
  // Squats: arms hang at the sides standing and reach straight forward at
  // the bottom (seen from the front, a forward arm looks short).
  const ropeTurn = pose.rope ?? 0;
  const turn = 2 * Math.PI * ropeTurn;
  const arms = ([-1, 1] as const).map((s) => {
    const shoulder = { x: s * (shoulderHalf - 5), y: shoulderY + 7 };
    if (squatting) {
      const hang = { x: s * (shoulderHalf + 1), y: shoulderY + 66 };
      const forward = { x: s * (shoulderHalf - 9), y: shoulderY + 20 };
      const hand = mix(hang, forward, squat);
      return { s, shoulder, elbow: mix(shoulder, hand, 0.5), hand };
    }
    const hand = { x: s * (42 + 4 * Math.sin(turn)), y: hipY - 18 - 5 * Math.cos(turn) };
    const elbow = joint(shoulder, hand, 36, 34, s === -1 ? -1 : 1);
    return { s, shoulder, elbow, hand };
  });

  // ── Rope: from one handle to the other, swinging over the head and under the feet ──
  const ropeAt = (phase: number) => {
    const ends = arms.map((a) => ({ x: a.hand.x + a.s * 2, y: a.hand.y + 9 }));
    const top = headY - headR - 24;
    const bottom = GROUND + 6;
    const mid = (top + bottom) / 2;
    const amp = (bottom - top) / 2;
    const midY = mid - amp * Math.cos(2 * Math.PI * phase);
    const cy = 2 * midY - ends[0].y; // control point so the curve's middle hits midY
    return `M ${ends[0].x} ${ends[0].y} Q 0 ${cy} ${ends[1].x} ${ends[1].y}`;
  };
  // On the way down (0 → 0.5) the rope is in front of the body; on the way up, behind it.
  const ropeInFront = ropeTurn > 0 && ropeTurn < 0.5;
  const rope = pose.rope !== undefined && (
    <g fill="none" stroke={ROPE} strokeLinecap="round">
      {[0.06, 0.04, 0.02].map((lag, i) => (
        <path key={lag} d={ropeAt(ropeTurn - lag)} strokeWidth={2.5} opacity={0.15 + i * 0.15} />
      ))}
      <path d={ropeAt(ropeTurn)} strokeWidth={3} />
    </g>
  );

  const hair = look.hairColor;
  const skin = look.skin;
  const showHair = look.hairStyle !== 'bald';

  // ── Hair that sits behind the head and body ──
  const backHair = (() => {
    if (look.hairStyle === 'long') {
      return (
        <path
          d={`M ${-headR - 3} ${headY - 4} Q ${-headR - 8} ${shoulderY + 30} ${-headR + 2} ${shoulderY + 36} L ${headR - 2} ${shoulderY + 36} Q ${headR + 8} ${shoulderY + 30} ${headR + 3} ${headY - 4} Z`}
          fill={hair}
        />
      );
    }
    if (look.hairStyle === 'ponytail') {
      const ax = 9;
      const ay = headY - headR + 2;
      return (
        <g transform={`rotate(${pose.hairSwing} ${ax} ${ay})`}>
          <path
            d={`M ${ax - 5} ${ay} C ${ax + 22} ${ay - 6} ${ax + 30} ${ay + 26} ${ax + 22} ${ay + 52} C ${ax + 18} ${ay + 30} ${ax + 8} ${ay + 14} ${ax - 5} ${ay + 8} Z`}
            fill={hair}
          />
        </g>
      );
    }
    // under a cap the bun sits low at the back, hidden from the front
    if (look.hairStyle === 'bun' && !look.cap) {
      return <circle cx={0} cy={headY - headR - 4} r={11} fill={hair} />;
    }
    return null;
  })();

  // ── Hair on top of the head (in front of it) ──
  const frontHair = (() => {
    if (!showHair) return null;
    if (look.hairStyle === 'buzz') {
      return <path d={`M ${-headR} ${headY - 2} A ${headR} ${headR} 0 0 1 ${headR} ${headY - 2} Q 0 ${headY - 13} ${-headR} ${headY - 2} Z`} fill={hair} opacity={0.9} />;
    }
    const shell = `M ${-headR - 1} ${headY + 3} A ${headR + 1} ${headR + 1} 0 0 1 ${headR + 1} ${headY + 3} Q ${headR - 4} ${headY - 12} ${2} ${headY - 11} Q ${-12} ${headY - 10} ${-headR - 1} ${headY + 3} Z`;
    if (look.hairStyle === 'curly') {
      return (
        <g fill={hair}>
          <path d={shell} />
          {/* under a cap only the curls below the brim show */}
          {(look.cap ? [-170, -10, 170, 10] : [-150, -120, -90, -60, -30, -170, -10]).map((deg) => {
            const r = (deg * Math.PI) / 180;
            return <circle key={deg} cx={(headR + 1) * Math.cos(r)} cy={headY + (headR + 1) * Math.sin(r)} r={7.5} />;
          })}
        </g>
      );
    }
    return <path d={shell} fill={hair} />;
  })();

  // ── Body outline, and the bands of it the top and shorts cover ──
  const body = bodyPath(shoulderY, shoulderHalf, waistHalf, hipHalf + 5, waistY, hipY);
  const tee = look.topStyle === 'tee';
  // The top's own cut, clipped to the body outline: straps and a scoop neck
  // for a tank or sports top (the shoulders show), a gently curved hem.
  const topCut = (() => {
    const s = shoulderY;
    const w = shoulderHalf + 12; // wider than the body: the outline trims it
    if (tee) {
      const hem = waistY + 7;
      return `M ${-w} ${s - 10} L -9 ${s - 10} L -9 ${s} Q 0 ${s + 9} 9 ${s} L 9 ${s - 10} L ${w} ${s - 10} L ${w} ${hem - 1} Q 0 ${hem + 3} ${-w} ${hem - 1} Z`;
    }
    const inner = shoulderHalf * 0.52; // strap, inner edge (neckline)
    const outer = shoulderHalf * 0.74; // strap, outer edge (armhole)
    const bra = look.topStyle === 'sportsbra';
    const neck = s + (bra ? 20 : 24);
    const arm = s + (bra ? 18 : 22); // bottom of the armhole
    const hem = bra ? s + 34 : waistY + 7;
    const half = (k: 1 | -1) =>
      `L ${k * outer} ${s} Q ${k * outer} ${arm - 6} ${k * w} ${arm} L ${k * w} ${hem - 1}`;
    return [
      `M ${-inner} ${s}`,
      `Q 0 ${neck} ${inner} ${s}`,
      half(1),
      `Q 0 ${hem + (bra ? 4 : 3)} ${-w} ${hem - 1}`,
      `L ${-w} ${arm} Q ${-outer} ${arm - 6} ${-outer} ${s}`,
      'Z',
    ].join(' ');
  })();
  const top = (
    <g>
      {tee &&
        arms.map((a) => (
          <path key={a.s} d={line(a.shoulder, mix(a.shoulder, a.elbow, 0.5))} stroke={look.topColor} strokeWidth={sleeveW} strokeLinecap="round" />
        ))}
      <g clipPath={`url(#${topId})`}>
        <path d={body} fill={look.topColor} />
        {/* sports top: a darker underband */}
        {look.topStyle === 'sportsbra' && <path clipPath={`url(#${bodyClipId})`} d={`M ${-shoulderHalf - 4} ${shoulderY + 32} Q 0 ${shoulderY + 37} ${shoulderHalf + 4} ${shoulderY + 32}`} stroke="#000" strokeOpacity={0.22} strokeWidth={4} fill="none" />}
      </g>
    </g>
  );

  const shortsReach = look.shortsLength === 'long' ? 0.78 : 0.42;

  const flash = pose.flash;

  return (
    <svg viewBox={crop ? '-62 22 124 266' : '-110 0 220 300'} className={className} {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#e12ed2" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#e12ed2" stopOpacity={0} />
        </radialGradient>
        <clipPath id={topId}>
          <path d={topCut} />
        </clipPath>
        <clipPath id={bodyClipId}>
          <path d={body} />
        </clipPath>
        <clipPath id={shortsId}>
          <rect x={-80} y={waistY + 2} width={160} height={60} />
        </clipPath>
      </defs>

      {/* Ground: a glowing line that flashes as the feet land on the beat */}
      <ellipse cx={0} cy={GROUND + 1} rx={70} ry={10} fill={`url(#${glowId})`} opacity={0.25 + 0.6 * flash} />
      <line x1={-80} y1={GROUND + 1} x2={80} y2={GROUND + 1} stroke="#8a4dff" strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={0} cy={GROUND + 1} rx={30 - lift * 0.6} ry={3.5} fill="#000" opacity={0.55} />

      {backHair}
      {!ropeInFront && rope}

      {/* Legs and shoes */}
      {legs.map((l) => (
        <g key={l.s}>
          <path d={`${line(l.hip, l.knee)} L ${l.ankle.x} ${l.ankle.y}`} stroke={skin} strokeWidth={legW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <ellipse cx={l.ankle.x + l.s * 3} cy={footY} rx={12} ry={7} fill={SHOE} />
          <rect x={l.ankle.x + l.s * 3 - 12} y={footY + 3} width={24} height={3} rx={1.5} fill={SOLE} />
        </g>
      ))}

      {/* Shorts: waistband and pelvis, then each leg down the thigh */}
      {legs.map((l) => (
        <path key={l.s} d={line(l.hip, mix(l.hip, l.knee, shortsReach))} stroke={look.shortsColor} strokeWidth={legW + 5} strokeLinecap="butt" />
      ))}

      {/* Body in skin (tank and sports top show the shoulders and midriff), then the shorts and the top */}
      <path d={body} fill={skin} />
      <g clipPath={`url(#${shortsId})`}>
        <path d={body} fill={look.shortsColor} />
      </g>
      {top}

      {/* Arms, hands and rope handles */}
      {arms.map((a) => (
        <g key={a.s}>
          <path d={`${line(a.shoulder, a.elbow)} L ${a.hand.x} ${a.hand.y}`} stroke={skin} strokeWidth={armW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {pose.rope !== undefined && <rect x={a.hand.x - 3 + a.s * 2} y={a.hand.y - 2} width={6} height={13} rx={3} fill={INK} />}
          <circle cx={a.hand.x} cy={a.hand.y} r={6} fill={skin} />
        </g>
      ))}
      {look.topStyle === 'tee' &&
        arms.map((a) => (
          <path key={a.s} d={line(a.shoulder, mix(a.shoulder, a.elbow, 0.5))} stroke={look.topColor} strokeWidth={sleeveW} strokeLinecap="round" />
        ))}

      {/* Neck and head */}
      <rect x={-6} y={headY + headR - 6} width={12} height={shoulderY - headY - headR + 8} rx={3} fill={skin} />
      <circle cx={-headR + 1} cy={headY + 3} r={4.5} fill={skin} />
      <circle cx={headR - 1} cy={headY + 3} r={4.5} fill={skin} />
      <circle cx={0} cy={headY} r={headR} fill={skin} />
      <circle cx={-7} cy={headY + 3} r={2.3} fill={INK} />
      <circle cx={7} cy={headY + 3} r={2.3} fill={INK} />
      <path d={`M -6 ${headY + 11} Q 0 ${headY + 15} 6 ${headY + 11}`} stroke={INK} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      {/* Facial hair, in the hair color */}
      {look.facialHair === 'beard' && (
        <path
          d={`M ${-headR + 2} ${headY + 2} Q ${-headR + 3} ${headY + headR + 4} 0 ${headY + headR + 5} Q ${headR - 3} ${headY + headR + 4} ${headR - 2} ${headY + 2} Q ${headR - 6} ${headY + 14} 0 ${headY + 15} Q ${-headR + 6} ${headY + 14} ${-headR + 2} ${headY + 2} Z`}
          fill={hair}
        />
      )}
      {look.facialHair !== 'none' && (
        <path d={`M -8 ${headY + 10.5} Q -4 ${headY + 7} 0 ${headY + 9} Q 4 ${headY + 7} 8 ${headY + 10.5} Q 4 ${headY + 11} 0 ${headY + 10.5} Q -4 ${headY + 11} -8 ${headY + 10.5} Z`} fill={hair} />
      )}
      {frontHair}
      {/* Headband (under a cap there's no room for one) */}
      {look.headband && !look.cap && (
        <path d={`M ${-headR - 0.5} ${headY - 6} Q 0 ${headY - 13} ${headR + 0.5} ${headY - 6} L ${headR} ${headY - 1} Q 0 ${headY - 8} ${-headR} ${headY - 1} Z`} fill={look.topColor} />
      )}
      {/* Glasses */}
      {look.glasses && (
        <g fill="rgba(255,255,255,0.12)" stroke={INK} strokeWidth={1.6}>
          <circle cx={-7.5} cy={headY + 3} r={5.5} />
          <circle cx={7.5} cy={headY + 3} r={5.5} />
          <path d={`M -2 ${headY + 2.5} Q 0 ${headY + 1} 2 ${headY + 2.5}`} fill="none" />
        </g>
      )}

      {/* Cap: dome in the top color, brim facing us */}
      {look.cap && (
        <g>
          <path d={`M ${-headR - 1} ${headY - 8} A ${headR + 1} ${headR - 2} 0 0 1 ${headR + 1} ${headY - 8} Z`} fill={look.topColor} />
          <ellipse cx={0} cy={headY - 8} rx={headR + 6} ry={4.5} fill={look.topColor} />
          <ellipse cx={0} cy={headY - 8} rx={headR + 6} ry={4.5} fill="#000" opacity={0.25} />
          <circle cx={0} cy={headY - headR - 2} r={2.5} fill={look.topColor} />
        </g>
      )}

      {ropeInFront && rope}
    </svg>
  );
}
