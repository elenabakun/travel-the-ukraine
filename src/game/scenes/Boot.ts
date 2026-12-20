import { Scene } from 'phaser';
import { INTERIOR_SPRITES } from '../interior/InteriorView';
import { parseRouteSummary } from '../../core/route-summary';
import routeJson from '../../content/routes/sosonka-hai.json';
import type { RouteLoad } from '../onboard/model/start-screen';

const ROUTE_FILE = 'src/content/routes/sosonka-hai.json';
const LOADED_SOUND_SETS = ['UI', 'START_HEALTHY', 'ENGINE_BASE', 'BRAKE'] as const;
interface SoundEntry {
  id: string;
  file: string;
}

// Loads the assets and the route once, then starts the race scene, which opens the on-board computer on its start screen.
export class Boot extends Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.setPath(`${import.meta.env.BASE_URL}assets/`);
    this.load.on('loaderror', (file: { src: string }) => console.error(`asset ${file.src}: could not be loaded`));
    for (const name of INTERIOR_SPRITES) this.load.image(name, `images/interior/${name}.webp`);
    this.load.json('sounds', 'sounds.json');
    this.load.once('filecomplete-json-sounds', () => {
      const sets = this.cache.json.get('sounds') as Record<string, SoundEntry[]>;
      for (const set of LOADED_SOUND_SETS) for (const s of sets[set] ?? []) this.load.audio(s.id, s.file);
    });
  }

  create(): void {
    // Visual test mode: ?route=broken drops a required field so the error state can be photographed.
    const broken = new URLSearchParams(window.location.search).get('route') === 'broken';
    const parsed = parseRouteSummary(broken ? { ...routeJson, names: undefined } : routeJson);
    let route: RouteLoad;
    if (parsed.ok) route = { status: 'ready', route: parsed.route };
    else {
      console.error(`${ROUTE_FILE}: ${parsed.error}`);
      route = { status: 'failed' };
    }
    this.scene.start('Race', { route });
  }
}
