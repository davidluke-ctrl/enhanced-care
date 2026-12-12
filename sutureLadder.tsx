// One of the surprise challenges: the suture ladder. Each rung is a procedure; pick the right suture to climb.
// 25 seconds for the whole ladder. Run out and it bleeds down the ladder: one more try, then it's not this time.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { formatTime } from './stationLogic';
import { CloseIcon, GoldButton, GoldPulse, MsgBar, StopwatchIcon, SurpriseTitle, TickIcon, st, STATION_NAMES } from './stations';
import type { Msg } from './stations';
import { SUTURE_RUNGS, LADDER_LIMIT_MS, WRONG_COST_MS, dealClimb, dealOptions } from './sutureLadderLogic';
import { againLabel, limitFor, MedalResult, OutOfTime } from './challengeRules';
import type { SutureOption, SutureRung } from './sutureLadderLogic';

const BLOOD = '#B3121F';
const BLEED_MS = 2400; // how long the bleeding runs before the out-of-time screen

/* ---------------- the bleeding: drips running down the ladder ---------------- */

function Drip({ x, delay, height }: { x: number; delay: number; height: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 1500 + Math.random() * 500, delay, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
  }, []);
  const h = v.interpolate({ inputRange: [0, 1], outputRange: [0, height] });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: `${x * 100}%` }}>
      <Animated.View style={{ width: 5, height: h, backgroundColor: BLOOD, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, opacity: 0.92 }} />
      <Animated.View style={{ position: 'absolute', left: -4, width: 13, height: 16, borderRadius: 8, backgroundColor: BLOOD, transform: [{ translateY: Animated.add(h, -8) }] }} />
    </View>
  );
}

function Bleeding({ height }: { height: number }) {
  const tint = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.timing(tint, { toValue: 0.35, duration: 180, useNativeDriver: false }),
      Animated.timing(tint, { toValue: 0.12, duration: 900, useNativeDriver: false }),
    ]).start();
  }, []);
  const drips = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ x: 0.04 + (i / 9) * 0.9 + Math.random() * 0.05, delay: Math.random() * 500 })), []);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: BLOOD, opacity: tint, borderRadius: 12 }]} />
      {drips.map((d, i) => (
        <Drip key={i} x={d.x} delay={d.delay} height={height} />
      ))}
    </View>
  );
}

/* ---------------- the ladder: rung 1 at the bottom ---------------- */

function Ladder({ climb, rung, bleeding }: { climb: SutureRung[]; rung: number; bleeding: boolean }) {
  const [h, setH] = useState(0);
  const order = climb.map((_, i) => climb.length - 1 - i); // top of the screen = last rung
  return (
    <View style={ls.ladder} onLayout={(e) => setH(e.nativeEvent.layout.height)} accessibilityLabel={`Ladder: ${rung} of ${climb.length} rungs climbed`}>
      <View style={[ls.rail, { left: 0 }]} />
      <View style={[ls.rail, { right: 0 }]} />
      {order.map((i) => {
        const done = i < rung;
        const now = i === rung;
        return (
          <View key={i} style={[ls.rung, done && ls.rungDone, now && ls.rungNow]}>
            <View style={[ls.num, done && ls.numDone, now && ls.numNow]}>
              {done ? <TickIcon /> : <Text style={[ls.numText, now && { color: C.blueSoft }]}>{i + 1}</Text>}
            </View>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[ls.rungText, done && { color: C.tealSoft }, now && { color: C.text, fontWeight: '700' }]}>
              {climb[i].procedure}
            </Text>
            {done && <Text style={ls.rungSuture}>{climb[i].suture}</Text>}
          </View>
        );
      })}
      {bleeding && h > 0 && <Bleeding height={h} />}
    </View>
  );
}

/* ---------------- the station ---------------- */

type Step = 'brief' | 'climb' | 'missed' | 'done';
type Mistake = { procedure: string; picked: string; right: string; why: string };

