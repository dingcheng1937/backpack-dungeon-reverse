/* ============================================================
 * extraction_mvp/ui/relic_grid.js —— 5×3 遗物保险栏 Canvas（支持科技动态解锁 3×2 → 5×3）
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionUI = root.ExtractionUI || {};
  root.ExtractionUI.RelicGridCanvas = api.RelicGridCanvas;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const ShapeKit = root.ShapeKit;

  class RelicGridCanvas {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.controller = opts.controller;
      this.assetManifest = opts.assetManifest || { items: {} };
      this.onInspect = opts.onInspect || function () {};
      this.onToast = opts.onToast || function () {};
      this.onChange = opts.onChange || function () {};
      this.onSound = opts.onSound || function () {};

      this.totalCols = 5;
      this.totalRows = 3;
      this.pad = 10;
      this.cellSize = 52;
      this.selectedUid = null;
      this.picking = null;
      this.hoverCell = null;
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

    startPickFromTray(source, uid, itemId) {
      if (this.controller.phase === "battle") return;
      this.picking = { mode: "tray", source, uid, itemId, rotation: 0 };
      this.onToast(`已拿起遗物【${this.controller.itemsById[itemId]?.name || itemId}】，点击遗物栏空位放入`, "info");
    }

    cancelPick() { this.picking = null; }

    rotateSelected() {
      if (this.controller.phase === "battle") return;
      if (this.picking) {
        this.picking.rotation = (this.picking.rotation + 1) % 4;
        this.onSound("rotate");
        return;
      }
      if (!this.selectedUid) return;
      const res = this.controller.board.rotateRelic(this.selectedUid);
      if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
      else { this.onSound("rotate"); this.onChange(); }
    }

    _cellAt(ev) {
      const rect = this.canvas.getBoundingClientRect();
      const cx = Math.floor((ev.clientX - rect.left - this.pad) / this.cellSize);
      const cy = Math.floor((ev.clientY - rect.top - this.pad) / this.cellSize);
      if (cx < 0 || cy < 0 || cx >= this.totalCols || cy >= this.totalRows) return null;
      return { x: cx, y: cy };
    }

    _bindEvents() {
      this.canvas.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        this.rotateSelected();
      });
      this.canvas.addEventListener("pointermove", (ev) => {
        this.hoverCell = this._cellAt(ev);
      });
      this.canvas.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0 || this.controller.phase === "battle") return;
        const c = this._cellAt(ev);
        if (!c) return;
        if (this.picking) {
          const p = this.picking;
          const res = p.mode === "tray"
            ? this.controller.placeRelicFromTray(p.source, p.uid, c.x, c.y, p.rotation)
            : this.controller.board.moveRelic(p.uid, c.x, c.y, p.rotation);
          if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
          else {
            this.picking = null;
            this.selectedUid = res.item.uid;
            this.onSound("place");
            this.onChange();
          }
          return;
        }
        const uid = this.controller.board.relicGrid.ownerOf(c.x, c.y);
        if (!uid) { this.selectedUid = null; return; }
        const inst = this.controller.board.containers.relics.find((r) => r.uid === uid);
        if (!inst) return;
        this.selectedUid = uid;
        this.onInspect(inst.id, "relics", uid);
        this.picking = { mode: "board", uid, itemId: inst.id, rotation: inst.rotation || 0 };
      });
    }

    render() {
      const ctx = this.ctx;
      const board = this.controller.board;
      const s = this.cellSize;
      ctx.clearRect(0, 0, this.logicalW, this.logicalH);

      for (let y = 0; y < this.totalRows; y++) {
        for (let x = 0; x < this.totalCols; x++) {
          const px = this.pad + x * s;
          const py = this.pad + y * s;
          const unlocked = x < board.relicCols && y < board.relicRows;
          ctx.fillStyle = unlocked ? "#101b31" : "#0a0f1c";
          ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
          ctx.strokeStyle = unlocked ? "#38507a" : "#1f2937";
          ctx.lineWidth = 1.2;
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

      for (const r of board.containers.relics) {
        const def = this.controller.itemsById[r.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern || "▣", r.rotation || 0, r.x || 0, r.y || 0);
        const isSel = this.selectedUid === r.uid;
        for (const c of g.cells) {
          const px = this.pad + c.x * s;
          const py = this.pad + c.y * s;
          ctx.fillStyle = "rgba(161, 98, 7, 0.55)";
          ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
          ctx.strokeStyle = isSel ? "#fde047" : "#f59e0b";
          ctx.lineWidth = isSel ? 2.4 : 1.4;
          ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
        }
        const img = this.getImg(r.id);
        if (img && g.cells.length) {
          const c0 = g.cells[0];
          ctx.drawImage(img, this.pad + c0.x * s + 6, this.pad + c0.y * s + 6, s - 12, s - 12);
        } else if (g.cells.length) {
          const c0 = g.cells[0];
          ctx.fillStyle = "#fef3c7";
          ctx.font = "bold 10px sans-serif";
          ctx.fillText(def.name.slice(0, 4), this.pad + c0.x * s + 5, this.pad + c0.y * s + 24);
        }
      }
    }
  }

  return { RelicGridCanvas };
});
