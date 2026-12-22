import test from 'node:test';
import assert from 'node:assert/strict';
import { COIN_RULES, GameManager } from '../src/services/GameManager.js';

test('milestone bonuses unlock at 10/25/50 levels and block duplicate claims', () => {
  const gm = new GameManager({ initialCoins: 0 });

  for (let i = 1; i <= 9; i++) {
    gm.completeCampaignLevel(i);
  }
  assert.equal(gm.claimMilestone('solved_10').ok, false);
  assert.equal(gm.claimMilestone('solved_10').reason, 'NOT_UNLOCKED');

  gm.completeCampaignLevel(10);
  const first = gm.claimMilestone('solved_10');
  assert.equal(first.ok, true);
  assert.equal(first.reward, 25);
  assert.equal(gm.coins, 125); // 10 * 10 + 25

  const dup = gm.claimMilestone('solved_10');
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'ALREADY_CLAIMED');
  assert.equal(gm.coins, 125);
});

test('category mastery bonus unlocks when all 10 levels in a category are solved', () => {
  const gm = new GameManager({ initialCoins: 0 });

  assert.equal(gm.claimCategoryMastery('logic').ok, false);

  for (let i = 1; i <= 10; i++) {
    gm.completeCampaignLevel(i);
  }

  const res = gm.claimCategoryMastery('logic');
  assert.equal(res.ok, true);
  assert.equal(res.reward, COIN_RULES.CATEGORY_MASTERY_BONUS);
  assert.equal(gm.coins, 150); // 10 * 10 + 50

  const dup = gm.claimCategoryMastery('logic');
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'ALREADY_CLAIMED');
});

test('daily challenge tracks consecutive streak and resets after a missed day', () => {
  const gm = new GameManager({ initialCoins: 0 });
  const day1 = new Date('2026-12-20T10:00:00');
  const day2 = new Date('2026-12-21T10:00:00');
  const day4 = new Date('2026-12-23T10:00:00');

  assert.equal(gm.completeDailyChallenge(day1).streak, 1);
  assert.equal(gm.completeDailyChallenge(day1).reward, 0);
  assert.equal(gm.completeDailyChallenge(day2).streak, 2);
  assert.equal(gm.completeDailyChallenge(day4).streak, 1);
  assert.equal(gm.coins, 150);
});

test('coin ledger records earn/spend transactions and test rewarded bonus', () => {
  const gm = new GameManager({ initialCoins: 100 });

  gm.completeCampaignLevel(1); // +10
  gm.useHint(2); // -20
  const ad = gm.claimTestRewardedBonus(); // +25
  assert.equal(ad.ok, true);
  assert.equal(ad.reward, 25);
  assert.equal(gm.coins, 115);

  const history = gm.getCoinHistory(3);
  assert.equal(history.length, 3);
  assert.equal(history[0].type, 'TEST_REWARDED_AD');
  assert.equal(history[0].amount, 25);
  assert.equal(history[1].type, 'HINT');
  assert.equal(history[1].amount, -20);
  assert.equal(history[2].type, 'LEVEL_CLEAR');
  assert.equal(history[2].amount, 10);
});
