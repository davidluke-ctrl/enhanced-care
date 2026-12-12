// The two spokes either side of Damage control surgery on the cog (David, 5 Dec 2026):
// Blood products in trauma (401 …) and Radiology in trauma (501 …). One sample skill each for the demo; the rest show
// "Coming soon". DRAFT content for David to check against the Trust major haemorrhage protocol and local guidance.
import type { Question, Section, Skill } from './content';

export const BLOOD_FIRST = 401;
export const BLOOD_SPOKE = [
  'The major haemorrhage protocol',
  'Blood products and ratios',
  'Tranexamic acid',
  'Fibrinogen, calcium and platelets',
  'Viscoelastic testing (ROTEM and TEG)',
  'Cell salvage in trauma',
];

export const RTX_FIRST = 501;
export const RTX_SPOKE = [
  'FAST and when to go to CT',
  'The trauma CT: how it is done',
  'Solid organ injury on CT',
  'Active bleeding: the contrast blush',
  'Hollow viscus and mesenteric injury',
  'Pelvic fractures and interventional radiology',
];

const DRAFT = 'Draft: to be checked against the Trust major haemorrhage protocol and local guidance.';

/* ---------- Blood products 1: the major haemorrhage protocol ---------- */

const MHP: Section[] = [
  {
    heading: 'What the protocol is for',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'The major haemorrhage protocol gets the right blood products to a bleeding patient fast, in fixed packs, without waiting for each request to be processed. One phone call starts a chain between the trauma team, the lab and the porters.' },
    ],
  },
  {
    heading: 'When to activate',
    blocks: [
      { type: 'bullets', items: ['Active bleeding with signs of shock: low blood pressure, rising heart rate, poor perfusion.', 'A patient not responding, or only briefly responding, to initial blood.', 'Pre-hospital teams may activate it before arrival.', 'If in doubt, activate early. It can always be stood down.'] },
    ],
  },
  {
    heading: 'Making it work',
    blocks: [
      { type: 'steps', lead: true, items: ['Call. Use the switchboard emergency number and say "major haemorrhage" and where you are.', 'Name a lead. One person talks to the lab and tracks what has been given.', 'Send samples. Crossmatch, clotting, full blood count and fibrinogen, and a viscoelastic test if you have one.', 'Give in ratio. Plasma with red cells, close to 1:1, with platelets and fibrinogen as the protocol says.', 'Stand down. Tell the lab as soon as bleeding is controlled, so products are not wasted.'] },
    ],
  },
];
const MHP_SUMMARY = ['Activate early: it can always be stood down.', 'One person leads communication with the lab.', 'Send samples, give in ratio, keep a running total.', 'Stand down as soon as bleeding is controlled.'];
const MHP_QUIZ: Question[] = [
  { q: 'What is the main purpose of the major haemorrhage protocol?', options: ['To get blood products to the patient fast, in fixed packs', 'To replace the need for surgery', 'To give crystalloid quickly', 'To arrange a CT scan'], answer: 0, why: 'It removes delays between the bedside and the lab.' },
  { q: 'When unsure whether to activate it, what should you do?', options: ['Wait for the blood results', 'Activate early', 'Give 2 litres of saline first', 'Ask the patient'], answer: 1, why: 'It can always be stood down.' },
  { q: 'Who should talk to the lab during a major haemorrhage?', options: ['Everyone who has a phone', 'Nobody until the patient is stable', 'One named person', 'Only the consultant surgeon'], answer: 2, why: 'One voice avoids confusion and duplicate requests.' },
  { q: 'Plasma and red cells are given in roughly what ratio?', options: ['1:4', '1:10', 'Red cells only', 'Close to 1:1'], answer: 3, why: 'High plasma ratios help correct coagulopathy.' },
  { q: 'What should happen once bleeding is controlled?', options: ['Stand down the protocol with the lab', 'Keep the packs coming just in case', 'Nothing', 'Start a second protocol'], answer: 0, why: 'So products are not wasted and the lab can reset.' },
];

