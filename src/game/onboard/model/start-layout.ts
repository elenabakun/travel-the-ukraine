// Geometry of the start screen in reference pixels (docs/onboard-computer.md §2, §5; prototypes/onboard/bk.js startContent).
// Shared by the model (hit test) and the view (drawing), so a button is painted where it is pressed.

import type { LayoutProfile } from '../../input/model/layout-profile';
import { interiorLayout } from '../../interior/model/interior-layout';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type ButtonId = 'start' | 'restart' | 'lang' | 'sound' | 'settings';
/** The window shows the start screen, or the same screen while the run is paused (docs/onboard-computer.md §4). */
export type ScreenMode = 'start' | 'pause';

/** Window rectangle of the expanded on-board computer. */
export const WINDOW: Record<LayoutProfile, Rect> = {
  desktop: { x: 130, y: 80, w: 1340, h: 740 },
  phone: { x: 50, y: 25, w: 1588, h: 730 },
};
/** The rectangle the window collapses into: the centre-screen place of the dashboard (docs/interior-ui.md §3). */
export const collapseTarget = (profile: LayoutProfile): Rect => interiorLayout(profile).centreScreen;
/** Opacity of the dimming over the scene while the window is open (docs/onboard-computer.md §2; default value). */
export const DIM_ALPHA = 0.5;
/** Scale of the driving screen's key hint on the start screen (AC-04: 82% of its size; default value). */
export const KEY_HINT_SCALE = 0.82;
/** Smallest touch zone on its shorter side: 70 CSS px at 0.5 CSS px per reference px (spec §6). */
export const MIN_HIT_REF_PX = 140;

/** The content box inside the window, as the prototype lays it out. */
export function contentBox(profile: LayoutProfile): Rect {
  const r = WINDOW[profile];
  const y = r.y + r.h * 0.03;
  return { x: r.x + r.w * 0.02, y, w: r.w * 0.96, h: r.y + r.h - y };
}

export interface ButtonLayout {
  painted: Rect;
  hit: Rect;
}

export function startButtons(profile: LayoutProfile, mode: ScreenMode = 'start'): Record<ButtonId, ButtonLayout> {
  const ph = profile === 'phone';
  const c = contentBox(profile);
  const by = c.y + c.h * (ph ? 0.76 : 0.8);
  const bh = c.h * (ph ? 0.19 : 0.14);
  const cy = by + bh * 0.08 + (bh * 0.84) / 2;
  const sq = bh * 0.84;
  // In the pause mode the main button gives room to the smaller «Почати знову» beside it.
  const start: Rect = { x: c.x + c.w * 0.04, y: by, w: c.w * (mode === 'pause' ? 0.34 : ph ? 0.5 : 0.48), h: bh };
  // The small button stands in the row of the language, sound and settings buttons: the same top and height.
  const restart: Rect = { x: c.x + c.w * 0.4, y: by + bh * 0.08, w: c.w * 0.16, h: sq };
  const lang: Rect = { x: c.x + c.w * 0.58, y: by + bh * 0.08, w: c.w * 0.17, h: sq };
  const sound: Rect = { x: c.x + c.w * 0.77, y: by + bh * 0.08, w: sq, h: sq };
  const settings: Rect = { x: sound.x + bh * 0.98, y: sound.y, w: sq, h: sq };

  const tall = (r: Rect): Rect => {
    const h = Math.max(r.h, MIN_HIT_REF_PX);
    return { x: r.x, y: r.y + r.h / 2 - h / 2, w: r.w, h };
  };
  // Sound and settings are painted closer than two touch zones; split the gap between them.
  const split = (sound.x + sound.w + settings.x) / 2;
  const hz = Math.max(sq, MIN_HIT_REF_PX);
  const hy = cy - hz / 2;
  const soundHit: Rect = { x: split - MIN_HIT_REF_PX, y: hy, w: MIN_HIT_REF_PX, h: hz };
  const settingsHit: Rect = { x: split, y: hy, w: MIN_HIT_REF_PX, h: hz };
  const langBase = tall(lang);
  const langHit: Rect = { ...langBase, w: soundHit.x - langBase.x };
  return {
    start: { painted: start, hit: tall(start) },
    restart: { painted: restart, hit: tall(restart) },
    lang: { painted: lang, hit: langHit },
    sound: { painted: sound, hit: soundHit },
    settings: { painted: settings, hit: settingsHit },
  };
}

export const contains = (r: Rect, x: number, y: number): boolean => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
