// Chase Surgical – programme content.
// Edit the text and questions here; the screens read from this file.
// The suturing and tying skills (the red branch) are in suturing.ts.
import { RED_SKILLS } from './suturing';
import { INSTRUMENT_SET_SKILL } from './instrumentSet';
import { DIATHERMY_SKILL } from './diathermy';
import { HAEMOSTASIS_SKILL } from './haemostasis';
import { STAPLERS_SKILL } from './staplers';
import { RADIOLOGY_SKILLS } from './radiology';
import { GI_SKILLS } from './gi';
import { DCS_SKILLS } from './dcs';
import { TRAUMA_SPOKE_SKILLS } from './traumaSpokes';
import { EC_SKILLS, EC_SPOKES, ecSpokeOf, ecFirst } from './enhancedCare';

/* ---------- Skill 1: Introduction ---------- */

// The video file in the assets folder.
export const INTRO_VIDEO = null /* basic-skills video, not used in this app */;

export type Block =
  | { type: 'p'; text: string }
  | { type: 'note'; text: string } // small italic footnote
  | { type: 'bullets'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][]; firstWidth?: number }
  | { type: 'image'; source: any; aspect: number; label: string } // aspect = width / height
  | { type: 'steps'; items: string[]; lead?: boolean } // numbered list; lead: each item's first sentence is shown in bold
  | { type: 'instrument'; name: string; photo: any; use: string; history?: string } // photo null: "photo to come"
  | { type: 'slot'; label: string }; // a picture still to come: a dashed box saying what will go there

export type Section = { heading: string; blocks: Block[] };

export const INTRO_CONTENT: Section[] = [
  {
    heading: 'Welcome',
    blocks: [
      {
        type: 'p',
        text: 'Good surgery is built on foundations: an understanding of where modern surgery came from, the principles that guide every operation, and a working knowledge of the tools you use. This introduction sets out why each of these matters. The skills that follow then teach each one in detail.',
      },
    ],
  },
  {
    heading: 'A brief history of modern surgery',
    blocks: [
      {
        type: 'p',
        text: 'Until the mid-1800s, surgery was fast, brutal and often fatal. Two breakthroughs changed that. General anaesthesia with ether was first demonstrated publicly in 1846, giving surgeons time to operate carefully. Then, in 1867, Joseph Lister introduced antiseptic technique using carbolic acid, and post-operative infection fell dramatically.',
      },
      {
        type: 'p',
        text: 'At the end of the 19th century, William Halsted at Johns Hopkins created the structured surgical residency, in which trainees learn step by step under supervision. He is widely regarded as the father of modern surgical training. Halsted also championed careful, unhurried operating, and the principles he set out are still taught today.',
      },
    ],
  },
  {
    heading: "Halsted's principles",
    blocks: [
      { type: 'p', text: "Halsted's principles describe how to treat tissue so that it heals well. They include:" },
      {
        type: 'bullets',
        items: [
          'Gentle handling of tissue',
          'Meticulous haemostasis (control of bleeding)',
          'Preserving the blood supply',
          'Strict aseptic technique',
          'Minimal tension on tissues',
          'Accurate approximation of tissue edges',
          'Obliterating dead space',
        ],
      },
      {
        type: 'p',
        text: 'Every technique in this programme comes back to these ideas. For example, a wound closed under tension, or with crushed edges, is more likely to break down, become infected or scar badly. If you understand why a principle matters, you will make better choices in situations no textbook covers.',
      },
    ],
  },
  {
    heading: 'Knowing your instruments',
    blocks: [
      {
        type: 'p',
        text: "Each instrument is designed for a particular job, and using the right one, held the right way, is how you put Halsted's principles into practice.",
      },
      {
        type: 'p',
        text: 'How you hold an instrument matters as much as which one you pick. Ring-handled instruments such as scissors and needle holders are held with the thumb and ring finger in the rings and the index finger along the shaft, which gives you stability and control.',
      },
      {
        type: 'p',
        text: 'Choosing the right tool protects tissue. For example, toothed forceps such as Gillies forceps grip skin edges securely with less crushing, while fine McIndoe scissors are used for delicate dissection and heavier Mayo scissors for tougher tissue.',
      },
    ],
  },
  {
    heading: 'Sutures and suture materials',
    blocks: [
      {
        type: 'p',
        text: 'Choosing the right suture affects how well a wound heals, how strong it stays, and how it looks afterwards. Sutures differ in a few key ways:',
      },
      {
        type: 'bullets',
        items: [
          'Absorbable or non-absorbable. Absorbable sutures break down in the body and suit deeper layers. Non-absorbable sutures stay until removed, or permanently.',
          'Monofilament or braided. Monofilaments pass smoothly through tissue and carry less risk of infection. Braided sutures handle and knot more easily.',
          'Size. The more zeros, the finer the thread: 3/0 is thicker than 6/0.',
        ],
      },
      {
        type: 'p',
        text: 'For example, a braided absorbable suture such as Vicryl is often used for deeper layers. A fine non-absorbable monofilament such as Prolene suits skin, and a fine absorbable monofilament such as Monocryl is popular for subcuticular closure. On the face, finer sizes such as 5/0 or 6/0 help leave a neater scar.',
      },
    ],
  },
  {
    heading: 'Scalpel blades',
    blocks: [
      {
        type: 'p',
        text: 'Different blades are shaped for different cuts, and picking the right one gives a cleaner incision with less damage to surrounding tissue. A few common examples:',
      },
      {
        type: 'table',
        head: ['Blade', 'Typical use'],
        rows: [
          ['No. 10', 'Large, curved edge – longer skin incisions'],
          ['No. 15', 'Small, curved edge – short, precise incisions, such as excising skin lesions'],
          ['No. 11', 'Pointed, straight edge – stab incisions, such as for a drain'],
          ['No. 22', 'Larger, curved edge – larger incisions through thick skin'],
        ],
      },
      {
        type: 'p',
        text: 'Mounting and removing a blade safely matters just as much as choosing it, and you will practise both later in the programme.',
      },
    ],
  },
  {
    heading: 'What comes next',
    blocks: [
      {
        type: 'p',
        text: 'The next four skills build these foundations: scrubbing and gowning, basic instruments and handling, sutures and needles, and scalpel blades. Once you have completed them, the programme opens into two branches: suturing and tying skills, and additional equipment and procedures. Watch the video, then answer the five questions to unlock the next skill.',
      },
    ],
  },
];

export type Question = {
  q: string;
  image?: any; // optional picture shown above the question
  options: string[];
  answer: number; // index of the correct option in `options`
  why: string; // shown after the user answers
};

export const INTRO_QUIZ: Question[] = [
  {
    q: 'Who is widely regarded as the father of modern surgical training and the residency system?',
    options: ['William Halsted', 'Joseph Lister', 'John Hunter', 'Harold Gillies', 'Theodor Kocher'],
    answer: 0,
    why: 'William Halsted created the structured surgical residency at Johns Hopkins at the end of the 19th century.',
  },
  {
    q: "Which of these is not one of Halsted's principles?",
    options: [
      'Gentle tissue handling',
      'Meticulous haemostasis',
      'Preserving blood supply',
      'Aseptic technique',
      'Keep tissues under tension',
    ],
    answer: 4,
    why: 'Halsted taught minimal tension on tissues. Tension reduces blood supply and makes wounds more likely to break down.',
  },
  {
    q: 'How should ring-handled instruments such as scissors be held?',
    options: [
      'Thumb and ring finger in the rings, index finger along the shaft',
      'Thumb and index finger in the rings',
      'Palm grip',
      'Thumb and middle finger, index finger off the instrument',
      'Index and middle finger in the rings, thumb along the shaft',
    ],
    answer: 0,
    why: 'Thumb and ring finger in the rings, with the index finger along the shaft, gives the most stability and control.',
  },
  {
    q: 'Which scissors are the standard fine dissecting scissors used in plastic and general surgery?',
    options: ['Curved Mayo', 'McIndoe', 'Straight Mayo', 'Iris scissors', 'Potts scissors'],
    answer: 1,
    why: 'McIndoe scissors are fine dissecting scissors. Mayo scissors are heavier, iris scissors very small, and Potts scissors are angled for vessels.',
  },
  {
    q: 'Which forceps are usually preferred for handling skin edges?',
    options: ['Mosquito', 'Crile', 'DeBakey', 'Gillies', 'Babcock'],
    answer: 3,
    why: 'Gillies toothed forceps grip skin securely with less crushing. Mosquito and Crile are artery forceps, DeBakey are for delicate tissue and Babcock for bowel.',
  },
];

