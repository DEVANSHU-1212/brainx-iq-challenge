import Phaser from 'phaser';
import { THEME } from '../config/theme.js';
import { gameManager } from '../services/GameManager.js';
import { soundManager } from '../services/SoundManager.js';
import { spawnConfettiBurst } from '../ui/Animations.js';
import { createBackdrop } from '../ui/Backdrop.js';
import { BrainMascot } from '../ui/BrainMascot.js';
import { createButton } from '../ui/Button.js';
import { createHeaderBar } from '../ui/HeaderBar.js';
import { fadeInScene, goToScene } from '../ui/transitions.js';

/**
 * Screen 7: Level Completed Screen (Notebook Celebration)
 */
export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelCompleteScene' });
  }

  init(data) {
    this.level = data?.level ?? 1;
    this.mode = data?.mode ?? 'campaign';
    this.reward = data?.reward ?? 0;
  }

  create() {
    fadeInScene(this);
    createBackdrop(this);

    const { width } = this.scale;
    const centerX = width / 2;
    const isDaily = this.mode === 'daily';

    createHeaderBar(this, {
      title: isDaily ? 'DAILY COMPLETE' : 'LEVEL COMPLETE',
    });

    this.spawnCelebrationStars(width);
    spawnConfettiBurst(this, centerX, 230, 18);
    soundManager.playLevelComplete();

    new BrainMascot(this, centerX, 224, { scale: 1.1, mood: 'celebrate' });

    const shadow = this.add.graphics();
    shadow.fillStyle(THEME.colors.ink, 0.2);
    shadow.fillRoundedRect(38, 322, width - 70, 186, 22);

    const card = this.add.graphics();
    card.fillStyle(0xffffff, 1);
    card.lineStyle(3, THEME.colors.ink, 1);
    card.fillRoundedRect(34, 316, width - 68, 186, 22);
    card.strokeRoundedRect(34, 316, width - 68, 186, 22);

    this.add
      .text(centerX, 356, isDaily ? 'Daily Genius!' : `Level ${this.level} Cleared!`, {
        fontFamily: THEME.fonts.display,
        fontSize: '25px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    this.add
      .text(
        centerX,
        400,
        this.reward > 0 ? `+${this.reward} Coins Earned!` : 'Already Solved (No Duplicate Reward)',
        {
          fontFamily: THEME.fonts.display,
          fontSize: '16px',
          fontStyle: 'bold',
          color: this.reward > 0 ? '#15803d' : THEME.colors.textSecondary,
        }
      )
      .setOrigin(0.5);

    const summary = gameManager.getProgressSummary();
    this.add
      .text(centerX, 442, `Total Progress: ${summary.solvedCount} / ${summary.totalLevels} Levels`, {
        fontFamily: THEME.fonts.display,
        fontSize: '14px',
        fontStyle: 'bold',
        color: THEME.colors.textSecondary,
      })
      .setOrigin(0.5);

    if (summary.claimableRewards > 0) {
      this.add
        .text(
          centerX,
          474,
          `${summary.claimableRewards} Bonus Reward${summary.claimableRewards > 1 ? 's' : ''} Ready! Tap ★+`,
          {
            fontFamily: THEME.fonts.display,
            fontSize: '12.5px',
            fontStyle: 'bold',
            color: THEME.colors.textAccent,
          }
        )
        .setOrigin(0.5);
    }

    const nextLevel = this.level + 1;
    const hasNextPlayable = !isDaily && nextLevel <= gameManager.maxPlayableLevel;

    createButton(this, {
      x: centerX,
      y: 566,
      width: 266,
      height: 58,
      radius: 20,
      label: isDaily
        ? 'BACK TO HOME'
        : hasNextPlayable
          ? `NEXT LEVEL (${nextLevel})`
          : 'ALL LEVELS',
      fontSize: 18,
      color: THEME.colors.successSolid,
      shadowColor: THEME.colors.ink,
      onClick: () => {
        if (isDaily) {
          goToScene(this, 'HomeScene');
        } else if (hasNextPlayable) {
          gameManager.currentLevel = nextLevel;
          goToScene(this, 'GameplayScene', { level: nextLevel, mode: 'campaign' });
        } else {
          goToScene(this, 'LevelSelectScene');
        }
      },
    });

    createButton(this, {
      x: centerX - 68,
      y: 642,
      width: 126,
      height: 48,
      radius: 16,
      label: 'REPLAY',
      fontSize: 15,
      color: THEME.colors.accentBlue,
      shadowColor: THEME.colors.ink,
      textColor: THEME.colors.textPrimary,
      onClick: () => goToScene(this, 'GameplayScene', { level: this.level, mode: this.mode }),
    });

    createButton(this, {
      x: centerX + 68,
      y: 642,
      width: 126,
      height: 48,
      radius: 16,
      label: 'HOME',
      fontSize: 15,
      color: THEME.colors.accentGold,
      shadowColor: THEME.colors.ink,
      textColor: THEME.colors.textPrimary,
      onClick: () => goToScene(this, 'HomeScene'),
    });
  }

  spawnCelebrationStars(width) {
    const colors = [
      THEME.colors.accentGold,
      THEME.colors.accentPurple,
      THEME.colors.accentPink,
      THEME.colors.accentBlue,
    ];
    for (let i = 0; i < 12; i++) {
      const x = Phaser.Math.Between(42, width - 42);
      const y = Phaser.Math.Between(126, 290);
      const star = this.add.circle(x, y, Phaser.Math.Between(4, 7), colors[i % colors.length], 0.9);
      star.setStrokeStyle(1.5, THEME.colors.ink, 0.7);
      this.tweens.add({
        targets: star,
        y: y - Phaser.Math.Between(14, 30),
        alpha: { from: 0.95, to: 0.35 },
        duration: Phaser.Math.Between(900, 1500),
        yoyo: true,
        repeat: -1,
      });
    }
  }
}
