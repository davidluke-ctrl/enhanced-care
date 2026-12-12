// Turns technique-steps.js (the animations) into techniqueStepsSource.ts, so the app can load them into a web view.
// After changing the animations, run this from the project folder:  node animations/make-source.js
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, 'technique-steps.js'), 'utf8');
if (/<\/script|<!--/i.test(src)) throw new Error('The animation code must not contain </script> or <!-- (it goes inside a <script> tag).');

const out =
  "// Made by animations/make-source.js from animations/technique-steps.js – don't edit by hand.\n" +
  '// The step-by-step technique animations, as text to load into a web view.\n' +
  `export const TECHNIQUE_STEPS_JS: string = ${JSON.stringify(src)};\n`;

fs.writeFileSync(path.join(__dirname, '..', 'techniqueStepsSource.ts'), out);
console.log(`Wrote techniqueStepsSource.ts (${Math.round(out.length / 1024)} KB)`);
