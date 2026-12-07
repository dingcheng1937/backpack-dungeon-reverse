/* ============================================================
 * vertical_slice/core/battle_session.js —— 多时钟实时战斗内核（零 DOM）
 *
 * 消费 portable_kit/lib/：
 *   - ShapeKit        : 物品绝对触发孔与 Buff 点几何
 *   - GridKit         : buildTriggerLookup / edgeMidpoint / LayeredGrid
 *   - TrackRunnerKit  : TrackRunner 连续跑圈、加速、拐角、最短圈时限速
 *   - DamageKit       : StatusHolder / DamagePipeline / buildBuffPackages
 *   - RNGKit          : 独立战斗子流（暴击 100% 可复现）
 *   - EventKit        : EventBus + StateMachine（所有表现层只订阅事件）
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      ShapeKit: require("../../portable_kit/lib/shape.js"),
      GridKit: require("../../portable_kit/lib/grid.js"),
      TrackRunnerKit: require("../../portable_kit/lib/track_runner.js"),
      DamageKit: require("../../portable_kit/lib/damage.js"),
      RNGKit: require("../../portable_kit/lib/rng.js"),
      EventKit: require("../../portable_kit/lib/events.js"),
      SliceData: require("../data/slice_data.js"),
    };
  } else {
    deps = {
      ShapeKit: root.ShapeKit,
      GridKit: root.GridKit,
      TrackRunnerKit: root.TrackRunnerKit,
      DamageKit: root.DamageKit,
      RNGKit: root.RNGKit,
      EventKit: root.EventKit,
      SliceData: root.SliceData,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.SliceBattle = api;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";
  const {
    ShapeKit,
    GridKit,
    TrackRunnerKit,
    DamageKit,
    RNGKit,
    EventKit,
    SliceData,
  } = deps;

  const DOT_TICK_INTERVAL = 1.5; // 中毒 / 燃烧每 1.5 秒独立结算一次

  class BattleSession {
    constructor(opts) {
      const o = opts || {};
      this.bus = o.bus || new EventKit.EventBus({ maxLog: 400 });
      this.sm = new EventKit.StateMachine("ready", {
        ready: { start: "running" },
        running: { pause: "paused", win: "victory", lose: "defeat" },
        paused: { resume: "running", win: "victory", lose: "defeat" },
      });

      this.floorConfig = o.floorConfig || SliceData.FLOORS[0];
      this.seed = String(o.seed || "slice-seed");
      this.rng = new RNGKit.RNG(this.seed).fork(`battle::f${this.floorConfig.floor}`);
      this.time = 0;

      // 玩家状态
      this.player = {
        hp: o.playerHp ?? SliceData.INITIAL_RUN.playerHp,
        maxHp: o.playerMaxHp ?? SliceData.INITIAL_RUN.playerMaxHp,
        stamina: o.maxStamina ?? SliceData.INITIAL_RUN.maxStamina,
        maxStamina: o.maxStamina ?? SliceData.INITIAL_RUN.maxStamina,
        staminaRegenRate: o.staminaRegenRate ?? SliceData.INITIAL_RUN.staminaRegenRate,
        statuses: new DamageKit.StatusHolder(),
      };
      this.player.statuses.add("mana", 2); // 开局给 2 点法力，法杖可直接生效

      // 敌人状态
      const eCfg = this.floorConfig.enemy;
      this.enemy = {
        id: eCfg.id,
        name: eCfg.name,
        hp: eCfg.maxHp,
        maxHp: eCfg.maxHp,
        attack: eCfg.attack,
        attackInterval: eCfg.attackInterval,
        attackTimer: 0,
        skillInterval: eCfg.skillInterval || 0,
        skillTimer: 0,
        skill: eCfg.skill || null,
        statuses: new DamageKit.StatusHolder(),
      };
      if (eCfg.initialArmor > 0) this.enemy.statuses.add("armor", eCfg.initialArmor);

      this.dotTimers = { playerPoison: 0, playerBurn: 0, enemyPoison: 0, enemyBurn: 0 };

      // 快照：背包、上层物品、遗物、轨道
      this.bags = (o.bags || []).map((b) => ({ ...b }));
      this.items = (o.items || []).map((it) => ({ ...it }));
      this.relics = (o.relics || []).map((r) => ({ ...r }));
      this.bagByUid = new Map(this.bags.map((b) => [b.uid, b]));

      // 重建分层网格、球道、O(1) 触发查找表、Buff 包
      this.grid = new GridKit.LayeredGrid();
      for (const b of this.bags) {
        const def = SliceData.ITEMS[b.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern, b.rotation || 0, b.x, b.y);
        this.grid.addBase(b.uid, g.cells);
      }

      const triggerEntries = [];
      const buffPoints = [];
      for (const it of this.items) {
        const def = SliceData.ITEMS[it.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern, it.rotation || 0, it.x, it.y);
        if (!this.grid.addTop(it.uid, g.cells).ok) continue;
        if (g.triggers.length > 0 && def.trigger) {
          triggerEntries.push({ uid: it.uid, id: it.id, def, triggers: g.triggers, cells: g.cells });
        }
        for (const bp of g.buffPoints) {
          buffPoints.push({ ownerUid: it.uid, x: bp.x, y: bp.y, buffType: bp.buffType });
        }
      }

      this.tracks = this.grid.tracks();
      this.trackIndex = Math.min(Math.max(0, o.ballTrackIndex || 0), Math.max(0, this.tracks.length - 1));
      this.track = this.tracks[this.trackIndex] || [];
      this.triggerLookup = GridKit.buildTriggerLookup(triggerEntries);
      this.buffLinks = this.grid.buffLinks(buffPoints);
      this.buffPackages = DamageKit.buildBuffPackages(this.buffLinks, SliceData.BUFF_RULES);

      this.pipeline = new DamageKit.DamagePipeline(o.multipliers || { floor: 1 });
      this.runner = new TrackRunnerKit.TrackRunner({
        track: this.track,
        baseSpeed: o.baseBallSpeed ?? SliceData.INITIAL_RUN.baseBallSpeed,
        minLoopTime: o.minLoopTime ?? SliceData.INITIAL_RUN.minLoopTime,
        edgeSpeedBonus: (edge) => {
          const bag = this.bagByUid.get(edge.uid);
          const eff = bag && SliceData.ITEMS[bag.id]?.bagEffect;
          if (!eff) return 0;
          if (eff.type === "speed") return eff.value || 0;
          if (eff.type === "speed_and_stamina") return eff.speed || 0;
          return 0;
        },
      });
      this.runner.setStartProgress(o.ballEdgeIndex || 0);

      this.stats = {
        totalDamage: 0,
        dotDamage: 0,
        damageTaken: 0,
        triggers: 0,
        triggerFails: 0,
        crits: 0,
        corners: 0,
        loops: 0,
        duration: 0,
      };
    }

    get state() { return this.sm.state; }

    start() {
      if (!this.track.length) return { ok: false, reason: "轨道为空，请先摆放至少一个背包" };
      const r = this.sm.send("start");
      if (!r.ok) return r;
      this.bus.emit("battle:start", {
        floor: this.floorConfig.floor,
        enemy: this.enemy.name,
        trackLength: this.track.length,
        buffPackages: this.buffPackages,
      });
      return { ok: true };
    }

    pause() { return this.sm.send("pause"); }
    resume() { return this.sm.send("resume"); }

    step(dt) {
      if (this.sm.state !== "running" || dt <= 0) return null;
      this.time += dt;
      this.stats.duration = this.time;

      // 1. 体力按最大体力百分比持续回复（对齐 BattleManager @73731）
      this.player.stamina = Math.min(
        this.player.maxStamina,
        this.player.stamina + this.player.maxStamina * this.player.staminaRegenRate * dt
      );

      // 2. 连续球道推进
      const move = this.runner.update(dt, this.time);

      // 3. 拐角事件（对齐 BattleManager @73869）
      for (const corner of move.turnedCorners) {
        this.stats.corners++;
        this._handleCorner(corner);
      }

      // 4. O(1) 触发孔匹配与结算（对齐 BattleManager @73921）
      for (const edgeIdx of move.triggeredEdges) {
        const edge = this.track[edgeIdx];
        if (!edge) continue;
        const hits = this.triggerLookup.get(`${edge.x},${edge.y},${edge.side}`);
        if (!hits) continue;
        for (const h of hits) {
          this._executeWeaponTrigger(h.item, edge);
          if (this._checkBattleEnd()) return this.snapshot();
        }
      }

      // 5. 圈完成结算（遗物逐圈加速等）
      if (move.loopCompleted) {
        this.stats.loops++;
        this._handleLoopComplete();
      }

      // 6. 时间轴状态结算（中毒/燃烧）
      this._tickDots(dt);
      if (this._checkBattleEnd()) return this.snapshot();

      // 7. 敌人攻速条与周期技能
      this._tickEnemy(dt);
      this._checkBattleEnd();

      return this.snapshot();
    }

    _handleCorner(corner) {
      // 折角战术包效果
      const bag = this.bagByUid.get(corner.edge.uid);
      const bagEff = bag && SliceData.ITEMS[bag.id]?.bagEffect;
      if (bagEff && bagEff.type === "turn_armor") {
        this.player.statuses.add("armor", bagEff.value);
      }
      // 遗物拐角效果
      for (const r of this.relics) {
        const eff = SliceData.ITEMS[r.id]?.relicEffect;
        if (!eff) continue;
        if (eff.type === "strength_on_turn") {
          this.player.statuses.add("strength", eff.value);
        } else if (eff.type === "loop_speed_and_turn_boost") {
          this.runner.addSpeedBoost("relic_turn", eff.turnDuration, eff.turnBoost, this.time);
        }
      }
      this.bus.emit("battle:corner", {
        edge: corner.edge,
        corners: this.stats.corners,
        strength: this.player.statuses.get("strength"),
        armor: this.player.statuses.get("armor"),
      });
    }

    _handleLoopComplete() {
      for (const r of this.relics) {
        const eff = SliceData.ITEMS[r.id]?.relicEffect;
        if (!eff) continue;
        if (eff.type === "loop_speed_bonus") {
          this.runner.addLoopSpeedBonus(r.id, eff.value, eff.max);
        } else if (eff.type === "loop_speed_and_turn_boost") {
          this.runner.addLoopSpeedBonus(r.id, eff.loopBonus, eff.max);
        }
      }
      this.bus.emit("battle:loop", {
        loops: this.stats.loops,
        speed: this.runner.getCurrentSpeed(),
        lastLoopTime: this.runner.getLastLoopTime(),
      });
    }

    _executeWeaponTrigger(entry, edge) {
      const tr = entry.def.trigger;
      const pack = this.buffPackages[entry.uid] || {};

      // 先补 Buff 提供的法力（○ 点）
      if (pack.mana) this.player.statuses.add("mana", pack.mana);

      // 体力与法力检查
      if (tr.staminaCost && this.player.stamina < tr.staminaCost) {
        this.stats.triggerFails++;
        this.bus.emit("battle:trigger_fail", { uid: entry.uid, name: entry.def.name, reason: "体力不足", edge });
        return;
      }
      if (tr.manaCost && !this.player.statuses.canAfford({ mana: tr.manaCost })) {
        this.stats.triggerFails++;
        this.bus.emit("battle:trigger_fail", { uid: entry.uid, name: entry.def.name, reason: "法力不足", edge });
        return;
      }

      if (tr.staminaCost) this.player.stamina -= tr.staminaCost;
      if (tr.manaCost) this.player.statuses.consume({ mana: tr.manaCost });

      // 背包上方触发效果（护甲 / 回体力）
      const underBagUid = this.grid.base.ownerOf(edge.x, edge.y);
      const underBag = this.bagByUid.get(underBagUid);
      const bagEff = underBag && SliceData.ITEMS[underBag.id]?.bagEffect;
      if (bagEff?.type === "armor_on_trigger") this.player.statuses.add("armor", bagEff.value);
      if (bagEff?.type === "speed_and_stamina") {
        this.player.stamina = Math.min(this.player.maxStamina, this.player.stamina + bagEff.stamina);
      }

      // 暴击判定（确定性 RNG）
      const critChance = Math.min(100, (tr.critRate || 0) + (pack.critChance || 0));
      const crit = this.rng.chance(critChance / 100);
      const critDamage = (tr.critDamage || 175) + (pack.critDamageBonus || 0);

      // 加法区：玩家力量 + 武器 Buff 力量（仅物理或全伤按配置）
      const flatBonus = (tr.damageType === "physical" ? this.player.statuses.get("strength") : 0) + (pack.strength || 0);
      const enemyArmor = this.enemy.statuses.get("armor");
      const dmgRes = this.pipeline.compute(tr.damage, {
        flatBonus,
        crit,
        critDamage,
        armor: tr.damageType === "magic" ? 0 : enemyArmor, // 魔法伤害无视护甲
      });

      if (dmgRes.blocked > 0) this.enemy.statuses.remove("armor", dmgRes.blocked);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmgRes.amount);

      if (tr.applyEnemyStatus) {
        for (const [st, stacks] of Object.entries(tr.applyEnemyStatus)) {
          this.enemy.statuses.add(st, stacks);
        }
      }

      this.stats.triggers++;
      this.stats.totalDamage += dmgRes.amount;
      if (crit) this.stats.crits++;

      this.bus.emit("battle:trigger", {
        uid: entry.uid,
        id: entry.id,
        name: entry.def.name,
        edge,
        damage: dmgRes.amount,
        blocked: dmgRes.blocked,
        crit,
        formula: dmgRes.breakdown.formula,
        appliedStatus: tr.applyEnemyStatus || null,
        enemyHp: this.enemy.hp,
      });
    }

    _tickDots(dt) {
      const applyDot = (target, side, type, timerKey) => {
        const stacks = target.statuses.get(type);
        if (stacks <= 0) { this.dotTimers[timerKey] = 0; return; }
        this.dotTimers[timerKey] += dt;
        while (this.dotTimers[timerKey] >= DOT_TICK_INTERVAL) {
          this.dotTimers[timerKey] -= DOT_TICK_INTERVAL;
          const cur = target.statuses.get(type);
          if (cur <= 0) break;
          target.hp = Math.max(0, target.hp - cur);
          target.statuses.remove(type, 1);
          if (side === "enemy") {
            this.stats.totalDamage += cur;
            this.stats.dotDamage += cur;
          } else {
            this.stats.damageTaken += cur;
          }
          this.bus.emit("battle:dot", { side, type, damage: cur, hp: target.hp });
          if (target.hp <= 0) break;
        }
      };
      applyDot(this.enemy, "enemy", "poison", "enemyPoison");
      applyDot(this.enemy, "enemy", "burn", "enemyBurn");
      applyDot(this.player, "player", "poison", "playerPoison");
      applyDot(this.player, "player", "burn", "playerBurn");
    }

    _tickEnemy(dt) {
      if (this.enemy.hp <= 0) return;
      this.enemy.attackTimer += dt;
      if (this.enemy.attackTimer >= this.enemy.attackInterval) {
        this.enemy.attackTimer -= this.enemy.attackInterval;
        const playerArmor = this.player.statuses.get("armor");
        const blocked = Math.min(playerArmor, this.enemy.attack);
        if (blocked > 0) this.player.statuses.remove("armor", blocked);
        const dmg = Math.max(0, this.enemy.attack - blocked);
        this.player.hp = Math.max(0, this.player.hp - dmg);
        this.stats.damageTaken += dmg;
        this.bus.emit("battle:enemy_attack", {
          enemy: this.enemy.name,
          damage: dmg,
          blocked,
          playerHp: this.player.hp,
        });
      }
      if (this.enemy.skill && this.enemy.skillInterval > 0) {
        this.enemy.skillTimer += dt;
        if (this.enemy.skillTimer >= this.enemy.skillInterval) {
          this.enemy.skillTimer -= this.enemy.skillInterval;
          const sk = this.enemy.skill;
          if (sk.type === "gain_armor") this.enemy.statuses.add("armor", sk.value);
          else if (sk.type === "apply_poison") this.player.statuses.add("poison", sk.value);
          this.bus.emit("battle:enemy_skill", { enemy: this.enemy.name, skill: sk });
        }
      }
    }

    _checkBattleEnd() {
      if (this.sm.state !== "running") return true;
      if (this.enemy.hp <= 0) {
        this.sm.send("win");
        this.bus.emit("battle:end", { victory: true, floor: this.floorConfig.floor, stats: { ...this.stats } });
        return true;
      }
      if (this.player.hp <= 0) {
        this.sm.send("lose");
        this.bus.emit("battle:end", { victory: false, floor: this.floorConfig.floor, stats: { ...this.stats } });
        return true;
      }
      return false;
    }

    // Headless 快捷跑完整场战斗（给自动化测试与平衡模拟用）
    runToCompletion(dt, maxSeconds) {
      const stepDt = dt || 0.05;
      const limit = maxSeconds || 90;
      if (this.sm.state === "ready") this.start();
      while (this.sm.state === "running" && this.time < limit) {
        this.step(stepDt);
      }
      if (this.sm.state === "running") {
        this.sm.send("lose");
        this.bus.emit("battle:end", { victory: false, timeout: true, floor: this.floorConfig.floor, stats: { ...this.stats } });
      }
      return this.snapshot();
    }

    snapshot() {
      return {
        state: this.sm.state,
        time: Number(this.time.toFixed(3)),
        floor: this.floorConfig.floor,
        ball: this.runner.getPosition(GridKit.edgeMidpoint),
        ballSpeed: this.runner.getCurrentSpeed(),
        player: {
          hp: this.player.hp,
          maxHp: this.player.maxHp,
          stamina: Number(this.player.stamina.toFixed(1)),
          maxStamina: this.player.maxStamina,
          statuses: this.player.statuses.snapshot(),
        },
        enemy: {
          name: this.enemy.name,
          hp: this.enemy.hp,
          maxHp: this.enemy.maxHp,
          attackProgress: Math.min(1, this.enemy.attackTimer / this.enemy.attackInterval),
          skillProgress: this.enemy.skillInterval ? Math.min(1, this.enemy.skillTimer / this.enemy.skillInterval) : 0,
          statuses: this.enemy.statuses.snapshot(),
        },
        stats: { ...this.stats },
      };
    }
  }

  return { BattleSession };
});
