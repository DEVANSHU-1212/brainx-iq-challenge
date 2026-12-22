import Phaser from 'phaser';
import { gameManager } from '../services/GameManager.js';

/**
 * BootScene restores saved LocalStorage progress and transitions to SplashScene.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    const loaded = gameManager.loadFromStorage();
    console.info(
      `BRAINX BootScene initialized (Phaser ${Phaser.VERSION}) • Save restored: ${loaded}`
    );
    this.scene.start('SplashScene');
  }
}
