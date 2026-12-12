// Damage control surgery: the only spoke in this app (3 Dec 2026).
// First DRAFT for David to check. Clinical figures are from standard teaching (DSTS / DSTC / ATLS, NICE NG39) and must be
// checked against the Trust's major haemorrhage protocol before release. Videos (source null) are still to film.
// Matching doc in the project: claude/damage-control-surgery-spoke.md
import type { Question, Section, Skill } from './content';

export const DCS_FIRST = 301; // damage control skills are numbered from 301, shown as 1, 2 …

export const DCS_SPOKE = [
  'Principles of damage control',
  'Damage control resuscitation',
  'The trauma laparotomy',
  'Stopping the bleeding',
  'Controlling contamination',
  'Pelvic haemorrhage',
  'Temporary closure, ICU and the relook',
  'Decisions under pressure',
];

const DRAFT = 'Draft: to be checked against the Trust major haemorrhage protocol and local guidance.';

/* ---------------- 1. Principles ---------------- */

const PRINCIPLES: Section[] = [
  {
    heading: 'What damage control means',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'In a patient who is bleeding to death, the first operation is about keeping them alive, not fixing everything. Stop the bleeding, stop the contamination, close temporarily and get to ICU. Definitive repair waits until the physiology has recovered.' },
    ],
  },
  {
    heading: 'The lethal diamond',
    blocks: [
      { type: 'p', text: 'Hypothermia, acidosis and coagulopathy each make the other two worse. Low ionised calcium, made worse by citrate in transfused blood, is now added as the fourth point. A long operation in a cold, open abdomen drives the cycle; damage control breaks it.' },
    ],
  },
  {
    heading: 'The phases',
    blocks: [
      { type: 'table', head: ['Phase', 'What happens'], rows: [['0', 'Damage control resuscitation: pre-hospital and ED'], ['I', 'Abbreviated surgery: bleeding and contamination control, temporary closure'], ['II', 'ICU: warm, correct acidosis, clotting and calcium'], ['III', 'Relook and definitive repair, usually at 24–48 hours'], ['IV', 'Closing the abdominal wall, sometimes weeks later']], firstWidth: 60 },
    ],
  },
  {
    heading: 'Who needs it',
    blocks: [
      { type: 'bullets', items: ['Temperature below 35 °C', 'pH below 7.2, or base deficit worse than about −8', 'Lactate above about 5 mmol/L', 'Coagulopathy: PT or INR more than 1.5 times normal, or clinical oozing', 'More than about 10 units of red cells', 'An injury that is hard to reach or slow to repair, such as retrohepatic venous injury', 'Another injury that needs priority, such as a head injury needing surgery'] },
    ],
  },
  {
    heading: 'Decide early',
    blocks: [
      { type: 'p', text: 'Make the decision at the start, or within the first few minutes of the laparotomy, not after two hours of struggling. Aim to be out of theatre in about 60–90 minutes.' },
    ],
  },
];
const PRINCIPLES_SUMMARY = ['Stay alive first, fix later.', 'Hypothermia, acidosis, coagulopathy and low calcium feed each other.', 'Five phases, 0 to IV.', 'Decide early and keep the first operation short.'];
const PRINCIPLES_QUIZ: Question[] = [
  { q: 'What is the main aim of a damage control laparotomy?', options: ['Control bleeding and contamination, then get to ICU', 'Definitive repair of all injuries', 'Full exploration including the lesser sac in every case', 'Forming a stoma'], answer: 0, why: 'The first operation is about survival; repair comes later.' },
  { q: 'Which has been added to the lethal triad to make the "lethal diamond"?', options: ['Hyperkalaemia', 'Hypocalcaemia', 'Hypoglycaemia', 'Hyponatraemia'], answer: 1, why: 'Low ionised calcium, worsened by citrate in transfused blood.' },
  { q: 'Which of these is a trigger for damage control?', options: ['Temperature 36.8 °C', 'Lactate 1.2 mmol/L', 'pH 7.1', 'INR 1.0'], answer: 2, why: 'A pH below 7.2 is one of the classic triggers.' },
  { q: 'In which phase does definitive repair usually happen?', options: ['Phase 0', 'Phase I', 'Phase II', 'Phase III, at the relook'], answer: 3, why: 'Repair waits for the relook, once physiology is corrected.' },
  { q: 'Roughly how long should the first damage control operation take?', options: ['About 60–90 minutes', '3–4 hours', 'As long as it takes', 'Under 10 minutes'], answer: 0, why: 'Short enough to stop the lethal diamond getting worse.' },
];

