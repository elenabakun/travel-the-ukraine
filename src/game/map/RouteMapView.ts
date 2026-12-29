// The route map in one frame and one of three modes (compact, large, card): navigator SAD §5, §4 choice 6.
// The fixed layers (base line, zone colours, village dots, field patches) are drawn once into a texture;
// the moving part (driven part, marker, labels) is added on top of it by the overlay methods.
// The view only reads the route map and the distance it is given; it never changes game state.

import type { GameObjects, Scene } from 'phaser';
import type { Lang } from '../../content/i18n';
import { clamp } from '../../core/math';
import { bounds as pathBounds0, pointAtFraction, slice, type Point } from '../../core/polyline';
import type { RouteMap } from '../../core/route-map';
import { hex, UI } from '../ui/palette';
import { needsRedraw } from './model/driven-overlay';
import { fieldPatches } from './model/field-patches';
import { LAYER } from './model/map-layers';
import { fitPath, insetsFor, markerRadius, toFrame, type Fit, type Frame, type Insets } from './model/map-fit';
import { placeVillageNames } from './model/map-frames';
import {
  BASE_LINE_COLOUR,
  MAP_STYLES,
  PATCH_ALPHA,
  PATCH_COLOURS,
  PATCH_DEPTH_WIDTHS,
  PATCH_GAP_WIDTHS,
  VILLAGE_DOT_WIDTHS,
  VILLAGE_DOT_COLOUR,
  ZONE_COLOURS,
  type MapMode,
  type MapStyle,
} from './model/map-style';

/** The fixed layers are baked at this many texture pixels per reference pixel, so they stay sharp when the canvas is scaled up. */
const BAKE_SCALE = 2;
const FONT = 'sans-serif';

const pathBounds = (path: readonly Point[]): { minX: number; maxX: number; minY: number; maxY: number } => {
  const { minX, maxX, minY, maxY } = pathBounds0(path);
  return { minX, maxX, minY, maxY };
};

let views = 0;

/** What the view needs to draw the moving part: the distance driven and the language. */
export interface MapUpdate {
  /** Metres along the route from the start. */
  distance: number;
  lang: Lang;
}

