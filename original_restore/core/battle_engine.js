/* ============================================================
 * original_restore/core/battle_engine.js —— 原版《背包地牢》多敌实时球道战斗引擎（零 DOM）
 *
 * 完整消费 portable_kit/lib/：
 *   ShapeKit / GridKit / TrackRunnerKit / DamageKit / EffectRegistryKit / RNGKit / EventKit
 *
 * 忠实还原：
 *   - 沿包裹外轮廓连续跑球撞击 ◉/◆ 触发孔 + ☆◇○ Buff 接线拓扑（含触发链、减耗、回血、计数加成）
 *   - 7 大品类真实协同：Bag / Weapon / Defense / Accessory / Medium / Relic(全 21 种 relicEffects) / Consumable
 *   - 原版状态时序衰减引擎：strength(攻击减1)、regeneration(1s)、poison/burn(2s)、frenzy/frost/vitality/corrosion(2s)、ethereal/invincible/berserk(1s)、shelter(挡负面)
 *   - 物品级状态管理器 ItemStatusManager（封印 sealed / 腐蚀 corroded 30% 失手）
 *   - 首章全部 15 种敌人词条 + 9 种敌人技能效果 + 随机预选下一技能 nextSkill
 *   - onLoopComplete / onArmorBlock / battlePeriodicEffects / counterConfig / selfBuffsFromAdjacent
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

  const STATUS_META = DamageKit.STATUS_META || {};
  const MAX_CHAIN_DEPTH = 4;

  // 原版状态定时结算/衰减间隔（秒）
  const STATUS_TICK_RULES = {
    regeneration: { interval: 1.0, kind: "hot" },
    regen:        { interval: 1.0, kind: "hot" },
    healing:      { interval: 1.0, kind: "hot" },
    poison:       { interval: 2.0, kind: "dot" },
    burn:         { interval: 2.0, kind: "dot" },
    bleed:        { interval: 2.0, kind: "dot" },
    frenzy:       { interval: 2.0, kind: "decay" },
    vitality:     { interval: 2.0, kind: "decay" },
    frost:        { interval: 2.0, kind: "decay" },
    freeze:       { interval: 2.0, kind: "decay" },
    slow:         { interval: 2.0, kind: "decay" },
    corrosion:    { interval: 2.0, kind: "decay" },
    ethereal:     { interval: 1.0, kind: "decay" },
    invincible:   { interval: 1.0, kind: "decay" },
    berserk:      { interval: 1.0, kind: "decay" },
  };

  const RANDOM_POSITIVE_POOL = ["armor", "strength", "regeneration", "frenzy", "vitality", "thorns", "shelter"];
  const RANDOM_NEGATIVE_POOL = ["poison", "burn", "frost", "weak", "vulnerable"];

  class BattleEngine {
    constructor(opts) {
      const o = opts || {};
      this.bus = o.bus || new EventKit.EventBus({ maxLog: 600 });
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
      this.counterValues = o.counterValues || {}; // 跨层持久计数（如炎龙/腐龙/焚天）
      this.battleCounters = {}; // 仅本场有效的战斗内计数（counterConfig.type === "battle"）

      this.time = 0;
      this.speedScale = o.speedScale || 1;
      this.baseMinLoopTime = o.minLoopTime ?? 2.0;
      this.goldGainedInBattle = 0;
      this.maxHpGainedInBattle = 0;
      this.consumedUids = new Set();
      this.itemTriggerCounts = {};
      this.itemStatuses = new Map(); // uid -> { sealedUntil: number, corrodedUntil: number }
      this.lowHpTriggeredRelics = new Set(); // low_hp_frenzy_vitality_once 仅触发一次
      this.loopArmorRelicCounters = {}; // relicUid -> counter
      this._insideStatusHook = false;

      // 玩家战斗实体
      this.player = {
        hp: o.playerHp ?? 120,
        maxHp: o.playerMaxHp ?? 120,
        stamina: o.maxStamina ?? 50,
        maxStamina: o.maxStamina ?? 50,
        staminaRegenRate: o.staminaRegenRate ?? 0.15,
        statuses: new DamageKit.StatusHolder(),
        statusTimers: {},
      };
      this.player.statuses.add("mana", 2);
      for (const [st, val] of Object.entries(o.permanentBattleStartStatuses || {})) {
        if (val > 0) this.player.statuses.add(st, val);
      }

      // 重建分层网格、球道、触发查找表、Buff 拓扑与周期/受击/完圈表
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
      this.triggerEntryByUid = new Map();
      this.onPlayerHitItems = [];
      this.onArmorBlockItems = [];
      this.onLoopItems = [];
      this.periodicItems = [];
      this.counterListeners = [];
      this.itemGeometries = new Map();
      const buffPoints = [];

      for (const it of this.items) {
        const def = this.itemsById[it.id];
        if (!def || !def.shapePattern) continue;
        const g = ShapeKit.geometry(def.shapePattern, it.rotation || 0, it.x, it.y);
        if (!this.grid.addTop(it.uid, g.cells).ok) continue;
        this.itemGeometries.set(it.uid, g);

        // 所有棋盘物品都登记一个 entry（方便媒介/完圈/周期 triggerSelf 引用）
        const entry = { uid: it.uid, id: it.id, def, triggers: g.triggers, cells: g.cells, inst: it };
        this.triggerEntryByUid.set(it.uid, entry);
        if (g.triggers.length > 0) {
          this.triggerEntries.push(entry);
        }

        // 初始化持久计数初始值
        if (def.initialPersistentCount && this.counterValues[it.uid] == null) {
          this.counterValues[it.uid] = Number(def.initialPersistentCount) || 0;
        }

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
        if (def.battlePeriodicEffects) {
          const arr = Array.isArray(def.battlePeriodicEffects) ? def.battlePeriodicEffects : [def.battlePeriodicEffects];
          for (const pe of arr) {
            if (pe && pe.interval > 0) {
              this.periodicItems.push({ uid: it.uid, id: it.id, def, cfg: pe, timer: 0 });
            }
          }
        }
        if (def.counterConfig) {
          this.counterListeners.push({ uid: it.uid, id: it.id, def, cfg: def.counterConfig });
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
      this.buffRelations = this._buildBuffRelations(buffPoints);
      this.buffPackages = this._buildRealBuffPackages(buffPoints);

      this.pipeline = new DamageKit.DamagePipeline(o.multipliers || { floor: 1 });
      this.runner = new TrackRunnerKit.TrackRunner({
        track: this.track,
        baseSpeed: o.baseBallSpeed ?? 5,
        minLoopTime: this.baseMinLoopTime,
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
        enemiesKilled: 0,
        duration: 0,
      };
      this.itemOverview = {};

      // 应用开战遗物/自身初始效果与球速修饰
      this._applyBattleStartPassives();
      this._syncBallSpeedModifiers();
    }

    get state() { return this.sm.state; }

    // ==================== 遗物查询辅助 ====================
    _getRelicEffectsByType(type) {
      const out = [];
      for (const r of this.relics) {
        const def = this.itemsById[r.id];
        if (!def || !Array.isArray(def.relicEffects)) continue;
        for (const eff of def.relicEffects) {
          if (eff && eff.type === type) out.push({ relic: r, def, effect: eff });
        }
      }
      return out;
    }

    _hasRelicEffect(type) {
      return this._getRelicEffectsByType(type).length > 0;
    }

    // ==================== 计数读取辅助 ====================
    getItemCounter(uid) {
      const entry = this.triggerEntryByUid.get(uid);
      const isPersistent = entry && entry.def && entry.def.counterConfig && entry.def.counterConfig.type === "persistent";
      if (isPersistent || (entry && entry.def && entry.def.initialPersistentCount != null)) {
        return this.counterValues[uid] || 0;
      }
      return this.battleCounters[uid] || 0;
    }

    incrementItemCounter(uid, inc) {
      const delta = Number(inc) || 1;
      const entry = this.triggerEntryByUid.get(uid);
      const cfg = entry && entry.def && entry.def.counterConfig;
      const isPersistent = (cfg && cfg.type === "persistent") || (entry && entry.def && entry.def.initialPersistentCount != null);
      if (isPersistent) {
        const cap = entry && entry.def && entry.def.maxPersistentCount ? Number(entry.def.maxPersistentCount) : Infinity;
        this.counterValues[uid] = Math.min(cap, (this.counterValues[uid] || 0) + delta);
        return this.counterValues[uid];
      }
      const cap = cfg && cfg.capAtMax && cfg.maxCount ? Number(cfg.maxCount) : Infinity;
      this.battleCounters[uid] = Math.min(cap, (this.battleCounters[uid] || 0) + delta);
      return this.battleCounters[uid];
    }

    // ==================== 物品级状态管理（封印/腐蚀） ====================
    isItemSealed(uid) {
      const st = this.itemStatuses.get(uid);
      return Boolean(st && st.sealedUntil > this.time);
    }

    isItemCorroded(uid) {
      const st = this.itemStatuses.get(uid);
      return Boolean(st && st.corrodedUntil > this.time);
    }

    applyItemStatus(uid, type, duration, sourceName) {
      const dur = Math.max(1, Number(duration) || 3);
      const rec = this.itemStatuses.get(uid) || { sealedUntil: 0, corrodedUntil: 0 };
      const until = this.time + dur;
      if (type === "sealed") rec.sealedUntil = Math.max(rec.sealedUntil, until);
      else if (type === "corroded") rec.corrodedUntil = Math.max(rec.corrodedUntil, until);
      this.itemStatuses.set(uid, rec);

      const entry = this.triggerEntryByUid.get(uid);
      const itemName = entry && entry.def ? entry.def.name : uid;
      this.bus.emit("battle:item_status", { uid, itemName, type, duration: dur, source: sourceName || "" });
      this._emitFloat(type === "sealed" ? `封印 ${itemName}` : `腐蚀 ${itemName}`, "debuff", "player", uid);
    }

    clearAllItemStatuses() {
      let cleared = 0;
      for (const [, rec] of this.itemStatuses.entries()) {
        if (rec.sealedUntil > this.time || rec.corrodedUntil > this.time) cleared++;
      }
      this.itemStatuses.clear();
      return cleared;
    }

    // ==================== 战斗中消耗品支持方法 ====================
    removeRandomNegativeStatus() {
      const negs = Object.entries(this.player.statuses.snapshot())
        .filter(([k, v]) => v > 0 && STATUS_META[k] && STATUS_META[k].polarity === "negative")
        .map(([k]) => k);
      if (!negs.length) return null;
      const pick = negs[Math.floor(this.rng.next() * negs.length)];
      const stacks = this.player.statuses.get(pick);
      this.player.statuses.remove(pick, stacks);
      delete this.player.statusTimers[pick];
      this._emitFloat(`净化 ${STATUS_META[pick].name}`, "buff", "player");
      return pick;
    }

    removeSpecificStatus(statusType) {
      if (!statusType) return 0;
      const cur = this.player.statuses.get(statusType);
      if (cur > 0) {
        this.player.statuses.remove(statusType, cur);
        delete this.player.statusTimers[statusType];
      }
      return cur;
    }

    clearNegativeStatuses() {
      const cleared = [];
      for (const [k, v] of Object.entries(this.player.statuses.snapshot())) {
        if (v > 0 && STATUS_META[k] && STATUS_META[k].polarity === "negative") {
          this.player.statuses.remove(k, v);
          delete this.player.statusTimers[k];
          cleared.push(k);
        }
      }
      if (cleared.length) this._emitFloat(`清除 ${cleared.length} 项负面`, "buff", "player");
      return cleared;
    }

    _emitFloat(text, kind, side, uid) {
      this.bus.emit("battle:float", { text, kind: kind || "info", side: side || "player", uid: uid || null, time: this.time });
    }

    // ==================== 敌方生成与技能预选 ====================
    _spawnEnemy(tpl) {
      this.enemySeq += 1;
      const e = {
        uid: `en_${this.enemySeq}_${tpl.name}`,
        name: tpl.name,
        image: tpl.image || tpl.name,
        summonTag: tpl.summonTag || tpl.name,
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
        nextSkill: null,
        lastSkillId: null,
        affixes: tpl.affixes || [],
        statuses: new DamageKit.StatusHolder(),
        statusTimers: {},
        regenAccum: 0,
        alive: true,
        weaponHitsSeen: {},
      };
      for (const st of tpl.initialStatuses || []) {
        if (st.type && st.stacks > 0) e.statuses.add(st.type, st.stacks);
      }
      for (const af of e.affixes) {
        if (af.type === "armor_on_start" && af.value > 0) {
          e.statuses.add("armor", Number(af.value));
        } else if (af.type === "thorns_on_start" && af.value > 0) {
          e.statuses.add("thorns", Number(af.value));
        }
      }
      this._pickNextEnemySkill(e);
      this.enemies.push(e);
      return e;
    }

    _pickNextEnemySkill(enemy) {
      if (!enemy.skills || !enemy.skills.length) {
        enemy.nextSkill = null;
        return;
      }
      if (enemy.skills.length === 1) {
        enemy.nextSkill = enemy.skills[0];
        return;
      }
      // 优先从非上次释放的技能池中确定性随机抽取，防止多技能 Boss/精英卡死在单一低费技能
      const cands = enemy.skills.filter((s) => (s.id || s.name) !== enemy.lastSkillId);
      const pool = cands.length ? cands : enemy.skills;
      enemy.nextSkill = pool[Math.floor(this.rng.next() * pool.length)];
    }

    // ==================== Buff 拓扑构建（精确解析 buffs.{star|diamond|circle}） ====================
    _normBuffKey(bpType) {
      if (bpType === "diamondBuff") return "diamond";
      if (bpType === "circleBuff") return "circle";
      return bpType;
    }

    _matchesBuffFilter(realBuff, tgtDef) {
      if (!realBuff || !tgtDef) return false;
      if (realBuff.targetType && realBuff.targetType !== tgtDef.type) return false;
      if (realBuff.targetTag && !(tgtDef.tags || []).includes(realBuff.targetTag)) return false;
      return true;
    }

    _buildBuffRelations(buffPoints) {
      const byTarget = new Map(); // targetUid -> [{ srcUid, srcDef, buffType, spec }]
      const bySource = new Map(); // srcUid -> [{ targetUid, tgtDef, buffType, spec }]
      const seen = new Set();

      for (const bp of buffPoints || []) {
        const targetUid = this.grid.top.ownerOf(bp.x, bp.y);
        if (!targetUid || targetUid === bp.ownerUid) continue;
        const srcInst = this.itemByUid.get(bp.ownerUid);
        const tgtInst = this.itemByUid.get(targetUid);
        const srcDef = srcInst && this.itemsById[srcInst.id];
        const tgtDef = tgtInst && this.itemsById[tgtInst.id];
        if (!srcDef || !tgtDef) continue;

        const normKey = this._normBuffKey(bp.buffType);
        const pairKey = `${bp.ownerUid}->${targetUid}:${normKey}`;
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);

        const realBuff = srcDef.buffs && (srcDef.buffs[normKey] || srcDef.buffs[bp.buffType]);
        if (!realBuff || !this._matchesBuffFilter(realBuff, tgtDef)) continue;

        const rel = { srcUid: bp.ownerUid, srcDef, targetUid, tgtDef, buffType: normKey, spec: realBuff };
        if (!byTarget.has(targetUid)) byTarget.set(targetUid, []);
        byTarget.get(targetUid).push(rel);
        if (!bySource.has(bp.ownerUid)) bySource.set(bp.ownerUid, []);
        bySource.get(bp.ownerUid).push(rel);
      }
      return { byTarget, bySource };
    }

    _buildRealBuffPackages(buffPoints) {
      const fallback = DamageKit.buildBuffPackages(this.buffLinks, BUFF_RULES);
      const out = {};

      for (const [targetUid, rels] of this.buffRelations.byTarget.entries()) {
        const pack = (out[targetUid] = {
          strength: 0,
          critChance: 0,
          critDamageBonus: 0,
          mana: 0,
          damageMultiplier: 1,
          lifeStealPercent: 0,
          noStaminaCost: false,
          staminaCostMultiplier: 1,
          useManaStackCost: 0,
        });
        for (const r of rels) {
          const b = r.spec;
          if (b.addDamage) pack.strength += Number(b.addDamage) || 0;
          if (b.addStrength) pack.strength += Number(b.addStrength) || 0;
          if (b.addCritRate) pack.critChance += Number(b.addCritRate) || 0;
          if (b.addCritDamage) pack.critDamageBonus += Number(b.addCritDamage) || 0;
          if (b.addMana) pack.mana += Number(b.addMana) || 0;
          if (b.damageMultiplier) pack.damageMultiplier *= Number(b.damageMultiplier) || 1;
          if (b.lifeStealPercent) pack.lifeStealPercent += Number(b.lifeStealPercent) || 0;
          if (b.noStaminaCost) pack.noStaminaCost = true;
          if (b.staminaCostMultiplier) pack.staminaCostMultiplier *= Number(b.staminaCostMultiplier) || 1;
          if (b.useManaStackCost) pack.useManaStackCost += Number(b.useManaStackCost) || 0;
        }
      }

      // 合并未定义专属 buffs 字段的通用贴片/饰品（如测试用 ☆▣☆）
      for (const [uid, fb] of Object.entries(fallback)) {
        const hasRealSource = this.buffRelations.byTarget.has(uid);
        if (!hasRealSource && !out[uid]) {
          out[uid] = Object.assign({ damageMultiplier: 1, lifeStealPercent: 0, noStaminaCost: false, staminaCostMultiplier: 1, useManaStackCost: 0 }, fb);
        }
      }
      return out;
    }

    _getStarOrDiamondTargets(srcUid, buffKey, filterSpec) {
      const g = this.itemGeometries.get(srcUid);
      if (!g || !g.buffPoints.length) return [];
      const out = [];
      const seen = new Set();
      for (const bp of g.buffPoints) {
        const nk = this._normBuffKey(bp.buffType);
        if (buffKey && nk !== buffKey) continue;
        const tUid = this.grid.top.ownerOf(bp.x, bp.y);
        if (!tUid || tUid === srcUid || seen.has(tUid)) continue;
        const te = this.triggerEntryByUid.get(tUid);
        if (!te) continue;
        if (filterSpec) {
          if (filterSpec.targetType && te.def.type !== filterSpec.targetType) continue;
          if (filterSpec.targetTag && !(te.def.tags || []).includes(filterSpec.targetTag)) continue;
        }
        seen.add(tUid);
        out.push(te);
      }
      return out;
    }

    _applyBattleStartPassives() {
      // 1) 上层防具/饰品的 battleStartStatuses
      for (const it of this.items) {
        const def = this.itemsById[it.id];
        if (!def) continue;
        if (Array.isArray(def.battleStartStatuses)) {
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
                if (bs.buffTargetType && tDef.type !== bs.buffTargetType) continue;
                if (bs.buffTargetTag && !(tDef.tags || []).includes(bs.buffTargetTag)) continue;
                matchedUids.add(tUid);
              }
              stacks += matchedUids.size * Number(bs.buffBonusPerItem);
            }
            if (stacks > 0 && bs.statusType) {
              this._addPlayerStatus(bs.statusType, stacks, def.name, it.uid, def);
            }
          }
        }
        // selfBuffsFromAdjacent：统计相邻 Buff 格内满足条件的物品，直接叠加到自身 buffPack
        if (def.selfBuffsFromAdjacent && typeof def.selfBuffsFromAdjacent === "object") {
          const sb = def.selfBuffsFromAdjacent;
          const targets = this._getStarOrDiamondTargets(it.uid, sb.buffPointType || null, {
            targetType: sb.targetType,
            targetTag: sb.targetTag,
          });
          if (targets.length > 0) {
            const pack = (this.buffPackages[it.uid] = this.buffPackages[it.uid] || {
              strength: 0, critChance: 0, critDamageBonus: 0, mana: 0,
              damageMultiplier: 1, lifeStealPercent: 0, noStaminaCost: false, staminaCostMultiplier: 1, useManaStackCost: 0,
            });
            if (sb.addDamagePerItem) pack.strength += targets.length * Number(sb.addDamagePerItem);
            if (sb.addCritRatePerItem) pack.critChance += targets.length * Number(sb.addCritRatePerItem);
            if (sb.damageMultiplierPerItem) pack.damageMultiplier *= 1 + targets.length * Number(sb.damageMultiplierPerItem) / 100;
          }
        }
      }

      // 2) 遗物开战效果（支持 triggerTypeEffects.self 或受击类遗物如 pain_orb）
      for (const r of this.relics) {
        const def = this.itemsById[r.id];
        if (!def) continue;
        const spec = this.triggerRegistry.resolveEffectSpec(def, "self");
        if (spec) {
          if (spec.onPlayerHit) {
            this.onPlayerHitItems.push({ uid: r.uid, id: r.id, def, onHit: spec.onPlayerHit });
          }
          if (spec.armor || spec.armorGain) this._addPlayerStatus("armor", Number(spec.armor || spec.armorGain), def.name, r.uid, def);
          if (spec.applyPlayerStatus && !spec.onPlayerHit) {
            for (const st of EffectRegistryKit.normalizeStatusEntries(spec.applyPlayerStatus)) {
              this._addPlayerStatus(st.type, st.stacks, def.name, r.uid, def);
            }
          }
        }
        // 痛觉宝珠（pain_orb：受击获得 2 层魔力，原版无 relicEffects 字段）
        if (def.id === "pain_orb" && !this.onPlayerHitItems.some((x) => x.uid === r.uid)) {
          this.onPlayerHitItems.push({ uid: r.uid, id: r.id, def, onHit: { applyPlayerStatus: { mana: 2 } } });
        }
      }
    }

    _syncBallSpeedModifiers() {
      // 1) 状态速度乘区（狂热/急速 +5%/层，冰霜/冰冻 -5%/层）
      const frenzy = this.player.statuses.get("frenzy");
      const haste = this.player.statuses.get("haste");
      const frost = this.player.statuses.get("frost") + this.player.statuses.get("freeze");
      const statusSpeedMult = Math.max(0.1, 1 + (frenzy + haste) * 0.05 - frost * 0.05);
      this.runner.setStatusSpeedMult(statusSpeedMult);

      // 2) 最短单圈时间减免与低血遗物（狂心引擎 / 速环刻印 / 血魔心脏 / 血魔指骨）
      let minLoopReduction = 0;
      let externalSpeedMult = 0;
      const isLowHp = this.player.hp > 0 && this.player.hp / Math.max(1, this.player.maxHp) < 0.2;

      for (const { effect } of this._getRelicEffectsByType("min_ball_loop_time_reduction")) {
        minLoopReduction += Number(effect.value) || 0;
      }
      for (const { effect } of this._getRelicEffectsByType("min_ball_loop_time_reduction_per_frenzy")) {
        const per = Number(effect.value) || 0.01;
        const cap = Number(effect.value2) || 0.5;
        minLoopReduction += Math.min(cap, frenzy * per);
      }
      if (isLowHp) {
        for (const { effect } of this._getRelicEffectsByType("low_hp_min_ball_loop_time_reduction")) {
          minLoopReduction += Number(effect.value) || 0;
        }
        for (const { effect } of this._getRelicEffectsByType("low_hp_ball_speed_boost")) {
          externalSpeedMult += (Number(effect.value) || 0) / 100;
        }
        for (const { relic, def, effect } of this._getRelicEffectsByType("low_hp_frenzy_vitality_once")) {
          if (!this.lowHpTriggeredRelics.has(relic.uid)) {
            this.lowHpTriggeredRelics.add(relic.uid);
            this._addPlayerStatus("frenzy", Number(effect.value) || 10, def.name, relic.uid, def);
            this._addPlayerStatus("vitality", Number(effect.value2) || 10, def.name, relic.uid, def);
          }
        }
      }

      this.runner.setMinLoopTime(Math.max(0.5, this.baseMinLoopTime - minLoopReduction));
      this.runner.setExternalSpeedMult(externalSpeedMult);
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

    getRandomAliveEnemy() {
      const alive = this.getAliveEnemies();
      if (!alive.length) return null;
      return alive[Math.floor(this.rng.next() * alive.length)];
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

      // 1) 玩家体力按最大耐力百分比回复（原版 vitality 活力 +50% 耐力回复）
      const vitalityMult = this.player.statuses.get("vitality") > 0 ? 1.5 : 1.0;
      this.player.stamina = Math.min(
        this.player.maxStamina,
        this.player.stamina + this.player.maxStamina * this.player.staminaRegenRate * vitalityMult * dt
      );

      // 2) 同步状态速度与遗物最短圈速修正
      this._syncBallSpeedModifiers();

      // 3) 连续球道推进
      const move = this.runner.update(dt, this.time);

      // 4) 拐角事件
      for (const corner of move.turnedCorners) {
        this.stats.corners++;
        this._handleCorner(corner);
        if (this._checkBattleEnd()) return;
      }

      // 5) O(1) 触发孔匹配与结算
      for (const edgeIdx of move.triggeredEdges) {
        const edge = this.track[edgeIdx];
        if (!edge) continue;
        const hits = this.triggerLookup.get(`${edge.x},${edge.y},${edge.side}`);
        if (!hits) continue;
        for (const h of hits) {
          this._executeItemTrigger(h.item, h.trigger.type, edge, 0, "ball");
          if (this._checkBattleEnd()) return;
        }
      }

      // 6) 完圈结算
      if (move.loopCompleted) {
        this.stats.loops++;
        this._handleLoopComplete();
        if (this._checkBattleEnd()) return;
      }

      // 7) 周期性物品效果（如跃拳袋鼠 / 时律击发器）
      this._tickPeriodicEffects(dt);
      if (this._checkBattleEnd()) return;

      // 8) 原版独立状态时序结算与衰减（1s 再生/无敌、2s 毒/灼烧/狂热/冰霜/活力）
      this._tickAllStatuses(dt);
      if (this._checkBattleEnd()) return;

      // 9) 多敌独立攻速、再生词条与预选技能条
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
            addPlayerStatus: (st, val, src) => this._addPlayerStatus(st, val, src, bag.uid, bagDef),
            applyPrimaryEnemyStatus: (st, val, src) => this._applyStatusToEnemy(this.getPrimaryEnemy(), st, val, src),
          });
        }
      }
      // 遗物：荆刺转轴 thorns_on_turn
      for (const { relic, def, effect } of this._getRelicEffectsByType("thorns_on_turn")) {
        this._addPlayerStatus("thorns", Number(effect.value) || 1, def.name, relic.uid, def);
      }
      this.bus.emit("battle:corner", { edge: corner.edge, corners: this.stats.corners });
    }

    _handleLoopComplete() {
      const trackCellSet = new Set(this.track.map((e) => `${e.x},${e.y}`));
      const trackBagCellCount = Math.max(trackCellSet.size, this.grid.base.map.size);

      // 1) 敌方完圈词条（如第 5 层精英岩浆怪：熔岩灼体每满一圈挂 2 层灼烧）
      for (const enemy of this.getAliveEnemies()) {
        for (const af of enemy.affixes || []) {
          if (af.type === "apply_player_status_on_ball_lap" && af.statusType) {
            this._addPlayerStatus(af.statusType, Number(af.statusStacks || af.value || 1), `${enemy.name}·${af.name}`);
          }
        }
      }

      // 2) 遗物完圈效果（巡环护片 armor_on_loop_counter / 万灵巢心 heal_percent_on_loop_per_unique_creature）
      for (const { relic, def, effect } of this._getRelicEffectsByType("armor_on_loop_counter")) {
        const cap = Number(effect.value) || 30;
        const step = Number(effect.value2) || 1;
        const next = Math.min(cap, (this.loopArmorRelicCounters[relic.uid] || 0) + step);
        this.loopArmorRelicCounters[relic.uid] = next;
        this._addPlayerStatus("armor", next, def.name, relic.uid, def);
      }
      const uniqueCreatures = new Set(
        this.items
          .filter((it) => {
            const d = this.itemsById[it.id];
            return d && (d.tags || []).includes("creature");
          })
          .map((it) => it.id)
      ).size;
      if (uniqueCreatures > 0) {
        for (const { relic, def, effect } of this._getRelicEffectsByType("heal_percent_on_loop_per_unique_creature")) {
          const pct = uniqueCreatures * (Number(effect.value) || 1);
          const amt = Math.max(1, Math.round((this.player.maxHp * pct) / 100));
          this._healPlayer(amt, def.name, relic.uid, def);
        }
      }

      // 3) 棋盘物品完圈效果（onLoopComplete 全字段落地）
      for (const li of this.onLoopItems) {
        const ol = li.onLoopComplete;
        if (!ol || this.isItemSealed(li.uid)) continue;

        const stCost = Number(ol.staminaCost) || 0;
        if (stCost > 0) {
          if (this.player.stamina < stCost) continue;
          this.player.stamina -= stCost;
        }

        if (ol.armorByGrid) {
          this._addPlayerStatus("armor", trackBagCellCount, li.def.name, li.uid, li.def);
        }
        if (ol.armor) this._addPlayerStatus("armor", Number(ol.armor), li.def.name, li.uid, li.def);
        if (ol.heal) this._healPlayer(Number(ol.heal), li.def.name, li.uid, li.def);
        if (ol.healPercent) {
          const amt = Math.max(1, Math.round((this.player.maxHp * Number(ol.healPercent)) / 100));
          this._healPlayer(amt, li.def.name, li.uid, li.def);
        }
        if (ol.restoreStamina) {
          this.player.stamina = Math.min(this.player.maxStamina, this.player.stamina + Number(ol.restoreStamina));
        }
        if (ol.speedBoost) {
          this.runner.addLoopSpeedBonus(li.uid, Number(ol.speedBoost), ol.speedBoostMax != null ? Number(ol.speedBoostMax) : 0.3);
        }
        if (ol.damage) {
          const target = this.getPrimaryEnemy();
          if (target) this._dealDamageToEnemy(target, li.uid, li.def, { baseDamage: Number(ol.damage), damageType: "physical", crit: false });
        }
        if (ol.applyPlayerStatus) {
          const g = this.itemGeometries.get(li.uid);
          const list = Array.isArray(ol.applyPlayerStatus) ? ol.applyPlayerStatus : [ol.applyPlayerStatus];
          for (const st of list) {
            const stType = st.type || st.statusType;
            let stacks = Number(st.stacks || st.value || 1);
            if (st.buffBonusPerItem && g && g.buffPoints.length) {
              const matched = this._getStarOrDiamondTargets(li.uid, null, {
                targetType: st.buffTargetType,
                targetTag: st.buffTargetTag,
              });
              stacks += matched.length * Number(st.buffBonusPerItem);
            }
            if (stType && stacks > 0) this._addPlayerStatus(stType, stacks, li.def.name, li.uid, li.def);
          }
        }
        if (ol.applyRandomEffects) {
          for (const re of ol.applyRandomEffects) {
            const stType = RANDOM_POSITIVE_POOL[Math.floor(this.rng.next() * RANDOM_POSITIVE_POOL.length)];
            this._addPlayerStatus(stType, Number(re.stacks || 1), li.def.name, li.uid, li.def);
          }
        }
        if (ol.removeEnemyPositiveOnLoop) {
          const target = this.getPrimaryEnemy();
          if (target) {
            let rem = Number(ol.removeEnemyPositiveOnLoop) || 1;
            for (const [k, v] of Object.entries(target.statuses.snapshot())) {
              if (rem <= 0) break;
              if (v > 0 && STATUS_META[k] && STATUS_META[k].polarity === "positive") {
                const take = Math.min(v, rem);
                target.statuses.remove(k, take);
                rem -= take;
              }
            }
          }
        }
        if (ol.damageAllEnemiesByCounterMultiplier) {
          const cnt = this.getItemCounter(li.uid);
          const dmg = Math.round(cnt * Number(ol.damageAllEnemiesByCounterMultiplier));
          if (dmg > 0) {
            for (const en of this.getAliveEnemies()) {
              this._dealDamageToEnemy(en, li.uid, li.def, { baseDamage: dmg, damageType: "magic", crit: false });
            }
          }
        }
        if (ol.triggerSelf) {
          const entry = this.triggerEntryByUid.get(li.uid);
          if (entry) this._executeItemTrigger(entry, ol.triggerSelf.triggerType || "self", null, 1, "loop");
        }
        if (ol.triggerStarTargets) {
          const times = Number(ol.triggerStarTargets) || 1;
          const targets = this._getStarOrDiamondTargets(li.uid, "star", null);
          for (let t = 0; t < times; t++) {
            for (const te of targets) this._executeItemTrigger(te, "circle", null, 1, "loop");
          }
        }
        if (ol.triggerStarTargetsByCounterMultiplier) {
          const cnt = this.getItemCounter(li.uid);
          if (cnt > 0) {
            const mult = Math.min(5, Math.max(1, Math.round(cnt * Number(ol.triggerStarTargetsByCounterMultiplier))));
            const targets = this._getStarOrDiamondTargets(li.uid, "star", null);
            for (const te of targets) this._executeItemTrigger(te, "circle", null, 1, "loop", { damageMultiplier: mult });
            this.battleCounters[li.uid] = 0;
          }
        }
        if (ol.triggerDiamondTargetsByCounterMultiplier) {
          const cnt = this.getItemCounter(li.uid);
          if (cnt > 0) {
            const mult = Math.min(5, Math.max(1, Math.round(cnt * Number(ol.triggerDiamondTargetsByCounterMultiplier))));
            const targets = this._getStarOrDiamondTargets(li.uid, "diamond", null);
            for (const te of targets) this._executeItemTrigger(te, "circle", null, 1, "loop", { damageMultiplier: mult });
            this.battleCounters[li.uid] = 0;
          }
        }
        if (ol.incrementOwnCounter) {
          const cur = this.incrementItemCounter(li.uid, Number(ol.incrementOwnCounter) || 1);
          const maxCnt = li.def.counterConfig ? Number(li.def.counterConfig.maxCount || 10) : 10;
          if (cur >= maxCnt && Array.isArray(ol.counterMaxEffects)) {
            this.battleCounters[li.uid] = 0;
            for (const ce of ol.counterMaxEffects) {
              if (ce.type === "trigger_star_targets") {
                const targets = this._getStarOrDiamondTargets(li.uid, "star", null);
                for (const te of targets) {
                  this._executeItemTrigger(te, "circle", null, 1, "counter_max", {
                    damageMultiplier: Number(ce.damageMultiplier || 1),
                  });
                }
              }
            }
          }
        }
        if (ol.rotateStarTargets) {
          // 折相转轮真实机制：若 ☆ 位置物品顺时针旋转 90° 后占格集合不变，则真正旋转 90° 并重建触发查找表
          const targets = this._getStarOrDiamondTargets(li.uid, "star", null);
          let rotatedAny = false;
          for (const te of targets) {
            if (!te.inst || !te.def || !te.def.shapePattern) continue;
            const curG = this.itemGeometries.get(te.uid);
            const nextRot = ((te.inst.rotation || 0) + 1) % 4;
            const nextG = ShapeKit.geometry(te.def.shapePattern, nextRot, te.inst.x, te.inst.y);
            if (!curG || curG.cells.length !== nextG.cells.length) continue;
            const curSet = new Set(curG.cells.map((c) => `${c.x},${c.y}`));
            const sameFootprint = nextG.cells.every((c) => curSet.has(`${c.x},${c.y}`));
            if (!sameFootprint) continue;
            te.inst.rotation = nextRot;
            te.triggers = nextG.triggers;
            te.cells = nextG.cells;
            this.itemGeometries.set(te.uid, nextG);
            rotatedAny = true;
            this.bus.emit("battle:item_rotated", { uid: te.uid, name: te.def.name, rotation: nextRot, source: li.def.name });
            this._emitFloat("↻ 旋转90°", "buff", "player", te.uid);
          }
          if (rotatedAny) {
            this.triggerLookup = GridKit.buildTriggerLookup(this.triggerEntries);
          }
        }
      }

      this.bus.emit("battle:loop", {
        loops: this.stats.loops,
        speed: +this.runner.getCurrentSpeed().toFixed(2),
        lastLoopTime: +this.runner.getLastLoopTime().toFixed(2),
      });
    }

    _tickPeriodicEffects(dt) {
      for (const pi of this.periodicItems) {
        if (this.isItemSealed(pi.uid)) continue;
        let interval = Number(pi.cfg.interval) || 3;
        if (pi.cfg.intervalReductionPerBuff) {
          const ir = pi.cfg.intervalReductionPerBuff;
          const matched = this._getStarOrDiamondTargets(pi.uid, ir.buffPointType || "star", {
            targetType: ir.targetType,
            targetTag: ir.targetTag,
          });
          interval = Math.max(0.5, interval - matched.length * (Number(ir.secondsPerItem) || 0.5));
        }
        pi.timer += dt;
        while (pi.timer >= interval) {
          pi.timer -= interval;
          const stCost = Number(pi.cfg.staminaCost) || 0;
          if (stCost > 0) {
            if (this.player.stamina < stCost) break;
            this.player.stamina -= stCost;
          }
          if (pi.cfg.incrementOwnCounter) {
            this.incrementItemCounter(pi.uid, Number(pi.cfg.incrementOwnCounter) || 1);
          }
          if (pi.cfg.triggerSelf) {
            const entry = this.triggerEntryByUid.get(pi.uid);
            if (entry) {
              this._executeItemTrigger(entry, pi.cfg.triggerSelf.triggerType || "self", null, 1, "periodic", {
                targetOverride: pi.cfg.triggerSelf.target,
              });
            }
          }
          if (this._checkBattleEnd()) return;
        }
      }
    }

    _onItemTriggeredForCounters(triggeredEntry, execRes, sourceType, chainDepth) {
      for (const cl of this.counterListeners) {
        const cfg = cl.cfg;
        if (!cfg) continue;
        if (cfg.countBuffPointTriggers === false && sourceType !== "ball") continue;
        if (cfg.skipCountOnCounterMaxChain && sourceType === "counter_max") continue;
        if (Array.isArray(cfg.countSourceTypes) && cfg.countSourceTypes.length > 0 && !cfg.countSourceTypes.includes(sourceType)) {
          continue;
        }
        if (cfg.countOnCrit && !execRes.crit) continue;

        let matched = false;
        if (cl.uid === triggeredEntry.uid && !cfg.countTargetType && !cfg.countTargetTag && !cfg.countBuffPointTypes) {
          matched = true;
        } else if (cfg.countTargetType || cfg.countTargetTag || cfg.countBuffPointTypes) {
          if (cfg.countTargetType && triggeredEntry.def.type !== cfg.countTargetType) continue;
          if (cfg.countTargetTag && !(triggeredEntry.def.tags || []).includes(cfg.countTargetTag)) continue;
          if (Array.isArray(cfg.countBuffPointTypes) && cfg.countBuffPointTypes.length > 0) {
            const isInBuff = cfg.countBuffPointTypes.some((bt) =>
              this._getStarOrDiamondTargets(cl.uid, bt, null).some((te) => te.uid === triggeredEntry.uid)
            );
            if (!isInBuff) continue;
          }
          matched = true;
        }
        if (!matched) continue;

        const cur = this.incrementItemCounter(cl.uid, 1);

        // 缄默石：按计数提供武器触发打断几率
        if (cfg.interruptChanceFromCounterOnWeaponTrigger && triggeredEntry.def.type === "weapon") {
          const pct = Math.min(80, cur * (Number(cfg.interruptChanceFromCounterOnWeaponTrigger.chancePercentPerCounter) || 5));
          if (this.rng.chance(pct / 100)) {
            const t = this.getPrimaryEnemy();
            if (t) {
              t.attackTimer = 0;
              t.skillTimer = 0;
              this._emitFloat("打断!", "buff", "enemy");
            }
          }
        }

        const maxCount = Number(cfg.maxCount || 0);
        if (maxCount > 0 && cur >= maxCount && Array.isArray(cfg.onMaxEffects) && cfg.onMaxEffects.length > 0) {
          if (cfg.resetOnMax) this.battleCounters[cl.uid] = 0;
          for (const ef of cfg.onMaxEffects) {
            if (ef.type === "heal") {
              const amt = ef.isPercentage
                ? Math.max(1, Math.round((this.player.maxHp * Number(ef.value || 5)) / 100))
                : Number(ef.value || 5);
              this._healPlayer(amt, cl.def.name, cl.uid, cl.def);
            } else if (ef.type === "trigger_star_targets" && chainDepth < MAX_CHAIN_DEPTH) {
              const targets = this._getStarOrDiamondTargets(cl.uid, "star", null);
              for (const te of targets) this._executeItemTrigger(te, "circle", null, chainDepth + 1, "counter_max");
            } else if (ef.type === "trigger_self_random_enemy" && chainDepth < MAX_CHAIN_DEPTH) {
              const selfEntry = this.triggerEntryByUid.get(cl.uid);
              if (selfEntry) {
                this._executeItemTrigger(selfEntry, "circle", null, chainDepth + 1, "counter_max", {
                  targetOverride: "random_enemy",
                });
              }
            }
          }
        }
      }
    }

    _executeItemTrigger(entry, triggerType, edge, chainDepth, sourceType, extraOpts) {
      if (!entry || this.consumedUids.has(entry.uid)) return false;
      const srcType = sourceType || (chainDepth > 0 ? "chain" : "ball");

      // 1) 物品封印拦截（恶咒蛇人）
      if (this.isItemSealed(entry.uid)) {
        this.stats.triggerFails++;
        this.bus.emit("battle:trigger_fail", { uid: entry.uid, name: entry.def.name, reason: "已被封印", edge });
        this._emitFloat("已封印", "debuff", "player", entry.uid);
        return false;
      }

      // 2) 触发封锁减益拦截
      if (this.player.statuses.get("trigger_block") > 0) {
        this.player.statuses.remove("trigger_block", 1);
        this.stats.triggerFails++;
        this.bus.emit("battle:trigger_fail", { uid: entry.uid, name: entry.def.name, reason: "触发封锁", edge });
        return false;
      }

      const spec = this.triggerRegistry.resolveEffectSpec(entry.def, triggerType);

      // 3) 媒介 / 饰品通过 buffs.*.triggerTarget / randomTriggerTarget 触发邻位目标
      if (!spec && entry.def.buffs) {
        const starBuff = entry.def.buffs.star || entry.def.buffs.diamond || entry.def.buffs.circle;
        if (starBuff && (starBuff.triggerTarget || starBuff.randomTriggerTarget) && chainDepth < MAX_CHAIN_DEPTH) {
          const bKey = entry.def.buffs.star ? "star" : entry.def.buffs.diamond ? "diamond" : "circle";
          const cands = this._getStarOrDiamondTargets(entry.uid, bKey, starBuff);
          if (!cands.length) return false;

          let triggerCount = Number(starBuff.baseTriggerCount || 1);
          if (starBuff.extraTriggerCountPerDiamondItem) {
            const dTargets = this._getStarOrDiamondTargets(entry.uid, "diamond", null);
            triggerCount += dTargets.length * Number(starBuff.extraTriggerCountPerDiamondItem);
          }

          let firedAny = false;
          for (let tc = 0; tc < triggerCount; tc++) {
            const chosen = starBuff.randomTriggerTarget
              ? [cands[Math.floor(this.rng.next() * cands.length)]]
              : cands;
            for (const te of chosen) {
              if (this._executeItemTrigger(te, "circle", edge, chainDepth + 1, "medium")) {
                firedAny = true;
                if (starBuff.applyEnemyStatusOnHit) {
                  for (const st of EffectRegistryKit.normalizeStatusEntries(starBuff.applyEnemyStatusOnHit)) {
                    this._applyStatusToEnemy(this.getPrimaryEnemy(), st.type, st.stacks, entry.def.name);
                  }
                }
              }
            }
          }
          if (firedAny) {
            // 媒介自身被其他饰品增幅的 healPercentOnMediumTrigger
            for (const rel of this.buffRelations.byTarget.get(entry.uid) || []) {
              if (rel.spec.healPercentOnMediumTrigger) {
                const amt = Math.max(1, Math.round((this.player.maxHp * Number(rel.spec.healPercentOnMediumTrigger)) / 100));
                this._healPlayer(amt, rel.srcDef.name, rel.srcUid, rel.srcDef);
              }
            }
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

      // 4) 脚下包裹与 Buff 接线包（含动态来源计数加成）
      const underBagUid = edge ? this.grid.base.ownerOf(edge.x, edge.y) : null;
      const underBag = underBagUid ? this.bagByUid.get(underBagUid) : null;
      const underBagDef = underBag ? this.itemsById[underBag.id] : null;
      const bagHandler = underBagDef && underBagDef.bagEffect ? this.bagRegistry.get(underBagDef.bagEffect.type) : null;

      const basePack = this.buffPackages[entry.uid] || {};
      const buffPack = { ...basePack };
      const incomingRels = this.buffRelations.byTarget.get(entry.uid) || [];
      for (const rel of incomingRels) {
        const srcCnt = this.getItemCounter(rel.srcUid);
        if (rel.spec.addDamageFromSourcePersistentCount && srcCnt > 0) {
          buffPack.strength = (buffPack.strength || 0) + srcCnt * Number(rel.spec.addDamageFromSourcePersistentCount);
        }
        if (rel.spec.addCritDamageFromSourceCounter && srcCnt > 0) {
          buffPack.critDamageBonus = (buffPack.critDamageBonus || 0) + srcCnt * Number(rel.spec.addCritDamageFromSourceCounter);
        }
      }
      if (buffPack.mana) this._addPlayerStatus("mana", buffPack.mana, "Buff接线");

      // 5) 资源消耗判定 + 包裹/Buff/遗物省耐力与省魔力修正
      let staminaCost = (spec.noStaminaCost || buffPack.noStaminaCost) ? 0 : Math.round((Number(spec.staminaCost) || 0) * (buffPack.staminaCostMultiplier || 1));
      let manaCost = (Number(spec.manaCost) || 0) + (buffPack.useManaStackCost || 0);
      const cost = { stamina: staminaCost, mana: manaCost };

      if (bagHandler && bagHandler.modifyTriggerCost) {
        bagHandler.modifyTriggerCost(underBagDef.bagEffect, cost, { itemDef: entry.def, bagDef: underBagDef, rng: this.rng });
      }
      if (cost.stamina > 0) {
        const tags = entry.def.tags || [];
        for (const { effect } of this._getRelicEffectsByType("stamina_save_by_tag")) {
          if (!effect.targetTag || tags.includes(effect.targetTag)) {
            if (this.rng.chance((Number(effect.value) || 0) / 100)) {
              cost.stamina = 0;
              break;
            }
          }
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

      // 6) 包裹被动 + 遗物全局武器增伤乘区
      const bagStats = { damageMultiplier: (extraOpts && extraOpts.damageMultiplier) || 1, critRate: 0, critDamage: 0 };
      if (bagHandler && bagHandler.modifyTriggerStats) {
        bagHandler.modifyTriggerStats(underBagDef.bagEffect, bagStats, { itemDef: entry.def, bagDef: underBagDef, rng: this.rng });
      }
      if (entry.def.type === "weapon") {
        let weaponBoostPct = 0;
        for (const { effect } of this._getRelicEffectsByType("damage_boost")) {
          weaponBoostPct += Number(effect.value) || 0;
        }
        const commonRelics = this._getRelicEffectsByType("weapon_damage_boost_per_common_item");
        if (commonRelics.length) {
          const commonCnt = [...this.bags, ...this.items, ...this.relics].filter((x) => {
            const d = this.itemsById[x.id];
            return d && (d.rarity || "common") === "common";
          }).length;
          for (const { effect } of commonRelics) weaponBoostPct += commonCnt * (Number(effect.value) || 0);
        }
        const legRelics = this._getRelicEffectsByType("weapon_damage_boost_per_legendary_item");
        if (legRelics.length) {
          const legCnt = [...this.bags, ...this.items, ...this.relics].filter((x) => {
            const d = this.itemsById[x.id];
            return d && d.rarity === "legendary";
          }).length;
          for (const { effect } of legRelics) weaponBoostPct += legCnt * (Number(effect.value) || 0);
        }
        if (weaponBoostPct > 0) bagStats.damageMultiplier *= 1 + weaponBoostPct / 100;
      }

      // 7) 执行触发效果
      this.itemTriggerCounts[entry.uid] = trigCount + 1;
      const effSpec = extraOpts && extraOpts.targetOverride ? Object.assign({}, spec, { target: extraOpts.targetOverride }) : spec;
      const hadStrength = this.player.statuses.get("strength") > 0;
      const corroded = this.isItemCorroded(entry.uid);

      const execRes = this.triggerRegistry.execute(effSpec, {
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
        getRandomEnemy: () => this.getRandomAliveEnemy(),
        getAliveEnemies: () => this.getAliveEnemies(),
        getCounter: () => this.getItemCounter(entry.uid),
        incrementCounter: (inc) => this.incrementItemCounter(entry.uid, inc),
        getBuffMatchCount: (cfg) => {
          const targets = this._getStarOrDiamondTargets(entry.uid, (cfg && cfg.buffPointType) || null, cfg);
          return targets.length;
        },
        removePrimaryEnemyArmor: (amt) => {
          const t = this.getPrimaryEnemy();
          if (t && amt > 0) t.statuses.remove("armor", amt);
        },
        dealDamageToEnemy: (target, params) => {
          // 腐蚀武器：命中率 -30%（原版史莱姆王腐蚀）
          if (corroded && this.rng.chance(0.3)) {
            this.stats.dodges++;
            this.bus.emit("battle:dodge", { side: "enemy", name: target.name, source: `${entry.def.name}(腐蚀失手)` });
            this._emitFloat("腐蚀MISS", "miss", "enemy", entry.uid);
            return { amount: 0, blocked: 0, dodged: true };
          }
          return this._dealDamageToEnemy(target, entry.uid, entry.def, params);
        },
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
          t.skillTimer = 0;
          this._emitFloat("打断!", "buff", "enemy");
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
          return this._executeItemTrigger(next, "circle", edge, chainDepth + 1, "chain");
        },
      });

      // 原版 strength 攻击消耗：武器造成攻击后减 1 层力量
      if (hadStrength && Number(effSpec.damage) > 0 && (effSpec.damageType || "physical") === "physical") {
        this.player.statuses.remove("strength", 1);
      }

      // 8) 目标受 Buff 接线附带的触发后效果（回血/加状态/减速/加速/随机负面/连锁邻位）
      for (const rel of incomingRels) {
        const b = rel.spec;
        if (b.healOnTrigger) this._healPlayer(Number(b.healOnTrigger), rel.srcDef.name, rel.srcUid, rel.srcDef);
        if (b.healPercentOnTrigger) {
          const amt = Math.max(1, Math.round((this.player.maxHp * Number(b.healPercentOnTrigger)) / 100));
          this._healPlayer(amt, rel.srcDef.name, rel.srcUid, rel.srcDef);
        }
        if (b.healPercentFromSourceCounter) {
          const cnt = this.getItemCounter(rel.srcUid);
          if (cnt > 0) {
            const amt = Math.max(1, Math.round((this.player.maxHp * cnt * Number(b.healPercentFromSourceCounter)) / 100));
            this._healPlayer(amt, rel.srcDef.name, rel.srcUid, rel.srcDef);
          }
        }
        if (b.applyPlayerStatusOnTrigger) {
          for (const st of EffectRegistryKit.normalizeStatusEntries(b.applyPlayerStatusOnTrigger)) {
            if (st.chance >= 100 || this.rng.chance(st.chance / 100)) {
              this._addPlayerStatus(st.type, st.stacks, rel.srcDef.name, rel.srcUid, rel.srcDef);
            }
          }
        }
        if (b.applyPlayerStatusFromSourceCounter && b.applyPlayerStatusFromSourceCounter.statusType) {
          const cnt = this.getItemCounter(rel.srcUid);
          if (cnt > 0) {
            const per = Number(b.applyPlayerStatusFromSourceCounter.perCounter || 1);
            this._addPlayerStatus(b.applyPlayerStatusFromSourceCounter.statusType, Math.round(cnt * per), rel.srcDef.name, rel.srcUid, rel.srcDef);
          }
        }
        if (b.applyEnemyStatusOnTrigger) {
          for (const st of EffectRegistryKit.normalizeStatusEntries(b.applyEnemyStatusOnTrigger)) {
            if (st.chance >= 100 || this.rng.chance(st.chance / 100)) {
              this._applyStatusToEnemy(this.getPrimaryEnemy(), st.type, st.stacks, rel.srcDef.name);
            }
          }
        }
        if (b.triggerChanceStatus) {
          for (const st of EffectRegistryKit.normalizeStatusEntries(b.triggerChanceStatus)) {
            if (st.chance >= 100 || this.rng.chance(st.chance / 100)) {
              this._applyStatusToEnemy(this.getPrimaryEnemy(), st.type, st.stacks, rel.srcDef.name);
            }
          }
        }
        if (b.applyRandomNegativeStatusOnTrigger) {
          const pick = RANDOM_NEGATIVE_POOL[Math.floor(this.rng.next() * RANDOM_NEGATIVE_POOL.length)];
          const stacks = Number(b.applyRandomNegativeStatusOnTrigger.stacks || b.applyRandomNegativeStatusOnTrigger || 1);
          this._applyStatusToEnemy(this.getPrimaryEnemy(), pick, stacks, rel.srcDef.name);
        }
        if (b.speedBoost) {
          this.runner.addSpeedBoost(rel.srcUid, Number(b.speedBoostDuration || 2), Number(b.speedBoost), this.time);
        }
        if (b.triggerOtherTargetsOnTrigger && chainDepth < MAX_CHAIN_DEPTH) {
          const siblings = this._getStarOrDiamondTargets(rel.srcUid, rel.buffType, null).filter((x) => x.uid !== entry.uid);
          for (const sib of siblings) this._executeItemTrigger(sib, "circle", edge, chainDepth + 1, "chain");
        }
      }

      // 9) 遗物：生物触发回血（万灵之核 heal_percent_on_creature_trigger）
      if ((entry.def.tags || []).includes("creature")) {
        for (const { relic, def, effect } of this._getRelicEffectsByType("heal_percent_on_creature_trigger")) {
          const amt = Math.max(1, Math.round((this.player.maxHp * (Number(effect.value) || 1)) / 100));
          this._healPlayer(amt, def.name, relic.uid, def);
        }
      }

      // 10) 包裹触发后附加效果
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

      // 11) 一次性触发型消耗品
      if (entry.def.type === "consumable" && spec.maxTriggerCount == null) {
        this.consumedUids.add(entry.uid);
      }

      // 12) 计数器监听更新
      this._onItemTriggeredForCounters(entry, execRes, srcType, chainDepth);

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
      if (execRes.damageTotal > 0) {
        this._emitFloat(`${execRes.crit ? "暴击 " : ""}-${execRes.damageTotal}`, execRes.crit ? "crit" : "damage", "enemy", entry.uid);
      } else if (execRes.armorGained > 0) {
        this._emitFloat(`+${execRes.armorGained}甲`, "armor", "player", entry.uid);
      } else if (execRes.healed > 0) {
        this._emitFloat(`+${execRes.healed}血`, "heal", "player", entry.uid);
      }
      return true;
    }

    _dealDamageToEnemy(enemy, sourceUid, sourceDef, params) {
      if (!enemy || !enemy.alive || enemy.hp <= 0) return { amount: 0, blocked: 0, dodged: false };

      // 敌人无敌免疫（如鲨蜥兽瞬鳞护体）
      if (enemy.statuses.get("invincible") > 0 || enemy.statuses.get("ethereal") > 0) {
        this._emitFloat("无敌!", "miss", "enemy", sourceUid);
        return { amount: 0, blocked: 0, dodged: false, invincible: true };
      }

      // 闪避判定（基础闪避 + 词条 ranged_dodge_boost + 状态 dodge_boost）
      const tags = params.tags || [];
      let dodgePct = Number(enemy.dodge) || 0;
      if (enemy.statuses.get("dodge_boost") > 0) dodgePct += enemy.statuses.get("dodge_boost") * 5;
      if (tags.includes("ranged")) {
        for (const af of enemy.affixes || []) {
          if (af.type === "ranged_dodge_boost") dodgePct += Number(af.value) || 0;
        }
      }
      if (params.damageType === "physical" && dodgePct > 0 && this.rng.chance(Math.min(85, dodgePct) / 100)) {
        this.stats.dodges++;
        this.bus.emit("battle:dodge", { side: "enemy", name: enemy.name, source: sourceDef ? sourceDef.name : "" });
        this._emitFloat("闪避", "miss", "enemy", sourceUid);
        return { amount: 0, blocked: 0, dodged: true };
      }

      // 敌人词条抗性（物理 / 近战 / 远程 / 同武器递减）
      let resistPct = 0;
      for (const af of enemy.affixes || []) {
        if (af.type === "physical_resistance" && params.damageType === "physical") {
          resistPct += Number(af.value) || 0;
        } else if (af.type === "melee_resistance" && tags.includes("melee")) {
          resistPct += Number(af.value) || 0;
        } else if (af.type === "ranged_resistance" && tags.includes("ranged")) {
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
        damageCap: params.damageCap,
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

      // 遗物：血契印记 physical_life_steal
      if (params.damageType === "physical" && dmgRes.amount > 0 && sourceUid !== "__thorns") {
        for (const { relic, def, effect } of this._getRelicEffectsByType("physical_life_steal")) {
          const steal = Math.max(1, Math.round((dmgRes.amount * (Number(effect.value) || 10)) / 100));
          this._healPlayer(steal, def.name, relic.uid, def);
        }
      }

      // 敌人荆棘反伤（thorns_on_start / 敌方 thorns 状态）
      if (params.damageType === "physical" && sourceUid !== "__thorns" && enemy.statuses.get("thorns") > 0) {
        const reflect = enemy.statuses.get("thorns");
        this._damagePlayer(reflect, { bypassArmor: false, sourceName: `${enemy.name}·荆棘` });
      }

      if (enemy.hp <= 0 && enemy.alive) {
        this._handleEnemyDeath(enemy);
      }
      return dmgRes;
    }

    _damagePlayer(rawAmount, opts) {
      const o = opts || {};
      if (rawAmount <= 0 || this.player.hp <= 0) return { dealt: 0, blocked: 0 };
      if (this.player.statuses.get("ethereal") > 0 || this.player.statuses.get("invincible") > 0) {
        this._emitFloat("虚无免疫", "buff", "player");
        return { dealt: 0, blocked: 0, immune: true };
      }
      const pArmor = o.bypassArmor ? 0 : this.player.statuses.get("armor");
      const blocked = Math.min(pArmor, rawAmount);
      if (blocked > 0) this.player.statuses.remove("armor", blocked);
      const dealt = Math.max(0, rawAmount - blocked);
      this.player.hp = Math.max(0, this.player.hp - dealt);
      this.stats.damageTaken += dealt;
      return { dealt, blocked };
    }

    _handleEnemyDeath(enemy) {
      enemy.alive = false;
      this.stats.enemiesKilled += 1;
      this.bus.emit("battle:enemy_killed", { uid: enemy.uid, name: enemy.name });

      // 遗物击杀触发（嗜血珠 on_kill_max_hp）
      for (const { effect } of this._getRelicEffectsByType("on_kill_max_hp")) {
        const v = Number(effect.value) || 0;
        if (v > 0) {
          this.player.maxHp += v;
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + v);
          this.maxHpGainedInBattle += v;
        }
      }

      for (const af of enemy.affixes || []) {
        if (af.type === "apply_player_status_on_death" && af.statusType) {
          this._addPlayerStatus(af.statusType, Number(af.statusStacks || af.value || 1), enemy.name);
        } else if (af.type === "poison_transfer_on_death") {
          const pStacks = enemy.statuses.get("poison");
          const alive = this.getAliveEnemies();
          if (pStacks > 0 && alive.length > 0) {
            const ally = alive[Math.floor(this.rng.next() * alive.length)];
            this._applyStatusToEnemy(ally, "poison", pStacks, `${enemy.name}·毒液转移`);
          }
        } else if (af.type === "heal_allies_on_death") {
          for (const ally of this.getAliveEnemies()) ally.hp = ally.maxHp;
        } else if (af.type === "split_on_death" && af.splitEnemy && af.splitCount > 0) {
          for (let i = 0; i < af.splitCount; i++) this._spawnEnemy(af.splitEnemy);
        }
      }
      if (this.selectedEnemyUid === enemy.uid) this.getPrimaryEnemy();
    }

    _addPlayerStatus(type, stacks, sourceName, sourceUid, sourceDef) {
      if (!type || !stacks || stacks <= 0) return false;
      const meta = STATUS_META[type];

      // 庇护 shelter 抵挡一次负面状态
      if (meta && meta.polarity === "negative" && this.player.statuses.get("shelter") > 0) {
        this.player.statuses.remove("shelter", 1);
        this._emitFloat("庇护抵挡", "buff", "player");
        this.bus.emit("battle:status_blocked", { side: "player", type, source: sourceName || "" });
        return false;
      }

      // 腐蚀 corrosion 禁止获得护甲
      if (type === "armor" && this.player.statuses.get("corrosion") > 0) {
        return false;
      }

      this.player.statuses.add(type, stacks);
      if (type === "armor") {
        this.stats.totalArmorGained += stacks;
        if (sourceUid) this._recordOverview(sourceUid, sourceDef, { armor: stacks });
      }
      this.bus.emit("battle:status", { side: "player", type, stacks, source: sourceName || "" });

      // 遗物联动（防止递归）
      if (!this._insideStatusHook) {
        this._insideStatusHook = true;
        try {
          if (type === "armor") {
            for (const { relic, def, effect } of this._getRelicEffectsByType("thorns_on_armor_gain")) {
              this._addPlayerStatus("thorns", Number(effect.value) || 1, def.name, relic.uid, def);
            }
          } else if (type === "mana") {
            for (const { relic, def, effect } of this._getRelicEffectsByType("armor_on_mana_gain_chance")) {
              if (this.rng.chance((Number(effect.value) || 50) / 100)) {
                const gain = Math.max(1, Math.round(stacks * (Number(effect.value2) || 1)));
                this._addPlayerStatus("armor", gain, def.name, relic.uid, def);
              }
            }
          }
        } finally {
          this._insideStatusHook = false;
        }
      }
      return true;
    }

    _applyStatusToEnemy(enemy, type, stacks, sourceName) {
      if (!enemy || !enemy.alive || !type || !stacks || stacks <= 0) return;
      if (type === "stun" && (enemy.affixes || []).some((a) => a.type === "stun_immunity")) return;
      enemy.statuses.add(type, stacks);
      this.bus.emit("battle:status", { side: "enemy", enemyUid: enemy.uid, enemyName: enemy.name, type, stacks, source: sourceName || "" });
    }

    _healPlayer(amount, sourceName, sourceUid, sourceDef) {
      if (!amount || amount <= 0) return 0;
      if (this.player.statuses.get("no_heal") > 0) return 0;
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

      let dmg = stacks;
      if (enemy.statuses.get("invincible") > 0 || enemy.statuses.get("ethereal") > 0) {
        dmg = 0;
      } else if (type === "poison") {
        if ((enemy.affixes || []).some((a) => a.type === "poison_damage_immunity" || a.type === "poison_immunity")) {
          dmg = 0;
        } else {
          for (const af of enemy.affixes || []) {
            if (af.type === "poison_resistance") {
              dmg = Math.max(1, Math.round((dmg * (100 - (Number(af.value) || 0))) / 100));
            }
          }
        }
      }

      if (dmg > 0) {
        enemy.hp = Math.max(0, enemy.hp - dmg);
        this.stats.totalDamage += dmg;
        this.stats.dotDamage += dmg;
      }

      // 毒蚀之杯 / 蚀毒圣杯：preserve_enemy_poison_chance 概率不减毒层
      let preserve = false;
      if (type === "poison") {
        for (const { effect } of this._getRelicEffectsByType("preserve_enemy_poison_chance")) {
          if (this.rng.chance((Number(effect.value) || 20) / 100)) {
            preserve = true;
            break;
          }
        }
      }
      if (!preserve) enemy.statuses.remove(type, 1);

      this.bus.emit("battle:dot", { side: "enemy", enemyUid: enemy.uid, enemyName: enemy.name, type, damage: dmg, hp: enemy.hp });
      if (enemy.hp <= 0) this._handleEnemyDeath(enemy);
    }

    _tickAllStatuses(dt) {
      // 1) 玩家状态独立时序结算
      const pSnap = this.player.statuses.snapshot();
      for (const [stKey, rule] of Object.entries(STATUS_TICK_RULES)) {
        const stacks = pSnap[stKey] || 0;
        if (stacks <= 0) {
          delete this.player.statusTimers[stKey];
          continue;
        }
        this.player.statusTimers[stKey] = (this.player.statusTimers[stKey] || 0) + dt;
        while (this.player.statusTimers[stKey] >= rule.interval && this.player.statuses.get(stKey) > 0) {
          this.player.statusTimers[stKey] -= rule.interval;
          const cur = this.player.statuses.get(stKey);
          if (rule.kind === "hot") {
            this._healPlayer(cur, "再生");
            this.player.statuses.remove(stKey, 1);
          } else if (rule.kind === "dot") {
            if (stKey === "poison" && this._hasRelicEffect("poison_damage_to_heal")) {
              this._healPlayer(cur, "衔尾蛇环");
            } else if (stKey === "poison" && this._hasRelicEffect("poison_immunity")) {
              // 蟒蛇十字架免疫中毒伤害
            } else {
              this._damagePlayer(cur, { bypassArmor: true, sourceName: stKey });
              this.bus.emit("battle:dot", { side: "player", type: stKey, damage: cur, hp: this.player.hp });
            }
            this.player.statuses.remove(stKey, 1);
          } else {
            this.player.statuses.remove(stKey, 1);
          }
          if (this.player.hp <= 0) return;
        }
      }

      // 2) 敌方状态独立时序结算
      for (const enemy of this.getAliveEnemies()) {
        const eSnap = enemy.statuses.snapshot();
        for (const [stKey, rule] of Object.entries(STATUS_TICK_RULES)) {
          const stacks = eSnap[stKey] || 0;
          if (stacks <= 0) {
            delete enemy.statusTimers[stKey];
            continue;
          }
          enemy.statusTimers[stKey] = (enemy.statusTimers[stKey] || 0) + dt;
          while (enemy.statusTimers[stKey] >= rule.interval && enemy.alive && enemy.statuses.get(stKey) > 0) {
            enemy.statusTimers[stKey] -= rule.interval;
            const cur = enemy.statuses.get(stKey);
            if (rule.kind === "hot") {
              enemy.hp = Math.min(enemy.maxHp, enemy.hp + cur);
              enemy.statuses.remove(stKey, 1);
            } else if (rule.kind === "dot") {
              this._applyDotToEnemy(enemy, stKey);
            } else {
              enemy.statuses.remove(stKey, 1);
            }
          }
        }
      }
    }

    _tickEnemies(dt) {
      for (const enemy of this.getAliveEnemies()) {
        if (!enemy.alive) continue;

        // 再生词条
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

        // 敌人冰霜/迟缓减速与狂暴加速
        const slowStacks = enemy.statuses.get("frost") + enemy.statuses.get("freeze") + enemy.statuses.get("slow");
        const berserkBonus = enemy.statuses.get("berserk") > 0 ? 0.5 : 0;
        const speedMult = Math.max(0.25, 1 + berserkBonus - slowStacks * 0.05);
        const effDt = dt * speedMult;

        // 普通攻击条
        enemy.attackTimer += effDt;
        if (enemy.attackTimer >= enemy.cooldown) {
          enemy.attackTimer -= enemy.cooldown;
          this._executeEnemyAttack(enemy);
          if (this.player.hp <= 0) return;
        }

        // 敌人技能条（按预选 nextSkill 消耗技能点，绝不卡死后置/高费技能）
        if (enemy.skills && enemy.skills.length > 0) {
          if (!enemy.nextSkill) this._pickNextEnemySkill(enemy);
          enemy.skillTimer += effDt;
          if (enemy.skillTimer >= enemy.skillCooldown) {
            enemy.skillTimer -= enemy.skillCooldown;
            enemy.skillPoints += 1;
            const sk = enemy.nextSkill;
            if (sk && enemy.skillPoints >= (sk.cost || 1)) {
              enemy.skillPoints -= sk.cost || 1;
              enemy.lastSkillId = sk.id || sk.name;
              this._executeEnemySkill(enemy, sk);
              if (this.player.hp <= 0) return;
              if (enemy.alive) this._pickNextEnemySkill(enemy);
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
        this._emitFloat("闪避", "buff", "player");
        return;
      }

      const strBonus = enemy.statuses.get("strength");
      const raw = Math.max(
        1,
        Math.round(
          (enemy.damage + strBonus) *
          (enemy.statuses.get("weak") > 0 ? 0.7 : 1) *
          (this.player.statuses.get("vulnerable") > 0 ? 1.25 : 1)
        )
      );
      if (strBonus > 0) enemy.statuses.remove("strength", 1);

      const res = this._damagePlayer(raw, { bypassArmor: false, sourceName: enemy.name });

      // 护甲格挡触发 onArmorBlock（含 applyStatus / applyPlayerStatus / triggerStarTargets）
      if (res.blocked > 0) {
        for (const ab of this.onArmorBlockItems) {
          const cfg = ab.onArmorBlock;
          if (!cfg || this.isItemSealed(ab.uid)) continue;
          const chance = cfg.chance != null ? Number(cfg.chance) : 100;
          if (chance >= 100 || this.rng.chance(chance / 100)) {
            if (cfg.applyStatus && enemy.alive) {
              for (const st of EffectRegistryKit.normalizeStatusEntries(cfg.applyStatus)) {
                this._applyStatusToEnemy(enemy, st.type, st.stacks, ab.def.name);
              }
            }
            if (cfg.applyPlayerStatus) {
              for (const st of EffectRegistryKit.normalizeStatusEntries(cfg.applyPlayerStatus)) {
                this._addPlayerStatus(st.type, st.stacks, ab.def.name, ab.uid, ab.def);
              }
            }
            if (cfg.triggerStarTargets) {
              const targets = this._getStarOrDiamondTargets(ab.uid, "star", null);
              for (const te of targets) this._executeItemTrigger(te, "circle", null, 1, "armor_block");
            }
          }
        }
      }

      // 敌人命中附带状态词条（apply_player_status_on_hit）
      if (!res.immune) {
        for (const af of enemy.affixes || []) {
          if (af.type === "apply_player_status_on_hit" && af.statusType) {
            this._addPlayerStatus(af.statusType, Number(af.statusStacks || af.value || 1), `${enemy.name}·${af.name}`);
          }
        }
      }

      this.bus.emit("battle:enemy_attack", {
        enemyUid: enemy.uid,
        enemyName: enemy.name,
        damage: res.dealt,
        blocked: res.blocked,
        playerHp: this.player.hp,
      });
      if (res.dealt > 0) this._emitFloat(`-${res.dealt}`, "enemy_hit", "player");
      else if (res.blocked > 0) this._emitFloat(`格挡 ${res.blocked}`, "armor", "player");

      // 玩家荆棘反伤 + 棘血图腾 heal_on_thorns_damage
      const thorns = this.player.statuses.get("thorns");
      if (thorns > 0 && enemy.alive) {
        const thRes = this._dealDamageToEnemy(enemy, "__thorns", { id: "thorns", name: "荆棘", type: "status" }, {
          baseDamage: thorns,
          damageType: "true",
          crit: false,
        });
        if (thRes.amount > 0) {
          for (const { relic, def, effect } of this._getRelicEffectsByType("heal_on_thorns_damage")) {
            const healAmt = Math.max(1, Math.round((thRes.amount * (Number(effect.value) || 100)) / 100));
            this._healPlayer(healAmt, def.name, relic.uid, def);
          }
        }
      }

      // 防具/饰品/遗物受击反击 (onPlayerHit，含痛觉宝珠)
      if (this.player.hp > 0) {
        for (const hItem of this.onPlayerHitItems) {
          const oh = hItem.onHit;
          if (oh.armor || oh.armorGain) this._addPlayerStatus("armor", Number(oh.armor || oh.armorGain), hItem.def.name, hItem.uid, hItem.def);
          if (oh.applyPlayerStatus) {
            for (const st of EffectRegistryKit.normalizeStatusEntries(oh.applyPlayerStatus)) {
              this._addPlayerStatus(st.type, st.stacks, hItem.def.name, hItem.uid, hItem.def);
            }
          }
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

    _findLowestHpAliveEnemy() {
      const alive = this.getAliveEnemies();
      if (!alive.length) return null;
      return alive.reduce((best, cur) => (cur.hp / cur.maxHp < best.hp / best.maxHp ? cur : best), alive[0]);
    }

    _executeEnemySkill(enemy, skill) {
      for (const ef of skill.effects || []) {
        if (ef.type === "apply_status" && ef.statusType) {
          const stacks = Number(ef.statusStacks || ef.value || 1);
          const tgt = ef.target || (ef.statusType === "armor" || ef.statusType === "strength" || ef.statusType === "invincible" ? "self" : "player");
          if (tgt === "self") {
            enemy.statuses.add(ef.statusType, stacks);
          } else if (tgt === "all_allies") {
            for (const a of this.getAliveEnemies()) a.statuses.add(ef.statusType, stacks);
          } else if (tgt === "ally_lowest_hp") {
            const low = this._findLowestHpAliveEnemy();
            if (low) low.statuses.add(ef.statusType, stacks);
          } else {
            this._addPlayerStatus(ef.statusType, stacks, `${enemy.name}·${skill.name}`);
          }
        } else if (ef.type === "damage" || ef.damage) {
          const raw = Number(ef.damage || ef.value || enemy.damage);
          const bypass = ef.damageType !== "physical";
          const res = this._damagePlayer(raw, { bypassArmor: bypass, sourceName: `${enemy.name}·${skill.name}` });
          if (res.dealt > 0) this._emitFloat(`-${res.dealt}`, "enemy_hit", "player");
        } else if (ef.type === "heal_flat") {
          const amt = Number(ef.value || ef.healAmount || 10);
          if (ef.target === "all_allies") {
            for (const a of this.getAliveEnemies()) a.hp = Math.min(a.maxHp, a.hp + amt);
          } else if (ef.target === "ally_lowest_hp") {
            const low = this._findLowestHpAliveEnemy();
            if (low) low.hp = Math.min(low.maxHp, low.hp + amt);
          } else {
            enemy.hp = Math.min(enemy.maxHp, enemy.hp + amt);
          }
          this._emitFloat(`敌回血 +${amt}`, "heal", "enemy");
        } else if (ef.type === "heal" || ef.healAmount) {
          const isFlat = ef.healAmount != null;
          const applyHeal = (u) => {
            const amt = isFlat ? Number(ef.healAmount) : Math.max(1, Math.floor((u.maxHp * Number(ef.value || 15)) / 100));
            u.hp = Math.min(u.maxHp, u.hp + amt);
          };
          if (ef.target === "all_allies") {
            for (const a of this.getAliveEnemies()) applyHeal(a);
          } else if (ef.target === "ally_lowest_hp") {
            const low = this._findLowestHpAliveEnemy();
            if (low) applyHeal(low);
          } else {
            applyHeal(enemy);
          }
        } else if (ef.type === "armor" || ef.armorAmount) {
          enemy.statuses.add("armor", Number(ef.armorAmount || ef.value || 10));
        } else if (ef.type === "seal_weapon") {
          const weapons = this.items.filter((it) => {
            const d = this.itemsById[it.id];
            return d && d.type === "weapon" && !this.isItemSealed(it.uid);
          });
          if (weapons.length) {
            const target = weapons[Math.floor(this.rng.next() * weapons.length)];
            this.applyItemStatus(target.uid, "sealed", Number(ef.duration) || 3, `${enemy.name}·${skill.name}`);
          }
        } else if (ef.type === "corrode_weapon") {
          const weapons = this.items.filter((it) => {
            const d = this.itemsById[it.id];
            return d && d.type === "weapon" && !this.isItemCorroded(it.uid);
          });
          if (weapons.length) {
            const target = weapons[Math.floor(this.rng.next() * weapons.length)];
            this.applyItemStatus(target.uid, "corroded", Number(ef.duration) || 10, `${enemy.name}·${skill.name}`);
          }
        } else if (ef.type === "purify_player") {
          let cleared = 0;
          for (const [k, v] of Object.entries(this.player.statuses.snapshot())) {
            if (v > 0 && STATUS_META[k] && STATUS_META[k].polarity === "positive") {
              this.player.statuses.remove(k, v);
              delete this.player.statusTimers[k];
              cleared++;
            }
          }
          if (cleared > 0) this._emitFloat(`驱散 ${cleared} 增益`, "debuff", "player");
        } else if (ef.type === "apply_random_negative_status") {
          const pick = RANDOM_NEGATIVE_POOL[Math.floor(this.rng.next() * RANDOM_NEGATIVE_POOL.length)];
          this._addPlayerStatus(pick, Number(ef.statusStacks || ef.value || 2), `${enemy.name}·${skill.name}`);
        } else if (ef.type === "self_destruct") {
          if (enemy.alive) {
            enemy.hp = 0;
            this._emitFloat(`${enemy.name} 自爆!`, "enemy_hit", "enemy");
            this._handleEnemyDeath(enemy);
          }
        } else if (ef.type === "summon" && ef.summonEnemy) {
          const tag = ef.summonTag || ef.summonEnemy.name;
          const limit = Number(ef.summonLimit) || 2;
          const aliveTagCount = this.getAliveEnemies().filter((e) => e.summonTag === tag || e.name === ef.summonEnemy.name).length;
          if (aliveTagCount < limit && this.enemies.length < 6) {
            this._spawnEnemy(Object.assign({}, ef.summonEnemy, { summonTag: tag }));
          }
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

      const itemStatusesOut = {};
      for (const [uid, rec] of this.itemStatuses.entries()) {
        const sRem = Math.max(0, +(rec.sealedUntil - this.time).toFixed(1));
        const cRem = Math.max(0, +(rec.corrodedUntil - this.time).toFixed(1));
        if (sRem > 0 || cRem > 0) itemStatusesOut[uid] = { sealed: sRem, corroded: cRem };
      }

      const itemCountersOut = {};
      for (const it of this.items) {
        const def = this.itemsById[it.id];
        if (!def || !def.counterConfig || def.counterConfig.hideCounterDisplay) continue;
        const cur = this.getItemCounter(it.uid);
        const max = def.counterConfig.maxCount && def.counterConfig.maxCount < 9999 ? def.counterConfig.maxCount : null;
        if (cur > 0 || max) itemCountersOut[it.uid] = { current: cur, max };
      }

      const itemRotationsOut = {};
      for (const it of this.items) itemRotationsOut[it.uid] = it.rotation || 0;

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
          skillPoints: e.skillPoints,
          skillCooldown: e.skillCooldown,
          skillProgress: e.skills.length ? Math.min(1, e.skillTimer / e.skillCooldown) : 0,
          nextSkill: e.nextSkill ? { name: e.nextSkill.name, cost: e.nextSkill.cost || 1, description: e.nextSkill.description } : null,
          alive: e.alive,
          statuses: e.statuses.snapshot(),
          affixes: e.affixes.map((a) => ({ name: a.name, description: a.description })),
          skills: e.skills.map((s) => ({ name: s.name, cost: s.cost || 1, description: s.description })),
        })),
        ball: {
          trackIndex: this.trackIndex,
          edgeIndex: ballEdgeIdx,
          progress: this.runner.progress,
          edge: ballEdge,
          speed: +this.runner.getCurrentSpeed().toFixed(2),
          minLoopTime: +this.runner.minLoopTime.toFixed(2),
          loopCount: this.stats.loops,
          lastLoopTime: +this.runner.getLastLoopTime().toFixed(2),
        },
        consumedUids: [...this.consumedUids],
        itemStatuses: itemStatusesOut,
        itemCounters: itemCountersOut,
        itemRotations: itemRotationsOut,
        stats: { ...this.stats },
        overview: overviewList,
      };
    }
  }

  return { BattleEngine };
});
