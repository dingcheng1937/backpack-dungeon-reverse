/* ============================================================
 * original_restore/ui/relic_grid.js —— 5×3 真实遗物空间网格 Canvas 交互渲染器
 *
 * 支持：
 *   - 按遗物真实 shapePattern（如 ▣ / ▣▣ / L形）在 5×3 网格内可视化排布与原版贴图旋转渲染
 *   - 按住拖拽移动与点击拾起落格双模式、右键 / R 旋转 90°、绿/红碰撞预览
 *   - 与临时区/储物格联动装备遗物
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalUI = root.OriginalUI || {};
  root.OriginalUI.RelicGridCanvas = api.RelicGridCanvas;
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

      this.pad = 10;
      this.cellSize = 48;
      this.selectedUid = null;
      this.picking = null; // { mode: "relic"|"tray", source, uid, itemId, rotation, offsetX, offsetY }
      this.hoverCell = null;
      this._dragStart = null;
      this._isDragging = false;
      this.imageCache = new Map();

      this._setupSize();
      this._bindEvents();
    }

    _setupSize() {
      const cols = this.controller.board.relicCols || 5;
      const rows = this.controller.board.relicRows || 3;
      this.logicalW = this.pad * 2 + cols * this.cellSize;
      this.logicalH = this.pad * 2 + rows * this.cellSize;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(this.logicalW * dpr);
      this.canvas.height = Math.round(this.logicalH * dpr);
      this.canvas.style.width = `${this.logicalW}px`;
      this.canvas.style.height = `${this.logicalH}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    getItemImage(itemId) {
      const src = this.assetManifest.items && this.assetManifest.items[itemId];
      if (!src) return null;
      let rec = this.imageCache.get(itemId);
      if (!rec) {
        const img = new Image();
        rec = { img, loaded: false, failed: false };
        img.onload = () => { rec.loaded = true; };
        img.onerror = () => { rec.failed = true; };
        img.src = src;
        this.imageCache.set(itemId, rec);
      }
      return rec.loaded && !rec.failed ? rec.img : null;
    }

    startPickFromTray(source, inst) {
      if (this.controller.phase !== "shop") {
        this.onToast("仅商店备战阶段可整理 5×3 遗物栏", "warn");
        return;
      }
      this.picking = {
        mode: "tray",
        source,
        uid: inst.uid,
        itemId: inst.id,
        rotation: inst.rotation || 0,
        offsetX: 0,
        offsetY: 0,
      };
      this.selectedUid = null;
      this.onInspect({ source, item: inst });
      const def = this.controller.itemsById[inst.id];
      this.onToast(`已拿起遗物【${def ? def.name : inst.id}】：拖动或点击 5×3 遗物栏放置，R/右键旋转`, "ok");
    }

    beginExternalDrag(source, inst, clientX, clientY) {
      if (this.controller.phase !== "shop") return;
      this.startPickFromTray(source, inst);
      this._dragStart = { x: clientX, y: clientY };
      this._isDragging = false;
    }

    cancelPick() {
      this.picking = null;
      this._isDragging = false;
      this._dragStart = null;
    }

    rotateActive() {
      if (this.controller.phase !== "shop") return false;
      if (this.picking) {
        this.picking.rotation = (this.picking.rotation + 1) % 4;
        this.onToast("遗物已旋转 90°");
        return true;
      }
      if (this.selectedUid) {
        const r = this.controller.board.rotateRelic(this.selectedUid);
        if (!r.ok) {
          this.onToast(`原地旋转失败：${r.reason}`, "err");
          this.onSound("error");
        } else {
          this.onToast("遗物已顺时针旋转 90°", "ok");
          this.onSound("place");
          this.onChange();
        }
        return true;
      }
      return false;
    }

    _clientToCell(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const px = ((clientX - rect.left) * this.logicalW) / rect.width;
      const py = ((clientY - rect.top) * this.logicalH) / rect.height;
      const cx = Math.floor((px - this.pad) / this.cellSize);
      const cy = Math.floor((py - this.pad) / this.cellSize);
      const cols = this.controller.board.relicCols || 5;
      const rows = this.controller.board.relicRows || 3;
      return { cx, cy, inside: cx >= 0 && cy >= 0 && cx < cols && cy < rows };
    }

    _tryCommitAt(cx, cy) {
      if (!this.picking) return false;
      const board = this.controller.board;
      const tx = cx - (this.picking.offsetX || 0);
      const ty = cy - (this.picking.offsetY || 0);
      let res;
      if (this.picking.mode === "tray") {
        res = board.placeRelicFromTray(this.picking.source, this.picking.uid, tx, ty, this.picking.rotation);
      } else {
        res = board.moveRelic(this.picking.uid, tx, ty, this.picking.rotation);
      }
      if (!res || !res.ok) {
        this.onToast(`无法装备遗物：${res ? res.reason : "格位冲突"}`, "err");
        this.onSound("error");
        return false;
      }
      this.picking = null;
      this.selectedUid = res.item ? res.item.uid : null;
      if (res.item) this.onInspect({ source: "relics", item: res.item });
      this.onToast("遗物摆放成功", "ok");
      this.onSound("place");
      this.onChange();
      return true;
    }

    _bindEvents() {
      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (this.controller.phase === "shop") this.rotateActive();
      });

      this.canvas.addEventListener("pointermove", (e) => {
        const pos = this._clientToCell(e.clientX, e.clientY);
        this.hoverCell = pos.inside ? { cx: pos.cx, cy: pos.cy } : null;
      });

      window.addEventListener("pointermove", (e) => {
        if (!this._dragStart || !this.picking) return;
        const dist = Math.hypot(e.clientX - this._dragStart.x, e.clientY - this._dragStart.y);
        if (dist > 6) this._isDragging = true;
        const pos = this._clientToCell(e.clientX, e.clientY);
        this.hoverCell = pos.inside ? { cx: pos.cx, cy: pos.cy } : null;
      });

      this.canvas.addEventListener("pointerleave", () => {
        this.hoverCell = null;
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        const pos = this._clientToCell(e.clientX, e.clientY);
        if (!pos.inside) return;

        if (this.picking && this.controller.phase === "shop") {
          this._tryCommitAt(pos.cx, pos.cy);
          return;
        }

        const board = this.controller.board;
        const hitUid = board.relicGrid.ownerOf(pos.cx, pos.cy);
        if (hitUid) {
          const inst = board.containers.relics.find((r) => r.uid === hitUid);
          if (!inst) return;
          this.selectedUid = inst.uid;
          this.onInspect({ source: "relics", item: inst });
          if (this.controller.phase === "shop") {
            this.picking = {
              mode: "relic",
              source: "relics",
              uid: inst.uid,
              itemId: inst.id,
              rotation: inst.rotation || 0,
              offsetX: pos.cx - (inst.x || 0),
              offsetY: pos.cy - (inst.y || 0),
            };
            this._dragStart = { x: e.clientX, y: e.clientY };
            this._isDragging = false;
            const def = this.controller.itemsById[inst.id];
            this.onToast(`已拿起遗物【${def ? def.name : inst.id}】：拖动或点击目标格放置，R/右键旋转`, "ok");
          }
          this.onChange();
        } else {
          this.selectedUid = null;
          this.onInspect(null);
          this.onChange();
        }
      });

      window.addEventListener("pointerup", (e) => {
        if (!this._dragStart) return;
        const wasDragging = this._isDragging;
        this._dragStart = null;
        this._isDragging = false;
        if (!wasDragging || !this.picking) return;
        const pos = this._clientToCell(e.clientX, e.clientY);
        if (pos.inside) this._tryCommitAt(pos.cx, pos.cy);
        else this.picking = null;
      });
    }

    _drawRotatedSprite(img, cells, rotation, alpha) {
      const ctx = this.ctx;
      const pad = this.pad;
      const cs = this.cellSize;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const c of cells) {
        if (c.x < minX) minX = c.x;
        if (c.y < minY) minY = c.y;
        if (c.x > maxX) maxX = c.x;
        if (c.y > maxY) maxY = c.y;
      }
      const bw = (maxX - minX + 1) * cs;
      const bh = (maxY - minY + 1) * cs;
      const cx = pad + minX * cs + bw / 2;
      const cy = pad + minY * cs + bh / 2;

      ctx.save();
      ctx.globalAlpha = alpha != null ? alpha : 1;
      ctx.translate(cx, cy);
      ctx.rotate(((rotation || 0) * Math.PI) / 2);
      const drawW = rotation % 2 === 1 ? bh : bw;
      const drawH = rotation % 2 === 1 ? bw : bh;
      ctx.drawImage(img, -drawW / 2 + 2, -drawH / 2 + 2, drawW - 4, drawH - 4);
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      const board = this.controller.board;
      const cols = board.relicCols || 5;
      const rows = board.relicRows || 3;
      const pad = this.pad;
      const cs = this.cellSize;

      ctx.clearRect(0, 0, this.logicalW, this.logicalH);
      ctx.fillStyle = "#090d16";
      ctx.fillRect(0, 0, this.logicalW, this.logicalH);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = pad + x * cs;
          const py = pad + y * cs;
          ctx.fillStyle = (x + y) % 2 === 0 ? "#121928" : "#0e1522";
          ctx.fillRect(px + 1, py + 1, cs - 2, cs - 2);
          ctx.strokeStyle = "#26334a";
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 1, py + 1, cs - 2, cs - 2);
        }
      }

      for (const r of board.containers.relics) {
        if (this.picking && this.picking.mode === "relic" && this.picking.uid === r.uid) continue;
        const def = this.controller.itemsById[r.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern || "▣", r.rotation || 0, r.x || 0, r.y || 0);
        const isSel = this.selectedUid === r.uid;
        for (const c of g.cells) {
          const px = pad + c.x * cs;
          const py = pad + c.y * cs;
          ctx.fillStyle = "rgba(161, 98, 7, 0.34)";
          ctx.fillRect(px + 2, py + 2, cs - 4, cs - 4);
          ctx.strokeStyle = isSel ? "#4ade80" : "#eab308";
          ctx.lineWidth = isSel ? 2.2 : 1.3;
          ctx.strokeRect(px + 2, py + 2, cs - 4, cs - 4);
        }
        const img = this.getItemImage(r.id);
        if (img) this._drawRotatedSprite(img, g.cells, r.rotation || 0, 0.96);
        else if (g.cells.length) {
          ctx.fillStyle = "#fef08a";
          ctx.font = "bold 10px sans-serif";
          ctx.fillText(def.name.slice(0, 4), pad + g.cells[0].x * cs + 4, pad + g.cells[0].y * cs + 18);
        }
      }

      if (this.picking && this.hoverCell && this.controller.phase === "shop") {
        const tx = this.hoverCell.cx - (this.picking.offsetX || 0);
        const ty = this.hoverCell.cy - (this.picking.offsetY || 0);
        const ignoreUid = this.picking.mode === "relic" ? this.picking.uid : null;
        const chk = board.canPlaceRelic(this.picking.itemId, tx, ty, this.picking.rotation, ignoreUid);
        const def = this.controller.itemsById[this.picking.itemId];
        if (def) {
          const g = ShapeKit.geometry(def.shapePattern || "▣", this.picking.rotation, tx, ty);
          ctx.save();
          for (const c of g.cells) {
            const px = pad + c.x * cs;
            const py = pad + c.y * cs;
            ctx.fillStyle = chk.ok ? "rgba(34, 197, 94, 0.35)" : "rgba(239, 68, 68, 0.42)";
            ctx.strokeStyle = chk.ok ? "#4ade80" : "#f87171";
            ctx.lineWidth = 2;
            ctx.fillRect(px + 2, py + 2, cs - 4, cs - 4);
            ctx.strokeRect(px + 2, py + 2, cs - 4, cs - 4);
          }
          const img = this.getItemImage(this.picking.itemId);
          if (img && g.cells.length) this._drawRotatedSprite(img, g.cells, this.picking.rotation, 0.72);
          ctx.restore();
        }
      }
    }
  }

  return { RelicGridCanvas };
});
