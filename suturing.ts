// The suturing and tying skills: the red branch of the skills tree (α–θ), numbers 6–13 in the path.
// Every skill here follows the same lesson: what the technique is and when to use it, the step-by-step
// animation, what the animation shows, the technique done on a model (video), a summary, then a 10-question quiz.
// The animations are in animations/technique-steps.js. The videos live in assets, kept out of git like the others.
import type { Question, Section, Skill } from './content';

// One skill in the shared lesson pattern
function redSkill(
  number: number,
  title: string,
  technique: string | null, // the animation in animations/technique-steps.js; null = no animation (David took out the knot-tying ones, 27 Nov)
  video: any, // the technique done on a model, or null if not filmed yet
  about: Section[],
  steps: Section[],
  summary: string[],
  quiz: Question[]
): Skill {
  return {
    number,
    branch: 'red',
    title,
    lesson: [
      { type: 'about', title: 'Read about the technique', sections: about },
      ...(technique
        ? [
            { type: 'animation' as const, key: 'a1', title: 'Watch the animation', technique },
            { type: 'about' as const, title: 'Read what the animation shows', sections: steps },
          ]
        : [{ type: 'about' as const, title: 'Read the steps', sections: steps }]),
      { type: 'video', key: 'v1', title: 'Watch it done on a model', source: video },
      { type: 'summary', points: summary },
    ],
    quiz,
  };
}

/* ---------- α Simple suture ---------- */

export const SIMPLE_ABOUT: Section[] = [
  {
    heading: 'What it is',
    blocks: [
      {
        type: 'p',
        text: 'The simple interrupted suture is the workhorse of skin closure, and usually the first stitch you learn. Each stitch is a single loop that passes through both edges of the wound and is tied on its own, so every stitch is independent of the others.',
      },
      {
        type: 'p',
        text: 'Done well, it brings the edges together level with each other and slightly everted – turned a little outwards – with the knot to one side of the wound rather than on top of it.',
      },
    ],
  },
  {
    heading: 'When to use it',
    blocks: [
      { type: 'p', text: 'It suits most skin wounds and incisions, especially when:' },
      {
        type: 'bullets',
        items: [
          'The wound is irregular or jagged – each stitch can be placed and tightened exactly where it’s needed.',
          'Landmarks must line up, such as a skin crease or the edge of the lip (the vermilion border) – put the first stitch there.',
          'There’s a risk of infection – one or two stitches can be taken out to let pus drain, without opening the whole wound.',
        ],
      },
      { type: 'p', text: 'Another technique may suit better when:' },
      {
        type: 'bullets',
        items: [
          'The wound is under tension, or its edges roll inwards – a mattress suture holds and everts better.',
          'You want the neatest scar on a straight wound – a subcuticular suture leaves no stitch marks.',
          'The wound is long and straight and speed matters – a continuous suture is quicker, though one break can loosen the whole line.',
        ],
      },
    ],
  },
  {
    heading: 'Which suture, and when it comes out',
    blocks: [
      {
        type: 'p',
        text: 'For skin, use a non-absorbable monofilament such as nylon (Ethilon) or polypropylene (Prolene) on a reverse cutting needle. Choose the finest size that will hold, and take the sutures out once the wound has healed enough:',
      },
      {
        type: 'table',
        head: ['Site', 'Size', 'Remove at'],
        firstWidth: 104,
        rows: [
          ['Face', '5/0–6/0', '3–5 days'],
          ['Scalp', '3/0–4/0', '7–10 days'],
          ['Trunk and arms', '3/0–4/0', '7–10 days'],
          ['Hands', '4/0–5/0', '10–14 days'],
          ['Legs and over joints', '3/0–4/0', '10–14 days'],
        ],
      },
      {
        type: 'note',
        text: 'Healing varies with age, blood supply and tension, so treat these as a guide and follow local practice.',
      },
    ],
  },
];

// What the animation shows, in more detail. The bold lead-ins match the animation's step titles.
export const SIMPLE_STEPS: Section[] = [
  {
    heading: 'Step by step',
    blocks: [
      {
        type: 'steps',
        lead: true,
        items: [
          'Go in at 90°. Evert the near edge gently with toothed forceps and enter the skin about 5 mm from the edge, with the needle at right angles to the surface.',
          'Out the far side. Rotate your wrist so the needle follows its own curve through the dermis, under the wound and out on the far side – the same distance from that edge and at the same depth.',
          'Pull through. Let go, re-grasp the body of the needle where it has come out (not the point) and follow its curve to draw it out. Pull the suture through until a short tail of 2–3 cm is left on your side.',
          'Tie it off. Tie an instrument tie (skill α) on your side, so the knot sits off the wound line. Tighten just enough for the edges to meet, slightly everted.',
          'Cut. Cut both ends about 5 mm long – long enough to find and grip when the suture comes out.',
        ],
      },
    ],
  },
  {
    heading: 'Getting it right',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Match your bites: the same distance from each edge and the same depth, so the edges meet level. Unequal bites leave a step.',
          'Take the full thickness of the dermis, with the loop a little wider deep down than at the surface. This everts the edges, and an everted wound settles into a level scar.',
          'Space the stitches evenly, close enough that the edges between them stay together – usually 5–10 mm apart on the limbs and trunk.',
          'Approximate, don’t strangulate. Wounds swell, so a stitch tied too tight cuts in, leaves cross-hatch marks and can starve the edges of blood.',
          'Handle the skin edge gently with toothed forceps, and never crush it.',
          'In a long wound, put the first stitch in the middle and keep halving the gaps, so the edges stay matched to the end.',
        ],
      },
    ],
  },
];

export const SIMPLE_SUMMARY = [
  'Each stitch is placed, tied and cut on its own',
  'In at 90°, about 5 mm from the edge, and follow the curve of the needle',
  'Same distance and depth on both sides, so the edges meet level and slightly everted',
  'Knot to one side, off the wound',
  'Tie to bring the edges together, not to strangle them',
  'Cut the ends about 5 mm long',
  'Ideal for irregular or contaminated wounds: one stitch can come out without undoing the rest',
];

