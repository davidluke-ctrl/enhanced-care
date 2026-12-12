import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Animated,
  Easing,
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEvent, useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { createCertificate, shareCertificateFile } from './certificate';
import { PAYWALL_ON, PRODUCTS, COURSE_DISCOUNT, buyUnlock, restoreUnlock } from './unlock';
import type { UnlockProduct } from './unlock';
import { C } from './theme';
import { CHALLENGE_POOL, pickChallenge, STATION_IDS, STATION_NAMES, StopwatchIcon } from './stations';
import { COOL_OFF_MS, isChampion, MedalCollection, medalCount, onBench } from './challengeRules';
import { formatTime as formatChallengeTime } from './stationLogic';
import { CHALLENGES, SkillChallenge } from './challenges';
import type { StationId } from './stations';
import { ScrubLadderStation } from './scrubStation';
import { SURGEON_BY_ID, SURGEON_IDS, SURGEONS } from './surgeons';
import type { SurgeonId } from './surgeons';
import { CoinCollection, PurseIcon, SurgeonCard, SurgeonPeek } from './surgeonCards';
import type { CardOpen } from './surgeonCards';
import { loadSaved, saveProgress } from './progress';
import { SurgeonMatchChallenge } from './surgeonMatch';
import { SutureLadderStation } from './sutureLadder';
import { PacketChallenge } from './packetChallenge';
import { MissingChallenge } from './missingChallenge';
import { PairsChallenge } from './pairsChallenge';
import { DailyCard, DailyInstrument } from './dailyInstrument';
import { dayNumber, freshDay, NO_STATS } from './dailyLogic';
import type { DailyState, DailyStats } from './dailyLogic';
import { SteadyHands } from './steadyHands';
import { markSeen, nextToMeet, peekNow, pickRound } from './surgeonLogic';
import { TechniqueAnimation } from './TechniqueAnimation';
import { SpokeStage } from './spokeSwitch';
import type { SpokeInfo } from './spokeSwitch';
import { RAD_FIRST } from './radiology';
import { GI_COURSE_URL, GI_FIRST, GI_RELEASE, GI_SPOKE, GI_SPOKE_ON, giOpenInPreview } from './gi';
import { DCS_FIRST, DCS_SPOKE } from './dcs';
import { BLOOD_FIRST, BLOOD_SPOKE, RTX_FIRST, RTX_SPOKE } from './traumaSpokes';
import { EC_SPOKES, ecFirst, ecSpokeOf } from './enhancedCare';
import { InjuryGame } from './injuryGame';
import { APP_LOGO, APP_LOGO_ASPECT, APP_NAME, APP_NAME_SHORT, FEEDBACK_EMAIL, MADE_BY } from './appConfig';

// This app shows the trauma spokes: Damage control surgery in the middle of the cog, Blood products and Radiology in trauma
// either side (David, 5 Dec). The Chase Surgical spokes stay in the code, switched off.
const DCS_ONLY = true;
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import {
  BLUE_BRANCH,
  BLUE_FIRST,
  GREEK,
  ISCP_URL,
  MAILING_LIST_URL,
  FEEDBACK_URL,
  PRIVACY_URL,
  LADDER,
  PASS_MARK,
  PATH,
  PERFECT_BONUS,
  SKILL_BLADES,
  RED_BRANCH,
  ROMAN,
  TOTAL_SKILLS,
  SKILLS,
  TRUNK,
  WEBSITE_URL,
  mediaOf,
  skillMark,
  trackName,
  watchedPhrase,
  Block,
  LessonBlock,
  Skill,
} from './content';

/* ---------- Colours ---------- */

/* ---------- Ranks ---------- */
function rankIndex(blades: number) {
  let i = 0;
  LADDER.forEach((r, idx) => {
    if (blades >= r.at) i = idx;
  });
  return i;
}

// "a" or "an": abbreviations go by the letter's sound (an FY1, an ST3, a CT1), words by their first letter.
function article(name: string) {
  if (/^[A-Z]{2}\d/.test(name)) return /^[AEFHILMNORSX]/.test(name) ? 'an' : 'a';
  return /^[AEIOU]/i.test(name) ? 'an' : 'a';
}

/* ---------- Icons ---------- */
type IconProps = { size?: number; color?: string };

const ScalpelIcon = ({ size = 26, color = C.muted }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 21 L10.5 13.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    <Path d="M10.5 13.5 C14 9 17 5.5 21 3 C20.5 8 17 12.5 12.5 15.5 Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
  </Svg>
);

const LockIcon = ({ size = 12, color = '#C9D6E2' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={5} y={10.5} width={14} height={10} rx={2} fill={color} />
    <Path d="M8 10.5 V7.5 A4 4 0 0 1 16 7.5 V10.5" fill="none" stroke={color} strokeWidth={2.4} />
  </Svg>
);

const OpenLockIcon = ({ size = 64 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={4.5} y={11} width={15} height={10} rx={2.2} fill={C.teal} fillOpacity={0.2} stroke={C.tealSoft} strokeWidth={1.8} />
    <Path d="M8 11 V7.5 A4 4 0 0 1 15.6 5.8" stroke={C.tealSoft} strokeWidth={1.8} strokeLinecap="round" />
    <Circle cx={12} cy={15.5} r={1.3} fill={C.tealSoft} />
    <Path d="M12 16.8 V18.4" stroke={C.tealSoft} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

const RankIcon = ({ size = 20, color = C.gold }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M5 10 L12 5 L19 10" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M5 15 L12 10 L19 15" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M5 20 L12 15 L19 20" stroke={color} strokeOpacity={0.35} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const BladeIcon = ({ size = 22, solid = false }: IconProps & { solid?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 21 C6 13 12 6 20.5 3 C21.5 8 17 14 9 17 Z" fill={C.teal} fillOpacity={solid ? 0.7 : 0.25} stroke={C.teal} strokeWidth={1.6} strokeLinejoin="round" />
    <Path d="M10 13.5 L13.5 10" stroke={C.tealSoft} strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);

const StampIcon = ({ size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={9} stroke="#5A4612" strokeWidth={1.2} strokeDasharray="2 1.6" />
    <Path d="M7.5 12.3 L10.6 15.2 L16.5 9" stroke="#2A2004" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const CheckIcon = ({ size = 16, color = C.bg }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M5 12.5 L10 17 L19 7.5" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const ChevronRight = ({ size = 20, color = C.muted }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 5 L16 12 L9 19" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

const BackIcon = ({ size = 20, color = C.text }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M15 5 L8 12 L15 19" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const CloseIcon = ({ size = 18, color = C.text }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 6 L18 18 M18 6 L6 18" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);

const PlayIcon = ({ size = 26, color = C.blueSoft }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M8 5 L19 12 L8 19 Z" fill={color} />
  </Svg>
);

const PauseIcon = ({ size = 26, color = C.blueSoft }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={6} y={5} width={4} height={14} rx={1} fill={color} />
    <Rect x={14} y={5} width={4} height={14} rx={1} fill={color} />
  </Svg>
);

const ReplayIcon = ({ size = 26, color = C.tealSoft }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 12 A8 8 0 1 0 6.5 6.2" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    <Path d="M4 4 V9 H9" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const TabHome = ({ color }: { color: string }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M3 11 L12 3.5 L21 11 V20 A1.5 1.5 0 0 1 19.5 21.5 H15 V15 H9 V21.5 H4.5 A1.5 1.5 0 0 1 3 20 Z" fill={color} />
  </Svg>
);
const TabLogbook = ({ color }: { color: string }) => (
  <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
    <Rect x={5} y={4} width={14} height={17.5} rx={2} stroke={color} strokeWidth={1.9} />
    <Rect x={9} y={2.5} width={6} height={3.5} rx={1} stroke={color} strokeWidth={1.9} fill="#0A1420" />
    <Path d="M8.5 10.5 L10 12 L12.5 9.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M14 11 H15.5 M8.5 16 H15.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
  </Svg>
);
const TabRanks = ({ color }: { color: string }) => (
  <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
    <Path d="M5 9 L12 4 L19 9" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M5 14 L12 9 L19 14" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M5 19 L12 14 L19 19" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
const TabLibrary = ({ color }: { color: string }) => (
  <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
    <Path d="M12 6.5 C10 5 7 4.5 3.5 5 V19 C7 18.5 10 19 12 20.5 C14 19 17 18.5 20.5 19 V5 C17 4.5 14 5 12 6.5 Z" stroke={color} strokeWidth={1.9} strokeLinejoin="round" />
    <Path d="M12 6.5 V20.5" stroke={color} strokeWidth={1.9} />
  </Svg>
);
const TabAccount = ({ color }: { color: string }) => (
  <Svg width={23} height={23} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={1.9} />
    <Path d="M4 21 C4.8 16.5 8 14.3 12 14.3 C16 14.3 19.2 16.5 20 21" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
  </Svg>
);

const TabPurse = ({ color }: { color: string }) => <PurseIcon outline size={24} color={color} />;

// Bottom tabs – Home, Logbook and Purse (the surgeon coins); Profile opens the About panel
type Tab = 'home' | 'logbook' | 'purse';

function TabBar({ active, onSelect, onOpenAbout }: { active: Tab; onSelect: (tab: Tab) => void; onOpenAbout: () => void }) {
  const tabs: { label: string; Icon: React.ComponentType<{ color: string }>; tab?: Tab }[] = DCS_ONLY ? [
    // Damage control app, demo version: just Home and About (Logbook comes back with the 12-month certificate)
    { label: 'Home', Icon: TabHome, tab: 'home' },
    { label: 'About', Icon: TabAccount },
  ] : [
    { label: 'Home', Icon: TabHome, tab: 'home' },
    { label: 'Logbook', Icon: TabLogbook, tab: 'logbook' },
    { label: 'Purse', Icon: TabPurse, tab: 'purse' },
    // Ranks and Library are hidden until there's content for them (David, 20 Nov)
    { label: 'Profile', Icon: TabAccount },
  ];
  return (
    <SafeAreaView edges={['bottom']} style={s.tabBar}>
      <View style={s.tabRow}>
        {tabs.map(({ label, Icon, tab }) => {
          const isActive = tab === active;
          const color = isActive ? C.blue : '#8DA2B5';
          const onPress = isActive
            ? undefined
            : tab
            ? () => {
                Haptics.selectionAsync().catch(() => {});
                onSelect(tab);
              }
            : label === 'Profile' || label === 'About'
            ? onOpenAbout
            : () => Alert.alert(label, 'This section is coming soon.');
          return (
            <Pressable
              key={label}
              style={s.tab}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: isActive }}
              onPress={onPress}
            >
              <Icon color={color} />
              <Text style={[s.tabLabel, { color, fontWeight: isActive ? '700' : '500' }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const DashedLine = ({ x, color, top = 0, bottom = 0 }: { x: number; color: string; top?: number; bottom?: number }) => (
  <View pointerEvents="none" style={{ position: 'absolute', left: x - 1, top, bottom, width: 2 }}>
    <Svg width={2} height="100%">
      <Line x1={1} y1={0} x2={1} y2="100%" stroke={color} strokeWidth={2} strokeDasharray="5 5" />
    </Svg>
  </View>
);

/* ---------- Shared bits ---------- */
function PrimaryButton({
  label,
  onPress,
  disabled,
  color = C.blue,
  textColor = C.ink,
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  color?: string;
  textColor?: string;
}) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={[s.primaryBtn, { backgroundColor: disabled ? C.locked : color, borderColor: disabled ? C.lockedBorder : color }]}
    >
      {disabled && <LockIcon size={14} color={C.muted} />}
      <Text style={[s.primaryBtnText, { color: disabled ? C.muted : textColor }]}>{label}</Text>
    </Pressable>
  );
}

function TextButton({ label, onPress, color = C.blueSoft }: { label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={s.textBtn}>
      <Text style={[s.textBtnText, { color }]}>{label}</Text>
    </Pressable>
  );
}

function formatTime(sec: number) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const ss = Math.floor(sec % 60);
  return `${m}:${ss < 10 ? '0' : ''}${ss}`;
}

// Open a web page in a pop-up browser inside the app, so users don't lose their place
function openLink(url: string) {
  WebBrowser.openBrowserAsync(url).catch(() => Alert.alert('Could not open link', url));
}

const ExternalIcon = ({ size = 14, color = C.blueSoft }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M14 4 H20 V10 M20 4 L11 13" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M18 14 V19 A1 1 0 0 1 17 20 H5 A1 1 0 0 1 4 19 V7 A1 1 0 0 1 5 6 H10" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);

const CertificateIcon = ({ size = 24, color = C.goldSoft }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={3} y={4} width={18} height={13} rx={2} stroke={color} strokeWidth={1.8} />
    <Path d="M7 8.5 H17 M7 12 H13" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    <Circle cx={16.5} cy={16.5} r={3} fill={C.goldDeep} stroke={color} strokeWidth={1.8} />
    <Path d="M15 19 L14.5 22 L16.5 21 L18.5 22 L18 19" stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
  </Svg>
);

// "Take it further" – points to Chase Surgical courses and practice kits
function TakeFurtherCard() {
  return (
    <Pressable onPress={() => openLink(WEBSITE_URL)} accessibilityRole="link" style={s.furtherCard}>
      <Image source={require('./assets/logo.png')} style={{ width: 22, height: 37 }} resizeMode="contain" />
      <View style={{ flex: 1 }}>
        <Text style={[s.eyebrow, { color: '#F6CFD1' }]}>TAKE IT FURTHER</Text>
        <Text style={s.furtherTitle}>Practise hands-on</Text>
        <Text style={s.furtherText}>Chase Surgical courses and practice kits</Text>
      </View>
      <ExternalIcon size={18} color="#F6CFD1" />
    </Pressable>
  );
}

// Secret "About" panel – opened by tapping the stag in the header (or the Profile tab)
function AboutModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  if (DCS_ONLY) return <DcsAboutModal visible={visible} onClose={onClose} />;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.sheetBackdrop} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={s.sheet} onPress={() => {}}>
          <Image source={require('./assets/logo-large.png')} style={{ width: 64, height: 107 }} resizeMode="contain" />
          <Text style={[s.openingWordmark, { fontSize: 16, letterSpacing: 5, marginTop: 14 }]}>CHASE SURGICAL</Text>
          <Text style={[s.resultText, { marginTop: 10 }]}>
            Hands-on surgical skills courses and practice kits, so you can turn what you learn here into real skill.
          </Text>
          <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 20 }}>
            <PrimaryButton label="Courses and practice kits" onPress={() => openLink(WEBSITE_URL)} />
            <Pressable
              onPress={() => (MAILING_LIST_URL ? openLink(MAILING_LIST_URL) : Alert.alert('Coming soon', 'Sign-up for news of courses and new skills opens soon.'))}
              accessibilityRole="link"
              style={s.linkRow}
            >
              <View style={{ flex: 1 }}>
                <Text style={s.linkRowTitle}>Join our mailing list</Text>
                <Text style={s.tileSmall}>News of courses and new skills, now and then</Text>
              </View>
              <ExternalIcon />
            </Pressable>
            <Pressable onPress={() => openLink(FEEDBACK_URL)} accessibilityRole="link" style={s.linkRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.linkRowTitle}>Send feedback</Text>
                <Text style={s.tileSmall}>Tell us what works, what's broken and what to add</Text>
              </View>
              <ExternalIcon />
            </Pressable>
            <Pressable onPress={() => openLink(ISCP_URL)} accessibilityRole="link" style={s.linkRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.linkRowTitle}>ISCP</Text>
                <Text style={s.tileSmall}>Intercollegiate Surgical Curriculum Programme</Text>
              </View>
              <ExternalIcon />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextButton label="Privacy policy" onPress={() => openLink(PRIVACY_URL)} color={C.muted} />
            <TextButton label="Close" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// About panel for the Damage control app (tap the logo in the header, or the About tab)
function DcsAboutModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.sheetBackdrop} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={s.sheet} onPress={() => {}}>
          <Image source={APP_LOGO} style={{ width: 150, height: 150 / APP_LOGO_ASPECT }} resizeMode="contain" accessibilityLabel={`${APP_NAME} logo`} />
          <Text style={[s.openingWordmark, { fontSize: 16, letterSpacing: 4, marginTop: 14, textAlign: 'center' }]}>{APP_NAME.toUpperCase()}</Text>
          <Text style={[s.resultText, { marginTop: 10 }]}>
            The SSCU Enhanced Care Course for nurses in the Surgical Special Care Unit: every competency in the framework, with reading, a summary and a short quiz, ready to talk through with your assessor.
          </Text>
          <View style={[s.linkRow, { alignSelf: 'stretch', marginTop: 16, borderColor: '#663030' }]}>
            <View style={{ flex: 1 }}>
              <Text style={s.linkRowTitle}>Draft outline</Text>
              <Text style={s.tileSmall}>An outline version. The summaries and quizzes are drafts, not yet checked by the SSCU education team: always follow Trust policy and guidelines.</Text>
            </View>
          </View>
          <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 10 }}>
            <Pressable onPress={() => Linking.openURL(`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(APP_NAME + ' feedback')}`).catch(() => Alert.alert('Send feedback', `Email ${FEEDBACK_EMAIL}`))} accessibilityRole="link" style={s.linkRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.linkRowTitle}>Send feedback</Text>
                <Text style={s.tileSmall}>Tell us what works, what's wrong and what to add</Text>
              </View>
              <ExternalIcon />
            </Pressable>
          </View>
          <Text style={[s.tileSmall, { marginTop: 14 }]}>{MADE_BY}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextButton label="Privacy policy" onPress={() => openLink(PRIVACY_URL)} color={C.muted} />
            <TextButton label="Close" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// The paywall: one payment through the App Store unlocks both branches for good (unlock.ts)
function PaywallModal({
  visible,
  which,
  unlocked,
  giOpen,
  onUnlocked,
  onClose,
}: {
  visible: boolean;
  which: 'basic' | 'gi'; // which spoke the screen is selling
  unlocked: boolean; // Basic skills branches open
  giOpen: boolean; // Open GI surgery open
  onUnlocked: (what: UnlockProduct[]) => void;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const gi = which === 'gi';
  const have = gi ? giOpen : unlocked;
  const otherHave = gi ? unlocked : giOpen;
  const offerBoth = GI_SPOKE_ON && !have && !otherHave; // both spokes for £7.99, only if neither is bought yet
  const buy = async (product: UnlockProduct) => {
    setBusy(true);
    const ok = await buyUnlock(product).catch(() => false);
    setBusy(false);
    if (!ok) return;
    onUnlocked(product === 'both' ? ['basic', 'gi'] : [product]);
    onClose();
    const what = product === 'both' ? 'Both spokes are' : gi ? 'Open GI surgery is' : 'Every red and blue skill is';
    Alert.alert('Unlocked', PAYWALL_ON ? `${what} now open. Enjoy!` : 'Preview only: no money was taken. The real purchase goes through the App Store.');
  };
  const restore = async () => {
    setBusy(true);
    const found = await restoreUnlock().catch(() => [] as UnlockProduct[]);
    setBusy(false);
    if (found.length) {
      onUnlocked(found.includes('both') ? ['basic', 'gi'] : found);
      onClose();
      Alert.alert('Purchase restored', 'Your unlocked skills are open again.');
    } else Alert.alert('Nothing to restore', 'No earlier purchase was found for this Apple ID.');
  };
  const row = (color: string, title: string, sub: string) => (
    <View style={[s.linkRow, { alignSelf: 'stretch' }]}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
      <View style={{ flex: 1 }}>
        <Text style={s.linkRowTitle}>{title}</Text>
        <Text style={s.tileSmall}>{sub}</Text>
      </View>
    </View>
  );
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.sheetBackdrop} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={s.sheet} onPress={() => {}}>
          <Image source={require('./assets/logo-large.png')} style={{ width: 54, height: 90 }} resizeMode="contain" />
          <Text style={[s.eyebrow, { color: C.gold, marginTop: 14, letterSpacing: 2.4 }]}>{gi ? 'OPEN GI SURGERY' : 'THE BRANCHES'}</Text>
          <Text style={[s.resultTitle, { marginTop: 6 }]}>{gi ? 'Unlock Open GI surgery' : 'Unlock the red and blue branches'}</Text>
          <Text style={[s.resultText, { marginTop: 8 }]}>{gi ? 'One payment opens skills 2 to 5, for good. No subscription.' : 'One payment opens every skill on both branches, for good. No subscription.'}</Text>
          <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 16 }}>
            {gi ? (
              <>
                {row('#FF9F7A', 'Laparotomy, patch repair, anastomosis, appendicectomy', 'Step-by-step reading, videos, animations and quizzes')}
                {row(C.gold, 'Doing the Open GI Surgery course?', 'Your course code will unlock these skills free')}
              </>
            ) : (
              <>
                {row(C.red, 'Suturing and tying skills', `${RED_BRANCH.length} skills, from the instrument tie to securing a drain`)}
                {row(C.blue, 'Additional equipment & procedures', `${BLUE_BRANCH.length} skills: instrument set, diathermy, haemostasis, staplers`)}
                {row(C.gold, `${COURSE_DISCOUNT} off our hands-on course`, 'Practise for real with a kit and feedback on your videos')}
              </>
            )}
          </View>
          <View style={{ alignSelf: 'stretch', marginTop: 18, gap: 8 }}>
            {have ? (
              <PrimaryButton label="Already unlocked" disabled />
            ) : (
              <PrimaryButton label={busy ? 'One moment…' : `Unlock for ${PRODUCTS[which].price}`} onPress={busy ? undefined : () => buy(which)} color={C.gold} textColor="#2A2004" />
            )}
            {offerBoth && <PrimaryButton label={`Both spokes for ${PRODUCTS.both.price}`} onPress={busy ? undefined : () => buy('both')} color="#1E3A5F" textColor={C.text} />}
          </View>
          {gi && !have && (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextButton label="I have a course code" onPress={() => Alert.alert('Course codes', 'Coming soon: enter the code from your course booking to unlock these skills.')} />
              <TextButton label="About the course" onPress={() => openLink(GI_COURSE_URL)} />
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextButton label="Restore purchases" onPress={restore} />
            <TextButton label="Not now" onPress={onClose} color={C.muted} />
          </View>
          <Text style={[s.tileSmall, { textAlign: 'center' }]}>A one-off payment through the App Store.</Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// Asks for the trainee's name the first time they make a certificate
function NameModal({
  visible,
  initial,
  onSave,
  onCancel,
  saveLabel = 'Make my certificate',
}: {
  visible: boolean;
  initial: string;
  onSave: (name: string) => void;
  onCancel: () => void;
  saveLabel?: string;
}) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    if (visible) setValue(initial);
  }, [visible]);
  const trimmed = value.trim();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.sheetBackdrop}>
        <View style={s.sheet}>
          <CertificateIcon size={36} />
          <Text style={[s.resultTitle, { fontSize: 20, marginTop: 12 }]}>Name for your certificate</Text>
          <Text style={[s.resultText, { marginTop: 6 }]}>As you'd like it to appear, e.g. Dr Alex Smith</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder="Your full name"
            placeholderTextColor="#6E8498"
            autoFocus
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={() => trimmed && onSave(trimmed)}
            accessibilityLabel="Your full name"
            style={s.nameInput}
          />
          <View style={{ alignSelf: 'stretch', gap: 4, marginTop: 14 }}>
            <PrimaryButton label={saveLabel} disabled={!trimmed} onPress={() => onSave(trimmed)} />
            <TextButton label="Cancel" onPress={onCancel} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ================================================================ */
/* HOME                                                             */
/* ================================================================ */
type Status = 'done' | 'active' | 'locked';

function TrunkNode({ status }: { status: Status }) {
  if (status === 'done') {
    return (
      <View style={[s.node, s.nodeDone]}>
        <ScalpelIcon size={28} color={C.tealSoft} />
        <View style={s.stamp}>
          <StampIcon />
        </View>
      </View>
    );
  }
  if (status === 'active') {
    return (
      <View style={[s.node, s.nodeActive]}>
        <ScalpelIcon size={28} color={C.blueSoft} />
      </View>
    );
  }
  return (
    <View style={[s.node, s.nodeLocked]}>
      <ScalpelIcon size={26} color="#6E8498" />
      <View style={s.lockBadge}>
        <LockIcon size={11} />
      </View>
    </View>
  );
}

// The mystery stopwatch: a gold badge on a node of the tree that gently pulses. Tap it for a surprise challenge.
function MysteryStopwatch({ small, onPress }: { small?: boolean; onPress: () => void }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] });
  // a gold ring that swells out and fades with each beat, so it catches the eye
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] });
  const box = small ? s.stationBadgeSmall : null;
  return (
    <View style={[s.stationBadge, box, { backgroundColor: 'transparent', borderWidth: 0 }]} pointerEvents="box-none">
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.stationRing, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]} />
      <Animated.View style={[StyleSheet.absoluteFill, s.stationDisc, { transform: [{ scale }] }]}>
        <Pressable onPress={onPress} hitSlop={12} accessibilityRole="button" accessibilityLabel="Hidden stopwatch: a surprise challenge" style={s.badgeTap}>
          <StopwatchIcon size={small ? 19 : 22} color="#2A2004" />
        </Pressable>
      </Animated.View>
    </View>
  );
}

