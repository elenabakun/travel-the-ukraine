// The whole logic of the start screen, Phaser-free (welcome-screen ADR-0002): what is shown, what each press does,
// what is inactive. The view reads `view()` and draws; it plays the sounds the preferences model lets through.

import { bestTimeFor, formatBestTime } from '../../../core/best-time';
import { roadQualityWord, type RoadQualityWord } from '../../../core/road-quality';
import type { RouteSummary } from '../../../core/route-summary';
import { t, type Lang } from '../../../content/i18n';
import type { LayoutProfile } from '../../input/model/layout-profile';
import { createCollapse, type CollapsePhase } from './collapse';
import { createFocus, type FocusIntent } from './focus';
import type { Preferences } from './preferences';
import { contains, startButtons, type ButtonId, type Rect } from './start-layout';

export type { RouteSummary };
/** What `Boot` hands over: the validated route, or a failure (the file and field go to the console, not the screen). */
export type RouteLoad = { status: 'ready'; route: RouteSummary } | { status: 'failed' };

export interface StartScreenDeps {
  route: RouteLoad;
  /** The saved `travel.best.<routeId>` value as read; any shape. */
  savedBest(): unknown;
  preferences: Preferences;
  settingsAvailable: boolean;
  /** Begins the run at place A with the car at 100% (called once, when the collapse ends). */
  startRun(): void;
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
  /** Collapse progress 0..1 (linear); the view applies the easing. */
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
  const layout = startButtons(profile);
  const ready = deps.route.status === 'ready';
  const enabledOf: Record<ButtonId, boolean> = { start: ready, lang: true, sound: true, settings: deps.settingsAvailable };
  const ids: ButtonId[] = ['start', 'lang', 'sound', 'settings'];
  const backRect: Rect = { x: 0, y: 0, w: 0, h: 0 };

  let page: 'start' | 'settings' = 'start';
  let bestSeconds: number | null = null;
  let startFocus = createFocus(ids.map((id) => ({ id, enabled: enabledOf[id] })), 'start');
  const backFocus = createFocus([{ id: 'back', enabled: true }], 'back');
  const collapse = createCollapse(() => deps.startRun());

  const focus = () => (page === 'start' ? startFocus : backFocus);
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
        collapse.start({ reduceMotion: prefs.reduceMotion() });
        break;
      case 'lang': {
        const painted = layout.lang.painted;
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
        startFocus.focus('settings');
        break;
    }
  }

  function open(): void {
    page = 'start';
    bestSeconds = deps.route.status === 'ready' ? bestTimeFor(deps.savedBest(), deps.route.route) : null;
    startFocus = createFocus(ids.map((id) => ({ id, enabled: enabledOf[id] })), 'start');
    collapse.openWithoutAnimation();
  }
  open();

  const accepting = (): boolean => collapse.phase() === 'open';

  return {
    /** Shows the window already open, with no animation: at load and on return from a drive (AC-01, AC-16). */
    open,
    phase: (): CollapsePhase => collapse.phase(),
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

    /** A mouse press or a touch, in reference pixels. */
    pointerDown(x: number, y: number): void {
      if (!accepting() || page !== 'start') return;
      const id = ids.find((b) => contains(layout[b].hit, x, y));
      if (!id) return;
      startFocus.focus(id);
      const intent = startFocus.activate();
      answer(intent, (a) => activate(a, x));
    },

    // Page lifecycle events change nothing on the start screen (AC-15).
    windowBlur(): void {},
    windowFocus(): void {},
    pageHidden(): void {},
    pageVisible(): void {},

    view(): StartView {
      const lang = prefs.language();
      const f = focus();
      const route = deps.route.status === 'ready' ? deps.route.route : null;
      const word = route ? roadQualityWord(route.zones, route.lengthMetres) : null;
      const buttons: ButtonView[] =
        page === 'start'
          ? ids.map((id) => ({ id, enabled: enabledOf[id], focused: f.current() === id, painted: layout[id].painted, hit: layout[id].hit }))
          : [{ id: 'back', enabled: true, focused: true, painted: backRect, hit: backRect }];
      return {
        page,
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
        progress: collapse.progress(),
        collapseMode: collapse.scaleMode(),
      };
    },
  };
}
export type StartScreen = ReturnType<typeof createStartScreen>;
