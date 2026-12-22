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
