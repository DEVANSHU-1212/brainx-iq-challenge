import Phaser from 'phaser';
import { THEME } from '../config/theme.js';
import { createBackdrop } from '../ui/Backdrop.js';
import { BrainMascot } from '../ui/BrainMascot.js';
import { fadeInScene, goToScene } from '../ui/transitions.js';

/**
 * Screen 1: Splash Screen (Spiral Notebook Style)
 */
export class SplashScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SplashScene' });
  }

  create() {
    fadeInScene(this);
    createBackdrop(this);

    const { width, height } = this.scale;
    const centerX = width / 2;

    new BrainMascot(this, centerX, height * 0.34, { scale: 1.2, mood: 'happy' });

    this.add
      .text(centerX, height * 0.49, 'BRAINX', {
        fontFamily: THEME.fonts.display,
        fontSize: '46px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
        letterSpacing: 3,
      })
      .setOrigin(0.5);

    // Purple comic ribbon for IQ CHALLENGE
    const ribbon = this.add.graphics();
    ribbon.fillStyle(THEME.colors.accentPurple, 1);
    ribbon.lineStyle(2.5, THEME.colors.ink, 1);
    ribbon.fillRoundedRect(centerX - 108, height * 0.545, 216, 36, 18);
    ribbon.strokeRoundedRect(centerX - 108, height * 0.545, 216, 36, 18);

    this.add
      .text(centerX, height * 0.545 + 18, 'IQ CHALLENGE', {
        fontFamily: THEME.fonts.display,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    this.add
      .text(centerX, height * 0.635, 'Think Beyond the Obvious!', {
        fontFamily: THEME.fonts.display,
        fontSize: '16px',
        fontStyle: 'bold',
        color: THEME.colors.textSecondary,
      })
      .setOrigin(0.5);

    // Comic doodle loading bar
    const barW = 240;
    const barH = 18;
    const barX = centerX - barW / 2;
    const barY = height * 0.72;

    const track = this.add.graphics();
    track.fillStyle(0xffffff, 1);
    track.lineStyle(2.5, THEME.colors.ink, 1);
    track.fillRoundedRect(barX, barY, barW, barH, 9);
    track.strokeRoundedRect(barX, barY, barW, barH, 9);

    const fill = this.add.graphics();
    const progress = { value: 0 };

    const tapHint = this.add
      .text(centerX, height * 0.78, 'Opening Notebook...', {
        fontFamily: THEME.fonts.display,
        fontSize: '13px',
        fontStyle: 'bold',
        color: THEME.colors.textMuted,
      })
      .setOrigin(0.5);

    let transitioned = false;
    const proceed = () => {
      if (transitioned) return;
      transitioned = true;
      goToScene(this, 'HomeScene');
    };

    this.tweens.add({
      targets: progress,
      value: 1,
      duration: 1300,
      ease: 'Cubic.easeInOut',
      onUpdate: () => {
        fill.clear();
        fill.fillStyle(THEME.colors.accentGold, 1);
        const w = Math.max(16, (barW - 6) * progress.value);
        fill.fillRoundedRect(barX + 3, barY + 3, w, barH - 6, 6);
      },
      onComplete: () => {
        tapHint.setText('Ready!');
        this.time.delayedCall(220, proceed);
      },
    });

    this.input.once('pointerdown', proceed);
  }
}
