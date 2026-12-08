/* ============================================================
 * extraction_mvp/core/recipe_manager.js —— 隐藏蓝图解锁、实体卷轴掉落与折旧拆解内核（v2.0 零 DOM）
 *
 * v2.0 搜打撤核心改动：
 *   - 探索掉落的配方不再当场永久解锁，而是掉落「实体蓝图卷轴（bp_<id>，1×1 占格）」
 *   - 只有将卷轴安全带回基地，或在战败时已放入「加密安全箱」，才调用 unlock() 永久习得
 *   - 掉率与高阶稀有度权重同时受「基地科技树」与「本趟深入贪心倍率」双重调控
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      CraftKit: require("../../portable_kit/lib/craft.js"),
    };
  } else {
    deps = {
      CraftKit: root.CraftKit,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionCore = root.ExtractionCore || {};
  root.ExtractionCore.RecipeManager = api.RecipeManager;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { CraftKit } = deps;

  class RecipeManager {
    constructor(opts) {
      const o = opts || {};
      this.recipes = o.recipes || [];
      this.itemsById = o.itemsById || {};
      this.dropConfig = o.dropConfig || {
        pityQueue: ["health_potion_small", "pocket_bag", "buckler", "despair_blade"],
        baseScavengeChance: 0.34,
        baseBattleChance: 0.48,
        baseRarityWeights: { common: 84, rare: 13, epic: 3 },
      };

      this.recipeById = new Map();
      for (const r of this.recipes) {
        this.recipeById.set(r.recipeId || r.resultId, r);
      }

      this.unlocked = new Set(o.initialUnlocked || ["iron_sword"]);
      this.unlockHistory = [...this.unlocked].map((id) => ({ recipeId: id, source: "tutorial" }));
    }

    getRecipe(recipeId) {
      return this.recipeById.get(recipeId) || null;
    }

    isUnlocked(recipeId) {
      return this.unlocked.has(recipeId);
    }

    getUnlockedIds() {
      return [...this.unlocked];
    }

    getProgress() {
      return {
        unlocked: this.unlocked.size,
        total: this.recipes.length,
        ratio: this.recipes.length ? +(this.unlocked.size / this.recipes.length).toFixed(4) : 1,
      };
    }

    unlock(recipeId, source) {
      const r = this.recipeById.get(recipeId);
      if (!r) return { ok: false, reason: `未知配方：${recipeId}` };
      if (this.unlocked.has(recipeId)) {
        return { ok: true, newlyUnlocked: false, recipe: r };
      }
      this.unlocked.add(recipeId);
      this.unlockHistory.push({ recipeId, source: source || "extracted_scroll" });
      return { ok: true, newlyUnlocked: true, recipe: r };
    }

    getVisibleRecipes(ownedItems, opts) {
      const o = opts || {};
      return CraftKit.listAvailableRecipes(this.recipes, ownedItems, {
        requireUnlocked: true,
        unlockedRecipeIds: this.unlocked,
        showAll: o.showAll !== false,
        isEligible: o.isEligible,
      });
    }

    // 计算当前有效配方稀有度权重分布（基地科技 + 区域深度 + 深入贪心倍率）
    getEffectiveDropProfile(zone, techBonuses, greedTier) {
      const tb = techBonuses || {};
      const gt = greedTier || { bpChanceBonus: 0, highTierBonus: 0 };
      const baseWeights = tb.rarityWeightsOverride || this.dropConfig.baseRarityWeights || { common: 84, rare: 13, epic: 3 };
      const zBonus = (zone && zone.rarityBonus) || {};
      const highB = gt.highTierBonus || 0;
      const weights = {
        common: Math.max(4, (baseWeights.common || 0) + (zBonus.common || 0) - highB),
        rare: Math.max(2, (baseWeights.rare || 0) + (zBonus.rare || 0) + Math.round(highB * 0.65)),
        epic: Math.max(1, (baseWeights.epic || 0) + (zBonus.epic || 0) + Math.round(highB * 0.35)),
      };
      const total = weights.common + weights.rare + weights.epic;
      const bonusChance = (tb.recipeDropRateBonus || 0) + (gt.bpChanceBonus || 0);
      return {
        scavengeChance: Math.min(0.95, (this.dropConfig.baseScavengeChance || 0.34) + bonusChance),
        battleChance: Math.min(0.98, (this.dropConfig.baseBattleChance || 0.48) + bonusChance),
        weights,
        ratios: {
          common: +(weights.common / total).toFixed(3),
          rare: +(weights.rare / total).toFixed(3),
          epic: +(weights.epic / total).toFixed(3),
        },
      };
    }

    // 探索节点/战斗掉落【实体蓝图卷轴】（不直接永久解锁！必须带回基地或塞入安全箱才解锁）
    rollBlueprintScroll(rng, sourceKind, zone, techBonuses, opts) {
      const o = opts || {};
      const exclude = o.excludeRecipeIds instanceof Set ? o.excludeRecipeIds : new Set(o.excludeRecipeIds || []);
      const profile = this.getEffectiveDropProfile(zone, techBonuses, o.greedTier);

      // 1) 前期保底队列：查找首个「既未永久解锁、又不在本趟已拾取卷轴中」的必需品配方
      const pityQueue = this.dropConfig.pityQueue || [];
      const nextPityId = pityQueue.find((id) => !this.unlocked.has(id) && !exclude.has(id));
      if (nextPityId) {
        const isFirstPity = nextPityId === pityQueue[0];
        const pityChance = o.forcePity || isFirstPity ? 1.0 : (sourceKind === "battle" ? 0.88 : 0.70);
        if (rng.chance(pityChance)) {
          const recipe = this.recipeById.get(nextPityId);
          return {
            dropped: true,
            isPity: true,
            tier: recipe.dropTier || recipe.rarity,
            recipeId: nextPityId,
            scrollItemId: `bp_${nextPityId}`,
            recipe,
          };
        }
      }

      // 2) 常规按概率掉落（受基地科技 + 深入贪心倍率加成）
      const chance = o.guaranteed
        ? 1.0
        : (sourceKind === "battle" ? profile.battleChance : profile.scavengeChance);
      if (!rng.chance(chance)) {
        return { dropped: false, reason: "NO_DROP" };
      }

      // 3) 过滤仍未解锁且不在本趟已捡卷轴中的配方
      const lockedByTier = { common: [], rare: [], epic: [] };
      for (const r of this.recipes) {
        const key = r.recipeId || r.resultId;
        if (this.unlocked.has(key) || exclude.has(key)) continue;
        const tier = lockedByTier[r.dropTier] ? r.dropTier : "common";
        lockedByTier[tier].push(r);
      }

      const availableTiers = Object.entries(lockedByTier).filter(([, list]) => list.length > 0);
      if (availableTiers.length === 0) {
        return { dropped: false, allUnlocked: true, fallbackMaterial: "mat_crystal" };
      }

      const weightedTiers = availableTiers.map(([tier]) => ({
        tier,
        weight: profile.weights[tier] || 1,
      }));
      const pickedTier = rng.weighted(weightedTiers).tier;
      const pickedRecipe = rng.choice(lockedByTier[pickedTier]);
      const recipeId = pickedRecipe.recipeId || pickedRecipe.resultId;
      return {
        dropped: true,
        isPity: false,
        tier: pickedTier,
        recipeId,
        scrollItemId: `bp_${recipeId}`,
        recipe: pickedRecipe,
      };
    }

    // 预览成品折旧拆解结果（默认 50%，淬火熔炉升至 65%）
    previewSalvage(itemId, salvageRate) {
      const def = this.itemsById[itemId];
      if (!def) return { ok: false, reason: "未知物品" };
      if (def.type === "material" || def.type === "blueprint") return { ok: false, reason: "素材或蓝图卷轴无需拆解" };
      const recipe = this.recipeById.get(itemId);
      if (!recipe || !recipe.salvageRootMaterials || !recipe.salvageRootMaterials.length) {
        return { ok: false, reason: "该物品无对应拆解原料表" };
      }
      const rate = salvageRate != null ? salvageRate : 0.50;
      const yieldIds = CraftKit.computeSalvageYield(recipe.salvageRootMaterials, {
        rate,
        minReturn: 1,
      });
      const counts = {};
      for (const mid of yieldIds) counts[mid] = (counts[mid] || 0) + 1;
      return {
        ok: true,
        itemId,
        itemName: def.name,
        rate,
        rootMaterials: [...recipe.salvageRootMaterials],
        yieldIds,
        yieldCounts: counts,
      };
    }

    serialize() {
      return {
        unlocked: [...this.unlocked],
        unlockHistory: this.unlockHistory.slice(-80),
      };
    }

    restore(data) {
      if (!data) return;
      this.unlocked = new Set(Array.isArray(data.unlocked) && data.unlocked.length ? data.unlocked : ["iron_sword"]);
      this.unlockHistory = Array.isArray(data.unlockHistory) ? [...data.unlockHistory] : [];
    }
  }

  return { RecipeManager };
});
