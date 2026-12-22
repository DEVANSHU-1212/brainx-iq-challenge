import test from 'node:test';
import assert from 'node:assert/strict';
import { COIN_RULES, GameManager } from '../src/services/GameManager.js';

test('initializes with 100 coins and only Level 1 unlocked', () => {
  const gm = new GameManager();
  assert.equal(gm.coins, COIN_RULES.INITIAL_COINS);
  assert.equal(gm.unlockedUpTo, 1);
  assert.equal(gm.isLevelUnlocked(1), true);
  assert.equal(gm.isLevelUnlocked(2), false);
});

test('completing a level awards +10 coins once, unlocks next, and blocks duplicate reward', () => {
  const gm = new GameManager({ maxPlayableLevel: 5 });

  const first = gm.completeCampaignLevel(1);
  assert.equal(first.reward, 10);
  assert.equal(first.alreadyCompleted, false);
  assert.equal(first.unlockedNext, true);
  assert.equal(gm.coins, 110);
  assert.equal(gm.isLevelUnlocked(2), true);

  const replay = gm.completeCampaignLevel(1);
  assert.equal(replay.reward, 0);
  assert.equal(replay.alreadyCompleted, true);
  assert.equal(gm.coins, 110);
});

test('hint deducts -20 coins once per level and reopens free afterward', () => {
  const gm = new GameManager({ initialCoins: 30 });

  const first = gm.useHint(1);
  assert.equal(first.ok, true);
  assert.equal(first.cost, 20);
  assert.equal(gm.coins, 10);

  const second = gm.useHint(1);
  assert.equal(second.ok, true);
  assert.equal(second.alreadyUnlocked, true);
  assert.equal(second.cost, 0);
  assert.equal(gm.coins, 10);

  const cantAfford = gm.useHint(2);
  assert.equal(cantAfford.ok, false);
  assert.equal(cantAfford.reason, 'INSUFFICIENT_COINS');
  assert.equal(gm.coins, 10);
});

test('skip deducts -50 coins, unlocks next level, and still lets player earn +10 later', () => {
  const gm = new GameManager({ maxPlayableLevel: 5, initialCoins: 100 });

  const skipRes = gm.skipLevel(1);
  assert.equal(skipRes.ok, true);
  assert.equal(skipRes.cost, 50);
  assert.equal(skipRes.nextLevel, 2);
  assert.equal(skipRes.unlockedNext, true);
  assert.equal(gm.coins, 50);
  assert.equal(gm.isLevelSkipped(1), true);
  assert.equal(gm.isLevelUnlocked(2), true);

  // Solving a previously skipped level should grant +10 once and clear skipped state
  const solveSkipped = gm.completeCampaignLevel(1);
  assert.equal(solveSkipped.reward, 10);
  assert.equal(gm.coins, 60);
  assert.equal(gm.isLevelSkipped(1), false);
  assert.equal(gm.isLevelCompleted(1), true);

  // Cannot skip an already solved level
  const skipCompleted = gm.skipLevel(1);
  assert.equal(skipCompleted.ok, false);
  assert.equal(skipCompleted.reason, 'ALREADY_COMPLETED');
});

test('skip fails cleanly when coins < 50 or level is locked', () => {
  const gm = new GameManager({ maxPlayableLevel: 5, initialCoins: 40 });

  const poorSkip = gm.skipLevel(1);
  assert.equal(poorSkip.ok, false);
  assert.equal(poorSkip.reason, 'INSUFFICIENT_COINS');

  const lockedSkip = gm.skipLevel(2);
  assert.equal(lockedSkip.ok, false);
  assert.equal(lockedSkip.reason, 'LEVEL_LOCKED');
});

test('daily challenge awards +50 coins once per calendar day', () => {
  const gm = new GameManager({ initialCoins: 100 });
  const day1 = new Date('2026-12-11T10:00:00');
  const day2 = new Date('2026-12-12T10:00:00');

  const first = gm.completeDailyChallenge(day1);
  assert.equal(first.reward, 50);
  assert.equal(first.alreadyClaimed, false);
  assert.equal(gm.coins, 150);

  const sameDay = gm.completeDailyChallenge(day1);
  assert.equal(sameDay.reward, 0);
  assert.equal(sameDay.alreadyClaimed, true);
  assert.equal(gm.coins, 150);

  const nextDay = gm.completeDailyChallenge(day2);
  assert.equal(nextDay.reward, 50);
  assert.equal(gm.coins, 200);
});
