import Phaser from 'phaser';
import { THEME } from '../config/theme.js';
import { COIN_RULES, gameManager } from '../services/GameManager.js';
import { createBackdrop } from '../ui/Backdrop.js';
import { BrainMascot } from '../ui/BrainMascot.js';
import { createButton } from '../ui/Button.js';
import { createHeaderBar } from '../ui/HeaderBar.js';
import { fadeInScene, goToScene } from '../ui/transitions.js';

/**
 * Screen 8: Daily Challenge (Notebook Style)
 */
export class DailyChallengeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'DailyChallengeScene' });
  }

  create() {
    fadeInScene(this);
    createBackdrop(this);

    const { width } = this.scale;
    const centerX = width / 2;
    const dailySolved = gameManager.isDailyCompletedToday();

    createHeaderBar(this, {
      title: 'DAILY CHALLENGE',
      onBack: () => goToScene(this, 'HomeScene'),
    });

    new BrainMascot(this, centerX, 206, {
      scale: 1.02,
      mood: dailySolved ? 'celebrate' : 'happy',
    });

    const shadow = this.add.graphics();
    shadow.fillStyle(THEME.colors.ink, 0.18);
    shadow.fillRoundedRect(38, 304, width - 68, 240, 22);

    const card = this.add.graphics();
    card.fillStyle(0xffffff, 1);
    card.lineStyle(3, THEME.colors.ink, 1);
    card.fillRoundedRect(34, 298, width - 68, 240, 22);
    card.strokeRoundedRect(34, 298, width - 68, 240, 22);

    this.add
      .text(centerX, 340, "TODAY'S BRAIN BOOSTER", {
        fontFamily: THEME.fonts.display,
        fontSize: '19px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    const badge = this.add.graphics();
    badge.fillStyle(THEME.colors.accentGold, 1);
    badge.lineStyle(2.5, THEME.colors.ink, 1);
    badge.fillRoundedRect(centerX - 96, 368, 192, 38, 19);
    badge.strokeRoundedRect(centerX - 96, 368, 192, 38, 19);

    this.add
      .text(centerX, 387, `REWARD: +${COIN_RULES.DAILY_REWARD} COINS`, {
        fontFamily: THEME.fonts.display,
        fontSize: '14px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    const streakText =
      gameManager.dailyStreak > 0
        ? `Current Streak: ${gameManager.dailyStreak} Day${gameManager.dailyStreak > 1 ? 's' : ''}`
        : 'Start your daily streak today!';

    this.add
      .text(centerX, 424, streakText, {
        fontFamily: THEME.fonts.display,
        fontSize: '13px',
        fontStyle: 'bold',
        color: THEME.colors.textAccent,
      })
      .setOrigin(0.5);

    const statusMsg = dailySolved
      ? 'Completed Today! Reward already claimed (replay for fun).'
      : `Solve today's tough riddle to earn +${COIN_RULES.DAILY_REWARD} bonus coins!`;

    this.add
      .text(centerX, 474, statusMsg, {
        fontFamily: THEME.fonts.display,
        fontSize: '15px',
        color: THEME.colors.textSecondary,
        align: 'center',
        wordWrap: { width: width - 98 },
        lineSpacing: 5,
      })
      .setOrigin(0.5);

    createButton(this, {
      x: centerX,
      y: 610,
      width: 274,
      height: 60,
      radius: 20,
      label: dailySolved ? 'REPLAY DAILY CHALLENGE' : 'START DAILY CHALLENGE',
      fontSize: 16,
      color: THEME.colors.accentPink,
      shadowColor: THEME.colors.ink,
      onClick: () => goToScene(this, 'GameplayScene', { mode: 'daily', level: 0 }),
    });
  }
}
