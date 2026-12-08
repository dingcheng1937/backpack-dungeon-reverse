#!/usr/bin/env node
/* ============================================================
 * extraction_mvp/tests/extraction_gate.js —— 18 大项四层自动化无头门禁
 *
 * 严格遵循 docs/DEV_WORKFLOW_GUIDE.md Phase 5：
 *   L1 (1~3)  · 9 类深审计 100% 零白板 + 配方全闭包 + 贴图 100% 命中 + 科技树无环校验
 *   L2 (4~16) · 高压开局/蓝图锁定/铁剑教程/保底掉落顺序/科技调控掉率/探索即时合成/
 *               50%&65%折旧拆解/战中用药&应急撤离/战败防软锁/遗物槽门控/空洞包裹/SHA-256篡改检测
 *   L3 (17)   · 同种子字节级确定性验证
 *   L4 (18)   · 20 种子三策略蒙特卡洛生存压力与成长分化门禁
 * ============================================================ */
"use strict";

const crypto = require("crypto");
const zlib = require("zlib");
const fs = require("fs");
const path = require("path");

const EffectRegistryKit = require("../../portable_kit/lib/effect_registry.js");
const SaveKit = require("../../portable_kit/lib/save.js");
const RNGKit = require("../../portable_kit/lib/rng.js");

const itemsData = require("../data/items_and_recipes.json");
const techTreeData = require("../data/tech_tree.json");
const zonesConfig = require("../data/zones_and_config.json");
const { ExtractionController } = require("../core/extraction_controller.js");

let pass = 0;
let fail = 0;

function check(name, cond, detail) {
  if (cond) {
    pass += 1;
    console.log(`PASS [${String(pass + fail).padStart(2, "0")}] ${name}${detail ? " | " + detail : ""}`);
  } else {
    fail += 1;
    console.error(`FAIL [${String(pass + fail).padStart(2, "0")}] ${name}${detail ? " | " + detail : ""}`);
  }
}

function makeCtrl(seed) {
  return new ExtractionController({
    itemsData,
    techTreeData,
    zonesConfig,
    seed: seed || "ext-gate-001",
  });
}

function fastForwardBattle(ctrl, maxSteps) {
  const limit = maxSteps || 1500;
  for (let i = 0; i < limit && ctrl.activeBattle && ctrl.activeBattle.getStateName() === "running"; i++) {
    ctrl.activeBattle.step(0.05);
  }
  return ctrl.activeBattle ? ctrl.activeBattle.getStateName() : null;
}

// ==================== L1 · 数据与零白板契约审计 (1~3) ====================
const audit = EffectRegistryKit.auditItemCoverage(itemsData.itemsById, { deep: true });
check(
  "L1-01 活跃物品池 9 类全字段深度覆盖率 === 100%（零白板）",
  audit.deepSupportedCount === audit.total && audit.materialCount === 8 && itemsData.activeGearIds.length === 67,
  `深度 ${audit.deepSupportedCount}/${audit.total} (原素材 ${audit.materialCount} + 成品 ${itemsData.activeGearIds.length})`
);

const recipeById = new Map(itemsData.recipes.map((r) => [r.resultId, r]));
const allGearHaveRecipe = itemsData.activeGearIds.every((id) => recipeById.has(id));
const allIngExist = itemsData.recipes.every((r) => r.ingredients.every((ing) => Boolean(itemsData.itemsById[ing])));
const allSalvageValid = itemsData.recipes.every((r) => Array.isArray(r.salvageRootMaterials) && r.salvageRootMaterials.length >= 2);
const origManifest = require("../../original_restore/data/asset_manifest.json");
const missingTex = itemsData.activeGearIds.filter((id) => !origManifest.items[id]);
check(
  "L1-02 全量 67 成品配方闭包、根原素材拆解表与原版贴图 100% 命中",
  allGearHaveRecipe && allIngExist && allSalvageValid && missingTex.length === 0,
  `配方=${itemsData.recipes.length} 缺贴图=${missingTex.length}`
);

