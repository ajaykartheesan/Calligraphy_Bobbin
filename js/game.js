/**
 * G1057 – Calligraphy Bobbin
 * Phase 02: Main Menu & Game UI Design
 * Handles menu navigation, How to Play modal, and Settings toggles.
 */

(function () {
  "use strict";

  const playBtn = document.getElementById("play-btn");
  const howToPlayBtn = document.getElementById("how-to-play-btn");
  const levelsBtn = document.getElementById("levels-btn");
  const settingsBtn = document.getElementById("settings-btn");
  const statusMessage = document.getElementById("status-message");

  const mainMenu = document.querySelector(".scroll-frame");
  const gameContainer = document.getElementById("game-container");
  const gameCanvas = document.getElementById("game-canvas");
  const pauseBtn = document.getElementById("pause-btn");
  const menuBtn = document.getElementById("menu-btn");
  const hudThread = document.getElementById("hud-thread");
  const hudScore = document.getElementById("hud-score");
  const hudTemp = document.getElementById("hud-temp");
  const hudWarning = document.getElementById("hud-warning");
  const hudLevel = document.getElementById("hud-level");
  const hudTimer = document.getElementById("hud-timer");

  let score = 0;

  const LOGICAL_WIDTH = 1200;
  const LOGICAL_HEIGHT = 700;

  const GameState = Object.freeze({
    MENU: "MENU",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    GAME_OVER: "GAME_OVER",
  });

  let currentState = GameState.MENU;
  let animationFrameId = null;
  let lastTimestamp = 0;
  let elapsedTime = 0;

  const playerBobbin = typeof window.Bobbin === "function"
    ? new window.Bobbin({
        x: LOGICAL_WIDTH / 2,
        y: LOGICAL_HEIGHT / 2,
      })
    : null;

  const threadManager =
    playerBobbin && typeof window.ThreadManager === "function"
      ? new window.ThreadManager(playerBobbin)
      : null;

  const windSystem =
    typeof window.WindSystem === "function" ? new window.WindSystem() : null;

  const scoringSystem =
    typeof window.ScoringSystem === "function" ? new window.ScoringSystem() : null;

  const seamManager =
    typeof window.SeamManager === "function"
      ? new window.SeamManager({
          onScore: function (points) {
            if (scoringSystem && threadManager) {
              const ratio = playerBobbin.threadCapacity / threadManager.maxCapacity;
              scoringSystem.awardPattern(
                seamManager.patternIndex,
                points,
                elapsedTime,
                ratio
              );
              score = scoringSystem.score;
              scoringSystem.saveBestScore(currentLevel);
            } else {
              score += points;
            }
            if (hudScore) hudScore.textContent = String(score);
          },
        })
      : null;

  const collisionSystem =
    typeof window.CollisionSystem === "function"
      ? new window.CollisionSystem({
          onPenalty: function (points) {
            collisionCount += 1;
            if (audioManager) audioManager.playCollision();
            if (scoringSystem) {
              scoringSystem.applyPenalty(points);
              score = scoringSystem.score;
            } else {
              score = Math.max(0, score - points);
            }
            if (hudScore) hudScore.textContent = String(score);
            if (collisionCount >= 5 && currentState === GameState.PLAYING) {
              triggerGameOver("Too many collisions on the scroll.");
            }
          },
        })
      : null;

  const inkBlotSystem =
    typeof window.InkBlotSystem === "function"
      ? new window.InkBlotSystem({ difficulty: "medium" })
      : null;

  const temperatureSystem =
    typeof window.TemperatureSystem === "function" ? new window.TemperatureSystem() : null;

  const howToPlayModal = document.getElementById("how-to-play-modal");
  const settingsModal = document.getElementById("settings-modal");
  const levelCompleteModal = document.getElementById("level-complete-modal");
  const gameOverModal = document.getElementById("game-over-modal");

  const lcScore = document.getElementById("lc-score");
  const lcRating = document.getElementById("lc-rating");
  const lcSeams = document.getElementById("lc-seams");
  const lcContinueBtn = document.getElementById("lc-continue-btn");
  const lcRetryBtn = document.getElementById("lc-retry-btn");
  const lcMenuBtn = document.getElementById("lc-menu-btn");

  const goReason = document.getElementById("go-reason");
  const goScore = document.getElementById("go-score");
  const goSeams = document.getElementById("go-seams");
  const goRetryBtn = document.getElementById("go-retry-btn");
  const goMenuBtn = document.getElementById("go-menu-btn");

  const PROGRESS_KEY = "calligraphy_bobbin_progress";
  let currentLevel = 1;
  let unlockedLevel = 1;
  let completedSeamsCount = 0;
  let collisionCount = 0;

  const soundToggle = document.getElementById("sound-toggle");
  const musicToggle = document.getElementById("music-toggle");
  const volumeSlider = document.getElementById("volume-slider");

  const audioManager =
    typeof window.AudioManager === "function" ? new window.AudioManager() : null;

  const SETTINGS_KEY = "calligraphy_bobbin_settings";

  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    const closeBtn = modal.querySelector("[data-close-modal]");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
  }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
      if (saved && typeof saved === "object") {
        if (soundToggle && typeof saved.sound === "boolean") {
          soundToggle.checked = saved.sound;
        }
        if (musicToggle && typeof saved.music === "boolean") {
          musicToggle.checked = saved.music;
        }
      }
    } catch (_err) {
      // Ignore storage errors in restricted environments
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          sound: soundToggle ? soundToggle.checked : true,
          music: musicToggle ? musicToggle.checked : true,
        })
      );
    } catch (_err) {
      // Ignore storage errors
    }
  }

  const keysPressed = new Set();
  const pointerState = {
    active: false,
    x: LOGICAL_WIDTH / 2,
    y: LOGICAL_HEIGHT / 2,
  };

  function toCanvasCoords(clientX, clientY) {
    if (!gameCanvas) return { x: LOGICAL_WIDTH / 2, y: LOGICAL_HEIGHT / 2 };
    const rect = gameCanvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
    };
  }

  function getMovementDirection() {
    let dx = 0;
    let dy = 0;

    if (keysPressed.has("ArrowLeft") || keysPressed.has("KeyA")) dx -= 1;
    if (keysPressed.has("ArrowRight") || keysPressed.has("KeyD")) dx += 1;
    if (keysPressed.has("ArrowUp") || keysPressed.has("KeyW")) dy -= 1;
    if (keysPressed.has("ArrowDown") || keysPressed.has("KeyS")) dy += 1;

    if (dx === 0 && dy === 0 && pointerState.active && playerBobbin) {
      const toX = pointerState.x - playerBobbin.x;
      const toY = pointerState.y - playerBobbin.y;
      const dist = Math.hypot(toX, toY);
      if (dist > 6) {
        dx = toX / dist;
        dy = toY / dist;
      }
    }

    return { dx, dy };
  }

  function update(dt) {
    if (currentState !== GameState.PLAYING) {
      return;
    }
    elapsedTime += dt;
    if (hudTimer) {
      hudTimer.textContent = elapsedTime.toFixed(1) + "s";
    }

    if (temperatureSystem) {
      temperatureSystem.update(dt);
      if (hudTemp) {
        hudTemp.textContent = temperatureSystem.getHudLabel();
      }
    }

    if (windSystem) {
      windSystem.update(dt);
    }

    if (playerBobbin) {
      const dir = getMovementDirection();
      playerBobbin.update(dt, dir.dx, dir.dy, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      if (threadManager) {
        const windPressed = keysPressed.has("Space");
        const unwindPressed = keysPressed.has("ShiftLeft") || keysPressed.has("ShiftRight");
        const wx = windSystem ? windSystem.windX : 0;
        const wy = windSystem ? windSystem.windY : 0;
        const exp = temperatureSystem ? temperatureSystem.expansionFactor : 1.0;
        threadManager.update(dt, windPressed, unwindPressed, wx, wy, exp);
      }

      if (hudThread && threadManager) {
        hudThread.textContent =
          Math.round(playerBobbin.threadCapacity) + " / " + threadManager.maxCapacity;
      }

      if (seamManager) {
        seamManager.update(dt, playerBobbin);
        if (seamManager.completed && seamManager.feedbackTimer === 0) {
          if (audioManager) audioManager.playSeamComplete();
          completedSeamsCount += 1;
          const levelCfg = window.GameLevels
            ? window.GameLevels.getLevelConfig(currentLevel)
            : { requiredSeams: 3, patternIndices: [0, 1, 2] };
          if (completedSeamsCount >= levelCfg.requiredSeams) {
            triggerLevelComplete();
          } else {
            const nextIdx =
              levelCfg.patternIndices[completedSeamsCount % levelCfg.patternIndices.length];
            seamManager.selectPattern(nextIdx);
            if (scoringSystem) scoringSystem.startPattern(elapsedTime);
          }
        }
      }

      if (inkBlotSystem) {
        inkBlotSystem.update(dt, playerBobbin, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      }

      if (collisionSystem) {
        collisionSystem.update(
          dt,
          playerBobbin,
          threadManager,
          LOGICAL_WIDTH,
          LOGICAL_HEIGHT,
          inkBlotSystem
        );
        if (hudWarning) {
          hudWarning.textContent =
            collisionSystem.warningText ||
            (threadManager ? threadManager.warningText : "") ||
            (temperatureSystem ? temperatureSystem.warningText : "");
        }
      }
    }
  }

  function render() {
    if (!gameCanvas) return;
    const ctx = gameCanvas.getContext("2d");
    if (!ctx) return;

    // Ensure logical resolution
    if (gameCanvas.width !== LOGICAL_WIDTH) gameCanvas.width = LOGICAL_WIDTH;
    if (gameCanvas.height !== LOGICAL_HEIGHT) gameCanvas.height = LOGICAL_HEIGHT;

    // Parchment background gradient
    const bgGrad = ctx.createRadialGradient(
      LOGICAL_WIDTH * 0.5,
      LOGICAL_HEIGHT * 0.45,
      80,
      LOGICAL_WIDTH * 0.5,
      LOGICAL_HEIGHT * 0.5,
      LOGICAL_WIDTH * 0.75
    );
    bgGrad.addColorStop(0, "#f9f3e6");
    bgGrad.addColorStop(0.65, "#f4ebd9");
    bgGrad.addColorStop(1, "#e5d5b5");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Traditional inner scroll border
    ctx.strokeStyle = "#a67c52";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, LOGICAL_WIDTH - 48, LOGICAL_HEIGHT - 48);

    ctx.strokeStyle = "rgba(28, 25, 23, 0.18)";
    ctx.lineWidth = 1;
    ctx.strokeRect(34, 34, LOGICAL_WIDTH - 68, LOGICAL_HEIGHT - 68);

    // Render seam pattern, obstacles, wind indicator, unwound thread, and the wooden bobbin
    if (seamManager) {
      seamManager.render(ctx);
    }
    if (collisionSystem) {
      collisionSystem.render(ctx);
    }
    if (inkBlotSystem) {
      inkBlotSystem.render(ctx);
    }
    if (windSystem) {
      windSystem.render(ctx, LOGICAL_WIDTH);
    }
    if (threadManager) {
      threadManager.render(ctx);
    }
    if (playerBobbin) {
      playerBobbin.clampToBounds(LOGICAL_WIDTH, LOGICAL_HEIGHT);
      playerBobbin.render(ctx);
    }

    // State-based overlay text (no gameplay yet)
    if (currentState !== GameState.PLAYING) {
      ctx.fillStyle = "#574c43";
      ctx.font = "600 24px 'Yu Mincho', Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      let label = currentState;
      if (currentState === GameState.PAUSED) {
        label = "PAUSED";
      } else if (currentState === GameState.LEVEL_COMPLETE) {
        const rating = scoringSystem ? scoringSystem.getRating() : "Bronze";
        const best = scoringSystem ? scoringSystem.getBestScore(1) : score;
        label = "LEVEL COMPLETE — Score: " + score + " (" + rating + ") | Best: " + best;
      } else if (currentState === GameState.GAME_OVER) {
        label = "GAME OVER";
      }

      ctx.fillText(label, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 72);
    }
  }

  function gameLoop(timestamp) {
    if (!lastTimestamp) {
      lastTimestamp = timestamp;
    }
    const rawDt = (timestamp - lastTimestamp) / 1000;
    const dt = Math.min(rawDt, 0.1);
    lastTimestamp = timestamp;

    update(dt);
    render();

    if (currentState !== GameState.MENU) {
      animationFrameId = requestAnimationFrame(gameLoop);
    } else {
      animationFrameId = null;
    }
  }

  function startLoop() {
    if (animationFrameId !== null) {
      return;
    }
    lastTimestamp = 0;
    animationFrameId = requestAnimationFrame(gameLoop);
  }

  function stopLoop() {
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        PROGRESS_KEY,
        JSON.stringify({ unlockedLevel: unlockedLevel })
      );
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY));
      if (saved && typeof saved.unlockedLevel === "number") {
        unlockedLevel = Math.max(1, saved.unlockedLevel);
      }
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function triggerLevelComplete() {
    currentState = GameState.LEVEL_COMPLETE;
    if (audioManager) audioManager.playVictory();
    if (currentLevel >= unlockedLevel && currentLevel < 5) {
      unlockedLevel = currentLevel + 1;
      saveProgress();
    }
    const lcTitle = document.getElementById("level-complete-title");
    if (lcTitle) {
      lcTitle.textContent =
        currentLevel === 5 ? "Grandmaster Victory!" : "Level Complete";
    }
    if (lcContinueBtn) {
      lcContinueBtn.hidden = currentLevel >= 5;
    }
    if (lcScore) lcScore.textContent = String(score);
    if (lcRating) lcRating.textContent = scoringSystem ? scoringSystem.getRating() : "Bronze";
    if (lcSeams) lcSeams.textContent = String(completedSeamsCount);
    openModal(levelCompleteModal);
  }

  function triggerGameOver(reason) {
    currentState = GameState.GAME_OVER;
    if (audioManager) audioManager.playGameOver();
    if (goReason) goReason.textContent = reason || "Your ink thread has been lost.";
    if (goScore) goScore.textContent = String(score);
    if (goSeams) goSeams.textContent = String(completedSeamsCount);
    openModal(gameOverModal);
  }

  function startGame() {
    closeModal(levelCompleteModal);
    closeModal(gameOverModal);
    if (mainMenu) mainMenu.hidden = true;
    if (gameContainer) gameContainer.hidden = false;
    currentState = GameState.PLAYING;
    elapsedTime = 0;
    score = 0;
    completedSeamsCount = 0;
    collisionCount = 0;
    if (scoringSystem) scoringSystem.reset(0);
    if (hudScore) hudScore.textContent = "0";

    const levelCfg = window.GameLevels
      ? window.GameLevels.getLevelConfig(currentLevel)
      : { id: 1, name: "Dawn Studio", difficulty: "easy", spoolCapacity: 120, patternIndices: [0, 1, 2] };

    if (hudLevel) {
      hudLevel.textContent = levelCfg.id + " – " + levelCfg.name;
    }
    if (inkBlotSystem) {
      inkBlotSystem.setDifficulty(levelCfg.difficulty);
    }
    if (threadManager) {
      threadManager.setDifficulty(levelCfg.difficulty);
    }
    if (playerBobbin && threadManager) {
      playerBobbin.x = LOGICAL_WIDTH / 2;
      playerBobbin.y = LOGICAL_HEIGHT / 2;
      playerBobbin.threadCapacity = threadManager.maxCapacity;
    }
    if (seamManager) {
      seamManager.selectPattern(levelCfg.patternIndices[0]);
    }
    if (windSystem && typeof levelCfg.windInterval === "number") {
      windSystem.changeInterval = levelCfg.windInterval;
      windSystem.timer = 0;
    }
    if (temperatureSystem) {
      temperatureSystem.cycleSpeed =
        typeof levelCfg.tempCycleSpeed === "number" ? levelCfg.tempCycleSpeed : 0.22;
    }
    if (hudTimer) {
      hudTimer.textContent = "0.0s";
    }
    if (pauseBtn) pauseBtn.textContent = "Pause";
    if (audioManager) audioManager.startMusic();
    startLoop();
  }

  function pauseGame() {
    if (currentState !== GameState.PLAYING) return;
    currentState = GameState.PAUSED;
    if (pauseBtn) pauseBtn.textContent = "Resume";
  }

  function resumeGame() {
    if (currentState !== GameState.PAUSED) return;
    currentState = GameState.PLAYING;
    if (pauseBtn) pauseBtn.textContent = "Pause";
  }

  function restartGame() {
    elapsedTime = 0;
    currentState = GameState.PLAYING;
    if (pauseBtn) pauseBtn.textContent = "Pause";
    if (audioManager) audioManager.startMusic();
    startLoop();
  }

  function returnToMenu() {
    closeModal(levelCompleteModal);
    closeModal(gameOverModal);
    stopLoop();
    currentState = GameState.MENU;
    if (gameContainer) gameContainer.hidden = true;
    if (mainMenu) mainMenu.hidden = false;
  }

  if (lcContinueBtn) {
    lcContinueBtn.addEventListener("click", function () {
      if (currentLevel < unlockedLevel) {
        currentLevel += 1;
      }
      startGame();
    });
  }
  if (lcRetryBtn) lcRetryBtn.addEventListener("click", startGame);
  if (lcMenuBtn) lcMenuBtn.addEventListener("click", returnToMenu);
  if (goRetryBtn) goRetryBtn.addEventListener("click", startGame);
  if (goMenuBtn) goMenuBtn.addEventListener("click", returnToMenu);

  loadProgress();

  if (playBtn) {
    playBtn.addEventListener("click", startGame);
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", function () {
      if (currentState === GameState.PLAYING) {
        pauseGame();
      } else if (currentState === GameState.PAUSED) {
        resumeGame();
      }
    });
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", returnToMenu);
  }

  // Keyboard controls (Arrow keys + WASD)
  document.addEventListener("keydown", function (event) {
    if (
      event.code === "ArrowUp" ||
      event.code === "ArrowDown" ||
      event.code === "ArrowLeft" ||
      event.code === "ArrowRight" ||
      event.code === "KeyW" ||
      event.code === "KeyA" ||
      event.code === "KeyS" ||
      event.code === "KeyD" ||
      event.code === "Space" ||
      event.code === "ShiftLeft" ||
      event.code === "ShiftRight"
    ) {
      if (event.code === "Space" && currentState === GameState.PLAYING) {
        event.preventDefault();
      }
      keysPressed.add(event.code);
    }
  });

  document.addEventListener("keyup", function (event) {
    keysPressed.delete(event.code);
  });

  window.addEventListener("blur", function () {
    keysPressed.clear();
    pointerState.active = false;
  });

  // Mouse controls
  if (gameCanvas) {
    gameCanvas.addEventListener("mousedown", function (event) {
      const pos = toCanvasCoords(event.clientX, event.clientY);
      pointerState.active = true;
      pointerState.x = pos.x;
      pointerState.y = pos.y;
    });

    gameCanvas.addEventListener("mousemove", function (event) {
      if (!pointerState.active) return;
      const pos = toCanvasCoords(event.clientX, event.clientY);
      pointerState.x = pos.x;
      pointerState.y = pos.y;
    });

    window.addEventListener("mouseup", function () {
      pointerState.active = false;
    });

    // Touch controls for mobile devices
    gameCanvas.addEventListener(
      "touchstart",
      function (event) {
        if (event.touches.length === 0) return;
        event.preventDefault();
        const pos = toCanvasCoords(event.touches[0].clientX, event.touches[0].clientY);
        pointerState.active = true;
        pointerState.x = pos.x;
        pointerState.y = pos.y;
      },
      { passive: false }
    );

    gameCanvas.addEventListener(
      "touchmove",
      function (event) {
        if (event.touches.length === 0) return;
        event.preventDefault();
        const pos = toCanvasCoords(event.touches[0].clientX, event.touches[0].clientY);
        pointerState.x = pos.x;
        pointerState.y = pos.y;
      },
      { passive: false }
    );

    gameCanvas.addEventListener("touchend", function () {
      pointerState.active = false;
    });

    gameCanvas.addEventListener("touchcancel", function () {
      pointerState.active = false;
    });
  }

  window.CalligraphyGame = {
    GameState: GameState,
    getState: function () {
      return currentState;
    },
    setState: function (nextState) {
      if (Object.values(GameState).includes(nextState)) {
        currentState = nextState;
      }
    },
    selectPattern: function (index) {
      if (seamManager) seamManager.selectPattern(index);
    },
    startGame: startGame,
    pauseGame: pauseGame,
    resumeGame: resumeGame,
    restartGame: restartGame,
    returnToMenu: returnToMenu,
  };

  if (levelsBtn && statusMessage) {
    levelsBtn.addEventListener("click", function () {
      statusMessage.textContent =
        "Unlocked: Level 1 to " + unlockedLevel + " of 5. Click PLAY to begin.";
    });
  }

  if (howToPlayBtn) {
    howToPlayBtn.addEventListener("click", function () {
      openModal(howToPlayModal);
    });
  }

  if (settingsBtn) {
    settingsBtn.addEventListener("click", function () {
      openModal(settingsModal);
    });
  }

  document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const targetId = btn.getAttribute("data-close-modal");
      closeModal(document.getElementById(targetId));
    });
  });

  [howToPlayModal, settingsModal].forEach(function (modal) {
    if (!modal) return;
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeModal(howToPlayModal);
      closeModal(settingsModal);
    }
  });

  if (soundToggle) {
    soundToggle.addEventListener("change", function () {
      if (audioManager) audioManager.soundEnabled = soundToggle.checked;
      saveSettings();
    });
  }

  if (musicToggle) {
    musicToggle.addEventListener("change", function () {
      if (audioManager) {
        audioManager.musicEnabled = musicToggle.checked;
        if (musicToggle.checked) audioManager.startMusic();
        else audioManager.stopMusic();
      }
      saveSettings();
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener("input", function () {
      if (audioManager) audioManager.volume = Number(volumeSlider.value) / 100;
    });
  }

  loadSettings();
})();
