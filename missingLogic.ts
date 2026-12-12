// "Spot the missing instrument": study the tray, one instrument vanishes, pick which. Uses David's instrument photos.

export type Group = 'dissecting' | 'artery' | 'tissue' | 'scissors' | 'clamp' | 'retractor' | 'other';
export type TrayItem = { key: string; name: string; image: any; group: Group };

const P = (key: string, name: string, group: Group, image: any): TrayItem => ({ key, name, group, image });

// 1200 × 496 photos only (the taller Balfour and Rampley pictures, and the group shots, are left out)
export const TRAY: TrayItem[] = [
  P('allis', 'Allis forceps', 'tissue', require('./assets/instrument-photos/allis-forceps.jpg')),
  P('babcock', 'Babcock forceps', 'tissue', require('./assets/instrument-photos/babcock-forceps.jpg')),
  P('littlewood', 'Littlewood forceps', 'tissue', require('./assets/instrument-photos/littlewood-forceps.jpg')),
  P('lanes-grasper', "Lane's grasper", 'tissue', require('./assets/instrument-photos/lanes-grasper.jpg')),
  P('duval', 'Duval forceps', 'tissue', require('./assets/instrument-photos/duval-forceps.jpg')),
  P('towel', 'Towel clip', 'tissue', require('./assets/instrument-photos/towel-clip.jpg')),
  P('gillies', 'Gillies forceps', 'dissecting', require('./assets/instrument-photos/gillies-forceps.jpg')),
  P('bonney', 'Bonney forceps', 'dissecting', require('./assets/instrument-photos/bonney-forceps.jpg')),
  P('debakey', 'DeBakey forceps', 'dissecting', require('./assets/instrument-photos/debakey-forceps.jpg')),
  P('lanes', "Lane's forceps", 'dissecting', require('./assets/instrument-photos/lanes-forceps.jpg')),
  P('mcindoe-f', 'McIndoe forceps', 'dissecting', require('./assets/instrument-photos/mcindoe-forceps.jpg')),
  P('bickford', 'Bickford forceps', 'dissecting', require('./assets/instrument-photos/bickford-forceps.jpg')),
  P('kocher', "Kocher's forceps", 'artery', require('./assets/instrument-photos/kochers-forceps.jpg')),
  P('spencer', 'Spencer Wells forceps', 'artery', require('./assets/instrument-photos/spencer-wells-forceps.jpg')),
  P('mosq-c', 'Curved mosquito forceps', 'artery', require('./assets/instrument-photos/mosquito-curved.jpg')),
  P('mosq-s', 'Straight mosquito forceps', 'artery', require('./assets/instrument-photos/mosquito-straight.jpg')),
  P('dunhill', 'Dunhill forceps', 'artery', require('./assets/instrument-photos/dunhill-forceps.jpg')),
  P('roberts', 'Roberts forceps', 'artery', require('./assets/instrument-photos/roberts-forceps.jpg')),
  P('moynihan', 'Moynihan forceps', 'artery', require('./assets/instrument-photos/moynihan-forceps.jpg')),
  P('lahey', 'Lahey forceps', 'artery', require('./assets/instrument-photos/lahey-forceps.jpg')),
  P('mayo-s', 'Straight Mayo scissors', 'scissors', require('./assets/instrument-photos/mayo-scissors-straight.jpg')),
  P('mayo-c', 'Curved Mayo scissors', 'scissors', require('./assets/instrument-photos/mayo-scissors-curved.jpg')),
  P('mayo-small', 'Small straight Mayo scissors', 'scissors', require('./assets/instrument-photos/mayo-scissors-small.jpg')),
  P('mcindoe-s', 'McIndoe scissors', 'scissors', require('./assets/instrument-photos/mcindoe-scissors.jpg')),
  P('nelson', 'Nelson scissors', 'scissors', require('./assets/instrument-photos/nelson-scissors.jpg')),
  P('dressing-c', 'Curved dressing scissors', 'scissors', require('./assets/instrument-photos/dressing-scissors-curved.jpg')),
  P('dressing', 'Dressing scissors', 'scissors', require('./assets/instrument-photos/dressing-scissors.jpg')),
  P('doyen', 'Doyen bowel clamp', 'clamp', require('./assets/instrument-photos/doyen-clamp.jpg')),
  P('schumacher', 'Schumacher crushing clamp', 'clamp', require('./assets/instrument-photos/schumacher-clamp.jpg')),
  P('einsell', 'Einsell-Foss colon clamp', 'clamp', require('./assets/instrument-photos/einsell-foss-clamp.jpg')),
  P('langenbeck', 'Langenbeck retractor', 'retractor', require('./assets/instrument-photos/langenbeck-retractor.jpg')),
  P('morris', 'Morris retractor', 'retractor', require('./assets/instrument-photos/morris-retractor.jpg')),
  P('kelly', 'Kelly retractor', 'retractor', require('./assets/instrument-photos/kelly-retractor-1.jpg')),
  P('stmarks', "St Mark's retractor", 'retractor', require('./assets/instrument-photos/st-marks-retractor.jpg')),
  P('travers', 'Travers retractor', 'retractor', require('./assets/instrument-photos/travers-retractor.jpg')),
  P('nh', 'Needle holder', 'other', require('./assets/instrument-photos/needle-holder.jpg')),
  P('nh-long', 'Long needle holder', 'other', require('./assets/instrument-photos/needle-holder-long.jpg')),
  P('packing', 'Packing forceps', 'other', require('./assets/instrument-photos/packing-forceps.jpg')),
  P('poole', 'Poole sucker', 'other', require('./assets/instrument-photos/poole-sucker.jpg')),
];