// The spokes round the cog, in order: the middle tooth shows the one you're on
// (Open GI surgery shows in Expo Go only until David says it's ready: GI_SPOKE_ON in gi.ts)
// Basic skills sits in the middle at the start, radiology on its left and Open GI surgery on its right (David, 29 Nov),
// so the array runs GI, Basic skills, radiology (the next spoke in the array shows on the left-hand tooth).
// SSCU Enhanced Care (12 Dec 2026): the six sections of the competency framework, in order (enhancedCare.ts).
// ERAS shows first; the next spoke in the array shows on the left-hand tooth.
const SPOKES: SpokeInfo[] = DCS_ONLY ? EC_SPOKES.map((sp) => ({ name: sp.name, color: sp.color, mark: sp.mark })) : [
  ...(GI_SPOKE_ON ? [{ name: 'Open GI surgery', color: '#FF9F7A', mark: 'bowel' as const }] : []),
  { name: 'Basic skills', color: '#8CC8FF', mark: 'scalpel' },
  { name: 'Surgical radiology', color: '#A98BFF', mark: 'radiation' },
];
const spokeAt = (name: string) => SPOKES.findIndex((sp) => sp.name === name);
const BASIC_SPOKE = DCS_ONLY ? 0 : spokeAt('Basic skills'); // the spoke shown first
const RADIOLOGY_SPOKE = ['Plain X-rays', 'CT 1: Perforated viscus', 'CT 2: Large bowel obstruction', 'CT 3: Small bowel obstruction', 'CT 4: Pseudo-obstruction'];

// One spoke's list of skills: a numbered column, each opening once the one before is signed off
type SpokeLook = {
  title: string; // shown in the top box
  titles: string[];
  first: number; // the first skill's number (101 radiology, 201 GI)
  branch: 'rad' | 'gi' | 'dcs' | 'blood' | 'rtx' | 'ec';
  eyebrow?: string; // over the title (default: the basic skills programme)
  badge?: string; // the bold words under the progress bar (default: New spoke)
  color: string; // the spoke's colour
  deep: string; // dark fill for the open skill's circle
  border: string; // card and box border
  line: string; // the dashed line down the column
  light: string; // text on the colour
  tag: string; // the line under the progress bar
  soon: string; // the message for a skill still to be written
  openLabel: string; // under an open skill's title
};
const RAD_LOOK: SpokeLook = {
  title: 'Surgical Radiology', titles: RADIOLOGY_SPOKE, first: RAD_FIRST, branch: 'rad',
  color: '#A98BFF', deep: '#231A45', border: '#3A2F66', line: '#4A3D80', light: '#D9CCFF',
  tag: 'Plain X-rays sample ready, more cases coming soon', soon: 'Radiology cases are being written. Coming soon.', openLabel: 'Sample skill: tap to open',
};
const GI_LOOK: SpokeLook = {
  title: 'Open GI Surgery', titles: GI_SPOKE, first: GI_FIRST, branch: 'gi',
  color: '#FF9F7A', deep: '#3D2016', border: '#66392A', line: '#80493A', light: '#FFD3C2',
  tag: __DEV__ ? 'Draft outline: videos and animations to come' : 'More skills coming soon', soon: 'This skill is coming soon, alongside our Open GI Surgery course.', openLabel: __DEV__ ? 'Draft: tap to open' : 'Tap to open',
};
const DCS_LOOK: SpokeLook = {
  title: 'Damage Control Surgery', titles: DCS_SPOKE, first: DCS_FIRST, branch: 'dcs', eyebrow: 'TRAUMA SURGERY PROGRAMME', badge: 'Renew every 12 months',
  color: '#FF7A7A', deep: '#3D1616', border: '#663030', line: '#803A3A', light: '#FFCACA',
  tag: 'Draft for discussion: not yet approved clinical guidance', soon: 'This skill is coming soon.', openLabel: 'Tap to open',
};
const BLOOD_LOOK: SpokeLook = {
  title: 'Blood Products in Trauma', titles: BLOOD_SPOKE, first: BLOOD_FIRST, branch: 'blood', eyebrow: 'TRAUMA SURGERY PROGRAMME', badge: 'Preview',
  color: '#E0607E', deep: '#3D1622', border: '#66303F', line: '#803A4C', light: '#FFC4D2',
  tag: 'One sample skill; more to come', soon: 'This skill is coming soon.', openLabel: 'Tap to open',
};
const RTX_LOOK: SpokeLook = {
  title: 'Radiology in Trauma', titles: RTX_SPOKE, first: RTX_FIRST, branch: 'rtx', eyebrow: 'TRAUMA SURGERY PROGRAMME', badge: 'Preview',
  color: '#A98BFF', deep: '#241A45', border: '#3E3070', line: '#4D3A8A', light: '#D9CCFF',
  tag: 'One sample skill; more to come', soon: 'This skill is coming soon.', openLabel: 'Tap to open',
};
// The Enhanced Care spokes' looks, one per framework section
const EC_LOOKS: SpokeLook[] = EC_SPOKES.map((sp, i) => ({
  title: sp.title, titles: sp.skills.map((sk) => sk.title), first: ecFirst(i), branch: 'ec', eyebrow: `SSCU ENHANCED CARE · SECTION ${i + 1}`, badge: 'Draft outline',
  color: sp.color, deep: sp.deep, border: sp.border, line: sp.line, light: sp.light,
  tag: 'Teaching notes and videos to come', soon: 'This competency is coming soon.', openLabel: 'Tap to open',
}));
// The game card at the top of the Damage control spoke
function GameTile({ best, onPress }: { best: number | null; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Game: Injury league" style={[s.linkRow, { marginHorizontal: 16, marginTop: 10, borderColor: C.gold, backgroundColor: C.goldDeep }]}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
        <StopwatchIcon size={22} color="#2A2004" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.eyebrow, { color: C.goldSoft }]}>GAME · INJURY LEAGUE</Text>
        <Text style={s.linkRowTitle}>Which organs get injured most?</Text>
        <Text style={s.tileSmall}>{best !== null ? `Your best: ${(best / 1000).toFixed(1)} s` : 'Blunt, stab and gunshot: put them in order against the clock'}</Text>
      </View>
      <ChevronRight />
    </Pressable>
  );
}
// (kept for reference; the GI paywall screen replaced it)
function giCourseAlert() {
  Alert.alert(
    'Part of the Open GI Surgery course',
    'Skills 2 to 5 of this spoke come with the Open GI Surgery course. The kit overview is free to everyone, so you can see what the course involves.',
    [
      { text: 'Not now', style: 'cancel' },
      { text: 'I have a course code', onPress: () => Alert.alert('Course codes', 'Coming soon: enter the code from your course booking to unlock these skills.') },
      { text: 'Find out about the course', onPress: () => openLink(GI_COURSE_URL) },
    ],
  );
}

