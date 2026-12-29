// Draws the start screen from the Phaser-free model (welcome-screen ADR-0002). It only reads the model.
// Layout follows prototypes/onboard/bk.js startContent; the route map is a stand-in rectangle until the navigator renderer exists (D9).

import type { GameObjects, Input, Scene } from 'phaser';
import { t } from '../../content/i18n';
import type { RouteMap } from '../../core/route-map';
import { RouteMapView } from '../map/RouteMapView';
import type { LayoutProfile } from '../input/model/layout-profile';
import { drawIcon, type IconKind } from '../ui/icons';
import { hex, ROAD_WORD_DOT, ROAD_WORD_TEXT, UI } from '../ui/palette';
import { collapseTarget, contentBox, DIM_ALPHA, KEY_HINT_SCALE, WINDOW, type Rect } from './model/start-layout';
import { easeOutCubic } from './model/window-phase';
import { createPressTracker } from './model/pause-window';
import type { KeyName, StartScreen, StartView } from './model/start-screen';

const CAPTURED_KEYS = 'TAB,UP,DOWN,LEFT,RIGHT,SPACE,ENTER';
const KEY_NAMES: Record<string, KeyName> = {
  ArrowLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  ArrowUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
  Enter: 'Enter',
  ' ': 'Space',
  Escape: 'Esc',
  p: 'P',
  P: 'P',
};

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const shade = (c: number, f: number): number => {
  const ch = (v: number): number => Math.max(0, Math.min(255, Math.round(v * f)));
  return (ch((c >> 16) & 255) << 16) | (ch((c >> 8) & 255) << 8) | ch(c & 255);
};

interface TextOpts {
  size: number;
  color: number;
  bold?: boolean;
  align?: 'left' | 'center';
  maxWidth?: number;
  wrapWidth?: number;
}

/** The map's place inside the route card, in screen pixels. */
function cardMapRect(c: Rect, ph: boolean): Rect {
  const cx = c.x + c.w * 0.04;
  const cy = c.y + c.h * 0.29;
  const cw = c.w * (ph ? 0.5 : 0.48);
  const ch = c.h * (ph ? 0.4 : 0.44);
  return { x: cx + cw * 0.05, y: cy + ch * 0.07, w: cw * 0.9, h: ch * 0.6 };
}

export class StartScreenView {
  private readonly dim: GameObjects.Rectangle;
  private readonly root: GameObjects.Container;
  private readonly g: GameObjects.Graphics;
  private readonly texts = new Map<string, GameObjects.Text>();
  private readonly used = new Set<string>();
  private readonly win: Rect;
  private readonly keyHint: Record<'uk' | 'en', GameObjects.Image>;
  private readonly mapView: RouteMapView | null;

  constructor(
    private readonly scene: Scene,
    private readonly screen: StartScreen,
    private readonly profile: LayoutProfile,
    /** The route map of a loaded route; null when the route could not be loaded (no map is drawn). */
    map: RouteMap | null,
    /** A press on the main button of the pause mode has been released: the gesture that starts a suspended audio context again (AC-22, R6). */
    private readonly onRelease: () => void = () => undefined,
  ) {
    this.win = WINDOW[profile];
    this.dim = scene.add.rectangle(0, 0, scene.scale.width, scene.scale.height, UI.dim, DIM_ALPHA).setOrigin(0, 0).setDepth(100);
    this.root = scene.add.container(this.win.x, this.win.y).setDepth(101);
    this.g = scene.add.graphics();
    this.root.add(this.g);
    const hint = (lang: 'uk' | 'en'): GameObjects.Image => {
      const img = scene.add.image(0, 0, `key-hint-${lang}`).setOrigin(0, 0).setScale(KEY_HINT_SCALE).setVisible(false);
      this.root.add(img);
      return img;
    };
    this.keyHint = { uk: hint('uk'), en: hint('en') };
    this.mapView = map === null ? null : new RouteMapView(scene, this.cardMapFrame(), 'card', map, 0, this.root);
    this.enableInput();
    this.redraw();
  }

  private readonly presses = createPressTracker();
  private readonly onPointer = (p: Input.Pointer): void => {
    const pause = this.screen.view().mode === 'pause';
    const pressed = this.screen.pointerDown(p.x, p.y);
    this.presses.press(pause && pressed === 'start');
  };
  private readonly onPointerUp = (): void => {
    if (this.presses.release()) this.onRelease();
  };
  private readonly onKey = (e: KeyboardEvent): void => {
    const name: KeyName | undefined = e.key === 'Tab' ? (e.shiftKey ? 'ShiftTab' : 'Tab') : KEY_NAMES[e.key];
    if (!name) return;
    if (e.repeat && (name === 'Enter' || name === 'Space')) return; // a held key presses a button once
    this.screen.key(name);
  };
  // Phaser's key capture skips keys with a modifier, so Shift+Tab would move the browser's focus out of the game.
  private readonly onWindowKey = (e: KeyboardEvent): void => {
    if (e.key === 'Tab') e.preventDefault();
  };
  private inputOn = false;

