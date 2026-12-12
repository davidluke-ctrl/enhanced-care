// One of the surprise challenges: climb the scrub ladder by putting each step of scrubbing,
// gowning and gloving in order. Drag the right card onto the next rung (or tap it).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { againLabel, CHALLENGE_RULES, limitFor, MedalResult, OutOfTime, RulesNote, TimeLeft } from './challengeRules';
import { Alert, Animated, PanResponder, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { formatTime } from './stationLogic';
import { RUNGS, dealHand, LADDER_PENALTY_MS } from './ladderLogic';
import type { Card } from './ladderLogic';
import { GoldPulse, CloseIcon, GoldButton, MsgBar, StopwatchIcon, SurpriseTitle, TickIcon, st, STATION_NAMES } from './stations';
import type { Msg } from './stations';

type Zone = { x: number; y: number; w: number; h: number };
type Mistake = { rung: number; text: string; why: string };

/* ---------------- one card in the hand: drag it to the ladder, or tap it ---------------- */

function DraggableCard({
  card,
  wrong,
  zone,
  compact,
  onPlay,
}: {
  card: Card;
  wrong: boolean;
  zone: React.MutableRefObject<Zone | null>;
  compact: boolean;
  onPlay: (card: Card) => void;
}) {
  const pan = useRef(new Animated.ValueXY()).current;
  const shake = useRef(new Animated.Value(0)).current;
  const [dragging, setDragging] = useState(false);
  const play = useRef(onPlay);
  play.current = onPlay;
  const isWrong = useRef(wrong);
  isWrong.current = wrong;

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !isWrong.current,
        onMoveShouldSetPanResponder: () => !isWrong.current,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          pan.setValue({ x: 0, y: 0 });
          setDragging(true);
        },
        onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
        onPanResponderRelease: (_e, g) => {
          setDragging(false);
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, friction: 7, useNativeDriver: false }).start();
          const tap = Math.abs(g.dx) < 8 && Math.abs(g.dy) < 8;
          const z = zone.current;
          const overLadder = !!z && g.moveX <= z.x + z.w + 12 && g.moveY >= z.y - 40 && g.moveY <= z.y + z.h + 40;
          if (tap || overLadder) play.current(card);
        },
        onPanResponderTerminate: () => {
          setDragging(false);
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        },
      }),
    []
  );

  // a quick shake when it turns out to be wrong
  useEffect(() => {
    if (!wrong) return;
    Animated.sequence(
      [10, -10, 7, -7, 3, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 50, useNativeDriver: false }))
    ).start();
  }, [wrong]);

  return (
    <Animated.View
      {...responder.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={card.text}
      accessibilityHint="Places this step on the next rung of the ladder"
      accessibilityState={{ disabled: wrong }}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => !wrong && play.current(card)}
      style={[
        ls.card,
        compact && { padding: 9 },
        wrong && ls.cardWrong,
        dragging && ls.cardDragging,
        { zIndex: dragging ? 20 : 1, elevation: dragging ? 12 : 2, transform: [{ translateX: Animated.add(pan.x, shake) }, { translateY: pan.y }] },
      ]}
    >
      <GoldPulse radius={14} off={wrong || dragging} />
      <Text style={[ls.cardText, compact && { fontSize: 12.5, lineHeight: 16 }, wrong && { color: C.redSoft }]}>{card.text}</Text>
      {wrong && <Text style={ls.cardTag}>+{LADDER_PENALTY_MS / 1000} s</Text>}
    </Animated.View>
  );
}

/* ---------------- the ladder: rung 1 at the bottom, climbing up ---------------- */