export const PASS_MARK = 0.8; // 80% – 4 out of 5, or 8 out of 10

/* ---------- Blades and ranks ---------- */
// Every skill is worth up to 25 blades: 20 shared across its questions (4 each on a 5-question quiz,
// 2 each on a 10-question quiz), plus a 5-blade bonus for a perfect score. This keeps the rank ladder evenly paced.
export const SKILL_BLADES = 20;
export const PERFECT_BONUS = 5;

export const LADDER = [
  { name: 'Medical Student', short: 'Student', at: 0 },
  { name: 'FY1', short: 'FY1', at: 15 },
  { name: 'FY2', short: 'FY2', at: 35 },
  { name: 'CT1', short: 'CT1', at: 55 },
  { name: 'CT2', short: 'CT2', at: 75 },
  { name: 'CT3', short: 'CT3', at: 95 },
  { name: 'Fellow', short: 'Fellow', at: 115 },
  { name: 'ST3', short: 'ST3', at: 135 },
  { name: 'ST4', short: 'ST4', at: 155 },
  { name: 'ST5', short: 'ST5', at: 175 },
  { name: 'ST6', short: 'ST6', at: 195 },
  { name: 'ST7', short: 'ST7', at: 215 },
  { name: 'ST8', short: 'ST8', at: 235 },
  { name: 'Post-CCT Fellow', short: 'Post-CCT', at: 255 },
  { name: 'Junior Consultant', short: 'Jr Cons', at: 270 },
  { name: 'Senior Consultant', short: 'Sr Cons', at: 360 },
  { name: 'Professor', short: 'Prof', at: 410 },
];

/* ---------- Skill path ---------- */
export const TRUNK = [
  { title: 'Introduction', sub: 'Programme overview and aims' },
  { title: 'Scrubbing and gowning', sub: 'Aseptic technique and theatre etiquette' },
  { title: 'Basic instruments and handling', sub: 'Needle holder, forceps and scissors' },
  { title: 'Sutures and needles', sub: 'Inc. mounting a needle' },
  { title: 'Scalpel blades and use', sub: 'Inc. mounting a scalpel blade' },
];

export const GREEK = ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ'];
export const RED_BRANCH = [ // order changed by David, 28 Nov: knots first
  'Instrument tie',
  'Hand tie',
  'Simple suture',
  'Horizontal mattress suture',
  'Vertical mattress suture',
  'Subcuticular suture',
  'Tying a vessel',
  'Securing a drain',
];

export const ROMAN = ['I', 'II', 'III', 'IV'];
export const BLUE_BRANCH: { title: string; sub?: string }[] = [
  { title: 'Full instrument set', sub: 'Laparotomy tray' },
  { title: 'Diathermy' },
  { title: 'Advanced haemostasis' },
  { title: 'Stapling devices' },
];

export const TOTAL_SKILLS = TRUNK.length + RED_BRANCH.length + BLUE_BRANCH.length; // 17
export const BLUE_FIRST = TRUNK.length + RED_BRANCH.length + 1; // blue skills are numbered from 14 (I = 14, II = 15 …)

// The skills in the order they open: the five foundation skills, then the suturing and tying skills (α–θ).
// A skill's number is its place here, so the suturing and tying skills are numbers 6–13.
// (When the blue branch is built, it will open alongside the red one, and progress will need tracking per branch.)
export const PATH: { mark: string; title: string; branch?: 'red' }[] = [
  ...TRUNK.map((t, i) => ({ mark: String(i + 1), title: t.title })),
  ...RED_BRANCH.map((title, i) => ({ mark: GREEK[i], title, branch: 'red' as const })),
];

/* ---------- Skill 2: Scrubbing and gowning ---------- */

export const SCRUB_VIDEO = null /* basic-skills video, not used in this app */;

// Short warm-up shown before the video
export const SCRUB_QUICK = [
  'Jewellery off, nails short, no varnish',
  'Hat, mask and eye protection on before you start',
  'Hands above elbows, always',
  'Always work from fingertips to elbows, never back again',
  'First scrub about 5 minutes, later scrubs about 3',
  'Once gowned, hands in sight, between chest and waist',
  'Touched something? Say so and start again',
];

export type ChecklistSection = { title: string; intro?: string; steps: string[] };

// Full step-by-step checklist, unlocked after the video
export const SCRUB_CHECKLIST: ChecklistSection[] = [
  {
    title: 'Before you scrub',
    steps: [
      'Change into theatre scrubs and clogs, with forearms bare below the elbow.',
      'Remove rings, watches and bracelets.',
      'Check nails are short and clean, with no nail varnish or false nails.',
      'Check your hands and forearms for cuts or abrasions. If you have any, speak to the team before scrubbing.',
      'Put on a theatre hat that covers all your hair.',
      "Put on your mask and eye protection and adjust them now. You can't touch them once scrubbed.",
      'Ask the surgeon whether you may scrub in.',
      'Open your gown pack by its edges, and drop your gloves onto it without touching them (or ask the runner to).',
    ],
  },
  {
    title: 'Pre-scrub wash (first scrub of the day)',
    steps: [
      "Turn on the tap and set a warm temperature and a flow that doesn't splash.",
      'Wet your hands and forearms, keeping your hands above your elbows from now on.',
      'Apply antiseptic solution (chlorhexidine or povidone-iodine) and wash hands and forearms up to the elbows.',
      'Rinse from fingertips to elbows.',
      'Clean under each nail with a sterile nail pick, then discard it.',
      'If your unit uses a brush, use it on the nails only, never on the skin.',
    ],
  },
  {
    title: 'The surgical scrub',
    intro:
      'Scrub for about 5 minutes for the first scrub of the day and about 3 minutes for later scrubs, or as your local policy states. Use around five strokes for each step, and keep your hands above your elbows throughout.',
    steps: [
      'Apply antiseptic and rub palm to palm to make a lather.',
      'Rub each palm over the back of the other hand, fingers interlaced.',
      'Rub palm to palm with fingers interlaced.',
      'With fingers clasped, rub the backs of the fingers against the opposite palm.',
      'Rotate each thumb inside the opposite clasped hand.',
      'Rub the fingertips of each hand in circles on the opposite palm.',
      'Continue the rotating action down each forearm to just below the elbow. Never go back towards the hand.',
      'Rinse, then repeat steps 1–6 and wash only two-thirds of the way up the forearms.',
      "Rinse from fingertips to elbows, letting water drip off the elbows. Don't pass your hands back and forth through the water.",
      'Turn the tap off with your elbow if needed. If you touch the tap or sink, start again.',
    ],
  },
  {
    title: 'Drying',
    steps: [
      'Take one sterile towel from the top of the gown pack and step back from the table.',
      'Let the towel open fully without touching anything, hands still above elbows and away from your body.',
      'Holding one end, blot the fingers of the other hand, then dry down the forearm to the elbow with a rotating motion.',
      "Never go back towards the hand, and don't rub the skin.",
      'Discard the towel and use a fresh one for the other hand and arm.',
    ],
  },
  {
    title: 'Gowning',
    steps: [
      'Pick up the folded gown by the inside, touching only the exposed inside layer.',
      'Step back into open space and let the gown fall open, inside facing you, clear of anything unsterile.',
      'Hold the inside of the shoulder seams and slide both arms into the sleeves, keeping your hands at shoulder level.',
      'Push your hands down only as far as the cuffs. Keep your hands inside the sleeves, ready for closed gloving.',
      'The runner fastens the back of the gown, touching only the inside at the shoulders, neck and back.',
    ],
  },
  {
    title: 'Closed gloving and tying the gown',
    steps: [
      'With your hands still inside the sleeves, open the inner glove wrapper.',
      'Pick up one glove by its folded cuff through the sleeve.',
      'Lay it on the opposite sleeve, palm down, fingers pointing towards you, with its cuff lined up with the gown cuff.',
      'Hold the lower edge of the glove cuff through the sleeve, and with the other hand (still in its sleeve) stretch the top edge of the cuff over your hand.',
      'Pull the glove and sleeve on together so the glove cuff covers the gown cuff.',
      'Put on the second glove the same way, using your gloved hand.',
      'Adjust the fingers and check both gown cuffs are fully covered.',
      'Detach the card tag from the short tie and hand the card to the runner without touching their hand.',
      'Turn while the runner holds the card, take the tie back from it, and tie the gown at your waist.',
    ],
  },
  {
    title: 'Staying sterile',
    steps: [
      'Keep your hands in front of you, between chest and waist, and in sight at all times.',
      "Don't touch your face, mask, hat or anything unsterile.",
      'Treat your back, and anything below the waist or the table, as unsterile.',
      "If you think you've been contaminated, say so straight away and re-glove or re-gown as needed.",
    ],
  },
];

