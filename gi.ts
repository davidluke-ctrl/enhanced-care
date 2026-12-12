// Open GI surgery spoke: the outline, 29 Nov 2026. Five skills, agreed with David.
// The text is a first DRAFT for David to correct and expand; videos (source null) and animations ('slot' boxes) are to come.
// Hidden in the TestFlight / App Store build until David says it's ready (GI_SPOKE_ON below).
import type { Question, Section, Skill } from './content';

export const GI_FIRST = 201; // GI skills are numbered from 201, shown as 1, 2 …
// How the spoke shows in TestFlight / App Store builds (in Expo Go David always sees everything, drafts included):
//   'preview' = shown; the kit overview opens (once GI_KIT_READY), skills 2–5 say "Coming soon"  ← TestFlight, Dec 2026
//   'hidden'  = not shown at all                                                                  ← first App Store release
//   'full'    = shown, with skills 2–5 behind the £4.99 paywall or a course code                  ← once the content is finished
export const GI_RELEASE = 'preview' as 'preview' | 'hidden' | 'full';
// The kit overview is ready for testers once David has written the kit description (it still has gaps for him to fill)
export const GI_KIT_READY: boolean = false;
export const GI_SPOKE_ON = __DEV__ || GI_RELEASE !== 'hidden';
// In a preview build, which GI skills can be opened (0 = kit overview)
export const giOpenInPreview = (i: number) => __DEV__ || GI_RELEASE === 'full' || (i === 0 && GI_KIT_READY);

// Skill 1 is free for everyone, so people can see what the course involves. Skills 2–5 open for people who have bought
// the Open GI Surgery course (David, 29 Nov). How a course buyer unlocks them (a course code, and an in-app purchase as
// Apple requires) is still to be built; until then the test menu can unlock them.
export const GI_COURSE_URL = 'https://www.chasesurgical.org/gi-simulation-training';

export const GI_SPOKE = ['Kit overview', 'Laparotomy', 'Perforated duodenal ulcer: patch repair', 'Small bowel anastomosis', 'Open appendicectomy'];

const DRAFT = 'Draft: David to check and add to this text.';

/* ---------------- 1. Kit overview ---------------- */

const KIT: Section[] = [
  {
    heading: 'What the kit is for',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'The Chase Surgical open GI kit lets you practise the core steps of common emergency abdominal operations on a realistic model, at home or on the course: opening and closing the abdomen, repairing a perforated duodenal ulcer, joining small bowel, and removing an appendix.' },
    ],
  },
  {
    heading: "What's in the box",
    blocks: [
      { type: 'bullets', items: ['The abdominal wall model, with skin, fat, sheath and peritoneum: David to describe', 'The bowel model for the anastomosis: David to describe', 'The duodenum and stomach model with a perforation: David to describe', 'The caecum and appendix model: David to describe', 'Sutures supplied: David to list'] },
      { type: 'slot', label: 'Photo: the full kit laid out' },
    ],
  },
  {
    heading: 'What you need to add',
    blocks: [
      { type: 'bullets', items: ['Instruments: needle holder, toothed and non-toothed forceps, scissors, artery forceps (or the Chase Surgical instrument set)', 'A scalpel handle and blades', 'A firm table, good light, and a phone stand if you want to film yourself', 'A sharps container'] },
    ],
  },
  {
    heading: 'Looking after the kit',
    blocks: [
      { type: 'bullets', items: ['The models are for training only and are not sterile.', 'Put used blades and needles straight into a sharps container.', 'How to clean and store the models, and which parts can be replaced: David to add.'] },
    ],
  },
];

const KIT_QUIZ: Question[] = [
  { q: 'Where should used blades and needles go?', options: ['Back in the kit box', 'Straight into a sharps container', 'In a normal bin, wrapped in paper', 'On the table until you finish'], answer: 1, why: 'Sharps go straight into a sharps container, every time, even in training.' },
  { q: 'The kit models are:', options: ['Sterile and suitable for clinical use', 'For training only and not sterile', 'Single-use and must be thrown away after one try', 'Only for use on the course'], answer: 1, why: 'The models are for practice only. They are not sterile and never go near a patient.' },
  { q: 'Which of these do you need to add to the kit?', options: ['Nothing: everything is included', 'Instruments, a scalpel and a sharps container', 'A patient', 'Diathermy'], answer: 1, why: 'The kit gives you the models and sutures; you bring the instruments, a scalpel and somewhere safe for sharps.' },
];

