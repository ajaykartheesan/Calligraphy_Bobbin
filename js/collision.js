/**
 * G1057 – Calligraphy Bobbin
 * Phase 10: Collision Detection and Interaction
 */

(function (global) {
  "use strict";

  class CollisionSystem {
    constructor(options) {
      const opts = options || {};
      this.padding = typeof opts.padding === "number" ? opts.padding : 38;
      this.penaltyCooldown = 0;
      this.flashTimer = 0;
      this.warningText = "";
      this.onPenalty = typeof opts.onPenalty === "function" ? opts.onPenalty : null;

      // Solid scroll weights / wooden blocks on the parchment
      this.obstacles = opts.obstacles || [
        { x: 410, y: 150, width: 70, height: 34, label: "Paperweight" },
        { x: 740, y: 490, width: 80, height: 34, label: "Inkstone" },
      ];
    }

    update(dt, bobbin, threadManager, canvasWidth, canvasHeight, inkBlotSystem) {
      if (this.penaltyCooldown > 0) {
        this.penaltyCooldown = Math.max(0, this.penaltyCooldown - dt);
      }
      if (this.flashTimer > 0) {
        this.flashTimer = Math.max(0, this.flashTimer - dt);
        if (this.flashTimer === 0) {
          this.warningText = "";
        }
      }

      if (!bobbin) return;

      // 1. Bobbin vs solid obstacles (AABB resolution)
      const halfW = bobbin.width / 2;
      const halfH = bobbin.height / 2;

      for (let i = 0; i < this.obstacles.length; i++) {
        const obs = this.obstacles[i];
        const obsCenterX = obs.x + obs.width / 2;
        const obsCenterY = obs.y + obs.height / 2;
        const dx = bobbin.x - obsCenterX;
        const dy = bobbin.y - obsCenterY;
        const overlapX = halfW + obs.width / 2 - Math.abs(dx);
        const overlapY = halfH + obs.height / 2 - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
          if (overlapX < overlapY) {
            bobbin.x += dx >= 0 ? overlapX : -overlapX;
            bobbin.vx = 0;
          } else {
            bobbin.y += dy >= 0 ? overlapY : -overlapY;
            bobbin.vy = 0;
          }
          this._triggerCollision("Blocked by " + obs.label + "!", 5);
        }
      }

      // 2. Bobbin vs canvas boundaries
      const minX = this.padding + halfW;
      const maxX = canvasWidth - this.padding - halfW;
      const minY = this.padding + halfH;
      const maxY = canvasHeight - this.padding - halfH;

      if (bobbin.x <= minX || bobbin.x >= maxX || bobbin.y <= minY || bobbin.y >= maxY) {
        if (bobbin.vx !== 0 || bobbin.vy !== 0) {
          this._triggerCollision("Scroll boundary reached!", 2);
        }
      }

      // 3. Thread vs obstacles & boundaries (when thread is unwound)
      if (threadManager && threadManager.unwoundLength > 4) {
        const tipX = Math.max(
          40,
          Math.min(
            canvasWidth - 40,
            bobbin.x + (threadManager.windX || 0) * threadManager.unwoundLength * 0.45
          )
        );
        const tipY = Math.max(
          40,
          Math.min(
            canvasHeight - 40,
            bobbin.y +
              bobbin.height * 0.25 +
              threadManager.unwoundLength +
              (threadManager.windY || 0) * threadManager.unwoundLength * 0.25
          )
        );

        for (let i = 0; i < this.obstacles.length; i++) {
          const obs = this.obstacles[i];
          if (
            tipX >= obs.x &&
            tipX <= obs.x + obs.width &&
            tipY >= obs.y &&
            tipY <= obs.y + obs.height
          ) {
            this._triggerCollision("Thread snagged on " + obs.label + "!", 5);
            break;
          }
        }
      }

      // 4. Bobbin & thread vs moving ink blots
      if (inkBlotSystem && Array.isArray(inkBlotSystem.blots)) {
        const bobbinRadius = Math.min(bobbin.width, bobbin.height) * 0.42;
        for (let i = 0; i < inkBlotSystem.blots.length; i++) {
          const blot = inkBlotSystem.blots[i];
          if (Math.hypot(bobbin.x - blot.x, bobbin.y - blot.y) < bobbinRadius + blot.radius) {
            this._triggerCollision("Ink blot splash! -15 pts", 15);
            break;
          }
        }
      }
    }

    _triggerCollision(message, penaltyPoints) {
      this.warningText = message;
      this.flashTimer = 0.8;

      if (this.penaltyCooldown <= 0) {
        this.penaltyCooldown = 1.0;
        if (this.onPenalty && penaltyPoints > 0) {
          this.onPenalty(penaltyPoints);
        }
      }
    }

    render(ctx) {
      if (!ctx) return;

      ctx.save();
      for (let i = 0; i < this.obstacles.length; i++) {
        const obs = this.obstacles[i];
        ctx.fillStyle = this.flashTimer > 0 ? "#8c2d23" : "#4a3b2c";
        ctx.strokeStyle = "#1c1917";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#f4ebd9";
        ctx.font = "600 11px 'Yu Mincho', Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(obs.label, obs.x + obs.width / 2, obs.y + obs.height / 2);
      }
      ctx.restore();
    }
  }

  global.CollisionSystem = CollisionSystem;
})(window);
