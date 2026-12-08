/* ============================================================
 * original_restore/ui/board_canvas.js —— 10×8 双层背包与球道 Canvas 渲染器
 *
 * 特点：
 *   - 原版素材优先：按 ASSET_MANIFEST 加载原版 PNG 贴图，并按物品 90° rotation 旋转绘制；
 *     若本地未解包素材则无缝回退为清晰色块+名称。
 *   - 严格双层可视化：底板格 → 底层包裹(bags) → 上层物品(items) → ◉/◆ 触发孔 → ☆◇○ Buff 接线 → 闭合发光球道与光球。
 *   - 支持「只看包裹」模式、拖拽/点放、R/右键旋转、绿/红合法幽灵预览。
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalUI = root.OriginalUI || {};
  root.OriginalUI.BoardCanvas = api.BoardCanvas;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const ShapeKit = root.ShapeKit;
  const GridKit = root.GridKit;

  const TYPE_COLORS = {
    bag: "#1e40af",
    weapon: "#b45309",
    defense: "#0369a1",
    accessory: "#7e22ce",
    medium: "#0f766e",
    consumable: "#15803d",
    relic: "#a16207",
  };

  class BoardCanvas {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.controller = opts.controller;
      this.assetManifest = opts.assetManifest || { items: {} };
      this.onInspect = opts.onInspect || function () {};
      this.onToast = opts.onToast || function () {};
      this.onChange = opts.onChange || function () {};

      this.pad = 14;
      this.cellSize = 52;
      this.bagsOnly = false;
      this.selected = null; // { source: "bags"|"items", uid }
      this.picking = null;  // { mode: "board"|"tray"|"craft", source, uid, itemId, rotation, offsetX, offsetY }
      this.hoverCell = null;

      this.imageCache = new Map();
      this._setupSize();
      this._bindEvents();
    }

    _setupSize() {
      const cols = this.controller.board.cols;
      const rows = this.controller.board.rows;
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
        this.onToast("仅商店备战阶段可调整背包布局", "warn");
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
      this.selected = null;
      this.onInspect({ source, item: inst });
      const def = this.controller.itemsById[inst.id];
      this.onToast(`已拿起【${def ? def.name : inst.id}】：点击画布放置，按 R / 右键旋转`, "ok");
    }

    startPickCraftResult(recipe) {
      this.picking = {
        mode: "craft",
        source: "craft",
        uid: "__craft__",
        itemId: recipe.resultId,
        rotation: 0,
        offsetX: 0,
        offsetY: 0,
      };
      this.selected = null;
      const def = this.controller.itemsById[recipe.resultId];
      this.onToast(`合成已扣料：点击画布放置【${def ? def.name : recipe.resultId}】（Esc 取消并回滚）`, "ok");
    }

    cancelPick() {
      if (this.picking && this.picking.mode === "craft" && this.controller.board.craftTx.isActive) {
        this.controller.board.rollbackCraft();
        this.onToast("已取消合成并完整回滚扣除的材料", "warn");
        this.onChange();
      }
      this.picking = null;
    }

    rotateActive() {
      if (this.controller.phase !== "shop") return;
      if (this.picking) {
        this.picking.rotation = (this.picking.rotation + 1) % 4;
        this.onToast("已旋转 90°");
        return;
      }
      if (this.selected) {
        const res = this.controller.board.rotateOnBoard(this.selected.uid);
        if (!res.ok) this.onToast(`原地旋转失败：${res.reason}（可点击拿起后再按 R）`, "err");
        else {
          this.onToast("已顺时针旋转 90°", "ok");
          this.onChange();
        }
      }
    }

    _clientToCell(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const px = ((clientX - rect.left) * this.logicalW) / rect.width;
      const py = ((clientY - rect.top) * this.logicalH) / rect.height;
      const cx = Math.floor((px - this.pad) / this.cellSize);
      const cy = Math.floor((py - this.pad) / this.cellSize);
      const inside = cx >= 0 && cy >= 0 && cx < this.controller.board.cols && cy < this.controller.board.rows;
      return { cx, cy, inside };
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

      this.canvas.addEventListener("pointerleave", () => {
        this.hoverCell = null;
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        const pos = this._clientToCell(e.clientX, e.clientY);
        if (!pos.inside) return;

        const board = this.controller.board;

        // 1) 若正在拿着物品（来自托盘、画布挪动或合成产物），尝试落格
        if (this.picking && this.controller.phase === "shop") {
          const tx = pos.cx - (this.picking.offsetX || 0);
          const ty = pos.cy - (this.picking.offsetY || 0);
          let res;
          if (this.picking.mode === "tray") {
            res = board.placeFromTray(this.picking.source, this.picking.uid, tx, ty, this.picking.rotation);
          } else if (this.picking.mode === "board") {
            res = board.moveOnBoard(this.picking.uid, tx, ty, this.picking.rotation);
          } else if (this.picking.mode === "craft") {
            res = board.commitCraftToBoard(tx, ty, this.picking.rotation);
          }
          if (!res || !res.ok) {
            this.onToast(`无法放置：${res ? res.reason : "位置冲突"}`, "err");
            return;
          }
          const placed = res.item;
          this.picking = null;
          if (placed) {
            const def = this.controller.itemsById[placed.id];
            this.selected = { source: def && def.type === "bag" ? "bags" : "items", uid: placed.uid };
            this.onInspect({ source: this.selected.source, item: placed });
          }
          this.onToast("摆放成功", "ok");
          this.onChange();
          return;
        }

        // 2) 点选画布物品（非只看包裹模式优先命中上层 items，其次命中底层 bags）
        const topUid = !this.bagsOnly ? board.grid.top.ownerOf(pos.cx, pos.cy) : null;
        const baseUid = board.grid.base.ownerOf(pos.cx, pos.cy);

        if (topUid) {
          const inst = board.containers.items.find((i) => i.uid === topUid);
          if (!inst) return;
          this.selected = { source: "items", uid: inst.uid };
          this.onInspect({ source: "items", item: inst });
          if (this.controller.phase === "shop") {
            this.picking = {
              mode: "board",
              source: "items",
              uid: inst.uid,
              itemId: inst.id,
              rotation: inst.rotation || 0,
              offsetX: pos.cx - inst.x,
              offsetY: pos.cy - inst.y,
            };
            const def = this.controller.itemsById[inst.id];
            this.onToast(`已拿起【${def ? def.name : inst.id}】：点击目标格放置，R 旋转，Esc 取消`, "ok");
          }
          this.onChange();
          return;
        }

        if (baseUid) {
          const inst = board.containers.bags.find((b) => b.uid === baseUid);
          if (!inst) return;
          this.selected = { source: "bags", uid: inst.uid };
          this.onInspect({ source: "bags", item: inst });
          if (this.controller.phase === "shop") {
            if (!board.grid.isBaseEmpty(inst.uid)) {
              this.onToast("该包裹上方仍有物品，请先移出内部物品再移动包裹", "warn");
            } else {
              this.picking = {
                mode: "board",
                source: "bags",
                uid: inst.uid,
                itemId: inst.id,
                rotation: inst.rotation || 0,
                offsetX: pos.cx - inst.x,
                offsetY: pos.cy - inst.y,
              };
              const def = this.controller.itemsById[inst.id];
              this.onToast(`已拿起包裹【${def ? def.name : inst.id}】：点击目标格拼接扩格，R 旋转`, "ok");
            }
          }
          this.onChange();
          return;
        }

        this.selected = null;
        this.onInspect(null);
        this.onChange();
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
      const pad = this.pad;
      const cs = this.cellSize;

      ctx.clearRect(0, 0, this.logicalW, this.logicalH);
      ctx.fillStyle = "#060a11";
      ctx.fillRect(0, 0, this.logicalW, this.logicalH);

      // 1) 10×8 底板格（不可直接放装备，需铺包裹）
      for (let y = 0; y < board.rows; y++) {
        for (let x = 0; x < board.cols; x++) {
          const px = pad + x * cs;
          const py = pad + y * cs;
          const unlocked = board.grid.isCellUnlocked(x, y);
          ctx.fillStyle = unlocked ? ((x + y) % 2 === 0 ? "#0d131f" : "#0a101a") : "#05070c";
          ctx.fillRect(px + 1, py + 1, cs - 2, cs - 2);
          ctx.strokeStyle = unlocked ? "#1a2538" : "#111622";
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 1, py + 1, cs - 2, cs - 2);
        }
      }

      // 2) 底层包裹（bags[]）
      for (const b of board.containers.bags) {
        if (this.picking && this.picking.mode === "board" && this.picking.uid === b.uid) continue;
        const def = this.controller.itemsById[b.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern || "▣", b.rotation || 0, b.x, b.y);
        const isSel = this.selected && this.selected.uid === b.uid;
        for (const c of g.cells) {
          const px = pad + c.x * cs;
          const py = pad + c.y * cs;
          ctx.fillStyle = "rgba(30, 64, 175, 0.34)";
          ctx.fillRect(px + 2, py + 2, cs - 4, cs - 4);
          ctx.strokeStyle = isSel ? "#facc15" : "#3b82f6";
          ctx.lineWidth = isSel ? 2.2 : 1.2;
          ctx.strokeRect(px + 2, py + 2, cs - 4, cs - 4);
        }
        const img = this.getItemImage(b.id);
        if (img) {
          this._drawRotatedSprite(img, g.cells, b.rotation || 0, this.bagsOnly ? 0.95 : 0.42);
        }
        if (this.bagsOnly && g.cells.length) {
          const c0 = g.cells[0];
          ctx.fillStyle = "#e0f2fe";
          ctx.font = "bold 10px sans-serif";
          ctx.fillText(def.name.slice(0, 5), pad + c0.x * cs + 5, pad + c0.y * cs + 14);
        }
      }

      // 3) 上层物品（items[]）
      if (!this.bagsOnly) {
        const battleSnap = this.controller.activeBattle ? this.controller.activeBattle.snapshot() : null;
        const consumed = new Set(battleSnap ? battleSnap.consumedUids : []);

        for (const it of board.containers.items) {
          if (this.picking && this.picking.mode === "board" && this.picking.uid === it.uid) continue;
          const def = this.controller.itemsById[it.id];
          if (!def) continue;
          const g = ShapeKit.geometry(def.shapePattern || "▣", it.rotation || 0, it.x, it.y);
          const isSel = this.selected && this.selected.uid === it.uid;
          const isConsumed = consumed.has(it.uid);
          const baseCol = TYPE_COLORS[def.type] || "#475569";

          for (const c of g.cells) {
            const px = pad + c.x * cs;
            const py = pad + c.y * cs;
            ctx.fillStyle = isConsumed ? "rgba(71,85,105,0.25)" : `${baseCol}44`;
            ctx.fillRect(px + 3, py + 3, cs - 6, cs - 6);
            ctx.strokeStyle = isSel ? "#4ade80" : baseCol;
            ctx.lineWidth = isSel ? 2.4 : 1.4;
            ctx.strokeRect(px + 3, py + 3, cs - 6, cs - 6);
          }

          const img = this.getItemImage(it.id);
          if (img) {
            this._drawRotatedSprite(img, g.cells, it.rotation || 0, isConsumed ? 0.3 : 0.96);
          } else if (g.cells.length) {
            const c0 = g.cells[0];
            ctx.fillStyle = "#f8fafc";
            ctx.font = "bold 10px sans-serif";
            ctx.fillText(def.name.slice(0, 4), pad + c0.x * cs + 5, pad + c0.y * cs + 18);
          }

          // 绘制 ◉/◆ 触发孔（贴合格子边中点）
          for (const tr of g.triggers) {
            const mp = GridKit.edgeMidpoint(tr);
            const tx = pad + mp.x * cs;
            const ty = pad + mp.y * cs;
            ctx.save();
            ctx.fillStyle = tr.type === "diamond" ? "#c084fc" : "#facc15";
            ctx.strokeStyle = "#090d14";
            ctx.lineWidth = 1.5;
            if (tr.type === "diamond") {
              ctx.beginPath();
              ctx.moveTo(tx, ty - 6);
              ctx.lineTo(tx + 6, ty);
              ctx.lineTo(tx, ty + 6);
              ctx.lineTo(tx - 6, ty);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else {
              ctx.beginPath();
              ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
          }

          // 选中时高亮它的 ☆◇○ Buff 影响格
          if (isSel && g.buffPoints.length) {
            for (const bp of g.buffPoints) {
              const bx = pad + (bp.x + 0.5) * cs;
              const by = pad + (bp.y + 0.5) * cs;
              ctx.save();
              ctx.fillStyle = "#fde047";
              ctx.font = "bold 16px sans-serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              const sym = bp.buffType === "star" ? "★" : bp.buffType === "diamondBuff" ? "◆" : "●";
              ctx.fillText(sym, bx, by);
              ctx.restore();
            }
          }
        }
      }

      // 4) 绘制全部外轮廓闭合球道（主轨道高亮）
      for (let ti = 0; ti < board.tracks.length; ti++) {
        const track = board.tracks[ti];
        if (!track.length) continue;
        const isMain = ti === board.ballTrackIndex;
        ctx.save();
        ctx.strokeStyle = isMain ? "#38bdf8" : "rgba(148, 163, 184, 0.45)";
        ctx.lineWidth = isMain ? 3 : 1.6;
        ctx.beginPath();
        for (let i = 0; i < track.length; i++) {
          const e = track[i];
          const [x1, y1, x2, y2] = this._edgeSegment(e);
          if (i === 0) ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // 5) 绘制触发球（战斗中平滑插值移动，备战期停留在起始边）
      const activeTrack = board.tracks[board.ballTrackIndex];
      if (activeTrack && activeTrack.length) {
        let prog = board.ballEdgeIndex || 0;
        if (this.controller.activeBattle) {
          prog = this.controller.activeBattle.runner.progress;
        }
        const idx = Math.floor(prog) % activeTrack.length;
        const frac = prog - Math.floor(prog);
        const edge = activeTrack[idx];
        const [x1, y1, x2, y2] = this._edgeSegment(edge);
        const bx = x1 + (x2 - x1) * frac;
        const by = y1 + (y2 - y1) * frac;

        ctx.save();
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // 6) 拾起预览（绿=合法，红=冲突）
      if (this.picking && this.hoverCell && this.controller.phase === "shop") {
        const tx = this.hoverCell.cx - (this.picking.offsetX || 0);
        const ty = this.hoverCell.cy - (this.picking.offsetY || 0);
        const ignoreUid = this.picking.mode === "board" ? this.picking.uid : null;
        const chk = board.canPlaceOnBoard(this.picking.itemId, tx, ty, this.picking.rotation, ignoreUid);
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

    _edgeSegment(e) {
      const x = this.pad + e.x * this.cellSize;
      const y = this.pad + e.y * this.cellSize;
      const cs = this.cellSize;
      if (e.side === 0) return [x, y, x + cs, y];
      if (e.side === 1) return [x + cs, y, x + cs, y + cs];
      if (e.side === 2) return [x + cs, y + cs, x, y + cs];
      return [x, y + cs, x, y];
    }
  }

  return { BoardCanvas };
});
