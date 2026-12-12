/*!
 * Suture Path · technique step animations
 *
 * One tag per lesson:
 *   <technique-steps technique="simple"></technique-steps>
 *
 * technique = simple | horizontal-mattress | vertical-mattress | instrument-tie |
 *             hand-tie | subcuticular | tie-vessel | drain | staple-fire | staple-line | abdo-layers
 *
 * Each figure is a 320 × 180 schematic in the Suture Path drawing style: skin pad
 * or tissue in section, suture solid on the surface and dashed underneath, red only
 * for indicators (needle tip, 90° and distance marks, pull directions, cut lines).
 * A step animates when it is shown; tap the drawing to replay it.
 *
 * Colours come from the host page's CSS custom properties, using the Suture Path
 * app's names where they exist (--surface, --sunken, --ink, --ink-2, --muted,
 * --line, --line-2, --blue, --blue-press, --on-blue, --pad, --pad-edge, --wound,
 * --nylon) plus drawing-only ones (--nylon-2, --mark, --hole, --plate, --epi,
 * --dermis, --fat, --fat-edge, --steel, --steel-edge, --tube, --tube-edge,
 * --vessel, --vessel-edge, --pad-label, --label-soft). Light defaults below.
 *
 * Script API: el.go(i), el.next(), el.back(), el.playAll(), el.show(i, t)
 * (show draws step i at progress t, 0 to 1, without animating).
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.customElements || customElements.get('technique-steps')) return;

  const NS = 'http://www.w3.org/2000/svg';

  /* ------------------------------------------------------------------ maths */

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // Progress of beat k: 0 before step k, 1 after it, eased across the window a..b of step k.
  const beat = (s, t, k, a = 0, b = 1) => (s < k ? 0 : s > k ? 1 : ease(clamp((t - a) / (b - a))));
  const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const r1 = (n) => Math.round(n * 10) / 10;
  const r2 = (n) => Math.round(n * 100) / 100;

  /* ------------------------------------------------------------- svg helpers */

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  const attr = (n, a) => { for (const k in a) n.setAttribute(k, a[k]); return n; };
  const op = (n, v) => n.setAttribute('opacity', r2(clamp(v)));
  function txt(parent, x, y, s, cls = 'lab', anchor = 'start') {
    const t = el('text', { class: cls, x, y, 'text-anchor': anchor }, parent);
    t.textContent = s;
    return t;
  }

  /* --------------------------------------------------------------- geometry */
  // Shapes are point lists, so they can be measured, cut, deformed and morphed.

  const G = {
    line(a, b) {
      const n = Math.max(1, Math.ceil(dist(a, b) / 2)), o = [];
      for (let i = 0; i <= n; i++) o.push(mix(a, b, i / n));
      return o;
    },
    cubic(a, b, c, d) {
      const n = Math.max(2, Math.ceil((dist(a, b) + dist(b, c) + dist(c, d)) / 2)), o = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t;
        o.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]);
      }
      return o;
    },
    // Angles in radians, y down: (cx + r cos a, cy + r sin a).
    arc(cx, cy, r, a0, a1) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2)), o = [];
      for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
      return o;
    },
    join(...parts) {
      const o = [];
      parts.forEach((p) => p.forEach((q, i) => { if (i === 0 && o.length && dist(o[o.length - 1], q) < 0.05) return; o.push(q); }));
      return o;
    },
    d(pts) {
      if (!pts || pts.length < 2) return '';
      let s = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
      for (let i = 1; i < pts.length; i++) s += `L${r1(pts[i][0])} ${r1(pts[i][1])}`;
      return s;
    },
    // The first fraction f of a point list, by length.
    cut(pts, f) {
      if (f >= 1) return pts;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
      const target = clamp(f) * cum[cum.length - 1], o = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        if (cum[i] <= target) { o.push(pts[i]); continue; }
        o.push(mix(pts[i - 1], pts[i], (target - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)));
        break;
      }
      return o;
    }
  };
  const bez = (C, t) => {
    const u = 1 - t;
    return [
      u * u * u * C[0][0] + 3 * u * u * t * C[1][0] + 3 * u * t * t * C[2][0] + t * t * t * C[3][0],
      u * u * u * C[0][1] + 3 * u * u * t * C[1][1] + 3 * u * t * t * C[2][1] + t * t * t * C[3][1]
    ];
  };

  // A path that can be drawn on progressively; its points can change between frames.
  class Trail {
    constructor(parent, cls, pts) {
      this.v = el('path', { class: cls, d: '' }, parent);
      this.pts = [];
      this.cum = [0];
      this.L = 0;
      this.p = -1;
      if (pts) this.points(pts);
    }
    points(pts) {
      this.pts = pts;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
      this.cum = cum;
      this.L = cum[cum.length - 1] || 0;
      this.p = -1;
      return this;
    }
    locate(p) {
      const tg = clamp(p) * this.L, c = this.cum;
      let lo = 0, hi = c.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= tg) lo = m; else hi = m; }
      return { i: lo, f: clamp((tg - c[lo]) / ((c[hi] - c[lo]) || 1)) };
    }
    at(p) {
      const n = this.pts.length;
      if (!n) return [0, 0];
      if (n === 1) return this.pts[0];
      const { i, f } = this.locate(p);
      return mix(this.pts[i], this.pts[Math.min(i + 1, n - 1)], f);
    }
    set(p) {
      p = clamp(p);
      if (p === this.p) return this;
      this.p = p;
      if (p <= 0 || this.L === 0) { this.v.setAttribute('d', ''); return this; }
      if (p >= 1) { this.v.setAttribute('d', G.d(this.pts)); return this; }
      const { i, f } = this.locate(p), part = this.pts.slice(0, i + 1);
      part.push(mix(this.pts[i], this.pts[Math.min(i + 1, this.pts.length - 1)], f));
      this.v.setAttribute('d', G.d(part));
      return this;
    }
    fade(v) { op(this.v, v); return this; }
  }

  /* ----------------------------------------------------------- drawing kit */

  // The needle tip: where the needle is at this moment.
  function tip(parent) {
    const g = el('g', { opacity: 0 }, parent);
    el('circle', { class: 'tip-halo', r: 10 }, g);
    el('circle', { class: 'tip-dot', r: 4.4 }, g);
    return {
      at(p, o = 1) { attr(g, { transform: `translate(${r1(p[0])} ${r1(p[1])})`, opacity: r2(clamp(o)) }); },
      hide() { g.setAttribute('opacity', 0); }
    };
  }

  // Red indicator: a line or curve with an open chevron head.
  function arrow(parent, pts, head = true) {
    const g = el('g', { opacity: 0 }, parent);
    el('path', { class: 'mark', d: G.d(pts) }, g);
    if (head) {
      const a = pts[pts.length - 1], b = pts[Math.max(0, pts.length - 4)];
      const ang = Math.atan2(a[1] - b[1], a[0] - b[0]), L = 6, w = 0.55;
      el('path', {
        class: 'mark',
        d: G.d([[a[0] - L * Math.cos(ang - w), a[1] - L * Math.sin(ang - w)], a, [a[0] - L * Math.cos(ang + w), a[1] - L * Math.sin(ang + w)]])
      }, g);
    }
    return g;
  }

  // Red distance mark with a label above it.
  function dim(parent, x1, x2, y, label, side) {
    const g = el('g', { opacity: 0 }, parent);
    el('path', { class: 'mark thin', d: `M${x1} ${y - 3.5}V${y + 3.5}M${x1} ${y}H${x2}M${x2} ${y - 3.5}V${y + 3.5}` }, g);
    if (side === 'right') txt(g, x2 + 5, y + 3.2, label, 'dimtxt', 'start');
    else txt(g, (x1 + x2) / 2, y - 6, label, 'dimtxt', 'middle');
    return g;
  }

  // A hand, as a lettered marker.
  function hand(parent, letter) {
    const g = el('g', { class: 'hand', opacity: 0 }, parent);
    el('circle', { r: 11 }, g);
    txt(g, 0, 4, letter, 'handtxt', 'middle');
    return { at(p, o = 1) { attr(g, { transform: `translate(${r1(p[0])} ${r1(p[1])})`, opacity: r2(clamp(o)) }); } };
  }

  const dot = (parent, cls, p, r) => el('circle', { class: cls, cx: p[0], cy: p[1], r }, parent);
  const place = (n, p) => attr(n, { cx: r1(p[0]), cy: r1(p[1]) });

  // Overhead skin pad, or a neutral plate behind side and section views.
  const pad = (k) => el('rect', { class: 'pad', x: 16, y: 12, width: 288, height: 156, rx: 16 }, k.root);
  const plate = (k) => el('rect', { class: 'plate', x: 16, y: 12, width: 288, height: 156, rx: 16 }, k.root);

  // The wound on an overhead pad: an open slit that closes as c goes 0 → 1.
  const WOUND = [[160, 24], [154, 62], [166, 118], [160, 156]];
  function slit(parent, open = 4.4, shut = 0.9) {
    const n = el('path', { class: 'slit' }, parent);
    let last = -1;
    return (c) => {
      if (c === last) return;
      last = c;
      const w0 = lerp(open, shut, c), L = [], R = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40, p = bez(WOUND, u), w = w0 * Math.pow(Math.sin(Math.PI * u), 0.7);
        L.push([p[0] - w, p[1]]);
        R.push([p[0] + w, p[1]]);
      }
      n.setAttribute('d', G.d(L.concat(R.reverse())) + 'Z');
    };
  }

  // A skin pad cut through the wound: epidermis, dermis and fat either side of a gap.
  // deform() moves any point with the tissue as the wound closes (c) and the edges evert (E).
  function section(k) {
    const S = { top: 70, epi: 5, derm: 104, base: 160, x0: 24, x1: 296, wc: 160, gt: 16, gb: 2 };
    const g = el('g', {}, k.root);
    const blocks = [-1, 1].map(() => ({
      fat: el('path', { class: 'fat' }, g),
      derm: el('path', { class: 'derm' }, g),
      epi: el('path', { class: 'epi' }, g),
      edge: el('path', { class: 'tedge' }, g)
    }));
    const half = (y) => lerp(S.gt / 2, S.gb / 2, clamp((y - S.top) / (S.base - S.top)));
    function deform(p, c, E) {
      if (c <= 0 && E <= 0) return p;
      const x = p[0], y = p[1], yy = clamp(y, S.top, S.base), h = half(yy);
      const xl = S.wc - h, xr = S.wc + h, d = h * c;
      let nx;
      if (x <= xl) nx = x + d * (x - S.x0) / (xl - S.x0);
      else if (x >= xr) nx = x - d * (S.x1 - x) / (S.x1 - xr);
      else nx = lerp(xl + d, xr - d, (x - xl) / ((xr - xl) || 1));
      const prox = Math.max(0, 1 - Math.abs(nx - S.wc) / 30);
      const deep = y <= S.top ? 1 : Math.max(0, 1 - (y - S.top) / 36);
      return [nx, y - E * prox * prox * deep];
    }
    function band(side, y0, y1) {
      const out = side < 0 ? S.x0 : S.x1, inner = (y) => S.wc + side * half(y), pts = [];
      for (let i = 0; i <= 30; i++) { const f = 1 - Math.pow(1 - i / 30, 2); pts.push([lerp(out, inner(y0), f), y0]); }
      const m = Math.max(2, Math.ceil((y1 - y0) / 4));
      for (let i = 1; i <= m; i++) { const y = lerp(y0, y1, i / m); pts.push([inner(y), y]); }
      for (let i = 1; i <= 12; i++) pts.push([lerp(inner(y1), out, i / 12), y1]);
      return pts;
    }
    let last = '';
    return {
      S,
      deform,
      draw(c = 0, E = 0) {
        const key = `${r2(c)}|${r2(E)}`;
        if (key === last) return;
        last = key;
        [-1, 1].forEach((side, i) => {
          const B = blocks[i], D = (p) => deform(p, c, E);
          const whole = band(side, S.top, S.base).map(D);
          B.fat.setAttribute('d', G.d(whole) + 'Z');
          B.derm.setAttribute('d', G.d(band(side, S.top, S.derm).map(D)) + 'Z');
          B.epi.setAttribute('d', G.d(band(side, S.top, S.top + S.epi).map(D)) + 'Z');
          B.edge.setAttribute('d', G.d(whole) + 'Z');
        });
      }
    };
  }

  // Throws of a knot, drawn as two strands wrapped round each other.
  // A throw T = { x, y, w, a, n, h, p, q, o }: n crossings (3 single, 5 double);
  // strand P enters bottom-left and leaves top-right, Q enters bottom-right and leaves
  // top-left, so every throw swaps the ends over. h flips which strand lies on top.
  function knots(parent) {
    const g = el('g', {}, parent), pool = [];
    let used = 0;
    const put = (cls, pts, o) => {
      let n = pool[used];
      if (!n) { n = el('path', {}, g); pool.push(n); }
      used++;
      attr(n, { class: cls, d: G.d(pts), opacity: r2(clamp(o)) });
    };
    const at = (T, u, s) => [T.x - T.w / 2 + T.w * u, T.y + s * T.a * Math.cos(T.n * Math.PI * u)];
    const run = (T, s, u0, u1) => {
      const m = Math.max(4, Math.ceil(T.w * (u1 - u0) / 1.2)), o = [];
      for (let i = 0; i <= m; i++) o.push(at(T, lerp(u0, u1, i / m), s));
      return o;
    };
    return {
      begin() { used = 0; },
      end() { for (let i = used; i < pool.length; i++) pool[i].setAttribute('d', ''); },
      line(pts, cls, o = 1) { if (o > 0.001) put(cls, pts, o); },
      throwAt(T) {
        const o = T.o == null ? 1 : T.o;
        if (o <= 0.001) return;
        put(T.q, run(T, -1, 0, 1), o);
        put(T.p, run(T, 1, 0, 1), o);
        const half = 0.36 / T.n;
        for (let j = 0; j < T.n; j++) {
          const u = (2 * j + 1) / (2 * T.n), pOver = (j % 2 === 0) === (T.h > 0), s = pOver ? 1 : -1;
          put('case', run(T, s, u - half, u + half), o);
          put(pOver ? T.p : T.q, run(T, s, u - half, u + half), o);
        }
      },
      ends(T) { return { pIn: at(T, 0, 1), pOut: at(T, 1, 1), qIn: at(T, 1, -1), qOut: at(T, 0, -1) }; }
    };
  }
  const lerpT = (A, B, f) => ({ x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f), w: lerp(A.w, B.w, f), a: lerp(A.a, B.a, f), n: A.n, h: A.h });
  // A strand rising from one point to another.
  const rise = (a, b) => { const m = lerp(a[1], b[1], 0.5); return G.cubic(a, [a[0], m], [b[0], m], b); };

  /* ---------------------------------------------------------------- figures */

  const FIG = {};

  /* α  Simple interrupted suture, in section */
  FIG.simple = {
    name: 'Simple suture',
    label: 'Cross-section through a skin pad and wound: one simple interrupted suture is placed at 90 degrees, pulled through, tied on your side and cut.',
    steps: [
      { title: 'Go in at 90°', text: 'Evert the edge with toothed forceps and go in on your side at 90°, about 5 mm from the edge.' },
      { title: 'Out the far side', text: 'Turn your wrist so the needle follows its curve under the wound and out, the same distance from the far edge.' },
      { title: 'Pull through', text: 'Follow the curve to draw the needle out, then pull through until a short tail is left on your side.' },
      { title: 'Tie it off', text: 'Instrument tie on your side, so the knot sits off the wound. The edges should just meet, slightly everted.', ms: 2400 },
      { title: 'Cut', text: 'Cut both ends about 5 mm long, so the suture is easy to find and remove.', ms: 1600 }
    ],
    build(k) {
      plate(k);
      const sec = section(k);
      txt(k.root, 30, 32, 'YOUR SIDE');
      txt(k.root, 290, 32, 'FAR SIDE', 'lab', 'end');
      txt(k.root, 288, 92, 'dermis', 'lab soft', 'end');
      txt(k.root, 288, 138, 'fat', 'lab soft', 'end');
      const IN = [127, 70], OUT = [193, 70], KN = [131, 63], PULL = [234, 46];
      const arc = G.arc(160, 70, 33, Math.PI, 0);
      const ghost = el('path', { class: 'ghost', d: G.d(arc) }, k.root);
      const right = el('g', { opacity: 0 }, k.root);
      el('path', { class: 'mark thin', d: 'M127 79H136V70' }, right);
      const dL = dim(k.root, 127, 152, 58, '5 mm'), dR = dim(k.root, 168, 193, 58, '5 mm');
      const lead = new Trail(k.root, 'over', G.cubic(IN, [127, 50], [119, 34], [106, 15]));
      const route = new Trail(k.root, 'over', arc);
      const pull = el('path', { class: 'over' }, k.root);
      const pass = new Trail(k.root, 'over', []);
      const link = el('path', { class: 'over' }, k.root);
      const tails = el('path', { class: 'over' }, k.root);
      const knot = dot(k.root, 'knot', KN, 3.8);
      const cut = arrow(k.root, [[110, 50], [134, 41]], false);
      const tp = tip(k.root);
      return (s, t) => {
        const go = beat(s, t, 0, 0.08, 0.92), out = beat(s, t, 1, 0, 0.92), pl = beat(s, t, 2, 0.05, 0.92);
        const tie = beat(s, t, 3, 0, 0.32), c = beat(s, t, 3, 0.3, 1), cu = beat(s, t, 4, 0.25, 0.75);
        const E = 4.5 * c, D = (p) => sec.deform(p, c, E);
        sec.draw(c, E);
        op(right, beat(s, t, 0, 0, 0.25) * (1 - beat(s, t, 1, 0, 0.25)));
        op(dL, beat(s, t, 0, 0.1, 0.35) * (1 - beat(s, t, 2, 0, 0.3)));
        op(dR, beat(s, t, 1, 0.7, 0.95) * (1 - beat(s, t, 2, 0, 0.3)));
        op(ghost, 1 - beat(s, t, 2, 0, 0.4));
        const f = s === 0 ? go * 0.5 : s === 1 ? 0.5 + out * 0.5 : 1;
        if (c > 0) route.points(arc.map(D)); else if (route.pts !== arc) route.points(arc);
        route.set(f);
        lead.set(1 - 0.66 * pl).fade(1 - tie);
        const pp = mix(OUT, PULL, pl);
        pull.setAttribute('d', s >= 2 && tie < 1 ? G.d(G.line(OUT, pp)) : '');
        op(pull, 1 - tie);
        pass.points(G.cubic(OUT, [184, lerp(63, 66, c)], [150, lerp(60, 63, c)], KN).map(D)).set(clamp(tie * 1.1));
        link.setAttribute('d', G.d(G.line(IN, KN).map(D)));
        op(link, tie);
        const kn = D(KN);
        place(knot, kn);
        op(knot, beat(s, t, 3, 0.22, 0.4));
        const len = lerp(1, 0.4, cu);
        tails.setAttribute('d', G.d([kn, D(mix(KN, [106, 36], len))]) + G.d([kn, D(mix(KN, [121, 30], len))]));
        op(tails, beat(s, t, 3, 0.24, 0.42));
        op(cut, beat(s, t, 4, 0, 0.22) * (1 - beat(s, t, 4, 0.8, 1)));
        if (s <= 1) tp.at(route.at(f));
        else tp.at(pp, s === 2 ? 1 : 1 - beat(s, t, 3, 0, 0.2));
      };
    }
  };

  /* β  Horizontal mattress, overhead (as in the first prototype) */
  FIG['horizontal-mattress'] = {
    name: 'Horizontal mattress suture',
    label: 'Overhead view of a skin pad: a horizontal mattress suture goes under the wound, along the far side, back under the wound, and is tied on your side.',
    steps: [
      { title: 'First bite', text: 'Go in on your side, pass under the wound and come out the same distance from the far edge.' },
      { title: 'Step along', text: 'Move about 5 mm along the far side, parallel to the wound, and go back in.' },
      { title: 'Back across', text: 'Pass under the wound again and come out on your side, level with where you went in.' },
      { title: 'Tie it off', text: 'Tie on your side so the knot sits off the wound. Snug, not tight.', ms: 2200 }
    ],
    build(k) {
      pad(k);
      const wound = slit(k.root);
      txt(k.root, 32, 34, 'YOUR SIDE');
      txt(k.root, 288, 34, 'FAR SIDE', 'lab', 'end');
      const A = [118, 70], B = [202, 70], C = [202, 110], D = [118, 110], K = [100, 90];
      el('path', { class: 'ghost', d: 'M118 70H202V110H118M118 70L100 90L118 110' }, k.root);
      const tail0 = new Trail(k.root, 'over', G.cubic(A, [110, 63], [100, 59], [86, 57]));
      const p1 = new Trail(k.root, 'under', G.line(A, B));
      const p2 = new Trail(k.root, 'over', G.line(B, C));
      const p3 = new Trail(k.root, 'under', G.line(C, D));
      const t1 = new Trail(k.root, 'over', G.line(A, K)), t2 = new Trail(k.root, 'over', G.line(D, K));
      const tails = el('path', { class: 'over', d: 'M100 90l-16-8M100 90l-16 8' }, k.root);
      const knot = dot(k.root, 'knot', K, 4);
      const holes = [A, B, C, D].map((p) => dot(k.root, 'hole', p, 3.2));
      const tp = tip(k.root);
      return (s, t) => {
        const a = beat(s, t, 0, 0.05, 0.9), b = beat(s, t, 1, 0.05, 0.9), c = beat(s, t, 2, 0.05, 0.9);
        const tie = beat(s, t, 3, 0, 0.4), close = beat(s, t, 3, 0.35, 1);
        wound(close);
        tail0.set(1).fade(1 - tie);
        const dim = (j) => (s > j && s < 3 ? 0.55 : 1);
        p1.set(a).fade(dim(0));
        p2.set(b).fade(dim(1));
        p3.set(c).fade(dim(2));
        t1.set(tie);
        t2.set(tie);
        op(knot, beat(s, t, 3, 0.3, 0.5));
        op(tails, beat(s, t, 3, 0.35, 0.6));
        op(holes[0], 1);
        op(holes[1], 0.3 + 0.7 * clamp((a - 0.9) * 10));
        op(holes[2], 0.3 + 0.7 * clamp((b - 0.9) * 10));
        op(holes[3], 0.3 + 0.7 * clamp((c - 0.9) * 10));
        if (s === 0) tp.at(p1.at(a));
        else if (s === 1) tp.at(p2.at(b));
        else if (s === 2) tp.at(p3.at(c));
        else tp.at(D, 1 - beat(s, t, 3, 0, 0.25));
      };
    }
  };

  /* γ  Vertical mattress, in section: far–far, then near–near */
  FIG['vertical-mattress'] = {
    name: 'Vertical mattress suture',
    label: 'Cross-section through a skin pad and wound: a vertical mattress suture takes a deep far bite, comes back with a shallow near bite in the same line, and is tied on your side so the edges evert.',
    steps: [
      { title: 'Far bite', text: 'Go in on your side about 6–8 mm from the edge and take a deep bite under the wound, out the same distance from the far edge.', ms: 2000 },
      { title: 'Back in, close to the edge', text: 'Reverse the needle (backhand) and go back in on the far side, about 1–2 mm from the edge, in line with the first bite.' },
      { title: 'Near bite', text: 'Take a shallow bite back across the wound, just into the dermis, and come out on your side 1–2 mm from the edge.' },
      { title: 'Tie it off', text: 'Tie on your side, off the wound. Snug: the near bite lines the edges up and everts them.', ms: 2400 }
    ],
    build(k) {
      plate(k);
      const sec = section(k);
      txt(k.root, 30, 32, 'YOUR SIDE');
      txt(k.root, 290, 32, 'FAR SIDE', 'lab', 'end');
      txt(k.root, 288, 92, 'dermis', 'lab soft', 'end');
      txt(k.root, 288, 138, 'fat', 'lab soft', 'end');
      const FIN = [112, 70], FOUT = [208, 70], NIN = [177, 70], NOUT = [143, 70], KN = [126, 62];
      const far = G.arc(160, 70, 48, Math.PI, 0);
      const hopAt = (c) => G.cubic(FOUT, [204, lerp(61, 67, c)], [182, lerp(61, 67, c)], NIN);
      const hop = hopAt(0);
      const near = G.arc(160, 70, 17, 0, Math.PI);
      const ghost = el('path', { class: 'ghost', d: G.d(G.join(far, hop, near)) }, k.root);
      const dims = [dim(k.root, 112, 152, 58, '6–8 mm'), dim(k.root, 168, 208, 58, '6–8 mm'), dim(k.root, 168, 177, 58, '1–2 mm'), dim(k.root, 143, 152, 58, '1–2 mm', 'right')];
      const lead = new Trail(k.root, 'over', G.cubic(FIN, [112, 52], [108, 34], [100, 15]));
      const farT = new Trail(k.root, 'over', far), hopT = new Trail(k.root, 'over', hop), nearT = new Trail(k.root, 'over', near);
      const trail = new Trail(k.root, 'over', G.cubic(NOUT, [143, 56], [136, 46], [118, 34]));
      const links = el('path', { class: 'over' }, k.root);
      const tails = el('path', { class: 'over' }, k.root);
      const knot = dot(k.root, 'knot', KN, 3.8);
      const tp = tip(k.root);
      return (s, t) => {
        const a = beat(s, t, 0, 0.06, 0.92), b = beat(s, t, 1, 0.1, 0.9), n = beat(s, t, 2, 0.06, 0.92);
        const tie = beat(s, t, 3, 0, 0.3), c = beat(s, t, 3, 0.28, 1), E = 7 * c, D = (p) => sec.deform(p, c, E);
        sec.draw(c, E);
        if (c > 0) { farT.points(far.map(D)); hopT.points(hopAt(c).map(D)); nearT.points(near.map(D)); }
        farT.set(a);
        hopT.set(b);
        nearT.set(n);
        op(ghost, 1 - beat(s, t, 3, 0, 0.3));
        op(dims[0], beat(s, t, 0, 0.05, 0.3) * (1 - beat(s, t, 1, 0, 0.3)));
        op(dims[1], beat(s, t, 0, 0.75, 0.95) * (1 - beat(s, t, 1, 0, 0.3)));
        op(dims[2], beat(s, t, 1, 0.5, 0.8) * (1 - beat(s, t, 2, 0, 0.25)));
        op(dims[3], beat(s, t, 2, 0.75, 0.95) * (1 - beat(s, t, 3, 0, 0.3)));
        lead.set(1).fade(1 - tie);
        trail.set(n >= 1 ? 1 : 0).fade((s === 2 ? clamp((n - 0.96) * 25) : 1) * (1 - tie));
        const kn = D(KN);
        links.setAttribute('d', G.d(G.cubic(FIN, [114, 66], [120, 63], KN).map(D)) + G.d(G.cubic(NOUT, [138, 66], [132, 63], KN).map(D)));
        op(links, tie);
        place(knot, kn);
        op(knot, beat(s, t, 3, 0.2, 0.36));
        tails.setAttribute('d', G.d([kn, D([110, 46])]) + G.d([kn, D([119, 41])]));
        op(tails, beat(s, t, 3, 0.22, 0.4));
        if (s === 0) tp.at(farT.at(a));
        else if (s === 1) tp.at(hopT.at(b));
        else if (s === 2) tp.at(nearT.at(n));
        else tp.at(nearT.at(1), 1 - beat(s, t, 3, 0, 0.2));
      };
    }
  };

  /* δ  Instrument tie, overhead close-up */
  FIG['instrument-tie'] = {
    name: 'Instrument tie',
    label: 'Close-up, from above, of a suture across a wound tied with the needle holder: two wraps and pull through with hands crossed, one wrap the other way and pull through with hands back, then a third throw and cut.',
    steps: [
      { title: 'Short end, long end', text: 'Pull through until about 3 cm of short end is left. Hold the long end in your left hand.' },
      { title: 'Wrap twice', text: 'Lay the needle holder between the ends, parallel to the wound, and wrap the long end twice round its tip.', ms: 2300 },
      { title: 'Grasp and pull through', text: 'Grasp the very end of the short end and draw it through the loops, crossing your hands so the throw lies flat.', ms: 3000 },
      { title: 'Wrap once, the other way', text: 'Come back between the ends and wrap the long end once round the tip, in the opposite direction.', ms: 2100 },
      { title: 'Pull through, hands back', text: 'Grasp the short end and pull it through as your hands go back to where they started. That squares the knot.', ms: 2800 },
      { title: 'Third throw, then cut', text: 'Add a third throw like the first, hands crossing again, then cut the ends.', ms: 2300 }
    ],
    build(k) {
      pad(k);
      const wound = slit(k.root);
      const HL = [122, 128], HR = [198, 128];
      el('path', { class: 'under', d: G.d(G.line(HL, HR)) }, k.root);
      dot(k.root, 'hole', HL, 3.4);
      dot(k.root, 'hole', HR, 3.4);
      const labL = txt(k.root, 76, 118, 'long end', 'lab soft', 'middle');
      const labS = txt(k.root, 236, 156, 'short end', 'lab soft', 'middle');
      const kl = knots(k.root);
      // Needle holder: tip at the local origin pointing up, leaning 14°, drawn 1.45× (rings off the pad).
      const ROT = -14, SC = 1.45, CR = Math.cos(ROT * Math.PI / 180), SR = Math.sin(ROT * Math.PI / 180);
      const W = (tp, p) => [tp[0] + SC * (p[0] * CR - p[1] * SR), tp[1] + SC * (p[0] * SR + p[1] * CR)];
      const ig = el('g', { class: 'inst' }, k.root);
      const coilBack = el('path', { class: 'under behind' }, ig);
      const shanks = 'M-2.5 34L-8 92M2.5 34L8 92';
      el('path', { class: 'bar-o', d: shanks }, ig);
      el('path', { class: 'bar-i', d: shanks }, ig);
      [-12, 12].forEach((x) => { el('circle', { class: 'bar-o', cx: x, cy: 100, r: 7.5 }, ig); el('circle', { class: 'bar-i', cx: x, cy: 100, r: 7.5 }, ig); });
      el('rect', { class: 'steel', x: -5.5, y: 24, width: 11, height: 10, rx: 2.5 }, ig);
      el('path', { class: 'steel', d: 'M-1.7 1Q0 -1.2 1.7 1L3.3 24H-3.3Z' }, ig);
      el('path', { class: 'jawline', d: 'M0 4V24' }, ig);
      const coilFront = el('path', { class: 'over' }, ig);
      const wrapR = arrow(ig, G.cubic([-15, 31], [-6, 25], [6, 25], [15, 30]));
      const wrapL = arrow(ig, G.cubic([15, 31], [6, 25], [-6, 25], [-15, 30]));
      const Lh = hand(k.root, 'L');
      const moveL = arrow(k.root, G.cubic([92, 24], [138, 17], [186, 17], [230, 24]));
      const moveLback = arrow(k.root, G.cubic([230, 24], [186, 17], [138, 17], [92, 24]));
      const moveI = arrow(k.root, G.line([196, 160], [128, 160]));
      const moveIback = arrow(k.root, G.line([128, 160], [196, 160]));
      const cut = arrow(k.root, [[160, 80], [214, 80]], false);
      // Coils of the long end round the jaws (local coordinates). dir 1 crosses over the jaws left to right.
      function coil(turns, dir) {
        const front = [], back = [];
        for (let j = 0; j < turns; j++) {
          const y = 7 + 7 * j;
          front.push(G.cubic([-7.5 * dir, y], [-3 * dir, y - 2.2], [3 * dir, y + 0.6], [7.5 * dir, y + 3]));
          back.push(G.cubic([7.5 * dir, y + 3], [10 * dir, y + 4.5], [-10 * dir, y + 5.5], [-7.5 * dir, y + 7]));
        }
        return { front, back, entry: [-7.5 * dir, 7], exit: [-7.5 * dir, 7 + 7 * turns] };
      }
      const C2 = coil(2, 1), C1 = coil(1, -1);
      const I0 = [236, 178], I1 = [160, 56], ST0 = [248, 134], ST1 = [74, 136], ST2 = [248, 132];
      const L0 = [54, 42], L1 = [266, 46];
      const T1 = { x: 186, y: 122, w: 34, a: 6, n: 5, h: 1, p: 'over', q: 'over alt' };
      const T2 = { x: 186, y: 109, w: 30, a: 5.5, n: 3, h: -1, p: 'over alt', q: 'over' };
      const T3 = { x: 186, y: 96, w: 30, a: 5.5, n: 3, h: 1, p: 'over', q: 'over alt' };
      const lying = (from, to) => G.cubic(from, [lerp(from[0], to[0], 0.4), from[1] + 9], [lerp(from[0], to[0], 0.75), to[1] + 2], to);
      const toHand = (p, h) => G.cubic(p, [p[0] + (h[0] - p[0]) * 0.2, p[1] - 26], [h[0] + (p[0] < h[0] ? -18 : 18), h[1] + 16], h);
      const toTip = (p, q) => G.cubic(p, [lerp(p[0], q[0], 0.3), p[1] - 8], [lerp(p[0], q[0], 0.7), q[1] - 8], q);
      const coilPaths = (C, show) => {
        const fr = [], bk = [];
        C.front.forEach((f, j) => { if (show > j) fr.push(G.d(f)); });
        C.back.forEach((b, j) => { if (show > j + 0.5) bk.push(G.d(b)); });
        attr(coilFront, { d: fr.join('') });
        attr(coilBack, { d: bk.join('') });
      };
      return (s, t) => {
        const e1 = kl.ends(T1), e2 = kl.ends(T2), e3 = kl.ends(T3);
        let I = I0, L = L0, iO = 1, lO = 1, coilShow = 0, C = C2;
        kl.begin();
        op(labS, 1 - beat(s, t, 1, 0, 0.3));
        op(labL, 1 - beat(s, t, 1, 0, 0.3));
        wound(beat(s, t, 2, 0.55, 1));
        if (s <= 1) {
          const m = beat(s, t, 1, 0, 0.35), w = beat(s, t, 1, 0.38, 0.9);
          I = mix(I0, I1, m);
          iO = s === 0 ? 0 : clamp(m * 3);
          coilShow = s === 1 ? w * 2 : 0;
          kl.line(lying(HR, ST0), 'over alt');
          const pre = 1 - clamp(w * 4);
          kl.line(toHand(HL, L), 'over', pre);
          if (coilShow > 0) {
            kl.line(rise(HL, W(I, C.entry)), 'over', 1 - pre);
            kl.line(toHand(W(I, C.exit), L), 'over', 1 - pre);
          }
        } else if (s === 2) {
          const m = beat(s, t, 2, 0, 0.3), pl = beat(s, t, 2, 0.4, 1), kn = beat(s, t, 2, 0.48, 0.68);
          I = t < 0.4 ? mix(I1, ST0, m) : mix(ST0, ST1, pl);
          L = mix(L0, L1, pl);
          coilShow = 2 * (1 - kn);
          const pre = 1 - kn;
          kl.line(t < 0.4 ? lying(HR, ST0) : toTip(HR, I), 'over alt', pre);
          kl.line(rise(HL, W(I, C.entry)), 'over', pre);
          kl.line(toHand(W(I, C.exit), L), 'over', pre);
          kl.line(G.line(HL, e1.pIn), 'over', kn);
          kl.line(G.line(HR, e1.qIn), 'over alt', kn);
          kl.throwAt(Object.assign({}, T1, { o: kn }));
          kl.line(toHand(e1.pOut, L), 'over', kn);
          kl.line(toTip(e1.qOut, I), 'over alt', kn);
        } else {
          kl.line(G.line(HL, e1.pIn), 'over');
          kl.line(G.line(HR, e1.qIn), 'over alt');
          kl.throwAt(T1);
          if (s === 3) {
            const m = beat(s, t, 3, 0, 0.4), w = beat(s, t, 3, 0.45, 0.85);
            I = mix(ST1, I1, m);
            L = L1;
            C = C1;
            coilShow = w;
            kl.line(lying(e1.qOut, ST1), 'over alt');
            const pre = 1 - clamp(w * 4);
            kl.line(toHand(e1.pOut, L), 'over', pre);
            if (w > 0) {
              kl.line(rise(e1.pOut, W(I, C.entry)), 'over', 1 - pre);
              kl.line(toHand(W(I, C.exit), L), 'over', 1 - pre);
            }
          } else if (s === 4) {
            const m = beat(s, t, 4, 0, 0.3), pl = beat(s, t, 4, 0.4, 1), kn = beat(s, t, 4, 0.48, 0.68);
            I = t < 0.4 ? mix(I1, ST1, m) : mix(ST1, ST2, pl);
            L = mix(L1, L0, pl);
            C = C1;
            coilShow = 1 - kn;
            const pre = 1 - kn;
            kl.line(t < 0.4 ? lying(e1.qOut, ST1) : toTip(e1.qOut, I), 'over alt', pre);
            kl.line(rise(e1.pOut, W(I, C.entry)), 'over', pre);
            kl.line(toHand(W(I, C.exit), L), 'over', pre);
            kl.line(G.line(e1.qOut, e2.pIn), 'over alt', kn);
            kl.line(G.line(e1.pOut, e2.qIn), 'over', kn);
            kl.throwAt(Object.assign({}, T2, { o: kn }));
            kl.line(toTip(e2.pOut, I), 'over alt', kn);
            kl.line(toHand(e2.qOut, L), 'over', kn);
          } else {
            const th = beat(s, t, 5, 0, 0.42), cu = beat(s, t, 5, 0.5, 0.88);
            I = mix(ST2, ST1, th);
            L = mix(L0, L1, th);
            iO = 1 - beat(s, t, 5, 0.45, 0.7);
            lO = iO;
            kl.line(G.line(e1.qOut, e2.pIn), 'over alt');
            kl.line(G.line(e1.pOut, e2.qIn), 'over');
            kl.throwAt(T2);
            kl.line(toTip(e2.pOut, ST2), 'over alt', 1 - th);
            kl.line(toHand(e2.qOut, L0), 'over', 1 - th);
            kl.line(G.line(e2.qOut, e3.pIn), 'over', th);
            kl.line(G.line(e2.pOut, e3.qIn), 'over alt', th);
            kl.throwAt(Object.assign({}, T3, { o: th }));
            const keep = lerp(1, 0.07, cu);
            kl.line(G.cut(toHand(e3.pOut, L), keep), 'over', th);
            kl.line(G.cut(toTip(e3.qOut, I), keep), 'over alt', th);
          }
        }
        kl.end();
        op(cut, s === 5 ? beat(s, t, 5, 0.42, 0.55) * (1 - beat(s, t, 5, 0.85, 1)) : 0);
        coilPaths(C, coilShow);
        attr(ig, { transform: `translate(${r1(I[0])} ${r1(I[1])}) rotate(${ROT}) scale(${SC})`, opacity: r2(iO) });
        Lh.at(L, lO);
        op(wrapR, s === 1 ? beat(s, t, 1, 0.35, 0.5) : 0);
        op(wrapL, s === 3 ? beat(s, t, 3, 0.42, 0.55) : 0);
        const pulling2 = s === 2 ? beat(s, t, 2, 0.38, 0.5) : 0;
        const pulling4 = s === 4 ? beat(s, t, 4, 0.38, 0.5) : 0;
        op(moveL, pulling2);
        op(moveI, pulling2);
        op(moveLback, pulling4);
        op(moveIback, pulling4);
      };
    }
  };

  /* ε  Hand tie: one-handed reef knot, overhead close-up */
  FIG['hand-tie'] = {
    name: 'Hand tie',
    label: 'Close-up, from above, of a suture across a wound tied by hand as a reef knot: first throw, hands cross to lay it flat, second throw the other way, hands come back, then a third throw and cut.',
    steps: [
      { title: 'An end in each hand', text: 'Hold the short end in your left hand and the long end in your right, with gentle tension.' },
      { title: 'First throw', text: 'With your left index finger, loop the short end round the long end and pull it through.' },
      { title: 'Lay it flat', text: 'Cross your hands, pulling in line with the knot, and push the throw down onto the wound with a fingertip.', ms: 2300 },
      { title: 'Second throw, the other way', text: 'Tie the opposite throw, this time with your middle finger, and pull it through.' },
      { title: 'Hands back', text: 'Bring your hands back to where they started and push the second throw down. That makes a reef knot.', ms: 2300 },
      { title: 'Third throw, then cut', text: 'Add a third throw like the first for security, more for monofilament, then cut the ends.', ms: 2300 }
    ],
    build(k) {
      pad(k);
      const wound = slit(k.root);
      const HL = [128, 118], HR = [192, 118];
      el('path', { class: 'under', d: G.d(G.line(HL, HR)) }, k.root);
      dot(k.root, 'hole', HL, 3.4);
      dot(k.root, 'hole', HR, 3.4);
      const labS = txt(k.root, 86, 106, 'short end', 'lab soft', 'middle');
      const labL = txt(k.root, 234, 106, 'long end', 'lab soft', 'middle');
      const kl = knots(k.root);
      const push = arrow(k.root, G.line([160, 80], [160, 96]));
      const cut = arrow(k.root, [[136, 76], [184, 76]], false);
      const crossA = arrow(k.root, G.cubic([84, 30], [130, 20], [190, 20], [236, 30]));
      const crossB = arrow(k.root, G.cubic([236, 62], [190, 72], [130, 72], [84, 62]));
      const Lh = hand(k.root, 'L'), Rh = hand(k.root, 'R');
      const L0 = [60, 42], R0 = [260, 42], L1 = [260, 48], R1 = [60, 48];
      const LOOSE = { x: 160, y: 84, w: 46, a: 9, n: 3 };
      const T1T = { x: 160, y: 113, w: 30, a: 4.6, n: 3, h: 1 };
      const T2T = { x: 160, y: 103.5, w: 30, a: 4.6, n: 3, h: -1 };
      const T3T = { x: 160, y: 94, w: 30, a: 4.6, n: 3, h: 1 };
      const exitTo = (p, h) => G.cubic(p, [p[0], p[1] - 14], [h[0] + (h[0] < 160 ? 22 : -22), h[1] + 8], h);
      const style = (T, h, p, q, o) => Object.assign({}, T, { h, p, q, o });
      return (s, t) => {
        const form1 = beat(s, t, 1, 0.12, 0.6), lay1 = beat(s, t, 2, 0.05, 0.85);
        const form2 = beat(s, t, 3, 0.12, 0.6), lay2 = beat(s, t, 4, 0.05, 0.85);
        const third = beat(s, t, 5, 0, 0.42), cu = beat(s, t, 5, 0.5, 0.88);
        wound(beat(s, t, 2, 0.3, 0.9));
        op(labS, 1 - beat(s, t, 1, 0, 0.3));
        op(labL, 1 - beat(s, t, 1, 0, 0.3));
        let L = L0, R = R0;
        if (s === 2) { L = mix(L0, L1, lay1); R = mix(R0, R1, lay1); }
        if (s === 3) { L = L1; R = R1; }
        if (s === 4) { L = mix(L1, L0, lay2); R = mix(R1, R0, lay2); }
        if (s === 5) { L = mix(L0, L1, third); R = mix(R0, R1, third); }
        const handO = s < 5 ? 1 : 1 - beat(s, t, 5, 0.45, 0.7);
        Lh.at(L, handO);
        Rh.at(R, handO);
        kl.begin();
        const straight = s === 0 ? 1 : s === 1 ? 1 - form1 : 0;
        kl.line(G.cubic(HL, [118, 92], [92, 64], L), 'over alt', straight);
        kl.line(G.cubic(HR, [202, 92], [228, 64], R), 'over', straight);
        if (s >= 1) {
          const T1 = s === 1 ? style(LOOSE, 1, 'over alt', 'over', form1)
            : s === 2 ? style(lerpT(LOOSE, T1T, lay1), 1, 'over alt', 'over', 1) : style(T1T, 1, 'over alt', 'over', 1);
          const e1 = kl.ends(T1);
          kl.line(rise(HL, e1.pIn), 'over alt', T1.o);
          kl.line(rise(HR, e1.qIn), 'over', T1.o);
          kl.throwAt(T1);
          if (s <= 2) {
            kl.line(exitTo(e1.qOut, R), 'over', T1.o);
            kl.line(exitTo(e1.pOut, L), 'over alt', T1.o);
          } else {
            // Second throw: the long end now comes in from the left, the short end from the right.
            const T2 = s === 3 ? style(LOOSE, -1, 'over', 'over alt', form2)
              : s === 4 ? style(lerpT(LOOSE, T2T, lay2), -1, 'over', 'over alt', 1) : style(T2T, -1, 'over', 'over alt', 1);
            const e2 = kl.ends(T2);
            if (s === 3) {
              kl.line(exitTo(e1.qOut, R), 'over', 1 - form2);
              kl.line(exitTo(e1.pOut, L), 'over alt', 1 - form2);
            }
            kl.line(rise(e1.qOut, e2.pIn), 'over', T2.o);
            kl.line(rise(e1.pOut, e2.qIn), 'over alt', T2.o);
            kl.throwAt(T2);
            if (s <= 4) {
              kl.line(exitTo(e2.qOut, L), 'over alt', T2.o);
              kl.line(exitTo(e2.pOut, R), 'over', T2.o);
            } else {
              const T3 = style(T3T, 1, 'over alt', 'over', third);
              const e3 = kl.ends(T3);
              kl.line(exitTo(e2.pOut, R), 'over', 1 - third);
              kl.line(exitTo(e2.qOut, L), 'over alt', 1 - third);
              kl.line(rise(e2.qOut, e3.pIn), 'over alt', third);
              kl.line(rise(e2.pOut, e3.qIn), 'over', third);
              kl.throwAt(T3);
              const keep = lerp(1, 0.08, cu);
              kl.line(G.cut(exitTo(e3.qOut, R), keep), 'over', third);
              kl.line(G.cut(exitTo(e3.pOut, L), keep), 'over alt', third);
            }
          }
        }
        kl.end();
        const p2 = s === 2 ? beat(s, t, 2, 0.6, 0.8) : 0, p4 = s === 4 ? beat(s, t, 4, 0.6, 0.8) : 0;
        attr(push, { transform: s === 4 ? 'translate(0 -9.5)' : '' });
        op(push, p2 + p4);
        const x2 = s === 2 ? beat(s, t, 2, 0, 0.15) : 0, x4 = s === 4 ? beat(s, t, 4, 0, 0.15) : 0;
        attr(crossA, { transform: s === 4 ? 'matrix(-1 0 0 1 320 0)' : '' });
        attr(crossB, { transform: s === 4 ? 'matrix(-1 0 0 1 320 0)' : '' });
        op(crossA, x2 + x4);
        op(crossB, x2 + x4);
        op(cut, s === 5 ? beat(s, t, 5, 0.42, 0.55) * (1 - beat(s, t, 5, 0.85, 1)) : 0);
      };
    }
  };

  /* ζ  Subcuticular, overhead: bites in the dermis, alternating sides */
  FIG.subcuticular = {
    name: 'Subcuticular suture',
    label: 'Overhead view of a skin pad: a continuous subcuticular suture enters beyond one end of the wound, runs in the dermis with alternating bites along each edge, exits beyond the far end, and is pulled to close the wound.',
    steps: [
      { title: 'Anchor beyond the end', text: 'Go in about 1 cm beyond the end of the wound and come out at the apex, in the dermis. Leave a tail.' },
      { title: 'First bite', text: 'Take a horizontal bite in the dermis, parallel to the skin surface.' },
      { title: 'Cross straight over', text: 'Go into the opposite edge level with, or just behind, where you came out, and take the next bite.' },
      { title: 'Keep alternating', text: 'Work along the wound with even bites at the same depth, alternating sides.', ms: 2800 },
      { title: 'Finish and close', text: 'Come out about 1 cm beyond the far end. Pull gently on both ends to close the wound, then secure them.', ms: 2600 }
    ],
    build(k) {
      pad(k);
      const Y = 92, A0 = 84, A1 = 236, OFF = 9, XS = [88, 112, 136, 160, 184, 208, 232], E0 = [40, Y], E1 = [280, Y];
      const sl = el('path', { class: 'slit' }, k.root);
      const w = (x, c) => lerp(13, 1.4, c) * Math.pow(Math.max(0, Math.sin(Math.PI * (x - A0) / (A1 - A0))), 0.7);
      const edge = (side, x, c) => [x, Y + side * (w(x, c) + OFF)];
      const along = (side, x0, x1, c) => { const o = [], n = Math.ceil(Math.abs(x1 - x0) / 2); for (let i = 0; i <= n; i++) o.push(edge(side, lerp(x0, x1, i / n), c)); return o; };
      const slitD = (c) => {
        const up = [], lo = [];
        for (let i = 0; i <= 50; i++) { const x = lerp(A0, A1, i / 50); up.push([x, Y - w(x, c)]); lo.push([x, Y + w(x, c)]); }
        return G.d(up.concat(lo.reverse())) + 'Z';
      };
      const route = (c) => {
        const segs = [G.line(E0, [A0, Y])];
        const b0 = edge(-1, XS[0], c);
        segs.push(G.join(G.cubic([A0, Y], [A0 + 1.5, Y - 2], [XS[0] - 2, b0[1]], b0), along(-1, XS[0], XS[1], c)));
        let side = -1;
        for (let i = 1; i < 6; i++) { const ns = -side; segs.push(G.join(G.line(edge(side, XS[i], c), edge(ns, XS[i], c)), along(ns, XS[i], XS[i + 1], c))); side = ns; }
        const last = edge(side, XS[6], c);
        segs.push(G.join(G.cubic(last, [XS[6] + 1.5, last[1]], [A1 - 1.5, Y + side * 1.5], [A1, Y]), G.line([A1, Y], E1)));
        return segs;
      };
      const r0 = route(0);
      const ghost = el('path', { class: 'ghost', d: r0.map(G.d).join('') }, k.root);
      txt(k.root, E0[0], 62, 'START', 'lab', 'middle');
      txt(k.root, E1[0], 62, 'FINISH', 'lab', 'middle');
      const trails = r0.map((p) => new Trail(k.root, 'under', p));
      const tailL = el('path', { class: 'over', d: G.d(G.cubic(E0, [32, Y], [26, 86], [22, 80])) }, k.root);
      const tailR = el('path', { class: 'over', d: G.d(G.cubic(E1, [288, Y], [294, 94], [298, 100])) }, k.root);
      dot(k.root, 'hole', E0, 3);
      const holeR = dot(k.root, 'hole', E1, 3);
      const pullL = arrow(k.root, G.line([52, 132], [26, 132])), pullR = arrow(k.root, G.line([268, 132], [294, 132]));
      const tp = tip(k.root);
      let lastC = -1;
      return (s, t) => {
        const close = beat(s, t, 4, 0.42, 1);
        if (close !== lastC) {
          lastC = close;
          sl.setAttribute('d', slitD(close));
          if (close > 0) route(close).forEach((p, i) => trails[i].points(p));
          else if (trails[0].pts !== r0[0]) r0.forEach((p, i) => trails[i].points(p));
        }
        const prog = [beat(s, t, 0, 0.05, 0.9), beat(s, t, 1, 0.05, 0.9), beat(s, t, 2, 0.05, 0.9)];
        for (let j = 0; j < 4; j++) prog.push(beat(s, t, 3, j * 0.25, j * 0.25 + 0.24));
        prog.push(beat(s, t, 4, 0, 0.36));
        let lead = 0;
        trails.forEach((tr, i) => { tr.set(prog[i]); if (prog[i] > 0) lead = i; });
        op(ghost, 1 - beat(s, t, 4, 0.3, 0.5));
        op(tailL, beat(s, t, 0, 0, 0.3));
        op(tailR, beat(s, t, 4, 0.3, 0.42));
        op(holeR, 0.3 + 0.7 * beat(s, t, 4, 0.3, 0.36));
        const pulling = beat(s, t, 4, 0.4, 0.55);
        op(pullL, pulling);
        op(pullR, pulling);
        tp.at(trails[lead].at(prog[lead]), s < 4 ? 1 : 1 - beat(s, t, 4, 0.36, 0.45));
      };
    }
  };

  /* η  Tying a vessel under a clip, side view */
  FIG['tie-vessel'] = {
    name: 'Tying a vessel',
    label: 'Side view of a divided vessel held in artery forceps, tip up: the tie is passed beneath the clip, the first throw laid down and tightened as the clip is released, then squared and cut short.',
    steps: [
      { title: 'Tip up', text: 'Your assistant lifts the clip and points its tip up, so you can see the vessel beneath the jaws.' },
      { title: 'Pass the tie', text: 'Pass the tie behind the vessel, below the jaws, and bring both ends up in front.', ms: 2300 },
      { title: 'First throw down', text: 'Lay the first throw on the vessel just below the clip, pushing it down with your index finger rather than pulling up.' },
      { title: 'Release slowly', text: 'Tighten the throw as your assistant slowly opens and removes the clip.', ms: 2300 },
      { title: 'Square and cut', text: 'Add a second throw the opposite way, then a third. Cut the ends short, about 3 mm.', ms: 1900 }
    ],
    build(k) {
      plate(k);
      const VY = 104, VR = 9, X0 = 70, X1 = 238, XT = 186, XC = 214;
      const vessel = el('path', { class: 'vessel' }, k.root);
      const lumen = el('ellipse', { class: 'lumen-d', cx: X1 + 1.2, cy: VY, rx: 1.5, ry: 4.4 }, k.root);
      el('path', { class: 'lobe', d: 'M18 34C50 30 74 46 80 74C86 100 84 124 76 140C68 154 44 158 18 156Z' }, k.root);
      txt(k.root, 100, 88, 'VESSEL', 'lab soft');
      const back = new Trail(k.root, 'under', []);
      // Artery forceps, tip up, drawn about the point where the jaws cross the vessel.
      const cg = el('g', {}, k.root);
      const shank = 'M8 38L64 40M4 40L57 53';
      el('path', { class: 'bar-o', d: shank }, cg);
      el('path', { class: 'bar-i', d: shank }, cg);
      [[70, 40], [62, 56]].forEach((c) => { el('circle', { class: 'bar-o', cx: c[0], cy: c[1], r: 6.5 }, cg); el('circle', { class: 'bar-i', cx: c[0], cy: c[1], r: 6.5 }, cg); });
      el('rect', { class: 'steel', x: -1, y: 28, width: 12, height: 10, rx: 2.5 }, cg);
      el('path', { class: 'bar-o jaw', d: 'M4.5 30C4.5 12 2.5 -12 -2 -30' }, cg);
      el('path', { class: 'bar-i jaw', d: 'M4.5 30C4.5 12 2.5 -12 -2 -30' }, cg);
      txt(cg, 20, 25, 'CLIP', 'lab soft');
      const tipUp = arrow(k.root, G.cubic([240, 88], [242, 74], [236, 64], [226, 58]));
      const e1 = new Trail(k.root, 'over', []), front = new Trail(k.root, 'over', []), e2 = new Trail(k.root, 'over', []);
      const ends = el('path', { class: 'over' }, k.root);
      const knot = el('ellipse', { class: 'knot', cx: XT, cy: 92, rx: 4.2, ry: 3 }, k.root);
      const push = arrow(k.root, G.line([212, 54], [196, 80]));
      const cut = arrow(k.root, [[172, 76], [200, 76]], false);
      const Lh = hand(k.root, 'L'), Rh = hand(k.root, 'R');
      const LH = [118, 34], RH = [252, 34];
      const pinch = (x, pt, pc) => pt * Math.exp(-Math.pow((x - XT) / 6, 2)) + pc * Math.exp(-Math.pow((x - XC) / 4, 2));
      const tp = tip(k.root);
      return (s, t) => {
        const up = beat(s, t, 0, 0.05, 0.85);
        const pass = [beat(s, t, 1, 0.02, 0.34), beat(s, t, 1, 0.34, 0.54), beat(s, t, 1, 0.54, 0.74), beat(s, t, 1, 0.74, 0.98)];
        const thr = beat(s, t, 2, 0.05, 0.5), rel = beat(s, t, 3, 0.1, 0.6), tight = beat(s, t, 3, 0.3, 1);
        const sq = beat(s, t, 4, 0, 0.35), cu = beat(s, t, 4, 0.4, 0.8);
        const pt = 2 * thr + 3.2 * tight, pc = 6 * (1 - rel);
        // vessel, pinched by the clip and by the tie
        const top = [], bot = [];
        for (let x = X0; x <= X1; x += 2) { const p = pinch(x, pt, pc); top.push([x, VY - VR + p]); bot.push([x, VY + VR - p]); }
        const capR = VR - pinch(X1, pt, pc);
        vessel.setAttribute('d', `${G.d(top)}A3.6 ${r1(capR)} 0 0 1 ${X1} ${r1(VY + capR)}${G.d(bot.reverse()).replace('M', 'L')}Z`);
        attr(lumen, { ry: r1(Math.max(1, 4.4 - pinch(X1, pt, pc) * 0.5)) });
        // clamp
        attr(cg, { transform: `translate(${r1(XC + 14 * rel)} ${r1(VY - 9 * rel)}) rotate(${r1(18 * (1 - up))})`, opacity: r2(1 - rel) });
        op(tipUp, s === 0 ? beat(s, t, 0, 0, 0.2) : 0);
        // the loop round the vessel, tightening as pt grows
        const ry = VR + 1 - pt, rx = 5;
        const lt = [XT - 3.6, VY - ry + 0.8], rt = [XT + 3.6, VY - ry + 0.8];
        const backPts = G.arc(XT, VY, 1, -Math.PI / 2, -3 * Math.PI / 2).map((p) => [XT + (p[0] - XT) * rx, VY + (p[1] - VY) * ry]);
        const frontPts = G.arc(XT, VY, 1, Math.PI / 2, -Math.PI / 2).map((p) => [XT + (p[0] - XT) * rx, VY + (p[1] - VY) * ry]);
        const KT = [XT, VY - ry - 2.6];
        const tied = s >= 2;
        e1.points(G.cubic(LH, [146, 40], [180, 60], tied ? KT : lt)).set(tied ? 0 : pass[0]);
        back.points(backPts).set(pass[1]);
        front.points(frontPts).set(pass[2]);
        e2.points(G.cubic(tied ? KT : rt, [192, 60], [226, 40], RH)).set(tied ? 0 : pass[3]);
        // after the first throw: both ends from the knot, cut short at the end
        const keep = lerp(1, 0.1, cu);
        ends.setAttribute('d', tied ? G.d(G.cut(G.cubic(KT, [180, 62], [150, 40], LH), keep)) + G.d(G.cut(G.cubic(KT, [192, 62], [222, 40], RH), keep)) : '');
        attr(knot, { cy: r1(KT[1] + 1), rx: r1(4 + 1.4 * sq), ry: r1(2.8 + 0.7 * sq) });
        op(knot, beat(s, t, 2, 0.05, 0.3));
        op(push, s === 2 ? beat(s, t, 2, 0.35, 0.55) : 0);
        op(cut, s === 4 ? beat(s, t, 4, 0.3, 0.45) * (1 - beat(s, t, 4, 0.85, 1)) : 0);
        const handO = s === 0 ? 0 : 1 - beat(s, t, 4, 0.4, 0.65);
        Lh.at(LH, handO);
        Rh.at(RH, s === 1 ? pass[3] >= 1 ? 1 : 0.25 : handO);
        let lead = null;
        if (s === 1) {
          if (pass[3] > 0) lead = e2.at(pass[3]);
          else if (pass[2] > 0) lead = front.at(pass[2]);
          else if (pass[1] > 0) lead = back.at(pass[1]);
          else lead = e1.at(pass[0]);
        }
        if (lead && pass[3] < 1) tp.at(lead); else tp.hide();
      };
    }
  };

  /* θ  Securing a drain: anchoring stitch, then a criss-cross (Roman sandal) tie */
  FIG.drain = {
    name: 'Securing a drain',
    label: 'From above, a drain coming out of a stab incision in a skin pad: an anchoring stitch is tied beside it, then the two ends are criss-crossed along the drain with a throw at each crossing.',
    steps: [
      { title: 'Bite beside the drain', text: 'Take a bite of skin next to where the drain comes out, about 5 mm from it. Don’t catch the drain.' },
      { title: 'Tie to the skin', text: 'Tie it with a square knot and leave both ends long and equal.' },
      { title: 'First crossing', text: 'Cross the ends over the drain and tie a single throw, snug enough to dent the tube but not block it.', ms: 2300 },
      { title: 'Lace along the drain', text: 'Cross underneath, then on top again, with a single throw at every crossing, about 5 mm apart.', ms: 3000 },
      { title: 'Finish', text: 'After three or four crossings, finish with a square knot and cut the ends.', ms: 2000 }
    ],
    build(k) {
      pad(k);
      const Y = 82, HW = 15, U = Y - HW, L = Y + HW, SX = 96;
      el('path', { class: 'tube-in', d: `M${SX} ${U}H46A15 15 0 0 0 46 ${L}H${SX}` }, k.root);
      el('path', { class: 'slit', d: `M${SX - 1.2} ${U - 6}Q${SX + 2.6} ${Y} ${SX - 1.2} ${L + 6}Q${SX - 5} ${Y} ${SX - 1.2} ${U - 6}Z` }, k.root);
      const tube = el('path', { class: 'tube' }, k.root);
      const lumen = el('path', { class: 'lumen' }, k.root);
      txt(k.root, 296, 118, 'DRAIN', 'lab', 'end');
      const IN = [104, 128], OUT = [132, 128], KN = [137, 122];
      dot(k.root, 'hole', IN, 3.2);
      const holeOut = dot(k.root, 'hole', OUT, 3.2);
      const bite = new Trail(k.root, 'under', G.line(IN, OUT));
      const over = new Trail(k.root, 'over', G.cubic(IN, [112, 118], [126, 116], KN));
      const free = el('path', { class: 'over', d: G.d(G.cubic(KN, [152, 128], [172, 138], [196, 146])) }, k.root);
      const freeB = el('path', { class: 'over alt', d: G.d(G.cubic(KN, [146, 134], [160, 144], [180, 152])) }, k.root);
      const H = 19, X1 = 148, XK = [X1, X1 + 2 * H, X1 + 4 * H, X1 + 6 * H], XB = [X1 + H, X1 + 3 * H, X1 + 5 * H];
      const seg = (cls, pts) => new Trail(k.root, cls, pts);
      const top = (x, from, to) => G.line([x - H / 2, from], [x + H / 2, to]);
      const A = [seg('over', G.cubic(KN, [139, 114], [139, 104], [X1 - H / 2, L]))], B = [seg('over alt', G.cubic(KN, [135, 114], [131, 104], [X1 - H / 2 - 8, L])), seg('under alt', G.line([X1 - H / 2 - 8, L], [X1 - H / 2, U]))];
      XK.forEach((x, i) => {
        const last = i === XK.length - 1;
        A.push(seg('over', last ? G.line([x - H / 2, L], [x, Y]) : top(x, L, U)));
        B.push(seg('over alt', last ? G.line([x - H / 2, U], [x, Y]) : top(x, U, L)));
        if (!last) { A.push(seg('under', top(x + H, U, L))); B.push(seg('under alt', top(x + H, L, U))); }
      });
      const knot0 = dot(k.root, 'knot', KN, 4);
      const behind = XB.map((x) => dot(k.root, 'knot faint', [x, Y], 3.4));
      const tops = XK.map((x) => dot(k.root, 'knot', [x, Y], 4));
      const XF = XK[3];
      const tails = el('path', { class: 'over' }, k.root), tailsB = el('path', { class: 'over alt' }, k.root);
      const cut = arrow(k.root, [[XF + 3, 66], [XF + 24, 54]], false);
      const tp = tip(k.root);
      return (s, t) => {
        const b0 = beat(s, t, 0, 0.05, 0.9), ov = beat(s, t, 1, 0, 0.5), k0 = beat(s, t, 1, 0.4, 0.6), fr = beat(s, t, 1, 0.5, 0.9) * (1 - beat(s, t, 2, 0, 0.25));
        bite.set(b0);
        over.set(ov);
        op(knot0, k0);
        op(holeOut, 0.3 + 0.7 * clamp((b0 - 0.9) * 10));
        op(free, fr);
        op(freeB, fr);
        // first crossing: up from the knot, B round the back, then over the top
        const c0 = beat(s, t, 2, 0.05, 0.3), c1 = beat(s, t, 2, 0.3, 0.55), c2 = beat(s, t, 2, 0.55, 0.8);
        A[0].set(c0); B[0].set(c0); B[1].set(c1); A[1].set(c2); B[2].set(c2);
        // then round the back and over the top, three more times
        const win = [[0, 0.13], [0.13, 0.27], [0.34, 0.47], [0.47, 0.6], [0.68, 0.8], [0.8, 0.92]];
        const u = win.map(([a, b]) => beat(s, t, 3, a, b));
        for (let j = 0; j < 6; j++) { A[2 + j].set(u[j]); B[3 + j].set(u[j]); }
        const kTop = [beat(s, t, 2, 0.78, 0.95), beat(s, t, 3, 0.25, 0.32), beat(s, t, 3, 0.58, 0.66), beat(s, t, 3, 0.9, 1)];
        const kBack = [u[0], u[2], u[4]].map((v) => clamp((v - 0.5) * 2));
        const fin = beat(s, t, 4, 0, 0.3);
        tops.forEach((n, i) => op(n, kTop[i]));
        attr(tops[3], { r: r1(4 + 1.8 * fin) });
        behind.forEach((n, i) => op(n, kBack[i] * 0.6));
        // the drain, dented a little at each crossing that has been tied
        const dents = XK.map((x, i) => [x, kTop[i]]).concat(XB.map((x, i) => [x, kBack[i]]));
        const pin = (x) => dents.reduce((acc, [xc, v]) => acc + 2.2 * v * Math.exp(-Math.pow((x - xc) / 5.5, 2)), 0);
        const topE = [], botE = [], l1 = [], l2 = [];
        for (let x = SX; x <= 330; x += 2) { const p = pin(x); topE.push([x, U + p]); botE.push([x, L - p]); l1.push([x, Y - 7.5 + p * 0.5]); l2.push([x, Y + 7.5 - p * 0.5]); }
        tube.setAttribute('d', G.d(topE) + G.d(botE.slice().reverse()).replace('M', 'L') + 'Z');
        lumen.setAttribute('d', G.d(l1) + G.d(l2));
        // the ends after the last knot, cut short
        const cu = beat(s, t, 4, 0.4, 0.8), keep = lerp(1, 0.32, cu), tO = beat(s, t, 4, 0, 0.25);
        tails.setAttribute('d', G.d(G.cut(G.cubic([XF, Y], [XF + 8, 70], [XF + 12, 58], [XF + 20, 44]), keep)));
        tailsB.setAttribute('d', G.d(G.cut(G.cubic([XF, Y], [XF + 10, 74], [XF + 20, 64], [XF + 30, 52]), keep)));
        op(tails, tO);
        op(tailsB, tO);
        op(cut, s === 4 ? beat(s, t, 4, 0.25, 0.4) * (1 - beat(s, t, 4, 0.85, 1)) : 0);
        if (s === 0) tp.at(bite.at(b0));
        else if (s === 1) tp.at(over.at(ov), 1 - beat(s, t, 1, 0.5, 0.65));
        else tp.hide();
      };
    }
  };


  /* ι  A cutting stapler firing, seen from the side along the jaws: compress, fire, the staples form a B */
  FIG['staple-fire'] = {
    name: 'How a stapler fires',
    label: 'Side view along the jaws of a linear stapler: tissue between the anvil above and the cartridge below; the jaws close and squeeze the tissue, a sled drives each staple up through it against the anvil, which bends the legs into a B, with the knife following.',
    steps: [
      { title: 'Tissue in the jaws', text: 'The tissue sits between the jaws: the anvil on top, and the cartridge of staples below.' },
      { title: 'Close and compress', text: 'Close the jaws and wait a few seconds. The squeeze pushes fluid out of the tissue so the staples form properly.', ms: 2300 },
      { title: 'Fire', text: 'Firing drives each staple up through the tissue against the anvil, which bends its legs into a B. In a cutting stapler the knife follows close behind.', ms: 3400 },
      { title: 'Open and check', text: 'The B shape holds the tissue firmly but leaves room for blood to reach the cut edge, so it heals. Open the jaws and check the line for bleeding.', ms: 1900 }
    ],
    build(k) {
      plate(k);
      const XL = 40, XR = 262, CT = 122, CB = 148, T0 = 26, T1 = 14, AH = 15, HX = XL, HY = CT - T1 - AH / 2;
      const XS = [72, 104, 136, 168, 200, 232], CW = 16, R = 4;
      // the tissue: two layers, thick where the jaws haven't squeezed it
      const tis = el('path', { class: 'tissue' }, k.root);
      const mid = el('path', { class: 'tissue-mid' }, k.root);
      txt(k.root, 304, CT + 14, 'TISSUE', 'lab soft', 'end');
      // the cartridge, with a slot for each staple
      el('rect', { class: 'steel', x: XL, y: CT, width: XR - XL, height: CB - CT, rx: 3 }, k.root);
      XS.forEach((x) => el('rect', { class: 'slot', x: x - CW / 2 - 1.5, y: CT + 1.5, width: CW + 3, height: CB - CT - 6, rx: 1.5 }, k.root));
      txt(k.root, XL + 4, CB + 14, 'CARTRIDGE', 'lab soft');
      const sled = el('path', { class: 'sled' }, k.root);
      const staples = XS.map(() => el('path', { class: 'staple' }, k.root));
      const knife = el('path', { class: 'blade' }, k.root);
      // the anvil, hinged at the left
      const ag = el('g', {}, k.root);
      el('rect', { class: 'steel', x: 0, y: -AH / 2, width: XR - XL, height: AH, rx: 3 }, ag);
      XS.forEach((x) => el('path', { class: 'pocket', d: `M${x - XL - CW / 2} ${AH / 2}Q${x - XL - CW / 4} ${AH / 2 - 4} ${x - XL} ${AH / 2}Q${x - XL + CW / 4} ${AH / 2 - 4} ${x - XL + CW / 2} ${AH / 2}` }, ag));
      const anvLab = txt(ag, 6, -AH / 2 - 5, 'ANVIL', 'lab soft');
      el('circle', { class: 'steel', cx: 0, cy: 0, r: 5 }, ag);
      const squeeze = arrow(k.root, G.line([200, 34], [200, 62]));
      const go = arrow(k.root, G.line([150, 164], [210, 164]));
      const knifeLab = txt(k.root, 0, 0, 'KNIFE', 'dimtxt', 'middle');
      // a staple: crown below, legs up; f curls each leg over towards the middle into a B
      const staple = (x, yc, len, f) => {
        const leg = (x0, dir) => {
          const top = yc - len, straight = G.line([x0, yc], [x0, top + R * f]);
          if (f <= 0.01) return straight;
          const c = [x0 + dir * R, top + R * f];
          const a0 = dir > 0 ? Math.PI : 0, sweep = Math.PI * f;
          const curl = G.arc(c[0], c[1], R, a0, dir > 0 ? a0 + sweep : a0 - sweep);
          return G.join(straight, curl);
        };
        return G.d(leg(x - CW / 2, 1)) + G.d(G.line([x - CW / 2, yc], [x + CW / 2, yc])) + G.d(leg(x + CW / 2, -1));
      };
      return (s, t) => {
        const close = beat(s, t, 1, 0.05, 0.55);
        const fire = s < 2 ? 0 : s > 2 ? 1 : clamp((t - 0.05) / 0.9);
        const open = beat(s, t, 3, 0.15, 0.7);
        const gap = lerp(T0, T1, close) + 3 * open;
        const ang = s === 0 ? -9 : lerp(-9, 0, close) - 9 * open;
        // where the anvil's underside is at x, so the tissue can follow it
        const A = ang * Math.PI / 180;
        const under = (x) => CT - gap + (x - HX) * Math.tan(A);
        // tissue: two layers lying on the cartridge, squeezed where the anvil presses
        const topE = [], midE = [];
        for (let x = 28; x <= 304; x += 2) {
          const inJaw = x > XL + 6 && x < XR - 4;
          const thick = s === 0 || !inJaw ? T0 : s === 3 ? T1 + 1 : Math.min(T0, CT - under(x));
          const fade = Math.min(1, Math.min(Math.abs(x - XL - 6), Math.abs(x - XR + 4)) / 10);
          const th = inJaw ? lerp(T0, thick, fade) : T0;
          topE.push([x, CT - th]);
          midE.push([x, CT - th / 2]);
        }
        tis.setAttribute('d', G.d(topE) + `L304 ${CT}L28 ${CT}Z`);
        mid.setAttribute('d', G.d(midE));
        attr(ag, { transform: `translate(${HX} ${r1(HY - (gap - T1))}) rotate(${r1(ang)})` });
        op(squeeze, s === 1 ? beat(s, t, 1, 0, 0.15) * (1 - beat(s, t, 1, 0.7, 0.9)) : 0);
        // the sled runs along under the staples, firing each one as it passes; the knife follows
        const sx = lerp(XL - 6, XR + 12, fire);
        sled.setAttribute('d', s === 2 && fire < 1 ? `M${r1(sx - 18)} ${CB - 3}L${r1(sx)} ${CB - 3}L${r1(sx)} ${CB - 12}Z` : '');
        op(go, s === 2 ? beat(s, t, 2, 0, 0.1) * (1 - beat(s, t, 2, 0.85, 1)) : 0);
        XS.forEach((x, i) => {
          const d = clamp((sx - (x - 8)) / 18), f = clamp((sx - (x + 8)) / 16);
          const yc = lerp(CB - 6, CT + 1, d);
          staples[i].setAttribute('d', staple(x, yc, T1 + 1, f));
        });
        const kx = sx - 22, showK = s === 2 && fire > 0.02 && kx < XR - 2 && kx > XL + 4;
        knife.setAttribute('d', showK ? `M${r1(kx - 3)} ${CT}L${r1(kx - 3)} ${CT - T1 + 1}L${r1(kx + 3)} ${CT - T1 + 5}L${r1(kx + 3)} ${CT}Z` : '');
        attr(knifeLab, { x: r1(kx), y: CT - T1 - 22 });
        op(knifeLab, showK ? 1 : 0);
        op(anvLab, 1);
      };
    }
  };

  /* κ  The staple line from above: staggered rows each side, the knife between, both edges sealed */
  FIG['staple-line'] = {
    name: 'The staple line',
    label: 'From above, tissue between the jaws: staggered rows of staples go in on both sides of the middle, the knife cuts between them, and the two edges come apart, each closed by its own rows.',
    steps: [
      { title: 'Staggered rows', text: 'Seen from above, the staples go in staggered rows, usually two or three each side of the middle, so the line is sealed against blood and air.', ms: 2600 },
      { title: 'The knife divides', text: 'In a cutting stapler, the knife runs down the middle between the rows as they fire.', ms: 2200 },
      { title: 'Sealed on both sides', text: 'The tissue comes apart, and each cut edge keeps its own rows of staples, so both ends are closed at once.', ms: 2000 }
    ],
    build(k) {
      plate(k);
      const X0 = 36, X1 = 284, Y = 90, SP = 18, ROWS = [7, 15, 23];
      const halves = [-1, 1].map((side) => {
        const g = el('g', {}, k.root);
        el('rect', { class: 'tissue', x: 24, y: side < 0 ? 26 : Y, width: 272, height: Y - 26, rx: side < 0 ? 0 : 0 }, g);
        const rows = [];
        ROWS.forEach((dy, r) => {
          const y = Y + side * dy, off = r % 2 ? SP / 2 : 0;
          for (let x = X0 + 12 + off; x <= X1 - 10; x += SP) rows.push({ x, n: el('path', { class: 'staple-top', d: `M${r1(x - 5)} ${y}H${r1(x + 5)}` }, g) });
        });
        return { g, rows, side };
      });
      const jaw = el('rect', { class: 'jaw-ghost', x: X0 - 4, y: Y - 30, width: X1 - X0 + 8, height: 60, rx: 6 }, k.root);
      const cut = new Trail(k.root, 'mark', G.line([X0, Y], [X1, Y]));
      const lab = txt(k.root, 160, 20, 'STAPLE ROWS', 'lab soft', 'middle');
      const sealT = txt(k.root, 160, 22, 'SEALED', 'dimtxt', 'middle'), sealB = txt(k.root, 160, 168, 'SEALED', 'dimtxt', 'middle');
      return (s, t) => {
        const lay = s < 0 ? 0 : s > 0 ? 1 : clamp(t / 0.92);
        const lx = lerp(X0, X1 + 10, lay);
        halves.forEach((h) => h.rows.forEach((r) => op(r.n, clamp((lx - r.x) / 14))));
        const kc = beat(s, t, 1, 0.05, 0.9);
        cut.set(s === 1 ? kc : 0);
        const part = beat(s, t, 2, 0.05, 0.6);
        halves.forEach((h) => attr(h.g, { transform: `translate(0 ${r1(h.side * 9 * part)})` }));
        op(jaw, 0.9 * (1 - part));
        op(lab, s === 0 ? 1 : 1 - beat(s, t, 1, 0, 0.3));
        op(sealT, part);
        op(sealB, part);
      };
    }
  };


  /* ---------------------------------------------------------- abdominal wall */
  // A cross-section through the abdominal wall at the midline (Open GI spoke, laparotomy). The incision deepens one
  // layer at a time; the peritoneum is lifted between two clips and opened onto the bowel; the last step shows the
  // muscles you meet if you stray off the midline.
  FIG['abdo-layers'] = {
    name: 'The layers of the abdominal wall',
    label: 'A cross-section through the abdominal wall: skin, fat, linea alba between the two rectus muscles, extraperitoneal fat and peritoneum, opened one layer at a time down to the bowel, then the muscles either side of the midline.',
    steps: [
      { title: 'Skin', text: 'One confident stroke through the skin, in the midline.', ms: 1900 },
      { title: 'Subcutaneous fat', text: 'Straight down through the fat to the sheath, keeping in the midline.', ms: 2000 },
      { title: 'Linea alba', text: 'The white fibrous midline where the two rectus sheaths meet. It has no muscle and few vessels, so it bleeds little.', ms: 2300 },
      { title: 'Extraperitoneal fat', text: 'A layer of fat between the sheath and the peritoneum, thicker below the umbilicus.', ms: 1900 },
      { title: 'Peritoneum', text: 'Lift it between two clips, check no bowel is caught, then open it. The bowel lies just beneath.', ms: 2800 },
      { title: 'Off the midline', text: 'Stray sideways and you meet rectus abdominis in its sheath, and beyond it external oblique (EO), internal oblique (IO) and transversus abdominis (TA).', ms: 2800 }
    ],
    build(k) {
      plate(k);
      const M = 160, Y = { skin: 30, derm: 33, fat: 40, sheath: 72, rect: 75, post: 97, ep: 100, per: 112, gut: 115 };
      const wall = el('g', {}, k.root);
      // bowel loops under the wall
      const gut = el('g', {}, wall);
      [[64, 136, 30, 15], [128, 146, 26, 14], [192, 138, 28, 15], [252, 148, 30, 13], [160, 128, 18, 9]].forEach(([cx, cy, rx, ry]) => el('ellipse', { class: 'bowel', cx, cy, rx, ry }, gut));
      // extraperitoneal fat and peritoneum
      el('rect', { class: 'fat ep', x: 24, y: Y.ep, width: 272, height: Y.per - Y.ep }, wall);
      const perit = el('path', { class: 'perit' }, wall);
      // lateral muscles, each side: external oblique, internal oblique, transversus, with their fibre directions
      const lat = el('g', {}, wall);
      const bands = [['EO', Y.sheath, 80, -0.9], ['IO', 80, 89, 0.9], ['TA', 89, Y.post, 0]];
      [[24, 92], [228, 296]].forEach(([x0, x1], side) => {
        bands.forEach(([, y0, y1, sl]) => {
          el('rect', { class: 'musc', x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, lat);
          const h = y1 - y0, slope = side ? -sl : sl;
          for (let x = x0 + 4; x < x1 - 4; x += 7) {
            const xa = x, xb = x + slope * h;
            if (sl === 0) el('path', { class: 'fib', d: `M${x} ${r1(y0 + h / 2)}H${Math.min(x + 4, x1 - 2)}` }, lat);
            else if (Math.min(xa, xb) > x0 + 1 && Math.max(xa, xb) < x1 - 1) el('path', { class: 'fib', d: `M${r1(xa)} ${y1 - 0.8}L${r1(xb)} ${y0 + 0.8}` }, lat);
          }
        });
      });
      // rectus in its sheath, either side of the linea alba
      const rect = el('g', {}, wall);
      el('rect', { class: 'sheath', x: 92, y: Y.sheath, width: 136, height: Y.post + 3 - Y.sheath, rx: 3 }, rect);
      [[96, 156], [164, 224]].forEach(([x0, x1]) => {
        el('rect', { class: 'musc', x: x0, y: Y.rect, width: x1 - x0, height: Y.post - Y.rect, rx: 4 }, rect);
        for (let x = x0 + 5; x < x1 - 3; x += 6) el('path', { class: 'fib', d: `M${x} ${Y.rect + 3}V${Y.post - 3}` }, rect);
      });
      const linea = el('rect', { class: 'sheath linea', x: M - 4, y: Y.sheath, width: 8, height: Y.post + 3 - Y.sheath }, wall);
      // fat and skin
      el('rect', { class: 'fat', x: 24, y: Y.fat, width: 272, height: Y.sheath - Y.fat }, wall);
      el('rect', { class: 'derm', x: 24, y: Y.derm, width: 272, height: Y.fat - Y.derm }, wall);
      el('rect', { class: 'epi', x: 24, y: Y.skin, width: 272, height: Y.derm - Y.skin }, wall);
      // the incision: a dark wedge from the skin down to the current depth
      const cut = el('path', { class: 'hole' }, k.root);
      // two clips lifting the peritoneum
      const clips = [-1, 1].map((sd) => el('path', { class: 'bar-o', d: `M${M + sd * 8} ${Y.per - 2}L${M + sd * 12} ${Y.skin}` }, k.root));
      const clipsI = [-1, 1].map((sd) => el('path', { class: 'bar-i', d: `M${M + sd * 8} ${Y.per - 2}L${M + sd * 12} ${Y.skin}` }, k.root));
      const marker = el('path', { class: 'mark' }, k.root);
      const title = txt(k.root, M, 22, '', 'lab', 'middle');
      const tags = [['RECTUS', 126, 89], ['RECTUS', 194, 89], ['EO', 58, 79], ['IO', 58, 87.5], ['TA', 58, 96]].map(([s0, x, y]) => txt(k.root, x, y, s0, 'lab tag', 'middle'));
      const NAMES = ['SKIN', 'FAT', 'LINEA ALBA', 'EXTRAPERITONEAL FAT', 'PERITONEUM', 'OFF THE MIDLINE'];
      const DEPTH = [Y.fat, Y.sheath, Y.ep, Y.per, Y.gut + 6];
      return (s, t) => {
        const step = Math.max(0, s);
        // how deep the cut is: each of the first five steps takes it one layer further
        let d = Y.skin;
        for (let i = 0; i < 5; i++) {
          const from = i ? DEPTH[i - 1] : Y.skin;
          if (s > i) d = DEPTH[i];
          else if (s === i) d = lerp(from, DEPTH[i], i === 4 ? beat(s, t, 4, 0.55, 0.95) : beat(s, t, i, 0.1, 0.85));
        }
        const open = clamp((d - Y.skin) / (Y.gut + 6 - Y.skin));
        const hw = lerp(1.5, 8, open);
        cut.setAttribute('d', d <= Y.skin + 0.2 ? '' : `M${r1(M - hw)} ${Y.skin}L${r1(M + hw)} ${Y.skin}L${r1(M + 1.2)} ${r1(d)}L${r1(M - 1.2)} ${r1(d)}Z`);
        // the peritoneum tents up between the clips, then is opened
        const lift = s === 4 ? beat(s, t, 4, 0.05, 0.4) * (1 - beat(s, t, 4, 0.55, 0.8)) : 0;
        const gone = s >= 4 ? (s > 4 ? 1 : beat(s, t, 4, 0.55, 0.85)) : 0;
        const py = Y.per + 1, gap = 12 * gone;
        perit.setAttribute('d', `M24 ${py}L${r1(M - 14 - gap)} ${py}Q${M - 8} ${r1(py - 8 * lift)} ${r1(M - gap)} ${r1(py - 7 * lift)}M${r1(M + gap)} ${r1(py - 7 * lift)}Q${M + 8} ${r1(py - 8 * lift)} ${r1(M + 14 + gap)} ${py}L296 ${py}`);
        const clipOn = s === 4 ? clamp(t / 0.12) * (1 - beat(s, t, 4, 0.85, 1)) : 0;
        clips.concat(clipsI).forEach((c) => op(c, clipOn));
        // highlight the linea alba on its step; dim everything else on the last step
        op(linea, 1);
        attr(linea, { 'stroke-width': s === 2 ? 1 + 1.5 * Math.sin(Math.PI * clamp(t)) : 1 });
        const off = beat(s, t, 5, 0, 0.35);
        op(wall, 1);
        op(cut, 1 - 0.6 * off);
        op(gut, 1 - 0.55 * off);
        tags.forEach((g, i) => op(g, i < 2 ? beat(s, t, 5, 0.15, 0.45) : beat(s, t, 5, 0.45 + i * 0.1, 0.65 + i * 0.1)));
        // the label and a red marker at the layer being cut
        title.textContent = NAMES[step] || '';
        op(title, s < 0 ? 0 : clamp(t / 0.15) || (s > 0 ? 1 : 0));
        const my = step < 5 ? lerp(step ? DEPTH[step - 1] : Y.skin, DEPTH[step], 0.5) : -20;
        marker.setAttribute('d', step < 5 ? `M${M + 34} ${r1(my)}H${M + 20}M${M + 25} ${r1(my - 4)}L${M + 20} ${r1(my)}L${M + 25} ${r1(my + 4)}` : '');
        op(marker, step < 5 ? 1 : 0);
      };
    }
  };

  /* --------------------------------------------------------------- component */

  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor"/></svg>',
    replay: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5"/></svg>'
  };

  const CSS = `
:host { display: block; color: var(--ts-ink); font-family: var(--ts-font);
  --ts-font: var(--font-ui, "Figtree", "Segoe UI", system-ui, -apple-system, sans-serif);
  --ts-surface: var(--surface, #FFFFFF); --ts-sunken: var(--sunken, #F6F8FA);
  --ts-ink: var(--ink, #0E1B2C); --ts-ink-2: var(--ink-2, #455163); --ts-muted: var(--muted, #5F6A7C);
  --ts-line: var(--line, #E2E7ED); --ts-line-2: var(--line-2, #CBD3DD);
  --ts-accent: var(--blue, #1D4482); --ts-accent-press: var(--blue-press, #10295A); --ts-on-accent: var(--on-blue, #FFFFFF);
  --ts-dot-on: var(--red, #C0283E);
  --ts-pad: var(--pad, #F2D3C3); --ts-pad-edge: var(--pad-edge, #DDB09A); --ts-wound: var(--wound, #8F3A33);
  --ts-plate: var(--plate, #E4E9EF); --ts-plate-edge: var(--plate-edge, #CDD5DE);
  --ts-thread: var(--nylon, #1D3F8F); --ts-thread-2: var(--nylon-2, #2F6BD1);
  --ts-mark: var(--mark, #C0283E); --ts-hole: var(--hole, #3B1C17);
  --ts-epi: var(--epi, #E2AE95); --ts-derm: var(--dermis, #F0CDB9); --ts-fat: var(--fat, #F4E3AE); --ts-fat-edge: var(--fat-edge, #D8C07C);
  --ts-steel: var(--steel, #B7C0C4); --ts-steel-edge: var(--steel-edge, #5E6A70);
  --ts-tube: var(--tube, #F3F7F9); --ts-tube-edge: var(--tube-edge, #8E9CA4);
  --ts-musc: var(--muscle, #C9675C); --ts-musc-edge: var(--muscle-edge, #7E352D);
  --ts-vessel: var(--vessel, #D98E86); --ts-vessel-edge: var(--vessel-edge, #9E4F47);
  --ts-label: var(--pad-label, #8F3A33); --ts-label-soft: var(--label-soft, #9A6852); }
* { box-sizing: border-box; }
.ts { display: grid; gap: 12px; }
.head { display: flex; align-items: center; gap: 10px; min-height: 32px; }
.count { flex: 1; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ts-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.play { display: inline-flex; align-items: center; gap: 5px; min-height: 32px; padding: 0 11px 0 9px; border: 1px solid var(--ts-line-2); border-radius: 999px; background: var(--ts-surface); color: var(--ts-ink); font: 700 0.8125rem var(--ts-font); cursor: pointer; }
.play svg { width: 14px; height: 14px; }
.play[aria-pressed="true"] { border-color: var(--ts-accent); color: var(--ts-accent); }
.dots { display: flex; }
.dots button { position: relative; width: 16px; height: 28px; padding: 0; border: 0; background: none; cursor: pointer; transition: width 0.25s ease; }
.dots button::after { content: ""; position: absolute; left: 4px; right: 4px; top: 10px; height: 8px; border-radius: 999px; background: var(--ts-line-2); transition: background-color 0.25s ease; }
.dots button.past::after { background: var(--ts-accent); }
.dots button[aria-current="step"] { width: 30px; }
.dots button[aria-current="step"]::after { background: var(--ts-dot-on); }
.art { position: relative; margin: 0; padding: 6px; border-radius: 14px; background: var(--ts-sunken); }
.stage { display: block; width: 100%; padding: 0; border: 0; border-radius: 10px; background: none; cursor: pointer; }
.stage svg { display: block; width: 100%; height: auto; }
.replay { position: absolute; right: 11px; bottom: 11px; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 999px; background: rgba(14, 27, 44, 0.55); color: #fff; pointer-events: none; opacity: 0; transition: opacity 0.3s ease; }
.replay svg { width: 13px; height: 13px; }
.art.idle .replay { opacity: 1; }
.text { display: grid; }
.say { grid-area: 1 / 1; display: grid; gap: 2px; visibility: hidden; }
.say.on { visibility: visible; }
.say strong { font-size: 1rem; font-weight: 700; line-height: 1.3; }
.say p { margin: 0; color: var(--ts-ink-2); line-height: 1.45; }
.nav { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.btn { min-height: 46px; padding: 0 16px; border: 1px solid transparent; border-radius: 14px; font: 700 0.9375rem var(--ts-font); cursor: pointer; transition: transform 0.08s ease, box-shadow 0.08s ease; }
.btn.primary { background: var(--ts-accent); color: var(--ts-on-accent); box-shadow: 0 2px 0 var(--ts-accent-press); }
.btn.secondary { background: var(--ts-surface); color: var(--ts-ink); border-color: var(--ts-line-2); box-shadow: 0 2px 0 var(--ts-line); }
.btn:active:not(:disabled) { transform: translateY(2px); box-shadow: none; }
.btn:disabled { opacity: 0.45; cursor: default; box-shadow: none; }
button:focus-visible { outline: 2.5px solid var(--ts-accent); outline-offset: 3px; }
.err { color: var(--ts-muted); }
/* drawing */
.pad { fill: var(--ts-pad); stroke: var(--ts-pad-edge); stroke-width: 2; }
.plate { fill: var(--ts-plate); stroke: var(--ts-plate-edge); stroke-width: 1.5; }
.slit { fill: var(--ts-wound); }
.epi { fill: var(--ts-epi); } .derm { fill: var(--ts-derm); } .fat { fill: var(--ts-fat); }
.tedge { fill: none; stroke: var(--ts-pad-edge); stroke-width: 1.3; stroke-linejoin: round; }
.over { fill: none; stroke: var(--ts-thread); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.under { fill: none; stroke: var(--ts-thread); stroke-width: 2.6; stroke-dasharray: 5 4.2; }
.under.behind { stroke-width: 2; stroke-dasharray: 2 2.5; stroke-opacity: 0.55; }
.over.alt, .under.alt { stroke: var(--ts-thread-2); }
.case { fill: none; stroke: var(--ts-pad); stroke-width: 6.5; }
.ghost { fill: none; stroke: var(--ts-thread); stroke-width: 2.2; stroke-dasharray: 0.1 5; stroke-linecap: round; stroke-opacity: 0.38; }
.hole { fill: var(--ts-hole); }
.knot { fill: var(--ts-thread); }
.knot.faint { fill: var(--ts-thread-2); }
.mark { fill: none; stroke: var(--ts-mark); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.mark.thin { stroke-width: 1.5; }
.dimtxt { font: 700 9.5px var(--ts-font); fill: var(--ts-mark); }
.lab { font: 700 10px var(--ts-font); letter-spacing: 0.1em; fill: var(--ts-label); }
.lab.soft { font-weight: 600; letter-spacing: 0.02em; fill: var(--ts-label-soft); }
.tip-dot { fill: var(--ts-mark); } .tip-halo { fill: var(--ts-mark); fill-opacity: 0.22; }
.steel { fill: var(--ts-steel); stroke: var(--ts-steel-edge); stroke-width: 1.2; stroke-linejoin: round; }
.jawline { fill: none; stroke: var(--ts-steel-edge); stroke-width: 0.8; }
.bar-o { fill: none; stroke: var(--ts-steel-edge); stroke-width: 4.4; stroke-linecap: round; }
.bar-i { fill: none; stroke: var(--ts-steel); stroke-width: 2.4; stroke-linecap: round; }
.bar-o.jaw { stroke-width: 6; } .bar-i.jaw { stroke-width: 3.8; }
.tube { fill: var(--ts-tube); stroke: var(--ts-tube-edge); stroke-width: 1.5; stroke-linejoin: round; }
.tube-in { fill: none; stroke: var(--ts-tube-edge); stroke-width: 1.4; stroke-dasharray: 4 3; stroke-opacity: 0.7; }
.lumen { fill: none; stroke: var(--ts-tube-edge); stroke-width: 1; stroke-opacity: 0.45; }
.musc { fill: var(--ts-musc); stroke: var(--ts-musc-edge); stroke-width: 1; }
.fib { fill: none; stroke: var(--ts-musc-edge); stroke-width: 0.8; stroke-opacity: 0.55; }
.sheath { fill: var(--ts-tube); stroke: var(--ts-tube-edge); stroke-width: 1; }
.sheath.linea { fill: #FFFFFF; }
.perit { fill: none; stroke: var(--ts-wound); stroke-width: 1.8; stroke-linecap: round; }
.fat.ep { fill-opacity: 0.75; }
.bowel { fill: var(--ts-pad); stroke: var(--ts-pad-edge); stroke-width: 1.5; }
.lab.tag { font-size: 7.5px; letter-spacing: 0.06em; fill: #FFFFFF; }
.vessel { fill: var(--ts-vessel); stroke: var(--ts-vessel-edge); stroke-width: 1.5; stroke-linejoin: round; }
.lumen-d { fill: var(--ts-vessel-edge); }
.lobe { fill: var(--ts-fat); stroke: var(--ts-fat-edge); stroke-width: 1.4; }
.tissue { fill: var(--ts-derm); stroke: var(--ts-pad-edge); stroke-width: 1.3; stroke-linejoin: round; }
.tissue-mid { fill: none; stroke: var(--ts-pad-edge); stroke-width: 1; stroke-dasharray: 3 2.5; }
.slot { fill: var(--ts-steel-edge); fill-opacity: 0.35; }
.pocket { fill: none; stroke: var(--ts-steel-edge); stroke-width: 1; }
.staple { fill: none; stroke: #3E4A50; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.staple-top { fill: none; stroke: #3E4A50; stroke-width: 2.4; stroke-linecap: round; }
.sled { fill: var(--ts-steel-edge); }
.blade { fill: #FFFFFF; stroke: var(--ts-mark); stroke-width: 1.3; stroke-linejoin: round; }
.jaw-ghost { fill: none; stroke: var(--ts-steel-edge); stroke-width: 1.4; stroke-dasharray: 5 4; }
.inst .over, .inst .under, .inst .mark { vector-effect: non-scaling-stroke; }
.hand circle { fill: #FFFFFF; stroke: #455163; stroke-width: 1.5; }
.handtxt { font: 800 11px var(--ts-font); fill: #0E1B2C; }
@media (prefers-reduced-motion: reduce) { .dots button, .dots button::after, .replay, .btn { transition: none; } }
`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  class TechniqueSteps extends HTMLElement {
    static get observedAttributes() { return ['technique']; }
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.i = 0;
      this.raf = 0;
      this.timer = 0;
      this.playing = false;
      this.fig = null;
    }
    connectedCallback() { if (!this.fig) this.build(); }
    disconnectedCallback() { this.halt(); if (this.io) this.io.disconnect(); }
    attributeChangedCallback(name, before, after) { if (before !== after && this.isConnected) this.build(); }

    build() {
      this.halt();
      if (this.io) this.io.disconnect();
      const fig = FIG[this.getAttribute('technique')];
      const root = this.shadowRoot;
      this.fig = fig || null;
      if (!fig) { root.innerHTML = `<style>${CSS}</style><p class="err">No animation for “${esc(this.getAttribute('technique') || '')}”.</p>`; return; }
      this.n = fig.steps.length;
      root.innerHTML = `<style>${CSS}</style>
<div class="ts">
  <div class="head">
    <span class="count"></span>
    <button type="button" class="play" aria-pressed="false">${ICON.play}<span>Play all</span></button>
    <div class="dots" role="group" aria-label="Steps">${fig.steps.map((st, i) => `<button type="button" data-i="${i}" aria-label="Step ${i + 1}: ${esc(st.title)}"></button>`).join('')}</div>
  </div>
  <figure class="art">
    <button type="button" class="stage" aria-label="Replay this step"><svg viewBox="0 0 320 180" role="img" aria-label="${esc(fig.label)}"></svg></button>
    <span class="replay">${ICON.replay}</span>
  </figure>
  <div class="text" aria-live="polite">${fig.steps.map((st, i) => `<div class="say" data-i="${i}"><strong>${esc(st.title)}</strong><p>${esc(st.text)}</p></div>`).join('')}</div>
  <div class="nav">
    <button type="button" class="btn secondary back">Back</button>
    <button type="button" class="btn primary next">Next</button>
  </div>
</div>`;
      const $ = (sel) => root.querySelector(sel);
      this.ui = {
        count: $('.count'), play: $('.play'), art: $('.art'), back: $('.back'), next: $('.next'),
        dots: Array.from(root.querySelectorAll('.dots button')), says: Array.from(root.querySelectorAll('.say'))
      };
      const svg = $('.stage svg');
      this.draw = fig.build({ root: el('g', {}, svg) });
      this.ui.back.addEventListener('click', () => { this.stopPlaying(); this.back(); });
      this.ui.next.addEventListener('click', () => { this.stopPlaying(); this.next(); });
      $('.stage').addEventListener('click', () => { this.stopPlaying(); this.go(this.i); });
      this.ui.play.addEventListener('click', () => this.playAll());
      this.ui.dots.forEach((b) => b.addEventListener('click', () => { this.stopPlaying(); this.go(Number(b.dataset.i)); }));
      const start = clamp((parseInt(this.getAttribute('step'), 10) || 1) - 1, 0, this.n - 1);
      this.show(start, 1);
      this.seen = false;
      if ('IntersectionObserver' in window && !reduced() && !this.hasAttribute('still')) {
        this.io = new IntersectionObserver((entries) => {
          if (!this.seen && entries.some((e) => e.isIntersecting)) { this.seen = true; this.io.disconnect(); if (!this.raf && !this.playing) this.go(this.i); }
        }, { threshold: 0.55 });
        this.io.observe(this);
      }
    }

    sync() {
      const u = this.ui, i = this.i, last = i === this.n - 1;
      u.count.textContent = `Step ${i + 1} of ${this.n}`;
      u.dots.forEach((b, j) => {
        b.classList.toggle('past', j < i);
        if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      u.says.forEach((d, j) => { d.classList.toggle('on', j === i); d.setAttribute('aria-hidden', j === i ? 'false' : 'true'); });
      u.back.disabled = i === 0;
      u.next.textContent = last ? 'Start again' : 'Next';
      u.play.setAttribute('aria-pressed', String(this.playing));
      u.play.innerHTML = `${this.playing ? ICON.pause : ICON.play}<span>${this.playing ? 'Pause' : 'Play all'}</span>`;
    }

    // Draw step i at progress t (0 to 1) without animating.
    show(i, t = 1) {
      if (!this.fig) return;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.i = clamp(Math.round(i), 0, this.n - 1);
      this.sync();
      this.draw(this.i, clamp(t));
      this.ui.art.classList.toggle('idle', t >= 1);
    }

    go(i, done) {
      if (!this.fig) return;
      cancelAnimationFrame(this.raf);
      this.i = clamp(Math.round(i), 0, this.n - 1);
      this.sync();
      this.ui.art.classList.remove('idle');
      const finish = () => { this.raf = 0; this.ui.art.classList.add('idle'); if (done) done(); };
      if (reduced()) { this.draw(this.i, 1); finish(); return; }
      const ms = this.fig.steps[this.i].ms || 1800, start = performance.now();
      this.draw(this.i, 0);
      const tick = (now) => {
        const t = clamp((now - start) / ms);
        this.draw(this.i, t);
        if (t < 1) this.raf = requestAnimationFrame(tick); else finish();
      };
      this.raf = requestAnimationFrame(tick);
    }

    next() { this.go(this.i < this.n - 1 ? this.i + 1 : 0); }
    back() { if (this.i > 0) this.go(this.i - 1); }

    playAll() {
      if (this.playing) { this.stopPlaying(); return; }
      this.playing = true;
      const run = (i) => this.go(i, () => {
        if (!this.playing) return;
        if (i < this.n - 1) this.timer = setTimeout(() => run(i + 1), 850);
        else { this.playing = false; this.sync(); }
      });
      run(0);
    }

    stopPlaying() {
      if (!this.playing) return;
      this.playing = false;
      clearTimeout(this.timer);
      this.sync();
    }

    halt() {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      clearTimeout(this.timer);
      this.playing = false;
    }
  }

  TechniqueSteps.techniques = Object.keys(FIG).map((id) => ({ id, name: FIG[id].name, steps: FIG[id].steps.length }));
  customElements.define('technique-steps', TechniqueSteps);
})();
