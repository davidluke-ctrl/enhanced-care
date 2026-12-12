// Blue limb, skill III: Advanced haemostasis. Content approved by David (source: .drafts/advanced-haemostasis-content.md).
// Generic names throughout; the optional brand-name line is left out until sponsorship is settled.
import type { Question, Section, Skill } from './content';

const BEFORE: Section[] = [
  {
    heading: "Why these devices exist",
    blocks: [
      { type: 'p', text: "Tying every vessel takes time, and ordinary diathermy can only seal small ones. Energy devices seal and divide vessels and tissue in one step, which makes operations faster and keeps bleeding down, in open and keyhole surgery alike. The two main types work in quite different ways, so it is worth knowing what each one is doing." },
    ],
  },
  {
    heading: "What ordinary bipolar can't do",
    blocks: [
      { type: 'p', text: "Ordinary bipolar forceps heat whatever is between the tips for as long as the pedal is pressed. That works well on small vessels, but it is unreliable on larger ones. It can char and stick, heat spreads further the longer it runs, and it cannot divide tissue." },
    ],
  },
  {
    heading: "Advanced bipolar (vessel sealing) devices",
    blocks: [
      { type: 'bullets', items: ["How it works: the jaws clamp the tissue firmly, then deliver bipolar energy in a controlled way. The generator measures the tissue's resistance as it heats and adjusts the energy. It stops automatically when the seal is complete, and a tone tells you it is done.", "What it does to the vessel: the high pressure and controlled heat fuse the collagen and elastin in the vessel wall into a permanent seal, which holds well above normal blood pressure.", "What it seals: vessels up to 7 mm across, as well as lymphatics and bundles of tissue.", "The blade: most have a knife built into the jaws, so once the seal is made you divide it in the middle of the sealed band.", "Typical uses: dividing bowel mesentery and omentum, and dissection in open and keyhole operations."] },
    ],
  },
  {
    heading: "Ultrasonic devices",
    blocks: [
      { type: 'bullets', items: ["How it works: no electricity passes through the patient. One jaw (the active blade) vibrates very fast, about 55,000 times a second. The friction heats the tissue and turns its protein into a sticky coagulum that seals vessels, while the blade cuts.", "The jaws: an active vibrating blade and a pad that holds the tissue against it.", "What it seals: vessels up to 5 mm across, or up to 7 mm in some devices with a dedicated sealing mode.", "Typical uses: fine dissection where precision matters, in keyhole and open surgery.", "Mist: it produces a fine vapour rather than smoke."] },
    ],
  },
  {
    heading: "Combined devices",
    blocks: [
      { type: 'p', text: "Some devices combine advanced bipolar and ultrasonic energy in one instrument, aiming for the sealing strength of one with the precision of the other." },
    ],
  },
  {
    heading: "Side by side",
    blocks: [
      { type: 'table', head: ["", "Advanced bipolar", "Ultrasonic"], rows: [["Energy", "Electrical (bipolar)", "Mechanical vibration"], ["Current through the patient?", "Only between the jaws", "None"], ["Vessels sealed", "Up to 7 mm", "Up to 5 mm (7 mm in some)"], ["Divides tissue?", "Yes, with a built-in blade", "Yes, as it seals"], ["Tells you when done?", "Yes: it stops and sounds a tone", "You judge it"], ["Hot afterwards?", "Jaws warm", "The active blade gets very hot"]], firstWidth: 96 },
    ],
  },
];

const AFTER: Section[] = [
  {
    heading: "Using them safely",
    blocks: [
      { type: 'bullets', items: ["Heat spread: both heat the tissue a few millimetres beyond the jaws. Keep clear of nerves, the ureter and bowel.", "Hot jaws: the ultrasonic blade in particular stays very hot, well above 100 °C, for a short time after firing. Never touch bowel or other tissue with it straight after use.", "Don't exceed the rated vessel size. Larger vessels need ties, clips or staples.", "Don't overfill the jaws: a big bite seals poorly.", "Let the device finish: wait for the tone (advanced bipolar) before dividing.", "Pacemakers: the ultrasonic device is useful here because no electrical current passes through the patient."] },
    ],
  },
];

