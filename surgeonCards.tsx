// The famous surgeons on screen: a face that peeks in on the home screen, the card that opens when you tap it,
// with its one-try task for the surgeon's coin, the coin celebration, the purse, and the Coin collection on the Purse tab. The people and their stories are in surgeons.ts; the rules in surgeonLogic.ts.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SureImage } from './sureImage';
import Svg, { Circle, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C } from './theme';
import { CloseIcon, GoldButton } from './stations';
import { PEEK_STAY_MS, pickChoices, pickPeekSpot } from './surgeonLogic';
import type { PeekSpot } from './surgeonLogic';
import { SURGEON_BY_ID, SURGEON_IDS, SURGEONS } from './surgeons';
import type { Surgeon, SurgeonId } from './surgeons';

/* ---------------- faces ---------------- */

// Head and shoulders, for anyone without a portrait yet (initials) or not met yet (a question mark)
function Silhouette({ size, label, dim }: { size: number; label: string; dim?: boolean }) {
  const shape = dim ? '#22364A' : '#2B4560';
  return (
    <View style={[f.silhouette, { width: size, height: size, borderRadius: size / 2, backgroundColor: dim ? C.locked : '#1B2E41' }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Circle cx={50} cy={40} r={18} fill={shape} />
        <Path d="M16 100 Q19 64 50 62 Q81 64 84 100 Z" fill={shape} />
      </Svg>
      <Text style={{ color: dim ? C.muted : C.goldSoft, fontSize: Math.round(size * 0.3), fontWeight: '800' }}>{label}</Text>
    </View>
  );
}

// A round portrait in a gold ring
export function SurgeonFace({ surgeon, size, dim }: { surgeon: Surgeon | null; size: number; dim?: boolean }) {
  const ring = Math.max(2, Math.round(size * 0.05));
  const inner = size - ring * 2;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: ring, borderColor: dim ? C.lockedBorder : C.gold, backgroundColor: C.card, overflow: 'hidden' }}>
      {surgeon?.face ? (
        <SureImage source={surgeon.face} style={{ width: inner, height: inner, borderRadius: inner / 2 }} />
      ) : (
        <Silhouette size={inner} label={surgeon ? surgeon.initials : '?'} dim={dim} />
      )}
    </View>
  );
}

/* ---------------- the pop-up ---------------- */

let lastSpot: PeekSpot | null = null; // where the last surgeon appeared, so the next one turns up somewhere else

// A surgeon slides in from the left or right edge of the home screen, at a different height each time, and bobs
// gently. Tap to open their card; left alone, they slip away again after a few seconds.
export function SurgeonPeek({ surgeon, onOpen, onGone }: { surgeon: Surgeon; onOpen: () => void; onGone: () => void }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [spot] = useState(() => {
    const s = pickPeekSpot(lastSpot);
    lastSpot = s;
    return s;
  });
  const fromLeft = spot.side === 'left';
  const minTop = insets.top + 80; // just under the header
  const maxTop = Math.max(minTop, height - insets.bottom - 66 - 84 - 12); // just above the tabs
  const top = Math.round(minTop + spot.y * (maxTop - minTop));
  const slide = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Haptics.selectionAsync().catch(() => {});
    Animated.spring(slide, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    const away = setTimeout(() => {
      Animated.timing(slide, { toValue: 0, duration: 380, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => onGone());
    }, PEEK_STAY_MS);
    return () => {
      clearTimeout(away);
      loop.stop();
    };
  }, [surgeon.id]);
  const translateX = slide.interpolate({ inputRange: [0, 1], outputRange: [fromLeft ? -280 : 280, 0] });
  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });
  return (
    <Animated.View pointerEvents="box-none" style={[f.peekWrap, fromLeft ? { left: -10 } : { right: -10 }, { top, transform: [{ translateX }, { translateY }] }]}>
      <Pressable
        onPress={onOpen}
        style={[f.peek, fromLeft && { flexDirection: 'row-reverse' }]}
        accessibilityRole="button"
        accessibilityLabel="A famous surgeon has popped in. Tap to meet them."
      >
        <View style={f.bubble}>
          <Text style={f.bubbleTitle}>Who’s this?</Text>
          <Text style={f.bubbleText}>Tap to meet a famous surgeon</Text>
          <View style={[f.bubbleTail, fromLeft ? f.tailLeft : f.tailRight]} />
        </View>
        <SurgeonFace surgeon={surgeon} size={72} />
      </Pressable>
    </Animated.View>
  );
}

