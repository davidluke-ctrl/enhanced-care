// Switching spokes on the home screen (Basic skills ⇄ Surgical radiology), agreed with David on 20 Nov 2026.
// A cog sits at the top of the screen with three teeth showing: the middle tooth carries the spoke you're on, the
// teeth either side the spokes next to it (a radiation symbol for radiology, blank for one still to come).
// The symbols ride on their teeth as the cog turns.
// Tap a tooth: the cog stays where it is, the whole spoke (top box and all) jolts down from it in two ratchet steps, swings
// round on the cog in one turn, the chosen spoke swings in and jolts back up. About 2.5 s.
import React, { useRef, useState } from 'react';
import { Alert, Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

export const SPOKE_ANGLE = 72; // the spokes are spread round the cog's axis 72° apart …
const TOOTH = 36; // … while the cog's ten wide teeth are 36° apart, so one spoke = one tooth, and only three teeth show
const TEETH = 10; // an even number, so a tooth sits at the very bottom
const R_TIP = 112; // the cog's size: big enough to see the teeth, not much more
const R_ROOT = 92;
const COG = 2 * (R_TIP + 8);
const PIVOT = -40; // the cog's centre, above the top of the spoke area so only three teeth show. It stays put: the spokes turn about it
export const SPOKE_TOP = 80; // the spoke starts below the teeth
const DROP = 150; // how far the spoke hangs below the cog while it swings
const MARK_R = 101; // where a tooth's symbol sits
const PACE = 0.71; // David's speed: the mockup's timings, a second quicker overall

export type SpokeInfo = { name: string; color: string; mark: 'scalpel' | 'radiation' | 'bowel' | 'drop' | 'arrow' | 'monitor' | 'clipboard' | 'lungs' | 'heart' };

const run = (a: Animated.CompositeAnimation) => new Promise<void>((done) => a.start(() => done()));
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms * PACE));
const tick = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => Haptics.impactAsync(style).catch(() => {});
const move = (v: Animated.Value, to: number, ms: number, easing = Easing.bezier(0.5, 0, 0.75, 0)) =>
  Animated.timing(v, { toValue: to, duration: ms * PACE, easing, useNativeDriver: true });
const easeOut = Easing.out(Easing.quad);

// Ten wide teeth, each centred on a multiple of 36°, so a tooth sits exactly at the bottom when a spoke is in place
const COG_PATH = (() => {
  const w = (2 * Math.PI) / TEETH;
  let d = '';
  for (let i = 0; i < TEETH; i++) {
    const a0 = i * w - 0.35 * w;
    ([[R_ROOT, a0], [R_TIP, a0 + 0.1 * w], [R_TIP, a0 + 0.6 * w], [R_ROOT, a0 + 0.7 * w]] as [number, number][]).forEach(([rad, a], k) => {
      d += `${i === 0 && k === 0 ? 'M' : 'L'}${(rad * Math.sin(a)).toFixed(1)} ${(-rad * Math.cos(a)).toFixed(1)}`;
    });
  }
  return d + 'Z';
})();

function Cog() {
  const h = COG / 2;
  return (
    <Svg width={COG} height={COG} viewBox={`${-h} ${-h} ${COG} ${COG}`}>
      <Path d={COG_PATH} fill="#2A3B4D" stroke="#9FB3C6" strokeWidth={2} />
      <Circle r={74} fill="#1A2836" stroke="#4B6178" strokeWidth={2} />
      {[0, 1, 2, 3, 4].map((i) => (
        <G key={i} rotation={i * SPOKE_ANGLE}>
          <Path d="M0 0 L0 -68" stroke="#33475C" strokeWidth={11} strokeLinecap="round" />
        </G>
      ))}
      <Circle r={24} fill="#33475C" stroke="#9FB3C6" strokeWidth={2} />
      <Circle r={7} fill="#0B1622" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Circle key={i} cx={15 * Math.sin((i * Math.PI) / 3)} cy={-15 * Math.cos((i * Math.PI) / 3)} r={2.4} fill="#0B1622" />
      ))}
    </Svg>
  );
}

