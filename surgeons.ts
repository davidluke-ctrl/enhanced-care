// Famous surgeons with an instrument named after them. They peek in on the home screen, and tapping one opens
// their card; everyone met is kept in the Hall of fame in the Logbook. The matching challenge uses them too.
// Portraits were supplied by David. The instruments are our own drawings, made by art/eponyms.py so they can be redrawn,
// until David's photographs of the instruments replace them (done so far: Halsted, DeBakey, Babcock, Langenbeck, Morris).

export type SurgeonId =
  | 'liston'
  | 'kocher'
  | 'halsted'
  | 'debakey'
  | 'cushing'
  | 'metzenbaum'
  | 'babcock'
  | 'kelly'
  | 'lambotte'
  | 'langenbeck'
  | 'deaver'
  | 'finochietto'
  | 'satinsky'
  | 'adson'
  | 'morris';

export type Surgeon = {
  id: SurgeonId;
  name: string; // as on the card
  short: string; // in the challenge, where space is tight
  initials: string; // shown until there's a portrait
  dates: string;
  role: string; // nationality and specialty
  instrument: string; // the instrument named after them
  bio: string;
  fact?: string; // "Did you know?"
  portrait: any | null; // 3:4, for the card
  face: any | null; // square, for the round medallion
  inst: any; // the instrument, tips pointing left (1200 × 496)
  instTall: any; // the instrument, tips up (720 × 960)
};

