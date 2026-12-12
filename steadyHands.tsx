// Hidden extra: the steady-hands test. Found by pressing and holding the logo on the home screen.
// Hold the phone out at arm's length for 10 seconds; the accelerometer measures the wobble (tremor) and gives a score.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Accelerometer } from 'expo-sensors';
import { C } from './theme';
import { CloseIcon, GoldButton, st } from './stations';
import { rankFor } from './dailyLogic';

export const TEST_MS = 10000;
const SETTLE_MS = 1000; // the first second isn't scored: the hand is still settling after the countdown
const INTERVAL_MS = 20; // 50 readings a second
const ALPHA = 0.1; // how fast the "resting" level follows slow drift; what's left is the wobble
const DOT_GAIN = 2500; // pixels per g, for the moving dot
const RING = 110; // radius of the target, in pixels

// Score from the wobble (root mean square, in g). These numbers are a first guess, to be tuned on real phones.
const PERFECT_G = 0.003; // 100 points (was 0.0025: eased a little, David 1 Dec)
const POINTS_PER_DOUBLING = 26; // twice the wobble loses 26 points (was 30)
export const TABLE_G = 0.0012; // below this the phone is almost certainly resting on something

export function scoreFor(rmsG: number) {
  const pts = 100 - POINTS_PER_DOUBLING * Math.log2(Math.max(rmsG, 1e-6) / PERFECT_G);
  return Math.max(0, Math.min(100, Math.round(pts)));
}


type Phase = 'intro' | 'countdown' | 'measuring' | 'result' | 'table' | 'unavailable';

