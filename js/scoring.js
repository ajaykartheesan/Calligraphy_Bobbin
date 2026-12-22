/**
 * G1057 – Calligraphy Bobbin
 * Phase 14: Scoring, Accuracy and Rewards System
 */

(function (global) {
  "use strict";

  const BEST_SCORES_KEY = "calligraphy_bobbin_best_scores";

  class ScoringSystem {
    constructor() {
      this.score = 0;
      this.awardedPatterns = new Set();
      this.patternStartTime = 0;
      this.lastSummary = null;
      this.bestScores = this._loadBestScores();
    }

    reset(currentTime) {
      this.score = 0;
      this.awardedPatterns.clear();
      this.patternStartTime = typeof currentTime === "number" ? currentTime : 0;
      this.lastSummary = null;
    }

    startPattern(currentTime) {
      this.patternStartTime = typeof currentTime === "number" ? currentTime : 0;
    }

    awardPattern(patternIndex, basePoints, currentTime, threadRatio) {
      if (this.awardedPatterns.has(patternIndex)) {
        return 0;
      }
      this.awardedPatterns.add(patternIndex);

      const elapsed = Math.max(0.5, (currentTime || 0) - this.patternStartTime);
      const speedBonus = elapsed < 12 ? Math.round((12 - elapsed) * 10) : 0;
      const accuracyBonus = Math.round((typeof threadRatio === "number" ? threadRatio : 1) * 40);
      const total = basePoints + speedBonus + accuracyBonus;

      this.score += total;
      this.lastSummary = {
        basePoints: basePoints,
        speedBonus: speedBonus,
        accuracyBonus: accuracyBonus,
        total: this.score,
        rating: this.getRating(this.score),
      };
      return total;
    }

    applyPenalty(points) {
      this.score = Math.max(0, this.score - Math.max(0, points));
    }

    getRating(scoreVal) {
      const s = typeof scoreVal === "number" ? scoreVal : this.score;
      if (s >= 1200) return "Grandmaster";
      if (s >= 450) return "Gold";
      if (s >= 250) return "Silver";
      return "Bronze";
    }

    saveBestScore(levelNumber) {
      const key = "level_" + levelNumber;
      const prev = this.bestScores[key] || 0;
      if (this.score > prev) {
        this.bestScores[key] = this.score;
        try {
          localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(this.bestScores));
        } catch (_err) {
          // Ignore storage errors
        }
      }
      return this.bestScores[key] || this.score;
    }

    getBestScore(levelNumber) {
      return this.bestScores["level_" + levelNumber] || 0;
    }

    _loadBestScores() {
      try {
        const parsed = JSON.parse(localStorage.getItem(BEST_SCORES_KEY));
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch (_err) {
        return {};
      }
    }
  }

  global.ScoringSystem = ScoringSystem;
})(window);
