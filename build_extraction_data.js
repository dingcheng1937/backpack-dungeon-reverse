#!/usr/bin/env node
/* ============================================================
 * build_extraction_data.js —— 《背包地牢：荒原搜打撤 MVP》纯数据构建器
 *
 * 严格遵循 DEV_WORKFLOW_GUIDE.md Phase 1（数据先行与零白板契约）：
 *   1) 在原版 COMMON 之下构建 8 种「原素材层」(raw)
 *   2) 从 original_restore 201 零白板池精选 62 件原版物品（100% 深度覆盖 + 100% 真贴图）
 *   3) 为全部 62 件非素材物品构建闭环配方（COMMON ← 原素材；RARE/EPIC 沿用原版真实进化链）
 *   4) 递归预计算每件物品的根原素材清单（用于基地 50%/65% 折旧拆解）
 *   5) 构建 4 分支 12 节点基地科技树与 4 大深度区域（含真实原版遭遇与前期保底配方队列）
 *   6) 输出双份 .json + .js（支持 Node require 与浏览器 file:// 双击即开）
 * ============================================================ */
"use strict";

const fs = require("fs");
const path = require("path");
const EffectRegistryKit = require("./portable_kit/lib/effect_registry.js");

const ROOT = __dirname;
const ORIG_ITEMS = require("./original_restore/data/items_data.json");
const ORIG_FLOORS = require("./original_restore/data/floors_and_monsters_data.json");
const ORIG_MANIFEST = require("./original_restore/data/asset_manifest.json");
const OUT_DIR = path.join(ROOT, "extraction_mvp", "data");

// ==================== 1. 8 种原素材层（raw） ====================
const RAW_MATERIALS = [
  {
    id: "mat_wood",
    name: "原木",
    type: "material",
    rarity: "raw",
    shapePattern: "▣",
    icon: "🌲",
    color: "#b45309",
    short: "木",
    description: "荒原常见木材，制作武器柄、盾骨、简易建筑与包架的基础素材。",
    effectDescription: "【原素材】用于合成基础装备与升级基地设施；随身携带占 1 格空间。",
    price: 2,
    tags: ["raw_material"],
  },
  {
    id: "mat_stone",
    name: "碎岩",
    type: "material",
    rarity: "raw",
    shapePattern: "▣",
    icon: "⛰",
    color: "#64748b",
    short: "石",
    description: "坚硬的岩块，可用于打磨兵刃、铸造重器与铺设工坊地基。",
    effectDescription: "【原素材】用于合成石器/纹章与升级工坊；随身携带占 1 格空间。",
    price: 2,
    tags: ["raw_material"],
  },
  {
    id: "mat_iron",
    name: "铁矿",
    type: "material",
    rarity: "raw",
    shapePattern: "▣",
    icon: "⛏",
    color: "#475569",
    short: "铁",
    description: "未精炼的矿铁，锻造铁剑、短刀、铠甲与升级铁砧的核心原料。",
    effectDescription: "【原素材】用于锻造金属装备与升级锻造分支；随身携带占 1 格空间。",
    price: 3,
    tags: ["raw_material"],
  },
  {
    id: "mat_water",
    name: "泉水",
    type: "material",
    rarity: "raw",
    shapePattern: "▣",
    icon: "💧",
    color: "#0284c7",
    short: "水",
    description: "清冽的地下泉水，调配生命药水、耐力药水与冰霜饰品的基底。",
    effectDescription: "【原素材】用于炼制各类药水与升级炼金医务；随身携带占 1 格空间。",
    price: 2,
    tags: ["raw_material"],
  },
  {
    id: "mat_herb",
    name: "草药",
    type: "material",
    rarity: "raw",
    shapePattern: "▣",
    icon: "🌿",
    color: "#16a34a",
    short: "草",
    description: "带有微弱药性的荒原草叶，熬制生命药水、苔药与毒液的必备材料。",
    effectDescription: "【原素材】用于炼制药水/疗愈饰品与升级炼金医务；随身携带占 1 格空间。",
    price: 2,
    tags: ["raw_material"],
  },
  {
    id: "mat_cloth",
    name: "亚麻布",
    type: "material",
    rarity: "raw",
    shapePattern: "▣",
    icon: "🧵",
    color: "#d97706",
    short: "布",
    description: "耐磨的粗纺麻布与兽皮边料，缝制扩展包裹、皮靴与手套的关键素材。",
    effectDescription: "【原素材】用于缝制扩展包裹/防具与升级行囊分支；随身携带占 1 格空间。",
    price: 3,
    tags: ["raw_material"],
  },
  {
    id: "mat_ember",
    name: "火绒",
    type: "material",
    rarity: "raw",
    shapePattern: "▣",
    icon: "🔥",
    color: "#ea580c",
    short: "火",
    description: "隐隐发热的地下硫磺燃核，驱动熔炉、火焰武器与狂热宝石的能量源。",
    effectDescription: "【高阶原素材】深度 2+ 高频产出，用于合成火/力量系物品与 T2/T3 基地科技。",
    price: 5,
    tags: ["raw_material", "rare_material"],
  },
  {
    id: "mat_crystal",
    name: "魔晶",
    type: "material",
    rarity: "raw",
    shapePattern: "▣",
    icon: "💠",
    color: "#7c3aed",
    short: "晶",
    description: "蕴含地牢秘力的晶体碎屑，研习秘典、打造虚空包裹与强力遗物的珍稀原料。",
    effectDescription: "【高阶原素材】深度 2+ 产出，用于合成魔力/遗物/空洞包裹与 T2/T3 基地科技。",
    price: 6,
    tags: ["raw_material", "rare_material"],
  },
];

