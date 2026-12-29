// Draws the approved interior over the dark space, back to front (docs/interior-ui.md §3-§5, screens.md SCR-02).
// It only reads what it is given; it never changes the game state.

import type { GameObjects, Scene } from 'phaser';
import type { Lang } from '../../content/i18n';
import type { RawInput } from '../input/model/resolve-controls';
import { UI } from '../ui/palette';
import {
  CENTRE_FRAME_SPRITE,
  CLUSTER_FRAME_SPRITE,
  DASHBOARD_FLOOR_COLOUR,
  dashboardFloor,
  frameSize,
  interiorLayout,
  padSize,
  pedalFit,
  PEDAL_SPRITES,
  type Circle,
  type InteriorLayout,
  type Rect,
} from './model/interior-layout';
import type { LayoutProfile } from '../input/model/layout-profile';
import { ARC_SPRITES } from './model/gauge-geometry';
import { pedalPose, wheelRotation } from './model/readouts';

/** Every sprite the interior draws, loaded by `Boot` (file names under images/interior/). */
export const INTERIOR_SPRITES = [
  'dashboard',
  'cluster-frame',
  'steering-wheel',
  'centre-screen-frame',
  'centre-screen-map',
  'map-car',
  ...ARC_SPRITES,
  'touch-steer-left',
  'touch-steer-right',
  'pedal-brake',
  'pedal-gas',
  'key-hint-uk',
  'key-hint-en',
] as const;

/** What the view needs each frame. */
export interface InteriorFrame {
  lang: Lang;
  /** Smoothed wheel of the drive state, −1…1. */
  wheel: number;
  /** 0…1, from the key hint model. */
  hintAlpha: number;
  /** Controls held now, for the pressed pedals and pads. */
  pressed: RawInput;
}

/** Layer depths, back to front; the on-board computer's window sits above all of them (depth 100+). */
export const DEPTH = { dark: 0, dashboard: 10, screens: 20, wheel: 30, hint: 40, touch: 40, content: 25 } as const;

export class InteriorView {
  readonly layout: InteriorLayout;
  private readonly wheel: GameObjects.Image;
  private readonly hint: Record<Lang, GameObjects.Image> | null;
  private readonly steerLeft: GameObjects.Image | null;
  private readonly steerRight: GameObjects.Image | null;
  private readonly brake: GameObjects.Image | null;
  private readonly gas: GameObjects.Image | null;
  private readonly baseY = new Map<GameObjects.Image, number>();

  constructor(
    private readonly scene: Scene,
    profile: LayoutProfile,
  ) {
    const L = (this.layout = interiorLayout(profile));
    scene.add.rectangle(0, 0, L.canvas.width, L.canvas.height, UI.dim).setOrigin(0, 0).setDepth(DEPTH.dark);
    scene.add.image(L.dashboard.x, L.dashboard.y, 'dashboard').setOrigin(0, 0).setDisplaySize(L.dashboard.w, L.dashboard.h).setDepth(DEPTH.dashboard);
    const floor = dashboardFloor(L);
    if (floor) scene.add.rectangle(floor.x, floor.y, floor.w, floor.h, DASHBOARD_FLOOR_COLOUR).setOrigin(0, 0).setDepth(DEPTH.dashboard);
    // The frame sprites are 20 px larger than their screens (bezel and shadow): centre them on the place, at the place's scale.
    this.framed('cluster-frame', L.cluster, CLUSTER_FRAME_SPRITE, DEPTH.screens);
    this.framed('centre-screen-frame', L.centreScreen, CENTRE_FRAME_SPRITE, DEPTH.screens);
    this.wheel = scene.add
      .image(L.wheel.cx, L.wheel.cy, 'steering-wheel')
      .setScale((2 * L.wheel.r) / 760)
      .setDepth(DEPTH.wheel);

    if (L.keyHint) {
      const k = L.keyHint;
      const mk = (lang: Lang): GameObjects.Image =>
        scene.add.image(k.x + k.w / 2, k.y + k.h / 2, `key-hint-${lang}`).setDepth(DEPTH.hint).setVisible(false);
      this.hint = { uk: mk('uk'), en: mk('en') };
    } else this.hint = null;

    const touch = L.touch;
    if (touch) {
      const pad = (c: Circle, key: string): GameObjects.Image =>
        this.sprite(scene.add.image(c.cx, c.cy, key).setDisplaySize(padSize(c), padSize(c)).setDepth(DEPTH.touch));
      const pedal = (r: Rect, key: keyof typeof PEDAL_SPRITES): GameObjects.Image => {
        const f = pedalFit(r, PEDAL_SPRITES[key]);
        return this.sprite(scene.add.image(f.cx, f.cy, key).setDisplaySize(f.w, f.h).setDepth(DEPTH.touch));
      };
      this.steerLeft = pad(touch.steerLeft, 'touch-steer-left');
      this.steerRight = pad(touch.steerRight, 'touch-steer-right');
      this.brake = pedal(touch.brake, 'pedal-brake');
      this.gas = pedal(touch.gas, 'pedal-gas');
    } else this.steerLeft = this.steerRight = this.brake = this.gas = null;
  }

  private framed(key: string, r: Rect, sprite: { w: number; h: number }, depth: number): void {
    const size = frameSize(r, sprite);
    this.scene.add.image(r.x + r.w / 2, r.y + r.h / 2, key).setDisplaySize(size.w, size.h).setDepth(depth);
  }

  private sprite(img: GameObjects.Image): GameObjects.Image {
    this.baseY.set(img, img.y);
    return img;
  }

  private press(img: GameObjects.Image | null, pressed: boolean): void {
    if (!img) return;
    const pose = pedalPose(pressed);
    img.setY((this.baseY.get(img) ?? img.y) + pose.dy).setTint(pose.tint);
  }

  /** What is drawn right now, for the scripted browser run (`?probe=1`); read-only. */
  probe(): { wheelRotation: number; hintAlpha: number; pedalDy: Record<'left' | 'right' | 'brake' | 'gas', number> } {
    const dy = (img: GameObjects.Image | null): number => (img ? img.y - (this.baseY.get(img) ?? img.y) : 0);
    return {
      wheelRotation: this.wheelAngle,
      hintAlpha: this.hint ? Math.max(this.hint.uk.alpha * Number(this.hint.uk.visible), this.hint.en.alpha * Number(this.hint.en.visible)) : 0,
      pedalDy: { left: dy(this.steerLeft), right: dy(this.steerRight), brake: dy(this.brake), gas: dy(this.gas) },
    };
  }

  /** The angle given to the wheel, not wrapped: Phaser reports a rotation only within ±π, and the wheel turns by more. */
  private wheelAngle = 0;

  update(f: InteriorFrame): void {
    this.wheelAngle = wheelRotation(f.wheel);
    this.wheel.setRotation(this.wheelAngle);
    if (this.hint) {
      this.hint.uk.setVisible(f.lang === 'uk' && f.hintAlpha > 0).setAlpha(f.hintAlpha);
      this.hint.en.setVisible(f.lang === 'en' && f.hintAlpha > 0).setAlpha(f.hintAlpha);
    }
    this.press(this.steerLeft, f.pressed.left);
    this.press(this.steerRight, f.pressed.right);
    this.press(this.brake, f.pressed.brake);
    this.press(this.gas, f.pressed.gas);
  }
}
