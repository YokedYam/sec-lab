import { describe, expect, it } from 'vitest';
import { FAULT_SCENARIOS } from './components/switchFaultScenarios';
import { WIRELESS_DIAGRAM } from './components/WirelessApDrill';
import { CONSOLE_DIAGRAM } from './components/ExamConsoleDrill';
import { NODE_H, NODE_W, nodeRects } from './components/ExamDiagram';
import type { Diagram } from './components/ExamDiagram';
import { labelPoint, pointsToSegments, rectsOverlap, routePoints, segCrossesRect } from './components/diagramRoute';
import type { Rect } from './components/diagramRoute';

// Geometry guard for every exam diagram.
//
// Devices are placed as percentages but drawn as fixed-size boxes, so a layout
// that reads fine on one screen can collide on another. These checks measure
// the layout at its narrowest allowed render, which is the worst case: every
// box takes the largest share of the canvas it ever will. Clean there means
// clean everywhere wider, because the canvas holds its aspect ratio.
//
// The cable routing here is the same code the browser runs, so a line that
// passes these checks is the line the student actually sees.

const CAPTION_H = 26;
const CHAR_W = 6.5; // 12px bold, near enough for a collision budget
const LABEL_CHAR_W = 5.6;
const LABEL_H = 16;

interface Named extends Rect {
  id: string;
}

const size = (d: Diagram) => {
  const w = d.minWidth ?? 660;
  return { w, h: w / (d.ratio ?? 2) };
};

function boxes(d: Diagram): Named[] {
  const { w, h } = size(d);
  const rects = nodeRects(d, w, h);
  return d.nodes.map((n) => ({ id: n.id, ...rects[n.id] }));
}

// A zone caption is a chip, not the whole zone width. Centred captions sit in
// the middle of the zone, a left-aligned one hugs the left edge.
function captions(d: Diagram): Named[] {
  const { w, h } = size(d);
  return d.zones.map((z) => {
    const zoneW = (z.w / 100) * w;
    const textW = Math.min(z.label.length * CHAR_W + 20, zoneW);
    const zoneLeft = (z.x / 100) * w;
    const cx = z.labelAlign === 'left' ? zoneLeft + textW / 2 : zoneLeft + zoneW / 2;
    return { id: `caption:${z.id}`, x: cx, y: (z.y / 100) * h + CAPTION_H / 2, w: textW, h: CAPTION_H };
  });
}

function cableLabels(d: Diagram): Named[] {
  const { w, h } = size(d);
  const rects = nodeRects(d, w, h);
  return d.links
    .filter((l) => l.label)
    .map((l) => {
      const at = labelPoint(routePoints(rects[l.from], rects[l.to], l.route ?? 'auto'));
      return { id: `label:${l.label}`, x: at.x, y: at.y, w: l.label!.length * LABEL_CHAR_W + 10, h: LABEL_H };
    });
}

const DIAGRAMS: { name: string; diagram: Diagram }[] = [
  ...FAULT_SCENARIOS.map((s) => ({ name: s.title, diagram: s.diagram })),
  { name: 'Wireless Deployment', diagram: WIRELESS_DIAGRAM },
  { name: 'Network Troubleshooting', diagram: CONSOLE_DIAGRAM },
];

