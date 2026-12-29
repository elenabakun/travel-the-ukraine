// The route map in one frame and one of three modes (compact, large, card): navigator SAD §5, §4 choice 6.
// The fixed layers (base line, zone colours, village dots, field patches) are drawn once into a texture;
// the moving part (driven part, marker, labels) is added on top of it by the overlay methods.
// The view only reads the route map and the distance it is given; it never changes game state.

import type { GameObjects, Scene } from 'phaser';
import { pointAtFraction, slice, type Point } from '../../core/polyline';
import type { RouteMap } from '../../core/route-map';
import { UI } from '../ui/palette';
import { fieldPatches } from './model/field-patches';
import { fitPath, insetsFor, toFrame, type Fit, type Frame, type Insets } from './model/map-fit';
import {
  BASE_LINE_COLOUR,
  MAP_STYLES,
  PATCH_ALPHA,
  PATCH_COLOURS,
  VILLAGE_DOT_COLOUR,
  ZONE_COLOURS,
  type MapMode,
  type MapStyle,
} from './model/map-style';

/** The fixed layers are baked at this many texture pixels per reference pixel, so they stay sharp when the canvas is scaled up. */
const BAKE_SCALE = 2;
/** A patch lies this many line widths away from the line and is this many line widths deep. */
const PATCH_GAP_WIDTHS = 1;
const PATCH_DEPTH_WIDTHS = 3.5;
/** A village dot has this many line widths as its radius. */
const VILLAGE_DOT_WIDTHS = 0.9;

let views = 0;

export class RouteMapView {
  readonly frame: Frame;
  readonly style: MapStyle;
  readonly insets: Insets;
  readonly fit: Fit;
  /** The simplified path in scene coordinates, fitted into the frame. */
  readonly path: Point[];
  protected readonly scene: Scene;
  protected readonly map: RouteMap;
  protected readonly depth: number;
  private readonly textureKey: string;
  private readonly image: GameObjects.Image;

  constructor(scene: Scene, frame: Frame, mode: MapMode, map: RouteMap, depth: number) {
    this.scene = scene;
    this.frame = frame;
    this.style = MAP_STYLES[mode];
    this.map = map;
    this.depth = depth;
    this.insets = insetsFor(this.style, frame);
    this.fit = fitPath(map.path, frame, this.insets);
    this.path = map.path.map((p) => toFrame(this.fit, p));
    this.textureKey = `route-map-${mode}-${++views}`;
    this.bake();
    this.image = scene.add
      .image(frame.x, frame.y, this.textureKey)
      .setOrigin(0, 0)
      .setScale(1 / BAKE_SCALE)
      .setDepth(depth);
  }

  /** The scene point at the fraction f (0…1) of the path's own length. */
  pointAt(f: number): Point {
    return pointAtFraction(this.path, f);
  }

  destroy(): void {
    this.image.destroy();
    if (this.scene.textures.exists(this.textureKey)) this.scene.textures.remove(this.textureKey);
  }

  private bake(): void {
    const { frame, style } = this;
    const k = BAKE_SCALE;
    const local = (p: Point): Point => ({ x: (p.x - frame.x) * k, y: (p.y - frame.y) * k });
    const g = this.scene.add.graphics();
    const line = (pts: readonly Point[], width: number, colour: number): void => {
      const q = pts.map(local);
      g.lineStyle(width * k, colour, 1);
      g.beginPath();
      q.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.strokePath();
      // round joins and ends: a disc on every vertex
      g.fillStyle(colour, 1);
      for (const p of q) g.fillCircle(p.x, p.y, (width * k) / 2);
    };

    if (style.fieldPatches) {
      const patches = fieldPatches(this.path, this.map.fields, {
        gap: style.baseWidth * PATCH_GAP_WIDTHS,
        depth: style.baseWidth * PATCH_DEPTH_WIDTHS,
      });
      patches.forEach((patch, i) => {
        g.fillStyle(PATCH_COLOURS[i % PATCH_COLOURS.length]!, PATCH_ALPHA);
        g.beginPath();
        patch.polygon.map(local).forEach((p, j) => (j === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
        g.closePath();
        g.fillPath();
      });
    }

    line(this.path, style.baseWidth, BASE_LINE_COLOUR);
    for (const zone of this.map.zones) line(slice(this.path, zone.f0, zone.f1), style.zoneWidth, ZONE_COLOURS[zone.level]);

    for (const v of this.map.villages) {
      const p = local(pointAtFraction(this.path, v.fMid));
      const r = style.baseWidth * VILLAGE_DOT_WIDTHS * k;
      g.fillStyle(VILLAGE_DOT_COLOUR, 1);
      g.fillCircle(p.x, p.y, r);
      g.lineStyle(1.5 * k, UI.paper, 1);
      g.strokeCircle(p.x, p.y, r);
    }

    g.generateTexture(this.textureKey, Math.ceil(frame.w * k), Math.ceil(frame.h * k));
    g.destroy();
  }
}
