/* ============================================================
 * mvp_prototype/core/backpack.js —— 二维网格背包内核（零 DOM）
 *
 * 职责：
 *   - 物品实例工厂（携带 category/subtype/tier、耐久 Durability 与次数 Charges）
 *   - 二维网格越界/占位冲突检测、拖拽放置、移动、90° 旋转、自动找空位与动态扩容
 *   - 4 邻接联动实时计算（通过 RuleHooks 可替换）
 *   - 武器/盾牌耐久与次数损耗、自带省弹规则、损坏标记与修补逻辑
 *   - 深拷贝快照/恢复（支持战前状态回滚与调试重打）
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      Shape: require("./shape.js"),
      createDefaultHooks: require("./rules_hooks.js").createDefaultHooks,
    };
  } else {
    deps = {
      Shape: root.MvpCore.Shape,
      createDefaultHooks: root.MvpCore.createDefaultHooks,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpCore = root.MvpCore || {};
  root.MvpCore.BackpackGrid = api.BackpackGrid;
  root.MvpCore.createItemInstance = api.createItemInstance;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { Shape, createDefaultHooks } = deps;

  function createItemInstance(def, uid, opts) {
    if (!def) throw new Error("createItemInstance: 缺少物品定义");
    const o = opts || {};
    const bonusDur = o.bonusMaxDurability || 0;
    const bonusChg = o.bonusMaxCharges || 0;

    const maxDurability = def.maxDurability != null ? def.maxDurability + bonusDur : null;
    const maxCharges = def.maxCharges != null ? def.maxCharges + bonusChg : null;
    const durability =
      maxDurability != null
        ? Math.max(0, Math.min(maxDurability, o.durability != null ? o.durability : maxDurability))
        : null;
    const charges =
      maxCharges != null
        ? Math.max(0, Math.min(maxCharges, o.charges != null ? o.charges : maxCharges))
        : null;

    const broken =
      def.type === "weapon" &&
      ((durability != null && durability <= 0) || (charges != null && charges <= 0));

    return {
      uid: String(uid),
      itemId: def.id,
      category: def.category || "material",
      type: def.type,
      subtype: def.subtype || def.type,
      role: def.role || null,
      tier: def.tier || 1,
      durability,
      maxDurability,
      charges,
      maxCharges,
      broken,
      attackCount: o.attackCount || 0,
      x: o.x != null ? o.x : null,
      y: o.y != null ? o.y : null,
      rot: o.rot || 0,
    };
  }

  class BackpackGrid {
    constructor(opts) {
      const o = opts || {};
      this.cols = o.cols || 6;
      this.rows = o.rows || 5;
      this.itemsById = o.itemsById || {};
      this.hooks = o.hooks || createDefaultHooks();
      this.entries = [];
    }

    resize(cols, rows) {
      this.cols = Math.max(this.cols, cols);
      this.rows = Math.max(this.rows, rows);
    }

    getDef(itemIdOrInst) {
      const id = typeof itemIdOrInst === "string" ? itemIdOrInst : itemIdOrInst.itemId;
      return this.itemsById[id] || null;
    }

    getByUid(uid) {
      return this.entries.find((e) => e.uid === uid) || null;
    }

    getEntryCells(entry) {
      const def = this.getDef(entry);
      if (!def || entry.x == null || entry.y == null) return [];
      return Shape.getAbsoluteCells(def.shape, entry.x, entry.y, entry.rot).cells;
    }

    getEntryCenter(entry) {
      const cells = this.getEntryCells(entry);
      if (!cells.length) return { x: 0, y: 0 };
      let sx = 0;
      let sy = 0;
      for (const c of cells) {
        sx += c.x + 0.5;
        sy += c.y + 0.5;
      }
      return { x: sx / cells.length, y: sy / cells.length };
    }

    getCellMap(ignoreUid) {
      const map = new Map();
      for (const entry of this.entries) {
        if (ignoreUid && entry.uid === ignoreUid) continue;
        const cells = this.getEntryCells(entry);
        for (const c of cells) {
          map.set(`${c.x},${c.y}`, entry);
        }
      }
      return map;
    }

    getAtCell(cx, cy) {
      for (const entry of this.entries) {
        const cells = this.getEntryCells(entry);
        if (cells.some((c) => c.x === cx && c.y === cy)) return entry;
      }
      return null;
    }

    canPlace(itemIdOrInst, x, y, rot, ignoreUid) {
      const def = this.getDef(itemIdOrInst);
      if (!def) {
        return { ok: false, code: "UNKNOWN_ITEM", reason: "未知物品定义", conflicts: [], cells: [] };
      }
      const abs = Shape.getAbsoluteCells(def.shape, x, y, rot || 0);
      for (const c of abs.cells) {
        if (c.x < 0 || c.y < 0 || c.x >= this.cols || c.y >= this.rows) {
          return {
            ok: false,
            code: "OUT_OF_BOUNDS",
            reason: "超出背包网格边界",
            conflicts: [],
            cells: abs.cells,
          };
        }
      }
      const cellMap = this.getCellMap(ignoreUid);
      const conflictSet = new Set();
      for (const c of abs.cells) {
        const hit = cellMap.get(`${c.x},${c.y}`);
        if (hit) conflictSet.add(hit.uid);
      }
      if (conflictSet.size > 0) {
        return {
          ok: false,
          code: "CELL_OCCUPIED",
          reason: "目标格位已被其他物品占用",
          conflicts: Array.from(conflictSet),
          cells: abs.cells,
        };
      }
      return { ok: true, code: "OK", reason: "", conflicts: [], cells: abs.cells };
    }

    place(inst, x, y, rot) {
      const check = this.canPlace(inst, x, y, rot, inst.uid);
      if (!check.ok) return check;
      const existing = this.getByUid(inst.uid);
      inst.x = x;
      inst.y = y;
      inst.rot = ((rot || 0) % 4 + 4) % 4;
      if (!existing) this.entries.push(inst);
      return { ok: true, code: "OK", entry: inst, cells: check.cells };
    }

    move(uid, x, y, rot) {
      const entry = this.getByUid(uid);
      if (!entry) return { ok: false, code: "NOT_FOUND", reason: "背包中未找到该物品" };
      return this.place(entry, x, y, rot != null ? rot : entry.rot);
    }

    remove(uid) {
      const idx = this.entries.findIndex((e) => e.uid === uid);
      if (idx === -1) return null;
      const [removed] = this.entries.splice(idx, 1);
      removed.x = null;
      removed.y = null;
      return removed;
    }

    findFirstFit(itemIdOrInst, preferredRot) {
      const startRot = ((preferredRot || 0) % 4 + 4) % 4;
      const rots = [startRot, (startRot + 1) % 4, (startRot + 2) % 4, (startRot + 3) % 4];
      for (const rot of rots) {
        for (let y = 0; y < this.rows; y++) {
          for (let x = 0; x < this.cols; x++) {
            const check = this.canPlace(itemIdOrInst, x, y, rot);
            if (check.ok) return { x, y, rot };
          }
        }
      }
      return null;
    }

    computeSynergies(metaState) {
      return this.hooks.evaluateAdjacencySynergy(this, this.itemsById, metaState);
    }

    getOrderedAttackWeapons() {
      return this.entries
        .filter((e) => {
          const def = this.getDef(e);
          return def && def.type === "weapon" && (def.role || "attack") === "attack";
        })
        .sort((a, b) => (a.y - b.y) || (a.x - b.x));
    }

    getActiveWeapon(preferredUid) {
      const weapons = this.getOrderedAttackWeapons();
      if (preferredUid) {
        const pref = weapons.find((w) => w.uid === preferredUid && !w.broken);
        if (pref) return pref;
      }
      return weapons.find((w) => !w.broken) || null;
    }

    getActiveDefenses() {
      return this.entries
        .filter((e) => {
          const def = this.getDef(e);
          return def && def.type === "weapon" && def.role === "defense" && !e.broken;
        })
        .sort((a, b) => (a.y - b.y) || (a.x - b.x));
    }

    getInstantConsumables() {
      return this.entries.filter((e) => {
        const def = this.getDef(e);
        return (
          def &&
          def.type === "consumable" &&
          def.instant === true &&
          def.usableInBattle &&
          (e.charges == null || e.charges > 0)
        );
      });
    }

    getHandUsableItems() {
      return this.entries.filter((e) => {
        const def = this.getDef(e);
        if (!def || !def.handUsable) return false;
        if (def.type === "weapon") return !e.broken;
        if (def.type === "consumable") return def.usableInBattle && (e.charges == null || e.charges > 0);
        return false;
      });
    }

    consumeWeaponUse(uid, opts) {
      const entry = this.getByUid(uid);
      if (!entry) return null;
      const def = this.getDef(entry);
      const o = opts || {};
      const syn = o.synergy || {};
      const rng = o.rng;

      const baseDurCost = (def.durabilityCost != null ? def.durabilityCost : (entry.maxDurability != null ? 1 : 0)) + (o.extraDurabilityCost || 0);
      const baseChgCost = def.chargeCost != null ? def.chargeCost : (entry.maxCharges != null ? 1 : 0);

      entry.attackCount = (entry.attackCount || 0) + 1;

      let durSaved = false;
      let durLost = baseDurCost;
      if (baseDurCost > 0 && syn.durabilitySaveChance > 0 && rng && rng.chance(syn.durabilitySaveChance)) {
        durSaved = true;
        durLost = Math.max(0, baseDurCost - 1);
      }

      // 合并武器自带省弹（如电弧射钉炮每3枪省1弹）与邻接线圈省弹
      const nativeEveryN = (def.combat && def.combat.nativeSaveChargeEveryN) || 0;
      const synEveryN = syn.saveChargeEveryN || 0;
      let bestEveryN = 0;
      if (nativeEveryN > 0 && synEveryN > 0) bestEveryN = Math.min(nativeEveryN, synEveryN);
      else bestEveryN = nativeEveryN || synEveryN;

      let chgSaved = false;
      let chgLost = baseChgCost;
      if (baseChgCost > 0 && bestEveryN > 0 && entry.attackCount % bestEveryN === 0) {
        chgSaved = true;
        chgLost = 0;
      }

      if (entry.durability != null) entry.durability = Math.max(0, entry.durability - durLost);
      if (entry.charges != null) entry.charges = Math.max(0, entry.charges - chgLost);

      const wasBroken = entry.broken;
      if (
        (entry.durability != null && entry.durability <= 0) ||
        (entry.charges != null && entry.charges <= 0)
      ) {
        entry.broken = true;
      }

      return {
        uid: entry.uid,
        name: def.name,
        durabilityLost: durLost,
        durabilitySaved: durSaved,
        chargeLost: chgLost,
        chargeSaved: chgSaved,
        durability: entry.durability,
        maxDurability: entry.maxDurability,
        charges: entry.charges,
        maxCharges: entry.maxCharges,
        brokenNow: !wasBroken && entry.broken,
        broken: entry.broken,
        breakReason:
          entry.durability === 0 && entry.charges === 0
            ? "耐久与次数同时耗尽"
            : entry.durability === 0
              ? "耐久归零损坏"
              : entry.charges === 0
                ? "使用次数/弹药耗尽"
                : "",
      };
    }

    consumeConsumableCharge(uid) {
      const entry = this.getByUid(uid);
      if (!entry || entry.type !== "consumable") return null;
      const def = this.getDef(entry);
      if (entry.charges != null) {
        entry.charges = Math.max(0, entry.charges - 1);
      }
      const depleted = entry.charges != null && entry.charges <= 0;
      if (depleted) {
        this.remove(uid);
      }
      return {
        uid,
        name: def ? def.name : entry.itemId,
        remainingCharges: entry.charges,
        depleted,
      };
    }

    repairBestEquipment(durAmt, chgAmt, preferredUid) {
      const candidates = this.entries.filter((e) => {
        const def = this.getDef(e);
        if (!def || def.type !== "weapon") return false;
        const needDur = e.maxDurability != null && e.durability < e.maxDurability;
        const needChg = e.maxCharges != null && e.charges < e.maxCharges;
        return e.broken || needDur || needChg;
      });
      if (!candidates.length) return null;

      let target = preferredUid ? candidates.find((c) => c.uid === preferredUid) : null;
      if (!target) {
        const wearRatio = (item) => {
          const parts = [];
          if (item.maxDurability != null) parts.push((item.durability || 0) / Math.max(1, item.maxDurability));
          if (item.maxCharges != null) parts.push((item.charges || 0) / Math.max(1, item.maxCharges));
          if (!parts.length) return 1;
          return parts.reduce((s, v) => s + v, 0) / parts.length;
        };
        candidates.sort((a, b) => {
          if (a.broken !== b.broken) return a.broken ? -1 : 1;
          return wearRatio(a) - wearRatio(b);
        });
        target = candidates[0];
      }

      const beforeDur = target.durability;
      const beforeChg = target.charges;
      if (target.maxDurability != null) {
        target.durability = Math.min(target.maxDurability, target.durability + (durAmt || 0));
      }
      if (target.maxCharges != null) {
        target.charges = Math.min(target.maxCharges, target.charges + (chgAmt || 0));
      }
      const revived =
        target.broken &&
        (target.durability == null || target.durability > 0) &&
        (target.charges == null || target.charges > 0);
      if (revived) target.broken = false;

      const def = this.getDef(target);
      return {
        uid: target.uid,
        name: def ? def.name : target.itemId,
        durabilityGained: (target.durability || 0) - (beforeDur || 0),
        chargesGained: (target.charges || 0) - (beforeChg || 0),
        durability: target.durability,
        maxDurability: target.maxDurability,
        charges: target.charges,
        maxCharges: target.maxCharges,
        revived,
      };
    }

    repairAllFull() {
      let count = 0;
      for (const e of this.entries) {
        if (e.type !== "weapon") continue;
        const needDur = e.maxDurability != null && e.durability < e.maxDurability;
        const needChg = e.maxCharges != null && e.charges < e.maxCharges;
        if (!e.broken && !needDur && !needChg) continue;
        if (e.maxDurability != null) e.durability = e.maxDurability;
        if (e.maxCharges != null) e.charges = e.maxCharges;
        e.broken = false;
        count++;
      }
      return count;
    }

    hasUsableWeapon() {
      return this.entries.some((e) => e.type === "weapon" && !e.broken);
    }

    getWeaponDurabilitySummary() {
      const list = [];
      let minRatio = 1;
      for (const e of this.entries) {
        if (e.type !== "weapon" || e.maxDurability == null) continue;
        const def = this.getDef(e);
        const ratio = e.durability / Math.max(1, e.maxDurability);
        if (ratio < minRatio) minRatio = ratio;
        list.push({
          uid: e.uid,
          itemId: e.itemId,
          name: def ? def.name : e.itemId,
          short: def ? def.short || def.name : e.itemId,
          icon: def ? def.icon : "",
          durability: e.durability,
          maxDurability: e.maxDurability,
          ratio,
          broken: e.broken,
        });
      }
      return { list, minRatio: list.length ? minRatio : 0 };
    }

    getFreeCellCount() {
      return this.cols * this.rows - this.getCellMap().size;
    }

    snapshot() {
      return {
        cols: this.cols,
        rows: this.rows,
        entries: this.entries.map((e) => Object.assign({}, e)),
      };
    }

    restore(snap) {
      this.cols = snap.cols;
      this.rows = snap.rows;
      this.entries = snap.entries.map((e) => Object.assign({}, e));
    }
  }

  return { BackpackGrid, createItemInstance };
});
