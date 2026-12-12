// Surprise challenge: spot the missing instrument. Study the tray for five seconds, one instrument vanishes, pick which.
// The clock only runs while you're choosing.
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { formatTime } from './stationLogic';
import { CloseIcon, GoldButton, MsgBar, StopwatchIcon, SurpriseTitle, st, STATION_NAMES } from './stations';
import type { Msg } from './stations';
import { MISSING_PENALTY_MS, ROUND_SIZES, SHUFFLE_FROM, STUDY_MS, dealRound } from './missingLogic';
import type { MissingRound, TrayItem } from './missingLogic';

const DRAPE = '#758491';

function Tile({ item, w, state, name }: { item: TrayItem | null; w: number; state?: 'right' | 'wrong'; name?: boolean }) {
  const h = Math.round((w * 496) / 1200);
  return (
    <View style={[ms.tile, { width: w, height: h }, state === 'right' && { borderColor: C.teal }, state === 'wrong' && { borderColor: C.red, opacity: 0.55 }]}>
      {item ? (
        <Image source={item.image} style={{ width: w - 4, height: h - 4, borderRadius: 6 }} resizeMode="cover" accessibilityLabel={name ? item.name : 'An instrument'} />
      ) : (
        <Text style={ms.gap}>?</Text>
      )}
      {name && item && (
        <View style={ms.nameChip}>
          <Text style={ms.nameText}>{item.name}</Text>
        </View>
      )}
    </View>
  );
}

import { againLabel, CHALLENGE_RULES, limitFor, MedalResult, OutOfTime, RulesNote, TimeLeft } from './challengeRules';
type Step = 'brief' | 'study' | 'pick' | 'missed' | 'done';
const LIMIT_MS = CHALLENGE_RULES.missing.limitMs as number; // choosing time, across all five rounds
type Mistake = { round: number; picked: string; answer: string };