// 科技树无环与全覆盖校验
const techMap = new Map(techTreeData.nodes.map((n) => [n.id, n]));
let dagOk = true;
const visited = new Set();
const dfs = (id, stack) => {
  if (stack.has(id)) { dagOk = false; return; }
  if (visited.has(id)) return;
  stack.add(id);
  const n = techMap.get(id);
  for (const r of (n && n.requires) || []) dfs(r, stack);
  stack.delete(id);
  visited.add(id);
};
for (const n of techTreeData.nodes) dfs(n.id, new Set());
const techCovered = new Set(["iron_sword"]);
for (const n of techTreeData.nodes) for (const rid of n.unlockRecipes) techCovered.add(rid);
const uncoveredByTech = itemsData.activeGearIds.filter((id) => !techCovered.has(id));
check(
  "L1-03 四分支 12 节点科技树 DAG 无环且 100% 覆盖全部 67 件成品配方",
  dagOk && techTreeData.nodes.length === 12 && uncoveredByTech.length === 0,
  `节点=${techTreeData.nodes.length} 未覆盖=${uncoveredByTech.length}`
);

// ==================== L2 · 机制与边界专项回归 (4~16) ====================
// 04 高压开局不变式
{
  const ctrl = makeCtrl("l2-open");
  const st = ctrl.getState();
  check(
    "L2-04 高压开局不变式（60 HP / 40 耐力 / 5 格小包 / 0 武器 / 仅解锁铁剑蓝图 / 教程素材）",
    st.playerMaxHp === 60 &&
    st.bonuses.maxStamina === 40 &&
    st.board.activeCells === 5 &&
    st.board.containers.items.length === 0 &&
    st.recipeProgress.unlocked === 1 &&
    ctrl.recipeManager.isUnlocked("iron_sword") &&
    st.base.materialBank.mat_iron === 2 &&
    st.base.materialBank.mat_wood === 1,
    `HP=${st.playerMaxHp} 格=${st.board.activeCells} 蓝图=${st.recipeProgress.unlocked}/${st.recipeProgress.total}`
  );
}

// 05 蓝图锁定强拦截（持有全原料但未解锁不能合成）
{
  const ctrl = makeCtrl("l2-lock");
  ctrl.base.addMaterial("mat_water", 3);
  ctrl.base.addMaterial("mat_herb", 3);
  const visible = ctrl.getCraftableRecipes({ showAll: true }).map((r) => r.resultId);
  const blocked = ctrl.craftRecipe("health_potion_small");
  check(
    "L2-05 蓝图未解锁强拦截（持有泉水+草药在解锁前不可见且不可合成生命药水）",
    !visible.includes("health_potion_small") && !blocked.ok && blocked.errorCode === "RECIPE_LOCKED",
    `errorCode=${blocked.errorCode}`
  );
}

// 06 教程闭环：合成铁剑 → 摆入 5 格包 → 贴合外圈触发孔 → 出发
{
  const ctrl = makeCtrl("l2-tut");
  const t1 = ctrl.getTutorialProgress();
  const c = ctrl.craftRecipe("iron_sword", { autoPlace: true });
  const t3 = ctrl.getTutorialProgress();
  const raid = ctrl.startRaid("zone_1");
  check(
    "L2-06 教程闭环（铁剑合成 → 自动落位贴合球道触发孔 → 合法出发探索）",
    t1.step === 1 && c.ok && c.autoPlaced && ctrl.countActiveTrackTriggers() >= 1 && t3.step === 3 && raid.ok && ctrl.phase === "explore",
    `触发孔=${ctrl.countActiveTrackTriggers()} 阶段=${ctrl.phase}`
  );
}

// 07 前期固定保底配方队列顺序精确校验
{
  const ctrl = makeCtrl("l2-pity");
  const rng = new RNGKit.RNG("pity-seq");
  const zone1 = zonesConfig.zones[0];
  const bon = ctrl.base.getEffectiveBonuses();
  const got = [];
  for (let i = 0; i < 4; i++) {
    const r = ctrl.recipeManager.rollBlueprintDrop(rng, "battle", zone1, bon, { forcePity: true });
    if (r.dropped) got.push(r.recipeId);
  }
  const expected = ["health_potion_small", "pocket_bag", "buckler", "despair_blade"];
  check(
    "L2-07 前期保底配方顺序精确（生命药水 → 便携口袋 → 圆盾 → 短刀）",
    JSON.stringify(got) === JSON.stringify(expected),
    `实得=${got.join(" → ")}`
  );
}

