/* ============================================================
 * mvp_prototype/ui/backpack_canvas.js —— 2D 背包网格 Canvas 表现与交互
 *
 * 职责（薄表现层，零业务公式）：
 *   - 渲染 6×5 网格、多格异形物品、耐久条/剩余次数、损坏态、邻接联动连线
 *   - 整备期：支持鼠标拖拽放置/移动、点击放置、R 键/右键 90° 旋转、绿/红幽灵预览
 *   - 战斗期：锁定布局，点击消耗品直接使用，点击非损坏进攻武器切换主武器
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpUI = root.MvpUI || {};
  root.MvpUI.BackpackCanvas = api.BackpackCanvas;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const Shape = root.MvpCore.Shape;

  class BackpackCanvas {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.controller = opts.controller;
      this.itemsById = opts.itemsById;
      this.onToast = opts.onToast || function () {};
      this.onInspect = opts.onInspect || function () {};
      this.onChange = opts.onChange || function () {};

      this.pad = 14;
      this.cellSize = 54;
      this.cols = this.controller.backpack.cols;
      this.rows = this.controller.backpack.rows;

      this.logicalWidth = this.pad * 2 + this.cols * this.cellSize;
      this.logicalHeight = this.pad * 2 + this.rows * this.cellSize;

      // 拖拽/选中状态
      this.drag = null; // { source: "backpack"|"stash", uid, item, rot, offsetX, offsetY, hoverCell, isDragging }
      this.hoverCell = null;
      this.hoveredUid = null;
      this.selectedUid = null;

      this._setupCanvasSize();
      this._bindEvents();
    }

    _setupCanvasSize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(this.logicalWidth * dpr);
      this.canvas.height = Math.round(this.logicalHeight * dpr);
      this.canvas.style.width = `${this.logicalWidth}px`;
      this.canvas.style.height = `${this.logicalHeight}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // 供外部（暂存区托盘）发起拖入/点选放置
    startExternalPick(stashItem) {
      if (this.controller.phase !== "prep") {
        this.onToast("仅整备阶段可调整背包物品", "warn");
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
      if (!this.drag) return;
      this.drag = null;
      this.onToast("已取消放置", "info");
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
        if (this.drag || this.selectedUid) {
          this.rotateActive();
        }
      });

      this.canvas.addEventListener("pointermove", (e) => {
        const pt = this._clientToCell(e.clientX, e.clientY);
        this.hoverCell = pt.inside ? { x: pt.cx, y: pt.cy } : null;
        if (!this.drag && pt.inside) {
          const hit = this.controller.backpack.getAtCell(pt.cx, pt.cy);
          this.hoveredUid = hit ? hit.uid : null;
          this.canvas.style.cursor = hit ? "pointer" : "default";
        } else if (this.drag) {
          this.canvas.style.cursor = "grabbing";
        } else {
          this.hoveredUid = null;
          this.canvas.style.cursor = "default";
        }
      });

      this.canvas.addEventListener("pointerleave", () => {
        this.hoverCell = null;
        this.hoveredUid = null;
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        const pt = this._clientToCell(e.clientX, e.clientY);
        if (!pt.inside) return;

        const phase = this.controller.phase;

        // 战斗期：点击消耗品立即使用，点击非损坏进攻武器切换主武器
        if (phase === "battle") {
          const hit = this.controller.backpack.getAtCell(pt.cx, pt.cy);
          if (!hit) return;
          this.selectedUid = hit.uid;
          this.onInspect(hit);
          if (hit.type === "consumable") {
            const res = this.controller.battle.useConsumable(hit.uid);
            this.onToast(res.ok ? `已使用【${this.itemsById[hit.itemId].name}】：${res.notes.join("，")}` : res.reason, res.ok ? "ok" : "err");
            this.onChange();
          } else if (hit.type === "weapon" && (hit.role || "attack") === "attack") {
            const res = this.controller.battle.selectWeapon(hit.uid);
            this.onToast(res.ok ? `切换激活武器：【${this.itemsById[hit.itemId].name}】` : res.reason, res.ok ? "info" : "warn");
            this.onChange();
          }
          return;
        }

        if (phase !== "prep") return;

        // 若正拿着暂存区/点选的物品，尝试直接落格
        if (this.drag && !this.drag.isDragging) {
          this._commitDrop(pt.cx - this.drag.offsetX, pt.cy - this.drag.offsetY);
          return;
        }

        const hit = this.controller.backpack.getAtCell(pt.cx, pt.cy);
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
          rot: hit.rot || 0,
          offsetX: pt.cx - hit.x,
          offsetY: pt.cy - hit.y,
          startX: e.clientX,
          startY: e.clientY,
          isDragging: true,
        };
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch (_) {}
      });

      this.canvas.addEventListener("pointerup", (e) => {
        if (!this.drag || !this.drag.isDragging) return;
        const movedDist = Math.hypot(e.clientX - this.drag.startX, e.clientY - this.drag.startY);
        const pt = this._clientToCell(e.clientX, e.clientY);

        if (movedDist < 6) {
          // 轻点仅选中物品（方便点“旋转/移回暂存/整备使用”）
          this.drag = null;
          return;
        }

        if (!pt.inside) {
          // 拖出背包边界 → 移回暂存区
          if (this.drag.source === "backpack") {
            const name = this.itemsById[this.drag.item.itemId].name;
            this.controller.moveToStash(this.drag.uid);
            this.selectedUid = null;
            this.onToast(`已将【${name}】移回暂存区`, "info");
            this.onChange();
          }
          this.drag = null;
          return;
        }

        this._commitDrop(pt.cx - this.drag.offsetX, pt.cy - this.drag.offsetY);
      });
    }

    _commitDrop(targetX, targetY) {
      if (!this.drag) return;
      const d = this.drag;
      const def = this.itemsById[d.item.itemId];
      let res;
      if (d.source === "stash") {
        res = this.controller.placeFromStash(d.uid, targetX, targetY, d.rot);
      } else {
        res = this.controller.moveInBackpack(d.uid, targetX, targetY, d.rot);
      }
      if (!res.ok) {
        this.onToast(`无法放置【${def.name}】：${res.reason}`, "err");
        // 若是暂存区拿起的则保持拿取状态方便换位或按 R；背包内拖拽则自动复位
        if (d.source === "backpack") this.drag = null;
        return;
      }
      this.selectedUid = d.uid;
      this.drag = null;
      this.onInspect(this.controller.backpack.getByUid(this.selectedUid));
      this.onToast(`已放置【${def.name}】`, "ok");
      this.onChange();
    }

    render() {
      const ctx = this.ctx;
      const bp = this.controller.backpack;
      const phase = this.controller.phase;
      const syn = bp.computeSynergies();
      const activeWeaponUid =
        this.controller.battle && !this.controller.battle.finished
          ? this.controller.battle.activeWeaponUid
          : (bp.getActiveWeapon() && bp.getActiveWeapon().uid) || null;

      ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);

      // 背景底板
      ctx.fillStyle = "#0e1522";
      ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

      // 1) 绘制空格网
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          const rx = this.pad + x * this.cellSize;
          const ry = this.pad + y * this.cellSize;
          ctx.fillStyle = (x + y) % 2 === 0 ? "#131d2e" : "#111927";
          ctx.fillRect(rx + 2, ry + 2, this.cellSize - 4, this.cellSize - 4);
          ctx.strokeStyle = "#223047";
          ctx.lineWidth = 1;
          ctx.strokeRect(rx + 2.5, ry + 2.5, this.cellSize - 5, this.cellSize - 5);
        }
      }

      // 2) 绘制已放置物品
      for (const entry of bp.entries) {
        const isBeingDragged = this.drag && this.drag.source === "backpack" && this.drag.uid === entry.uid;
        this._drawEntry(entry, {
          dim: isBeingDragged,
          selected: entry.uid === this.selectedUid,
          hovered: entry.uid === this.hoveredUid,
          isActiveWeapon: entry.uid === activeWeaponUid,
          battleUsable: phase === "battle" && entry.type === "consumable" && this.itemsById[entry.itemId].usableInBattle,
          synergyCount: (syn.byTargetUid[entry.uid] && syn.byTargetUid[entry.uid].sources.length) || 0,
        });
      }

      // 3) 绘制邻接联动连线（紫色发光虚线）
      if (syn.links.length > 0) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        for (const link of syn.links) {
          const highlight =
            this.selectedUid === link.sourceUid ||
            this.selectedUid === link.targetUid ||
            this.hoveredUid === link.sourceUid ||
            this.hoveredUid === link.targetUid;
          ctx.strokeStyle = highlight ? "#e879f9" : "rgba(192, 132, 252, 0.55)";
          ctx.lineWidth = highlight ? 2.6 : 1.7;
          const sx = this.pad + link.sourceCenter.x * this.cellSize;
          const sy = this.pad + link.sourceCenter.y * this.cellSize;
          const tx = this.pad + link.targetCenter.x * this.cellSize;
          const ty = this.pad + link.targetCenter.y * this.cellSize;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          ctx.fillStyle = highlight ? "#f0abfc" : "#c084fc";
          ctx.beginPath();
          ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
          ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4) 绘制拖拽/放置幽灵预览（绿合法 / 红冲突）
      if (this.drag && this.hoverCell && phase === "prep") {
        const tx = this.hoverCell.x - this.drag.offsetX;
        const ty = this.hoverCell.y - this.drag.offsetY;
        const check = bp.canPlace(
          this.drag.item,
          tx,
          ty,
          this.drag.rot,
          this.drag.source === "backpack" ? this.drag.uid : null
        );
        ctx.save();
        for (const c of check.cells) {
          if (c.x < 0 || c.y < 0 || c.x >= this.cols || c.y >= this.rows) continue;
          const rx = this.pad + c.x * this.cellSize;
          const ry = this.pad + c.y * this.cellSize;
          ctx.fillStyle = check.ok ? "rgba(34, 197, 94, 0.32)" : "rgba(239, 68, 68, 0.36)";
          ctx.strokeStyle = check.ok ? "#4ade80" : "#f87171";
          ctx.lineWidth = 2;
          ctx.fillRect(rx + 3, ry + 3, this.cellSize - 6, this.cellSize - 6);
          ctx.strokeRect(rx + 3, ry + 3, this.cellSize - 6, this.cellSize - 6);
        }
        ctx.restore();
      }
    }

    _drawEntry(entry, flags) {
      const ctx = this.ctx;
      const def = this.itemsById[entry.itemId];
      if (!def) return;
      const abs = Shape.getAbsoluteCells(def.shape, entry.x, entry.y, entry.rot);
      const cellSet = new Set(abs.cells.map((c) => `${c.x},${c.y}`));

      ctx.save();
      if (flags.dim) ctx.globalAlpha = 0.35;

      const fillBase = entry.broken ? "#333945" : def.color;
      const borderCol = flags.selected
        ? "#ffffff"
        : flags.battleUsable
          ? "#4ade80"
          : flags.isActiveWeapon
            ? "#fbbf24"
            : flags.hovered
              ? "#93c5fd"
              : "rgba(255,255,255,0.28)";

      // 绘制每一格实体色块
      for (const c of abs.cells) {
        const rx = this.pad + c.x * this.cellSize;
        const ry = this.pad + c.y * this.cellSize;
        const m = 4;
        ctx.fillStyle = fillBase;
        ctx.fillRect(rx + m, ry + m, this.cellSize - m * 2, this.cellSize - m * 2);

        // 相邻同物品格拼接填充，让多格异形看着像一整件装备
        if (cellSet.has(`${c.x + 1},${c.y}`)) {
          ctx.fillRect(rx + this.cellSize - m, ry + m, m * 2, this.cellSize - m * 2);
        }
        if (cellSet.has(`${c.x},${c.y + 1}`)) {
          ctx.fillRect(rx + m, ry + this.cellSize - m, this.cellSize - m * 2, m * 2);
        }

        // 外边界描边
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = flags.selected || flags.isActiveWeapon || flags.battleUsable ? 2.2 : 1.2;
        ctx.beginPath();
        if (!cellSet.has(`${c.x},${c.y - 1}`)) {
          ctx.moveTo(rx + m, ry + m);
          ctx.lineTo(rx + this.cellSize - m, ry + m);
        }
        if (!cellSet.has(`${c.x + 1},${c.y}`)) {
          ctx.moveTo(rx + this.cellSize - m, ry + m);
          ctx.lineTo(rx + this.cellSize - m, ry + this.cellSize - m);
        }
        if (!cellSet.has(`${c.x},${c.y + 1}`)) {
          ctx.moveTo(rx + m, ry + this.cellSize - m);
          ctx.lineTo(rx + this.cellSize - m, ry + this.cellSize - m);
        }
        if (!cellSet.has(`${c.x - 1},${c.y}`)) {
          ctx.moveTo(rx + m, ry + m);
          ctx.lineTo(rx + m, ry + this.cellSize - m);
        }
        ctx.stroke();
      }

      // 中心标签（图标 + 简称 + 耐久/次数角标）
      const anchor = abs.cells[0];
      const cx = this.pad + (anchor.x + 0.5) * this.cellSize;
      const cy = this.pad + (anchor.y + 0.5) * this.cellSize;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = entry.broken ? "#94a3b8" : "#ffffff";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(def.icon || "■", cx, cy - 9);

      ctx.font = "bold 10px 'Microsoft YaHei', sans-serif";
      ctx.fillStyle = entry.broken ? "#fca5a5" : "#f8fafc";
      ctx.fillText(entry.broken ? "已损坏" : def.short || def.name, cx, cy + 7);

      // 武器/防身物：显示耐久条与剩余次数
      if (entry.type === "weapon") {
        const bx = this.pad + anchor.x * this.cellSize + 7;
        const by = this.pad + (anchor.y + 1) * this.cellSize - 10;
        const bw = this.cellSize - 14;
        const ratio = entry.maxDurability ? entry.durability / entry.maxDurability : 0;

        ctx.fillStyle = "rgba(0,0,0,0.65)";
        ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = ratio > 0.5 ? "#4ade80" : ratio > 0.25 ? "#facc15" : "#f87171";
        ctx.fillRect(bx, by, Math.max(0, bw * ratio), 4);

        // 右上角显示次数/弹药角标
        const tagX = this.pad + (anchor.x + 1) * this.cellSize - 6;
        const tagY = this.pad + anchor.y * this.cellSize + 10;
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "right";
        ctx.fillStyle = "#fef08a";
        ctx.fillText(`C${entry.charges}`, tagX, tagY);

        if (flags.isActiveWeapon && !entry.broken) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#fbbf24";
          ctx.fillText("主", this.pad + anchor.x * this.cellSize + 6, tagY);
        }
        if (flags.synergyCount > 0) {
          ctx.textAlign = "left";
          ctx.fillStyle = "#e879f9";
          ctx.fillText(`+${flags.synergyCount}`, this.pad + anchor.x * this.cellSize + 6, cy + 16);
        }
      } else if (entry.type === "consumable") {
        const tagX = this.pad + (anchor.x + 1) * this.cellSize - 6;
        const tagY = this.pad + anchor.y * this.cellSize + 10;
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "right";
        ctx.fillStyle = "#bbf7d0";
        ctx.fillText(`×${entry.charges}`, tagX, tagY);
      } else if (entry.type === "module") {
        const tagX = this.pad + (anchor.x + 1) * this.cellSize - 6;
        const tagY = this.pad + anchor.y * this.cellSize + 10;
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "right";
        ctx.fillStyle = "#f5d0fe";
        ctx.fillText("联", tagX, tagY);
      }

      ctx.restore();
    }
  }

  return { BackpackCanvas };
});