function SpokeSkills({ look, done, onOpenSkill, courseOpen = true, onLocked, header }: { look: SpokeLook; done: number[]; onOpenSkill: (index: number) => void; courseOpen?: boolean; onLocked?: () => void; header?: React.ReactNode }) {
  const { titles, first } = look;
  // -1 until built; in a TestFlight preview, GI skills that aren't ready count as not built ("Coming soon")
  const at = (i: number) => (look.branch === 'gi' && !giOpenInPreview(i) ? -1 : SKILLS.findIndex((sk) => sk.branch === look.branch && sk.number === first + i));
  const status = (i: number): Status => (done.includes(first + i) ? 'done' : i === 0 || done.includes(first + i - 1) ? 'active' : 'locked');
  const forCourse = (i: number) => look.branch === 'gi' && i > 0 && !courseOpen && at(i) >= 0; // GI skills 2–5 need the course (once built)
  const open = (i: number, title: string) => {
    if (forCourse(i)) return onLocked ? onLocked() : giCourseAlert();
    if (status(i) === 'locked') return Alert.alert('Locked', 'Finish the skill before this one to unlock it.');
    if (at(i) >= 0) return onOpenSkill(at(i));
    Alert.alert(title, look.soon);
  };
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={[s.programme, { borderColor: look.border }]} accessibilityLabel={`${look.title}: ${done.length} of ${titles.length} skills`}>
        <View style={{ flex: 1 }}>
          <Text style={s.eyebrow}>{look.eyebrow ?? 'BASIC SURGICAL SKILLS PROGRAMME'}</Text>
          <Text style={s.programmeTitle}>{look.title}</Text>
          <View style={s.progressRow}>
            <View style={s.progressTrack}>
              <View style={[s.progressFill, { width: `${Math.max(4, (done.length / titles.length) * 100)}%` as `${number}%`, backgroundColor: look.color }]} />
            </View>
            <Text style={s.progressLabel}>{done.length} / {titles.length} skills</Text>
          </View>
          <View style={s.rankRow}>
            <Text style={s.rankRowText}>
              <Text style={{ color: look.light, fontWeight: '600' }}>{look.badge ?? 'New spoke'}</Text> · {look.tag}
            </Text>
          </View>
        </View>
      </View>
      {header}
      <View style={s.trunk}>
        <DashedLine x={90} color={look.line} />
        {titles.map((title, i) => {
          const st = status(i);
          const built = at(i) >= 0;
          return (
            <Pressable key={title} style={s.trunkRow} onPress={() => open(i, title)} accessibilityRole="button" accessibilityLabel={`${i + 1}. ${title}. ${st === 'done' ? 'Signed off' : !built ? 'Coming soon' : st === 'locked' ? 'Locked' : 'Open'}`}>
              <View style={[s.node, st === 'done' ? s.nodeDone : st === 'active' && built ? { backgroundColor: look.deep, borderWidth: 2, borderColor: look.color } : s.nodeLocked]}>
                {st === 'done' ? (
                  <CheckIcon size={22} color={C.tealSoft} />
                ) : (
                  <Text style={{ color: st === 'active' && built ? look.light : '#6E8498', fontSize: 18, fontWeight: '800' }}>{i + 1}</Text>
                )}
                {st !== 'done' && !(st === 'active' && built) && (
                  <View style={s.lockBadge}>
                    <LockIcon size={11} />
                  </View>
                )}
              </View>
              <View style={[s.trunkCard, st === 'active' && built && { borderColor: look.border }]}>
                <View style={s.titleRow}>
                  <Text style={[s.trunkNum, { color: look.light }]}>{i + 1}</Text>
                  <Text style={s.trunkTitle}>{title}</Text>
                </View>
                <Text style={s.trunkSub}>{st === 'done' ? 'Signed off' : forCourse(i) ? 'With the Open GI Surgery course' : built ? (st === 'locked' ? 'Locked' : look.openLabel) : 'Coming soon'}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      {look.branch === 'gi' && (!courseOpen || GI_RELEASE === 'preview') && (
        <Pressable onPress={() => openLink(GI_COURSE_URL)} accessibilityRole="link" style={[s.linkRow, { marginHorizontal: 20, marginTop: 8, borderColor: look.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.linkRowTitle}>Get the Open GI Surgery course</Text>
            <Text style={s.tileSmall}>Course details and booking on the Chase Surgical website</Text>
          </View>
          <ExternalIcon />
        </Pressable>
      )}
    </ScrollView>
  );
}

// Where a blue skill (I, II …) sits in SKILLS, or -1 while it's still to be built
const blueIndex = (i: number) => SKILLS.findIndex((sk) => sk.branch === 'blue' && sk.number === BLUE_FIRST + i);

function HomeScreen({
  completed,
  blueDone,
  blades,
  onOpenSkill,
  onOpenAbout,
  onTestMenu,
  onTab,
  mystery,
  showHint,
  lockedNote,
  onSurprise,
  peek,
  onPeekOpen,
  onPeekGone,
  daily,
  dailyStats,
  today,
  onOpenDaily,
  onSecret,
  spoke,
  onSpoke,
  radDone,
  giDone,
  giCourse,
  onGiPaywall,
  dcsDone,
  bloodDone,
  rtxDone,
  gameBest,
  onOpenGame,
  ecDone,
}: {
  ecDone: number[]; // SSCU Enhanced Care skills signed off
  dcsDone: number[]; // Damage control surgery skills signed off
  bloodDone: number[];
  rtxDone: number[];
  gameBest: number | null; // Injury league best time
  onOpenGame: () => void;
  radDone: number[]; // radiology skills signed off
  giDone: number[]; // Open GI surgery skills signed off
  giCourse: boolean; // Open GI surgery unlocked (course code or purchase): skills 2–5 open
  onGiPaywall: () => void;
  spoke: number; // its place in SPOKES (GI, Basic skills, radiology)
  onSpoke: (i: number) => void;
  completed: number;
  blueDone: number[]; // numbers of the blue skills signed off
  blades: number;
  onOpenSkill: (index: number) => void;
  onOpenAbout: () => void;
  onTestMenu: () => void;
  onTab: (tab: Tab) => void;
  mystery: string | null; // the node the mystery stopwatch is hiding on, e.g. 't2', 'r5', 'b1'
  showHint: boolean; // tell them it's there, until they've found it once
  lockedNote: string | null; // before the foundation skills are done: more challenges to come
  onSurprise: () => void;
  peek: SurgeonId | null; // a famous surgeon peeking in at the edge of the screen
  onPeekOpen: () => void;
  onPeekGone: () => void;
  daily: DailyState; // Instrument of the day
  dailyStats: DailyStats;
  today: number; // today's puzzle number
  onOpenDaily: () => void;
  onSecret: () => void; // press and hold the logo: the hidden steady-hands test
}) {
  const { width } = useWindowDimensions();
  const r = rankIndex(blades);
  const current = LADDER[r];
  const next = LADDER[r + 1];
  const nextText = next ? `${next.at - blades} blades to ${next.name}` : 'Top rank reached';
  const signedOff = completed + blueDone.length;
  const pct = Math.max(4, Math.round((signedOff / TOTAL_SKILLS) * 100));

  const pad = 16;
  const gap = 12;
  const colW = (width - pad * 2 - gap) / 2;
  const trunkX = 90;
  const redX = pad + 30;
  const blueX = pad + colW + gap + 30;

  const trunkStatus = (i: number): Status => (i < completed ? 'done' : i === completed ? 'active' : 'locked');
  const hidden = (slot: string, small?: boolean) => (mystery === slot ? <MysteryStopwatch small={small} onPress={onSurprise} /> : null);

  const openTrunk = (i: number) => {
    const st = trunkStatus(i);
    if (st === 'locked') return Alert.alert('Locked', 'Finish the skills before this one to unlock it.');
    if (i < SKILLS.length) return onOpenSkill(i);
    Alert.alert(TRUNK[i].title, 'This skill is coming soon.');
  };
  // Blue skills open together once the foundation skills are done, in any order
  const blueStatus = (i: number): Status => (blueDone.includes(BLUE_FIRST + i) ? 'done' : completed >= TRUNK.length && blueIndex(i) >= 0 ? 'active' : 'locked');
  const openBranch = (i: number) => {
    if (completed < TRUNK.length) return Alert.alert('Locked', 'Complete the five core skills to open the branches.');
    const at = blueIndex(i);
    if (at >= 0) return onOpenSkill(at);
    Alert.alert(BLUE_BRANCH[i].title, 'This skill is coming soon.');
  };

  // Suturing and tying skills open in order once the foundation skills are done (they follow on in the path)
  const redStatus = (i: number) => trunkStatus(TRUNK.length + i);
  const openRed = (i: number) => {
    const at = TRUNK.length + i; // its place in the path, and in SKILLS once built
    if (redStatus(i) === 'locked') {
      return completed < TRUNK.length
        ? Alert.alert('Locked', 'Complete the five core skills to open the branches.')
        : Alert.alert('Locked', 'Finish the skills above this one to unlock it.');
    }
    if (at < SKILLS.length) return onOpenSkill(at);
    Alert.alert(RED_BRANCH[i], 'This skill is coming soon.');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={s.header}>
          <Pressable style={s.brand} onPress={onOpenAbout} onLongPress={onSecret} delayLongPress={1500} accessibilityRole="button" accessibilityLabel={DCS_ONLY ? `About ${APP_NAME}` : 'About Chase Surgical'}>
            {DCS_ONLY ? (
              <>
                <Image source={APP_LOGO} style={{ width: 42, height: 42 / APP_LOGO_ASPECT }} resizeMode="contain" accessibilityLabel={`${APP_NAME} logo`} />
                <Text style={s.brandText}>{APP_NAME_SHORT}</Text>
              </>
            ) : (
              <>
                <Image source={require('./assets/logo.png')} style={s.logo} resizeMode="contain" />
                <Text style={s.brandText}>{'CHASE\nSURGICAL'}</Text>
              </>
            )}
          </Pressable>
          {!DCS_ONLY && (<>
          <View style={s.rankPill} accessibilityLabel={`Your rank: ${current.name}`}>
            <RankIcon />
            <Text style={s.rankPillText}>{current.short}</Text>
          </View>
          <View style={s.blades} accessibilityLabel={`${blades} blades`}>
            <BladeIcon />
            <Text style={s.bladesText}>{blades}</Text>
          </View>
          </>)}
        </View>

        {DCS_ONLY ? (
          <SpokeStage
            spoke={spoke}
            onSpoke={onSpoke}
            spokes={SPOKES}
            render={(which) => {
              const look = EC_LOOKS[which];
              return look ? <SpokeSkills look={look} done={ecDone.filter((n) => ecSpokeOf(n) === which)} onOpenSkill={onOpenSkill} /> : null;
            }}
          />
        ) : (
        <SpokeStage
          spoke={spoke}
          onSpoke={onSpoke}
          spokes={SPOKES}
          render={(which) =>
            SPOKES[which]?.name === 'Surgical radiology' ? (
              <SpokeSkills look={RAD_LOOK} done={radDone} onOpenSkill={onOpenSkill} />
            ) : SPOKES[which]?.name === 'Open GI surgery' ? (
              <SpokeSkills look={GI_LOOK} done={giDone} onOpenSkill={onOpenSkill} courseOpen={giCourse} onLocked={onGiPaywall} />
            ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          <DailyCard state={daily} stats={dailyStats} today={today} onOpen={onOpenDaily} />
          {/* Tap opens the Logbook. Long-press opens the test menu – only while testing in Expo Go, never in the real app */}
          <Pressable
            style={s.programme}
            onPress={() => onTab('logbook')}
            onLongPress={__DEV__ ? onTestMenu : undefined}
            delayLongPress={700}
            accessibilityRole="button"
            accessibilityLabel={`Foundation Skills: ${signedOff} of ${TOTAL_SKILLS} skills. ${current.name}. Opens your logbook`}
          >
            <View style={{ flex: 1 }}>
              <Text style={s.eyebrow}>BASIC SURGICAL SKILLS PROGRAMME</Text>
              <Text style={s.programmeTitle}>Foundation Skills</Text>
              <View style={s.progressRow}>
                <View style={s.progressTrack}>
                  <View style={[s.progressFill, { width: `${pct}%` as `${number}%` }]} />
                </View>
                <Text style={s.progressLabel}>
                  {signedOff} / {TOTAL_SKILLS} skills
                </Text>
              </View>
              <View style={s.rankRow}>
                <RankIcon size={16} />
                <Text style={s.rankRowText}>
                  <Text style={{ color: C.goldSoft, fontWeight: '600' }}>{current.name}</Text> · {nextText}
                </Text>
              </View>
              {showHint && (
                <View style={s.rankRow}>
                  <StopwatchIcon size={15} color={C.goldSoft} />
                  <Text style={[s.rankRowText, { color: C.goldSoft }]}>A challenge is hiding on your tree. Find the stopwatch!</Text>
                </View>
              )}
              {!showHint && lockedNote && (
                <View style={s.rankRow}>
                  <StopwatchIcon size={15} color={C.goldSoft} />
                  <Text style={[s.rankRowText, { color: C.goldSoft }]}>{lockedNote}</Text>
                </View>
              )}
            </View>
            <ChevronRight />
          </Pressable>

          <View style={s.trunk}>
            <DashedLine x={trunkX} color={C.line} />
            {TRUNK.map((t, i) => {
              const st = trunkStatus(i);
              return (
                <Pressable
                  key={t.title}
                  style={s.trunkRow}
                  onPress={() => openTrunk(i)}
                  accessibilityRole="button"
                  accessibilityLabel={`${i + 1}. ${t.title}. ${st === 'done' ? 'Signed off' : st === 'locked' ? 'Locked' : 'Next up'}`}
                >
                  <View>
                    <TrunkNode status={st} />
                    {hidden(`t${i}`)}
                  </View>
                  <View style={s.trunkCard}>
                    <View style={s.titleRow}>
                      <Text style={s.trunkNum}>{i + 1}</Text>
                      <Text style={s.trunkTitle}>{t.title}</Text>
                    </View>
                    <Text style={s.trunkSub}>{t.sub}</Text>
                    {st === 'done' && <Text style={s.signedOff}>SIGNED OFF</Text>}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Svg width={width} height={40}>
            <Path
              d={`M${trunkX} 0 V8 Q${trunkX} 18 ${trunkX - 10} 18 H${redX + 10} Q${redX} 18 ${redX} 28 V40`}
              stroke={C.red}
              strokeWidth={2}
              strokeDasharray="5 5"
              fill="none"
            />
            <Path
              d={`M${trunkX} 0 V8 Q${trunkX} 18 ${trunkX + 10} 18 H${blueX - 10} Q${blueX} 18 ${blueX} 28 V40`}
              stroke={C.blue}
              strokeWidth={2}
              strokeDasharray="5 5"
              fill="none"
            />
          </Svg>

          <View style={s.branches}>
            <View style={{ width: colW }}>
              <View style={[s.branchHead, s.branchHeadRed]}>
                <View style={[s.branchIcon, { backgroundColor: '#7A222C', borderColor: '#FF7A7F' }]}>
                  <ScalpelIcon size={22} color="#FFC2C4" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.branchTitle}>Suturing and tying skills</Text>
                  <Text style={[s.branchEyebrow, { color: '#F6CFD1' }]}>CORE TECHNICAL SKILLS</Text>
                </View>
              </View>
              <View style={s.branchList}>
                <DashedLine x={30} color="#8A3A40" top={-10} bottom={16} />
                {RED_BRANCH.map((title, i) => {
                  const st = redStatus(i);
                  return (
                    <Pressable
                      key={title}
                      style={s.branchRow}
                      onPress={() => openRed(i)}
                      accessibilityRole="button"
                      accessibilityLabel={`${GREEK[i]}. ${title}. ${st === 'done' ? 'Signed off' : st === 'locked' ? 'Locked' : 'Next up'}`}
                    >
                      <View>
                        {st === 'done' ? (
                          <View style={[s.smallNode, s.smallNodeDone]}>
                            <CheckIcon size={16} color={C.tealSoft} />
                          </View>
                        ) : st === 'active' ? (
                          <View style={[s.smallNode, s.smallNodeRed]}>
                            <ScalpelIcon size={20} color="#FFC2C4" />
                          </View>
                        ) : (
                          <View style={s.smallNode}>
                            <LockIcon size={12} />
                          </View>
                        )}
                        {hidden(`r${i}`, true)}
                      </View>
                      <View style={[s.branchCard, st === 'active' && { borderColor: C.red }, st === 'done' && { borderColor: '#1F5C54' }]}>
                        <View style={s.titleRow}>
                          <Text style={[s.branchNum, { color: C.redSoft }]}>{GREEK[i]}</Text>
                          <Text style={s.branchItem}>{title}</Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={{ width: colW }}>
              <View style={[s.branchHead, s.branchHeadBlue]}>
                <View style={[s.branchIcon, { backgroundColor: '#123A60', borderColor: '#6BB8FF' }]}>
                  <ScalpelIcon size={22} color="#BFE0FF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.branchTitle, { fontSize: 12 }]}>Additional equipment & procedures</Text>
                  <Text style={[s.branchEyebrow, { color: '#BFE0FF' }]}>OPERATING ROOM ESSENTIALS</Text>
                </View>
              </View>
              <View style={s.branchList}>
                <DashedLine x={30} color="#2F5A82" top={-10} bottom={16} />
                {BLUE_BRANCH.map((b, i) => {
                  const st = blueStatus(i);
                  return (
                    <Pressable
                      key={b.title}
                      style={s.branchRow}
                      onPress={() => openBranch(i)}
                      accessibilityRole="button"
                      accessibilityLabel={`${ROMAN[i]}. ${b.title}. ${st === 'done' ? 'Signed off' : st === 'locked' ? 'Locked' : 'Open'}`}
                    >
                      <View>
                        {st === 'done' ? (
                          <View style={[s.smallNode, s.smallNodeDone]}>
                            <CheckIcon size={16} color={C.tealSoft} />
                          </View>
                        ) : st === 'active' ? (
                          <View style={[s.smallNode, { borderColor: '#6BB8FF', backgroundColor: '#123A60' }]}>
                            <ScalpelIcon size={20} color="#BFE0FF" />
                          </View>
                        ) : (
                          <View style={s.smallNode}>
                            <LockIcon size={12} />
                          </View>
                        )}
                        {hidden(`b${i}`, true)}
                      </View>
                      <View style={[s.branchCard, st === 'active' && { borderColor: '#6BB8FF' }, st === 'done' && { borderColor: '#1F5C54' }]}>
                        <View style={s.titleRow}>
                          <Text style={[s.branchNum, s.roman]}>{ROMAN[i]}</Text>
                          <Text style={s.branchItem}>{b.title}</Text>
                        </View>
                        {b.sub ? <Text style={s.branchSub}>{b.sub}</Text> : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        </ScrollView>
            )
          }
        />
        )}
      </SafeAreaView>

      <TabBar active="home" onSelect={onTab} onOpenAbout={onOpenAbout} />
      {peek && !DCS_ONLY && <SurgeonPeek key={peek} surgeon={SURGEON_BY_ID[peek]} onOpen={onPeekOpen} onGone={onPeekGone} />}
    </View>
  );
}

/* ================================================================ */
/* INTRODUCTION – VIDEO + WRITTEN CONTENT                           */
/* ================================================================ */
// A photo's own width ÷ height, so taller pictures (the Balfour, the two Rampleys) show whole
const photoAspect = (src: any) => {
  const r = Image.resolveAssetSource(src);
  return r && r.width && r.height ? r.width / r.height : 1200 / 496;
};

function ContentBlock({ block }: { block: Block }) {
  const { width } = useWindowDimensions();
  if (block.type === 'p') return <Text style={s.para}>{block.text}</Text>;
  if (block.type === 'note') return <Text style={s.note}>{block.text}</Text>;
  if (block.type === 'image') {
    const w = width - 32 - 28 - 3; // inside the section card's margins, padding and border
    return (
      <Image
        source={block.source}
        style={{ width: w, height: Math.round(w / block.aspect), borderRadius: 10, backgroundColor: '#FFFFFF' }}
        resizeMode="contain"
        accessibilityLabel={block.label}
      />
    );
  }
  if (block.type === 'slot') {
    const w = width - 32 - 28 - 3;
    return (
      <View style={{ width: w, height: Math.round(w * 0.62), borderRadius: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#4A3D80', backgroundColor: '#0E1220', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 16 }} accessibilityLabel={`Image to come: ${block.label}`}>
        <Text style={[s.eyebrow, { color: '#C9B8FF' }]}>IMAGE TO COME</Text>
        <Text style={[s.para, { textAlign: 'center', color: C.muted, fontSize: 14 }]}>{block.label}</Text>
      </View>
    );
  }
  if (block.type === 'instrument') {
    const w = width - 32 - 28 - 3;
    return (
      <View style={{ gap: 8, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.border }}>
        <Text style={[s.checkTitle, { fontSize: 17 }]}>{block.name}</Text>
        {block.photo ? (
          <Image source={block.photo} style={{ width: w, height: Math.round(w / photoAspect(block.photo)), borderRadius: 10 }} resizeMode="cover" accessibilityLabel={`Photograph of the ${block.name}`} />
        ) : (
          <View style={{ width: w, height: Math.round((w * 496) / 1200), borderRadius: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[s.eyebrow, { color: C.muted }]}>PHOTO TO COME</Text>
          </View>
        )}
        <Text style={[s.para, { color: C.text }]}>{block.use}</Text>
        {block.history ? (
          <View style={s.holdBox}>
            <Text style={[s.eyebrow, { color: C.blueSoft }]}>THE NAME BEHIND IT</Text>
            <Text style={[s.para, { marginTop: 4 }]}>{block.history}</Text>
          </View>
        ) : null}
      </View>
    );
  }
  if (block.type === 'bullets') {
    return (
      <View style={{ gap: 6 }}>
        {block.items.map((item) => (
          <View key={item} style={{ flexDirection: 'row', gap: 8 }}>
            <Text style={[s.para, { color: C.blueSoft }]}>•</Text>
            <Text style={[s.para, { flex: 1 }]}>{item}</Text>
          </View>
        ))}
      </View>
    );
  }
  if (block.type === 'steps') {
    return (
      <View style={{ gap: block.lead ? 10 : 6 }}>
        {block.items.map((item, i) => {
          // With lead, each item's first sentence is its title, shown in bold
          const cut = block.lead ? item.indexOf('. ') : -1;
          return (
            <View key={item} style={{ flexDirection: 'row', gap: 8 }}>
              <Text style={[s.para, { color: C.blueSoft, fontWeight: '700', minWidth: 18 }]}>{i + 1}.</Text>
              {cut > 0 ? (
                <Text style={[s.para, { flex: 1 }]}>
                  <Text style={{ color: C.text, fontWeight: '700' }}>{item.slice(0, cut + 1)}</Text> {item.slice(cut + 2)}
                </Text>
              ) : (
                <Text style={[s.para, { flex: 1 }]}>{item}</Text>
              )}
            </View>
          );
        })}
      </View>
    );
  }
  const first = { flex: 0, width: block.firstWidth ?? 72 };
  return (
    <View style={s.table}>
      <View style={[s.tableRow, { backgroundColor: '#16283A' }]}>
        {block.head.map((h, i) => (
          <Text key={h} style={[s.tableHead, i === 0 && first]}>
            {h}
          </Text>
        ))}
      </View>
      {block.rows.map((row, ri) => (
        <View key={ri} style={[s.tableRow, ri < block.rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: C.border }]}>
          {row.map((cell, ci) => (
            <Text key={ci} style={[s.tableCell, ci === 0 && [first, { color: C.text, fontWeight: '700' }]]}>
              {cell}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

// A skill's lesson in order. Older single-video skills are turned into the same shape:
// the video, then its instrument cards, checklist and written sections.
function lessonOf(skill: Skill): LessonBlock[] {
  if (skill.lesson) return skill.lesson;
  const blocks: LessonBlock[] = [{ type: 'video', key: 'v1', title: 'Watch the video', source: skill.video }];
  if (skill.gallery) blocks.push({ type: 'gallery', items: skill.gallery });
  if (skill.checklist) blocks.push({ type: 'checklist', sections: skill.checklist });
  if (skill.about) blocks.push({ type: 'about', sections: skill.about });
  return blocks;
}

// Everything a trainee must watch to the end: videos and animations. A video that isn't filmed yet doesn't count.
function watchKeys(skill: Skill) {
  return lessonOf(skill).flatMap((b) => ((b.type === 'video' && b.source) || b.type === 'animation' ? [b.key] : []));
}

// Every section a trainee must tick: instrument cards, checklist stages, written sections and summaries
function blockKeys(b: LessonBlock, bi: number) {
  if (b.type === 'gallery') return b.items.map((_, i) => `${bi}-${i}`);
  if (b.type === 'checklist' || b.type === 'about') return b.sections.map((_, i) => `${bi}-${i}`);
  if (b.type === 'summary') return [`${bi}-0`];
  return [];
}
function sectionKeys(skill: Skill) {
  return lessonOf(skill).flatMap((b, bi) => blockKeys(b, bi));
}

// A numbered step card: Watch the video · Read each section · Answer the quiz
function StepCard({ n, title, sub, done, active }: { n: number; title: string; sub: string; done: boolean; active: boolean }) {
  return (
    <View style={s.step}>
      {done ? (
        <View style={[s.stepDot, { backgroundColor: C.teal, borderColor: C.teal }]}>
          <CheckIcon />
        </View>
      ) : (
        <View style={[s.stepDot, { borderColor: active ? C.blue : C.line }]}>
          <Text style={[s.stepNum, { color: active ? C.blueSoft : C.muted }]}>{n}</Text>
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={s.stepTitle}>{title}</Text>
        <Text style={s.stepSub}>{sub}</Text>
      </View>
    </View>
  );
}

// "Got it" tick at the end of each section
function GotItButton({ done, onPress }: { done: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={done ? 'Done' : 'Got it'}
      style={[s.tickBtn, done && { backgroundColor: C.tealDeep, borderColor: C.teal }]}
    >
      <View style={[s.tickBox, done && { backgroundColor: C.teal, borderColor: C.teal }]}>{done && <CheckIcon size={13} />}</View>
      <Text style={{ color: done ? C.tealSoft : C.text, fontWeight: '600', fontSize: 14 }}>{done ? 'Done' : 'Got it'}</Text>
    </Pressable>
  );
}

// One video in a lesson, with its own player. No scrubbing: our controls only allow play and pause.
function VideoBlock({
  source,
  title,
  n,
  watched,
  onWatched,
  active,
  onActivate,
}: {
  source: any;
  title: string;
  n: number;
  watched: boolean;
  onWatched: () => void;
  active: boolean; // only one video plays at a time
  onActivate: () => void;
}) {
  const { width } = useWindowDimensions();
  const videoW = width - 32;
  const videoH = Math.round((videoW * 9) / 16);
  const player = useVideoPlayer(source, (p) => {
    p.timeUpdateEventInterval = 0.25;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [ended, setEnded] = useState(false);

  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    setTime(currentTime);
    if (player.duration > 0) setDuration(player.duration);
  });
  useEventListener(player, 'playToEnd', () => {
    setEnded(true);
    onWatched();
  });
  useEffect(() => {
    if (!active && player.playing) player.pause();
  }, [active]);

  const tapVideo = () => {
    onActivate();
    if (ended) {
      setEnded(false);
      player.currentTime = 0;
      player.play();
      return;
    }
    if (isPlaying) player.pause();
    else player.play();
  };
  const progress = duration > 0 ? Math.min(1, time / duration) : ended ? 1 : 0;

  return (
    <View style={{ paddingTop: 20, gap: 12 }}>
      <View style={s.videoCard}>
        <View style={{ width: videoW, height: videoH, backgroundColor: '#000' }}>
          <VideoView player={player} style={{ width: videoW, height: videoH }} nativeControls={false} contentFit="contain" />
          <Pressable
            style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}
            onPress={tapVideo}
            onLongPress={__DEV__ ? onWatched : undefined}
            accessibilityRole="button"
            accessibilityLabel={ended ? 'Replay video' : isPlaying ? 'Pause video' : 'Play video'}
          >
            {(!isPlaying || ended) && (
              <View style={[s.playBtn, ended && { borderColor: C.teal, backgroundColor: C.tealDeep }]}>
                {ended ? <ReplayIcon /> : <PlayIcon />}
              </View>
            )}
          </Pressable>
        </View>
        <View style={s.videoBar}>
          {isPlaying && !ended ? (
            <Pressable onPress={() => player.pause()} accessibilityRole="button" accessibilityLabel="Pause video" hitSlop={10}>
              <PauseIcon size={16} color={C.muted} />
            </Pressable>
          ) : null}
          <View style={s.videoTrack}>
            <View style={[s.videoFill, { width: `${Math.round(progress * 100)}%` as `${number}%`, backgroundColor: watched ? C.teal : C.blue }]} />
          </View>
          <Text style={s.videoTime}>
            {formatTime(time)} / {formatTime(duration)}
          </Text>
        </View>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <StepCard n={n} title={title} sub="All the way through – no skipping ahead" done={watched} active={!watched} />
      </View>
    </View>
  );
}

// A step-by-step technique animation: plays like a short video with captions, or step through with Back and Next
function AnimationBlock({ technique, title, n, watched, onWatched }: { technique: string; title: string; n: number; watched: boolean; onWatched: () => void }) {
  const { width } = useWindowDimensions();
  return (
    <View style={{ paddingTop: 20, gap: 12 }}>
      <View style={{ paddingHorizontal: 16 }}>
        <TechniqueAnimation technique={technique} width={width - 32} onEnd={onWatched} onUnavailable={onWatched} />
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <Pressable onLongPress={__DEV__ ? onWatched : undefined} delayLongPress={700} accessible={false}>
          <StepCard n={n} title={title} sub="Play it all the way through, or step through to the last step" done={watched} active={!watched} />
        </Pressable>
      </View>
    </View>
  );
}

// A video slot whose video hasn't been filmed yet. It doesn't hold up the quiz.
function VideoComingSoon({ title, n }: { title: string; n: number }) {
  const { width } = useWindowDimensions();
  const videoW = width - 32;
  return (
    <View style={{ paddingTop: 20, gap: 12 }}>
      <View style={[s.videoCard, s.comingSoon, { width: videoW, height: Math.round((videoW * 9) / 16) }]} accessible accessibilityLabel={`${title}: video coming soon`}>
        <View style={[s.playBtn, { borderColor: C.lockedBorder, backgroundColor: C.locked }]}>
          <PlayIcon color={C.muted} />
        </View>
        <Text style={s.comingSoonTitle}>Video coming soon</Text>
        <Text style={[s.stepSub, { textAlign: 'center' }]}>You'll watch the technique done on a model here.</Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <StepCard n={n} title={title} sub="Coming soon – not needed for the quiz yet" done={false} active={false} />
      </View>
    </View>
  );
}

function SkillScreen({
  skill,
  watched,
  onWatched,
  ticked,
  onToggleTick,
  onBack,
  onStartQuiz,
}: {
  skill: Skill;
  watched: string[]; // keys of the videos already watched
  onWatched: (key: string) => void;
  ticked: string[]; // keys of the sections ticked
  onToggleTick: (key: string) => void;
  onBack: () => void;
  onStartQuiz: () => void;
}) {
  const { width } = useWindowDimensions();
  const photoW = width - 32; // instrument cards span the screen inside 16px margins
  const lesson = lessonOf(skill);
  const vKeys = watchKeys(skill);
  const keys = sectionKeys(skill);
  const allWatched = vKeys.every((k) => watched.includes(k));
  const done = keys.filter((k) => ticked.includes(k)).length;
  const total = keys.length;
  const allRead = done >= total;
  const canQuiz = allWatched && allRead;
  const isTicked = (k: string) => ticked.includes(k);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  let quizLabel = 'Start the quiz';
  if (!allWatched) {
    const media = mediaOf(skill);
    quizLabel = media.animations
      ? `Watch ${watchedPhrase(skill)} to unlock the quiz`
      : vKeys.length > 1
      ? 'Watch both videos to unlock the quiz'
      : 'Watch the video to unlock the quiz';
  } else if (!allRead) quizLabel = `Tick every section to unlock (${done}/${total})`;

  let n = 0; // step number, counted as the lesson is laid out
  let lastVideo: string | null = null;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={s.screenHeader}>
          <Pressable onPress={onBack} style={s.iconBtn} accessibilityRole="button" accessibilityLabel="Back to skills">
            <BackIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={s.eyebrow}>
              {trackName(skill).toUpperCase()} · {skillMark(skill)}
            </Text>
            <Text style={s.screenTitle}>{skill.title}</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          {/* Quick warm-up before the first video */}
          {skill.quick && (
            <View style={s.quickCard}>
              <Text style={[s.eyebrow, { color: C.blueSoft }]}>BEFORE YOU WATCH</Text>
              <View style={{ gap: 8, marginTop: 10 }}>
                {skill.quick.map((item) => (
                  <View key={item} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                    <View style={s.quickDot} />
                    <Text style={[s.para, { flex: 1, color: C.text }]}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {lesson.map((b, bi) => {
            n += 1;
            if (b.type === 'video' && !b.source) return <VideoComingSoon key={`v-${b.key}`} title={b.title} n={n} />;
            if (b.type === 'animation') {
              const key = b.key;
              return (
                <AnimationBlock
                  key={`a-${key}`}
                  technique={b.technique}
                  title={b.title}
                  n={n}
                  watched={watched.includes(key)}
                  onWatched={() => onWatched(key)}
                />
              );
            }
            if (b.type === 'video') {
              lastVideo = b.key;
              const key = b.key;
              return (
                <VideoBlock
                  key={`v-${key}`}
                  source={b.source}
                  title={b.title}
                  n={n}
                  watched={watched.includes(key)}
                  onWatched={() => onWatched(key)}
                  active={activeVideo === key}
                  onActivate={() => setActiveVideo(key)}
                />
              );
            }

            const bKeys = blockKeys(b, bi);
            const bDone = bKeys.filter(isTicked).length;
            const locked = b.type === 'checklist' && lastVideo !== null && !watched.includes(lastVideo);
            const stepTitle =
              b.type === 'checklist'
                ? b.title ?? 'Work through the checklist'
                : b.type === 'about'
                ? b.title ?? 'Read each section'
                : b.type === 'summary'
                ? b.title ?? 'Read the summary'
                : 'Read each section';

            return (
              <View key={`b-${bi}`} style={{ paddingHorizontal: 16, paddingTop: 20, gap: 12 }}>
                <StepCard
                  n={n}
                  title={stepTitle}
                  sub={
                    bKeys.length === 1
                      ? `Tick “Got it” when you've read it`
                      : `Tick “Got it” at the end of each one · ${bDone} of ${bKeys.length} done`
                  }
                  done={bDone >= bKeys.length}
                  active={!locked && bDone < bKeys.length}
                />

                {/* Instrument cards: photo, job, key features and how to hold it */}
                {b.type === 'gallery' &&
                  b.items.map((g, i) => {
                    const k = `${bi}-${i}`;
                    return (
                      <View key={k} style={[s.galleryCard, isTicked(k) && { borderColor: C.teal }]}>
                        <Image
                          source={g.image}
                          style={[s.galleryImage, { width: photoW, height: Math.round((photoW * 620) / 1500) }]}
                          resizeMode="contain"
                          accessibilityLabel={g.name}
                        />
                        <View style={{ padding: 14, gap: 8 }}>
                          <Text style={s.checkTitle}>{g.name}</Text>
                          <Text style={[s.para, { color: C.text }]}>{g.use}</Text>
                          <View style={{ gap: 6 }}>
                            {g.features.map((f) => (
                              <View key={f} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                                <View style={s.quickDot} />
                                <Text style={[s.para, { flex: 1, fontSize: 14 }]}>{f}</Text>
                              </View>
                            ))}
                          </View>
                          {g.hold ? (
                            <View style={s.holdBox}>
                              <Text style={[s.eyebrow, { color: C.blueSoft }]}>HOW TO HOLD IT</Text>
                              <Text style={[s.para, { fontSize: 14, color: C.text, marginTop: 4 }]}>{g.hold}</Text>
                            </View>
                          ) : null}
                          <GotItButton done={isTicked(k)} onPress={() => onToggleTick(k)} />
                        </View>
                      </View>
                    );
                  })}

                {/* Step-by-step checklist – unlocks once the video before it is watched */}
                {b.type === 'checklist' &&
                  (locked ? (
                    <View style={s.lockedNote}>
                      <LockIcon size={14} color={C.muted} />
                      <Text style={[s.stepSub, { flex: 1 }]}>Unlocks when you've watched the video above.</Text>
                    </View>
                  ) : (
                    b.sections.map((sec, si) => {
                      const k = `${bi}-${si}`;
                      return (
                        <View key={k} style={[s.checkCard, isTicked(k) && { borderColor: C.teal }]}>
                          <Text style={s.checkTitle}>
                            {b.sections.length > 1 ? <Text style={{ color: C.blueSoft }}>{si + 1}  </Text> : null}
                            {sec.title}
                          </Text>
                          {sec.intro ? <Text style={[s.para, { fontSize: 13.5 }]}>{sec.intro}</Text> : null}
                          <View style={{ gap: 8 }}>
                            {sec.steps.map((step, i) => (
                              <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
                                <Text style={s.checkNum}>{i + 1}.</Text>
                                <Text style={[s.para, { flex: 1, fontSize: 14 }]}>{step}</Text>
                              </View>
                            ))}
                          </View>
                          <GotItButton done={isTicked(k)} onPress={() => onToggleTick(k)} />
                        </View>
                      );
                    })
                  ))}

                {/* Written content, one card per section */}
                {b.type === 'about' &&
                  b.sections.map((sec, si) => {
                    const k = `${bi}-${si}`;
                    return (
                      <View key={k} style={[s.checkCard, isTicked(k) && { borderColor: C.teal }]}>
                        <Text style={s.checkTitle}>{sec.heading}</Text>
                        {sec.blocks.map((blk, i) => (
                          <ContentBlock key={i} block={blk} />
                        ))}
                        <GotItButton done={isTicked(k)} onPress={() => onToggleTick(k)} />
                      </View>
                    );
                  })}

                {/* Summary: the points to take away */}
                {b.type === 'summary' && (
                  <View style={[s.summaryCard, isTicked(`${bi}-0`) && { borderColor: C.teal }]}>
                    <Text style={[s.eyebrow, { color: C.goldSoft }]}>IN SUMMARY</Text>
                    <View style={{ gap: 8 }}>
                      {b.points.map((p) => (
                        <View key={p} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                          <View style={[s.quickDot, { backgroundColor: C.gold }]} />
                          <Text style={[s.para, { flex: 1, color: C.text }]}>{p}</Text>
                        </View>
                      ))}
                    </View>
                    <GotItButton done={isTicked(`${bi}-0`)} onPress={() => onToggleTick(`${bi}-0`)} />
                  </View>
                )}
              </View>
            );
          })}

          {/* Mnemonics */}
          {skill.mnemonics && (
            <View style={{ paddingHorizontal: 16, paddingTop: 24, gap: 10 }}>
              <Text style={s.sectionHeading}>Remember it</Text>
              {skill.mnemonics.map((m) => (
                <View key={m.label} style={s.mnemonicCard}>
                  <Text style={[s.eyebrow, { color: C.goldSoft }]}>{m.label.toUpperCase()}</Text>
                  <Text style={s.mnemonicText}>{m.text}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Last step: the quiz – unlocks once every video is watched and every section ticked */}
          <View style={{ paddingHorizontal: 16, paddingTop: 28, gap: 12 }}>
            <StepCard
              n={n + 1}
              title="Answer the quiz"
              sub={`${skill.quiz.length} multiple-choice questions · ${Math.round(PASS_MARK * 100)}% to pass`}
              done={false}
              active={canQuiz}
            />
            <PrimaryButton label={quizLabel} disabled={!canQuiz} onPress={onStartQuiz} />
          </View>

          <View style={{ paddingHorizontal: 16, paddingTop: 28 }}>
            <TakeFurtherCard />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

/* ---------------- The skill as a knowledge path ---------------- */
// Every skill opens as a short path of stops (Watch, Read, Summary, Quiz). Each stop opens out into full-screen
// pages that scroll down one after another; a tick at the foot of each page moves you on, and the last page has
// a button back to the path.

type PathPage =
  | { kind: 'block'; bi: number }
  | { kind: 'section'; bi: number; si: number }
  | { kind: 'item'; bi: number; i: number } // one instrument card
  | { kind: 'quick' } // "before you watch"
  | { kind: 'mnemonics' }; // "remember it"
type PathStop = { key: 'read' | 'watch' | 'summary'; title: string; sub: string; pages: PathPage[]; first: number };

// Split a lesson into stops, in the order they first appear. Videos, animations and the writing that explains an
// animation are Watch; the summary (and the mnemonics) are Summary; all other writing, steps and instrument cards
// are Read. Each written section and each instrument is a page of its own.
function pathStops(skill: Skill): PathStop[] {
  const lesson = lessonOf(skill);
  const hasAnimation = lesson.some((b) => b.type === 'animation');
  const red = skill.branch === 'red';
  const read: PathStop = { key: 'read', title: 'Read', sub: red ? 'About the technique' : skill.branch === 'rad' ? 'The films' : skill.branch === 'gi' ? 'How it’s done' : skill.branch === 'ec' ? 'The competency' : skill.branch === 'dcs' || skill.branch === 'blood' || skill.branch === 'rtx' ? 'The principles' : skill.branch === 'blue' ? (skill.number === BLUE_FIRST ? 'The instruments' : 'How it works') : lesson.some((b) => b.type === 'gallery') ? 'The instruments' : 'Notes and steps', pages: [], first: 99 };
  const watch: PathStop = { key: 'watch', title: 'Watch', sub: hasAnimation ? 'Animation and video' : lesson.filter((b) => b.type === 'video').length > 1 ? 'The videos' : 'The video', pages: [], first: 99 };
  const summary: PathStop = { key: 'summary', title: 'Summary', sub: 'The key points', pages: [], first: 99 };
  let afterAnimation = false;
  lesson.forEach((b, bi) => {
    const isMedia = b.type === 'video' || b.type === 'animation';
    if (b.type === 'animation') afterAnimation = true;
    else if (b.type !== 'about') afterAnimation = false;
    const stop = b.type === 'summary' ? summary : isMedia || (b.type === 'about' && afterAnimation) ? watch : read;
    stop.first = Math.min(stop.first, bi);
    if (b.type === 'about' || b.type === 'checklist') b.sections.forEach((_, si) => stop.pages.push({ kind: 'section', bi, si }));
    else if (b.type === 'gallery') b.items.forEach((_, i) => stop.pages.push({ kind: 'item', bi, i }));
    else stop.pages.push({ kind: 'block', bi });
  });
  if (skill.quick) (watch.pages.length ? watch : read).pages.unshift({ kind: 'quick' });
  if (skill.mnemonics) (summary.pages.length ? summary : read.pages.length ? read : watch).pages.push({ kind: 'mnemonics' });
  return [read, watch].filter((st) => st.pages.length > 0).sort((x, y) => x.first - y.first).concat(summary.pages.length ? [summary] : []);
}
// What has to be done for a page to count: watched (media) or read (a section key)
function pageKey(lesson: LessonBlock[], pg: PathPage): { watch?: string; tick?: string } {
  if (pg.kind === 'quick' || pg.kind === 'mnemonics') return { tick: pg.kind }; // ticked by hand like any other page (David, 21 Nov)
  if (pg.kind === 'section') return { tick: `${pg.bi}-${pg.si}` };
  if (pg.kind === 'item') return { tick: `${pg.bi}-${pg.i}` };
  const b = lesson[pg.bi];
  if (b.type === 'video') return b.source ? { watch: b.key } : {};
  if (b.type === 'animation') return { watch: b.key };
  if (b.type === 'summary') return { tick: `${pg.bi}-0` };
  return {};
}

function PathIcon({ kind, color }: { kind: string; color: string }) {
  const p = { stroke: color, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={38} height={38} viewBox="0 0 24 24">
      {kind === 'read' && (
        <>
          <Path d="M4 5c3-1.5 6-1.5 8 0v14c-2-1.5-5-1.5-8 0z" {...p} />
          <Path d="M20 5c-3-1.5-6-1.5-8 0v14c2-1.5 5-1.5 8 0z" {...p} />
        </>
      )}
      {kind === 'watch' && (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M10 8.5l5.5 3.5-5.5 3.5z" {...p} fill={color} />
        </>
      )}
      {kind === 'summary' && (
        <>
          <Path d="M9 7h11M9 12h11M9 17h11" {...p} />
          <Path d="M4.5 7l1 1 1.8-2M4.5 12l1 1 1.8-2M4.5 17l1 1 1.8-2" {...p} />
        </>
      )}
      {kind === 'quiz' && (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M9.5 9.5a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.2-2.5 3.8" {...p} />
          <Circle cx={12} cy={17.3} r={0.8} fill={color} />
        </>
      )}
    </Svg>
  );
}

function PathNode({ kind, title, sub, state, onPress, left, lockedText = 'Finish the others first' }: { kind: string; title: string; sub: string; state: 'done' | 'next' | 'open' | 'locked'; onPress: () => void; left: number; lockedText?: string }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (state !== 'next') return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [state]);
  const bg = state === 'done' ? C.teal : state === 'locked' ? C.locked : C.red;
  const rim = state === 'done' ? '#1d8a80' : state === 'locked' ? '#0d1824' : '#8f2226';
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] });
  return (
    <Pressable onPress={onPress} style={{ position: 'absolute', left, width: 120, alignItems: 'center' }} accessibilityRole="button" accessibilityLabel={`${title}. ${state === 'done' ? 'Done' : state === 'locked' ? 'Locked' : sub}`}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 6, borderBottomColor: rim }}>
          <PathIcon kind={kind} color={state === 'locked' ? '#4d6478' : '#FFFFFF'} />
          {state === 'done' && (
            <View style={{ position: 'absolute', right: -2, top: -2, width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
              <CheckIcon size={14} color={C.tealDeep} />
            </View>
          )}
        </View>
      </Animated.View>
      <Text style={{ color: C.text, fontSize: 14, fontWeight: '700', marginTop: 10 }}>{title}</Text>
      <Text style={{ color: C.muted, fontSize: 11.5, marginTop: 2, textAlign: 'center' }}>{state === 'locked' ? lockedText : sub}</Text>
    </Pressable>
  );
}

// One page of a stop: a whole media block or summary, or a single written section
function PathPageView({ skill, lesson, pg, watched, onWatched }: { skill: Skill; lesson: LessonBlock[]; pg: PathPage; watched: string[]; onWatched: (k: string) => void }) {
  const { width } = useWindowDimensions();
  if (pg.kind === 'quick')
    return (
      <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 10 }}>
        <Text style={[s.checkTitle, { fontSize: 20 }]}>Before you watch</Text>
        {(skill.quick ?? []).map((item) => (
          <View key={item} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View style={s.quickDot} />
            <Text style={[s.para, { flex: 1, color: C.text }]}>{item}</Text>
          </View>
        ))}
      </View>
    );
  if (pg.kind === 'mnemonics')
    return (
      <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 10 }}>
        <Text style={[s.checkTitle, { fontSize: 20 }]}>Remember it</Text>
        {(skill.mnemonics ?? []).map((m) => (
          <View key={m.label} style={s.mnemonicCard}>
            <Text style={[s.eyebrow, { color: C.goldSoft }]}>{m.label.toUpperCase()}</Text>
            <Text style={s.mnemonicText}>{m.text}</Text>
          </View>
        ))}
      </View>
    );
  const b = lesson[pg.bi];
  if (pg.kind === 'item' && b.type === 'gallery') {
    const g = b.items[pg.i];
    const photoW = width - 40;
    return (
      <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 10 }}>
        <Text style={[s.checkTitle, { fontSize: 20 }]}>{g.name}</Text>
        <Image source={g.image} style={[s.galleryImage, { width: photoW, height: Math.round((photoW * 620) / 1500) }]} resizeMode="contain" accessibilityLabel={g.name} />
        {g.photo ? (
          <View style={{ gap: 4 }}>
            <Image source={g.photo} style={{ width: photoW, height: Math.round((photoW * 496) / 1200), borderRadius: 10 }} resizeMode="cover" accessibilityLabel={`Photograph of the ${g.name}`} />
            <Text style={[s.eyebrow, { color: C.muted }]}>{g.name === 'Scalpel handle No. 3' ? 'PHOTOGRAPH: HANDLES NO. 3, 4 AND 7' : 'PHOTOGRAPH'}</Text>
          </View>
        ) : null}
        <Text style={[s.para, { color: C.text }]}>{g.use}</Text>
        {g.features.map((f) => (
          <View key={f} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View style={s.quickDot} />
            <Text style={[s.para, { flex: 1 }]}>{f}</Text>
          </View>
        ))}
        {g.hold ? (
          <View style={s.holdBox}>
            <Text style={[s.eyebrow, { color: C.blueSoft }]}>HOW TO HOLD IT</Text>
            <Text style={[s.para, { color: C.text, marginTop: 4 }]}>{g.hold}</Text>
          </View>
        ) : null}
      </View>
    );
  }
  if (pg.kind === 'section') {
    if (b.type === 'about') {
      const sec = b.sections[pg.si];
      return (
        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 12 }}>
          <Text style={[s.checkTitle, { fontSize: 20 }]}>{sec.heading}</Text>
          {sec.blocks.map((blk, i) => (
            <ContentBlock key={i} block={blk} />
          ))}
        </View>
      );
    }
    if (b.type === 'checklist') {
      const sec = b.sections[pg.si];
      return (
        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 10 }}>
          <Text style={[s.checkTitle, { fontSize: 20 }]}>{sec.title}</Text>
          {sec.intro ? <Text style={s.para}>{sec.intro}</Text> : null}
          {sec.steps.map((step, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
              <Text style={s.checkNum}>{i + 1}.</Text>
              <Text style={[s.para, { flex: 1 }]}>{step}</Text>
            </View>
          ))}
        </View>
      );
    }
  }
  if (b.type === 'video' && !b.source) return <VideoComingSoon title={b.title} n={1} />;
  if (b.type === 'video') return <VideoBlock source={b.source} title={b.title} n={1} watched={watched.includes(b.key)} onWatched={() => onWatched(b.key)} active onActivate={() => {}} />;
  if (b.type === 'animation') return <AnimationBlock technique={b.technique} title={b.title} n={1} watched={watched.includes(b.key)} onWatched={() => onWatched(b.key)} />;
  if (b.type === 'summary')
    return (
      <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 10 }}>
        {b.points.map((pt) => (
          <View key={pt} style={[s.checkCard, { paddingVertical: 14 }]}>
            <Text style={[s.para, { color: C.text }]}>{pt}</Text>
          </View>
        ))}
      </View>
    );
  return null;
}

// The tick at the foot of each page: tap once you've read (or watched) it
function ReadCheck({ checked, label, waiting, onPress }: { checked: boolean; label: string; waiting: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={checked}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: waiting }}
      accessibilityLabel={label}
      style={[ps.check, checked && { borderColor: C.teal, backgroundColor: C.tealDeep }, waiting && { opacity: 0.5 }]}
    >
      <View style={[ps.box, checked && { backgroundColor: C.teal, borderColor: C.teal }]}>{checked && <CheckIcon size={16} />}</View>
      <Text style={{ color: checked ? C.tealSoft : C.text, fontSize: 15, fontWeight: '600', flex: 1 }}>
        {checked ? 'Done' : waiting ? 'Watch it to the end, then tick' : label}
      </Text>
    </Pressable>
  );
}

function SkillPathScreen({
  skill,
  watched,
  onWatched,
  ticked,
  onToggleTick,
  onBack,
  onStartQuiz,
}: {
  skill: Skill;
  watched: string[];
  onWatched: (key: string) => void;
  ticked: string[];
  onToggleTick: (key: string) => void;
  onBack: () => void;
  onStartQuiz: () => void;
}) {
  const { width } = useWindowDimensions();
  const lesson = lessonOf(skill);
  const stops = useMemo(() => pathStops(skill), [skill.number]);
  const [open, setOpen] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  // the pages turn sideways like a book (tester feedback via David, 24 Nov): flick left and right to look back
  const pagerRef = useRef<ScrollView>(null);
  const [page, setPage] = useState(0); // the page showing in the open step
  const [startPage, setStartPage] = useState(0);
  const [pagerH, setPagerH] = useState(0); // each page fills the space between the header and the dots
  const slide = useRef(new Animated.Value(0)).current; // a step's pages: 0 in place, 1 off to the right
  const pathIn = useRef(new Animated.Value(0)).current; // the path coming back: 1 off to the left, 0 in place
  const [read, setRead] = useState<number[]>([]); // pages ticked in the open step
  const fade = useRef(new Animated.Value(1)).current; // the path is shown straight away: the card flip from the tree reveals it

  const pageDone = (pg: PathPage) => {
    const k = pageKey(lesson, pg);
    return (!k.watch || watched.includes(k.watch)) && (!k.tick || ticked.includes(k.tick));
  };
  const stopDone = (i: number) => stops[i].pages.every(pageDone);
  const canQuiz = watchKeys(skill).every((k) => watched.includes(k)) && sectionKeys(skill).every((k) => ticked.includes(k));
  const firstOpen = stops.findIndex((_, i) => !stopDone(i));

  const say = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(null), 1800);
  };
  const openStop = (i: number) => {
    Haptics.selectionAsync().catch(() => {});
    setOpen(i);
    const done = stops[i].pages.flatMap((pg, k) => (pageDone(pg) ? [k] : []));
    setRead(done);
    // open at the first page not yet ticked, or the first page if they're all done
    const first = stops[i].pages.findIndex((_, k) => !done.includes(k));
    setStartPage(first < 0 ? 0 : first);
    setPage(first < 0 ? 0 : first);
    slide.setValue(1);
    Animated.timing(slide, { toValue: 0, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };
  // slide the pages back out to the right, then bring the path in from the left
  const closeStop = (message?: string) => {
    Animated.timing(slide, { toValue: 1, duration: 650, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => {
      setOpen(null);
      pathIn.setValue(1);
      Animated.timing(pathIn, { toValue: 0, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      if (message) say(message);
    });
  };
  if (open !== null) {
    const st = stops[open];
    const allRead = st.pages.every((_, i) => read.includes(i));
    const finish = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      closeStop(`${st.title} done`);
    };
    // or carry straight on: the next step's pages slide in, or the quiz if everything is done (David, 21 Nov)
    const nextStop = open + 1 < stops.length ? stops[open + 1] : null;
    const goOn = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      if (nextStop) Animated.timing(slide, { toValue: 1, duration: 500, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => openStop(open + 1));
      else onStartQuiz();
    };
    const goOnLabel = nextStop ? `Next: ${nextStop.title}` : canQuiz ? 'On to the quiz' : null;
    // you can look back at any page, and forward as far as the first page not yet ticked
    const firstUnread = st.pages.findIndex((_, k) => !read.includes(k));
    const furthest = firstUnread < 0 ? st.pages.length - 1 : firstUnread;
    const turnTo = (i: number, animated = true) => pagerRef.current?.scrollTo({ x: i * width, animated });
    // tick a page as read (a video or animation must be watched first), then turn to the next one
    const tickPage = (i: number) => {
      const k = pageKey(lesson, st.pages[i]);
      if (k.watch && !watched.includes(k.watch)) return say('Watch it all the way through first');
      if (k.tick && !ticked.includes(k.tick)) onToggleTick(k.tick);
      if (!read.includes(i)) setRead([...read, i]);
      Haptics.selectionAsync().catch(() => {});
      if (i < st.pages.length - 1)
        setTimeout(() => {
          turnTo(i + 1);
          setPage(i + 1);
        }, 300);
    };
    const onTurned = (x: number) => {
      const i = Math.round(x / width);
      if (i > furthest) {
        // flicked ahead of a page not yet ticked: back it goes
        turnTo(furthest);
        setPage(furthest);
        return say(read.includes(furthest) ? 'Tick this page first' : `Tick page ${furthest + 1} first`);
      }
      if (i !== page) Haptics.selectionAsync().catch(() => {});
      setPage(i);
    };
    const translateX = slide.interpolate({ inputRange: [0, 1], outputRange: [0, width] });
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
          <View style={s.screenHeader}>
            <Pressable onPress={() => closeStop()} style={s.iconBtn} accessibilityRole="button" accessibilityLabel="Back to the knowledge path">
              <BackIcon />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={s.eyebrow}>
                {skill.title.toUpperCase()} · {open + 1} OF {stops.length + 1}
              </Text>
              <Text style={s.screenTitle}>{st.title}</Text>
            </View>
          </View>
          {/* The step opens out into pages side by side, like a book: tick a page and it turns to the next; flick back to reread */}
          <Animated.View style={{ flex: 1, transform: [{ translateX }] }}>
            <ScrollView
              key={open}
              ref={pagerRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              contentOffset={{ x: startPage * width, y: 0 }}
              onMomentumScrollEnd={(e) => onTurned(e.nativeEvent.contentOffset.x)}
              onLayout={(e) => {
                setPagerH(e.nativeEvent.layout.height);
                turnTo(page, false); // Android ignores contentOffset
              }}
              style={{ flex: 1 }}
            >
              {st.pages.map((pg, i) => {
                const last = i === st.pages.length - 1;
                return (
                  <View key={i} style={{ width, height: pagerH || undefined }}>
                    <ScrollView nestedScrollEnabled contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', paddingTop: 4, paddingBottom: 10 }}>
                      <View style={{ flexGrow: 1, justifyContent: 'space-between', paddingVertical: 10 }}>
                        {/* the page frame: a drape-blue border with a stitched edge, like a fenestrated drape round the field */}
                        <View pointerEvents="none" style={ps.frame} />
                        <View pointerEvents="none" style={ps.stitch} />
                        <View>
                          {st.pages.length > 1 && (
                            <Text style={[s.eyebrow, { paddingHorizontal: 20, paddingTop: 10, color: '#8FB3D6' }]}>
                              PAGE {i + 1} OF {st.pages.length}
                            </Text>
                          )}
                          <PathPageView skill={skill} lesson={lesson} pg={pg} watched={watched} onWatched={onWatched} />
                        </View>
                        <View style={{ paddingHorizontal: 20, paddingVertical: 20, gap: 14 }}>
                          <ReadCheck
                            checked={read.includes(i)}
                            label={pageKey(lesson, pg).watch ? 'I’ve watched this' : 'I’ve read this'}
                            waiting={!!pageKey(lesson, pg).watch && !watched.includes(pageKey(lesson, pg).watch as string)}
                            onPress={() => tickPage(i)}
                          />
                          {last && !allRead && <PrimaryButton label="Tick each page to finish" disabled />}
                          {last && allRead && goOnLabel && <PrimaryButton label={goOnLabel} onPress={goOn} />}
                          {last && allRead && <TextButton label="Back to the knowledge path" onPress={finish} />}
                        </View>
                      </View>
                    </ScrollView>
                  </View>
                );
              })}
            </ScrollView>
            {/* page dots: teal once ticked, the page you're on larger; tap one you can reach to turn to it */}
            {st.pages.length > 1 && (
              <View style={ps.dots}>
                {st.pages.map((_, i) => (
                  <Pressable
                    key={i}
                    hitSlop={6}
                    onPress={() => (i <= furthest ? (turnTo(i), setPage(i)) : say(`Tick page ${furthest + 1} first`))}
                    accessibilityRole="button"
                    accessibilityLabel={`Page ${i + 1}${read.includes(i) ? ', ticked' : ''}`}
                  >
                    <View style={[ps.dot, read.includes(i) && ps.dotDone, i === page && ps.dotOn]} />
                  </Pressable>
                ))}
              </View>
            )}
          </Animated.View>
          {toast && (
            <View pointerEvents="none" style={ps.toast}>
              <Text style={ps.toastText}>{toast}</Text>
            </View>
          )}
        </SafeAreaView>
      </View>
    );
  }

  // the path: stops zig-zag down the screen, quiz last
  const nodes = [...stops.map((st, i) => ({ kind: st.key as string, title: st.title, sub: st.sub, i })), { kind: 'quiz', title: 'Quiz', sub: `${skill.quiz.length} questions`, i: stops.length }];
  const xs = [0.5, 0.24, 0.66, 0.34];
  const pts = nodes.map((_, i) => ({ x: xs[i % xs.length] * width, y: 40 + i * 140 }));
  return (
    <Animated.View style={{ flex: 1, backgroundColor: C.bg, opacity: fade }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={s.screenHeader}>
          <Pressable onPress={onBack} style={s.iconBtn} accessibilityRole="button" accessibilityLabel="Back to skills">
            <BackIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={s.eyebrow}>
              {trackName(skill).toUpperCase()} · {skillMark(skill)}
            </Text>
            <Text style={s.screenTitle}>{skill.title}</Text>
          </View>
        </View>
        <Animated.ScrollView
          contentContainerStyle={{ height: 60 + nodes.length * 140 + 200 }}
          style={{ transform: [{ translateX: pathIn.interpolate({ inputRange: [0, 1], outputRange: [0, -width] }) }] }}
        >
          <Svg width={width} height={60 + nodes.length * 140} style={StyleSheet.absoluteFill}>
            <Path d={'M' + pts.map((p) => `${p.x} ${p.y + 42}`).join(' L')} stroke={C.border} strokeWidth={6} strokeDasharray="2 14" strokeLinecap="round" fill="none" />
          </Svg>
          {nodes.map((n, i) => {
            const isQuiz = n.kind === 'quiz';
            // steps open in order: one not yet reached stays locked until the step before is done (David, 21 Nov)
            const ahead = !isQuiz && firstOpen >= 0 && n.i > firstOpen && !stopDone(n.i);
            const state = isQuiz ? (canQuiz ? 'next' : 'locked') : stopDone(n.i) ? 'done' : n.i === firstOpen ? 'next' : ahead ? 'locked' : 'open';
            const lockedText = ahead ? `Finish ${stops[firstOpen].title} first` : undefined;
            return (
              <View key={n.kind} style={{ position: 'absolute', top: pts[i].y, left: 0, right: 0 }}>
                <PathNode
                  kind={n.kind}
                  title={n.title}
                  sub={n.sub}
                  state={state}
                  left={pts[i].x - 60}
                  lockedText={lockedText}
                  onPress={() => (isQuiz ? (canQuiz ? onStartQuiz() : say('Read, watch and see the summary first')) : ahead ? say(`Finish ${stops[firstOpen].title} first`) : openStop(n.i))}
                />
              </View>
            );
          })}
          <View style={{ position: 'absolute', top: 40 + nodes.length * 140, left: 16, right: 16 }}>
            <TakeFurtherCard />
          </View>
        </Animated.ScrollView>
        {toast && (
          <View pointerEvents="none" style={ps.toast}>
            <Text style={ps.toastText}>{toast}</Text>
          </View>
        )}
      </SafeAreaView>
    </Animated.View>
  );
}

const ps = StyleSheet.create({
  toast: { position: 'absolute', left: 16, right: 16, bottom: 40, padding: 14, borderRadius: 12, backgroundColor: C.card, borderWidth: 1, borderColor: C.gold, alignItems: 'center' },
  toastText: { color: C.goldSoft, fontWeight: '700', fontSize: 15 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: '#2C5A80', backgroundColor: C.card },
  box: { width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: '#8FB3D6', alignItems: 'center', justifyContent: 'center' },
  frame: { position: 'absolute', left: 4, right: 4, top: 0, bottom: 0, borderRadius: 20, borderWidth: 5, borderColor: '#2C5A80' },
  stitch: { position: 'absolute', left: 11, right: 11, top: 7, bottom: 7, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(200,225,245,0.35)', borderStyle: 'dashed' },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2E4357' },
  dotDone: { backgroundColor: C.teal },
  dotOn: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#BFE0FF' },
});

/* ================================================================ */
/* QUIZ                                                             */
/* ================================================================ */
/* ---------- Quiz feedback effects ---------- */
const BLOOD = '#9E1020';
const BLOOD_LIGHT = '#C8283A';

const BloodDrop = ({ size = 16 }: { size?: number }) => (
  <Svg width={size} height={size * 1.4} viewBox="0 0 20 28">
    <Path d="M10 0 C10 0 2 11 2 18 A8 8 0 0 0 18 18 C18 11 10 0 10 0 Z" fill={BLOOD_LIGHT} />
    <Path d="M6.5 18 C6.5 15.5 7.3 13.5 8.3 12" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={1.6} strokeLinecap="round" fill="none" />
  </Svg>
);

// Drips hanging from the top edge: position across the screen (0–1), length and width in px
const DRIPS = [
  { f: 0.06, L: 22, w: 14 },
  { f: 0.2, L: 58, w: 20 },
  { f: 0.34, L: 16, w: 12 },
  { f: 0.5, L: 76, w: 22 },
  { f: 0.66, L: 30, w: 16 },
  { f: 0.8, L: 62, w: 20 },
  { f: 0.94, L: 20, w: 14 },
];
const FALLING = [1, 3, 5]; // which drips let go of a falling drop

// A band across the top of the screen with drips hanging down from it
function dripPath(width: number, band: number) {
  const ds = DRIPS.map((d) => ({ x: d.f * width, L: d.L, w: d.w })).sort((a, b) => b.x - a.x); // right to left
  let p = `M0 0 H${width} V${band}`;
  for (const d of ds) {
    const r = d.w * 0.36; // bulb at the tip
    const tipY = band + d.L - r;
    p += ` L${d.x + d.w / 2} ${band}`;
    p += ` C${d.x + d.w / 4} ${band + d.L * 0.3} ${d.x + r * 0.6} ${band + d.L * 0.55} ${d.x + r} ${tipY}`;
    p += ` A${r} ${r} 0 0 1 ${d.x - r} ${tipY}`;
    p += ` C${d.x - r * 0.6} ${band + d.L * 0.55} ${d.x - d.w / 4} ${band + d.L * 0.3} ${d.x - d.w / 2} ${band}`;
  }
  return p + ` L0 ${band} Z`;
}

// Wrong answer: red flash, blood runs down from the top edge, drops break off and fall
function BleedOverlay({
  width,
  height,
  topInset,
  bleed,
  drops,
  flash,
}: {
  width: number;
  height: number;
  topInset: number;
  bleed: Animated.Value;
  drops: Animated.Value[];
  flash: Animated.Value;
}) {
  const band = topInset + 10;
  const svgH = band + Math.max(...DRIPS.map((d) => d.L)) + 4;
  // Grow downwards from the top edge (scale about the centre, then shift up to keep the top pinned)
  const scaleY = bleed.interpolate({ inputRange: [0, 0.25], outputRange: [0.04, 1], extrapolate: 'clamp' });
  const shiftY = bleed.interpolate({ inputRange: [0, 0.25], outputRange: [-(svgH * 0.96) / 2, 0], extrapolate: 'clamp' });
  const opacity = bleed.interpolate({ inputRange: [0, 0.01, 0.72, 1], outputRange: [0, 1, 1, 0] });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: BLOOD, opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.2] }) }]} />
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, width, height: svgH, opacity, transform: [{ translateY: shiftY }, { scaleY }] }}>
        <Svg width={width} height={svgH}>
          <Path d={dripPath(width, band)} fill={BLOOD} />
        </Svg>
      </Animated.View>
      {FALLING.map((di, k) => {
        const d = DRIPS[di];
        const v = drops[k];
        return (
          <Animated.View
            key={k}
            style={{
              position: 'absolute',
              left: d.f * width - 8,
              top: band + d.L - 12,
              opacity: v.interpolate({ inputRange: [0, 0.04, 0.8, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, height * 0.7] }) },
                { scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.5] }) },
              ],
            }}
          >
            <BloodDrop size={16} />
          </Animated.View>
        );
      })}
    </View>
  );
}

// Right answer: teal flash, scalpel blades burst out from the centre, big badge pops then rises away
function CelebrateOverlay({
  width,
  height,
  celebrate,
  badgeIn,
  badgeOut,
  flash,
  earnsBlades,
  perQuestion,
}: {
  width: number;
  height: number;
  celebrate: Animated.Value;
  badgeIn: Animated.Value;
  badgeOut: Animated.Value;
  flash: Animated.Value;
  earnsBlades: boolean;
  perQuestion: number; // blades for one correct answer in this quiz
}) {
  const cx = width / 2;
  const cy = height * 0.42;
  const N = 12;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: C.teal, opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.14] }) }]} />
      {Array.from({ length: N }).map((_, i) => {
        const a = (i / N) * Math.PI * 2 - Math.PI / 2;
        const dist = 130 + (i % 3) * 35;
        const deg = (a * 180) / Math.PI + 45; // the blade icon points up-right, so turn it to face outwards
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: cx - 18,
              top: cy - 18,
              opacity: celebrate.interpolate({ inputRange: [0, 0.06, 0.65, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: celebrate.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * dist] }) },
                { translateY: celebrate.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * dist] }) },
                { rotate: celebrate.interpolate({ inputRange: [0, 1], outputRange: [`${deg - 120}deg`, `${deg}deg`] }) },
                { scale: celebrate.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0.3, 1.25, 0.9] }) },
              ],
            }}
          >
            <BladeIcon size={36} solid />
          </Animated.View>
        );
      })}
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: cy - 54,
          alignItems: 'center',
          opacity: Animated.multiply(badgeIn, badgeOut.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })),
          transform: [
            { translateY: badgeOut.interpolate({ inputRange: [0, 1], outputRange: [0, -170] }) },
            { scale: badgeIn.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
          ],
        }}
      >
        <View style={s.bigBadge}>
          {earnsBlades ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <BladeIcon size={34} />
                <Text style={s.bigBadgeNum}>+{perQuestion}</Text>
              </View>
              <Text style={s.bigBadgeLabel}>BLADES</Text>
            </>
          ) : (
            <Text style={s.bigBadgeNum}>Correct!</Text>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

// The way back to a lesson after the quiz: "Rewatch the video" for the foundation skills, "Back to the lesson" on the branches
const reviewLabel = (sk: Skill) => (sk.branch ? 'Back to the lesson' : `Rewatch ${watchedPhrase(sk)}`);

function shuffle<T>(arr: T[]) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function QuizScreen({
  skill,
  earnsBlades,
  onClose,
  onRewatch,
  onPassed,
}: {
  skill: Skill;
  earnsBlades: boolean; // false on retakes, so we don't show "+4" when no blades are awarded
  onClose: () => void;
  onRewatch: () => void;
  onPassed: (score: number) => void;
}) {
  const quiz = skill.quiz;
  const total = quiz.length;
  const needed = Math.ceil(total * PASS_MARK);
  const [attempt, setAttempt] = useState(0);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);

  // Shuffle the answer order on every attempt, so the right answer moves around.
  const orders = useMemo(() => quiz.map((q) => shuffle(q.options.map((_, i) => i))), [attempt, quiz]);

  const q = quiz[idx];
  const order = orders[idx];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const correctPos = order.indexOf(q.answer);
  const score = results.filter(Boolean).length;
  const passed = score >= needed;
  const last = idx === total - 1;

  // Animation values
  const shake = useRef(new Animated.Value(0)).current; // wrong answer: side-to-side
  const pop = useRef(new Animated.Value(1)).current; // right answer: quick scale pop
  const burst = useRef(new Animated.Value(0)).current; // right answer: ring that spreads out
  const celebrate = useRef(new Animated.Value(0)).current; // right answer: blades burst from the centre
  const badgeIn = useRef(new Animated.Value(0)).current; // right answer: big "+4 BLADES" badge pops in
  const badgeOut = useRef(new Animated.Value(0)).current; // ...then rises away
  const goodFlash = useRef(new Animated.Value(0)).current;
  const bleed = useRef(new Animated.Value(0)).current; // wrong answer: blood runs from the top edge
  const drops = useRef(FALLING.map(() => new Animated.Value(0))).current; // ...and drops fall
  const badFlash = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current; // shows the right answer after a wrong one
  const panel = useRef(new Animated.Value(0)).current; // explanation slides up
  const ring = useRef(new Animated.Value(0)).current; // results score ring

  const { width: screenW, height: screenH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});
  }, []);

  // Clear any effect still running (e.g. tapping Next mid-animation)
  const resetFx = () => {
    [celebrate, badgeIn, badgeOut, goodFlash, bleed, badFlash, ...drops].forEach((v) => {
      v.stopAnimation();
      v.setValue(0);
    });
  };

  const buzz = (type: 'select' | 'success' | 'error') => {
    const p =
      type === 'select'
        ? Haptics.selectionAsync()
        : Haptics.notificationAsync(type === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
    p.catch(() => {});
  };

  const check = () => {
    if (picked === null) return;
    const correct = order[picked] === q.answer;
    const r = results.slice();
    r[idx] = correct;
    setResults(r);
    setChecked(true);

    panel.setValue(0);
    Animated.spring(panel, { toValue: 1, friction: 7, tension: 60, useNativeDriver: true }).start();

    if (correct) {
      buzz('success');
      pop.setValue(1);
      burst.setValue(0);
      resetFx();
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pop, { toValue: 1.05, duration: 120, useNativeDriver: true }),
          Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }),
        ]),
        Animated.timing(burst, { toValue: 1, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start();
      if (!reduceMotion) {
        Animated.parallel([
          Animated.timing(celebrate, { toValue: 1, duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
          Animated.sequence([
            Animated.spring(badgeIn, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
            Animated.delay(450),
            Animated.timing(badgeOut, { toValue: 1, duration: 500, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(goodFlash, { toValue: 1, duration: 90, useNativeDriver: true }),
            Animated.timing(goodFlash, { toValue: 0, duration: 450, useNativeDriver: true }),
          ]),
        ]).start();
      }
    } else {
      buzz('error');
      resetFx();
      if (!reduceMotion) {
        Animated.parallel([
          Animated.timing(bleed, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: true }),
          Animated.stagger(
            170,
            drops.map((d) =>
              Animated.sequence([Animated.delay(380), Animated.timing(d, { toValue: 1, duration: 750, easing: Easing.in(Easing.quad), useNativeDriver: true })]),
            ),
          ),
          Animated.sequence([
            Animated.timing(badFlash, { toValue: 1, duration: 90, useNativeDriver: true }),
            Animated.timing(badFlash, { toValue: 0, duration: 500, useNativeDriver: true }),
          ]),
        ]).start();
      }
      shake.setValue(0);
      Animated.sequence([10, -10, 7, -7, 3, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true }))).start();
      pulse.setValue(1);
      Animated.sequence([
        Animated.delay(380),
        Animated.timing(pulse, { toValue: 1.04, duration: 170, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 170, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1.04, duration: 170, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 170, useNativeDriver: true }),
      ]).start();
    }
  };

  // Results screen: score ring springs in, with a buzz if passed
  useEffect(() => {
    if (!done) return;
    ring.setValue(0);
    Animated.spring(ring, { toValue: 1, friction: 5, tension: 50, useNativeDriver: true }).start();
    buzz(passed ? 'success' : 'error');
  }, [done]);
  const next = () => {
    resetFx();
    if (last) setDone(true);
    else {
      setIdx(idx + 1);
      setPicked(null);
      setChecked(false);
    }
  };
  const retry = () => {
    resetFx();
    setAttempt(attempt + 1);
    setIdx(0);
    setPicked(null);
    setChecked(false);
    setResults([]);
    setDone(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <View style={s.screenHeader}>
          <Pressable onPress={onClose} style={s.iconBtn} accessibilityRole="button" accessibilityLabel="Leave quiz">
            <CloseIcon />
          </Pressable>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[s.quizMeta, { flexShrink: 1, marginRight: 10 }]} numberOfLines={1}>{skill.title} quiz · {Math.round(PASS_MARK * 100)}% to pass</Text>
              <Text style={[s.quizMeta, { flexShrink: 0 }]}>{done ? 'Results' : `${idx + 1} of ${total}`}</Text>
            </View>
            <View style={s.segments}>
              {quiz.map((_, i) => {
                const r = results[i];
                const bg = r === true ? C.teal : r === false ? C.red : i === idx && !done ? C.blue : C.border;
                return <View key={i} style={[s.segment, { backgroundColor: bg }]} />;
              })}
            </View>
          </View>
        </View>

        {!done ? (
          <>
            <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 20, gap: 10 }}>
              {q.image ? (
                <Image
                  source={q.image}
                  style={[s.quizImage, { width: screenW - 32, height: Math.round((screenW - 32) / photoAspect(q.image)) }]}
                  resizeMode="contain"
                  accessibilityLabel="Picture for this question"
                />
              ) : null}
              <Text style={s.question}>{q.q}</Text>
              <View style={{ height: 8 }} />
              {order.map((optIndex, pos) => {
                let bg = C.card,
                  border = C.border,
                  badgeBg = C.locked,
                  badgeFg = C.muted;
                if (!checked && picked === pos) {
                  bg = C.blueDeep;
                  border = C.blue;
                  badgeBg = C.blue;
                  badgeFg = C.ink;
                }
                if (checked && pos === correctPos) {
                  bg = C.tealDeep;
                  border = C.teal;
                  badgeBg = C.teal;
                  badgeFg = C.ink;
                }
                if (checked && picked === pos && pos !== correctPos) {
                  bg = C.wrongBg;
                  border = C.red;
                  badgeBg = C.red;
                  badgeFg = '#FFFFFF';
                }
                const isPicked = picked === pos;
                const gotIt = !!results[idx];
                let anim = null;
                if (checked && isPicked) anim = gotIt ? { transform: [{ scale: pop }] } : { transform: [{ translateX: shake }] };
                else if (checked && pos === correctPos && !gotIt) anim = { transform: [{ scale: pulse }] };
                return (
                  <Animated.View key={optIndex} style={anim}>
                    <Pressable
                      onPress={() => {
                        if (checked) return;
                        if (picked !== pos) buzz('select');
                        setPicked(pos);
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isPicked }}
                      style={[s.option, { backgroundColor: bg, borderColor: border }]}
                    >
                      <View style={[s.optionBadge, { backgroundColor: badgeBg }]}>
                        <Text style={[s.optionLetter, { color: badgeFg }]}>{letters[pos]}</Text>
                      </View>
                      <Text style={s.optionText}>{q.options[optIndex]}</Text>
                    </Pressable>
                    {checked && isPicked && gotIt && (
                      <>
                        <Animated.View
                          pointerEvents="none"
                          style={[
                            StyleSheet.absoluteFill,
                            s.burst,
                            {
                              opacity: burst.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
                              transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }],
                            },
                          ]}
                        />
                      </>
                    )}
                  </Animated.View>
                );
              })}
            </ScrollView>

            <View style={[s.footer, { gap: 12 }]}>
              {checked && (
                <Animated.View
                  style={[
                    s.feedback,
                    results[idx] ? { backgroundColor: C.tealDeep, borderColor: C.teal } : { backgroundColor: C.wrongBg, borderColor: C.red },
                    { opacity: panel, transform: [{ translateY: panel.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] },
                  ]}
                >
                  <Text style={[s.feedbackTitle, { color: results[idx] ? C.tealSoft : '#FFB3B5' }]}>
                    {results[idx] ? 'Correct' : `Not quite – the answer is ${letters[correctPos]}`}
                  </Text>
                  <Text style={s.feedbackText}>{q.why}</Text>
                </Animated.View>
              )}
              {!checked ? (
                <PrimaryButton label="Check answer" disabled={picked === null} onPress={check} />
              ) : (
                <PrimaryButton label={last ? 'See my result' : 'Next question'} onPress={next} />
              )}
            </View>
          </>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: 16 }}>
            <Animated.View
              style={[
                s.scoreRing,
                { borderColor: passed ? C.teal : C.red, opacity: ring, transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] },
              ]}
            >
              <Text style={s.scoreBig}>
                {score}/{total}
              </Text>
              <Text style={s.scoreSmall}>{Math.round((score / total) * 100)}%</Text>
            </Animated.View>
            <Text style={s.resultTitle}>{passed ? 'Quiz passed' : 'Not quite there'}</Text>
            <Text style={s.resultText}>
              {passed
                ? `You needed ${needed} out of ${total} to pass. Nicely done.`
                : `You need ${needed} out of ${total} (${Math.round(PASS_MARK * 100)}%) to unlock the next skill. Have another go – ${
                    skill.branch ? 'going back over the lesson' : `rewatching ${watchedPhrase(skill)}`
                  } may help.`}
            </Text>
            <View style={[s.footer, { marginTop: 'auto', alignSelf: 'stretch', paddingHorizontal: 0, gap: 6 }]}>
              {passed ? (
                <PrimaryButton label="Sign off this skill" color={C.teal} onPress={() => onPassed(score)} />
              ) : (
                <>
                  <PrimaryButton label="Try the quiz again" onPress={retry} />
                  <TextButton label={reviewLabel(skill)} onPress={onRewatch} />
                </>
              )}
            </View>
          </View>
        )}
      </SafeAreaView>
      <CelebrateOverlay
        width={screenW}
        height={screenH}
        celebrate={celebrate}
        badgeIn={badgeIn}
        badgeOut={badgeOut}
        flash={goodFlash}
        earnsBlades={earnsBlades}
        perQuestion={Math.round(SKILL_BLADES / total)}
      />
      <BleedOverlay width={screenW} height={screenH} topInset={insets.top} bleed={bleed} drops={drops} flash={badFlash} />
    </View>
  );
}

