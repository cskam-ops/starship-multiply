/**
 * StarWarp: Multiples Run — Procedural Web Audio Synthesizer
 * Zero external audio files needed; cleanly unlocks on first tap for iPad Safari.
 */
(function () {
  class SpaceAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      try {
        this.muted =
          localStorage.getItem(window.STARWARP_CONFIG.LOCAL_STORAGE_KEYS.MUTED) === '1';
      } catch (e) {
        this.muted = false;
      }
    }

    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
          this.ctx = new AC();
        } catch (e) {
          return;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      try {
        localStorage.setItem(
          window.STARWARP_CONFIG.LOCAL_STORAGE_KEYS.MUTED,
          this.muted ? '1' : '0'
        );
      } catch (e) {}
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    _tone(freq, endFreq, duration, type, volume, delay) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.12, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playTap() {
      this._tone(520, 680, 0.07, 'triangle', 0.07, 0);
    }

    playShift(dir) {
      const start = dir < 0 ? 340 : 380;
      const end = dir < 0 ? 220 : 540;
      this._tone(start, end, 0.11, 'sine', 0.075, 0);
    }

    playLaunch() {
      this._tone(160, 620, 0.36, 'sawtooth', 0.07, 0);
      this._tone(240, 880, 0.42, 'triangle', 0.09, 0.06);
      this._tone(523.25, 1046.5, 0.3, 'sine', 0.08, 0.22);
    }

    playCorrect(streak) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
      const base = scale[Math.min(streak - 1, scale.length - 1)] || 523.25;
      this._tone(base, base * 1.02, 0.18, 'triangle', 0.13, 0);
      this._tone(base * 1.25, base * 1.5, 0.24, 'sine', 0.11, 0.07);
    }

    playTierUp() {
      this._tone(523.25, 523.25, 0.12, 'triangle', 0.11, 0);
      this._tone(659.25, 659.25, 0.12, 'triangle', 0.11, 0.09);
      this._tone(783.99, 783.99, 0.14, 'triangle', 0.12, 0.18);
      this._tone(1046.5, 1080, 0.38, 'sine', 0.14, 0.27);
    }

    playWrong() {
      this._tone(210, 92, 0.32, 'sawtooth', 0.11, 0);
      this._tone(165, 70, 0.38, 'square', 0.055, 0.05);
    }

    playGameOver() {
      this._tone(440, 392, 0.18, 'triangle', 0.1, 0);
      this._tone(392, 329.63, 0.22, 'triangle', 0.1, 0.18);
      this._tone(329.63, 196, 0.48, 'sawtooth', 0.075, 0.38);
    }
  }

  window.STARWARP_AUDIO = new SpaceAudio();
})();
