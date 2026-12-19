import { describe, expect, it } from 'vitest';
import {
  BRAKE_HOLD_SECONDS,
  BRAKE_NORMAL_MIN_SPEED,
  BRAKE_EXTREME_MIN_SPEED,
  BRAKE_SCRUB_GAIN,
  BRAKE_SKID_GAIN,
  BUS_TRANSITION_SECONDS,
  DUCK_LEVEL,
  DUCK_RETURN_SECONDS,
  EFFECTS_LEVEL,
  ENGINE_BUS_GAS,
  ENGINE_BUS_NO_GAS,
  SQUEAL_FADE_SECONDS,
  SQUEAL_STOP_SPEED,
  brakingClass,
  createBrakeSoundTracker,
  duckTarget,
  engineBusTarget,
  engineRate,
  pickWithoutRepeat,
} from './car-sound';

describe('default values (sound-design.md)', () => {
  it('gas bus 100%, released 45%, 0.15 s', () => {
    expect(ENGINE_BUS_GAS).toBe(1);
    expect(ENGINE_BUS_NO_GAS).toBe(0.45);
    expect(BUS_TRANSITION_SECONDS).toBe(0.15);
  });
  it('duck to 60%, back within 0.3 s, effects at 1.4×', () => {
    expect(DUCK_LEVEL).toBe(0.6);
    expect(DUCK_RETURN_SECONDS).toBe(0.3);
    expect(EFFECTS_LEVEL).toBe(1.4);
  });
  it('braking limits: 0.5 s, 30 km/h, 100 km/h, gains 0.7 and 0.35', () => {
    expect(BRAKE_HOLD_SECONDS).toBe(0.5);
    expect(BRAKE_NORMAL_MIN_SPEED).toBe(30);
    expect(BRAKE_EXTREME_MIN_SPEED).toBe(100);
    expect(BRAKE_SCRUB_GAIN).toBe(0.7);
    expect(BRAKE_SKID_GAIN).toBe(0.35);
  });
});

describe('engineRate (AC-16)', () => {
  it('is 0.75 standing and 2.0 at 160 km/h', () => {
    expect(engineRate(0)).toBe(0.75);
    expect(engineRate(160)).toBe(2);
  });
  it('rises with speed', () => {
    expect(engineRate(80)).toBeCloseTo(1.375, 9);
    expect(engineRate(100)).toBeGreaterThan(engineRate(50));
  });
  it('clamps out-of-range speed', () => {
    expect(engineRate(-5)).toBe(0.75);
    expect(engineRate(400)).toBe(2);
  });
});

describe('engineBusTarget (AC-16)', () => {
  it('is 100% with gas and 45% without, clearly different', () => {
    expect(engineBusTarget(true)).toBe(1);
    expect(engineBusTarget(false)).toBe(0.45);
  });
});

describe('duckTarget', () => {
  it('drops to 60% while an effect starts, else 100%', () => {
    expect(duckTarget(true)).toBe(0.6);
    expect(duckTarget(false)).toBe(1);
  });
});

describe('brakingClass (AC-17)', () => {
  it('held 0.4 s is light', () => expect(brakingClass(0.4, 80)).toBe('light'));
  it('speed under 30 is light', () => expect(brakingClass(2, 29.9)).toBe('light'));
  it('0.5 s at 30 km/h is normal', () => expect(brakingClass(0.5, 30)).toBe('normal'));
  it('0.5 s at exactly 100 km/h is still normal', () => expect(brakingClass(1, 100)).toBe('normal'));
  it('0.5 s above 100 km/h is extreme', () => expect(brakingClass(0.5, 100.1)).toBe('extreme'));
});

describe('pickWithoutRepeat', () => {
  const set = ['a', 'b', 'c'];
  it('never returns the last file when there is a choice', () => {
    for (const r of [0, 0.3, 0.5, 0.99]) expect(pickWithoutRepeat(set, 'b', () => r)).not.toBe('b');
  });
  it('can return every other file', () => {
    const got = new Set([0, 0.99].map((r) => pickWithoutRepeat(set, 'b', () => r)));
    expect(got).toEqual(new Set(['a', 'c']));
  });
  it('with no last file picks from the whole set', () => {
    expect(pickWithoutRepeat(set, null, () => 0.99)).toBe('c');
  });
  it('a set with one file returns it, no error', () => {
    expect(pickWithoutRepeat(['x'], 'x', () => 0.5)).toBe('x');
  });
  it('an empty set returns null', () => {
    expect(pickWithoutRepeat([], null, () => 0.5)).toBeNull();
  });
});

describe('squeal limits (sound-design §7)', () => {
  it('the squeal fades in and out over 0.2 s and stops below 40 km/h', () => {
    expect(SQUEAL_FADE_SECONDS).toBe(0.2);
    expect(SQUEAL_STOP_SPEED).toBe(40);
  });
});

describe('brake sound tracker (AC-17)', () => {
  const hold = (t: ReturnType<typeof createBrakeSoundTracker>, seconds: number, speed: number) => {
    const events: string[] = [];
    for (let i = 0; i < Math.round(seconds / 0.01); i++) {
      const e = t.step(true, speed, 0.01);
      if (e) events.push(e);
    }
    return events;
  };

  it('a light brake (held 0.4 s) makes no sound', () => {
    expect(hold(createBrakeSoundTracker(), 0.4, 80)).toEqual([]);
  });
  it('below 30 km/h makes no sound however long it is held', () => {
    expect(hold(createBrakeSoundTracker(), 3, 29)).toEqual([]);
  });
  it('a normal brake plays one scrub when 0.5 s is reached, and only once', () => {
    expect(hold(createBrakeSoundTracker(), 2, 60)).toEqual(['scrub']);
  });
  it('an extreme brake starts the squeal, which stops when the brake is released', () => {
    const t = createBrakeSoundTracker();
    expect(hold(t, 1, 120)).toEqual(['skid-start']);
    expect(t.step(false, 100, 0.01)).toBe('skid-stop');
    expect(t.step(false, 100, 0.01)).toBeNull();
  });
  it('the squeal stops when the speed drops below 40 km/h while the brake is held', () => {
    const t = createBrakeSoundTracker();
    hold(t, 1, 120);
    expect(t.step(true, 39, 0.01)).toBe('skid-stop');
    expect(t.step(true, 39, 0.01)).toBeNull();
  });
  it('releasing and pressing again starts a new count', () => {
    const t = createBrakeSoundTracker();
    expect(hold(t, 1, 60)).toEqual(['scrub']);
    t.step(false, 60, 0.01);
    expect(hold(t, 0.4, 60)).toEqual([]);
    expect(hold(t, 0.2, 60)).toEqual(['scrub']);
  });
  it('reset stops a running squeal', () => {
    const t = createBrakeSoundTracker();
    hold(t, 1, 120);
    expect(t.reset()).toBe('skid-stop');
    expect(t.reset()).toBeNull();
  });
});
