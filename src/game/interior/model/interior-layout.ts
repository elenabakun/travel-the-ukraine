// Places of the interior in reference pixels (docs/interior-ui.md §3), desktop 1600×900 and phone 1688×780.
import { CANVAS, type LayoutProfile } from '../../input/model/layout-profile';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Circle {
  cx: number;
  cy: number;
  r: number;
}

export interface TouchPlaces {
  steerLeft: Circle;
  steerRight: Circle;
  brake: Rect;
  gas: Rect;
}

export interface InteriorLayout {
  canvas: { readonly width: number; readonly height: number };
  /** Where the dashboard sprite is drawn (it reaches the bottom of the canvas); the phone stretches it to the canvas width. */
  dashboard: Rect;
  /** Screen y of the dashboard's top edge in the middle. */
  dashboardEdgeMiddleY: number;
  cluster: Rect;
  /** The wheel is a circle whose hub lies below the screen edge. */
  wheel: Circle;
  centreScreen: Rect;
  /** The temporary curvature plate over the dark space. */
  curvaturePlate: Rect;
  /** null on the phone. */
  keyHint: Rect | null;
  /** null on the desktop. */
  touch: TouchPlaces | null;
}

const centred = (cx: number, cy: number, w: number, h: number): Rect => ({ x: cx - w / 2, y: cy - h / 2, w, h });

const DESKTOP: InteriorLayout = {
  canvas: CANVAS.desktop,
  dashboard: { x: 0, y: 570, w: 1600, h: 320 },
  dashboardEdgeMiddleY: 600,
  cluster: centred(800, 800, 420, 170),
  wheel: { cx: 800, cy: 1000, r: 360 },
  centreScreen: { x: 1150, y: 650, w: 380, h: 210 },
  curvaturePlate: centred(800, 560, 260, 50),
  keyHint: { x: 60, y: 680, w: 420, h: 190 },
  touch: null,
};

const PHONE: InteriorLayout = {
  canvas: CANVAS.phone,
  // the 1600×320 sprite is stretched to the 1688 wide canvas, keeping its edge at y 510 in the middle
  dashboard: { x: 0, y: 478, w: 1688, h: 338 },
  dashboardEdgeMiddleY: 510,
  cluster: centred(844, 690, 380, 160),
  wheel: { cx: 844, cy: 860, r: 300 },
  centreScreen: { x: 1025, y: 560, w: 320, h: 190 },
  curvaturePlate: centred(844, 475, 260, 50),
  keyHint: null,
  touch: {
    steerLeft: { cx: 120, cy: 690, r: 78 },
    steerRight: { cx: 330, cy: 690, r: 78 },
    brake: { x: 1355, y: 610, w: 150, h: 140 },
    gas: { x: 1530, y: 470, w: 135, h: 280 },
  },
};

export const interiorLayout = (profile: LayoutProfile): InteriorLayout => (profile === 'desktop' ? DESKTOP : PHONE);

/** The frame sprites are this much larger than their screen on each axis, in total (bezel and shadow; docs/interior-ui.md §4). */
export const FRAME_BEZEL = 20;
/** The colour of the dashboard sprite's bottom edge, used for the floor below it. */
export const DASHBOARD_FLOOR_COLOUR = 0x424542;

/** Native sizes of the two frame sprites (images/interior/). */
export const CLUSTER_FRAME_SPRITE = { w: 440, h: 190 } as const;
export const CENTRE_FRAME_SPRITE = { w: 400, h: 230 } as const;

/** The drawn size of a frame sprite around `place`: scaled per axis so that its painted opening is exactly the place (native on the desktop). */
export function frameSize(place: Rect, sprite: { w: number; h: number }): { w: number; h: number } {
  return { w: (sprite.w * place.w) / (sprite.w - FRAME_BEZEL), h: (sprite.h * place.h) / (sprite.h - FRAME_BEZEL) };
}

/** The size of the painted opening of a frame drawn at `frameSize(place, sprite)`: the place itself. */
export function frameOpening(place: Rect, sprite: { w: number; h: number }): { w: number; h: number } {
  const f = frameSize(place, sprite);
  return { w: (f.w * (sprite.w - FRAME_BEZEL)) / sprite.w, h: (f.h * (sprite.h - FRAME_BEZEL)) / sprite.h };
}

/** A steering pad is drawn as wide as its circle (docs/interior-ui.md §3); its touch zone reaches past it. */
export const padSize = (c: Circle): number => 2 * c.r;
/** Native sizes of the two pedal sprites (images/interior/). */
export const PEDAL_SPRITES = { 'pedal-gas': { w: 160, h: 300 }, 'pedal-brake': { w: 170, h: 170 } } as const;

/** A pedal is drawn as large as its place allows with its painted proportions, centred on the place (the touch zone is the place itself). */
export function pedalFit(r: Rect, sprite: { w: number; h: number }): { cx: number; cy: number; w: number; h: number } {
  const scale = Math.min(r.w / sprite.w, r.h / sprite.h);
  return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, w: sprite.w * scale, h: sprite.h * scale };
}

/** What is left of the canvas below the dashboard sprite (the sprite does not quite reach the bottom on the desktop); null if nothing. */
export function dashboardFloor(l: InteriorLayout): Rect | null {
  const y = l.dashboard.y + l.dashboard.h;
  return y < l.canvas.height ? { x: 0, y, w: l.canvas.width, h: l.canvas.height - y } : null;
}
