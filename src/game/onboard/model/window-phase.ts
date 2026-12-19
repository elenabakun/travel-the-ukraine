// The window phase machine (ADR-0002): the one place that says «the car may move now».
// Advanced by the scene's update(dt), not by a Phaser tween, so a test steps a fake clock.

/** Duration of the window's move between the dashboard place and the window (default value, may be tuned). */
export const WINDOW_MOVE_SECONDS = 0.3;
/** The same with «Reduce motion» on: a fade in place (default value). */
export const WINDOW_REDUCED_SECONDS = 0.15;

export const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;

export type WindowPhase = 'start-open' | 'collapsing' | 'driving' | 'expanding' | 'paused' | 'resuming';

export interface WindowPhaseHooks {
  /** The start shrink ended: the run begins (once). */
  onRunBegin?(): void;
  /** The pause window finished opening. */
  onPaused?(): void;
  /** The window finished rolling back: the run continues with controls released. */
  onResumed?(): void;
}

export interface WindowPhaseMachine {
  phase(): WindowPhase;
  /** Linear progress 0..1 of the current move; the view applies the easing and the direction. */
  progress(): number;
  /** `shrink` moves and scales the window; `fade` fades it in place (reduce motion). */
  scaleMode(): 'shrink' | 'fade';
  /** The start press; counts only on the start screen. */
  start(opts: { reduceMotion: boolean }): void;
  /** Pause trigger; counts only while driving. Returns whether it counted. */
  requestPause(opts: { reduceMotion: boolean }): boolean;
  /** Resume trigger; counts only while paused. Returns whether it counted. */
  requestResume(opts: { reduceMotion: boolean }): boolean;
  update(dt: number): void;
  /** True only in `driving`: every reader of «may the car move» asks this. */
  acceptsCarInput(): boolean;
  openWithoutAnimation(): void;
}

export function createWindowPhase(hooks: WindowPhaseHooks = {}): WindowPhaseMachine {
  let phase: WindowPhase = 'start-open';
  let elapsed = 0;
  let duration = WINDOW_MOVE_SECONDS;
  let mode: 'shrink' | 'fade' = 'shrink';

  const begin = (next: WindowPhase, reduceMotion: boolean): void => {
    phase = next;
    elapsed = 0;
    mode = reduceMotion ? 'fade' : 'shrink';
    duration = reduceMotion ? WINDOW_REDUCED_SECONDS : WINDOW_MOVE_SECONDS;
  };

  return {
    phase: () => phase,
    progress: () => (phase === 'collapsing' || phase === 'expanding' || phase === 'resuming' ? Math.min(1, elapsed / duration) : 0),
    scaleMode: () => mode,
    start({ reduceMotion }) {
      if (phase === 'start-open') begin('collapsing', reduceMotion);
    },
    requestPause({ reduceMotion }) {
      if (phase !== 'driving') return false;
      begin('expanding', reduceMotion);
      return true;
    },
    requestResume({ reduceMotion }) {
      if (phase !== 'paused') return false;
      begin('resuming', reduceMotion);
      return true;
    },
    update(dt) {
      if (phase !== 'collapsing' && phase !== 'expanding' && phase !== 'resuming') return;
      elapsed += dt;
      if (elapsed < duration) return;
      const was = phase;
      phase = was === 'expanding' ? 'paused' : 'driving';
      elapsed = 0;
      if (was === 'collapsing') hooks.onRunBegin?.();
      else if (was === 'expanding') hooks.onPaused?.();
      else hooks.onResumed?.();
    },
    acceptsCarInput: () => phase === 'driving',
    openWithoutAnimation() {
      phase = 'start-open';
      elapsed = 0;
    },
  };
}
