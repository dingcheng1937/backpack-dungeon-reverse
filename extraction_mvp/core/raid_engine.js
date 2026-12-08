/* ============================================================
 * extraction_mvp/core/raid_engine.js —— 地牢搜打撤节点探索引擎（零 DOM）
 *
 * 职责：
 *   - 选定区域进入探索，按确定性子流推进节点（搜刮素材矿脉 / 遭遇战 / 休整营地 / 区域 Boss）
 *   - 与 RecipeManager 联动产出原素材、保底/科技调控配方卷轴与少量直出成品
 *   - 记录本趟出征的风险战利品、已解锁新配方与推进深度，供安全撤离/战败结算使用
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
        nodeWeights: { scavenge: 42, battle: 44, camp: 14 },
        battleWeightBonusPerStep: 5,
      };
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
      this.pendingLoot = []; // [{ uid?, id, kind: "material"|"gear" }]
      this.pendingRecipes = []; // [{ recipeId, name, isPity }]
      this.log = [];
      this.summary = {
        zoneId: this.zone.id,
        zoneName: this.zone.name,
        maxDepthReached: this.depth,
        stepsCleared: 0,
        battlesWon: 0,
        materialsFound: {},
        recipesLearned: [],
        gearFound: [],
        bossDefeated: false,
      };
    }

    _pushLog(text, kind) {
      this.log.unshift({ step: this.totalSteps, depth: this.depth, text, kind: kind || "info" });
      if (this.log.length > 40) this.log.length = 40;
    }

    _rollMaterials(minCount, maxCount) {
      const count = this.rng.nextInt(minCount, maxCount);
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
      const filtered = pool.filter((e) => e.id !== this.lastEncounterId);
      const picked = this.rng.choice(filtered.length ? filtered : pool);
      this.lastEncounterId = picked.id;
      return picked;
    }

    _rollDirectGear(depthBonus) {
      const chance = Math.min(0.6, (this.zone.directGearChance || 0.08) + (depthBonus || 0));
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
          depth: this.depth,
          encounter: this.zone.bossEncounter,
          title: `【区域守关 Boss】${this.zone.bossEncounter.name}`,
        };
        this._pushLog(`遭遇守关 Boss：${this.zone.bossEncounter.name}！`, "boss");
        return this.currentNode;
      }

      // 首趟第 1 步固定给搜刮矿脉（拿素材+保底血药蓝图），第 2 步固定给首场遭遇战（检验铁剑与 60 HP 生存压力）
      let nodeType;
      if (this.raidIndex === 1 && this.totalSteps === 1) {
        nodeType = "scavenge";
      } else if (this.raidIndex === 1 && this.totalSteps === 2) {
        nodeType = "battle";
      } else {
        const w = this.pacing.nodeWeights || { scavenge: 42, battle: 44, camp: 14 };
        const weighted = [
          { type: "scavenge", weight: w.scavenge },
          { type: "battle", weight: w.battle + (this.totalSteps - 1) * (this.pacing.battleWeightBonusPerStep || 5) },
          { type: "camp", weight: this.totalSteps === 1 ? 0 : w.camp },
        ];
        nodeType = this.rng.weighted(weighted).type;
      }

      if (nodeType === "scavenge") {
        const [minM, maxM] = this.zone.scavengeMatCount || [2, 3];
        const depthExtra = this.depth > this.startDepth ? 1 : 0;
        const mats = this._rollMaterials(minM + depthExtra, maxM + depthExtra);
        const bp = recipeManager.rollBlueprintDrop(this.rng, "scavenge", this.zone, techBonuses, {
          forcePity: this.raidIndex === 1 && this.totalSteps === 1,
        });
        const items = mats.map((id) => ({ id, kind: "material" }));
        if (bp.allUnlocked && bp.fallbackMaterial) {
          items.push({ id: bp.fallbackMaterial, kind: "material" });
        }
        const gear = this._rollDirectGear(depthExtra * 0.04);
        if (gear) items.push({ id: gear, kind: "gear" });

        const recipes = [];
        if (bp.dropped) {
          recipes.push({ recipeId: bp.recipeId, name: bp.recipe.name, isPity: bp.isPity });
          this.summary.recipesLearned.push(bp.recipeId);
        }

        this.pendingLoot = items;
        this.pendingRecipes = recipes;
        this.summary.stepsCleared += 1;
        this.currentNode = {
          type: "scavenge",
          depth: this.depth,
          title: `深度 ${this.depth} · 发现原素材矿脉`,
          items,
          recipes,
        };
        const matNames = mats.map((id) => this.itemsById[id]?.name || id).join("、");
        const bpText = recipes.length ? `，并破译新配方【${recipes[0].name}】！` : "";
        this._pushLog(`搜刮矿脉获得：${matNames}${bpText}`, recipes.length ? "recipe" : "loot");
        return this.currentNode;
      }

      if (nodeType === "camp") {
        this.summary.stepsCleared += 1;
        this.currentNode = {
          type: "camp",
          depth: this.depth,
          title: `深度 ${this.depth} · 隐蔽石窟营地`,
          resolved: false,
        };
        this._pushLog(`发现隐蔽营地，可休整回血或采集草药泉水。`, "camp");
        return this.currentNode;
      }

      // battle（首趟第 2 步从入门前两组抽取，让 60 HP 单铁剑可惊险取胜并体会安全撤离；后续节点全池开放）
      const isStarterFight = this.raidIndex === 1 && this.totalSteps === 2 && this.zone.index === 1;
      const enc = isStarterFight
        ? this.rng.choice((this.zone.encounters || []).slice(0, 2))
        : this._pickEncounter();
      if (isStarterFight && enc) this.lastEncounterId = enc.id;
      this.currentNode = {
        type: "battle",
        isBoss: false,
        depth: this.depth,
        encounter: enc,
        title: `深度 ${this.depth} · 遭遇 ${enc.name}`,
      };
      this._pushLog(`遭遇敌群：${enc.name}！`, "battle");
      return this.currentNode;
    }

    // 战斗胜利生成战利品（原素材 + 高概率配方卷轴 + 少量直出成品）
    resolveBattleVictoryLoot(recipeManager, techBonuses, isBoss) {
      const [minM, maxM] = this.zone.battleMatCount || [2, 3];
      const bonus = (isBoss ? 2 : 0) + (this.depth > this.startDepth ? 1 : 0);
      const mats = this._rollMaterials(minM + bonus, maxM + bonus);
      const items = mats.map((id) => ({ id, kind: "material" }));

      const bp = recipeManager.rollBlueprintDrop(this.rng, "battle", this.zone, techBonuses, {
        guaranteed: Boolean(isBoss),
      });
      const recipes = [];
      if (bp.dropped) {
        recipes.push({ recipeId: bp.recipeId, name: bp.recipe.name, isPity: bp.isPity });
        this.summary.recipesLearned.push(bp.recipeId);
      } else if (bp.allUnlocked && bp.fallbackMaterial) {
        items.push({ id: bp.fallbackMaterial, kind: "material" });
      }

      const gear = this._rollDirectGear(isBoss ? 0.45 : 0.05);
      if (gear) items.push({ id: gear, kind: "gear" });

      this.summary.battlesWon += 1;
      this.summary.stepsCleared += 1;
      if (isBoss) this.summary.bossDefeated = true;

      this.pendingLoot = items;
      this.pendingRecipes = recipes;
      const bpText = recipes.length ? `，习得配方【${recipes[0].name}】！` : "";
      this._pushLog(`战斗胜利！缴获 ${mats.length} 份原素材${gear ? " + 1 件成品" : ""}${bpText}`, recipes.length ? "recipe" : "win");
      return { items, recipes, isBoss: Boolean(isBoss) };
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
        this.pendingRecipes = [];
        this._pushLog(`营地采集：获得草药与泉水，顺带恢复 ${heal} HP。`, "camp");
        return { ok: true, choice, heal, items: this.pendingLoot };
      }
      const heal = Math.max(8, Math.round(maxHp * (campHealPct || 0.25)));
      this._pushLog(`营地休整：恢复 ${heal} HP。`, "camp");
      return { ok: true, choice: "rest", heal, items: [] };
    }

    snapshot() {
      return {
        zoneId: this.zone.id,
        zoneName: this.zone.name,
        zoneIndex: this.zone.index,
        depth: this.depth,
        maxDepth: this.zone.maxDepth,
        stepInDepth: this.stepInDepth,
        stepsPerDepth: this.stepsPerDepth,
        totalSteps: this.totalSteps,
        currentNode: this.currentNode ? {
          type: this.currentNode.type,
          isBoss: Boolean(this.currentNode.isBoss),
          depth: this.currentNode.depth,
          title: this.currentNode.title,
          resolved: Boolean(this.currentNode.resolved),
          encounterName: this.currentNode.encounter ? this.currentNode.encounter.name : null,
        } : null,
        pendingLoot: this.pendingLoot.map((x) => ({ ...x })),
        pendingRecipes: this.pendingRecipes.map((x) => ({ ...x })),
        summary: {
          ...this.summary,
          materialsFound: { ...this.summary.materialsFound },
          recipesLearned: [...this.summary.recipesLearned],
          gearFound: [...this.summary.gearFound],
        },
        log: this.log.slice(0, 14),
      };
    }
  }

  return { RaidEngine };
});
