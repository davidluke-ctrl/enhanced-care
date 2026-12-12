// Renders each instrument onto a white card: wide (tips left) for the challenge, tall (tips up) for the surgeon card.
// usage: node art/render-instruments.js parts.json outDir [id ...]   (parts.json comes from art/eponyms.py; needs Playwright)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [, , partsFile, outDir, ...only] = process.argv;
const { defs, parts } = JSON.parse(fs.readFileSync(partsFile, 'utf8'));
const CARDS = {
  wide: { w: 1200, h: 496, mx: 60, my: 44 },
  tall: { w: 720, h: 960, mx: 56, my: 56 },
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 960 }, deviceScaleFactor: 1 });
  fs.mkdirSync(outDir, { recursive: true });
  for (const [id, p] of Object.entries(parts)) {
    if (only.length && !only.includes(id)) continue;
    for (const [card, c] of Object.entries(CARDS)) {
      const rotate = card === 'tall' && p.rotate;
      await page.setViewportSize({ width: c.w, height: c.h });
      await page.setContent(`<html><body style="margin:0;background:#fff">
        <svg id="s" xmlns="http://www.w3.org/2000/svg" width="${c.w}" height="${c.h}" viewBox="0 0 ${c.w} ${c.h}">
          ${defs}<rect width="${c.w}" height="${c.h}" fill="#fff"/>
          <g id="fit"><g id="inst">${p[card]}</g></g>
        </svg></body></html>`);
      await page.evaluate(({ c, rotate }) => {
        const g = document.getElementById('inst');
        const b = g.getBBox();
        const pad = 6; // room for the outline, which getBBox leaves out
        const bw = (rotate ? b.height : b.width) + pad * 2;
        const bh = (rotate ? b.width : b.height) + pad * 2;
        const s = Math.min((c.w - 2 * c.mx) / bw, (c.h - 2 * c.my) / bh);
        const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        // centre the instrument, scale it, and for the tall card turn it so the tips point up
        document.getElementById('fit').setAttribute('transform', `translate(${c.w / 2} ${c.h / 2}) scale(${s}) rotate(${rotate ? 90 : 0}) translate(${-cx} ${-cy})`);
      }, { c, rotate });
      await page.screenshot({ path: path.join(outDir, `${id}-${card}.jpg`), type: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: c.w, height: c.h } });
    }
  }
  await browser.close();
  console.log('rendered');
})();
