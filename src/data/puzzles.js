import { THEME } from '../config/theme.js';
import { HIDDEN_LEVELS } from './levels/hiddenLevels.js';
import { LOGIC_LEVELS } from './levels/logicLevels.js';
import { MATH_LEVELS } from './levels/mathLevels.js';
import { OBSERVATION_LEVELS } from './levels/observationLevels.js';
import { TRICKY_LEVELS } from './levels/trickyLevels.js';

/**
 * Complete 50-level campaign dataset for BRAINX - IQ CHALLENGE.
 * 1-10: Logic | 11-20: Tricky | 21-30: Math | 31-40: Hidden | 41-50: Observation
 */
export const CAMPAIGN_PUZZLES = [
  ...LOGIC_LEVELS,
  ...TRICKY_LEVELS,
  ...MATH_LEVELS,
  ...HIDDEN_LEVELS,
  ...OBSERVATION_LEVELS,
];

export const DAILY_PUZZLE = {
  id: 'daily',
  category: 'hidden',
  difficulty: 'Hard',
  type: 'hidden_find',
  question: 'Tap the hidden GOLD STAR to win!',
  hint: 'The star is hiding right in front of you—try dragging the BrainX mascot aside!',
  explanation: 'Think beyond the obvious! The gold star was hiding behind the BrainX mascot.',
  targets: [{ id: 'gold-star', kind: 'star', x: 195, y: 345, hitW: 64, hitH: 64 }],
  covers: [{ kind: 'mascot', x: 195, y: 345, scale: 1.25, variant: 'thinking', hitW: 120, hitH: 120 }],
  decoys: [
    {
      asButton: true,
      x: 99,
      y: 530,
      width: 86,
      height: 56,
      label: 'Moon',
      color: THEME.colors.accentBlue,
      wrongMessage: 'That is a Moon button, not the Gold Star!',
    },
    {
      asButton: true,
      x: 195,
      y: 530,
      width: 86,
      height: 56,
      label: 'Heart',
      color: THEME.colors.accentPink,
      wrongMessage: 'That is a Heart button, not the Gold Star!',
    },
    {
      asButton: true,
      x: 291,
      y: 530,
      width: 86,
      height: 56,
      label: 'Box',
      color: THEME.colors.accentPurple,
      wrongMessage: 'That is a Box button, not the Gold Star!',
    },
  ],
};

export function getPuzzleById(id) {
  if (id === 'daily') return DAILY_PUZZLE;
  return CAMPAIGN_PUZZLES.find((p) => p.id === id) || null;
}
