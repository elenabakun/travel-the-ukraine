// The car's sounds: engine start, the idle loop that follows speed and gas, and the braking sounds, through an engine bus,
// an effects bus and a limiter (ADR-0003, docs/sound-design.md §3, §7, §11). The rules are in core/car-sound.ts; this applies them.

import type { Scene, Sound, Types } from 'phaser';
import {
  BRAKE_SCRUB_GAIN,
  BRAKE_SKID_GAIN,
  BUS_TRANSITION_SECONDS,
  DUCK_RETURN_SECONDS,
  EFFECTS_LEVEL,
  SQUEAL_FADE_SECONDS,
  createBrakeSoundTracker,
  duckTarget,
  engineBusTarget,
  engineRate,
  pickWithoutRepeat,
  type BrakeSoundTracker,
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
  limiter.threshold.value = -3;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.1;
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

/** ±5% pitch and ±10% volume on every one-shot (sound-design G3). */
const jitter = (spread: number): number => 1 + (Math.random() * 2 - 1) * spread;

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
  private lastStart: string | null = null;
  private lastGas: boolean | null = null;
  private running = false;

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

  /** The shrink ended: the engine start sound, then the idle loop (AC-16). */
  startEngine(): void {
    this.running = true;
    this.lastGas = null;
    if (this.muted()) return;
    const id = pickWithoutRepeat(this.sets.startHealthy, this.lastStart, Math.random);
    const start = id ? this.get('effects', id, { volume: jitter(0.1) }) : null;
    if (id && start) {
      this.lastStart = id;
      start.once('complete', () => this.playIdle());
      start.play();
    } else this.playIdle();
  }

  private playIdle(): void {
    if (!this.running || this.muted()) return;
    const id = this.sets.engineBase[0];
    this.engine ??= id ? this.get('engine', id, { loop: true }) : null;
    if (this.engine && !this.engine.isPlaying) this.engine.play();
  }

  /** After a pause: the idle loop again at the current speed, with no start sound (AC-22). */
  resumeEngine(): void {
    this.running = true;
    // The page may have suspended the audio while it was hidden; this runs inside the resume press.
    if (this.buses?.context.state === 'suspended') void this.buses.context.resume();
    this.lastGas = null;
    this.playIdle();
  }

  update(f: CarFrame): void {
    if (!this.running) return;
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
    (s as Sound.WebAudioSound).setVolume(gain * jitter(0.1));
    (s as Sound.WebAudioSound).setRate(jitter(0.05));
    s.play();
  }

  private duckEngine(): void {
    if (!this.buses) return;
    const { duck, context } = this.buses;
    duck.gain.cancelScheduledValues(context.currentTime);
    duck.gain.setTargetAtTime(duckTarget(true), context.currentTime, 0.02);
    duck.gain.setTargetAtTime(duckTarget(false), context.currentTime + 0.1, DUCK_RETURN_SECONDS / 3);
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

  /** Pause or leaving the run: every car sound stops (AC-21). */
  stopAll(): void {
    this.running = false;
    this.tracker.reset();
    this.engine?.stop();
    this.skid?.stop();
    this.lastGas = null;
    if (this.buses) {
      this.buses.duck.gain.cancelScheduledValues(0);
      this.buses.duck.gain.value = 1;
    }
  }
}
