// The on-board computer in its expanded start state: owns the start-screen model and view, binds the model's inputs
// to the browser (storage, audio) and tells the game when the run begins (docs/onboard-computer.md §5).
// The pause window is the same screen in its pause mode. Settings, navigator and result are other features.

import type { Scene } from 'phaser';
import type { RouteLoad } from './model/start-screen';
import { createStartScreen, type StartScreen } from './model/start-screen';
import { createWindowPhase, type WindowPhaseMachine } from './model/window-phase';
import { createPreferences, UI_SOUND_VOLUME, type Preferences } from './model/preferences';
import type { Lang } from '../../content/i18n';
import { StartScreenView } from './StartScreenView';
import type { LayoutProfile } from '../input/model/layout-profile';
import { storage } from '../storage/browser-storage';

export interface OnBoardHooks {
  /** The shrink ended: begin the run at place A with the car at 100% (the race scene). */
  onRunBegin(): void;
  /** The window finished rolling back into its place after a pause: the run continues. */
  onResumed?(): void;
  /** The main button of the pause window was pressed (the shell unlocks the audio and asks the machine to roll the window back). */
  onResume(): void;
  /** «Почати знову» was pressed: the run is gone and the start screen is open. */
  onRestart(): void;
  /** The press on the pause window's main button has been released. */
  onRelease(): void;
}

export class OnBoardComputer {
  private readonly view: StartScreenView;
  private readonly screen: StartScreen;
  /** The one window phase machine (ADR-0002); the race scene reads it and feeds it the pause triggers. */
  readonly window: WindowPhaseMachine;
  private readonly preferences: Preferences;

  constructor(scene: Scene, route: RouteLoad, profile: LayoutProfile, hooks: OnBoardHooks) {
    const preferences = (this.preferences = createPreferences({
      readSettings: () => storage.readSettings(),
      saveSettings: (s) => storage.saveSettings(s),
      browserLanguage: () => navigator.language ?? '',
      audioUnlocked: () => !scene.sound.locked,
      onceUnlocked: (cb) => void scene.sound.once('unlocked', cb),
      play: (name) => void scene.sound.play(name, { volume: UI_SOUND_VOLUME }),
    }));
    const applyMute = (): void => void (scene.sound.mute = preferences.muted());
    preferences.subscribe(applyMute);
    applyMute();

    this.window = createWindowPhase({ onRunBegin: hooks.onRunBegin, onResumed: hooks.onResumed });
    const screen = createStartScreen(
      {
        route,
        savedBest: () => (route.status === 'ready' ? storage.readBest(route.route.id) : undefined),
        preferences,
        settingsAvailable: false, // the settings content is another feature (AC-14: the gear is drawn inactive)
        window: this.window,
        onResume: hooks.onResume,
        onRestart: hooks.onRestart,
      },
      profile,
    );
    this.screen = screen;
    this.view = new StartScreenView(scene, screen, profile, route.status === 'ready' ? route.map : null, hooks.onRelease);
    // No page-lifecycle listeners here: the race scene registers them once and feeds the machine (ADR-0002).
  }

  /** What the window shows now, for the scripted browser run (`?probe=1`); read-only. Rectangles are in game pixels. */
  probe(): { screenMode: string; screenButtons: Record<string, { x: number; y: number; w: number; h: number }> } & ReturnType<StartScreenView['probe']> {
    const v = this.screen.view();
    return { screenMode: v.mode, screenButtons: Object.fromEntries(v.buttons.map((b) => [b.id, b.hit])), ...this.view.probe() };
  }

  /** The interface language chosen on the start screen. */
  language(): Lang {
    return this.preferences.language();
  }

  /** Whether `reduce motion` is saved; read when each window move starts. */
  reduceMotion(): boolean {
    return this.preferences.reduceMotion();
  }

  /** Shows the start screen already open, with no animation, and refreshes the best time (AC-16). */
  openStart(): void {
    this.view.reopen();
  }

  update(dtSeconds: number): void {
    this.view.update(dtSeconds);
  }
}
