import { Scene } from 'phaser';
import { INTERIOR_SPRITES } from '../interior/InteriorView';
import { loadRoute } from '../../core/route-load';
import routeJson from '../../content/routes/sosonka-hai.json';
import type { RouteLoad } from '../onboard/model/start-screen';

const ROUTE_FILE = 'sosonka-hai.json';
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
    // Visual test mode: ?route=broken drops the required lane count so the error state can be photographed;
    // ?route=second loads a second route (a fixture in src/content/test-routes, never one the game loads on its own).
    const seed = new URLSearchParams(window.location.search).get('route');
    if (seed === 'second') {
      void import('../../content/test-routes/second-route.json').then((m) => this.begin('second-route.json', m.default));
      return;
    }
    this.begin(ROUTE_FILE, seed === 'broken' ? { ...routeJson, lanes: undefined } : routeJson);
  }

  private begin(fileName: string, raw: unknown): void {
    const parsed = loadRoute(fileName, raw);
    let route: RouteLoad;
    if (parsed.ok) route = { status: 'ready', route: parsed.summary, source: parsed.route, map: parsed.map };
    else {
      console.error(parsed.error);
      route = { status: 'failed' };
    }
    this.scene.start('Race', { route });
  }
}