export type Mnemonic = { label: string; text: string };

export const SCRUB_MNEMONICS: Mnemonic[] = [
  { label: 'The whole routine', text: 'Please Pick Some Dry Green Grapes Tonight\nPrep · Pick nails · Scrub · Dry · Gown · Gloves · Tie' },
  { label: 'The six hand-rub steps', text: 'Posh Bunnies In Ballet Tights Flutter\nPalms · Backs · Interlaced · Backs of fingers · Thumbs · Fingertips' },
  { label: 'The golden rule', text: 'Scrub like a surrendering zombie: hands up, drips down.' },
];

export const SCRUB_QUIZ: Question[] = [
  {
    q: 'During the surgical scrub, why are the hands kept above the elbows?',
    options: [
      'To reduce splashing onto your scrubs',
      'To improve blood flow to the fingers',
      'So water drains away from the hands towards the elbows',
      'So the scrub team can see your hands at all times',
      'To stop the antiseptic drying too quickly',
    ],
    answer: 2,
    why: 'Water runs downhill. Keeping hands up means water drains off the elbows, away from the cleanest area: your hands.',
  },
  {
    q: 'If a nail brush is used during the scrub, where should it be used?',
    options: ['On the nails and fingertips', 'On the nails and the backs of the hands', 'On all surfaces of the hands', 'On the hands and forearms', 'On the nails only'],
    answer: 4,
    why: 'Brushes are for the nails only. Used on skin they cause tiny abrasions that can harbour bacteria.',
  },
  {
    q: 'Which is the correct way to dry after scrubbing?',
    options: [
      'Dry from the elbow up towards the fingertips',
      'Blot from the fingertips down to the elbow, then use a fresh towel for the other arm',
      'Use the same part of the towel for both arms',
      'Rub from wrist to elbow and back again until dry',
      'Dry the hands only and let the forearms air-dry',
    ],
    answer: 1,
    why: 'Always work from clean to less clean: fingertips to elbow, never back, with a fresh towel for the other arm.',
  },
  {
    q: 'In closed gloving, where are your hands when you pick up the first glove?',
    options: [
      'Through the cuffs with only the fingertips showing',
      'Fully through the sleeves',
      'Bare, touching only the inside of the glove',
      'Still inside the gown sleeves',
      'Already wearing an inner pair of gloves',
    ],
    answer: 3,
    why: 'In closed gloving your hands stay inside the sleeves, so bare skin never touches the outside of the gown or gloves.',
  },
  {
    q: 'Once you are gowned and gloved, which part of you is considered sterile?',
    options: [
      'The front of the gown from chest to waist, and the sleeves',
      'The whole gown, front and back',
      'The front of the gown from shoulders to knees',
      'Only your gloves',
      'The front of the gown above the shoulders, including the hat and mask',
    ],
    answer: 0,
    why: 'Only the front from chest to waist and the sleeves count as sterile. Your back, and anything below the waist, does not.',
  },
];


/* ---------- Skill 3: Basic instruments and handling ---------- */

export const INSTRUMENTS_VIDEO = null /* basic-skills video, not used in this app */;

export const INSTRUMENTS_QUICK = [
  'Know every instrument by name and job',
  'Ring-handled instruments: thumb and ring finger in the rings, index finger along the shaft',
  'Hold forceps like a pen, not a fist',
  'Toothed forceps for skin; gentler forceps for delicate tissue',
  'Cut sutures with suture scissors, never fine dissecting scissors',
  'Never mount or remove a blade with your fingers',
];

export const INSTRUMENTS_GALLERY: GalleryItem[] = [
  {
    image: require('./assets/photos/needle-holder.jpg'),
    photo: require('./assets/instrument-photos/needle-holder.jpg'),
    name: 'Needle holder (Mayo-Hegar)',
    use: 'Grips a curved needle firmly so you can drive it through tissue.',
    features: [
      'Short, broad jaws with a cross-hatched gripping surface',
      'Box joint for strength',
      'Ratchet near the rings locks the jaws closed',
    ],
    hold: 'Thumb and ring finger in the rings, index finger along the shaft.',
  },
  {
    image: require('./assets/photos/gillies-forceps.jpg'),
    photo: require('./assets/instrument-photos/gillies-forceps.jpg'),
    name: 'Gillies toothed forceps',
    use: 'Handles skin edges, and steadies the needle as you take it back.',
    features: [
      'Long and slender, about 15 cm',
      '1 × 2 teeth at the tip grip skin with less crushing',
      'Ribbed grips for control',
    ],
    hold: 'Like a pen, in your non-dominant hand – never in a fist.',
  },
  {
    image: require('./assets/photos/mayo-scissors.jpg'),
    photo: require('./assets/instrument-photos/mayo-scissors-straight.jpg'),
    name: 'Straight Mayo scissors',
    use: 'Cutting sutures and tougher tissue.',
    features: [
      'Robust, straight blades with blunt tips',
      'Screw joint',
      'Keep fine dissecting scissors (such as McIndoe) for tissue – sutures blunt them',
    ],
    hold: 'As for the needle holder: thumb and ring finger in the rings, index finger along the shaft.',
  },
  {
    image: require('./assets/photos/scalpel-handle-3.jpg'),
    photo: require('./assets/instrument-photos/scalpel-handles.jpg'),
    name: 'Scalpel handle No. 3',
    use: 'Holds the smaller blades, including No. 10, 11 and 15.',
    features: [
      'Flat handle with a blade fitting at one end',
      'Larger blades (No. 20–25) need a No. 4 handle',
      'Mount and remove blades with a needle holder or blade remover, never your fingers',
    ],
    hold: 'Like a table knife for longer incisions (No. 10), or like a pen for fine work (No. 15).',
  },
  {
    image: require('./assets/photos/blades.jpg'),
    name: 'Scalpel blades',
    use: 'Each shape suits a different cut.',
    features: [
      'No. 10 – curved belly for longer skin incisions',
      'No. 11 – pointed tip for stab incisions',
      'No. 15 – small curve for short, precise incisions',
    ],
  },
];