export function SutureLadderStation({ best, onClose, onFinish }: { best: number | null; onClose: () => void; onFinish: (ms: number) => void }) {
  const [step, setStep] = useState<Step>('brief');
  const [climb, setClimb] = useState<SutureRung[]>(() => dealClimb());
  const [rung, setRung] = useState(0);
  const [options, setOptions] = useState<SutureOption[]>([]);
  const [tried, setTried] = useState<string[]>([]);
  const [wrong, setWrong] = useState(0); // wrong picks this climb (each costs a second)
  const [mistakes, setMistakes] = useState<Mistake[]>([]); // every wrong pick, for the review
  const [attempts, setAttempts] = useState(1);
  const [bleeding, setBleeding] = useState(false);
  const [msg, setMsg] = useState<Msg | null>(null);
  const [startAt, setStartAt] = useState(0);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [bestAtStart, setBestAtStart] = useState<number | null>(best);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const running = step === 'climb' && !bleeding && !endAt;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 50);
    return () => clearInterval(id);
  }, [running]);

  const used = startAt ? (endAt ?? now) - startAt + wrong * WRONG_COST_MS : 0;
  const left = Math.max(0, (limitFor('sutures', attempts) ?? LADDER_LIMIT_MS) - used);

  // a fresh climb from the bottom, in a new order
  const begin = () => {
    const c = dealClimb();
    setClimb(c);
    setRung(0);
    setOptions(dealOptions(c[0]));
    setTried([]);
    setWrong(0);
    setBleeding(false);
    setEndAt(null);
    const t = Date.now();
    setStartAt(t);
    setNow(t);
    setMsg({ text: `${c[0].procedure}: which suture?`, tone: 'info' });
  };

  const start = () => {
    reported.current = false;
    setBestAtStart(best);
    setMistakes([]);
    setAttempts(1);
    begin();
    setStep('climb');
  };

  // out of time: it bleeds down the ladder, then one more try (or not this time)
  useEffect(() => {
    if (!running || left > 0) return;
    setBleeding(true);
    setMsg({ text: "Out of time: it's bleeding!", tone: 'bad' });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    later(() => setStep('missed'), BLEED_MS);
  }, [left, running]);
  const retry = () => {
    setAttempts(2);
    begin();
    setStep('climb');
  };

  const reported = useRef(false);
  useEffect(() => {
    if (step === 'done' && !reported.current) {
      reported.current = true;
      onFinish(used);
    }
  }, [step]);

  const pick = (o: SutureOption) => {
    if (!running || tried.includes(o.key)) return;
    const r = climb[rung];
    if (!o.correct) {
      setTried((t) => [...t, o.key]);
      setWrong((w) => w + 1);
      setMistakes((m) => [...m, { procedure: r.procedure, picked: o.suture, right: r.suture, why: r.why }]);
      setMsg({ text: `Not ${o.suture}. −${WRONG_COST_MS / 1000} s`, tone: 'bad' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const next = rung + 1;
    setRung(next);
    setTried([]);
    if (next >= climb.length) {
      setEndAt(Date.now());
      setOptions([]);
      setMsg({ text: 'Top of the ladder!', tone: 'good' });
      later(() => setStep('done'), 1000);
    } else {
      setOptions(dealOptions(climb[next]));
      setMsg({ text: `${climb[next].procedure}: which suture?`, tone: 'info' });
    }
  };

  const close = () => {
    if (step !== 'climb') return onClose();
    Alert.alert('Leave the station?', "Your time won't count.", [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: onClose },
    ]);
  };

  const newBest = step === 'done' && (bestAtStart === null || used < bestAtStart);
  const urgent = left < 3000;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={st.header}>
          <Pressable onPress={close} style={st.iconBtn} accessibilityRole="button" accessibilityLabel="Leave the station">
            <CloseIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>TIMED STATION</Text>
            <Text style={st.title}>{step === 'done' ? 'Station complete' : step === 'missed' ? 'Suture ladder' : step === 'climb' ? (attempts > 1 ? 'Climb the ladder · last try' : 'Climb the ladder') : 'Suture ladder'}</Text>
          </View>
          {step === 'climb' && (
            <View style={[st.timer, urgent && { backgroundColor: '#4A1015', borderColor: BLOOD }]} accessibilityLabel={`${(left / 1000).toFixed(1)} seconds left`}>
              <StopwatchIcon size={16} color={urgent ? '#FFB3B8' : C.goldSoft} />
              <Text style={[st.timerText, { fontSize: 20 }, urgent && { color: '#FFB3B8' }]}>{(left / 1000).toFixed(1)}</Text>
            </View>
          )}
        </View>

        {step === 'brief' && (
          <ScrollView contentContainerStyle={st.body}>
            <View style={st.hero}>
              <View style={st.heroIcon}>
                <StopwatchIcon size={30} color="#2A2004" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[st.eyebrow, { color: C.goldSoft }]}>SURPRISE CHALLENGE</Text>
                <SurpriseTitle name={STATION_NAMES.sutures} spin style={st.heroTitle} />
                <Text style={st.small}>Ten procedures, ten sutures, {LADDER_LIMIT_MS / 1000} seconds.</Text>
              </View>
            </View>
            <View style={st.card}>
              <Text style={st.eyebrow}>HOW IT WORKS</Text>
              <Text style={st.para}>Each rung of the ladder is a procedure. Pick the right suture for it to climb to the next rung.</Text>
              <Text style={st.para}>You have {LADDER_LIMIT_MS / 1000} seconds for the whole ladder. Each wrong suture takes {WRONG_COST_MS / 1000} second off the clock.</Text>
              <Text style={[st.small, { marginTop: 4 }]}>Run out of time and it bleeds. You get one more try, in a new order. Read the sizes carefully.</Text>
              <Text style={st.small}>Medals: bronze for reaching the top, silver under 20 seconds, gold under 15.</Text>
            </View>
            {best !== null && (
              <Text style={[st.small, { textAlign: 'center' }]}>
                Your best: <Text style={{ color: C.goldSoft, fontWeight: '700' }}>{formatTime(best)}</Text>
              </Text>
            )}
            <GoldButton label="Start" onPress={start} />
          </ScrollView>
        )}

        {step === 'climb' && (
          <View style={[st.body, { flex: 1 }]}>
            <MsgBar msg={msg} />
            <Ladder climb={climb} rung={rung} bleeding={bleeding} />
            <View style={ls.options}>
              {options.map((o) => {
                const bad = tried.includes(o.key);
                return (
                  <Pressable
                    key={o.key}
                    onPress={() => pick(o)}
                    disabled={bad || bleeding}
                    accessibilityRole="button"
                    accessibilityLabel={`${o.suture}${o.detail ? `, ${o.detail}` : ''}`}
                    style={({ pressed }) => [ls.option, pressed && { borderColor: C.blue }, bad && ls.optionWrong, bleeding && { opacity: 0.4 }]}
                  >
                    <GoldPulse off={bad || bleeding} />
                    <Text style={[ls.optionText, bad && { color: C.redSoft }]}>{o.suture}</Text>
                    {o.detail ? <Text style={ls.optionDetail}>{o.detail}</Text> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {step === 'missed' && (
          <ScrollView>
            <OutOfTime
              id="sutures"
              tries={attempts}
              progress={`Climbed ${rung} of ${climb.length} rungs`}
              tip="Skin: monofilament, finer on the face. Deep layers and ties: braided absorbable. Read the sizes carefully."
              onRetry={retry}
              onLeave={onClose}
            />
          </ScrollView>
        )}

        {step === 'done' && (
          <ScrollView contentContainerStyle={st.body}>
            <View style={st.result}>
              <Text style={[st.eyebrow, { color: C.goldSoft }]}>YOUR TIME</Text>
              <Text style={st.resultTime}>{formatTime(used)}</Text>
              <Text style={st.small}>
                {attempts === 1 ? 'Made it first try!' : 'Made it on your last try'}
                {wrong > 0 ? `, including ${wrong} s for wrong sutures` : ''}
              </Text>
              {newBest ? <Text style={st.bestTag}>New personal best!</Text> : bestAtStart !== null ? <Text style={st.small}>Your best: {formatTime(bestAtStart)}</Text> : null}
            </View>
            <MedalResult id="sutures" ms={used} before={bestAtStart} />

            <View style={st.card}>
              <Text style={st.eyebrow}>THE LADDER</Text>
              {SUTURE_RUNGS.map((r) => (
                <View key={r.procedure} style={{ gap: 2 }}>
                  <Text style={[st.para, { fontSize: 14, lineHeight: 19 }]}>
                    {r.procedure}: <Text style={{ color: C.tealSoft, fontWeight: '700' }}>{r.suture}</Text>
                    {r.detail ? <Text style={st.small}> ({r.detail.toLowerCase()})</Text> : null}
                  </Text>
                  <Text style={st.small}>{r.why}</Text>
                </View>
              ))}
            </View>

            {mistakes.length > 0 && (
              <View style={st.card}>
                <Text style={st.eyebrow}>SUTURES YOU GOT WRONG</Text>
                {mistakes.map((m, i) => (
                  <Text key={i} style={[st.para, { fontSize: 14, lineHeight: 19 }]}>
                    {m.procedure}: <Text style={{ color: C.redSoft }}>not {m.picked}</Text>, but {m.right}
                  </Text>
                ))}
              </View>
            )}

            <Text style={[st.small, { textAlign: 'center' }]}>Typical choices: your hospital may use different ones.</Text>
            <GoldButton label={againLabel('sutures', used, bestAtStart)} onPress={start} />
            <GoldButton label="Done" onPress={onClose} outline />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const ls = StyleSheet.create({
  ladder: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 8, paddingVertical: 2, gap: 4 },
  rail: { position: 'absolute', top: 0, bottom: 0, width: 4, borderRadius: 2, backgroundColor: C.line },
  rung: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, borderRadius: 9, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, maxHeight: 46 },
  rungDone: { backgroundColor: C.tealDeep, borderColor: C.teal },
  rungNow: { backgroundColor: C.blueDeep, borderColor: C.blue, borderWidth: 1.5 },
  num: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: C.locked, borderWidth: 1.5, borderColor: C.lockedBorder },
  numDone: { backgroundColor: C.teal, borderColor: C.teal },
  numNow: { backgroundColor: C.blueDeep, borderColor: C.blue },
  numText: { color: C.muted, fontSize: 11, fontWeight: '700' },
  rungText: { flex: 1, color: C.muted, fontSize: 13, fontWeight: '600' },
  rungSuture: { color: C.tealSoft, fontSize: 12, fontWeight: '700' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { width: '48.5%', minHeight: 58, justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  optionWrong: { backgroundColor: C.wrongBg, borderColor: C.red, opacity: 0.7 },
  optionText: { color: C.text, fontSize: 16, fontWeight: '700' },
  optionDetail: { color: C.muted, fontSize: 11.5, marginTop: 2 },
});
