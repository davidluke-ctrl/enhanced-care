// What each challenge panel shows, as a plain list of shapes. The app draws them with react-native-svg;
// because there's no React here, the same scenes can be drawn and checked in a browser.
import { threadGeometry } from './stationLogic';
import type { Pass, Pt, Stitch, Wound } from './stationLogic';
import { crossX, fromEdgeMm, shortTip, sideOf } from './challengeLogic';
import type { Cross, DrainGeom, HStitch, HTieGeom, ITieGeom, Seg, SubState, VesselGeom } from './challengeLogic';

export type Prim =
  | { k: 'skin'; x: number; y: number; w: number; h: number; r: number } // skin, with a soft gradient
  | { k: 'rect'; x: number; y: number; w: number; h: number; r?: number; fill?: string; stroke?: string; sw?: number; op?: number }
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number; stroke: string; sw: number; dash?: string; op?: number }
  | { k: 'path'; d: string; fill?: string; stroke?: string; sw?: number; dash?: string; op?: number }
  | { k: 'circle'; cx: number; cy: number; r: number; fill?: string; stroke?: string; sw?: number; dash?: string; op?: number }
  | { k: 'text'; x: number; y: number; text: string; size: number; fill: string; anchor?: 'start' | 'middle' | 'end'; weight?: string };

export const COL = {
  drape: '#1F5C52',
  thread: '#1D4ED8',
  ink: '#8A5540', // guide lines and labels on the skin
  hole: '#5B2523',
  wound: '#7E2328',
  woundEdge: '#C9726A',
  target: '#E8C36A', // where to draw: the gold of the timed stations
  steel: '#B7C0C4',
  steelEdge: '#5E6A70',
  tube: '#F3F7F9',
  tubeEdge: '#8E9CA4',
  vessel: '#D98E86',
  vesselEdge: '#9E4F47',
  plate: '#E4E9EF',
  fat: '#F4E3AE',
  fatEdge: '#D8C07C',
  tissue: '#E7AD97',
  tissueEdge: '#B5735F',
};

const r1 = (n: number) => Math.round(n * 10) / 10;
const P = (p: Pt) => `${r1(p.x)} ${r1(p.y)}`;
const line = (a: Pt, b: Pt, stroke = COL.thread, sw = 3, dash?: string, op?: number): Prim => ({ k: 'line', x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke, sw, dash, op });
const dot = (p: Pt, r: number, fill: string, op?: number): Prim => ({ k: 'circle', cx: p.x, cy: p.y, r, fill, op });
const ring = (p: Pt, r: number, stroke = COL.target, sw = 2.2): Prim => ({ k: 'circle', cx: p.x, cy: p.y, r, stroke, sw, dash: '6 6', op: 0.95 });
const hole = (p: Pt): Prim => dot(p, 2.6, COL.hole);

/* ---------- shared pieces ---------- */

export function pad(w: number, h: number): Prim[] {
  return [
    { k: 'rect', x: 0, y: 0, w, h, fill: COL.drape },
    { k: 'skin', x: 12, y: 12, w: w - 24, h: h - 24, r: 12 },
  ];
}

export function scaleBar(h: number, mm: number): Prim[] {
  return [
    { k: 'path', d: `M22 ${h - 30}V${h - 24}H${r1(22 + 10 * mm)}V${h - 30}`, stroke: COL.ink, sw: 2 },
    { k: 'text', x: 22 + 5 * mm, y: h - 34, text: '1 cm', size: 10, fill: COL.ink, anchor: 'middle', weight: '600' },
  ];
}

// The wound, open by `open` points at its widest; closed, it's just a fine line
export function woundLens(wd: Wound, open = 7): Prim {
  const cx = (wd.x0 + wd.x1) / 2;
  if (open <= 0.5) return { k: 'path', d: `M${r1(wd.x0)} ${r1(wd.yc)}H${r1(wd.x1)}`, stroke: COL.woundEdge, sw: 2 };
  return {
    k: 'path',
    d: `M${r1(wd.x0)} ${r1(wd.yc)} Q${r1(cx)} ${r1(wd.yc - open)} ${r1(wd.x1)} ${r1(wd.yc)} Q${r1(cx)} ${r1(wd.yc + open)} ${r1(wd.x0)} ${r1(wd.yc)} Z`,
    fill: COL.wound,
    stroke: COL.woundEdge,
    sw: 2.5,
  };
}

