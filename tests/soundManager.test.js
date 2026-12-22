import test from 'node:test';
import assert from 'node:assert/strict';
import { SoundManager } from '../src/services/SoundManager.js';

test('SoundManager respects enabled/muted state and degrades safely without Web Audio', () => {
  let enabled = false;
  const sm = new SoundManager({ isEnabled: () => enabled });

  assert.equal(sm.isEnabled(), false);
  assert.equal(sm.playTap(), false);
  assert.equal(sm.playCorrect(), false);
  assert.equal(sm.playWrong(), false);
  assert.equal(sm.lastPlayed, 'wrong');

  enabled = true;
  assert.equal(sm.isEnabled(), true);
  // In Node there is no window.AudioContext, so playTone returns false safely without throwing
  assert.equal(sm.playTap(), false);
  assert.equal(sm.playCoin(), true);
  assert.equal(sm.playLevelComplete(), true);
  assert.equal(sm.lastPlayed, 'level_complete');
});
