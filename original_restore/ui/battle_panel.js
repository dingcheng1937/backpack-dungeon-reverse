/* ============================================================
 * original_restore/ui/battle_panel.js —— 多敌战斗舞台、战中消耗品快捷栏与单场数据总览
 * ============================================================ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.OriginalUI = root.OriginalUI || {};
  root.OriginalUI.BattlePanel = api.BattlePanel;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const STATUS_META = (root.DamageKit && root.DamageKit.STATUS_META) || {};

  function cleanText(raw) {
    return String(raw || "")
      .replace(/[#\$%!]\[\s*([^\]]+)\s*\]/g, "[$1]")
      .replace(/[#\$%!]\{([^}]+)\}/g, "$1")
      .replace(/\n/g, " ");
  }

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

  function renderBattleArena(mountEl, state, assetManifest, callbacks) {
    const cb = typeof callbacks === "function" ? { onSelectEnemy: callbacks } : (callbacks || {});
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
        const skPct = Math.max(0, Math.min(100, Math.round((e.skillProgress || 0) * 100)));
        const imgSrc = (assetManifest.monsters && (assetManifest.monsters[e.image] || assetManifest.monsters[e.name])) || "";
        const isTarget = e.alive && e.uid === b.selectedEnemyUid;
        const affixHtml = (e.affixes || [])
          .map((a) => `<span title="${cleanText(a.description)}">${a.name}</span>`)
          .join(" · ");
        const nextSkillHtml = e.nextSkill
          ? `<div class="skill-intent" title="${cleanText(e.nextSkill.description)}">
               <div class="hint" style="color:#d8b4fe">🔮 蓄力：${e.nextSkill.name} (${e.skillPoints}/${e.nextSkill.cost})</div>
               <div class="bar-track" style="height:6px"><div class="bar-fill bar-skill" style="width:${skPct}%"></div></div>
             </div>`
          : "";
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
            ${nextSkillHtml}
            <div class="status-row">${renderStatusesHtml(e.statuses)}</div>
            ${affixHtml ? `<div class="hint" style="margin-top:4px">词条：${affixHtml}</div>` : ""}
          </div>
        `;
      })
      .join("");

    // 战中可用消耗品快捷栏（支持耐力药水 / 苔药 / 血瓶等战中即时服用）
    const usable = state.usableBattleConsumables || [];
    const potionBarHtml = b.state === "running" || b.state === "paused"
      ? `<div class="battle-potions">
           <div class="hint" style="margin-bottom:4px">🧪 战中可用消耗品（点击立即服用）：</div>
           <div class="tray-grid" style="min-height:36px">
             ${usable.length
               ? usable.map((u) => {
                   const src = assetManifest.items && assetManifest.items[u.id];
                   return `<button class="mini-btn ok btn-battle-potion" data-src="${u.source}" data-uid="${u.uid}" title="${cleanText(u.def.effectDescription || u.def.description)}">
                     ${src ? `<img src="${src}" style="width:16px;height:16px;vertical-align:middle;margin-right:4px">` : ""}服用 ${u.def.name}
                   </button>`;
                 }).join("")
               : `<span class="hint">当前储物格无战斗可用药水（可在商店消耗品区购买耐力药水/苔药/血瓶）</span>`}
           </div>
         </div>`
      : "";

    mountEl.innerHTML = `
      <div class="battle-arena">
        <div class="unit-card">
          ${charImg ? `<img class="unit-portrait" src="${charImg}" alt="${ch.name || "玩家"}">` : `<div class="unit-portrait" style="display:flex;align-items:center;justify-content:center;font-size:24px">🛡</div>`}
          <div style="text-align:center;font-weight:700">${ch.name || "玩家"}</div>
          <div class="hint">HP ${b.player.hp}/${b.player.maxHp}</div>
          <div class="bar-track"><div class="bar-fill bar-hp" style="width:${pHpPct}%"></div></div>
          <div class="hint">耐力 ${b.player.stamina}/${b.player.maxStamina}</div>
          <div class="bar-track"><div class="bar-fill bar-stamina" style="width:${pStPct}%"></div></div>
          <div class="hint" style="margin-top:4px">球速 ${b.ball.speed} 边/s (限${b.ball.minLoopTime}s/圈)</div>
          <div class="hint">第 ${b.ball.loopCount} 圈 · 用时 ${b.time}s</div>
          <div class="status-row">${renderStatusesHtml(b.player.statuses)}</div>
        </div>
        <div>
          <div class="hint" style="margin-bottom:4px">点击任意存活敌人可切换优先锁敌目标：</div>
          <div class="enemies-row">${enemiesHtml}</div>
          ${potionBarHtml}
        </div>
      </div>
    `;

    mountEl.querySelectorAll("[data-enemy-uid]").forEach((card) => {
      card.addEventListener("click", () => {
        if (cb.onSelectEnemy) cb.onSelectEnemy(card.dataset.enemyUid);
      });
    });
    mountEl.querySelectorAll(".btn-battle-potion").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (cb.onUseBattleConsumable) cb.onUseBattleConsumable(btn.dataset.src, btn.dataset.uid);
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
