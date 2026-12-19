// The one scene of the control panel (ADR-0001, ADR-0002): draws the interior from load, owns the loop
//   resolve controls through the gate → fixed steps of the pure model → render from the state.
// The renderer never changes the state; core never sees a device.

import { Scene } from 'phaser';
import { bestTimeFor } from '../../core/best-time';
import { initialDriveState, SIM_STEP, update, type DriveState } from '../../core/drive';
import { advance } from '../../core/stepper';
import { storage } from '../storage/browser-storage';
import { CompactScreenView } from '../onboard/CompactScreenView';
import { OnBoardComputer } from '../onboard/OnBoardComputer';
import type { RouteLoad } from '../onboard/model/start-screen';
import { CurvatureReadout } from '../interior/CurvatureReadout';
import { Gauges } from '../interior/Gauges';
import { InteriorView } from '../interior/InteriorView';
import { KeyboardInput } from '../input/KeyboardInput';
import { TouchInput } from '../input/TouchInput';
import { createKeyHint, type KeyHint } from '../input/model/key-hint';
import type { LayoutProfile } from '../input/model/layout-profile';
import { createControlResolver, type RawInput } from '../input/model/resolve-controls';

export interface RaceData {
  route: RouteLoad;
}

const NO_INPUT: RawInput = { left: false, right: false, gas: false, brake: false };

export class Race extends Scene {
  private state: DriveState = initialDriveState();
  private rest = 0;
  private profile: LayoutProfile = 'desktop';
  private route: RouteLoad = { status: 'failed' };
  private computer!: OnBoardComputer;
  private interior!: InteriorView;
  private gauges!: Gauges;
  private readout!: CurvatureReadout;
  private compact!: CompactScreenView;
  private keyboard!: KeyboardInput;
  private touch: TouchInput | null = null;
  private keyHint!: KeyHint;
  private readonly resolver = createControlResolver();

  constructor() {
    super('Race');
  }

  init(data: RaceData): void {
    this.route = data.route;
    this.profile = this.registry.get('profile') as LayoutProfile;
  }

  create(): void {
    this.state = initialDriveState();
    this.rest = 0;
    this.keyHint = createKeyHint(this.profile);
    // The whole panel is drawn from load, so it is visible behind the start window and while it shrinks.
    this.interior = new InteriorView(this, this.profile);
    const layout = this.interior.layout;
    this.gauges = new Gauges(this, layout.cluster);
    this.readout = new CurvatureReadout(this, layout.curvaturePlate);
    this.compact = new CompactScreenView(this, layout.centreScreen, () => this.onComputerTap());
    this.keyboard = new KeyboardInput();
    this.touch = this.profile === 'phone' ? new TouchInput(this) : null;
    this.computer = new OnBoardComputer(this, this.route, this.profile, { onRunBegin: () => this.beginRun() });
    this.events.once('shutdown', () => this.keyboard.destroy());
    this.game.events.emit('ready');
  }

  /** The tap on the computer or its gear asks for the pause; the phase machine decides whether it counts (wired with the pause window). */
  protected onComputerTap(): void {}

  /** The shrink ended: a fresh state at zero speed with the wheel centred (AC-20). */
  protected beginRun(): void {
    this.state = initialDriveState();
    this.rest = 0;
    this.keyHint = createKeyHint(this.profile);
  }

  override update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.computer.update(Math.min(dt, 0.1));

    const accepts = this.computer.window.acceptsCarInput();
    const raw = this.rawInput();
    const { controls } = this.resolver.resolve(raw, accepts);
    if (accepts) {
      const stepped = advance(this.rest, dt);
      this.rest = stepped.remainder;
      for (let i = 0; i < stepped.steps; i++) this.state = update(this.state, controls, SIM_STEP);
      this.keyHint.observe(controls);
    }
    this.keyHint.update(Math.min(dt, 0.1));
    this.render(raw);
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
    this.readout.update(this.state.curvature, lang);
    const best = this.route.status === 'ready' ? bestTimeFor(storage.readBest(this.route.route.id), this.route.route) : null;
    this.compact.update({ lang, runSeconds: this.state.runSeconds, bestSeconds: best });
  }
}
