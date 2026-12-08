/* ============================================================
 * original_restore/ui/app.js —— 原版还原轻量表现胶水层（零业务公式）
 * ============================================================ */
(function (root) {
  "use strict";

  const {
    ITEMS_DATA,
    CHARACTERS_DATA,
    FLOORS_AND_MONSTERS_DATA,
    EVENTS_DATA,
    ASSET_MANIFEST,
  } = root.OriginalData;
  const { RunController } = root.OriginalCore;
  const { BoardCanvas, BattlePanel } = root.OriginalUI;

  const controller = new RunController({
    itemsData: ITEMS_DATA,
    charactersData: CHARACTERS_DATA,
    floorsData: FLOORS_AND_MONSTERS_DATA,
    eventsData: EVENTS_DATA,
    activeItemIds: ASSET_MANIFEST ? ASSET_MANIFEST.activeItemIds : Object.keys(ITEMS_DATA.itemsById),
  });
  root.__ORIGINAL_RESTORE__ = controller;

  const $ = (id) => document.getElementById(id);
  const el = {
    phasePill: $("phasePill"),
    floorPill: $("floorPill"),
    hpPill: $("hpPill"),
    staminaPill: $("staminaPill"),
    goldPill: $("goldPill"),
    cellsPill: $("cellsPill"),
    btnUndo: $("btnUndo"),
    btnRedo: $("btnRedo"),
    btnBagsOnly: $("btnBagsOnly"),
    btnSaveModal: $("btnSaveModal"),
    btnRestart: $("btnRestart"),
    trackInfoText: $("trackInfoText"),
    btnRotate: $("btnRotate"),
    btnSwitchTrack: $("btnSwitchTrack"),
    btnToStorage: $("btnToStorage"),
    btnSellSelected: $("btnSellSelected"),
    boardCanvas: $("boardCanvas"),
    toastBar: $("toastBar"),
    inspectorBox: $("inspectorBox"),
    tempCount: $("tempCount"),
    tempTray: $("tempTray"),
    storageCount: $("storageCount"),
    storageTray: $("storageTray"),
    relicCount: $("relicCount"),
    relicTray: $("relicTray"),
    shopCard: $("shopCard"),
    shopTitle: $("shopTitle"),
    btnRefreshShop: $("btnRefreshShop"),
    refreshCostText: $("refreshCostText"),
    btnSkipBattle: $("btnSkipBattle"),
    btnStartBattle: $("btnStartBattle"),
    nextEncounterBanner: $("nextEncounterBanner"),
    standardShopGrid: $("standardShopGrid"),
    consumableShopGrid: $("consumableShopGrid"),
    battleCard: $("battleCard"),
    battleTitle: $("battleTitle"),
    btnBattlePause: $("btnBattlePause"),
    btnSettleBattle: $("btnSettleBattle"),
    battleArenaMount: $("battleArenaMount"),
    recipeList: $("recipeList"),
    btnRollbackCraft: $("btnRollbackCraft"),
    logBox: $("logBox"),
    btnClearLog: $("btnClearLog"),
    overviewMount: $("overviewMount"),
    charModal: $("charModal"),
    seedInput: $("seedInput"),
    charGrid: $("charGrid"),
    stageModal: $("stageModal"),
    stageModalBody: $("stageModalBody"),
    saveModal: $("saveModal"),
    saveTextarea: $("saveTextarea"),
    btnExportSave: $("btnExportSave"),
    btnImportSave: $("btnImportSave"),
    btnCloseSave: $("btnCloseSave"),
  };

  let inspected = null;
  let lastBattleDomSync = 0;

  function setToast(msg, cls) {
    el.toastBar.textContent = msg;
    el.toastBar.className = "toast" + (cls ? " " + cls : "");
  }

  function appendLog(text, cls) {
    const div = document.createElement("div");
    div.className = "log-line " + (cls || "log-sys");
    const prefix = controller.activeBattle ? `[${controller.activeBattle.time.toFixed(1)}s] ` : `[F${controller.floor}] `;
    div.textContent = prefix + text;
    el.logBox.appendChild(div);
    while (el.logBox.childElementCount > 160) el.logBox.removeChild(el.logBox.firstChild);
    el.logBox.scrollTop = el.logBox.scrollHeight;
  }

  function cleanText(raw) {
    return String(raw || "")
      .replace(/[#\$%!]\[\s*([^\]]+)\s*\]/g, "[$1]")
      .replace(/[#\$%!]\{([^}]+)\}/g, "$1")
      .replace(/\n/g, " / ");
  }

  function itemImgHtml(itemId, cls) {
    const src = ASSET_MANIFEST && ASSET_MANIFEST.items && ASSET_MANIFEST.items[itemId];
    if (src) return `<img class="${cls || ""}" src="${src}" alt="${itemId}">`;
    return "";
  }

  const boardView = new BoardCanvas(el.boardCanvas, {
    controller,
    assetManifest: ASSET_MANIFEST,
    onToast: setToast,
    onInspect: (info) => {
      inspected = info;
      renderInspector();
    },
    onChange: () => syncAll(),
  });

  // 订阅内核事件写入日志（EventBus 回调参数为 { type, payload }）
  controller.bus.on("run:started", ({ payload: d }) => appendLog(`开局角色【${d.characterName}】种子 ${d.seed}，初始包裹有效格 ${d.activeCells} 格`, "log-ok"));
  controller.bus.on("battle:start", ({ payload: d }) => appendLog(`=== 第 ${d.floor} 层开战：${d.encounterName}（敌 ${d.enemyCount} 名，球道 ${d.trackLength} 边）===`, "log-sys"));
  controller.bus.on("battle:trigger", ({ payload: d }) => {
    const parts = [];
    if (d.damage) parts.push(`伤害 ${d.damage}${d.crit ? "(暴击!)" : ""}`);
    if (d.armorGained) parts.push(`+${d.armorGained}甲`);
    if (d.healed) parts.push(`+${d.healed}血`);
    if (d.chained) parts.push("连锁!");
    if (parts.length) appendLog(`触发【${d.name}】→ ${parts.join(" / ")}`, d.crit ? "log-ok" : "log-sys");
  });
  controller.bus.on("battle:enemy_attack", ({ payload: d }) => appendLog(`${d.enemyName} 攻击：-${d.damage} HP${d.blocked ? ` (格挡 ${d.blocked})` : ""}`, "log-bad"));
  controller.bus.on("battle:enemy_skill", ({ payload: d }) => appendLog(`${d.enemyName} 释放技能【${d.skillName}】`, "log-warn"));
  controller.bus.on("battle:enemy_killed", ({ payload: d }) => appendLog(`★ 击败【${d.name}】`, "log-ok"));
  controller.bus.on("battle:end", ({ payload: d }) => appendLog(`=== 战斗结束：${d.outcome === "victory" ? "胜利" : "战败"}（用时 ${d.stats.duration.toFixed(1)}s，总伤 ${d.stats.totalDamage}）===`, d.outcome === "victory" ? "log-ok" : "log-bad"));
  controller.bus.on("event:resolved", ({ payload: d }) => appendLog(`事件【${d.eventName}】：${(d.logs || []).join("；") || "离开"}`, "log-ok"));

  // ==================== 按钮与快捷键 ====================
  el.btnUndo.addEventListener("click", () => {
    const r = controller.board.undo();
    if (!r.ok) setToast(r.reason, "warn"); else setToast("已撤销上一步整理", "ok");
    syncAll();
  });
  el.btnRedo.addEventListener("click", () => {
    const r = controller.board.redo();
    if (!r.ok) setToast(r.reason, "warn"); else setToast("已重做布局", "ok");
    syncAll();
  });
  el.btnBagsOnly.addEventListener("click", () => {
    boardView.bagsOnly = !boardView.bagsOnly;
    el.btnBagsOnly.textContent = `👁 只看包裹：${boardView.bagsOnly ? "开" : "关"}`;
    el.btnBagsOnly.classList.toggle("active", boardView.bagsOnly);
  });
  el.btnRotate.addEventListener("click", () => boardView.rotateActive());
  el.btnSwitchTrack.addEventListener("click", () => {
    const r = controller.board.switchTrack(controller.board.ballTrackIndex + 1);
    if (!r.ok) setToast(r.reason, "warn"); else setToast(`已切换至第 ${r.trackIndex + 1} 条球道`, "ok");
    syncAll();
  });
  el.btnToStorage.addEventListener("click", () => {
    if (!boardView.selected) return setToast("请先点击画布上的物品或空包裹", "warn");
    const r = controller.board.moveBoardItemToStorage(boardView.selected.uid);
    if (!r.ok) setToast(r.reason, "err");
    else {
      boardView.selected = null;
      boardView.picking = null;
      inspected = null;
      setToast("已收进储物格（战斗中不生效）", "ok");
    }
    syncAll();
  });
  el.btnSellSelected.addEventListener("click", () => {
    if (!boardView.selected) return setToast("请先点击选中画布上的物品或空包裹", "warn");
    const r = controller.sellItem(boardView.selected.source, boardView.selected.uid);
    if (!r.ok) setToast(r.reason, "err");
    else {
      boardView.selected = null;
      boardView.picking = null;
      inspected = null;
      setToast(`出售成功 +${r.gain}G`, "ok");
    }
    syncAll();
  });

  el.btnRefreshShop.addEventListener("click", () => {
    const r = controller.refreshShop();
    if (!r.ok) setToast(r.reason, "err");
    else setToast(`刷新商店 -${r.cost}G`, "ok");
    syncAll();
  });
  el.btnSkipBattle.addEventListener("click", () => {
    boardView.picking = null;
    const r = controller.startBattle({ skipShop: true });
    if (!r.ok) setToast(r.reason, "err");
    else setToast("跳过商店开战！胜利金币 +30%", "ok");
    syncAll();
  });
  el.btnStartBattle.addEventListener("click", () => {
    boardView.picking = null;
    const r = controller.startBattle({ skipShop: false });
    if (!r.ok) setToast(r.reason, "err");
    else setToast(`开始第 ${controller.floor} 层战斗！`, "ok");
    syncAll();
  });

  el.btnBattlePause.addEventListener("click", () => {
    const b = controller.activeBattle;
    if (!b) return;
    if (b.state === "running") b.pause();
    else if (b.state === "paused") b.resume();
    syncAll();
  });
  document.querySelectorAll(".speed-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!controller.activeBattle) return;
      controller.activeBattle.setSpeedScale(Number(btn.dataset.speed));
      syncAll();
    });
  });
  el.btnSettleBattle.addEventListener("click", () => {
    const r = controller.settleBattleResult();
    if (!r.ok) setToast(r.reason, "err");
    syncAll();
  });

  el.btnRollbackCraft.addEventListener("click", () => {
    boardView.cancelPick();
    syncAll();
  });
  el.btnClearLog.addEventListener("click", () => { el.logBox.innerHTML = ""; });
  el.btnRestart.addEventListener("click", () => {
    boardView.picking = null;
    boardView.selected = null;
    inspected = null;
    controller.restartToSelect();
    syncAll();
  });

  // 存档弹窗
  el.btnSaveModal.addEventListener("click", () => {
    el.saveModal.classList.remove("hidden");
  });
  el.btnCloseSave.addEventListener("click", () => {
    el.saveModal.classList.add("hidden");
  });
  el.btnExportSave.addEventListener("click", async () => {
    if (!controller.character) return setToast("请先选择角色开局再导出存档", "warn");
    const pkt = await controller.exportSavePacket(root.SaveKit.browserAdapter);
    el.saveTextarea.value = JSON.stringify(pkt, null, 2);
    setToast(`存档已导出（SHA-256: ${pkt.sha256.slice(0, 12)}…）`, "ok");
  });
  el.btnImportSave.addEventListener("click", async () => {
    try {
      const pkt = JSON.parse(el.saveTextarea.value.trim());
      const res = await controller.importSavePacket(pkt, root.SaveKit.browserAdapter);
      if (!res.ok) return setToast(`导入失败：${res.reason}`, "err");
      boardView.picking = null;
      boardView.selected = null;
      el.saveModal.classList.add("hidden");
      setToast(`存档恢复成功：第 ${controller.floor} 层 / ${controller.gold}G`, "ok");
      syncAll();
    } catch (e) {
      setToast(`存档 JSON 格式错误：${e.message}`, "err");
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const k = e.key.toLowerCase();
    if (k === "r" && controller.phase === "shop") {
      e.preventDefault();
      boardView.rotateActive();
    } else if (k === "escape") {
      boardView.cancelPick();
    } else if (e.code === "Space" && controller.phase === "battle" && controller.activeBattle) {
      e.preventDefault();
      if (controller.activeBattle.state === "running") controller.activeBattle.pause();
      else if (controller.activeBattle.state === "paused") controller.activeBattle.resume();
      syncAll();
    }
  });

  // ==================== 渲染各区块 ====================
  function renderCharacterModal(state) {
    if (state.phase !== "character_select") {
      el.charModal.classList.add("hidden");
      return;
    }
    el.charModal.classList.remove("hidden");
    el.charGrid.innerHTML = "";
    for (const ch of state.characters) {
      const avatar = ASSET_MANIFEST && ASSET_MANIFEST.characters && ASSET_MANIFEST.characters[ch.id] && ASSET_MANIFEST.characters[ch.id].avatar;
      const startBagNames = ch.initialItems
        .filter((x) => x.placement === "bag")
        .map((x) => (ITEMS_DATA.itemsById[x.id] ? ITEMS_DATA.itemsById[x.id].name : x.id))
        .join(" + ");
      const card = document.createElement("div");
      card.className = "char-card";
      card.innerHTML = `
        <div class="char-card-head">
          ${avatar ? `<img src="${avatar}" alt="${ch.name}">` : ""}
          <div>
            <strong style="font-size:15px">${ch.name}</strong>
            <div class="hint">HP ${ch.initialHealth} · 耐力 ${ch.initialMaxStamina} · 金币 ${ch.initialGold}G · 球速 ${ch.initialBallSpeed}</div>
            <div class="hint">起始包裹：${startBagNames}</div>
          </div>
        </div>
        <div class="hint">${ch.description}</div>
        <button class="primary">选择【${ch.name}】开始首章</button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        const seed = el.seedInput.value.trim() || "bbdl-restore-001";
        controller.selectCharacterAndStart(ch.id, seed);
        setToast(`已选择【${ch.name}】，初始可用 ${controller.board.getActiveCellCount()} 格！`, "ok");
        syncAll();
      });
      el.charGrid.appendChild(card);
    }
  }

  function renderInspector() {
    if (!inspected || !inspected.item) {
      el.inspectorBox.innerHTML = `<div class="hint">点击任意包裹、装备、商品或遗物查看原版属性、形状与 Buff 接线。</div>`;
      return;
    }
    const inst = inspected.item;
    const def = controller.itemsById[inst.id];
    if (!def) return;
    const desc = cleanText(def.effectDescription || def.description || "");
    const packs = controller.board.getBuffTopologyPreview().packages[inst.uid];
    const buffStr = packs ? Object.entries(packs).map(([k, v]) => `${k}+${v}`).join(" / ") : "";
    el.inspectorBox.innerHTML = `
      <div class="ins-head">
        <div class="ins-title">
          ${itemImgHtml(def.id, "ins-img")}
          <span>${def.name}</span>
          <span class="tag rar-${def.rarity || "common"}">${def.rarity || "common"}</span>
          <span class="tag">${def.type}</span>
          <span class="hint">价值 ${def.price || 6}G（售 ${controller.shopEngine.getSellValue(def.id)}G）</span>
        </div>
      </div>
      <div class="hint">${desc || "无额外说明"}</div>
      ${buffStr ? `<div style="color:#fde047;font-size:11.5px;margin-top:3px">已连接 Buff 增益：${buffStr}</div>` : ""}
    `;
  }

  function renderTray(trayEl, list, source) {
    trayEl.innerHTML = "";
    if (!list.length) {
      trayEl.innerHTML = `<span class="hint" style="padding:6px">空</span>`;
      return;
    }
    for (const inst of list) {
      const def = controller.itemsById[inst.id];
      if (!def) continue;
      const chip = document.createElement("div");
      const isPicked = boardView.picking && boardView.picking.uid === inst.uid;
      chip.className = "item-chip" + (isPicked ? " picked" : "");
      chip.innerHTML = `
        ${itemImgHtml(def.id)}
        <div class="item-chip-info">
          <span class="item-chip-name">${def.name}</span>
          <span class="item-chip-meta">${def.type} · ${def.rarity || "common"}</span>
        </div>
        ${source === "temporary" ? `<button class="mini-btn btn-mv">存格</button>` : ""}
        ${def.type === "consumable" && Array.isArray(def.consumableEffects) && controller.phase === "shop" && def.consumableUsage !== "battle" ? `<button class="mini-btn ok btn-use">使用</button>` : ""}
        ${source !== "relics" && controller.phase === "shop" ? `<button class="mini-btn btn-auto">自动摆</button>` : ""}
        ${source !== "relics" && controller.phase === "shop" ? `<button class="mini-btn warn btn-sell">卖</button>` : ""}
      `;
      chip.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        inspected = { source, item: inst };
        renderInspector();
        if (source === "storage" || source === "temporary") {
          boardView.startPickFromTray(source, inst);
          syncAll();
        }
      });
      const useBtn = chip.querySelector(".btn-use");
      if (useBtn) {
        useBtn.addEventListener("click", () => {
          const r = controller.useConsumable(source, inst.uid);
          if (!r.ok) setToast(r.reason, "err");
          else setToast(`使用【${r.name}】：${(r.notes || []).join(" / ") || "生效"}`, "ok");
          syncAll();
        });
      }
      const mvBtn = chip.querySelector(".btn-mv");
      if (mvBtn) {
        mvBtn.addEventListener("click", () => {
          const r = controller.board.moveTemporaryToStorage(inst.uid);
          if (!r.ok) setToast(r.reason, "err"); else setToast(`【${def.name}】已移入储物格`, "ok");
          syncAll();
        });
      }
      const autoBtn = chip.querySelector(".btn-auto");
      if (autoBtn) {
        autoBtn.addEventListener("click", () => {
          const fit = controller.board.findFirstFitOnBoard(def.id, true);
          if (!fit) return setToast(`画布当前放不下【${def.name}】（请先购买包裹扩格或腾出位置）`, "warn");
          const r = controller.board.placeFromTray(source, inst.uid, fit.x, fit.y, fit.rotation);
          if (!r.ok) setToast(r.reason, "err"); else setToast(`已自动摆放【${def.name}】`, "ok");
          syncAll();
        });
      }
      const sellBtn = chip.querySelector(".btn-sell");
      if (sellBtn) {
        sellBtn.addEventListener("click", () => {
          const r = controller.sellItem(source, inst.uid);
          if (!r.ok) setToast(r.reason, "err"); else setToast(`出售【${def.name}】+${r.gain}G`, "ok");
          syncAll();
        });
      }
      trayEl.appendChild(chip);
    }
  }

  function renderShop(state) {
    const inShop = state.phase === "shop";
    el.shopCard.classList.toggle("hidden", !inShop);
    if (!inShop) return;

    el.refreshCostText.textContent = state.refreshCost;
    el.btnSkipBattle.disabled = !state.canSkipShop;
    const enc = state.nextEncounter;
    el.nextEncounterBanner.textContent = enc
      ? `下场敌情 [${enc.category.toUpperCase()}]：${enc.name}（${enc.enemies.map((e) => `${e.name} HP${e.maxHp}/攻${e.damage}`).join(" + ")}）`
      : "";

    const renderShelf = (gridEl, slots) => {
      gridEl.innerHTML = "";
      for (const s of slots) {
        const def = controller.itemsById[s.id];
        if (!def) continue;
        const card = document.createElement("div");
        card.className = `shop-card ${s.sold ? "sold" : ""} ${s.locked ? "locked" : ""}`;
        card.innerHTML = `
          <div class="shop-card-top">
            ${itemImgHtml(def.id)}
            <div style="min-width:0">
              <div style="font-weight:700;font-size:12px">${def.name}</div>
              <div><span class="tag rar-${s.rarity}">${s.rarity}</span> <span class="tag">${def.type}</span></div>
            </div>
          </div>
          <div class="shop-card-desc">${cleanText(def.effectDescription || def.description || "").slice(0, 48)}</div>
          <div class="btn-row" style="justify-content:space-between;margin-top:auto">
            <button class="mini-btn ${s.locked ? "warn" : ""} btn-lock" ${s.sold ? "disabled" : ""}>${s.locked ? "🔒已锁" : "🔓锁"}</button>
            <button class="mini-btn primary btn-buy" ${s.sold || state.gold < s.price ? "disabled" : ""}>${s.sold ? "已售" : `买 ${s.price}G`}</button>
          </div>
        `;
        card.addEventListener("click", (e) => {
          if (e.target.closest("button")) return;
          inspected = { source: "shop", item: { uid: `shop_${s.slotIndex}`, id: s.id } };
          renderInspector();
        });
        card.querySelector(".btn-lock").addEventListener("click", () => {
          controller.toggleLockShopSlot(s.slotIndex);
          syncAll();
        });
        card.querySelector(".btn-buy").addEventListener("click", () => {
          const r = controller.buyShopSlot(s.slotIndex, "temporary");
          if (!r.ok) setToast(r.reason, "err");
          else setToast(`购入【${def.name}】至临时区（请摆入画布或移入储物格）`, "ok");
          syncAll();
        });
        gridEl.appendChild(card);
      }
    };

    renderShelf(el.standardShopGrid, state.shopSlots.filter((s) => s.shelf === "standard"));
    renderShelf(el.consumableShopGrid, state.shopSlots.filter((s) => s.shelf === "consumable"));
  }

  function renderRecipes(state) {
    el.btnRollbackCraft.classList.toggle("hidden", !state.board.craftActive);
    el.recipeList.innerHTML = "";
    if (!state.recipes.length) {
      el.recipeList.innerHTML = `<div class="hint" style="padding:6px">暂未发现可用配方（持有任一原版配方原料后自动浮现）</div>`;
      return;
    }
    for (const r of state.recipes.slice(0, 12)) {
      const def = controller.itemsById[r.resultId];
      const ingNames = r.ingredients.map((id) => (controller.itemsById[id] ? controller.itemsById[id].name : id)).join(" + ");
      const row = document.createElement("div");
      row.className = "recipe-row" + (r.canCraft ? " ready" : "");
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;min-width:0">
          ${itemImgHtml(r.resultId, "ins-img")}
          <div>
            <strong>${def ? def.name : r.resultId}</strong> <span class="tag">${def ? def.type : ""}</span>
            <div class="hint">原料：${ingNames}</div>
          </div>
        </div>
        <button class="mini-btn ${r.canCraft ? "ok" : ""}" ${!r.canCraft || state.phase !== "shop" || state.board.craftActive ? "disabled" : ""}>合成</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        const res = controller.board.beginCraft(r.resultId);
        if (!res.ok) return setToast(res.reason, "err");
        if (def && def.type === "relic") {
          controller.board.commitCraftToStorage();
          setToast(`已合成遗物【${def.name}】并装备至遗物栏！`, "ok");
        } else {
          boardView.startPickCraftResult(r);
        }
        syncAll();
      });
      el.recipeList.appendChild(row);
    }
  }

  function renderBattleSection(state) {
    const inBattle = state.phase === "battle" && state.battle;
    el.battleCard.classList.toggle("hidden", !inBattle);
    if (!inBattle) {
      el.overviewMount.innerHTML = "";
      return;
    }
    const b = state.battle;
    el.battleTitle.textContent = `⚔ 第 ${state.floor} 层战斗（${b.state === "running" ? "进行中" : b.state === "paused" ? "已暂停" : b.state === "victory" ? "胜利！" : "战败"}）`;
    el.btnBattlePause.textContent = b.state === "paused" ? "▶ 继续" : "⏸ 暂停";
    el.btnSettleBattle.classList.toggle("hidden", b.state !== "victory" && b.state !== "defeat");
    document.querySelectorAll(".speed-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.speed) === b.speedScale);
    });
    BattlePanel.renderBattleArena(el.battleArenaMount, state, ASSET_MANIFEST, (enemyUid) => {
      if (controller.activeBattle) {
        controller.activeBattle.selectEnemy(enemyUid);
        syncBattleOnly();
      }
    });
    BattlePanel.renderDataOverview(el.overviewMount, b);
  }

  function renderStageModal(state) {
    if (!["reward", "rest", "event", "victory", "defeat"].includes(state.phase)) {
      el.stageModal.classList.add("hidden");
      return;
    }
    el.stageModal.classList.remove("hidden");

    if (state.phase === "reward") {
      const cards = state.pendingRewards
        .map((r) => {
          const def = controller.itemsById[r.id];
          const done = r.claimed || r.recycled;
          return `
            <div class="shop-card ${done ? "sold" : ""}">
              <div class="shop-card-top">
                ${itemImgHtml(r.id)}
                <div><strong>${def ? def.name : r.id}</strong><div class="hint">${def ? def.type : ""} · ${r.rarity}</div></div>
              </div>
              <div class="shop-card-desc">${cleanText(def ? def.effectDescription || def.description : "").slice(0, 52)}</div>
              <div class="btn-row" style="justify-content:space-between">
                <button class="mini-btn ok btn-claim" data-idx="${r.rewardIndex}" ${done ? "disabled" : ""}>收进储物格</button>
                <button class="mini-btn warn btn-recycle" data-idx="${r.rewardIndex}" ${done ? "disabled" : ""}>回收 +${controller.shopEngine.getSellValue(r.id)}G</button>
              </div>
            </div>
          `;
        })
        .join("");
      el.stageModalBody.innerHTML = `
        <h2 style="color:#4ade80;margin:0 0 6px">🏆 第 ${state.floor} 层战斗胜利！（获得 +${state.pendingRewardGold}G）</h2>
        <div class="hint" style="margin-bottom:10px">领取战利品进储物格或直接回收变现，完成后进入休整阶段。</div>
        <div class="shop-grid">${cards}</div>
        <div class="btn-row" style="justify-content:flex-end;margin-top:12px">
          <button id="btnFinishReward" class="primary">进入休整阶段 →</button>
        </div>
      `;
      el.stageModalBody.querySelectorAll(".btn-claim").forEach((btn) => {
        btn.addEventListener("click", () => {
          controller.claimRewardItem(Number(btn.dataset.idx), "storage");
          syncAll();
        });
      });
      el.stageModalBody.querySelectorAll(".btn-recycle").forEach((btn) => {
        btn.addEventListener("click", () => {
          controller.recycleRewardItem(Number(btn.dataset.idx));
          syncAll();
        });
      });
      $("btnFinishReward").addEventListener("click", () => {
        controller.finishRewardStage();
        syncAll();
      });
      return;
    }

    if (state.phase === "rest") {
      const optsHtml = state.restOptions
        .map((o) => `<button class="choice-btn" data-rest="${o.id}"><strong>${o.name}</strong> — ${o.desc}</button>`)
        .join("");
      el.stageModalBody.innerHTML = `
        <h2 style="color:#38bdf8;margin:0 0 6px">🏕 休整营地（第 ${state.floor} 层完毕）</h2>
        <div class="hint">原版休整三选一：回复生命、锻炼耐力或冥想提升生命上限。</div>
        <div class="choice-list">${optsHtml}</div>
      `;
      el.stageModalBody.querySelectorAll("[data-rest]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const r = controller.chooseRest(btn.dataset.rest);
          if (r.ok) setToast(`休整完成：${r.detail || ""}`, "ok");
          syncAll();
        });
      });
      return;
    }

    if (state.phase === "event" && state.activeEvent) {
      const ev = state.activeEvent;
      const optsHtml = ev.options
        .map((o) => `<button class="choice-btn" data-evopt="${o.id}">${o.label}</button>`)
        .join("");
      el.stageModalBody.innerHTML = `
        <h2 style="color:#c084fc;margin:0 0 6px">🎲 地牢事件 · ${ev.name}</h2>
        <div class="hint" style="margin-bottom:8px">${ev.description}</div>
        <div class="choice-list">${optsHtml}</div>
      `;
      el.stageModalBody.querySelectorAll("[data-evopt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const r = controller.chooseEventOption(btn.dataset.evopt);
          if (!r.ok) setToast(r.reason, "err");
          else setToast(r.note || "事件已结束", "ok");
          syncAll();
        });
      });
      return;
    }

    const isWin = state.phase === "victory";
    el.stageModalBody.innerHTML = `
      <h2 style="color:${isWin ? "#4ade80" : "#f87171"};margin:0 0 6px">${isWin ? "🎉 恭喜通关首章 10 层 Boss！" : `💀 倒在第 ${state.floor} 层`}</h2>
      <div class="hint" style="margin-bottom:10px">本次共经历 ${state.battleHistory.length} 场战斗，剩余金币 ${state.gold}G，画布铺设包裹格 ${state.board.activeCells} 格。</div>
      <div class="btn-row" style="justify-content:flex-end">
        <button id="btnRunAgain" class="primary">重新选择角色开局</button>
      </div>
    `;
    $("btnRunAgain").addEventListener("click", () => {
      controller.restartToSelect();
      syncAll();
    });
  }

  function syncBattleOnly() {
    const state = controller.getState();
    el.hpPill.textContent = `HP ${state.battle ? state.battle.player.hp : state.playerHp}/${state.playerMaxHp}`;
    el.staminaPill.textContent = `耐力 ${state.battle ? state.battle.player.stamina : state.maxStamina}`;
    renderBattleSection(state);
  }

  function syncAll() {
    const state = controller.getState();
    const phaseLabel = {
      character_select: "选角开局",
      shop: "商店整备",
      battle: "实时球道战斗",
      reward: "战利品结算",
      rest: "休整营地",
      event: "地牢事件",
      victory: "首章通关",
      defeat: "挑战失败",
    }[state.phase] || state.phase;

    el.phasePill.textContent = phaseLabel;
    el.floorPill.textContent = `第 ${state.floor} / ${state.maxFloor} 层`;
    el.hpPill.textContent = `HP ${state.playerHp}/${state.playerMaxHp}`;
    el.staminaPill.textContent = `耐力 ${state.maxStamina}`;
    el.goldPill.textContent = `💰 ${state.gold}G`;
    el.cellsPill.textContent = `包裹可用 ${state.board.activeCells} 格（已占 ${state.board.occupiedCells}）`;

    const tracks = state.board.tracks;
    const curLen = tracks[state.board.ballTrackIndex] ? tracks[state.board.ballTrackIndex].length : 0;
    el.trackInfoText.textContent = `轨道 ${tracks.length} 条 · 主轨 ${curLen} 边`;

    el.btnUndo.disabled = !state.board.canUndo || state.phase !== "shop";
    el.btnRedo.disabled = !state.board.canRedo || state.phase !== "shop";

    el.tempCount.textContent = `(${state.board.containers.temporary.length})`;
    el.tempTray.classList.toggle("temp-warn", state.board.containers.temporary.length > 0);
    el.storageCount.textContent = `(${state.board.containers.storage.length})`;
    el.relicCount.textContent = `(${state.board.containers.relics.length})`;

    renderTray(el.tempTray, state.board.containers.temporary, "temporary");
    renderTray(el.storageTray, state.board.containers.storage, "storage");
    renderTray(el.relicTray, state.board.containers.relics, "relics");
    renderInspector();
    renderShop(state);
    renderRecipes(state);
    renderBattleSection(state);
    renderCharacterModal(state);
    renderStageModal(state);
  }

  // 主帧循环（驱动实时战斗与 Canvas 光球渲染）
  let lastTs = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;

    if (controller.phase === "battle" && controller.activeBattle && controller.activeBattle.state === "running") {
      controller.stepBattle(dt);
      if (now - lastBattleDomSync > 90 || controller.activeBattle.state !== "running") {
        lastBattleDomSync = now;
        syncBattleOnly();
      }
    }
    boardView.render();
    requestAnimationFrame(frame);
  }

  syncAll();
  requestAnimationFrame(frame);
})(typeof window !== "undefined" ? window : globalThis);
