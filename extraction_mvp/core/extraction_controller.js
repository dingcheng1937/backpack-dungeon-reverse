/* ============================================================
 * extraction_mvp/core/extraction_controller.js —— 《背包地牢：荒原搜打撤 MVP》主控制器（v2.0 零 DOM）
 *
 * v2.0 搜打撤赌局核心闭环：
 *   1) 实体蓝图卷轴（bp_*）：探索掉落需占格带回基地或放入加密安全箱才永久解锁；战败未保护则彻底丢失！
 *   2) 加密安全箱（safeBox，GridKit.Occupancy 2D 网格，2×1 → 2×2 → 3×2）：不参战，战败 100% 保留！
 *   3) 真实战败代价：清空随身双层背包 + 参战遗物 + 储物格 + 未保护蓝图卷轴；破产补发应急素材记账赊账债务！
 *   4) 深入贪心倍率（×1.0 → ×1.4 → ×1.9 → ×2.6）：越贪收益越高但敌方越强
 *   5) 撤离信标门控 + 战中「撑完 1 整圈球道读条脱战」：非信标区强撤引来追击战；战中脱战需顶着敌火撑完 1 圈，撑过保装备丢随身行囊，撑不过当场阵亡！
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      ShapeKit: require("../../portable_kit/lib/shape.js"),
      GridKit: require("../../portable_kit/lib/grid.js"),
      CraftKit: require("../../portable_kit/lib/craft.js"),
      RNGKit: require("../../portable_kit/lib/rng.js"),
      EventKit: require("../../portable_kit/lib/events.js"),
      SaveKit: require("../../portable_kit/lib/save.js"),
      EffectRegistryKit: require("../../portable_kit/lib/effect_registry.js"),
      InventoryBoard: require("../../original_restore/core/inventory_board.js").InventoryBoard,
      RecipeManager: require("./recipe_manager.js").RecipeManager,
      BaseManager: require("./base_manager.js").BaseManager,
      RaidBattle: require("./raid_battle.js").RaidBattle,
      RaidEngine: require("./raid_engine.js").RaidEngine,
    };
  } else {
    deps = {
      ShapeKit: root.ShapeKit,
      GridKit: root.GridKit,
      CraftKit: root.CraftKit,
      RNGKit: root.RNGKit,
      EventKit: root.EventKit,
      SaveKit: root.SaveKit,
      EffectRegistryKit: root.EffectRegistryKit,
      InventoryBoard: root.OriginalCore.InventoryBoard,
      RecipeManager: root.ExtractionCore.RecipeManager,
      BaseManager: root.ExtractionCore.BaseManager,
      RaidBattle: root.ExtractionCore.RaidBattle,
      RaidEngine: root.ExtractionCore.RaidEngine,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionCore = root.ExtractionCore || {};
  root.ExtractionCore.ExtractionController = api.ExtractionController;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const {
    ShapeKit,
    GridKit,
    CraftKit,
    EventKit,
    SaveKit,
    EffectRegistryKit,
    InventoryBoard,
    RecipeManager,
    BaseManager,
    RaidBattle,
    RaidEngine,
  } = deps;

  class ExtractionController {
    constructor(opts) {
      const o = opts || {};
      this.itemsData = o.itemsData;
      // 合并普通物品 + 原素材 + 实体蓝图卷轴到统一只读字典（不污染 itemsData.itemsById 原审计表）
      this.itemsById = {
        ...(o.itemsData.itemsById || {}),
        ...(o.itemsData.blueprintItemsById || {}),
      };
      this.recipes = o.itemsData.recipes;
      this.rawMaterialIds = o.itemsData.rawMaterialIds || [];
      this.activeGearIds = o.itemsData.activeGearIds || [];
      this.techTreeData = o.techTreeData;
      this.zonesConfig = o.zonesConfig;
      this.opening = o.zonesConfig.opening;
      this.zonesById = new Map((o.zonesConfig.zones || []).map((z) => [z.id, z]));

      this.seed = String(o.seed || o.zonesConfig.defaultSeed || "ext-mvp-001");
      this.bus = o.bus || new EventKit.EventBus({ maxLog: 600 });

      this.phaseSm = new EventKit.StateMachine("base", {
        base: { startRaid: "explore", restart: "base" },
        explore: { enterBattle: "battle", enterLoot: "loot", extract: "extract_summary", defeat: "defeat_summary", restart: "base" },
        battle: { toLoot: "loot", escapeExtract: "extract_summary", patrolExtract: "extract_summary", defeat: "defeat_summary", restart: "base" },
        loot: { backToExplore: "explore", enterBattle: "battle", extract: "extract_summary", restart: "base" },
        extract_summary: { backToBase: "base", restart: "base" },
        defeat_summary: { backToBase: "base", restart: "base" },
      });

      this.bagRegistry = new EffectRegistryKit.BagEffectRegistry();
      this.triggerRegistry = new EffectRegistryKit.TriggerEffectRegistry();

      this.initNewProfile(this.seed);
    }

    _createFreshBoard(bonuses) {
      const b = bonuses || this.base.getEffectiveBonuses();
      const board = new InventoryBoard({
        itemsById: this.itemsById,
        recipes: this.recipes,
        cols: this.opening.boardCols || 10,
        rows: this.opening.boardRows || 8,
        storageCols: b.storageCols || 6,
        storageRows: b.storageRows || 3,
        useStorageGrid: true,
        relicCols: b.relicCols || 3,
        relicRows: b.relicRows || 2,
        bagRegistry: this.bagRegistry,
      });
      const starterBags = b.upgradeStarterToNineCell
        ? [{ id: "starter_bag", x: 3, y: 2, rotation: 0 }]
        : (this.opening.starterBags || [{ id: this.opening.starterBagId || "leather_bag", x: 4, y: 3, rotation: 0 }]);
      board.loadInitialCharacterItems(
        starterBags.map((sb) => ({
          id: sb.id,
          placement: "bag",
          x: sb.x,
          y: sb.y,
          rotation: sb.rotation || 0,
        }))
      );
      return board;
    }

    initNewProfile(seed) {
      this.seed = String(seed || this.seed || "ext-mvp-001");
      this.phaseSm.state = "base";

      this.recipeManager = new RecipeManager({
        recipes: this.recipes,
        itemsById: this.itemsById,
        dropConfig: this.zonesConfig.recipeDrop,
        initialUnlocked: this.opening.initialUnlockedRecipes || ["iron_sword"],
      });

      this.base = new BaseManager({
        techTreeData: this.techTreeData,
        itemsById: this.itemsById,
        rawMaterialIds: this.rawMaterialIds,
        opening: this.opening,
      });

      const bonuses = this.base.getEffectiveBonuses();
      this.board = this._createFreshBoard(bonuses);

      // 加密安全箱（独立 2D 网格，初始 2×1 = 2格，战败 100% 保留，不参战）
      this.safeBoxCols = bonuses.safeBoxCols || 2;
      this.safeBoxRows = bonuses.safeBoxRows || 1;
      this.safeBoxItems = []; // [{ uid, id, x, y, rotation }]
      this.safeBoxGrid = new GridKit.Occupancy();
      this._safeUid = 5000;

      // 统一跨容器布局撤销/重做历史（同步涵盖画布 + 2D储物格 + 遗物栏 + 临时区 + 加密安全箱）
      this.layoutHistory = new GridKit.LayoutHistory(40);

      // 开局教程素材：刚好够合成 1 把铁剑（2 铁 + 1 木），背包里 0 成品武器
      this.base.addMaterialsList(this.opening.tutorialMaterials || ["mat_iron", "mat_iron", "mat_wood"]);

      this.playerMaxHp = bonuses.maxHp;
      this.playerHp = bonuses.maxHp;
      this.selectedZoneId = "zone_1";
      this.activeRaid = null;
      this.activeBattle = null;
      this.lastOutcome = null;
      this.tutorialDismissed = false;

      this.bus.emit("profile:init", { seed: this.seed });
      return this.getState();
    }

    get phase() {
      return this.phaseSm.state;
    }

    _syncPlayerCaps(healToFull) {
      const bonuses = this.base.getEffectiveBonuses();
      const prevMax = this.playerMaxHp || bonuses.maxHp;
      this.playerMaxHp = bonuses.maxHp;
      if (healToFull) {
        this.playerHp = this.playerMaxHp;
      } else {
        const delta = Math.max(0, this.playerMaxHp - prevMax);
        this.playerHp = Math.min(this.playerMaxHp, (this.playerHp || this.playerMaxHp) + delta);
      }
      this.safeBoxCols = bonuses.safeBoxCols;
      this.safeBoxRows = bonuses.safeBoxRows;
      this._rebuildSafeBoxGrid();
      if (this.board) {
        this.board.storageCols = bonuses.storageCols;
        this.board.storageRows = bonuses.storageRows;
        this.board.rebuildStorageGrid();
        this.board.relicCols = bonuses.relicCols;
        this.board.relicRows = bonuses.relicRows;
        this.board.rebuildRelicGrid();
      }
      return bonuses;
    }

    // ==================== 统一跨容器布局撤销 / 重做（防刷物品 / 吞材料） ====================
    _snapshotCombinedLayout() {
      return {
        board: this.board.snapshotLayout(),
        safeBoxItems: this.safeBoxItems.map((x) => ({ ...x })),
      };
    }

    _restoreCombinedLayout(snap) {
      if (!snap) return;
      if (snap.board) this.board.restoreLayout(snap.board);
      this.safeBoxItems = Array.isArray(snap.safeBoxItems) ? snap.safeBoxItems.map((x) => ({ ...x })) : [];
      this._rebuildSafeBoxGrid();
    }

    _recordLayoutHistory() {
      if (this.layoutHistory) this.layoutHistory.push(this._snapshotCombinedLayout());
    }

    clearLayoutHistory() {
      if (this.layoutHistory) this.layoutHistory.clear();
      if (this.board && this.board.history) this.board.history.clear();
    }

    undoLayout() {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可撤销布局" };
      const prev = this.layoutHistory.undo(this._snapshotCombinedLayout());
      if (!prev) return { ok: false, reason: "没有可撤销的整理记录" };
      this._restoreCombinedLayout(prev);
      return { ok: true };
    }

    redoLayout() {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可重做布局" };
      const next = this.layoutHistory.redo(this._snapshotCombinedLayout());
      if (!next) return { ok: false, reason: "没有可重做的整理记录" };
      this._restoreCombinedLayout(next);
      return { ok: true };
    }

    shiftAll(dx, dy) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可平移背包" };
      const snapBefore = this._snapshotCombinedLayout();
      const res = this.board.shiftAll(dx, dy);
      if (res.ok) this.layoutHistory.push(snapBefore);
      return res;
    }

    // ==================== 加密安全箱（2D Occupancy 网格，2×1 → 2×2 → 3×2） ====================
    _nextSafeUid() {
      this._safeUid += 1;
      return `sb_${this._safeUid}`;
    }

    _rebuildSafeBoxGrid() {
      const g = new GridKit.Occupancy();
      const kept = [];
      for (const it of this.safeBoxItems || []) {
        const def = this.itemsById[it.id];
        if (!def) continue;
        const geom = ShapeKit.geometry(def.shapePattern || "▣", it.rotation || 0, it.x || 0, it.y || 0);
        let fits = geom.cells.length > 0;
        for (const c of geom.cells) {
          if (c.x < 0 || c.y < 0 || c.x >= this.safeBoxCols || c.y >= this.safeBoxRows || g.has(c.x, c.y)) {
            fits = false;
            break;
          }
        }
        if (fits) {
          g.add(it.uid, geom.cells);
          kept.push(it);
        }
      }
      this.safeBoxItems = kept;
      this.safeBoxGrid = g;
    }

    canPlaceInSafeBox(itemId, x, y, rotation, ignoreUid) {
      const def = this.itemsById[itemId];
      if (!def) return { ok: false, reason: "未知物品" };
      if (def.type === "bag") return { ok: false, reason: "底层包裹不可放入加密安全箱" };
      const geom = ShapeKit.geometry(def.shapePattern || "▣", rotation || 0, x, y);
      if (!geom.cells.length) return { ok: false, reason: "无有效占格" };
      for (const c of geom.cells) {
        if (c.x < 0 || c.y < 0 || c.x >= this.safeBoxCols || c.y >= this.safeBoxRows) {
          return { ok: false, errorCode: "SAFEBOX_OUT_OF_BOUNDS", reason: `超出加密安全箱边界（当前 ${this.safeBoxCols}×${this.safeBoxRows} 格）` };
        }
      }
      const sim = new GridKit.Occupancy();
      for (const it of this.safeBoxItems) {
        if (it.uid === ignoreUid) continue;
        const d = this.itemsById[it.id];
        if (!d) continue;
        sim.add(it.uid, ShapeKit.geometry(d.shapePattern || "▣", it.rotation || 0, it.x || 0, it.y || 0).cells);
      }
      for (const c of geom.cells) {
        if (sim.has(c.x, c.y)) return { ok: false, errorCode: "SAFEBOX_OCCUPIED", reason: "安全箱目标格已被占用" };
      }
      return { ok: true, cells: geom.cells };
    }

    findFirstFitSafeBox(itemId) {
      const def = this.itemsById[itemId];
      if (!def || def.type === "bag") return null;
      for (let rot = 0; rot < 4; rot++) {
        for (let y = 0; y < this.safeBoxRows; y++) {
          for (let x = 0; x < this.safeBoxCols; x++) {
            if (this.canPlaceInSafeBox(itemId, x, y, rot).ok) return { x, y, rotation: rot };
          }
        }
      }
      return null;
    }

    moveToSafeBox(source, uid, x, y, rotation) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可操作加密安全箱" };
      const arr = source === "warehouse" ? this.base.warehouse : this.board.containers[source];
      const inst = (arr || []).find((i) => i.uid === uid);
      if (!inst) return { ok: false, reason: "找不到物品" };
      const def = this.itemsById[inst.id];
      if (!def || def.type === "bag") return { ok: false, reason: "底层包裹不可放入安全箱" };

      let tx = x, ty = y, rot = rotation != null ? ((rotation % 4) + 4) % 4 : (inst.rotation || 0);
      if (tx == null || ty == null) {
        const fit = this.findFirstFitSafeBox(inst.id);
        if (!fit) {
          return {
            ok: false,
            errorCode: "SAFEBOX_FULL",
            reason: `加密安全箱已满（${this.safeBoxGrid.map.size}/${this.safeBoxCols * this.safeBoxRows} 格），请先取出低价值物品或升级「行囊缝纫」扩容！`,
          };
        }
        tx = fit.x; ty = fit.y; rot = fit.rotation;
      } else {
        const chk = this.canPlaceInSafeBox(inst.id, tx, ty, rot);
        if (!chk.ok) return chk;
      }

      if (source === "bags" && this.board.containers.bags.length <= 1) {
        return { ok: false, reason: "画布上至少需保留 1 个底层包裹" };
      }

      if (source === "warehouse") {
        this.base.removeFromWarehouse(uid);
      } else {
        this._recordLayoutHistory();
        const rem = this.board.removeFromContainer(source, uid);
        if (!rem.ok) {
          this.layoutHistory.past.pop();
          return rem;
        }
      }

      const sbInst = { uid: this._nextSafeUid(), id: inst.id, x: tx, y: ty, rotation: rot };
      this.safeBoxItems.push(sbInst);
      this._rebuildSafeBoxGrid();
      if (source === "warehouse") this.clearLayoutHistory();
      this.bus.emit("safebox:in", { id: sbInst.id, name: def.name });
      return { ok: true, item: sbInst };
    }

    moveSafeBoxItem(uid, x, y, rotation) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可操作安全箱" };
      const inst = this.safeBoxItems.find((i) => i.uid === uid);
      if (!inst) return { ok: false, reason: "安全箱中找不到该物品" };
      const nextRot = rotation != null ? ((rotation % 4) + 4) % 4 : (inst.rotation || 0);
      const chk = this.canPlaceInSafeBox(inst.id, x, y, nextRot, uid);
      if (!chk.ok) return chk;
      this._recordLayoutHistory();
      inst.x = x; inst.y = y; inst.rotation = nextRot;
      this._rebuildSafeBoxGrid();
      return { ok: true, item: inst };
    }

    rotateSafeBoxItem(uid) {
      const inst = this.safeBoxItems.find((i) => i.uid === uid);
      if (!inst) return { ok: false, reason: "找不到物品" };
      return this.moveSafeBoxItem(uid, inst.x, inst.y, (inst.rotation + 1) % 4);
    }

    removeFromSafeBox(uid, dest) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可操作安全箱" };
      const idx = this.safeBoxItems.findIndex((i) => i.uid === uid);
      if (idx === -1) return { ok: false, reason: "安全箱中找不到该物品" };
      const itemId = this.safeBoxItems[idx].id;
      const target = dest || (this.canStoreInPouch(itemId) ? "storage" : "temporary");
      if (target === "storage" && !this.canStoreInPouch(itemId)) {
        return { ok: false, reason: "随身储物格空间不足，无法取出至储物格" };
      }
      if (target === "warehouse" && this.phase === "base") {
        const [removed] = this.safeBoxItems.splice(idx, 1);
        this._rebuildSafeBoxGrid();
        this.base.addToWarehouse(removed.id);
        this.clearLayoutHistory();
        return { ok: true, dest: "warehouse", item: removed };
      }
      this._recordLayoutHistory();
      const [removed] = this.safeBoxItems.splice(idx, 1);
      this._rebuildSafeBoxGrid();
      const added = this.board.addAcquiredItem(removed.id, target);
      return { ok: true, dest: added.container, item: added.item };
    }

    countActiveTrackTriggers() {
      const entries = [];
      for (const it of this.board.containers.items) {
        const def = this.itemsById[it.id];
        if (!def || !def.shapePattern) continue;
        const g = ShapeKit.geometry(def.shapePattern, it.rotation || 0, it.x, it.y);
        if (g.triggers.length > 0) entries.push({ uid: it.uid, id: it.id, triggers: g.triggers });
      }
      const lookup = GridKit.buildTriggerLookup(entries);
      const track = this.board.tracks[this.board.ballTrackIndex] || [];
      let hits = 0;
      for (const e of track) {
        const list = lookup.get(`${e.x},${e.y},${e.side}`);
        if (list && list.length) hits += list.length;
      }
      return hits;
    }

    // ==================== 遗物槽位操作 ====================
    placeRelicFromTray(source, uid, x, y, rotation) {
      if (source === "warehouse") {
        const inst = this.base.warehouse.find((i) => i.uid === uid);
        if (!inst) return { ok: false, reason: "仓库找不到该遗物" };
        const def = this.itemsById[inst.id];
        if (!def || def.type !== "relic") return { ok: false, reason: "仅遗物可放入遗物栏" };
        const fit = this.board.findFirstFitRelic(inst.id);
        const tx = x != null ? x : fit?.x;
        const ty = y != null ? y : fit?.y;
        const rot = rotation != null ? rotation : (fit?.rotation ?? 0);
        if (tx == null || ty == null) {
          return { ok: false, errorCode: "RELIC_SLOT_LOCKED", reason: `遗物栏空间不足（已解锁 ${this.board.relicCols}×${this.board.relicRows}）` };
        }
        const chk = this.board.canPlaceRelic(inst.id, tx, ty, rot);
        if (!chk.ok) return { ...chk, errorCode: "RELIC_SLOT_LOCKED" };
        this.base.removeFromWarehouse(uid);
        const added = this.board.addAcquiredItem(inst.id, "temporary");
        return this.board.placeRelicFromTray("temporary", added.item.uid, tx, ty, rot);
      }
      const res = this.board.placeRelicFromTray(source, uid, x, y, rotation);
      if (!res.ok) return { ...res, errorCode: "RELIC_SLOT_LOCKED" };
      return res;
    }

    // ==================== 真实 2D 随身储物格、临时暂存与统一跨容器拖拽/互换引擎 ====================
    canStoreInPouch(itemIdOrExtraCells) {
      if (typeof itemIdOrExtraCells === "string") {
        return this.board.findFirstFitStorage(itemIdOrExtraCells) != null;
      }
      const need = Math.max(1, Number(itemIdOrExtraCells) || 1);
      return this.board.getStorageOccupiedCellCount() + need <= this.board.getStorageCapacity();
    }

    moveTempToStorage(uid) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可调整储物格" };
      const inst = this.board.containers.temporary.find((i) => i.uid === uid);
      if (!inst) return { ok: false, reason: "临时区找不到该物品" };
      const fit = this.board.findFirstFitStorage(inst.id);
      if (!fit) {
        return {
          ok: false,
          errorCode: "POUCH_FULL",
          reason: `随身储物格空间不足（${this.board.getStorageOccupiedCellCount()}/${this.board.getStorageCapacity()}格），请整理、现场合成或移入安全箱！`,
        };
      }
      const snapBefore = this._snapshotCombinedLayout();
      const res = this.board.moveTemporaryToStorage(uid);
      if (res.ok) this.layoutHistory.push(snapBefore);
      return res;
    }

    moveBoardItemToStorage(uid) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可调整背包" };
      const isBag = this.board.containers.bags.some((b) => b.uid === uid);
      if (isBag && this.board.containers.bags.length <= 1) {
        return { ok: false, reason: "画布上至少需保留 1 个底层包裹" };
      }
      if (isBag && !this.board.grid.isBaseEmpty(uid)) {
        return { ok: false, reason: "包裹内仍有物品，请先移出内部物品" };
      }
      const inst = isBag
        ? this.board.containers.bags.find((b) => b.uid === uid)
        : this.board.containers.items.find((i) => i.uid === uid);
      if (!inst) return { ok: false, reason: "画布上找不到该物品" };
      if (!this.board.findFirstFitStorage(inst.id)) {
        return {
          ok: false,
          errorCode: "POUCH_FULL",
          reason: `随身储物格空间不足（${this.board.getStorageOccupiedCellCount()}/${this.board.getStorageCapacity()}格），可先暂存到临时区整理！`,
        };
      }
      const snapBefore = this._snapshotCombinedLayout();
      const res = this.board.moveBoardItemToStorage(uid);
      if (res.ok) this.layoutHistory.push(snapBefore);
      return res;
    }

    moveRelicToStorage(uid) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可卸下遗物" };
      const inst = this.board.containers.relics.find((r) => r.uid === uid);
      if (!inst) return { ok: false, reason: "遗物栏中找不到该遗物" };
      if (!this.board.findFirstFitStorage(inst.id)) {
        return {
          ok: false,
          errorCode: "POUCH_FULL",
          reason: `随身储物格空间不足（${this.board.getStorageOccupiedCellCount()}/${this.board.getStorageCapacity()}格），可先拖到临时区暂存！`,
        };
      }
      const snapBefore = this._snapshotCombinedLayout();
      const res = this.board.moveRelicToStorage(uid);
      if (res.ok) this.layoutHistory.push(snapBefore);
      return res;
    }

    moveToTemporary(source, uid) {
      return this.executeDrop({ source, uid }, { container: "temporary" });
    }

    rotateItem(source, uid) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可旋转物品" };
      if (source === "bags" || source === "items") {
        const snapBefore = this._snapshotCombinedLayout();
        const res = this.board.rotateOnBoard(uid);
        if (res.ok) this.layoutHistory.push(snapBefore);
        return res;
      }
      if (source === "storage") {
        const snapBefore = this._snapshotCombinedLayout();
        const res = this.board.rotateInStorage(uid);
        if (res.ok) this.layoutHistory.push(snapBefore);
        return res;
      }
      if (source === "safebox") {
        return this.rotateSafeBoxItem(uid);
      }
      if (source === "relics") {
        const snapBefore = this._snapshotCombinedLayout();
        const res = this.board.rotateRelic(uid);
        if (res.ok) this.layoutHistory.push(snapBefore);
        return res;
      }
      return { ok: false, reason: "该容器内物品无需原地旋转" };
    }

    _getContainerList(source) {
      if (source === "safebox") return this.safeBoxItems;
      if (source === "warehouse") return this.base.warehouse;
      return this.board.containers[source] || null;
    }

    _isTypeAllowedIn(itemId, container) {
      const def = this.itemsById[itemId];
      if (!def) return { ok: false, reason: "未知物品定义" };
      if (container === "board" && def.type === "relic") {
        return { ok: false, reason: "遗物请放入下方遗物栏或随身储物格" };
      }
      if (container === "safebox" && def.type === "bag") {
        return { ok: false, reason: "底层包裹不可放入加密安全箱" };
      }
      if (container === "relics" && def.type !== "relic") {
        return { ok: false, reason: "仅遗物可放入参战遗物栏" };
      }
      if (container === "warehouse") {
        if (this.phase !== "base") return { ok: false, reason: "仅在基地可存入安全仓库" };
        if (def.type === "blueprint") return { ok: false, reason: "蓝图卷轴带回基地已自动破译，无需存仓" };
      }
      return { ok: true };
    }

    _countTriggerHitsAt(itemId, x, y, rot) {
      const def = this.itemsById[itemId];
      if (!def || def.type === "bag" || !def.shapePattern) return 0;
      const track = this.board.tracks[this.board.ballTrackIndex] || [];
      if (!track.length) return 0;
      const edgeSet = new Set(track.map((e) => `${e.x},${e.y},${e.side}`));
      const g = ShapeKit.geometry(def.shapePattern, rot || 0, x, y);
      let hits = 0;
      for (const tr of g.triggers) {
        if (edgeSet.has(`${tr.x},${tr.y},${tr.side}`)) hits++;
      }
      return hits;
    }

    _buildSimOccForContainer(container, excludeUids, extraItem) {
      const ex = new Set(excludeUids || []);
      const occ = new GridKit.Occupancy();
      const list =
        container === "board_bags" ? this.board.containers.bags :
        container === "board_items" ? this.board.containers.items :
        container === "storage" ? this.board.containers.storage :
        container === "safebox" ? this.safeBoxItems :
        container === "relics" ? this.board.containers.relics : [];
      for (const it of list) {
        if (ex.has(it.uid)) continue;
        const d = this.itemsById[it.id];
        if (!d) continue;
        occ.add(it.uid, ShapeKit.geometry(d.shapePattern || "▣", it.rotation || 0, it.x || 0, it.y || 0).cells);
      }
      if (extraItem) {
        const d = this.itemsById[extraItem.id];
        if (d) {
          occ.add(extraItem.uid || "__new", ShapeKit.geometry(d.shapePattern || "▣", extraItem.rotation || 0, extraItem.x, extraItem.y).cells);
        }
      }
      return occ;
    }

    _makePlacementTester(containerKey, occ) {
      if (containerKey === "board_bags") {
        return (bx, by, brot, itemId) => {
          const d = this.itemsById[itemId];
          if (!d) return false;
          const g = ShapeKit.geometry(d.shapePattern || "▣", brot, bx, by);
          if (!g.cells.length) return false;
          for (const c of g.cells) {
            if (c.x < 0 || c.y < 0 || c.x >= this.board.cols || c.y >= this.board.rows) return false;
            if (!this.board.grid.isCellUnlocked(c.x, c.y)) return false;
            if (occ.has(c.x, c.y)) return false;
          }
          return true;
        };
      }
      if (containerKey === "board_items") {
        return (bx, by, brot, itemId) => {
          const d = this.itemsById[itemId];
          if (!d) return false;
          const g = ShapeKit.geometry(d.shapePattern || "▣", brot, bx, by);
          if (!g.cells.length) return false;
          for (const c of g.cells) {
            if (c.x < 0 || c.y < 0 || c.x >= this.board.cols || c.y >= this.board.rows) return false;
            if (!this.board.grid.base.has(c.x, c.y)) return false;
            if (occ.has(c.x, c.y)) return false;
          }
          return true;
        };
      }
      const dims =
        containerKey === "storage" ? { cols: this.board.storageCols, rows: this.board.storageRows } :
        containerKey === "safebox" ? { cols: this.safeBoxCols, rows: this.safeBoxRows } :
        { cols: this.board.relicCols, rows: this.board.relicRows };
      return (bx, by, brot, itemId) => {
        const d = this.itemsById[itemId];
        if (!d) return false;
        const g = ShapeKit.geometry(d.shapePattern || "▣", brot, bx, by);
        if (!g.cells.length) return false;
        for (const c of g.cells) {
          if (c.x < 0 || c.y < 0 || c.x >= dims.cols || c.y >= dims.rows) return false;
          if (occ.has(c.x, c.y)) return false;
        }
        return true;
      };
    }

    _findFirstFitWithTester(containerKey, itemId, tester) {
      const dims =
        containerKey === "storage" ? { cols: this.board.storageCols, rows: this.board.storageRows } :
        containerKey === "safebox" ? { cols: this.safeBoxCols, rows: this.safeBoxRows } :
        containerKey === "relics" ? { cols: this.board.relicCols, rows: this.board.relicRows } :
        { cols: this.board.cols, rows: this.board.rows };
      for (let rot = 0; rot < 4; rot++) {
        for (let y = 0; y < dims.rows; y++) {
          for (let x = 0; x < dims.cols; x++) {
            if (tester(x, y, rot, itemId)) return { x, y, rotation: rot };
          }
        }
      }
      return null;
    }

    _planDrop(dragSpec, target) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可调整背包布局" };
      if (!dragSpec || !target) return { ok: false, reason: "无效拖拽参数" };
      const { source, uid } = dragSpec;
      const dest = target.container;
      if (source === "warehouse" && this.phase !== "base") {
        return { ok: false, reason: "仅在基地可从安全仓库取物" };
      }

      const srcList = this._getContainerList(source);
      const inst = srcList ? srcList.find((x) => x.uid === uid) : null;
      if (!inst) return { ok: false, reason: "找不到源物品" };
      const def = this.itemsById[inst.id];
      if (!def) return { ok: false, reason: "未知物品定义" };

      const typeChk = this._isTypeAllowedIn(inst.id, dest);
      if (!typeChk.ok) return typeChk;

      if (source === "bags") {
        if (!this.board.grid.isBaseEmpty(uid)) {
          return { ok: false, reason: "包裹内仍有物品，请先移出内部物品再移动包裹" };
        }
        if (dest !== "board" && this.board.containers.bags.length <= 1) {
          return { ok: false, reason: "画布上至少需保留 1 个底层包裹" };
        }
      }

      // 非网格投放区（临时区 / 基地仓库）
      if (dest === "temporary" || dest === "warehouse") {
        if (source === dest) return { ok: true, mode: "noop" };
        return { ok: true, mode: "stage", source, uid, inst, def, destContainer: dest };
      }

      // 2D 网格目标：board / storage / safebox / relics
      const rot = dragSpec.rotation != null ? (((dragSpec.rotation % 4) + 4) % 4) : (inst.rotation || 0);
      const tx = Number(target.x);
      const ty = Number(target.y);
      if (!Number.isInteger(tx) || !Number.isInteger(ty)) {
        return { ok: false, reason: "无效落点坐标" };
      }

      const destListKey = dest === "board" ? (def.type === "bag" ? "bags" : "items") : dest;
      const sameGrid = source === destListKey;
      const ignoreUid = sameGrid ? uid : null;

      let ov;
      if (dest === "board") {
        ov = this.board.findOverlapsOnBoard(inst.id, tx, ty, rot, ignoreUid);
      } else if (dest === "storage") {
        ov = this.board.findOverlapsOnRectGrid(this.board.containers.storage, this.board.storageCols, this.board.storageRows, inst.id, tx, ty, rot, ignoreUid);
      } else if (dest === "safebox") {
        ov = this.board.findOverlapsOnRectGrid(this.safeBoxItems, this.safeBoxCols, this.safeBoxRows, inst.id, tx, ty, rot, ignoreUid);
      } else if (dest === "relics") {
        ov = this.board.findOverlapsOnRectGrid(this.board.containers.relics, this.board.relicCols, this.board.relicRows, inst.id, tx, ty, rot, ignoreUid);
      } else {
        return { ok: false, reason: "未知目标容器" };
      }

      if (!ov.ok) return { ok: false, reason: ov.reason, cells: ov.cells || [] };

      const activeTriggerHits = dest === "board" ? this._countTriggerHitsAt(inst.id, tx, ty, rot) : 0;

      // 0 重叠：普通落位
      if (ov.overlaps.length === 0) {
        if (sameGrid && inst.x === tx && inst.y === ty && (inst.rotation || 0) === rot) {
          return { ok: true, mode: "noop", cells: ov.cells, x: tx, y: ty, rotation: rot, activeTriggerHits };
        }
        return {
          ok: true,
          mode: "place",
          source,
          uid,
          inst,
          def,
          destContainer: dest,
          destListKey,
          x: tx,
          y: ty,
          rotation: rot,
          cells: ov.cells,
          activeTriggerHits,
        };
      }

      // ≥2 件重叠：拒绝
      if (ov.overlaps.length > 1) {
        return {
          ok: false,
          reason: `目标位置与 ${ov.overlaps.length} 件物品重叠，请先移开或暂存到储物格/临时区`,
          cells: ov.cells,
        };
      }

      // 恰好 1 件重叠：优先一步原子互换（swap），放不下则降级为顶起换手（displace）
      const other = ov.overlaps[0];
      if (dest === "board" && def.type === "bag" && !this.board.grid.isBaseEmpty(other.uid)) {
        return { ok: false, reason: "目标位置的底层包裹内仍有物品，无法互换", cells: ov.cells };
      }

      const sourceIsGrid = ["bags", "items", "storage", "safebox", "relics"].includes(source);
      const sourceContainer = (source === "bags" || source === "items") ? "board" : source;
      const otherAllowedInSource = sourceIsGrid && this._isTypeAllowedIn(other.id, sourceContainer).ok
        && !(source === "bags" && this.itemsById[other.id]?.type !== "bag")
        && !(source === "items" && this.itemsById[other.id]?.type === "bag");

      if (otherAllowedInSource) {
        const anchorCells = ShapeKit.geometry(def.shapePattern || "▣", inst.rotation || 0, inst.x || 0, inst.y || 0).cells;
        const srcSimKey = source === "bags" ? "board_bags" : source === "items" ? "board_items" : source;
        let simOcc;
        if (sameGrid) {
          simOcc = this._buildSimOccForContainer(srcSimKey, [inst.uid, other.uid], {
            uid: inst.uid,
            id: inst.id,
            x: tx,
            y: ty,
            rotation: rot,
          });
        } else {
          simOcc = this._buildSimOccForContainer(srcSimKey, [inst.uid], null);
        }
        const tester = this._makePlacementTester(srcSimKey, simOcc);
        let swapPos = this.board.findSwapAnchorPlacement(other.id, other.rotation || 0, anchorCells, (bx, by, brot) =>
          tester(bx, by, brot, other.id)
        );
        // 跨容器换回储物格/安全箱时，若旧锚点形状塞不下但容器内有其他空位，自动找首个空位落位
        if (!swapPos && !sameGrid && (source === "storage" || source === "safebox")) {
          swapPos = this._findFirstFitWithTester(srcSimKey, other.id, tester);
        }
        if (swapPos) {
          return {
            ok: true,
            mode: "swap",
            source,
            uid,
            inst,
            def,
            destContainer: dest,
            destListKey,
            x: tx,
            y: ty,
            rotation: rot,
            cells: ov.cells,
            swapTarget: other,
            swapDestContainer: sourceContainer,
            swapDestListKey: source,
            swapPos,
            activeTriggerHits,
          };
        }
      }

      // 降级：顶起换手（A 落位，B 移入 temporary 并立即交到玩家手上继续拖拽！）
      return {
        ok: true,
        mode: "displace",
        source,
        uid,
        inst,
        def,
        destContainer: dest,
        destListKey,
        x: tx,
        y: ty,
        rotation: rot,
        cells: ov.cells,
        displaceTarget: other,
        activeTriggerHits,
      };
    }

    previewDrop(dragSpec, target) {
      const p = this._planDrop(dragSpec, target);
      if (!p.ok) return { ok: false, reason: p.reason, cells: p.cells || [] };
      return {
        ok: true,
        mode: p.mode,
        cells: p.cells || [],
        x: p.x,
        y: p.y,
        rotation: p.rotation,
        activeTriggerHits: p.activeTriggerHits || 0,
        swapTarget: p.swapTarget ? { uid: p.swapTarget.uid, id: p.swapTarget.id, name: this.itemsById[p.swapTarget.id]?.name } : null,
        swapPos: p.swapPos || null,
        displaceTarget: p.displaceTarget ? { uid: p.displaceTarget.uid, id: p.displaceTarget.id, name: this.itemsById[p.displaceTarget.id]?.name } : null,
      };
    }

    _rebuildAllGrids(followBall) {
      this.board.rebuildGrid(Boolean(followBall));
      this._rebuildSafeBoxGrid();
    }

    executeDrop(dragSpec, target) {
      const plan = this._planDrop(dragSpec, target);
      if (!plan.ok) return plan;
      if (plan.mode === "noop") return { ok: true, action: "noop" };

      const touchesWarehouse = plan.source === "warehouse" || plan.destContainer === "warehouse";
      if (!touchesWarehouse) this._recordLayoutHistory();

      const removeFromSrc = (src, targetUid) => {
        if (src === "warehouse") return this.base.removeFromWarehouse(targetUid);
        const list = this._getContainerList(src);
        const idx = list.findIndex((x) => x.uid === targetUid);
        if (idx === -1) return null;
        return list.splice(idx, 1)[0];
      };

      const pushToDest = (listKey, itemObj, x, y, rot) => {
        if (listKey === "warehouse") {
          return this.base.addToWarehouse(itemObj.id);
        }
        const obj = {
          uid: listKey === "safebox" && !String(itemObj.uid).startsWith("sb_")
            ? this._nextSafeUid()
            : (String(itemObj.uid).startsWith("wh_") ? this.board.nextUid(itemObj.id) : itemObj.uid),
          id: itemObj.id,
          x: x != null ? x : 0,
          y: y != null ? y : 0,
          rotation: rot != null ? rot : (itemObj.rotation || 0),
        };
        if (listKey === "safebox") this.safeBoxItems.push(obj);
        else this.board.containers[listKey].push(obj);
        return obj;
      };

      let followBall = plan.source === "bags" || plan.destListKey === "bags";
      let result;

      if (plan.mode === "stage") {
        const moved = removeFromSrc(plan.source, plan.uid);
        if (plan.destContainer === "warehouse") {
          const stored = this.base.addToWarehouse(moved.id);
          this._rebuildAllGrids(followBall);
          this.clearLayoutHistory();
          this.bus.emit("base:warehouse_in", { id: moved.id });
          return { ok: true, action: "stage", destContainer: "warehouse", item: stored };
        }
        const placed = pushToDest("temporary", moved, 0, 0, moved.rotation || 0);
        this._rebuildAllGrids(followBall);
        if (touchesWarehouse) this.clearLayoutHistory();
        return { ok: true, action: "stage", destContainer: "temporary", item: placed };
      }

      if (plan.mode === "place") {
        const moved = removeFromSrc(plan.source, plan.uid);
        const placed = pushToDest(plan.destListKey, moved, plan.x, plan.y, plan.rotation);
        this._rebuildAllGrids(followBall);
        if (touchesWarehouse) this.clearLayoutHistory();
        return {
          ok: true,
          action: "place",
          destContainer: plan.destContainer,
          destListKey: plan.destListKey,
          item: placed,
        };
      }

      if (plan.mode === "swap") {
        const sameGrid = plan.source === plan.destListKey;
        if (sameGrid) {
          plan.inst.x = plan.x;
          plan.inst.y = plan.y;
          plan.inst.rotation = plan.rotation;
          plan.swapTarget.x = plan.swapPos.x;
          plan.swapTarget.y = plan.swapPos.y;
          plan.swapTarget.rotation = plan.swapPos.rotation;
          this._rebuildAllGrids(followBall);
          result = {
            ok: true,
            action: "swap",
            destContainer: plan.destContainer,
            destListKey: plan.destListKey,
            item: plan.inst,
            swappedItem: plan.swapTarget,
            swapDestListKey: plan.swapDestListKey,
          };
        } else {
          const movedA = removeFromSrc(plan.source, plan.uid);
          const movedB = removeFromSrc(plan.destListKey, plan.swapTarget.uid);
          const placedA = pushToDest(plan.destListKey, movedA, plan.x, plan.y, plan.rotation);
          const placedB = pushToDest(plan.swapDestListKey, movedB, plan.swapPos.x, plan.swapPos.y, plan.swapPos.rotation);
          this._rebuildAllGrids(followBall || plan.swapDestListKey === "bags");
          result = {
            ok: true,
            action: "swap",
            destContainer: plan.destContainer,
            destListKey: plan.destListKey,
            item: placedA,
            swappedItem: placedB,
            swapDestListKey: plan.swapDestListKey,
          };
        }
        if (touchesWarehouse) this.clearLayoutHistory();
        return result;
      }

      // displace：A 落位，B 移入 temporary 并返回 pickupNext 给前端直接粘到鼠标手上
      const movedA = removeFromSrc(plan.source, plan.uid);
      const displacedB = removeFromSrc(plan.destListKey, plan.displaceTarget.uid);
      const placedA = pushToDest(plan.destListKey, movedA, plan.x, plan.y, plan.rotation);
      const stagedB = pushToDest("temporary", displacedB, 0, 0, displacedB.rotation || 0);
      this._rebuildAllGrids(followBall);
      if (touchesWarehouse) this.clearLayoutHistory();
      return {
        ok: true,
        action: "displace",
        destContainer: plan.destContainer,
        destListKey: plan.destListKey,
        item: placedA,
        displacedItem: stagedB,
        pickupNext: {
          source: "temporary",
          uid: stagedB.uid,
          itemId: stagedB.id,
          rotation: stagedB.rotation || 0,
        },
      };
    }

    discardItem(source, uid) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可丢弃物品" };
      if (source === "bags" && this.board.containers.bags.length <= 1) {
        return { ok: false, reason: "至少需保留 1 个底层包裹" };
      }
      if (source === "safebox") {
        const idx = this.safeBoxItems.findIndex((x) => x.uid === uid);
        if (idx === -1) return { ok: false, reason: "安全箱中找不到该物品" };
        const [removed] = this.safeBoxItems.splice(idx, 1);
        this._rebuildSafeBoxGrid();
        this.clearLayoutHistory();
        this.bus.emit("inventory:discard", { source, id: removed.id });
        return { ok: true, item: removed };
      }
      const res = this.board.removeFromContainer(source, uid);
      if (res.ok) {
        this.clearLayoutHistory();
        this.bus.emit("inventory:discard", { source, id: res.item.id });
      }
      return res;
    }

    // ==================== 基地安全仓库与 50%/65% 折旧拆解 ====================
    moveBoardOrPouchToWarehouse(source, uid) {
      if (this.phase !== "base") return { ok: false, reason: "仅在基地可存入安全仓库" };
      if (source === "bags" && this.board.containers.bags.length <= 1) {
        return { ok: false, reason: "至少需保留 1 个底层包裹在画布上" };
      }
      if (source === "safebox") {
        return this.removeFromSafeBox(uid, "warehouse");
      }
      const rem = this.board.removeFromContainer(source, uid);
      if (!rem.ok) return rem;
      const stored = this.base.addToWarehouse(rem.item.id);
      this.clearLayoutHistory();
      this.bus.emit("base:warehouse_in", { id: rem.item.id });
      return { ok: true, stored };
    }

    takeFromWarehouseToTemp(uid) {
      if (this.phase !== "base") return { ok: false, reason: "仅在基地可从仓库取物" };
      const inst = this.base.removeFromWarehouse(uid);
      if (!inst) return { ok: false, reason: "仓库中找不到该物品" };
      const added = this.board.addAcquiredItem(inst.id, "temporary");
      this.clearLayoutHistory();
      this.bus.emit("base:warehouse_out", { id: inst.id });
      return { ok: true, inst: added.item };
    }

    withdrawMaterialToStorage(matId) {
      if (this.phase !== "base") return { ok: false, reason: "仅在基地可取出原素材" };
      if (!this.canStoreInPouch(matId)) {
        return { ok: false, reason: `随身储物格空间不足（已占 ${this.board.getStorageOccupiedCellCount()}/${this.board.getStorageCapacity()} 格）` };
      }
      if ((this.base.materialBank[matId] || 0) <= 0) {
        return { ok: false, reason: "基地该原素材余额不足" };
      }
      this.base.materialBank[matId] -= 1;
      const added = this.board.addAcquiredItem(matId, "storage");
      this.clearLayoutHistory();
      return { ok: true, inst: added.item };
    }

    previewSalvage(itemId) {
      const rate = this.base.getEffectiveBonuses().salvageRate;
      return this.recipeManager.previewSalvage(itemId, rate);
    }

    salvageItem(source, uid) {
      if (this.phase !== "base") return { ok: false, reason: "折旧拆解仅可在基地进行" };
      let inst = null;
      if (source === "warehouse") inst = this.base.warehouse.find((x) => x.uid === uid);
      else if (source === "safebox") inst = this.safeBoxItems.find((x) => x.uid === uid);
      else if (this.board.containers[source]) inst = this.board.containers[source].find((x) => x.uid === uid);
      if (!inst) return { ok: false, reason: "找不到要拆解的物品" };
      if (source === "bags" && this.board.containers.bags.length <= 1) return { ok: false, reason: "不可拆解最后一个底层包裹" };
      if (source === "bags" && !this.board.grid.isBaseEmpty(uid)) return { ok: false, reason: "包裹内仍有物品，请先移出再拆解" };

      const preview = this.previewSalvage(inst.id);
      if (!preview.ok) return preview;

      if (source === "warehouse") this.base.removeFromWarehouse(uid);
      else if (source === "safebox") {
        const idx = this.safeBoxItems.findIndex((x) => x.uid === uid);
        if (idx !== -1) this.safeBoxItems.splice(idx, 1);
        this._rebuildSafeBoxGrid();
      } else {
        const rem = this.board.removeFromContainer(source, uid);
        if (!rem.ok) return rem;
      }

      this.base.addMaterialsList(preview.yieldIds);
      this.base.stats.totalSalvaged += 1;
      this.clearLayoutHistory();
      this.bus.emit("base:salvage", {
        itemId: inst.id,
        itemName: preview.itemName,
        rate: preview.rate,
        yieldIds: preview.yieldIds,
      });
      return { ok: true, ...preview };
    }

    // ==================== 基地科技树研究 ====================
    researchTech(techId) {
      if (this.phase !== "base") return { ok: false, reason: "仅可在基地建设科技设施" };
      const res = this.base.researchTech(techId, this.recipeManager);
      if (!res.ok) return res;
      this._syncPlayerCaps(true);
      this.clearLayoutHistory();
      this.bus.emit("base:tech_researched", {
        techId,
        name: res.node.name,
        newlyUnlockedRecipes: res.newlyUnlockedRecipes,
        duplicateRefundMaterial: res.duplicateRefundMaterial,
      });
      return res;
    }

    // ==================== 双上下文已知配方合成 ====================
    _buildCraftContainers() {
      const basePool = {
        storage: this.board.containers.storage,
        temporary: this.board.containers.temporary,
        items: this.board.containers.items,
        bags: this.board.containers.bags,
        relics: this.board.containers.relics,
      };
      if (this.phase !== "base") return basePool;

      const bankList = [];
      for (const [mid, count] of Object.entries(this.base.materialBank)) {
        for (let i = 0; i < count; i++) bankList.push({ uid: `bank_${mid}_${i}`, id: mid });
      }
      return {
        bank: bankList,
        warehouse: this.base.warehouse,
        ...basePool,
      };
    }

    getCraftableRecipes(opts) {
      const containers = this._buildCraftContainers();
      const allOwned = [];
      for (const arr of Object.values(containers)) for (const it of arr) allOwned.push(it);
      return this.recipeManager.getVisibleRecipes(allOwned, {
        showAll: opts && opts.showAll !== undefined ? opts.showAll : true,
      });
    }

    craftRecipe(recipeId, opts) {
      if (this.phase === "battle" || this.phase === "extract_summary" || this.phase === "defeat_summary") {
        return { ok: false, reason: "当前阶段不可合成" };
      }
      if (!this.recipeManager.isUnlocked(recipeId)) {
        return { ok: false, errorCode: "RECIPE_LOCKED", reason: "该配方尚未解锁，需把蓝图卷轴带回基地或建设科技习得" };
      }
      const recipe = this.recipeManager.getRecipe(recipeId);
      if (!recipe) return { ok: false, reason: "未知配方" };

      const containers = this._buildCraftContainers();
      const priority = { bank: -2, warehouse: -1, storage: 0, temporary: 1, items: 2, bags_empty: 3, bags: 4, relics: 5 };
      const res = CraftKit.consumeMaterials(recipe, containers, {
        priority,
        isContainerEmpty: (bag) => this.board.grid.isBaseEmpty(bag.uid),
      });
      if (!res.ok) return res;

      let needRebuild = false;
      let needRelicRebuild = false;
      let needStorageRebuild = false;
      for (const rem of res.removed) {
        if (rem.source === "bank") {
          this.base.materialBank[rem.item.id] = Math.max(0, (this.base.materialBank[rem.item.id] || 0) - 1);
        } else if (rem.source === "warehouse") {
          this.base.removeFromWarehouse(rem.item.uid);
        } else {
          const arr = this.board.containers[rem.source];
          const idx = arr.findIndex((x) => x.uid === rem.item.uid);
          if (idx !== -1) arr.splice(idx, 1);
          if (rem.source === "bags" || rem.source === "items") needRebuild = true;
          if (rem.source === "relics") needRelicRebuild = true;
          if (rem.source === "storage") needStorageRebuild = true;
        }
      }
      if (needRebuild) this.board.rebuildGrid(true);
      if (needRelicRebuild) this.board.rebuildRelicGrid();
      if (needStorageRebuild) this.board.rebuildStorageGrid();

      const added = this.board.addAcquiredItem(recipe.resultId, "temporary");
      const inst = added.item;
      let autoPlaced = false;
      if (opts && opts.autoPlace) {
        const def = this.itemsById[recipe.resultId];
        if (def && def.type === "relic") {
          const r = this.placeRelicFromTray("temporary", inst.uid);
          autoPlaced = r.ok;
        } else {
          const fit = this.board.findFirstFitOnBoard(recipe.resultId);
          if (fit) {
            const r = this.board.placeFromTray("temporary", inst.uid, fit.x, fit.y, fit.rotation);
            autoPlaced = r.ok;
          }
        }
      }

      this.base.stats.totalCrafted += 1;
      this.clearLayoutHistory();
      this.bus.emit("craft:done", {
        recipeId,
        resultId: recipe.resultId,
        name: recipe.name,
        inRaid: this.phase !== "base",
        autoPlaced,
      });
      return { ok: true, resultId: recipe.resultId, inst, autoPlaced, removed: res.removed };
    }

    // ==================== 非战斗期现场服用消耗品 ====================
    useFieldConsumable(source, uid) {
      if (this.phase !== "explore" && this.phase !== "loot") {
        return { ok: false, reason: "仅探索间隙可直接服用补给品（战斗中请点战中快捷栏）" };
      }
      const arr = this.board.containers[source];
      if (!arr) return { ok: false, reason: "未知容器" };
      const idx = arr.findIndex((x) => x.uid === uid);
      if (idx === -1) return { ok: false, reason: "找不到物品" };
      const inst = arr[idx];
      const def = this.itemsById[inst.id];
      if (!def || def.type !== "consumable") return { ok: false, reason: "该物品不是消耗品" };

      let healed = 0;
      for (const eff of def.consumableEffects || []) {
        if (eff.type === "heal") {
          const amt = eff.isPercent ? Math.round(this.playerMaxHp * (Number(eff.value) / 100)) : Number(eff.value) || 0;
          const before = this.playerHp;
          this.playerHp = Math.min(this.playerMaxHp, this.playerHp + Math.max(1, amt));
          healed += this.playerHp - before;
        } else if (eff.type === "max_hp" || eff.type === "gain_max_hp") {
          const amt = Number(eff.value) || 0;
          this.playerMaxHp += amt;
          this.playerHp += amt;
          healed += amt;
        }
      }
      if (healed <= 0) return { ok: false, reason: "该消耗品为战斗专用，请在战斗中快捷服用" };

      this.board.removeFromContainer(source, uid);
      this.clearLayoutHistory();
      this.bus.emit("raid:field_consumable", { itemId: def.id, name: def.name, healed });
      return { ok: true, healed, hp: this.playerHp, maxHp: this.playerMaxHp };
    }

    // ==================== 搜打撤主循环：出发 → 节点推进 → 信标撤离 / 追击战 / 1圈读条脱战 ====================
    selectZone(zoneId) {
      if (!this.zonesById.has(zoneId)) return { ok: false, reason: "未知区域" };
      const unlocked = this.base.getEffectiveBonuses().unlockedZones;
      if (!unlocked.includes(zoneId)) {
        const z = this.zonesById.get(zoneId);
        const tech = this.base.techById.get(z.unlockTechId);
        return { ok: false, reason: `需先建成科技【${tech ? tech.name : z.unlockTechId}】以解锁 ${z.name}` };
      }
      this.selectedZoneId = zoneId;
      return { ok: true, zoneId };
    }

    startRaid(zoneId) {
      if (this.phase !== "base") return { ok: false, reason: "仅可在基地出发探索" };
      const targetZoneId = zoneId || this.selectedZoneId || "zone_1";
      const zCheck = this.selectZone(targetZoneId);
      if (!zCheck.ok) return zCheck;

      const canStart = this.board.canStartBattle();
      if (!canStart.ok) return canStart;

      const cap = this.board.getStorageCapacity();
      if (this.board.getStorageOccupiedCellCount() > cap) {
        return {
          ok: false,
          errorCode: "POUCH_OVERFLOW",
          reason: `随身储物格超出出征上限（${this.board.getStorageOccupiedCellCount()}/${cap}格），请先整理或存入基地仓库`,
        };
      }

      this._syncPlayerCaps(true);
      this.clearLayoutHistory();
      this.base.stats.raidsStarted += 1;
      const zone = this.zonesById.get(targetZoneId);
      this.activeRaid = new RaidEngine({
        zone,
        seed: this.seed,
        raidIndex: this.base.stats.raidsStarted,
        pacing: this.zonesConfig.raidPacing,
        greedTiers: this.zonesConfig.greedTiers,
        itemsById: this.itemsById,
        activeGearIds: this.activeGearIds,
      });
      this.activeBattle = null;
      this.lastOutcome = null;

      this.phaseSm.send("startRaid");
      this.bus.emit("raid:started", { zoneId: zone.id, zoneName: zone.name, raidIndex: this.base.stats.raidsStarted });
      return { ok: true, raid: this.activeRaid.snapshot() };
    }

    advanceRaidStep() {
      if (this.phase !== "explore" || !this.activeRaid) {
        return { ok: false, reason: "当前不在探索推进阶段" };
      }
      if (this.board.containers.temporary.length > 0) {
        return {
          ok: false,
          errorCode: "UNORGANIZED_TEMP",
          reason: `临时区仍有 ${this.board.containers.temporary.length} 件未整理物资，请先收进储物格、放入安全箱或丢弃`,
        };
      }

      const bonuses = this.base.getEffectiveBonuses();
      const node = this.activeRaid.advanceStep(this.recipeManager, bonuses);

      if (node.type === "scavenge") {
        this.phaseSm.send("enterLoot");
        this.bus.emit("raid:node", { type: "scavenge", node });
        return { ok: true, node };
      }
      if (node.type === "camp") {
        this.bus.emit("raid:node", { type: "camp", node });
        return { ok: true, node };
      }
      return this._startNodeBattle(node);
    }

    _startNodeBattle(node) {
      const bonuses = this.base.getEffectiveBonuses();
      const battleSeed = `${this.seed}::r${this.base.stats.raidsStarted}::s${this.activeRaid.totalSteps}${node.isExtractionPatrol ? "::patrol" : ""}`;
      const startStatuses = {};
      if (bonuses.battleStartStrength > 0) startStatuses.strength = bonuses.battleStartStrength;

      this.activeBattle = new RaidBattle({
        bus: this.bus,
        itemsById: this.itemsById,
        zone: this.activeRaid.zone,
        depth: node.depth,
        isBoss: Boolean(node.isBoss),
        isExtractionPatrol: Boolean(node.isExtractionPatrol),
        greedTier: node.greedTier || this.activeRaid.getGreedTier(),
        escapeDamageReducePct: bonuses.escapeDamageReducePct,
        channelEscapeLoops: this.zonesConfig.raidPacing.channelEscapeLoops || 1,
        encounter: node.encounter,
        seed: battleSeed,
        bagRegistry: this.bagRegistry,
        triggerRegistry: this.triggerRegistry,
        counterValues: this.board.counterValues,
        speedScale: 1,
        minLoopTime: this.opening.minLoopTime ?? 2.0,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        maxStamina: bonuses.maxStamina,
        staminaRegenRate: this.opening.staminaRegenRate ?? 0.14,
        baseBallSpeed: bonuses.baseBallSpeed,
        permanentBattleStartStatuses: startStatuses,
        bags: this.board.containers.bags,
        items: this.board.containers.items,
        relics: this.board.containers.relics,
        unlockedGridCells: this.board.unlockedGridCells,
        ballTrackIndex: this.board.ballTrackIndex,
      });

      this.phaseSm.send("enterBattle");
      this.activeBattle.start();
      this.bus.emit("raid:battle_start", {
        zoneId: this.activeRaid.zone.id,
        depth: node.depth,
        encounterName: node.encounter.name,
        isBoss: Boolean(node.isBoss),
        isExtractionPatrol: Boolean(node.isExtractionPatrol),
      });
      return { ok: true, node, battle: this.activeBattle.snapshot() };
    }

    resolveCampChoice(choice) {
      if (this.phase !== "explore" || !this.activeRaid) return { ok: false, reason: "当前不在营地节点" };
      const bonuses = this.base.getEffectiveBonuses();
      const res = this.activeRaid.resolveCamp(choice, this.playerMaxHp, bonuses.campHealPct);
      if (!res.ok) return res;
      this.playerHp = Math.min(this.playerMaxHp, this.playerHp + res.heal);
      if (res.items && res.items.length > 0) this.phaseSm.send("enterLoot");
      this.bus.emit("raid:camp_resolved", res);
      return res;
    }

    useBattleConsumable(uid) {
      if (this.phase !== "battle" || !this.activeBattle) return { ok: false, reason: "当前不在战斗中" };
      const inBoard = this.board.containers.items.find((x) => x.uid === uid);
      if (inBoard) return this.activeBattle.useBattleConsumable(uid);
      const sIdx = this.board.containers.storage.findIndex((x) => x.uid === uid);
      if (sIdx === -1) return { ok: false, reason: "找不到该消耗品" };
      const inst = this.board.containers.storage[sIdx];
      const def = this.itemsById[inst.id];
      if (!def || def.type !== "consumable") return { ok: false, reason: "非消耗品" };
      const eng = this.activeBattle.engine;
      let applied = false;
      for (const eff of def.consumableEffects || []) {
        if (eff.type === "heal") {
          const amt = eff.isPercent ? Math.round(eng.player.maxHp * (Number(eff.value) / 100)) : Number(eff.value) || 0;
          eng.player.hp = Math.min(eng.player.maxHp, eng.player.hp + Math.max(1, amt));
          applied = true;
        } else if (eff.type === "restore_stamina") {
          const amt = eff.isPercent ? Math.round(eng.player.maxStamina * (Number(eff.value) / 100)) : Number(eff.value) || 0;
          eng.player.stamina = Math.min(eng.player.maxStamina, eng.player.stamina + Math.max(1, amt));
          applied = true;
        } else if (eff.type === "add_status" && eff.statusType) {
          eng.player.statuses.add(eff.statusType, Number(eff.value) || 1);
          applied = true;
        } else if (eff.type === "remove_negative_status" || eff.type === "purify") {
          const snap = eng.player.statuses.snapshot();
          for (const k of ["poison", "burn", "frost", "weak", "vulnerable", "corrosion"]) {
            if (snap[k] > 0) eng.player.statuses.remove(k, snap[k]);
          }
          applied = true;
        }
      }
      if (!applied) return { ok: false, reason: "该消耗品无法在战中快捷使用" };
      this.board.containers.storage.splice(sIdx, 1);
      this.board.rebuildStorageGrid();
      this.bus.emit("battle:consumable_used", { uid, itemId: def.id, name: def.name });
      return { ok: true, itemId: def.id, name: def.name };
    }

    // 战中启动/取消「撑完 1 整圈球道读条脱战」
    startBattleChannelEscape() {
      if (this.phase !== "battle" || !this.activeBattle) return { ok: false, reason: "当前不在战斗中" };
      return this.activeBattle.startChannelEscape();
    }

    cancelBattleChannelEscape() {
      if (this.phase !== "battle" || !this.activeBattle) return { ok: false, reason: "当前不在战斗中" };
      return this.activeBattle.cancelChannelEscape();
    }

    _removeBattleConsumedFromBoard() {
      if (!this.activeBattle) return;
      let changed = false;
      for (const uid of this.activeBattle.engine.consumedUids) {
        const idx = this.board.containers.items.findIndex((x) => x.uid === uid);
        if (idx !== -1) {
          this.board.containers.items.splice(idx, 1);
          changed = true;
        }
      }
      if (changed) this.board.rebuildGrid(false);
    }

    // 战斗结束结算（victory / escaped / defeat）
    settleBattleResult() {
      if (this.phase !== "battle" || !this.activeBattle || !this.activeRaid) {
        return { ok: false, reason: "当前不在战斗结算态" };
      }
      const st = this.activeBattle.getStateName();
      if (st !== "victory" && st !== "defeat" && st !== "escaped") {
        return { ok: false, reason: "战斗尚未结束" };
      }
      this._removeBattleConsumedFromBoard();

      if (st === "defeat") {
        const settled = this._settleDefeat();
        this.phaseSm.send("defeat");
        return { ok: true, outcome: "defeat", ...settled };
      }

      if (st === "escaped") {
        // 读条撑完 1 圈脱战成功：保住画布装备、遗物与安全箱，丢弃 100% 未保护随身储物格/临时区行囊！
        const droppedPouch = [];
        for (const src of ["storage", "temporary"]) {
          for (const it of this.board.containers[src]) {
            const def = this.itemsById[it.id];
            if (def && def.type === "blueprint") this.base.stats.blueprintsLostOnDeath += 1;
            droppedPouch.push({ id: it.id, name: def ? def.name : it.id, isBlueprint: def?.type === "blueprint" });
          }
          this.board.containers[src] = [];
        }
        this.board.rebuildStorageGrid();
        const settled = this._settleExtraction("battle_escape", droppedPouch);
        this.phaseSm.send("escapeExtract");
        return { ok: true, outcome: "escaped", ...settled };
      }

      // victory
      const bonuses = this.base.getEffectiveBonuses();
      this.playerHp = Math.max(1, this.activeBattle.engine.player.hp);
      if (bonuses.postBattleHealPct > 0) {
        const heal = Math.max(1, Math.round(this.playerMaxHp * bonuses.postBattleHealPct));
        this.playerHp = Math.min(this.playerMaxHp, this.playerHp + heal);
      }

      const wasPatrol = this.activeBattle.isExtractionPatrol;
      const loot = this.activeRaid.resolveBattleVictoryLoot(
        this.recipeManager,
        bonuses,
        this.activeBattle.isBoss
      );
      if (loot.isBoss && this.activeRaid.zone.id === "zone_4") {
        this.base.stats.bossDefeated = true;
      }

      // 若是强行撤离引来的追击战且获胜：先收战利品并直接安全撤离！
      if (wasPatrol) {
        for (const it of loot.items) {
          if (this.canStoreInPouch(it.id)) this.board.addAcquiredItem(it.id, "storage");
          else this.board.addAcquiredItem(it.id, "temporary");
        }
        this.activeRaid.pendingLoot = [];
        const settled = this._settleExtraction("patrol_extract", []);
        this.phaseSm.send("patrolExtract");
        return { ok: true, outcome: "patrol_extract", ...settled };
      }

      this.activeBattle = null;
      this.phaseSm.send("toLoot");
      return { ok: true, outcome: "victory", loot };
    }

    // 领取战利品（支持直接收入安全箱 "safebox"、储物格 "storage" 或临时区 "temporary"）
    claimLootItem(index, target) {
      if (this.phase !== "loot" || !this.activeRaid) return { ok: false, reason: "当前不在战利品阶段" };
      if (index < 0 || index >= this.activeRaid.pendingLoot.length) return { ok: false, reason: "无效索引" };
      const entry = this.activeRaid.pendingLoot[index];
      const dest = target || "auto";

      if (dest === "safebox") {
        const fit = this.findFirstFitSafeBox(entry.id);
        if (!fit) {
          return { ok: false, errorCode: "SAFEBOX_FULL", reason: `加密安全箱空间不足（${this.safeBoxGrid.map.size}/${this.safeBoxCols * this.safeBoxRows} 格）` };
        }
        this.activeRaid.pendingLoot.splice(index, 1);
        const sbInst = { uid: this._nextSafeUid(), id: entry.id, x: fit.x, y: fit.y, rotation: fit.rotation };
        this.safeBoxItems.push(sbInst);
        this._rebuildSafeBoxGrid();
        this.clearLayoutHistory();
        return { ok: true, dest: "safebox", inst: sbInst };
      }

      this.activeRaid.pendingLoot.splice(index, 1);
      this.clearLayoutHistory();
      if (dest === "auto" || dest === "storage") {
        if (this.canStoreInPouch(entry.id)) {
          const added = this.board.addAcquiredItem(entry.id, "storage");
          return { ok: true, dest: added.container, inst: added.item };
        }
      }
      const added = this.board.addAcquiredItem(entry.id, "temporary");
      return { ok: true, dest: added.container, inst: added.item };
    }

    claimAllLoot() {
      if (this.phase !== "loot" || !this.activeRaid) return { ok: false, reason: "当前不在战利品阶段" };
      const results = [];
      while (this.activeRaid.pendingLoot.length > 0) {
        const entry = this.activeRaid.pendingLoot[0];
        const def = this.itemsById[entry.id];
        // 一键领奖默认把实体蓝图卷轴优先锁入加密安全箱（战败 100% 保留），避免新手误点丢图。
        const dest = def && def.type === "blueprint" && this.findFirstFitSafeBox(entry.id)
          ? "safebox"
          : "auto";
        results.push(this.claimLootItem(0, dest));
      }
      return { ok: true, claimed: results.length, results };
    }

    finishLootAndContinue() {
      if (this.phase !== "loot" || !this.activeRaid) return { ok: false, reason: "当前不在战利品阶段" };
      this.activeRaid.pendingLoot = [];
      this.phaseSm.send("backToExplore");
      return { ok: true };
    }

    // 撤离入口：信标激活时无损安全撤离；非信标区强撤将触发「撤离守门追击战」!
    extractSafely() {
      if ((this.phase !== "explore" && this.phase !== "loot") || !this.activeRaid) {
        return { ok: false, reason: "仅探索或战利品阶段可发起撤离" };
      }
      if (this.phase === "loot" && this.activeRaid.pendingLoot.length > 0) {
        this.claimAllLoot();
      }

      if (!this.activeRaid.isBeaconOpen()) {
        // 非信标窗口强行撤离 → 触发撤离守门追击战（玩家可打赢撤离，或在战中读条撑 1 圈抛包逃生！）
        if (this.board.containers.temporary.length > 0) {
          return {
            ok: false,
            errorCode: "UNORGANIZED_TEMP",
            reason: `发射撤离信号前请先整理临时区 ${this.board.containers.temporary.length} 件物品（可塞入安全箱或丢弃）`,
          };
        }
        const patrolNode = this.activeRaid.buildExtractionPatrol();
        const bRes = this._startNodeBattle(patrolNode);
        return { ok: true, triggeredPatrol: true, ...bRes };
      }

      const settled = this._settleExtraction("safe_extract", []);
      this.phaseSm.send("extract");
      return { ok: true, triggeredPatrol: false, ...settled };
    }

    // 结算所有从安全箱带回基地的物品（撤离或战败通用）
    _processSafeBoxReturn(fromDefeat) {
      const matList = [];
      const unlockedRecipes = [];
      const gearToWarehouse = [];
      const remainingSafe = [];

      for (const it of this.safeBoxItems) {
        const def = this.itemsById[it.id];
        if (!def) continue;
        if (def.type === "material") {
          matList.push(it.id);
        } else if (def.type === "blueprint" && def.recipeTargetId) {
          const u = this.recipeManager.unlock(def.recipeTargetId, fromDefeat ? "safebox_on_defeat" : "safebox_extract");
          if (u.ok && u.newlyUnlocked) {
            unlockedRecipes.push(def.recipeTargetId);
            if (fromDefeat) this.base.stats.blueprintsSavedBySafeBox += 1;
          }
        } else if (fromDefeat) {
          // 战败时安全箱内的珍贵装备自动安全转入基地仓库
          this.base.addToWarehouse(it.id);
          gearToWarehouse.push(it.id);
        } else {
          // 正常撤离时装备留在安全箱中方便玩家自行整理（或玩家也可手动取出）
          remainingSafe.push(it);
        }
      }
      this.safeBoxItems = remainingSafe;
      this._rebuildSafeBoxGrid();
      return { matList, unlockedRecipes, gearToWarehouse };
    }

    _settleExtraction(mode, lostItems) {
      const collectedMats = [];
      const unlockedRecipes = [];
      const movedToWarehouse = [];

      const sweepArr = (arr) => {
        const keep = [];
        for (const it of arr) {
          const def = this.itemsById[it.id];
          if (def && def.type === "material") {
            collectedMats.push(it.id);
          } else if (def && def.type === "blueprint" && def.recipeTargetId) {
            const u = this.recipeManager.unlock(def.recipeTargetId, "extracted_scroll");
            if (u.ok && u.newlyUnlocked) unlockedRecipes.push(def.recipeTargetId);
          } else {
            keep.push(it);
          }
        }
        return keep;
      };

      this.board.containers.storage = sweepArr(this.board.containers.storage);
      this.board.containers.temporary = sweepArr(this.board.containers.temporary);
      this.board.rebuildStorageGrid();

      // 画布上的原素材与蓝图卷轴也自动归库/破译
      const boardSpecial = this.board.containers.items.filter((it) => {
        const t = this.itemsById[it.id]?.type;
        return t === "material" || t === "blueprint";
      });
      if (boardSpecial.length > 0) {
        for (const bs of boardSpecial) {
          const idx = this.board.containers.items.findIndex((x) => x.uid === bs.uid);
          if (idx !== -1) this.board.containers.items.splice(idx, 1);
          const def = this.itemsById[bs.id];
          if (def.type === "material") collectedMats.push(bs.id);
          else if (def.type === "blueprint" && def.recipeTargetId) {
            const u = this.recipeManager.unlock(def.recipeTargetId, "extracted_scroll");
            if (u.ok && u.newlyUnlocked) unlockedRecipes.push(def.recipeTargetId);
          }
        }
        this.board.rebuildGrid(false);
      }

      // 只有活着通过撤离信标或击退追击队带回的随身原素材，才享受本趟「深入贪心倍率」提纯加成！
      const greedMult = this.activeRaid.getGreedTier().mult || 1.0;
      const applyGreed = mode === "safe_extract" || mode === "patrol_extract";
      const multipliedPouchMats = [];
      if (applyGreed && greedMult > 1.0 && collectedMats.length > 0) {
        const byId = {};
        for (const id of collectedMats) byId[id] = (byId[id] || 0) + 1;
        for (const [id, cnt] of Object.entries(byId)) {
          const boosted = Math.max(cnt, Math.round(cnt * greedMult));
          for (let i = 0; i < boosted; i++) multipliedPouchMats.push(id);
        }
      } else {
        multipliedPouchMats.push(...collectedMats);
      }

      // 加密安全箱内的原素材与蓝图卷轴安全结算（保本 ×1.0，不叠加贪心倍率）
      const sbRes = this._processSafeBoxReturn(false);
      const allIncomingMats = [...multipliedPouchMats, ...sbRes.matList];
      unlockedRecipes.push(...sbRes.unlockedRecipes);

      // 临时区剩余成品转入基地仓库
      for (const it of this.board.containers.temporary) {
        this.base.addToWarehouse(it.id);
        movedToWarehouse.push(it.id);
      }
      this.board.containers.temporary = [];

      // 归入基地材料库（若存在战败赊账，优先扣除偿还！）
      const dep = this.base.depositMaterialsWithDebt(allIncomingMats);
      const depositedMaterials = {};
      for (const m of dep.kept) depositedMaterials[m] = (depositedMaterials[m] || 0) + 1;

      if (mode === "battle_escape") this.base.stats.raidsEscapedInBattle += 1;
      else this.base.stats.raidsExtracted += 1;

      if (this.activeRaid.zone.index > this.base.stats.bestZoneIndex) {
        this.base.stats.bestZoneIndex = this.activeRaid.zone.index;
      }
      if (this.activeRaid.summary.maxDepthReached > this.base.stats.bestDepth) {
        this.base.stats.bestDepth = this.activeRaid.summary.maxDepthReached;
      }

      this.tutorialDismissed = true;
      this.lastOutcome = {
        type: mode,
        zoneId: this.activeRaid.zone.id,
        zoneName: this.activeRaid.zone.name,
        maxDepth: this.activeRaid.summary.maxDepthReached,
        greedMult: this.activeRaid.getGreedTier().mult,
        battlesWon: this.activeRaid.summary.battlesWon,
        bossDefeated: this.activeRaid.summary.bossDefeated,
        depositedMaterials,
        materialCount: dep.kept.length,
        debtRepaid: dep.repaid,
        remainingDebt: dep.remainingDebt,
        movedToWarehouse,
        recipesLearned: unlockedRecipes,
        lostItems: lostItems || [],
      };
      this.activeBattle = null;
      this.activeRaid = null;
      this._syncPlayerCaps(true);
      this.clearLayoutHistory();
      this.bus.emit("raid:extracted", this.lastOutcome);
      return this.lastOutcome;
    }

    _settleDefeat() {
      // 统计所有被清空的未保护物品与未带出蓝图卷轴！
      const lostBlueprints = [];
      const inspectRisk = (arr) => {
        for (const it of arr) {
          const def = this.itemsById[it.id];
          if (def && def.type === "blueprint") {
            lostBlueprints.push(def.recipeTargetId);
            this.base.stats.blueprintsLostOnDeath += 1;
          }
        }
      };
      inspectRisk(this.board.containers.items);
      inspectRisk(this.board.containers.storage);
      inspectRisk(this.board.containers.temporary);

      const wipedCount =
        this.board.containers.items.length +
        this.board.containers.relics.length +
        this.board.containers.storage.length +
        this.board.containers.temporary.length +
        Math.max(0, this.board.containers.bags.length - 2);

      // 战败硬惩罚：清空随身双层背包、参战遗物栏、储物格、临时区！仅「加密安全箱」内物品 100% 保留！
      const bonuses = this.base.getEffectiveBonuses();
      this.board = this._createFreshBoard(bonuses);

      const sbRes = this._processSafeBoxReturn(true);
      this.base.addMaterialsList(sbRes.matList); // 安全箱保下来的素材不扣债直接入库

      this.base.stats.raidsFailed += 1;
      const defeatDepth = this.activeRaid ? this.activeRaid.summary.maxDepthReached : 1;
      // 战败「中刀」：按死亡深度扣除基地原素材库（15%~50%），科技/仓库/遗物/安全箱仍保留。
      const materialPenalty = this.base.applyRaidPenalty(defeatDepth);
      const loan = this.base.ensureAntiSoftlock(this.board);

      this.lastOutcome = {
        type: "defeat",
        zoneId: this.activeRaid ? this.activeRaid.zone.id : this.selectedZoneId,
        zoneName: this.activeRaid ? this.activeRaid.zone.name : "",
        maxDepth: defeatDepth,
        battlesWon: this.activeRaid ? this.activeRaid.summary.battlesWon : 0,
        wipedCount,
        lostBlueprints,
        materialPenalty,
        savedBySafeBox: {
          materials: sbRes.matList,
          recipesUnlocked: sbRes.unlockedRecipes,
          gear: sbRes.gearToWarehouse,
        },
        emergencyLoanGranted: loan.granted,
        emergencyLoanDebtAdded: loan.debtAdded,
        totalDebt: this.base.debtMaterials,
      };
      this.activeBattle = null;
      this.activeRaid = null;
      this._syncPlayerCaps(true);
      this.clearLayoutHistory();
      this.bus.emit("raid:defeat", this.lastOutcome);
      return this.lastOutcome;
    }

    returnToBaseAfterSummary() {
      if (this.phase !== "extract_summary" && this.phase !== "defeat_summary") {
        return { ok: false, reason: "当前不在结算页面" };
      }
      this.phaseSm.send("backToBase");
      this._syncPlayerCaps(true);
      return { ok: true };
    }

    // ==================== 教程进度 ====================
    getTutorialProgress() {
      if (this.tutorialDismissed || this.base.stats.raidsStarted > 0) {
        return { active: false, step: 4 };
      }
      const hasSwordAnywhere =
        this.board.containers.items.some((x) => x.id === "iron_sword") ||
        this.board.containers.temporary.some((x) => x.id === "iron_sword") ||
        this.board.containers.storage.some((x) => x.id === "iron_sword");
      const swordOnBoard = this.board.containers.items.some((x) => x.id === "iron_sword");
      const triggersActive = this.countActiveTrackTriggers() > 0;

      if (!hasSwordAnywhere) {
        return {
          active: true,
          step: 1,
          headline: "教程 1/3：使用基地教程素材（铁×2 + 木×1）合成你的第一把【铁剑】",
          hint: "开局仅 60 HP 与 5 格小包！合成铁剑武装自己，战败将失去所有未放入「加密安全箱」的装备与蓝图！",
        };
      }
      if (!swordOnBoard || !triggersActive) {
        return {
          active: true,
          step: 2,
          headline: "教程 2/3：将【铁剑】拖入 5 格拼装包裹的 3 格纵列，确保圆孔 ◉ 贴紧外缘球道",
          hint: "点击/拖拽临时区铁剑落到左侧 3 格纵列（按 R 旋转），球沿外圈跑过 ◉ 即会自动出剑！",
        };
      }
      return {
        active: true,
        step: 3,
        headline: "教程 3/3：整备完成！出发搜刮原素材与实体蓝图——贵重卷轴记得塞进左下角「加密安全箱」！",
        hint: "越深贪心倍率越高（×1.0→×2.6），但必须抵达撤离信标或战中撑完 1 圈脱战才能带回家！",
      };
    }

    // ==================== SHA-256 防篡改存档 ====================
    serializeSave() {
      return {
        version: 2,
        seed: this.seed,
        selectedZoneId: this.selectedZoneId,
        tutorialDismissed: this.tutorialDismissed,
        boardLayout: this.board.snapshotLayout(),
        boardUidCounter: this.board.uidCounter,
        boardCounters: { ...this.board.counterValues },
        safeBoxItems: this.safeBoxItems.map((x) => ({ ...x })),
        safeUid: this._safeUid,
        recipeManager: this.recipeManager.serialize(),
        base: this.base.serialize(),
      };
    }

    restoreSave(data) {
      if (!data || (data.version !== 1 && data.version !== 2)) return { ok: false, reason: "不支持的存档版本" };
      this.initNewProfile(data.seed || this.seed);
      this.selectedZoneId = data.selectedZoneId || "zone_1";
      this.tutorialDismissed = Boolean(data.tutorialDismissed);
      this.recipeManager.restore(data.recipeManager);
      this.base.restore(data.base);
      const bonuses = this.base.getEffectiveBonuses();
      this.board.storageCols = bonuses.storageCols;
      this.board.storageRows = bonuses.storageRows;
      this.board.relicCols = bonuses.relicCols;
      this.board.relicRows = bonuses.relicRows;
      this.safeBoxCols = bonuses.safeBoxCols;
      this.safeBoxRows = bonuses.safeBoxRows;
      if (data.boardLayout) this.board.restoreLayout(data.boardLayout);
      if (data.boardUidCounter) this.board.uidCounter = data.boardUidCounter;
      if (data.boardCounters) this.board.counterValues = { ...data.boardCounters };
      if (Array.isArray(data.safeBoxItems)) this.safeBoxItems = data.safeBoxItems.map((x) => ({ ...x }));
      if (data.safeUid) this._safeUid = data.safeUid;
      this._syncPlayerCaps(true);
      this.clearLayoutHistory();
      this.phaseSm.state = "base";
      this.activeRaid = null;
      this.activeBattle = null;
      this.bus.emit("save:restored", { seed: this.seed });
      return { ok: true };
    }

    async exportSaveString(adapter) {
      const codec = new SaveKit.SaveCodec(adapter || SaveKit.browserAdapter());
      const pkt = await codec.pack(this.serializeSave());
      return JSON.stringify(pkt);
    }

    async importSaveString(str, adapter) {
      let pkt;
      try {
        pkt = typeof str === "string" ? JSON.parse(str) : str;
      } catch (e) {
        return { ok: false, reason: "存档文本不是合法 JSON" };
      }
      const codec = new SaveKit.SaveCodec(adapter || SaveKit.browserAdapter());
      const res = await codec.unpack(pkt);
      if (!res.ok) return res;
      return this.restoreSave(res.data);
    }

    // ==================== 完整只读快照 ====================
    getState() {
      const bonuses = this.base.getEffectiveBonuses();
      const selectedZone = this.zonesById.get(this.selectedZoneId) || this.zonesConfig.zones[0];
      const greedTier = this.activeRaid ? this.activeRaid.getGreedTier() : this.zonesConfig.greedTiers[0];
      const dropProfile = this.recipeManager.getEffectiveDropProfile(selectedZone, bonuses, greedTier);
      const canStart = this.board.canStartBattle();

      return {
        phase: this.phase,
        seed: this.seed,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        bonuses,
        dropProfile,
        greedTiers: this.zonesConfig.greedTiers,
        selectedZoneId: this.selectedZoneId,
        zones: this.zonesConfig.zones.map((z) => ({
          id: z.id,
          index: z.index,
          name: z.name,
          subtitle: z.subtitle,
          icon: z.icon,
          recommendedLabel: z.recommendedLabel,
          maxDepth: z.maxDepth,
          hasBoss: Boolean(z.bossEncounter),
          bossName: z.bossEncounter ? z.bossEncounter.name : null,
          unlocked: bonuses.unlockedZones.includes(z.id),
          unlockTechName: z.unlockTechId ? (this.base.techById.get(z.unlockTechId)?.name || z.unlockTechId) : null,
        })),
        tutorial: this.getTutorialProgress(),
        recipeProgress: this.recipeManager.getProgress(),
        recipes: this.getCraftableRecipes({ showAll: true }),
        safeBox: {
          cols: this.safeBoxCols,
          rows: this.safeBoxRows,
          usedCells: this.safeBoxGrid.map.size,
          maxCells: this.safeBoxCols * this.safeBoxRows,
          items: this.safeBoxItems.map((x) => ({ ...x })),
        },
        board: {
          cols: this.board.cols,
          rows: this.board.rows,
          activeCells: this.board.getActiveCellCount(),
          occupiedCells: this.board.getOccupiedTopCellCount(),
          trackCount: this.board.tracks.length,
          activeTrackEdges: (this.board.tracks[this.board.ballTrackIndex] || []).length,
          activeTriggers: this.countActiveTrackTriggers(),
          ballTrackIndex: this.board.ballTrackIndex,
          storageCols: this.board.storageCols,
          storageRows: this.board.storageRows,
          storageMaxCols: bonuses.storageMaxCols,
          storageMaxRows: bonuses.storageMaxRows,
          storageUsedCells: this.board.getStorageOccupiedCellCount(),
          storageMaxCells: this.board.getStorageCapacity(),
          relicCols: this.board.relicCols,
          relicRows: this.board.relicRows,
          relicUsedCells: this.board.getRelicOccupiedCellCount(),
          relicMaxCells: this.board.getRelicCapacity(),
          canUndo: this.layoutHistory.canUndo(),
          canRedo: this.layoutHistory.canRedo(),
          canStartBattle: canStart,
          containers: {
            bags: this.board.containers.bags.map((x) => ({ ...x })),
            items: this.board.containers.items.map((x) => ({ ...x })),
            storage: this.board.containers.storage.map((x) => ({ ...x })),
            relics: this.board.containers.relics.map((x) => ({ ...x })),
            temporary: this.board.containers.temporary.map((x) => ({ ...x })),
          },
        },
        base: {
          materialBank: { ...this.base.materialBank },
          totalMaterials: this.base.getTotalMaterialCount(),
          debtMaterials: this.base.debtMaterials,
          warehouse: this.base.warehouse.map((x) => ({
            ...x,
            def: this.itemsById[x.id],
            salvagePreview: this.previewSalvage(x.id),
          })),
          techBranches: this.techTreeData.branches,
          techNodes: this.base.getTechTreeSnapshot(this.recipeManager),
          stats: { ...this.base.stats },
        },
        raid: this.activeRaid ? this.activeRaid.snapshot() : null,
        battle: this.activeBattle ? this.activeBattle.snapshot() : null,
        lastOutcome: this.lastOutcome,
      };
    }
  }

  return { ExtractionController };
});