/* ---------------- 2. Resuscitation ---------------- */

const RESUS: Section[] = [
  {
    heading: 'Resuscitation and surgery go together',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'Damage control resuscitation starts before theatre and carries on through it. The surgeon needs to know what the anaesthetist is doing, and why.' },
    ],
  },
  {
    heading: 'Blood, not saline',
    blocks: [
      { type: 'bullets', items: ['Activate the major haemorrhage protocol early.', 'Avoid large volumes of crystalloid: it dilutes clotting factors, cools the patient and worsens acidosis.', 'Give plasma and red cells in a high ratio, close to 1:1, with platelets and fibrinogen as the local protocol says.', 'Use viscoelastic testing (ROTEM or TEG) to guide what to give next, where you have it.'] },
    ],
  },
  {
    heading: 'Tranexamic acid',
    blocks: [
      { type: 'p', text: '1 g IV over 10 minutes as soon as possible and within 3 hours of injury, then 1 g over 8 hours. Started after 3 hours it does not help and may harm.' },
    ],
  },
  {
    heading: 'Permissive hypotension',
    blocks: [
      { type: 'p', text: 'Until bleeding is controlled, aim for a systolic of about 80–90 mmHg (a palpable radial pulse), so clots are not blown off. Not with a significant head injury, where the brain needs a higher pressure.' },
    ],
  },
  {
    heading: 'Calcium, warmth and adjuncts',
    blocks: [
      { type: 'bullets', items: ['Check ionised calcium often and replace it.', 'Warm everything: fluids, the room, a forced-air blanket. Keep the patient covered except where you are operating.', 'REBOA (an aortic balloon) is used in some centres as a bridge to haemorrhage control. Know whether your unit uses it, and who places it.'] },
    ],
  },
];
const RESUS_SUMMARY = ['Activate the MHP early; blood, not saline.', 'Plasma and red cells close to 1:1. TXA within 3 hours.', 'Accept a lower pressure until bleeding is controlled, except in head injury.', 'Replace calcium and keep the patient warm.'];
const RESUS_QUIZ: Question[] = [
  { q: 'What is the TXA regimen in major trauma?', options: ['5 g bolus at any time', '1 g over 10 min within 3 hours, then 1 g over 8 hours', '1 g only after 6 hours', 'Only after surgery'], answer: 1, why: 'Early TXA saves lives; after 3 hours it does not help.' },
  { q: 'Why avoid large volumes of crystalloid?', options: ['It dilutes clotting factors, cools the patient and worsens acidosis', 'It causes hypercalcaemia', 'It is too expensive', 'It cannot be warmed'], answer: 0, why: 'Crystalloid feeds the lethal diamond.' },
  { q: 'What blood pressure is usually accepted before bleeding is controlled (no head injury)?', options: ['Systolic above 140 mmHg', 'MAP of 40 mmHg', 'Systolic about 80–90 mmHg', 'Normal for age'], answer: 2, why: 'Enough to perfuse, low enough not to blow off clot.' },
  { q: 'In which patient is permissive hypotension not appropriate?', options: ['A patient with a splenic injury', 'A young patient', 'A patient with a pelvic fracture', 'A patient with a significant head injury'], answer: 3, why: 'The injured brain needs a higher perfusion pressure.' },
  { q: 'Why does ionised calcium fall during massive transfusion?', options: ['Citrate in transfused blood binds calcium', 'Platelets use it up', 'TXA lowers it', 'Warming fluids removes it'], answer: 0, why: 'Citrate is the anticoagulant in stored blood products.' },
];