// ==================== 2. 62 件精选原版零白板物品 & 配方定义 ====================
// 原则：
//   - COMMON（30 件）：全部由「原素材层」直接合成（开局仅解锁 iron_sword）
//   - RARE（20 件）：优先严格沿用原版真实合成链；原版无配方的基础进阶包/材料件用原素材+基础件合成
//   - EPIC（12 件）：严格沿用原版真实闭环合成链
const CURATED_SPECS = [
  // ---- COMMON 武器 (8) ----
  { id: "iron_sword", ingredients: ["mat_iron", "mat_iron", "mat_wood"], unlockSource: "tutorial", dropTier: "common" },
  { id: "despair_blade", ingredients: ["mat_iron", "mat_stone"], unlockSource: "both", dropTier: "common" },
  { id: "stone", ingredients: ["mat_stone", "mat_stone"], unlockSource: "both", dropTier: "common" },
  { id: "throwing_dart", ingredients: ["mat_iron", "mat_wood"], unlockSource: "both", dropTier: "common" },
  { id: "spear", ingredients: ["mat_wood", "mat_wood", "mat_iron"], unlockSource: "both", dropTier: "common" },
  { id: "torch", ingredients: ["mat_wood", "mat_ember"], unlockSource: "both", dropTier: "common" },
  { id: "poison_fang", ingredients: ["mat_herb", "mat_stone"], unlockSource: "both", dropTier: "common" },
  { id: "magic_crystal_core", ingredients: ["mat_crystal", "mat_stone"], unlockSource: "both", dropTier: "common" },

  // ---- COMMON 防具 (5) ----
  { id: "buckler", ingredients: ["mat_wood", "mat_iron"], unlockSource: "both", dropTier: "common" },
  { id: "plate_armor", ingredients: ["mat_iron", "mat_iron", "mat_cloth"], unlockSource: "both", dropTier: "common" },
  { id: "leather_boots", ingredients: ["mat_cloth", "mat_cloth"], unlockSource: "both", dropTier: "common" },
  { id: "stamina_gloves", ingredients: ["mat_cloth", "mat_wood"], unlockSource: "both", dropTier: "common" },
  { id: "shoulder_guard", ingredients: ["mat_iron", "mat_cloth"], unlockSource: "both", dropTier: "common" },

  // ---- COMMON 包裹 (2) ----
  { id: "pocket_bag", ingredients: ["mat_cloth", "mat_cloth"], unlockSource: "both", dropTier: "common" },
  { id: "leather_bag", ingredients: ["mat_cloth", "mat_cloth", "mat_wood"], unlockSource: "both", dropTier: "common" },

  // ---- COMMON 消耗品 (5) ----
  { id: "health_potion_small", ingredients: ["mat_water", "mat_herb"], unlockSource: "both", dropTier: "common" },
  { id: "stamina_potion", ingredients: ["mat_water", "mat_wood"], unlockSource: "both", dropTier: "common" },
  { id: "moss_remedy", ingredients: ["mat_herb", "mat_herb"], unlockSource: "both", dropTier: "common" },
  { id: "apple", ingredients: ["mat_herb", "mat_water", "mat_wood"], unlockSource: "both", dropTier: "common" },
  { id: "poison_potion", ingredients: ["mat_water", "mat_herb", "mat_stone"], unlockSource: "both", dropTier: "common" },

  // ---- COMMON 饰品 (7) ----
  { id: "whetstone", ingredients: ["mat_stone", "mat_iron"], unlockSource: "both", dropTier: "common" },
  { id: "healing_stone", ingredients: ["mat_stone", "mat_herb"], unlockSource: "both", dropTier: "common" },
  { id: "four_leaf_clover", ingredients: ["mat_herb", "mat_cloth"], unlockSource: "both", dropTier: "common" },
  { id: "strength_emblem", ingredients: ["mat_iron", "mat_ember"], unlockSource: "both", dropTier: "common" },
  { id: "frost_emblem", ingredients: ["mat_water", "mat_crystal"], unlockSource: "both", dropTier: "common" },
  { id: "wind_crystal", ingredients: ["mat_crystal", "mat_cloth"], unlockSource: "both", dropTier: "common" },
  { id: "magic_emblem", ingredients: ["mat_crystal", "mat_water"], unlockSource: "both", dropTier: "common" },
  { id: "lightning_ball", ingredients: ["mat_crystal", "mat_iron"], unlockSource: "both", dropTier: "common" },
  { id: "dragon_fang", ingredients: ["mat_stone", "mat_ember"], unlockSource: "both", dropTier: "common" },

  // ---- COMMON 遗物 (3) ----
  { id: "rough_battle_banner", ingredients: ["mat_wood", "mat_cloth", "mat_iron"], unlockSource: "both", dropTier: "common" },
  { id: "loop_guard_plate", ingredients: ["mat_iron", "mat_stone", "mat_crystal"], unlockSource: "both", dropTier: "common" },
  { id: "thornblood_totem", ingredients: ["mat_wood", "mat_herb", "mat_ember"], unlockSource: "both", dropTier: "common" },

  // ---- RARE 武器 (8，全部沿用原版真实合成链！) ----
  { id: "dual_blade", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "heavy_greatsword", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "flame_sword", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "frost_blade", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "lancet", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "poison_dart", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "flame_dart", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "dragon_lance", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "magic_lance", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },

  // ---- RARE 防具 (4，全部沿用原版真实合成链！) ----
  { id: "gale_gloves", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "swift_boots", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "arcane_barrier", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "ice_crystal_shield", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },

  // ---- RARE 包裹 (4) ----
  { id: "fanny_pack", ingredients: ["pocket_bag", "mat_cloth", "mat_iron"], unlockSource: "both", dropTier: "rare" },
  { id: "travel_bag", ingredients: ["leather_bag", "mat_cloth", "mat_wood"], unlockSource: "both", dropTier: "rare" },
  { id: "hunter_pack", ingredients: ["leather_bag", "mat_cloth", "mat_ember"], unlockSource: "both", dropTier: "rare" },
  { id: "starter_bag", ingredients: ["leather_bag", "leather_bag", "mat_iron"], unlockSource: "both", dropTier: "rare" },

  // ---- RARE 消耗品 / 饰品 / 遗物 (6) ----
  { id: "advanced_health_potion", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "embers", ingredients: ["mat_ember", "mat_ember", "mat_stone"], unlockSource: "both", dropTier: "rare" },
  { id: "blood_stone", ingredients: ["mat_ember", "mat_crystal", "mat_herb"], unlockSource: "both", dropTier: "rare" },
  { id: "vitality_charm", useOriginalRecipe: true, unlockSource: "both", dropTier: "rare" },
  { id: "frenzy_loop_sigil", ingredients: ["mat_ember", "mat_crystal", "mat_iron"], unlockSource: "both", dropTier: "rare" },
  { id: "poison_chalice", ingredients: ["mat_herb", "mat_water", "mat_crystal"], unlockSource: "both", dropTier: "rare" },

  // ---- EPIC 武器 / 防具 / 包裹 / 消耗品 / 饰品 / 遗物 (12) ----
  { id: "blood_sword", useOriginalRecipe: true, unlockSource: "both", dropTier: "epic" },
  { id: "lightning_spear", useOriginalRecipe: true, unlockSource: "both", dropTier: "epic" },
  { id: "fruit_knife", useOriginalRecipe: true, unlockSource: "both", dropTier: "epic" },
  { id: "venomous_armor", useOriginalRecipe: true, unlockSource: "both", dropTier: "epic" },
  { id: "frost_armor", useOriginalRecipe: true, unlockSource: "both", dropTier: "epic" },
  { id: "ironwall_boots", useOriginalRecipe: true, unlockSource: "both", dropTier: "epic" },
  { id: "vampiric_gloves", useOriginalRecipe: true, unlockSource: "both", dropTier: "epic" },
  { id: "void_interlayer", ingredients: ["pocket_bag", "mat_crystal", "mat_crystal"], unlockSource: "both", dropTier: "epic" },
  { id: "premium_health_potion", useOriginalRecipe: true, unlockSource: "both", dropTier: "epic" },
  { id: "healing_whetstone", useOriginalRecipe: true, unlockSource: "both", dropTier: "epic" },
  { id: "swift_loop_sigil", ingredients: ["frenzy_loop_sigil", "mat_crystal", "mat_cloth"], unlockSource: "both", dropTier: "epic" },
  { id: "blood_orb", ingredients: ["blood_stone", "mat_crystal", "mat_ember"], unlockSource: "both", dropTier: "epic" },
];

