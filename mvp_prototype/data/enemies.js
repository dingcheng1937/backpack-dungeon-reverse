/* ============================================================
 * mvp_prototype/data/enemies.js —— 敌方模板与波次组合配置（纯数据）
 *
 * 支持单敌与多敌站阵，每个敌人按 intents 列表循环执行意图：
 *   - attack: 普通攻击（可附带状态）
 *   - shield: 举盾获取护盾
 *   - charge_attack: 蓄力重击（含 chargeDuration 与 interruptible，可被打断并眩晕）
 *
 * 扩展字段说明：
 *   - weaknessTags / ruleTraits: 预留给《潜渊暗界》规则破局与目标弱点判定
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.ENEMIES = api.ENEMIES;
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
      maxHp: 46,
      armor: 1,
      attackInterval: 1.95,
      weaknessTags: ["melee"],
      intents: [
        { type: "attack", label: "锈刃劈砍", damage: 8 },
        { type: "attack", label: "急促连刺", damage: 10 },
      ],
    },
    arc_drone: {
      id: "arc_drone",
      name: "电弧干扰机",
      short: "干扰机",
      color: "#38bdf8",
      accent: "#facc15",
      maxHp: 38,
      armor: 0,
      attackInterval: 1.65,
      weaknessTags: ["electric", "ranged"],
      intents: [
        {
          type: "attack",
          label: "裂伤射线",
          damage: 7,
          status: { id: "bleed", duration: 4.0, stacks: 1 },
        },
        { type: "attack", label: "高压脉冲", damage: 9 },
      ],
    },
    scrap_guard: {
      id: "scrap_guard",
      name: "铁皮盾卫",
      short: "盾卫",
      color: "#60a5fa",
      accent: "#93c5fd",
      maxHp: 68,
      armor: 3,
      attackInterval: 2.35,
      weaknessTags: ["heavy"],
      intents: [
        { type: "shield", label: "架起铁盾", shield: 14 },
        { type: "attack", label: "盾牌撞击", damage: 10 },
      ],
    },
    heavy_crusher: {
      id: "heavy_crusher",
      name: "蓄力重锤手",
      short: "重锤手",
      color: "#fb923c",
      accent: "#f97316",
      maxHp: 80,
      armor: 2,
      attackInterval: 2.35,
      weaknessTags: ["interrupt"],
      intents: [
        { type: "attack", label: "重锤横扫", damage: 11 },
        {
          type: "charge_attack",
          label: "蓄力粉碎",
          damage: 25,
          chargeDuration: 2.6,
          interruptible: true,
          stunOnInterrupt: 2.2,
        },
      ],
    },
    abyss_warden: {
      id: "abyss_warden",
      name: "深渊督军",
      short: "督军",
      color: "#c084fc",
      accent: "#f43f5e",
      maxHp: 112,
      armor: 3,
      attackInterval: 2.1,
      weaknessTags: ["interrupt", "electric"],
      intents: [
        {
          type: "attack",
          label: "压制斩击",
          damage: 13,
          status: { id: "vulnerable", duration: 3.0 },
        },
        { type: "shield", label: "暗甲护体", shield: 18 },
        {
          type: "charge_attack",
          label: "裂地重压",
          damage: 28,
          chargeDuration: 2.8,
          interruptible: true,
          stunOnInterrupt: 2.5,
        },
      ],
    },
  };

  // 波次组合（按 wave 循环递增，也供调试面板一键切换测试）
  const ENCOUNTERS = [
    {
      id: "enc_1_duet",
      name: "第 1 波 · 双敌试探",
      enemies: ["scavenger", "arc_drone"],
    },
    {
      id: "enc_2_shield_crusher",
      name: "第 2 波 · 盾卫与蓄力重锤",
      enemies: ["scrap_guard", "heavy_crusher"],
    },
    {
      id: "enc_3_squad",
      name: "第 3 波 · 三敌混编压迫",
      enemies: ["scavenger", "heavy_crusher", "arc_drone"],
    },
    {
      id: "enc_4_elite",
      name: "第 4 波 · 深渊督军小队",
      enemies: ["abyss_warden", "arc_drone"],
    },
    {
      id: "enc_debug_single",
      name: "单敌调试 · 蓄力重锤手",
      enemies: ["heavy_crusher"],
      debugOnly: true,
    },
  ];

  // 超过预设波次后的无尽递增系数（方便持续数值压测）
  const ENCOUNTER_SCALING = {
    hpPerLoop: 0.25,
    damagePerLoop: 0.15,
  };

  return { ENEMIES, ENCOUNTERS, ENCOUNTER_SCALING };
});
