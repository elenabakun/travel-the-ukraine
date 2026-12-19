import { describe, expect, it } from 'vitest';
import sounds from '../../../../public/assets/sounds.json';
import { carSoundSets } from './car-sound-sets';

describe('car sound sets from sounds.json (G6: sets are data)', () => {
  it('picks the engine loop, the healthy starts, the scrub and the skid loop by set and file', () => {
    const sets = carSoundSets({
      ENGINE_BASE: [{ id: 'e1' }],
      START_HEALTHY: [{ id: 's1' }, { id: 's2' }],
      BRAKE: [{ id: 'brake-scrub' }, { id: 'brake-skid-loop' }],
    });
    expect(sets).toEqual({ engineBase: ['e1'], startHealthy: ['s1', 's2'], brakeScrub: ['brake-scrub'], brakeSkid: ['brake-skid-loop'] });
  });
  it('a missing set gives an empty list, not an error', () => {
    expect(carSoundSets({})).toEqual({ engineBase: [], startHealthy: [], brakeScrub: [], brakeSkid: [] });
  });
  it('finds every set in the shipped sounds.json', () => {
    const sets = carSoundSets(sounds as never);
    expect(sets.engineBase.length).toBeGreaterThan(0);
    expect(sets.startHealthy.length).toBeGreaterThan(0);
    expect(sets.brakeScrub).toEqual(['brake-scrub']);
    expect(sets.brakeSkid).toEqual(['brake-skid-loop']);
  });
});
