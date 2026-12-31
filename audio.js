/**
 * StarWarp: Multiples Run — Studio Web Audio Engine (SFX + Galaxy BGM)
 * Procedural multi-layered sci-fi sound effects (FM chimes, filtered noise explosions,
 * laser sweeps, convolution reverb) + energetic low-volume space-arcade synthwave BGM.
 * 0 KB external audio downloads; rock-solid looping on iPad Safari.
 */
(function () {
  const cfg = window.STARWARP_CONFIG;

  class SpaceAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.sfxGain = null;
      this.bgmGain = null;
      this.reverb = null;
      this.noiseBuffer = null;
      this.muted = false;
      this.bgmMuted = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.bgmSector = 1;
      this.bgmPlaying = false;

      try {
        this.muted = localStorage.getItem(cfg.LOCAL_STORAGE_KEYS.MUTED) === '1';
        this.bgmMuted = localStorage.getItem(cfg.LOCAL_STORAGE_KEYS.BGM_MUTED) === '1';
      } catch (e) {}
    }

    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
          this.ctx = new AC();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : 0.9;
          this.masterGain.connect(this.ctx.destination);

          this.sfxGain = this.ctx.createGain();
          this.sfxGain.gain.value = 0.85;
          this.sfxGain.connect(this.masterGain);

          this.bgmGain = this.ctx.createGain();
          this.bgmGain.gain.value = this.bgmMuted ? 0 : 0.22; // Exciting yet gentle volume
          this.bgmGain.connect(this.masterGain);

          this._buildNoiseBuffer();
          this._buildReverb();
        } catch (e) {
          return;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    _buildNoiseBuffer() {
      const length = this.ctx.sampleRate * 1.2;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brownish-white mix for punchier explosions & whooshes
        data[i] = (lastOut + 0.12 * white) / 1.12;
        lastOut = data[i];
        data[i] *= 2.4;
      }
      this.noiseBuffer = buffer;
    }

    _buildReverb() {
      const length = Math.floor(this.ctx.sampleRate * 0.9);
      const impulse = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const decay = Math.pow(1 - i / length, 2.8);
          data[i] = (Math.random() * 2 - 1) * decay * 0.45;
        }
      }
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = impulse;
      const revGain = this.ctx.createGain();
      revGain.gain.value = 0.26;
      this.reverb.connect(revGain);
      revGain.connect(this.masterGain);
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.03);
      }
      try {
        localStorage.setItem(cfg.LOCAL_STORAGE_KEYS.MUTED, this.muted ? '1' : '0');
      } catch (e) {}
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    setBgmMuted(flag) {
      this.bgmMuted = Boolean(flag);
      if (this.bgmGain && this.ctx) {
        this.bgmGain.gain.setTargetAtTime(this.bgmMuted ? 0 : 0.22, this.ctx.currentTime, 0.06);
      }
      try {
        localStorage.setItem(cfg.LOCAL_STORAGE_KEYS.BGM_MUTED, this.bgmMuted ? '1' : '0');
      } catch (e) {}
    }

    toggleBgm() {
      this.setBgmMuted(!this.bgmMuted);
      return this.bgmMuted;
    }

    setSector(sector) {
      this.bgmSector = Math.max(1, Math.min(4, sector || 1));
    }

    _osc(freq, endFreq, dur, type, vol, delay, dest, useReverb) {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(dest || this.sfxGain);
      if (useReverb && this.reverb) gain.connect(this.reverb);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    }

    _noise(startFreq, endFreq, dur, q, vol, delay, dest) {
      if (!this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime + (delay || 0);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = q || 1.2;
      filter.frequency.setValueAtTime(startFreq, now);
      if (endFreq && endFreq !== startFreq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + dur);
      }
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest || this.sfxGain);
      src.start(now);
      src.stop(now + dur + 0.04);
    }

    /* ---------------- SFX ---------------- */
    playTap() {
      this._osc(620, 940, 0.065, 'triangle', 0.12, 0, this.sfxGain, true);
    }

    playShift(dir) {
      // Filtered air-jet thruster sweep
      const f1 = dir < 0 ? 520 : 620;
      const f2 = dir < 0 ? 290 : 1120;
      this._noise(f1, f2, 0.14, 2.2, 0.22, 0);
      this._osc(dir < 0 ? 240 : 280, dir < 0 ? 180 : 380, 0.1, 'sine', 0.08, 0);
    }

    playLaser() {
      // Classic twin sci-fi plasma cannon pew
      this._osc(1480, 210, 0.13, 'sawtooth', 0.13, 0, this.sfxGain, false);
      this._osc(980, 180, 0.11, 'square', 0.06, 0.015, this.sfxGain, true);
      this._noise(2600, 700, 0.07, 1.8, 0.12, 0);
    }

    playMeteorBoom(big) {
      // Heavy sub-bass thump + crunchy debris noise burst
      const scale = big ? 1.25 : 1.0;
      this._osc(125, 34, 0.34 * scale, 'triangle', 0.34, 0);
      this._osc(85, 28, 0.42 * scale, 'sawtooth', 0.16, 0);
      this._noise(950, 110, 0.38 * scale, 0.85, 0.48, 0);
      this._noise(2800, 420, 0.22 * scale, 1.4, 0.22, 0.03);
    }

    playRicochet() {
      // Crisp metallic ping when a laser deflects off a fireproof comet
      this._osc(1900, 2950, 0.11, 'triangle', 0.14, 0, this.sfxGain, true);
      this._osc(1420, 920, 0.16, 'sine', 0.09, 0.02, this.sfxGain, true);
    }

    playLaunch() {
      // Turbine ignition + warp jump
      this._noise(220, 2200, 0.48, 1.5, 0.28, 0);
      this._osc(110, 520, 0.45, 'sawtooth', 0.14, 0, this.sfxGain, true);
      this._osc(261.63, 523.25, 0.42, 'triangle', 0.16, 0.12, this.sfxGain, true);
      this._osc(659.25, 1046.5, 0.48, 'sine', 0.15, 0.24, this.sfxGain, true);
    }

    playWormholeCorrect(streak) {
      // Swirling vortex whoosh + shimmering FM chime chord
      this._noise(300, 2600, 0.28, 2.4, 0.22, 0);
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
      const root = scale[Math.min(Math.max(0, streak - 1), scale.length - 1)];
      this._osc(root, root * 1.01, 0.28, 'triangle', 0.18, 0.02, this.sfxGain, true);
      this._osc(root * 1.25, root * 1.26, 0.3, 'sine', 0.14, 0.07, this.sfxGain, true);
      this._osc(root * 1.5, root * 2.0, 0.36, 'sine', 0.12, 0.12, this.sfxGain, true);
    }

    playSectorWarp() {
      this.playLightspeedJump();
    }

    playLightspeedJump() {
      // Rising hyperdrive turbine charge
      this._osc(140, 880, 0.72, 'sawtooth', 0.14, 0, this.sfxGain, true);
      this._noise(260, 4200, 0.78, 2.2, 0.3, 0);
      // Punch into lightspeed sub-bass boom!
      this._osc(130, 28, 0.55, 'sine', 0.42, 0.74, this.sfxGain, false);
      this._noise(3600, 320, 0.9, 1.0, 0.36, 0.74);
      // Triumphant arrival fanfare chord
      const chord = [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
      chord.forEach((n, idx) => {
        this._osc(n, n * 1.01, 0.75, 'triangle', 0.12, 0.84 + idx * 0.05, this.sfxGain, true);
      });
    }

    playTierUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this._osc(n, n * 1.01, 0.26, 'triangle', 0.15, idx * 0.07, this.sfxGain, true);
      });
    }

    playWrong() {
      // Shield impact crunch + descending warning synth
      this._osc(190, 62, 0.34, 'sawtooth', 0.22, 0);
      this._osc(140, 50, 0.38, 'square', 0.09, 0.05);
      this._noise(620, 120, 0.26, 1.1, 0.26, 0);
      this._osc(310, 210, 0.16, 'triangle', 0.11, 0.14);
    }

    playGameOver() {
      const notes = [392.0, 349.23, 329.63, 261.63, 196.0];
      notes.forEach((n, idx) => {
        this._osc(n, n * 0.96, 0.32, 'triangle', 0.14, idx * 0.14, this.sfxGain, true);
      });
    }

    /* ---------------- v24.0: ALIEN BOSS SFX ---------------- */
    playBossArmorHit() {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = performance.now();
      if (this._lastBossHitAt && now - this._lastBossHitAt < 135) return;
      this._lastBossHitAt = now;
      // Crisp metallic energy-armor impact ping
      this._osc(780 + Math.random() * 180, 290, 0.08, 'triangle', 0.09, 0, this.sfxGain, false);
      this._noise(3200, 1200, 0.045, 2.5, 0.08, 0);
    }

    playBossCharge(stage, durationSec) {
      // Rich multi-layered Big Zam / Anime Super-Weapon charging sequence scaled across the dodge countdown!
      if (!this.ctx || this.ctx.state !== 'running') return;
      const st = Math.max(1, Math.min(3, Number(stage) || 1));
      const dur = Math.max(1.8, Math.min(5.0, Number(durationSec) || 3.4));
      const now = this.ctx.currentTime;
      const base = st >= 3 ? 88 : st === 2 ? 112 : 136;

      // 1) Continuous pulsing magnetic fusion turbine hum (wobble speeds up as charge climbs!)
      const hum = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const humFilter = this.ctx.createBiquadFilter();
      const humOut = this.ctx.createGain();
      hum.type = 'sawtooth';
      hum.frequency.setValueAtTime(base * 0.5, now);
      hum.frequency.exponentialRampToValueAtTime(base * 2.1, now + dur * 0.9);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.5, now);
      lfo.frequency.exponentialRampToValueAtTime(28, now + dur * 0.92);
      lfoGain.gain.setValueAtTime(0.08, now);
      humFilter.type = 'lowpass';
      humFilter.frequency.setValueAtTime(280, now);
      humFilter.frequency.exponentialRampToValueAtTime(2200, now + dur * 0.9);
      humOut.gain.setValueAtTime(0.0001, now);
      humOut.gain.linearRampToValueAtTime(0.18, now + 0.35);
      humOut.gain.setValueAtTime(0.22, now + dur * 0.84);
      humOut.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.96);
      lfo.connect(lfoGain);
      lfoGain.connect(humOut.gain);
      hum.connect(humFilter);
      humFilter.connect(humOut);
      humOut.connect(this.sfxGain);
      hum.start(now);
      lfo.start(now);
      hum.stop(now + dur);
      lfo.stop(now + dur);

      // 2) Dual detuned plasma harmonic risers (climb steadily to screaming peak!)
      this._osc(base, base * 6.5, dur * 0.9, 'sawtooth', 0.11, 0, this.sfxGain, true);
      this._osc(base * 1.498, base * 8.2, dur * 0.9, 'triangle', 0.085, 0.06, this.sfxGain, true);
      this._osc(base * 2.0, base * 11.0, dur * 0.42, 'sine', 0.075, dur * 0.5, this.sfxGain, true);

      // 3) Accelerating crystalline capacitor lock pings (tension escalates toward 0.0s!)
      const tickFracs = [0.0, 0.18, 0.34, 0.48, 0.6, 0.7, 0.78, 0.84, 0.89, 0.93];
      tickFracs.forEach((f, idx) => {
        const pitch = 290 + idx * 115 + (st - 1) * 45;
        this._osc(pitch, pitch * 1.32, 0.11, 'triangle', 0.05 + idx * 0.012, dur * f, this.sfxGain, true);
        if (idx >= 5) {
          this._osc(pitch * 1.5, pitch * 1.9, 0.07, 'sine', 0.055, dur * f + 0.01, this.sfxGain, true);
        }
      });

      // 4) Sweeping high-voltage plasma crackle hiss + final pre-fire vacuum drop-in!
      this._noise(260, 4800, dur * 0.88, 2.2, 0.2, 0.04);
      this._noise(4800, 320, 0.24, 1.4, 0.16, Math.max(0.1, dur - 0.26));
      this._osc(base * 4.0, 48, 0.24, 'sine', 0.24, Math.max(0.1, dur - 0.24), this.sfxGain, false);

      // 5) Stage-specific ominous brass warning sting
      if (st >= 3) {
        this._osc(155.56, 146.83, 0.75, 'sawtooth', 0.13, 0.18, this.sfxGain, true);
        this._osc(233.08, 220.0, 0.75, 'square', 0.055, 0.18, this.sfxGain, true);
      } else if (st === 2) {
        this._osc(185.0, 174.61, 0.55, 'sawtooth', 0.09, 0.18, this.sfxGain, true);
      }
    }

    playBossLaser(stage) {
      // Sustained roaring Dragon-Breath / Mega Particle Cannon beam (inspired by user ref!)
      if (!this.ctx || this.ctx.state !== 'running') return;
      const st = Math.max(1, Math.min(3, Number(stage) || 1));
      const power = st >= 3 ? 1.28 : st === 2 ? 1.12 : 1.0;
      const dur = 1.28 * (st >= 3 ? 1.15 : 1.0);
      const now = this.ctx.currentTime;

      // 1) Heavy resonant ignition bass slam
      this._osc(145, 34, 0.55, 'sine', 0.44, 0, this.sfxGain, false);
      this._osc(98, 28, 0.95, 'sawtooth', 0.16, 0, this.sfxGain, false);

      // 2) Sustained roaring plasma core with slow LFO pitch growl (Dragon-breath / Mega Particle texture!)
      const growl = this.ctx.createOscillator();
      const growlMod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const gOut = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600 * power, now);
      lp.frequency.exponentialRampToValueAtTime(340, now + dur);

      growl.type = 'sawtooth';
      const fCore = st >= 3 ? 112 : st === 2 ? 132 : 156;
      growl.frequency.setValueAtTime(fCore * 1.45, now);
      growl.frequency.exponentialRampToValueAtTime(fCore * 0.72, now + dur);

      growlMod.type = 'sine';
      growlMod.frequency.setValueAtTime(22, now);
      modGain.gain.setValueAtTime(36, now);
      growlMod.connect(modGain);
      modGain.connect(growl.frequency);

      gOut.gain.setValueAtTime(0.0001, now);
      gOut.gain.linearRampToValueAtTime(0.24 * Math.min(1.15, power), now + 0.045);
      gOut.gain.setValueAtTime(0.22 * Math.min(1.15, power), now + dur * 0.62);
      gOut.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      growl.connect(lp);
      lp.connect(gOut);
      gOut.connect(this.sfxGain);
      if (this.reverb) gOut.connect(this.reverb);
      growl.start(now);
      growlMod.start(now);
      growl.stop(now + dur + 0.04);
      growlMod.stop(now + dur + 0.04);

      // 3) High-pressure screaming beam shimmer + layered roaring breath noise tail
      this._osc(740 * (st >= 3 ? 0.8 : 1), 220, dur * 0.92, 'sawtooth', 0.11, 0.02, this.sfxGain, true);
      this._osc(1110 * (st >= 3 ? 0.8 : 1), 310, dur * 0.86, 'triangle', 0.085, 0.03, this.sfxGain, true);
      this._noise(4400, 620, dur * 0.96, 0.72, 0.44, 0);
      this._noise(1400, 260, dur * 1.12, 0.55, 0.34, 0.08);
      if (st >= 3) {
        this._osc(66, 22, dur * 1.05, 'sawtooth', 0.22, 0.04, this.sfxGain, true);
        this._noise(6200, 900, dur * 0.72, 1.3, 0.24, 0.12);
      }
    }

    playBossMeteorLaunch(isFireball) {
      // Heavy mortar/plasma launch thump from a Boss cannon barrel
      if (isFireball) {
        this._osc(220, 58, 0.24, 'sawtooth', 0.18, 0, this.sfxGain, true);
        this._noise(1800, 320, 0.22, 1.1, 0.26, 0);
      } else {
        this._osc(175, 52, 0.2, 'triangle', 0.22, 0, this.sfxGain, false);
        this._noise(1100, 260, 0.18, 1.0, 0.22, 0);
      }
    }

    playBossPhaseBreak(stage) {
      // Dramatic armor-shatter boom + descending reactor alarm when crossing 66% / 33% HP
      this._osc(140, 32, 0.55, 'sine', 0.42, 0, this.sfxGain, false);
      this._noise(1800, 140, 0.52, 0.8, 0.44, 0);
      this._osc(880, 440, 0.22, 'square', 0.09, 0.08, this.sfxGain, true);
      this._osc(660, 310, 0.28, 'sawtooth', 0.11, 0.2, this.sfxGain, true);
    }

    playBossDefeat() {
      // Staggered multi-wave chain explosion crescendo + heroic victory chord
      [0, 0.22, 0.44, 0.68, 0.94].forEach((delay, idx) => {
        const big = idx >= 3;
        this._osc(125 - idx * 8, 26, big ? 0.62 : 0.38, 'sine', big ? 0.42 : 0.32, delay, this.sfxGain, false);
        this._noise(big ? 2400 : 1200, 120, big ? 0.6 : 0.35, 0.8, big ? 0.44 : 0.34, delay);
      });
      const chord = [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
      chord.forEach((n, idx) => {
        this._osc(n, n * 1.008, 0.88, 'triangle', 0.13, 0.96 + idx * 0.04, this.sfxGain, true);
      });
    }

    /* ---------------- BACKGROUND MUSIC (Ambient Hangar + Energetic Classic + Epic Challenge + Tense Boss) ---------------- */
    startHangarBgm() {
      this._startBgmLoop('hangar');
    }

    startBgm() {
      this._startBgmLoop('game');
    }

    startChallengeBgm() {
      this._startBgmLoop('challenge');
    }

    startBossBgm(stage) {
      this.bgmBossStage = Math.max(1, Math.min(3, Number(stage) || 1));
      this.bgmBossEnraged = false;
      this._startBgmLoop('boss');
    }

    setBossEnrage(flag) {
      this.bgmBossEnraged = Boolean(flag);
    }

    _startBgmLoop(mode) {
      this.unlock();
      this.bgmMode =
        mode === 'hangar'
          ? 'hangar'
          : mode === 'challenge'
            ? 'challenge'
            : mode === 'boss'
              ? 'boss'
              : 'game';
      if (this.bgmGain && this.ctx) {
        const target = this.bgmMuted
          ? 0
          : this.bgmMode === 'hangar'
            ? 0.16
            : this.bgmMode === 'boss'
              ? 0.27
              : this.bgmMode === 'challenge'
                ? 0.24
                : 0.22;
        this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.22);
      }
      if (this.bgmPlaying) return;
      this.bgmPlaying = true;
      this.bgmStep = 0;

      // Dreamy ambient cosmic chords for homepage Hangar
      const hangarProg = {
        bpm: 84,
        bass: [110, 87.31, 130.81, 98.0],
        pads: [
          [220, 261.63, 329.63, 392.0],
          [174.61, 220, 261.63, 329.63],
          [261.63, 329.63, 392.0, 493.88],
          [196.0, 246.94, 293.66, 392.0],
        ],
        sparkle: [
          [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25],
          [440.0, 523.25, 659.25, 880.0, 659.25, 523.25],
          [659.25, 783.99, 987.77, 1318.5, 987.77, 783.99],
          [587.33, 739.99, 880.0, 1174.66, 880.0, 739.99],
        ],
      };

      // Sector chord progressions (energetic space synthwave for Classic gameplay)
      const progressions = {
        1: {
          bpm: 122,
          bass: [110, 110, 87.31, 87.31, 130.81, 130.81, 98.0, 98.0],
          arp: [
            [440, 523.25, 659.25, 880],
            [349.23, 440, 523.25, 698.46],
            [523.25, 659.25, 783.99, 1046.5],
            [392, 493.88, 587.33, 783.99],
          ],
        },
        2: {
          bpm: 132,
          bass: [146.83, 146.83, 116.54, 116.54, 130.81, 130.81, 110, 110],
          arp: [
            [587.33, 698.46, 880, 1174.66],
            [466.16, 587.33, 698.46, 932.33],
            [523.25, 659.25, 783.99, 1046.5],
            [440, 523.25, 659.25, 880],
          ],
        },
        3: {
          bpm: 140,
          bass: [164.81, 164.81, 130.81, 130.81, 196, 196, 146.83, 146.83],
          arp: [
            [659.25, 783.99, 987.77, 1318.5],
            [523.25, 659.25, 783.99, 1046.5],
            [783.99, 987.77, 1174.66, 1567.98],
            [587.33, 739.99, 880, 1174.66],
          ],
        },
        4: {
          bpm: 148,
          bass: [110, 110, 130.81, 130.81, 146.83, 146.83, 164.81, 164.81],
          arp: [
            [440, 523.25, 659.25, 880],
            [523.25, 659.25, 783.99, 1046.5],
            [587.33, 698.46, 880, 1174.66],
            [659.25, 830.61, 987.77, 1318.5],
          ],
        },
      };

      // Epic cinematic boss-battle score for Purple Void Challenge Mode (S1–S4)
      // Heavy war-drum ostinato, brassy minor power-chords, soaring heroic lead motif!
      const challengeProgs = {
        1: {
          bpm: 130,
          bass: [73.42, 73.42, 58.27, 58.27, 65.41, 65.41, 55.0, 55.0], // Dm - Bb - C - A
          brass: [
            [146.83, 220.0, 293.66],
            [116.54, 174.61, 233.08],
            [130.81, 196.0, 261.63],
            [110.0, 164.81, 220.0],
          ],
          lead: [
            [587.33, 698.46, 880.0, 698.46, 587.33, 523.25, 587.33, 880.0],
            [466.16, 587.33, 698.46, 932.33, 698.46, 587.33, 523.25, 698.46],
            [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 783.99, 1046.5],
            [440.0, 554.37, 659.25, 880.0, 880.0, 783.99, 659.25, 554.37],
          ],
        },
        2: {
          bpm: 138,
          bass: [82.41, 82.41, 65.41, 65.41, 73.42, 73.42, 61.74, 61.74], // Em - C - D - B
          brass: [
            [164.81, 246.94, 329.63],
            [130.81, 196.0, 261.63],
            [146.83, 220.0, 293.66],
            [123.47, 185.0, 246.94],
          ],
          lead: [
            [659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 659.25, 987.77],
            [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 783.99],
            [587.33, 739.99, 880.0, 1174.66, 880.0, 739.99, 659.25, 880.0],
            [493.88, 622.25, 739.99, 987.77, 1234.7, 987.77, 739.99, 622.25],
          ],
        },
        3: {
          bpm: 146,
          bass: [73.42, 73.42, 87.31, 87.31, 98.0, 98.0, 110.0, 110.0], // Dm - F - G - A (escalating!)
          brass: [
            [146.83, 220.0, 349.23],
            [174.61, 261.63, 349.23],
            [196.0, 293.66, 392.0],
            [220.0, 277.18, 329.63],
          ],
          lead: [
            [587.33, 880.0, 1174.66, 1046.5, 880.0, 698.46, 880.0, 1174.66],
            [698.46, 880.0, 1046.5, 1396.91, 1174.66, 1046.5, 880.0, 1046.5],
            [783.99, 987.77, 1174.66, 1567.98, 1396.91, 1174.66, 987.77, 1174.66],
            [880.0, 1108.73, 1318.5, 1760.0, 1318.5, 1108.73, 880.0, 1108.73],
          ],
        },
        4: {
          bpm: 154,
          bass: [65.41, 65.41, 77.78, 77.78, 87.31, 87.31, 98.0, 98.0], // Cm - Eb - Fm - G (final boss!)
          brass: [
            [130.81, 196.0, 311.13],
            [155.56, 233.08, 311.13],
            [174.61, 261.63, 349.23],
            [196.0, 246.94, 293.66],
          ],
          lead: [
            [523.25, 783.99, 1046.5, 1244.51, 1046.5, 783.99, 932.33, 1046.5],
            [622.25, 932.33, 1244.51, 1567.98, 1244.51, 1046.5, 932.33, 1244.51],
            [698.46, 1046.5, 1396.91, 1567.98, 1396.91, 1244.51, 1046.5, 1396.91],
            [783.99, 987.77, 1174.66, 1567.98, 1479.98, 1174.66, 987.77, 1567.98],
          ],
        },
      };

      // High-adrenaline Alien Boss Battle score (Phrygian-minor tension, double-kick heartbeat, alarm stabs!)
      const bossProgs = {
        1: {
          bpm: 152,
          bass: [73.42, 73.42, 77.78, 73.42, 65.41, 65.41, 77.78, 82.41], // D Phrygian menace (D - Eb - C - Eb - E)
          stabs: [
            [146.83, 220.0, 293.66],
            [155.56, 233.08, 311.13],
            [130.81, 196.0, 261.63],
            [155.56, 220.0, 311.13],
          ],
          lead: [587.33, 622.25, 587.33, 440.0, 622.25, 698.46, 622.25, 587.33],
        },
        2: {
          bpm: 160,
          bass: [82.41, 82.41, 87.31, 82.41, 73.42, 73.42, 87.31, 98.0], // E Phrygian dread
          stabs: [
            [164.81, 246.94, 329.63],
            [174.61, 261.63, 349.23],
            [146.83, 220.0, 293.66],
            [174.61, 246.94, 349.23],
          ],
          lead: [659.25, 698.46, 659.25, 493.88, 698.46, 783.99, 698.46, 659.25],
        },
        3: {
          bpm: 168,
          bass: [65.41, 65.41, 69.3, 65.41, 77.78, 69.3, 65.41, 98.0], // C Phrygian apocalypse (PRIME OVERLORD!)
          stabs: [
            [130.81, 196.0, 277.18],
            [138.59, 207.65, 293.66],
            [155.56, 233.08, 311.13],
            [196.0, 277.18, 369.99],
          ],
          lead: [783.99, 830.61, 783.99, 622.25, 830.61, 1046.5, 932.33, 830.61],
        },
      };

      const scheduleNext = () => {
        if (!this.bgmPlaying) return;

        if (this.bgmMode === 'boss') {
          const bp = bossProgs[this.bgmBossStage || 1] || bossProgs[1];
          const bpm = bp.bpm + (this.bgmBossEnraged ? 12 : 0);
          const stepMs = (60 / bpm / 4) * 1000;
          const beat = this.bgmStep % 16;
          const barIdx = Math.floor(this.bgmStep / 16) % 4;
          const bassNote = bp.bass[Math.floor(this.bgmStep / 4) % bp.bass.length];
          const stabChord = bp.stabs[barIdx];

          if (this.ctx && this.ctx.state === 'running' && !this.bgmMuted && !this.muted) {
            // Relentless double-kick boss war-drum heartbeat!
            if (beat === 0 || beat === 2 || beat === 6 || beat === 8 || beat === 10 || beat === 14) {
              const heavy = beat === 0 || beat === 8 ? 0.68 : 0.44;
              this._osc(152, 34, 0.16, 'sine', heavy, 0, this.bgmGain, false);
              this._noise(1200, 180, 0.055, 1.2, heavy * 0.28, 0, this.bgmGain);
            }
            // Sharp industrial snare on 4 & 12 (extra ghost hit when enraged!)
            if (beat === 4 || beat === 12 || (this.bgmBossEnraged && beat === 15)) {
              this._noise(3100, 520, 0.12, 0.85, 0.28, 0, this.bgmGain);
              this._osc(240, 105, 0.08, 'triangle', 0.18, 0, this.bgmGain, false);
            }
            // Aggressive 16th-note chugging sub-bass
            const bVol = beat % 4 === 0 ? 0.28 : 0.17;
            this._osc(bassNote, bassNote * 0.992, 0.095, 'sawtooth', bVol, 0, this.bgmGain, false);
            // Urgent dissonant brass/synth alarm stabs on off-beats
            if (beat === 0 || beat === 6 || beat === 12) {
              const vol = beat === 0 ? 0.12 : 0.085;
              stabChord.forEach((n, idx) => {
                this._osc(n, n * 1.005, beat === 0 ? 0.36 : 0.18, 'sawtooth', idx === 0 ? vol : vol * 0.72, 0, this.bgmGain, true);
              });
            }
            // Tense racing lead riff (plays every 8th note; octave screams when enraged!)
            if (beat % 2 === 0) {
              const lNote = bp.lead[(beat / 2) % bp.lead.length] * (this.bgmBossEnraged && beat % 4 === 0 ? 2 : 1);
              this._osc(lNote, lNote * 1.004, 0.14, 'square', this.bgmBossEnraged ? 0.065 : 0.048, 0, this.bgmGain, true);
              this._osc(lNote, lNote * 1.002, 0.15, 'triangle', 0.085, 0, this.bgmGain, true);
            }
            // Sizzling 16th-note hi-hat urgency
            this._noise(7800, 4200, 0.028, 3.6, beat % 2 === 1 ? 0.11 : 0.055, 0, this.bgmGain);
          }

          this.bgmStep++;
          this.bgmTimer = setTimeout(scheduleNext, stepMs);
          return;
        }

        if (this.bgmMode === 'hangar') {
          const stepMs = (60 / hangarProg.bpm / 2) * 1000; // calm 8th-note drift
          const barIdx = Math.floor(this.bgmStep / 8) % 4;
          const beat = this.bgmStep % 8;
          if (this.ctx && this.ctx.state === 'running' && !this.bgmMuted && !this.muted) {
            // Warm floating cosmic chord pad at start of each bar
            if (beat === 0) {
              const pad = hangarProg.pads[barIdx];
              const bass = hangarProg.bass[barIdx];
              this._osc(bass, bass, 2.7, 'sine', 0.22, 0, this.bgmGain, true);
              pad.forEach((n, k) => {
                this._osc(n * 0.5, n * 0.503, 2.6, 'sine', k === 0 ? 0.1 : 0.065, k * 0.04, this.bgmGain, true);
              });
            }
            // Delicate twinkling starlight arpeggio chime
            if (beat % 2 === 1 || beat === 6) {
              const sp = hangarProg.sparkle[barIdx];
              const note = sp[this.bgmStep % sp.length];
              this._osc(note, note * 1.002, 0.52, 'triangle', 0.085, 0, this.bgmGain, true);
            }
          }
          this.bgmStep++;
          this.bgmTimer = setTimeout(scheduleNext, stepMs);
          return;
        }

        if (this.bgmMode === 'challenge') {
          const cp = challengeProgs[this.bgmSector] || challengeProgs[1];
          const stepMs = (60 / cp.bpm / 4) * 1000;
          const beat = this.bgmStep % 16;
          const barIdx = Math.floor(this.bgmStep / 16) % 4;
          const bassNote = cp.bass[Math.floor(this.bgmStep / 8) % cp.bass.length];
          const brassChord = cp.brass[barIdx];
          const leadSeq = cp.lead[barIdx];

          if (this.ctx && this.ctx.state === 'running' && !this.bgmMuted && !this.muted) {
            // Cinematic war-drum pulse (double-hit epic rhythm)
            if (beat === 0 || beat === 3 || beat === 6 || beat === 8 || beat === 11 || beat === 14) {
              const accent = beat === 0 || beat === 8 ? 0.62 : 0.42;
              this._osc(145, 36, 0.19, 'sine', accent, 0, this.bgmGain, false);
              this._noise(1100, 180, 0.07, 1.1, accent * 0.28, 0, this.bgmGain);
            }
            // Driving snare accent on 4 & 12
            if (beat === 4 || beat === 12) {
              this._noise(2600, 480, 0.14, 0.9, 0.24, 0, this.bgmGain);
              this._osc(210, 95, 0.09, 'triangle', 0.16, 0, this.bgmGain, false);
            }
            // Relentless 16th-note galloping sub-bass ostinato
            const bassVol = beat % 4 === 0 ? 0.24 : 0.14;
            this._osc(bassNote, bassNote * 0.995, 0.11, 'sawtooth', bassVol, 0, this.bgmGain, false);
            // Sweeping dark brass power-chord hit on every bar!
            if (beat === 0) {
              brassChord.forEach((n, idx) => {
                this._osc(n, n * 1.004, 1.45, 'sawtooth', idx === 0 ? 0.11 : 0.075, idx * 0.02, this.bgmGain, true);
              });
            }
            // Soaring heroic lead melody (8th-note steps)
            if (beat % 2 === 0) {
              const leadNote = leadSeq[(beat / 2) % leadSeq.length];
              this._osc(leadNote, leadNote * 1.002, 0.2, 'sawtooth', 0.075, 0, this.bgmGain, true);
              this._osc(leadNote, leadNote * 1.002, 0.2, 'triangle', 0.1, 0, this.bgmGain, true);
            }
            // Crisp metallic hi-hat tension
            if (beat % 2 === 1) {
              this._noise(7200, 3600, 0.035, 3.2, 0.09, 0, this.bgmGain);
            }
          }

          this.bgmStep++;
          this.bgmTimer = setTimeout(scheduleNext, stepMs);
          return;
        }

        const prog = progressions[this.bgmSector] || progressions[1];
        const stepMs = (60 / prog.bpm / 4) * 1000;
        const beat = this.bgmStep % 16;
        const barIdx = Math.floor(this.bgmStep / 8) % 4;
        const bassNote = prog.bass[Math.floor(this.bgmStep / 2) % prog.bass.length];
        const arpChord = prog.arp[barIdx];

        if (this.ctx && this.ctx.state === 'running' && !this.bgmMuted && !this.muted) {
          if (beat % 4 === 0) {
            this._osc(135, 42, 0.14, 'sine', 0.55, 0, this.bgmGain, false);
          }
          if (beat % 2 === 1) {
            this._noise(6200, 3200, 0.04, 3.0, 0.12, 0, this.bgmGain);
          }
          if (beat % 2 === 0) {
            this._osc(bassNote, bassNote * 0.99, 0.19, 'sawtooth', 0.16, 0, this.bgmGain, false);
          }
          const arpNote = arpChord[this.bgmStep % arpChord.length];
          this._osc(arpNote, arpNote, 0.15, 'triangle', 0.11, 0, this.bgmGain, true);

          if (beat === 0) {
            this._osc(arpChord[0] * 0.5, arpChord[0] * 0.5, 1.3, 'sine', 0.09, 0, this.bgmGain, true);
            this._osc(arpChord[2] * 0.5, arpChord[2] * 0.5, 1.3, 'sine', 0.07, 0, this.bgmGain, true);
          }
        }

        this.bgmStep++;
        this.bgmTimer = setTimeout(scheduleNext, stepMs);
      };

      scheduleNext();
    }

    stopBgm() {
      this.bgmPlaying = false;
      if (this.bgmTimer) {
        clearTimeout(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  window.STARWARP_AUDIO = new SpaceAudio();
})();
