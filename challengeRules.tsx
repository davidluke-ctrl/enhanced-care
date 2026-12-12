// The rules every challenge shares (David, 22 Nov 2026):
// · a time limit on the quick-fire challenges. Run out and you get one more try; miss again and it's "not this time":
//   back to the tree, and the stopwatch deals a different challenge next.
// · medals: bronze for finishing, silver and gold for beating the target times. A medal comes from your best time,
//   so it's never lost, and beating your time can upgrade it. Gold in every challenge makes you Challenge champion.
// The stitch-ups are timed too (David, 23 Nov): forearm 30 s, scalp and knee 35 s.
// All the times are first guesses, to tune from real play.
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { C } from './theme';
import { formatTime } from './stationLogic';
import { CHALLENGE_POOL, GoldButton, STATION_NAMES, StopwatchIcon, st } from './stations';
import type { StationId } from './stations';

export type Medal = 'gold' | 'silver' | 'bronze';
type Rule = { limitMs: number | null; silverMs: number; goldMs: number };

export const CHALLENGE_RULES: Record<StationId, Rule> = {
  sutures: { limitMs: 25000, silverMs: 20000, goldMs: 15000 }, // David's times
  scrub: { limitMs: 90000, silverMs: 72000, goldMs: 54000 },
  packet: { limitMs: 75000, silverMs: 60000, goldMs: 45000 },
  missing: { limitMs: 40000, silverMs: 32000, goldMs: 24000 }, // David: 40 s
  pairs: { limitMs: 45000, silverMs: 30000, goldMs: 20000 }, // David's times (25 Nov); the fact pauses don't count
  surgeons: { limitMs: 20000, silverMs: 16000, goldMs: 12000 }, // David's times (23 Nov)
  simple: { limitMs: 30000, silverMs: 20000, goldMs: 15000 }, // David's times (forearm, 23 Nov)
  hmattress: { limitMs: 35000, silverMs: 25000, goldMs: 15000 }, // David's times (scalp, 23 Nov)
  mattress: { limitMs: 35000, silverMs: 25000, goldMs: 15000 }, // David's times (knee, 23 Nov)
  // parked challenges (not in the mix): no limit
  itie: { limitMs: null, silverMs: 150000, goldMs: 100000 },
  htie: { limitMs: null, silverMs: 150000, goldMs: 100000 },
  subcut: { limitMs: null, silverMs: 150000, goldMs: 100000 },
  vessel: { limitMs: null, silverMs: 150000, goldMs: 100000 },
  drain: { limitMs: null, silverMs: 150000, goldMs: 100000 },
};
export const TRIES = 2;
export const SECOND_TRY_EXTRA_MS = 20000; // the second try gets 20 s more (was 30, David 25 Nov), so bronze is in reach; silver and gold stay the same (David, 24 Nov)
export const limitFor = (id: StationId, tries: number) => {
  const l = CHALLENGE_RULES[id].limitMs;
  return l === null ? null : l + (tries > 1 ? SECOND_TRY_EXTRA_MS : 0);
};
export const COOL_OFF_MS = 20 * 60 * 1000; // failed twice: out of the mix for 20 minutes (David, 22 Nov)

// The app listens for a challenge failed twice, to bench it (set in App.tsx)
let benchHandler: ((id: StationId) => void) | null = null;
export const onBench = (fn: ((id: StationId) => void) | null) => {
  benchHandler = fn;
};

export const medalFor = (id: StationId, ms: number | null | undefined): Medal | null => {
  if (ms === null || ms === undefined) return null;
  const r = CHALLENGE_RULES[id];
  return ms < r.goldMs ? 'gold' : ms < r.silverMs ? 'silver' : 'bronze';
};
const RANK: Record<Medal, number> = { bronze: 1, silver: 2, gold: 3 };
export const MEDAL_NAME: Record<Medal, string> = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };
export const isChampion = (bests: Partial<Record<StationId, number | null>>) => CHALLENGE_POOL.every((id) => medalFor(id, bests[id]) === 'gold');
const secs = (ms: number) => `${Math.round(ms / 1000)} s`;

/* ---------------- the medal itself ---------------- */