describe.each(DIAGRAMS)('$name diagram layout', ({ diagram }) => {
  it('declares the ratio and minimum width the canvas needs', () => {
    expect(diagram.ratio).toBeGreaterThan(0);
    expect(diagram.minWidth).toBeGreaterThan(0);
  });

  it('every link names devices that exist', () => {
    const ids = new Set(diagram.nodes.map((n) => n.id));
    for (const l of diagram.links) {
      expect(ids, `link from ${l.from}`).toContain(l.from);
      expect(ids, `link to ${l.to}`).toContain(l.to);
    }
  });

  it('never overlaps two devices', () => {
    const bs = boxes(diagram);
    const hits: string[] = [];
    for (let i = 0; i < bs.length; i++) {
      for (let j = i + 1; j < bs.length; j++) {
        if (rectsOverlap(bs[i], bs[j])) hits.push(`${bs[i].id} overlaps ${bs[j].id}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('keeps every device inside the canvas', () => {
    const { w, h } = size(diagram);
    const out = boxes(diagram)
      .filter((b) => b.x - b.w / 2 < 0 || b.y - b.h / 2 < 0 || b.x + b.w / 2 > w || b.y + b.h / 2 > h)
      .map((b) => b.id);
    expect(out).toEqual([]);
  });

  it('never puts a device under a zone caption', () => {
    const hits: string[] = [];
    for (const cap of captions(diagram)) {
      for (const b of boxes(diagram)) if (rectsOverlap(b, cap)) hits.push(`${b.id} sits under ${cap.id}`);
    }
    expect(hits).toEqual([]);
  });

  it('never straddles a zone border, so a device is clearly in or clearly out', () => {
    const { w, h } = size(diagram);
    const hits: string[] = [];
    for (const z of diagram.zones) {
      const zl = (z.x / 100) * w;
      const zr = ((z.x + z.w) / 100) * w;
      const zt = (z.y / 100) * h;
      const zb = ((z.y + z.h) / 100) * h;
      for (const b of boxes(diagram)) {
        const bl = b.x - b.w / 2;
        const br = b.x + b.w / 2;
        const bt = b.y - b.h / 2;
        const bb = b.y + b.h / 2;
        const inside = bl >= zl && br <= zr && bt >= zt && bb <= zb;
        const outside = br <= zl || bl >= zr || bb <= zt || bt >= zb;
        if (!inside && !outside) hits.push(`${b.id} straddles the edge of ${z.id}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('keeps zone captions short enough to fit their zone', () => {
    const { w } = size(diagram);
    for (const z of diagram.zones) {
      const zoneW = (z.w / 100) * w;
      expect(z.label.length * CHAR_W + 20, `"${z.label}" is too long for ${z.id}`).toBeLessThanOrEqual(zoneW);
    }
  });

  // ------------------------------------------------------------- cables

  it('never runs a cable through a device it is not connected to', () => {
    const { w, h } = size(diagram);
    const rects = nodeRects(diagram, w, h);
    const hits: string[] = [];
    for (const l of diagram.links) {
      const segs = pointsToSegments(routePoints(rects[l.from], rects[l.to], l.route ?? 'auto'));
      for (const n of diagram.nodes) {
        if (n.id === l.from || n.id === l.to) continue;
        for (const seg of segs) {
          if (segCrossesRect(seg, rects[n.id])) hits.push(`${l.from} to ${l.to} runs through ${n.id}`);
        }
      }
    }
    expect([...new Set(hits)]).toEqual([]);
  });

  it('never runs a cable through a zone caption', () => {
    const { w, h } = size(diagram);
    const rects = nodeRects(diagram, w, h);
    const hits: string[] = [];
    for (const l of diagram.links) {
      const segs = pointsToSegments(routePoints(rects[l.from], rects[l.to], l.route ?? 'auto'));
      for (const cap of captions(diagram)) {
        for (const seg of segs) {
          if (segCrossesRect(seg, cap)) hits.push(`${l.from} to ${l.to} runs through ${cap.id}`);
        }
      }
    }
    expect([...new Set(hits)]).toEqual([]);
  });

  it('lands every cable end exactly on a device edge', () => {
    const { w, h } = size(diagram);
    const rects = nodeRects(diagram, w, h);
    for (const l of diagram.links) {
      const pts = routePoints(rects[l.from], rects[l.to], l.route ?? 'auto');
      for (const [pt, r] of [
        [pts[0], rects[l.from]],
        [pts[pts.length - 1], rects[l.to]],
      ] as const) {
        const onVerticalEdge = Math.abs(Math.abs(pt.x - r.x) - r.w / 2) < 0.01 && Math.abs(pt.y - r.y) <= r.h / 2 + 0.01;
        const onHorizontalEdge = Math.abs(Math.abs(pt.y - r.y) - r.h / 2) < 0.01 && Math.abs(pt.x - r.x) <= r.w / 2 + 0.01;
        expect(onVerticalEdge || onHorizontalEdge, `${l.from} to ${l.to} does not meet a device edge`).toBe(true);
      }
    }
  });

  it('does not stack two cable labels on top of each other', () => {
    const ls = cableLabels(diagram);
    const hits: string[] = [];
    for (let i = 0; i < ls.length; i++) {
      for (let j = i + 1; j < ls.length; j++) {
        if (rectsOverlap(ls[i], ls[j])) hits.push(`${ls[i].id} overlaps ${ls[j].id}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('does not put a cable label on top of a device or a caption', () => {
    const hits: string[] = [];
    for (const l of cableLabels(diagram)) {
      for (const b of boxes(diagram)) if (rectsOverlap(l, b)) hits.push(`${l.id} overlaps ${b.id}`);
      for (const c of captions(diagram)) if (rectsOverlap(l, c)) hits.push(`${l.id} overlaps ${c.id}`);
    }
    expect(hits).toEqual([]);
  });
});

describe('routing', () => {
  const a: Rect = { x: 100, y: 100, w: NODE_W, h: NODE_H };

  it('runs straight when two devices share a column', () => {
    const b: Rect = { x: 100, y: 300, w: NODE_W, h: NODE_H };
    const pts = routePoints(a, b);
    expect(pts).toHaveLength(2);
    expect(pts[0]).toEqual({ x: 100, y: 100 + NODE_H / 2 });
    expect(pts[1]).toEqual({ x: 100, y: 300 - NODE_H / 2 });
  });

  it('runs straight when two devices share a row', () => {
    const b: Rect = { x: 400, y: 100, w: NODE_W, h: NODE_H };
    const pts = routePoints(a, b);
    expect(pts).toHaveLength(2);
    expect(pts[0]).toEqual({ x: 100 + NODE_W / 2, y: 100 });
    expect(pts[1]).toEqual({ x: 400 - NODE_W / 2, y: 100 });
  });

  it('elbows through a shared lane when the devices are offset', () => {
    const b: Rect = { x: 400, y: 400, w: NODE_W, h: NODE_H };
    const pts = routePoints(a, b, 'vh');
    expect(pts).toHaveLength(4);
    // leaves the bottom of the first box and arrives at the top of the second
    expect(pts[0]).toEqual({ x: 100, y: 100 + NODE_H / 2 });
    expect(pts[3]).toEqual({ x: 400, y: 400 - NODE_H / 2 });
    // and the two corners share one horizontal lane
    expect(pts[1].y).toBe(pts[2].y);
  });
});