/* ---------------- 2. Laparotomy ---------------- */

const OPEN: Section[] = [
  {
    heading: 'The layers you go through',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'In the midline you pass through five layers. Knowing them in order tells you where you are at each step.' },
      { type: 'steps', lead: true, items: ['Skin.', 'Subcutaneous fat. Camper’s and Scarpa’s fascia lie within it.', 'Linea alba. The sheath: the fibrous midline where the two rectus sheaths meet. It has no muscle and few vessels.', 'Extraperitoneal fat. Thicker below the umbilicus.', 'Peritoneum. The thin lining of the abdomen, with bowel immediately beneath.'] },
    ],
  },
  {
    heading: 'If you leave the midline',
    blocks: [
      { type: 'p', text: 'Stray off the linea alba and you meet muscle, which bleeds and weakens the closure.' },
      { type: 'bullets', items: ['Rectus abdominis: either side of the midline, inside the rectus sheath.', 'Lateral to rectus: external oblique, internal oblique and transversus abdominis, from outside in.', 'Below the arcuate line, the posterior rectus sheath is absent: only transversalis fascia and peritoneum lie behind rectus.'] },
    ],
  },
];

const OPEN_STEPS: Section[] = [
  {
    heading: 'Opening: a midline laparotomy',
    blocks: [
      { type: 'steps', lead: true, items: ['Plan the incision. From just below the xiphisternum towards the pubis, as long as the operation needs, curving round the umbilicus.', 'Cut the skin. One confident stroke with a No. 10 blade, the skin held taut either side.', 'Go through the fat. Diathermy straight down to the linea alba, keeping in the midline.', 'Open the linea alba. Incise it along its length; the white fibres meet in the midline.', 'Lift the peritoneum. Hold it up between two clips, feel between them to check no bowel is caught, then make a small hole.', 'Extend the opening. Open the peritoneum along the wound under direct vision, with two fingers beneath to protect the bowel.'] },
    ],
  },
  {
    heading: 'Closing the abdomen',
    blocks: [
      { type: 'p', text: 'The sheath holds the closure. A poor closure leads to a burst abdomen early, or an incisional hernia later.' },
      { type: 'steps', lead: true, items: ['Choose the suture. A slowly absorbable monofilament, such as looped PDS, continuous.', 'Take small bites. About 5 mm from the edge and 5 mm apart, through the sheath only (the small-bites technique).', 'Use enough suture. At least four times the length of the wound.', 'Keep the tension even. Snug, not strangling: tissue that is pulled too tight dies and gives way.', 'Close the skin. Clips or a subcuticular suture.'] },
      { type: 'table', head: ['', 'Small bites', 'Large bites'], rows: [['From the edge', 'About 5 mm', 'About 1 cm'], ['Apart', 'About 5 mm', 'About 1 cm'], ['Hernia rate', 'Lower', 'Higher']], firstWidth: 90 },
    ],
  },
];

const LAP_SUMMARY = [
  'The midline layers: skin, fat, linea alba, extraperitoneal fat, peritoneum.',
  'Off the midline you meet rectus, then external oblique, internal oblique and transversus.',
  'Open the peritoneum between clips, check no bowel is caught, and extend it under direct vision.',
  'Close the sheath with a continuous slowly absorbable monofilament: small bites, 5 mm by 5 mm.',
  'Suture length at least four times the wound length.',
];

const LAP_QUIZ: Question[] = [
  { q: 'In a midline laparotomy, which layer lies directly under the subcutaneous fat?', options: ['Peritoneum', 'Rectus abdominis', 'Linea alba', 'Extraperitoneal fat'], answer: 2, why: 'Skin, fat, then the linea alba: the fibrous midline of the sheath.' },
  { q: 'Before cutting the peritoneum you should:', options: ['Cut boldly with the scalpel', 'Lift it between two clips and check no bowel is caught', 'Push a finger straight through it', 'Use diathermy on full power'], answer: 1, why: 'Lifting it between clips and feeling between them keeps the bowel out of harm’s way.' },
  { q: 'Lateral to rectus abdominis, which muscle is the most superficial?', options: ['Transversus abdominis', 'Internal oblique', 'External oblique', 'Psoas'], answer: 2, why: 'From outside in: external oblique, internal oblique, transversus abdominis.' },
  { q: 'The small-bites technique for closing the sheath means bites of about:', options: ['5 mm from the edge, 5 mm apart', '1 cm from the edge, 1 cm apart', '2 cm from the edge, 1 cm apart', '2 mm from the edge, 1 cm apart'], answer: 0, why: 'Small bites, about 5 mm by 5 mm, through the sheath only, reduce incisional hernias.' },
  { q: 'The length of suture used to close the sheath should be at least:', options: ['The same as the wound', 'Twice the wound length', 'Four times the wound length', 'Ten times the wound length'], answer: 2, why: 'A suture-to-wound length ratio of at least 4:1 spreads the tension and lowers the hernia rate.' },
];

