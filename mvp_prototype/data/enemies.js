/* ============================================================
 * mvp_prototype/data/enemies.js —— 三阶段敌方单位与按深度分层随机遇敌池（纯数据）
 *
 * 遇敌与难度保证：
 *   - 按深度 1 / 2 / 3 / 4+ 从对应加权随机池抽取敌群（确定性种子可复现）
 *   - 逐层缩放直接按 (depth - 1) 单调线性递增，杜绝深层难度倒挂
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.ENEMIES = api.ENEMIES;
  root.MvpData.ENCOUNTER_POOLS = api.ENCOUNTER_POOLS;
  root.MvpData.ENCOUNTERS = api.ENCOUNTERS;
  root.MvpData.ENCOUNTER_SCALING = api.ENCOUNTER_SCALING;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const ENEMIES = {
    scavenger: {
      id: "scavenger",
      name: "清道夫杂兵",
      short: "清道夫",
      color: "#94a3b8",
      accent: "#ef4444",
      maxHp: 68,
      armor: 1,
      idleGap: 0.55,
      weaknessTags: ["melee"],
      intents: [
        {
          type: "attack",
          label: "锈刃劈砍",
          damage: 9,
          timing: { windup: 1.85, active: 0.25, recovery: 1.35 },
          interruptible: false,
        },
        {
          type: "attack",
          label: "突进斜斩",
          damage: 12,
          timing: { windup: 2.10, active: 0.25, recovery: 1.45 },
          interruptible: false,
        },
      ],
    },
    arc_drone: {
      id: "arc_drone",
      name: "电弧干扰机",
      short: "干扰机",
      color: "#38bdf8",
      accent: "#facc15",
      maxHp: 62,
      armor: 0,
      idleGap: 0.85,
      weaknessTags: ["electric"],
      intents: [
        {
          type: "disrupt_attack",
          label: "干扰脉冲",
          damage: 10,
          disruptPlayerWindup: true,
          timing: { windup: 2.65, active: 0.26, recovery: 1.55 },
          interruptible: true,
          stunOnInterrupt: 2.4,
        },
        {
          type: "attack",
          label: "裂伤射线",
          damage: 9,
          status: { id: "bleed", duration: 4.5, stacks: 1 },
          timing: { windup: 1.75, active: 0.24, recovery: 1.35 },
          interruptible: false,
        },
      ],
    },
    scrap_guard: {
      id: "scrap_guard",
      name: "铁皮盾卫",
      short: "盾卫",
      color: "#60a5fa",
      accent: "#93c5fd",
      maxHp: 92,
      armor: 3,
      idleGap: 0.60,
      weaknessTags: ["heavy"],
      intents: [
        {
          type: "shield",
          label: "架起铁盾",
          shield: 22,
          timing: { windup: 1.60, active: 0.24, recovery: 1.30 },
          interruptible: false,
        },
        {
          type: "attack",
          label: "重盾冲撞",
          damage: 16,
          timing: { windup: 2.05, active: 0.28, recovery: 1.45 },
          interruptible: false,
        },
      ],
    },
    heavy_crusher: {
      id: "heavy_crusher",
      name: "蓄力重锤手",
      short: "重锤手",
      color: "#fb923c",
      accent: "#f97316",
      maxHp: 112,
      armor: 2,
      idleGap: 0.65,
      weaknessTags: ["interrupt"],
      intents: [
        {
          type: "attack",
          label: "重锤横扫",
          damage: 16,
          timing: { windup: 1.95, active: 0.28, recovery: 1.45 },
          interruptible: false,
        },
        {
          type: "charge_attack",
          label: "蓄力粉碎",
          damage: 34,
          disruptPlayerWindup: true,
          timing: { windup: 3.25, active: 0.34, recovery: 1.85 },
          interruptible: true,
          stunOnInterrupt: 2.8,
        },
      ],
    },
    abyss_warden: {
      id: "abyss_warden",
      name: "深渊督军",
      short: "督军",
      color: "#c084fc",
      accent: "#f43f5e",
      maxHp: 148,
      armor: 3,
      idleGap: 0.55,
      weaknessTags: ["interrupt", "electric"],
      intents: [
        {
          type: "attack",
          label: "压制斩击",
          damage: 17,
          status: { id: "vulnerable", duration: 3.5 },
          timing: { windup: 1.90, active: 0.28, recovery: 1.40 },
          interruptible: false,
        },
        {
          type: "shield",
          label: "暗甲护体",
          shield: 26,
          timing: { windup: 1.55, active: 0.24, recovery: 1.25 },
          interruptible: false,
        },
        {
          type: "charge_attack",
          label: "裂地重压",
          damage: 38,
          disruptPlayerWindup: true,
          timing: { windup: 3.45, active: 0.36, recovery: 1.95 },
          interruptible: true,
          stunOnInterrupt: 3.0,
        },
      ],
    },
  };

  // 按深度分档的加权随机遇敌池（深度 4 及以上共享深渊高压池，并叠加逐层缩放）
  const ENCOUNTER_POOLS = {
    1: [
      { id: "d1_scav_drone", name: "浅层遇敌 · 杂兵与干扰机", enemies: ["scavenger", "arc_drone"], weight: 50 },
      { id: "d1_scav_pair", name: "浅层遇敌 · 双清道夫巡逻", enemies: ["scavenger", "scavenger"], weight: 30 },
      { id: "d1_scav_guard", name: "浅层遇敌 · 杂兵与铁盾卫", enemies: ["scavenger", "scrap_guard"], weight: 20 },
    ],
    2: [
      { id: "d2_scav_guard", name: "中浅层遇敌 · 杂兵与铁盾卫", enemies: ["scavenger", "scrap_guard"], weight: 45 },
      { id: "d2_drone_guard", name: "中浅层遇敌 · 干扰机与盾卫", enemies: ["arc_drone", "scrap_guard"], weight: 35 },
      { id: "d2_scav_crusher", name: "中浅层遇敌 · 杂兵与重锤手", enemies: ["scavenger", "heavy_crusher"], weight: 20 },
    ],
    3: [
      { id: "d3_drone_crusher", name: "深层遇敌 · 干扰机与重锤手", enemies: ["arc_drone", "heavy_crusher"], weight: 45 },
      { id: "d3_guard_crusher", name: "深层遇敌 · 铁盾卫与重锤手", enemies: ["scrap_guard", "heavy_crusher"], weight: 35 },
      { id: "d3_trio", name: "深层遇敌 · 三人混编小队", enemies: ["scavenger", "arc_drone", "scrap_guard"], weight: 20 },
    ],
    4: [
      { id: "d4_warden_drone", name: "高压遇敌 · 深渊督军与干扰机", enemies: ["abyss_warden", "arc_drone"], weight: 45 },
      { id: "d4_warden_guard", name: "高压遇敌 · 深渊督军与盾卫", enemies: ["abyss_warden", "scrap_guard"], weight: 35 },
      { id: "d4_double_crusher", name: "高压遇敌 · 双蓄力重锤手", enemies: ["heavy_crusher", "heavy_crusher"], weight: 20 },
    ],
  };

  // 供调试选择器与定向单元测试使用的完整预设列表
  const ENCOUNTERS = [
    ...ENCOUNTER_POOLS[1],
    ...ENCOUNTER_POOLS[2],
    ...ENCOUNTER_POOLS[3],
    ...ENCOUNTER_POOLS[4],
    {
      id: "enc_debug_single",
      name: "单敌验证 · 蓄力重锤手",
      enemies: ["heavy_crusher"],
      debugOnly: true,
    },
    {
      id: "enc_debug_disrupt",
      name: "单敌验证 · 电弧干扰机(测读条打断)",
      enemies: ["arc_drone"],
      debugOnly: true,
    },
  ];

  // 单调线性逐层缩放：深度每 +1，血量 +22%、伤害 +14%
  const ENCOUNTER_SCALING = {
    hpPerDepth: 0.22,
    damagePerDepth: 0.14,
  };

  return { ENEMIES, ENCOUNTER_POOLS, ENCOUNTERS, ENCOUNTER_SCALING };
});