// Dashed guide lines this many millimetres from the edge, on both sides, labelled on the top side
export function guides(wd: Wound, mms: number[]): Prim[] {
  const out: Prim[] = [];
  for (const d of mms) {
    for (const sg of [-1, 1]) out.push(line({ x: wd.x0 - 14, y: wd.yc + sg * d * wd.mm }, { x: wd.x1 + 14, y: wd.yc + sg * d * wd.mm }, COL.ink, 1.4, '5 6', 0.55));
    out.push({ k: 'text', x: 18, y: wd.yc - d * wd.mm + 3.5, text: `${d} mm`, size: 10, fill: COL.ink, weight: '600' });
  }
  return out;
}

function woundPad(w: number, h: number, wd: Wound, guideMm: number[], open = 7): Prim[] {
  return [...pad(w, h), ...guides(wd, guideMm), woundLens(wd, open), ...scaleBar(h, wd.mm)];
}

// A hand, as a lettered marker
function hand(p: Pt, letter: string): Prim[] {
  return [
    { k: 'circle', cx: p.x, cy: p.y, r: 12, fill: '#FFFFFF', stroke: '#455163', sw: 1.5 },
    { k: 'text', x: p.x, y: p.y + 4.5, text: letter, size: 12.5, fill: '#0E1B2C', anchor: 'middle', weight: '800' },
  ];
}

// A knot of k throws: it grows a little with each one
const knot = (p: Pt, k: number): Prim => dot(p, 2.8 + 1.1 * k, COL.thread);

/* ---------- α simple interrupted ---------- */

export function simpleScene(w: number, h: number, wd: Wound, done: Cross[], closed = false): Prim[] {
  const out = woundPad(w, h, wd, [5], closed ? 0 : 7);
  for (const c of done) {
    const x = crossX(c);
    const sa = sideOf(c.a, wd);
    const ya = wd.yc + sa * fromEdgeMm(c.a, wd) * wd.mm;
    const yb = wd.yc - sa * fromEdgeMm(c.b, wd) * wd.mm;
    const k = { x: x + 9, y: ya };
    out.push(line({ x, y: ya }, { x, y: yb }), line({ x, y: ya }, k), line(k, { x: k.x + 12, y: k.y - 7 }, COL.thread, 2.2), line(k, { x: k.x + 12, y: k.y + 7 }, COL.thread, 2.2));
    out.push(knot(k, 1), hole({ x, y: ya }), hole({ x, y: yb }));
  }
  return out;
}

/* ---------- β horizontal mattress ---------- */

export function horizontalScene(w: number, h: number, wd: Wound, done: HStitch[], pending: Cross | null, closed = false): Prim[] {
  const out = woundPad(w, h, wd, [5], closed ? 0 : 7);
  for (const s of done) {
    const x1 = crossX(s.first);
    const x2 = crossX(s.second);
    const near = sideOf(s.first.a, wd); // the side the knot is tied on
    const dn = ((fromEdgeMm(s.first.a, wd) + fromEdgeMm(s.second.b, wd)) / 2) * wd.mm;
    const df = ((fromEdgeMm(s.first.b, wd) + fromEdgeMm(s.second.a, wd)) / 2) * wd.mm;
    const n1 = { x: x1, y: wd.yc + near * dn };
    const n2 = { x: x2, y: wd.yc + near * dn };
    const f1 = { x: x1, y: wd.yc - near * df };
    const f2 = { x: x2, y: wd.yc - near * df };
    const k = { x: (x1 + x2) / 2, y: n1.y + near * 5 };
    out.push(line(n1, f1, COL.thread, 2.2, '4 4', 0.55), line(n2, f2, COL.thread, 2.2, '4 4', 0.55)); // under the wound
    out.push(line(f1, f2), line(n1, k), line(n2, k)); // on the surface, and up to the knot
    out.push(line(k, { x: k.x - 7, y: k.y + near * 12 }, COL.thread, 2.2), line(k, { x: k.x + 7, y: k.y + near * 12 }, COL.thread, 2.2));
    out.push(knot(k, 1), hole(n1), hole(n2), hole(f1), hole(f2));
  }
  if (pending) out.push(line(pending.a, pending.b, COL.thread, 2.5, '4 4', 0.7), dot(pending.a, 3, COL.hole), dot(pending.b, 3, COL.hole));
  return out;
}

