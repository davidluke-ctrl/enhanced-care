// The words for the suturing and tying challenges: each patient, the kit, sutures and techniques to choose from,
// and why each choice is right or wrong. Edit the text here; challenges.tsx runs them.
import type { StationId } from './stations';

export type ChallengeId = Exclude<StationId, 'scrub' | 'surgeons' | 'sutures' | 'packet' | 'missing' | 'pairs'>; // the scrub ladder and the surgeon match have screens of their own
export type Option = { key: string; label: string; detail?: string; correct: boolean; why: string };

// Instrument drawings. The newer ones are waiting on photos: until then they show as named cards.
export type ImageKey =
  | 'nh' // short needle holder
  | 'nhl' // long needle holder
  | 'gf' // Gillies forceps
  | 'mcf' // McIndoe forceps
  | 'lane' // Lane's forceps
  | 'deb' // long DeBakey forceps
  | 'ms' // straight Mayo scissors
  | 'mcs' // McIndoe scissors
  | 'potts' // Potts scissors
  | 'iris' // Iris scissors
  | 'sc' // scalpel
  | 'bon' // Bonney forceps
  | 'bick' // Bickford forceps
  | 'cmayo' // curved Mayo scissors
  | 'smayo' // small straight Mayo scissors
  | 'nel' // Nelson scissors
  | 'dress' // dressing scissors
  | 'bab' // Babcock forceps
  | 'ramp' // Rampley sponge-holding forceps
  | 'mosq' // curved mosquito forceps
  | 'lahey' // Lahey forceps
  | 'moy' // Moynihan forceps
  | 'doyen' // Doyen bowel clamp
  | 'poole'; // Poole sucker
export type KitItem = Option & { image: ImageKey };

// Picking the kit one instrument at a time: a round of pictures, one right answer each.
// lengthCm keeps the pictures in proportion to each other, so a long instrument looks long (typical lengths, roughly).
export type RoundOption = Option & { image: ImageKey; lengthCm: number };
export type KitRound = { title: string; prompt: string; options: RoundOption[]; showNames?: boolean }; // showNames: names on the photos from the start
export type TechKind = 'simple' | 'vertical' | 'horizontal' | 'subcuticular' | 'continuous';
export type TechOption = Option & { kind: TechKind };

export type ChallengeText = {
  goal: string; // the heading on the brief, e.g. "Close the wound"
  scenario: string;
  tagline: string; // under "Against the clock"
  kit?: KitItem[]; // pick the right ones from a grid of instruments…
  kitRounds?: KitRound[]; // …or one instrument at a time, from pictures
  sutures?: Option[];
  sutureTitle?: string; // "Choose the suture" unless this is a tie
  suturePrompt?: string;
  techniques?: TechOption[];
  taskTitle: string; // the heading while you do it
  taskLabel: string; // the last line of the brief's task list
  taskStart: string; // the first message once you start
  mistake: string; // what costs 5 seconds, for the brief
};

const STITCH_KIT: KitItem[] = [
  { key: 'nh', label: 'Needle holder', image: 'nh', correct: true, why: 'holds the needle.' },
  { key: 'gf', label: 'Toothed forceps', image: 'gf', correct: true, why: 'handles the skin edges.' },
  { key: 'ms', label: 'Scissors', image: 'ms', correct: true, why: 'cut the sutures.' },
  { key: 'sc', label: 'Scalpel', image: 'sc', correct: false, why: 'Not needed: the wound is already open and clean.' },
];

const DRAIN_KIT: KitItem[] = STITCH_KIT.map((k) => (k.key === 'sc' ? { ...k, why: 'Not needed: the stab incision is already made.' } : k));

const TIE_KIT: KitItem[] = [
  { key: 'nh', label: 'Needle holder', image: 'nh', correct: true, why: 'ties the knot.' },
  { key: 'ms', label: 'Scissors', image: 'ms', correct: true, why: 'cut the ends.' },
  { key: 'gf', label: 'Toothed forceps', image: 'gf', correct: false, why: 'Not needed to tie: the needle holder does the work.' },
  { key: 'sc', label: 'Scalpel', image: 'sc', correct: false, why: 'Not needed: the stitch is already in.' },
];

// Each suture challenge tests one kind of instrument, picked from David's photographs

