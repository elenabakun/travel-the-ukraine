// The instrument screen's content: the lit speed arc and the rounded number on the left, the condition on the right
// (docs/interior-ui.md §5.1, §5.2). The lit arc is made of the painted `gauge-arc-green`, `-yellow` and `-red` sprites, each
// drawn through a sector of its own band (green to 96, yellow to 128, red above) up to the speed, onto one canvas texture.
// Condition is fixed at 100% in this step (the car cannot be hurt yet).

import type { GameObjects, Scene } from 'phaser';
import { t, type Lang } from '../../content/i18n';
import { hex, UI } from '../ui/palette';
import { DEPTH } from './InteriorView';
import { CONDITION_PERCENT, arcBands, arcSpriteKey, displaySpeed, wedgePoints } from './model/gauge-geometry';
import type { Rect } from './model/interior-layout';

/** The painted arc sprites are 150×150; the sector reaches past their stroke (centre at radius 62, about 14 px thick). */
const WEDGE_RADIUS = 80;
const SPRITE_SIZE = 150;
const SPRITE_CENTRE = SPRITE_SIZE / 2;
const LIT_TEXTURE = 'gauge-arc-lit';
/** The middle of the painted arc's stroke, in the sprite's pixels. */
const ARC_STROKE_RADIUS = 62;

export class Gauges {
  private readonly lit: GameObjects.Image;
  private readonly canvas: Phaser.Textures.CanvasTexture;
  private readonly scene: Scene;
  private readonly speedText: GameObjects.Text;
  private readonly speedLabel: GameObjects.Text;
  private readonly condText: GameObjects.Text;
  private readonly condLabel: GameObjects.Text;
  private readonly cx: number;
  private readonly cy: number;
  private readonly sc: number;
  private readonly gameW: number;
  private lastSpeed = -1;
  private lastLang: Lang | null = null;

  constructor(scene: Scene, cluster: Rect) {
    this.scene = scene;
    const sc = cluster.w / 420;
    this.sc = sc;
    this.gameW = scene.scale.width;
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
    // The lit arc is redrawn onto this canvas when the shown number changes: each band sprite through the sector of its own band.
    if (scene.textures.exists(LIT_TEXTURE)) scene.textures.remove(LIT_TEXTURE);
    this.canvas = scene.textures.createCanvas(LIT_TEXTURE, SPRITE_SIZE, SPRITE_SIZE) as Phaser.Textures.CanvasTexture;
    this.lit = scene.add.image(this.cx, this.cy, LIT_TEXTURE).setScale(sc).setDepth(d).setVisible(false);
    this.speedText = text(this.cx, this.cy - 6 * sc, 46, UI.paper, true);
    this.speedLabel = text(this.cx, this.cy + 44 * sc, 14, UI.paper, false);
    this.condText = text(condX, this.cy - 6 * sc, 32, UI.paper, true);
    this.condLabel = text(condX, this.cy + 44 * sc, 14, UI.paper, false);
  }

  /** Where the arc is drawn, for the scripted browser run (`?probe=1`); read-only. Game pixels: the centre and the radius of the arc's stroke. */
  probe(): { arc: { x: number; y: number; r: number; gameW: number } } {
    return { arc: { x: this.cx, y: this.cy, r: ARC_STROKE_RADIUS * this.sc, gameW: this.gameW } };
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
    const bands = arcBands(shown);
    const ctx = this.canvas.getContext();
    ctx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    this.lit.setVisible(bands.length > 0);
    for (const band of bands) {
      const image = this.scene.textures.get(arcSpriteKey(band.colour)).getSourceImage() as CanvasImageSource;
      ctx.save();
      ctx.beginPath();
      wedgePoints(SPRITE_CENTRE, SPRITE_CENTRE, WEDGE_RADIUS, band.from, band.to).forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(image, 0, 0);
      ctx.restore();
    }
    this.canvas.refresh();
  }
}
