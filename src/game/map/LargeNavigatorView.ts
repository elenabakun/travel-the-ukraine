// The large navigator: the big map on the left (62% of the width), the «Попереду» rows and the legend on the right
// (docs/onboard-computer.md §6.5; navigator spec AC-08, AC-09, AC-11). It is a piece the on-board computer's window
// hosts on its Navigator tab; it has no tab bar and no window of its own, and only reads what it is given.

import type { GameObjects, Scene } from 'phaser';
import { t, type Lang } from '../../content/i18n';
import { aheadRows } from '../../core/navigator';
import type { RouteMap } from '../../core/route-map';
import type { Route } from '../../core/route/route';
import { drawIcon } from '../ui/icons';
import { hex, UI } from '../ui/palette';
import { RouteMapView } from './RouteMapView';
import { aheadRowTexts, LEGEND_ROWS, type AheadRowText } from './model/ahead-texts';
import type { Frame } from './model/map-fit';
import { largeMapFrame } from './model/map-frames';
import { VILLAGE_DOT_COLOUR, ZONE_COLOURS } from './model/map-style';

/** Shares of the frame, after prototypes/onboard/bk.js (the expanded Navigator tab). */
const COLUMN = { x: 0.69, w: 0.28 };
const AHEAD_ROWS_AT = { first: 0.18, step: 0.14 };
const LEGEND_AT = { heading: 0.66, first: 0.73, step: 0.06 };
const MAX_ROWS = 3;
const FONT = 'sans-serif';

const ROW_ICON = { broken: 'warn', village: 'pin', finish: 'flag' } as const;

interface RowTexts {
  distance: GameObjects.Text;
  caption: GameObjects.Text;
}

export class LargeNavigatorView {
  private readonly mapView: RouteMapView;
  private readonly frame: Frame;
  private readonly stretches;
  private readonly finish: { uk: string; en: string };
  private readonly icons: GameObjects.Graphics;
  private readonly headingAhead: GameObjects.Text;
  private readonly headingLegend: GameObjects.Text;
  private readonly rowTexts: RowTexts[] = [];
  private readonly legendTexts: GameObjects.Text[] = [];
  private lastKey = '';

  constructor(
    scene: Scene,
    frame: Frame,
    map: RouteMap,
    private readonly route: Pick<Route, 'lengthMetres' | 'settlements'>,
    depth: number,
  ) {
    this.frame = frame;
    this.stretches = map.terrible; // found once with the map (SAD §4 choice 4)
    const last = route.settlements[route.settlements.length - 1];
    this.finish = { uk: last?.uk ?? '', en: last?.en ?? '' };
    const { x, y, w, h } = frame;
    this.mapView = new RouteMapView(
      scene,
      largeMapFrame(frame),
      'large',
      map,
      depth,
    );
    this.icons = scene.add.graphics().setDepth(depth + 1);
    const text = (size: number, color: number, bold: boolean, alpha = 1): GameObjects.Text =>
      scene.add
        .text(0, 0, '', { fontFamily: FONT, fontStyle: bold ? 'bold' : 'normal', fontSize: `${Math.round(size)}px`, color: hex(color) })
        .setAlpha(alpha)
        .setDepth(depth + 1);
    this.headingAhead = text(h * 0.06, UI.accent, true).setOrigin(0, 0.5).setPosition(x + w * COLUMN.x, y + h * 0.07);
    for (let i = 0; i < MAX_ROWS; i++) {
      const rowY = y + h * (AHEAD_ROWS_AT.first + i * AHEAD_ROWS_AT.step);
      this.rowTexts.push({
        distance: text(h * 0.05, UI.paper, true).setOrigin(0, 0.5).setPosition(x + w * COLUMN.x + h * 0.1, rowY - h * 0.02),
        caption: text(h * 0.036, UI.paper, false, 0.7).setOrigin(0, 0.5).setPosition(x + w * COLUMN.x + h * 0.1, rowY + h * 0.035),
      });
    }
    this.headingLegend = text(h * 0.05, UI.accent, true).setOrigin(0, 0.5).setPosition(x + w * COLUMN.x, y + h * LEGEND_AT.heading);
    for (let i = 0; i < LEGEND_ROWS.length; i++) {
      this.legendTexts.push(
        text(h * 0.034, UI.paper, false)
          .setOrigin(0, 0.5)
          .setPosition(x + w * COLUMN.x + h * 0.11, y + h * (LEGEND_AT.first + i * LEGEND_AT.step)),
      );
    }
  }

  /** The rows and the legend follow the distance and the language; the map's shape and colours do not. */
  update(u: { distance: number; lang: Lang }): void {
    this.mapView.update(u);
    const rows = aheadRows(this.route, this.stretches, u.distance).slice(0, MAX_ROWS);
    const texts = aheadRowTexts(rows, u.lang, this.finish);
    const key = `${u.lang}|${texts.map((r) => `${r.kind}:${r.distance}:${r.caption}`).join('|')}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    this.drawRows(texts, u.lang);
  }

  /** What the large map shows now, for the scripted browser run (`?probe=1`); read-only. */
  probe(): { map: ReturnType<RouteMapView['probe']>; headings: string[]; rows: string[][]; legend: string[] } {
    const shown = (o: GameObjects.Text): boolean => o.visible;
    return {
      map: this.mapView.probe(),
      headings: [this.headingAhead.text, this.headingLegend.text],
      rows: this.rowTexts.filter((r) => shown(r.distance)).map((r) => [r.distance.text, r.caption.text]),
      legend: this.legendTexts.map((l) => l.text),
    };
  }

  destroy(): void {
    this.mapView.destroy();
    this.icons.destroy();
    for (const o of [this.headingAhead, this.headingLegend, ...this.legendTexts]) o.destroy();
    for (const r of this.rowTexts) {
      r.distance.destroy();
      r.caption.destroy();
    }
  }

  private drawRows(rows: readonly AheadRowText[], lang: Lang): void {
    const { x, y, w, h } = this.frame;
    const g = this.icons;
    g.clear();
    this.headingAhead.setText(t(lang, 'nav.ahead'));
    this.headingLegend.setText(t(lang, 'nav.legend'));
    const room = w * COLUMN.w - h * 0.1;
    this.rowTexts.forEach((slot, i) => {
      const row = rows[i];
      const visible = row !== undefined;
      slot.distance.setVisible(visible);
      slot.caption.setVisible(visible);
      if (row === undefined) return;
      slot.distance.setText(row.distance);
      slot.caption.setText(row.caption);
      for (const text of [slot.distance, slot.caption]) text.setScale(text.width > room ? room / text.width : 1);
      const rowY = y + h * (AHEAD_ROWS_AT.first + i * AHEAD_ROWS_AT.step);
      drawIcon(g, ROW_ICON[row.kind], x + w * COLUMN.x + h * 0.04, rowY, h * 0.075, row.kind === 'village' ? VILLAGE_DOT_COLOUR : UI.paper, 1, UI.screen);
    });
    LEGEND_ROWS.forEach((row, i) => {
      const ly = y + h * (LEGEND_AT.first + i * LEGEND_AT.step);
      g.lineStyle(8, ZONE_COLOURS[row.level], 1);
      g.lineBetween(x + w * COLUMN.x, ly, x + w * COLUMN.x + h * 0.08, ly);
      this.legendTexts[i]!.setText(t(lang, row.key));
    });
  }
}
