// The suture ladder: ten procedures, one rung each. Pick the right suture to climb. Agreed with David, 19 Nov 2026.
// Typical choices for teaching; local practice varies.

export type SutureRung = { procedure: string; suture: string; detail?: string; why: string };

export const SUTURE_RUNGS: SutureRung[] = [
  { procedure: 'Facial laceration', suture: '6-0 Prolene', detail: 'Cutting needle', why: 'Fine non-absorbable monofilament for the smallest scar; out in about 5 days.' },
  { procedure: 'Forearm laceration', suture: '4-0 Prolene', detail: 'Cutting needle', why: 'Non-absorbable monofilament, sized for skin on a limb.' },
  { procedure: 'Closing the abdominal wall after a laparotomy', suture: '1 PDS loop', why: 'Strong, slowly absorbed monofilament that holds the sheath while it heals.' },
  { procedure: 'Subcuticular skin closure', suture: '3-0 Monocryl', why: 'Absorbable monofilament under the skin: nothing to take out.' },
  { procedure: 'Hand-sewn small bowel anastomosis', suture: '3-0 PDS', detail: 'Round-bodied needle', why: 'Absorbable monofilament on a round-bodied needle that parts the bowel wall without cutting it.' },
  { procedure: 'Securing a surgical drain', suture: '1 silk', detail: 'Large cutting needle', why: 'Grips and knots securely, and comes out with the drain.' },
  { procedure: 'Tying off a vessel pedicle', suture: '2-0 Vicryl tie', detail: 'No needle', why: 'An absorbable free tie: no needle needed.' },
  { procedure: 'Femoral artery anastomosis', suture: '5-0 Prolene', detail: 'Double-armed, round-bodied', why: 'Permanent, smooth monofilament, with a needle at each end to sew from both sides.' },
  { procedure: 'Fixing mesh in an inguinal hernia repair', suture: '2-0 Prolene', why: 'Permanent, so the mesh stays in place while tissue grows into it.' },
  { procedure: 'Closing the deep fat layer', suture: '3-0 Vicryl', why: 'Absorbable braided suture to close the dead space.' },
];

export const LADDER_LIMIT_MS = 25000; // the whole climb, against the clock (David: 25 s; silver 20, gold 15, in challengeRules.tsx)
export const WRONG_COST_MS = 1000; // each wrong suture takes a second off the clock
export const OPTIONS_PER_RUNG = 4;

export type SutureOption = { key: string; suture: string; detail?: string; correct: boolean };

const shuffle = <T,>(xs: T[], rand: () => number) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// The order of the rungs for one climb (shuffled each go, so position can't be learnt)
export const dealClimb = (rand: () => number = Math.random) => shuffle(SUTURE_RUNGS, rand);

// The right suture and three others, mixed up. Other sizes of the same material come up often, to make you read the size.
export function dealOptions(rung: SutureRung, rand: () => number = Math.random): SutureOption[] {
  const others = SUTURE_RUNGS.filter((r) => r.suture !== rung.suture);
  const material = (s: string) => s.split(' ').slice(1).join(' ');
  const same = shuffle(others.filter((r) => material(r.suture) === material(rung.suture)), rand);
  const rest = shuffle(others.filter((r) => material(r.suture) !== material(rung.suture)), rand);
  const picks = [...same.slice(0, 2), ...rest].slice(0, OPTIONS_PER_RUNG - 1);
  return shuffle(
    [{ key: rung.suture, suture: rung.suture, detail: rung.detail, correct: true }, ...picks.map((r) => ({ key: r.suture, suture: r.suture, detail: r.detail, correct: false }))],
    rand
  );
}
