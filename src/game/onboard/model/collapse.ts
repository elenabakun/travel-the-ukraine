// Phase and progress of a window collapsing into the compact on-board computer (docs/onboard-computer.md §3, §7.3).
// Advanced by the scene's update(dt), not by a Phaser tween, so a test steps a fake clock.

/** Collapse duration (default value, may be tuned). */
export const COLLAPSE_SECONDS = 0.3;
/** Collapse duration with «Reduce motion» on: a fade in place (default value). */
export const COLLAPSE_REDUCED_SECONDS = 0.15;

export type CollapsePhase = 'open' | 'collapsing' | 'running';

export const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;

export interface Collapse {
  phase(): CollapsePhase;
  /** Linear progress 0..1; the view applies easeOutCubic. */
  progress(): number;
  /** `shrink` moves and scales the window; `fade` fades it in place (reduce motion). */
  scaleMode(): 'shrink' | 'fade';
  start(opts: { reduceMotion: boolean }): void;
  update(dt: number): void;
  acceptsCarInput(): boolean;
  openWithoutAnimation(): void;
}

export function createCollapse(onEnd?: () => void): Collapse {
  let phase: CollapsePhase = 'open';
  let elapsed = 0;
  let duration = COLLAPSE_SECONDS;
  let mode: 'shrink' | 'fade' = 'shrink';
  return {
    phase: () => phase,
    progress: () => (phase === 'running' ? 1 : Math.min(1, elapsed / duration)),
    scaleMode: () => mode,
    start({ reduceMotion }) {
      if (phase !== 'open') return;
      phase = 'collapsing';
      elapsed = 0;
      mode = reduceMotion ? 'fade' : 'shrink';
      duration = reduceMotion ? COLLAPSE_REDUCED_SECONDS : COLLAPSE_SECONDS;
    },
    update(dt) {
      if (phase !== 'collapsing') return;
      elapsed += dt;
      if (elapsed >= duration) {
        phase = 'running';
        onEnd?.();
      }
    },
    acceptsCarInput: () => phase === 'running',
    openWithoutAnimation() {
      phase = 'open';
      elapsed = 0;
    },
  };
}
