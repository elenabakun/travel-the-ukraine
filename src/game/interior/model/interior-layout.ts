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
