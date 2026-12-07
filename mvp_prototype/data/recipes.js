/* ============================================================
 * mvp_prototype/data/recipes.js —— 物品合成/拼装配方表（纯数据）
 *
 * 产物自动继承目标物品定义中的 maxDurability / maxCharges，
 * 并允许通过可选 inheritMods 对产物耐久/次数做配方级微调。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.RECIPES = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  return [
    {
      id: "craft_pipe_club",
      name: "拼装：加固铁管棍",
      ingredients: ["steel_pipe", "scrap_metal"],
      resultId: "pipe_club",
      category: "weapon",
      desc: "高伤破甲重武器，适合应对铁皮盾卫。",
    },
    {
      id: "craft_bolt_pistol",
      name: "拼装：弹簧射钉枪",
      ingredients: ["spring_core", "steel_pipe", "scrap_metal"],
      resultId: "bolt_pistol",
      category: "weapon",
      desc: "L 型高暴击远程射钉枪，弹药紧缺需合理配装。",
    },
    {
      id: "craft_shock_baton",
      name: "拼装：电弧警棍",
      ingredients: ["steel_pipe", "power_cell"],
      resultId: "shock_baton",
      category: "weapon",
      desc: "攻击附带破防易伤，配合高伤技能爆发显著。",
    },
    {
      id: "craft_serrated_cleaver",
      name: "图纸拼装：裂齿重刃",
      ingredients: ["blueprint_blade", "scrap_metal", "spring_core"],
      resultId: "serrated_cleaver",
      category: "weapon",
      desc: "消耗裂刃图纸打造的 T 型重刃，高伤害叠加流血。",
    },
    {
      id: "craft_scrap_shield",
      name: "拼装：防身护盾",
      ingredients: ["scrap_metal", "scrap_metal"],
      resultId: "scrap_shield",
      category: "defense",
      desc: "2×2 防身物，开战与周期自动补盾，承受伤害耗耐久。",
    },
    {
      id: "craft_bandage_pack",
      name: "调配：急救绷带",
      ingredients: ["herb_bundle", "chem_vial"],
      resultId: "bandage_pack",
      category: "consumable",
      desc: "回复血量并清除流血（可用 2 次）。",
    },
    {
      id: "craft_emp_grenade",
      name: "组装：震撼弹",
      ingredients: ["power_cell", "chem_vial"],
      resultId: "emp_grenade",
      category: "consumable",
      desc: "手动投向锁定目标：无视护甲并打断蓄力。",
    },
    {
      id: "craft_repair_kit",
      name: "拼装：应急修补包",
      ingredients: ["scrap_metal", "spring_core"],
      resultId: "repair_kit",
      category: "consumable",
      desc: "战备或战中修复武器耐久与次数，防止武器报废。",
    },
  ];
});
