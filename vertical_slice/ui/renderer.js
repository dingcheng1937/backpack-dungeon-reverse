/* ============================================================
 * vertical_slice/ui/renderer.js —— 事件驱动 Canvas 表现层
 *
 * 设计纪律：
 *   本文件不包含任何战斗公式、占位算法或配方规则。
 *   只负责：读取只读快照 + 订阅 EventBus 生成飘字/闪光 + Canvas 绘制。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  root.SliceRenderer = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const TILE = 64;
  const PAD = 24;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  class BoardRenderer {
    constructor(canvas, bus) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.bus = bus;
      this.floaters = []; // { x, y, text, color, life, maxLife }
      this.flashes = [];  // { x, y, color, life, maxLife }
      this._unsubs = [];
      this.bindBus(bus);
    }

    bindBus(bus) {
      for (const off of this._unsubs) off();
      this._unsubs = [];
      this.bus = bus;
      if (!bus) return;
      this._unsubs.push(
        bus.on("battle:trigger", (ev) => {
          const p = ev.payload;
          const mid = GridKit.edgeMidpoint(p.edge);
          const px = PAD + mid.x * TILE, py = PAD + mid.y * TILE;
          const label = p.crit ? `暴击 -${p.damage}!` : `-${p.damage}`;
          this.spawnFloater(px, py - 8, label, p.crit ? "#f85149" : "#f0883e");
          this.spawnFlash(px, py, p.crit ? "#f85149" : "#d29922");
        }),
        bus.on("battle:trigger_fail", (ev) => {
          const p = ev.payload;
          const mid = GridKit.edgeMidpoint(p.edge);
          this.spawnFloater(PAD + mid.x * TILE, PAD + mid.y * TILE - 8, p.reason, "#8b949e");
        }),
        bus.on("battle:corner", (ev) => {
          const mid = GridKit.edgeMidpoint(ev.payload.edge);
          this.spawnFlash(PAD + mid.x * TILE, PAD + mid.y * TILE, "#39c5cf");
        }),
        bus.on("battle:dot", (ev) => {
          const p = ev.payload;
          const color = p.type === "poison" ? "#3fb950" : "#f0883e";
          const x = p.side === "enemy" ? this.canvas.width - 70 : 70;
          this.spawnFloater(x, 34, `${p.type === "poison" ? "毒" : "燃"} -${p.damage}`, color);
        }),
        bus.on("battle:enemy_attack", (ev) => {
          const p = ev.payload;
          const txt = p.blocked > 0 ? `受击 -${p.damage} (挡${p.blocked})` : `受击 -${p.damage}`;
          this.spawnFloater(95, this.canvas.height - 28, txt, "#f85149");
        })
      );
    }

    spawnFloater(x, y, text, color) {
      this.floaters.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
    }

    spawnFlash(x, y, color) {
      this.flashes.push({ x, y, color, life: 0.35, maxLife: 0.35 });
    }

    pixelToCell(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = (clientX - rect.left) * (this.canvas.width / rect.width);
      const sy = (clientY - rect.top) * (this.canvas.height / rect.height);
      return {
        x: Math.floor((sx - PAD) / TILE),
        y: Math.floor((sy - PAD) / TILE),
      };
    }

    tickEffects(dt) {
      for (let i = this.floaters.length - 1; i >= 0; i--) {
        const f = this.floaters[i];
        f.life -= dt;
        f.y -= 28 * dt;
        if (f.life <= 0) this.floaters.splice(i, 1);
      }
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        this.flashes[i].life -= dt;
        if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
      }
    }

    render(run, uiState) {
      const ctx = this.ctx;
      const W = this.canvas.width, H = this.canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#0b0f17";
      ctx.fillRect(0, 0, W, H);

      // 1. 棋盘底格
      for (let y = 0; y < run.rows; y++) {
        for (let x = 0; x < run.cols; x++) {
          const px = PAD + x * TILE, py = PAD + y * TILE;
          ctx.fillStyle = "#111826";
          roundRect(ctx, px + 2, py + 2, TILE - 4, TILE - 4, 6);
          ctx.fill();
          ctx.strokeStyle = "#1f2937";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // 2. 底层背包
      for (const bag of run.containers.bags) {
        const def = SliceData.ITEMS[bag.id];
        const g = ShapeKit.geometry(def.shapePattern, bag.rotation || 0, bag.x, bag.y);
        const isSel = uiState.selectedUid === bag.uid;
        for (const c of g.cells) {
          const px = PAD + c.x * TILE, py = PAD + c.y * TILE;
          ctx.fillStyle = def.color + "38";
          roundRect(ctx, px + 3, py + 3, TILE - 6, TILE - 6, 7);
          ctx.fill();
          ctx.strokeStyle = isSel ? "#ffffff" : def.color;
          ctx.lineWidth = isSel ? 2.5 : 1.5;
          ctx.stroke();
        }
        if (g.cells.length) {
          const c0 = g.cells[0];
          ctx.fillStyle = "#93c5fd";
          ctx.font = "10px -apple-system, sans-serif";
          ctx.fillText(def.shortName, PAD + c0.x * TILE + 6, PAD + c0.y * TILE + 14);
        }
      }

      // 3. 外轮廓球道（由底层背包并查集生成）
      const activeTracks = run.activeBattle ? run.activeBattle.tracks : run.tracks;
      const activeIdx = run.activeBattle ? run.activeBattle.trackIndex : run.ballTrackIndex;
      activeTracks.forEach((tr, ti) => {
        if (!tr.length) return;
        ctx.beginPath();
        tr.forEach((e, i) => {
          const m = GridKit.edgeMidpoint(e);
          const x = PAD + m.x * TILE, y = PAD + m.y * TILE;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.strokeStyle = ti === activeIdx ? "#3fb950" : "#3fb95066";
        ctx.lineWidth = ti === activeIdx ? 3 : 2;
        ctx.stroke();

        // 标注拐角节点
        for (let i = 0; i < tr.length; i++) {
          const e = tr[i], prev = tr[(i - 1 + tr.length) % tr.length];
          if (e.side !== prev.side) {
            const m = GridKit.edgeMidpoint(e);
            ctx.fillStyle = "#39c5cf";
            ctx.beginPath();
            ctx.arc(PAD + m.x * TILE, PAD + m.y * TILE, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      // 4. 上层武器与饰品
      for (const it of run.containers.items) {
        const def = SliceData.ITEMS[it.id];
        const g = ShapeKit.geometry(def.shapePattern, it.rotation || 0, it.x, it.y);
        const isSel = uiState.selectedUid === it.uid;
        for (const c of g.cells) {
          const px = PAD + c.x * TILE, py = PAD + c.y * TILE;
          ctx.fillStyle = def.color + "cc";
          roundRect(ctx, px + 9, py + 9, TILE - 18, TILE - 18, 6);
          ctx.fill();
          ctx.strokeStyle = isSel ? "#ffffff" : "#0b0f17";
          ctx.lineWidth = isSel ? 2.5 : 1.5;
          ctx.stroke();
        }
        // 名称居中画在首格
        if (g.cells.length) {
          const c0 = g.cells[0];
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 11px -apple-system, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(def.shortName, PAD + (c0.x + 0.5) * TILE, PAD + (c0.y + 0.55) * TILE);
          ctx.textAlign = "left";
        }
        // 触发孔（贴在格子边中点）
        for (const t of g.triggers) {
          const m = GridKit.edgeMidpoint(t);
          const tx = PAD + m.x * TILE, ty = PAD + m.y * TILE;
          ctx.fillStyle = t.type === "diamond" ? "#bc8cff" : "#f0883e";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          if (t.type === "diamond") {
            ctx.moveTo(tx, ty - 6); ctx.lineTo(tx + 6, ty); ctx.lineTo(tx, ty + 6); ctx.lineTo(tx - 6, ty); ctx.closePath();
          } else {
            ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
          }
          ctx.fill();
          ctx.stroke();
        }
        // Buff 接线点（选中或始终淡显）
        for (const bp of g.buffPoints) {
          const bx = PAD + (bp.x + 0.5) * TILE, by = PAD + (bp.y + 0.5) * TILE;
          ctx.fillStyle = bp.buffType === "star" ? "#facc15" : bp.buffType === "diamondBuff" ? "#bc8cff" : "#38bdf8";
          ctx.font = "bold 13px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(bp.buffType === "star" ? "★" : bp.buffType === "diamondBuff" ? "◆" : "●", bx, by + 5);
          ctx.textAlign = "left";
        }
      }

      // 5. 悬停幽灵预览（摆放 / 移动 / 合成落格）
      if (uiState.ghost && uiState.hoverCell) {
        const { itemId, rotation, ignoreUid } = uiState.ghost;
        const { x, y } = uiState.hoverCell;
        const def = SliceData.ITEMS[itemId];
        if (def && def.type !== "relic") {
          const chk = run.canPlace(itemId, x, y, rotation, ignoreUid);
          const g = ShapeKit.geometry(def.shapePattern, rotation, x, y);
          for (const c of g.cells) {
            const px = PAD + c.x * TILE, py = PAD + c.y * TILE;
            ctx.fillStyle = chk.ok ? "rgba(63,185,80,0.35)" : "rgba(248,81,73,0.40)";
            ctx.strokeStyle = chk.ok ? "#3fb950" : "#f85149";
            ctx.lineWidth = 2;
            roundRect(ctx, px + 5, py + 5, TILE - 10, TILE - 10, 6);
            ctx.fill();
            ctx.stroke();
          }
          for (const t of g.triggers) {
            const m = GridKit.edgeMidpoint(t);
            ctx.fillStyle = chk.ok ? "#facc15" : "#f85149";
            ctx.beginPath();
            ctx.arc(PAD + m.x * TILE, PAD + m.y * TILE, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 6. 弹珠（战斗中按连续进度插值，备战中停在起始边）
      let ballPt = null;
      if (run.activeBattle) {
        ballPt = run.activeBattle.runner.getPosition(GridKit.edgeMidpoint).point;
      } else if (run.tracks[run.ballTrackIndex]?.[run.ballEdgeIndex]) {
        ballPt = GridKit.edgeMidpoint(run.tracks[run.ballTrackIndex][run.ballEdgeIndex]);
      }
      if (ballPt) {
        const bx = PAD + ballPt.x * TILE, by = PAD + ballPt.y * TILE;
        ctx.save();
        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // 7. 闪光与飘字
      for (const fl of this.flashes) {
        const a = Math.max(0, fl.life / fl.maxLife);
        ctx.strokeStyle = fl.color;
        ctx.globalAlpha = a;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 8 + (1 - a) * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      for (const f of this.floaters) {
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        ctx.fillStyle = f.color;
        ctx.font = "bold 13px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(f.text, f.x, f.y);
        ctx.textAlign = "left";
        ctx.globalAlpha = 1;
      }
    }
  }

  return { BoardRenderer, TILE, PAD };
});