export const SIMPLE_QUIZ: Question[] = [
  {
    q: 'What is the main advantage of simple interrupted sutures over a continuous suture?',
    options: [
      'They are quicker to put in',
      'They use less suture material',
      'If one stitch fails or is removed, the rest still hold',
      'They never leave stitch marks',
      "They don't need removing",
    ],
    answer: 2,
    why: 'Each stitch is independent, so one can come out – to drain an infection, say – without the closure coming undone. A continuous suture is quicker.',
  },
  {
    q: 'At what angle should the needle enter the skin?',
    options: ['30°', '45°', '60°', '90°', 'Whatever angle is comfortable'],
    answer: 3,
    why: 'At 90° the needle follows its curve and takes a bite that is wider deep down than at the surface, which everts the edges. A shallow angle takes too little tissue.',
  },
  {
    q: 'As a guide, how far from the edge should you go in when suturing skin on the forearm?',
    options: ['About 1 mm', 'About 5 mm', 'About 15 mm', 'About 25 mm', 'Right at the cut edge'],
    answer: 1,
    why: 'About 5 mm, the same on both sides. Too close and the stitch can tear out; too far and the edges bunch up or roll in. On the face, bites are smaller.',
  },
  {
    q: 'How should your hand move as the needle passes through the skin?',
    options: [
      'Rotate at the wrist, so the needle follows its curve',
      'Push straight forwards',
      'Pull back towards you',
      'Keep your wrist still and move your elbow',
      'Rock the needle from side to side',
    ],
    answer: 0,
    why: 'Rotate your wrist so the needle travels along its own curve. Pushing straight bends the needle and tears the tissue.',
  },
  {
    q: 'Why should the bites be the same distance and depth on both sides?',
    options: ['To make the knot smaller', 'So the suture is easier to remove', 'So the stitch is quicker to place', 'To use less suture', 'So the edges meet level, without a step'],
    answer: 4,
    why: 'Unequal bites leave one edge higher than the other – a step that heals as a visible ridge.',
  },
  {
    q: 'Where should the knot sit?',
    options: ['Directly over the wound', 'To one side of the wound', 'Buried under the skin', 'At the far end of the wound', "It doesn't matter"],
    answer: 1,
    why: 'Off the wound, to one side. A knot on the wound line presses on the healing edges and is harder to cut out.',
  },
  {
    q: 'How tight should you tie a simple interrupted suture?',
    options: [
      "As tight as possible, so it can't loosen",
      'Until the skin goes white',
      'Just enough for the edges to meet',
      'Loosely, leaving a small gap',
      'Tight enough to pucker the skin',
    ],
    answer: 2,
    why: 'Approximate, don’t strangulate. Wounds swell, so a tight stitch cuts in, leaves cross-hatch marks and can starve the edges of blood.',
  },
  {
    q: 'Why do we aim for slightly everted wound edges?',
    options: [
      'Scars flatten as they mature, so slightly raised edges settle level',
      'It hides the knot',
      'It makes the sutures easier to remove',
      'It stops the wound getting infected',
      'It lets the wound drain',
    ],
    answer: 0,
    why: 'Scars contract and flatten as they mature. Slightly everted edges settle level; inverted edges leave a sunken scar.',
  },
  {
    q: 'Which suture would you usually choose for simple interrupted sutures on the forearm?',
    options: [
      '2/0 Vicryl on a round-bodied needle',
      '1 PDS loop',
      '4/0 nylon (Ethilon) on a reverse cutting needle',
      '6/0 Prolene on a round-bodied needle',
      '3/0 silk on a round-bodied needle',
    ],
    answer: 2,
    why: 'A non-absorbable monofilament such as nylon passes cleanly through skin on a reverse cutting needle, and 3/0–4/0 suits the limbs and trunk.',
  },
  {
    q: 'A patient has cross-hatch ("railroad track") marks across their scar. What is the most likely cause?',
    options: [
      'Sutures that were too fine',
      'Knots tied on the wrong side',
      'Absorbable sutures',
      'Bites taken too close to the edge',
      'Sutures tied too tight or left in too long',
    ],
    answer: 4,
    why: 'Stitches tied too tight, or left in too long, cut into the skin. Facial sutures usually come out at 3–5 days, those on the limbs and trunk at 7–14.',
  },
];

/* ---------- β Horizontal mattress suture ---------- */

export const HMATTRESS_ABOUT: Section[] = [
  {
    heading: 'What it is',
    blocks: [
      {
        type: 'p',
        text: 'A horizontal mattress suture is two bites side by side, joined into one stitch. It passes under the wound, steps along the far side, comes back under the wound and is tied on your side. From above, the four needle points make a rectangle, with a short length of suture on the surface on each side, parallel to the wound.',
      },
      {
        type: 'p',
        text: 'It spreads the pull over a wider area of skin than a simple suture, everts the edges, and squeezes the tissue between its bites, which helps stop oozing from the wound edge.',
      },
    ],
  },
  {
    heading: 'When to use it',
    blocks: [
      { type: 'p', text: 'It is useful when:' },
      {
        type: 'bullets',
        items: [
          'The wound is under tension – the stitch spreads the pull over more skin.',
          'The skin is thick, such as on the palm or sole.',
          'The edges ooze – on the scalp, for example, the bites compress the tissue and help stop the bleeding.',
          'The edges tend to roll in and need everting.',
        ],
      },
      { type: 'p', text: 'Use it with care:' },
      {
        type: 'bullets',
        items: [
          'Tied too tight, it can starve the skin inside the loop of blood, and the edge can die.',
          'It leaves more marks than a simple suture, so it is a poor choice where the look of the scar matters most, such as on the face.',
        ],
      },
      {
        type: 'p',
        text: 'Use the same sutures as for simple sutures: a non-absorbable monofilament on a reverse cutting needle, such as 3/0–4/0 nylon on the trunk and limbs.',
      },
    ],
  },
];

export const HMATTRESS_STEPS: Section[] = [
  {
    heading: 'Step by step',
    blocks: [
      {
        type: 'steps',
        lead: true,
        items: [
          'First bite. Go in on your side at 90°, about 5 mm from the edge, pass under the wound and come out the same distance from the far edge.',
          'Step along. Move about 5 mm along the far side, parallel to the wound. Reload the needle backhand and go back in, the same distance from the edge.',
          'Back across. Pass under the wound again at the same depth and come out on your side, level with where you went in.',
          'Tie it off. Tie on your side, so the knot sits beside the wound. Snug, not tight: the edges should meet and evert, with no blanching between the bites.',
        ],
      },
    ],
  },
  {
    heading: 'Getting it right',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Make a rectangle: both bites the same distance from the edges, parallel to each other and at right angles to the wound.',
          'Keep both passes at the same depth, so the edges meet level.',
          'Tie it snug, not tight. The skin inside the loop is easily starved of blood, and swelling will tighten the stitch further.',
          'Leave a gap of healthy skin between neighbouring stitches.',
          'Take them out on time – the suture on the surface marks the skin if it is left too long.',
        ],
      },
    ],
  },
];

export const HMATTRESS_SUMMARY = [
  'Two bites side by side, joined into one stitch',
  'In on your side, under the wound and out; step along about 5 mm; back across, level with where you started',
  'Bites parallel and at the same depth, like the sides of a rectangle',
  'Knot on your side, beside the wound – snug, not tight',
  'Spreads tension, everts the edges and helps stop oozing',
  'Tied too tight it can starve the skin edge, so avoid it where the scar matters most',
];

