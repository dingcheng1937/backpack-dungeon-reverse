/* ============================================================
 * mvp_prototype/core/rules_hooks.js —— MVP 核心规则钩子（零冗余、高内聚）
 *
 * 收口 5 项真实运行中的核心规则：
 *   1. evaluateAdjacencySynergy —— 背包 4 邻接联动评估
 *   2. onBeforeDamage           —— 目标弱点标签倍率判定
 *   3. getSelectableTargets     —— 可锁定敌方目标列表
 *   4. onWindupInterrupted      —— 玩家读条被打断惩罚结算
 *   5. resolveExpeditionEnd     —— 安全回城入库 vs 战败清空风险区（仓库永远安全）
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
       * 1. 背包 4 邻接联动评估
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

            if (targetDef.type === "module" || targetDef.type === "material") continue;
            if (syn.appliesToCategories && !syn.appliesToCategories.includes(targetDef.category)) continue;
            if (syn.appliesToRoles && !syn.appliesToRoles.includes(targetDef.role || "")) continue;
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
       * 2. 伤害结算前钩子（弱点标签 ×1.15）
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
       * 3. 可锁定目标过滤
       */
      getSelectableTargets(battle) {
        return battle.enemies.filter((e) => e.alive);
      },

      /**
       * 4. 玩家读条被打断惩罚结算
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
       * 5. 出征结算（严格区分：据点安全区 vs 出征风险区）
       * outcome: "return_town" | "defeat"
       *
       * - return_town：把本次出征的 expeditionBag + pendingLoot 全部安全入库，
       *   并把 expeditionCredits 正式入账；不重复折现背包/仓库已有物品（杜绝刷钱）。
       * - defeat：仅清空出征风险区（随身背包 + expeditionBag + pendingLoot + expeditionCredits），
       *   据点仓库 stash / 已入账 credits / 永久 facilities 100% 保留。
       */
      resolveExpeditionEnd(runState, outcome, itemsById) {
        const toSummary = (item, source) => {
          const def = itemsById[item.itemId];
          return {
            uid: item.uid,
            itemId: item.itemId,
            name: def ? def.name : item.itemId,
            source,
          };
        };

        const bagItems = (runState.expeditionBag || []).map((it) => toSummary(it, "expedition_bag"));
        const pendingItems = (runState.pendingLoot || []).map((it) => toSummary(it, "pending_loot"));
        const backpackItems = (runState.backpack ? runState.backpack.entries : []).map((it) => toSummary(it, "backpack"));
        const pendingCredits = Math.max(0, runState.expeditionCredits || 0);

        if (outcome === "return_town") {
          return {
            depositedItems: [...bagItems, ...pendingItems],
            depositedCredits: pendingCredits,
            keptEquipped: backpackItems,
            lostItems: [],
            lostCredits: 0,
          };
        }

        // defeat: 风险区全损，据点安全仓库不动
        return {
          depositedItems: [],
          depositedCredits: 0,
          keptEquipped: [],
          lostItems: [...backpackItems, ...bagItems, ...pendingItems],
          lostCredits: pendingCredits,
        };
      },
    };

    return Object.assign({}, base, overrides || {});
  }

  return { createDefaultHooks };
});