export const INSTRUMENTS_MNEMONICS: Mnemonic[] = [
  { label: 'The blades', text: '10 for long cuts, 11 for stabs, 15 for fine work.' },
  { label: 'Ring-handled grip', text: 'Thumb and ring go in the rings – the index finger steers.' },
];

export const INSTRUMENTS_QUIZ: Question[] = [
  {
    image: require('./assets/instrument-photos/needle-holder.jpg'),
    q: 'Name this instrument.',
    options: ['Mosquito artery forceps', 'Needle holder (Mayo-Hegar)', 'Straight Mayo scissors', "Kocher's forceps", 'Allis forceps'],
    answer: 1,
    why: 'Needle holders have short, broad, cross-hatched jaws and a ratchet. Artery forceps have longer, finer jaws.',
  },
  {
    image: require('./assets/instrument-photos/gillies-forceps.jpg'),
    q: 'Name this instrument.',
    options: ['Adson forceps', 'DeBakey forceps', 'Gillies toothed forceps', 'Babcock forceps', 'McIndoe forceps'],
    answer: 2,
    why: 'Gillies forceps are long, slender toothed forceps (1 × 2 teeth), used for handling skin edges.',
  },
  {
    image: require('./assets/photos/quiz-blade-11.jpg'),
    q: 'Which blade is this?',
    options: ['No. 10', 'No. 15', 'No. 22', 'No. 11', 'No. 12'],
    answer: 3,
    why: 'The No. 11 has a sharp point and a straight cutting edge, for stab incisions.',
  },
  {
    q: 'Which blades fit a No. 3 scalpel handle?',
    options: ['No. 10, 11 and 15', 'No. 20 to 25', 'No. 10 only', 'No. 22 and 23', 'Any scalpel blade'],
    answer: 0,
    why: 'A No. 3 handle takes the smaller blades, including 10, 11 and 15. Blades 20–25 need a No. 4 handle.',
  },
  {
    q: 'Which scissors should you use to cut sutures?',
    options: ['McIndoe scissors', 'Metzenbaum scissors', 'Tenotomy scissors', 'Potts scissors', 'Straight Mayo scissors'],
    answer: 4,
    why: 'Robust scissors such as straight Mayo are for sutures. Cutting sutures with fine dissecting scissors blunts them.',
  },
  // Questions 6–9: David's grip photos (26 Nov)
  {
    image: require('./assets/photos/grip-needle-holder.jpg'),
    q: 'Which describes the grip shown on this needle holder?',
    options: ['Thumb and index finger in the rings', 'Thumb and middle finger in the rings, index finger on the joint', 'Thumb and ring finger in the rings, index finger along the shaft', 'No fingers in the rings: held in the palm'],
    answer: 2,
    why: 'Thumb and ring finger go in the rings; the index finger along the shaft steadies and steers the tip.',
  },
  {
    image: require('./assets/photos/grip-forceps-pen.jpg'),
    q: 'What is this grip for toothed forceps called?',
    options: ['A fist grip', 'A pen grip: the right way, in your non-dominant hand', 'A ring grip', 'A table-knife grip'],
    answer: 1,
    why: 'Hold forceps like a pen, in your non-dominant hand, never in a fist: it gives fine control and a gentle grip.',
  },
  {
    image: require('./assets/photos/grip-scalpel-table-knife.jpg'),
    q: 'Which grip is this, and what is it best for?',
    options: ['Pen grip: short, precise cuts', 'Dart grip: stab incisions', 'Fist grip: tough tissue', 'Table-knife grip: long skin incisions with a No. 10 blade'],
    answer: 3,
    why: 'The table-knife grip lets the curved belly of the No. 10 blade cut smoothly along a long incision.',
  },
  {
    image: require('./assets/photos/grip-scalpel-violin-bow.jpg'),
    q: 'Which grip is this, and what is it best for?',
    options: ['Pen grip: short, precise cuts with a No. 15 blade', 'Table-knife grip: long incisions', 'Fist grip: tough tissue', 'Violin-bow grip: long, light strokes'],
    answer: 3,
    why: 'In the violin-bow grip the handle is held lightly between the thumb and fingertips, for long, light, sweeping strokes.',
  },
  {
    q: 'How should you put a blade on a scalpel handle?',
    options: ['With your fingers, carefully', 'With toothed forceps', 'With a needle holder or blade remover, never your fingers', 'Ask the scrub nurse to do it with gloved fingers'],
    answer: 2,
    why: 'Mount and remove blades with a needle holder or a blade remover. Fingers are how sharps injuries happen.',
  },
];


/* ---------- Skill 4: Sutures and needles ---------- */

export const SUTURES_VIDEO = null /* basic-skills video, not used in this app */; // video 1: the basics
export const MOUNTING_VIDEO = null /* basic-skills video, not used in this app */; // video 2: mounting a needle

export const SUTURES_QUICK = [
  'Every suture choice is three decisions: material, size and needle',
  "Absorbable for deeper layers; non-absorbable for skin sutures you'll remove",
  'The more zeros, the finer the suture: 6/0 is finer than 3/0',
  'Round-bodied needles for soft tissue; cutting needles for skin',
  'Mount the needle about two-thirds of the way back from the point',
  'Handle needles with instruments, never your fingers',
];