// ==================== 3. 四分支 12 节点基地科技树 ====================
const TECH_TREE = [
  // ---- 分支一：锻造工坊（武器、重甲、拆解与耐力）----
  {
    id: "forge_1",
    branch: "forge",
    branchName: "锻造工坊",
    tier: 1,
    name: "简易铁砧",
    icon: "🔨",
    requires: [],
    cost: { mat_wood: 2, mat_stone: 2, mat_iron: 2 },
    unlockRecipes: ["despair_blade", "stone", "throwing_dart", "spear", "buckler"],
    bonuses: { maxStaminaBonus: 8 },
    summary: "解锁短刀/板砖/飞镖/枪矛/圆盾配方；初始耐力 +8（40→48）",
  },
  {
    id: "forge_2",
    branch: "forge",
    branchName: "锻造工坊",
    tier: 2,
    name: "淬火熔炉",
    icon: "🔥",
    requires: ["forge_1"],
    cost: { mat_iron: 4, mat_stone: 3, mat_ember: 2 },
    unlockRecipes: ["plate_armor", "shoulder_guard", "torch", "whetstone", "dual_blade", "heavy_greatsword", "flame_sword", "flame_dart"],
    bonuses: { salvageRateBonus: 0.15, battleStartStrength: 1 },
    summary: "解锁铠甲/双头剑/火焰剑等 8 条配方；基地拆解返还率 50%→65%；开战自带力量 +1",
  },
  {
    id: "forge_3",
    branch: "forge",
    branchName: "锻造工坊",
    tier: 3,
    name: "符文锻台",
    icon: "⚔",
    requires: ["forge_2"],
    cost: { mat_iron: 5, mat_ember: 3, mat_crystal: 3 },
    unlockRecipes: ["dragon_lance", "magic_lance", "blood_sword", "lightning_spear", "venomous_armor", "frost_armor", "ironwall_boots"],
    bonuses: { maxStaminaBonus: 10, battleStartStrength: 1 },
    summary: "解锁饮血剑/雷枪/剧毒反甲/冰霜铠甲等终阶锻造配方；初始耐力再 +10、开战力量再 +1",
  },

  // ---- 分支二：行囊缝纫（空间扩容、空洞包裹与球速）----
  {
    id: "pack_1",
    branch: "pack",
    branchName: "行囊缝纫",
    tier: 1,
    name: "补丁缝纫台",
    icon: "🧵",
    requires: [],
    cost: { mat_wood: 2, mat_cloth: 2 },
    unlockRecipes: ["pocket_bag", "leather_bag", "leather_boots", "stamina_gloves"],
    bonuses: { storageCapacityBonus: 4 },
    summary: "解锁便携口袋/布包/皮靴/耐力手套配方；随身探索储物格 +4（8→12）",
  },
  {
    id: "pack_2",
    branch: "pack",
    branchName: "行囊缝纫",
    tier: 2,
    name: "行军工坊",
    icon: "🎒",
    requires: ["pack_1"],
    cost: { mat_cloth: 4, mat_iron: 2, mat_wood: 3 },
    unlockRecipes: ["fanny_pack", "travel_bag", "hunter_pack", "gale_gloves", "swift_boots"],
    bonuses: { storageCapacityBonus: 4, ballSpeedBonus: 0.35 },
    summary: "解锁腰包/旅行袋/猎人背包/疾风套装；随身储物格 +4（12→16），球道基础球速 +0.35",
  },
  {
    id: "pack_3",
    branch: "pack",
    branchName: "行囊缝纫",
    tier: 3,
    name: "虚空织机",
    icon: "🌀",
    requires: ["pack_2"],
    cost: { mat_cloth: 4, mat_crystal: 4, mat_iron: 2 },
    unlockRecipes: ["starter_bag", "void_interlayer", "arcane_barrier", "ice_crystal_shield"],
    bonuses: { storageCapacityBonus: 6, ballSpeedBonus: 0.45 },
    summary: "解锁 9 格探险者背包与空洞包裹「虚无夹层」；储物格扩至 22，球速再 +0.45",
  },

  // ---- 分支三：炼金医务（血量上限、续航药水与应急撤离）----
  {
    id: "alchemy_1",
    branch: "alchemy",
    branchName: "炼金医务",
    tier: 1,
    name: "煎药锅灶",
    icon: "⚗",
    requires: [],
    cost: { mat_wood: 1, mat_water: 2, mat_herb: 2 },
    unlockRecipes: ["health_potion_small", "stamina_potion", "moss_remedy", "poison_fang", "poison_potion"],
    bonuses: { maxHpBonus: 18, campHealBonus: 0.12 },
    summary: "解锁生命/耐力/苔药/剧毒药水；最大 HP +18（60→78），营地休整回血 +12%",
  },
  {
    id: "alchemy_2",
    branch: "alchemy",
    branchName: "炼金医务",
    tier: 2,
    name: "蒸馏工坊",
    icon: "🧪",
    requires: ["alchemy_1"],
    cost: { mat_water: 4, mat_herb: 4, mat_stone: 3 },
    unlockRecipes: ["apple", "healing_stone", "advanced_health_potion", "vitality_charm", "poison_dart"],
    bonuses: { maxHpBonus: 20, retreatKeepBonus: 0.20 },
    summary: "解锁高阶生命药水/活力护符/毒飞镖；最大 HP +20（78→98），战中应急撤离保物率 60%→80%",
  },
  {
    id: "alchemy_3",
    branch: "alchemy",
    branchName: "炼金医务",
    tier: 3,
    name: "秘药圣所",
    icon: "🏥",
    requires: ["alchemy_2"],
    cost: { mat_water: 4, mat_herb: 4, mat_crystal: 3, mat_ember: 2 },
    unlockRecipes: ["premium_health_potion", "healing_whetstone", "vampiric_gloves", "fruit_knife"],
    bonuses: { maxHpBonus: 22, postBattleHealPct: 0.10 },
    summary: "解锁特级生命药水/治愈磨刀石/吸血手套/水果刀；最大 HP 达 120，每战胜利自动回复 10% HP",
  },

  // ---- 分支四：秘典测绘（配方掉率调控、遗物槽位与深层区域解锁）----
  {
    id: "arcane_1",
    branch: "arcane",
    branchName: "秘典测绘",
    tier: 1,
    name: "勘探地图桌",
    icon: "🗺",
    requires: [],
    cost: { mat_wood: 2, mat_stone: 2, mat_cloth: 1 },
    unlockRecipes: ["four_leaf_clover", "strength_emblem", "frost_emblem", "dragon_fang", "rough_battle_banner"],
    bonuses: {
      recipeDropRateBonus: 0.12,
      rarityWeightsOverride: { common: 72, rare: 23, epic: 5 },
      unlockZoneId: "zone_2",
    },
    summary: "配方掉率 +12% 且提高稀有权重；解锁【区域 2 · 矿坑回廊】与粗粝战旗/基础纹章",
  },
  {
    id: "arcane_2",
    branch: "arcane",
    branchName: "秘典测绘",
    tier: 2,
    name: "秘典研习室",
    icon: "📜",
    requires: ["arcane_1"],
    cost: { mat_stone: 3, mat_cloth: 2, mat_crystal: 3 },
    unlockRecipes: ["magic_crystal_core", "magic_emblem", "wind_crystal", "lightning_ball", "loop_guard_plate", "thornblood_totem", "frost_blade", "lancet"],
    bonuses: {
      recipeDropRateBonus: 0.10,
      rarityWeightsOverride: { common: 54, rare: 35, epic: 11 },
      relicCols: 5,
      relicRows: 3,
      unlockZoneId: "zone_3",
    },
    summary: "配方掉率再 +10%、遗物网格扩满 5×3（15格）；解锁【区域 3 · 魔晶深窟】与双核心遗物",
  },
  {
    id: "arcane_3",
    branch: "arcane",
    branchName: "秘典测绘",
    tier: 3,
    name: "古物鉴宝室",
    icon: "👑",
    requires: ["arcane_2"],
    cost: { mat_crystal: 5, mat_ember: 3, mat_iron: 3 },
    unlockRecipes: ["embers", "blood_stone", "frenzy_loop_sigil", "poison_chalice", "swift_loop_sigil", "blood_orb"],
    bonuses: {
      recipeDropRateBonus: 0.10,
      rarityWeightsOverride: { common: 34, rare: 42, epic: 24 },
      unlockZoneId: "zone_4",
    },
    summary: "高阶配方权重拉满（RARE+EPIC 达 66%）；解锁【区域 4 · 王殿深渊（史莱姆王）】与全部终阶遗物",
  },
];

