// "Find the pairs": 12 cards, six instrument photos and their six names. Study them face up, then they flip and shuffle;
// match each photo to its name. A matched pair shows a one-line fact, and the clock stops while it shows (David, 25 Nov).
import { TRAY } from './missingLogic';
import type { TrayItem } from './missingLogic';

export const PAIRS = 6;
export const PEEK_MS = 5000; // all face up at the start
export const FACT_MS = 3000; // the fact after each pair, clock paused
export const MISMATCH_MS = 900; // a wrong pair stays up this long before turning back (no time penalty, David 25 Nov)

// One line per instrument, shown after a match. For David to check.
export const FACTS: Record<string, string> = {
  allis: 'Interlocking teeth grip tough tissue firmly, such as fascia or tissue that is being removed.',
  babcock: 'Rounded, open jaws hold bowel gently without crushing it.',
  littlewood: 'Toothed jaws for holding skin or peritoneal edges.',
  'lanes-grasper': 'Heavy tissue forceps with interlocking teeth, for gripping tough tissue.',
  duval: 'Triangular jaws hold lung or bowel without crushing it.',
  towel: 'Clips the drapes together and holds them in place.',
  gillies: 'Fine toothed forceps that hold the skin edge without crushing it.',
  bonney: 'Heavy toothed forceps for tough tissue such as the abdominal sheath.',
  debakey: 'Long atraumatic forceps for bowel and vessels, not for skin.',
  lanes: 'Heavy toothed dissecting forceps for tough tissue: too coarse for skin.',
  'mcindoe-f': 'Fine non-toothed forceps for delicate tissue. On skin they slip.',
  bickford: 'Long forceps for holding tissue deep in a wound.',
  kocher: 'Straight heavy forceps with a tooth at the tip, for gripping tough tissue such as fascia.',
  spencer: 'The standard artery forceps, here with curved jaws, with a ratchet to clamp a bleeding vessel or hold a suture.',
  'mosq-c': 'Small, fine artery forceps for small vessels.',
  'mosq-s': 'Small, fine artery forceps, straight, for small vessels and for holding sutures.',
  dunhill: 'Small curved artery forceps, named after Sir Thomas Dunhill, a pioneer of thyroid surgery.',
  roberts: 'Long artery forceps for clamping vessels deep in a wound.',
  moynihan: 'Clamps pedicles deep in the abdomen.',
  lahey: 'Dissects round vessels and passes ties behind them.',
  'mayo-s': 'Sturdy scissors for cutting sutures.',
  'mayo-c': 'Heavy curved scissors for cutting tough tissue such as fascia, not sutures.',
  'mayo-small': 'Sturdy scissors for cutting sutures in superficial work.',
  'mcindoe-s': 'Fine curved dissecting scissors. Never use them on sutures.',
  nelson: 'Long dissecting scissors for working deep in the abdomen or chest.',
  'dressing-c': 'Curved, blunt-ended scissors for dressings and tape, kept off the sterile field.',
  dressing: 'For dressings, tape and gauze, and kept out of the sterile field.',
  doyen: 'Long, flexible, non-crushing jaws close off bowel gently.',
  schumacher: 'A crushing clamp, for bowel that is being removed.',
  einsell: 'A clamp for holding the colon during bowel surgery.',
  langenbeck: 'A small hand-held retractor for skin and shallow wounds.',
  morris: 'A hand-held retractor for holding back the abdominal wall.',
  kelly: 'A broad, deep blade on a handle, for holding back the abdominal wall.',
  stmarks: 'A deep, lipped blade for retracting in the pelvis.',
  travers: 'A self-retaining retractor that holds a wound open on its own.',
  nh: 'Grips the needle about two-thirds of the way back from the point.',
  'nh-long': 'A long needle holder, for stitching deep in a wound.',
  packing: 'Angled forceps for packing gauze into a wound or cavity.',
  poole: 'Clears fluid from the abdomen. The holes in its sleeve stop it sucking up bowel.',
};

export type Card = { id: string; item: TrayItem; kind: 'photo' | 'name' };

const shuffle = <T,>(xs: T[], rand: () => number) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Six instruments, each from a different group, so the game isn't six forceps
export function pickInstruments(rand: () => number = Math.random): TrayItem[] {
  const byGroup = new Map<string, TrayItem[]>();
  shuffle(TRAY, rand).forEach((t) => byGroup.set(t.group, [...(byGroup.get(t.group) ?? []), t]));
  const groups = shuffle([...byGroup.keys()], rand);
  const out: TrayItem[] = [];
  for (let i = 0; out.length < PAIRS && i < 50; i++) {
    const g = byGroup.get(groups[i % groups.length])!;
    if (g.length) out.push(g.shift()!);
  }
  return out;
}

export const dealCards = (items: TrayItem[], rand: () => number = Math.random): Card[] =>
  shuffle(
    items.flatMap((item) => [
      { id: `${item.key}-photo`, item, kind: 'photo' as const },
      { id: `${item.key}-name`, item, kind: 'name' as const },
    ]),
    rand,
  );

export const shuffleCards = (cards: Card[], rand: () => number = Math.random) => shuffle(cards, rand);

export const isPair = (a: Card, b: Card) => a.item.key === b.item.key && a.kind !== b.kind;
