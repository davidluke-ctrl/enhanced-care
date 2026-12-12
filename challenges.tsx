// The timed challenges for the suturing and tying skills (α–θ), all on one engine:
// brief → pick the kit → choose the suture → choose the technique → do it with your finger → results.
// Each challenge is a config at the bottom of this file. The marking rules are in challengeLogic.ts and
// the drawings in challengeScenes.ts.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Image, PanResponder, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Polyline, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { C } from './theme';
import { formatTime, judge as judgeVertical, PENALTY_CHOICE_MS, shuffle, STITCHES_NEEDED } from './stationLogic';
import type { Pass, Pt, Stitch } from './stationLogic';
import * as L from './challengeLogic';
import * as S from './challengeScenes';
import type { Prim } from './challengeScenes';
import { CloseIcon, GoldButton, MsgBar, StopwatchIcon, SurpriseTitle, TickIcon, st } from './stations';
import type { Msg } from './stations';
import { CHALLENGE_TEXT } from './challengeContent';
import type { ChallengeId, ChallengeText, ImageKey, KitItem, Option, RoundOption, TechKind } from './challengeContent';

/* =================================================================== */
/* Drawing and touch                                                    */
/* =================================================================== */

function renderPrim(p: Prim, i: number) {
  switch (p.k) {
    case 'skin':
      return <Rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.r} fill="url(#skin)" />;
    case 'rect':
      return <Rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.r ?? 0} fill={p.fill ?? 'none'} stroke={p.stroke ?? 'none'} strokeWidth={p.sw ?? 0} opacity={p.op} />;
    case 'line':
      return <Line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={p.stroke} strokeWidth={p.sw} strokeDasharray={p.dash} strokeLinecap="round" opacity={p.op} />;
    case 'path':
      return (
        <Path key={i} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke ?? 'none'} strokeWidth={p.sw ?? 0} strokeDasharray={p.dash} strokeLinecap="round" strokeLinejoin="round" opacity={p.op} />
      );
    case 'circle':
      return <Circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.fill ?? 'none'} stroke={p.stroke ?? 'none'} strokeWidth={p.sw ?? 0} strokeDasharray={p.dash} opacity={p.op} />;
    case 'text':
      return (
        <SvgText key={i} x={p.x} y={p.y} fontSize={p.size} fill={p.fill} textAnchor={p.anchor ?? 'start'} fontWeight={(p.weight ?? 'normal') as any}>
          {p.text}
        </SvgText>
      );
  }
}

const SkinGradient = () => (
  <Defs>
    <LinearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor="#F5D6BE" />
      <Stop offset="1" stopColor="#E8B796" />
    </LinearGradient>
  </Defs>
);

// A finished scene, for the results screen
function Scene({ w, h, prims }: { w: number; h: number; prims: Prim[] }) {
  return (
    <View style={{ width: w, height: h, borderRadius: 18, overflow: 'hidden' }}>
      <Svg width={w} height={h}>
        <SkinGradient />
        {prims.map(renderPrim)}
      </Svg>
    </View>
  );
}

const ptsAttr = (p: Pt[]) => p.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');

// The panel you draw on: follows the finger, and hands over the whole stroke when it lifts
const GesturePanel = React.memo(function GesturePanel({
  w,
  h,
  prims,
  flash,
  onStroke,
}: {
  w: number;
  h: number;
  prims: Prim[];
  flash: Pt[] | null;
  onStroke?: (points: Pt[]) => void;
}) {
  const [stroke, setStroke] = useState<Pt[]>([]);
  const pts = useRef<Pt[]>([]);
  const handler = useRef(onStroke);
  handler.current = onStroke;
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !!handler.current,
        onMoveShouldSetPanResponder: () => !!handler.current,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          const { locationX: x, locationY: y } = e.nativeEvent;
          pts.current = [{ x, y }];
          setStroke([{ x, y }]);
        },
        onPanResponderMove: (e) => {
          const { locationX: x, locationY: y } = e.nativeEvent;
          const last = pts.current[pts.current.length - 1];
          if (!last || Math.hypot(x - last.x, y - last.y) > 2) {
            pts.current.push({ x, y });
            setStroke(pts.current.slice());
          }
        },
        onPanResponderRelease: () => {
          const done = pts.current;
          pts.current = [];
          setStroke([]);
          handler.current?.(done);
        },
        onPanResponderTerminate: () => {
          pts.current = [];
          setStroke([]);
        },
      }),
    []
  );
  return (
    <View style={{ width: w, height: h, borderRadius: 18, overflow: 'hidden' }} {...(onStroke ? responder.panHandlers : {})}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={w} height={h}>
          <SkinGradient />
          {prims.map(renderPrim)}
          {stroke.length > 1 && <Polyline points={ptsAttr(stroke)} stroke="#2F80ED" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          {stroke.length > 0 && <Circle cx={stroke[0].x} cy={stroke[0].y} r={4.5} fill="#2F80ED" />}
          {flash && flash.length > 1 && <Polyline points={ptsAttr(flash)} stroke={C.red} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          {flash && flash.length === 1 && <Circle cx={flash[0].x} cy={flash[0].y} r={7} fill={C.red} />}
        </Svg>
      </View>
    </View>
  );
});

// Hold to tighten; let go in the green. Reports the level as it rises, and where it was let go.
const FILL_MS = 1700;
function HoldMeter({
  zone,
  label,
  enabled,
  onLevel,
  onRelease,
}: {
  zone: [number, number];
  label: string;
  enabled: boolean;
  onLevel?: (v: number) => void;
  onRelease: (v: number) => void;
}) {
  const [level, setLevel] = useState(0);
  const raf = useRef<number | null>(null);
  const t0 = useRef(0);
  const lv = useRef(0);
  const holding = useRef(false);
  const levelCb = useRef(onLevel);
  levelCb.current = onLevel;
  useEffect(() => () => void (raf.current !== null && cancelAnimationFrame(raf.current)), []);

  const tick = () => {
    const v = Math.min(1, (Date.now() - t0.current) / FILL_MS);
    lv.current = v;
    setLevel(v);
    levelCb.current?.(v);
    raf.current = v < 1 ? requestAnimationFrame(tick) : null;
  };
  const press = () => {
    if (!enabled || holding.current) return;
    holding.current = true;
    t0.current = Date.now();
    lv.current = 0;
    Haptics.selectionAsync().catch(() => {});
    raf.current = requestAnimationFrame(tick);
  };
  const release = () => {
    if (!holding.current) return;
    holding.current = false;
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    const v = lv.current;
    onRelease(v);
    setTimeout(() => setLevel(0), 450);
  };
  const t = L.tensionOf(level, zone);
  const fill = level === 0 ? C.locked : t === 'good' ? C.teal : t === 'tight' ? C.red : C.gold;
  return (
    <Pressable
      onPressIn={press}
      onPressOut={release}
      disabled={!enabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !enabled }}
      style={[cs.meter, !enabled && { opacity: 0.45 }]}
    >
      <View style={cs.meterTrack}>
        <View style={[cs.meterZone, { left: `${zone[0] * 100}%` as `${number}%`, width: `${(zone[1] - zone[0]) * 100}%` as `${number}%` }]} />
        <View style={[cs.meterFill, { width: `${level * 100}%` as `${number}%`, backgroundColor: fill }]} />
      </View>
      <Text style={cs.meterLabel}>{label}</Text>
    </Pressable>
  );
}