/* ---------- γ vertical mattress ---------- */

export function verticalScene(w: number, h: number, wd: Wound, stitches: Stitch[], pendingFar: Pass | null, closed = false): Prim[] {
  const out = woundPad(w, h, wd, [2, 8], closed ? 0 : 7);
  for (const s of stitches) {
    const g = threadGeometry(s, wd);
    const k = { x: g.farA.x + 11, y: (g.farA.y + g.nearA.y) / 2 };
    out.push(line(g.farB, g.nearB), line(g.farA, k), line(g.nearA, k));
    out.push(line(k, { x: k.x + 13, y: k.y - 7 }, COL.thread, 2.2), line(k, { x: k.x + 13, y: k.y + 7 }, COL.thread, 2.2), dot(k, 3.8, COL.thread));
    out.push(hole(g.farA), hole(g.nearA), hole(g.nearB), hole(g.farB));
  }
  if (pendingFar) out.push(line(pendingFar.a, pendingFar.b, COL.thread, 2.5, '4 4', 0.7), dot(pendingFar.a, 3, COL.hole), dot(pendingFar.b, 3, COL.hole));
  return out;
}

/* ---------- ζ subcuticular ---------- */

export function subcutScene(w: number, h: number, wd: Wound, s: SubState, closed = false): Prim[] {
  const mm = wd.mm;
  const out: Prim[] = [...pad(w, h)];
  // the dermis just under each edge, where the bites go
  for (const sg of [-1, 1]) {
    const yA = wd.yc + sg * 0.4 * mm;
    const yB = wd.yc + sg * 4 * mm;
    out.push({ k: 'rect', x: wd.x0 - 2, y: Math.min(yA, yB), w: wd.x1 - wd.x0 + 4, h: Math.abs(yB - yA), r: 3, fill: COL.woundEdge, op: 0.2 });
  }
  out.push({ k: 'text', x: wd.x0 + 2, y: wd.yc - 4.6 * mm, text: 'dermis', size: 9.5, fill: COL.ink, weight: '600' });
  out.push(woundLens(wd, closed ? 0 : 6), ...scaleBar(h, mm));
  // the suture runs under the skin: dashed
  const segs: Seg[] = [...(s.anchor ? [s.anchor] : []), ...s.bites, ...(s.finish ? [s.finish] : [])];
  segs.forEach((g, i) => {
    out.push(line(g.a, g.b, COL.thread, 2.6, '5 3.5'));
    const next = segs[i + 1];
    if (next) out.push(line(g.b, next.a, COL.thread, 1.8, '3 3', 0.65));
  });
  if (s.anchor) out.push(line(s.anchor.a, { x: s.anchor.a.x - 3 * mm, y: s.anchor.a.y - 3 * mm }), hole(s.anchor.a));
  if (s.finish) out.push(line(s.finish.b, { x: s.finish.b.x + 3 * mm, y: s.finish.b.y - 3 * mm }), hole(s.finish.b));
  return out;
}

/* ---------- θ securing a drain ---------- */

export type DrainView = { anchor: Seg | null; crossings: number[]; dents: number[]; live: number; finished: boolean };

