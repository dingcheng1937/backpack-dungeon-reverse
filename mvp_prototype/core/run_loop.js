/* ============================================================
 * mvp_prototype/core/run_loop.js —— Roguelite 单局循环与局外据点控制器（零 DOM）
 *
 * 串联全部核心闭环：
 *   PREP (整备：2D背包整理 / 四类物品管理 / 拼装与高阶改造 / 经济变现与补给交易 / 局外据点建设 / 左右手预装)
 *     → BATTLE (三阶段双手半自动对位战斗：拖拽启动读条、输入缓冲、瞬发应急、暂停慢放)
 *     → REWARD (胜利战利品 + 信用奖励 → 进入下一波 或 安全撤离结算)
 *     或 DEFEAT (战败结算 → 随身清零 vs 白名单/保险箱保留，局外设施与统计永久保留)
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
      this.encounters = o.encounters;
      this.encounterScaling = o.encounterScaling || { hpPerLoop: 0.25, damagePerLoop: 0.15 };

      this.hooks = createDefaultHooks(o.hooks);
      this.bus = o.bus || new EventBus({ maxHistory: 500 });

      this.baseSeed = String(o.seed || this.config.defaultSeed || "mvp-v2-001");
      this.uidCounter = 0;

      // 局外持久化状态（跨局与战败重开均保留）
      this.metaState = {
        credits: (this.config.starterLoadout && this.config.starterLoadout.credits) || 45,
        facilityLevels: {},
      };
      for (const f of this.facilities) {
        this.metaState.facilityLevels[f.id] = 0;
      }

      // 跨局测试统计
      this.metaStats = {
        runsStarted: 0,
        totalWins: 0,
        totalDefeats: 0,
        totalExtracts: 0,
        bestWaveCleared: 0,
        totalCrafts: 0,
        totalUpgrades: 0,
        totalFacilityUpgrades: 0,
        totalDamageDealt: 0,
        totalWeaponsBroken: 0,
      };

      this.perceptionOverride = Boolean(
        this.config.player && this.config.player.perception && this.config.player.perception.enabled
      );
      this.autoSlowEnabled = Boolean(
        !this.config.combatPacing || this.config.combatPacing.autoSlowOnInterruptible !== false
      );

      this.phase = "prep"; // "prep" | "battle" | "reward" | "defeat" | "extract"
      this.wave = 1;
      this.encounterOverrideId = null;
      this.playerMaxHp = this.config.player.maxHp;
      this.playerHp = this.playerMaxHp;
      this.prepHands = { left: null, right: null };
      this.stash = [];
      this.pendingLoot = [];
      this.pendingRewardCredits = 0;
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

      this.startNewRun({ keepMeta: true, carriedItems: [] });
    }

    _nextUid(prefix) {
      this.uidCounter += 1;
      return `${prefix || "it"}_${this.uidCounter}`;
    }

    _emptyRunStats() {
      return {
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
        lockerProtectedSlots: 0,
        defeatExtractValueRatio: 0,
        bonusStarterItems: [],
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
        if (b.lockerProtectedSlots) agg.lockerProtectedSlots += b.lockerProtectedSlots;
        if (b.defeatExtractValueRatio) agg.defeatExtractValueRatio = Math.max(agg.defeatExtractValueRatio, b.defeatExtractValueRatio);
        if (b.bonusStarterItems) {
          for (const id of b.bonusStarterItems) agg.bonusStarterItems.push(id);
        }
      }
      return agg;
    }

    // ==================== 单局生命周期 ====================
    startNewRun(opts) {
      const o = opts || {};
      if (o.seed) this.baseSeed = String(o.seed);
      this.metaStats.runsStarted += 1;

      const bonuses = this.getMetaBonuses();
      this.rng = new RNG(`${this.baseSeed}::run${this.metaStats.runsStarted}`);
      this.lootRng = this.rng.fork("loot");

      this.phase = "prep";
      this.wave = 1;
      this.encounterOverrideId = null;
      this.playerMaxHp = this.config.player.maxHp + (bonuses.maxHpBonus || 0);
      this.playerHp = this.playerMaxHp;
      this.prepHands = { left: null, right: null };
      this.pendingLoot = [];
      this.pendingRewardCredits = 0;
      this.battle = null;
      this.battleStartSnapshot = null;
      this.runStats = this._emptyRunStats();

      const rows = this.config.backpack.rows + (bonuses.extraRows || 0);
      this.backpack = new BackpackGrid({
        cols: this.config.backpack.cols,
        rows,
        itemsById: this.itemsById,
        hooks: this.hooks,
      });
      this.stash = [];

      // 开局默认随身配置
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
      for (const itemId of starter.stash || []) {
        const def = this.itemsById[itemId];
        if (!def) continue;
        this.stash.push(createItemInstance(def, this._nextUid("st")));
      }

      // 据点设施解锁的开局附赠物品
      for (const bonusId of bonuses.bonusStarterItems || []) {
        const def = this.itemsById[bonusId];
        if (!def) continue;
        this.stash.push(createItemInstance(def, this._nextUid("fac")));
      }

      // 战败/撤离保留的物品放回暂存区（已折现的不再重复生成）
      for (const kept of o.carriedItems || []) {
        if (kept.convertedToCredits) continue;
        const def = this.itemsById[kept.itemId];
        if (!def) continue;
        this.stash.push(createItemInstance(def, this._nextUid("keep")));
      }

      this.bus.emit("run_started", {
        runNumber: this.metaStats.runsStarted,
        seed: this.baseSeed,
        carriedCount: (o.carriedItems || []).filter((k) => !k.convertedToCredits).length,
        credits: this.metaState.credits,
      });
    }

    restartAfterRunEnd() {
      const carried = (this.lastRunSummary && this.lastRunSummary.kept) || [];
      this.lastRunSummary = null;
      this.startNewRun({ carriedItems: carried });
      return { ok: true, carriedCount: carried.filter((k) => !k.convertedToCredits).length };
    }

    // 兼容旧名称调用
    restartAfterDefeat() {
      return this.restartAfterRunEnd();
    }

    // ==================== 整备期：背包拖拽 / 旋转 / 预装左右手 ====================
    setPrepHand(handSide, itemUid) {
      if (this.phase !== "prep") return { ok: false, reason: "仅整备阶段可预装手槽" };
      if (handSide !== "left" && handSide !== "right") return { ok: false, reason: "无效手槽" };
      if (!itemUid) {
        this.prepHands[handSide] = null;
        return { ok: true };
      }
      const inst = this.backpack.getByUid(itemUid);
      if (!inst) return { ok: false, reason: "请先将装备放入背包网格后再装入手槽" };
      const def = this.itemsById[inst.itemId];
      if (!def || !def.autoRepeatInHand) {
        return { ok: false, reason: `【${def ? def.name : itemUid}】为单次消耗品/非装备，请在战斗中拖入手槽或瞬发使用` };
      }
      if (inst.broken) return { ok: false, reason: `【${def.name}】已损坏，请先修补` };
      const other = handSide === "left" ? "right" : "left";
      if (this.prepHands[other] === itemUid) this.prepHands[other] = null;
      this.prepHands[handSide] = itemUid;
      this.bus.emit("prep_hand_set", { handSide, uid: itemUid, name: def.name });
      return { ok: true, handSide, name: def.name };
    }

    placeFromStash(stashUid, x, y, rot) {
      if (this.phase !== "prep") return { ok: false, reason: "仅整备阶段可调整背包" };
      const idx = this.stash.findIndex((it) => it.uid === stashUid);
      if (idx === -1) return { ok: false, reason: "暂存区中未找到该物品" };
      const item = this.stash[idx];
      const res = this.backpack.place(item, x, y, rot || 0);
      if (!res.ok) return res;
      this.stash.splice(idx, 1);
      this.bus.emit("backpack_changed", { action: "place_from_stash", uid: item.uid });
      return { ok: true, item };
    }

    autoPlaceFromStash(stashUid) {
      if (this.phase !== "prep") return { ok: false, reason: "仅整备阶段可调整背包" };
      const idx = this.stash.findIndex((it) => it.uid === stashUid);
      if (idx === -1) return { ok: false, reason: "暂存区中未找到该物品" };
      const item = this.stash[idx];
      const fit = this.backpack.findFirstFit(item, 0);
      if (!fit) {
        return { ok: false, code: "NO_SPACE", reason: "背包空间不足，请先腾出空位或旋转整理" };
      }
      return this.placeFromStash(stashUid, fit.x, fit.y, fit.rot);
    }

    moveInBackpack(uid, x, y, rot) {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中锁定背包布局" };
      const res = this.backpack.move(uid, x, y, rot);
      if (!res.ok) return res;
      this.bus.emit("backpack_changed", { action: "move", uid });
      return res;
    }

    rotateInBackpack(uid) {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中锁定背包布局" };
      const entry = this.backpack.getByUid(uid);
      if (!entry) return { ok: false, reason: "背包中未找到该物品" };
      const nextRot = (entry.rot + 1) % 4;
      const res = this.backpack.move(uid, entry.x, entry.y, nextRot);
      if (!res.ok) return res;
      this.bus.emit("backpack_changed", { action: "rotate", uid, rot: nextRot });
      return res;
    }

    moveToStash(uid) {
      if (this.phase !== "prep") return { ok: false, reason: "战斗中不可移出背包" };
      const removed = this.backpack.remove(uid);
      if (!removed) return { ok: false, reason: "背包中未找到该物品" };
      removed.rot = 0;
      if (this.prepHands.left === uid) this.prepHands.left = null;
      if (this.prepHands.right === uid) this.prepHands.right = null;
      this.stash.push(removed);
      this.bus.emit("backpack_changed", { action: "to_stash", uid });
      return { ok: true, item: removed };
    }

    useConsumableInPrep(uid) {
      if (this.phase !== "prep") return { ok: false, reason: "当前不在整备阶段" };
      const entry = this.backpack.getByUid(uid);
      if (!entry || entry.type !== "consumable") return { ok: false, reason: "该物品不是消耗品" };
      const def = this.itemsById[entry.itemId];
      if (!def || !def.usableInPrep) {
        return { ok: false, reason: `【${def ? def.name : uid}】仅限战斗中使用` };
      }
      const eff = def.effects || {};
      const notes = [];
      if (def.targetType === "weapon") {
        const rep = this.backpack.repairBestEquipment(eff.repairDurability || 0, eff.repairCharges || 0);
        if (!rep) return { ok: false, reason: "当前没有需要修补的装备" };
        notes.push(`修复【${rep.name}】+${rep.durabilityGained}耐久/+${rep.chargesGained}次数`);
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

    // ==================== 经济变现 / 补给交易 / 局外据点建设 ====================
    liquidateEconomyItem(source, uid) {
      if (this.phase !== "prep") return { ok: false, reason: "仅整备阶段可兑换经济等价物" };
      let removed = null;
      if (source === "backpack") {
        const entry = this.backpack.getByUid(uid);
        const def = entry ? this.itemsById[entry.itemId] : null;
        if (!entry || !def || def.category !== "economy") return { ok: false, reason: "该物品不是经济等价物" };
        removed = this.backpack.remove(uid);
      } else {
        const idx = this.stash.findIndex((it) => it.uid === uid);
        const entry = idx >= 0 ? this.stash[idx] : null;
        const def = entry ? this.itemsById[entry.itemId] : null;
        if (!entry || !def || def.category !== "economy") return { ok: false, reason: "该物品不是经济等价物" };
        removed = this.stash.splice(idx, 1)[0];
      }
      const def = this.itemsById[removed.itemId];
      const gained = def.value || 0;
      this.metaState.credits += gained;
      this.runStats.creditsEarned += gained;
      this.bus.emit("economy_liquidated", {
        name: def.name,
        gained,
        credits: this.metaState.credits,
      });
      return { ok: true, gained, credits: this.metaState.credits };
    }

    buyExchangeOffer(offerId) {
      if (this.phase !== "prep") return { ok: false, reason: "仅整备阶段可进行补给交易" };
      const offer = this.exchangeOffers.find((o) => o.id === offerId);
      if (!offer) return { ok: false, reason: "未知交易项" };
      if (this.metaState.credits < offer.costCredits) {
        return {
          ok: false,
          code: "NO_CREDITS",
          reason: `信用点不足（需 ${offer.costCredits}，现 ${this.metaState.credits}；可先变现经济类物品）`,
        };
      }

      if (offer.kind === "repair_all") {
        const count = this.backpack.repairAllFull();
        if (count === 0) return { ok: false, reason: "背包中没有需要维护的武器/护盾" };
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
      const fit = this.backpack.findFirstFit(inst, 0);
      let placedIn = "stash";
      if (fit) {
        this.backpack.place(inst, fit.x, fit.y, fit.rot);
        placedIn = "backpack";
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
        let matStatus = [];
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
          if (!creditsOk) blockReason = `信用点不足(${this.metaState.credits}/${nextSpec.credits})`;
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
      if (this.phase !== "prep") return { ok: false, reason: "仅整备阶段可升级据点设施" };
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

      // 扣信用与材料（暂存区优先，其次背包）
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

      // 立即应用当场可见的永久收益（如最大生命提升、背包扩容）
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
      if (this.phase !== "prep") return { ok: false, reason: "仅整备阶段可进行拼装与改造" };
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

      // 若改造消耗了已装在左右手的旧武器，且新产物放回了背包，自动无缝继承手槽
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

    // ==================== 战斗流转 ====================
    getCurrentEncounterInfo() {
      const normalList = this.encounters.filter((e) => !e.debugOnly);
      if (this.encounterOverrideId) {
        const custom = this.encounters.find((e) => e.id === this.encounterOverrideId);
        if (custom) return { encounter: custom, scaleHp: 1, scaleDmg: 1 };
      }
      const idx = (this.wave - 1) % normalList.length;
      const loop = Math.floor((this.wave - 1) / normalList.length);
      const scaleHp = 1 + loop * (this.encounterScaling.hpPerLoop || 0.25);
      const scaleDmg = 1 + loop * (this.encounterScaling.damagePerLoop || 0.15);
      const base = normalList[idx];
      const encounter =
        loop > 0
          ? Object.assign({}, base, { name: `第 ${this.wave} 波（循环+${loop}）· ${base.name.split("·").pop().trim()}` })
          : base;
      return { encounter, scaleHp, scaleDmg };
    }

    startBattle() {
      if (this.phase !== "prep") return { ok: false, reason: "当前不在整备阶段" };

      this.battleStartSnapshot = {
        wave: this.wave,
        playerHp: this.playerHp,
        encounterOverrideId: this.encounterOverrideId,
        prepHands: Object.assign({}, this.prepHands),
        backpack: this.backpack.snapshot(),
        stash: this.stash.map((it) => Object.assign({}, it)),
      };

      const { encounter, scaleHp, scaleDmg } = this.getCurrentEncounterInfo();
      const combatRng = this.rng.fork(`wave_${this.wave}_${this.uidCounter}`);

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
        perceptionEnabled: this.perceptionOverride,
        autoSlowEnabled: this.autoSlowEnabled,
        initialHands: this.prepHands,
        encounter,
        wave: this.wave,
        scaleHp,
        scaleDmg,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
      });

      return { ok: true, encounter };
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

        // 将战中调整后的左右手常驻装备带回整备态
        if (this.battle.hands.left.slottedWeaponUid && this.battle.hands.left.slottedWeaponUid !== "__fallback__") {
          this.prepHands.left = this.battle.hands.left.slottedWeaponUid;
        }
        if (this.battle.hands.right.slottedWeaponUid && this.battle.hands.right.slottedWeaponUid !== "__fallback__") {
          this.prepHands.right = this.battle.hands.right.slottedWeaponUid;
        }

        if (this.battle.outcome === "victory") {
          const bonuses = this.getMetaBonuses();
          this.runStats.wavesCleared += 1;
          this.metaStats.totalWins += 1;
          if (this.wave > this.metaStats.bestWaveCleared) {
            this.metaStats.bestWaveCleared = this.wave;
          }
          const heal = ((this.config.reward && this.config.reward.healBetweenWaves) || 0) + (bonuses.waveHealBonus || 0);
          if (heal > 0) {
            this.playerHp = Math.min(this.playerMaxHp, this.playerHp + heal);
          }
          const rewardCredits =
            ((this.config.reward && this.config.reward.baseCredits) || 25) +
            (this.wave - 1) * ((this.config.reward && this.config.reward.creditsPerWave) || 10);
          this.pendingRewardCredits = rewardCredits;
          this.metaState.credits += rewardCredits;
          this.runStats.creditsEarned += rewardCredits;

          this.pendingLoot = this._rollRewardLoot();
          this.phase = "reward";
          this.bus.emit("reward_ready", {
            waveCleared: this.wave,
            healBetweenWaves: heal,
            rewardCredits,
            loot: this.pendingLoot.map((it) => ({
              uid: it.uid,
              itemId: it.itemId,
              name: this.itemsById[it.itemId].name,
              category: this.itemsById[it.itemId].category,
            })),
          });
        } else {
          this.metaStats.totalDefeats += 1;
          const carryRes = this.hooks.resolveRunEndCarryOver(this, "defeat", this.itemsById, this.getMetaBonuses());
          if (carryRes.salvagedCredits > 0) {
            this.metaState.credits += carryRes.salvagedCredits;
          }
          this.lastRunSummary = {
            outcome: "defeat",
            waveReached: this.wave,
            runStats: Object.assign({}, this.runStats),
            kept: carryRes.kept,
            wiped: carryRes.wiped,
            salvagedCredits: carryRes.salvagedCredits || 0,
            facilityLevels: Object.assign({}, this.metaState.facilityLevels),
          };
          this.phase = "defeat";
          this.bus.emit("run_defeat", this.lastRunSummary);
        }
      }
    }

    _rollRewardLoot() {
      const rCfg = this.config.reward;
      const count = (rCfg && rCfg.dropCount) || 4;
      const pool = (rCfg && rCfg.pool) || [];
      const loot = [];
      for (let i = 0; i < count; i++) {
        const pick = this.lootRng.weighted(pool);
        if (!pick) continue;
        const def = this.itemsById[pick.itemId];
        if (!def) continue;
        if (!this.hooks.checkStockLimit(this, def).ok) continue;
        loot.push(createItemInstance(def, this._nextUid("loot")));
      }
      return loot;
    }

    claimLootAndNextWave(autoFitToBackpack) {
      if (this.phase !== "reward") return { ok: false, reason: "当前不在战利品结算阶段" };
      let placedInBackpack = 0;
      let placedInStash = 0;
      for (const item of this.pendingLoot) {
        if (autoFitToBackpack) {
          const fit = this.backpack.findFirstFit(item, 0);
          if (fit) {
            this.backpack.place(item, fit.x, fit.y, fit.rot);
            placedInBackpack++;
            continue;
          }
        }
        this.stash.push(item);
        placedInStash++;
      }
      this.pendingLoot = [];
      this.pendingRewardCredits = 0;
      this.wave += 1;
      this.encounterOverrideId = null;
      this.battle = null;
      this.phase = "prep";
      this.bus.emit("next_wave_prep", {
        wave: this.wave,
        placedInBackpack,
        placedInStash,
      });
      return { ok: true, wave: this.wave, placedInBackpack, placedInStash };
    }

    // 胜利后可选“安全撤离结算”（验证局外带出钩子）
    extractAfterVictory() {
      if (this.phase !== "reward") return { ok: false, reason: "仅战斗胜利后可触发安全撤离" };
      for (const item of this.pendingLoot) this.stash.push(item);
      this.pendingLoot = [];
      this.metaStats.totalExtracts += 1;

      const carryRes = this.hooks.resolveRunEndCarryOver(this, "extract", this.itemsById, this.getMetaBonuses());
      if (carryRes.salvagedCredits > 0) {
        this.metaState.credits += carryRes.salvagedCredits;
      }
      this.lastRunSummary = {
        outcome: "extract",
        waveReached: this.wave,
        runStats: Object.assign({}, this.runStats),
        kept: carryRes.kept,
        wiped: carryRes.wiped,
        salvagedCredits: carryRes.salvagedCredits || 0,
        facilityLevels: Object.assign({}, this.metaState.facilityLevels),
      };
      this.phase = "extract";
      this.battle = null;
      this.bus.emit("run_extract", this.lastRunSummary);
      return { ok: true, summary: this.lastRunSummary };
    }

    // ==================== 调试与数值验证面板辅助 ====================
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

    debugTogglePerception(enabled) {
      this.perceptionOverride = enabled != null ? Boolean(enabled) : !this.perceptionOverride;
      if (this.battle) this.battle.perceptionEnabled = this.perceptionOverride;
      this.bus.emit("debug_action", { action: "toggle_perception", enabled: this.perceptionOverride });
      return { ok: true, enabled: this.perceptionOverride };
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
      this.wave = snap.wave;
      this.playerHp = snap.playerHp;
      this.encounterOverrideId = snap.encounterOverrideId;
      this.prepHands = Object.assign({}, snap.prepHands);
      this.backpack.restore(snap.backpack);
      this.stash = snap.stash.map((it) => Object.assign({}, it));
      this.pendingLoot = [];
      this.battle = null;
      this.phase = "prep";
      this.bus.emit("debug_action", { action: "reset_battle", wave: this.wave });
      return { ok: true, wave: this.wave };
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
      return {
        phase: this.phase,
        wave: this.wave,
        encounterPreview: encInfo.encounter,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        credits: this.metaState.credits,
        metaBonuses: this.getMetaBonuses(),
        perceptionEnabled: this.perceptionOverride,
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
