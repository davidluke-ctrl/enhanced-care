// Timed challenges: once the foundation skills are done, a mystery stopwatch hides somewhere on the tree,
// and tapping it deals a surprise challenge from the mix. It's a personal game: beat your own best time.
// The scrub ladder is in scrubStation.tsx, the surgeon match in surgeonMatch.tsx, and the suturing and tying challenges in challenges.tsx.
import React, { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Path } from 'react-native-svg';
import { C } from './theme';

/* ---------------- the challenges, and the random mix ---------------- */

export type StationId = 'scrub' | 'simple' | 'hmattress' | 'mattress' | 'itie' | 'htie' | 'subcut' | 'vessel' | 'drain' | 'surgeons' | 'sutures' | 'packet' | 'missing' | 'pairs';

// Every challenge that's built
export const STATION_NAMES: Record<StationId, string> = {
  scrub: 'Scrub ladder',
  simple: 'Stitch-up: forearm', // named by the wound, not the technique, so the name doesn't give the answer away
  hmattress: 'Stitch-up: scalp',
  mattress: 'Stitch-up: knee',
  itie: 'Instrument tie',
  htie: 'Hand tie',
  subcut: 'Subcuticular',
  vessel: 'Vessel tie',
  drain: 'Securing a drain',
  surgeons: 'Match the surgeon', // in surgeonMatch.tsx
  sutures: 'Suture ladder', // in sutureLadder.tsx
  packet: 'Read the packet', // in packetChallenge.tsx
  missing: 'Spot the missing instrument', // in missingChallenge.tsx
  pairs: 'Find the pairs', // in pairsChallenge.tsx
};
export const STATION_IDS = Object.keys(STATION_NAMES) as StationId[];

// The challenges in the random mix. The others are built but parked: add one here to put it in the mix.
export const CHALLENGE_POOL: StationId[] = ['scrub', 'simple', 'hmattress', 'mattress', 'surgeons', 'sutures', 'packet', 'missing', 'pairs'];

// A challenge at random, never the same one twice in a row
// Deals challenges like a deck: none comes up again until every one in the pool has had its turn (David, 28 Nov).
// Returns the pick and the updated list of those dealt this round.
export function pickChallenge(
  last: StationId | null,
  rand: () => number = Math.random,
  pool: StationId[] = CHALLENGE_POOL,
  played: string[] = [],
): { id: StationId; played: string[] } {
  let left = pool.filter((id) => !played.includes(id));
  let round = played;
  if (!left.length) {
    // every one has come up: start a new round, but never the one just played
    round = [];
    left = pool.length > 1 ? pool.filter((id) => id !== last) : pool;
  }
  const id = left[Math.floor(rand() * left.length)];
  return { id, played: [...round, id] };
}

// A gold outline that gently pulses, laid over an answer card so the choices catch the eye (David, 28 Nov).
// All cards share one clock so they pulse together.
const pulseClock = new Animated.Value(0);
let pulseUsers = 0;
let pulseLoop: Animated.CompositeAnimation | null = null;
export function GoldPulse({ radius = 12, off = false }: { radius?: number; off?: boolean }) {
  useEffect(() => {
    pulseUsers++;
    if (!pulseLoop) {
      pulseLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseClock, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(pulseClock, { toValue: 0, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      );
      pulseLoop.start();
    }
    return () => {
      if (--pulseUsers === 0 && pulseLoop) {
        pulseLoop.stop();
        pulseLoop = null;
      }
    };
  }, []);
  if (off) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: -1.5,
        left: -1.5,
        right: -1.5,
        bottom: -1.5,
        borderRadius: radius,
        borderWidth: 2,
        borderColor: C.gold,
        opacity: pulseClock.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
      }}
    />
  );
}

// The challenge's name, shuffling through the others first like a fruit machine before landing on it
export function SurpriseTitle({ name, spin, style }: { name: string; spin: boolean; style: any }) {
  const others = CHALLENGE_POOL.map((id) => STATION_NAMES[id]).filter((n) => n !== name);
  const [shown, setShown] = useState(spin && others.length ? others[0] : name);
  useEffect(() => {
    if (!spin || !others.length) return setShown(name);
    let i = 0;
    const roll = setInterval(() => setShown(others[++i % others.length]), 90);
    const land = setTimeout(() => {
      clearInterval(roll);
      setShown(name);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }, 950);
    return () => {
      clearInterval(roll);
      clearTimeout(land);
    };
  }, [name, spin]);
  return (
    <Text style={style} numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={name}>
      {shown}
    </Text>
  );
}

