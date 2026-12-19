// Keyboard keys → raw controls (docs/interior-ui.md §5.6: W or ↑ gas, S or ↓ brake, A D or ← → steer).
import type { RawInput } from './resolve-controls';

type Control = keyof RawInput;

const MAP: Record<string, Control> = {
  KeyW: 'gas',
  ArrowUp: 'gas',
  KeyS: 'brake',
  ArrowDown: 'brake',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

export const controlForKey = (code: string): Control | null => MAP[code] ?? null;

/**
 * Applies a key event to `raw` and returns whether the key is one of ours (so the caller keeps it from the browser).
 * `down` tracks the physical keys so a control with two keys stays down until both are up.
 * An auto-repeat key down never presses a control: after a pause or a focus loss a held key must be pressed again.
 */
export function applyKey(raw: RawInput, code: string, isDown: boolean, isRepeat: boolean, down: Set<string> = new Set()): boolean {
  const control = controlForKey(code);
  if (!control) return false;
  if (isDown) {
    if (isRepeat) return true;
    down.add(code);
  } else down.delete(code);
  raw[control] = [...down].some((c) => controlForKey(c) === control);
  return true;
}
