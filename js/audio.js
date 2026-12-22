/**
 * G1057 – Calligraphy Bobbin
 * Phase 21: Audio, Animations and Visual Polish (Web Audio API)
 */

(function (global) {
  "use strict";

  class AudioManager {
    constructor() {
      this.ctx = null;
      this.soundEnabled = true;
      this.musicEnabled = true;
      this.volume = 0.6;
      this.musicInterval = null;
      this.noteIndex = 0;
      this.lastMoveSfx = 0;
    }

    _ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    }

    _playTone(freq, duration, type, gainScale) {
      if (!this.soundEnabled) return;
      const ctx = this._ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);

      const vol = Math.max(0.001, this.volume * (gainScale || 0.25));
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    playMove() {
      const now = performance.now();
      if (now - this.lastMoveSfx < 180) return;
      this.lastMoveSfx = now;
      this._playTone(220, 0.04, "triangle", 0.06);
    }

    playWind() {
      this._playTone(520, 0.06, "sine", 0.1);
    }

    playUnwind() {
      this._playTone(360, 0.06, "sine", 0.1);
    }

    playSeamComplete() {
      this._playTone(523.25, 0.18, "sine", 0.22);
      setTimeout(() => this._playTone(659.25, 0.22, "sine", 0.22), 70);
    }

    playCollision() {
      this._playTone(130, 0.16, "sawtooth", 0.2);
    }

    playVictory() {
      const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => this._playTone(n, 0.25, "sine", 0.24), idx * 90);
      });
    }

    playGameOver() {
      const notes = [392.0, 349.23, 293.66, 220.0];
      notes.forEach((n, idx) => {
        setTimeout(() => this._playTone(n, 0.28, "triangle", 0.22), idx * 110);
      });
    }

    startMusic() {
      if (!this.musicEnabled || this.musicInterval) return;
      this._ensureContext();
      const pentatonic = [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63];
      this.musicInterval = setInterval(() => {
        if (!this.musicEnabled || !this.ctx || this.ctx.state !== "running") return;
        const freq = pentatonic[this.noteIndex % pentatonic.length];
        this.noteIndex += 1;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        const vol = Math.max(0.001, this.volume * 0.08);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.55);
      }, 650);
    }

    stopMusic() {
      if (this.musicInterval) {
        clearInterval(this.musicInterval);
        this.musicInterval = null;
      }
    }
  }

  global.AudioManager = AudioManager;
})(window);