export const HMATTRESS_QUIZ: Question[] = [
  {
    q: 'Which best describes a horizontal mattress suture?',
    options: [
      'Two bites side by side, joined into one stitch',
      'A deep bite and a shallow bite in the same line',
      'A continuous stitch running in the dermis',
      'A single loop through both edges',
      'A stitch laced criss-cross along a tube',
    ],
    answer: 0,
    why: 'It crosses the wound, steps along the far side and comes back. A deep bite and a shallow bite in one line is a vertical mattress.',
  },
  {
    q: 'What is the main advantage of a horizontal mattress suture?',
    options: [
      'It leaves the neatest scar of any stitch',
      'It spreads tension and everts the edges',
      'It is the quickest way to close a long wound',
      'It never needs removing',
      'It suits the face best',
    ],
    answer: 1,
    why: 'Spreading the pull over a wider area of skin helps in wounds under tension, and the stitch everts the edges.',
  },
  {
    q: 'After the first bite comes out on the far side, what do you do next?',
    options: [
      'Tie the knot',
      'Go back through the same hole',
      'Step about 5 mm along the far side and go back in',
      'Cross to the middle of the wound',
      'Go back in right at the far edge',
    ],
    answer: 2,
    why: 'Step along the far side, parallel to the wound, and go back in the same distance from the edge.',
  },
  {
    q: 'Where does the needle come out at the end of the second pass?',
    options: ['On the far side', 'In the wound', 'At the end of the wound', 'On your side, level with where you went in', 'Diagonally across from the first bite'],
    answer: 3,
    why: 'It comes back under the wound and out on your side, level with the start, so the four points make a rectangle.',
  },
  {
    q: 'Where is the knot tied?',
    options: ['On the wound line', 'On the far side', 'Buried in the wound', 'At one end of the wound', 'On your side, beside the wound'],
    answer: 4,
    why: 'On your side, off the wound, where it does not press on the healing edges and is easy to cut at removal.',
  },
  {
    q: 'What is the main risk of tying a horizontal mattress suture too tight?',
    options: [
      'The skin inside the loop loses its blood supply and can die',
      'The knot becomes too small to grip',
      'The suture dissolves early',
      'The edges evert too little',
      'It becomes impossible to remove',
    ],
    answer: 0,
    why: 'The skin inside the loop is easily starved of blood. Tie it snug, not tight – swelling will tighten it further.',
  },
  {
    q: 'Why is a horizontal mattress useful on an oozing scalp wound?',
    options: [
      'It is absorbable',
      'Its bites compress the tissue, which helps stop the bleeding',
      'It needs no knot',
      'It is the only stitch that holds in hair-bearing skin',
      'It avoids the need for local anaesthetic',
    ],
    answer: 1,
    why: 'The bites squeeze the tissue between them, which helps control oozing from the wound edge.',
  },
  {
    q: 'Where is a horizontal mattress best avoided?',
    options: ['On the palm', 'Over a joint', 'Where the look of the scar matters most, such as the face', 'On the scalp', 'Where the edges tend to roll in'],
    answer: 2,
    why: 'It leaves more marks than a simple suture and can starve the skin edge, so it is a poor choice where the cosmetic result matters most.',
  },
  {
    q: 'How should the two bites lie in relation to each other?',
    options: ['Crossing over each other', 'One deep and one shallow, in the same line', 'At right angles to each other', 'Parallel, at the same depth', 'As far apart as possible'],
    answer: 3,
    why: 'Parallel bites at the same depth make a neat rectangle and bring the edges together level.',
  },
  {
    q: 'How does a horizontal mattress differ from a vertical mattress?',
    options: [
      'It is tied over the middle of the wound',
      'It uses absorbable suture',
      'It takes only one bite',
      'It runs continuously along the wound',
      'Its two bites lie side by side along the wound, not one inside the other',
    ],
    answer: 4,
    why: 'In a horizontal mattress the bites sit side by side along the wound. In a vertical mattress a shallow bite sits inside a deep one, in the same line.',
  },
];

/* ---------- γ Vertical mattress suture ---------- */

export const VMATTRESS_ABOUT: Section[] = [
  {
    heading: 'What it is',
    blocks: [
      {
        type: 'p',
        text: 'A vertical mattress suture is a simple suture with a second, smaller bite added in the same line. The first bite is wide and deep – far from the edge on both sides – and holds the wound together, closing the space underneath. The second is small and shallow – near the edge on both sides – and lines the skin edges up and everts them.',
      },
      {
        type: 'p',
        text: 'Surgeons remember it as “far-far, near-near”. All four needle points lie in one straight line, at right angles to the wound.',
      },
    ],
  },
  {
    heading: 'When to use it',
    blocks: [
      { type: 'p', text: 'It is useful when:' },
      {
        type: 'bullets',
        items: [
          'The edges tend to roll in – lax skin, or wounds on a concave surface such as the back of the neck.',
          'The wound is under tension, or deep enough that one layer has to close the space underneath as well as the skin.',
          'The skin is thick, such as on the palm or sole.',
        ],
      },
      {
        type: 'p',
        text: 'The trade-off: it is slower than a simple suture and leaves four marks per stitch, so take it out on time. Tied too tight, it can starve the skin edge of blood.',
      },
      { type: 'p', text: 'Use a non-absorbable monofilament on a reverse cutting needle, such as 4/0 nylon on the limbs and trunk.' },
    ],
  },
];

export const VMATTRESS_STEPS: Section[] = [
  {
    heading: 'Step by step',
    blocks: [
      {
        type: 'steps',
        lead: true,
        items: [
          'Far bite. Go in on your side about 6–8 mm from the edge and take a deep bite under the wound, coming out the same distance from the far edge.',
          'Back in, close to the edge. Reload the needle backhand and go back in on the far side, about 1–2 mm from the edge, in line with the first bite.',
          'Near bite. Take a shallow bite back across the wound, just into the dermis, and come out on your side 1–2 mm from the edge.',
          'Tie it off. Tie on your side, off the wound. Snug: the near bite lines the edges up and everts them.',
        ],
      },
    ],
  },
  {
    heading: 'Getting it right',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Keep all four points in one straight line, at right angles to the wound.',
          'Far bite wide and deep; near bite small and shallow. Match each bite on both sides, so the edges meet level.',
          'The near bite does the everting, so tie it snug – it needs no force.',
          'Leave healthy skin between neighbouring stitches.',
          'Take them out on time: four marks per stitch can leave a cross-hatched scar.',
        ],
      },
    ],
  },
];

export const VMATTRESS_SUMMARY = [
  'A deep far bite and a shallow near bite, in one straight line',
  'Far-far: about 6–8 mm from each edge, deep under the wound',
  'Near-near: 1–2 mm from each edge, just into the dermis, coming back backhand',
  'Knot on your side, off the wound – snug, not tight',
  'Everts the edges strongly and closes the space underneath',
  'Slower than a simple suture, with four marks per stitch, so take it out on time',
];

