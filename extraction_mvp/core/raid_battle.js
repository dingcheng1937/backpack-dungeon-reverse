/* ============================================================
 * extraction_mvp/core/raid_battle.js —— 搜打撤战斗包装器（v2.0 零 DOM）
 *
 * v2.0 核心战斗张力：
 *   1) 深入贪心倍率同步缩放敌方血量与攻击力（贪得越深，怪物越凶）
 *   2) 废除一键无伤逃跑，改为「读条脱战（撑完 1 整圈球道）」：
 *        - 点击启动后进入 escaping 读条态，所有攻击武器暂停触发，护盾/防御/饰品/药水仍可保命
 *        - 敌方继续攻击与施法；若在撑完 1 整圈前 HP 归零则当场战死全损！
 *        - 撑满 100%（1 整圈）成功破围：保住已装武器装备与安全箱，丢弃全部未保护随身行囊
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      GridKit: require("../../portable_kit/lib/grid.js"),
      BattleEngine: require("../../original_restore/core/battle_engine.js").BattleEngine,
    };
  } else {
    deps = {
      GridKit: root.GridKit,
      BattleEngine: root.OriginalCore.BattleEngine,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionCore = root.ExtractionCore || {};
  root.ExtractionCore.RaidBattle = api.RaidBattle;
  root.ExtractionCore.scaleEncounterForZone = api.scaleEncounterForZone;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { GridKit, BattleEngine } = deps;

  function scaleEncounterForZone(encounter, zone, depth, greedTier) {
    const clone = JSON.parse(JSON.stringify(encounter));
    const zoneBaseDepth = (zone.index - 1) * 2 + 1;
    const depthDelta = Math.max(0, (depth || zoneBaseDepth) - zoneBaseDepth);
    const gt = greedTier || { enemyHpBonus: 0, enemyDmgBonus: 0 };
    const hpMult = (zone.hpScale || 1) * (1 + depthDelta * 0.12) * (1 + (gt.enemyHpBonus || 0));
    const dmgMult = (zone.dmgScale || 1) * (1 + depthDelta * 0.08) * (1 + (gt.enemyDmgBonus || 0));
    clone.enemies = (clone.enemies || []).map((e) => ({
      ...e,
      maxHp: Math.max(12, Math.round((e.maxHp || 30) * hpMult)),
      damage: Math.max(2, Math.round((e.damage || 4) * dmgMult)),
    }));
    clone.scaledHpMult = +hpMult.toFixed(2);
    clone.scaledDmgMult = +dmgMult.toFixed(2);
    return clone;
  }

  class RaidBattle {
    constructor(opts) {
      const o = opts || {};
      this.zone = o.zone;
      this.depth = o.depth || 1;
      this.isBoss = Boolean(o.isBoss);
      this.isExtractionPatrol = Boolean(o.isExtractionPatrol);
      this.greedTier = o.greedTier || { label: "稳健层", mult: 1.0, enemyHpBonus: 0, enemyDmgBonus: 0 };
      this.escapeDamageReducePct = o.escapeDamageReducePct || 0;
      this.channelEscapeLoops = o.channelEscapeLoops || 1;

      this.escaped = false;
      this.channelEscape = {
        active: false,
        startProgress: 0,
        progressEdges: 0,
        requiredEdges: 0,
        ratio: 0,
        completed: false,
      };
      this._savedTriggerLookup = null;
      this._savedEnemyDamages = null;

      this.scaledEncounter = scaleEncounterForZone(o.encounter, o.zone, o.depth, this.greedTier);

      this.engine = new BattleEngine({
        bus: o.bus,
        itemsById: o.itemsById,
        floor: o.depth || 1,
        encounter: this.scaledEncounter,
        seed: o.seed,
        bagRegistry: o.bagRegistry,
        triggerRegistry: o.triggerRegistry,
        counterValues: o.counterValues,
        speedScale: o.speedScale || 1,
        minLoopTime: o.minLoopTime ?? 2.0,
        playerHp: o.playerHp,
        playerMaxHp: o.playerMaxHp,
        maxStamina: o.maxStamina,
        staminaRegenRate: o.staminaRegenRate,
        baseBallSpeed: o.baseBallSpeed,
        permanentBattleStartStatuses: o.permanentBattleStartStatuses,
        bags: o.bags,
        items: o.items,
        relics: o.relics,
        unlockedGridCells: o.unlockedGridCells,
        ballTrackIndex: o.ballTrackIndex,
      });
    }

    start() {
      return this.engine.start();
    }

    // 启动「撑完 1 整圈球道读条脱战」：抑制攻击武器触发、保留防具/饰品/药水，敌火继续轰击！
    startChannelEscape() {
      if (this.escaped) return { ok: false, reason: "已成功脱战" };
      if (this.channelEscape.active) return { ok: false, reason: "已在读条脱战中" };
      const st = this.engine.sm.state;
      if (st !== "running" && st !== "paused") {
        return { ok: false, reason: "战斗已结束，无法启动脱战" };
      }
      if (st === "paused") this.engine.resume();

      const trackLen = Math.max(6, (this.engine.track && this.engine.track.length) || 8);
      const req = Math.round(trackLen * this.channelEscapeLoops * 10) / 10;
      this.channelEscape = {
        active: true,
        startProgress: this.engine.runner.progress,
        progressEdges: 0,
        requiredEdges: req,
        ratio: 0,
        completed: false,
      };

      // 敌方察觉玩家转身逃跑，立即警觉前压（攻击条推进 35%，杜绝残血 0 秒白嫖）
      for (const en of this.engine.enemies) {
        if (en.alive) en.attackTimer = Math.min(en.cooldown * 0.92, en.attackTimer + en.cooldown * 0.35);
      }

      // 读条期间武器不再主动挥砍，仅防御/辅助/饰品触发与战中喝药继续保命
      this._savedTriggerLookup = this.engine.triggerLookup;
      const defensiveOnly = (this.engine.triggerEntries || []).filter((e) => e.def && e.def.type !== "weapon");
      this.engine.triggerLookup = GridKit.buildTriggerLookup(defensiveOnly);

      // 若已建设「蒸馏工坊」提供脱战减伤，则读条期间按比例降低敌方攻击伤害
      if (this.escapeDamageReducePct > 0) {
        this._savedEnemyDamages = new Map();
        for (const en of this.engine.enemies) {
          this._savedEnemyDamages.set(en.uid, en.damage);
          en.damage = Math.max(1, Math.round(en.damage * (1 - this.escapeDamageReducePct)));
        }
      }

      this.engine.bus.emit("battle:escape_started", { requiredEdges: req, trackLen });
      return { ok: true, requiredEdges: req };
    }

    cancelChannelEscape() {
      if (!this.channelEscape.active || this.escaped) return { ok: false, reason: "未在读条脱战中" };
      this._restoreFromEscapeMode();
      this.channelEscape = {
        active: false,
        startProgress: 0,
        progressEdges: 0,
        requiredEdges: 0,
        ratio: 0,
        completed: false,
      };
      this.engine.bus.emit("battle:escape_cancelled", {});
      return { ok: true };
    }

    _restoreFromEscapeMode() {
      if (this._savedTriggerLookup) {
        this.engine.triggerLookup = this._savedTriggerLookup;
        this._savedTriggerLookup = null;
      }
      if (this._savedEnemyDamages) {
        for (const en of this.engine.enemies) {
          if (this._savedEnemyDamages.has(en.uid)) en.damage = this._savedEnemyDamages.get(en.uid);
        }
        this._savedEnemyDamages = null;
      }
    }

    step(dt) {
      if (this.escaped) return this.snapshot();
      const prevProg = this.engine.runner.progress;
      const prevLoops = this.engine.stats.loops || 0;
      const trackLen = Math.max(1, (this.engine.track && this.engine.track.length) || 8);

      this.engine.step(dt);

      const st = this.engine.sm.state;
      if (st === "defeat" || st === "victory") {
        if (this.channelEscape.active) {
          this._restoreFromEscapeMode();
          this.channelEscape.active = false;
        }
        return this.snapshot();
      }

      if (this.channelEscape.active && st === "running") {
        const deltaLoops = (this.engine.stats.loops || 0) - prevLoops;
        const deltaEdges = Math.max(0, deltaLoops * trackLen + (this.engine.runner.progress - prevProg));
        this.channelEscape.progressEdges = +(this.channelEscape.progressEdges + deltaEdges).toFixed(2);
        this.channelEscape.ratio = Math.min(1, +(this.channelEscape.progressEdges / Math.max(1, this.channelEscape.requiredEdges)).toFixed(3));
        if (this.channelEscape.progressEdges >= this.channelEscape.requiredEdges) {
          this._restoreFromEscapeMode();
          this.channelEscape.active = false;
          this.channelEscape.completed = true;
          this.escaped = true;
          this.engine.pause();
          this.engine.bus.emit("battle:escape_complete", {
            hpRemaining: this.engine.player.hp,
            time: +this.engine.time.toFixed(2),
          });
        }
      }
      return this.snapshot();
    }

    pause() {
      if (this.escaped) return false;
      return this.engine.pause();
    }

    resume() {
      if (this.escaped) return false;
      return this.engine.resume();
    }

    setSpeedScale(scale) {
      return this.engine.setSpeedScale(scale);
    }

    selectEnemy(uid) {
      return this.engine.selectEnemy(uid);
    }

    useBattleConsumable(uid) {
      if (this.escaped) return { ok: false, reason: "已脱战" };
      return this.engine.useBattleConsumable(uid);
    }

    getStateName() {
      if (this.escaped) return "escaped";
      return this.engine.sm.state;
    }

    snapshot() {
      const snap = this.engine.snapshot();
      return {
        ...snap,
        state: this.escaped ? "escaped" : snap.state,
        zoneId: this.zone.id,
        zoneName: this.zone.name,
        depth: this.depth,
        isBoss: this.isBoss,
        isExtractionPatrol: this.isExtractionPatrol,
        greedTier: this.greedTier,
        encounterName: this.scaledEncounter.name,
        channelEscape: { ...this.channelEscape },
      };
    }
  }

  return { RaidBattle, scaleEncounterForZone };
});
