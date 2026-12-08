/* ============================================================
 * extraction_mvp/ui/sound_fx.js —— 零依赖 WebAudio 合成音效器
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionUI = root.ExtractionUI || {};
  root.ExtractionUI.SoundFX = api.SoundFX;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class SoundFX {
    constructor() {
      this.muted = false;
      this.ctx = null;
    }

    _ensureCtx() {
      if (this.muted || typeof window === "undefined") return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) {
        try { this.ctx = new AC(); } catch (e) { return null; }
      }
      if (this.ctx.state === "suspended") {
        try { this.ctx.resume(); } catch (e) {}
      }
      return this.ctx;
    }

    _tone(freq, dur, type, vol, slideTo) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
      gain.gain.setValueAtTime(vol || 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    play(kind) {
      if (this.muted) return;
      switch (kind) {
        case "place": this._tone(360, 0.08, "triangle", 0.07, 460); break;
        case "rotate": this._tone(520, 0.06, "sine", 0.05, 620); break;
        case "error": this._tone(180, 0.14, "sawtooth", 0.07, 110); break;
        case "craft":
          this._tone(440, 0.09, "triangle", 0.09, 660);
          setTimeout(() => this._tone(660, 0.14, "sine", 0.09, 880), 80);
          break;
        case "salvage":
          this._tone(310, 0.10, "square", 0.06, 190);
          setTimeout(() => this._tone(420, 0.10, "triangle", 0.06, 500), 90);
          break;
        case "recipe":
          this._tone(523, 0.11, "sine", 0.09);
          setTimeout(() => this._tone(659, 0.11, "sine", 0.09), 95);
          setTimeout(() => this._tone(784, 0.20, "triangle", 0.10), 190);
          break;
        case "tech":
          this._tone(392, 0.12, "triangle", 0.09);
          setTimeout(() => this._tone(587, 0.16, "triangle", 0.10), 110);
          break;
        case "hit": this._tone(240, 0.07, "square", 0.05, 140); break;
        case "crit": this._tone(540, 0.11, "sawtooth", 0.07, 320); break;
        case "heal": this._tone(480, 0.15, "sine", 0.07, 720); break;
        case "extract":
          this._tone(440, 0.12, "triangle", 0.09);
          setTimeout(() => this._tone(554, 0.12, "triangle", 0.09), 110);
          setTimeout(() => this._tone(659, 0.24, "sine", 0.10), 220);
          break;
        case "retreat":
          this._tone(420, 0.12, "sawtooth", 0.07, 220);
          break;
        default: this._tone(330, 0.06, "sine", 0.04); break;
      }
    }
  }

  return { SoundFX };
});
