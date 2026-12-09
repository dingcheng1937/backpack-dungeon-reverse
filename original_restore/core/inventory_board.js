/* ============================================================
 * original_restore/core/inventory_board.js —— 原版《背包地牢》6 容器双层背包内核（零 DOM）
 *
 * 严格对齐原版结构：
 *   - 画布默认 10×8，采用双层占位：底层 bags[] 决定可用格与外轮廓球道，上层 items[] 必须完全落在包裹内
 *   - 遗物栏为真实 5×3 空间网格（relicGrid），严格按遗物 shapePattern 占格与旋转碰撞校验
 *   - 6 大容器：bags / items / storage(12×4, 不参战) / relics(5×3) / temporaryItems(未整理禁止开战) / unlockedGridCells
 *   - 完整集成 portable_kit/lib/: ShapeKit / GridKit(含 LayoutHistory & 5 级跟边) / CraftKit(5容器事务) / EffectRegistryKit
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      ShapeKit: require("../../portable_kit/lib/shape.js"),
      GridKit: require("../../portable_kit/lib/grid.js"),
      CraftKit: require("../../portable_kit/lib/craft.js"),
      DamageKit: require("../../portable_kit/lib/damage.js"),
      EffectRegistryKit: require("../../portable_kit/lib/effect_registry.js"),
    };
  } else {
    deps = {
      ShapeKit: root.ShapeKit,
      GridKit: root.GridKit,
      CraftKit: root.CraftKit,
      DamageKit: root.DamageKit,
      EffectRegistryKit: root.EffectRegistryKit,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalCore = root.OriginalCore || {};
  root.OriginalCore.InventoryBoard = api.InventoryBoard;
  root.OriginalCore.BUFF_RULES = api.BUFF_RULES;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { ShapeKit, GridKit, CraftKit, DamageKit, EffectRegistryKit } = deps;

  const BUFF_RULES = {
    star: (n) => ({ strength: n * 2, critDamageBonus: n * 25 }),
    diamondBuff: (n) => ({ critChance: n * 10 }),
    diamond: (n) => ({ critChance: n * 10 }),
    circleBuff: (n) => ({ mana: n * 2 }),
    circle: (n) => ({ mana: n * 2 }),
  };

  class InventoryBoard {
    constructor(opts) {
      const o = opts || {};
      this.itemsById = o.itemsById || {};
      this.recipes = o.recipes || [];
      this.cols = o.cols || 10;
      this.rows = o.rows || 8;
      this.storageCols = o.storageCols || 12;
      this.storageRows = o.storageRows || 4;
      this.useStorageGrid = Boolean(o.useStorageGrid);
      this.relicCols = o.relicCols || 5;
      this.relicRows = o.relicRows || 3;
      this.bagRegistry = o.bagRegistry || new EffectRegistryKit.BagEffectRegistry();

      this.uidCounter = o.uidCounter || 100;
      this.unlockedGridCells = o.unlockedGridCells
        ? [...o.unlockedGridCells]
        : this._buildFullUnlockedKeys();

      // 原版 5 个物品容器
      this.containers = {
        bags: [],
        items: [],
        storage: [],
        relics: [],
        temporary: [],
      };

      this.ballTrackIndex = 0;
      this.ballEdgeIndex = 0;
      this.grid = new GridKit.LayeredGrid({ unlockedCells: this.unlockedGridCells });
      this.storageGrid = new GridKit.Occupancy();
      this.relicGrid = new GridKit.Occupancy();
      this.tracks = [];
      this.craftTx = new CraftKit.CraftTransaction();
      this.history = new GridKit.LayoutHistory(40);
      this.counterValues = {}; // 持久成长计数（如炎龙/腐龙/焚天等跨层累加）
    }

    _buildFullUnlockedKeys() {
      const keys = [];
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) keys.push(`${x},${y}`);
      }
      return keys;
    }

    nextUid(prefix) {
      this.uidCounter += 1;
      return `${prefix || "it"}_${this.uidCounter}`;
    }

    getDef(idOrInst) {
      const id = typeof idOrInst === "string" ? idOrInst : idOrInst && idOrInst.id;
      return this.itemsById[id] || null;
    }

    getActiveCellCount() {
      return this.grid.base.map.size;
    }

    getOccupiedTopCellCount() {
      return this.grid.top.map.size;
    }

    getRelicOccupiedCellCount() {
      return this.relicGrid.map.size;
    }

    getRelicCapacity() {
      return this.relicCols * this.relicRows;
    }

    getStorageOccupiedCellCount() {
      return this.storageGrid.map.size;
    }

    getStorageCapacity() {
      return this.storageCols * this.storageRows;
    }

    snapshotLayout() {
      return {
        containers: {
          bags: this.containers.bags.map((x) => ({ ...x })),
          items: this.containers.items.map((x) => ({ ...x })),
          storage: this.containers.storage.map((x) => ({ ...x })),
          relics: this.containers.relics.map((x) => ({ ...x })),
          temporary: this.containers.temporary.map((x) => ({ ...x })),
        },
        ballTrackIndex: this.ballTrackIndex,
        ballEdgeIndex: this.ballEdgeIndex,
      };
    }

    restoreLayout(snap) {
      if (!snap || !snap.containers) return;
      this.containers = {
        bags: (snap.containers.bags || []).map((x) => ({ ...x })),
        items: (snap.containers.items || []).map((x) => ({ ...x })),
        storage: (snap.containers.storage || []).map((x) => ({ ...x })),
        relics: (snap.containers.relics || []).map((x) => ({ ...x })),
        temporary: (snap.containers.temporary || []).map((x) => ({ ...x })),
      };
      this.ballTrackIndex = snap.ballTrackIndex || 0;
      this.ballEdgeIndex = snap.ballEdgeIndex || 0;
      this.rebuildGrid(false);
    }

    _recordHistory() {
      this.history.push(this.snapshotLayout());
    }

    undo() {
      if (this.craftTx.isActive) return { ok: false, reason: "请先完成或取消当前合成事务" };
      const prev = this.history.undo(this.snapshotLayout());
      if (!prev) return { ok: false, reason: "没有可撤销的整理记录" };
      this.restoreLayout(prev);
      return { ok: true };
    }

    redo() {
      if (this.craftTx.isActive) return { ok: false, reason: "请先完成或取消当前合成事务" };
      const next = this.history.redo(this.snapshotLayout());
      if (!next) return { ok: false, reason: "没有可重做的整理记录" };
      this.restoreLayout(next);
      return { ok: true };
    }

    loadInitialCharacterItems(initialItems) {
      this.containers = { bags: [], items: [], storage: [], relics: [], temporary: [] };
      this.history.clear();
      this.ballTrackIndex = 0;
      this.ballEdgeIndex = 0;

      // 先放包裹，再放物品/储物/遗物
      const sorted = [...(initialItems || [])].sort((a, b) => (a.placement === "bag" ? -1 : b.placement === "bag" ? 1 : 0));
      for (const spec of sorted) {
        const def = this.getDef(spec.id);
        if (!def) continue;
        const inst = {
          uid: this.nextUid(spec.id),
          id: spec.id,
          x: spec.x || 0,
          y: spec.y || 0,
          rotation: spec.rotation || 0,
        };
        if (spec.placement === "bag" || def.type === "bag") {
          this.containers.bags.push(inst);
        } else if (spec.placement === "relic" || def.type === "relic") {
          this.containers.relics.push(inst);
        } else if (spec.placement === "storage") {
          this.containers.storage.push(inst);
        } else if (spec.placement === "temporary") {
          this.containers.temporary.push(inst);
        } else {
          this.containers.items.push(inst);
        }
      }
      this.rebuildGrid(false);
    }

    rebuildRelicGrid() {
      const rg = new GridKit.Occupancy();
      const kept = [];
      const overflow = [];

      const tryPlaceOnGrid = (grid, uid, def, x, y, rot) => {
        const g = ShapeKit.geometry(def.shapePattern || "▣", rot || 0, x, y);
        if (!g.cells.length) return false;
        for (const c of g.cells) {
          if (c.x < 0 || c.y < 0 || c.x >= this.relicCols || c.y >= this.relicRows) return false;
          if (grid.has(c.x, c.y)) return false;
        }
        grid.add(uid, g.cells);
        return true;
      };

      for (const r of this.containers.relics) {
        const def = this.getDef(r);
        if (!def) continue;
        if (tryPlaceOnGrid(rg, r.uid, def, r.x || 0, r.y || 0, r.rotation || 0)) {
          kept.push(r);
          continue;
        }
        // 自动兼容旧存档或重叠坐标：尝试在 5×3 网格内自动寻位
        let placed = false;
        for (let rot = 0; rot < 4 && !placed; rot++) {
          for (let y = 0; y < this.relicRows && !placed; y++) {
            for (let x = 0; x < this.relicCols && !placed; x++) {
              if (tryPlaceOnGrid(rg, r.uid, def, x, y, rot)) {
                r.x = x;
                r.y = y;
                r.rotation = rot;
                kept.push(r);
                placed = true;
              }
            }
          }
        }
        if (!placed) overflow.push(r);
      }

      this.containers.relics = kept;
      for (const o of overflow) this.containers.storage.push(o);
      this.relicGrid = rg;
    }

    rebuildStorageGrid() {
      const sg = new GridKit.Occupancy();
      const kept = [];
      const overflow = [];

      const tryPlace = (uid, def, x, y, rot) => {
        const g = ShapeKit.geometry(def.shapePattern || "▣", rot || 0, x, y);
        if (!g.cells.length) return false;
        for (const c of g.cells) {
          if (c.x < 0 || c.y < 0 || c.x >= this.storageCols || c.y >= this.storageRows) return false;
          if (sg.has(c.x, c.y)) return false;
        }
        sg.add(uid, g.cells);
        return true;
      };

      for (const it of this.containers.storage) {
        const def = this.getDef(it);
        if (!def) continue;
        const hasCoords = Number.isFinite(it.x) && Number.isFinite(it.y);
        if (hasCoords && tryPlace(it.uid, def, it.x, it.y, it.rotation || 0)) {
          kept.push(it);
          continue;
        }
        // 自动兼容旧存档或默认 (0,0) 叠放：在 2D 储物格内自动寻位排布
        let placed = false;
        for (let rot = 0; rot < 4 && !placed; rot++) {
          for (let y = 0; y < this.storageRows && !placed; y++) {
            for (let x = 0; x < this.storageCols && !placed; x++) {
              if (tryPlace(it.uid, def, x, y, rot)) {
                it.x = x;
                it.y = y;
                it.rotation = rot;
                kept.push(it);
                placed = true;
              }
            }
          }
        }
        if (!placed) overflow.push(it);
      }

      if (this.useStorageGrid) {
        this.containers.storage = kept;
        for (const o of overflow) {
          o.x = 0;
          o.y = 0;
          this.containers.temporary.push(o);
        }
      } else {
        // 兼容非 2D 储物模式：保留所有条目不强行弹出
        this.containers.storage = [...kept, ...overflow];
      }
      this.storageGrid = sg;
      return overflow;
    }

    canPlaceInStorage(itemId, x, y, rotation, ignoreUid) {
      const def = this.getDef(itemId);
      if (!def) return { ok: false, reason: "未知物品定义" };
      const g = ShapeKit.geometry(def.shapePattern || "▣", rotation || 0, x, y);
      if (!g.cells.length) return { ok: false, reason: "物品无有效占位格" };
      for (const c of g.cells) {
        if (c.x < 0 || c.y < 0 || c.x >= this.storageCols || c.y >= this.storageRows) {
          return { ok: false, reason: `超出 ${this.storageCols}×${this.storageRows} 随身储物格边界` };
        }
      }
      const sim = new GridKit.Occupancy();
      for (const it of this.containers.storage) {
        if (it.uid === ignoreUid) continue;
        const d = this.getDef(it);
        if (!d) continue;
        sim.add(it.uid, ShapeKit.geometry(d.shapePattern || "▣", it.rotation || 0, it.x || 0, it.y || 0).cells);
      }
      for (const c of g.cells) {
        if (sim.has(c.x, c.y)) {
          return { ok: false, reason: "储物格目标格位已被其他物品占用" };
        }
      }
      return { ok: true, cells: g.cells };
    }

    findFirstFitStorage(itemId, ignoreUid) {
      const def = this.getDef(itemId);
      if (!def) return null;
      for (let rot = 0; rot < 4; rot++) {
        for (let y = 0; y < this.storageRows; y++) {
          for (let x = 0; x < this.storageCols; x++) {
            if (this.canPlaceInStorage(itemId, x, y, rot, ignoreUid).ok) {
              return { x, y, rotation: rot };
            }
          }
        }
      }
      return null;
    }

    moveInStorage(uid, x, y, rotation) {
      const inst = this.containers.storage.find((s) => s.uid === uid);
      if (!inst) return { ok: false, reason: "储物格中找不到该物品" };
      const nextRot = rotation === undefined ? (inst.rotation || 0) : ((rotation % 4) + 4) % 4;
      const chk = this.canPlaceInStorage(inst.id, x, y, nextRot, uid);
      if (!chk.ok) return chk;
      this._recordHistory();
      inst.x = x;
      inst.y = y;
      inst.rotation = nextRot;
      this.rebuildStorageGrid();
      return { ok: true, item: inst };
    }

    rotateInStorage(uid) {
      const inst = this.containers.storage.find((s) => s.uid === uid);
      if (!inst) return { ok: false, reason: "储物格中找不到该物品" };
      return this.moveInStorage(uid, inst.x || 0, inst.y || 0, ((inst.rotation || 0) + 1) % 4);
    }

    rebuildGrid(followBall) {
      const oldTracks = this.tracks;
      const lg = new GridKit.LayeredGrid({ unlockedCells: this.unlockedGridCells });

      for (const b of this.containers.bags) {
        const def = this.getDef(b);
        if (!def || !def.shapePattern) continue;
        const g = ShapeKit.geometry(def.shapePattern, b.rotation || 0, b.x, b.y);
        lg.addBase(b.uid, g.cells, { void: this.bagRegistry.isVoidBag(def) });
      }
      for (const it of this.containers.items) {
        const def = this.getDef(it);
        if (!def || !def.shapePattern) continue;
        const g = ShapeKit.geometry(def.shapePattern, it.rotation || 0, it.x, it.y);
        lg.addTop(it.uid, g.cells);
      }

      this.grid = lg;
      this.tracks = lg.tracks();
      this.rebuildRelicGrid();
      this.rebuildStorageGrid();

      if (followBall && oldTracks.length && this.tracks.length) {
        const pos = GridKit.resolveTrackPosition(oldTracks, this.tracks, this.ballTrackIndex, this.ballEdgeIndex);
        this.ballTrackIndex = pos.trackIndex;
        this.ballEdgeIndex = pos.edgeIndex;
      } else if (!this.tracks.length) {
        this.ballTrackIndex = 0;
        this.ballEdgeIndex = 0;
      } else {
        this.ballTrackIndex = Math.min(this.ballTrackIndex, this.tracks.length - 1);
        this.ballEdgeIndex = Math.min(this.ballEdgeIndex, Math.max(0, this.tracks[this.ballTrackIndex].length - 1));
      }
    }

    switchTrack(nextTrackIndex) {
      if (!this.tracks.length) return { ok: false, reason: "当前没有可用球道" };
      const idx = ((nextTrackIndex % this.tracks.length) + this.tracks.length) % this.tracks.length;
      this.ballTrackIndex = idx;
      this.ballEdgeIndex = 0;
      return { ok: true, trackIndex: idx };
    }

    // ==================== 5×3 遗物空间网格操作 ====================
    canPlaceRelic(itemId, x, y, rotation, ignoreUid) {
      const def = this.getDef(itemId);
      if (!def) return { ok: false, reason: "未知遗物定义" };
      if (def.type !== "relic") return { ok: false, reason: "仅遗物可放入 5×3 遗物栏" };
      const g = ShapeKit.geometry(def.shapePattern || "▣", rotation || 0, x, y);
      if (!g.cells.length) return { ok: false, reason: "遗物无有效占位格" };
      for (const c of g.cells) {
        if (c.x < 0 || c.y < 0 || c.x >= this.relicCols || c.y >= this.relicRows) {
          return { ok: false, reason: `超出 ${this.relicCols}×${this.relicRows} 遗物栏边界` };
        }
      }
      const sim = new GridKit.Occupancy();
      for (const r of this.containers.relics) {
        if (r.uid === ignoreUid) continue;
        const d = this.getDef(r);
        if (!d) continue;
        sim.add(r.uid, ShapeKit.geometry(d.shapePattern || "▣", r.rotation || 0, r.x || 0, r.y || 0).cells);
      }
      for (const c of g.cells) {
        if (sim.has(c.x, c.y)) {
          return { ok: false, reason: "遗物栏目标格位已被其他遗物占用" };
        }
      }
      return { ok: true, cells: g.cells };
    }

    findFirstFitRelic(itemId) {
      const def = this.getDef(itemId);
      if (!def || def.type !== "relic") return null;
      for (let rot = 0; rot < 4; rot++) {
        for (let y = 0; y < this.relicRows; y++) {
          for (let x = 0; x < this.relicCols; x++) {
            if (this.canPlaceRelic(itemId, x, y, rot).ok) {
              return { x, y, rotation: rot };
            }
          }
        }
      }
      return null;
    }

    placeRelicFromTray(source, uid, x, y, rotation) {
      if (source !== "storage" && source !== "temporary") {
        return { ok: false, reason: "仅支持从储物格或临时区装备遗物" };
      }
      const arr = this.containers[source];
      const idx = arr.findIndex((i) => i.uid === uid);
      if (idx < 0) return { ok: false, reason: "未找到对应遗物" };
      const inst = arr[idx];
      const def = this.getDef(inst);
      if (!def || def.type !== "relic") return { ok: false, reason: "该物品不是遗物" };

      let tx = x;
      let ty = y;
      let rot = rotation !== undefined ? ((rotation % 4) + 4) % 4 : (inst.rotation || 0);
      if (tx === undefined || ty === undefined) {
        const fit = this.findFirstFitRelic(inst.id);
        if (!fit) return { ok: false, reason: `5×3 遗物栏空间不足（已占 ${this.getRelicOccupiedCellCount()}/${this.getRelicCapacity()} 格），请先调整或卸下遗物` };
        tx = fit.x;
        ty = fit.y;
        rot = fit.rotation;
      } else {
        const chk = this.canPlaceRelic(inst.id, tx, ty, rot);
        if (!chk.ok) return chk;
      }

      this._recordHistory();
      arr.splice(idx, 1);
      inst.x = tx;
      inst.y = ty;
      inst.rotation = rot;
      this.containers.relics.push(inst);
      this.rebuildRelicGrid();
      if (source === "storage") this.rebuildStorageGrid();
      return { ok: true, item: inst, placedIn: "relics" };
    }

    moveRelic(uid, x, y, rotation) {
      const inst = this.containers.relics.find((r) => r.uid === uid);
      if (!inst) return { ok: false, reason: "遗物栏中找不到该遗物" };
      const nextRot = rotation === undefined ? (inst.rotation || 0) : ((rotation % 4) + 4) % 4;
      const chk = this.canPlaceRelic(inst.id, x, y, nextRot, uid);
      if (!chk.ok) return chk;
      this._recordHistory();
      inst.x = x;
      inst.y = y;
      inst.rotation = nextRot;
      this.rebuildRelicGrid();
      return { ok: true, item: inst };
    }

    rotateRelic(uid) {
      const inst = this.containers.relics.find((r) => r.uid === uid);
      if (!inst) return { ok: false, reason: "遗物栏中找不到该遗物" };
      return this.moveRelic(uid, inst.x, inst.y, ((inst.rotation || 0) + 1) % 4);
    }

    moveRelicToStorage(uid) {
      const idx = this.containers.relics.findIndex((r) => r.uid === uid);
      if (idx < 0) return { ok: false, reason: "遗物栏中找不到该遗物" };
      const inst = this.containers.relics[idx];
      let fit = null;
      if (this.useStorageGrid) {
        fit = this.findFirstFitStorage(inst.id);
        if (!fit) return { ok: false, reason: `随身储物格空间不足（${this.getStorageOccupiedCellCount()}/${this.getStorageCapacity()}格）` };
      }
      this._recordHistory();
      const [removed] = this.containers.relics.splice(idx, 1);
      removed.x = fit ? fit.x : 0;
      removed.y = fit ? fit.y : 0;
      if (fit) removed.rotation = fit.rotation;
      this.containers.storage.push(removed);
      this.rebuildRelicGrid();
      this.rebuildStorageGrid();
      return { ok: true, item: removed };
    }

    // ==================== 10×8 双层背包画布操作 ====================
    canPlaceOnBoard(itemId, x, y, rotation, ignoreUid) {
      const def = this.getDef(itemId);
      if (!def) return { ok: false, reason: "未知物品定义" };
      if (def.type === "relic") return { ok: false, reason: "遗物请放入下方 5×3 遗物栏" };
      const g = ShapeKit.geometry(def.shapePattern || "▣", rotation || 0, x, y);
      if (!g.cells.length) return { ok: false, reason: "物品无有效占位格" };
      for (const c of g.cells) {
        if (c.x < 0 || c.y < 0 || c.x >= this.cols || c.y >= this.rows) {
          return { ok: false, reason: `超出 ${this.cols}×${this.rows} 画布边界` };
        }
      }

      const sim = new GridKit.LayeredGrid({ unlockedCells: this.unlockedGridCells });
      for (const b of this.containers.bags) {
        if (b.uid === ignoreUid) continue;
        const d = this.getDef(b);
        if (!d) continue;
        sim.addBase(b.uid, ShapeKit.geometry(d.shapePattern || "▣", b.rotation || 0, b.x, b.y).cells, {
          void: this.bagRegistry.isVoidBag(d),
        });
      }
      if (def.type === "bag") {
        if (ignoreUid && !this.grid.isBaseEmpty(ignoreUid)) {
          return { ok: false, reason: "包裹内仍有物品，请先移出内部物品再移动包裹" };
        }
        return sim.addBase(ignoreUid || "__preview", g.cells, { void: this.bagRegistry.isVoidBag(def) });
      }
      for (const it of this.containers.items) {
        if (it.uid === ignoreUid) continue;
        const d = this.getDef(it);
        if (!d) continue;
        sim.addTop(it.uid, ShapeKit.geometry(d.shapePattern || "▣", it.rotation || 0, it.x, it.y).cells);
      }
      return sim.addTop(ignoreUid || "__preview", g.cells);
    }

    // 分离“合法底格/边界”与“重叠物品集合”查询（用于两物品互换/顶起换手）
    findOverlapsOnBoard(itemId, x, y, rotation, ignoreUid) {
      const def = this.getDef(itemId);
      if (!def) return { ok: false, reason: "未知物品定义", cells: [] };
      if (def.type === "relic") return { ok: false, reason: "遗物请放入下方遗物栏", cells: [] };
      const g = ShapeKit.geometry(def.shapePattern || "▣", rotation || 0, x, y);
      if (!g.cells.length) return { ok: false, reason: "物品无有效占位格", cells: [] };
      for (const c of g.cells) {
        if (c.x < 0 || c.y < 0 || c.x >= this.cols || c.y >= this.rows) {
          return { ok: false, reason: `超出 ${this.cols}×${this.rows} 画布边界`, cells: g.cells };
        }
        if (!this.grid.isCellUnlocked(c.x, c.y)) {
          return { ok: false, reason: `(${c.x},${c.y}) 尚未解锁`, cells: g.cells };
        }
      }

      if (def.type === "bag") {
        if (ignoreUid && !this.grid.isBaseEmpty(ignoreUid)) {
          return { ok: false, reason: "包裹内仍有物品，请先移出内部物品再移动包裹", cells: g.cells };
        }
        const hitUids = new Set();
        for (const c of g.cells) {
          const owner = this.grid.base.ownerOf(c.x, c.y);
          if (owner && owner !== ignoreUid) hitUids.add(owner);
        }
        const overlaps = [...hitUids]
          .map((u) => this.containers.bags.find((b) => b.uid === u))
          .filter(Boolean);
        return { ok: true, layer: "bags", cells: g.cells, overlaps };
      }

      for (const c of g.cells) {
        if (!this.grid.base.has(c.x, c.y)) {
          return { ok: false, reason: "物品必须完全落在已铺设的底层包裹格内", cells: g.cells };
        }
      }
      const hitUids = new Set();
      for (const c of g.cells) {
        const owner = this.grid.top.ownerOf(c.x, c.y);
        if (owner && owner !== ignoreUid) hitUids.add(owner);
      }
      const overlaps = [...hitUids]
        .map((u) => this.containers.items.find((i) => i.uid === u))
        .filter(Boolean);
      return { ok: true, layer: "items", cells: g.cells, overlaps };
    }

    findOverlapsOnRectGrid(itemsList, cols, rows, itemId, x, y, rotation, ignoreUid) {
      const def = this.getDef(itemId);
      if (!def) return { ok: false, reason: "未知物品定义", cells: [] };
      const g = ShapeKit.geometry(def.shapePattern || "▣", rotation || 0, x, y);
      if (!g.cells.length) return { ok: false, reason: "物品无有效占位格", cells: [] };
      for (const c of g.cells) {
        if (c.x < 0 || c.y < 0 || c.x >= cols || c.y >= rows) {
          return { ok: false, reason: `超出 ${cols}×${rows} 网格边界`, cells: g.cells };
        }
      }
      const occ = new GridKit.Occupancy();
      for (const it of itemsList || []) {
        if (it.uid === ignoreUid) continue;
        const d = this.getDef(it);
        if (!d) continue;
        occ.add(it.uid, ShapeKit.geometry(d.shapePattern || "▣", it.rotation || 0, it.x || 0, it.y || 0).cells);
      }
      const hitUids = new Set();
      for (const c of g.cells) {
        const owner = occ.ownerOf(c.x, c.y);
        if (owner && owner !== ignoreUid) hitUids.add(owner);
      }
      const overlaps = [...hitUids]
        .map((u) => (itemsList || []).find((i) => i.uid === u))
        .filter(Boolean);
      return { ok: true, cells: g.cells, overlaps };
    }

    // 尝试把被替换物品 B 放回 A 原占区域（优先保旋转、紧贴原锚点）
    findSwapAnchorPlacement(itemId, preferredRot, anchorCells, testFn) {
      const def = this.getDef(itemId);
      if (!def || !anchorCells || !anchorCells.length) return null;
      const anchorSet = new Set(anchorCells.map((c) => `${c.x},${c.y}`));
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const c of anchorCells) {
        if (c.x < minX) minX = c.x;
        if (c.x > maxX) maxX = c.x;
        if (c.y < minY) minY = c.y;
        if (c.y > maxY) maxY = c.y;
      }
      const pref = ((preferredRot || 0) % 4 + 4) % 4;
      const rotOrder = [pref, (pref + 1) % 4, (pref + 2) % 4, (pref + 3) % 4];
      const baseParsed = ShapeKit.parse(def.shapePattern || "▣");

      for (const rot of rotOrder) {
        const rg = ShapeKit.rotate(baseParsed, rot);
        const bw = Math.max(1, rg.width);
        const bh = Math.max(1, rg.height);
        const candidates = [];
        for (let cy = minY - bh + 1; cy <= maxY; cy++) {
          for (let cx = minX - bw + 1; cx <= maxX; cx++) {
            const absCells = rg.cells.map((c) => ({ x: c.x + cx, y: c.y + cy }));
            let overlapAnchor = 0;
            for (const c of absCells) if (anchorSet.has(`${c.x},${c.y}`)) overlapAnchor++;
            if (overlapAnchor <= 0) continue;
            const dist = Math.abs(cx - minX) + Math.abs(cy - minY);
            candidates.push({ x: cx, y: cy, rotation: rot, dist, overlapAnchor });
          }
        }
        candidates.sort((a, b) => (a.dist !== b.dist ? a.dist - b.dist : b.overlapAnchor - a.overlapAnchor));
        for (const cand of candidates) {
          if (testFn(cand.x, cand.y, cand.rotation)) {
            return { x: cand.x, y: cand.y, rotation: cand.rotation };
          }
        }
      }
      return null;
    }

    findFirstFitOnBoard(itemId, preferConnected) {
      const def = this.getDef(itemId);
      if (!def || def.type === "relic") return null;

      // 预计算当前已有物品的外缘触发格方向，避免新包裹把已有武器的 ◉/◆ 触发孔堵成内部边！
      const activeTriggerNeighbors = new Set();
      if (def.type === "bag") {
        for (const it of this.containers.items) {
          const idf = this.getDef(it);
          if (!idf || !idf.shapePattern) continue;
          const ig = ShapeKit.geometry(idf.shapePattern, it.rotation || 0, it.x, it.y);
          for (const tr of ig.triggers) {
            const nx = tr.x + (tr.side === 1 ? 1 : tr.side === 3 ? -1 : 0);
            const ny = tr.y + (tr.side === 2 ? 1 : tr.side === 0 ? -1 : 0);
            activeTriggerNeighbors.add(`${nx},${ny}`);
          }
        }
      }

      const mainTrack = this.tracks[this.ballTrackIndex] || [];
      const edgeSet = new Set(mainTrack.map((e) => `${e.x},${e.y},${e.side}`));

      const candidates = [];
      for (let rot = 0; rot < 4; rot++) {
        for (let y = 0; y < this.rows; y++) {
          for (let x = 0; x < this.cols; x++) {
            const chk = this.canPlaceOnBoard(itemId, x, y, rot);
            if (!chk.ok) continue;
            const g = ShapeKit.geometry(def.shapePattern || "▣", rot, x, y);
            let score = 0;
            let triggerHits = 0;

            if (def.type === "bag") {
              let touches = 0;
              let blockedTriggers = 0;
              for (const c of g.cells) {
                if (activeTriggerNeighbors.has(`${c.x},${c.y}`)) blockedTriggers++;
                if (
                  this.grid.base.has(c.x + 1, c.y) ||
                  this.grid.base.has(c.x - 1, c.y) ||
                  this.grid.base.has(c.x, c.y + 1) ||
                  this.grid.base.has(c.x, c.y - 1)
                ) {
                  touches++;
                }
              }
              score = (preferConnected ? touches * 12 : 0) - blockedTriggers * 80 - (Math.abs(x - 4) + Math.abs(y - 3));
            } else {
              for (const tr of g.triggers) {
                if (edgeSet.has(`${tr.x},${tr.y},${tr.side}`)) triggerHits++;
              }
              let buffHits = 0;
              for (const bp of g.buffPoints) {
                if (this.grid.top.has(bp.x, bp.y)) buffHits++;
              }
              score = triggerHits * 30 + buffHits * 15;
            }
            candidates.push({ x, y, rotation: rot, score, triggerHits });
          }
        }
      }
      if (!candidates.length) return null;
      candidates.sort((a, b) => b.score - a.score);
      return candidates[0];
    }

    // 把物品从 storage 或 temporary 摆放到画布（或 5×3 遗物栏）
    placeFromTray(source, uid, x, y, rotation) {
      if (source !== "storage" && source !== "temporary") {
        return { ok: false, reason: "仅支持从储物格或临时区摆放" };
      }
      const arr = this.containers[source];
      const idx = arr.findIndex((i) => i.uid === uid);
      if (idx < 0) return { ok: false, reason: "未找到对应物品" };
      const inst = arr[idx];
      const def = this.getDef(inst);
      if (!def) return { ok: false, reason: "未知物品定义" };

      if (def.type === "relic") {
        return this.placeRelicFromTray(source, uid, x, y, rotation);
      }

      const rot = rotation !== undefined ? ((rotation % 4) + 4) % 4 : (inst.rotation || 0);
      const chk = this.canPlaceOnBoard(inst.id, x, y, rot);
      if (!chk.ok) return chk;

      this._recordHistory();
      arr.splice(idx, 1);
      inst.x = x;
      inst.y = y;
      inst.rotation = rot;
      (def.type === "bag" ? this.containers.bags : this.containers.items).push(inst);
      this.rebuildGrid(def.type === "bag");
      return { ok: true, item: inst, placedIn: def.type === "bag" ? "bags" : "items" };
    }

    // 便捷操作：将 temporary 物品移入 storage（储物格容量 12×4 = 48 格按面积限制）
    moveTemporaryToStorage(uid) {
      const idx = this.containers.temporary.findIndex((i) => i.uid === uid);
      if (idx < 0) return { ok: false, reason: "临时区找不到该物品" };
      const maxStorageSlots = this.storageCols * this.storageRows;
      const usedCells = this.containers.storage.reduce((sum, it) => {
        const d = this.getDef(it);
        return sum + (d && d.shapePattern ? ShapeKit.parse(d.shapePattern).cells.length : 1);
      }, 0);
      const item = this.containers.temporary[idx];
      const def = this.getDef(item);
      const needCells = def && def.shapePattern ? ShapeKit.parse(def.shapePattern).cells.length : 1;

      if (def && def.type === "relic") {
        const fit = this.findFirstFitRelic(item.id);
        if (fit) {
          return this.placeRelicFromTray("temporary", uid, fit.x, fit.y, fit.rotation);
        }
      }

      if (usedCells + needCells > maxStorageSlots) {
        return { ok: false, reason: `储物格空间不足（${usedCells}/${maxStorageSlots}格），请先整理或出售` };
      }
      this._recordHistory();
      const [moved] = this.containers.temporary.splice(idx, 1);
      if (this.useStorageGrid) {
        const fit = this.findFirstFitStorage(moved.id);
        if (!fit) {
          // 回滚历史并拒收
          this.containers.temporary.splice(idx, 0, moved);
          this.history.past.pop();
          return { ok: false, reason: `随身储物格空间不足（${this.getStorageOccupiedCellCount()}/${this.getStorageCapacity()}格），请整理或腾出空间` };
        }
        moved.x = fit.x;
        moved.y = fit.y;
        moved.rotation = fit.rotation;
      }
      this.containers.storage.push(moved);
      this.rebuildStorageGrid();
      return { ok: true, item: moved };
    }

    moveOnBoard(uid, x, y, rotation) {
      const isBag = this.containers.bags.some((b) => b.uid === uid);
      const list = isBag ? this.containers.bags : this.containers.items;
      const inst = list.find((i) => i.uid === uid);
      if (!inst) return { ok: false, reason: "画布上找不到该物品" };
      if (isBag && !this.grid.isBaseEmpty(uid)) {
        return { ok: false, reason: "包裹内仍有物品，请先移出内部物品再移动包裹" };
      }
      const nextRot = rotation === undefined ? (inst.rotation || 0) : ((rotation % 4) + 4) % 4;
      const chk = this.canPlaceOnBoard(inst.id, x, y, nextRot, uid);
      if (!chk.ok) return chk;
      this._recordHistory();
      inst.x = x;
      inst.y = y;
      inst.rotation = nextRot;
      this.rebuildGrid(isBag);
      return { ok: true, item: inst };
    }

    rotateOnBoard(uid) {
      const inst =
        this.containers.bags.find((b) => b.uid === uid) ||
        this.containers.items.find((i) => i.uid === uid);
      if (!inst) return { ok: false, reason: "画布上找不到该物品" };
      return this.moveOnBoard(uid, inst.x, inst.y, ((inst.rotation || 0) + 1) % 4);
    }

    // 整体平移 10×8 画布上的全部包裹与内部物品（对应原版方向键整体移动背包）
    shiftAll(dx, dy) {
      const stepX = Number(dx) || 0;
      const stepY = Number(dy) || 0;
      if (stepX === 0 && stepY === 0) return { ok: false, reason: "偏移量为 0" };
      if (!this.containers.bags.length) return { ok: false, reason: "画布上没有可移动的包裹" };

      for (const b of this.containers.bags) {
        const def = this.getDef(b);
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern || "▣", b.rotation || 0, (b.x || 0) + stepX, (b.y || 0) + stepY);
        for (const c of g.cells) {
          if (c.x < 0 || c.y < 0 || c.x >= this.cols || c.y >= this.rows) {
            return { ok: false, reason: `已贴近 ${this.cols}×${this.rows} 画布边缘，无法继续平移` };
          }
          if (!this.grid.isCellUnlocked(c.x, c.y)) {
            return { ok: false, reason: "目标方向存在未解锁格子，无法平移" };
          }
        }
      }

      this._recordHistory();
      for (const b of this.containers.bags) {
        b.x = (b.x || 0) + stepX;
        b.y = (b.y || 0) + stepY;
      }
      for (const it of this.containers.items) {
        it.x = (it.x || 0) + stepX;
        it.y = (it.y || 0) + stepY;
      }
      this.rebuildGrid(true);
      return { ok: true, dx: stepX, dy: stepY };
    }

    moveBoardItemToStorage(uid) {
      const bIdx = this.containers.bags.findIndex((b) => b.uid === uid);
      if (bIdx >= 0) {
        if (!this.grid.isBaseEmpty(uid)) {
          return { ok: false, reason: "包裹内仍有物品，无法收进储物格" };
        }
        const bag = this.containers.bags[bIdx];
        let fit = null;
        if (this.useStorageGrid) {
          fit = this.findFirstFitStorage(bag.id);
          if (!fit) return { ok: false, reason: `随身储物格空间不足（${this.getStorageOccupiedCellCount()}/${this.getStorageCapacity()}格）` };
        }
        this._recordHistory();
        this.containers.bags.splice(bIdx, 1);
        if (fit) { bag.x = fit.x; bag.y = fit.y; bag.rotation = fit.rotation; }
        this.containers.storage.push(bag);
        this.rebuildGrid(true);
        return { ok: true, item: bag };
      }
      const iIdx = this.containers.items.findIndex((i) => i.uid === uid);
      if (iIdx >= 0) {
        const it = this.containers.items[iIdx];
        let fit = null;
        if (this.useStorageGrid) {
          fit = this.findFirstFitStorage(it.id);
          if (!fit) return { ok: false, reason: `随身储物格空间不足（${this.getStorageOccupiedCellCount()}/${this.getStorageCapacity()}格）` };
        }
        this._recordHistory();
        this.containers.items.splice(iIdx, 1);
        if (fit) { it.x = fit.x; it.y = fit.y; it.rotation = fit.rotation; }
        this.containers.storage.push(it);
        this.rebuildGrid(false);
        return { ok: true, item: it };
      }
      return { ok: false, reason: "画布上找不到该物品" };
    }

    addAcquiredItem(itemId, dest) {
      const def = this.getDef(itemId);
      if (!def) return null;
      const inst = { uid: this.nextUid(itemId), id: itemId, x: 0, y: 0, rotation: 0 };
      if (def.type === "relic" && dest !== "temporary") {
        const fit = this.findFirstFitRelic(itemId);
        if (fit) {
          inst.x = fit.x;
          inst.y = fit.y;
          inst.rotation = fit.rotation;
          this.containers.relics.push(inst);
          this.rebuildRelicGrid();
          return { item: inst, container: "relics" };
        }
        // 5×3 遗物栏已满时退回目标容器（默认 storage，若 2D 储物格也满则退回 temporary）
        if (dest === "storage") {
          if (this.useStorageGrid) {
            const sFit = this.findFirstFitStorage(itemId);
            if (sFit) {
              inst.x = sFit.x;
              inst.y = sFit.y;
              inst.rotation = sFit.rotation;
              this.containers.storage.push(inst);
              this.rebuildStorageGrid();
              return { item: inst, container: "storage", relicGridFull: true };
            }
          } else {
            this.containers.storage.push(inst);
            return { item: inst, container: "storage", relicGridFull: true };
          }
        }
        this.containers.temporary.push(inst);
        return { item: inst, container: "temporary", relicGridFull: true };
      }
      const target = dest || "temporary";
      if (target === "storage" && this.useStorageGrid) {
        const sFit = this.findFirstFitStorage(itemId);
        if (sFit) {
          inst.x = sFit.x;
          inst.y = sFit.y;
          inst.rotation = sFit.rotation;
          this.containers.storage.push(inst);
          this.rebuildStorageGrid();
          return { item: inst, container: "storage" };
        }
        this.containers.temporary.push(inst);
        return { item: inst, container: "temporary", storageGridFull: true };
      }
      this.containers[target].push(inst);
      if (target === "storage") this.rebuildStorageGrid();
      return { item: inst, container: target };
    }

    removeFromContainer(source, uid) {
      const arr = this.containers[source];
      if (!arr) return { ok: false, reason: "未知容器" };
      const idx = arr.findIndex((i) => i.uid === uid);
      if (idx < 0) return { ok: false, reason: "找不到物品" };
      if (source === "bags" && !this.grid.isBaseEmpty(uid)) {
        return { ok: false, reason: "非空包裹不可移除，请先移出内部物品" };
      }
      this._recordHistory();
      const [removed] = arr.splice(idx, 1);
      if (source === "bags" || source === "items") this.rebuildGrid(source === "bags");
      if (source === "relics") this.rebuildRelicGrid();
      if (source === "storage") this.rebuildStorageGrid();
      return { ok: true, item: removed };
    }

    // ==================== 原版开战前置校验 ====================
    canStartBattle() {
      if (this.craftTx.isActive) {
        return { ok: false, code: "CRAFT_ACTIVE", reason: "请先完成或取消当前合成事务" };
      }
      if (this.containers.temporary.length > 0) {
        return {
          ok: false,
          code: "UNORGANIZED_TEMP",
          reason: `临时区还有 ${this.containers.temporary.length} 件未整理物品，请先放入画布、遗物栏、储物格或出售后再开战`,
        };
      }
      if (!this.tracks.length || !this.tracks[this.ballTrackIndex] || !this.tracks[this.ballTrackIndex].length) {
        return { ok: false, code: "NO_TRACK", reason: "请先在画布上摆放至少一个有效包裹以生成球道" };
      }
      return { ok: true };
    }

    // ==================== 发现式 5 容器合成事务 ====================
    getAllOwnedItems() {
      return [
        ...this.containers.bags,
        ...this.containers.items,
        ...this.containers.storage,
        ...this.containers.relics,
        ...this.containers.temporary,
      ];
    }

    getAvailableRecipes(opts) {
      return CraftKit.listAvailableRecipes(this.recipes, this.getAllOwnedItems(), opts);
    }

    beginCraft(resultId) {
      const recipe = this.recipes.find((r) => r.resultId === resultId);
      if (!recipe) return { ok: false, reason: "未找到对应配方" };
      const res = this.craftTx.begin(recipe, this.containers, {
        isContainerEmpty: (bag) => this.grid.isBaseEmpty(bag.uid),
      });
      if (!res.ok) return res;
      this.containers = res.containers;
      this.rebuildGrid(true);
      return { ok: true, recipe, removed: res.removed };
    }

    commitCraftToBoard(x, y, rotation) {
      if (!this.craftTx.isActive) return { ok: false, reason: "无进行中的合成事务" };
      const recipe = this.craftTx.pending.recipe;
      const def = this.getDef(recipe.resultId);
      if (!def) return { ok: false, reason: "产物定义缺失" };
      if (def.type === "relic") return this.commitCraftToStorage();
      const chk = this.canPlaceOnBoard(def.id, x, y, rotation || 0);
      if (!chk.ok) return chk;
      const done = this.craftTx.commit();
      const created = { uid: this.nextUid(def.id), id: def.id, x, y, rotation: rotation || 0 };
      (def.type === "bag" ? this.containers.bags : this.containers.items).push(created);
      this.rebuildGrid(def.type === "bag");
      return { ok: true, item: created, removed: done.removed };
    }

    commitCraftToStorage() {
      if (!this.craftTx.isActive) return { ok: false, reason: "无进行中的合成事务" };
      const recipe = this.craftTx.pending.recipe;
      const def = this.getDef(recipe.resultId);
      const done = this.craftTx.commit();
      const created = { uid: this.nextUid(def.id), id: def.id, x: 0, y: 0, rotation: 0 };
      if (def.type === "relic") {
        const fit = this.findFirstFitRelic(def.id);
        if (fit) {
          created.x = fit.x;
          created.y = fit.y;
          created.rotation = fit.rotation;
          this.containers.relics.push(created);
          this.rebuildRelicGrid();
          return { ok: true, item: created, placedIn: "relics", removed: done.removed };
        }
      }
      this.containers.storage.push(created);
      return { ok: true, item: created, toStorage: true, removed: done.removed };
    }

    rollbackCraft() {
      if (!this.craftTx.isActive) return { ok: false, reason: "无待回滚合成事务" };
      const rolled = this.craftTx.rollback();
      this.containers = rolled.containers;
      this.rebuildGrid(true);
      return { ok: true };
    }

    // ==================== 实时 Buff 接线预览 ====================
    getBuffTopologyPreview() {
      const pts = [];
      for (const it of this.containers.items) {
        const def = this.getDef(it);
        if (!def || !def.shapePattern) continue;
        const g = ShapeKit.geometry(def.shapePattern, it.rotation || 0, it.x, it.y);
        for (const bp of g.buffPoints) {
          pts.push({ ownerUid: it.uid, x: bp.x, y: bp.y, buffType: bp.buffType });
        }
      }
      const links = this.grid.buffLinks(pts);
      const packages = DamageKit.buildBuffPackages(links, BUFF_RULES);
      return { points: pts, links, packages };
    }
  }

  return { InventoryBoard, BUFF_RULES };
});