// The symbols on the teeth: a scalpel for the basic skills, the radiation trefoil for radiology
const TREFOIL = (() => {
  const blade = (c: number) => {
    const a1 = ((c - 30) * Math.PI) / 180, a2 = ((c + 30) * Math.PI) / 180, r1 = 3.4, r2 = 10;
    const p = (r: number, a: number) => `${(12 + r * Math.sin(a)).toFixed(2)} ${(12 - r * Math.cos(a)).toFixed(2)}`;
    return `M${p(r1, a1)} L${p(r2, a1)} A${r2} ${r2} 0 0 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)} Z`;
  };
  return [0, 120, 240].map(blade).join(' ');
})();
function Mark({ kind, color }: { kind: SpokeInfo['mark']; color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      {kind === 'radiation' ? (
        <>
          <Path d={TREFOIL} fill={color} />
          <Circle cx={12} cy={12} r={2.1} fill={color} />
        </>
      ) : kind === 'arrow' ? (
        // ERAS: a rising arrow (recovery)
        <Path d="M3 19 L9 13 L13 16 L20 8 M14 7 L20.5 7 L20.5 13.5" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      ) : kind === 'monitor' ? (
        // Enhanced care: a monitor with a trace
        <>
          <Path d="M3 4.5 H21 V16.5 H3 Z" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
          <Path d="M5 11 H8.5 L10 7.5 L12.5 14 L14 10.5 H19" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M9 20.5 H15 M12 16.5 V20.5" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </>
      ) : kind === 'clipboard' ? (
        // Post-op assessment: a clipboard with a tick
        <>
          <Path d="M6 4.5 H18 V21.5 H6 Z" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
          <Path d="M9 3 H15 V6.5 H9 Z" fill={color} />
          <Path d="M8.5 13.5 L11 16 L15.5 10.5" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : kind === 'lungs' ? (
        // Airway and breathing: trachea and two lungs
        <>
          <Path d="M12 2.5 V11 M12 11 L9.5 13 M12 11 L14.5 13" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Path d="M9.5 7.5 C6 7.5 3 13 3 18 C3 20.5 4.5 21.5 6.5 21 C9 20.3 10 18.5 10 16 V8.5 Z" fill={color} />
          <Path d="M14.5 7.5 C18 7.5 21 13 21 18 C21 20.5 19.5 21.5 17.5 21 C15 20.3 14 18.5 14 16 V8.5 Z" fill={color} />
        </>
      ) : kind === 'heart' ? (
        <Path d="M12 21 C12 21 3 14.5 3 8.5 A4.75 4.75 0 0 1 12 6.3 A4.75 4.75 0 0 1 21 8.5 C21 14.5 12 21 12 21 Z" fill={color} />
      ) : kind === 'drop' ? (
        <Path d="M12 2.5 C12 2.5 5 10.5 5 15 A7 7 0 0 0 19 15 C19 10.5 12 2.5 12 2.5 Z" fill={color} />
      ) : kind === 'bowel' ? (
        <Path d="M4 6 C4 3 9 3 9 6 L9 10 C9 13 15 13 15 10 L15 6 C15 3 20 3 20 6 L20 14 C20 21 9 21 9 17" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <Path d="M4 20 L13.5 10.5 L16 13 L6.5 22 Z M13.5 10.5 C16 6 19 3.5 21 3 C20.5 5 18 8 13.5 10.5 Z" fill={color} stroke={color} strokeWidth={1} strokeLinejoin="round" />
      )}
    </Svg>
  );
}

// The stage: the spokes in order round the cog (0 = Basic skills, 1 = Surgical radiology). A tooth beyond the last
// spoke (or before the first) is blank: a spoke still to come
export function SpokeStage({ spoke, onSpoke, spokes, render }: { spoke: number; onSpoke: (i: number) => void; spokes: SpokeInfo[]; render: (i: number) => React.ReactNode }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<number[]>([spoke]); // only the current spoke, except while they swing round
  const rot = useRef(new Animated.Value(-spoke * SPOKE_ANGLE)).current;
  const slide = useRef(spokes.map(() => new Animated.Value(0))).current;
  const rods = useRef(new Animated.Value(0)).current;

  // two ratchet steps with a jolt at each stop
  const jolt = async (v: Animated.Value, from: number, to: number) => {
    const span = to - from, mid = from + span * 0.55, kick = span * -0.06;
    await run(move(v, from - span * 0.05, 100, easeOut));
    tick();
    await run(move(v, mid, 200));
    await run(Animated.sequence([move(v, mid + kick, 55, easeOut), move(v, mid, 55, easeOut)]));
    tick(Haptics.ImpactFeedbackStyle.Medium);
    await pause(60);
    await run(move(v, to, 200));
    await run(Animated.sequence([move(v, to + kick, 65, easeOut), move(v, to, 65, easeOut)]));
    tick(Haptics.ImpactFeedbackStyle.Medium);
  };
  // the spoke swings round to the next one in a single turn, overshooting a touch, then locks with a clunk
  const swing = async (from: number, dir: 1 | -1) => {
    const to = from + dir * SPOKE_ANGLE;
    await run(Animated.sequence([move(rot, to + dir * 4, 560, Easing.bezier(0.45, 0, 0.25, 1)), move(rot, to, 120, easeOut)]));
    tick(Haptics.ImpactFeedbackStyle.Heavy);
    await pause(80);
  };

  const go = async (to: number) => {
    if (busy || to === spoke) return;
    if (to < 0 || to >= spokes.length) return Alert.alert('A new spoke', 'Another spoke is on its way. Watch this space.');
    setBusy(true);
    const from = spoke;
    tick(Haptics.ImpactFeedbackStyle.Heavy);
    slide[to].setValue(DROP);
    await run(Animated.parallel([move(rods, 1, 200, easeOut)]));
    await jolt(slide[from], 0, DROP);
    setShown([from, to]);
    await swing(-from * SPOKE_ANGLE, to > from ? -1 : 1);
    setShown([to]);
    onSpoke(to);
    await jolt(slide[to], DROP, 0);
    await run(Animated.parallel([move(rods, 0, 300)]));
    setBusy(false);
  };

  // turning about the cog: shift so the cog's centre is the middle of the view, turn, shift back
  const about = (h: number) => [{ translateY: PIVOT - h / 2 }];
  const back = (h: number) => [{ translateY: h / 2 - PIVOT }];
  const deg = (v: Animated.AnimatedInterpolation<number> | Animated.Value) => v.interpolate({ inputRange: [-720, 720], outputRange: ['-720deg', '720deg'] });
  const cogTurn = Animated.multiply(rot, TOOTH / SPOKE_ANGLE);

  // Each spoke's symbol sits on its own tooth and turns with the cog (kept upright as it goes): spoke i on the tooth
  // 36° × i round from the bottom, plus a blank tooth either side for spokes still to come
  const upright = deg(Animated.multiply(cogTurn, -1));
  const toothAt = (i: number) => {
    const a = ((180 + TOOTH * i) * Math.PI) / 180;
    return { x: COG / 2 + MARK_R * Math.sin(a), y: COG / 2 - MARK_R * Math.cos(a) };
  };

  return (
    <View style={{ flex: 1, overflow: 'hidden' }} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {size.h > 0 &&
        spokes.map((_, i) =>
          shown.includes(i) ? (
            <Animated.View
              key={i}
              pointerEvents={busy ? 'none' : 'auto'}
              style={[StyleSheet.absoluteFill, { transform: [...about(size.h), { rotate: deg(Animated.add(rot, i * SPOKE_ANGLE)) }, ...back(size.h)] }]}
            >
              <Animated.View style={[StyleSheet.absoluteFill, { top: SPOKE_TOP, transform: [{ translateY: slide[i] }] }]}>
                <Animated.View pointerEvents="none" style={[ss.rod, { left: size.w / 2 - 7, opacity: rods }]} />
                {render(i)}
              </Animated.View>
            </Animated.View>
          ) : null
        )}
      {size.w > 0 && (
        <>
          <Animated.View pointerEvents="box-none" style={[ss.cog, { left: size.w / 2 - COG / 2, top: PIVOT - COG / 2, transform: [{ rotate: deg(cogTurn) }] }]}>
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Cog />
            </View>
            {Array.from({ length: spokes.length + 2 }, (_, k) => k - 1).map((i) => {
              const info = spokes[i];
              const p = toothAt(i);
              const here = i === spoke;
              return (
                <Animated.View key={i} pointerEvents={busy ? 'none' : 'box-none'} style={[ss.markSlot, { left: p.x - 23, top: p.y - 23, transform: [{ rotate: upright }] }]}>
                  <Pressable
                    onPress={() => go(i)}
                    disabled={here}
                    hitSlop={4}
                    accessibilityRole="button"
                    accessibilityLabel={here ? `${info.name}: the spoke you're on` : info ? `Switch to the ${info.name} spoke` : 'A new spoke, coming soon'}
                    style={({ pressed }) => [ss.mark, pressed && { transform: [{ scale: 0.9 }] }]}
                  >
                    {info ? <Mark kind={info.mark} color={here ? info.color : '#C9D6E2'} /> : null}
                  </Pressable>
                </Animated.View>
              );
            })}
          </Animated.View>
        </>
      )}
    </View>
  );
}

const ss = StyleSheet.create({
  rod: { position: 'absolute', top: -260, width: 14, height: 272, borderRadius: 5, backgroundColor: '#7E93A8', borderLeftWidth: 3, borderRightWidth: 3, borderColor: '#4B6178' },
  cog: { position: 'absolute', width: COG, height: COG },
  markSlot: { position: 'absolute', width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }, // the spoke you're on shows in its colour, the others in pale grey
});