/* ---------------- the card ---------------- */

function PortraitToCome({ surgeon, w, h }: { surgeon: Surgeon; w: number; h: number }) {
  return (
    <View style={[f.toCome, { width: w, height: h }]}>
      <Silhouette size={Math.round(w * 0.62)} label={surgeon.initials} />
      <Text style={f.toComeText}>Portrait to come</Text>
    </View>
  );
}

export type CardOpen = { id: SurgeonId; canTry: boolean; n: number }; // n: a fresh number each time a card opens

// Laid out like David's reference cards: name, dates, the portrait beside the instrument, then their story.
// Until their coin is won the instrument stays hidden. Opened from a pop-up, the card ends with a one-try task:
// pick their instrument from eight. Right wins the coin; wrong shows nothing, and they come back another day.
export function SurgeonCard({
  open,
  won,
  coins,
  onWin,
  onClose,
}: {
  open: CardOpen | null;
  won: SurgeonId[];
  coins: number;
  onWin: (id: SurgeonId) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets(); // read here: SafeAreaView doesn't pick up the safe area inside a Modal on iOS
  const last = useRef<CardOpen | null>(open);
  if (open) last.current = open; // keep showing them while the card slides away
  const o = open ?? last.current;
  return (
    <Modal visible={!!open} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {o && <CardBody key={o.n} open={o} alreadyWon={won.includes(o.id)} coins={coins} onWin={onWin} onClose={onClose} />}
      </View>
    </Modal>
  );
}

function CardBody({ open, alreadyWon, coins, onWin, onClose }: { open: CardOpen; alreadyWon: boolean; coins: number; onWin: (id: SurgeonId) => void; onClose: () => void }) {
  const { width } = useWindowDimensions();
  const s = SURGEON_BY_ID[open.id];
  const [wonNow] = useState(alreadyWon); // whether the coin was already won when the card opened
  const [choices] = useState(() => pickChoices(open.id, SURGEON_IDS));
  const [picked, setPicked] = useState<SurgeonId | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const right = picked === open.id;
  const reveal = wonNow || right;
  const asking = open.canTry && !wonNow;
  const tileW = Math.floor((Math.min(width, 560) - 32 - 12) / 2);
  const tileH = Math.round((tileW * 4) / 3);
  const choiceW = Math.floor((Math.min(width, 560) - 32 - 28 - 8) / 2);

  const pick = (id: SurgeonId) => {
    if (picked) return;
    setPicked(id);
    if (id === open.id) {
      onWin(open.id);
      setCelebrate(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 150);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={f.cardHeader}>
        <Text style={[f.eyebrow, { flex: 1 }]}>
          FAMOUS SURGEONS · {coins} OF {SURGEONS.length} COINS
        </Text>
        <Pressable onPress={onClose} style={f.iconBtn} accessibilityRole="button" accessibilityLabel="Close">
          <CloseIcon />
        </Pressable>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={f.cardBody}>
        <View>
          <Text style={f.name} accessibilityRole="header">
            {s.name}
          </Text>
          <Text style={f.meta}>
            {s.dates} · {s.role}
          </Text>
        </View>
        <View style={f.tiles}>
          <View style={{ width: tileW, gap: 6 }}>
            <View style={[f.tile, { width: tileW, height: tileH }]}>
              {s.portrait ? (
                <SureImage source={s.portrait} style={{ width: tileW, height: tileH }} resizeMode="cover" accessibilityLabel={`Portrait of ${s.name}`} />
              ) : (
                <PortraitToCome surgeon={s} w={tileW} h={tileH} />
              )}
            </View>
            <Text style={f.caption}>{s.name}</Text>
          </View>
          <View style={{ width: tileW, gap: 6 }}>
            {reveal ? (
              <View style={[f.tile, { width: tileW, height: tileH, backgroundColor: '#FFFFFF' }]}>
                <SureImage source={s.instTall} style={{ width: tileW, height: tileH }} resizeMode="contain" accessibilityLabel={`Drawing of the ${s.instrument}`} />
              </View>
            ) : (
              <View style={[f.tile, f.hidden, { width: tileW, height: tileH }]}>
                <Text style={f.hiddenQ}>?</Text>
                <Text style={f.hiddenText}>Win the coin to see it</Text>
              </View>
            )}
            <Text style={f.caption}>{reveal ? s.instrument : 'Their instrument'}</Text>
          </View>
        </View>
        <Text style={f.bio}>{s.bio}</Text>
        {s.fact ? (
          <View style={f.fact}>
            <Text style={[f.eyebrow, { color: C.goldSoft }]}>DID YOU KNOW?</Text>
            <Text style={f.factText}>{s.fact}</Text>
          </View>
        ) : null}

        {asking && !right && (
          <View style={f.task}>
            <Text style={[f.eyebrow, { color: C.goldSoft }]}>WIN {s.short.split(' ').pop()?.toUpperCase()}’S COIN · ONE TRY</Text>
            <Text style={f.taskTitle}>Which instrument is named after {s.short.split(' ').pop()}?</Text>
            {!picked && <Text style={f.taskText}>Choose carefully: if you’re wrong, you’ll have to wait for them to come back.</Text>}
            <View style={f.choices}>
              {choices.map((id, i) => {
                const mine = picked === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => pick(id)}
                    disabled={!!picked}
                    style={[f.choice, { width: choiceW }, mine && f.choiceWrong, picked && !mine && { opacity: 0.35 }]}
                    accessibilityRole="button"
                    accessibilityLabel={`Instrument ${i + 1}`}
                  >
                    <View style={f.choiceBox}>
                      <SureImage source={SURGEON_BY_ID[id as SurgeonId].inst} style={{ width: choiceW - 10, height: (choiceW - 10) / 2.42 }} resizeMode="contain" />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
        {asking && picked && !right && (
          <Text style={[f.msg, f.msgBad]}>Not this time. {s.short.split(' ').pop()} will be back another day for another go.</Text>
        )}
        {right && <Text style={[f.msg, f.msgGood]}>Right: {s.instrument}. {s.short.split(' ').pop()}’s coin is in your collection.</Text>}
        {!asking && !wonNow && (
          <Text style={f.note}>Their coin isn’t won yet. When they pop up on your home screen again, you’ll get another try.</Text>
        )}
        {(wonNow || right) && <Text style={f.note}>Your coins are kept in your Purse: the tab at the bottom of the screen.</Text>}
        {(!asking || picked) && <GoldButton label="Back to your tree" onPress={onClose} />}
      </ScrollView>
      {celebrate && <CoinCelebration surgeon={s} onDone={() => setCelebrate(false)} />}
    </View>
  );
}

/* ---------------- the coin ---------------- */

// One coin: the surgeon on the front, their instrument on the back. spin turns it (0 = front, 0.5 = back, 1 = front)
function Coin({ surgeon, size, turn }: { surgeon: Surgeon; size: number; turn: Animated.AnimatedInterpolation<string> | string }) {
  const rim = Math.max(3, Math.round(size * 0.05));
  const face = (back: boolean) => (
    <Animated.View
      style={[
        f.coinFace,
        { width: size, height: size, borderRadius: size / 2, borderWidth: rim, backfaceVisibility: 'hidden' },
        { transform: [{ perspective: 800 }, { rotateY: turn as any }, ...(back ? [{ rotateY: '180deg' }] : [])] },
      ]}
    >
      {back ? (
        <View style={[f.coinBack, { width: size - rim * 2, height: size - rim * 2, borderRadius: size / 2 }]}>
          <SureImage source={surgeon.inst} style={{ width: size * 0.9, height: (size * 0.9) / 2.42, transform: [{ rotate: '-35deg' }] }} resizeMode="contain" />
        </View>
      ) : surgeon.face ? (
        <SureImage source={surgeon.face} style={{ width: size - rim * 2, height: size - rim * 2, borderRadius: size / 2 }} />
      ) : (
        <Silhouette size={size - rim * 2} label={surgeon.initials} />
      )}
    </Animated.View>
  );
  return (
    <View style={{ width: size, height: size }}>
      <View style={StyleSheet.absoluteFill}>{face(false)}</View>
      <View style={StyleSheet.absoluteFill}>{face(true)}</View>
    </View>
  );
}

// The win: a coin bursts into the middle of the screen and spins to show both sides. Then the purse peeks up
// from the bottom of the screen, the coin drops into it, and the purse bobs and sinks away
const PURSE = 150;
function CoinCelebration({ surgeon, onDone }: { surgeon: Surgeon; onDone: () => void }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const pop = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const away = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const purse = useRef(new Animated.Value(0)).current; // 0 = hidden below the screen, 1 = peeking up
  const bob = useRef(new Animated.Value(0)).current; // the little squash as the coin lands
  const outro = useRef(new Animated.Value(0)).current;
  const sparks = useRef(Array.from({ length: 18 }, (_, i) => ({ a: (i / 18) * Math.PI * 2 + Math.random() * 0.3, d: 110 + Math.random() * 80 }))).current;
  useEffect(() => {
    const landed = setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}), 2850);
    Animated.parallel([
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }),
      Animated.timing(spin, { toValue: 1, duration: 2100, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(burst, { toValue: 1, duration: 1300, delay: 250, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(away, { toValue: 1, duration: 650, delay: 2200, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(1800),
        Animated.spring(purse, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(2850),
        Animated.timing(bob, { toValue: 1, duration: 110, useNativeDriver: true }),
        Animated.spring(bob, { toValue: 0, friction: 3, tension: 120, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(3500),
        Animated.parallel([
          Animated.timing(purse, { toValue: 0, duration: 420, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
          Animated.timing(outro, { toValue: 1, duration: 420, useNativeDriver: true }),
        ]),
      ]),
    ]).start(() => onDone());
    return () => clearTimeout(landed);
  }, []);
  const bottom = insets.bottom + 16;
  const mouthY = height - bottom - 20 - PURSE + PURSE * 0.36; // where the coin goes in, from the top of the screen (20: the label under the purse)
  const turn = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '1440deg'] });
  const scale = Animated.multiply(pop.interpolate({ inputRange: [0, 1], outputRange: [0.1, 1] }), away.interpolate({ inputRange: [0, 1], outputRange: [1, 0.16] }));
  const drop = away.interpolate({ inputRange: [0, 1], outputRange: [0, mouthY - (height / 2 - 16)] }); // the coin starts a little above centre: "Coin won!" sits under it
  const coinFade = away.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] });
  const shade = Animated.multiply(pop.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }), outro.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }));
  const words = Animated.multiply(pop.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }), away.interpolate({ inputRange: [0, 0.4], outputRange: [1, 0], extrapolate: 'clamp' }));
  const rise = purse.interpolate({ inputRange: [0, 1], outputRange: [PURSE + bottom + 20, 0] });
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, f.stage]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.6)', opacity: shade }]} />
      {sparks.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            f.spark,
            {
              opacity: burst.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(p.a) * p.d] }) },
                { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(p.a) * p.d] }) },
                { scale: burst.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] }) },
              ],
            },
          ]}
        />
      ))}
      <Animated.View style={{ alignItems: 'center', opacity: coinFade, transform: [{ translateY: drop }, { scale }] }}>
        <Coin surgeon={surgeon} size={180} turn={turn} />
      </Animated.View>
      <Animated.Text style={[f.coinWon, { opacity: words }]}>Coin won!</Animated.Text>
      {/* drawn after the coin, so the coin drops in behind the front of the purse */}
      <Animated.View
        style={{
          position: 'absolute',
          bottom,
          alignItems: 'center',
          transform: [{ translateY: rise }, { scaleX: bob.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }, { scaleY: bob.interpolate({ inputRange: [0, 1], outputRange: [1, 0.88] }) }],
        }}
      >
        <PurseIcon size={PURSE} />
        <Text style={f.purseLabel}>Into your purse</Text>
      </Animated.View>
    </View>
  );
}

