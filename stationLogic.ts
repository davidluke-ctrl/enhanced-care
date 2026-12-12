// Marking rules for the vertical mattress station. No React here, so the rules can be tested on their own.

export type Pt = { x: number; y: number };
// The wound runs left to right from x0 to x1 along the line y = yc. mm = screen points per millimetre.
export type Wound = { x0: number; x1: number; yc: number; mm: number };
export type Pass = { a: Pt; b: Pt }; // where the needle went in (a) and came out (b)
export type Stitch = { far: Pass; near: Pass }; // one finished vertical mattress

export const STITCHES_NEEDED = 3;
export const FAR_MM: [number, number] = [5, 11]; // far bites: about 6–8 mm from the edge
export const NEAR_MM: [number, number] = [0.6, 3.5]; // near bites: about 1–2 mm from the edge
export const MAX_TILT_DEG = 25; // how far off a right angle to the wound a bite can be
export const SAME_LINE_MM = 3.5; // the near–near bite must come back on the same line
export const SPACING_MM = 6; // stitches about 1 cm apart, never closer than this
export const END_MARGIN_MM = 2; // keep stitches within the wound
export const PENALTY_CHOICE_MS = 10000;
export const PENALTY_STITCH_MS = 5000;

export type Verdict =
  | { kind: 'ignore' } // a tap or tiny scribble: no penalty
  | { kind: 'far' } // far–far bite accepted
  | { kind: 'near' } // near–near bite accepted: the stitch is finished
  | { kind: 'wrong'; message: string }; // out of position: time penalty

const side = (p: Pt, w: Wound) => Math.sign(p.y - w.yc);
const distMm = (p: Pt, w: Wound) => Math.abs(p.y - w.yc) / w.mm;
const wrong = (message: string): Verdict => ({ kind: 'wrong', message });

export const axisOf = (s: Stitch) => (s.far.a.x + s.far.b.x + s.near.a.x + s.near.b.x) / 4;

// Mark one finger stroke. pendingFar is the far–far bite waiting for its near–near partner.
export function judge(points: Pt[], w: Wound, pendingFar: Pass | null, done: Stitch[]): Verdict {
  if (points.length < 2) return { kind: 'ignore' };
  const a = points[0];
  const b = points[points.length - 1];
  if (Math.hypot(b.x - a.x, b.y - a.y) < 3 * w.mm) return { kind: 'ignore' };

  const sa = side(a, w);
  const sb = side(b, w);
  if (sa === 0 || sb === 0 || sa === sb) return wrong('Go across the wound: start on one side and finish on the other.');
  const tilt = (Math.atan2(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) * 180) / Math.PI;
  if (tilt > MAX_TILT_DEG) return wrong('Keep the needle straight across the wound, at right angles to it.');
  const mx = (a.x + b.x) / 2;
  if (mx < w.x0 + END_MARGIN_MM * w.mm || mx > w.x1 - END_MARGIN_MM * w.mm) {
    return wrong('Keep your stitches within the length of the wound.');
  }
  const da = distMm(a, w);
  const db = distMm(b, w);

  if (!pendingFar) {
    if (da <= NEAR_MM[1] && db <= NEAR_MM[1]) {
      return wrong("That's a near bite. Start with the far bites (far–far), then come back near–near.");
    }
    if (Math.min(da, db) < FAR_MM[0]) return wrong('Go further out: far bites are about 6–8 mm from the edge on both sides.');
    if (Math.max(da, db) > FAR_MM[1]) return wrong('Too far out: about 6–8 mm from the edge is enough.');
    for (const s of done) {
      if (Math.abs(mx - axisOf(s)) < SPACING_MM * w.mm) return wrong('Space your stitches about 1 cm apart.');
    }
    return { kind: 'far' };
  }

  // the way back: near–near, on the same line, in the opposite direction
  if (Math.abs(mx - (pendingFar.a.x + pendingFar.b.x) / 2) > SAME_LINE_MM * w.mm) {
    return wrong('Come back on the same line as your far bites.');
  }
  if (sa !== side(pendingFar.b, w)) {
    return wrong('Come back the other way, so both ends finish on the same side for the knot.');
  }
  if (da >= FAR_MM[0] && db >= FAR_MM[0]) {
    return wrong("That's another far bite. The way back is near–near, about 1–2 mm from the edge.");
  }
  if (Math.max(da, db) > NEAR_MM[1]) return wrong('Closer to the edge: near bites are about 1–2 mm out.');
  if (Math.min(da, db) < NEAR_MM[0]) return wrong('A little further from the edge, about 1–2 mm, so the bite holds.');
  return { kind: 'near' };
}

// Where to draw a finished stitch: all four needle points lined up across the wound, the knot on the first side
export function threadGeometry(s: Stitch, w: Wound) {
  const x = axisOf(s);
  const k = side(s.far.a, w); // the side the knot is tied on
  const at = (p: Pt, sgn: number) => ({ x, y: w.yc + sgn * distMm(p, w) * w.mm });
  return {
    farA: at(s.far.a, k),
    farB: at(s.far.b, -k),
    nearB: at(s.near.a, -k),
    nearA: at(s.near.b, k),
    knotSide: k,
  };
}

export function formatTime(ms: number) {
  const t = Math.max(0, Math.round(ms / 100)); // tenths of a second
  const m = Math.floor(t / 600);
  const s = Math.floor((t % 600) / 10);
  return `${m}:${String(s).padStart(2, '0')}.${t % 10}`;
}

export function shuffle<T>(items: T[]): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
