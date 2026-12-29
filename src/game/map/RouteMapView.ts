// The route map in one frame and one of three modes (compact, large, card): navigator SAD §5, §4 choice 6.
// The fixed layers (base line, zone colours, village dots, field patches) are drawn once into a texture;
// the moving part (driven part, marker, labels) is added on top of it by the overlay methods.
// The view only reads the route map and the distance it is given; it never changes game state.

import type { GameObjects, Scene } from 'phaser';
import { t, type Lang } from '../../content/i18n';
import { clamp } from '../../core/math';
import { bounds as pathBounds0, pointAtFraction, slice, type Point } from '../../core/polyline';
import type { RouteMap } from '../../core/route-map';
import { hex, UI } from '../ui/palette';
import { needsRedraw } from './model/driven-overlay';
import { fieldPatches } from './model/field-patches';
import { endLabelSize, fitPath, insetsFor, LABEL_LIFT, markerRadius, toFrame, type Fit, type Frame, type Insets } from './model/map-fit';
import { placeLabels, type LabelRequest } from './model/map-labels';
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

/** The village names are this share of the frame height, kept between 12 and 22 reference pixels. */
const NAME_SIZE_SHARE = 0.14;
const NAME_MIN = 12;
const NAME_MAX = 22;
/** A label may be this share of the frame width at the widest (a longer name is cut with «…»). */
const LABEL_ROOM_SHARE = 0.22;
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
  private readonly image: GameObjects.Image;
  private readonly overlay: GameObjects.Graphics;
  private readonly car: GameObjects.Image | null;
  private labels: GameObjects.Text[] = [];
  private lastEnd: Point | null = null;
  private lastLang: Lang | null = null;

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
    this.bake();
    this.image = this.join(scene.add.image(frame.x, frame.y, this.textureKey).setOrigin(0, 0).setScale(1 / BAKE_SCALE).setDepth(depth));
    this.overlay = this.join(scene.add.graphics().setDepth(depth + 1));
    this.car = this.style.marker === 'car' ? this.join(scene.add.image(0, 0, 'map-car').setDepth(depth + 3).setVisible(false)) : null;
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
    if (this.style.drivenPart) {
      const pts = slice(this.path, 0, fraction);
      g.lineStyle(this.style.drivenWidth, UI.accent, 1);
      g.beginPath();
      pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.strokePath();
      g.fillStyle(UI.accent, 1);
      for (const p of pts) g.fillCircle(p.x, p.y, this.style.drivenWidth / 2);
    }
    if (this.style.marker === 'dot') {
      const r = markerRadius(this.style);
      g.fillStyle(UI.danger, 1);
      g.fillCircle(end.x, end.y, r);
      g.lineStyle(3, UI.paper, 1);
      g.strokeCircle(end.x, end.y, r);
    }
    this.car?.setPosition(end.x, end.y).setVisible(true);
  }

  private placeLabels(lang: Lang): void {
    for (const label of this.labels) label.destroy();
    this.labels = [];
    const { style, frame } = this;
    if (!style.endLabels && !style.villageNames) return;
    const endSize = endLabelSize(frame);
    const nameSize = clamp(frame.h * NAME_SIZE_SHARE, NAME_MIN, NAME_MAX);
    const requests: LabelRequest[] = [];
    if (style.endLabels) {
      requests.push({ id: 'A', text: t(lang, 'hud.routeFrom'), at: this.pointAt(0), kind: 'end', size: endSize });
      requests.push({ id: 'B', text: t(lang, 'hud.routeTo'), at: this.pointAt(1), kind: 'end', size: endSize });
    }
    if (style.villageNames) {
      this.map.villages.forEach((v, i) => {
        requests.push({ id: `v${i}`, text: lang === 'uk' ? v.uk : v.en, at: this.pointAt(v.fMid), kind: 'village', size: nameSize });
      });
    }
    const placed = placeLabels(requests, this.path, {
      frame,
      measure: measureText,
      roomWidth: frame.w * LABEL_ROOM_SHARE,
      lift: Math.max(style.baseWidth * VILLAGE_DOT_WIDTHS + 2, endSize * (LABEL_LIFT - 1)),
      clearance: style.baseWidth / 2,
    });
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
          .setDepth(this.depth + 2)),
      );
    });
  }

  /**
   * What the view draws, for the scripted browser run (`?probe=1`); read-only. `sig` is the path in the path's own proportions,
   * so two views of one route give the same text whatever their size; `end` is the driven end last drawn, `warningText` is not here.
   */
  probe(): { sig: string; bounds: { minX: number; maxX: number; minY: number; maxY: number }; end: Point | null } {
    const b = pathBounds(this.path);
    const unit = b.maxX - b.minX > 0 ? b.maxX - b.minX : b.maxY - b.minY || 1;
    const sig = this.path.map((p) => `${((p.x - b.minX) / unit).toFixed(3)},${((p.y - b.minY) / unit).toFixed(3)}`).join(';');
    return { sig, bounds: b, end: this.lastEnd };
  }

  private join<T extends GameObjects.GameObject>(obj: T): T {
    this.container?.add(obj);
    return obj;
  }

  /** The scene point at the fraction f (0…1) of the path's own length. */
  pointAt(f: number): Point {
    return pointAtFraction(this.path, f);
  }

  destroy(): void {
    this.image.destroy();
    this.overlay.destroy();
    this.car?.destroy();
    for (const label of this.labels) label.destroy();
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
