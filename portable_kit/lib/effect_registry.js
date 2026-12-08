/* ============================================================
 * effect_registry.js —— 数据驱动的包裹与触发效果注册表（通用，零 DOM）
 *
 * 职责：
 *   1) BagEffectRegistry     —— 统一解析包裹格位被动（护甲/加速/暴击/省耐力/增伤/魔力回血/过拐角挂毒等）
 *   2) TriggerEffectRegistry —— 统一解析触发孔/受击/周期效果（伤害/体力/法力/暴击/正负面状态/群挂/回血/吸血/打断/连锁/持久计数）
 *   3) auditItemCoverage     —— 扫描任意物品表，输出已支持/未支持字段覆盖率报告
 *
 * 设计纪律：新增效果只注册 handler，不改战斗主循环分支。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.EffectRegistryKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  // 常见状态标准化映射（兼容原版多种写法）
  function normalizeStatusEntries(spec) {
    if (!spec) return [];
    if (Array.isArray(spec)) {
      return spec
        .map((s) => ({
          type: s.statusType || s.type || s.id,
          stacks: Number(s.stacks ?? s.value ?? 1),
          chance: s.chance != null ? Number(s.chance) : 100,
        }))
        .filter((s) => s.type && s.stacks > 0);
    }
    if (typeof spec === "object") {
      if (spec.statusType || spec.type) {
        return [{
          type: spec.statusType || spec.type,
          stacks: Number(spec.stacks ?? spec.value ?? 1),
          chance: spec.chance != null ? Number(spec.chance) : 100,
        }];
      }
      return Object.entries(spec)
        .map(([k, v]) => ({ type: k, stacks: Number(v) || 0, chance: 100 }))
        .filter((s) => s.stacks > 0);
    }
    return [];
  }

  function matchesTargetFilter(itemDef, bagEffect) {
    if (!itemDef || !bagEffect) return true;
    if (Array.isArray(bagEffect.targetTypes) && bagEffect.targetTypes.length > 0) {
      if (!bagEffect.targetTypes.includes(itemDef.type)) return false;
    }
    if (Array.isArray(bagEffect.targetTags) && bagEffect.targetTags.length > 0) {
      const tags = itemDef.tags || [];
      if (!bagEffect.targetTags.some((t) => tags.includes(t))) return false;
    }
    return true;
  }

  // ==================== 1. 包裹效果注册表 ====================
  const BUILTIN_BAG_HANDLERS = {
    speed: {
      onEdgeSpeed: (eff) => Number(eff.value) || 0,
    },
    trigger_speed: {
      onEdgeSpeed: (eff) => Number(eff.value) || 0,
    },
    armor_on_trigger: {
      onItemTrigger: (eff, ctx) => {
        if (!matchesTargetFilter(ctx.itemDef, eff)) return;
        const val = Number(eff.value) || 0;
        if (val > 0) ctx.addPlayerStatus("armor", val, ctx.bagDef.name);
      },
    },
    random_positive_on_trigger: {
      onItemTrigger: (eff, ctx) => {
        if (!matchesTargetFilter(ctx.itemDef, eff)) return;
        const pool = ["armor", "strength", "regen", "luck", "haste"];
        const pick = pool[Math.floor(ctx.rng.next() * pool.length)];
        ctx.addPlayerStatus(pick, Number(eff.value) || 1, ctx.bagDef.name);
      },
    },
    damage_multiplier: {
      modifyTriggerStats: (eff, stats, ctx) => {
        if (!matchesTargetFilter(ctx.itemDef, eff)) return;
        stats.damageMultiplier *= 1 + (Number(eff.value) || 0) / 100;
      },
    },
    crit: {
      modifyTriggerStats: (eff, stats, ctx) => {
        if (!matchesTargetFilter(ctx.itemDef, eff)) return;
        stats.critRate += Number(eff.value) || 0;
        if (eff.critDamageValue) stats.critDamage += Number(eff.critDamageValue) || 0;
      },
    },
    stamina_save: {
      modifyTriggerCost: (eff, cost, ctx) => {
        if (!matchesTargetFilter(ctx.itemDef, eff)) return;
        const chance = (Number(eff.value) || 0) / 100;
        if (cost.stamina > 0 && ctx.rng.chance(chance)) {
          cost.stamina = 0;
          cost.staminaSaved = true;
        }
      },
    },
    preserve_status_chance: {
      modifyTriggerCost: (eff, cost, ctx) => {
        if (!matchesTargetFilter(ctx.itemDef, eff)) return;
        const targetStatus = eff.targetStatus || "mana";
        const chance = (Number(eff.value) || 0) / 100;
        if (targetStatus === "mana" && cost.mana > 0 && ctx.rng.chance(chance)) {
          cost.mana = 0;
          cost.manaSaved = true;
        }
      },
    },
    heal_on_mana_consume: {
      onManaConsumed: (eff, amount, ctx) => {
        const heal = Math.round(amount * (Number(eff.value) || 1));
        if (heal > 0) ctx.healPlayer(heal, ctx.bagDef.name);
      },
    },
    poison_on_turn: {
      onCorner: (eff, ctx) => {
        const val = Number(eff.value) || 1;
        ctx.applyPrimaryEnemyStatus("poison", val, ctx.bagDef.name);
      },
    },
    turn_armor: {
      onCorner: (eff, ctx) => {
        const val = Number(eff.value) || 2;
        ctx.addPlayerStatus("armor", val, ctx.bagDef.name);
      },
    },
    speed_and_stamina: {
      onEdgeSpeed: (eff) => Number(eff.speed) || 0,
      onItemTrigger: (eff, ctx) => {
        if (eff.stamina) ctx.restoreStamina(Number(eff.stamina), ctx.bagDef.name);
      },
    },
    void: {
      isVoid: true,
    },
  };

  class BagEffectRegistry {
    constructor() {
      this.handlers = Object.assign({}, BUILTIN_BAG_HANDLERS);
    }
    register(type, handler) { this.handlers[type] = handler; return this; }
    has(type) { return Boolean(this.handlers[type]); }
    get(type) { return this.handlers[type] || null; }
    isVoidBag(bagDef) {
      if (!bagDef) return false;
      if (bagDef.bagVoid || bagDef.isVoid || bagDef.voidBag) return true;
      const t = bagDef.bagEffect && bagDef.bagEffect.type;
      return Boolean(t && this.handlers[t] && this.handlers[t].isVoid);
    }
  }

  // ==================== 2. 触发效果字段白名单与执行器 ====================
  const SUPPORTED_TRIGGER_KEYS = new Set([
    "damage",
    "damageType",
    "staminaCost",
    "manaCost",
    "critRate",
    "critDamage",
    "armor",
    "armorGain",
    "heal",
    "healOnTrigger",
    "healPercentOnTrigger",
    "lifeStealPercent",
    "restoreStamina",
    "noStaminaCost",
    "speedBoost",
    "speedBoostDuration",
    "interruptChance",
    "applyEnemyStatus",
    "applyEnemyStatusOnTrigger",
    "applyPlayerStatus",
    "applyPlayerStatusOnTrigger",
    "applyAllEnemiesStatus",
    "onPlayerHit",
    "maxTriggerCount",
    "minPlayerStatusStacksToTrigger",
    "critRateMultiplierOnEnemyStatus",
    "critRatePerPlayerStatusStack",
    "incrementOwnCounterOnTrigger",
    "addDamageFromOwnPersistentCount",
    "damageScaleWithLostHp",
    "triggerEnemyBurnTick",
    "triggerSource",
    "goldGainOnTrigger",
    "hitCount",
    "hits",
    "isAoE",
    "aoe",
    "selfRepeatPerBuff",
    "applyRandomEnemyStatus",
    "removeEnemyArmor",
    "target",
    "damageMultiplier",
  ]);

  const SUPPORTED_RELIC_EFFECTS = new Set([
    "min_ball_loop_time_reduction",
    "min_ball_loop_time_reduction_per_frenzy",
    "low_hp_min_ball_loop_time_reduction",
    "low_hp_ball_speed_boost",
    "low_hp_frenzy_vitality_once",
    "on_kill_max_hp",
    "physical_life_steal",
    "damage_boost",
    "weapon_damage_boost_per_common_item",
    "weapon_damage_boost_per_legendary_item",
    "poison_immunity",
    "poison_damage_to_heal",
    "preserve_enemy_poison_chance",
    "armor_on_loop_counter",
    "armor_on_mana_gain_chance",
    "thorns_on_turn",
    "thorns_on_armor_gain",
    "heal_on_thorns_damage",
    "heal_percent_on_creature_trigger",
    "heal_percent_on_loop_per_unique_creature",
    "free_refresh_chance",
    "stamina_save_by_tag",
  ]);

  const SUPPORTED_BUFF_KEYS = new Set([
    "targetType",
    "targetTag",
    "triggerTarget",
    "randomTriggerTarget",
    "addDamage",
    "addStrength",
    "addCritRate",
    "addCritDamage",
    "addMana",
    "applyEnemyStatusOnHit",
    "applyPlayerStatusOnTrigger",
    "applyEnemyStatusOnTrigger",
    "triggerChanceStatus",
    "applyRandomNegativeStatusOnTrigger",
    "healOnTrigger",
    "healPercentOnTrigger",
    "healPercentFromSourceCounter",
    "applyPlayerStatusFromSourceCounter",
    "addCritDamageFromSourceCounter",
    "addDamageFromSourcePersistentCount",
    "noStaminaCost",
    "useManaStackCost",
    "staminaCostMultiplier",
    "triggerOtherTargetsOnTrigger",
    "baseTriggerCount",
    "extraTriggerCountPerDiamondItem",
    "healPercentOnMediumTrigger",
    "speedBoost",
    "speedBoostDuration",
    "lifeStealPercent",
    "damageMultiplier",
  ]);

  const SUPPORTED_ON_LOOP_KEYS = new Set([
    "staminaCost",
    "applyPlayerStatus",
    "speedBoost",
    "speedBoostMax",
    "triggerSelf",
    "triggerStarTargets",
    "armorByGrid",
    "armor",
    "heal",
    "healPercent",
    "damage",
    "damageAllEnemiesByCounterMultiplier",
    "removeEnemyPositiveOnLoop",
    "applyRandomEffects",
    "rotateStarTargets",
    "restoreStamina",
    "triggerDiamondTargetsByCounterMultiplier",
    "triggerStarTargetsByCounterMultiplier",
    "incrementOwnCounter",
    "counterMaxEffects",
  ]);

  const SUPPORTED_ON_ARMOR_BLOCK_KEYS = new Set([
    "chance",
    "applyStatus",
    "applyPlayerStatus",
    "triggerStarTargets",
  ]);

  const SUPPORTED_PERIODIC_KEYS = new Set([
    "interval",
    "effects",
    "staminaCost",
    "intervalReductionPerBuff",
    "triggerSelf",
    "incrementOwnCounter",
  ]);

  const SUPPORTED_CONSUMABLE_EFFECTS = new Set([
    "heal",
    "increase_max_hp",
    "increase_max_stamina",
    "add_gold",
    "add_permanent_battle_start_status",
    "add_player_status",
    "remove_random_negative_status",
    "remove_specific_status",
    "clear_negative_status",
    "clear_item_statuses",
  ]);

  const SUPPORTED_COUNTER_CONFIG_KEYS = new Set([
    "type",
    "maxCount",
    "resetOnMax",
    "onMaxEffects",
    "displayMode",
    "countTargetType",
    "countSourceTypes",
    "countBuffPointTypes",
    "countBuffPointTriggers",
    "countTargetTag",
    "capAtMax",
    "skipCountOnCounterMaxChain",
    "countOnCrit",
    "hideCounterDisplay",
    "interruptChanceFromCounterOnWeaponTrigger",
  ]);

  class TriggerEffectRegistry {
    constructor(customKeys) {
      this.supportedKeys = new Set(SUPPORTED_TRIGGER_KEYS);
      if (customKeys) for (const k of customKeys) this.supportedKeys.add(k);
    }

    // 统一抽取任意物品（支持原版 triggerTypeEffects[type] 与扁平 trigger）的效果对象
    resolveEffectSpec(itemDef, triggerType) {
      if (!itemDef) return null;
      if (itemDef.triggerTypeEffects) {
        const key = triggerType === "diamond" ? "diamond" : triggerType === "self" ? "self" : "circle";
        return itemDef.triggerTypeEffects[key] || itemDef.triggerTypeEffects.circle || itemDef.triggerTypeEffects.diamond || itemDef.triggerTypeEffects.self || null;
      }
      if (itemDef.trigger) return itemDef.trigger;
      if (itemDef.defenseEffect) return itemDef.defenseEffect;
      if (itemDef.consumableEffect) return itemDef.consumableEffect;
      return null;
    }

    // 前置条件校验（如重剑需要 >=5 层力量、最大触发次数上限）
    checkConditions(spec, ctx) {
      if (!spec) return { ok: false, reason: "无触发效果" };
      if (spec.maxTriggerCount != null && (ctx.triggerCount || 0) >= spec.maxTriggerCount) {
        return { ok: false, reason: `已达本场触发上限(${spec.maxTriggerCount})` };
      }
      const minSt = spec.minPlayerStatusStacksToTrigger;
      if (minSt && minSt.statusType) {
        const have = ctx.getPlayerStatus(minSt.statusType);
        if (have < (minSt.stacks || 1)) {
          return { ok: false, reason: `需要 ${minSt.stacks} 层 ${minSt.statusType}（当前 ${have}）` };
        }
      }
      return { ok: true };
    }

    // 执行单次触发（将所有副作用路由给 ctx 回调，保持零耦合）
    execute(spec, ctx) {
      const result = {
        damageTotal: 0,
        blockedTotal: 0,
        crit: false,
        healed: 0,
        armorGained: 0,
        statusesApplied: [],
        interrupted: false,
        chained: false,
      };

      // 1) 自身持久计数成长
      if (spec.incrementOwnCounterOnTrigger) {
        const inc = typeof spec.incrementOwnCounterOnTrigger === "number" ? spec.incrementOwnCounterOnTrigger : (spec.incrementOwnCounterOnTrigger.amount || 1);
        ctx.incrementCounter(inc);
      }

      // 2) 计算伤害参数（融合 Buff 包、包裹被动、持久计数、状态暴击放大）
      const baseDamage = Number(spec.damage) || 0;
      if (baseDamage > 0) {
        const damageType = spec.damageType || "physical";
        let flatBonus = (ctx.buffPack && ctx.buffPack.strength) || 0;
        if (damageType === "physical") flatBonus += ctx.getPlayerStatus("strength");

        if (spec.addDamageFromOwnPersistentCount) {
          const per = typeof spec.addDamageFromOwnPersistentCount === "number"
            ? spec.addDamageFromOwnPersistentCount
            : (spec.addDamageFromOwnPersistentCount.perStack || 1);
          flatBonus += ctx.getCounter() * per;
        }
        let extraDamageMult = (ctx.bagStats.damageMultiplier || 1) * ((ctx.buffPack && ctx.buffPack.damageMultiplier) || 1) * (Number(spec.damageMultiplier) || 1);
        let lostHpCap = null;
        if (spec.damageScaleWithLostHp && ctx.playerMaxHp != null && ctx.playerHp != null) {
          const lostRatio = Math.max(0, (ctx.playerMaxHp - ctx.playerHp) / Math.max(1, ctx.playerMaxHp));
          const mult = Number(spec.damageScaleWithLostHp.multiplier ?? 1);
          extraDamageMult *= 1 + lostRatio * mult;
          if (spec.damageScaleWithLostHp.max > 0) lostHpCap = Number(spec.damageScaleWithLostHp.max);
        }

        let critRate = (Number(spec.critRate) || 0) + ((ctx.buffPack && ctx.buffPack.critChance) || 0) + (ctx.bagStats.critRate || 0);
        critRate += ctx.getPlayerStatus("luck") * 2;
        if (spec.critRatePerPlayerStatusStack && spec.critRatePerPlayerStatusStack.statusType) {
          critRate += ctx.getPlayerStatus(spec.critRatePerPlayerStatusStack.statusType) * (spec.critRatePerPlayerStatusStack.value || 1);
        }
        if (spec.critRateMultiplierOnEnemyStatus && spec.critRateMultiplierOnEnemyStatus.statusType) {
          if (ctx.getPrimaryEnemyStatus(spec.critRateMultiplierOnEnemyStatus.statusType) > 0) {
            critRate *= Number(spec.critRateMultiplierOnEnemyStatus.multiplier || 2);
          }
        }
        const critDamage = (Number(spec.critDamage) || 200) + ((ctx.buffPack && ctx.buffPack.critDamageBonus) || 0) + (ctx.bagStats.critDamage || 0);
        let hits = Math.max(1, Number(spec.hitCount || spec.hits || 1));
        if (spec.selfRepeatPerBuff && ctx.getBuffMatchCount) {
          hits += ctx.getBuffMatchCount(spec.selfRepeatPerBuff);
        }
        const targets = (spec.isAoE || spec.aoe)
          ? ctx.getAliveEnemies()
          : (spec.target === "random_enemy" && ctx.getRandomEnemy ? [ctx.getRandomEnemy()].filter(Boolean) : [ctx.getPrimaryEnemy()].filter(Boolean));
        const lifeStealPct = (Number(spec.lifeStealPercent) || 0) + ((ctx.buffPack && ctx.buffPack.lifeStealPercent) || 0);

        for (let h = 0; h < hits; h++) {
          for (const target of targets) {
            if (!target || target.hp <= 0) continue;
            const crit = ctx.rng.chance(Math.min(100, Math.max(0, critRate)) / 100);
            const hitRes = ctx.dealDamageToEnemy(target, {
              baseDamage,
              flatBonus,
              damageType,
              crit,
              critDamage,
              extraMultiplier: extraDamageMult,
              damageCap: lostHpCap,
              tags: ctx.itemDef.tags || [],
            });
            result.damageTotal += hitRes.amount;
            result.blockedTotal += hitRes.blocked;
            if (crit) result.crit = true;

            if (lifeStealPct > 0 && hitRes.amount > 0) {
              const steal = Math.max(1, Math.round((hitRes.amount * lifeStealPct) / 100));
              ctx.healPlayer(steal, ctx.itemDef.name);
              result.healed += steal;
            }
          }
        }
      }

      // 3) 护甲与治疗
      const armorAmt = Number(spec.armor || spec.armorGain || 0);
      if (armorAmt > 0) {
        ctx.addPlayerStatus("armor", armorAmt, ctx.itemDef.name);
        result.armorGained += armorAmt;
      }
      const healFlat = Number(spec.heal || spec.healOnTrigger || 0);
      if (healFlat > 0) {
        ctx.healPlayer(healFlat, ctx.itemDef.name);
        result.healed += healFlat;
      }
      if (spec.healPercentOnTrigger) {
        const pctHeal = Math.max(1, Math.round((ctx.playerMaxHp * Number(spec.healPercentOnTrigger)) / 100));
        ctx.healPlayer(pctHeal, ctx.itemDef.name);
        result.healed += pctHeal;
      }

      // 4) 体力恢复与球道加速
      if (spec.restoreStamina) ctx.restoreStamina(Number(spec.restoreStamina), ctx.itemDef.name);
      if (spec.speedBoost) {
        ctx.addSpeedBoost(ctx.itemUid, Number(spec.speedBoostDuration) || 2.0, Number(spec.speedBoost));
      }
      if (spec.goldGainOnTrigger) ctx.gainGold(Number(spec.goldGainOnTrigger));

      // 5) 施加玩家正面/自身状态
      for (const st of [
        ...normalizeStatusEntries(spec.applyPlayerStatus),
        ...normalizeStatusEntries(spec.applyPlayerStatusOnTrigger),
      ]) {
        if (st.chance >= 100 || ctx.rng.chance(st.chance / 100)) {
          ctx.addPlayerStatus(st.type, st.stacks, ctx.itemDef.name);
          result.statusesApplied.push({ side: "player", type: st.type, stacks: st.stacks });
        }
      }

      // 6) 施加单体/全体敌方状态
      for (const st of [
        ...normalizeStatusEntries(spec.applyEnemyStatus),
        ...normalizeStatusEntries(spec.applyEnemyStatusOnTrigger),
      ]) {
        if (st.chance >= 100 || ctx.rng.chance(st.chance / 100)) {
          ctx.applyPrimaryEnemyStatus(st.type, st.stacks, ctx.itemDef.name);
          result.statusesApplied.push({ side: "enemy", type: st.type, stacks: st.stacks });
        }
      }
      for (const st of normalizeStatusEntries(spec.applyAllEnemiesStatus)) {
        if (st.chance >= 100 || ctx.rng.chance(st.chance / 100)) {
          ctx.applyAllEnemiesStatus(st.type, st.stacks, ctx.itemDef.name);
          result.statusesApplied.push({ side: "all_enemies", type: st.type, stacks: st.stacks });
        }
      }
      if (spec.applyRandomEnemyStatus) {
        const cfg = typeof spec.applyRandomEnemyStatus === "object" ? spec.applyRandomEnemyStatus : { stacks: Number(spec.applyRandomEnemyStatus) || 1 };
        const pool = cfg.pool || ["poison", "burn", "frost", "weak", "vulnerable"];
        const pick = pool[Math.floor(ctx.rng.next() * pool.length)];
        const stacks = Number(cfg.stacks || cfg.value || 1);
        ctx.applyPrimaryEnemyStatus(pick, stacks, ctx.itemDef.name);
        result.statusesApplied.push({ side: "enemy", type: pick, stacks });
      }
      if (spec.removeEnemyArmor && ctx.removePrimaryEnemyArmor) {
        ctx.removePrimaryEnemyArmor(Number(spec.removeEnemyArmor) || 0);
      }

      // 7) 立刻结算敌人燃烧 / 打断敌人蓄力或攻击条 / 媒介连锁
      if (spec.triggerEnemyBurnTick) ctx.triggerEnemyBurnNow();
      if (spec.interruptChance) {
        const p = Number(spec.interruptChance) > 1 ? Number(spec.interruptChance) / 100 : Number(spec.interruptChance);
        if (ctx.rng.chance(p)) {
          result.interrupted = ctx.interruptPrimaryEnemy();
        }
      }
      if (spec.triggerSource && ctx.triggerChain) {
        result.chained = ctx.triggerChain(spec.triggerSource);
      }

      return result;
    }
  }

  // ==================== 3. 覆盖率审计器（支持 9 类全字段深度真审计） ====================
  function auditItemCoverage(itemsById, opts) {
    const o = opts || {};
    const bagReg = o.bagRegistry || new BagEffectRegistry();
    const trigReg = o.triggerRegistry || new TriggerEffectRegistry();
    const relicSet = o.supportedRelicEffects || SUPPORTED_RELIC_EFFECTS;
    const buffSet = o.supportedBuffKeys || SUPPORTED_BUFF_KEYS;
    const loopSet = o.supportedOnLoopKeys || SUPPORTED_ON_LOOP_KEYS;
    const armorBlockSet = o.supportedOnArmorBlockKeys || SUPPORTED_ON_ARMOR_BLOCK_KEYS;
    const periodicSet = o.supportedPeriodicKeys || SUPPORTED_PERIODIC_KEYS;
    const consumableSet = o.supportedConsumableEffects || SUPPORTED_CONSUMABLE_EFFECTS;
    const counterSet = o.supportedCounterConfigKeys || SUPPORTED_COUNTER_CONFIG_KEYS;

    const bump = (m, k) => m.set(k, (m.get(k) || 0) + 1);
    const sortMap = (m) => [...m.entries()].sort((a, b) => b[1] - a[1]);

    const fullSupportedIds = [];
    const partialSupportedIds = [];
    const deepSupportedIds = [];
    const deepPartialIds = [];

    const unsupportedBagEffects = new Map();
    const unsupportedTriggerKeys = new Map();
    const unsupportedRelicEffects = new Map();
    const unsupportedBuffKeys = new Map();
    const unsupportedOnLoopKeys = new Map();
    const unsupportedOnArmorBlockKeys = new Map();
    const unsupportedPeriodicKeys = new Map();
    const unsupportedConsumableEffects = new Map();
    const unsupportedCounterKeys = new Map();
    let materialCount = 0;

    for (const [id, def] of Object.entries(itemsById || {})) {
      if (def && def.type === "material") materialCount += 1;
      let coreMissing = 0;
      let extraMissing = 0;

      if (def.type === "bag" && def.bagEffect && def.bagEffect.type) {
        if (!bagReg.has(def.bagEffect.type)) {
          coreMissing++;
          bump(unsupportedBagEffects, def.bagEffect.type);
        }
      }
      if (def.triggerTypeEffects) {
        for (const eff of Object.values(def.triggerTypeEffects)) {
          if (!eff || typeof eff !== "object") continue;
          for (const k of Object.keys(eff)) {
            if (!trigReg.supportedKeys.has(k)) {
              coreMissing++;
              bump(unsupportedTriggerKeys, k);
            }
          }
        }
      }
      for (const re of def.relicEffects || []) {
        if (re && re.type && !relicSet.has(re.type)) {
          extraMissing++;
          bump(unsupportedRelicEffects, re.type);
        }
      }
      if (def.buffs && typeof def.buffs === "object") {
        for (const b of Object.values(def.buffs)) {
          if (!b || typeof b !== "object") continue;
          for (const k of Object.keys(b)) {
            if (!buffSet.has(k)) {
              extraMissing++;
              bump(unsupportedBuffKeys, k);
            }
          }
        }
      }
      if (def.onLoopComplete && typeof def.onLoopComplete === "object") {
        for (const k of Object.keys(def.onLoopComplete)) {
          if (!loopSet.has(k)) {
            extraMissing++;
            bump(unsupportedOnLoopKeys, k);
          }
        }
      }
      if (def.onArmorBlock && typeof def.onArmorBlock === "object") {
        for (const k of Object.keys(def.onArmorBlock)) {
          if (!armorBlockSet.has(k)) {
            extraMissing++;
            bump(unsupportedOnArmorBlockKeys, k);
          }
        }
      }
      if (def.battlePeriodicEffects) {
        const arr = Array.isArray(def.battlePeriodicEffects) ? def.battlePeriodicEffects : [def.battlePeriodicEffects];
        for (const pe of arr) {
          if (!pe || typeof pe !== "object") continue;
          for (const k of Object.keys(pe)) {
            if (!periodicSet.has(k)) {
              extraMissing++;
              bump(unsupportedPeriodicKeys, k);
            }
          }
        }
      }
      for (const ce of def.consumableEffects || []) {
        if (ce && ce.type && !consumableSet.has(ce.type)) {
          extraMissing++;
          bump(unsupportedConsumableEffects, ce.type);
        }
      }
      if (def.counterConfig && typeof def.counterConfig === "object") {
        for (const k of Object.keys(def.counterConfig)) {
          if (!counterSet.has(k)) {
            extraMissing++;
            bump(unsupportedCounterKeys, k);
          }
        }
      }

      if (coreMissing === 0) fullSupportedIds.push(id);
      else partialSupportedIds.push(id);

      if (coreMissing + extraMissing === 0) deepSupportedIds.push(id);
      else deepPartialIds.push(id);
    }

    const total = Object.keys(itemsById || {}).length;
    const useDeep = Boolean(o.deep);
    const primaryFull = useDeep ? deepSupportedIds : fullSupportedIds;
    const primaryPartial = useDeep ? deepPartialIds : partialSupportedIds;

    return {
      total,
      materialCount,
      fullSupportedCount: primaryFull.length,
      partialSupportedCount: primaryPartial.length,
      fullCoverageRate: total > 0 ? +(primaryFull.length / total).toFixed(4) : 1,
      fullSupportedIds: primaryFull,
      partialSupportedIds: primaryPartial,
      deepSupportedCount: deepSupportedIds.length,
      deepPartialCount: deepPartialIds.length,
      deepCoverageRate: total > 0 ? +(deepSupportedIds.length / total).toFixed(4) : 1,
      deepSupportedIds,
      deepPartialIds,
      unsupportedBagEffects: sortMap(unsupportedBagEffects),
      unsupportedTriggerKeys: sortMap(unsupportedTriggerKeys),
      unsupportedRelicEffects: sortMap(unsupportedRelicEffects),
      unsupportedBuffKeys: sortMap(unsupportedBuffKeys),
      unsupportedOnLoopKeys: sortMap(unsupportedOnLoopKeys),
      unsupportedOnArmorBlockKeys: sortMap(unsupportedOnArmorBlockKeys),
      unsupportedPeriodicKeys: sortMap(unsupportedPeriodicKeys),
      unsupportedConsumableEffects: sortMap(unsupportedConsumableEffects),
      unsupportedCounterKeys: sortMap(unsupportedCounterKeys),
    };
  }

  return {
    normalizeStatusEntries,
    matchesTargetFilter,
    SUPPORTED_TRIGGER_KEYS,
    SUPPORTED_RELIC_EFFECTS,
    SUPPORTED_BUFF_KEYS,
    SUPPORTED_ON_LOOP_KEYS,
    SUPPORTED_ON_ARMOR_BLOCK_KEYS,
    SUPPORTED_PERIODIC_KEYS,
    SUPPORTED_CONSUMABLE_EFFECTS,
    SUPPORTED_COUNTER_CONFIG_KEYS,
    BagEffectRegistry,
    TriggerEffectRegistry,
    auditItemCoverage,
  };
});
