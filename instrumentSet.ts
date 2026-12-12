// Blue limb, skill I: the full instrument set (laparotomy tray). Content agreed with David on 19 Nov 2026
// (source: .drafts/laparotomy-tray-content.md). Photos are David's; null means the photo is still to come.
import type { Question, Section, Skill } from './content';

export const TRAY_INTRO: Section[] = [
  {
    heading: 'About the laparotomy tray',
    blocks: [
      { type: 'image', source: require('./assets/photos/laparotomy-set.jpg'), aspect: 1400 / 902, label: 'A laparotomy tray and general set laid out ready for a laparotomy' },
      { type: 'note', text: 'A laparotomy tray and general set, laid out ready for a laparotomy.' },
      { type: 'p', text: "A laparotomy is an operation to open the abdomen. It is done for many different reasons, from a perforated ulcer or a bowel obstruction to trauma, cancer surgery or simply to find out what is wrong. Because the surgeon may not know exactly what they will find, the laparotomy tray (often called the \"major\" or \"general\" set) contains a wide range of instruments: for cutting, holding tissue, controlling bleeding, retracting and closing. Knowing what each one is called and what it is for lets you ask for the right instrument, and understand what the scrub team is passing you." },
      { type: 'p', text: "Many instruments carry the name of the surgeon who designed or popularised them. Knowing a little of who they were helps the names stick." },
    ],
  },
];

