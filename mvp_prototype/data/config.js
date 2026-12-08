/* ============================================================
 * mvp_prototype/data/config.js —— MVP 全局数值、节拍与探索闭环配置
 *
 * 纯数据配置表（零逻辑、零 DOM），聚焦战斗核心体验与
 * 「自动探索 → 分层随机遇敌 → 判断回城 → 据点提升」主循环。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.CONFIG = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  return {
    version: "3.0.0-mvp",
    defaultSeed: "mvp-core-001",

    // 二维网格背包尺寸（据点“战术背囊架 Lv2”可永久扩容至 6×6）
    backpack: {
      cols: 6,
      rows: 5,
      expandedRows: 6,
    },

    // 三大精简分类（零多余品类）
    categories: {
      combat: { id: "combat", name: "战斗装备", short: "战", color: "#f97316" },
      supply: { id: "supply", name: "补给战术", short: "补", color: "#22c55e" },
      material: { id: "material", name: "改造建材", short: "材", color: "#64748b" },
    },

    // 战斗三阶段节拍与操控手感参数
    combatPacing: {
      speedModes: [
        { id: "pause", scale: 0, label: "暂停 0x" },
        { id: "slow", scale: 0.35, label: "慢放 0.35x" },
        { id: "normal", scale: 1.0, label: "标准 1x" },
        { id: "fast", scale: 1.5, label: "加速 1.5x" },
      ],
      defaultSpeedId: "normal",
      autoSlowOnInterruptible: true,
      autoSlowScale: 0.35,
      smartInterruptOverride: true,
      hitStopSec: 0.065,
      interruptPenalty: {
        staggerRecovery: 0.75,
        skillCooldownRatio: 0.4,
        energyRefundRatio: 0.5,
      },
      manualCancel: {
        cancelRecovery: 0.15,
        refundCost: true,
      },
      minWindupSec: 0.25,
      minRecoverySec: 0.20,
    },

    // 自动探索与回城（搜打撤主循环）配置
    exploration: {
      stepSeconds: 0.80, // 探索条走一格所需秒数
      stepsPerEvent: 4, // 走满 4 格（3.2s）触发一次事件
      maxDisplayDepth: 10,
      // 基础事件权重：战斗 / 拾获物资点 / 空走廊
      eventWeights: { battle: 62, supply: 28, quiet: 10 },
      battleWeightPerDepth: 3.0, // 越深越容易遇敌
      supplyLootCount: 1, // 物资点基础件数（深度>=3额外+1）
      supplyCreditsBase: 14,
      supplyCreditsPerDepth: 4,
      lootCountPerTwoDepth: 1, // 每深入 2 层，战斗战利品 +1
      healOnReturn: "full", // 安全回城自动免费回满 HP，武器耐久需在据点维护
      warnHpRatio: 0.45, // 探索看板低血量预警阈值
      warnDurabilityRatio: 0.35, // 探索看板低耐久预警阈值
    },

    // 玩家基础战斗属性（聚焦 HP / 护盾 / 能量）
    player: {
      name: "探索者",
      maxHp: 110,
      baseArmor: 0,
      maxEnergy: 4,
      startEnergy: 2.0,
      energyPerSec: 0.24,
      energyOnHit: 0.20,
    },

    // 所有武器损毁或未持械时的空手兜底动作
    fallbackAttack: {
      id: "bare_hands",
      name: "空手搏击",
      icon: "✊",
      timing: { windup: 1.10, active: 0.22, recovery: 0.95 },
      combat: {
        damage: 6,
        critChance: 0.05,
        critMultiplier: 1.5,
        armorPen: 0,
      },
    },

    // 8 个高频实战战斗状态（全部真实参与战斗博弈）
    statuses: {
      vulnerable: {
        id: "vulnerable",
        name: "破防",
        short: "破防",
        color: "#f97316",
        isDebuff: true,
        incomingDamageMult: 1.35,
      },
      exposed: {
        id: "exposed",
        name: "破绽",
        short: "破绽",
        color: "#fb7185",
        isDebuff: true,
        incomingDamageMult: 1.25,
      },
      bleed: {
        id: "bleed",
        name: "流血",
        short: "流血",
        color: "#ef4444",
        isDebuff: true,
        damagePerSecPerStack: 2.2,
      },
      stun: {
        id: "stun",
        name: "眩晕",
        short: "晕眩",
        color: "#eab308",
        isDebuff: true,
        blocksAction: true,
      },
      haste: {
        id: "haste",
        name: "亢奋",
        short: "亢奋",
        color: "#22d3ee",
        isDebuff: false,
        windupReducePct: 0.20,
        recoveryReducePct: 0.20,
      },
      guard_dr: {
        id: "guard_dr",
        name: "格挡姿态",
        short: "减伤",
        color: "#38bdf8",
        isDebuff: false,
        incomingDamageMult: 0.62,
      },
      thorns_counter: {
        id: "thorns_counter",
        name: "防反电弧",
        short: "反震",
        color: "#60a5fa",
        isDebuff: false,
        counterDamage: 10,
        counterStatus: { id: "vulnerable", duration: 3.0 },
      },
      overdrive: {
        id: "overdrive",
        name: "超载",
        short: "超载",
        color: "#c084fc",
        isDebuff: false,
        windupReducePct: 0.25,
        outgoingDamageMult: 1.35,
        extraDurabilityCost: 1,
      },
    },

    // 白板开局：仓库为空、信用 15（迫使第 1 趟必须先出门搜刮再回城提升）
    starterLoadout: {
      credits: 15,
      backpack: [
        { itemId: "makeshift_shiv", x: 0, y: 0, rot: 0, slotHand: "left" },
        { itemId: "pipe_club", x: 1, y: 0, rot: 0, slotHand: "right" },
        { itemId: "scrap_shield", x: 2, y: 0, rot: 0 },
        { itemId: "bandage_pack", x: 4, y: 0, rot: 0 },
        { itemId: "electrolyte_drink", x: 4, y: 1, rot: 0 },
      ],
      stash: [],
    },

    // 战败后若仓库与背包一件武器都没有，免费补发的防软锁应急装
    emergencyStarterKit: [
      { itemId: "makeshift_shiv", x: 0, y: 0, rot: 0, slotHand: "left" },
      { itemId: "scrap_shield", x: 1, y: 0, rot: 0, slotHand: "right" },
    ],

    // 战斗胜利与探索战利品配置（深层稀有材料权重明显抬升）
    reward: {
      dropCount: 2,
      healBetweenWaves: 4,
      baseCredits: 22,
      creditsPerDepth: 12,
      pool: [
        // 改造与据点核心材料（主产出：驱动回城提升）
        { itemId: "scrap_metal", weight: 28, minDepth: 1, depthBonus: -2 },
        { itemId: "precision_kit", weight: 20, minDepth: 1, depthBonus: 4 },
        { itemId: "facility_alloy", weight: 18, minDepth: 1, depthBonus: 4 },
        { itemId: "blueprint_heavy", weight: 4, minDepth: 2, depthBonus: 5 },
        // 补给与战术续航（稀缺：避免地牢内无限永动）
        { itemId: "bandage_pack", weight: 7, minDepth: 1, depthBonus: 0 },
        { itemId: "electrolyte_drink", weight: 6, minDepth: 1, depthBonus: 0 },
        { itemId: "repair_kit", weight: 5, minDepth: 1, depthBonus: 1 },
        { itemId: "emp_grenade", weight: 7, minDepth: 1, depthBonus: 2 },
        // 背包空间联动贴片
        { itemId: "whetstone_pad", weight: 7, minDepth: 1, depthBonus: 2 },
        { itemId: "capacitor_coil", weight: 5, minDepth: 2, depthBonus: 3 },
      ],
    },

    // 调试面板快速注入预设（仅用于开发验证）
    debugPresets: {
      combatPack: [
        "hydraulic_blade",
        "reactive_aegis",
        "pneumatic_breaker",
        "whetstone_pad",
        "capacitor_coil",
      ],
      supplyPack: [
        "bandage_pack",
        "electrolyte_drink",
        "emp_grenade",
        "repair_kit",
      ],
      materialPack: [
        "scrap_metal",
        "scrap_metal",
        "scrap_metal",
        "precision_kit",
        "precision_kit",
        "facility_alloy",
        "facility_alloy",
        "blueprint_heavy",
      ],
    },
  };
});
