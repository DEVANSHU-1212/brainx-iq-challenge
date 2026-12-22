import { THEME } from '../config/theme.js';
import { createButton } from './Button.js';

/**
 * Displays a crisp notebook sticky-card modal dialog with bold ink border.
 * Supports optional Cancel button for coin-spend confirmations (e.g., Skip Level).
 * @param {Phaser.Scene} scene
 * @param {object} opts
 */
export function showModal(scene, opts) {
  const {
    title,
    body,
    badge,
    confirmLabel = 'Got It!',
    cancelLabel,
    accentColor = THEME.colors.accentPurple,
    onConfirm,
    onCancel,
  } = opts;

  const { width, height } = scene.scale;
  const overlay = scene.add.container(0, 0).setDepth(500);

  const dim = scene.add
    .rectangle(width / 2, height / 2, width, height, 0x1e1b18, 0.55)
    .setInteractive();

  const cardW = width - 56;
  const cardH = 296;
  const card = scene.add.container(width / 2, height / 2).setScale(0.85).setAlpha(0);

  const shadow = scene.add.graphics();
  shadow.fillStyle(THEME.colors.ink, 0.25);
  shadow.fillRoundedRect(-cardW / 2 + 6, -cardH / 2 + 8, cardW, cardH, 24);

  const box = scene.add.graphics();
  box.fillStyle(THEME.colors.paperBg, 1);
  box.lineStyle(3, THEME.colors.ink, 1);
  box.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
  box.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);

  const strip = scene.add.graphics();
  strip.fillStyle(accentColor, 1);
  strip.fillRoundedRect(-cardW / 2 + 3, -cardH / 2 + 3, cardW - 6, 46, {
    tl: 20,
    tr: 20,
    bl: 0,
    br: 0,
  });

  const titleObj = scene.add
    .text(0, -cardH / 2 + 26, title, {
      fontFamily: THEME.fonts.display,
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffffff',
      align: 'center',
    })
    .setOrigin(0.5);

  const elements = [shadow, box, strip, titleObj];

  if (badge) {
    const badgeBg = scene.add.graphics();
    badgeBg.fillStyle(THEME.colors.accentGold, 0.45);
    badgeBg.lineStyle(2, THEME.colors.ink, 1);
    badgeBg.fillRoundedRect(-102, -68, 204, 30, 15);
    badgeBg.strokeRoundedRect(-102, -68, 204, 30, 15);

    const badgeTxt = scene.add
      .text(0, -53, badge, {
        fontFamily: THEME.fonts.display,
        fontSize: '12px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);
    elements.push(badgeBg, badgeTxt);
  }

  const bodyObj = scene.add
    .text(0, 14, body, {
      fontFamily: THEME.fonts.display,
      fontSize: '15px',
      color: THEME.colors.textPrimary,
      align: 'center',
      wordWrap: { width: cardW - 44 },
      lineSpacing: 5,
    })
    .setOrigin(0.5);
  elements.push(bodyObj);

  const closeModal = (callback) => {
    scene.tweens.add({
      targets: card,
      scale: 0.9,
      alpha: 0,
      duration: 130,
      onComplete: () => {
        overlay.destroy();
        if (callback) callback();
      },
    });
  };

  if (cancelLabel) {
    const cancelBtn = createButton(scene, {
      x: -72,
      y: 98,
      width: 128,
      height: 46,
      radius: 16,
      label: cancelLabel,
      fontSize: 15,
      color: 0xe2e8f0,
      shadowColor: THEME.colors.ink,
      textColor: THEME.colors.textPrimary,
      onClick: () => closeModal(onCancel),
    });

    const okBtn = createButton(scene, {
      x: 72,
      y: 98,
      width: 128,
      height: 46,
      radius: 16,
      label: confirmLabel,
      fontSize: 15,
      color: accentColor,
      shadowColor: THEME.colors.ink,
      onClick: () => closeModal(onConfirm),
    });

    elements.push(cancelBtn, okBtn);
  } else {
    const okBtn = createButton(scene, {
      x: 0,
      y: 98,
      width: 196,
      height: 48,
      label: confirmLabel,
      color: accentColor,
      shadowColor: THEME.colors.ink,
      onClick: () => closeModal(onConfirm),
    });
    elements.push(okBtn);
  }

  card.add(elements);
  overlay.add([dim, card]);

  scene.tweens.add({
    targets: card,
    scale: 1,
    alpha: 1,
    duration: 210,
    ease: 'Back.easeOut',
  });

  return overlay;
}