const SUMMARY: string[] = ["Energy devices seal and divide in one step.", "Advanced bipolar uses pressure and feedback-controlled bipolar energy, seals vessels up to 7 mm and sounds a tone when done.", "Ultrasonic uses vibration, not electricity, and seals vessels up to 5 mm (7 mm in some). The active blade gets very hot.", "Mind heat spread, hot jaws and vessel size limits."];

const QUIZ: Question[] = [
  { q: "How does an advanced bipolar device know when a seal is complete?", options: ["A timer of 10 seconds", "The surgeon watches for charring", "It measures the tissue's resistance and stops itself", "The jaws change colour"], answer: 2, why: "The generator measures the tissue’s resistance as it heats, stops itself when the seal is complete, and sounds a tone." },
  { q: "What is the largest vessel an advanced bipolar device is designed to seal?", options: ["2 mm", "12 mm", "Any size", "7 mm"], answer: 3, why: "Advanced bipolar devices are designed to seal vessels up to 7 mm across." },
  { q: "How does an ultrasonic device seal vessels?", options: ["Electrical current through the jaws", "Freezing the tissue", "Laser energy", "High-frequency vibration creates friction heat that turns protein into a coagulum"], answer: 3, why: "The blade vibrates about 55,000 times a second: the friction heats the tissue and turns its protein into a sticky coagulum." },
  { q: "Does an ultrasonic device pass electrical current through the patient?", options: ["Yes, to a patient plate", "Yes, between the jaws", "No", "Only on cut mode"], answer: 2, why: "The energy is mechanical vibration: no electricity passes through the patient." },
  { q: "Why is an ultrasonic device useful in a patient with a pacemaker?", options: ["It works at low frequency", "It turns the pacemaker off", "It is battery powered", "No current passes through the patient"], answer: 3, why: "With no current passing through the patient, it can’t interfere with the pacemaker." },
  { q: "What is the main risk straight after firing an ultrasonic device?", options: ["It leaves a magnetic field", "The active blade is very hot and can burn nearby tissue", "It sticks to the vessel", "It releases electrical charge"], answer: 1, why: "The active blade stays well above 100 °C for a short time after firing." },
  { q: "What does the knife in an advanced bipolar device do?", options: ["Cuts before sealing", "Removes the char", "Opens the jaws", "Divides the tissue through the middle of the sealed band"], answer: 3, why: "Once the seal is made, the knife divides the tissue through the middle of the sealed band." },
  { q: "Why can ordinary bipolar not replace a vessel sealer on larger vessels?", options: ["It heats without feedback and doesn't reliably seal larger vessels", "It can't conduct current", "It needs a patient plate", "It only cuts"], answer: 0, why: "It heats without feedback, so it doesn’t reliably seal larger vessels." },
  { q: "A vessel is about 9 mm across. What should you do?", options: ["Fire the vessel sealer twice", "Use ordinary bipolar", "Use the ultrasonic device on full power", "Use a tie, clip or stapler instead"], answer: 3, why: "Above the rated vessel size, use ties, clips or staples." },
  { q: "Why should you avoid overfilling the jaws?", options: ["It blunts the blade", "It turns the device off", "A big bite seals poorly", "It cools the jaws"], answer: 2, why: "A big bite seals poorly: keep the bite within the jaws." },
];

export const HAEMOSTASIS_SKILL: Skill = {
  number: 16,
  branch: 'blue',
  title: 'Advanced haemostasis',
  lesson: [
    { type: 'about', sections: BEFORE },
    { type: 'video', key: 'v1', title: 'Watch: energy devices in use', source: null },
    { type: 'about', sections: AFTER },
    { type: 'summary', points: SUMMARY },
  ],
  quiz: QUIZ,
};