export function drainScene(w: number, h: number, g: DrainGeom, v: DrainView): Prim[] {
  const mm = g.mm;
  const out: Prim[] = [...pad(w, h)];
  const { exit, y, half } = g;
  // the drain, dented a little at each tied crossing
  const dents = v.crossings.map((x, i) => [x, i === v.crossings.length - 1 && v.live > 0 ? Math.max(v.dents[i] ?? 0, v.live) : v.dents[i] ?? 0]);
  const pinch = (x: number) => dents.reduce((t, [xc, d]) => t + 1.1 * mm * d * Math.exp(-Math.pow((x - xc) / (2 * mm), 2)), 0);
  const top: string[] = [];
  const bot: string[] = [];
  for (let x = exit.x; x <= w + 4; x += 2) {
    top.push(`${r1(x)} ${r1(y - half + pinch(x))}`);
    bot.unshift(`${r1(x)} ${r1(y + half - pinch(x))}`);
  }
  out.push({ k: 'path', d: `M${top.join('L')}L${bot.join('L')}Z`, fill: COL.tube, stroke: COL.tubeEdge, sw: 1.5 });
  out.push({ k: 'path', d: `M${r1(exit.x + 2)} ${r1(y)}H${w}`, stroke: COL.tubeEdge, sw: 1, op: 0.4 });
  // where it comes out: its own stab incision
  out.push({ k: 'path', d: `M${P({ x: exit.x, y: y - half - 2.5 * mm })} Q${P({ x: exit.x - 3.2 * mm, y })} ${P({ x: exit.x, y: y + half + 2.5 * mm })} Q${P({ x: exit.x - 1.5 * mm, y })} ${P({ x: exit.x, y: y - half - 2.5 * mm })} Z`, fill: COL.wound, op: 0.85 });
  // the anchoring stitch, tied to the skin
  let from: { top: Pt; bot: Pt } | null = null;
  if (v.anchor) {
    const { a, b } = v.anchor;
    const k = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + (Math.sign((a.y + b.y) / 2 - y) || -1) * 1.5 * mm };
    out.push(line(a, b, COL.thread, 2, '3 3', 0.6), line(a, k), line(b, k), knot(k, 2), hole(a), hole(b));
    from = { top: k, bot: k };
  }
  // the lacing: an X over the drain at each crossing, with the ends running along its sides between them
  const arm = 2.4 * mm;
  const off = half + 1.6 * mm;
  v.crossings.forEach((x) => {
    const tl = { x: x - arm, y: y - off };
    const tr = { x: x + arm, y: y - off };
    const bl = { x: x - arm, y: y + off };
    const br = { x: x + arm, y: y + off };
    if (from) out.push(line(from.top, tl), line(from.bot, bl));
    out.push(line(tl, br), line(bl, tr), dot({ x, y }, 2.8, COL.thread));
    from = { top: tr, bot: br };
  });
  // the loose ends, or the finishing knot
  if (from) {
    const f: { top: Pt; bot: Pt } = from;
    if (v.finished) {
      const k = { x: f.top.x + 2 * mm, y };
      out.push(line(f.top, k), line(f.bot, k), knot(k, 3), line(k, { x: k.x + 2.5 * mm, y: k.y - 2 * mm }, COL.thread, 2.2), line(k, { x: k.x + 2.5 * mm, y: k.y + 2 * mm }, COL.thread, 2.2));
    } else {
      const loose = (p: Pt, sg: number): Prim => ({ k: 'path', d: `M${P(p)} Q${P({ x: p.x + 6 * mm, y: p.y + sg * 4 * mm })} ${P({ x: p.x + 11 * mm, y: p.y + sg * 3 * mm })}`, stroke: COL.thread, sw: 3 });
      out.push(loose(f.top, -1), loose(f.bot, 1));
    }
  }
  out.push(...scaleBar(h, mm));
  return out;
}

/* ---------- δ instrument tie ---------- */

export type ITieView = { k: number; side: 1 | -1; wraps: number; phase: 'wrap' | 'pull' | 'cut' | 'done'; cutMm: number | null };