// 08 探索途中现场即时合成（仅扣随身物资，绝不偷扣基地材料库）
{
  const ctrl = makeCtrl("l2-field-craft");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  ctrl.recipeManager.unlock("health_potion_small", "test");
  ctrl.base.addMaterial("mat_water", 5);
  ctrl.base.addMaterial("mat_herb", 5);
  ctrl.startRaid("zone_1");
  // 随身没有草药/泉水，即使基地有 5 份也必须合成失败
  const failInRaid = ctrl.craftRecipe("health_potion_small");
  // 放入随身储物格后立刻能现场合成
  ctrl.board.addAcquiredItem("mat_water", "storage");
  ctrl.board.addAcquiredItem("mat_herb", "storage");
  const okInRaid = ctrl.craftRecipe("health_potion_small", { autoPlace: true });
  check(
    "L2-08 探索现场即时合成隔离基地库（无随身料被拒，搜到随身料立即可合）",
    !failInRaid.ok && okInRaid.ok && ctrl.base.materialBank.mat_water === 5 && ctrl.base.materialBank.mat_herb === 5,
    `基地泉水仍为 ${ctrl.base.materialBank.mat_water}`
  );
}

// 09 基地 50% 折旧拆解与「淬火熔炉」65% 拆解精确验算
{
  const ctrl = makeCtrl("l2-salvage");
  // 双头剑根素材 = 2*(2铁+1木) = 6 份 -> 50% 返 3 份；65% = floor(6*0.65) = 3；再测饮血剑 = (2铁+1木)+(火+晶+草) = 6 份；特级血药 = 4*(水+草) = 8 份 -> 50%返4 / 65%返5！
  const w1 = ctrl.base.addToWarehouse("premium_health_potion");
  const s50 = ctrl.salvageItem("warehouse", w1.uid);
  // 解锁 forge_1 + forge_2 提升拆解率至 65%
  for (const mid of itemsData.rawMaterialIds) ctrl.base.addMaterial(mid, 20);
  ctrl.researchTech("forge_1");
  ctrl.researchTech("forge_2");
  const w2 = ctrl.base.addToWarehouse("premium_health_potion");
  const s65 = ctrl.salvageItem("warehouse", w2.uid);
  check(
    "L2-09 基地折旧拆解（基础 50% 返 4/8，淬火熔炉 65% 返 5/8，防刷料守恒）",
    s50.ok && s50.yieldIds.length === 4 && s65.ok && s65.yieldIds.length === 5 && ctrl.base.getEffectiveBonuses().salvageRate === 0.65,
    `50%返=${s50.yieldIds.length} 65%返=${s65.yieldIds.length}`
  );
}

// 10 科技树调控配方掉率与高阶稀有度分布统计验证
{
  const zone2 = zonesConfig.zones[1];
  const simDrop = (unlockedArcane) => {
    let totalDrops = 0;
    let highTier = 0;
    for (let s = 0; s < 40; s++) {
      const c = makeCtrl(`drop-${s}`);
      c.recipeManager.pityIndex = 99; // 跳过保底测试稳态掉率
      for (const mid of itemsData.rawMaterialIds) c.base.addMaterial(mid, 30);
      for (const tid of unlockedArcane) c.researchTech(tid);
      const bon = c.base.getEffectiveBonuses();
      const rng = new RNGKit.RNG(`roll-${s}`);
      for (let k = 0; k < 10; k++) {
        const res = c.recipeManager.rollBlueprintDrop(rng, "scavenge", zone2, bon);
        if (res.dropped) {
          totalDrops += 1;
          if (res.tier === "rare" || res.tier === "epic") highTier += 1;
        }
      }
    }
    return { totalDrops, highTier, highRatio: totalDrops ? highTier / totalDrops : 0 };
  };
  const baseStat = simDrop([]);
  const techStat = simDrop(["arcane_1", "arcane_2", "arcane_3"]);
  check(
    "L2-10 基地「秘典测绘」科技显著抬升配方掉率与高阶 RARE/EPIC 占比",
    techStat.totalDrops > baseStat.totalDrops && techStat.highRatio > baseStat.highRatio + 0.20,
    `Lv0 掉${baseStat.totalDrops}次(高阶${Math.round(baseStat.highRatio * 100)}%) → Lv3 掉${techStat.totalDrops}次(高阶${Math.round(techStat.highRatio * 100)}%)`
  );
}

