const STORAGE_KEY = 'brainx_iq_challenge_save_v1';
const SAVE_VERSION = 1;
const VALID_LANGUAGES = new Set(['English', 'Hindi', 'Hinglish']);

function getDefaultStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Converts a GameManager instance into a JSON-safe snapshot.
 * @param {object} gm
 */
export function serializeGameState(gm) {
  return {
    version: SAVE_VERSION,
    updatedAt: new Date().toISOString(),
    coins: gm.coins,
    unlockedUpTo: gm.unlockedUpTo,
    currentLevel: gm.currentLevel,
    completedLevels: Array.from(gm.completedLevels),
    skippedLevels: Array.from(gm.skippedLevels),
    unlockedHints: Array.from(gm.unlockedHints),
    claimedMilestones: Array.from(gm.claimedMilestones),
    claimedCategories: Array.from(gm.claimedCategories),
    dailyLastClaimedDate: gm.dailyLastClaimedDate,
    dailyStreak: gm.dailyStreak,
    coinHistory: gm.coinHistory.slice(0, 30),
    stats: { ...gm.stats },
    settings: { ...gm.settings },
  };
}

/**
 * Safely hydrates a GameManager instance from a parsed save object.
 * Protects against partial, stale, or corrupted entries.
 * @param {object} gm
 * @param {object} data
 */
export function applySavedState(gm, data) {
  if (!data || typeof data !== 'object') return false;

  if (typeof data.coins === 'number' && Number.isFinite(data.coins) && data.coins >= 0) {
    gm.coins = Math.floor(data.coins);
  }

  if (typeof data.unlockedUpTo === 'number' && Number.isFinite(data.unlockedUpTo)) {
    gm.unlockedUpTo = Math.min(gm.maxPlayableLevel, Math.max(1, Math.floor(data.unlockedUpTo)));
  }

  if (typeof data.currentLevel === 'number' && Number.isFinite(data.currentLevel)) {
    gm.currentLevel = Math.min(gm.maxPlayableLevel, Math.max(1, Math.floor(data.currentLevel)));
  }

  if (Array.isArray(data.completedLevels)) {
    gm.completedLevels = new Set(
      data.completedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= gm.maxPlayableLevel)
    );
  }

  if (Array.isArray(data.skippedLevels)) {
    gm.skippedLevels = new Set(
      data.skippedLevels.filter(
        (n) => Number.isInteger(n) && n >= 1 && n <= gm.maxPlayableLevel && !gm.completedLevels.has(n)
      )
    );
  }

  if (Array.isArray(data.unlockedHints)) {
    gm.unlockedHints = new Set(data.unlockedHints.map((k) => String(k)));
  }

  if (Array.isArray(data.claimedMilestones)) {
    gm.claimedMilestones = new Set(data.claimedMilestones.map((k) => String(k)));
  }

  if (Array.isArray(data.claimedCategories)) {
    gm.claimedCategories = new Set(data.claimedCategories.map((k) => String(k)));
  }

  if (typeof data.dailyLastClaimedDate === 'string' || data.dailyLastClaimedDate === null) {
    gm.dailyLastClaimedDate = data.dailyLastClaimedDate;
  }

  if (typeof data.dailyStreak === 'number' && Number.isFinite(data.dailyStreak) && data.dailyStreak >= 0) {
    gm.dailyStreak = Math.floor(data.dailyStreak);
  }

  if (Array.isArray(data.coinHistory)) {
    gm.coinHistory = data.coinHistory
      .filter((tx) => tx && typeof tx.amount === 'number' && typeof tx.label === 'string')
      .slice(0, 30);
  }

  if (data.stats && typeof data.stats === 'object') {
    Object.keys(gm.stats).forEach((key) => {
      const val = data.stats[key];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        gm.stats[key] = Math.floor(val);
      }
    });
  }

  if (data.settings && typeof data.settings === 'object') {
    if (typeof data.settings.soundEnabled === 'boolean') {
      gm.settings.soundEnabled = data.settings.soundEnabled;
    }
    if (typeof data.settings.vibrationEnabled === 'boolean') {
      gm.settings.vibrationEnabled = data.settings.vibrationEnabled;
    }
    if (VALID_LANGUAGES.has(data.settings.language)) {
      gm.settings.language = data.settings.language;
    }
  }

  return true;
}

/**
 * LocalStorage persistence wrapper with safe error handling.
 */
export class StorageService {
  constructor(options = {}) {
    this.key = options.key || STORAGE_KEY;
    this.storage = options.storage ?? getDefaultStorage();
  }

  save(gm) {
    if (!this.storage) return false;
    try {
      const payload = JSON.stringify(serializeGameState(gm));
      this.storage.setItem(this.key, payload);
      return true;
    } catch {
      return false;
    }
  }

  load(gm) {
    if (!this.storage) return false;
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return applySavedState(gm, parsed);
    } catch {
      return false;
    }
  }

  clear() {
    if (!this.storage) return false;
    try {
      this.storage.removeItem(this.key);
      return true;
    } catch {
      return false;
    }
  }
}

export const storageService = new StorageService();
