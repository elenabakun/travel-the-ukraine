// The pause window (screens.md SCR-03): the on-board computer rolls out of its dashboard place over the frozen panel, with one
// primary button «Продовжити». It only reads the phase machine; a press is reported to the caller, who asks the machine to resume.

import type { GameObjects, Input, Scene } from 'phaser';
import { t, type Lang } from '../../content/i18n';
import type { LayoutProfile } from '../input/model/layout-profile';
import { drawIcon } from '../ui/icons';
import { hex, UI } from '../ui/palette';
import { PAUSE_BUTTON, createPressTracker, pauseButtonRect } from './model/pause-window';
import { collapseTarget, contains, DIM_ALPHA, WINDOW, type Rect } from './model/start-layout';
import { easeOutCubic, type WindowPhaseMachine } from './model/window-phase';

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

export class PauseWindowView {
  private readonly dim: GameObjects.Rectangle;
  private readonly root: GameObjects.Container;
  private readonly label: GameObjects.Text;
  private readonly win: Rect;
  private readonly button: Rect;
  private lang: Lang | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly machine: WindowPhaseMachine,
    private readonly profile: LayoutProfile,
    private readonly onResume: () => void,
    /** The press on the button has been released: the gesture that starts a suspended audio context again. */
    private readonly onRelease: () => void = () => undefined,
  ) {
    this.win = WINDOW[profile];
    this.button = pauseButtonRect(profile);
    this.dim = scene.add.rectangle(0, 0, scene.scale.width, scene.scale.height, UI.dim, DIM_ALPHA).setOrigin(0, 0).setDepth(100).setVisible(false);
    this.root = scene.add.container(this.win.x, this.win.y).setDepth(101).setVisible(false);
    const g = scene.add.graphics();
    const w = this.win;
    const r = Math.min(w.w, w.h) * 0.06;
    g.fillStyle(UI.ink, 1).fillRoundedRect(-14, -14, w.w + 28, w.h + 28, r + 8);
    g.fillStyle(UI.screen, 1).fillRoundedRect(0, 0, w.w, w.h, r);
    // The one primary button, focused: accent fill, ink outline, a focus ring and the play icon.
    const b = { x: this.button.x - w.x, y: this.button.y - w.y, w: this.button.w, h: this.button.h };
    g.lineStyle(5, UI.accent, 1).strokeRoundedRect(b.x - 7, b.y - 7, b.w + 14, b.h + 14, b.h * 0.3);
    g.fillStyle(UI.accent, 1).fillRoundedRect(b.x, b.y, b.w, b.h, b.h * 0.26);
    g.lineStyle(2.5, UI.ink, 0.5).strokeRoundedRect(b.x, b.y, b.w, b.h, b.h * 0.26);
    drawIcon(g, PAUSE_BUTTON.icon, b.x + b.h * 0.7, b.y + b.h / 2, b.h * 0.42, UI.ink);
    this.label = scene.add
      .text(b.x + b.h * 1.15, b.y + b.h / 2, '', { fontFamily: 'sans-serif', fontStyle: 'bold', fontSize: `${Math.round(b.h * 0.34)}px`, color: hex(UI.ink) })
      .setOrigin(0, 0.5);
    this.root.add([g, this.label]);
    scene.input.on('pointerdown', this.onPointer);
    scene.input.on('pointerup', this.onPointerUp);
    scene.input.on('pointerupoutside', this.onPointerUp);
  }

  private readonly presses = createPressTracker();

  private readonly onPointer = (p: Input.Pointer): void => {
    const onButton = this.machine.phase() === 'paused' && contains(this.button, p.x, p.y);
    this.presses.press(onButton);
    if (onButton) this.onResume();
  };

  private readonly onPointerUp = (): void => {
    if (this.presses.release()) this.onRelease();
  };

  /** Advances the drawing from the machine; call once per frame. */
  update(lang: Lang): void {
    const phase = this.machine.phase();
    const shown = phase === 'expanding' || phase === 'paused' || phase === 'resuming';
    this.dim.setVisible(shown);
    this.root.setVisible(shown);
    if (!shown) return;
    if (lang !== this.lang) {
      this.lang = lang;
      this.label.setText(t(lang, PAUSE_BUTTON.labelKey));
    }
    // 0 = the dashboard place, 1 = the full window; expanding grows, resuming rolls back.
    const open = phase === 'paused' ? 1 : phase === 'expanding' ? this.machine.progress() : 1 - this.machine.progress();
    const c = collapseTarget(this.profile);
    const w = this.win;
    if (this.machine.scaleMode() === 'fade' && phase !== 'paused') {
      this.root.setScale(1).setPosition(w.x, w.y).setAlpha(open);
      this.dim.setAlpha(DIM_ALPHA * open);
      return;
    }
    // Resuming mirrors the start shrink (ease-out toward the place); expanding eases out toward the full window.
    const e = phase === 'resuming' ? 1 - easeOutCubic(this.machine.progress()) : easeOutCubic(open);
    this.root.setAlpha(1);
    this.root.setScale(lerp(c.w / w.w, 1, e), lerp(c.h / w.h, 1, e));
    this.root.setPosition(lerp(c.x, w.x, e), lerp(c.y, w.y, e));
    this.dim.setAlpha(DIM_ALPHA * e);
  }

  destroy(): void {
    this.scene.input.off('pointerdown', this.onPointer);
  }
}