export const TRAY_GROUPS: Section[] = [
  {
    heading: "Cutting",
    blocks: [
      { type: 'instrument', name: "Scalpel handles No. 3, 4 and 7", photo: require('./assets/instrument-photos/scalpel-handles.jpg'), use: "The No. 3 takes the smaller blades (10, 11 and 15) for fine work. The No. 4 takes the larger blades (20 to 25), such as the 22 often used for the skin incision of a laparotomy. The No. 7 is long and slender and takes the same small blades as the No. 3, for fine work deeper in a wound.", history: "The two-piece scalpel, with a handle and a replaceable blade, was patented in 1915 by Morgan Parker, whose company became Bard-Parker." },
      { type: 'instrument', name: "Straight Mayo scissors", photo: require('./assets/instrument-photos/mayo-scissors-straight.jpg'), use: "Sturdy scissors with blunt tips for cutting sutures and dressings, not delicate tissue.", history: "Named after the Mayo Clinic in Rochester, Minnesota, founded by the brothers William James Mayo and Charles Horace Mayo." },
      { type: 'instrument', name: "Curved Mayo scissors", photo: require('./assets/instrument-photos/mayo-scissors-curved.jpg'), use: "Heavy curved scissors for cutting tough tissue such as fascia.", history: "As for straight Mayo scissors." },
      { type: 'instrument', name: "Small straight Mayo scissors", photo: require('./assets/instrument-photos/mayo-scissors-small.jpg'), use: "A shorter version of the straight Mayo, for cutting sutures in more superficial work." },
      { type: 'instrument', name: "McIndoe scissors", photo: require('./assets/instrument-photos/mcindoe-scissors.jpg'), use: "Fine, curved dissecting scissors for delicate tissue: the UK equivalent of Metzenbaum scissors. Never use them on sutures: it blunts them.", history: "Sir Archibald McIndoe (1900–1960) was a New Zealand-born plastic surgeon who treated badly burned airmen at East Grinstead during the Second World War. His patients formed the \"Guinea Pig Club\". He was a cousin of Sir Harold Gillies." },
      { type: 'instrument', name: "Nelson scissors", photo: require('./assets/instrument-photos/nelson-scissors.jpg'), use: "Long, curved dissecting scissors for working deep in the abdomen or chest." },
      { type: 'instrument', name: "Dressing scissors", photo: require('./assets/instrument-photos/dressing-scissors.jpg'), use: "General-purpose scissors for cutting dressings, tape and gauze. Keep them away from tissue." },
    ],
  },
  {
    heading: "Dissecting forceps",
    blocks: [
      { type: 'instrument', name: "Gillies forceps", photo: require('./assets/instrument-photos/gillies-forceps.jpg'), use: "Fine toothed forceps for handling skin edges without crushing them.", history: "Sir Harold Gillies (1882–1960), a New Zealand-born surgeon working in Britain, is often called the father of plastic surgery. He rebuilt the faces of soldiers injured in the First World War." },
      { type: 'instrument', name: "Bonney forceps", photo: require('./assets/instrument-photos/bonney-forceps.jpg'), use: "Heavy toothed forceps for gripping tough tissue, such as the sheath when closing the abdomen.", history: "Victor Bonney (1872–1953) was a gynaecological surgeon at the Middlesex Hospital in London. He championed myomectomy, removing fibroids while keeping the womb." },
      { type: 'instrument', name: "Lane's forceps", photo: require('./assets/instrument-photos/lanes-forceps.jpg'), use: "Heavy toothed dissecting forceps for firm tissue.", history: "Sir William Arbuthnot Lane (1856–1943) was a surgeon at Guy's Hospital in London. He developed a \"no-touch\" technique, handling tissue only with instruments to reduce infection, and pioneered fixing fractures with metal plates." },
      { type: 'instrument', name: "McIndoe forceps", photo: require('./assets/instrument-photos/mcindoe-forceps.jpg'), use: "Fine non-toothed dissecting forceps for delicate tissue.", history: "As for McIndoe scissors." },
      { type: 'instrument', name: "DeBakey forceps", photo: require('./assets/instrument-photos/debakey-forceps.jpg'), use: "Long forceps with fine atraumatic ridges for handling bowel and vessels without damaging them.", history: "Michael DeBakey (1908–2008) was an American cardiovascular surgeon in Houston, Texas. He developed the roller pump later used in heart-lung machines and operated on patients into his nineties." },
      { type: 'instrument', name: "Bickford forceps", photo: require('./assets/instrument-photos/bickford-forceps.jpg'), use: "Long dissecting forceps for holding tissue deep in the wound." },
      { type: 'instrument', name: "Packing forceps", photo: require('./assets/instrument-photos/packing-forceps.jpg'), use: "Long forceps for packing swabs or gauze into a wound or cavity, and for taking them out again." },
      { type: 'instrument', name: "Bipolar diathermy forceps (small and large)", photo: require('./assets/instrument-photos/bipolar-forceps.jpg'), use: "Forceps whose two tips are the two electrodes of bipolar diathermy. Current passes only through the tissue held between the tips, to seal small vessels precisely. See the Diathermy skill.", history: "Bipolar forceps were introduced by the American neurosurgeon James Greenwood in 1940, and refined by Leonard Malis in the 1960s." },
    ],
  },
  {
    heading: "Artery forceps (haemostats)",
    blocks: [
      { type: 'instrument', name: "Kocher's forceps", photo: require('./assets/instrument-photos/kochers-forceps.jpg'), use: "Heavy straight forceps with interlocking teeth at the tip, for gripping tough tissue such as fascia. Too traumatic for delicate tissue.", history: "Theodor Kocher (1841–1917) was a Swiss surgeon in Bern who won the Nobel Prize in 1909 for his work on the thyroid gland." },
      { type: 'instrument', name: "Spencer Wells forceps", photo: require('./assets/instrument-photos/spencer-wells-forceps.jpg'), use: "The standard clamp for catching bleeding vessels before tying or diathermy; also used to hold sutures.", history: "Sir Thomas Spencer Wells (1818–1897) was a London surgeon and a pioneer of ovariotomy (removing ovarian cysts) at a time when abdominal surgery was very dangerous. He was surgeon to Queen Victoria's household." },
      { type: 'instrument', name: "Curved mosquito forceps", photo: require('./assets/instrument-photos/mosquito-curved.jpg'), use: "Small, fine artery forceps for catching small vessels precisely.", history: "William Stewart Halsted (1852–1922) of Johns Hopkins Hospital, Baltimore, is credited with popularising them. He also introduced rubber gloves in theatre." },
      { type: 'instrument', name: "Straight mosquito forceps", photo: require('./assets/instrument-photos/mosquito-straight.jpg'), use: "As for the curved mosquito, with straight jaws; also used to hold fine sutures.", history: "As for curved mosquito forceps." },
      { type: 'instrument', name: "Dunhill forceps", photo: require('./assets/instrument-photos/dunhill-forceps.jpg'), use: "Small, fine curved artery forceps for precise control of small vessels.", history: "Sir Thomas Dunhill (1876–1957) was an Australian surgeon who pioneered thyroid surgery for an overactive thyroid, then moved to St Bartholomew's Hospital in London." },
      { type: 'instrument', name: "Roberts forceps", photo: require('./assets/instrument-photos/roberts-forceps.jpg'), use: "Long, curved artery forceps for clamping vessels and pedicles deep in the abdomen." },
      { type: 'instrument', name: "Moynihan forceps", photo: require('./assets/instrument-photos/moynihan-forceps.jpg'), use: "Long, heavy curved forceps for clamping pedicles and vessels deep in the abdomen, for example during gallbladder surgery.", history: "Berkeley Moynihan, Lord Moynihan (1865–1936), was a Leeds surgeon famous for abdominal surgery and gentle handling of tissue. He founded the British Journal of Surgery and became President of the Royal College of Surgeons of England." },
      { type: 'instrument', name: "Lahey forceps", photo: require('./assets/instrument-photos/lahey-forceps.jpg'), use: "Curved dissecting forceps for working round vessels and ducts and passing ties behind them.", history: "Frank Lahey (1880–1953) was an American surgeon who founded the Lahey Clinic in Boston in 1923, known especially for thyroid surgery." },
    ],
  },
  {
    heading: "Tissue-holding forceps",
    blocks: [
      { type: 'instrument', name: "Littlewood forceps", photo: require('./assets/instrument-photos/littlewood-forceps.jpg'), use: "Toothed forceps for holding the edges of skin or peritoneum, for example to lift the peritoneum before opening it.", history: "Usually credited to Harry Littlewood (1861–1921), Professor of Surgery in Leeds, known for abdominal surgery." },
      { type: 'instrument', name: "Allis forceps", photo: require('./assets/instrument-photos/allis-forceps.jpg'), use: "Forceps with interlocking teeth that grip tissue firmly. They can damage it, so they are kept for tough tissue or tissue that will be removed.", history: "Oscar Huntington Allis (1836–1921) was a surgeon in Philadelphia." },
      { type: 'instrument', name: "Babcock forceps", photo: require('./assets/instrument-photos/babcock-forceps.jpg'), use: "Atraumatic forceps with rounded, open jaws that hold bowel, appendix or tubes gently without crushing them.", history: "William Wayne Babcock (1872–1963) was a surgeon at Temple University, Philadelphia." },
      { type: 'instrument', name: "Lane's grasper (Lane's tissue forceps)", photo: require('./assets/instrument-photos/lanes-grasper.jpg'), use: "Heavy ring-handled forceps with toothed jaws for holding tough tissue.", history: "As for Lane's forceps." },
      { type: 'instrument', name: "Duval forceps", photo: require('./assets/instrument-photos/duval-forceps.jpg'), use: "Forceps with triangular, atraumatic jaws, designed for holding lung and also used to hold bowel gently.", history: "Pierre Duval (1874–1941) was a surgeon in Paris." },
      { type: 'instrument', name: "Rampley sponge-holding forceps", photo: require('./assets/instrument-photos/rampley-forceps.jpg'), use: "Long ring-handled forceps that hold a swab for preparing the skin, or for mopping and gentle blunt dissection deep in the wound." },
      { type: 'instrument', name: "Towel clip", photo: require('./assets/instrument-photos/towel-clip.jpg'), use: "Small clips that hold the drapes in place." },
    ],
  },
  {
    heading: "Bowel clamps",
    blocks: [
      { type: 'instrument', name: "Doyen non-crushing bowel clamp", photo: require('./assets/instrument-photos/doyen-clamp.jpg'), use: "Long, non-crushing clamps with flexible jaws that close off bowel gently, stopping contents spilling during a resection without harming the bowel that stays.", history: "Eugène-Louis Doyen (1859–1916) was a Paris surgeon and one of the first to film his own operations." },
      { type: 'instrument', name: "Schumacher crushing bowel clamp", photo: require('./assets/instrument-photos/schumacher-clamp.jpg'), use: "A crushing clamp placed on the part of the bowel that is being removed." },
      { type: 'instrument', name: "Einsell-Foss colon clamp", photo: require('./assets/instrument-photos/einsell-foss-clamp.jpg'), use: "An angled clamp for clamping across the colon or rectum deep in the pelvis." },
    ],
  },
  {
    heading: "Retractors",
    blocks: [
      { type: 'instrument', name: "Langenbeck retractor", photo: require('./assets/instrument-photos/langenbeck-retractor.jpg'), use: "A small handheld retractor with a narrow right-angled blade, for holding back the wound edges.", history: "Bernhard von Langenbeck (1810–1887) was a leading German surgeon in Berlin who trained a generation of European surgeons." },
      { type: 'instrument', name: "Morris retractor", photo: require('./assets/instrument-photos/morris-retractor.jpg'), use: "A larger handheld retractor with a broad, deep blade, for holding back the abdominal wall.", history: "Henry Morris (1844–1926) was a surgeon at the Middlesex Hospital in London who performed one of the first planned operations to remove a kidney stone, in 1880." },
      { type: 'instrument', name: "Kelly retractor", photo: require('./assets/instrument-photos/kelly-retractor-1.jpg'), use: "A handheld retractor with a broad, deep curved blade for holding back the abdominal wall or organs in deep abdominal and pelvic surgery.", history: "Howard Kelly (1858–1943) was one of the founding professors of Johns Hopkins Hospital and helped establish gynaecology as a surgical specialty." },
      { type: 'instrument', name: "St Mark's retractor", photo: require('./assets/instrument-photos/st-marks-retractor.jpg'), use: "A deep, right-angled retractor with a lipped blade for holding back tissue in the pelvis during rectal surgery.", history: "Named after St Mark's Hospital in London, the specialist bowel hospital founded in 1835 by Frederick Salmon." },
      { type: 'instrument', name: "Balfour retractor", photo: require('./assets/instrument-photos/balfour-retractor.jpg'), use: "A self-retaining retractor that holds the abdominal wall open on its own, with a central blade to hold back the bladder.", history: "Donald Balfour (1882–1963) was a Canadian-born surgeon at the Mayo Clinic." },
      { type: 'instrument', name: "Travers self-retaining retractor", photo: require('./assets/instrument-photos/travers-retractor.jpg'), use: "A self-retaining retractor with toothed blades and a ratchet, for holding open smaller wounds." },
    ],
  },
  {
    heading: "Needle holders",
    blocks: [
      { type: 'instrument', name: "Needle holder", photo: require('./assets/instrument-photos/needle-holder.jpg'), use: "The standard needle holder for suturing.", history: "The common Mayo-Hegar pattern is named after the Mayo Clinic and Alfred Hegar (1830–1914), a German gynaecologist." },
      { type: 'instrument', name: "Long needle holder", photo: require('./assets/instrument-photos/needle-holder-long.jpg'), use: "For suturing deep in the abdomen." },
    ],
  },
  {
    heading: "Suckers",
    blocks: [
      { type: 'instrument', name: "Poole sucker", photo: require('./assets/instrument-photos/poole-sucker.jpg'), use: "A sucker with a perforated outer sleeve that clears large volumes of fluid from the abdomen without sucking up the bowel." },
    ],
  },
];