export const VMATTRESS_QUIZ: Question[] = [
  {
    q: 'In the standard vertical mattress, which bite comes first?',
    options: ['The far bite: wide and deep', 'The near bite: small and shallow', 'Both at the same time', 'A bite along the wound edge', 'A buried bite in the fat'],
    answer: 0,
    why: 'Far-far first, then near-near: the deep bite holds the wound, then the shallow bite lines up the edges.',
  },
  {
    q: 'About how far from the edge is the far bite?',
    options: ['1–2 mm', '6–8 mm', '15–20 mm', 'Right at the edge', '3 cm'],
    answer: 1,
    why: 'About 6–8 mm from each edge, and deep under the wound.',
  },
  {
    q: 'About how far from the edge is the near bite?',
    options: ['6–8 mm', '10 mm', '1–2 mm', '15 mm', 'At the deepest part of the wound'],
    answer: 2,
    why: 'The near bite is small and shallow: 1–2 mm from each edge, just into the dermis.',
  },
  {
    q: 'What is the main job of the near bite?',
    options: ['To close the space deep in the wound', 'To anchor the knot', 'To stop bleeding', 'To line up the skin edges and evert them', 'To make removal easier'],
    answer: 3,
    why: 'The near bite brings the edges together precisely and turns them slightly outwards.',
  },
  {
    q: 'What is the main job of the far bite?',
    options: [
      'To evert the epidermis',
      'To mark where the knot goes',
      'To make the stitch easier to remove',
      'To keep the needle sharp',
      'To hold the wound together and close the space underneath',
    ],
    answer: 4,
    why: 'The wide, deep bite takes the tension and closes the space beneath the skin, so fluid cannot collect there.',
  },
  {
    q: 'How should the four needle points of a vertical mattress lie?',
    options: ['In one straight line, at right angles to the wound', 'In a rectangle along the wound', 'Diagonally across the wound', 'In a zigzag', 'Parallel to the wound'],
    answer: 0,
    why: 'All four points sit in one line across the wound. A rectangle along the wound is a horizontal mattress.',
  },
  {
    q: 'How do you usually take the near bite back to your side?',
    options: [
      'Forehand, as for the far bite',
      'Backhand, with the needle reversed in the holder',
      'With your fingers',
      'With forceps only',
      'By walking round to the other side of the table',
    ],
    answer: 1,
    why: 'Reload the needle backhand to come back towards yourself, in line with the first bite.',
  },
  {
    q: 'When is a vertical mattress especially useful?',
    options: [
      'For the neatest scar on the face',
      'For the quickest closure of a long wound',
      'Where the edges tend to roll in, or a deep wound must be closed in one layer',
      'To tie off a vessel',
      'To secure a drain',
    ],
    answer: 2,
    why: 'It everts strongly and closes the space underneath, so it suits lax or concave skin and deeper wounds.',
  },
  {
    q: 'What is a disadvantage of a vertical mattress compared with a simple suture?',
    options: ['It does not evert the edges', 'It cannot be used on the limbs', 'It must be absorbable', 'It takes longer and leaves more marks', 'It can only be tied by hand'],
    answer: 3,
    why: 'Two bites per stitch take longer and leave four puncture marks, so take the sutures out on time.',
  },
  {
    q: 'What does “far-far, near-near” describe?',
    options: [
      'Where to tie the knot',
      'The spacing between stitches',
      'The order of throws in a reef knot',
      'How to hold the needle holder',
      'The order and size of the bites in a vertical mattress',
    ],
    answer: 4,
    why: 'Far from both edges first (deep), then near both edges (shallow).',
  },
];

/* ---------- δ Instrument tie ---------- */

export const INSTRUMENT_TIE_ABOUT: Section[] = [
  {
    heading: 'What it is',
    blocks: [
      {
        type: 'p',
        text: 'An instrument tie uses the needle holder, rather than your fingers, to tie the knot. It is the usual way to tie skin sutures: it is quick, uses little suture and keeps the needle in your hand, ready for the next stitch.',
      },
      {
        type: 'p',
        text: 'It makes a square knot from throws laid in opposite directions. The first throw has two wraps – a surgeon’s throw – so the extra friction holds the tension while you lay the next.',
      },
      {
        type: 'note',
        text: 'Described for a right-handed surgeon: needle holder in your right hand, long end in your left. Swap hands if you are left-handed.',
      },
    ],
  },
  {
    heading: 'When to use it',
    blocks: [
      { type: 'p', text: 'Use it for:' },
      {
        type: 'bullets',
        items: [
          'Skin sutures and other closures near the surface, with the needle still on the suture.',
          'Short ends, or fine and expensive sutures, where every centimetre counts.',
        ],
      },
      {
        type: 'p',
        text: 'A hand tie is better when you need to feel the tension or push the knot down out of sight – tying off a vessel, or tying deep in a wound.',
      },
      { type: 'p', text: 'Three throws are enough for most braided sutures. Slippery monofilaments such as nylon and Prolene need more.' },
    ],
  },
];

export const INSTRUMENT_TIE_STEPS: Section[] = [
  {
    heading: 'Step by step',
    blocks: [
      {
        type: 'steps',
        lead: true,
        items: [
          'Short end, long end. Pull the suture through until about 3 cm of short end is left. Hold the long end, with the needle, in your left hand.',
          'Wrap twice. Lay the needle holder between the two ends, parallel to the wound, and wrap the long end twice round its tip.',
          'Grasp and pull through. Open the jaws, grasp the very end of the short end and draw it through the loops, crossing your hands so the throw lies flat.',
          'Wrap once, the other way. Bring the needle holder back between the ends and wrap the long end once round its tip, in the opposite direction.',
          'Pull through, hands back. Grasp the short end and pull it through as your hands go back to where they started. That squares the knot.',
          'Third throw, then cut. Add a third throw – one wrap, the same way as the first – with your hands crossing again, then cut the ends.',
        ],
      },
    ],
  },
  {
    heading: 'Getting it right',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Grasp only the very tip of the short end, so it pulls through cleanly without wasting suture.',
          'Keep the needle holder close to the wound and between the ends for every wrap, so the throws stay small.',
          'Alternate everything: the direction of the wrap, and your hands – crossed, back, crossed. Each throw then lies flat and square.',
          'Wrapping the same way twice makes a granny knot, which can slip.',
          'Keep gentle tension between throws, so the first throw does not loosen.',
          'Add extra throws for slippery monofilaments.',
        ],
      },
    ],
  },
];

export const INSTRUMENT_TIE_SUMMARY = [
  'The needle holder ties the knot; the long end, with the needle, stays in your other hand',
  'First throw: two wraps (a surgeon’s throw), hands cross',
  'Second throw: one wrap the other way, hands back – a square knot',
  'Third throw: one wrap the same way as the first; more for slippery monofilaments',
  'Grasp the very end of the short end each time',
  'Wrapping the same way twice makes a granny knot, which slips',
];

export const INSTRUMENT_TIE_QUIZ: Question[] = [
  {
    q: 'How many times do you wrap the long end round the needle holder for the first throw?',
    options: ['Twice', 'Once', 'Three times', 'Four times', 'None – you pull the ends straight through'],
    answer: 0,
    why: 'Two wraps for the first throw (a surgeon’s throw), then single wraps for the rest.',
  },
  {
    q: 'Why is the first throw doubled?',
    options: [
      'It makes the knot smaller',
      'The extra friction stops it loosening while you lay the next throw',
      'It is easier to cut',
      'It uses less suture',
      'It slows down absorption',
    ],
    answer: 1,
    why: 'A double throw grips, so the wound stays closed while you lay the second throw.',
  },
  {
    q: 'What should your hands do as you pull the first throw through?',
    options: ['Stay on their own sides', 'Lift straight up', 'Cross, so the throw lies flat', 'Pull towards you', 'Twist the ends together'],
    answer: 2,
    why: 'Crossing your hands lays the throw flat. On the next throw they come back, which squares the knot.',
  },
  {
    q: 'How do you make the second throw?',
    options: ['Two wraps, the same way', 'One wrap, the same way', 'Three wraps, the other way', 'One wrap, the opposite way to the first', "It doesn't matter"],
    answer: 3,
    why: 'Alternate the direction of each throw to make a square knot.',
  },
  {
    q: 'What happens if every throw is wrapped the same way?',
    options: ['You tie a square knot', 'The knot is stronger', 'The suture snaps', "Nothing – direction doesn't matter", 'You tie a granny knot, which can slip'],
    answer: 4,
    why: 'Throws in the same direction make a granny knot. Alternating directions makes a square knot that holds.',
  },
  {
    q: 'Which part of the short end should the needle holder grasp?',
    options: ['The very end', 'The middle', 'Right by the knot', 'The needle', 'Anywhere along it'],
    answer: 0,
    why: 'Grasping the very tip lets it pull cleanly through the loops without wasting suture.',
  },
  {
    q: 'About how much short end should you leave before you start tying?',
    options: ['3 mm', '3 cm', '15 cm', 'As much as possible', 'None'],
    answer: 1,
    why: 'About 3 cm: enough to grasp and pull through, without wasting suture.',
  },
  {
    q: 'Which suture usually needs more throws to hold securely?',
    options: ['Braided silk', 'Braided Vicryl', 'Monofilament nylon (Ethilon)', 'Every suture needs the same number', 'Vicryl Rapide'],
    answer: 2,
    why: 'Monofilaments are smooth and springy, so they need extra throws to stop the knot slipping.',
  },
  {
    q: 'Where is the long end, with the needle, while you tie?',
    options: ['Clamped in the needle holder', 'Lying on the drapes', 'Held by the scrub practitioner', 'Held in your other hand', 'Cut off before tying'],
    answer: 3,
    why: 'Hold the long end in your other hand. The needle stays on it, ready for the next stitch.',
  },
  {
    q: 'When is a hand tie usually better than an instrument tie?',
    options: ['For skin sutures', 'When the suture is short', 'With fine facial sutures', 'When speed matters on the skin', 'Tying off a vessel, or tying deep in a wound'],
    answer: 4,
    why: 'By hand you can feel the tension and push the knot down with a fingertip, which matters on vessels and deep in a wound.',
  },
];

