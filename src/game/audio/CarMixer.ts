// The car's sounds: engine start, the idle loop that follows speed and gas, and the braking sounds, through an engine bus,
// an effects bus and a limiter (ADR-0003, docs/sound-design.md §3, §7, §11). The rules are in core/car-sound.ts; this applies them.

import type { Scene, Sound, Types } from 'phaser';
import {
  BRAKE_SCRUB_GAIN,
  BRAKE_SKID_GAIN,
  BUS_TRANSITION_SECONDS,
  DUCK_ATTACK_SECONDS,
  DUCK_HOLD_SECONDS,
  DUCK_RETURN_SECONDS,
  EFFECTS_LEVEL,
  IDLE_AFTER_START_SECONDS,
  LIMITER,
  ONE_SHOT_PITCH_SPREAD,
  ONE_SHOT_VOLUME_SPREAD,
  SQUEAL_FADE_SECONDS,
  createBrakeSoundTracker,
  createCarSoundSequencer,
  duckTarget,
  engineBusTarget,
  engineRate,
  oneShotJitter,
  pickWithoutRepeat,
  type BrakeSoundTracker,
  type CarSoundCommand,
  type CarSoundSequencer,
} from '../../core/car-sound';
import type { CarSoundSets } from './model/car-sound-sets';

export interface Buses {
  context: AudioContext;
  engine: GainNode;
  duck: GainNode;
  effects: GainNode;
  /** Creates a sound whose output goes into `bus` instead of the master. */
  addTo(bus: 'engine' | 'effects', key: string, config?: Types.Sound.SoundConfig): Sound.BaseSound;
}

interface WebAudioManager {
  context: AudioContext;
  masterMuteNode: GainNode;
  destination: AudioNode;
}
const isWebAudio = (m: unknown): m is WebAudioManager =>
  typeof m === 'object' && m !== null && 'context' in m && 'masterMuteNode' in m && 'destination' in m;

let flatLogged = false;

/** All of the destination handling lives here: two buses and a limiter into Phaser's master mute node (ADR-0003, R1). */
export function createBuses(scene: Scene): Buses | null {
  const manager: unknown = scene.sound;
  if (!isWebAudio(manager)) {
    if (!flatLogged) console.error('car sounds: Web Audio is not available, playing flat sound');
    flatLogged = true;
    return null;
  }
  const ctx = manager.context;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = LIMITER.threshold;
  limiter.knee.value = LIMITER.knee;
  limiter.ratio.value = LIMITER.ratio;
  limiter.attack.value = LIMITER.attack;
  limiter.release.value = LIMITER.release;
  limiter.connect(manager.masterMuteNode);
  const engine = ctx.createGain();
  const duck = ctx.createGain();
  const effects = ctx.createGain();
  effects.gain.value = EFFECTS_LEVEL;
  engine.connect(duck).connect(limiter);
  effects.connect(limiter);
  return {
    context: ctx,
    engine,
    duck,
    effects,
    addTo(bus, key, config) {
      const original = manager.destination;
      manager.destination = bus === 'engine' ? engine : effects;
      try {
        return scene.sound.add(key, config);
      } finally {
        manager.destination = original;
      }
    },
  };
}

const pitchJitter = (): number => oneShotJitter(ONE_SHOT_PITCH_SPREAD, Math.random);
const volumeJitter = (): number => oneShotJitter(ONE_SHOT_VOLUME_SPREAD, Math.random);

export interface CarFrame {
  speed: number;
  gas: boolean;
  brake: boolean;
  dt: number;
}