export const TRAY_SUMMARY: string[] = [
  "A laparotomy tray contains a wide range of instruments because the operation is done for many different reasons.",
  "The main groups are cutting instruments, dissecting forceps, artery forceps, tissue-holding forceps, bowel clamps, retractors, needle holders and suckers.",
  "Match the instrument to the tissue: fine and atraumatic for bowel and vessels, heavy and toothed for tough tissue such as fascia.",
  "Keep fine scissors for tissue only: cut sutures with straight Mayo scissors.",
  "Non-crushing clamps go on bowel that stays; crushing clamps only on bowel being removed.",
];

export const TRAY_QUIZ: Question[] = [
  {
    image: require('./assets/instrument-photos/doyen-clamp.jpg'),
    q: 'Name this instrument.',
    options: ["Schumacher crushing bowel clamp", "Roberts forceps", "Doyen non-crushing bowel clamp", "Babcock forceps"],
    answer: 2,
    why: "Its long, flexible, non-crushing jaws close off bowel gently.",
  },
  {
    image: require('./assets/instrument-photos/babcock-forceps.jpg'),
    q: 'Name this instrument.',
    options: ["Allis forceps", "Babcock forceps", "Littlewood forceps", "Duval forceps"],
    answer: 1,
    why: "The rounded, open jaws hold bowel without crushing it.",
  },
  {
    image: require('./assets/instrument-photos/balfour-retractor.jpg'),
    q: 'Name this instrument.',
    options: ["Travers retractor", "Morris retractor", "Kelly retractor", "Balfour retractor"],
    answer: 3,
    why: "A self-retaining frame with a central blade for the bladder.",
  },
  {
    image: require('./assets/instrument-photos/poole-sucker.jpg'),
    q: 'Name this instrument.',
    options: ["Poole sucker", "Yankauer sucker", "Packing forceps", "Long needle holder"],
    answer: 0,
    why: "The perforated sleeve stops it sucking up the bowel.",
  },
  {
    image: require('./assets/instrument-photos/littlewood-forceps.jpg'),
    q: 'Name this instrument.',
    options: ["Littlewood forceps", "Allis forceps", "Babcock forceps", "Towel clip"],
    answer: 0,
    why: "Toothed jaws for holding skin or peritoneal edges.",
  },
  {
    image: require('./assets/instrument-photos/rampley-forceps.jpg'),
    q: 'Name this instrument.',
    options: ["Rampley sponge-holding forceps", "Babcock forceps", "Duval forceps", "Lane's grasper"],
    answer: 0,
    why: "Long ring-handled forceps with oval jaws that hold a swab.",
  },
  {
    image: require('./assets/instrument-photos/spencer-wells-forceps.jpg'),
    q: 'Name this instrument.',
    options: ["Dunhill forceps", "Curved mosquito forceps", "Spencer Wells forceps", "Moynihan forceps"],
    answer: 2,
    why: "The standard artery forceps: larger than a mosquito or Dunhill.",
  },
  {
    image: require('./assets/instrument-photos/mcindoe-scissors.jpg'),
    q: 'Name this instrument.',
    options: ["McIndoe scissors", "Curved Mayo scissors", "Nelson scissors", "Dressing scissors"],
    answer: 0,
    why: "Fine, curved dissecting scissors. Never use them on sutures.",
  },
  {
    image: require('./assets/instrument-photos/morris-retractor.jpg'),
    q: 'Name this instrument.',
    options: ["Langenbeck retractor", "Morris retractor", "Kelly retractor", "St Mark's retractor"],
    answer: 1,
    why: "A broad, deep blade on a handle, for holding back the abdominal wall.",
  },
  {
    image: require('./assets/instrument-photos/duval-forceps.jpg'),
    q: 'Name this instrument.',
    options: ["Duval forceps", "Babcock forceps", "Rampley sponge-holding forceps", "Allis forceps"],
    answer: 0,
    why: "The triangular jaws hold lung or bowel without crushing it.",
  },
];

export const INSTRUMENT_SET_SKILL: Skill = {
  number: 14,
  branch: 'blue',
  title: 'Full instrument set',
  lesson: [
    { type: 'about', sections: TRAY_INTRO },
    { type: 'video', key: 'v1', title: 'Watch: the laparotomy tray', source: null },
    { type: 'about', title: 'The instruments', sections: TRAY_GROUPS },
    { type: 'summary', points: TRAY_SUMMARY },
  ],
  quiz: TRAY_QUIZ,
};
