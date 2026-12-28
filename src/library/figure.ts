/**
 * Turns a short description of a movement into lines and circles to draw.
 *
 * Everything is on a 200-wide grid with y pointing down and the floor at 150.
 * Side-on figures face right. Angles are in degrees: 0 points down, 90 points
 * forward (right), 180 points up. Limbs always keep their length, so a movement
 * only has to say where the hands, feet and hips go.
 */
export type Point = [number, number];

export interface Pose {
  hip: Point;
  /** How far the torso tips forward from upright. */
  lean?: number;
  /** One of these places each arm: a fixed point, [forward, up] from the shoulder, or [upper arm, forearm] angles. */
  hand?: Point; grip?: Point; arm?: Point;
  hand2?: Point; arm2?: Point;
  /** And one of these places each leg. */
  foot?: Point; leg?: Point;
  foot2?: Point; leg2?: Point;
  toe?: number; toe2?: number;
  shrug?: number;
  torso?: number;
}

export type Joint = 'hand' | 'hand2' | 'elbow' | 'shoulder' | 'hip' | 'foot';
export type Prop =
  | { kind: 'plate' | 'dumbbell' | 'kettlebell' | 'roller'; at: Joint; size?: number; shift?: Point }
  | { kind: 'barbell'; plate: number; reach: number }
  | { kind: 'cable'; from: Point; to?: Joint }
  | { kind: 'pole'; from: Point }
  | { kind: 'footplate' };

export interface Scenery { line?: [Point, Point]; width?: number; dot?: Point; size?: number }

export interface Motion {
  view?: 'side' | 'front';
  frames: Pose[];
  /** there-and-back (default), round and round, or start over from the first frame. */
  play?: 'back' | 'loop' | 'restart';
  /** Seconds between two frames. */
  pace?: number;
  /** Which way each joint bends. */
  elbow?: Point; knee?: Point; knee2?: Point;
  legLength?: Point;
  props?: Prop[];
  scenery?: Scenery[];
}

export type Tone = 'near' | 'far' | 'gear' | 'scene';
export type Shape =
  | { kind: 'line'; from: Point; to: Point; width: number; tone: Tone }
  | { kind: 'circle'; at: Point; radius: number; tone: Tone };

const TORSO = 44, ARM: Point = [20, 20], LEG: Point = [28, 28], FOOT = 10, HEAD = 9;
const rad = (deg: number) => (deg * Math.PI) / 180;
const along = (from: Point, angle: number, length: number): Point =>
  [from[0] + Math.sin(rad(angle)) * length, from[1] + Math.cos(rad(angle)) * length];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Finds the elbow or knee for a limb that has to reach a point. */
function reach(from: Point, to: Point, [a, b]: Point, bend: Point): [Point, Point] {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const real = Math.hypot(dx, dy) || 0.001;
  const d = Math.min(Math.max(real, Math.abs(a - b) + 0.01), a + b - 0.01);
  const ux = dx / real, uy = dy / real;
  const k = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - k * k));
  const side = -uy * bend[0] + ux * bend[1] >= 0 ? 1 : -1;
  return [
    [from[0] + ux * k - uy * h * side, from[1] + uy * k + ux * h * side],
    [from[0] + ux * d, from[1] + uy * d],
  ];
}

function blend(a: Pose, b: Pose, t: number): Pose {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(a) as (keyof Pose)[]) {
    const x = a[key], y = b[key] ?? x;
    out[key] = Array.isArray(x) && Array.isArray(y) ? [mix(x[0], y[0], t), mix(x[1], y[1], t)] : mix(x as number, y as number, t);
  }
  return out as unknown as Pose;
}

const stepsIn = (m: Motion) =>
  m.play === 'loop' ? m.frames.length : m.play === 'restart' ? m.frames.length - 0.4 : (m.frames.length - 1) * 2;

/** How long one repetition lasts, in seconds. */
export const cycleSeconds = (m: Motion) => stepsIn(m) * (m.pace ?? 1.1);

