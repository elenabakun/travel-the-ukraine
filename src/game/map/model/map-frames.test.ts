import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildRouteMap } from '../../../core/route-map';
import { parseRoute } from '../../../core/route/parse-route';
import type { LayoutProfile } from '../../input/model/layout-profile';
import { interiorLayout } from '../../interior/model/interior-layout';
import { contentBox, WINDOW } from '../../onboard/model/start-layout';
import { fieldPatches } from './field-patches';
import { fitPath, insetsFor, toFrame, type Frame } from './map-fit';
import { cardMapFrame, compactMapFrame, largeMapFrame, placeVillageNames } from './map-frames';
import { MAP_STYLES, PATCH_DEPTH_WIDTHS, PATCH_GAP_WIDTHS, type MapMode } from './map-style';

// The Fit check of spec §6 on the shipped route, in the frames the game ships, both layouts and both languages (AC-01, AC-12).
const parsed = parseRoute('sosonka-hai.json', JSON.parse(readFileSync(join(import.meta.dirname, '../../../content/routes/sosonka-hai.json'), 'utf8')));
if (!parsed.ok) throw new Error(parsed.error);
const map = buildRouteMap(parsed.route);

/** 0.6 em per character for the bold sans-serif of the labels: close to what the canvas measures. */
const measure = (text: string, size: number): number => text.length * size * 0.6;

const frameOf = (profile: LayoutProfile, mode: MapMode): Frame => {
  if (mode === 'compact') return compactMapFrame(interiorLayout(profile).centreScreen);
  if (mode === 'large') return largeMapFrame(WINDOW[profile]);
  return cardMapFrame(contentBox(profile), profile === 'phone');
};

const inside = (p: { x: number; y: number }, f: Frame): boolean =>
  p.x >= f.x - 1e-6 && p.x <= f.x + f.w + 1e-6 && p.y >= f.y - 1e-6 && p.y <= f.y + f.h + 1e-6;

for (const profile of ['desktop', 'phone'] as const) {
  for (const mode of ['compact', 'large', 'card'] as const) {
    describe(`the ${mode} map on ${profile}`, () => {
      const frame = frameOf(profile, mode);
      const style = MAP_STYLES[mode];
      const fit = fitPath(map.path, frame, insetsFor(style, frame));
      const path = map.path.map((p) => toFrame(fit, p));

      for (const lang of ['uk', 'en'] as const) {
        it(`puts the names of the start and the finish villages inside the frame in ${lang}`, () => {
          const { placed } = placeVillageNames(map, path, frame, style, lang, measure);
          const ends = [placed[0]!, placed[placed.length - 1]!];
          // Accepted exception (review F1): the desktop route card is too narrow for the start village's name.
          const acceptedHidden = profile === 'desktop' && mode === 'card';
          ends.forEach((label, i) => {
            if (acceptedHidden && i === 0) return;
            expect(label.visible, `${label.id} is placed`).toBe(true);
            const half = { x: label.w / 2, y: label.h / 2 };
            expect(inside({ x: label.x - half.x, y: label.y - half.y }, frame)).toBe(true);
            expect(inside({ x: label.x + half.x, y: label.y + half.y }, frame)).toBe(true);
          });
        });
      }

      if (style.fieldPatches) {
        it('keeps every field patch inside the frame, not cut off at its edge', () => {
          const patches = fieldPatches(path, map.fields, {
            gap: style.baseWidth * PATCH_GAP_WIDTHS,
            depth: style.baseWidth * PATCH_DEPTH_WIDTHS,
          });
          expect(patches.length).toBeGreaterThan(0);
          for (const patch of patches) for (const p of patch.polygon) expect(inside(p, frame), `(${p.x}, ${p.y})`).toBe(true);
        });
      }
    });
  }
}
