/* ============================================================
 * mvp_prototype/core/rng.js —— 确定性种子伪随机数（Mulberry32）
 *
 * 零 DOM 依赖，支持按子域 fork() 分流（战利品 / 战斗暴击与免损互不污染），
 * 保证同种子下自动化回归与数值验证 100% 可复现。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpCore = root.MvpCore || {};
  root.MvpCore.RNG = api.RNG;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class RNG {
    constructor(seed) {
      this.seed = String(seed || "mvp-001");
      this.state = RNG.hashString(this.seed);
      this.initialState = this.state;
    }

    static hashString(str) {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }

    next() {
      this.state = (this.state + 0x6d2b79f5) >>> 0;
      let t = this.state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    nextInt(min, max) {
      return Math.floor(this.next() * (max - min + 1)) + min;
    }

    chance(prob) {
      if (prob <= 0) return false;
      if (prob >= 1) return true;
      return this.next() < prob;
    }

    choice(arr) {
      if (!arr || !arr.length) return null;
      return arr[Math.floor(this.next() * arr.length)];
    }

    weighted(entries) {
      const total = entries.reduce((sum, e) => sum + (e.weight || 0), 0);
      if (total <= 0) return null;
      let roll = this.next() * total;
      for (const e of entries) {
        roll -= e.weight || 0;
        if (roll < 0) return e;
      }
      return entries[entries.length - 1];
    }

    fork(tag) {
      return new RNG(`${this.seed}::${tag}`);
    }
  }

  return { RNG };
});