/* ---------- Radiology in trauma 1: FAST and when to go to CT ---------- */

const FAST: Section[] = [
  {
    heading: 'What FAST looks for',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'FAST (focused assessment with sonography in trauma) is a quick bedside ultrasound looking for free fluid, which in trauma usually means blood. It takes a couple of minutes and can be repeated.' },
      { type: 'table', head: ['View', 'Looks at'], rows: [['Right upper quadrant', "Between the liver and kidney (Morison's pouch)"], ['Left upper quadrant', 'Around the spleen and left kidney'], ['Pelvis', 'Behind the bladder'], ['Subxiphoid', 'Around the heart (pericardial fluid)']] },
    ],
  },
  {
    heading: 'What it can and can’t tell you',
    blocks: [
      { type: 'bullets', items: ['A positive FAST in an unstable patient points to the abdomen as the source of bleeding: think theatre.', 'A negative FAST does not rule out injury. It misses retroperitoneal bleeding and many bowel and pancreatic injuries.', 'It is operator dependent.'] },
    ],
  },
  {
    heading: 'When to go to CT',
    blocks: [
      { type: 'bullets', items: ['A patient stable enough to travel should have a CT, usually whole-body CT with contrast in adults with blunt major trauma.', 'An unstable patient who is not responding to resuscitation goes to theatre, not to CT.', 'Know your local "CT or theatre" decision point, and who makes the call.'] },
    ],
  },
];
const FAST_SUMMARY = ['FAST looks for free fluid in four views.', 'Positive and unstable: think theatre.', 'Negative does not rule out injury.', 'Stable enough to travel: CT. Unstable and not responding: theatre.'];
const FAST_QUIZ: Question[] = [
  { q: 'What does FAST look for?', options: ['Free fluid', 'Fractures', 'Air under the diaphragm only', 'Bowel wall thickening'], answer: 0, why: 'In trauma, free fluid usually means blood.' },
  { q: "Morison's pouch is checked in which view?", options: ['Left upper quadrant', 'Right upper quadrant', 'Pelvis', 'Subxiphoid'], answer: 1, why: 'It lies between the liver and right kidney.' },
  { q: 'A FAST is negative. What does that mean?', options: ['There is no abdominal injury', 'The patient can go home', 'It does not rule out injury', 'The spleen is normal'], answer: 2, why: 'FAST misses retroperitoneal, bowel and pancreatic injuries.' },
  { q: 'An unstable patient not responding to resuscitation has a positive FAST. What next?', options: ['CT first', 'Repeat the FAST in an hour', 'MRI', 'Theatre'], answer: 3, why: 'Unstable patients go to theatre, not the scanner.' },
  { q: 'Which part of the body does the subxiphoid view look at?', options: ['The heart (pericardial fluid)', 'The bladder', 'The kidneys', 'The aorta'], answer: 0, why: 'It looks for fluid around the heart.' },
];

const make = (number: number, branch: 'blood' | 'rtx', title: string, read: string, sections: Section[], summary: string[], quiz: Question[], watch: string): Skill => ({
  number,
  branch,
  title,
  lesson: [
    { type: 'about', title: read, sections },
    { type: 'video', key: 'v1', title: watch, source: null },
    { type: 'summary', points: summary },
  ],
  quiz,
});

export const TRAUMA_SPOKE_SKILLS: Skill[] = [
  make(BLOOD_FIRST, 'blood', BLOOD_SPOKE[0], 'The protocol', MHP, MHP_SUMMARY, MHP_QUIZ, 'Watch: a major haemorrhage call'),
  make(RTX_FIRST, 'rtx', RTX_SPOKE[0], 'FAST and CT', FAST, FAST_SUMMARY, FAST_QUIZ, 'Watch: a FAST scan'),
];
