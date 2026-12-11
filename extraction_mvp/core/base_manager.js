/* ============================================================
 * extraction_mvp/core/base_manager.js —— 基地安全区、原素材库、仓库、贷款债务与四分支科技树（v2.0 零 DOM）
 *
 * v2.0 改动：
 *   - 聚合加密安全箱容量（初始 2×1=2格 → pack_1 2×2=4格 → pack_3 3×2=6格）与脱战减伤（alchemy_2 25%）
 *   - 防软锁应急补发改为「据点赊账贷款」：记账 debtMaterials=+2，下次撤离优先扣除偿还，确保战败有真实痛感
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
      this.debtMaterials = 0; // 战败赊账应急素材欠款（下次带回素材优先扣除偿还）
      this.stats = {
        raidsStarted: 0,
        raidsExtracted: 0,
        raidsEscapedInBattle: 0,
        raidsFailed: 0,
        blueprintsLostOnDeath: 0,
        blueprintsSavedBySafeBox: 0,
        materialsLostToDeath: 0,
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

    // 撤离带回原素材时优先偿还据点赊账债务
    depositMaterialsWithDebt(matIds) {
      const repaid = [];
      const kept = [];
      for (const id of matIds || []) {
        if (this.debtMaterials > 0) {
          this.debtMaterials -= 1;
          repaid.push(id);
        } else {
          this.addMaterial(id, 1);
          kept.push(id);
        }
      }
      return { kept, repaid, remainingDebt: this.debtMaterials };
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

    getEffectiveBonuses() {
      const op = this.opening;
      let maxHp = op.maxHp || 60;
      let maxStamina = op.maxStamina || 40;
      let baseBallSpeed = op.baseBallSpeed || 4.4;
      let storageCols = op.storageCols || 6;
      let storageRows = op.storageRows || 3;
      const storageMaxCols = op.storageMaxCols || 10;
      const storageMaxRows = op.storageMaxRows || 4;
      let safeBoxCols = op.safeBoxCols || 2;
      let safeBoxRows = op.safeBoxRows || 1;
      let salvageRate = op.baseSalvageRate ?? 0.50;
      let escapeDamageReducePct = op.baseEscapeDamageReducePct ?? 0;
      let campHealPct = op.baseCampHealPct ?? 0.25;
      let postBattleHealPct = 0;
      let battleStartStrength = 0;
      let recipeDropRateBonus = 0;
      let relicCols = op.relicCols || 3;
      let relicRows = op.relicRows || 2;
      let upgradeStarterToNineCell = false;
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
        if (b.storageCols) storageCols = Math.max(storageCols, b.storageCols);
        if (b.storageRows) storageRows = Math.max(storageRows, b.storageRows);
        if (b.safeBoxCols) safeBoxCols = Math.max(safeBoxCols, b.safeBoxCols);
        if (b.safeBoxRows) safeBoxRows = Math.max(safeBoxRows, b.safeBoxRows);
        if (b.salvageRateBonus) salvageRate = Math.min(0.85, +(salvageRate + b.salvageRateBonus).toFixed(2));
        if (b.escapeDamageReducePct) escapeDamageReducePct = Math.min(0.60, +(escapeDamageReducePct + b.escapeDamageReducePct).toFixed(2));
        if (b.campHealBonus) campHealPct = Math.min(0.75, +(campHealPct + b.campHealBonus).toFixed(2));
        if (b.postBattleHealPct) postBattleHealPct += b.postBattleHealPct;
        if (b.battleStartStrength) battleStartStrength += b.battleStartStrength;
        if (b.recipeDropRateBonus) recipeDropRateBonus = +(recipeDropRateBonus + b.recipeDropRateBonus).toFixed(2);
        if (b.relicCols) relicCols = Math.max(relicCols, b.relicCols);
        if (b.relicRows) relicRows = Math.max(relicRows, b.relicRows);
        if (b.upgradeStarterToNineCell) upgradeStarterToNineCell = true;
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
        storageCols,
        storageRows,
        storageMaxCols,
        storageMaxRows,
        storageCapacity: storageCols * storageRows,
        safeBoxCols,
        safeBoxRows,
        safeBoxCapacity: safeBoxCols * safeBoxRows,
        salvageRate,
        escapeDamageReducePct,
        campHealPct,
        postBattleHealPct,
        battleStartStrength,
        recipeDropRateBonus,
        rarityWeightsOverride,
        relicCols,
        relicRows,
        upgradeStarterToNineCell,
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

      let duplicateRefundMaterial = null;
      if (alreadyKnownCount >= 2) {
        duplicateRefundMaterial = node.tier >= 2 ? "mat_crystal" : "mat_ember";
        this.addMaterial(duplicateRefundMaterial, 1);
      }

      // 竣工首件样机直接入库，让玩家建成科技立刻有新装备可上阵
      const grantedItems = [];
      for (const gid of node.grantItems || []) {
        if (this.itemsById[gid]) {
          this.addToWarehouse(gid);
          grantedItems.push(gid);
        }
      }

      return {
        ok: true,
        node,
        newlyUnlockedRecipes,
        alreadyKnownCount,
        duplicateRefundMaterial,
        grantedItems,
        bonuses: this.getEffectiveBonuses(),
      };
    }

    // 战败「中刀」惩罚：按死亡深度扣除基地原素材库（越深越狠，封顶 50%）。
    // 科技树、成品仓库、遗物保险栏、加密安全箱不动——保住沉没成本锚点。
    // 防软锁 ensureAntiSoftlock() 只补到「够合一把铁剑」的下限，不会把这笔扣罚抹平。
    applyRaidPenalty(depth) {
      const d = Math.max(1, Math.floor(depth || 1));
      const ratio = Math.min(0.5, 0.15 + 0.1 * (d - 1));
      const lostCounts = {};
      let lostTotal = 0;
      for (const mid of this.rawMaterialIds) {
        const have = this.materialBank[mid] || 0;
        if (have <= 0) continue;
        const lost = Math.floor(have * ratio);
        if (lost > 0) {
          this.materialBank[mid] = have - lost;
          lostCounts[mid] = lost;
          lostTotal += lost;
        }
      }
      if (lostTotal > 0) this.stats.materialsLostToDeath += lostTotal;
      return { depth: d, ratio, lostCounts, lostTotal };
    }

    // 战败防软锁赊账机制：既无武器又无足够素材合成铁剑时发放贷款应急包，并记账 debtMaterials 债务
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
      if (hasAnyWeapon) return { granted: false, debtAdded: 0 };

      const ironOwned = (this.materialBank.mat_iron || 0) + allOwned.filter((x) => x.id === "mat_iron").length;
      const woodOwned = (this.materialBank.mat_wood || 0) + allOwned.filter((x) => x.id === "mat_wood").length;
      if (ironOwned >= 2 && woodOwned >= 1) return { granted: false, debtAdded: 0 };

      const kit = this.opening.emergencyKitMaterials || ["mat_iron", "mat_iron", "mat_wood"];
      const debtAdded = this.opening.emergencyLoanDebtCount ?? 2;
      this.addMaterialsList(kit);
      this.debtMaterials += debtAdded;
      return { granted: true, materials: [...kit], debtAdded, totalDebt: this.debtMaterials };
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
        debtMaterials: this.debtMaterials,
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
      this.debtMaterials = Number(data.debtMaterials) || 0;
      this.stats = { ...this.stats, ...(data.stats || {}) };
    }
  }

  return { BaseManager };
});
