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

  const howToPlayModal = document.getElementById("how-to-play-modal");
  const settingsModal = document.getElementById("settings-modal");

  const soundToggle = document.getElementById("sound-toggle");
  const musicToggle = document.getElementById("music-toggle");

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

  function update(dt) {
    if (currentState !== GameState.PLAYING) {
      return;
    }
    elapsedTime += dt;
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

    // Render the wooden bobbin near the center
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
        label = "LEVEL COMPLETE";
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

  function startGame() {
    if (mainMenu) mainMenu.hidden = true;
    if (gameContainer) gameContainer.hidden = false;
    currentState = GameState.PLAYING;
    elapsedTime = 0;
    if (pauseBtn) pauseBtn.textContent = "Pause";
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
    startLoop();
  }

  function returnToMenu() {
    stopLoop();
    currentState = GameState.MENU;
    if (gameContainer) gameContainer.hidden = true;
    if (mainMenu) mainMenu.hidden = false;
  }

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
    startGame: startGame,
    pauseGame: pauseGame,
    resumeGame: resumeGame,
    restartGame: restartGame,
    returnToMenu: returnToMenu,
  };

  if (levelsBtn && statusMessage) {
    levelsBtn.addEventListener("click", function () {
      statusMessage.textContent = "Levels (5+ scrolls) will be unlocked in a later phase.";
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
    soundToggle.addEventListener("change", saveSettings);
  }

  if (musicToggle) {
    musicToggle.addEventListener("change", saveSettings);
  }

  loadSettings();
})();