// today: today's first score (the one that counts towards the daily score), or null if not tried yet today.
// Later tries are practice: they're shown but don't change the daily score.
export function SteadyHands({
  visible, today, onScore, onSeeDaily, onClose,
}: {
  visible: boolean;
  today: number | null;
  onScore: (score: number) => void;
  onSeeDaily: () => void;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<Phase>('intro');
  const [count, setCount] = useState(3);
  const [left, setLeft] = useState(TEST_MS);
  const [score, setScore] = useState(0);
  const [counted, setCounted] = useState(false); // did this try count towards today's score?
  const dotX = useRef(new Animated.Value(0)).current;
  const dotY = useRef(new Animated.Value(0)).current;
  const sub = useRef<{ remove: () => void } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const avg = useRef<{ x: number; y: number; z: number } | null>(null);
  const sum = useRef({ sq: 0, n: 0 });
  const startAt = useRef(0);

  const stopAll = () => {
    sub.current?.remove();
    sub.current = null;
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stopAll, []);
  useEffect(() => {
    if (!visible) {
      stopAll();
      setPhase('intro');
    }
  }, [visible]);

  const start = async () => {
    stopAll();
    const ok = await Accelerometer.isAvailableAsync().catch(() => false);
    if (!ok) return setPhase('unavailable');
    avg.current = null;
    sum.current = { sq: 0, n: 0 };
    startAt.current = 0;
    dotX.setValue(0);
    dotY.setValue(0);
    Accelerometer.setUpdateInterval(INTERVAL_MS);
    // Listening starts with the countdown, so the resting level has settled before scoring begins
    sub.current = Accelerometer.addListener(({ x, y, z }) => {
      const a = avg.current ?? { x, y, z };
      a.x += ALPHA * (x - a.x);
      a.y += ALPHA * (y - a.y);
      a.z += ALPHA * (z - a.z);
      avg.current = a;
      const dx = x - a.x;
      const dy = y - a.y;
      const dz = z - a.z;
      const clampDot = (v: number) => Math.max(-RING, Math.min(RING, v * DOT_GAIN));
      dotX.setValue(clampDot(dx));
      dotY.setValue(clampDot(-dy));
      if (startAt.current && Date.now() - startAt.current > SETTLE_MS) {
        sum.current.sq += dx * dx + dy * dy + dz * dz;
        sum.current.n += 1;
      }
    });
    setPhase('countdown');
    setCount(3);
    [1, 2].forEach((i) => timers.current.push(setTimeout(() => setCount(3 - i), i * 1000)));
    timers.current.push(
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        startAt.current = Date.now();
        setLeft(TEST_MS);
        setPhase('measuring');
        const tick = () => {
          const remain = Math.max(0, TEST_MS - (Date.now() - startAt.current));
          setLeft(remain);
          if (remain > 0) timers.current.push(setTimeout(tick, 100));
          else finish();
        };
        timers.current.push(setTimeout(tick, 100));
      }, 3000),
    );
  };

  const finish = () => {
    stopAll();
    const { sq, n } = sum.current;
    const rms = n ? Math.sqrt(sq / n) : 1;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (rms < TABLE_G) return setPhase('table');
    const sc = scoreFor(rms);
    setScore(sc);
    setCounted(today === null);
    if (today === null) onScore(sc);
    setPhase('result');
  };

  const rank = rankFor(score);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
          <View style={st.header}>
            <Pressable onPress={onClose} style={st.iconBtn} accessibilityRole="button" accessibilityLabel="Close">
              <CloseIcon />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={[st.eyebrow, { color: C.goldSoft }]}>YOU FOUND THE SECRET TEST</Text>
              <Text style={st.title}>Steady hands</Text>
            </View>
          </View>

          <View style={[st.body, { flex: 1 }]}>
            {phase === 'intro' && (
              <>
                <View style={st.card}>
                  <Text style={st.para}>Have you got the hands for surgery?</Text>
                  <Text style={st.para}>Hold your phone upright in one hand, arm out straight in front of you, and keep it as still as you can for 10 seconds. The phone measures every tiny wobble.</Text>
                  <Text style={st.small}>No resting it on anything: we can tell.</Text>
                </View>
                <Text style={[st.small, { textAlign: 'center' }]}>
                  {today === null
                    ? 'Your first try each day counts for half of your daily score.'
                    : `Today’s score is in: ${today}/100. Extra tries are just for practice.`}
                </Text>
                <View style={{ flex: 1 }} />
                <GoldButton label="Start" onPress={start} />
              </>
            )}

            {(phase === 'countdown' || phase === 'measuring') && (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 }}>
                <Text style={h.prompt}>{phase === 'countdown' ? 'Arm out straight…' : 'Hold it still'}</Text>
                <View style={h.target}>
                  <View style={h.ringMid} />
                  <View style={h.ringIn} />
                  <Animated.View style={[h.dot, { transform: [{ translateX: dotX }, { translateY: dotY }] }]} />
                </View>
                <Text style={h.big}>{phase === 'countdown' ? count : (left / 1000).toFixed(1)}</Text>
                <Text style={st.small}>Keep the dot in the middle</Text>
              </View>
            )}

            {phase === 'result' && (
              <>
                <View style={st.result}>
                  <Text style={[st.eyebrow, { color: C.goldSoft }]}>YOUR STEADINESS SCORE</Text>
                  <Text style={st.resultTime}>{score}</Text>
                  <Text style={h.rank}>{rank.name}</Text>
                  <Text style={[st.small, { textAlign: 'center' }]}>{rank.line}</Text>
                  <Text style={st.bestTag}>{counted ? `+${Math.round(score / 2)} to today’s score` : 'Practice: today’s score stays as it was'}</Text>
                </View>
                <Text style={[st.small, { textAlign: 'center' }]}>Tip: surgeons steady their hands by bracing the wrist or elbow, and breathing out slowly.</Text>
                <View style={{ flex: 1 }} />
                <GoldButton label="See today’s score" onPress={onSeeDaily} />
                <GoldButton label={counted ? 'Practise again' : 'Try again'} onPress={start} outline />
              </>
            )}

            {phase === 'table' && (
              <>
                <View style={st.result}>
                  <Text style={h.rank}>Is that phone on a table?</Text>
                  <Text style={[st.small, { textAlign: 'center' }]}>Nobody’s hands are that still. Hold it out at arm’s length and try again.</Text>
                </View>
                <View style={{ flex: 1 }} />
                <GoldButton label="Try again" onPress={start} />
              </>
            )}

            {phase === 'unavailable' && (
              <View style={st.card}>
                <Text style={st.para}>This phone doesn’t have a motion sensor the test can use.</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const h = StyleSheet.create({
  prompt: { color: C.text, fontSize: 20, fontWeight: '700' },
  target: { width: RING * 2 + 24, height: RING * 2 + 24, borderRadius: RING + 12, borderWidth: 2, borderColor: C.lockedBorder, alignItems: 'center', justifyContent: 'center' },
  ringMid: { position: 'absolute', width: RING * 1.2, height: RING * 1.2, borderRadius: RING * 0.6, borderWidth: 1.5, borderColor: C.border },
  ringIn: { position: 'absolute', width: RING * 0.5, height: RING * 0.5, borderRadius: RING * 0.25, borderWidth: 1.5, borderColor: '#6B5A2A', backgroundColor: C.goldDeep },
  dot: { width: 22, height: 22, borderRadius: 11, backgroundColor: C.gold, shadowColor: C.gold, shadowOpacity: 0.7, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  big: { color: C.goldSoft, fontSize: 44, fontWeight: '800', fontVariant: ['tabular-nums'] },
  rank: { color: C.text, fontSize: 20, fontWeight: '800', textAlign: 'center' },
});