/** The pose at a moment, where progress runs from 0 to 1 over one repetition. */
export function poseAt(m: Motion, progress: number): Pose {
  const n = m.frames.length;
  let at = (progress % 1) * stepsIn(m);
  if (m.play === 'loop') at %= n;
  else if (m.play === 'restart') at = Math.min(at, n - 1);
  else if (at > n - 1) at = (n - 1) * 2 - at;
  const i = Math.min(Math.floor(at), n - 1), raw = at - i;
  return blend(m.frames[i]!, m.frames[(i + 1) % n]!, raw * raw * (3 - 2 * raw));
}

interface Limb { root: Point; mid: Point; end: Point }

export function solve(m: Motion, pose: Pose) {
  const front = m.view === 'front';
  const lean = pose.lean ?? 0;
  const shoulder = along(pose.hip, 180 - lean, pose.torso ?? TORSO);
  const forward: Point = [Math.cos(rad(lean)), Math.sin(rad(lean))];
  const up: Point = [Math.sin(rad(lean)), -Math.cos(rad(lean))];

  const limb = (root: Point, point: Point | undefined, angles: Point | undefined, lengths: Point, bend: Point, flip: 1 | -1): Limb => {
    if (angles) {
      const mid = along(root, angles[0] * flip, lengths[0]);
      return { root, mid, end: along(mid, angles[1] * flip, lengths[1]) };
    }
    const [mid, end] = reach(root, point ?? root, lengths, [bend[0] * flip, bend[1]]);
    return { root, mid, end };
  };

  const arm = (flip: 1 | -1, point?: Point, angles?: Point) => {
    const root: Point = [shoulder[0] + (front ? 9 * flip : 0), shoulder[1] - (pose.shrug ?? 0)];
    const target: Point | undefined = point ?? (pose.grip && [
      root[0] + (forward[0] * pose.grip[0] + up[0] * pose.grip[1]) * (front ? flip : 1),
      root[1] + forward[1] * pose.grip[0] + up[1] * pose.grip[1],
    ]);
    return limb(root, target, angles, ARM, m.elbow ?? (front ? [1, 1] : [-1, 1]), flip);
  };
  const leg = (flip: 1 | -1, bend: Point, point?: Point, angles?: Point) =>
    limb([pose.hip[0] + (front ? 5 * flip : 0), pose.hip[1]], point, angles, m.legLength ?? LEG, bend, flip);

  const knee = m.knee ?? [1, -0.2];
  // On a front view the second limb is the mirror image unless it is given its own place.
  const mirror = (p?: Point): Point | undefined => p && [200 - p[0], p[1]];
  const second = front ? -1 : 1;
  const hasArm2 = front || !!(pose.hand2 || pose.arm2);
  const hasLeg2 = front || !!(pose.foot2 || pose.leg2);
  const a1 = arm(1, pose.hand, pose.arm);
  const a2 = hasArm2 ? arm(second, pose.hand2 ?? (front ? mirror(pose.hand) : undefined), pose.arm2 ?? (front ? pose.arm : undefined)) : null;
  const l1 = leg(1, knee, pose.foot, pose.leg);
  const l2 = hasLeg2 ? leg(second, m.knee2 ?? knee, pose.foot2 ?? (front ? mirror(pose.foot) : undefined), pose.leg2 ?? (front ? pose.leg : undefined)) : null;
  return { front, shoulder, up, a1, a2, l1, l2 };
}

