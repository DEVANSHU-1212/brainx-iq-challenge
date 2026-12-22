import Phaser from 'phaser';
import { THEME } from '../config/theme.js';
import { COIN_RULES, gameManager } from '../services/GameManager.js';
import { createBackdrop } from '../ui/Backdrop.js';
import { BrainMascot } from '../ui/BrainMascot.js';
import { createButton, createCircleIconButton } from '../ui/Button.js';
import { fadeInScene, goToScene } from '../ui/transitions.js';

/**
 * Screen 2: Home Screen (Brain Test Spiral Notebook Style)
 */
export class HomeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HomeScene' });
  }

  create() {
    fadeInScene(this);
    createBackdrop(this);

    const { width } = this.scale;
    const centerX = width / 2;

    this.buildTopBar(width);
    this.buildHeroSection(centerX);
    this.buildMenuButtons(centerX);
  }

  buildTopBar(width) {
    const topY = 74;

    createCircleIconButton(this, {
      x: 56,
      y: topY,
      radius: 20,
      color: THEME.colors.accentGold,
      icon: '⚙',
      fontSize: 19,
      onClick: () => goToScene(this, 'SettingsScene'),
    });

    createCircleIconButton(this, {
      x: 108,
      y: topY,
      radius: 20,
      color: THEME.colors.accentCyan,
      icon: 'IQ',
      fontSize: 14,
      onClick: () => goToScene(this, 'ProgressScene'),
    });

    const coinGroup = this.add.container(width - 77, topY);
    const pillBg = this.add.graphics();
    pillBg.fillStyle(0xffffff, 1);
    pillBg.lineStyle(2.5, THEME.colors.ink, 1);
    pillBg.fillRoundedRect(-41, -17, 82, 34, 17);
    pillBg.strokeRoundedRect(-41, -17, 82, 34, 17);

    const bulb = this.add.circle(33, 0, 15, THEME.colors.accentGold, 1);
    bulb.setStrokeStyle(2.5, THEME.colors.ink, 1);
    const bulbTxt = this.add
      .text(33, 0, '★', {
        fontFamily: THEME.fonts.display,
        fontSize: '14px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    const coinTxt = this.add
      .text(-13, 0, `${gameManager.coins}`, {
        fontFamily: THEME.fonts.display,
        fontSize: '15px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    const plusDot = this.add.circle(43, -11, 8, THEME.colors.successSolid, 1);
    plusDot.setStrokeStyle(1.8, THEME.colors.ink, 1);
    const plusTxt = this.add
      .text(43, -11, '+', {
        fontFamily: THEME.fonts.display,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    coinGroup.add([pillBg, bulb, bulbTxt, coinTxt, plusDot, plusTxt]);

    const claimable = gameManager.getClaimableRewardsCount();
    if (claimable > 0) {
      const claimDot = this.add.circle(-36, -14, 9, THEME.colors.danger, 1);
      claimDot.setStrokeStyle(1.8, THEME.colors.ink, 1);
      const claimTxt = this.add
        .text(-36, -14, `${claimable}`, {
          fontFamily: THEME.fonts.display,
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);
      coinGroup.add([claimDot, claimTxt]);
    }

    coinGroup.setSize(98, 40);
    coinGroup.setInteractive({ useHandCursor: true });
    coinGroup.on('pointerdown', () => this.tweens.add({ targets: coinGroup, scale: 0.93, duration: 70 }));
    coinGroup.on('pointerup', () => {
      this.tweens.add({ targets: coinGroup, scale: 1, duration: 100 });
      goToScene(this, 'RewardsScene', { returnTo: 'HomeScene' });
    });
    coinGroup.on('pointerout', () => this.tweens.add({ targets: coinGroup, scale: 1, duration: 90 }));
  }

  buildHeroSection(centerX) {
    this.add
      .text(centerX, 148, 'BRAINX', {
        fontFamily: THEME.fonts.display,
        fontSize: '42px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
        letterSpacing: 3,
      })
      .setOrigin(0.5);

    this.add
      .text(centerX, 186, 'IQ CHALLENGE', {
        fontFamily: THEME.fonts.display,
        fontSize: '17px',
        fontStyle: 'bold',
        color: THEME.colors.textAccent,
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    new BrainMascot(this, centerX, 296, { scale: 1.1, mood: 'happy' });

    const bubble = this.add.graphics();
    bubble.fillStyle(0xffffff, 1);
    bubble.lineStyle(2.5, THEME.colors.ink, 1);
    bubble.fillRoundedRect(centerX - 132, 374, 264, 42, 18);
    bubble.strokeRoundedRect(centerX - 132, 374, 264, 42, 18);

    this.add
      .text(centerX, 395, 'Think Beyond the Obvious!', {
        fontFamily: THEME.fonts.display,
        fontSize: '15px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);
  }

  buildMenuButtons(centerX) {
    const playLevel = gameManager.getNextPlayableLevel();

    createButton(this, {
      x: centerX,
      y: 470,
      width: 274,
      height: 62,
      radius: 22,
      label: `PLAY  •  LEVEL ${playLevel}`,
      fontSize: 19,
      color: THEME.colors.successSolid,
      shadowColor: THEME.colors.ink,
      onClick: () => {
        gameManager.currentLevel = playLevel;
        goToScene(this, 'GameplayScene', { level: playLevel, mode: 'campaign' });
      },
    });

    createButton(this, {
      x: centerX,
      y: 546,
      width: 274,
      height: 54,
      radius: 18,
      label: 'LEVELS (1–50)',
      fontSize: 16,
      color: THEME.colors.accentPurple,
      shadowColor: THEME.colors.ink,
      onClick: () => goToScene(this, 'LevelSelectScene'),
    });

    createButton(this, {
      x: centerX,
      y: 616,
      width: 274,
      height: 54,
      radius: 18,
      label: `DAILY CHALLENGE (+${COIN_RULES.DAILY_REWARD})`,
      fontSize: 16,
      color: THEME.colors.accentPink,
      shadowColor: THEME.colors.ink,
      onClick: () => goToScene(this, 'DailyChallengeScene'),
    });

    createButton(this, {
      x: centerX - 70,
      y: 688,
      width: 130,
      height: 48,
      radius: 16,
      label: 'PROGRESS',
      fontSize: 14,
      color: THEME.colors.accentBlue,
      shadowColor: THEME.colors.ink,
      onClick: () => goToScene(this, 'ProgressScene'),
    });

    createButton(this, {
      x: centerX + 70,
      y: 688,
      width: 130,
      height: 48,
      radius: 16,
      label: 'SETTINGS',
      fontSize: 14,
      color: THEME.colors.accentGold,
      shadowColor: THEME.colors.ink,
      textColor: THEME.colors.textPrimary,
      onClick: () => goToScene(this, 'SettingsScene'),
    });

    const summary = gameManager.getProgressSummary();
    this.add
      .text(
        centerX,
        764,
        `Solved: ${summary.solvedCount} / ${summary.totalLevels}  •  ${gameManager.settings.language}`,
        {
          fontFamily: THEME.fonts.display,
          fontSize: '13px',
          fontStyle: 'bold',
          color: THEME.colors.textSecondary,
        }
      )
      .setOrigin(0.5);
  }
}
