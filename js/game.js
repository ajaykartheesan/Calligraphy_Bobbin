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

  if (playBtn && statusMessage) {
    playBtn.addEventListener("click", function () {
      statusMessage.textContent = "Gameplay coming soon — Phase 02 Main Menu ready.";
    });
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
