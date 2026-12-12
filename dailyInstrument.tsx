// Instrument of the day: name the instrument from a close-up. Five guesses; each wrong one zooms out a little.
// Same puzzle for everyone each day, with a result to share (rules in dailyLogic.ts).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { CloseIcon, GoldButton, st } from './stations';
import { TRAY_GROUPS } from './instrumentSet';
import type { TrayItem } from './missingLogic';
import {
  ALL_NAMES, DAILY_TRIES, DailyState, DailyStats, HINT_AFTER, ZOOMS, bar, dailyTotal, finishDay, hintFor, instrumentFor, instrumentPoints, rankFor, shareText,
  steadyPoints, streakNow, untilTomorrow, viewFor,
} from './dailyLogic';

// The gallery entry for an instrument (what it's for, who it's named after), matched by name
type Info = { use: string; history?: string };
const GALLERY: { name: string; info: Info }[] = TRAY_GROUPS.flatMap((sec) =>
  sec.blocks.flatMap((b) => (b.type === 'instrument' ? [{ name: b.name, info: { use: b.use, history: b.history } }] : [])),
);
const words = (s: string) => s.toLowerCase().replace(/[()]/g, ' ').split(/\s+/).filter(Boolean);
function infoFor(name: string): Info | null {
  const exact = GALLERY.find((g) => g.name.toLowerCase() === name.toLowerCase());
  if (exact) return exact.info;
  const mine = words(name);
  const holds = GALLERY.filter((g) => mine.every((w) => words(g.name).includes(w))).sort((p, q) => p.name.length - q.name.length);
  if (holds[0]) return holds[0].info;
  const within = GALLERY.filter((g) => words(g.name).every((w) => mine.includes(w)));
  return within[0]?.info ?? null;
}

