// Which sound ids the car mixer plays, chosen from the sets of `sounds.json` (sound-design G6: sets are data, not code).
/** The sound-file ids of each set the mixer uses. */
export interface CarSoundSets {
  engineBase: string[];
  startHealthy: string[];
  brakeScrub: string[];
  brakeSkid: string[];
}

type SoundsJson = Record<string, ReadonlyArray<{ id: string }> | undefined>;

const ids = (json: SoundsJson, set: string, only?: (id: string) => boolean): string[] =>
  (json[set] ?? []).map((s) => s.id).filter((id) => only?.(id) ?? true);

export function carSoundSets(json: SoundsJson): CarSoundSets {
  return {
    engineBase: ids(json, 'ENGINE_BASE'),
    startHealthy: ids(json, 'START_HEALTHY'),
    brakeScrub: ids(json, 'BRAKE', (id) => id.includes('scrub')),
    brakeSkid: ids(json, 'BRAKE', (id) => id.includes('skid')),
  };
}
