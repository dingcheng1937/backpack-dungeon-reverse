/* ============================================================
 * original_restore/ui/board_canvas.js —— 10×8 双层背包与球道 Canvas 渲染器
 *
 * 特点：
 *   - 原版素材优先：按 ASSET_MANIFEST 加载原版 PNG 贴图，并按物品 90° rotation 旋转绘制；
 *   - 支持真实按住拖拽摆放 + 点击拾起落格双模式、R/右键旋转、绿/红合法幽灵预览；
 *   - 战斗视觉增强：触发脉冲高亮框、物品封印(🔒)/腐蚀(🧪)状态角标、物品计数角标、浮动飘字。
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

  const FLOAT_COLORS = {
    damage: "#fbbf24",
    crit: "#fde047",
    armor: "#60a5fa",
    heal: "#4ade80",
    buff: "#38bdf8",
    debuff: "#c084fc",
    enemy_hit: "#f87171",
    miss: "#94a3b8",
    info: "#e2e8f0",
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
      this.onSound = opts.onSound || function () {};

      this.pad = 14;
      this.cellSize = 52;
      this.bagsOnly = false;
      this.selected = null; // { source: "bags"|"items", uid }
      this.picking = null;  // { mode: "board"|"tray"|"craft", source, uid, itemId, rotation, offsetX, offsetY }
      this.hoverCell = null;
      this._dragStart = null;
      this._isDragging = false;

      this.imageCache = new Map();
      this.itemFlashes = new Map(); // uid -> { expiresAt, color }
      this.floats = []; // [{ text, kind, x, y, createdAt, dur }]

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

    flashItem(uid, kind) {
      if (!uid) return;
      const color = kind === "crit" ? "#fde047" : kind === "armor" ? "#38bdf8" : kind === "heal" ? "#4ade80" : "#f97316";
      this.itemFlashes.set(uid, { expiresAt: performance.now() + 280, color });
    }

    addFloat(text, kind, side, uid) {
      let x = side === "enemy" ? this.logicalW * 0.72 : this.logicalW * 0.28;
      let y = this.pad + 40;
      if (uid) {
        const it = this.controller.board.containers.items.find((i) => i.uid === uid);
        const def = it && this.controller.itemsById[it.id];
        if (it && def) {
          const g = ShapeKit.geometry(def.shapePattern || "▣", it.rotation || 0, it.x, it.y);
          if (g.cells.length) {
            const avgX = g.cells.reduce((s, c) => s + c.x, 0) / g.cells.length;
            const avgY = g.cells.reduce((s, c) => s + c.y, 0) / g.cells.length;
            x = this.pad + (avgX + 0.5) * this.cellSize;
            y = this.pad + (avgY + 0.3) * this.cellSize;
          }
        }
      }
      x += (Math.random() - 0.5) * 18;
      this.floats.push({ text, kind: kind || "info", x, y, createdAt: performance.now(), dur: 920 });
      if (this.floats.length > 28) this.floats.shift();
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
      this.onToast(`已拿起【${def ? def.name : inst.id}】：拖动或点击画布放置，按 R / 右键旋转`, "ok");
    }

    beginExternalDrag(source, inst, clientX, clientY) {
      if (this.controller.phase !== "shop") return;
      this.startPickFromTray(source, inst);
      this._dragStart = { x: clientX, y: clientY };
      this._isDragging = false;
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
      this._dragStart = null;
      this._isDragging = false;
    }

    rotateActive() {
      if (this.controller.phase !== "shop") return false;
      if (this.picking) {
        this.picking.rotation = (this.picking.rotation + 1) % 4;
        this.onToast("已旋转 90°");
        return true;
      }
      if (this.selected) {
        const res = this.controller.board.rotateOnBoard(this.selected.uid);
        if (!res.ok) {
          this.onToast(`原地旋转失败：${res.reason}（可拖动或点击拿起后再按 R）`, "err");
          this.onSound("error");
        } else {
          this.onToast("已顺时针旋转 90°", "ok");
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
      const inside = cx >= 0 && cy >= 0 && cx < this.controller.board.cols && cy < this.controller.board.rows;
      return { cx, cy, inside };
    }

    _commitPickAt(cx, cy) {
      if (!this.picking) return false;
      const board = this.controller.board;
      const tx = cx - (this.picking.offsetX || 0);
      const ty = cy - (this.picking.offsetY || 0);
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
        this.onSound("error");
        return false;
      }
      const placed = res.item;
      const wasCraft = this.picking.mode === "craft";
      this.picking = null;
      if (placed) {
        const def = this.controller.itemsById[placed.id];
        this.selected = { source: def && def.type === "bag" ? "bags" : "items", uid: placed.uid };
        this.onInspect({ source: this.selected.source, item: placed });
      }
      this.onToast(wasCraft ? "合成并摆放成功！" : "摆放成功", "ok");
      this.onSound(wasCraft ? "craft" : "place");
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

        const board = this.controller.board;

        // 1) 若正在拿着物品，尝试落格
        if (this.picking && this.controller.phase === "shop") {
          this._commitPickAt(pos.cx, pos.cy);
          return;
        }

        // 2) 点选/按住拖动画布物品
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
            this._dragStart = { x: e.clientX, y: e.clientY };
            this._isDragging = false;
            const def = this.controller.itemsById[inst.id];
            this.onToast(`已拿起【${def ? def.name : inst.id}】：拖动或点击放置，R/右键旋转，Esc 取消`, "ok");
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
              this._dragStart = { x: e.clientX, y: e.clientY };
              this._isDragging = false;
              const def = this.controller.itemsById[inst.id];
              this.onToast(`已拿起包裹【${def ? def.name : inst.id}】：拖动或点击拼接扩格，R/右键旋转`, "ok");
            }
          }
          this.onChange();
          return;
        }

        this.selected = null;
        this.onInspect(null);
        this.onChange();
      });

      window.addEventListener("pointerup", (e) => {
        if (!this._dragStart) return;
        const wasDragging = this._isDragging;
        this._dragStart = null;
        this._isDragging = false;
        if (!wasDragging || !this.picking) return;
        const pos = this._clientToCell(e.clientX, e.clientY);
        if (pos.inside) {
          if (!this._commitPickAt(pos.cx, pos.cy)) {
            if (this.picking && this.picking.mode === "board") this.picking = null;
          }
        } else if (this.picking && this.picking.mode === "board") {
          this.picking = null;
        }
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
      const now = performance.now();

      ctx.clearRect(0, 0, this.logicalW, this.logicalH);
      ctx.fillStyle = "#060a11";
      ctx.fillRect(0, 0, this.logicalW, this.logicalH);

      // 1) 10×8 底板格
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
        if (img) this._drawRotatedSprite(img, g.cells, b.rotation || 0, this.bagsOnly ? 0.95 : 0.42);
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
        const itemStatuses = (battleSnap && battleSnap.itemStatuses) || {};
        const itemCounters = (battleSnap && battleSnap.itemCounters) || {};
        const itemRotations = (battleSnap && battleSnap.itemRotations) || {};

        for (const it of board.containers.items) {
          if (this.picking && this.picking.mode === "board" && this.picking.uid === it.uid) continue;
          const def = this.controller.itemsById[it.id];
          if (!def) continue;
          const liveRot = itemRotations[it.uid] != null ? itemRotations[it.uid] : (it.rotation || 0);
          const g = ShapeKit.geometry(def.shapePattern || "▣", liveRot, it.x, it.y);
          const isSel = this.selected && this.selected.uid === it.uid;
          const isConsumed = consumed.has(it.uid);
          const st = itemStatuses[it.uid];
          const flash = this.itemFlashes.get(it.uid);
          const isFlashing = flash && flash.expiresAt > now;
          const baseCol = TYPE_COLORS[def.type] || "#475569";

          for (const c of g.cells) {
            const px = pad + c.x * cs;
            const py = pad + c.y * cs;
            ctx.fillStyle = isConsumed ? "rgba(71,85,105,0.25)" : st && st.sealed > 0 ? "rgba(126,34,206,0.35)" : st && st.corroded > 0 ? "rgba(101,163,13,0.3)" : `${baseCol}44`;
            ctx.fillRect(px + 3, py + 3, cs - 6, cs - 6);
            ctx.strokeStyle = isFlashing ? flash.color : isSel ? "#4ade80" : st && st.sealed > 0 ? "#c084fc" : st && st.corroded > 0 ? "#a3e635" : baseCol;
            ctx.lineWidth = isFlashing ? 3.2 : isSel ? 2.4 : 1.4;
            ctx.strokeRect(px + 3, py + 3, cs - 6, cs - 6);
          }

          const img = this.getItemImage(it.id);
          if (img) {
            this._drawRotatedSprite(img, g.cells, liveRot, isConsumed ? 0.3 : st && st.sealed > 0 ? 0.45 : 0.96);
          } else if (g.cells.length) {
            const c0 = g.cells[0];
            ctx.fillStyle = "#f8fafc";
            ctx.font = "bold 10px sans-serif";
            ctx.fillText(def.name.slice(0, 4), pad + c0.x * cs + 5, pad + c0.y * cs + 18);
          }

          // 物品异常状态（封印/腐蚀）与计数器角标
          if (g.cells.length) {
            const c0 = g.cells[0];
            const bx = pad + c0.x * cs;
            const by = pad + c0.y * cs;
            if (st && (st.sealed > 0 || st.corroded > 0)) {
              ctx.save();
              ctx.fillStyle = st.sealed > 0 ? "rgba(88, 28, 135, 0.9)" : "rgba(63, 98, 18, 0.9)";
              ctx.fillRect(bx + 3, by + cs - 17, cs - 6, 14);
              ctx.fillStyle = "#f8fafc";
              ctx.font = "bold 9.5px sans-serif";
              ctx.fillText(st.sealed > 0 ? `🔒${st.sealed}s` : `🧪${st.corroded}s`, bx + 6, by + cs - 7);
              ctx.restore();
            }
            const cnt = itemCounters[it.uid];
            if (cnt) {
              ctx.save();
              const label = cnt.max ? `${cnt.current}/${cnt.max}` : `${cnt.current}`;
              ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
              ctx.fillRect(bx + 3, by + 3, 28, 13);
              ctx.fillStyle = "#fde047";
              ctx.font = "bold 9.5px sans-serif";
              ctx.fillText(label, bx + 5, by + 13);
              ctx.restore();
            }
          }

          // 绘制 ◉/◆ 触发孔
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

          // 选中时高亮 ☆◇○ Buff 影响格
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

      // 4) 绘制全部外轮廓闭合球道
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

      // 5) 绘制触发球
      const activeTrack = board.tracks[board.ballTrackIndex];
      if (activeTrack && activeTrack.length) {
        let prog = board.ballEdgeIndex || 0;
        if (this.controller.activeBattle) prog = this.controller.activeBattle.runner.progress;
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

      // 6) 拾起/拖拽预览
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

      // 7) 战斗浮动飘字
      this.floats = this.floats.filter((f) => now - f.createdAt < f.dur);
      for (const f of this.floats) {
        const p = (now - f.createdAt) / f.dur;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p * p);
        ctx.font = f.kind === "crit" ? "bold 15px sans-serif" : "bold 12.5px sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = "rgba(0,0,0,0.85)";
        ctx.lineWidth = 3;
        const fy = f.y - p * 34;
        ctx.strokeText(f.text, f.x, fy);
        ctx.fillStyle = FLOAT_COLORS[f.kind] || "#f8fafc";
        ctx.fillText(f.text, f.x, fy);
        ctx.restore();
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
