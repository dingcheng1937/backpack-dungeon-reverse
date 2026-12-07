/* ============================================================
 * craft.js —— 多容器事务合成与互斥演化组引擎（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   1) 发现式配方列表：持有任一原料即浮现，可合成配方自动置顶
 *   2) 跨多容器智能选料：按优先级扣闲置区再扣装备区，空容器优先于非空容器
 *   3) 容器守卫拦截：例如非空背包不可被合成吞掉
 *   4) 事务式扣料与一键回滚：适配"从配方卡片拖出产物 → 落格提交/取消回滚"
 *   5) 并查集互斥组：自动把升级/转化链上的同源物品归为互斥池
 *
 * 来源：背包地牢 reverse_fmt/index-BMaoztIh.js:118365 collectAvailableCraftMaterials、
 *       :118414 resolveCraftMaterials、:118430 getAvailableCraftRecipes、
 *       :118474 consumeCraftMaterials、
 *       reverse_fmt/containerResize-D1RrDUGu.js:20899 ItemUnionFind / buildMutuallyExclusiveRelicGroupById
 * 提炼改动：脱离 Vue ref 与背包地牢固定数据结构，容器列表、优先级与守卫函数均可注入。
 *
 * 用法：
 *   const list = CraftKit.listAvailableRecipes(recipes, ownedItems);
 *   const tx = new CraftKit.CraftTransaction();
 *   const res = tx.begin(recipe, containers, { isContainerEmpty });
 *   // 玩家取消拖拽：const restored = tx.rollback();
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.CraftKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const DEFAULT_PRIORITY = {
    storage: 0,
    temporary: 1,
    items: 2,
    bags_empty: 3,
    bags: 4,
    relics: 5,
  };

  function countById(items) {
    const counts = new Map();
    for (const it of items || []) {
      const id = typeof it === "string" ? it : it.id;
      counts.set(id, (counts.get(id) || 0) + 1);
    }
    return counts;
  }

  // 支持重复原料，如 ["coin", "coin"]
  function checkCanCraft(ingredients, ownedCounts) {
    const req = new Map();
    for (const id of ingredients || []) req.set(id, (req.get(id) || 0) + 1);
    for (const [id, need] of req.entries()) {
      if ((ownedCounts.get(id) || 0) < need) return false;
    }
    return true;
  }

  // 发现式配方列表（对齐 getAvailableCraftRecipes @118430）
  // recipes: [{ resultId, ingredients: string[], ... }]
  function listAvailableRecipes(recipes, ownedItems, opts) {
    const o = opts || {};
    const ownedCounts = ownedItems instanceof Map ? ownedItems : countById(ownedItems);
    const out = [];
    for (const r of recipes || []) {
      const ingredients = r.ingredients || r.recipe;
      if (!ingredients || !ingredients.length) continue;
      if (o.isEligible && !o.isEligible(r)) continue;
      const hasAny = ingredients.some((id) => (ownedCounts.get(id) || 0) > 0);
      if (o.showAll || hasAny) {
        out.push({
          ...r,
          ingredients,
          canCraft: checkCanCraft(ingredients, ownedCounts),
        });
      }
    }
    out.sort((a, b) => (a.canCraft === b.canCraft ? 0 : a.canCraft ? -1 : 1));
    return out;
  }

  // 收集并按优先级排序所有候选材料（对齐 collectAvailableCraftMaterials @118365）
  // containers: { storage:[], temporary:[], items:[], bags:[], relics:[] }
  function collectCandidates(ingredients, containers, opts) {
    const o = opts || {};
    const needSet = new Set(ingredients || []);
    const isEmptyFn = o.isContainerEmpty || (() => true);
    const priorityMap = o.priority || DEFAULT_PRIORITY;
    const list = [];

    for (const [source, arr] of Object.entries(containers || {})) {
      for (const item of arr || []) {
        if (!needSet.has(item.id)) continue;
        const isEmpty = source === "bags" ? Boolean(isEmptyFn(item, source, containers)) : true;
        list.push({ item, source, isEmpty });
      }
    }

    const prioOf = (m) => {
      if (m.source === "bags" && m.isEmpty && priorityMap.bags_empty != null) return priorityMap.bags_empty;
      return priorityMap[m.source] ?? 99;
    };

    list.sort((a, b) => {
      const pa = prioOf(a), pb = prioOf(b);
      if (pa !== pb) return pa - pb;
      if (a.source === b.source) {
        const ax = a.item.x ?? 0, bx = b.item.x ?? 0;
        if (ax !== bx) return ax - bx;
        return (a.item.y ?? 0) - (b.item.y ?? 0);
      }
      return 0;
    });
    return list;
  }

  // 解析一份配方应消耗哪些具体实例（逐个 splice，防重复消耗）
  function resolveMaterials(recipe, containers, opts) {
    const ingredients = recipe.ingredients || recipe.recipe || [];
    const pool = collectCandidates(ingredients, containers, opts);
    const selected = [];
    for (const ing of ingredients) {
      const idx = pool.findIndex((m) => m.item.id === ing);
      if (idx === -1) continue;
      selected.push(pool[idx]);
      pool.splice(idx, 1);
    }
    return selected;
  }

  // 原子化扣料（对齐 consumeCraftMaterials @118474），失败零副作用
  function consumeMaterials(recipe, containers, opts) {
    const ingredients = recipe.ingredients || recipe.recipe || [];
    const selected = resolveMaterials(recipe, containers, opts);
    if (selected.length !== ingredients.length) {
      const missingId = ingredients[selected.length] ?? ingredients[0];
      return {
        ok: false,
        errorCode: "INSUFFICIENT_MATERIALS",
        reason: `材料不足：缺少 ${missingId}`,
        missingId,
        containers,
        removed: [],
      };
    }

    const guard = (opts && opts.canConsume) || ((m) => (m.source === "bags" && !m.isEmpty ? { ok: false, errorCode: "CONTAINER_NOT_EMPTY", reason: `容器 ${m.item.id} 内仍有物品，请先移出` } : { ok: true }));
    for (const m of selected) {
      const g = guard(m, containers);
      if (g && g.ok === false) {
        return {
          ok: false,
          errorCode: g.errorCode || "GUARD_BLOCKED",
          reason: g.reason || "材料无法消耗",
          blockingItem: m.item,
          containers,
          removed: [],
        };
      }
    }

    const next = {};
    for (const [k, arr] of Object.entries(containers || {})) next[k] = [...(arr || [])];
    for (const m of selected) {
      const arr = next[m.source];
      if (!arr) continue;
      const idx = arr.findIndex((x) => (x.uid != null ? x.uid === m.item.uid : x === m.item));
      if (idx !== -1) arr.splice(idx, 1);
    }

    return {
      ok: true,
      containers: next,
      removed: selected.map((m) => ({ item: m.item, source: m.source })),
    };
  }

  // 拖拽合成事务：预扣 → 提交 / 回滚
  class CraftTransaction {
    constructor() { this.pending = null; }
    begin(recipe, containers, opts) {
      if (this.pending) return { ok: false, errorCode: "TX_ACTIVE", reason: "已有进行中的合成事务" };
      const snapshot = {};
      for (const [k, arr] of Object.entries(containers || {})) snapshot[k] = [...(arr || [])];
      const res = consumeMaterials(recipe, containers, opts);
      if (!res.ok) return res;
      this.pending = { recipe, snapshot, result: res };
      return res;
    }
    commit() {
      if (!this.pending) return { ok: false, reason: "无待提交事务" };
      const done = this.pending;
      this.pending = null;
      return { ok: true, recipe: done.recipe, removed: done.result.removed, containers: done.result.containers };
    }
    rollback() {
      if (!this.pending) return { ok: false, reason: "无待回滚事务" };
      const snap = this.pending.snapshot;
      this.pending = null;
      return { ok: true, containers: snap };
    }
    get isActive() { return !!this.pending; }
  }

  // 并查集：构建互斥演化组（对齐 ItemUnionFind + buildMutuallyExclusiveRelicGroupById @20899）
  // items: [{ id, type?, recipe?: string[], transformations?: [{targetItemId}] }]
  function buildExclusiveGroups(items, opts) {
    const filterType = (opts && opts.type) ?? "relic";
    const list = (items || []).filter((it) => !filterType || it.type === filterType);
    const idSet = new Set(list.map((it) => it.id));
    const parent = new Map();
    const find = (id) => {
      if (!parent.has(id)) parent.set(id, id);
      let r = id;
      while (parent.get(r) !== r) r = parent.get(r);
      let c = id;
      while (parent.get(c) !== r) { const n = parent.get(c); parent.set(c, r); c = n; }
      return r;
    };
    const union = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra !== rb) parent.set(rb, ra);
    };

    for (const it of list) {
      const sameTypeIngredients = (it.recipe || []).filter((ing) => idSet.has(ing));
      if (sameTypeIngredients.length === 1) union(it.id, sameTypeIngredients[0]);
      for (const tr of it.transformations || []) {
        if (idSet.has(tr.targetItemId)) union(it.id, tr.targetItemId);
      }
    }

    const byRoot = new Map();
    for (const id of idSet) {
      const r = find(id);
      if (!byRoot.has(r)) byRoot.set(r, []);
      byRoot.get(r).push(id);
    }

    const groupById = new Map();
    const groups = [];
    for (const members of byRoot.values()) {
      if (members.length < 2) continue;
      members.sort((a, b) => a.localeCompare(b, "en"));
      const frozen = Object.freeze(members);
      groups.push(frozen);
      for (const id of frozen) groupById.set(id, frozen);
    }
    return { groupById, groups };
  }

  return {
    DEFAULT_PRIORITY,
    countById,
    checkCanCraft,
    listAvailableRecipes,
    collectCandidates,
    resolveMaterials,
    consumeMaterials,
    CraftTransaction,
    buildExclusiveGroups,
  };
});
