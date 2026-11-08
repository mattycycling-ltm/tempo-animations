import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  C_BODY,
  C_BACK,
  C_ACCENT,
  SW_TORSO,
  SW_LIMB,
  SW_ARM,
  HEAD_R,
} from "./figureConstants";

const THIGH = 70;
const SHIN  = 60;

// IK Solver: thigh + shin of fixed length, knee always bends forward (right side)
function getKnee(hX: number, hY: number, pX: number, pY: number) {
  const dx = pX - hX;
  const dy = pY - hY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  // Clamp so we never exceed reach
  const d = Math.min(dist, THIGH + SHIN - 0.5);
  // Law of cosines — angle at hip between thigh and hip→pedal line
  const cosA = (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d);
  const a = Math.acos(Math.max(-1, Math.min(1, cosA)));
  // Subtract a → knee lands on the forward (right-facing) side
  const kneeAngle = Math.atan2(dy, dx) - a;
  return {
    kX: hX + Math.cos(kneeAngle) * THIGH,
    kY: hY + Math.sin(kneeAngle) * THIGH,
  };
}

export const CyclistFigure: React.FC<{ bpm: number }> = ({ bpm }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Each beat = half-revolution (180 deg), 2 beats = 1 full revolution (360 deg)
  const beatFrames = fps * (60 / bpm);
  const beatNum = Math.floor(frame / beatFrames);
  const beatPhase = (frame % beatFrames) / beatFrames;
  // Ease in-out (smoothstep)
  const eased = beatPhase * beatPhase * (3 - 2 * beatPhase);
  const angle = (beatNum + eased) * Math.PI; // half revolution per beat

  const crankR = 52;
  const cx = 150;
  const cy = 130;

  // Hip (waist)
  const hipX = cx - 25;
  const hipY = cy - 80;

  // Shoulder and head
  const shldrX = hipX + 35;
  const shldrY = hipY - 45;
  const headX = shldrX + 10;
  const headY = shldrY - HEAD_R;

  // Bike points
  const saddleX = hipX;
  const saddleY = hipY + 5;
  const barX = cx + 40;
  const barY = cy - 100;

  // Far/Back Hip and Near/Front Hip offset for 3D depth
  const backHipX = hipX + 4;
  const backHipY = hipY - 4;
  const backShldrX = shldrX + 4;
  const backShldrY = shldrY - 4;

  // Two pedal positions, 180° apart
  const p1x = cx + Math.cos(angle) * crankR;
  const p1y = cy + Math.sin(angle) * crankR;
  const p2x = cx + Math.cos(angle + Math.PI) * crankR;
  const p2y = cy + Math.sin(angle + Math.PI) * crankR;

  // Knee joints
  const k1 = getKnee(hipX, hipY, p1x, p1y); // front leg
  const k2 = getKnee(backHipX, backHipY, p2x, p2y); // back leg

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "35%",
        transform: "translate(-50%, -50%)",
        width: 560,
        zIndex: 4,
      }}
    >
      <svg viewBox="40 -30 220 250" width="100%" style={{ height: 'auto' }} overflow="visible">
        {/* ── BICYCLE FRAME (Static, dark gray) ── */}
        {/* Wheels outline (partial view in box) */}
        <circle cx={cx - 100} cy={cy} r={65} fill="none" stroke="#222" strokeWidth={3} />
        <circle cx={cx + 100} cy={cy} r={65} fill="none" stroke="#222" strokeWidth={3} />
        
        {/* Rear stays & chainstays */}
        <line x1={cx - 100} y1={cy} x2={hipX} y2={saddleY} stroke="#333" strokeWidth={3} />
        <line x1={cx - 100} y1={cy} x2={cx} y2={cy} stroke="#333" strokeWidth={3} />
        
        {/* Main Triangle */}
        <line x1={hipX} y1={saddleY} x2={cx} y2={cy} stroke="#333" strokeWidth={4} />
        <line x1={hipX} y1={saddleY} x2={barX - 10} y2={barY + 15} stroke="#333" strokeWidth={4} />
        <line x1={cx} y1={cy} x2={barX - 10} y2={barY + 15} stroke="#333" strokeWidth={4} />
        
        {/* Fork & Stem */}
        <line x1={barX - 10} y1={barY + 15} x2={cx + 100} y2={cy} stroke="#333" strokeWidth={3} />
        <line x1={barX - 10} y1={barY + 15} x2={barX} y2={barY} stroke="#333" strokeWidth={4} />
        
        {/* Handlebars */}
        <path d={`M ${barX - 5} ${barY} L ${barX + 5} ${barY} Q ${barX + 15} ${barY + 5} ${barX + 10} ${barY + 15}`} 
              fill="none" stroke="#333" strokeWidth={3} strokeLinecap="round" />

        {/* Saddle seat */}
        <line x1={saddleX - 15} y1={saddleY} x2={saddleX + 10} y2={saddleY} stroke="#222" strokeWidth={6} strokeLinecap="round" />

        {/* Crank circle & axle */}
        <circle cx={cx} cy={cy} r={crankR} fill="none" stroke="#222" strokeWidth={3} strokeDasharray="4 4" />
        <circle cx={cx} cy={cy} r={7} fill="#444" />

        {/* ── BACK LIMBS (Dimmed, 0.6 opacity) ── */}
        {/* Back Leg */}
        <line x1={backHipX} y1={backHipY} x2={k2.kX} y2={k2.kY} stroke={C_BACK} strokeWidth={SW_LIMB} strokeLinecap="round" opacity={0.6} />
        <line x1={k2.kX} y1={k2.kY} x2={p2x} y2={p2y} stroke={C_BACK} strokeWidth={SW_LIMB} strokeLinecap="round" opacity={0.6} />
        <circle cx={p2x} cy={p2y} r={7} fill={C_BACK} opacity={0.6} />

        {/* Back Arm */}
        <line x1={backShldrX} y1={backShldrY} x2={barX} y2={barY} stroke={C_BACK} strokeWidth={SW_ARM} strokeLinecap="round" opacity={0.6} />

        {/* ── TORSO & HEAD (Full opacity C_BODY) ── */}
        <line x1={shldrX} y1={shldrY} x2={hipX} y2={hipY} stroke={C_BODY} strokeWidth={SW_TORSO} strokeLinecap="round" />
        <circle cx={headX} cy={headY} r={HEAD_R} fill={C_BODY} />

        {/* ── FRONT LIMBS (Full opacity C_BODY) ── */}
        {/* Front Leg */}
        <line x1={hipX} y1={hipY} x2={k1.kX} y2={k1.kY} stroke={C_BODY} strokeWidth={SW_LIMB} strokeLinecap="round" />
        <line x1={k1.kX} y1={k1.kY} x2={p1x} y2={p1y} stroke={C_BODY} strokeWidth={SW_LIMB} strokeLinecap="round" />
        <circle cx={p1x} cy={p1y} r={8} fill={C_ACCENT} />

        {/* Front Arm */}
        <line x1={shldrX} y1={shldrY} x2={barX} y2={barY} stroke={C_BODY} strokeWidth={SW_ARM} strokeLinecap="round" />
      </svg>
    </div>
  );
};
