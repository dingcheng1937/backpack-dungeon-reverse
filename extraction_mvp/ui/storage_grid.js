/* ============================================================
 * extraction_mvp/ui/storage_grid.js —— 真实 2D 随身储物格画布（6×3 → 8×3 → 10×3 → 10×4）
 *
 * 特点：
 *   - 取代原来的单件物品卡片列表，按真实 shapePattern 占格存放背包放不下的装备、包裹、素材与蓝图
 *   - 支持全容器直接拖拽入格/拖出、储物格内移动、R/右键旋转、两物品互换/顶起换手
 *   - 直观显示已解锁格与待科技扩容锁格（🔒）
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionUI = root.ExtractionUI || {};
  root.ExtractionUI.StorageGridCanvas = api.StorageGridCanvas;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const ShapeKit = root.ShapeKit;

  class StorageGridCanvas {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.controller = opts.controller;
      this.drag = opts.drag;
      this.onChange = opts.onChange || function () {};

      this.maxCols = 10;
      this.maxRows = 4;
      this.pad = 10;
      this.cellSize = 48;

      this._setupSize();
      this._bindEvents();
      this.drag.registerGrid("storage", this);
    }

    _setupSize() {
      this.logicalW = this.pad * 2 + this.maxCols * this.cellSize;
      this.logicalH = this.pad * 2 + this.maxRows * this.cellSize;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(this.logicalW * dpr);
      this.canvas.height = Math.round(this.logicalH * dpr);
      this.canvas.style.width = `${this.logicalW}px`;
      this.canvas.style.height = `${this.logicalH}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    cellFromClient(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const px = ((clientX - rect.left) * this.logicalW) / rect.width;
      const py = ((clientY - rect.top) * this.logicalH) / rect.height;
      const cx = Math.floor((px - this.pad) / this.cellSize);
      const cy = Math.floor((py - this.pad) / this.cellSize);
      if (cx < 0 || cy < 0 || cx >= this.maxCols || cy >= this.maxRows) return null;
      return { x: cx, y: cy };
    }

    _bindEvents() {
      this.canvas.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        if (this.drag.active) {
          this.drag.rotateActiveOrSelected();
          return;
        }
        const c = this.cellFromClient(ev.clientX, ev.clientY);
        if (!c) return;
        const uid = this.controller.board.storageGrid.ownerOf(c.x, c.y);
        if (uid) {
          const inst = this.controller.board.containers.storage.find((s) => s.uid === uid);
          if (inst) {
            this.drag.setSelection({ container: "storage", source: "storage", uid, itemId: inst.id });
            this.drag.rotateActiveOrSelected();
          }
        }
      });

      this.canvas.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0) return;
        const c = this.cellFromClient(ev.clientX, ev.clientY);
        if (!c) return;

        if (this.drag.active && this.drag.active.mode === "click") {
          this.drag.commitAtClientPoint(ev.clientX, ev.clientY);
          return;
        }

        const uid = this.controller.board.storageGrid.ownerOf(c.x, c.y);
        if (!uid) {
          this.drag.clearSelection();
          return;
        }
        const inst = this.controller.board.containers.storage.find((s) => s.uid === uid);
        if (!inst) return;

        this.drag.setSelection({ container: "storage", source: "storage", uid: inst.uid, itemId: inst.id });
        if (this.controller.phase !== "battle") {
          this.drag.beginPointerDrag({
            source: "storage",
            uid: inst.uid,
            itemId: inst.id,
            rotation: inst.rotation || 0,
            grabOffsetX: c.x - (inst.x || 0),
            grabOffsetY: c.y - (inst.y || 0),
          }, ev);
        }
      });
    }

    render() {
      const ctx = this.ctx;
      const board = this.controller.board;
      const s = this.cellSize;
      const unlockedCols = board.storageCols;
      const unlockedRows = board.storageRows;
      const TYPE_COLORS = root.ExtractionUI.TYPE_COLORS;
      const drawSprite = root.ExtractionUI.drawRotatedItemSprite;

      ctx.clearRect(0, 0, this.logicalW, this.logicalH);

      // 1. 网格底格（区分已解锁储物格与科技待解锁锁格）
      for (let y = 0; y < this.maxRows; y++) {
        for (let x = 0; x < this.maxCols; x++) {
          const px = this.pad + x * s;
          const py = this.pad + y * s;
          const unlocked = x < unlockedCols && y < unlockedRows;
          ctx.fillStyle = unlocked ? "#0f1a2e" : "#080d18";
          ctx.fillRect(px + 1.5, py + 1.5, s - 3, s - 3);
          ctx.strokeStyle = unlocked ? "#2b4266" : "#182235";
          ctx.lineWidth = unlocked ? 1.2 : 1;
          ctx.strokeRect(px + 1.5, py + 1.5, s - 3, s - 3);
          if (!unlocked) {
            ctx.fillStyle = "#334155";
            ctx.font = "11px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("🔒", px + s / 2, py + s / 2 + 4);
            ctx.textAlign = "left";
          }
        }
      }

      const gp = this.drag.getPreviewForGrid("storage");
      const highlightTargetUid = gp && gp.preview
        ? (gp.preview.swapTarget?.uid || gp.preview.displaceTarget?.uid || null)
        : null;

      // 2. 储物格内物品（真实多格占位 + 旋转贴图）
      for (const it of board.containers.storage) {
        const def = this.controller.itemsById[it.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern || "▣", it.rotation || 0, it.x || 0, it.y || 0);
        const isSel = this.drag.selected && this.drag.selected.source === "storage" && this.drag.selected.uid === it.uid;
        const isBeingDragged = this.drag.isDraggingItem("storage", it.uid);
        const isSwapTarget = highlightTargetUid === it.uid;
        const alpha = isBeingDragged ? 0.22 : 1;

        for (const c of g.cells) {
          const px = this.pad + c.x * s;
          const py = this.pad + c.y * s;
          ctx.save();
          ctx.globalAlpha = alpha * (def.type === "material" ? 0.85 : 0.72);
          ctx.fillStyle = def.type === "material"
            ? (def.color || "#334155")
            : (def.type === "blueprint" ? "rgba(147, 51, 234, 0.7)" : (TYPE_COLORS[def.type] || "#475569"));
          ctx.fillRect(px + 3.5, py + 3.5, s - 7, s - 7);
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = isSwapTarget
            ? "#22d3ee"
            : (isSel ? "#fde047" : (def.type === "blueprint" ? "#e879f9" : "#64748b"));
          ctx.lineWidth = isSwapTarget ? 2.6 : (isSel ? 2.4 : 1.2);
          if (isSwapTarget) ctx.setLineDash([4, 3]);
          ctx.strokeRect(px + 3.5, py + 3.5, s - 7, s - 7);
          ctx.restore();
        }

        const img = this.drag.getItemImage(it.id);
        drawSprite(ctx, img, def, it.x || 0, it.y || 0, it.rotation || 0, this.pad, s, alpha * 0.96);

        // 小型触发孔提示，方便在储物格里也能辨认装备朝向
        if (!isBeingDragged && g.triggers.length) {
          for (const tr of g.triggers) {
            const p = root.ExtractionUI.edgeToPoints(this.pad, s, tr);
            ctx.save();
            ctx.fillStyle = tr.type === "diamond" ? "#c084fc" : "#fde047";
            ctx.strokeStyle = "#0b1120";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc((p.x1 + p.x2) / 2, (p.y1 + p.y2) / 2, 3.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // 3. 拖拽落点预览（绿=空位、青=互换、琥珀=顶起换手、红=不可放）
      if (gp && gp.preview && gp.preview.cells && gp.preview.cells.length) {
        const pv = gp.preview;
        const fill = !pv.ok
          ? "rgba(239, 68, 68, 0.36)"
          : pv.mode === "swap"
            ? "rgba(6, 182, 212, 0.36)"
            : pv.mode === "displace"
              ? "rgba(245, 158, 11, 0.36)"
              : "rgba(34, 197, 94, 0.34)";
        const stroke = !pv.ok
          ? "#f87171"
          : pv.mode === "swap"
            ? "#22d3ee"
            : pv.mode === "displace"
              ? "#fbbf24"
              : "#4ade80";
        for (const c of pv.cells) {
          if (c.x < 0 || c.y < 0 || c.x >= this.maxCols || c.y >= this.maxRows) continue;
          const px = this.pad + c.x * s;
          const py = this.pad + c.y * s;
          ctx.fillStyle = fill;
          ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
        }
      }
    }
  }

  return { StorageGridCanvas };
});