/* ================================================================ */
/* SIGNED OFF                                                       */
/* ================================================================ */
type Result = { score: number; earned: number; prevRank: number; newRank: number; total: number; date: Date };

function SignedOffScreen({
  skill,
  result,
  name,
  onSaveName,
  onContinue,
  onRewatch,
  onSurprise,
}: {
  skill: Skill;
  result: Result;
  name: string;
  onSaveName: (name: string) => void;
  onContinue: () => void;
  onRewatch: () => void;
  onSurprise: () => void;
}) {
  const trauma = skill.branch === 'ec' ? { first: ecFirst(ecSpokeOf(skill.number)), titles: EC_SPOKES[ecSpokeOf(skill.number)].skills.map((sk) => sk.title) } : skill.branch === 'dcs' ? { first: DCS_FIRST, titles: DCS_SPOKE } : skill.branch === 'blood' ? { first: BLOOD_FIRST, titles: BLOOD_SPOKE } : skill.branch === 'rtx' ? { first: RTX_FIRST, titles: RTX_SPOKE } : null;
  const traumaNext = trauma ? trauma.titles[skill.number - trauma.first + 1] : undefined;
  const nextSkill: { mark: string; title: string; branch?: 'red' } | undefined =
    trauma ? (traumaNext ? { mark: String(skill.number - trauma.first + 2), title: traumaNext } : undefined) : PATH[skill.number]; // the skill after this one (PATH is 0-based, skill numbers start at 1)
  const nextRed = nextSkill?.branch === 'red';
  const opensChallenges = !DCS_ONLY && skill.number === TRUNK.length; // finishing the foundation skills sets the challenges loose
  const promoted = !DCS_ONLY && result.newRank > result.prevRank;
  const rank = LADDER[result.newRank];
  const next = LADDER[result.newRank + 1];
  const perfect = result.score === skill.quiz.length;
  const [askName, setAskName] = useState(false);
  const [making, setMaking] = useState(false);
  const [certUri, setCertUri] = useState<string | null>(null); // the finished PDF, ready to save or share

  // Step 1: make the PDF (no pop-ups, so it can't clash with the name box closing)
  const makeCertificate = async (who: string) => {
    setCertUri(null);
    setMaking(true);
    try {
      const uri = await createCertificate({ name: who, skill, score: result.score, total: skill.quiz.length, date: result.date });
      setCertUri(uri);
    } catch (e) {
      Alert.alert('Certificate', "Sorry, the certificate couldn't be created on this device.");
    } finally {
      setMaking(false);
    }
  };

  // Step 2: open the share menu when they tap "Save or share"
  const shareCert = async () => {
    if (!certUri) return;
    try {
      await shareCertificateFile(certUri, skill.title);
    } catch (e) {
      Alert.alert('Certificate', "Sorry, the share menu couldn't be opened on this device.");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ alignItems: 'center', paddingHorizontal: 16, paddingBottom: 16 }}>
          <View style={{ marginTop: 40 }}>
            <View style={s.bigLock}>
              <OpenLockIcon />
            </View>
            <View style={s.bigStamp}>
              <CheckIcon size={26} color="#2A2004" />
              <Text style={s.bigStampText}>SIGNED OFF</Text>
            </View>
          </View>

          <Text style={[s.eyebrow, { color: C.tealSoft, marginTop: 18 }]}>SKILL {skillMark(skill)} SIGNED OFF</Text>
          <Text style={s.resultTitle}>{skill.title} done</Text>
          <Text style={s.resultText}>
            You've watched {watchedPhrase(skill)} and passed the quiz.
            {trauma
              ? nextSkill
                ? ` Next up: ${nextSkill.title}.`
                : ` That completes ${trackName(skill).toLowerCase()}.`
              : skill.number === TRUNK.length
              ? ' That completes the foundation skills and opens the two branches.'
              : nextSkill
              ? ` ${nextSkill.title} is now open on your tree.`
              : ' That completes the suturing and tying skills.'}
          </Text>

          {!DCS_ONLY && (
          <View style={s.tiles}>
            <View style={s.tile}>
              <RankIcon size={28} />
              <View style={{ flex: 1 }}>
                <Text style={[s.tileBig, { color: C.goldSoft, fontSize: 15 }]}>{promoted ? `Now ${rank.short}` : rank.short}</Text>
                <Text style={s.tileSmall}>{next ? `${next.at - result.total} blades to ${next.name}` : 'Top rank'}</Text>
              </View>
            </View>
            <View style={s.tile}>
              <BladeIcon size={28} />
              <View style={{ flex: 1 }}>
                <Text style={s.tileBig}>+{result.earned}</Text>
                <Text style={s.tileSmall}>{result.earned === 0 ? 'Already earned' : perfect ? 'Inc. perfect bonus' : 'Blades earned'}</Text>
              </View>
            </View>
          </View>
          )}

          {nextSkill && (
            <View style={[s.unlockCard, nextRed && { backgroundColor: '#3A1419', borderColor: C.red }]}>
              <View style={[s.unlockIcon, nextRed && { backgroundColor: '#7A222C' }]}>
                <ScalpelIcon size={24} color={nextRed ? '#FFC2C4' : '#BFE0FF'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.eyebrow, { color: nextRed ? '#F6CFD1' : '#BFE0FF' }]}>{nextRed ? 'UNLOCKED · SUTURING AND TYING' : 'UNLOCKED'}</Text>
                <Text style={{ color: C.text, fontSize: 15, fontWeight: '600', marginTop: 2 }}>
                  <Text style={{ color: nextRed ? C.redSoft : C.blueSoft }}>{nextSkill.mark} </Text> {nextSkill.title}
                </Text>
              </View>
            </View>
          )}

          {opensChallenges && (
            <Pressable
              onPress={onSurprise}
              accessibilityRole="button"
              accessibilityLabel="Challenges unlocked. Try a surprise challenge now"
              style={[s.unlockCard, { backgroundColor: C.goldDeep, borderColor: C.gold }]}
            >
              <View style={[s.unlockIcon, { backgroundColor: C.gold }]}>
                <StopwatchIcon size={24} color="#2A2004" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.eyebrow, { color: C.goldSoft }]}>{MORE_CHALLENGES} MORE CHALLENGES UNLOCKED</Text>
                <Text style={{ color: C.text, fontSize: 15, fontWeight: '600', marginTop: 2 }}>Try a surprise challenge</Text>
                <Text style={s.tileSmall}>From now on the gold stopwatch can hide anywhere on your tree. Find it for a surprise challenge against the clock.</Text>
              </View>
              <ChevronRight />
            </Pressable>
          )}

          {/* Add it to your portfolio (not in the Damage control demo: its 12-month certificate comes later) */}
          {!DCS_ONLY && (<>
          <View style={[s.portfolioCard, certUri ? { borderColor: C.gold } : null]}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <CertificateIcon size={30} />
              <View style={{ flex: 1 }}>
                <Text style={[s.eyebrow, { color: C.goldSoft }]}>ADD IT TO YOUR PORTFOLIO</Text>
                <Text style={s.furtherTitle}>{certUri ? 'Your certificate is ready' : 'Get your certificate'}</Text>
              </View>
              {certUri ? (
                <View style={[s.stepDot, { backgroundColor: C.gold, borderColor: C.gold }]}>
                  <CheckIcon color="#2A2004" />
                </View>
              ) : null}
            </View>
            {certUri ? (
              <Text style={s.furtherText}>
                It's a PDF. Tap Save or share, then choose Save to Files to keep it on your phone, or Mail to send it to
                yourself – ready to upload to your ISCP, Horus or medical school e-portfolio.
              </Text>
            ) : (
              <Text style={s.furtherText}>
                A PDF certificate for this skill, with your name, score and date – evidence of training for your ISCP, Horus or
                medical school e-portfolio.
              </Text>
            )}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {certUri ? (
                <Pressable onPress={shareCert} accessibilityRole="button" style={[s.smallBtn, { backgroundColor: C.gold, borderColor: C.gold, flex: 1.3 }]}>
                  <Text style={[s.smallBtnText, { color: '#2A2004' }]}>Save or share</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => (name ? makeCertificate(name) : setAskName(true))}
                  disabled={making}
                  accessibilityRole="button"
                  style={[s.smallBtn, { backgroundColor: C.gold, borderColor: C.gold, flex: 1.3 }]}
                >
                  <Text style={[s.smallBtnText, { color: '#2A2004' }]}>{making ? 'Making your PDF…' : 'Get certificate'}</Text>
                </Pressable>
              )}
              <Pressable onPress={() => openLink(ISCP_URL)} accessibilityRole="link" style={[s.smallBtn, { flex: 1 }]}>
                <Text style={s.smallBtnText}>Open ISCP</Text>
                <ExternalIcon size={13} color={C.text} />
              </Pressable>
            </View>
            {certUri ? (
              <Pressable onPress={() => setAskName(true)} accessibilityRole="button" hitSlop={8}>
                <Text style={[s.tileSmall, { textAlign: 'center', color: C.goldSoft }]}>Name not right? Change it and remake the certificate</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
            <TakeFurtherCard />
          </View>
          </>)}
        </ScrollView>

        {/* Always back to the tree (via the new grade if promoted), so the home screen comes round often */}
        <View style={[s.footer, { gap: 6 }]}>
          {promoted ? (
            <PrimaryButton label="You've been promoted – see your new grade" color={C.gold} textColor="#2A2004" onPress={onContinue} />
          ) : (
            <PrimaryButton label={DCS_ONLY ? 'Back to your skills' : 'Back to your tree'} onPress={onContinue} />
          )}
          <TextButton label={reviewLabel(skill)} onPress={onRewatch} />
        </View>
      </SafeAreaView>

      <NameModal
        visible={askName}
        initial={name}
        onCancel={() => setAskName(false)}
        onSave={(n) => {
          setAskName(false);
          onSaveName(n);
          makeCertificate(n);
        }}
      />
    </View>
  );
}