export const SURGEONS: Surgeon[] = [
  {
    id: 'liston',
    name: 'Robert Liston',
    short: 'Robert Liston',
    initials: 'RL',
    dates: '1794–1847',
    role: 'Scottish surgeon',
    instrument: 'Liston bone-cutting forceps',
    bio: 'Robert Liston was one of the most famous British surgeons of the pre-anaesthetic era. Renowned for his extraordinary speed and technical ability, he performed major amputations at a time when surgery was exceptionally dangerous and painful. He became Professor of Clinical Surgery at University College London and helped establish surgery as a more systematic discipline. His name survives in the Liston bone-cutting forceps, designed for cutting through substantial bone during amputations.',
    fact: 'On 21 December 1846 he amputated a leg under ether at University College Hospital, one of the first operations in Europe under anaesthesia. Afterwards he is said to have told the audience, “This Yankee dodge, gentlemen, beats mesmerism hollow.”',
    portrait: require('./assets/surgeons/liston.jpg'),
    face: require('./assets/surgeons/liston-face.jpg'),
    inst: require('./assets/surgeons/liston-inst.jpg'),
    instTall: require('./assets/surgeons/liston-inst-tall.jpg'),
  },
  {
    id: 'kocher',
    name: 'Emil Theodor Kocher',
    short: 'Theodor Kocher',
    initials: 'TK',
    dates: '1841–1917',
    role: 'Swiss surgeon',
    instrument: 'Kocher forceps',
    bio: 'Kocher was a pioneer of thyroid surgery and one of the most influential surgeons of the late 19th century. He developed safer techniques for thyroid operations and made major contributions to surgical anatomy and technique. In 1909 he received the Nobel Prize in Physiology or Medicine for his work on the thyroid gland. The Kocher forceps, recognisable by their toothed tips, are used to grasp tissue securely and are still widely used in general surgery.',
    fact: 'He was the first surgeon to win a Nobel Prize. His name is also on the Kocher manoeuvre, for mobilising the duodenum, and the Kocher incision under the right ribs for open gallbladder surgery.',
    portrait: require('./assets/surgeons/kocher.jpg'),
    face: require('./assets/surgeons/kocher-face.jpg'),
    inst: require('./assets/surgeons/kocher-inst.jpg'),
    instTall: require('./assets/surgeons/kocher-inst-tall.jpg'),
  },
  {
    id: 'halsted',
    name: 'William Stewart Halsted',
    short: 'William Halsted',
    initials: 'WH',
    dates: '1852–1922',
    role: 'American surgeon',
    instrument: 'Halsted mosquito forceps',
    bio: 'Halsted was a founding figure of modern American surgery and established the surgical residency training system at Johns Hopkins Hospital. He championed meticulous tissue handling, careful haemostasis and aseptic technique. His influence extended across generations of surgeons, including the famous neurosurgeon Harvey Cushing. The Halsted mosquito forceps are small haemostatic clamps used to control bleeding from small blood vessels.',
    fact: 'He brought rubber gloves into the operating theatre, at first to protect the hands of his scrub nurse, Caroline Hampton, from the harsh antiseptics. She later became his wife.',
    portrait: require('./assets/surgeons/halsted.jpg'),
    face: require('./assets/surgeons/halsted-face.jpg'),
    inst: require('./assets/instrument-photos/mosquito-curved.jpg'),
    instTall: require('./assets/instrument-photos/mosquito-curved-tall.jpg'),
  },
  {
    id: 'debakey',
    name: 'Michael DeBakey',
    short: 'Michael DeBakey',
    initials: 'MD',
    dates: '1908–2008',
    role: 'American cardiovascular surgeon',
    instrument: 'DeBakey forceps',
    bio: 'DeBakey revolutionised cardiovascular surgery and was responsible for numerous innovations in vascular and cardiac procedures. He helped pioneer techniques for repairing aortic aneurysms and developed artificial vascular grafts. He also played an important role in the development of mechanical heart-assist devices. DeBakey forceps, with their distinctive fine atraumatic serrations, are designed for handling delicate vascular tissue without causing unnecessary damage.',
    fact: 'At 97 he had a dissection of his own aorta and underwent the repair he had pioneered decades earlier. He lived to 99.',
    portrait: require('./assets/surgeons/debakey.jpg'),
    face: require('./assets/surgeons/debakey-face.jpg'),
    inst: require('./assets/instrument-photos/debakey-forceps.jpg'),
    instTall: require('./assets/instrument-photos/debakey-forceps-tall.jpg'),
  },
  {
    id: 'cushing',
    name: 'Harvey Cushing',
    short: 'Harvey Cushing',
    initials: 'HC',
    dates: '1869–1939',
    role: 'American neurosurgeon',
    instrument: 'Cushing forceps',
    bio: 'Often described as the father of modern neurosurgery, Cushing transformed the treatment of brain tumours and other neurological conditions. He introduced more systematic approaches to intracranial surgery, improved control of bleeding and helped establish neurosurgery as a distinct specialty. He also pioneered the use of electrocautery in neurosurgical procedures. Cushing instruments include specialised forceps and other tools designed for delicate work within the cranial cavity.',
    fact: 'He also won a Pulitzer Prize, in 1926, for his biography of Sir William Osler. Cushing’s syndrome is named after him too.',
    portrait: require('./assets/surgeons/cushing.jpg'),
    face: require('./assets/surgeons/cushing-face.jpg'),
    inst: require('./assets/surgeons/cushing-inst.jpg'),
    instTall: require('./assets/surgeons/cushing-inst-tall.jpg'),
  },
  {
    id: 'metzenbaum',
    name: 'Myron F. Metzenbaum',
    short: 'Myron Metzenbaum',
    initials: 'MM',
    dates: '1876–1944',
    role: 'American surgeon',
    instrument: 'Metzenbaum scissors',
    bio: 'Metzenbaum was an American ear, nose and throat surgeon in Cleveland, Ohio, who made important contributions to plastic and reconstructive surgery, particularly of the nose. He developed the scissors that bear his name, originally intended for tonsillectomy. Metzenbaum scissors are characterised by their long handles and relatively short, delicate blades, making them particularly useful for dissecting soft tissue. They remain a staple of virtually every general surgical instrument tray.',
    fact: 'He designed the scissors because his small hands found larger ones awkward during tonsillectomy, and he never patented them.',
    portrait: require('./assets/surgeons/metzenbaum.jpg'),
    face: require('./assets/surgeons/metzenbaum-face.jpg'),
    inst: require('./assets/instrument-photos/mcindoe-scissors.jpg'),
    instTall: require('./assets/instrument-photos/mcindoe-scissors-tall.jpg'),
  },
  {
    id: 'babcock',
    name: 'William Wayne Babcock',
    short: 'William Babcock',
    initials: 'WB',
    dates: '1872–1963',
    role: 'American surgeon',
    instrument: 'Babcock forceps',
    bio: 'Babcock was a prominent American surgeon who led the department of surgery at Temple University in Philadelphia for 40 years, and an influential figure in early 20th-century American surgery. He contributed to the development of surgical techniques across several specialties, particularly abdominal and vascular surgery. The Babcock forceps are designed to grasp delicate tubular structures such as bowel, appendix and fallopian tubes without crushing or damaging the tissue. Their rounded, fenestrated jaws make them easily recognisable.',
    fact: 'He devised the vein-stripping operation for varicose veins: a probe passed up the vein from the ankle draws it out through the groin, instead of opening up the whole leg.',
    portrait: require('./assets/surgeons/babcock.jpg'),
    face: require('./assets/surgeons/babcock-face.jpg'),
    inst: require('./assets/instrument-photos/babcock-forceps.jpg'),
    instTall: require('./assets/instrument-photos/babcock-forceps-tall.jpg'),
  },
  {
    id: 'kelly',
    name: 'Howard Atwood Kelly',
    short: 'Howard Kelly',
    initials: 'HK',
    dates: '1858–1943',
    role: 'American gynaecological surgeon',
    instrument: 'Kelly retractor',
    bio: 'Kelly was one of the founding professors of Johns Hopkins Hospital and helped establish gynaecology as a modern surgical specialty in the United States. He developed innovative approaches to pelvic surgery and was a highly influential medical educator. The Kelly retractor is a handheld retractor with a broad, deep curved blade, used to hold back the abdominal wall or organs during deep abdominal and pelvic surgery.',
    fact: 'He is one of the four professors in John Singer Sargent’s painting The Four Doctors (1906), alongside William Halsted, William Osler and William Welch.',
    portrait: require('./assets/surgeons/kelly.jpg'),
    face: require('./assets/surgeons/kelly-face.jpg'),
    inst: require('./assets/instrument-photos/kelly-retractor-1.jpg'),
    instTall: require('./assets/instrument-photos/kelly-retractor-1-tall.jpg'),
  },
  {
    id: 'lambotte',
    name: 'Albin Lambotte',
    short: 'Albin Lambotte',
    initials: 'AL',
    dates: '1866–1955',
    role: 'Belgian orthopaedic surgeon',
    instrument: 'Lambotte bone-holding forceps',
    bio: 'Lambotte was a Belgian surgeon who is widely regarded as one of the founders of modern internal fracture fixation. He developed techniques for stabilising fractures using metal plates, screws and other devices, helping establish the principles of osteosynthesis. He was also an exceptionally skilled instrument maker and designed many of his own surgical tools. Lambotte bone-holding forceps are used to grasp and stabilise bone fragments during orthopaedic procedures.',
    fact: 'He coined the word “osteosynthesis” himself. A gifted craftsman, he also made violins, which still turn up at auction today.',
    portrait: require('./assets/surgeons/lambotte.jpg'),
    face: require('./assets/surgeons/lambotte-face.jpg'),
    inst: require('./assets/surgeons/lambotte-inst.jpg'),
    instTall: require('./assets/surgeons/lambotte-inst-tall.jpg'),
  },
  {
    id: 'langenbeck',
    name: 'Bernhard von Langenbeck',
    short: 'Bernhard von Langenbeck',
    initials: 'BL',
    dates: '1810–1887',
    role: 'German surgeon',
    instrument: 'Langenbeck retractor',
    bio: 'Langenbeck was a major figure in 19th-century German surgery and helped establish the foundations of modern operative surgery and surgical education. He made important contributions to orthopaedics, military surgery and reconstructive procedures. He trained numerous influential surgeons and helped establish a generation of European surgical leaders. The Langenbeck retractor is a simple, handheld instrument used to retract soft tissue and provide exposure of the operative field.',
    fact: 'Theodor Billroth, a pioneer of stomach surgery, trained as his assistant in Berlin. The surgical journal Langenbeck founded is still published today as Langenbeck’s Archives of Surgery.',
    portrait: require('./assets/surgeons/langenbeck.jpg'),
    face: require('./assets/surgeons/langenbeck-face.jpg'),
    inst: require('./assets/instrument-photos/langenbeck-retractor.jpg'),
    instTall: require('./assets/instrument-photos/langenbeck-retractor-tall.jpg'),
  },
  {
    id: 'deaver',
    name: 'John Blair Deaver',
    short: 'John Blair Deaver',
    initials: 'JD',
    dates: '1855–1931',
    role: 'American abdominal surgeon',
    instrument: 'Deaver retractor',
    bio: 'Deaver was a prominent Philadelphia surgeon, particularly renowned for abdominal surgery. He was an early advocate of appendicectomy and made important contributions to operative treatment of gastrointestinal disease. He was a prolific surgeon and medical author. The Deaver retractor is a long, deeply curved instrument used to retract abdominal organs and provide exposure during major abdominal and pelvic operations. It remains a familiar instrument in open surgery.',
    fact: 'He is thought to have removed about 15,000 appendices, and once said he would be content if his epitaph called his life a continuous war on the appendix.',
    portrait: require('./assets/surgeons/deaver.jpg'),
    face: require('./assets/surgeons/deaver-face.jpg'),
    inst: require('./assets/surgeons/deaver-inst.jpg'),
    instTall: require('./assets/surgeons/deaver-inst-tall.jpg'),
  },
  {
    id: 'finochietto',
    name: 'Enrique Finochietto',
    short: 'Enrique Finochietto',
    initials: 'EF',
    dates: '1881–1948',
    role: 'Argentine surgeon',
    instrument: 'Finochietto rib spreader',
    bio: 'Finochietto was an outstanding Argentine surgeon and inventor who made major contributions to thoracic surgery. He trained in Europe and subsequently developed an extraordinary range of surgical instruments. He designed more than 60 instruments, including the famous self-retaining thoracic retractor. The Finochietto rib spreader allows the surgeon to separate and maintain the ribs during thoracotomy, providing access to the chest cavity. It is an excellent example of an instrument that fundamentally changed operative practice.',
    fact: 'He also invented a bench so surgeons could operate sitting down. A friend of the tango singer Carlos Gardel, he had a tango, “Buen amigo”, written in his honour in 1925.',
    portrait: require('./assets/surgeons/finochietto.jpg'),
    face: require('./assets/surgeons/finochietto-face.jpg'),
    inst: require('./assets/surgeons/finochietto-inst.jpg'),
    instTall: require('./assets/surgeons/finochietto-inst-tall.jpg'),
  },
  {
    id: 'satinsky',
    name: 'Victor Satinsky',
    short: 'Victor Satinsky',
    initials: 'VS',
    dates: '1912–1997',
    role: 'American cardiovascular surgeon',
    instrument: 'Satinsky clamp',
    bio: 'Victor Satinsky was an American cardiovascular surgeon best known for developing and popularising the partially occluding vascular clamp that bears his name. The Satinsky clamp allows surgeons to temporarily control blood flow through part of a blood vessel while maintaining circulation through the remaining lumen. This was particularly valuable in vascular reconstruction and operations involving major blood vessels, including the vena cava and aorta. His instrument remains widely recognised in vascular and cardiothoracic surgery.',
    portrait: require('./assets/surgeons/satinsky.jpg'),
    face: require('./assets/surgeons/satinsky-face.jpg'),
    inst: require('./assets/surgeons/satinsky-inst.jpg'),
    instTall: require('./assets/surgeons/satinsky-inst-tall.jpg'),
  },
  {
    id: 'adson',
    name: 'Alfred Washington Adson',
    short: 'Alfred Adson',
    initials: 'AA',
    dates: '1887–1951',
    role: 'American neurosurgeon',
    instrument: 'Adson forceps',
    bio: 'Adson was a pioneering American neurosurgeon who established and led the neurosurgical department at the Mayo Clinic for more than 25 years. He made important contributions to the surgical treatment of neurological disorders and developed a number of surgical instruments. Adson forceps are particularly familiar, with a broad gripping handle and fine tips that allow precise manipulation of tissue. They are widely used in general surgery, plastic surgery and neurosurgery.',
    fact: 'Adson’s test for thoracic outlet syndrome is named after him too: the radial pulse fades when the patient breathes in deeply and turns the head towards the affected side.',
    portrait: require('./assets/surgeons/adson.jpg'),
    face: require('./assets/surgeons/adson-face.jpg'),
    inst: require('./assets/surgeons/adson-inst.jpg'),
    instTall: require('./assets/surgeons/adson-inst-tall.jpg'),
  },
  {
    id: 'morris',
    name: 'Sir Henry Morris',
    short: 'Henry Morris',
    initials: 'HM',
    dates: '1844–1926',
    role: 'British surgeon',
    instrument: 'Morris retractor',
    bio: 'Morris was an influential British surgeon and anatomist who worked at the Middlesex Hospital in London. He made important contributions to genitourinary surgery and performed one of the earliest recorded open operations to remove a kidney stone in 1880. He also wrote extensively on surgical anatomy and operative technique. The Morris retractor is a robust handheld instrument used to retract the abdominal wall and deeper tissues, particularly during abdominal and renal operations.',
    fact: 'He was President of the Royal College of Surgeons of England from 1906 to 1909, and helped found the Imperial Cancer Research Fund, now Cancer Research UK.',
    portrait: require('./assets/surgeons/morris.jpg'),
    face: require('./assets/surgeons/morris-face.jpg'),
    inst: require('./assets/instrument-photos/morris-retractor.jpg'),
    instTall: require('./assets/instrument-photos/morris-retractor-tall.jpg'),
  },
];

export const SURGEON_IDS: SurgeonId[] = SURGEONS.map((s) => s.id);
export const SURGEON_BY_ID = Object.fromEntries(SURGEONS.map((s) => [s.id, s])) as Record<SurgeonId, Surgeon>;
