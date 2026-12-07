/* ============================================================
 * vertical_slice/data/slice_data.js —— 切片纯数据配置层
 *
 * 设计纪律：
 *   引擎代码不写死任何具体物品 ID、配方或怪物数值。
 *   改字符画、加配方、调怪物血量/攻速、改商店权重，只需编辑本文件。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.SliceData = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const RARITY_META = {
    common: { name: "普通", color: "#8b949e", weight: 58 },
    rare: { name: "稀有", color: "#58a6ff", weight: 30 },
    epic: { name: "史诗", color: "#bc8cff", weight: 12 },
  };

  // 16 件脱敏原创物品（数据结构与原游戏 100% 同构）
  const ITEMS = {
    // ---------- 背包（底层容器，决定外轮廓球道） ----------
    explorer_bag: {
      id: "explorer_bag",
      name: "探险者背包",
      shortName: "探险包",
      type: "bag",
      rarity: "common",
      price: 10,
      color: "#1f6feb",
      shapePattern: "▣▣▣\n▣▣▣\n▣▣▣",
      bagEffect: { type: "armor_on_trigger", value: 2 },
      desc: "3×3 容器；上方武器触发时获得 2 点护甲",
    },
    swift_pouch: {
      id: "swift_pouch",
      name: "疾风小袋",
      shortName: "疾风袋",
      type: "bag",
      rarity: "common",
      price: 8,
      color: "#2ea043",
      shapePattern: "▣▣",
      bagEffect: { type: "speed", value: 0.5 },
      desc: "2×1 容器；球经过本包边缘时速度 +50%",
    },
    corner_pack: {
      id: "corner_pack",
      name: "折角战术包",
      shortName: "折角包",
      type: "bag",
      rarity: "rare",
      price: 11,
      color: "#388bfd",
      shapePattern: "▣□\n▣▣",
      bagEffect: { type: "turn_armor", value: 3 },
      desc: "L 型 3 格；制造额外拐角，球过拐角 +3 护甲",
    },
    royal_satchel: {
      id: "royal_satchel",
      name: "王室行囊",
      shortName: "王室包",
      type: "bag",
      rarity: "epic",
      price: 18,
      color: "#a371f7",
      shapePattern: "▣▣\n▣▣",
      recipe: ["swift_pouch", "leather_strap"],
      bagEffect: { type: "speed_and_stamina", speed: 0.65, stamina: 6 },
      desc: "合成升级包：2×2，球经过加速 +65%，上方触发回 6 体力",
    },

    // ---------- 武器（上层内容，触发孔贴合球道边） ----------
    iron_dagger: {
      id: "iron_dagger",
      name: "铁匕首",
      shortName: "匕首",
      type: "weapon",
      rarity: "common",
      price: 6,
      color: "#d29922",
      shapePattern: "◉\n▣\n▣",
      trigger: {
        damage: 8,
        damageType: "physical",
        staminaCost: 8,
        critRate: 15,
        critDamage: 175,
      },
      desc: "1×2 轻武器：8 伤 / 8 体力 / 15% 暴击",
    },
    oak_sword: {
      id: "oak_sword",
      name: "橡木长剑",
      shortName: "长剑",
      type: "weapon",
      rarity: "common",
      price: 7,
      color: "#e3b341",
      shapePattern: "◉\n▣\n▣\n▣",
      trigger: {
        damage: 13,
        damageType: "physical",
        staminaCost: 12,
        critRate: 10,
        critDamage: 180,
      },
      desc: "1×3 中武器：13 伤 / 12 体力",
    },
    poison_fang: {
      id: "poison_fang",
      name: "剧毒尖牙",
      shortName: "毒牙",
      type: "weapon",
      rarity: "common",
      price: 8,
      color: "#3fb950",
      shapePattern: "◉\n▣\n▣",
      trigger: {
        damage: 5,
        damageType: "physical",
        staminaCost: 8,
        critRate: 10,
        critDamage: 160,
        applyEnemyStatus: { poison: 3 },
      },
      desc: "1×2 毒武：5 伤 + 挂 3 层中毒",
    },
    ember_wand: {
      id: "ember_wand",
      name: "余烬短杖",
      shortName: "火杖",
      type: "weapon",
      rarity: "rare",
      price: 10,
      color: "#f0883e",
      shapePattern: "◆\n▣\n▣",
      trigger: {
        damage: 11,
        damageType: "magic",
        staminaCost: 6,
        manaCost: 1,
        critRate: 15,
        critDamage: 200,
        applyEnemyStatus: { burn: 4 },
      },
      desc: "1×2 法杖：耗 1 法力，11 魔伤 + 4 层燃烧（无视部分慢速）",
    },
    greatsword: {
      id: "greatsword",
      name: "重锻巨剑",
      shortName: "巨剑",
      type: "weapon",
      rarity: "epic",
      price: 18,
      color: "#f85149",
      shapePattern: "◉\n▣\n▣\n▣",
      recipe: ["oak_sword", "power_sigil"],
      trigger: {
        damage: 28,
        damageType: "physical",
        staminaCost: 16,
        critRate: 25,
        critDamage: 210,
      },
      desc: "合成武器（长剑+力量印记）：28 高伤 / 25% 暴击",
    },
    venom_blade: {
      id: "venom_blade",
      name: "蚀骨双刃",
      shortName: "蚀骨刃",
      type: "weapon",
      rarity: "epic",
      price: 17,
      color: "#26a641",
      shapePattern: "◉\n▣\n▣\n◆",
      recipe: ["iron_dagger", "poison_fang"],
      trigger: {
        damage: 13,
        damageType: "physical",
        staminaCost: 9,
        critRate: 20,
        critDamage: 190,
        applyEnemyStatus: { poison: 5 },
      },
      desc: "合成武器（匕首+毒牙）：上下双触发孔！13 伤 + 5 层中毒",
    },

    // ---------- 饰品 / Buff 介质（上层内容，不靠触发孔，靠 ☆◇○ 给邻居接线） ----------
    power_sigil: {
      id: "power_sigil",
      name: "力量印记",
      shortName: "力印",
      type: "accessory",
      rarity: "common",
      price: 7,
      color: "#da3633",
      shapePattern: "☆▣☆",
      desc: "1×1 饰品：左右 ☆ 位武器获得 +2 力量与 +30% 暴伤（可合成巨剑）",
    },
    lucky_charm: {
      id: "lucky_charm",
      name: "共鸣护符",
      shortName: "护符",
      type: "accessory",
      rarity: "rare",
      price: 9,
      color: "#58a6ff",
      shapePattern: "◇▣○\n□▣□",
      desc: "1×2 饰品：左侧 ◇ 加暴击率，右侧 ○ 触发补 2 法力",
    },
    leather_strap: {
      id: "leather_strap",
      name: "加固皮带",
      shortName: "皮带",
      type: "accessory",
      rarity: "common",
      price: 5,
      color: "#9e6a03",
      shapePattern: "▣☆",
      desc: "1×1 配件：右侧 ☆ 增幅邻居，且可与疾风小袋合成王室行囊",
    },

    // ---------- 遗物（全局被动，不占网格；含互斥升级链） ----------
    corner_emblem: {
      id: "corner_emblem",
      name: "拐角徽章",
      shortName: "拐角徽",
      type: "relic",
      rarity: "rare",
      price: 12,
      color: "#d29922",
      shapePattern: "▣",
      relicEffect: { type: "strength_on_turn", value: 1 },
      desc: "遗物：球每次经过轨道拐角，玩家获得 +1 力量",
    },
    haste_feather: {
      id: "haste_feather",
      name: "疾走之羽",
      shortName: "疾走羽",
      type: "relic",
      rarity: "rare",
      price: 12,
      color: "#39c5cf",
      shapePattern: "▣",
      relicEffect: { type: "loop_speed_bonus", value: 0.25, max: 1.5 },
      desc: "遗物：每跑完 1 圈球速 +25%（最高 +150%）",
    },
    storm_feather: {
      id: "storm_feather",
      name: "风暴之羽",
      shortName: "风暴羽",
      type: "relic",
      rarity: "epic",
      price: 22,
      color: "#bc8cff",
      shapePattern: "▣",
      recipe: ["haste_feather", "power_sigil"],
      relicEffect: { type: "loop_speed_and_turn_boost", loopBonus: 0.4, max: 2.2, turnBoost: 0.5, turnDuration: 0.6 },
      desc: "合成遗物（疾走之羽+力量印记，与疾走之羽互斥）：完圈 +40% 速且过拐角临时提速 +50%",
    },
  };

  // Buff 点规则（直接喂给 DamageKit.buildBuffPackages）
  const BUFF_RULES = {
    star: (n) => ({ strength: n * 2, critDamageBonus: n * 30 }),
    diamondBuff: (n) => ({ critChance: n * 15 }),
    diamond: (n) => ({ critChance: n * 15 }),
    circleBuff: (n) => ({ mana: n * 2 }),
    circle: (n) => ({ mana: n * 2 }),
  };

  // 从物品表自动派生全部配方列表（数据驱动，不手写第二份）
  const RECIPES = Object.values(ITEMS)
    .filter((it) => Array.isArray(it.recipe) && it.recipe.length > 0)
    .map((it) => ({
      resultId: it.id,
      name: it.name,
      type: it.type,
      ingredients: [...it.recipe],
    }));

  // 3 层关卡配置（普通 → 精英 → Boss）
  const FLOORS = [
    {
      floor: 1,
      tier: "normal",
      name: "第 1 层 · 洞穴史莱姆",
      enemy: {
        id: "cave_slime",
        name: "洞穴史莱姆",
        maxHp: 85,
        initialArmor: 0,
        attack: 8,
        attackInterval: 2.5,
        skillInterval: 0,
        skill: null,
      },
      rewardGold: 14,
    },
    {
      floor: 2,
      tier: "elite",
      name: "第 2 层 · 铁甲哨兵（精英）",
      enemy: {
        id: "iron_sentinel",
        name: "铁甲哨兵",
        maxHp: 145,
        initialArmor: 12,
        attack: 10,
        attackInterval: 2.3,
        skillInterval: 5.0,
        skill: { type: "gain_armor", value: 6, label: "举盾 +6 护甲" },
      },
      rewardGold: 18,
    },
    {
      floor: 3,
      tier: "boss",
      name: "第 3 层 · 地牢守望者（Boss）",
      enemy: {
        id: "dungeon_warden",
        name: "地牢守望者",
        maxHp: 215,
        initialArmor: 10,
        attack: 13,
        attackInterval: 2.2,
        skillInterval: 4.8,
        skill: { type: "apply_poison", value: 2, label: "毒雾 +2 中毒" },
      },
      rewardGold: 30,
    },
  ];

  const SHOP_CONFIG = {
    slotCount: 4,
    baseRefreshCost: 2,
    refreshCostStep: 1,
    sellRate: 0.5,
    // 商店可刷出的非纯合成专属商品池
    poolIds: Object.values(ITEMS)
      .filter((it) => !it.recipe)
      .map((it) => it.id),
  };

  // 开局配置（6×5 棋盘，开局即具备：连通双包 + Buff 接线 + 两条立即可体验的合成配方）
  const INITIAL_RUN = {
    cols: 6,
    rows: 5,
    playerMaxHp: 100,
    playerHp: 100,
    maxStamina: 100,
    staminaRegenRate: 0.24, // 每秒恢复 24% 最大体力
    gold: 16,
    baseBallSpeed: 3.4,
    minLoopTime: 0.45,
    bags: [
      { uid: "bag_init_1", id: "explorer_bag", x: 1, y: 1, rotation: 0 },
      { uid: "bag_init_2", id: "swift_pouch", x: 4, y: 1, rotation: 0 },
    ],
    items: [
      { uid: "item_init_1", id: "oak_sword", x: 1, y: 1, rotation: 0 },
      { uid: "item_init_2", id: "iron_dagger", x: 2, y: 1, rotation: 0 },
      { uid: "item_init_3", id: "power_sigil", x: 3, y: 1, rotation: 0 },
    ],
    storage: [
      { uid: "stor_init_1", id: "leather_strap", x: 0, y: 0, rotation: 0 },
    ],
    relics: [],
    temporary: [],
  };

  return {
    RARITY_META,
    ITEMS,
    BUFF_RULES,
    RECIPES,
    FLOORS,
    SHOP_CONFIG,
    INITIAL_RUN,
  };
});
