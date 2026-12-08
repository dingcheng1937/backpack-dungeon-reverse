/* ============================================================
 * mvp_prototype/core/crafting.js —— 跨容器物品合成与高阶改造引擎（零 DOM）
 *
 * 职责：
 *   - 联合扫描暂存区（优先消耗）与背包网格内的原料/底材
 *   - 支持高阶改造配方（upgradeFrom）：保留底材在背包中的原格位优先原地替换，
 *     并返回 replacedUid 供上层自动继承手槽绑定
 *   - 接入局外据点“精密装配台”加成（产物自动获得额外最大耐久与次数）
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

  function listRecipes(recipes, itemsById, backpack, stash, metaBonuses) {
    const owned = countOwnedMaterials(backpack, stash);
    const bonuses = metaBonuses || {};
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
      const isWeapon = resultDef && resultDef.type === "weapon";
      const previewDur =
        resultDef && resultDef.maxDurability != null
          ? resultDef.maxDurability + (isWeapon ? bonuses.craftDurabilityBonus || 0 : 0)
          : null;
      const previewChg =
        resultDef && resultDef.maxCharges != null
          ? resultDef.maxCharges + (isWeapon ? bonuses.craftChargesBonus || 0 : 0)
          : null;

      out.push({
        recipe,
        resultDef,
        canCraft,
        ingredientStatus,
        previewDurability: previewDur,
        previewCharges: previewChg,
      });
    }

    // 可合成置顶，其次高阶改造优先于普通拼装
    out.sort((a, b) => {
      if (a.canCraft !== b.canCraft) return a.canCraft ? -1 : 1;
      const aUpg = a.recipe.group === "upgrade" ? 1 : 0;
      const bUpg = b.recipe.group === "upgrade" ? 1 : 0;
      return bUpg - aUpg;
    });
    return out;
  }

  function craftRecipe(opts) {
    const { recipeId, recipes, itemsById, backpack, stash, nextUid, metaBonuses } = opts;
    const bonuses = metaBonuses || {};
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

    // 1) 原子扣料：若为高阶改造底材(upgradeFrom)则优先消耗背包中的原件并记住其位置
    const consumed = [];
    let preferredPos = null;
    let replacedUid = null;

    for (const [itemId, need] of reqMap.entries()) {
      let left = need;

      // 改造底材优先从背包取走以便原地替换为高阶件
      if (recipe.upgradeFrom && itemId === recipe.upgradeFrom) {
        const bpBase = backpack.entries.find((e) => e.itemId === itemId);
        if (bpBase && left > 0) {
          preferredPos = { x: bpBase.x, y: bpBase.y, rot: bpBase.rot };
          replacedUid = bpBase.uid;
          const rm = backpack.remove(bpBase.uid);
          if (rm) {
            consumed.push({ source: "backpack", item: rm });
            left--;
          }
        }
      }

      // 其余材料按“暂存区优先 → 背包其次”消耗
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

    // 2) 生成产物实例（融合装配台据点加成）
    const inheritOpts = {};
    if (resultDef.type === "weapon") {
      if (resultDef.maxDurability != null && bonuses.craftDurabilityBonus) {
        inheritOpts.bonusMaxDurability = bonuses.craftDurabilityBonus;
      }
      if (resultDef.maxCharges != null && bonuses.craftChargesBonus) {
        inheritOpts.bonusMaxCharges = bonuses.craftChargesBonus;
      }
    }
    if (recipe.inheritMods) {
      if (recipe.inheritMods.durability != null) inheritOpts.durability = recipe.inheritMods.durability;
      if (recipe.inheritMods.charges != null) inheritOpts.charges = recipe.inheritMods.charges;
    }
    const product = createItemInstance(resultDef, nextUid(), inheritOpts);

    // 3) 优先原地放回（改造场景）→ 其次自动寻位放入背包 → 满包回退暂存区
    let placedIn = "stash";
    let spaceWarning = "";
    if (preferredPos && backpack.canPlace(product, preferredPos.x, preferredPos.y, preferredPos.rot).ok) {
      backpack.place(product, preferredPos.x, preferredPos.y, preferredPos.rot);
      placedIn = "backpack";
    } else {
      const fit = backpack.findFirstFit(product, 0);
      if (fit) {
        backpack.place(product, fit.x, fit.y, fit.rot);
        placedIn = "backpack";
      } else {
        stash.push(product);
        placedIn = "stash";
        spaceWarning = `背包空间不足，已将【${resultDef.name}】放入暂存区`;
      }
    }

    return {
      ok: true,
      recipe,
      product,
      resultDef,
      consumed,
      replacedUid,
      placedIn,
      spaceWarning,
    };
  }

  return { listRecipes, craftRecipe, countOwnedMaterials };
});
