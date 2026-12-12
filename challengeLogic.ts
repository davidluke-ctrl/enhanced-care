// Marking rules for the suturing and tying challenges (one per red-branch skill).
// No React here, so every rule can be tested on its own. Screen points: x runs right, y runs down.
import { END_MARGIN_MM, MAX_TILT_DEG } from './stationLogic';
import type { Pt, Wound } from './stationLogic';

export type { Pt, Wound };

export const PENALTY_MOVE_MS = 5000; // a stitch, wrap, pull or cut done wrong

export type Ignore = { kind: 'ignore' }; // a tap or tiny scribble: no penalty
export type Wrong = { kind: 'wrong'; message: string }; // a mistake: time penalty
export const IGNORE: Ignore = { kind: 'ignore' };
export const wrong = (message: string): Wrong => ({ kind: 'wrong', message });

const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
const deg = (r: number) => (r * 180) / Math.PI;
const first = (p: Pt[]) => p[0];
const last = (p: Pt[]) => p[p.length - 1];

// A tap: the finger barely moved. Returns where, or null for a real stroke.
export function tapAt(points: Pt[], mm: number): Pt | null {
  if (!points.length) return null;
  return dist(first(points), last(points)) < 2.5 * mm ? first(points) : null;
}

/* =================================================================== */
/* Wound pads: simple, horizontal mattress (and the vertical mattress)  */
/* =================================================================== */

// A straight wound across the middle of a panel, lengthMm long, filling `fill` of the width
export function woundIn(w: number, h: number, lengthMm: number, fill: number): Wound {
  const len = w * fill;
  return { x0: (w - len) / 2, x1: (w + len) / 2, yc: h / 2, mm: len / lengthMm };
}

export type Cross = { a: Pt; b: Pt }; // one pass of the needle across the wound: in at a, out at b
export const crossX = (c: Cross) => (c.a.x + c.b.x) / 2;
export const sideOf = (p: Pt, w: Wound) => Math.sign(p.y - w.yc);
export const fromEdgeMm = (p: Pt, w: Wound) => Math.abs(p.y - w.yc) / w.mm;

export const BITE_MM: [number, number] = [3, 8]; // simple and horizontal mattress bites: about 5 mm from the edge
export const MATCH_MM = 2; // both ends of a bite level with each other

type Checked = Ignore | Wrong | { kind: 'ok'; cross: Cross; x: number; da: number; db: number };

// One pass across the wound: in on one side and out on the other, at right angles, within the
// wound's length, about 5 mm from the edge on both sides.
function checkPass(points: Pt[], w: Wound): Checked {
  if (points.length < 2) return IGNORE;
  const a = first(points);
  const b = last(points);
  if (dist(a, b) < 2 * w.mm) return IGNORE;
  const sa = sideOf(a, w);
  const sb = sideOf(b, w);
  if (sa === 0 || sb === 0 || sa === sb) return wrong('Go across the wound: start on one side and finish on the other.');
  const tilt = deg(Math.atan2(Math.abs(b.x - a.x), Math.abs(b.y - a.y)));
  if (tilt > MAX_TILT_DEG) return wrong('Keep the needle straight across the wound, at right angles to it.');
  const x = (a.x + b.x) / 2;
  if (x < w.x0 + END_MARGIN_MM * w.mm || x > w.x1 - END_MARGIN_MM * w.mm) return wrong('Keep your stitches within the length of the wound.');
  const da = fromEdgeMm(a, w);
  const db = fromEdgeMm(b, w);
  if (Math.min(da, db) < BITE_MM[0]) return wrong('Too close to the edge: go in about 5 mm out, so the stitch holds.');
  if (Math.max(da, db) > BITE_MM[1]) return wrong('Too far out: about 5 mm from the edge is enough.');
  if (Math.abs(da - db) > MATCH_MM) return wrong('Match your bites: the same distance from the edge on both sides.');
  return { kind: 'ok', cross: { a, b }, x, da, db };
}

/* ---------- α Simple interrupted ---------- */

export const SIMPLE_NEEDED = 3;
export const SIMPLE_SPACING_MM = 6; // about 1 cm apart, never closer than this