/* ---------------- 3. Perforated duodenal ulcer: patch repair ---------------- */

const PDU: Section[] = [
  {
    heading: 'Why and when',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'A perforated duodenal ulcer lets gastric and duodenal contents into the peritoneal cavity. The patient has sudden severe pain and a rigid abdomen. Free air is seen under the diaphragm on an erect chest X-ray or on CT.' },
      { type: 'bullets', items: ['Resuscitate first: fluids, analgesia, antibiotics, a nasogastric tube and a catheter.', 'The operation can be done open (an upper midline incision) or laparoscopically.', 'The aim is to seal the hole and wash out the abdomen, not to cure the ulcer: medicines do that afterwards.'] },
    ],
  },
  {
    heading: 'Finding the perforation',
    blocks: [
      { type: 'p', text: 'Most perforations are on the front of the first part of the duodenum, just beyond the pylorus. The pyloric vein (of Mayo) marks the junction of stomach and duodenum.' },
      { type: 'slot', label: 'Animation: the stomach, pylorus and duodenum, with the perforation' },
    ],
  },
  {
    heading: 'The omental patch (Graham patch)',
    blocks: [
      { type: 'steps', lead: true, items: ['Place the sutures. Three or four interrupted absorbable sutures (for example 2-0) across the hole, entering and leaving healthy tissue well back from the edge. Leave them untied.', 'Bring up the omentum. Choose a healthy, mobile tongue of omentum that reaches the hole without tension.', 'Lay it over the hole. The omentum plugs the perforation; the hole itself is not closed.', 'Tie the sutures over it. Firm enough to hold the omentum in place, not so tight that it is strangled.', 'Wash out. Generous warm saline throughout the abdomen, including under the diaphragm and in the pelvis.'] },
      { type: 'slot', label: 'Animation: the sutures placed, the omentum laid over, and the sutures tied' },
    ],
  },
  {
    heading: 'Afterwards',
    blocks: [
      { type: 'bullets', items: ['A proton pump inhibitor, and testing and treatment for Helicobacter pylori.', 'Stop NSAIDs.', 'A gastric ulcer (unlike a duodenal one) should be biopsied, as it may be a cancer.'] },
    ],
  },
];

const PDU_SUMMARY = [
  'Resuscitate first: fluids, analgesia, antibiotics, nasogastric tube, catheter.',
  'Most perforations are on the front of the first part of the duodenum.',
  'Graham patch: place the sutures across the hole, lay omentum over it, then tie the sutures over the omentum.',
  'The omentum plugs the hole; the hole itself is not closed.',
  'Wash out thoroughly, then a PPI, H. pylori treatment and no NSAIDs.',
];

const PDU_QUIZ: Question[] = [
  { q: 'Where do most perforated duodenal ulcers lie?', options: ['The back of the second part of the duodenum', 'The front of the first part of the duodenum', 'The fourth part of the duodenum', 'The lesser curve of the stomach'], answer: 1, why: 'Most are anterior, in the first part of the duodenum just beyond the pylorus.' },
  { q: 'In a Graham patch repair, what plugs the perforation?', options: ['The sutures alone', 'A tongue of omentum, held by sutures tied over it', 'A piece of mesh', 'The gallbladder'], answer: 1, why: 'The sutures are placed first, then tied over a tongue of omentum that plugs the hole.' },
  { q: 'Which structure marks the junction of stomach and duodenum?', options: ['The pyloric vein (of Mayo)', 'The ligament of Treitz', 'The gastroduodenal artery', 'The angle of His'], answer: 0, why: 'The pyloric vein of Mayo crosses the front of the pylorus.' },
  { q: 'After a patch repair of a duodenal ulcer, which treatment matters most to stop it coming back?', options: ['Long-term antibiotics alone', 'A PPI and treatment for Helicobacter pylori', 'A high-fibre diet', 'Daily aspirin'], answer: 1, why: 'Acid suppression and eradicating H. pylori heal the ulcer and stop it recurring.' },
];