/* ---------------- 3. Trauma laparotomy ---------------- */

const LAP: Section[] = [
  {
    heading: 'Set-up',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'Prep from chin to knees and out to the bed on both sides, so you can extend into the chest or groins. Warm room, cell saver ready, laparotomy and vascular sets, and plenty of large packs.' },
    ],
  },
  {
    heading: 'Open, evacuate, pack',
    blocks: [
      { type: 'steps', lead: true, items: ['Long midline incision. Xiphisternum to pubis, quick but avoiding the bowel.', 'Evacuate blood and clot. Scoop it out by hand.', 'Pack all four quadrants. Firmly.', 'Pause. Let the anaesthetist catch up before you go looking.'] },
      { type: 'slot', label: 'Four-quadrant packing (animation)' },
    ],
  },
  {
    heading: 'Proximal aortic control',
    blocks: [
      { type: 'p', text: 'If the patient is in extremis, compress the aorta at the hiatus: retract the left lobe of the liver, open the lesser omentum and press the aorta against the spine by hand or with an aortic compressor.' },
    ],
  },
  {
    heading: 'Find the bleeding, then look at everything',
    blocks: [
      { type: 'bullets', items: ['Remove packs one quadrant at a time, leaving the area you think is bleeding until last.', 'Deal with major bleeding as you find it.', 'Then check the whole bowel from the duodenojejunal flexure to the rectum, the stomach front and back (through the lesser sac), the diaphragm and the retroperitoneum.', 'Missed injuries are a major cause of death after damage control.'] },
    ],
  },
  {
    heading: 'Exposure manoeuvres',
    blocks: [
      { type: 'table', head: ['Manoeuvre', 'Exposes'], rows: [['Left medial visceral rotation (Mattox): left colon, spleen and pancreatic tail to the midline', 'Aorta and its branches, left kidney'], ['Right medial visceral rotation (Cattell–Braasch, includes Kocher)', 'IVC, right kidney, infrarenal aorta']] },
      { type: 'slot', label: 'Left and right medial visceral rotation (animation)' },
    ],
  },
];
const LAP_SUMMARY = ['Prep widely, long midline, pack four quadrants, then pause.', 'Compress the aorta at the hiatus if in extremis.', 'Unpack in a planned order, then look at everything.', 'Know the Mattox and Cattell–Braasch rotations.'];
const LAP_QUIZ: Question[] = [
  { q: 'What is the first step after opening the abdomen of a bleeding trauma patient?', options: ['Run the small bowel', 'Evacuate blood and pack all four quadrants', 'Find and repair the bleeding vessel straight away', 'Close the abdomen'], answer: 1, why: 'Pack first, then let resuscitation catch up.' },
  { q: 'Where is the aorta compressed for proximal control?', options: ['At the bifurcation', 'In the chest only', 'At the diaphragmatic hiatus, through the lesser omentum', 'At the renal arteries'], answer: 2, why: 'Press it against the spine just below the diaphragm.' },
  { q: 'Which manoeuvre exposes the IVC?', options: ['Right medial visceral rotation (Cattell–Braasch)', 'Left medial visceral rotation (Mattox)', 'Pringle manoeuvre', 'Opening the gastrocolic omentum'], answer: 0, why: 'Rotating the right colon and mesentery to the left uncovers the IVC.' },
  { q: 'How wide should the patient be prepped?', options: ['The abdomen only', 'Nipples to umbilicus', 'Groins only', 'Chin to knees, out to the bed on both sides'], answer: 3, why: 'So you can extend into the chest or groins.' },
  { q: 'Why check the whole bowel once bleeding is controlled?', options: ['To warm it', 'Missed injuries are a major cause of death after damage control', 'It is needed to close the abdomen', 'To find a site for a stoma'], answer: 1, why: 'A missed hole means ongoing contamination.' },
];

/* ---------------- 4. Stopping the bleeding ---------------- */

