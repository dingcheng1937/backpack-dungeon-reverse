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
        if (spec.damageScaleWithLostHp && ctx.playerMaxHp != null && ctx.playerHp != null) {
          const lost = Math.max(0, ctx.playerMaxHp - ctx.playerHp);
          const mult = Number(spec.damageScaleWithLostHp.multiplier ?? 1);
          const cap = Number(spec.damageScaleWithLostHp.max ?? 999);
          flatBonus += Math.min(cap, Math.round(lost * mult * 0.25));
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
        const hits = Math.max(1, Number(spec.hitCount || spec.hits || 1));
        const targets = (spec.isAoE || spec.aoe) ? ctx.getAliveEnemies() : [ctx.getPrimaryEnemy()].filter(Boolean);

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
              extraMultiplier: ctx.bagStats.damageMultiplier || 1,
              tags: ctx.itemDef.tags || [],
            });
            result.damageTotal += hitRes.amount;
            result.blockedTotal += hitRes.blocked;
            if (crit) result.crit = true;

            if (spec.lifeStealPercent && hitRes.amount > 0) {
              const steal = Math.max(1, Math.round((hitRes.amount * Number(spec.lifeStealPercent)) / 100));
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

  // ==================== 3. 覆盖率审计器（驱动安全物品池与框架演进） ====================
  function auditItemCoverage(itemsById, opts) {
    const o = opts || {};
    const bagReg = o.bagRegistry || new BagEffectRegistry();
    const trigReg = o.triggerRegistry || new TriggerEffectRegistry();

    const fullSupportedIds = [];
    const partialSupportedIds = [];
    const unsupportedBagEffects = new Map();
    const unsupportedTriggerKeys = new Map();

    for (const [id, def] of Object.entries(itemsById || {})) {
      let missing = 0;
      if (def.type === "bag" && def.bagEffect && def.bagEffect.type) {
        if (!bagReg.has(def.bagEffect.type)) {
          missing++;
          unsupportedBagEffects.set(def.bagEffect.type, (unsupportedBagEffects.get(def.bagEffect.type) || 0) + 1);
        }
      }
      if (def.triggerTypeEffects) {
        for (const eff of Object.values(def.triggerTypeEffects)) {
          if (!eff || typeof eff !== "object") continue;
          for (const k of Object.keys(eff)) {
            if (!trigReg.supportedKeys.has(k)) {
              missing++;
              unsupportedTriggerKeys.set(k, (unsupportedTriggerKeys.get(k) || 0) + 1);
            }
          }
        }
      }
      if (missing === 0) fullSupportedIds.push(id);
      else partialSupportedIds.push(id);
    }

    const total = Object.keys(itemsById || {}).length;
    return {
      total,
      fullSupportedCount: fullSupportedIds.length,
      partialSupportedCount: partialSupportedIds.length,
      fullCoverageRate: total > 0 ? +(fullSupportedIds.length / total).toFixed(4) : 1,
      fullSupportedIds,
      partialSupportedIds,
      unsupportedBagEffects: [...unsupportedBagEffects.entries()].sort((a, b) => b[1] - a[1]),
      unsupportedTriggerKeys: [...unsupportedTriggerKeys.entries()].sort((a, b) => b[1] - a[1]),
    };
  }

  return {
    normalizeStatusEntries,
    matchesTargetFilter,
    SUPPORTED_TRIGGER_KEYS,
    BagEffectRegistry,
    TriggerEffectRegistry,
    auditItemCoverage,
  };
});
