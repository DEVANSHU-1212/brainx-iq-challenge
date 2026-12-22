import { CURRENT_PLAYABLE_LEVELS, gameManager } from '../services/GameManager.js';

/**
 * Compatibility re-export so existing references stay valid while GameManager
 * serves as the single source of truth for Core Gameplay state.
 */
export const MAX_PREVIEW_LEVEL = CURRENT_PLAYABLE_LEVELS;
export const uiState = gameManager;