// 11 科技树全链路解锁属性、储物格、遗物 3×2→5×3 与区域 1→4
{
  const ctrl = makeCtrl("l2-tech-caps");
  const initBon = ctrl.base.getEffectiveBonuses();
  const denyZone2 = ctrl.selectZone("zone_2");
  // 3×2 遗物槽时尝试放 (4, 1)（1×2 占 (4,1)-(4,2)）必须被拒；5×3 解锁后应成功
  const relAdd = ctrl.board.addAcquiredItem("rough_battle_banner", "temporary");
  const denyRelic = ctrl.placeRelicFromTray("temporary", relAdd.item.uid, 4, 1, 0);

  for (const mid of itemsData.rawMaterialIds) ctrl.base.addMaterial(mid, 50);
  for (const n of techTreeData.nodes) ctrl.researchTech(n.id);
  const fullBon = ctrl.base.getEffectiveBonuses();
  const okZone4 = ctrl.selectZone("zone_4");
  const okRelic = ctrl.placeRelicFromTray("temporary", relAdd.item.uid, 4, 1, 0);
  check(
    "L2-11 科技树成长闭环（HP 60→120 / 储物 8→22 / 遗物 3×2→5×3 / 区域 1→4 / 全蓝图解锁）",
    !denyZone2.ok && !denyRelic.ok &&
    initBon.maxHp === 60 && fullBon.maxHp === 120 &&
    fullBon.storageCapacity === 22 &&
    fullBon.relicCols === 5 && fullBon.relicRows === 3 &&
    okZone4.ok && okRelic.ok &&
    ctrl.recipeManager.getProgress().unlocked === 67,
    `HP ${initBon.maxHp}→${fullBon.maxHp} 储物 ${initBon.storageCapacity}→${fullBon.storageCapacity} 蓝图 ${ctrl.recipeManager.getProgress().unlocked}/67`
  );
}

// 12 战中消耗品快捷服用（支持随身储物格血药即时回血）
{
  const ctrl = makeCtrl("l2-battle-pot");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  const pot = ctrl.board.addAcquiredItem("health_potion_small", "storage").item;
  ctrl.startRaid("zone_1");
  ctrl._startNodeBattle({ type: "battle", depth: 1, encounter: zonesConfig.zones[0].encounters[1], isBoss: false });
  ctrl.activeBattle.engine.player.hp = 25;
  const useRes = ctrl.useBattleConsumable(pot.uid);
  const afterHp = ctrl.activeBattle.engine.player.hp;
  check(
    "L2-12 战中快捷服用随身消耗品即时回血并扣减库存",
    useRes.ok && afterHp > 25 && !ctrl.board.containers.storage.some((x) => x.uid === pot.uid),
    `HP 25→${afterHp}`
  );
}

// 13 战中应急撤离（保住已装武器、损耗部分随身行囊、最低留 1 HP）
{
  const ctrl = makeCtrl("l2-emg-retreat");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  for (let i = 0; i < 5; i++) ctrl.board.addAcquiredItem("mat_iron", "storage");
  ctrl.startRaid("zone_1");
  ctrl._startNodeBattle({ type: "battle", depth: 1, encounter: zonesConfig.zones[0].encounters[1], isBoss: false });
  ctrl.activeBattle.engine.player.hp = 5;
  const ret = ctrl.emergencyRetreatBattle();
  check(
    "L2-13 战中应急撤离（保住铁剑、未装行囊按 40% 损耗丢 2 留 3、安全返城不暴毙）",
    ret.ok && ctrl.phase === "extract_summary" &&
    ctrl.board.containers.items.some((x) => x.id === "iron_sword") &&
    ret.lostItems.length === 2 && ret.materialCount === 3,
    `丢=${ret.lostItems.length} 留入库=${ret.materialCount}`
  );
}

