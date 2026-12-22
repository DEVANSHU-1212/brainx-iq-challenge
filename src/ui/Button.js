import { THEME } from '../config/theme.js';
import { soundManager } from '../services/SoundManager.js';

/**
 * Creates a playful comic-doodle button with bold black ink outline and 3D offset lip.
 * Matches the Brain Test sticker UI aesthetic.
 * @param {Phaser.Scene} scene
 * @param {object} opts
 */
export function createButton(scene, opts) {
  const {
    x,
    y,
    width = 250,
    height = 54,
    label,
    color = THEME.colors.accentPurple,
    shadowColor = THEME.colors.ink,
    textColor = THEME.colors.textWhite,
    fontSize = 18,
    radius = 20,
    disabled = false,
    onClick,
  } = opts;

  const container = scene.add.container(x, y);
  const lipOffset = 4;

  // Crisp comic ink shadow lip
  const shadow = scene.add.graphics();
  shadow.fillStyle(disabled ? 0x94a3b8 : shadowColor, 1);
  shadow.fillRoundedRect(-width / 2 + 1, -height / 2 + lipOffset, width, height, radius);

  const face = scene.add.graphics();
  face.fillStyle(disabled ? 0xe2e8f0 : color, 1);
  face.lineStyle(2.5, THEME.colors.ink, disabled ? 0.45 : 1);
  face.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
  face.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);

  // Subtle cartoon top highlight
  const gloss = scene.add.graphics();
  gloss.fillStyle(0xffffff, disabled ? 0.12 : 0.28);
  gloss.fillRoundedRect(-width / 2 + 10, -height / 2 + 5, width - 20, height * 0.3, radius * 0.6);

  const textObj = scene.add
    .text(0, 0, label, {
      fontFamily: THEME.fonts.display,
      fontSize: `${fontSize}px`,
      fontStyle: 'bold',
      color: disabled ? '#64748b' : textColor,
      align: 'center',
    })
    .setOrigin(0.5);

  container.add([shadow, face, gloss, textObj]);
  container.setSize(width, height + lipOffset);
  container.setInteractive({ useHandCursor: !disabled });

  if (!disabled && onClick) {
    container.on('pointerdown', () => {
      scene.tweens.killTweensOf(container);
      scene.tweens.add({
        targets: container,
        scaleX: 0.94,
        scaleY: 0.92,
        duration: 70,
        ease: 'Quad.easeOut',
      });
    });

    container.on('pointerup', () => {
      scene.tweens.killTweensOf(container);
      scene.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 120,
        ease: 'Back.easeOut',
      });
      soundManager.playTap();
      onClick();
    });

    container.on('pointerout', () => {
      scene.tweens.killTweensOf(container);
      scene.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 90,
      });
    });
  }

  container.setLabel = (newLabel) => textObj.setText(newLabel);
  return container;
}

/**
 * Creates a circular comic icon button with bold black ink border (like Brain Test's
 * top gear/back buttons and bottom Hint/Calendar/Skip doodle icons).
 * @param {Phaser.Scene} scene
 * @param {object} opts
 */
export function createCircleIconButton(scene, opts) {
  const {
    x,
    y,
    radius = 23,
    color = THEME.colors.accentGold,
    icon,
    textColor = THEME.colors.textPrimary,
    fontSize = 20,
    badge,
    onClick,
  } = opts;

  const container = scene.add.container(x, y);

  const shadow = scene.add.circle(1, 4, radius, THEME.colors.ink, 0.9);
  const circle = scene.add.circle(0, 0, radius, color, 1);
  circle.setStrokeStyle(2.8, THEME.colors.ink, 1);

  const shine = scene.add.ellipse(-radius * 0.25, -radius * 0.35, radius * 0.65, radius * 0.3, 0xffffff, 0.45);

  const iconText = scene.add
    .text(0, 1, icon, {
      fontFamily: THEME.fonts.display,
      fontSize: `${fontSize}px`,
      fontStyle: 'bold',
      color: textColor,
    })
    .setOrigin(0.5);

  container.add([shadow, circle, shine, iconText]);

  if (badge) {
    const badgeBg = scene.add.graphics();
    badgeBg.fillStyle(0xffffff, 1);
    badgeBg.lineStyle(2, THEME.colors.ink, 1);
    badgeBg.fillRoundedRect(2, -radius - 6, 34, 18, 9);
    badgeBg.strokeRoundedRect(2, -radius - 6, 34, 18, 9);

    const badgeTxt = scene.add
      .text(19, -radius + 3, badge, {
        fontFamily: THEME.fonts.display,
        fontSize: '10px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);
    container.add([badgeBg, badgeTxt]);
  }

  container.setSize(radius * 2 + 6, radius * 2 + 6);
  container.setInteractive({ useHandCursor: true });

  if (onClick) {
    container.on('pointerdown', () => {
      scene.tweens.add({ targets: container, scale: 0.9, duration: 70 });
    });
    container.on('pointerup', () => {
      scene.tweens.add({ targets: container, scale: 1, duration: 110, ease: 'Back.easeOut' });
      soundManager.playTap();
      onClick();
    });
    container.on('pointerout', () => {
      scene.tweens.add({ targets: container, scale: 1, duration: 90 });
    });
  }

  return container;
}
