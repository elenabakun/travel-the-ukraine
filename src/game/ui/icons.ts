// Small icons of the on-board computer, drawn with Phaser graphics (play, speaker, muted speaker, gear).
import type { GameObjects } from 'phaser';

function fillPolygon(g: GameObjects.Graphics, pts: ReadonlyArray<readonly [number, number]>): void {
  g.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.closePath();
  g.fillPath();
}

export type IconKind = 'play' | 'speaker' | 'speakerMuted' | 'gear' | 'note';

/** Draws an icon centred on (cx, cy) with the given size, filled and stroked in `color`. */
export function drawIcon(g: GameObjects.Graphics, kind: IconKind, cx: number, cy: number, size: number, color: number, alpha = 1): void {
  const s = size;
  g.fillStyle(color, alpha);
  g.lineStyle(Math.max(2, s * 0.09), color, alpha);
  switch (kind) {
    case 'play':
      g.fillTriangle(cx - s * 0.3, cy - s * 0.42, cx - s * 0.3, cy + s * 0.42, cx + s * 0.4, cy);
      break;
    case 'speaker':
    case 'speakerMuted': {
      fillPolygon(g, [
        [cx - s * 0.42, cy - s * 0.16],
        [cx - s * 0.2, cy - s * 0.16],
        [cx + s * 0.02, cy - s * 0.38],
        [cx + s * 0.02, cy + s * 0.38],
        [cx - s * 0.2, cy + s * 0.16],
        [cx - s * 0.42, cy + s * 0.16],
      ]);
      if (kind === 'speaker') {
        g.beginPath();
        g.arc(cx + s * 0.04, cy, s * 0.22, -0.9, 0.9);
        g.strokePath();
        g.beginPath();
        g.arc(cx + s * 0.04, cy, s * 0.4, -0.9, 0.9);
        g.strokePath();
      } else {
        g.lineBetween(cx + s * 0.16, cy - s * 0.2, cx + s * 0.46, cy + s * 0.2);
        g.lineBetween(cx + s * 0.46, cy - s * 0.2, cx + s * 0.16, cy + s * 0.2);
      }
      break;
    }
    case 'note':
      // a quaver: a head, a stem and a flag
      g.fillEllipse(cx - s * 0.18, cy + s * 0.3, s * 0.42, s * 0.3);
      g.lineBetween(cx + s * 0.02, cy + s * 0.3, cx + s * 0.02, cy - s * 0.42);
      g.beginPath();
      g.moveTo(cx + s * 0.02, cy - s * 0.42);
      g.lineTo(cx + s * 0.38, cy - s * 0.12);
      g.strokePath();
      break;
    case 'gear': {
      const pts: Array<[number, number]> = [];
      const teeth = 8;
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2;
        const r = i % 2 ? s * 0.36 : s * 0.48;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      fillPolygon(g, pts);
      g.fillStyle(UI_HOLE, 1); // the hole shows the button face through the gear
      g.fillCircle(cx, cy, s * 0.16);
      break;
    }
  }
}
const UI_HOLE = 0x37505c;
