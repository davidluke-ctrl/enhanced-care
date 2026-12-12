// Instrument of the day: one close-up a day, the same for everyone. Each wrong guess zooms out a little.
// Uses the instrument photos from "Spot the missing instrument" (1200 × 496, working end on the left).
import { TRAY } from './missingLogic';
import type { Group, TrayItem } from './missingLogic';

export const DAILY_TRIES = 5;
// How far the photo is zoomed for guess 1–5, then the full photo once it's over
export const ZOOMS = [3, 2.3, 1.7, 1.3, 1.1, 1];
// Where the close-up looks: the working end, near the left of every photo
export const FOCUS = { x: 0.18, y: 0.5 };
// After this many wrong guesses a hint says what kind of instrument it is
export const HINT_AFTER = 3;
// The link at the end of a shared result (change to the App Store link once the app is live)
export const SHARE_LINK = 'https://www.chasesurgical.org';

const LAUNCH = Date.UTC(2026, 11, 1); // puzzle #1: 1 December 2026
const SEED = 2026;

// steady: today's first steady-hands score (0–100). Only the first try of the day counts (David, 2 Dec)
export type DailyState = { day: number; guesses: string[]; done: boolean; won: boolean; steady?: number };
export type DailyStats = { played: number; wins: number; streak: number; best: number; lastWon: number; dist: number[] };
export const NO_STATS: DailyStats = { played: 0, wins: 0, streak: 0, best: 0, lastWon: 0, dist: [0, 0, 0, 0, 0] };

// Puzzle number for a date, by the phone's own calendar day
export function dayNumber(d: Date = new Date()) {
  return Math.max(1, Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - LAUNCH) / 86400000) + 1);
}

export const freshDay = (day: number): DailyState => ({ day, guesses: [], done: false, won: false });

// A small seeded random generator, so every phone deals the same order
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SORTED = [...TRAY].sort((p, q) => (p.key < q.key ? -1 : 1));

function rawOrder(cycle: number) {
  const r = rng(SEED + cycle * 7919);
  const a = [...SORTED];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Every instrument comes up once before any comes round again; no instrument two days running across rounds
function orderFor(cycle: number) {
  const a = rawOrder(cycle);
  if (cycle > 0) {
    const prev = rawOrder(cycle - 1);
    if (a[0].key === prev[prev.length - 1].key) [a[0], a[1]] = [a[1], a[0]];
  }
  return a;
}

export function instrumentFor(day: number): TrayItem {
  const n = Math.max(0, day - 1);
  return orderFor(Math.floor(n / SORTED.length))[n % SORTED.length];
}

export const ALL_NAMES = [...TRAY].sort((p, q) => p.name.localeCompare(q.name));

const HINTS: Record<Group, string> = {
  dissecting: 'Hint: it’s a pair of dissecting forceps.',
  artery: 'Hint: it’s an artery forceps.',
  tissue: 'Hint: it grips tissue or drapes.',
  scissors: 'Hint: it’s a pair of scissors.',
  clamp: 'Hint: it’s a bowel clamp.',
  retractor: 'Hint: it’s a retractor.',
  other: 'Hint: it’s a needle holder, a sucker or packing forceps.',
};
export const hintFor = (item: TrayItem) => HINTS[item.group];

// Where the photo sits for a zoom: scaled about its centre, then moved so the focus point is in the middle
// (kept inside the photo, so no edge ever shows)
export function viewFor(zoom: number, w: number, h: number) {
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const cx = clamp(FOCUS.x, 0.5 / zoom, 1 - 0.5 / zoom);
  const cy = clamp(FOCUS.y, 0.5 / zoom, 1 - 0.5 / zoom);
  return { scale: zoom, tx: (0.5 - cx) * w * zoom, ty: (0.5 - cy) * h * zoom };
}

// Today's score out of 100: half for the instrument, half for the hidden steady-hands test (David, 2 Dec)
export const INSTRUMENT_POINTS = [50, 40, 30, 20, 10]; // right on guess 1–5; a miss scores 0
export const instrumentPoints = (st: DailyState) => (st.done && st.won ? INSTRUMENT_POINTS[st.guesses.length - 1] ?? 0 : 0);
export const steadyPoints = (st: DailyState) => (st.steady === undefined ? 0 : Math.round(st.steady / 2));
export const dailyTotal = (st: DailyState) => instrumentPoints(st) + steadyPoints(st);

// Ranks, used for the steady-hands score and for the day's total
const RANKS: { at: number; name: string; line: string }[] = [
  { at: 90, name: 'Microsurgeon', line: 'Rock steady. Ready to join vessels under the microscope.' },
  { at: 75, name: 'Consultant', line: 'Calm, controlled hands.' },
  { at: 60, name: 'Registrar', line: 'Nicely steady. A bit more practice and you’re there.' },
  { at: 45, name: 'Core trainee', line: 'Good, with a little wobble.' },
  { at: 30, name: 'FY1 after a night shift', line: 'Shaky. Put the coffee down and try again.' },
  { at: 0, name: 'Three espressos too many', line: 'Very wobbly! Brace your elbow and breathe out slowly.' },
];
export const rankFor = (score: number) => RANKS.find((r) => score >= r.at)!;

// ▰▰▰▰▰▰▰▱▱▱ for a 0–100 score
export const bar = (score: number) => {
  const n = Math.max(0, Math.min(10, Math.round(score / 10)));
  return '▰'.repeat(n) + '▱'.repeat(10 - n);
};

// The streak only counts if yesterday (or today) was won
export const streakNow = (s: DailyStats, today: number) => (s.lastWon >= today - 1 ? s.streak : 0);

export function finishDay(s: DailyStats, day: number, won: boolean, tries: number): DailyStats {
  const streak = won ? (s.lastWon === day - 1 ? s.streak + 1 : 1) : 0;
  const dist = [...s.dist];
  if (won) dist[tries - 1] = (dist[tries - 1] ?? 0) + 1;
  return { played: s.played + 1, wins: s.wins + (won ? 1 : 0), streak, best: Math.max(s.best, streak), lastWon: won ? day : s.lastWon, dist };
}

export function shareText(st: DailyState, answerKey: string, streak: number) {
  const squares = st.guesses.map((g) => (g === answerKey ? '🟩' : '🟥')).join('');
  const score = st.won ? `${st.guesses.length}/${DAILY_TRIES}` : `X/${DAILY_TRIES}`;
  const total = dailyTotal(st);
  const lines = [
    `Chase Surgical · Daily #${st.day}`,
    `🔎 Instrument  ${squares} ${score}`,
    st.steady === undefined ? '🖐️ Steady hands  ❓ still hidden' : `🖐️ Steady hands  ${bar(st.steady)}`,
    `⭐ ${total}/100 · ${rankFor(total).name}`,
  ];
  if (streak > 1) lines.push(`🔥 ${streak}-day streak`);
  lines.push(SHARE_LINK);
  return lines.join('\n');
}

// "4h 12m" until midnight on the phone's clock
export function untilTomorrow(now: Date = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const mins = Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 60000));
  const h = Math.floor(mins / 60);
  return h ? `${h}h ${mins % 60}m` : `${mins}m`;
}
