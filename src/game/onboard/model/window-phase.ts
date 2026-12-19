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
  /**
   * Pause trigger. Counts while driving, and during the shrink or the roll-back (kept until the move ends, so the car never
   * runs while the Player is away: AC-09). `immediate` (a hidden page) opens the pause window with no animation.
   * Returns whether it counted.
   */
  requestPause(opts: { reduceMotion: boolean; immediate?: boolean }): boolean;
  /** A pause was requested during a move and waits for the move to end; the hooks of that move see it. */
  pausePending(): boolean;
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
  let pending: { reduceMotion: boolean; immediate?: boolean } | null = null;

  const begin = (next: WindowPhase, reduceMotion: boolean): void => {
    phase = next;
    elapsed = 0;
    mode = reduceMotion ? 'fade' : 'shrink';
    duration = reduceMotion ? WINDOW_REDUCED_SECONDS : WINDOW_MOVE_SECONDS;
  };

  const openPaused = (): void => {
    phase = 'paused';
    elapsed = 0;
    hooks.onPaused?.();
  };

  /** The pause starts now: from `driving`, or from the end of a move that held it back. */
  const applyPause = (opts: { reduceMotion: boolean; immediate?: boolean }): void => {
    pending = null;
    if (opts.immediate) openPaused();
    else begin('expanding', opts.reduceMotion);
  };

  const finishMove = (): void => {
    const was = phase;
    phase = was === 'expanding' ? 'paused' : 'driving';
    elapsed = 0;
    if (was === 'collapsing') hooks.onRunBegin?.();
    else if (was === 'expanding') hooks.onPaused?.();
    else hooks.onResumed?.();
    if (was !== 'expanding' && pending) applyPause(pending);
  };

  return {
    phase: () => phase,
    progress: () => (phase === 'collapsing' || phase === 'expanding' || phase === 'resuming' ? Math.min(1, elapsed / duration) : 0),
    scaleMode: () => mode,
    pausePending: () => pending !== null,
    start({ reduceMotion }) {
      if (phase === 'start-open') begin('collapsing', reduceMotion);
    },
    requestPause(opts) {
      if (phase === 'driving') {
        applyPause(opts);
        return true;
      }
      if (phase === 'collapsing' || phase === 'resuming') {
        // A hidden page after a blur (the usual order of a tab switch) upgrades the kept pause: the move ends now.
        if (pending && !(opts.immediate && !pending.immediate)) return false;
        pending = opts;
        if (opts.immediate) finishMove();
        return true;
      }
      if (phase === 'expanding' && opts.immediate) {
        openPaused();
        return true;
      }
      return false;
    },
    requestResume({ reduceMotion }) {
      if (phase !== 'paused') return false;
      begin('resuming', reduceMotion);
      return true;
    },
    update(dt) {
      if (phase !== 'collapsing' && phase !== 'expanding' && phase !== 'resuming') return;
      elapsed += dt;
      if (elapsed >= duration) finishMove();
    },
    acceptsCarInput: () => phase === 'driving',
    openWithoutAnimation() {
      phase = 'start-open';
      elapsed = 0;
      pending = null;
    },
  };
}
