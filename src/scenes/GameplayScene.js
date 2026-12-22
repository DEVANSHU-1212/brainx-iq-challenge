import Phaser from 'phaser';
import { CATEGORIES, THEME } from '../config/theme.js';
import { getPuzzleById } from '../data/puzzles.js';
import { PuzzleEngine } from '../engines/PuzzleEngine.js';
import { COIN_RULES, gameManager } from '../services/GameManager.js';
import { soundManager } from '../services/SoundManager.js';
import { spawnCoinBurst, spawnConfettiBurst } from '../ui/Animations.js';
import { createBackdrop } from '../ui/Backdrop.js';
import { BrainMascot } from '../ui/BrainMascot.js';
import { createButton, createCircleIconButton } from '../ui/Button.js';
import { createHeaderBar } from '../ui/HeaderBar.js';
import { showModal } from '../ui/Modal.js';
import { fadeInScene, goToScene } from '../ui/transitions.js';
import { runTestRewardedAd } from './RewardsScene.js';

/**
 * Screens 4, 5, 6: Gameplay Screen + Correct Answer Overlay + Wrong Answer Feedback.
 * Now cleanly driven by PuzzleEngine + declarative puzzle data.
 */
export class GameplayScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameplayScene' });
  }

  init(data) {
    this.level = data?.level ?? gameManager.currentLevel ?? 1;
    this.mode = data?.mode ?? 'campaign';
    this.isResolved = false;
  }

  create() {
    fadeInScene(this);
    createBackdrop(this);

    const isDaily = this.mode === 'daily';
    const catIdx = Math.max(
      0,
      CATEGORIES.findIndex((c) => this.level >= c.start && this.level <= c.end)
    );
    const category = CATEGORIES[catIdx] || CATEGORIES[0];
    this.categoryIndex = catIdx;
    const headerTitle = isDaily ? 'DAILY PUZZLE' : `LEVEL ${this.level}`;

    this.header = createHeaderBar(this, {
      title: headerTitle,
      onBack: () =>
        goToScene(
          this,
          isDaily ? 'DailyChallengeScene' : 'LevelSelectScene',
          isDaily ? {} : { categoryIndex: this.categoryIndex }
        ),
      onCoinsClick: () =>
        goToScene(this, 'RewardsScene', {
          returnTo: 'GameplayScene',
          returnData: { level: this.level, mode: this.mode },
        }),
    });

    this.puzzleKey = isDaily ? 'daily' : this.level;
    this.puzzle = getPuzzleById(this.puzzleKey) || {
      id: this.puzzleKey,
      question: `Puzzle ${this.level} could not be loaded.`,
      hint: 'Return to Level Selection and pick another level.',
      explanation: 'Fallback state.',
      type: 'none',
    };

    const subLabel = isDaily
      ? `Daily Bonus • +${COIN_RULES.DAILY_REWARD} Coins`
      : `${category.title} • ${this.puzzle.difficulty || 'Tough'}`;

    this.buildQuestionHeader(subLabel);
    this.stageContainer = this.add.container(0, 0);

    this.engine = new PuzzleEngine(this, this.stageContainer, {
      onCorrect: () => this.showCorrectOverlay(),
      onWrong: (msg) => this.showWrongFeedback(msg),
      onInfo: (msg) => this.showInfoFeedback(msg),
    });

    this.renderPuzzle();
    this.buildBottomDock();
  }

  buildQuestionHeader(subLabel) {
    const { width } = this.scale;

    this.add
      .text(width / 2, 132, subLabel, {
        fontFamily: THEME.fonts.display,
        fontSize: '12px',
        fontStyle: 'bold',
        color: THEME.colors.textAccent,
      })
      .setOrigin(0.5);

    this.questionText = this.add
      .text(width / 2, 168, this.puzzle.question, {
        fontFamily: THEME.fonts.display,
        fontSize: '20px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
        align: 'center',
        wordWrap: { width: width - 76 },
      })
      .setOrigin(0.5);

    this.feedbackBanner = this.add
      .text(width / 2, 206, '', {
        fontFamily: THEME.fonts.display,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#dc2626',
      })
      .setOrigin(0.5);
  }

  renderPuzzle() {
    this.questionText.setColor(THEME.colors.textPrimary);
    this.feedbackBanner.setText('');

    if (this.puzzle.type === 'none') {
      this.stageContainer.removeAll(true);
      const backBtn = createButton(this, {
        x: this.scale.width / 2,
        y: 410,
        width: 240,
        height: 54,
        label: 'BACK TO LEVELS',
        color: THEME.colors.accentPurple,
        shadowColor: THEME.colors.ink,
        onClick: () => goToScene(this, 'LevelSelectScene'),
      });
      this.stageContainer.add(backBtn);
      return;
    }

    this.engine.render(this.puzzle);
  }

  buildBottomDock() {
    const { width, height } = this.scale;
    const dockY = height - 74;
    const isCampaign = this.mode === 'campaign';
    const canSkip = isCampaign && !gameManager.isLevelCompleted(this.level) && this.puzzle.type !== 'none';

    this.dockContainer = this.add.container(0, 0);
    const renderDock = () => {
      this.dockContainer.removeAll(true);
      const hintUnlocked = gameManager.isHintUnlocked(this.puzzleKey);
      const positions = canSkip ? [68, 152, 238, 322] : [78, width / 2, width - 78];

      const hintBtn = createCircleIconButton(this, {
        x: positions[0],
        y: dockY,
        radius: 25,
        color: THEME.colors.accentCyan,
        icon: '🔍',
        fontSize: 21,
        badge: hintUnlocked ? 'FREE' : `-${COIN_RULES.HINT_COST}`,
        onClick: () => {
          const res = gameManager.useHint(this.puzzleKey);
          if (!res.ok) {
            showModal(this, {
              title: 'Need More Coins',
              badge: `Hint Costs ${COIN_RULES.HINT_COST} Coins`,
              body: `You have ${res.coins} coins. Watch a quick test ad for +${COIN_RULES.TEST_AD_REWARD} free coins?`,
              confirmLabel: `Free +${COIN_RULES.TEST_AD_REWARD}`,
              cancelLabel: 'Close',
              accentColor: THEME.colors.accentGold,
              onConfirm: () => {
                runTestRewardedAd(this, (adRes) => {
                  if (adRes.ok) this.header.refreshCoins(adRes.reward);
                });
              },
            });
            return;
          }

          if (res.cost > 0) {
            this.header.refreshCoins(-res.cost);
            renderDock();
          }

          soundManager.playHint();
          showModal(this, {
            title: 'BrainX Hint',
            badge: res.alreadyUnlocked ? 'Unlocked Hint' : `-${COIN_RULES.HINT_COST} Coins`,
            body: this.puzzle.hint,
            confirmLabel: 'Back to Puzzle',
            accentColor: THEME.colors.accentPurple,
          });
        },
      });

      const levelsBtn = createCircleIconButton(this, {
        x: positions[1],
        y: dockY,
        radius: 24,
        color: THEME.colors.accentGold,
        icon: '☰',
        fontSize: 19,
        onClick: () => goToScene(this, 'LevelSelectScene', { categoryIndex: this.categoryIndex }),
      });

      const resetBtn = createCircleIconButton(this, {
        x: positions[2],
        y: dockY,
        radius: 25,
        color: THEME.colors.accentBlue,
        icon: '↻',
        fontSize: 23,
        textColor: '#ffffff',
        onClick: () => this.renderPuzzle(),
      });

      this.dockContainer.add([hintBtn, levelsBtn, resetBtn]);

      if (canSkip) {
        const skipBtn = createCircleIconButton(this, {
          x: positions[3],
          y: dockY,
          radius: 25,
          color: THEME.colors.danger,
          icon: '⏭',
          fontSize: 19,
          textColor: '#ffffff',
          badge: `-${COIN_RULES.SKIP_COST}`,
          onClick: () => {
            if (!gameManager.canAfford(COIN_RULES.SKIP_COST)) {
              showModal(this, {
                title: 'Need More Coins',
                badge: `Skip Costs ${COIN_RULES.SKIP_COST} Coins`,
                body: `You have ${gameManager.coins} coins. Watch a quick test ad for +${COIN_RULES.TEST_AD_REWARD} free coins?`,
                confirmLabel: `Free +${COIN_RULES.TEST_AD_REWARD}`,
                cancelLabel: 'Close',
                accentColor: THEME.colors.accentGold,
                onConfirm: () => {
                  runTestRewardedAd(this, (adRes) => {
                    if (adRes.ok) this.header.refreshCoins(adRes.reward);
                  });
                },
              });
              return;
            }

            showModal(this, {
              title: `Skip Level ${this.level}?`,
              badge: `Cost: -${COIN_RULES.SKIP_COST} Coins`,
              body: 'Skip this puzzle and unlock the next level? You can replay skipped levels later for +10 coins.',
              confirmLabel: `Skip (-${COIN_RULES.SKIP_COST})`,
              cancelLabel: 'Cancel',
              accentColor: THEME.colors.danger,
              onConfirm: () => {
                const res = gameManager.skipLevel(this.level);
                if (!res.ok) return;
                this.header.refreshCoins(-res.cost);
                if (res.nextLevel) {
                  gameManager.currentLevel = res.nextLevel;
                  goToScene(this, 'GameplayScene', { level: res.nextLevel, mode: 'campaign' });
                } else {
                  goToScene(this, 'LevelSelectScene');
                }
              },
            });
          },
        });
        this.dockContainer.add(skipBtn);
      }
    };

    renderDock();
  }

  showInfoFeedback(message) {
    soundManager.playPop();
    this.feedbackBanner.setText(message);
    this.feedbackBanner.setColor('#15803d');
  }

  showWrongFeedback(message) {
    gameManager.recordWrongAttempt();
    soundManager.playWrong();
    if (gameManager.settings.vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(45);
    }

    this.feedbackBanner.setText(`✗  ${message}`);
    this.feedbackBanner.setColor('#dc2626');

    this.tweens.killTweensOf(this.stageContainer);
    this.stageContainer.x = 0;
    this.tweens.add({
      targets: this.stageContainer,
      x: { from: -9, to: 9 },
      duration: 50,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        this.stageContainer.x = 0;
      },
    });

    this.time.delayedCall(1800, () => {
      if (!this.sys || !this.sys.isActive() || this.isResolved) return;
      this.feedbackBanner.setText('');
    });
  }

  showCorrectOverlay() {
    if (this.isResolved) return;
    this.isResolved = true;

    const isDaily = this.mode === 'daily';
    const result = isDaily
      ? gameManager.completeDailyChallenge()
      : gameManager.completeCampaignLevel(this.level);
    const reward = result.reward;

    soundManager.playCorrect();
    spawnConfettiBurst(this, this.scale.width / 2, this.scale.height * 0.42, 22);
    if (reward > 0) {
      soundManager.playCoin();
      spawnCoinBurst(this, this.scale.width / 2, this.scale.height * 0.38, 10);
      this.header.refreshCoins(reward);
    }

    const { width, height } = this.scale;
    const overlay = this.add.container(0, 0).setDepth(600);
    overlay.add(this.add.rectangle(width / 2, height / 2, width, height, 0x1e1b18, 0.58).setInteractive());

    const card = this.add.container(width / 2, height / 2).setScale(0.85).setAlpha(0);
    const shadow = this.add.graphics();
    shadow.fillStyle(THEME.colors.ink, 0.25);
    shadow.fillRoundedRect(-154, -176, 320, 368, 26);

    const box = this.add.graphics();
    box.fillStyle(THEME.colors.paperBg, 1);
    box.lineStyle(3.2, THEME.colors.ink, 1);
    box.fillRoundedRect(-160, -184, 320, 368, 26);
    box.strokeRoundedRect(-160, -184, 320, 368, 26);

    const winMascot = new BrainMascot(this, 0, -104, { scale: 0.72, mood: 'celebrate' });

    const title = this.add
      .text(0, -24, 'GENIUS!', {
        fontFamily: THEME.fonts.display,
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#15803d',
      })
      .setOrigin(0.5);

    const coinNote =
      reward > 0 ? `+${reward} Coins Earned!` : 'Already Solved (No Duplicate Reward)';

    const rewardText = this.add
      .text(0, 10, coinNote, {
        fontFamily: THEME.fonts.display,
        fontSize: '14px',
        fontStyle: 'bold',
        color: THEME.colors.textAccent,
      })
      .setOrigin(0.5);

    const explainText = this.add
      .text(0, 64, this.puzzle.explanation, {
        fontFamily: THEME.fonts.display,
        fontSize: '14px',
        color: THEME.colors.textPrimary,
        align: 'center',
        wordWrap: { width: 276 },
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    const continueBtn = createButton(this, {
      x: 0,
      y: 136,
      width: 226,
      height: 52,
      radius: 18,
      label: 'CONTINUE',
      color: THEME.colors.successSolid,
      shadowColor: THEME.colors.ink,
      onClick: () => {
        goToScene(this, 'LevelCompleteScene', {
          level: this.level,
          mode: this.mode,
          reward,
        });
      },
    });

    card.add([shadow, box, winMascot, title, rewardText, explainText, continueBtn]);
    overlay.add(card);

    this.tweens.add({
      targets: card,
      scale: 1,
      alpha: 1,
      duration: 230,
      ease: 'Back.easeOut',
    });
  }
}