export function judgeSimple(points: Pt[], w: Wound, done: Cross[]): Ignore | Wrong | { kind: 'stitch' } {
  const c = checkPass(points, w);
  if (c.kind !== 'ok') return c;
  if (done.some((s) => Math.abs(c.x - crossX(s)) < SIMPLE_SPACING_MM * w.mm)) return wrong('Space your stitches about 1 cm apart.');
  return { kind: 'stitch' };
}

/* ---------- β Horizontal mattress ---------- */

export const HORIZONTAL_NEEDED = 3;
export const STEP_MM: [number, number] = [3.5, 8]; // step along the far side about 5 mm
export const GAP_MM = 4; // healthy skin between neighbouring stitches
export type HStitch = { first: Cross; second: Cross };

export function judgeHorizontal(points: Pt[], w: Wound, pending: Cross | null, done: HStitch[]): Ignore | Wrong | { kind: 'first' } | { kind: 'second' } {
  const c = checkPass(points, w);
  if (c.kind !== 'ok') return c;
  for (const s of done) {
    const lo = Math.min(crossX(s.first), crossX(s.second)) - GAP_MM * w.mm;
    const hi = Math.max(crossX(s.first), crossX(s.second)) + GAP_MM * w.mm;
    if (c.x > lo && c.x < hi) return wrong('Leave a gap of healthy skin between your stitches.');
  }
  if (!pending) return { kind: 'first' };
  // the way back: stepped along, the other way, level with the first bite
  if (sideOf(c.cross.a, w) !== sideOf(pending.b, w)) return wrong('Come back the other way, so both ends finish on your side for the knot.');
  const step = Math.abs(c.x - crossX(pending)) / w.mm;
  if (step < STEP_MM[0]) return wrong('Step further along: about 5 mm from your first bite.');
  if (step > STEP_MM[1]) return wrong('Too far along: about 5 mm from your first bite is enough.');
  const was = (fromEdgeMm(pending.a, w) + fromEdgeMm(pending.b, w)) / 2;
  if (Math.abs((c.da + c.db) / 2 - was) > 2.5) return wrong('Keep both bites the same distance from the edges, like the sides of a rectangle.');
  return { kind: 'second' };
}

/* =================================================================== */
/* ζ Subcuticular                                                        */
/* =================================================================== */

// A shorter wound, drawn larger, with room beyond each end to start and finish
export function subcutWoundIn(w: number, h: number): Wound {
  const mm = (w - 24) / 47;
  const x0 = 12 + 13.5 * mm;
  return { x0, x1: x0 + 20 * mm, yc: h / 2, mm };
}

export const SUB_BAND_MM: [number, number] = [0.4, 4]; // in the dermis, just under the edge
export const SUB_BITE_MM: [number, number] = [3, 9]; // small, even bites
export const SUB_TILT_DEG = 25; // parallel to the wound
export const SUB_BEHIND_MM = 4; // a bite may start this far behind the last one...
export const SUB_AHEAD_MM = 1.5; // ...but no further forward than this
export const SUB_OUT_MM: [number, number] = [5, 13]; // start and finish about 1 cm beyond the ends
export const SUB_APEX_MM = 4; // how close to the apex counts as at it

export type Seg = { a: Pt; b: Pt };
export type Bite = Seg & { side: number };
export type SubState = { anchor: Seg | null; bites: Bite[]; finish: Seg | null };
export type SubPhase = 'anchor' | 'bites' | 'finish' | 'done';

export function subPhase(s: SubState, w: Wound): SubPhase {
  if (!s.anchor) return 'anchor';
  if (s.finish) return 'done';
  const lastBite = s.bites[s.bites.length - 1];
  return lastBite && lastBite.b.x >= w.x1 - SUB_APEX_MM * w.mm ? 'finish' : 'bites';
}

const along = (a: Pt, b: Pt) => deg(Math.atan2(Math.abs(b.y - a.y), Math.abs(b.x - a.x))) <= SUB_TILT_DEG;
const nearLine = (p: Pt, w: Wound) => Math.abs(p.y - w.yc) <= 4 * w.mm;

