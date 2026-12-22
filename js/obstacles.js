/**
 * G1057 – Calligraphy Bobbin
 * Phase 11: Moving Ink Blot Obstacle System
 */

(function (global) {
  "use strict";

  const DIFFICULTY_CONFIG = {
    easy: { count: 2, speedMultiplier: 0.75 },
    medium: { count: 3, speedMultiplier: 1.0 },
    hard: { count: 5, speedMultiplier: 1.35 },
  };

  class InkBlotSystem {
    constructor(options) {
      const opts = options || {};
      this.padding = typeof opts.padding === "number" ? opts.padding : 44;
      this.difficulty = opts.difficulty || "medium";
      this.blots = [];
      this.dangerRadius = 95;
      this.setDifficulty(this.difficulty);
    }

    setDifficulty(level) {
      const cfg = DIFFICULTY_CONFIG[level] || DIFFICULTY_CONFIG.medium;
      this.difficulty = level;
      const templates = [
        { x: 260, y: 180, radius: 22, vx: 95, vy: 65 },
        { x: 920, y: 210, radius: 28, vx: -80, vy: 85 },
        { x: 540, y: 540, radius: 18, vx: 115, vy: -75 },
        { x: 320, y: 520, radius: 25, vx: 85, vy: 90 },
        { x: 860, y: 480, radius: 20, vx: -105, vy: -80 },
      ];

      this.blots = templates.slice(0, cfg.count).map(function (t, idx) {
        return {
          x: t.x,
          y: t.y,
          radius: t.radius,
          vx: t.vx * cfg.speedMultiplier,
          vy: t.vy * cfg.speedMultiplier,
          seed: idx * 1.7 + 0.5,
          isDanger: false,
        };
      });
    }

    update(dt, bobbin, canvasWidth, canvasHeight) {
      const minX = this.padding;
      const maxX = canvasWidth - this.padding;
      const minY = this.padding;
      const maxY = canvasHeight - this.padding;

      for (let i = 0; i < this.blots.length; i++) {
        const b = this.blots[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        if (b.x - b.radius < minX) {
          b.x = minX + b.radius;
          b.vx = Math.abs(b.vx);
        } else if (b.x + b.radius > maxX) {
          b.x = maxX - b.radius;
          b.vx = -Math.abs(b.vx);
        }

        if (b.y - b.radius < minY) {
          b.y = minY + b.radius;
          b.vy = Math.abs(b.vy);
        } else if (b.y + b.radius > maxY) {
          b.y = maxY - b.radius;
          b.vy = -Math.abs(b.vy);
        }

        if (bobbin) {
          const dist = Math.hypot(bobbin.x - b.x, bobbin.y - b.y);
          b.isDanger = dist < b.radius + this.dangerRadius;
        } else {
          b.isDanger = false;
        }
      }
    }

    render(ctx) {
      if (!ctx) return;

      ctx.save();
      for (let i = 0; i < this.blots.length; i++) {
        const b = this.blots[i];

        // Danger warning ring before collision
        if (b.isDanger) {
          ctx.strokeStyle = "rgba(184, 50, 39, 0.55)";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius + 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Organic sumi-ink splash shape
        ctx.fillStyle = "#1c1917";
        ctx.beginPath();
        const lobes = 10;
        for (let j = 0; j <= lobes; j++) {
          const angle = (j / lobes) * Math.PI * 2;
          const wobble = 1 + 0.18 * Math.sin(angle * 3 + b.seed);
          const r = b.radius * wobble;
          const px = b.x + Math.cos(angle) * r;
          const py = b.y + Math.sin(angle) * r;
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // Small satellite ink droplets
        ctx.beginPath();
        ctx.arc(b.x + b.radius * 0.95, b.y - b.radius * 0.65, b.radius * 0.22, 0, Math.PI * 2);
        ctx.arc(b.x - b.radius * 0.85, b.y + b.radius * 0.75, b.radius * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  global.InkBlotSystem = InkBlotSystem;
})(window);
