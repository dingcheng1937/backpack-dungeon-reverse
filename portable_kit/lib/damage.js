/* ============================================================
 * damage.js —— 数值结算：状态容器 + 伤害管线（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   RPG 里"最终伤害 = (基础 + 加成) × 各种倍率 - 减伤"这件事，
 *   每个项目都要写一遍。这里把它做成纯函数管线：加成归加成、乘区归乘区，
 *   想加新乘区只往 multipliers 里塞一项，不动结算代码。
 *
 * 来源：背包地牢 BattleManager 开战时合并倍率（index:73094 起）、
 *       buff 拓扑 → buffPackages、本项目 battle.js DamagePipeline 提炼
 * 提炼改动：去掉 Unit/阵营耦合，只接受普通对象；乘区支持 0 倍率（免疫），
 *           默认 buff 规则同时兼容 ShapeKit 的 diamondBuff/circleBuff 与简写。
 *
 * 用法：
 *   const dp = new DamagePipeline({ ascension: 1.2, challenge: 1.5 });
 *   dp.compute(10, { flatBonus: 5, armor: 3, crit: true, critDamage: 200 });
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.DamageKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  // ---------- 状态容器：buff/资源统一存取 ----------
  class StatusHolder {
    constructor() { this.map = new Map(); }
    add(type, value) { this.map.set(type, (this.map.get(type) || 0) + value); return this; }
    set(type, value) { this.map.set(type, value); return this; }
    remove(type, value) {
      const next = Math.max(0, (this.map.get(type) || 0) - value);
      if (next === 0) this.map.delete(type); else this.map.set(type, next);
      return this;
    }
    get(type) { return this.map.get(type) || 0; }
    canAfford(cost) { return Object.entries(cost).every(([k, v]) => this.get(k) >= v); }
    consume(cost) {
      if (!this.canAfford(cost)) return false;
      for (const [k, v] of Object.entries(cost)) this.remove(k, v);
      return true;
    }
    snapshot() { return Object.fromEntries(this.map); }
    restore(s) { this.map = new Map(Object.entries(s || {})); return this; }
  }

  // ---------- 伤害管线 ----------
  class DamagePipeline {
    constructor(multipliers) {
      this.multipliers = { ...(multipliers || {}) };
    }
    setMultiplier(name, value) { this.multipliers[name] = value; return this; }
    get totalMultiplier() {
      // 使用 ?? 1 而不是 || 1，确保 0 倍率（免疫/归零）不会被静默当成 1
      return Object.values(this.multipliers).reduce((a, b) => a * (b ?? 1), 1);
    }
    // 纯计算，不修改任何对象。返回拆解明细，方便 UI 显示"这 24 点怎么来的"
    compute(base, opts) {
      const o = opts || {};
      const flat = (o.flatBonus || 0);
      const crit = o.crit ? ((o.critDamage ?? 200) / 100) : 1;
      const multiply = this.totalMultiplier;
      const raw = (base + flat) * crit * multiply;
      const armor = o.armor || 0;
      // 加 1e-9 消除浮点误差：1.2×1.5 这类连乘会得 1.79999999999，
      // 导致 37.5 变成 37.49999 被 round 成 37。这是真实会错的边界值。
      const amount = Math.max(0, Math.round(raw - armor + 1e-9));
      return {
        amount,
        blocked: Math.min(armor, Math.max(0, Math.round(raw + 1e-9))),
        breakdown: {
          base, flat, critMultiplier: crit, totalMultiplier: multiply, armor,
          formula: `(${base}+${flat}) × ${crit.toFixed(2)}(暴击) × ${multiply.toFixed(2)}(乘区) - ${armor}(护甲) = ${amount}`,
        },
      };
    }
  }

  // ---------- buff 包合成：拓扑 → 可消费的效果对象 ----------
  // links = { targetUid: { star: 2, diamondBuff: 1 } }
  // map  = { star: p => ({strength: p*1, critDamageBonus: p*25}), ... }
  function buildBuffPackages(links, map) {
    const rules = map || {
      star: (n) => ({ strength: n, critDamageBonus: n * 25 }),
      diamond: (n) => ({ critChance: n * 5 }),
      diamondBuff: (n) => ({ critChance: n * 5 }),
      circleBuff: (n) => ({ mana: n }),
      circle: (n) => ({ mana: n }),
    };
    const out = {};
    for (const [uid, counts] of Object.entries(links || {})) {
      out[uid] = {};
      for (const [type, n] of Object.entries(counts)) {
        const add = rules[type]?.(n) || {};
        for (const [k, v] of Object.entries(add)) out[uid][k] = (out[uid][k] || 0) + v;
      }
    }
    return out;
  }

  return { StatusHolder, DamagePipeline, buildBuffPackages };
});
