import { useId } from 'react';
import type { Look } from './look';
import type { Pose } from './jumpRope';
import type { Limb, Prop, Pt } from './rig';

/* The same cartoon character seen from the side, facing right. Same look,
   same pose and the same drawing units as the front view (x = 0 is the
   middle, the ground is at y = 280), so either view can be swapped in
   anywhere. The upper body tilts forward around the hips (squats); the arms
   and legs are placed in world space so the hands and feet land where the
   move needs them. Far limbs are drawn a little darker, behind the body. */

const GROUND = 280;
const INK = '#1a1418';
const SHOE = '#f4f4f6';
const SOLE = '#9b9ba6';
const ROPE = '#b65cff';
const SHADE = 'rgba(0, 0, 0, 0.28)';

/** Two-bone limb: where the middle joint goes so both bones reach `end`. */
function joint(start: Pt, end: Pt, l1: number, l2: number, side: 1 | -1): Pt {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const ang = Math.atan2(dy, dx) - side * a;
  return { x: start.x + l1 * Math.cos(ang), y: start.y + l1 * Math.sin(ang) };
}

const mix = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const limb = (a: Pt, b: Pt, c: Pt) => `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`;
const line = (a: Pt, b: Pt) => `M ${a.x} ${a.y} L ${b.x} ${b.y}`;

