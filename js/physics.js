/**
 * G1057 – Calligraphy Bobbin
 * Phase 08: Wind-Driven Thread Physics
 */

(function (global) {
  "use strict";

  const WindDirection = Object.freeze({
    LEFT: "Left",
    RIGHT: "Right",
    UP: "Up",
    DOWN: "Down",
  });

  const DIRECTION_VECTORS = {
    Left: { x: -1, y: 0 },
    Right: { x: 1, y: 0 },
    Up: { x: 0, y: -1 },
    Down: { x: 0, y: 1 },
  };

  const STRENGTH_LEVELS = [
    { label: "Gentle", value: 0.45 },
    { label: "Moderate", value: 0.85 },
    { label: "Strong", value: 1.3 },
  ];

  class WindSystem {
    constructor(options) {
      const opts = options || {};
      this.directions = [
        WindDirection.RIGHT,
        WindDirection.DOWN,
        WindDirection.LEFT,
        WindDirection.UP,
      ];
      this.dirIndex = 0;
      this.strengthIndex = 1; // Moderate
      this.direction = this.directions[this.dirIndex];
      this.strengthLabel = STRENGTH_LEVELS[this.strengthIndex].label;
      this.targetStrength = STRENGTH_LEVELS[this.strengthIndex].value;

      const vec = DIRECTION_VECTORS[this.direction];
      this.windX = vec.x * this.targetStrength;
      this.windY = vec.y * this.targetStrength;

      this.changeInterval = typeof opts.changeInterval === "number" ? opts.changeInterval : 6.0;
      this.timer = 0;
      this.streakOffset = 0;
    }

    setWind(direction, strengthIndex) {
      if (DIRECTION_VECTORS[direction]) {
        this.direction = direction;
      }
      if (typeof strengthIndex === "number" && STRENGTH_LEVELS[strengthIndex]) {
        this.strengthIndex = strengthIndex;
        this.strengthLabel = STRENGTH_LEVELS[strengthIndex].label;
        this.targetStrength = STRENGTH_LEVELS[strengthIndex].value;
      }
    }

    cycleWind() {
      this.dirIndex = (this.dirIndex + 1) % this.directions.length;
      this.strengthIndex = (this.strengthIndex + 1) % STRENGTH_LEVELS.length;
      this.setWind(this.directions[this.dirIndex], this.strengthIndex);
    }

    update(dt) {
      this.timer += dt;
      if (this.timer >= this.changeInterval) {
        this.timer = 0;
        this.cycleWind();
      }

      const targetVec = DIRECTION_VECTORS[this.direction];
      const targetX = targetVec.x * this.targetStrength;
      const targetY = targetVec.y * this.targetStrength;

      // Smoothly interpolate wind vector
      const lerpFactor = Math.min(1, dt * 2.2);
      this.windX += (targetX - this.windX) * lerpFactor;
      this.windY += (targetY - this.windY) * lerpFactor;

      this.streakOffset = (this.streakOffset + dt * 90 * this.targetStrength) % 120;
    }

    render(ctx, canvasWidth) {
      if (!ctx) return;

      ctx.save();
      // Subtle wind indicator badge in top-right of scroll
      const boxW = 190;
      const boxH = 38;
      const boxX = canvasWidth - boxW - 44;
      const boxY = 42;

      ctx.fillStyle = "rgba(244, 235, 217, 0.85)";
      ctx.strokeStyle = "#a67c52";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#1c1917";
      ctx.font = "600 14px 'Yu Mincho', Georgia, serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(
        "Wind: " + this.direction + " (" + this.strengthLabel + ")",
        boxX + 12,
        boxY + boxH / 2
      );

      // Subtle animated wind arrow near the badge
      const cx = boxX + boxW - 22;
      const cy = boxY + boxH / 2;
      ctx.strokeStyle = "#b83227";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - this.windX * 8, cy - this.windY * 8);
      ctx.lineTo(cx + this.windX * 8, cy + this.windY * 8);
      ctx.stroke();

      ctx.restore();
    }
  }

  global.WindSystem = WindSystem;
  global.WindDirection = WindDirection;
})(window);