export function shapesAt(m: Motion, progress: number): Shape[] {
  const pose = poseAt(m, progress);
  const { front, shoulder, up, a1, a2, l1, l2 } = solve(m, pose);
  const body: Shape[] = [], gear: Shape[] = [], behind: Shape[] = [];
  const line = (from: Point, to: Point, width: number, tone: Tone): Shape => ({ kind: 'line', from, to, width, tone });

  for (const s of m.scenery ?? []) {
    if (s.line) behind.push(line(s.line[0], s.line[1], s.width ?? 5, 'scene'));
    if (s.dot) behind.push({ kind: 'circle', at: s.dot, radius: s.size ?? 3, tone: 'scene' });
  }

  const drawLeg = (l: Limb, tone: Tone, toe: number, flip: number) => [
    line(l.root, l.mid, 9, tone), line(l.mid, l.end, 7.5, tone),
    line(l.end, front ? [l.end[0] + 4 * flip, l.end[1] + 1] : along(l.end, toe, FOOT), 5.5, tone),
  ];
  const drawArm = (l: Limb, tone: Tone) => [line(l.root, l.mid, 7, tone), line(l.mid, l.end, 6, tone)];

  if (l2) body.push(...drawLeg(l2, front ? 'near' : 'far', pose.toe2 ?? 90, -1));
  if (a2 && !front) body.push(...drawArm(a2, 'far'));
  body.push(...drawLeg(l1, 'near', pose.toe ?? 90, 1));
  body.push(line(pose.hip, shoulder, front ? 18 : 13, 'near'));
  body.push({ kind: 'circle', at: [shoulder[0] + up[0] * 17, shoulder[1] + up[1] * 17], radius: HEAD, tone: 'near' });
  if (a2 && front) body.push(...drawArm(a2, 'near'));

  const joints: Record<Joint, Point> = {
    hand: a1.end, hand2: a2?.end ?? a1.end, elbow: a1.mid, shoulder, hip: pose.hip, foot: l1.end,
  };
  const hold = (p: Extract<Prop, { size?: number }>, at: Point) => {
    const c: Point = [at[0] + (p.shift?.[0] ?? 0), at[1] + (p.shift?.[1] ?? 0)];
    if (p.kind === 'dumbbell') {
      gear.push(line([c[0] - 6, c[1]], [c[0] + 6, c[1]], 3, 'gear'), line([c[0] - 7, c[1] - 3], [c[0] - 7, c[1] + 3], 5, 'gear'), line([c[0] + 7, c[1] - 3], [c[0] + 7, c[1] + 3], 5, 'gear'));
    } else if (p.kind === 'kettlebell') {
      const dx = a1.end[0] - a1.mid[0], dy = a1.end[1] - a1.mid[1], n = Math.hypot(dx, dy) || 1;
      gear.push({ kind: 'circle', at: [c[0] + (dx / n) * 9, c[1] + (dy / n) * 9], radius: p.size ?? 8, tone: 'gear' });
    } else gear.push({ kind: 'circle', at: c, radius: p.size ?? 14, tone: 'gear' });
  };
  for (const p of m.props ?? []) {
    if (p.kind === 'cable') behind.push(line(p.from, joints[p.to ?? 'hand'], 1.5, 'gear'));
    else if (p.kind === 'pole') gear.push(line(p.from, joints.hand, 4, 'gear'));
    else if (p.kind === 'barbell') {
      const y = a1.end[1], mid = (a1.end[0] + joints.hand2[0]) / 2;
      gear.push(line([mid - p.reach, y], [mid + p.reach, y], 3, 'gear'));
      if (p.plate) for (const s of [-1, 1]) gear.push(line([mid + s * (p.reach - 6), y - p.plate + 3], [mid + s * (p.reach - 6), y + p.plate - 3], 7, 'gear'));
    } else if (p.kind === 'footplate') {
      const f = joints.foot;
      behind.push(line([f[0] - 11, f[1] - 19], [f[0] + 17, f[1] + 10], 5, 'gear'));
    } else hold(p, joints[p.at]);
  }
  // Front-on weights are held on both sides.
  if (front) for (const p of m.props ?? []) if (p.kind === 'dumbbell' && p.at === 'hand') hold(p, joints.hand2);
  const nearArm = drawArm(a1, 'near');
  return [...behind, ...body, ...gear, ...nearArm];
}