  /** Pointer, touch and key input go to the model only; Tab, arrows, Space and Enter are kept from the browser while the window is open. */
  enableInput(): void {
    if (this.inputOn) return;
    this.inputOn = true;
    this.scene.input.on('pointerdown', this.onPointer);
    this.scene.input.on('pointerup', this.onPointerUp);
    this.scene.input.on('pointerupoutside', this.onPointerUp);
    const kb = this.scene.input.keyboard;
    kb?.on('keydown', this.onKey);
    kb?.addCapture(CAPTURED_KEYS);
    window.addEventListener('keydown', this.onWindowKey);
  }

  /** Releases the key capture so the page can be left by keyboard once the window is closed. */
  disableInput(): void {
    if (!this.inputOn) return;
    this.inputOn = false;
    this.scene.input.off('pointerdown', this.onPointer);
    this.scene.input.off('pointerup', this.onPointerUp);
    this.scene.input.off('pointerupoutside', this.onPointerUp);
    const kb = this.scene.input.keyboard;
    kb?.off('keydown', this.onKey);
    kb?.removeCapture(CAPTURED_KEYS);
    window.removeEventListener('keydown', this.onWindowKey);
  }

  /** Advances the collapse and redraws. */
  update(dtSeconds: number): void {
    this.screen.update(dtSeconds);
    const phase = this.screen.phase();
    // The window takes keys and presses when it is open over the start or over a paused run, and at no other time.
    if (phase === 'start-open' || phase === 'paused') this.enableInput();
    else this.disableInput();
    const moving = phase === 'collapsing' || phase === 'expanding' || phase === 'resuming';
    const shown = phase === 'start-open' || phase === 'paused' || moving;
    this.dim.setVisible(shown);
    this.root.setVisible(shown);
    if (!shown) return;
    // Redraw only when something visible changed (language, mute, focus, page, best time); the collapse only moves the window.
    const key = JSON.stringify(this.screen.view(), (k, val: unknown) => (k === 'progress' ? undefined : val));
    if (key !== this.lastKey) this.redraw();
    // While it moves the window is placed every frame; when a move ends it is placed once more at its resting size.
    if (moving || phase !== this.lastPhase) this.place(this.screen.view());
    this.lastPhase = phase;
  }

  private lastPhase = '';

  private lastKey = '';
  private redraw(): void {
    this.lastKey = JSON.stringify(this.screen.view(), (k, val: unknown) => (k === 'progress' ? undefined : val));
    this.render();
    this.place(this.screen.view());
  }

  /** Shows the window again, already open (return from a drive, AC-16). */
  reopen(): void {
    this.screen.open();
    this.enableInput();
    this.dim.setVisible(true);
    this.root.setVisible(true);
    this.redraw();
  }

  destroy(): void {
    this.disableInput();
    this.dim.destroy();
    this.root.destroy();
  }

  private label(id: string, str: string, x: number, y: number, o: TextOpts): void {
    let txt = this.texts.get(id);
    if (!txt) {
      txt = this.scene.add.text(0, 0, '', { fontFamily: 'sans-serif' });
      this.root.add(txt);
      this.texts.set(id, txt);
    }
    this.used.add(id);
    txt.setVisible(true);
    txt.setStyle({ fontFamily: 'sans-serif', fontStyle: o.bold ? 'bold' : 'normal', fontSize: `${Math.round(o.size)}px`, color: hex(o.color), wordWrap: o.wrapWidth ? { width: o.wrapWidth } : undefined });
    txt.setText(str);
    txt.setOrigin(o.align === 'left' ? 0 : 0.5, 0.5);
    txt.setScale(o.maxWidth && txt.width > o.maxWidth ? o.maxWidth / txt.width : 1);
    txt.setPosition(x - this.win.x, y - this.win.y);
  }

