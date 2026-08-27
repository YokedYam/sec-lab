// Cable routing for the exam diagrams.
//
// Cables used to be hand-written SVG path strings, which meant a line's ends
// were a guess at where a device happened to sit. Move the device and the cable
// stayed put; change the window size and the two drifted apart. Here a link
// names two devices and the geometry is computed from where those devices
// actually are, so a cable always lands on a device edge.
//
// Pure functions with no React in them, so the layout tests can route exactly
// what the browser routes.

export interface Rect {
  x: number; // centre
  y: number; // centre
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Seg {
  a: Point;
  b: Point;
}

export type RouteKind = 'auto' | 'straight' | 'vh' | 'hv';

const CORNER = 9; // radius of the rounded elbow, in px
const SNAP = 6; // treat centres this close as aligned

const left = (r: Rect) => r.x - r.w / 2;
const right = (r: Rect) => r.x + r.w / 2;
const top = (r: Rect) => r.y - r.h / 2;
const bottom = (r: Rect) => r.y + r.h / 2;

// Where a cable should leave a device box, heading towards a given point.
function anchor(r: Rect, toward: Point, axis: 'h' | 'v'): Point {
  if (axis === 'v') return { x: r.x, y: toward.y > r.y ? bottom(r) : top(r) };
  return { x: toward.x > r.x ? right(r) : left(r), y: r.y };
}

// The corner points a cable passes through, device edge to device edge.
export function routePoints(from: Rect, to: Rect, kind: RouteKind = 'auto'): Point[] {
  const dx = Math.abs(to.x - from.x);
  const dy = Math.abs(to.y - from.y);

  // Lined up on one axis, so a single straight run is both correct and tidier
  // than an elbow that doubles back on itself.
  if (kind !== 'vh' && kind !== 'hv') {
    if (dx <= SNAP) return [anchor(from, to, 'v'), anchor(to, from, 'v')];
    if (dy <= SNAP) return [anchor(from, to, 'h'), anchor(to, from, 'h')];
  }
  if (kind === 'straight') {
    return [anchor(from, to, dx >= dy ? 'h' : 'v'), anchor(to, from, dx >= dy ? 'h' : 'v')];
  }

  // Leave vertically, cross, arrive vertically. Used when the devices sit in
  // different rows, which is most of a network diagram.
  const useVh = kind === 'vh' || (kind === 'auto' && dy >= dx);
  if (useVh) {
    const a = anchor(from, to, 'v');
    const b = anchor(to, from, 'v');
    const midY = (a.y + b.y) / 2;
    return [a, { x: a.x, y: midY }, { x: b.x, y: midY }, b];
  }
  const a = anchor(from, to, 'h');
  const b = anchor(to, from, 'h');
  const midX = (a.x + b.x) / 2;
  return [a, { x: midX, y: a.y }, { x: midX, y: b.y }, b];
}

export function pointsToSegments(pts: Point[]): Seg[] {
  const out: Seg[] = [];
  for (let i = 0; i < pts.length - 1; i++) out.push({ a: pts[i], b: pts[i + 1] });
  return out;
}

// Rounded corners so the elbows do not read as a wiring diagram from 1994.
export function pointsToPath(pts: Point[]): string {
  if (pts.length < 2) return '';
  if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const next = pts[i + 1];
    const inLen = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    const outLen = Math.hypot(next.x - cur.x, next.y - cur.y);
    const r = Math.min(CORNER, inLen / 2, outLen / 2);
    const p1 = { x: cur.x + ((prev.x - cur.x) / (inLen || 1)) * r, y: cur.y + ((prev.y - cur.y) / (inLen || 1)) * r };
    const p2 = { x: cur.x + ((next.x - cur.x) / (outLen || 1)) * r, y: cur.y + ((next.y - cur.y) / (outLen || 1)) * r };
    d += ` L ${p1.x} ${p1.y} Q ${cur.x} ${cur.y} ${p2.x} ${p2.y}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

// Midpoint of the longest segment, which is where a cable label reads best.
export function labelPoint(pts: Point[]): Point {
  const segs = pointsToSegments(pts);
  let best = segs[0];
  let bestLen = -1;
  for (const s of segs) {
    const len = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);
    if (len > bestLen) {
      bestLen = len;
      best = s;
    }
  }
  return { x: (best.a.x + best.b.x) / 2, y: (best.a.y + best.b.y) / 2 };
}

// ------------------------------------------------------ collision helpers
// Shared with the layout tests so what they check is what the browser draws.

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    left(a) < right(b) && left(b) < right(a) && top(a) < bottom(b) && top(b) < bottom(a)
  );
}

function onSegment(p: Point, q: Point, r: Point): boolean {
  return (
    q.x <= Math.max(p.x, r.x) && q.x >= Math.min(p.x, r.x) && q.y <= Math.max(p.y, r.y) && q.y >= Math.min(p.y, r.y)
  );
}

const orient = (p: Point, q: Point, r: Point): number => {
  const v = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
  return Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : 2;
};

function segsIntersect(p1: Point, q1: Point, p2: Point, q2: Point): boolean {
  const o1 = orient(p1, q1, p2);
  const o2 = orient(p1, q1, q2);
  const o3 = orient(p2, q2, p1);
  const o4 = orient(p2, q2, q1);
  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && onSegment(p1, p2, q1)) return true;
  if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true;
  if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  return false;
}

// True when a cable segment cuts through a box, ignoring a touch at the edge.
export function segCrossesRect(seg: Seg, r: Rect, pad = 0): boolean {
  const box = { x: r.x, y: r.y, w: r.w + pad * 2, h: r.h + pad * 2 };
  const l = left(box);
  const rt = right(box);
  const t = top(box);
  const b = bottom(box);
  const inside = (p: Point) => p.x > l + 0.5 && p.x < rt - 0.5 && p.y > t + 0.5 && p.y < b - 0.5;
  if (inside(seg.a) || inside(seg.b)) return true;
  const corners: Point[] = [
    { x: l, y: t },
    { x: rt, y: t },
    { x: rt, y: b },
    { x: l, y: b },
  ];
  for (let i = 0; i < 4; i++) {
    if (segsIntersect(seg.a, seg.b, corners[i], corners[(i + 1) % 4])) {
      // A cable that ends on this box's edge is landing, not crossing.
      const endsOnEdge =
        (Math.abs(seg.a.x - l) < 1 || Math.abs(seg.a.x - rt) < 1 || Math.abs(seg.a.y - t) < 1 || Math.abs(seg.a.y - b) < 1) ||
        (Math.abs(seg.b.x - l) < 1 || Math.abs(seg.b.x - rt) < 1 || Math.abs(seg.b.y - t) < 1 || Math.abs(seg.b.y - b) < 1);
      if (!endsOnEdge) return true;
      if (inside(seg.a) || inside(seg.b)) return true;
    }
  }
  return false;
}