export const SUTURES_CONTENT: Section[] = [
  {
    heading: 'Suture materials',
    blocks: [
      { type: 'p', text: 'Sutures differ in two main ways, and both affect healing.' },
      {
        type: 'bullets',
        items: [
          'Absorbable or non-absorbable. Absorbable sutures lose strength and are broken down by the body, so they suit deeper layers and subcuticular closure. Non-absorbable sutures keep their strength until removed, so they suit skin sutures you\'ll take out, or tissue that needs lasting support.',
          'Monofilament or braided. A monofilament is a single smooth strand: it glides through tissue and harbours fewer bacteria, but it is springier and needs more throws to hold a knot. A braided suture handles and knots easily but drags more and can wick bacteria.',
        ],
      },
      {
        type: 'p',
        text: 'Absorbable sutures lose strength at very different rates. Two weeks after placement, Monocryl keeps about 30% of its strength, Vicryl about 50% and PDS about 75%.',
      },
      {
        type: 'table',
        head: ['Suture', 'Type and common uses'],
        firstWidth: 118,
        rows: [
          ['Vicryl (polyglactin 910)', 'Absorbable, braided – deeper layers, tying vessels'],
          ['Vicryl Rapide', 'Absorbable fast, braided – skin where removal is awkward; falls off in about 7–10 days'],
          ['Monocryl (poliglecaprone 25)', 'Absorbable, monofilament – subcuticular skin closure'],
          ['PDS (polydioxanone)', 'Absorbable long-lasting, monofilament – fascia and abdominal wall closure'],
          ['Prolene (polypropylene)', 'Non-absorbable, monofilament – skin sutures, vascular anastomoses'],
          ['Ethilon (nylon)', 'Non-absorbable, monofilament – skin sutures'],
          ['Silk', 'Non-absorbable, braided – securing drains'],
        ],
      },
      {
        type: 'note',
        text: "Brand names shown are Ethicon's. Other manufacturers make equivalent sutures under their own names, so it's the material in brackets that matters.",
      },
    ],
  },
  {
    heading: 'Suture sizes',
    blocks: [
      {
        type: 'p',
        text: 'Suture thickness uses a scale where more zeros means finer: 6/0 is finer than 4/0, which is finer than 2/0. Above 0, sizes count up again and get thicker: 0, 1, 2. Use the finest suture that will hold the tissue securely. A finer suture leaves less scarring, but too fine a suture can snap or cut through.',
      },
      { type: 'p', text: 'As a rough guide for skin:' },
      {
        type: 'table',
        head: ['Site', 'Typical size'],
        firstWidth: 150,
        rows: [
          ['Face', '5/0–6/0'],
          ['Hands', '4/0–5/0'],
          ['Limbs and trunk', '3/0–4/0'],
          ['Abdominal fascia (mass closure)', '1, often looped PDS'],
        ],
      },
      { type: 'note', text: "Local practice and the surgeon's preference vary, so treat these as a starting point." },
    ],
  },
  {
    heading: 'Needles',
    blocks: [
      {
        type: 'p',
        text: 'Every needle has three parts: the point, the body and the swage, where the suture is fixed into the needle. Almost all needles today are swaged, so needle and suture come as one.',
      },
      { type: 'image', source: require('./assets/photos/needle-diagram.jpg'), aspect: 1500 / 900, label: 'Diagram of a needle and the three point cross-sections' },
      {
        type: 'bullets',
        items: [
          'Round-bodied (taper point): round in cross-section; pierces and spreads tissue without cutting it. For soft tissue such as bowel, vessels and subcutaneous fat.',
          'Conventional cutting: triangular, with the third edge on the inner curve. For tough tissue such as skin, but the inner edge can tear through (cut-out).',
          'Reverse cutting: triangular, with the third edge on the outer curve. For skin and other tough tissue, with much less risk of cut-out.',
        ],
      },
      { type: 'p', text: 'The curve decides where the needle works best:' },
      {
        type: 'bullets',
        items: [
          '3/8 circle: the most common curve for skin, easy to use in a large, superficial wound',
          '1/2 circle: for confined or deeper spaces, but needs more wrist rotation',
          '5/8 circle: for very deep or awkward spaces',
          'Straight: occasionally used for skin, handled without a needle holder',
        ],
      },
    ],
  },
  {
    heading: 'Reading a suture packet',
    blocks: [
      { type: 'p', text: "Before you open a packet, check it's the right one. The packet shows:" },
      {
        type: 'bullets',
        items: [
          'Material (brand and generic name), with packets colour-coded by material; colours vary between manufacturers',
          'Size, such as 4/0, and its metric equivalent',
          'Suture length and colour',
          'The needle: a life-size silhouette showing its curve and length, plus a symbol for the point type',
          'Product code, lot number and expiry date',
        ],
      },
      {
        type: 'p',
        text: 'Check the expiry date and that the packaging is intact, and confirm the suture with the scrub practitioner before the runner opens it onto the sterile field.',
      },
      { type: 'p', text: 'Here is a real packet, with each piece of information numbered:' },
      { type: 'image', source: require('./assets/suture-packs/vicryl-3-0-annotated.jpg'), aspect: 1035 / 475, label: 'A 3-0 Vicryl Plus packet with its information numbered' },
      {
        type: 'steps',
        lead: true,
        items: [
          'Size: 3-0. The more zeros, the finer the thread.',
          'Metric size: 2. The diameter in tenths of a millimetre, so 2 is 0.2 mm.',
          'Material: Vicryl, a braided absorbable suture. "Plus" means it has an antibacterial coating.',
          'Needle code, length and curve: PC-5, 19 mm long, 3/8 of a circle.',
          'Needle picture and point: the needle drawn at actual size. The triangle means a cutting point; a circle means round-bodied.',
          'Length: the thread is 70 cm long.',
          'Colour band: each type of suture has its own colour (purple for Vicryl), though colours vary between manufacturers.',
          'Product code (REF): for ordering and for recording what was used.',
          'Lot number and use-by date: the hourglass symbol marks the use-by date.',
          'Sterile and single use: sterilised with ethylene oxide (EO); the crossed-out 2 means use once only.',
        ],
      },
    ],
  },
  {
    heading: 'Practise reading packets',
    blocks: [
      { type: 'p', text: 'These packets come from a theatre store. For each one, try reading the size, the material, and the needle\'s size, curve and point before reading the description under it.' },
      { type: 'instrument', name: "3-0 Vicryl Plus", photo: require('./assets/suture-packs/vicryl-3-0.jpg'), use: "Braided and absorbable (polyglactin 910), with an antibacterial coating. PC-5 needle: 19 mm, 3/8 circle, cutting. 70 cm long." },
      { type: 'instrument', name: "4-0 Mersilk", photo: require('./assets/suture-packs/mersilk-4-0.jpg'), use: "Braided silk: non-absorbable. PC-25 needle: 26 mm, 3/8 circle, cutting. 45 cm long." },
      { type: 'instrument', name: "2-0 Perma-Hand silk", photo: require('./assets/suture-packs/silk-2-0.jpg'), use: "Braided silk: non-absorbable. PSLX needle: 36 mm, 3/8 circle, reverse cutting. 76 cm long." },
      { type: 'instrument', name: "1 Perma-Hand silk", photo: require('./assets/suture-packs/silk-1.jpg'), use: "Heavy braided silk: non-absorbable. KP-3 needle: a large 90 mm, 3/8 circle conventional cutting needle. 100 cm long." },
      { type: 'instrument', name: "0 Ethilon", photo: require('./assets/suture-packs/ethilon-0.jpg'), use: "Nylon (polyamide) monofilament: non-absorbable. CTX needle: 48 mm, 1/2 circle, round-bodied. 150 cm long." },
      { type: 'instrument', name: "3-0 PDS Plus", photo: require('./assets/suture-packs/pds-3-0.jpg'), use: "Monofilament and absorbable (polydioxanone), with an antibacterial coating. SH-2 Plus needle: 20 mm, 1/2 circle, round-bodied. 70 cm long." },
      { type: 'instrument', name: "1 PDS Plus", photo: require('./assets/suture-packs/pds-1.jpg'), use: "Heavy absorbable monofilament (polydioxanone), with an antibacterial coating. V-38 needle: 31 mm, 1/2 circle, tapercut (a round-bodied needle with a cutting tip). 70 cm long." },
      { type: 'instrument', name: "3-0 Ethibond Excel", photo: require('./assets/suture-packs/ethibond-3-0.jpg'), use: "Braided polyester: non-absorbable. Double-armed, with an SH needle at each end: 26 mm, 1/2 circle, round-bodied. 100 cm long." },
      { type: 'instrument', name: "3-0 Monocryl Plus", photo: require('./assets/suture-packs/monocryl-3-0.jpg'), use: "Monofilament and absorbable (poliglecaprone 25), with an antibacterial coating. PS-1 needle: 24 mm, 3/8 circle, reverse cutting. 70 cm long." },
      { type: 'instrument', name: "2 Ethibond Excel", photo: require('./assets/suture-packs/ethibond-2.jpg'), use: "Heavy braided polyester: non-absorbable. V-39 needle: 45 mm, 1/2 circle, tapercut. Four 75 cm lengths in the packet." },
      { type: 'instrument', name: "1 PDS Plus", photo: require('./assets/suture-packs/pds-1-ctxd.jpg'), use: "Heavy absorbable monofilament (polydioxanone), with an antibacterial coating. CTXD needle: 48 mm, 1/2 circle, round-bodied. 150 cm long." },
      { type: 'instrument', name: "4-0 Vicryl Rapide", photo: require('./assets/suture-packs/vicryl-rapide-4-0.jpg'), use: "Braided and absorbable (polyglactin 910), undyed, and absorbed faster than ordinary Vicryl. PS-2 needle: 19 mm, 3/8 circle, reverse cutting. 75 cm long." },
    ],
  },
];

