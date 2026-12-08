/* ============================================================
 * mvp_prototype/data/recipes.js —— 7 条精简高感知拼装与改造配方（纯数据）
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.RECIPES = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  return [
    // ==================== 高阶装备改造（显著质变） ====================
    {
      id: "upgrade_hydraulic_blade",
      name: "改造升级：液压快刃 (T2)",
      group: "upgrade",
      upgradeFrom: "makeshift_shiv",
      ingredients: ["makeshift_shiv", "precision_kit", "scrap_metal"],
      resultId: "hydraulic_blade",
      category: "combat",
      highlight: "抬手 1.15s→0.68s · 后摇 0.85s→0.48s · 2连击每击叠流血 + 邻接加速",
      desc: "消耗拼装短刃与精密改造件升级，显著加快循环节奏并获得双段流血。",
    },
    {
      id: "upgrade_reactive_aegis",
      name: "改造升级：反应防暴盾 (T2)",
      group: "upgrade",
      upgradeFrom: "scrap_shield",
      ingredients: ["scrap_shield", "precision_kit", "scrap_metal"],
      resultId: "reactive_aegis",
      category: "combat",
      highlight: "抬手 1.05s→0.68s · 盾量 12→18 · 受击反震破防 + 邻接减后摇",
      desc: "将防身盾升级为反应电弧盾，持盾受击时反震敌人并附带破防。",
    },
    {
      id: "upgrade_pneumatic_breaker",
      name: "图纸改造：气动破盾锤 (T3)",
      group: "upgrade",
      upgradeFrom: "pipe_club",
      ingredients: ["pipe_club", "precision_kit", "blueprint_heavy"],
      resultId: "pneumatic_breaker",
      category: "combat",
      highlight: "直接碎盾 + 硬打断蓄力 + 45% 全体震荡 + 邻接 +5 伤",
      desc: "消耗深层重械图纸终极改造：击碎敌盾、硬打断蓄力并释放群体震荡。",
    },

    // ==================== 实用装备、联动件与续航补造 ====================
    {
      id: "craft_pipe_club",
      name: "补造：加固铁管棍 (T1)",
      group: "craft",
      ingredients: ["scrap_metal", "scrap_metal"],
      resultId: "pipe_club",
      category: "combat",
      highlight: "高伤破甲 · 对护盾额外 +8 伤（也是 T3 破盾锤底材）",
      desc: "战败丢失重武器后可用废铁重新补造。",
    },
    {
      id: "craft_capacitor_coil",
      name: "拼装：储能线圈 (联动件)",
      group: "craft",
      ingredients: ["precision_kit", "scrap_metal"],
      resultId: "capacitor_coil",
      category: "combat",
      highlight: "邻接战斗装抬手 -20% + 35% 概率免扣耐久",
      desc: "强化 2D 背包布局收益，同时大幅拉长单趟探索续航。",
    },
    {
      id: "craft_emp_grenade",
      name: "组装：震撼弹 (×2)",
      group: "craft",
      ingredients: ["precision_kit", "scrap_metal"],
      resultId: "emp_grenade",
      category: "supply",
      highlight: "0.45s 极短抬手 · 无视护甲碎盾 + 硬打断",
      desc: "当 Q 破甲重击冷却时的第二手关键打断手段。",
    },
    {
      id: "craft_repair_kit",
      name: "拼装：应急修补包 (×2)",
      group: "craft",
      ingredients: ["scrap_metal", "scrap_metal"],
      resultId: "repair_kit",
      category: "supply",
      highlight: "探索/战中可恢复 +12 耐久（可救活损坏武器）",
      desc: "带出门用于深层探索中抢修主力武器。",
    },
  ];
});
