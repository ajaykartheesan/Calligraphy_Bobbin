/**
 * G1057 – Calligraphy Bobbin
 * Phase 07: Thread Winding and Unwinding Mechanics
 */

(function (global) {
  "use strict";

  class ThreadManager {
    constructor(bobbin, options) {
      const opts = options || {};
      this.bobbin = bobbin;
      this.maxCapacity = typeof opts.maxCapacity === "number" ? opts.maxCapacity : 100;
      this.windRate = typeof opts.windRate === "number" ? opts.windRate : 32; // % per second
      this.unwindRate = typeof opts.unwindRate === "number" ? opts.unwindRate : 28; // % per second
      this.unwoundLength = 0;
      this.maxUnwoundLength = 220;
      this.wavePhase = 0;
      this.isWinding = false;
      this.isUnwinding = false;
    }

    update(dt, windPressed, unwindPressed) {
      if (!this.bobbin) return;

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
      const targetLength = usedRatio * this.maxUnwoundLength;
      this.unwoundLength += (targetLength - this.unwoundLength) * Math.min(1, dt * 10);
      this.wavePhase += dt * (this.isWinding || this.isUnwinding ? 7 : 2.5);
    }

    render(ctx) {
      if (!ctx || !this.bobbin || this.unwoundLength < 2) return;

      const startX = this.bobbin.x;
      const startY = this.bobbin.y + this.bobbin.height * 0.25;
      const endX = startX;
      const endY = Math.min(660, startY + this.unwoundLength);

      ctx.save();
      ctx.strokeStyle = "#b83227";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(startX, startY);

      const segments = 12;
      for (let i = 1; i <= segments; i++) {
        const t = i / segments;
        const py = startY + (endY - startY) * t;
        const sway = Math.sin(this.wavePhase + t * Math.PI * 2) * (6 * t);
        ctx.lineTo(endX + sway, py);
      }

      ctx.stroke();

      // Small ink-thread tip
      ctx.fillStyle = "#1c1917";
      ctx.beginPath();
      ctx.arc(endX + Math.sin(this.wavePhase + Math.PI * 2) * 6, endY, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  global.ThreadManager = ThreadManager;
})(window);
