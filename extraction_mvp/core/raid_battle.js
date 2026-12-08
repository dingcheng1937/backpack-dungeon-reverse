/* ============================================================
 * extraction_mvp/core/raid_battle.js —— 搜打撤战斗包装器（零 DOM）
 *
 * 组合复用 original_restore/core/battle_engine.js（不修改原版内核）：
 *   - 100% 保留原版双层包裹球道、触发孔、Buff 接线、21 遗物、敌人词条与技能意图、战中消耗品
 *   - 叠加搜打撤专属能力：区域深度动态怪物缩放 + 战中「应急撤离」指令
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      BattleEngine: require("../../original_restore/core/battle_engine.js").BattleEngine,
    };
  } else {
    deps = {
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

  const { BattleEngine } = deps;

  function scaleEncounterForZone(encounter, zone, depth) {
    const clone = JSON.parse(JSON.stringify(encounter));
    const zoneBaseDepth = (zone.index - 1) * 2 + 1;
    const depthDelta = Math.max(0, (depth || zoneBaseDepth) - zoneBaseDepth);
    const hpMult = (zone.hpScale || 1) * (1 + depthDelta * 0.12);
    const dmgMult = (zone.dmgScale || 1) * (1 + depthDelta * 0.08);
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
      this.retreated = false;
      this.retreatInfo = null;
      this.scaledEncounter = scaleEncounterForZone(o.encounter, o.zone, o.depth);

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

    step(dt) {
      if (this.retreated) return this.snapshot();
      return this.engine.step(dt);
    }

    pause() {
      if (this.retreated) return false;
      return this.engine.pause();
    }

    resume() {
      if (this.retreated) return false;
      return this.engine.resume();
    }

    setSpeedScale(scale) {
      return this.engine.setSpeedScale(scale);
    }

    selectEnemy(uid) {
      return this.engine.selectEnemy(uid);
    }

    useBattleConsumable(uid) {
      if (this.retreated) return { ok: false, reason: "已撤离战斗" };
      return this.engine.useBattleConsumable(uid);
    }

    // 战中应急撤离：保住已装在双层包裹上的装备，扣除轻度逃生擦伤（最低留 1 HP），由主控按 keepRatio 结算行囊损耗
    emergencyRetreat(keepRatio, hpPenaltyPct) {
      if (this.retreated) return { ok: false, reason: "已撤离" };
      const st = this.engine.sm.state;
      if (st !== "running" && st !== "paused") {
        return { ok: false, reason: "战斗已结束，无法应急撤离" };
      }
      this.engine.pause();
      const chip = Math.max(1, Math.round(this.engine.player.maxHp * (hpPenaltyPct ?? 0.12)));
      const nextHp = Math.max(1, this.engine.player.hp - chip);
      const actualChip = Math.max(0, this.engine.player.hp - nextHp);
      this.engine.player.hp = nextHp;
      this.retreated = true;
      this.retreatInfo = {
        outcome: "retreated",
        hpPenalty: actualChip,
        hpRemaining: nextHp,
        keepRatio: keepRatio ?? 0.60,
        time: +this.engine.time.toFixed(2),
      };
      this.engine.bus.emit("battle:retreat", { ...this.retreatInfo });
      return { ok: true, ...this.retreatInfo };
    }

    getStateName() {
      if (this.retreated) return "retreated";
      return this.engine.sm.state;
    }

    snapshot() {
      const snap = this.engine.snapshot();
      return {
        ...snap,
        state: this.retreated ? "retreated" : snap.state,
        zoneId: this.zone.id,
        zoneName: this.zone.name,
        depth: this.depth,
        isBoss: this.isBoss,
        encounterName: this.scaledEncounter.name,
        retreatInfo: this.retreatInfo,
      };
    }
  }

  return { RaidBattle, scaleEncounterForZone };
});