/* ---------- ε Hand tie ---------- */

export const HAND_TIE_ABOUT: Section[] = [
  {
    heading: 'What it is',
    blocks: [
      {
        type: 'p',
        text: 'A hand tie uses your fingers, not instruments, to tie the knot. The two-handed reef knot is the one to learn first: two throws in opposite directions, laid flat on each other, with a third for security.',
      },
      {
        type: 'p',
        text: 'Tying by hand lets you feel the tension and push each throw down onto the tissue with a fingertip, so the knot tightens exactly where you want it without pulling the tissue up.',
      },
      {
        type: 'note',
        text: 'Described for a right-handed surgeon. A one-handed tie is quicker once mastered, but learn the two-handed tie first.',
      },
    ],
  },
  {
    heading: 'When to use it',
    blocks: [
      { type: 'p', text: 'Use it for:' },
      {
        type: 'bullets',
        items: [
          'Tying off vessels and pedicles (bundles of tissue that carry vessels).',
          'Tying deep in a wound, where you push the knot down with a finger.',
          'Free ties and ties from a reel – usually braided sutures such as Vicryl or silk.',
          'Delicate tissue, where you need to control the tension.',
        ],
      },
      { type: 'p', text: 'For skin sutures with the needle still attached, an instrument tie is quicker and uses less suture.' },
    ],
  },
];

export const HAND_TIE_STEPS: Section[] = [
  {
    heading: 'Step by step',
    blocks: [
      {
        type: 'steps',
        lead: true,
        items: [
          'An end in each hand. Hold the short end in your left hand and the long end in your right, with gentle tension on both.',
          'First throw. With your left index finger, loop the short end round the long end and pull it through.',
          'Lay it flat. Cross your hands, pulling in line with the knot, and push the throw down onto the tissue with a fingertip.',
          'Second throw, the other way. Tie the opposite throw, this time with your middle finger, and pull it through.',
          'Hands back. Bring your hands back to where they started and push the second throw down. That makes a reef knot.',
          'Third throw, then cut. Add a third throw like the first for security – more for monofilaments – then cut the ends.',
        ],
      },
    ],
  },
  {
    heading: 'Getting it right',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Keep gentle tension on both ends throughout, so the first throw does not loosen.',
          'Push the knot down with your index fingertip, close to the tissue. Pulling up can tear the tissue or pull a tie off.',
          'Pull in line with the knot: hands crossed for one throw, back for the next, so each throw lies flat and square.',
          'Two throws the same way make a granny knot, which slips.',
          'Practise until you can tie without looking at your hands – watch the knot, not your fingers.',
        ],
      },
    ],
  },
];

export const HAND_TIE_SUMMARY = [
  'Your fingers tie the knot, not instruments',
  'Two throws in opposite directions make a reef knot; add a third for security',
  'First throw with your index finger, second with your middle finger',
  'Hands cross for one throw and come back for the next',
  'Push each throw down with a fingertip – never pull up',
  'Best for vessels and deep in a wound, where you need to feel the tension',
];

export const HAND_TIE_QUIZ: Question[] = [
  {
    q: 'Which knot does the standard two-handed tie make?',
    options: ['A reef (square) knot', 'A granny knot', 'A slip knot', 'A clove hitch', 'A figure of eight'],
    answer: 0,
    why: 'Two throws in opposite directions, laid flat, make a reef knot – with a third throw for security.',
  },
  {
    q: 'What makes it a reef knot rather than a granny knot?',
    options: [
      'The first throw has two wraps',
      'The second throw goes the opposite way to the first',
      'The ends are cut long',
      'It is tied with the left hand',
      'Each throw is pulled tighter',
    ],
    answer: 1,
    why: 'Opposite throws lie flat and lock. Two throws the same way make a granny knot, which slips.',
  },
  {
    q: 'How should you lay each throw down?',
    options: [
      'Pull both ends straight up',
      'Pull on one end only',
      'Push it down with a fingertip, close to the tissue',
      'Tap it down with the needle holder',
      'Let it settle on its own',
    ],
    answer: 2,
    why: 'Pushing the throw down puts the knot exactly where you want it, without lifting the tissue.',
  },
  {
    q: 'Why push the knot down rather than pull up?',
    options: ['It is faster', 'It makes a granny knot', 'It uses less suture', 'Pulling up can tear the tissue or pull the tie off', 'It keeps your gloves clean'],
    answer: 3,
    why: 'Pulling up lifts and tears tissue, and can drag a tie off a vessel.',
  },
  {
    q: 'What should your hands do across the first two throws?',
    options: ['Stay still', 'Swap ends', 'Both pull towards you', 'Lift up high', 'Cross for one throw, then come back for the next'],
    answer: 4,
    why: 'Crossing and then coming back lays each throw flat and squares the knot.',
  },
  {
    q: 'When is a hand tie usually preferred to an instrument tie?',
    options: [
      'Tying off a vessel, or tying deep in a wound',
      'Closing skin with the needle still on the suture',
      'When the suture is very short',
      'Fine facial sutures',
      'When you want to save suture',
    ],
    answer: 0,
    why: 'By hand you can feel the tension and push the knot down with a finger.',
  },
  {
    q: 'How many throws should a secure hand-tied knot have?',
    options: ['One', 'At least three', 'Two', 'Seven, always', 'It depends only on the surgeon'],
    answer: 1,
    why: 'Two throws make the reef knot and a third makes it secure. Slippery monofilaments need more.',
  },
  {
    q: 'Why keep gentle tension on both ends between throws?',
    options: ['To stretch the suture', 'To make the knot bigger', 'So the first throw does not loosen', 'To speed up absorption', 'To keep the ends tidy'],
    answer: 2,
    why: 'If the tension drops, the first throw slackens and the tissue springs apart.',
  },
  {
    q: 'What is the main advantage of tying by hand?',
    options: [
      'It always uses less suture',
      'It is always quicker',
      'It needs no practice',
      'You can feel the tension and place the knot exactly',
      'It works best for skin sutures',
    ],
    answer: 3,
    why: 'Your fingers sense the tension and guide the knot down to exactly where it should sit.',
  },
  {
    q: 'What is the main drawback of a hand tie for skin sutures?',
    options: [
      'It cannot make a reef knot',
      'It is not secure',
      'It needs special suture',
      'It must be done one-handed',
      'It uses more suture and is slower than an instrument tie',
    ],
    answer: 4,
    why: 'With the needle still on the suture, an instrument tie is quicker and needs less length.',
  },
];

