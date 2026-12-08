/* ============================================================
 * mvp_prototype/data/recipes.js —— 多类型拼装合成与高阶改造配方表（纯数据）
 *
 * group:
 *   - "upgrade"  : 高阶装备改造（显著缩短三阶段耗时、增加机制与邻接联动）
 *   - "craft"    : 基础战斗拼装与修补件
 *   - "survival" : 生存补给调配
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.RECIPES = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  return [
    // ==================== 高阶装备改造 (明显机制与手感跃升) ====================
    {
      id: "upgrade_hydraulic_blade",
      name: "改造升级：液压快刃 (T2)",
      group: "upgrade",
      upgradeFrom: "makeshift_shiv",
      ingredients: ["makeshift_shiv", "spring_core", "precision_kit"],
      resultId: "hydraulic_blade",
      category: "combat",
      highlight: "抬手 1.20s→0.68s · 后摇 0.90s→0.48s · 双重连击 + 邻接加速",
      desc: "消耗拼装短刃与精密件升级，大幅加快双手循环节奏并获得 2 连击叠流血。",
    },
    {
      id: "upgrade_reactive_aegis",
      name: "改造升级：反应防暴盾 (T2)",
      group: "upgrade",
      upgradeFrom: "scrap_shield",
      ingredients: ["scrap_shield", "power_cell", "precision_kit"],
      resultId: "reactive_aegis",
      category: "combat",
      highlight: "抬手 1.10s→0.68s · 盾量 12→18 · 受击反震破防 + 邻接减后摇",
      desc: "将防身盾改造为反应电弧盾，持盾受击时反震敌人并附带破防。",
    },
    {
      id: "upgrade_pneumatic_breaker",
      name: "图纸改造：气动破盾锤 (T3)",
      group: "upgrade",
      upgradeFrom: "pipe_club",
      ingredients: ["pipe_club", "power_cell", "blueprint_heavy"],
      resultId: "pneumatic_breaker",
      category: "combat",
      highlight: "碎盾 + 硬打断蓄力 + 45% 全体震荡 + 邻接 +5 伤",
      desc: "重械图纸终极改造：击碎敌方护盾并打断蓄力，同时释放群体震荡波。",
    },
    {
      id: "upgrade_arc_rail_pistol",
      name: "改造升级：电弧射钉炮 (T3)",
      group: "upgrade",
      upgradeFrom: "bolt_pistol",
      ingredients: ["bolt_pistol", "power_cell", "precision_kit"],
      resultId: "arc_rail_pistol",
      category: "combat",
      highlight: "抬手 1.15s→0.80s · 穿透 6 甲 + 电弧弹射 + 每 3 枪免耗弹",
      desc: "远程射钉枪电磁改造：弹射次目标并自带弹药节约机制。",
    },

    // ==================== 基础战斗与维护拼装 ====================
    {
      id: "craft_pipe_club",
      name: "拼装：加固铁管棍 (T1)",
      group: "craft",
      ingredients: ["steel_pipe", "scrap_metal"],
      resultId: "pipe_club",
      category: "combat",
      highlight: "高伤破甲 · 对护盾额外 +8 伤",
      desc: "长条重武器（1×3），适合破甲并作为 T3 气动破盾锤底材。",
    },
    {
      id: "craft_bolt_pistol",
      name: "拼装：弹簧射钉枪 (T1)",
      group: "craft",
      ingredients: ["spring_core", "steel_pipe", "scrap_metal"],
      resultId: "bolt_pistol",
      category: "combat",
      highlight: "L 型高暴击远程（28% 暴击）",
      desc: "轻量高速射钉枪，可进一步改造为电弧射钉炮。",
    },
    {
      id: "craft_shock_baton",
      name: "拼装：电弧警棍 (T1)",
      group: "craft",
      ingredients: ["steel_pipe", "power_cell"],
      resultId: "shock_baton",
      category: "combat",
      highlight: "命中施加 4s 破防，联动处决技",
      desc: "横条防身电棍（2×1），稳定给目标挂易伤破防。",
    },
    {
      id: "craft_scrap_shield",
      name: "拼装：拼装防身盾 (T1)",
      group: "craft",
      ingredients: ["scrap_metal", "scrap_metal"],
      resultId: "scrap_shield",
      category: "combat",
      highlight: "副手循环举盾 +12 护盾",
      desc: "2×2 防身盾，可与主手武器形成攻防双持节奏。",
    },
    {
      id: "craft_emp_grenade",
      name: "组装：震撼弹 (2次)",
      group: "craft",
      ingredients: ["power_cell", "chem_vial"],
      resultId: "emp_grenade",
      category: "combat",
      highlight: "0.45s 极短抬手 · 碎盾 + 硬打断",
      desc: "关键时机拖入空手打断敌方蓄力重击。",
    },
    {
      id: "craft_repair_kit",
      name: "拼装：应急修补包",
      group: "craft",
      ingredients: ["scrap_metal", "spring_core"],
      resultId: "repair_kit",
      category: "material",
      highlight: "+8 耐久 / +5 次数（可救活损坏件）",
      desc: "整备或战中修补最损耗的武器/护盾。",
    },

    // ==================== 生存补给调配 ====================
    {
      id: "craft_electrolyte_drink",
      name: "调配：电解质饮剂 (瞬发×2)",
      group: "survival",
      ingredients: ["herb_bundle", "chem_vial"],
      resultId: "electrolyte_drink",
      category: "survival",
      highlight: "【瞬发】无视后摇 +1.2 能量 + 亢奋",
      desc: "饮水类瞬发补给，双手后摇期也可立刻提速回能。",
    },
    {
      id: "craft_sedative_tonic",
      name: "调配：镇静合剂 (瞬发×2)",
      group: "survival",
      ingredients: ["herb_bundle", "chem_vial", "power_cell"],
      resultId: "sedative_tonic",
      category: "survival",
      highlight: "【瞬发】净化减益 +20 SAN -1 暗账",
      desc: "高级调理药剂，用于对冲强效药剂副作用与理智压力。",
    },
  ];
});