/* ---------------- icons ---------------- */

export function StopwatchIcon({ size = 18, color = C.ink }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={13.5} r={7.5} stroke={color} strokeWidth={2.2} fill="none" />
      <Path d="M9.5 3h5M12 3v3" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M12 13.5V9.6" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M18.3 6.7l1.4-1.4" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

export function CloseIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path d="M6 6l12 12M18 6L6 18" stroke={C.text} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

export function TickIcon({ color = C.ink }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24">
      <Path d="M5 12.5l4.5 4.5L19 7" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/* ---------------- small building blocks ---------------- */

export type Msg = { text: string; tone: 'good' | 'bad' | 'info' };

export function MsgBar({ msg }: { msg: Msg | null }) {
  const tone =
    msg?.tone === 'bad'
      ? { bg: C.wrongBg, border: C.red, color: C.redSoft }
      : msg?.tone === 'good'
      ? { bg: C.tealDeep, border: C.teal, color: C.tealSoft }
      : { bg: C.card, border: C.border, color: C.body };
  return (
    <View style={[st.msg, { backgroundColor: tone.bg, borderColor: tone.border }]} accessibilityLiveRegion="polite">
      <Text style={[st.msgText, { color: tone.color }]}>{msg?.text ?? ' '}</Text>
    </View>
  );
}

export function GoldButton({ label, onPress, outline }: { label: string; onPress: () => void; outline?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[st.btn, outline ? { backgroundColor: 'transparent', borderColor: C.lockedBorder } : { backgroundColor: C.gold, borderColor: C.gold }]}
    >
      <Text style={[st.btnText, { color: outline ? C.text : '#2A2004' }]}>{label}</Text>
    </Pressable>
  );
}

export const st = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  iconBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { color: C.muted, fontSize: 9.5, letterSpacing: 1.8, fontWeight: '600' },
  title: { color: C.text, fontSize: 21, fontWeight: '700', marginTop: 2 },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, minHeight: 44, borderRadius: 12, backgroundColor: C.goldDeep, borderWidth: 1, borderColor: '#6B5A2A' },
  timerText: { color: C.goldSoft, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  timerPenalty: { color: C.redSoft, fontSize: 11, fontWeight: '700' },
  body: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16, backgroundColor: C.goldDeep, borderWidth: 1, borderColor: '#6B5A2A' },
  heroIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { color: C.text, fontSize: 17, fontWeight: '700', marginTop: 2 },
  card: { padding: 14, gap: 8, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  para: { color: C.body, fontSize: 15, lineHeight: 21 },
  small: { color: C.muted, fontSize: 13, lineHeight: 18 },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  taskNum: { width: 22, height: 22, borderRadius: 11, textAlign: 'center', lineHeight: 22, overflow: 'hidden', backgroundColor: C.blueDeep, color: C.blueSoft, fontSize: 12, fontWeight: '700' },
  msg: { minHeight: 52, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, justifyContent: 'center' },
  msgText: { fontSize: 14, lineHeight: 19, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kit: { padding: 8, gap: 8, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border, alignItems: 'center' },
  kitLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 24 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: 64, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  optionLabel: { color: C.text, fontSize: 15, fontWeight: '700' },
  optionDetail: { color: C.muted, fontSize: 13, marginTop: 2 },
  badge: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  wrongTag: { color: C.redSoft, fontSize: 13, fontWeight: '700' },
  btn: { minHeight: 54, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  btnText: { fontSize: 16, fontWeight: '700' },
  result: { alignItems: 'center', gap: 4, padding: 18, borderRadius: 16, backgroundColor: C.goldDeep, borderWidth: 1, borderColor: '#6B5A2A' },
  resultTime: { color: C.goldSoft, fontSize: 48, fontWeight: '800', fontVariant: ['tabular-nums'] },
  bestTag: { marginTop: 6, color: '#2A2004', backgroundColor: C.gold, overflow: 'hidden', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, fontSize: 13, fontWeight: '800' },
  penRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
