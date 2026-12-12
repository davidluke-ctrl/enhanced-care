// Surprise challenge: match the surgeon to the instrument named after them. Five surgeons down the left with their
// names, five instrument drawings down the right with no names. Tap one, then its partner. Right pairs line up side
// by side; every wrong match adds 5 seconds. Beat your own best time.
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { CloseIcon, GoldButton, Msg, MsgBar, st, StopwatchIcon, STATION_NAMES, SurpriseTitle, TickIcon } from './stations';
import { formatTime } from './stationLogic';
import { PENALTY_MATCH_MS, placeMatch, shuffleApart } from './surgeonLogic';
import { SURGEON_BY_ID, SURGEONS } from './surgeons';
import type { SurgeonId } from './surgeons';
import { SurgeonFace } from './surgeonCards';
import { SureImage } from './sureImage';
import { againLabel, CHALLENGE_RULES, limitFor, MedalResult, OutOfTime, RulesNote, TimeLeft } from './challengeRules';

const LIMIT_MS = CHALLENGE_RULES.surgeons.limitMs as number;

type Step = 'brief' | 'play' | 'missed' | 'done';
type Side = 'left' | 'right';

// A quick grow-and-settle when a pair is matched. It only changes the size, so nothing can be left hidden
// (the sliding animation used before, LayoutAnimation, can leave pictures blank on newer phones' React Native).
function Pop({ on, children }: { on: boolean; children: React.ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!on) return;
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.06, duration: 110, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();
  }, [on]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

// The clock ticks on its own, so the board isn't redrawn ten times a second. It counts down, and calls onOut once at zero.
function Clock({ startAt, endAt, penaltyMs, tries, onOut }: { startAt: number; endAt: number | null; penaltyMs: number; tries: number; onOut: () => void }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (endAt) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [endAt]);
  const left = (limitFor('surgeons', tries) ?? LIMIT_MS) - ((endAt ?? now) - startAt + penaltyMs);
  const out = useRef(false);
  useEffect(() => {
    if (!endAt && left <= 0 && !out.current) {
      out.current = true;
      onOut();
    }
  }, [left, endAt]);
  return <TimeLeft leftMs={left} />;
}