export function DailyInstrument({
  state, stats, today, onChange, onClose,
}: {
  state: DailyState;
  stats: DailyStats;
  today: number;
  onChange: (state: DailyState, stats: DailyStats) => void;
  onClose: () => void;
}) {
  const { width } = useWindowDimensions();
  const answer = instrumentFor(state.day);
  const boxW = width - 32;
  const boxH = Math.round((boxW * 496) / 1200);
  const [query, setQuery] = useState('');
  const [shake, setShake] = useState<string | null>(null); // the name just guessed wrongly, to flash it

  // The zoom steps down with each wrong guess, and goes to the full photo when it's over
  const step = state.done ? ZOOMS.length - 1 : state.guesses.length;
  const z = useRef(new Animated.Value(step)).current;
  useEffect(() => {
    Animated.timing(z, { toValue: step, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [step]);
  const steps = ZOOMS.map((zoom) => viewFor(zoom, boxW, boxH));
  const range = ZOOMS.map((_, i) => i);
  const transform = [
    { translateX: z.interpolate({ inputRange: range, outputRange: steps.map((v) => v.tx) }) },
    { translateY: z.interpolate({ inputRange: range, outputRange: steps.map((v) => v.ty) }) },
    { scale: z.interpolate({ inputRange: range, outputRange: steps.map((v) => v.scale) }) },
  ];

  const wrong = state.guesses.filter((g) => g !== answer.key);
  const choices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_NAMES.filter((t) => !state.guesses.includes(t.key) && (!q || t.name.toLowerCase().includes(q)));
  }, [query, state.guesses]);

  const guess = (t: TrayItem) => {
    if (state.done) return;
    const guesses = [...state.guesses, t.key];
    const won = t.key === answer.key;
    const done = won || guesses.length >= DAILY_TRIES;
    const next: DailyState = { ...state, guesses, done, won };
    setQuery('');
    if (won) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setShake(t.key);
      setTimeout(() => setShake(null), 900);
    }
    onChange(next, done ? finishDay(stats, state.day, won, guesses.length) : stats);
  };

  const streak = streakNow(stats, today);
  const share = () => Share.share({ message: shareText(state, answer.key, streak) }).catch(() => {});
  const info = state.done ? infoFor(answer.name) : null;
  const winPct = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={st.header}>
          <Pressable onPress={onClose} style={st.iconBtn} accessibilityRole="button" accessibilityLabel="Close">
            <CloseIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>DAILY PUZZLE · #{state.day}</Text>
            <Text style={st.title}>Instrument of the day</Text>
          </View>
          {streak > 0 && (
            <View style={d.streak} accessibilityLabel={`${streak}-day streak`}>
              <Text style={d.streakText}>🔥 {streak}</Text>
            </View>
          )}
        </View>

        <ScrollView contentContainerStyle={st.body} keyboardShouldPersistTaps="handled">
          <View style={[d.photo, { width: boxW, height: boxH }]} accessibilityLabel={state.done ? answer.name : 'A close-up of the mystery instrument'}>
            <Animated.View style={{ width: boxW, height: boxH, transform }}>
              <Image source={answer.image} style={{ width: boxW, height: boxH }} resizeMode="cover" />
            </Animated.View>
          </View>

          <View style={d.squares} accessibilityLabel={`${state.guesses.length} of ${DAILY_TRIES} guesses used`}>
            {Array.from({ length: DAILY_TRIES }, (_, i) => {
              const g = state.guesses[i];
              const col = g === undefined ? C.locked : g === answer.key ? C.teal : C.red;
              return <View key={i} style={[d.square, { backgroundColor: col, borderColor: g === undefined ? C.lockedBorder : col }]} />;
            })}
          </View>

          {!state.done && (
            <>
              <Text style={st.small}>
                {state.guesses.length === 0
                  ? `Name this instrument from the close-up. You have ${DAILY_TRIES} guesses: each wrong one zooms out a little.`
                  : `${DAILY_TRIES - state.guesses.length} guess${DAILY_TRIES - state.guesses.length === 1 ? '' : 'es'} left.`}
              </Text>
              {wrong.length >= HINT_AFTER && (
                <View style={d.hint}>
                  <Text style={d.hintText}>{hintFor(answer)}</Text>
                </View>
              )}
              {wrong.map((k) => (
                <Text key={k} style={[d.wrong, shake === k && { color: C.red }]}>
                  ✗ {ALL_NAMES.find((t) => t.key === k)?.name}
                </Text>
              ))}
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Type to search instruments…"
                placeholderTextColor={C.muted}
                style={d.search}
                autoCorrect={false}
                autoCapitalize="none"
                clearButtonMode="while-editing"
                accessibilityLabel="Search instruments"
              />
              <View style={{ gap: 8 }}>
                {choices.map((t) => (
                  <Pressable key={t.key} onPress={() => guess(t)} style={({ pressed }) => [d.choice, pressed && { borderColor: C.blue }]} accessibilityRole="button" accessibilityLabel={`Guess ${t.name}`}>
                    <Text style={d.choiceText}>{t.name}</Text>
                  </Pressable>
                ))}
                {choices.length === 0 && <Text style={st.small}>No instruments match “{query}”.</Text>}
              </View>
            </>
          )}

          {state.done && (
            <>
              <View style={[d.result, { borderColor: state.won ? C.teal : C.red, backgroundColor: state.won ? C.tealDeep : C.wrongBg }]}>
                <Text style={[st.eyebrow, { color: state.won ? C.tealSoft : C.redSoft }]}>
                  {state.won ? `SOLVED IN ${state.guesses.length} OF ${DAILY_TRIES}` : 'NOT THIS TIME'}
                </Text>
                <Text style={d.answer}>{answer.name}</Text>
                {!state.won && <Text style={st.small}>Have another go tomorrow.</Text>}
              </View>
              {info && (
                <View style={st.card}>
                  <Text style={st.para}>{info.use}</Text>
                  {!!info.history && <Text style={st.small}>{info.history}</Text>}
                </View>
              )}
              <ScoreCard state={state} />
              <GoldButton label="Share today’s score" onPress={share} />
              <View style={d.stats}>
                <Stat n={stats.played} label="Played" />
                <Stat n={winPct} label="Win %" />
                <Stat n={streak} label="Streak" />
                <Stat n={stats.best} label="Best streak" />
              </View>
              <Text style={[st.small, { textAlign: 'center' }]}>Next instrument in {untilTomorrow()}</Text>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// Today's score: half instrument, half the hidden steady-hands test
function ScoreCard({ state }: { state: DailyState }) {
  const total = dailyTotal(state);
  const steadyDone = state.steady !== undefined;
  return (
    <View style={st.result} accessibilityLabel={`Today's score ${total} out of 100`}>
      <Text style={[st.eyebrow, { color: C.goldSoft }]}>TODAY’S SCORE</Text>
      <Text style={st.resultTime}>{total}<Text style={d.outOf}>/100</Text></Text>
      <Text style={d.rank}>{rankFor(total).name}</Text>
      <View style={d.parts}>
        <View style={d.partRow}>
          <Text style={d.partName}>🔎 Instrument</Text>
          <Text style={d.partPts}>{instrumentPoints(state)}/50</Text>
        </View>
        <View style={d.partRow}>
          <Text style={d.partName}>🖐️ Steady hands {steadyDone ? bar(state.steady!) : ''}</Text>
          <Text style={d.partPts}>{steadyDone ? `${steadyPoints(state)}/50` : '?/50'}</Text>
        </View>
      </View>
      {!steadyDone && <Text style={[st.small, { textAlign: 'center' }]}>The other 50 points are in a test hidden somewhere in the app. Can you find it?</Text>}
    </View>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={d.statN}>{n}</Text>
      <Text style={d.statLabel}>{label}</Text>
    </View>
  );
}

// The card on the home screen
export function DailyCard({ state, stats, today, onOpen }: { state: DailyState; stats: DailyStats; today: number; onOpen: () => void }) {
  const isToday = state.day === today;
  const done = isToday && state.done;
  const streak = streakNow(stats, today);
  const steadyDone = isToday && state.steady !== undefined;
  const line = !done
    ? 'Can you name it from a close-up? Five guesses.'
    : `Today’s score: ${dailyTotal(state)}/100. ${steadyDone ? 'New instrument tomorrow.' : 'A hidden test holds the other 50.'}`;
  return (
    <Pressable onPress={onOpen} style={d.card} accessibilityRole="button" accessibilityLabel={`Instrument of the day, number ${today}. ${line}`}>
      <View style={{ flex: 1 }}>
        <Text style={[st.eyebrow, { color: C.blueSoft }]}>INSTRUMENT OF THE DAY · #{today}</Text>
        <Text style={d.cardLine}>{line}</Text>
      </View>
      {streak > 0 && <Text style={d.streakText}>🔥 {streak}</Text>}
      {!done && (
        <View style={d.playBtn}>
          <Text style={d.playText}>Play</Text>
        </View>
      )}
    </Pressable>
  );
}

const d = StyleSheet.create({
  outOf: { fontSize: 20, color: C.goldSoft, fontWeight: '700' },
  rank: { color: C.text, fontSize: 17, fontWeight: '800' },
  parts: { alignSelf: 'stretch', gap: 6, marginTop: 10 },
  partRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  partName: { color: C.body, fontSize: 14, fontWeight: '600' },
  partPts: { color: C.text, fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  photo: { borderRadius: 14, overflow: 'hidden', backgroundColor: '#758491' },
  squares: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  square: { width: 34, height: 34, borderRadius: 8, borderWidth: 1.5 },
  hint: { padding: 12, borderRadius: 12, backgroundColor: C.goldDeep, borderWidth: 1, borderColor: '#6B5A2A' },
  hintText: { color: C.goldSoft, fontSize: 14, fontWeight: '700' },
  wrong: { color: C.redSoft, fontSize: 14, fontWeight: '600' },
  search: { height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: C.blue, backgroundColor: C.card, color: C.text, fontSize: 16, paddingHorizontal: 14 },
  choice: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  choiceText: { color: C.text, fontSize: 15, fontWeight: '600' },
  result: { alignItems: 'center', gap: 4, padding: 16, borderRadius: 16, borderWidth: 1 },
  answer: { color: C.text, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  stats: { flexDirection: 'row', padding: 12, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  statN: { color: C.text, fontSize: 22, fontWeight: '800' },
  statLabel: { color: C.muted, fontSize: 11.5 },
  streak: { paddingHorizontal: 10, minHeight: 44, justifyContent: 'center', borderRadius: 12, backgroundColor: C.goldDeep, borderWidth: 1, borderColor: '#6B5A2A' },
  streakText: { color: C.goldSoft, fontSize: 15, fontWeight: '800' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, marginBottom: 12, padding: 14, borderRadius: 16, backgroundColor: C.blueDeep, borderWidth: 1, borderColor: '#24527F' },
  cardLine: { color: C.text, fontSize: 14, fontWeight: '600', marginTop: 3 },
  playBtn: { minHeight: 40, paddingHorizontal: 16, borderRadius: 12, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  playText: { color: C.ink, fontSize: 14, fontWeight: '800' },
});
