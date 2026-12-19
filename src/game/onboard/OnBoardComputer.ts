// The on-board computer in its expanded start state: owns the start-screen model and view, binds the model's inputs
// to the browser (storage, audio) and tells the game when the run begins (docs/onboard-computer.md §5).
// Pause, settings, navigator and result are other features; only the start screen is here.

import type { Scene } from 'phaser';
import type { RouteLoad } from './model/start-screen';
import { createStartScreen } from './model/start-screen';
import { createPreferences } from './model/preferences';
import { StartScreenView } from './StartScreenView';
import type { LayoutProfile } from '../input/model/layout-profile';
import { storage } from '../storage/browser-storage';

export interface OnBoardHooks {
  /** The collapse ended: begin the run at place A with the car at 100% (the race scene, when it exists). */
  onRunBegin(): void;
}

export class OnBoardComputer {
  private readonly view: StartScreenView;

  constructor(scene: Scene, route: RouteLoad, profile: LayoutProfile, hooks: OnBoardHooks) {
    const preferences = createPreferences({
      readSettings: () => storage.readSettings(),
      saveSettings: (s) => storage.saveSettings(s),
      browserLanguage: () => navigator.language ?? '',
      audioUnlocked: () => !scene.sound.locked,
      onceUnlocked: (cb) => void scene.sound.once('unlocked', cb),
      play: (name) => void scene.sound.play(name),
    });
    const applyMute = (): void => void (scene.sound.mute = preferences.muted());
    preferences.subscribe(applyMute);
    applyMute();

    const screen = createStartScreen(
      {
        route,
        savedBest: () => (route.status === 'ready' ? storage.readBest(route.route.id) : undefined),
        preferences,
        settingsAvailable: false, // the settings content is another feature (AC-14: the gear is drawn inactive)
        startRun: hooks.onRunBegin,
      },
      profile,
    );
    this.view = new StartScreenView(scene, screen, profile);
    // The pause exists only while a run goes on; on the start screen these events change nothing (AC-15).
    window.addEventListener('blur', () => screen.windowBlur());
    window.addEventListener('focus', () => screen.windowFocus());
    document.addEventListener('visibilitychange', () => (document.hidden ? screen.pageHidden() : screen.pageVisible()));
  }

  /** Shows the start screen already open, with no animation, and refreshes the best time (AC-16). */
  openStart(): void {
    this.view.reopen();
  }

  update(dtSeconds: number): void {
    this.view.update(dtSeconds);
  }
}
