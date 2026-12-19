// One focus and press rule for every window of the on-board computer (docs/onboard-computer.md §7.5, welcome-screen D7).
// Pure: it returns intents; the view plays sounds and calls Phaser.

export type SoundIntent = 'itemSwitch' | 'press' | 'unavailable';
export interface FocusItem {
  id: string;
  enabled: boolean;
}
export interface FocusIntent {
  playSound: SoundIntent;
  activate?: string;
}

export interface Focus {
  current(): string;
  next(): FocusIntent;
  prev(): FocusIntent;
  focus(id: string): void;
  activate(): FocusIntent;
  reachable(): string[];
  setEnabled(id: string, enabled: boolean): void;
}

export function createFocus(items: readonly FocusItem[], initialId: string): Focus {
  const list = items.map((i) => ({ ...i }));
  let index = Math.max(0, list.findIndex((i) => i.id === initialId));
  const move = (delta: number): FocusIntent => {
    index = (index + delta + list.length) % list.length;
    return { playSound: 'itemSwitch' };
  };
  return {
    current: () => list[index].id,
    next: () => move(1),
    prev: () => move(-1),
    focus(id) {
      const i = list.findIndex((x) => x.id === id);
      if (i >= 0) index = i;
    },
    activate() {
      const item = list[index];
      return item.enabled ? { playSound: 'press', activate: item.id } : { playSound: 'unavailable' };
    },
    reachable: () => list.map((i) => i.id),
    setEnabled(id, enabled) {
      const item = list.find((x) => x.id === id);
      if (item) item.enabled = enabled;
    },
  };
}
