/* ============================================================
 * extraction_mvp/ui/board_canvas.js —— 10×8 双层背包与球道 Canvas 渲染器
 *
 * 特点：
 *   - 接入全局 DragController：支持跨容器真实按住拖拽 + 单击拾起落位、精准抓取锚点、互换/顶起换手
 *   - 精确 CSS 缩放坐标换算，杜绝页面缩放点击错位
 *   - 预览阶段实时叠加绘制旋转后的触发孔 ◉/◆ 与球道命中高光、Buff 点 ☆/◇/○
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionUI = root.ExtractionUI || {};
  root.ExtractionUI.BoardCanvas = api.BoardCanvas;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const ShapeKit = root.ShapeKit;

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
      this.drag = opts.drag;
      this.onToast = opts.onToast || function () {};
      this.onChange = opts.onChange || function () {};

      this.pad = 12;
      this.cellSize = 51;
      this.bagsOnly = false;

      this.itemFlashes = new Map();
      this.floats = [];

      this._setupSize();
      this._bindEvents();
      this.drag.registerGrid("board", this);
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
            x = this.pad + (g.cells.reduce((s, c) => s + c.x, 0) / g.cells.length + 0.5) * this.cellSize;
            y = this.pad + (g.cells.reduce((s, c) => s + c.y, 0) / g.cells.length + 0.3) * this.cellSize;
          }
        }
      }
      this.floats.push({ text, kind: kind || "info", x, y, createdAt: performance.now(), dur: 900 });
      if (this.floats.length > 26) this.floats.shift();
    }

    // 兼容旧调用入口（按钮「放画布」）
    startPickFromTray(source, uid, itemId) {
      this.drag.startClickPick({ source, uid, itemId, rotation: 0 });
    }

    cancelPick() {
      this.drag.cancel();
    }

    rotateActive() {
      this.drag.rotateActiveOrSelected();
    }

    cellFromClient(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const mx = ((clientX - rect.left) * this.logicalW) / rect.width;
      const my = ((clientY - rect.top) * this.logicalH) / rect.height;
      const cx = Math.floor((mx - this.pad) / this.cellSize);
      const cy = Math.floor((my - this.pad) / this.cellSize);
      if (cx < 0 || cy < 0 || cx >= this.controller.board.cols || cy >= this.controller.board.rows) return null;
      return { x: cx, y: cy };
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

    _bindEvents() {
      this.canvas.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        if (this.drag.active) {
          this.drag.rotateActiveOrSelected();
          return;
        }
        const cell = this.cellFromClient(ev.clientX, ev.clientY);
        if (cell) {
          const hit = this._hitBoardItem(cell.x, cell.y);
          if (hit) {
            this.drag.setSelection({ container: "board", source: hit.source, uid: hit.inst.uid, itemId: hit.inst.id });
          }
        }
        this.drag.rotateActiveOrSelected();
      });

      this.canvas.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0) return;
        const cell = this.cellFromClient(ev.clientX, ev.clientY);
        if (!cell) return;

        if (this.drag.active && this.drag.active.mode === "click") {
          this.drag.commitAtClientPoint(ev.clientX, ev.clientY);
          return;
        }

        const hit = this._hitBoardItem(cell.x, cell.y);
        if (!hit) {
          this.drag.clearSelection();
          return;
        }

        this.drag.setSelection({ container: "board", source: hit.source, uid: hit.inst.uid, itemId: hit.inst.id });

        if (this.controller.phase === "battle") return;

        if (hit.source === "bags" && !this.controller.board.grid.isBaseEmpty(hit.inst.uid)) {
          this.onToast("该包裹上方仍有物品，请先将内部物品拖到储物格或临时区再移动包裹", "warn");
          return;
        }

        this.drag.beginPointerDrag({
          source: hit.source,
          uid: hit.inst.uid,
          itemId: hit.inst.id,
          rotation: hit.inst.rotation || 0,
          grabOffsetX: cell.x - (hit.inst.x || 0),
          grabOffsetY: cell.y - (hit.inst.y || 0),
        }, ev);
      });
    }

    render() {
      const ctx = this.ctx;
      const board = this.controller.board;
      const cols = board.cols;
      const rows = board.rows;
      const s = this.cellSize;
      const now = performance.now();
      const TYPE_COLORS = root.ExtractionUI.TYPE_COLORS;
      const drawSprite = root.ExtractionUI.drawRotatedItemSprite;
      const edgeToPoints = (e) => root.ExtractionUI.edgeToPoints(this.pad, s, e);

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

      const gp = this.drag.getPreviewForGrid("board");
      const highlightTargetUid = gp && gp.preview
        ? (gp.preview.swapTarget?.uid || gp.preview.displaceTarget?.uid || null)
        : null;

      // 2. 底层包裹
      for (const b of board.containers.bags) {
        const def = this.controller.itemsById[b.id];
        if (!def) continue;
        const g = ShapeKit.geometry(def.shapePattern || "▣", b.rotation || 0, b.x, b.y);
        const isVoid = this.controller.bagRegistry.isVoidBag(def);
        const isSel = this.drag.selected && this.drag.selected.source === "bags" && this.drag.selected.uid === b.uid;
        const isBeingDragged = this.drag.isDraggingItem("bags", b.uid);
        const isSwapTarget = highlightTargetUid === b.uid;
        const alpha = isBeingDragged ? 0.22 : 1;

        for (const c of g.cells) {
          const px = this.pad + c.x * s;
          const py = this.pad + c.y * s;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = isVoid ? "rgba(124, 58, 237, 0.28)" : "rgba(30, 64, 175, 0.34)";
          ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
          ctx.strokeStyle = isSwapTarget ? "#22d3ee" : (isSel ? "#fde047" : (isVoid ? "#a78bfa" : "#60a5fa"));
          ctx.lineWidth = isSwapTarget ? 2.6 : (isSel ? 2.5 : 1.5);
          if (isSwapTarget) ctx.setLineDash([4, 3]);
          ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
          ctx.restore();
        }

        const img = this.drag.getItemImage(b.id);
        if (img) drawSprite(ctx, img, def, b.x, b.y, b.rotation || 0, this.pad, s, alpha * (this.bagsOnly ? 0.92 : 0.35));

        if (this.bagsOnly && g.cells.length && !isBeingDragged) {
          const c0 = g.cells[0];
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 11px sans-serif";
          ctx.fillText(def.name.slice(0, 4), this.pad + c0.x * s + 5, this.pad + c0.y * s + 16);
        }
      }

      // 3. 外轮廓球道
      const tracks = board.tracks || [];
      const activeTrackEdgeSet = new Set();
      tracks.forEach((track, tIdx) => {
        const isActive = tIdx === board.ballTrackIndex;
        ctx.save();
        ctx.strokeStyle = isActive ? "#38bdf8" : "rgba(148, 163, 184, 0.4)";
        ctx.lineWidth = isActive ? 3.2 : 1.8;
        ctx.beginPath();
        track.forEach((edge, i) => {
          if (isActive) activeTrackEdgeSet.add(`${edge.x},${edge.y},${edge.side}`);
          const p = edgeToPoints(edge);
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
          const isSel = this.drag.selected && this.drag.selected.source === "items" && this.drag.selected.uid === it.uid;
          const isBeingDragged = this.drag.isDraggingItem("items", it.uid);
          const isSwapTarget = highlightTargetUid === it.uid;
          const flash = this.itemFlashes.get(it.uid);
          const isFlashing = flash && flash.expiresAt > now;
          const alpha = isBeingDragged ? 0.22 : 1;

          for (const c of g.cells) {
            const px = this.pad + c.x * s;
            const py = this.pad + c.y * s;
            ctx.save();
            ctx.fillStyle = def.type === "material" ? (def.color || "#334155") : (TYPE_COLORS[def.type] || "#475569");
            ctx.globalAlpha = alpha * (def.type === "material" ? 0.85 : 0.72);
            ctx.fillRect(px + 4, py + 4, s - 8, s - 8);
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = isFlashing
              ? flash.color
              : (isSwapTarget ? "#22d3ee" : (isSel ? "#fde047" : "#94a3b8"));
            ctx.lineWidth = isFlashing ? 3.2 : (isSwapTarget ? 2.8 : (isSel ? 2.4 : 1.2));
            if (isSwapTarget) ctx.setLineDash([4, 3]);
            ctx.strokeRect(px + 4, py + 4, s - 8, s - 8);
            ctx.restore();
          }

          const img = this.drag.getItemImage(it.id);
          drawSprite(ctx, img, def, it.x, it.y, rot, this.pad, s, alpha * 0.96);

          if (!isBeingDragged) {
            // 触发孔 ◉/◆
            for (const tr of g.triggers) {
              const p = edgeToPoints(tr);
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
        const p = edgeToPoints(edge);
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

      // 6. 拖拽落点幽灵预览（绿=空位、青=一步互换、琥珀=顶起换手、红=非法 + 实时触发孔朝向预览）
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
          if (c.x < 0 || c.y < 0 || c.x >= cols || c.y >= rows) continue;
          const px = this.pad + c.x * s;
          const py = this.pad + c.y * s;
          ctx.fillStyle = fill;
          ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 2.2;
          ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
        }

        // 合法落点时叠加绘制旋转后的触发孔位置及外圈命中脉冲
        const def = this.controller.itemsById[gp.active.itemId];
        if (def && def.type !== "bag" && pv.ok && gp.target.x != null && gp.target.y != null) {
          const g = ShapeKit.geometry(def.shapePattern || "▣", gp.active.rotation || 0, gp.target.x, gp.target.y);
          for (const tr of g.triggers) {
            const p = edgeToPoints(tr);
            const mx = (p.x1 + p.x2) / 2;
            const my = (p.y1 + p.y2) / 2;
            const hitsTrack = activeTrackEdgeSet.has(`${tr.x},${tr.y},${tr.side}`);
            ctx.save();
            if (hitsTrack) {
              ctx.shadowColor = "#4ade80";
              ctx.shadowBlur = 10;
            }
            ctx.fillStyle = hitsTrack ? "#4ade80" : (tr.type === "diamond" ? "#c084fc" : "#fde047");
            ctx.strokeStyle = "#0b1120";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(mx, my, hitsTrack ? 6.5 : 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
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