export function MissingChallenge({ best, onClose, onFinish }: { best: number | null; onClose: () => void; onFinish: (ms: number) => void }) {
  const { width } = useWindowDimensions();
  const [step, setStep] = useState<Step>('brief');
  const [round, setRound] = useState(0);
  const [deal, setDeal] = useState<MissingRound>(() => dealRound(0));
  const [tried, setTried] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [msg, setMsg] = useState<Msg | null>(null);
  const [banked, setBanked] = useState(0); // choosing time from finished rounds
  const [pickAt, setPickAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [bestAtStart, setBestAtStart] = useState<number | null>(best);
  const [tries, setTries] = useState(1); // two tries against the clock (challengeRules.tsx)
  const study = useRef(new Animated.Value(1)).current;

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const running = step === 'pick' && !solved;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [running]);

  const choosing = banked + (step === 'pick' && pickAt ? (solved ? 0 : now - pickAt) : 0);
  const penaltyMs = mistakes.length * MISSING_PENALTY_MS;
  const total = choosing + penaltyMs;
  const left = (limitFor('missing', tries) ?? LIMIT_MS) - total;

  // out of time: one more try, or not this time
  useEffect(() => {
    if (step !== 'pick' || solved || left > 0) return;
    timers.current.forEach(clearTimeout);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    setStep('missed');
  }, [left, step, solved]);

  const reported = useRef(false);
  useEffect(() => {
    if (step === 'done' && !reported.current) {
      reported.current = true;
      onFinish(total);
    }
  }, [step]);

  // show the tray, with a bar running down for five seconds, then take one away
  const studyRound = (r: number) => {
    const d = dealRound(r);
    setRound(r);
    setDeal(d);
    setTried([]);
    setSolved(false);
    setMsg({ text: `Round ${r + 1}: remember the ${d.tray.length} instruments.`, tone: 'info' });
    setStep('study');
    study.setValue(1);
    Animated.timing(study, { toValue: 0, duration: STUDY_MS, easing: Easing.linear, useNativeDriver: false }).start();
    later(() => {
      setMsg({ text: r >= SHUFFLE_FROM ? 'One has gone, and the rest have moved. Which is missing?' : 'One has gone. Which is missing?', tone: 'info' });
      const t = Date.now();
      setPickAt(t);
      setNow(t);
      setStep('pick');
    }, STUDY_MS);
  };

  const start = (t0 = 1) => {
    reported.current = false;
    setTries(t0);
    setBestAtStart(best);
    setMistakes([]);
    setBanked(0);
    studyRound(0);
  };

  const pick = (o: TrayItem) => {
    if (!running || tried.includes(o.key)) return;
    if (o !== deal.missing) {
      setTried((t) => [...t, o.key]);
      setMistakes((m) => [...m, { round, picked: o.name, answer: deal.missing.name }]);
      setMsg({ text: `${o.name} wasn't on the tray. +${MISSING_PENALTY_MS / 1000} s`, tone: 'bad' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    setSolved(true);
    setBanked((b) => b + (Date.now() - pickAt));
    setMsg({ text: `Yes: the ${deal.missing.name}.`, tone: 'good' });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    later(() => (round + 1 < ROUND_SIZES.length ? studyRound(round + 1) : setStep('done')), 1400);
  };

  const close = () => {
    if (step !== 'study' && step !== 'pick') return onClose();
    Alert.alert('Leave the station?', "Your time won't count.", [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: onClose },
    ]);
  };

  const tileW = Math.floor((width - 32 - 8) / 2);
  const newBest = step === 'done' && (bestAtStart === null || total < bestAtStart);
  const playing = step === 'study' || step === 'pick';

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={st.header}>
          <Pressable onPress={close} style={st.iconBtn} accessibilityRole="button" accessibilityLabel="Leave the station">
            <CloseIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>TIMED STATION</Text>
            <Text style={st.title}>{step === 'done' ? 'Station complete' : playing ? `Round ${round + 1} of ${ROUND_SIZES.length}${tries > 1 ? ' · last try' : ''}` : 'Spot the missing instrument'}</Text>
          </View>
          {playing && <TimeLeft leftMs={left} />}
        </View>

        {step === 'brief' && (
          <ScrollView contentContainerStyle={st.body}>
            <View style={st.hero}>
              <View style={st.heroIcon}>
                <StopwatchIcon size={30} color="#2A2004" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[st.eyebrow, { color: C.goldSoft }]}>SURPRISE CHALLENGE</Text>
                <SurpriseTitle name={STATION_NAMES.missing} spin style={st.heroTitle} />
                <Text style={st.small}>Keep track of the tray, like the count at the end of an operation.</Text>
              </View>
            </View>
            <View style={st.card}>
              <Text style={st.eyebrow}>HOW IT WORKS</Text>
              <Text style={st.para}>You get {STUDY_MS / 1000} seconds to study the instruments on the tray. Then one disappears: pick which one from four photos.</Text>
              <Text style={st.para}>Five rounds, with more instruments each time. From round {SHUFFLE_FROM + 1}, the ones left are moved around too.</Text>
              <Text style={[st.small, { marginTop: 4 }]}>The clock only runs while you choose. Each wrong pick adds {MISSING_PENALTY_MS / 1000} seconds.</Text>
              <RulesNote id="missing" />
            </View>
            {best !== null && (
              <Text style={[st.small, { textAlign: 'center' }]}>
                Your best: <Text style={{ color: C.goldSoft, fontWeight: '700' }}>{formatTime(best)}</Text>
              </Text>
            )}
            <GoldButton label="Start" onPress={() => start()} />
          </ScrollView>
        )}

        {playing && (
          <ScrollView contentContainerStyle={st.body}>
            <MsgBar msg={msg} />
            {step === 'study' && (
              <View style={ms.barTrack}>
                <Animated.View style={[ms.bar, { width: study.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
              </View>
            )}
            <Text style={st.small}>{step === 'study' ? 'THE TRAY' : 'THE TRAY NOW'}</Text>
            <View style={ms.grid}>
              {(step === 'study' ? deal.tray : deal.after).map((t, i) => (
                <Tile key={t ? t.key : `gap${i}`} item={step === 'pick' && solved && !t ? deal.missing : t} w={tileW} state={step === 'pick' && solved && !t ? 'right' : undefined} />
              ))}
            </View>
            {step === 'pick' && (
              <>
                <Text style={[st.small, { marginTop: 4 }]}>WHICH ONE IS MISSING?</Text>
                <View style={ms.grid}>
                  {deal.options.map((o) => {
                    const bad = tried.includes(o.key);
                    const good = solved && o === deal.missing;
                    return (
                      <Pressable key={o.key} onPress={() => pick(o)} disabled={bad || solved} accessibilityRole="button" accessibilityLabel={bad || good ? o.name : 'An instrument: tap if this is the missing one'}>
                        <Tile item={o} w={tileW} state={good ? 'right' : bad ? 'wrong' : undefined} name={bad || good} />
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
          </ScrollView>
        )}

        {step === 'missed' && (
          <ScrollView>
            <OutOfTime
              id="missing"
              tries={tries}
              progress={`Reached round ${round + 1} of ${ROUND_SIZES.length}`}
              tip="Go round the tray in the same order every time, the way the scrub nurse does the count."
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
              <Text style={st.small}>{penaltyMs > 0 ? `Including +${penaltyMs / 1000} s for ${mistakes.length} wrong pick${mistakes.length > 1 ? 's' : ''}` : 'No wrong picks: a perfect count'}</Text>
              {newBest ? <Text style={st.bestTag}>New personal best!</Text> : bestAtStart !== null ? <Text style={st.small}>Your best: {formatTime(bestAtStart)}</Text> : null}
            </View>
            <MedalResult id="missing" ms={total} before={bestAtStart} />
            {mistakes.length > 0 && (
              <View style={st.card}>
                <Text style={st.eyebrow}>PICKS YOU GOT WRONG</Text>
                {mistakes.map((m, i) => (
                  <Text key={i} style={[st.para, { fontSize: 14, lineHeight: 19 }]}>
                    Round {m.round + 1}: <Text style={{ color: C.redSoft }}>not the {m.picked}</Text>, but the {m.answer}.
                  </Text>
                ))}
              </View>
            )}
            <GoldButton label={againLabel('missing', total, bestAtStart)} onPress={() => start()} />
            <GoldButton label="Done" onPress={onClose} outline />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const ms = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { borderRadius: 8, backgroundColor: DRAPE, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  gap: { color: '#E8EEF4', fontSize: 28, fontWeight: '800', opacity: 0.6 },
  nameChip: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingVertical: 3, paddingHorizontal: 6, backgroundColor: 'rgba(10,20,32,0.82)' },
  nameText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '700', textAlign: 'center' },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: C.locked, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: C.gold },
});
