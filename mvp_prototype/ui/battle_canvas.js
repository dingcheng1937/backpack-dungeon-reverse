/* ============================================================
 * mvp_prototype/ui/battle_canvas.js —— 2D 第三人称左右对位战场 Canvas
 *
 * 职责（事件驱动薄表现层，零战斗公式）：
 *   - 左侧绘制玩家角色（武器标识、护盾环、血条、能量条、自动普攻读条、状态角标）
 *   - 右侧绘制 1~3 名敌方单位站阵（血条、护盾、行动读条、蓄力警示条、意图、状态、锁敌框）
 *   - 点击右侧任意存活敌人直接调用 battle.selectTarget(uid) 切换集火目标
 *   - 订阅 EventBus 播放前冲动画、受击闪白、射线/斩击特效与飘字伤害
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpUI = root.MvpUI || {};
  root.MvpUI.BattleCanvas = api.BattleCanvas;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class BattleCanvas {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.controller = opts.controller;
      this.config = opts.config;
      this.onTargetSelect = opts.onTargetSelect || function () {};

      this.logicalWidth = 680;
      this.logicalHeight = 320;

      // 视觉动效缓冲
      this.floaters = []; // { x, y, text, color, life, maxLife, big }
      this.slashes = []; // { x1, y1, x2, y2, color, life, maxLife }
      this.flashMap = {}; // unitKey -> remaining sec
      this.lungeMap = {}; // unitKey -> remaining sec
      this.enemyHitboxes = []; // [{ uid, x, y, w, h }]
      this.hoveredEnemyUid = null;

      this._setupCanvasSize();
      this._bindEvents();
      this._subscribeBus();
    }

    _setupCanvasSize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(this.logicalWidth * dpr);
      this.canvas.height = Math.round(this.logicalHeight * dpr);
      this.canvas.style.width = "100%";
      this.canvas.style.maxWidth = `${this.logicalWidth}px`;
      this.canvas.style.aspectRatio = `${this.logicalWidth} / ${this.logicalHeight}`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _getUnitAnchor(unitKey) {
      if (unitKey === "player") return { x: 145, y: 175 };
      const box = this.enemyHitboxes.find((b) => b.uid === unitKey);
      if (box) return { x: box.x + box.w / 2, y: box.y + box.h / 2 };
      return { x: 500, y: 170 };
    }

    _spawnFloater(unitKey, text, color, big) {
      const p = this._getUnitAnchor(unitKey);
      const yOffset = unitKey === "player" ? -78 : -54;
      this.floaters.push({
        x: p.x + (Math.random() - 0.5) * 28,
        y: p.y + yOffset + (Math.random() - 0.5) * 10,
        text,
        color: color || "#ffffff",
        life: big ? 1.15 : 0.9,
        maxLife: big ? 1.15 : 0.9,
        big: Boolean(big),
      });
    }

    _spawnSlash(fromKey, toKey, color) {
      const a = this._getUnitAnchor(fromKey);
      const b = this._getUnitAnchor(toKey);
      this.slashes.push({
        x1: a.x,
        y1: a.y - 10,
        x2: b.x,
        y2: b.y - 10,
        color: color || "#fbbf24",
        life: 0.22,
        maxLife: 0.22,
      });
    }

    _subscribeBus() {
      const bus = this.controller.bus;
      bus.on("damage", ({ payload }) => {
        const isPlayerHit = payload.targetUid === "player";
        this.flashMap[payload.targetUid] = 0.16;
        this.lungeMap[payload.sourceUid || (isPlayerHit ? "" : "player")] = 0.16;
        if (payload.sourceUid && payload.sourceUid !== payload.targetUid) {
          this._spawnSlash(
            payload.sourceSide === "player" ? "player" : payload.sourceUid,
            payload.targetUid,
            payload.crit ? "#facc15" : isPlayerHit ? "#f87171" : "#38bdf8"
          );
        }
        const label = payload.crit
          ? `暴击 -${payload.totalDealt}!`
          : payload.hpLost === 0 && payload.shieldAbsorbed > 0
            ? `盾挡 ${payload.shieldAbsorbed}`
            : `-${payload.totalDealt}`;
        this._spawnFloater(
          payload.targetUid,
          label,
          payload.crit ? "#fde047" : isPlayerHit ? "#fb7185" : "#f8fafc",
          payload.crit
        );
      });

      bus.on("heal", ({ payload }) => {
        if (payload.amount > 0) this._spawnFloater("player", `+${payload.amount} HP`, "#4ade80", false);
      });

      bus.on("shield_gain", ({ payload }) => {
        if (payload.amount > 0) this._spawnFloater("player", `+${payload.amount} 盾`, "#38bdf8", false);
      });

      bus.on("enemy_interrupted", ({ payload }) => {
        this._spawnFloater(payload.uid, "打断! 眩晕", "#facc15", true);
      });

      bus.on("weapon_broken", ({ payload }) => {
        this._spawnFloater("player", `${payload.name} 损坏!`, "#f87171", true);
      });

      bus.on("fallback_mode", () => {
        this._spawnFloater("player", "切换空手兜底!", "#fb923c", true);
      });
    }

    _bindEvents() {
      const getLogicalPt = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: ((e.clientX - rect.left) / rect.width) * this.logicalWidth,
          y: ((e.clientY - rect.top) / rect.height) * this.logicalHeight,
        };
      };

      this.canvas.addEventListener("pointermove", (e) => {
        const pt = getLogicalPt(e);
        const hit = this.enemyHitboxes.find(
          (b) => b.alive && pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h
        );
        this.hoveredEnemyUid = hit ? hit.uid : null;
        this.canvas.style.cursor = hit && this.controller.phase === "battle" ? "crosshair" : "default";
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.controller.phase !== "battle" || !this.controller.battle) return;
        const pt = getLogicalPt(e);
        const hit = this.enemyHitboxes.find(
          (b) => b.alive && pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h
        );
        if (hit) {
          const res = this.controller.battle.selectTarget(hit.uid);
          if (res.ok) this.onTargetSelect(hit.uid, hit.name);
        }
      });
    }

    tickVisuals(dt) {
      for (const k of Object.keys(this.flashMap)) {
        this.flashMap[k] = Math.max(0, this.flashMap[k] - dt);
      }
      for (const k of Object.keys(this.lungeMap)) {
        this.lungeMap[k] = Math.max(0, this.lungeMap[k] - dt);
      }
      for (let i = this.floaters.length - 1; i >= 0; i--) {
        const f = this.floaters[i];
        f.life -= dt;
        f.y -= 28 * dt;
        if (f.life <= 0) this.floaters.splice(i, 1);
      }
      for (let i = this.slashes.length - 1; i >= 0; i--) {
        this.slashes[i].life -= dt;
        if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
      }
    }

    render() {
      const ctx = this.ctx;
      const state = this.controller.getState();
      const battle = state.battle;
      const W = this.logicalWidth;
      const H = this.logicalHeight;

      ctx.clearRect(0, 0, W, H);

      // 1) 战场背景与地面透视线
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#0b1322");
      grad.addColorStop(0.62, "#111c30");
      grad.addColorStop(1, "#0b1019");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 中央对位分割线与地面网格
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 224);
      ctx.lineTo(W, 224);
      ctx.stroke();

      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(W * 0.44, 46);
      ctx.lineTo(W * 0.44, H - 16);
      ctx.stroke();
      ctx.setLineDash([]);

      // 顶部波次提示条
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(12, 10, W - 24, 28);
      ctx.strokeStyle = "#223047";
      ctx.strokeRect(12, 10, W - 24, 28);
      ctx.font = "bold 12px 'Microsoft YaHei', sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#e2e8f0";
      const encTitle = battle ? battle.encounterName : `下场遭遇：${state.encounterPreview.name}`;
      ctx.fillText(encTitle, 22, 24);

      ctx.textAlign = "right";
      ctx.fillStyle = battle ? "#38bdf8" : "#94a3b8";
      ctx.fillText(
        battle
          ? `战斗计时 ${battle.elapsed.toFixed(1)}s · 点击右侧敌人切换目标 (快捷键 1/2/3)`
          : "整备中 · 整理背包与合成后点击「进入战斗」",
        W - 22,
        24
      );

      // 2) 绘制左侧玩家单位
      this._drawPlayer(state, battle);

      // 3) 绘制右侧敌方站阵（战斗期显示实时敌人，整备期显示下波敌群预览）
      const enemies = battle ? battle.enemies : this._buildPreviewEnemies(state.encounterPreview);
      this._drawEnemies(enemies, Boolean(battle));

      // 4) 斩击/射线特效
      for (const s of this.slashes) {
        ctx.save();
        ctx.globalAlpha = s.life / s.maxLife;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
        ctx.restore();
      }

      // 5) 飘字伤害/打断提示
      for (const f of this.floaters) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (f.life / f.maxLife) * 1.4);
        ctx.font = f.big
          ? "bold 16px 'Microsoft YaHei', sans-serif"
          : "bold 13px 'Microsoft YaHei', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#000000";
        ctx.fillText(f.text, f.x + 1, f.y + 1);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }
    }

    _buildPreviewEnemies(encounter) {
      const map = this.controller.enemiesById;
      return encounter.enemies.map((id, idx) => {
        const tpl = map[id];
        return {
          uid: `preview_${idx}`,
          slotIndex: idx,
          name: tpl.name,
          short: tpl.short,
          color: tpl.color,
          accent: tpl.accent,
          hp: tpl.maxHp,
          maxHp: tpl.maxHp,
          shield: 0,
          armor: tpl.armor || 0,
          alive: true,
          selected: false,
          charging: false,
          chargeProgress: 0,
          actionProgress: 0,
          intent: tpl.intents[0],
          statuses: [],
        };
      });
    }

    _drawPlayer(state, battle) {
      const ctx = this.ctx;
      const p = battle
        ? battle.player
        : {
            name: this.config.player.name,
            hp: state.playerHp,
            maxHp: state.playerMaxHp,
            shield: 0,
            energy: this.config.player.startEnergy,
            maxEnergy: this.config.player.maxEnergy,
            attackProgress: 0,
            statuses: [],
          };
      const aw = state.activeWeapon;

      const lunge = (this.lungeMap.player || 0) > 0 ? 14 : 0;
      const hitFlash = (this.flashMap.player || 0) > 0;
      const x = 140 + lunge;
      const y = 178;

      // 地面阴影
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(x, y + 48, 36, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // 护盾光环
      if (p.shield > 0) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.78)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y + 4, 46, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 简洁 2D 角色剪影
      ctx.fillStyle = hitFlash ? "#ffffff" : "#2563eb";
      this._roundRect(ctx, x - 22, y - 20, 44, 54, 10);
      ctx.fill();
      ctx.strokeStyle = "#93c5fd";
      ctx.lineWidth = 2;
      ctx.stroke();

      // 头部
      ctx.fillStyle = hitFlash ? "#ffffff" : "#e2e8f0";
      ctx.beginPath();
      ctx.arc(x, y - 34, 14, 0, Math.PI * 2);
      ctx.fill();

      // 手持武器图标牌
      ctx.fillStyle = aw.isFallback ? "#7f1d1d" : "#1e293b";
      this._roundRect(ctx, x + 22, y - 16, 42, 34, 6);
      ctx.fill();
      ctx.strokeStyle = aw.isFallback ? "#f87171" : "#fbbf24";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.font = "16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(aw.icon || "🗡", x + 43, y - 4);
      ctx.font = "9px 'Microsoft YaHei', sans-serif";
      ctx.fillStyle = aw.isFallback ? "#fca5a5" : "#fde68a";
      ctx.fillText(aw.isFallback ? "空手" : `D${aw.durability}`, x + 43, y + 11);

      // 名称 + 当前武器提示
      ctx.font = "bold 12px 'Microsoft YaHei', sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(`${p.name} · ${aw.name}`, x, y - 58);

      // 血条 & 护盾条
      this._drawBar(ctx, x - 64, y + 54, 128, 14, p.hp / Math.max(1, p.maxHp), "#22c55e", `HP ${p.hp}/${p.maxHp}${p.shield > 0 ? ` (+${p.shield}盾)` : ""}`);

      // 自动普攻读条
      this._drawBar(ctx, x - 64, y + 72, 128, 11, p.attackProgress || 0, "#f59e0b", battle ? "自动普攻" : "待命");

      // 能量条（技能资源）
      this._drawBar(
        ctx,
        x - 64,
        y + 87,
        128,
        13,
        (p.energy || 0) / Math.max(1, p.maxEnergy || 3),
        "#38bdf8",
        `能量 ${(p.energy || 0).toFixed(1)}/${p.maxEnergy || 3}`
      );

      // 状态角标
      this._drawStatusChips(ctx, x, y - 74, p.statuses || []);
    }

    _drawEnemies(enemies, inBattle) {
      const ctx = this.ctx;
      const count = enemies.length;
      const slots =
        count === 1
          ? [{ x: 515, y: 175 }]
          : count === 2
            ? [
                { x: 455, y: 150 },
                { x: 575, y: 190 },
              ]
            : [
                { x: 425, y: 135 },
                { x: 525, y: 195 },
                { x: 605, y: 132 },
              ];

      this.enemyHitboxes = [];

      enemies.forEach((enemy, idx) => {
        const pos = slots[idx] || { x: 520, y: 170 };
        const lunge = (this.lungeMap[enemy.uid] || 0) > 0 ? -14 : 0;
        const x = pos.x + lunge;
        const y = pos.y;
        const hitBox = { uid: enemy.uid, name: enemy.name, alive: enemy.alive, x: x - 56, y: y - 62, w: 112, h: 148 };
        this.enemyHitboxes.push(hitBox);

        ctx.save();
        if (!enemy.alive) ctx.globalAlpha = 0.25;

        // 锁定目标外框 / 悬停提示框
        if (enemy.alive && (enemy.selected || enemy.uid === this.hoveredEnemyUid)) {
          ctx.strokeStyle = enemy.selected ? "#f43f5e" : "rgba(251, 191, 36, 0.7)";
          ctx.lineWidth = enemy.selected ? 2.5 : 1.5;
          ctx.setLineDash(enemy.selected ? [] : [4, 4]);
          this._roundRect(ctx, hitBox.x, hitBox.y, hitBox.w, hitBox.h, 10);
          ctx.stroke();
          ctx.setLineDash([]);

          if (enemy.selected) {
            ctx.fillStyle = "#f43f5e";
            ctx.font = "bold 10px 'Microsoft YaHei', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("🎯 集火锁定", x, hitBox.y - 6);
          }
        }

        // 地面阴影
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.beginPath();
        ctx.ellipse(x, y + 36, 30, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // 敌方护盾环
        if (enemy.shield > 0 && enemy.alive) {
          ctx.strokeStyle = "#60a5fa";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(x, y + 2, 36, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 敌人实体图形
        const hitFlash = (this.flashMap[enemy.uid] || 0) > 0;
        ctx.fillStyle = hitFlash ? "#ffffff" : enemy.color;
        this._roundRect(ctx, x - 22, y - 22, 44, 48, 8);
        ctx.fill();
        ctx.strokeStyle = enemy.charging ? "#facc15" : enemy.accent;
        ctx.lineWidth = enemy.charging ? 3 : 1.8;
        ctx.stroke();

        // 编号与护甲标识
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 11px monospace";
        ctx.fillStyle = "#0f172a";
        ctx.fillText(`[${idx + 1}]`, x, y - 4);
        ctx.font = "10px 'Microsoft YaHei', sans-serif";
        ctx.fillText(`甲${enemy.armor}`, x, y + 12);

        // 名称
        ctx.font = "bold 11px 'Microsoft YaHei', sans-serif";
        ctx.fillStyle = "#f1f5f9";
        ctx.fillText(enemy.short || enemy.name, x, y - 34);

        // 意图徽章（头顶）
        if (enemy.alive && enemy.intent) {
          const it = enemy.intent;
          const intentText = enemy.charging
            ? `⚡ 蓄力重击 ${it.damage} (可打断!)`
            : it.type === "shield"
              ? `🛡 ${it.label} +${it.shield}`
              : it.type === "charge_attack"
                ? `⚠ 下步蓄力 ${it.damage}`
                : `⚔ ${it.damage}`;
          ctx.font = "bold 10px 'Microsoft YaHei', sans-serif";
          ctx.fillStyle = enemy.charging ? "#fde047" : it.type === "shield" ? "#93c5fd" : "#fca5a5";
          ctx.fillText(intentText, x, y - 48);
        }

        // HP 血条
        this._drawBar(
          ctx,
          x - 48,
          y + 44,
          96,
          12,
          enemy.hp / Math.max(1, enemy.maxHp),
          "#ef4444",
          `${enemy.hp}/${enemy.maxHp}${enemy.shield > 0 ? `+${enemy.shield}` : ""}`
        );

        // 行动/蓄力读条
        if (enemy.alive) {
          if (enemy.charging) {
            this._drawBar(ctx, x - 48, y + 60, 96, 10, enemy.chargeProgress, "#facc15", "蓄力中!");
          } else {
            this._drawBar(ctx, x - 48, y + 60, 96, 8, enemy.actionProgress, "#94a3b8", inBattle ? "" : "待战");
          }
        } else {
          ctx.font = "bold 11px 'Microsoft YaHei', sans-serif";
          ctx.fillStyle = "#94a3b8";
          ctx.fillText("已击败", x, y + 66);
        }

        // 状态角标
        this._drawStatusChips(ctx, x, y + 79, enemy.statuses || []);
        ctx.restore();
      });
    }

    _drawStatusChips(ctx, cx, y, statuses) {
      if (!statuses.length) return;
      const items = statuses.map((st) => {
        const def = this.config.statuses[st.id] || { short: st.id, color: "#94a3b8" };
        const stacks = st.stacks > 1 ? `×${st.stacks}` : "";
        return { text: `${def.short}${stacks} ${st.remaining.toFixed(1)}s`, color: def.color };
      });
      const totalW = items.length * 58;
      let sx = cx - totalW / 2;
      ctx.font = "bold 9px 'Microsoft YaHei', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const it of items) {
        ctx.fillStyle = "rgba(15,23,42,0.9)";
        ctx.fillRect(sx, y - 7, 54, 14);
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(sx, y - 7, 54, 14);
        ctx.fillStyle = it.color;
        ctx.fillText(it.text, sx + 27, y);
        sx += 58;
      }
    }

    _drawBar(ctx, x, y, w, h, ratio, color, label) {
      const clamped = Math.max(0, Math.min(1, ratio || 0));
      ctx.fillStyle = "#090e17";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w * clamped, h);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, w, h);
      if (label) {
        ctx.font = "bold 9px 'Microsoft YaHei', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
      }
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  return { BattleCanvas };
});
