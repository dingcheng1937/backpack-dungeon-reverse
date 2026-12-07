/* ============================================================
 * mvp_prototype/core/combat.js —— 2D 半自动对位战斗内核（零 DOM）
 *
 * 核心循环：
 *   - 左侧玩家 vs 右侧单/多敌站阵
 *   - 自动普通攻击：按激活武器攻速 + 邻接联动 + 状态加成自动攻击当前锁定目标，
 *     每次消耗耐久与使用次数；损坏后自动切换备选武器，全失效则切换空手兜底攻击
 *   - 玩家三大手动决策：
 *       1. selectTarget(enemyUid) —— 随时切换集火目标
 *       2. castSkill(skillId)     —— 手动释放 3 个主动技能（打断/破防/护盾/代价超载）
 *       3. useConsumable(itemUid) —— 战斗中点击背包消耗品立即生效
 *   - 全程通过 EventBus 输出结构化事件与伤害公式拆解
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      createDefaultHooks: require("./rules_hooks.js").createDefaultHooks,
    };
  } else {
    deps = {
      createDefaultHooks: root.MvpCore.createDefaultHooks,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpCore = root.MvpCore || {};
  root.MvpCore.CombatSession = api.CombatSession;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { createDefaultHooks } = deps;

  function roundInt(val) {
    return Math.max(0, Math.round(val + 1e-9));
  }

  class CombatSession {
    constructor(opts) {
      this.config = opts.config;
      this.itemsById = opts.itemsById;
      this.skillsList = opts.skillsList;
      this.skillsById = opts.skillsById;
      this.enemiesById = opts.enemiesById;
      this.backpack = opts.backpack;
      this.bus = opts.bus;
      this.rng = opts.rng;
      this.hooks = opts.hooks || createDefaultHooks();

      this.encounter = opts.encounter;
      this.wave = opts.wave || 1;
      this.scaleHp = opts.scaleHp || 1;
      this.scaleDmg = opts.scaleDmg || 1;

      this.elapsed = 0;
      this.finished = false;
      this.outcome = null; // "victory" | "defeat"

      this.metrics = {
        totalDamageDealt: 0,
        totalDamageTaken: 0,
        attacksMade: 0,
        fallbackAttacks: 0,
        skillsCast: 0,
        consumablesUsed: 0,
        interrupts: 0,
        weaponsBroken: 0,
      };

      // 玩家战斗实体
      const pCfg = this.config.player;
      this.player = {
        name: pCfg.name,
        hp: opts.playerHp != null ? opts.playerHp : pCfg.maxHp,
        maxHp: opts.playerMaxHp != null ? opts.playerMaxHp : pCfg.maxHp,
        shield: 0,
        armor: pCfg.baseArmor || 0,
        energy: pCfg.startEnergy != null ? pCfg.startEnergy : 1,
        maxEnergy: pCfg.maxEnergy || 3,
        attackTimer: 0,
        statuses: {}, // { statusId: { remaining, stacks, tickAccum } }
        // 预留《潜渊暗界》感知/理智槽位
        sanity: pCfg.perception ? pCfg.perception.startSanity : 100,
        maxSanity: pCfg.perception ? pCfg.perception.maxSanity : 100,
      };

      // 技能冷却状态
      this.skillCooldowns = {};
      for (const s of this.skillsList) {
        this.skillCooldowns[s.id] = 0;
      }

      // 背包联动与武器状态
      this.synergy = this.backpack.computeSynergies();
      this.activeWeaponUid = null;
      this.defenseTimers = {};
      this._initDefenses();
      this._syncActiveWeapon(true);

      // 敌方站阵初始化
      this.enemies = this._spawnEnemies(this.encounter.enemies);
      this.selectedTargetUid = this.enemies.length ? this.enemies[0].uid : null;

      this.bus.emit("battle_start", {
        wave: this.wave,
        encounterName: this.encounter.name,
        enemies: this.enemies.map((e) => ({ uid: e.uid, name: e.name, maxHp: e.maxHp })),
        activeWeapon: this.getActiveWeaponInfo(),
      });
    }

    _spawnEnemies(enemyIds) {
      return enemyIds.map((id, idx) => {
        const tpl = this.enemiesById[id];
        if (!tpl) throw new Error(`未知敌人模板: ${id}`);
        const maxHp = Math.max(1, Math.round(tpl.maxHp * this.scaleHp));
        const intents = tpl.intents.map((it) => {
          const copy = Object.assign({}, it);
          if (copy.damage != null) copy.damage = Math.max(1, Math.round(copy.damage * this.scaleDmg));
          if (copy.shield != null) copy.shield = Math.max(1, Math.round(copy.shield * this.scaleHp));
          return copy;
        });
        return {
          uid: `enemy_${idx + 1}_${id}`,
          slotIndex: idx,
          templateId: id,
          name: tpl.name,
          short: tpl.short || tpl.name,
          color: tpl.color,
          accent: tpl.accent,
          hp: maxHp,
          maxHp,
          shield: 0,
          armor: tpl.armor || 0,
          attackInterval: tpl.attackInterval || 2.0,
          // 轻微错开多敌首次出手时间，节奏更清晰
          actionTimer: idx * 0.35,
          intents,
          intentIndex: 0,
          charging: false,
          chargeProgress: 0,
          chargeDuration: 0,
          alive: true,
          statuses: {},
          weaknessTags: tpl.weaknessTags || [],
        };
      });
    }

    _initDefenses() {
      const defenses = this.backpack.getActiveDefenses();
      for (const d of defenses) {
        const def = this.itemsById[d.itemId];
        if (!def || !def.defense) continue;
        const syn = this.synergy.byTargetUid[d.uid] || {};
        const startShield = (def.defense.shieldOnStart || 0) + (syn.shieldBonus || 0);
        if (startShield > 0) {
          this.player.shield += startShield;
          this.bus.emit("shield_gain", {
            side: "player",
            amount: startShield,
            source: def.name,
            note: syn.shieldBonus ? `含邻接护垫 +${syn.shieldBonus}` : "",
          });
        }
        this.defenseTimers[d.uid] = 0;
      }
    }

    _syncActiveWeapon(silent) {
      const prevUid = this.activeWeaponUid;
      const active = this.backpack.getActiveWeapon(this.activeWeaponUid);
      this.activeWeaponUid = active ? active.uid : null;

      if (!silent && prevUid !== this.activeWeaponUid) {
        if (this.activeWeaponUid) {
          const def = this.itemsById[active.itemId];
          this.bus.emit("weapon_switched", {
            uid: active.uid,
            name: def.name,
            durability: active.durability,
            maxDurability: active.maxDurability,
            charges: active.charges,
            maxCharges: active.maxCharges,
          });
        } else {
          this.bus.emit("fallback_mode", {
            name: this.config.fallbackAttack.name,
            reason: "所有武器耐久或次数已耗尽，自动切换空手兜底攻击",
          });
        }
      }
    }

    getActiveWeaponInfo() {
      const inst = this.activeWeaponUid ? this.backpack.getByUid(this.activeWeaponUid) : null;
      if (inst && !inst.broken) {
        const def = this.itemsById[inst.itemId];
        const syn = this.synergy.byTargetUid[inst.uid] || {};
        return {
          isFallback: false,
          uid: inst.uid,
          itemId: inst.itemId,
          name: def.name,
          icon: def.icon,
          durability: inst.durability,
          maxDurability: inst.maxDurability,
          charges: inst.charges,
          maxCharges: inst.maxCharges,
          combat: def.combat,
          synergy: syn,
          def,
        };
      }
      const fb = this.config.fallbackAttack;
      return {
        isFallback: true,
        uid: null,
        itemId: fb.id,
        name: fb.name,
        icon: "✊",
        durability: null,
        maxDurability: null,
        charges: null,
        maxCharges: null,
        combat: fb,
        synergy: {},
        def: null,
      };
    }

    getEffectiveAttackInterval() {
      const info = this.getActiveWeaponInfo();
      const baseInterval = info.combat.attackInterval || 1.4;
      let speedBonus = (info.synergy && info.synergy.speedBonusPct) || 0;
      for (const [id, st] of Object.entries(this.player.statuses)) {
        if (st.remaining <= 0) continue;
        const sDef = this.config.statuses[id];
        if (sDef && sDef.attackSpeedBonus) speedBonus += sDef.attackSpeedBonus;
      }
      return Math.max(0.35, baseInterval / (1 + speedBonus));
    }

    getSelectedTarget() {
      const selectable = this.hooks.getSelectableTargets(this);
      if (!selectable.length) return null;
      let found = selectable.find((e) => e.uid === this.selectedTargetUid);
      if (!found) {
        found = selectable[0];
        this.selectedTargetUid = found.uid;
      }
      return found;
    }

    // ==================== 玩家手动决策 1：切换锁定目标 ====================
    selectTarget(enemyUid) {
      if (this.finished) return { ok: false, reason: "战斗已结束" };
      const selectable = this.hooks.getSelectableTargets(this);
      const target = selectable.find((e) => e.uid === enemyUid);
      if (!target) return { ok: false, reason: "目标不可锁定或已倒下" };
      if (this.selectedTargetUid === target.uid) return { ok: true, target };
      this.selectedTargetUid = target.uid;
      this.bus.emit("target_selected", { uid: target.uid, name: target.name });
      return { ok: true, target };
    }

    // 战中手动切换激活武器（可选便利操作）
    selectWeapon(weaponUid) {
      if (this.finished) return { ok: false, reason: "战斗已结束" };
      const inst = this.backpack.getByUid(weaponUid);
      if (!inst || inst.type !== "weapon" || (inst.role || "attack") !== "attack") {
        return { ok: false, reason: "不是可切换的进攻武器" };
      }
      if (inst.broken) return { ok: false, reason: "该武器已损坏，需先修补" };
      this.activeWeaponUid = inst.uid;
      this.player.attackTimer = Math.min(this.player.attackTimer, this.getEffectiveAttackInterval() * 0.5);
      const def = this.itemsById[inst.itemId];
      this.bus.emit("weapon_switched", {
        uid: inst.uid,
        name: def.name,
        durability: inst.durability,
        maxDurability: inst.maxDurability,
        charges: inst.charges,
        maxCharges: inst.maxCharges,
      });
      return { ok: true };
    }

    // ==================== 玩家手动决策 2：释放主动技能 ====================
    castSkill(skillId) {
      if (this.finished) return { ok: false, reason: "战斗已结束" };
      const skill = this.skillsById[skillId];
      if (!skill) return { ok: false, reason: "未知技能" };
      const cd = this.skillCooldowns[skillId] || 0;
      if (cd > 0.01) {
        return { ok: false, reason: `【${skill.name}】冷却中（剩余 ${cd.toFixed(1)}s）` };
      }
      if (this.player.energy + 1e-6 < (skill.energyCost || 0)) {
        return { ok: false, reason: `能量不足（需要 ${skill.energyCost}，当前 ${this.player.energy.toFixed(1)}）` };
      }

      let target = null;
      if (skill.targetType === "enemy") {
        target = this.getSelectedTarget();
        if (!target) return { ok: false, reason: "没有可攻击的敌方目标" };
      }

      // 扣除能量与启动冷却
      this.player.energy = Math.max(0, this.player.energy - (skill.energyCost || 0));
      this.skillCooldowns[skillId] = skill.cooldown;
      this.metrics.skillsCast++;

      const eff = skill.effects || {};
      const notes = [];

      if (skill.targetType === "self") {
        if (eff.shield) {
          this.player.shield += eff.shield;
          notes.push(`+${eff.shield}护盾`);
          this.bus.emit("shield_gain", { side: "player", amount: eff.shield, source: skill.name });
        }
        if (eff.status) {
          this._applyStatus(this.player, "player", eff.status);
          notes.push(`获得${this._statusName(eff.status.id)}(${eff.status.duration}s)`);
        }
      } else if (skill.targetType === "enemy" && target) {
        if (eff.stripShield && target.shield > 0) {
          const stripped = target.shield;
          target.shield = 0;
          notes.push(`击碎${stripped}护盾`);
        }
        let stunAfterHit = 0;
        if (target.alive && eff.interrupt && target.charging) {
          const intRes = this._tryInterruptEnemy(target, skill.name, { deferStun: true });
          if (intRes) {
            stunAfterHit = intRes.stunDuration;
            notes.push("成功打断蓄力!");
          }
        }
        if (eff.damage) {
          const dmgRes = this._dealDamage({
            sourceSide: "player",
            sourceName: skill.name,
            target,
            baseDamage: eff.damage,
            armorPen: eff.armorPen || 0,
            skillDef: skill,
            canCrit: false,
          });
          notes.push(`造成${dmgRes.totalDealt}伤`);
        }
        if (target.alive && stunAfterHit > 0) {
          this._applyStatus(target, target.uid, { id: "stun", duration: stunAfterHit });
        }
        if (target.alive && eff.status) {
          this._applyStatus(target, target.uid, eff.status);
          notes.push(`施加${this._statusName(eff.status.id)}(${eff.status.duration}s)`);
        }
      }

      // 扩展钩子：技能额外代价（预留给《潜渊暗界》理智/噪声代价）
      this.hooks.onAfterActionCost({
        kind: "skill",
        actor: this.player,
        def: skill,
        battle: this,
        notes,
      });

      this.bus.emit("skill_cast", {
        skillId: skill.id,
        name: skill.name,
        targetUid: target ? target.uid : null,
        targetName: target ? target.name : this.player.name,
        notes,
        costNote: skill.costMeta && skill.costMeta.note ? skill.costMeta.note : "",
      });

      this._checkOutcome();
      return { ok: true, notes };
    }

    // ==================== 玩家手动决策 3：战斗中使用背包物品 ====================
    useConsumable(itemUid) {
      if (this.finished) return { ok: false, reason: "战斗已结束" };
      const inst = this.backpack.getByUid(itemUid);
      if (!inst || inst.type !== "consumable") {
        return { ok: false, reason: "该物品不是可用消耗品" };
      }
      const def = this.itemsById[inst.itemId];
      if (!def || !def.usableInBattle) {
        return { ok: false, reason: `【${def ? def.name : itemUid}】无法在战斗中使用` };
      }

      const eff = def.effects || {};
      const notes = [];
      let target = null;

      if (def.targetType === "enemy") {
        target = this.getSelectedTarget();
        if (!target) return { ok: false, reason: "没有可作用的目标" };
        let stunAfterHit = 0;
        if (target.alive && eff.interrupt && target.charging) {
          const intRes = this._tryInterruptEnemy(target, def.name, { deferStun: true });
          if (intRes) {
            stunAfterHit = intRes.stunDuration;
            notes.push("打断蓄力!");
          }
        }
        if (eff.damage) {
          const dmgRes = this._dealDamage({
            sourceSide: "player",
            sourceName: def.name,
            target,
            baseDamage: eff.damage,
            armorPen: eff.armorPen || 0,
            canCrit: false,
          });
          notes.push(`对${target.name}造成${dmgRes.totalDealt}伤`);
        }
        if (target.alive && stunAfterHit > 0) {
          this._applyStatus(target, target.uid, { id: "stun", duration: stunAfterHit });
        }
        if (target.alive && eff.status) {
          this._applyStatus(target, target.uid, eff.status);
          notes.push(`施加${this._statusName(eff.status.id)}`);
        }
      } else if (def.targetType === "weapon") {
        const rep = this.backpack.repairBestEquipment(
          eff.repairDurability || 0,
          eff.repairCharges || 0,
          this.activeWeaponUid
        );
        if (!rep) {
          return { ok: false, reason: "当前没有需要修补的武器或防身物" };
        }
        notes.push(
          `修复【${rep.name}】+${rep.durabilityGained}耐久/+${rep.chargesGained}次数${rep.revived ? "(重新启用!)" : ""}`
        );
        this._syncActiveWeapon(false);
      } else {
        // self
        if (eff.heal) {
          const before = this.player.hp;
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + eff.heal);
          const gained = this.player.hp - before;
          notes.push(`回复${gained}HP`);
          this.bus.emit("heal", { side: "player", amount: gained, source: def.name });
        }
        if (eff.cleanse && eff.cleanse.length) {
          for (const stId of eff.cleanse) {
            if (this.player.statuses[stId]) {
              delete this.player.statuses[stId];
              notes.push(`清除${this._statusName(stId)}`);
            }
          }
        }
        if (eff.shield) {
          this.player.shield += eff.shield;
          notes.push(`+${eff.shield}护盾`);
          this.bus.emit("shield_gain", { side: "player", amount: eff.shield, source: def.name });
        }
        if (eff.status) {
          this._applyStatus(this.player, "player", eff.status);
          notes.push(`获得${this._statusName(eff.status.id)}(${eff.status.duration}s)`);
        }
      }

      const consumeRes = this.backpack.consumeConsumableCharge(itemUid);
      this.metrics.consumablesUsed++;

      this.hooks.onAfterActionCost({
        kind: "consumable",
        actor: this.player,
        def,
        battle: this,
        notes,
      });

      this.bus.emit("item_used", {
        itemUid,
        itemId: def.id,
        name: def.name,
        targetUid: target ? target.uid : "player",
        remainingCharges: consumeRes ? consumeRes.remainingCharges : 0,
        depleted: consumeRes ? consumeRes.depleted : true,
        notes,
      });

      this._checkOutcome();
      return { ok: true, notes, consumeRes };
    }

    // ==================== 核心固定步长推进 ====================
    step(dt) {
      if (this.finished || dt <= 0) return;
      this.elapsed += dt;

      // 1) 环境钩子（预留给感知/理智压制）
      this.hooks.onTickEnvironment(this, dt);

      // 2) 玩家能量自然回复 & 技能冷却推进
      const pCfg = this.config.player;
      this.player.energy = Math.min(
        this.player.maxEnergy,
        this.player.energy + (pCfg.energyPerSec || 0.25) * dt
      );
      for (const id of Object.keys(this.skillCooldowns)) {
        if (this.skillCooldowns[id] > 0) {
          this.skillCooldowns[id] = Math.max(0, this.skillCooldowns[id] - dt);
        }
      }

      // 3) 玩家与敌人状态计时（含流血 DoT）
      this._tickStatuses(this.player, "player", dt);
      for (const enemy of this.enemies) {
        if (enemy.alive) this._tickStatuses(enemy, enemy.uid, dt);
      }
      if (this._checkOutcome()) return;

      // 4) 防身盾周期补盾
      this._tickDefenses(dt);

      // 5) 玩家自动普通攻击
      const atkInterval = this.getEffectiveAttackInterval();
      this.player.attackTimer += dt;
      if (this.player.attackTimer >= atkInterval) {
        this.player.attackTimer -= atkInterval;
        this._performPlayerAutoAttack();
        if (this._checkOutcome()) return;
      }

      // 6) 敌方站阵自动行动与蓄力
      for (const enemy of this.enemies) {
        if (!enemy.alive || this.finished) continue;
        if (this._isStunned(enemy)) continue;

        if (enemy.charging) {
          enemy.chargeProgress += dt;
          if (enemy.chargeProgress >= enemy.chargeDuration) {
            const intent = enemy.intents[enemy.intentIndex];
            enemy.charging = false;
            enemy.chargeProgress = 0;
            enemy.chargeDuration = 0;
            this._executeEnemyIntent(enemy, intent);
            enemy.intentIndex = (enemy.intentIndex + 1) % enemy.intents.length;
            if (this._checkOutcome()) return;
          }
          continue;
        }

        enemy.actionTimer += dt;
        if (enemy.actionTimer >= enemy.attackInterval) {
          enemy.actionTimer -= enemy.attackInterval;
          const intent = enemy.intents[enemy.intentIndex];
          if (intent.type === "charge_attack") {
            enemy.charging = true;
            enemy.chargeProgress = 0;
            enemy.chargeDuration = intent.chargeDuration || 2.5;
            this.bus.emit("enemy_charge_start", {
              uid: enemy.uid,
              name: enemy.name,
              intentLabel: intent.label,
              damage: intent.damage,
              duration: enemy.chargeDuration,
            });
          } else {
            this._executeEnemyIntent(enemy, intent);
            enemy.intentIndex = (enemy.intentIndex + 1) % enemy.intents.length;
            if (this._checkOutcome()) return;
          }
        }
      }
    }

    _performPlayerAutoAttack() {
      const target = this.getSelectedTarget();
      if (!target) return;

      this._syncActiveWeapon(true);
      const info = this.getActiveWeaponInfo();
      const syn = info.synergy || {};
      const combat = info.combat;

      this.metrics.attacksMade++;
      if (info.isFallback) this.metrics.fallbackAttacks++;

      const dmgRes = this._dealDamage({
        sourceSide: "player",
        sourceName: info.name,
        target,
        baseDamage: combat.damage,
        flatBonus: syn.damageFlat || 0,
        flatBonusLabel: syn.damageFlat ? `邻接+${syn.damageFlat}` : "",
        critChance: combat.critChance || 0,
        critMultiplier: combat.critMultiplier || 1.5,
        armorPen: combat.armorPen || 0,
        bonusShieldDamage: combat.bonusShieldDamage || 0,
        weaponDef: info.def,
        canCrit: true,
      });

      // 命中附带状态
      if (target.alive && combat.onHitStatus) {
        this._applyStatus(target, target.uid, combat.onHitStatus);
      }

      // 命中回能
      this.player.energy = Math.min(
        this.player.maxEnergy,
        this.player.energy + (this.config.player.energyOnHit || 0.2)
      );

      // 扣减武器耐久与使用次数（非空手时）
      let wear = null;
      if (!info.isFallback && info.uid) {
        let extraDur = 0;
        const od = this.player.statuses.overdrive;
        if (od && od.remaining > 0) {
          extraDur += (this.config.statuses.overdrive && this.config.statuses.overdrive.extraDurabilityCost) || 1;
        }
        wear = this.backpack.consumeWeaponUse(info.uid, {
          synergy: syn,
          extraDurabilityCost: extraDur,
          rng: this.rng,
        });
        if (wear) {
          this.bus.emit("weapon_wear", wear);
          if (wear.brokenNow) {
            this.metrics.weaponsBroken++;
            this.bus.emit("weapon_broken", {
              uid: wear.uid,
              name: wear.name,
              reason: wear.breakReason,
            });
            this._syncActiveWeapon(false);
          }
        }
      }

      this.bus.emit("auto_attack", {
        isFallback: info.isFallback,
        weaponName: info.name,
        targetUid: target.uid,
        targetName: target.name,
        damage: dmgRes.totalDealt,
        crit: dmgRes.crit,
        breakdown: dmgRes.breakdown,
        wear,
      });
    }

    _tickDefenses(dt) {
      const defenses = this.backpack.getActiveDefenses();
      for (const d of defenses) {
        const def = this.itemsById[d.itemId];
        if (!def || !def.defense || !def.defense.periodicShield) continue;
        const interval = def.defense.shieldInterval || 5.0;
        this.defenseTimers[d.uid] = (this.defenseTimers[d.uid] || 0) + dt;
        if (this.defenseTimers[d.uid] >= interval) {
          this.defenseTimers[d.uid] -= interval;
          const syn = this.synergy.byTargetUid[d.uid] || {};
          const amount = def.defense.periodicShield + (syn.shieldBonus || 0);
          this.player.shield += amount;
          const wear = this.backpack.consumeWeaponUse(d.uid, { synergy: syn, rng: this.rng });
          this.bus.emit("shield_gain", {
            side: "player",
            amount,
            source: def.name,
            wear,
          });
          if (wear && wear.brokenNow) {
            this.metrics.weaponsBroken++;
            this.bus.emit("weapon_broken", { uid: wear.uid, name: wear.name, reason: wear.breakReason });
          }
        }
      }
    }

    _executeEnemyIntent(enemy, intent) {
      if (!intent) return;
      if (intent.type === "shield") {
        enemy.shield += intent.shield || 10;
        this.bus.emit("enemy_action", {
          uid: enemy.uid,
          name: enemy.name,
          kind: "shield",
          label: intent.label,
          amount: intent.shield || 10,
        });
        return;
      }

      const dmgRes = this._dealDamage({
        sourceSide: "enemy",
        sourceUid: enemy.uid,
        sourceName: `${enemy.name}·${intent.label}`,
        target: this.player,
        baseDamage: intent.damage || 8,
        armorPen: intent.armorPen || 0,
        canCrit: false,
      });

      if (intent.status && this.player.hp > 0) {
        this._applyStatus(this.player, "player", intent.status);
      }

      // 若护盾吸收了伤害，现役防身盾按受击消耗一次耐久/次数
      if (dmgRes.shieldAbsorbed > 0) {
        const activeDefenses = this.backpack.getActiveDefenses();
        if (activeDefenses.length > 0) {
          const shieldItem = activeDefenses[0];
          const syn = this.synergy.byTargetUid[shieldItem.uid] || {};
          const wear = this.backpack.consumeWeaponUse(shieldItem.uid, { synergy: syn, rng: this.rng });
          if (wear) {
            this.bus.emit("weapon_wear", wear);
            if (wear.brokenNow) {
              this.metrics.weaponsBroken++;
              this.bus.emit("weapon_broken", { uid: wear.uid, name: wear.name, reason: wear.breakReason });
            }
          }
        }
      }

      this.bus.emit("enemy_action", {
        uid: enemy.uid,
        name: enemy.name,
        kind: intent.type,
        label: intent.label,
        damage: dmgRes.totalDealt,
        hpLost: dmgRes.hpLost,
        shieldAbsorbed: dmgRes.shieldAbsorbed,
        breakdown: dmgRes.breakdown,
      });
    }

    _dealDamage(opts) {
      const target = opts.target;
      const isPlayerSource = opts.sourceSide === "player";

      let multiplier = 1.0;
      const multParts = [];

      // 攻击方状态增伤（如超载）
      if (isPlayerSource) {
        for (const [id, st] of Object.entries(this.player.statuses)) {
          if (st.remaining <= 0) continue;
          const sDef = this.config.statuses[id];
          if (sDef && sDef.outgoingDamageMult) {
            multiplier *= sDef.outgoingDamageMult;
            multParts.push(`${sDef.short}×${sDef.outgoingDamageMult}`);
          }
        }
      }

      // 受击方状态增减伤（如破防/格挡姿态）
      for (const [id, st] of Object.entries(target.statuses || {})) {
        if (st.remaining <= 0) continue;
        const sDef = this.config.statuses[id];
        if (sDef && sDef.incomingDamageMult) {
          multiplier *= sDef.incomingDamageMult;
          multParts.push(`${sDef.short}×${sDef.incomingDamageMult}`);
        }
      }

      // 暴击判定
      let crit = false;
      let critMult = 1.0;
      if (opts.canCrit && opts.critChance > 0 && this.rng.chance(opts.critChance)) {
        crit = true;
        critMult = opts.critMultiplier || 1.6;
        multiplier *= critMult;
        multParts.push(`暴击×${critMult}`);
      }

      // 扩展钩子：伤害前规则修正（预留给《潜渊暗界》规则破局/弱点条件）
      const hookCtx = {
        sourceSide: opts.sourceSide,
        target,
        weaponDef: opts.weaponDef || null,
        skillDef: opts.skillDef || null,
        baseDamage: opts.baseDamage || 0,
        flatBonus: opts.flatBonus || 0,
        multiplier,
        armorPen: opts.armorPen || 0,
        notes: [],
      };
      this.hooks.onBeforeDamage(hookCtx);
      if (hookCtx.notes.length) {
        for (const n of hookCtx.notes) multParts.push(n);
      }

      const effectiveArmor = Math.max(0, (target.armor || 0) - hookCtx.armorPen);
      const preArmor = (hookCtx.baseDamage + hookCtx.flatBonus) * hookCtx.multiplier;
      const totalDealt = Math.max(1, roundInt(preArmor - effectiveArmor));

      // 护盾吸收（含对护盾额外伤害）
      let shieldAbsorbed = 0;
      let hpLost = totalDealt;
      if (target.shield > 0) {
        const vsShield = totalDealt + (opts.bonusShieldDamage || 0);
        if (target.shield >= vsShield) {
          target.shield -= vsShield;
          shieldAbsorbed = totalDealt;
          hpLost = 0;
        } else {
          shieldAbsorbed = target.shield;
          const remainRaw = Math.max(0, totalDealt - target.shield);
          target.shield = 0;
          hpLost = remainRaw;
        }
      }

      target.hp = Math.max(0, target.hp - hpLost);

      const baseStr = hookCtx.flatBonus
        ? `(${hookCtx.baseDamage}+${hookCtx.flatBonus}${opts.flatBonusLabel ? " " + opts.flatBonusLabel : ""})`
        : `${hookCtx.baseDamage}`;
      const multStr = multParts.length ? ` × [${multParts.join(" ")}]` : "";
      const armorStr = effectiveArmor > 0 ? ` - 护甲${effectiveArmor}` : "";
      const shieldStr = shieldAbsorbed > 0 ? ` (盾挡${shieldAbsorbed}, 扣血${hpLost})` : "";
      const breakdown = `${baseStr}${multStr}${armorStr} = ${totalDealt}${shieldStr}`;

      if (isPlayerSource) {
        this.metrics.totalDamageDealt += totalDealt;
      } else {
        this.metrics.totalDamageTaken += hpLost;
      }

      this.bus.emit("damage", {
        sourceSide: opts.sourceSide,
        sourceUid: opts.sourceUid || "player",
        sourceName: opts.sourceName,
        targetUid: isPlayerSource ? target.uid : "player",
        targetName: target.name,
        totalDealt,
        hpLost,
        shieldAbsorbed,
        crit,
        breakdown,
      });

      if (isPlayerSource && target.hp <= 0 && target.alive) {
        target.alive = false;
        target.charging = false;
        this.bus.emit("enemy_defeated", { uid: target.uid, name: target.name });
        // 自动切换下一个存活目标
        this.getSelectedTarget();
      }

      return { totalDealt, hpLost, shieldAbsorbed, crit, breakdown };
    }

    _tryInterruptEnemy(enemy, sourceName, opts) {
      if (!enemy.charging) return null;
      const intent = enemy.intents[enemy.intentIndex];
      if (!intent || intent.interruptible === false) return null;

      enemy.charging = false;
      enemy.chargeProgress = 0;
      enemy.chargeDuration = 0;
      enemy.actionTimer = 0;
      enemy.intentIndex = (enemy.intentIndex + 1) % enemy.intents.length;
      const stunDur = intent.stunOnInterrupt || 2.0;
      if (!(opts && opts.deferStun)) {
        this._applyStatus(enemy, enemy.uid, { id: "stun", duration: stunDur });
      }
      this.metrics.interrupts++;
      this.bus.emit("enemy_interrupted", {
        uid: enemy.uid,
        name: enemy.name,
        sourceName,
        stunDuration: stunDur,
      });
      return { stunDuration: stunDur };
    }

    _applyStatus(unit, unitKey, stSpec) {
      if (!stSpec || !stSpec.id) return;
      const prev = unit.statuses[stSpec.id];
      const stacks = stSpec.stacks || 1;
      if (prev && prev.remaining > 0) {
        prev.remaining = Math.max(prev.remaining, stSpec.duration || 3);
        prev.stacks = Math.min(5, (prev.stacks || 1) + (stSpec.stacks ? stacks : 0));
      } else {
        unit.statuses[stSpec.id] = {
          id: stSpec.id,
          remaining: stSpec.duration || 3,
          stacks,
          tickAccum: 0,
        };
      }
      this.bus.emit("status_applied", {
        unitKey,
        statusId: stSpec.id,
        statusName: this._statusName(stSpec.id),
        duration: unit.statuses[stSpec.id].remaining,
        stacks: unit.statuses[stSpec.id].stacks,
      });
    }

    _tickStatuses(unit, unitKey, dt) {
      for (const [id, st] of Object.entries(unit.statuses)) {
        st.remaining -= dt;
        const sDef = this.config.statuses[id];
        if (sDef && sDef.damagePerSecPerStack) {
          st.tickAccum = (st.tickAccum || 0) + dt;
          while (st.tickAccum >= 1.0) {
            st.tickAccum -= 1.0;
            const dot = Math.max(1, Math.round(sDef.damagePerSecPerStack * (st.stacks || 1)));
            unit.hp = Math.max(0, unit.hp - dot);
            if (unitKey === "player") {
              this.metrics.totalDamageTaken += dot;
            } else {
              this.metrics.totalDamageDealt += dot;
            }
            this.bus.emit("damage", {
              sourceSide: unitKey === "player" ? "enemy" : "player",
              sourceName: sDef.name,
              targetUid: unitKey,
              targetName: unit.name,
              totalDealt: dot,
              hpLost: dot,
              shieldAbsorbed: 0,
              crit: false,
              breakdown: `${sDef.name}(${st.stacks}层) = ${dot}`,
            });
            if (unitKey !== "player" && unit.hp <= 0 && unit.alive) {
              unit.alive = false;
              unit.charging = false;
              this.bus.emit("enemy_defeated", { uid: unit.uid, name: unit.name });
              this.getSelectedTarget();
            }
          }
        }
        if (st.remaining <= 0) {
          delete unit.statuses[id];
        }
      }
    }

    _isStunned(unit) {
      return Boolean(unit.statuses.stun && unit.statuses.stun.remaining > 0);
    }

    _statusName(id) {
      const def = this.config.statuses[id];
      return def ? def.name : id;
    }

    _checkOutcome() {
      if (this.finished) return true;
      if (this.player.hp <= 0) {
        this.finished = true;
        this.outcome = "defeat";
        this.bus.emit("battle_end", { outcome: "defeat", elapsed: this.elapsed, metrics: this.metrics });
        return true;
      }
      const anyAlive = this.enemies.some((e) => e.alive);
      if (!anyAlive) {
        this.finished = true;
        this.outcome = "victory";
        this.bus.emit("battle_end", { outcome: "victory", elapsed: this.elapsed, metrics: this.metrics });
        return true;
      }
      return false;
    }

    getSnapshot() {
      const activeWeapon = this.getActiveWeaponInfo();
      const atkInterval = this.getEffectiveAttackInterval();
      return {
        wave: this.wave,
        encounterName: this.encounter.name,
        elapsed: this.elapsed,
        finished: this.finished,
        outcome: this.outcome,
        selectedTargetUid: this.selectedTargetUid,
        activeWeapon,
        player: {
          name: this.player.name,
          hp: this.player.hp,
          maxHp: this.player.maxHp,
          shield: this.player.shield,
          armor: this.player.armor,
          energy: this.player.energy,
          maxEnergy: this.player.maxEnergy,
          attackProgress: Math.min(1, this.player.attackTimer / Math.max(0.1, atkInterval)),
          attackInterval: atkInterval,
          statuses: Object.values(this.player.statuses).map((s) => Object.assign({}, s)),
        },
        skills: this.skillsList.map((s) => ({
          id: s.id,
          hotkey: s.hotkey,
          name: s.name,
          icon: s.icon,
          color: s.color,
          cooldown: s.cooldown,
          remainingCd: this.skillCooldowns[s.id] || 0,
          energyCost: s.energyCost || 0,
          canCast:
            !this.finished &&
            (this.skillCooldowns[s.id] || 0) <= 0.01 &&
            this.player.energy + 1e-6 >= (s.energyCost || 0),
          desc: s.desc,
          costNote: s.costMeta && s.costMeta.note ? s.costMeta.note : "",
        })),
        enemies: this.enemies.map((e) => {
          const curIntent = e.intents[e.intentIndex];
          return {
            uid: e.uid,
            slotIndex: e.slotIndex,
            name: e.name,
            short: e.short,
            color: e.color,
            accent: e.accent,
            hp: e.hp,
            maxHp: e.maxHp,
            shield: e.shield,
            armor: e.armor,
            alive: e.alive,
            selected: e.uid === this.selectedTargetUid,
            charging: e.charging,
            chargeProgress: e.charging ? Math.min(1, e.chargeProgress / Math.max(0.1, e.chargeDuration)) : 0,
            actionProgress: Math.min(1, e.actionTimer / Math.max(0.1, e.attackInterval)),
            intent: curIntent,
            statuses: Object.values(e.statuses).map((s) => Object.assign({}, s)),
          };
        }),
        metrics: Object.assign({}, this.metrics),
      };
    }
  }

  return { CombatSession };
});
