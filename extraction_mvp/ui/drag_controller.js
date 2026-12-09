/* ============================================================
 * extraction_mvp/ui/drag_controller.js —— 全局统一跨容器拖拽 / 互换 / 悬浮幽灵引擎
 *
 * 解决痛点：
 *   1) 全容器按住直接拖拽 + 单击拾起落位双模式（背包/2D储物格/安全箱/遗物栏/临时区/基地仓库）
 *   2) 精准抓取锚点（grabOffsetX/Y）+ 拖拽中按 R / 右键即时旋转 90° 不跑偏
 *   3) 悬浮幽灵层实时绘制旋转后 PNG 贴图、触发孔 ◉/◆ 与 Buff 点 ☆/◇/○
 *   4) 落点预览与内核 previewDrop 100% 一致：绿=空位、青=一步互换 ⇄、琥珀=顶起换手 ✋、红=不可放
 *   5) 顶起换手后自动把被替换物品粘到手上继续摆放，松手非法格自动回弹绝不卡死
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionUI = root.ExtractionUI || {};
  root.ExtractionUI.DragController = api.DragController;
  root.ExtractionUI.TYPE_COLORS = api.TYPE_COLORS;
  root.ExtractionUI.drawRotatedItemSprite = api.drawRotatedItemSprite;
  root.ExtractionUI.edgeToPoints = api.edgeToPoints;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const ShapeKit = root.ShapeKit;

  const TYPE_COLORS = {
    material: "#334155",
    blueprint: "#6b21a8",
    bag: "#1e3a8a",
    weapon: "#9a3412",
    defense: "#075985",
    accessory: "#6b21a8",
    medium: "#115e59",
    consumable: "#166534",
    relic: "#854d0e",
  };

  function edgeToPoints(pad, cellSize, edge) {
    const x0 = pad + edge.x * cellSize;
    const y0 = pad + edge.y * cellSize;
    const s = cellSize;
    if (edge.side === 0) return { x1: x0, y1: y0, x2: x0 + s, y2: y0 };
    if (edge.side === 1) return { x1: x0 + s, y1: y0, x2: x0 + s, y2: y0 + s };
    if (edge.side === 2) return { x1: x0 + s, y1: y0 + s, x2: x0, y2: y0 + s };
    return { x1: x0, y1: y0 + s, x2: x0, y2: y0 };
  }

  // 通用多格旋转贴图/徽章绘制（适配任意 cellSize 与 4 个 90° 朝向）
  function drawRotatedItemSprite(ctx, img, def, x, y, rot, pad, cellSize, alpha) {
    const g = ShapeKit.geometry(def.shapePattern || "▣", rot || 0, x, y);
    if (!g.cells.length) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const c of g.cells) {
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
    }

    if (def.type === "material" || def.type === "blueprint") {
      const c0 = g.cells[0];
      const px = pad + c0.x * cellSize;
      const py = pad + c0.y * cellSize;
      ctx.save();
      ctx.globalAlpha = alpha ?? 1;
      ctx.font = `${Math.round(cellSize * 0.36)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(def.icon || (def.type === "blueprint" ? "📜" : "◆"), px + cellSize / 2, py + cellSize * 0.54);
      ctx.fillStyle = "#f8fafc";
      ctx.font = `bold ${Math.max(9, Math.round(cellSize * 0.19))}px sans-serif`;
      ctx.fillText((def.name || "").slice(0, 4), px + cellSize / 2, py + cellSize - 7);
      ctx.restore();
      return;
    }

    const cx = pad + ((minX + maxX + 1) / 2) * cellSize;
    const cy = pad + ((minY + maxY + 1) / 2) * cellSize;
    const bw = (maxX - minX + 1) * cellSize - 6;
    const bh = (maxY - minY + 1) * cellSize - 6;
    const r = ((rot || 0) % 4 + 4) % 4;
    const drawW = r % 2 === 1 ? bh : bw;
    const drawH = r % 2 === 1 ? bw : bh;

    ctx.save();
    ctx.globalAlpha = alpha ?? 1;
    if (img) {
      ctx.translate(cx, cy);
      ctx.rotate((r * Math.PI) / 2);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      ctx.fillStyle = "#f8fafc";
      ctx.font = `bold ${Math.max(9.5, Math.round(cellSize * 0.21))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText((def.name || "").slice(0, 4), cx, cy + 4);
    }
    ctx.restore();
  }

  class DragController {
    constructor(opts) {
      this.controller = opts.controller;
      this.assetManifest = opts.assetManifest || { items: {} };
      this.ghostCanvas = opts.ghostCanvas;
      this.ghostCtx = this.ghostCanvas ? this.ghostCanvas.getContext("2d") : null;
      this.onInspect = opts.onInspect || function () {};
      this.onToast = opts.onToast || function () {};
      this.onChange = opts.onChange || function () {};
      this.onSound = opts.onSound || function () {};
      this.onSelectChange = opts.onSelectChange || function () {};

      this.grids = new Map();     // name -> gridView
      this.dropZones = new Map(); // name -> HTMLElement
      this.imageCache = new Map();

      this.selected = null;       // { container, source, uid, itemId }
      this.pending = null;        // 按下未超过阈值时的潜在拖拽
      this.active = null;         // 正在拖动或单击持有的物品
      this.hoverTarget = null;    // { container, x?, y? }
      this.hoverPreview = null;   // controller.previewDrop(...) 结果
      this.pointerX = 0;
      this.pointerY = 0;
      this.ghostCellSize = 48;

      this._resizeGhostCanvas();
      this._bindGlobalEvents();
    }

    registerGrid(name, view) {
      this.grids.set(name, view);
    }

    registerDropZone(name, el) {
      if (el) this.dropZones.set(name, el);
    }

    getItemImage(itemId) {
      const rel = this.assetManifest.items && this.assetManifest.items[itemId];
      if (!rel) return null;
      if (this.imageCache.has(itemId)) {
        const e = this.imageCache.get(itemId);
        return e.loaded ? e.img : null;
      }
      const img = new Image();
      const entry = { img, loaded: false, failed: false };
      img.onload = () => { entry.loaded = true; };
      img.onerror = () => { entry.failed = true; };
      img.src = rel;
      this.imageCache.set(itemId, entry);
      return null;
    }

    setSelection(sel) {
      this.selected = sel || null;
      if (sel) this.onInspect(sel.itemId, sel.source, sel.uid);
      else this.onInspect(null);
      this.onSelectChange(this.selected);
    }

    clearSelection() {
      this.setSelection(null);
    }

    isDraggingItem(source, uid) {
      return Boolean(this.active && this.active.source === source && this.active.uid === uid);
    }

    getPreviewForGrid(containerName) {
      if (!this.active || !this.hoverTarget || this.hoverTarget.container !== containerName) return null;
      return {
        active: this.active,
        target: this.hoverTarget,
        preview: this.hoverPreview,
      };
    }

    _computeCenterOffset(itemId, rotation) {
      const def = this.controller.itemsById[itemId];
      if (!def) return { x: 0, y: 0 };
      const g = ShapeKit.rotate(ShapeKit.parse(def.shapePattern || "▣"), rotation || 0);
      return {
        x: Math.floor((Math.max(1, g.width) - 1) / 2),
        y: Math.floor((Math.max(1, g.height) - 1) / 2),
      };
    }

    // 鼠标按下启动潜在拖拽（移动 >5px 变实时拖拽；未移动松手则视为单击选中）
    beginPointerDrag(spec, ev) {
      if (this.controller.phase === "battle") {
        this.onToast("战斗中不可调整背包布局", "warn");
        return;
      }
      const rot = ((spec.rotation || 0) % 4 + 4) % 4;
      const center = this._computeCenterOffset(spec.itemId, rot);
      this.pointerX = ev.clientX;
      this.pointerY = ev.clientY;
      this.pending = {
        source: spec.source,
        uid: spec.uid,
        itemId: spec.itemId,
        rotation: rot,
        grabOffsetX: spec.grabOffsetX != null ? spec.grabOffsetX : center.x,
        grabOffsetY: spec.grabOffsetY != null ? spec.grabOffsetY : center.y,
        startX: ev.clientX,
        startY: ev.clientY,
        onClick: spec.onClick || null,
      };
    }

    // 单击拾起模式（支持按钮「放画布」或「顶起换手」后自动粘手）
    startClickPick(spec, silentToast) {
      if (this.controller.phase === "battle") {
        this.onToast("战斗中不可调整背包布局", "warn");
        return;
      }
      const rot = ((spec.rotation || 0) % 4 + 4) % 4;
      const center = this._computeCenterOffset(spec.itemId, rot);
      this.pending = null;
      this.active = {
        mode: "click",
        source: spec.source,
        uid: spec.uid,
        itemId: spec.itemId,
        rotation: rot,
        grabOffsetX: spec.grabOffsetX != null ? spec.grabOffsetX : center.x,
        grabOffsetY: spec.grabOffsetY != null ? spec.grabOffsetY : center.y,
      };
      this.onInspect(spec.itemId, spec.source, spec.uid);
      this._updateBodyDragState();
      this._refreshHover();
      if (!silentToast) {
        const name = this.controller.itemsById[spec.itemId]?.name || spec.itemId;
        this.onToast(`已拿起【${name}】：点击任意格位/储物格/安全箱/临时区放下（R/右键旋转，Esc 取消）`, "info");
      }
    }

    cancel() {
      this.pending = null;
      this.active = null;
      this.hoverTarget = null;
      this.hoverPreview = null;
      this._updateBodyDragState();
      this._clearDropZoneClasses();
    }

    rotateActiveOrSelected() {
      if (this.controller.phase === "battle") return false;
      if (this.active) {
        this.active.rotation = (this.active.rotation + 1) % 4;
        const center = this._computeCenterOffset(this.active.itemId, this.active.rotation);
        this.active.grabOffsetX = center.x;
        this.active.grabOffsetY = center.y;
        this.onSound("rotate");
        this._refreshHover();
        return true;
      }
      if (this.selected) {
        const res = this.controller.rotateItem(this.selected.source, this.selected.uid);
        if (!res.ok) {
          this.onToast(res.reason, "warn");
          this.onSound("error");
        } else {
          this.onSound("rotate");
          this.onChange();
        }
        return true;
      }
      return false;
    }

    commitAtClientPoint(clientX, clientY) {
      if (!this.active) return false;
      this.pointerX = clientX;
      this.pointerY = clientY;
      this._refreshHover();
      return this._commitActive();
    }

    _hitTest(clientX, clientY) {
      // 1) 优先命中 2D 网格画布
      for (const [name, view] of this.grids.entries()) {
        if (!view || typeof view.cellFromClient !== "function") continue;
        const c = view.cellFromClient(clientX, clientY);
        if (c) {
          return {
            container: name,
            x: c.x - (this.active ? this.active.grabOffsetX : 0),
            y: c.y - (this.active ? this.active.grabOffsetY : 0),
            rawCellX: c.x,
            rawCellY: c.y,
          };
        }
      }
      // 2) 其次命中非网格投放区（临时区 / 基地仓库）
      for (const [name, el] of this.dropZones.entries()) {
        if (!el || el.classList.contains("hidden")) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
          if (name === "warehouse" && this.controller.phase !== "base") continue;
          return { container: name };
        }
      }
      return null;
    }

    _refreshHover() {
      this._clearDropZoneClasses();
      if (!this.active) {
        this.hoverTarget = null;
        this.hoverPreview = null;
        return;
      }
      this.hoverTarget = this._hitTest(this.pointerX, this.pointerY);
      if (!this.hoverTarget) {
        this.hoverPreview = null;
        return;
      }
      this.hoverPreview = this.controller.previewDrop(this.active, this.hoverTarget);
      if (this.hoverTarget.container === "temporary" || this.hoverTarget.container === "warehouse") {
        const el = this.dropZones.get(this.hoverTarget.container);
        if (el) {
          el.classList.add(this.hoverPreview && this.hoverPreview.ok ? "drop-zone-hover-ok" : "drop-zone-hover-bad");
        }
      }
    }

    _commitActive() {
      if (!this.active) return false;
      const act = this.active;
      const target = this.hoverTarget;

      if (!target) {
        // 拖到空白区安全取消回原位（绝不卡死）
        this.cancel();
        return false;
      }

      const res = this.controller.executeDrop(act, target);
      if (!res.ok) {
        this.onToast(res.reason || "此处无法放置", "warn");
        this.onSound("error");
        // 按住拖拽模式失败后直接安全弹回原位；单击持物模式保留在手上方便选其他位置或按 Esc 取消
        if (act.mode === "drag") this.cancel();
        return false;
      }

      if (res.action === "noop") {
        this.cancel();
        return true;
      }

      if (res.action === "displace" && res.pickupNext) {
        this.onSound("place");
        const placedName = this.controller.itemsById[act.itemId]?.name || act.itemId;
        const nextName = this.controller.itemsById[res.pickupNext.itemId]?.name || res.pickupNext.itemId;
        this.startClickPick(res.pickupNext, true);
        this.onToast(`✋ 已放入【${placedName}】，被顶出的【${nextName}】已拿到手上！请点击新位置/储物格/临时区放下（Esc 留临时区）`, "info");
        this.onChange();
        return true;
      }

      this.cancel();
      this.onSound("place");

      if (res.action === "swap") {
        const nameA = this.controller.itemsById[res.item.id]?.name || res.item.id;
        const nameB = this.controller.itemsById[res.swappedItem.id]?.name || res.swappedItem.id;
        this.onToast(`⇄ 已互换【${nameA}】与【${nameB}】的位置！`, "good");
      } else if (res.action === "stage") {
        const label = res.destContainer === "warehouse" ? "基地安全仓库" : "临时区（整理完记得清空）";
        const name = this.controller.itemsById[act.itemId]?.name || act.itemId;
        this.onToast(`已将【${name}】移入${label}`, "info");
      }

      if (res.item && res.destListKey && ["bags", "items", "storage", "safebox", "relics"].includes(res.destListKey)) {
        const containerName = (res.destListKey === "bags" || res.destListKey === "items") ? "board" : res.destListKey;
        this.setSelection({
          container: containerName,
          source: res.destListKey,
          uid: res.item.uid,
          itemId: res.item.id,
        });
      } else {
        this.clearSelection();
      }

      this.onChange();
      return true;
    }

    _updateBodyDragState() {
      const isDragging = Boolean(this.active);
      document.body.classList.toggle("is-dragging", isDragging);
      for (const [name, el] of this.dropZones.entries()) {
        if (!el) continue;
        const validZone = isDragging && (name !== "warehouse" || this.controller.phase === "base");
        el.classList.toggle("drop-zone-ready", validZone);
      }
    }

    _clearDropZoneClasses() {
      for (const el of this.dropZones.values()) {
        if (!el) continue;
        el.classList.remove("drop-zone-hover-ok", "drop-zone-hover-bad");
      }
    }

    _resizeGhostCanvas() {
      if (!this.ghostCanvas || !this.ghostCtx) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.ghostCanvas.width = Math.round(w * dpr);
      this.ghostCanvas.height = Math.round(h * dpr);
      this.ghostCanvas.style.width = `${w}px`;
      this.ghostCanvas.style.height = `${h}px`;
      this.ghostCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _bindGlobalEvents() {
      window.addEventListener("resize", () => this._resizeGhostCanvas());

      window.addEventListener("pointermove", (ev) => {
        this.pointerX = ev.clientX;
        this.pointerY = ev.clientY;
        if (this.pending && !this.active) {
          const dist = Math.hypot(ev.clientX - this.pending.startX, ev.clientY - this.pending.startY);
          if (dist > 5) {
            const p = this.pending;
            this.pending = null;
            this.active = {
              mode: "drag",
              source: p.source,
              uid: p.uid,
              itemId: p.itemId,
              rotation: p.rotation,
              grabOffsetX: p.grabOffsetX,
              grabOffsetY: p.grabOffsetY,
            };
            this.onInspect(p.itemId, p.source, p.uid);
            this._updateBodyDragState();
          }
        }
        if (this.active) {
          this._refreshHover();
        }
      });

      window.addEventListener("pointerup", (ev) => {
        if (ev.button !== 0) return;
        this.pointerX = ev.clientX;
        this.pointerY = ev.clientY;
        if (this.pending) {
          const p = this.pending;
          this.pending = null;
          if (typeof p.onClick === "function") p.onClick();
          return;
        }
        if (this.active && this.active.mode === "drag") {
          this._refreshHover();
          this._commitActive();
        }
      });

      // 全局右键：正在拖拽/持物时直接旋转 90°
      window.addEventListener("contextmenu", (ev) => {
        if (this.active) {
          ev.preventDefault();
          this.rotateActiveOrSelected();
        }
      });

      // 点击页面非网格投放区（例如临时区/仓库卡片）在 click-pick 模式下直接投放
      window.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0 || !this.active || this.active.mode !== "click") return;
        this.pointerX = ev.clientX;
        this.pointerY = ev.clientY;
        this._refreshHover();
        if (this.hoverTarget && (this.hoverTarget.container === "temporary" || this.hoverTarget.container === "warehouse")) {
          ev.preventDefault();
          ev.stopPropagation();
          this._commitActive();
        }
      }, true);
    }

    renderGhost() {
      if (!this.ghostCanvas || !this.ghostCtx) return;
      const ctx = this.ghostCtx;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!this.active) return;

      const def = this.controller.itemsById[this.active.itemId];
      if (!def) return;
      const s = this.ghostCellSize;
      const g = ShapeKit.geometry(def.shapePattern || "▣", this.active.rotation || 0, 0, 0);
      if (!g.cells.length) return;

      const ox = this.pointerX - (this.active.grabOffsetX + 0.5) * s;
      const oy = this.pointerY - (this.active.grabOffsetY + 0.5) * s;

      let borderCol = "#38bdf8";
      let fillCol = "rgba(56, 189, 248, 0.32)";
      let badgeText = "R / 右键旋转";
      let badgeBg = "rgba(15, 23, 42, 0.9)";
      if (this.hoverPreview) {
        if (!this.hoverPreview.ok) {
          borderCol = "#f87171";
          fillCol = "rgba(239, 68, 68, 0.32)";
          badgeText = "✖ 不可放置";
          badgeBg = "rgba(153, 27, 27, 0.92)";
        } else if (this.hoverPreview.mode === "swap") {
          borderCol = "#22d3ee";
          fillCol = "rgba(6, 182, 212, 0.34)";
          badgeText = `⇄ 与【${this.hoverPreview.swapTarget?.name || "物品"}】互换`;
          badgeBg = "rgba(14, 116, 144, 0.94)";
        } else if (this.hoverPreview.mode === "displace") {
          borderCol = "#fbbf24";
          fillCol = "rgba(245, 158, 11, 0.34)";
          badgeText = `✋ 顶起【${this.hoverPreview.displaceTarget?.name || "物品"}】换手`;
          badgeBg = "rgba(180, 83, 9, 0.94)";
        } else if (this.hoverPreview.mode === "stage") {
          borderCol = "#4ade80";
          fillCol = "rgba(34, 197, 94, 0.32)";
          badgeText = this.hoverTarget?.container === "warehouse" ? "📦 松手存入仓库" : "↩ 松手暂存临时区";
          badgeBg = "rgba(21, 128, 61, 0.92)";
        } else {
          borderCol = "#4ade80";
          fillCol = "rgba(34, 197, 94, 0.32)";
          badgeText = this.hoverPreview.activeTriggerHits > 0
            ? `✓ 命中球道触发孔 ×${this.hoverPreview.activeTriggerHits}`
            : "✓ 松手放置";
          badgeBg = "rgba(21, 128, 61, 0.92)";
        }
      }

      ctx.save();
      ctx.translate(ox, oy);

      // 格子轮廓
      for (const c of g.cells) {
        const px = c.x * s;
        const py = c.y * s;
        ctx.fillStyle = fillCol;
        ctx.fillRect(px + 2, py + 2, s - 4, s - 4);
        ctx.strokeStyle = borderCol;
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
      }

      // 旋转贴图或徽章
      const img = this.getItemImage(def.id);
      drawRotatedItemSprite(ctx, img, def, 0, 0, this.active.rotation || 0, 0, s, 0.9);

      // 触发孔 ◉/◆
      for (const tr of g.triggers) {
        const p = edgeToPoints(0, s, tr);
        const mx = (p.x1 + p.x2) / 2;
        const my = (p.y1 + p.y2) / 2;
        ctx.fillStyle = tr.type === "diamond" ? "#c084fc" : "#fde047";
        ctx.strokeStyle = "#0b1120";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(mx, my, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Buff 点 ☆◇○
      for (const bp of g.buffPoints) {
        const bx = (bp.x + 0.5) * s;
        const by = (bp.y + 0.5) * s;
        ctx.fillStyle = bp.buffType === "star" ? "#fde047" : bp.buffType === "diamondBuff" ? "#38bdf8" : "#4ade80";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(bp.buffType === "star" ? "★" : bp.buffType === "diamondBuff" ? "◆" : "●", bx, by + 4);
      }

      // 底部操作徽章
      let maxY = 0;
      let maxX = 0;
      for (const c of g.cells) {
        if (c.y > maxY) maxY = c.y;
        if (c.x > maxX) maxX = c.x;
      }
      ctx.font = "bold 11px sans-serif";
      const tw = ctx.measureText(badgeText).width + 14;
      const bx = ((maxX + 1) * s - tw) / 2;
      const by = (maxY + 1) * s + 6;
      ctx.fillStyle = badgeBg;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, by, tw, 21, 5) : ctx.rect(bx, by, tw, 21);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.fillText(badgeText, bx + tw / 2, by + 14);

      ctx.restore();
    }
  }

  return { DragController, TYPE_COLORS, drawRotatedItemSprite, edgeToPoints };
});
