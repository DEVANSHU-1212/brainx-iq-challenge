import { storageService } from './StorageService.js';

/**
 * Core gameplay economy & progression rules for BRAINX - IQ CHALLENGE.
 */
export const COIN_RULES = {
  INITIAL_COINS: 100,
  CORRECT_ANSWER: 10,
  DAILY_REWARD: 50,
  HINT_COST: 20,
  SKIP_COST: 50,
  TEST_AD_REWARD: 25,
  CATEGORY_MASTERY_BONUS: 50,
};

export const MILESTONES = [
  { id: 'solved_10', label: 'Solve 10 Levels', target: 10, reward: 25 },
  { id: 'solved_25', label: 'Solve 25 Levels', target: 25, reward: 50 },
  { id: 'solved_50', label: 'Solve All 50 Levels', target: 50, reward: 100 },
];

export const CATEGORY_RANGES = [
  { id: 'logic', title: 'Logic Master', start: 1, end: 10, reward: COIN_RULES.CATEGORY_MASTERY_BONUS },
  { id: 'tricky', title: 'Tricky Genius', start: 11, end: 20, reward: COIN_RULES.CATEGORY_MASTERY_BONUS },
  { id: 'math', title: 'Math Wizard', start: 21, end: 30, reward: COIN_RULES.CATEGORY_MASTERY_BONUS },
  { id: 'hidden', title: 'Sharp Seeker', start: 31, end: 40, reward: COIN_RULES.CATEGORY_MASTERY_BONUS },
  { id: 'observation', title: 'Eagle Eye', start: 41, end: 50, reward: COIN_RULES.CATEGORY_MASTERY_BONUS },
];

export const TOTAL_GAME_LEVELS = 50;
export const CURRENT_PLAYABLE_LEVELS = 50;

function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(date = new Date()) {
  const prev = new Date(date.getTime());
  prev.setDate(prev.getDate() - 1);
  return getTodayKey(prev);
}

/**
 * Centralized Core Gameplay state & rewards engine (framework-agnostic for unit testing).
 * Persistence (LocalStorage) will plug into this service in Phase 7.
 */
export class GameManager {
  constructor(options = {}) {
    this.maxPlayableLevel = options.maxPlayableLevel ?? CURRENT_PLAYABLE_LEVELS;
    this.storage = options.storage ?? storageService;
    this.coins = options.initialCoins ?? COIN_RULES.INITIAL_COINS;
    this.unlockedUpTo = 1;
    this.currentLevel = 1;
    this.completedLevels = new Set();
    this.skippedLevels = new Set();
    this.unlockedHints = new Set();
    this.claimedMilestones = new Set();
    this.claimedCategories = new Set();
    this.dailyLastClaimedDate = null;
    this.dailyStreak = 0;
    this.coinHistory = [];
    this.stats = {
      wrongAttempts: 0,
      hintsUsed: 0,
      skipsUsed: 0,
      totalCoinsEarned: 0,
      totalCoinsSpent: 0,
      testAdsClaimed: 0,
    };
    this.settings = {
      soundEnabled: true,
      vibrationEnabled: true,
      language: 'English',
    };
  }

  persist() {
    return this.storage ? this.storage.save(this) : false;
  }

  loadFromStorage() {
    return this.storage ? this.storage.load(this) : false;
  }

  updateSettings(partial) {
    if (partial && typeof partial === 'object') {
      if (typeof partial.soundEnabled === 'boolean') {
        this.settings.soundEnabled = partial.soundEnabled;
      }
      if (typeof partial.vibrationEnabled === 'boolean') {
        this.settings.vibrationEnabled = partial.vibrationEnabled;
      }
      if (typeof partial.language === 'string') {
        this.settings.language = partial.language;
      }
      this.persist();
    }
    return this.settings;
  }

  resetProgress() {
    this.coins = COIN_RULES.INITIAL_COINS;
    this.unlockedUpTo = 1;
    this.currentLevel = 1;
    this.completedLevels = new Set();
    this.skippedLevels = new Set();
    this.unlockedHints = new Set();
    this.claimedMilestones = new Set();
    this.claimedCategories = new Set();
    this.dailyLastClaimedDate = null;
    this.dailyStreak = 0;
    this.coinHistory = [];
    this.stats = {
      wrongAttempts: 0,
      hintsUsed: 0,
      skipsUsed: 0,
      totalCoinsEarned: 0,
      totalCoinsSpent: 0,
      testAdsClaimed: 0,
    };
    if (this.storage) {
      this.storage.clear();
    }
    this.persist();
  }

  recordTransaction(amount, type, label) {
    if (amount > 0) {
      this.stats.totalCoinsEarned += amount;
    } else if (amount < 0) {
      this.stats.totalCoinsSpent += Math.abs(amount);
    }

    this.coinHistory.unshift({
      amount,
      type,
      label,
      balanceAfter: this.coins,
      timestamp: Date.now(),
    });

    if (this.coinHistory.length > 30) {
      this.coinHistory.length = 30;
    }
  }