export function judgeSubcut(points: Pt[], w: Wound, s: SubState): Ignore | Wrong | { kind: 'anchor' } | { kind: 'bite'; side: number } | { kind: 'finish' } {
  if (points.length < 2) return IGNORE;
  const a = first(points);
  const b = last(points);
  if (dist(a, b) < 2 * w.mm) return IGNORE;
  const mm = w.mm;
  const phase = subPhase(s, w);

  if (phase === 'anchor') {
    if (!along(a, b) || b.x <= a.x) return wrong('Start beyond the left end and run along the line of the wound, towards it.');
    const out = (w.x0 - a.x) / mm;
    if (out < SUB_OUT_MM[0] || out > SUB_OUT_MM[1] || !nearLine(a, w)) return wrong('Go in about 1 cm beyond the left end of the wound, in line with it.');
    if (Math.abs(b.x - w.x0) > SUB_APEX_MM * mm || !nearLine(b, w)) return wrong('Come out at the apex: the very end of the wound.');
    return { kind: 'anchor' };
  }

  if (phase === 'finish') {
    if (!along(a, b) || b.x <= a.x) return wrong('Finish along the line of the wound, out beyond its right end.');
    if (Math.abs(a.x - w.x1) > SUB_APEX_MM * mm || !nearLine(a, w)) return wrong('Start from the far apex, in line with the wound.');
    const out = (b.x - w.x1) / mm;
    if (out < SUB_OUT_MM[0] || out > SUB_OUT_MM[1] || !nearLine(b, w)) return wrong('Come out about 1 cm beyond the right end of the wound.');
    return { kind: 'finish' };
  }

  // bites, alternating edges, from left to right
  if (b.x > w.x1 + 3 * mm && nearLine(a, w) && nearLine(b, w)) return wrong('Take bites all the way to the far apex before you finish.');
  const sa = sideOf(a, w);
  const sb = sideOf(b, w);
  if (sa === 0 || sa !== sb) return wrong("Each bite stays in one edge: don't cross the wound in the middle of a bite.");
  const da = fromEdgeMm(a, w);
  const db = fromEdgeMm(b, w);
  if (Math.max(da, db) > SUB_BAND_MM[1]) return wrong('Stay close to the edge: the bite runs in the dermis, just under it.');
  if (Math.min(da, db) < SUB_BAND_MM[0]) return wrong('Just under the edge, not in the wound itself.');
  if (!along(a, b)) return wrong('Keep each bite parallel to the wound.');
  if (b.x <= a.x) return wrong('Work along the wound from left to right.');
  const len = (b.x - a.x) / mm;
  if (len < SUB_BITE_MM[0]) return wrong('A little longer: bites about 5 mm long.');
  if (len > SUB_BITE_MM[1]) return wrong('Smaller bites: about 5 mm long.');
  const prev = s.bites[s.bites.length - 1];
  if (prev && prev.side === sa) return wrong('Alternate sides: this bite goes in the opposite edge.');
  const ref = prev ? prev.b.x : (s.anchor as Seg).b.x;
  if (a.x > ref + SUB_AHEAD_MM * mm) return wrong("Don't move forwards as you cross: start level with, or just behind, where you came out.");
  if (a.x < ref - SUB_BEHIND_MM * mm) return wrong('Not so far back: start level with, or just behind, where you came out.');
  if (b.x > w.x1 + 2 * mm) return wrong('Stay within the wound: end your last bite at the far apex.');
  return { kind: 'bite', side: sa };
}

/* =================================================================== */
/* θ Securing a drain (Roman sandal)                                     */
/* =================================================================== */

// The drain comes out of its stab incision at `exit` and runs off to the right along y
export type DrainGeom = { exit: Pt; y: number; half: number; mm: number; w: number };
export function drainIn(w: number, h: number): DrainGeom {
  const mm = (w - 24) / 52;
  return { exit: { x: 12 + 11 * mm, y: h * 0.5 }, y: h * 0.5, half: 3 * mm, mm, w };
}

export const ANCHOR_MM: [number, number] = [2.5, 10]; // the anchoring bite: about 5 mm from where the drain comes out
export const CROSS_GAP_MM: [number, number] = [3, 8.5]; // crossings about 5 mm apart
export const CROSSINGS_NEEDED = 4;
export const TENSION_ZONE: [number, number] = [0.62, 0.86]; // snug: dents the tube without blocking it

