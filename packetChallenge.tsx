// Surprise challenge: read the packet. Five of David's packet photos, three quick questions each, against the clock.
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { formatTime } from './stationLogic';
import { CloseIcon, GoldButton, MsgBar, StopwatchIcon, SurpriseTitle, st, STATION_NAMES } from './stations';
import type { Msg } from './stations';
import { PACKETS_PER_GO, PACKET_PENALTY_MS, dealPackets, questionsFor } from './packetLogic';
import type { Packet, PacketQuestion } from './packetLogic';
import { againLabel, CHALLENGE_RULES, limitFor, MedalResult, OutOfTime, RulesNote, TimeLeft } from './challengeRules';

const LIMIT_MS = CHALLENGE_RULES.packet.limitMs as number;

const aspectOf = (src: any) => {
  const r = Image.resolveAssetSource(src);
  return r && r.width && r.height ? r.width / r.height : 1.6;
};

type Step = 'brief' | 'play' | 'missed' | 'done';
type Mistake = { packet: string; q: string; picked: string; answer: string };

export function PacketChallenge({ best, onClose, onFinish }: { best: number | null; onClose: () => void; onFinish: (ms: number) => void }) {
  const { width } = useWindowDimensions();
  const [step, setStep] = useState<Step>('brief');
  const [packets, setPackets] = useState<Packet[]>(() => dealPackets());
  const [pi, setPi] = useState(0);
  const [qs, setQs] = useState<PacketQuestion[]>([]);
  const [qi, setQi] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const [right, setRight] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [msg, setMsg] = useState<Msg | null>(null);
  const [startAt, setStartAt] = useState(0);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [bestAtStart, setBestAtStart] = useState<number | null>(best);
  const [tries, setTries] = useState(1); // two tries against the clock (challengeRules.tsx)

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const running = step === 'play' && !endAt;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [running]);

  const penaltyMs = mistakes.length * PACKET_PENALTY_MS;
  const elapsed = startAt ? (endAt ?? now) - startAt : 0;
  const total = elapsed + penaltyMs;
  const left = (limitFor('packet', tries) ?? LIMIT_MS) - total;

  // out of time: one more try, or not this time
  useEffect(() => {
    if (step !== 'play' || endAt || left > 0) return;
    timers.current.forEach(clearTimeout);
    setEndAt(Date.now());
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
    const ps = dealPackets();
    setPackets(ps);
    setPi(0);
    setQs(questionsFor(ps[0]));
    setQi(0);
    setTried([]);
    setRight(null);
    setMistakes([]);
    const t = Date.now();
    setStartAt(t);
    setNow(t);
    setEndAt(null);
    setMsg({ text: 'Packet 1: read it carefully.', tone: 'info' });
    setStep('play');
  };

  const answer = (opt: string) => {
    if (!running || right || tried.includes(opt)) return;
    const q = qs[qi];
    if (opt !== q.answer) {
      setTried((t) => [...t, opt]);
      setMistakes((m) => [...m, { packet: packets[pi].name, q: q.q, picked: opt, answer: q.answer }]);
      setMsg({ text: `Not ${opt}. +${PACKET_PENALTY_MS / 1000} s`, tone: 'bad' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    setRight(opt);
    setMsg({ text: q.why, tone: 'good' });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    later(() => {
      setTried([]);
      setRight(null);
      if (qi + 1 < qs.length) return setQi(qi + 1);
      if (pi + 1 < packets.length) {
        const next = pi + 1;
        setPi(next);
        setQs(questionsFor(packets[next]));
        setQi(0);
        setMsg({ text: `Packet ${next + 1}: ${packets[pi].name} done.`, tone: 'info' });
        return;
      }
      setEndAt(Date.now());
      setMsg({ text: 'All five packets read.', tone: 'good' });
      later(() => setStep('done'), 700);
    }, 650);
  };

  const close = () => {
    if (step !== 'play') return onClose();
    Alert.alert('Leave the station?', "Your time won't count.", [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: onClose },
    ]);
  };

  const newBest = step === 'done' && (bestAtStart === null || total < bestAtStart);
  const p = packets[pi];
  const q = qs[qi];
  const imgW = width - 32;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={st.header}>
          <Pressable onPress={close} style={st.iconBtn} accessibilityRole="button" accessibilityLabel="Leave the station">
            <CloseIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>TIMED STATION</Text>
            <Text style={st.title}>{step === 'done' ? 'Station complete' : step === 'play' ? `Packet ${pi + 1} of ${PACKETS_PER_GO}${tries > 1 ? ' · last try' : ''}` : 'Read the packet'}</Text>
          </View>
          {step === 'play' && <TimeLeft leftMs={left} />}
        </View>

        {step === 'brief' && (
          <ScrollView contentContainerStyle={st.body}>
            <View style={st.hero}>
              <View style={st.heroIcon}>
                <StopwatchIcon size={30} color="#2A2004" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[st.eyebrow, { color: C.goldSoft }]}>SURPRISE CHALLENGE</Text>
                <SurpriseTitle name={STATION_NAMES.packet} spin style={st.heroTitle} />
                <Text style={st.small}>Five real suture packets. Can you read them at a glance?</Text>
              </View>
            </View>
            <View style={st.card}>
              <Text style={st.eyebrow}>HOW IT WORKS</Text>
              <Text style={st.para}>For each packet, answer three questions: its size, whether it's absorbable, and the needle point.</Text>
              <Text style={[st.small, { marginTop: 4 }]}>The clock starts when you tap Start. Each wrong answer adds {PACKET_PENALTY_MS / 1000} seconds.</Text>
              <RulesNote id="packet" />
            </View>
            {best !== null && (
              <Text style={[st.small, { textAlign: 'center' }]}>
                Your best: <Text style={{ color: C.goldSoft, fontWeight: '700' }}>{formatTime(best)}</Text>
              </Text>
            )}
            <GoldButton label="Start" onPress={() => start()} />
          </ScrollView>
        )}

        {step === 'play' && p && q && (
          <ScrollView contentContainerStyle={st.body}>
            <Image source={p.image} style={{ width: imgW, height: imgW / aspectOf(p.image), borderRadius: 10 }} resizeMode="contain" accessibilityLabel="A suture packet" />
            <MsgBar msg={msg} />
            <Text style={pk.question}>
              {q.q} <Text style={st.small}>({qi + 1} of 3)</Text>
            </Text>
            <View style={pk.options}>
              {q.options.map((o) => {
                const bad = tried.includes(o);
                const good = right === o;
                return (
                  <Pressable
                    key={o}
                    onPress={() => answer(o)}
                    disabled={bad || !!right}
                    accessibilityRole="button"
                    accessibilityLabel={o}
                    style={({ pressed }) => [pk.option, q.options.length === 2 && { width: '48.5%' }, pressed && { borderColor: C.blue }, bad && pk.wrong, good && pk.right]}
                  >
                    <Text style={[pk.optionText, bad && { color: C.redSoft }, good && { color: C.tealSoft }]}>{o}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        )}

        {step === 'missed' && (
          <ScrollView>
            <OutOfTime
              id="packet"
              tries={tries}
              progress={`Reached packet ${pi + 1} of ${PACKETS_PER_GO}`}
              tip="The size and the material are printed on the front; the needle symbol shows its point and curve."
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
              <Text style={st.small}>{penaltyMs > 0 ? `Including +${penaltyMs / 1000} s for ${mistakes.length} wrong answer${mistakes.length > 1 ? 's' : ''}` : 'No wrong answers: every packet read right'}</Text>
              {newBest ? <Text style={st.bestTag}>New personal best!</Text> : bestAtStart !== null ? <Text style={st.small}>Your best: {formatTime(bestAtStart)}</Text> : null}
            </View>
            <MedalResult id="packet" ms={total} before={bestAtStart} />
            <View style={st.card}>
              <Text style={st.eyebrow}>THE PACKETS</Text>
              {packets.map((x) => (
                <Text key={x.key} style={[st.para, { fontSize: 14, lineHeight: 19 }]}>
                  <Text style={{ fontWeight: '700' }}>{x.name}</Text>: {x.absorbable ? 'absorbable' : 'non-absorbable'}, {x.braided ? 'braided' : 'monofilament'}. {x.point} needle, {x.needle}.
                </Text>
              ))}
            </View>
            {mistakes.length > 0 && (
              <View style={st.card}>
                <Text style={st.eyebrow}>ANSWERS YOU GOT WRONG</Text>
                {mistakes.map((m, i) => (
                  <Text key={i} style={[st.para, { fontSize: 14, lineHeight: 19 }]}>
                    {m.packet}, {m.q.toLowerCase()} <Text style={{ color: C.redSoft }}>Not {m.picked}</Text>, but {m.answer}.
                  </Text>
                ))}
              </View>
            )}
            <GoldButton label={againLabel('packet', total, bestAtStart)} onPress={() => start()} />
            <GoldButton label="Done" onPress={onClose} outline />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const pk = StyleSheet.create({
  question: { color: C.text, fontSize: 18, fontWeight: '700' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { width: '48.5%', minHeight: 56, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8, borderRadius: 12, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  optionText: { color: C.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  wrong: { backgroundColor: C.wrongBg, borderColor: C.red, opacity: 0.7 },
  right: { backgroundColor: C.tealDeep, borderColor: C.teal },
});
