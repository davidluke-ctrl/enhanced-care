// Blue limb, skill IV: Stapling devices. Content approved by David (source: .drafts/staplers-content.md).
// Generic names throughout; the device video waits on sponsorship.
import type { Question, Section, Skill } from './content';

const BEFORE: Section[] = [
  {
    heading: "Why staplers",
    blocks: [
      { type: 'p', text: "Staplers join or close tissue quickly and consistently, and they reach places that are hard to sew, such as deep in the pelvis or through keyhole ports. They don't replace knowing how to sew, but they are used every day in bowel, stomach, lung and vascular surgery." },
    ],
  },
  {
    heading: "Basic principles",
    blocks: [
      { type: 'bullets', items: ["The B shape: each staple closes into a B shape. It holds the tissue firmly while leaving room for blood to reach the cut edge, so the staple line heals.", "Rows: staples are laid in staggered rows, usually two or three on each side, so the line is both haemostatic and airtight.", "The knife: in cutting staplers, a knife runs between the rows as they fire. The tissue is sealed on both sides and divided in the middle.", "Compression: close the jaws and wait a few seconds before firing. This squeezes fluid out of the tissue so the staples form properly.", "Staple height: the staple must suit the tissue. Thin tissue needs short staples; thick tissue needs taller ones. Too short and the staples won't close round the tissue; too tall and the line may bleed or leak."] },
    ],
  },
  {
    heading: "The devices",
    blocks: [
      { type: 'bullets', items: ["Linear cutter: two long jaws that staple and divide. Used to divide bowel and to make side-to-side anastomoses, such as joining two loops of bowel.", "Right-angled linear stapler (non-cutting): lays rows of staples across tissue to close it, without cutting. Used to close the end of bowel, the stomach or the rectum. You cut along the edge with a knife afterwards.", "Curved cutter stapler: a curved head that staples and divides. It is designed to reach deep in the pelvis, for example to divide the rectum during a low anterior resection.", "Circular stapler: joins two tubes end to end, for example bowel to bowel in colorectal surgery, or oesophagus to stomach. It fires a ring of staples and cuts out the inside. Afterwards, check the two rings of tissue it has cut (the \"doughnuts\"): they should be complete all the way round. Sizes are given by diameter.", "Laparoscopic staplers: long, often with an articulating head that bends, so they can be used through keyhole ports.", "Skin staplers: close skin quickly. The staples are taken out with a staple remover, usually after 7 to 14 days depending on the site."] },
    ],
  },
  {
    heading: "Reloads and colours",
    blocks: [
      { type: 'bullets', items: ["Reloads are the cartridges of staples. Most staplers take a new reload for each firing.", "Colour stands for staple height: it tells you how thick a tissue the reload is made for.", "The colour codes differ between manufacturers. In many systems white or grey is for vessels and thin tissue, blue is standard, gold or green is thick, and black is very thick. Others use a different code.", "Always check the chart for the device in your hands, and ask if you're not sure.", "Vascular reloads have short staples close together, for sealing vessels such as a major vessel divided during a resection."] },
    ],
  },
];

const AFTER: Section[] = [
  {
    heading: "Using them safely",
    blocks: [
      { type: 'bullets', items: ["Choose the reload for the tissue, not out of habit.", "Check the jaws before firing: make sure nothing else is caught in them. The classic mistake is stapling across a nasogastric tube.", "Compress and wait before firing.", "Never fire across clips or other metal: the stapler can misfire and the line can fail.", "Check the staple line for bleeding and, where relevant, for leaks.", "If a stapler misfires or won't open, don't force it. Tell the team, and know your device's release steps."] },
    ],
  },
];

const SUMMARY: string[] = ["Staples close into a B shape, in staggered rows, with a knife between the rows in cutting staplers.", "Compress the tissue before firing, and match the staple height to its thickness.", "The main devices are linear cutters, right-angled linear staplers, curved cutters, circular staplers, laparoscopic staplers and skin staplers.", "Colour codes differ between makers: always check the chart.", "Check the jaws, never fire across clips, and check the staple line."];

const QUIZ: Question[] = [
  { q: "Why do staples close into a B shape?", options: ["It is easier to remove", "It cuts the tissue", "It looks neater", "It holds tissue firmly while letting blood reach the cut edge"], answer: 3, why: "The B shape grips the tissue firmly but leaves space for blood to reach the cut edge, so the staple line heals." },
  { q: "What does a linear cutter do?", options: ["Staples without cutting", "Joins tubes end to end", "Staples and divides in one firing", "Closes skin"], answer: 2, why: "A knife runs between the rows as they fire: the tissue is sealed on both sides and divided in the middle." },
  { q: "Which device joins two ends of bowel end to end?", options: ["Linear cutter", "Right-angled linear stapler", "Circular stapler", "Skin stapler"], answer: 2, why: "A circular stapler fires a ring of staples and cuts out the inside, joining two tubes end to end." },
  { q: "After firing a circular stapler, what should you check?", options: ["The colour of the reload", "The skin edges", "That both doughnuts are complete rings", "The patient plate"], answer: 2, why: "Two complete rings of tissue show the staple line has gone all the way round." },
  { q: "What does the colour of a reload tell you?", options: ["The manufacturer", "The staple height, so the tissue thickness it suits", "The price", "The number of firings left"], answer: 1, why: "Colour stands for staple height, which tells you how thick a tissue the reload is made for." },
  { q: "Are reload colour codes the same for every manufacturer?", options: ["Yes, they are standardised", "Only for skin staplers", "No: always check the chart for your device", "Only for vascular reloads"], answer: 2, why: "Each manufacturer has its own code, so check the chart for the device in your hands." },
  { q: "Why compress the tissue and wait before firing?", options: ["To squeeze fluid out so the staples form properly", "To warm the stapler", "To let the knife sharpen", "To check the time"], answer: 0, why: "Compression squeezes fluid out of the tissue so the staples form properly." },
  { q: "What is a classic mistake when stapling near the stomach?", options: ["Stapling across a nasogastric tube", "Using a blue reload", "Firing too slowly", "Checking the staple line"], answer: 0, why: "Always check nothing else is in the jaws before firing; a nasogastric tube is the classic catch." },
  { q: "Why should you not fire across a surgical clip?", options: ["The clip will dissolve", "The stapler can misfire and the staple line can fail", "It blunts the clip", "It changes the reload colour"], answer: 1, why: "Metal in the jaws can make the stapler misfire and the staple line fail." },
  { q: "Which device is designed to divide the rectum deep in the pelvis?", options: ["Skin stapler", "Right-angled linear stapler only", "Circular stapler", "Curved cutter stapler"], answer: 3, why: "Its curved head is designed to reach deep in the pelvis, for example in a low anterior resection." },
];

export const STAPLERS_SKILL: Skill = {
  number: 17,
  branch: 'blue',
  title: 'Stapling devices',
  lesson: [
    { type: 'about', sections: BEFORE },
    { type: 'animation', key: 'a1', title: 'Watch: how a stapler fires', technique: 'staple-fire' },
    { type: 'animation', key: 'a2', title: 'Watch: the staple line', technique: 'staple-line' },
    { type: 'video', key: 'v1', title: 'Watch: staplers in use', source: null },
    { type: 'about', sections: AFTER },
    { type: 'summary', points: SUMMARY },
  ],
  quiz: QUIZ,
};