// Buttons for a decision in the middle of a task
function ChoiceRow({ options, enabled, onChoose }: { options: { key: string; label: string }[]; enabled: boolean; onChoose: (key: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {options.map((o) => (
        <Pressable
          key={o.key}
          onPress={() => enabled && onChoose(o.key)}
          disabled={!enabled}
          accessibilityRole="button"
          accessibilityState={{ disabled: !enabled }}
          style={[cs.choice, !enabled && { opacity: 0.45 }]}
        >
          <Text style={cs.choiceText}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// A handler that never changes identity, so the drawing panel isn't redrawn on every tick of the clock
function useStable<A extends unknown[]>(fn: (...args: A) => void) {
  const ref = useRef(fn);
  ref.current = fn;
  return useMemo(() => (...args: A) => ref.current(...args), []);
}

function useLater() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return useMemo(() => (fn: () => void, ms: number) => void timers.current.push(setTimeout(fn, ms)), []);
}

// A wrong stroke flashes red for a moment
function useFlash() {
  const [flash, setFlash] = useState<Pt[] | null>(null);
  const later = useLater();
  const show = useStable((pts: Pt[]) => {
    setFlash(pts);
    later(() => setFlash(null), 800);
  });
  return [flash, show] as const;
}

/* =================================================================== */
/* The tasks: what you do with your finger in each challenge            */
/* =================================================================== */

export type TaskApi = {
  penalise: (label: string, text: string) => void; // +5 s
  praise: (text: string) => void;
  info: (text: string) => void;
  finish: (picture: Prim[], text: string) => void; // stops the clock
};
type TaskProps = { api: TaskApi; w: number; h: number };

const Status = ({ children }: { children?: React.ReactNode }) => <Text style={st.small}>{children}</Text>;
const Em = ({ children }: { children?: React.ReactNode }) => <Text style={{ color: C.blueSoft, fontWeight: '700' }}>{children}</Text>;
const Hint = ({ children }: { children?: React.ReactNode }) => <Text style={st.small}>{children}</Text>;

const OUT = 'Stitch out of position';

/* ---------- α simple interrupted ---------- */

const SimpleTask = React.memo(function SimpleTask({ api, w, h }: TaskProps) {
  const wd = useMemo(() => L.woundIn(w, h, 40, 0.7), [w, h]);
  const [done, setDone] = useState<L.Cross[]>([]);
  const [over, setOver] = useState(false);
  const [flash, showFlash] = useFlash();
  const prims = useMemo(() => S.simpleScene(w, h, wd, done, over), [w, h, wd, done, over]);
  const onStroke = useStable((pts: Pt[]) => {
    if (over) return;
    const v = L.judgeSimple(pts, wd, done);
    if (v.kind === 'ignore') return;
    if (v.kind === 'wrong') {
      showFlash(pts);
      return api.penalise(OUT, v.message);
    }
    const next = [...done, { a: pts[0], b: pts[pts.length - 1] }];
    setDone(next);
    if (next.length >= L.SIMPLE_NEEDED) {
      setOver(true);
      api.finish(S.simpleScene(w, h, wd, next, true), 'Wound closed.');
    } else api.praise(`Stitch ${next.length} done. ${L.SIMPLE_NEEDED - next.length} to go.`);
  });
  return (
    <>
      <Status>
        Stitch {Math.min(done.length + 1, L.SIMPLE_NEEDED)} of {L.SIMPLE_NEEDED} · <Em>in on one side, out on the other</Em>
      </Status>
      <GesturePanel w={w} h={h} prims={prims} flash={flash} onStroke={over ? undefined : onStroke} />
      <Hint>Draw each stitch in one stroke, then lift your finger. The dashed lines are 5 mm from the edge.</Hint>
    </>
  );
});

/* ---------- β horizontal mattress ---------- */

const HorizontalTask = React.memo(function HorizontalTask({ api, w, h }: TaskProps) {
  const wd = useMemo(() => L.woundIn(w, h, 40, 0.7), [w, h]);
  const [done, setDone] = useState<L.HStitch[]>([]);
  const [pending, setPending] = useState<L.Cross | null>(null);
  const [over, setOver] = useState(false);
  const [flash, showFlash] = useFlash();
  const prims = useMemo(() => S.horizontalScene(w, h, wd, done, pending, over), [w, h, wd, done, pending, over]);
  const onStroke = useStable((pts: Pt[]) => {
    if (over) return;
    const v = L.judgeHorizontal(pts, wd, pending, done);
    if (v.kind === 'ignore') return;
    if (v.kind === 'wrong') {
      showFlash(pts);
      return api.penalise(OUT, v.message);
    }
    const c = { a: pts[0], b: pts[pts.length - 1] };
    if (v.kind === 'first') {
      setPending(c);
      return api.praise('Good first bite. Now step along and come back across.');
    }
    const next = [...done, { first: pending as L.Cross, second: c }];
    setDone(next);
    setPending(null);
    if (next.length >= L.HORIZONTAL_NEEDED) {
      setOver(true);
      api.finish(S.horizontalScene(w, h, wd, next, null, true), 'Wound closed.');
    } else api.praise(`Stitch ${next.length} done. ${L.HORIZONTAL_NEEDED - next.length} to go.`);
  });
  return (
    <>
      <Status>
        Stitch {Math.min(done.length + 1, L.HORIZONTAL_NEEDED)} of {L.HORIZONTAL_NEEDED} · <Em>{pending ? 'now step along and come back' : 'first bite across'}</Em>
      </Status>
      <GesturePanel w={w} h={h} prims={prims} flash={flash} onStroke={over ? undefined : onStroke} />
      <Hint>Each bite is one stroke across the wound. The dashed lines are 5 mm from the edge.</Hint>
    </>
  );
});

/* ---------- γ vertical mattress ---------- */

const VerticalTask = React.memo(function VerticalTask({ api, w, h }: TaskProps) {
  const wd = useMemo(() => L.woundIn(w, h, 40, 0.7), [w, h]);
  const [stitches, setStitches] = useState<Stitch[]>([]);
  const [pendingFar, setPendingFar] = useState<Pass | null>(null);
  const [over, setOver] = useState(false);
  const [flash, showFlash] = useFlash();
  const prims = useMemo(() => S.verticalScene(w, h, wd, stitches, pendingFar, over), [w, h, wd, stitches, pendingFar, over]);
  const onStroke = useStable((pts: Pt[]) => {
    if (over) return;
    const v = judgeVertical(pts, wd, pendingFar, stitches);
    if (v.kind === 'ignore') return;
    if (v.kind === 'wrong') {
      showFlash(pts);
      return api.penalise(OUT, v.message);
    }
    const p = { a: pts[0], b: pts[pts.length - 1] };
    if (v.kind === 'far') {
      setPendingFar(p);
      return api.praise('Good far–far bite. Now come back near–near.');
    }
    const next = [...stitches, { far: pendingFar as Pass, near: p }];
    setStitches(next);
    setPendingFar(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (next.length >= STITCHES_NEEDED) {
      setOver(true);
      api.finish(S.verticalScene(w, h, wd, next, null, true), 'Wound closed.');
    } else api.praise(`Stitch ${next.length} done. ${STITCHES_NEEDED - next.length} to go: far–far first.`);
  });
  return (
    <>
      <Status>
        Stitch {Math.min(stitches.length + 1, STITCHES_NEEDED)} of {STITCHES_NEEDED} · <Em>{pendingFar ? 'now near–near, coming back' : 'far–far first'}</Em>
      </Status>
      <GesturePanel w={w} h={h} prims={prims} flash={flash} onStroke={over ? undefined : onStroke} />
      <Hint>Lift your finger to finish each bite. The dashed lines are 2 mm and 8 mm from the edge.</Hint>
    </>
  );
});

/* ---------- ζ subcuticular ---------- */

const SubcutTask = React.memo(function SubcutTask({ api, w, h }: TaskProps) {
  const wd = useMemo(() => L.subcutWoundIn(w, h), [w, h]);
  const [s, setS] = useState<L.SubState>({ anchor: null, bites: [], finish: null });
  const [flash, showFlash] = useFlash();
  const phase = L.subPhase(s, wd);
  const prims = useMemo(() => S.subcutScene(w, h, wd, s, phase === 'done'), [w, h, wd, s, phase]);
  const onStroke = useStable((pts: Pt[]) => {
    if (phase === 'done') return;
    const v = L.judgeSubcut(pts, wd, s);
    if (v.kind === 'ignore') return;
    if (v.kind === 'wrong') {
      showFlash(pts);
      return api.penalise('Bite out of position', v.message);
    }
    const seg = { a: pts[0], b: pts[pts.length - 1] };
    if (v.kind === 'anchor') {
      setS({ ...s, anchor: seg });
      return api.praise('Anchored at the apex. Now small bites in the dermis, working left to right.');
    }
    if (v.kind === 'bite') {
      const next = { ...s, bites: [...s.bites, { ...seg, side: v.side }] };
      setS(next);
      return api.praise(L.subPhase(next, wd) === 'finish' ? 'Last bite in. Now come out about 1 cm beyond the right end.' : `Bite ${next.bites.length} done.`);
    }
    const next = { ...s, finish: seg };
    setS(next);
    api.finish(S.subcutScene(w, h, wd, next, true), 'Pulled through: wound closed.');
  });
  const label = phase === 'anchor' ? 'go in beyond the left end' : phase === 'bites' ? `bite ${s.bites.length + 1}` : phase === 'finish' ? 'come out beyond the right end' : 'done';
  return (
    <>
      <Status>
        Subcuticular · <Em>{label}</Em>
      </Status>
      <GesturePanel w={w} h={h} prims={prims} flash={flash} onStroke={phase === 'done' ? undefined : onStroke} />
      <Hint>Draw each bite in one stroke. The shaded bands are the dermis, just under each edge.</Hint>
    </>
  );
});

/* ---------- θ securing a drain ---------- */

const DrainTask = React.memo(function DrainTask({ api, w, h }: TaskProps) {
  const g = useMemo(() => L.drainIn(w, h), [w, h]);
  const [anchor, setAnchor] = useState<L.Seg | null>(null);
  const [crossings, setCrossings] = useState<number[]>([]);
  const [dents, setDents] = useState<number[]>([]);
  const [tighten, setTighten] = useState(false); // a crossing waiting for its throw to be tightened
  const [live, setLive] = useState(0);
  const [over, setOver] = useState(false);
  const [flash, showFlash] = useFlash();
  const view = { anchor, crossings, dents, live: tighten ? live : 0, finished: over };
  const prims = useMemo(() => S.drainScene(w, h, g, view), [w, h, g, anchor, crossings, dents, live, tighten, over]);

  const onStroke = useStable((pts: Pt[]) => {
    if (over) return;
    if (!anchor) {
      const v = L.judgeAnchor(pts, g);
      if (v.kind === 'ignore') return;
      if (v.kind === 'wrong') {
        showFlash(pts);
        return api.penalise('Anchoring bite', v.message);
      }
      setAnchor(v.seg);
      return api.praise('Tied to the skin, ends left long. Now cross them over the drain, about 5 mm along.');
    }
    if (tighten) return api.info('Tie this crossing first: hold the button below to tighten it.');
    const from = crossings.length ? crossings[crossings.length - 1] : Math.max(g.exit.x, (anchor.a.x + anchor.b.x) / 2);
    const v = L.judgeCrossing(pts, g, from);
    if (v.kind === 'ignore') return;
    if (v.kind === 'wrong') {
      showFlash(pts);
      return api.penalise('Crossing out of place', v.message);
    }
    setCrossings([...crossings, v.x]);
    setTighten(true);
    api.info('Tie a throw on it: hold to tighten, and let go in the green.');
  });

  const onRelease = (level: number) => {
    const t = L.tensionOf(level);
    setLive(0);
    if (t === 'loose') return api.penalise('Throw too loose', "Too loose: it won't grip the drain. Tighten until the tube just dents.");
    if (t === 'tight') return api.penalise('Throw too tight', 'Too tight: that blocks the drain. Snug enough to dent it, no more.');
    const nextDents = [...dents, level];
    setDents(nextDents);
    setTighten(false);
    if (crossings.length >= L.CROSSINGS_NEEDED) {
      setOver(true);
      api.finish(S.drainScene(w, h, g, { anchor, crossings, dents: nextDents, live: 0, finished: true }), 'Drain secured.');
    } else api.praise(`Crossing ${crossings.length} tied. Cross underneath and lace the next one, about 5 mm along.`);
  };

  const label = !anchor ? 'anchor beside the drain' : tighten ? 'tighten the throw' : `crossing ${crossings.length + 1} of ${L.CROSSINGS_NEEDED}`;
  return (
    <>
      <Status>
        Roman sandal · <Em>{label}</Em>
      </Status>
      <GesturePanel w={w} h={h} prims={prims} flash={flash} onStroke={over ? undefined : onStroke} />
      <HoldMeter zone={L.TENSION_ZONE} label="Hold to tighten · let go in the green" enabled={tighten && !over} onLevel={setLive} onRelease={onRelease} />
    </>
  );
});

/* ---------- δ instrument tie ---------- */

const ITieTask = React.memo(function ITieTask({ api, w, h }: TaskProps) {
  const g = useMemo(() => L.itieIn(w, h), [w, h]);
  const [k, setK] = useState(0); // throws done
  const [side, setSide] = useState<1 | -1>(1); // where the short end lies: it swaps with every throw
  const [wraps, setWraps] = useState(0); // wraps waiting on the needle holder
  const [lastDir, setLastDir] = useState<0 | 1 | -1>(0);
  const [wrapDir, setWrapDir] = useState<0 | 1 | -1>(0);
  const [cutMm, setCutMm] = useState<number | null>(null);
  const [flash, showFlash] = useFlash();
  const phase: S.ITieView['phase'] = cutMm !== null ? 'done' : k >= L.ITIE_THROWS ? 'cut' : wraps > 0 ? 'pull' : 'wrap';
  const prims = useMemo(() => S.itieScene(w, h, g, { k, side, wraps, phase, cutMm }), [w, h, g, k, side, wraps, phase, cutMm]);

  const onStroke = useStable((pts: Pt[]) => {
    if (phase === 'done') return;
    const miss = (label: string, text: string) => {
      showFlash(pts);
      api.penalise(label, text);
    };
    if (phase === 'cut') {
      const tap = L.tapAt(pts, g.mm);
      if (!tap) return api.info('Tap on the suture where you would cut.');
      const v = L.judgeCut(tap, g.knot, g.mm, L.ITIE_CUT_MM, 'about 5 mm');
      if (v.kind === 'wrong') return miss('Cut', v.message);
      setCutMm(5);
      return api.finish(S.itieScene(w, h, g, { k, side, wraps: 0, phase: 'done', cutMm: 5 }), 'Knot tied and cut.');
    }
    if (phase === 'wrap') {
      if (Math.hypot(pts[0].x - L.shortTip(g, side).x, pts[0].y - L.shortTip(g, side).y) < g.grab && pts.length > 3) {
        return miss('Out of order', 'Wrap first: the long end goes round the tip of the needle holder, then you pull the short end through.');
      }
      const v = L.readWraps(pts, g.tip, g.ring, 'the tip of the needle holder');
      if (v.kind === 'ignore') return;
      if (v.kind === 'wrong') return miss('Wrap', v.message);
      const err = L.judgeITieWraps(v, k, lastDir);
      if (err) return miss(err.message.includes('granny') ? 'Granny knot' : 'Wrap', err.message);
      setWraps(v.n);
      setWrapDir(v.dir);
      return api.praise(`${v.n === 2 ? 'Two wraps' : 'One wrap'}. Now grasp the very end of the short end and pull it through.`);
    }
    const v = L.judgePull(pts, g, side, k);
    if (v.kind === 'ignore') return;
    if (v.kind === 'wrong') return miss('Pull through', v.message);
    const done = k + 1;
    setK(done);
    setSide(side === 1 ? -1 : 1);
    setWraps(0);
    setLastDir(wrapDir);
    api.praise(
      done === 1
        ? 'First throw laid flat, hands crossed. Next throw.'
        : done === 2
        ? 'Squared, hands back. One more throw for security.'
        : 'Three throws down. Now cut the ends: tap where you would cut.'
    );
  });

  const label = phase === 'cut' ? 'cut the ends' : phase === 'done' ? 'done' : `throw ${k + 1} of ${L.ITIE_THROWS} · ${phase === 'wrap' ? 'wrap round the tip' : 'pull the short end through'}`;
  return (
    <>
      <Status>
        Instrument tie · <Em>{label}</Em>
      </Status>
      <GesturePanel w={w} h={h} prims={prims} flash={flash} onStroke={phase === 'done' ? undefined : onStroke} />
      <Hint>Wrap by drawing circles round the gold ring. To pull through, drag from the end of the short end.</Hint>
    </>
  );
});

/* ---------- ε hand tie ---------- */

const HANDS = [
  { key: 'cross', label: 'Cross your hands' },
  { key: 'back', label: 'Hands back' },
];

const HTieTask = React.memo(function HTieTask({ api, w, h }: TaskProps) {
  const g = useMemo(() => L.htieIn(w, h), [w, h]);
  const [k, setK] = useState(0);
  const [stage, setStage] = useState<'loop' | 'hands' | 'down'>('loop');
  const [crossed, setCrossed] = useState(false);
  const [lastDir, setLastDir] = useState<0 | 1 | -1>(0);
  const [loopDir, setLoopDir] = useState<0 | 1 | -1>(0);
  const [cutMm, setCutMm] = useState<number | null>(null);
  const [flash, showFlash] = useFlash();
  const phase: S.HTieView['phase'] = cutMm !== null ? 'done' : k >= L.HTIE_THROWS ? 'cut' : stage;
  const throwUp = phase === 'hands' || phase === 'down';
  const prims = useMemo(() => S.htieScene(w, h, g, { k, crossed, throwUp, phase, cutMm }), [w, h, g, k, crossed, throwUp, phase, cutMm]);

  const onStroke = useStable((pts: Pt[]) => {
    if (phase === 'done') return;
    const miss = (label: string, text: string) => {
      showFlash(pts);
      api.penalise(label, text);
    };
    if (phase === 'cut') {
      const tap = L.tapAt(pts, g.mm);
      if (!tap) return api.info('Tap on the ends where you would cut.');
      const v = L.judgeCut(tap, g.knot, g.mm, L.TIE_CUT_MM, 'about 3 mm');
      if (v.kind === 'wrong') return miss('Cut', v.message);
      setCutMm(3);
      return api.finish(S.htieScene(w, h, g, { k, crossed, throwUp: false, phase: 'done', cutMm: 3 }), 'Reef knot tied and cut.');
    }
    if (phase === 'hands') return api.info('Lay the throw flat first: choose which way your hands go.');
    if (phase === 'loop') {
      const v = L.readWraps(pts, g.cross, g.ring, 'the gold ring');
      if (v.kind === 'ignore') return;
      if (v.kind === 'wrong') return miss('Throw', v.message);
      if (v.n > 1) return miss('Throw', 'Just one loop for each throw of a reef knot.');
      const err = L.checkDirection(v.dir, lastDir);
      if (err) return miss('Granny knot', err.message);
      setLoopDir(v.dir);
      setStage('hands');
      return api.praise('Throw made. Now lay it flat: which way do your hands go?');
    }
    const v = L.judgePushDown(pts, g.knot, g.mm);
    if (v.kind === 'ignore') return;
    if (v.kind === 'wrong') return miss(v.message.includes('pulling up') ? 'Pulled up' : 'Push down', v.message);
    const done = k + 1;
    setK(done);
    setLastDir(loopDir);
    setStage('loop');
    api.praise(done === 1 ? 'First throw laid flat. Next throw.' : done === 2 ? 'Reef knot squared. A third throw for security.' : 'Secure. Now cut the ends: tap where you would cut.');
  });

  const onHands = (key: string) => {
    const err = L.judgeHands(key as L.HandMove, k);
    if (err) return api.penalise('Hands', err.message);
    setCrossed(key === 'cross');
    setStage('down');
    api.praise('Now push the throw down onto the tissue with your fingertip.');
  };

  const label =
    phase === 'cut' ? 'cut the ends' : phase === 'done' ? 'done' : `throw ${k + 1} of ${L.HTIE_THROWS} · ${phase === 'loop' ? 'loop round the ring' : phase === 'hands' ? 'lay it flat' : 'push it down'}`;
  return (
    <>
      <Status>
        Hand tie · <Em>{label}</Em>
      </Status>
      <GesturePanel w={w} h={h} prims={prims} flash={flash} onStroke={phase === 'done' ? undefined : onStroke} />
      <ChoiceRow options={HANDS} enabled={phase === 'hands'} onChoose={onHands} />
    </>
  );
});

/* ---------- η tying a vessel ---------- */

const TIP = [
  { key: 'tip', label: 'Ask for the tip up' },
  { key: 'off', label: 'Ask for the clip off' },
];

const VesselTask = React.memo(function VesselTask({ api, w, h }: TaskProps) {
  const g = useMemo(() => L.vesselIn(w, h), [w, h]);
  const [stage, setStage] = useState<'tip' | 'pass' | 'loop' | 'hands' | 'down' | 'release'>('tip');
  const [k, setK] = useState(0);
  const [crossed, setCrossed] = useState(false);
  const [lastDir, setLastDir] = useState<0 | 1 | -1>(0);
  const [loopDir, setLoopDir] = useState<0 | 1 | -1>(0);
  const [open, setOpen] = useState(0);
  const [clipOff, setClipOff] = useState(false);
  const [cutMm, setCutMm] = useState<number | null>(null);
  const [flash, showFlash] = useFlash();
  const phase: S.VesselView['phase'] = cutMm !== null ? 'done' : k >= 3 ? 'cut' : stage;
  const view: S.VesselView = {
    tipUp: stage !== 'tip',
    passed: stage !== 'tip' && stage !== 'pass',
    k,
    crossed,
    throwUp: phase === 'hands' || phase === 'down',
    open: clipOff ? 1 : open,
    clipOff,
    phase,
    cutMm,
  };
  const prims = useMemo(() => S.vesselScene(w, h, g, view), [w, h, g, stage, k, crossed, open, clipOff, cutMm, phase]);

  const onStroke = useStable((pts: Pt[]) => {
    if (phase === 'done') return;
    const miss = (label: string, text: string) => {
      showFlash(pts);
      api.penalise(label, text);
    };
    if (phase === 'tip') return api.info('First, tell your assistant what you need: use the buttons below.');
    if (phase === 'hands') return api.info('Lay the throw flat first: choose which way your hands go.');
    if (phase === 'release') return api.info('Hold the button below to tighten as the clip comes off.');
    if (phase === 'cut') {
      const tap = L.tapAt(pts, g.mm);
      if (!tap) return api.info('Tap on the ends where you would cut.');
      const v = L.judgeCut(tap, g.knot, g.mm, L.TIE_CUT_MM, 'about 3 mm');
      if (v.kind === 'wrong') return miss('Cut', v.message);
      setCutMm(3);
      return api.finish(S.vesselScene(w, h, g, { ...view, throwUp: false, phase: 'done', cutMm: 3 }), 'Vessel tied off.');
    }
    if (phase === 'pass') {
      const v = L.judgePassTie(pts, g);
      if (v.kind === 'ignore') return;
      if (v.kind === 'wrong') return miss('Tie in the wrong place', v.message);
      setStage('loop');
      return api.praise('Tie round the vessel, just beside the jaws. Now the first throw, at the gold ring.');
    }
    if (phase === 'loop') {
      const v = L.readWraps(pts, g.cross, g.ring, 'the gold ring');
      if (v.kind === 'ignore') return;
      if (v.kind === 'wrong') return miss('Throw', v.message);
      if (v.n > 1) return miss('Throw', 'Just one loop for each throw.');
      const err = L.checkDirection(v.dir, lastDir);
      if (err) return miss('Granny knot', err.message);
      setLoopDir(v.dir);
      setStage('hands');
      return api.praise('Throw made. Now lay it flat: which way do your hands go?');
    }
    const v = L.judgePushDown(pts, g.knot, g.mm);
    if (v.kind === 'ignore') return;
    if (v.kind === 'wrong') return miss(v.message.includes('pulling up') ? 'Pulled up' : 'Push down', v.message);
    setLastDir(loopDir);
    if (k === 0) {
      setStage('release');
      return api.info('Now tighten it as your assistant slowly opens the clip: hold, and let go in the green.');
    }
    const done = k + 1;
    setK(done);
    setStage('loop');
    api.praise(done === 2 ? 'Squared. A third throw for security.' : 'Secure. Now cut the ends: tap where you would cut.');
  });

  const onTip = (key: string) => {
    if (key === 'off') return api.penalise('Clip off too soon', 'Not yet – the vessel would bleed. The clip comes off as you tighten the first throw.');
    setStage('pass');
    api.praise('Tip up: now you can see the vessel beside the jaws. Pass the tie round it.');
  };
  const onHands = (key: string) => {
    const err = L.judgeHands(key as L.HandMove, k);
    if (err) return api.penalise('Hands', err.message);
    setCrossed(key === 'cross');
    setStage('down');
    api.praise('Now push the throw down onto the vessel with your fingertip.');
  };
  const onRelease = (level: number) => {
    const t = L.tensionOf(level, L.VESSEL_TENSION);
    if (t !== 'good') {
      setOpen(0);
      return t === 'loose'
        ? api.penalise('Clip off too early', 'Too loose: the vessel bled as the clip came off. Keep tightening as it opens.')
        : api.penalise('Tie too tight', 'Too tight: a tie can cut through a small vessel. Firm, not crushing.');
    }
    setClipOff(true);
    setK(1);
    setStage('loop');
    api.praise('Clip off, and the tie holds. Now square it: the second throw.');
  };

  const label =
    phase === 'tip'
      ? 'get the clip ready'
      : phase === 'pass'
      ? 'pass the tie'
      : phase === 'release'
      ? 'tighten as the clip comes off'
      : phase === 'cut'
      ? 'cut the ends'
      : phase === 'done'
      ? 'done'
      : `throw ${k + 1} of 3 · ${phase === 'loop' ? 'loop round the ring' : phase === 'hands' ? 'lay it flat' : 'push it down'}`;
  return (
    <>
      <Status>
        Tying a vessel · <Em>{label}</Em>
      </Status>
      <GesturePanel w={w} h={h} prims={prims} flash={flash} onStroke={phase === 'done' ? undefined : onStroke} />
      {phase === 'tip' ? (
        <ChoiceRow options={TIP} enabled onChoose={onTip} />
      ) : phase === 'release' ? (
        <HoldMeter zone={L.VESSEL_TENSION} label="Hold to tighten · let go in the green" enabled onLevel={setOpen} onRelease={onRelease} />
      ) : (
        <ChoiceRow options={HANDS} enabled={phase === 'hands'} onChoose={onHands} />
      )}
    </>
  );
});

/* =================================================================== */
/* Choices: kit, sutures and techniques                                  */
/* =================================================================== */

// Instrument pictures: David's photographs (1200 × 496, tips left), a drawing for the scalpel handle.
// null: no picture yet, so the card shows the instrument's name instead.
const IMG: Record<ImageKey, any> = {
  nh: require('./assets/instrument-photos/needle-holder.jpg'),
  gf: require('./assets/instrument-photos/gillies-forceps.jpg'),
  ms: require('./assets/instrument-photos/mayo-scissors-straight.jpg'),
  sc: require('./assets/photos/scalpel-handle-3.jpg'),
  nhl: require('./assets/instrument-photos/needle-holder-long.jpg'),
  mcf: require('./assets/instrument-photos/mcindoe-forceps.jpg'),
  lane: require('./assets/instrument-photos/lanes-forceps.jpg'),
  deb: require('./assets/instrument-photos/debakey-forceps.jpg'),
  mcs: require('./assets/instrument-photos/mcindoe-scissors.jpg'),
  potts: null,
  iris: null,
  bon: require('./assets/instrument-photos/bonney-forceps.jpg'),
  bick: require('./assets/instrument-photos/bickford-forceps.jpg'),
  cmayo: require('./assets/instrument-photos/mayo-scissors-curved.jpg'),
  smayo: require('./assets/instrument-photos/mayo-scissors-small.jpg'),
  nel: require('./assets/instrument-photos/nelson-scissors.jpg'),
  dress: require('./assets/instrument-photos/dressing-scissors.jpg'),
  bab: require('./assets/instrument-photos/babcock-forceps.jpg'),
  ramp: require('./assets/instrument-photos/rampley-forceps.jpg'),
  mosq: require('./assets/instrument-photos/mosquito-curved.jpg'),
  lahey: require('./assets/instrument-photos/lahey-forceps.jpg'),
  moy: require('./assets/instrument-photos/moynihan-forceps.jpg'),
  doyen: require('./assets/instrument-photos/doyen-clamp.jpg'),
  poole: require('./assets/instrument-photos/poole-sucker.jpg'),
};

// One picture in a kit round, full width so the instrument can be recognised. Drawn to scale against the
// longest in the round; once picked, its name appears on it.
function InstrumentCard({ option, width, maxCm, state, showName, onPress }: { option: RoundOption; width: number; maxCm: number; state: CardState; showName?: boolean; onPress: () => void }) {
  const inner = width - 16;
  const fullH = (inner * 620) / 1500; // the drawings are 1500 × 620
  const boxH = Math.round(fullH * 0.86); // trim a little of the white space above and below
  const imgW = inner * Math.min(1, option.lengthCm / maxCm);
  const src = IMG[option.image];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={option.label}
      accessibilityState={{ disabled: state !== 'idle' }}
      style={[cs.pic, { width }, state === 'wrong' && { borderColor: C.red, opacity: 0.6 }, state === 'right' && { borderColor: C.teal }]}
    >
      <View style={[cs.picBox, { width: inner, height: boxH }]}>
        {src ? (
          <Image source={src} style={{ width: imgW, height: (imgW * 620) / 1500, borderRadius: 6 }} resizeMode="contain" />
        ) : (
          <View style={cs.picToCome}>
            <Text style={cs.picToComeName}>{option.label}</Text>
            <Text style={cs.picToComeNote}>drawing to come</Text>
          </View>
        )}
        {showName && state === 'idle' && (
          <View style={cs.picLabel}>
            <Text style={cs.picLabelText}>{option.label}</Text>
          </View>
        )}
        {state !== 'idle' && (
          <View style={[cs.picName, { backgroundColor: state === 'right' ? 'rgba(13,92,84,0.92)' : 'rgba(110,22,28,0.9)' }]}>
            <Text style={cs.picNameText}>{option.label}</Text>
            {state === 'right' ? (
              <View style={[cs.badge, { backgroundColor: C.teal }]}>
                <TickIcon />
              </View>
            ) : (
              <Text style={[cs.wrongTag, { color: '#FFD3D5' }]}>+10 s</Text>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}

function PacketIcon() {
  return (
    <Svg width={34} height={38} viewBox="0 0 34 38">
      <Rect x={3} y={2} width={28} height={34} rx={5} fill={C.locked} stroke={C.lockedBorder} strokeWidth={1.5} />
      <Path d="M9 22a8 8 0 0 1 16 0" stroke={C.goldSoft} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Path d="M25 22c2 3-3 5-6 3s-6 1-7 4" stroke={C.blueSoft} strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

// Small top-down diagrams of each technique: the wound runs across the middle
function TechniqueIcon({ kind }: { kind: TechKind }) {
  const t = C.blueSoft;
  const dot = (x: number, y: number, k: string) => <Circle key={k} cx={x} cy={y} r={2} fill={C.muted} />;
  return (
    <Svg width={64} height={44} viewBox="0 0 64 44">
      <Line x1={6} y1={22} x2={58} y2={22} stroke={C.redSoft} strokeWidth={3} strokeLinecap="round" />
      {kind === 'simple' && (
        <>
          <Path d="M32 10V34M32 10l6 -3" stroke={t} strokeWidth={2} strokeLinecap="round" fill="none" />
          {dot(32, 10, 'a')}
          {dot(32, 34, 'b')}
        </>
      )}
      {kind === 'vertical' && (
        <>
          <Path d="M32 34V40M32 4l6 4M32 13l6 -5" stroke={t} strokeWidth={2} strokeLinecap="round" fill="none" />
          {dot(32, 4, 'a')}
          {dot(32, 13, 'b')}
          {dot(32, 31, 'c')}
          {dot(32, 40, 'd')}
        </>
      )}
      {kind === 'horizontal' && (
        <>
          <Path d="M24 33H40M24 11l8 -5l8 5" stroke={t} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {dot(24, 11, 'a')}
          {dot(40, 11, 'b')}
          {dot(24, 33, 'c')}
          {dot(40, 33, 'd')}
        </>
      )}
      {kind === 'subcuticular' && (
        <Polyline points="8,22 13,18.5 19,25.5 25,18.5 31,25.5 37,18.5 43,25.5 49,18.5 56,22" stroke={t} strokeWidth={1.8} strokeDasharray="3 2" fill="none" />
      )}
      {kind === 'continuous' && <Path d="M12 10L20 34M22 10L30 34M32 10L40 34M42 10L50 34" stroke={t} strokeWidth={2} strokeLinecap="round" fill="none" />}
    </Svg>
  );
}

type CardState = 'idle' | 'wrong' | 'right';

function OptionCard({ label, detail, state, icon, onPress }: { label: string; detail?: string; state: CardState; icon: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}${detail ? `, ${detail}` : ''}`}
      accessibilityState={{ disabled: state !== 'idle' }}
      style={[cs.option, state === 'wrong' && { borderColor: C.red, backgroundColor: C.wrongBg, opacity: 0.6 }, state === 'right' && { borderColor: C.teal, backgroundColor: C.tealDeep }]}
    >
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={cs.optionLabel}>{label}</Text>
        {detail ? <Text style={cs.optionDetail}>{detail}</Text> : null}
      </View>
      {state === 'right' && (
        <View style={[cs.badge, { backgroundColor: C.teal }]}>
          <TickIcon />
        </View>
      )}
      {state === 'wrong' && <Text style={cs.wrongTag}>+10 s</Text>}
    </Pressable>
  );
}

/* =================================================================== */
/* The challenges                                                        */
/* =================================================================== */

export type ChallengeConfig = ChallengeText & { Task: React.ComponentType<TaskProps> };

const TASKS: Record<ChallengeId, React.ComponentType<TaskProps>> = {
  simple: SimpleTask,
  hmattress: HorizontalTask,
  mattress: VerticalTask,
  itie: ITieTask,
  htie: HTieTask,
  subcut: SubcutTask,
  vessel: VesselTask,
  drain: DrainTask,
};

export const CHALLENGES = Object.fromEntries((Object.keys(CHALLENGE_TEXT) as ChallengeId[]).map((id) => [id, { ...CHALLENGE_TEXT[id], Task: TASKS[id] }])) as Record<ChallengeId, ChallengeConfig>;

/* =================================================================== */
/* The engine                                                            */
/* =================================================================== */

type Step = 'brief' | 'kit' | 'suture' | 'technique' | 'task' | 'missed' | 'done';
import { againLabel, CHALLENGE_RULES, limitFor, MedalResult, OutOfTime, RulesNote, TimeLeft } from './challengeRules';
import type { StationId } from './stations';
type Penalty = { label: string; ms: number };

export function SkillChallenge({
  id,
  name,
  config,
  best,
  onClose,
  onFinish,
}: {
  id: StationId; // for the medal
  name: string; // e.g. Simple suture
  config: ChallengeConfig;
  best: number | null;
  onClose: () => void;
  onFinish: (ms: number) => void;
}) {
  const { width, height } = useWindowDimensions();
  const panelW = width - 32;
  const panelH = Math.max(240, Math.min(300, height - 370));
  const rounds = config.kitRounds ?? null;
  const steps: Step[] = useMemo(() => [...(config.kit || config.kitRounds ? ['kit' as Step] : []), ...(config.sutures ? ['suture' as Step] : []), ...(config.techniques ? ['technique' as Step] : []), 'task'], [config]);
  const after = (s: Step): Step => steps[steps.indexOf(s) + 1] ?? 'task';
  const titles: Record<Step, string> = {
    brief: config.goal,
    kit: 'Pick your kit',
    suture: config.sutureTitle ?? 'Choose the suture',
    technique: 'Choose the technique',
    task: config.taskTitle,
    missed: config.goal,
    done: 'Station complete',
  };
  const kitNeeded = (config.kit ?? []).filter((k) => k.correct).length;
  const prompts: Record<Step, string> = {
    brief: '',
    kit: rounds ? rounds[0].prompt : `Tap the ${kitNeeded === 2 ? 'two' : kitNeeded === 3 ? 'three' : kitNeeded} instruments you need.`,
    suture: config.suturePrompt ?? 'Choose the suture for the skin.',
    technique: 'Choose the technique for this wound.',
    task: config.taskStart,
    missed: '',
    done: '',
  };

  const [attempt, setAttempt] = useState(0);
  const order = useMemo(
    () => ({
      kit: shuffle(config.kit ?? []),
      rounds: (config.kitRounds ?? []).map((r) => shuffle(r.options)),
      sutures: shuffle(config.sutures ?? []),
      techniques: shuffle(config.techniques ?? []),
    }),
    [attempt, config]
  );
  const [step, setStep] = useState<Step>('brief');
  const [round, setRound] = useState(0); // which kit round, when the kit is picked one instrument at a time
  const [startAt, setStartAt] = useState(0);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [penalties, setPenalties] = useState<Penalty[]>([]);
  const [picked, setPicked] = useState<string[]>([]); // right answers chosen on this step
  const [tried, setTried] = useState<string[]>([]); // wrong answers already tried on this step
  const [locked, setLocked] = useState(false); // briefly, while moving to the next step
  const [msg, setMsg] = useState<Msg | null>(null);
  const [picture, setPicture] = useState<Prim[] | null>(null); // the finished work, for the results
  const [run, setRun] = useState(0); // a fresh task for each run
  const [bestAtStart, setBestAtStart] = useState<number | null>(best);
  const [tries, setTries] = useState(1); // two tries against the clock, when the stitch-up is timed (challengeRules.tsx)
  const later = useLater();
  const limitMs = limitFor(id, tries);
  const stepRef = useRef<Step>(step);
  stepRef.current = step;
  const stepAt = useRef<Step>('kit'); // where the clock ran out

  const running = step !== 'brief' && step !== 'done' && step !== 'missed';
  useEffect(() => {
    if (!running || endAt) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [running, endAt]);

  const penaltyMs = penalties.reduce((t, p) => t + p.ms, 0);
  const elapsed = startAt ? (endAt ?? now) - startAt : 0;
  const total = elapsed + penaltyMs;
  const left = limitMs === null ? null : limitMs - total;

  // out of time: one more try, or not this time
  useEffect(() => {
    if (!running || endAt || left === null || left > 0) return;
    stepAt.current = step;
    setEndAt(Date.now());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    setStep('missed');
  }, [left, running, endAt]);

  // report the final time once
  const reported = useRef(false);
  useEffect(() => {
    if (step === 'done' && !reported.current) {
      reported.current = true;
      onFinish(total);
    }
  }, [step]);

  const penalise = (label: string, ms: number, text: string) => {
    setPenalties((p) => [...p, { label, ms }]);
    setMsg({ text: `${text} +${ms / 1000} s`, tone: 'bad' });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  };
  const praise = (text: string) => {
    setMsg({ text, tone: 'good' });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  // what the task can do: stable, so the task isn't redrawn on every tick of the clock
  const finishTask = useStable((pic: Prim[], text: string) => {
    if (stepRef.current === 'missed') return;
    setEndAt(Date.now());
    setPicture(pic);
    setMsg({ text, tone: 'good' });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    later(() => setStep('done'), 1100);
  });
  const penaliseMove = useStable((label: string, text: string) => penalise(label, L.PENALTY_MOVE_MS, text));
  const praiseMove = useStable(praise);
  const infoMove = useStable((text: string) => setMsg({ text, tone: 'info' }));
  const api: TaskApi = useMemo(() => ({ penalise: penaliseMove, praise: praiseMove, info: infoMove, finish: finishTask }), []);


  const go = (next: Step) => {
    setTried([]);
    setPicked([]);
    setStep(next);
    setMsg({ text: prompts[next], tone: 'info' });
  };

  const start = (t0 = 1) => {
    reported.current = false;
    setTries(t0);
    setBestAtStart(best);
    const t = Date.now();
    setStartAt(t);
    setNow(t);
    setEndAt(null);
    setPenalties([]);
    setLocked(false);
    setPicture(null);
    setRound(0);
    setRun((r) => r + 1);
    go(steps[0]);
  };

  const tryAgain = () => {
    setAttempt((a) => a + 1);
    setStartAt(0);
    setEndAt(null);
    setPenalties([]);
    setMsg(null);
    setStep('brief');
  };

  const close = () => {
    if (!running || endAt) return onClose();
    Alert.alert('Leave the station?', "Your time won't count.", [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: onClose },
    ]);
  };

  const moveOn = (from: Step) => {
    setLocked(true);
    later(() => {
      setLocked(false);
      if (stepRef.current !== 'missed') go(after(from));
    }, 900);
  };

  const pickKit = (item: KitItem) => {
    if (locked || picked.includes(item.key) || tried.includes(item.key)) return;
    if (!item.correct) {
      setTried((t) => [...t, item.key]);
      return penalise('Wrong instrument', PENALTY_CHOICE_MS, item.why);
    }
    const chosen = [...picked, item.key];
    setPicked(chosen);
    if (chosen.length === kitNeeded) {
      praise('Kit ready.');
      moveOn('kit');
    } else praise(`${item.label}: ${item.why} ${kitNeeded - chosen.length} to go.`);
  };

  // One instrument at a time: a right answer moves on to the next round, then to the next step
  const pickRound = (o: RoundOption) => {
    if (!rounds || locked || picked.includes(o.key) || tried.includes(o.key)) return;
    if (!o.correct) {
      setTried((t) => [...t, o.key]);
      return penalise('Wrong instrument', PENALTY_CHOICE_MS, o.why);
    }
    setPicked([o.key]);
    praise(o.why);
    setLocked(true);
    const next = round + 1;
    later(() => {
      setLocked(false);
      if (stepRef.current === 'missed') return;
      if (next < rounds.length) {
        setRound(next);
        setTried([]);
        setPicked([]);
        setMsg({ text: rounds[next].prompt, tone: 'info' });
      } else go(after('kit'));
    }, 1000);
  };

  const choose = (o: Option, label: string, from: Step) => {
    if (locked || tried.includes(o.key) || picked.includes(o.key)) return;
    if (!o.correct) {
      setTried((t) => [...t, o.key]);
      return penalise(label, PENALTY_CHOICE_MS, o.why);
    }
    setPicked([o.key]);
    praise(o.why);
    moveOn(from);
  };

  const stateOf = (key: string): CardState => (picked.includes(key) ? 'right' : tried.includes(key) ? 'wrong' : 'idle');
  const kitW = (panelW - 12) / 2;
  const briefSteps = steps.map((s) => (s === 'kit' ? 'Pick your kit' : s === 'suture' ? titles.suture : s === 'technique' ? 'Choose the technique' : config.taskLabel));

  // penalties grouped for the results screen
  type Group = { n: number; ms: number };
  const grouped: Record<string, Group> = penalties.reduce((g: Record<string, Group>, p: Penalty) => {
    g[p.label] = { n: (g[p.label]?.n ?? 0) + 1, ms: (g[p.label]?.ms ?? 0) + p.ms };
    return g;
  }, {});
  const newBest = step === 'done' && (bestAtStart === null || total < bestAtStart);
  const Task = config.Task;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={st.header}>
          <Pressable onPress={close} style={st.iconBtn} accessibilityRole="button" accessibilityLabel="Leave the station">
            <CloseIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>TIMED STATION</Text>
            <Text style={st.title} numberOfLines={1} adjustsFontSizeToFit>
              {titles[step as Step]}
            </Text>
          </View>
          {running && left !== null && <TimeLeft leftMs={left} />}
          {step !== 'brief' && step !== 'missed' && left === null && (
            <View style={st.timer} accessibilityLabel={`Time ${formatTime(elapsed)}, plus ${penaltyMs / 1000} seconds of penalties`}>
              <StopwatchIcon size={16} color={C.goldSoft} />
              <View>
                <Text style={st.timerText}>{formatTime(elapsed)}</Text>
                {penaltyMs > 0 && <Text style={st.timerPenalty}>+{penaltyMs / 1000} s</Text>}
              </View>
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
                <SurpriseTitle name={name} spin={attempt === 0} style={st.heroTitle} />
                <Text style={st.small}>{config.tagline}</Text>
              </View>
            </View>
            <View style={st.card}>
              <Text style={st.eyebrow}>THE PATIENT</Text>
              <Text style={st.para}>{config.scenario}</Text>
            </View>
            <View style={st.card}>
              <Text style={st.eyebrow}>YOUR TASK</Text>
              {briefSteps.map((t, i) => (
                <View key={t} style={st.taskRow}>
                  <Text style={st.taskNum}>{i + 1}</Text>
                  <Text style={[st.para, { flex: 1 }]}>{t}</Text>
                </View>
              ))}
              <Text style={[st.small, { marginTop: 6 }]}>
                The clock starts when you tap Start. {steps.length > 1 ? 'Each wrong choice adds 10 seconds, and each ' : 'Each '}
                {config.mistake} adds 5 seconds.
              </Text>
              <RulesNote id={id} />
            </View>
            {best !== null && (
              <Text style={[st.small, { textAlign: 'center' }]}>
                Your best: <Text style={{ color: C.goldSoft, fontWeight: '700' }}>{formatTime(best)}</Text>
              </Text>
            )}
            <GoldButton label="Start" onPress={() => start()} />
          </ScrollView>
        )}

        {step === 'kit' && rounds && (
          <ScrollView contentContainerStyle={st.body}>
            <MsgBar msg={msg} />
            <Text style={st.small}>
              {rounds[round].title} · {round + 1} of {rounds.length}
            </Text>
            <View style={cs.grid}>
              {(order.rounds[round] ?? []).map((o: RoundOption, _i: number, all: RoundOption[]) => (
                <InstrumentCard key={o.key} option={o} width={panelW} maxCm={Math.max(...all.map((x) => x.lengthCm))} state={stateOf(o.key)} showName={rounds[round].showNames} onPress={() => pickRound(o)} />
              ))}
            </View>
          </ScrollView>
        )}

        {step === 'kit' && !rounds && (
          <ScrollView contentContainerStyle={st.body}>
            <MsgBar msg={msg} />
            <Text style={st.small}>
              {picked.length} of {kitNeeded} picked
            </Text>
            <View style={cs.grid}>
              {order.kit.map((k: KitItem) => {
                const s = stateOf(k.key);
                return (
                  <Pressable
                    key={k.key}
                    onPress={() => pickKit(k)}
                    accessibilityRole="button"
                    accessibilityLabel={k.label}
                    style={[cs.kit, { width: kitW }, s === 'wrong' && { borderColor: C.red, opacity: 0.55 }, s === 'right' && { borderColor: C.teal, backgroundColor: C.tealDeep }]}
                  >
                    <Image source={IMG[k.image]} style={{ width: kitW - 18, height: ((kitW - 18) * 620) / 1500, borderRadius: 8 }} resizeMode="contain" />
                    <View style={cs.kitLabelRow}>
                      <Text style={cs.optionLabel}>{k.label}</Text>
                      {s === 'right' && (
                        <View style={[cs.badge, { backgroundColor: C.teal }]}>
                          <TickIcon />
                        </View>
                      )}
                      {s === 'wrong' && <Text style={cs.wrongTag}>+10 s</Text>}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        )}

        {step === 'suture' && (
          <ScrollView contentContainerStyle={st.body}>
            <MsgBar msg={msg} />
            {order.sutures.map((o: Option) => (
              <OptionCard key={o.key} label={o.label} detail={o.detail} state={stateOf(o.key)} icon={<PacketIcon />} onPress={() => choose(o, config.sutureTitle ? 'Wrong tie' : 'Wrong suture', 'suture')} />
            ))}
          </ScrollView>
        )}

        {step === 'technique' && (
          <ScrollView contentContainerStyle={st.body}>
            <MsgBar msg={msg} />
            {order.techniques.map((o: Option & { kind: TechKind }) => (
              <OptionCard key={o.key} label={o.label} state={stateOf(o.key)} icon={<TechniqueIcon kind={o.kind} />} onPress={() => choose(o, 'Wrong technique', 'technique')} />
            ))}
          </ScrollView>
        )}

        {step === 'task' && (
          <View style={st.body}>
            <MsgBar msg={msg} />
            <Task key={run} api={api} w={panelW} h={panelH} />
          </View>
        )}

        {step === 'missed' && (
          <ScrollView>
            <OutOfTime
              id={id}
              tries={tries}
              progress={`Reached: ${titles[stepAt.current as Step]}`}
              tip="Know your kit and your suture before you start: the choices are where the seconds go."
              onRetry={() => {
                setAttempt((a) => a + 1);
                start(2);
              }}
              onLeave={onClose}
            />
          </ScrollView>
        )}

        {step === 'done' && (
          <ScrollView contentContainerStyle={st.body}>
            <View style={st.result}>
              <Text style={[st.eyebrow, { color: C.goldSoft }]}>YOUR TIME</Text>
              <Text style={st.resultTime}>{formatTime(total)}</Text>
              <Text style={st.small}>{penaltyMs > 0 ? `Including +${penaltyMs / 1000} s of penalties` : 'No penalties: a clean run'}</Text>
              {newBest ? <Text style={st.bestTag}>New personal best!</Text> : bestAtStart !== null ? <Text style={st.small}>Your best: {formatTime(bestAtStart)}</Text> : null}
            </View>
            <MedalResult id={id} ms={total} before={bestAtStart} />
            {Object.keys(grouped).length > 0 && (
              <View style={st.card}>
                <Text style={st.eyebrow}>PENALTIES</Text>
                {(Object.entries(grouped) as [string, Group][]).map(([label, g]) => (
                  <View key={label} style={st.penRow}>
                    <Text style={[st.para, { flex: 1 }]}>
                      {label}
                      {g.n > 1 ? ` ×${g.n}` : ''}
                    </Text>
                    <Text style={[st.para, { color: C.redSoft, fontWeight: '700' }]}>+{g.ms / 1000} s</Text>
                  </View>
                ))}
              </View>
            )}
            {picture && <Scene w={panelW} h={panelH} prims={picture} />}
            <Text style={[st.small, { textAlign: 'center' }]}>Challenges turn up at random, so you never know which one is next.</Text>
            <GoldButton label={againLabel(id, total, bestAtStart)} onPress={tryAgain} />
            <GoldButton label="Done" onPress={onClose} outline />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const cs = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kit: { padding: 8, gap: 8, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border, alignItems: 'center' },
  kitLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 24 },
  pic: { padding: 8, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  picBox: { borderRadius: 8, backgroundColor: '#758491', // the drape colour in David's photos
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  picLabel: { position: 'absolute', top: 6, left: 6, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.92)' },
  picLabelText: { fontSize: 13, fontWeight: '700', color: '#1E2A36' },
  picName: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 5, paddingHorizontal: 10 },
  picNameText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  picToCome: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#B8C4CF', borderRadius: 8, margin: 4, padding: 4 },
  picToComeName: { color: '#33475B', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  picToComeNote: { color: '#7D8A97', fontSize: 11, marginTop: 2 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: 64, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  optionLabel: { color: C.text, fontSize: 15, fontWeight: '700' },
  optionDetail: { color: C.muted, fontSize: 13, marginTop: 2 },
  badge: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  wrongTag: { color: C.redSoft, fontSize: 13, fontWeight: '700' },
  meter: { gap: 6, padding: 10, borderRadius: 14, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  meterTrack: { height: 16, borderRadius: 8, backgroundColor: C.locked, overflow: 'hidden' },
  meterZone: { position: 'absolute', top: 0, bottom: 0, backgroundColor: 'rgba(61,214,198,0.28)', borderLeftWidth: 2, borderRightWidth: 2, borderColor: C.teal },
  meterFill: { position: 'absolute', left: 0, top: 3, bottom: 3, borderRadius: 5 },
  meterLabel: { color: C.text, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  choice: { flex: 1, minHeight: 50, borderRadius: 14, borderWidth: 1.5, borderColor: C.blue, backgroundColor: C.blueDeep, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  choiceText: { color: C.text, fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
});
