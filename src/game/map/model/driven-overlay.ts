// The moving overlay (driven part, marker) is redrawn only after its end has moved by this many pixels (default value).
export const REDRAW_MIN_MOVE = 1;

export interface Pos {
  x: number;
  y: number;
}

export function needsRedraw(prevEnd: Pos | null, nextEnd: Pos): boolean {
  if (prevEnd === null) return true;
  return Math.hypot(nextEnd.x - prevEnd.x, nextEnd.y - prevEnd.y) >= REDRAW_MIN_MOVE;
}