export function judgeAnchor(points: Pt[], g: DrainGeom): Ignore | Wrong | { kind: 'anchor'; seg: Seg } {
  if (points.length < 2) return IGNORE;
  const a = first(points);
  const b = last(points);
  if (dist(a, b) < 2 * g.mm) return IGNORE;
  const clear = g.half + 0.6 * g.mm; // the bite must stay off the tube
  const offTube = (p: Pt) => p.x < g.exit.x - 0.5 * g.mm || Math.abs(p.y - g.y) > clear;
  const sameSide = Math.sign(a.y - g.y) === Math.sign(b.y - g.y) || (a.x < g.exit.x && b.x < g.exit.x);
  if (!sameSide || !points.every(offTube)) return wrong("Don't catch the drain: take the bite in the skin beside it.");
  const far = Math.max(dist(a, g.exit), dist(b, g.exit)) / g.mm;
  const near = Math.min(dist(a, g.exit), dist(b, g.exit)) / g.mm;
  if (far > ANCHOR_MM[1]) return wrong('Closer: take the bite about 5 mm from where the drain comes out.');
  if (near < ANCHOR_MM[0]) return wrong('A little further out: about 5 mm from the drain, so the bite holds.');
  return { kind: 'anchor', seg: { a, b } };
}

// Where a stroke crosses the drain's centre line, if it goes right across it
export function crossingX(points: Pt[], g: DrainGeom): number | null {
  const a = first(points);
  const b = last(points);
  if (Math.sign(a.y - g.y) === Math.sign(b.y - g.y)) return null;
  if (Math.abs(a.y - g.y) < g.half || Math.abs(b.y - g.y) < g.half) return null;
  return a.x + ((g.y - a.y) / (b.y - a.y)) * (b.x - a.x);
}

export function judgeCrossing(points: Pt[], g: DrainGeom, fromX: number): Ignore | Wrong | { kind: 'crossing'; x: number } {
  if (points.length < 2) return IGNORE;
  if (dist(first(points), last(points)) < 2 * g.mm) return IGNORE;
  const x = crossingX(points, g);
  if (x === null) return wrong('Cross the ends right over the drain, from one side to the other.');
  const gap = (x - fromX) / g.mm;
  if (gap < CROSS_GAP_MM[0]) return wrong('Further along the drain: about 5 mm from the last one.');
  if (gap > CROSS_GAP_MM[1]) return wrong('Not so far: about 5 mm along from the last one.');
  if (x > g.w - 4 * g.mm) return wrong('Keep the lacing on the skin, close to where the drain comes out.');
  return { kind: 'crossing', x };
}

export type Tension = 'loose' | 'good' | 'tight';
export function tensionOf(level: number, zone: [number, number] = TENSION_ZONE): Tension {
  return level < zone[0] ? 'loose' : level > zone[1] ? 'tight' : 'good';
}

/* =================================================================== */
/* Ties: wraps and loops, pulling through, pushing down, cutting        */
/* =================================================================== */

// How far a stroke turns round a centre, in turns. Positive is clockwise on screen.
export function turnsAround(points: Pt[], c: Pt): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const a0 = Math.atan2(points[i - 1].y - c.y, points[i - 1].x - c.x);
    const a1 = Math.atan2(points[i].y - c.y, points[i].x - c.x);
    let d = a1 - a0;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    total += d;
  }
  return total / (2 * Math.PI);
}

export type Wraps = { kind: 'wraps'; n: number; dir: 1 | -1 };

// Read circles drawn round a point: how many times round, and which way
export function readWraps(points: Pt[], c: Pt, ring: [number, number], round: string): Ignore | Wrong | Wraps {
  if (points.length < 4) return IGNORE;
  const t = turnsAround(points, c);
  const n = Math.abs(t);
  if (n < 0.35) {
    // a loop drawn somewhere else: point them back to the right place
    const mid = { x: points.reduce((q, p) => q + p.x, 0) / points.length, y: points.reduce((q, p) => q + p.y, 0) / points.length };
    return Math.abs(turnsAround(points, mid)) >= 0.75 ? wrong(`Go round ${round}, close to it.`) : IGNORE;
  }
  const inRing = points.filter((p) => dist(p, c) >= ring[0] && dist(p, c) <= ring[1]).length / points.length;
  if (inRing < 0.6) return wrong(`Go round ${round}, close to it.`);
  if (n < 0.75) return wrong('Go all the way round.');
  return { kind: 'wraps', n: n < 1.6 ? 1 : n < 2.6 ? 2 : 3, dir: t > 0 ? 1 : -1 };
}