const BLEED: Section[] = [
  {
    heading: 'Liver',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'bullets', items: ['Push the liver back into its normal shape, then pack around it (above, below, lateral), not into the tear.', 'Pringle manoeuvre: clamp the portal triad with a soft clamp or tape, and note the time.', 'Bleeding despite a good Pringle: think hepatic veins or retrohepatic IVC, or an aberrant left hepatic artery.', 'A retrohepatic injury contained by packing is best left packed.'] },
      { type: 'slot', label: 'Perihepatic packing and the Pringle manoeuvre' },
    ],
  },
  {
    heading: 'Spleen and kidney',
    blocks: [
      { type: 'bullets', items: ['Spleen: in a patient needing damage control, take it out.', 'Kidney: explore an expanding or pulsatile haematoma or uncontrolled bleeding. If unstable with a badly damaged kidney, nephrectomy is reasonable once a normal kidney is felt on the other side.'] },
    ],
  },
  {
    heading: 'Retroperitoneal haematoma: three zones',
    blocks: [
      { type: 'table', head: ['Zone', 'Blunt', 'Penetrating'], rows: [['1 Central', 'Explore', 'Explore'], ['2 Flank', 'Only if expanding, pulsatile or bleeding', 'Explore'], ['3 Pelvic', "Don't open: see pelvic haemorrhage", 'Explore, with proximal and distal control first']], firstWidth: 80 },
    ],
  },
  {
    heading: 'Vessels: shunt or tie',
    blocks: [
      { type: 'bullets', items: ['Shunt arteries that must stay open, such as the SMA or common and external iliac arteries; sterile tubing will do. Repair at the relook.', 'Tie veins and vessels you can live without: infrarenal IVC, iliac veins, internal iliac artery. Expect leg swelling after major venous ligation.', 'Complex vascular repair does not belong in the first operation.'] },
      { type: 'slot', label: 'Placing a temporary vascular shunt' },
    ],
  },
];
const BLEED_SUMMARY = ['Liver: restore shape and pack around it; Pringle and note the time.', 'Spleen: take it out.', 'Know the three retroperitoneal zones.', 'Shunt what you must keep, tie what you can lose.'];
const BLEED_QUIZ: Question[] = [
  { q: 'How should a bleeding liver be packed?', options: ['Deep into the laceration', 'Restore its shape and pack around it, not into the tear', 'Leave it unpacked', 'Only behind the IVC'], answer: 1, why: 'Packs around the liver press the torn surfaces together.' },
  { q: 'Bleeding continues despite a good Pringle. What is the likely source?', options: ['Hepatic veins or retrohepatic IVC', 'The portal vein', 'The common hepatic artery', 'The gallbladder'], answer: 0, why: 'The Pringle stops inflow, not venous back-bleeding.' },
  { q: 'What should be done with a bleeding spleen in a patient needing damage control?', options: ['Splenorrhaphy', 'Partial splenectomy', 'Leave it alone', 'Splenectomy'], answer: 3, why: 'Not the time to try saving it.' },
  { q: 'A stable blunt pelvic (zone 3) haematoma is found at laparotomy. What should you do?', options: ['Open it immediately', 'Explore it with a clamp', 'Leave it unopened; packing, angiography or fixation', 'Drain it'], answer: 2, why: 'Opening it releases the tamponade.' },
  { q: 'Which vessel is usually shunted rather than tied?', options: ['The infrarenal IVC', 'The superior mesenteric artery', 'The internal iliac artery', 'A lumbar vein'], answer: 1, why: 'Tying the SMA would lose the midgut.' },
];

/* ---------------- 5. Contamination ---------------- */

