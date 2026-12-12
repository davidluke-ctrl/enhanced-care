// The rules for the famous surgeons, kept apart from the screens so they can be tested on their own:
// who peeks in on the home screen, which five turn up in a round of the matching challenge, and the matching itself.

export const ROUND_SIZE = 5; // surgeons in one round of the matching challenge
export const PENALTY_MATCH_MS = 5000; // a wrong match adds 5 seconds
export const PEEK_CHANCE = 0.6; // chance that a surgeon peeks in when the home screen opens
export const PEEK_GAP_MS = 30000; // never two peeks within 30 seconds of each other
export const PEEK_STAY_MS = 10000; // how long a surgeon waits to be tapped before slipping away

// Should a surgeon peek in on this visit to the home screen? Not before the first skill is signed off,
// not once everyone has been met, not while something else is asking for attention, and not too often.
export function peekNow(
  o: { completed: number; everyoneMet: boolean; busy: boolean; sinceLastMs: number },
  rand: () => number = Math.random
): boolean {
  if (o.completed < 1 || o.everyoneMet || o.busy || o.sinceLastMs < PEEK_GAP_MS) return false;
  return rand() < PEEK_CHANCE;
}

// Where a surgeon peeks in: from the left or right edge, at a height from 0 (just under the header) to 1 (just above
// the tabs). Somewhere new each time: the other side, or the same side well above or below the last spot.
export type PeekSpot = { side: 'left' | 'right'; y: number };
export function pickPeekSpot(last: PeekSpot | null, rand: () => number = Math.random): PeekSpot {
  for (let i = 0; i < 20; i++) {
    const spot: PeekSpot = { side: rand() < 0.5 ? 'left' : 'right', y: rand() };
    if (!last || spot.side !== last.side || Math.abs(spot.y - last.y) > 0.35) return spot;
  }
  return { side: last ? (last.side === 'left' ? 'right' : 'left') : 'right', y: last ? 1 - last.y : 0.5 };
}

// The next surgeon to peek in: someone not met yet, at random. null once everyone has been met.
export function nextToMeet<T extends string>(all: T[], met: T[], rand: () => number = Math.random): T | null {
  const left = all.filter((id) => !met.includes(id));
  return left.length ? left[Math.floor(rand() * left.length)] : null;
}

// Five surgeons for a round. Those seen longest ago (or never) come first, with a little shuffle so the groups
// mix over time. With 15 surgeons, the first three rounds use everyone once, and after that a round never
// repeats anyone from the round just played.
export function pickRound<T extends string>(
  all: T[],
  lastSeen: Partial<Record<T, number>>,
  rand: () => number = Math.random,
  size: number = ROUND_SIZE
): T[] {
  const scored = all.map((id) => ({ id, score: (lastSeen[id] ?? -1000) + rand() * 1.5 }));
  scored.sort((a, b) => a.score - b.score);
  return shuffle(scored.slice(0, Math.min(size, all.length)).map((x) => x.id), rand);
}

// Remember that these surgeons were in round number `round`
export function markSeen<T extends string>(lastSeen: Partial<Record<T, number>>, ids: T[], round: number): Partial<Record<T, number>> {
  const next = { ...lastSeen };
  ids.forEach((id) => (next[id] = round));
  return next;
}

export function shuffle<T>(items: T[], rand: () => number = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// The instruments in a new order where none sits opposite its own surgeon, so no pair starts out lined up
export function shuffleApart<T>(items: T[], rand: () => number = Math.random): T[] {
  if (items.length < 2) return items.slice();
  for (let tries = 0; tries < 50; tries++) {
    const a = shuffle(items, rand);
    if (a.every((x, i) => x !== items[i])) return a;
  }
  return [...items.slice(1), items[0]]; // a simple rotation also keeps everything apart
}

// After a right match, the instrument swaps into its surgeon's row (the one there takes its old place),
// so finished pairs line up side by side
export function placeMatch<T>(right: T[], rows: T[], id: T): T[] {
  const to = rows.indexOf(id);
  const from = right.indexOf(id);
  if (to < 0 || from < 0 || to === from) return right.slice();
  const next = right.slice();
  [next[to], next[from]] = [next[from], next[to]];
  return next;
}

export const CHOICES = 8; // instruments to choose from when trying for a surgeon's coin

// The eight instruments offered for a surgeon's coin: theirs and seven others, in a random order
export function pickChoices<T>(correct: T, all: T[], rand: () => number = Math.random, n: number = CHOICES): T[] {
  const others = shuffle(all.filter((x) => x !== correct), rand).slice(0, n - 1);
  return shuffle([correct, ...others], rand);
}