export function itieScene(w: number, h: number, g: ITieGeom, v: ITieView): Prim[] {
  const { knot: K, tip, mm } = g;
  const out: Prim[] = [...pad(w, h)];
  // the wound runs up and down; the stitch crosses it
  out.push({ k: 'path', d: `M${P({ x: K.x, y: K.y - 15 * mm })} Q${P({ x: K.x - 1.6 * mm, y: K.y - 3 * mm })} ${P({ x: K.x, y: K.y + 9 * mm })} Q${P({ x: K.x + 1.6 * mm, y: K.y - 3 * mm })} ${P({ x: K.x, y: K.y - 15 * mm })} Z`, fill: COL.wound, stroke: COL.woundEdge, sw: 2 });
  const hs = { x: K.x + v.side * 4 * mm, y: K.y + 1.5 * mm }; // where the short end comes out
  const hl = { x: K.x - v.side * 4 * mm, y: K.y + 1.5 * mm }; // and the long end
  out.push(line(hs, hl, COL.thread, 2, '3 3', 0.6), hole(hs), hole(hl));
  // the needle holder, its tip between the ends
  const j = { x: tip.x + 15, y: tip.y + 20 };
  const far = { x: w + 20, y: h + 60 };
  out.push(line(j, far, COL.steelEdge, 9), line(j, far, COL.steel, 5.5));
  out.push(line({ x: j.x - 2, y: j.y }, { x: tip.x - 1.5, y: tip.y + 1 }, COL.steelEdge, 4.6), line({ x: j.x - 2, y: j.y }, { x: tip.x - 1.5, y: tip.y + 1 }, COL.steel, 2.4));
  out.push(line({ x: j.x + 1, y: j.y - 2 }, { x: tip.x + 1.5, y: tip.y - 1 }, COL.steelEdge, 4.6), line({ x: j.x + 1, y: j.y - 2 }, { x: tip.x + 1.5, y: tip.y - 1 }, COL.steel, 2.4));
  out.push({ k: 'circle', cx: j.x + 2, cy: j.y + 3, r: 4.5, fill: COL.steel, stroke: COL.steelEdge, sw: 1.2 });
  if (v.phase === 'wrap') out.push(ring(tip, 44));
  // the short end, ready to be grasped at its very end
  const st = v.cutMm !== null ? { x: K.x + v.side * v.cutMm * mm, y: K.y } : shortTip(g, v.side);
  const lt = v.cutMm !== null ? { x: K.x - v.side * v.cutMm * mm, y: K.y } : { x: Math.max(30, Math.min(w - 30, K.x - v.side * (g.endLen + 6 * mm))), y: K.y + 4 * mm };
  if (v.k === 0 && v.cutMm === null) {
    out.push(line(hs, st));
    if (v.wraps > 0) {
      out.push({ k: 'path', d: `M${P(hl)} Q${P({ x: hl.x, y: tip.y - 18 })} ${P({ x: tip.x, y: tip.y - 7 })}`, stroke: COL.thread, sw: 3 });
      out.push({ k: 'path', d: `M${P({ x: tip.x, y: tip.y + 7 })} Q${P({ x: lt.x, y: tip.y + 30 })} ${P(lt)}`, stroke: COL.thread, sw: 3 });
    } else out.push({ k: 'path', d: `M${P(hl)} Q${P({ x: (hl.x + lt.x) / 2, y: K.y + 12 * mm })} ${P(lt)}`, stroke: COL.thread, sw: 3 });
  } else {
    out.push(line(K, st));
    if (v.wraps > 0) {
      out.push({ k: 'path', d: `M${P(K)} Q${P({ x: K.x - v.side * 10 * mm, y: tip.y - 30 })} ${P({ x: tip.x, y: tip.y - 7 })}`, stroke: COL.thread, sw: 3 });
      out.push({ k: 'path', d: `M${P({ x: tip.x, y: tip.y + 7 })} Q${P({ x: lt.x, y: tip.y + 30 })} ${P(lt)}`, stroke: COL.thread, sw: 3 });
    } else if (v.cutMm !== null) out.push(line(K, lt));
    else out.push({ k: 'path', d: `M${P(K)} Q${P({ x: (K.x + lt.x) / 2, y: K.y + 12 * mm })} ${P(lt)}`, stroke: COL.thread, sw: 3 });
    out.push(knot(K, v.k));
  }
  // wraps round the tip of the needle holder
  for (let i = 0; i < v.wraps; i++) out.push({ k: 'circle', cx: tip.x + (i - (v.wraps - 1) / 2) * 5, cy: tip.y, r: 7, stroke: COL.thread, sw: 2.6 });
  if (v.phase === 'pull') out.push(ring(st, g.grab - 6));
  if (v.cutMm === null) out.push(...hand(lt, 'L'));
  out.push(...scaleBar(h, mm));
  return out;
}