/* ---------------- the purse, where won coins go ---------------- */

// An old-fashioned drawstring purse. outline: the tab icon; otherwise a leather purse for the coin celebration
export function PurseIcon({ size = 24, color = '#8DA2B5', outline }: { size?: number; color?: string; outline?: boolean }) {
  if (outline) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M8.3 9 C4.6 11 3.8 15.6 5 18.4 C6.2 20.9 8.9 21.6 12 21.6 C15.1 21.6 17.8 20.9 19 18.4 C20.2 15.6 19.4 11 15.7 9" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
        <Path d="M8.3 9 L7.2 4.4 C8.6 5.3 9.6 4 12 4.6 C14.4 4 15.4 5.3 16.8 4.4 L15.7 9" stroke={color} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M7.6 9 Q12 10.6 16.4 9" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
        <Path d="M11.6 10 L10.6 13 M12.4 10 L13.4 12.8" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M8.3 8.6 C4.2 10.6 3.2 15.6 4.6 18.6 C5.9 21.2 8.8 22 12 22 C15.2 22 18.1 21.2 19.4 18.6 C20.8 15.6 19.8 10.6 15.7 8.6 Z" fill="#9A6A35" stroke="#5E3B17" strokeWidth={0.6} strokeLinejoin="round" />
      <Path d="M9.6 11 C9 13.5 9.2 16 10 18.5 M14.4 11 C15 13.5 14.8 16 14 18.5 M12 11.3 V19" stroke="#7A4F22" strokeWidth={0.55} fill="none" strokeLinecap="round" />
      <Path d="M8.3 8.6 L7.2 4.6 C8.4 5.4 9.3 4.2 10.4 5 C11.2 4 12.8 4 13.6 5 C14.7 4.2 15.6 5.4 16.8 4.6 L15.7 8.6 Z" fill="#B07C42" stroke="#5E3B17" strokeWidth={0.6} strokeLinejoin="round" />
      <Path d="M7.9 8.6 Q12 10 16.1 8.6" stroke="#E8C46A" strokeWidth={0.9} fill="none" strokeLinecap="round" />
      <Path d="M12 9.3 C10.6 7.9 9.4 8.6 10.3 9.6 C10.9 10.2 11.6 9.7 12 9.3 C12.4 9.7 13.1 10.2 13.7 9.6 C14.6 8.6 13.4 7.9 12 9.3 Z" fill="none" stroke="#E8C46A" strokeWidth={0.7} strokeLinejoin="round" />
      <Path d="M11.8 9.5 L10.9 12 M12.2 9.5 L13.2 11.8" stroke="#E8C46A" strokeWidth={0.7} strokeLinecap="round" />
      <Path d="M6.6 16.5 C7 18.6 8.6 19.8 10.5 20.2" stroke="#C99555" strokeWidth={0.5} fill="none" strokeLinecap="round" opacity={0.7} />
    </Svg>
  );
}

