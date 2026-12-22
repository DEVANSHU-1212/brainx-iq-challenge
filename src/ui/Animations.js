import { THEME } from '../config/theme.js';

/**
 * Comic notebook-style particle and feedback animation helpers.
 */
export function spawnConfettiBurst(scene, x, y, count = 20) {
  const palette = [
    THEME.colors.accentGold,
    THEME.colors.accentPurple,
    THEME.colors.accentPink,
    THEME.colors.accentBlue,
    THEME.colors.successSolid,
    THEME.colors.accentCyan,
  ];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
    const speed = 75 + Math.random() * 115;
    const color = palette[i % palette.length];

    const piece =
      i % 2 === 0
        ? scene.add.rectangle(x, y, 10, 10, color, 1).setStrokeStyle(1.5, THEME.colors.ink, 0.9)
        : scene.add.circle(x, y, 5.5, color, 1).setStrokeStyle(1.5, THEME.colors.ink, 0.9);

    piece.setDepth(650);

    scene.tweens.add({
      targets: piece,
      x: x + Math.cos(angle) * speed,
      y: y + Math.sin(angle) * speed + 70,
      angle: Math.random() * 360 - 180,
      alpha: 0,
      scale: 0.4,
      duration: 680 + Math.random() * 340,
      ease: 'Cubic.easeOut',
      onComplete: () => piece.destroy(),
    });
  }
}

export function spawnCoinBurst(scene, x, y, count = 8) {
  for (let i = 0; i < count; i++) {
    const spreadX = (Math.random() - 0.5) * 140;
    const coin = scene.add.circle(x, y, 9, THEME.colors.accentGold, 1);
    coin.setStrokeStyle(2, THEME.colors.ink, 1);
    coin.setDepth(650);

    scene.tweens.add({
      targets: coin,
      x: x + spreadX,
      y: y - (60 + Math.random() * 90),
      alpha: 0,
      scale: 0.55,
      duration: 620 + Math.random() * 240,
      ease: 'Quad.easeOut',
      onComplete: () => coin.destroy(),
    });
  }
}

export function spawnFloatingBadge(scene, x, y, text, color = '#15803d') {
  const badge = scene.add
    .text(x, y, text, {
      fontFamily: THEME.fonts.display,
      fontSize: '20px',
      fontStyle: 'bold',
      color,
      stroke: '#ffffff',
      strokeThickness: 4,
    })
    .setOrigin(0.5)
    .setDepth(660)
    .setScale(0.6);

  scene.tweens.add({
    targets: badge,
    y: y - 54,
    scale: 1.05,
    alpha: { from: 1, to: 0 },
    duration: 850,
    ease: 'Back.easeOut',
    onComplete: () => badge.destroy(),
  });
}

export function pulseTarget(scene, target, peakScale = 1.12) {
  const baseScale = target.scaleX || 1;
  scene.tweens.add({
    targets: target,
    scale: baseScale * peakScale,
    duration: 110,
    yoyo: true,
    ease: 'Back.easeOut',
  });
}