/* ---------------- 4. Small bowel anastomosis ---------------- */

const SBA: Section[] = [
  {
    heading: 'What makes an anastomosis heal',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'An anastomosis joins two ends of bowel. Whatever the technique, it heals if three things are right.' },
      { type: 'steps', lead: true, items: ['A good blood supply. Pink, bleeding edges, pulsating vessels in the mesentery.', 'No tension. The ends lie together on their own.', 'Accurate apposition. Edge to edge, with the bowel wall turned in, not out.'] },
    ],
  },
  {
    heading: 'A hand-sewn end-to-end anastomosis',
    blocks: [
      { type: 'steps', lead: true, items: ['Line up the ends. Check they are not twisted, then place stay sutures at the mesenteric and antimesenteric borders.', 'Sew the back wall. A single layer of interrupted or continuous absorbable sutures (for example 3-0), through all layers except the mucosa (extramucosal), about 4 to 5 mm apart.', 'Sew the front wall. Continue round to the front, turning the edges in.', 'Check the joint. Feel that it is patent between finger and thumb, and look for gaps.', 'Close the mesenteric defect. So bowel cannot slip through and twist.'] },
      { type: 'slot', label: 'Animation: stay sutures, back wall, front wall, and the finished anastomosis' },
    ],
  },
  {
    heading: 'Stapled side-to-side',
    blocks: [
      { type: 'p', text: 'A linear stapler joins the two loops side by side, and a second firing closes the open ends: a "functional end-to-end" anastomosis. The Staplers skill covers how the instruments work.' },
    ],
  },
];

const SBA_SUMMARY = [
  'Blood supply, no tension, accurate apposition: get these right and the anastomosis heals.',
  'Stay sutures at the mesenteric and antimesenteric borders line up the ends.',
  'Single layer, extramucosal, absorbable, about 4 to 5 mm apart; edges turned in.',
  'Check patency and close the mesenteric defect.',
];

const SBA_QUIZ: Question[] = [
  { q: 'Which three things matter most for an anastomosis to heal?', options: ['Speed, a stapler and a drain', 'Good blood supply, no tension, accurate apposition', 'Two layers, silk sutures, a drain', 'Antibiotics, a drain and a nasogastric tube'], answer: 1, why: 'Whatever the technique, it heals with a good blood supply, no tension and edges accurately together.' },
  { q: 'Where are the stay sutures placed in an end-to-end small bowel anastomosis?', options: ['At the mesenteric and antimesenteric borders', 'Only on the front wall', 'In the mesentery', 'Through the mucosa only'], answer: 0, why: 'Stays at the two borders line up the ends and hold them while you sew.' },
  { q: 'In an extramucosal suture, the needle passes through:', options: ['The mucosa only', 'All layers except the mucosa', 'The serosa only', 'The full thickness including mucosa'], answer: 1, why: 'Extramucosal bites take serosa, muscle and submucosa, the strong layer, and leave the mucosa out.' },
  { q: 'Why close the mesenteric defect after an anastomosis?', options: ['To stop bleeding', 'So bowel cannot slip through and twist', 'To strengthen the anastomosis', 'It is not necessary'], answer: 1, why: 'An open defect can trap a loop of bowel, causing an internal hernia.' },
];

/* ---------------- 5. Open appendicectomy ---------------- */

const APP: Section[] = [
  {
    heading: 'The incision',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: "Centre the incision on McBurney's point: two-thirds of the way from the umbilicus to the anterior superior iliac spine. A Lanz incision runs along the skin crease; a gridiron runs at right angles to the line from umbilicus to spine." },
      { type: 'slot', label: "Diagram: McBurney's point and the Lanz incision" },
    ],
  },
  {
    heading: 'Through the abdominal wall',
    blocks: [
      { type: 'p', text: 'Split each muscle along its fibres instead of cutting it. The wall then closes strongly.' },
      { type: 'steps', lead: true, items: ['External oblique aponeurosis. Open it along its fibres, running down and in.', 'Internal oblique. Split it along its fibres, at right angles to the last layer.', 'Transversus abdominis. Split it with the internal oblique.', 'Peritoneum. Lift it between clips, check nothing is caught, and open it.'] },
      { type: 'slot', label: 'Animation: splitting the muscles of the right iliac fossa' },
    ],
  },
  {
    heading: 'Removing the appendix',
    blocks: [
      { type: 'steps', lead: true, items: ['Find it. Follow the taeniae coli down the caecum: they meet at the base of the appendix.', 'Deliver it. Bring the caecum and appendix up into the wound.', 'Divide the mesoappendix. Clip, divide and tie it in steps, securing the appendicular artery.', 'Tie the base. Crush the base, tie an absorbable tie in the groove, and place a clip above it.', 'Remove it. Divide between the tie and the clip, and send the appendix for histology.', 'Wash out and close. Close the peritoneum and muscles in layers, then the skin.'] },
    ],
  },
];