export function SideCharacter({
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
  crop?: boolean;
}) {
  const glowId = useId();
  const floorId = useId();
  const topId = useId();
  const shortsId = useId();
  const woman = look.body === 'woman';
  const { lift, bend } = pose;
  const squat = pose.squat ?? 0;
  const squatting = pose.squat !== undefined;
  const roping = pose.rope !== undefined;
  const skin = look.skin;
  const hair = look.hairColor;

  // ── Body measurements (side depth instead of width) ──
  const wide = look.build === 'slim' ? -3 : look.build === 'strong' ? 4 : 0;
  const backD = (woman ? 13 : 15) + wide * 0.6;
  const frontD = (woman ? 13 : 17) + wide * 0.6;
  const legW = 15 + wide * 0.75;
  const armW = 11 + wide * 0.6;
  const thigh = 37;
  const shin = 36;

  const rig = pose.rig;

  // ── Hips: squats push them back and down; the upper body tilts forward to balance.
  //    A full-body pose (rig) places the hips and the torso angle itself. ──
  const footY = GROUND - 6 - lift;
  // At the bottom of a squat the hips sit back and down to about knee height
  // (thighs near parallel), not down on the heels.
  const hipX = rig ? rig.hip.x : squatting ? -4 - 16 * squat : 0;
  const hipY = rig ? rig.hip.y : footY - (thigh + shin - 2) + 10 * bend + 40 * squat;
  const lean = rig ? rig.lean : (roping ? 4 : 2) + 38 * squat; // degrees, forward
  const waistY = hipY - 14;
  const shoulderY = hipY - 82;
  const headR = 21;
  const headY = shoulderY - 30;
  const hx = hipX + 4; // head centre, x

  // rotate a body-frame point forward around the hips (SVG rotate is clockwise: tops move right)
  const rad = (lean * Math.PI) / 180;
  const rot = (p: Pt): Pt => {
    const dx = p.x - hipX;
    const dy = p.y - hipY;
    return { x: hipX + dx * Math.cos(rad) - dy * Math.sin(rad), y: hipY + dx * Math.sin(rad) + dy * Math.cos(rad) };
  };

  /** A rig limb: reach for a point (middle joint worked out) or follow two angles. */
  const place = (start: Pt, l: Limb, len1: number, len2: number, side: 1 | -1) => {
    if ('angles' in l) {
      const [a1, a2] = l.angles.map((d) => (d * Math.PI) / 180);
      const mid = { x: start.x + len1 * Math.sin(a1), y: start.y + len1 * Math.cos(a1) };
      return { mid, end: { x: mid.x + len2 * Math.sin(a2), y: mid.y + len2 * Math.cos(a2) } };
    }
    const end = l.body ? rot(l.to) : l.to;
    return { mid: joint(start, end, len1, len2, l.side ?? side), end };
  };

  // ── Legs (near = 1, far = 0): knees bend forward ──
  const legs = ([0, 1] as const).map((i) => {
    const hip = rig ? rot({ x: hipX + (i ? 1 : -2), y: hipY }) : { x: hipX + (i ? 1 : -2), y: hipY };
    if (rig) {
      const { mid: knee, end: ankle } = place(hip, rig.legs[i], thigh, shin, 1);
      return { i, hip, knee, ankle, foot: rig.feet?.[i] ?? 0 };
    }
    // squats: the feet stay planted a little in front of the hips, so the shins tip forward as the knees bend
    const ankle = { x: i ? 3 : -5, y: footY - 6 };
    const knee = joint(hip, ankle, thigh, shin, 1);
    return { i, hip, knee, ankle, foot: 0 };
  });

  // ── Arms: jump rope = hands at hip height in front, turning small circles; squats = hanging → straight out in front ──
  const turn = 2 * Math.PI * (pose.rope ?? 0);
  const arms = ([0, 1] as const).map((i) => {
    const shoulder = rot({ x: hipX + 1 + (i ? 1 : -3), y: shoulderY + 8 });
    if (rig) {
      const { mid: elbow, end: hand } = place(shoulder, rig.arms[i], 36, 34, -1);
      return { i, shoulder, elbow, hand };
    }
    if (squatting) {
      const hang = { x: shoulder.x + 3, y: shoulder.y + 66 };
      const forward = { x: shoulder.x + 68, y: shoulder.y + 6 };
      const hand = mix(hang, forward, squat);
      return { i, shoulder, elbow: mix(shoulder, hand, 0.5), hand };
    }
    const hand = { x: hipX + 17 + (i ? 0 : -4) + 5 * Math.sin(turn), y: hipY - 14 - 5 * Math.cos(turn) };
    const elbow = joint(shoulder, hand, 36, 34, -1);
    return { i, shoulder, elbow, hand };
  });

  // ── Rope: seen from the side, the loop turns around the hands. Its far end
  //    runs round an oval centred on the hands (overhead → in front → under the
  //    feet → behind), so the strand always reaches over the head and under the
  //    feet, and it bows back against the turn. ──
  const grip = { x: arms[1].hand.x, y: arms[1].hand.y + 9 };
  const ropeUp = grip.y - (headY - headR - 20);
  const ropeDown = GROUND + 5 - grip.y;
  const ropeRx = 66;
  const onOval = (a: number, k = 1): Pt => {
    const c = Math.cos(a);
    return { x: grip.x + ropeRx * k * Math.sin(a), y: grip.y - (c > 0 ? ropeUp : ropeDown) * k * c };
  };
  const ropeAt = (phase: number) => {
    const a = 2 * Math.PI * phase;
    const apex = onOval(a);
    const ctrl = onOval(a - 0.45, 0.7); // the middle of the strand lags the end
    return `M ${grip.x} ${grip.y} Q ${ctrl.x} ${ctrl.y} ${apex.x} ${apex.y}`;
  };
  const ropePhase = pose.rope ?? 0;
  // when the far point swings behind the back, the rope passes behind the body
  const ropeBehind = Math.sin(2 * Math.PI * ropePhase) < -0.15;
  const rope = roping && (
    <g fill="none" stroke={ROPE} strokeLinecap="round">
      {[0.075, 0.05, 0.025].map((lag, i) => (
        <path key={lag} d={ropeAt(ropePhase - lag)} strokeWidth={2.5} opacity={0.12 + i * 0.12} />
      ))}
      <path d={ropeAt(ropePhase)} strokeWidth={3} />
    </g>
  );

  const shortsReach = look.shortsLength === 'long' ? 0.78 : 0.42;

  const legEl = (l: (typeof legs)[number]) => (
    <g key={`leg${l.i}`}>
      <path d={limb(l.hip, l.knee, l.ankle)} stroke={skin} strokeWidth={legW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* shorts leg: flat hem, no round cap bulging out under the seat */}
      <path d={line(l.hip, mix(l.hip, l.knee, shortsReach))} stroke={look.shortsColor} strokeWidth={legW + 4} strokeLinecap="butt" />
      <g transform={l.foot ? `rotate(${l.foot} ${l.ankle.x} ${l.ankle.y})` : undefined}>
        <ellipse cx={l.ankle.x + 8} cy={l.ankle.y + 6} rx={14} ry={7} fill={SHOE} />
        <rect x={l.ankle.x - 5} y={l.ankle.y + 9} width={27} height={3} rx={1.5} fill={SOLE} />
      </g>
      {l.i === 0 && <path d={limb(l.hip, l.knee, l.ankle)} stroke={SHADE} strokeWidth={legW} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
    </g>
  );
  const armEl = (a: (typeof arms)[number]) => (
    <g key={`arm${a.i}`}>
      <path d={limb(a.shoulder, a.elbow, a.hand)} stroke={skin} strokeWidth={armW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {look.topStyle === 'tee' && <path d={line(a.shoulder, mix(a.shoulder, a.elbow, 0.5))} stroke={look.topColor} strokeWidth={armW + 6} strokeLinecap="round" />}
      {roping && <rect x={a.hand.x - 3} y={a.hand.y - 2} width={6} height={13} rx={3} fill={INK} />}
      <circle cx={a.hand.x} cy={a.hand.y} r={6} fill={skin} />
      {a.i === 0 && <path d={limb(a.shoulder, a.elbow, a.hand)} stroke={SHADE} strokeWidth={armW} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
    </g>
  );

  // ── One smooth body outline in the body frame (back on the left, chest on
  //    the right): rounded shoulders, a waist that curves in a little, then the
  //    hips and a rounded seat. The top and the shorts are bands of this same
  //    shape, so there are no square corners at the waist. ──
  const bx = hipX - backD;
  const fx = hipX + frontD;
  const tuck = woman ? 3 : 1.5; // how far the waist curves in
  const seat = woman ? 2 : 1; // how far the seat rounds out behind
  const backTuck = woman ? 1.5 : 1; // the back curves in less than the front
  const bustOut = woman ? 5 : 1; // how far the chest rounds out in front
  const st = shoulderY; // top of the shoulders
  const bustY = st + 26; // fullest point of the chest
  const body = [
    `M ${bx + 9} ${st}`,
    `Q ${bx} ${st + 1} ${bx} ${st + 12}`, // back of the shoulder
    `C ${bx} ${st + 34} ${bx + backTuck} ${waistY - 14} ${bx + backTuck} ${waistY}`, // back, in to the waist
    `C ${bx + backTuck} ${waistY + 8} ${bx - seat} ${hipY - 6} ${bx - seat} ${hipY + 1}`, // out over the seat
    `C ${bx - seat} ${hipY + 7} ${hipX - 11} ${hipY + 9} ${hipX - 9} ${hipY + 13}`, // the seat runs down into the back of the thigh
    `L ${hipX - 2} ${hipY + 11}`,
    `L ${fx - 6} ${hipY + 10}`,
    `Q ${fx} ${hipY + 9} ${fx} ${hipY}`, // front of the hip
    `C ${fx} ${waistY + 6} ${fx - tuck} ${waistY + 4} ${fx - tuck} ${waistY}`, // in to the waist
    `C ${fx - tuck} ${bustY + 14} ${fx + bustOut} ${bustY + 10} ${fx + bustOut} ${bustY}`, // under the chest
    `C ${fx + bustOut} ${bustY - 9} ${fx} ${st + 14} ${fx} ${st + 9}`, // up over the chest
    `Q ${fx} ${st + 1} ${fx - 9} ${st}`, // front of the shoulder
    'Z',
  ].join(' ');
  // the top's cut (body frame): a neckline that dips at the front, and its hem
  const topCut = (() => {
    const l = bx - 20;
    const r = fx + 20;
    if (look.topStyle === 'tee') return `M ${l} ${st - 4} L ${r} ${st - 4} L ${r} ${waistY + 4} L ${l} ${waistY + 4} Z`;
    const bra = look.topStyle === 'sportsbra';
    const hem = bra ? bustY + 12 : waistY + 4;
    return `M ${l} ${st + 2} L ${hipX - 2} ${st + 2} Q ${fx - 2} ${st + 4} ${r} ${st + (bra ? 15 : 17)} L ${r} ${hem + (bra ? 2 : 0)} L ${l} ${hem} Z`;
  })();
  const shortsFrom = waistY - 1;

  // ── Hair ──
  const showHair = look.hairStyle !== 'bald';
  const backHair = (() => {
    if (look.hairStyle === 'long') {
      return <path d={`M ${hx - 2} ${headY - 12} Q ${hx - headR - 10} ${headY + 4} ${hx - headR - 5} ${shoulderY + 34} L ${hx - 6} ${shoulderY + 28} Q ${hx - 4} ${headY + 10} ${hx + 4} ${headY - 4} Z`} fill={hair} />;
    }
    if (look.hairStyle === 'ponytail') {
      const ax = hx - headR + 5;
      const ay = headY - headR + 9;
      return (
        <g transform={`rotate(${pose.hairSwing} ${ax} ${ay})`}>
          <path d={`M ${ax + 4} ${ay - 4} C ${ax - 20} ${ay - 8} ${ax - 30} ${ay + 18} ${ax - 22} ${ay + 46} C ${ax - 16} ${ay + 26} ${ax - 6} ${ay + 12} ${ax + 6} ${ay + 6} Z`} fill={hair} />
        </g>
      );
    }
    // under a cap the bun sits low at the back, below the cap
    if (look.hairStyle === 'bun') return look.cap ? <circle cx={hx - headR - 3} cy={headY + 1} r={9} fill={hair} /> : <circle cx={hx - headR + 3} cy={headY - headR + 4} r={10.5} fill={hair} />;
    return null;
  })();
  // both ends sit on a circle round the head, so the hair hugs it (and a cap covers it)
  const hairR = headR + 1;
  const shell = `M ${hx + hairR * Math.cos(-0.3)} ${headY + hairR * Math.sin(-0.3)} A ${hairR} ${hairR} 0 1 0 ${hx + hairR * Math.cos(2.73)} ${headY + hairR * Math.sin(2.73)} Q ${hx - 7} ${headY - 1} ${hx + 5} ${headY - 9} Z`;
  const frontHair = (() => {
    if (!showHair) return null;
    if (look.hairStyle === 'buzz') return <path d={shell} fill={hair} opacity={0.85} />;
    if (look.hairStyle === 'curly') {
      return (
        <g fill={hair}>
          <path d={shell} />
          {/* under a cap only the curls below it show */}
          {(look.cap ? [-170, 170, 145] : [-160, -130, -100, -70, -40, 170, 145]).map((deg) => {
            const r = (deg * Math.PI) / 180;
            return <circle key={deg} cx={hx + (headR + 1) * Math.cos(r)} cy={headY + (headR + 1) * Math.sin(r)} r={7.5} />;
          })}
        </g>
      );
    }
    return <path d={shell} fill={hair} />;
  })();

  // ── Head, facing right; it tilts less than the body so the eyes stay forward ──
  const headTilt = rig?.headTilt ?? -0.6 * lean;
  const capR = headR + 2.5;
  const neckTop = { x: hx - 1, y: headY + headR - 6 };
  const head = (
    <g transform={`rotate(${headTilt} ${neckTop.x} ${neckTop.y + 8})`}>
      {backHair}
      <circle cx={hx} cy={headY} r={headR} fill={skin} />
      {/* nose and chin */}
      <path d={`M ${hx + headR - 2} ${headY - 1} Q ${hx + headR + 6} ${headY + 4} ${hx + headR - 1} ${headY + 7} Z`} fill={skin} />
      <circle cx={hx + 9} cy={headY + 1} r={2.3} fill={INK} />
      <path d={`M ${hx + 12} ${headY + 12} Q ${hx + 15} ${headY + 13.5} ${hx + 18} ${headY + 11.5}`} stroke={INK} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      {look.facialHair === 'beard' && (
        <path d={`M ${hx + 1} ${headY + 5} Q ${hx + 2} ${headY + headR + 4} ${hx + 13} ${headY + headR + 3} Q ${hx + headR + 1} ${headY + 17} ${hx + headR} ${headY + 9} Q ${hx + 13} ${headY + 15} ${hx + 1} ${headY + 5} Z`} fill={hair} />
      )}
      {look.facialHair !== 'none' && <path d={`M ${hx + 11} ${headY + 9.5} Q ${hx + 16} ${headY + 6.5} ${hx + headR + 1} ${headY + 8.5} Q ${hx + 16} ${headY + 10.5} ${hx + 11} ${headY + 9.5} Z`} fill={hair} />}
      {frontHair}
      <circle cx={hx - 3} cy={headY + 3} r={5} fill={skin} />
      {look.headband && !look.cap && <path d={`M ${hx - headR - 0.5} ${headY - 3} Q ${hx} ${headY - 13} ${hx + headR - 1} ${headY - 9}`} stroke={look.topColor} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {look.glasses && (
        <g stroke={INK} strokeWidth={1.6} fill="rgba(255,255,255,0.12)">
          <path d={`M ${hx - 1} ${headY} L ${hx + 7} ${headY + 1}`} fill="none" />
          <circle cx={hx + 12} cy={headY + 1.5} r={5.5} />
        </g>
      )}
      {look.cap && (
        <g fill={look.topColor}>
          {/* the dome is a little bigger than the hair, so it covers it; its edge dips toward the back */}
          <path d={`M ${hx - capR * Math.cos(0.15)} ${headY - capR * Math.sin(0.15)} A ${capR} ${capR} 0 0 1 ${hx + capR * Math.cos(0.3)} ${headY - capR * Math.sin(0.3)} Z`} />
          <path d={`M ${hx + headR - 6} ${headY - 8} Q ${hx + headR + 10} ${headY - 9} ${hx + headR + 16} ${headY - 4} L ${hx + headR - 4} ${headY - 4} Z`} />
          <path d={`M ${hx + headR - 6} ${headY - 8} Q ${hx + headR + 10} ${headY - 9} ${hx + headR + 16} ${headY - 4} L ${hx + headR - 4} ${headY - 4} Z`} fill="#000" opacity={0.2} />
        </g>
      )}
    </g>
  );

  const flash = pose.flash;
  const propBack = rig?.prop && <PropEl prop={rig.prop} part="back" />;
  const propFront = rig?.prop && <PropEl prop={rig.prop} part="front" />;
  return (
    <svg viewBox={crop ? '-62 22 124 266' : '-110 0 220 300'} className={className} {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
      <defs>
        <clipPath id={floorId}>
          <rect x={-200} y={-100} width={400} height={GROUND + 101} />
        </clipPath>
        {/* bands of the body outline, in the body frame (inside the lean) */}
        <clipPath id={topId}>
          <path d={topCut} />
        </clipPath>
        <clipPath id={shortsId}>
          <rect x={hipX - 60} y={shortsFrom} width={120} height={60} />
        </clipPath>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#e12ed2" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#e12ed2" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={GROUND + 1} rx={70} ry={10} fill={`url(#${glowId})`} opacity={0.25 + 0.6 * flash} />
      <line x1={-80} y1={GROUND + 1} x2={80} y2={GROUND + 1} stroke="#8a4dff" strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={4} cy={GROUND + 1} rx={30 - lift * 0.6} ry={3.5} fill="#000" opacity={0.55} />

      {ropeBehind && rope}
      {/* The body never goes through the floor (hair when lying down, a toe on a push-up). */}
      <g clipPath={`url(#${floorId})`}>
      {propBack}
      {armEl(arms[0])}
      {legEl(legs[0])}
      {legEl(legs[1])}

      <g transform={`rotate(${lean} ${hipX} ${hipY})`}>
        {/* neck, then pelvis and shorts, then the torso and its top */}
        <rect x={hx - 7} y={neckTop.y} width={12} height={shoulderY - neckTop.y + 10} rx={5} fill={skin} />
        <path d={body} fill={skin} />
        <g clipPath={`url(#${shortsId})`}>
          <path d={body} fill={look.shortsColor} />
        </g>
        <g clipPath={`url(#${topId})`} fill={look.topColor}>
          <path d={body} />
        </g>
        {head}
      </g>

      {propFront}
      {armEl(arms[1])}
      </g>
      {!ropeBehind && rope}
    </svg>
  );
}

const METAL = '#a7a2b0';
const METAL_DARK = '#6c6776';
const MAT = '#3b2552';

/** Gym kit for the full-body poses: a pull-up bar, a dip rail, a mat.
 *  `back` is drawn behind the body; `front` is the near end of the pull-up bar,
 *  in front of the body (the chin goes over it) and under the near hand. */
function PropEl({ prop, part }: { prop: Prop; part: 'back' | 'front' }) {
  if (prop.kind === 'mat') {
    return part === 'back' ? <rect x={prop.x1} y={GROUND - 5} width={prop.x2 - prop.x1} height={6} rx={3} fill={MAT} /> : null;
  }
  if (prop.kind === 'rail') {
    return part === 'back' ? (
      <g strokeLinecap="round">
        <path d={`M ${prop.x1 + 8} ${GROUND} L ${prop.x1 + 8} ${prop.y} M ${prop.x2 - 8} ${GROUND} L ${prop.x2 - 8} ${prop.y}`} stroke={METAL_DARK} strokeWidth={6} />
        <path d={`M ${prop.x1} ${prop.y} L ${prop.x2} ${prop.y}`} stroke={METAL} strokeWidth={8} />
      </g>
    ) : null;
  }
  // Pull-up bar seen from its end, held by a frame from behind.
  const { at } = prop;
  const top = at.y - 20;
  if (part === 'front') return <circle cx={at.x} cy={at.y} r={7} fill={METAL} />;
  return <path d={`M -78 ${GROUND} L -78 ${top} L ${at.x} ${top} L ${at.x} ${at.y}`} fill="none" stroke={METAL_DARK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
}