/* ---------- ε hand tie ---------- */

export type HTieView = { k: number; crossed: boolean; throwUp: boolean; phase: 'loop' | 'hands' | 'down' | 'cut' | 'done'; cutMm: number | null };

function pedicle(K: Pt, mm: number, h: number): Prim[] {
  return [
    {
      k: 'path',
      d: `M${P({ x: K.x - 8 * mm, y: h - 12 })} C${P({ x: K.x - 7 * mm, y: K.y + 12 * mm })} ${P({ x: K.x - 5 * mm, y: K.y - 2 * mm })} ${P({ x: K.x, y: K.y - 6 * mm })} C${P({ x: K.x + 5 * mm, y: K.y - 2 * mm })} ${P({ x: K.x + 7 * mm, y: K.y + 12 * mm })} ${P({ x: K.x + 8 * mm, y: h - 12 })} Z`,
      fill: COL.tissue,
      stroke: COL.tissueEdge,
      sw: 1.6,
    },
  ];
}

function tieRound(K: Pt, halfW: number, mm: number): Prim[] {
  return [
    { k: 'path', d: `M${P({ x: K.x - halfW, y: K.y })} Q${P({ x: K.x, y: K.y - 2.4 * mm })} ${P({ x: K.x + halfW, y: K.y })}`, stroke: COL.thread, sw: 2.2, dash: '3 3', op: 0.6 },
    { k: 'path', d: `M${P({ x: K.x - halfW, y: K.y })} Q${P({ x: K.x, y: K.y + 2.4 * mm })} ${P({ x: K.x + halfW, y: K.y })}`, stroke: COL.thread, sw: 3 },
  ];
}

// The two ends, up to the hands (crossed or not), and the throw being tied where they cross
function endsAndHands(K: Pt, C: Pt, left: Pt, right: Pt, v: { k: number; crossed: boolean; throwUp: boolean; cutMm: number | null }, mm: number, loopRing: boolean): Prim[] {
  const out: Prim[] = [];
  if (v.cutMm !== null) {
    out.push(line(K, { x: K.x - 1.2 * mm, y: K.y - v.cutMm * mm }), line(K, { x: K.x + 1.2 * mm, y: K.y - v.cutMm * mm }), knot(K, v.k));
    return out;
  }
  const lh = v.crossed ? right : left; // where the left hand is
  const rh = v.crossed ? left : right;
  const lp = { x: K.x - 3 * mm, y: K.y };
  const rp = { x: K.x + 3 * mm, y: K.y };
  if (v.throwUp) {
    // the new throw, tied up at the crossing point, waiting to be pushed down
    out.push({ k: 'path', d: `M${P(lp)} Q${P({ x: C.x - 6 * mm, y: (K.y + C.y) / 2 })} ${P({ x: C.x - 1.5 * mm, y: C.y + 2 * mm })}`, stroke: COL.thread, sw: 3 });
    out.push({ k: 'path', d: `M${P(rp)} Q${P({ x: C.x + 6 * mm, y: (K.y + C.y) / 2 })} ${P({ x: C.x + 1.5 * mm, y: C.y + 2 * mm })}`, stroke: COL.thread, sw: 3 });
    out.push({ k: 'circle', cx: C.x, cy: C.y, r: 2.6 * mm, stroke: COL.thread, sw: 3 });
    out.push(line({ x: C.x - 1.5 * mm, y: C.y - 2 * mm }, lh), line({ x: C.x + 1.5 * mm, y: C.y - 2 * mm }, rh));
  } else {
    out.push(line(lp, lh), line(rp, rh));
  }
  if (v.k > 0) out.push(knot(K, v.k));
  if (loopRing) out.push(ring(C, 40));
  out.push(...hand(lh, 'L'), ...hand(rh, 'R'));
  return out;
}

