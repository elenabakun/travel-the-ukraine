// The instrument screen's content: the lit speed arc and the rounded number on the left, the condition on the right
// (docs/interior-ui.md §5.1, §5.2). The lit arc is the painted `gauge-arc-speed` sprite (green, yellow, red along the sweep),
// shown up to the speed through an angular mask.
// Condition is fixed at 100% in this step (the car cannot be hurt yet).

import { Math as PMath, type GameObjects, type Scene } from 'phaser';
import { t, type Lang } from '../../content/i18n';
import { hex, UI } from '../ui/palette';
import { DEPTH } from './InteriorView';
import { displaySpeed, litWedge } from './model/gauge-geometry';
import type { Rect } from './model/interior-layout';

/** The car's condition in this step: it cannot be hurt yet. */
const CONDITION_PERCENT = 100;
/** The painted arc sprite is 150×150; the mask wedge reaches past its stroke (centre at radius 62, about 14 px thick). */
const WEDGE_RADIUS = 80;
/** The mask is drawn in the sprite's own pixels: its centre. */
const SPRITE_CENTRE = 75;

export class Gauges {
  private readonly lit: GameObjects.Image;
  private readonly wedge: GameObjects.Graphics;
  private readonly speedText: GameObjects.Text;
  private readonly speedLabel: GameObjects.Text;
  private readonly condText: GameObjects.Text;
  private readonly condLabel: GameObjects.Text;
  private readonly sc: number;
  private readonly cx: number;
  private readonly cy: number;
  private lastSpeed = -1;
  private lastLang: Lang | null = null;

  constructor(scene: Scene, cluster: Rect) {
    const sc = (this.sc = cluster.w / 420);
    this.cy = cluster.y + cluster.h / 2;
    this.cx = cluster.x + cluster.w * 0.27;
    const condX = cluster.x + cluster.w * 0.73;
    const d = DEPTH.content;
    const text = (x: number, y: number, size: number, color: number, bold: boolean): GameObjects.Text =>
      scene.add
        .text(x, y, '', { fontFamily: 'sans-serif', fontStyle: bold ? 'bold' : 'normal', fontSize: `${Math.round(size * sc)}px`, color: hex(color) })
        .setOrigin(0.5, 0.5)
        .setDepth(d + 1);

    scene.add.image(this.cx, this.cy, 'gauge-arc-track').setScale(sc).setDepth(d);
    scene.add.image(condX, this.cy, 'gauge-arc-green').setScale(sc).setDepth(d);
    this.lit = scene.add.image(this.cx, this.cy, 'gauge-arc-speed').setScale(sc).setDepth(d).setVisible(false);
    // Phaser 4 masks through a filter: the wedge is drawn in the sprite's own pixels and is not itself shown.
    this.wedge = scene.add.graphics().setVisible(false);
    this.lit.enableFilters();
    this.lit.filters?.internal.addMask(this.wedge, false, undefined, 'local');
    this.speedText = text(this.cx, this.cy - 6 * sc, 46, UI.paper, true);
    this.speedLabel = text(this.cx, this.cy + 44 * sc, 14, UI.paper, false);
    this.condText = text(condX, this.cy - 6 * sc, 32, UI.paper, true);
    this.condLabel = text(condX, this.cy + 44 * sc, 14, UI.paper, false);
  }

  update(speed: number, lang: Lang): void {
    const shown = displaySpeed(speed);
    if (shown !== this.lastSpeed) {
      this.lastSpeed = shown;
      this.speedText.setText(String(shown));
      this.drawArc(shown);
    }
    if (lang !== this.lastLang) {
      this.lastLang = lang;
      this.speedLabel.setText(t(lang, 'hud.speedUnit'));
      this.condLabel.setText(t(lang, 'hud.condition'));
      this.condText.setText(`${CONDITION_PERCENT}%`);
    }
  }

  private drawArc(shown: number): void {
    const points = litWedge(SPRITE_CENTRE, SPRITE_CENTRE, WEDGE_RADIUS, shown);
    this.wedge.clear();
    this.lit.setVisible(points.length > 0);
    if (points.length === 0) return;
    this.wedge.fillStyle(0xffffff, 1).fillPoints(points.map((p) => new PMath.Vector2(p.x, p.y)), true);
  }
}
