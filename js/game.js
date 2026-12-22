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
  let isPaused = false;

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

  function renderCanvas() {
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

    // Placeholder center text (no gameplay yet)
    ctx.fillStyle = "#574c43";
    ctx.font = "600 24px 'Yu Mincho', Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      isPaused ? "PAUSED" : "Calligraphy Bobbin — Canvas Ready (1200 × 700)",
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT / 2
    );
  }

  function showGameScreen() {
    if (mainMenu) mainMenu.hidden = true;
    if (gameContainer) gameContainer.hidden = false;
    isPaused = false;
    if (pauseBtn) pauseBtn.textContent = "Pause";
    renderCanvas();
  }

  function showMainMenu() {
    if (gameContainer) gameContainer.hidden = true;
    if (mainMenu) mainMenu.hidden = false;
  }

  if (playBtn) {
    playBtn.addEventListener("click", showGameScreen);
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", function () {
      isPaused = !isPaused;
      pauseBtn.textContent = isPaused ? "Resume" : "Pause";
      renderCanvas();
    });
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", showMainMenu);
  }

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
