import { AUTO, Game, Scale } from 'phaser';
import { Boot } from './game/scenes/Boot';

// Reference size of every layout in the specifications (docs/interior-ui.md §3).
export const WIDTH = 1600;
export const HEIGHT = 900;

new Game({
  type: AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#24323a',
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: [Boot],
});