const SHADES: Record<Medal, [string, string, string]> = {
  gold: ['#FFF1B8', '#E8C36A', '#A8862F'],
  silver: ['#FFFFFF', '#C9D3DC', '#8A96A1'],
  bronze: ['#F6C79C', '#C98A55', '#7F4F28'],
};
export function MedalIcon({ medal, size = 52, ribbon }: { medal: Medal | null; size?: number; ribbon?: boolean }) {
  if (!medal)
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderStyle: 'dashed', borderColor: C.lockedBorder, backgroundColor: C.locked, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#4d6478', fontWeight: '800', fontSize: size * 0.32 }}>?</Text>
      </View>
    );
  const [hi, mid, lo] = SHADES[medal];
  const r = size / 2;
  return (
    <View style={{ alignItems: 'center' }}>
      {ribbon && (
        <Svg width={size * 0.36} height={size * 0.3} style={{ marginBottom: -size * 0.06 }}>
          <Path d={`M0 0H${size * 0.18}V${size * 0.3}L${size * 0.09} ${size * 0.22}L0 ${size * 0.3}Z`} fill="#2C5A80" />
          <Path d={`M${size * 0.18} 0H${size * 0.36}V${size * 0.3}L${size * 0.27} ${size * 0.22}L${size * 0.18} ${size * 0.3}Z`} fill="#3D7FB3" />
        </Svg>
      )}
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={`m-${medal}`} cx="35%" cy="30%" r="75%">
            <Stop offset="0" stopColor={hi} />
            <Stop offset="0.55" stopColor={mid} />
            <Stop offset="1" stopColor={lo} />
          </RadialGradient>
        </Defs>
        <Circle cx={r} cy={r} r={r} fill={`url(#m-${medal})`} />
        <Circle cx={r} cy={r} r={r * 0.8} fill="none" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={Math.max(1.5, size / 36)} />
      </Svg>
    </View>
  );
}

/* ---------------- the countdown in the header ---------------- */

export function TimeLeft({ leftMs }: { leftMs: number }) {
  const urgent = leftMs < 5000;
  return (
    <View style={[st.timer, urgent && { backgroundColor: '#4A1015', borderColor: '#B3121F' }]} accessibilityLabel={`${Math.ceil(leftMs / 1000)} seconds left`}>
      <StopwatchIcon size={16} color={urgent ? '#FFB3B8' : C.goldSoft} />
      <Text style={[st.timerText, { fontSize: 20 }, urgent && { color: '#FFB3B8' }]}>{(Math.max(0, leftMs) / 1000).toFixed(1)}</Text>
    </View>
  );
}

/* ---------------- out of time: one more try, or not this time ---------------- */

export function OutOfTime({ id, tries, progress, tip, onRetry, onLeave }: { id: StationId; tries: number; progress: string; tip?: string; onRetry: () => void; onLeave: () => void }) {
  const last = tries >= TRIES;
  useEffect(() => {
    if (last) benchHandler?.(id);
  }, [last]);
  return (
    <View style={st.body}>
      <View style={[st.result, { backgroundColor: '#2A0E12', borderColor: '#6B1A22' }]}>
        <Text style={[st.eyebrow, { color: '#FFB3B8' }]}>{last ? 'NOT THIS TIME' : 'OUT OF TIME'}</Text>
        <Text style={[st.heroTitle, { fontSize: 22, textAlign: 'center', marginTop: 4 }]}>{progress}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginVertical: 10 }} accessibilityLabel={`${tries} of ${TRIES} tries used`}>
          {Array.from({ length: TRIES }, (_, i) => (
            <View key={i} style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: i < tries ? '#C8283A' : C.gold, backgroundColor: i < tries ? '#C8283A' : 'transparent' }} />
          ))}
        </View>
        <Text style={[st.small, { textAlign: 'center' }]}>
          {last
            ? `Both tries used. The stopwatch will hide somewhere new on your tree, and the ${STATION_NAMES[id].toLowerCase()} can come round again in ${COOL_OFF_MS / 60000} minutes.`
            : `One try left, with ${SECOND_TRY_EXTRA_MS / 1000} extra seconds: ${(CHALLENGE_RULES[id].limitMs! + SECOND_TRY_EXTRA_MS) / 1000} seconds in all.`}
        </Text>
      </View>
      {tip ? (
        <View style={st.card}>
          <Text style={st.small}>
            <Text style={{ color: C.text, fontWeight: '700' }}>Tip: </Text>
            {tip}
          </Text>
        </View>
      ) : null}
      {last ? (
        <GoldButton label="Back to your tree" onPress={onLeave} />
      ) : (
        <>
          <GoldButton label="One more try" onPress={onRetry} />
          <GoldButton label="Leave it for now" onPress={onLeave} outline />
        </>
      )}
    </View>
  );
}

