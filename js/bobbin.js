/**
 * G1057 – Calligraphy Bobbin
 * Phase 05: Bobbin Player Creation and Rendering
 */

(function (global) {
  "use strict";

  class Bobbin {
    constructor(options) {
      const opts = options || {};
      this.x = typeof opts.x === "number" ? opts.x : 600;
      this.y = typeof opts.y === "number" ? opts.y : 350;
      this.width = typeof opts.width === "number" ? opts.width : 58;
      this.height = typeof opts.height === "number" ? opts.height : 74;
      this.rotation = typeof opts.rotation === "number" ? opts.rotation : 0;
      this.speed = typeof opts.speed === "number" ? opts.speed : 320;
      this.acceleration = typeof opts.acceleration === "number" ? opts.acceleration : 1600;
      this.vx = 0;
      this.vy = 0;
      this.threadCapacity = typeof opts.threadCapacity === "number" ? opts.threadCapacity : 100;
    }

    update(dt, dirX, dirY, canvasWidth, canvasHeight) {
      const hasInput = dirX !== 0 || dirY !== 0;

      if (hasInput) {
        const len = Math.hypot(dirX, dirY);
        const nx = dirX / len;
        const ny = dirY / len;

        this.vx += nx * this.acceleration * dt;
        this.vy += ny * this.acceleration * dt;

        const currentSpeed = Math.hypot(this.vx, this.vy);
        if (currentSpeed > this.speed) {
          this.vx = (this.vx / currentSpeed) * this.speed;
          this.vy = (this.vy / currentSpeed) * this.speed;
        }
      } else {
        // Smoothly decelerate to a stop when controls are released
        const decel = this.acceleration * 1.4 * dt;
        const currentSpeed = Math.hypot(this.vx, this.vy);
        if (currentSpeed <= decel) {
          this.vx = 0;
          this.vy = 0;
        } else {
          this.vx -= (this.vx / currentSpeed) * decel;
          this.vy -= (this.vy / currentSpeed) * decel;
        }
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.clampToBounds(canvasWidth, canvasHeight);
    }

    clampToBounds(canvasWidth, canvasHeight, padding) {
      const pad = typeof padding === "number" ? padding : 38;
      const halfW = this.width / 2;
      const halfH = this.height / 2;
      this.x = Math.max(pad + halfW, Math.min(canvasWidth - pad - halfW, this.x));
      this.y = Math.max(pad + halfH, Math.min(canvasHeight - pad - halfH, this.y));
    }

    render(ctx) {
      if (!ctx) return;

      const w = this.width;
      const h = this.height;
      const flangeH = 11;
      const coreW = w * 0.62;
      const coreH = h - flangeH * 2;

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);

      // Soft drop shadow on parchment
      ctx.fillStyle = "rgba(44, 34, 24, 0.18)";
      ctx.beginPath();
      ctx.ellipse(3, h / 2 + 4, w * 0.45, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wound silk thread around the wooden core
      const threadGrad = ctx.createLinearGradient(-coreW / 2, 0, coreW / 2, 0);
      threadGrad.addColorStop(0, "#7c1d18");
      threadGrad.addColorStop(0.45, "#b83227");
      threadGrad.addColorStop(1, "#6b1813");
      ctx.fillStyle = threadGrad;
      ctx.fillRect(-coreW / 2, -coreH / 2, coreW, coreH);

      // Horizontal thread strand details
      ctx.strokeStyle = "rgba(244, 235, 217, 0.22)";
      ctx.lineWidth = 1;
      for (let ty = -coreH / 2 + 5; ty < coreH / 2 - 3; ty += 5) {
        ctx.beginPath();
        ctx.moveTo(-coreW / 2 + 2, ty);
        ctx.lineTo(coreW / 2 - 2, ty);
        ctx.stroke();
      }

      // Thread outline
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-coreW / 2, -coreH / 2, coreW, coreH);

      // Top and bottom wooden flanges
      this._drawFlange(ctx, -w / 2, -h / 2, w, flangeH);
      this._drawFlange(ctx, -w / 2, h / 2 - flangeH, w, flangeH);

      // Center spindle hole
      ctx.fillStyle = "#2b241d";
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawFlange(ctx, x, y, width, height) {
      const woodGrad = ctx.createLinearGradient(x, y, x + width, y);
      woodGrad.addColorStop(0, "#7a5433");
      woodGrad.addColorStop(0.5, "#a67c52");
      woodGrad.addColorStop(1, "#694528");

      ctx.fillStyle = woodGrad;
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, 4);
      ctx.fill();

      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Subtle wood grain highlight
      ctx.strokeStyle = "rgba(244, 235, 217, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + height * 0.45);
      ctx.lineTo(x + width - 6, y + height * 0.45);
      ctx.stroke();
    }
  }

  global.Bobbin = Bobbin;
})(window);
