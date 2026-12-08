/* ============================================================
 * extraction_mvp/core/recipe_manager.js —— 隐藏蓝图解锁、节奏掉落与折旧拆解内核（零 DOM）
 *
 * 消费 portable_kit/lib/craft.js：
 *   - 初始配方全隐藏，仅解锁教程配方（铁剑）
 *   - 前期固定保底掉落必需品配方（生命药水 → 便携口袋 → 圆盾 → 短刀）
 *   - 常规探索优先掉落 COMMON，零星出高阶，概率分布受基地科技树动态调控
 *   - 基地 50%（科技升至 65%）确定性折旧拆解返还原素材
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
        baseScavengeChance: 0.30,
        baseBattleChance: 0.45,
        baseRarityWeights: { common: 86, rare: 12, epic: 2 },
      };

      this.recipeById = new Map();
      for (const r of this.recipes) {
        this.recipeById.set(r.recipeId || r.resultId, r);
      }

      this.unlocked = new Set(o.initialUnlocked || ["iron_sword"]);
      this.pityIndex = 0;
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
      this.unlockHistory.push({ recipeId, source: source || "drop" });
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

    // 计算当前有效配方稀有度权重分布（基地科技 + 区域深度加成）
    getEffectiveDropProfile(zone, techBonuses) {
      const tb = techBonuses || {};
      const baseWeights = tb.rarityWeightsOverride || this.dropConfig.baseRarityWeights || { common: 86, rare: 12, epic: 2 };
      const zBonus = (zone && zone.rarityBonus) || {};
      const weights = {
        common: Math.max(4, (baseWeights.common || 0) + (zBonus.common || 0)),
        rare: Math.max(2, (baseWeights.rare || 0) + (zBonus.rare || 0)),
        epic: Math.max(1, (baseWeights.epic || 0) + (zBonus.epic || 0)),
      };
      const total = weights.common + weights.rare + weights.epic;
      return {
        scavengeChance: Math.min(0.92, (this.dropConfig.baseScavengeChance || 0.30) + (tb.recipeDropRateBonus || 0)),
        battleChance: Math.min(0.95, (this.dropConfig.baseBattleChance || 0.45) + (tb.recipeDropRateBonus || 0)),
        weights,
        ratios: {
          common: +(weights.common / total).toFixed(3),
          rare: +(weights.rare / total).toFixed(3),
          epic: +(weights.epic / total).toFixed(3),
        },
      };
    }

    // 探索节点/战斗掉落配方卷轴
    rollBlueprintDrop(rng, sourceKind, zone, techBonuses, opts) {
      const o = opts || {};
      const profile = this.getEffectiveDropProfile(zone, techBonuses);

      // 1) 优先处理前期固定保底队列（生命药水 → 便携口袋 → 圆盾 → 短刀）
      const pityQueue = this.dropConfig.pityQueue || [];
      while (this.pityIndex < pityQueue.length && this.unlocked.has(pityQueue[this.pityIndex])) {
        this.pityIndex += 1;
      }
      if (this.pityIndex < pityQueue.length) {
        // 第 1 件生命药水在首次探索/战斗直接 100% 保底触发，其余保底以高概率尽快发放到手
        const pityChance = o.forcePity || this.pityIndex === 0 ? 1.0 : (sourceKind === "battle" ? 0.85 : 0.65);
        if (rng.chance(pityChance)) {
          const targetId = pityQueue[this.pityIndex];
          this.pityIndex += 1;
          const res = this.unlock(targetId, "pity_drop");
          if (res.ok && res.newlyUnlocked) {
            return { dropped: true, isPity: true, recipeId: targetId, recipe: res.recipe };
          }
        }
      }

      // 2) 常规按概率掉落（受基地科技加成）
      const chance = o.guaranteed
        ? 1.0
        : (sourceKind === "battle" ? profile.battleChance : profile.scavengeChance);
      if (!rng.chance(chance)) {
        return { dropped: false, reason: "NO_DROP" };
      }

      // 3) 过滤仍未解锁的配方，按稀有度分桶
      const lockedByTier = { common: [], rare: [], epic: [] };
      for (const r of this.recipes) {
        const key = r.recipeId || r.resultId;
        if (this.unlocked.has(key)) continue;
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
      this.unlock(recipeId, `raid_${sourceKind}`);
      return {
        dropped: true,
        isPity: false,
        tier: pickedTier,
        recipeId,
        recipe: pickedRecipe,
      };
    }

    // 预览成品折旧拆解结果（默认 50%，淬火熔炉升至 65%）
    previewSalvage(itemId, salvageRate) {
      const def = this.itemsById[itemId];
      if (!def) return { ok: false, reason: "未知物品" };
      if (def.type === "material") return { ok: false, reason: "原素材无需拆解" };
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
        pityIndex: this.pityIndex,
        unlockHistory: this.unlockHistory.slice(-80),
      };
    }

    restore(data) {
      if (!data) return;
      this.unlocked = new Set(Array.isArray(data.unlocked) && data.unlocked.length ? data.unlocked : ["iron_sword"]);
      this.pityIndex = Number(data.pityIndex) || 0;
      this.unlockHistory = Array.isArray(data.unlockHistory) ? [...data.unlockHistory] : [];
    }
  }

  return { RecipeManager };
});
