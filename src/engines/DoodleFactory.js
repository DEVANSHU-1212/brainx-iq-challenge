import { THEME } from '../config/theme.js';
import { BrainMascot } from '../ui/BrainMascot.js';

/**
 * Reusable comic-ink doodle builder for BrainX puzzles.
 * Every prop uses bold black ink outlines to match the spiral-notebook aesthetic.
 */
export const DoodleFactory = {
  createProp(scene, spec) {
    const {
      kind,
      x = 0,
      y = 0,
      scale = 1,
      color = THEME.colors.accentPurple,
      label = '',
      variant = 'default',
    } = spec;

    if (kind === 'mascot') {
      return new BrainMascot(scene, x, y, { scale: scale || 1.1, mood: variant || 'thinking' });
    }

    const container = scene.add.container(x, y);
    const g = scene.add.graphics();
    const ink = THEME.colors.ink;

    switch (kind) {
      case 'cat':
        this.drawCat(g, ink, color === THEME.colors.accentPurple ? 0xfb923c : color, variant);
        break;
      case 'cookie':
        this.drawCookie(g, ink);
        break;
      case 'barbedWire':
        this.drawBarbedWire(g, ink);
        break;
      case 'baby':
        return this.createBaby(scene, x, y, scale);
      case 'toyBox':
        this.drawToyBox(g, ink, color);
        break;
      case 'boxLid':
        this.drawBoxLid(g, ink, label || 'TOY BOX');
        break;
      case 'pacifier':
        this.drawPacifier(g, ink);
        break;
      case 'bottle':
        this.drawBottle(g, ink);
        break;
      case 'rattle':
        this.drawRattle(g, ink);
        break;
      case 'star':
        this.drawStar(g, ink, color === THEME.colors.accentPurple ? THEME.colors.accentGold : color, 28);
        break;
      case 'trapezoid':
        this.drawTrapezoid(g, ink, color);
        break;
      case 'apple':
        this.drawApple(g, ink, color === THEME.colors.accentPurple ? 0xef4444 : color);
        break;
      case 'egg':
        this.drawEgg(g, ink, variant);
        break;
      case 'cloud':
        this.drawCloud(g, ink, variant === 'dark' ? 0x94a3b8 : 0xffffff);
        break;
      case 'sun':
        this.drawSun(g, ink);
        break;
      case 'key':
        this.drawKey(g, ink);
        break;
      case 'lock':
        this.drawLock(g, ink, variant === 'open');
        break;
      case 'balloon':
        this.drawBalloon(g, ink, color);
        break;
      case 'diamond':
        this.drawDiamond(g, ink, color);
        break;
      case 'triangle':
        this.drawTriangle(g, ink, color);
        break;
      case 'circle':
        g.fillStyle(color, 1);
        g.lineStyle(2.8, ink, 1);
        g.fillCircle(0, 0, 28);
        g.strokeCircle(0, 0, 28);
        break;
      case 'square':
        g.fillStyle(color, 1);
        g.lineStyle(2.8, ink, 1);
        g.fillRoundedRect(-26, -26, 52, 52, 8);
        g.strokeRoundedRect(-26, -26, 52, 52, 8);
        break;
      case 'clock':
        this.drawClock(g, ink, spec.hour ?? 3, spec.minute ?? 0);
        break;
      case 'moon':
        this.drawMoon(g, ink, color === THEME.colors.accentPurple ? 0xfef08a : color);
        break;
      case 'heart':
        this.drawHeart(g, ink, color === THEME.colors.accentPurple ? THEME.colors.accentPink : color);
        break;
      case 'magnet':
        this.drawMagnet(g, ink);
        break;
      case 'candle':
        this.drawCandle(g, ink, variant === 'lit');
        break;
      case 'ice':
        this.drawIce(g, ink);
        break;
      case 'car':
        this.drawCar(g, ink, color === THEME.colors.accentPurple ? THEME.colors.danger : color);
        break;
      case 'plank':
        this.drawPlank(g, ink);
        break;
      case 'bush':
        this.drawBush(g, ink);
        break;
      case 'text':
        break;
      case 'card':
      default:
        g.fillStyle(color, 1);
        g.lineStyle(2.8, ink, 1);
        g.fillRoundedRect(-44, -26, 88, 52, 12);
        g.strokeRoundedRect(-44, -26, 88, 52, 12);
        break;
    }

    container.add(g);

    if (label && kind !== 'boxLid') {
      const txt = scene.add
        .text(0, kind === 'cat' ? 76 : 0, label, {
          fontFamily: THEME.fonts.display,
          fontSize: spec.fontSize ? `${spec.fontSize}px` : '14px',
          fontStyle: 'bold',
          color: spec.labelColor || THEME.colors.textPrimary,
          align: 'center',
        })
        .setOrigin(0.5);
      container.add(txt);
      container.labelObj = txt;
    }

    if (scale !== 1) container.setScale(scale);
    return container;
  },

  drawCat(g, ink, furColor) {
    g.fillStyle(furColor, 1);
    g.lineStyle(3, ink, 1);
    g.fillTriangle(-32, -26, -24, -56, -8, -32);
    g.strokeTriangle(-32, -26, -24, -56, -8, -32);
    g.fillTriangle(32, -26, 24, -56, 8, -32);
    g.strokeTriangle(32, -26, 24, -56, 8, -32);
    g.fillEllipse(0, 32, 66, 68);
    g.strokeEllipse(0, 32, 66, 68);
    g.fillCircle(0, -14, 34);
    g.strokeCircle(0, -14, 34);
    g.fillStyle(ink, 1);
    g.fillCircle(-12, -18, 4);
    g.fillCircle(12, -18, 4);
    g.fillStyle(0xf472b6, 1);
    g.fillTriangle(-5, -10, 5, -10, 0, -4);
    g.lineStyle(2.5, ink, 1);
    g.beginPath();
    g.arc(0, 0, 8, 0.1 * Math.PI, 0.9 * Math.PI);
    g.strokePath();
    g.lineStyle(6, furColor, 1);
    g.beginPath();
    g.arc(36, 40, 22, -Math.PI * 0.4, Math.PI * 0.45);
    g.strokePath();
  },

  drawCookie(g, ink) {
    g.fillStyle(0xf59e0b, 1);
    g.lineStyle(3, ink, 1);
    g.fillCircle(0, 0, 32);
    g.strokeCircle(0, 0, 32);
    g.fillStyle(0x78350f, 1);
    [
      [-12, -10],
      [10, -14],
      [-8, 12],
      [14, 8],
      [0, -2],
    ].forEach(([cx, cy]) => g.fillCircle(cx, cy, 4.5));
  },

  drawBarbedWire(g, ink) {
    g.lineStyle(3.2, ink, 1);
    for (let i = -110; i <= 90; i += 22) {
      g.strokeCircle(i + 10, 0, 16);
      g.beginPath();
      g.moveTo(i, -18);
      g.lineTo(i + 12, -24);
      g.moveTo(i + 10, 18);
      g.lineTo(i + 20, 24);
      g.strokePath();
    }
  },

  createBaby(scene, x, y, scale) {
    const baby = scene.add.container(x, y);
    const bg = scene.add.graphics();
    const ink = THEME.colors.ink;
    bg.fillStyle(0xfed7aa, 1);
    bg.lineStyle(3, ink, 1);
    bg.fillCircle(-58, 0, 14);
    bg.strokeCircle(-58, 0, 14);
    bg.fillCircle(58, 0, 14);
    bg.strokeCircle(58, 0, 14);
    bg.fillCircle(0, 0, 56);
    bg.strokeCircle(0, 0, 56);
    bg.beginPath();
    bg.arc(0, -58, 12, Math.PI * 0.2, Math.PI * 1.1);
    bg.strokePath();
    bg.fillStyle(THEME.colors.accentGold, 1);
    bg.fillCircle(-4, -64, 6);
    bg.strokeCircle(-4, -64, 6);

    bg.lineStyle(3.2, ink, 1);
    bg.beginPath();
    bg.moveTo(-28, -14);
    bg.lineTo(-14, -8);
    bg.lineTo(-28, -2);
    bg.moveTo(28, -14);
    bg.lineTo(14, -8);
    bg.lineTo(28, -2);
    bg.strokePath();

    const tears = scene.add.graphics();
    tears.fillStyle(0x7dd3fc, 0.9);
    tears.lineStyle(2, ink, 0.8);
    tears.fillRoundedRect(-28, 0, 14, 72, 6);
    tears.strokeRoundedRect(-28, 0, 14, 72, 6);
    tears.fillRoundedRect(14, 0, 14, 72, 6);
    tears.strokeRoundedRect(14, 0, 14, 72, 6);

    const mouth = scene.add.graphics();
    mouth.fillStyle(0xfb7185, 1);
    mouth.lineStyle(2.8, ink, 1);
    mouth.fillEllipse(0, 22, 34, 24);
    mouth.strokeEllipse(0, 22, 34, 24);

    baby.add([bg, tears, mouth]);
    scene.tweens.add({
      targets: tears,
      scaleY: { from: 0.92, to: 1.06 },
      duration: 320,
      yoyo: true,
      repeat: -1,
    });

    baby.calmDown = () => {
      tears.setVisible(false);
      mouth.clear();
      mouth.lineStyle(3, ink, 1);
      mouth.beginPath();
      mouth.arc(0, 18, 12, 0.1 * Math.PI, 0.9 * Math.PI);
      mouth.strokePath();
    };

    if (scale !== 1) baby.setScale(scale);
    return baby;
  },

  drawToyBox(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillRoundedRect(-44, -22, 88, 52, 10);
    g.strokeRoundedRect(-44, -22, 88, 52, 10);
  },

  drawBoxLid(g, ink, text) {
    g.fillStyle(THEME.colors.accentGold, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillRoundedRect(-50, -14, 100, 26, 8);
    g.strokeRoundedRect(-50, -14, 100, 26, 8);
    void text;
  },

  drawPacifier(g, ink) {
    g.fillStyle(THEME.colors.accentCyan, 1);
    g.lineStyle(2.5, ink, 1);
    g.fillEllipse(0, 0, 34, 24);
    g.strokeEllipse(0, 0, 34, 24);
    g.fillStyle(THEME.colors.accentGold, 1);
    g.fillCircle(0, 8, 9);
    g.strokeCircle(0, 8, 9);
  },

  drawBottle(g, ink) {
    g.fillStyle(0xffffff, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillRoundedRect(-16, -24, 32, 54, 10);
    g.strokeRoundedRect(-16, -24, 32, 54, 10);
    g.fillStyle(THEME.colors.accentBlue, 1);
    g.fillRoundedRect(-12, -34, 24, 12, 5);
    g.strokeRoundedRect(-12, -34, 24, 12, 5);
  },

  drawRattle(g, ink) {
    g.fillStyle(THEME.colors.accentPink, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillCircle(0, -16, 18);
    g.strokeCircle(0, -16, 18);
    g.fillStyle(THEME.colors.accentGold, 1);
    g.fillRoundedRect(-5, 2, 10, 32, 5);
    g.strokeRoundedRect(-5, 2, 10, 32, 5);
  },

  drawStar(g, ink, color, outerR = 28) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : outerR * 0.46;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      pts.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
    }
    g.fillPoints(pts, true);
    g.strokePoints(pts, true);
  },

  drawTrapezoid(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.5, ink, 1);
    const pts = [
      { x: -24, y: -26 },
      { x: 28, y: -26 },
      { x: 22, y: 26 },
      { x: -30, y: 26 },
    ];
    g.fillPoints(pts, true);
    g.strokePoints(pts, true);
  },

  drawApple(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillCircle(-7, 2, 20);
    g.fillCircle(7, 2, 20);
    g.strokeCircle(0, 2, 24);
    g.lineStyle(3, 0x78350f, 1);
    g.beginPath();
    g.moveTo(0, -20);
    g.lineTo(3, -32);
    g.strokePath();
    g.fillStyle(0x4ade80, 1);
    g.fillEllipse(10, -26, 14, 8);
  },

  drawEgg(g, ink, variant) {
    g.fillStyle(0xfef3c7, 1);
    g.lineStyle(3, ink, 1);
    g.fillEllipse(0, 0, 56, 74);
    g.strokeEllipse(0, 0, 56, 74);
    if (variant === 'cracked') {
      g.lineStyle(2.5, ink, 1);
      g.beginPath();
      g.moveTo(-18, -4);
      g.lineTo(-4, 6);
      g.lineTo(8, -6);
      g.lineTo(20, 4);
      g.strokePath();
    }
  },

  drawCloud(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillCircle(-24, 4, 22);
    g.fillCircle(24, 4, 22);
    g.fillCircle(0, -10, 26);
    g.fillRoundedRect(-38, 0, 76, 26, 12);
    g.strokeRoundedRect(-44, -24, 88, 50, 24);
  },

  drawSun(g, ink) {
    g.fillStyle(THEME.colors.accentGold, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillCircle(0, 0, 26);
    g.strokeCircle(0, 0, 26);
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i;
      g.beginPath();
      g.moveTo(Math.cos(a) * 32, Math.sin(a) * 32);
      g.lineTo(Math.cos(a) * 42, Math.sin(a) * 42);
      g.strokePath();
    }
  },

  drawKey(g, ink) {
    g.fillStyle(THEME.colors.accentGold, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillCircle(-16, 0, 12);
    g.strokeCircle(-16, 0, 12);
    g.fillRoundedRect(-4, -4, 34, 8, 3);
    g.strokeRoundedRect(-4, -4, 34, 8, 3);
    g.fillRect(16, 4, 5, 8);
    g.fillRect(24, 4, 5, 10);
  },

  drawLock(g, ink, isOpen) {
    g.lineStyle(4, 0x64748b, 1);
    g.beginPath();
    g.arc(0, isOpen ? -24 : -16, 14, Math.PI, 0, false);
    g.strokePath();
    g.fillStyle(THEME.colors.accentGold, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillRoundedRect(-22, -12, 44, 36, 8);
    g.strokeRoundedRect(-22, -12, 44, 36, 8);
    g.fillStyle(ink, 1);
    g.fillCircle(0, 4, 5);
  },

  drawBalloon(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillEllipse(0, -6, 44, 54);
    g.strokeEllipse(0, -6, 44, 54);
    g.beginPath();
    g.moveTo(0, 21);
    g.lineTo(0, 50);
    g.strokePath();
  },

  drawDiamond(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    const pts = [
      { x: 0, y: -28 },
      { x: 26, y: 0 },
      { x: 0, y: 28 },
      { x: -26, y: 0 },
    ];
    g.fillPoints(pts, true);
    g.strokePoints(pts, true);
  },

  drawTriangle(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillTriangle(0, -28, 28, 24, -28, 24);
    g.strokeTriangle(0, -28, 28, 24, -28, 24);
  },

  drawClock(g, ink, hour, minute) {
    g.fillStyle(0xffffff, 1);
    g.lineStyle(3, ink, 1);
    g.fillCircle(0, 0, 32);
    g.strokeCircle(0, 0, 32);
    const hAngle = ((hour % 12) + minute / 60) * (Math.PI / 6) - Math.PI / 2;
    const mAngle = (minute / 60) * Math.PI * 2 - Math.PI / 2;
    g.lineStyle(3.5, ink, 1);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(hAngle) * 16, Math.sin(hAngle) * 16);
    g.strokePath();
    g.lineStyle(2.5, THEME.colors.danger, 1);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(mAngle) * 23, Math.sin(mAngle) * 23);
    g.strokePath();
    g.fillStyle(ink, 1);
    g.fillCircle(0, 0, 3.5);
  },

  drawMoon(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillCircle(0, 0, 26);
    g.strokeCircle(0, 0, 26);
    g.fillStyle(THEME.colors.paperBg, 1);
    g.fillCircle(10, -4, 20);
  },

  drawHeart(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillCircle(-12, -8, 16);
    g.fillCircle(12, -8, 16);
    g.fillTriangle(-27, -2, 27, -2, 0, 28);
    g.strokeCircle(-12, -8, 16);
    g.strokeCircle(12, -8, 16);
  },

  drawMagnet(g, ink) {
    g.lineStyle(12, 0xef4444, 1);
    g.beginPath();
    g.arc(0, 0, 20, Math.PI, 0, false);
    g.strokePath();
    g.fillStyle(0xcbd5e1, 1);
    g.lineStyle(2.5, ink, 1);
    g.fillRect(-26, 0, 12, 16);
    g.strokeRect(-26, 0, 12, 16);
    g.fillRect(14, 0, 12, 16);
    g.strokeRect(14, 0, 12, 16);
  },

  drawCandle(g, ink, isLit) {
    g.fillStyle(0xfef3c7, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillRoundedRect(-16, -24, 32, 62, 6);
    g.strokeRoundedRect(-16, -24, 32, 62, 6);
    g.lineStyle(3, ink, 1);
    g.beginPath();
    g.moveTo(0, -24);
    g.lineTo(0, -34);
    g.strokePath();
    if (isLit) {
      g.fillStyle(THEME.colors.accentOrange, 1);
      g.fillEllipse(0, -46, 16, 24);
      g.strokeEllipse(0, -46, 16, 24);
      g.fillStyle(THEME.colors.accentGold, 1);
      g.fillEllipse(0, -44, 8, 14);
    }
  },

  drawIce(g, ink) {
    g.fillStyle(0xbae6fd, 0.9);
    g.lineStyle(2.8, ink, 1);
    g.fillRoundedRect(-34, -30, 68, 60, 12);
    g.strokeRoundedRect(-34, -30, 68, 60, 12);
    g.lineStyle(2, 0xffffff, 0.9);
    g.beginPath();
    g.moveTo(-20, -14);
    g.lineTo(-4, -22);
    g.moveTo(8, 12);
    g.lineTo(22, 4);
    g.strokePath();
  },

  drawCar(g, ink, color) {
    g.fillStyle(color, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillRoundedRect(-34, -14, 68, 28, 8);
    g.strokeRoundedRect(-34, -14, 68, 28, 8);
    g.fillRoundedRect(-20, -28, 40, 16, 6);
    g.strokeRoundedRect(-20, -28, 40, 16, 6);
    g.fillStyle(0x1e293b, 1);
    g.fillCircle(-18, 16, 9);
    g.fillCircle(18, 16, 9);
  },

  drawPlank(g, ink) {
    g.fillStyle(0xd97706, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillRoundedRect(-44, -10, 88, 20, 5);
    g.strokeRoundedRect(-44, -10, 88, 20, 5);
  },

  drawBush(g, ink) {
    g.fillStyle(0x4ade80, 1);
    g.lineStyle(2.8, ink, 1);
    g.fillCircle(-24, 6, 22);
    g.fillCircle(24, 6, 22);
    g.fillCircle(0, -10, 26);
    g.strokeRoundedRect(-44, -24, 88, 52, 22);
  },
};
