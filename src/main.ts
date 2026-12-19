import { AUTO, Game, Scale } from 'phaser';
import { Boot } from './game/scenes/Boot';
import { Race } from './game/scenes/Race';
import { CANVAS, layoutProfile, readLayoutInputs } from './game/input/model/layout-profile';

// The layout is decided once, before the game exists, so the canvas never changes size during a visit (welcome-screen ADR-0001).
const { primaryIsCoarse, override } = readLayoutInputs(window);
const profile = layoutProfile(primaryIsCoarse, override);

new Game({
  type: AUTO,
  parent: 'game',
  width: CANVAS[profile].width,
  height: CANVAS[profile].height,
  backgroundColor: '#24323a',
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
  scene: [Boot, Race],
  callbacks: { preBoot: (game) => game.registry.set('profile', profile) },
});