// 14 战败清空风险区但 100% 保留基地/科技/蓝图/遗物保险栏 + 无装防软锁应急包
{
  const ctrl = makeCtrl("l2-defeat");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  ctrl.recipeManager.unlock("health_potion_small", "test");
  ctrl.base.addMaterial("mat_stone", 7);
  ctrl.base.addToWarehouse("buckler");
  const rel = ctrl.board.addAcquiredItem("rough_battle_banner", "storage").item;
  ctrl.placeRelicFromTray("storage", rel.uid, 0, 0, 0);
  ctrl.startRaid("zone_1");
  ctrl._startNodeBattle({ type: "battle", depth: 1, encounter: zonesConfig.zones[0].encounters[1], isBoss: false });
  ctrl.activeBattle.engine.player.hp = 0;
  ctrl.activeBattle.engine._checkBattleEnd();
  const res = ctrl.settleBattleResult();
  check(
    "L2-14 战败清空风险背包，100% 保留基地材料/仓库/蓝图/遗物保险栏并触发防软锁应急包",
    res.ok && res.outcome === "defeat" &&
    ctrl.board.containers.items.length === 0 &&
    ctrl.board.containers.relics.length === 1 &&
    ctrl.base.materialBank.mat_stone === 7 &&
    ctrl.base.warehouse.length === 1 &&
    ctrl.recipeManager.isUnlocked("health_potion_small") &&
    res.emergencyKitGranted === true &&
    ctrl.base.materialBank.mat_iron >= 2 && ctrl.base.materialBank.mat_wood >= 1,
    `清空=${res.wipedCount} 应急补发=${res.emergencyKitGranted}`
  );
}

// 15 双层包裹硬约束：空洞包裹 void_interlayer 排除球道 + 非空包裹拦截 + Undo/Redo
{
  const ctrl = makeCtrl("l2-void-undo");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  const beforeEdges = ctrl.board.tracks[0].length;
  const beforeCells = ctrl.board.getActiveCellCount();
  const vb = ctrl.board.addAcquiredItem("void_interlayer", "temporary").item;
  const placed = ctrl.board.placeFromTray("temporary", vb.uid, 6, 3, 0);
  const afterEdges = ctrl.board.tracks[0].length;
  const afterCells = ctrl.board.getActiveCellCount();
  // 尝试移动含铁剑的布包必须被拦截
  const starterBagUid = ctrl.board.containers.bags[0].uid;
  const denyMove = ctrl.board.moveOnBoard(starterBagUid, 1, 1, 0);
  // Undo / Redo
  const undoOk = ctrl.board.undo().ok && ctrl.board.getActiveCellCount() === beforeCells;
  const redoOk = ctrl.board.redo().ok && ctrl.board.getActiveCellCount() === afterCells;
  check(
    "L2-15 双层约束（空洞包裹加格不增球道、非空包裹禁移、Undo/Redo 无损）",
    placed.ok && afterCells === beforeCells + 2 && afterEdges === beforeEdges && !denyMove.ok && undoOk && redoOk,
    `格 ${beforeCells}→${afterCells} 球道边恒为 ${afterEdges}`
  );
}

