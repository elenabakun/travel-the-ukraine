// The whole logic of the start screen, Phaser-free (welcome-screen ADR-0002): what is shown, what each press does,
// what is inactive. The view reads `view()` and draws; it plays the sounds the preferences model lets through.

import { bestTimeFor, formatBestTime } from '../../../core/best-time';
import { roadQualityWord, type RoadQualityWord } from '../../../core/road-quality';
import type { RouteMap } from '../../../core/route-map';
import type { RouteSummary } from '../../../core/route-summary';
import type { Route } from '../../../core/route/route';
import { t, type Lang } from '../../../content/i18n';
import type { LayoutProfile } from '../../input/model/layout-profile';
import { createFocus, type FocusIntent } from './focus';
import type { Preferences } from './preferences';
import type { WindowPhase, WindowPhaseMachine } from './window-phase';
import { contains, startButtons, type ButtonId, type Rect, type ScreenMode } from './start-layout';

export type { RouteSummary };
/**
 * What `Boot` hands over: the validated route with its map (built once), or a failure (the file and field go to the console,
 * not the screen). `source` is the parsed route, which the navigator rows read; `route` is the summary the start screen reads.
 */
export type RouteLoad = { status: 'ready'; route: RouteSummary; source: Route; map: RouteMap } | { status: 'failed' };

export interface StartScreenDeps {
  route: RouteLoad;
  /** The saved `travel.best.<routeId>` value as read; any shape. */
  savedBest(): unknown;
  preferences: Preferences;
  settingsAvailable: boolean;
  /** The one window phase machine (ADR-0002); its `onRunBegin` hook begins the run when the shrink ends. */
  window: WindowPhaseMachine;
  /** Pause mode: the main button was pressed; the shell asks the machine to roll the window back (it also unlocks the audio). */
  onResume?(): void;
  /** Pause mode: «Почати знову» was pressed; the run is gone and the start screen is already open. */
  onRestart?(): void;
}

export type KeyName = 'Tab' | 'ShiftTab' | 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Enter' | 'Space' | 'Esc' | 'P' | 'p' | (string & {});
export type Tone = 'good' | 'warn' | 'bad';

export interface ButtonView {
  id: string;
  enabled: boolean;
  focused: boolean;
  painted: Rect;
  hit: Rect;
}
export interface StartView {
  page: 'start' | 'settings';
  /** The start screen, or the same screen while the run is paused. */
  mode: ScreenMode;
  /** The text of the two buttons that change with the mode. */
  labels: { start: string; restart: string };
  lang: Lang;
  title: string;
  greeting: string | null;
  message: string | null;
  routeLine: string | null;
  bestLine: string | null;
  roadWord: { text: string; tone: Tone } | null;
  muted: boolean;
  focused: string;
  buttons: ButtonView[];
  /** How far the window is from fully open, 0..1 (linear): it grows while the window collapses or rolls back and falls while it expands; the view applies the easing. */
  progress: number;
  collapseMode: 'shrink' | 'fade';
}

const TONE: Record<RoadQualityWord, Tone> = { good: 'good', soso: 'warn', bad: 'bad' };
const SOUND = { itemSwitch: 'ui-select', press: 'ui-click', confirm: 'ui-confirm', unavailable: 'ui-error' } as const;

/** Place name for «з … до …»: the Ukrainian genitive, the plain name in English. */
const greetingName = (n: RouteSummary['names']['from'], lang: Lang): string => (lang === 'uk' ? n.ukGenitive : n.en);

/** Route length as kilometres with at most one decimal, the decimal comma in Ukrainian. */
export function formatLength(metres: number, lang: Lang): string {
  const km = String(Math.round(metres / 100) / 10);
  return lang === 'uk' ? km.replace('.', ',') : km;
}

