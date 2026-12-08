/* ============================================================
 * extraction_mvp/ui/safebox_grid.js —— 加密安全箱 3×2 空间网格 Canvas（初始 2×1 → 2×2 → 3×2）
 *
 * 特点：
 *   - 直观区分已解锁安全格（翡翠金框）与待扩容锁格（🔒）
 *   - 支持展示实体蓝图卷轴（📜）、原素材、装备 PNG 贴图
 *   - 支持点击选中/移动/旋转/取出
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
      this.assetManifest = opts.assetManifest || { items: {} };
      this.onInspect = opts.onInspect || function () {};
      this.onToast = opts.onToast || function () {};
      this.onChange = opts.onChange || function () {};
      this.onSound = opts.onSound || function () {};

      this.totalCols = 3;
      this.totalRows = 2;
      this.pad = 10;
      this.cellSize = 54;
      this.selectedUid = null;
      this.imageCache = new Map();

      this._setupSize();
      this._bindEvents();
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

    getImg(id) {
      const rel = this.assetManifest.items && this.assetManifest.items[id];
      if (!rel) return null;
      if (this.imageCache.has(id)) {
        const e = this.imageCache.get(id);
        return e.loaded ? e.img : null;
      }
      const img = new Image();
      const entry = { img, loaded: false };
      img.onload = () => { entry.loaded = true; };
      img.src = rel;
      this.imageCache.set(id, entry);
      return null;
    }

    _cellAt(ev) {
      const rect = this.canvas.getBoundingClientRect();
      const cx = Math.floor((ev.clientX - rect.left - this.pad) / this.cellSize);
      const cy = Math.floor((ev.clientY - rect.top - this.pad) / this.cellSize);
      if (cx < 0 || cy < 0 || cx >= this.totalCols || cy >= this.totalRows) return null;
      return { x: cx, y: cy };
    }

    _bindEvents() {
      this.canvas.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0 || this.controller.phase === "battle") return;
        const c = this._cellAt(ev);
        if (!c) return;
        const uid = this.controller.safeBoxGrid.ownerOf(c.x, c.y);
        if (!uid) {
          this.selectedUid = null;
          return;
        }
        const inst = this.controller.safeBoxItems.find((x) => x.uid === uid);
        if (!inst) return;
        this.selectedUid = uid;
        this.onInspect(inst.id, "safebox", uid);
      });
    }

    render() {
      const ctx = this.ctx;
      const s = this.cellSize;
      const cols = this.controller.safeBoxCols;
      const rows = this.controller.safeBoxRows;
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

      for (const it of this.controller.safeBoxItems) {
        const def = this.controller.itemsById[it.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern || "▣", it.rotation || 0, it.x || 0, it.y || 0);
        const isSel = this.selectedUid === it.uid;
        for (const c of g.cells) {
          const px = this.pad + c.x * s;
          const py = this.pad + c.y * s;
          ctx.fillStyle = def.type === "blueprint"
            ? "rgba(147, 51, 234, 0.55)"
            : (def.type === "material" ? (def.color || "#334155") : "rgba(15, 118, 110, 0.6)");
          ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
          ctx.strokeStyle = isSel ? "#fde047" : (def.type === "blueprint" ? "#e879f9" : "#34d399");
          ctx.lineWidth = isSel ? 2.4 : 1.5;
          ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
        }

        const c0 = g.cells[0];
        if (!c0) continue;
        const px = this.pad + c0.x * s;
        const py = this.pad + c0.y * s;
        if (def.type === "blueprint" || def.type === "material") {
          ctx.font = "18px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(def.icon || "📜", px + s / 2, py + s / 2 + 2);
          ctx.fillStyle = "#f8fafc";
          ctx.font = "bold 9.5px sans-serif";
          ctx.fillText(def.name.slice(0, 4), px + s / 2, py + s - 7);
          ctx.textAlign = "left";
        } else {
          const img = this.getImg(it.id);
          if (img) ctx.drawImage(img, px + 6, py + 6, s - 12, s - 12);
          else {
            ctx.fillStyle = "#f8fafc";
            ctx.font = "bold 10px sans-serif";
            ctx.fillText(def.name.slice(0, 4), px + 6, py + 26);
          }
        }
      }
    }
  }

  return { SafeBoxCanvas };
});
