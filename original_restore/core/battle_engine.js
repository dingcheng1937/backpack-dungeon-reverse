/* ============================================================
 * original_restore/core/battle_engine.js —— 原版《背包地牢》多敌实时球道战斗引擎（零 DOM）
 *
 * 完整消费 portable_kit/lib/：
 *   ShapeKit / GridKit / TrackRunnerKit / DamageKit / EffectRegistryKit / RNGKit / EventKit
 *
 * 忠实还原：
 *   - 沿包裹外轮廓连续跑球撞击 ◉/◆ 触发孔 + ☆◇○ Buff 接线拓扑
 *   - 7 大品类协同：Bag(格位被动) / Weapon / Defense(含受击反击 onPlayerHit) /
 *     Accessory(Buff接线+开战/完圈被动) / Medium(媒介连锁) / Relic / Consumable(限次消耗)
 *   - 多敌遭遇战（1~3 名敌人、独立攻速/技能条、死亡分裂/回血/爆毒/抗性词条、可切目标）
 *   - 倍速控制（0.5x / 1x / 2x / 3x）与暂停、完整单场数据总览（按物品拆解伤害/治疗/护甲）
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      ShapeKit: require("../../portable_kit/lib/shape.js"),
      GridKit: require("../../portable_kit/lib/grid.js"),
      TrackRunnerKit: require("../../portable_kit/lib/track_runner.js"),
      DamageKit: require("../../portable_kit/lib/damage.js"),
      EffectRegistryKit: require("../../portable_kit/lib/effect_registry.js"),
      RNGKit: require("../../portable_kit/lib/rng.js"),
      EventKit: require("../../portable_kit/lib/events.js"),
      InventoryBoard: require("./inventory_board.js").InventoryBoard,
      BUFF_RULES: require("./inventory_board.js").BUFF_RULES,
    };
  } else {
    deps = {
      ShapeKit: root.ShapeKit,
      GridKit: root.GridKit,
      TrackRunnerKit: root.TrackRunnerKit,
      DamageKit: root.DamageKit,
      EffectRegistryKit: root.EffectRegistryKit,
      RNGKit: root.RNGKit,
      EventKit: root.EventKit,
      InventoryBoard: root.OriginalCore.InventoryBoard,
      BUFF_RULES: root.OriginalCore.BUFF_RULES,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalCore = root.OriginalCore || {};
  root.OriginalCore.BattleEngine = api.BattleEngine;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const {
    ShapeKit,
    GridKit,
    TrackRunnerKit,
    DamageKit,
    EffectRegistryKit,
    RNGKit,
    EventKit,
    BUFF_RULES,
  } = deps;

  const DOT_TICK_INTERVAL = 1.5;
  const MAX_CHAIN_DEPTH = 3;

  class BattleEngine {
    constructor(opts) {
      const o = opts || {};
      this.bus = o.bus || new EventKit.EventBus({ maxLog: 500 });
      this.sm = new EventKit.StateMachine("ready", {
        ready: { start: "running" },
        running: { pause: "paused", win: "victory", lose: "defeat" },
        paused: { resume: "running", win: "victory", lose: "defeat" },
      });

      this.itemsById = o.itemsById || {};
      this.floor = o.floor || 1;
      this.encounter = o.encounter;
      this.seed = String(o.seed || "restore-seed");
      this.rng = new RNGKit.RNG(this.seed).fork(`battle::f${this.floor}`);
      this.bagRegistry = o.bagRegistry || new EffectRegistryKit.BagEffectRegistry();
      this.triggerRegistry = o.triggerRegistry || new EffectRegistryKit.TriggerEffectRegistry();
      this.counterValues = o.counterValues || {}; // 引用跨层计数对象

      this.time = 0;
      this.speedScale = o.speedScale || 1;
      this.goldGainedInBattle = 0;
      this.maxHpGainedInBattle = 0;
      this.consumedUids = new Set(); // 本场用尽的一次性消耗品
      this.itemTriggerCounts = {}; // uid -> 本场触发次数

      // 玩家战斗实体
      this.player = {
        hp: o.playerHp ?? 120,
        maxHp: o.playerMaxHp ?? 120,
        stamina: o.maxStamina ?? 50,
        maxStamina: o.maxStamina ?? 50,
        staminaRegenRate: o.staminaRegenRate ?? 0.15,
        statuses: new DamageKit.StatusHolder(),
      };
      // 开局基础 2 魔力 + 局内永久消耗品累加的开战状态（如吃香蕉永久 +2 强力）
      this.player.statuses.add("mana", 2);
      for (const [st, val] of Object.entries(o.permanentBattleStartStatuses || {})) {
        if (val > 0) this.player.statuses.add(st, val);
      }

      // 重建分层网格、球道、触发查找表、Buff 包与受击反击表
      this.bags = (o.bags || []).map((b) => ({ ...b }));
      this.items = (o.items || []).map((it) => ({ ...it }));
      this.relics = (o.relics || []).map((r) => ({ ...r }));
      this.bagByUid = new Map(this.bags.map((b) => [b.uid, b]));
      this.itemByUid = new Map(this.items.map((it) => [it.uid, it]));

      this.grid = new GridKit.LayeredGrid({ unlockedCells: o.unlockedGridCells || null });
      for (const b of this.bags) {
        const def = this.itemsById[b.id];
        if (!def || !def.shapePattern) continue;
        const g = ShapeKit.geometry(def.shapePattern, b.rotation || 0, b.x, b.y);
        this.grid.addBase(b.uid, g.cells, { void: this.bagRegistry.isVoidBag(def) });
      }

      this.triggerEntries = [];
      this.onPlayerHitItems = [];
      this.onArmorBlockItems = [];
      this.onLoopItems = [];
      this.itemGeometries = new Map();
      const buffPoints = [];
      for (const it of this.items) {
        const def = this.itemsById[it.id];
        if (!def || !def.shapePattern) continue;
        const g = ShapeKit.geometry(def.shapePattern, it.rotation || 0, it.x, it.y);
        if (!this.grid.addTop(it.uid, g.cells).ok) continue;
        this.itemGeometries.set(it.uid, g);
        if (g.triggers.length > 0) {
          this.triggerEntries.push({ uid: it.uid, id: it.id, def, triggers: g.triggers, cells: g.cells });
        }
        // 检查防具/饰品受击反击 (onPlayerHit) / 护甲格挡触发 (onArmorBlock) / 完圈触发 (onLoopComplete)
        const spec = this.triggerRegistry.resolveEffectSpec(def, "self");
        if (spec && spec.onPlayerHit) {
          this.onPlayerHitItems.push({ uid: it.uid, id: it.id, def, onHit: spec.onPlayerHit });
        }
        if (def.onArmorBlock) {
          this.onArmorBlockItems.push({ uid: it.uid, id: it.id, def, onArmorBlock: def.onArmorBlock });
        }
        if (def.onLoopComplete) {
          this.onLoopItems.push({ uid: it.uid, id: it.id, def, onLoopComplete: def.onLoopComplete });
        }
        for (const bp of g.buffPoints) {
          buffPoints.push({ ownerUid: it.uid, x: bp.x, y: bp.y, buffType: bp.buffType });
        }
      }

      this.tracks = this.grid.tracks();
      this.trackIndex = Math.min(Math.max(0, o.ballTrackIndex || 0), Math.max(0, this.tracks.length - 1));
      this.track = this.tracks[this.trackIndex] || [];
      this.triggerLookup = GridKit.buildTriggerLookup(this.triggerEntries);
      this.buffLinks = this.grid.buffLinks(buffPoints);
      this.buffPackages = this._buildRealBuffPackages(buffPoints);

      this.pipeline = new DamageKit.DamagePipeline(o.multipliers || { floor: 1 });
      this.runner = new TrackRunnerKit.TrackRunner({
        track: this.track,
        baseSpeed: o.baseBallSpeed ?? 5,
        minLoopTime: o.minLoopTime ?? 2.0,
        edgeSpeedBonus: (edge) => {
          const bag = this.bagByUid.get(edge.uid);
          const def = bag && this.itemsById[bag.id];
          const eff = def && def.bagEffect;
          if (!eff) return 0;
          const h = this.bagRegistry.get(eff.type);
          return h && h.onEdgeSpeed ? h.onEdgeSpeed(eff) : 0;
        },
      });
      this.runner.setStartProgress(o.ballEdgeIndex || 0);

      // 敌方多单位初始化
      this.enemySeq = 0;
      this.enemies = [];
      for (const tpl of (this.encounter && this.encounter.enemies) || []) {
        this._spawnEnemy(tpl);
      }
      this.selectedEnemyUid = this.enemies.length ? this.enemies[0].uid : null;

      this.dotTimer = 0;

      // 单场统计与数据总览（按物品拆解）
      this.stats = {
        totalDamage: 0,
        physicalDamage: 0,
        magicDamage: 0,
        dotDamage: 0,
        damageTaken: 0,
        totalHeal: 0,
        totalArmorGained: 0,
        triggers: 0,
        triggerFails: 0,
        crits: 0,
        dodges: 0,
        corners: 0,
        loops: 0,
        duration: 0,
      };
      this.itemOverview = {}; // uid -> { uid, id, name, type, damage, heal, armor, triggers, crits }

      // 应用开战遗物/自身初始效果
      this._applyBattleStartPassives();
    }

    get state() { return this.sm.state; }

    _spawnEnemy(tpl) {
      this.enemySeq += 1;
      const e = {
        uid: `en_${this.enemySeq}_${tpl.name}`,
        name: tpl.name,
        image: tpl.image || tpl.name,
        hp: tpl.maxHp,
        maxHp: tpl.maxHp,
        damage: tpl.damage || 5,
        dodge: tpl.dodge || 0,
        cooldown: Math.max(0.8, tpl.cooldown || 2.5),
        attackTimer: 0,
        skillPoints: tpl.initialSkillPoints || 0,
        skillCooldown: Math.max(1.2, tpl.skillCooldown || 3.0),
        skillTimer: 0,
        skills: tpl.skills || [],
        affixes: tpl.affixes || [],
        statuses: new DamageKit.StatusHolder(),
        regenAccum: 0,
        alive: true,
        weaponHitsSeen: {}, // 供石化适应等词条记录同武器命中次数
      };
      for (const st of tpl.initialStatuses || []) {
        if (st.type && st.stacks > 0) e.statuses.add(st.type, st.stacks);
      }
      for (const af of e.affixes) {
        if (af.type === "armor_on_start" && af.value > 0) {
          e.statuses.add("armor", Number(af.value));
        }
      }
      this.enemies.push(e);
      return e;
    }

    // 按原版每个物品真实的 buffs.{star|diamond|circle} 数据构建精准 Buff 包（无 buffs 定义时回退默认 BUFF_RULES）
    _buildRealBuffPackages(buffPoints) {
      const fallback = DamageKit.buildBuffPackages(this.buffLinks, BUFF_RULES);
      const out = {};
      const seenPair = new Set();

      for (const bp of buffPoints || []) {
        const targetUid = this.grid.top.ownerOf(bp.x, bp.y);
        if (!targetUid || targetUid === bp.ownerUid) continue;
        const srcInst = this.itemByUid.get(bp.ownerUid);
        const tgtInst = this.itemByUid.get(targetUid);
        const srcDef = srcInst && this.itemsById[srcInst.id];
        const tgtDef = tgtInst && this.itemsById[tgtInst.id];
        if (!srcDef || !tgtDef) continue;

        const pairKey = `${bp.ownerUid}->${targetUid}:${bp.buffType}`;
        if (seenPair.has(pairKey)) continue;
        seenPair.add(pairKey);

        const normKey = bp.buffType === "diamondBuff" ? "diamond" : bp.buffType === "circleBuff" ? "circle" : bp.buffType;
        const realBuff = srcDef.buffs && (srcDef.buffs[normKey] || srcDef.buffs[bp.buffType]);
        if (!realBuff) continue;
        if (realBuff.targetType && realBuff.targetType !== tgtDef.type) continue;
        if (realBuff.targetTag && !(tgtDef.tags || []).includes(realBuff.targetTag)) continue;

        const pack = (out[targetUid] = out[targetUid] || { strength: 0, critChance: 0, critDamageBonus: 0, mana: 0 });
        if (realBuff.addDamage) pack.strength += Number(realBuff.addDamage) || 0;
        if (realBuff.addStrength) pack.strength += Number(realBuff.addStrength) || 0;
        if (realBuff.addCritRate) pack.critChance += Number(realBuff.addCritRate) || 0;
        if (realBuff.addCritDamage) pack.critDamageBonus += Number(realBuff.addCritDamage) || 0;
        if (realBuff.addMana) pack.mana += Number(realBuff.addMana) || 0;
      }

      // 合并未定义专属 buffs 字段的通用贴片/饰品（如测试用 ☆▣☆）
      for (const [uid, fb] of Object.entries(fallback)) {
        if (!out[uid]) out[uid] = fb;
      }
      return out;
    }

    _applyBattleStartPassives() {
      // 1) 上层防具/饰品的 battleStartStatuses（如力量纹章：开战+4力量，☆位每有1把武器+2；冰霜铠甲：开战+10甲）
      for (const it of this.items) {
        const def = this.itemsById[it.id];
        if (!def || !Array.isArray(def.battleStartStatuses)) continue;
        const g = this.itemGeometries.get(it.uid);
        for (const bs of def.battleStartStatuses) {
          let stacks = Number(bs.baseStacks || bs.stacks || 0);
          if (bs.buffBonusPerItem && g && g.buffPoints.length) {
            const matchedUids = new Set();
            for (const bp of g.buffPoints) {
              const tUid = this.grid.top.ownerOf(bp.x, bp.y);
              if (!tUid || tUid === it.uid) continue;
              const tInst = this.itemByUid.get(tUid);
              const tDef = tInst && this.itemsById[tInst.id];
              if (!tDef) continue;
              if (!bs.buffTargetType || tDef.type === bs.buffTargetType) matchedUids.add(tUid);
            }
            stacks += matchedUids.size * Number(bs.buffBonusPerItem);
          }
          if (stacks > 0 && bs.statusType) {
            this._addPlayerStatus(bs.statusType, stacks, def.name, it.uid, def);
          }
        }
      }

      // 2) 遗物开战效果
      for (const r of this.relics) {
        const def = this.itemsById[r.id];
        if (!def) continue;
        const spec = this.triggerRegistry.resolveEffectSpec(def, "self");
        if (spec) {
          if (spec.armor || spec.armorGain) this._addPlayerStatus("armor", Number(spec.armor || spec.armorGain), def.name, r.uid, def);
          if (spec.applyPlayerStatus) {
            for (const st of EffectRegistryKit.normalizeStatusEntries(spec.applyPlayerStatus)) {
              this._addPlayerStatus(st.type, st.stacks, def.name, r.uid, def);
            }
          }
        }
        if (def.relicEffect) {
          if (def.relicEffect.armorOnStart) this._addPlayerStatus("armor", def.relicEffect.armorOnStart, def.name, r.uid, def);
          if (def.relicEffect.strengthOnStart) this._addPlayerStatus("strength", def.relicEffect.strengthOnStart, def.name, r.uid, def);
        }
      }
    }

    _recordOverview(uid, def, patch) {
      if (!uid) return;
      if (!this.itemOverview[uid]) {
        this.itemOverview[uid] = {
          uid,
          id: def ? def.id : uid,
          name: def ? def.name : uid,
          type: def ? def.type : "other",
          damage: 0,
          heal: 0,
          armor: 0,
          triggers: 0,
          crits: 0,
        };
      }
      const row = this.itemOverview[uid];
      if (patch.damage) row.damage += patch.damage;
      if (patch.heal) row.heal += patch.heal;
      if (patch.armor) row.armor += patch.armor;
      if (patch.triggers) row.triggers += patch.triggers;
      if (patch.crits) row.crits += patch.crits;
    }

    getAliveEnemies() {
      return this.enemies.filter((e) => e.alive && e.hp > 0);
    }

    getPrimaryEnemy() {
      const alive = this.getAliveEnemies();
      if (!alive.length) return null;
      let sel = alive.find((e) => e.uid === this.selectedEnemyUid);
      if (!sel) {
        sel = alive[0];
        this.selectedEnemyUid = sel.uid;
      }
      return sel;
    }

    selectEnemy(uid) {
      const hit = this.getAliveEnemies().find((e) => e.uid === uid);
      if (!hit) return { ok: false, reason: "目标不存在或已倒下" };
      this.selectedEnemyUid = hit.uid;
      this.bus.emit("battle:target", { uid: hit.uid, name: hit.name });
      return { ok: true, enemy: hit };
    }

    setSpeedScale(scale) {
      const s = Number(scale);
      if (![0.5, 1, 2, 3].includes(s)) return { ok: false, reason: "仅支持 0.5x / 1x / 2x / 3x" };
      this.speedScale = s;
      this.bus.emit("battle:speed", { speedScale: s });
      return { ok: true, speedScale: s };
    }

    start() {
      if (!this.track.length) return { ok: false, reason: "无有效球道" };
      const r = this.sm.send("start");
      if (!r.ok) return r;
      this.bus.emit("battle:start", {
        floor: this.floor,
        encounterName: this.encounter ? this.encounter.name : `第 ${this.floor} 层`,
        enemyCount: this.enemies.length,
        trackLength: this.track.length,
      });
      return { ok: true };
    }

    pause() { return this.sm.send("pause"); }
    resume() { return this.sm.send("resume"); }

    step(dt) {
      if (this.sm.state !== "running" || dt <= 0) return this.snapshot();
      const scaledDt = dt * this.speedScale;
      const maxSlice = 0.05;
      let rem = scaledDt;
      while (rem > 1e-9 && this.sm.state === "running") {
        const slice = Math.min(maxSlice, rem);
        this._tickSlice(slice);
        rem -= slice;
      }
      return this.snapshot();
    }

    _tickSlice(dt) {
      this.time += dt;
      this.stats.duration = this.time;

      // 1) 玩家体力按最大耐力百分比回复
      this.player.stamina = Math.min(
        this.player.maxStamina,
        this.player.stamina + this.player.maxStamina * this.player.staminaRegenRate * dt
      );

      // 同步状态速度乘区（急速/狂热/冰冻）
      const hasteStacks = this.player.statuses.get("haste") + this.player.statuses.get("frenzy");
      const freezeStacks = this.player.statuses.get("freeze") + this.player.statuses.get("frost");
      const statusSpeedMult = Math.max(0.4, 1 + hasteStacks * 0.05 - freezeStacks * 0.05);
      this.runner.setStatusSpeedMult(statusSpeedMult);

      // 2) 连续球道推进
      const move = this.runner.update(dt, this.time);

      // 3) 拐角事件
      for (const corner of move.turnedCorners) {
        this.stats.corners++;
        this._handleCorner(corner);
        if (this._checkBattleEnd()) return;
      }

      // 4) O(1) 触发孔匹配与结算
      for (const edgeIdx of move.triggeredEdges) {
        const edge = this.track[edgeIdx];
        if (!edge) continue;
        const hits = this.triggerLookup.get(`${edge.x},${edge.y},${edge.side}`);
        if (!hits) continue;
        for (const h of hits) {
          this._executeItemTrigger(h.item, h.trigger.type, edge, 0);
          if (this._checkBattleEnd()) return;
        }
      }

      // 5) 完圈结算
      if (move.loopCompleted) {
        this.stats.loops++;
        this._handleLoopComplete();
      }

      // 6) 统一 DOT / 再生时间轴
      this._tickDotsAndRegen(dt);
      if (this._checkBattleEnd()) return;

      // 7) 多敌独立攻速、再生词条与技能条
      this._tickEnemies(dt);
      this._checkBattleEnd();
    }

    _handleCorner(corner) {
      const bag = this.bagByUid.get(corner.edge.uid);
      const bagDef = bag && this.itemsById[bag.id];
      if (bagDef && bagDef.bagEffect) {
        const h = this.bagRegistry.get(bagDef.bagEffect.type);
        if (h && h.onCorner) {
          h.onCorner(bagDef.bagEffect, {
            bagDef,
            rng: this.rng,
            addPlayerStatus: (st, val, src) => this._addPlayerStatus(st, val, src),
            applyPrimaryEnemyStatus: (st, val, src) => this._applyStatusToEnemy(this.getPrimaryEnemy(), st, val, src),
          });
        }
      }
      this.bus.emit("battle:corner", { edge: corner.edge, corners: this.stats.corners });
    }

    _handleLoopComplete() {
      // 1) 防具/饰品完圈效果（如行囊护甲：按轨道覆盖的包裹格数加护甲）
      const trackCellSet = new Set(this.track.map((e) => `${e.x},${e.y}`));
      const trackBagCellCount = Math.max(trackCellSet.size, this.grid.base.map.size);
      for (const li of this.onLoopItems) {
        const ol = li.onLoopComplete;
        if (ol.armorByGrid) {
          this._addPlayerStatus("armor", trackBagCellCount, li.def.name, li.uid, li.def);
        }
        if (ol.armor) this._addPlayerStatus("armor", Number(ol.armor), li.def.name, li.uid, li.def);
        if (ol.heal) this._healPlayer(Number(ol.heal), li.def.name, li.uid, li.def);
        if (ol.damage) {
          const target = this.getPrimaryEnemy();
          if (target) this._dealDamageToEnemy(target, li.uid, li.def, { baseDamage: Number(ol.damage), damageType: "physical", crit: false });
        }
      }

      // 2) 遗物每圈微幅提速
      for (const r of this.relics) {
        const def = this.itemsById[r.id];
        if (def && def.relicEffect && def.relicEffect.loopSpeedBonus) {
          this.runner.addLoopSpeedBonus(r.id, def.relicEffect.loopSpeedBonus, def.relicEffect.max || 1.5);
        }
      }
      this.bus.emit("battle:loop", {
        loops: this.stats.loops,
        speed: +this.runner.getCurrentSpeed().toFixed(2),
        lastLoopTime: +this.runner.getLastLoopTime().toFixed(2),
      });
    }

    _executeItemTrigger(entry, triggerType, edge, chainDepth) {
      if (this.consumedUids.has(entry.uid)) return false;

      // 触发封锁减益拦截 1 次触发
      if (this.player.statuses.get("trigger_block") > 0) {
        this.player.statuses.remove("trigger_block", 1);
        this.stats.triggerFails++;
        this.bus.emit("battle:trigger_fail", { uid: entry.uid, name: entry.def.name, reason: "触发封锁", edge });
        return false;
      }

      const spec = this.triggerRegistry.resolveEffectSpec(entry.def, triggerType);
      // 媒介通过 buffs.star.triggerTarget 触发 ☆ 位置武器（如聚焦仪、弹弓）
      if (!spec && entry.def.buffs) {
        const starBuff = entry.def.buffs.star || entry.def.buffs.diamond || entry.def.buffs.circle;
        if (starBuff && starBuff.triggerTarget && chainDepth < MAX_CHAIN_DEPTH) {
          const g = this.itemGeometries.get(entry.uid);
          const fired = new Set();
          for (const bp of (g && g.buffPoints) || []) {
            const tUid = this.grid.top.ownerOf(bp.x, bp.y);
            if (!tUid || tUid === entry.uid || fired.has(tUid)) continue;
            const te = this.triggerEntries.find((x) => x.uid === tUid);
            if (!te) continue;
            if (starBuff.targetType && te.def.type !== starBuff.targetType) continue;
            if (starBuff.targetTag && !(te.def.tags || []).includes(starBuff.targetTag)) continue;
            fired.add(tUid);
            this._executeItemTrigger(te, "circle", edge, chainDepth + 1);
            if (starBuff.applyEnemyStatusOnHit) {
              for (const st of EffectRegistryKit.normalizeStatusEntries(starBuff.applyEnemyStatusOnHit)) {
                this._applyStatusToEnemy(this.getPrimaryEnemy(), st.type, st.stacks, entry.def.name);
              }
            }
          }
          if (fired.size > 0) {
            this.stats.triggers++;
            this._recordOverview(entry.uid, entry.def, { triggers: 1 });
            this.bus.emit("battle:trigger", { uid: entry.uid, id: entry.id, name: entry.def.name, edge, chained: true, chainDepth });
            return true;
          }
        }
        return false;
      }
      if (!spec) return false;

      const trigCount = this.itemTriggerCounts[entry.uid] || 0;
      const cond = this.triggerRegistry.checkConditions(spec, {
        triggerCount: trigCount,
        getPlayerStatus: (st) => this.player.statuses.get(st),
      });
      if (!cond.ok) {
        this.stats.triggerFails++;
        this.bus.emit("battle:trigger_fail", { uid: entry.uid, name: entry.def.name, reason: cond.reason, edge });
        return false;
      }

      // 获取脚下包裹及其被动修正
      const underBagUid = edge ? this.grid.base.ownerOf(edge.x, edge.y) : null;
      const underBag = underBagUid ? this.bagByUid.get(underBagUid) : null;
      const underBagDef = underBag ? this.itemsById[underBag.id] : null;
      const bagHandler = underBagDef && underBagDef.bagEffect ? this.bagRegistry.get(underBagDef.bagEffect.type) : null;

      // 先补 Buff 提供的法力（○ 点）
      const buffPack = this.buffPackages[entry.uid] || {};
      if (buffPack.mana) this._addPlayerStatus("mana", buffPack.mana, "Buff接线");

      // 资源消耗判定 + 包裹省耐力/省魔力修正
      const cost = {
        stamina: spec.noStaminaCost ? 0 : (Number(spec.staminaCost) || 0),
        mana: Number(spec.manaCost) || 0,
      };
      if (bagHandler && bagHandler.modifyTriggerCost) {
        bagHandler.modifyTriggerCost(underBagDef.bagEffect, cost, { itemDef: entry.def, bagDef: underBagDef, rng: this.rng });
      }
      // 遗物标签省耐力（如刺客起始遗物 storm_blossom：暗器 30% 不耗耐力）
      if (cost.stamina > 0) {
        const tags = entry.def.tags || [];
        for (const r of this.relics) {
          const rDef = this.itemsById[r.id];
          for (const re of (rDef && rDef.relicEffects) || []) {
            if (re.type === "stamina_save_by_tag" && (!re.targetTag || tags.includes(re.targetTag))) {
              if (this.rng.chance((Number(re.value) || 0) / 100)) {
                cost.stamina = 0;
                break;
              }
            }
          }
          if (cost.stamina === 0) break;
        }
      }

      if (cost.stamina > 0 && this.player.stamina < cost.stamina) {
        this.stats.triggerFails++;
        this.bus.emit("battle:trigger_fail", { uid: entry.uid, name: entry.def.name, reason: "耐力不足", edge });
        return false;
      }
      if (cost.mana > 0 && !this.player.statuses.canAfford({ mana: cost.mana })) {
        this.stats.triggerFails++;
        this.bus.emit("battle:trigger_fail", { uid: entry.uid, name: entry.def.name, reason: "魔力不足", edge });
        return false;
      }

      if (cost.stamina > 0) this.player.stamina -= cost.stamina;
      if (cost.mana > 0) {
        this.player.statuses.consume({ mana: cost.mana });
        if (bagHandler && bagHandler.onManaConsumed) {
          bagHandler.onManaConsumed(underBagDef.bagEffect, cost.mana, {
            bagDef: underBagDef,
            healPlayer: (amt, src) => this._healPlayer(amt, src, underBagUid, underBagDef),
          });
        }
      }

      // 包裹格位被动数值修正（增伤/暴击）
      const bagStats = { damageMultiplier: 1, critRate: 0, critDamage: 0 };
      if (bagHandler && bagHandler.modifyTriggerStats) {
        bagHandler.modifyTriggerStats(underBagDef.bagEffect, bagStats, { itemDef: entry.def, bagDef: underBagDef, rng: this.rng });
      }

      // 执行触发效果
      this.itemTriggerCounts[entry.uid] = trigCount + 1;
      const execRes = this.triggerRegistry.execute(spec, {
        itemUid: entry.uid,
        itemDef: entry.def,
        buffPack,
        bagStats,
        rng: this.rng,
        playerHp: this.player.hp,
        playerMaxHp: this.player.maxHp,
        getPlayerStatus: (st) => this.player.statuses.get(st),
        getPrimaryEnemyStatus: (st) => {
          const t = this.getPrimaryEnemy();
          return t ? t.statuses.get(st) : 0;
        },
        getPrimaryEnemy: () => this.getPrimaryEnemy(),
        getAliveEnemies: () => this.getAliveEnemies(),
        getCounter: () => this.counterValues[entry.uid] || 0,
        incrementCounter: (inc) => {
          this.counterValues[entry.uid] = (this.counterValues[entry.uid] || 0) + inc;
        },
        dealDamageToEnemy: (target, params) => this._dealDamageToEnemy(target, entry.uid, entry.def, params),
        addPlayerStatus: (st, val, src) => this._addPlayerStatus(st, val, src, entry.uid, entry.def),
        healPlayer: (amt, src) => this._healPlayer(amt, src, entry.uid, entry.def),
        restoreStamina: (amt) => {
          this.player.stamina = Math.min(this.player.maxStamina, this.player.stamina + amt);
        },
        addSpeedBoost: (k, dur, mult) => this.runner.addSpeedBoost(k, dur, mult, this.time),
        gainGold: (amt) => { this.goldGainedInBattle += amt; },
        applyPrimaryEnemyStatus: (st, val, src) => this._applyStatusToEnemy(this.getPrimaryEnemy(), st, val, src),
        applyAllEnemiesStatus: (st, val, src) => {
          for (const e of this.getAliveEnemies()) this._applyStatusToEnemy(e, st, val, src);
        },
        triggerEnemyBurnNow: () => {
          const t = this.getPrimaryEnemy();
          if (t && t.statuses.get("burn") > 0) this._applyDotToEnemy(t, "burn");
        },
        interruptPrimaryEnemy: () => {
          const t = this.getPrimaryEnemy();
          if (!t) return false;
          t.attackTimer = 0;
          t.skillTimer = Math.max(0, t.skillTimer - 1.5);
          t.statuses.add("stun", 1);
          return true;
        },
        triggerChain: (sourceFilter) => {
          if (chainDepth >= MAX_CHAIN_DEPTH) return false;
          const next = this.triggerEntries.find(
            (te) =>
              te.uid !== entry.uid &&
              !this.consumedUids.has(te.uid) &&
              (!sourceFilter || sourceFilter === "any" || te.def.type === sourceFilter || (te.def.tags || []).includes(sourceFilter))
          );
          if (!next) return false;
          return this._executeItemTrigger(next, "circle", edge, chainDepth + 1);
        },
      });

      // 包裹触发后附加效果（如探险者背包触发 +3 护甲）
      if (bagHandler && bagHandler.onItemTrigger) {
        bagHandler.onItemTrigger(underBagDef.bagEffect, {
          itemDef: entry.def,
          bagDef: underBagDef,
          rng: this.rng,
          addPlayerStatus: (st, val, src) => this._addPlayerStatus(st, val, src, underBagUid, underBagDef),
          restoreStamina: (amt) => {
            this.player.stamina = Math.min(this.player.maxStamina, this.player.stamina + amt);
          },
        });
      }

      // 一次性消耗品（如药水未配 maxTriggerCount 时默认本场最多 1 次）
      if (entry.def.type === "consumable" && spec.maxTriggerCount == null) {
        this.consumedUids.add(entry.uid);
      }

      this.stats.triggers++;
      if (execRes.crit) this.stats.crits++;
      this._recordOverview(entry.uid, entry.def, {
        triggers: 1,
        crits: execRes.crit ? 1 : 0,
      });

      this.bus.emit("battle:trigger", {
        uid: entry.uid,
        id: entry.id,
        name: entry.def.name,
        edge,
        damage: execRes.damageTotal,
        blocked: execRes.blockedTotal,
        crit: execRes.crit,
        healed: execRes.healed,
        armorGained: execRes.armorGained,
        chained: execRes.chained,
        chainDepth,
      });
      return true;
    }

    _dealDamageToEnemy(enemy, sourceUid, sourceDef, params) {
      if (!enemy || !enemy.alive || enemy.hp <= 0) return { amount: 0, blocked: 0, dodged: false };

      // 闪避判定（仅物理/普通攻击可闪避，魔法与真实伤害必中）
      if (params.damageType === "physical" && enemy.dodge > 0 && this.rng.chance(enemy.dodge / 100)) {
        this.stats.dodges++;
        this.bus.emit("battle:dodge", { side: "enemy", name: enemy.name, source: sourceDef ? sourceDef.name : "" });
        return { amount: 0, blocked: 0, dodged: true };
      }

      // 计算敌人词条抗性（物理抗性 / 远程抗性 / 同武器递减）
      let resistPct = 0;
      for (const af of enemy.affixes || []) {
        if (af.type === "physical_resistance" && params.damageType === "physical") {
          resistPct += Number(af.value) || 0;
        } else if (af.type === "ranged_resistance" && (params.tags || []).includes("ranged")) {
          resistPct += Number(af.value) || 0;
        } else if (af.type === "same_weapon_diminish" && sourceUid) {
          const prev = enemy.weaponHitsSeen[sourceUid] || 0;
          resistPct += Math.min(Number(af.maxReduction) || 80, prev * (Number(af.value) || 5));
          enemy.weaponHitsSeen[sourceUid] = prev + 1;
        }
      }

      const dmgRes = this.pipeline.compute(params.baseDamage, {
        flatBonus: params.flatBonus || 0,
        damageType: params.damageType || "physical",
        crit: params.crit,
        critDamage: params.critDamage || 200,
        extraMultiplier: params.extraMultiplier || 1,
        attackerWeak: this.player.statuses.get("weak"),
        targetVulnerable: enemy.statuses.get("vulnerable"),
        resistancePercent: Math.min(90, resistPct),
        armor: enemy.statuses.get("armor"),
      });

      if (dmgRes.blocked > 0) enemy.statuses.remove("armor", dmgRes.blocked);
      enemy.hp = Math.max(0, enemy.hp - dmgRes.amount);

      this.stats.totalDamage += dmgRes.amount;
      if (params.damageType === "magic") this.stats.magicDamage += dmgRes.amount;
      else this.stats.physicalDamage += dmgRes.amount;
      this._recordOverview(sourceUid, sourceDef, { damage: dmgRes.amount });

      if (enemy.hp <= 0 && enemy.alive) {
        this._handleEnemyDeath(enemy);
      }
      return dmgRes;
    }

    _handleEnemyDeath(enemy) {
      enemy.alive = false;
      this.bus.emit("battle:enemy_killed", { uid: enemy.uid, name: enemy.name });

      // 遗物击杀触发（如冒险家起始遗物 blood_orb：击杀永久 +4 最大生命）
      for (const r of this.relics) {
        const rDef = this.itemsById[r.id];
        for (const re of (rDef && rDef.relicEffects) || []) {
          if (re.type === "on_kill_max_hp" && re.value > 0) {
            const v = Number(re.value);
            this.player.maxHp += v;
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + v);
            this.maxHpGainedInBattle += v;
          }
        }
      }

      for (const af of enemy.affixes || []) {
        if (af.type === "apply_player_status_on_death" && af.statusType) {
          this._addPlayerStatus(af.statusType, Number(af.statusStacks) || 1, enemy.name);
        } else if (af.type === "heal_allies_on_death") {
          for (const ally of this.getAliveEnemies()) {
            ally.hp = ally.maxHp;
          }
        } else if (af.type === "split_on_death" && af.splitEnemy && af.splitCount > 0) {
          for (let i = 0; i < af.splitCount; i++) {
            this._spawnEnemy(af.splitEnemy);
          }
        }
      }
      if (this.selectedEnemyUid === enemy.uid) this.getPrimaryEnemy();
    }

    _addPlayerStatus(type, stacks, sourceName, sourceUid, sourceDef) {
      if (!type || !stacks || stacks <= 0) return;
      this.player.statuses.add(type, stacks);
      if (type === "armor") {
        this.stats.totalArmorGained += stacks;
        if (sourceUid) this._recordOverview(sourceUid, sourceDef, { armor: stacks });
      }
      this.bus.emit("battle:status", { side: "player", type, stacks, source: sourceName || "" });
    }

    _applyStatusToEnemy(enemy, type, stacks, sourceName) {
      if (!enemy || !enemy.alive || !type || !stacks || stacks <= 0) return;
      if (type === "poison" && (enemy.affixes || []).some((a) => a.type === "poison_immunity")) return;
      if (type === "stun" && (enemy.affixes || []).some((a) => a.type === "stun_immunity")) return;
      enemy.statuses.add(type, stacks);
      this.bus.emit("battle:status", { side: "enemy", enemyUid: enemy.uid, enemyName: enemy.name, type, stacks, source: sourceName || "" });
    }

    _healPlayer(amount, sourceName, sourceUid, sourceDef) {
      if (!amount || amount <= 0) return 0;
      const before = this.player.hp;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + amount);
      const actual = this.player.hp - before;
      this.stats.totalHeal += actual;
      if (sourceUid) this._recordOverview(sourceUid, sourceDef, { heal: actual });
      this.bus.emit("battle:heal", { side: "player", amount: actual, source: sourceName || "" });
      return actual;
    }

    _applyDotToEnemy(enemy, type) {
      const stacks = enemy.statuses.get(type);
      if (stacks <= 0 || !enemy.alive) return;
      enemy.hp = Math.max(0, enemy.hp - stacks);
      enemy.statuses.remove(type, 1);
      this.stats.totalDamage += stacks;
      this.stats.dotDamage += stacks;
      this.bus.emit("battle:dot", { side: "enemy", enemyUid: enemy.uid, enemyName: enemy.name, type, damage: stacks, hp: enemy.hp });
      if (enemy.hp <= 0) this._handleEnemyDeath(enemy);
    }

    _tickDotsAndRegen(dt) {
      this.dotTimer += dt;
      while (this.dotTimer >= DOT_TICK_INTERVAL) {
        this.dotTimer -= DOT_TICK_INTERVAL;
        // 玩家再生（兼容 regen / regeneration / healing）& DOT
        for (const rKey of ["regen", "regeneration", "healing"]) {
          const pRegen = this.player.statuses.get(rKey);
          if (pRegen > 0) {
            this._healPlayer(pRegen, "再生");
            this.player.statuses.remove(rKey, 1);
          }
        }
        for (const dot of ["poison", "burn", "bleed"]) {
          const st = this.player.statuses.get(dot);
          if (st > 0) {
            this.player.hp = Math.max(0, this.player.hp - st);
            this.player.statuses.remove(dot, 1);
            this.stats.damageTaken += st;
            this.bus.emit("battle:dot", { side: "player", type: dot, damage: st, hp: this.player.hp });
          }
        }
        // 敌方 DOT
        for (const enemy of this.getAliveEnemies()) {
          for (const dot of ["poison", "burn", "bleed"]) {
            if (enemy.alive && enemy.statuses.get(dot) > 0) this._applyDotToEnemy(enemy, dot);
          }
        }
      }
    }

    _tickEnemies(dt) {
      for (const enemy of this.getAliveEnemies()) {
        if (!enemy.alive) continue;

        // 再生词条（如流动泥怪每秒回 % 最大生命）
        for (const af of enemy.affixes || []) {
          if (af.type === "regeneration" && af.value > 0) {
            enemy.regenAccum += dt;
            if (enemy.regenAccum >= 1.0) {
              enemy.regenAccum -= 1.0;
              const heal = Math.max(1, Math.round((enemy.maxHp * Number(af.value)) / 100));
              enemy.hp = Math.min(enemy.maxHp, enemy.hp + heal);
            }
          }
        }

        // 眩晕阻断行动
        if (enemy.statuses.get("stun") > 0) {
          enemy.attackTimer += dt;
          if (enemy.attackTimer >= 1.0) {
            enemy.attackTimer -= 1.0;
            enemy.statuses.remove("stun", 1);
          }
          continue;
        }

        // 普通攻击条
        enemy.attackTimer += dt;
        if (enemy.attackTimer >= enemy.cooldown) {
          enemy.attackTimer -= enemy.cooldown;
          this._executeEnemyAttack(enemy);
          if (this.player.hp <= 0) return;
        }

        // 敌人技能条
        if (enemy.skills && enemy.skills.length > 0) {
          enemy.skillTimer += dt;
          if (enemy.skillTimer >= enemy.skillCooldown) {
            enemy.skillTimer -= enemy.skillCooldown;
            enemy.skillPoints += 1;
            const readySkill = enemy.skills.find((sk) => enemy.skillPoints >= (sk.cost || 1));
            if (readySkill) {
              enemy.skillPoints -= readySkill.cost || 1;
              this._executeEnemySkill(enemy, readySkill);
              if (this.player.hp <= 0) return;
            }
          }
        }
      }
    }

    _executeEnemyAttack(enemy) {
      // 玩家闪避
      const pDodge = this.player.statuses.get("dodge");
      if (pDodge > 0 && this.rng.chance(Math.min(75, pDodge * 5) / 100)) {
        this.stats.dodges++;
        this.bus.emit("battle:dodge", { side: "player", name: "玩家", source: enemy.name });
        return;
      }

      const raw = Math.max(1, Math.round(enemy.damage * (enemy.statuses.get("weak") > 0 ? 0.75 : 1) * (this.player.statuses.get("vulnerable") > 0 ? 1.25 : 1)));
      const pArmor = this.player.statuses.get("armor");
      const blocked = Math.min(pArmor, raw);
      if (blocked > 0) {
        this.player.statuses.remove("armor", blocked);
        // 护甲格挡触发（如冰霜铠甲：护甲抵挡攻击时给敌人施加 2 层霜冻）
        for (const ab of this.onArmorBlockItems) {
          const cfg = ab.onArmorBlock;
          if (!cfg) continue;
          const chance = cfg.chance != null ? Number(cfg.chance) : 100;
          if (chance >= 100 || this.rng.chance(chance / 100)) {
            if (cfg.applyStatus && enemy.alive) {
              this._applyStatusToEnemy(enemy, cfg.applyStatus.type, Number(cfg.applyStatus.stacks || 1), ab.def.name);
            }
          }
        }
      }
      const dmg = Math.max(0, raw - blocked);
      this.player.hp = Math.max(0, this.player.hp - dmg);
      this.stats.damageTaken += dmg;

      this.bus.emit("battle:enemy_attack", {
        enemyUid: enemy.uid,
        enemyName: enemy.name,
        damage: dmg,
        blocked,
        playerHp: this.player.hp,
      });

      // 玩家荆棘反伤
      const thorns = this.player.statuses.get("thorns");
      if (thorns > 0 && enemy.alive) {
        this._dealDamageToEnemy(enemy, "__thorns", { id: "thorns", name: "荆棘", type: "status" }, {
          baseDamage: thorns,
          damageType: "true",
          crit: false,
        });
      }

      // 防具/饰品受击反击 (onPlayerHit)
      if (this.player.hp > 0) {
        for (const hItem of this.onPlayerHitItems) {
          const oh = hItem.onHit;
          if (oh.armor || oh.armorGain) this._addPlayerStatus("armor", Number(oh.armor || oh.armorGain), hItem.def.name, hItem.uid, hItem.def);
          if (oh.damage && enemy.alive) {
            this._dealDamageToEnemy(enemy, hItem.uid, hItem.def, {
              baseDamage: Number(oh.damage),
              damageType: oh.damageType || "physical",
              crit: false,
            });
          }
          if (oh.applyEnemyStatus && enemy.alive) {
            for (const st of EffectRegistryKit.normalizeStatusEntries(oh.applyEnemyStatus)) {
              this._applyStatusToEnemy(enemy, st.type, st.stacks, hItem.def.name);
            }
          }
        }
      }
    }

    _executeEnemySkill(enemy, skill) {
      for (const ef of skill.effects || []) {
        if (ef.type === "apply_status" && ef.statusType) {
          if (ef.target === "self" || ef.statusType === "armor" || ef.statusType === "strength") {
            enemy.statuses.add(ef.statusType, Number(ef.statusStacks || ef.value || 1));
          } else {
            this._addPlayerStatus(ef.statusType, Number(ef.statusStacks || ef.value || 1), `${enemy.name}·${skill.name}`);
          }
        } else if (ef.type === "damage" || ef.damage) {
          const raw = Number(ef.damage || ef.value || enemy.damage);
          const blocked = ef.damageType === "magic" ? 0 : Math.min(this.player.statuses.get("armor"), raw);
          if (blocked > 0) this.player.statuses.remove("armor", blocked);
          const dealt = Math.max(0, raw - blocked);
          this.player.hp = Math.max(0, this.player.hp - dealt);
          this.stats.damageTaken += dealt;
        } else if (ef.type === "heal" || ef.healAmount) {
          enemy.hp = Math.min(enemy.maxHp, enemy.hp + Number(ef.healAmount || ef.value || 15));
        } else if (ef.type === "armor" || ef.armorAmount) {
          enemy.statuses.add("armor", Number(ef.armorAmount || ef.value || 10));
        } else if (ef.type === "summon" && ef.summonEnemy && this.enemies.length < 4) {
          this._spawnEnemy(ef.summonEnemy);
        }
      }
      this.bus.emit("battle:enemy_skill", { enemyUid: enemy.uid, enemyName: enemy.name, skillName: skill.name });
    }

    _checkBattleEnd() {
      if (this.sm.state !== "running") return true;
      if (this.getAliveEnemies().length === 0) {
        this.sm.send("win");
        this.bus.emit("battle:end", { outcome: "victory", stats: { ...this.stats }, goldGained: this.goldGainedInBattle });
        return true;
      }
      if (this.player.hp <= 0) {
        this.sm.send("lose");
        this.bus.emit("battle:end", { outcome: "defeat", stats: { ...this.stats }, goldGained: 0 });
        return true;
      }
      return false;
    }

    snapshot() {
      const ballEdgeIdx = this.track.length ? Math.floor(this.runner.progress) % this.track.length : 0;
      const ballEdge = this.track[ballEdgeIdx] || null;
      const overviewList = Object.values(this.itemOverview)
        .sort((a, b) => (b.damage + b.armor + b.heal) - (a.damage + a.armor + a.heal))
        .slice(0, 10);

      return {
        state: this.sm.state,
        floor: this.floor,
        time: +this.time.toFixed(2),
        speedScale: this.speedScale,
        player: {
          hp: this.player.hp,
          maxHp: this.player.maxHp,
          stamina: +this.player.stamina.toFixed(1),
          maxStamina: this.player.maxStamina,
          statuses: this.player.statuses.snapshot(),
        },
        selectedEnemyUid: this.selectedEnemyUid,
        enemies: this.enemies.map((e) => ({
          uid: e.uid,
          name: e.name,
          image: e.image,
          hp: e.hp,
          maxHp: e.maxHp,
          damage: e.damage,
          dodge: e.dodge,
          cooldown: e.cooldown,
          attackProgress: Math.min(1, e.attackTimer / e.cooldown),
          alive: e.alive,
          statuses: e.statuses.snapshot(),
          affixes: e.affixes.map((a) => ({ name: a.name, description: a.description })),
          skills: e.skills.map((s) => ({ name: s.name, description: s.description })),
        })),
        ball: {
          trackIndex: this.trackIndex,
          edgeIndex: ballEdgeIdx,
          progress: this.runner.progress,
          edge: ballEdge,
          speed: +this.runner.getCurrentSpeed().toFixed(2),
          loopCount: this.stats.loops,
          lastLoopTime: +this.runner.getLastLoopTime().toFixed(2),
        },
        consumedUids: [...this.consumedUids],
        stats: { ...this.stats },
        overview: overviewList,
      };
    }
  }

  return { BattleEngine };
});
