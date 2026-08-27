import { useEffect, useRef, useState } from 'react';
import { EXAM_ICON } from './examIcons';
import type { ExamIcon } from './examIcons';
import { labelPoint, pointsToPath, routePoints } from './diagramRoute';
import type { Rect, RouteKind } from './diagramRoute';

// The clickable network diagram the exam sims share.
//
// Devices are placed as percentages of a canvas that holds a fixed aspect
// ratio. Cables are not drawn as hand-written paths: a link names two devices,
// and the route is computed from where those devices actually are, in pixels,
// measured from the live canvas. That is what makes a cable land on a device
// edge instead of near it, at every window size.

export const NODE_W = 96;
export const NODE_H = 66;

export interface DiagramZone {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: 'blue' | 'sand' | 'green' | 'plain';
  /** Captions sit top-centre by default; a nested zone reads better top-left. */
  labelAlign?: 'center' | 'left';
}

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  icon: ExamIcon;
  x: number;
  y: number;
  open?: string; // window id this device opens, if it is clickable
}

export interface DiagramLink {
  from: string; // node id
  to: string; // node id
  route?: RouteKind;
  label?: string;
}

export interface Diagram {
  zones: DiagramZone[];
  nodes: DiagramNode[];
  links: DiagramLink[];
  /** Width to height ratio, held at every screen size. */
  ratio?: number;
  /** Narrowest render before the wrapper scrolls rather than squashing. */
  minWidth?: number;
}

const TONE: Record<NonNullable<DiagramZone['tone']>, { bg: string; border: string; text: string; dash: boolean }> = {
  blue: { bg: '#e9f4fb', border: '#cde2ef', text: '#3c5165', dash: false },
  sand: { bg: '#fdf7e0', border: '#c8b273', text: '#7e6d38', dash: true },
  green: { bg: '#eef8f1', border: '#c2e0cd', text: '#3d6349', dash: false },
  plain: { bg: '#f4f7f9', border: '#dfe5ea', text: '#55606a', dash: false },
};

/** Device boxes in pixels for a canvas of the given size. Shared with the tests. */
export function nodeRects(d: Diagram, w: number, h: number): Record<string, Rect> {
  const out: Record<string, Rect> = {};
  for (const n of d.nodes) {
    out[n.id] = { x: (n.x / 100) * w, y: (n.y / 100) * h, w: NODE_W, h: NODE_H };
  }
  return out;
}

export function ExamDiagram({
  diagram,
  openIds,
  onOpen,
}: {
  diagram: Diagram;
  openIds: string[];
  onOpen: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // The routing works in real pixels, so it has to know how big the canvas
  // actually rendered rather than assume a size.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rects = size.w ? nodeRects(diagram, size.w, size.h) : {};
  const routed = size.w
    ? diagram.links
        .map((l) => {
          const from = rects[l.from];
          const to = rects[l.to];
          if (!from || !to) return null;
          const pts = routePoints(from, to, l.route ?? 'auto');
          return { key: `${l.from}-${l.to}`, d: pointsToPath(pts), label: l.label, at: labelPoint(pts) };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)
    : [];

  return (
    <div className="exd-wrap">
      <div
        ref={ref}
        className="csim-canvas exd-canvas"
        style={{ aspectRatio: String(diagram.ratio ?? 2), minWidth: diagram.minWidth ?? 660 }}
      >
        {diagram.zones.map((z) => {
          const tone = TONE[z.tone ?? 'blue'];
          return (
            <div
              key={z.id}
              className="csim-zone"
              style={{
                left: `${z.x}%`,
                top: `${z.y}%`,
                width: `${z.w}%`,
                height: `${z.h}%`,
                background: tone.bg,
                border: `1px ${tone.dash ? 'dashed' : 'solid'} ${tone.border}`,
              }}
            >
              <span
                className={z.labelAlign === 'left' ? 'csim-zone-name left' : 'csim-zone-name'}
                style={{ color: tone.text }}
              >
                {z.label}
              </span>
            </div>
          );
        })}

        {/* Pixel viewBox, so one unit here is one unit on screen and the routes
            need no correction for the canvas shape. */}
        <svg
          className="csim-wires"
          viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {routed.map((r) => (
            <path key={r.key} d={r.d} fill="none" stroke="#8ec9e8" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          ))}
        </svg>

        {routed
          .filter((r) => r.label)
          .map((r) => (
            <span key={`l-${r.key}`} className="csim-iflabel" style={{ left: r.at.x, top: r.at.y }}>
              {r.label}
            </span>
          ))}

        {diagram.nodes.map((n) => {
          const clickable = Boolean(n.open);
          const on = n.open ? openIds.includes(n.open) : false;
          return (
            <div
              key={n.id}
              className={`csim-node exd-node${clickable ? ' clickable' : ''}${on ? ' on' : ''}`}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              onClick={() => n.open && onOpen(n.open)}
              role={clickable ? 'button' : undefined}
              tabIndex={clickable ? 0 : undefined}
              onKeyDown={(e) => n.open && e.key === 'Enter' && onOpen(n.open)}
              title={clickable ? `Open ${n.label}` : n.label}
            >
              {EXAM_ICON[n.icon]}
              <span className="exd-node-name">{n.label}</span>
              {n.sub && <span className="exd-node-sub">{n.sub}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
