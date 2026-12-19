import { Scene } from 'phaser';
import { parseRouteSummary } from '../../core/route-summary';
import routeJson from '../../content/routes/sosonka-hai.json';
import { OnBoardComputer } from '../onboard/OnBoardComputer';
import type { RouteLoad } from '../onboard/model/start-screen';
import type { LayoutProfile } from '../input/model/layout-profile';

const ROUTE_FILE = 'src/content/routes/sosonka-hai.json';
const MENU_SOUNDS = ['UI', 'START_HEALTHY'] as const;
interface SoundEntry {
  id: string;
  file: string;
}

// Loads the assets and the route once, then opens the on-board computer on its start screen.
export class Boot extends Scene {
  private computer?: OnBoardComputer;
  private lastEngineStart = '';

  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.setPath(`${import.meta.env.BASE_URL}assets/`);
    this.load.image('key-hint-uk', 'images/interior/key-hint-uk.webp');
    this.load.image('key-hint-en', 'images/interior/key-hint-en.webp');
    this.load.json('sounds', 'sounds.json');
    this.load.once('filecomplete-json-sounds', () => {
      const sets = this.cache.json.get('sounds') as Record<string, SoundEntry[]>;
      for (const set of MENU_SOUNDS) for (const s of sets[set] ?? []) this.load.audio(s.id, s.file);
    });
  }

  create(): void {
    const profile = this.registry.get('profile') as LayoutProfile;
    // Visual test mode: ?route=broken drops a required field so the error state can be photographed.
    const broken = new URLSearchParams(window.location.search).get('route') === 'broken';
    const parsed = parseRouteSummary(broken ? { ...routeJson, names: undefined } : routeJson);
    let route: RouteLoad;
    if (parsed.ok) route = { status: 'ready', route: parsed.route };
    else {
      console.error(`${ROUTE_FILE}: ${parsed.error}`);
      route = { status: 'failed' };
    }
    this.computer = new OnBoardComputer(this, route, profile, { onRunBegin: () => this.beginRun() });
    this.game.events.emit('ready');
  }

  update(_time: number, delta: number): void {
    this.computer?.update(Math.min(delta, 100) / 1000);
  }

  // Stand-in for the race scene (roadmap steps 2-3): the run begins at place A with the car at 100% and the engine starts.
  private beginRun(): void {
    console.info('run begins: place A, car 100%');
    const healthy = ['start-healthy-1', 'start-healthy-2'].filter((id) => id !== this.lastEngineStart);
    this.lastEngineStart = healthy[Math.floor(Math.random() * healthy.length)];
    this.sound.play(this.lastEngineStart);
  }
}
