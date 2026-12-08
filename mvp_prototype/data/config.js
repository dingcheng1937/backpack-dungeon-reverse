/* ============================================================
 * mvp_prototype/data/config.js —— 全局基础数值、节拍与初始预设配置
 *
 * 纯数据配置表（零逻辑、零 DOM），可直接替换为独立 JSON。
 * 所有三阶段节奏参数、暂停/慢放档位、打断惩罚、状态倍率与
 * 《潜渊暗界》感知/理智/暗账钩子开关均集中在此维护。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.CONFIG = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  return {
    version: "2.0.0",
    defaultSeed: "mvp-v2-001",

    // 二维网格背包基础尺寸（据点“战术背囊架 Lv2”可扩容至 6×6）
    backpack: {
      cols: 6,
      rows: 5,
      expandedRows: 6,
    },

    // 四大类物品元数据（用于 UI 分类标签、徽章颜色与筛选）
    categories: {
      combat: { id: "combat", name: "战斗拼装", short: "战", color: "#f97316" },
      survival: { id: "survival", name: "生存补给", short: "生", color: "#22c55e" },
      economy: { id: "economy", name: "经济等价", short: "经", color: "#eab308" },
      material: { id: "material", name: "建造材料", short: "材", color: "#64748b" },
    },

    // 放慢节奏与三阶段战斗节拍配置
    combatPacing: {
      speedModes: [
        { id: "pause", scale: 0, label: "暂停 0x" },
        { id: "slow", scale: 0.35, label: "慢放 0.35x" },
        { id: "normal", scale: 1.0, label: "标准 1x" },
        { id: "fast", scale: 1.5, label: "加速 1.5x" },
      ],
      defaultSpeedId: "normal",
      // 敌方进入可打断蓄力窗口时自动切入 0.35x 慢放，窗口结束自动恢复原速（顶栏可一键开关）
      autoSlowOnInterruptible: true,
      autoSlowScale: 0.35,
      // 主动按打断技时自动锁定蓄力目标并即时覆盖自动普攻抬手（5步→1步）
      smartInterruptOverride: true,
      // 重击/暴击/打断顿帧表现窗（仅视觉表现层顿帧，不污染无头逻辑确定性）
      hitStopSec: 0.065,
      // 玩家抬手被敌方打断时的统一结算规则
      interruptPenalty: {
        staggerRecovery: 0.75,
        skillCooldownRatio: 0.4,
        energyRefundRatio: 0.5,
      },
      // 玩家手动取消抬手/拖拽覆盖时的结算规则
      manualCancel: {
        cancelRecovery: 0.15,
        refundCost: true,
      },
      // 最小抬手与后摇下限，避免叠加减速后退化为瞬间跳帧
      minWindupSec: 0.25,
      minRecoverySec: 0.20,
    },

    // 玩家基础属性与《潜渊暗界》感知/理智/暗账钩子位
    player: {
      name: "探索者",
      maxHp: 110,
      baseArmor: 0,
      maxEnergy: 4,
      startEnergy: 2.0,
      energyPerSec: 0.24,
      energyOnHit: 0.20,
      // 预留《潜渊暗界》感知/理智压制开关（默认关闭衰减，可在调试面板实时切换体验）
      perception: {
        enabled: false,
        maxSanity: 100,
        startSanity: 100,
        drainPerSecWhenEnabled: 1.4,
        narrowThreshold: 60,
        blurredThreshold: 30,
      },
      // 预留《潜渊暗界》暗账/承负计数钩子
      hiddenDebt: {
        enabled: true,
        start: 0,
        threshold: 5,
      },
    },

    // 无武器或全部武器损毁时的空手兜底动作（同样走三阶段）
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

    // 战斗状态定义表（全数据驱动）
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
      adrenaline: {
        id: "adrenaline",
        name: "肾上腺素",
        short: "狂飙",
        color: "#06b6d4",
        isDebuff: false,
        windupReducePct: 0.30,
        recoveryReducePct: 0.12,
      },
      well_fed: {
        id: "well_fed",
        name: "饱腹稳态",
        short: "饱腹",
        color: "#4ade80",
        isDebuff: false,
        recoveryReducePct: 0.15,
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
        counterDamage: 9,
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
      fatigue: {
        id: "fatigue",
        name: "药效反噬",
        short: "反噬",
        color: "#a855f7",
        isDebuff: true,
        recoveryIncreasePct: 0.25,
      },
    },

    // 开局起始配置（进界面即覆盖四大类物品 + 邻接加成 + 左右手预装 + 可立即改造/建造）
    starterLoadout: {
      credits: 45,
      backpack: [
        { itemId: "makeshift_shiv", x: 0, y: 0, rot: 0, slotHand: "left" },
        { itemId: "whetstone_pad", x: 1, y: 0, rot: 0 },
        { itemId: "scrap_shield", x: 2, y: 0, rot: 0, slotHand: "right" },
        { itemId: "electrolyte_drink", x: 0, y: 2, rot: 0 },
        { itemId: "bandage_pack", x: 1, y: 2, rot: 0 },
        { itemId: "brass_scrip", x: 4, y: 0, rot: 0 },
      ],
      stash: [
        "spring_core",
        "precision_kit",
        "steel_pipe",
        "scrap_metal",
        "power_cell",
        "facility_alloy",
        "stim_ampoule",
      ],
    },

    // 战斗胜利战利品数量、信用奖励与权重表（四类均衡掉落）
    reward: {
      dropCount: 4,
      healBetweenWaves: 14,
      baseCredits: 25,
      creditsPerWave: 10,
      pool: [
        // 建造/改造材料
        { itemId: "scrap_metal", weight: 16 },
        { itemId: "steel_pipe", weight: 12 },
        { itemId: "spring_core", weight: 12 },
        { itemId: "power_cell", weight: 12 },
        { itemId: "precision_kit", weight: 11 },
        { itemId: "facility_alloy", weight: 11 },
        { itemId: "herb_bundle", weight: 9 },
        { itemId: "chem_vial", weight: 9 },
        { itemId: "blueprint_heavy", weight: 6 },
        { itemId: "repair_kit", weight: 9 },
        // 生存补给
        { itemId: "ration_bar", weight: 8 },
        { itemId: "electrolyte_drink", weight: 9 },
        { itemId: "bandage_pack", weight: 8 },
        { itemId: "stim_ampoule", weight: 7 },
        { itemId: "sedative_tonic", weight: 5 },
        // 经济等价物
        { itemId: "brass_scrip", weight: 11 },
        { itemId: "abyss_coin", weight: 7 },
        { itemId: "relic_chronometer", weight: 4 },
        // 战斗战术与联动件
        { itemId: "emp_grenade", weight: 7 },
        { itemId: "whetstone_pad", weight: 6 },
        { itemId: "capacitor_coil", weight: 6 },
        { itemId: "stabilizer_brace", weight: 6 },
      ],
    },

    // 调试面板按四大类一键注入预设
    debugPresets: {
      combatPack: [
        "hydraulic_blade",
        "pneumatic_breaker",
        "reactive_aegis",
        "emp_grenade",
        "capacitor_coil",
        "stabilizer_brace",
      ],
      survivalPack: [
        "ration_bar",
        "electrolyte_drink",
        "bandage_pack",
        "stim_ampoule",
        "sedative_tonic",
      ],
      economyPack: [
        "brass_scrip",
        "brass_scrip",
        "abyss_coin",
        "relic_chronometer",
      ],
      materialPack: [
        "scrap_metal",
        "scrap_metal",
        "steel_pipe",
        "spring_core",
        "power_cell",
        "precision_kit",
        "precision_kit",
        "facility_alloy",
        "facility_alloy",
        "blueprint_heavy",
        "repair_kit",
      ],
    },

    // 战败/撤离结算基础策略
    runEndPolicy: {
      wipeBackpackOnDefeat: true,
      wipeStashOnDefeat: true,
      keepFacilitiesOnDefeat: true,
    },
  };
});