const APP_SUMMARY = [
  "McBurney's point: two-thirds of the way from the umbilicus to the anterior superior iliac spine.",
  'Split external oblique, internal oblique and transversus along their fibres.',
  'Follow the taeniae coli to find the base of the appendix.',
  'Divide the mesoappendix, securing the appendicular artery, then tie and divide the base.',
  'Send the appendix for histology.',
];

const APP_QUIZ: Question[] = [
  { q: "Where is McBurney's point?", options: ['Halfway between umbilicus and pubis', 'Two-thirds of the way from the umbilicus to the anterior superior iliac spine', 'One-third of the way from the umbilicus to the anterior superior iliac spine', 'At the midinguinal point'], answer: 1, why: 'Two-thirds of the way along the line from the umbilicus to the anterior superior iliac spine.' },
  { q: 'How do you find the base of the appendix?', options: ['Follow the terminal ileum', 'Follow the taeniae coli down the caecum', 'Look for the ileocolic artery', 'Follow the right ureter'], answer: 1, why: 'The three taeniae coli converge on the base of the appendix.' },
  { q: 'In an open appendicectomy, the muscles of the abdominal wall are:', options: ['Cut across', 'Split along their fibres', 'Removed', 'Left intact and pushed aside without opening'], answer: 1, why: 'Splitting along the fibres keeps the wall strong when it closes.' },
  { q: 'Which artery runs in the mesoappendix?', options: ['The appendicular artery', 'The right colic artery', 'The middle colic artery', 'The inferior epigastric artery'], answer: 0, why: 'The appendicular artery, a branch of the ileocolic, runs in the mesoappendix and must be secured.' },
];

/* ---------------- The skills ---------------- */

export const GI_SKILLS: Skill[] = [
  {
    number: GI_FIRST,
    branch: 'gi',
    title: 'Kit overview',
    lesson: [
      { type: 'video', key: 'v1', title: 'Watch: David talks through the kit', source: null },
      { type: 'about', title: 'The kit', sections: KIT },
    ],
    quiz: KIT_QUIZ,
  },
  {
    number: GI_FIRST + 1,
    branch: 'gi',
    title: 'Laparotomy',
    lesson: [
      { type: 'about', title: 'The layers of the abdominal wall', sections: OPEN },
      { type: 'animation', key: 'a1', title: 'Watch: the layers, opened one at a time', technique: 'abdo-layers' },
      { type: 'about', title: 'Opening and closing the abdomen', sections: OPEN_STEPS },
      { type: 'video', key: 'v1', title: 'Watch: opening the abdomen', source: null },
      { type: 'video', key: 'v2', title: 'Watch: closing the abdomen', source: null },
      { type: 'summary', points: LAP_SUMMARY },
    ],
    quiz: LAP_QUIZ,
  },
  {
    number: GI_FIRST + 2,
    branch: 'gi',
    title: 'Perforated duodenal ulcer: patch repair',
    lesson: [
      { type: 'about', title: 'The patch repair', sections: PDU },
      { type: 'video', key: 'v1', title: 'Watch: a Graham patch repair', source: null },
      { type: 'summary', points: PDU_SUMMARY },
    ],
    quiz: PDU_QUIZ,
  },
  {
    number: GI_FIRST + 3,
    branch: 'gi',
    title: 'Small bowel anastomosis',
    lesson: [
      { type: 'about', title: 'Joining the bowel', sections: SBA },
      { type: 'video', key: 'v1', title: 'Watch: a hand-sewn anastomosis', source: null },
      { type: 'summary', points: SBA_SUMMARY },
    ],
    quiz: SBA_QUIZ,
  },
  {
    number: GI_FIRST + 4,
    branch: 'gi',
    title: 'Open appendicectomy',
    lesson: [
      { type: 'about', title: 'The operation', sections: APP },
      { type: 'video', key: 'v1', title: 'Watch: an open appendicectomy', source: null },
      { type: 'summary', points: APP_SUMMARY },
    ],
    quiz: APP_QUIZ,
  },
];
