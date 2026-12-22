/**
 * G1057 – Calligraphy Bobbin
 * Phase 09: Seam Pattern Generation and Completion
 */

(function (global) {
  "use strict";

  const SEAM_PATTERNS = [
    {
      name: "Straight Horizon",
      difficulty: "Simple",
      pointsReward: 100,
      points: [
        { x: 300, y: 350 },
        { x: 600, y: 350 },
        { x: 900, y: 350 },
      ],
    },
    {
      name: "Gentle Arc",
      difficulty: "Simple",
      pointsReward: 150,
      points: [
        { x: 260, y: 420 },
        { x: 480, y: 260 },
        { x: 720, y: 260 },
        { x: 940, y: 420 },
      ],
    },
    {
      name: "Bamboo Zigzag",
      difficulty: "Medium",
      pointsReward: 200,
      points: [
        { x: 240, y: 440 },
        { x: 420, y: 240 },
        { x: 600, y: 440 },
        { x: 780, y: 240 },
        { x: 960, y: 440 },
      ],
    },
    {
      name: "Lantern Diamond",
      difficulty: "Medium",
      pointsReward: 250,
      points: [
        { x: 600, y: 170 },
        { x: 840, y: 350 },
        { x: 600, y: 530 },
        { x: 360, y: 350 },
        { x: 600, y: 170 },
      ],
    },
    {
      name: "Dragon Scroll",
      difficulty: "Difficult",
      pointsReward: 350,
      points: [
        { x: 200, y: 480 },
        { x: 340, y: 220 },
        { x: 520, y: 460 },
        { x: 660, y: 200 },
        { x: 820, y: 480 },
        { x: 960, y: 240 },
        { x: 1020, y: 380 },
      ],
    },
    {
      name: "Imperial Wave",
      difficulty: "Master",
      pointsReward: 400,
      points: [
        { x: 180, y: 350 },
        { x: 310, y: 180 },
        { x: 460, y: 510 },
        { x: 600, y: 180 },
        { x: 740, y: 510 },
        { x: 890, y: 180 },
        { x: 1020, y: 350 },
      ],
    },
    {
      name: "Grandmaster Seal",
      difficulty: "Grandmaster",
      pointsReward: 500,
      points: [
        { x: 600, y: 140 },
        { x: 900, y: 240 },
        { x: 900, y: 460 },
        { x: 600, y: 560 },
        { x: 300, y: 460 },
        { x: 300, y: 240 },
        { x: 600, y: 140 },
        { x: 600, y: 350 },
      ],
    },
  ];

  class SeamManager {
    constructor(options) {
      const opts = options || {};
      this.patterns = SEAM_PATTERNS;
      this.patternIndex = 0;
      this.nextPointIndex = 0;
      this.completed = false;
      this.hitRadius = typeof opts.hitRadius === "number" ? opts.hitRadius : 36;
      this.feedbackText = "";
      this.feedbackColor = "#1c1917";
      this.feedbackTimer = 0;
      this.onScore = typeof opts.onScore === "function" ? opts.onScore : null;
    }

    getCurrentPattern() {
      return this.patterns[this.patternIndex];
    }

    selectPattern(index) {
      if (index >= 0 && index < this.patterns.length) {
        this.patternIndex = index;
        this.nextPointIndex = 0;
        this.completed = false;
        this.feedbackText = "";
        this.feedbackTimer = 0;
      }
    }

    nextPattern() {
      this.selectPattern((this.patternIndex + 1) % this.patterns.length);
    }

    update(dt, bobbin) {
      if (this.feedbackTimer > 0) {
        this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
        if (this.feedbackTimer === 0) {
          this.feedbackText = "";
        }
      }

      if (!bobbin || this.completed) return;

      const pattern = this.getCurrentPattern();
      const target = pattern.points[this.nextPointIndex];
      const dist = Math.hypot(bobbin.x - target.x, bobbin.y - target.y);

      if (dist <= this.hitRadius) {
        if (bobbin.threadCapacity <= 0) {
          this.feedbackText = "No thread! Hold SPACE to wind.";
          this.feedbackColor = "#b83227";
          this.feedbackTimer = 1.2;
          return;
        }

        this.nextPointIndex += 1;
        this.feedbackText = "Connected (" + this.nextPointIndex + "/" + pattern.points.length + ")";
        this.feedbackColor = "#2f6b3b";
        this.feedbackTimer = 0.9;

        if (this.nextPointIndex >= pattern.points.length) {
          this.completed = true;
          this.feedbackText = "Seam Complete! +" + pattern.pointsReward + " pts";
          this.feedbackColor = "#2f6b3b";
          this.feedbackTimer = 2.0;
          if (this.onScore) {
            this.onScore(pattern.pointsReward);
          }
        }
        return;
      }

      // Check if player touches an out-of-order future point
      for (let i = this.nextPointIndex + 1; i < pattern.points.length; i++) {
        const futurePt = pattern.points[i];
        if (Math.hypot(bobbin.x - futurePt.x, bobbin.y - futurePt.y) <= this.hitRadius) {
          this.feedbackText = "Follow the numbered order!";
          this.feedbackColor = "#b83227";
          this.feedbackTimer = 0.8;
          break;
        }
      }
    }

    render(ctx) {
      if (!ctx) return;

      const pattern = this.getCurrentPattern();
      const pts = pattern.points;

      ctx.save();

      // Dashed guide line for the full pattern
      ctx.strokeStyle = "rgba(87, 76, 67, 0.35)";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      pts.forEach(function (pt, idx) {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Solid vermilion thread for completed segments
      if (this.nextPointIndex > 1) {
        ctx.strokeStyle = "#b83227";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        for (let i = 0; i < this.nextPointIndex; i++) {
          if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
          else ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();
      }

      // Draw each point node
      pts.forEach((pt, idx) => {
        const isDone = idx < this.nextPointIndex;
        const isNext = !this.completed && idx === this.nextPointIndex;
        const isStart = idx === 0;
        const isEnd = idx === pts.length - 1;

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isNext ? 14 : 11, 0, Math.PI * 2);
        if (isDone) {
          ctx.fillStyle = "#2f6b3b";
        } else if (isNext) {
          ctx.fillStyle = "#b83227";
        } else {
          ctx.fillStyle = "#f4ebd9";
        }
        ctx.fill();

        ctx.lineWidth = isNext ? 3 : 2;
        ctx.strokeStyle = "#1c1917";
        ctx.stroke();

        // Point number
        ctx.fillStyle = isDone || isNext ? "#f4ebd9" : "#1c1917";
        ctx.font = "700 12px 'Yu Mincho', Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(idx + 1), pt.x, pt.y);

        // Start / End labels
        if (isStart || isEnd) {
          ctx.fillStyle = "#574c43";
          ctx.font = "600 12px 'Yu Mincho', Georgia, serif";
          ctx.fillText(isStart ? "START" : "END", pt.x, pt.y - 22);
        }
      });

      // Top-left pattern & progress badge
      ctx.fillStyle = "rgba(244, 235, 217, 0.88)";
      ctx.strokeStyle = "#a67c52";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(44, 42, 260, 44, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#1c1917";
      ctx.font = "600 14px 'Yu Mincho', Georgia, serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(
        pattern.name + " (" + pattern.difficulty + ") — " + this.nextPointIndex + "/" + pts.length,
        56,
        64
      );

      // Feedback message
      if (this.feedbackText) {
        ctx.fillStyle = this.feedbackColor;
        ctx.font = "700 18px 'Yu Mincho', Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(this.feedbackText, 600, 62);
      }

      ctx.restore();
    }
  }

  global.SeamManager = SeamManager;
})(window);
