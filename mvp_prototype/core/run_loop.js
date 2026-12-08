/* ============================================================
 * mvp_prototype/core/run_loop.js —— MVP 核心“自动探索—判断回城—据点提升”控制器（零 DOM）
 *
 * 严格区分两大空间：
 *   - 据点安全区：stash（仓库）、metaState.credits（已入账信用）、metaState.facilityLevels（永久设施）
 *                 —— 无论出征胜败 100% 安全保留！
 *   - 出征风险区：backpack（带出门的装备）、expeditionBag（本次未入库战利品）、
 *                 pendingLoot（战后待收战利品）、expeditionCredits（待带回信用）
 *                 —— 安全回城全部入库+入账+免费满血；战败则风险区全损，回据点无武器时补发 T1 防软锁。
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      RNG: require("./rng.js").RNG,
      EventBus: require("./events.js").EventBus,
      createDefaultHooks: require("./rules_hooks.js").createDefaultHooks,
      BackpackGrid: require("./backpack.js").BackpackGrid,
      createItemInstance: require("./backpack.js").createItemInstance,
      Crafting: require("./crafting.js"),
      CombatSession: require("./combat.js").CombatSession,
    };
  } else {
    deps = {
      RNG: root.MvpCore.RNG,
      EventBus: root.MvpCore.EventBus,
      createDefaultHooks: root.MvpCore.createDefaultHooks,
      BackpackGrid: root.MvpCore.BackpackGrid,
      createItemInstance: root.MvpCore.createItemInstance,
      Crafting: root.MvpCore.Crafting,
      CombatSession: root.MvpCore.CombatSession,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpCore = root.MvpCore || {};
  root.MvpCore.GameController = api.GameController;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const {
    RNG,
    EventBus,
    createDefaultHooks,
    BackpackGrid,
    createItemInstance,
    Crafting,
    CombatSession,
  } = deps;

  class GameController {
    constructor(opts) {
      const o = opts || {};
      this.config = o.config;
      this.itemsById = o.itemsById;
      this.recipes = o.recipes;
      this.facilities = o.facilities || [];
      this.facilitiesById = o.facilitiesById || {};
      this.exchangeOffers = o.exchangeOffers || [];
      this.skillsList = o.skillsList;
      this.skillsById = o.skillsById;
      this.enemiesById = o.enemiesById;
      this.encounterPools = o.encounterPools || null;
      this.encounters = o.encounters || [];
      this.encounterScaling = o.encounterScaling || { hpPerDepth: 0.14, damagePerDepth: 0.08 };

      this.hooks = createDefaultHooks(o.hooks);
      this.bus = o.bus || new EventBus({ maxHistory: 500 });

      this.baseSeed = String(o.seed || this.config.defaultSeed || "mvp-core-001");
      this.uidCounter = 0;

      // 据点永久安全区
      this.metaState = {
        credits: (this.config.starterLoadout && this.config.starterLoadout.credits) || 15,
        facilityLevels: {},
      };
      for (const f of this.facilities) {
        this.metaState.facilityLevels[f.id] = 0;
      }

      // 跨趟统计
      this.metaStats = {
        runsStarted: 0,
        expeditionsStarted: 0,
        totalWins: 0,
        totalDefeats: 0,
        totalExtracts: 0,
        bestDepthCleared: 0,
        bestDepthReturned: 0,
        totalCrafts: 0,
        totalUpgrades: 0,
        totalFacilityUpgrades: 0,
        totalDamageDealt: 0,
        totalWeaponsBroken: 0,
      };

      this.autoSlowEnabled = Boolean(
        !this.config.combatPacing || this.config.combatPacing.autoSlowOnInterruptible !== false
      );

      // 状态流转："prep"（据点整备）→ "explore"（自动探索）→ "battle" → "reward" → explore 或回城 / "defeat"
      this.phase = "prep";
      this.depth = 1;
      this.wave = 1;
      this.exploreProgress = 0;
      this.exploreSteps = 0;
      this.exploreLog = [];

      // 出征风险区（仅安全回城才入据点安全区；战败全损）
      this.expeditionBag = [];
      this.expeditionCredits = 0;
      this.pendingLoot = [];
      this.pendingRewardCredits = 0;

      // 据点安全仓库（战败 100% 保留）
      this.stash = [];

      this.encounterOverrideId = null;
      this.playerMaxHp = this.config.player.maxHp;
      this.playerHp = this.playerMaxHp;
      this.prepHands = { left: null, right: null };
      this.battle = null;
      this.battleStartSnapshot = null;
      this.lastRunSummary = null;
      this.runStats = this._emptyRunStats();

      this.backpack = new BackpackGrid({
        cols: this.config.backpack.cols,
        rows: this.config.backpack.rows,
        itemsById: this.itemsById,
        hooks: this.hooks,
      });

      this.startNewRun({ keepMeta: false });
    }

    _nextUid(prefix) {
      this.uidCounter += 1;
      return `${prefix || "it"}_${this.uidCounter}`;
    }

    _emptyRunStats() {
      return {
        battlesWon: 0,
        wavesCleared: 0,
        craftsDone: 0,
        upgradesDone: 0,
        damageDealt: 0,
        shieldBroken: 0,
        consumablesUsed: 0,
        instantUses: 0,
        weaponsBroken: 0,
        interrupts: 0,
        creditsEarned: 0,
      };
    }

    // ==================== 局外设施永久加成聚合 ====================
    getMetaBonuses() {
      const agg = {
        windupReducePct: 0,
        recoveryReducePct: 0,
        craftDurabilityBonus: 0,
        craftChargesBonus: 0,
        extraRows: 0,
        maxHpBonus: 0,
        waveHealBonus: 0,
      };

      for (const f of this.facilities) {
        const lv = this.metaState.facilityLevels[f.id] || 0;
        if (lv <= 0) continue;
        const lvSpec = f.levels.find((l) => l.level === lv);
        if (!lvSpec || !lvSpec.bonuses) continue;
        const b = lvSpec.bonuses;
        if (b.windupReducePct) agg.windupReducePct += b.windupReducePct;
        if (b.recoveryReducePct) agg.recoveryReducePct += b.recoveryReducePct;
        if (b.craftDurabilityBonus) agg.craftDurabilityBonus += b.craftDurabilityBonus;
        if (b.craftChargesBonus) agg.craftChargesBonus += b.craftChargesBonus;
        if (b.extraRows) agg.extraRows += b.extraRows;
        if (b.maxHpBonus) agg.maxHpBonus += b.maxHpBonus;
        if (b.waveHealBonus) agg.waveHealBonus += b.waveHealBonus;
      }
      return agg;
    }

    // ==================== 完整新档初始化 / 战败安全返城 ====================
    startNewRun(opts) {
      const o = opts || {};
      if (o.seed) this.baseSeed = String(o.seed);

      if (!o.keepMeta) {
        this.metaState.credits = (this.config.starterLoadout && this.config.starterLoadout.credits) || 15;
        for (const f of this.facilities) {
          this.metaState.facilityLevels[f.id] = 0;
        }
        this.stash = [];
      }

      this.metaStats.runsStarted += 1;
      const bonuses = this.getMetaBonuses();
      this.rng = new RNG(`${this.baseSeed}::run${this.metaStats.runsStarted}`);
      this.exploreRng = this.rng.fork("explore");
      this.lootRng = this.rng.fork("loot");

      this.phase = "prep";
      this.depth = 1;
      this.wave = 1;
      this.exploreProgress = 0;
      this.exploreSteps = 0;
      this.exploreLog = [];
      this.expeditionBag = [];
      this.expeditionCredits = 0;
      this.pendingLoot = [];
      this.pendingRewardCredits = 0;
      this.encounterOverrideId = null;

      this.playerMaxHp = this.config.player.maxHp + (bonuses.maxHpBonus || 0);
      this.playerHp = this.playerMaxHp;
      this.prepHands = { left: null, right: null };
      this.battle = null;
      this.battleStartSnapshot = null;
      this.lastRunSummary = null;
      this.runStats = this._emptyRunStats();

      const rows = this.config.backpack.rows + (bonuses.extraRows || 0);
      this.backpack = new BackpackGrid({
        cols: this.config.backpack.cols,
        rows,
        itemsById: this.itemsById,
        hooks: this.hooks,
      });

      const starter = this.config.starterLoadout || { backpack: [], stash: [] };
      for (const entry of starter.backpack || []) {
        const def = this.itemsById[entry.itemId];
        if (!def) continue;
        const inst = createItemInstance(def, this._nextUid("bp"));
        this.backpack.place(inst, entry.x, entry.y, entry.rot || 0);
        if (entry.slotHand === "left" || entry.slotHand === "right") {
          this.prepHands[entry.slotHand] = inst.uid;
        }
      }
      if (!o.keepMeta) {
        for (const itemId of starter.stash || []) {
          const def = this.itemsById[itemId];
          if (!def) continue;
          this.stash.push(createItemInstance(def, this._nextUid("st")));
        }
      }

      this.bus.emit("run_started", {
        runNumber: this.metaStats.runsStarted,
        seed: this.baseSeed,
        credits: this.metaState.credits,
      });
    }

    // 战败后回到安全据点：保留仓库、已入账信用与设施；若无武器自动补发免费 T1 应急装防软锁
    returnToTownAfterDefeat() {
      const bonuses = this.getMetaBonuses();
      this.playerMaxHp = this.config.player.maxHp + (bonuses.maxHpBonus || 0);
      this.playerHp = this.playerMaxHp;
      this.phase = "prep";
      this.depth = 1;
      this.wave = 1;
      this.exploreProgress = 0;
      this.exploreSteps = 0;
      this.battle = null;
      this.lastRunSummary = null;

      let issuedEmergencyKit = false;
      const stashHasWeapon = this.stash.some((it) => it.type === "weapon" && !it.broken);
      if (!this.backpack.hasUsableWeapon() && !stashHasWeapon) {
        const kit = this.config.emergencyStarterKit || [];
        for (const entry of kit) {
          const def = this.itemsById[entry.itemId];
          if (!def) continue;
          const inst = createItemInstance(def, this._nextUid("emg"));
          const fit = this.backpack.findFirstFit(inst, 0);
          if (fit) {
            this.backpack.place(inst, fit.x, fit.y, fit.rot);
            if (entry.slotHand && !this.prepHands[entry.slotHand]) {
              this.prepHands[entry.slotHand] = inst.uid;
            }
          } else {
            this.stash.push(inst);
          }
        }
        issuedEmergencyKit = true;
      }

      this.bus.emit("returned_after_defeat", {
        issuedEmergencyKit,
        stashCount: this.stash.length,
        credits: this.metaState.credits,
      });
      return { ok: true, issuedEmergencyKit, stashCount: this.stash.length };
    }

    // 兼容别名
    restartAfterRunEnd() {
      return this.returnToTownAfterDefeat();
    }
    restartAfterDefeat() {
      return this.returnToTownAfterDefeat();
    }

    // ==================== 整备期：背包整理 / 预装左右手 / 仓库出售 ====================
    setPrepHand(handSide, itemUid) {
      if (this.phase !== "prep") return { ok: false, reason: "仅据点整备阶段可预装手槽" };
      if (handSide !== "left" && handSide !== "right") return { ok: false, reason: "无效手槽" };
      if (!itemUid) {
        this.prepHands[handSide] = null;
        return { ok: true };
      }
      const inst = this.backpack.getByUid(itemUid);
      if (!inst) return { ok: false, reason: "请先将装备放入背包网格后再装入手槽" };
      const def = this.itemsById[inst.itemId];
      if (!def || !def.autoRepeatInHand) {
        return { ok: false, reason: `【${def ? def.name : itemUid}】不是常驻装备，请在战斗中拖入手槽或瞬发使用` };
      }
      if (inst.broken) return { ok: false, reason: `【${def.name}】耐久归零已损坏，请先维修` };
      const other = handSide === "left" ? "right" : "left";
      if (this.prepHands[other] === itemUid) this.prepHands[other] = null;
      this.prepHands[handSide] = itemUid;
      this.bus.emit("prep_hand_set", { handSide, uid: itemUid, name: def.name });
      return { ok: true, handSide, name: def.name };
    }

    placeFromStash(stashUid, x, y, rot) {
      if (this.phase !== "prep") return { ok: false, reason: "仅据点整备阶段可从仓库取物" };
      const idx = this.stash.findIndex((it) => it.uid === stashUid);
      if (idx === -1) return { ok: false, reason: "仓库中未找到该物品" };
      const item = this.stash[idx];
      const res = this.backpack.place(item, x, y, rot || 0);
      if (!res.ok) return res;
      this.stash.splice(idx, 1);
      this.bus.emit("backpack_changed", { action: "place_from_stash", uid: item.uid });
      return { ok: true, item };
    }

    autoPlaceFromStash(stashUid) {
      if (this.phase !== "prep") return { ok: false, reason: "仅据点整备阶段可从仓库取物" };
      const idx = this.stash.findIndex((it) => it.uid === stashUid);
      if (idx === -1) return { ok: false, reason: "仓库中未找到该物品" };
      const item = this.stash[idx];
      const fit = this.backpack.findFirstFit(item, 0);
      if (!fit) {
        return { ok: false, code: "NO_SPACE", reason: "背包空间不足，请先腾出空位或旋转整理" };
      }
      return this.placeFromStash(stashUid, fit.x, fit.y, fit.rot);
    }

    moveInBackpack(uid, x, y, rot) {
      if (this.phase !== "prep") return { ok: false, reason: "出征后锁定背包布局" };
      const res = this.backpack.move(uid, x, y, rot);
      if (!res.ok) return res;
      this.bus.emit("backpack_changed", { action: "move", uid });
      return res;
    }

    rotateInBackpack(uid) {
      if (this.phase !== "prep") return { ok: false, reason: "出征后锁定背包布局" };
      const entry = this.backpack.getByUid(uid);
      if (!entry) return { ok: false, reason: "背包中未找到该物品" };
      const nextRot = (entry.rot + 1) % 4;
      const res = this.backpack.move(uid, entry.x, entry.y, nextRot);
      if (!res.ok) return res;
      this.bus.emit("backpack_changed", { action: "rotate", uid, rot: nextRot });
      return res;
    }

    moveToStash(uid) {
      if (this.phase !== "prep") return { ok: false, reason: "出征后不可向据点仓库存取物品" };
      const removed = this.backpack.remove(uid);
      if (!removed) return { ok: false, reason: "背包中未找到该物品" };
      removed.rot = 0;
      if (this.prepHands.left === uid) this.prepHands.left = null;
      if (this.prepHands.right === uid) this.prepHands.right = null;
      this.stash.push(removed);
      this.bus.emit("backpack_changed", { action: "to_stash", uid });
      return { ok: true, item: removed };
    }

    // 整备期与探索期均可使用背包中的续航补给/修补包（战中走 CombatSession）
    useConsumableOutsideBattle(uid) {
      if (this.phase !== "prep" && this.phase !== "explore") {
        return { ok: false, reason: "当前阶段不可直接点用该补给" };
      }
      const entry = this.backpack.getByUid(uid);
      if (!entry || entry.type !== "consumable") return { ok: false, reason: "该物品不是消耗品" };
      const def = this.itemsById[entry.itemId];
      if (!def) return { ok: false, reason: "未知物品" };
      if (this.phase === "prep" && !def.usableInPrep) {
        return { ok: false, reason: `【${def.name}】仅限战斗中使用` };
      }
      if (this.phase === "explore" && !def.usableInExplore) {
        return { ok: false, reason: `【${def.name}】仅限战斗中使用` };
      }

      const eff = def.effects || {};
      const notes = [];
      if (def.targetType === "weapon") {
        const rep = this.backpack.repairBestEquipment(eff.repairDurability || 0, eff.repairCharges || 0);
        if (!rep) return { ok: false, reason: "当前全部武器/护盾均满耐久，无需修补" };
        notes.push(`修复【${rep.name}】+${rep.durabilityGained}耐久${rep.revived ? "(重新启用!)" : ""}`);
      } else if (eff.heal) {
        if (this.playerHp >= this.playerMaxHp) {
          return { ok: false, reason: "当前血量已满，无需使用" };
        }
        const before = this.playerHp;
        this.playerHp = Math.min(this.playerMaxHp, this.playerHp + eff.heal);
        notes.push(`回复 ${this.playerHp - before} HP`);
      } else {
        return { ok: false, reason: "该物品在战斗中使用收益更佳" };
      }

      const consumeRes = this.backpack.consumeConsumableCharge(uid);
      this.runStats.consumablesUsed += 1;
      if (this.phase === "explore") {
        this._pushExploreLog(`🩺 途中整补：使用【${def.name}】→ ${notes.join(" / ")}`);
      }
      this.bus.emit("item_used", {
        itemUid: uid,
        itemId: def.id,
        name: def.name,
        targetUid: "player",
        remainingCharges: consumeRes ? consumeRes.remainingCharges : 0,
        depleted: consumeRes ? consumeRes.depleted : true,
        notes,
      });
      return { ok: true, notes };
    }

    useConsumableInPrep(uid) {
      return this.useConsumableOutsideBattle(uid);
    }

    useConsumableInExplore(uid) {
      return this.useConsumableOutsideBattle(uid);
    }

    // 据点安全仓库出售多余物资换信用（严格移除该物品，杜绝重复折现）
    sellStashItem(uid) {
      if (this.phase !== "prep") return { ok: false, reason: "仅据点整备阶段可出售仓库物资" };
      const idx = this.stash.findIndex((it) => it.uid === uid);
      if (idx === -1) return { ok: false, reason: "仓库中未找到该物品" };
      const [removed] = this.stash.splice(idx, 1);
      const def = this.itemsById[removed.itemId];
      const gained = (def && def.sellValue) || 10;
      this.metaState.credits += gained;
      this.runStats.creditsEarned += gained;
      this.bus.emit("item_sold", {
        name: def ? def.name : removed.itemId,
        gained,
        credits: this.metaState.credits,
      });
      return { ok: true, name: def ? def.name : removed.itemId, gained, credits: this.metaState.credits };
    }

    // ==================== 补给维护交易 / 据点设施升级 ====================
    buyExchangeOffer(offerId) {
      if (this.phase !== "prep") return { ok: false, reason: "仅据点整备阶段可进行维护与采购" };
      const offer = this.exchangeOffers.find((o) => o.id === offerId);
      if (!offer) return { ok: false, reason: "未知服务项" };
      if (this.metaState.credits < offer.costCredits) {
        return {
          ok: false,
          code: "NO_CREDITS",
          reason: `信用点不足（需 ${offer.costCredits}，现 ${this.metaState.credits}；可探索带回或出售多余物资）`,
        };
      }

      if (offer.kind === "repair_all") {
        const count = this.backpack.repairAllFull();
        if (count === 0) return { ok: false, reason: "背包内所有武器/护盾均满耐久，无需维护" };
        this.metaState.credits -= offer.costCredits;
        this.bus.emit("exchange_bought", {
          offerName: offer.name,
          costCredits: offer.costCredits,
          credits: this.metaState.credits,
        });
        return { ok: true, repairedCount: count };
      }

      const def = this.itemsById[offer.itemId];
      if (!def) return { ok: false, reason: "商品定义缺失" };
      this.metaState.credits -= offer.costCredits;
      const inst = createItemInstance(def, this._nextUid("buy"));
      // 采购的补给优先入包，改造建材直接入安全仓库
      let placedIn = "stash";
      if (def.category !== "material") {
        const fit = this.backpack.findFirstFit(inst, 0);
        if (fit) {
          this.backpack.place(inst, fit.x, fit.y, fit.rot);
          placedIn = "backpack";
        } else {
          this.stash.push(inst);
        }
      } else {
        this.stash.push(inst);
      }
      this.bus.emit("exchange_bought", {
        offerName: offer.name,
        itemName: def.name,
        placedIn,
        costCredits: offer.costCredits,
        credits: this.metaState.credits,
      });
      return { ok: true, item: inst, placedIn };
    }

    getFacilityList() {
      const owned = Crafting.countOwnedMaterials(this.backpack, this.stash);
      return this.facilities.map((f) => {
        const level = this.metaState.facilityLevels[f.id] || 0;
        const currentSpec = level > 0 ? f.levels.find((l) => l.level === level) : null;
        const nextSpec = level < f.maxLevel ? f.levels.find((l) => l.level === level + 1) : null;
        let canUpgrade = false;
        let blockReason = "";
        const matStatus = [];
        if (nextSpec) {
          const reqMap = new Map();
          for (const mId of nextSpec.materials || []) reqMap.set(mId, (reqMap.get(mId) || 0) + 1);
          let matsOk = true;
          for (const [mId, need] of reqMap.entries()) {
            const have = owned.get(mId) || 0;
            if (have < need) matsOk = false;
            const mDef = this.itemsById[mId];
            matStatus.push({ itemId: mId, name: mDef ? mDef.name : mId, need, have, enough: have >= need });
          }
          const creditsOk = this.metaState.credits >= nextSpec.credits;
          canUpgrade = matsOk && creditsOk;
          if (!creditsOk) blockReason = `信用不足(${this.metaState.credits}/${nextSpec.credits})`;
          else if (!matsOk) blockReason = "建造材料不足";
        }
        return {
          facility: f,
          level,
          maxLevel: f.maxLevel,
          currentSpec,
          nextSpec,
          matStatus,
          canUpgrade,
          blockReason,
        };
      });
    }

    upgradeFacility(facilityId) {
      if (this.phase !== "prep") return { ok: false, reason: "仅据点整备阶段可升级据点设施" };
      const f = this.facilitiesById[facilityId];
      if (!f) return { ok: false, reason: "未知据点设施" };
      const curLv = this.metaState.facilityLevels[facilityId] || 0;
      if (curLv >= f.maxLevel) return { ok: false, reason: `【${f.name}】已达最高等级` };
      const nextSpec = f.levels.find((l) => l.level === curLv + 1);
      if (!nextSpec) return { ok: false, reason: "等级配置缺失" };

      if (this.metaState.credits < nextSpec.credits) {
        return { ok: false, reason: `信用点不足（需 ${nextSpec.credits}，现 ${this.metaState.credits}）` };
      }

      const owned = Crafting.countOwnedMaterials(this.backpack, this.stash);
      const reqMap = new Map();
      for (const mId of nextSpec.materials || []) reqMap.set(mId, (reqMap.get(mId) || 0) + 1);
      for (const [mId, need] of reqMap.entries()) {
        if ((owned.get(mId) || 0) < need) {
          const mDef = this.itemsById[mId];
          return { ok: false, reason: `缺少建材：${mDef ? mDef.name : mId}` };
        }
      }

      this.metaState.credits -= nextSpec.credits;
      for (const [mId, need] of reqMap.entries()) {
        let left = need;
        for (let i = this.stash.length - 1; i >= 0 && left > 0; i--) {
          if (this.stash[i].itemId === mId) {
            this.stash.splice(i, 1);
            left--;
          }
        }
        if (left > 0) {
          for (const e of this.backpack.entries.filter((x) => x.itemId === mId)) {
            if (left <= 0) break;
            this.backpack.remove(e.uid);
            left--;
          }
        }
      }

      this.metaState.facilityLevels[facilityId] = curLv + 1;
      this.metaStats.totalFacilityUpgrades += 1;

      const bonuses = this.getMetaBonuses();
      const newMaxHp = this.config.player.maxHp + (bonuses.maxHpBonus || 0);
      if (newMaxHp > this.playerMaxHp) {
        const diff = newMaxHp - this.playerMaxHp;
        this.playerMaxHp = newMaxHp;
        this.playerHp = Math.min(this.playerMaxHp, this.playerHp + diff);
      }
      const newRows = this.config.backpack.rows + (bonuses.extraRows || 0);
      if (newRows > this.backpack.rows) {
        this.backpack.resize(this.backpack.cols, newRows);
      }

      this.bus.emit("facility_upgraded", {
        facilityId,
        name: f.name,
        level: curLv + 1,
        effectLabel: nextSpec.effectLabel,
        credits: this.metaState.credits,
      });

      return { ok: true, level: curLv + 1, effectLabel: nextSpec.effectLabel };
    }

    // ==================== 拼装与改造系统 ====================
    getRecipeList() {
      return Crafting.listRecipes(this.recipes, this.itemsById, this.backpack, this.stash, this.getMetaBonuses());
    }

    craft(recipeId) {
      if (this.phase !== "prep") return { ok: false, reason: "仅据点整备阶段可进行拼装与改造" };
      const res = Crafting.craftRecipe({
        recipeId,
        recipes: this.recipes,
        itemsById: this.itemsById,
        backpack: this.backpack,
        stash: this.stash,
        nextUid: () => this._nextUid("cr"),
        metaBonuses: this.getMetaBonuses(),
      });
      if (!res.ok) return res;

      if (res.replacedUid && res.placedIn === "backpack") {
        if (this.prepHands.left === res.replacedUid) this.prepHands.left = res.product.uid;
        if (this.prepHands.right === res.replacedUid) this.prepHands.right = res.product.uid;
      }

      this.runStats.craftsDone += 1;
      this.metaStats.totalCrafts += 1;
      if (res.recipe.group === "upgrade") {
        this.runStats.upgradesDone += 1;
        this.metaStats.totalUpgrades += 1;
      }

      this.bus.emit("item_crafted", {
        recipeId,
        group: res.recipe.group,
        highlight: res.recipe.highlight || "",
        productUid: res.product.uid,
        productName: res.resultDef.name,
        placedIn: res.placedIn,
        spaceWarning: res.spaceWarning,
        durability: res.product.durability,
        maxDurability: res.product.maxDurability,
        charges: res.product.charges,
        maxCharges: res.product.maxCharges,
      });
      return res;
    }

    // ==================== 按深度分层随机遇敌 + 单调递增难度 ====================
    getScalingForDepth(depth) {
      const d = Math.max(1, depth || 1);
      const hpRate = this.encounterScaling.hpPerDepth != null ? this.encounterScaling.hpPerDepth : 0.14;
      const dmgRate = this.encounterScaling.damagePerDepth != null ? this.encounterScaling.damagePerDepth : 0.08;
      return {
        scaleHp: +(1 + (d - 1) * hpRate).toFixed(3),
        scaleDmg: +(1 + (d - 1) * dmgRate).toFixed(3),
      };
    }

    _pickEncounterForDepth(depth) {
      if (this.encounterOverrideId) {
        const custom = this.encounters.find((e) => e.id === this.encounterOverrideId);
        if (custom) return { encounter: custom, scaleHp: 1, scaleDmg: 1 };
      }

      const d = Math.max(1, depth || 1);
      const { scaleHp, scaleDmg } = this.getScalingForDepth(d);

      let chosen = null;
      if (this.encounterPools) {
        const keys = Object.keys(this.encounterPools).map(Number).sort((a, b) => a - b);
        let poolKey = keys[0];
        for (const k of keys) {
          if (k <= d) poolKey = k;
        }
        const pool = this.encounterPools[poolKey] || [];
        chosen = this.exploreRng.weighted(pool) || pool[0];
      }
      if (!chosen) {
        const normalList = this.encounters.filter((e) => !e.debugOnly);
        chosen = normalList[(d - 1) % normalList.length];
      }

      const shortTitle = chosen.name.includes("·") ? chosen.name.split("·").pop().trim() : chosen.name;
      const encounter = Object.assign({}, chosen, {
        name: `深度 ${d} · ${shortTitle}`,
      });
      return { encounter, scaleHp, scaleDmg };
    }

    getCurrentEncounterInfo() {
      if (this.encounterOverrideId) {
        const custom = this.encounters.find((e) => e.id === this.encounterOverrideId);
        if (custom) return { encounter: custom, scaleHp: 1, scaleDmg: 1 };
      }
      const d = Math.max(1, this.depth || 1);
      const { scaleHp, scaleDmg } = this.getScalingForDepth(d);
      return {
        encounter: { id: `pool_d${d}`, name: `深度 ${d} 随机敌群（血量×${scaleHp} / 伤害×${scaleDmg}）`, enemies: [] },
        scaleHp,
        scaleDmg,
      };
    }

    // ==================== 战斗流转 ====================
    startBattle() {
      if (this.phase !== "prep" && this.phase !== "explore") {
        return { ok: false, reason: "当前不在整备或探索阶段" };
      }

      this.battleStartSnapshot = {
        depth: this.depth,
        wave: this.depth,
        playerHp: this.playerHp,
        encounterOverrideId: this.encounterOverrideId,
        prepHands: Object.assign({}, this.prepHands),
        backpack: this.backpack.snapshot(),
        expeditionBag: this.expeditionBag.map((it) => Object.assign({}, it)),
        expeditionCredits: this.expeditionCredits,
      };

      const { encounter, scaleHp, scaleDmg } = this._pickEncounterForDepth(this.depth);
      const combatRng = this.rng.fork(`depth_${this.depth}_${this.uidCounter}`);

      this.phase = "battle";
      this.battle = new CombatSession({
        config: this.config,
        itemsById: this.itemsById,
        skillsList: this.skillsList,
        skillsById: this.skillsById,
        enemiesById: this.enemiesById,
        backpack: this.backpack,
        bus: this.bus,
        rng: combatRng,
        hooks: this.hooks,
        metaBonuses: this.getMetaBonuses(),
        autoSlowEnabled: this.autoSlowEnabled,
        initialHands: this.prepHands,
        encounter,
        wave: this.depth,
        scaleHp,
        scaleDmg,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
      });

      return { ok: true, encounter, scaleHp, scaleDmg };
    }

    stepBattle(dt) {
      if (this.phase !== "battle" || !this.battle) return;
      this.battle.step(dt);
      this.playerHp = this.battle.player.hp;

      if (this.battle.finished) {
        const m = this.battle.metrics;
        this.runStats.damageDealt += m.totalDamageDealt;
        this.runStats.shieldBroken += m.totalShieldBroken;
        this.runStats.consumablesUsed += m.consumablesUsed;
        this.runStats.instantUses += m.instantUses;
        this.runStats.weaponsBroken += m.weaponsBroken;
        this.runStats.interrupts += m.interrupts;
        this.metaStats.totalDamageDealt += m.totalDamageDealt;
        this.metaStats.totalWeaponsBroken += m.weaponsBroken;

        if (this.battle.hands.left.slottedWeaponUid && this.battle.hands.left.slottedWeaponUid !== "__fallback__") {
          this.prepHands.left = this.battle.hands.left.slottedWeaponUid;
        }
        if (this.battle.hands.right.slottedWeaponUid && this.battle.hands.right.slottedWeaponUid !== "__fallback__") {
          this.prepHands.right = this.battle.hands.right.slottedWeaponUid;
        }

        if (this.battle.outcome === "victory") {
          const bonuses = this.getMetaBonuses();
          this.runStats.battlesWon += 1;
          this.runStats.wavesCleared += 1;
          this.metaStats.totalWins += 1;
          if (this.depth > this.metaStats.bestDepthCleared) {
            this.metaStats.bestDepthCleared = this.depth;
          }

          const heal = ((this.config.reward && this.config.reward.healBetweenWaves) || 0) + (bonuses.waveHealBonus || 0);
          if (heal > 0) {
            this.playerHp = Math.min(this.playerMaxHp, this.playerHp + heal);
          }

          // 战斗奖励信用先计入本次出征待带回信用（安全回城才正式入账！）
          const rCfg = this.config.reward || {};
          const rewardCredits = (rCfg.baseCredits || 22) + (this.depth - 1) * (rCfg.creditsPerDepth || 12);
          this.pendingRewardCredits = rewardCredits;
          this.expeditionCredits += rewardCredits;

          this.pendingLoot = this._rollLoot(this._getBattleLootCount(this.depth), this.depth);
          this.phase = "reward";
          this.bus.emit("reward_ready", {
            depthCleared: this.depth,
            healBetweenWaves: heal,
            rewardCredits,
            expeditionCredits: this.expeditionCredits,
            loot: this.pendingLoot.map((it) => ({
              uid: it.uid,
              itemId: it.itemId,
              name: this.itemsById[it.itemId].name,
              category: this.itemsById[it.itemId].category,
            })),
          });
        } else {
          // 战败：仅清空出征风险区，据点安全仓库/已入账信用/永久设施 100% 保留！
          this.metaStats.totalDefeats += 1;
          const endRes = this.hooks.resolveExpeditionEnd(this, "defeat", this.itemsById);

          this.backpack.entries = [];
          this.prepHands = { left: null, right: null };
          this.expeditionBag = [];
          this.pendingLoot = [];
          this.expeditionCredits = 0;
          this.pendingRewardCredits = 0;

          this.lastRunSummary = {
            outcome: "defeat",
            depthReached: this.depth,
            runStats: Object.assign({}, this.runStats),
            lostItems: endRes.lostItems,
            lostCredits: endRes.lostCredits,
            safeStashCount: this.stash.length,
            safeCredits: this.metaState.credits,
            facilityLevels: Object.assign({}, this.metaState.facilityLevels),
          };
          this.phase = "defeat";
          this.bus.emit("run_defeat", this.lastRunSummary);
        }
      }
    }

    _getBattleLootCount(depth) {
      const rCfg = this.config.reward || {};
      const baseCount = rCfg.dropCount || 2;
      const perTwo = (this.config.exploration && this.config.exploration.lootCountPerTwoDepth) || 1;
      return baseCount + Math.floor((Math.max(1, depth) - 1) / 2) * perTwo;
    }

    _rollLoot(count, depth) {
      const d = Math.max(1, depth || 1);
      const rawPool = (this.config.reward && this.config.reward.pool) || [];
      const weightedPool = [];
      for (const entry of rawPool) {
        if ((entry.minDepth || 1) > d) continue;
        const w = Math.max(1, Math.round(entry.weight + (d - 1) * (entry.depthBonus || 0)));
        weightedPool.push({ itemId: entry.itemId, weight: w });
      }
      const loot = [];
      for (let i = 0; i < count; i++) {
        const pick = this.lootRng.weighted(weightedPool);
        if (!pick) continue;
        const def = this.itemsById[pick.itemId];
        if (!def) continue;
        loot.push(createItemInstance(def, this._nextUid("loot")));
      }
      return loot;
    }

    // 战斗胜利后继续深入：战利品进背包或本次风险行囊（绝不提前进据点安全仓库！）
    continueDeeper(autoFitToBackpack) {
      if (this.phase !== "reward") return { ok: false, reason: "仅战利品结算阶段可继续深入" };
      let placedInBackpack = 0;
      let placedInBag = 0;
      for (const item of this.pendingLoot) {
        if (autoFitToBackpack) {
          const fit = this.backpack.findFirstFit(item, 0);
          if (fit) {
            this.backpack.place(item, fit.x, fit.y, fit.rot);
            placedInBackpack++;
            continue;
          }
        }
        this.expeditionBag.push(item);
        placedInBag++;
      }
      this.pendingLoot = [];
      this.pendingRewardCredits = 0;
      this.depth += 1;
      this.wave = this.depth;
      this.battle = null;
      this.phase = "explore";
      this.exploreProgress = 0;
      this._pushExploreLog(
        `⬇ 深入至深度 ${this.depth}（本次风险行囊 ${this.expeditionBag.length} 件 · 待带回 ${this.expeditionCredits} 信用）。`
      );
      this.bus.emit("descend", { depth: this.depth, placedInBackpack, placedInBag });
      return { ok: true, depth: this.depth, placedInBackpack, placedInBag };
    }

    // ==================== 自动探索与安全回城（搜打撤主循环） ====================
    startExpedition() {
      if (this.phase !== "prep") return { ok: false, reason: "仅据点整备阶段可以出发" };
      this.metaStats.expeditionsStarted += 1;
      this.exploreRng = this.rng.fork(`exp_${this.metaStats.expeditionsStarted}`);

      this.phase = "explore";
      this.depth = 1;
      this.wave = 1;
      this.exploreProgress = 0;
      this.exploreSteps = 0;
      this.expeditionBag = [];
      this.expeditionCredits = 0;
      this.pendingLoot = [];
      this.pendingRewardCredits = 0;
      this.exploreLog = [];
      this.runStats = this._emptyRunStats();

      this._pushExploreLog("🚪 离开据点，自动探索开始。战利品与信用需安全回城才能入库，战败将损失本次随身装备与行囊！");
      this.bus.emit("expedition_start", { depth: this.depth, hp: this.playerHp });
      return { ok: true, depth: this.depth };
    }

    stepExploration(dt) {
      if (this.phase !== "explore") return null;
      const cfg = this.config.exploration;
      if (!cfg) return null;
      const stepsPerEvent = cfg.stepsPerEvent || 4;
      const stepSec = cfg.stepSeconds || 0.80;
      this.exploreProgress += dt / (stepSec * stepsPerEvent);
      if (this.exploreProgress < 1) return null;
      this.exploreProgress = 0;
      this.exploreSteps += 1;
      this.bus.emit("explore_progress", { depth: this.depth, steps: this.exploreSteps });
      return this._resolveExploreEvent();
    }

    _resolveExploreEvent() {
      const cfg = this.config.exploration || {};
      const weights = Object.assign({}, cfg.eventWeights || { battle: 62, supply: 28, quiet: 10 });
      weights.battle = Math.max(0, (weights.battle || 0) + (this.depth - 1) * (cfg.battleWeightPerDepth || 0));
      const pick = this.exploreRng.weighted(Object.keys(weights).map((k) => ({ kind: k, weight: weights[k] })));
      const kind = pick ? pick.kind : "quiet";

      if (kind === "battle") {
        this._pushExploreLog(`⚔ 深度 ${this.depth}：前方遭遇敌群！`);
        const res = this.startBattle();
        if (!res.ok) return { kind: "quiet" };
        return { kind: "battle", encounterName: res.encounter.name };
      }

      if (kind === "supply") {
        const count = (cfg.supplyLootCount || 1) + (this.depth >= 3 ? 1 : 0);
        const items = this._rollLoot(count, this.depth);
        const creditsFound = (cfg.supplyCreditsBase || 14) + (this.depth - 1) * (cfg.supplyCreditsPerDepth || 4);
        for (const it of items) this.expeditionBag.push(it);
        this.expeditionCredits += creditsFound;
        const names = items.map((it) => (this.itemsById[it.itemId] ? this.itemsById[it.itemId].name : it.itemId));
        this._pushExploreLog(
          `📦 深度 ${this.depth}：发现物资点——获得 ${names.join("、")} 及 +${creditsFound} 待带回信用！`
        );
        this.bus.emit("explore_supply", { depth: this.depth, items: names, creditsFound });
        return { kind: "supply", items: names, creditsFound };
      }

      this._pushExploreLog(`🕯 深度 ${this.depth}：安静通道，未遇敌情。`);
      return { kind: "quiet" };
    }

    // 统一安全回城逻辑（探索途中随时撤离 OR 战斗胜利弹窗直接回城）
    _completeReturnToTown() {
      const depthReached = this.depth;
      const endRes = this.hooks.resolveExpeditionEnd(this, "return_town", this.itemsById);

      // 1) 将 pendingLoot 与 expeditionBag 全部安全入库
      for (const it of this.pendingLoot) this.stash.push(it);
      for (const it of this.expeditionBag) this.stash.push(it);
      this.pendingLoot = [];
      this.expeditionBag = [];

      // 2) 将本次出征待带回信用正式入账并清零（彻底杜绝反复回城刷钱）
      const depositedCredits = this.expeditionCredits;
      this.metaState.credits += depositedCredits;
      this.runStats.creditsEarned += depositedCredits;
      this.expeditionCredits = 0;
      this.pendingRewardCredits = 0;

      // 3) 回城免费休整满血（武器耐久保留损耗，引导用信用或修补包维护）
      const healPolicy = this.config.exploration && this.config.exploration.healOnReturn;
      let healedHp = 0;
      if (healPolicy === "full") {
        healedHp = Math.max(0, this.playerMaxHp - this.playerHp);
        this.playerHp = this.playerMaxHp;
      } else if (typeof healPolicy === "number" && healPolicy > 0) {
        const before = this.playerHp;
        this.playerHp = Math.min(this.playerMaxHp, this.playerHp + healPolicy);
        healedHp = this.playerHp - before;
      }

      this.metaStats.totalExtracts += 1;
      if (depthReached > this.metaStats.bestDepthReturned) {
        this.metaStats.bestDepthReturned = depthReached;
      }

      this.lastRunSummary = {
        outcome: "return_town",
        depthReached,
        depositedItems: endRes.depositedItems,
        depositedCredits,
        keptEquipped: endRes.keptEquipped,
        healedHp,
        runStats: Object.assign({}, this.runStats),
        facilityLevels: Object.assign({}, this.metaState.facilityLevels),
      };

      this.battle = null;
      this.phase = "prep";
      this.depth = 1;
      this.wave = 1;
      this.exploreProgress = 0;
      this.exploreSteps = 0;

      this.bus.emit("returned_to_town", this.lastRunSummary);
      return { ok: true, summary: this.lastRunSummary, depthReached };
    }

    returnToTown() {
      if (this.phase !== "explore") return { ok: false, reason: "仅自动探索阶段可随时回城" };
      return this._completeReturnToTown();
    }

    extractAfterVictory() {
      if (this.phase !== "reward") return { ok: false, reason: "仅战斗胜利结算阶段可由此回城" };
      return this._completeReturnToTown();
    }

    _pushExploreLog(text) {
      const entry = { depth: this.depth, step: this.exploreSteps, text };
      this.exploreLog.push(entry);
      if (this.exploreLog.length > 60) this.exploreLog.shift();
      this.bus.emit("explore_log", entry);
      return entry;
    }

    // ==================== 调试与验证辅助 ====================
    debugAddPreset(presetKey) {
      const list = (this.config.debugPresets && this.config.debugPresets[presetKey]) || [];
      let added = 0;
      for (const itemId of list) {
        const def = this.itemsById[itemId];
        if (!def) continue;
        this.stash.push(createItemInstance(def, this._nextUid("dbg")));
        added++;
      }
      this.bus.emit("debug_action", { action: "add_preset", presetKey, added });
      return { ok: true, added };
    }

    debugGrantCredits(amount) {
      const val = Number(amount) || 100;
      this.metaState.credits += val;
      this.bus.emit("debug_action", { action: "grant_credits", amount: val, credits: this.metaState.credits });
      return { ok: true, credits: this.metaState.credits };
    }

    setAutoSlowEnabled(enabled) {
      this.autoSlowEnabled = enabled != null ? Boolean(enabled) : !this.autoSlowEnabled;
      if (this.battle) this.battle.setAutoSlowEnabled(this.autoSlowEnabled);
      this.bus.emit("debug_action", { action: "toggle_auto_slow", enabled: this.autoSlowEnabled });
      return { ok: true, enabled: this.autoSlowEnabled };
    }

    debugForceEnemyCharge() {
      if (this.phase !== "battle" || !this.battle) {
        return { ok: false, reason: "请先进入战斗再触发敌方蓄力" };
      }
      return this.battle.forceEnemyInterruptibleCharge();
    }

    debugSetPlayerLowHp(ratio) {
      if (this.phase !== "battle" || !this.battle) {
        return { ok: false, reason: "请先进入战斗再执行压血测试" };
      }
      const targetHp = Math.max(1, Math.round(this.battle.player.maxHp * (ratio || 0.15)));
      this.battle.player.hp = Math.min(this.battle.player.hp, targetHp);
      this.battle.player.shield = 0;
      this.playerHp = this.battle.player.hp;
      this.bus.emit("debug_action", { action: "low_hp", hp: this.playerHp });
      return { ok: true, hp: this.playerHp };
    }

    debugRepairAll() {
      const count = this.backpack.repairAllFull();
      this.bus.emit("debug_action", { action: "repair_all", count });
      return { ok: true, count };
    }

    debugResetBattle() {
      if (!this.battleStartSnapshot) {
        return { ok: false, reason: "尚未进入过战斗，无战前快照可重置" };
      }
      const snap = this.battleStartSnapshot;
      this.depth = snap.depth;
      this.wave = snap.depth;
      this.playerHp = snap.playerHp;
      this.encounterOverrideId = snap.encounterOverrideId;
      this.prepHands = Object.assign({}, snap.prepHands);
      this.backpack.restore(snap.backpack);
      this.expeditionBag = snap.expeditionBag.map((it) => Object.assign({}, it));
      this.expeditionCredits = snap.expeditionCredits;
      this.pendingLoot = [];
      this.pendingRewardCredits = 0;
      this.battle = null;
      this.phase = "prep";
      this.bus.emit("debug_action", { action: "reset_battle", depth: this.depth });
      return { ok: true, depth: this.depth };
    }

    debugSetEncounter(encounterId) {
      if (this.phase !== "prep") return { ok: false, reason: "请先回到整备阶段再切换敌群预设" };
      this.encounterOverrideId = encounterId || null;
      const info = this.getCurrentEncounterInfo();
      this.bus.emit("debug_action", { action: "set_encounter", encounterName: info.encounter.name });
      return { ok: true, encounter: info.encounter };
    }

    // 返回用于 UI 渲染的只读视图状态
    getState() {
      const encInfo = this.getCurrentEncounterInfo();
      const wearSummary = this.backpack.getWeaponDurabilitySummary();
      const warnHpRatio = (this.config.exploration && this.config.exploration.warnHpRatio) || 0.45;
      const warnDurRatio = (this.config.exploration && this.config.exploration.warnDurabilityRatio) || 0.35;
      const riskWarnings = [];
      if (this.playerHp / Math.max(1, this.playerMaxHp) <= warnHpRatio) {
        riskWarnings.push(`血量偏低 (${this.playerHp}/${this.playerMaxHp})`);
      }
      const lowWeapons = wearSummary.list.filter((w) => w.broken || w.ratio <= warnDurRatio);
      if (lowWeapons.length) {
        riskWarnings.push(
          `装备损耗警告：${lowWeapons.map((w) => `${w.short}${w.broken ? "(损坏)" : `(${w.durability}/${w.maxDurability})`}`).join("、")}`
        );
      }

      return {
        phase: this.phase,
        depth: this.depth,
        wave: this.depth,
        exploreProgress: this.exploreProgress,
        exploreSteps: this.exploreSteps,
        exploreLog: this.exploreLog.slice(-24),
        expeditionBag: this.expeditionBag.map((it) => ({
          uid: it.uid,
          itemId: it.itemId,
          name: this.itemsById[it.itemId] ? this.itemsById[it.itemId].name : it.itemId,
          icon: this.itemsById[it.itemId] ? this.itemsById[it.itemId].icon : "",
          category: this.itemsById[it.itemId] ? this.itemsById[it.itemId].category : "material",
        })),
        expeditionCredits: this.expeditionCredits,
        weaponWear: wearSummary,
        riskWarnings,
        encounterPreview: encInfo.encounter,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        credits: this.metaState.credits,
        metaBonuses: this.getMetaBonuses(),
        autoSlowEnabled: this.autoSlowEnabled,
        prepHands: Object.assign({}, this.prepHands),
        synergy: this.backpack.computeSynergies(this.metaState),
        backpackCols: this.backpack.cols,
        backpackRows: this.backpack.rows,
        backpackEntries: this.backpack.entries,
        stash: this.stash,
        pendingLoot: this.pendingLoot,
        pendingRewardCredits: this.pendingRewardCredits,
        recipes: this.getRecipeList(),
        facilities: this.getFacilityList(),
        exchangeOffers: this.exchangeOffers,
        battle: this.battle ? this.battle.getSnapshot() : null,
        runStats: this.runStats,
        metaStats: this.metaStats,
        lastRunSummary: this.lastRunSummary,
      };
    }
  }

  return { GameController };
});