/* ---------------- the medal on the results screen ---------------- */

export function MedalResult({ id, ms, before }: { id: StationId; ms: number; before: number | null }) {
  const won = medalFor(id, ms) as Medal;
  const had = medalFor(id, before);
  const r = CHALLENGE_RULES[id];
  const upgraded = !had || RANK[won] > RANK[had];
  const next = won === 'bronze' ? `Beat ${secs(r.silverMs)} for silver.` : won === 'silver' ? `Beat ${secs(r.goldMs)} for gold.` : 'The best there is.';
  return (
    <View style={[st.card, { alignItems: 'center' }]}>
      <MedalIcon medal={won} size={84} ribbon />
      <Text style={[st.heroTitle, { fontSize: 19, marginTop: 6 }]}>{upgraded ? `${MEDAL_NAME[won]} medal!` : `${MEDAL_NAME[won]} pace`}</Text>
      <Text style={[st.small, { textAlign: 'center' }]}>
        {upgraded ? (had ? `Up from ${MEDAL_NAME[had].toLowerCase()}. It’s in your Purse.` : 'It’s in your Purse.') : `You already have ${MEDAL_NAME[had as Medal].toLowerCase()}.`} {next}
      </Text>
      <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
        {(['bronze', 'silver', 'gold'] as Medal[]).map((m) => (
          <View key={m} style={mr.row}>
            <MedalIcon medal={m} size={18} />
            <Text style={[mr.cell, { flex: 1 }]}>{MEDAL_NAME[m]}</Text>
            <Text style={[mr.cell, { fontWeight: '700', color: won === m ? C.goldSoft : C.text }]}>
              {m === 'bronze' ? 'Finish' : `Under ${secs(m === 'silver' ? r.silverMs : r.goldMs)}`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/* ---------------- the medals in the Purse ---------------- */

export function MedalCollection({ bests, onOpen }: { bests: Partial<Record<StationId, number | null>>; onOpen?: (id: StationId) => void }) {
  return (
    <View style={mr.grid}>
      {CHALLENGE_POOL.map((id) => {
        const m = medalFor(id, bests[id]);
        const ms = bests[id];
        return (
          <View key={id} style={mr.item} accessibilityLabel={`${STATION_NAMES[id]}: ${m ? `${MEDAL_NAME[m]}, best ${formatTime(ms as number)}` : 'not won yet'}`}>
            <MedalIcon medal={m} size={52} />
            <Text style={mr.name} numberOfLines={2}>
              {STATION_NAMES[id]}
            </Text>
            <Text style={mr.sub}>{m ? formatTime(ms as number) : 'Not won yet'}</Text>
          </View>
        );
      })}
    </View>
  );
}
export const medalCount = (bests: Partial<Record<StationId, number | null>>) => {
  const ms = CHALLENGE_POOL.map((id) => medalFor(id, bests[id]));
  return { won: ms.filter(Boolean).length, gold: ms.filter((m) => m === 'gold').length, total: CHALLENGE_POOL.length };
};

const mr = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 7, borderTopWidth: 1, borderTopColor: C.border },
  cell: { color: C.muted, fontSize: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  item: { width: '33.33%', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  name: { color: C.text, fontSize: 11.5, fontWeight: '700', textAlign: 'center' },
  sub: { color: C.muted, fontSize: 11, textAlign: 'center' },
});

/* ---------------- the rules, for each challenge's intro card ---------------- */

export function RulesNote({ id }: { id: StationId }) {
  const r = CHALLENGE_RULES[id];
  return (
    <Text style={st.small}>
      {r.limitMs ? `You have ${r.limitMs / 1000} seconds, and mistakes eat into them. Run out and you get one more try, with ${SECOND_TRY_EXTRA_MS / 1000} extra seconds. ` : ''}
      Medals: bronze for finishing, silver under {secs(r.silverMs)}, gold under {secs(r.goldMs)}.
    </Text>
  );
}

// The replay button after a win, aimed at the next medal (David, 22 Nov)
export function againLabel(id: StationId, ms: number, before: number | null) {
  const best = before === null ? ms : Math.min(ms, before);
  const m = medalFor(id, best);
  return m === 'gold' ? 'Play again' : m === 'silver' ? 'Try again for gold' : 'Try again for silver';
}
