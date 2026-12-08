/* ============================================================
 * original_restore/core/shop_engine.js —— 原版《背包地牢》商店引擎（零 DOM）
 *
 * 对齐原版机制：
 *   - 5 个常规槽位（按楼层 shopRarityWeights + 品类权重抽取）+ 3 个消耗品槽位
 *   - 角色专属物品池过滤 + CraftKit 互斥遗物组屏蔽
 *   - 锁定商品跨层保留、刷新费递增、50% 出售折现、跳过商店 +30% 战斗金币
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      RNGKit: require("../../portable_kit/lib/rng.js"),
      CraftKit: require("../../portable_kit/lib/craft.js"),
    };
  } else {
    deps = {
      RNGKit: root.RNGKit,
      CraftKit: root.CraftKit,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalCore = root.OriginalCore || {};
  root.OriginalCore.ShopEngine = api.ShopEngine;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { RNGKit, CraftKit } = deps;

  class ShopEngine {
    constructor(opts) {
      const o = opts || {};
      this.itemsById = o.itemsById || {};
      this.activeItemIds = new Set(o.activeItemIds || Object.keys(this.itemsById));
      this.shopConfig = o.shopConfig || {
        standardSlotCount: 5,
        consumableSlotCount: 3,
        baseRefreshCost: 1,
        refreshCostStep: 1,
        sellRate: 0.5,
        skipShopGoldBonusRate: 0.3,
        itemTypeWeights: { bag: 20, weapon: 24, defense: 14, accessory: 20, medium: 12, relic: 10 },
      };

      this.exclusiveRelics = CraftKit.buildExclusiveGroups(Object.values(this.itemsById), { type: "relic" });
    }

    getBlockedRelicIds(ownedRelics) {
      const blocked = new Set();
      for (const r of ownedRelics || []) {
        blocked.add(r.id);
        const grp = this.exclusiveRelics.groupById.get(r.id);
        if (grp) for (const id of grp) blocked.add(id);
      }
      return blocked;
    }

    isEligibleForShop(def, character, blockedRelics) {
      if (!def || !this.activeItemIds.has(def.id)) return false;
      if (def.noShop || def.noDirectObtain) return false;
      // 纯合成成品一般不直接出现在常规商店（保留基础原料与可买商品）
      if (Array.isArray(def.recipe) && def.recipe.length > 0) return false;
      if (def.type === "relic" && blockedRelics.has(def.id)) return false;
      if (def.exclusiveCharacterId && character && !character.canUseAllCharacterExclusiveItems) {
        const allowed = character.itemPoolCharacterIds || [character.id];
        if (!allowed.includes(def.exclusiveCharacterId)) return false;
      }
      return true;
    }

    rollShop({ seed, floor, refreshCount, floorConfig, character, ownedRelics, previousSlots }) {
      const rng = new RNGKit.RNG(seed).fork(`shop::f${floor}::r${refreshCount}`);
      const blockedRelics = this.getBlockedRelicIds(ownedRelics);
      const rarityWeights = (floorConfig && floorConfig.shopRarityWeights) || {
        common: 60, rare: 30, epic: 10, legendary: 0,
      };
      const typeWeights = this.shopConfig.itemTypeWeights;

      const allEligible = Object.values(this.itemsById).filter((d) =>
        this.isEligibleForShop(d, character, blockedRelics)
      );
      const standardPool = allEligible.filter((d) => d.type !== "consumable");
      const consumablePool = allEligible.filter((d) => d.type === "consumable");

      const pickWeightedItem = (pool, usedIds, forceType) => {
        const cands = [];
        for (const d of pool) {
          if (forceType && d.type !== forceType) continue;
          if (d.type === "relic" && usedIds.has(d.id)) continue;
          const rw = rarityWeights[d.rarity || "common"] || 0;
          if (rw <= 0) continue;
          const tw = d.type === "consumable" ? 10 : (typeWeights[d.type] || 10);
          const dupPenalty = usedIds.has(d.id) ? 0.25 : 1;
          cands.push({ def: d, weight: Math.max(1, rw * tw * dupPenalty) });
        }
        if (!cands.length) {
          // 若按权重无候选（如消耗品全为 rare），放宽稀有度权重兜底
          for (const d of pool) {
            if (forceType && d.type !== forceType) continue;
            cands.push({ def: d, weight: 10 });
          }
        }
        const picked = rng.weighted(cands);
        return picked ? picked.def : null;
      };

      const slots = [];
      const usedIds = new Set();
      const prev = previousSlots || [];

      const stdCount = this.shopConfig.standardSlotCount || 5;
      const conCount = this.shopConfig.consumableSlotCount || 3;

      // 1) 5 个常规槽位（第 0 槽在第 1~3 层保底高概率出包裹，还原原版前期扩格节奏）
      for (let i = 0; i < stdCount; i++) {
        const old = prev.find((s) => s.slotIndex === i && s.locked && !s.sold);
        if (old) {
          slots.push({ ...old });
          usedIds.add(old.id);
          continue;
        }
        const forceBag = i === 0 && floor <= 3 && refreshCount === 0 ? "bag" : null;
        const def = pickWeightedItem(standardPool, usedIds, forceBag) || pickWeightedItem(standardPool, usedIds, null);
        if (!def) continue;
        usedIds.add(def.id);
        slots.push({
          slotIndex: i,
          shelf: "standard",
          id: def.id,
          name: def.name,
          type: def.type,
          rarity: def.rarity || "common",
          price: def.price || 8,
          sold: false,
          locked: false,
        });
      }

      // 2) 3 个消耗品槽位
      for (let j = 0; j < conCount; j++) {
        const slotIdx = stdCount + j;
        const old = prev.find((s) => s.slotIndex === slotIdx && s.locked && !s.sold);
        if (old) {
          slots.push({ ...old });
          usedIds.add(old.id);
          continue;
        }
        const def = pickWeightedItem(consumablePool, usedIds, null);
        if (!def) continue;
        usedIds.add(def.id);
        slots.push({
          slotIndex: slotIdx,
          shelf: "consumable",
          id: def.id,
          name: def.name,
          type: def.type,
          rarity: def.rarity || "common",
          price: def.price || 6,
          sold: false,
          locked: false,
        });
      }

      return slots;
    }

    rollBattleRewards({ seed, floor, floorConfig, character, ownedRelics, count }) {
      const rng = new RNGKit.RNG(seed).fork(`reward::f${floor}`);
      const blockedRelics = this.getBlockedRelicIds(ownedRelics);
      const chances = (floorConfig && floorConfig.itemRewardChances) || {
        common: 75, rare: 18, epic: 6, legendary: 1,
      };
      const eligible = Object.values(this.itemsById).filter((d) =>
        this.isEligibleForShop(d, character, blockedRelics)
      );
      const out = [];
      const used = new Set();
      const n = count || 3;
      for (let i = 0; i < n; i++) {
        const cands = eligible
          .filter((d) => !used.has(d.id))
          .map((d) => ({ def: d, weight: Math.max(1, chances[d.rarity || "common"] || 1) }));
        const pick = rng.weighted(cands);
        if (!pick) break;
        used.add(pick.def.id);
        out.push({
          rewardIndex: i,
          id: pick.def.id,
          name: pick.def.name,
          type: pick.def.type,
          rarity: pick.def.rarity || "common",
          price: pick.def.price || 8,
          claimed: false,
          recycled: false,
        });
      }
      return out;
    }

    getRefreshCost(refreshCount, character) {
      const base = (character && character.initialRefreshCost) || this.shopConfig.baseRefreshCost || 1;
      return base + (refreshCount || 0) * (this.shopConfig.refreshCostStep || 1);
    }

    getSellValue(itemId) {
      const def = this.itemsById[itemId];
      const base = (def && def.price) || 6;
      return Math.max(1, Math.floor(base * (this.shopConfig.sellRate || 0.5)));
    }
  }

  return { ShopEngine };
});
