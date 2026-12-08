/* ============================================================
 * mvp_prototype/data/facilities.js —— 3 项永久据点设施与维修补给服务（纯数据）
 *
 * 据点仓库与永久设施在战败时 100% 保留，驱动“带回物资 → 据点成长”闭环。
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
      desc: "永久缩短全部武器抬手耗时，并提升新打造/改造装备的最大耐久。",
      levels: [
        {
          level: 1,
          credits: 35,
          materials: ["facility_alloy"],
          effectLabel: "全武器抬手 -6%，新打造装备耐久 +4",
          bonuses: { windupReducePct: 0.06, craftDurabilityBonus: 4 },
        },
        {
          level: 2,
          credits: 70,
          materials: ["facility_alloy", "precision_kit"],
          effectLabel: "全武器抬手 -12%，新打造装备耐久 +8",
          bonuses: { windupReducePct: 0.12, craftDurabilityBonus: 8 },
        },
        {
          level: 3,
          credits: 115,
          materials: ["facility_alloy", "facility_alloy", "precision_kit"],
          effectLabel: "全武器抬手 -18%，新打造装备耐久 +12",
          bonuses: { windupReducePct: 0.18, craftDurabilityBonus: 12 },
        },
      ],
    },
    {
      id: "pack_rig",
      name: "战术背囊架",
      icon: "🎒",
      maxLevel: 2,
      desc: "永久缩短收招后摇，Lv2 永久扩展背包至 6×6 格位（+6 格）。",
      levels: [
        {
          level: 1,
          credits: 45,
          materials: ["facility_alloy", "scrap_metal"],
          effectLabel: "全行动后摇 -8%",
          bonuses: { recoveryReducePct: 0.08 },
        },
        {
          level: 2,
          credits: 100,
          materials: ["facility_alloy", "facility_alloy"],
          effectLabel: "全行动后摇 -16%，背包永久扩容至 6×6（+6 格）",
          bonuses: { recoveryReducePct: 0.16, extraRows: 1 },
        },
      ],
    },
    {
      id: "med_bay",
      name: "战地医疗站",
      icon: "🏥",
      maxLevel: 3,
      desc: "永久提升最大生命上限与每场战斗胜利后的喘息回复。",
      levels: [
        {
          level: 1,
          credits: 35,
          materials: ["facility_alloy"],
          effectLabel: "最大 HP +15，战间喘息回复 +6",
          bonuses: { maxHpBonus: 15, waveHealBonus: 6 },
        },
        {
          level: 2,
          credits: 70,
          materials: ["facility_alloy", "scrap_metal"],
          effectLabel: "最大 HP +30，战间喘息回复 +12",
          bonuses: { maxHpBonus: 30, waveHealBonus: 12 },
        },
        {
          level: 3,
          credits: 115,
          materials: ["facility_alloy", "facility_alloy"],
          effectLabel: "最大 HP +50，战间喘息回复 +18",
          bonuses: { maxHpBonus: 50, waveHealBonus: 18 },
        },
      ],
    },
  ];

  const FACILITIES_BY_ID = {};
  for (const f of FACILITIES) FACILITIES_BY_ID[f.id] = f;

  // 据点维修与补给服务（消费安全入账的信用点）
  const EXCHANGE_OFFERS = [
    {
      id: "service_full_repair",
      name: "🔧 全装备整备维护（修满耐久）",
      costCredits: 25,
      kind: "repair_all",
      desc: "将背包内所有磨损/损坏的武器与护盾恢复至满耐久。",
    },
    {
      id: "buy_bandage",
      name: "采购：急救绷带 (×2)",
      costCredits: 15,
      kind: "item",
      itemId: "bandage_pack",
      desc: "探索或战中恢复 35 HP 并清除流血。",
    },
    {
      id: "buy_electrolyte",
      name: "采购：电解质饮剂 (瞬发×2)",
      costCredits: 20,
      kind: "item",
      itemId: "electrolyte_drink",
      desc: "【瞬发】无视后摇立刻 +12 HP、+1.2 能量并获 5s 亢奋。",
    },
    {
      id: "buy_emp",
      name: "采购：震撼弹 (×2)",
      costCredits: 25,
      kind: "item",
      itemId: "emp_grenade",
      desc: "0.45s 短抬手投掷，无视护甲碎盾并硬打断蓄力。",
    },
    {
      id: "buy_precision_kit",
      name: "采购：精密改造件",
      costCredits: 40,
      kind: "item",
      itemId: "precision_kit",
      desc: "用于将 T1 装备改造至 T2/T3 高阶形态或升级装配台。",
    },
    {
      id: "buy_facility_alloy",
      name: "采购：据点结构材",
      costCredits: 45,
      kind: "item",
      itemId: "facility_alloy",
      desc: "用于升级永久据点设施。",
    },
  ];

  return { FACILITIES, FACILITIES_BY_ID, EXCHANGE_OFFERS };
});
