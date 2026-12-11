/* ============================================================
 * extraction_mvp/ui/base_and_raid_ui.js —— 基地四工作区与探索撤离看板渲染器
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionUI = root.ExtractionUI || {};
  root.ExtractionUI.BaseAndRaidUI = api.BaseAndRaidUI;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class BaseAndRaidUI {
    constructor(opts) {
      this.controller = opts.controller;
      this.assetManifest = opts.assetManifest || { items: {} };
      this.els = opts.els;
      this.drag = opts.drag;
      this.boardCanvas = opts.boardCanvas;
      this.relicCanvas = opts.relicCanvas;
      this.onInspect = opts.onInspect || function () {};
      this.onToast = opts.onToast || function () {};
      this.onSound = opts.onSound || function () {};
      this.onChange = opts.onChange || function () {};
      this.activeBaseTab = "zones";
    }

    _thumbHtml(def) {
      if (!def) return `<span class="tray-thumb">?</span>`;
      if (def.type === "material" || def.type === "blueprint") {
        return `<span class="tray-thumb" style="background:${def.color || "#334155"}">${def.icon || (def.type === "blueprint" ? "📜" : "◆")}</span>`;
      }
      const url = this.assetManifest.items && this.assetManifest.items[def.id];
      if (url) {
        return `<img class="tray-thumb" src="${url}" alt="${def.name}" onerror="this.outerHTML='<span class=tray-thumb>⚔</span>'">`;
      }
      return `<span class="tray-thumb">⚔</span>`;
    }

    _formatCounts(countMap) {
      return Object.entries(countMap || {})
        .filter(([, n]) => n > 0)
        .map(([id, n]) => {
          const def = this.controller.itemsById[id];
          return `${def ? (def.icon || "") + def.name : id}×${n}`;
        })
        .join("、");
    }

    // 本趟风险/保底汇总：画布+储物+临时区里的蓝图/原素材/装备为「战败即丢」，安全箱内为保底。
    _raidRiskSummary(state) {
      const cnt = (arr, pred) => arr.filter((x) => {
        const def = this.controller.itemsById[x.id];
        return def && pred(def);
      }).length;
      const risk = ["items", "storage", "temporary"].reduce((acc, k) => {
        const arr = state.board.containers[k] || [];
        acc.bp += cnt(arr, (d) => d.type === "blueprint");
        acc.mat += cnt(arr, (d) => d.type === "material");
        acc.gear += cnt(arr, (d) => d.type !== "material" && d.type !== "blueprint");
        return acc;
      }, { bp: 0, mat: 0, gear: 0 });
      const safe = state.safeBox ? state.safeBox.items || [] : [];
      return {
        risk,
        safeBp: cnt(safe, (d) => d.type === "blueprint"),
        safeMat: cnt(safe, (d) => d.type === "material"),
      };
    }

    renderTrays(state) {
      const el = this.els.tempTray;
      const items = state.board.containers.temporary;
      this.els.tempCount.textContent = `${items.length} 件`;
      this.els.storageCount.textContent = `${state.board.storageUsedCells}/${state.board.storageMaxCells}格 (${state.board.storageCols}×${state.board.storageRows})`;

      if (!items.length) {
        el.innerHTML = `<div class="hint" style="grid-column:1/-1;padding:6px">空（整理背包时，可直接把放不下的物品拖进此框暂存）</div>`;
        return;
      }

      el.innerHTML = items.map((inst) => {
        const def = this.controller.itemsById[inst.id];
        if (!def) return "";
        const canHealField = (state.phase === "explore" || state.phase === "loot") && def.type === "consumable"
          && (def.consumableEffects || []).some((e) => e.type === "heal" || e.type === "max_hp");
        const salvPrev = state.phase === "base" && def.type !== "material" && def.type !== "blueprint" ? this.controller.previewSalvage(def.id) : null;
        const canSafeBox = def.type !== "bag" && state.phase !== "battle";
        const safeBoxFits = canSafeBox && Boolean(this.controller.findFirstFitSafeBox(def.id));
        const storageFits = Boolean(this.controller.board.findFirstFitStorage(def.id));
        return `
          <div class="tray-item rarity-${def.rarity || "common"} ${def.type === "blueprint" ? "type-blueprint" : ""}" data-tray-src="temporary" data-tray-uid="${inst.uid}" data-tray-id="${def.id}" data-tray-rot="${inst.rotation || 0}">
            <div class="tray-head">${this._thumbHtml(def)}<span>${def.name}</span></div>
            <div class="tray-meta">${def.type === "blueprint" ? "📜 蓝图卷轴（带出才解锁）" : (def.type === "material" ? "原素材(1×1)" : `${def.type} · 按住拖拽`)}</div>
            <div class="tray-actions">
              ${canSafeBox ? `<button class="mini-btn good" data-act="to_safebox" ${safeBoxFits ? "" : "disabled"} title="${safeBoxFits ? "放入加密安全箱（战败100%保留）" : "加密安全箱空间不足"}">🔐 安全箱</button>` : ""}
              ${def.type === "relic"
                ? `<button class="mini-btn primary" data-act="equip_relic">装备遗物</button>`
                : `<button class="mini-btn primary" data-act="pick">拿去摆放</button>`}
              <button class="mini-btn" data-act="to_storage" ${storageFits ? "" : "disabled"} title="${storageFits ? "自动放入 2D 随身储物格" : "2D 随身储物格空间不足"}">收储物</button>
              ${canHealField ? `<button class="mini-btn good" data-act="use_field">服用</button>` : ""}
              ${state.phase === "base" && def.type !== "blueprint" ? `<button class="mini-btn" data-act="to_warehouse">入库</button>` : ""}
              ${salvPrev && salvPrev.ok ? `<button class="mini-btn warn" data-act="salvage" title="返还：${this._formatCounts(salvPrev.yieldCounts)}">拆解</button>` : ""}
              ${state.phase !== "battle" ? `<button class="mini-btn bad" data-act="discard">丢弃</button>` : ""}
            </div>
          </div>
        `;
      }).join("");

      el.querySelectorAll(".tray-item").forEach((card) => {
        const src = card.dataset.traySrc;
        const uid = card.dataset.trayUid;
        const id = card.dataset.trayId;
        const rot = Number(card.dataset.trayRot) || 0;

        card.addEventListener("pointerdown", (ev) => {
          if (ev.button !== 0 || ev.target.closest("button")) return;
          if (this.drag && this.drag.active && this.drag.active.mode === "click") return;
          if (this.controller.phase === "battle") return;
          ev.preventDefault();
          this.drag.beginPointerDrag({
            source: src,
            uid,
            itemId: id,
            rotation: rot,
            onClick: () => this.onInspect(id, src, uid),
          }, ev);
        });

        card.onclick = (ev) => {
          const btn = ev.target.closest("button");
          if (!btn) {
            this.onInspect(id, src, uid);
            return;
          }
          ev.stopPropagation();
          const act = btn.dataset.act;
          if (act === "to_safebox") {
            const res = this.controller.moveToSafeBox(src, uid);
            if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
            else { this.onSound("place"); this.onToast(`已将【${this.controller.itemsById[id]?.name}】锁入加密安全箱（战败 100% 保留）！`, "good"); this.onChange(); }
          } else if (act === "pick") {
            this.drag.startClickPick({ source: src, uid, itemId: id, rotation: rot });
          } else if (act === "equip_relic") {
            const res = this.controller.placeRelicFromTray(src, uid);
            if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
            else { this.onSound("place"); this.onChange(); }
          } else if (act === "to_storage") {
            const res = this.controller.moveTempToStorage(uid);
            if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
            else { this.onSound("place"); this.onChange(); }
          } else if (act === "to_warehouse") {
            const res = this.controller.moveBoardOrPouchToWarehouse(src, uid);
            if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
            else { this.onSound("place"); this.onChange(); }
          } else if (act === "use_field") {
            const res = this.controller.useFieldConsumable(src, uid);
            if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
            else { this.onSound("heal"); this.onToast(`服用了补给，恢复 ${res.healed} HP！`, "good"); this.onChange(); }
          } else if (act === "salvage") {
            const res = this.controller.salvageItem(src, uid);
            if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
            else {
              this.onSound("salvage");
              this.onToast(`折旧拆解【${res.itemName}】成功，入库：${this._formatCounts(res.yieldCounts)}`, "good");
              this.onChange();
            }
          } else if (act === "discard") {
            const res = this.controller.discardItem(src, uid);
            if (!res.ok) this.onToast(res.reason, "warn");
            else this.onChange();
          }
        };
      });
    }

    renderRecipes(containerEl, state, craftableOnly) {
      const list = craftableOnly ? state.recipes.filter((r) => r.canCraft) : state.recipes;
      if (!list.length) {
        containerEl.innerHTML = `<div class="hint" style="padding:8px">当前暂无满足原料条件的已解锁配方（继续探索搜刮原素材与配方卷轴！）</div>`;
        return;
      }
      containerEl.innerHTML = list.map((r) => {
        const resDef = this.controller.itemsById[r.resultId];
        const ingCounts = {};
        for (const id of r.ingredients) ingCounts[id] = (ingCounts[id] || 0) + 1;
        const ingHtml = Object.entries(ingCounts).map(([id, n]) => {
          const d = this.controller.itemsById[id];
          return `<span class="cost-pill">${d ? (d.icon || "") + d.name : id}×${n}</span>`;
        }).join("");
        return `
          <div class="recipe-card ${r.canCraft ? "craftable" : ""}">
            <div class="recipe-head">
              <div style="display:flex;align-items:center;gap:6px">${this._thumbHtml(resDef)}<span>${r.name}</span></div>
              <span class="zone-tag">${r.rarity}</span>
            </div>
            <div class="recipe-ings">${ingHtml}</div>
            <div class="btn-row" style="margin-top:2px">
              <button class="mini-btn ${r.canCraft ? "good" : ""}" data-craft-auto="${r.resultId}" ${r.canCraft ? "" : "disabled"}>合成并入包</button>
              <button class="mini-btn" data-craft-temp="${r.resultId}" ${r.canCraft ? "" : "disabled"}>合到临时区</button>
            </div>
          </div>
        `;
      }).join("");

      containerEl.querySelectorAll("[data-craft-auto]").forEach((btn) => {
        btn.onclick = () => this._doCraft(btn.dataset.craftAuto, true);
      });
      containerEl.querySelectorAll("[data-craft-temp]").forEach((btn) => {
        btn.onclick = () => this._doCraft(btn.dataset.craftTemp, false);
      });
    }

    _doCraft(recipeId, autoPlace) {
      const res = this.controller.craftRecipe(recipeId, { autoPlace });
      if (!res.ok) {
        this.onToast(res.reason, "warn");
        this.onSound("error");
      } else {
        this.onSound("craft");
        this.onToast(
          `合成【${this.controller.itemsById[res.resultId]?.name || res.resultId}】成功${res.autoPlaced ? "并已自动摆入画布！" : "，请从临时区拖入画布！"}`,
          "good"
        );
        this.onChange();
      }
    }

    renderBase(state) {
      const b = state.base;
      const bon = state.bonuses;
      this.els.baseStatsText.textContent =
        `出征 ${b.stats.raidsStarted} · 撤离 ${(b.stats.raidsEscapedInBattle || 0) + (b.stats.raidsExtracted || 0)} · 拆解率 ${Math.round(bon.salvageRate * 100)}% · 科技 ${bon.unlockedTechCount}/${bon.totalTechCount} · 球道 ◉${state.board.activeTriggers}/${state.board.activeTrackEdges}边${state.board.activeTriggers === 0 ? " · ⚠️ 无触发孔：武器未贴合球道，开战零输出！" : ""}`;

      // Tabs visibility
      this.els.baseTabs.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === this.activeBaseTab);
      });
      this.els.tabZones.classList.toggle("hidden", this.activeBaseTab !== "zones");
      this.els.tabTech.classList.toggle("hidden", this.activeBaseTab !== "tech");
      this.els.tabBank.classList.toggle("hidden", this.activeBaseTab !== "bank");
      this.els.tabCraft.classList.toggle("hidden", this.activeBaseTab !== "craft");

      // Tab 1: Zones
      this.els.zoneGrid.innerHTML = state.zones.map((z) => `
        <div class="zone-card ${z.id === state.selectedZoneId ? "selected" : ""} ${!z.unlocked ? "locked" : ""}" data-zone-id="${z.id}">
          <div class="zone-title">
            <span>${z.icon} ${z.name}</span>
            ${!z.unlocked
              ? `<span class="zone-tag lock">🔒 需「${z.unlockTechName}」</span>`
              : (z.hasBoss ? `<span class="zone-tag boss">👑 ${z.bossName}</span>` : `<span class="zone-tag">已开放</span>`)}
          </div>
          <div class="zone-sub">${z.subtitle}</div>
          <div class="zone-sub" style="color:#93c5fd;margin-top:4px">${z.recommendedLabel}</div>
        </div>
      `).join("");
      this.els.zoneGrid.querySelectorAll("[data-zone-id]").forEach((el) => {
        el.onclick = () => {
          const res = this.controller.selectZone(el.dataset.zoneId);
          if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
          else this.onChange();
        };
      });

      const dp = state.dropProfile;
      this.els.dropProfileBox.innerHTML = `
        <div style="font-weight:700;margin-bottom:3px">📊 当前选区配方掉落概率分布（受基地「秘典测绘」科技调控）</div>
        <div>搜刮触发率 <b>${Math.round(dp.scavengeChance * 100)}%</b> · 战斗触发率 <b>${Math.round(dp.battleChance * 100)}%</b> ｜
        稀有度权重：COMMON <b>${Math.round(dp.ratios.common * 100)}%</b> / RARE <b>${Math.round(dp.ratios.rare * 100)}%</b> / EPIC <b>${Math.round(dp.ratios.epic * 100)}%</b></div>
        <div class="hint" style="margin-top:3px">前期固定保底顺序：生命药水 → 便携口袋 → 圆盾 → 短刀（已掌握配方自动去重不重复掉落）。</div>
      `;

      // Tab 2: Tech Tree
      const nodesByBranch = {};
      for (const n of b.techNodes) {
        if (!nodesByBranch[n.branch]) nodesByBranch[n.branch] = [];
        nodesByBranch[n.branch].push(n);
      }
      this.els.techBranches.innerHTML = b.techBranches.map((br) => {
        const list = (nodesByBranch[br.id] || []).sort((a, c) => a.tier - c.tier);
        return `
          <div class="tech-branch">
            <div class="tech-branch-head"><span>${br.icon} ${br.name}</span><span class="hint">${br.desc}</span></div>
            <div class="tech-tier-row">
              ${list.map((n) => {
                const costHtml = Object.entries(n.cost).map(([mid, need]) => {
                  const have = b.materialBank[mid] || 0;
                  const mdef = this.controller.itemsById[mid];
                  return `<span class="cost-pill ${have >= need ? "ok" : "miss"}">${mdef ? (mdef.icon || "") + mdef.short : mid} ${have}/${need}</span>`;
                }).join("");
                return `
                  <div class="tech-node ${n.unlocked ? "done" : (n.canResearch ? "ready" : "")}">
                    <div>
                      <div class="tech-node-name"><span>${n.icon} T${n.tier} ${n.name}</span><span>${n.unlocked ? "✅" : `新图+${n.unlearnedRecipeCount}`}</span></div>
                      <div class="hint" style="margin:4px 0">${n.summary}</div>
                      <div class="tech-cost">${costHtml}</div>
                    </div>
                    <button class="mini-btn ${n.unlocked ? "" : (n.canResearch ? "good" : "")}" data-tech-id="${n.id}" ${n.canResearch ? "" : "disabled"}>
                      ${n.unlocked ? "已建成" : (n.canResearch ? "🔨 立即建设" : (n.blockReason || "条件不足"))}
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }).join("");

      this.els.techBranches.querySelectorAll("[data-tech-id]").forEach((btn) => {
        btn.onclick = () => {
          const res = this.controller.researchTech(btn.dataset.techId);
          if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
          else {
            this.onSound("tech");
            const extra = res.duplicateRefundMaterial ? `（重复蓝图补偿 +1 ${this.controller.itemsById[res.duplicateRefundMaterial]?.name}）` : "";
            this.onToast(`基地设施【${res.node.name}】建成！新掌握 ${res.newlyUnlockedRecipes.length} 张蓝图${extra}`, "good");
            this.onChange();
          }
        };
      });

      // Tab 3: Material Bank & Warehouse with 50%/65% Salvage
      this.els.salvageRateLabel.textContent = `${Math.round(bon.salvageRate * 100)}%`;
      this.els.matBankStrip.innerHTML = this.controller.rawMaterialIds.map((mid) => {
        const def = this.controller.itemsById[mid];
        const cnt = b.materialBank[mid] || 0;
        return `
          <div class="mat-chip ${cnt === 0 ? "zero" : ""}">
            <span class="mat-name">${def.icon} ${def.name}</span>
            <div style="display:flex;align-items:center;gap:5px">
              <span class="mat-cnt">${cnt}</span>
              <button class="mini-btn" data-withdraw-mat="${mid}" ${cnt > 0 ? "" : "disabled"} title="取 1 份进随身储物格带去探索">+1</button>
            </div>
          </div>
        `;
      }).join("");
      this.els.matBankStrip.querySelectorAll("[data-withdraw-mat]").forEach((btn) => {
        btn.onclick = () => {
          const res = this.controller.withdrawMaterialToStorage(btn.dataset.withdrawMat);
          if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
          else { this.onSound("place"); this.onChange(); }
        };
      });

      this.els.warehouseCount.textContent = `${b.warehouse.length} 件`;
      if (!b.warehouse.length) {
        this.els.warehouseTray.innerHTML = `<div class="hint" style="grid-column:1/-1;padding:8px">安全仓库为空。带回基地的多余装备可存入此处保留或按 ${Math.round(bon.salvageRate * 100)}% 折旧拆解为原素材。</div>`;
      } else {
        this.els.warehouseTray.innerHTML = b.warehouse.map((w) => {
          const prev = w.salvagePreview;
          const prevText = prev && prev.ok ? this._formatCounts(prev.yieldCounts) : "不可拆解";
          return `
            <div class="tray-item rarity-${w.def?.rarity || "common"}" data-wh-uid="${w.uid}" data-wh-id="${w.id}">
              <div class="tray-head">${this._thumbHtml(w.def)}<span>${w.def?.name || w.id}</span></div>
              <div class="tray-meta">按住拖入背包 · 拆解返：${prevText}</div>
              <div class="tray-actions">
                <button class="mini-btn primary" data-wh-take="${w.uid}">取出</button>
                <button class="mini-btn warn" data-wh-salvage="${w.uid}">🔨 拆解</button>
              </div>
            </div>
          `;
        }).join("");
        this.els.warehouseTray.querySelectorAll(".tray-item").forEach((card) => {
          const uid = card.dataset.whUid;
          const id = card.dataset.whId;
          card.addEventListener("pointerdown", (ev) => {
            if (ev.button !== 0 || ev.target.closest("button")) return;
            if (this.drag && this.drag.active && this.drag.active.mode === "click") return;
            ev.preventDefault();
            this.drag.beginPointerDrag({
              source: "warehouse",
              uid,
              itemId: id,
              rotation: 0,
              onClick: () => this.onInspect(id, "warehouse", uid),
            }, ev);
          });
        });
        this.els.warehouseTray.querySelectorAll("[data-wh-take]").forEach((btn) => {
          btn.onclick = () => {
            const res = this.controller.takeFromWarehouseToTemp(btn.dataset.whTake);
            if (!res.ok) this.onToast(res.reason, "warn");
            else { this.onSound("place"); this.onChange(); }
          };
        });
        this.els.warehouseTray.querySelectorAll("[data-wh-salvage]").forEach((btn) => {
          btn.onclick = () => {
            const res = this.controller.salvageItem("warehouse", btn.dataset.whSalvage);
            if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
            else {
              this.onSound("salvage");
              this.onToast(`折旧拆解【${res.itemName}】成功，入库：${this._formatCounts(res.yieldCounts)}`, "good");
              this.onChange();
            }
          };
        });
      }

      // Tab 4: Base Recipes
      this.els.recipeSummaryText.textContent = `已掌握 ${state.recipeProgress.unlocked} / ${state.recipeProgress.total} 张蓝图（未解锁配方隐藏，需探索掉落或基地科技解锁）`;
      this.renderRecipes(this.els.baseRecipeList, state, this.els.chkCraftableOnly.checked);
    }

    renderRaid(state) {
      const r = state.raid;
      if (!r) return;
      const gt = r.greedTier || { label: "稳健层", mult: 1.0 };
      this.els.raidTitle.textContent = `🧭 ${r.zoneName} · 深度 ${r.depth}/${r.maxDepth}（第 ${r.totalSteps} 步 · ${gt.label} ×${gt.mult}）`;
      this.els.teleDepth.textContent = `深度 ${r.depth}/${r.maxDepth}`;
      this.els.teleHp.textContent = `${state.playerHp}/${state.playerMaxHp}`;
      this.els.teleHp.style.color = state.playerHp / state.playerMaxHp < 0.45 ? "#fca5a5" : "#86efac";
      this.els.telePouch.textContent = `${state.board.storageUsedCells}/${state.board.storageMaxCells}格`;
      this.els.teleFound.textContent = `${r.summary.battlesWon}胜 / ${r.summary.scrollsFound.length}卷`;

      // 撤离信标 vs 强行发射撤离信号区分
      if (r.beaconOpen) {
        this.els.btnExtractSafely.className = "good";
        this.els.btnExtractSafely.textContent = "🟢 撤离信标已开 · 无损安全撤离";
      } else {
        this.els.btnExtractSafely.className = "warn";
        this.els.btnExtractSafely.textContent = `🚨 强行撤离（引追击战 · 距信标 ${r.stepsUntilNextBeacon} 步）`;
      }

      // 贪心倍率阶梯条
      this.els.greedBar.innerHTML = (state.greedTiers || []).map((t, idx) => {
        const isActive = t.mult === gt.mult;
        const isDanger = idx >= 2;
        return `
          <div class="greed-step ${isActive ? "active" : ""} ${isDanger ? "danger" : ""}">
            <div>🔥 ${t.label} <b>×${t.mult}</b></div>
            <div style="font-size:10px;opacity:0.85">${t.minSteps === 0 ? "1~2步" : `第${t.minSteps}+步`} · 敌+${Math.round(t.enemyHpBonus * 100)}%血</div>
          </div>
        `;
      }).join("");

      const inLoot = state.phase === "loot";
      const inUnresolvedCamp = state.phase === "explore" && r.currentNode && r.currentNode.type === "camp" && !r.currentNode.resolved;
      this.els.btnAdvanceNode.disabled = inLoot || inUnresolvedCamp;

      if (inLoot) {
        const bpItems = r.pendingLoot.filter((it) => it.kind === "blueprint");
        const bpHtml = bpItems.map((bp) => {
          const def = this.controller.itemsById[bp.id];
          return `<div class="recipe-banner">📜 发现实体蓝图卷轴：【${def ? def.name : bp.id}】${bp.isPity ? "（前期刚需保底）" : ""}！必须带回基地或立刻「🔐 塞进安全箱」，战败未保护将彻底丢失！</div>`;
        }).join("");
        const lootHtml = r.pendingLoot.length
          ? `<div class="loot-grid">${r.pendingLoot.map((it, idx) => {
              const def = this.controller.itemsById[it.id];
              const isBp = def?.type === "blueprint";
              const canSafeFit = def?.type !== "bag" && Boolean(this.controller.findFirstFitSafeBox(it.id));
              return `
                <div class="tray-item rarity-${def?.rarity || "raw"} ${isBp ? "type-blueprint" : ""}">
                  <div class="tray-head">${this._thumbHtml(def)}<span>${def?.name || it.id}</span></div>
                  <div class="tray-meta">${isBp ? "📜 实体蓝图(需带出)" : (def?.type === "material" ? "原素材" : "成品装备")}</div>
                  <div class="tray-actions">
                    ${def?.type !== "bag" ? `<button class="mini-btn good" data-claim-safe="${idx}" ${canSafeFit ? "" : "disabled"} title="${canSafeFit ? "锁入加密安全箱（战败 100% 保留）" : "加密安全箱已满"}">🔐 入安全箱</button>` : ""}
                    <button class="mini-btn primary" data-claim-idx="${idx}">收入行囊</button>
                  </div>
                </div>
              `;
            }).join("")}</div>`
          : `<div class="hint" style="margin:8px 0">战利品已全部收妥。</div>`;
        this.els.nodeStage.innerHTML = `
          ${bpHtml}
          <div style="font-weight:700;margin-bottom:4px">🎁 节点收获（当前贪心倍率 <b>×${gt.mult}</b>）</div>
          ${lootHtml}
          <div class="btn-row" style="margin-top:8px">
            ${r.pendingLoot.length ? `<button class="good" id="btnClaimAllLoot">✨ 一键领奖（蓝图优先入安全箱）</button>` : ""}
            <button class="primary" id="btnFinishLoot">确认并继续探索 →</button>
          </div>
        `;
        this.els.nodeStage.querySelectorAll("[data-claim-safe]").forEach((btn) => {
          btn.onclick = () => {
            const res = this.controller.claimLootItem(Number(btn.dataset.claimSafe), "safebox");
            if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
            else { this.onSound("recipe"); this.onToast("已锁入加密安全箱！即使战败也会 100% 带回基地！", "good"); this.onChange(); }
          };
        });
        this.els.nodeStage.querySelectorAll("[data-claim-idx]").forEach((btn) => {
          btn.onclick = () => {
            this.controller.claimLootItem(Number(btn.dataset.claimIdx), "auto");
            this.onSound("place");
            this.onChange();
          };
        });
        const btnAll = this.els.nodeStage.querySelector("#btnClaimAllLoot");
        if (btnAll) btnAll.onclick = () => { this.controller.claimAllLoot(); this.onSound("place"); this.onChange(); };
        const btnFin = this.els.nodeStage.querySelector("#btnFinishLoot");
        if (btnFin) btnFin.onclick = () => { this.controller.finishLootAndContinue(); this.onChange(); };
      } else if (inUnresolvedCamp) {
        const healPct = Math.round((state.bonuses.campHealPct || 0.25) * 100);
        this.els.nodeStage.innerHTML = `
          <div style="font-weight:700;font-size:14px;margin-bottom:6px">🏕 ${r.currentNode.title}</div>
          <div class="hint" style="margin-bottom:10px">在安全石窟中喘息片刻，也可借机整理安全箱或现场合成装备：</div>
          <div class="btn-row">
            <button class="good" id="btnCampRest">🔥 休整恢复 ${healPct}% HP</button>
            <button class="primary" id="btnCampForage">🌿 采集草药+泉水（并回 10% HP）</button>
          </div>
        `;
        this.els.nodeStage.querySelector("#btnCampRest").onclick = () => {
          const res = this.controller.resolveCampChoice("rest");
          if (res.ok) { this.onSound("heal"); this.onToast(`营地休整恢复 ${res.heal} HP`, "good"); this.onChange(); }
        };
        this.els.nodeStage.querySelector("#btnCampForage").onclick = () => {
          const res = this.controller.resolveCampChoice("forage");
          if (res.ok) { this.onSound("place"); this.onToast(`采集到草药与泉水，并恢复 ${res.heal} HP`, "good"); this.onChange(); }
        };
      } else {
        const lowHp = state.playerHp / state.playerMaxHp < 0.45;
        const fullPouch = state.board.storageUsedCells >= state.board.storageMaxCells;
        const rs = this._raidRiskSummary(state);
        const riskLine = rs.risk.bp + rs.risk.mat + rs.risk.gear > 0
          ? `<div class="hint" style="margin-top:4px">🎯 战败将损失：蓝图 ${rs.risk.bp} · 原素材 ${rs.risk.mat} · 装备 ${rs.risk.gear}｜安全箱保底：蓝图 ${rs.safeBp} · 原素材 ${rs.safeMat}</div>`
          : "";
        const beaconHint = r.beaconOpen
          ? "🟢 <b>撤离信标已激活！</b>现在可以无损安全撤离，或赌一把继续深入冲更高贪心倍率！"
          : `⚠️ 距下一个免费撤离信标还需推进 <b>${r.stepsUntilNextBeacon}</b> 步；此时强撤将触发撤离守门追击战！`;
        this.els.nodeStage.innerHTML = `
          <div style="font-weight:700;font-size:14px;margin-bottom:4px">
            ${r.totalSteps === 0 ? `已踏入【${r.zoneName}】，点击「前进下一节点」开始搜刮！` : `已清理 ${r.totalSteps} 个节点 · 当前贪心倍率 <b>×${gt.mult}</b>`}
          </div>
          <div class="hint">${beaconHint}</div>
          ${riskLine}
          ${lowHp ? `<div class="hint" style="color:#fca5a5;margin-top:4px">⚠️ 生命值偏低！请把珍贵蓝图/魔晶塞进加密安全箱，或现场喝药！</div>` : ""}
          ${fullPouch ? `<div class="hint" style="color:#fde68a;margin-top:4px">⚠️ 随身储物格已满，可现场合成消耗素材腾格！</div>` : ""}
        `;
      }

      // 随身现场配方
      this.renderRecipes(this.els.raidRecipeList, state, false);

      // 日志
      this.els.raidLogBox.innerHTML = (r.log || []).map((l) =>
        `<div class="log-line ${l.kind}">[深${l.depth}] ${l.text}</div>`
      ).join("") || `<div class="hint">准备推进首个探索节点…</div>`;
    }
  }

  return { BaseAndRaidUI };
});
