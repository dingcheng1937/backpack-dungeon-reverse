/* ============================================================
 * mvp_prototype/ui/sfx.js —— 零依赖 WebAudio 战术合成音效引擎
 *
 * 职责：
 *   - 使用浏览器原生 Web Audio API 实时合成轻量战术提示音，无需任何外部音频文件
 *   - 重点强化可打断蓄力警报、打断成功爆裂、读条被打断警示与瞬发应急听觉反馈
 *   - 支持一键静音，无 AudioContext 环境安全空跑
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpUI = root.MvpUI || {};
  root.MvpUI.Sfx = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class SoundSynth {
    constructor() {
      this.muted = false;
      this.ctx = null;
    }

    _ensureContext() {
      if (this.muted) return null;
      if (typeof window === "undefined") return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) {
        try {
          this.ctx = new AC();
        } catch (_e) {
          return null;
        }
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      return this.muted;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _tone(freqStart, freqEnd, dur, type, gainVal, delay) {
      const ctx = this._ensureContext();
      if (!ctx) return;
      const t0 = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainVal || 0.08, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    // 敌方进入可打断蓄力：醒目双音警报
    playChargeAlert() {
      this._tone(660, 880, 0.11, "triangle", 0.09, 0);
      this._tone(880, 1180, 0.14, "triangle", 0.09, 0.12);
    }

    // 成功打断敌方蓄力：低频冲击 + 高频金光和弦
    playInterruptSuccess() {
      this._tone(180, 58, 0.22, "sawtooth", 0.11, 0);
      this._tone(523, 1046, 0.16, "triangle", 0.09, 0.03);
      this._tone(784, 1568, 0.20, "sine", 0.08, 0.09);
    }

    // 玩家读条被打断：下降失真警示
    playPlayerInterrupted() {
      this._tone(340, 110, 0.24, "sawtooth", 0.09, 0);
      this._tone(220, 85, 0.20, "square", 0.06, 0.08);
    }

    // 瞬发应急消耗品：清脆上扬脉冲
    playInstantUse() {
      this._tone(480, 980, 0.13, "sine", 0.08, 0);
      this._tone(720, 1320, 0.12, "triangle", 0.06, 0.06);
    }

    // 普通命中与暴击
    playHit(crit) {
      if (crit) {
        this._tone(240, 90, 0.14, "sawtooth", 0.09, 0);
        this._tone(880, 1320, 0.12, "triangle", 0.07, 0.02);
      } else {
        this._tone(210, 95, 0.09, "triangle", 0.06, 0);
      }
    }

    // 击碎护盾
    playShieldBreak() {
      this._tone(960, 260, 0.18, "sawtooth", 0.08, 0);
      this._tone(640, 180, 0.16, "square", 0.05, 0.05);
    }

    // 拼装改造 / 据点升级
    playCraftUpgrade() {
      this._tone(440, 554, 0.10, "triangle", 0.07, 0);
      this._tone(554, 659, 0.10, "triangle", 0.07, 0.09);
      this._tone(659, 880, 0.18, "sine", 0.08, 0.18);
    }
  }

  return { SoundSynth };
});
