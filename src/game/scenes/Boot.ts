import { Scene } from 'phaser';
import { t } from '../../content/i18n';

// Placeholder scene of the skeleton: shows the game title. Replaced by the real boot/preload and race scenes.
export class Boot extends Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height / 2, t('uk', 'game.title'), { fontFamily: 'sans-serif', fontSize: '64px', color: '#ffd82b' })
      .setOrigin(0.5);
    this.game.events.emit('ready');
  }
}
