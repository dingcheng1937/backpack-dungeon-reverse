/* ============================================================
 * mvp_prototype/core/rules_hooks.js —— 轻量规则扩展钩子（面向《潜渊暗界》）
 *
 * 设计目的：
 *   MVP 阶段不写死复杂的剧情/感知/污染规则，但将“最容易在后续被替换为独立规则”的
 *   5 个切入点统一抽象为可选钩子，方便未来无缝演进为《潜渊暗界》：
 *     1. evaluateAdjacencySynergy  —— 背包邻接联动（可替换为污染/锚点/三类物资共振）
 *     2. onBeforeDamage            —— 伤害前修正（可替换为弱点条件/规则破局判定）
 *     3. onAfterActionCost         —— 技能/道具额外代价（可替换为理智/噪声/暴露代价）
 *     4. onTickEnvironment         —— 战斗环境演化（可替换为感知压制/理智衰减）
 *     5. getSelectableTargets      —— 可锁定目标过滤（可替换为低感知遮蔽目标）
 *     6. resolveRunEndCarryOver    —— 战败/撤离结算（可替换为回溯清零与带出白名单）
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
       * 1. 背包邻接联动评估钩子
       * 扫描所有 type==="module" 物品的 4 邻接格，对命中目标聚合加成并输出连线信息。
       */
      evaluateAdjacencySynergy(backpack, itemsById) {
        const cellMap = backpack.getCellMap();
        const byTargetUid = {};
        const links = [];

        const ensureBonus = (uid) => {
          if (!byTargetUid[uid]) {
            byTargetUid[uid] = {
              damageFlat: 0,
              speedBonusPct: 0,
              durabilitySaveChance: 0,
              saveChargeEveryN: 0,
              shieldBonus: 0,
              sources: [],
            };
          }
          return byTargetUid[uid];
        };

        for (const mod of backpack.entries) {
          const modDef = itemsById[mod.itemId];
          if (!modDef || modDef.type !== "module" || !modDef.synergy) continue;
          const syn = modDef.synergy;
          const modCells = backpack.getEntryCells(mod);
          const touchedUids = new Set();

          for (const c of modCells) {
            for (const d of ORTHO_DIRS) {
              const neighbor = cellMap.get(`${c.x + d.dx},${c.y + d.dy}`);
              if (!neighbor || neighbor.uid === mod.uid) continue;
              touchedUids.add(neighbor.uid);
            }
          }

          const modCenter = backpack.getEntryCenter(mod);
          for (const targetUid of touchedUids) {
            const target = backpack.getByUid(targetUid);
            if (!target) continue;
            const targetDef = itemsById[target.itemId];
            if (!targetDef || targetDef.type !== "weapon") continue;
            if (syn.appliesToRoles && !syn.appliesToRoles.includes(targetDef.role || "attack")) {
              continue;
            }
            const agg = ensureBonus(targetUid);
            if (syn.damageFlat) agg.damageFlat += syn.damageFlat;
            if (syn.speedBonusPct) agg.speedBonusPct += syn.speedBonusPct;
            if (syn.durabilitySaveChance) {
              // 多件独立免损按概率叠加，上限 0.85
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
            agg.sources.push({ uid: mod.uid, itemId: mod.itemId, name: modDef.name, label: syn.label });

            links.push({
              sourceUid: mod.uid,
              targetUid,
              sourceName: modDef.name,
              targetName: targetDef.name,
              sourceCenter: modCenter,
              targetCenter: backpack.getEntryCenter(target),
              label: syn.label,
            });
          }
        }

        return { byTargetUid, links };
      },

      /**
       * 2. 伤害结算前钩子
       * ctx = { sourceSide, target, weaponDef, skillDef, baseDamage, flatBonus, multiplier, armorPen, notes }
       * 未来接入《潜渊暗界》规则破局：例如目标未满足弱点状态时 multiplier *= 0.2 并写入 notes。
       */
      onBeforeDamage(ctx) {
        return ctx;
      },

      /**
       * 3. 技能/道具额外代价钩子
       * ctx = { kind: "skill" | "consumable" | "attack", actor, def, battle, notes }
       * 未来可在此扣减理智、照明或触发环境警觉值。
       */
      onAfterActionCost(ctx) {
        return ctx;
      },

      /**
       * 4. 战斗时间步环境钩子
       * 未来可在此推进感知压制、黑暗侵蚀或理智阈值判定。
       */
      onTickEnvironment(/* battle, dt */) {},

      /**
       * 5. 可选目标过滤钩子
       * 默认返回全部存活敌人；未来低感知时可过滤不可见目标。
       */
      getSelectableTargets(battle) {
        return battle.enemies.filter((e) => e.alive);
      },

      /**
       * 6. 单局结束物品清零/带出结算钩子
       * outcome: "defeat" | "extract"
       * 默认战败时：carryPolicy === "keep_on_fail" 的物品保留入暂存区，其余按设定清零。
       */
      resolveRunEndCarryOver(runState, outcome, itemsById) {
        const kept = [];
        const wiped = [];
        if (outcome !== "defeat") return { kept, wiped };

        const all = [
          ...runState.backpack.entries.map((it) => ({ where: "backpack", item: it })),
          ...runState.stash.map((it) => ({ where: "stash", item: it })),
        ];

        for (const record of all) {
          const def = itemsById[record.item.itemId];
          const policy = (def && def.carryPolicy) || "wipe_on_fail";
          if (policy === "keep_on_fail") {
            kept.push({ itemId: record.item.itemId, name: def ? def.name : record.item.itemId });
          } else {
            wiped.push({ itemId: record.item.itemId, name: def ? def.name : record.item.itemId });
          }
        }
        return { kept, wiped };
      },
    };

    return Object.assign({}, base, overrides || {});
  }

  return { createDefaultHooks };
});
