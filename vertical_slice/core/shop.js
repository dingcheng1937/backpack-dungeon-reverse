/* ============================================================
 * vertical_slice/core/shop.js —— 确定性种子商店引擎（零 DOM）
 *
 * 消费 portable_kit/lib/：
 *   - RNGKit   : 独立子流 fork("shop::f::n")，保证同种子复现
 *   - CraftKit : buildExclusiveGroups() 自动屏蔽已持有同源遗物池
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      RNGKit: require("../../portable_kit/lib/rng.js"),
      CraftKit: require("../../portable_kit/lib/craft.js"),
      SliceData: require("../data/slice_data.js"),
    };
  } else {
    deps = {
      RNGKit: root.RNGKit,
      CraftKit: root.CraftKit,
      SliceData: root.SliceData,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.SliceShop = api;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";
  const { RNGKit, CraftKit, SliceData } = deps;

  const exclusiveRelics = CraftKit.buildExclusiveGroups(Object.values(SliceData.ITEMS), { type: "relic" });

  function getBlockedRelicIds(ownedRelics) {
    const blocked = new Set();
    for (const r of ownedRelics || []) {
      blocked.add(r.id);
      const group = exclusiveRelics.groupById.get(r.id);
      if (group) for (const id of group) blocked.add(id);
    }
    return blocked;
  }

  function rollShopItems(seed, floor, refreshCount, ownedRelics) {
    const rng = new RNGKit.RNG(seed).fork(`shop::f${floor}::r${refreshCount}`);
    const blockedRelics = getBlockedRelicIds(ownedRelics);
    const cfg = SliceData.SHOP_CONFIG;
    const candidates = cfg.poolIds
      .filter((id) => !blockedRelics.has(id))
      .map((id) => {
        const def = SliceData.ITEMS[id];
        const meta = SliceData.RARITY_META[def.rarity] || { weight: 20 };
        return { id, weight: meta.weight };
      });

    const slots = [];
    const pool = [...candidates];
    for (let i = 0; i < cfg.slotCount && pool.length > 0; i++) {
      const picked = rng.weighted(pool);
      if (!picked) break;
      const def = SliceData.ITEMS[picked.id];
      slots.push({
        slotIndex: i,
        id: def.id,
        name: def.name,
        price: def.price,
        rarity: def.rarity,
        sold: false,
      });
      // 同一次刷新尽量不刷两件完全相同的遗物
      if (def.type === "relic") {
        const idx = pool.findIndex((p) => p.id === picked.id);
        if (idx >= 0) pool.splice(idx, 1);
      }
    }
    return slots;
  }

  function getRefreshCost(refreshCount) {
    const cfg = SliceData.SHOP_CONFIG;
    return cfg.baseRefreshCost + (refreshCount || 0) * cfg.refreshCostStep;
  }

  function getSellValue(itemId) {
    const def = SliceData.ITEMS[itemId];
    if (!def) return 1;
    return Math.max(1, Math.floor(def.price * SliceData.SHOP_CONFIG.sellRate));
  }

  return {
    exclusiveRelics,
    getBlockedRelicIds,
    rollShopItems,
    getRefreshCost,
    getSellValue,
  };
});