// ==================== L2-16 & L3-17 & L4-18 (Async for SHA-256) ====================
(async () => {
  // 16 SHA-256 防篡改存档往返与篡改拒绝
  {
    const adapter = SaveKit.nodeAdapter(zlib, crypto);
    const ctrl = makeCtrl("l2-save");
    ctrl.craftRecipe("iron_sword", { autoPlace: true });
    ctrl.base.addMaterial("mat_crystal", 9);
    ctrl.recipeManager.unlock("pocket_bag", "test");
    const savedStr = await ctrl.exportSaveString(adapter);
    const tampered = savedStr.replace(/"payload":"([^"]{5})/, '"payload":"XXXXX');

    const ctrl2 = makeCtrl("other-seed");
    const badRes = await ctrl2.importSaveString(tampered, adapter);
    const goodRes = await ctrl2.importSaveString(savedStr, adapter);
    check(
      "L2-16 SHA-256 防篡改存档往返无损且任意篡改即拒绝",
      !badRes.ok && goodRes.ok &&
      ctrl2.base.materialBank.mat_crystal === 9 &&
      ctrl2.recipeManager.isUnlocked("pocket_bag") &&
      ctrl2.board.containers.items.some((x) => x.id === "iron_sword"),
      `存档长度=${savedStr.length}`
    );
  }

  // L3-17 同种子字节级确定性
  {
    const runSeq = (seed) => {
      const c = makeCtrl(seed);
      c.craftRecipe("iron_sword", { autoPlace: true });
      c.startRaid("zone_1");
      for (let step = 0; step < 3 && (c.phase === "explore" || c.phase === "loot"); step++) {
        if (c.phase === "loot") { c.claimAllLoot(); c.finishLootAndContinue(); }
        const n = c.advanceRaidStep();
        if (!n.ok) break;
        if (c.phase === "loot") { c.claimAllLoot(); c.finishLootAndContinue(); }
        else if (c.phase === "explore" && n.node.type === "camp") { c.resolveCampChoice("rest"); }
        else if (c.phase === "battle") {
          fastForwardBattle(c);
          c.settleBattleResult();
          if (c.phase === "loot") { c.claimAllLoot(); c.finishLootAndContinue(); }
        }
      }
      if (c.phase === "explore" || c.phase === "loot") {
        c.extractSafely();
        c.returnToBaseAfterSummary();
      }
      return JSON.stringify(c.serializeSave());
    };
    const r1 = runSeq("det-seed-777");
    const r2 = runSeq("det-seed-777");
    check(
      "L3-17 同种子字节级确定性（连续两遍完整探索/战斗/撤离序列化 100% 字节全等）",
      r1 === r2 && r1.length > 200,
      `JSON 字节=${r1.length}`
    );
  }

  // L4-18 20 种子三策略蒙特卡洛生存压力与成长分化门禁
  {
    const SEEDS = 20;

    // 策略 A：高压测试——不合成武器（或仅合铁剑）硬莽不撤离不喝药，连续冲节点直到倒下或打穿区域 1
    let stratADeaths = 0;
    let stratANoSwordDeaths = 0;
    for (let i = 0; i < SEEDS; i++) {
      // A0: 不合成铁剑直接赤手空拳硬冲（验证教程合成的必要性）
      const c0 = makeCtrl(`mc-a0-${i}`);
      c0.startRaid("zone_1");
      for (let s = 0; s < 6 && (c0.phase === "explore" || c0.phase === "loot"); s++) {
        if (c0.phase === "loot") { c0.claimAllLoot(); c0.finishLootAndContinue(); }
        const n = c0.advanceRaidStep();
        if (!n.ok) break;
        if (c0.phase === "battle") {
          fastForwardBattle(c0);
          c0.settleBattleResult();
        } else if (c0.phase === "explore" && n.node.type === "camp") {
          c0.resolveCampChoice("rest");
        }
      }
      if (c0.phase === "defeat_summary") stratANoSwordDeaths += 1;

      // A1: 只合 1 把初始铁剑、不喝药不撤离一直硬冲 8 个节点
      const c1 = makeCtrl(`mc-a1-${i}`);
      c1.craftRecipe("iron_sword", { autoPlace: true });
      c1.startRaid("zone_1");
      for (let s = 0; s < 10 && (c1.phase === "explore" || c1.phase === "loot"); s++) {
        if (c1.phase === "loot") { c1.claimAllLoot(); c1.finishLootAndContinue(); }
        // 清理临时区防卡住
        while (c1.board.containers.temporary.length > 0) c1.discardItem("temporary", c1.board.containers.temporary[0].uid);
        const n = c1.advanceRaidStep();
        if (!n.ok) break;
        if (c1.phase === "battle") {
          fastForwardBattle(c1);
          c1.settleBattleResult();
        } else if (c1.phase === "explore" && n.node.type === "camp") {
          c1.resolveCampChoice("forage");
        }
      }
      if (c1.phase === "defeat_summary") stratADeaths += 1;
    }

    // 策略 B：懂得合成铁剑+血药并及时撤离（6 趟），但绝不建基地科技树
    let stratBRecipes = 0;
    let stratBMaxZone = 0;
    let stratBMats = 0;
    // 策略 C：完整搜—合—打—撤—建闭环（8 趟，拆解多余成品、积极建设四分支科技树、扩包叠装、冲击高区）
    let stratCRecipes = 0;
    let stratCTechs = 0;
    let stratCMaxZone = 0;
    let stratCSurvivalRaids = 0;

    function autoEquipCraft(ctrl, preferIds) {
      for (const rid of preferIds) {
        if (!ctrl.recipeManager.isUnlocked(rid)) continue;
        const avail = ctrl.getCraftableRecipes({ showAll: false }).find((r) => r.resultId === rid && r.canCraft);
        if (!avail) continue;
        const r = ctrl.craftRecipe(rid, { autoPlace: true });
        if (r.ok && !r.autoPlaced) {
          // 若是消耗品放储物格备战
          const def = ctrl.itemsById[rid];
          if (def && def.type === "consumable" && ctrl.canStoreInPouch(1)) {
            ctrl.moveTempToStorage(r.inst.uid);
          } else {
            // 放不下则撤回存入仓库或丢弃
            if (ctrl.phase === "base") ctrl.moveBoardOrPouchToWarehouse("temporary", r.inst.uid);
            else ctrl.discardItem("temporary", r.inst.uid);
          }
        }
      }
    }

    function runRaidSmart(ctrl, zoneId, maxSteps) {
      if (!ctrl.startRaid(zoneId).ok) return;
      for (let s = 0; s < maxSteps && (ctrl.phase === "explore" || ctrl.phase === "loot"); s++) {
        if (ctrl.phase === "loot") { ctrl.claimAllLoot(); ctrl.finishLootAndContinue(); }
        // 清理临时区溢出物
        while (ctrl.board.containers.temporary.length > 0) {
          const it = ctrl.board.containers.temporary[0];
          const fit = ctrl.board.findFirstFitOnBoard(it.id);
          if (fit && ctrl.itemsById[it.id].type !== "material") {
            ctrl.board.placeFromTray("temporary", it.uid, fit.x, fit.y, fit.rotation);
          } else if (ctrl.canStoreInPouch(1)) {
            ctrl.moveTempToStorage(it.uid);
          } else {
            ctrl.discardItem("temporary", it.uid);
          }
        }
        // 探索中低血先吃随身血药或现场合血药
        if (ctrl.playerHp < ctrl.playerMaxHp * 0.65) {
          autoEquipCraft(ctrl, ["health_potion_small"]);
          const pot = ctrl.board.containers.storage.find((x) => x.id === "health_potion_small");
          if (pot) ctrl.useFieldConsumable("storage", pot.uid);
        }
        // 血量危险或储物快满则见好就收安全撤离
        if (s >= 2 && (ctrl.playerHp < ctrl.playerMaxHp * 0.50 || ctrl.board.containers.storage.length >= ctrl.base.getEffectiveBonuses().storageCapacity - 1)) {
          ctrl.extractSafely();
          break;
        }
        const n = ctrl.advanceRaidStep();
        if (!n.ok) break;
        if (ctrl.phase === "explore" && n.node.type === "camp") {
          ctrl.resolveCampChoice(ctrl.playerHp < ctrl.playerMaxHp * 0.8 ? "rest" : "forage");
        } else if (ctrl.phase === "battle") {
          // 战中半血喝血药，残血应急撤离
          let aborted = false;
          for (let t = 0; t < 1500 && ctrl.activeBattle.getStateName() === "running"; t++) {
            ctrl.activeBattle.step(0.05);
            const p = ctrl.activeBattle.engine.player;
            if (p.hp < p.maxHp * 0.55) {
              const pot = ctrl.board.containers.storage.find((x) => x.id === "health_potion_small" || x.id === "advanced_health_potion");
              if (pot) ctrl.useBattleConsumable(pot.uid);
            }
            if (p.hp < p.maxHp * 0.22 && ctrl.activeBattle.getStateName() === "running") {
              ctrl.emergencyRetreatBattle();
              aborted = true;
              break;
            }
          }
          if (!aborted) ctrl.settleBattleResult();
        }
      }
      if (ctrl.phase === "explore" || ctrl.phase === "loot") ctrl.extractSafely();
      if (ctrl.phase === "extract_summary" || ctrl.phase === "defeat_summary") ctrl.returnToBaseAfterSummary();
    }

    for (let i = 0; i < SEEDS; i++) {
      // B: 不建科技，6 趟安全搜撤
      const cb = makeCtrl(`mc-b-${i}`);
      cb.craftRecipe("iron_sword", { autoPlace: true });
      for (let r = 0; r < 6; r++) {
        if (!cb.board.containers.items.some((x) => x.id === "iron_sword")) cb.craftRecipe("iron_sword", { autoPlace: true });
        runRaidSmart(cb, "zone_1", 4);
      }
      stratBRecipes += cb.recipeManager.getProgress().unlocked;
      stratBMaxZone += cb.base.stats.bestZoneIndex;
      stratBMats += cb.base.getTotalMaterialCount();

      // C: 完整闭环，10 趟搜打撤建
      const cc = makeCtrl(`mc-c-${i}`);
      cc.craftRecipe("iron_sword", { autoPlace: true });
      for (let r = 0; r < 10; r++) {
        // 拆解仓库冗余成品换素材
        while (cc.base.warehouse.length > 0) cc.salvageItem("warehouse", cc.base.warehouse[0].uid);
        // 优先建设基地科技树（按推荐顺序）
        const order = ["arcane_1", "pack_1", "alchemy_1", "forge_1", "arcane_2", "pack_2", "alchemy_2", "forge_2", "arcane_3", "pack_3", "alchemy_3", "forge_3"];
        for (const tid of order) cc.researchTech(tid);
        // 扩包与补装（缺武器或有富余素材时升级装备）
        const hasWeapon = cc.board.containers.items.some((x) => cc.itemsById[x.id]?.type === "weapon");
        if (!hasWeapon) autoEquipCraft(cc, ["iron_sword", "despair_blade"]);
        if (cc.base.unlockedTechIds.size >= 2) {
          autoEquipCraft(cc, ["pocket_bag", "leather_bag", "despair_blade", "buckler", "whetstone", "rough_battle_banner", "health_potion_small"]);
        } else {
          autoEquipCraft(cc, ["health_potion_small"]);
        }
        const unlockedZones = cc.base.getEffectiveBonuses().unlockedZones;
        const targetZone = unlockedZones.includes("zone_2") && cc.playerMaxHp >= 75
          ? "zone_2"
          : "zone_1";
        runRaidSmart(cc, targetZone, 5);
      }
      stratCRecipes += cc.recipeManager.getProgress().unlocked;
      stratCTechs += cc.base.unlockedTechIds.size;
      stratCMaxZone += cc.base.stats.bestZoneIndex;
      stratCSurvivalRaids += cc.base.stats.raidsExtracted + cc.base.stats.raidsEmergencyExtracted;
    }

    const avgBRec = +(stratBRecipes / SEEDS).toFixed(1);
    const avgCRec = +(stratCRecipes / SEEDS).toFixed(1);
    const avgCTech = +(stratCTechs / SEEDS).toFixed(1);
    const avgBZone = +(stratBMaxZone / SEEDS).toFixed(2);
    const avgCZone = +(stratCMaxZone / SEEDS).toFixed(2);
    const a0Rate = Math.round((stratANoSwordDeaths / SEEDS) * 100);
    const a1Rate = Math.round((stratADeaths / SEEDS) * 100);

    check(
      "L4-18 20 种子三策略蒙特卡洛（高压生存压力 + 科技树/蓝图/区域全面分化）",
      a0Rate >= 90 && a1Rate >= 70 && avgCRec > avgBRec + 8 && avgCTech >= 3.0 && avgCZone > avgBZone,
      `A0赤手死=${a0Rate}% A1硬莽死=${a1Rate}% | B(不建科技)蓝图均=${avgBRec} 区=${avgBZone} | C(搜打撤建)蓝图均=${avgCRec} 科技均=${avgCTech} 区=${avgCZone}`
    );
  }

  console.log(`\n[extraction_gate] 汇总：${pass} PASS / ${fail} FAIL`);
  if (fail > 0) process.exitCode = 1;
})();
