// Blue limb, skill II: Diathermy. Content approved by David (source: .drafts/diathermy-content.md); generator photo his.
import type { Question, Section, Skill } from './content';

const SECTIONS: Section[] = [
  {
    heading: "What diathermy is",
    blocks: [
      { type: 'p', text: "Diathermy (also called electrosurgery) uses a high-frequency electrical current to heat tissue. Used one way, it cuts through tissue; used another, it seals small blood vessels to stop bleeding. It is one of the most used tools in surgery, which is why every surgeon needs to understand how it works and how it can cause harm." },
    ],
  },
  {
    heading: "How it works: the basic physics",
    blocks: [
      { type: 'bullets', items: ["High frequency. Mains electricity alternates at 50 Hz, which stimulates nerves and muscle and can stop the heart. Diathermy alternates at a far higher frequency, typically around 300 kHz to 3 MHz. At that speed nerves and muscle cannot respond, so the current heats tissue without shocking the patient.", "Heat comes from resistance. As current passes through tissue, the tissue's resistance turns electrical energy into heat.", "Current density is what matters. The same current concentrated into a tiny area produces intense heat; spread over a large area it produces almost none. That is the whole principle: a small active tip heats tissue strongly, while the current leaves the body over a large area without burning it.", "A complete circuit is always needed. Current must flow from the generator, through the patient and back again."] },
    ],
  },
  {
    heading: "Monopolar and bipolar",
    blocks: [
      { type: 'bullets', items: ["Monopolar. The current flows from the active electrode (the pencil or the instrument you touch with it), through the patient's body, to a large return electrode (the patient plate) stuck to the skin, and back to the generator. The current density is high at the tip and low at the plate. Monopolar can cut and coagulate and works well over large areas, but the current passes through the patient on its way to the plate.", "Bipolar. Both electrodes are in the instrument, usually the two tips of a pair of forceps. The current flows only through the tissue held between the tips. No patient plate is needed, much less power is used, and the heat stays where you put it. Standard bipolar forceps coagulate but do not cut."] },
    ],
  },
  {
    heading: "The equipment",
    blocks: [
      { type: 'image', source: require('./assets/photos/diathermy-generator.jpg'), aspect: 1300 / 568, label: "The front of a diathermy generator, set to 35 W cut and 35 W coag" },
      { type: 'note', text: "A diathermy generator: monopolar sockets on each side, bipolar bottom left, and the power for each mode on the screen." },
      { type: 'bullets', items: ["The generator: the box that produces the current. It shows the power for each mode and sounds a tone when the diathermy is active.", "The finger-switch pencil (monopolar): a hand-held pencil with two buttons. The yellow button is cut and the blue button is coag. Some setups use a foot pedal instead, coloured the same way.", "The patient plate (return electrode): the large sticky pad that collects the current from the patient in monopolar diathermy.", "Bipolar forceps: forceps whose two tips are the two electrodes, usually activated with a foot pedal.", "The holster (quiver): where the pencil lives between uses."] },
    ],
  },
  {
    heading: "Settings",
    blocks: [
      { type: 'bullets', items: ["Cut: a continuous current that heats cells so fast they vaporise, dividing tissue with little coagulation.", "Coag: current in short bursts at a higher voltage, which dries tissue out and seals small vessels. Spray (fulguration) uses sparks to coagulate a wider surface.", "Blend: a mix of the two, cutting with some sealing of the edges.", "Power is set in watts. Higher power means more heat, faster, and more damage to the tissue around it.", "Routine settings: monopolar cut 35 W and coag 35 W; bipolar 20 W. These suit most general surgery; your hospital or generator may differ.", "Start low: use the lowest setting that works, and turn up only if it is not doing the job. A dirty, charred tip is a common reason it seems weak: clean it before turning up the power.", "The plate alarm: if the generator alarms about the return electrode, stop and check that the plate is fully stuck down and connected. Never ignore it or turn it off."] },
    ],
  },
  {
    heading: "When to use which",
    blocks: [
      { type: 'bullets', items: ["Monopolar: cutting through fat and fascia, opening tissue planes, and coagulating bleeding over a wide area. Also useful for \"buzzing\" a vessel held in forceps.", "Bipolar: delicate work and anywhere heat spread would be dangerous: near nerves, in neurosurgery, on small vessels, and on the fingers, penis or ears. In those areas, monopolar current is forced through a narrow part of the body on its way out and can cause a burn there or cut off the blood supply.", "Bipolar is also the safer choice in a patient with a pacemaker or other implanted device (see section 9)."] },
    ],
  },
  {
    heading: "Using it safely: before you start",
    blocks: [
      { type: 'bullets', items: ["Patient plate (monopolar): on clean, dry, hair-free skin over well-supplied muscle, such as the thigh or buttock, as close to the operation as practical. Not over bone, scars, tattoos or metal implants, and with full contact all over. Most generators have a split plate that alarms if contact is poor.", "Prep: let alcohol-based skin preparation dry fully, and don't let it pool under the patient or drapes.", "Patient: not touching any metal on the table, and jewellery removed or covered.", "Settings: check the mode and power before starting (see Settings)."] },
    ],
  },
  {
    heading: "Using it safely: while you use it",
    blocks: [
      { type: 'bullets', items: ["Activate only with the tip on or very close to the tissue you mean to treat, and only when you can see it.", "Coagulating a vessel: hold it precisely with forceps and touch the diathermy to the forceps, away from other tissue. With bipolar forceps, grip just the vessel and let it blanch, without charring.", "Keep the tip clean: char raises resistance and makes it work less well.", "Use short bursts.", "Return the pencil to its holster (quiver) after every use, never on the drapes or the patient."] },
    ],
  },
  {
    heading: "Risks and how to avoid them",
    blocks: [
      { type: 'bullets', items: ["Burns at the plate: from poor contact or a plate peeling off. Place it well and check it.", "Burns elsewhere: where the patient touches metal, or under ECG electrodes. Modern generators make this rarer, but keep the patient off metal.", "Fire: alcohol prep that hasn't dried, high oxygen near the airway, bowel gas. Let prep dry, and take care in head and neck surgery.", "Accidental activation: an active pencil left on the patient. Always holster it.", "Heat spread: damage to bowel, nerves or vessels beside the target. Use the lowest power, short bursts, and bipolar near delicate structures."] },
    ],
  },
  {
    heading: "Pacemakers, ICDs and other implants",
    blocks: [
      { type: 'p', text: "Diathermy current can interfere with an implanted cardiac device. It can stop a pacemaker pacing, make the device switch modes, or make an ICD wrongly detect a dangerous rhythm and deliver a shock." },
    ],
  },
  {
    heading: "Implanted devices: before surgery",
    blocks: [
      { type: 'bullets', items: ["Identify the device at pre-operative assessment: what it is, why it was fitted, whether the patient depends on pacing, and when it was last checked.", "Involve the cardiac physiology (pacing) team. An ICD usually has its shock therapies switched off for surgery, by reprogramming or with a magnet as local policy directs, with external defibrillator pads on the patient. A pacing-dependent patient may need the device reprogrammed."] },
    ],
  },
  {
    heading: "Implanted devices: during surgery",
    blocks: [
      { type: 'bullets', items: ["Use bipolar wherever possible.", "If monopolar is essential, place the plate so the current path between the operation and the plate stays well away from the device and its leads (at least 15 cm). Use short, irregular bursts at the lowest effective power.", "Use continuous ECG monitoring plus a second check of the pulse (for example pulse oximetry), and have a defibrillator ready."] },
    ],
  },
  {
    heading: "Implanted devices: after surgery",
    blocks: [
      { type: 'bullets', items: ["Have the device checked, and switch any therapies back on before the patient leaves a monitored area.", "Other implants (cochlear implants, deep brain or spinal cord stimulators, insulin pumps): follow the manufacturer's advice. Bipolar is usually preferred, and monopolar is often avoided near the device."] },
      { type: 'note', text: 'Based on BHRS guidance on the perioperative management of cardiac devices, as summarised in NHS perioperative guidelines. Follow your hospital\'s policy.' },
    ],
  },
];

