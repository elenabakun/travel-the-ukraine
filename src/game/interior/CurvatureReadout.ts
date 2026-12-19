// TEMPORARY readout of the curvature (screens.md SCR-02, «placement decided here»): a plate on the dark windscreen with a label,
// a centred bar and the signed value. Deleted when the road scene shows the curvature itself.

import type { GameObjects, Scene } from 'phaser';
import { t, type Lang } from '../../content/i18n';
import { hex, UI } from '../ui/palette';
import { DEPTH } from './InteriorView';
import type { Rect } from './model/interior-layout';
import { formatCurvature, readoutBar } from './model/readouts';

export class CurvatureReadout {
  private readonly g: GameObjects.Graphics;
  private readonly label: GameObjects.Text;
  private readonly value: GameObjects.Text;
  private readonly barWidth: number;
  private lastKey = '';

  constructor(scene: Scene, private readonly plate: Rect) {
    const d = DEPTH.readout;
    const style = (size: number, color: number, bold: boolean) => ({
      fontFamily: 'sans-serif',
      fontStyle: bold ? 'bold' : 'normal',
      fontSize: `${size}px`,
      color: hex(color),
    });
    this.barWidth = plate.w - 40;
    this.g = scene.add.graphics().setDepth(d);
    this.label = scene.add.text(plate.x + 14, plate.y + 6, '', style(14, UI.paper, false)).setDepth(d + 1);
    this.value = scene.add.text(plate.x + plate.w - 14, plate.y + 5, '', style(16, UI.paper, true)).setOrigin(1, 0).setDepth(d + 1);
  }

  update(curvature: number, lang: Lang): void {
    const value = formatCurvature(curvature);
    const key = `${value}|${lang}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    const p = this.plate;
    this.label.setText(t(lang, 'hud.turn'));
    this.value.setText(value);
    const g = this.g.clear();
    g.fillStyle(UI.screen, 0.92).fillRoundedRect(p.x, p.y, p.w, p.h, 10);
    g.lineStyle(2, UI.ink, 1).strokeRoundedRect(p.x, p.y, p.w, p.h, 10);
    const bx = p.x + 20;
    const by = p.y + p.h - 18;
    const centre = bx + this.barWidth / 2;
    g.fillStyle(UI.ink, 0.6).fillRect(bx, by, this.barWidth, 8);
    const bar = readoutBar(curvature, this.barWidth);
    if (bar.w > 0) g.fillStyle(UI.accent, 1).fillRect(centre + bar.x, by, bar.w, 8);
    g.fillStyle(UI.paper, 1).fillRect(centre - 1, by - 3, 2, 14);
  }
}
