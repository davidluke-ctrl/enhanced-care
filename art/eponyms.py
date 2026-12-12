# Draws the 15 eponymous instruments for the surgeon cards and the matching challenge.
# To redraw: python3 art/eponyms.py /tmp/parts.json && node art/render-instruments.js /tmp/parts.json /tmp/inst
# then copy /tmp/inst/<id>-wide.jpg to assets/surgeons/<id>-inst.jpg and <id>-tall.jpg to <id>-inst-tall.jpg.
# Same look as the kit pictures: white card, brushed-steel fill, dark outline, tips pointing left.
# Each instrument is drawn in its own units (about 1000 long, centreline y = 0); the card fits it.
import math, os, sys

OUTLINE = '#29313A'
DETAIL = '#53606C'

DEFS = '''<defs>
  <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F4F6F9"/><stop offset="0.42" stop-color="#D3DAE2"/>
    <stop offset="0.58" stop-color="#B2BCC7"/><stop offset="0.88" stop-color="#8E9CAB"/><stop offset="1" stop-color="#A6B2BE"/>
  </linearGradient>
  <linearGradient id="steelDark" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#DCE2E8"/><stop offset="0.5" stop-color="#A9B4C0"/><stop offset="1" stop-color="#7F8D9C"/>
  </linearGradient>
  <linearGradient id="steelSide" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#9AA7B5"/><stop offset="0.35" stop-color="#E9EDF2"/>
    <stop offset="0.7" stop-color="#C3CCD6"/><stop offset="1" stop-color="#8E9CAB"/>
  </linearGradient>
</defs>'''


class Pen:
    """Collects SVG for one instrument. sw/dw are the outline and detail widths in the instrument's units."""

    def __init__(self, sw, dw):
        self.sw, self.dw, self.out = sw, dw, []

    def path(self, d, fill='steel', rule=None, extra=''):
        f = f'url(#{fill})' if fill in ('steel', 'steelDark', 'steelSide') else fill
        r = f' fill-rule="{rule}"' if rule else ''
        self.out.append(f'<path d="{d}" fill="{f}"{r} stroke="{OUTLINE}" stroke-width="{self.sw:.2f}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" {extra}/>')

    def line(self, x1, y1, x2, y2, w=None, color=DETAIL, op=1):
        w = self.dw if w is None else w
        self.out.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{color}" stroke-width="{w:.2f}" stroke-linecap="round" stroke-opacity="{op}" vector-effect="non-scaling-stroke"/>')

    def poly(self, pts, w=None, color=DETAIL, op=1):
        w = self.dw if w is None else w
        d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
        self.out.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w:.2f}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="{op}" vector-effect="non-scaling-stroke"/>')

    def shine(self, pts, w=None):
        # a soft highlight along the top of a part
        self.poly(pts, w=(w if w is not None else self.dw * 1.4), color='#FFFFFF', op=0.8)

    def circle(self, cx, cy, r, fill='steel'):
        f = f'url(#{fill})' if fill in ('steel', 'steelDark', 'steelSide') else fill
        self.out.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{f}" stroke="{OUTLINE}" stroke-width="{self.sw:.2f}" vector-effect="non-scaling-stroke"/>')

    def screw(self, cx, cy, r):
        self.circle(cx, cy, r, 'steelDark')
        k = r * 0.62
        self.line(cx - k, cy + k, cx + k, cy - k, w=self.sw * 0.8, color=OUTLINE)

    def ring(self, cx, cy, rx, ry, irx, iry, fill='steel'):
        d = (f'M{cx-rx:.1f} {cy:.1f} a{rx} {ry} 0 1 0 {2*rx} 0 a{rx} {ry} 0 1 0 {-2*rx} 0 Z '
             f'M{cx-irx:.1f} {cy:.1f} a{irx} {iry} 0 1 0 {2*irx} 0 a{irx} {iry} 0 1 0 {-2*irx} 0 Z')
        self.path(d, fill, rule='evenodd')
        # highlight on the upper inside of the ring
        a0, a1 = math.radians(200), math.radians(320)
        pts = [(cx + (irx + (rx - irx) * 0.45) * math.cos(a), cy + (iry + (ry - iry) * 0.45) * math.sin(a)) for a in [a0 + (a1 - a0) * i / 12 for i in range(13)]]
        self.shine(pts)

    def svg(self):
        return ''.join(self.out)