export class CarMixer {
  private readonly buses: Buses | null;
  private readonly sounds = new Map<string, Sound.BaseSound>();
  private readonly missing = new Set<string>();
  private readonly tracker: BrakeSoundTracker = createBrakeSoundTracker();
  private engine: Sound.BaseSound | null = null;
  private skid: Sound.BaseSound | null = null;
  private readonly sequencer: CarSoundSequencer = createCarSoundSequencer();
  private lastStart: string | null = null;
  private lastGas: boolean | null = null;
  private running = false;
  /** The sounds a pause must silence besides the engine and the squeal: the start sound and the last one-shot. */
  private startSound: Sound.BaseSound | null = null;
  private lastEffect: Sound.BaseSound | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly sets: CarSoundSets,
  ) {
    this.buses = createBuses(scene);
  }

  private muted(): boolean {
    return this.scene.sound.mute;
  }

  /** A sound that cannot be created is logged once with its file name and skipped. */
  private get(bus: 'engine' | 'effects', key: string, config?: Types.Sound.SoundConfig): Sound.BaseSound | null {
    const cached = this.sounds.get(key);
    if (cached) return cached;
    if (this.missing.has(key)) return null;
    try {
      if (!this.scene.cache.audio.exists(key)) throw new Error('not loaded');
      const s = this.buses ? this.buses.addTo(bus, key, config) : this.scene.sound.add(key, config);
      this.sounds.set(key, s);
      return s;
    } catch {
      this.missing.add(key);
      console.error(`car sound ${key}: the file could not be loaded`);
      return null;
    }
  }

  private ramp(node: GainNode | undefined, target: number, seconds: number): void {
    if (!node || !this.buses) return;
    // setTargetAtTime reaches about 95% after three time constants.
    node.gain.setTargetAtTime(target, this.buses.context.currentTime, seconds / 3);
  }

  /** The shrink ended: the engine start sound, then the idle loop within 1 s (AC-16, S3). The order is the sequencer's. */
  startEngine(): void {
    this.running = true;
    this.lastGas = null;
    this.apply(this.sequencer.runBegin(this.startOptions()));
  }

  /** Starts a suspended audio context again; call it inside a key press or a pointer press (browsers allow it only then). */
  unlockAudio(): void {
    if (this.buses?.context.state === 'suspended') void this.buses.context.resume();
  }

  /** The state of the audio context, for the scripted browser run (`?probe=1`); read-only. */
  contextState(): string {
    return this.buses?.context.state ?? 'none';
  }

  /** Whether the idle loop is playing now, for the scripted browser run (`?probe=1`); read-only. */
  engineLoopPlaying(): boolean {
    return this.engine?.isPlaying ?? false;
  }

  /** After a pause: the idle loop again at the current speed, with no start sound (AC-22).  */
  resumeEngine(): void {
    this.running = true;
    this.lastGas = null;
    this.apply(this.sequencer.resume(this.startOptions()));
  }

  /** The start sound that would be played now, picked without repeating the last one; its length drives the sequencer. */
  private startOptions(): { muted: boolean; startSeconds: number | null } {
    const muted = this.muted();
    if (muted) return { muted, startSeconds: null };
    const id = pickWithoutRepeat(this.sets.startHealthy, this.lastStart, Math.random);
    const start = id ? this.get('effects', id, { volume: volumeJitter() }) : null;
    this.startSound = start;
    if (id && start) this.lastStart = id;
    return { muted, startSeconds: start ? start.duration || IDLE_AFTER_START_SECONDS : null };
  }

  private apply(commands: CarSoundCommand[]): void {
    for (const c of commands) {
      if (c === 'play-start') {
        const start = this.startSound as Sound.WebAudioSound | null;
        start?.setRate(pitchJitter());
        start?.setVolume(volumeJitter());
        start?.play();
      } else if (c === 'play-idle') this.playIdle();
      else this.silence();
    }
  }

  private playIdle(): void {
    const id = this.sets.engineBase[0];
    this.engine ??= id ? this.get('engine', id, { loop: true }) : null;
    if (this.engine && !this.engine.isPlaying) this.engine.play();
  }

  update(f: CarFrame): void {
    if (!this.running) return;
    this.apply(this.sequencer.tick(f.dt, this.muted()));
    if (this.muted()) return;
    if (this.engine?.isPlaying) {
      (this.engine as Sound.WebAudioSound).setRate(engineRate(f.speed));
      if (f.gas !== this.lastGas) {
        this.lastGas = f.gas;
        this.ramp(this.buses?.engine, engineBusTarget(f.gas), BUS_TRANSITION_SECONDS);
      }
    }
    const event = this.tracker.step(f.brake, f.speed, f.dt);
    if (event === 'scrub') this.effect(this.sets.brakeScrub[0], BRAKE_SCRUB_GAIN);
    else if (event === 'skid-start') this.startSkid();
    else if (event === 'skid-stop') this.stopSkid();
  }

  /** One-shot effect: the engine bus ducks while it starts (G4). */
  private effect(id: string | undefined, gain: number): void {
    const s = id ? this.get('effects', id) : null;
    if (!s) return;
    this.duckEngine();
    (s as Sound.WebAudioSound).setVolume(gain * volumeJitter());
    (s as Sound.WebAudioSound).setRate(pitchJitter());
    this.lastEffect = s;
    s.play();
  }

  private duckEngine(): void {
    if (!this.buses) return;
    const { duck, context } = this.buses;
    duck.gain.cancelScheduledValues(context.currentTime);
    duck.gain.setTargetAtTime(duckTarget(true), context.currentTime, DUCK_ATTACK_SECONDS);
    duck.gain.setTargetAtTime(duckTarget(false), context.currentTime + DUCK_HOLD_SECONDS, DUCK_RETURN_SECONDS / 3);
  }

  private startSkid(): void {
    const id = this.sets.brakeSkid[0];
    this.skid ??= id ? this.get('effects', id, { loop: true, volume: 0 }) : null;
    if (!this.skid) return;
    this.duckEngine();
    (this.skid as Sound.WebAudioSound).setVolume(0);
    this.skid.play();
    this.fadeSkid(BRAKE_SKID_GAIN, false);
  }

  private stopSkid(): void {
    if (this.skid?.isPlaying) this.fadeSkid(0, true);
  }

  private fadeSkid(to: number, stopAfter: boolean): void {
    const skid = this.skid;
    if (!skid) return;
    this.scene.tweens.killTweensOf(skid);
    this.scene.tweens.add({
      targets: skid,
      volume: to,
      duration: SQUEAL_FADE_SECONDS * 1000,
      onComplete: () => {
        if (stopAfter) skid.stop();
      },
    });
  }

  /** Pause or leaving the run: every car sound stops, the start sound and a scrub that is still playing too (AC-21). */
  stopAll(): void {
    this.running = false;
    this.tracker.reset();
    this.apply(this.sequencer.pause());
  }

  private silence(): void {
    this.engine?.stop();
    this.skid?.stop();
    this.startSound?.stop();
    this.lastEffect?.stop();
    this.lastGas = null;
    if (this.buses) {
      this.buses.duck.gain.cancelScheduledValues(0);
      this.buses.duck.gain.value = 1;
    }
  }
}