// ==================== 4. 四大深度探索区域与全局配置 ====================
const ZONES_SPEC = [
  {
    id: "zone_1",
    index: 1,
    name: "浅层废墟",
    subtitle: "深度 1~2 · 荒原表层",
    icon: "🏚",
    unlockTechId: null,
    recommendedLabel: "建议：合成铁剑 + 生命药水（60 HP 谨慎推进）",
    hpScale: 0.72,
    dmgScale: 0.80,
    stepsPerDepth: 3,
    maxDepth: 2,
    encounterIds: ["flower-fairy", "goblin-slime", "tentacle-monster", "giant-bat-scorpion-walking-mushroom"],
    bossEncounterId: null,
    materialWeights: {
      mat_wood: 22,
      mat_stone: 18,
      mat_iron: 20,
      mat_water: 16,
      mat_herb: 16,
      mat_cloth: 16,
      mat_ember: 3,
      mat_crystal: 2,
    },
    scavengeMatCount: [3, 4],
    battleMatCount: [3, 4],
    rarityBonus: { common: 0, rare: 0, epic: 0 },
    directGearChance: 0.08,
  },
  {
    id: "zone_2",
    index: 2,
    name: "矿坑回廊",
    subtitle: "深度 3~4 · 炽热矿脉",
    icon: "⛏",
    unlockTechId: "arcane_1",
    recommendedLabel: "建议：HP ≥ 78 · 6+ 格包裹 · 双武器或攻防联动",
    hpScale: 0.88,
    dmgScale: 0.92,
    stepsPerDepth: 3,
    maxDepth: 4,
    encounterIds: ["porcupine", "troll", "troglodyte", "animated-armor"],
    bossEncounterId: null,
    materialWeights: {
      mat_wood: 10,
      mat_stone: 16,
      mat_iron: 22,
      mat_water: 12,
      mat_herb: 12,
      mat_cloth: 16,
      mat_ember: 16,
      mat_crystal: 10,
    },
    scavengeMatCount: [4, 5],
    battleMatCount: [4, 5],
    rarityBonus: { common: -10, rare: 10, epic: 2 },
    directGearChance: 0.14,
  },
  {
    id: "zone_3",
    index: 3,
    name: "魔晶深窟",
    subtitle: "深度 5~6 · 晶簇精英区",
    icon: "💎",
    unlockTechId: "arcane_2",
    recommendedLabel: "建议：HP ≥ 98 · 10+ 格包裹 · 进阶武器与遗物",
    hpScale: 0.96,
    dmgScale: 1.00,
    stepsPerDepth: 3,
    maxDepth: 6,
    encounterIds: ["magma-elemental", "shark-lizard", "dwarf-shaman-ettin", "plague-rat-curse-toad"],
    bossEncounterId: "orc-warrior-knight-mage",
    materialWeights: {
      mat_wood: 6,
      mat_stone: 10,
      mat_iron: 16,
      mat_water: 12,
      mat_herb: 12,
      mat_cloth: 12,
      mat_ember: 20,
      mat_crystal: 24,
    },
    scavengeMatCount: [4, 6],
    battleMatCount: [5, 6],
    rarityBonus: { common: -18, rare: 14, epic: 8 },
    directGearChance: 0.20,
  },
  {
    id: "zone_4",
    index: 4,
    name: "王殿深渊",
    subtitle: "深度 7~8 · 史莱姆王巢穴",
    icon: "👑",
    unlockTechId: "arcane_3",
    recommendedLabel: "建议：满级三阶科技 · 120 HP · 完整史诗构筑",
    hpScale: 1.00,
    dmgScale: 1.05,
    stepsPerDepth: 3,
    maxDepth: 8,
    encounterIds: ["flying-snake", "axe-beak", "flowing-ooze", "carrion-raven"],
    bossEncounterId: "slime-king",
    materialWeights: {
      mat_wood: 5,
      mat_stone: 8,
      mat_iron: 14,
      mat_water: 10,
      mat_herb: 10,
      mat_cloth: 10,
      mat_ember: 24,
      mat_crystal: 30,
    },
    scavengeMatCount: [5, 7],
    battleMatCount: [6, 7],
    rarityBonus: { common: -24, rare: 16, epic: 16 },
    directGearChance: 0.28,
  },
];