const CONTAM: Section[] = [
  {
    heading: 'Contain, don’t reconstruct',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'bullets', items: ['Small holes: a quick single-layer suture or staples.', 'Bigger injuries: resect with a linear stapler and leave the ends closed, in discontinuity.', 'No anastomosis and no stoma at the first operation: both are decided at the relook.', 'Very quick option: a tape tie above and below the injury.'] },
    ],
  },
  {
    heading: 'Duodenum, pancreas and bladder',
    blocks: [
      { type: 'bullets', items: ['Duodenum and pancreas: control bleeding, close obvious holes and drain widely. Never a major resection such as a Whipple at the first operation.', 'Bladder: close an intraperitoneal rupture quickly, or use a catheter and drain.', 'Wash out with warm saline before temporary closure.'] },
    ],
  },
];
const CONTAM_SUMMARY = ['Stop soiling fast.', 'Staple off damaged bowel and leave it in discontinuity.', 'No anastomosis or stoma first time.', 'Drain the pancreas and duodenum; never resect.'];
const CONTAM_QUIZ: Question[] = [
  { q: 'A segment of small bowel is badly damaged in a patient needing damage control. What should you do?', options: ['Resect and hand-sew an anastomosis', 'Staple it off and leave the bowel in discontinuity', 'Form an end ileostomy', 'Leave it alone'], answer: 1, why: 'Contain now, reconstruct at the relook.' },
  { q: 'When is the decision about an anastomosis or stoma made?', options: ['At the first operation', 'Only in outpatients', 'At the relook, once the patient is stable', 'Never'], answer: 2, why: 'Once the physiology is corrected.' },
  { q: 'What is the damage control approach to a complex pancreaticoduodenal injury?', options: ['Control bleeding, close obvious holes and drain widely', "Whipple's procedure", 'Distal pancreatectomy', 'Total pancreatectomy'], answer: 0, why: 'Major resection is never part of the first operation.' },
  { q: 'What is a very quick way to control a bowel injury if you must leave theatre now?', options: ['A two-layer anastomosis', 'A stoma', 'A feeding jejunostomy', 'A tape tie above and below the injury'], answer: 3, why: 'It stops soiling in seconds.' },
  { q: 'What should be done before temporary closure?', options: ['A warm saline washout', 'A cold saline washout', 'Iodine soaks', 'Nothing'], answer: 0, why: 'Warm, to help with hypothermia.' },
];

/* ---------------- 6. Pelvis ---------------- */

const PELVIS: Section[] = [
  {
    heading: 'Where the blood comes from',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'About 85% of pelvic fracture bleeding is venous or from bone, which packing and fixation help. A smaller share is arterial, which angiography and embolisation treat.' },
    ],
  },
  {
    heading: 'Binder, packing, embolisation, fixation',
    blocks: [
      { type: 'steps', lead: true, items: ['Pelvic binder. Early, over the greater trochanters, not the iliac crests. Leave it on until the pelvis is fixed.', 'Preperitoneal packing. A short low midline or Pfannenstiel incision, staying out of the peritoneum; pack the space beside the bladder on each side, usually three packs a side.', 'Angioembolisation. For ongoing arterial bleeding. Know how long IR takes to arrive, and whether there is a hybrid theatre.', 'External fixation. By orthopaedics, to stabilise the pelvis.'] },
      { type: 'p', text: 'Agree the pathway with orthopaedics and radiology in advance.' },
      { type: 'slot', label: 'Preperitoneal pelvic packing (animation)' },
    ],
  },
];
const PELVIS_SUMMARY = ['Most pelvic bleeding is venous or from bone.', 'Binder over the greater trochanters.', 'Preperitoneal packing, angiography and fixation work together.'];
const PELVIS_QUIZ: Question[] = [
  { q: 'Where should a pelvic binder be placed?', options: ['Over the iliac crests', 'Over the greater trochanters', 'Around the waist', 'Over the knees'], answer: 1, why: 'That is where it closes the pelvic ring.' },
  { q: 'What is the main source of most pelvic fracture bleeding?', options: ['The aorta', 'The femoral artery', 'Veins and bone', 'The bladder'], answer: 2, why: 'About 85% is venous or bony.' },
  { q: 'What treats ongoing arterial pelvic bleeding?', options: ['Angioembolisation', 'A tighter binder alone', 'TXA alone', 'A laparotomy'], answer: 0, why: 'Arterial bleeding needs IR or surgical control.' },
  { q: 'Preperitoneal packing goes into which space?', options: ['The peritoneal cavity', 'The lesser sac', 'The chest', 'Beside the bladder, outside the peritoneum'], answer: 3, why: 'Staying extraperitoneal keeps the tamponade.' },
  { q: 'How many packs are usually placed on each side?', options: ['One', 'About three', 'Ten', 'None'], answer: 1, why: 'Usually three a side.' },
];