function Ladder({ rung, compact, onZone }: { rung: number; compact: boolean; onZone: (z: Zone) => void }) {
  const ref = useRef<View>(null);
  const [h, setH] = useState(0);
  const rowH = h / RUNGS.length;
  const order = RUNGS.map((_, i) => RUNGS.length - 1 - i); // top of the screen = last step

  return (
    <View
      ref={ref}
      style={[ls.ladder, { width: compact ? '38%' : '40%' }]}
      onLayout={(e) => {
        setH(e.nativeEvent.layout.height);
        setTimeout(() => ref.current?.measureInWindow((x, y, w, hh) => onZone({ x, y, w, h: hh })), 0);
      }}
      accessibilityLabel={`Ladder: ${rung} of ${RUNGS.length} rungs climbed`}
    >
      <View style={[ls.rail, { left: 13 }]} />
      <View style={[ls.rail, { right: 0 }]} />
      {h > 0 &&
        order.map((i) => {
          const placed = i < rung;
          const current = i === rung;
          return (
            <View key={i} style={[ls.rungRow, { height: rowH }]}>
              <View style={[ls.num, placed && ls.numDone, current && ls.numNow]}>
                {placed ? <TickIcon /> : <Text style={[ls.numText, current && { color: C.blueSoft }]}>{i + 1}</Text>}
              </View>
              <View style={[ls.slot, { minHeight: Math.max(24, rowH - 6) }, placed && ls.slotDone, current && ls.slotNow]}>
                <Text
                  numberOfLines={2}
                  style={[ls.slotText, compact && { fontSize: 10.5, lineHeight: 13 }, placed && { color: C.tealSoft }, current && { color: C.blueSoft, fontWeight: '700' }]}
                >
                  {placed ? RUNGS[i].short : current ? 'Next step here' : ''}
                </Text>
              </View>
            </View>
          );
        })}
    </View>
  );
}

/* ---------------- the station ---------------- */

type Step = 'brief' | 'climb' | 'missed' | 'done';
const LIMIT_MS = CHALLENGE_RULES.scrub.limitMs as number;