  private render(): void {
    const v = this.screen.view();
    const w = this.win;
    const c = contentBox(this.profile);
    const ph = this.profile === 'phone';
    const g = this.g;
    this.used.clear();
    g.clear();

    // window: screen colour with ink bezel (shares the compact screen's look, V25)
    const r = Math.min(w.w, w.h) * 0.06;
    g.fillStyle(UI.ink, 1).fillRoundedRect(-14, -14, w.w + 28, w.h + 28, r + 8);
    g.fillStyle(UI.screen, 1).fillRoundedRect(0, 0, w.w, w.h, r);
    g.lineStyle(3, shade(UI.screen, 1.6), 1).strokeRoundedRect(0, 0, w.w, w.h, r);

    const L = (rect: Rect): Rect => ({ x: rect.x - w.x, y: rect.y - w.y, w: rect.w, h: rect.h });
    const ready = v.message === null;

    this.label('title', v.title, c.x + c.w / 2, c.y + c.h * 0.1, { size: c.h * (ph ? 0.085 : 0.075), color: UI.accent, bold: true, maxWidth: c.w * 0.9 });
    if (ready) {
      this.label('greeting', v.greeting ?? '', c.x + c.w / 2, c.y + c.h * 0.2, { size: c.h * 0.042, color: UI.paper, maxWidth: c.w * 0.9 });
      this.drawCard(v, c, ph, L);
    } else {
      this.label('message', v.message ?? '', c.x + c.w / 2, c.y + c.h * 0.2, { size: c.h * 0.05, color: UI.paper, maxWidth: c.w * 0.9 });
    }
    if (ready) this.drawRight(v, c, ph);
    else for (const k of ['uk', 'en'] as const) this.keyHint[k].setVisible(false);
    this.drawButtons(v, L);

    for (const [id, txt] of this.texts) if (!this.used.has(id)) txt.setVisible(false);
  }

  /** What the route card's map draws, for the scripted browser run (`?probe=1`); read-only. */
  probe(): { cardMap: ReturnType<RouteMapView['probe']> | null } {
    return { cardMap: this.mapView?.probe() ?? null };
  }

  /** The frame of the card's map in the window container's own coordinates. */
  private cardMapFrame(): Rect {
    const r = cardMapRect(contentBox(this.profile), this.profile === 'phone');
    return { x: r.x - this.win.x, y: r.y - this.win.y, w: r.w, h: r.h };
  }

  private drawCard(v: StartView, c: Rect, ph: boolean, L: (r: Rect) => Rect): void {
    const g = this.g;
    const cx = c.x + c.w * 0.04;
    const cy = c.y + c.h * 0.29;
    const cw = c.w * (ph ? 0.5 : 0.48);
    const ch = c.h * (ph ? 0.4 : 0.44);
    const card = L({ x: cx, y: cy, w: cw, h: ch });
    g.fillStyle(shade(UI.screen, 1.25), 1).fillRoundedRect(card.x, card.y, card.w, card.h, 18);
    g.lineStyle(2, shade(UI.marking, 0.5), 1).strokeRoundedRect(card.x, card.y, card.w, card.h, 18);
    const map = L(cardMapRect(c, ph));
    g.fillStyle(UI.map, 1).fillRoundedRect(map.x, map.y, map.w, map.h, 10);
    this.mapView?.update({ distance: 0, lang: v.lang });
    this.label('route', v.routeLine ?? '', cx + cw * 0.05, cy + ch * 0.79, { size: ch * 0.09, color: UI.paper, bold: true, align: 'left', maxWidth: cw * 0.9 });
    this.label('best', v.bestLine ?? '', cx + cw * 0.05, cy + ch * 0.92, { size: ch * 0.075, color: UI.accent, bold: true, align: 'left', maxWidth: cw * 0.45 });
    if (v.roadWord) {
      const size = ch * 0.075;
      const x = cx + cw * 0.95;
      const y = cy + ch * 0.92;
      this.label('road', v.roadWord.text, x, y, { size, color: ROAD_WORD_TEXT, bold: true, align: 'left', maxWidth: cw * 0.38 });
      const txt = this.texts.get('road')!;
      txt.setOrigin(1, 0.5);
      // a small dot before the word, in the colour of the road quality
      const rad = size * 0.28;
      const dot = L({ x: x - txt.displayWidth - rad * 2.2 - rad, y: y - rad, w: rad * 2, h: rad * 2 });
      g.fillStyle(ROAD_WORD_DOT[v.roadWord.tone], 1).fillCircle(dot.x + dot.w / 2, dot.y + dot.h / 2, dot.w / 2);
    }
  }