export function htieScene(w: number, h: number, g: HTieGeom, v: HTieView): Prim[] {
  const out: Prim[] = [{ k: 'rect', x: 0, y: 0, w, h, fill: COL.drape }, { k: 'rect', x: 12, y: 12, w: w - 24, h: h - 24, r: 12, fill: '#3A1E22' }];
  out.push(...pedicle(g.knot, g.mm, h), ...tieRound(g.knot, 5.4 * g.mm, g.mm));
  out.push(...endsAndHands(g.knot, g.cross, g.left, g.right, v, g.mm, v.phase === 'loop'));
  out.push(...scaleBar(h, g.mm).map((p) => (p.k === 'path' ? { ...p, stroke: '#E8C9B8' } : p.k === 'text' ? { ...p, fill: '#E8C9B8' } : p)));
  return out;
}

/* ---------- η tying a vessel ---------- */

export type VesselView = {
  tipUp: boolean;
  passed: boolean;
  k: number;
  crossed: boolean;
  throwUp: boolean;
  open: number; // the clip coming off: 0 on … 1 gone
  clipOff: boolean;
  phase: 'tip' | 'pass' | 'loop' | 'hands' | 'down' | 'release' | 'cut' | 'done';
  cutMm: number | null;
};

// Artery forceps, drawn as in the animation: jaws up through the vessel to the tip, the box joint below it,
// handles off to the right. f scales the animation's units; lean tips it over until it's lifted, tip up.
function clip(at: Pt, f: number, lean: number, op: number): Prim[] {
  const a = (lean * Math.PI) / 180;
  const T = (x: number, y: number): Pt => ({ x: at.x + f * (x * Math.cos(a) - y * Math.sin(a)), y: at.y + f * (x * Math.sin(a) + y * Math.cos(a)) });
  const bar = (pts: Pt[], wide: number): Prim[] => {
    const d = `M${pts.map(P).join('L')}`;
    return [
      { k: 'path', d, stroke: COL.steelEdge, sw: wide * f, op },
      { k: 'path', d, stroke: COL.steel, sw: (wide - 2) * f, op },
    ];
  };
  const out: Prim[] = [...bar([T(8, 38), T(64, 40)], 4.4), ...bar([T(4, 40), T(57, 53)], 4.4)];
  for (const [x, y] of [[70, 40], [62, 56]]) {
    const c = T(x, y);
    out.push({ k: 'circle', cx: c.x, cy: c.y, r: 6.5 * f, stroke: COL.steelEdge, sw: 4.4 * f, op }, { k: 'circle', cx: c.x, cy: c.y, r: 6.5 * f, stroke: COL.steel, sw: 2.4 * f, op });
  }
  const box = [T(-1, 28), T(11, 28), T(11, 38), T(-1, 38)];
  out.push({ k: 'path', d: `M${box.map(P).join('L')}Z`, fill: COL.steel, stroke: COL.steelEdge, sw: 1.2 * f, op });
  const jaw = `M${P(T(4.5, 30))} C${P(T(4.5, 12))} ${P(T(2.5, -12))} ${P(T(-2, -30))}`;
  out.push({ k: 'path', d: jaw, stroke: COL.steelEdge, sw: 6 * f, op }, { k: 'path', d: jaw, stroke: COL.steel, sw: 3.8 * f, op });
  const lab = T(20, 25);
  out.push({ k: 'text', x: lab.x, y: lab.y, text: 'clip', size: 10, fill: COL.steelEdge, weight: '700' });
  return out;
}