export const MOUNTING_CHECKLIST: ChecklistSection[] = [
  {
    title: 'Mounting a needle',
    steps: [
      'Take the needle from the packet with the needle holder, never your fingers.',
      'Grasp the needle on its flattened body, about two-thirds of the way back from the point (a third of the way from the swage). Holding nearer the swage can bend or snap it.',
      "Use the tips of the jaws. Too near the hinge and the jaws get in the way; too near the point and you can't take a proper bite.",
      'Set the needle at roughly right angles to the jaws, tilted slightly forward to match the direction your hand will move.',
      'Close the jaws to the first click of the ratchet, just enough to hold the needle firmly.',
      "Check the needle doesn't wobble or rotate before you start.",
    ],
  },
];

export const SUTURES_MNEMONICS: Mnemonic[] = [
  { label: 'Suture sizes', text: 'More zeros, more delicate.' },
  { label: 'Needle points', text: 'Round for the guts, cutting for the hide.' },
  { label: 'Mounting', text: 'Two-thirds back from the point, in the tips of the jaws, one click.' },
];

export const SUTURES_QUIZ: Question[] = [
  {
    q: 'Which of these sutures is the finest?',
    options: ['2/0', '4/0', '1', '6/0', '3/0'],
    answer: 3,
    why: 'The more zeros, the finer the suture. 6/0 is the finest here; sizes above 0 (1, 2…) get thicker.',
  },
  {
    q: 'Where should you grasp a curved needle in the needle holder?',
    options: ['At the point', 'Right at the swage', 'About two-thirds of the way back from the point', 'Exactly halfway along', "Anywhere, as long as it's locked"],
    answer: 2,
    why: 'Grip the flattened body about two-thirds back from the point. Near the swage it can bend or snap; near the point you lose your bite.',
  },
  {
    q: 'Which needle point is best for suturing bowel?',
    options: ['Round-bodied (taper point)', 'Reverse cutting', 'Conventional cutting', 'Spatula (side cutting)', 'Trocar point'],
    answer: 0,
    why: 'Round-bodied needles pierce and spread soft tissue without cutting it, so they suit bowel and vessels.',
  },
  {
    q: 'Which of these is a non-absorbable monofilament suture?',
    options: ['Vicryl', 'Monocryl', 'PDS', 'Silk', 'Prolene'],
    answer: 4,
    why: 'Prolene (polypropylene) is non-absorbable and monofilament. Silk is non-absorbable but braided; the others are absorbable.',
  },
  {
    q: 'Why are reverse cutting needles popular for skin?',
    options: [
      'They spread tissue without cutting it',
      'The cutting edge on the outer curve reduces the risk of tearing through',
      'They are blunt, so safer to handle',
      'They only come in straight shapes',
      'They leave no needle track',
    ],
    answer: 1,
    why: 'With the third edge on the outer curve, the needle is much less likely to cut out of the tissue than a conventional cutting needle.',
  },
  {
    q: 'What are the three parts of a surgical needle?',
    options: ['Tip, shaft and hub', 'Bevel, lumen and hub', 'Point, body and swage', 'Point, belly and heel', 'Edge, spine and eye'],
    answer: 2,
    why: 'Point, body and swage – the swage is where the suture is fixed into the needle.',
  },
  {
    q: 'Which of these sutures is braided?',
    options: ['Monocryl', 'Vicryl', 'PDS', 'Prolene', 'Ethilon (nylon)'],
    answer: 1,
    why: 'Vicryl is braided. Monocryl, PDS, Prolene and Ethilon are all monofilaments.',
  },
  {
    q: 'Which needle curve is most commonly used for skin closure?',
    options: ['1/4 circle', '1/2 circle', '5/8 circle', '3/8 circle', 'Compound curve'],
    answer: 3,
    why: 'The 3/8 circle is the most common skin needle: easy to handle in a large, superficial wound.',
  },
  {
    q: 'What does the needle silhouette on a suture packet show?',
    options: ["The suture's colour", "The needle's actual size and curve", 'The expiry date', 'How long the suture takes to absorb', "Which tissues it's licensed for"],
    answer: 1,
    why: 'The silhouette is life-size, so you can see the needle\'s length and curve before opening the packet.',
  },
  {
    q: 'Which absorbable suture keeps its strength longest, making it a common choice for closing abdominal fascia?',
    options: ['Vicryl Rapide', 'Monocryl', 'Silk', 'Ethilon (nylon)', 'PDS'],
    answer: 4,
    why: 'PDS is a long-lasting absorbable monofilament – about 75% of its strength remains at two weeks.',
  },
];

/* ---------- All skills built so far, in path order ---------- */
// A lesson is an ordered list of videos and sections, so a skill can have several videos,
// each followed by the sections that build on it.
export type LessonBlock =
  | { type: 'video'; key: string; title: string; source: any } // source null: not filmed yet, shown as "coming soon"
  | { type: 'animation'; key: string; title: string; technique: string } // a step-by-step animation from animations/technique-steps.js
  | { type: 'about'; title?: string; sections: Section[] }
  | { type: 'checklist'; title?: string; sections: ChecklistSection[] } // unlocks once the video before it is watched
  | { type: 'gallery'; items: GalleryItem[] }
  | { type: 'summary'; title?: string; points: string[] };

export type Skill = {
  number: number; // its place in PATH: foundation skills 1–5, suturing and tying skills 6–13
  branch?: 'red' | 'blue' | 'rad' | 'gi' | 'dcs' | 'blood' | 'rtx' | 'ec'; // left out for the foundation skills; rad = the Surgical radiology spoke, gi = the Open GI surgery spoke
  title: string;
  video?: any; // single-video skills; skills with several videos use `lesson`
  lesson?: LessonBlock[];
  quick?: string[];
  about?: Section[];
  checklist?: ChecklistSection[];
  mnemonics?: Mnemonic[];
  gallery?: GalleryItem[];
  quiz: Question[];
};

// How a skill is labelled: foundation skills by number (1–5), suturing and tying skills by Greek letter (α–θ)
export const skillMark = (sk: Skill) => (sk.branch === 'ec' ? String(sk.number - ecFirst(ecSpokeOf(sk.number)) + 1) : sk.branch === 'rtx' ? String(sk.number - 500) : sk.branch === 'blood' ? String(sk.number - 400) : sk.branch === 'dcs' ? String(sk.number - 300) : sk.branch === 'gi' ? String(sk.number - 200) : sk.branch === 'rad' ? String(sk.number - 100) : sk.branch === 'blue' ? ROMAN[sk.number - BLUE_FIRST] : PATH[sk.number - 1]?.mark ?? String(sk.number));
export const trackName = (sk: Skill) => (sk.branch === 'ec' ? EC_SPOKES[ecSpokeOf(sk.number)]?.title ?? 'Enhanced care' : sk.branch === 'blood' ? 'Blood products in trauma' : sk.branch === 'rtx' ? 'Radiology in trauma' : sk.branch === 'dcs' ? 'Damage control surgery' : sk.branch === 'red' ? 'Suturing and tying skills' : sk.branch === 'blue' ? 'Additional equipment & procedures' : sk.branch === 'rad' ? 'Surgical radiology' : sk.branch === 'gi' ? 'Open GI surgery' : 'Foundation skills');

// What a skill has the trainee watch: its videos (once filmed) and its animations
export function mediaOf(sk: Skill) {
  const blocks = sk.lesson ?? [];
  const videos = sk.lesson ? blocks.filter((b) => b.type === 'video' && b.source).length : sk.video ? 1 : 0;
  const animations = blocks.filter((b) => b.type === 'animation').length;
  return { videos, animations };
}

// "the video", "the videos", "the animation" or "the animation and the video"
export function watchedPhrase(sk: Skill) {
  const { videos, animations } = mediaOf(sk);
  const parts = [animations ? 'the animation' : '', videos > 1 ? 'the videos' : videos ? 'the video' : ''].filter(Boolean);
  return parts.join(' and ') || 'the lesson';
}

export type GalleryItem = { image: any; photo?: any; name: string; use: string; features: string[]; hold?: string }; // photo: David's photograph (1200 × 496), shown under the drawing