  getCoinHistory(limit = 5) {
    return this.coinHistory.slice(0, limit);
  }

  canAfford(amount) {
    return this.coins >= amount;
  }

  isLevelUnlocked(level) {
    return level >= 1 && level <= this.maxPlayableLevel && level <= this.unlockedUpTo;
  }

  isLevelCompleted(level) {
    return this.completedLevels.has(level);
  }

  isLevelSkipped(level) {
    return this.skippedLevels.has(level);
  }

  isHintUnlocked(levelKey) {
    return this.unlockedHints.has(String(levelKey));
  }

  isDailyCompletedToday(date = new Date()) {
    return this.dailyLastClaimedDate === getTodayKey(date);
  }

  getNextPlayableLevel() {
    for (let lvl = 1; lvl <= this.unlockedUpTo; lvl++) {
      if (!this.completedLevels.has(lvl) && !this.skippedLevels.has(lvl)) {
        return lvl;
      }
    }
    return Math.min(this.unlockedUpTo, this.maxPlayableLevel);
  }

  /**
   * Unlocks or opens a puzzle hint. Deducts 20 coins only the first time per level.
   */
  useHint(levelKey) {
    const key = String(levelKey);
    if (this.unlockedHints.has(key)) {
      return {
        ok: true,
        alreadyUnlocked: true,
        cost: 0,
        coins: this.coins,
      };
    }

    if (!this.canAfford(COIN_RULES.HINT_COST)) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_COINS',
        required: COIN_RULES.HINT_COST,
        coins: this.coins,
      };
    }

    this.coins -= COIN_RULES.HINT_COST;
    this.unlockedHints.add(key);
    this.stats.hintsUsed += 1;
    this.recordTransaction(
      -COIN_RULES.HINT_COST,
      'HINT',
      key === 'daily' ? 'Daily Hint' : `Hint (Level ${key})`
    );
    this.persist();

    return {
      ok: true,
      alreadyUnlocked: false,
      cost: COIN_RULES.HINT_COST,
      coins: this.coins,
    };
  }

  /**
   * Skips an unlocked, unsolved level for 50 coins and unlocks the next level.
   */
  skipLevel(level) {
    if (!this.isLevelUnlocked(level)) {
      return {
        ok: false,
        reason: 'LEVEL_LOCKED',
        coins: this.coins,
      };
    }

    if (this.completedLevels.has(level)) {
      return {
        ok: false,
        reason: 'ALREADY_COMPLETED',
        coins: this.coins,
      };
    }

    if (!this.canAfford(COIN_RULES.SKIP_COST)) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_COINS',
        required: COIN_RULES.SKIP_COST,
        coins: this.coins,
      };
    }

    this.coins -= COIN_RULES.SKIP_COST;
    this.skippedLevels.add(level);
    this.stats.skipsUsed += 1;
    this.recordTransaction(-COIN_RULES.SKIP_COST, 'SKIP', `Skipped Level ${level}`);

    let unlockedNext = false;
    if (level >= this.unlockedUpTo && this.unlockedUpTo < this.maxPlayableLevel) {
      this.unlockedUpTo = level + 1;
      unlockedNext = true;
    }

    this.persist();
    const nextLevel = level < this.maxPlayableLevel ? level + 1 : null;
    return {
      ok: true,
      cost: COIN_RULES.SKIP_COST,
      nextLevel,
      unlockedNext,
      coins: this.coins,
    };
  }

  /**
   * Marks a campaign level solved, awards +10 coins once (no duplicates), and unlocks next.
   */
  completeCampaignLevel(level) {
    const alreadyCompleted = this.completedLevels.has(level);
    const reward = alreadyCompleted ? 0 : COIN_RULES.CORRECT_ANSWER;

    if (reward > 0) {
      this.coins += reward;
      this.recordTransaction(reward, 'LEVEL_CLEAR', `Level ${level} Solved`);
    }

    this.completedLevels.add(level);
    this.skippedLevels.delete(level);

    let unlockedNext = false;
    if (level >= this.unlockedUpTo && this.unlockedUpTo < this.maxPlayableLevel) {
      this.unlockedUpTo = level + 1;
      unlockedNext = true;
    }

    const claimableRewards = this.getClaimableRewardsCount();
    this.persist();

    return {
      level,
      reward,
      alreadyCompleted,
      unlockedNext,
      claimableRewards,
      coins: this.coins,
    };
  }

  /**
   * Marks today's Daily Challenge complete, updates streak, and awards +50 coins once per day.
   */
  completeDailyChallenge(date = new Date()) {
    const today = getTodayKey(date);
    const alreadyClaimed = this.dailyLastClaimedDate === today;
    const reward = alreadyClaimed ? 0 : COIN_RULES.DAILY_REWARD;

    if (reward > 0) {
      const yesterday = getYesterdayKey(date);
      this.dailyStreak = this.dailyLastClaimedDate === yesterday ? this.dailyStreak + 1 : 1;
      this.coins += reward;
      this.dailyLastClaimedDate = today;
      this.recordTransaction(reward, 'DAILY', `Daily Challenge (Day ${this.dailyStreak})`);
      this.persist();
    }

    return {
      reward,
      alreadyClaimed,
      streak: this.dailyStreak,
      coins: this.coins,
    };
  }

  /**
   * Returns progress and claim status for all level-count milestones.
   */
  getMilestoneStatus() {
    const solved = this.completedLevels.size;
    return MILESTONES.map((m) => {
      const claimed = this.claimedMilestones.has(m.id);
      const unlocked = solved >= m.target;
      return {
        ...m,
        current: Math.min(solved, m.target),
        unlocked,
        claimed,
        claimable: unlocked && !claimed,
      };
    });
  }

  claimMilestone(milestoneId) {
    const status = this.getMilestoneStatus().find((m) => m.id === milestoneId);
    if (!status) {
      return { ok: false, reason: 'NOT_FOUND', coins: this.coins };
    }
    if (status.claimed) {
      return { ok: false, reason: 'ALREADY_CLAIMED', coins: this.coins };
    }
    if (!status.unlocked) {
      return { ok: false, reason: 'NOT_UNLOCKED', coins: this.coins };
    }

    this.claimedMilestones.add(milestoneId);
    this.coins += status.reward;
    this.recordTransaction(status.reward, 'MILESTONE', status.label);
    this.persist();

    return {
      ok: true,
      reward: status.reward,
      label: status.label,
      coins: this.coins,
    };
  }

  /**
   * Returns progress and claim status for each 10-level category mastery bonus.
   */
  getCategoryMasteryStatus() {
    return CATEGORY_RANGES.map((cat) => {
      let solved = 0;
      for (let lvl = cat.start; lvl <= cat.end; lvl++) {
        if (this.completedLevels.has(lvl)) solved += 1;
      }
      const total = cat.end - cat.start + 1;
      const unlocked = solved >= total;
      const claimed = this.claimedCategories.has(cat.id);
      return {
        ...cat,
        solved,
        total,
        unlocked,
        claimed,
        claimable: unlocked && !claimed,
      };
    });
  }

  claimCategoryMastery(categoryId) {
    const status = this.getCategoryMasteryStatus().find((c) => c.id === categoryId);
    if (!status) {
      return { ok: false, reason: 'NOT_FOUND', coins: this.coins };
    }
    if (status.claimed) {
      return { ok: false, reason: 'ALREADY_CLAIMED', coins: this.coins };
    }
    if (!status.unlocked) {
      return { ok: false, reason: 'NOT_UNLOCKED', coins: this.coins };
    }

    this.claimedCategories.add(categoryId);
    this.coins += status.reward;
    this.recordTransaction(status.reward, 'CATEGORY_MASTERY', `${status.title} Bonus`);
    this.persist();

    return {
      ok: true,
      reward: status.reward,
      label: status.title,
      coins: this.coins,
    };
  }

  getClaimableRewardsCount() {
    const milestones = this.getMilestoneStatus().filter((m) => m.claimable).length;
    const categories = this.getCategoryMasteryStatus().filter((c) => c.claimable).length;
    return milestones + categories;
  }

  /**
   * Simulated test rewarded ad bonus hook (Phase 11 will plug in real AdMob callbacks).
   */
  claimTestRewardedBonus(amount = COIN_RULES.TEST_AD_REWARD) {
    const safeAmount = Math.max(0, Number(amount) || 0);
    if (safeAmount <= 0) {
      return { ok: false, reason: 'INVALID_AMOUNT', coins: this.coins };
    }
    this.coins += safeAmount;
    this.stats.testAdsClaimed += 1;
    this.recordTransaction(safeAmount, 'TEST_REWARDED_AD', 'Free Bonus (Test Ad)');
    this.persist();
    return {
      ok: true,
      reward: safeAmount,
      coins: this.coins,
    };
  }

  recordWrongAttempt() {
    this.stats.wrongAttempts += 1;
    this.persist();
    return this.stats.wrongAttempts;
  }

  getProgressSummary() {
    const solvedCount = this.completedLevels.size;
    return {
      solvedCount,
      skippedCount: this.skippedLevels.size,
      totalLevels: TOTAL_GAME_LEVELS,
      maxPlayableLevel: this.maxPlayableLevel,
      unlockedUpTo: this.unlockedUpTo,
      coins: this.coins,
      dailyStreak: this.dailyStreak,
      claimableRewards: this.getClaimableRewardsCount(),
      percent: Math.round((solvedCount / TOTAL_GAME_LEVELS) * 100),
    };
  }
}

export const gameManager = new GameManager();