/* ---------- ζ Subcuticular suture ---------- */

export const SUBCUTICULAR_ABOUT: Section[] = [
  {
    heading: 'What it is',
    blocks: [
      {
        type: 'p',
        text: 'A subcuticular (intradermal) suture is one continuous stitch that runs in the dermis, just under the skin surface, taking small horizontal bites from alternate edges. Nothing crosses the surface except at the two ends, so it leaves no stitch marks.',
      },
      {
        type: 'p',
        text: 'It is usually done with an absorbable monofilament such as 3/0 or 4/0 Monocryl, buried and left to dissolve. A non-absorbable monofilament such as Prolene can be used instead, and pulled out once the wound has healed.',
      },
    ],
  },
  {
    heading: 'When to use it',
    blocks: [
      { type: 'p', text: 'It suits:' },
      {
        type: 'bullets',
        items: [
          'Clean, straight wounds under little tension, where the look of the scar matters – most planned surgical incisions.',
          'Patients for whom having stitches out is a burden, such as children, using an absorbable suture.',
        ],
      },
      { type: 'p', text: 'Avoid it when:' },
      {
        type: 'bullets',
        items: [
          'The wound is irregular – one continuous strand cannot be adjusted stitch by stitch.',
          'The wound is contaminated or may need draining – you cannot take out a single stitch to let pus out.',
          'The wound is under tension. Close the deeper layers first, so the subcuticular stitch only lines up the skin.',
        ],
      },
    ],
  },
];

export const SUBCUTICULAR_STEPS: Section[] = [
  {
    heading: 'Step by step',
    blocks: [
      {
        type: 'steps',
        lead: true,
        items: [
          'Anchor beyond the end. Go in about 1 cm beyond the end of the wound and come out at the apex, in the dermis. Leave a tail to secure later.',
          'First bite. Take a small horizontal bite in the dermis of one edge, parallel to the skin surface.',
          'Cross straight over. Go into the opposite edge level with, or just behind, where you came out, and take the next bite.',
          'Keep alternating. Work along the wound with even bites at the same depth, alternating sides.',
          'Finish and close. Come out about 1 cm beyond the far end. Pull gently on both ends to close the wound, then secure them.',
        ],
      },
    ],
  },
  {
    heading: 'Getting it right',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Stay in the dermis at the same depth all the way. Too shallow and the skin puckers or the suture shows; too deep and the edges will not meet.',
          'Keep the bites small, even and parallel to the surface.',
          'Don’t move forwards as you cross: start each bite level with, or just behind, where the last one came out, so the edges don’t slide along each other.',
          'Take up the slack gently every few bites, without bunching the wound.',
          'Secure the ends with a buried knot for an absorbable suture, or with tape for a pull-out suture.',
        ],
      },
    ],
  },
];

export const SUBCUTICULAR_SUMMARY = [
  'One continuous stitch in the dermis – nothing crosses the surface between the ends',
  'Start about 1 cm beyond one end of the wound and finish 1 cm beyond the other',
  'Small horizontal bites, alternating sides, all at the same depth',
  'Start each bite level with, or just behind, where the last one came out',
  'Best for clean, straight wounds under little tension, where the scar matters',
  'Absorbable sutures stay in; non-absorbable ones are pulled out',
];

export const SUBCUTICULAR_QUIZ: Question[] = [
  {
    q: 'In which layer does a subcuticular suture run?',
    options: ['The dermis', 'The epidermis', 'Subcutaneous fat', 'Deep fascia', 'Muscle'],
    answer: 0,
    why: 'It runs in the dermis, just under the surface, which holds sutures well.',
  },
  {
    q: 'What is the main advantage of a subcuticular suture?',
    options: ['It is the strongest closure', 'It leaves no stitch marks across the scar', 'It suits contaminated wounds', 'It can be adjusted stitch by stitch', 'It is the quickest to learn'],
    answer: 1,
    why: 'Nothing crosses the surface except at the ends, so there are no cross-hatch marks.',
  },
  {
    q: 'Which wound suits a subcuticular suture best?',
    options: [
      'A jagged, contaminated laceration',
      'A gaping wound under high tension',
      'A clean, straight surgical incision under little tension',
      'A bite wound',
      'A wound that may need draining',
    ],
    answer: 2,
    why: 'It is a cosmetic closure for clean, straight wounds. The deeper layers should take any tension.',
  },
  {
    q: 'Which way should the bites run?',
    options: [
      'At right angles to the skin surface',
      'Diagonally across the wound',
      'Through the full thickness of the skin',
      'Horizontally, parallel to the skin surface',
      'Along the surface of the wound edge',
    ],
    answer: 3,
    why: 'Each bite runs horizontally in the dermis, parallel to the skin surface.',
  },
  {
    q: 'Where should each new bite start?',
    options: [
      'Well ahead of the last bite',
      'On the same side as the last bite',
      'In the middle of the wound',
      'Wherever is easiest',
      'Level with, or just behind, where the last bite came out',
    ],
    answer: 4,
    why: 'Starting level or just behind stops the edges sliding along each other when the suture is pulled tight.',
  },
  {
    q: 'Where does the suture start and finish?',
    options: ['About 1 cm beyond each end of the wound', 'In the middle of the wound', 'Right at each end, on the wound line', 'At the wound edges', '5 cm beyond each end'],
    answer: 0,
    why: 'Starting and finishing about 1 cm beyond each end closes the apices and keeps the ends clear of the wound.',
  },
  {
    q: 'Which suture is commonly used for an absorbable subcuticular closure?',
    options: ['Silk', 'Monocryl (poliglecaprone)', 'Nylon (Ethilon)', 'Prolene', 'Looped 1 PDS'],
    answer: 1,
    why: 'Monocryl is an absorbable monofilament that glides through the dermis and dissolves.',
  },
  {
    q: 'What happens if the bites are too shallow?',
    options: ['The edges evert too much', 'The wound gapes deep down', 'The skin puckers and the suture may show through', 'The suture dissolves faster', 'Nothing'],
    answer: 2,
    why: 'Bites in the top of the dermis pucker the skin, and the suture can show through or poke out.',
  },
  {
    q: 'Why is a subcuticular suture a poor choice for a wound at risk of infection?',
    options: [
      'It needs more local anaesthetic',
      'It is always absorbable',
      'It can only be used on the face',
      'You cannot take out one stitch to let pus drain',
      'It leaves large marks',
    ],
    answer: 3,
    why: 'It is one continuous strand, so you cannot remove a single stitch to drain an infection.',
  },
  {
    q: 'How is a non-absorbable (pull-out) subcuticular suture removed?',
    options: ['It dissolves', 'Each bite is cut separately', 'It stays in for good', 'Under general anaesthetic', 'Free one end, then pull it out steadily from the other'],
    answer: 4,
    why: 'Cut or release one end at the skin, then draw the suture out from the other end in one steady pull.',
  },
];