/* ---------- Skill 5: Scalpel blades and use ---------- */

export const SCALPEL_VIDEO = null /* basic-skills video, not used in this app */; // video 1: handles, blades and how to use them
export const BLADE_VIDEO = null /* basic-skills video, not used in this app */; // video 2: mounting and removing a blade

export const SCALPEL_QUICK = [
  'Tens on a 3, twenties on a 4: blades 10–15 fit a No. 3 handle, blades 20–25 fit a No. 4',
  'Never touch a blade with your fingers – put it on and take it off with a needle holder',
  'Cut with the belly of the blade, not the tip (the No. 11 is the exception)',
  'Pass a scalpel in a kidney dish, never hand to hand',
  'If you used the sharp, you bin it',
];

export const SCALPEL_CONTENT: Section[] = [
  {
    heading: 'Handles and blades',
    blocks: [
      {
        type: 'p',
        text: 'A scalpel is a reusable handle with a single-use blade. Each blade has a keyhole-shaped slot that slides onto a grooved fitting at the end of the handle.',
      },
      {
        type: 'image',
        source: require('./assets/photos/scalpel-parts.jpg'),
        aspect: 1200 / 620,
        label: 'Parts of a scalpel: the tip, back, belly (cutting edge) and heel of the blade, the slot over the fitting, and the grip of the No. 3 handle',
      },
      {
        type: 'bullets',
        items: [
          'No. 3: the standard handle for small blades – 10, 11, 12 and 15. The No. 3L is a longer version, and the No. 7 is long and slim, for working deeper.',
          'No. 4: a larger fitting for big blades, 20 to 25. The No. 4L is a longer version.',
          'Some handles have a centimetre scale on one side – handy for measuring a lesion or an incision.',
        ],
      },
      {
        type: 'image',
        source: require('./assets/photos/scalpel-handles.jpg'),
        aspect: 1200 / 826,
        label: 'Scalpel handles: No. 3, 3L and 7 have the small fitting for blades 10 to 15; No. 4 and 4L have the large fitting for blades 20 to 25',
      },
      { type: 'p', text: 'Each blade shape suits a different cut. The common ones:' },
      {
        type: 'image',
        source: require('./assets/photos/scalpel-blades-chart.jpg'),
        aspect: 1200 / 1146,
        label: 'Small blades 10, 11, 12 and 15 fit a No. 3 handle; large blades 20 to 25 fit a No. 4 handle',
      },
      {
        type: 'table',
        head: ['Blade', 'Shape and typical use'],
        rows: [
          ['No. 10', 'Large, curved cutting edge – general skin incisions'],
          ['No. 11', 'Triangular, with a sharp point and a straight edge – stab incisions for drains, abscesses and arteriotomies'],
          ['No. 12', 'Small hook, cutting on the inside of the curve – some ENT operations; a similar hooked blade is used as a stitch cutter'],
          ['No. 15', 'Small, curved cutting edge – short, precise incisions: skin lesions, plastics, hands and children'],
          ['No. 22', 'A larger No. 10, on a No. 4 handle – long incisions through thick skin, such as a laparotomy'],
        ],
      },
      {
        type: 'p',
        text: "Disposable scalpels have the blade fixed to a plastic handle and are thrown away whole. Safety scalpels have a sliding guard that covers the blade when it isn't in use.",
      },
      { type: 'note', text: 'Blade and handle numbers are the same across most manufacturers.' },
    ],
  },
  {
    heading: 'Holding the scalpel',
    blocks: [
      { type: 'p', text: 'Choose the grip that suits the cut.' },
      {
        type: 'bullets',
        items: [
          'Pencil grip: hold it like a pen, resting on your middle finger, with your thumb and index finger near the blade. The most control, for short, precise cuts with a 15 or an 11.',
          'Table-knife grip: the handle sits in your palm, your index finger rests along the back of the handle, and your thumb and middle finger hold the sides, as if cutting a steak. Steady pressure for longer incisions with a 10 or a 22.',
          'Violin-bow grip: hold the handle lightly between your thumb and fingertips, wrist relaxed, like a bow on a violin. Good for long, light, sweeping strokes.',
        ],
      },
      {
        type: 'p',
        text: 'Whichever grip you use, keep your fingers on the handle, never on the blade. Move from your fingers and wrist for small cuts, and from your shoulder for long ones.',
      },
    ],
  },
  {
    heading: 'Making a skin incision',
    blocks: [
      {
        type: 'steps',
        items: [
          "Plan it: where you can, follow the relaxed skin tension lines (often called Langer's lines) – scars along them heal flatter and neater. Mark the line with a skin marker if it helps.",
          'Tension the skin: use the thumb and index finger of your other hand to stretch the skin on either side of the line. Taut skin cuts cleanly.',
          "Start upright: put the tip in with the blade at 90° to the skin, so the edges aren't bevelled.",
          'Cut with the belly: lower the handle to about 45° and draw the blade towards you in one smooth, even stroke, at the same depth all the way, through the full thickness of the skin.',
          'Finish upright: bring the blade back to 90° at the end, so the incision is just as deep at both ends.',
          "Don't saw: lots of short, shallow strokes leave ragged edges that heal badly.",
        ],
      },
      { type: 'p', text: "Never cut towards your own fingers, or your assistant's." },
    ],
  },
  {
    heading: 'Safety with sharps',
    blocks: [
      {
        type: 'bullets',
        items: [
          'Hands free: pass a scalpel in a kidney dish (a neutral zone), not hand to hand, and say "sharp" as you do.',
          'Point it away: keep the blade pointing down and away from you and others. Never leave it lying on the patient or the drapes.',
          'Count it: blades are part of the swab, sharps and instrument count at the end of the operation.',
          'Your sharp, your bin: whoever uses a sharp is responsible for getting rid of it, straight into a sharps bin. Take blades off handles before the instruments go back for cleaning.',
        ],
      },
      {
        type: 'p',
        text: "If you cut yourself, encourage the wound to bleed under running water and wash it with plenty of soap – don't scrub it or suck it. Dry it and cover it with a waterproof dressing. Then tell the team, get urgent advice from occupational health (or the emergency department out of hours), and report it. Treatment to prevent infection works best when it's started quickly.",
      },
    ],
  },
];

export const BLADE_CHECKLIST: ChecklistSection[] = [
  {
    title: 'Mounting a blade',
    steps: [
      'Check the blade fits the handle (10, 11, 12 or 15 on a No. 3; 20–25 on a No. 4) and that the packet is sealed and in date.',
      'Open the packet and pick the blade up with a needle holder, gripping it across the blunt back edge just above the slot, with the cutting edge facing down and away from you.',
      'Hold the handle in your other hand with the grooved fitting pointing up.',
      'Line up the slot so the angled end of the blade matches the angle at the base of the fitting.',
      'Fit the slot onto the tip of the fitting so its edges sit in the grooves, then slide the blade down towards the handle until it clicks into place.',
      "Check it's firm and doesn't wobble. Keep it pointing away from you and others.",
    ],
  },
  {
    title: 'Removing a blade',
    steps: [
      'Point the blade down and away from you, over a sharps bin if you can.',
      'Grip the heel of the blade (the end nearest the handle) with the needle holder.',
      'Lift the heel just enough to clear the end of the fitting.',
      'Keeping it lifted, slide the blade forwards, away from you, off the handle.',
      'Drop it straight into the sharps bin – or use a single-handed blade remover if your theatre has one.',
    ],
  },
];

export const SCALPEL_MNEMONICS: Mnemonic[] = [
  { label: 'Which handle?', text: 'Tens on a 3, twenties on a 4.' },
  { label: 'The dagger', text: 'Eleven is a dagger – it stabs with its point. The others cut with their bellies.' },
  { label: 'Hands off', text: 'Fingers are not forceps – blades go on and off with a needle holder.' },
  { label: 'Cut yourself?', text: 'Bleed it, wash it, cover it, report it.' },
  { label: 'Disposal', text: 'Your sharp, your bin.' },
];

