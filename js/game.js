/**
 * G1057 – Calligraphy Bobbin
 * Entry point for the title screen. Gameplay will be implemented in later phases.
 */

(function () {
  "use strict";

  const startButton = document.getElementById("start-btn");
  const statusMessage = document.getElementById("status-message");

  if (!startButton || !statusMessage) {
    return;
  }

  startButton.addEventListener("click", function () {
    statusMessage.textContent = "Gameplay coming soon — Phase 1 title screen ready.";
  });
})();
