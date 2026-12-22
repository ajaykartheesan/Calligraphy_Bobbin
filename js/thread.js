/**
 * G1057 – Calligraphy Bobbin
 * Phase 07: Thread Winding and Unwinding Mechanics
 */

(function (global) {
  "use strict";

  const SPOOL_DIFFICULTY = {
    easy: 120,
    medium: 100,
    hard: 80,
  };

  class ThreadManager {
    constructor(bobbin, options) {
      const opts = options || {};
      this.bobbin = bobbin;
      this.difficulty = opts.difficulty || "medium";
      this.maxCapacity =
        typeof opts.maxCapacity === "number"
          ? opts.maxCapacity
          : SPOOL_DIFFICULTY[this.difficulty] || 100;
      if (this.bobbin) {
        this.bobbin.threadCapacity = this.maxCapacity;
      }
      this.windRate = typeof opts.windRate === "number" ? opts.windRate : 32; // units per second
      this.unwindRate = typeof opts.unwindRate === "number" ? opts.unwindRate : 28; // units per second
      this.unwoundLength = 0;
      this.maxUnwoundLength = 220;
      this.wavePhase = 0;
      this.isWinding = false;
      this.isUnwinding = false;
      this.warningText = "";
    }

    setDifficulty(level) {
      if (SPOOL_DIFFICULTY[level]) {
        this.difficulty = level;
        this.maxCapacity = SPOOL_DIFFICULTY[level];
        if (this.bobbin) {
          this.bobbin.threadCapacity = Math.min(this.bobbin.threadCapacity, this.maxCapacity);
        }
      }
    }

    update(dt, windPressed, unwindPressed, windX, windY, expansionFactor) {
      if (!this.bobbin) return;

      this.windX = typeof windX === "number" ? windX : 0;
      this.windY = typeof windY === "number" ? windY : 0;
      this.expansionFactor = typeof expansionFactor === "number" ? expansionFactor : 1.0;

      this.isWinding = false;
      this.isUnwinding = false;

      if (windPressed && !unwindPressed) {
        if (this.bobbin.threadCapacity < this.maxCapacity) {
          this.bobbin.threadCapacity = Math.min(
            this.maxCapacity,
            this.bobbin.threadCapacity + this.windRate * dt
          );
          this.bobbin.rotation += 4.5 * dt;
          this.isWinding = true;
        }
      } else if (unwindPressed && !windPressed) {
        if (this.bobbin.threadCapacity > 0) {
          this.bobbin.threadCapacity = Math.max(
            0,
            this.bobbin.threadCapacity - this.unwindRate * dt
          );
          this.bobbin.rotation -= 4.5 * dt;
          this.isUnwinding = true;
        }
      }

      const usedRatio = 1 - this.bobbin.threadCapacity / this.maxCapacity;
      const targetLength = usedRatio * this.maxUnwoundLength * this.expansionFactor;
      this.unwoundLength += (targetLength - this.unwoundLength) * Math.min(1, dt * 10);
      this.wavePhase += dt * (this.isWinding || this.isUnwinding ? 7 : 2.5);

      const ratio = this.bobbin.threadCapacity / this.maxCapacity;
      if (this.bobbin.threadCapacity <= 0) {
        this.warningText = "Spool Empty! Hold SPACE to wind.";
      } else if (ratio <= 0.25) {
        this.warningText = "Low Thread!";
      } else {
        this.warningText = "";
      }
    }

    render(ctx) {
      if (!ctx || !this.bobbin || this.unwoundLength < 2) return;

      const startX = this.bobbin.x;
      const startY = this.bobbin.y + this.bobbin.height * 0.25;
      const wx = this.windX || 0;
      const wy = this.windY || 0;

      const endX = Math.max(40, Math.min(1160, startX + wx * this.unwoundLength * 0.45));
      const endY = Math.max(
        40,
        Math.min(660, startY + this.unwoundLength + wy * this.unwoundLength * 0.25)
      );

      ctx.save();
      ctx.strokeStyle = "#b83227";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(startX, startY);

      const segments = 12;
      let tipX = endX;
      let tipY = endY;
      for (let i = 1; i <= segments; i++) {
        const t = i / segments;
        const curve = t * t;
        const px = startX + (endX - startX) * curve;
        const py = startY + (endY - startY) * t;
        const sway = Math.sin(this.wavePhase + t * Math.PI * 2) * (6 * t);
        tipX = px + sway;
        tipY = py;
        ctx.lineTo(tipX, tipY);
      }

      ctx.stroke();

      // Small ink-thread tip
      ctx.fillStyle = "#1c1917";
      ctx.beginPath();
      ctx.arc(tipX, tipY, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Visual spool capacity indicator (bottom-left of scroll)
      const ratio = Math.max(0, Math.min(1, this.bobbin.threadCapacity / this.maxCapacity));
      const barX = 44;
      const barY = 632;
      const barW = 180;
      const barH = 14;

      ctx.fillStyle = "rgba(244, 235, 217, 0.9)";
      ctx.strokeStyle = "#a67c52";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ratio <= 0.25 ? "#b83227" : "#2f6b3b";
      if (ratio > 0) {
        ctx.beginPath();
        ctx.roundRect(barX + 2, barY + 2, (barW - 4) * ratio, barH - 4, 3);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  global.ThreadManager = ThreadManager;
})(window);