  private drawRight(v: StartView, c: Rect, ph: boolean): void {
    const rx = c.x + c.w * (ph ? 0.58 : 0.56);
    const rw = c.w * (ph ? 0.38 : 0.4);
    const lang = v.lang;
    this.label('goalH', t(lang, 'start.goalHeading'), rx, c.y + c.h * 0.33, { size: c.h * 0.045, color: UI.accent, bold: true, align: 'left' });
    this.label('goal', t(lang, 'start.goal'), rx, c.y + c.h * 0.42, { size: c.h * 0.038, color: UI.paper, align: 'left', wrapWidth: rw });
    this.label('ctrlH', t(lang, 'start.controlsHeading'), rx, c.y + c.h * 0.53, { size: c.h * (ph ? 0.05 : 0.045), color: UI.accent, bold: true, align: 'left' });
    for (const k of ['uk', 'en'] as const) this.keyHint[k].setVisible(false);
    if (ph) {
      this.label('touch1', t(lang, 'start.touchHint1'), rx, c.y + c.h * 0.6, { size: c.h * 0.042, color: UI.paper, align: 'left', maxWidth: rw });
      this.label('touch2', t(lang, 'start.touchHint2'), rx, c.y + c.h * 0.66, { size: c.h * 0.042, color: UI.paper, align: 'left', maxWidth: rw });
    } else {
      this.keyHint[lang].setVisible(true).setPosition(rx - 10 - this.win.x, c.y + c.h * 0.565 - this.win.y);
    }
  }

  private drawButtons(v: StartView, L: (r: Rect) => Rect): void {
    const g = this.g;
    const label: Record<string, string> = { start: v.labels.start, restart: v.labels.restart };
    for (const b of v.buttons) {
      const p = L(b.painted);
      const primary = b.id === 'start';
      g.setAlpha(1);
      const alpha = b.enabled ? 1 : 0.38;
      const radius = p.h * 0.28;
      g.fillStyle(primary ? UI.accent : shade(UI.screen, 1.45), alpha);
      if (b.id !== 'lang') g.fillRoundedRect(p.x, p.y, p.w, p.h, radius);
      g.lineStyle(2.5, primary ? shade(UI.accent, 0.5) : shade(UI.marking, 0.6), alpha);
      g.strokeRoundedRect(p.x, p.y, p.w, p.h, radius);
      if (b.id === 'lang') this.drawLang(v, p);
      else if (b.id === 'start') {
        drawIcon(g, 'play', p.x + p.h * 0.5, p.y + p.h / 2, p.h * 0.5, UI.ink, alpha);
        this.label('btn-start', label.start, p.x + p.h * 0.95 + this.win.x, p.y + p.h / 2 + this.win.y, { size: p.h * 0.42, color: UI.ink, bold: true, align: 'left', maxWidth: p.w - p.h * 1.2 });
      } else if (b.id === 'restart') {
        this.label('btn-restart', label.restart, p.x + p.w / 2 + this.win.x, p.y + p.h / 2 + this.win.y, { size: p.h * 0.4, color: UI.paper, bold: true, maxWidth: p.w * 0.88 });
      } else {
        const kind: IconKind = b.id === 'sound' ? (v.muted ? 'speakerMuted' : 'speaker') : 'gear';
        drawIcon(g, kind, p.x + p.w / 2, p.y + p.h / 2, p.h * 0.5, UI.paper, alpha);
      }
      if (b.focused) {
        g.lineStyle(5, UI.accent, 1).strokeRoundedRect(p.x - 7, p.y - 7, p.w + 14, p.h + 14, radius + 6);
      }
    }
  }

  private drawLang(v: StartView, p: Rect): void {
    const g = this.g;
    const half = p.w / 2;
    const active = v.lang === 'uk' ? 0 : 1;
    g.fillStyle(UI.accent, 1).fillRoundedRect(p.x + active * half + 4, p.y + 4, half - 8, p.h - 8, p.h * 0.26);
    const lang = v.lang;
    this.label('lang-uk', t(lang, 'start.langUk'), p.x + half / 2 + this.win.x, p.y + p.h / 2 + 1 + this.win.y, { size: p.h * 0.42, color: active === 0 ? UI.ink : UI.paper, bold: active === 0 });
    this.label('lang-en', t(lang, 'start.langEn'), p.x + half * 1.5 + this.win.x, p.y + p.h / 2 + 1 + this.win.y, { size: p.h * 0.42, color: active === 1 ? UI.ink : UI.paper, bold: active === 1 });
  }

  /** Moves the whole window from its rectangle toward the compact screen and fades the dimming (wireframe D). */
  private place(v: StartView): void {
    const c = collapseTarget(this.profile);
    const w = this.win;
    if (v.collapseMode === 'fade') {
      this.root.setScale(1).setPosition(w.x, w.y).setAlpha(1 - v.progress);
      this.dim.setAlpha(DIM_ALPHA * (1 - v.progress));
      return;
    }
    const e = easeOutCubic(v.progress);
    this.root.setAlpha(1);
    this.root.setScale(lerp(1, c.w / w.w, e), lerp(1, c.h / w.h, e));
    this.root.setPosition(lerp(w.x, c.x, e), lerp(w.y, c.y, e));
    this.dim.setAlpha(DIM_ALPHA * (1 - e));
  }
}
