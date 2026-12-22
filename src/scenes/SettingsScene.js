import Phaser from 'phaser';
import { THEME } from '../config/theme.js';
import { gameManager } from '../services/GameManager.js';
import { soundManager } from '../services/SoundManager.js';
import { createBackdrop } from '../ui/Backdrop.js';
import { createButton } from '../ui/Button.js';
import { createHeaderBar } from '../ui/HeaderBar.js';
import { showModal } from '../ui/Modal.js';
import { fadeInScene, goToScene } from '../ui/transitions.js';

const LANGUAGES = ['English', 'Hindi', 'Hinglish'];

/**
 * Screen 9: Settings (Notebook Style, auto-persisted via LocalStorage)
 */
export class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SettingsScene' });
  }

  create() {
    fadeInScene(this);
    createBackdrop(this);

    const { width } = this.scale;
    const centerX = width / 2;

    createHeaderBar(this, {
      title: 'SETTINGS',
      onBack: () => goToScene(this, 'HomeScene'),
    });

    this.renderToggleRow(196, 'Sound Effects', gameManager.settings.soundEnabled, (nextVal) => {
      gameManager.updateSettings({ soundEnabled: nextVal });
      if (nextVal) soundManager.playCoin();
    });

    this.renderToggleRow(288, 'Touch Vibration', gameManager.settings.vibrationEnabled, (nextVal) => {
      gameManager.updateSettings({ vibrationEnabled: nextVal });
    });

    this.renderLanguageCard(centerX, 412);

    this.add
      .text(centerX, 536, 'Progress, coins & settings auto-save\nautomatically on this device!', {
        fontFamily: THEME.fonts.display,
        fontSize: '13px',
        fontStyle: 'bold',
        color: THEME.colors.textSecondary,
        align: 'center',
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    createButton(this, {
      x: centerX,
      y: 618,
      width: 240,
      height: 50,
      radius: 18,
      label: 'BACK TO HOME',
      fontSize: 16,
      color: THEME.colors.accentPurple,
      shadowColor: THEME.colors.ink,
      onClick: () => goToScene(this, 'HomeScene'),
    });

    createButton(this, {
      x: centerX,
      y: 690,
      width: 240,
      height: 46,
      radius: 16,
      label: 'RESET PROGRESS',
      fontSize: 14,
      color: THEME.colors.danger,
      shadowColor: THEME.colors.ink,
      onClick: () => {
        showModal(this, {
          title: 'Reset All Progress?',
          badge: 'Cannot Be Undone',
          body: 'This will reset your solved levels, coins (back to 100), streak, and reward claims.',
          confirmLabel: 'Reset',
          cancelLabel: 'Cancel',
          accentColor: THEME.colors.danger,
          onConfirm: () => {
            gameManager.resetProgress();
            goToScene(this, 'HomeScene');
          },
        });
      },
    });
  }

  renderToggleRow(y, label, initialValue, onChange) {
    const { width } = this.scale;
    let enabled = initialValue;

    const card = this.add.graphics();
    card.fillStyle(0xffffff, 0.96);
    card.lineStyle(2.5, THEME.colors.ink, 1);
    card.fillRoundedRect(34, y - 34, width - 68, 68, 18);
    card.strokeRoundedRect(34, y - 34, width - 68, 68, 18);

    this.add
      .text(52, y, label, {
        fontFamily: THEME.fonts.display,
        fontSize: '17px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0, 0.5);

    const btnContainer = this.add.container(0, 0);
    const rebuildBtn = () => {
      btnContainer.removeAll(true);
      const toggleBtn = createButton(this, {
        x: width - 86,
        y,
        width: 80,
        height: 40,
        radius: 14,
        label: enabled ? 'ON' : 'OFF',
        fontSize: 15,
        color: enabled ? THEME.colors.successSolid : 0xcbd5e1,
        shadowColor: THEME.colors.ink,
        textColor: enabled ? '#ffffff' : THEME.colors.textPrimary,
        onClick: () => {
          enabled = !enabled;
          onChange(enabled);
          rebuildBtn();
        },
      });
      btnContainer.add(toggleBtn);
    };
    rebuildBtn();
  }

  renderLanguageCard(centerX, y) {
    const { width } = this.scale;
    const card = this.add.graphics();
    card.fillStyle(0xffffff, 0.96);
    card.lineStyle(2.5, THEME.colors.ink, 1);
    card.fillRoundedRect(34, y - 60, width - 68, 122, 18);
    card.strokeRoundedRect(34, y - 60, width - 68, 122, 18);

    this.add
      .text(centerX, y - 30, 'Language', {
        fontFamily: THEME.fonts.display,
        fontSize: '17px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    const pillsContainer = this.add.container(0, 0);
    const rebuildPills = () => {
      pillsContainer.removeAll(true);
      const startX = centerX - 96;
      LANGUAGES.forEach((lang, idx) => {
        const active = gameManager.settings.language === lang;
        const btn = createButton(this, {
          x: startX + idx * 96,
          y: y + 20,
          width: 88,
          height: 40,
          radius: 13,
          label: lang,
          fontSize: 13,
          color: active ? THEME.colors.accentBlue : 0xf1f5f9,
          shadowColor: THEME.colors.ink,
          textColor: THEME.colors.textPrimary,
          onClick: () => {
            gameManager.updateSettings({ language: lang });
            rebuildPills();
          },
        });
        pillsContainer.add(btn);
      });
    };
    rebuildPills();
  }
}
