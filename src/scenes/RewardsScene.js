import Phaser from 'phaser';
import { THEME } from '../config/theme.js';
import { COIN_RULES, gameManager } from '../services/GameManager.js';
import { soundManager } from '../services/SoundManager.js';
import { spawnCoinBurst } from '../ui/Animations.js';
import { createBackdrop } from '../ui/Backdrop.js';
import { createButton } from '../ui/Button.js';
import { createHeaderBar } from '../ui/HeaderBar.js';
import { showModal } from '../ui/Modal.js';
import { fadeInScene, goToScene } from '../ui/transitions.js';

/**
 * Helper to play the simulated Test Rewarded Ad modal (+25 coins).
 * Clearly marked as test-only until Phase 11 AdMob integration.
 */
export function runTestRewardedAd(scene, onRewarded) {
  const { width, height } = scene.scale;
  const overlay = scene.add.container(0, 0).setDepth(700);
  overlay.add(scene.add.rectangle(width / 2, height / 2, width, height, 0x1e1b18, 0.72).setInteractive());

  const card = scene.add.container(width / 2, height / 2);
  const box = scene.add.graphics();
  box.fillStyle(THEME.colors.paperBg, 1);
  box.lineStyle(3, THEME.colors.ink, 1);
  box.fillRoundedRect(-150, -110, 300, 220, 22);
  box.strokeRoundedRect(-150, -110, 300, 220, 22);

  const title = scene.add
    .text(0, -68, 'TEST REWARDED AD', {
      fontFamily: THEME.fonts.display,
      fontSize: '18px',
      fontStyle: 'bold',
      color: THEME.colors.textAccent,
    })
    .setOrigin(0.5);

  const subtitle = scene.add
    .text(0, -24, `Granting +${COIN_RULES.TEST_AD_REWARD} free coins...\n(Simulated dev ad for Phase 11)`, {
      fontFamily: THEME.fonts.display,
      fontSize: '13px',
      color: THEME.colors.textSecondary,
      align: 'center',
      lineSpacing: 4,
    })
    .setOrigin(0.5);

  const barBg = scene.add.graphics();
  barBg.fillStyle(0xe2e8f0, 1);
  barBg.lineStyle(2, THEME.colors.ink, 1);
  barBg.fillRoundedRect(-105, 32, 210, 18, 9);
  barBg.strokeRoundedRect(-105, 32, 210, 18, 9);

  const barFill = scene.add.graphics();
  const state = { pct: 0 };

  const timerLabel = scene.add
    .text(0, 72, '1s remaining...', {
      fontFamily: THEME.fonts.display,
      fontSize: '13px',
      fontStyle: 'bold',
      color: THEME.colors.textPrimary,
    })
    .setOrigin(0.5);

  card.add([box, title, subtitle, barBg, barFill, timerLabel]);
  overlay.add(card);

  scene.tweens.add({
    targets: state,
    pct: 1,
    duration: 1200,
    ease: 'Linear',
    onUpdate: () => {
      barFill.clear();
      barFill.fillStyle(THEME.colors.successSolid, 1);
      barFill.fillRoundedRect(-102, 35, Math.max(12, 204 * state.pct), 12, 6);
    },
    onComplete: () => {
      overlay.destroy();
      const res = gameManager.claimTestRewardedBonus(COIN_RULES.TEST_AD_REWARD);
      if (res.ok) {
        soundManager.playCoin();
        spawnCoinBurst(scene, width / 2, height / 2, 10);
      }
      if (onRewarded) onRewarded(res);
    },
  });
}

/**
 * Coins & Rewards Screen (Notebook Style)
 * Central hub for coin rules, milestone bonuses, category mastery, test rewarded ad, and activity log.
 */
