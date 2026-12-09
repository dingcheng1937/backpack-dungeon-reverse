/* ============================================================
 * extraction_mvp/ui/safebox_grid.js —— 加密安全箱 3×2 空间网格 Canvas（初始 2×1 → 2×2 → 3×2）
 *
 * 特点：
 *   - 接入统一 DragController：支持跨容器直接拖入/拖出、箱内重排、R/右键旋转、两物品互换
 *   - 精确 CSS 缩放坐标换算与多格旋转贴图绘制
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionUI = root.ExtractionUI || {};
  root.ExtractionUI.SafeBoxCanvas = api.SafeBoxCanvas;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const ShapeKit = root.ShapeKit;

  class SafeBoxCanvas {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.controller = opts.controller;
      this.drag = opts.drag;

      this.totalCols = 3;
      this.totalRows = 2;
      this.pad = 10;
      this.cellSize = 54;

      this._setupSize();
      this._bindEvents();
      this.drag.registerGrid("safebox", this);
    }

    _setupSize() {
      this.logicalW = this.pad * 2 + this.totalCols * this.cellSize;
      this.logicalH = this.pad * 2 + this.totalRows * this.cellSize;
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
      if (cx < 0 || cy < 0 || cx >= this.totalCols || cy >= this.totalRows) return null;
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
        const uid = this.controller.safeBoxGrid.ownerOf(c.x, c.y);
        if (uid) {
          const inst = this.controller.safeBoxItems.find((x) => x.uid === uid);
          if (inst) {
            this.drag.setSelection({ container: "safebox", source: "safebox", uid, itemId: inst.id });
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

        const uid = this.controller.safeBoxGrid.ownerOf(c.x, c.y);
        if (!uid) {
          this.drag.clearSelection();
          return;
        }
        const inst = this.controller.safeBoxItems.find((x) => x.uid === uid);
        if (!inst) return;

        this.drag.setSelection({ container: "safebox", source: "safebox", uid, itemId: inst.id });
        if (this.controller.phase !== "battle") {
          this.drag.beginPointerDrag({
            source: "safebox",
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
      const s = this.cellSize;
      const cols = this.controller.safeBoxCols;
      const rows = this.controller.safeBoxRows;
      const drawSprite = root.ExtractionUI.drawRotatedItemSprite;

      ctx.clearRect(0, 0, this.logicalW, this.logicalH);

      for (let y = 0; y < this.totalRows; y++) {
        for (let x = 0; x < this.totalCols; x++) {
          const px = this.pad + x * s;
          const py = this.pad + y * s;
          const unlocked = x < cols && y < rows;
          ctx.fillStyle = unlocked ? "rgba(16, 185, 129, 0.12)" : "#0a0f1c";
          ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
          ctx.strokeStyle = unlocked ? "#10b981" : "#1f2937";
          ctx.lineWidth = unlocked ? 1.6 : 1;
          ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
          if (!unlocked) {
            ctx.fillStyle = "#334155";
            ctx.font = "12px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("🔒", px + s / 2, py + s / 2 + 4);
            ctx.textAlign = "left";
          }
        }
      }

      const gp = this.drag.getPreviewForGrid("safebox");
      const highlightTargetUid = gp && gp.preview
        ? (gp.preview.swapTarget?.uid || gp.preview.displaceTarget?.uid || null)
        : null;

      for (const it of this.controller.safeBoxItems) {
        const def = this.controller.itemsById[it.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern || "▣", it.rotation || 0, it.x || 0, it.y || 0);
        const isSel = this.drag.selected && this.drag.selected.source === "safebox" && this.drag.selected.uid === it.uid;
        const isBeingDragged = this.drag.isDraggingItem("safebox", it.uid);
        const isSwapTarget = highlightTargetUid === it.uid;
        const alpha = isBeingDragged ? 0.22 : 1;

        for (const c of g.cells) {
          const px = this.pad + c.x * s;
          const py = this.pad + c.y * s;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = def.type === "blueprint"
            ? "rgba(147, 51, 234, 0.55)"
            : (def.type === "material" ? (def.color || "#334155") : "rgba(15, 118, 110, 0.6)");
          ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
          ctx.strokeStyle = isSwapTarget
            ? "#22d3ee"
            : (isSel ? "#fde047" : (def.type === "blueprint" ? "#e879f9" : "#34d399"));
          ctx.lineWidth = isSwapTarget ? 2.6 : (isSel ? 2.4 : 1.5);
          if (isSwapTarget) ctx.setLineDash([4, 3]);
          ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
          ctx.restore();
        }

        const img = this.drag.getItemImage(it.id);
        drawSprite(ctx, img, def, it.x || 0, it.y || 0, it.rotation || 0, this.pad, s, alpha * 0.96);
      }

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
          if (c.x < 0 || c.y < 0 || c.x >= this.totalCols || c.y >= this.totalRows) continue;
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

  return { SafeBoxCanvas };
});
