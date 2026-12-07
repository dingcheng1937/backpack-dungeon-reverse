/* ============================================================
 * mvp_prototype/core/crafting.js —— 跨容器物品合成引擎（零 DOM）
 *
 * 职责：
 *   - 联合扫描暂存区（优先消耗）与背包网格内的材料
 *   - 输出配方状态列表（可合成自动置顶、逐项展示 已有/需要 数量与产物耐久/次数）
 *   - 原子扣料 → 生成带完整耐久/次数属性的产物实例 → 优先自动放入背包，
 *     若背包空间不足则自动放入暂存区并返回明确的空间提示
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      createItemInstance: require("./backpack.js").createItemInstance,
    };
  } else {
    deps = {
      createItemInstance: root.MvpCore.createItemInstance,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpCore = root.MvpCore || {};
  root.MvpCore.Crafting = api;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { createItemInstance } = deps;

  function countOwnedMaterials(backpack, stash) {
    const counts = new Map();
    for (const it of stash || []) {
      counts.set(it.itemId, (counts.get(it.itemId) || 0) + 1);
    }
    for (const it of (backpack && backpack.entries) || []) {
      counts.set(it.itemId, (counts.get(it.itemId) || 0) + 1);
    }
    return counts;
  }

  function groupIngredients(ingredients) {
    const map = new Map();
    for (const id of ingredients || []) {
      map.set(id, (map.get(id) || 0) + 1);
    }
    return map;
  }

  function listRecipes(recipes, itemsById, backpack, stash) {
    const owned = countOwnedMaterials(backpack, stash);
    const out = [];

    for (const recipe of recipes || []) {
      const reqMap = groupIngredients(recipe.ingredients);
      const ingredientStatus = [];
      let canCraft = true;

      for (const [itemId, need] of reqMap.entries()) {
        const have = owned.get(itemId) || 0;
        const def = itemsById[itemId];
        if (have < need) canCraft = false;
        ingredientStatus.push({
          itemId,
          name: def ? def.name : itemId,
          need,
          have,
          enough: have >= need,
        });
      }

      const resultDef = itemsById[recipe.resultId] || null;
      out.push({
        recipe,
        resultDef,
        canCraft,
        ingredientStatus,
      });
    }

    // 可合成配方置顶，其余按配置表原顺序
    out.sort((a, b) => (a.canCraft === b.canCraft ? 0 : a.canCraft ? -1 : 1));
    return out;
  }

  function craftRecipe(opts) {
    const { recipeId, recipes, itemsById, backpack, stash, nextUid } = opts;
    const recipe = (recipes || []).find((r) => r.id === recipeId);
    if (!recipe) {
      return { ok: false, code: "UNKNOWN_RECIPE", reason: "未找到对应配方" };
    }
    const resultDef = itemsById[recipe.resultId];
    if (!resultDef) {
      return { ok: false, code: "UNKNOWN_RESULT", reason: "配方产物定义缺失" };
    }

    const reqMap = groupIngredients(recipe.ingredients);
    const owned = countOwnedMaterials(backpack, stash);
    for (const [itemId, need] of reqMap.entries()) {
      if ((owned.get(itemId) || 0) < need) {
        const missingDef = itemsById[itemId];
        return {
          ok: false,
          code: "MISSING_MATERIALS",
          reason: `缺少材料：${missingDef ? missingDef.name : itemId}`,
        };
      }
    }

    // 1) 按“暂存区优先 → 背包其次”原子挑选要消耗的材料
    const consumed = [];
    for (const [itemId, need] of reqMap.entries()) {
      let left = need;
      for (let i = stash.length - 1; i >= 0 && left > 0; i--) {
        if (stash[i].itemId === itemId) {
          const [rm] = stash.splice(i, 1);
          consumed.push({ source: "stash", item: rm });
          left--;
        }
      }
      if (left > 0) {
        const bpMatches = backpack.entries.filter((e) => e.itemId === itemId);
        for (const m of bpMatches) {
          if (left <= 0) break;
          const rm = backpack.remove(m.uid);
          if (rm) {
            consumed.push({ source: "backpack", item: rm });
            left--;
          }
        }
      }
    }

    // 2) 生成产物实例（继承耐久度与使用次数）
    const inheritOpts = {};
    if (recipe.inheritMods) {
      if (recipe.inheritMods.durability != null) inheritOpts.durability = recipe.inheritMods.durability;
      if (recipe.inheritMods.charges != null) inheritOpts.charges = recipe.inheritMods.charges;
    }
    const product = createItemInstance(resultDef, nextUid(), inheritOpts);

    // 3) 优先自动放进背包空位；若背包空间不足，退回暂存区并给出明确提示
    const fit = backpack.findFirstFit(product, 0);
    let placedIn = "stash";
    let spaceWarning = "";
    if (fit) {
      backpack.place(product, fit.x, fit.y, fit.rot);
      placedIn = "backpack";
    } else {
      stash.push(product);
      placedIn = "stash";
      spaceWarning = `背包空间不足，已将【${resultDef.name}】放入暂存区`;
    }

    return {
      ok: true,
      recipe,
      product,
      resultDef,
      consumed,
      placedIn,
      spaceWarning,
    };
  }

  return { listRecipes, craftRecipe, countOwnedMaterials };
});