// ==================== 5. 组装、审计与双格式输出 ====================
function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const itemsById = {};
  const rawMaterialIds = [];
  for (const m of RAW_MATERIALS) {
    itemsById[m.id] = { ...m };
    rawMaterialIds.push(m.id);
  }
  const rawSet = new Set(rawMaterialIds);

  const origRecipeByResult = new Map();
  for (const r of ORIG_ITEMS.recipes || []) {
    if (!origRecipeByResult.has(r.resultId)) origRecipeByResult.set(r.resultId, r);
  }

  const activeGearIds = [];
  const recipes = [];
  const assetManifest = { items: {}, monsters: {} };

  for (const spec of CURATED_SPECS) {
    const orig = ORIG_ITEMS.itemsById[spec.id];
    if (!orig) throw new Error(`原版物品表中不存在：${spec.id}`);
    const relTex = ORIG_MANIFEST.items && ORIG_MANIFEST.items[spec.id];
    if (!relTex) throw new Error(`原版贴图清单中不存在：${spec.id}`);

    // 深拷贝原版真数据，保持 100% 原始战斗字段
    itemsById[spec.id] = JSON.parse(JSON.stringify(orig));
    activeGearIds.push(spec.id);
    assetManifest.items[spec.id] = `../original_restore/${relTex}`;

    let ingredients;
    if (spec.useOriginalRecipe) {
      const or = origRecipeByResult.get(spec.id);
      if (!or || !or.ingredients || !or.ingredients.length) {
        throw new Error(`原版配方不存在：${spec.id}`);
      }
      ingredients = [...or.ingredients];
    } else {
      ingredients = [...spec.ingredients];
    }

    recipes.push({
      recipeId: spec.id,
      resultId: spec.id,
      name: orig.name,
      type: orig.type,
      rarity: orig.rarity,
      dropTier: spec.dropTier || orig.rarity,
      unlockSource: spec.unlockSource || "both",
      ingredients,
    });
  }

  // 验证全部配方原料均在 itemsById 内
  const recipeByResult = new Map();
  for (const r of recipes) {
    recipeByResult.set(r.resultId, r);
    for (const ing of r.ingredients) {
      if (!itemsById[ing]) {
        throw new Error(`配方 ${r.resultId} 的原料 ${ing} 不在活跃物品池内！`);
      }
    }
  }

  // 递归展开每条配方的根原素材清单（供基地 50%/65% 折旧拆解使用）
  function expandToRaw(id, stack) {
    if (rawSet.has(id)) return [id];
    if (stack.has(id)) throw new Error(`配方递归出现循环引用：${id}`);
    const r = recipeByResult.get(id);
    if (!r) throw new Error(`无法追溯根原素材：${id}`);
    const nextStack = new Set(stack);
    nextStack.add(id);
    const out = [];
    for (const ing of r.ingredients) {
      out.push(...expandToRaw(ing, nextStack));
    }
    return out;
  }

  for (const r of recipes) {
    r.salvageRootMaterials = expandToRaw(r.resultId, new Set());
  }

  // 校验 9 类全字段深度覆盖率 === 100%
  const audit = EffectRegistryKit.auditItemCoverage(itemsById, { deep: true });
  if (audit.deepSupportedCount !== audit.total) {
    throw new Error(
      `零白板门禁失败：深度覆盖 ${audit.deepSupportedCount}/${audit.total}，未支持=${JSON.stringify(audit.deepPartialIds)}`
    );
  }

  // 校验科技树覆盖与无环
  const techById = new Map(TECH_TREE.map((t) => [t.id, t]));
  const techUnlockedSet = new Set(["iron_sword"]);
  for (const t of TECH_TREE) {
    for (const req of t.requires) {
      if (!techById.has(req)) throw new Error(`科技 ${t.id} 的前置 ${req} 不存在`);
    }
    for (const matId of Object.keys(t.cost)) {
      if (!rawSet.has(matId)) throw new Error(`科技 ${t.id} 消耗非法素材 ${matId}`);
    }
    for (const rid of t.unlockRecipes) {
      if (!recipeByResult.has(rid)) throw new Error(`科技 ${t.id} 解锁的配方 ${rid} 不存在`);
      techUnlockedSet.add(rid);
    }
  }
  const missingFromTech = activeGearIds.filter((id) => !techUnlockedSet.has(id));
  if (missingFromTech.length > 0) {
    throw new Error(`以下活跃配方未被科技树/教程覆盖：${missingFromTech.join(", ")}`);
  }

  // 绑定真实原版遭遇与怪物贴图
  const encById = new Map((ORIG_FLOORS.encounters || []).map((e) => [e.id, e]));
  const zones = ZONES_SPEC.map((z) => {
    const encounters = z.encounterIds.map((eid) => {
      const e = encById.get(eid);
      if (!e) throw new Error(`原版遭遇不存在：${eid}`);
      return JSON.parse(JSON.stringify(e));
    });
    const bossEncounter = z.bossEncounterId ? JSON.parse(JSON.stringify(encById.get(z.bossEncounterId))) : null;
    if (z.bossEncounterId && !bossEncounter) throw new Error(`原版 Boss 遭遇不存在：${z.bossEncounterId}`);

    const allEnc = bossEncounter ? [...encounters, bossEncounter] : encounters;
    for (const e of allEnc) {
      for (const mon of e.enemies || []) {
        const rel = ORIG_MANIFEST.monsters && ORIG_MANIFEST.monsters[mon.image || mon.name];
        if (rel) assetManifest.monsters[mon.image || mon.name] = `../original_restore/${rel}`;
      }
    }
    return { ...z, encounters, bossEncounter };
  });

  const itemsAndRecipesPayload = {
    version: "1.0.0-extraction-mvp",
    rawMaterialIds,
    activeGearIds,
    totalItemCount: Object.keys(itemsById).length,
    recipeCount: recipes.length,
    deepCoverageRate: audit.deepCoverageRate,
    itemsById,
    recipes,
  };

  const techTreePayload = {
    branches: [
      { id: "forge", name: "锻造工坊", icon: "🔨", desc: "武器重装、拆解返还与初始耐力" },
      { id: "pack", name: "行囊缝纫", icon: "🎒", desc: "随身储物格、高阶/空洞包裹与球道速度" },
      { id: "alchemy", name: "炼金医务", icon: "⚗", desc: "生命上限、药水体系与战中应急撤离保物" },
      { id: "arcane", name: "秘典测绘", icon: "📜", desc: "配方掉率与稀有度分布、遗物槽位与深层区域" },
    ],
    nodes: TECH_TREE,
  };

  const zonesAndConfigPayload = {
    defaultSeed: "ext-mvp-001",
    opening: {
      maxHp: 60,
      maxStamina: 40,
      staminaRegenRate: 0.14,
      baseBallSpeed: 4.4,
      minLoopTime: 2.0,
      storageCapacity: 8,
      relicCols: 3,
      relicRows: 2,
      boardCols: 10,
      boardRows: 8,
      starterBagId: "leather_bag",
      starterBagPos: { x: 4, y: 3, rotation: 0 },
      starterBags: [
        { id: "leather_bag", x: 4, y: 3, rotation: 0 },
        { id: "pocket_bag", x: 4, y: 5, rotation: 0 },
      ],
      initialUnlockedRecipes: ["iron_sword"],
      tutorialMaterials: ["mat_iron", "mat_iron", "mat_wood"],
      emergencyKitMaterials: ["mat_iron", "mat_iron", "mat_wood"],
      baseSalvageRate: 0.50,
      baseRetreatKeepRatio: 0.60,
      baseCampHealPct: 0.25,
    },
    recipeDrop: {
      // 前期固定保底掉落队列：生命药水 → 便携口袋 → 圆盾 → 短刀
      pityQueue: ["health_potion_small", "pocket_bag", "buckler", "despair_blade"],
      baseScavengeChance: 0.30,
      baseBattleChance: 0.45,
      baseRarityWeights: { common: 86, rare: 12, epic: 2 },
    },
    raidPacing: {
      nodeWeights: { scavenge: 42, battle: 44, camp: 14 },
      battleWeightBonusPerStep: 5,
      retreatHpPenaltyPct: 0.12,
    },
    zones,
    assetManifest,
  };

  function writeDual(baseName, globalKey, data) {
    const jsonPath = path.join(OUT_DIR, `${baseName}.json`);
    const jsPath = path.join(OUT_DIR, `${baseName}.js`);
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), "utf8");
    const jsContent =
      `/* Auto-generated by build_extraction_data.js — DO NOT EDIT BY HAND */\n` +
      `(function (root) {\n` +
      `  const data = ${JSON.stringify(data)};\n` +
      `  if (typeof module === "object" && module.exports) module.exports = data;\n` +
      `  root.ExtractionData = root.ExtractionData || {};\n` +
      `  root.ExtractionData.${globalKey} = data;\n` +
      `})(typeof window !== "undefined" ? window : globalThis);\n`;
    fs.writeFileSync(jsPath, jsContent, "utf8");
  }

  writeDual("items_and_recipes", "ITEMS_AND_RECIPES", itemsAndRecipesPayload);
  writeDual("tech_tree", "TECH_TREE", techTreePayload);
  writeDual("zones_and_config", "ZONES_AND_CONFIG", zonesAndConfigPayload);

  console.log(
    `[build_extraction_data] 生成成功：${rawMaterialIds.length} 原素材 + ${activeGearIds.length} 零白板原版物品` +
    `（深度覆盖 ${(audit.deepCoverageRate * 100).toFixed(1)}%）、${recipes.length} 条闭环配方、` +
    `${TECH_TREE.length} 个科技节点、${zones.length} 大深度区域、${Object.keys(assetManifest.items).length} 物品贴图 / ${Object.keys(assetManifest.monsters).length} 怪物贴图。`
  );
}

main();
