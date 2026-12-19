// The music strip of the compact screen (docs/onboard-computer.md §6.1, §8): room for a future radio. A dashed frame, a note icon
// and a muted line of text; it does nothing. Pure geometry, so the view only draws what is computed here.
import type { Rect } from '../../interior/model/interior-layout';

export interface MusicStripLayout {
  frame: Rect;
  icon: { cx: number; cy: number; size: number };
  textX: number;
  textY: number;
  fontSize: number;
}

/** Row 82–98% of the compact screen, from the left padding to the gear (docs/onboard-computer.md §6.1). */
export function musicStripLayout(place: Rect): MusicStripLayout {
  const pad = Math.round(place.w * 0.06);
  const h = place.h * 0.12;
  const frame = { x: place.x + pad, y: place.y + place.h * 0.86, w: place.w - 2 * pad - place.h * 0.2, h };
  const size = h * 0.7;
  const iconCx = frame.x + h * 0.6;
  return {
    frame,
    icon: { cx: iconCx, cy: frame.y + h / 2, size },
    textX: iconCx + size * 0.7,
    textY: frame.y + h / 2,
    fontSize: Math.round(h * 0.55),
  };
}

/** Dashes of `dash` length and `gap` between them, along the four edges of `r`: [x1, y1, x2, y2] each. */
export function dashedRect(r: Rect, dash: number, gap: number): Array<[number, number, number, number]> {
  const out: Array<[number, number, number, number]> = [];
  const edge = (x1: number, y1: number, x2: number, y2: number): void => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const dx = (x2 - x1) / len;
    const dy = (y2 - y1) / len;
    for (let at = 0; at < len; at += dash + gap) {
      const to = Math.min(at + dash, len);
      out.push([x1 + dx * at, y1 + dy * at, x1 + dx * to, y1 + dy * to]);
    }
  };
  edge(r.x, r.y, r.x + r.w, r.y);
  edge(r.x + r.w, r.y, r.x + r.w, r.y + r.h);
  edge(r.x + r.w, r.y + r.h, r.x, r.y + r.h);
  edge(r.x, r.y + r.h, r.x, r.y);
  return out;
}
