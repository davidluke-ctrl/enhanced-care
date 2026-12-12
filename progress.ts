// Saves progress on the phone, so it survives the app being closed: skills signed off, blades, the logbook, videos
// watched and pages read, the name for certificates, the surgeon coins and the challenge best times.
// (Saving to an account online comes later, with log-in.)
import { File, Paths } from 'expo-file-system';
import type { DailyState, DailyStats } from './dailyLogic';

export type SavedRecord = { score: number; total: number; date: string }; // date as ISO text in the file
export type Saved = {
  met?: string[];
  won?: string[];
  bests?: Record<string, number | null>;
  completed?: number; // foundation and suturing skills signed off, in order
  blueDone?: number[];
  radDone?: number[];
  ecDone?: number[]; // SSCU Enhanced Care skills signed off
  dcsDone?: number[]; // Damage control surgery skills signed off
  bloodDone?: number[]; // Blood products in trauma skills signed off
  rtxDone?: number[]; // Radiology in trauma skills signed off
  gameBest?: number | null; // Injury league game: best total time in ms
  dcsCertDate?: string; // when the 12-month certificate was last earned (ISO date)
  giDone?: number[]; // Open GI surgery skills signed off
  giCourse?: boolean; // bought the Open GI Surgery course (skills 2–5 open)
  blades?: number;
  watched?: Record<number, string[]>;
  ticks?: Record<number, string[]>;
  records?: Record<number, SavedRecord>;
  name?: string;
  spoke?: number; // older saves: 1 = Surgical radiology
  spokeName?: string; // the spoke the home screen shows
  unlocked?: boolean; // the red and blue branches bought (unlock.ts)
  bench?: Record<string, number>; // challenges failed twice, and when they can come back (challengeRules.tsx)
  played?: string[]; // challenges dealt since the last full round, so none repeats until all have come up
  starterSeen?: boolean; // had a first go at the one challenge open from the start
  daily?: DailyState; // Instrument of the day: today's guesses (dailyLogic.ts)
  dailyStats?: DailyStats;
};

const file = () => new File(Paths.document, 'enhanced-care-progress.json');

export function loadSaved(): Saved {
  try {
    const f = file();
    if (!f.exists) return {};
    const data = JSON.parse(f.textSync());
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

export function saveProgress(data: Saved) {
  try {
    const f = file();
    if (!f.exists) f.create();
    f.writeSync(JSON.stringify(data));
  } catch {
    // saving is best-effort: if it fails, the game carries on and simply forgets on restart
  }
}