// Five rounds, the tray growing each time. From round 4 the instruments left are shuffled, so the gap can't give it away
export const ROUND_SIZES = [4, 5, 6, 6, 8];
export const SHUFFLE_FROM = 3; // round index (0-based)
export const STUDY_MS = 5000;
export const MISSING_PENALTY_MS = 5000;

const shuffle = <T,>(xs: T[], rand: () => number) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export type MissingRound = { tray: TrayItem[]; missing: TrayItem; after: (TrayItem | null)[]; options: TrayItem[] };

// Families that look alike in small photos: all the forceps together (packing forceps too); needle holders and the sucker as 'other'
type Family = 'forceps' | 'scissors' | 'clamp' | 'retractor' | 'other';
const familyOf = (t: TrayItem): Family => (t.group === 'dissecting' || t.group === 'artery' || t.group === 'tissue' || t.key === 'packing' ? 'forceps' : (t.group as Family));

export function dealRound(round: number, rand: () => number = Math.random): MissingRound {
  // a mixed tray: one instrument from each family in turn, so it isn't three forceps that look alike (David, 22 Nov)
  const byFam = new Map<Family, TrayItem[]>();
  shuffle(TRAY, rand).forEach((t) => byFam.set(familyOf(t), [...(byFam.get(familyOf(t)) ?? []), t]));
  const fams = shuffle([...byFam.keys()], rand);
  const tray: TrayItem[] = [];
  for (let i = 0; tray.length < ROUND_SIZES[round]; i++) {
    const g = byFam.get(fams[i % fams.length])!;
    if (g.length) tray.push(g.shift()!);
  }
  const missing = tray[Math.floor(rand() * tray.length)];
  const left = tray.filter((t) => t !== missing);
  const after = round >= SHUFFLE_FROM ? shuffle(left, rand) : tray.map((t) => (t === missing ? null : t)); // null: the gap where it was
  // the wrong answers aren't on the tray, and each comes from a different family to the answer and to each other,
  // so the test is remembering the tray, not telling look-alike photos apart
  const off = shuffle(TRAY.filter((t) => !tray.includes(t)), rand);
  const wrong: TrayItem[] = [];
  const fam = familyOf(missing);
  for (const t of off) if (wrong.length < 3 && familyOf(t) !== fam && !wrong.some((w) => familyOf(w) === familyOf(t))) wrong.push(t);
  for (const t of off) if (wrong.length < 3 && !wrong.includes(t) && familyOf(t) !== fam) wrong.push(t);
  return { tray, missing, after, options: shuffle([missing, ...wrong], rand) };
}
