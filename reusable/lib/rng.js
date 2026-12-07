/* ============================================================
 * rng.js —— 确定性种子随机（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   同样的种子 → 永远同样的随机序列。Roguelike 的"同一局重开一模一样"、
 *   回放、联机同步、测试可复现，全靠它。别用 Math.random()。
 *
 * 来源：背包地牢 reverse_fmt/containerResize-D1RrDUGu.js:102171 SeededRandom
 *       算法：字符串哈希 + Mulberry32
 * 提炼改动：仅改命名空间，算法逐行照搬（保持与原游戏数值一致）。
 *
 * 用法：
 *   const r = new RNG("nvCNzRiF");  // 种子可以是任意字符串
 *   r.next(); r.nextInt(1,6); r.chance(0.3); r.choice(a); r.shuffle(a); r.sample(a,3);
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.RNGKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class RNG {
    constructor(seed) {
      this.seed = String(seed);
      this.state = this.hashString(this.seed);
      this.initialState = this.state;
    }
    // 字符串 → 32 位整数种子（djb2 变体，游戏原样）
    hashString(str) {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash;
      }
      return Math.abs(hash);
    }
    // Mulberry32：state 前进一个数，返回 [0,1)
    next() {
      this.state += 1831565813;
      let t = this.state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    nextInt(min, max) { return Math.floor(this.next() * (max - min + 1)) + min; }
    nextFloat(min, max) { return this.next() * (max - min) + min; }
    chance(p) { return this.next() < p; }
    choice(arr) { return arr[Math.floor(this.next() * arr.length)]; }
    shuffle(arr) {
      const out = [...arr];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(this.next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    }
    sample(arr, n) { return this.shuffle(arr).slice(0, Math.min(n, arr.length)); }
    // 从带权数组抽一个：items=[{id, weight}]
    weighted(items) {
      const total = items.reduce((s, it) => s + (it.weight || 0), 0);
      if (total <= 0) return null;
      let roll = this.next() * total;
      for (const it of items) { roll -= (it.weight || 0); if (roll < 0) return it; }
      return items[items.length - 1];
    }
    reset() { this.state = this.initialState; return this; }
    // 派生子流：不同用途（商店/敌人/掉落）各用一条流，互不干扰
    fork(tag) { return new RNG(`${this.seed}::${tag}`); }
  }

  // 无状态版本：给定 seed + 序号就能算出第 n 个随机数，不怕别人插队消耗
  function at(seed, n) {
    const r = new RNG(seed);
    for (let i = 0; i < n; i++) r.next();
    return r.next();
  }

  return { RNG, at };
});
