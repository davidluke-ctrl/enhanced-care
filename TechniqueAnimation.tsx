// One technique animation in a lesson, shown in a small web view that fits its content exactly.
// It starts on a big play button: Play runs every step in turn with its caption, like a short video,
// or the trainee can step through with Back and Next. Tells the lesson when the last step has played.
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { techniquePageHtml } from './techniquePage';
import type { TechniqueMessage } from './techniquePage';
import { C } from './theme';

// A first guess at the height (step count, drawing, caption and buttons) until the page reports its own
const guessHeight = (w: number) => Math.round(((w - 12) * 180) / 320) + 12 + 32 + 88 + 46 + 36;

export function TechniqueAnimation({
  technique,
  width,
  onEnd,
  onUnavailable,
}: {
  technique: string; // simple | horizontal-mattress | vertical-mattress | instrument-tie | hand-tie | subcuticular | tie-vessel | drain | staple-fire | staple-line
  width: number;
  onEnd: () => void; // the last step has played to the end
  onUnavailable: () => void; // the animation couldn't be shown, so it mustn't hold up the quiz
}) {
  const source = useMemo(() => ({ html: techniquePageHtml(technique) }), [technique]);
  const [height, setHeight] = useState(() => guessHeight(width));
  const [ready, setReady] = useState(false); // hide the web view until it has drawn, so it doesn't flash
  const [failed, setFailed] = useState(false);

  const fail = () => {
    setFailed(true);
    onUnavailable();
  };

  const onMessage = (e: { nativeEvent: { data: string } }) => {
    let m: TechniqueMessage;
    try {
      m = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    if (m.type === 'size') {
      setHeight(m.h);
      setReady(true);
    } else if (m.type === 'end') onEnd();
    else if (m.type === 'error') fail();
  };

  if (failed) {
    return (
      <View style={[st.failed, { width }]}>
        <Text style={st.failedText}>Sorry, the animation couldn't be shown on this phone. Read the steps below instead.</Text>
      </View>
    );
  }

  return (
    <View style={{ width, height, backgroundColor: C.bg }}>
      <WebView
        source={source}
        originWhitelist={['*']}
        style={{ flex: 1, backgroundColor: C.bg }}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
        dataDetectorTypes="none"
        allowsLinkPreview={false}
        textZoom={100}
        onMessage={onMessage}
        onLoadEnd={() => setTimeout(() => setReady(true), 600)}
        onError={fail}
      />
      {!ready && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: C.bg }]} />}
    </View>
  );
}

const st = StyleSheet.create({
  failed: { padding: 16, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  failedText: { color: C.body, fontSize: 14.5, lineHeight: 21 },
});
