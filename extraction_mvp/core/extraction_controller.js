/* ============================================================
 * extraction_mvp/core/extraction_controller.js —— 《背包地牢：荒原搜打撤 MVP》主控制器（零 DOM）
 *
 * 严格遵循 DEV_WORKFLOW_GUIDE.md Phase 3 纪律：
 *   - 零 DOM / 零 Canvas，Node.js 与浏览器共用同一套内核
 *   - 完整消费 portable_kit/lib/* 全部 9 个零耦合模块 + OriginalCore.InventoryBoard & BattleEngine
 *   - 状态机流转：base ↔ explore ↔ battle ↔ loot ↔ extract_summary / defeat_summary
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
    RNGKit,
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
      this.itemsById = o.itemsData.itemsById;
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
        battle: { toLoot: "loot", emergencyExtract: "extract_summary", defeat: "defeat_summary", restart: "base" },
        loot: { backToExplore: "explore", extract: "extract_summary", restart: "base" },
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
        relicCols: b.relicCols || 3,
        relicRows: b.relicRows || 2,
        bagRegistry: this.bagRegistry,
      });
      const starterBags = this.opening.starterBags || [
        { id: this.opening.starterBagId || "leather_bag", x: 4, y: 3, rotation: 0 },
      ];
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
      if (this.board) {
        this.board.relicCols = bonuses.relicCols;
        this.board.relicRows = bonuses.relicRows;
        this.board.rebuildRelicGrid();
      }
      return bonuses;
    }

    // 计算当前画布上有多少个触发孔正好贴在外圈球道边上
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

    // ==================== 遗物槽位操作（InventoryBoard 原生受 relicCols × relicRows 约束） ====================
    placeRelicFromTray(source, uid, x, y, rotation) {
      if (source === "warehouse") {
        const inst = this.base.warehouse.find((i) => i.uid === uid);
        if (!inst) return { ok: false, reason: "仓库找不到该遗物" };
        const def = this.itemsById[inst.id];
        if (!def || def.type !== "relic") return { ok: false, reason: "仅遗物可放入遗物栏" };
        const tx = x != null ? x : (this.board.findFirstFitRelic(inst.id)?.x);
        const ty = y != null ? y : (this.board.findFirstFitRelic(inst.id)?.y);
        const rot = rotation != null ? rotation : (this.board.findFirstFitRelic(inst.id)?.rotation ?? 0);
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

    // ==================== 随身储物格容量约束 ====================
    canStoreInPouch(extraCount) {
      const cap = this.base.getEffectiveBonuses().storageCapacity;
      return this.board.containers.storage.length + (extraCount || 1) <= cap;
    }

    moveTempToStorage(uid) {
      if (this.phase !== "base" && !this.canStoreInPouch(1)) {
        return {
          ok: false,
          errorCode: "POUCH_FULL",
          reason: `随身储物格已满（${this.board.containers.storage.length}/${this.base.getEffectiveBonuses().storageCapacity}），请现场合成消耗素材、放入包裹空位或丢弃！`,
        };
      }
      return this.board.moveTemporaryToStorage(uid);
    }

    discardItem(source, uid) {
      if (this.phase === "battle") return { ok: false, reason: "战斗中不可丢弃物品" };
      if (source === "bags" && this.board.containers.bags.length <= 1) {
        return { ok: false, reason: "至少需保留 1 个底层包裹" };
      }
      const res = this.board.removeFromContainer(source, uid);
      if (res.ok) this.bus.emit("inventory:discard", { source, id: res.item.id });
      return res;
    }

    // ==================== 基地安全仓库与 50%/65% 折旧拆解 ====================
    moveBoardOrPouchToWarehouse(source, uid) {
      if (this.phase !== "base") return { ok: false, reason: "仅在基地可存入安全仓库" };
      if (source === "bags" && this.board.containers.bags.length <= 1) {
        return { ok: false, reason: "至少需保留 1 个底层包裹在画布上" };
      }
      const rem = this.board.removeFromContainer(source, uid);
      if (!rem.ok) return rem;
      const stored = this.base.addToWarehouse(rem.item.id);
      this.bus.emit("base:warehouse_in", { id: rem.item.id });
      return { ok: true, stored };
    }

    takeFromWarehouseToTemp(uid) {
      if (this.phase !== "base") return { ok: false, reason: "仅在基地可从仓库取物" };
      const inst = this.base.removeFromWarehouse(uid);
      if (!inst) return { ok: false, reason: "仓库中找不到该物品" };
      const added = this.board.addAcquiredItem(inst.id, "temporary");
      this.bus.emit("base:warehouse_out", { id: inst.id });
      return { ok: true, inst: added.item };
    }

    withdrawMaterialToStorage(matId) {
      if (this.phase !== "base") return { ok: false, reason: "仅在基地可取出原素材" };
      if (!this.canStoreInPouch(1)) {
        return { ok: false, reason: `随身储物格已满（上限 ${this.base.getEffectiveBonuses().storageCapacity}）` };
      }
      if ((this.base.materialBank[matId] || 0) <= 0) {
        return { ok: false, reason: "基地该原素材余额不足" };
      }
      this.base.materialBank[matId] -= 1;
      const added = this.board.addAcquiredItem(matId, "storage");
      return { ok: true, inst: added.item };
    }

    previewSalvage(itemId) {
      const rate = this.base.getEffectiveBonuses().salvageRate;
      return this.recipeManager.previewSalvage(itemId, rate);
    }

    salvageItem(source, uid) {
      if (this.phase !== "base") return { ok: false, reason: "折旧拆解仅可在基地进行" };
      let inst = null;
      if (source === "warehouse") {
        inst = this.base.warehouse.find((x) => x.uid === uid);
      } else if (this.board.containers[source]) {
        inst = this.board.containers[source].find((x) => x.uid === uid);
      }
      if (!inst) return { ok: false, reason: "找不到要拆解的物品" };
      if (source === "bags" && this.board.containers.bags.length <= 1) {
        return { ok: false, reason: "不可拆解最后一个底层包裹" };
      }
      if (source === "bags" && !this.board.grid.isBaseEmpty(uid)) {
        return { ok: false, reason: "包裹内仍有物品，请先移出再拆解" };
      }

      const preview = this.previewSalvage(inst.id);
      if (!preview.ok) return preview;

      if (source === "warehouse") {
        this.base.removeFromWarehouse(uid);
      } else {
        const rem = this.board.removeFromContainer(source, uid);
        if (!rem.ok) return rem;
      }

      this.base.addMaterialsList(preview.yieldIds);
      this.base.stats.totalSalvaged += 1;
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
      this.bus.emit("base:tech_researched", {
        techId,
        name: res.node.name,
        newlyUnlockedRecipes: res.newlyUnlockedRecipes,
        duplicateRefundMaterial: res.duplicateRefundMaterial,
      });
      return res;
    }

    // ==================== 双上下文已知配方合成（基地 / 探索现场） ====================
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
        for (let i = 0; i < count; i++) {
          bankList.push({ uid: `bank_${mid}_${i}`, id: mid });
        }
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
      for (const arr of Object.values(containers)) {
        for (const it of arr) allOwned.push(it);
      }
      return this.recipeManager.getVisibleRecipes(allOwned, {
        showAll: opts && opts.showAll !== undefined ? opts.showAll : true,
      });
    }

    craftRecipe(recipeId, opts) {
      if (this.phase === "battle" || this.phase === "extract_summary" || this.phase === "defeat_summary") {
        return { ok: false, reason: "当前阶段不可合成" };
      }
      if (!this.recipeManager.isUnlocked(recipeId)) {
        return { ok: false, errorCode: "RECIPE_LOCKED", reason: "该配方尚未解锁，需通过探索掉落或基地科技习得" };
      }
      const recipe = this.recipeManager.getRecipe(recipeId);
      if (!recipe) return { ok: false, reason: "未知配方" };

      const containers = this._buildCraftContainers();
      const priority = {
        bank: -2,
        warehouse: -1,
        storage: 0,
        temporary: 1,
        items: 2,
        bags_empty: 3,
        bags: 4,
        relics: 5,
      };
      const res = CraftKit.consumeMaterials(recipe, containers, {
        priority,
        isContainerEmpty: (bag) => this.board.grid.isBaseEmpty(bag.uid),
      });
      if (!res.ok) return res;

      this.board._recordHistory();
      let needRebuild = false;
      let needRelicRebuild = false;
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
        }
      }
      if (needRebuild) this.board.rebuildGrid(true);
      if (needRelicRebuild) this.board.rebuildRelicGrid();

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
      if (healed <= 0) {
        return { ok: false, reason: "该消耗品为战斗专用（如耐力/剧毒药水），请在战斗中快捷服用" };
      }

      this.board.removeFromContainer(source, uid);
      this.bus.emit("raid:field_consumable", { itemId: def.id, name: def.name, healed });
      return { ok: true, healed, hp: this.playerHp, maxHp: this.playerMaxHp };
    }

    // ==================== 搜打撤主循环：出发 → 节点推进 → 战斗/应急撤离 → 结算 ====================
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

      const cap = this.base.getEffectiveBonuses().storageCapacity;
      if (this.board.containers.storage.length > cap) {
        return {
          ok: false,
          errorCode: "POUCH_OVERFLOW",
          reason: `随身储物格超出出征上限（${this.board.containers.storage.length}/${cap}），请先存入基地仓库`,
        };
      }

      this._syncPlayerCaps(true);
      this.base.stats.raidsStarted += 1;
      const zone = this.zonesById.get(targetZoneId);
      this.activeRaid = new RaidEngine({
        zone,
        seed: this.seed,
        raidIndex: this.base.stats.raidsStarted,
        pacing: this.zonesConfig.raidPacing,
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
          reason: `临时区仍有 ${this.board.containers.temporary.length} 件未整理物资，请先收进储物格、放进背包、合成或丢弃`,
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
      const battleSeed = `${this.seed}::r${this.base.stats.raidsStarted}::s${this.activeRaid.totalSteps}`;
      const startStatuses = {};
      if (bonuses.battleStartStrength > 0) startStatuses.strength = bonuses.battleStartStrength;

      this.activeBattle = new RaidBattle({
        bus: this.bus,
        itemsById: this.itemsById,
        zone: this.activeRaid.zone,
        depth: node.depth,
        isBoss: Boolean(node.isBoss),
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
      });
      return { ok: true, node, battle: this.activeBattle.snapshot() };
    }

    resolveCampChoice(choice) {
      if (this.phase !== "explore" || !this.activeRaid) {
        return { ok: false, reason: "当前不在营地节点" };
      }
      const bonuses = this.base.getEffectiveBonuses();
      const res = this.activeRaid.resolveCamp(choice, this.playerMaxHp, bonuses.campHealPct);
      if (!res.ok) return res;
      this.playerHp = Math.min(this.playerMaxHp, this.playerHp + res.heal);
      if (res.items && res.items.length > 0) {
        this.phaseSm.send("enterLoot");
      }
      this.bus.emit("raid:camp_resolved", res);
      return res;
    }

    // 战中快捷服用消耗品（支持双层背包内或随身储物格中的战斗消耗品）
    useBattleConsumable(uid) {
      if (this.phase !== "battle" || !this.activeBattle) {
        return { ok: false, reason: "当前不在战斗中" };
      }
      const inBoard = this.board.containers.items.find((x) => x.uid === uid);
      if (inBoard) {
        return this.activeBattle.useBattleConsumable(uid);
      }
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
      this.bus.emit("battle:consumable_used", { uid, itemId: def.id, name: def.name });
      return { ok: true, itemId: def.id, name: def.name };
    }

    // 战中紧急撤离指令
    emergencyRetreatBattle() {
      if (this.phase !== "battle" || !this.activeBattle || !this.activeRaid) {
        return { ok: false, reason: "当前不在战斗中" };
      }
      const bonuses = this.base.getEffectiveBonuses();
      const res = this.activeBattle.emergencyRetreat(
        bonuses.retreatKeepRatio,
        this.zonesConfig.raidPacing.retreatHpPenaltyPct ?? 0.12
      );
      if (!res.ok) return res;

      this._removeBattleConsumedFromBoard();
      this.playerHp = res.hpRemaining;

      const lostItems = [];
      const dropRng = new RNGKit.RNG(this.seed).fork(`retreat::${this.base.stats.raidsStarted}::${this.activeRaid.totalSteps}`);
      const unequippedPool = [
        ...this.board.containers.storage.map((it) => ({ source: "storage", it })),
        ...this.board.containers.temporary.map((it) => ({ source: "temporary", it })),
      ];
      const dropCount = Math.floor(unequippedPool.length * (1 - bonuses.retreatKeepRatio) + 1e-9);
      const shuffled = dropRng.shuffle(unequippedPool);
      const toDrop = new Set(shuffled.slice(0, dropCount).map((x) => x.it.uid));
      for (const src of ["storage", "temporary"]) {
        const kept = [];
        for (const it of this.board.containers[src]) {
          if (toDrop.has(it.uid)) lostItems.push({ id: it.id, name: this.itemsById[it.id]?.name || it.id });
          else kept.push(it);
        }
        this.board.containers[src] = kept;
      }

      const settled = this._settleExtraction(true, lostItems, res.hpPenalty);
      this.phaseSm.send("emergencyExtract");
      return { ok: true, ...settled };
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

    settleBattleResult() {
      if (this.phase !== "battle" || !this.activeBattle || !this.activeRaid) {
        return { ok: false, reason: "当前不在战斗结算态" };
      }
      const st = this.activeBattle.getStateName();
      if (st !== "victory" && st !== "defeat") {
        return { ok: false, reason: "战斗尚未结束" };
      }
      this._removeBattleConsumedFromBoard();

      if (st === "defeat") {
        const settled = this._settleDefeat();
        this.phaseSm.send("defeat");
        return { ok: true, outcome: "defeat", ...settled };
      }

      const bonuses = this.base.getEffectiveBonuses();
      this.playerHp = Math.max(1, this.activeBattle.engine.player.hp);
      if (bonuses.postBattleHealPct > 0) {
        const heal = Math.max(1, Math.round(this.playerMaxHp * bonuses.postBattleHealPct));
        this.playerHp = Math.min(this.playerMaxHp, this.playerHp + heal);
      }

      const loot = this.activeRaid.resolveBattleVictoryLoot(
        this.recipeManager,
        bonuses,
        this.activeBattle.isBoss
      );
      if (loot.isBoss && this.activeRaid.zone.id === "zone_4") {
        this.base.stats.bossDefeated = true;
      }
      this.activeBattle = null;
      this.phaseSm.send("toLoot");
      return { ok: true, outcome: "victory", loot };
    }

    claimLootItem(index, target) {
      if (this.phase !== "loot" || !this.activeRaid) return { ok: false, reason: "当前不在战利品阶段" };
      if (index < 0 || index >= this.activeRaid.pendingLoot.length) return { ok: false, reason: "无效索引" };
      const [entry] = this.activeRaid.pendingLoot.splice(index, 1);
      let dest = target || "auto";
      let added;
      if (dest === "auto" || dest === "storage") {
        if (this.canStoreInPouch(1)) {
          added = this.board.addAcquiredItem(entry.id, "storage");
          dest = added.container;
        } else {
          added = this.board.addAcquiredItem(entry.id, "temporary");
          dest = added.container;
        }
      } else {
        added = this.board.addAcquiredItem(entry.id, "temporary");
        dest = added.container;
      }
      return { ok: true, dest, inst: added.item };
    }

    claimAllLoot() {
      if (this.phase !== "loot" || !this.activeRaid) return { ok: false, reason: "当前不在战利品阶段" };
      const results = [];
      while (this.activeRaid.pendingLoot.length > 0) {
        results.push(this.claimLootItem(0, "auto"));
      }
      return { ok: true, claimed: results.length, results };
    }

    finishLootAndContinue() {
      if (this.phase !== "loot" || !this.activeRaid) return { ok: false, reason: "当前不在战利品阶段" };
      this.activeRaid.pendingLoot = [];
      this.activeRaid.pendingRecipes = [];
      this.phaseSm.send("backToExplore");
      return { ok: true };
    }

    extractSafely() {
      if ((this.phase !== "explore" && this.phase !== "loot") || !this.activeRaid) {
        return { ok: false, reason: "仅探索或战利品阶段可安全撤离" };
      }
      if (this.phase === "loot" && this.activeRaid.pendingLoot.length > 0) {
        this.claimAllLoot();
      }
      const settled = this._settleExtraction(false, [], 0);
      this.phaseSm.send("extract");
      return { ok: true, ...settled };
    }

    _settleExtraction(isEmergency, lostItems, hpPenalty) {
      const depositedMaterials = {};
      let materialCount = 0;

      const sweepList = (arr) => {
        const keep = [];
        for (const it of arr) {
          const def = this.itemsById[it.id];
          if (def && def.type === "material") {
            this.base.addMaterial(it.id, 1);
            depositedMaterials[it.id] = (depositedMaterials[it.id] || 0) + 1;
            materialCount += 1;
          } else {
            keep.push(it);
          }
        }
        return keep;
      };

      this.board.containers.storage = sweepList(this.board.containers.storage);
      this.board.containers.temporary = sweepList(this.board.containers.temporary);
      const boardMats = this.board.containers.items.filter((it) => this.itemsById[it.id]?.type === "material");
      if (boardMats.length > 0) {
        for (const bm of boardMats) {
          const idx = this.board.containers.items.findIndex((x) => x.uid === bm.uid);
          if (idx !== -1) this.board.containers.items.splice(idx, 1);
          this.base.addMaterial(bm.id, 1);
          depositedMaterials[bm.id] = (depositedMaterials[bm.id] || 0) + 1;
          materialCount += 1;
        }
        this.board.rebuildGrid(false);
      }

      const movedToWarehouse = [];
      for (const it of this.board.containers.temporary) {
        this.base.addToWarehouse(it.id);
        movedToWarehouse.push(it.id);
      }
      this.board.containers.temporary = [];

      if (isEmergency) this.base.stats.raidsEmergencyExtracted += 1;
      else this.base.stats.raidsExtracted += 1;

      if (this.activeRaid.zone.index > this.base.stats.bestZoneIndex) {
        this.base.stats.bestZoneIndex = this.activeRaid.zone.index;
      }
      if (this.activeRaid.summary.maxDepthReached > this.base.stats.bestDepth) {
        this.base.stats.bestDepth = this.activeRaid.summary.maxDepthReached;
      }

      this.tutorialDismissed = true;
      this.lastOutcome = {
        type: isEmergency ? "emergency_extract" : "safe_extract",
        zoneId: this.activeRaid.zone.id,
        zoneName: this.activeRaid.zone.name,
        maxDepth: this.activeRaid.summary.maxDepthReached,
        battlesWon: this.activeRaid.summary.battlesWon,
        bossDefeated: this.activeRaid.summary.bossDefeated,
        depositedMaterials,
        materialCount,
        movedToWarehouse,
        recipesLearned: [...this.activeRaid.summary.recipesLearned],
        lostItems: lostItems || [],
        hpPenalty: hpPenalty || 0,
      };
      this.activeBattle = null;
      this.activeRaid = null;
      this._syncPlayerCaps(true);
      this.bus.emit("raid:extracted", this.lastOutcome);
      return this.lastOutcome;
    }

    _settleDefeat() {
      const wipedCount =
        this.board.containers.items.length +
        this.board.containers.storage.length +
        this.board.containers.temporary.length +
        Math.max(0, this.board.containers.bags.length - 2);

      // 风险区清空：重置画布为开局 5 格小包；已装备遗物栏作为保险区保留；基地材料库/仓库/科技/蓝图 100% 完好
      const savedRelics = this.board.containers.relics.map((r) => ({ ...r }));
      const bonuses = this.base.getEffectiveBonuses();
      this.board = this._createFreshBoard(bonuses);
      this.board.containers.relics = savedRelics;
      this.board.rebuildRelicGrid();

      this.base.stats.raidsFailed += 1;
      const emergencyKit = this.base.ensureAntiSoftlock(this.board);

      this.lastOutcome = {
        type: "defeat",
        zoneId: this.activeRaid ? this.activeRaid.zone.id : this.selectedZoneId,
        zoneName: this.activeRaid ? this.activeRaid.zone.name : "",
        maxDepth: this.activeRaid ? this.activeRaid.summary.maxDepthReached : 1,
        battlesWon: this.activeRaid ? this.activeRaid.summary.battlesWon : 0,
        recipesLearned: this.activeRaid ? [...this.activeRaid.summary.recipesLearned] : [],
        wipedCount,
        emergencyKitGranted: emergencyKit.granted,
        emergencyKitMaterials: emergencyKit.materials || [],
      };
      this.activeBattle = null;
      this.activeRaid = null;
      this._syncPlayerCaps(true);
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
          hint: "开局仅 60 HP 与 5 格拼装小包，没有武器无法在浅层废墟存活！点击右侧「已知配方」合成铁剑。",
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
        headline: "教程 3/3：整备完成！点击「出发探索」进入浅层废墟搜刮原素材与【生命药水】蓝图",
        hint: "首趟切忌贪深，拿到原素材与新配方后随时可点「见好就收·安全撤离」回基地建科技！",
      };
    }

    // ==================== SHA-256 防篡改存档导入/导出 ====================
    serializeSave() {
      return {
        version: 1,
        seed: this.seed,
        selectedZoneId: this.selectedZoneId,
        tutorialDismissed: this.tutorialDismissed,
        boardLayout: this.board.snapshotLayout(),
        boardUidCounter: this.board.uidCounter,
        boardCounters: { ...this.board.counterValues },
        recipeManager: this.recipeManager.serialize(),
        base: this.base.serialize(),
      };
    }

    restoreSave(data) {
      if (!data || data.version !== 1) return { ok: false, reason: "不支持的存档版本" };
      this.initNewProfile(data.seed || this.seed);
      this.selectedZoneId = data.selectedZoneId || "zone_1";
      this.tutorialDismissed = Boolean(data.tutorialDismissed);
      this.recipeManager.restore(data.recipeManager);
      this.base.restore(data.base);
      const bonuses = this.base.getEffectiveBonuses();
      this.board.relicCols = bonuses.relicCols;
      this.board.relicRows = bonuses.relicRows;
      if (data.boardLayout) this.board.restoreLayout(data.boardLayout);
      if (data.boardUidCounter) this.board.uidCounter = data.boardUidCounter;
      if (data.boardCounters) this.board.counterValues = { ...data.boardCounters };
      this._syncPlayerCaps(true);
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

    // ==================== 完整只读快照（供薄 UI 渲染） ====================
    getState() {
      const bonuses = this.base.getEffectiveBonuses();
      const selectedZone = this.zonesById.get(this.selectedZoneId) || this.zonesConfig.zones[0];
      const dropProfile = this.recipeManager.getEffectiveDropProfile(selectedZone, bonuses);
      const canStart = this.board.canStartBattle();

      return {
        phase: this.phase,
        seed: this.seed,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        bonuses,
        dropProfile,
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
        board: {
          cols: this.board.cols,
          rows: this.board.rows,
          activeCells: this.board.getActiveCellCount(),
          occupiedCells: this.board.getOccupiedTopCellCount(),
          trackCount: this.board.tracks.length,
          activeTrackEdges: (this.board.tracks[this.board.ballTrackIndex] || []).length,
          activeTriggers: this.countActiveTrackTriggers(),
          ballTrackIndex: this.board.ballTrackIndex,
          relicCols: this.board.relicCols,
          relicRows: this.board.relicRows,
          relicUsedCells: this.board.getRelicOccupiedCellCount(),
          relicMaxCells: this.board.getRelicCapacity(),
          canUndo: this.board.history.canUndo(),
          canRedo: this.board.history.canRedo(),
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
