// Surgical radiology spoke. Skill 1, Plain X-rays: a SAMPLE built to show the layout, 20 Nov 2026.
// The text is a placeholder draft and the films are "image to come" slots; the final content comes from a
// consultant radiologist using the content template (Claude Docs: "Surgical Radiology – content template").
import type { Question, Section, Skill } from './content';

export const RAD_FIRST = 101; // radiology skills are numbered from 101, shown as 1, 2 …

const SAMPLE = 'Sample: this text is a placeholder draft to show the layout. The final text and the X-rays will come from a consultant radiologist.';

const PAGES: Section[] = [
  {
    heading: 'Why and when',
    blocks: [
      { type: 'note', text: SAMPLE },
      { type: 'p', text: 'In many hospitals CT has replaced the plain film as the main test for an acute abdomen. Plain films are still quick, cheap and easy to get, and you will be asked to look at them.' },
      { type: 'bullets', items: ['Erect chest X-ray: when a perforation is suspected, to look for free air under the diaphragm.', 'Abdominal X-ray: when obstruction is suspected, to look at the gas pattern and how wide the bowel is.', 'Going straight to CT: when to skip the plain film is for the radiologist to write.'] },
    ],
  },
  {
    heading: 'The erect chest film',
    blocks: [
      { type: 'p', text: 'Free air rises to the highest point. With the patient sitting upright for about 10 minutes before the film, it collects as a thin dark crescent under one or both domes of the diaphragm.' },
      { type: 'steps', lead: true, items: ['Check the film is erect. Look for a fluid level in the stomach bubble.', 'Look under the right dome. Free air is easiest to see here, between the liver and the diaphragm.', 'Look under the left dome. Take care not to mistake the stomach bubble or bowel for free air.'] },
      { type: 'slot', label: 'A normal erect chest X-ray' },
      { type: 'slot', label: 'Free air under the diaphragm: plain' },
      { type: 'slot', label: 'Free air under the diaphragm: marked' },
    ],
  },
  {
    heading: 'The abdominal film',
    blocks: [
      { type: 'p', text: 'Look at the gas pattern, then measure the bowel. A rule many juniors remember is 3, 6, 9: dilated if the small bowel is over 3 cm, the colon over 6 cm, or the caecum over 9 cm.' },
      { type: 'table', head: ['', 'Small bowel', 'Large bowel'], rows: [['Where', 'Central', 'Around the edge'], ['Folds', 'Cross the whole width', 'Haustra cross part of the way'], ['Dilated over', '3 cm', '6 cm (caecum 9 cm)']], firstWidth: 70 },
      { type: 'slot', label: 'A normal abdominal X-ray' },
      { type: 'slot', label: 'Small bowel obstruction: plain and marked' },
      { type: 'slot', label: 'Large bowel obstruction: plain and marked' },
    ],
  },
  {
    heading: 'Signs to know',
    blocks: [
      { type: 'bullets', items: ["Rigler's sign: both sides of the bowel wall are visible, because there is gas inside and outside it. A sign of free air on a film taken lying down.", 'Coffee-bean sign: a hugely dilated loop of sigmoid colon folded on itself, seen in sigmoid volvulus.', 'Gas in the biliary tree: a branching pattern over the liver, after an ERCP or in gallstone ileus.'] },
      { type: 'slot', label: "Rigler's sign" },
      { type: 'slot', label: 'Coffee-bean sign (sigmoid volvulus)' },
      { type: 'slot', label: 'Gas in the biliary tree' },
    ],
  },
  {
    heading: 'Pitfalls',
    blocks: [
      { type: 'bullets', items: ["Chilaiditi's sign: bowel tucked between the liver and the diaphragm can look like free air. Look for haustra crossing the gas.", 'A film taken lying down can miss free air. If perforation is suspected, ask for an erect chest film or a CT.', 'A normal abdominal film does not rule out obstruction: loops full of fluid instead of gas hardly show.', 'More pitfalls: for the radiologist to add.'] },
      { type: 'slot', label: "Chilaiditi's sign" },
    ],
  },
];

const SUMMARY = [
  'Erect chest X-ray for suspected perforation; abdominal X-ray for suspected obstruction.',
  'Sit the patient upright for about 10 minutes before an erect film.',
  'Free air shows as a dark crescent under the diaphragm, easiest to see on the right.',
  'Dilated bowel: small bowel over 3 cm, colon over 6 cm, caecum over 9 cm.',
  "Know Rigler's sign, the coffee-bean sign and gas in the biliary tree, and don't be fooled by Chilaiditi's sign.",
];

const QUIZ: Question[] = [
  { q: 'On an abdominal X-ray, the small bowel is dilated when it is wider than:', options: ['1.5 cm', '3 cm', '6 cm', '9 cm'], answer: 1, why: 'The 3, 6, 9 rule: small bowel over 3 cm, colon over 6 cm, caecum over 9 cm.' },
  { q: 'On a film taken lying down, both sides of the bowel wall are clearly visible. What does this suggest?', options: ['Free air in the abdomen', 'Small bowel obstruction', 'Sigmoid volvulus', 'A normal film'], answer: 0, why: "Rigler's sign: gas inside and outside the bowel outlines both sides of its wall." },
  { q: 'The coffee-bean sign is seen in:', options: ['Gallstone ileus', 'Sigmoid volvulus', 'A perforated duodenal ulcer', 'Small bowel obstruction'], answer: 1, why: 'A hugely dilated loop of sigmoid colon folds on itself into a coffee-bean shape.' },
  { q: 'Before an erect chest X-ray for a suspected perforation, the patient should sit upright for about:', options: ['No time at all', '1 minute', '10 minutes', '1 hour'], answer: 2, why: 'About 10 minutes lets free air rise to sit under the diaphragm.' },
  { q: 'Gas lies between the liver and the right diaphragm, with folds crossing it. What is the most likely explanation?', options: ['Free air from a perforation', 'Bowel tucked under the diaphragm (Chilaiditi’s sign)', 'A subphrenic abscess', 'Gas in the biliary tree'], answer: 1, why: "Haustra crossing the gas mean it is inside bowel: Chilaiditi's sign, not free air." },
];

export const PLAIN_XRAYS_SKILL: Skill = {
  number: RAD_FIRST,
  branch: 'rad',
  title: 'Plain X-rays',
  lesson: [
    { type: 'video', key: 'v1', title: 'Watch: reading the plain film', source: null },
    { type: 'about', title: 'Reading plain X-rays', sections: PAGES },
    { type: 'summary', points: SUMMARY },
  ],
  quiz: QUIZ,
};

export const RADIOLOGY_SKILLS: Skill[] = [PLAIN_XRAYS_SKILL];
