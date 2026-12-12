// The little web page that shows one technique animation (animations/technique-steps.js) inside the app.
// The animation draws itself. This page colours its buttons and captions to match the app, starts it on a big
// play button like a video, and tells the app how tall it is and when the last step has played.
// No React here, so it can be checked in a browser on its own.
import { TECHNIQUE_STEPS_JS } from './techniqueStepsSource';
import { C } from './theme';

// Messages the page sends to the app
export type TechniqueMessage =
  | { type: 'size'; h: number } // the page's height, so the web view can fit it exactly
  | { type: 'step'; i: number; n: number; playing: boolean } // the step on show
  | { type: 'end' } // the last step has played to the end
  | { type: 'error' }; // there's no animation for this technique

const FONT = "-apple-system, system-ui, 'Helvetica Neue', Arial, sans-serif";

// The page itself. The drawing keeps its own light colours (like the app's other drawings);
// the controls and captions take the app's dark theme through the animation's colour settings.
const PAGE_CSS = `
html, body { margin: 0; padding: 0; background: ${C.bg}; }
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body {
  overflow: hidden; color: ${C.text}; font: 14.5px/1.45 ${FONT};
  -webkit-tap-highlight-color: transparent; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
  --font-ui: ${FONT};
  --surface: ${C.card}; --sunken: #FFFFFF;
  --ink: ${C.text}; --ink-2: ${C.body}; --muted: ${C.muted};
  --line: #050C14; --line-2: ${C.line};
  --blue: ${C.blue}; --blue-press: #2B7AC6; --on-blue: ${C.ink}; --red: ${C.red};
}
technique-steps { display: block; }
`;

// Added inside the animation: the big play button over the drawing, and a step count that
// gives way on narrow screens rather than pushing the step dots off the edge.
const INNER_CSS = `
.poster { position: absolute; inset: 0; display: grid; place-items: center; padding: 0; border: 0; border-radius: 14px; background: rgba(11, 22, 34, 0.12); cursor: pointer; }
.poster span { display: grid; place-items: center; width: 68px; height: 68px; border-radius: 34px; border: 2px solid ${C.blue}; background: rgba(15, 42, 69, 0.92); color: ${C.blueSoft}; }
.poster svg { width: 30px; height: 30px; margin-left: 4px; }
.count { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
`;

// Runs after the animation has built itself
const BRIDGE_JS = `
(function () {
  var post = function (m) {
    try { if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(m)); } catch (e) {}
  };
  var host = document.querySelector('technique-steps');
  if (!host || !host.shadowRoot || !host.fig) { post({ type: 'error' }); return; }
  var root = host.shadowRoot;

  var style = document.createElement('style');
  style.textContent = ${JSON.stringify(INNER_CSS)};
  root.appendChild(style);

  // Start on the first frame, with a big play button over the drawing, like a video
  host.show(0, 0);
  var poster = document.createElement('button');
  poster.type = 'button';
  poster.className = 'poster';
  poster.setAttribute('aria-label', 'Play the animation');
  poster.innerHTML = '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>';
  root.querySelector('.art').appendChild(poster);
  poster.addEventListener('click', function () { host.playAll(); });

  // Moving through the steps in any way takes the play button away.
  // When the last step has played to the end, tell the app.
  var go = host.go.bind(host);
  host.go = function (i, done) {
    if (poster.parentNode) poster.parentNode.removeChild(poster);
    go(i, function () {
      if (host.i === host.n - 1) post({ type: 'end' });
      if (done) done();
    });
  };
  var sync = host.sync.bind(host);
  host.sync = function () {
    sync();
    post({ type: 'step', i: host.i, n: host.n, playing: host.playing });
  };

  // Tell the app how tall the page is, so the web view fits it exactly
  var last = 0;
  var size = function () {
    var h = Math.ceil(host.getBoundingClientRect().height);
    if (h > 0 && h !== last) { last = h; post({ type: 'size', h: h }); }
  };
  if (window.ResizeObserver) new ResizeObserver(size).observe(host);
  window.addEventListener('load', size);
  window.addEventListener('resize', size);
  size();
})();
`;

const escAttr = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

// technique: simple | horizontal-mattress | vertical-mattress | instrument-tie | hand-tie | subcuticular | tie-vessel | drain
export function techniquePageHtml(technique: string) {
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>${PAGE_CSS}</style>
</head>
<body>
<technique-steps technique="${escAttr(technique)}" still></technique-steps>
<script>${TECHNIQUE_STEPS_JS}</script>
<script>${BRIDGE_JS}</script>
</body>
</html>`;
}
