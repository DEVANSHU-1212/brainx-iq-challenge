import Phaser from 'phaser';
import { THEME } from '../config/theme.js';

/**
 * Hand-drawn comic doodle BrainX mascot with bold black ink outlines,
 * designed to pop cleanly on lined notebook paper.
 */
export class BrainMascot extends Phaser.GameObjects.Container {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y);
    this.baseY = y;
    this.mood = opts.mood || 'idle';

    this.shadow = scene.add.ellipse(0, 44, 72, 16, 0x000000, 0.12);
    this.bodyGraphics = scene.add.graphics();
    this.faceGraphics = scene.add.graphics();
    this.leftEye = scene.add.ellipse(-17, -2, 12, 15, THEME.colors.ink);
    this.rightEye = scene.add.ellipse(17, -2, 12, 15, THEME.colors.ink);
    this.leftShine = scene.add.circle(-14, -6, 3, 0xffffff);
    this.rightShine = scene.add.circle(20, -6, 3, 0xffffff);

    this.add([
      this.shadow,
      this.bodyGraphics,
      this.faceGraphics,
      this.leftEye,
      this.rightEye,
      this.leftShine,
      this.rightShine,
    ]);

    this.drawBrainBody();
    this.setMood(this.mood);

    if (opts.scale) {
      this.setScale(opts.scale);
    }

    scene.add.existing(this);
    this.startAnimations();
  }

  drawBrainBody() {
    const g = this.bodyGraphics;
    g.clear();

    // Comic antenna & glowing yellow idea bulb
    g.lineStyle(3.2, THEME.colors.ink, 1);
    g.beginPath();
    g.moveTo(0, -45);
    g.lineTo(0, -63);
    g.strokePath();

    g.fillStyle(THEME.colors.accentGold, 1);
    g.fillCircle(0, -70, 9);
    g.strokeCircle(0, -70, 9);
    g.fillStyle(0xffffff, 0.75);
    g.fillCircle(-2.5, -72.5, 2.5);

    // Brain lobes in lively purple-pink fill with crisp black doodle outline
    g.fillStyle(0xc084fc, 1);
    g.lineStyle(3, THEME.colors.ink, 1);

    g.fillCircle(-25, -18, 26);
    g.strokeCircle(-25, -18, 26);

    g.fillCircle(25, -18, 26);
    g.strokeCircle(25, -18, 26);

    g.fillCircle(0, -27, 28);
    g.strokeCircle(0, -27, 28);

    g.fillCircle(-28, 7, 23);
    g.strokeCircle(-28, 7, 23);

    g.fillCircle(28, 7, 23);
    g.strokeCircle(28, 7, 23);

    // Clean inner fill to blend lobes smoothly
    g.fillStyle(0xc084fc, 1);
    g.fillRoundedRect(-38, -28, 76, 58, 24);

    // Comic brain fold squiggles
    g.lineStyle(2.5, 0x7e22ce, 0.75);
    g.beginPath();
    g.arc(-19, -24, 11, Math.PI * 0.9, Math.PI * 1.9);
    g.strokePath();
    g.beginPath();
    g.arc(19, -24, 11, Math.PI * 1.1, Math.PI * 2.1);
    g.strokePath();

    // Rosy doodle cheeks
    g.fillStyle(0xf472b6, 0.65);
    g.fillEllipse(-30, 12, 13, 8);
    g.fillEllipse(30, 12, 13, 8);
  }

  setMood(mood) {
    this.mood = mood;
    const f = this.faceGraphics;
    f.clear();

    this.leftEye.setVisible(true);
    this.rightEye.setVisible(true);
    this.leftShine.setVisible(true);
    this.rightShine.setVisible(true);
    this.leftEye.setScale(1, 1);
    this.rightEye.setScale(1, 1);

    f.lineStyle(3.2, THEME.colors.ink, 1);

    if (mood === 'happy' || mood === 'celebrate') {
      f.fillStyle(THEME.colors.ink, 1);
      f.beginPath();
      f.arc(0, 10, 13, 0, Math.PI, false);
      f.closePath();
      f.fillPath();
      f.fillStyle(0xfb7185, 1);
      f.fillEllipse(0, 18, 11, 5);
    } else if (mood === 'thinking') {
      f.beginPath();
      f.moveTo(-24, -14);
      f.lineTo(-10, -16);
      f.moveTo(10, -19);
      f.lineTo(24, -23);
      f.strokePath();

      f.beginPath();
      f.moveTo(-9, 15);
      f.lineTo(9, 12);
      f.strokePath();
      this.rightEye.setScale(1, 0.78);
    } else if (mood === 'oops') {
      f.fillStyle(THEME.colors.ink, 1);
      f.fillCircle(0, 15, 6.5);
      this.leftEye.setScale(1.15, 1.15);
      this.rightEye.setScale(0.85, 0.85);
    } else {
      f.beginPath();
      f.arc(0, 9, 11, 0.15 * Math.PI, 0.85 * Math.PI, false);
      f.strokePath();
    }
  }

  startAnimations() {
    this.scene.tweens.add({
      targets: this,
      y: this.baseY - 6,
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.blinkTimer = this.scene.time.addEvent({
      delay: 3400,
      loop: true,
      callback: () => {
        if (!this.scene || !this.active) return;
        this.scene.tweens.add({
          targets: [this.leftEye, this.rightEye],
          scaleY: 0.12,
          duration: 90,
          yoyo: true,
          ease: 'Quad.easeInOut',
        });
      },
    });

    this.once('destroy', () => {
      if (this.blinkTimer) {
        this.blinkTimer.remove(false);
      }
    });
  }
}
