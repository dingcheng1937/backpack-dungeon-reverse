/* ============================================================
 * extraction_mvp/ui/battle_panel.js —— 实时球道多敌战斗舞台（含战中用药与应急撤离）
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionUI = root.ExtractionUI || {};
  root.ExtractionUI.BattlePanel = api.BattlePanel;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const STATUS_META = (root.DamageKit && root.DamageKit.STATUS_META) || {};

  function statusPillsHtml(statuses) {
    const out = [];
    for (const [k, v] of Object.entries(statuses || {})) {
      if (!v || v <= 0) continue;
      const meta = STATUS_META[k] || { name: k, color: "#94a3b8" };
      out.push(`<span class="status-pill" style="border-color:${meta.color};color:${meta.color}">${meta.name} ${v}</span>`);
    }
    return out.join("");
  }

  class BattlePanel {
    constructor(opts) {
      this.controller = opts.controller;
      this.assetManifest = opts.assetManifest || { monsters: {} };
      this.els = opts.els;
      this.onSound = opts.onSound || function () {};
      this.onToast = opts.onToast || function () {};
      this.onChange = opts.onChange || function () {};
      this.logs = [];
    }

    pushLog(text, kind) {
      this.logs.unshift({ text, kind: kind || "info" });
      if (this.logs.length > 45) this.logs.length = 45;
    }

    clearLogs() {
      this.logs = [];
    }

    render(state) {
      const b = state.battle;
      if (!b) return;

      this.els.battleTitle.textContent = `⚔ ${b.zoneName} · 深度 ${b.depth} · ${b.isBoss ? "[BOSS] " : ""}${b.encounterName}（${b.time}s）`;
      this.els.btnBattlePause.textContent = b.state === "paused" ? "▶ 继续" : "⏸ 暂停";

      const finished = b.state === "victory" || b.state === "defeat";
      this.els.btnSettleBattle.classList.toggle("hidden", !finished);
      this.els.btnSettleBattle.textContent = b.state === "victory" ? "🎉 战斗胜利 · 领取战利品 →" : "💀 战斗失联 · 查看结算 →";
      this.els.btnEmergencyRetreat.disabled = finished;
      const keepPct = Math.round((state.bonuses.retreatKeepRatio || 0.6) * 100);
      this.els.btnEmergencyRetreat.title = `紧急脱战：保住已装武器与基地进度，保留 ${keepPct}% 未装行囊，承受轻度逃生擦伤`;

      // 玩家状态条
      const p = b.player;
      const hpPct = Math.max(0, Math.min(100, (p.hp / Math.max(1, p.maxHp)) * 100));
      this.els.playerBattleBar.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:700">
          <span>探索者 HP ${p.hp} / ${p.maxHp}</span>
          <span>耐力 ${p.stamina} / ${p.maxStamina} · 球速 ${b.ball.speed} 边/秒 · 已跑 ${b.ball.loopCount} 圈</span>
        </div>
        <div class="bar-track"><div class="bar-fill player-hp" style="width:${hpPct}%"></div></div>
        <div class="status-row">${statusPillsHtml(p.statuses) || '<span class="hint">暂无战斗状态</span>'}</div>
      `;

      // 战中消耗品快捷栏（画布内 + 随身储物格）
      const potions = [];
      for (const it of this.controller.board.containers.items) {
        const def = this.controller.itemsById[it.id];
        if (def && def.type === "consumable" && !b.consumedUids.includes(it.uid)) {
          potions.push({ uid: it.uid, def, from: "背包" });
        }
      }
      for (const it of this.controller.board.containers.storage) {
        const def = this.controller.itemsById[it.id];
        if (def && def.type === "consumable") {
          potions.push({ uid: it.uid, def, from: "储物" });
        }
      }
      if (!potions.length) {
        this.els.battlePotionBar.innerHTML = `<span class="hint">🧪 战中快捷药水栏：当前无可用消耗品（探索搜集草药+泉水合成生命药水后可在此一键服用）</span>`;
      } else {
        this.els.battlePotionBar.innerHTML = `<span style="font-weight:700;margin-right:4px">🧪 战中快捷服用：</span>` + potions.map((pt) =>
          `<button class="good mini-btn" data-use-potion="${pt.uid}" ${finished ? "disabled" : ""}>${pt.def.name} (${pt.from})</button>`
        ).join("");
        this.els.battlePotionBar.querySelectorAll("[data-use-potion]").forEach((btn) => {
          btn.onclick = () => {
            const res = this.controller.useBattleConsumable(btn.dataset.usePotion);
            if (!res.ok) { this.onToast(res.reason, "warn"); this.onSound("error"); }
            else {
              this.onSound("heal");
              this.pushLog(`服用【${res.name || "消耗品"}】生效！`, "win");
              this.onChange();
            }
          };
        });
      }

      // 敌方卡片
      this.els.enemyGrid.innerHTML = b.enemies.map((e) => {
        const eHpPct = Math.max(0, Math.min(100, (e.hp / Math.max(1, e.maxHp)) * 100));
        const imgUrl = this.assetManifest.monsters && this.assetManifest.monsters[e.image || e.name];
        const nextSkillHtml = e.nextSkill
          ? `<div class="hint" style="color:#d8b4fe;margin-top:3px">⚡ 下个技能：<b>${e.nextSkill.name}</b>（${e.skillPoints}/${e.nextSkill.cost} 蓄力）</div>`
          : "";
        return `
          <div class="enemy-card ${e.uid === b.selectedEnemyUid ? "selected" : ""} ${!e.alive ? "dead" : ""}" data-enemy-uid="${e.uid}">
            <div class="enemy-head">
              ${imgUrl ? `<img class="enemy-img" src="${imgUrl}" alt="${e.name}" onerror="this.style.display='none'">` : `<div class="enemy-img" style="display:flex;align-items:center;justify-content:center">👾</div>`}
              <div style="flex:1">
                <div style="font-weight:700">${e.name} ${!e.alive ? "(已击败)" : ""}</div>
                <div class="hint">HP ${e.hp}/${e.maxHp} · 攻 ${e.damage} · 闪 ${e.dodge}%</div>
              </div>
            </div>
            <div class="bar-track"><div class="bar-fill hp" style="width:${eHpPct}%"></div></div>
            <div class="bar-track" style="height:5px"><div class="bar-fill atk" style="width:${Math.round(e.attackProgress * 100)}%"></div></div>
            ${nextSkillHtml}
            <div class="status-row">${statusPillsHtml(e.statuses)}</div>
          </div>
        `;
      }).join("");

      this.els.enemyGrid.querySelectorAll("[data-enemy-uid]").forEach((el) => {
        el.onclick = () => {
          if (this.controller.activeBattle) {
            this.controller.activeBattle.selectEnemy(el.dataset.enemyUid);
            this.onChange();
          }
        };
      });

      this.els.battleLogBox.innerHTML = this.logs.slice(0, 24).map((l) =>
        `<div class="log-line ${l.kind}">${l.text}</div>`
      ).join("") || `<div class="hint">战斗已开始，观察光球撞击外圈 ◉ 触发孔自动出击！</div>`;
    }
  }

  return { BattlePanel };
});