/* ---------- η Tying a vessel ---------- */

export const VESSEL_ABOUT: Section[] = [
  {
    heading: 'What it is',
    blocks: [
      {
        type: 'p',
        text: 'When a vessel is divided, each cut end is held in artery forceps (a clip) and then tied off with a ligature before the clip comes off. The tie is passed under the clip, laid on the vessel just below the jaws, and tightened as the clip is slowly released.',
      },
      {
        type: 'p',
        text: 'It is a team job: your assistant holds and releases the clip while you tie. You will use the hand tie from skill β.',
      },
    ],
  },
  {
    heading: 'When to use it',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Small and medium vessels divided during dissection and held in artery forceps, such as mosquito or Crile forceps.',
          'Pedicles – bundles of tissue that carry vessels, such as the mesoappendix.',
        ],
      },
      {
        type: 'p',
        text: 'Very small vessels are often sealed with diathermy instead. Large or important vessels may need two ties, or a transfixion stitch that passes through the vessel so the tie cannot slip off.',
      },
      { type: 'p', text: 'Ties are usually an absorbable braided suture, such as 2/0 or 3/0 Vicryl: braided sutures hold a knot well.' },
    ],
  },
];

export const VESSEL_STEPS: Section[] = [
  {
    heading: 'Step by step',
    blocks: [
      {
        type: 'steps',
        lead: true,
        items: [
          'Tip up. Your assistant lifts the clip and points its tip up, so you can see the vessel beneath the jaws.',
          'Pass the tie. Pass the tie behind the vessel, below the jaws, and bring both ends up in front. Check it sits beneath the tip, so all the tissue in the jaws is inside the loop.',
          'First throw down. Lay the first throw on the vessel just below the clip, pushing it down with your index finger rather than pulling up.',
          'Release slowly. Tighten the throw as your assistant slowly opens and removes the clip.',
          'Square and cut. Add a second throw the opposite way, then a third. Cut the ends short, about 3 mm.',
        ],
      },
    ],
  },
  {
    heading: 'Getting it right',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Talk to your assistant: say when you are ready for the clip to come off, and ask for it slowly.',
          'Keep the tie on the vessel below the jaws, so it cannot slip off the end.',
          'Push down with a fingertip close to the vessel. Pulling up can tear the vessel or pull the tie off.',
          'Hold the tension on the first throw until the clip is off and the second throw is down.',
          'Leave the ends about 3 mm long – long enough not to slip, short enough to leave little behind.',
          'Once the clip is off, check for bleeding.',
        ],
      },
    ],
  },
];

export const VESSEL_SUMMARY = [
  'Clip tip up, so you can see beneath the jaws',
  'Tie behind the vessel, below the jaws, with all the tissue inside the loop',
  'First throw on the vessel just below the clip, pushed down with a fingertip – never pull up',
  'Tighten as your assistant slowly releases the clip',
  'Second throw the opposite way, then a third; cut about 3 mm long',
  'Usually an absorbable braided tie, such as 2/0 or 3/0 Vicryl',
];

export const VESSEL_QUIZ: Question[] = [
  {
    q: 'Why does your assistant point the clip’s tip up?',
    options: [
      'So you can see the vessel beneath the jaws and pass the tie under them',
      'To stop the bleeding',
      'To make the clip easier to remove',
      'So the knot sits on the clip',
      'To keep the clip out of the way',
    ],
    answer: 0,
    why: 'With the tip up you can see exactly where the tie must go: on the vessel, beneath the jaws.',
  },
  {
    q: 'Where should the first throw sit?',
    options: ['On the tip of the clip', 'On the vessel, just below the jaws', 'On the handles of the clip', 'A centimetre away from the clip', 'Over the jaws'],
    answer: 1,
    why: 'Just below the jaws, on the vessel itself, so it holds when the clip comes off.',
  },
  {
    q: 'How should you tighten the first throw?',
    options: ['Pull both ends upwards', 'Pull towards yourself', 'Push it down with your index finger', 'Twist the ends together', 'Clamp the ends with forceps'],
    answer: 2,
    why: 'Push down with a fingertip. Pulling up can tear the vessel or pull the tie off.',
  },
  {
    q: 'When should the clip come off?',
    options: ['Before you pass the tie', 'After all three throws', 'Quickly, all at once', 'Slowly, as you tighten the first throw', 'Not until the end of the operation'],
    answer: 3,
    why: 'Your assistant opens it slowly while you tighten, so the tie takes over from the clip.',
  },
  {
    q: 'How long should you leave the ends of a vessel tie?',
    options: ['Flush with the knot', 'About 1 cm', 'About 3 cm', 'As long as possible', 'About 3 mm'],
    answer: 4,
    why: 'About 3 mm: long enough not to slip, short enough to leave little foreign material behind.',
  },
  {
    q: 'Which tie is commonly used for vessels?',
    options: ['An absorbable braided tie, such as 2/0 or 3/0 Vicryl', '6/0 Prolene', 'Looped 1 PDS', '4/0 nylon', '5/0 Vicryl Rapide'],
    answer: 0,
    why: 'Braided sutures hold knots well, and an absorbable tie leaves nothing permanent behind.',
  },
  {
    q: 'How many throws should a vessel tie have?',
    options: ['One', 'At least three', 'Two', 'Ten', "It doesn't matter"],
    answer: 1,
    why: 'Two throws in opposite directions make a square knot, and the third makes it secure.',
  },
  {
    q: 'Why must the tie sit beneath the tip of the clip?',
    options: [
      'So it is easier to cut',
      'So the clip comes off faster',
      'So all the tissue held in the jaws is inside the loop',
      'So it absorbs evenly',
      'So your assistant can see it',
    ],
    answer: 2,
    why: 'Any tissue left outside the loop – including part of the vessel – can bleed when the clip comes off.',
  },
  {
    q: 'A tiny vessel is oozing. What is often used instead of a tie?',
    options: ['A subcuticular suture', 'A drain', 'A skin staple', 'Diathermy', 'A horizontal mattress suture'],
    answer: 3,
    why: 'Very small vessels are usually sealed with diathermy.',
  },
  {
    q: 'A large or important vessel is divided. What might it need instead of a single tie?',
    options: ['Just pressure', 'A subcuticular suture', 'Skin glue', 'Nothing', 'Two ties, or a transfixion stitch'],
    answer: 4,
    why: 'A transfixion stitch passes through the vessel so the tie cannot slip off, and a second tie adds security.',
  },
];

/* ---------- θ Securing a drain ---------- */

export const DRAIN_ABOUT: Section[] = [
  {
    heading: 'What it is',
    blocks: [
      {
        type: 'p',
        text: 'A drain must be fixed to the skin so it cannot fall out or slip further in. The Roman sandal stitch anchors to the skin beside the drain, then laces the two ends criss-cross along the tube with a throw at each crossing, like the straps of a sandal.',
      },
      { type: 'p', text: 'Pulling on the drain tightens the lacing, so it grips harder – the same idea as a finger-trap toy.' },
    ],
  },
  {
    heading: 'When to use it',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Surgical drains that must stay in place for days.',
          'Other tubes that come out through the skin and must not slip.',
          'Anywhere a tube is likely to be pulled – as the patient moves, dressings are changed or tubing catches.',
        ],
      },
      {
        type: 'p',
        text: 'Bring the drain out through its own small stab incision, not through the main wound, and use a strong non-absorbable suture such as 0 or 2/0 silk, or nylon.',
      },
      {
        type: 'p',
        text: 'A dressing over the top adds support but does not replace the stitch. To take the drain out, cut the anchoring stitch at the skin, and the lacing comes away with the tube.',
      },
    ],
  },
];

