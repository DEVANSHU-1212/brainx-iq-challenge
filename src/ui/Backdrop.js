import { THEME } from '../config/theme.js';

/**
 * Draws the Brain Test style warm wooden desk backdrop with a spiral-bound
 * lined notebook page, punched spiral holes, and pink header rule.
 * @param {Phaser.Scene} scene
 */
export function createBackdrop(scene) {
  const { width, height } = scene.scale;
  const g = scene.add.graphics();

  // 1. Warm wooden desk base
  g.fillGradientStyle(
    THEME.colors.woodLight,
    THEME.colors.woodMid,
    THEME.colors.woodMid,
    THEME.colors.woodLight,
    1
  );
  g.fillRect(0, 0, width, height);

  // Subtle vertical wood grain planks
  g.lineStyle(1.5, THEME.colors.woodGrain, 0.35);
  for (let x = 14; x < width; x += 28) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, height);
    g.strokePath();
  }

  const pLeft = THEME.dimensions.paperLeft;
  const pTop = THEME.dimensions.paperTop;
  const pW = THEME.dimensions.paperRight - THEME.dimensions.paperLeft;
  const pH = THEME.dimensions.paperBottom - THEME.dimensions.paperTop;

  // 2. Stacked page drop shadow & slightly rotated back sheet
  const backSheet = scene.add.graphics();
  backSheet.fillStyle(THEME.colors.paperShadow, 0.35);
  backSheet.fillRoundedRect(pLeft + 6, pTop + 8, pW, pH, 8);
  backSheet.fillStyle(THEME.colors.paperUnder, 1);
  backSheet.lineStyle(1.5, 0xd6cfc2, 1);
  backSheet.fillRoundedRect(pLeft + 3, pTop + 4, pW, pH, 6);
  backSheet.strokeRoundedRect(pLeft + 3, pTop + 4, pW, pH, 6);

  // 3. Main crisp lined notebook sheet
  const sheet = scene.add.graphics();
  sheet.fillStyle(THEME.colors.paperBg, 1);
  sheet.lineStyle(2, 0xe2ddd2, 1);
  sheet.fillRoundedRect(pLeft, pTop, pW, pH, 6);
  sheet.strokeRoundedRect(pLeft, pTop, pW, pH, 6);

  // Pink top header margin line (like classic notebook paper)
  const headerRuleY = pTop + 94;
  sheet.lineStyle(2.2, THEME.colors.paperMargin, 0.85);
  sheet.beginPath();
  sheet.moveTo(pLeft + 2, headerRuleY);
  sheet.lineTo(pLeft + pW - 2, headerRuleY);
  sheet.strokePath();

  // Horizontal blue-grey ruled lines
  sheet.lineStyle(1.3, THEME.colors.paperLine, 0.9);
  for (let y = headerRuleY + 34; y < pTop + pH - 16; y += 34) {
    sheet.beginPath();
    sheet.moveTo(pLeft + 4, y);
    sheet.lineTo(pLeft + pW - 4, y);
    sheet.strokePath();
  }

  // 4. Spiral binder punch holes along top edge
  const holeCount = 9;
  const holeStartX = pLeft + 26;
  const holeStep = (pW - 52) / (holeCount - 1);
  for (let i = 0; i < holeCount; i++) {
    const hx = holeStartX + i * holeStep;
    const hy = pTop + 16;

    // Punched notch & hole
    sheet.fillStyle(THEME.colors.spiralHole, 0.85);
    sheet.fillCircle(hx, hy, 6.5);
    sheet.lineStyle(1.5, 0x9c744f, 0.7);
    sheet.strokeCircle(hx, hy, 6.5);

    // Little spiral wire loop rising out of the hole
    sheet.lineStyle(2.2, THEME.colors.spiralWire, 0.75);
    sheet.beginPath();
    sheet.arc(hx, hy - 7, 5, Math.PI, 0, false);
    sheet.strokePath();
  }

  return sheet;
}
