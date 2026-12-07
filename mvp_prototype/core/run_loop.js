/* ============================================================
 * mvp_prototype/core/run_loop.js —— Roguelite 单局循环控制器（零 DOM）
 *
 * 串联全部核心系统：
 *   PREP (整备/背包整理与合成)
 *     → BATTLE (2D 左右对位半自动战斗)
 *     → REWARD (胜利战利品领取 → 下一波 PREP)
 *     或 DEFEAT (战败结算 → 按 carryPolicy 清零重开，保留跨局统计)
 *
 * 同时提供轻量调试辅助：一键添加材料/战术包、一键修武器、战前快照重置战斗、切换敌群。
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
      this.skillsList = o.skillsList;
      this.skillsById = o.skillsById;
      this.enemiesById = o.enemiesById;
      this.encounters = o.encounters;
      this.encounterScaling = o.encounterScaling || { hpPerLoop: 0.25, damagePerLoop: 0.15 };

      this.hooks = createDefaultHooks(o.hooks);
      this.bus = o.bus || new EventBus({ maxHistory: 400 });

      this.baseSeed = String(o.seed || this.config.defaultSeed || "mvp-001");
      this.uidCounter = 0;

      // 跨局基础测试统计（重开循环时保留）
      this.metaStats = {
        runsStarted: 0,
        totalWins: 0,
        totalDefeats: 0,
        bestWaveCleared: 0,
        totalCrafts: 0,
        totalDamageDealt: 0,
        totalWeaponsBroken: 0,
      };

      this.phase = "prep"; // "prep" | "battle" | "reward" | "defeat"
      this.wave = 1;
      this.encounterOverrideId = null;
      this.playerHp = this.config.player.maxHp;
      this.playerMaxHp = this.config.player.maxHp;
      this.stash = [];
      this.pendingLoot = [];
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
        damageDealt: 0,
        consumablesUsed: 0,
        weaponsBroken: 0,
        interrupts: 0,
      };
    }

    // ==================== 单局生命周期 ====================
    startNewRun(opts) {
      const o = opts || {};
      if (o.seed) this.baseSeed = String(o.seed);
      this.metaStats.runsStarted += 1;

      this.rng = new RNG(`${this.baseSeed}::run${this.metaStats.runsStarted}`);
      this.lootRng = this.rng.fork("loot");

      this.phase = "prep";
      this.wave = 1;
      this.encounterOverrideId = null;
      this.playerMaxHp = this.config.player.maxHp;
      this.playerHp = this.playerMaxHp;
      this.pendingLoot = [];
      this.battle = null;
      this.battleStartSnapshot = null;
      this.runStats = this._emptyRunStats();

      this.backpack = new BackpackGrid({
        cols: this.config.backpack.cols,
        rows: this.config.backpack.rows,
        itemsById: this.itemsById,
        hooks: this.hooks,
      });
      this.stash = [];

      // 填充开局默认装备
      const starter = this.config.starterLoadout || { backpack: [], stash: [] };
      for (const entry of starter.backpack || []) {
        const def = this.itemsById[entry.itemId];
        if (!def) continue;
        const inst = createItemInstance(def, this._nextUid("bp"));
        this.backpack.place(inst, entry.x, entry.y, entry.rot || 0);
      }
      for (const itemId of starter.stash || []) {
        const def = this.itemsById[itemId];
        if (!def) continue;
        this.stash.push(createItemInstance(def, this._nextUid("st")));
      }

      // 战败保留下来的物品（如 keep_on_fail 图纸）放回暂存区
      for (const kept of o.carriedItems || []) {
        const def = this.itemsById[kept.itemId];
        if (!def) continue;
        this.stash.push(createItemInstance(def, this._nextUid("keep")));
      }

      this.bus.emit("run_started", {
        runNumber: this.metaStats.runsStarted,
        seed: this.baseSeed,
        carriedCount: (o.carriedItems || []).length,
      });
    }

    restartAfterDefeat() {
      const carried = (this.lastRunSummary && this.lastRunSummary.kept) || [];
      this.lastRunSummary = null;
      this.startNewRun({ carriedItems: carried });
      return { ok: true, carriedCount: carried.length };
    }

    // ==================== 整备期：背包拖拽 / 旋转 / 暂存互转 ====================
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
      this.stash.push(removed);
      this.bus.emit("backpack_changed", { action: "to_stash", uid });
      return { ok: true, item: removed };
    }

    // 整备阶段手动使用可用消耗品（如急救绷带、应急修补包）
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

    // ==================== 合成系统 ====================
    getRecipeList() {
      return Crafting.listRecipes(this.recipes, this.itemsById, this.backpack, this.stash);
    }

    craft(recipeId) {
      if (this.phase !== "prep") return { ok: false, reason: "仅整备阶段可进行拼装合成" };
      const res = Crafting.craftRecipe({
        recipeId,
        recipes: this.recipes,
        itemsById: this.itemsById,
        backpack: this.backpack,
        stash: this.stash,
        nextUid: () => this._nextUid("cr"),
      });
      if (!res.ok) return res;
      this.runStats.craftsDone += 1;
      this.metaStats.totalCrafts += 1;
      this.bus.emit("item_crafted", {
        recipeId,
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
        if (custom) {
          return { encounter: custom, scaleHp: 1, scaleDmg: 1 };
        }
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

      // 保存开战前快照（供调试面板“重置当前战斗”）
      this.battleStartSnapshot = {
        wave: this.wave,
        playerHp: this.playerHp,
        encounterOverrideId: this.encounterOverrideId,
        backpack: this.backpack.snapshot(),
        stash: this.stash.map((it) => Object.assign({}, it)),
      };

      const { encounter, scaleHp, scaleDmg } = this.getCurrentEncounterInfo();
      const combatRng = this.rng.fork(`wave_${this.wave}_${Date.now ? this.uidCounter : 0}`);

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
        this.runStats.consumablesUsed += m.consumablesUsed;
        this.runStats.weaponsBroken += m.weaponsBroken;
        this.runStats.interrupts += m.interrupts;
        this.metaStats.totalDamageDealt += m.totalDamageDealt;
        this.metaStats.totalWeaponsBroken += m.weaponsBroken;

        if (this.battle.outcome === "victory") {
          this.runStats.wavesCleared += 1;
          this.metaStats.totalWins += 1;
          if (this.wave > this.metaStats.bestWaveCleared) {
            this.metaStats.bestWaveCleared = this.wave;
          }
          // 战间少量回复
          const heal = (this.config.reward && this.config.reward.healBetweenWaves) || 0;
          if (heal > 0) {
            this.playerHp = Math.min(this.playerMaxHp, this.playerHp + heal);
          }
          this.pendingLoot = this._rollRewardLoot();
          this.phase = "reward";
          this.bus.emit("reward_ready", {
            waveCleared: this.wave,
            healBetweenWaves: heal,
            loot: this.pendingLoot.map((it) => ({
              uid: it.uid,
              itemId: it.itemId,
              name: this.itemsById[it.itemId].name,
            })),
          });
        } else {
          this.metaStats.totalDefeats += 1;
          const carryRes = this.hooks.resolveRunEndCarryOver(this, "defeat", this.itemsById);
          this.lastRunSummary = {
            waveReached: this.wave,
            runStats: Object.assign({}, this.runStats),
            kept: carryRes.kept,
            wiped: carryRes.wiped,
          };
          this.phase = "defeat";
          this.bus.emit("run_defeat", this.lastRunSummary);
        }
      }
    }

    _rollRewardLoot() {
      const rCfg = this.config.reward;
      const count = (rCfg && rCfg.dropCount) || 3;
      const pool = (rCfg && rCfg.pool) || [];
      const loot = [];
      for (let i = 0; i < count; i++) {
        const pick = this.lootRng.weighted(pool);
        if (!pick) continue;
        const def = this.itemsById[pick.itemId];
        if (!def) continue;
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

    // ==================== 调试与数值验证辅助 ====================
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

    debugRepairAll() {
      const count = this.backpack.repairAllFull();
      if (this.battle && !this.battle.finished) {
        this.battle._syncActiveWeapon(false);
      }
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

    // 返回用于 UI 渲染的只读视图数据
    getState() {
      const encInfo = this.getCurrentEncounterInfo();
      return {
        phase: this.phase,
        wave: this.wave,
        encounterPreview: encInfo.encounter,
        playerHp: this.playerHp,
        playerMaxHp: this.playerMaxHp,
        synergy: this.backpack.computeSynergies(),
        activeWeapon: this.battle
          ? this.battle.getActiveWeaponInfo()
          : this._previewActiveWeapon(),
        backpackEntries: this.backpack.entries,
        stash: this.stash,
        pendingLoot: this.pendingLoot,
        recipes: this.getRecipeList(),
        battle: this.battle ? this.battle.getSnapshot() : null,
        runStats: this.runStats,
        metaStats: this.metaStats,
        lastRunSummary: this.lastRunSummary,
      };
    }

    _previewActiveWeapon() {
      const w = this.backpack.getActiveWeapon();
      if (!w) {
        return { isFallback: true, name: this.config.fallbackAttack.name, icon: "✊" };
      }
      const def = this.itemsById[w.itemId];
      return {
        isFallback: false,
        uid: w.uid,
        name: def.name,
        icon: def.icon,
        durability: w.durability,
        maxDurability: w.maxDurability,
        charges: w.charges,
        maxCharges: w.maxCharges,
      };
    }
  }

  return { GameController };
});
