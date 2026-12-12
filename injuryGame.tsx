// Injury league (David, 5 Dec 2026): a cartoon abdomen with the organs and structures that get injured in trauma
// listed beside it. Tap them in order of how often they are injured, most often first; each one lights up in the
// abdomen with its place and figure. Three rounds: blunt, stab and gunshot. A wrong tap adds 5 seconds.
// Personal best only. Tap-to-place for now (drag-and-drop could come later).
// Figures: ATLS (American College of Surgeons) teaching. To be checked by David.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C } from './theme';

type OrganId = 'liver' | 'spleen' | 'stomach' | 'smallBowel' | 'colon' | 'kidney' | 'vessels' | 'diaphragm' | 'pancreas' | 'bladder' | 'retro';

const ORGANS: Record<OrganId, { name: string; color: string; badge: [number, number] }> = {
  liver: { name: 'Liver', color: '#C8655A', badge: [62, 66] },
  spleen: { name: 'Spleen', color: '#B0508A', badge: [160, 66] },
  stomach: { name: 'Stomach', color: '#E0A070', badge: [128, 80] },
  smallBowel: { name: 'Small bowel', color: '#E8B0A0', badge: [100, 168] },
  colon: { name: 'Colon', color: '#C9A15A', badge: [44, 170] },
  kidney: { name: 'Kidney', color: '#A0525A', badge: [142, 122] },
  vessels: { name: 'Major vessels', color: '#E5484D', badge: [99, 214] },
  diaphragm: { name: 'Diaphragm', color: '#7FB8E0', badge: [100, 30] },
  pancreas: { name: 'Pancreas', color: '#E8C36A', badge: [140, 104] },
  bladder: { name: 'Bladder', color: '#8FC8C0', badge: [102, 238] },
  retro: { name: 'Retroperitoneal haematoma', color: '#7A4A9A', badge: [76, 140] },
};

type Round = { title: string; order: [OrganId, string][]; extra: OrganId[]; foot?: string };
const ROUNDS: Round[] = [
  {
    title: 'Blunt trauma',
    order: [['spleen', '40–55%'], ['liver', '35–45%'], ['retro', '15%*'], ['smallBowel', '5–10%']],
    extra: ['stomach', 'bladder', 'pancreas'],
    foot: '*Retroperitoneal haematoma is found in about 15% of patients having a laparotomy for blunt trauma.',
  },
  { title: 'Stab wounds', order: [['liver', '40%'], ['smallBowel', '30%'], ['diaphragm', '20%'], ['colon', '15%']], extra: ['spleen', 'kidney', 'stomach'] },
  { title: 'Gunshot wounds', order: [['smallBowel', '50%'], ['colon', '40%'], ['liver', '30%'], ['vessels', '25%']], extra: ['spleen', 'pancreas', 'bladder'] },
];
const PENALTY = 5000;
const PLACES = ['1st', '2nd', '3rd', '4th'];

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const secs = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

