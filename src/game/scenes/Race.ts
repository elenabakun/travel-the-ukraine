// The one scene of the control panel (ADR-0001, ADR-0002): draws the interior from load, owns the loop
//   resolve controls through the gate → fixed steps of the pure model → render from the state.
// The renderer never changes the state; core never sees a device.

import { createEngineStart } from '../audio/model/engine-start';
import { Scene } from 'phaser';
import { UI } from '../ui/palette';
import { LargeNavigatorView } from '../map/LargeNavigatorView';
import { WINDOW } from '../onboard/model/start-layout';
import { bestTimeFor } from '../../core/best-time';
import { initialDriveState, SIM_STEP, update, type DriveState } from '../../core/drive';
import { warningAhead } from '../../core/navigator';
import { advance, FRAME_CAP } from '../../core/stepper';
import { storage } from '../storage/browser-storage';
import { CompactScreenView } from '../onboard/CompactScreenView';
import { OnBoardComputer } from '../onboard/OnBoardComputer';
import { isPauseKey } from '../onboard/model/pause-window';
import type { RouteLoad } from '../onboard/model/start-screen';
import { Gauges } from '../interior/Gauges';
import { InteriorView } from '../interior/InteriorView';
import { CarMixer } from '../audio/CarMixer';
import { carSoundSets } from '../audio/model/car-sound-sets';
import { KeyboardInput } from '../input/KeyboardInput';
import { TouchInput } from '../input/TouchInput';
import { createKeyHint, type KeyHint } from '../input/model/key-hint';
import type { LayoutProfile } from '../input/model/layout-profile';
import { createControlResolver, pressedFrom, type RawInput } from '../input/model/resolve-controls';

export interface RaceData {
  route: RouteLoad;
}

const NO_INPUT: RawInput = { left: false, right: false, gas: false, brake: false };

export class Race extends Scene {
  private state: DriveState = initialDriveState();
  private rest = 0;
  /** The distance a run starts at: 0, or the visual test mode seed `?distance=`. */
  private seedDistance = 0;
  private profile: LayoutProfile = 'desktop';
  private route: RouteLoad = { status: 'failed' };
  /** The large navigator of the visual test seed `?navigator=`; the player has no way to it yet. */
  private large: LargeNavigatorView | null = null;
  private computer!: OnBoardComputer;
  private interior!: InteriorView;
  private gauges!: Gauges;
  private compact!: CompactScreenView;
  private mixer!: CarMixer;
  private keyboard!: KeyboardInput;
  private touch: TouchInput | null = null;
  private keyHint!: KeyHint;
  private readonly engine = createEngineStart();
  /** The saved best time of this route, read when the run is set up: it cannot change while a run goes on. */
  private best: number | null = null;
  private readonly resolver = createControlResolver();

  constructor() {
    super('Race');
  }

  init(data: RaceData): void {
    this.route = data.route;
    this.profile = this.registry.get('profile') as LayoutProfile;
  }

  create(): void {
    // Visual test mode: ?distance=<metres> starts the run that far along the route; nothing else uses it.
    const seed = Number(new URLSearchParams(window.location.search).get('distance'));
    this.seedDistance = Number.isFinite(seed) && seed > 0 ? seed : 0;
    this.state = this.freshState();
    this.rest = 0;
    this.keyHint = createKeyHint(this.profile);
    this.best = this.readBest();
    // The whole panel is drawn from load, so it is visible behind the start window and while it shrinks.
    this.interior = new InteriorView(this, this.profile);
    const layout = this.interior.layout;
    this.gauges = new Gauges(this, layout.cluster);
    this.compact = new CompactScreenView(this, layout.centreScreen, this.route.status === 'ready' ? this.route.map : null, () => this.onComputerTap());
    this.keyboard = new KeyboardInput();
    this.touch = this.profile === 'phone' ? new TouchInput(this) : null;
    this.mixer = new CarMixer(this, carSoundSets(this.cache.json.get('sounds') as Parameters<typeof carSoundSets>[0]));
    this.computer = new OnBoardComputer(this, this.route, this.profile, {
      onRunBegin: () => this.beginRun(),
      onResumed: () => this.onResumed(),
      onResume: () => this.resume(),
      onRestart: () => this.restart(),
      onRelease: () => this.mixer.unlockAudio(),
    });
    // The page-lifecycle listeners are registered once, here, and feed the phase machine (ADR-0002). Returning to the page
    // never resumes the run (B6); only a player action does.
    window.addEventListener('blur', this.onLeave);
    document.addEventListener('visibilitychange', this.onVisibility);
    window.addEventListener('keydown', this.onPauseKey);
    this.events.once('shutdown', () => {
      this.keyboard.destroy();
      window.removeEventListener('blur', this.onLeave);
      document.removeEventListener('visibilitychange', this.onVisibility);
      window.removeEventListener('keydown', this.onPauseKey);
    });
    // Visual test mode: ?navigator=<metres> shows the large navigator alone over the scene at that distance (the Navigator tab
    // does not exist yet, so the player cannot reach it; it is hosted by the on-board computer's window in a later step).
    const shown = new URLSearchParams(window.location.search).get('navigator');
    if (shown !== null && this.route.status === 'ready') {
      const win = WINDOW[this.profile];
      this.add.rectangle(win.x, win.y, win.w, win.h, UI.screen).setOrigin(0, 0).setDepth(190);
      const large = new LargeNavigatorView(this, win, this.route.map, this.route.source, 191);
      this.large = large;
      large.update({ distance: Number(shown) || 0, lang: this.computer.language() });
      this.events.on('postupdate', () => large.update({ distance: Number(shown) || 0, lang: this.computer.language() }));
    }
    // Visual test mode (like ?layout= and ?route=broken): ?probe=1 lets the scripted browser run read what is drawn. It changes nothing.
    if (new URLSearchParams(window.location.search).has('probe')) {
      (window as unknown as { __travel: () => unknown }).__travel = () => ({
        phase: this.computer.window.phase(),
        lang: this.computer.language(),
        speed: this.state.speed,
        curvature: this.state.curvature,
        runSeconds: this.state.runSeconds,
        ...this.interior.probe(),
        ...this.gauges.probe(),
        audioState: this.mixer.contextState(),
        engineStarted: this.engine.started(),
        engineLoopPlaying: this.mixer.engineLoopPlaying(),
        ...this.computer.probe(),
        ...this.compact.probe(),
        distance: this.state.distance,
        largeNavigator: this.large?.probe() ?? null,
        canvasW: this.scale.width,
      });
    }
    this.game.events.emit('ready');
  }

