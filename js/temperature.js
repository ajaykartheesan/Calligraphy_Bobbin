/**
 * G1057 – Calligraphy Bobbin
 * Phase 12: Temperature Expansion and Contraction System
 */

(function (global) {
  "use strict";

  class TemperatureSystem {
    constructor(options) {
      const opts = options || {};
      this.temperature = typeof opts.initialTemp === "number" ? opts.initialTemp : 22; // °C
      this.minTemp = 6;
      this.maxTemp = 38;
      this.cycleTime = 0;
      this.cycleSpeed = typeof opts.cycleSpeed === "number" ? opts.cycleSpeed : 0.22;
      this.condition = "Normal";
      this.warningText = "";
      this.expansionFactor = 1.0; // >1 = expanded/loose, <1 = contracted/tight
    }

    update(dt) {
      this.cycleTime += dt * this.cycleSpeed;
      const targetTemp = 22 + Math.sin(this.cycleTime) * 15; // oscillates 7°C .. 37°C
      this.temperature += (targetTemp - this.temperature) * Math.min(1, dt * 2.5);

      if (this.temperature >= 32) {
        this.condition = "High";
        this.warningText = "High Temp: Thread Loose!";
        this.expansionFactor = 1.28;
      } else if (this.temperature <= 12) {
        this.condition = "Low";
        this.warningText = "Low Temp: Thread Tight!";
        this.expansionFactor = 0.76;
      } else {
        this.condition = "Normal";
        this.warningText = "";
        this.expansionFactor = 1.0;
      }
    }

    getHudLabel() {
      return Math.round(this.temperature) + "°C (" + this.condition + ")";
    }
  }

  global.TemperatureSystem = TemperatureSystem;
})(window);
