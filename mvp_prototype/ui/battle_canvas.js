/* ============================================================
 * mvp_prototype/ui/battle_canvas.js —— 2D 三阶段半自动对位战场 Canvas
 *
 * 职责（事件驱动薄表现层，零战斗公式）：
 *   - 左侧绘制玩家角色与左手/右手独立三阶段姿态（抬手蓄力光环 / 执行前冲轨迹 / 后摇收招灰蓝条）
 *   - 右侧绘制 1~3 名敌方单位及其显式三阶段条（抬手红橙预警 / 执行闪击 / 后摇喘息）
 *   - 动效与受击反馈：斩击弧线 / 射钉弹道 / 电弧折线 / 抛物线手雷 / 命中闪白 / 顿帧(Hit-stop) / 微震屏 / 飘字
 *   - 暂停 (0x) 与慢放 (0.35x) 状态下依然支持点击敌军切换锁定目标，并叠加战术态势水印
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

      this.logicalWidth = 720;
      this.logicalHeight = 330;

      // 动效缓冲
      this.floaters = [];
      this.effects = []; // 轨迹/斩击/抛物线/电弧/爆裂环
      this.flashMap = {}; // unitKey -> remaining sec (命中闪白)
      this.lungeMap = {}; // unitKey -> remaining sec (执行前冲)
      this.hitStopTimer = 0; // 重击/暴击/打断顿帧
      this.shakeTimer = 0;
      this.shakeMag = 0;

      this.enemyHitboxes = [];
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
      this.canvas.style.maxWidth = "100%";
      this.canvas.style.aspectRatio = `${this.logicalWidth} / ${this.logicalHeight}`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _getUnitAnchor(unitKey) {
      if (unitKey === "player") return { x: 150, y: 175 };
      const box = this.enemyHitboxes.find((b) => b.uid === unitKey);
      if (box) return { x: box.x + box.w / 2, y: box.y + box.h / 2 };
      return { x: 520, y: 175 };
    }

    _spawnFloater(unitKey, text, color, big) {
      const p = this._getUnitAnchor(unitKey);
      const yOffset = unitKey === "player" ? -82 : -56;
      this.floaters.push({
        x: p.x + (Math.random() - 0.5) * 32,
        y: p.y + yOffset + (Math.random() - 0.5) * 10,
        text,
        color: color || "#ffffff",
        life: big ? 1.25 : 0.95,
        maxLife: big ? 1.25 : 0.95,
        big: Boolean(big),
      });
    }

    _spawnEffect(fromKey, toKey, style, color) {
      const a = this._getUnitAnchor(fromKey);
      const b = this._getUnitAnchor(toKey);
      this.effects.push({
        style: style || "slash",
        x1: a.x,
        y1: a.y - 8,
        x2: b.x,
        y2: b.y - 8,
        color: color || "#38bdf8",
        life: style === "lob" ? 0.34 : 0.24,
        maxLife: style === "lob" ? 0.34 : 0.24,
      });
    }

    _subscribeBus() {
      const bus = this.controller.bus;
      const hitStopSec = (this.config.combatPacing && this.config.combatPacing.hitStopSec) || 0.065;

      bus.on("damage", ({ payload }) => {
        const isPlayerHit = payload.targetUid === "player";
        this.flashMap[payload.targetUid] = 0.17;
        const attackerKey = payload.sourceSide === "player" ? "player" : payload.sourceUid;
        if (attackerKey) this.lungeMap[attackerKey] = 0.18;

        if (attackerKey && attackerKey !== payload.targetUid) {
          this._spawnEffect(
            attackerKey,
            payload.targetUid,
            payload.animStyle || "slash",
            payload.crit ? "#fde047" : isPlayerHit ? "#fb7185" : payload.animStyle === "arc" ? "#38bdf8" : "#fbbf24"
          );
        }

        if (payload.heavyHit) {
          this.hitStopTimer = Math.max(this.hitStopTimer, hitStopSec);
          this.shakeTimer = 0.14;
          this.shakeMag = payload.crit ? 5 : 3.5;
        }

        const label = payload.crit
          ? `暴击 -${payload.totalDealt}!`
          : payload.hpLost === 0 && payload.shieldAbsorbed > 0
            ? `护盾抵挡 ${payload.shieldAbsorbed}`
            : `-${payload.totalDealt}`;
        this._spawnFloater(
          payload.targetUid,
          label,
          payload.crit ? "#fde047" : isPlayerHit ? "#fb7185" : "#f8fafc",
          payload.heavyHit
        );
      });

      bus.on("shield_broken", ({ payload }) => {
        this._spawnFloater(payload.targetUid, `碎盾 -${payload.amount}!`, "#38bdf8", true);
        this.shakeTimer = 0.16;
        this.shakeMag = 4;
      });

      bus.on("heal", ({ payload }) => {
        if (payload.amount > 0) this._spawnFloater("player", `+${payload.amount} HP`, "#4ade80", false);
      });

      bus.on("shield_gain", ({ payload }) => {
        const key = payload.side === "player" ? "player" : payload.enemyUid;
        if (payload.amount > 0) this._spawnFloater(key, `+${payload.amount} 盾`, "#38bdf8", false);
      });

      bus.on("enemy_interrupted", ({ payload }) => {
        this.hitStopTimer = Math.max(this.hitStopTimer, hitStopSec * 1.2);
        this.shakeTimer = 0.18;
        this.shakeMag = 5;
        this._spawnFloater(payload.enemyUid, "打断蓄力! 眩晕", "#facc15", true);
        const p = this._getUnitAnchor(payload.enemyUid);
        this.effects.push({ style: "burst", x1: p.x, y1: p.y, x2: p.x, y2: p.y, color: "#facc15", life: 0.32, maxLife: 0.32 });
      });

      bus.on("hand_interrupted", ({ payload }) => {
        this.shakeTimer = 0.2;
        this.shakeMag = 5;
        const sideLabel = payload.handSide === "left" ? "左手" : "右手";
        this._spawnFloater("player", `${sideLabel}读条被打断!`, "#f87171", true);
      });

      bus.on("hand_cancelled", ({ payload }) => {
        if (payload.reason === "manual_cancel") {
          const sideLabel = payload.handSide === "left" ? "左手" : "右手";
          this._spawnFloater("player", `${sideLabel}取消读条`, "#cbd5e1", false);
        }
      });

      bus.on("item_used", ({ payload }) => {
        if (payload.instant) {
          this._spawnFloater("player", `⚡瞬发 ${payload.name}`, "#34d399", false);
        }
      });
    }

    _clientToLogical(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) * this.logicalWidth) / rect.width,
        y: ((clientY - rect.top) * this.logicalHeight) / rect.height,
      };
    }

    _bindEvents() {
      this.canvas.addEventListener("pointermove", (e) => {
        const p = this._clientToLogical(e.clientX, e.clientY);
        const hit = this.enemyHitboxes.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
        this.hoveredEnemyUid = hit ? hit.uid : null;
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || !this.controller.battle) return;
        const p = this._clientToLogical(e.clientX, e.clientY);
        const hit = this.enemyHitboxes.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
        if (hit) {
          const res = this.controller.battle.selectTarget(hit.uid);
          if (res.ok) this.onTargetSelect(hit.uid, res.target.name);
        }
      });
    }

    tickVisuals(dt) {
      if (this.hitStopTimer > 0) {
        this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
        return; // 视觉顿帧窗内短暂冻结动效位置，强化打击手感
      }
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

      for (const k of Object.keys(this.flashMap)) {
        this.flashMap[k] = Math.max(0, this.flashMap[k] - dt);
        if (this.flashMap[k] <= 0) delete this.flashMap[k];
      }
      for (const k of Object.keys(this.lungeMap)) {
        this.lungeMap[k] = Math.max(0, this.lungeMap[k] - dt);
        if (this.lungeMap[k] <= 0) delete this.lungeMap[k];
      }
      for (let i = this.floaters.length - 1; i >= 0; i--) {
        const f = this.floaters[i];
        f.life -= dt;
        f.y -= 28 * dt;
        if (f.life <= 0) this.floaters.splice(i, 1);
      }
      for (let i = this.effects.length - 1; i >= 0; i--) {
        const ef = this.effects[i];
        ef.life -= dt;
        if (ef.life <= 0) this.effects.splice(i, 1);
      }
    }

    render() {
      const ctx = this.ctx;
      const W = this.logicalWidth;
      const H = this.logicalHeight;
      const state = this.controller.getState();
      const battle = state.battle;

      ctx.save();
      if (this.shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * this.shakeMag * 2, (Math.random() - 0.5) * this.shakeMag * 2);
      }

      // 背景与透视地板
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#09101d");
      grad.addColorStop(0.62, "#0d1729");
      grad.addColorStop(1, "#080e19");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, 245);
      ctx.lineTo(W - 20, 245);
      ctx.stroke();

      // 顶部波次信息与节拍水印
      ctx.textAlign = "left";
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 12px 'Microsoft YaHei', sans-serif";
      const encName = battle ? battle.encounterName : state.encounterPreview.name;
      ctx.fillText(`波次 ${state.wave} · ${encName}`, 16, 22);

      if (battle) {
        ctx.textAlign = "right";
        const modeText = battle.paused
          ? "⏸ 决策暂停 (可切目标 / 拖入手槽 / 瞬发)"
          : battle.autoSlowActive
            ? `🐢 自动慢放 ${battle.timeScale}x（敌蓄力可打断！）`
            : battle.timeScale < 0.9
              ? `🐢 战术慢放 ${battle.timeScale}x`
              : `⏱ ${battle.elapsed.toFixed(1)}s · ${battle.timeScale}x`;
        ctx.fillStyle = battle.paused
          ? "#fde047"
          : battle.autoSlowActive
            ? "#fbbf24"
            : battle.timeScale < 0.9
              ? "#d8b4fe"
              : "#94a3b8";
        ctx.fillText(modeText, W - 16, 22);
      } else {
        ctx.textAlign = "right";
        ctx.fillStyle = "#86efac";
        ctx.fillText("整备预览 · 整理背包与改造后点击「进入战斗」", W - 16, 22);
      }

      // 绘制左侧玩家
      this._drawPlayer(battle, state);

      // 绘制右侧敌军
      this._drawEnemies(battle, state);

      // 绘制轨迹/电弧/手雷/爆裂动效
      this._drawEffects();

      // 绘制飘字
      for (const f of this.floaters) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, f.life / f.maxLife));
        ctx.textAlign = "center";
        ctx.font = f.big ? "bold 16px 'Microsoft YaHei', sans-serif" : "bold 13px 'Microsoft YaHei', sans-serif";
        ctx.fillStyle = "#000";
        ctx.fillText(f.text, f.x + 1, f.y + 1);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      // 感知压力低理智暗角提示（仅当开启感知钩子且 SAN 偏低时）
      if (battle && battle.perceptionEnabled && battle.player.perceptionBand !== "clear") {
        ctx.fillStyle =
          battle.player.perceptionBand === "blurred" ? "rgba(88, 28, 135, 0.22)" : "rgba(88, 28, 135, 0.10)";
        ctx.fillRect(0, 0, W, H);
        ctx.textAlign = "center";
        ctx.fillStyle = "#e9d5ff";
        ctx.font = "bold 11px 'Microsoft YaHei', sans-serif";
        ctx.fillText(
          `[感知压力钩子激活 · ${battle.player.perceptionBand.toUpperCase()} · SAN ${battle.player.sanity}]`,
          W / 2,
          H - 10
        );
      }

      ctx.restore();
    }

    _drawPlayer(battle, state) {
      const ctx = this.ctx;
      const lunge = this.lungeMap.player ? 14 : 0;
      const flash = Boolean(this.flashMap.player);
      const hands = battle ? battle.hands : null;

      // 抬手时轻微后仰蓄力，收招时微低
      let windupPull = 0;
      if (hands && (hands.left.phase === "windup" || hands.right.phase === "windup")) windupPull = -5;

      const x = 150 + lunge + windupPull;
      const y = 175;
      const hp = battle ? battle.player.hp : state.playerHp;
      const maxHp = battle ? battle.player.maxHp : state.playerMaxHp;
      const shield = battle ? battle.player.shield : 0;

      // 阴影
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(x, y + 66, 42, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // 护盾环
      if (shield > 0) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 52, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 玩家机体
      ctx.fillStyle = flash ? "#ffffff" : "#1d4ed8";
      ctx.strokeStyle = flash ? "#ffffff" : "#60a5fa";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x - 30, y - 40, 60, 82, 12);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = flash ? "#0f172a" : "#ffffff";
      ctx.font = "bold 13px 'Microsoft YaHei', sans-serif";
      ctx.fillText("探索者", x, y - 6);

      // 左右手姿态徽章（战场中直观显示左手与右手各自的三阶段状态）
      if (hands) {
        this._drawHandOrbitBadge(x - 52, y - 10, "L", hands.left);
        this._drawHandOrbitBadge(x + 52, y - 10, "R", hands.right);
      }

      // 血条与护盾数值
      this._drawBar(x - 52, y + 74, 104, 11, hp / Math.max(1, maxHp), "#ef4444", "#2a1218");
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 10.5px monospace";
      ctx.fillText(`HP ${hp}/${maxHp}${shield > 0 ? `  🛡${shield}` : ""}`, x, y + 98);

      // 状态角标
      if (battle && battle.player.statuses.length) {
        this._drawStatusRow(x, y - 54, battle.player.statuses);
      }
    }

    _drawHandOrbitBadge(cx, cy, label, hand) {
      const ctx = this.ctx;
      const isW = hand.phase === "windup";
      const isA = hand.phase === "active";
      const isR = hand.phase === "recovery";
      const radius = 20;

      ctx.save();
      ctx.fillStyle = isA ? "#0284c7" : isW ? "#451a03" : isR ? "#1e293b" : "#0f172a";
      ctx.strokeStyle = isA ? "#7dd3fc" : isW ? "#f59e0b" : isR ? "#64748b" : "#334155";
      ctx.lineWidth = isW || isA ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 进度弧
      if (isW || isR) {
        ctx.strokeStyle = isW ? "#fbbf24" : "#94a3b8";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hand.progress);
        ctx.stroke();
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "14px sans-serif";
      const icon = (hand.activeAction && hand.activeAction.icon) || (hand.slotted && hand.slotted.icon) || "·";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(icon, cx, cy - 2);

      ctx.font = "bold 9px sans-serif";
      ctx.fillStyle = isW ? "#fde047" : isR ? "#94a3b8" : "#bae6fd";
      const tag = isW ? "抬手" : isA ? "执行" : isR ? "后摇" : label;
      ctx.fillText(tag, cx, cy + 12);
      ctx.restore();
    }

    _drawEnemies(battle, state) {
      const ctx = this.ctx;
      this.enemyHitboxes = [];

      const list = battle
        ? battle.enemies
        : state.encounterPreview.enemies.map((id, idx) => {
            const tpl = this.controller.enemiesById[id];
            return {
              uid: `preview_${idx}`,
              name: tpl.name,
              short: tpl.short,
              color: tpl.color,
              accent: tpl.accent,
              hp: tpl.maxHp,
              maxHp: tpl.maxHp,
              shield: 0,
              armor: tpl.armor || 0,
              alive: true,
              phase: "idle",
              progress: 0,
              intent: tpl.intents[0],
              weaknessTags: tpl.weaknessTags || [],
              statuses: [],
            };
          });

      const n = list.length;
      const startX = n === 1 ? 520 : n === 2 ? 450 : 386;
      const gapX = n === 1 ? 0 : n === 2 ? 170 : 140;

      list.forEach((e, idx) => {
        const lunge = this.lungeMap[e.uid] ? -14 : 0;
        const flash = Boolean(this.flashMap[e.uid]);
        const cx = startX + idx * gapX + lunge;
        const cy = 166 + (n === 3 && idx === 1 ? -14 : 0);
        const w = 118;
        const h = 98;

        if (e.alive) {
          this.enemyHitboxes.push({ uid: e.uid, x: cx - w / 2, y: cy - h / 2, w, h });
        }

        ctx.save();
        if (!e.alive) ctx.globalAlpha = 0.25;

        const isSelected = battle && battle.selectedTargetUid === e.uid && e.alive;
        const isHover = this.hoveredEnemyUid === e.uid && e.alive;
        const isCharging = e.phase === "windup" && e.intent && e.intent.interruptible;

        // 锁定框
        if (isSelected || isHover) {
          ctx.strokeStyle = isSelected ? "#facc15" : "#38bdf8";
          ctx.lineWidth = isSelected ? 2.6 : 1.5;
          ctx.setLineDash(isSelected ? [] : [4, 3]);
          ctx.strokeRect(cx - w / 2 - 5, cy - h / 2 - 5, w + 10, h + 10);
          ctx.setLineDash([]);
        }

        // 可打断重击脉冲外框与顶置警报角标
        if (isCharging) {
          const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 140);
          ctx.save();
          ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
          ctx.lineWidth = 3.5;
          ctx.strokeRect(cx - w / 2 - 4, cy - h / 2 - 4, w + 8, h + 8);
          const rem = Math.max(0, (e.phaseDuration || 0) - (e.phaseTimer || 0)).toFixed(1);
          ctx.fillStyle = "#f59e0b";
          ctx.fillRect(cx - 46, cy - h / 2 - 21, 92, 16);
          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 10px 'Microsoft YaHei', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`⚡ 可打断 ${rem}s`, cx, cy - h / 2 - 10);
          ctx.restore();
        }

        // 敌方主体卡片
        ctx.fillStyle = flash ? "#ffffff" : "#152033";
        ctx.strokeStyle = flash ? "#ffffff" : e.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 10);
        ctx.fill();
        ctx.stroke();

        // 名称与序号
        ctx.textAlign = "center";
        ctx.fillStyle = flash ? "#0f172a" : "#f8fafc";
        ctx.font = "bold 12px 'Microsoft YaHei', sans-serif";
        ctx.fillText(`[${idx + 1}] ${e.short}`, cx, cy - 28);

        // 护甲与弱点小字
        ctx.fillStyle = flash ? "#334155" : "#94a3b8";
        ctx.font = "9.5px sans-serif";
        ctx.fillText(`甲${e.armor} · 弱:${(e.weaknessTags || []).join("/") || "无"}`, cx, cy - 13);

        // 敌方三阶段意图文本（双行紧凑排版，杜绝溢出卡片）
        const intent = e.intent;
        if (e.alive && intent) {
          const pLabel =
            e.phase === "windup"
              ? isCharging
                ? "⚠蓄力"
                : "抬手"
              : e.phase === "active"
                ? "执行!"
                : e.phase === "recovery"
                  ? "后摇"
                  : "准备";
          ctx.fillStyle =
            e.phase === "windup"
              ? isCharging
                ? "#fde047"
                : "#fdba74"
              : e.phase === "recovery"
                ? "#94a3b8"
                : "#cbd5e1";
          ctx.font = "bold 10px 'Microsoft YaHei', sans-serif";
          ctx.fillText(`${pLabel}·${intent.label.slice(0, 6)}`, cx, cy + 4);

          const valStr = intent.damage
            ? `${intent.damage}伤${intent.disruptPlayerWindup ? "·断读条" : ""}`
            : intent.shield
              ? `+${intent.shield}护盾`
              : "";
          ctx.fillStyle = isCharging ? "#fca5a5" : "#94a3b8";
          ctx.font = "9.5px 'Microsoft YaHei', sans-serif";
          ctx.fillText(valStr, cx, cy + 17);

          // 三阶段进度条
          const barColor =
            e.phase === "windup"
              ? isCharging
                ? "#f97316"
                : "#fbbf24"
              : e.phase === "active"
                ? "#ef4444"
                : "#64748b";
          this._drawBar(cx - 46, cy + 25, 92, 7, e.progress, barColor, "#0a101c");
        }

        // 血条与护盾
        this._drawBar(cx - 48, cy + 56, 96, 9, e.hp / Math.max(1, e.maxHp), "#ef4444", "#2a1218");
        ctx.fillStyle = "#f1f5f9";
        ctx.font = "bold 10px monospace";
        ctx.fillText(`${e.hp}/${e.maxHp}${e.shield > 0 ? ` 🛡${e.shield}` : ""}`, cx, cy + 78);

        // 状态徽章（蓄力角标存在时再上移避免重叠）
        if (e.alive && e.statuses && e.statuses.length) {
          this._drawStatusRow(cx, cy - h / 2 - (isCharging ? 32 : 14), e.statuses);
        }

        ctx.restore();
      });
    }

    _drawBar(x, y, w, h, ratio, fill, bg) {
      const ctx = this.ctx;
      const pct = Math.max(0, Math.min(1, ratio || 0));
      ctx.fillStyle = bg;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, Math.round(w * pct), h);
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, w, h);
    }

    _drawStatusRow(cx, cy, statuses) {
      const ctx = this.ctx;
      const shown = statuses.slice(0, 3);
      const totalW = shown.length * 42;
      let sx = cx - totalW / 2 + 21;
      for (const st of shown) {
        ctx.fillStyle = st.color;
        ctx.fillRect(sx - 19, cy - 7, 38, 13);
        ctx.fillStyle = "#060b14";
        ctx.font = "bold 9px 'Microsoft YaHei', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${st.short}${st.remaining.toFixed(0)}`, sx, cy + 2.5);
        sx += 42;
      }
    }

    _drawEffects() {
      const ctx = this.ctx;
      for (const ef of this.effects) {
        const t = 1 - ef.life / ef.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, ef.life / ef.maxLife);
        ctx.strokeStyle = ef.color;
        ctx.fillStyle = ef.color;

        if (ef.style === "burst") {
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(ef.x1, ef.y1, 14 + t * 38, 0, Math.PI * 2);
          ctx.stroke();
        } else if (ef.style === "lob") {
          const mx = (ef.x1 + ef.x2) / 2;
          const my = Math.min(ef.y1, ef.y2) - 70;
          ctx.lineWidth = 2.5;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.quadraticCurveTo(mx, my, ef.x2, ef.y2);
          ctx.stroke();
          ctx.setLineDash([]);
          const px = (1 - t) * (1 - t) * ef.x1 + 2 * (1 - t) * t * mx + t * t * ef.x2;
          const py = (1 - t) * (1 - t) * ef.y1 + 2 * (1 - t) * t * my + t * t * ef.y2;
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fill();
        } else if (ef.style === "arc") {
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          for (let i = 1; i <= 4; i++) {
            const p = i / 5;
            const jx = ef.x1 + (ef.x2 - ef.x1) * p;
            const jy = ef.y1 + (ef.y2 - ef.y1) * p + (i % 2 === 0 ? -12 : 12);
            ctx.lineTo(jx, jy);
          }
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
        } else if (ef.style === "bolt") {
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ef.x2, ef.y2, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // slash / heavy
          ctx.lineWidth = ef.style === "heavy" ? 5 : 3;
          ctx.beginPath();
          ctx.moveTo(ef.x1, ef.y1);
          ctx.lineTo(ef.x2, ef.y2);
          ctx.stroke();
        }

        ctx.restore();
      }
    }
  }

  return { BattleCanvas };
});