export const DRAIN_STEPS: Section[] = [
  {
    heading: 'Step by step',
    blocks: [
      {
        type: 'steps',
        lead: true,
        items: [
          'Bite beside the drain. Take a bite of skin next to where the drain comes out, about 5 mm from it. Don’t catch the drain.',
          'Tie to the skin. Tie it with a square knot and leave both ends long and equal.',
          'First crossing. Cross the ends over the drain and tie a single throw, snug enough to dent the tube but not block it.',
          'Lace along the drain. Cross underneath, then on top again, with a single throw at every crossing, about 5 mm apart.',
          'Finish. After three or four crossings, finish with a square knot and cut the ends.',
        ],
      },
    ],
  },
  {
    heading: 'Getting it right',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Anchor to the skin, never through the drain.',
          'Tie the anchoring stitch firmly, but not so tight that it strangles the skin – it will be in for days.',
          'Each throw should dent the tube without kinking or blocking it. Check it still drains when you have finished.',
          'Keep the crossings even and close together, so the lacing grips along its length.',
          'Leave the ends of the anchoring knot long enough for three or four crossings.',
        ],
      },
    ],
  },
];

export const DRAIN_SUMMARY = [
  'Anchor to the skin beside the drain, about 5 mm away – never through the drain',
  'Square knot, with both ends left long and equal',
  'Criss-cross along the drain, over and under, with a single throw at every crossing',
  'Snug enough to dent the tube, never to block it',
  'Three or four crossings, then a square knot',
  'Pulling on the drain tightens the lacing',
  'Use a strong non-absorbable suture, such as silk',
];

export const DRAIN_QUIZ: Question[] = [
  {
    q: 'What is the stitch that laces criss-cross along a drain called?',
    options: ['A Roman sandal', 'A purse string', 'A horizontal mattress', 'A subcuticular stitch', 'A figure of eight'],
    answer: 0,
    why: 'The lacing looks like the straps of a Roman sandal.',
  },
  {
    q: 'Where does the anchoring bite go?',
    options: [
      'Through the wall of the drain',
      'Through the skin beside the drain, about 5 mm away',
      'Through the edge of the main wound',
      'Into the deep fascia',
      'Around the drain only',
    ],
    answer: 1,
    why: 'Anchor to the skin next to the drain. Never pass the needle through the drain.',
  },
  {
    q: 'How tight should each throw on the drain be?',
    options: ['Tight enough to close the tube', 'Loose enough to slide', 'Snug enough to dent the tube, but not block it', 'As tight as possible', 'Just touching it'],
    answer: 2,
    why: 'A dent means it grips. Too tight and the drain blocks; too loose and it slides.',
  },
  {
    q: 'Why does the Roman sandal hold so well?',
    options: ['The suture sticks to the tube', 'It is tied through the drain', 'It uses absorbable suture', 'Pulling on the drain tightens the lacing', 'The knot sits inside the wound'],
    answer: 3,
    why: 'Like a finger trap, any pull on the drain tightens the criss-cross lacing.',
  },
  {
    q: 'How many crossings are usually enough?',
    options: ['One', 'Two', 'Ten or more', "It doesn't matter", 'Three or four'],
    answer: 4,
    why: 'Three or four crossings, each with a throw, then finish with a square knot.',
  },
  {
    q: 'Which suture is commonly used to secure a drain?',
    options: ['Silk, a strong non-absorbable suture', 'Monocryl', 'Vicryl Rapide', '6/0 Prolene', 'Absorbable Vicryl'],
    answer: 0,
    why: 'A drain may stay in for days, so it needs a strong suture that will not dissolve.',
  },
  {
    q: 'How should you leave the ends after tying the anchoring stitch?',
    options: ['Cut short', 'Long and equal', 'One long, one short', 'Tied to the main wound', 'Buried under the skin'],
    answer: 1,
    why: 'Both ends are needed for the lacing, so leave them long and equal.',
  },
  {
    q: 'What must you check once the drain is secured?',
    options: ['That the knot sits on the main wound', 'That the tube is tied shut', 'That it still drains – not kinked or blocked', 'That the suture is absorbable', 'Nothing'],
    answer: 2,
    why: 'A stitch that blocks the drain defeats its purpose.',
  },
  {
    q: 'Where should a surgical drain usually come out?',
    options: ['Through the middle of the main wound', 'At one end of the main wound', 'Anywhere convenient', 'Through its own small stab incision', 'Through a mattress suture'],
    answer: 3,
    why: 'A separate stab incision keeps the drain away from the main wound, which can then heal undisturbed.',
  },
  {
    q: 'How do you take out a drain secured with a Roman sandal?',
    options: [
      'Cut each crossing in turn',
      'Pull hard until it comes out',
      'Leave the stitch to dissolve',
      'Cut the drain flush with the skin',
      'Cut the anchoring stitch at the skin, and the lacing comes away with the tube',
    ],
    answer: 4,
    why: 'Once the anchoring stitch is cut, the lacing slides off with the drain.',
  },
];

/* ---------- The branch, in order ---------- */

export const RED_SKILLS: Skill[] = [
  redSkill(6, 'Instrument tie', null, null /* basic-skills video, not used in this app */, INSTRUMENT_TIE_ABOUT, INSTRUMENT_TIE_STEPS, INSTRUMENT_TIE_SUMMARY, INSTRUMENT_TIE_QUIZ),
  redSkill(7, 'Hand tie', null, null /* basic-skills video, not used in this app */, HAND_TIE_ABOUT, HAND_TIE_STEPS, HAND_TIE_SUMMARY, HAND_TIE_QUIZ),
  redSkill(8, 'Simple suture', 'simple', null /* basic-skills video, not used in this app */, SIMPLE_ABOUT, SIMPLE_STEPS, SIMPLE_SUMMARY, SIMPLE_QUIZ),
  redSkill(9, 'Horizontal mattress suture', 'horizontal-mattress', null /* basic-skills video, not used in this app */, HMATTRESS_ABOUT, HMATTRESS_STEPS, HMATTRESS_SUMMARY, HMATTRESS_QUIZ),
  redSkill(10, 'Vertical mattress suture', 'vertical-mattress', null /* basic-skills video, not used in this app */, VMATTRESS_ABOUT, VMATTRESS_STEPS, VMATTRESS_SUMMARY, VMATTRESS_QUIZ),
  redSkill(11, 'Subcuticular suture', 'subcuticular', null /* basic-skills video, not used in this app */, SUBCUTICULAR_ABOUT, SUBCUTICULAR_STEPS, SUBCUTICULAR_SUMMARY, SUBCUTICULAR_QUIZ),
  redSkill(12, 'Tying a vessel', null, null /* basic-skills video, not used in this app */, VESSEL_ABOUT, VESSEL_STEPS, VESSEL_SUMMARY, VESSEL_QUIZ),
  redSkill(13, 'Securing a drain', 'drain', null /* basic-skills video, not used in this app */, DRAIN_ABOUT, DRAIN_STEPS, DRAIN_SUMMARY, DRAIN_QUIZ),
];