export function ScrubLadderStation({ best, onClose, onFinish }: { best: number | null; onClose: () => void; onFinish: (ms: number) => void }) {
  const { height } = useWindowDimensions();
  const compact = height < 740; // small phones, e.g. iPhone SE
  const [step, setStep] = useState<Step>('brief');
  const [rung, setRung] = useState(0);
  const [hand, setHand] = useState<Card[]>(() => dealHand(0));
  const [tried, setTried] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [msg, setMsg] = useState<Msg | null>(null);
  const [startAt, setStartAt] = useState(0);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [bestAtStart, setBestAtStart] = useState<number | null>(best);
  const [tries, setTries] = useState(1); // two tries against the clock (challengeRules.tsx)
  const zone = useRef<Zone | null>(null);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const running = step === 'climb';
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [running]);

  const penaltyMs = mistakes.length * LADDER_PENALTY_MS;
  const elapsed = startAt ? (endAt ?? now) - startAt : 0;
  const total = elapsed + penaltyMs;
  const left = (limitFor('scrub', tries) ?? LIMIT_MS) - total;

  // out of time: one more try, or not this time
  useEffect(() => {
    if (step !== 'climb' || endAt || left > 0) return;
    timers.current.forEach(clearTimeout);
    setEndAt(Date.now());
    setHand([]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    setStep('missed');
  }, [left, step, endAt]);

  const reported = useRef(false);
  useEffect(() => {
    if (step === 'done' && !reported.current) {
      reported.current = true;
      onFinish(total);
    }
  }, [step]);

  const start = (t0 = 1) => {
    reported.current = false;
    setTries(t0);
    setBestAtStart(best);
    const t = Date.now();
    setStartAt(t);
    setNow(t);
    setEndAt(null);
    setRung(0);
    setHand(dealHand(0));
    setTried([]);
    setMistakes([]);
    setMsg({ text: 'Rung 1: what do you do first?', tone: 'info' });
    setStep('climb');
  };

  const close = () => {
    if (!running) return onClose();
    Alert.alert('Leave the station?', "Your time won't count.", [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: onClose },
    ]);
  };

  // keep the latest state for the card handlers
  const playRef = useRef<(c: Card) => void>(() => {});
  playRef.current = (card: Card) => {
    if (step !== 'climb' || endAt || tried.includes(card.id)) return;
    if (!card.correct) {
      setTried((t) => [...t, card.id]);
      setMistakes((m) => [...m, { rung, text: card.text, why: card.why }]);
      setMsg({ text: `${card.why} +${LADDER_PENALTY_MS / 1000} s`, tone: 'bad' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    const next = rung + 1;
    setRung(next);
    setTried([]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (next >= RUNGS.length) {
      setEndAt(Date.now());
      setHand([]);
      setMsg({ text: 'Top of the ladder: scrubbed, gowned and gloved.', tone: 'good' });
      later(() => setStep('done'), 1100);
    } else {
      setHand(dealHand(next));
      setMsg({ text: `Rung ${next} done: ${RUNGS[rung].short.toLowerCase()}. What comes next?`, tone: 'good' });
    }
  };
  const onPlay = useMemo(() => (c: Card) => playRef.current(c), []);

  const newBest = step === 'done' && (bestAtStart === null || total < bestAtStart);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={st.header}>
          <Pressable onPress={close} style={st.iconBtn} accessibilityRole="button" accessibilityLabel="Leave the station">
            <CloseIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>TIMED STATION</Text>
            <Text style={st.title}>{step === 'done' ? 'Station complete' : step === 'climb' ? (tries > 1 ? 'Climb the ladder · last try' : 'Climb the ladder') : 'Scrub, gown and glove'}</Text>
          </View>
          {step === 'climb' && <TimeLeft leftMs={left} />}
        </View>

        {step === 'brief' && (
          <ScrollView contentContainerStyle={st.body}>
            <View style={st.hero}>
              <View style={st.heroIcon}>
                <StopwatchIcon size={30} color="#2A2004" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[st.eyebrow, { color: C.goldSoft }]}>SURPRISE CHALLENGE</Text>
                <SurpriseTitle name={STATION_NAMES.scrub} spin style={st.heroTitle} />
                <Text style={st.small}>Climb the ladder: ten steps from bare hands to gowned and gloved.</Text>
              </View>
            </View>
            <View style={st.card}>
              <Text style={st.eyebrow}>HOW IT WORKS</Text>
              <Text style={st.para}>
                The ladder starts at the bottom. At each rung you get four cards: the right next step, and some that are nearly right or
                come later.
              </Text>
              <Text style={st.para}>Drag the right card onto the ladder, or tap it.</Text>
              <Text style={[st.small, { marginTop: 4 }]}>
                The clock starts when you tap Start. Each wrong card adds {LADDER_PENALTY_MS / 1000} seconds. Read carefully: the wrong ones
                differ by just a word or two.
              </Text>
              <RulesNote id="scrub" />
            </View>
            {best !== null && (
              <Text style={[st.small, { textAlign: 'center' }]}>
                Your best: <Text style={{ color: C.goldSoft, fontWeight: '700' }}>{formatTime(best)}</Text>
              </Text>
            )}
            <GoldButton label="Start" onPress={() => start()} />
          </ScrollView>
        )}

        {step === 'climb' && (
          <View style={[st.body, { flex: 1 }]}>
            <MsgBar msg={msg} />
            <Text style={st.small}>
              Rung {Math.min(rung + 1, RUNGS.length)} of {RUNGS.length} · drag the next step onto the ladder, or tap it
            </Text>
            <View style={ls.play}>
              <Ladder rung={rung} compact={compact} onZone={(z) => (zone.current = z)} />
              <View style={ls.hand}>
                {hand.map((c) => (
                  <DraggableCard key={c.id} card={c} wrong={tried.includes(c.id)} zone={zone} compact={compact} onPlay={onPlay} />
                ))}
              </View>
            </View>
          </View>
        )}

        {step === 'missed' && (
          <ScrollView>
            <OutOfTime
              id="scrub"
              tries={tries}
              progress={`Reached rung ${Math.min(rung + 1, RUNGS.length)} of ${RUNGS.length}`}
              tip="Hat, mask and eyewear before you scrub; gown before gloves; and nothing unsterile once your hands are clean."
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
              <Text style={st.small}>
                {penaltyMs > 0
                  ? `Including +${penaltyMs / 1000} s for ${mistakes.length} wrong card${mistakes.length > 1 ? 's' : ''}`
                  : 'No wrong cards: a clean climb'}
              </Text>
              {newBest ? (
                <Text style={st.bestTag}>New personal best!</Text>
              ) : bestAtStart !== null ? (
                <Text style={st.small}>Your best: {formatTime(bestAtStart)}</Text>
              ) : null}
            </View>
            <MedalResult id="scrub" ms={total} before={bestAtStart} />

            <View style={st.card}>
              <Text style={st.eyebrow}>THE LADDER</Text>
              {RUNGS.map((r, i) => (
                <View key={i} style={ls.reviewRow}>
                  <Text style={ls.reviewNum}>{i + 1}</Text>
                  <Text style={[st.para, { flex: 1, fontSize: 14, lineHeight: 19 }]}>{r.text}</Text>
                </View>
              ))}
            </View>

            {mistakes.length > 0 && (
              <View style={st.card}>
                <Text style={st.eyebrow}>CARDS YOU GOT WRONG</Text>
                {mistakes.map((m, i) => (
                  <View key={i} style={{ gap: 2, marginTop: i ? 6 : 0 }}>
                    <Text style={[st.para, { fontSize: 14, color: C.redSoft }]}>
                      Rung {m.rung + 1}: {m.text}
                    </Text>
                    <Text style={st.small}>{m.why}</Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={[st.small, { textAlign: 'center' }]}>Challenges turn up at random, so you never know which one is next.</Text>
            <GoldButton label={againLabel('scrub', total, bestAtStart)} onPress={() => start()} />
            <GoldButton label="Done" onPress={onClose} outline />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const ls = StyleSheet.create({
  play: { flex: 1, flexDirection: 'row', gap: 12 },
  hand: { flex: 1, gap: 8 },
  ladder: { paddingVertical: 2 },
  rail: { position: 'absolute', top: 0, bottom: 0, width: 3, borderRadius: 2, backgroundColor: C.line },
  rungRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  num: { width: 29, height: 29, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: C.locked, borderWidth: 1.5, borderColor: C.lockedBorder },
  numDone: { backgroundColor: C.teal, borderColor: C.teal },
  numNow: { backgroundColor: C.blueDeep, borderColor: C.blue },
  numText: { color: C.muted, fontSize: 12, fontWeight: '700' },
  slot: { flex: 1, justifyContent: 'center', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 9, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  slotDone: { backgroundColor: C.tealDeep, borderColor: C.teal },
  slotNow: { backgroundColor: C.blueDeep, borderColor: C.blue, borderStyle: 'dashed', borderWidth: 1.5 },
  slotText: { color: C.muted, fontSize: 11.5, lineHeight: 14, fontWeight: '600' },
  card: { padding: 11, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  cardWrong: { backgroundColor: C.wrongBg, borderColor: C.red, opacity: 0.7 },
  cardDragging: { borderColor: C.blue, backgroundColor: C.blueDeep, shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } },
  cardText: { color: C.text, fontSize: 13.5, lineHeight: 18, fontWeight: '600' },
  cardTag: { color: C.redSoft, fontSize: 12, fontWeight: '700', marginTop: 4 },
  reviewRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  reviewNum: { width: 22, height: 22, borderRadius: 11, textAlign: 'center', lineHeight: 22, overflow: 'hidden', backgroundColor: C.tealDeep, color: C.tealSoft, fontSize: 12, fontWeight: '700' },
});