const SUMMARY: string[] = ["Diathermy uses high-frequency current to heat tissue: high enough that it doesn't shock nerves or the heart.", "The heat comes from current density: concentrated at the small tip, spread out at the plate.", "In monopolar diathermy, current passes through the patient to a return plate. In bipolar diathermy, it passes only between the two forceps tips.", "Bipolar is for delicate structures, narrow parts of the body such as fingers and the penis, and patients with implanted devices.", "Routine settings: monopolar 35 W cut and 35 W coag, bipolar 20 W. Start low.", "Place the plate well, let prep dry, and always holster the pencil.", "For pacemakers and ICDs: identify the device beforehand, involve the pacing team, use bipolar if possible, and have the device checked afterwards."];

const QUIZ: Question[] = [
  { q: "Why doesn't diathermy current make the patient's muscles contract or stop the heart?", options: ["Very low voltage", "High frequency, too fast for nerves and muscle to respond", "It is direct current", "The patient is anaesthetised"], answer: 1, why: "Above about 100 kHz, nerves and muscle cannot respond. Anaesthesia does not stop the heart responding to current." },
  { q: "Why does the patient plate not burn the skin?", options: ["The current is spread over a large area, so the current density is low", "It is insulated", "Current only flows at the active tip", "It is cooled by the generator"], answer: 0, why: "Spread over a large area, the current density at the plate is too low to heat the skin." },
  { q: "In bipolar diathermy, current flows:", options: ["Only through the tissue between the two forceps tips", "From the forceps to the patient plate", "Through the whole body", "Only when cutting"], answer: 0, why: "Both electrodes are the forceps tips, so the current passes only through the tissue held between them." },
  { q: "Which is the best place for the patient plate?", options: ["Over the hip replacement", "Clean, dry, hair-free skin over the thigh muscle", "Over a bony prominence such as the sacrum", "On a scar near the incision"], answer: 1, why: "Clean, dry, hair-free skin over well-supplied muscle, away from bone, scars and metal implants." },
  { q: "You need to stop bleeding from a digital artery on a finger. Which is safest?", options: ["Monopolar on coag", "Bipolar", "Monopolar on cut", "Monopolar on spray"], answer: 1, why: "In a narrow part of the body, monopolar current is concentrated on its way out and can burn tissue or cut off the blood supply." },
  { q: "Which current setting cuts with the least coagulation?", options: ["Continuous low-voltage (cut)", "Interrupted high-voltage (coag)", "Spray (fulguration)", "Blend"], answer: 0, why: "A continuous low-voltage current vaporises cells and divides tissue with little coagulation." },
  { q: "Your monopolar diathermy seems weak. What should you do first?", options: ["Clean the charred tip", "Double the power", "Switch to cut", "Ignore the plate alarm"], answer: 0, why: "Char raises resistance. Clean the tip before turning up the power, and always start low." },
  { q: "What is the main fire risk to prevent before using diathermy?", options: ["Saline-soaked swabs", "Alcohol skin prep that hasn't dried", "Iodine-free prep", "Using bipolar forceps"], answer: 1, why: "Alcohol prep that has not dried can catch fire." },
  { q: "On a finger-switch diathermy pencil, the blue button is:", options: ["Cut", "Blend", "Coag", "Bipolar"], answer: 2, why: "Yellow is cut, blue is coag." },
  { q: "A patient with an ICD needs a laparotomy. Which is correct?", options: ["No precautions are needed with modern devices", "Involve the pacing team: the ICD's shock therapies are usually switched off, defibrillator pads are applied, and the device is checked afterwards", "Use monopolar with the plate on the chest near the device", "Cancel the operation: diathermy can never be used"], answer: 1, why: "The pacing team switches off shock therapies, defibrillator pads go on, and the device is checked afterwards." },
];

export const DIATHERMY_SKILL: Skill = {
  number: 15,
  branch: 'blue',
  title: 'Diathermy',
  lesson: [
    { type: 'about', sections: SECTIONS.slice(0, 4) },
    { type: 'video', key: 'v1', title: 'Watch: the finger-switch pencil and bipolar forceps', source: null },
    { type: 'about', sections: SECTIONS.slice(4) },
    { type: 'summary', points: SUMMARY },
  ],
  quiz: QUIZ,
};
