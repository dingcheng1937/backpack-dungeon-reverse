/* ============================================================
 * mvp_prototype/core/combat.js —— 双手拖拽读条 + 三阶段半自动对位战斗内核（零 DOM）
 *
 * 核心升级：
 *   1. 双手槽位（left / right）：每只手独立维护三阶段状态机
 *        idle → windup (抬手读条) → active (执行结算) → recovery (后摇收招) → idle/续攻
 *      - 常驻武器/防身盾拖入手槽后自动循环三阶段，维持半自动对位策略节奏
 *      - 主动技能 / 非瞬发战术品与补给拖入某手后单次执行，结束后恢复原常驻装备
 *   2. 消除延迟感：
 *      - 输入缓冲（bufferedAction）：后摇/执行期拖入或点按技能自动写入缓冲，收招完成瞬间起手
 *      - 瞬发应急消耗品（instant: true）：绕过手槽与后摇阻塞，满足条件立刻生效
 *      - 不可用时统一返回明确中文 code/reason（冷却/能量/次数耗尽/装备损坏/目标状态不符）
 *   3. 读条打断与取消结算：
 *      - 敌方干扰技命中未格挡玩家时可打断正在抬手的手槽（进度清零 + 顿挫后摇 + 部分冷却）
 *      - 玩家主动取消或拖拽覆盖抬手时无惩罚清零并退还消耗
 *   4. 战术暂停 (0x) 与慢放 (0.35x)：冻结或放慢时间推进，期间仍可切目标/拖入手槽/瞬发应急
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      createDefaultHooks: require("./rules_hooks.js").createDefaultHooks,
    };
  } else {
    deps = {
      createDefaultHooks: root.MvpCore.createDefaultHooks,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpCore = root.MvpCore || {};
  root.MvpCore.CombatSession = api.CombatSession;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { createDefaultHooks } = deps;

  function roundInt(val) {
    return Math.max(0, Math.round(val + 1e-9));
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  class CombatSession {
    constructor(opts) {
      this.config = opts.config;
      this.itemsById = opts.itemsById;
      this.skillsList = opts.skillsList;
      this.skillsById = opts.skillsById;
      this.enemiesById = opts.enemiesById;
      this.backpack = opts.backpack;
      this.bus = opts.bus;
      this.rng = opts.rng;
      this.hooks = opts.hooks || createDefaultHooks();
      this.metaBonuses = opts.metaBonuses || {};

      this.encounter = opts.encounter;
      this.wave = opts.wave || 1;
      this.scaleHp = opts.scaleHp || 1;
      this.scaleDmg = opts.scaleDmg || 1;

      this.elapsed = 0;
      this.finished = false;
      this.outcome = null; // "victory" | "defeat"

      // 节拍控制（支持 0x 暂停 / 0.35x 慢放 / 1x / 1.5x + 可打断蓄力自动慢放）
      this.paused = false;
      this.timeScale = 1.0;
      this.speedModeId = (this.config.combatPacing && this.config.combatPacing.defaultSpeedId) || "normal";
      this.autoSlowEnabled =
        opts.autoSlowEnabled != null
          ? Boolean(opts.autoSlowEnabled)
          : Boolean(this.config.combatPacing && this.config.combatPacing.autoSlowOnInterruptible);
      this.autoSlowActive = false;
      this._speedBeforeAutoSlow = null;
      this._autoSlowSuppressedUntilClear = false;

      const pCfg = this.config.player;

      // 详细数值验证遥测指标
      this.metrics = {
        totalDamageDealt: 0,
        totalDamageTaken: 0,
        totalShieldBroken: 0,
        attacksMade: 0,
        fallbackAttacks: 0,
        skillsCast: 0,
        consumablesUsed: 0,
        instantUses: 0,
        bufferedTriggers: 0,
        interrupts: 0,
        playerWindupsInterrupted: 0,
        playerWindupsCancelled: 0,
        weaponsBroken: 0,
        durabilitySpent: 0,
        chargesSpent: 0,
        lastHandTimings: {
          left: null,
          right: null,
        },
      };

      // 玩家战斗实体（聚焦 HP / 护盾 / 能量 / 状态）
      this.player = {
        name: pCfg.name,
        hp: opts.playerHp != null ? opts.playerHp : pCfg.maxHp,
        maxHp: opts.playerMaxHp != null ? opts.playerMaxHp : pCfg.maxHp,
        shield: 0,
        armor: pCfg.baseArmor || 0,
        energy: pCfg.startEnergy != null ? pCfg.startEnergy : 2.0,
        maxEnergy: pCfg.maxEnergy || 4,
        statuses: {},
      };

      // 技能冷却与单场次数记录
      this.skillCooldowns = {};
      this.skillUsesLeft = {};
      for (const s of this.skillsList) {
        this.skillCooldowns[s.id] = 0;
        this.skillUsesLeft[s.id] = s.maxUses != null ? s.maxUses : null;
      }

      // 背包联动与防御开局护盾
      this.synergy = this.backpack.computeSynergies();
      this._applyStartOfBattleDefenses();

      // 敌方站阵初始化（全部显式三阶段状态机）
      this.enemies = this._spawnEnemies(this.encounter.enemies);
      this.selectedTargetUid = this.enemies.length ? this.enemies[0].uid : null;

      // 左右手双槽位初始化
      this.hands = {
        left: this._createHandSlot("left"),
        right: this._createHandSlot("right"),
      };
      this._initStarterHands(opts.initialHands || null);

      this.bus.emit("battle_start", {
        wave: this.wave,
        encounterName: this.encounter.name,
        enemies: this.enemies.map((e) => ({ uid: e.uid, name: e.name, maxHp: e.maxHp })),
        hands: {
          left: this.hands.left.slottedWeaponUid,
          right: this.hands.right.slottedWeaponUid,
        },
      });
    }

    _createHandSlot(side) {
      return {
        side,
        phase: "idle", // "idle" | "windup" | "active" | "recovery"
        phaseTimer: 0,
        phaseDuration: 0,
        slottedWeaponUid: null, // 常驻背包装备 uid 或 "__fallback__"
        activeAction: null,
        bufferedAction: null,
        lastNote: "",
      };
    }

    _applyStartOfBattleDefenses() {
      const defenses = this.backpack.getActiveDefenses();
      for (const d of defenses) {
        const def = this.itemsById[d.itemId];
        if (!def || !def.defense) continue;
        const syn = this.synergy.byTargetUid[d.uid] || {};
        const startShield = (def.defense.shieldOnStart || 0) + (syn.shieldBonus || 0);
        if (startShield > 0) {
          this.player.shield += startShield;
          this.bus.emit("shield_gain", {
            side: "player",
            amount: startShield,
            source: def.name,
            note: syn.shieldBonus ? `含邻接护垫 +${syn.shieldBonus}` : "",
          });
        }
      }
    }

    _initStarterHands(initialHands) {
      const assigned = new Set();
      const trySlot = (side, uid) => {
        if (!uid || assigned.has(uid)) return false;
        const inst = this.backpack.getByUid(uid);
        if (!inst || inst.broken) return false;
        const def = this.itemsById[inst.itemId];
        if (!def || !def.autoRepeatInHand) return false;
        this.hands[side].slottedWeaponUid = uid;
        assigned.add(uid);
        this._beginSlottedWeaponCycle(this.hands[side]);
        return true;
      };

      let leftOk = initialHands && trySlot("left", initialHands.left);
      let rightOk = initialHands && trySlot("right", initialHands.right);

      // 若玩家未在整备预装，则自动将首把武器装入左手，首面盾或第二把武器装入右手
      if (!leftOk) {
        const atk = this.backpack.getOrderedAttackWeapons().find((w) => !w.broken && !assigned.has(w.uid));
        if (atk) leftOk = trySlot("left", atk.uid);
      }
      if (!rightOk) {
        const defItem = this.backpack.getActiveDefenses().find((d) => !assigned.has(d.uid));
        if (defItem) rightOk = trySlot("right", defItem.uid);
        else {
          const atk2 = this.backpack.getOrderedAttackWeapons().find((w) => !w.broken && !assigned.has(w.uid));
          if (atk2) rightOk = trySlot("right", atk2.uid);
        }
      }

      // 若两手皆无装备，左手启用空手搏击兜底，避免软锁
      if (!leftOk && !rightOk) {
        this.hands.left.slottedWeaponUid = "__fallback__";
        this._beginSlottedWeaponCycle(this.hands.left);
      }
    }

    _spawnEnemies(enemyIds) {
      return enemyIds.map((id, idx) => {
        const tpl = this.enemiesById[id];
        if (!tpl) throw new Error(`未知敌人模板: ${id}`);
        const maxHp = Math.max(1, Math.round(tpl.maxHp * this.scaleHp));
        const intents = tpl.intents.map((it) => {
          const copy = Object.assign({}, it);
          if (copy.damage != null) copy.damage = Math.max(1, Math.round(copy.damage * this.scaleDmg));
          if (copy.shield != null) copy.shield = Math.max(1, Math.round(copy.shield * this.scaleHp));
          copy.timing = Object.assign({ windup: 1.8, active: 0.25, recovery: 1.35 }, it.timing || {});
          return copy;
        });
        const firstIdle = (tpl.idleGap || 0.5) + idx * 0.45;
        return {
          uid: `enemy_${idx + 1}_${id}`,
          slotIndex: idx,
          templateId: id,
          name: tpl.name,
          short: tpl.short || tpl.name,
          color: tpl.color,
          accent: tpl.accent,
          hp: maxHp,
          maxHp,
          shield: 0,
          armor: tpl.armor || 0,
          idleGap: tpl.idleGap || 0.55,
          intents,
          intentIndex: 0,
          phase: "idle", // "idle" | "windup" | "active" | "recovery"
          phaseTimer: 0,
          phaseDuration: firstIdle,
          currentIntent: intents[0],
          intentExecuted: false,
          alive: true,
          statuses: {},
          weaknessTags: tpl.weaknessTags || [],
        };
      });
    }

    // ==================== 节奏控制（暂停 / 慢放 / 倍速 / 蓄力自动慢放） ====================
    setSpeedMode(modeId) {
      const modes = (this.config.combatPacing && this.config.combatPacing.speedModes) || [];
      const found = modes.find((m) => m.id === modeId);
      if (!found) return { ok: false, reason: "未知倍速档位" };
      const slowScale = (this.config.combatPacing && this.config.combatPacing.autoSlowScale) || 0.35;
      // 若玩家在蓄力窗口期间手动切回 1x/1.5x，本窗口尊重玩家不再强行拉回慢放
      if (this.getInterruptibleEnemies().length > 0 && found.scale > slowScale + 0.01) {
        this._autoSlowSuppressedUntilClear = true;
      } else if (found.scale <= slowScale + 0.01 && found.scale > 0) {
        this._autoSlowSuppressedUntilClear = false;
      }
      this.autoSlowActive = false;
      this._speedBeforeAutoSlow = null;
      this.speedModeId = found.id;
      this.timeScale = found.scale;
      this.paused = found.scale <= 0;
      this.bus.emit("pacing_changed", { modeId: found.id, scale: found.scale, paused: this.paused });
      return { ok: true, modeId: found.id, scale: found.scale, paused: this.paused };
    }

    setTimeScale(scale) {
      const nextScale = Math.max(0, Number(scale) || 0);
      const slowScale = (this.config.combatPacing && this.config.combatPacing.autoSlowScale) || 0.35;
      if (this.getInterruptibleEnemies().length > 0 && nextScale > slowScale + 0.01) {
        this._autoSlowSuppressedUntilClear = true;
      }
      this.autoSlowActive = false;
      this._speedBeforeAutoSlow = null;
      this.timeScale = nextScale;
      this.paused = this.timeScale <= 0;
      const modes = (this.config.combatPacing && this.config.combatPacing.speedModes) || [];
      const match = modes.find((m) => Math.abs(m.scale - this.timeScale) < 0.02);
      this.speedModeId = match ? match.id : "custom";
      this.bus.emit("pacing_changed", { modeId: this.speedModeId, scale: this.timeScale, paused: this.paused });
      return { ok: true, scale: this.timeScale, paused: this.paused };
    }

    togglePause() {
      // 暂停/恢复不清除 autoSlowActive 与 _speedBeforeAutoSlow，确保恢复后打断完毕仍自动回到原倍速
      if (this.paused) {
        this.paused = false;
        if (this.timeScale <= 0) {
          this.timeScale = 1.0;
          this.speedModeId = "normal";
        }
        this._syncAutoSlow();
      } else {
        this.paused = true;
      }
      this.bus.emit("pacing_changed", {
        modeId: this.paused ? "pause" : this.speedModeId,
        scale: this.paused ? 0 : this.timeScale,
        paused: this.paused,
      });
      return { ok: true, paused: this.paused };
    }

    setAutoSlowEnabled(enabled) {
      this.autoSlowEnabled = Boolean(enabled);
      if (!this.autoSlowEnabled && this.autoSlowActive) {
        this._restoreFromAutoSlow();
      } else if (this.autoSlowEnabled) {
        this._syncAutoSlow();
      }
      return { ok: true, enabled: this.autoSlowEnabled };
    }

    getInterruptibleEnemies() {
      return this.enemies
        .filter((e) => e.alive && e.phase === "windup" && e.currentIntent && e.currentIntent.interruptible)
        .sort((a, b) => (a.phaseDuration - a.phaseTimer) - (b.phaseDuration - b.phaseTimer));
    }

    _syncAutoSlow() {
      if (this.finished || this.paused) return;
      const charging = this.getInterruptibleEnemies();
      const slowScale = (this.config.combatPacing && this.config.combatPacing.autoSlowScale) || 0.35;

      if (charging.length === 0) {
        this._autoSlowSuppressedUntilClear = false;
        if (this.autoSlowActive) this._restoreFromAutoSlow();
        return;
      }

      if (this.autoSlowEnabled && !this._autoSlowSuppressedUntilClear) {
        if (!this.autoSlowActive && this.timeScale > slowScale + 0.01) {
          this._speedBeforeAutoSlow = { modeId: this.speedModeId, scale: this.timeScale };
          this.autoSlowActive = true;
          this.timeScale = slowScale;
          this.speedModeId = "slow";
          this.bus.emit("auto_slow_changed", {
            active: true,
            scale: this.timeScale,
            enemyName: charging[0].name,
            label: charging[0].currentIntent.label,
          });
        }
      } else if (this.autoSlowActive) {
        this._restoreFromAutoSlow();
      }
    }

    _restoreFromAutoSlow() {
      if (!this.autoSlowActive) return;
      this.autoSlowActive = false;
      const prev = this._speedBeforeAutoSlow;
      this._speedBeforeAutoSlow = null;
      if (prev && !this.paused) {
        this.speedModeId = prev.modeId;
        this.timeScale = prev.scale;
      }
      this.bus.emit("auto_slow_changed", { active: false, scale: this.timeScale });
    }

    // 调试辅助：令当前锁定敌军（或首个带可打断意图的敌军）立即进入可打断蓄力
    forceEnemyInterruptibleCharge() {
      if (this.finished) return { ok: false, reason: "战斗已结束" };
      const selected = this.getSelectedTarget();
      const candidates = selected ? [selected, ...this.enemies.filter((e) => e.uid !== selected.uid)] : this.enemies;
      for (const e of candidates) {
        if (!e.alive) continue;
        const idx = e.intents.findIndex((it) => it.interruptible);
        if (idx === -1) continue;
        e.intentIndex = idx;
        e.currentIntent = e.intents[idx];
        e.intentExecuted = false;
        e.phase = "windup";
        e.phaseTimer = 0;
        e.phaseDuration = e.currentIntent.timing.windup;
        delete e.statuses.stun;
        this.bus.emit("enemy_windup", {
          enemyUid: e.uid,
          enemyName: e.name,
          label: e.currentIntent.label,
          damage: e.currentIntent.damage || 0,
          shield: e.currentIntent.shield || 0,
          duration: e.phaseDuration,
          interruptible: true,
        });
        this._syncAutoSlow();
        return { ok: true, enemyName: e.name, label: e.currentIntent.label };
      }
      return { ok: false, reason: "当前敌群没有配置可打断蓄力意图" };
    }

    // ==================== 三阶段耗时计算（融合邻接、状态与局外设施） ====================
    computeEffectiveTiming(baseTiming, itemUid) {
      const pacing = this.config.combatPacing || {};
      const minW = pacing.minWindupSec || 0.25;
      const minR = pacing.minRecoverySec || 0.20;
      const base = baseTiming || { windup: 1.2, active: 0.22, recovery: 0.9 };

      let windupReduce = this.metaBonuses.windupReducePct || 0;
      let recoveryReduce = this.metaBonuses.recoveryReducePct || 0;
      let recoveryIncrease = 0;

      if (itemUid) {
        const syn = this.synergy.byTargetUid[itemUid] || {};
        if (syn.windupReducePct) windupReduce += syn.windupReducePct;
        if (syn.recoveryReducePct) recoveryReduce += syn.recoveryReducePct;
      }

      for (const [id, st] of Object.entries(this.player.statuses)) {
        if (st.remaining <= 0) continue;
        const sDef = this.config.statuses[id];
        if (!sDef) continue;
        if (sDef.windupReducePct) windupReduce += sDef.windupReducePct;
        if (sDef.recoveryReducePct) recoveryReduce += sDef.recoveryReducePct;
        if (sDef.recoveryIncreasePct) recoveryIncrease += sDef.recoveryIncreasePct;
      }

      const windupMult = clamp(1 - windupReduce, 0.35, 1.8);
      const recoveryMult = clamp(1 - recoveryReduce + recoveryIncrease, 0.35, 1.8);

      return {
        windup: base.windup > 0 ? Math.max(minW, +(base.windup * windupMult).toFixed(2)) : 0,
        active: base.active || 0.22,
        recovery: base.recovery > 0 ? Math.max(minR, +(base.recovery * recoveryMult).toFixed(2)) : 0,
      };
    }

    getSelectedTarget() {
      const selectable = this.hooks.getSelectableTargets(this);
      if (!selectable.length) return null;
      let found = selectable.find((e) => e.uid === this.selectedTargetUid);
      if (!found) {
        found = selectable[0];
        this.selectedTargetUid = found.uid;
      }
      return found;
    }

    selectTarget(enemyUid) {
      if (this.finished) return { ok: false, reason: "战斗已结束" };
      const selectable = this.hooks.getSelectableTargets(this);
      const target = selectable.find((e) => e.uid === enemyUid);
      if (!target) return { ok: false, reason: "目标不可锁定或已倒下" };
      if (this.selectedTargetUid === target.uid) return { ok: true, target };
      this.selectedTargetUid = target.uid;
      this.bus.emit("target_selected", { uid: target.uid, name: target.name });
      return { ok: true, target };
    }

    // ==================== 行动可用性检查（给出精确中文拒绝原因） ====================
    validateAction(spec) {
      if (this.finished) return { ok: false, code: "BATTLE_FINISHED", reason: "战斗已结束" };
      if (!spec || !spec.kind) return { ok: false, code: "INVALID_SPEC", reason: "无效行动指令" };

      if (spec.kind === "fallback") {
        return { ok: true, code: "OK" };
      }

      if (spec.kind === "skill") {
        const skill = this.skillsById[spec.skillId];
        if (!skill) return { ok: false, code: "UNKNOWN_SKILL", reason: "未知技能" };
        const usesLeft = this.skillUsesLeft[skill.id];
        if (usesLeft != null && usesLeft <= 0) {
          return { ok: false, code: "NO_USES", reason: `【${skill.name}】本场次数已耗尽（0/${skill.maxUses}）` };
        }
        const cd = this.skillCooldowns[skill.id] || 0;
        if (cd > 0.01) {
          return { ok: false, code: "ON_COOLDOWN", reason: `【${skill.name}】冷却中（剩余 ${cd.toFixed(1)}s）` };
        }
        if (this.player.energy + 1e-6 < (skill.energyCost || 0)) {
          return {
            ok: false,
            code: "NO_ENERGY",
            reason: `能量不足（需要 ${skill.energyCost}，当前 ${this.player.energy.toFixed(1)}）`,
          };
        }
        if (skill.targetType === "enemy") {
          const target = this.getSelectedTarget();
          if (!target) return { ok: false, code: "NO_TARGET", reason: "没有可锁定的敌方目标" };
          if (skill.requiresCondition && skill.requiresCondition.targetStatusIn) {
            const okCond = skill.requiresCondition.targetStatusIn.some(
              (stId) => target.statuses[stId] && target.statuses[stId].remaining > 0
            );
            if (!okCond) {
              return {
                ok: false,
                code: "CONDITION_NOT_MET",
                reason: skill.requiresCondition.failReason || "目标不满足技能释放条件",
              };
            }
          }
        }
        return { ok: true, code: "OK", skill };
      }

      if (spec.kind === "item") {
        const inst = this.backpack.getByUid(spec.itemUid);
        if (!inst) return { ok: false, code: "ITEM_NOT_FOUND", reason: "背包中未找到该物品" };
        const def = this.itemsById[inst.itemId];
        if (!def) return { ok: false, code: "UNKNOWN_ITEM", reason: "未知物品定义" };
        if (!def.handUsable && !def.instant) {
          return { ok: false, code: "NOT_USABLE", reason: `【${def.name}】不是可装入手槽的战斗或补给物品` };
        }
        if (def.type === "weapon") {
          if (inst.broken) {
            return { ok: false, code: "BROKEN", reason: `【${def.name}】已损坏（耐久或次数归零），需先修补` };
          }
          return { ok: true, code: "OK", inst, def };
        }
        if (def.type === "consumable") {
          if (!def.usableInBattle) {
            return { ok: false, code: "NOT_IN_BATTLE", reason: `【${def.name}】无法在战斗中使用` };
          }
          if (inst.charges != null && inst.charges <= 0) {
            return { ok: false, code: "NO_CHARGES", reason: `【${def.name}】使用次数已耗尽` };
          }
          if (def.targetType === "weapon") {
            const needRepair = this.backpack.entries.some(
              (e) =>
                e.type === "weapon" &&
                (e.broken ||
                  (e.maxDurability != null && e.durability < e.maxDurability) ||
                  (e.maxCharges != null && e.charges < e.maxCharges))
            );
            if (!needRepair) {
              return { ok: false, code: "NO_REPAIR_TARGET", reason: "当前全部武器/护盾均完好，无需修补" };
            }
          }
          if (def.targetType === "enemy" && !this.getSelectedTarget()) {
            return { ok: false, code: "NO_TARGET", reason: "没有可投掷的敌方目标" };
          }
          return { ok: true, code: "OK", inst, def };
        }
        return { ok: false, code: "NOT_USABLE", reason: `【${def.name}】无法投入手槽` };
      }

      return { ok: false, code: "INVALID_SPEC", reason: "未知指令类型" };
    }

    // ==================== 双手槽位拖拽启动读条 / 缓冲 / 覆盖 ====================
    assignToHand(handSide, spec, opts) {
      const o = opts || {};
      const hand = this.hands[handSide];
      if (!hand) return { ok: false, code: "INVALID_HAND", reason: "无效手槽（仅支持 left / right）" };

      // 瞬发应急物品即使被拖到左右手槽，也立刻走瞬发无阻塞通道
      if (spec && spec.kind === "item") {
        const inst = this.backpack.getByUid(spec.itemUid);
        const def = inst ? this.itemsById[inst.itemId] : null;
        if (def && def.instant) {
          return this.triggerInstantConsumable(spec.itemUid);
        }
      }

      const check = this.validateAction(spec);
      if (!check.ok) return check;

      // 防止同一技能同时在两只手里重复读条
      if (spec.kind === "skill") {
        const other = this.hands[handSide === "left" ? "right" : "left"];
        if (
          (other.activeAction && other.activeAction.skillId === spec.skillId) ||
          (other.bufferedAction && other.bufferedAction.skillId === spec.skillId)
        ) {
          return { ok: false, code: "ALREADY_QUEUED", reason: `【${check.skill.name}】已在另一只手准备中` };
        }
      }

      // 同一物理装备拖入另一只手时，自动从原手卸下（避免双持复制同一把武器）
      if (spec.kind === "item" && check.def && check.def.type === "weapon") {
        const otherSide = handSide === "left" ? "right" : "left";
        const other = this.hands[otherSide];
        if (other.slottedWeaponUid === spec.itemUid) {
          other.slottedWeaponUid = null;
          if (other.phase === "windup" && other.activeAction && other.activeAction.itemUid === spec.itemUid) {
            this._cancelHandWindup(other, "moved_to_other_hand", true);
          }
        }
      }

      // 情况 A：手槽正处于 active 或 recovery → 写入输入缓冲，收招完成瞬间起手
      if (hand.phase === "active" || hand.phase === "recovery") {
        hand.bufferedAction = this._buildActionPayload(spec, check);
        if (spec.kind === "item" && check.def && check.def.autoRepeatInHand) {
          hand.slottedWeaponUid = spec.itemUid;
        } else if (spec.kind === "fallback") {
          hand.slottedWeaponUid = "__fallback__";
        }
        hand.lastNote = `已缓冲：${hand.bufferedAction.name}`;
        this.bus.emit("hand_buffered", {
          handSide,
          name: hand.bufferedAction.name,
          kind: hand.bufferedAction.kind,
          remainingRecovery: +(hand.phaseDuration - hand.phaseTimer).toFixed(2),
        });
        return {
          ok: true,
          buffered: true,
          handSide,
          actionName: hand.bufferedAction.name,
          note: `已加入${handSide === "left" ? "左手" : "右手"}输入缓冲，收招后立刻抬手`,
        };
      }

      // 情况 B：手槽正处于 windup
      if (hand.phase === "windup") {
        if (o.bufferOnly) {
          hand.bufferedAction = this._buildActionPayload(spec, check);
          hand.lastNote = `已缓冲：${hand.bufferedAction.name}`;
          this.bus.emit("hand_buffered", {
            handSide,
            name: hand.bufferedAction.name,
            kind: hand.bufferedAction.kind,
          });
          return {
            ok: true,
            buffered: true,
            handSide,
            actionName: hand.bufferedAction.name,
            note: `已加入${handSide === "left" ? "左手" : "右手"}缓冲队列`,
          };
        }
        // 显式拖拽替换：先取消当前抬手读条（退还能量），再立刻开启新读条
        this._cancelHandWindup(hand, "manual_override", true);
      }

      // 情况 C：手槽 idle → 立即启动抬手读条
      const action = this._buildActionPayload(spec, check);
      if (spec.kind === "item" && check.def && check.def.autoRepeatInHand) {
        hand.slottedWeaponUid = spec.itemUid;
      } else if (spec.kind === "fallback") {
        hand.slottedWeaponUid = "__fallback__";
      }
      this._startActionWindup(hand, action);
      return {
        ok: true,
        buffered: false,
        handSide,
        actionName: action.name,
        timing: action.effectiveTiming,
      };
    }

    // 快捷键 / 点击技能栏智能分派：
    // - 打断技在敌方蓄力窗口期支持自动切向蓄力目标，并直接中断自动普攻抬手零延迟起手（5步→1步）
    // - 非打断技或后摇期依然走空手优先 → 最短后摇输入缓冲
    queueSkillAuto(skillId) {
      const skill = this.skillsById[skillId];
      const smartEnabled =
        !this.config.combatPacing || this.config.combatPacing.smartInterruptOverride !== false;
      const isInterruptSkill = Boolean(skill && skill.effects && skill.effects.interrupt);
      const chargingEnemies = this.getInterruptibleEnemies();
      let autoSwitchedTarget = null;

      if (smartEnabled && isInterruptSkill && chargingEnemies.length > 0) {
        const current = this.getSelectedTarget();
        const currentCharging = current && chargingEnemies.some((e) => e.uid === current.uid);
        if (!currentCharging) {
          this.selectTarget(chargingEnemies[0].uid);
          autoSwitchedTarget = chargingEnemies[0];
          this.bus.emit("target_auto_switched", {
            uid: chargingEnemies[0].uid,
            name: chargingEnemies[0].name,
            reason: "智能打断自动锁定蓄力目标",
          });
        }
      }

      const check = this.validateAction({ kind: "skill", skillId });
      if (!check.ok) return check;

      const left = this.hands.left;
      const right = this.hands.right;

      if (left.phase === "idle") {
        const res = this.assignToHand("left", { kind: "skill", skillId });
        if (autoSwitchedTarget) res.autoSwitchedTarget = autoSwitchedTarget.name;
        return res;
      }
      if (right.phase === "idle") {
        const res = this.assignToHand("right", { kind: "skill", skillId });
        if (autoSwitchedTarget) res.autoSwitchedTarget = autoSwitchedTarget.name;
        return res;
      }

      // 智能打断优先：若存在正在自动武器/防身盾 windup 的手槽，直接中断普攻抬手零延迟起手打断技！
      if (smartEnabled && isInterruptSkill && chargingEnemies.length > 0) {
        const autoWindupHands = [left, right]
          .filter(
            (h) =>
              h.phase === "windup" &&
              h.activeAction &&
              (h.activeAction.kind === "weapon" || h.activeAction.kind === "defense" || h.activeAction.kind === "fallback")
          )
          .sort((a, b) => a.phaseTimer - b.phaseTimer);
        if (autoWindupHands.length) {
          const res = this.assignToHand(autoWindupHands[0].side, { kind: "skill", skillId }, { forceOverride: true });
          res.smartOverride = true;
          if (autoSwitchedTarget) res.autoSwitchedTarget = autoSwitchedTarget.name;
          return res;
        }
      }

      // 优先选择「距真正可起手总剩余时间」最短的手槽做输入缓冲（active 期需计入紧随其后的 recovery 时长）
      const remUntilFree = (h) => {
        const curRem = Math.max(0, h.phaseDuration - h.phaseTimer);
        if (h.phase === "active" && h.activeAction && h.activeAction.effectiveTiming) {
          return curRem + (h.activeAction.effectiveTiming.recovery || 0);
        }
        return curRem;
      };
      const recHands = [left, right]
        .filter((h) => h.phase === "recovery" || h.phase === "active")
        .sort((a, b) => remUntilFree(a) - remUntilFree(b));
      if (recHands.length) {
        const res = this.assignToHand(recHands[0].side, { kind: "skill", skillId });
        if (autoSwitchedTarget) res.autoSwitchedTarget = autoSwitchedTarget.name;
        return res;
      }

      // 若两手都在武器自动抬手读条中，写入缓冲队列
      const nonSkillHands = [left, right]
        .filter((h) => !h.activeAction || h.activeAction.kind !== "skill")
        .sort((a, b) => (a.phaseDuration - a.phaseTimer) - (b.phaseDuration - b.phaseTimer));
      if (nonSkillHands.length) {
        const res = this.assignToHand(nonSkillHands[0].side, { kind: "skill", skillId }, { bufferOnly: true });
        if (autoSwitchedTarget) res.autoSwitchedTarget = autoSwitchedTarget.name;
        return res;
      }

      return { ok: false, code: "HANDS_BUSY", reason: "双手均正在释放技能，可拖入覆盖或先取消单手读条" };
    }

    // 手动取消单手抬手或清空缓冲
    cancelHand(handSide, unslotWeapon) {
      const hand = this.hands[handSide];
      if (!hand) return { ok: false, reason: "无效手槽" };
      let changed = false;

      if (hand.bufferedAction) {
        const bName = hand.bufferedAction.name;
        hand.bufferedAction = null;
        hand.lastNote = `已清空缓冲：${bName}`;
        changed = true;
      }

      if (hand.phase === "windup") {
        this._cancelHandWindup(hand, "manual_cancel", false);
        changed = true;
      }

      if (unslotWeapon && hand.slottedWeaponUid) {
        hand.slottedWeaponUid = null;
        hand.lastNote = "已卸下手槽装备";
        changed = true;
      }

      if (!changed) return { ok: false, reason: "该手当前无可取消的读条或缓冲" };
      return { ok: true };
    }

    _buildActionPayload(spec, check) {
      if (spec.kind === "fallback") {
        const fb = this.config.fallbackAttack;
        return {
          kind: "fallback",
          refId: fb.id,
          itemUid: null,
          skillId: null,
          name: fb.name,
          icon: fb.icon,
          color: "#94a3b8",
          baseTiming: fb.timing,
          isOneShot: false,
          animStyle: "slash",
          def: fb,
        };
      }
      if (spec.kind === "skill") {
        const s = check.skill;
        return {
          kind: "skill",
          refId: s.id,
          itemUid: null,
          skillId: s.id,
          name: s.name,
          icon: s.icon,
          color: s.color,
          baseTiming: s.timing,
          isOneShot: true,
          animStyle: (s.effects && s.effects.animStyle) || "heavy",
          def: s,
        };
      }
      const def = check.def;
      const isDefense = def.type === "weapon" && def.role === "defense";
      const kind = def.type === "weapon" ? (isDefense ? "defense" : "weapon") : "consumable";
      return {
        kind,
        refId: def.id,
        itemUid: spec.itemUid,
        skillId: null,
        name: def.name,
        icon: def.icon,
        color: def.color,
        baseTiming: def.timing || { windup: 1.0, active: 0.22, recovery: 0.8 },
        isOneShot: !def.autoRepeatInHand,
        animStyle: (def.combat && def.combat.animStyle) || (def.effects && def.effects.animStyle) || "slash",
        def,
      };
    }

    _startActionWindup(hand, action) {
      // 技能起手时锁定能量消耗，防止双手并发透支
      let energySpent = 0;
      if (action.kind === "skill") {
        const cost = action.def.energyCost || 0;
        if (this.player.energy + 1e-6 < cost) {
          hand.phase = "idle";
          hand.activeAction = null;
          hand.lastNote = "缓冲起手失败：能量不足";
          return false;
        }
        this.player.energy = Math.max(0, this.player.energy - cost);
        energySpent = cost;
      }

      const effectiveTiming = this.computeEffectiveTiming(action.baseTiming, action.itemUid);
      action.effectiveTiming = effectiveTiming;
      action.energySpent = energySpent;
      action.executed = false;

      hand.activeAction = action;
      hand.phase = "windup";
      hand.phaseTimer = 0;
      hand.phaseDuration = effectiveTiming.windup;
      hand.lastNote = `抬手读条 ${effectiveTiming.windup.toFixed(2)}s`;

      this.metrics.lastHandTimings[hand.side] = {
        name: action.name,
        windup: effectiveTiming.windup,
        active: effectiveTiming.active,
        recovery: effectiveTiming.recovery,
      };

      this.bus.emit("hand_phase", {
        handSide: hand.side,
        phase: "windup",
        actionName: action.name,
        kind: action.kind,
        duration: effectiveTiming.windup,
      });
      return true;
    }

    _cancelHandWindup(hand, reason, skipCancelRecovery) {
      const act = hand.activeAction;
      if (!act) return;
      const cancelCfg = (this.config.combatPacing && this.config.combatPacing.manualCancel) || {};
      if (act.energySpent > 0 && cancelCfg.refundCost !== false) {
        this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + act.energySpent);
      }
      this.metrics.playerWindupsCancelled++;
      hand.activeAction = null;

      const rec = skipCancelRecovery ? 0 : cancelCfg.cancelRecovery || 0;
      if (rec > 0) {
        hand.phase = "recovery";
        hand.phaseTimer = 0;
        hand.phaseDuration = rec;
      } else {
        hand.phase = "idle";
        hand.phaseTimer = 0;
        hand.phaseDuration = 0;
      }
      hand.lastNote = `已取消【${act.name}】读条`;

      this.bus.emit("hand_cancelled", {
        handSide: hand.side,
        actionName: act.name,
        reason,
        energyRefunded: act.energySpent || 0,
      });
    }

    _interruptPlayerHand(hand, enemy) {
      const act = hand.activeAction;
      if (!act || hand.phase !== "windup") return false;

      const penalty = this.hooks.onWindupInterrupted({
        hand,
        action: act,
        enemy,
        battle: this,
      });

      const refund = (act.energySpent || 0) * (penalty.energyRefundRatio || 0);
      if (refund > 0) {
        this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + refund);
      }
      if (act.kind === "skill" && act.skillId) {
        const partialCd = +(act.def.cooldown * (penalty.skillCooldownRatio || 0.4)).toFixed(1);
        this.skillCooldowns[act.skillId] = Math.max(this.skillCooldowns[act.skillId] || 0, partialCd);
      }

      const progressPct = hand.phaseDuration > 0 ? Math.round((hand.phaseTimer / hand.phaseDuration) * 100) : 0;
      hand.activeAction = null;
      hand.phase = "recovery";
      hand.phaseTimer = 0;
      hand.phaseDuration = penalty.staggerRecovery || 0.75;
      hand.lastNote = `读条被打断（${progressPct}%回退）`;
      this.metrics.playerWindupsInterrupted++;

      this.bus.emit("hand_interrupted", {
        handSide: hand.side,
        actionName: act.name,
        enemyName: enemy ? enemy.name : "敌方",
        progressLostPct: progressPct,
        staggerRecovery: hand.phaseDuration,
        energyRefunded: +refund.toFixed(2),
      });
      return true;
    }

    _beginSlottedWeaponCycle(hand) {
      if (!hand.slottedWeaponUid) {
        hand.phase = "idle";
        hand.activeAction = null;
        return false;
      }
      if (hand.slottedWeaponUid === "__fallback__") {
        const action = this._buildActionPayload({ kind: "fallback" }, { ok: true });
        return this._startActionWindup(hand, action);
      }
      const inst = this.backpack.getByUid(hand.slottedWeaponUid);
      if (!inst || inst.broken) {
        // 装备损坏后自动寻找备用未占用武器，若全损坏则左手回退空手兜底
        hand.slottedWeaponUid = null;
        const otherUid = this.hands[hand.side === "left" ? "right" : "left"].slottedWeaponUid;
        const backup = this.backpack
          .getOrderedAttackWeapons()
          .find((w) => !w.broken && w.uid !== otherUid);
        if (backup) {
          hand.slottedWeaponUid = backup.uid;
          const def = this.itemsById[backup.itemId];
          this.bus.emit("weapon_switched", {
            handSide: hand.side,
            uid: backup.uid,
            name: def.name,
          });
          const action = this._buildActionPayload({ kind: "item", itemUid: backup.uid }, { ok: true, inst: backup, def });
          return this._startActionWindup(hand, action);
        }
        // 若另一手也无常驻输出，兜底空手
        if (!otherUid) {
          hand.slottedWeaponUid = "__fallback__";
          this.bus.emit("fallback_mode", {
            handSide: hand.side,
            name: this.config.fallbackAttack.name,
            reason: "所有武器耐久或次数已耗尽，自动切入空手搏击三阶段循环",
          });
          const action = this._buildActionPayload({ kind: "fallback" }, { ok: true });
          return this._startActionWindup(hand, action);
        }
        hand.phase = "idle";
        hand.activeAction = null;
        return false;
      }
      const def = this.itemsById[inst.itemId];
      const action = this._buildActionPayload({ kind: "item", itemUid: inst.uid }, { ok: true, inst, def });
      return this._startActionWindup(hand, action);
    }

    // ==================== 瞬发应急消耗品通道（无视双手后摇阻塞） ====================
    triggerInstantConsumable(itemUid) {
      const check = this.validateAction({ kind: "item", itemUid });
      if (!check.ok) return check;
      const { def } = check;
      if (!def.instant) {
        return {
          ok: false,
          code: "NOT_INSTANT",
          reason: `【${def.name}】需要读条，请拖拽至左手或右手槽位使用`,
        };
      }

      const res = this._resolveConsumableEffects(itemUid, def, null, true);
      if (!res.ok) return res;
      this.metrics.instantUses++;
      this._checkOutcome();
      return res;
    }

    // ==================== 主时间步 step(dt) ====================
    step(dt) {
      if (this.finished) return;
      if (this.paused || this.timeScale <= 0) return;
      const scaledDt = Math.max(0, dt) * this.timeScale;
      if (scaledDt <= 0) return;

      const maxSlice = 0.05;
      let rem = scaledDt;
      while (rem > 1e-9 && !this.finished) {
        const slice = Math.min(maxSlice, rem);
        this._tickSlice(slice);
        rem -= slice;
      }
    }

    _tickSlice(dt) {
      this.elapsed += dt;

      // 1) 玩家能量回复与技能冷却
      const pCfg = this.config.player;
      this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + (pCfg.energyPerSec || 0.24) * dt);
      for (const id of Object.keys(this.skillCooldowns)) {
        if (this.skillCooldowns[id] > 0) {
          this.skillCooldowns[id] = Math.max(0, this.skillCooldowns[id] - dt);
        }
      }

      // 2) 推进状态持续时间与 DOT（如流血）
      this._tickStatuses(this.player, "player", dt);
      for (const enemy of this.enemies) {
        if (enemy.alive) this._tickStatuses(enemy, enemy.uid, dt);
      }
      this._checkOutcome();
      if (this.finished) return;

      // 5) 推进左右双手三阶段状态机
      this._tickHand(this.hands.left, dt);
      if (!this.finished) this._tickHand(this.hands.right, dt);
      if (this.finished) return;

      // 6) 推进敌方三阶段状态机
      for (const enemy of this.enemies) {
        if (!enemy.alive || this.finished) continue;
        this._tickEnemy(enemy, dt);
      }

      this._checkOutcome();
      if (!this.finished) this._syncAutoSlow();
    }

    _tickHand(hand, dt) {
      if (this._isStunned(this.player)) return;

      if (hand.phase === "idle") {
        // 优先消费缓冲，其次重启常驻装备循环
        if (hand.bufferedAction) {
          this._consumeHandBuffer(hand);
        } else if (hand.slottedWeaponUid) {
          this._beginSlottedWeaponCycle(hand);
        }
        return;
      }

      hand.phaseTimer += dt;
      if (hand.phaseTimer < hand.phaseDuration) return;

      if (hand.phase === "windup") {
        // 抬手完成 → 进入执行期并立即结算判定
        const act = hand.activeAction;
        hand.phase = "active";
        hand.phaseTimer = 0;
        hand.phaseDuration = (act && act.effectiveTiming && act.effectiveTiming.active) || 0.22;
        if (act && !act.executed) {
          act.executed = true;
          this._executeHandAction(hand, act);
        }
        return;
      }

      if (hand.phase === "active") {
        // 执行期结束 → 进入显式后摇收招阶段
        const act = hand.activeAction;
        hand.phase = "recovery";
        hand.phaseTimer = 0;
        hand.phaseDuration = (act && act.effectiveTiming && act.effectiveTiming.recovery) || 0.5;
        hand.lastNote = `后摇收招 ${hand.phaseDuration.toFixed(2)}s`;
        this.bus.emit("hand_phase", {
          handSide: hand.side,
          phase: "recovery",
          actionName: act ? act.name : "",
          duration: hand.phaseDuration,
        });
        return;
      }

      if (hand.phase === "recovery") {
        // 后摇完成 → 优先零延迟衔接输入缓冲，其次恢复常驻装备循环
        hand.activeAction = null;
        hand.phase = "idle";
        hand.phaseTimer = 0;
        hand.phaseDuration = 0;

        if (hand.bufferedAction) {
          this._consumeHandBuffer(hand);
        } else if (hand.slottedWeaponUid) {
          this._beginSlottedWeaponCycle(hand);
        } else {
          hand.lastNote = "待机（可拖入装备或技能）";
        }
      }
    }

    _consumeHandBuffer(hand) {
      const buffered = hand.bufferedAction;
      hand.bufferedAction = null;
      if (!buffered) return false;

      const spec =
        buffered.kind === "skill"
          ? { kind: "skill", skillId: buffered.skillId }
          : buffered.kind === "fallback"
            ? { kind: "fallback" }
            : { kind: "item", itemUid: buffered.itemUid };

      const check = this.validateAction(spec);
      if (!check.ok) {
        hand.lastNote = `缓冲失效：${check.reason}`;
        this.bus.emit("hand_buffer_failed", {
          handSide: hand.side,
          actionName: buffered.name,
          reason: check.reason,
        });
        if (hand.slottedWeaponUid) this._beginSlottedWeaponCycle(hand);
        return false;
      }

      this.metrics.bufferedTriggers++;
      const freshAction = this._buildActionPayload(spec, check);
      return this._startActionWindup(hand, freshAction);
    }

    // ==================== 执行手槽三阶段 Active 判定 ====================
    _executeHandAction(hand, act) {
      if (act.kind === "weapon" || act.kind === "fallback") {
        this._executeWeaponStrike(hand, act);
      } else if (act.kind === "defense") {
        this._executeDefenseRaise(hand, act);
      } else if (act.kind === "skill") {
        this._executeSkill(hand, act);
      } else if (act.kind === "consumable") {
        this._resolveConsumableEffects(act.itemUid, act.def, hand.side, false);
      }
      this._checkOutcome();
    }

    _executeWeaponStrike(hand, act) {
      const target = this.getSelectedTarget();
      if (!target) return;

      const isFallback = act.kind === "fallback";
      const inst = !isFallback ? this.backpack.getByUid(act.itemUid) : null;
      if (!isFallback && (!inst || inst.broken)) return;

      const def = act.def;
      const combat = def.combat || {};
      const syn = !isFallback ? this.synergy.byTargetUid[inst.uid] || {} : {};

      this.metrics.attacksMade++;
      if (isFallback) this.metrics.fallbackAttacks++;

      // 攻击回能
      const pCfg = this.config.player;
      this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + (pCfg.energyOnHit || 0.2));

      const multiHit = combat.multiHit || 1;
      for (let hitIdx = 0; hitIdx < multiHit; hitIdx++) {
        if (!target.alive) break;

        // 碎盾
        if (hitIdx === 0 && combat.stripShield && target.shield > 0) {
          const stripped = target.shield;
          target.shield = 0;
          this.metrics.totalShieldBroken += stripped;
          this.bus.emit("shield_broken", { targetUid: target.uid, targetName: target.name, amount: stripped, source: def.name });
        }

        // 打断蓄力
        let stunAfterHit = 0;
        if (hitIdx === 0 && combat.interrupt && target.phase === "windup" && target.currentIntent && target.currentIntent.interruptible) {
          const intRes = this._tryInterruptEnemy(target, def.name, { deferStun: true });
          if (intRes) stunAfterHit = intRes.stunDuration;
        }

        const dmgRes = this._dealDamage({
          sourceSide: "player",
          sourceUid: "player",
          handSide: hand.side,
          sourceName: def.name,
          animStyle: act.animStyle,
          target,
          baseDamage: combat.damage || 6,
          flatBonus: syn.damageFlat || 0,
          armorPen: combat.armorPen || 0,
          bonusShieldDamage: combat.bonusShieldDamage || 0,
          critChance: (combat.critChance || 0.05) + (syn.critBonus || 0),
          critMultiplier: combat.critMultiplier || 1.5,
          weaponDef: isFallback ? null : def,
          canCrit: true,
        });

        if (target.alive && stunAfterHit > 0) {
          this._applyStatus(target, target.uid, { id: "stun", duration: stunAfterHit });
        }
        // 多段连击武器（如液压快刃 2 连击）：可叠层状态（如流血）每击均叠加
        if (target.alive && combat.onHitStatus && (hitIdx === 0 || combat.onHitStatus.stacks)) {
          this._applyStatus(target, target.uid, combat.onHitStatus);
        }

        // 全体震荡溅射 (如气动破盾锤)
        if (hitIdx === 0 && combat.aoeSplashRatio > 0) {
          const splashBase = Math.max(1, Math.round((combat.damage || 10) * combat.aoeSplashRatio));
          for (const other of this.enemies) {
            if (!other.alive || other.uid === target.uid) continue;
            this._dealDamage({
              sourceSide: "player",
              sourceUid: "player",
              handSide: hand.side,
              sourceName: `${def.name}·震荡`,
              animStyle: "heavy",
              target: other,
              baseDamage: splashBase,
              armorPen: combat.armorPen || 0,
              canCrit: false,
            });
          }
        }

        // 链式电弧弹射 (如电弧射钉炮)
        if (hitIdx === 0 && combat.chainTargets > 0) {
          const others = this.enemies.filter((e) => e.alive && e.uid !== target.uid).slice(0, combat.chainTargets);
          const chainDmg = Math.max(1, Math.round((dmgRes.totalDealt || combat.damage) * (combat.chainRatio || 0.6)));
          for (const chTarget of others) {
            this._dealDamage({
              sourceSide: "player",
              sourceUid: "player",
              handSide: hand.side,
              sourceName: `${def.name}·电弧弹射`,
              animStyle: "arc",
              target: chTarget,
              baseDamage: chainDmg,
              armorPen: combat.armorPen || 0,
              canCrit: false,
            });
          }
        }
      }

      // 扣减武器耐久与次数（超载状态额外 +1 耐久）
      if (!isFallback && inst) {
        let extraDur = 0;
        for (const [id, st] of Object.entries(this.player.statuses)) {
          if (st.remaining <= 0) continue;
          const sDef = this.config.statuses[id];
          if (sDef && sDef.extraDurabilityCost) extraDur += sDef.extraDurabilityCost;
        }
        const wear = this.backpack.consumeWeaponUse(inst.uid, {
          synergy: syn,
          rng: this.rng,
          extraDurabilityCost: extraDur,
        });
        if (wear) {
          this.metrics.durabilitySpent += wear.durabilityLost;
          this.metrics.chargesSpent += wear.chargeLost;
          this.bus.emit("weapon_wear", Object.assign({ handSide: hand.side }, wear));
          if (wear.brokenNow) {
            this.metrics.weaponsBroken++;
            this.bus.emit("weapon_broken", Object.assign({ handSide: hand.side }, wear));
          }
        }
      }
    }

    _executeDefenseRaise(hand, act) {
      const inst = this.backpack.getByUid(act.itemUid);
      if (!inst || inst.broken) return;
      const def = act.def;
      const syn = this.synergy.byTargetUid[inst.uid] || {};
      const amount = (def.defense && def.defense.handShieldGain ? def.defense.handShieldGain : 10) + (syn.shieldBonus || 0);
      this.player.shield += amount;

      const notes = [`+${amount} 护盾`];
      if (def.defense && def.defense.grantStatus) {
        this._applyStatus(this.player, "player", def.defense.grantStatus);
        notes.push(`获得${this._statusName(def.defense.grantStatus.id)}`);
      }

      this.bus.emit("shield_gain", {
        side: "player",
        handSide: hand.side,
        amount,
        source: def.name,
        note: notes.join(" / "),
      });

      const wear = this.backpack.consumeWeaponUse(inst.uid, { synergy: syn, rng: this.rng });
      if (wear) {
        this.metrics.durabilitySpent += wear.durabilityLost;
        this.metrics.chargesSpent += wear.chargeLost;
        this.bus.emit("weapon_wear", Object.assign({ handSide: hand.side }, wear));
        if (wear.brokenNow) {
          this.metrics.weaponsBroken++;
          this.bus.emit("weapon_broken", Object.assign({ handSide: hand.side }, wear));
        }
      }
    }

    // 技能伤害随武器成长：优先取当前左右手已持握的最强进攻武器（含邻接增伤），
    // 若两手均无进攻武器再回退背包内最强完好武器或空手兜底。
    _bestWeaponDamage() {
      const calcEntryDamage = (entry) => {
        if (!entry || entry.broken) return 0;
        const def = this.itemsById[entry.itemId];
        if (!def || !def.handUsable || !def.combat || !def.combat.damage) return 0;
        const syn = (this.synergy && this.synergy.byTargetUid && this.synergy.byTargetUid[entry.uid]) || {};
        const perHit = def.combat.damage + (syn.damageFlat || 0);
        return perHit * (def.combat.multiHit || 1);
      };

      let bestSlotted = 0;
      for (const side of ["left", "right"]) {
        const uid = this.hands && this.hands[side] ? this.hands[side].slottedWeaponUid : null;
        if (!uid || uid === "__fallback__") continue;
        const d = calcEntryDamage(this.backpack.getByUid(uid));
        if (d > bestSlotted) bestSlotted = d;
      }
      if (bestSlotted > 0) return bestSlotted;

      let bestInBag = 0;
      for (const entry of this.backpack.entries) {
        const d = calcEntryDamage(entry);
        if (d > bestInBag) bestInBag = d;
      }
      if (bestInBag > 0) return bestInBag;

      const fb = this.config.fallbackAttack;
      return (fb && fb.combat && fb.combat.damage) || 6;
    }

    _scaledSkillDamage(eff) {
      const base = eff.damage || 0;
      const scale = eff.damageScaleFromHand || 0;
      if (!scale) return base;
      return Math.max(1, Math.round(base + this._bestWeaponDamage() * scale));
    }

    _executeSkill(hand, act) {
      const skill = act.def;
      this.skillCooldowns[skill.id] = skill.cooldown;
      if (this.skillUsesLeft[skill.id] != null) {
        this.skillUsesLeft[skill.id] = Math.max(0, this.skillUsesLeft[skill.id] - 1);
      }
      this.metrics.skillsCast++;

      const eff = skill.effects || {};
      const notes = [];
      let target = null;

      if (skill.targetType === "self") {
        if (eff.shield) {
          this.player.shield += eff.shield;
          notes.push(`+${eff.shield}护盾`);
          this.bus.emit("shield_gain", { side: "player", handSide: hand.side, amount: eff.shield, source: skill.name });
        }
        if (eff.status) {
          this._applyStatus(this.player, "player", eff.status);
          notes.push(`获${this._statusName(eff.status.id)}(${eff.status.duration}s)`);
        }
        if (eff.extraStatus) {
          this._applyStatus(this.player, "player", eff.extraStatus);
          notes.push(`获${this._statusName(eff.extraStatus.id)}(${eff.extraStatus.duration}s)`);
        }
      } else if (skill.targetType === "enemy") {
        target = this.getSelectedTarget();
        if (target && target.alive) {
          if (eff.stripShield && target.shield > 0) {
            const stripped = target.shield;
            target.shield = 0;
            this.metrics.totalShieldBroken += stripped;
            notes.push(`击碎${stripped}护盾`);
            this.bus.emit("shield_broken", { targetUid: target.uid, targetName: target.name, amount: stripped, source: skill.name });
          }
          let stunAfterHit = 0;
          if (eff.interrupt && target.phase === "windup" && target.currentIntent && target.currentIntent.interruptible) {
            const intRes = this._tryInterruptEnemy(target, skill.name, { deferStun: true });
            if (intRes) {
              stunAfterHit = intRes.stunDuration;
              notes.push("打断蓄力!");
            }
          }
          if (eff.damage) {
            const dmgRes = this._dealDamage({
              sourceSide: "player",
              sourceUid: "player",
              handSide: hand.side,
              sourceName: skill.name,
              animStyle: act.animStyle,
              target,
              baseDamage: this._scaledSkillDamage(eff),
              armorPen: eff.armorPen || 0,
              skillDef: skill,
              canCrit: false,
            });
            notes.push(`造成${dmgRes.totalDealt}伤`);
          }
          if (target.alive && stunAfterHit > 0) {
            this._applyStatus(target, target.uid, { id: "stun", duration: stunAfterHit });
          }
          if (target.alive && eff.status) {
            this._applyStatus(target, target.uid, eff.status);
            notes.push(`施加${this._statusName(eff.status.id)}(${eff.status.duration}s)`);
          }
          if (eff.refundEnergyOnCast) {
            this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + eff.refundEnergyOnCast);
            notes.push(`回能+${eff.refundEnergyOnCast}`);
          }
        }
      }

      this.bus.emit("skill_cast", {
        handSide: hand.side,
        skillId: skill.id,
        name: skill.name,
        targetUid: target ? target.uid : "player",
        targetName: target ? target.name : this.player.name,
        notes,
        costNote: skill.costMeta && skill.costMeta.note ? skill.costMeta.note : "",
      });
    }

    _resolveConsumableEffects(itemUid, def, handSide, isInstant) {
      const inst = this.backpack.getByUid(itemUid);
      if (!inst) return { ok: false, reason: "物品已耗尽" };

      const eff = def.effects || {};
      const notes = [];
      let target = null;

      if (def.targetType === "enemy") {
        target = this.getSelectedTarget();
        if (!target) return { ok: false, reason: "没有可作用目标" };
        if (eff.stripShield && target.shield > 0) {
          const stripped = target.shield;
          target.shield = 0;
          this.metrics.totalShieldBroken += stripped;
          notes.push(`碎盾${stripped}`);
          this.bus.emit("shield_broken", { targetUid: target.uid, targetName: target.name, amount: stripped, source: def.name });
        }
        let stunAfterHit = 0;
        if (eff.interrupt && target.phase === "windup" && target.currentIntent && target.currentIntent.interruptible) {
          const intRes = this._tryInterruptEnemy(target, def.name, { deferStun: true });
          if (intRes) {
            stunAfterHit = intRes.stunDuration;
            notes.push("打断蓄力!");
          }
        }
        if (eff.damage) {
          const dmgRes = this._dealDamage({
            sourceSide: "player",
            sourceUid: "player",
            handSide: handSide || "instant",
            sourceName: def.name,
            animStyle: eff.animStyle || "lob",
            target,
            baseDamage: eff.damage,
            armorPen: eff.armorPen || 0,
            itemDef: def,
            canCrit: false,
          });
          notes.push(`对${target.name}造成${dmgRes.totalDealt}伤`);
        }
        if (target.alive && stunAfterHit > 0) {
          this._applyStatus(target, target.uid, { id: "stun", duration: stunAfterHit });
        }
        if (target.alive && eff.status) {
          this._applyStatus(target, target.uid, eff.status);
          notes.push(`施加${this._statusName(eff.status.id)}`);
        }
      } else if (def.targetType === "weapon") {
        const rep = this.backpack.repairBestEquipment(eff.repairDurability || 0, eff.repairCharges || 0);
        if (!rep) return { ok: false, reason: "没有需要修补的装备" };
        notes.push(
          `修复【${rep.name}】+${rep.durabilityGained}耐久/+${rep.chargesGained}次数${rep.revived ? "(重新启用!)" : ""}`
        );
      } else {
        if (eff.heal) {
          const before = this.player.hp;
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + eff.heal);
          const gained = this.player.hp - before;
          notes.push(`+${gained} HP`);
          this.bus.emit("heal", { side: "player", amount: gained, source: def.name });
        }
        if (eff.energy) {
          const beforeE = this.player.energy;
          this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + eff.energy);
          notes.push(`+${(this.player.energy - beforeE).toFixed(1)} 能量`);
        }
        if (eff.shield) {
          this.player.shield += eff.shield;
          notes.push(`+${eff.shield} 护盾`);
          this.bus.emit("shield_gain", { side: "player", amount: eff.shield, source: def.name });
        }
        if (eff.cleanse && eff.cleanse.length) {
          const removed = [];
          for (const stId of eff.cleanse) {
            if (this.player.statuses[stId] && this.player.statuses[stId].remaining > 0) {
              delete this.player.statuses[stId];
              removed.push(this._statusName(stId));
            }
          }
          if (removed.length) notes.push(`净化[${removed.join(",")}]`);
        }
        if (eff.status) {
          this._applyStatus(this.player, "player", eff.status);
          notes.push(`获${this._statusName(eff.status.id)}(${eff.status.duration}s)`);
        }
      }

      // 消耗次数
      const consumeRes = this.backpack.consumeConsumableCharge(itemUid);
      this.metrics.consumablesUsed++;
      this.metrics.chargesSpent++;
      if (consumeRes && consumeRes.depleted) {
        this.synergy = this.backpack.computeSynergies();
      }

      this.bus.emit("item_used", {
        itemUid,
        itemId: def.id,
        name: def.name,
        instant: Boolean(isInstant),
        handSide: handSide || "instant",
        targetUid: target ? target.uid : "player",
        remainingCharges: consumeRes ? consumeRes.remainingCharges : 0,
        depleted: consumeRes ? consumeRes.depleted : true,
        notes,
      });

      return { ok: true, instant: Boolean(isInstant), notes };
    }

    // ==================== 敌方显式三阶段状态机 ====================
    _tickEnemy(enemy, dt) {
      if (this._isStunned(enemy)) return;

      enemy.phaseTimer += dt;
      if (enemy.phaseTimer < enemy.phaseDuration) return;

      if (enemy.phase === "idle") {
        // 开始下一个意图的抬手读条
        const intent = enemy.intents[enemy.intentIndex % enemy.intents.length];
        enemy.currentIntent = intent;
        enemy.intentExecuted = false;
        enemy.phase = "windup";
        enemy.phaseTimer = 0;
        enemy.phaseDuration = intent.timing.windup;
        this.bus.emit("enemy_windup", {
          enemyUid: enemy.uid,
          enemyName: enemy.name,
          label: intent.label,
          damage: intent.damage || 0,
          shield: intent.shield || 0,
          duration: enemy.phaseDuration,
          interruptible: Boolean(intent.interruptible),
        });
        return;
      }

      if (enemy.phase === "windup") {
        // 抬手完成 → 进入执行期并立即结算敌方行动
        const intent = enemy.currentIntent;
        enemy.phase = "active";
        enemy.phaseTimer = 0;
        enemy.phaseDuration = intent.timing.active;
        if (!enemy.intentExecuted) {
          enemy.intentExecuted = true;
          this._executeEnemyIntent(enemy, intent);
        }
        return;
      }

      if (enemy.phase === "active") {
        // 执行完成 → 进入后摇收招期
        const intent = enemy.currentIntent;
        enemy.phase = "recovery";
        enemy.phaseTimer = 0;
        enemy.phaseDuration = intent.timing.recovery;
        return;
      }

      if (enemy.phase === "recovery") {
        // 后摇完成 → 切换下一个意图并进入短促 idle 衔接
        enemy.intentIndex = (enemy.intentIndex + 1) % enemy.intents.length;
        enemy.currentIntent = enemy.intents[enemy.intentIndex];
        enemy.phase = "idle";
        enemy.phaseTimer = 0;
        enemy.phaseDuration = enemy.idleGap;
      }
    }

    _executeEnemyIntent(enemy, intent) {
      if (intent.type === "shield") {
        const amt = intent.shield || 12;
        enemy.shield += amt;
        this.bus.emit("shield_gain", {
          side: "enemy",
          enemyUid: enemy.uid,
          enemyName: enemy.name,
          amount: amt,
          source: intent.label,
        });
        return;
      }

      const dmgRes = this._dealDamage({
        sourceSide: "enemy",
        sourceUid: enemy.uid,
        sourceName: `${enemy.name}·${intent.label}`,
        animStyle: intent.type === "charge_attack" ? "heavy" : "slash",
        target: this.player,
        baseDamage: intent.damage || 8,
        armorPen: 0,
        canCrit: false,
      });

      if (this.player.hp > 0 && intent.status) {
        this._applyStatus(this.player, "player", intent.status);
      }

      // 敌方干扰/重击可打断未处于格挡减伤姿态的玩家抬手读条
      const hasGuard = this.player.statuses.guard_dr && this.player.statuses.guard_dr.remaining > 0;
      if (this.player.hp > 0 && intent.disruptPlayerWindup && !hasGuard) {
        const windupHands = [this.hands.left, this.hands.right]
          .filter((h) => h.phase === "windup")
          .sort((a, b) => b.phaseTimer - a.phaseTimer);
        if (windupHands.length) {
          this._interruptPlayerHand(windupHands[0], enemy);
        }
      }

      // 玩家持有【防反电弧】时反震攻击者
      const thorns = this.player.statuses.thorns_counter;
      if (this.player.hp > 0 && enemy.alive && thorns && thorns.remaining > 0) {
        const tDef = this.config.statuses.thorns_counter;
        if (tDef && tDef.counterDamage) {
          this._dealDamage({
            sourceSide: "player",
            sourceUid: "player",
            sourceName: "防反电弧",
            animStyle: "arc",
            target: enemy,
            baseDamage: tDef.counterDamage,
            armorPen: 99,
            canCrit: false,
          });
          if (enemy.alive && tDef.counterStatus) {
            this._applyStatus(enemy, enemy.uid, tDef.counterStatus);
          }
        }
      }

      return dmgRes;
    }

    _tryInterruptEnemy(enemy, sourceName, opts) {
      if (!enemy.alive || enemy.phase !== "windup") return null;
      const intent = enemy.currentIntent;
      if (!intent || !intent.interruptible) return null;

      const stunDur = intent.stunOnInterrupt || 2.2;
      enemy.phase = "recovery";
      enemy.phaseTimer = 0;
      enemy.phaseDuration = 1.2;
      enemy.intentIndex = (enemy.intentIndex + 1) % enemy.intents.length;
      enemy.currentIntent = enemy.intents[enemy.intentIndex];
      this.metrics.interrupts++;

      if (!opts || !opts.deferStun) {
        this._applyStatus(enemy, enemy.uid, { id: "stun", duration: stunDur });
      }
      this._applyStatus(enemy, enemy.uid, { id: "exposed", duration: 3.5 });

      this.bus.emit("enemy_interrupted", {
        enemyUid: enemy.uid,
        enemyName: enemy.name,
        sourceName,
        stunDuration: stunDur,
      });
      return { stunDuration: stunDur };
    }

    // ==================== 统一伤害公式与状态系统 ====================
    _dealDamage(params) {
      const target = params.target;
      const isTargetPlayer = target === this.player;
      const targetUid = isTargetPlayer ? "player" : target.uid;

      let mult = 1.0;
      const notes = [];

      if (params.sourceSide === "player") {
        for (const [id, st] of Object.entries(this.player.statuses)) {
          if (st.remaining <= 0) continue;
          const sDef = this.config.statuses[id];
          if (sDef && sDef.outgoingDamageMult) {
            mult *= sDef.outgoingDamageMult;
            notes.push(`${sDef.name}×${sDef.outgoingDamageMult}`);
          }
        }
      }

      for (const [id, st] of Object.entries(target.statuses)) {
        if (st.remaining <= 0) continue;
        const sDef = this.config.statuses[id];
        if (sDef && sDef.incomingDamageMult) {
          mult *= sDef.incomingDamageMult;
          notes.push(`目标${sDef.name}×${sDef.incomingDamageMult}`);
        }
      }

      let crit = false;
      if (params.canCrit && params.critChance > 0 && this.rng.chance(params.critChance)) {
        crit = true;
        mult *= params.critMultiplier || 1.5;
        notes.push(`暴击×${params.critMultiplier || 1.5}`);
      }

      const hookCtx = this.hooks.onBeforeDamage({
        sourceSide: params.sourceSide,
        target,
        weaponDef: params.weaponDef || null,
        skillDef: params.skillDef || null,
        itemDef: params.itemDef || null,
        baseDamage: params.baseDamage,
        flatBonus: params.flatBonus || 0,
        multiplier: mult,
        armorPen: params.armorPen || 0,
        notes,
      });

      const raw = (hookCtx.baseDamage + (hookCtx.flatBonus || 0)) * hookCtx.multiplier;
      const effectiveArmor = Math.max(0, (target.armor || 0) - (hookCtx.armorPen || 0));
      let afterArmor = Math.max(1, roundInt(raw - effectiveArmor));
      if (params.bonusShieldDamage && target.shield > 0) {
        afterArmor += params.bonusShieldDamage;
        notes.push(`对盾+${params.bonusShieldDamage}`);
      }

      let shieldAbsorbed = 0;
      let hpLost = afterArmor;
      if (target.shield > 0) {
        shieldAbsorbed = Math.min(target.shield, afterArmor);
        target.shield -= shieldAbsorbed;
        hpLost = afterArmor - shieldAbsorbed;
        if (!isTargetPlayer && shieldAbsorbed > 0) {
          this.metrics.totalShieldBroken += shieldAbsorbed;
        }
      }

      target.hp = Math.max(0, target.hp - hpLost);
      if (!isTargetPlayer && target.hp <= 0) {
        target.alive = false;
      }

      const totalDealt = shieldAbsorbed + hpLost;
      if (params.sourceSide === "player") {
        this.metrics.totalDamageDealt += totalDealt;
      } else {
        this.metrics.totalDamageTaken += totalDealt;
      }

      this.bus.emit("damage", {
        sourceSide: params.sourceSide,
        sourceUid: params.sourceUid,
        handSide: params.handSide || null,
        sourceName: params.sourceName,
        animStyle: params.animStyle || "slash",
        targetUid,
        targetName: target.name,
        baseDamage: hookCtx.baseDamage,
        flatBonus: hookCtx.flatBonus || 0,
        multiplier: +hookCtx.multiplier.toFixed(2),
        armorBlocked: effectiveArmor,
        shieldAbsorbed,
        hpLost,
        totalDealt,
        crit,
        heavyHit: crit || totalDealt >= 20 || params.animStyle === "heavy",
        notes,
      });

      if (!isTargetPlayer && !target.alive) {
        this.bus.emit("enemy_killed", { uid: target.uid, name: target.name });
        if (this.selectedTargetUid === target.uid) {
          this.getSelectedTarget();
        }
      }

      return { totalDealt, shieldAbsorbed, hpLost, crit };
    }

    _statusName(id) {
      return (this.config.statuses[id] && this.config.statuses[id].name) || id;
    }

    _isStunned(unit) {
      for (const [id, st] of Object.entries(unit.statuses)) {
        if (st.remaining <= 0) continue;
        const def = this.config.statuses[id];
        if (def && def.blocksAction) return true;
      }
      return false;
    }

    _applyStatus(unit, unitUid, statusSpec) {
      if (!statusSpec || !statusSpec.id) return;
      const id = statusSpec.id;
      const dur = statusSpec.duration || 3.0;
      const addStacks = statusSpec.stacks || 1;
      const existing = unit.statuses[id];
      if (existing && existing.remaining > 0) {
        existing.remaining = Math.max(existing.remaining, dur);
        existing.stacks = Math.min(5, (existing.stacks || 1) + (statusSpec.stacks ? addStacks : 0));
      } else {
        unit.statuses[id] = { remaining: dur, stacks: addStacks, tickAccum: 0 };
      }
      this.bus.emit("status_applied", {
        targetUid: unitUid,
        targetName: unit.name,
        statusId: id,
        statusName: this._statusName(id),
        duration: dur,
        stacks: unit.statuses[id].stacks,
      });
    }

    _tickStatuses(unit, unitUid, dt) {
      for (const [id, st] of Object.entries(unit.statuses)) {
        if (st.remaining <= 0) {
          delete unit.statuses[id];
          continue;
        }
        const def = this.config.statuses[id];
        if (def && def.damagePerSecPerStack) {
          st.tickAccum = (st.tickAccum || 0) + dt;
          if (st.tickAccum >= 1.0) {
            st.tickAccum -= 1.0;
            const dmg = Math.max(1, Math.round(def.damagePerSecPerStack * (st.stacks || 1)));
            unit.hp = Math.max(0, unit.hp - dmg);
            if (unitUid !== "player" && unit.hp <= 0) unit.alive = false;
            if (unitUid !== "player") this.metrics.totalDamageDealt += dmg;
            else this.metrics.totalDamageTaken += dmg;
            this.bus.emit("dot_damage", {
              targetUid: unitUid,
              targetName: unit.name,
              statusId: id,
              statusName: def.name,
              damage: dmg,
            });
            if (unitUid !== "player" && !unit.alive) {
              this.bus.emit("enemy_killed", { uid: unit.uid, name: unit.name });
            }
          }
        }
        st.remaining = Math.max(0, st.remaining - dt);
        if (st.remaining <= 0) delete unit.statuses[id];
      }
    }

    _checkOutcome() {
      if (this.finished) return;
      if (this.player.hp <= 0) {
        this.finished = true;
        this.outcome = "defeat";
        this.bus.emit("battle_end", { outcome: "defeat", elapsed: +this.elapsed.toFixed(2), metrics: this.metrics });
        return;
      }
      if (this.enemies.every((e) => !e.alive)) {
        this.finished = true;
        this.outcome = "victory";
        this.bus.emit("battle_end", { outcome: "victory", elapsed: +this.elapsed.toFixed(2), metrics: this.metrics });
      }
    }

    // ==================== UI 只读快照 ====================
    _snapshotHand(hand) {
      let slottedInfo = null;
      if (hand.slottedWeaponUid === "__fallback__") {
        slottedInfo = { uid: "__fallback__", name: this.config.fallbackAttack.name, icon: "✊", broken: false };
      } else if (hand.slottedWeaponUid) {
        const inst = this.backpack.getByUid(hand.slottedWeaponUid);
        const def = inst ? this.itemsById[inst.itemId] : null;
        if (inst && def) {
          slottedInfo = {
            uid: inst.uid,
            itemId: inst.itemId,
            name: def.name,
            icon: def.icon,
            tier: def.tier || 1,
            durability: inst.durability,
            maxDurability: inst.maxDurability,
            charges: inst.charges,
            maxCharges: inst.maxCharges,
            broken: inst.broken,
          };
        }
      }
      return {
        side: hand.side,
        phase: hand.phase,
        phaseTimer: +hand.phaseTimer.toFixed(2),
        phaseDuration: +hand.phaseDuration.toFixed(2),
        progress: hand.phaseDuration > 0 ? clamp(hand.phaseTimer / hand.phaseDuration, 0, 1) : 0,
        slotted: slottedInfo,
        activeAction: hand.activeAction
          ? {
              kind: hand.activeAction.kind,
              name: hand.activeAction.name,
              icon: hand.activeAction.icon,
              color: hand.activeAction.color,
              effectiveTiming: hand.activeAction.effectiveTiming,
            }
          : null,
        bufferedAction: hand.bufferedAction
          ? {
              kind: hand.bufferedAction.kind,
              name: hand.bufferedAction.name,
              icon: hand.bufferedAction.icon,
            }
          : null,
        lastNote: hand.lastNote,
      };
    }

    getSnapshot() {
      const target = this.getSelectedTarget();
      const skills = this.skillsList.map((s) => {
        const check = this.validateAction({ kind: "skill", skillId: s.id });
        return {
          id: s.id,
          hotkey: s.hotkey,
          name: s.name,
          icon: s.icon,
          color: s.color,
          cooldown: s.cooldown,
          remainingCooldown: +(this.skillCooldowns[s.id] || 0).toFixed(2),
          energyCost: s.energyCost,
          maxUses: s.maxUses,
          usesLeft: this.skillUsesLeft[s.id],
          timing: this.computeEffectiveTiming(s.timing, null),
          previewDamage: s.effects && s.effects.damage ? this._scaledSkillDamage(s.effects) : null,
          ready: check.ok,
          blockCode: check.ok ? "OK" : check.code,
          blockReason: check.ok ? "" : check.reason,
          desc: s.desc,
        };
      });

      return {
        wave: this.wave,
        encounterName: this.encounter.name,
        elapsed: +this.elapsed.toFixed(2),
        finished: this.finished,
        outcome: this.outcome,
        paused: this.paused,
        timeScale: this.timeScale,
        speedModeId: this.speedModeId,
        autoSlowEnabled: this.autoSlowEnabled,
        autoSlowActive: this.autoSlowActive,
        interruptibleTargets: this.getInterruptibleEnemies().map((e) => ({
          uid: e.uid,
          slotIndex: e.slotIndex,
          name: e.name,
          short: e.short,
          label: e.currentIntent.label,
          damage: e.currentIntent.damage || 0,
          remaining: +(Math.max(0, e.phaseDuration - e.phaseTimer)).toFixed(1),
        })),
        selectedTargetUid: target ? target.uid : null,
        player: {
          name: this.player.name,
          hp: this.player.hp,
          maxHp: this.player.maxHp,
          shield: this.player.shield,
          armor: this.player.armor,
          energy: +this.player.energy.toFixed(2),
          maxEnergy: this.player.maxEnergy,
          statuses: Object.entries(this.player.statuses).map(([id, st]) => ({
            id,
            name: this._statusName(id),
            short: (this.config.statuses[id] && this.config.statuses[id].short) || id,
            color: (this.config.statuses[id] && this.config.statuses[id].color) || "#94a3b8",
            remaining: +st.remaining.toFixed(1),
            stacks: st.stacks || 1,
          })),
        },
        hands: {
          left: this._snapshotHand(this.hands.left),
          right: this._snapshotHand(this.hands.right),
        },
        enemies: this.enemies.map((e) => ({
          uid: e.uid,
          slotIndex: e.slotIndex,
          name: e.name,
          short: e.short,
          color: e.color,
          accent: e.accent,
          hp: e.hp,
          maxHp: e.maxHp,
          shield: e.shield,
          armor: e.armor,
          alive: e.alive,
          phase: e.phase,
          phaseTimer: +e.phaseTimer.toFixed(2),
          phaseDuration: +e.phaseDuration.toFixed(2),
          progress: e.phaseDuration > 0 ? clamp(e.phaseTimer / e.phaseDuration, 0, 1) : 0,
          intent: e.currentIntent,
          weaknessTags: e.weaknessTags,
          statuses: Object.entries(e.statuses).map(([id, st]) => ({
            id,
            name: this._statusName(id),
            short: (this.config.statuses[id] && this.config.statuses[id].short) || id,
            color: (this.config.statuses[id] && this.config.statuses[id].color) || "#94a3b8",
            remaining: +st.remaining.toFixed(1),
            stacks: st.stacks || 1,
          })),
        })),
        skills,
        metrics: Object.assign({}, this.metrics),
      };
    }
  }

  return { CombatSession };
});
