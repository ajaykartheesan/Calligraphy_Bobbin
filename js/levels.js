/**
 * G1057 – Calligraphy Bobbin
 * Phase 16: Level 1 – Dawn Studio
 */

(function (global) {
  "use strict";

  const LEVELS = [
    {
      id: 1,
      name: "Dawn Studio",
      difficulty: "easy",
      spoolCapacity: 120,
      requiredSeams: 3,
      patternIndices: [0, 1, 2],
      windInterval: 9.0,
      objectiveText: "Dawn Studio: Move with Arrows/WASD, unwind with SHIFT, wind with SPACE. Complete 3 beginner seams!",
    },
    {
      id: 2,
      name: "Wind Corridor",
      difficulty: "medium",
      spoolCapacity: 100,
      requiredSeams: 4,
      patternIndices: [1, 2, 3, 4],
      windInterval: 4.5,
      objectiveText: "Wind Corridor: Stronger shifting winds! Complete 4 seams with limited thread.",
    },
    {
      id: 3,
      name: "Ink Blot Chamber",
      difficulty: "hard",
      spoolCapacity: 80,
      requiredSeams: 5,
      patternIndices: [0, 1, 2, 3, 4],
      windInterval: 4.0,
      objectiveText: "Ink Blot Chamber: Dodge 5 fast ink blots! Complete all 5 seams with 80 thread.",
    },
    {
      id: 4,
      name: "Thermal Workshop",
      difficulty: "hard",
      spoolCapacity: 80,
      requiredSeams: 5,
      patternIndices: [2, 3, 4, 1, 0],
      windInterval: 3.5,
      tempCycleSpeed: 0.45,
      objectiveText: "Thermal Workshop: Rapid heat & cold cycles! Manage loose/tight thread across 5 seams.",
    },
    {
      id: 5,
      name: "Grandmaster Finale",
      difficulty: "hard",
      spoolCapacity: 75,
      requiredSeams: 7,
      patternIndices: [0, 1, 2, 3, 4, 5, 6],
      windInterval: 2.8,
      tempCycleSpeed: 0.55,
      objectiveText: "Grandmaster Finale: Master all 7 seams under fierce winds, rapid thermal shifts & 5 ink blots!",
    },
  ];

  function getLevelConfig(levelId) {
    for (let i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === levelId) return LEVELS[i];
    }
    return LEVELS[0];
  }

  global.GameLevels = {
    LIST: LEVELS,
    getLevelConfig: getLevelConfig,
  };
})(window);