def bez(p0, p1, p2, p3, n=40):
    pts = []
    for i in range(n + 1):
        t = i / n
        a, b, c, d = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3
        pts.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return pts


def resample(pts, n):
    # evenly spaced points along a polyline
    seg = [math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    total = sum(seg)
    out, acc, j = [], 0.0, 0
    for i in range(n + 1):
        target = total * i / n
        while j < len(seg) - 1 and acc + seg[j] < target:
            acc += seg[j]
            j += 1
        t = 0 if seg[j] == 0 else (target - acc) / seg[j]
        t = max(0, min(1, t))
        out.append((pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t))
    return out


def normals(pts):
    ns = []
    for i in range(len(pts)):
        a = pts[max(0, i - 1)]
        b = pts[min(len(pts) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1
        ns.append((-dy / L, dx / L))
    return ns


def band(pts, hw, round_end=True, round_start=False):
    """Closed outline of a strip of half-width hw(t) along the centreline pts (t from 0 at the start to 1 at the end)."""
    n = len(pts)
    ns = normals(pts)
    L = [(pts[i][0] + ns[i][0] * hw(i / (n - 1)), pts[i][1] + ns[i][1] * hw(i / (n - 1))) for i in range(n)]
    R = [(pts[i][0] - ns[i][0] * hw(i / (n - 1)), pts[i][1] - ns[i][1] * hw(i / (n - 1))) for i in range(n)]
    d = f'M{L[0][0]:.1f} {L[0][1]:.1f} ' + ' '.join(f'L{x:.1f} {y:.1f}' for x, y in L[1:])

    def cap(p, nrm, tan, r, sign):
        # half circle from one side to the other, bulging along the direction of travel (sign +1) or back (-1)
        return ' '.join(f'L{p[0] + sign * (nrm[0] * r * math.cos(a) + tan[0] * r * math.sin(a)):.1f} {p[1] + sign * (nrm[1] * r * math.cos(a) + tan[1] * r * math.sin(a)):.1f}'
                        for a in [math.pi * k / 10 for k in range(1, 10)])

    def tangent(a, b):
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dy) or 1
        return (dx / l, dy / l)

    if round_end:
        d += ' ' + cap(pts[-1], ns[-1], tangent(pts[-2], pts[-1]), hw(1), 1)
    d += f' L{R[-1][0]:.1f} {R[-1][1]:.1f}'
    d += ' ' + ' '.join(f'L{x:.1f} {y:.1f}' for x, y in reversed(R[:-1]))
    if round_start:
        d += ' ' + cap(pts[0], ns[0], tangent(pts[0], pts[1]), hw(0), -1)
    return d + ' Z', L, R, ns


def lerp(a, b, t):
    return a + (b - a) * t



# ------------------------------------------------------------------ shared parts

def inset(p, cx, cy, r, kind, target=None):
    """A magnified view of the tip in a circle, with a thin line pointing at the real tip."""
    if target:
        ang = math.atan2(target[1] - cy, target[0] - cx)
        p.line(cx + r * math.cos(ang), cy + r * math.sin(ang), target[0], target[1], w=p.dw, color='#3D7FC4')
    p.out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#F6F8FA" stroke="#3D7FC4" stroke-width="{p.dw*1.15:.2f}" vector-effect="non-scaling-stroke"/>')
    if kind == 'teeth':  # tip seen end-on: one tooth above meshing between two below
        w = r * 1.1
        p.path(f'M{cx-w/2:.1f} {cy-r*0.62:.1f} h{w:.1f} v{r*0.36:.1f} h{-w:.1f} Z')
        p.path(f'M{cx-r*0.13:.1f} {cy-r*0.27:.1f} L{cx+r*0.13:.1f} {cy-r*0.27:.1f} L{cx:.1f} {cy+r*0.08:.1f} Z')
        p.path(f'M{cx-w/2:.1f} {cy+r*0.26:.1f} h{w:.1f} v{r*0.36:.1f} h{-w:.1f} Z', 'steelDark')
        for dx in (-0.3, 0.3):
            p.path(f'M{cx+(dx-0.13)*r:.1f} {cy+r*0.27:.1f} L{cx+(dx+0.13)*r:.1f} {cy+r*0.27:.1f} L{cx+dx*r:.1f} {cy-r*0.08:.1f} Z', 'steelDark')
    elif kind == 'debakey':  # the two jaw faces: one row of fine teeth meets two rows
        for x0, fill in ((cx - r * 0.44, 'steel'), (cx + r * 0.06, 'steelDark')):
            p.path(f'M{x0:.1f} {cy-r*0.7:.1f} h{r*0.38:.1f} v{r*1.4:.1f} h{-r*0.38:.1f} Z', fill)
        y = cy - r * 0.6
        while y <= cy + r * 0.6:
            p.line(cx - r * 0.31, y, cx - r * 0.19, y, w=p.dw * 0.9)
            p.line(cx + r * 0.10, y + r * 0.04, cx + r * 0.19, y + r * 0.04, w=p.dw * 0.9)
            p.line(cx + r * 0.31, y + r * 0.04, cx + r * 0.40, y + r * 0.04, w=p.dw * 0.9)
            y += r * 0.1


def ring_pair(p, rcx, rcy, rx, ry, irx, iry):
    p.ring(rcx, -rcy, rx, ry, irx, iry)
    p.ring(rcx, rcy, rx, ry, irx, iry, 'steelDark')


def shanks_and_ratchet(p, bx1, rcx, rcy, rx, irx, hw=(12, 10)):
    """The two shanks from the box joint to the finger rings, and the ratchet where they meet the rings."""
    se = rcx - (rx + irx) / 2 - 4
    for sgn, fill in ((1, 'steelDark'), (-1, 'steel')):
        c = bez((bx1 - 10, sgn * 7), (bx1 + (se - bx1) * 0.5, sgn * 9), (se - 70, sgn * 14), (se, sgn * (rcy - 8)), 30)
        d, *_ = band(c, lambda t: lerp(hw[0], hw[1], t), round_end=False)
        p.path(d, fill)
    # ratchet tabs, teeth interlocking on the midline
    x0, x1 = rcx - rx - 66, rcx - rx - 10
    zz = ' '.join(f'L{x0 + 4 + i * 6:.1f} {(3 if i % 2 == 0 else -2)}' for i in range(int((x1 - x0 - 8) / 6) + 1))
    p.path(f'M{x0:.1f} 14 L{x0+4:.1f} 1 {zz} L{x1:.1f} 1 L{x1:.1f} 17 Z', 'steelDark')
    zz2 = ' '.join(f'L{x0 + 4 + i * 6:.1f} {(-3 if i % 2 == 0 else 2)}' for i in range(int((x1 - x0 - 8) / 6) + 1))
    p.path(f'M{x0:.1f} -14 L{x0+4:.1f} -1 {zz2} L{x1:.1f} -1 L{x1:.1f} -17 Z')


def box_joint(p, bx0, bx1, bh):
    p.path(f'M{bx0+8:.1f} {-bh} H{bx1-8:.1f} Q{bx1} {-bh} {bx1} {-bh+8} V{bh-8} Q{bx1} {bh} {bx1-8:.1f} {bh} H{bx0+8:.1f} Q{bx0} {bh} {bx0} {bh-8} V{-bh+8} Q{bx0} {-bh} {bx0+8:.1f} {-bh} Z')
    p.line(bx0 + 13, -bh + 3, bx0 + 13, bh - 3, w=p.dw, color=OUTLINE)
    p.line(bx1 - 13, -bh + 3, bx1 - 13, bh - 3, w=p.dw, color=OUTLINE)
    p.circle((bx0 + bx1) / 2, 0, bh * 0.38, 'steelDark')


def jaws(p, centre, hw, serr=None, step=9, fine=False):
    """Closed jaws along a centreline (from the box joint to the tip), with the parting line and serrations."""
    d, L, R, ns = band(centre, hw)
    p.path(d)
    n = len(centre)
    p.poly(centre[1:-1], w=p.dw * 1.05, color=OUTLINE)
    if serr:
        a, b = serr
        acc, last = 0.0, None
        for i in range(n):
            t = i / (n - 1)
            if last is not None:
                acc += math.dist(centre[i], last)
            last = centre[i]
            if a <= t <= b and acc >= step:
                acc = 0
                h = hw(t) - 2.5
                cx, cy = centre[i]
                nx, ny = ns[i]
                p.line(cx + nx * h, cy + ny * h, cx - nx * h, cy - ny * h, w=p.dw * (0.75 if fine else 0.9))
    # shine on the upper edge
    p.shine([(L[i][0] - ns[i][0] * 3, L[i][1] - ns[i][1] * 3) for i in range(2, n - 3)], w=p.dw * 1.2)
    return L, R, ns


def haemostat(p, bx0, bx1, bh, jaw_hw, curve, serr, step, rings, shank_hw=(12, 10), fine=False):
    rcx, rcy, rx, ry, irx, iry = rings
    shanks_and_ratchet(p, bx1, rcx, rcy, rx, irx, shank_hw)
    if curve:
        centre = resample(bez((bx0 + 6, 0), (bx0 * 0.55, 0), (bx0 * 0.16, -curve * 0.3), (0, -curve), 60), 80)
    else:
        centre = resample([(bx0 + 6, 0), (0, 0)], 80)
    jaws(p, centre, lambda t: lerp(jaw_hw[0], jaw_hw[1], t), serr, step, fine)
    box_joint(p, bx0, bx1, bh)
    ring_pair(p, rcx, rcy, rx, ry, irx, iry)
    return centre


def thumb_forceps(p, length, thick, gap_tip, ribs=None, rib_step=13, teeth=False, fine_tip=False):
    """Two springy arms joined at the heel (right), tips (left) slightly apart. thick(x) is each arm's width."""
    for sgn, fill in ((1, 'steelDark'), (-1, 'steel')):
        xs = [length * i / 120 for i in range(121)]
        inner = [sgn * (0.5 * gap_tip * (1 - x / length) ** 1.6 + 0.6) for x in xs]
        outer = [inner[i] + sgn * thick(xs[i]) for i in range(len(xs))]
        d = f'M{xs[0]:.1f} {inner[0]:.1f} ' + ' '.join(f'L{x:.1f} {y:.1f}' for x, y in zip(xs[1:], inner[1:]))
        d += ' ' + ' '.join(f'L{x:.1f} {y:.1f}' for x, y in reversed(list(zip(xs, outer))))
        tr = abs(outer[0] - inner[0]) / 2
        d += f' A{tr:.1f} {tr:.1f} 0 0 {1 if sgn > 0 else 0} {xs[0]:.1f} {inner[0]:.1f} Z'
        p.path(d, fill)
        if ribs:
            x = ribs[0]
            while x <= ribs[1]:
                i = int(x / length * 120)
                p.line(x, inner[i] + sgn * 3.5, x, outer[i] - sgn * 3.5, w=p.dw * 0.9)
                x += rib_step
        if sgn < 0:
            p.shine([(x, outer[int(x / length * 120)] + 4) for x in range(int(length * 0.06), int(length * 0.9), 8)])
        if teeth:
            y0 = inner[1]
            p.path(f'M8 {y0:.1f} L20 {y0:.1f} L13 {y0 - sgn * (gap_tip * 0.5 + 1):.1f} Z' if sgn < 0 else f'M2 {y0:.1f} L10 {y0:.1f} L6 {y0 - sgn * 3:.1f} Z M16 {y0:.1f} L24 {y0:.1f} L20 {y0 - sgn * 3:.1f} Z', fill)
        if fine_tip:
            for x in range(6, 70, 9):
                i = int(x / length * 120)
                p.line(x, inner[i], x + 3, inner[i] + sgn * (thick(x) * 0.7), w=p.dw * 0.7)
    # the joined heel
    t = thick(length) + 1
    p.path(f'M{length-34:.1f} {-t:.1f} L{length-6:.1f} {-t:.1f} Q{length+10:.1f} {-t:.1f} {length+10:.1f} 0 Q{length+10:.1f} {t:.1f} {length-6:.1f} {t:.1f} L{length-34:.1f} {t:.1f} Q{length-42:.1f} 0 {length-34:.1f} {-t:.1f} Z')


def ramp(points):
    """Piecewise-linear function through (x, value) points."""
    def f(x):
        if x <= points[0][0]:
            return points[0][1]
        for (x0, v0), (x1, v1) in zip(points, points[1:]):
            if x <= x1:
                return lerp(v0, v1, (x - x0) / (x1 - x0))
        return points[-1][1]
    return f


# ------------------------------------------------------------------ the instruments

def liston(p):
    # handles first (behind the joint)
    for sgn, fill in ((1, 'steelDark'), (-1, 'steel')):
        c = bez((250, sgn * 20), (470, sgn * 30), (760, sgn * 58), (1000, sgn * 96), 40)
        d, L, R, ns = band(c, lambda t: lerp(25, 19, t))
        p.path(d, fill)
        if sgn < 0:
            p.shine([(x, y + 5) for x, y in L[3:-3]])
    # heavy, sharp jaws meeting on the midline
    p.path('M268 -48 C188 -54 86 -38 2 -3 L2 0 L270 0 Z')
    p.path('M268 48 C188 54 86 38 2 3 L2 0 L270 0 Z', 'steelDark')
    p.line(14, -3.5, 220, -17, w=p.dw * 0.9)
    p.line(14, 3.5, 220, 17, w=p.dw * 0.9)
    p.poly([(10, -1), (230, -1)], w=p.dw * 1.2, color='#FFFFFF', op=0.9)
    p.circle(250, 0, 44)
    p.screw(250, 0, 19)


def kocher(p):
    centre = haemostat(p, 330, 404, 27, (23, 10.5), 0, (0.04, 0.97), 10, (860, 62, 68, 54, 48, 36), (13, 11))
    # teeth at the tip
    p.path('M3 -1 L17 -1 L10 7 Z', 'steel')
    inset(p, 150, -175, 95, 'teeth', target=(8, -12))


def halsted(p):
    haemostat(p, 230, 282, 19, (14, 5.5), 30, (0.04, 0.97), 6.5, (650, 58, 64, 50, 46, 33), (10, 9), fine=True)


def debakey(p):
    thick = ramp([(0, 7.5), (300, 11), (520, 19), (800, 20.5), (1000, 17.5)])
    thumb_forceps(p, 1000, thick, 24, ribs=(545, 790), rib_step=14)
    inset(p, 175, -150, 92, 'debakey', target=(10, -12))


def cushing(p):
    thick = ramp([(0, 4.5), (360, 7.5), (395, 12), (440, 27), (860, 29), (1000, 21)])
    thumb_forceps(p, 1000, thick, 18, ribs=(470, 840), rib_step=11, fine_tip=True)


def metzenbaum(p):
    # shanks into the rings
    for sgn, fill in ((1, 'steelDark'), (-1, 'steel')):
        c = bez((290, sgn * 5), (460, sgn * 8), (660, sgn * 14), (790, sgn * 52), 30)
        d, *_ = band(c, lambda t: lerp(9.5, 8.5, t), round_end=False)
        p.path(d, fill)
    # two short curved blades, closed
    # two short curved blades, just open
    lower = resample(bez((300, 6), (190, 8), (70, 4), (2, -6), 40), 60)
    upper = resample(bez((300, -6), (190, -10), (70, -26), (6, -50), 40), 60)
    d, *_ = band(lower, lambda t: lerp(21, 6, t))
    p.path(d, 'steelDark')
    d, L, R, ns = band(upper, lambda t: lerp(21, 6, t))
    p.path(d)
    # the cutting edge, bevelled
    p.poly([(x + ns[i][0] * 6, y + ns[i][1] * 6) for i, (x, y) in enumerate(R) if 2 < i < 56], w=p.dw * 0.9)
    p.shine([(x - ns[i][0] * 5, y - ns[i][1] * 5) for i, (x, y) in enumerate(L) if 3 < i < 52])
    ring_pair(p, 838, 64, 66, 50, 48, 34)
    p.circle(290, 0, 25)
    p.screw(290, 0, 11)


def babcock(p):
    rcx, rcy, rx, ry, irx, iry = (910, 60, 66, 52, 47, 34)
    shanks_and_ratchet(p, 640, rcx, rcy, rx, irx, (11, 10))
    # long slim shafts
    centre = resample([(586, 0), (100, 0)], 60)
    d, L, R, ns = band(centre, lambda t: lerp(10.5, 8, t), round_end=False)
    p.path(d)
    p.line(110, 0, 580, 0, w=p.dw, color=OUTLINE)
    p.shine([(x, -6) for x in range(120, 570, 10)])
    # the fenestrated triangular jaws at the tip
    p.path('M6 -42 L6 42 L118 0 Z M24 -22 L24 22 L84 0 Z', rule='evenodd')
    p.line(6, 0, 24, 0, w=p.dw, color=OUTLINE)
    p.line(84, 0, 116, 0, w=p.dw, color=OUTLINE)
    box_joint(p, 580, 646, 23)
    ring_pair(p, rcx, rcy, rx, ry, irx, iry)


def kelly(p):
    haemostat(p, 300, 368, 24, (19, 8), 36, (0.5, 0.97), 9, (810, 60, 66, 52, 47, 34), (12, 10))


def lambotte(p):
    def handle(sgn, fill):
        c = bez((300, sgn * 14), (520, sgn * 26), (760, sgn * 46), (1000, sgn * 66), 40)
        d, L, R, ns = band(c, lambda t: lerp(22, 18, t))
        p.path(d, fill)
        if sgn < 0:
            p.shine([(x, y + 5) for x, y in L[3:-3]])
    handle(1, 'steelDark')
    # ratchet bar fixed to the lower handle, passing up through the upper one
    bar = resample([(962, 72), (912, -128)], 30)
    d, L, R, ns = band(bar, lambda t: 9, round_end=True, round_start=True)
    p.path(d, 'steelDark')
    for i in range(4, 28, 2):
        x, y = R[i]
        p.line(x, y, x + 9, y + 2, w=p.dw)
    handle(-1, 'steel')
    # curved, toothed claws
    for sgn, fill in ((1, 'steelDark'), (-1, 'steel')):
        c = resample(bez((300, sgn * 16), (230, sgn * 40), (190, sgn * 124), (118, sgn * 124), 30) + bez((118, sgn * 124), (58, sgn * 124), (22, sgn * 82), (30, sgn * 22), 30)[1:], 70)
        d, L, R, ns = band(c, lambda t: lerp(25, 13, t))
        p.path(d, fill)
        inner = R if sgn < 0 else L
        for i in range(30, 66, 5):
            x, y = inner[i]
            nx, ny = ns[i]
            k = -1 if sgn < 0 else 1
            p.path(f'M{x - ny * 6:.1f} {y + nx * 6:.1f} L{x + ny * 6:.1f} {y - nx * 6:.1f} L{x - k * nx * 10:.1f} {y - k * ny * 10:.1f} Z', fill)
    p.circle(290, 0, 40)
    p.screw(290, 0, 17)


def langenbeck(p):
    arc = [(150 - 50 * math.sin(a), 50 - 50 * math.cos(a)) for a in [math.pi / 2 * i / 12 for i in range(13)]]
    centre = resample([(570, 0), (150, 0)] + arc[1:] + [(100, 175)], 120)
    d, L, R, ns = band(centre, lambda t: 11 if t < 0.72 else lerp(11, 14, (t - 0.72) / 0.28))
    p.path(d)
    p.shine([(x, -5) for x in range(170, 560, 10)])
    # flat handle with a long finger loop and a round hole
    p.path('M570 -32 H966 Q998 -32 998 0 Q998 32 966 32 H570 Q540 32 540 0 Q540 -32 570 -32 Z '
           'M668 -13 H944 Q957 -13 957 0 Q957 13 944 13 H668 Q655 13 655 0 Q655 -13 668 -13 Z '
           'M582 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 Z', rule='evenodd')
    p.shine([(x, -24) for x in range(575, 960, 10)])


def deaver(p):
    c = bez((1000, -40), (880, -40), (760, -12), (620, 18), 30) + resample([(620, 18), (300, 70)], 20)[1:] \
        + bez((300, 70), (160, 92), (64, 124), (52, 204), 30)[1:] + bez((52, 204), (46, 266), (112, 304), (176, 282), 30)[1:]
    c = resample(c, 160)
    d, L, R, ns = band(c, lambda t: 27, round_end=True, round_start=True)
    p.path(d, 'steelSide')
    p.shine([(x - ns[i][0] * 6, y - ns[i][1] * 6) for i, (x, y) in enumerate(L) if 4 < i < 150], w=p.dw * 1.6)
    p.poly([(x + ns[i][0] * 9, y + ns[i][1] * 9) for i, (x, y) in enumerate(R) if 6 < i < 150], w=p.dw * 0.8, color=DETAIL, op=0.6)


def finochietto(p):
    # rack, notched along the bottom edge
    teeth = ''.join(f' L{x+18} 650 L{x+18} 632 L{x} 632 L{x} 650' for x in reversed(range(330, 980, 42)))
    p.path(f'M0 600 L1000 600 Q1012 600 1012 612 L1012 638 Q1012 650 1000 650{teeth} L0 650 Z', 'steelDark')
    p.shine([(x, 606) for x in range(20, 1000, 12)])
    # fixed arm (left) and its blade, which hooks under a rib
    p.path('M30 700 L30 330 Q30 308 52 306 L96 302 Q112 302 112 320 L112 700 Q112 716 96 716 L46 716 Q30 716 30 700 Z')
    p.path('M40 312 L170 210 Q186 200 196 214 L210 232 Q216 244 204 254 L112 330 Z M118 282 L168 242 L182 260 L132 300 Z', rule='evenodd')
    # moving arm on its sliding block, with the crank
    p.path('M530 600 L530 330 Q530 308 552 306 L596 302 Q612 302 612 320 L612 600 Z')
    p.path('M540 312 L670 210 Q686 200 696 214 L710 232 Q716 244 704 254 L612 330 Z')
    p.path('M488 560 H664 Q680 560 680 576 V680 Q680 696 664 696 H488 Q472 696 472 680 V576 Q472 560 488 560 Z', 'steel')
    p.line(472, 600, 680, 600, w=p.dw, color=OUTLINE)
    p.path('M610 650 L790 842 Q806 860 790 874 Q774 886 760 870 L588 676 Z')
    p.circle(600, 652, 30)
    p.screw(600, 652, 13)
    p.shine([(40, y) for y in range(340, 690, 12)])
    p.shine([(540, y) for y in range(340, 556, 12)])


def satinsky(p):
    rcx, rcy, rx, ry, irx, iry = (900, 62, 66, 52, 47, 34)
    shanks_and_ratchet(p, 430, rcx, rcy, rx, irx, (12, 10))
    # long jaws that angle up at a knee and end in a short hook, for clamping the side of a big vessel
    c = resample([(366, 0), (150, 0)] + bez((150, 0), (118, 0), (100, -14), (88, -40), 20)[1:] + [(40, -140)]
                 + bez((40, -140), (30, -162), (40, -180), (68, -180), 20)[1:] + [(88, -178)], 120)
    jaws(p, c, lambda t: lerp(16, 8.5, t), (0.03, 0.97), 7, fine=True)
    box_joint(p, 360, 430, 24)
    ring_pair(p, rcx, rcy, rx, ry, irx, iry)


def adson(p):
    thick = ramp([(0, 4.2), (200, 5.8), (236, 14), (282, 34), (560, 37), (600, 28)])
    thumb_forceps(p, 600, thick, 12, ribs=(300, 545), rib_step=10, fine_tip=True)


def morris(p):
    # broad, deep blade at right angles to the shaft, seen from slightly above so its width shows
    p.path('M262 36 L118 -36 Q102 -40 100 -24 L96 150 Q96 166 110 172 L250 242 Q264 246 266 232 L270 52 Q270 40 262 36 Z', 'steelSide')
    p.path('M96 150 Q96 166 110 172 L250 242 Q264 246 266 232 L282 220 Q284 236 270 256 L118 182 Q100 172 104 160 Z', 'steelDark')
    p.shine([(112 + i * 7.2, -26 + i * 3.6) for i in range(20)])
    centre = resample([(600, 0), (196, 2)], 40)
    d, *_ = band(centre, lambda t: lerp(12, 11, t))
    p.path(d)
    p.shine([(x, -6) for x in range(210, 590, 10)])
    # heavy handle: a long window and serrated edges
    p.path('M600 -34 H968 Q1000 -34 1000 0 Q1000 34 968 34 H600 Q572 34 572 0 Q572 -34 600 -34 Z '
           'M664 -13 H946 Q959 -13 959 0 Q959 13 946 13 H664 Q651 13 651 0 Q651 -13 664 -13 Z', rule='evenodd')
    for x in range(610, 990, 12):
        p.line(x, -34, x, -26, w=p.dw * 0.9)
        p.line(x, 34, x, 26, w=p.dw * 0.9)


INSTRUMENTS = {
    'liston': liston, 'kocher': kocher, 'halsted': halsted, 'debakey': debakey, 'cushing': cushing,
    'metzenbaum': metzenbaum, 'babcock': babcock, 'kelly': kelly, 'lambotte': lambotte, 'langenbeck': langenbeck,
    'deaver': deaver, 'finochietto': finochietto, 'satinsky': satinsky, 'adson': adson, 'morris': morris,
}
UPRIGHT = {'finochietto'}  # drawn as it stands; the rest are turned tips-up for the tall card


if __name__ == '__main__':
    import json
    out = {}
    for k, f in INSTRUMENTS.items():
        variants = {}
        for card, sw, dw in (('wide', 6.0, 2.6), ('tall', 5.0, 2.2)):
            p = Pen(sw, dw)
            f(p)
            variants[card] = p.svg()
        out[k] = {'wide': variants['wide'], 'tall': variants['tall'], 'rotate': k not in UPRIGHT}
    json.dump({'defs': DEFS, 'parts': out}, open(sys.argv[1] if len(sys.argv) > 1 else 'parts.json', 'w'))
    print('wrote', len(out))
