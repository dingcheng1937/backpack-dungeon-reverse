/* ============================================================
 * mvp_prototype/data/config.js —— 全局基础数值与初始预设配置
 *
 * 纯数据配置表（零逻辑、零 DOM），可直接替换为独立 JSON。
 * 后续演进《潜渊暗界》时，可在此扩展理智/感知基础阈值与清零规则。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.CONFIG = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  return {
    version: "1.0.0",
    defaultSeed: "mvp-001",

    // 二维网格背包尺寸
    backpack: {
      cols: 6,
      rows: 5,
    },

    // 玩家基础属性
    player: {
      name: "探索者",
      maxHp: 100,
      baseArmor: 0,
      maxEnergy: 3,
      startEnergy: 1.5,
      energyPerSec: 0.28,
      energyOnHit: 0.22,
      // 预留《潜渊暗界》感知/理智扩展位（MVP 阶段默认不启用压制）
      perception: {
        enabled: false,
        maxSanity: 100,
        startSanity: 100,
      },
    },

    // 所有武器损坏/无武器时的兜底攻击配置
    fallbackAttack: {
      id: "bare_hands",
      name: "空手搏击",
      damage: 5,
      attackInterval: 1.45,
      critChance: 0.05,
      critMultiplier: 1.5,
      armorPen: 0,
    },

    // 战斗状态定义（由 combat.js 读取，不写死倍率）
    statuses: {
      vulnerable: {
        id: "vulnerable",
        name: "破防",
        short: "破防",
        color: "#f97316",
        incomingDamageMult: 1.35,
      },
      bleed: {
        id: "bleed",
        name: "流血",
        short: "流血",
        color: "#ef4444",
        damagePerSecPerStack: 2.5,
      },
      stun: {
        id: "stun",
        name: "眩晕",
        short: "晕眩",
        color: "#eab308",
        blocksAction: true,
      },
      haste: {
        id: "haste",
        name: "亢奋",
        short: "亢奋",
        color: "#22d3ee",
        attackSpeedBonus: 0.30,
      },
      guard_dr: {
        id: "guard_dr",
        name: "格挡姿态",
        short: "减伤",
        color: "#38bdf8",
        incomingDamageMult: 0.65,
      },
      overdrive: {
        id: "overdrive",
        name: "超载",
        short: "超载",
        color: "#c084fc",
        attackSpeedBonus: 0.25,
        outgoingDamageMult: 1.35,
        extraDurabilityCost: 1,
      },
    },

    // 开局起始配置（进界面即可直接体验：已有邻接加成 + 可立刻合成新武器）
    starterLoadout: {
      backpack: [
        { itemId: "makeshift_shiv", x: 0, y: 0, rot: 0 },
        { itemId: "whetstone_pad", x: 1, y: 0, rot: 0 },
        { itemId: "bandage_pack", x: 0, y: 2, rot: 0 },
      ],
      stash: ["steel_pipe", "scrap_metal", "spring_core", "power_cell"],
    },

    // 战斗胜利战利品数量与权重表
    reward: {
      dropCount: 3,
      healBetweenWaves: 14,
      pool: [
        { itemId: "scrap_metal", weight: 20 },
        { itemId: "steel_pipe", weight: 16 },
        { itemId: "spring_core", weight: 14 },
        { itemId: "power_cell", weight: 14 },
        { itemId: "herb_bundle", weight: 13 },
        { itemId: "chem_vial", weight: 13 },
        { itemId: "blueprint_blade", weight: 8 },
        { itemId: "bandage_pack", weight: 9 },
        { itemId: "stim_ampoule", weight: 8 },
        { itemId: "emp_grenade", weight: 7 },
        { itemId: "repair_kit", weight: 10 },
        { itemId: "whetstone_pad", weight: 7 },
        { itemId: "capacitor_coil", weight: 6 },
        { itemId: "stabilizer_brace", weight: 6 },
      ],
    },

    // 调试面板快捷预设
    debugPresets: {
      materialsPack: [
        "scrap_metal",
        "scrap_metal",
        "steel_pipe",
        "spring_core",
        "power_cell",
        "herb_bundle",
        "chem_vial",
        "blueprint_blade",
      ],
      tacticalPack: [
        "bandage_pack",
        "stim_ampoule",
        "emp_grenade",
        "repair_kit",
        "capacitor_coil",
        "stabilizer_brace",
      ],
    },

    // 单局失败重置策略（默认清零带 wipe_on_fail 标记的物品，保留 keep_on_fail 物品）
    runEndPolicy: {
      wipeBackpackOnDefeat: true,
      wipeStashOnDefeat: true,
    },
  };
});
