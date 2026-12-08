/* ============================================================
 * mvp_prototype/data/facilities.js —— 局外据点设施与补给交易配置（纯数据）
 *
 * 用途：
 *   1. FACILITIES —— 局外持久化设施升级（消耗信用点 + 建造材料，战败重开永久保留）
 *   2. EXCHANGE_OFFERS —— 整备期经济交易项（消费经济类物品变现的信用点）
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.FACILITIES = api.FACILITIES;
  root.MvpData.FACILITIES_BY_ID = api.FACILITIES_BY_ID;
  root.MvpData.EXCHANGE_OFFERS = api.EXCHANGE_OFFERS;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const FACILITIES = [
    {
      id: "workbench",
      name: "精密装配台",
      icon: "🔧",
      maxLevel: 3,
      desc: "永久缩短全部武器抬手耗时，并提升新合成/改造装备的初始耐久与次数。",
      levels: [
        {
          level: 1,
          credits: 40,
          materials: ["facility_alloy"],
          effectLabel: "全武器抬手 -6%，合成产物 +2 耐久 / +2 次数",
          bonuses: { windupReducePct: 0.06, craftDurabilityBonus: 2, craftChargesBonus: 2 },
        },
        {
          level: 2,
          credits: 75,
          materials: ["facility_alloy", "precision_kit"],
          effectLabel: "全武器抬手 -12%，合成产物 +4 耐久 / +3 次数",
          bonuses: { windupReducePct: 0.12, craftDurabilityBonus: 4, craftChargesBonus: 3 },
        },
        {
          level: 3,
          credits: 120,
          materials: ["facility_alloy", "facility_alloy", "precision_kit"],
          effectLabel: "全武器抬手 -18%，合成产物 +6 耐久 / +5 次数",
          bonuses: { windupReducePct: 0.18, craftDurabilityBonus: 6, craftChargesBonus: 5 },
        },
      ],
    },
    {
      id: "pack_rig",
      name: "战术背囊架",
      icon: "🎒",
      maxLevel: 2,
      desc: "永久优化收招后摇，Lv2 扩展背包至 6×6 格位并强化开局携带。",
      levels: [
        {
          level: 1,
          credits: 50,
          materials: ["facility_alloy", "scrap_metal"],
          effectLabel: "全行动后摇 -8%，每局开局额附 1 件储能线圈",
          bonuses: { recoveryReducePct: 0.08, bonusStarterItems: ["capacitor_coil"] },
        },
        {
          level: 2,
          credits: 110,
          materials: ["facility_alloy", "facility_alloy"],
          effectLabel: "全行动后摇 -16%，背包永久扩容至 6×6（+6 格）",
          bonuses: {
            recoveryReducePct: 0.16,
            extraRows: 1,
            bonusStarterItems: ["capacitor_coil"],
          },
        },
      ],
    },
    {
      id: "med_bay",
      name: "战地医疗站",
      icon: "🏥",
      maxLevel: 3,
      desc: "永久提升最大生命与战间回复，高级别开局自带瞬发补给。",
      levels: [
        {
          level: 1,
          credits: 35,
          materials: ["facility_alloy"],
          effectLabel: "最大 HP +15，战间回复 +6",
          bonuses: { maxHpBonus: 15, waveHealBonus: 6 },
        },
        {
          level: 2,
          credits: 70,
          materials: ["facility_alloy", "herb_bundle"],
          effectLabel: "最大 HP +30，战间回复 +12，开局多带 1 瓶瞬发饮剂",
          bonuses: { maxHpBonus: 30, waveHealBonus: 12, bonusStarterItems: ["electrolyte_drink"] },
        },
        {
          level: 3,
          credits: 115,
          materials: ["facility_alloy", "facility_alloy"],
          effectLabel: "最大 HP +50，战间回复 +18，开局自带镇静合剂",
          bonuses: {
            maxHpBonus: 50,
            waveHealBonus: 18,
            bonusStarterItems: ["electrolyte_drink", "sedative_tonic"],
          },
        },
      ],
    },
    {
      id: "extraction_locker",
      name: "回收保险箱",
      icon: "🔐",
      maxLevel: 2,
      desc: "提升战败回溯时的物品保留名额与经济品残值回收比例（局外承接钩子）。",
      levels: [
        {
          level: 1,
          credits: 45,
          materials: ["facility_alloy"],
          effectLabel: "战败额外保护 1 件最高阶随身物品，带出类经济品保留 50% 信用",
          bonuses: { lockerProtectedSlots: 1, defeatExtractValueRatio: 0.5 },
        },
        {
          level: 2,
          credits: 95,
          materials: ["facility_alloy", "precision_kit"],
          effectLabel: "战败额外保护 2 件最高阶随身物品，带出类经济品保留 100% 信用",
          bonuses: { lockerProtectedSlots: 2, defeatExtractValueRatio: 1.0 },
        },
      ],
    },
  ];

  const FACILITIES_BY_ID = {};
  for (const f of FACILITIES) FACILITIES_BY_ID[f.id] = f;

  // 整备期补给与维护交易表（消费信用点）
  const EXCHANGE_OFFERS = [
    {
      id: "buy_precision_kit",
      name: "采购：精密改造件",
      costCredits: 35,
      kind: "item",
      itemId: "precision_kit",
      desc: "用于将 T1 武器/盾牌升级至 T2/T3 高阶形态。",
    },
    {
      id: "buy_facility_alloy",
      name: "采购：据点结构材",
      costCredits: 40,
      kind: "item",
      itemId: "facility_alloy",
      desc: "用于升级永久据点设施（战败不清空）。",
    },
    {
      id: "buy_electrolyte",
      name: "采购：电解质饮剂 (瞬发)",
      costCredits: 25,
      kind: "item",
      itemId: "electrolyte_drink",
      desc: "瞬发补给，无视后摇立刻回能加速。",
    },
    {
      id: "buy_ration",
      name: "采购：压缩口粮",
      costCredits: 20,
      kind: "item",
      itemId: "ration_bar",
      desc: "稳定回复生命与能量，提供 6s 饱腹减后摇。",
    },
    {
      id: "buy_emp",
      name: "采购：震撼弹",
      costCredits: 30,
      kind: "item",
      itemId: "emp_grenade",
      desc: "0.45s 短抬手投掷，碎盾并硬打断敌方蓄力。",
    },
    {
      id: "service_full_repair",
      name: "整备维护：全装备修满耐久与次数",
      costCredits: 30,
      kind: "repair_all",
      desc: "立刻将背包内所有武器与防身盾恢复至满耐久与满使用次数。",
    },
  ];

  return { FACILITIES, FACILITIES_BY_ID, EXCHANGE_OFFERS };
});