let measureContext: CanvasRenderingContext2D | null = null;
function measureText(text: string, size: number): number {
  measureContext ??= document.createElement('canvas').getContext('2d');
  if (measureContext === null) return text.length * size * 0.6;
  measureContext.font = `bold ${size}px ${FONT}`;
  return measureContext.measureText(text).width;
}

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
  private readonly container: GameObjects.Container | null;
  private readonly textureKey: string;
  private readonly dotsKey: string;
  private readonly image: GameObjects.Image;
  private readonly dots: GameObjects.Image;
  private readonly overlay: GameObjects.Graphics;
  private readonly markerDot: GameObjects.Graphics;
  private readonly car: GameObjects.Image | null;
  private labels: GameObjects.Text[] = [];
  private lastEnd: Point | null = null;
  private lastLang: Lang | null = null;
  /** How many field patches the baked texture holds. */
  private patchCount = 0;

  /**
   * `container` is given when the map is part of a window that moves as one: the frame is then in the container's own
   * coordinates and every object of the view joins the container (the draw order is the order of creation).
   */
  constructor(scene: Scene, frame: Frame, mode: MapMode, map: RouteMap, depth: number, container?: GameObjects.Container) {
    this.scene = scene;
    this.container = container ?? null;
    this.frame = frame;
    this.style = MAP_STYLES[mode];
    this.map = map;
    this.depth = depth;
    this.insets = insetsFor(this.style, frame);
    this.fit = fitPath(map.path, frame, this.insets);
    this.path = map.path.map((p) => toFrame(this.fit, p));
    this.textureKey = `route-map-${mode}-${++views}`;
    this.dotsKey = `${this.textureKey}-dots`;
    this.bake();
    const baked = (key: string, layer: number): GameObjects.Image =>
      this.join(scene.add.image(frame.x, frame.y, key).setOrigin(0, 0).setScale(1 / BAKE_SCALE).setDepth(depth + layer));
    this.image = baked(this.textureKey, LAYER.base);
    this.overlay = this.join(scene.add.graphics().setDepth(depth + LAYER.driven));
    this.dots = baked(this.dotsKey, LAYER.villages);
    this.markerDot = this.join(scene.add.graphics().setDepth(depth + LAYER.marker));
    this.car = this.style.marker === 'car' ? this.join(scene.add.image(0, 0, 'map-car').setDepth(depth + LAYER.marker).setVisible(false)) : null;
  }

  /**
   * Draws the moving part: the driven part and the marker (only when the driven end has moved by 1 px or more)
   * and the labels (only when the language changes). The shape and the colours never depend on the language.
   */
  update(u: MapUpdate): void {
    if (u.lang !== this.lastLang) {
      this.lastLang = u.lang;
      this.placeLabels(u.lang);
    }
    if (!this.style.drivenPart && this.style.marker === 'none') return;
    const fraction = this.map.lengthMetres > 0 ? clamp(u.distance / this.map.lengthMetres, 0, 1) : 0;
    const end = this.pointAt(fraction);
    if (!needsRedraw(this.lastEnd, end)) return;
    this.lastEnd = end;
    const g = this.overlay;
    g.clear();
    this.markerDot.clear();
    if (this.style.drivenPart) {
      const pts = slice(this.path, 0, fraction, this.map.lengths);
      g.lineStyle(this.style.drivenWidth, UI.accent, 1);
      g.beginPath();
      pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.strokePath();
      g.fillStyle(UI.accent, 1);
      for (const p of pts) g.fillCircle(p.x, p.y, this.style.drivenWidth / 2);
    }
    if (this.style.marker === 'dot') {
      const r = markerRadius(this.style);
      this.markerDot.fillStyle(UI.danger, 1);
      this.markerDot.fillCircle(end.x, end.y, r);
      this.markerDot.lineStyle(3, UI.paper, 1);
      this.markerDot.strokeCircle(end.x, end.y, r);
    }
    this.car?.setPosition(end.x, end.y).setVisible(true);
  }

  private placeLabels(lang: Lang): void {
    for (const label of this.labels) label.destroy();
    this.labels = [];
    const { style, frame } = this;
    if (!style.villageNames) return;
    const { requests, placed } = placeVillageNames(this.map, this.path, frame, style, lang, measureText);
    placed.forEach((label, i) => {
      if (!label.visible) return;
      const req = requests[i]!;
      this.labels.push(
        this.join(this.scene.add
          .text(label.x, label.y, label.text, {
            fontFamily: FONT,
            fontStyle: 'bold',
            fontSize: `${req.size}px`,
            color: hex(UI.paper),
          })
          .setOrigin(0.5, 0.5)
          .setDepth(this.depth + LAYER.labels)),
      );
    });
  }

  /**
   * What the view draws, for the scripted browser run (`?probe=1`); read-only. `sig` is the path in the path's own proportions,
   * so two views of one route give the same text whatever their size; `end` is the driven end last drawn, `warningText` is not here.
   */
  probe(): {
    sig: string;
    bounds: { minX: number; maxX: number; minY: number; maxY: number };
    end: Point | null;
    /** The depth of each layer: the base line, the driven part, the village dots and the marker, bottom to top. */
    depths: { base: number; driven: number; villages: number; marker: number };
    /** The names placed now, by text. */
    labels: string[];
    /** What the baked layers hold: the road colour and width of each zone, and the number of field patches. */
    drawn: { zones: { level: string; colour: number; width: number }[]; patches: number };
  } {
    const b = pathBounds(this.path);
    const unit = b.maxX - b.minX > 0 ? b.maxX - b.minX : b.maxY - b.minY || 1;
    const sig = this.path.map((p) => `${((p.x - b.minX) / unit).toFixed(3)},${((p.y - b.minY) / unit).toFixed(3)}`).join(';');
    const depths = { base: this.image.depth, driven: this.overlay.depth, villages: this.dots.depth, marker: this.markerDot.depth };
    const zones = this.map.zones.map((z) => ({ level: z.level, colour: ZONE_COLOURS[z.level], width: this.style.zoneWidth }));
    return { sig, bounds: b, end: this.lastEnd, depths, labels: this.labels.map((l) => l.text), drawn: { zones, patches: this.patchCount } };
  }

  private join<T extends GameObjects.GameObject>(obj: T): T {
    this.container?.add(obj);
    return obj;
  }

  /** The scene point at the fraction f (0…1) of the path's own length. */
  pointAt(f: number): Point {
    // the map's lengths fit this path: the frame fit only moves and scales it, so the ratios are the same
    return pointAtFraction(this.path, f, this.map.lengths);
  }

  destroy(): void {
    this.image.destroy();
    this.dots.destroy();
    this.overlay.destroy();
    this.markerDot.destroy();
    this.car?.destroy();
    for (const label of this.labels) label.destroy();
    for (const key of [this.textureKey, this.dotsKey]) if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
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
      this.patchCount = patches.length;
      patches.forEach((patch, i) => {
        g.fillStyle(PATCH_COLOURS[i % PATCH_COLOURS.length]!, PATCH_ALPHA);
        g.beginPath();
        patch.polygon.map(local).forEach((p, j) => (j === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
        g.closePath();
        g.fillPath();
      });
    }

    line(this.path, style.baseWidth, BASE_LINE_COLOUR);
    for (const zone of this.map.zones) line(slice(this.path, zone.f0, zone.f1, this.map.lengths), style.zoneWidth, ZONE_COLOURS[zone.level]);

    g.generateTexture(this.textureKey, Math.ceil(frame.w * k), Math.ceil(frame.h * k));
    g.destroy();

    // The village dots are a layer of their own, over the driven part.
    const d = this.scene.add.graphics();
    for (const v of this.map.villages) {
      const p = local(pointAtFraction(this.path, v.fMid, this.map.lengths));
      const r = style.baseWidth * VILLAGE_DOT_WIDTHS * k;
      d.fillStyle(VILLAGE_DOT_COLOUR, 1);
      d.fillCircle(p.x, p.y, r);
      d.lineStyle(1.5 * k, UI.paper, 1);
      d.strokeCircle(p.x, p.y, r);
    }

    d.generateTexture(this.dotsKey, Math.ceil(frame.w * k), Math.ceil(frame.h * k));
    d.destroy();
  }
}
