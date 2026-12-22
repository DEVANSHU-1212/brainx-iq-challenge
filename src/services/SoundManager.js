import { gameManager } from './GameManager.js';

/**
 * Zero-dependency Web Audio API sound effects manager for BRAINX - IQ CHALLENGE.
 * Safely degrades to no-op in headless/Node environments and respects settings.soundEnabled.
 */
export class SoundManager {
  constructor(options = {}) {
    this.isEnabledFn = options.isEnabled ?? (() => Boolean(gameManager.settings.soundEnabled));
    this.ctx = null;
    this.lastPlayed = null;
  }

  isEnabled() {
    return this.isEnabledFn();
  }

  getContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const AudioCtx =
      typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
    if (!AudioCtx) return null;

    try {
      this.ctx = new AudioCtx();
      return this.ctx;
    } catch {
      return null;
    }
  }

  playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'sine', gain = 0.12, delay = 0 }) {
    if (!this.isEnabled()) return false;

    const ctx = this.getContext();
    if (!ctx) return false;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.001, now);
    vol.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(vol);
    vol.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
    return true;
  }

  playTap() {
    this.lastPlayed = 'tap';
    return this.playTone({ freq: 520, endFreq: 380, duration: 0.06, type: 'triangle', gain: 0.08 });
  }

  playCorrect() {
    this.lastPlayed = 'correct';
    const notes = [523.25, 659.25, 783.99]; // C5 -> E5 -> G5
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.16, type: 'triangle', gain: 0.13, delay: idx * 0.075 });
    });
    return this.isEnabled();
  }

  playWrong() {
    this.lastPlayed = 'wrong';
    this.playTone({ freq: 240, endFreq: 160, duration: 0.18, type: 'sawtooth', gain: 0.08 });
    this.playTone({ freq: 185, endFreq: 120, duration: 0.2, type: 'sawtooth', gain: 0.07, delay: 0.09 });
    return this.isEnabled();
  }

  playCoin() {
    this.lastPlayed = 'coin';
    this.playTone({ freq: 987.77, duration: 0.09, type: 'sine', gain: 0.11 }); // B5
    this.playTone({ freq: 1318.51, duration: 0.18, type: 'sine', gain: 0.12, delay: 0.065 }); // E6
    return this.isEnabled();
  }

  playHint() {
    this.lastPlayed = 'hint';
    this.playTone({ freq: 659.25, duration: 0.12, type: 'sine', gain: 0.09 });
    this.playTone({ freq: 880, duration: 0.16, type: 'sine', gain: 0.1, delay: 0.08 });
    return this.isEnabled();
  }

  playLevelComplete() {
    this.lastPlayed = 'level_complete';
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 -> E5 -> G5 -> C6
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, duration: 0.2, type: 'triangle', gain: 0.13, delay: idx * 0.08 });
    });
    return this.isEnabled();
  }

  playPop() {
    this.lastPlayed = 'pop';
    return this.playTone({ freq: 340, endFreq: 620, duration: 0.07, type: 'sine', gain: 0.09 });
  }
}

export const soundManager = new SoundManager();