export const SCALPEL_QUIZ: Question[] = [
  {
    q: 'Which blade would you choose for a stab incision to insert a chest drain?',
    options: ['No. 10', 'No. 15', 'No. 11', 'No. 22', 'No. 12'],
    answer: 2,
    why: 'The No. 11 has a sharp point and a straight edge, made for stab incisions.',
  },
  {
    q: 'Which handle takes a No. 22 blade?',
    options: ['No. 3', 'No. 7', 'No. 3L', 'No. 4', 'No. 9'],
    answer: 3,
    why: 'Big blades (20–25) need the larger fitting on a No. 4 handle. The others all take blades 10–15.',
  },
  {
    q: 'How should you put a blade on a scalpel handle?',
    options: [
      'With your fingers, holding the blunt back edge',
      'With a needle holder',
      'With toothed dissecting forceps',
      'With your fingers, wearing two pairs of gloves',
      'With non-toothed dissecting forceps',
    ],
    answer: 1,
    why: "A needle holder grips the blade firmly and keeps your fingers away from the edge. Gloves don't stop a blade.",
  },
  {
    q: 'Which grip suits a long skin incision with a No. 22 blade?',
    options: ['Pencil grip', 'Thumb-and-ring-finger grip', 'Pinch grip', 'Fist grip', 'Table-knife grip'],
    answer: 4,
    why: 'The table-knife grip lets your index finger apply steady pressure along a long incision. The pencil grip is for short, precise cuts.',
  },
  {
    q: 'When making a skin incision with a No. 10 blade, which part of the blade should do the cutting?',
    options: [
      'The belly (the curved edge)',
      'The tip',
      'The heel, nearest the handle',
      'The blunt back edge',
      'The whole length, sawing back and forth',
    ],
    answer: 0,
    why: 'The belly gives a long, even cut. Cutting with the tip, or sawing, leaves ragged edges.',
  },
  {
    q: 'Why should the blade start at 90° to the skin?',
    options: ["It's quicker", 'It stops the blade snapping', 'To avoid bevelled wound edges', 'It needs less pressure', 'So the incision is deeper at the start'],
    answer: 2,
    why: "A blade held at an angle undercuts one side, leaving bevelled edges that don't line up neatly when you close.",
  },
  {
    q: 'What should your other hand do while you make a skin incision?',
    options: [
      'Hold a swab ready',
      'Rest on the patient, out of the way',
      'Hold the skin marker',
      'Steady the blade near its tip',
      'Stretch the skin on either side of the line',
    ],
    answer: 4,
    why: 'Taut skin cuts cleanly in one stroke. Fingers never go near the blade.',
  },
  {
    q: 'How should a scalpel be passed between the surgeon and the scrub practitioner?',
    options: ['Hand to hand, handle first', 'In a kidney dish', 'Hand to hand, blade first', 'Laid on the drapes for them to pick up', 'Wrapped in a swab'],
    answer: 1,
    why: 'Passing it in a kidney dish means no one is holding the scalpel at the same moment, which prevents sharps injuries.',
  },
  {
    q: 'Who is responsible for disposing of a used scalpel blade?',
    options: [
      'The scrub practitioner',
      'The theatre support worker',
      'Whoever is nearest the sharps bin',
      'The person who used it',
      'The most senior person in theatre',
    ],
    answer: 3,
    why: 'The person who uses a sharp disposes of it, straight into a sharps bin.',
  },
  {
    q: 'You cut your finger on a used blade. What should you do first?',
    options: [
      'Encourage it to bleed under running water and wash it with soap',
      'Suck the wound to clean it',
      'Scrub it hard with a nail brush',
      'Squeeze it tight to stop the bleeding',
      'Finish the case, then report it',
    ],
    answer: 0,
    why: "Encourage bleeding, wash with soap and running water, don't scrub or suck, and cover it. Then get urgent advice from occupational health and report it.",
  },
];

export const SKILLS: Skill[] = [
  { number: 1, title: 'Introduction', video: INTRO_VIDEO, about: INTRO_CONTENT, quiz: INTRO_QUIZ },
  {
    number: 2,
    title: 'Scrubbing and gowning',
    video: SCRUB_VIDEO,
    quick: SCRUB_QUICK,
    checklist: SCRUB_CHECKLIST,
    mnemonics: SCRUB_MNEMONICS,
    quiz: SCRUB_QUIZ,
  },
  {
    number: 3,
    title: 'Basic instruments and handling',
    video: INSTRUMENTS_VIDEO,
    quick: INSTRUMENTS_QUICK,
    gallery: INSTRUMENTS_GALLERY,
    mnemonics: INSTRUMENTS_MNEMONICS,
    quiz: INSTRUMENTS_QUIZ,
  },
  {
    number: 4,
    title: 'Sutures and needles',
    quick: SUTURES_QUICK,
    lesson: [
      { type: 'video', key: 'v1', title: 'Watch: sutures and needles', source: SUTURES_VIDEO },
      { type: 'about', sections: SUTURES_CONTENT },
      { type: 'video', key: 'v2', title: 'Watch: mounting a needle', source: MOUNTING_VIDEO },
      { type: 'checklist', title: 'Work through the steps', sections: MOUNTING_CHECKLIST },
    ],
    mnemonics: SUTURES_MNEMONICS,
    quiz: SUTURES_QUIZ,
  },
  {
    number: 5,
    title: 'Scalpel blades and use',
    quick: SCALPEL_QUICK,
    lesson: [
      { type: 'video', key: 'v1', title: 'Watch: handles, blades and how to use them', source: SCALPEL_VIDEO },
      { type: 'about', sections: SCALPEL_CONTENT },
      { type: 'video', key: 'v2', title: 'Watch: mounting and removing a blade', source: BLADE_VIDEO },
      { type: 'checklist', title: 'Work through the steps', sections: BLADE_CHECKLIST },
    ],
    mnemonics: SCALPEL_MNEMONICS,
    quiz: SCALPEL_QUIZ,
  },
  ...RED_SKILLS, // the suturing and tying skills, from suturing.ts
  INSTRUMENT_SET_SKILL, // blue limb I, from instrumentSet.ts (opens alongside the red branch, tracked separately)
  DIATHERMY_SKILL, // blue limb II, from diathermy.ts
  HAEMOSTASIS_SKILL, // blue limb III, from haemostasis.ts
  STAPLERS_SKILL, // blue limb IV, from staplers.ts
  ...RADIOLOGY_SKILLS, // the Surgical radiology spoke, from radiology.ts (tracked separately)
  ...GI_SKILLS, // the Open GI surgery spoke, from gi.ts (tracked separately)
  ...DCS_SKILLS, // the Damage control surgery spoke, from dcs.ts
  ...EC_SKILLS, // the SSCU Enhanced Care spokes, from enhancedCare.ts
  ...TRAUMA_SPOKE_SKILLS, // Blood products in trauma and Radiology in trauma, from traumaSpokes.ts
];

/* ---------- Links ---------- */
export const WEBSITE_URL = 'https://www.chasesurgical.co.uk';
export const ISCP_URL = 'https://www.iscp.ac.uk';
export const PRIVACY_URL = 'https://www.chasesurgical.org/app-privacy'; // the app's privacy policy page on the website
export const MAILING_LIST_URL = 'https://www.chasesurgical.org/newsletter'; // the website's mailing-list sign-up page, once it exists; empty shows "coming soon"
export const FEEDBACK_URL = 'https://www.chasesurgical.org/app-feedback'; // tester feedback form on the website (David adds the page)
