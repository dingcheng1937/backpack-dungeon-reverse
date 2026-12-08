/* ============================================================
 * mvp_prototype/ui/app.js —— 主控胶水层（连接无头核心、双 Canvas 与跨区双手拖拽）
 * ============================================================ */
(function (root) {
  "use strict";

  const {
    CONFIG,
    ITEMS_BY_ID,
    RECIPES,
    FACILITIES,
    FACILITIES_BY_ID,
    EXCHANGE_OFFERS,
    SKILLS,
    SKILLS_BY_ID,
    ENEMIES,
    ENCOUNTERS,
    ENCOUNTER_SCALING,
  } = root.MvpData;
  const { GameController } = root.MvpCore;
  const { BackpackCanvas, BattleCanvas, Sfx } = root.MvpUI;
  const sfx = Sfx ? new Sfx.SoundSynth() : null;

  const controller = new GameController({
    config: CONFIG,
    itemsById: ITEMS_BY_ID,
    recipes: RECIPES,
    facilities: FACILITIES,
    facilitiesById: FACILITIES_BY_ID,
    exchangeOffers: EXCHANGE_OFFERS,
    skillsList: SKILLS,
    skillsById: SKILLS_BY_ID,
    enemiesById: ENEMIES,
    encounters: ENCOUNTERS,
    encounterScaling: ENCOUNTER_SCALING,
  });

  root.__MVP_CONTROLLER__ = controller;

  const $ = (id) => document.getElementById(id);

  const el = {
    phaseBadge: $("phaseBadge"),
    waveBadge: $("waveBadge"),
    hpBadge: $("hpBadge"),
    creditsBadge: $("creditsBadge"),
    sanBadge: $("sanBadge"),
    metaBadge: $("metaBadge"),
    btnStartBattle: $("btnStartBattle"),
    speedGroup: $("speedGroup"),
    btnAutoSlow: $("btnAutoSlow"),
    btnMuteSfx: $("btnMuteSfx"),
    btnRestartRun: $("btnRestartRun"),
    interruptBanner: $("interruptBanner"),
    interruptBannerText: $("interruptBannerText"),
    btnQuickInterrupt: $("btnQuickInterrupt"),
    battleStage: $("battleStage"),
    battleCanvas: $("battleCanvas"),
    backpackCanvas: $("backpackCanvas"),
    handSlotLeft: $("handSlotLeft"),
    handSlotRight: $("handSlotRight"),
    leftSlottedText: $("leftSlottedText"),
    rightSlottedText: $("rightSlottedText"),
    leftPhaseTag: $("leftPhaseTag"),
    rightPhaseTag: $("rightPhaseTag"),
    leftActiveRow: $("leftActiveRow"),
    rightActiveRow: $("rightActiveRow"),
    leftBarFill: $("leftBarFill"),
    rightBarFill: $("rightBarFill"),
    leftBufferText: $("leftBufferText"),
    rightBufferText: $("rightBufferText"),
    leftNoteText: $("leftNoteText"),
    rightNoteText: $("rightNoteText"),
    btnCancelLeft: $("btnCancelLeft"),
    btnCancelRight: $("btnCancelRight"),
    btnUnslotLeft: $("btnUnslotLeft"),
    btnUnslotRight: $("btnUnslotRight"),
    skillsBar: $("skillsBar"),
    energyText: $("energyText"),
    quickInstantBar: $("quickInstantBar"),
    leftTabBar: $("leftTabBar"),
    rightTabBar: $("rightTabBar"),
    paneLog: $("paneLog"),
    paneTelemetry: $("paneTelemetry"),
    paneDebug: $("paneDebug"),
    paneStash: $("paneStash"),
    paneCraft: $("paneCraft"),
    paneFacility: $("paneFacility"),
    paneExchange: $("paneExchange"),
    combatLog: $("combatLog"),
    btnClearLog: $("btnClearLog"),
    telemetryGrid: $("telemetryGrid"),
    timingTable: $("timingTable"),
    btnDbgCombat: $("btnDbgCombat"),
    btnDbgSurvival: $("btnDbgSurvival"),
    btnDbgEconomy: $("btnDbgEconomy"),
    btnDbgMaterial: $("btnDbgMaterial"),
    btnDbgCredits: $("btnDbgCredits"),
    btnDbgRepair: $("btnDbgRepair"),
    btnDbgForceCharge: $("btnDbgForceCharge"),
    btnDbgLowHp: $("btnDbgLowHp"),
    btnDbgResetBattle: $("btnDbgResetBattle"),
    btnDbgPerception: $("btnDbgPerception"),
    selDbgEncounter: $("selDbgEncounter"),
    gridSizeText: $("gridSizeText"),
    btnRotate: $("btnRotate"),
    btnSlotLeft: $("btnSlotLeft"),
    btnSlotRight: $("btnSlotRight"),
    btnToStash: $("btnToStash"),
    toastBar: $("toastBar"),
    inspectorBox: $("inspectorBox"),
    stashCount: $("stashCount"),
    craftReadyCount: $("craftReadyCount"),
    stashFilters: $("stashFilters"),
    stashList: $("stashList"),
    recipeList: $("recipeList"),
    facilityList: $("facilityList"),
    exchangeList: $("exchangeList"),
    dragGhost: $("dragGhost"),
    rewardModal: $("rewardModal"),
    rewardTitle: $("rewardTitle"),
    rewardSubtitle: $("rewardSubtitle"),
    rewardLootGrid: $("rewardLootGrid"),
    btnExtractNow: $("btnExtractNow"),
    btnClaimToStash: $("btnClaimToStash"),
    btnClaimAutoFit: $("btnClaimAutoFit"),
    runEndModal: $("runEndModal"),
    runEndTitle: $("runEndTitle"),
    runEndSubtitle: $("runEndSubtitle"),
    runEndStatsGrid: $("runEndStatsGrid"),
    runEndCarryBox: $("runEndCarryBox"),
    runEndFacilityBox: $("runEndFacilityBox"),
    btnDefeatResetBattle: $("btnDefeatResetBattle"),
    btnDefeatRestart: $("btnDefeatRestart"),
  };

  let inspectedItem = null;
  let stashCatFilter = "all";
  let lastDomSync = 0;

  // 统一跨区手槽拖拽态：{ kind: "item"|"skill", itemUid?, skillId?, label, def? }
  let handDrag = null;
  let hoveredHandSide = null;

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
    while (el.combatLog.childElementCount > 160) {
      el.combatLog.removeChild(el.combatLog.firstChild);
    }
    el.combatLog.scrollTop = el.combatLog.scrollHeight;
  }

  // ==================== 跨区拖拽至左手/右手槽 ====================
  function startHandDrag(payload, pointerEvent) {
    const label =
      payload.kind === "skill"
        ? `${payload.skill.icon} 技能：${payload.skill.name}`
        : `${payload.def.icon} ${payload.def.name}${payload.def.instant ? " [瞬发]" : ""}`;

    handDrag = Object.assign({ label }, payload);
    el.dragGhost.textContent = `拖入左手/右手槽 → ${label}`;
    el.dragGhost.classList.remove("hidden");
    updateHandDragPosition(pointerEvent.clientX, pointerEvent.clientY);
  }

  function updateHandDragPosition(clientX, clientY) {
    if (!handDrag) return;
    el.dragGhost.style.left = `${clientX}px`;
    el.dragGhost.style.top = `${clientY}px`;

    const hitHand = (slotEl) => {
      const r = slotEl.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    };

    hoveredHandSide = hitHand(el.handSlotLeft) ? "left" : hitHand(el.handSlotRight) ? "right" : null;
    updateHandDropHighlights();
  }

  function updateHandDropHighlights() {
    const slots = [
      { side: "left", node: el.handSlotLeft },
      { side: "right", node: el.handSlotRight },
    ];
    for (const s of slots) {
      s.node.classList.remove("drop-ready", "drop-buffer", "drop-override");
      if (!handDrag || hoveredHandSide !== s.side) continue;
      if (controller.phase === "battle" && controller.battle) {
        const p = controller.battle.hands[s.side].phase;
        if (p === "idle") s.node.classList.add("drop-ready");
        else if (p === "windup") s.node.classList.add("drop-override");
        else s.node.classList.add("drop-buffer");
      } else {
        s.node.classList.add("drop-ready");
      }
    }
  }

  function finishHandDrag() {
    if (!handDrag) return;
    const drag = handDrag;
    const targetSide = hoveredHandSide;
    handDrag = null;
    hoveredHandSide = null;
    el.dragGhost.classList.add("hidden");
    updateHandDropHighlights();

    if (!targetSide) return;

    if (controller.phase === "prep") {
      if (drag.kind === "item") {
        const res = controller.setPrepHand(targetSide, drag.itemUid);
        if (!res.ok) setToast(res.reason, "warn");
        else setToast(`已预装【${res.name}】到${targetSide === "left" ? "左手槽" : "右手槽"}`, "ok");
      } else {
        setToast("主动技能请在进入战斗后拖入左手或右手槽", "warn");
      }
      syncDom(true);
      return;
    }

    if (controller.phase === "battle" && controller.battle) {
      const spec =
        drag.kind === "skill"
          ? { kind: "skill", skillId: drag.skillId }
          : { kind: "item", itemUid: drag.itemUid };
      const res = controller.battle.assignToHand(targetSide, spec);
      if (!res.ok) {
        setToast(`无法放入：${res.reason}`, "err");
      } else if (res.instant) {
        setToast(`瞬发生效：${(res.notes || []).join("，")}`, "ok");
      } else if (res.buffered) {
        setToast(res.note, "info");
      } else {
        const sideZh = targetSide === "left" ? "左手" : "右手";
        setToast(`${sideZh}开始抬手读条【${res.actionName}】(${res.timing.windup}s)`, "ok");
      }
      syncDom(true);
    }
  }

  window.addEventListener("pointermove", (e) => {
    if (handDrag) updateHandDragPosition(e.clientX, e.clientY);
  });
  window.addEventListener("pointerup", () => {
    if (handDrag) finishHandDrag();
  });

  // ==================== Canvas 实例 ====================
  const backpackView = new BackpackCanvas(el.backpackCanvas, {
    controller,
    itemsById: ITEMS_BY_ID,
    onToast: setToast,
    onInspect: (item) => {
      inspectedItem = item;
      renderInspector();
    },
    onChange: () => syncDom(true),
    onStartHandDrag: (payload, e) => startHandDrag(payload, e),
    onInstantUse: (uid) => triggerInstant(uid),
  });

  const battleView = new BattleCanvas(el.battleCanvas, {
    controller,
    config: CONFIG,
    onTargetSelect: (_uid, name) => {
      setToast(`已切换锁定目标：${name}`, "info");
      syncDom(true);
    },
  });

  function triggerInstant(uid) {
    if (controller.phase === "battle" && controller.battle) {
      const res = controller.battle.triggerInstantConsumable(uid);
      if (!res.ok) setToast(res.reason, "err");
      else setToast(`瞬发应急生效：${(res.notes || []).join(" / ")}`, "ok");
      syncDom(true);
    } else if (controller.phase === "prep") {
      const res = controller.useConsumableInPrep(uid);
      if (!res.ok) setToast(res.reason, "warn");
      else setToast(`整备使用：${(res.notes || []).join(" / ")}`, "ok");
      syncDom(true);
    }
  }

  // ==================== 订阅内核事件 → 日志 ====================
  controller.bus.on("run_started", ({ payload }) => {
    appendLog(
      `=== 第 ${payload.runNumber} 局开始 (Seed: ${payload.seed} · 信用 ${payload.credits}${payload.carriedCount ? ` · 带回 ${payload.carriedCount} 件` : ""}) ===`,
      "ok"
    );
  });
  controller.bus.on("battle_start", ({ payload }) => {
    appendLog(`进入战斗：${payload.encounterName}（敌军 ${payload.enemies.length} 名）`, "sys");
  });
  controller.bus.on("hand_phase", ({ payload }) => {
    if (payload.phase === "windup") {
      const sideZh = payload.handSide === "left" ? "左手" : "右手";
      appendLog(`${sideZh}抬手读条【${payload.actionName}】(${payload.duration.toFixed(2)}s)`, "sys");
    }
  });
  controller.bus.on("hand_buffered", ({ payload }) => {
    const sideZh = payload.handSide === "left" ? "左手" : "右手";
    appendLog(`${sideZh}输入缓冲已锁定【${payload.name}】`, "sys");
  });
  controller.bus.on("hand_cancelled", ({ payload }) => {
    const sideZh = payload.handSide === "left" ? "左手" : "右手";
    appendLog(`${sideZh}取消读条【${payload.actionName}】${payload.energyRefunded ? `（退能 +${payload.energyRefunded}）` : ""}`, "warn");
  });
  controller.bus.on("enemy_windup", ({ payload }) => {
    if (payload.interruptible) {
      if (sfx) sfx.playChargeAlert();
      appendLog(
        `⚠ 可打断蓄力！【${payload.enemyName}】正在读条「${payload.label}」(${payload.duration}s) → 按 Q 或拖震撼弹打断！`,
        "warn"
      );
      setToast(`⚠ 【${payload.enemyName}】正在蓄力「${payload.label}」，按 [Q] 破甲重击一键打断！`, "warn");
    }
  });
  controller.bus.on("auto_slow_changed", ({ payload }) => {
    if (payload.active) {
      appendLog(`🐢 蓄力窗口自动慢放已触发（${payload.scale}x，蓄力结束后恢复）`, "sys");
    }
  });
  controller.bus.on("target_auto_switched", ({ payload }) => {
    appendLog(`🎯 智能打断自动切换锁定 → 【${payload.name}】`, "sys");
  });
  controller.bus.on("hand_interrupted", ({ payload }) => {
    if (sfx) sfx.playPlayerInterrupted();
    const sideZh = payload.handSide === "left" ? "左手" : "右手";
    appendLog(
      `⚠ ${sideZh}【${payload.actionName}】被 ${payload.enemyName} 打断！（进度 ${payload.progressLostPct}% 清零，顿挫 ${payload.staggerRecovery}s）`,
      "bad"
    );
  });
  controller.bus.on("damage", ({ payload }) => {
    if (sfx && payload.sourceSide === "player") sfx.playHit(payload.crit);
    const side = payload.handSide === "left" ? "[左手]" : payload.handSide === "right" ? "[右手]" : "";
    const detail = `基${payload.baseDamage}${payload.flatBonus ? `+${payload.flatBonus}` : ""}×${payload.multiplier}-甲${payload.armorBlocked}`;
    const note = payload.notes && payload.notes.length ? ` (${payload.notes.join(",")})` : "";
    appendLog(
      `${side}${payload.sourceName} → ${payload.targetName}：-${payload.totalDealt} [${detail}]${note}`,
      payload.sourceSide === "enemy" ? "enemy" : payload.crit ? "crit" : "dmg"
    );
  });
  controller.bus.on("shield_broken", () => {
    if (sfx) sfx.playShieldBreak();
  });
  controller.bus.on("enemy_interrupted", ({ payload }) => {
    if (sfx) sfx.playInterruptSuccess();
    appendLog(`★ ${payload.sourceName} 成功打断【${payload.enemyName}】蓄力！目标眩晕 ${payload.stunDuration}s + 破绽！`, "ok");
  });
  controller.bus.on("weapon_broken", ({ payload }) => {
    appendLog(`✖ 装备损坏：【${payload.name}】（${payload.breakReason}）`, "bad");
  });
  controller.bus.on("skill_cast", ({ payload }) => {
    appendLog(`释放技能【${payload.name}】→ ${payload.notes.join(" / ")}${payload.costNote ? ` ｜ ${payload.costNote}` : ""}`, "ok");
  });
  controller.bus.on("item_used", ({ payload }) => {
    if (sfx && payload.instant) sfx.playInstantUse();
    appendLog(`${payload.instant ? "⚡[瞬发]" : "[手槽]"}使用【${payload.name}】→ ${payload.notes.join(" / ")}`, "ok");
  });
  controller.bus.on("item_crafted", ({ payload }) => {
    if (sfx) sfx.playCraftUpgrade();
    appendLog(`${payload.group === "upgrade" ? "★高阶改造" : "拼装合成"}【${payload.productName}】${payload.highlight ? `（${payload.highlight}）` : ""}`, "ok");
  });
  controller.bus.on("facility_upgraded", ({ payload }) => {
    if (sfx) sfx.playCraftUpgrade();
    appendLog(`🏗 局外据点升级：【${payload.name}】Lv.${payload.level} → ${payload.effectLabel}`, "ok");
  });
  controller.bus.on("economy_liquidated", ({ payload }) => {
    appendLog(`💰 变现【${payload.name}】+${payload.gained} 信用（现有 ${payload.credits}）`, "ok");
  });
  controller.bus.on("delayed_effect_triggered", ({ payload }) => {
    appendLog(`⚠ 副作用触发：【${payload.source}】引发 ${payload.statusName} (${payload.duration}s)`, "warn");
  });
  controller.bus.on("battle_end", ({ payload }) => {
    appendLog(
      payload.outcome === "victory"
        ? `=== 战斗胜利（用时 ${payload.elapsed}s，总伤 ${payload.metrics.totalDamageDealt}，打断 ${payload.metrics.interrupts}）===`
        : `=== 探索失败（用时 ${payload.elapsed}s）===`,
      payload.outcome === "victory" ? "ok" : "bad"
    );
    syncDom(true);
  });

  // ==================== 按钮与快捷键绑定 ====================
  el.btnStartBattle.addEventListener("click", () => {
    const res = controller.startBattle();
    if (!res.ok) setToast(res.reason, "err");
    else setToast(`进入战斗：${res.encounter.name}（可随时按 Space 暂停或 S 慢放规划双手）`, "info");
    syncDom(true);
  });

  el.speedGroup.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-speed]");
    if (!btn || !controller.battle) return;
    controller.battle.setSpeedMode(btn.dataset.speed);
    syncDom(true);
  });

  el.btnAutoSlow.addEventListener("click", () => {
    const r = controller.setAutoSlowEnabled();
    setToast(`敌方蓄力自动慢放已${r.enabled ? "开启（蓄力自动 0.35x）" : "关闭（完全手动控速）"}`, "info");
    syncDom(true);
  });

  el.btnMuteSfx.addEventListener("click", () => {
    if (!sfx) return;
    const muted = sfx.toggleMute();
    el.btnMuteSfx.textContent = muted ? "🔇 音效：关" : "🔊 音效：开";
    setToast(muted ? "战术提示音效已静音" : "战术提示音效已开启", "info");
  });

  const triggerQuickInterrupt = () => {
    if (!controller.battle) return;
    const res = controller.battle.queueSkillAuto("break_strike");
    if (!res.ok) setToast(`无法一键打断：${res.reason}（可尝试拖入震撼弹）`, "err");
    else setToast(res.buffered ? res.note : `⚡ 已立即起手【破甲重击】打断蓄力！`, "ok");
    syncDom(true);
  };
  el.interruptBanner.addEventListener("click", triggerQuickInterrupt);
  el.btnQuickInterrupt.addEventListener("click", (e) => {
    e.stopPropagation();
    triggerQuickInterrupt();
  });

  el.btnRestartRun.addEventListener("click", () => {
    controller.startNewRun({ keepMeta: true, carriedItems: [] });
    backpackView.selectedUid = null;
    inspectedItem = null;
    setToast("已开启新一局循环（据点设施等级与跨局统计保留）", "info");
    syncDom(true);
  });

  el.btnCancelLeft.addEventListener("click", () => {
    if (!controller.battle) return;
    const res = controller.battle.cancelHand("left", false);
    if (!res.ok) setToast(res.reason, "warn");
    else setToast("已取消左手读条/清空缓冲", "info");
    syncDom(true);
  });
  el.btnCancelRight.addEventListener("click", () => {
    if (!controller.battle) return;
    const res = controller.battle.cancelHand("right", false);
    if (!res.ok) setToast(res.reason, "warn");
    else setToast("已取消右手读条/清空缓冲", "info");
    syncDom(true);
  });
  el.btnUnslotLeft.addEventListener("click", () => {
    if (controller.phase === "prep") controller.setPrepHand("left", null);
    else if (controller.battle) controller.battle.cancelHand("left", true);
    setToast("已卸下左手槽装备", "info");
    syncDom(true);
  });
  el.btnUnslotRight.addEventListener("click", () => {
    if (controller.phase === "prep") controller.setPrepHand("right", null);
    else if (controller.battle) controller.battle.cancelHand("right", true);
    setToast("已卸下右手槽装备", "info");
    syncDom(true);
  });

  el.btnRotate.addEventListener("click", () => backpackView.rotateActive());
  el.btnSlotLeft.addEventListener("click", () => assignSelectedToHand("left"));
  el.btnSlotRight.addEventListener("click", () => assignSelectedToHand("right"));
  el.btnToStash.addEventListener("click", () => {
    if (!backpackView.selectedUid) return setToast("请先点击选中一个背包物品", "warn");
    const res = controller.moveToStash(backpackView.selectedUid);
    if (!res.ok) setToast(res.reason, "err");
    else {
      backpackView.selectedUid = null;
      inspectedItem = null;
      setToast("已移回暂存区", "info");
    }
    syncDom(true);
  });

  function assignSelectedToHand(side) {
    const uid = backpackView.selectedUid;
    if (!uid) return setToast("请先点击选中背包中的一件装备或道具", "warn");
    if (controller.phase === "prep") {
      const res = controller.setPrepHand(side, uid);
      if (!res.ok) setToast(res.reason, "warn");
      else setToast(`已预装【${res.name}】到${side === "left" ? "左手" : "右手"}`, "ok");
    } else if (controller.phase === "battle" && controller.battle) {
      const res = controller.battle.assignToHand(side, { kind: "item", itemUid: uid });
      if (!res.ok) setToast(res.reason, "err");
      else setToast(res.buffered ? res.note : `已投入${side === "left" ? "左手" : "右手"}读条`, "ok");
    }
    syncDom(true);
  }

  // 选项卡切换
  function bindTabBar(barEl, map) {
    barEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      const tab = btn.dataset.tab;
      barEl.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
      for (const [k, pane] of Object.entries(map)) {
        pane.classList.toggle("hidden", k !== tab);
      }
      syncDom(true);
    });
  }
  bindTabBar(el.leftTabBar, { log: el.paneLog, telemetry: el.paneTelemetry, debug: el.paneDebug });
  bindTabBar(el.rightTabBar, {
    stash: el.paneStash,
    craft: el.paneCraft,
    facility: el.paneFacility,
    exchange: el.paneExchange,
  });

  el.stashFilters.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    stashCatFilter = chip.dataset.cat;
    el.stashFilters.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === chip));
    renderStash();
  });

  el.btnClearLog.addEventListener("click", () => {
    el.combatLog.innerHTML = "";
  });

  // 调试面板按钮
  el.btnDbgCombat.addEventListener("click", () => {
    const r = controller.debugAddPreset("combatPack");
    setToast(`已向暂存区注入 ${r.added} 件战斗/改造装备与联动件`, "ok");
    syncDom(true);
  });
  el.btnDbgSurvival.addEventListener("click", () => {
    const r = controller.debugAddPreset("survivalPack");
    setToast(`已向暂存区注入 ${r.added} 件生存补给（含瞬发与读条）`, "ok");
    syncDom(true);
  });
  el.btnDbgEconomy.addEventListener("click", () => {
    const r = controller.debugAddPreset("economyPack");
    setToast(`已向暂存区注入 ${r.added} 件经济等价物`, "ok");
    syncDom(true);
  });
  el.btnDbgMaterial.addEventListener("click", () => {
    const r = controller.debugAddPreset("materialPack");
    setToast(`已向暂存区注入 ${r.added} 件建造/改造材料与图纸`, "ok");
    syncDom(true);
  });
  el.btnDbgCredits.addEventListener("click", () => {
    const r = controller.debugGrantCredits(100);
    setToast(`已发放 +100 信用点（当前 ${r.credits}）`, "ok");
    syncDom(true);
  });
  el.btnDbgRepair.addEventListener("click", () => {
    const r = controller.debugRepairAll();
    setToast(`已修满 ${r.count} 件武器/防身盾`, "ok");
    syncDom(true);
  });
  el.btnDbgForceCharge.addEventListener("click", () => {
    const r = controller.debugForceEnemyCharge();
    if (!r.ok) setToast(r.reason, "warn");
    else setToast(`⚡ 已令【${r.enemyName}】进入可打断蓄力「${r.label}」`, "warn");
    syncDom(true);
  });
  el.btnDbgLowHp.addEventListener("click", () => {
    const r = controller.debugSetPlayerLowHp(0.15);
    if (!r.ok) setToast(r.reason, "warn");
    else setToast(`💔 玩家血量已压至 ${r.hp} HP（护盾清零），可测试急救与战败结算`, "warn");
    syncDom(true);
  });
  el.btnDbgResetBattle.addEventListener("click", () => {
    const r = controller.debugResetBattle();
    if (!r.ok) setToast(r.reason, "warn");
    else setToast(`已回退到第 ${r.wave} 波战前快照`, "ok");
    syncDom(true);
  });
  el.btnDbgPerception.addEventListener("click", () => {
    const r = controller.debugTogglePerception();
    setToast(`《潜渊暗界》感知压力钩子已${r.enabled ? "开启（战斗中理智持续受压）" : "关闭"}`, "info");
    syncDom(true);
  });

  // 填充波次选择下拉框
  const optAuto = document.createElement("option");
  optAuto.value = "";
  optAuto.textContent = "敌群预设：按波次自动";
  el.selDbgEncounter.appendChild(optAuto);
  for (const enc of ENCOUNTERS) {
    const opt = document.createElement("option");
    opt.value = enc.id;
    opt.textContent = enc.name;
    el.selDbgEncounter.appendChild(opt);
  }
  el.selDbgEncounter.addEventListener("change", () => {
    const r = controller.debugSetEncounter(el.selDbgEncounter.value || null);
    if (!r.ok) {
      setToast(r.reason, "warn");
      el.selDbgEncounter.value = controller.encounterOverrideId || "";
    } else {
      setToast(`已切换敌群：${r.encounter.name}`, "ok");
    }
    syncDom(true);
  });

  // 结算弹窗按钮
  el.btnClaimToStash.addEventListener("click", () => {
    controller.claimLootAndNextWave(false);
    setToast("战利品已放入暂存区，进入下一波整备", "ok");
    syncDom(true);
  });
  el.btnClaimAutoFit.addEventListener("click", () => {
    const r = controller.claimLootAndNextWave(true);
    setToast(`收入背包 ${r.placedInBackpack} 件，暂存 ${r.placedInStash} 件，进入第 ${r.wave} 波`, "ok");
    syncDom(true);
  });
  el.btnExtractNow.addEventListener("click", () => {
    controller.extractAfterVictory();
    syncDom(true);
  });
  el.btnDefeatResetBattle.addEventListener("click", () => {
    controller.debugResetBattle();
    setToast("已回退到本场战前快照，可调整配装重打", "ok");
    syncDom(true);
  });
  el.btnDefeatRestart.addEventListener("click", () => {
    controller.restartAfterRunEnd();
    backpackView.selectedUid = null;
    inspectedItem = null;
    setToast("已开启新一局循环，保留物品已放回暂存区", "ok");
    syncDom(true);
  });

  // 键盘快捷键
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
    const key = e.key.toLowerCase();
    if (key === "r" && controller.phase === "prep") {
      e.preventDefault();
      backpackView.rotateActive();
      return;
    }
    if (key === "escape") {
      backpackView.cancelDrag();
      finishHandDrag();
      return;
    }
    if (controller.phase === "battle" && controller.battle) {
      if (e.code === "Space") {
        e.preventDefault();
        controller.battle.togglePause();
        syncDom(true);
        return;
      }
      if (key === "s") {
        e.preventDefault();
        const nextMode = controller.battle.speedModeId === "slow" ? "normal" : "slow";
        controller.battle.setSpeedMode(nextMode);
        syncDom(true);
        return;
      }
      if (key === "1" || key === "2" || key === "3") {
        const idx = Number(key) - 1;
        const target = controller.battle.enemies[idx];
        if (target && target.alive) {
          controller.battle.selectTarget(target.uid);
          syncDom(true);
        }
        return;
      }
      const skill = SKILLS.find((s) => s.hotkey.toLowerCase() === key);
      if (skill) {
        e.preventDefault();
        const res = controller.battle.queueSkillAuto(skill.id);
        if (!res.ok) setToast(res.reason, "err");
        else setToast(res.buffered ? res.note : `已启动技能【${skill.name}】抬手读条`, "ok");
        syncDom(true);
      }
    }
  });

  // ==================== DOM 同步渲染 ====================
  function syncDom(force) {
    const now = performance.now();
    if (!force && now - lastDomSync < 85) return;
    lastDomSync = now;

    const state = controller.getState();
    const battle = state.battle;

    // 顶栏状态
    const phaseText =
      state.phase === "prep"
        ? "整备阶段"
        : state.phase === "battle"
          ? battle && battle.paused
            ? "战术暂停"
            : "三阶段战斗"
          : state.phase === "reward"
            ? "胜利结算"
            : state.phase === "extract"
              ? "安全撤离"
              : "探索失败";
    el.phaseBadge.textContent = phaseText;
    el.phaseBadge.className = "pill " + (state.phase === "battle" ? "phase-battle" : "phase-prep");
    el.waveBadge.textContent = `第 ${state.wave} 波`;
    el.hpBadge.textContent = `HP ${state.playerHp}/${state.playerMaxHp}`;
    el.creditsBadge.textContent = `信用 ${state.credits}`;

    const san = battle ? battle.player.sanity : 100;
    const debt = battle ? battle.player.hiddenDebt : 0;
    el.sanBadge.textContent = `SAN ${san} · 暗账 ${debt}`;
    el.metaBadge.textContent = `局 ${state.metaStats.runsStarted} · 胜 ${state.metaStats.totalWins} · 撤 ${state.metaStats.totalExtracts} · 设施 ${state.metaStats.totalFacilityUpgrades}`;

    el.btnStartBattle.disabled = state.phase !== "prep";
    el.btnAutoSlow.textContent = `🐢 蓄力慢放：${state.autoSlowEnabled ? "开" : "关"}`;
    el.btnAutoSlow.className = state.autoSlowEnabled ? "ok" : "";
    el.btnDbgPerception.textContent = `感知压力钩子：${state.perceptionEnabled ? "开" : "关"}`;
    el.gridSizeText.textContent = `(${state.backpackCols}×${state.backpackRows})`;

    // 动态可打断窗口警报条与战场脉冲外框
    const chargingList = battle && battle.interruptibleTargets ? battle.interruptibleTargets : [];
    if (battle && !battle.finished && chargingList.length > 0) {
      const top = chargingList[0];
      el.interruptBanner.classList.remove("hidden");
      el.battleStage.classList.add("alert-interrupt");
      el.interruptBannerText.textContent = `⚠ [${top.slotIndex + 1}] ${top.name} 正在蓄力「${top.label}」（剩 ${top.remaining}s · ${top.damage}伤）→ 按 [Q] 破甲重击 或 拖入震撼弹打断！`;
    } else {
      el.interruptBanner.classList.add("hidden");
      el.battleStage.classList.remove("alert-interrupt");
    }

    // 速度按钮组状态
    el.speedGroup.querySelectorAll("button").forEach((b) => {
      b.disabled = !battle;
      const activeMode = battle ? (battle.paused ? "pause" : battle.speedModeId) : "normal";
      b.classList.toggle("active", b.dataset.speed === activeMode);
    });

    renderHands(state);
    renderSkills(state);
    renderInstantConsumables(state);
    renderInspector();
    renderStash();
    renderRecipes(state);
    renderFacilities(state);
    renderExchange(state);
    renderTelemetry(state);
    renderModals(state);
  }

  function renderHands(state) {
    const renderOne = (side, slotEl, slottedEl, tagEl, activeEl, barEl, bufEl, noteEl) => {
      slotEl.classList.remove("has-weapon", "state-windup", "state-active", "state-recovery");
      if (state.battle) {
        const h = state.battle.hands[side];
        if (h.slotted) slotEl.classList.add("has-weapon");
        slotEl.classList.add(`state-${h.phase}`);

        slottedEl.textContent = h.slotted
          ? `${h.slotted.icon} ${h.slotted.name}${h.slotted.maxDurability != null ? ` (耐${h.slotted.durability} 次${h.slotted.charges})` : ""}`
          : "空槽（拖入启动）";

        const phaseLabel =
          h.phase === "windup" ? "抬手读条" : h.phase === "active" ? "执行结算!" : h.phase === "recovery" ? "后摇收招" : "待机";
        tagEl.textContent = phaseLabel;
        tagEl.className = `phase-tag phase-${h.phase}`;

        if (h.activeAction) {
          activeEl.textContent = `${h.activeAction.icon} ${h.activeAction.name} · ${h.phaseTimer.toFixed(2)}s / ${h.phaseDuration.toFixed(2)}s`;
        } else {
          activeEl.textContent = "待机：可从右侧背包或下方技能栏拖入";
        }

        barEl.style.width = `${Math.round(h.progress * 100)}%`;
        barEl.className = `hand-bar-fill fill-${h.phase}`;

        if (h.bufferedAction) {
          bufEl.textContent = `缓冲队列：${h.bufferedAction.icon} ${h.bufferedAction.name} (收招后立起)`;
          bufEl.className = "hand-buffer has-buf";
        } else {
          bufEl.textContent = "缓冲队列：空";
          bufEl.className = "hand-buffer";
        }
        noteEl.textContent = h.lastNote || "";
      } else {
        // 整备期手槽预览
        const uid = state.prepHands[side];
        const inst = uid ? controller.backpack.getByUid(uid) : null;
        const def = inst ? ITEMS_BY_ID[inst.itemId] : null;
        if (def) slotEl.classList.add("has-weapon");
        slottedEl.textContent = def ? `${def.icon} ${def.name}` : "未预装";
        tagEl.textContent = "整备预装";
        tagEl.className = "phase-tag phase-idle";
        activeEl.textContent = def
          ? `抬手 ${def.timing.windup}s / 执行 ${def.timing.active}s / 后摇 ${def.timing.recovery}s`
          : "可将背包武器/盾牌拖入此槽作为开战首发";
        barEl.style.width = "0%";
        barEl.className = "hand-bar-fill";
        bufEl.textContent = "缓冲队列：战中可用";
        bufEl.className = "hand-buffer";
        noteEl.textContent = "";
      }
    };

    renderOne(
      "left",
      el.handSlotLeft,
      el.leftSlottedText,
      el.leftPhaseTag,
      el.leftActiveRow,
      el.leftBarFill,
      el.leftBufferText,
      el.leftNoteText
    );
    renderOne(
      "right",
      el.handSlotRight,
      el.rightSlottedText,
      el.rightPhaseTag,
      el.rightActiveRow,
      el.rightBarFill,
      el.rightBufferText,
      el.rightNoteText
    );
  }

  function renderSkills(state) {
    const battle = state.battle;
    el.energyText.textContent = battle
      ? `能量 ${battle.player.energy.toFixed(1)} / ${battle.player.maxEnergy}`
      : `初始能量 ${CONFIG.player.startEnergy} / ${CONFIG.player.maxEnergy}`;

    el.skillsBar.innerHTML = "";
    const list = battle
      ? battle.skills
      : SKILLS.map((s) => ({
          id: s.id,
          hotkey: s.hotkey,
          name: s.name,
          icon: s.icon,
          energyCost: s.energyCost,
          remainingCooldown: 0,
          maxUses: s.maxUses,
          usesLeft: s.maxUses,
          timing: s.timing,
          ready: false,
          blockReason: "进入战斗后拖入手槽或按快捷键",
          desc: s.desc,
        }));

    const hasInterruptWindow = Boolean(
      battle && !battle.finished && battle.interruptibleTargets && battle.interruptibleTargets.length > 0
    );

    for (const s of list) {
      const def = SKILLS_BY_ID[s.id];
      const isInterruptReady = Boolean(hasInterruptWindow && battle && s.ready && def && def.effects && def.effects.interrupt);
      const btn = document.createElement("button");
      btn.className =
        "skill-btn " + (battle && s.ready ? "ready" : "blocked") + (isInterruptReady ? " interrupt-pulse" : "");
      btn.title = s.desc;
      const useTxt = s.maxUses != null ? ` · 剩${s.usesLeft}/${s.maxUses}` : "";
      const cdTxt = s.remainingCooldown > 0 ? `CD ${s.remainingCooldown.toFixed(1)}s` : `能${s.energyCost} · 抬${s.timing.windup}s`;
      btn.innerHTML = `
        <div class="skill-top"><span>${s.icon} ${s.name}${isInterruptReady ? `<span class="interrupt-chip">⚡可打断!</span>` : ""}</span><span>[${s.hotkey}]</span></div>
        <div class="skill-meta">${cdTxt}${useTxt}</div>
        ${!s.ready && battle ? `<div class="skill-reason">${s.blockReason}</div>` : ""}
      `;

      // 支持按住拖拽到左右手槽，或轻点自动排入/缓冲
      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || !controller.battle) return;
        const startX = e.clientX;
        const startY = e.clientY;
        let dragged = false;
        const onMove = (me) => {
          if (!dragged && Math.hypot(me.clientX - startX, me.clientY - startY) > 6) {
            dragged = true;
            cleanup();
            startHandDrag({ kind: "skill", skillId: s.id, skill: SKILLS_BY_ID[s.id] }, me);
          }
        };
        const onUp = () => {
          cleanup();
          if (!dragged && controller.battle) {
            const res = controller.battle.queueSkillAuto(s.id);
            if (!res.ok) setToast(res.reason, "err");
            else setToast(res.buffered ? res.note : `已启动技能【${s.name}】抬手读条`, "ok");
            syncDom(true);
          }
        };
        const cleanup = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });

      el.skillsBar.appendChild(btn);
    }
  }

  function renderInstantConsumables() {
    el.quickInstantBar.innerHTML = "";
    const instants = controller.backpack.getInstantConsumables();
    if (!instants.length) {
      el.quickInstantBar.innerHTML = `<span class="hint">背包暂无瞬发应急补给（可从暂存区放入电解质饮剂/强心针/镇静剂）</span>`;
      return;
    }
    for (const inst of instants) {
      const def = ITEMS_BY_ID[inst.itemId];
      const btn = document.createElement("button");
      btn.className = "instant-btn";
      btn.textContent = `⚡ ${def.icon} ${def.short} ×${inst.charges}`;
      btn.title = def.desc;
      btn.addEventListener("click", () => triggerInstant(inst.uid));
      el.quickInstantBar.appendChild(btn);
    }
  }

  function renderInspector() {
    const item = inspectedItem;
    if (!item) {
      el.inspectorBox.innerHTML = `<div class="ins-desc">点击任意背包或暂存区物品查看三阶段耗时、耐久/次数、邻接联动与代价属性。</div>`;
      return;
    }
    const def = ITEMS_BY_ID[item.itemId];
    if (!def) return;
    const inBp = Boolean(controller.backpack.getByUid(item.uid));
    const syn = inBp ? controller.backpack.computeSynergies().byTargetUid[item.uid] : null;
    const catCfg = CONFIG.categories[def.category] || { name: def.category };

    const parts = [];
    if (def.timing && def.timing.windup > 0) {
      const effT = controller.battle
        ? controller.battle.computeEffectiveTiming(def.timing, item.uid)
        : def.timing;
      parts.push(`三阶段: 抬手 ${effT.windup}s / 执行 ${effT.active}s / 后摇 ${effT.recovery}s`);
    } else if (def.instant) {
      parts.push("⚡ 瞬发（0s 读条，无视双手后摇）");
    }
    if (item.maxDurability != null) parts.push(`耐久 ${item.durability}/${item.maxDurability}`);
    if (item.maxCharges != null) parts.push(`次数 ${item.charges}/${item.maxCharges}`);
    if (def.value) parts.push(`估值 ${def.value} 信用`);
    if (def.carryPolicy && def.carryPolicy !== "wipe_on_fail") {
      parts.push(`带出策略: ${def.carryPolicy === "keep_on_fail" ? "战败保留" : "撤离可带出"}`);
    }

    let extraBtns = "";
    if (controller.phase === "prep" && def.category === "economy") {
      extraBtns += `<button class="mini-btn ok" id="btnInsLiquidate">变现 +${def.value} 信用</button>`;
    }
    if (controller.phase === "prep" && inBp && def.type === "consumable" && def.usableInPrep) {
      extraBtns += `<button class="mini-btn ok" id="btnInsUsePrep">整备使用</button>`;
    }

    el.inspectorBox.innerHTML = `
      <div class="ins-head">
        <span class="ins-title"><span class="cat-badge cat-${def.category}">${catCfg.name}</span>${def.icon} ${def.name}${def.tier >= 2 ? ` ★T${def.tier}` : ""}</span>
        <div class="btn-row">${extraBtns}</div>
      </div>
      <div class="ins-stats">${parts.join(" ｜ ")}</div>
      <div class="ins-desc">${def.desc}</div>
      ${syn && syn.sources.length ? `<div class="ins-syn">已激活邻接联动：${syn.sources.map((s) => `${s.name}(${s.label})`).join("；")}</div>` : ""}
      ${def.sideEffectMeta && def.sideEffectMeta.note ? `<div class="ins-cost">状态/代价说明：${def.sideEffectMeta.note}</div>` : ""}
    `;

    const liqBtn = $("btnInsLiquidate");
    if (liqBtn) {
      liqBtn.addEventListener("click", () => {
        const res = controller.liquidateEconomyItem(inBp ? "backpack" : "stash", item.uid);
        if (res.ok) {
          inspectedItem = null;
          setToast(`已变现【${def.name}】获得 +${res.gained} 信用点`, "ok");
        }
        syncDom(true);
      });
    }
    const useBtn = $("btnInsUsePrep");
    if (useBtn) {
      useBtn.addEventListener("click", () => {
        const res = controller.useConsumableInPrep(item.uid);
        if (!res.ok) setToast(res.reason, "warn");
        else setToast(`整备使用成功：${res.notes.join(" / ")}`, "ok");
        syncDom(true);
      });
    }
  }

  function renderStash() {
    const stash = controller.stash;
    el.stashCount.textContent = `(${stash.length})`;
    el.stashList.innerHTML = "";

    const filtered = stash.filter((it) => {
      if (stashCatFilter === "all") return true;
      const def = ITEMS_BY_ID[it.itemId];
      return def && def.category === stashCatFilter;
    });

    if (!filtered.length) {
      el.stashList.innerHTML = `<div class="hint" style="padding:8px">当前分类暂无暂存物品。</div>`;
      return;
    }

    for (const it of filtered) {
      const def = ITEMS_BY_ID[it.itemId];
      const row = document.createElement("div");
      row.className = "stash-item";
      row.innerHTML = `
        <div>
          <span class="cat-badge cat-${def.category}">${CONFIG.categories[def.category].short}</span>
          <strong>${def.icon} ${def.name}</strong>
          ${def.value ? `<span class="hint"> · ${def.value}信用</span>` : ""}
        </div>
        <div class="btn-row">
          ${def.category === "economy" ? `<button class="mini-btn ok btn-liq">变现</button>` : ""}
          <button class="mini-btn btn-fit">+入包</button>
        </div>
      `;
      row.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        inspectedItem = it;
        renderInspector();
        backpackView.startExternalPick(it);
      });
      row.querySelector(".btn-fit").addEventListener("click", () => {
        const res = controller.autoPlaceFromStash(it.uid);
        if (!res.ok) setToast(res.reason, "err");
        else setToast(`已自动将【${def.name}】放入背包`, "ok");
        syncDom(true);
      });
      const liq = row.querySelector(".btn-liq");
      if (liq) {
        liq.addEventListener("click", () => {
          const res = controller.liquidateEconomyItem("stash", it.uid);
          if (res.ok) setToast(`变现【${def.name}】+${res.gained} 信用`, "ok");
          syncDom(true);
        });
      }
      el.stashList.appendChild(row);
    }
  }

  function renderRecipes(state) {
    const readyCnt = state.recipes.filter((r) => r.canCraft).length;
    el.craftReadyCount.textContent = readyCnt > 0 ? `(${readyCnt}可造)` : "";
    el.recipeList.innerHTML = "";

    for (const item of state.recipes) {
      const r = item.recipe;
      const card = document.createElement("div");
      card.className = `recipe-card ${item.canCraft ? "can-craft" : ""} ${r.group === "upgrade" ? "is-upgrade" : ""}`;
      const ingsHtml = item.ingredientStatus
        .map((ig) => `<span class="ing-tag ${ig.enough ? "ok" : "miss"}">${ig.name} ${ig.have}/${ig.need}</span>`)
        .join("");
      const durInfo =
        item.previewDurability != null ? `耐${item.previewDurability}/次${item.previewCharges}` : "";
      card.innerHTML = `
        <div class="recipe-top">
          <strong>${r.group === "upgrade" ? "★ " : ""}${r.name} <span class="hint">${durInfo}</span></strong>
          <button class="mini-btn ${item.canCraft ? "primary" : ""}" ${!item.canCraft || state.phase !== "prep" ? "disabled" : ""}>${r.group === "upgrade" ? "改造" : "拼装"}</button>
        </div>
        ${r.highlight ? `<div class="recipe-highlight">▲ ${r.highlight}</div>` : ""}
        <div class="ing-row">${ingsHtml}</div>
      `;
      card.querySelector("button").addEventListener("click", () => {
        const res = controller.craft(r.id);
        if (!res.ok) setToast(res.reason, "err");
        else setToast(res.spaceWarning || `成功打造【${res.resultDef.name}】！`, res.spaceWarning ? "warn" : "ok");
        syncDom(true);
      });
      el.recipeList.appendChild(card);
    }
  }

  function renderFacilities(state) {
    el.facilityList.innerHTML = "";
    for (const item of state.facilities) {
      const f = item.facility;
      const card = document.createElement("div");
      card.className = "facility-card";
      const next = item.nextSpec;
      const matHtml = (item.matStatus || [])
        .map((m) => `<span class="ing-tag ${m.enough ? "ok" : "miss"}">${m.name} ${m.have}/${m.need}</span>`)
        .join("");
      card.innerHTML = `
        <div class="fac-top">
          <strong>${f.icon} ${f.name} · Lv.${item.level}/${item.maxLevel}</strong>
          ${
            next
              ? `<button class="mini-btn ${item.canUpgrade ? "primary" : ""}" ${!item.canUpgrade || state.phase !== "prep" ? "disabled" : ""}>升级 (${next.credits}信用)</button>`
              : `<span class="ing-tag ok">已满级</span>`
          }
        </div>
        <div class="hint">${item.currentSpec ? `当前永久收益：${item.currentSpec.effectLabel}` : f.desc}</div>
        ${
          next
            ? `<div class="recipe-highlight" style="margin-top:3px">下级解锁：${next.effectLabel}</div><div class="ing-row">${matHtml}</div>`
            : ""
        }
      `;
      const btn = card.querySelector("button");
      if (btn) {
        btn.addEventListener("click", () => {
          const res = controller.upgradeFacility(f.id);
          if (!res.ok) setToast(res.reason, "err");
          else setToast(`据点设施【${f.name}】升至 Lv.${res.level}：${res.effectLabel}`, "ok");
          syncDom(true);
        });
      }
      el.facilityList.appendChild(card);
    }
  }

  function renderExchange(state) {
    el.exchangeList.innerHTML = "";
    for (const offer of state.exchangeOffers) {
      const canBuy = state.phase === "prep" && state.credits >= offer.costCredits;
      const card = document.createElement("div");
      card.className = "exchange-card";
      card.innerHTML = `
        <div class="ex-top">
          <strong>${offer.name}</strong>
          <button class="mini-btn ${canBuy ? "ok" : ""}" ${!canBuy ? "disabled" : ""}>${offer.costCredits} 信用</button>
        </div>
        <div class="hint">${offer.desc}</div>
      `;
      card.querySelector("button").addEventListener("click", () => {
        const res = controller.buyExchangeOffer(offer.id);
        if (!res.ok) setToast(res.reason, "err");
        else setToast(`交易完成：${offer.name}`, "ok");
        syncDom(true);
      });
      el.exchangeList.appendChild(card);
    }
  }

  function renderTelemetry(state) {
    const m = state.battle ? state.battle.metrics : null;
    const rs = state.runStats;
    const cards = [
      { k: "本场/本局伤害", v: m ? `${m.totalDamageDealt} / ${rs.damageDealt}` : rs.damageDealt },
      { k: "击碎护盾量", v: m ? m.totalShieldBroken : rs.shieldBroken },
      { k: "打断敌蓄力", v: m ? m.interrupts : rs.interrupts },
      { k: "玩家被打断/取消", v: m ? `${m.playerWindupsInterrupted} / ${m.playerWindupsCancelled}` : "0 / 0" },
      { k: "输入缓冲命中", v: m ? m.bufferedTriggers : 0 },
      { k: "瞬发应急使用", v: m ? m.instantUses : rs.instantUses },
      { k: "耐久/次数消耗", v: m ? `${m.durabilitySpent} / ${m.chargesSpent}` : "-" },
      { k: "SAN / 暗账", v: state.battle ? `${state.battle.player.sanity} / ${state.battle.player.hiddenDebt}` : "100 / 0" },
    ];
    el.telemetryGrid.innerHTML = cards
      .map((c) => `<div class="tel-card"><div class="tel-label">${c.k}</div><div class="tel-val">${c.v}</div></div>`)
      .join("");

    const lt = m && m.lastHandTimings.left;
    const rt = m && m.lastHandTimings.right;
    el.timingTable.innerHTML = `
      <div><strong>左手最近三阶段实测耗时：</strong>${lt ? `${lt.name} → 抬手 ${lt.windup}s ｜ 执行 ${lt.active}s ｜ 后摇 ${lt.recovery}s` : "尚未启动动作"}</div>
      <div style="margin-top:4px"><strong>右手最近三阶段实测耗时：</strong>${rt ? `${rt.name} → 抬手 ${rt.windup}s ｜ 执行 ${rt.active}s ｜ 后摇 ${rt.recovery}s` : "尚未启动动作"}</div>
      <div style="margin-top:4px;color:#94a3b8">据点永久加速：抬手 -${Math.round((state.metaBonuses.windupReducePct || 0) * 100)}% ｜ 后摇 -${Math.round((state.metaBonuses.recoveryReducePct || 0) * 100)}% ｜ 合成耐久 +${state.metaBonuses.craftDurabilityBonus || 0}</div>
    `;
  }

  function renderModals(state) {
    // 胜利弹窗
    if (state.phase === "reward") {
      el.rewardModal.classList.remove("hidden");
      el.rewardTitle.textContent = `第 ${state.wave} 波胜利！（+${state.pendingRewardCredits} 信用点）`;
      el.rewardLootGrid.innerHTML = state.pendingLoot
        .map((it) => {
          const def = ITEMS_BY_ID[it.itemId];
          return `<div class="loot-card">
            <span class="cat-badge cat-${def.category}">${CONFIG.categories[def.category].name}</span>
            <strong>${def.icon} ${def.name}</strong>
            <div class="hint" style="margin-top:3px">${def.desc}</div>
          </div>`;
        })
        .join("");
    } else {
      el.rewardModal.classList.add("hidden");
    }

    // 战败 / 安全撤离弹窗
    if ((state.phase === "defeat" || state.phase === "extract") && state.lastRunSummary) {
      const sum = state.lastRunSummary;
      const isExt = sum.outcome === "extract";
      el.runEndModal.classList.remove("hidden");
      el.runEndTitle.textContent = isExt ? "安全撤离完成 · 局外带出结算" : "探索失败 · 触发回溯重开";
      el.runEndTitle.style.color = isExt ? "#4ade80" : "#f87171";
      el.btnDefeatResetBattle.classList.toggle("hidden", isExt);

      el.runEndStatsGrid.innerHTML = `
        <div class="stat-box"><div class="sv">第 ${sum.waveReached} 波</div><div class="sk">到达波次</div></div>
        <div class="stat-box"><div class="sv">${sum.runStats.damageDealt}</div><div class="sk">本局总伤害</div></div>
        <div class="stat-box"><div class="sv">+${sum.salvagedCredits || 0}</div><div class="sk">带出折现信用</div></div>
      `;
      const groupList = (arr, withReason) => {
        if (!arr.length) return "无";
        const map = new Map();
        for (const it of arr) {
          const key = withReason ? `${it.name}__${it.reason}` : it.name;
          const prev = map.get(key) || { name: it.name, reason: it.reason, count: 0 };
          prev.count += 1;
          map.set(key, prev);
        }
        return Array.from(map.values())
          .map((g) => `${g.name}${g.count > 1 ? ` ×${g.count}` : ""}${withReason && g.reason ? `(${g.reason})` : ""}`)
          .join("、");
      };
      const keptTxt = groupList(sum.kept, true);
      const wipedTxt = groupList(sum.wiped, false);
      el.runEndCarryBox.innerHTML = `
        <div style="color:#86efac"><strong>保留/带出 (${sum.kept.length})：</strong>${keptTxt}</div>
        <div style="color:#fca5a5;margin-top:6px"><strong>清零随身物品 (${sum.wiped.length})：</strong>${wipedTxt}</div>
      `;
      const facTxt = FACILITIES.map((f) => `${f.name} Lv.${sum.facilityLevels[f.id] || 0}`).join(" ｜ ");
      el.runEndFacilityBox.innerHTML = `<strong style="color:#93c5fd">局外永久保留设施：</strong>${facTxt}（当前总信用：${state.credits}）`;
    } else {
      el.runEndModal.classList.add("hidden");
    }
  }

  // ==================== 主渲染与战斗固定步长循环 ====================
  let lastFrame = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;

    if (controller.phase === "battle") {
      controller.stepBattle(dt);
    }
    battleView.tickVisuals(dt);
    battleView.render();
    backpackView.render();
    syncDom(false);

    requestAnimationFrame(frame);
  }

  syncDom(true);
  requestAnimationFrame(frame);
})(typeof window !== "undefined" ? window : globalThis);