export function vesselScene(w: number, h: number, g: VesselGeom, v: VesselView): Prim[] {
  const { vy, vr, x0, x1, xc, xt, mm } = g;
  const f = vr / 9; // the animation's vessel has a radius of 9 units
  const out: Prim[] = [{ k: 'rect', x: 0, y: 0, w, h, fill: COL.drape }, { k: 'rect', x: 12, y: 12, w: w - 24, h: h - 24, r: 12, fill: COL.plate }];
  // the vessel, pinched by the clip and then by the tie
  const clipGrip = v.clipOff ? 0 : 1 - v.open;
  const tie = v.passed ? Math.min(1, v.k * 0.35 + (v.phase === 'release' ? v.open * 0.3 : 0)) : 0;
  const pinch = (x: number) => 1.1 * mm * tie * Math.exp(-Math.pow((x - xt) / (1.4 * mm), 2)) + 2.2 * mm * clipGrip * Math.exp(-Math.pow((x - xc) / (1.2 * mm), 2));
  const top: string[] = [];
  const bot: string[] = [];
  for (let x = x0 - 6; x <= x1; x += 2) {
    top.push(P({ x, y: vy - vr + pinch(x) }));
    bot.unshift(P({ x, y: vy + vr - pinch(x) }));
  }
  const capR = vr - pinch(x1);
  out.push({ k: 'path', d: `M${top.join('L')}A${r1(1.4 * mm)} ${r1(capR)} 0 0 1 ${r1(x1)} ${r1(vy + capR)}L${bot.join('L')}Z`, fill: COL.vessel, stroke: COL.vesselEdge, sw: 1.5 });
  // the tissue it comes out of
  out.push({ k: 'path', d: `M12 ${r1(vy - 17 * mm)} C${r1(x0 - 4 * mm)} ${r1(vy - 17 * mm)} ${r1(x0)} ${r1(vy - 8 * mm)} ${r1(x0)} ${r1(vy)} C${r1(x0)} ${r1(vy + 9 * mm)} ${r1(x0 - 5 * mm)} ${r1(vy + 16 * mm)} 12 ${r1(vy + 17 * mm)} Z`, fill: COL.fat, stroke: COL.fatEdge, sw: 1.4 });
  out.push({ k: 'text', x: x0 + 6 * mm, y: vy + vr + 14, text: 'vessel', size: 10, fill: COL.vesselEdge, weight: '700' });
  // the tie round the vessel: behind it dashed, in front solid
  if (v.passed) {
    const ry = vr + 0.8 * mm - pinch(xt);
    out.push({ k: 'path', d: `M${P({ x: xt - 1.6 * mm, y: vy - ry })} Q${P({ x: xt + 2.6 * mm, y: vy })} ${P({ x: xt - 1.6 * mm, y: vy + ry })}`, stroke: COL.thread, sw: 2.2, dash: '3 3', op: 0.6 });
    out.push({ k: 'path', d: `M${P({ x: xt - 1.6 * mm, y: vy - ry })} Q${P({ x: xt - 4.4 * mm, y: vy })} ${P({ x: xt - 1.6 * mm, y: vy + ry })}`, stroke: COL.thread, sw: 3 });
  }
  if (!v.clipOff) out.push(...clip({ x: xc + 14 * f * v.open, y: vy - 9 * f * v.open }, f, v.tipUp ? 0 : 38, 1 - 0.8 * v.open));
  if (v.passed) out.push(...endsAndHands(g.knot, g.cross, g.left, g.right, v, mm, v.phase === 'loop'));
  out.push(...scaleBar(h, mm).map((p) => (p.k === 'path' ? { ...p, stroke: '#7D8A97' } : p.k === 'text' ? { ...p, fill: '#7D8A97' } : p)));
  return out;
}
