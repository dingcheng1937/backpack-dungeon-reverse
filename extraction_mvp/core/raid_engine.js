/* ============================================================
 * extraction_mvp/core/raid_engine.js —— 地牢搜打撤节点探索引擎（v2.0 零 DOM）
 *
 * v2.0 核心升级：
 *   - 深入贪心倍率曲线（×1.0 → ×1.4 → ×1.9 → ×2.6）：推进越多节点，原素材与高阶蓝图暴涨，但怪物也更凶
 *   - 掉落实体蓝图卷轴（bp_<id>）而非当场解锁，必须带回基地或放入加密安全箱才永久学会
 *   - 撤离信标门控：每 3 步（或首趟首胜 / 击杀区域 Boss）激活免费无损「撤离信标」；其余时刻强撤触发撤离追击战！
 * ============================================================ */
(function (root, factory) {
  let deps;
  if (typeof module === "object" && module.exports) {
    deps = {
      RNGKit: require("../../portable_kit/lib/rng.js"),
    };
  } else {
    deps = {
      RNGKit: root.RNGKit,
    };
  }
  const api = factory(deps);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ExtractionCore = root.ExtractionCore || {};
  root.ExtractionCore.RaidEngine = api.RaidEngine;
})(typeof window !== "undefined" ? window : globalThis, function (deps) {
  "use strict";

  const { RNGKit } = deps;

  class RaidEngine {
    constructor(opts) {
      const o = opts || {};
      this.zone = o.zone;
      this.seed = String(o.seed || "ext-raid");
      this.raidIndex = o.raidIndex || 1;
      this.pacing = o.pacing || {
        nodeWeights: { scavenge: 42, battle: 45, camp: 13 },
        battleWeightBonusPerStep: 6,
        beaconEverySteps: 3,
      };
      this.greedTiers = o.greedTiers || [
        { minSteps: 0, label: "稳健层", mult: 1.0, bpChanceBonus: 0, highTierBonus: 0, enemyHpBonus: 0, enemyDmgBonus: 0, color: "#38bdf8" },
      ];
      this.itemsById = o.itemsById || {};
      this.activeGearIds = o.activeGearIds || [];

      this.rng = new RNGKit.RNG(this.seed).fork(`raid::${this.raidIndex}::${this.zone.id}`);
      this.startDepth = (this.zone.index - 1) * 2 + 1;
      this.depth = this.startDepth;
      this.stepInDepth = 0;
      this.stepsPerDepth = this.zone.stepsPerDepth || 3;
      this.totalSteps = 0;
      this.lastEncounterId = null;

      this.currentNode = null;
      this.pendingLoot = []; // [{ id, kind: "material"|"gear"|"blueprint", recipeId?, isPity? }]
      this.droppedScrollRecipeIds = new Set(); // 本趟已掉落过的蓝图，避免同趟重复掉同卷轴
      this.log = [];
      this.summary = {
        zoneId: this.zone.id,
        zoneName: this.zone.name,
        maxDepthReached: this.depth,
        stepsCleared: 0,
        battlesWon: 0,
        materialsFound: {},
        scrollsFound: [],
        gearFound: [],
        bossDefeated: false,
      };
    }

    getGreedTier() {
      let cur = this.greedTiers[0];
      for (const t of this.greedTiers) {
        if (this.totalSteps >= (t.minSteps || 0)) cur = t;
      }
      return cur;
    }

    // 撤离信标是否已激活（免费无损撤离窗口）
    isBeaconOpen() {
      if (this.summary.bossDefeated) return true;
      const every = this.pacing.beaconEverySteps || 3;
      if (this.totalSteps > 0 && this.totalSteps % every === 0) return true;
      // 首趟第 2 步击败首战后开启新手信标，让玩家第一次完整体验信标撤离
      if (this.raidIndex === 1 && this.summary.battlesWon >= 1) return true;
      return false;
    }

    stepsUntilNextBeacon() {
      if (this.isBeaconOpen()) return 0;
      const every = this.pacing.beaconEverySteps || 3;
      const rem = every - (this.totalSteps % every);
      return rem;
    }

    _pushLog(text, kind) {
      this.log.unshift({ step: this.totalSteps, depth: this.depth, text, kind: kind || "info" });
      if (this.log.length > 40) this.log.length = 40;
    }

    _rollMaterials(minCount, maxCount, mult) {
      const rawCount = this.rng.nextInt(minCount, maxCount);
      const count = Math.max(1, Math.round(rawCount * (mult || 1)));
      const entries = Object.entries(this.zone.materialWeights || {})
        .filter(([, w]) => w > 0)
        .map(([id, weight]) => ({ id, weight }));
      const out = [];
      for (let i = 0; i < count; i++) {
        const picked = this.rng.weighted(entries);
        out.push(picked.id);
        this.summary.materialsFound[picked.id] = (this.summary.materialsFound[picked.id] || 0) + 1;
      }
      return out;
    }

    _pickEncounter() {
      const pool = this.zone.encounters || [];
      if (pool.length <= 1) return pool[0];
      // 早期公平：前 2 趟且处于深度 1 时，排除 3 敌及以上的高强度团，让首战生死归因于玩家判断而非骰子。
      const isEarlyRaid = (this.raidIndex || 1) <= 2 && this.depth <= 1;
      const filteredAll = isEarlyRaid
        ? pool.filter((e) => (e.enemies || []).length <= 2)
        : pool;
      const usePool = filteredAll.length ? filteredAll : pool;
      const filtered = usePool.filter((e) => e.id !== this.lastEncounterId);
      const picked = this.rng.choice(filtered.length ? filtered : usePool);
      this.lastEncounterId = picked.id;
      return picked;
    }

    _rollDirectGear(depthBonus, mult) {
      const chance = Math.min(0.65, ((this.zone.directGearChance || 0.08) + (depthBonus || 0)) * (mult || 1));
      if (!this.rng.chance(chance)) return null;
      const targetRarities = this.zone.index <= 1
        ? ["common"]
        : this.zone.index === 2
          ? ["common", "rare"]
          : ["rare", "epic"];
      const pool = this.activeGearIds.filter((id) => {
        const def = this.itemsById[id];
        return def && targetRarities.includes(def.rarity);
      });
      if (!pool.length) return null;
      const picked = this.rng.choice(pool);
      this.summary.gearFound.push(picked);
      return picked;
    }

    // 构建强行发撤离信号引来的「撤离守门追击战」
    buildExtractionPatrol() {
      const enc = this._pickEncounter();
      const gt = this.getGreedTier();
      this._pushLog(`🚨 在非信标区强行发射撤离信号，引来追击巡逻队【${enc.name}】！`, "boss");
      return {
        type: "battle",
        isBoss: false,
        isExtractionPatrol: true,
        depth: this.depth,
        greedTier: gt,
        encounter: enc,
        title: `🚨 撤离信号追击战 · ${enc.name}`,
      };
    }

    // 推进到下一个探索节点
    advanceStep(recipeManager, techBonuses) {
      this.totalSteps += 1;
      this.stepInDepth += 1;
      if (this.stepInDepth > this.stepsPerDepth) {
        this.stepInDepth = 1;
        this.depth = Math.min(this.zone.maxDepth, this.depth + 1);
      }
      if (this.depth > this.summary.maxDepthReached) {
        this.summary.maxDepthReached = this.depth;
      }

      const greed = this.getGreedTier();

      // 区域最深层的最后一步：若存在区域守关 Boss，则触发 Boss 战
      const isFinalBossStep =
        Boolean(this.zone.bossEncounter) &&
        this.depth === this.zone.maxDepth &&
        this.stepInDepth === this.stepsPerDepth &&
        !this.summary.bossDefeated;

      if (isFinalBossStep) {
        this.currentNode = {
          type: "battle",
          isBoss: true,
          isExtractionPatrol: false,
          depth: this.depth,
          greedTier: greed,
          encounter: this.zone.bossEncounter,
          title: `【区域守关 Boss】${this.zone.bossEncounter.name}`,
        };
        this._pushLog(`遭遇守关 Boss：${this.zone.bossEncounter.name}！`, "boss");
        return this.currentNode;
      }

      // 首趟第 1 步固定矿脉（出保底血药实体蓝图），第 2 步固定首战
      let nodeType;
      if (this.raidIndex === 1 && this.totalSteps === 1) {
        nodeType = "scavenge";
      } else if (this.raidIndex === 1 && this.totalSteps === 2) {
        nodeType = "battle";
      } else {
        const w = this.pacing.nodeWeights || { scavenge: 42, battle: 45, camp: 13 };
        const weighted = [
          { type: "scavenge", weight: w.scavenge },
          { type: "battle", weight: w.battle + (this.totalSteps - 1) * (this.pacing.battleWeightBonusPerStep || 6) },
          { type: "camp", weight: this.totalSteps === 1 ? 0 : w.camp },
        ];
        nodeType = this.rng.weighted(weighted).type;
      }

      if (nodeType === "scavenge") {
        const [minM, maxM] = this.zone.scavengeMatCount || [2, 3];
        const depthExtra = this.depth > this.startDepth ? 1 : 0;
        const mats = this._rollMaterials(minM + depthExtra, maxM + depthExtra, 1);
        const bp = recipeManager.rollBlueprintScroll(this.rng, "scavenge", this.zone, techBonuses, {
          forcePity: this.raidIndex === 1 && this.totalSteps === 1,
          excludeRecipeIds: this.droppedScrollRecipeIds,
          greedTier: greed,
        });

        const items = mats.map((id) => ({ id, kind: "material" }));
        if (bp.dropped) {
          this.droppedScrollRecipeIds.add(bp.recipeId);
          this.summary.scrollsFound.push(bp.recipeId);
          items.unshift({ id: bp.scrollItemId, kind: "blueprint", recipeId: bp.recipeId, isPity: bp.isPity });
        } else if (bp.allUnlocked && bp.fallbackMaterial) {
          items.push({ id: bp.fallbackMaterial, kind: "material" });
        }

        const gear = this._rollDirectGear(depthExtra * 0.04, greed.mult);
        if (gear) items.push({ id: gear, kind: "gear" });

        this.pendingLoot = items;
        this.summary.stepsCleared += 1;
        this.currentNode = {
          type: "scavenge",
          depth: this.depth,
          greedTier: greed,
          title: `深度 ${this.depth} · 原素材矿脉（贪心 ×${greed.mult}）`,
          items,
        };
        const bpText = bp.dropped ? `，发现实体蓝图【${bp.recipe.name}蓝图】（需带回基地或塞入安全箱！）` : "";
        this._pushLog(`搜刮矿脉（×${greed.mult}）获得 ${mats.length} 份原素材${bpText}`, bp.dropped ? "recipe" : "loot");
        return this.currentNode;
      }

      if (nodeType === "camp") {
        this.summary.stepsCleared += 1;
        this.currentNode = {
          type: "camp",
          depth: this.depth,
          greedTier: greed,
          title: `深度 ${this.depth} · 隐蔽石窟营地`,
          resolved: false,
        };
        this._pushLog(`发现隐蔽营地，可休整回血或采集草药泉水。`, "camp");
        return this.currentNode;
      }

      // battle（首趟第 2 步从 1 区入门前两组抽取）
      const isStarterFight = this.raidIndex === 1 && this.totalSteps === 2 && this.zone.index === 1;
      const enc = isStarterFight
        ? this.rng.choice((this.zone.encounters || []).slice(0, 2))
        : this._pickEncounter();
      if (isStarterFight && enc) this.lastEncounterId = enc.id;
      this.currentNode = {
        type: "battle",
        isBoss: false,
        isExtractionPatrol: false,
        depth: this.depth,
        greedTier: greed,
        encounter: enc,
        title: `深度 ${this.depth} · 遭遇 ${enc.name}（×${greed.mult}）`,
      };
      this._pushLog(`遭遇敌群：${enc.name}（贪心 ×${greed.mult}）！`, "battle");
      return this.currentNode;
    }

    // 战斗胜利生成战利品（受贪心倍率放大 + 掉落实体蓝图卷轴）
    resolveBattleVictoryLoot(recipeManager, techBonuses, isBoss) {
      const greed = this.getGreedTier();
      const [minM, maxM] = this.zone.battleMatCount || [2, 3];
      const bonus = (isBoss ? 2 : 0) + (this.depth > this.startDepth ? 1 : 0);
      const mats = this._rollMaterials(minM + bonus, maxM + bonus, 1);
      const items = mats.map((id) => ({ id, kind: "material" }));

      const bp = recipeManager.rollBlueprintScroll(this.rng, "battle", this.zone, techBonuses, {
        guaranteed: Boolean(isBoss),
        excludeRecipeIds: this.droppedScrollRecipeIds,
        greedTier: greed,
      });
      if (bp.dropped) {
        this.droppedScrollRecipeIds.add(bp.recipeId);
        this.summary.scrollsFound.push(bp.recipeId);
        items.unshift({ id: bp.scrollItemId, kind: "blueprint", recipeId: bp.recipeId, isPity: bp.isPity });
      } else if (bp.allUnlocked && bp.fallbackMaterial) {
        items.push({ id: bp.fallbackMaterial, kind: "material" });
      }

      const gear = this._rollDirectGear(isBoss ? 0.45 : 0.06, greed.mult);
      if (gear) items.push({ id: gear, kind: "gear" });

      this.summary.battlesWon += 1;
      this.summary.stepsCleared += 1;
      if (isBoss) this.summary.bossDefeated = true;

      this.pendingLoot = items;
      const bpText = bp.dropped ? ` + 实体蓝图【${bp.recipe.name}蓝图】` : "";
      this._pushLog(`战斗胜利（×${greed.mult}）！缴获 ${mats.length} 份原素材${gear ? " + 1 件成品" : ""}${bpText}`, bp.dropped ? "recipe" : "win");
      return { items, blueprintDropped: bp.dropped ? bp : null, isBoss: Boolean(isBoss), greedTier: greed };
    }

    resolveCamp(choice, maxHp, campHealPct) {
      if (!this.currentNode || this.currentNode.type !== "camp" || this.currentNode.resolved) {
        return { ok: false, reason: "当前不在可休整营地" };
      }
      this.currentNode.resolved = true;
      if (choice === "forage") {
        const mats = ["mat_herb", "mat_water"];
        for (const m of mats) {
          this.summary.materialsFound[m] = (this.summary.materialsFound[m] || 0) + 1;
        }
        const heal = Math.max(4, Math.round(maxHp * 0.10));
        this.pendingLoot = mats.map((id) => ({ id, kind: "material" }));
        this._pushLog(`营地采集：获得草药与泉水，顺带恢复 ${heal} HP。`, "camp");
        return { ok: true, choice, heal, items: this.pendingLoot };
      }
      const heal = Math.max(8, Math.round(maxHp * (campHealPct || 0.25)));
      this._pushLog(`营地休整：恢复 ${heal} HP。`, "camp");
      return { ok: true, choice: "rest", heal, items: [] };
    }

    snapshot() {
      const greed = this.getGreedTier();
      return {
        zoneId: this.zone.id,
        zoneName: this.zone.name,
        zoneIndex: this.zone.index,
        depth: this.depth,
        maxDepth: this.zone.maxDepth,
        stepInDepth: this.stepInDepth,
        stepsPerDepth: this.stepsPerDepth,
        totalSteps: this.totalSteps,
        greedTier: greed,
        beaconOpen: this.isBeaconOpen(),
        stepsUntilNextBeacon: this.stepsUntilNextBeacon(),
        currentNode: this.currentNode ? {
          type: this.currentNode.type,
          isBoss: Boolean(this.currentNode.isBoss),
          isExtractionPatrol: Boolean(this.currentNode.isExtractionPatrol),
          depth: this.currentNode.depth,
          title: this.currentNode.title,
          resolved: Boolean(this.currentNode.resolved),
          encounterName: this.currentNode.encounter ? this.currentNode.encounter.name : null,
        } : null,
        pendingLoot: this.pendingLoot.map((x) => ({ ...x })),
        summary: {
          ...this.summary,
          materialsFound: { ...this.summary.materialsFound },
          scrollsFound: [...this.summary.scrollsFound],
          gearFound: [...this.summary.gearFound],
        },
        log: this.log.slice(0, 14),
      };
    }
  }

  return { RaidEngine };
});
