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

  // ---------- 通用状态元数据（正/负面分类、中文名、DOT/HOT 标记） ----------
  const STATUS_META = {
    armor:         { id: "armor",         name: "护甲",     polarity: "positive", color: "#58a6ff" },
    strength:      { id: "strength",      name: "力量",     polarity: "positive", color: "#f97316" },
    mana:          { id: "mana",          name: "魔力",     polarity: "positive", color: "#a855f7" },
    regen:         { id: "regen",         name: "再生",     polarity: "positive", color: "#22c55e", isHot: true },
    regeneration:  { id: "regeneration",  name: "再生",     polarity: "positive", color: "#22c55e", isHot: true },
    thorns:        { id: "thorns",        name: "荆棘",     polarity: "positive", color: "#84cc16" },
    dodge:         { id: "dodge",         name: "闪避",     polarity: "positive", color: "#38bdf8" },
    dodge_boost:   { id: "dodge_boost",   name: "闪避提升", polarity: "positive", color: "#38bdf8" },
    haste:         { id: "haste",         name: "急速",     polarity: "positive", color: "#22d3ee" },
    frenzy:        { id: "frenzy",        name: "狂热",     polarity: "positive", color: "#fbbf24" },
    vitality:      { id: "vitality",      name: "活力",     polarity: "positive", color: "#34d399" },
    shelter:       { id: "shelter",       name: "庇护",     polarity: "positive", color: "#93c5fd" },
    ethereal:      { id: "ethereal",      name: "虚无",     polarity: "positive", color: "#e879f9" },
    invincible:    { id: "invincible",    name: "无敌",     polarity: "positive", color: "#fef08a" },
    berserk:       { id: "berserk",       name: "狂暴",     polarity: "positive", color: "#fb7185" },
    luck:          { id: "luck",          name: "幸运",     polarity: "positive", color: "#facc15" },
    poison:        { id: "poison",        name: "中毒",     polarity: "negative", color: "#4ade80", isDot: true },
    burn:          { id: "burn",          name: "灼烧",     polarity: "negative", color: "#fb923c", isDot: true },
    bleed:         { id: "bleed",         name: "流血",     polarity: "negative", color: "#ef4444", isDot: true },
    weak:          { id: "weak",          name: "虚弱",     polarity: "negative", color: "#94a3b8" },
    vulnerable:    { id: "vulnerable",    name: "易伤",     polarity: "negative", color: "#f43f5e" },
    freeze:        { id: "freeze",        name: "冰冻",     polarity: "negative", color: "#67e8f9" },
    frost:         { id: "frost",         name: "冰霜",     polarity: "negative", color: "#67e8f9" },
    slow:          { id: "slow",          name: "迟缓",     polarity: "negative", color: "#7dd3fc" },
    stun:          { id: "stun",          name: "眩晕",     polarity: "negative", color: "#eab308" },
    blind:         { id: "blind",         name: "致盲",     polarity: "negative", color: "#64748b" },
    no_heal:       { id: "no_heal",       name: "禁疗",     polarity: "negative", color: "#be123c" },
    corrosion:     { id: "corrosion",     name: "腐蚀",     polarity: "negative", color: "#a3e635" },
    fatigue:       { id: "fatigue",       name: "疲劳",     polarity: "negative", color: "#9ca3af" },
    trigger_block: { id: "trigger_block", name: "触发封锁", polarity: "negative", color: "#c084fc" },
  };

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
    // 纯计算，不修改任何对象。支持 damageType: "physical" | "magic" | "true"
    compute(base, opts) {
      const o = opts || {};
      const damageType = o.damageType || "physical";
      const flat = (o.flatBonus || 0);
      const crit = o.crit ? ((o.critDamage ?? 200) / 100) : 1;
      const extraMult = o.extraMultiplier ?? 1;
      const weakMult = o.attackerWeak > 0 ? (o.weakMultiplier ?? 0.7) : 1;
      const vulnMult = o.targetVulnerable > 0 ? 1.25 : 1;
      const resistMult = o.resistancePercent ? Math.max(0, 1 - o.resistancePercent / 100) : 1;
      const multiply = this.totalMultiplier * extraMult * weakMult * vulnMult * resistMult;
      let raw = (base + flat) * crit * multiply;
      if (o.damageCap != null && o.damageCap > 0) raw = Math.min(raw, o.damageCap);
      const armor = damageType === "physical" ? (o.armor || 0) : 0;
      // 加 1e-9 消除浮点误差：1.2×1.5 这类连乘会得 1.79999999999，
      // 导致 37.5 变成 37.49999 被 round 成 37。这是真实会错的边界值。
      const amount = Math.max(0, Math.round(raw - armor + 1e-9));
      return {
        amount,
        damageType,
        blocked: Math.min(armor, Math.max(0, Math.round(raw + 1e-9))),
        breakdown: {
          base, flat, critMultiplier: crit, totalMultiplier: multiply, armor, damageType,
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

  return { STATUS_META, StatusHolder, DamagePipeline, buildBuffPackages };
});