// Square knots alternate: each throw goes the opposite way to the last
export function checkDirection(dir: 1 | -1, lastDir: 0 | 1 | -1): Wrong | null {
  return lastDir !== 0 && dir === lastDir ? wrong("Go the other way this time, or you'll tie a granny knot, which slips.") : null;
}

// Push a throw down onto the tissue with a fingertip, ending at the knot. Pulling up is the mistake.
export function judgePushDown(points: Pt[], knot: Pt, mm: number): Ignore | Wrong | { kind: 'down' } {
  if (points.length < 2) return IGNORE;
  const a = first(points);
  const b = last(points);
  if (dist(a, b) < 3 * mm) return IGNORE;
  if (b.y < a.y && Math.abs(b.y - a.y) > Math.abs(b.x - a.x)) return wrong('Push it down with your fingertip – pulling up can tear the tissue or pull the tie off.');
  const tilt = deg(Math.atan2(Math.abs(b.x - a.x), Math.abs(b.y - a.y)));
  if (tilt > 40) return wrong('Push straight down onto the knot.');
  if (dist(b, knot) > 9 * mm) return wrong('Push the throw right down onto the knot.');
  return { kind: 'down' };
}

// Cut the ends: a tap on the suture, this far from the knot
export function judgeCut(tap: Pt, knot: Pt, mm: number, target: [number, number], aim: string): Wrong | { kind: 'cut'; mm: number } {
  const d = dist(tap, knot) / mm;
  if (d < target[0]) return wrong(`Too short: leave about ${aim} so the knot can't slip.`);
  if (d > target[1]) return wrong(`Too long: about ${aim} is enough.`);
  return { kind: 'cut', mm: d };
}

/* ---------- δ Instrument tie ---------- */

export type ITieGeom = { knot: Pt; tip: Pt; ring: [number, number]; mm: number; endLen: number; grab: number };
export function itieIn(w: number, h: number): ITieGeom {
  const mm = Math.min(4.2, (w - 24) / 76);
  return { knot: { x: w / 2, y: h * 0.34 }, tip: { x: w / 2, y: h * 0.7 }, ring: [12, 78], mm, endLen: 30 * mm, grab: 26 };
}
// The short end lies to one side of the knot and swaps sides with every throw (that's the hands crossing)
export const shortTip = (g: ITieGeom, side: 1 | -1): Pt => ({ x: g.knot.x + side * g.endLen, y: g.knot.y });

export const ITIE_THROWS = 3;
export const ITIE_CUT_MM: [number, number] = [2.5, 9]; // skin sutures: ends about 5 mm long

// The wraps for throw k (0, 1, 2): two for the first (a surgeon's throw), then one, alternating direction
export function judgeITieWraps(wr: Wraps, k: number, lastDir: 0 | 1 | -1): Wrong | null {
  if (k === 0 && wr.n === 1) return wrong("Wrap twice for the first throw – a surgeon's throw – so it holds while you lay the next.");
  if (k === 0 && wr.n > 2) return wrong('Two wraps are enough for the first throw.');
  if (k > 0 && wr.n > 1) return wrong('Just one wrap for this throw.');
  return checkDirection(wr.dir, lastDir);
}

// Grasp the very end of the short end and pull it through to the other side
export function judgePull(points: Pt[], g: ITieGeom, side: 1 | -1, k: number): Ignore | Wrong | { kind: 'pulled' } {
  if (points.length < 2) return IGNORE;
  const a = first(points);
  const b = last(points);
  if (dist(a, b) < 3 * g.mm) return IGNORE;
  const tipPt = shortTip(g, side);
  if ((a.x - g.knot.x) * side < -g.grab && Math.abs(a.y - g.knot.y) < 40) return wrong("That's the long end. Grasp the short end and pull it through.");
  if (dist(a, tipPt) > g.grab) {
    return (a.x - g.knot.x) * side > 0 && Math.abs(a.y - g.knot.y) < 30
      ? wrong('Grasp the very end of the short end, so it pulls through cleanly.')
      : wrong('Grasp the end of the short end with the needle holder, then pull it through.');
  }
  if ((b.x - g.knot.x) * side > -g.endLen * 0.45) {
    return wrong(k === 1 ? 'Pull it right through to the other side, bringing your hands back.' : 'Pull it right through to the other side, crossing your hands.');
  }
  return { kind: 'pulled' };
}