  /** The tap on the computer or its gear asks for the pause; the phase machine decides whether it counts. */
  protected onComputerTap(): void {
    this.pause();
  }

  private readonly onLeave = (): void => this.pause();
  /** A hidden page opens the pause window with no animation: the Player returns to it already open (AC-09). */
  private readonly onVisibility = (): void => {
    if (document.hidden) this.pause(true);
  };
  private readonly onPauseKey = (e: KeyboardEvent): void => {
    if (e.repeat) return;
    const name = e.code === 'Escape' ? 'Esc' : e.code === 'KeyP' ? 'P' : e.code;
    if (!isPauseKey(name)) return;
    if (this.computer.window.phase() === 'paused') this.resume();
    else this.pause();
  };

  /**
   * A pause trigger. Held controls count as released whether or not the trigger counts, so a key released in another app never
   * stays down. It counts while driving and during the shrink or the roll-back (kept until the move ends); a second one changes nothing.
   */
  private pause(immediate = false): void {
    this.keyboard.clear();
    this.touch?.clear();
    this.resolver.release();
    if (!this.computer.window.requestPause({ reduceMotion: this.computer.reduceMotion(), immediate })) return;
    this.mixer.stopAll();
  }

  private resume(): void {
    // This runs inside the resume key or press, the gesture a browser needs to start a suspended audio context again (AC-22, R6).
    this.mixer.unlockAudio();
    this.computer.window.requestResume({ reduceMotion: this.computer.reduceMotion() });
  }

  /** «Почати знову»: the run is gone and the start screen is open already; «ПОЇХАЛИ!» there begins a new run (AC-24). */
  private restart(): void {
    this.keyboard.clear();
    this.touch?.clear();
    this.resolver.release();
    this.mixer.stopAll();
    this.engine.reset();
    this.state = this.freshState();
    this.rest = 0;
  }

  private freshState(): DriveState {
    return { ...initialDriveState(), distance: this.seedDistance };
  }

  /** The shrink ended: a fresh state at zero speed with the wheel centred (AC-20). */
  protected beginRun(): void {
    this.state = this.freshState();
    this.rest = 0;
    this.keyHint = createKeyHint(this.profile);
    this.best = this.readBest();
    // The run begins in silence: the engine starts at the first gas press (AC-16).
    this.engine.reset();
  }

  private onResumed(): void {
    if (this.computer.window.pausePending()) return;
    if (this.engine.started()) this.mixer.resumeEngine();
  }

  override update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.computer.update(Math.min(dt, FRAME_CAP));

    const accepts = this.computer.window.acceptsCarInput();
    const raw = this.rawInput();
    const { controls } = this.resolver.resolve(raw, accepts);
    if (accepts) {
      const stepped = advance(this.rest, dt);
      this.rest = stepped.remainder;
      const before = this.state.speed;
      for (let i = 0; i < stepped.steps; i++) this.state = update(this.state, controls, SIM_STEP);
      if (this.engine.brakedToStop(before, this.state.speed, controls.brake > 0)) this.mixer.stopAll();
      this.keyHint.observe(controls);
      if (this.engine.observe(controls.gas > 0, true)) this.mixer.startEngine();
      this.mixer.update({ speed: this.state.speed, gas: controls.gas > 0 && controls.brake === 0, brake: controls.brake > 0, dt: stepped.steps * SIM_STEP });
    }
    this.keyHint.update(Math.min(dt, FRAME_CAP));
    this.render(pressedFrom(controls));
  }

  private readBest(): number | null {
    return this.route.status === 'ready' ? bestTimeFor(storage.readBest(this.route.route.id), this.route.route) : null;
  }

  private rawInput(): RawInput {
    const k = this.keyboard.raw();
    const t = this.touch?.raw() ?? NO_INPUT;
    return { left: k.left || t.left, right: k.right || t.right, gas: k.gas || t.gas, brake: k.brake || t.brake };
  }

  private render(pressed: RawInput): void {
    const lang = this.computer.language();
    this.interior.update({ lang, wheel: this.state.wheel, hintAlpha: this.keyHint.alpha(), pressed });
    this.gauges.update(this.state.speed, lang);
    const map = this.route.status === 'ready' ? this.route.map : null;
    this.compact.update({
      lang,
      runSeconds: this.state.runSeconds,
      bestSeconds: this.best,
      distance: this.state.distance,
      warning: map === null ? null : warningAhead(map.terrible, this.state.distance),
    });
  }
}
