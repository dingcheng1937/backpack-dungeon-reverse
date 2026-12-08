/* ============================================================
 * original_restore/core/event_and_rest.js —— 休整三选一与数据驱动事件执行器（零 DOM）
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      RNGKit: require("../../portable_kit/lib/rng.js"),
    };
  } else {
    deps = {
      RNGKit: root.RNGKit,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalCore = root.OriginalCore || {};
  root.OriginalCore.EventAndRest = api;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { RNGKit } = deps;

  function getRestOptions(restCfg, playerMaxHp) {
    const cfg = restCfg || { healPercent: 0.25, healMinFlat: 20, exerciseMaxStamina: 5, meditateMaxHp: 10 };
    const healAmt = Math.max(cfg.healMinFlat || 20, Math.round((playerMaxHp || 100) * (cfg.healPercent || 0.25)));
    return [
      { id: "rest_heal", name: "休息回血", desc: `恢复 ${healAmt} 点生命值`, amount: healAmt },
      { id: "rest_exercise", name: "锻炼体能", desc: `最大耐力永久 +${cfg.exerciseMaxStamina || 5}`, amount: cfg.exerciseMaxStamina || 5 },
      { id: "rest_meditate", name: "冥想固本", desc: `最大生命上限永久 +${cfg.meditateMaxHp || 10} 并回复等量生命`, amount: cfg.meditateMaxHp || 10 },
    ];
  }

  function applyRestChoice(choiceId, run) {
    const opts = getRestOptions(run.restConfig, run.playerMaxHp);
    const chosen = opts.find((o) => o.id === choiceId);
    if (!chosen) return { ok: false, reason: "未知休整选项" };

    if (choiceId === "rest_heal") {
      const before = run.playerHp;
      run.playerHp = Math.min(run.playerMaxHp, run.playerHp + chosen.amount);
      return { ok: true, choice: chosen, detail: `恢复 ${run.playerHp - before} HP` };
    }
    if (choiceId === "rest_exercise") {
      run.maxStamina += chosen.amount;
      return { ok: true, choice: chosen, detail: `最大耐力 +${chosen.amount}（现 ${run.maxStamina}）` };
    }
    if (choiceId === "rest_meditate") {
      run.playerMaxHp += chosen.amount;
      run.playerHp = Math.min(run.playerMaxHp, run.playerHp + chosen.amount);
      return { ok: true, choice: chosen, detail: `最大生命 +${chosen.amount}（现 ${run.playerHp}/${run.playerMaxHp}）` };
    }
    return { ok: false, reason: "不支持的休整类型" };
  }

  function pickEventForFloor(eventsList, seed, floor, seenEventIds) {
    const rng = new RNGKit.RNG(seed).fork(`event::f${floor}`);
    const eligible = (eventsList || []).filter(
      (ev) => (!ev.floors || ev.floors.includes(floor)) && !seenEventIds.has(ev.id)
    );
    const pool = eligible.length ? eligible : (eventsList || []).filter((ev) => !ev.floors || ev.floors.includes(floor));
    if (!pool.length) return null;
    return pool[Math.floor(rng.next() * pool.length)];
  }

  function resolveEventOption(eventDef, optionId, run) {
    if (!eventDef) return { ok: false, reason: "当前没有活跃事件" };
    const opt = (eventDef.options || []).find((o) => o.id === optionId);
    if (!opt) return { ok: false, reason: "无效事件选项" };

    // 1) 校验消耗
    if (opt.cost) {
      if (opt.cost.gold && run.gold < opt.cost.gold) {
        return { ok: false, reason: `金币不足（需要 ${opt.cost.gold}G，当前 ${run.gold}G）` };
      }
      if (opt.cost.hp && run.playerHp <= opt.cost.hp) {
        return { ok: false, reason: `生命不足（需 > ${opt.cost.hp} HP，防止自杀）` };
      }
    }

    // 2) 扣除消耗
    const logs = [];
    if (opt.cost) {
      if (opt.cost.gold) {
        run.gold -= opt.cost.gold;
        logs.push(`花费 ${opt.cost.gold} 金币`);
      }
      if (opt.cost.hp) {
        run.playerHp = Math.max(1, run.playerHp - opt.cost.hp);
        logs.push(`献祭 ${opt.cost.hp} 生命`);
      }
    }

    // 3) 结算效果
    const rng = new RNGKit.RNG(run.seed).fork(`event_opt::f${run.floor}::${eventDef.id}::${optionId}`);
    for (const eff of opt.effects || []) {
      if (eff.type === "gain_gold") {
        run.gold += eff.amount || 0;
        logs.push(`获得 +${eff.amount} 金币`);
      } else if (eff.type === "heal_hp") {
        const before = run.playerHp;
        run.playerHp = Math.min(run.playerMaxHp, run.playerHp + (eff.amount || 0));
        logs.push(`恢复 ${run.playerHp - before} HP`);
      } else if (eff.type === "gain_max_stamina") {
        run.maxStamina += eff.amount || 0;
        logs.push(`最大耐力 +${eff.amount}`);
      } else if (eff.type === "grant_random_item") {
        const blockedRelics = run.shopEngine.getBlockedRelicIds(run.board.containers.relics);
        const candidates = Object.values(run.itemsById).filter((d) => {
          if (!run.shopEngine.isEligibleForShop(d, run.character, blockedRelics)) return false;
          if (eff.itemTypes && !eff.itemTypes.includes(d.type)) return false;
          if (eff.rarities && !eff.rarities.includes(d.rarity || "common")) return false;
          return true;
        });
        const fallback = candidates.length
          ? candidates
          : Object.values(run.itemsById).filter((d) => run.shopEngine.isEligibleForShop(d, run.character, blockedRelics));
        if (fallback.length) {
          const picked = fallback[Math.floor(rng.next() * fallback.length)];
          run.board.addAcquiredItem(picked.id, "temporary");
          logs.push(`获得【${picked.name}】（已放入临时区/遗物栏）`);
        }
      }
    }

    return { ok: true, option: opt, logs };
  }

  return {
    getRestOptions,
    applyRestChoice,
    pickEventForFloor,
    resolveEventOption,
  };
});
