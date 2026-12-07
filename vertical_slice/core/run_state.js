/* ============================================================
 * vertical_slice/core/run_state.js —— 整局游戏单一事实来源（零 DOM）
 *
 * 完整消费 portable_kit/lib/ 全部 8 个通用模块：
 *   shape / grid / track_runner / craft / rng / events / damage / save
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      ShapeKit: require("../../portable_kit/lib/shape.js"),
      GridKit: require("../../portable_kit/lib/grid.js"),
      CraftKit: require("../../portable_kit/lib/craft.js"),
      EventKit: require("../../portable_kit/lib/events.js"),
      SaveKit: require("../../portable_kit/lib/save.js"),
      DamageKit: require("../../portable_kit/lib/damage.js"),
      SliceData: require("../data/slice_data.js"),
      SliceShop: require("./shop.js"),
      SliceBattle: require("./battle_session.js"),
    };
  } else {
    deps = {
      ShapeKit: root.ShapeKit,
      GridKit: root.GridKit,
      CraftKit: root.CraftKit,
      EventKit: root.EventKit,
      SaveKit: root.SaveKit,
      DamageKit: root.DamageKit,
      SliceData: root.SliceData,
      SliceShop: root.SliceShop,
      SliceBattle: root.SliceBattle,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.SliceRun = api;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";
  const {
    ShapeKit,
    GridKit,
    CraftKit,
    EventKit,
    SaveKit,
    DamageKit,
    SliceData,
    SliceShop,
    SliceBattle,
  } = deps;

  class RunState {
    constructor(opts) {
      const o = opts || {};
      this.seed = String(o.seed || "slice-001");
      this.bus = o.bus || new EventKit.EventBus({ maxLog: 500 });
      this.phaseSm = new EventKit.StateMachine("prep", {
        prep: { enterBattle: "battle" },
        battle: { toPrep: "prep", winRun: "victory", loseRun: "defeat" },
      });

      const init = SliceData.INITIAL_RUN;
      this.cols = init.cols;
      this.rows = init.rows;
      this.floor = 1;
      this.playerHp = init.playerHp;
      this.playerMaxHp = init.playerMaxHp;
      this.maxStamina = init.maxStamina;
      this.staminaRegenRate = init.staminaRegenRate;
      this.gold = init.gold;
      this.uidCounter = 100;

      // 5 容器（与原游戏同构）
      this.containers = {
        bags: init.bags.map((x) => ({ ...x })),
        items: init.items.map((x) => ({ ...x })),
        storage: init.storage.map((x) => ({ ...x })),
        relics: init.relics.map((x) => ({ ...x })),
        temporary: init.temporary.map((x) => ({ ...x })),
      };

      this.ballTrackIndex = 0;
      this.ballEdgeIndex = 0;
      this.shopRefreshCount = 0;
      this.shopSlots = [];
      this.craftTx = new CraftKit.CraftTransaction();
      this.activeBattle = null;
      this.history = []; // 每层战报

      this.grid = new GridKit.LayeredGrid();
      this.tracks = [];
      this._rebuildGrid(false);
      this.shopSlots = SliceShop.rollShopItems(this.seed, this.floor, this.shopRefreshCount, this.containers.relics);
    }

    get phase() { return this.phaseSm.state; }
    nextUid(prefix) { return `${prefix}_${++this.uidCounter}`; }

    _inBounds(cells) {
      return cells.every((c) => c.x >= 0 && c.y >= 0 && c.x < this.cols && c.y < this.rows);
    }

    _rebuildGrid(followBall) {
      const oldTracks = this.tracks;
      const lg = new GridKit.LayeredGrid();
      for (const b of this.containers.bags) {
        const def = SliceData.ITEMS[b.id];
        const g = ShapeKit.geometry(def.shapePattern, b.rotation || 0, b.x, b.y);
        lg.addBase(b.uid, g.cells);
      }
      for (const it of this.containers.items) {
        const def = SliceData.ITEMS[it.id];
        const g = ShapeKit.geometry(def.shapePattern, it.rotation || 0, it.x, it.y);
        lg.addTop(it.uid, g.cells);
      }
      this.grid = lg;
      this.tracks = lg.tracks();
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

    // 预览放置合法性（不修改状态）
    canPlace(itemId, x, y, rotation, ignoreUid) {
      const def = SliceData.ITEMS[itemId];
      if (!def) return { ok: false, reason: "未知物品" };
      if (def.type === "relic") return { ok: false, reason: "遗物为全局被动，放入遗物栏即可" };
      const g = ShapeKit.geometry(def.shapePattern, rotation || 0, x, y);
      if (!this._inBounds(g.cells)) return { ok: false, reason: "超出 6×5 网格边界" };

      const sim = new GridKit.LayeredGrid();
      for (const b of this.containers.bags) {
        if (b.uid === ignoreUid) continue;
        const d = SliceData.ITEMS[b.id];
        sim.addBase(b.uid, ShapeKit.geometry(d.shapePattern, b.rotation || 0, b.x, b.y).cells);
      }
      if (def.type === "bag") {
        return sim.addBase(ignoreUid || "__preview", g.cells);
      }
      for (const it of this.containers.items) {
        if (it.uid === ignoreUid) continue;
        const d = SliceData.ITEMS[it.id];
        sim.addTop(it.uid, ShapeKit.geometry(d.shapePattern, d.rotation || 0, it.x, it.y).cells);
      }
      return sim.addTop(ignoreUid || "__preview", g.cells);
    }

    // 从 storage 摆到网格，或在网格内移动/旋转
    placeFromStorage(uid, x, y, rotation) {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中无法调整布局" };
      const idx = this.containers.storage.findIndex((i) => i.uid === uid);
      if (idx < 0) return { ok: false, reason: "暂存区找不到该物品" };
      const inst = this.containers.storage[idx];
      const def = SliceData.ITEMS[inst.id];
      if (def.type === "relic") {
        this.containers.storage.splice(idx, 1);
        this.containers.relics.push(inst);
        this.bus.emit("run:layout", { action: "equip_relic", uid: inst.uid });
        return { ok: true, item: inst };
      }
      const chk = this.canPlace(inst.id, x, y, rotation ?? inst.rotation ?? 0);
      if (!chk.ok) return chk;
      this.containers.storage.splice(idx, 1);
      inst.x = x; inst.y = y; inst.rotation = rotation ?? inst.rotation ?? 0;
      (def.type === "bag" ? this.containers.bags : this.containers.items).push(inst);
      this._rebuildGrid(def.type === "bag");
      this.bus.emit("run:layout", { action: "place", uid: inst.uid, x, y });
      return { ok: true, item: inst };
    }

    moveOnGrid(uid, x, y, rotation) {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中无法调整布局" };
      const isBag = this.containers.bags.some((b) => b.uid === uid);
      const list = isBag ? this.containers.bags : this.containers.items;
      const inst = list.find((i) => i.uid === uid);
      if (!inst) return { ok: false, reason: "网格上找不到该物品" };
      if (isBag && !this.grid.isBaseEmpty(uid)) {
        return { ok: false, reason: "请先移出该背包上的物品再移动背包" };
      }
      const nextRot = rotation === undefined ? (inst.rotation || 0) : ((rotation % 4) + 4) % 4;
      const chk = this.canPlace(inst.id, x, y, nextRot, uid);
      if (!chk.ok) return chk;
      inst.x = x; inst.y = y; inst.rotation = nextRot;
      this._rebuildGrid(isBag);
      this.bus.emit("run:layout", { action: "move", uid, x, y, rotation: nextRot });
      return { ok: true, item: inst };
    }

    rotateOnGrid(uid) {
      const inst = this.containers.bags.find((b) => b.uid === uid) || this.containers.items.find((i) => i.uid === uid);
      if (!inst) return { ok: false, reason: "找不到物品" };
      return this.moveOnGrid(uid, inst.x, inst.y, ((inst.rotation || 0) + 1) % 4);
    }

    moveToStorage(uid) {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中无法操作" };
      const bIdx = this.containers.bags.findIndex((b) => b.uid === uid);
      if (bIdx >= 0) {
        if (!this.grid.isBaseEmpty(uid)) return { ok: false, reason: "背包内仍有物品，无法收起" };
        const [bag] = this.containers.bags.splice(bIdx, 1);
        this.containers.storage.push(bag);
        this._rebuildGrid(true);
        this.bus.emit("run:layout", { action: "to_storage", uid });
        return { ok: true, item: bag };
      }
      const iIdx = this.containers.items.findIndex((i) => i.uid === uid);
      if (iIdx >= 0) {
        const [it] = this.containers.items.splice(iIdx, 1);
        this.containers.storage.push(it);
        this._rebuildGrid(false);
        this.bus.emit("run:layout", { action: "to_storage", uid });
        return { ok: true, item: it };
      }
      return { ok: false, reason: "找不到物品" };
    }

    // ---------- 合成事务（发现式列表 + 5容器扣料 + 非空拦截 + 回滚） ----------
    getOwnedItems() {
      return [
        ...this.containers.bags,
        ...this.containers.items,
        ...this.containers.storage,
        ...this.containers.relics,
        ...this.containers.temporary,
      ];
    }

    getAvailableRecipes() {
      return CraftKit.listAvailableRecipes(SliceData.RECIPES, this.getOwnedItems());
    }

    beginCraft(resultId) {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中不可合成" };
      const recipe = SliceData.RECIPES.find((r) => r.resultId === resultId);
      if (!recipe) return { ok: false, reason: "无此配方" };
      const res = this.craftTx.begin(recipe, this.containers, {
        isContainerEmpty: (bag) => this.grid.isBaseEmpty(bag.uid),
      });
      if (!res.ok) {
        this.bus.emit("craft:blocked", { resultId, errorCode: res.errorCode, reason: res.reason });
        return res;
      }
      this.containers = res.containers;
      this._rebuildGrid(true);
      this.bus.emit("craft:begin", { resultId, removed: res.removed });
      return { ok: true, recipe, removed: res.removed };
    }

    commitCraftToGrid(x, y, rotation) {
      if (!this.craftTx.isActive) return { ok: false, reason: "无进行中的合成事务" };
      const recipe = this.craftTx.pending.recipe;
      const def = SliceData.ITEMS[recipe.resultId];
      if (def.type === "relic") return this.commitCraftToStorage();
      const chk = this.canPlace(def.id, x, y, rotation || 0);
      if (!chk.ok) return chk;
      const done = this.craftTx.commit();
      const created = { uid: this.nextUid(def.id), id: def.id, x, y, rotation: rotation || 0 };
      (def.type === "bag" ? this.containers.bags : this.containers.items).push(created);
      this._rebuildGrid(def.type === "bag");
      this.bus.emit("craft:commit", { item: created, removed: done.removed });
      return { ok: true, item: created };
    }

    commitCraftToStorage() {
      if (!this.craftTx.isActive) return { ok: false, reason: "无进行中的合成事务" };
      const recipe = this.craftTx.pending.recipe;
      const def = SliceData.ITEMS[recipe.resultId];
      const done = this.craftTx.commit();
      const created = { uid: this.nextUid(def.id), id: def.id, x: 0, y: 0, rotation: 0 };
      if (def.type === "relic") this.containers.relics.push(created);
      else this.containers.storage.push(created);
      this.bus.emit("craft:commit", { item: created, toStorage: true, removed: done.removed });
      return { ok: true, item: created };
    }

    rollbackCraft() {
      if (!this.craftTx.isActive) return { ok: false, reason: "无待回滚合成" };
      const rolled = this.craftTx.rollback();
      this.containers = rolled.containers;
      this._rebuildGrid(true);
      this.bus.emit("craft:rollback", {});
      return { ok: true };
    }

    // ---------- 商店 ----------
    refreshShop() {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中不可刷新商店" };
      const cost = SliceShop.getRefreshCost(this.shopRefreshCount);
      if (this.gold < cost) return { ok: false, reason: `金币不足（需要 ${cost}G）` };
      this.gold -= cost;
      this.shopRefreshCount++;
      this.shopSlots = SliceShop.rollShopItems(this.seed, this.floor, this.shopRefreshCount, this.containers.relics);
      this.bus.emit("shop:refresh", { cost, gold: this.gold, slots: this.shopSlots });
      return { ok: true, slots: this.shopSlots };
    }

    buyShopSlot(slotIndex) {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中不可购买" };
      const slot = this.shopSlots[slotIndex];
      if (!slot || slot.sold) return { ok: false, reason: "该商品已售出" };
      if (this.gold < slot.price) return { ok: false, reason: "金币不足" };
      this.gold -= slot.price;
      slot.sold = true;
      const def = SliceData.ITEMS[slot.id];
      const item = { uid: this.nextUid(def.id), id: def.id, x: 0, y: 0, rotation: 0 };
      if (def.type === "relic") this.containers.relics.push(item);
      else this.containers.storage.push(item);
      this.bus.emit("shop:buy", { item, price: slot.price, gold: this.gold });
      return { ok: true, item };
    }

    sellItem(source, uid) {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中不可出售" };
      const arr = this.containers[source];
      if (!arr) return { ok: false, reason: "未知容器" };
      const idx = arr.findIndex((i) => i.uid === uid);
      if (idx < 0) return { ok: false, reason: "找不到物品" };
      if (source === "bags" && !this.grid.isBaseEmpty(uid)) {
        return { ok: false, reason: "非空背包不可出售，请先移出内部物品" };
      }
      const [removed] = arr.splice(idx, 1);
      const gain = SliceShop.getSellValue(removed.id);
      this.gold += gain;
      if (source === "bags" || source === "items") this._rebuildGrid(source === "bags");
      this.bus.emit("shop:sell", { item: removed, gain, gold: this.gold });
      return { ok: true, gain };
    }

    // ---------- 战斗推进 ----------
    getCurrentFloorConfig() {
      return SliceData.FLOORS[Math.min(this.floor - 1, SliceData.FLOORS.length - 1)];
    }

    getBuffPackagesPreview() {
      const pts = [];
      for (const it of this.containers.items) {
        const def = SliceData.ITEMS[it.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern, it.rotation || 0, it.x, it.y);
        for (const bp of g.buffPoints) pts.push({ ownerUid: it.uid, x: bp.x, y: bp.y, buffType: bp.buffType });
      }
      return DamageKit.buildBuffPackages(this.grid.buffLinks(pts), SliceData.BUFF_RULES);
    }

    startBattle() {
      if (this.phase !== "prep") return { ok: false, reason: "当前不在备战阶段" };
      if (this.craftTx.isActive) return { ok: false, reason: "请先完成或取消当前合成事务" };
      if (!this.tracks.length) return { ok: false, reason: "请先在棋盘上摆放至少一个背包" };

      const session = new SliceBattle.BattleSession({
        bus: this.bus,
        floorConfig: this.getCurrentFloorConfig(),
        seed: this.seed,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        maxStamina: this.maxStamina,
        staminaRegenRate: this.staminaRegenRate,
        bags: this.containers.bags,
        items: this.containers.items,
        relics: this.containers.relics,
        ballTrackIndex: this.ballTrackIndex,
        ballEdgeIndex: this.ballEdgeIndex,
      });
      const r = session.start();
      if (!r.ok) return r;
      this.activeBattle = session;
      this.phaseSm.send("enterBattle");
      return { ok: true, session };
    }

    settleBattleResult() {
      if (!this.activeBattle || this.phase !== "battle") return { ok: false, reason: "无待结算战斗" };
      const b = this.activeBattle;
      if (b.state !== "victory" && b.state !== "defeat") return { ok: false, reason: "战斗尚未结束" };
      const floorCfg = this.getCurrentFloorConfig();
      this.history.push({ floor: this.floor, victory: b.state === "victory", stats: { ...b.stats } });
      this.activeBattle = null;

      if (b.state === "defeat") {
        this.playerHp = 0;
        this.phaseSm.send("loseRun");
        this.bus.emit("run:end", { victory: false, floor: this.floor, history: this.history });
        return { ok: true, phase: "defeat" };
      }

      // 胜利：保留剩余 HP 并适度休整回复 25% 最大生命，发放赏金
      this.playerHp = Math.min(this.playerMaxHp, b.player.hp + Math.round(this.playerMaxHp * 0.25));
      this.gold += floorCfg.rewardGold;
      if (this.floor >= SliceData.FLOORS.length) {
        this.phaseSm.send("winRun");
        this.bus.emit("run:end", { victory: true, floor: this.floor, gold: this.gold, history: this.history });
        return { ok: true, phase: "victory" };
      }

      this.floor++;
      this.shopRefreshCount = 0;
      this.shopSlots = SliceShop.rollShopItems(this.seed, this.floor, 0, this.containers.relics);
      this.phaseSm.send("toPrep");
      this.bus.emit("run:floor_advance", { floor: this.floor, gold: this.gold, playerHp: this.playerHp });
      return { ok: true, phase: "prep", floor: this.floor };
    }

    // ---------- 存档序列化 + SHA-256 封包 ----------
    toJSON() {
      return {
        v: 1,
        seed: this.seed,
        floor: this.floor,
        phase: this.phase,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        gold: this.gold,
        uidCounter: this.uidCounter,
        ballTrackIndex: this.ballTrackIndex,
        ballEdgeIndex: this.ballEdgeIndex,
        shopRefreshCount: this.shopRefreshCount,
        shopSlots: this.shopSlots.map((s) => ({ ...s })),
        containers: {
          bags: this.containers.bags.map((x) => ({ ...x })),
          items: this.containers.items.map((x) => ({ ...x })),
          storage: this.containers.storage.map((x) => ({ ...x })),
          relics: this.containers.relics.map((x) => ({ ...x })),
          temporary: this.containers.temporary.map((x) => ({ ...x })),
        },
        history: this.history.map((h) => ({ ...h })),
      };
    }

    loadJSON(data) {
      this.seed = String(data.seed || "slice-001");
      this.floor = data.floor || 1;
      this.playerHp = data.playerHp ?? this.playerMaxHp;
      this.playerMaxHp = data.playerMaxHp ?? this.playerMaxHp;
      this.gold = data.gold ?? 0;
      this.uidCounter = data.uidCounter ?? 100;
      this.ballTrackIndex = data.ballTrackIndex || 0;
      this.ballEdgeIndex = data.ballEdgeIndex || 0;
      this.shopRefreshCount = data.shopRefreshCount || 0;
      this.shopSlots = (data.shopSlots || []).map((s) => ({ ...s }));
      this.containers = {
        bags: (data.containers?.bags || []).map((x) => ({ ...x })),
        items: (data.containers?.items || []).map((x) => ({ ...x })),
        storage: (data.containers?.storage || []).map((x) => ({ ...x })),
        relics: (data.containers?.relics || []).map((x) => ({ ...x })),
        temporary: (data.containers?.temporary || []).map((x) => ({ ...x })),
      };
      this.history = (data.history || []).map((h) => ({ ...h }));
      this.activeBattle = null;
      this.craftTx = new CraftKit.CraftTransaction();
      this.phaseSm.state = data.phase === "victory" || data.phase === "defeat" ? data.phase : "prep";
      this._rebuildGrid(false);
      this.bus.emit("run:loaded", { seed: this.seed, floor: this.floor });
    }

    async exportSavePacket(adapter) {
      const codec = new SaveKit.SaveCodec(adapter || SaveKit.browserAdapter);
      return codec.pack(this.toJSON());
    }

    async importSavePacket(packet, adapter) {
      const codec = new SaveKit.SaveCodec(adapter || SaveKit.browserAdapter);
      const res = await codec.unpack(packet);
      if (!res.ok) return res;
      this.loadJSON(res.data);
      return { ok: true, data: res.data };
    }
  }

  return { RunState };
});
