/* ============================================================
 * mvp_prototype/ui/backpack_canvas.js —— 2D 背包网格 Canvas 表现与跨区拖拽
 *
 * 职责（薄表现层，零业务公式）：
 *   - 渲染 6×5（扩容后 6×6）网格、四类物品色标、T2/T3 星标、耐久/次数双条、左右手装备标记(L/R)、4邻接联动连线
 *   - 整备期：支持网格内拖拽/放置、R 键或右键旋转、绿/红冲突预览；拖出网格可直放左右手槽预装
 *   - 战斗期（含暂停/慢放）：锁定网格排布；按住任意可用武器/盾/补给可直接拖出网格至左侧左手/右手槽启动读条！
 *     点按瞬发补给直接触发无阻塞生效。
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpUI = root.MvpUI || {};
  root.MvpUI.BackpackCanvas = api.BackpackCanvas;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const Shape = root.MvpCore.Shape;
  const CAT_COLORS = {
    combat: "#f97316",
    supply: "#22c55e",
    material: "#94a3b8",
  };
  const CAT_SHORT = {
    combat: "战",
    supply: "补",
    material: "材",
  };

  class BackpackCanvas {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.controller = opts.controller;
      this.itemsById = opts.itemsById;
      this.onToast = opts.onToast || function () {};
      this.onInspect = opts.onInspect || function () {};
      this.onChange = opts.onChange || function () {};
      this.onStartHandDrag = opts.onStartHandDrag || function () {};
      this.onInstantUse = opts.onInstantUse || function () {};

      this.pad = 12;
      this.cellSize = 52;
      this.cols = this.controller.backpack.cols;
      this.rows = this.controller.backpack.rows;

      this.drag = null; // 网格内整理拖拽状态
      this.pendingHandCandidate = null; // 战斗/整备拖出到左右手槽判定
      this.hoverCell = null;
      this.hoveredUid = null;
      this.selectedUid = null;

      this._setupCanvasSize();
      this._bindEvents();
    }

    _setupCanvasSize() {
      this.cols = this.controller.backpack.cols;
      this.rows = this.controller.backpack.rows;
      this.logicalWidth = this.pad * 2 + this.cols * this.cellSize;
      this.logicalHeight = this.pad * 2 + this.rows * this.cellSize;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(this.logicalWidth * dpr);
      this.canvas.height = Math.round(this.logicalHeight * dpr);
      this.canvas.style.width = `${this.logicalWidth}px`;
      this.canvas.style.height = `${this.logicalHeight}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    syncGridDimensions() {
      if (this.cols !== this.controller.backpack.cols || this.rows !== this.controller.backpack.rows) {
        this._setupCanvasSize();
      }
    }

    startExternalPick(stashItem) {
      if (this.controller.phase !== "prep") {
        this.onToast("仅整备阶段可调整背包网格", "warn");
        return;
      }
      this.drag = {
        source: "stash",
        uid: stashItem.uid,
        item: stashItem,
        rot: 0,
        offsetX: 0,
        offsetY: 0,
        isDragging: false,
      };
      this.selectedUid = null;
      this.onInspect(stashItem);
      this.onToast(`已拿起【${this.itemsById[stashItem.itemId].name}】：点击网格放置，按 R / 右键旋转`, "info");
    }

    rotateActive() {
      if (this.controller.phase !== "prep") return;
      if (this.drag) {
        this.drag.rot = (this.drag.rot + 1) % 4;
        this.onToast("已旋转 90°", "info");
        return;
      }
      if (this.selectedUid) {
        const res = this.controller.rotateInBackpack(this.selectedUid);
        if (!res.ok) {
          this.onToast(`原地旋转失败：${res.reason}（可拖起后再按 R 旋转）`, "err");
        } else {
          this.onToast("已旋转 90°", "ok");
          this.onChange();
        }
      }
    }

    cancelDrag() {
      this.drag = null;
      this.pendingHandCandidate = null;
    }

    _clientToCell(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.logicalWidth / rect.width;
      const scaleY = this.logicalHeight / rect.height;
      const px = (clientX - rect.left) * scaleX;
      const py = (clientY - rect.top) * scaleY;
      const cx = Math.floor((px - this.pad) / this.cellSize);
      const cy = Math.floor((py - this.pad) / this.cellSize);
      const inside = cx >= 0 && cy >= 0 && cx < this.cols && cy < this.rows;
      return { cx, cy, px, py, inside };
    }

    _bindEvents() {
      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (this.controller.phase === "prep" && (this.drag || this.selectedUid)) {
          this.rotateActive();
        }
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        const pos = this._clientToCell(e.clientX, e.clientY);
        if (!pos.inside) return;

        const bp = this.controller.backpack;
        const hit = bp.getAtCell(pos.cx, pos.cy);

        // 战斗期（含暂停/慢放）：按住可用物品可直接拖到左侧左右手槽！
        if (this.controller.phase === "battle") {
          if (!hit) return;
          this.selectedUid = hit.uid;
          this.onInspect(hit);
          const def = this.itemsById[hit.itemId];
          if (!def) return;
          if (!def.handUsable && !def.instant) {
            this.onToast(`【${def.name}】不是可装入手槽的战斗或补给物品`, "warn");
            return;
          }
          this.pendingHandCandidate = {
            item: hit,
            def,
            startX: e.clientX,
            startY: e.clientY,
          };
          return;
        }

        // 探索期：允许查看背包物品，直接点击急救绷带/饮剂/修补包续航
        if (this.controller.phase === "explore") {
          if (!hit) return;
          this.selectedUid = hit.uid;
          this.onInspect(hit);
          const def = this.itemsById[hit.itemId];
          if (def && def.type === "consumable" && def.usableInExplore) {
            this.onInstantUse(hit.uid);
          } else if (def) {
            this.onToast(`探索中已锁定布局；可点击绷带/饮剂/修补包续航，或随时回城整备`, "info");
          }
          return;
        }

        if (this.controller.phase !== "prep") return;

        // 整备期：若已拿着暂存区物品，点击放置
        if (this.drag && this.drag.source === "stash") {
          const x = pos.cx - this.drag.offsetX;
          const y = pos.cy - this.drag.offsetY;
          const res = this.controller.placeFromStash(this.drag.uid, x, y, this.drag.rot);
          if (!res.ok) {
            this.onToast(`放置失败：${res.reason}`, "err");
            return;
          }
          this.selectedUid = this.drag.uid;
          this.drag = null;
          this.onToast("物品已放入背包网格", "ok");
          this.onChange();
          return;
        }

        if (!hit) {
          this.selectedUid = null;
          this.onInspect(null);
          return;
        }

        this.selectedUid = hit.uid;
        this.onInspect(hit);

        this.drag = {
          source: "backpack",
          uid: hit.uid,
          item: hit,
          origX: hit.x,
          origY: hit.y,
          origRot: hit.rot,
          rot: hit.rot,
          offsetX: pos.cx - hit.x,
          offsetY: pos.cy - hit.y,
          startX: e.clientX,
          startY: e.clientY,
          isDragging: false,
        };
      });

      window.addEventListener("pointermove", (e) => {
        const pos = this._clientToCell(e.clientX, e.clientY);
        this.hoverCell = pos.inside ? { cx: pos.cx, cy: pos.cy } : null;
        if (pos.inside) {
          const h = this.controller.backpack.getAtCell(pos.cx, pos.cy);
          this.hoveredUid = h ? h.uid : null;
        } else {
          this.hoveredUid = null;
        }

        // 战斗期：移动超过 6px 即交给跨区手槽拖拽器
        if (this.pendingHandCandidate) {
          const dist = Math.hypot(e.clientX - this.pendingHandCandidate.startX, e.clientY - this.pendingHandCandidate.startY);
          if (dist > 6) {
            const cand = this.pendingHandCandidate;
            this.pendingHandCandidate = null;
            this.onStartHandDrag({ kind: "item", itemUid: cand.item.uid, item: cand.item, def: cand.def }, e);
          }
          return;
        }

        // 整备期：在网格内拖拽整理，若拖出网格左边界且是装备，无缝转入左右手预装拖拽！
        if (this.drag && this.drag.source === "backpack") {
          const dist = Math.hypot(e.clientX - this.drag.startX, e.clientY - this.drag.startY);
          if (dist > 5) this.drag.isDragging = true;

          const rect = this.canvas.getBoundingClientRect();
          const def = this.itemsById[this.drag.item.itemId];
          if (this.drag.isDragging && e.clientX < rect.left - 18 && def && def.autoRepeatInHand) {
            const item = this.drag.item;
            this.drag = null;
            this.onStartHandDrag({ kind: "item", itemUid: item.uid, item, def }, e);
          }
        }
      });

      window.addEventListener("pointerup", (e) => {
        // 战斗期轻点：瞬发补给立刻触发，其余给出拖拽提示
        if (this.pendingHandCandidate) {
          const cand = this.pendingHandCandidate;
          this.pendingHandCandidate = null;
          if (cand.def.instant) {
            this.onInstantUse(cand.item.uid);
          } else {
            this.onToast(`提示：按住【${cand.def.name}】拖到左侧「左手槽」或「右手槽」即可启动抬手读条！`, "info");
          }
          return;
        }

        if (!this.drag || this.drag.source !== "backpack") return;
        const d = this.drag;
        this.drag = null;
        if (!d.isDragging) return;

        const pos = this._clientToCell(e.clientX, e.clientY);
        if (!pos.inside) {
          this.onToast("已取消移动（若要预装手槽，请向左拖到左手/右手槽）", "info");
          return;
        }
        const tx = pos.cx - d.offsetX;
        const ty = pos.cy - d.offsetY;
        const res = this.controller.moveInBackpack(d.uid, tx, ty, d.rot);
        if (!res.ok) {
          this.onToast(`摆放冲突：${res.reason}`, "err");
        } else {
          this.selectedUid = d.uid;
          this.onChange();
        }
      });
    }

    _getHandSlottedMap() {
      const map = {};
      if (this.controller.battle) {
        const h = this.controller.battle.hands;
        if (h.left.slottedWeaponUid) map[h.left.slottedWeaponUid] = "L";
        if (h.right.slottedWeaponUid) map[h.right.slottedWeaponUid] = "R";
      } else {
        if (this.controller.prepHands.left) map[this.controller.prepHands.left] = "L";
        if (this.controller.prepHands.right) map[this.controller.prepHands.right] = "R";
      }
      return map;
    }

    render() {
      this.syncGridDimensions();
      const ctx = this.ctx;
      const bp = this.controller.backpack;
      const pad = this.pad;
      const cs = this.cellSize;

      ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
      ctx.fillStyle = "#060b14";
      ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

      // 1) 网格底格
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          const px = pad + x * cs;
          const py = pad + y * cs;
          ctx.fillStyle = (x + y) % 2 === 0 ? "#0e1728" : "#0b1322";
          ctx.fillRect(px + 1, py + 1, cs - 2, cs - 2);
          ctx.strokeStyle = "#1f2e45";
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 1, py + 1, cs - 2, cs - 2);
        }
      }

      const syn = bp.computeSynergies(this.controller.metaState);
      const handMap = this._getHandSlottedMap();
      const hasInterruptWindow = Boolean(
        this.controller.battle && this.controller.battle.getInterruptibleEnemies().length > 0
      );

      // 2) 绘制物品
      for (const entry of bp.entries) {
        if (this.drag && this.drag.source === "backpack" && this.drag.isDragging && this.drag.uid === entry.uid) {
          continue;
        }
        this._drawItem(entry, syn.byTargetUid[entry.uid], handMap[entry.uid], hasInterruptWindow);
      }

      // 3) 4 邻接联动连线
      for (const link of syn.links) {
        const ax = pad + link.sourceCenter.x * cs;
        const ay = pad + link.sourceCenter.y * cs;
        const bx = pad + link.targetCenter.x * cs;
        const by = pad + link.targetCenter.y * cs;
        const hi =
          this.selectedUid === link.sourceUid ||
          this.selectedUid === link.targetUid ||
          this.hoveredUid === link.sourceUid ||
          this.hoveredUid === link.targetUid;

        ctx.save();
        ctx.strokeStyle = hi ? "#f0abfc" : "rgba(192, 132, 252, 0.72)";
        ctx.lineWidth = hi ? 2.6 : 1.7;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = hi ? "#f0abfc" : "#c084fc";
        ctx.beginPath();
        ctx.arc(ax, ay, 3, 0, Math.PI * 2);
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4) 整备期拖拽绿/红幽灵预览
      if (this.drag && this.hoverCell && (this.drag.source === "stash" || this.drag.isDragging)) {
        const tx = this.hoverCell.cx - this.drag.offsetX;
        const ty = this.hoverCell.cy - this.drag.offsetY;
        const ignoreUid = this.drag.source === "backpack" ? this.drag.uid : null;
        const check = bp.canPlace(this.drag.item, tx, ty, this.drag.rot, ignoreUid);
        const def = this.itemsById[this.drag.item.itemId];
        const abs = Shape.getAbsoluteCells(def.shape, tx, ty, this.drag.rot);

        ctx.save();
        for (const c of abs.cells) {
          const px = pad + c.x * cs;
          const py = pad + c.y * cs;
          ctx.fillStyle = check.ok ? "rgba(34, 197, 94, 0.34)" : "rgba(239, 68, 68, 0.42)";
          ctx.strokeStyle = check.ok ? "#4ade80" : "#f87171";
          ctx.lineWidth = 2;
          ctx.fillRect(px + 2, py + 2, cs - 4, cs - 4);
          ctx.strokeRect(px + 2, py + 2, cs - 4, cs - 4);
        }
        ctx.restore();
      }
    }

    _drawItem(entry, synBonus, handLetter, hasInterruptWindow) {
      const ctx = this.ctx;
      const bp = this.controller.backpack;
      const def = this.itemsById[entry.itemId];
      if (!def) return;

      const cells = bp.getEntryCells(entry);
      if (!cells.length) return;

      const pad = this.pad;
      const cs = this.cellSize;
      const isSelected = this.selectedUid === entry.uid;
      const isHovered = this.hoveredUid === entry.uid;
      const catColor = CAT_COLORS[def.category] || "#64748b";
      const canInterruptNow =
        hasInterruptWindow &&
        !entry.broken &&
        ((def.combat && def.combat.interrupt) || (def.effects && def.effects.interrupt));

      // 填充每格
      for (const c of cells) {
        const px = pad + c.x * cs;
        const py = pad + c.y * cs;
        ctx.fillStyle = entry.broken ? "#33191d" : def.color;
        ctx.globalAlpha = entry.broken ? 0.72 : 0.84;
        ctx.fillRect(px + 3, py + 3, cs - 6, cs - 6);
        ctx.globalAlpha = 1;

        ctx.strokeStyle = canInterruptNow
          ? "#fde047"
          : isSelected
            ? "#38bdf8"
            : isHovered
              ? "#e2e8f0"
              : synBonus
                ? "#d8b4fe"
                : catColor;
        ctx.lineWidth = canInterruptNow ? 2.8 : isSelected ? 2.4 : synBonus ? 1.8 : 1.2;
        ctx.strokeRect(px + 3, py + 3, cs - 6, cs - 6);
      }

      // 中心图标与短名
      const center = bp.getEntryCenter(entry);
      const cx = pad + center.x * cs;
      const cy = pad + center.y * cs;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = "16px sans-serif";
      ctx.fillText(def.icon || "■", cx, cy - 8);

      ctx.font = "bold 10.5px 'Microsoft YaHei', sans-serif";
      ctx.fillStyle = entry.broken ? "#fca5a5" : "#f8fafc";
      ctx.fillText(def.short || def.name, cx, cy + 7);

      // 首格左上角：分类角标（战/生/经/材）或 瞬发标记
      const first = cells[0];
      const fx = pad + first.x * cs;
      const fy = pad + first.y * cs;
      ctx.fillStyle = def.instant ? "#059669" : catColor;
      ctx.fillRect(fx + 4, fy + 4, def.instant ? 18 : 13, 12);
      ctx.fillStyle = "#06101c";
      ctx.font = "bold 9px sans-serif";
      ctx.fillText(def.instant ? "瞬" : CAT_SHORT[def.category] || "·", fx + (def.instant ? 13 : 10.5), fy + 10.5);

      // 右上角：左右手标识 (L / R) 或 高阶星级 (★2/★3)
      let maxX = first.x;
      let minY = first.y;
      for (const c of cells) {
        if (c.y < minY || (c.y === minY && c.x > maxX)) {
          maxX = c.x;
          minY = c.y;
        }
      }
      const rx = pad + (maxX + 1) * cs;
      const ry = pad + minY * cs;
      if (handLetter) {
        ctx.fillStyle = handLetter === "L" ? "#0284c7" : "#d97706";
        ctx.fillRect(rx - 18, ry + 4, 14, 13);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px sans-serif";
        ctx.fillText(handLetter, rx - 11, ry + 11);
      } else if (def.tier >= 2) {
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 9.5px sans-serif";
        ctx.fillText(`★${def.tier}`, rx - 13, ry + 10);
      }

      // 底部：耐久条 + 次数角标
      if (entry.maxDurability != null || entry.maxCharges != null) {
        let minCellX = Infinity;
        let maxCellX = -Infinity;
        let maxCellY = -Infinity;
        for (const c of cells) {
          minCellX = Math.min(minCellX, c.x);
          maxCellX = Math.max(maxCellX, c.x);
          maxCellY = Math.max(maxCellY, c.y);
        }
        const bx = pad + minCellX * cs + 5;
        const bw = (maxCellX - minCellX + 1) * cs - 10;
        const by = pad + (maxCellY + 1) * cs - 9;

        if (entry.maxDurability != null) {
          const pct = Math.max(0, entry.durability / Math.max(1, entry.maxDurability));
          ctx.fillStyle = "rgba(0,0,0,0.65)";
          ctx.fillRect(bx, by, bw, 4);
          ctx.fillStyle = pct > 0.45 ? "#4ade80" : pct > 0.2 ? "#f59e0b" : "#ef4444";
          ctx.fillRect(bx, by, Math.round(bw * pct), 4);
        }
        if (entry.maxCharges != null) {
          ctx.fillStyle = "#f8fafc";
          ctx.font = "bold 9.5px monospace";
          ctx.textAlign = "right";
          ctx.fillText(`×${entry.charges}`, bx + bw, by - 3);
          ctx.textAlign = "center";
        }
      }

      if (entry.broken) {
        ctx.fillStyle = "rgba(220, 38, 38, 0.9)";
        ctx.fillRect(cx - 18, cy - 7, 36, 14);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 10px 'Microsoft YaHei', sans-serif";
        ctx.fillText("已损坏", cx, cy + 0.5);
      }
    }
  }

  return { BackpackCanvas };
});