/* ================================================================ */
/* PROMOTION                                                        */
/* ================================================================ */
function PromotionScreen({ blades, onContinue }: { blades: number; onContinue: () => void }) {
  const cur = rankIndex(blades);
  const rank = LADDER[cur];
  const next = LADDER[cur + 1];
  const rows = [cur + 1, cur, cur - 1].filter((i) => i >= 0 && i < LADDER.length);
  const toNext = next ? Math.round(((blades - rank.at) / (next.at - rank.at)) * 100) : 100;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 16 }}>
        <Text style={[s.eyebrow, { color: C.gold, marginTop: 48, letterSpacing: 2.4 }]}>PROMOTED</Text>
        <View style={s.rankBadge}>
          <RankIcon size={54} />
          <Text style={s.rankBadgeText}>{rank.short}</Text>
        </View>
        <Text style={s.resultTitle}>You're now {article(rank.name)} {rank.name}</Text>
        <Text style={s.resultText}>
          Rank {cur + 1} of {LADDER.length}
        </Text>

        <View style={s.ladderCard}>
          {next && <Text style={[s.tileSmall, { textAlign: 'center', paddingBottom: 10 }]}>{LADDER.length - (cur + 1)} more ranks up to Professor</Text>}
          <View style={{ gap: 8 }}>
            {rows.map((i) => {
              const kind = i < cur ? 'done' : i === cur ? 'current' : 'next';
              const st =
                kind === 'current'
                  ? { bg: C.goldDeep, border: C.gold, dot: C.gold, name: C.goldSoft, note: 'Your rank now' }
                  : kind === 'done'
                  ? { bg: '#0F1A26', border: C.border, dot: C.teal, name: C.muted, note: 'Passed' }
                  : { bg: C.card, border: C.lockedBorder, dot: C.locked, name: C.text, note: 'Next rank' };
              return (
                <View key={i} style={[s.ladderRow, { backgroundColor: st.bg, borderColor: st.border }]}>
                  <View style={[s.ladderDot, { backgroundColor: st.dot }]}>
                    {kind === 'done' && <CheckIcon size={15} />}
                    {kind === 'current' && <RankIcon size={16} color="#2A2004" />}
                    {kind === 'next' && <LockIcon size={12} color={C.muted} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: st.name, fontSize: 14.5, fontWeight: '700' }}>{LADDER[i].name}</Text>
                    <Text style={s.tileSmall}>{st.note}</Text>
                  </View>
                  <Text style={s.tileSmall}>{LADDER[i].at} blades</Text>
                </View>
              );
            })}
          </View>
          {next && (
            <View style={{ marginTop: 14 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={s.tileSmall}>Progress to {next.name}</Text>
                <Text style={s.tileSmall}>
                  {blades} / {next.at} blades
                </Text>
              </View>
              <View style={[s.progressTrack, { flex: 0, marginTop: 6 }]}>
                <View style={[s.progressFill, { width: `${Math.max(3, toNext)}%` as `${number}%`, backgroundColor: C.gold }]} />
              </View>
            </View>
          )}
        </View>

        <View style={[s.footer, { marginTop: 'auto', alignSelf: 'stretch', paddingHorizontal: 0 }]}>
          <PrimaryButton label="Back to your tree" onPress={onContinue} />
        </View>
      </SafeAreaView>
    </View>
  );
}