export function createStartScreen(deps: StartScreenDeps, profile: LayoutProfile) {
  const { preferences: prefs } = deps;
  const layouts: Record<ScreenMode, ReturnType<typeof startButtons>> = { start: startButtons(profile), pause: startButtons(profile, 'pause') };
  const ready = deps.route.status === 'ready';
  const enabledOf: Record<ButtonId, boolean> = { start: ready, restart: true, lang: true, sound: true, settings: deps.settingsAvailable };
  const idsOf: Record<ScreenMode, ButtonId[]> = { start: ['start', 'lang', 'sound', 'settings'], pause: ['start', 'restart', 'lang', 'sound', 'settings'] };
  const focusFor = (mode: ScreenMode) => createFocus(idsOf[mode].map((id) => ({ id, enabled: enabledOf[id] })), 'start');
  const backRect: Rect = { x: 0, y: 0, w: 0, h: 0 };

  let page: 'start' | 'settings' = 'start';
  let bestSeconds: number | null = null;
  let startFocus = focusFor('start');
  let pauseFocus = focusFor('pause');
  let seenMode: ScreenMode = 'start';
  const backFocus = createFocus([{ id: 'back', enabled: true }], 'back');
  const collapse = deps.window;

  /** Pause mode while the window expands, is open over a run or rolls back; the start screen otherwise. */
  const mode = (): ScreenMode => {
    const p = collapse.phase();
    const m: ScreenMode = p === 'expanding' || p === 'paused' || p === 'resuming' ? 'pause' : 'start';
    if (m === 'pause' && seenMode === 'start') {
      pauseFocus = focusFor('pause'); // every pause opens with the focus on the main button
      page = 'start';
    }
    seenMode = m;
    return m;
  };
  const focus = () => (page === 'start' ? (mode() === 'pause' ? pauseFocus : startFocus) : backFocus);
  const sound = (name: string, kind: 'focus' | 'press'): void => prefs.requestSound(name, kind);
  const answer = (intent: FocusIntent, activated: (id: string) => void): void => {
    const kind = intent.playSound === 'itemSwitch' ? 'focus' : 'press';
    if (intent.playSound === 'press' && intent.activate === 'start') sound(SOUND.confirm, kind);
    else sound(SOUND[intent.playSound], kind);
    if (intent.activate) activated(intent.activate);
  };

  function activate(id: string, atX?: number): void {
    switch (id) {
      case 'start':
        if (mode() === 'pause') deps.onResume?.();
        else collapse.start({ reduceMotion: prefs.reduceMotion() });
        break;
      case 'restart':
        open();
        deps.onRestart?.();
        break;
      case 'lang': {
        const painted = layouts[mode()].lang.painted;
        const next: Lang = atX === undefined ? (prefs.language() === 'uk' ? 'en' : 'uk') : atX < painted.x + painted.w / 2 ? 'uk' : 'en';
        prefs.setLanguage(next);
        break;
      }
      case 'sound':
        prefs.toggleMute();
        break;
      case 'settings':
        page = 'settings';
        break;
      case 'back':
        page = 'start';
        (mode() === 'pause' ? pauseFocus : startFocus).focus('settings');
        break;
    }
  }

  function open(): void {
    page = 'start';
    bestSeconds = deps.route.status === 'ready' ? bestTimeFor(deps.savedBest(), deps.route.route) : null;
    startFocus = focusFor('start');
    collapse.openWithoutAnimation();
    seenMode = 'start';
  }
  open();

  const accepting = (): boolean => collapse.phase() === 'start-open' || collapse.phase() === 'paused';

  return {
    /** Shows the window already open, with no animation: at load and on return from a drive (AC-01, AC-16). */
    open,
    phase: (): WindowPhase => collapse.phase(),
    acceptsCarInput: (): boolean => collapse.acceptsCarInput(),
    update: (dt: number): void => collapse.update(dt),

    key(name: KeyName): void {
      if (!accepting()) return;
      const f = focus();
      switch (name) {
        case 'Tab':
        case 'ArrowRight':
        case 'ArrowDown':
          return answer(f.next(), activate);
        case 'ShiftTab':
        case 'ArrowLeft':
        case 'ArrowUp':
          return answer(f.prev(), activate);
        case 'Enter':
        case 'Space':
          return answer(f.activate(), activate);
        case 'Esc':
          if (page === 'settings') activate('back');
          return;
        default:
          return; // «P» and every other key do nothing on the start screen (AC-15)
      }
    },

    /** A mouse press or a touch, in reference pixels. Returns the button it pressed (an enabled one), if any. */
    pointerDown(x: number, y: number): string | null {
      if (!accepting() || page !== 'start') return null;
      const m = mode();
      const id = idsOf[m].find((b) => contains(layouts[m][b].hit, x, y));
      if (!id) return null;
      const f = m === 'pause' ? pauseFocus : startFocus;
      f.focus(id);
      const intent = f.activate();
      answer(intent, (a) => activate(a, x));
      return intent.activate ?? null;
    },

    view(): StartView {
      const lang = prefs.language();
      const f = focus();
      const route = deps.route.status === 'ready' ? deps.route.route : null;
      const word = route ? roadQualityWord(route.zones, route.lengthMetres) : null;
      const m = mode();
      const buttons: ButtonView[] =
        page === 'start'
          ? idsOf[m].map((id) => ({ id, enabled: enabledOf[id], focused: f.current() === id, painted: layouts[m][id].painted, hit: layouts[m][id].hit }))
          : [{ id: 'back', enabled: true, focused: true, painted: backRect, hit: backRect }];
      const phase = collapse.phase();
      // 0 = fully open. The machine's progress grows while a window collapses or rolls back and while it expands.
      const away = phase === 'expanding' ? 1 - collapse.progress() : collapse.progress();
      return {
        page,
        mode: m,
        labels: m === 'pause' ? { start: t(lang, 'pause.go'), restart: t(lang, 'pause.restart') } : { start: t(lang, 'start.go'), restart: t(lang, 'pause.restart') },
        lang,
        title: t(lang, 'game.title'),
        greeting: route ? t(lang, 'start.greeting', { from: greetingName(route.names.from, lang), to: greetingName(route.names.to, lang) }) : null,
        message: route ? null : t(lang, 'start.routeError'),
        routeLine: route
          ? t(lang, 'start.routeLine', { from: route.names.from[lang], to: route.names.to[lang], length: formatLength(route.lengthMetres, lang) })
          : null,
        bestLine: route ? (bestSeconds === null ? t(lang, 'start.bestEmpty') : t(lang, 'start.best', { time: formatBestTime(bestSeconds) })) : null,
        roadWord: word ? { text: t(lang, `start.road.${word}`), tone: TONE[word] } : null,
        muted: prefs.muted(),
        focused: f.current(),
        buttons,
        progress: away,
        collapseMode: collapse.scaleMode(),
      };
    },
  };
}
export type StartScreen = ReturnType<typeof createStartScreen>;
