/* ============================================================
 * original_restore/ui/battle_panel.js —— 多敌战斗舞台与单场数据总览渲染器
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalUI = root.OriginalUI || {};
  root.OriginalUI.BattlePanel = api.BattlePanel;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const STATUS_META = (root.DamageKit && root.DamageKit.STATUS_META) || {};

  function renderStatusesHtml(statusesObj) {
    const entries = Object.entries(statusesObj || {}).filter(([, v]) => v > 0);
    if (!entries.length) return `<span class="hint">无状态</span>`;
    return entries
      .map(([k, v]) => {
        const m = STATUS_META[k] || { name: k, color: "#cbd5e1" };
        return `<span class="status-pill" style="color:${m.color}">${m.name} ${v}</span>`;
      })
      .join("");
  }

  function renderBattleArena(mountEl, state, assetManifest, onSelectEnemy) {
    const b = state.battle;
    if (!b) {
      mountEl.innerHTML = "";
      return;
    }
    const ch = state.character || {};
    const charImg = assetManifest.characters && assetManifest.characters[ch.id] && assetManifest.characters[ch.id].avatar;
    const pHpPct = Math.max(0, Math.min(100, Math.round((b.player.hp / Math.max(1, b.player.maxHp)) * 100)));
    const pStPct = Math.max(0, Math.min(100, Math.round((b.player.stamina / Math.max(1, b.player.maxStamina)) * 100)));

    const enemiesHtml = b.enemies
      .map((e) => {
        const hpPct = Math.max(0, Math.min(100, Math.round((e.hp / Math.max(1, e.maxHp)) * 100)));
        const atkPct = Math.max(0, Math.min(100, Math.round((e.attackProgress || 0) * 100)));
        const imgSrc = (assetManifest.monsters && (assetManifest.monsters[e.image] || assetManifest.monsters[e.name])) || "";
        const isTarget = e.alive && e.uid === b.selectedEnemyUid;
        const affixHint = (e.affixes || []).map((a) => a.name).join(" · ");
        return `
          <div class="unit-card ${isTarget ? "targeted" : ""} ${!e.alive ? "dead" : ""}" data-enemy-uid="${e.uid}" style="cursor:${e.alive ? "pointer" : "default"}">
            ${imgSrc ? `<img class="unit-portrait" src="${imgSrc}" alt="${e.name}">` : `<div class="unit-portrait" style="display:flex;align-items:center;justify-content:center;font-size:24px">👾</div>`}
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>${isTarget ? "🎯 " : ""}${e.name}</strong>
              <span class="hint">攻${e.damage}${e.dodge ? `/闪${e.dodge}%` : ""}</span>
            </div>
            <div class="hint">HP ${e.hp}/${e.maxHp}</div>
            <div class="bar-track"><div class="bar-fill bar-hp" style="width:${hpPct}%"></div></div>
            <div class="hint">攻速条 (${e.cooldown}s)</div>
            <div class="bar-track"><div class="bar-fill bar-atk" style="width:${atkPct}%"></div></div>
            <div class="status-row">${renderStatusesHtml(e.statuses)}</div>
            ${affixHint ? `<div class="hint" style="margin-top:4px">词条：${affixHint}</div>` : ""}
          </div>
        `;
      })
      .join("");

    mountEl.innerHTML = `
      <div class="battle-arena">
        <div class="unit-card">
          ${charImg ? `<img class="unit-portrait" src="${charImg}" alt="${ch.name || "玩家"}">` : `<div class="unit-portrait" style="display:flex;align-items:center;justify-content:center;font-size:24px">🛡</div>`}
          <div style="text-align:center;font-weight:700">${ch.name || "玩家"}</div>
          <div class="hint">HP ${b.player.hp}/${b.player.maxHp}</div>
          <div class="bar-track"><div class="bar-fill bar-hp" style="width:${pHpPct}%"></div></div>
          <div class="hint">耐力 ${b.player.stamina}/${b.player.maxStamina}</div>
          <div class="bar-track"><div class="bar-fill bar-stamina" style="width:${pStPct}%"></div></div>
          <div class="hint" style="margin-top:4px">球速 ${b.ball.speed} 边/s · 第 ${b.ball.loopCount} 圈 · 用时 ${b.time}s</div>
          <div class="status-row">${renderStatusesHtml(b.player.statuses)}</div>
        </div>
        <div>
          <div class="hint" style="margin-bottom:4px">点击任意存活敌人可切换优先锁敌目标：</div>
          <div class="enemies-row">${enemiesHtml}</div>
        </div>
      </div>
    `;

    mountEl.querySelectorAll("[data-enemy-uid]").forEach((card) => {
      card.addEventListener("click", () => {
        if (onSelectEnemy) onSelectEnemy(card.dataset.enemyUid);
      });
    });
  }

  function renderDataOverview(mountEl, battleSnap) {
    if (!battleSnap || !battleSnap.overview || !battleSnap.overview.length) {
      mountEl.innerHTML = "";
      return;
    }
    const rows = battleSnap.overview
      .map(
        (r) => `<tr>
          <td>${r.name}</td>
          <td>${r.triggers}</td>
          <td>${r.damage}</td>
          <td>${r.armor}</td>
          <td>${r.heal}</td>
          <td>${r.crits}</td>
        </tr>`
      )
      .join("");
    mountEl.innerHTML = `
      <table class="overview-table">
        <thead>
          <tr><th>物品来源</th><th>触发</th><th>伤害</th><th>护甲</th><th>治疗</th><th>暴击</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  return {
    BattlePanel: {
      renderBattleArena,
      renderDataOverview,
    },
  };
});