/* ---------------- the coin collection ---------------- */

// A won coin in the collection: tap to flip between the surgeon and the instrument
function CollectedCoin({ surgeon, size }: { surgeon: Surgeon; size: number }) {
  const flip = useRef(new Animated.Value(0)).current;
  const [back, setBack] = useState(false);
  const toggle = () => {
    Animated.timing(flip, { toValue: back ? 0 : 1, duration: 500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
    setBack(!back);
    Haptics.selectionAsync().catch(() => {});
  };
  const turn = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  return (
    <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel={`${surgeon.name}'s coin. Tap to turn it over`}>
      <Coin surgeon={surgeon} size={size} turn={turn} />
    </Pressable>
  );
}

export function CoinCollection({ won, met, onOpen }: { won: SurgeonId[]; met: SurgeonId[]; onOpen: (id: SurgeonId) => void }) {
  const { width } = useWindowDimensions();
  const cols = 3;
  const gap = 10;
  const cellW = Math.floor((width - 32 - 28 - gap * (cols - 1)) / cols);
  const size = Math.min(84, cellW - 16);
  return (
    <View style={f.hall}>
      <Text style={f.hallHint}>
        {won.length === 0 && met.length === 0
          ? 'Famous surgeons pop up on your home screen from time to time. Tap one, name their instrument, and win their coin.'
          : won.length < SURGEONS.length
          ? 'Tap a gold coin to turn it over. Grey: met, but the coin isn’t won yet. They’ll pop up again.'
          : 'You’ve won every coin. Tap one to turn it over.'}
      </Text>
      <View style={[f.hallGrid, { gap, rowGap: 16 }]}>
        {SURGEONS.map((s) => {
          const isWon = won.includes(s.id);
          const isMet = met.includes(s.id);
          return (
            <View key={s.id} style={{ width: cellW, alignItems: 'center', gap: 6 }}>
              {isWon ? (
                <CollectedCoin surgeon={s} size={size} />
              ) : (
                <Pressable disabled={!isMet} onPress={() => onOpen(s.id)} accessibilityRole="button" accessibilityLabel={isMet ? `${s.name}. Coin not won yet. Opens their card` : 'A surgeon you haven’t met yet'}>
                  <View style={[f.greyCoin, { width: size, height: size, borderRadius: size / 2 }]}>
                    {isMet && s.face ? (
                      <SureImage source={s.face} style={{ width: size - 8, height: size - 8, borderRadius: size / 2, opacity: 0.35 }} />
                    ) : (
                      <Text style={[f.hiddenQ, { fontSize: size * 0.34, color: C.muted }]}>?</Text>
                    )}
                  </View>
                </Pressable>
              )}
              <Text style={[f.hallName, !isWon && { color: C.muted, fontWeight: '500' }]} numberOfLines={2}>
                {isWon || isMet ? s.short : 'Not met yet'}
              </Text>
              {isWon ? (
                <Pressable onPress={() => onOpen(s.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Read ${s.name}'s card`}>
                  <Text style={f.readLink}>Read card ›</Text>
                </Pressable>
              ) : isMet ? (
                <Text style={f.notWon}>not won yet</Text>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const f = StyleSheet.create({
  silhouette: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  peekWrap: { position: 'absolute' },
  peek: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bubble: { maxWidth: 190, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.gold, shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  bubbleTitle: { color: C.goldSoft, fontSize: 14, fontWeight: '800' },
  bubbleText: { color: C.body, fontSize: 12.5, marginTop: 1 },
  bubbleTail: { position: 'absolute', top: '50%', marginTop: -6, width: 12, height: 12, backgroundColor: C.card, borderColor: C.gold, transform: [{ rotate: '45deg' }] },
  tailRight: { right: -7, borderTopWidth: 1.5, borderRightWidth: 1.5 }, // pointing at a face on the right
  tailLeft: { left: -7, borderBottomWidth: 1.5, borderLeftWidth: 1.5 }, // pointing at a face on the left
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  iconBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { color: C.muted, fontSize: 9.5, letterSpacing: 1.8, fontWeight: '600' },
  cardBody: { paddingHorizontal: 16, paddingBottom: 28, gap: 16 },
  name: { color: C.text, fontSize: 26, fontWeight: '800' },
  meta: { color: C.muted, fontSize: 15, marginTop: 4 },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: { borderRadius: 16, overflow: 'hidden', backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  caption: { color: C.muted, fontSize: 13, lineHeight: 17 },
  toCome: { alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: C.locked },
  toComeText: { color: C.muted, fontSize: 12, fontWeight: '600' },
  bio: { color: C.body, fontSize: 16, lineHeight: 24 },
  fact: { gap: 6, padding: 14, borderRadius: 14, backgroundColor: C.goldDeep, borderWidth: 1, borderColor: '#6B5A2A' },
  factText: { color: C.text, fontSize: 15, lineHeight: 22 },
  note: { color: C.muted, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  hall: { gap: 12, padding: 14, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  hallHint: { color: C.body, fontSize: 13, lineHeight: 18 },
  hallGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  hallName: { color: C.text, fontSize: 11.5, fontWeight: '600', textAlign: 'center', lineHeight: 14 },
  hidden: { alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.goldDeep, borderColor: '#6B5A2A' },
  hiddenQ: { color: C.goldSoft, fontSize: 56, fontWeight: '800' },
  hiddenText: { color: C.muted, fontSize: 12, fontWeight: '600' },
  task: { gap: 10, padding: 14, borderRadius: 16, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.gold },
  taskTitle: { color: C.text, fontSize: 17, fontWeight: '700' },
  taskText: { color: C.body, fontSize: 13, lineHeight: 18 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { padding: 4, borderRadius: 12, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card },
  choiceWrong: { borderColor: C.red, backgroundColor: C.wrongBg },
  choiceBox: { borderRadius: 8, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  msg: { padding: 12, borderRadius: 12, borderWidth: 1, fontSize: 14, fontWeight: '600', lineHeight: 20, overflow: 'hidden' },
  msgGood: { backgroundColor: C.tealDeep, borderColor: C.teal, color: '#A9F1E8' },
  msgBad: { backgroundColor: C.wrongBg, borderColor: C.red, color: '#FFC9CB' },
  stage: { alignItems: 'center', justifyContent: 'center' },
  purseLabel: { marginTop: -6, color: '#E8C46A', fontSize: 13, fontWeight: '700' },
  spark: { position: 'absolute', width: 9, height: 9, borderRadius: 5, backgroundColor: C.goldSoft },
  coinFace: { position: 'absolute', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderColor: '#C99A34', backgroundColor: '#F7F1E1' },
  coinBack: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F1E1', overflow: 'hidden' },
  coinWon: { position: 'absolute', top: '50%', marginTop: 112, color: C.goldSoft, fontSize: 20, fontWeight: '800' },
  greyCoin: { borderWidth: 4, borderColor: '#3A4B5C', backgroundColor: C.locked, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  readLink: { color: C.goldSoft, fontSize: 11.5, fontWeight: '700' },
  notWon: { color: C.muted, fontSize: 11 },
});
