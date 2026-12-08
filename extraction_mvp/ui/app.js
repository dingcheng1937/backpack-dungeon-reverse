/* ============================================================
 * extraction_mvp/ui/app.js —— 《背包地牢：荒原搜打撤 MVP》薄胶水主入口
 *
 * 严禁出现数值公式、伤害计算或概率规则：全部委托 ExtractionController。
 * ============================================================ */
(function (root) {
  "use strict";

  const LOCAL_SAVE_KEY = "bbdl_extraction_mvp_save_v1";

  function boot() {
    const itemsData = root.ExtractionData.ITEMS_AND_RECIPES;
    const techTreeData = root.ExtractionData.TECH_TREE;
    const zonesConfig = root.ExtractionData.ZONES_AND_CONFIG;
    const assetManifest = zonesConfig.assetManifest || { items: {}, monsters: {} };

    const controller = new root.ExtractionCore.ExtractionController({
      itemsData,
      techTreeData,
      zonesConfig,
      seed: zonesConfig.defaultSeed,
    });
    root.__extractionApp = { controller };

    const sfx = new root.ExtractionUI.SoundFX();

    const els = {
      phasePill: document.getElementById("phasePill"),
      zonePill: document.getElementById("zonePill"),
      hpPill: document.getElementById("hpPill"),
      staminaPill: document.getElementById("staminaPill"),
      cellsPill: document.getElementById("cellsPill"),
      recipePill: document.getElementById("recipePill"),
      debtPill: document.getElementById("debtPill"),
      btnUndo: document.getElementById("btnUndo"),
      btnRedo: document.getElementById("btnRedo"),
      btnBagsOnly: document.getElementById("btnBagsOnly"),
      btnMute: document.getElementById("btnMute"),
      btnSaveModal: document.getElementById("btnSaveModal"),
      btnRestart: document.getElementById("btnRestart"),

      tutorialBanner: document.getElementById("tutorialBanner"),
      tutHeadline: document.getElementById("tutHeadline"),
      tutHint: document.getElementById("tutHint"),
      btnTutQuickAction: document.getElementById("btnTutQuickAction"),

      trackInfoText: document.getElementById("trackInfoText"),
      btnRotate: document.getElementById("btnRotate"),
      btnSwitchTrack: document.getElementById("btnSwitchTrack"),
      btnToStorage: document.getElementById("btnToStorage"),
      btnToWarehouse: document.getElementById("btnToWarehouse"),
      btnSalvageSelected: document.getElementById("btnSalvageSelected"),
      toastBar: document.getElementById("toastBar"),
      inspectorBox: document.getElementById("inspectorBox"),
      tempCount: document.getElementById("tempCount"),
      tempTray: document.getElementById("tempTray"),
      storageCount: document.getElementById("storageCount"),
      storageTray: document.getElementById("storageTray"),
      safeBoxCount: document.getElementById("safeBoxCount"),
      safeBoxHint: document.getElementById("safeBoxHint"),
      btnSafeBoxTake: document.getElementById("btnSafeBoxTake"),
      relicCount: document.getElementById("relicCount"),
      relicHint: document.getElementById("relicHint"),
      btnRelicRotate: document.getElementById("btnRelicRotate"),
      btnRelicToStorage: document.getElementById("btnRelicToStorage"),

      basePanel: document.getElementById("basePanel"),
      baseStatsText: document.getElementById("baseStatsText"),
      btnStartRaid: document.getElementById("btnStartRaid"),
      baseTabs: document.getElementById("baseTabs"),
      tabZones: document.getElementById("tabZones"),
      tabTech: document.getElementById("tabTech"),
      tabBank: document.getElementById("tabBank"),
      tabCraft: document.getElementById("tabCraft"),
      zoneGrid: document.getElementById("zoneGrid"),
      dropProfileBox: document.getElementById("dropProfileBox"),
      techBranches: document.getElementById("techBranches"),
      matBankStrip: document.getElementById("matBankStrip"),
      salvageRateLabel: document.getElementById("salvageRateLabel"),
      warehouseCount: document.getElementById("warehouseCount"),
      warehouseTray: document.getElementById("warehouseTray"),
      recipeSummaryText: document.getElementById("recipeSummaryText"),
      chkCraftableOnly: document.getElementById("chkCraftableOnly"),
      baseRecipeList: document.getElementById("baseRecipeList"),

      raidPanel: document.getElementById("raidPanel"),
      raidTitle: document.getElementById("raidTitle"),
      btnAdvanceNode: document.getElementById("btnAdvanceNode"),
      btnExtractSafely: document.getElementById("btnExtractSafely"),
      teleDepth: document.getElementById("teleDepth"),
      teleHp: document.getElementById("teleHp"),
      telePouch: document.getElementById("telePouch"),
      teleFound: document.getElementById("teleFound"),
      greedBar: document.getElementById("greedBar"),
      nodeStage: document.getElementById("nodeStage"),
      raidRecipeList: document.getElementById("raidRecipeList"),
      raidLogBox: document.getElementById("raidLogBox"),

      battlePanel: document.getElementById("battlePanel"),
      battleTitle: document.getElementById("battleTitle"),
      btnBattlePause: document.getElementById("btnBattlePause"),
      btnChannelEscape: document.getElementById("btnChannelEscape"),
      escapeChannelBar: document.getElementById("escapeChannelBar"),
      btnSettleBattle: document.getElementById("btnSettleBattle"),
      playerBattleBar: document.getElementById("playerBattleBar"),
      battlePotionBar: document.getElementById("battlePotionBar"),
      enemyGrid: document.getElementById("enemyGrid"),
      battleLogBox: document.getElementById("battleLogBox"),

      summaryModal: document.getElementById("summaryModal"),
      summaryTitle: document.getElementById("summaryTitle"),
      summaryBody: document.getElementById("summaryBody"),
      btnBackToBase: document.getElementById("btnBackToBase"),

      saveModal: document.getElementById("saveModal"),
      saveTextarea: document.getElementById("saveTextarea"),
      btnExportSave: document.getElementById("btnExportSave"),
      btnImportSave: document.getElementById("btnImportSave"),
      btnCloseSave: document.getElementById("btnCloseSave"),
    };

    function showToast(msg, kind) {
      els.toastBar.textContent = msg;
      els.toastBar.className = `toast ${kind || ""}`;
    }

    function showInspector(itemId, source, uid) {
      if (!itemId) {
        els.inspectorBox.innerHTML = `<div class="hint">点击任意包裹、装备、原素材或遗物查看属性、触发孔与折旧拆解估值；方向键可整体平移。</div>`;
        return;
      }
      const def = controller.itemsById[itemId];
      if (!def) return;
      const salv = def.type !== "material" ? controller.previewSalvage(itemId) : null;
      const salvLine = salv && salv.ok
        ? `<div class="hint" style="color:#fde68a;margin-top:3px">🔨 基地折旧拆解（${Math.round(salv.rate * 100)}%）：返还 ${Object.entries(salv.yieldCounts).map(([k, v]) => `${controller.itemsById[k]?.name || k}×${v}`).join("、")}</div>`
        : "";
      els.inspectorBox.innerHTML = `
        <div style="font-weight:700;color:#f8fafc">${def.icon ? def.icon + " " : ""}${def.name} <span class="zone-tag">${def.type} / ${def.rarity}</span></div>
        <div style="margin-top:2px">${def.effectDescription || def.description || ""}</div>
        ${salvLine}
      `;
    }

    const boardCanvas = new root.ExtractionUI.BoardCanvas(document.getElementById("boardCanvas"), {
      controller,
      assetManifest,
      onInspect: showInspector,
      onToast: showToast,
      onSound: (k) => sfx.play(k),
      onChange: () => syncAll(),
    });

    const safeBoxCanvas = new root.ExtractionUI.SafeBoxCanvas(document.getElementById("safeBoxCanvas"), {
      controller,
      assetManifest,
      onInspect: showInspector,
      onToast: showToast,
      onSound: (k) => sfx.play(k),
      onChange: () => syncAll(),
    });

    const relicCanvas = new root.ExtractionUI.RelicGridCanvas(document.getElementById("relicCanvas"), {
      controller,
      assetManifest,
      onInspect: showInspector,
      onToast: showToast,
      onSound: (k) => sfx.play(k),
      onChange: () => syncAll(),
    });

    const battlePanel = new root.ExtractionUI.BattlePanel({
      controller,
      assetManifest,
      els,
      onSound: (k) => sfx.play(k),
      onToast: showToast,
      onChange: () => syncAll(),
    });

    const baseAndRaidUI = new root.ExtractionUI.BaseAndRaidUI({
      controller,
      assetManifest,
      els,
      boardCanvas,
      relicCanvas,
      onInspect: showInspector,
      onToast: showToast,
      onSound: (k) => sfx.play(k),
      onChange: () => syncAll(),
    });

    root.__extractionApp.boardCanvas = boardCanvas;
    root.__extractionApp.baseAndRaidUI = baseAndRaidUI;

    // 自动本地 SHA-256 持久化（仅基地阶段写入，防半途状态污染）
    async function persistLocalSave() {
      if (controller.phase !== "base") return;
      try {
        const str = await controller.exportSaveString();
        localStorage.setItem(LOCAL_SAVE_KEY, str);
      } catch (e) {}
    }

    // 订阅内核事件驱动音效、飘字与日志（注意 EventBus 入参为 { type, payload } 信封）
    controller.bus.on("battle:float", (ev) => {
      const e = (ev && ev.payload) || ev;
      if (!e || !e.text) return;
      boardCanvas.addFloat(e.text, e.kind, e.side, e.uid);
    });
    controller.bus.on("battle:trigger", (ev) => {
      const e = (ev && ev.payload) || ev;
      if (!e) return;
      boardCanvas.flashItem(e.uid, e.crit ? "crit" : (e.armor > 0 ? "armor" : "hit"));
      const itemLabel = e.name || e.itemName || "装备";
      if (e.damage > 0) {
        sfx.play(e.crit ? "crit" : "hit");
        battlePanel.pushLog(`⚔ 【${itemLabel}】触发，造成 ${e.damage} 点伤害${e.crit ? "（暴击！）" : ""}`, "info");
      } else if (e.armor > 0) {
        battlePanel.pushLog(`🛡 【${itemLabel}】获得 ${e.armor} 点护甲`, "info");
      } else if (e.heal > 0) {
        sfx.play("heal");
        battlePanel.pushLog(`💚 【${itemLabel}】恢复 ${e.heal} 点生命`, "win");
      }
    });
    controller.bus.on("battle:enemy_killed", (ev) => {
      const e = (ev && ev.payload) || ev;
      if (e && e.name) battlePanel.pushLog(`💥 击败【${e.name}】！`, "win");
    });
    controller.bus.on("battle:enemy_skill", (ev) => {
      const e = (ev && ev.payload) || ev;
      if (e && e.enemyName) battlePanel.pushLog(`⚡ ${e.enemyName} 施放技能【${e.skillName || "特殊技"}】！`, "boss");
    });
    controller.bus.on("raid:node", (ev) => {
      const e = (ev && ev.payload) || ev;
      if (e && e.node && e.node.recipes && e.node.recipes.length) sfx.play("recipe");
    });
    controller.bus.on("raid:extracted", () => { sfx.play("extract"); });
    controller.bus.on("base:tech_researched", () => { persistLocalSave(); });
    controller.bus.on("base:salvage", () => { persistLocalSave(); });

    function renderSummaryModal(state) {
      const show = state.phase === "extract_summary" || state.phase === "defeat_summary";
      els.summaryModal.classList.toggle("hidden", !show);
      if (!show || !state.lastOutcome) return;
      const o = state.lastOutcome;
      if (o.type === "defeat") {
        els.summaryTitle.textContent = "💀 探索阵亡 · 风险区全损结算";
        const lostBpStr = (o.lostBlueprints || []).map((id) => `【${controller.itemsById[id]?.name || id}蓝图】`).join("、");
        const sb = o.savedBySafeBox || { materials: [], recipesUnlocked: [], gear: [] };
        const savedBpStr = (sb.recipesUnlocked || []).map((id) => `【${controller.itemsById[id]?.name || id}】`).join("、");
        const savedMatCount = (sb.materials || []).length;
        const savedGearStr = (sb.gear || []).map((id) => controller.itemsById[id]?.name || id).join("、");
        els.summaryBody.innerHTML = `
          <p>你在 <b>${o.zoneName}（深度 ${o.maxDepth}）</b> 阵亡，未放入安全箱的随身装备、参战遗物与行囊共损失 <b>${o.wipedCount}</b> 件！</p>
          ${lostBpStr ? `<p style="color:#fca5a5">💔 未放进安全箱而永久遗失的蓝图：<b>${lostBpStr}</b></p>` : ""}
          <p style="color:#6ee7b7">🔐 <b>加密安全箱保底带回</b>：素材 ${savedMatCount} 份${savedBpStr ? ` · 破译蓝图 ${savedBpStr}` : ""}${savedGearStr ? ` · 装备 ${savedGearStr}` : ""}${!savedMatCount && !savedBpStr && !savedGearStr ? "（安全箱为空）" : ""}</p>
          ${o.emergencyLoanGranted ? `<p style="color:#fde68a">📜 据点赊账：免费补发铁剑素材（铁×2+木×1），记账欠款 <b>+${o.emergencyLoanDebtAdded}</b> 份原素材（总欠款 ${o.totalDebt}，下次撤离自动扣除偿还）！</p>` : ""}
        `;
      } else {
        const isEsc = o.type === "battle_escape";
        const isPat = o.type === "patrol_extract";
        els.summaryTitle.textContent = isEsc
          ? "💨 读条撑过 1 圈破围脱战！"
          : (isPat ? "🎉 击退撤离追击队 · 成功撤离！" : "🟢 撤离信标激活 · 满载而归！");
        const matStr = Object.entries(o.depositedMaterials || {}).map(([id, n]) => `${controller.itemsById[id]?.name || id}×${n}`).join("、") || "无";
        const bpStr = (o.recipesLearned || []).map((id) => `【${controller.itemsById[id]?.name || id}】`).join("、") || "无";
        const lostStr = (o.lostItems || []).map((x) => x.name).join("、");
        const debtLine = o.debtRepaid && o.debtRepaid.length
          ? `<p style="color:#fde68a">💸 已从本趟带回素材中自动扣除 <b>${o.debtRepaid.length}</b> 份偿还据点赊账（剩余欠款 ${o.remainingDebt}）</p>`
          : "";
        els.summaryBody.innerHTML = `
          <p>区域：<b>${o.zoneName}</b> · 到达深度 <b>${o.maxDepth}</b> · 贪心倍率 <b>×${o.greedMult || 1}</b> · 胜场 <b>${o.battlesWon}</b>${o.bossDefeated ? " · 👑 <b>已击败区域 Boss！</b>" : ""}</p>
          <p>📦 净入库原素材（<b>${o.materialCount}</b> 份）：<b>${matStr}</b></p>
          ${debtLine}
          <p style="color:#d8b4fe">📜 带回并永久破译蓝图：<b>${bpStr}</b></p>
          ${isEsc ? `<p style="color:#fca5a5">💨 读条脱战代价：保住了已装武器与加密安全箱，但抛弃了全部未保护随身行囊：${lostStr || "0 件"}</p>` : ""}
          <p style="color:#86efac">❤️ 返回基地已回满生命，并自动写入 SHA-256 本地存档！</p>
        `;
      }
    }

    function syncAll() {
      const state = controller.getState();

      // 顶栏
      const phaseLabels = {
        base: "基地整备",
        explore: "地牢探索",
        loot: "搜刮结算",
        battle: "球道战斗",
        extract_summary: "撤离结算",
        defeat_summary: "失联结算",
      };
      els.phasePill.textContent = phaseLabels[state.phase] || state.phase;
      els.phasePill.className = `pill phase ${state.phase === "battle" ? "battle" : (state.phase === "base" ? "" : "raid")}`;

      const curZone = state.zones.find((z) => z.id === (state.raid ? state.raid.zoneId : state.selectedZoneId));
      els.zonePill.textContent = curZone ? `${curZone.icon} ${curZone.name}` : "浅层废墟";

      const curHp = state.battle ? state.battle.player.hp : state.playerHp;
      const maxHp = state.battle ? state.battle.player.maxHp : state.playerMaxHp;
      els.hpPill.textContent = `HP ${curHp}/${maxHp}`;
      els.hpPill.className = `pill hp ${curHp / Math.max(1, maxHp) < 0.45 ? "low" : ""}`;
      els.staminaPill.textContent = `耐力 ${state.bonuses.maxStamina} · 球速 ${state.bonuses.baseBallSpeed}`;
      els.cellsPill.textContent = `包裹 ${state.board.activeCells}格 · 储物 ${state.board.containers.storage.length}/${state.bonuses.storageCapacity}`;
      els.recipePill.textContent = `蓝图 ${state.recipeProgress.unlocked}/${state.recipeProgress.total}`;
      els.debtPill.classList.toggle("hidden", !(state.base.debtMaterials > 0));
      els.debtPill.textContent = `💸 赊账 ${state.base.debtMaterials} 料`;

      els.safeBoxCount.textContent = `${state.safeBox.usedCells}/${state.safeBox.maxCells}格 (${state.safeBox.cols}×${state.safeBox.rows})`;
      els.safeBoxHint.textContent = state.safeBox.maxCells >= 6
        ? "已扩满 3×2 加密安全箱（战败 100% 保留）！"
        : `不参战·战败100%保留！建「补丁缝纫台/虚空织机」可扩至 4/6 格。`;

      els.btnUndo.disabled = !state.board.canUndo || state.phase === "battle";
      els.btnRedo.disabled = !state.board.canRedo || state.phase === "battle";
      els.btnToWarehouse.disabled = state.phase !== "base";
      els.btnSalvageSelected.disabled = state.phase !== "base";
      els.trackInfoText.textContent = `轨道 ${state.board.trackCount} 条 · ${state.board.activeTrackEdges} 边 · 外圈触发孔 ${state.board.activeTriggers} 个`;
      els.relicCount.textContent = `${state.board.relicUsedCells}/${state.board.relicMaxCells}格 (${state.board.relicCols}×${state.board.relicRows})`;
      els.relicHint.textContent = state.board.relicCols >= 5
        ? "已解锁全部 5×3（15格）遗物保险栏，战败不掉落！"
        : `当前开放 ${state.board.relicCols}×${state.board.relicRows} 格；建成「秘典研习室」解锁全部 5×3。`;

      // 新手教程横幅
      const tut = state.tutorial;
      const showTut = tut && tut.active && state.phase === "base";
      els.tutorialBanner.classList.toggle("hidden", !showTut);
      if (showTut) {
        els.tutHeadline.textContent = tut.headline;
        els.tutHint.textContent = tut.hint;
        els.btnTutQuickAction.classList.toggle("hidden", tut.step === 3);
        els.btnTutQuickAction.textContent = tut.step === 1 ? "⚡ 一键合成铁剑并入包" : "⚡ 自动摆入左侧 3 格纵列";
      }

      // 右侧工作区切换
      els.basePanel.classList.toggle("hidden", state.phase !== "base");
      els.raidPanel.classList.toggle("hidden", state.phase !== "explore" && state.phase !== "loot");
      els.battlePanel.classList.toggle("hidden", state.phase !== "battle");

      baseAndRaidUI.renderTrays(state);
      if (state.phase === "base") baseAndRaidUI.renderBase(state);
      if (state.phase === "explore" || state.phase === "loot") baseAndRaidUI.renderRaid(state);
      if (state.phase === "battle") battlePanel.render(state);
      renderSummaryModal(state);
    }

    // ==================== 事件绑定 ====================
    els.baseTabs.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.onclick = () => {
        baseAndRaidUI.activeBaseTab = btn.dataset.tab;
        syncAll();
      };
    });
    els.chkCraftableOnly.onchange = () => syncAll();

    els.btnTutQuickAction.onclick = () => {
      const tut = controller.getTutorialProgress();
      if (tut.step === 1) {
        const res = controller.craftRecipe("iron_sword", { autoPlace: true });
        if (res.ok) {
          sfx.play("craft");
          showToast("已合成【铁剑】并自动贴合左侧 3 格纵列外圈球道！现在点击「出发探索」吧！", "good");
        } else showToast(res.reason, "warn");
      } else if (tut.step === 2) {
        const sw = controller.board.containers.temporary.find((x) => x.id === "iron_sword");
        if (sw) {
          const fit = controller.board.findFirstFitOnBoard("iron_sword");
          if (fit) {
            controller.board.placeFromTray("temporary", sw.uid, fit.x, fit.y, fit.rotation);
            sfx.play("place");
            showToast("铁剑已贴合外圈触发孔！点击「出发探索」开始搜刮！", "good");
          }
        }
      }
      syncAll();
    };

    els.btnUndo.onclick = () => { if (controller.board.undo().ok) syncAll(); };
    els.btnRedo.onclick = () => { if (controller.board.redo().ok) syncAll(); };
    els.btnBagsOnly.onclick = () => {
      boardCanvas.bagsOnly = !boardCanvas.bagsOnly;
      els.btnBagsOnly.textContent = `👁 只看包裹：${boardCanvas.bagsOnly ? "开" : "关"}`;
    };
    els.btnMute.onclick = () => {
      sfx.muted = !sfx.muted;
      els.btnMute.textContent = sfx.muted ? "🔇 音效：关" : "🔊 音效：开";
    };
    els.btnRotate.onclick = () => boardCanvas.rotateActive();
    els.btnSwitchTrack.onclick = () => { controller.board.switchTrack(controller.board.ballTrackIndex + 1); syncAll(); };
    els.btnToStorage.onclick = () => {
      if (!boardCanvas.selected) return showToast("请先点击画布上要移出的物品", "warn");
      const res = controller.board.moveBoardItemToStorage(boardCanvas.selected.uid);
      if (!res.ok) showToast(res.reason, "warn");
      else { boardCanvas.selected = null; sfx.play("place"); syncAll(); }
    };
    els.btnToWarehouse.onclick = () => {
      if (!boardCanvas.selected) return showToast("请先点击画布上要存入仓库的物品", "warn");
      const res = controller.moveBoardOrPouchToWarehouse(boardCanvas.selected.source, boardCanvas.selected.uid);
      if (!res.ok) showToast(res.reason, "warn");
      else { boardCanvas.selected = null; sfx.play("place"); showToast("已安全存入基地仓库", "good"); syncAll(); }
    };
    els.btnSalvageSelected.onclick = () => {
      if (!boardCanvas.selected) return showToast("请先点击画布上要折旧拆解的成品", "warn");
      const res = controller.salvageItem(boardCanvas.selected.source, boardCanvas.selected.uid);
      if (!res.ok) { showToast(res.reason, "warn"); sfx.play("error"); }
      else {
        boardCanvas.selected = null;
        sfx.play("salvage");
        showToast(`折旧拆解【${res.itemName}】返还原素材入库！`, "good");
        syncAll();
      }
    };
    els.btnSafeBoxTake.onclick = () => {
      if (!safeBoxCanvas.selectedUid) return showToast("请先点击安全箱中要取出的物品", "warn");
      const res = controller.removeFromSafeBox(safeBoxCanvas.selectedUid);
      if (!res.ok) showToast(res.reason, "warn");
      else { safeBoxCanvas.selectedUid = null; sfx.play("place"); syncAll(); }
    };
    els.btnRelicRotate.onclick = () => relicCanvas.rotateSelected();
    els.btnRelicToStorage.onclick = () => {
      if (!relicCanvas.selectedUid) return showToast("请先点击要卸下的遗物", "warn");
      const res = controller.board.moveRelicToStorage(relicCanvas.selectedUid);
      if (!res.ok) showToast(res.reason, "warn");
      else { relicCanvas.selectedUid = null; syncAll(); }
    };

    els.btnStartRaid.onclick = () => {
      const res = controller.startRaid(controller.selectedZoneId);
      if (!res.ok) { showToast(res.reason, "warn"); sfx.play("error"); }
      else { battlePanel.clearLogs(); sfx.play("place"); showToast(`已进入【${res.raid.zoneName}】，点击「前进下一节点」开始探索！`, "info"); syncAll(); }
    };

    els.btnAdvanceNode.onclick = () => {
      const res = controller.advanceRaidStep();
      if (!res.ok) { showToast(res.reason, "warn"); sfx.play("error"); }
      else {
        if (controller.phase === "battle") {
          battlePanel.clearLogs();
          showToast(`遭遇敌群：${res.node.encounter.name}！球道自动战斗开始！`, "warn");
        }
        syncAll();
      }
    };

    els.btnExtractSafely.onclick = () => {
      const res = controller.extractSafely();
      if (!res.ok) { showToast(res.reason, "warn"); sfx.play("error"); }
      else {
        if (res.triggeredPatrol) {
          battlePanel.clearLogs();
          showToast("🚨 非信标区发射撤离信号，引来追击巡逻队！击退或读条撑完 1 圈即可脱身！", "bad");
        }
        syncAll();
      }
    };

    els.btnBattlePause.onclick = () => {
      if (!controller.activeBattle) return;
      if (controller.activeBattle.getStateName() === "paused") controller.activeBattle.resume();
      else controller.activeBattle.pause();
      syncAll();
    };

    document.querySelectorAll(".speed-btn").forEach((btn) => {
      btn.onclick = () => {
        const sp = Number(btn.dataset.speed) || 1;
        if (controller.activeBattle) controller.activeBattle.setSpeedScale(sp);
        document.querySelectorAll(".speed-btn").forEach((b) => b.classList.toggle("active", b === btn));
      };
    });

    els.btnChannelEscape.onclick = () => {
      if (!controller.activeBattle) return;
      const ce = controller.activeBattle.channelEscape;
      const res = ce && ce.active
        ? controller.cancelBattleChannelEscape()
        : controller.startBattleChannelEscape();
      if (!res.ok) showToast(res.reason, "warn");
      else {
        sfx.play("retreat");
        showToast(ce && ce.active ? "已取消脱战，武器恢复触发！" : "🚨 已启动 1.5 圈读条脱战！武器停火，靠防具与血药撑满进度条即可破围！", "warn");
        syncAll();
      }
    };

    els.btnSettleBattle.onclick = () => {
      const res = controller.settleBattleResult();
      if (!res.ok) showToast(res.reason, "warn");
      else {
        if (res.outcome === "victory" && res.loot && res.loot.recipes && res.loot.recipes.length) sfx.play("recipe");
        syncAll();
      }
    };

    els.btnBackToBase.onclick = () => {
      controller.returnToBaseAfterSummary();
      persistLocalSave();
      syncAll();
    };

    els.btnRestart.onclick = () => {
      localStorage.removeItem(LOCAL_SAVE_KEY);
      controller.initNewProfile(`ext-${Date.now().toString(36)}`);
      boardCanvas.cancelPick();
      boardCanvas.selected = null;
      showToast("已开启全新高压档（60 HP / 5 格小包 / 仅解锁铁剑蓝图）！", "info");
      syncAll();
    };

    // 存档弹窗
    els.btnSaveModal.onclick = () => { els.saveModal.classList.remove("hidden"); };
    els.btnCloseSave.onclick = () => { els.saveModal.classList.add("hidden"); };
    els.btnExportSave.onclick = async () => {
      els.saveTextarea.value = await controller.exportSaveString();
      showToast("已导出 SHA-256 防篡改存档码", "good");
    };
    els.btnImportSave.onclick = async () => {
      const res = await controller.importSaveString(els.saveTextarea.value.trim());
      if (!res.ok) { showToast(`导入失败：${res.reason}`, "bad"); sfx.play("error"); }
      else {
        els.saveModal.classList.add("hidden");
        sfx.play("tech");
        showToast("存档校验通过并已无损恢复！", "good");
        syncAll();
      }
    };

    // 键盘快捷键：R 旋转、Esc 取消拿起、方向键整体平移
    window.addEventListener("keydown", (ev) => {
      if (ev.target && (ev.target.tagName === "TEXTAREA" || ev.target.tagName === "INPUT")) return;
      if (ev.key === "r" || ev.key === "R") {
        boardCanvas.rotateActive();
      } else if (ev.key === "Escape") {
        boardCanvas.cancelPick();
        relicCanvas.cancelPick();
      } else if (controller.phase !== "battle" && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(ev.key)) {
        ev.preventDefault();
        const dx = ev.key === "ArrowLeft" ? -1 : ev.key === "ArrowRight" ? 1 : 0;
        const dy = ev.key === "ArrowUp" ? -1 : ev.key === "ArrowDown" ? 1 : 0;
        const res = controller.board.shiftAll(dx, dy);
        if (res.ok) { sfx.play("place"); syncAll(); }
        else showToast(res.reason, "warn");
      }
    });

    // 主循环（驱动实时战斗与 Canvas 渲染）
    let lastTs = performance.now();
    let uiTickAccum = 0;
    function frame(ts) {
      const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      if (controller.phase === "battle" && controller.activeBattle) {
        const st = controller.activeBattle.getStateName();
        if (st === "running") {
          controller.activeBattle.step(dt);
        }
        uiTickAccum += dt;
        if (uiTickAccum >= 0.08 || controller.activeBattle.getStateName() !== "running") {
          uiTickAccum = 0;
          battlePanel.render(controller.getState());
          const snap = controller.activeBattle.snapshot();
          els.hpPill.textContent = `HP ${snap.player.hp}/${snap.player.maxHp}`;
          els.hpPill.className = `pill hp ${snap.player.hp / Math.max(1, snap.player.maxHp) < 0.45 ? "low" : ""}`;
        }
      }
      boardCanvas.render();
      safeBoxCanvas.render();
      relicCanvas.render();
      requestAnimationFrame(frame);
    }

    // 尝试恢复本地存档（若存在且校验通过）
    (async () => {
      try {
        const saved = localStorage.getItem(LOCAL_SAVE_KEY);
        if (saved) {
          const res = await controller.importSaveString(saved);
          if (res.ok) showToast("已自动恢复本地 SHA-256 基地存档", "good");
        }
      } catch (e) {}
      syncAll();
      requestAnimationFrame(frame);
    })();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window);
