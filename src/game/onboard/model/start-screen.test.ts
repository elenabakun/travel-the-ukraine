import { describe, expect, it, vi } from 'vitest';
import { createPreferences } from './preferences';
import { createStartScreen, type RouteLoad, type StartScreenDeps } from './start-screen';
import { contains, DIM_ALPHA, KEY_HINT_SCALE, MIN_HIT_REF_PX, startButtons, type ButtonId } from './start-layout';
import { WINDOW_MOVE_SECONDS, createWindowPhase } from './window-phase';

const route: RouteLoad = {
  status: 'ready',
  route: {
    id: 'sosonka-hai',
    version: 'v1',
    lengthMetres: 12000,
    names: { from: { uk: 'Сосонка', en: 'Sosonka', ukGenitive: 'Сосонки' }, to: { uk: 'Гай', en: 'Hai', ukGenitive: 'Гаю' } },
    zones: [
      { from: 0, to: 6000, level: 'good' },
      { from: 6000, to: 12000, level: 'terrible' },
    ],
  },
};

function setup(over: Partial<StartScreenDeps> & { saved?: unknown; unlocked?: boolean; browser?: string } = {}) {
  const played: string[] = [];
  let unlocked = over.unlocked ?? true;
  const waiting: Array<() => void> = [];
  const store: { settings: unknown; best: unknown } = { settings: over.saved, best: undefined };
  const preferences = createPreferences({
    readSettings: () => store.settings,
    saveSettings: (s) => void (store.settings = s),
    browserLanguage: () => over.browser ?? 'uk-UA',
    audioUnlocked: () => unlocked,
    onceUnlocked: (cb) => waiting.push(cb),
    play: (n) => void played.push(n),
  });
  const startRun = vi.fn();
  const deps: StartScreenDeps = {
    route,
    savedBest: () => store.best,
    preferences,
    settingsAvailable: true,
    window: createWindowPhase({ onRunBegin: startRun }),
    ...over,
  };
  const screen = createStartScreen(deps, 'desktop');
  return {
    screen,
    played,
    startRun,
    store,
    preferences,
    unlock() {
      unlocked = true;
      waiting.splice(0).forEach((cb) => cb());
    },
  };
}
const btn = (s: ReturnType<typeof setup>['screen'], id: ButtonId) => s.view().buttons.find((b) => b.id === id)!;

describe('AC-01 content state', () => {
  it('is open at once with the title, greeting, route line and road word in Ukrainian', () => {
    const { screen } = setup();
    const v = screen.view();
    expect(screen.phase()).toBe('start-open');
    expect(v.title).toBe('Подорож Україною');
    expect(v.greeting).toBe('Привіт! Сьогодні їдемо з Сосонки до Гаю.');
    expect(v.routeLine).toBe('Сосонка → Гай · 12 км');
    expect(v.message).toBeNull();
    expect(v.focused).toBe('start');
  });
  it('follows the language at once, place names included (AC-10)', () => {
    const { screen, preferences, played } = setup();
    screen.pointerDown(...center(startButtons('desktop').lang.hit, 'right'));
    expect(preferences.language()).toBe('en');
    const v = screen.view();
    expect(v.title).toBe('Travel the Ukraine');
    expect(v.greeting).toBe('Hi! Today we drive from Sosonka to Hai.');
    expect(v.routeLine).toBe('Sosonka → Hai · 12 km');
    expect(played).toEqual(['ui-click']);
  });
});

function center(r: { x: number; y: number; w: number; h: number }, side: 'mid' | 'right' = 'mid'): [number, number] {
  return [side === 'right' ? r.x + r.w * 0.8 : r.x + r.w / 2, r.y + r.h / 2];
}

describe('AC-02 / AC-03 card lines', () => {
  it('gives the road word key and colour', () => {
    expect(setup().screen.view().roadWord).toEqual({ text: 'дорога: дуже погана', tone: 'bad' });
  });
  it('shows the saved best time, or the empty line, per language', () => {
    const a = setup();
    a.store.best = { time: 187, routeVersion: 'v1' };
    a.screen.open();
    expect(a.screen.view().bestLine).toBe('РЕКОРД 03:07');
    const b = setup({ browser: 'en-US' });
    expect(b.screen.view().bestLine).toBe('BEST —:—');
    b.store.best = { time: 187, routeVersion: 'old' };
    b.screen.open();
    expect(b.screen.view().bestLine).toBe('BEST —:—');
  });
});