// Simple suture: the forceps, with names
const FORCEPS_ROUND: KitRound = {
  title: 'Forceps',
  prompt: 'Choose the most appropriate pair of forceps for handling the skin edges.',
  showNames: true,
  options: [
    { key: 'gillies', label: 'Gillies forceps', image: 'gf', lengthCm: 15, correct: true, why: 'Gillies forceps: fine toothed forceps that hold the skin edge without crushing it.' },
    { key: 'mcf', label: 'McIndoe forceps', image: 'mcf', lengthCm: 15, correct: false, why: 'McIndoe forceps are fine and non-toothed. On skin they slip, so you grip harder and crush the edge.' },
    { key: 'lane', label: "Lane's forceps", image: 'lane', lengthCm: 15, correct: false, why: "Lane's forceps are heavy toothed forceps for tough tissue. They would crush the skin edge." },
    { key: 'bonney', label: 'Bonney forceps', image: 'bon', lengthCm: 18, correct: false, why: 'Bonney forceps are heavy toothed forceps for tough tissue such as the abdominal sheath: too coarse for skin.' },
    { key: 'deb', label: 'DeBakey forceps', image: 'deb', lengthCm: 24, correct: false, why: 'DeBakey forceps are long atraumatic forceps for bowel and vessels, not for skin.' },
    { key: 'bick', label: 'Bickford forceps', image: 'bick', lengthCm: 20, correct: false, why: 'Bickford forceps are long forceps for holding tissue deep in a wound: clumsy on the skin.' },
  ],
};

// Horizontal mattress: the scissors, with names
const SCISSORS_ROUND: KitRound = {
  title: 'Scissors',
  prompt: 'Choose the most appropriate scissors for cutting your sutures.',
  showNames: true,
  options: [
    { key: 'mayo', label: 'Straight Mayo scissors', image: 'ms', lengthCm: 17, correct: true, why: 'Straight Mayo scissors: sturdy scissors for cutting sutures.' },
    { key: 'smayo', label: 'Small straight Mayo scissors', image: 'smayo', lengthCm: 14, correct: true, why: 'Small straight Mayo scissors: sturdy scissors for cutting sutures in superficial work.' },
    { key: 'cmayo', label: 'Curved Mayo scissors', image: 'cmayo', lengthCm: 17, correct: false, why: 'Curved Mayo scissors are heavy scissors for cutting tough tissue such as fascia, not sutures.' },
    { key: 'mcs', label: 'McIndoe scissors', image: 'mcs', lengthCm: 18, correct: false, why: 'McIndoe scissors are fine dissecting scissors for tissue. Cutting sutures blunts them.' },
    { key: 'nel', label: 'Nelson scissors', image: 'nel', lengthCm: 23, correct: false, why: 'Nelson scissors are long dissecting scissors for working deep in the abdomen or chest.' },
    { key: 'dress', label: 'Dressing scissors', image: 'dress', lengthCm: 14, correct: false, why: 'Dressing scissors are for dressings, tape and gauze, and are kept out of the sterile field.' },
  ],
};

// Vertical mattress: what holds the needle. No names until picked: that would give it away
const NEEDLE_ROUND: KitRound = {
  title: 'Needle holder',
  prompt: 'Choose the most appropriate instrument to hold the needle.',
  options: [
    { key: 'nh', label: 'Needle holder', image: 'nh', lengthCm: 15, correct: true, why: 'The needle holder: its short, cross-hatched jaws grip the needle firmly.' },
    { key: 'bab', label: 'Babcock forceps', image: 'bab', lengthCm: 20, correct: false, why: 'Babcock forceps hold bowel gently: the needle would spin in the open jaws.' },
    { key: 'ramp', label: 'Rampley sponge-holding forceps', image: 'ramp', lengthCm: 25, correct: false, why: 'Rampley forceps hold a swab for skin preparation, not a needle.' },
    { key: 'mosq', label: 'Curved mosquito forceps', image: 'mosq', lengthCm: 12.5, correct: false, why: 'Mosquito forceps clamp small vessels. Their fine jaws are damaged by gripping a needle.' },
    { key: 'lahey', label: 'Lahey forceps', image: 'lahey', lengthCm: 19, correct: false, why: 'Lahey forceps dissect round vessels and pass ties, not needles.' },
    { key: 'moy', label: 'Moynihan forceps', image: 'moy', lengthCm: 23, correct: false, why: 'Moynihan forceps clamp pedicles deep in the abdomen.' },
    { key: 'doyen', label: 'Doyen bowel clamp', image: 'doyen', lengthCm: 24, correct: false, why: 'A Doyen clamp closes off bowel gently. Definitely not for needles.' },
    { key: 'poole', label: 'Poole sucker', image: 'poole', lengthCm: 22, correct: false, why: 'Nice try: the Poole sucker clears fluid from the abdomen.' },
  ],
};

