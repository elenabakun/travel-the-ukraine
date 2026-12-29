// Where each of the three maps lies, and where the village names stand on it. Phaser-free, so that the views and the Fit test
// use the same numbers (navigator spec §6 Fit): the test places the names the way the view does, in the frames the game ships.

import type { Lang } from '../../../content/i18n';
import { pointAtFraction, type Point } from '../../../core/polyline';
import type { RouteMap } from '../../../core/route-map';
import { nameLabelSize, type Frame } from './map-fit';
import { placeLabels, type LabelRequest, type PlacedLabel, type PlaceOptions } from './map-labels';
import { VILLAGE_DOT_WIDTHS, type MapStyle } from './map-style';

/** The compact map's place inside the centre screen of the dashboard, as shares of it. */
export const COMPACT_MAP_SHARE = { x: 0.1, y: 0.38, w: 0.8, h: 0.36 };
/** The large map's place inside the Navigator tab, as shares of the window (62% of its width). */
export const LARGE_MAP_SHARE = { x: 0.03, y: 0.04, w: 0.62, h: 0.9 };
/** A label may be this share of the frame width at the widest (a longer name is cut with «…»). */
export const LABEL_ROOM_SHARE = 0.22;

const share = (r: Frame, s: { x: number; y: number; w: number; h: number }): Frame => ({
  x: r.x + r.w * s.x,
  y: r.y + r.h * s.y,
  w: r.w * s.w,
  h: r.h * s.h,
});

export const compactMapFrame = (centreScreen: Frame): Frame => share(centreScreen, COMPACT_MAP_SHARE);
export const largeMapFrame = (window: Frame): Frame => share(window, LARGE_MAP_SHARE);

/** The map's place inside the start screen's route card, from the content box of the window. */
export function cardMapFrame(content: Frame, phone: boolean): Frame {
  const cx = content.x + content.w * 0.04;
  const cy = content.y + content.h * 0.29;
  const cw = content.w * (phone ? 0.5 : 0.48);
  const ch = content.h * (phone ? 0.4 : 0.44);
  return { x: cx + cw * 0.05, y: cy + ch * 0.07, w: cw * 0.9, h: ch * 0.6 };
}

/** The scene point at the fraction f of the path; `map.lengths` fit the path because fitting only moves and scales it. */
function pointAt(map: RouteMap, path: readonly Point[], f: number): Point {
  return pointAtFraction(path, f, map.lengths);
}

export interface VillageNames {
  requests: LabelRequest[];
  placed: PlacedLabel[];
}

/** The names of all villages in their places on the fitted path; the start and the finish come first, so they win a place. */
export function placeVillageNames(
  map: RouteMap,
  path: readonly Point[],
  frame: Frame,
  style: MapStyle,
  lang: Lang,
  measure: PlaceOptions['measure'],
): VillageNames {
  const size = nameLabelSize(frame);
  const requests: LabelRequest[] = map.villages.map((v, i) => ({
    id: `v${i}`,
    text: lang === 'uk' ? v.uk : v.en,
    at: pointAt(map, path, v.fMid),
    kind: 'village',
    size,
  }));
  const placed = placeLabels(requests, path, {
    frame,
    measure,
    roomWidth: frame.w * LABEL_ROOM_SHARE,
    lift: style.baseWidth * VILLAGE_DOT_WIDTHS + 2,
    clearance: style.baseWidth / 2,
  });
  return { requests, placed };
}