describe('AC-06 start', () => {
  it('Enter confirms, collapses over 0.3 s, then starts the run once', () => {
    const { screen, played, startRun } = setup();
    screen.key('Enter');
    expect(played).toEqual(['ui-confirm']);
    expect(screen.phase()).toBe('collapsing');
    screen.update(WINDOW_MOVE_SECONDS / 2);
    expect(startRun).not.toHaveBeenCalled();
    expect(screen.acceptsCarInput()).toBe(false);
    screen.update(WINDOW_MOVE_SECONDS);
    expect(startRun).toHaveBeenCalledTimes(1);
    expect(screen.acceptsCarInput()).toBe(true);
  });
  it('a pointer press on the start button does the same, and a second press is ignored', () => {
    const { screen, played, startRun } = setup();
    const p = center(startButtons('desktop').start.hit);
    screen.pointerDown(...p);
    screen.pointerDown(...p);
    screen.key('Enter');
    screen.update(1);
    expect(played).toEqual(['ui-confirm']);
    expect(startRun).toHaveBeenCalledTimes(1);
  });
  it('ignores keys while collapsing', () => {
    const { screen, played } = setup();
    screen.key('Enter');
    screen.key('Tab');
    expect(played).toEqual(['ui-confirm']);
  });
  it('uses the fade when reduce motion is saved', () => {
    const { screen } = setup({ saved: { reduceMotion: true } });
    screen.key('Enter');
    screen.update(0.15);
    expect(screen.phase()).toBe('driving');
  });
});

describe('AC-07 route failed', () => {
  const failed = (extra: object = {}) => setup({ route: { status: 'failed' }, ...extra });
  it('shows only the message, no names, length or road word, and the start inactive', () => {
    const { screen } = failed();
    const v = screen.view();
    expect(v.message).toBe('Не вдалося завантажити маршрут');
    expect(v.greeting).toBeNull();
    expect(v.routeLine).toBeNull();
    expect(v.roadWord).toBeNull();
    expect(v.bestLine).toBeNull();
    expect(btn(screen, 'start').enabled).toBe(false);
  });
  it('Enter and a click play the unavailable sound and start nothing', () => {
    const { screen, played, startRun } = failed();
    screen.key('Enter');
    screen.pointerDown(...center(startButtons('desktop').start.hit));
    screen.update(1);
    expect(played).toEqual(['ui-error', 'ui-error']);
    expect(startRun).not.toHaveBeenCalled();
    expect(screen.phase()).toBe('start-open');
  });
});

describe('AC-08 sound gate', () => {
  it('is silent before the first gesture for focus moves, and a start press waits for the unlock', () => {
    const { screen, played, unlock } = setup({ unlocked: false });
    screen.key('Tab');
    expect(played).toEqual([]);
    screen.key('ShiftTab');
    screen.key('Enter');
    expect(played).toEqual([]);
    unlock();
    expect(played).toEqual(['ui-confirm']);
  });
});

describe('AC-09 focus and keys', () => {
  it('starts on «start» and visits every button with Tab, Shift+Tab and arrows', () => {
    const { screen, played } = setup();
    const order: string[] = [screen.view().focused];
    for (let i = 0; i < 4; i++) {
      screen.key('Tab');
      order.push(screen.view().focused);
    }
    expect(order).toEqual(['start', 'lang', 'sound', 'settings', 'start']);
    screen.key('ShiftTab');
    expect(screen.view().focused).toBe('settings');
    screen.key('ArrowLeft');
    expect(screen.view().focused).toBe('sound');
    screen.key('ArrowRight');
    screen.key('ArrowDown');
    screen.key('ArrowUp');
    expect(screen.view().focused).toBe('settings');
    expect(played.every((s) => s === 'ui-select')).toBe(true);
    expect(played).toHaveLength(9);
  });
  it('Enter and Space press only the focused button', () => {
    const { screen, played, preferences } = setup();
    screen.key('Tab');
    screen.key('Space');
    expect(preferences.language()).toBe('en');
    screen.key('Tab');
    screen.key('Enter');
    expect(preferences.muted()).toBe(true);
    expect(screen.phase()).toBe('start-open');
    expect(played.filter((s) => s === 'ui-click')).toHaveLength(2);
  });
});