/* ---------- ε Hand tie ---------- */

export type HTieGeom = { knot: Pt; cross: Pt; ring: [number, number]; mm: number; left: Pt; right: Pt };
export function htieIn(w: number, h: number): HTieGeom {
  const mm = (w - 24) / 58;
  return { knot: { x: w / 2, y: h * 0.66 }, cross: { x: w / 2, y: h * 0.36 }, ring: [12, 76], mm, left: { x: w * 0.17, y: h * 0.13 }, right: { x: w * 0.83, y: h * 0.13 } };
}
export const HTIE_THROWS = 3;
export const TIE_CUT_MM: [number, number] = [1.5, 6]; // ties: ends about 3 mm long
export type HandMove = 'cross' | 'back';
// Hands cross for the first and third throws and come back for the second
export const handsFor = (k: number): HandMove => (k === 1 ? 'back' : 'cross');
export function judgeHands(move: HandMove, k: number): Wrong | null {
  if (move === handsFor(k)) return null;
  return wrong(move === 'back' ? 'Cross your hands for this throw, so it lies flat.' : 'Bring your hands back for this throw – that squares the knot.');
}

/* ---------- η Tying a vessel ---------- */

// Side view, as in the animation: the vessel lies across, coming out of tissue on the left, and the clip
// grips it near its end, tip up. The tie goes round the vessel just beside the jaws, on the tissue side.
export type VesselGeom = {
  vy: number; // the vessel's centre line
  vr: number; // its radius
  x0: number; // where it leaves the tissue
  x1: number; // its cut end
  xc: number; // where the clip grips it
  xt: number; // where the tie sits
  mm: number;
  knot: Pt; // the knot, on top of the vessel
  cross: Pt; // where each throw is made, above
  ring: [number, number];
  zone: [number, number]; // the tie must go round the vessel between these x positions
  left: Pt; // the hands
  right: Pt;
};
export function vesselIn(w: number, h: number): VesselGeom {
  const mm = (w - 24) / 58;
  const vy = h * 0.6;
  const xc = w * 0.7;
  const xt = xc - 4 * mm;
  const vr = 2.4 * mm;
  return {
    vy,
    vr,
    x0: w * 0.2,
    x1: w * 0.84,
    xc,
    xt,
    mm,
    knot: { x: xt, y: vy - vr },
    cross: { x: xt - 10 * mm, y: vy - 14 * mm },
    ring: [12, 70],
    zone: [xc - 8 * mm, xc - 1 * mm],
    left: { x: w * 0.17, y: h * 0.12 },
    right: { x: Math.min(w - 30, xc + 14 * mm), y: h * 0.1 },
  };
}
export const VESSEL_TENSION: [number, number] = [0.62, 0.88];

// Pass the tie right round the vessel, just beside the jaws of the clip, on the tissue side
export function judgePassTie(points: Pt[], g: VesselGeom): Ignore | Wrong | { kind: 'passed'; x: number } {
  if (points.length < 2) return IGNORE;
  const a = first(points);
  const b = last(points);
  if (dist(a, b) < 3 * g.mm) return IGNORE;
  const across = Math.sign(a.y - g.vy) !== Math.sign(b.y - g.vy) && Math.abs(a.y - g.vy) > g.vr && Math.abs(b.y - g.vy) > g.vr;
  if (!across) return wrong('Pass the tie right round behind the vessel, from one side of it to the other.');
  const x = a.x + ((g.vy - a.y) / ((b.y - a.y) || 1)) * (b.x - a.x); // where it goes round the vessel
  if (x > g.xc + 1.5 * g.mm) return wrong("That's beyond the clip. Tie the vessel on the tissue side of the jaws, so the tie can't slip off the end.");
  if (x > g.zone[1]) return wrong('Not round the clip: pass the tie round the vessel just beside its jaws.');
  if (x < g.zone[0]) return wrong('Closer to the clip – right beside its jaws.');
  return { kind: 'passed', x };
}
