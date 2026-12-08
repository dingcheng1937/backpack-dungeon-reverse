/* ============================================================
 * original_restore/ui/sound_fx.js —— 零依赖 WebAudio 合成音效器
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalUI = root.OriginalUI || {};
  root.OriginalUI.SoundFX = api.SoundFX;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class SoundFX {
    constructor() {
      this.muted = false;
      this.ctx = null;
      this._lastPlay = {};
    }

    _ensureCtx() {
      if (this.muted) return null;
      const AC = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return null;
      if (!this.ctx) {
        try {
          this.ctx = new AC();
        } catch {
          return null;
        }
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _tone(freq, dur, type, gainVal, slideTo, delay) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainVal || 0.08, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    play(name) {
      if (this.muted) return;
      const t = Date.now();
      if (this._lastPlay[name] && t - this._lastPlay[name] < 45) return;
      this._lastPlay[name] = t;

      switch (name) {
        case "trigger":
          this._tone(520, 0.07, "triangle", 0.06, 740);
          break;
        case "crit":
          this._tone(680, 0.09, "sawtooth", 0.07, 1180);
          this._tone(960, 0.11, "triangle", 0.06, 1480, 0.04);
          break;
        case "armor":
          this._tone(340, 0.08, "sine", 0.06, 460);
          break;
        case "heal":
          this._tone(480, 0.12, "sine", 0.06, 720);
          break;
        case "hit":
          this._tone(160, 0.11, "sawtooth", 0.08, 70);
          break;
        case "debuff":
          this._tone(260, 0.13, "square", 0.05, 130);
          break;
        case "buy":
          this._tone(560, 0.07, "triangle", 0.07, 840);
          this._tone(840, 0.08, "triangle", 0.06, 1040, 0.05);
          break;
        case "craft":
          this._tone(440, 0.08, "triangle", 0.07, 660);
          this._tone(660, 0.09, "triangle", 0.07, 880, 0.06);
          this._tone(880, 0.14, "sine", 0.07, 1180, 0.12);
          break;
        case "potion":
          this._tone(420, 0.1, "sine", 0.07, 780);
          this._tone(640, 0.12, "sine", 0.06, 980, 0.06);
          break;
        case "place":
          this._tone(300, 0.05, "triangle", 0.06, 420);
          break;
        case "error":
          this._tone(190, 0.12, "square", 0.05, 120);
          break;
        case "victory":
          this._tone(523, 0.1, "triangle", 0.08);
          this._tone(659, 0.1, "triangle", 0.08, null, 0.09);
          this._tone(784, 0.18, "triangle", 0.08, null, 0.18);
          break;
        case "defeat":
          this._tone(340, 0.15, "sawtooth", 0.06, 260);
          this._tone(240, 0.25, "sawtooth", 0.06, 140, 0.14);
          break;
        default:
          break;
      }
    }
  }

  return { SoundFX };
});
