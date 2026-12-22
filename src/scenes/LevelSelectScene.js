import Phaser from 'phaser';
import { CATEGORIES, THEME } from '../config/theme.js';
import { gameManager } from '../services/GameManager.js';
import { createBackdrop } from '../ui/Backdrop.js';
import { createButton } from '../ui/Button.js';
import { createHeaderBar } from '../ui/HeaderBar.js';
import { showModal } from '../ui/Modal.js';
import { fadeInScene, goToScene } from '../ui/transitions.js';

/**
 * Screen 3: Level Selection (Notebook Card Grid with Solved, Skipped, Unlocked & Locked states)
 */
export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelSelectScene' });
    this.selectedCategoryIndex = 0;
  }

  init(data) {
    if (typeof data?.categoryIndex === 'number') {
      this.selectedCategoryIndex = data.categoryIndex;
    }
  }

  create() {
    fadeInScene(this);
    createBackdrop(this);

    createHeaderBar(this, {
      title: 'LEVELS (1–50)',
      onBack: () => goToScene(this, 'HomeScene'),
    });

    this.gridContainer = this.add.container(0, 0);
    this.tabsContainer = this.add.container(0, 0);

    this.renderCategoryTabs();
    this.renderLevelGrid();
  }

  renderCategoryTabs() {
    this.tabsContainer.removeAll(true);
    const { width } = this.scale;
    const cat = CATEGORIES[this.selectedCategoryIndex];

    const card = this.add.graphics();
    card.fillStyle(0xffffff, 0.96);
    card.lineStyle(2.5, THEME.colors.ink, 1);
    card.fillRoundedRect(34, 128, width - 68, 70, 18);
    card.strokeRoundedRect(34, 128, width - 68, 70, 18);

    const catTitle = this.add
      .text(width / 2, 150, cat.title.toUpperCase(), {
        fontFamily: THEME.fonts.display,
        fontSize: '18px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    const catSub = this.add
      .text(width / 2, 176, `Levels ${cat.range}  •  Difficulty scales Easy → Hard`, {
        fontFamily: THEME.fonts.display,
        fontSize: '12px',
        fontStyle: 'bold',
        color: THEME.colors.textSecondary,
      })
      .setOrigin(0.5);

    this.tabsContainer.add([card, catTitle, catSub]);

    const pillY = 228;
    const startX = 63;
    const stepX = 66;

    CATEGORIES.forEach((item, idx) => {
      const isActive = idx === this.selectedCategoryIndex;
      const btn = createButton(this, {
        x: startX + idx * stepX,
        y: pillY,
        width: 60,
        height: 36,
        radius: 12,
        label: item.range,
        fontSize: 12,
        color: isActive ? item.color : 0xffffff,
        shadowColor: THEME.colors.ink,
        textColor: THEME.colors.textPrimary,
        onClick: () => {
          this.selectedCategoryIndex = idx;
          this.renderCategoryTabs();
          this.renderLevelGrid();
        },
      });
      this.tabsContainer.add(btn);
    });
  }

  renderLevelGrid() {
    this.gridContainer.removeAll(true);
    const cat = CATEGORIES[this.selectedCategoryIndex];
    const cols = 2;
    const cardW = 152;
    const cardH = 92;
    const gapX = 16;
    const gapY = 14;
    const startX = 111;
    const startY = 308;

    for (let i = 0; i < 10; i++) {
      const levelNum = cat.start + i;
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      const isCompleted = gameManager.isLevelCompleted(levelNum);
      const isSkipped = gameManager.isLevelSkipped(levelNum);
      const isUnlocked = gameManager.isLevelUnlocked(levelNum);
      const difficulty = i < 4 ? 'Easy' : i < 8 ? 'Medium' : 'Hard';

      const tile = this.createLevelTile(x, y, cardW, cardH, {
        levelNum,
        difficulty,
        isCompleted,
        isSkipped,
        isUnlocked,
        category: cat,
      });
      this.gridContainer.add(tile);
    }
  }

  createLevelTile(x, y, w, h, info) {
    const { levelNum, difficulty, isCompleted, isSkipped, isUnlocked, category } = info;
    const container = this.add.container(x, y);

    const shadow = this.add.graphics();
    shadow.fillStyle(THEME.colors.ink, isUnlocked ? 0.9 : 0.35);
    shadow.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 16);

    const bg = this.add.graphics();
    const fillColor = isCompleted
      ? 0xdcfce7
      : isSkipped
        ? 0xfef3c7
        : isUnlocked
          ? 0xffffff
          : THEME.colors.lockedBg;

    bg.fillStyle(fillColor, 1);
    bg.lineStyle(2.5, THEME.colors.ink, isUnlocked ? 1 : 0.45);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);

    const topBar = this.add.graphics();
    if (isUnlocked) {
      const barCol = isCompleted
        ? THEME.colors.successSolid
        : isSkipped
          ? THEME.colors.accentOrange
          : category.color;
      topBar.fillStyle(barCol, 1);
      topBar.fillRoundedRect(-w / 2 + 2, -h / 2 + 2, w - 4, 12, { tl: 13, tr: 13, bl: 0, br: 0 });
    }

    const statusLabel = isCompleted
      ? '★ SOLVED'
      : isSkipped
        ? 'SKIPPED • PLAY'
        : isUnlocked
          ? 'PLAYABLE'
          : 'LOCKED';
    const statusColor = isCompleted
      ? '#15803d'
      : isSkipped
        ? '#b45309'
        : isUnlocked
          ? '#6d28d9'
          : '#64748b';

    const lvlText = this.add
      .text(0, -10, `LEVEL ${levelNum}`, {
        fontFamily: THEME.fonts.display,
        fontSize: '18px',
        fontStyle: 'bold',
        color: isUnlocked ? THEME.colors.textPrimary : '#64748b',
      })
      .setOrigin(0.5);

    const diffText = this.add
      .text(0, 11, difficulty, {
        fontFamily: THEME.fonts.display,
        fontSize: '12px',
        color: THEME.colors.textSecondary,
      })
      .setOrigin(0.5);

    const badgeText = this.add
      .text(0, 29, statusLabel, {
        fontFamily: THEME.fonts.display,
        fontSize: '11px',
        fontStyle: 'bold',
        color: statusColor,
      })
      .setOrigin(0.5);

    container.add([shadow, bg, topBar, lvlText, diffText, badgeText]);
    container.setSize(w, h + 4);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerdown', () => {
      this.tweens.add({ targets: container, scale: 0.95, duration: 70 });
    });

    container.on('pointerup', () => {
      this.tweens.add({ targets: container, scale: 1, duration: 100 });
      if (isUnlocked) {
        gameManager.currentLevel = levelNum;
        goToScene(this, 'GameplayScene', { level: levelNum, mode: 'campaign' });
      } else {
        showModal(this, {
          title: `Level ${levelNum} Locked`,
          badge: `${category.title} • ${difficulty}`,
          body:
            levelNum > gameManager.maxPlayableLevel
              ? `Levels ${gameManager.maxPlayableLevel + 1}–50 will arrive in Phase 5 (First 50 Levels).`
              : `Solve or skip Level ${gameManager.unlockedUpTo} first to unlock Level ${levelNum}.`,
          accentColor: THEME.colors.accentPurple,
        });
      }
    });

    container.on('pointerout', () => {
      this.tweens.add({ targets: container, scale: 1, duration: 90 });
    });

    return container;
  }
}