/* ================================================================ */
/* LOGBOOK – every skill, when it was signed off, and its certificate */
/* ================================================================ */
type SkillRecord = { score: number; total: number; date: Date }; // the best pass for one skill

function shortDate(d: Date) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

type RowState = 'done' | 'next' | 'locked';

// One line of the logbook: a gold stamp, date and score once signed off, and the certificate button
function LogRow({
  marker,
  markerStyle,
  title,
  state,
  note,
  record,
  making,
  onSave,
}: {
  marker: string;
  markerStyle: object;
  title: string;
  state: RowState;
  note?: string; // shown when it isn't signed off yet
  record?: SkillRecord;
  making?: boolean;
  onSave?: () => void;
}) {
  const done = state === 'done' && !!record;
  const pct = record ? Math.round((record.score / record.total) * 100) : 0;
  return (
    <View style={[s.logRow, done && s.logRowDone]}>
      <View style={{ width: 40, alignItems: 'center' }}>
        {done ? (
          <View style={s.logStamp}>
            <StampIcon size={30} />
          </View>
        ) : state === 'next' ? (
          <View style={[s.logBadge, { borderColor: C.blue, backgroundColor: C.blueDeep }]}>
            <ScalpelIcon size={16} color={C.blueSoft} />
          </View>
        ) : (
          <View style={s.logBadge}>
            <LockIcon size={11} color={C.muted} />
          </View>
        )}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={s.titleRow} accessible accessibilityLabel={`${marker}. ${title}`}>
          <Text style={[s.branchNum, markerStyle]}>{marker}</Text>
          <Text style={[s.logTitle, state === 'locked' && { color: C.muted }]}>{title}</Text>
        </View>
        {done && record ? (
          <>
            <Text style={s.logMeta}>
              Signed off {shortDate(record.date)} · Score {record.score}/{record.total} ({pct}%)
            </Text>
            {onSave ? (
              <Pressable
                onPress={onSave}
                disabled={making}
                accessibilityRole="button"
                accessibilityLabel={`Save certificate for ${title}`}
                style={s.logCertBtn}
              >
                <CertificateIcon size={18} color="#2A2004" />
                <Text style={s.logCertText}>{making ? 'Making your PDF…' : 'Save certificate'}</Text>
              </Pressable>
            ) : null}
          </>
        ) : (
          <Text style={[s.logMeta, state === 'next' ? { color: C.blueSoft } : { color: '#6E8498' }]}>{note}</Text>
        )}
      </View>
    </View>
  );
}

function LogSection({ title, count, color = C.text }: { title: string; count: string; color?: string }) {
  return (
    <View style={s.logSectionHead}>
      <Text style={[s.sectionHeading, { color, flexShrink: 1 }]}>{title}</Text>
      <Text style={s.tileSmall}>{count}</Text>
    </View>
  );
}

// The Purse tab: medals from the challenges (challengeRules.tsx), and the coins won from the famous surgeons who pop up on the home screen
function PurseScreen({ met, won, bests, onTab, onOpenAbout, onOpenSurgeon }: { met: SurgeonId[]; won: SurgeonId[]; bests: Record<StationId, number | null>; onTab: (tab: Tab) => void; onOpenAbout: () => void; onOpenSurgeon: (id: SurgeonId) => void }) {
  const mc = medalCount(bests);
  const champ = isChampion(bests);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={s.screenHeader}>
          <View style={{ flex: 1 }}>
            <Text style={s.eyebrow}>MEDALS AND COINS</Text>
            <Text style={s.screenTitle}>Purse</Text>
          </View>
          <PurseIcon size={46} />
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 10 }}>
          <LogSection title="Challenge medals" count={`${mc.won} of ${mc.total} won${mc.gold ? ` · ${mc.gold} gold` : ''}`} color={C.goldSoft} />
          <View style={[s.logSummary, { paddingVertical: 14 }]}>
            <MedalCollection bests={bests} />
          </View>
          <View style={[s.logSummary, { borderColor: champ ? C.gold : C.border, backgroundColor: champ ? C.goldDeep : C.card }]}>
            <Text style={{ color: C.goldSoft, fontWeight: '800', fontSize: 14 }}>{champ ? 'Challenge champion!' : 'Challenge champion'}</Text>
            <Text style={s.tileSmall}>{champ ? 'Gold in every challenge. Outstanding.' : 'Win gold in every challenge. Find the stopwatch on your tree to play.'}</Text>
          </View>
          <LogSection title="Coin collection" count={`${won.length} of ${SURGEONS.length} won`} color={C.goldSoft} />
          <CoinCollection won={won} met={met} onOpen={(id) => onOpenSurgeon(id)} />
        </ScrollView>
      </SafeAreaView>
      <TabBar active="purse" onSelect={onTab} onOpenAbout={onOpenAbout} />
    </View>
  );
}

