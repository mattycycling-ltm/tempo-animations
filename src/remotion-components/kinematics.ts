/**
 * Geometric Inverse Kinematics solver.
 * Returns the middle joint coordinate (elbow/knee) for a given start (shoulder/hip)
 * and end (hand/foot) point, keeping the lengths of the two segments constant.
 *
 * @param p1x - Start point X (e.g. shoulder)
 * @param p1y - Start point Y
 * @param p2x - End point X (e.g. hand)
 * @param p2y - End point Y
 * @param len1 - Length of first segment (e.g. upper arm)
 * @param len2 - Length of second segment (e.g. forearm)
 * @param flip - Bend direction: 1 or -1
 */
export function solveIK(
  p1x: number, p1y: number,
  p2x: number, p2y: number,
  len1: number,
  len2: number,
  flip: number
) {
  const dx = p2x - p1x;
  const dy = p2y - p1y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  
  // Clamp target distance to exactly maximum length to allow 100% straight limbs
  const d = Math.max(5, Math.min(dist, len1 + len2));
  
  const cosA = (len1 * len1 + d * d - len2 * len2) / (2 * len1 * d);
  const a = Math.acos(Math.max(-1, Math.min(1, cosA)));
  
  const angle = Math.atan2(dy, dx) + flip * a;
  return {
    x: p1x + Math.cos(angle) * len1,
    y: p1y + Math.sin(angle) * len1,
  };
}
