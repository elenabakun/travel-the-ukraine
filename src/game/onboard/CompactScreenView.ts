// The on-board computer in its dashboard place: run time, best time, an empty map panel, the music strip place and the gear
// (docs/interior-ui.md §5.3, screens.md SCR-02). It only reads what it is given.

import type { GameObjects, Scene } from 'phaser';
import { formatBestTime } from '../../core/best-time';
import type { RouteMap } from '../../core/route-map';
import { RouteMapView } from '../map/RouteMapView';
import { compactMapFrame } from '../map/model/map-frames';
import { t, type Lang } from '../../content/i18n';
import { DEPTH } from '../interior/InteriorView';
import type { Rect } from '../interior/model/interior-layout';
import { formatRunTime } from '../interior/model/readouts';
import { drawIcon } from '../ui/icons';
import { hex, UI } from '../ui/palette';
import { dashedRect, musicStripLayout } from './model/music-strip';

export interface CompactFrame {
  lang: Lang;
  runSeconds: number;
  /** Saved best time in seconds, null before a first finish. */
  bestSeconds: number | null;
  /** Metres driven along the route. */
  distance: number;
  /** Metres to the next terrible stretch, rounded by the navigator rules; null when there is no warning. */
  warning: number | null;
}

/** Where the map and its warning line lie inside the painted map panel, as shares of the compact screen. */
const WARNING_ROW = { x: 0.1, y: 0.27, w: 0.8, h: 0.1 };

export class CompactScreenView {
  private readonly time: GameObjects.Text;
  private readonly best: GameObjects.Text;
  private readonly slot: GameObjects.Text;
  private readonly warning: GameObjects.Text;
  private readonly mapView: RouteMapView | null;
  private lastKey = '';
  private lastLang: Lang | null = null;

  /** `onTap` is called when the computer or its gear is pressed; the phase machine decides whether that pauses. */
  constructor(scene: Scene, place: Rect, map: RouteMap | null, onTap: () => void) {
    const { x, y, w, h } = place;
    const pad = Math.round(w * 0.06);
    const font = (size: number, color: number, bold = false) => ({
      fontFamily: 'sans-serif',
      fontStyle: bold ? 'bold' : 'normal',
      fontSize: `${size}px`,
      color: hex(color),
    });
    const size = Math.round(h * 0.12);
    this.time = scene.add.text(x + pad, y + h * 0.1, '', font(size, UI.paper, true)).setOrigin(0, 0).setDepth(DEPTH.content);
    this.best = scene.add.text(x + w - pad, y + h * 0.1, '', font(size, UI.accent, true)).setOrigin(1, 0).setDepth(DEPTH.content);

    // The map panel is empty: the painted green panel without a route (the route is drawn by a later step).
    const mapScale = Math.min(1, (w - 2 * pad) / 340);
    const mapY = y + h * 0.5;
    scene.add.image(x + w / 2, mapY, 'centre-screen-map').setScale(mapScale).setDepth(DEPTH.content);

    // The route map over the painted panel, with the warning line above it; no map when the route could not be loaded.
    const at = (r: { x: number; y: number; w: number; h: number }) => ({ x: x + w * r.x, y: y + h * r.y, w: w * r.w, h: h * r.h });
    this.mapView = map === null ? null : new RouteMapView(scene, compactMapFrame({ x, y, w, h }), 'compact', map, DEPTH.content);
    const row = at(WARNING_ROW);
    this.warning = scene.add
      .text(row.x + row.w / 2, row.y + row.h / 2, '', font(Math.round(h * 0.085), UI.accent, true))
      .setOrigin(0.5, 0.5)
      .setDepth(DEPTH.content + 2);

    // The bottom row: the music strip (a dashed frame, a note and a muted line; it does nothing) and the gear.
    const g = scene.add.graphics().setDepth(DEPTH.content);
    const music = musicStripLayout(place);
    g.lineStyle(2, UI.paper, 0.4);
    for (const [x1, y1, x2, y2] of dashedRect(music.frame, music.frame.h * 0.35, music.frame.h * 0.25)) g.lineBetween(x1, y1, x2, y2);
    drawIcon(g, 'note', music.icon.cx, music.icon.cy, music.icon.size, UI.paper, 0.55);
    this.slot = scene.add.text(music.textX, music.textY, '', font(music.fontSize, UI.paper)).setOrigin(0, 0.5).setAlpha(0.55).setDepth(DEPTH.content);
    drawIcon(g, 'gear', x + w - pad - h * 0.07, music.frame.y + music.frame.h / 2, h * 0.16, UI.paper, 0.9);

    scene.add
      .zone(x, y, w, h)
      .setOrigin(0, 0)
      .setDepth(DEPTH.content + 1)
      .setInteractive()
      .on('pointerdown', () => onTap());
  }

  /** What the compact map and its warning line show, for the scripted browser run (`?probe=1`); read-only. */
  probe(): { compactMap: ReturnType<RouteMapView['probe']> | null; warningText: string } {
    return { compactMap: this.mapView?.probe() ?? null, warningText: this.warning.text };
  }

  update(f: CompactFrame): void {
    if (f.lang !== this.lastLang) {
      this.lastLang = f.lang;
      this.slot.setText(t(f.lang, 'music.slot'));
    }
    this.mapView?.update({ distance: f.distance, lang: f.lang });
    const warning = f.warning === null ? '' : t(f.lang, 'nav.warnBad', { m: f.warning });
    if (warning !== this.warning.text) this.warning.setText(warning);
    const time = formatRunTime(f.runSeconds);
    const best = `${t(f.lang, 'hud.best')} ${formatBestTime(f.bestSeconds)}`;
    const key = `${time}|${best}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    this.time.setText(time);
    this.best.setText(best);
  }
}