describe('AC-12 mute button', () => {
  it('toggles the muted flag and shows it', () => {
    const { screen, preferences } = setup();
    screen.pointerDown(...center(startButtons('desktop').sound.hit));
    expect(preferences.muted()).toBe(true);
    expect(screen.view().muted).toBe(true);
    screen.pointerDown(...center(startButtons('desktop').sound.hit));
    expect(screen.view().muted).toBe(false);
  });
});

describe('AC-13 / AC-14 settings', () => {
  it('opens the settings page and Back or Esc returns with state as left', () => {
    const { screen, preferences } = setup();
    screen.pointerDown(...center(startButtons('desktop').settings.hit));
    expect(screen.view().page).toBe('settings');
    expect(screen.view().buttons.map((b) => b.id)).toEqual(['back']);
    screen.key('Esc');
    expect(screen.view().page).toBe('start');
    preferences.setLanguage('en');
    expect(screen.view().focused).toBe('settings');
    screen.key('Enter');
    expect(screen.view().page).toBe('settings');
    screen.key('Enter');
    expect(screen.view().page).toBe('start');
    expect(preferences.language()).toBe('en');
  });
  it('is inactive when the settings content is unavailable', () => {
    const { screen, played } = setup({ settingsAvailable: false });
    expect(btn(screen, 'settings').enabled).toBe(false);
    screen.pointerDown(...center(startButtons('desktop').settings.hit));
    expect(played).toEqual(['ui-error']);
    expect(screen.view().page).toBe('start');
  });
});

describe('AC-15 nothing changes by itself', () => {
  it('ignores Esc, P and a pause request (blur, hidden)', () => {
    const window = createWindowPhase();
    const { screen, played, startRun } = setup({ window });
    const before = JSON.stringify(screen.view());
    screen.key('Esc');
    screen.key('P');
    screen.key('p');
    expect(window.requestPause({ reduceMotion: false })).toBe(false);
    screen.update(5);
    expect(JSON.stringify(screen.view())).toBe(before);
    expect(played).toEqual([]);
    expect(startRun).not.toHaveBeenCalled();
    expect(screen.phase()).toBe('start-open');
  });
});

describe('AC-16 return from a drive', () => {
  it('re-opens at once, without collapse, with the refreshed best time', () => {
    const { screen, store, startRun } = setup();
    screen.key('Enter');
    screen.update(1);
    expect(screen.phase()).toBe('driving');
    store.best = { time: 150, routeVersion: 'v1' };
    screen.open();
    expect(screen.phase()).toBe('start-open');
    expect(screen.view().progress).toBe(0);
    expect(screen.view().bestLine).toBe('РЕКОРД 02:30');
    expect(screen.view().focused).toBe('start');
    expect(startRun).toHaveBeenCalledTimes(1);
  });
});

describe('named default values (spec AC-04, onboard-computer §2)', () => {
  it('has the dimming and the key hint scale', () => {
    expect(DIM_ALPHA).toBe(0.5);
    expect(KEY_HINT_SCALE).toBe(0.82);
  });
});

describe('touch targets (spec §6, phone)', () => {
  it('every hit zone is at least 140 reference px on its shorter side and none overlap', () => {
    const buttons = startButtons('phone');
    const ids = Object.keys(buttons) as ButtonId[];
    for (const id of ids) {
      const { hit, painted } = buttons[id];
      expect(Math.min(hit.w, hit.h)).toBeGreaterThanOrEqual(MIN_HIT_REF_PX);
      expect(contains(hit, painted.x + painted.w / 2, painted.y + painted.h / 2)).toBe(true);
    }
    for (const a of ids)
      for (const b of ids) {
        if (a >= b) continue;
        const A = buttons[a].hit;
        const B = buttons[b].hit;
        const overlap = A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h;
        expect([a, b, overlap]).toEqual([a, b, false]);
      }
  });
});