export function SurgeonMatchChallenge({
  best,
  met,
  dealRound,
  onClose,
  onFinish,
  onOpenSurgeon,
}: {
  best: number | null;
  met: number; // coins won so far, for the brief
  dealRound: () => SurgeonId[]; // five surgeons for a new round
  onClose: () => void;
  onFinish: (ms: number) => void;
  onOpenSurgeon: (id: SurgeonId) => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [attempt, setAttempt] = useState(0);
  const [step, setStep] = useState<Step>('brief');
  const [rows, setRows] = useState<SurgeonId[]>([]); // the surgeons, top to bottom
  const [right, setRight] = useState<SurgeonId[]>([]); // the instruments (by whose they are), top to bottom
  const [matched, setMatched] = useState<SurgeonId[]>([]);
  const [sel, setSel] = useState<{ side: Side; id: SurgeonId } | null>(null);
  const [wrong, setWrong] = useState<{ left: SurgeonId; right: SurgeonId } | null>(null);
  const [startAt, setStartAt] = useState(0);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const [msg, setMsg] = useState<Msg | null>(null);
  const [bestAtStart, setBestAtStart] = useState<number | null>(best);
  const [tries, setTries] = useState(1); // two tries against the clock (challengeRules.tsx)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const penaltyMs = misses * PENALTY_MATCH_MS;
  const total = startAt && endAt ? endAt - startAt + penaltyMs : 0;

  // report the final time once
  const reported = useRef(false);
  useEffect(() => {
    if (step === 'done' && !reported.current) {
      reported.current = true;
      onFinish(total);
    }
  }, [step]);

  const start = (t0 = 1) => {
    setTries(t0);
    const ids = dealRound();
    reported.current = false;
    setRows(ids);
    setRight(shuffleApart(ids));
    setMatched([]);
    setSel(null);
    setWrong(null);
    setMisses(0);
    setBestAtStart(best);
    setStartAt(Date.now());
    setEndAt(null);
    setMsg({ text: 'Tap a surgeon, then the instrument named after them.', tone: 'info' });
    setStep('play');
  };

  // out of time: one more try, or not this time
  const outOfTime = () => {
    setEndAt(Date.now());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    setStep('missed');
  };

  const tryAgain = () => {
    setAttempt((a) => a + 1);
    setStartAt(0);
    setEndAt(null);
    setMsg(null);
    setStep('brief');
  };

  const close = () => {
    if (step !== 'play' || endAt) return onClose();
    Alert.alert('Leave the challenge?', "Your time won't count.", [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: onClose },
    ]);
  };

  const tap = (side: Side, id: SurgeonId) => {
    if (step !== 'play' || endAt || wrong || matched.includes(id)) return;
    // first pick, or a change of mind on the same side
    if (!sel || sel.side === side) {
      Haptics.selectionAsync().catch(() => {});
      setSel(sel && sel.side === side && sel.id === id ? null : { side, id });
      return;
    }
    const surgeon = side === 'left' ? id : sel.id;
    const owner = side === 'right' ? id : sel.id;
    setSel(null);
    if (surgeon !== owner) {
      setMisses((n) => n + 1);
      setWrong({ left: surgeon, right: owner });
      setMsg({ text: `Not a match. +${PENALTY_MATCH_MS / 1000} s`, tone: 'bad' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      later(() => setWrong(null), 650);
      return;
    }
    // a right pair: the instrument moves across to sit beside its surgeon
    setRight((r) => placeMatch(r, rows, surgeon));
    const done = [...matched, surgeon];
    setMatched(done);
    const s = SURGEON_BY_ID[surgeon as SurgeonId];
    if (done.length === rows.length) {
      setEndAt(Date.now());
      setMsg({ text: `${s.short}: ${s.instrument}. All five matched!`, tone: 'good' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      later(() => setStep('done'), 1300);
    } else {
      setMsg({ text: `${s.short}: ${s.instrument}.`, tone: 'good' });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };

  // Fit five rows on the screen
  const boardW = width - 32;
  const gap = 12;
  const leftW = Math.round(boardW * 0.38);
  const rightW = boardW - leftW - gap;
  const rowGap = 8;
  const avail = height - insets.top - insets.bottom - 64 - 56 - 30 - 40;
  const rowH = Math.max(78, Math.min(116, Math.floor((avail - rowGap * 4) / 5)));
  const face = Math.max(32, Math.min(54, rowH - 46));

  const leftState = (id: SurgeonId) =>
    matched.includes(id) ? 'right' : wrong?.left === id ? 'wrong' : sel?.side === 'left' && sel.id === id ? 'picked' : 'idle';
  const rightState = (id: SurgeonId) =>
    matched.includes(id) ? 'right' : wrong?.right === id ? 'wrong' : sel?.side === 'right' && sel.id === id ? 'picked' : 'idle';
  const tone = (s: string) =>
    s === 'right'
      ? { borderColor: C.teal, backgroundColor: C.tealDeep }
      : s === 'wrong'
      ? { borderColor: C.red, backgroundColor: C.wrongBg }
      : s === 'picked'
      ? { borderColor: C.blue, backgroundColor: C.blueDeep }
      : null;

  const newBest = step === 'done' && (bestAtStart === null || total < bestAtStart);
  const titles: Record<Step, string> = { brief: 'Who gave their name to what?', play: tries > 1 ? 'Match the pairs · last try' : 'Match the pairs', missed: 'Match the surgeon', done: 'Station complete' };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={st.header}>
          <Pressable onPress={close} style={st.iconBtn} accessibilityRole="button" accessibilityLabel="Leave the challenge">
            <CloseIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>TIMED STATION</Text>
            <Text style={st.title} numberOfLines={1} adjustsFontSizeToFit>
              {titles[step as Step]}
            </Text>
          </View>
          {step === 'play' && startAt > 0 && <Clock key={startAt} startAt={startAt} endAt={endAt} penaltyMs={penaltyMs} tries={tries} onOut={outOfTime} />}
        </View>

        {step === 'brief' && (
          <ScrollView contentContainerStyle={st.body}>
            <View style={st.hero}>
              <View style={st.heroIcon}>
                <StopwatchIcon size={30} color="#2A2004" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[st.eyebrow, { color: C.goldSoft }]}>SURPRISE CHALLENGE</Text>
                <SurpriseTitle name={STATION_NAMES.surgeons} spin={attempt === 0} style={st.heroTitle} />
                <Text style={st.small}>Five famous surgeons, and the instruments named after them.</Text>
              </View>
            </View>
            <View style={st.card}>
              <Text style={st.eyebrow}>YOUR TASK</Text>
              {['Tap a surgeon', 'Then tap the instrument named after them'].map((t, i) => (
                <View key={t} style={st.taskRow}>
                  <Text style={st.taskNum}>{i + 1}</Text>
                  <Text style={[st.para, { flex: 1 }]}>{t}</Text>
                </View>
              ))}
              <Text style={[st.small, { marginTop: 6 }]}>The clock starts when you tap Start. Each wrong match adds {PENALTY_MATCH_MS / 1000} seconds.</Text>
              <RulesNote id="surgeons" />
            </View>
            <View style={st.card}>
              <Text style={st.eyebrow}>YOUR COINS</Text>
              <Text style={st.para}>
                {met >= SURGEONS.length
                  ? `You’ve won all ${SURGEONS.length} coins, so any surgeon can turn up here.`
                  : `${met} of ${SURGEONS.length} won. Only surgeons whose coins you’ve won turn up here: win more when they pop up on your home screen.`}
              </Text>
            </View>
            {best !== null && (
              <Text style={[st.small, { textAlign: 'center' }]}>
                Your best: <Text style={{ color: C.goldSoft, fontWeight: '700' }}>{formatTime(best)}</Text>
              </Text>
            )}
            <GoldButton label="Start" onPress={() => start()} />
          </ScrollView>
        )}

        {step === 'play' && (
          <ScrollView contentContainerStyle={st.body}>
            <MsgBar msg={msg} />
            <Text style={st.small}>
              {matched.length} of {rows.length} matched
            </Text>
            <View style={{ flexDirection: 'row', gap }}>
              <View style={{ width: leftW, gap: rowGap }}>
                {rows.map((id) => {
                  const s = SURGEON_BY_ID[id as SurgeonId];
                  const state = leftState(id);
                  return (
                    <Pop key={id} on={state === 'right'}>
                      <Pressable
                        onPress={() => tap('left', id)}
                        style={[m.person, { height: rowH }, tone(state)]}
                        accessibilityRole="button"
                        accessibilityLabel={s.name}
                        accessibilityState={{ selected: state === 'picked', disabled: state === 'right' }}
                      >
                        <SurgeonFace surgeon={s} size={face} />
                        <Text style={m.personName} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>
                          {s.short}
                        </Text>
                      </Pressable>
                    </Pop>
                  );
                })}
              </View>
              <View style={{ width: rightW, gap: rowGap }}>
                {right.map((id, i) => {
                  const s = SURGEON_BY_ID[id as SurgeonId];
                  const state = rightState(id);
                  return (
                    <Pop key={id} on={state === 'right'}>
                      <Pressable
                        onPress={() => tap('right', id)}
                        style={[m.inst, { height: rowH }, tone(state)]}
                        accessibilityRole="button"
                        accessibilityLabel={state === 'right' ? s.instrument : `Instrument ${i + 1}`}
                        accessibilityState={{ selected: state === 'picked', disabled: state === 'right' }}
                      >
                        <View style={m.instBox}>
                          <SureImage source={s.inst} style={{ width: rightW - 12, height: rowH - 12 }} resizeMode="contain" />
                          {state === 'right' && (
                            <View style={m.instName}>
                              <Text style={m.instNameText} numberOfLines={1} adjustsFontSizeToFit>
                                {s.instrument}
                              </Text>
                              <View style={m.tick}>
                                <TickIcon />
                              </View>
                            </View>
                          )}
                        </View>
                      </Pressable>
                    </Pop>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        )}

        {step === 'missed' && (
          <ScrollView>
            <OutOfTime
              id="surgeons"
              tries={tries}
              progress={`Matched ${matched.length} of ${rows.length}`}
              tip="Tap a surgeon's coin in your Purse to read their card: the instrument named after them is on it."
              onRetry={() => start(2)}
              onLeave={onClose}
            />
          </ScrollView>
        )}

        {step === 'done' && (
          <ScrollView contentContainerStyle={st.body}>
            <View style={st.result}>
              <Text style={[st.eyebrow, { color: C.goldSoft }]}>YOUR TIME</Text>
              <Text style={st.resultTime}>{formatTime(total)}</Text>
              <Text style={st.small}>{misses > 0 ? `Including +${penaltyMs / 1000} s for ${misses} wrong match${misses > 1 ? 'es' : ''}` : 'No wrong matches: a clean run'}</Text>
              {newBest ? <Text style={st.bestTag}>New personal best!</Text> : bestAtStart !== null ? <Text style={st.small}>Your best: {formatTime(bestAtStart)}</Text> : null}
            </View>
            <MedalResult id="surgeons" ms={total} before={bestAtStart} />
            <View style={st.card}>
              <Text style={st.eyebrow}>THE PAIRS · TAP TO READ THEIR CARD</Text>
              {rows.map((id) => {
                const s = SURGEON_BY_ID[id as SurgeonId];
                return (
                  <Pressable key={id} onPress={() => onOpenSurgeon(id)} style={m.pair} accessibilityRole="button" accessibilityLabel={`${s.name}: ${s.instrument}. Opens their card`}>
                    <SurgeonFace surgeon={s} size={44} />
                    <View style={{ flex: 1 }}>
                      <Text style={m.pairName}>{s.short}</Text>
                      <Text style={st.small}>{s.instrument}</Text>
                    </View>
                    <Text style={m.chev}>›</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={[st.small, { textAlign: 'center' }]}>Challenges turn up at random, so you never know which one is next.</Text>
            <GoldButton label={againLabel('surgeons', total, bestAtStart)} onPress={tryAgain} />
            <GoldButton label="Done" onPress={onClose} outline />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const m = StyleSheet.create({
  person: { alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 6, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  personName: { color: C.text, fontSize: 12.5, fontWeight: '700', textAlign: 'center', lineHeight: 15 },
  inst: { padding: 5, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  instBox: { flex: 1, borderRadius: 9, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  instName: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 3, paddingHorizontal: 8, backgroundColor: 'rgba(13,92,84,0.92)' },
  instNameText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700', flexShrink: 1 },
  tick: { width: 18, height: 18, borderRadius: 9, backgroundColor: C.teal, alignItems: 'center', justifyContent: 'center' },
  pair: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  pairName: { color: C.text, fontSize: 15, fontWeight: '700' },
  chev: { color: C.muted, fontSize: 24, fontWeight: '300' },
});