const VICRYL_RB = { key: 'vic', label: '3-0 Vicryl', detail: 'Round-bodied needle', correct: false, why: 'Absorbable and braided, on a round-bodied needle: that is for deeper layers, not skin.' };
const SILK_SKIN = { key: 'silk', label: '2-0 silk', detail: 'Cutting needle', correct: false, why: 'Silk is braided and reactive, so it is rarely used on skin now, and 2-0 is too thick here.' };
const PDS_LOOP = { key: 'pds', label: '1 PDS loop', detail: 'Round-bodied needle', correct: false, why: 'A heavy loop for closing the abdominal wall.' };

const RULES_STITCH = 'stitch out of position';
const RULES_TIE = 'wrong move';

export const CHALLENGE_TEXT: Record<ChallengeId, ChallengeText> = {
  simple: {
    goal: 'Close the wound',
    scenario: 'A 25-year-old has a 4 cm laceration on the forearm from broken glass. The edges are irregular, and there is a small risk of infection. Close the wound.',
    tagline: 'Decide, then stitch. Every mistake costs time.',
    kitRounds: [FORCEPS_ROUND],
    sutures: [
      VICRYL_RB,
      { key: 'nyl', label: '4-0 Ethilon (nylon)', detail: 'Reverse cutting needle', correct: true, why: 'Non-absorbable monofilament for skin, on a needle made to pass through it.' },
      SILK_SKIN,
      { key: 'pro', label: '6-0 Prolene', detail: 'Round-bodied needle', correct: false, why: 'Too fine for the forearm, and round-bodied needles are for soft tissue such as vessels and bowel.' },
      PDS_LOOP,
    ],
    techniques: [
      { key: 'simple', kind: 'simple', label: 'Simple interrupted', correct: true, why: 'Each stitch is placed and tied on its own: easy to adjust on irregular edges, and one can come out if the wound gets infected.' },
      { key: 'vm', kind: 'vertical', label: 'Vertical mattress', correct: false, why: 'Good for edges that roll in, but slower – and these edges do not need everting.' },
      { key: 'hm', kind: 'horizontal', label: 'Horizontal mattress', correct: false, why: 'For tension or oozing edges, and it can starve the skin edge. Not needed here.' },
      { key: 'sub', kind: 'subcuticular', label: 'Subcuticular', correct: false, why: 'Not for irregular edges or a wound at risk of infection: you cannot take out one stitch.' },
      { key: 'cont', kind: 'continuous', label: 'Continuous', correct: false, why: 'Quick, but one break loosens the whole line, and you cannot take out one stitch to drain an infection.' },
    ],
    taskTitle: 'Put in three stitches',
    taskLabel: 'Draw three stitches with your finger',
    taskStart: 'Draw each stitch across the wound in one stroke: in on one side, out on the other.',
    mistake: RULES_STITCH,
  },
  hmattress: {
    goal: 'Close the wound',
    scenario: 'A 60-year-old has a 4 cm laceration on the scalp. The edges keep oozing, and there is some tension across the wound. Close it.',
    tagline: 'Decide, then stitch. Every mistake costs time.',
    kitRounds: [SCISSORS_ROUND],
    sutures: [
      VICRYL_RB,
      { key: 'nyl', label: '3-0 Ethilon (nylon)', detail: 'Reverse cutting needle', correct: true, why: 'Non-absorbable monofilament for skin: 3-0 suits the scalp.' },
      { key: 'pro', label: '6-0 Prolene', detail: 'Round-bodied needle', correct: false, why: 'Far too fine for the scalp, and round-bodied needles are for soft tissue such as vessels and bowel.' },
      SILK_SKIN,
      PDS_LOOP,
    ],
    techniques: [
      { key: 'hm', kind: 'horizontal', label: 'Horizontal mattress', correct: true, why: 'Its bites compress the oozing edges and spread the tension.' },
      { key: 'simple', kind: 'simple', label: 'Simple interrupted', correct: false, why: 'Fine for most wounds, but it will not compress oozing edges or spread tension as well.' },
      { key: 'vm', kind: 'vertical', label: 'Vertical mattress', correct: false, why: 'It everts well, but it does not compress the edges along the wound the way a horizontal mattress does.' },
      { key: 'sub', kind: 'subcuticular', label: 'Subcuticular', correct: false, why: 'Not for a wound under tension, and it will not stop the oozing.' },
    ],
    taskTitle: 'Put in three stitches',
    taskLabel: 'Draw three horizontal mattress stitches',
    taskStart: 'First bite across the wound, then step along about 5 mm and come back across.',
    mistake: RULES_STITCH,
  },
  mattress: {
    goal: 'Close the wound',
    scenario: 'A 30-year-old has a clean 4 cm laceration over the front of the knee. When you bring the edges together, they keep rolling inwards. Close the wound.',
    tagline: 'Decide, then stitch. Every mistake costs time.',
    kitRounds: [NEEDLE_ROUND],
    sutures: [
      VICRYL_RB,
      { key: 'nyl', label: '4-0 Ethilon (nylon)', detail: 'Reverse cutting needle', correct: true, why: 'Non-absorbable monofilament for skin, on a needle made to pass through it.' },
      SILK_SKIN,
      { key: 'pro', label: '6-0 Prolene', detail: 'Round-bodied needle', correct: false, why: 'Too fine for the knee, and round-bodied needles are for soft tissue such as vessels and bowel.' },
      PDS_LOOP,
    ],
    techniques: [
      { key: 'simple', kind: 'simple', label: 'Simple interrupted', correct: false, why: 'Fine for most wounds, but it will not turn inverting edges outwards.' },
      { key: 'vm', kind: 'vertical', label: 'Vertical mattress', correct: true, why: 'Far–far, near–near: it turns the edges outwards so they heal flat.' },
      { key: 'hm', kind: 'horizontal', label: 'Horizontal mattress', correct: false, why: 'It everts too, but it is mainly for spreading tension. The vertical mattress gives more precise eversion here.' },
      { key: 'sub', kind: 'subcuticular', label: 'Subcuticular', correct: false, why: 'Neat for cosmetic closure, but it will not evert inverting edges.' },
      { key: 'cont', kind: 'continuous', label: 'Continuous', correct: false, why: 'Quick, but it will not correct inverting edges.' },
    ],
    taskTitle: 'Put in three stitches',
    taskLabel: 'Draw three stitches with your finger',
    taskStart: 'Draw the far–far bite across the wound, then come back near–near.',
    mistake: RULES_STITCH,
  },
  itie: {
    goal: 'Tie the knot',
    scenario: 'You have put a simple stitch across a small cut on the hand. Tie it off with an instrument tie – as fast as you can tie it well.',
    tagline: 'Pick your kit, then tie. Every mistake costs time.',
    kit: TIE_KIT,
    taskTitle: 'Tie the knot',
    taskLabel: 'Three throws with your finger, then cut',
    taskStart: 'Wrap the long end round the needle holder: draw circles round the gold ring.',
    mistake: RULES_TIE,
  },
  htie: {
    goal: 'Tie it by hand',
    scenario: 'A pedicle deep in the wound needs tying off with a free tie. Tie it by hand with a reef knot.',
    tagline: 'Choose your tie, then tie it. Every mistake costs time.',
    sutures: [
      { key: 'vic', label: '2-0 Vicryl tie', detail: 'Free tie, braided', correct: true, why: 'Braided and absorbable: it holds a knot well and leaves nothing permanent behind.' },
      { key: 'nyl', label: '4-0 Ethilon (nylon)', detail: 'Monofilament', correct: false, why: 'Slippery and non-absorbable: not for tying off tissue.' },
      { key: 'pro', label: '6-0 Prolene', detail: 'Monofilament', correct: false, why: 'Far too fine for a tie.' },
      { key: 'mono', label: '4-0 Monocryl', detail: 'Monofilament', correct: false, why: 'A fine monofilament for skin closure: too slippery and weak for this tie.' },
      PDS_LOOP,
    ],
    sutureTitle: 'Choose the tie',
    suturePrompt: 'Choose the tie for the pedicle.',
    taskTitle: 'Tie a reef knot',
    taskLabel: 'Loop, lay flat and push down – three throws – then cut',
    taskStart: 'First throw: draw a loop round the gold ring.',
    mistake: RULES_TIE,
  },
  subcut: {
    goal: 'Close the skin',
    scenario:
      'A 35-year-old has had a lump removed from her forearm through a 2 cm incision. The deeper layers are closed and the wound is clean and straight. She would like the neatest scar – and no stitches to come out. Close the skin.',
    tagline: 'Decide, then stitch. Every mistake costs time.',
    kit: STITCH_KIT,
    sutures: [
      { key: 'mono', label: '4-0 Monocryl', detail: 'Reverse cutting needle', correct: true, why: 'An absorbable monofilament that glides through the dermis and dissolves: no stitches to take out.' },
      { key: 'pro', label: '4-0 Prolene', detail: 'Reverse cutting needle', correct: false, why: 'Non-absorbable: it would have to be pulled out, and she would like no stitches to come out.' },
      { key: 'vic', label: '3-0 Vicryl', detail: 'Round-bodied needle', correct: false, why: 'Braided, on a round-bodied needle: it drags through the dermis. Better for deeper layers.' },
      SILK_SKIN,
      PDS_LOOP,
    ],
    techniques: [
      { key: 'sub', kind: 'subcuticular', label: 'Subcuticular', correct: true, why: 'No stitches cross the surface, so the scar is neatest, and an absorbable suture need not come out.' },
      { key: 'simple', kind: 'simple', label: 'Simple interrupted', correct: false, why: 'It leaves stitch marks, and the stitches need taking out.' },
      { key: 'vm', kind: 'vertical', label: 'Vertical mattress', correct: false, why: 'It leaves marks on both sides, and this clean, straight wound does not need it.' },
      { key: 'hm', kind: 'horizontal', label: 'Horizontal mattress', correct: false, why: 'For tension or oozing edges – and it leaves marks.' },
      { key: 'cont', kind: 'continuous', label: 'Continuous', correct: false, why: 'Quick, but it crosses the surface and leaves marks.' },
    ],
    taskTitle: 'Subcuticular closure',
    taskLabel: 'Draw the stitch, bite by bite',
    taskStart: 'Go in about 1 cm beyond the left end: draw along the line to come out at its apex.',
    mistake: 'bite out of position',
  },
  vessel: {
    goal: 'Tie off the vessel',
    scenario: 'A vessel has been divided between two artery forceps. Tie off the end held in the clip on your side, with your assistant holding the clip.',
    tagline: 'Choose your tie, then tie it off. Every mistake costs time.',
    sutures: [
      { key: 'vic', label: '2-0 Vicryl tie', detail: 'Free tie, braided', correct: true, why: 'Braided and absorbable: it holds a knot well and leaves nothing permanent behind.' },
      { key: 'nyl', label: '4-0 Ethilon (nylon)', detail: 'Monofilament', correct: false, why: 'Slippery and non-absorbable: not for tying off a vessel.' },
      { key: 'pro', label: '6-0 Prolene', detail: 'Monofilament', correct: false, why: 'Far too fine and slippery for a tie.' },
      { key: 'rap', label: '3-0 Vicryl Rapide', detail: 'Braided, fast-absorbing', correct: false, why: 'Fast-absorbing: it loses its strength too soon for a vessel tie.' },
      PDS_LOOP,
    ],
    sutureTitle: 'Choose the tie',
    suturePrompt: 'Choose the tie for the vessel.',
    taskTitle: 'Tie off the vessel',
    taskLabel: 'Clip tip up, pass the tie, three throws, then cut',
    taskStart: 'First, tell your assistant what you need.',
    mistake: RULES_TIE,
  },
  drain: {
    goal: 'Secure the drain',
    scenario: 'You have brought a drain out through its own stab incision beside a wound. Secure it to the skin so it cannot fall out.',
    tagline: 'Pick your kit and suture, then secure it. Every mistake costs time.',
    kit: DRAIN_KIT,
    sutures: [
      { key: 'silk', label: '2-0 silk', detail: 'Cutting needle', correct: true, why: 'Strong, non-absorbable and holds a knot well: it has to stay put for days.' },
      { key: 'mono', label: '4-0 Monocryl', detail: 'Reverse cutting needle', correct: false, why: 'Absorbable and fine: it would weaken while the drain is still in.' },
      { key: 'rap', label: '3-0 Vicryl Rapide', detail: 'Reverse cutting needle', correct: false, why: 'Fast-absorbing: it would lose its strength within days.' },
      { key: 'pro', label: '6-0 Prolene', detail: 'Round-bodied needle', correct: false, why: 'Far too fine to hold a drain.' },
      PDS_LOOP,
    ],
    taskTitle: 'Roman sandal',
    taskLabel: 'Anchor beside the drain, then lace and tie it',
    taskStart: 'Take a bite of skin beside the drain, about 5 mm from where it comes out.',
    mistake: 'wrong move',
  },
};
