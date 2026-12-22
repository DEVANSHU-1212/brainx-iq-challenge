import { THEME } from '../config/theme.js';
import { gameManager } from '../services/GameManager.js';
import { createCircleIconButton } from './Button.js';
import { goToScene } from './transitions.js';

/**
 * Brain Test style notebook top bar:
 * Left circular Back button, bold ink title, right interactive Coin/Bulb pill with '+' badge.
 * @param {Phaser.Scene} scene
 * @param {object} opts
 */
export function createHeaderBar(scene, opts) {
  const { title, onBack, showCoins = true, onCoinsClick } = opts;
  const { width } = scene.scale;
  const barY = 74;

  const container = scene.add.container(0, 0);

  if (onBack) {
    const backBtn = createCircleIconButton(scene, {
      x: 56,
      y: barY,
      radius: 21,
      color: THEME.colors.accentGold,
      icon: '←',
      fontSize: 21,
      onClick: onBack,
    });
    container.add(backBtn);
  }

  const titleText = scene.add
    .text(width / 2, barY, title, {
      fontFamily: THEME.fonts.display,
      fontSize: '20px',
      fontStyle: 'bold',
      color: THEME.colors.textPrimary,
    })
    .setOrigin(0.5);
  container.add(titleText);

  let coinValueText = null;
  let coinGroup = null;
  let claimDot = null;
  if (showCoins) {
    coinGroup = scene.add.container(width - 75, barY);

    const pillBg = scene.add.graphics();
    pillBg.fillStyle(0xffffff, 1);
    pillBg.lineStyle(2.5, THEME.colors.ink, 1);
    pillBg.fillRoundedRect(-39, -17, 78, 34, 17);
    pillBg.strokeRoundedRect(-39, -17, 78, 34, 17);

    const bulb = scene.add.circle(31, 0, 15, THEME.colors.accentGold, 1);
    bulb.setStrokeStyle(2.5, THEME.colors.ink, 1);
    const bulbSpark = scene.add
      .text(31, 0, '★', {
        fontFamily: THEME.fonts.display,
        fontSize: '14px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    coinValueText = scene.add
      .text(-12, 0, `${gameManager.coins}`, {
        fontFamily: THEME.fonts.display,
        fontSize: '15px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    coinGroup.add([pillBg, bulb, bulbSpark, coinValueText]);

    // Default interactive link opens RewardsScene (unless explicitly disabled with null)
    const clickable = onCoinsClick !== null;
    if (clickable) {
      const plusDot = scene.add.circle(41, -11, 8, THEME.colors.successSolid, 1);
      plusDot.setStrokeStyle(1.8, THEME.colors.ink, 1);
      const plusTxt = scene.add
        .text(41, -11, '+', {
          fontFamily: THEME.fonts.display,
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      claimDot = scene.add.circle(-35, -14, 7, THEME.colors.danger, 1);
      claimDot.setStrokeStyle(1.5, THEME.colors.ink, 1);
      claimDot.setVisible(gameManager.getClaimableRewardsCount() > 0);

      coinGroup.add([plusDot, plusTxt, claimDot]);
      coinGroup.setSize(96, 40);
      coinGroup.setInteractive({ useHandCursor: true });
      coinGroup.on('pointerdown', () => {
        scene.tweens.add({ targets: coinGroup, scale: 0.93, duration: 70 });
      });
      coinGroup.on('pointerup', () => {
        scene.tweens.add({ targets: coinGroup, scale: 1, duration: 100 });
        if (typeof onCoinsClick === 'function') {
          onCoinsClick();
        } else {
          goToScene(scene, 'RewardsScene', { returnTo: scene.scene.key });
        }
      });
      coinGroup.on('pointerout', () => {
        scene.tweens.add({ targets: coinGroup, scale: 1, duration: 90 });
      });
    }

    container.add(coinGroup);
  }

  container.refreshCoins = (delta = 0) => {
    if (!coinValueText || !coinGroup) return;
    coinValueText.setText(`${gameManager.coins}`);
    if (claimDot) {
      claimDot.setVisible(gameManager.getClaimableRewardsCount() > 0);
    }

    if (delta !== 0) {
      scene.tweens.killTweensOf(coinGroup);
      coinGroup.setScale(1);
      scene.tweens.add({
        targets: coinGroup,
        scale: 1.15,
        duration: 110,
        yoyo: true,
        ease: 'Back.easeOut',
      });

      const deltaStr = delta > 0 ? `+${delta}` : `${delta}`;
      const deltaTxt = scene.add
        .text(width - 75, barY + 26, deltaStr, {
          fontFamily: THEME.fonts.display,
          fontSize: '15px',
          fontStyle: 'bold',
          color: delta > 0 ? '#15803d' : '#dc2626',
        })
        .setOrigin(0.5)
        .setDepth(550);

      scene.tweens.add({
        targets: deltaTxt,
        y: barY + 46,
        alpha: 0,
        duration: 750,
        ease: 'Quad.easeOut',
        onComplete: () => deltaTxt.destroy(),
      });
    }
  };

  return container;
}