/* ---------------- 7. Closure, ICU, relook ---------------- */

const CLOSE: Section[] = [
  {
    heading: 'Leave the fascia open',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'Closing a swollen abdomen under tension causes abdominal compartment syndrome.' },
      { type: 'steps', lead: true, items: ['Plastic sheet. Perforated, over the bowel and tucked under the abdominal wall.', 'Foam or towels with drains. Over the sheet.', 'Seal and suction. Adhesive film, then low continuous suction. A commercial system if your unit stocks one.'] },
      { type: 'p', text: 'A Bogotá bag (a sterile bag sewn to the skin edges) is an option if nothing else is available.' },
      { type: 'slot', label: 'Negative pressure temporary closure' },
    ],
  },
  {
    heading: 'Handover and ICU',
    blocks: [
      { type: 'bullets', items: ['Before leaving theatre, write down injuries found, what was done, how many packs are in, and the plan. Hand over in person.', 'In ICU: warm, correct acidosis, clotting and calcium.', 'Still needing blood despite normal clotting: back to theatre early.'] },
    ],
  },
  {
    heading: 'Abdominal compartment syndrome',
    blocks: [
      { type: 'p', text: 'Measure bladder pressure. Above 20 mmHg with new organ failure (rising ventilator pressures, falling urine output) means compartment syndrome: decompress, even if the abdomen is already "open".' },
    ],
  },
  {
    heading: 'The relook',
    blocks: [
      { type: 'p', text: 'Usually at 24–48 hours, once warm, not acidotic and with normal clotting. Remove packs, look for missed injuries and do the definitive repairs. Close the fascia if it comes together without tension; if not, keep it open aiming to close within about a week.' },
    ],
  },
];
const CLOSE_SUMMARY = ['Leave the fascia open; negative pressure temporary closure.', 'Record the packs and hand over in person.', 'Bladder pressure over 20 mmHg with new organ failure: compartment syndrome.', 'Relook at 24–48 hours once physiology is corrected.'];
const CLOSE_QUIZ: Question[] = [
  { q: 'Why is the fascia left open after damage control?', options: ['It heals better', 'Closing under tension causes abdominal compartment syndrome', 'To save time only', 'So the patient can eat'], answer: 1, why: 'The bowel and wall swell after resuscitation.' },
  { q: 'What finding means abdominal compartment syndrome?', options: ['Bladder pressure above 20 mmHg with new organ failure', 'Bladder pressure of 5 mmHg', 'A soft abdomen', 'A temperature of 37 °C'], answer: 0, why: 'Raised pressure plus organ dysfunction.' },
  { q: 'When is the relook usually done?', options: ['Within 2 hours, whatever the physiology', 'After 2 weeks', 'At 24–48 hours, once warm, not acidotic and clotting normally', 'Only if the patient deteriorates'], answer: 2, why: 'Once ICU has corrected the physiology.' },
  { q: 'What must be recorded before leaving theatre?', options: ['The weight of the packs', 'The start time only', 'Nothing', 'The number of packs left in'], answer: 3, why: 'So none are left behind at the relook.' },
  { q: 'A patient in ICU keeps needing blood despite normal clotting. What should happen?', options: ['Early return to theatre', 'Wait for the planned relook', 'Stop transfusing', 'Give more crystalloid'], answer: 0, why: 'Ongoing surgical bleeding needs surgical control.' },
];

/* ---------------- 8. Decisions under pressure ---------------- */
// For now a scenario quiz. Later: rebuilt as timed challenges with the existing challenge mechanic.

