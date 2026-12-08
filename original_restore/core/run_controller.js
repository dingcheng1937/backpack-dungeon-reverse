/* ============================================================
 * original_restore/core/run_controller.js —— 原版《背包地牢》单局主循环控制器（零 DOM）
 *
 * 状态流转：
 *   character_select → shop → battle → reward → rest → (event) → next_floor → victory / defeat
 *
 * 完整对齐原版：
 *   - 单角色冒险家深度聚焦（兼容 5 角色全数据表）
 *   - 商店（5 常规 + 3 消耗、刷新递增费 + 幸运骰子免费刷新遗物、锁定商品跨层保留、跳过商店 +30% 战斗金币、下场敌人预览）
 *   - 全 8 种消耗品真实生效 + 支持战斗中随时服用战斗消耗品（如耐力药水、苔药、血瓶）
 *   - 5×3 真实遗物空间网格、开战前强拦截未整理的 temporaryItems
 *   - 1~10 层真实遇敌梯度（普通 1-4、精英 5、普通 6-9、Boss 10 史莱姆王）
 *   - 战利品拾取/回收、休整三选一、4 类代表事件、完整单局战报统计、SHA-256 加密存档导入/导出
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      EventKit: require("../../portable_kit/lib/events.js"),
      RNGKit: require("../../portable_kit/lib/rng.js"),
      SaveKit: require("../../portable_kit/lib/save.js"),
      EffectRegistryKit: require("../../portable_kit/lib/effect_registry.js"),
      InventoryBoard: require("./inventory_board.js").InventoryBoard,
      ShopEngine: require("./shop_engine.js").ShopEngine,
      BattleEngine: require("./battle_engine.js").BattleEngine,
      EventAndRest: require("./event_and_rest.js"),
    };
  } else {
    deps = {
      EventKit: root.EventKit,
      RNGKit: root.RNGKit,
      SaveKit: root.SaveKit,
      EffectRegistryKit: root.EffectRegistryKit,
      InventoryBoard: root.OriginalCore.InventoryBoard,
      ShopEngine: root.OriginalCore.ShopEngine,
      BattleEngine: root.OriginalCore.BattleEngine,
      EventAndRest: root.OriginalCore.EventAndRest,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalCore = root.OriginalCore || {};
  root.OriginalCore.RunController = api.RunController;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const {
    EventKit,
    RNGKit,
    SaveKit,
    EffectRegistryKit,
    InventoryBoard,
    ShopEngine,
    BattleEngine,
    EventAndRest,
  } = deps;

  const EVENT_FLOORS = new Set([3, 7, 9]);

  class RunController {
    constructor(opts) {
      const o = opts || {};
      this.itemsData = o.itemsData;
      this.itemsById = o.itemsData.itemsById;
      this.recipes = o.itemsData.recipes;
      this.charactersData = o.charactersData;
      this.floorsData = o.floorsData;
      this.eventsData = o.eventsData || [];
      this.activeItemIds = o.activeItemIds || Object.keys(this.itemsById);

      this.bus = o.bus || new EventKit.EventBus({ maxLog: 600 });
      this.phaseSm = new EventKit.StateMachine("character_select", {
        character_select: { startRun: "shop" },
        shop: { startBattle: "battle", restart: "character_select" },
        battle: { toReward: "reward", winRun: "victory", loseRun: "defeat", restart: "character_select" },
        reward: { toRest: "rest", winRun: "victory", restart: "character_select" },
        rest: { toEvent: "event", toShop: "shop", restart: "character_select" },
        event: { toShop: "shop", restart: "character_select" },
        victory: { restart: "character_select" },
        defeat: { restart: "character_select" },
      });

      this.bagRegistry = new EffectRegistryKit.BagEffectRegistry();
      this.triggerRegistry = new EffectRegistryKit.TriggerEffectRegistry();
      this.shopEngine = new ShopEngine({
        itemsById: this.itemsById,
        activeItemIds: this.activeItemIds,
        shopConfig: this.floorsData.shop,
      });

      this.seed = String(o.seed || "bbdl-restore-001");
      this.maxFloor = o.maxFloor || this.floorsData.chapterMaxFloor || 10;
      this.restConfig = this.floorsData.rest;

      this.characterId = null;
      this.character = null;
      this.floor = 1;
      this.playerHp = 120;
      this.playerMaxHp = 120;
      this.maxStamina = 50;
      this.staminaRegenRate = 0.15;
      this.baseBallSpeed = 5;
      this.gold = 30;
      this.shopRefreshCount = 0;
      this.shopSlots = [];
      this.skippedShopThisFloor = false;
      this.pendingRewards = [];
      this.pendingRewardGold = 0;
      this.activeEvent = null;
      this.seenEventIds = new Set();
      this.permanentBattleStartStatuses = {};
      this.activeBattle = null;
      this.battleHistory = [];
      this.consumablesUsed = 0;

      const layout = this.floorsData.layout || { gridW: 10, gridH: 8, storageW: 12, storageH: 4, relicW: 5, relicH: 3 };
      this.board = new InventoryBoard({
        itemsById: this.itemsById,
        recipes: this.recipes,
        cols: layout.gridW,
        rows: layout.gridH,
        storageCols: layout.storageW,
        storageRows: layout.storageH,
        relicCols: layout.relicW,
        relicRows: layout.relicH,
        bagRegistry: this.bagRegistry,
      });

      if (o.characterId) {
        this.selectCharacterAndStart(o.characterId, o.seed);
      }
    }

    get phase() { return this.phaseSm.state; }

    getEnabledCharacters() {
      return Object.values(this.charactersData).filter((c) => c.enabled);
    }

    selectCharacterAndStart(characterId, seedOverride) {
      const ch = this.charactersData[characterId];
      if (!ch) return { ok: false, reason: `未知角色: ${characterId}` };
      if (seedOverride) this.seed = String(seedOverride);

      this.characterId = ch.id;
      this.character = ch;
      this.floor = 1;
      this.playerHp = ch.initialHealth;
      this.playerMaxHp = ch.initialMaxHealth;
      this.maxStamina = ch.initialMaxStamina;
      this.staminaRegenRate = ch.initialStaminaRegen;
      this.baseBallSpeed = ch.initialBallSpeed;
      this.gold = ch.initialGold;
      this.shopRefreshCount = 0;
      this.skippedShopThisFloor = false;
      this.pendingRewards = [];
      this.pendingRewardGold = 0;
      this.activeEvent = null;
      this.seenEventIds.clear();
      this.permanentBattleStartStatuses = {};
      this.activeBattle = null;
      this.battleHistory = [];
      this.consumablesUsed = 0;
      this.board.counterValues = {};

      this.board.loadInitialCharacterItems(ch.initialItems);

      if (this.phase !== "character_select") this.phaseSm.send("restart");
      this.phaseSm.send("startRun");
      this._enterShopForCurrentFloor([]);

      this.bus.emit("run:started", {
        characterId: ch.id,
        characterName: ch.name,
        seed: this.seed,
        activeCells: this.board.getActiveCellCount(),
      });
      return { ok: true, character: ch };
    }

    restartToSelect() {
      this.activeBattle = null;
      if (this.phase !== "character_select") this.phaseSm.send("restart");
      return { ok: true };
    }

    getCurrentFloorConfig() {
      return this.floorsData.floors[Math.min(this.floor - 1, this.floorsData.floors.length - 1)];
    }

    getEncounterForFloor(floor) {
      const f = floor || this.floor;
      const category = f === 10 ? "boss" : f === 5 ? "elite" : "normal";
      const all = this.floorsData.encounters || [];
      let pool = all.filter((e) => e.category === category && e.floorRange[0] <= f && e.floorRange[1] >= f);
      if (!pool.length) pool = all.filter((e) => e.category === category);
      if (!pool.length) pool = all;
      const rng = new RNGKit.RNG(this.seed).fork(`encounter::f${f}`);
      return pool[Math.floor(rng.next() * pool.length)];
    }

    _enterShopForCurrentFloor(previousSlots) {
      this.shopRefreshCount = 0;
      this.skippedShopThisFloor = false;
      this.shopSlots = this.shopEngine.rollShop({
        seed: this.seed,
        floor: this.floor,
        refreshCount: 0,
        floorConfig: this.getCurrentFloorConfig(),
        character: this.character,
        ownedRelics: this.board.containers.relics,
        previousSlots: previousSlots || [],
      });
      this.bus.emit("shop:entered", { floor: this.floor, slots: this.shopSlots });
    }

    // ==================== 商店操作 ====================
    toggleLockShopSlot(slotIndex) {
      if (this.phase !== "shop") return { ok: false, reason: "仅商店阶段可锁定商品" };
      const slot = this.shopSlots.find((s) => s.slotIndex === slotIndex);
      if (!slot || slot.sold) return { ok: false, reason: "该槽位无法锁定" };
      slot.locked = !slot.locked;
      this.bus.emit("shop:lock", { slotIndex, locked: slot.locked });
      return { ok: true, locked: slot.locked };
    }

    _rollFreeRefreshChance() {
      let chancePct = 0;
      for (const r of this.board.containers.relics) {
        const def = this.itemsById[r.id];
        for (const eff of (def && def.relicEffects) || []) {
          if (eff && eff.type === "free_refresh_chance") chancePct += Number(eff.value) || 0;
        }
      }
      if (chancePct <= 0) return false;
      const rng = new RNGKit.RNG(this.seed).fork(`free_refresh::f${this.floor}::r${this.shopRefreshCount}`);
      return rng.chance(Math.min(100, chancePct) / 100);
    }

    refreshShop() {
      if (this.phase !== "shop") return { ok: false, reason: "仅商店阶段可刷新" };
      const baseCost = this.shopEngine.getRefreshCost(this.shopRefreshCount, this.character);
      const isFree = this._rollFreeRefreshChance();
      const cost = isFree ? 0 : baseCost;
      if (this.gold < cost) return { ok: false, reason: `金币不足（需 ${cost}G，现 ${this.gold}G）` };
      this.gold -= cost;
      this.shopRefreshCount += 1;
      this.shopSlots = this.shopEngine.rollShop({
        seed: this.seed,
        floor: this.floor,
        refreshCount: this.shopRefreshCount,
        floorConfig: this.getCurrentFloorConfig(),
        character: this.character,
        ownedRelics: this.board.containers.relics,
        previousSlots: this.shopSlots,
      });
      this.bus.emit("shop:refresh", { cost, freeTriggered: isFree, gold: this.gold, slots: this.shopSlots });
      return { ok: true, cost, freeTriggered: isFree, slots: this.shopSlots };
    }

    buyShopSlot(slotIndex, dest) {
      if (this.phase !== "shop") return { ok: false, reason: "仅商店阶段可购买" };
      const slot = this.shopSlots.find((s) => s.slotIndex === slotIndex);
      if (!slot || slot.sold) return { ok: false, reason: "该商品已售出" };
      if (this.gold < slot.price) return { ok: false, reason: `金币不足（需 ${slot.price}G，现 ${this.gold}G）` };
      this.gold -= slot.price;
      slot.sold = true;
      slot.locked = false;
      const added = this.board.addAcquiredItem(slot.id, dest || "temporary");
      this.bus.emit("shop:buy", { item: added.item, container: added.container, price: slot.price, gold: this.gold });
      return { ok: true, item: added.item, container: added.container, relicGridFull: added.relicGridFull };
    }

    // 获取当前战斗中可即时使用的消耗品清单（来自储物格与画布）
    getUsableBattleConsumables() {
      if (this.phase !== "battle" || !this.activeBattle || this.activeBattle.state !== "running") return [];
      const out = [];
      for (const src of ["storage", "items"]) {
        for (const inst of this.board.containers[src]) {
          const def = this.itemsById[inst.id];
          if (!def || def.type !== "consumable" || !Array.isArray(def.consumableEffects)) continue;
          if (def.consumableUsage === "non_battle") continue;
          out.push({ source: src, uid: inst.uid, id: inst.id, def });
        }
      }
      return out;
    }

    // 使用原版消耗品（完整支持全部 8 种 consumableEffects 与战中服用）
    useConsumable(source, uid) {
      if (this.phase !== "shop" && this.phase !== "battle") {
        return { ok: false, reason: "仅商店整备或战斗阶段可使用消耗品" };
      }
      if (this.phase === "battle" && (!this.activeBattle || (this.activeBattle.state !== "running" && this.activeBattle.state !== "paused"))) {
        return { ok: false, reason: "战斗已结束，无法使用消耗品" };
      }
      const arr = this.board.containers[source];
      if (!arr) return { ok: false, reason: "未知容器" };
      const idx = arr.findIndex((x) => x.uid === uid);
      if (idx < 0) return { ok: false, reason: "找不到该消耗品" };
      const inst = arr[idx];
      const def = this.itemsById[inst.id];
      if (!def || def.type !== "consumable" || !Array.isArray(def.consumableEffects)) {
        return { ok: false, reason: "该物品不是可主动服用的消耗品" };
      }
      if (this.phase === "battle" && def.consumableUsage === "non_battle") {
        return { ok: false, reason: `【${def.name}】仅限非战斗备战阶段使用` };
      }
      if (this.phase === "shop" && def.consumableUsage === "battle") {
        return { ok: false, reason: `【${def.name}】仅限战斗中使用` };
      }

      const notes = [];
      for (const ef of def.consumableEffects) {
        if (ef.type === "heal") {
          const maxHp = this.activeBattle ? this.activeBattle.player.maxHp : this.playerMaxHp;
          const amt = ef.isPercent ? Math.max(1, Math.round((maxHp * Number(ef.value || 10)) / 100)) : Number(ef.value || 10);
          if (this.activeBattle) {
            const actual = this.activeBattle._healPlayer(amt, def.name, inst.uid, def);
            notes.push(`回复 ${actual} HP`);
          } else {
            const before = this.playerHp;
            this.playerHp = Math.min(this.playerMaxHp, this.playerHp + amt);
            notes.push(`回复 ${this.playerHp - before} HP`);
          }
        } else if (ef.type === "increase_max_hp") {
          const val = Number(ef.value || 5);
          this.playerMaxHp += val;
          this.playerHp = Math.min(this.playerMaxHp, this.playerHp + val);
          if (this.activeBattle) {
            this.activeBattle.player.maxHp += val;
            this.activeBattle.player.hp = Math.min(this.activeBattle.player.maxHp, this.activeBattle.player.hp + val);
          }
          notes.push(`最大生命 +${val}`);
        } else if (ef.type === "increase_max_stamina") {
          const val = Number(ef.value || 5);
          this.maxStamina += val;
          if (this.activeBattle) {
            this.activeBattle.player.maxStamina += val;
            this.activeBattle.player.stamina = Math.min(this.activeBattle.player.maxStamina, this.activeBattle.player.stamina + val);
          }
          notes.push(`最大耐力 +${val}`);
        } else if (ef.type === "add_gold") {
          const val = Number(ef.value || 10);
          this.gold += val;
          notes.push(`获得 +${val}G`);
        } else if (ef.type === "add_permanent_battle_start_status" && ef.statusType) {
          const st = ef.statusType;
          const val = Number(ef.statusStacks || ef.value || 1);
          this.permanentBattleStartStatuses[st] = (this.permanentBattleStartStatuses[st] || 0) + val;
          notes.push(`每战开局永久 +${val} ${st}`);
        } else if (ef.type === "add_player_status" && ef.statusType) {
          const val = Number(ef.statusStacks || ef.value || 1);
          if (this.activeBattle) {
            if (def.consumableUseTarget === "all" || def.consumableUseTarget === "enemy") {
              if (def.consumableUseTarget === "all") {
                for (const en of this.activeBattle.getAliveEnemies()) {
                  this.activeBattle._applyStatusToEnemy(en, ef.statusType, val, def.name);
                }
                notes.push(`对全体敌人施加 ${val} 层 ${ef.statusType}`);
              } else {
                this.activeBattle._applyStatusToEnemy(this.activeBattle.getPrimaryEnemy(), ef.statusType, val, def.name);
                notes.push(`对敌施加 ${val} 层 ${ef.statusType}`);
              }
            } else {
              this.activeBattle._addPlayerStatus(ef.statusType, val, def.name, inst.uid, def);
              notes.push(`获得 ${val} 层 ${ef.statusType}`);
            }
          }
        } else if (ef.type === "remove_random_negative_status") {
          if (this.activeBattle) {
            const removed = this.activeBattle.removeRandomNegativeStatus();
            notes.push(removed ? `移除负面状态 ${removed}` : "当前无负面状态");
          }
        } else if (ef.type === "remove_specific_status" && ef.statusType) {
          if (this.activeBattle) {
            const cnt = this.activeBattle.removeSpecificStatus(ef.statusType);
            notes.push(cnt > 0 ? `清除 ${ef.statusType}` : `未持有 ${ef.statusType}`);
          }
        } else if (ef.type === "clear_negative_status") {
          if (this.activeBattle) {
            const cleared = this.activeBattle.clearNegativeStatuses();
            notes.push(cleared.length ? `清除 ${cleared.length} 项负面状态` : "当前无负面状态");
          }
        } else if (ef.type === "clear_item_statuses") {
          if (this.activeBattle) {
            const cnt = this.activeBattle.clearAllItemStatuses();
            notes.push(cnt > 0 ? `解除 ${cnt} 件物品异常状态` : "物品均正常");
          }
        }
      }

      arr.splice(idx, 1);
      if (source === "items") this.board.rebuildGrid(false);
      this.consumablesUsed += 1;
      this.bus.emit("consumable:used", { name: def.name, notes, inBattle: this.phase === "battle" });
      return { ok: true, name: def.name, notes };
    }

    sellItem(source, uid) {
      if (this.phase !== "shop" && this.phase !== "reward") {
        return { ok: false, reason: "仅商店或领奖阶段可出售物品" };
      }
      const res = this.board.removeFromContainer(source, uid);
      if (!res.ok) return res;
      const gain = this.shopEngine.getSellValue(res.item.id);
      this.gold += gain;
      this.bus.emit("shop:sell", { item: res.item, gain, gold: this.gold });
      return { ok: true, gain, item: res.item };
    }

    // ==================== 进入战斗 / 跳过商店 ====================
    startBattle(opts) {
      if (this.phase !== "shop") return { ok: false, reason: "仅商店备战阶段可进入战斗" };
      const chk = this.board.canStartBattle();
      if (!chk.ok) return chk;

      const skipBonus = Boolean(opts && opts.skipShop && this.shopRefreshCount === 0 && this.shopSlots.every((s) => !s.sold));
      this.skippedShopThisFloor = skipBonus;

      const encounter = this.getEncounterForFloor(this.floor);
      const battle = new BattleEngine({
        bus: this.bus,
        itemsById: this.itemsById,
        floor: this.floor,
        encounter,
        seed: this.seed,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        maxStamina: this.maxStamina,
        staminaRegenRate: this.staminaRegenRate,
        baseBallSpeed: this.baseBallSpeed,
        minLoopTime: (this.floorsData.battle && this.floorsData.battle.minLoopTimeSeconds) || 2.0,
        bags: this.board.containers.bags,
        items: this.board.containers.items,
        relics: this.board.containers.relics,
        unlockedGridCells: this.board.unlockedGridCells,
        ballTrackIndex: this.board.ballTrackIndex,
        ballEdgeIndex: this.board.ballEdgeIndex,
        bagRegistry: this.bagRegistry,
        triggerRegistry: this.triggerRegistry,
        counterValues: this.board.counterValues,
        permanentBattleStartStatuses: this.permanentBattleStartStatuses,
      });

      const startRes = battle.start();
      if (!startRes.ok) return startRes;
      this.activeBattle = battle;
      this.phaseSm.send("startBattle");
      return { ok: true, battle, encounter, skippedShopBonus: skipBonus };
    }

    stepBattle(dt) {
      if (this.phase !== "battle" || !this.activeBattle) return null;
      return this.activeBattle.step(dt);
    }

    settleBattleResult() {
      if (this.phase !== "battle" || !this.activeBattle) return { ok: false, reason: "无待结算战斗" };
      const b = this.activeBattle;
      if (b.state !== "victory" && b.state !== "defeat") return { ok: false, reason: "战斗尚未结束" };

      const floorCfg = this.getCurrentFloorConfig();
      this.battleHistory.push({
        floor: this.floor,
        category: b.encounter ? b.encounter.category : "normal",
        encounter: b.encounter ? b.encounter.name : "",
        victory: b.state === "victory",
        hpAfter: b.player.hp,
        maxHpAfter: b.player.maxHp,
        stats: { ...b.stats },
      });

      for (const uid of b.consumedUids) {
        const idx = this.board.containers.items.findIndex((it) => it.uid === uid);
        if (idx >= 0) this.board.containers.items.splice(idx, 1);
      }
      if (b.consumedUids.size > 0) this.board.rebuildGrid(false);

      this.activeBattle = null;

      if (b.state === "defeat") {
        this.playerHp = 0;
        this.phaseSm.send("loseRun");
        this.bus.emit("run:end", { victory: false, floor: this.floor, history: this.battleHistory });
        return { ok: true, phase: "defeat" };
      }

      if (b.maxHpGainedInBattle > 0) this.playerMaxHp += b.maxHpGainedInBattle;
      this.playerHp = Math.max(1, Math.min(this.playerMaxHp, b.player.hp));
      const baseGold = (floorCfg && floorCfg.baseGoldReward) || 30;
      const skipMult = this.skippedShopThisFloor ? 1 + ((this.floorsData.shop && this.floorsData.shop.skipShopGoldBonusRate) || 0.3) : 1;
      const rewardGold = Math.round(baseGold * skipMult) + (b.goldGainedInBattle || 0);
      this.gold += rewardGold;
      this.pendingRewardGold = rewardGold;

      if (this.floor >= this.maxFloor) {
        this.phaseSm.send("winRun");
        this.bus.emit("run:end", { victory: true, floor: this.floor, gold: this.gold, history: this.battleHistory });
        return { ok: true, phase: "victory", rewardGold };
      }

      this.pendingRewards = this.shopEngine.rollBattleRewards({
        seed: this.seed,
        floor: this.floor,
        floorConfig: floorCfg,
        character: this.character,
        ownedRelics: this.board.containers.relics,
        count: 3,
      });
      this.phaseSm.send("toReward");
      this.bus.emit("reward:ready", { floor: this.floor, rewardGold, rewards: this.pendingRewards });
      return { ok: true, phase: "reward", rewardGold, rewards: this.pendingRewards };
    }

    // ==================== 战利品领取 / 回收 ====================
    claimRewardItem(rewardIndex, dest) {
      if (this.phase !== "reward") return { ok: false, reason: "当前不在战利品阶段" };
      const r = this.pendingRewards.find((x) => x.rewardIndex === rewardIndex);
      if (!r || r.claimed || r.recycled) return { ok: false, reason: "该战利品已处理" };
      r.claimed = true;
      const added = this.board.addAcquiredItem(r.id, dest || "storage");
      this.bus.emit("reward:claimed", { item: added.item, container: added.container });
      return { ok: true, item: added.item, container: added.container, relicGridFull: added.relicGridFull };
    }

    recycleRewardItem(rewardIndex) {
      if (this.phase !== "reward") return { ok: false, reason: "当前不在战利品阶段" };
      const r = this.pendingRewards.find((x) => x.rewardIndex === rewardIndex);
      if (!r || r.claimed || r.recycled) return { ok: false, reason: "该战利品已处理" };
      r.recycled = true;
      const gain = this.shopEngine.getSellValue(r.id);
      this.gold += gain;
      this.bus.emit("reward:recycled", { id: r.id, gain, gold: this.gold });
      return { ok: true, gain };
    }

    finishRewardStage() {
      if (this.phase !== "reward") return { ok: false, reason: "当前不在战利品阶段" };
      this.pendingRewards = [];
      this.phaseSm.send("toRest");
      return { ok: true, phase: "rest", restOptions: EventAndRest.getRestOptions(this.restConfig, this.playerMaxHp) };
    }

    // ==================== 休整与事件 ====================
    getRestOptions() {
      return EventAndRest.getRestOptions(this.restConfig, this.playerMaxHp);
    }

    chooseRest(choiceId) {
      if (this.phase !== "rest") return { ok: false, reason: "当前不在休整阶段" };
      const res = EventAndRest.applyRestChoice(choiceId, this);
      if (!res.ok) return res;
      this.bus.emit("rest:done", res);

      const nextFloor = this.floor + 1;
      if (EVENT_FLOORS.has(nextFloor)) {
        const ev = EventAndRest.pickEventForFloor(this.eventsData, this.seed, nextFloor, this.seenEventIds);
        if (ev) {
          this.activeEvent = ev;
          this.seenEventIds.add(ev.id);
          this.phaseSm.send("toEvent");
          this.bus.emit("event:started", { floor: nextFloor, event: ev });
          return { ok: true, nextPhase: "event", event: ev, detail: res.detail };
        }
      }

      return this._advanceToNextFloorShop(res.detail);
    }

    chooseEventOption(optionId) {
      if (this.phase !== "event" || !this.activeEvent) return { ok: false, reason: "当前没有进行中的事件" };
      const res = EventAndRest.resolveEventOption(this.activeEvent, optionId, this);
      if (!res.ok) return res;
      const evName = this.activeEvent.name;
      this.activeEvent = null;
      this.bus.emit("event:resolved", { eventName: evName, optionId, logs: res.logs });
      return this._advanceToNextFloorShop(res.logs.join("；"));
    }

    _advanceToNextFloorShop(note) {
      const prevSlots = this.shopSlots;
      this.floor += 1;
      this.phaseSm.send("toShop");
      this._enterShopForCurrentFloor(prevSlots);
      return { ok: true, nextPhase: "shop", floor: this.floor, note };
    }

    getRunSummary() {
      const sum = {
        floorsCleared: this.battleHistory.filter((h) => h.victory).length,
        totalBattles: this.battleHistory.length,
        totalDamage: 0,
        physicalDamage: 0,
        magicDamage: 0,
        dotDamage: 0,
        damageTaken: 0,
        totalHeal: 0,
        totalArmorGained: 0,
        triggers: 0,
        crits: 0,
        enemiesKilled: 0,
        duration: 0,
        consumablesUsed: this.consumablesUsed,
      };
      for (const h of this.battleHistory) {
        const s = h.stats || {};
        sum.totalDamage += s.totalDamage || 0;
        sum.physicalDamage += s.physicalDamage || 0;
        sum.magicDamage += s.magicDamage || 0;
        sum.dotDamage += s.dotDamage || 0;
        sum.damageTaken += s.damageTaken || 0;
        sum.totalHeal += s.totalHeal || 0;
        sum.totalArmorGained += s.totalArmorGained || 0;
        sum.triggers += s.triggers || 0;
        sum.crits += s.crits || 0;
        sum.enemiesKilled += s.enemiesKilled || 0;
        sum.duration += s.duration || 0;
      }
      sum.duration = +sum.duration.toFixed(1);
      return sum;
    }

    // ==================== 存档序列化与 SHA-256 封包 ====================
    serializeState() {
      return {
        version: "1.1.0-original-restore",
        seed: this.seed,
        characterId: this.characterId,
        floor: this.floor,
        maxFloor: this.maxFloor,
        phase: this.phase,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        maxStamina: this.maxStamina,
        staminaRegenRate: this.staminaRegenRate,
        baseBallSpeed: this.baseBallSpeed,
        gold: this.gold,
        shopRefreshCount: this.shopRefreshCount,
        shopSlots: this.shopSlots.map((s) => ({ ...s })),
        seenEventIds: [...this.seenEventIds],
        permanentBattleStartStatuses: { ...this.permanentBattleStartStatuses },
        unlockedGridCells: [...this.board.unlockedGridCells],
        containers: this.board.snapshotLayout().containers,
        ballTrackIndex: this.board.ballTrackIndex,
        ballEdgeIndex: this.board.ballEdgeIndex,
        counterValues: { ...this.board.counterValues },
        uidCounter: this.board.uidCounter,
        consumablesUsed: this.consumablesUsed,
        battleHistory: this.battleHistory.map((h) => ({ ...h })),
      };
    }

    loadSerializedState(data) {
      if (!data || !data.characterId || !this.charactersData[data.characterId]) {
        return { ok: false, reason: "存档角色信息无效" };
      }
      this.seed = String(data.seed || this.seed);
      this.characterId = data.characterId;
      this.character = this.charactersData[data.characterId];
      this.floor = data.floor || 1;
      this.maxFloor = data.maxFloor || this.maxFloor;
      this.playerHp = data.playerHp;
      this.playerMaxHp = data.playerMaxHp;
      this.maxStamina = data.maxStamina;
      this.staminaRegenRate = data.staminaRegenRate;
      this.baseBallSpeed = data.baseBallSpeed;
      this.gold = data.gold;
      this.shopRefreshCount = data.shopRefreshCount || 0;
      this.shopSlots = (data.shopSlots || []).map((s) => ({ ...s }));
      this.seenEventIds = new Set(data.seenEventIds || []);
      this.permanentBattleStartStatuses = Object.assign({}, data.permanentBattleStartStatuses || {});
      this.board.unlockedGridCells = data.unlockedGridCells || this.board._buildFullUnlockedKeys();
      this.board.uidCounter = data.uidCounter || 200;
      this.board.counterValues = Object.assign({}, data.counterValues || {});
      this.board.restoreLayout({
        containers: data.containers,
        ballTrackIndex: data.ballTrackIndex || 0,
        ballEdgeIndex: data.ballEdgeIndex || 0,
      });
      this.consumablesUsed = data.consumablesUsed || 0;
      this.battleHistory = (data.battleHistory || []).map((h) => ({ ...h }));
      this.activeBattle = null;
      this.phaseSm.state = data.phase === "battle" ? "shop" : (data.phase || "shop");
      this.bus.emit("save:loaded", { floor: this.floor, gold: this.gold });
      return { ok: true };
    }

    async exportSavePacket(adapter) {
      const codec = new SaveKit.SaveCodec(adapter || SaveKit.browserAdapter);
      return codec.pack(this.serializeState());
    }

    async importSavePacket(packet, adapter) {
      const codec = new SaveKit.SaveCodec(adapter || SaveKit.browserAdapter);
      const res = await codec.unpack(packet);
      if (!res.ok) return res;
      return this.loadSerializedState(res.data);
    }

    getState() {
      const floorCfg = this.getCurrentFloorConfig();
      const nextEncounter = this.character ? this.getEncounterForFloor(this.floor) : null;
      const buffPreview = this.board.getBuffTopologyPreview();
      return {
        phase: this.phase,
        seed: this.seed,
        floor: this.floor,
        maxFloor: this.maxFloor,
        floorName: floorCfg ? floorCfg.name : `第 ${this.floor} 层`,
        character: this.character,
        characters: this.getEnabledCharacters(),
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        maxStamina: this.maxStamina,
        gold: this.gold,
        refreshCost: this.shopEngine.getRefreshCost(this.shopRefreshCount, this.character),
        canSkipShop: this.phase === "shop" && this.shopRefreshCount === 0 && this.shopSlots.every((s) => !s.sold),
        shopSlots: this.shopSlots,
        pendingRewards: this.pendingRewards,
        pendingRewardGold: this.pendingRewardGold,
        restOptions: this.phase === "rest" ? this.getRestOptions() : [],
        activeEvent: this.activeEvent,
        nextEncounter,
        usableBattleConsumables: this.getUsableBattleConsumables(),
        board: {
          cols: this.board.cols,
          rows: this.board.rows,
          relicCols: this.board.relicCols,
          relicRows: this.board.relicRows,
          relicOccupiedCells: this.board.getRelicOccupiedCellCount(),
          relicCapacity: this.board.getRelicCapacity(),
          activeCells: this.board.getActiveCellCount(),
          occupiedCells: this.board.getOccupiedTopCellCount(),
          containers: this.board.containers,
          tracks: this.board.tracks,
          ballTrackIndex: this.board.ballTrackIndex,
          ballEdgeIndex: this.board.ballEdgeIndex,
          canUndo: this.board.history.canUndo(),
          canRedo: this.board.history.canRedo(),
          craftActive: this.board.craftTx.isActive,
          craftRecipe: this.board.craftTx.isActive ? this.board.craftTx.pending.recipe : null,
          buffPreview,
          canStartBattle: this.board.canStartBattle(),
        },
        recipes: this.board.getAvailableRecipes(),
        battle: this.activeBattle ? this.activeBattle.snapshot() : null,
        battleHistory: this.battleHistory,
        runSummary: this.getRunSummary(),
      };
    }
  }

  return { RunController };
});
