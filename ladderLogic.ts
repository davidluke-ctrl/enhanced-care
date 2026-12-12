// The scrub ladder station: the 10 rungs of scrubbing, gowning and gloving, and the cards dealt at each rung.
// Follows the order taught in skill 2. No React here, so it can be tested on its own.

export type Rung = {
  short: string; // shown on the ladder once placed
  text: string; // the card
  wrong: { text: string; why: string }[]; // subtle wrong versions of this step
};

export const RUNGS: Rung[] = [
  {
    short: 'Jewellery off, nails',
    text: 'Take off rings, watch and bracelets, and check your nails are short, clean and unvarnished.',
    wrong: [
      { text: 'Keep your wedding ring on, but turn the stone to the inside.', why: 'All rings come off, wedding bands too: they harbour bacteria and tear gloves.' },
      { text: 'Clear nail varnish is fine, as long as it isn’t chipped.', why: 'No nail varnish or false nails at all: they harbour bacteria.' },
      { text: 'Keep your watch on so you can time your scrub.', why: 'Watches come off. Time your scrub with the theatre clock.' },
    ],
  },
  {
    short: 'Hat, mask, eyewear',
    text: 'Put on a hat that covers all your hair, then your mask and eye protection, and adjust them.',
    wrong: [
      { text: 'Put your mask on after you’ve scrubbed, just before gowning.', why: 'Hat, mask and eye protection go on before you scrub. You can’t touch them once your hands are clean.' },
      { text: 'Tuck most of your hair under the hat. A short fringe can stay out.', why: 'The hat must cover all your hair.' },
      { text: 'Wear your mask below your nose so your glasses don’t steam up.', why: 'The mask covers your nose and mouth. Adjust it to stop fogging before you scrub.' },
    ],
  },
  {
    short: 'Open gown and gloves',
    text: 'Open your gown pack by its edges and drop your gloves onto it without touching them.',
    wrong: [
      { text: 'Open your gown and gloves after you’ve scrubbed, so they stay sterile.', why: 'Open them before you scrub. Once scrubbed, you can’t touch the outer packs.' },
      { text: 'Open the gown pack by reaching across the middle of it.', why: 'Open it by its edges, without reaching across the sterile surface.' },
      { text: 'Tip your gloves onto the trolley next to the gown pack.', why: 'Drop them onto the sterile inside of the gown pack, not the bare trolley.' },
    ],
  },
  {
    short: 'Wash, nail pick',
    text: 'Wet your hands and forearms, wash with antiseptic, rinse, then clean under each nail with a nail pick.',
    wrong: [
      { text: 'Scrub your nails and forearms with a brush.', why: 'If a brush is used, it’s for the nails only. Brushing the skin damages it.' },
      { text: 'Wet your hands with your fingers pointing down, so water runs off your fingertips.', why: 'Hands stay above your elbows from now on, so water runs away from your hands.' },
      { text: 'Skip the nail pick: the scrub will reach under your nails.', why: 'Clean under each nail with a nail pick before the first scrub of the day.' },
    ],
  },
  {
    short: 'Scrub hands, then arms',
    text: 'Scrub your hands with the six-step rub, then work down each forearm towards the elbow.',
    wrong: [
      { text: 'Scrub from your elbows down to your fingertips.', why: 'Work from your hands towards your elbows, never back towards your hands.' },
      { text: 'Scrub your forearms first, then your hands.', why: 'Start with your hands, the part that matters most, then work down the forearms.' },
      { text: 'Scrub for about a minute for the first scrub of the day.', why: 'The first scrub takes about 5 minutes, later ones about 3, or as your local policy says.' },
    ],
  },
  {
    short: 'Rinse to the elbows',
    text: 'Rinse from your fingertips to your elbows, letting the water drip off your elbows.',
    wrong: [
      { text: 'Rinse from your elbows to your fingertips.', why: 'Rinse from fingertips to elbows, so the water runs away from your hands.' },
      { text: 'Pass your hands back and forth under the tap to rinse quickly.', why: 'Go fingertips to elbows. Passing back and forth carries water back onto clean hands.' },
      { text: 'Shake the water off your hands before you dry them.', why: 'Let it drip off your elbows. Shaking spreads droplets.' },
    ],
  },
  {
    short: 'Dry fingers to elbow',
    text: 'Dry with a sterile towel, fingers first then down to the elbow, with a fresh towel for the other arm.',
    wrong: [
      { text: 'Dry from your elbow up to your fingers.', why: 'Dry your fingers first, then down to the elbow, never back towards the hand.' },
      { text: 'Use the same side of one towel for both arms.', why: 'Use a fresh towel for the other arm, so nothing is carried back to a clean hand.' },
      { text: 'Rub your skin briskly with the towel to dry it fast.', why: 'Blot, then dry with a rotating motion. Don’t rub the skin.' },
    ],
  },
  {
    short: 'Gown on, hands in cuffs',
    text: 'Hold the gown by the inside, let it fall open and slide your arms in, hands staying inside the cuffs.',
    wrong: [
      { text: 'Push your hands right through the cuffs as you put the gown on.', why: 'For closed gloving, your hands stay inside the sleeves.' },
      { text: 'Hold the gown by its outside to open it out.', why: 'Touch only the inside. The outside must stay sterile.' },
      { text: 'Let the gown unfold against your body to keep it close.', why: 'Step into open space and let it fall open, clear of anything unsterile.' },
    ],
  },
  {
    short: 'Closed gloving',
    text: 'Put each glove on through the sleeve, so the glove cuff covers the gown cuff.',
    wrong: [
      { text: 'Pull the gown cuffs down over your glove cuffs.', why: 'The glove cuff goes over the gown cuff, so nothing unsterile is exposed.' },
      { text: 'Pull your gloves on with bare hands, then pull the sleeves down.', why: 'That’s open gloving. Here, your hands stay inside the sleeves until the gloves are on.' },
      { text: 'Pick up the second glove with your bare fingertips.', why: 'Use your gloved hand for the second glove. Bare hands never touch the outside of a glove.' },
    ],
  },
  {
    short: 'Card, turn and tie',
    text: 'Hand the card tag to the runner, turn while they hold it, take the tie back and tie it at your waist.',
    wrong: [
      { text: 'Hand the tie itself to the runner to take round you.', why: 'Hand over only the card tag. The runner mustn’t touch the sterile tie.' },
      { text: 'Turn your back to the table and tie the gown behind you.', why: 'Your back isn’t sterile. Use the card to turn, then tie at the front, at your waist.' },
      { text: 'Ask the runner to tie the front tie behind your back.', why: 'The front tie goes round you using the card tag: the runner holds the card while you turn.' },
    ],
  },
];

export const LADDER_PENALTY_MS = 5000;
export const HAND_SIZE = 4;

export type Card = { id: string; text: string; correct: boolean; why: string };

// Deal the cards for one rung: the right step, two wrong versions of it, and one step that comes later
// (on the last rung, a third wrong version instead). Shuffled.
export function dealHand(rung: number, rand: () => number = Math.random): Card[] {
  const r = RUNGS[rung];
  const pick = <T,>(items: T[], n: number) => {
    const a = items.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n);
  };
  const later = RUNGS.slice(rung + 1);
  const wrong = pick(r.wrong, later.length ? HAND_SIZE - 2 : HAND_SIZE - 1).map((w, i) => ({
    id: `${rung}-w${i}`,
    text: w.text,
    correct: false,
    why: w.why,
  }));
  const cards: Card[] = [{ id: `${rung}-ok`, text: r.text, correct: true, why: '' }, ...wrong];
  if (later.length) {
    const next = pick(later, 1)[0];
    cards.push({ id: `${rung}-later`, text: next.text, correct: false, why: 'Not yet: that comes later.' });
  }
  return pick(cards, cards.length);
}
