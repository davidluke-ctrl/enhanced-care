// Surprise challenge: find the pairs. Twelve cards (six instrument photos and their names) face up for five seconds,
// then they flip and shuffle. Match each photo to its name. Each pair shows a fact, and the clock stops while it shows.
// A wrong pair costs no time (David, 25 Nov).
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { formatTime } from './stationLogic';
import { CloseIcon, GoldButton, MsgBar, StopwatchIcon, SurpriseTitle, st, STATION_NAMES } from './stations';
import type { Msg } from './stations';
import { againLabel, CHALLENGE_RULES, limitFor, MedalResult, OutOfTime, RulesNote, TimeLeft } from './challengeRules';
import { FACT_MS, FACTS, MISMATCH_MS, PAIRS, PEEK_MS, dealCards, isPair, pickInstruments, shuffleCards } from './pairsLogic';
import type { Card } from './pairsLogic';

const DRAPE = '#93A8C2';
const GAP = 8;
const LOGO = require('./assets/logo.png'); // 143 × 240
type Step = 'brief' | 'peek' | 'play' | 'missed' | 'done';
const LIMIT_MS = CHALLENGE_RULES.pairs.limitMs as number;

/* one card: flips by squashing to nothing and opening out on the other face */
function PairCard({ card, w, h, up, done, wrong, onPress }: { card: Card; w: number; h: number; up: boolean; done: boolean; wrong: boolean; onPress: () => void }) {
  const flip = useRef(new Animated.Value(up ? 1 : 0)).current;
  const [face, setFace] = useState(up);
  useEffect(() => {
    if (up === face) return;
    Animated.timing(flip, { toValue: 0.5, duration: 140, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
      setFace(up);
      Animated.timing(flip, { toValue: up ? 1 : 0, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    });
  }, [up]);
  const scaleX = flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 1] });
  const ring = done ? { borderColor: C.teal, borderWidth: 3 } : wrong ? { borderColor: C.red, borderWidth: 3 } : null;
  const imgW = h - 6; // the photo is turned upright, so its long side runs down the card
  return (
    <Pressable onPress={onPress} disabled={face} accessibilityRole="button" accessibilityLabel={face ? (card.kind === 'name' ? card.item.name : `Photo of the ${card.item.name}`) : 'Face-down card'}>
      <Animated.View style={[ps.card, { width: w, height: h, transform: [{ scaleX }] }, face ? (card.kind === 'photo' ? ps.photoFace : ps.nameFace) : ps.back, ring, done && card.kind === 'name' && { backgroundColor: '#DDF5F1' }]}>
        {!face ? (
          <Image source={LOGO} style={{ width: w * 0.36, height: w * 0.36 * (240 / 143), opacity: 0.9 }} resizeMode="contain" />
        ) : card.kind === 'photo' ? (
          <Image source={card.item.image} style={{ width: imgW, height: (imgW * 496) / 1200, transform: [{ rotate: '-90deg' }] }} resizeMode="cover" />
        ) : (
          <View style={{ paddingHorizontal: 6, alignItems: 'center' }}>
            <Text style={ps.nameTag}>NAME</Text>
            <Text style={ps.name}>{card.item.name}</Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

export function PairsChallenge({ best, onClose, onFinish }: { best: number | null; onClose: () => void; onFinish: (ms: number) => void }) {
  const [step, setStep] = useState<Step>('brief');
  const [cards, setCards] = useState<Card[]>([]);
  const [up, setUp] = useState<string[]>([]); // face up, not yet matched
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [fact, setFact] = useState<Card | null>(null);
  const [msg, setMsg] = useState<Msg | null>(null);
  const [banked, setBanked] = useState(0); // play time before the current stretch
  const [since, setSince] = useState<number | null>(null); // when the clock last started; null while stopped
  const [now, setNow] = useState(Date.now());
  const [tries, setTries] = useState(1);
  const [bestAtStart, setBestAtStart] = useState<number | null>(best);
  const [grid, setGrid] = useState({ w: 0, h: 0 });
  const factBar = useRef(new Animated.Value(1)).current;
  const factSlide = useRef(new Animated.Value(0)).current;

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };
  const clearLater = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clearLater, []);

  const running = step === 'play' && since !== null;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [running]);

  const total = banked + (since !== null ? now - since : 0);
  const left = (limitFor('pairs', tries) ?? LIMIT_MS) - total;

  useEffect(() => {
    if (step !== 'play' || since === null || left > 0) return;
    clearLater();
    setSince(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    setStep('missed');
  }, [left, step, since]);

  const reported = useRef(false);
  useEffect(() => {
    if (step === 'done' && !reported.current) {
      reported.current = true;
      onFinish(total);
    }
  }, [step]);

  const start = (t0 = 1) => {
    clearLater();
    reported.current = false;
    setTries(t0);
    setBestAtStart(best);
    const dealt = dealCards(pickInstruments());
    setCards(dealt);
    setUp(dealt.map((c) => c.id));
    setMatched([]);
    setWrong([]);
    setFact(null);
    setBanked(0);
    setSince(null);
    setMsg({ text: `Remember where each one is: ${PEEK_MS / 1000} seconds.`, tone: 'info' });
    setStep('peek');
    later(() => {
      setUp([]); // flip them all
      setMsg({ text: 'Shuffling…', tone: 'info' });
      later(() => {
        setCards((cs) => shuffleCards(cs));
        setMsg({ text: 'Match each photo to its name.', tone: 'info' });
        const t = Date.now();
        setSince(t);
        setNow(t);
        setStep('play');
      }, 500);
    }, PEEK_MS);
  };

  const showFact = (c: Card, found: number) => {
    setFact(c);
    factBar.setValue(1);
    Animated.parallel([
      Animated.timing(factSlide, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(factBar, { toValue: 0, duration: FACT_MS, easing: Easing.linear, useNativeDriver: false }),
    ]).start();
    later(() => {
      Animated.timing(factSlide, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setFact(null));
      if (found === PAIRS) return setStep('done');
      const t = Date.now();
      setSince(t);
      setNow(t);
    }, FACT_MS);
  };

  const tap = (c: Card) => {
    if (step !== 'play' || since === null || wrong.length || up.length >= 2 || up.includes(c.id) || matched.includes(c.id)) return;
    Haptics.selectionAsync().catch(() => {});
    if (up.length === 0) return setUp([c.id]);
    const a = cards.find((x) => x.id === up[0])!;
    setUp([a.id, c.id]);
    if (isPair(a, c)) {
      // stop the clock while the fact shows
      const t = Date.now();
      setBanked((b) => b + (t - since));
      setSince(null);
      const found = matched.length / 2 + 1;
      later(() => {
        setMatched((m) => [...m, a.id, c.id]);
        setUp([]);
        setMsg({ text: `${found} of ${PAIRS} pairs`, tone: 'good' });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        showFact(a, found);
      }, 300);
    } else {
      later(() => setWrong([a.id, c.id]), 250);
      later(() => {
        setWrong([]);
        setUp([]);
      }, MISMATCH_MS);
    }
  };

  const close = () => {
    if (step !== 'peek' && step !== 'play') return onClose();
    Alert.alert('Leave the station?', "Your time won't count.", [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: onClose },
    ]);
  };

  const playing = step === 'peek' || step === 'play';
  const cardW = grid.w ? Math.floor((grid.w - GAP * 2) / 3) : 0;
  const cardH = grid.h ? Math.min(Math.floor((grid.h - GAP * 3) / 4), Math.round(cardW * 1.6)) : 0;
  const newBest = step === 'done' && (bestAtStart === null || total < bestAtStart);
  const r = CHALLENGE_RULES.pairs;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={st.header}>
          <Pressable onPress={close} style={st.iconBtn} accessibilityRole="button" accessibilityLabel="Leave the station">
            <CloseIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>TIMED STATION</Text>
            <Text style={st.title}>{step === 'done' ? 'Station complete' : playing ? `Find the pairs${tries > 1 ? ' · last try' : ''}` : 'Find the pairs'}</Text>
          </View>
          {playing && (
            <View style={{ alignItems: 'center' }}>
              <TimeLeft leftMs={step === 'peek' ? limitFor('pairs', tries) ?? LIMIT_MS : left} />
              {fact && <Text style={ps.paused}>PAUSED</Text>}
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
                <SurpriseTitle name={STATION_NAMES.pairs} spin style={st.heroTitle} />
                <Text style={st.small}>Put a name to every instrument on the tray.</Text>
              </View>
            </View>
            <View style={st.card}>
              <Text style={st.eyebrow}>HOW IT WORKS</Text>
              <Text style={st.para}>Twelve cards: six instrument photos and their six names. You get {PEEK_MS / 1000} seconds to study them face up, then they flip and shuffle.</Text>
              <Text style={st.para}>Turn over two cards at a time to match each photo to its name.</Text>
              <Text style={[st.small, { marginTop: 4 }]}>Each pair you find shows a fact about it, and the clock stops while you read. Wrong pairs cost no time.</Text>
              <RulesNote id="pairs" />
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
          <View style={{ flex: 1, paddingHorizontal: 16, paddingBottom: 12, gap: 10 }}>
            <MsgBar msg={msg} />
            <View style={{ flex: 1 }} onLayout={(e) => setGrid({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
              {cardW > 0 && (
                <View style={ps.grid}>
                  {cards.map((c) => (
                    <PairCard
                      key={c.id}
                      card={c}
                      w={cardW}
                      h={cardH}
                      up={step === 'peek' ? up.includes(c.id) : up.includes(c.id) || matched.includes(c.id)}
                      done={matched.includes(c.id)}
                      wrong={wrong.includes(c.id)}
                      onPress={() => tap(c)}
                    />
                  ))}
                </View>
              )}
            </View>
            {fact && (
              <Animated.View style={[ps.fact, { opacity: factSlide, transform: [{ translateY: factSlide.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }]} accessibilityLiveRegion="polite">
                <Text style={ps.factTag}>CLOCK PAUSED</Text>
                <Text style={ps.factName}>{fact.item.name}</Text>
                <Text style={ps.factText}>{FACTS[fact.item.key]}</Text>
                <View style={ps.factTrack}>
                  <Animated.View style={[ps.factBar, { width: factBar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
                </View>
              </Animated.View>
            )}
          </View>
        )}

        {step === 'missed' && (
          <ScrollView>
            <OutOfTime
              id="pairs"
              tries={tries}
              progress={`Found ${matched.length / 2} of ${PAIRS} pairs`}
              tip="Say the names to yourself while the cards are face up, row by row: left, middle, right."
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
              <Text style={st.small}>All six pairs, not counting the facts</Text>
              {newBest ? <Text style={st.bestTag}>New personal best!</Text> : bestAtStart !== null ? <Text style={st.small}>Your best: {formatTime(bestAtStart)}</Text> : null}
            </View>
            <MedalResult id="pairs" ms={total} before={bestAtStart} />
            <View style={st.card}>
              <Text style={st.eyebrow}>THE SIX YOU MATCHED</Text>
              {cards
                .filter((c) => c.kind === 'name')
                .map((c) => (
                  <Text key={c.id} style={[st.para, { fontSize: 14, lineHeight: 19 }]}>
                    <Text style={{ color: C.text, fontWeight: '700' }}>{c.item.name}: </Text>
                    {FACTS[c.item.key]}
                  </Text>
                ))}
            </View>
            <GoldButton label={againLabel('pairs', total, bestAtStart)} onPress={() => start()} />
            <GoldButton label="Done" onPress={onClose} outline />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const ps = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, justifyContent: 'center', alignContent: 'center', flex: 1 },
  card: { borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1.5 },
  back: { backgroundColor: '#16304D', borderColor: '#2C4A6E' },
  photoFace: { backgroundColor: DRAPE, borderColor: DRAPE },
  nameFace: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  nameTag: { color: '#7A8A9C', fontSize: 9, letterSpacing: 1.4, fontWeight: '600', marginBottom: 5 },
  name: { color: C.ink, fontSize: 14, fontWeight: '700', textAlign: 'center', lineHeight: 18 },
  paused: { color: C.goldSoft, fontSize: 9, letterSpacing: 1.4, fontWeight: '700', marginTop: 3 },
  fact: { position: 'absolute', left: 16, right: 16, bottom: 16, backgroundColor: '#F6F1E7', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  factTag: { color: '#2F5D4A', fontSize: 10, letterSpacing: 1.4, fontWeight: '700', marginBottom: 4 },
  factName: { color: C.ink, fontSize: 16, fontWeight: '700', marginBottom: 3 },
  factText: { color: '#1F2D3A', fontSize: 14.5, lineHeight: 20 },
  factTrack: { height: 4, borderRadius: 2, backgroundColor: '#E2DCCF', marginTop: 12, overflow: 'hidden' },
  factBar: { height: 4, borderRadius: 2, backgroundColor: '#2F5D4A' },
});