export class RewardsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'RewardsScene' });
    this.activeTab = 'milestones';
  }

  init(data) {
    this.returnTo = data?.returnTo || 'HomeScene';
    this.returnData = data?.returnData || {};
  }

  create() {
    fadeInScene(this);
    createBackdrop(this);

    this.header = createHeaderBar(this, {
      title: 'COINS & REWARDS',
      onBack: () => goToScene(this, this.returnTo, this.returnData),
      onCoinsClick: null,
    });

    this.contentContainer = this.add.container(0, 0);
    this.renderAll();
  }

  renderAll(delta = 0) {
    this.header.refreshCoins(delta);
    this.contentContainer.removeAll(true);

    const { width } = this.scale;
    const centerX = width / 2;

    this.renderSummaryCard(centerX, width);
    this.renderTestAdButton(centerX);
    this.renderTabs(centerX);

    if (this.activeTab === 'milestones') {
      this.renderMilestones(width);
    } else {
      this.renderMastery(width);
    }

    this.renderRecentActivity(width);
  }

  renderSummaryCard(centerX, width) {
    const card = this.add.graphics();
    card.fillStyle(0xffffff, 0.96);
    card.lineStyle(2.5, THEME.colors.ink, 1);
    card.fillRoundedRect(34, 122, width - 68, 86, 18);
    card.strokeRoundedRect(34, 122, width - 68, 86, 18);

    const bal = this.add
      .text(centerX, 149, `BALANCE: ${gameManager.coins} COINS`, {
        fontFamily: THEME.fonts.display,
        fontSize: '20px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    const rules = this.add
      .text(
        centerX,
        182,
        `+${COIN_RULES.CORRECT_ANSWER} Solve   •   +${COIN_RULES.DAILY_REWARD} Daily   •   -${COIN_RULES.HINT_COST} Hint   •   -${COIN_RULES.SKIP_COST} Skip`,
        {
          fontFamily: THEME.fonts.display,
          fontSize: '11.5px',
          fontStyle: 'bold',
          color: THEME.colors.textSecondary,
        }
      )
      .setOrigin(0.5);

    this.contentContainer.add([card, bal, rules]);
  }

  renderTestAdButton(centerX) {
    const btn = createButton(this, {
      x: centerX,
      y: 242,
      width: 300,
      height: 46,
      radius: 16,
      label: `FREE +${COIN_RULES.TEST_AD_REWARD} COINS  (TEST AD)`,
      fontSize: 15,
      color: THEME.colors.accentGold,
      shadowColor: THEME.colors.ink,
      textColor: THEME.colors.textPrimary,
      onClick: () => {
        runTestRewardedAd(this, (res) => {
          if (res.ok) {
            this.renderAll(res.reward);
          }
        });
      },
    });
    this.contentContainer.add(btn);
  }

  renderTabs(centerX) {
    const mCount = gameManager.getMilestoneStatus().filter((m) => m.claimable).length;
    const cCount = gameManager.getCategoryMasteryStatus().filter((c) => c.claimable).length;

    const tab1 = createButton(this, {
      x: centerX - 78,
      y: 298,
      width: 146,
      height: 36,
      radius: 12,
      label: mCount > 0 ? `MILESTONES (${mCount})` : 'MILESTONES',
      fontSize: 12,
      color: this.activeTab === 'milestones' ? THEME.colors.accentPurple : 0xffffff,
      shadowColor: THEME.colors.ink,
      textColor: this.activeTab === 'milestones' ? '#ffffff' : THEME.colors.textPrimary,
      onClick: () => {
        this.activeTab = 'milestones';
        this.renderAll();
      },
    });

    const tab2 = createButton(this, {
      x: centerX + 78,
      y: 298,
      width: 146,
      height: 36,
      radius: 12,
      label: cCount > 0 ? `MASTERY (${cCount})` : 'MASTERY',
      fontSize: 12,
      color: this.activeTab === 'mastery' ? THEME.colors.accentBlue : 0xffffff,
      shadowColor: THEME.colors.ink,
      textColor: this.activeTab === 'mastery' ? '#ffffff' : THEME.colors.textPrimary,
      onClick: () => {
        this.activeTab = 'mastery';
        this.renderAll();
      },
    });

    this.contentContainer.add([tab1, tab2]);
  }

  renderMilestones(width) {
    const milestones = gameManager.getMilestoneStatus();
    milestones.forEach((m, idx) => {
      const y = 356 + idx * 66;
      this.renderRewardRow(width, y, {
        title: m.label,
        sub: `${m.current} / ${m.target} levels  •  +${m.reward} coins`,
        claimable: m.claimable,
        claimed: m.claimed,
        onClaim: () => {
          const res = gameManager.claimMilestone(m.id);
          if (res.ok) {
            soundManager.playCoin();
            spawnCoinBurst(this, width / 2, y, 10);
            this.renderAll(res.reward);
            showModal(this, {
              title: 'Milestone Bonus!',
              badge: `+${res.reward} Coins`,
              body: `Awesome! You earned +${res.reward} coins for "${res.label}".`,
              accentColor: THEME.colors.successSolid,
            });
          }
        },
      });
    });
  }

  renderMastery(width) {
    const mastery = gameManager.getCategoryMasteryStatus();
    mastery.forEach((c, idx) => {
      const y = 342 + idx * 46;
      this.renderRewardRow(
        width,
        y,
        {
          title: c.title,
          sub: `${c.solved}/${c.total} • +${c.reward}`,
          claimable: c.claimable,
          claimed: c.claimed,
          compact: true,
          onClaim: () => {
            const res = gameManager.claimCategoryMastery(c.id);
            if (res.ok) {
              soundManager.playCoin();
              spawnCoinBurst(this, width / 2, y, 12);
              this.renderAll(res.reward);
              showModal(this, {
                title: 'Category Mastered!',
                badge: `+${res.reward} Coins`,
                body: `Congrats! You mastered ${res.label} and earned +${res.reward} bonus coins!`,
                accentColor: THEME.colors.successSolid,
              });
            }
          },
        }
      );
    });
  }

  renderRewardRow(width, y, opts) {
    const { title, sub, claimable, claimed, compact = false, onClaim } = opts;
    const h = compact ? 40 : 56;

    const card = this.add.graphics();
    card.fillStyle(claimed ? 0xdcfce7 : claimable ? 0xfef9c3 : 0xffffff, 0.96);
    card.lineStyle(2, THEME.colors.ink, 1);
    card.fillRoundedRect(34, y - h / 2, width - 68, h, 14);
    card.strokeRoundedRect(34, y - h / 2, width - 68, h, 14);

    const titleTxt = this.add
      .text(48, compact ? y : y - 9, title, {
        fontFamily: THEME.fonts.display,
        fontSize: compact ? '13px' : '14px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0, 0.5);

    const subTxt = this.add
      .text(compact ? 176 : 48, compact ? y : y + 12, sub, {
        fontFamily: THEME.fonts.display,
        fontSize: compact ? '11.5px' : '12px',
        color: THEME.colors.textSecondary,
      })
      .setOrigin(0, 0.5);

    const btn = createButton(this, {
      x: width - 80,
      y,
      width: 74,
      height: compact ? 28 : 34,
      radius: 10,
      label: claimed ? 'DONE' : claimable ? 'CLAIM' : 'LOCKED',
      fontSize: 11,
      color: claimed ? 0x86efac : claimable ? THEME.colors.successSolid : 0xe2e8f0,
      shadowColor: THEME.colors.ink,
      textColor: claimable ? '#ffffff' : THEME.colors.textPrimary,
      disabled: !claimable,
      onClick: claimable ? onClaim : undefined,
    });

    this.contentContainer.add([card, titleTxt, subTxt, btn]);
  }

  renderRecentActivity(width) {
    const startY = 582;
    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 0.95);
    panel.lineStyle(2.2, THEME.colors.ink, 1);
    panel.fillRoundedRect(34, startY, width - 68, 198, 18);
    panel.strokeRoundedRect(34, startY, width - 68, 198, 18);

    const heading = this.add
      .text(width / 2, startY + 24, 'RECENT COIN ACTIVITY', {
        fontFamily: THEME.fonts.display,
        fontSize: '14px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    this.contentContainer.add([panel, heading]);

    const history = gameManager.getCoinHistory(5);
    if (history.length === 0) {
      const empty = this.add
        .text(
          width / 2,
          startY + 106,
          'No coin activity yet.\nSolve a puzzle or try Free +25!',
          {
            fontFamily: THEME.fonts.display,
            fontSize: '13px',
            color: THEME.colors.textMuted,
            align: 'center',
            lineSpacing: 4,
          }
        )
        .setOrigin(0.5);
      this.contentContainer.add(empty);
      return;
    }

    history.forEach((tx, idx) => {
      const y = startY + 58 + idx * 29;
      const lbl = this.add
        .text(50, y, tx.label, {
          fontFamily: THEME.fonts.display,
          fontSize: '12.5px',
          color: THEME.colors.textPrimary,
        })
        .setOrigin(0, 0.5);

      const amt = this.add
        .text(width - 50, y, tx.amount > 0 ? `+${tx.amount}` : `${tx.amount}`, {
          fontFamily: THEME.fonts.display,
          fontSize: '13px',
          fontStyle: 'bold',
          color: tx.amount > 0 ? '#15803d' : '#dc2626',
        })
        .setOrigin(1, 0.5);

      this.contentContainer.add([lbl, amt]);
    });
  }
}
