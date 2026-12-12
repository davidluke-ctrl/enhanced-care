// "Read the packet": a packet photo, three quick questions. Read off David's packet photos, 19 Nov 2026.

export type Point = 'Cutting' | 'Reverse cutting' | 'Round-bodied' | 'Tapercut';
export type Packet = { key: string; name: string; image: any; size: string; absorbable: boolean; braided: boolean; point: Point; needle: string };

export const PACKETS: Packet[] = [
  { key: 'vicryl-3-0', name: '3-0 Vicryl Plus', image: require('./assets/suture-packs/vicryl-3-0.jpg'), size: '3-0', absorbable: true, braided: true, point: 'Cutting', needle: 'PC-5: 19 mm, 3/8 circle' },
  { key: 'mersilk-4-0', name: '4-0 Mersilk', image: require('./assets/suture-packs/mersilk-4-0.jpg'), size: '4-0', absorbable: false, braided: true, point: 'Cutting', needle: 'PC-25: 26 mm, 3/8 circle' },
  { key: 'silk-2-0', name: '2-0 Perma-Hand silk', image: require('./assets/suture-packs/silk-2-0.jpg'), size: '2-0', absorbable: false, braided: true, point: 'Reverse cutting', needle: 'PSLX: 36 mm, 3/8 circle' },
  { key: 'silk-1', name: '1 Perma-Hand silk', image: require('./assets/suture-packs/silk-1.jpg'), size: '1', absorbable: false, braided: true, point: 'Cutting', needle: 'KP-3: 90 mm, 3/8 circle' },
  { key: 'ethilon-0', name: '0 Ethilon', image: require('./assets/suture-packs/ethilon-0.jpg'), size: '0', absorbable: false, braided: false, point: 'Round-bodied', needle: 'CTX: 48 mm, 1/2 circle' },
  { key: 'pds-3-0', name: '3-0 PDS Plus', image: require('./assets/suture-packs/pds-3-0.jpg'), size: '3-0', absorbable: true, braided: false, point: 'Round-bodied', needle: 'SH-2 Plus: 20 mm, 1/2 circle' },
  { key: 'pds-1', name: '1 PDS Plus', image: require('./assets/suture-packs/pds-1.jpg'), size: '1', absorbable: true, braided: false, point: 'Tapercut', needle: 'V-38: 31 mm, 1/2 circle' },
  { key: 'ethibond-3-0', name: '3-0 Ethibond Excel', image: require('./assets/suture-packs/ethibond-3-0.jpg'), size: '3-0', absorbable: false, braided: true, point: 'Round-bodied', needle: 'SH: 26 mm, 1/2 circle, double-armed' },
  { key: 'monocryl-3-0', name: '3-0 Monocryl Plus', image: require('./assets/suture-packs/monocryl-3-0.jpg'), size: '3-0', absorbable: true, braided: false, point: 'Reverse cutting', needle: 'PS-1: 24 mm, 3/8 circle' },
  { key: 'ethibond-2', name: '2 Ethibond Excel', image: require('./assets/suture-packs/ethibond-2.jpg'), size: '2', absorbable: false, braided: true, point: 'Tapercut', needle: 'V-39: 45 mm, 1/2 circle' },
  { key: 'pds-1-ctxd', name: '1 PDS Plus', image: require('./assets/suture-packs/pds-1-ctxd.jpg'), size: '1', absorbable: true, braided: false, point: 'Round-bodied', needle: 'CTXD: 48 mm, 1/2 circle' },
  { key: 'vicryl-rapide-4-0', name: '4-0 Vicryl Rapide', image: require('./assets/suture-packs/vicryl-rapide-4-0.jpg'), size: '4-0', absorbable: true, braided: true, point: 'Reverse cutting', needle: 'PS-2: 19 mm, 3/8 circle' },
];

export const PACKETS_PER_GO = 5;
export const PACKET_PENALTY_MS = 5000;
const SIZES = ['6-0', '5-0', '4-0', '3-0', '2-0', '0', '1', '2'];
const POINTS: Point[] = ['Cutting', 'Reverse cutting', 'Round-bodied', 'Tapercut'];

export type PacketQuestion = { q: string; options: string[]; answer: string; why: string };

const shuffle = <T,>(xs: T[], rand: () => number) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const dealPackets = (rand: () => number = Math.random) => shuffle(PACKETS, rand).slice(0, PACKETS_PER_GO);

// Three questions for a packet: its size (from neighbouring sizes, so you have to read it), absorbable or not, and the needle point
export function questionsFor(p: Packet, rand: () => number = Math.random): PacketQuestion[] {
  const i = SIZES.indexOf(p.size);
  const near = SIZES.filter((s) => s !== p.size).sort((a, b) => Math.abs(SIZES.indexOf(a) - i) - Math.abs(SIZES.indexOf(b) - i) || rand() - 0.5);
  const sizes = shuffle([p.size, ...near.slice(0, 3)], rand).sort((a, b) => SIZES.indexOf(a) - SIZES.indexOf(b)); // in size order, finest first
  return [
    { q: 'What size is it?', options: sizes, answer: p.size, why: `It's ${p.size}: the big number top left.` },
    {
      q: 'Absorbable or non-absorbable?',
      options: ['Absorbable', 'Non-absorbable'],
      answer: p.absorbable ? 'Absorbable' : 'Non-absorbable',
      why: `${p.name.replace(/^[\d-]+ /, '')} is ${p.absorbable ? 'absorbable' : 'non-absorbable'} and ${p.braided ? 'braided' : 'monofilament'}.`,
    },
    { q: 'What kind of needle point?', options: POINTS, answer: p.point, why: `${p.point}: ${p.needle}. Look at the symbol under the needle picture.` },
  ];
}