const DECIDE: Section[] = [
  {
    heading: 'How this skill works',
    blocks: [
      { type: 'note', text: DRAFT },
      { type: 'p', text: 'Each question is a short scenario with observations and results. Choose what you would do. A timed version, with penalties for mistakes, is coming.' },
    ],
  },
];
const DECIDE_SUMMARY = ['Watch the physiology, not the clock alone.', 'Stop early when the lethal diamond appears.', 'Leave contained retrohepatic and blunt pelvic haematomas alone.', 'Decompress for compartment syndrome.'];
const DECIDE_QUIZ: Question[] = [
  { q: 'Stab wound, 35 minutes into a laparotomy. Two small bowel holes repaired. Temperature 34.6 °C, pH 7.12, 12 units transfused. There is a colon injury. What next?', options: ['Repair the colon and anastomose', 'Staple off the colon and close temporarily', 'Form a stoma', 'Run the bowel again'], answer: 1, why: 'Cold, acidotic and heavily transfused: finish fast and get to ICU.' },
  { q: 'Road traffic collision, blunt injury. At laparotomy there is a non-expanding pelvic haematoma. What do you do?', options: ['Open it', 'Pack the peritoneal cavity only', 'Leave it, check the binder and call IR', 'Drain it'], answer: 2, why: 'A blunt zone 3 haematoma is not opened.' },
  { q: 'Liver packed and a good Pringle, but dark bleeding continues from behind the liver. What next?', options: ['Repack firmly and leave it', 'Mobilise the liver to find the injury', 'Tie the hepatic artery', 'Remove the packs and look again'], answer: 0, why: 'A retrohepatic venous injury contained by packing is best left.' },
  { q: 'The common iliac artery is transected in an unstable patient. What do you do?', options: ['Formal graft repair now', 'Tie it', 'Insert a temporary shunt', 'Leave it bleeding into packs'], answer: 2, why: 'Shunt now, repair at the relook.' },
  { q: 'Six hours after surgery: bladder pressure 26 mmHg, urine 5 ml an hour, rising airway pressures. What now?', options: ['Give furosemide', 'Wait for the relook', 'More fluid', 'Decompress the abdomen'], answer: 3, why: 'This is abdominal compartment syndrome.' },
];

const skill = (i: number, title: string, read: string, sections: Section[], summary: string[], quiz: Question[], watch: string): Skill => ({
  number: DCS_FIRST + i,
  branch: 'dcs',
  title,
  lesson: [
    { type: 'about', title: read, sections },
    { type: 'video', key: 'v1', title: watch, source: null },
    { type: 'summary', points: summary },
  ],
  quiz,
});

export const DCS_SKILLS: Skill[] = [
  skill(0, DCS_SPOKE[0], 'The principles', PRINCIPLES, PRINCIPLES_SUMMARY, PRINCIPLES_QUIZ, 'Watch: what damage control means'),
  skill(1, DCS_SPOKE[1], 'Resuscitation', RESUS, RESUS_SUMMARY, RESUS_QUIZ, 'Watch: damage control resuscitation'),
  skill(2, DCS_SPOKE[2], 'Open, pack, find', LAP, LAP_SUMMARY, LAP_QUIZ, 'Watch: the trauma laparotomy'),
  skill(3, DCS_SPOKE[3], 'Solid organs and vessels', BLEED, BLEED_SUMMARY, BLEED_QUIZ, 'Watch: packing the liver and placing a shunt'),
  skill(4, DCS_SPOKE[4], 'Contain, don’t reconstruct', CONTAM, CONTAM_SUMMARY, CONTAM_QUIZ, 'Watch: stapling off damaged bowel'),
  skill(5, DCS_SPOKE[5], 'The pelvis', PELVIS, PELVIS_SUMMARY, PELVIS_QUIZ, 'Watch: preperitoneal pelvic packing'),
  skill(6, DCS_SPOKE[6], 'Closure and the relook', CLOSE, CLOSE_SUMMARY, CLOSE_QUIZ, 'Watch: negative pressure temporary closure'),
  skill(7, DCS_SPOKE[7], 'Scenarios', DECIDE, DECIDE_SUMMARY, DECIDE_QUIZ, 'Watch: making the call'),
];
