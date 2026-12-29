// The three views of the route map and what each one draws (navigator SAD §5, §4 choice 6).
// A mode switches features on and off and nothing else, so the three maps cannot drift apart.
// Widths follow prototypes/onboard/bk.js routeMap (compact 5, card 6, large 10); colours come from the palette.

import type { DamageLevel } from '../../../core/road-quality';
import { UI } from '../../ui/palette';

export type MapMode = 'compact' | 'large' | 'card';
export type MarkerKind = 'car' | 'dot' | 'none';

export interface MapStyle {
  mode: MapMode;
  /** Width of the marking-colour base line, in reference pixels. */
  baseWidth: number;
  /** Width of a damage-zone colour drawn over the base line. */
  zoneWidth: number;
  /** Width of the driven part (accent yellow); the full width of the base line. */
  drivenWidth: number;
  fieldPatches: boolean;
  marker: MarkerKind;
  drivenPart: boolean;
  villageNames: boolean;
}

/** A zone colour is drawn thinner than the base line at this share of its width (default value). */
export const ZONE_WIDTH_RATIO = 0.75;

/** The base line is the marking colour. */
export const BASE_LINE_COLOUR = UI.marking;
/** Village dots: the roof red of the palette's buildings group. */
export const VILLAGE_DOT_COLOUR = 0xbf0000;
/** Field patches alternate between these two (the palette's foliage and wheat). */
export const PATCH_COLOURS: readonly number[] = [0x63b567, 0xffd82b];
/** A field patch lies this many line widths away from the line and is this many line widths deep. */
export const PATCH_GAP_WIDTHS = 1;
export const PATCH_DEPTH_WIDTHS = 3.5;
/** A village dot has this many line widths as its radius. */
export const VILLAGE_DOT_WIDTHS = 0.9;
/** Opacity of a field patch, so the patches sit behind the line without competing with the road colours. */
export const PATCH_ALPHA = 0.45;

export const ZONE_COLOURS: Record<DamageLevel, number> = {
  good: UI.ok,
  average: UI.accent,
  terrible: UI.danger,
};

function style(mode: MapMode, baseWidth: number, features: Pick<MapStyle, 'fieldPatches' | 'marker' | 'drivenPart'>): MapStyle {
  return {
    mode,
    baseWidth,
    zoneWidth: baseWidth * ZONE_WIDTH_RATIO,
    drivenWidth: baseWidth,
    villageNames: true,
    ...features,
  };
}

export const MAP_STYLES: Record<MapMode, MapStyle> = {
  compact: style('compact', 5, { fieldPatches: false, marker: 'car', drivenPart: true }),
  large: style('large', 10, { fieldPatches: true, marker: 'dot', drivenPart: true }),
  card: style('card', 6, { fieldPatches: true, marker: 'none', drivenPart: false }),
};
