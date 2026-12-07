/* ============================================================
 * mvp_prototype/ui/app.js —— 主控胶水层（连接无头核心与双 Canvas/DOM）
 * ============================================================ */
(function (root) {
  "use strict";

  const { CONFIG, ITEMS_BY_ID, RECIPES, SKILLS, SKILLS_BY_ID, ENEMIES, ENCOUNTERS, ENCOUNTER_SCALING } =
    root.MvpData;
  const { GameController } = root.MvpCore;
  const { BackpackCanvas, BattleCanvas } = root.MvpUI;

  const controller = new GameController({
    config: CONFIG,
    itemsById: ITEMS_BY_ID,
    recipes: RECIPES,
    skillsList: SKILLS,
    skillsById: SKILLS_BY_ID,
    enemiesById: ENEMIES,
    encounters: ENCOUNTERS,
    encounterScaling: ENCOUNTER_SCALING,
  });

  // 暴露便于控制台/自动化调试读取只读实例
  root.__MVP_CONTROLLER__ = controller;

  const el = {
    phaseBadge: document.getElementById("phaseBadge"),
    waveBadge: document.getElementById("waveBadge"),
    hpBadge: document.getElementById("hpBadge"),
    weaponBadge: document.getElementById("weaponBadge"),
    metaBadge: document.getElementById("metaBadge"),
    btnStartBattle: document.getElementById("btnStartBattle"),
    btnSpeed: document.getElementById("btnSpeed"),
    btnPause: document.getElementById("btnPause"),
    btnToggleDebug: document.getElementById("btnToggleDebug"),
    btnRestartRun: document.getElementById("btnRestartRun"),
    battleCanvas: document.getElementById("battleCanvas"),
    backpackCanvas: document.getElementById("backpackCanvas"),
    skillsBar: document.getElementById("skillsBar"),
    energyText: document.getElementById("energyText"),
    quickConsumables: document.getElementById("quickConsumables"),
    toastBar: document.getElementById("toastBar"),
    inspectorBox: document.getElementById("inspectorBox"),
    btnRotate: document.getElementById("btnRotate"),
    btnToStash: document.getElementById("btnToStash"),
    btnUsePrep: document.getElementById("btnUsePrep"),
    stashCount: document.getElementById("stashCount"),
    stashList: document.getElementById("stashList"),
    recipeList: document.getElementById("recipeList"),
    combatLog: document.getElementById("combatLog"),
    btnClearLog: document.getElementById("btnClearLog"),
    debugDrawer: document.getElementById("debugDrawer"),
    btnDbgMaterials: document.getElementById("btnDbgMaterials"),
    btnDbgTactical: document.getElementById("btnDbgTactical"),
    btnDbgRepair: document.getElementById("btnDbgRepair"),
    btnDbgResetBattle: document.getElementById("btnDbgResetBattle"),
    selDbgEncounter: document.getElementById("selDbgEncounter"),
    rewardModal: document.getElementById("rewardModal"),
    rewardTitle: document.getElementById("rewardTitle"),
    rewardSubtitle: document.getElementById("rewardSubtitle"),
    rewardLootGrid: document.getElementById("rewardLootGrid"),
    btnClaimToStash: document.getElementById("btnClaimToStash"),
    btnClaimAutoFit: document.getElementById("btnClaimAutoFit"),
    defeatModal: document.getElementById("defeatModal"),
    defeatStatsGrid: document.getElementById("defeatStatsGrid"),
    defeatCarryBox: document.getElementById("defeatCarryBox"),
    btnDefeatResetBattle: document.getElementById("btnDefeatResetBattle"),
    btnDefeatRestart: document.getElementById("btnDefeatRestart"),
  };

  let battleSpeed = 1;
  let paused = false;
  let inspectedItem = null;
  let lastDomSync = 0;

  function setToast(msg, level) {
    el.toastBar.textContent = msg;
    el.toastBar.className = "toast" + (level ? " " + level : "");
  }

  function appendLog(text, cls) {
    const line = document.createElement("div");
    line.className = "log-line " + (cls || "sys");
    const t = controller.battle ? `[${controller.battle.elapsed.toFixed(1)}s] ` : "[整备] ";
    line.textContent = t + text;
    el.combatLog.appendChild(line);
    while (el.combatLog.childElementCount > 140) {
      el.combatLog.removeChild(el.combatLog.firstChild);
    }
    el.combatLog.scrollTop = el.combatLog.scrollHeight;
  }

  const backpackView = new BackpackCanvas(el.backpackCanvas, {
    controller,
    itemsById: ITEMS_BY_ID,
    onToast: setToast,
    onInspect: (item) => {
      inspectedItem = item;
      renderInspector();
    },
    onChange: () => syncDom(true),
  });

  const battleView = new BattleCanvas(el.battleCanvas, {
    controller,
    config: CONFIG,
    onTargetSelect: (_uid, name) => {
      setToast(`已切换锁定目标：${name}`, "info");
      syncDom(true);
    },
  });

  // ==================== 订阅内核事件 → 数值验证日志 ====================
  controller.bus.on("run_started", ({ payload }) => {
    appendLog(
      `=== 第 ${payload.runNumber} 局开始（Seed: ${payload.seed}${payload.carriedCount ? `，保留物品 ${payload.carriedCount} 件` : ""}）===`,
      "ok"
    );
  });

  controller.bus.on("item_crafted", ({ payload }) => {
    const durInfo =
      payload.maxDurability != null
        ? ` [耐久 ${payload.durability}/${payload.maxDurability}, 次数 ${payload.charges}/${payload.maxCharges}]`
        : payload.maxCharges != null
          ? ` [次数 ${payload.charges}/${payload.maxCharges}]`
          : "";
    appendLog(
      `[合成] 成功制作【${payload.productName}】${durInfo} → ${payload.placedIn === "backpack" ? "已自动放入背包" : "放入暂存区"}`,
      "ok"
    );
  });

  controller.bus.on("battle_start", ({ payload }) => {
    const names = payload.enemies.map((e) => `${e.name}(${e.maxHp})`).join(" + ");
    appendLog(`--- 进入战斗：${payload.encounterName} [${names}] ---`, "ok");
  });

  controller.bus.on("damage", ({ payload }) => {
    appendLog(
      `[伤害] ${payload.sourceName} → ${payload.targetName}: ${payload.breakdown}`,
      payload.crit ? "crit" : payload.targetUid === "player" ? "err" : "dmg"
    );
  });

  controller.bus.on("weapon_wear", ({ payload }) => {
    const saveTag = [
      payload.durabilitySaved ? "护垫免损" : "",
      payload.chargeSaved ? "线圈省弹" : "",
    ]
      .filter(Boolean)
      .join("/");
    appendLog(
      `[损耗] ${payload.name} D:${payload.durability}/${payload.maxDurability} C:${payload.charges}/${payload.maxCharges}${saveTag ? ` (${saveTag})` : ""}`,
      "wear"
    );
  });

  controller.bus.on("weapon_broken", ({ payload }) => {
    appendLog(`[损坏] 【${payload.name}】${payload.reason}！`, "err");
  });

  controller.bus.on("fallback_mode", ({ payload }) => {
    appendLog(`[兜底] ${payload.reason}`, "warn");
    setToast(payload.reason, "warn");
  });

  controller.bus.on("skill_cast", ({ payload }) => {
    appendLog(
      `[技能] 释放【${payload.name}】→ ${payload.targetName}（${payload.notes.join("，")}）${payload.costNote ? " | " + payload.costNote : ""}`,
      "ok"
    );
  });

  controller.bus.on("item_used", ({ payload }) => {
    appendLog(
      `[物品] 使用【${payload.name}】：${payload.notes.join("，")}（余 ${payload.remainingCharges} 次${payload.depleted ? "，已耗尽移除" : ""}）`,
      "ok"
    );
  });

  controller.bus.on("enemy_charge_start", ({ payload }) => {
    appendLog(`[预警] ${payload.name} 开始蓄力【${payload.intentLabel}】(${payload.damage} 伤，${payload.duration}s，可打断！)`, "warn");
  });

  controller.bus.on("enemy_interrupted", ({ payload }) => {
    appendLog(`[打断] ${payload.sourceName} 打断了 ${payload.name} 的蓄力，使其眩晕 ${payload.stunDuration}s！`, "ok");
  });

  controller.bus.on("enemy_defeated", ({ payload }) => {
    appendLog(`[击破] 击败 ${payload.name}！`, "ok");
  });

  controller.bus.on("battle_end", ({ payload }) => {
    appendLog(
      `=== 战斗结束：${payload.outcome === "victory" ? "胜利" : "战败"}（用时 ${payload.elapsed.toFixed(1)}s，总伤 ${payload.metrics.totalDamageDealt}）===`,
      payload.outcome === "victory" ? "ok" : "err"
    );
  });

  controller.bus.on("reward_ready", ({ payload }) => {
    const names = payload.loot.map((l) => l.name).join("、");
    appendLog(`[结算] 第 ${payload.waveCleared} 波胜利！战间回血 +${payload.healBetweenWaves}，掉落：${names}`, "ok");
    syncDom(true);
  });

  controller.bus.on("run_defeat", ({ payload }) => {
    appendLog(
      `[结算] 探索失败（止步第 ${payload.waveReached} 波）：清零 ${payload.wiped.length} 件，保留 ${payload.kept.length} 件`,
      "err"
    );
    syncDom(true);
  });

  controller.bus.on("debug_action", ({ payload }) => {
    appendLog(`[调试] 执行 ${payload.action} ${JSON.stringify(payload)}`, "sys");
  });

  // ==================== DOM 面板渲染 ====================
  function renderInspector() {
    const state = controller.getState();
    const item = inspectedItem;
    if (!item) {
      el.inspectorBox.innerHTML =
        '<div class="ins-desc">点击背包或暂存区物品查看详细属性、耐久/次数与 4 邻接联动加成。</div>';
      el.btnUsePrep.style.display = "none";
      return;
    }

    // 确认该实例仍在背包或暂存区
    const live =
      controller.backpack.getByUid(item.uid) ||
      controller.stash.find((s) => s.uid === item.uid);
    if (!live) {
      inspectedItem = null;
      renderInspector();
      return;
    }

    const def = ITEMS_BY_ID[live.itemId];
    const inBp = Boolean(controller.backpack.getByUid(live.uid));
    const syn = inBp ? state.synergy.byTargetUid[live.uid] : null;
    const typeLabel =
      def.type === "material"
        ? "零件/材料"
        : def.type === "weapon"
          ? def.role === "defense"
            ? "防身护盾"
            : "拼装武器"
          : def.type === "consumable"
            ? "消耗品/药剂"
            : "功能联动件";

    const statParts = [];
    if (live.maxDurability != null) statParts.push(`耐久 ${live.durability}/${live.maxDurability}`);
    if (live.maxCharges != null) statParts.push(`次数 ${live.charges}/${live.maxCharges}`);
    if (def.combat) {
      statParts.push(`攻击 ${def.combat.damage}`);
      statParts.push(`间隔 ${def.combat.attackInterval}s`);
      if (def.combat.critChance) statParts.push(`暴击 ${Math.round(def.combat.critChance * 100)}%`);
    }
    if (live.broken) statParts.push("⚠ 已损坏");

    let synHtml = "";
    if (syn && syn.sources.length) {
      const labels = syn.sources.map((s) => `${s.name}(${s.label})`).join("；");
      synHtml = `<div style="color:#e879f9;font-size:11.5px;margin-top:3px">邻接联动生效：${labels}</div>`;
    }

    el.inspectorBox.innerHTML = `
      <div class="ins-head">
        <strong>${def.icon} ${def.name} <span class="hint">[${typeLabel}]</span></strong>
        <span style="color:#fde68a;font-size:11.5px">${statParts.join(" · ")}</span>
      </div>
      <div class="ins-desc">${def.desc}</div>
      ${synHtml}
    `;

    const canUsePrep =
      state.phase === "prep" && inBp && live.type === "consumable" && def.usableInPrep;
    el.btnUsePrep.style.display = canUsePrep ? "inline-block" : "none";
  }

  function renderSkills(state) {
    const battle = state.battle;
    const skills = battle
      ? battle.skills
      : SKILLS.map((s) => ({
          id: s.id,
          hotkey: s.hotkey,
          name: s.name,
          icon: s.icon,
          color: s.color,
          cooldown: s.cooldown,
          remainingCd: 0,
          energyCost: s.energyCost,
          canCast: false,
          desc: s.desc,
        }));

    el.energyText.textContent = battle
      ? `能量 ${battle.player.energy.toFixed(1)} / ${battle.player.maxEnergy}`
      : `能量 ${CONFIG.player.startEnergy} / ${CONFIG.player.maxEnergy}`;

    el.skillsBar.innerHTML = "";
    for (const sk of skills) {
      const btn = document.createElement("button");
      btn.className = "skill-btn";
      btn.disabled = !sk.canCast;
      btn.title = sk.desc;
      btn.style.borderColor = sk.canCast ? sk.color : "";

      const cdPct = sk.cooldown > 0 ? Math.min(100, (sk.remainingCd / sk.cooldown) * 100) : 0;
      btn.innerHTML = `
        <div class="skill-top">
          <span>${sk.icon} ${sk.name}</span>
          <span style="color:#94a3b8">[${sk.hotkey}]</span>
        </div>
        <div class="skill-meta">${
          sk.remainingCd > 0.05
            ? `冷却 ${sk.remainingCd.toFixed(1)}s`
            : `耗能 ${sk.energyCost} · CD ${sk.cooldown}s`
        }</div>
        <div class="cd-overlay" style="width:${cdPct}%"></div>
      `;
      btn.addEventListener("click", () => {
        if (!controller.battle) return;
        const res = controller.battle.castSkill(sk.id);
        if (!res.ok) setToast(res.reason, "warn");
        else setToast(`释放【${sk.name}】：${res.notes.join("，")}`, "ok");
        syncDom(true);
      });
      el.skillsBar.appendChild(btn);
    }
  }

  function renderQuickConsumables(state) {
    const list = state.backpackEntries.filter((e) => e.type === "consumable");
    el.quickConsumables.innerHTML = "";
    if (!list.length) {
      el.quickConsumables.innerHTML = '<span class="hint">背包内暂无消耗品（可在右侧合成或从暂存区放入）</span>';
      return;
    }
    for (const item of list) {
      const def = ITEMS_BY_ID[item.itemId];
      const canUse =
        (state.phase === "battle" && def.usableInBattle) ||
        (state.phase === "prep" && def.usableInPrep);
      const btn = document.createElement("button");
      btn.className = "quick-item-btn";
      btn.disabled = !canUse;
      btn.title = def.desc;
      btn.textContent = `${def.icon} ${def.short} (×${item.charges})`;
      btn.addEventListener("click", () => {
        if (controller.phase === "battle" && controller.battle) {
          const res = controller.battle.useConsumable(item.uid);
          setToast(res.ok ? `已使用【${def.name}】：${res.notes.join("，")}` : res.reason, res.ok ? "ok" : "warn");
        } else if (controller.phase === "prep") {
          const res = controller.useConsumableInPrep(item.uid);
          setToast(res.ok ? `已使用【${def.name}】：${res.notes.join("，")}` : res.reason, res.ok ? "ok" : "warn");
        }
        syncDom(true);
      });
      el.quickConsumables.appendChild(btn);
    }
  }

  function renderStash(state) {
    el.stashCount.textContent = `(${state.stash.length})`;
    el.stashList.innerHTML = "";
    if (!state.stash.length) {
      el.stashList.innerHTML = '<span class="hint">暂存区为空。战斗胜利战利品或拖出背包的物品会暂存于此。</span>';
      return;
    }
    for (const item of state.stash) {
      const def = ITEMS_BY_ID[item.itemId];
      const isPicked = backpackView.drag && backpackView.drag.source === "stash" && backpackView.drag.uid === item.uid;
      const chip = document.createElement("div");
      chip.className = "stash-chip" + (isPicked ? " picked" : "");
      chip.title = def.desc;

      const labelBtn = document.createElement("button");
      labelBtn.className = "mini-btn";
      labelBtn.style.borderColor = def.color;
      const sub =
        item.maxDurability != null
          ? ` D${item.durability}/${item.maxDurability} C${item.charges}`
          : item.maxCharges != null
            ? ` ×${item.charges}`
            : "";
      labelBtn.textContent = `${def.icon} ${def.name}${sub}`;
      labelBtn.disabled = state.phase !== "prep";
      labelBtn.addEventListener("click", () => {
        backpackView.startExternalPick(item);
        renderStash(controller.getState());
      });

      const autoBtn = document.createElement("button");
      autoBtn.className = "mini-btn ok";
      autoBtn.textContent = "+入包";
      autoBtn.disabled = state.phase !== "prep";
      autoBtn.addEventListener("click", () => {
        const res = controller.autoPlaceFromStash(item.uid);
        if (!res.ok) setToast(res.reason, "err");
        else setToast(`已自动放入背包：【${def.name}】`, "ok");
        syncDom(true);
      });

      chip.appendChild(labelBtn);
      chip.appendChild(autoBtn);
      el.stashList.appendChild(chip);
    }
  }

  function renderRecipes(state) {
    el.recipeList.innerHTML = "";
    for (const entry of state.recipes) {
      const { recipe, resultDef, canCraft, ingredientStatus } = entry;
      const card = document.createElement("div");
      card.className = "recipe-card" + (canCraft ? " ready" : "");

      const statsText =
        resultDef.maxDurability != null
          ? `耐久 ${resultDef.maxDurability} · 次数 ${resultDef.maxCharges}`
          : resultDef.maxCharges != null
            ? `次数 ${resultDef.maxCharges}`
            : "";

      const ingsHtml = ingredientStatus
        .map(
          (i) =>
            `<span class="ing-tag ${i.enough ? "ok" : ""}">${i.name} ${i.have}/${i.need}</span>`
        )
        .join("");

      const info = document.createElement("div");
      info.innerHTML = `
        <div class="recipe-name">${resultDef.icon} ${recipe.name} <span class="hint">${statsText}</span></div>
        <div class="recipe-ings">${ingsHtml}</div>
      `;

      const btn = document.createElement("button");
      btn.textContent = "合成";
      btn.className = canCraft ? "ok" : "";
      btn.disabled = !canCraft || state.phase !== "prep";
      btn.addEventListener("click", () => {
        const res = controller.craft(recipe.id);
        if (!res.ok) {
          setToast(res.reason, "err");
        } else if (res.spaceWarning) {
          setToast(res.spaceWarning, "warn");
        } else {
          setToast(`合成成功：【${res.resultDef.name}】已自动放入背包！`, "ok");
        }
        syncDom(true);
      });

      card.appendChild(info);
      card.appendChild(btn);
      el.recipeList.appendChild(card);
    }
  }

  function renderModals(state) {
    // 胜利战利品弹窗
    if (state.phase === "reward") {
      el.rewardModal.classList.remove("hidden");
      el.rewardTitle.textContent = `第 ${state.wave} 波战斗胜利！`;
      const heal = CONFIG.reward.healBetweenWaves || 0;
      el.rewardSubtitle.textContent = `战间回复 +${heal} HP（当前 ${state.playerHp}/${state.playerMaxHp}）。领取战利品后进入下一轮整备：`;
      el.rewardLootGrid.innerHTML = "";
      for (const item of state.pendingLoot) {
        const def = ITEMS_BY_ID[item.itemId];
        const box = document.createElement("div");
        box.className = "loot-item";
        box.innerHTML = `
          <div style="font-size:22px">${def.icon}</div>
          <div style="font-weight:700;margin:3px 0">${def.name}</div>
          <div class="hint">${def.desc}</div>
        `;
        el.rewardLootGrid.appendChild(box);
      }
    } else {
      el.rewardModal.classList.add("hidden");
    }

    // 战败结算弹窗
    if (state.phase === "defeat" && state.lastRunSummary) {
      const s = state.lastRunSummary;
      const rs = s.runStats;
      const ms = state.metaStats;
      el.defeatModal.classList.remove("hidden");
      el.defeatStatsGrid.innerHTML = `
        <div class="stat-box">止步波次：<strong>第 ${s.waveReached} 波</strong></div>
        <div class="stat-box">本局总伤害：<strong>${rs.damageDealt}</strong></div>
        <div class="stat-box">拼装合成次数：<strong>${rs.craftsDone}</strong></div>
        <div class="stat-box">损坏武器 / 打断：<strong>${rs.weaponsBroken} / ${rs.interrupts}</strong></div>
        <div class="stat-box">跨局累计胜场：<strong>${ms.totalWins}</strong></div>
        <div class="stat-box">历史最高波次：<strong>第 ${ms.bestWaveCleared} 波</strong></div>
      `;
      const keptStr = s.kept.length ? s.kept.map((k) => k.name).join("、") : "无";
      el.defeatCarryBox.innerHTML = `
        <div><strong>清零物品 (${s.wiped.length} 件)：</strong>全部常规随身装备与材料已重置。</div>
        <div style="color:#c084fc;margin-top:4px"><strong>保留物品 [keep_on_fail] (${s.kept.length} 件)：</strong>${keptStr}</div>
      `;
    } else {
      el.defeatModal.classList.add("hidden");
    }
  }

  function syncDom(force) {
    const now = performance.now();
    if (!force && now - lastDomSync < 120) return;
    lastDomSync = now;

    const state = controller.getState();
    const phaseText = {
      prep: "整备阶段",
      battle: "战斗进行中",
      reward: "胜利结算",
      defeat: "战败重开",
    }[state.phase];

    el.phaseBadge.textContent = phaseText;
    el.phaseBadge.className = "pill " + (state.phase === "battle" ? "phase-battle" : "phase-prep");
    el.waveBadge.textContent = `第 ${state.wave} 波`;
    el.hpBadge.textContent = `HP ${state.playerHp}/${state.playerMaxHp}`;

    const aw = state.activeWeapon;
    el.weaponBadge.textContent = aw.isFallback
      ? `主武器：${aw.name} (兜底)`
      : `主武器：${aw.name} D${aw.durability}/${aw.maxDurability} C${aw.charges}/${aw.maxCharges}`;

    const ms = state.metaStats;
    el.metaBadge.textContent = `局数 ${ms.runsStarted} · 胜 ${ms.totalWins} · 最高第 ${ms.bestWaveCleared} 波`;

    el.btnStartBattle.disabled = state.phase !== "prep";
    el.btnPause.disabled = state.phase !== "battle";
    el.btnPause.textContent = paused ? "继续" : "暂停";
    el.btnRotate.disabled = state.phase !== "prep";
    el.btnToStash.disabled = state.phase !== "prep" || !backpackView.selectedUid;

    renderSkills(state);
    renderQuickConsumables(state);
    renderStash(state);
    renderRecipes(state);
    renderInspector();
    renderModals(state);
  }

  // ==================== 按钮与键盘事件绑定 ====================
  el.btnStartBattle.addEventListener("click", () => {
    backpackView.drag = null;
    paused = false;
    const res = controller.startBattle();
    if (!res.ok) setToast(res.reason, "err");
    else setToast("战斗开始！点击右侧敌人切换集火目标，按 Q/W/E 释放技能。", "info");
    syncDom(true);
  });

  el.btnSpeed.addEventListener("click", () => {
    battleSpeed = battleSpeed === 1 ? 2 : 1;
    el.btnSpeed.textContent = `速度 ${battleSpeed}x`;
    el.btnSpeed.classList.toggle("active-toggle", battleSpeed === 2);
  });

  el.btnPause.addEventListener("click", () => {
    if (controller.phase !== "battle") return;
    paused = !paused;
    syncDom(true);
  });

  el.btnToggleDebug.addEventListener("click", () => {
    el.debugDrawer.classList.toggle("hidden");
    el.btnToggleDebug.classList.toggle("active-toggle", !el.debugDrawer.classList.contains("hidden"));
  });

  el.btnRestartRun.addEventListener("click", () => {
    backpackView.drag = null;
    backpackView.selectedUid = null;
    inspectedItem = null;
    paused = false;
    controller.startNewRun();
    setToast("已重置开始新一局循环（保留跨局统计）。", "info");
    syncDom(true);
  });

  el.btnRotate.addEventListener("click", () => backpackView.rotateActive());

  el.btnToStash.addEventListener("click", () => {
    if (!backpackView.selectedUid) return;
    const res = controller.moveToStash(backpackView.selectedUid);
    if (!res.ok) setToast(res.reason, "err");
    else {
      backpackView.selectedUid = null;
      inspectedItem = null;
      setToast("已将物品移回暂存区。", "info");
    }
    syncDom(true);
  });

  el.btnUsePrep.addEventListener("click", () => {
    if (!inspectedItem) return;
    const res = controller.useConsumableInPrep(inspectedItem.uid);
    setToast(res.ok ? res.notes.join("，") : res.reason, res.ok ? "ok" : "warn");
    syncDom(true);
  });

  el.btnClearLog.addEventListener("click", () => {
    el.combatLog.innerHTML = "";
  });

  // 调试面板绑定
  for (const enc of ENCOUNTERS) {
    const opt = document.createElement("option");
    opt.value = enc.id;
    opt.textContent = enc.name;
    el.selDbgEncounter.appendChild(opt);
  }

  el.btnDbgMaterials.addEventListener("click", () => {
    const res = controller.debugAddPreset("materialsPack");
    setToast(`[调试] 已往暂存区添加 ${res.added} 件测试材料与图纸。`, "ok");
    syncDom(true);
  });

  el.btnDbgTactical.addEventListener("click", () => {
    const res = controller.debugAddPreset("tacticalPack");
    setToast(`[调试] 已往暂存区添加 ${res.added} 件消耗品与邻接联动件。`, "ok");
    syncDom(true);
  });

  el.btnDbgRepair.addEventListener("click", () => {
    const res = controller.debugRepairAll();
    setToast(`[调试] 已修满背包中 ${res.count} 件武器/护盾的耐久与次数。`, "ok");
    syncDom(true);
  });

  el.btnDbgResetBattle.addEventListener("click", () => {
    paused = false;
    const res = controller.debugResetBattle();
    setToast(res.ok ? `[调试] 已还原至第 ${res.wave} 波开战前完整快照。` : res.reason, res.ok ? "ok" : "warn");
    syncDom(true);
  });

  el.selDbgEncounter.addEventListener("change", () => {
    const res = controller.debugSetEncounter(el.selDbgEncounter.value);
    setToast(res.ok ? `[调试] 下场遭遇已切换为：${res.encounter.name}` : res.reason, res.ok ? "info" : "warn");
    syncDom(true);
  });

  // 结算弹窗按钮
  el.btnClaimAutoFit.addEventListener("click", () => {
    const res = controller.claimLootAndNextWave(true);
    setToast(
      `进入第 ${res.wave} 波整备（${res.placedInBackpack} 件自动入包，${res.placedInStash} 件放入暂存区）。`,
      res.placedInStash > 0 ? "warn" : "ok"
    );
    syncDom(true);
  });

  el.btnClaimToStash.addEventListener("click", () => {
    const res = controller.claimLootAndNextWave(false);
    setToast(`已将战利品收入暂存区，进入第 ${res.wave} 波整备。`, "ok");
    syncDom(true);
  });

  el.btnDefeatResetBattle.addEventListener("click", () => {
    const res = controller.debugResetBattle();
    setToast(res.ok ? "已回退至战前快照，可调整配装重新挑战。" : res.reason, "info");
    syncDom(true);
  });

  el.btnDefeatRestart.addEventListener("click", () => {
    backpackView.selectedUid = null;
    inspectedItem = null;
    const res = controller.restartAfterDefeat();
    setToast(`已重开新一局循环（保留 ${res.carriedCount} 件 keep_on_fail 物品）。`, "info");
    syncDom(true);
  });

  // 键盘快捷键
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
    const key = e.key.toLowerCase();

    if (key === "r" && controller.phase === "prep") {
      backpackView.rotateActive();
      return;
    }
    if (key === "escape") {
      backpackView.cancelDrag();
      return;
    }
    if (controller.phase === "battle" && controller.battle) {
      if (key === " ") {
        e.preventDefault();
        paused = !paused;
        syncDom(true);
      } else if (key === "q") {
        controller.battle.castSkill("break_strike");
        syncDom(true);
      } else if (key === "w") {
        controller.battle.castSkill("guard_brace");
        syncDom(true);
      } else if (key === "e") {
        controller.battle.castSkill("overdrive_focus");
        syncDom(true);
      } else if (key === "1" || key === "2" || key === "3") {
        const idx = Number(key) - 1;
        const target = controller.battle.enemies[idx];
        if (target && target.alive) {
          controller.battle.selectTarget(target.uid);
          setToast(`已切换锁定目标：${target.name}`, "info");
          syncDom(true);
        }
      }
    }
  });

  // ==================== 主渲染与战斗步进循环 ====================
  let prevTime = performance.now();
  function frame(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - prevTime) / 1000));
    prevTime = now;

    if (controller.phase === "battle" && !paused) {
      controller.stepBattle(rawDt * battleSpeed);
      syncDom(controller.phase !== "battle");
    }

    battleView.tickVisuals(rawDt);
    battleView.render();
    backpackView.render();

    requestAnimationFrame(frame);
  }

  syncDom(true);
  requestAnimationFrame(frame);
})(window);