function LogbookScreen({
  completed,
  blueDone,
  blades,
  records,
  name,
  onSaveName,
  onTab,
  onOpenAbout,
  bests,
  met,
  won,
  onOpenSurgeon,
}: {
  completed: number;
  blueDone: number[];
  blades: number;
  records: Record<number, SkillRecord>;
  name: string;
  onSaveName: (name: string) => void;
  onTab: (tab: Tab) => void;
  onOpenAbout: () => void;
  bests: Record<StationId, number | null>;
  met: SurgeonId[]; // famous surgeons met so far
  won: SurgeonId[]; // their coins won
  onOpenSurgeon: (id: SurgeonId) => void;
}) {
  const [askName, setAskName] = useState(false);
  const played = STATION_IDS.filter((id) => bests[id] !== null); // only the challenges they've come across
  const [making, setMaking] = useState<number | null>(null); // the skill whose PDF is being made
  const rank = LADDER[rankIndex(blades)];
  const pct = Math.max(4, Math.round(((completed + blueDone.length) / TOTAL_SKILLS) * 100));
  const trunkDone = Math.min(completed, TRUNK.length);
  const redDone = Math.max(0, Math.min(completed - TRUNK.length, RED_BRANCH.length));
  const branchNote = completed < TRUNK.length ? 'Opens after the five foundation skills' : 'Coming soon';

  const trunkState = (i: number): RowState => (i < completed ? 'done' : i === completed ? 'next' : 'locked');

  // Make the PDF, then open the share menu straight away (Save to Files, Mail…)
  const saveCertificate = async (skill: Skill, record: SkillRecord) => {
    if (making !== null) return;
    if (!name) {
      setAskName(true); // name first; then they tap Save certificate again
      return;
    }
    setMaking(skill.number);
    let uri: string;
    try {
      uri = await createCertificate({ name, skill, score: record.score, total: record.total, date: record.date });
    } catch (e) {
      setMaking(null);
      Alert.alert('Certificate', "Sorry, the certificate couldn't be created on this device.");
      return;
    }
    setMaking(null);
    try {
      await shareCertificateFile(uri, skill.title);
    } catch (e) {
      Alert.alert('Certificate', "Sorry, the share menu couldn't be opened on this device.");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={s.screenHeader}>
          <View style={{ flex: 1 }}>
            <Text style={s.eyebrow}>YOUR TRAINING RECORD</Text>
            <Text style={s.screenTitle}>Logbook</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 10 }}>
          {/* Summary: skills signed off, blades and grade */}
          <View style={s.logSummary}>
            <View style={{ flexDirection: 'row' }}>
              <View style={s.stat} accessible accessibilityLabel={`${completed + blueDone.length} of ${TOTAL_SKILLS} skills signed off`}>
                <View style={s.statStamp}>
                  <StampIcon size={20} />
                </View>
                <Text style={s.statBig}>
                  {completed + blueDone.length}
                  <Text style={s.statOf}> / {TOTAL_SKILLS}</Text>
                </Text>
                <Text style={s.statSmall}>Signed off</Text>
              </View>
              <View style={s.stat} accessible accessibilityLabel={`${blades} blades`}>
                <BladeIcon size={24} />
                <Text style={s.statBig}>{blades}</Text>
                <Text style={s.statSmall}>Blades</Text>
              </View>
              <View style={s.stat} accessible accessibilityLabel={`Grade: ${rank.name}`}>
                <RankIcon size={24} />
                <Text style={[s.statBig, { color: C.goldSoft }]}>{rank.short}</Text>
                <Text style={s.statSmall}>Grade</Text>
              </View>
            </View>
            <View style={[s.progressTrack, { flex: 0, marginTop: 14 }]}>
              <View style={[s.progressFill, { width: `${pct}%` as `${number}%` }]} />
            </View>
          </View>

          {/* Whose name goes on the certificates, and where they go */}
          <View style={[s.portfolioCard, { marginTop: 0 }]}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <CertificateIcon size={30} />
              <View style={{ flex: 1 }}>
                <Text style={[s.eyebrow, { color: C.goldSoft }]}>{name ? 'CERTIFICATES ARE MADE OUT TO' : 'CERTIFICATES'}</Text>
                <Text style={s.furtherTitle} numberOfLines={2}>
                  {name || 'Add your name to save them'}
                </Text>
              </View>
              {name ? (
                <Pressable
                  onPress={() => setAskName(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Change the name on your certificates"
                  style={[s.smallBtn, { minHeight: 36, paddingHorizontal: 12 }]}
                >
                  <Text style={s.smallBtnText}>Change</Text>
                </Pressable>
              ) : null}
            </View>
            {!name ? (
              <Pressable onPress={() => setAskName(true)} accessibilityRole="button" style={[s.smallBtn, { backgroundColor: C.gold, borderColor: C.gold }]}>
                <Text style={[s.smallBtnText, { color: '#2A2004' }]}>Add your name</Text>
              </Pressable>
            ) : null}
            <Text style={s.furtherText}>
              {completed === 0
                ? 'Sign off a skill and its certificate will be ready to save here.'
                : 'Tap Save certificate next to a skill, then choose Save to Files to keep it on your phone, or Mail to send it to yourself.'}
            </Text>
          </View>

          <LogSection title="Foundation skills" count={`${trunkDone} of ${TRUNK.length}`} />
          {TRUNK.map((t, i) => {
            const number = i + 1;
            const record = records[number];
            const skill = SKILLS[i] as Skill | undefined;
            const st = trunkState(i);
            return (
              <LogRow
                key={t.title}
                marker={`${number}`}
                markerStyle={{ color: C.blueSoft }}
                title={t.title}
                state={st}
                note={st === 'next' ? (skill ? 'Next up' : 'Next up – coming soon') : 'Not yet signed off'}
                record={record}
                making={making === number}
                onSave={record && skill ? () => saveCertificate(skill, record) : undefined}
              />
            );
          })}

          {/* Suturing and tying skills follow on from the foundation skills, in order */}
          <LogSection title="Suturing and tying skills" count={`${redDone} of ${RED_BRANCH.length}`} color={C.redSoft} />
          {RED_BRANCH.map((title, i) => {
            const at = TRUNK.length + i; // its place in the path
            const number = at + 1;
            const record = records[number];
            const skill = SKILLS[at] as Skill | undefined;
            const st = trunkState(at);
            const note =
              st === 'next'
                ? skill
                  ? 'Next up'
                  : 'Next up – coming soon'
                : completed < TRUNK.length
                ? 'Opens after the five foundation skills'
                : skill
                ? 'Not yet signed off'
                : 'Coming soon';
            return (
              <LogRow
                key={title}
                marker={GREEK[i]}
                markerStyle={{ color: C.redSoft }}
                title={title}
                state={st}
                note={note}
                record={record}
                making={making === number}
                onSave={record && skill ? () => saveCertificate(skill, record) : undefined}
              />
            );
          })}

          <LogSection title="Additional equipment & procedures" count={`${blueDone.length} of ${BLUE_BRANCH.length}`} color={C.blueSoft} />
          {BLUE_BRANCH.map((b, i) => {
            const number = BLUE_FIRST + i;
            const at = blueIndex(i);
            const skill = at >= 0 ? SKILLS[at] : undefined;
            const record = records[number];
            const st: RowState = blueDone.includes(number) ? 'done' : skill && completed >= TRUNK.length ? 'next' : 'locked';
            const note = completed < TRUNK.length ? 'Opens after the five foundation skills' : skill ? 'Open: not yet signed off' : 'Coming soon';
            return (
              <LogRow
                key={b.title}
                marker={ROMAN[i]}
                markerStyle={s.roman}
                title={b.title}
                state={st}
                note={note}
                record={record}
                making={making === number}
                onSave={record && skill ? () => saveCertificate(skill, record) : undefined}
              />
            );
          })}

          {/* The surgeon coins are on the Purse tab */}

          {played.length > 0 && (
            <>
              <LogSection title="Challenge bests" count={`${played.length} found`} color={C.goldSoft} />
              {played.map((id) => (
                <View key={id} style={s.bestRow}>
                  <StopwatchIcon size={16} color={C.goldSoft} />
                  <Text style={[s.para, { flex: 1 }]}>{STATION_NAMES[id]}</Text>
                  <Text style={s.bestTime}>{formatChallengeTime(bests[id] as number)}</Text>
                </View>
              ))}
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      <TabBar active="logbook" onSelect={onTab} onOpenAbout={onOpenAbout} />

      <NameModal
        visible={askName}
        initial={name}
        saveLabel="Save my name"
        onCancel={() => setAskName(false)}
        onSave={(n) => {
          setAskName(false);
          onSaveName(n);
        }}
      />
    </View>
  );
}

/* ================================================================ */
/* APP – screen switching and progress                              */
/* ================================================================ */
/* ================================================================ */
/* OPENING SCREEN – logo fades in, holds, then fades to the app     */
/* ================================================================ */
function OpeningScreen({ onDone }: { onDone: () => void }) {
  const logo = useRef(new Animated.Value(0)).current;
  const words = useRef(new Animated.Value(0)).current;
  const button = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [fading, setFading] = useState(false);

  // Logo, then the words, then the button appear – and it waits there until they tap
  useEffect(() => {
    Animated.sequence([
      Animated.timing(logo, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(words, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(button, { toValue: 1, duration: 450, useNativeDriver: true }),
    ]).start();
  }, []);

  const start = () => {
    if (fading) return;
    setFading(true); // let touches through to the app while it fades in
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    // Fade over 2 seconds
    Animated.timing(fade, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => onDone());
  };

  return (
    <Animated.View pointerEvents={fading ? 'none' : 'auto'} style={[StyleSheet.absoluteFill, s.opening, { opacity: fade }]}>
      <View style={s.openingInner}>
        <Animated.Image
          source={DCS_ONLY ? APP_LOGO : require('./assets/logo-large.png')}
          resizeMode="contain"
          accessibilityLabel={DCS_ONLY ? `${APP_NAME} logo` : 'Chase Surgical logo'}
          style={[
            s.openingLogo,
            DCS_ONLY && { width: 240, height: 240 / APP_LOGO_ASPECT },
            { opacity: logo, transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] },
          ]}
        />
        <Animated.View
          style={{ alignItems: 'center', opacity: words, transform: [{ translateY: words.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}
        >
          {!DCS_ONLY && <Text style={s.openingWordmark}>CHASE SURGICAL</Text>}{/* the Major Trauma logo carries its own name */}
          <Text style={s.openingTagline}>{DCS_ONLY ? 'DRAFT OUTLINE' : 'BASIC SURGICAL SKILLS'}</Text>
        </Animated.View>
        <Animated.View
          style={{ marginTop: 20, opacity: button, transform: [{ translateY: button.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}
        >
          <Pressable onPress={start} accessibilityRole="button" style={s.startBtn}>
            <Text style={s.startBtnText}>Start training</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

type Screen = 'home' | 'logbook' | 'purse' | 'skill' | 'quiz' | 'signedOff' | 'promotion' | 'station' | 'daily' | 'game';

// No best times yet, for every timed station
const noBestTimes = () => Object.fromEntries(STATION_IDS.map((id) => [id, null])) as Record<StationId, number | null>;

// Where the mystery stopwatch can hide: any node on the tree. It moves somewhere new after each go.
const SLOTS = [...TRUNK.map((_, i) => `t${i}`), ...RED_BRANCH.map((_, i) => `r${i}`), ...BLUE_BRANCH.map((_, i) => `b${i}`)];
// One challenge is open from the start, to give a taste; the rest open with the foundation skills (David, 2 Dec)
const STARTER: StationId = 'pairs';
const MORE_CHALLENGES = CHALLENGE_POOL.length - 1;
// Before then the stopwatch only hides on foundation skills that are open
const starterSlot = (completed: number, not: string | null) => {
  const open = TRUNK.slice(0, Math.min(completed + 1, TRUNK.length)).map((_, i) => `t${i}`);
  const options = open.length > 1 ? open.filter((x) => x !== not) : open;
  return options[Math.floor(Math.random() * options.length)];
};
const randomSlot = (not: string | null) => {
  const options = SLOTS.filter((x) => x !== not);
  return options[Math.floor(Math.random() * options.length)];
};

export default function App() {
  const saved = useRef(loadSaved()).current; // everything kept on the phone from last time (progress.ts)
  const [screen, setScreen] = useState<Screen>('home');
  const [skillIndex, setSkillIndex] = useState(0); // which skill is open (0 = Introduction)
  const [completed, setCompleted] = useState(() => Math.min(PATH.length, Math.max(0, saved.completed ?? 0))); // skills signed off, in order
  const [radDone, setRadDone] = useState<number[]>(() => saved.radDone ?? []); // radiology skills signed off, by number
  const [giCourse, setGiCourse] = useState<boolean>(() => saved.giCourse ?? false); // Open GI course bought (skills 2–5 open)
  const [giDone, setGiDone] = useState<number[]>(() => saved.giDone ?? []);
  const [dcsDone, setDcsDone] = useState<number[]>(() => saved.dcsDone ?? []); // Damage control surgery skills signed off, by number
  const [bloodDone, setBloodDone] = useState<number[]>(() => saved.bloodDone ?? []); // Blood products in trauma
  const [rtxDone, setRtxDone] = useState<number[]>(() => saved.rtxDone ?? []); // Radiology in trauma
  const [ecDone, setEcDone] = useState<number[]>(() => saved.ecDone ?? []); // SSCU Enhanced Care skills signed off, by number
  const [gameBest, setGameBest] = useState<number | null>(() => saved.gameBest ?? null); // Injury league best time (ms) // Open GI surgery skills signed off, by number
  // which spoke the home screen shows, saved by name (older saves kept 1 for radiology)
  const [spoke, setSpoke] = useState(() => {
    const at = saved.spokeName ? spokeAt(saved.spokeName) : saved.spoke === 1 ? spokeAt('Surgical radiology') : BASIC_SPOKE;
    return at >= 0 ? at : BASIC_SPOKE;
  }); // which spoke the home screen shows: 0 Basic skills, 1 Surgical radiology
  const [blueDone, setBlueDone] = useState<number[]>(() => saved.blueDone ?? []); // blue skills signed off, by number (they open in any order)
  const [blades, setBlades] = useState(() => saved.blades ?? 0);
  const [watched, setWatched] = useState<Record<number, string[]>>(() => saved.watched ?? {}); // video keys watched, per skill
  const [ticks, setTicks] = useState<Record<number, string[]>>(() => saved.ticks ?? {});
  const [result, setResult] = useState<Result | null>(null);
  const [records, setRecords] = useState<Record<number, SkillRecord>>(() => {
    // logbook: best pass per skill number (dates come back from the file as text)
    const out: Record<number, SkillRecord> = {};
    (Object.entries(saved.records ?? {}) as [string, { score: number; total: number; date: string }][]).forEach(([k, r]) => {
      const date = new Date(r.date);
      if (r && typeof r.score === 'number' && typeof r.total === 'number' && !isNaN(date.getTime())) out[Number(k)] = { score: r.score, total: r.total, date };
    });
    return out;
  });
  const [stationId, setStationId] = useState<StationId>('scrub'); // the timed station that's open
  const [stationBest, setStationBest] = useState<Record<StationId, number | null>>(() => ({ ...noBestTimes(), ...(saved.bests ?? {}) })); // best times
  const [stationFrom, setStationFrom] = useState<Screen>('home'); // where to go back to when the station closes
  const [mystery, setMystery] = useState<string | null>(null); // the node the mystery stopwatch is hiding on
  const [lastChallenge, setLastChallenge] = useState<StationId | null>(null); // so the same one doesn't come up twice running
  const [starterSeen, setStarterSeen] = useState<boolean>(() => saved.starterSeen ?? false); // had a go at the starter challenge
  const [showStarterNote, setShowStarterNote] = useState(false);
  const [showOpening, setShowOpening] = useState(true);
  const [showAbout, setShowAbout] = useState(false);
  const [name, setName] = useState(() => saved.name ?? ''); // name for certificates (until accounts are added)
  const [unlocked, setUnlocked] = useState(() => saved.unlocked === true); // red and blue branches bought (unlock.ts)
  const [paywallFor, setPaywallFor] = useState<'basic' | 'gi' | null>(null);
  const setShowPaywall = (v: boolean) => setPaywallFor(v ? 'basic' : null);
  const [played, setPlayed] = useState<string[]>(() => saved.played ?? []); // challenges dealt this round (no repeats until all have come up)
  const [bench, setBench] = useState<Record<string, number>>(() => saved.bench ?? {}); // challenges failed twice: back in the mix after 20 minutes
  useEffect(() => {
    onBench((id) => setBench((b) => ({ ...b, [id]: Date.now() + COOL_OFF_MS })));
    return () => onBench(null);
  }, []);
  const known = (ids?: string[]) => (ids ?? []).filter((id): id is SurgeonId => (SURGEON_IDS as string[]).includes(id));
  const [met, setMet] = useState<SurgeonId[]>(() => known(saved.met)); // famous surgeons met so far
  const [won, setWon] = useState<SurgeonId[]>(() => known(saved.won)); // surgeons whose coin has been won
  const today = dayNumber(); // Instrument of the day: today's puzzle number
  const [daily, setDaily] = useState<DailyState>(() => saved.daily ?? freshDay(today));
  const [dailyStats, setDailyStats] = useState<DailyStats>(() => ({ ...NO_STATS, ...(saved.dailyStats ?? {}) }));
  const [showSteady, setShowSteady] = useState(false);
  const dailyNow = daily.day === today ? daily : freshDay(today); // a new puzzle each day
  const [peek, setPeek] = useState<SurgeonId | null>(null); // the surgeon peeking in on the home screen
  const [card, setCard] = useState<CardOpen | null>(null); // the surgeon whose card is open, and whether they can try for the coin
  const cardCount = useRef(0);
  const lastPeekAt = useRef(0);
  const seen = useRef<Partial<Record<SurgeonId, number>>>({}); // the round each surgeon last appeared in the matching challenge
  const roundNo = useRef(0);

  const skill = SKILLS[skillIndex];
  // blades only count the first time a skill is passed
  const firstTime = skill.branch === 'blue' ? !blueDone.includes(skill.number) : skill.branch === 'rad' ? !radDone.includes(skill.number) : skill.branch === 'gi' ? !giDone.includes(skill.number) : skill.branch === 'dcs' ? !dcsDone.includes(skill.number) : skill.branch === 'blood' ? !bloodDone.includes(skill.number) : skill.branch === 'rtx' ? !rtxDone.includes(skill.number) : skill.branch === 'ec' ? !ecDone.includes(skill.number) : completed === skillIndex;

  // Opening a surgeon's card counts as meeting them. From a pop-up they get one try for the coin
  const openSurgeon = (id: SurgeonId, canTry = false) => {
    setMet((m) => (m.includes(id) ? m : [...m, id]));
    cardCount.current += 1;
    setCard({ id, canTry, n: cardCount.current });
  };
  const winCoin = (id: SurgeonId) => setWon((w) => (w.includes(id) ? w : [...w, id]));
  // keep everything on the phone whenever it changes, so nothing is lost when the app closes
  useEffect(() => {
    const recs: Record<number, { score: number; total: number; date: string }> = {};
    (Object.entries(records) as [string, SkillRecord][]).forEach(([k, r]) => (recs[Number(k)] = { score: r.score, total: r.total, date: r.date.toISOString() }));
    saveProgress({ met, won, bests: stationBest, completed, blueDone, radDone, blades, watched, ticks, records: recs, name, spokeName: SPOKES[spoke]?.name, unlocked, bench, played, giDone, giCourse, daily, dailyStats, starterSeen, dcsDone, bloodDone, rtxDone, gameBest, ecDone });
  }, [ecDone, dcsDone, bloodDone, rtxDone, gameBest, daily, dailyStats, starterSeen, giCourse, giDone, met, won, stationBest, completed, blueDone, radDone, blades, watched, ticks, records, name, spoke, unlocked, bench, played]);
  // Five surgeons for a round of the matching challenge, from those whose coins have been won, so rounds don't repeat
  const dealRound = () => {
    // Cushing is left out of the matching game (David's choice); he still pops up on the home screen
    const matchable = (list: SurgeonId[]) => list.filter((id) => id !== 'cushing');
    const wonPool = matchable(won);
    const ids = pickRound<SurgeonId>(wonPool.length >= 5 ? wonPool : matchable(SURGEON_IDS), seen.current); // (all of them if opened early from the test menu)
    seen.current = markSeen(seen.current, ids, roundNo.current);
    roundNo.current += 1;
    return ids;
  };

  // Android back button goes home
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'home') return false;
      if (screen === 'skill') closeSkill();
      else setScreen('home');
      return true;
    });
    return () => sub.remove();
  }, [screen]);

  // Opening a skill turns the screen over like a card: the tree on the front, the knowledge path on the back.
  // Back to the tree turns it over the other way. 0 = tree face up, 1 = path face up
  const flip = useRef(new Animated.Value(0)).current;
  const [flipping, setFlipping] = useState(false);
  const turn = (to: 0 | 1) => {
    flip.setValue(to ? 0 : 1);
    setFlipping(true);
    Animated.timing(flip, { toValue: to, duration: 900, easing: Easing.bezier(0.65, 0, 0.35, 1), useNativeDriver: true }).start(() => setFlipping(false));
  };
  const openSkill = (i: number) => {
    // the red and blue branches need the one-off unlock, once the paywall is switched on (unlock.ts)
    const branch = SKILLS[i]?.branch;
    if (PAYWALL_ON && !unlocked && (branch === 'red' || branch === 'blue')) return setShowPaywall(true);
    setSkillIndex(i);
    setScreen('skill');
    turn(1);
  };
  const closeSkill = () => {
    setScreen('home');
    turn(0);
  };
  // Each face turns on its own (the tree to edge-on, then the path from edge-on) and only one shows at a time,
  // so the two never overlap in depth: on iPhone, overlapping 3D layers cut each other in half
  const face = (front: boolean) =>
    flipping
      ? [
          StyleSheet.absoluteFill,
          {
            opacity: flip.interpolate({ inputRange: [0, 0.5, 0.5001, 1], outputRange: front ? [1, 1, 0, 0] : [0, 0, 1, 1] }),
            transform: [
              { perspective: 1400 },
              { rotateY: flip.interpolate({ inputRange: front ? [0, 0.5] : [0.5, 1], outputRange: front ? ['0deg', '-90deg'] : ['90deg', '0deg'], extrapolate: 'clamp' }) },
            ],
          },
        ]
      : StyleSheet.absoluteFill;

  // Test menu (testing only): jump ahead without redoing earlier skills
  const bladesFor = (n: number) =>
    n * (SKILL_BLADES + PERFECT_BONUS); // perfect scores
  const openTestMenu = () => {
    const jumpTo = TRUNK.length; // the start of the suturing and tying skills, with the foundation skills done
    const markDone = (upTo: number) => {
      const w: Record<number, string[]> = {};
      const t: Record<number, string[]> = {};
      const r: Record<number, SkillRecord> = {};
      SKILLS.slice(0, upTo).forEach((sk, i) => {
        w[i] = watchKeys(sk);
        t[i] = sectionKeys(sk);
        r[sk.number] = { score: sk.quiz.length, total: sk.quiz.length, date: new Date() }; // full marks, today
      });
      setWatched(w);
      setTicks(t);
      setRecords(r);
    };
    const buttons: { text: string; style?: 'default' | 'cancel' | 'destructive'; onPress?: () => void }[] = [
      {
        text: `Jump to ${PATH[jumpTo].title} (fresh)`,
        onPress: () => {
          setCompleted(jumpTo);
          setBlades(bladesFor(jumpTo));
          markDone(jumpTo);
        },
      },
      {
        text: 'Open a challenge…',
        onPress: () =>
          Alert.alert('Open a challenge', 'For testing: open one directly instead of finding the stopwatch.', [
            ...CHALLENGE_POOL.map((id) => ({ text: STATION_NAMES[id], onPress: () => openStation(id) })),
            { text: 'Cancel', style: 'cancel' as const },
          ]),
      },
      {
        text: 'Show a surgeon now',
        onPress: () => setPeek(nextToMeet(SURGEON_IDS, won) ?? SURGEON_IDS[Math.floor(Math.random() * SURGEON_IDS.length)]),
      },
      {
        text: 'Win all the coins',
        onPress: () => {
          setMet(SURGEON_IDS);
          setWon(SURGEON_IDS);
        },
      },
      { text: 'Preview the paywall', onPress: () => setShowPaywall(true) },
      ...(GI_SPOKE_ON ? [{ text: giCourse ? 'Lock the GI course again' : 'Unlock the GI course', onPress: () => setGiCourse((v) => !v) }] : []),
      {
        text: 'Unlock everything',
        onPress: () => {
          setCompleted(PATH.length); // the foundation and suturing skills…
          setBlueDone(SKILLS.filter((sk) => sk.branch === 'blue').map((sk) => sk.number)); // …and the blue skills built so far
          setBlades(bladesFor(SKILLS.length));
          markDone(SKILLS.length);
        },
      },
      {
        text: 'Reset to new user',
        style: 'destructive',
        onPress: () => {
          setCompleted(0);
          setBlueDone([]);
          setRadDone([]);
          setDcsDone([]);
          setBloodDone([]);
          setRtxDone([]);
          setGameBest(null);
          setBlades(0);
          setWatched({});
          setTicks({});
          setResult(null);
          setRecords({});
          setName('');
          setUnlocked(false);
          setStationBest(noBestTimes());
          setBench({});
          setMet([]);
          setWon([]);
          setPeek(null);
          seen.current = {};
          roundNo.current = 0;
          lastPeekAt.current = 0;
        },
      },
    ];
    if (Platform.OS === 'ios') buttons.push({ text: 'Cancel', style: 'cancel' });
    Alert.alert('Test menu', 'Only available while testing – it never appears in the real app.', buttons, { cancelable: true });
  };

  // After signing off a skill (and seeing any promotion), back to the tree to open the next one from there:
  // the home screen comes round often, which is where the famous surgeons pop up
  const goHome = () => setScreen('home');
  const openStation = (id: StationId) => {
    setStationId(id);
    setStationFrom(screen === 'station' ? 'home' : screen);
    setScreen('station');
  };

  // One challenge (Find the pairs) is open from the start; the rest open once the foundation skills are done.
  // The stopwatch hides on the tree: on an open foundation skill at first, anywhere once they're all done.
  const challengesOpen = completed >= TRUNK.length;
  const nextSlot = (m: string | null) => (challengesOpen ? randomSlot(m) : starterSlot(completed, m));
  useEffect(() => {
    setMystery((m) => (challengesOpen ? m ?? randomSlot(null) : m && Number(m.slice(1)) <= completed && m[0] === 't' ? m : starterSlot(completed, null)));
  }, [challengesOpen, completed]);
  const openSurprise = () => {
    if (!challengesOpen) {
      setLastChallenge(STARTER);
      openStation(STARTER);
      return;
    }
    // the surgeon match joins the mix once five coins are won
    const all = won.length >= 5 ? CHALLENGE_POOL : CHALLENGE_POOL.filter((c) => c !== 'surgeons');
    // leave out any failed twice in the last 20 minutes (challengeRules.tsx)
    const fresh = all.filter((c) => !((bench[c] ?? 0) > Date.now()));
    const pool = fresh.length ? fresh : all;
    const { id, played: nextPlayed } = pickChallenge(lastChallenge, Math.random, pool, played);
    setPlayed(nextPlayed);
    setLastChallenge(id);
    openStation(id);
  };
  // after each go, the stopwatch moves somewhere new
  const closeStation = () => {
    setScreen(stationFrom);
    setMystery((m) => nextSlot(m));
    // after their first go at the starter challenge, tell them more are coming
    if (!challengesOpen && !starterSeen) {
      setStarterSeen(true);
      setShowStarterNote(true);
    }
  };
  const saveStationTime = (id: StationId, ms: number) =>
    setStationBest((b) => ({ ...b, [id]: b[id] === null || ms < (b[id] as number) ? ms : b[id] }));

  // Now and then, when the home screen opens, a famous surgeon peeks in at the edge (rules in surgeonLogic.ts)
  useEffect(() => {
    if (DCS_ONLY || screen !== 'home' || showOpening) {
      setPeek(null);
      return;
    }
    const go = peekNow({
      completed,
      everyoneMet: won.length >= SURGEON_IDS.length, // keep coming until every coin is won
      busy: mystery !== null && lastChallenge === null, // the stopwatch hint has the stage
      sinceLastMs: Date.now() - lastPeekAt.current,
    });
    const id = go ? nextToMeet(SURGEON_IDS, won) : null;
    if (!id) return;
    const t = setTimeout(() => {
      lastPeekAt.current = Date.now();
      setPeek(id);
    }, 1200 + Math.random() * 1500);
    return () => clearTimeout(t);
  }, [screen, showOpening]);

  const toggleTick = (key: string) => {
    setTicks((all) => {
      const current = all[skillIndex] ?? [];
      const next = current.includes(key) ? current.filter((x) => x !== key) : [...current, key];
      return { ...all, [skillIndex]: next };
    });
  };
  const markWatched = (key: string) => {
    setWatched((all) => {
      const current = all[skillIndex] ?? [];
      return current.includes(key) ? all : { ...all, [skillIndex]: [...current, key] };
    });
  };

  const onPassed = (score: number) => {
    const firstPass = firstTime;
    const qTotal = skill.quiz.length;
    const earned = firstPass ? Math.round((SKILL_BLADES * score) / qTotal) + (score === qTotal ? PERFECT_BONUS : 0) : 0;
    const total = blades + earned;
    const date = new Date();
    setResult({ score, earned, prevRank: rankIndex(blades), newRank: rankIndex(total), total, date });
    // Logbook keeps the best pass for each skill (a retake only replaces it with a higher score)
    setRecords((all) => {
      const prev = all[skill.number];
      if (prev && prev.score / prev.total >= score / qTotal) return all;
      return { ...all, [skill.number]: { score, total: qTotal, date } };
    });
    setBlades(total);
    if (firstPass) {
      if (skill.branch === 'blue') setBlueDone((d) => [...d, skill.number]);
      else if (skill.branch === 'rad') setRadDone((d) => [...d, skill.number]);
      else if (skill.branch === 'gi') setGiDone((d) => [...d, skill.number]);
      else if (skill.branch === 'dcs') setDcsDone((d) => [...d, skill.number]);
      else if (skill.branch === 'blood') setBloodDone((d) => [...d, skill.number]);
      else if (skill.branch === 'rtx') setRtxDone((d) => [...d, skill.number]);
      else if (skill.branch === 'ec') setEcDone((d) => [...d, skill.number]);
      else setCompleted(skillIndex + 1);
    }
    setScreen('signedOff');
  };

  return (
    <SafeAreaProvider style={{ backgroundColor: '#05090F' }}>{/* shows round the edges while a skill card turns over */}
      <StatusBar style="light" />
      {(screen === 'home' || (flipping && screen === 'skill')) && (
        <Animated.View style={face(true)} pointerEvents={flipping ? 'none' : 'auto'}>
        <HomeScreen
          spoke={spoke}
          onSpoke={setSpoke}
          radDone={radDone}
          giDone={giDone}
          dcsDone={dcsDone}
          bloodDone={bloodDone}
          rtxDone={rtxDone}
          ecDone={ecDone}
          gameBest={gameBest}
          onOpenGame={() => setScreen('game')}
          giCourse={giCourse}
          onGiPaywall={() => setPaywallFor('gi')}
          completed={completed}
          blueDone={blueDone}
          blades={blades}
          onOpenSkill={openSkill}
          onOpenAbout={() => setShowAbout(true)}
          onTestMenu={openTestMenu}
          onTab={(t) => setScreen(t)}
          mystery={mystery}
          showHint={mystery !== null && lastChallenge === null}
          lockedNote={!challengesOpen && starterSeen ? `${MORE_CHALLENGES} more challenges unlock when you finish the first ${TRUNK.length} steps` : null}
          onSurprise={openSurprise}
          peek={peek}
          onPeekOpen={() => {
            if (peek) openSurgeon(peek, true);
            setPeek(null);
          }}
          onPeekGone={() => setPeek(null)}
          daily={dailyNow}
          dailyStats={dailyStats}
          today={today}
          onOpenDaily={() => setScreen('daily')}
          onSecret={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
            setShowSteady(true);
          }}
        />
        </Animated.View>
      )}
      {screen === 'logbook' && (
        <LogbookScreen
          completed={completed}
          blueDone={blueDone}
          blades={blades}
          records={records}
          name={name}
          onSaveName={setName}
          onTab={(t) => setScreen(t)}
          onOpenAbout={() => setShowAbout(true)}
          bests={stationBest}
          met={met}
          won={won}
          onOpenSurgeon={openSurgeon}
        />
      )}
      {screen === 'purse' && <PurseScreen met={met} won={won} bests={stationBest} onTab={(t) => setScreen(t)} onOpenAbout={() => setShowAbout(true)} onOpenSurgeon={openSurgeon} />}
      {(screen === 'skill' || (flipping && screen === 'home')) && (
        <Animated.View style={face(false)} pointerEvents={flipping ? 'none' : 'auto'}>
        <SkillPathScreen
          key={skillIndex}
          skill={skill}
          watched={watched[skillIndex] ?? []}
          onWatched={markWatched}
          ticked={ticks[skillIndex] ?? []}
          onToggleTick={toggleTick}
          onBack={closeSkill}
          onStartQuiz={() => setScreen('quiz')}
        />
        </Animated.View>
      )}
      {screen === 'quiz' && (
        <QuizScreen key={skillIndex} skill={skill} earnsBlades={firstTime && !DCS_ONLY} onClose={() => setScreen('skill')} onRewatch={() => setScreen('skill')} onPassed={onPassed} />
      )}
      {screen === 'signedOff' && result && (
        <SignedOffScreen
          skill={skill}
          result={result}
          name={name}
          onSaveName={setName}
          onContinue={() => (!DCS_ONLY && result.newRank > result.prevRank ? setScreen('promotion') : goHome())}
          onRewatch={() => setScreen('skill')}
          onSurprise={openSurprise}
        />
      )}
      {screen === 'station' && stationId === 'scrub' && (
        <ScrubLadderStation best={stationBest.scrub} onClose={closeStation} onFinish={(ms) => saveStationTime('scrub', ms)} />
      )}
      {screen === 'station' && stationId === 'surgeons' && (
        <SurgeonMatchChallenge
          best={stationBest.surgeons}
          met={won.length}
          dealRound={dealRound}
          onClose={closeStation}
          onFinish={(ms) => saveStationTime('surgeons', ms)}
          onOpenSurgeon={openSurgeon}
        />
      )}
      {screen === 'station' && stationId === 'sutures' && (
        <SutureLadderStation best={stationBest.sutures} onClose={closeStation} onFinish={(ms) => saveStationTime('sutures', ms)} />
      )}
      {screen === 'station' && stationId === 'packet' && (
        <PacketChallenge best={stationBest.packet} onClose={closeStation} onFinish={(ms) => saveStationTime('packet', ms)} />
      )}
      {screen === 'station' && stationId === 'missing' && (
        <MissingChallenge best={stationBest.missing} onClose={closeStation} onFinish={(ms) => saveStationTime('missing', ms)} />
      )}
      {screen === 'station' && stationId === 'pairs' && (
        <PairsChallenge best={stationBest.pairs} onClose={closeStation} onFinish={(ms) => saveStationTime('pairs', ms)} />
      )}
      {screen === 'station' && stationId !== 'scrub' && stationId !== 'surgeons' && stationId !== 'sutures' && stationId !== 'packet' && stationId !== 'missing' && stationId !== 'pairs' && (
        <SkillChallenge
          key={stationId}
          id={stationId as StationId}
          name={STATION_NAMES[stationId as StationId]}
          config={CHALLENGES[stationId as Exclude<StationId, 'scrub' | 'surgeons' | 'sutures' | 'packet' | 'missing' | 'pairs'>]}
          best={stationBest[stationId as StationId]}
          onClose={closeStation}
          onFinish={(ms) => saveStationTime(stationId, ms)}
        />
      )}
      {screen === 'promotion' && <PromotionScreen blades={blades} onContinue={goHome} />}
      {screen === 'game' && (
        <InjuryGame best={gameBest} onClose={() => setScreen('home')} onFinish={(ms) => setGameBest((b) => (b === null || ms < b ? ms : b))} />
      )}
      {screen === 'daily' && (
        <DailyInstrument
          state={dailyNow}
          stats={dailyStats}
          today={today}
          onChange={(st, stats) => {
            setDaily(st);
            setDailyStats(stats);
          }}
          onClose={() => setScreen('home')}
        />
      )}
      <Modal visible={showStarterNote} transparent animationType="fade" onRequestClose={() => setShowStarterNote(false)}>
        <View style={s.sheetBackdrop}>
          <View style={s.sheet}>
            <StopwatchIcon size={36} color={C.gold} />
            <Text style={[s.resultTitle, { fontSize: 20, marginTop: 12 }]}>{MORE_CHALLENGES} more challenges to come</Text>
            <Text style={[s.resultText, { marginTop: 6 }]}>
              Finish the first {TRUNK.length} steps of your training and {MORE_CHALLENGES} more surprise challenges unlock: sutures, scrubbing, spotting the missing instrument and more, each with bronze, silver and gold medals to win.
            </Text>
            <Text style={[s.resultText, { marginTop: 6 }]}>Until then, the stopwatch will keep hiding on your tree for another go at Find the pairs.</Text>
            <View style={{ alignSelf: 'stretch', marginTop: 14 }}>
              <PrimaryButton label="Keep going" onPress={() => setShowStarterNote(false)} />
            </View>
          </View>
        </View>
      </Modal>
      <SteadyHands
        visible={showSteady}
        today={dailyNow.steady ?? null}
        onScore={(sc) => setDaily({ ...dailyNow, steady: dailyNow.steady ?? sc })}
        onSeeDaily={() => {
          setShowSteady(false);
          setScreen('daily');
        }}
        onClose={() => setShowSteady(false)}
      />
      <AboutModal visible={showAbout} onClose={() => setShowAbout(false)} />
      <PaywallModal
        visible={paywallFor !== null}
        which={paywallFor ?? 'basic'}
        unlocked={unlocked}
        giOpen={giCourse}
        onUnlocked={(what) => {
          if (what.includes('basic')) setUnlocked(true);
          if (what.includes('gi')) setGiCourse(true);
        }}
        onClose={() => setPaywallFor(null)}
      />
      <SurgeonCard open={card} won={won} coins={won.length} onWin={winCoin} onClose={() => setCard(null)} />
      {showOpening && <OpeningScreen onDone={() => setShowOpening(false)} />}
    </SafeAreaProvider>
  );
}

/* ---------- Styles ---------- */
const s = StyleSheet.create({
  galleryCard: { borderRadius: 16, overflow: 'hidden', backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  galleryImage: { backgroundColor: '#FFFFFF' },
  holdBox: { marginTop: 4, padding: 12, borderRadius: 12, backgroundColor: C.blueDeep, borderWidth: 1, borderColor: '#24527F' },
  quizImage: { borderRadius: 14, backgroundColor: '#FFFFFF', marginBottom: 6 },
  furtherCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16, backgroundColor: '#2A1418', borderWidth: 1, borderColor: '#6B2A33' },
  furtherTitle: { color: C.text, fontSize: 15.5, fontWeight: '700', marginTop: 3 },
  furtherText: { color: C.body, fontSize: 13, lineHeight: 18, marginTop: 2 },
  logSummary: { padding: 16, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statStamp: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-12deg' }] },
  statBig: { color: C.text, fontSize: 20, fontWeight: '700' },
  statOf: { color: C.muted, fontSize: 13, fontWeight: '600' },
  statSmall: { color: C.muted, fontSize: 11.5 },
  logSectionHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginTop: 14 },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  logRowDone: { alignItems: 'flex-start', paddingVertical: 14, borderColor: '#6B5A2A' },
  logStamp: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-12deg' }] },
  logBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.locked, borderWidth: 1.5, borderColor: C.lockedBorder, alignItems: 'center', justifyContent: 'center' },
  logTitle: { color: C.text, fontSize: 14.5, fontWeight: '600', flexShrink: 1 },
  logMeta: { color: C.muted, fontSize: 12.5, lineHeight: 17 },
  logCertBtn: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, minHeight: 40, paddingHorizontal: 14, borderRadius: 12, backgroundColor: C.gold },
  logCertText: { color: '#2A2004', fontSize: 14, fontWeight: '700' },
  portfolioCard: { alignSelf: 'stretch', marginTop: 14, padding: 14, gap: 10, borderRadius: 16, backgroundColor: C.goldDeep, borderWidth: 1, borderColor: '#6B5A2A' },
  smallBtn: { minHeight: 44, borderRadius: 12, borderWidth: 1, borderColor: C.lockedBorder, backgroundColor: C.locked, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 10 },
  smallBtnText: { color: C.text, fontSize: 14, fontWeight: '700' },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(3,8,14,0.75)', justifyContent: 'center', padding: 20 },
  sheet: { alignItems: 'center', padding: 22, borderRadius: 24, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: C.locked, borderWidth: 1, borderColor: C.lockedBorder },
  linkRowTitle: { color: C.text, fontSize: 15, fontWeight: '700' },
  nameInput: { alignSelf: 'stretch', marginTop: 16, height: 50, borderRadius: 12, borderWidth: 1.5, borderColor: C.blue, backgroundColor: C.bg, color: C.text, fontSize: 16, paddingHorizontal: 14 },
  opening: { backgroundColor: C.bg, zIndex: 100 },
  startBtn: { minWidth: 230, height: 54, paddingHorizontal: 28, borderRadius: 27, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center', shadowColor: C.blue, shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  startBtnText: { color: C.ink, fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  openingInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 },
  openingLogo: { width: 132, height: 222 },
  openingWordmark: { color: C.text, fontSize: 20, letterSpacing: 7, fontWeight: '600' },
  openingTagline: { color: C.muted, fontSize: 11, letterSpacing: 3.5, fontWeight: '600', marginTop: 10 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, gap: 10 },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 26, height: 44 },
  brandText: { color: C.text, fontSize: 12, lineHeight: 14, letterSpacing: 3, fontWeight: '600' },
  rankPill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingLeft: 7, paddingRight: 10, borderRadius: 17, backgroundColor: C.goldDeep, borderWidth: 1, borderColor: '#6B5A2A' },
  rankPillText: { color: C.goldSoft, fontSize: 12, fontWeight: '700' },
  blades: { flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 4 },
  bladesText: { color: C.text, fontSize: 16, fontWeight: '700' },

  programme: { marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  eyebrow: { color: C.muted, fontSize: 9.5, letterSpacing: 1.8, fontWeight: '600' },
  programmeTitle: { color: C.text, fontSize: 24, fontWeight: '700', marginTop: 4 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  progressTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: C.border, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: C.blue },
  progressLabel: { color: C.muted, fontSize: 12, fontWeight: '500' },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border },
  rankRowText: { color: C.muted, fontSize: 12 },

  trunk: { paddingTop: 22, paddingLeft: 64, paddingRight: 16, gap: 16 },
  trunkRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  node: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  nodeDone: { backgroundColor: C.tealDeep, borderWidth: 2, borderColor: C.teal },
  nodeActive: { backgroundColor: C.blueDeep, borderWidth: 2, borderColor: C.blue, shadowColor: C.blue, shadowOpacity: 0.6, shadowRadius: 12, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  nodeLocked: { backgroundColor: C.locked, borderWidth: 1.5, borderColor: C.lockedBorder },
  lockBadge: { position: 'absolute', right: -4, bottom: -4, width: 20, height: 20, borderRadius: 10, backgroundColor: C.lockedBorder, alignItems: 'center', justifyContent: 'center' },
  stamp: { position: 'absolute', right: -9, top: -9, width: 26, height: 26, borderRadius: 13, backgroundColor: C.gold, borderWidth: 2, borderColor: C.bg, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-12deg' }] },
  trunkCard: { flex: 1, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  titleRow: { flexDirection: 'row', gap: 8 },
  trunkNum: { color: C.blueSoft, fontSize: 14.5, fontWeight: '700', minWidth: 12 },
  trunkTitle: { color: C.text, fontSize: 14.5, fontWeight: '600', flexShrink: 1 },
  trunkSub: { color: C.muted, fontSize: 12, lineHeight: 16, marginTop: 3, paddingLeft: 20 },
  signedOff: { color: C.gold, fontSize: 10, letterSpacing: 1.4, fontWeight: '700', marginTop: 6, paddingLeft: 20 },

  branches: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
  branchHead: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 16, borderWidth: 1.5, minHeight: 78, marginBottom: 10 },
  branchHeadRed: { backgroundColor: C.redDeep, borderColor: C.red },
  branchHeadBlue: { backgroundColor: C.blueDeep, borderColor: C.blue },
  branchIcon: { width: 40, height: 40, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  branchTitle: { color: C.text, fontSize: 13, fontWeight: '700', lineHeight: 16 },
  branchEyebrow: { fontSize: 8.5, letterSpacing: 1.2, fontWeight: '600', marginTop: 4 },
  branchList: { gap: 10 },
  branchRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 10 },
  smallNode: { width: 40, height: 40, borderRadius: 14, backgroundColor: C.locked, borderWidth: 1.5, borderColor: C.lockedBorder, alignItems: 'center', justifyContent: 'center' },
  smallNodeDone: { backgroundColor: C.tealDeep, borderWidth: 2, borderColor: C.teal },
  smallNodeRed: { backgroundColor: '#7A222C', borderWidth: 2, borderColor: C.red, shadowColor: C.red, shadowOpacity: 0.6, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  branchCard: { flex: 1, minHeight: 40, justifyContent: 'center', paddingVertical: 9, paddingHorizontal: 10, borderRadius: 12, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  branchNum: { fontSize: 13.5, fontWeight: '700', minWidth: 12 },
  roman: { color: C.blueSoft, fontFamily: 'Georgia', minWidth: 18 },
  branchItem: { color: C.text, fontSize: 12.5, fontWeight: '500', lineHeight: 16, flexShrink: 1 },
  branchSub: { color: C.muted, fontSize: 11, paddingLeft: 26 },

  tabBar: { backgroundColor: '#0A1420', borderTopWidth: 1, borderTopColor: C.border },
  tabRow: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 10, paddingBottom: 6 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, paddingVertical: 2, minHeight: 48, gap: 3 },
  tabLabel: { fontSize: 10.5 },

  // shared screen chrome
  screenHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  iconBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  screenTitle: { color: C.text, fontSize: 22, fontWeight: '700', marginTop: 2 },
  footer: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  primaryBtn: { minHeight: 54, paddingVertical: 8, borderRadius: 16, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 12 },
  primaryBtnText: { fontSize: 15, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
  textBtn: { height: 48, alignItems: 'center', justifyContent: 'center' },
  textBtnText: { fontSize: 14, fontWeight: '600' },

  // video
  videoCard: { marginHorizontal: 16, borderRadius: 18, overflow: 'hidden', backgroundColor: '#050B12', borderWidth: 1, borderColor: C.border },
  playBtn: { width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: C.blue, backgroundColor: 'rgba(15,42,69,0.9)', alignItems: 'center', justifyContent: 'center' },
  videoBar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: C.border },
  videoTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: C.border, overflow: 'hidden' },
  videoFill: { height: 4 },
  videoTime: { color: C.muted, fontSize: 11, fontVariant: ['tabular-nums'] },
  steps: { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
  quickCard: { marginHorizontal: 16, marginBottom: 14, padding: 14, borderRadius: 16, backgroundColor: C.blueDeep, borderWidth: 1, borderColor: '#24527F' },
  quickDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.blue, marginTop: 8 },
  lockedNote: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, backgroundColor: C.locked, borderWidth: 1, borderColor: C.lockedBorder },
  checkCard: { gap: 10, padding: 14, borderRadius: 16, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border },
  checkTitle: { color: C.text, fontSize: 15.5, fontWeight: '700' },
  checkNum: { color: C.blueSoft, fontSize: 14, fontWeight: '700', minWidth: 22, lineHeight: 21 },
  tickBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 46, marginTop: 4, borderRadius: 12, borderWidth: 1, borderColor: C.lockedBorder, backgroundColor: C.locked },
  tickBox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.muted, alignItems: 'center', justifyContent: 'center' },
  mnemonicCard: { padding: 14, borderRadius: 16, backgroundColor: C.goldDeep, borderWidth: 1, borderColor: '#6B5A2A', gap: 6 },
  summaryCard: { gap: 12, padding: 14, borderRadius: 16, backgroundColor: C.goldDeep, borderWidth: 1.5, borderColor: '#6B5A2A' },
  comingSoon: { alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 24 },
  comingSoonTitle: { color: C.text, fontSize: 15.5, fontWeight: '700', marginTop: 4 },
  mnemonicText: { color: C.text, fontSize: 15, lineHeight: 22, fontWeight: '600' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  stepDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  stepNum: { fontSize: 13, fontWeight: '700' },
  stepTitle: { color: C.text, fontSize: 14, fontWeight: '600' },
  stepSub: { color: C.muted, fontSize: 12, marginTop: 1 },
  sectionHeading: { color: C.text, fontSize: 17, fontWeight: '700' },
  para: { color: C.body, fontSize: 14.5, lineHeight: 21 },
  table: { borderRadius: 12, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  tableRow: { flexDirection: 'row' },
  tableHead: { flex: 1, color: C.muted, fontSize: 12, fontWeight: '700', padding: 10 },
  tableCell: { flex: 1, color: C.body, fontSize: 13, lineHeight: 18, padding: 10 },
  tableFirstCol: { flex: 0, width: 72 },
  note: { color: C.muted, fontSize: 12.5, lineHeight: 18, fontStyle: 'italic' },

  // quiz
  quizMeta: { color: C.muted, fontSize: 12, fontWeight: '500' },
  segments: { flexDirection: 'row', gap: 6, marginTop: 8 },
  segment: { flex: 1, height: 6, borderRadius: 3 },
  question: { color: C.text, fontSize: 21, lineHeight: 27, fontWeight: '700' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5 },
  optionBadge: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  optionLetter: { fontSize: 13, fontWeight: '700' },
  optionText: { flex: 1, color: C.text, fontSize: 14.5, fontWeight: '500', lineHeight: 20 },
  feedback: { padding: 12, borderRadius: 14, borderWidth: 1 },
  burst: { borderRadius: 14, borderWidth: 3, borderColor: C.teal },
  bigBadge: {
    alignItems: 'center',
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: 28,
    backgroundColor: 'rgba(14,59,51,0.96)',
    borderWidth: 2,
    borderColor: C.teal,
    shadowColor: C.teal,
    shadowOpacity: 0.6,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  bigBadgeNum: { color: C.tealSoft, fontSize: 40, fontWeight: '800' },
  bigBadgeLabel: { color: C.tealSoft, fontSize: 11, letterSpacing: 3, fontWeight: '700', marginTop: 2 },
  feedbackTitle: { fontSize: 14, fontWeight: '700' },
  feedbackText: { color: '#E2ECF3', fontSize: 12.5, lineHeight: 18, marginTop: 3 },
  scoreRing: { marginTop: 72, width: 148, height: 148, borderRadius: 74, borderWidth: 6, alignItems: 'center', justifyContent: 'center' },
  scoreBig: { color: C.text, fontSize: 40, fontWeight: '700' },
  scoreSmall: { color: C.muted, fontSize: 13 },
  resultTitle: { color: C.text, fontSize: 26, fontWeight: '700', marginTop: 22, textAlign: 'center' },
  resultText: { color: C.body, fontSize: 14, lineHeight: 20, marginTop: 8, textAlign: 'center', maxWidth: 310 },

  // signed off
  bigLock: { width: 128, height: 128, borderRadius: 40, backgroundColor: C.tealDeep, borderWidth: 2, borderColor: C.teal, alignItems: 'center', justifyContent: 'center', shadowColor: C.teal, shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 0 } },
  bigStamp: { position: 'absolute', right: -40, bottom: -22, width: 72, height: 72, borderRadius: 36, backgroundColor: C.gold, borderWidth: 3, borderColor: C.bg, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-14deg' }] },
  bigStampText: { color: '#2A2004', fontSize: 7.5, letterSpacing: 1, fontWeight: '800' },
  tiles: { flexDirection: 'row', gap: 12, marginTop: 26, alignSelf: 'stretch' },
  tile: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  tileBig: { color: C.text, fontSize: 18, fontWeight: '700' },
  tileSmall: { color: C.muted, fontSize: 11.5 },
  unlockCard: { marginTop: 14, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: C.blueDeep, borderWidth: 1.5, borderColor: C.blue },
  unlockIcon: { width: 44, height: 44, borderRadius: 15, backgroundColor: '#123A60', alignItems: 'center', justifyContent: 'center' },
  stationBadge: { position: 'absolute', left: -16, bottom: -14, width: 40, height: 40, borderRadius: 20, zIndex: 5, elevation: 6, alignItems: 'center', justifyContent: 'center' },
  stationBadgeSmall: { left: -14, bottom: -12, width: 34, height: 34, borderRadius: 17 }, // on the smaller branch nodes
  stationDisc: { borderRadius: 999, backgroundColor: C.gold, borderWidth: 2, borderColor: C.bg },
  stationRing: { borderRadius: 999, borderWidth: 3, borderColor: C.gold },
  badgeTap: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  bestRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginBottom: 8, padding: 12, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  bestTime: { color: C.goldSoft, fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },

  // promotion
  rankBadge: { marginTop: 18, width: 136, height: 136, borderRadius: 68, backgroundColor: C.goldDeep, borderWidth: 3, borderColor: C.gold, alignItems: 'center', justifyContent: 'center', shadowColor: C.gold, shadowOpacity: 0.45, shadowRadius: 24, shadowOffset: { width: 0, height: 0 } },
  rankBadgeText: { color: C.goldSoft, fontSize: 22, fontWeight: '700' },
  ladderCard: { marginTop: 26, alignSelf: 'stretch', padding: 14, borderRadius: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  ladderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1.5 },
  ladderDot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
