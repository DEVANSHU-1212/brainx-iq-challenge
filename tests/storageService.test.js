import test from 'node:test';
import assert from 'node:assert/strict';
import { COIN_RULES, GameManager } from '../src/services/GameManager.js';
import { StorageService } from '../src/services/StorageService.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

test('StorageService saves and restores full GameManager state accurately', () => {
  const mem = createMemoryStorage();
  const storage = new StorageService({ storage: mem });

  const gm1 = new GameManager({ storage });
  gm1.completeCampaignLevel(1);
  gm1.completeCampaignLevel(2);
  gm1.useHint(3);
  gm1.skipLevel(3);
  gm1.completeDailyChallenge(new Date('2026-12-22T10:00:00'));
  gm1.updateSettings({ soundEnabled: false, vibrationEnabled: false, language: 'Hinglish' });
  gm1.claimTestRewardedBonus(25);

  const gm2 = new GameManager({ storage });
  const loaded = gm2.loadFromStorage();
  assert.equal(loaded, true);
  assert.equal(gm2.coins, gm1.coins);
  assert.equal(gm2.unlockedUpTo, gm1.unlockedUpTo);
  assert.equal(gm2.isLevelCompleted(1), true);
  assert.equal(gm2.isLevelCompleted(2), true);
  assert.equal(gm2.isLevelSkipped(3), true);
  assert.equal(gm2.isHintUnlocked(3), true);
  assert.equal(gm2.dailyStreak, 1);
  assert.equal(gm2.settings.soundEnabled, false);
  assert.equal(gm2.settings.vibrationEnabled, false);
  assert.equal(gm2.settings.language, 'Hinglish');
  assert.equal(gm2.getCoinHistory(10).length, gm1.getCoinHistory(10).length);
});

test('StorageService safely ignores corrupted JSON and sanitizes invalid values', () => {
  const mem = createMemoryStorage();
  const storage = new StorageService({ storage: mem });
  mem.setItem(storage.key, '{not-valid-json');

  const gm = new GameManager({ storage });
  assert.equal(gm.loadFromStorage(), false);
  assert.equal(gm.coins, COIN_RULES.INITIAL_COINS);

  // Inject partial invalid values
  mem.setItem(
    storage.key,
    JSON.stringify({
      coins: -500,
      unlockedUpTo: 999,
      completedLevels: [1, 2, 999, 'bad'],
      settings: { language: 'Klingon', soundEnabled: false },
    })
  );

  assert.equal(gm.loadFromStorage(), true);
  assert.equal(gm.coins, COIN_RULES.INITIAL_COINS); // negative rejected
  assert.equal(gm.unlockedUpTo, 50); // clamped
  assert.deepEqual(Array.from(gm.completedLevels), [1, 2]);
  assert.equal(gm.settings.language, 'English'); // invalid ignored
  assert.equal(gm.settings.soundEnabled, false);
});

test('resetProgress clears saved progress and restores initial defaults', () => {
  const mem = createMemoryStorage();
  const storage = new StorageService({ storage: mem });

  const gm = new GameManager({ storage });
  gm.completeCampaignLevel(1);
  gm.claimTestRewardedBonus(25);
  assert.equal(gm.coins, 135);

  gm.resetProgress();
  assert.equal(gm.coins, COIN_RULES.INITIAL_COINS);
  assert.equal(gm.unlockedUpTo, 1);
  assert.equal(gm.completedLevels.size, 0);

  const gmReload = new GameManager({ storage });
  gmReload.loadFromStorage();
  assert.equal(gmReload.coins, COIN_RULES.INITIAL_COINS);
  assert.equal(gmReload.unlockedUpTo, 1);
  assert.equal(gmReload.completedLevels.size, 0);
});
