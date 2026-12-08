/* ============================================================
 * extraction_mvp/core/base_manager.js —— 基地安全区、原素材库、仓库与四分支科技树内核（零 DOM）
 *
 * 职责：
 *   - 管理基地安全原素材库（materialBank）与安全成品仓库（warehouse），战败 100% 永久保留
 *   - 管理 4 分支 12 节点科技树研究（扣原素材 → 解锁配方 + 聚合永久属性/掉率/遗物槽/深层区域）
 *   - 战败返城无武器防软锁应急教程素材补发
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionCore = root.ExtractionCore || {};
  root.ExtractionCore.BaseManager = api.BaseManager;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class BaseManager {
    constructor(opts) {
      const o = opts || {};
      this.techTreeData = o.techTreeData || { branches: [], nodes: [] };
      this.itemsById = o.itemsById || {};
      this.rawMaterialIds = o.rawMaterialIds || [];
      this.opening = o.opening || {};

      this.techById = new Map((this.techTreeData.nodes || []).map((n) => [n.id, n]));
      this.uidCounter = 1000;

      this.materialBank = {};
      for (const mid of this.rawMaterialIds) this.materialBank[mid] = 0;

      this.warehouse = []; // [{ uid, id }]
      this.unlockedTechIds = new Set();
      this.stats = {
        raidsStarted: 0,
        raidsExtracted: 0,
        raidsEmergencyExtracted: 0,
        raidsFailed: 0,
        totalSalvaged: 0,
        totalCrafted: 0,
        bestZoneIndex: 0,
        bestDepth: 0,
        bossDefeated: false,
      };
    }

    nextUid(prefix) {
      this.uidCounter += 1;
      return `${prefix || "wh"}_${this.uidCounter}`;
    }

    addMaterial(matId, count) {
      const n = Math.max(0, Math.floor(count || 1));
      if (!n || !this.itemsById[matId] || this.itemsById[matId].type !== "material") return false;
      this.materialBank[matId] = (this.materialBank[matId] || 0) + n;
      return true;
    }

    addMaterialsList(matIds) {
      for (const id of matIds || []) this.addMaterial(id, 1);
    }

    getMaterialCount(matId) {
      return this.materialBank[matId] || 0;
    }

    getTotalMaterialCount() {
      let sum = 0;
      for (const v of Object.values(this.materialBank)) sum += Number(v) || 0;
      return sum;
    }

    hasMaterials(costMap) {
      for (const [mid, need] of Object.entries(costMap || {})) {
        if ((this.materialBank[mid] || 0) < need) return false;
      }
      return true;
    }

    consumeMaterials(costMap) {
      if (!this.hasMaterials(costMap)) return { ok: false, reason: "基地原素材不足" };
      for (const [mid, need] of Object.entries(costMap || {})) {
        this.materialBank[mid] = (this.materialBank[mid] || 0) - need;
      }
      return { ok: true };
    }

    addToWarehouse(itemId) {
      const def = this.itemsById[itemId];
      if (!def) return null;
      if (def.type === "material") {
        this.addMaterial(itemId, 1);
        return { storedAsMaterial: true, id: itemId };
      }
      const inst = { uid: this.nextUid("wh"), id: itemId };
      this.warehouse.push(inst);
      return inst;
    }

    removeFromWarehouse(uid) {
      const idx = this.warehouse.findIndex((x) => x.uid === uid);
      if (idx === -1) return null;
      return this.warehouse.splice(idx, 1)[0];
    }

    // 聚合全部已建设科技节点的永久属性与掉落调控参数
    getEffectiveBonuses() {
      const op = this.opening;
      let maxHp = op.maxHp || 60;
      let maxStamina = op.maxStamina || 40;
      let baseBallSpeed = op.baseBallSpeed || 4.4;
      let storageCapacity = op.storageCapacity || 8;
      let salvageRate = op.baseSalvageRate ?? 0.50;
      let retreatKeepRatio = op.baseRetreatKeepRatio ?? 0.60;
      let campHealPct = op.baseCampHealPct ?? 0.25;
      let postBattleHealPct = 0;
      let battleStartStrength = 0;
      let recipeDropRateBonus = 0;
      let relicCols = op.relicCols || 3;
      let relicRows = op.relicRows || 2;
      let rarityWeightsOverride = null;
      let highestArcaneTier = 0;
      const unlockedZones = new Set(["zone_1"]);

      for (const tid of this.unlockedTechIds) {
        const node = this.techById.get(tid);
        if (!node || !node.bonuses) continue;
        const b = node.bonuses;
        if (b.maxHpBonus) maxHp += b.maxHpBonus;
        if (b.maxStaminaBonus) maxStamina += b.maxStaminaBonus;
        if (b.ballSpeedBonus) baseBallSpeed = +(baseBallSpeed + b.ballSpeedBonus).toFixed(2);
        if (b.storageCapacityBonus) storageCapacity += b.storageCapacityBonus;
        if (b.salvageRateBonus) salvageRate = Math.min(0.85, +(salvageRate + b.salvageRateBonus).toFixed(2));
        if (b.retreatKeepBonus) retreatKeepRatio = Math.min(0.95, +(retreatKeepRatio + b.retreatKeepBonus).toFixed(2));
        if (b.campHealBonus) campHealPct = Math.min(0.75, +(campHealPct + b.campHealBonus).toFixed(2));
        if (b.postBattleHealPct) postBattleHealPct += b.postBattleHealPct;
        if (b.battleStartStrength) battleStartStrength += b.battleStartStrength;
        if (b.recipeDropRateBonus) recipeDropRateBonus = +(recipeDropRateBonus + b.recipeDropRateBonus).toFixed(2);
        if (b.relicCols) relicCols = Math.max(relicCols, b.relicCols);
        if (b.relicRows) relicRows = Math.max(relicRows, b.relicRows);
        if (b.unlockZoneId) unlockedZones.add(b.unlockZoneId);
        if (b.rarityWeightsOverride && node.tier >= highestArcaneTier) {
          highestArcaneTier = node.tier;
          rarityWeightsOverride = { ...b.rarityWeightsOverride };
        }
      }

      return {
        maxHp,
        maxStamina,
        baseBallSpeed,
        storageCapacity,
        salvageRate,
        retreatKeepRatio,
        campHealPct,
        postBattleHealPct,
        battleStartStrength,
        recipeDropRateBonus,
        rarityWeightsOverride,
        relicCols,
        relicRows,
        unlockedZones: [...unlockedZones],
        unlockedTechCount: this.unlockedTechIds.size,
        totalTechCount: (this.techTreeData.nodes || []).length,
      };
    }

    canResearch(techId) {
      const node = this.techById.get(techId);
      if (!node) return { ok: false, reason: "未知科技节点" };
      if (this.unlockedTechIds.has(techId)) return { ok: false, reason: "已完成建设" };
      for (const req of node.requires || []) {
        if (!this.unlockedTechIds.has(req)) {
          const reqNode = this.techById.get(req);
          return { ok: false, reason: `需要先建成前置设施：${reqNode ? reqNode.name : req}` };
        }
      }
      if (!this.hasMaterials(node.cost)) {
        return { ok: false, reason: "基地原素材不足" };
      }
      return { ok: true, node };
    }

    researchTech(techId, recipeManager) {
      const check = this.canResearch(techId);
      if (!check.ok) return check;
      const node = check.node;
      this.consumeMaterials(node.cost);
      this.unlockedTechIds.add(techId);

      const newlyUnlockedRecipes = [];
      let alreadyKnownCount = 0;
      for (const rid of node.unlockRecipes || []) {
        const res = recipeManager.unlock(rid, `tech:${techId}`);
        if (res.ok && res.newlyUnlocked) newlyUnlockedRecipes.push(rid);
        else alreadyKnownCount += 1;
      }

      // 若玩家此前已在探索中抢先学到多个该节点配方，返还 1 份高阶原素材鼓励探索
      let duplicateRefundMaterial = null;
      if (alreadyKnownCount >= 2) {
        duplicateRefundMaterial = node.tier >= 2 ? "mat_crystal" : "mat_ember";
        this.addMaterial(duplicateRefundMaterial, 1);
      }

      return {
        ok: true,
        node,
        newlyUnlockedRecipes,
        alreadyKnownCount,
        duplicateRefundMaterial,
        bonuses: this.getEffectiveBonuses(),
      };
    }

    // 战败返城防软锁检查：既无武器、又无足够素材合铁剑时免费补发教程应急素材
    ensureAntiSoftlock(board) {
      const allOwned = [
        ...(board.containers.items || []),
        ...(board.containers.storage || []),
        ...(board.containers.temporary || []),
        ...this.warehouse,
      ];
      const hasAnyWeapon = allOwned.some((it) => {
        const def = this.itemsById[it.id];
        return def && def.type === "weapon";
      });
      if (hasAnyWeapon) return { granted: false };

      const ironOwned = (this.materialBank.mat_iron || 0) + allOwned.filter((x) => x.id === "mat_iron").length;
      const woodOwned = (this.materialBank.mat_wood || 0) + allOwned.filter((x) => x.id === "mat_wood").length;
      if (ironOwned >= 2 && woodOwned >= 1) return { granted: false };

      const kit = this.opening.emergencyKitMaterials || ["mat_iron", "mat_iron", "mat_wood"];
      this.addMaterialsList(kit);
      return { granted: true, materials: [...kit] };
    }

    getTechTreeSnapshot(recipeManager) {
      return (this.techTreeData.nodes || []).map((n) => {
        const unlocked = this.unlockedTechIds.has(n.id);
        const check = unlocked ? { ok: false, reason: "已建成" } : this.canResearch(n.id);
        const unlearnedCount = (n.unlockRecipes || []).filter((rid) => !recipeManager.isUnlocked(rid)).length;
        return {
          ...n,
          unlocked,
          canResearch: check.ok,
          blockReason: check.ok ? null : check.reason,
          unlearnedRecipeCount: unlearnedCount,
        };
      });
    }

    serialize() {
      return {
        uidCounter: this.uidCounter,
        materialBank: { ...this.materialBank },
        warehouse: this.warehouse.map((x) => ({ ...x })),
        unlockedTechIds: [...this.unlockedTechIds],
        stats: { ...this.stats },
      };
    }

    restore(data) {
      if (!data) return;
      this.uidCounter = Number(data.uidCounter) || 1000;
      this.materialBank = {};
      for (const mid of this.rawMaterialIds) {
        this.materialBank[mid] = Number(data.materialBank && data.materialBank[mid]) || 0;
      }
      this.warehouse = Array.isArray(data.warehouse) ? data.warehouse.map((x) => ({ ...x })) : [];
      this.unlockedTechIds = new Set(Array.isArray(data.unlockedTechIds) ? data.unlockedTechIds : []);
      this.stats = { ...this.stats, ...(data.stats || {}) };
    }
  }

  return { BaseManager };
});
