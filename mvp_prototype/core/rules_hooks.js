/* ============================================================
 * mvp_prototype/core/rules_hooks.js —— 面向《潜渊暗界》的 8 项轻量扩展钩子
 *
 * 设计原则：高内聚、低耦合、不过度设计。
 * 所有后续最可能演进为《潜渊暗界》专属机制的切入点均收口于此：
 *   1. evaluateAdjacencySynergy —— 格位邻接联动（含模块、高阶件、怀表、电池）
 *   2. onBeforeDamage           —— 目标弱点 / 状态条件 / 规则破局判定
 *   3. onAfterActionCost        —— 技能与生存补给的副作用、理智(SAN)与暗账/承负
 *   4. onTickEnvironment        —— 延迟副作用推进 + 感知/理智压制带宽计算
 *   5. getSelectableTargets     —— 可锁定目标过滤（低感知遮蔽钩子）
 *   6. onWindupInterrupted      —— 抬手读条被打断时的惩罚结算规则
 *   7. resolveRunEndCarryOver   —— 战败回溯清零 / 安全撤离带出 / 保险箱保护
 *   8. checkStockLimit          —— 局内/局外有限存量控制预留接口
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpCore = root.MvpCore || {};
  root.MvpCore.createDefaultHooks = api.createDefaultHooks;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const ORTHO_DIRS = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];

  function createDefaultHooks(overrides) {
    const base = {
      /**
       * 1. 背包 4 邻接联动评估钩子
       * 支持任意携带 def.synergy 字段的物品向相邻目标提供加成，输出逐物品聚合与连线列表。
       */
      evaluateAdjacencySynergy(backpack, itemsById) {
        const cellMap = backpack.getCellMap();
        const byTargetUid = {};
        const links = [];

        const ensureBonus = (uid) => {
          if (!byTargetUid[uid]) {
            byTargetUid[uid] = {
              damageFlat: 0,
              critBonus: 0,
              windupReducePct: 0,
              recoveryReducePct: 0,
              durabilitySaveChance: 0,
              saveChargeEveryN: 0,
              shieldBonus: 0,
              healBonusPct: 0,
              sources: [],
            };
          }
          return byTargetUid[uid];
        };

        for (const src of backpack.entries) {
          const srcDef = itemsById[src.itemId];
          if (!srcDef || !srcDef.synergy) continue;
          // 已损坏的武器不提供邻接联动
          if (src.broken) continue;

          const syn = srcDef.synergy;
          const srcCells = backpack.getEntryCells(src);
          const touchedUids = new Set();

          for (const c of srcCells) {
            for (const d of ORTHO_DIRS) {
              const neighbor = cellMap.get(`${c.x + d.dx},${c.y + d.dy}`);
              if (!neighbor || neighbor.uid === src.uid) continue;
              touchedUids.add(neighbor.uid);
            }
          }

          const srcCenter = backpack.getEntryCenter(src);
          for (const targetUid of touchedUids) {
            const target = backpack.getByUid(targetUid);
            if (!target) continue;
            const targetDef = itemsById[target.itemId];
            if (!targetDef) continue;

            // 仅对实际参与手槽/战斗/补给执行的有效目标生效（联动模块彼此不空转）
            if (targetDef.type === "module" || targetDef.type === "material" || targetDef.type === "economy") {
              continue;
            }
            if (syn.appliesToCategories && !syn.appliesToCategories.includes(targetDef.category)) {
              continue;
            }
            if (syn.appliesToRoles && !syn.appliesToRoles.includes(targetDef.role || "")) {
              continue;
            }
            if (syn.appliesToTags) {
              const tTags = targetDef.tags || [];
              if (!syn.appliesToTags.some((tg) => tTags.includes(tg))) continue;
            }

            const agg = ensureBonus(targetUid);
            if (syn.damageFlat) agg.damageFlat += syn.damageFlat;
            if (syn.critBonus) agg.critBonus += syn.critBonus;
            if (syn.windupReducePct) {
              agg.windupReducePct = Math.min(0.55, agg.windupReducePct + syn.windupReducePct);
            }
            if (syn.recoveryReducePct) {
              agg.recoveryReducePct = Math.min(0.55, agg.recoveryReducePct + syn.recoveryReducePct);
            }
            if (syn.durabilitySaveChance) {
              agg.durabilitySaveChance = Math.min(
                0.85,
                1 - (1 - agg.durabilitySaveChance) * (1 - syn.durabilitySaveChance)
              );
            }
            if (syn.saveChargeEveryN) {
              agg.saveChargeEveryN =
                agg.saveChargeEveryN > 0
                  ? Math.min(agg.saveChargeEveryN, syn.saveChargeEveryN)
                  : syn.saveChargeEveryN;
            }
            if (syn.shieldBonus) agg.shieldBonus += syn.shieldBonus;
            if (syn.healBonusPct) agg.healBonusPct += syn.healBonusPct;

            agg.sources.push({
              uid: src.uid,
              itemId: src.itemId,
              name: srcDef.name,
              label: syn.label,
            });

            links.push({
              sourceUid: src.uid,
              targetUid,
              sourceName: srcDef.name,
              targetName: targetDef.name,
              sourceCategory: srcDef.category,
              sourceCenter: srcCenter,
              targetCenter: backpack.getEntryCenter(target),
              label: syn.label,
            });
          }
        }

        return { byTargetUid, links };
      },

      /**
       * 2. 伤害结算前钩子（弱点标签 / 规则破局扩展点）
       * ctx = { sourceSide, target, weaponDef, skillDef, itemDef, baseDamage, flatBonus, multiplier, armorPen, notes }
       */
      onBeforeDamage(ctx) {
        if (ctx.sourceSide === "player" && ctx.target && ctx.target.weaknessTags && ctx.target.weaknessTags.length) {
          const srcTags =
            (ctx.weaponDef && ctx.weaponDef.tags) ||
            (ctx.itemDef && ctx.itemDef.tags) ||
            (ctx.skillDef && ctx.skillDef.tags) ||
            [];
          const matched = ctx.target.weaknessTags.find((w) => srcTags.includes(w));
          if (matched) {
            ctx.multiplier *= 1.15;
            ctx.notes.push(`命中弱点[${matched}]×1.15`);
          }
        }
        return ctx;
      },

      /**
       * 3. 技能/物品额外代价、副作用与暗账/承负钩子
       * ctx = { kind, actor, def, battle, notes }
       */
      onAfterActionCost(ctx) {
        const meta = (ctx.def && (ctx.def.sideEffectMeta || ctx.def.costMeta)) || null;
        if (!meta || !ctx.actor) return ctx;

        if (meta.sanityDelta) {
          const before = ctx.actor.sanity;
          ctx.actor.sanity = Math.max(0, Math.min(ctx.actor.maxSanity, ctx.actor.sanity + meta.sanityDelta));
          const delta = ctx.actor.sanity - before;
          if (delta !== 0) {
            ctx.notes.push(`理智${delta > 0 ? "+" : ""}${delta}`);
            if (ctx.battle && ctx.battle.bus) {
              ctx.battle.bus.emit("sanity_changed", {
                delta,
                sanity: ctx.actor.sanity,
                maxSanity: ctx.actor.maxSanity,
                source: ctx.def.name,
              });
            }
          }
        }

        if (meta.debtDelta) {
          const beforeDebt = ctx.actor.hiddenDebt || 0;
          ctx.actor.hiddenDebt = Math.max(0, beforeDebt + meta.debtDelta);
          const actual = ctx.actor.hiddenDebt - beforeDebt;
          if (actual !== 0) {
            ctx.notes.push(`暗账${actual > 0 ? "+" : ""}${actual}`);
            if (ctx.battle && ctx.battle.bus) {
              ctx.battle.bus.emit("debt_changed", {
                delta: actual,
                hiddenDebt: ctx.actor.hiddenDebt,
                source: ctx.def.name,
              });
            }
          }
        }

        if (meta.delayedStatus && ctx.battle && ctx.battle.scheduleDelayedStatus) {
          ctx.battle.scheduleDelayedStatus(
            "player",
            meta.delayedStatus.id,
            meta.delayedStatus.duration,
            meta.delayedStatus.delay || 4.0,
            ctx.def.name
          );
          ctx.notes.push(`${meta.delayedStatus.delay || 4.0}s后触发反噬`);
        }

        return ctx;
      },

      /**
       * 4. 战斗时间步环境演化钩子（感知/理智压力带宽）
       */
      onTickEnvironment(battle, dt) {
        const pCfg = battle.config && battle.config.player && battle.config.player.perception;
        if (!pCfg) return;
        if (battle.perceptionEnabled) {
          const drain = (pCfg.drainPerSecWhenEnabled || 1.2) * dt;
          battle.player.sanity = Math.max(0, battle.player.sanity - drain);
        }
        const san = battle.player.sanity;
        const nextBand =
          san <= (pCfg.blurredThreshold || 30)
            ? "blurred"
            : san <= (pCfg.narrowThreshold || 60)
              ? "narrow"
              : "clear";
        battle.player.perceptionBand = nextBand;
      },

      /**
       * 5. 可锁定目标过滤钩子（低感知可屏蔽远端/隐匿目标）
       */
      getSelectableTargets(battle) {
        return battle.enemies.filter((e) => e.alive);
      },

      /**
       * 6. 玩家读条被打断惩罚结算钩子
       */
      onWindupInterrupted(ctx) {
        const pen =
          (ctx.battle && ctx.battle.config && ctx.battle.config.combatPacing && ctx.battle.config.combatPacing.interruptPenalty) ||
          { staggerRecovery: 0.75, skillCooldownRatio: 0.4, energyRefundRatio: 0.5 };
        return {
          staggerRecovery: pen.staggerRecovery != null ? pen.staggerRecovery : 0.75,
          skillCooldownRatio: pen.skillCooldownRatio != null ? pen.skillCooldownRatio : 0.4,
          energyRefundRatio: pen.energyRefundRatio != null ? pen.energyRefundRatio : 0.5,
        };
      },

      /**
       * 7. 单局结束（战败回溯 / 安全撤离）物品清零与带出结算钩子
       * outcome: "defeat" | "extract"
       */
      resolveRunEndCarryOver(runState, outcome, itemsById, metaBonuses) {
        const bonuses = metaBonuses || {};
        const kept = [];
        const wiped = [];
        let salvagedCredits = 0;

        const all = [
          ...runState.backpack.entries.map((it) => ({ where: "backpack", item: it })),
          ...runState.stash.map((it) => ({ where: "stash", item: it })),
        ];

        if (outcome === "extract") {
          for (const rec of all) {
            const def = itemsById[rec.item.itemId];
            const policy = (def && def.carryPolicy) || "wipe_on_fail";
            if (def && def.category === "economy" && def.value) {
              salvagedCredits += def.value;
              kept.push({
                itemId: rec.item.itemId,
                name: def.name,
                reason: `安全撤离折现 +${def.value} 信用`,
                convertedToCredits: true,
              });
            } else if (policy === "keep_on_fail" || policy === "extract_only" || (def && def.tier >= 2)) {
              kept.push({
                itemId: rec.item.itemId,
                name: def ? def.name : rec.item.itemId,
                reason: "安全撤离带出",
              });
            } else {
              wiped.push({
                itemId: rec.item.itemId,
                name: def ? def.name : rec.item.itemId,
                reason: "局内常规耗材结算清空",
              });
            }
          }
          return { kept, wiped, salvagedCredits };
        }

        // defeat: 先按 carryPolicy 保留 keep_on_fail，其余按保险箱等级保护最高阶随身件
        const lockerSlots = bonuses.lockerProtectedSlots || 0;
        const defeatExtractRatio = bonuses.defeatExtractValueRatio || 0;
        const lockerCandidates = [];

        for (const rec of all) {
          const def = itemsById[rec.item.itemId];
          const policy = (def && def.carryPolicy) || "wipe_on_fail";
          if (policy === "keep_on_fail") {
            kept.push({
              itemId: rec.item.itemId,
              name: def ? def.name : rec.item.itemId,
              reason: "固有保留 (keep_on_fail)",
            });
          } else if (policy === "extract_only" && def && def.category === "economy" && def.value && defeatExtractRatio > 0) {
            const val = Math.round(def.value * defeatExtractRatio);
            salvagedCredits += val;
            kept.push({
              itemId: rec.item.itemId,
              name: def.name,
              reason: `保险箱回收残值 +${val} 信用`,
              convertedToCredits: true,
            });
          } else {
            lockerCandidates.push({ rec, def, tier: (def && def.tier) || 1, value: (def && def.value) || 0 });
          }
        }

        lockerCandidates.sort((a, b) => (b.tier - a.tier) || (b.value - a.value));
        let protectedUsed = 0;
        for (const cand of lockerCandidates) {
          if (protectedUsed < lockerSlots) {
            protectedUsed++;
            kept.push({
              itemId: cand.rec.item.itemId,
              name: cand.def ? cand.def.name : cand.rec.item.itemId,
              reason: `保险箱保护 (${protectedUsed}/${lockerSlots})`,
            });
          } else {
            wiped.push({
              itemId: cand.rec.item.itemId,
              name: cand.def ? cand.def.name : cand.rec.item.itemId,
              reason: "战败回溯清零",
            });
          }
        }

        return { kept, wiped, salvagedCredits };
      },

      /**
       * 8. 有限存量控制钩子（预留给稀缺物资上限控制）
       */
      checkStockLimit(/* runState, itemDef */) {
        return { ok: true };
      },
    };

    return Object.assign({}, base, overrides || {});
  }

  return { createDefaultHooks };
});
