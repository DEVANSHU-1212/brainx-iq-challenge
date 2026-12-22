import Phaser from 'phaser';
import { CATEGORIES, THEME } from '../config/theme.js';
import { gameManager } from '../services/GameManager.js';
import { createBackdrop } from '../ui/Backdrop.js';
import { createButton } from '../ui/Button.js';
import { createHeaderBar } from '../ui/HeaderBar.js';
import { fadeInScene, goToScene } from '../ui/transitions.js';

/**
 * Screen 10: Progress Screen (Notebook Style)
 */
export class ProgressScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ProgressScene' });
  }

  create() {
    fadeInScene(this);
    createBackdrop(this);

    const { width } = this.scale;
    const centerX = width / 2;
    const summaryData = gameManager.getProgressSummary();

    createHeaderBar(this, {
      title: 'YOUR PROGRESS',
      onBack: () => goToScene(this, 'HomeScene'),
    });

    const summary = this.add.graphics();
    summary.fillStyle(0xffffff, 0.96);
    summary.lineStyle(2.5, THEME.colors.ink, 1);
    summary.fillRoundedRect(34, 128, width - 68, 114, 18);
    summary.strokeRoundedRect(34, 128, width - 68, 114, 18);

    this.add
      .text(
        centerX,
        156,
        `TOTAL SOLVED: ${summaryData.solvedCount} / ${summaryData.totalLevels} (${summaryData.percent}%)`,
        {
          fontFamily: THEME.fonts.display,
          fontSize: '17px',
          fontStyle: 'bold',
          color: THEME.colors.textPrimary,
        }
      )
      .setOrigin(0.5);

    this.drawProgressBar(
      52,
      178,
      width - 104,
      16,
      summaryData.solvedCount / summaryData.totalLevels,
      THEME.colors.accentPurple
    );

    this.add
      .text(
        centerX,
        218,
        `Coins: ${summaryData.coins}   •   Unlocked: Lvl ${summaryData.unlockedUpTo}   •   Skipped: ${summaryData.skippedCount}`,
        {
          fontFamily: THEME.fonts.display,
          fontSize: '12px',
          fontStyle: 'bold',
          color: THEME.colors.textAccent,
        }
      )
      .setOrigin(0.5);

    CATEGORIES.forEach((cat, idx) => {
      const y = 290 + idx * 88;
      let catSolved = 0;
      for (let lvl = cat.start; lvl <= cat.end; lvl++) {
        if (gameManager.isLevelCompleted(lvl)) catSolved++;
      }

      const card = this.add.graphics();
      card.fillStyle(0xffffff, 0.95);
      card.lineStyle(2.2, THEME.colors.ink, 1);
      card.fillRoundedRect(34, y - 24, width - 68, 72, 16);
      card.strokeRoundedRect(34, y - 24, width - 68, 72, 16);

      this.add
        .text(50, y - 4, `${cat.title} (${cat.range})`, {
          fontFamily: THEME.fonts.display,
          fontSize: '15px',
          fontStyle: 'bold',
          color: THEME.colors.textPrimary,
        })
        .setOrigin(0, 0.5);

      this.add
        .text(width - 50, y - 4, `${catSolved} / 10`, {
          fontFamily: THEME.fonts.display,
          fontSize: '14px',
          fontStyle: 'bold',
          color: THEME.colors.textSecondary,
        })
        .setOrigin(1, 0.5);

      this.drawProgressBar(50, y + 18, width - 100, 12, catSolved / 10, cat.color);
    });

    createButton(this, {
      x: centerX,
      y: 760,
      width: 240,
      height: 52,
      radius: 18,
      label: 'OPEN LEVELS',
      fontSize: 16,
      color: THEME.colors.accentPurple,
      shadowColor: THEME.colors.ink,
      onClick: () => goToScene(this, 'LevelSelectScene'),
    });
  }

  drawProgressBar(x, y, w, h, ratio, fillColor) {
    const track = this.add.graphics();
    track.fillStyle(0xe2e8f0, 1);
    track.lineStyle(2, THEME.colors.ink, 1);
    track.fillRoundedRect(x, y, w, h, h / 2);
    track.strokeRoundedRect(x, y, w, h, h / 2);

    if (ratio > 0) {
      const fill = this.add.graphics();
      fill.fillStyle(fillColor, 1);
      fill.fillRoundedRect(x + 2, y + 2, Math.max(h - 4, (w - 4) * ratio), h - 4, h / 2);
    }
  }
}
