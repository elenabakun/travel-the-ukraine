// Touch zones of the phone layout (docs/interior-ui.md §5.7): shapes in reference pixels, hit test, 70 CSS px floor.
import { interiorLayout, type Circle, type Rect } from '../../interior/model/interior-layout';
import { CANVAS } from './layout-profile';
import type { RawInput } from './resolve-controls';

/** Every touch target is at least this many CSS px on its shorter side. */
export const MIN_TARGET_CSS_PX = 70;
/** The touch zone reaches this far past the painted pad or pedal, in reference px. */
export const TOUCH_ZONE_MARGIN = 10;
/** The phone canvas is 844 CSS px wide for 1688 reference px. */
export const CSS_PX_PER_REFERENCE_PX = 844 / CANVAS.phone.width;

export type TouchControl = 'left' | 'right' | 'brake' | 'gas';
export type ZoneShape = ({ kind: 'circle' } & Circle) | ({ kind: 'rect' } & Rect);
export interface TouchZone {
  control: TouchControl;
  shape: ZoneShape;
}
export interface Finger {
  x: number;
  y: number;
}

const circle = (c: Circle): ZoneShape => ({ kind: 'circle', cx: c.cx, cy: c.cy, r: c.r + TOUCH_ZONE_MARGIN });
const rect = (r: Rect): ZoneShape => ({
  kind: 'rect',
  x: r.x - TOUCH_ZONE_MARGIN,
  y: r.y - TOUCH_ZONE_MARGIN,
  w: r.w + 2 * TOUCH_ZONE_MARGIN,
  h: r.h + 2 * TOUCH_ZONE_MARGIN,
});

export function touchZones(): TouchZone[] {
  const places = interiorLayout('phone').touch;
  if (!places) throw new Error('the phone layout has no touch places');
  return [
    { control: 'left', shape: circle(places.steerLeft) },
    { control: 'right', shape: circle(places.steerRight) },
    { control: 'brake', shape: rect(places.brake) },
    { control: 'gas', shape: rect(places.gas) },
  ];
}

export const zoneShorterSide = (z: TouchZone): number => (z.shape.kind === 'circle' ? 2 * z.shape.r : Math.min(z.shape.w, z.shape.h));

const inside = (s: ZoneShape, f: Finger): boolean =>
  s.kind === 'circle' ? (f.x - s.cx) ** 2 + (f.y - s.cy) ** 2 <= s.r ** 2 : f.x >= s.x && f.x <= s.x + s.w && f.y >= s.y && f.y <= s.y + s.h;

const ZONES = touchZones();

/** Which controls the fingers (in reference pixels) hold right now; a finger outside every zone matches nothing. */
export function hitTest(fingers: readonly Finger[]): RawInput {
  const raw: RawInput = { left: false, right: false, gas: false, brake: false };
  for (const z of ZONES) if (fingers.some((f) => inside(z.shape, f))) raw[z.control] = true;
  return raw;
}
