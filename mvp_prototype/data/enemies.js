/* ============================================================
 * mvp_prototype/data/enemies.js —— 三阶段敌方模板与波次组合配置（纯数据）
 *
 * 所有敌人行动均显式拆分为三阶段：
 *   - idle     : 极短节奏间隔（便于视觉区分轮次）
 *   - windup   : 显式抬手读条与意图提示（部分重击/干扰技可被打断）
 *   - active   : 执行判定瞬间与轨迹/受击演出窗
 *   - recovery : 收招喘息阶段（安全输出窗口）
 *
 * 扩展字段说明：
 *   - weaknessTags: 目标弱点标签（匹配武器 tags 时由 RuleHooks 触发额外破局/增伤）
 *   - disruptPlayerWindup: 命中时可打断玩家正在抬手读条的手槽（实测读条中断反馈）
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
      maxHp: 56,
      armor: 1,
      idleGap: 0.55,
      weaknessTags: ["melee"],
      intents: [
        {
          type: "attack",
          label: "锈刃劈砍",
          damage: 9,
          timing: { windup: 1.75, active: 0.25, recovery: 1.35 },
          interruptible: false,
        },
        {
          type: "attack",
          label: "突进斜斩",
          damage: 12,
          timing: { windup: 2.05, active: 0.25, recovery: 1.45 },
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
      maxHp: 48,
      armor: 0,
      idleGap: 0.50,
      weaknessTags: ["electric", "ranged"],
      intents: [
        {
          type: "attack",
          label: "裂伤射线",
          damage: 8,
          status: { id: "bleed", duration: 4.5, stacks: 1 },
          timing: { windup: 1.65, active: 0.24, recovery: 1.30 },
          interruptible: false,
        },
        {
          type: "disrupt_attack",
          label: "干扰脉冲(断读条)",
          damage: 10,
          disruptPlayerWindup: true,
          timing: { windup: 2.40, active: 0.26, recovery: 1.55 },
          interruptible: true,
          stunOnInterrupt: 2.2,
        },
      ],
    },
    scrap_guard: {
      id: "scrap_guard",
      name: "铁皮盾卫",
      short: "盾卫",
      color: "#60a5fa",
      accent: "#93c5fd",
      maxHp: 82,
      armor: 3,
      idleGap: 0.60,
      weaknessTags: ["heavy"],
      intents: [
        {
          type: "shield",
          label: "架起铁盾",
          shield: 18,
          timing: { windup: 1.60, active: 0.24, recovery: 1.30 },
          interruptible: false,
        },
        {
          type: "attack",
          label: "重盾冲撞",
          damage: 13,
          timing: { windup: 2.10, active: 0.28, recovery: 1.50 },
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
      maxHp: 96,
      armor: 2,
      idleGap: 0.65,
      weaknessTags: ["interrupt"],
      intents: [
        {
          type: "attack",
          label: "重锤横扫",
          damage: 12,
          timing: { windup: 2.00, active: 0.28, recovery: 1.50 },
          interruptible: false,
        },
        {
          type: "charge_attack",
          label: "蓄力粉碎(可打断)",
          damage: 28,
          disruptPlayerWindup: true,
          timing: { windup: 3.30, active: 0.34, recovery: 1.90 },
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
      maxHp: 135,
      armor: 3,
      idleGap: 0.55,
      weaknessTags: ["interrupt", "electric"],
      intents: [
        {
          type: "attack",
          label: "压制斩击",
          damage: 14,
          status: { id: "vulnerable", duration: 3.5 },
          timing: { windup: 1.95, active: 0.28, recovery: 1.45 },
          interruptible: false,
        },
        {
          type: "shield",
          label: "暗甲护体",
          shield: 22,
          timing: { windup: 1.60, active: 0.24, recovery: 1.25 },
          interruptible: false,
        },
        {
          type: "charge_attack",
          label: "裂地重压(可打断)",
          damage: 32,
          disruptPlayerWindup: true,
          timing: { windup: 3.60, active: 0.36, recovery: 2.00 },
          interruptible: true,
          stunOnInterrupt: 3.0,
        },
      ],
    },
  };

  // 波次组合（按 wave 循环递增，也可在调试面板一键切换）
  const ENCOUNTERS = [
    {
      id: "enc_1_duet",
      name: "第 1 波 · 杂兵与干扰机",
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

  const ENCOUNTER_SCALING = {
    hpPerLoop: 0.25,
    damagePerLoop: 0.15,
  };

  return { ENEMIES, ENCOUNTERS, ENCOUNTER_SCALING };
});
