/* ============================================================
 * extraction_mvp/ui/board_canvas.js —— 10×8 双层背包与球道 Canvas 渲染器
 *
 * 特点：
 *   - 复用原版 PNG 贴图（../original_restore/assets_local/）并按 90° rotation 正确绘制
 *   - 8 种原素材采用专属高对比度矢量徽章，与战斗装备一眼区分
 *   - 支持按住拖拽 + 点击拾起双模式、跨容器托盘落格、R/右键旋转、绿/红幽灵预览、触发脉冲与飘字
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionUI = root.ExtractionUI || {};
  root.ExtractionUI.BoardCanvas = api.BoardCanvas;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const ShapeKit = root.ShapeKit;
  const GridKit = root.GridKit;

  const TYPE_COLORS = {
    material: "#334155",
    bag: "#1e3a8a",
    weapon: "#9a3412",
    defense: "#075985",
    accessory: "#6b21a8",
    medium: "#115e59",
    consumable: "#166534",
    relic: "#854d0e",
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

      this.pad = 12;
      this.cellSize = 51;
      this.bagsOnly = false;
      this.selected = null; // { source: "bags"|"items", uid }
      this.picking = null;  // { mode: "board"|"tray", source, uid, itemId, rotation }
      this.hoverCell = null;
      this._dragStart = null;
      this._isDragging = false;

      this.imageCache = new Map();
      this.itemFlashes = new Map();
      this.floats = [];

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
      const rel = this.assetManifest.items && this.assetManifest.items[itemId];
      if (!rel) return null;
      if (this.imageCache.has(itemId)) {
        const entry = this.imageCache.get(itemId);
        return entry.loaded ? entry.img : null;
      }
      const img = new Image();
      const entry = { img, loaded: false, failed: false };
      img.onload = () => { entry.loaded = true; };
      img.onerror = () => { entry.failed = true; };
      img.src = rel;
      this.imageCache.set(itemId, entry);
      return null;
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
            x = this.pad + (g.cells.reduce((s, c) => s + c.x, 0) / g.cells.length + 0.5) * this.cellSize;
            y = this.pad + (g.cells.reduce((s, c) => s + c.y, 0) / g.cells.length + 0.3) * this.cellSize;
          }
        }
      }
      this.floats.push({ text, kind: kind || "info", x, y, createdAt: performance.now(), dur: 900 });
      if (this.floats.length > 26) this.floats.shift();
    }

    startPickFromTray(source, uid, itemId) {
      if (this.controller.phase === "battle") {
        this.onToast("战斗中不可调整背包布局", "warn");
        return;
      }
      this.picking = { mode: "tray", source, uid, itemId, rotation: 0 };
      this.selected = null;
      this.onInspect(itemId, source, uid);
      this.onToast(`已拿起【${this.controller.itemsById[itemId]?.name || itemId}】，点击画布落位（R/右键旋转，Esc 取消）`, "info");
    }

    cancelPick() {
      this.picking = null;
      this._isDragging = false;
      this._dragStart = null;
    }

    rotateActive() {
      if (this.controller.phase === "battle") return;
      if (this.picking) {
        this.picking.rotation = (this.picking.rotation + 1) % 4;
        this.onSound("rotate");
        return;
      }
      if (this.selected) {
        const res = this.controller.board.rotateOnBoard(this.selected.uid);
        if (!res.ok) {
          this.onToast(res.reason, "warn");
          this.onSound("error");
        } else {
          this.onSound("rotate");
          this.onChange();
        }
      }
    }

    _cellFromEvent(ev) {
      const rect = this.canvas.getBoundingClientRect();
      const mx = ev.clientX - rect.left;
      const my = ev.clientY - rect.top;
      const cx = Math.floor((mx - this.pad) / this.cellSize);
      const cy = Math.floor((my - this.pad) / this.cellSize);
      if (cx < 0 || cy < 0 || cx >= this.controller.board.cols || cy >= this.controller.board.rows) return null;
      return { x: cx, y: cy, mx, my };
    }

    _hitBoardItem(cx, cy) {
      const board = this.controller.board;
      if (!this.bagsOnly) {
        const topUid = board.grid.top.ownerOf(cx, cy);
        if (topUid) {
          const inst = board.containers.items.find((i) => i.uid === topUid);
          if (inst) return { source: "items", inst };
        }
      }
      const baseUid = board.grid.base.ownerOf(cx, cy);
      if (baseUid) {
        const inst = board.containers.bags.find((b) => b.uid === baseUid);
        if (inst) return { source: "bags", inst };
      }
      return null;
    }

    _commitPickAt(cx, cy) {
      if (!this.picking) return false;
      const p = this.picking;
      const board = this.controller.board;
      let res;
      if (p.mode === "tray") {
        res = board.placeFromTray(p.source, p.uid, cx, cy, p.rotation);
      } else {
        res = board.moveOnBoard(p.uid, cx, cy, p.rotation);
      }
      if (!res.ok) {
        this.onToast(res.reason, "warn");
        this.onSound("error");
        return false;
      }
      this.picking = null;
      this.selected = { source: p.mode === "tray" ? res.placedIn : p.source, uid: res.item.uid };
      this.onSound("place");
      this.onInspect(res.item.id, this.selected.source, res.item.uid);
      this.onChange();
      return true;
    }

    _bindEvents() {
      this.canvas.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        this.rotateActive();
      });

      this.canvas.addEventListener("pointermove", (ev) => {
        const hit = this._cellFromEvent(ev);
        this.hoverCell = hit ? { x: hit.x, y: hit.y } : null;
        if (this._dragStart && !this._isDragging && hit) {
          const dist = Math.hypot(hit.mx - this._dragStart.mx, hit.my - this._dragStart.my);
          if (dist > 6 && this.controller.phase !== "battle") {
            this._isDragging = true;
            const b = this._dragStart.hit;
            this.picking = {
              mode: "board",
              source: b.source,
              uid: b.inst.uid,
              itemId: b.inst.id,
              rotation: b.inst.rotation || 0,
            };
          }
        }
      });

      this.canvas.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0) return;
        const cell = this._cellFromEvent(ev);
        if (!cell) return;

        if (this.picking) {
          this._commitPickAt(cell.x, cell.y);
          return;
        }

        const hit = this._hitBoardItem(cell.x, cell.y);
        if (!hit) {
          this.selected = null;
          this.onInspect(null);
          return;
        }
        this.selected = { source: hit.source, uid: hit.inst.uid };
        this.onInspect(hit.inst.id, hit.source, hit.inst.uid);
        this._dragStart = { mx: cell.mx, my: cell.my, hit };
        this._isDragging = false;
      });

      window.addEventListener("pointerup", (ev) => {
        if (this._isDragging && this.picking) {
          const cell = this._cellFromEvent(ev);
          if (cell) this._commitPickAt(cell.x, cell.y);
          else this.cancelPick();
        }
        this._dragStart = null;
        this._isDragging = false;
      });
    }

    _edgeToPoints(edge) {
      const x0 = this.pad + edge.x * this.cellSize;
      const y0 = this.pad + edge.y * this.cellSize;
      const s = this.cellSize;
      if (edge.side === 0) return { x1: x0, y1: y0, x2: x0 + s, y2: y0 };
      if (edge.side === 1) return { x1: x0 + s, y1: y0, x2: x0 + s, y2: y0 + s };
      if (edge.side === 2) return { x1: x0 + s, y1: y0 + s, x2: x0, y2: y0 + s };
      return { x1: x0, y1: y0 + s, x2: x0, y2: y0 };
    }

    _drawRotatedSprite(img, def, x, y, rot, alpha) {
      const ctx = this.ctx;
      const g = ShapeKit.geometry(def.shapePattern || "▣", rot || 0, x, y);
      if (!g.cells.length) return;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const c of g.cells) {
        minX = Math.min(minX, c.x); maxX = Math.max(maxX, c.x);
        minY = Math.min(minY, c.y); maxY = Math.max(maxY, c.y);
      }
      const cx = this.pad + ((minX + maxX + 1) / 2) * this.cellSize;
      const cy = this.pad + ((minY + maxY + 1) / 2) * this.cellSize;
      const bw = (maxX - minX + 1) * this.cellSize - 6;
      const bh = (maxY - minY + 1) * this.cellSize - 6;
      const drawW = rot % 2 === 1 ? bh : bw;
      const drawH = rot % 2 === 1 ? bw : bh;

      ctx.save();
      ctx.globalAlpha = alpha ?? 1;
      ctx.translate(cx, cy);
      ctx.rotate(((rot || 0) * Math.PI) / 2);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      const board = this.controller.board;
      const cols = board.cols;
      const rows = board.rows;
      const s = this.cellSize;
      const now = performance.now();

      ctx.clearRect(0, 0, this.logicalW, this.logicalH);

      // 1. 背景网格
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = this.pad + x * s;
          const py = this.pad + y * s;
          ctx.fillStyle = "#0e172a";
          ctx.fillRect(px + 1, py + 1, s - 2, s - 2);
          ctx.strokeStyle = "#1d2c48";
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 1, py + 1, s - 2, s - 2);
        }
      }

      // 2. 底层包裹
      for (const b of board.containers.bags) {
        const def = this.controller.itemsById[b.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern || "▣", b.rotation || 0, b.x, b.y);
        const isVoid = this.controller.bagRegistry.isVoidBag(def);
        const isSel = this.selected && this.selected.uid === b.uid;

        for (const c of g.cells) {
          const px = this.pad + c.x * s;
          const py = this.pad + c.y * s;
          ctx.fillStyle = isVoid ? "rgba(124, 58, 237, 0.28)" : "rgba(30, 64, 175, 0.34)";
          ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
          ctx.strokeStyle = isSel ? "#fde047" : (isVoid ? "#a78bfa" : "#60a5fa");
          ctx.lineWidth = isSel ? 2.5 : 1.5;
          ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
        }

        const img = this.getItemImage(b.id);
        if (img) this._drawRotatedSprite(img, def, b.x, b.y, b.rotation || 0, this.bagsOnly ? 0.92 : 0.35);

        if (this.bagsOnly && g.cells.length) {
          const c0 = g.cells[0];
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 11px sans-serif";
          ctx.fillText(def.name.slice(0, 4), this.pad + c0.x * s + 5, this.pad + c0.y * s + 16);
        }
      }

      // 3. 外轮廓球道
      const tracks = board.tracks || [];
      tracks.forEach((track, tIdx) => {
        const isActive = tIdx === board.ballTrackIndex;
        ctx.save();
        ctx.strokeStyle = isActive ? "#38bdf8" : "rgba(148, 163, 184, 0.4)";
        ctx.lineWidth = isActive ? 3.2 : 1.8;
        ctx.beginPath();
        track.forEach((edge, i) => {
          const p = this._edgeToPoints(edge);
          if (i === 0) ctx.moveTo(p.x1, p.y1);
          ctx.lineTo(p.x2, p.y2);
        });
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      });

      // 4. 上层物品与触发孔/Buff 点
      if (!this.bagsOnly) {
        const battleSnap = this.controller.activeBattle ? this.controller.activeBattle.snapshot() : null;
        for (const it of board.containers.items) {
          const def = this.controller.itemsById[it.id];
          if (!def) continue;
          if (battleSnap && battleSnap.consumedUids.includes(it.uid)) continue;
          const rot = (battleSnap && battleSnap.itemRotations && battleSnap.itemRotations[it.uid] != null)
            ? battleSnap.itemRotations[it.uid]
            : (it.rotation || 0);
          const g = ShapeKit.geometry(def.shapePattern || "▣", rot, it.x, it.y);
          const isSel = this.selected && this.selected.uid === it.uid;
          const flash = this.itemFlashes.get(it.uid);
          const isFlashing = flash && flash.expiresAt > now;

          for (const c of g.cells) {
            const px = this.pad + c.x * s;
            const py = this.pad + c.y * s;
            ctx.fillStyle = def.type === "material" ? (def.color || "#334155") : (TYPE_COLORS[def.type] || "#475569");
            ctx.globalAlpha = def.type === "material" ? 0.85 : 0.72;
            ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = isFlashing ? flash.color : (isSel ? "#fde047" : "#94a3b8");
            ctx.lineWidth = isFlashing ? 3.2 : (isSel ? 2.4 : 1.2);
            ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
          }

          if (def.type === "material" || def.type === "blueprint") {
            const c0 = g.cells[0];
            if (c0) {
              const px = this.pad + c0.x * s;
              const py = this.pad + c0.y * s;
              ctx.font = "18px sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(def.icon || (def.type === "blueprint" ? "📜" : "◆"), px + s / 2, py + s / 2 + 2);
              ctx.fillStyle = "#f8fafc";
              ctx.font = "bold 9.5px sans-serif";
              ctx.fillText(def.name.slice(0, 4), px + s / 2, py + s - 8);
              ctx.textAlign = "left";
            }
          } else {
            const img = this.getItemImage(it.id);
            if (img) {
              this._drawRotatedSprite(img, def, it.x, it.y, rot, 0.96);
            } else if (g.cells.length) {
              const c0 = g.cells[0];
              ctx.fillStyle = "#f8fafc";
              ctx.font = "bold 10.5px sans-serif";
              ctx.fillText(def.name.slice(0, 4), this.pad + c0.x * s + 6, this.pad + c0.y * s + 22);
            }
          }

          // 触发孔 ◉/◆
          for (const tr of g.triggers) {
            const p = this._edgeToPoints(tr);
            const mx = (p.x1 + p.x2) / 2;
            const my = (p.y1 + p.y2) / 2;
            ctx.save();
            ctx.fillStyle = tr.type === "diamond" ? "#c084fc" : "#fde047";
            ctx.strokeStyle = "#0b1120";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(mx, my, 5.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Buff 点 ☆◇○
          for (const bp of g.buffPoints) {
            const bx = this.pad + (bp.x + 0.5) * s;
            const by = this.pad + (bp.y + 0.5) * s;
            ctx.save();
            ctx.fillStyle = bp.buffType === "star" ? "#fde047" : bp.buffType === "diamondBuff" ? "#38bdf8" : "#4ade80";
            ctx.font = "bold 12px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(bp.buffType === "star" ? "★" : bp.buffType === "diamondBuff" ? "◆" : "●", bx, by + 4);
            ctx.restore();
          }

          // 物品战斗异常/计数角标
          if (battleSnap && g.cells.length) {
            const st = battleSnap.itemStatuses && battleSnap.itemStatuses[it.uid];
            const cnt = battleSnap.itemCounters && battleSnap.itemCounters[it.uid];
            const c0 = g.cells[0];
            if (st && (st.sealed > 0 || st.corroded > 0)) {
              ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
              ctx.fillRect(this.pad + c0.x * s + 4, this.pad + c0.y * s + 4, 24, 16);
              ctx.fillStyle = "#fca5a5";
              ctx.font = "bold 10px sans-serif";
              ctx.fillText(st.sealed > 0 ? "🔒" : "🧪", this.pad + c0.x * s + 8, this.pad + c0.y * s + 15);
            }
            if (cnt) {
              ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
              ctx.fillRect(this.pad + c0.x * s + s - 26, this.pad + c0.y * s + s - 19, 22, 15);
              ctx.fillStyle = "#fde047";
              ctx.font = "bold 10px sans-serif";
              ctx.fillText(String(cnt.current), this.pad + c0.x * s + s - 22, this.pad + c0.y * s + s - 8);
            }
          }
        }
      }

      // 5. 实时球体位置
      const activeTrack = tracks[board.ballTrackIndex];
      if (activeTrack && activeTrack.length) {
        let progress = board.ballEdgeIndex || 0;
        if (this.controller.activeBattle) {
          progress = this.controller.activeBattle.engine.runner.progress;
        }
        const idx = ((Math.floor(progress) % activeTrack.length) + activeTrack.length) % activeTrack.length;
        const frac = progress - Math.floor(progress);
        const edge = activeTrack[idx];
        const p = this._edgeToPoints(edge);
        const bx = p.x1 + (p.x2 - p.x1) * frac;
        const by = p.y1 + (p.y2 - p.y1) * frac;
        ctx.save();
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }

      // 6. 拿起/拖拽合法幽灵预览
      if (this.picking && this.hoverCell) {
        const def = this.controller.itemsById[this.picking.itemId];
        if (def) {
          const ignoreUid = this.picking.mode === "board" ? this.picking.uid : null;
          const chk = board.canPlaceOnBoard(this.picking.itemId, this.hoverCell.x, this.hoverCell.y, this.picking.rotation, ignoreUid);
          const g = ShapeKit.geometry(def.shapePattern || "▣", this.picking.rotation, this.hoverCell.x, this.hoverCell.y);
          for (const c of g.cells) {
            const px = this.pad + c.x * s;
            const py = this.pad + c.y * s;
            ctx.fillStyle = chk.ok ? "rgba(34, 197, 94, 0.35)" : "rgba(239, 68, 68, 0.38)";
            ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
            ctx.strokeStyle = chk.ok ? "#4ade80" : "#f87171";
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
          }
        }
      }

      // 7. 浮动飘字
      for (let i = this.floats.length - 1; i >= 0; i--) {
        const f = this.floats[i];
        const age = now - f.createdAt;
        if (age >= f.dur) {
          this.floats.splice(i, 1);
          continue;
        }
        const t = age / f.dur;
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = "#090f1d";
        ctx.lineWidth = 3;
        ctx.strokeText(f.text, f.x, f.y - t * 34);
        ctx.fillStyle = FLOAT_COLORS[f.kind] || "#e2e8f0";
        ctx.fillText(f.text, f.x, f.y - t * 34);
        ctx.restore();
      }
    }
  }

  return { BoardCanvas };
});
