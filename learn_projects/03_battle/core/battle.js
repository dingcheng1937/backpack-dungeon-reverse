/*
 * 战斗系统核心 —— 从《背包地牢》逆向重建
 * 对标真实源码：BattleManager(@70729) / startBattle(@73094)
 *                buildTriggerSourceBuffs(@66552) / calculateBattleTopology(@worker:20)
 *
 * 设计核心：事件驱动 + 结算与表现分离。
 * 内核只产生 BattleEvent，UI/日志/飘字都是事件的消费者。
 */
(function (global) {
  "use strict";

  // ============ 1. 事件总线 ============
  class EventBus {
    constructor() { this.handlers = new Map(); this.log = []; }
    on(type, fn) {
      if (!this.handlers.has(type)) this.handlers.set(type, []);
      this.handlers.get(type).push(fn);
      return this;
    }
    emit(type, payload) {
      const ev = { type, payload, at: Date.now(), seq: ++EventBus._seq };
      this.log.push(ev);
      (this.handlers.get(type) || []).forEach((fn) => fn(ev));
      (this.handlers.get("*") || []).forEach((fn) => fn(ev));
      return ev;
    }
    clear() { this.log = []; }
  }
  EventBus._seq = 0;

  // ============ 2. 状态系统（Status）============
  const STATUS_DEFS = {
    strength: { name: "力量", kind: "buff", desc: "每层+1物理伤害" },
    weakness: { name: "虚弱", kind: "debuff", desc: "每层-1物理伤害" },
    poison: { name: "中毒", kind: "dot", desc: "回合开始扣层数伤害" },
    burn: { name: "燃烧", kind: "dot", desc: "回合开始扣层数伤害" },
    armor: { name: "护甲", kind: "buff", desc: "抵挡伤害，每次-1" },
    mana: { name: "法力", kind: "resource", desc: "作为触发消耗" },
    frost: { name: "冰冻", kind: "debuff", desc: "降低触发速度" },
  };
  class StatusHolder {
    constructor() { this.stacks = {}; }
    add(type, n) {
      this.stacks[type] = (this.stacks[type] || 0) + n;
      return this.stacks[type];
    }
    remove(type, n) {
      const cur = this.get(type);
      const left = Math.max(0, cur - n);
      left ? (this.stacks[type] = left) : delete this.stacks[type];
      return left;
    }
    get(type) { return this.stacks[type] || 0; }
    /** 检查并消耗一组资源（复刻 canAffordPlayerStatusCosts / consumePlayerStatusCosts） */
    canAfford(costs) {
      for (const [type, n] of Object.entries(costs || {})) if (this.get(type) < n) return false;
      return true;
    }
    consume(costs) {
      if (!this.canAfford(costs)) return false;
      for (const [type, n] of Object.entries(costs || {})) this.remove(type, n);
      return true;
    }
    clear() { this.stacks = {}; }
    snapshot() { return { ...this.stacks }; }
  }

  // ============ 3. 伤害管线（复刻开战合并乘区）============
  class DamagePipeline {
    constructor(opts) {
      opts = opts || {};
      // 开战时把这些倍率合成一个系数（对应 startBattle 的 enemyHpMultiplier 等）
      this.ascension = opts.ascension || 1;   // 飞升加成
      this.challenge = opts.challenge || 1;   // 挑战加成
      this.relicBonus = opts.relicBonus || 1; // 遗物加成
      this.armorPierce = opts.armorPierce || 0;
      this.totalMultiplier = this.ascension * this.challenge * this.relicBonus;
    }
    /** 计算一次伤害 */
    compute(base, opts) {
      opts = opts || {};
      const type = opts.damageType || "physical";
      const attacker = opts.attacker; // StatusHolder
      const defender = opts.defender; // StatusHolder
      let dmg = base;
      // 力量/虚弱（物理伤害）
      if (type === "physical" && attacker) {
        dmg += attacker.get("strength") - attacker.get("weakness");
      }
      // 总乘区
      dmg *= this.totalMultiplier;
      // 暴击
      if (opts.crit) dmg *= (opts.critDamage || 200) / 100;
      dmg = Math.max(0, Math.round(dmg * 10) / 10);
      // 护甲抵挡
      let blocked = 0;
      if (defender && !this.armorPierce) {
        blocked = Math.min(defender.get("armor"), Math.floor(dmg));
        if (blocked > 0) { defender.remove("armor", blocked); dmg -= blocked; }
      }
      return { amount: dmg, blocked, type, crit: !!opts.crit };
    }
  }

  // ============ 4. 战斗单位 ============
  class Unit {
    constructor(cfg) {
      this.id = cfg.id;
      this.name = cfg.name;
      this.maxHp = cfg.hp;
      this.hp = cfg.hp;
      this.statuses = new StatusHolder();
      this.alive = true;
      this.isPlayer = !!cfg.isPlayer;
    }
    takeDamage(amount) {
      this.hp = Math.max(0, this.hp - amount);
      if (this.hp <= 0) this.alive = false;
      return this.hp;
    }
    heal(n) { this.hp = Math.min(this.maxHp, this.hp + n); return this.hp; }
  }

  // ============ 5. buff 拓扑（复刻 calculateBattleTopology）============
  /** 从背包系统的 buffTopology() 接线表，构建"每个物品的加成包" */
  function buildBuffPackages(buffLinks, items) {
    // buffLinks: [{from, to, buffType}]  from=提供buff的物品uid, to=被加的物品uid
    const byTarget = new Map();
    for (const link of buffLinks) {
      if (!byTarget.has(link.to)) byTarget.set(link.to, []);
      byTarget.get(link.to).push(link);
    }
    const packages = {};
    for (const item of items) {
      const links = byTarget.get(item.uid) || [];
      const pack = { critRate: 0, critDamageBonus: 0, strength: 0, armor: 0, speed: 0, sources: [] };
      for (const l of links) {
        const srcDef = items.find((x) => x.uid === l.from)?.def || {};
        const eff = srcDef.buffEffect || {};
        switch (l.buffType) {
          case "star": pack.strength += eff.value || 1; break;
          case "diamond": pack.critDamageBonus += 50; break;
          case "circle": pack.armor += eff.value || 1; break;
        }
        pack.sources.push(l.from);
      }
      packages[item.uid] = pack;
    }
    return packages;
  }

  // 轻量内置确定性随机（Mulberry32），替代 Math.random 确保战斗可复现
  function createRng(seed) {
    let h = 0;
    const s = String(seed ?? "battle-default");
    for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; }
    let state = Math.abs(h);
    return function next() {
      state += 1831565813;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ============ 6. 战斗引擎（复刻 BattleManager 的核心）============
  class BattleEngine {
    constructor(cfg) {
      cfg = cfg || {};
      this.bus = new EventBus();
      this.player = new Unit({ id: "player", name: cfg.playerName || "冒险者", hp: cfg.playerHp || 200, isPlayer: true });
      this.enemies = (cfg.enemies || [{ id: "e1", name: "训练木桩", hp: 150 }]).map((e) => new Unit(e));
      this.pipeline = new DamagePipeline(cfg.pipeline);
      // 触发器：{uid, name, damage, damageType, cost:{}, staminaCost, statuses:[], interval}
      this.triggers = cfg.triggers || [];
      this.buffPackages = cfg.buffPackages || {};
      this.maxStamina = cfg.maxStamina ?? 100;
      this.stamina = cfg.stamina ?? this.maxStamina;
      this.staminaRegenPerTick = cfg.staminaRegenPerTick ?? 15; // 对齐原游戏按比例持续回体力
      this.rng = typeof cfg.rng === "function" ? cfg.rng : createRng(cfg.seed);
      this.tickCount = 0;
      this.state = "idle"; // idle | running | paused | victory | defeat
      this.speed = 1;
      this.stats = { totalDamage: 0, triggers: 0, crits: 0, blocked: 0 };
      this.chainDepth = 0;
      this.MAX_CHAIN_DEPTH = cfg.maxChainDepth || 8; // 复刻 MAX_CHAINED_TRIGGER_DEPTH
    }

    start() {
      if (this.state === "running" || this.state === "paused") return;
      this.state = "running";
      this.bus.emit("battle:start", { player: this.player.name, enemies: this.enemies.map((e) => e.name) });
    }
    pause() { if (this.state === "running") { this.state = "paused"; this.bus.emit("battle:pause", {}); } }
    resume() { if (this.state === "paused") { this.state = "running"; this.bus.emit("battle:resume", {}); } }

    /** 推进一帧；返回是否发生了触发 */
    tick() {
      if (this.state !== "running") return false;
      this.tickCount++;
      // 体力恢复（对应 BattleManager.startGameLoop @73731）
      this.stamina = Math.min(this.maxStamina, this.stamina + this.staminaRegenPerTick);
      // 回合开始：处理 dot（中毒/燃烧）
      this._tickDots(this.player, "player");
      this.enemies.forEach((e) => { if (e.alive) this._tickDots(e, "enemy"); });
      this._checkEnd();
      if (this.state !== "running") return false;

      // 每隔 interval 帧触发一次武器
      let fired = false;
      for (const tr of this.triggers) {
        if ((this.tickCount % (tr.interval || 3)) !== 0) continue;
        if (tr.staminaCost && this.stamina < tr.staminaCost) {
          this.bus.emit("trigger:fail", { uid: tr.uid, reason: "体力不足" });
          continue;
        }
        if (tr.cost && !this.player.statuses.canAfford(tr.cost)) {
          this.bus.emit("trigger:fail", { uid: tr.uid, reason: "资源不足" });
          continue;
        }
        if (tr.staminaCost) this.stamina -= tr.staminaCost;
        if (tr.cost) this.player.statuses.consume(tr.cost);
        this._fireTrigger(tr);
        fired = true;
        this._checkEnd();
        if (this.state !== "running") break;
      }
      // 敌人行动（每 5 帧）
      if (this.state === "running" && this.tickCount % 5 === 0) this._enemyAction();
      this._checkEnd();
      return fired;
    }

    _tickDots(unit, side) {
      for (const type of ["poison", "burn"]) {
        const n = unit.statuses.get(type);
        if (n <= 0) continue;
        unit.takeDamage(n);
        this.bus.emit("damage", {
          source: type, target: side, amount: n, type, dot: true, hp: unit.hp,
        });
        unit.statuses.remove(type, 1);
      }
    }

    _fireTrigger(tr, chainDepth) {
      chainDepth = chainDepth || 0;
      if (chainDepth > this.MAX_CHAIN_DEPTH) {
        this.bus.emit("trigger:fail", { uid: tr.uid, reason: "连锁过深" });
        return;
      }
      const target = this.enemies.find((e) => e.alive);
      if (!target) return;
      const pack = this.buffPackages[tr.uid] || {};
      // 应用 buff 包里的力量
      if (pack.strength) this.player.statuses.add("strength", pack.strength);
      if (pack.armor) this.player.statuses.add("armor", pack.armor);
      const critRate = Math.min(100, (tr.critRate ?? 5) + (pack.critRate || 0));
      const crit = this.rng() * 100 < critRate;
      const dmg = this.pipeline.compute(tr.damage || 10, {
        damageType: tr.damageType || "physical",
        attacker: this.player.statuses, defender: target.statuses,
        crit, critDamage: (tr.critDamage ?? 200) + (pack.critDamageBonus || 0),
      });
      target.takeDamage(dmg.amount);
      this.stats.totalDamage += dmg.amount;
      this.stats.triggers++;
      if (crit) this.stats.crits++;
      this.stats.blocked += dmg.blocked;
      this.bus.emit("trigger", {
        uid: tr.uid, name: tr.name || tr.uid, damage: dmg.amount,
        type: dmg.type, crit, blocked: dmg.blocked, targetHp: target.hp,
        sources: pack.sources || [],
      });
      // 连锁触发：如果配了 chain，递归调用（有深度上限）
      if (tr.chain && chainDepth < this.MAX_CHAIN_DEPTH) this._fireTrigger(tr.chain, chainDepth + 1);
    }

    _enemyAction() {
      const target = this.enemies.find((e) => e.alive);
      if (!target) return;
      const base = target.attack || 8;
      const dmg = this.pipeline.compute(base, { damageType: "physical", defender: this.player.statuses });
      this.player.takeDamage(dmg.amount);
      this.bus.emit("enemy:attack", {
        enemy: target.name, damage: dmg.amount, blocked: dmg.blocked, playerHp: this.player.hp,
      });
    }

    _checkEnd() {
      if (!this.enemies.some((e) => e.alive)) {
        this.state = "victory";
        this.bus.emit("battle:end", { victory: true, stats: { ...this.stats }, ticks: this.tickCount });
      } else if (!this.player.alive) {
        this.state = "defeat";
        this.bus.emit("battle:end", { victory: false, stats: { ...this.stats }, ticks: this.tickCount });
      }
    }

    snapshot() {
      return {
        state: this.state, tick: this.tickCount,
        player: { hp: this.player.hp, maxHp: this.player.maxHp, statuses: this.player.statuses.snapshot() },
        enemies: this.enemies.map((e) => ({ name: e.name, hp: e.hp, maxHp: e.maxHp, alive: e.alive })),
        stats: { ...this.stats },
      };
    }
  }

  global.BattleCore = { EventBus, StatusHolder, STATUS_DEFS, DamagePipeline, Unit, buildBuffPackages, BattleEngine };
})(typeof window !== "undefined" ? window : globalThis);