// The cartoon abdomen, viewed from the front (the patient's right is on the left of the screen)
function Abdomen({ lit, rank }: { lit: OrganId[]; rank: Partial<Record<OrganId, number>> }) {
  const fill = (id: OrganId) => (lit.includes(id) ? ORGANS[id].color : '#1E3245');
  const edge = (id: OrganId) => (lit.includes(id) ? '#FFFFFF' : '#4B6178');
  return (
    <Svg width="100%" height="100%" viewBox="0 0 200 260">
      <Path d="M30 10 Q100 0 170 10 L178 200 Q170 252 100 256 Q30 252 22 200 Z" fill="#12202E" stroke="#3B5570" strokeWidth={2} />
      {/* behind: the retroperitoneum, kidneys and great vessels */}
      <Rect x={66} y={100} width={68} height={104} rx={18} fill={lit.includes('retro') ? ORGANS.retro.color : 'transparent'} opacity={lit.includes('retro') ? 0.55 : 1} stroke={lit.includes('retro') ? '#FFFFFF' : '#2E4357'} strokeDasharray="4 4" />
      <Ellipse cx={58} cy={122} rx={11} ry={18} fill={fill('kidney')} stroke={edge('kidney')} strokeDasharray={lit.includes('kidney') ? undefined : '3 3'} />
      <Ellipse cx={142} cy={122} rx={11} ry={18} fill={fill('kidney')} stroke={edge('kidney')} strokeDasharray={lit.includes('kidney') ? undefined : '3 3'} />
      <G stroke={lit.includes('vessels') ? ORGANS.vessels.color : '#4B6178'} strokeWidth={lit.includes('vessels') ? 6 : 4} strokeLinecap="round" fill="none">
        <Path d="M104 70 L104 200 L124 236 M104 200 L84 236" />
        <Path d="M94 70 L94 198" stroke={lit.includes('vessels') ? '#5A7AE0' : '#4B6178'} />
      </G>
      <Path d="M84 108 Q110 100 150 98 Q154 106 140 111 Q112 115 88 117 Z" fill={fill('pancreas')} stroke={edge('pancreas')} />
      {/* the bowel */}
      <Path d="M46 214 L44 132 Q46 124 58 124 L144 124 Q158 124 158 136 L158 204 Q152 222 124 228" fill="none" stroke={fill('colon')} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M46 214 L44 132 Q46 124 58 124 L144 124 Q158 124 158 136 L158 204 Q152 222 124 228" fill="none" stroke={edge('colon')} strokeWidth={1} opacity={0.6} />
      <Path
        d="M70 142 Q100 132 130 142 Q140 152 120 156 Q90 160 72 160 Q62 170 80 174 Q110 176 132 172 Q142 182 124 188 Q96 194 76 190 Q66 198 86 204 Q112 208 128 202"
        fill="none"
        stroke={fill('smallBowel')}
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* the upper abdomen */}
      <Path d="M32 52 Q66 32 104 46 Q110 60 96 72 Q70 92 40 96 Q28 80 32 52 Z" fill={fill('liver')} stroke={edge('liver')} strokeWidth={1.5} />
      <Path d="M112 54 Q140 50 146 70 Q150 96 126 104 Q108 108 104 96 Q118 92 120 80 Q118 66 108 64 Z" fill={fill('stomach')} stroke={edge('stomach')} strokeWidth={1.5} />
      <Path d="M150 48 Q170 50 168 72 Q164 88 152 84 Q146 66 150 48 Z" fill={fill('spleen')} stroke={edge('spleen')} strokeWidth={1.5} />
      <Ellipse cx={102} cy={238} rx={16} ry={11} fill={fill('bladder')} stroke={edge('bladder')} strokeWidth={1.5} />
      <Path d="M30 46 Q65 16 100 38 Q135 16 170 46" fill="none" stroke={lit.includes('diaphragm') ? ORGANS.diaphragm.color : '#4B6178'} strokeWidth={lit.includes('diaphragm') ? 6 : 4} strokeLinecap="round" />
      {/* the places, once found */}
      {(Object.keys(rank) as OrganId[]).map((id) => {
        const [x, y] = ORGANS[id].badge;
        return (
          <G key={id}>
            <Circle cx={x} cy={y} r={10} fill={C.gold} stroke="#2A2004" strokeWidth={1.5} />
            <SvgText x={x} y={y + 4} fontSize={11} fontWeight="bold" fill="#2A2004" textAnchor="middle">
              {String((rank[id] ?? 0) + 1)}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

export function InjuryGame({ best, onClose, onFinish }: { best: number | null; onClose: () => void; onFinish: (ms: number) => void }) {
  const [round, setRound] = useState(-1); // -1: the start card; ROUNDS.length: finished
  const [found, setFound] = useState<OrganId[]>([]);
  const [wrong, setWrong] = useState<OrganId | null>(null);
  const [penalties, setPenalties] = useState(0);
  const [banked, setBanked] = useState(0); // time from finished rounds, penalties included
  const [now, setNow] = useState(0);
  const started = useRef<number | null>(null);
  const [roundDone, setRoundDone] = useState(false);
  const [newBest, setNewBest] = useState(false);

  const r = ROUNDS[round];
  const chips = useMemo(() => (r ? shuffle([...r.order.map(([id]) => id), ...r.extra]) : []), [round]);
  const rank = useMemo(() => Object.fromEntries(found.map((id, i) => [id, i])) as Partial<Record<OrganId, number>>, [found]);

  // the clock runs only while a round is being played
  useEffect(() => {
    if (!r || roundDone) return;
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, [round, roundDone]);
  const running = r && !roundDone && started.current ? now - started.current : 0;
  const total = banked + running + penalties * PENALTY;

  const startRound = (i: number) => {
    setRound(i);
    setFound([]);
    setRoundDone(false);
    started.current = Date.now();
    setNow(Date.now());
  };

  const tap = (id: OrganId) => {
    if (!r || roundDone || found.includes(id)) return;
    const want = r.order[found.length][0];
    if (id === want) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      const next = [...found, id];
      setFound(next);
      if (next.length === r.order.length) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setBanked((b) => b + (Date.now() - (started.current ?? Date.now())));
        started.current = null;
        setRoundDone(true);
      }
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setPenalties((p) => p + 1);
      setWrong(id);
      setTimeout(() => setWrong((w) => (w === id ? null : w)), 600);
    }
  };

  const nextRound = () => {
    if (round + 1 < ROUNDS.length) return startRound(round + 1);
    const final = banked + penalties * PENALTY;
    setNewBest(best === null || final < best);
    onFinish(final);
    setRound(ROUNDS.length);
  };

  const again = () => {
    setBanked(0);
    setPenalties(0);
    setNewBest(false);
    startRound(0);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={st.header}>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>{r ? `ROUND ${round + 1} OF ${ROUNDS.length}` : 'GAME'}</Text>
            <Text style={st.title}>{r ? r.title : 'Injury league'}</Text>
          </View>
          {r && <Text style={st.clock}>{secs(total)}</Text>}
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close" style={st.close}>
            <Text style={{ color: C.text, fontSize: 18, fontWeight: '700' }}>✕</Text>
          </Pressable>
        </View>

        {round === -1 && (
          <ScrollView contentContainerStyle={st.pad}>
            <View style={st.card}>
              <Text style={st.big}>Which organs get injured most?</Text>
              <Text style={st.body}>
                Three rounds: blunt trauma, stab wounds and gunshot wounds. Tap the organs in order of how often they are injured, most often first. Each one lights up in the abdomen.
              </Text>
              <Text style={st.body}>Not every organ on the list is in the top four. A wrong tap adds 5 seconds.</Text>
              {best !== null && <Text style={[st.body, { color: C.goldSoft }]}>Your best: {secs(best)}</Text>}
            </View>
            <Pressable style={st.primary} onPress={() => startRound(0)} accessibilityRole="button">
              <Text style={st.primaryText}>Start</Text>
            </Pressable>
          </ScrollView>
        )}

        {r && (
          <View style={{ flex: 1 }}>
            <Text style={st.hint}>{roundDone ? 'Round complete' : `Tap the ${PLACES[found.length]} most often injured`}</Text>
            <View style={st.board}>
              <View style={st.abdomen}>
                <Abdomen lit={found} rank={rank} />
              </View>
              <View style={st.tray}>
                {chips.map((id) => {
                  const place = found.indexOf(id);
                  const isWrong = wrong === id;
                  return (
                    <Pressable
                      key={id}
                      onPress={() => tap(id)}
                      disabled={place >= 0 || roundDone}
                      accessibilityRole="button"
                      accessibilityLabel={place >= 0 ? `${ORGANS[id].name}, ${PLACES[place]}` : ORGANS[id].name}
                      style={[st.chip, place >= 0 && { borderColor: ORGANS[id].color, backgroundColor: '#1A2836' }, isWrong && { borderColor: C.red, backgroundColor: C.wrongBg }]}
                    >
                      <View style={[st.dot, { backgroundColor: ORGANS[id].color }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={[st.chipText, place >= 0 && { color: C.muted }]} numberOfLines={2}>
                          {ORGANS[id].name}
                        </Text>
                        {place >= 0 && (
                          <Text style={st.chipSub}>
                            {PLACES[place]} · {r.order[place][1]}
                          </Text>
                        )}
                        {isWrong && <Text style={[st.chipSub, { color: C.redSoft }]}>+5 s</Text>}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            {roundDone && (
              <View style={st.footer}>
                {r.foot && <Text style={st.foot}>{r.foot}</Text>}
                <Pressable style={st.primary} onPress={nextRound} accessibilityRole="button">
                  <Text style={st.primaryText}>{round + 1 < ROUNDS.length ? `Next: ${ROUNDS[round + 1].title}` : 'See your time'}</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}

        {round === ROUNDS.length && (
          <ScrollView contentContainerStyle={st.pad}>
            <View style={st.card}>
              <Text style={st.eyebrow}>{newBest ? 'NEW PERSONAL BEST' : 'FINISHED'}</Text>
              <Text style={[st.big, { fontSize: 34 }]}>{secs(banked + penalties * PENALTY)}</Text>
              <Text style={st.body}>
                {penalties === 0 ? 'No wrong taps. ' : `${penalties} wrong ${penalties === 1 ? 'tap' : 'taps'} (+${penalties * 5} s). `}
                {best !== null && !newBest ? `Your best is ${secs(best)}.` : ''}
              </Text>
              {ROUNDS.map((rd) => (
                <View key={rd.title} style={{ marginTop: 10 }}>
                  <Text style={[st.body, { color: C.text, fontWeight: '700' }]}>{rd.title}</Text>
                  <Text style={st.body}>{rd.order.map(([id, pc], i) => `${i + 1}. ${ORGANS[id].name} ${pc}`).join('   ')}</Text>
                </View>
              ))}
              <Text style={[st.foot, { marginTop: 12 }]}>Figures from ATLS teaching. Draft for discussion.</Text>
            </View>
            <Pressable style={st.primary} onPress={again} accessibilityRole="button">
              <Text style={st.primaryText}>Play again</Text>
            </Pressable>
            <Pressable onPress={onClose} accessibilityRole="button" style={{ alignSelf: 'center', padding: 12 }}>
              <Text style={{ color: C.blueSoft, fontWeight: '600' }}>Back to your skills</Text>
            </Pressable>
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const st = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  eyebrow: { color: C.muted, fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: C.text, fontSize: 20, fontWeight: '800', marginTop: 2 },
  clock: { color: C.goldSoft, fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  close: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  pad: { padding: 16, gap: 14 },
  card: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 18, gap: 8 },
  big: { color: C.text, fontSize: 22, fontWeight: '800' },
  body: { color: C.body, fontSize: 15, lineHeight: 21 },
  hint: { color: C.text, fontSize: 15, fontWeight: '600', textAlign: 'center', marginTop: 10, marginBottom: 6 },
  board: { flex: 1, flexDirection: 'row', paddingHorizontal: 10, gap: 8 },
  abdomen: { flex: 1.25, aspectRatio: 200 / 260, alignSelf: 'flex-start' },
  tray: { flex: 1, gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card, paddingVertical: 8, paddingHorizontal: 10, minHeight: 46 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  chipText: { color: C.text, fontSize: 13, fontWeight: '700' },
  chipSub: { color: C.goldSoft, fontSize: 11, fontWeight: '600', marginTop: 1 },
  footer: { padding: 16, gap: 10 },
  foot: { color: C.muted, fontSize: 12, lineHeight: 17 },
  primary: { backgroundColor: C.blue, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  primaryText: { color: '#04121F', fontSize: 16, fontWeight: '800' },
});
