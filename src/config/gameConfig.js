import Phaser from 'phaser';
import { THEME } from './theme.js';

/**
 * Builds the Phaser 3 game configuration with mobile-first responsive scaling.
 * @param {Array<typeof Phaser.Scene>} scenes
 * @returns {Phaser.Types.Core.GameConfig}
 */
export function createGameConfig(scenes) {
  return {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: THEME.dimensions.width,
    height: THEME.dimensions.height,
    backgroundColor: THEME.colors.bgPrimary,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    input: {
      activePointers: 3,
    },
    render: {
      antialias: true,
      pixelArt: false,
      roundPixels: true,
    },
    scene: scenes,
  };
}
