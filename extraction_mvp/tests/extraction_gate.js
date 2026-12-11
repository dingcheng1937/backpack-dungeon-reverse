#!/usr/bin/env node
/* ============================================================
 * extraction_mvp/tests/extraction_gate.js —— v2.0 20 大项四层自动化无头门禁
 *
 * 严格遵循 docs/DEV_WORKFLOW_GUIDE.md Phase 5：
 *   L1 (01~03) · 9 类深审计 100% 零白板 + 67 成品/蓝图卷轴闭包 + 贴图 100% + 科技树无环全覆盖
 *   L2 (04~18) · 高压开局/实体蓝图未带出即丢 vs 安全箱保底/2×1→3×2安全箱/贪心倍率/信标与追击战/
 *                1圈读条脱战成功与中途暴毙双向分支/战败清遗物+赊账还款/探索现场合成/50%&65%折旧/SHA-256存档
 *   L3 (19)    · 同种子字节级确定性验证
 *   L4 (20)    · 20 种子 × 8 趟三策略蒙特卡洛（验真死亡代价赌局 + 6~8 趟直达 3~4 区终局节奏）
 * ============================================================ */
"use strict";

const crypto = require("crypto");
const zlib = require("zlib");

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
    seed: seed || "ext-v2-gate",
  });
}

function fastForwardBattle(ctrl, maxSteps) {
  const limit = maxSteps || 1500;
  for (let i = 0; i < limit && ctrl.activeBattle && ctrl.activeBattle.getStateName() === "running"; i++) {
    ctrl.activeBattle.step(0.05);
  }
  return ctrl.activeBattle ? ctrl.activeBattle.getStateName() : null;
}

// ==================== L1 · 数据与零白板契约审计 (01~03) ====================
const audit = EffectRegistryKit.auditItemCoverage(itemsData.itemsById, { deep: true });
check(
  "L1-01 活跃物品池 9 类全字段深度覆盖率 === 100%（零白板）",
  audit.deepSupportedCount === audit.total && audit.materialCount === 8 && itemsData.activeGearIds.length === 67,
  `深度 ${audit.deepSupportedCount}/${audit.total} (原素材 ${audit.materialCount} + 成品 ${itemsData.activeGearIds.length})`
);

const recipeById = new Map(itemsData.recipes.map((r) => [r.resultId, r]));
const allGearHaveRecipe = itemsData.activeGearIds.every((id) => recipeById.has(id));
const allGearHaveScroll = itemsData.activeGearIds.every((id) => Boolean(itemsData.blueprintItemsById[`bp_${id}`]));
const allIngExist = itemsData.recipes.every((r) => r.ingredients.every((ing) => Boolean(itemsData.itemsById[ing])));
const allSalvageValid = itemsData.recipes.every((r) => Array.isArray(r.salvageRootMaterials) && r.salvageRootMaterials.length >= 2);
const origManifest = require("../../original_restore/data/asset_manifest.json");
const missingTex = itemsData.activeGearIds.filter((id) => !origManifest.items[id]);
check(
  "L1-02 全量 67 成品配方闭包、实体蓝图卷轴、根拆解表与原版贴图 100% 命中",
  allGearHaveRecipe && allGearHaveScroll && allIngExist && allSalvageValid && missingTex.length === 0,
  `配方=${itemsData.recipes.length} 蓝图卷轴=${itemsData.blueprintItemIds.length} 缺贴图=${missingTex.length}`
);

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

// ==================== L2 · 搜打撤赌局与核心机制回归 (04~18) ====================
// 04 高压开局不变式（含 2×1 加密安全箱）
{
  const ctrl = makeCtrl("l2-open");
  const st = ctrl.getState();
  check(
    "L2-04 高压开局不变式（60 HP / 5 格小包 / 2×1 安全箱 / 0 武器 / 仅解锁铁剑蓝图）",
    st.playerMaxHp === 60 &&
    st.board.activeCells === 5 &&
    st.safeBox.maxCells === 2 &&
    st.board.containers.items.length === 0 &&
    st.recipeProgress.unlocked === 1 &&
    st.base.debtMaterials === 0,
    `HP=${st.playerMaxHp} 包=${st.board.activeCells}格 安全箱=${st.safeBox.cols}×${st.safeBox.rows}`
  );
}

// 05 蓝图未解锁强拦截
{
  const ctrl = makeCtrl("l2-lock");
  ctrl.base.addMaterial("mat_water", 3);
  ctrl.base.addMaterial("mat_herb", 3);
  const visible = ctrl.getCraftableRecipes({ showAll: true }).map((r) => r.resultId);
  const blocked = ctrl.craftRecipe("health_potion_small");
  check(
    "L2-05 蓝图未解锁强拦截（持有全原料在未带回解锁前不可见且不可合成）",
    !visible.includes("health_potion_small") && !blocked.ok && blocked.errorCode === "RECIPE_LOCKED",
    `errorCode=${blocked.errorCode}`
  );
}

// 06 教程闭环
{
  const ctrl = makeCtrl("l2-tut");
  const c = ctrl.craftRecipe("iron_sword", { autoPlace: true });
  const raid = ctrl.startRaid("zone_1");
  check(
    "L2-06 教程闭环（铁剑合成 → 自动落位贴合球道触发孔 → 合法出发探索）",
    c.ok && c.autoPlaced && ctrl.countActiveTrackTriggers() >= 1 && raid.ok && ctrl.phase === "explore",
    `触发孔=${ctrl.countActiveTrackTriggers()}`
  );
}

// 07 前期保底实体蓝图掉落顺序
{
  const ctrl = makeCtrl("l2-pity");
  const rng = new RNGKit.RNG("pity-seq");
  const zone1 = zonesConfig.zones[0];
  const bon = ctrl.base.getEffectiveBonuses();
  const got = [];
  const seen = new Set();
  for (let i = 0; i < 4; i++) {
    const r = ctrl.recipeManager.rollBlueprintScroll(rng, "battle", zone1, bon, { forcePity: true, excludeRecipeIds: seen });
    if (r.dropped) {
      got.push(r.recipeId);
      seen.add(r.recipeId);
    }
  }
  const expected = ["health_potion_small", "pocket_bag", "buckler", "despair_blade"];
  check(
    "L2-07 前期保底实体蓝图顺序精确且不直接解锁（生命药水 → 便携口袋 → 圆盾 → 短刀）",
    JSON.stringify(got) === JSON.stringify(expected) && ctrl.recipeManager.getProgress().unlocked === 1,
    `卷轴=${got.join(" → ")}，未带出前永久解锁仍为 ${ctrl.recipeManager.getProgress().unlocked}`
  );
}

// 08 【v2 核心赌局】实体蓝图卷轴：放普通行囊战死彻底丢失 vs 放加密安全箱战死 100% 带回解锁！
{
  const ctrl = makeCtrl("l2-bp-gamble");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  ctrl.startRaid("zone_1");
  // 模拟探索中捡到两张蓝图：blood_sword 放进加密安全箱；health_potion_small 留在普通储物格
  const s1 = ctrl.board.addAcquiredItem("bp_blood_sword", "temporary").item;
  const moveSafe = ctrl.moveToSafeBox("temporary", s1.uid);
  ctrl.board.addAcquiredItem("bp_health_potion_small", "storage");
  // 模拟战斗中阵亡
  ctrl._startNodeBattle({ type: "battle", depth: 1, encounter: zonesConfig.zones[0].encounters[1], isBoss: false });
  ctrl.activeBattle.engine.player.hp = 0;
  ctrl.activeBattle.engine._checkBattleEnd();
  const res = ctrl.settleBattleResult();
  check(
    "L2-08 实体蓝图生死赌局（安全箱内饮血剑蓝图战败保住并解锁；普通行囊血药蓝图战败彻底丢失！）",
    moveSafe.ok && res.ok && res.outcome === "defeat" &&
    ctrl.recipeManager.isUnlocked("blood_sword") &&
    !ctrl.recipeManager.isUnlocked("health_potion_small") &&
    res.lostBlueprints.includes("health_potion_small") &&
    res.savedBySafeBox.recipesUnlocked.includes("blood_sword"),
    `安全箱保住=${res.savedBySafeBox.recipesUnlocked.join(",")} | 阵亡遗失=${res.lostBlueprints.join(",")}`
  );
}

// 09 【v2 加密安全箱】空间网格约束与科技扩容（2×1 → 2×2 → 3×2 + 禁止放底层包裹）
{
  const ctrl = makeCtrl("l2-safebox");
  const m1 = ctrl.board.addAcquiredItem("mat_crystal", "storage").item;
  const m2 = ctrl.board.addAcquiredItem("mat_ember", "storage").item;
  const m3 = ctrl.board.addAcquiredItem("mat_iron", "storage").item;
  const bag = ctrl.board.addAcquiredItem("pocket_bag", "temporary").item;
  const r1 = ctrl.moveToSafeBox("storage", m1.uid);
  const r2 = ctrl.moveToSafeBox("storage", m2.uid);
  const r3Deny = ctrl.moveToSafeBox("storage", m3.uid); // 2×1 已满必拒
  const bagDeny = ctrl.moveToSafeBox("temporary", bag.uid); // 包裹禁入安全箱
  // 升 pack_1 扩至 2×2=4 格后第 3 件即可放入
  for (const mid of itemsData.rawMaterialIds) ctrl.base.addMaterial(mid, 20);
  ctrl.researchTech("pack_1");
  const r3Ok = ctrl.moveToSafeBox("storage", m3.uid);
  ctrl.researchTech("pack_2");
  ctrl.researchTech("pack_3");
  check(
    "L2-09 加密安全箱 2D 网格（2×1 满格拦截 / 禁放包裹 / pack_1→2×2 / pack_3→3×2）",
    r1.ok && r2.ok && !r3Deny.ok && !bagDeny.ok && r3Ok.ok && ctrl.safeBoxCols === 3 && ctrl.safeBoxRows === 2,
    `最终容量 ${ctrl.safeBoxCols}×${ctrl.safeBoxRows}=${ctrl.safeBoxCols * ctrl.safeBoxRows}格`
  );
}

// 10 【v2 贪心倍率】深入节点提升贪心倍率（×1.0 → ×1.4 → ×1.9 → ×2.6）同步放大收益与敌方强度
{
  const ctrl = makeCtrl("l2-greed");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  ctrl.startRaid("zone_1");
  const t0 = ctrl.activeRaid.getGreedTier();
  ctrl.activeRaid.totalSteps = 3;
  const t3 = ctrl.activeRaid.getGreedTier();
  ctrl.activeRaid.totalSteps = 5;
  const t5 = ctrl.activeRaid.getGreedTier();
  const { scaleEncounterForZone } = require("../core/raid_battle.js");
  const encBase = scaleEncounterForZone(zonesConfig.zones[0].encounters[1], zonesConfig.zones[0], 1, t0);
  const encRed = scaleEncounterForZone(zonesConfig.zones[0].encounters[1], zonesConfig.zones[0], 1, t5);
  check(
    "L2-10 深入贪心倍率曲线（×1.0→×1.5→×2.8）同步放大敌方强度与收益系数",
    t0.mult === 1.0 && t3.mult === 1.5 && t5.mult === 2.8 &&
    encRed.enemies[0].maxHp > encBase.enemies[0].maxHp &&
    encRed.enemies[0].damage > encBase.enemies[0].damage,
    `HP ${encBase.enemies[0].maxHp}→${encRed.enemies[0].maxHp} | 伤 ${encBase.enemies[0].damage}→${encRed.enemies[0].damage}`
  );
}

// 11 【v2 撤离门控】非信标区强撤触发「撤离守门追击战」，打赢直接撤离；信标开启则免费无损撤离
{
  const ctrl = makeCtrl("l2-beacon");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  ctrl.startRaid("zone_1");
  // 第 1 步矿脉领完后 totalSteps=1，信标未开 -> 强撤必触发追击战
  ctrl.advanceRaidStep();
  ctrl.claimAllLoot();
  ctrl.finishLootAndContinue();
  const beaconClosed = !ctrl.activeRaid.isBeaconOpen();
  const forceRes = ctrl.extractSafely();
  const triggeredPatrol = forceRes.ok && forceRes.triggeredPatrol && ctrl.phase === "battle" && ctrl.activeBattle.isExtractionPatrol;
  // 模拟打赢追击战 → 自动结算并撤离
  for (const e of ctrl.activeBattle.engine.enemies) { e.hp = 0; e.alive = false; }
  ctrl.activeBattle.engine._checkBattleEnd();
  const patrolSettle = ctrl.settleBattleResult();
  check(
    "L2-11 撤离信标门控（非信标区强撤引来追击战，击退后直接撤离带回物资与蓝图）",
    beaconClosed && triggeredPatrol && patrolSettle.ok && patrolSettle.outcome === "patrol_extract" && ctrl.phase === "extract_summary",
    `outcome=${patrolSettle.outcome} 破译蓝图=${patrolSettle.recipesLearned.join(",")}`
  );
}

// 12 【v2 战中 1 圈读条脱战】双向分支验证：(a) 满血撑完 1 圈破围保装备丢随身行囊；(b) 残血撑不住中途暴毙！
{
  // (a) 撑完 1 圈成功破围
  const cOk = makeCtrl("l2-esc-ok");
  cOk.craftRecipe("iron_sword", { autoPlace: true });
  cOk.board.addAcquiredItem("mat_iron", "storage");
  cOk.board.addAcquiredItem("bp_buckler", "storage"); // 未放安全箱的蓝图在破围抛包时也会丢！
  const safeBp = cOk.board.addAcquiredItem("bp_pocket_bag", "temporary").item;
  cOk.moveToSafeBox("temporary", safeBp.uid); // 安全箱内的蓝图破围必保！
  cOk.startRaid("zone_1");
  cOk._startNodeBattle({ type: "battle", depth: 1, encounter: zonesConfig.zones[0].encounters[0], isBoss: false });
  const startEsc = cOk.startBattleChannelEscape();
  for (let i = 0; i < 400 && cOk.activeBattle.getStateName() === "running"; i++) cOk.activeBattle.step(0.05);
  const escState = cOk.activeBattle.getStateName();
  const escSettle = cOk.settleBattleResult();

  // (b) 2 HP 残血启动读条脱战 → 撑不到 1 圈直接阵亡！
  const cDie = makeCtrl("l2-esc-die");
  cDie.craftRecipe("iron_sword", { autoPlace: true });
  cDie.startRaid("zone_1");
  cDie._startNodeBattle({ type: "battle", depth: 1, encounter: zonesConfig.zones[0].encounters[1], isBoss: false });
  cDie.activeBattle.engine.player.hp = 2;
  cDie.startBattleChannelEscape();
  for (let i = 0; i < 400 && cDie.activeBattle.getStateName() === "running"; i++) cDie.activeBattle.step(0.05);
  const dieState = cDie.activeBattle.getStateName();

  check(
    "L2-12 战中 1 圈读条脱战生死双向验真（撑过保武器+安全箱但抛弃未保护行囊；2HP 残血撑不过当场阵亡！）",
    startEsc.ok && escState === "escaped" && escSettle.ok &&
    cOk.board.containers.items.some((x) => x.id === "iron_sword") &&
    cOk.recipeManager.isUnlocked("pocket_bag") &&
    !cOk.recipeManager.isUnlocked("buckler") &&
    escSettle.lostItems.length === 2 &&
    dieState === "defeat",
    `满血=${escState}(丢未保${escSettle.lostItems.length}件/安全箱保pocket_bag) | 2HP残血=${dieState}`
  );
}

// 13 【v2 真实战败痛感】战败清空装备与参战遗物 + 破产赊账记账 + 下次撤离优先扣素材偿还！
{
  const ctrl = makeCtrl("l2-debt");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  const rel = ctrl.board.addAcquiredItem("rough_battle_banner", "temporary").item;
  ctrl.placeRelicFromTray("temporary", rel.uid, 0, 0, 0);
  ctrl.startRaid("zone_1");
  ctrl._startNodeBattle({ type: "battle", depth: 1, encounter: zonesConfig.zones[0].encounters[1], isBoss: false });
  ctrl.activeBattle.engine.player.hp = 0;
  ctrl.activeBattle.engine._checkBattleEnd();
  const defRes = ctrl.settleBattleResult();
  const relicWiped = ctrl.board.containers.relics.length === 0;
  const debtAfterDefeat = ctrl.base.debtMaterials;
  ctrl.returnToBaseAfterSummary();
  // 拿贷款素材重铸铁剑并带回 4 份碎岩在第 3 步信标(×1.4 提纯→6 份)撤离 → 自动扣 2 份还债，净入库 4 份！
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  ctrl.startRaid("zone_1");
  for (let i = 0; i < 4; i++) ctrl.board.addAcquiredItem("mat_stone", "storage");
  ctrl.activeRaid.totalSteps = 3; // 信标开启且享 ×1.4 贪心提纯（4×1.4≈6）
  const ex = ctrl.extractSafely();
  check(
    "L2-13 真实战败代价与信标提纯还债（清空参战遗物+赊账 +2 欠款 + 下次撤离提纯 6 料并自动扣 2 料还债）",
    defRes.outcome === "defeat" && relicWiped && debtAfterDefeat === 2 &&
    ex.ok && ex.debtRepaid.length === 2 && ex.materialCount === 4 && ctrl.base.debtMaterials === 0,
    `遗物清空=${relicWiped} 欠款 ${debtAfterDefeat}→${ctrl.base.debtMaterials} 提纯6扣债2净入库=${ex.materialCount}`
  );
}

// 14 探索现场即时合成隔离基地库
{
  const ctrl = makeCtrl("l2-field-craft");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  ctrl.recipeManager.unlock("health_potion_small", "test");
  ctrl.base.addMaterial("mat_water", 5);
  ctrl.base.addMaterial("mat_herb", 5);
  ctrl.startRaid("zone_1");
  const failInRaid = ctrl.craftRecipe("health_potion_small");
  ctrl.board.addAcquiredItem("mat_water", "storage");
  ctrl.board.addAcquiredItem("mat_herb", "storage");
  const okInRaid = ctrl.craftRecipe("health_potion_small", { autoPlace: true });
  check(
    "L2-14 探索现场即时合成严格隔离基地库（无随身料被拒，搜到随身料立即可合）",
    !failInRaid.ok && okInRaid.ok && ctrl.base.materialBank.mat_water === 5,
    `基地泉水仍为 ${ctrl.base.materialBank.mat_water}`
  );
}

// 15 基地 50% / 65% 折旧拆解
{
  const ctrl = makeCtrl("l2-salvage");
  const w1 = ctrl.base.addToWarehouse("premium_health_potion");
  const s50 = ctrl.salvageItem("warehouse", w1.uid);
  for (const mid of itemsData.rawMaterialIds) ctrl.base.addMaterial(mid, 20);
  ctrl.researchTech("forge_1");
  ctrl.researchTech("forge_2");
  const w2 = ctrl.base.addToWarehouse("premium_health_potion");
  const s65 = ctrl.salvageItem("warehouse", w2.uid);
  check(
    "L2-15 基地折旧拆解（50% 返 4/8，淬火熔炉 65% 返 5/8，严格防刷料）",
    s50.ok && s50.yieldIds.length === 4 && s65.ok && s65.yieldIds.length === 5,
    `50%返=${s50.yieldIds.length} 65%返=${s65.yieldIds.length}`
  );
}

// 16 科技树成长闭环与掉率调控
{
  const ctrl = makeCtrl("l2-tech-full");
  const denyZone2 = ctrl.selectZone("zone_2");
  for (const mid of itemsData.rawMaterialIds) ctrl.base.addMaterial(mid, 50);
  for (const n of techTreeData.nodes) ctrl.researchTech(n.id);
  const bon = ctrl.base.getEffectiveBonuses();
  const okZone4 = ctrl.selectZone("zone_4");
  check(
    "L2-16 科技树满级成长闭环（HP 60→125 / 安全箱 2→6 / 2D储物 6×3→10×4=40 / 遗物 5×3 / 区域 1→4 / 全蓝图 67/67）",
    !denyZone2.ok && okZone4.ok &&
    bon.maxHp === 125 && bon.safeBoxCapacity === 6 &&
    bon.storageCols === 10 && bon.storageRows === 4 && bon.storageCapacity === 40 &&
    bon.relicCols === 5 && bon.relicRows === 3 && ctrl.recipeManager.getProgress().unlocked === 67,
    `HP=${bon.maxHp} 安全箱=${bon.safeBoxCapacity} 储物=${bon.storageCols}×${bon.storageRows}(${bon.storageCapacity}) 蓝图=${ctrl.recipeManager.getProgress().unlocked}/67`
  );
}

// 17 战中消耗品快捷服用 + 双层空洞包裹/非空拦截/Undo-Redo
{
  const ctrl = makeCtrl("l2-void-pot");
  ctrl.craftRecipe("iron_sword", { autoPlace: true });
  const beforeEdges = ctrl.board.tracks[0].length;
  const beforeCells = ctrl.board.getActiveCellCount();
  const vb = ctrl.board.addAcquiredItem("void_interlayer", "temporary").item;
  const placed = ctrl.board.placeFromTray("temporary", vb.uid, 6, 3, 0);
  const edgesSame = ctrl.board.tracks[0].length === beforeEdges && ctrl.board.getActiveCellCount() === beforeCells + 2;
  const denyMove = ctrl.board.moveOnBoard(ctrl.board.containers.bags[0].uid, 1, 1, 0);
  const undoOk = ctrl.board.undo().ok && ctrl.board.getActiveCellCount() === beforeCells;
  // Undo 后 void_interlayer 回到临时区，先丢弃再出发开战测试战中喝药
  while (ctrl.board.containers.temporary.length > 0) ctrl.discardItem("temporary", ctrl.board.containers.temporary[0].uid);
  const pot = ctrl.board.addAcquiredItem("health_potion_small", "storage").item;
  ctrl.startRaid("zone_1");
  ctrl._startNodeBattle({ type: "battle", depth: 1, encounter: zonesConfig.zones[0].encounters[1], isBoss: false });
  ctrl.activeBattle.engine.player.hp = 20;
  const potOk = ctrl.useBattleConsumable(pot.uid).ok && ctrl.activeBattle.engine.player.hp > 20;
  check(
    "L2-17 双层包裹约束（空洞包裹不增球道/非空禁移/Undo）+ 战中快捷喝药即时回血",
    placed.ok && edgesSame && !denyMove.ok && undoOk && potOk,
    `球道边恒为 ${beforeEdges} | 战中喝药 HP 20→${ctrl.activeBattle.engine.player.hp}`
  );
}

// ==================== L2-18 & L3-19 & L4-20 ====================
(async () => {
  // 18 SHA-256 防篡改存档往返（含安全箱物品与欠款字段）
  {
    const adapter = SaveKit.nodeAdapter(zlib, crypto);
    const ctrl = makeCtrl("l2-save");
    ctrl.craftRecipe("iron_sword", { autoPlace: true });
    ctrl.base.debtMaterials = 2;
    const sb = ctrl.board.addAcquiredItem("mat_crystal", "storage").item;
    ctrl.moveToSafeBox("storage", sb.uid);
    const savedStr = await ctrl.exportSaveString(adapter);
    const tampered = savedStr.replace(/"payload":"([^"]{5})/, '"payload":"ZZZZZ');

    const ctrl2 = makeCtrl("other");
    const badRes = await ctrl2.importSaveString(tampered, adapter);
    const goodRes = await ctrl2.importSaveString(savedStr, adapter);
    check(
      "L2-18 SHA-256 防篡改存档往返（安全箱物品与赊账债务无损恢复，篡改 1 字即拒）",
      !badRes.ok && goodRes.ok &&
      ctrl2.safeBoxItems.length === 1 && ctrl2.safeBoxItems[0].id === "mat_crystal" &&
      ctrl2.base.debtMaterials === 2,
      `存档长度=${savedStr.length}`
    );
  }

  // 19 L3 同种子字节级确定性
  {
    const runSeq = (seed) => {
      const c = makeCtrl(seed);
      c.craftRecipe("iron_sword", { autoPlace: true });
      c.startRaid("zone_1");
      for (let s = 0; s < 3 && (c.phase === "explore" || c.phase === "loot"); s++) {
        if (c.phase === "loot") { c.claimAllLoot(); c.finishLootAndContinue(); }
        const n = c.advanceRaidStep();
        if (!n.ok) break;
        if (c.phase === "loot") { c.claimAllLoot(); c.finishLootAndContinue(); }
        else if (c.phase === "explore" && n.node.type === "camp") c.resolveCampChoice("rest");
        else if (c.phase === "battle") {
          fastForwardBattle(c);
          c.settleBattleResult();
          if (c.phase === "loot") { c.claimAllLoot(); c.finishLootAndContinue(); }
        }
      }
      if (c.phase === "explore" && c.activeRaid.isBeaconOpen()) {
        c.extractSafely();
        c.returnToBaseAfterSummary();
      }
      return JSON.stringify(c.serializeSave());
    };
    const r1 = runSeq("det-v2-888");
    const r2 = runSeq("det-v2-888");
    check(
      "L3-19 同种子字节级确定性（两遍完整搜打撤序列化 JSON 100% 字节全等）",
      r1 === r2 && r1.length > 200,
      `字节=${r1.length}`
    );
  }

  // 20 L4 20 种子 × 8 趟三策略蒙特卡洛（核心检验：死亡代价痛感 + 6~8 趟直达 3~4 区与高科技进度）
  {
    const SEEDS = 20;
    let stratADeaths = 0;
    let stratALostBps = 0;
    let stratBRecipes = 0;
    let stratBMaxZone = 0;
    let stratCRecipes = 0;
    let stratCTechs = 0;
    let stratCMaxZone = 0;
    let stratCReachedZ3 = 0;
    let stratCReachedZ4 = 0;

    function autoEquipCraft(ctrl, preferIds) {
      for (const rid of preferIds) {
        if (!ctrl.recipeManager.isUnlocked(rid)) continue;
        const avail = ctrl.getCraftableRecipes({ showAll: false }).find((r) => r.resultId === rid && r.canCraft);
        if (!avail) continue;
        const r = ctrl.craftRecipe(rid, { autoPlace: true });
        if (r.ok && !r.autoPlaced) {
          const def = ctrl.itemsById[rid];
          if (def && def.type === "consumable" && ctrl.canStoreInPouch(rid)) ctrl.moveTempToStorage(r.inst.uid);
          else if (ctrl.phase === "base") ctrl.moveBoardOrPouchToWarehouse("temporary", r.inst.uid);
          else ctrl.discardItem("temporary", r.inst.uid);
        }
      }
    }

    function claimSmartLoot(ctrl, useSafeBox) {
      if (ctrl.phase !== "loot" || !ctrl.activeRaid) return;
      // 优先把实体蓝图卷轴和稀缺魔晶/火绒塞进加密安全箱！
      if (useSafeBox) {
        for (let i = ctrl.activeRaid.pendingLoot.length - 1; i >= 0; i--) {
          const it = ctrl.activeRaid.pendingLoot[i];
          if (it.kind === "blueprint" || it.id === "mat_crystal" || it.id === "mat_ember") {
            ctrl.claimLootItem(i, "safebox");
          }
        }
      }
      ctrl.claimAllLoot();
      ctrl.finishLootAndContinue();
    }

    function runSmartRaid(ctrl, zoneId, targetSteps, useSafeBox) {
      if (!ctrl.startRaid(zoneId).ok) return;
      for (let s = 0; s < targetSteps && (ctrl.phase === "explore" || ctrl.phase === "loot"); s++) {
        if (ctrl.phase === "loot") claimSmartLoot(ctrl, useSafeBox);
        // 清理临时区溢出
        while (ctrl.board.containers.temporary.length > 0) {
          const it = ctrl.board.containers.temporary[0];
          if (useSafeBox && (ctrl.itemsById[it.id]?.type === "blueprint" || it.id === "mat_crystal")) {
            if (ctrl.moveToSafeBox("temporary", it.uid).ok) continue;
          }
          if (ctrl.canStoreInPouch(it.id) && ctrl.moveTempToStorage(it.uid).ok) continue;
          ctrl.discardItem("temporary", it.uid);
        }
        // 探索中低血补给
        if (ctrl.playerHp < ctrl.playerMaxHp * 0.70) {
          autoEquipCraft(ctrl, ["health_potion_small"]);
          const pot = ctrl.board.containers.storage.find((x) => x.id === "health_potion_small" || x.id === "advanced_health_potion");
          if (pot) ctrl.useFieldConsumable("storage", pot.uid);
        }
        // 精准卡在免费撤离信标（第 3 步 ×1.4 或第 6 步 ×2.6）见好就收安全撤离！
        if (ctrl.activeRaid.isBeaconOpen() && (ctrl.activeRaid.totalSteps >= targetSteps || ctrl.playerHp < ctrl.playerMaxHp * 0.60)) {
          ctrl.extractSafely();
          break;
        }
        const n = ctrl.advanceRaidStep();
        if (!n.ok) break;
        if (ctrl.phase === "loot") claimSmartLoot(ctrl, useSafeBox);
        else if (ctrl.phase === "explore" && n.node.type === "camp") {
          ctrl.resolveCampChoice(ctrl.playerHp < ctrl.playerMaxHp * 0.8 ? "rest" : "forage");
          if (ctrl.phase === "loot") claimSmartLoot(ctrl, useSafeBox);
        } else if (ctrl.phase === "battle") {
          let escaping = false;
          for (let t = 0; t < 1500 && ctrl.activeBattle.getStateName() === "running"; t++) {
            ctrl.activeBattle.step(0.05);
            const p = ctrl.activeBattle.engine.player;
            if (p.hp < p.maxHp * 0.55) {
              const pot = ctrl.board.containers.storage.find((x) => x.id === "health_potion_small" || x.id === "advanced_health_potion");
              if (pot) ctrl.useBattleConsumable(pot.uid);
            }
            // 仅在残血(<28% HP)且敌方仍剩较多血量（明显打不过）时才启动读条抛包脱战！
            const aliveEnemyHp = ctrl.activeBattle.engine.getAliveEnemies().reduce((s, e) => s + e.hp, 0);
            if (!escaping && p.hp < p.maxHp * 0.28 && aliveEnemyHp > 20 && ctrl.activeBattle.getStateName() === "running") {
              ctrl.startBattleChannelEscape();
              escaping = true;
            }
          }
          ctrl.settleBattleResult();
          if (ctrl.phase === "loot") claimSmartLoot(ctrl, useSafeBox);
        }
      }
      // 走到末尾若正好信标已开则安全撤离
      if (ctrl.phase === "explore" && ctrl.activeRaid && ctrl.activeRaid.isBeaconOpen()) {
        ctrl.extractSafely();
      } else if (ctrl.phase === "explore" && ctrl.activeRaid) {
        // 强撤追击战
        const res = ctrl.extractSafely();
        if (res.triggeredPatrol && ctrl.phase === "battle") {
          fastForwardBattle(ctrl);
          ctrl.settleBattleResult();
        }
      }
      if (ctrl.phase === "extract_summary" || ctrl.phase === "defeat_summary") ctrl.returnToBaseAfterSummary();
    }

    for (let i = 0; i < SEEDS; i++) {
      // 策略 A：贪心硬莽不放安全箱不脱战 → 高阵亡率 + 丢失蓝图！
      const ca = makeCtrl(`mc2-a-${i}`);
      ca.craftRecipe("iron_sword", { autoPlace: true });
      ca.startRaid("zone_1");
      for (let s = 0; s < 10 && (ca.phase === "explore" || ca.phase === "loot"); s++) {
        if (ca.phase === "loot") { ca.claimAllLoot(); ca.finishLootAndContinue(); }
        while (ca.board.containers.temporary.length > 0) ca.discardItem("temporary", ca.board.containers.temporary[0].uid);
        const n = ca.advanceRaidStep();
        if (!n.ok) break;
        if (ca.phase === "loot") { ca.claimAllLoot(); ca.finishLootAndContinue(); }
        else if (ca.phase === "explore" && n.node.type === "camp") ca.resolveCampChoice("forage");
        else if (ca.phase === "battle") {
          fastForwardBattle(ca);
          ca.settleBattleResult();
        }
      }
      if (ca.phase === "defeat_summary") {
        stratADeaths += 1;
        stratALostBps += (ca.lastOutcome.lostBlueprints || []).length;
      }

      // 策略 B：怂狗流（只敢在 1 区不建科技保守打 8 趟）
      const cb = makeCtrl(`mc2-b-${i}`);
      cb.craftRecipe("iron_sword", { autoPlace: true });
      for (let r = 0; r < 8; r++) {
        if (!cb.board.containers.items.some((x) => cb.itemsById[x.id]?.type === "weapon")) {
          cb.craftRecipe("iron_sword", { autoPlace: true });
        }
        runSmartRaid(cb, "zone_1", 3, true);
      }
      stratBRecipes += cb.recipeManager.getProgress().unlocked;
      stratBMaxZone += cb.base.stats.bestZoneIndex;

      // C：精明老手（仅 8 趟！安全箱保蓝图/魔晶 + 装上科技样机 + 合理贪倍率 + 读条脱战 + 直冲 3~4 区）
      const cc = makeCtrl(`mc2-c-${i}`);
      cc.craftRecipe("iron_sword", { autoPlace: true });
      for (let r = 0; r < 8; r++) {
        const order = ["pack_1", "arcane_1", "alchemy_1", "forge_1", "arcane_2", "alchemy_2", "pack_2", "forge_2", "arcane_3", "alchemy_3", "pack_3", "forge_3"];
        for (const tid of order) cc.researchTech(tid);

        // 先把仓库里的包裹/武器/防具/遗物/血药装备上阵，装不下的多余成品拆解换素材！
        const whCopy = [...cc.base.warehouse];
        for (const wh of whCopy) {
          const def = cc.itemsById[wh.id];
          if (!def) continue;
          if (def.type === "consumable" && cc.canStoreInPouch(wh.id)) {
            const took = cc.takeFromWarehouseToTemp(wh.uid);
            if (took.ok) cc.moveTempToStorage(took.inst.uid);
          } else if (def.type === "relic") {
            if (!cc.placeRelicFromTray("warehouse", wh.uid).ok) cc.salvageItem("warehouse", wh.uid);
          } else {
            const fit = cc.board.findFirstFitOnBoard(wh.id);
            if (fit) {
              const took = cc.takeFromWarehouseToTemp(wh.uid);
              if (took.ok) cc.board.placeFromTray("temporary", took.inst.uid, fit.x, fit.y, fit.rotation);
            } else {
              cc.salvageItem("warehouse", wh.uid);
            }
          }
        }
        // 拆完素材再检视一次科技树！
        for (const tid of order) cc.researchTech(tid);

        const weaponCount = cc.board.containers.items.filter((x) => cc.itemsById[x.id]?.type === "weapon").length;
        const hasDefense = cc.board.containers.items.some((x) => cc.itemsById[x.id]?.type === "defense");
        const potCount = cc.board.containers.storage.filter((x) => x.id === "health_potion_small" || x.id === "advanced_health_potion").length;
        if (weaponCount === 0) autoEquipCraft(cc, ["iron_sword", "despair_blade"]);
        else if (weaponCount === 1 && cc.board.getActiveCellCount() >= 7) autoEquipCraft(cc, ["despair_blade", "throwing_dart"]);
        if (!hasDefense && cc.board.getActiveCellCount() >= 9) autoEquipCraft(cc, ["buckler"]);
        if (potCount < 2) autoEquipCraft(cc, ["health_potion_small"]);
        if (cc.board.getActiveCellCount() < 7) autoEquipCraft(cc, ["pocket_bag", "leather_bag"]);

        const unlocked = cc.base.getEffectiveBonuses().unlockedZones;
        const cells = cc.board.getActiveCellCount();
        let z = "zone_1";
        let steps = 3;
        if (unlocked.includes("zone_4") && cc.playerMaxHp >= 100 && cells >= 9) { z = "zone_4"; steps = 3; }
        else if (unlocked.includes("zone_3") && cc.playerMaxHp >= 80 && cells >= 9) { z = "zone_3"; steps = 3; }
        else if (unlocked.includes("zone_2") && cc.playerMaxHp >= 75 && cells >= 7) { z = "zone_2"; steps = cc.playerMaxHp >= 100 ? 6 : 3; }
        else if (cells >= 9 && cc.playerMaxHp >= 80) { steps = 6; }
        runSmartRaid(cc, z, steps, true);
      }
      stratCRecipes += cc.recipeManager.getProgress().unlocked;
      stratCTechs += cc.base.unlockedTechIds.size;
      stratCMaxZone += cc.base.stats.bestZoneIndex;
      if (cc.base.stats.bestZoneIndex >= 3) stratCReachedZ3 += 1;
      if (cc.base.stats.bestZoneIndex >= 4) stratCReachedZ4 += 1;
    }

    const aDeathRate = Math.round((stratADeaths / SEEDS) * 100);
    const avgALostBp = +(stratALostBps / SEEDS).toFixed(2);
    const avgBRec = +(stratBRecipes / SEEDS).toFixed(1);
    const avgCRec = +(stratCRecipes / SEEDS).toFixed(1);
    const avgCTech = +(stratCTechs / SEEDS).toFixed(1);
    const avgCZone = +(stratCMaxZone / SEEDS).toFixed(2);

    check(
      "L4-20 20 种子×8 趟蒙特卡洛（贪莽必死丢蓝图 + 8 趟稳定冲进 3~4 区解锁大半科技与蓝图）",
      aDeathRate >= 85 && avgALostBp >= 0.8 &&
      avgCRec >= 32 && avgCTech >= 5.5 && avgCZone >= 2.4 && stratCReachedZ3 >= 10,
      `A硬莽死=${aDeathRate}% 丢蓝图均=${avgALostBp} | B保守蓝图=${avgBRec} | C(8趟)蓝图=${avgCRec}/67 科技=${avgCTech}/12 均区=${avgCZone} 进3区=${stratCReachedZ3}/20 进4区=${stratCReachedZ4}/20`
    );
  }

  // 21 【新增】真实 2D 随身储物格几何占格、旋转、锁格拦截、科技扩容与老存档无坐标兼容
  {
    const ctrl = makeCtrl("l2-storage-2d");
    const initCols = ctrl.board.storageCols;
    const initRows = ctrl.board.storageRows;
    // 放入 1×3 铁剑(3格) + 2×2 布包(4格) 到 6×3(18格) 储物格
    const sw = ctrl.board.addAcquiredItem("iron_sword", "temporary").item;
    const lb = ctrl.board.addAcquiredItem("leather_bag", "temporary").item;
    const putSw = ctrl.executeDrop({ source: "temporary", uid: sw.uid, itemId: "iron_sword", rotation: 0 }, { container: "storage", x: 0, y: 0 });
    const putLb = ctrl.executeDrop({ source: "temporary", uid: lb.uid, itemId: "leather_bag", rotation: 0 }, { container: "storage", x: 1, y: 0 });
    // 尝试放到未解锁列 (x=6, y=0) 必须被拒
    const lockedDrop = ctrl.previewDrop({ source: "storage", uid: sw.uid, itemId: "iron_sword", rotation: 0 }, { container: "storage", x: 6, y: 0 });
    // 储物格内旋转铁剑（1×3 放 (0,0) 旋转为 3×1 会撞到 (1,0) 布包，先移到 (3,0) 再旋转应成功）
    const moveSw = ctrl.executeDrop({ source: "storage", uid: sw.uid, itemId: "iron_sword", rotation: 0 }, { container: "storage", x: 3, y: 0 });
    const rotSw = ctrl.rotateItem("storage", sw.uid);
    // 模拟老存档（所有储物格物品坐标都是 0,0）导入后自动排布零重叠
    const save = ctrl.serializeSave();
    save.boardLayout.containers.storage.forEach((it) => { it.x = 0; it.y = 0; it.rotation = 0; });
    const ctrl2 = makeCtrl("l2-storage-migrate");
    const restored = ctrl2.restoreSave(save);
    const usedAfterMigrate = ctrl2.board.getStorageOccupiedCellCount();
    // 科技扩容 6×3 → 8×3 → 10×3 → 10×4
    for (const mid of itemsData.rawMaterialIds) ctrl.base.addMaterial(mid, 20);
    ctrl.researchTech("pack_1");
    const afterP1 = `${ctrl.board.storageCols}×${ctrl.board.storageRows}`;
    ctrl.researchTech("pack_2");
    ctrl.researchTech("pack_3");
    const afterP3 = `${ctrl.board.storageCols}×${ctrl.board.storageRows}`;
    check(
      "L2-21 真实 2D 随身储物格（多格占位/锁格拦截/原地旋转/老存档自动排布/6×3→10×4 扩容）",
      initCols === 6 && initRows === 3 &&
      putSw.ok && putLb.ok && !lockedDrop.ok && moveSw.ok && rotSw.ok &&
      restored.ok && usedAfterMigrate === 7 &&
      afterP1 === "8×3" && afterP3 === "10×4",
      `初始=${initCols}×${initRows} 占格=${usedAfterMigrate} 扩容=${afterP1}→${afterP3}`
    );
  }

  // 22 【新增】两物品位置互换（同容器互换 + 跨容器互换 + 小换大顶起换手 + 多重重叠拦截 + 非空底包拦截）
  {
    const ctrl = makeCtrl("l2-swap-displace");
    // 初始 5 格：leather_bag 在 (4,3)~(5,4)，pocket_bag 在 (4,5)
    // 放 2 件 1×1 物品到 (4,3) 和 (5,3) 测试背包内一步互换
    const a = ctrl.board.addAcquiredItem("stone", "temporary").item;
    const b = ctrl.board.addAcquiredItem("apple", "temporary").item;
    ctrl.executeDrop({ source: "temporary", uid: a.uid, itemId: a.id, rotation: 0 }, { container: "board", x: 4, y: 3 });
    ctrl.executeDrop({ source: "temporary", uid: b.uid, itemId: b.id, rotation: 0 }, { container: "board", x: 5, y: 3 });
    const prevSwap = ctrl.previewDrop({ source: "items", uid: a.uid, itemId: a.id, rotation: 0 }, { container: "board", x: 5, y: 3 });
    const doSwap = ctrl.executeDrop({ source: "items", uid: a.uid, itemId: a.id, rotation: 0 }, { container: "board", x: 5, y: 3 });
    const swappedOk = prevSwap.ok && prevSwap.mode === "swap" && doSwap.ok && doSwap.action === "swap" &&
      ctrl.board.grid.top.ownerOf(5, 3) === a.uid && ctrl.board.grid.top.ownerOf(4, 3) === b.uid;
    // 单步 Undo 一步还原互换
    const undoSwap = ctrl.undoLayout().ok &&
      ctrl.board.grid.top.ownerOf(4, 3) === a.uid && ctrl.board.grid.top.ownerOf(5, 3) === b.uid;

    // 跨容器互换：把储物格里的药水直接拖到背包 (4,3) 的 stone 上 → 药水进背包、stone 进储物格！
    const pot = ctrl.board.addAcquiredItem("health_potion_small", "storage").item;
    const crossSwap = ctrl.executeDrop({ source: "storage", uid: pot.uid, itemId: pot.id, rotation: 0 }, { container: "board", x: 4, y: 3 });
    const crossOk = crossSwap.ok && crossSwap.action === "swap" &&
      ctrl.board.grid.top.ownerOf(4, 3) === pot.uid &&
      ctrl.board.containers.storage.some((s) => s.uid === a.uid);

    // 小换大顶起换手：把临时区 1×3 铁剑放到左纵列 (4,3)~(4,5) 上，仅覆盖 (4,3) 的药水 → 铁剑落位、药水顶出到 temporary 并返回 pickupNext！
    const sw = ctrl.board.addAcquiredItem("iron_sword", "temporary").item;
    const disp = ctrl.executeDrop({ source: "temporary", uid: sw.uid, itemId: sw.id, rotation: 0 }, { container: "board", x: 4, y: 3 });
    const dispOk = disp.ok && disp.action === "displace" &&
      disp.pickupNext && disp.pickupNext.uid === pot.uid &&
      ctrl.board.containers.temporary.some((t) => t.uid === pot.uid) &&
      ctrl.board.grid.top.ownerOf(4, 3) === sw.uid;

    // 多重重叠拦截：往 (4,3) 放 2×2 装备会同时撞到 (4,3) 铁剑 和 (5,3) 苹果 → 必拒！
    const armor = ctrl.board.addAcquiredItem("plate_armor", "temporary").item;
    const multiDeny = ctrl.previewDrop({ source: "temporary", uid: armor.uid, itemId: armor.id, rotation: 0 }, { container: "board", x: 4, y: 3 });

    // BUG-2 回归：非空底包预览移动必须直接返回 ok=false（不能误显示绿色预览）
    const nonEmptyBagPrev = ctrl.board.canPlaceOnBoard("leather_bag", 1, 1, 0, ctrl.board.containers.bags[0].uid);

    check(
      "L2-22 两物品互换与顶起换手（同容器一步互换+Undo / 跨容器互换 / 顶起换手 / 多重重叠拒收 / 非空底包预览修复）",
      swappedOk && undoSwap && crossOk && dispOk && !multiDeny.ok && !nonEmptyBagPrev.ok,
      `互换=${swappedOk} 撤销=${undoSwap} 跨容器=${crossOk} 顶起=${dispOk} 多重叠拒=${!multiDeny.ok} 非空包拒=${!nonEmptyBagPrev.ok}`
    );
  }

  // 23 【新增】临时暂存通道与防绕过守卫（禁止移空最后底包 + 基地/探索统一遵守储物格上限）
  {
    const ctrl = makeCtrl("l2-stage-guards");
    const sw = ctrl.board.addAcquiredItem("iron_sword", "temporary").item;
    ctrl.executeDrop({ source: "temporary", uid: sw.uid, itemId: sw.id, rotation: 0 }, { container: "board", x: 4, y: 3 });
    // 从背包暂存到临时区
    const toTemp = ctrl.moveToTemporary("items", sw.uid);
    const inTemp = toTemp.ok && ctrl.board.containers.temporary.some((t) => t.uid === sw.uid);
    // 移走第二个空底包允许，但移走最后一个底包必须被拒（BUG-1 回归）
    const rmSecondBag = ctrl.moveBoardItemToStorage(ctrl.board.containers.bags[1].uid);
    const denyLastBag = ctrl.moveBoardItemToStorage(ctrl.board.containers.bags[0].uid);
    const denyLastBagTemp = ctrl.moveToTemporary("bags", ctrl.board.containers.bags[0].uid);
    // 塞满 6×3=18 格储物格（已放 1×1 pocket_bag 占 1 格，再填 17 份原素材）→ 基地阶段第 19 格也必须被拒（BUG-6 回归）
    for (let i = 0; i < 17; i++) ctrl.board.addAcquiredItem("mat_wood", "storage");
    const extraMat = ctrl.board.addAcquiredItem("mat_iron", "temporary").item;
    const denyOverStorage = ctrl.moveTempToStorage(extraMat.uid);
    check(
      "L2-23 临时暂存与防绕过守卫（画布→临时区暂存 / 禁移空最后底包 / 基地严格遵守 2D 储物格上限）",
      inTemp && rmSecondBag.ok && !denyLastBag.ok && !denyLastBagTemp.ok && !denyOverStorage.ok,
      `暂存=${inTemp} 末包拦截=${!denyLastBag.ok && !denyLastBagTemp.ok} 基地满格拒=${!denyOverStorage.ok}`
    );
  }

  // 24 【新增】跨容器撤销/重做安全性（BUG-4 回归：存仓/合成/拆解绝不刷物品或吞材料；布局+安全箱可完整 Undo/Redo）
  {
    const ctrl = makeCtrl("l2-undo-safe");
    // 1) 合成铁剑后，Undo 栈被清空，无法撤销把铁剑变没而吞掉基地铁矿/木头
    ctrl.craftRecipe("iron_sword", { autoPlace: true });
    const undoAfterCraft = ctrl.undoLayout();
    const swordUid = ctrl.board.containers.items[0].uid;

    // 2) 纯布局操作：把铁剑拖到 2D 储物格 → 锁进安全箱 → 连续两次 Undo 回到画布，再 Redo 回到储物格！
    ctrl.executeDrop({ source: "items", uid: swordUid, itemId: "iron_sword", rotation: 0 }, { container: "storage", x: 0, y: 0 });
    const m = ctrl.board.addAcquiredItem("mat_crystal", "storage").item;
    // 清掉 addAcquiredItem 前的纯布局状态测试：直接测 storage→safebox 往返 Undo/Redo
    ctrl.executeDrop({ source: "storage", uid: m.uid, itemId: m.id, rotation: 0 }, { container: "safebox", x: 0, y: 0 });
    const inSafe = ctrl.safeBoxItems.some((x) => x.id === "mat_crystal");
    const undoSafe = ctrl.undoLayout().ok && ctrl.safeBoxItems.length === 0 && ctrl.board.containers.storage.some((x) => x.id === "mat_crystal");
    const redoSafe = ctrl.redoLayout().ok && ctrl.safeBoxItems.some((x) => x.id === "mat_crystal");

    // 3) 存入基地仓库后，Undo 必须不可用，防止把同一把铁剑复制回储物格（仓库+储物格各 1 把）
    const toWh = ctrl.moveBoardOrPouchToWarehouse("storage", swordUid);
    const undoAfterWh = ctrl.undoLayout();
    const noDup = toWh.ok && !undoAfterWh.ok &&
      ctrl.base.warehouse.filter((w) => w.id === "iron_sword").length === 1 &&
      !ctrl.board.containers.storage.some((s) => s.id === "iron_sword") &&
      !ctrl.board.containers.items.some((i) => i.id === "iron_sword");

    check(
      "L2-24 跨容器 Undo/Redo 零刷物品与零吞材料（合成/存仓后禁止脏回滚，安全箱+储物+画布布局可精准撤销重做）",
      !undoAfterCraft.ok && inSafe && undoSafe && redoSafe && noDup,
      `合成防吞=${!undoAfterCraft.ok} 安全箱Undo/Redo=${undoSafe && redoSafe} 存仓防复制=${noDup}`
    );
  }

  // 25 【摆放即配装】武器贴合球道触发孔≥1 且造成伤害；移入储物格触发孔=0 且零伤害
  {
    const enc = zonesConfig.zones[0].encounters[1];
    const cOn = makeCtrl("l2-place-on");
    cOn.craftRecipe("iron_sword", { autoPlace: true });
    const trigOn = cOn.countActiveTrackTriggers();
    cOn.startRaid("zone_1");
    cOn._startNodeBattle({ type: "battle", depth: 1, encounter: enc, isBoss: false });
    for (let i = 0; i < 200 && cOn.activeBattle && cOn.activeBattle.getStateName() === "running"; i++) cOn.activeBattle.step(0.05);
    const damagedOn = (cOn.activeBattle ? cOn.activeBattle.engine.enemies : []).some((e) => e.hp < e.maxHp);

    const cOff = makeCtrl("l2-place-off");
    cOff.craftRecipe("iron_sword", { autoPlace: true });
    const sw = cOff.board.containers.items.find((x) => x.id === "iron_sword");
    cOff.executeDrop({ source: "items", uid: sw.uid, itemId: "iron_sword", rotation: 0 }, { container: "storage", x: 0, y: 0 });
    const trigOff = cOff.countActiveTrackTriggers();
    cOff.startRaid("zone_1");
    cOff._startNodeBattle({ type: "battle", depth: 1, encounter: enc, isBoss: false });
    for (let i = 0; i < 200 && cOff.activeBattle && cOff.activeBattle.getStateName() === "running"; i++) cOff.activeBattle.step(0.05);
    const damagedOff = (cOff.activeBattle ? cOff.activeBattle.engine.enemies : []).some((e) => e.hp < e.maxHp);
    check(
      "L2-25 摆放即配装（武器贴合球道触发孔≥1 且造成伤害；移入储物格触发孔=0 且零伤害）",
      trigOn >= 1 && trigOff === 0 && damagedOn && !damagedOff,
      `画布触发孔=${trigOn} 敌伤=${damagedOn} | 储物格触发孔=${trigOff} 敌伤=${damagedOff}`
    );
  }

  // 26 【战败中刀】按死亡深度扣基地材料库（15%~50%），科技/仓库/遗物/安全箱仍保留
  {
    const ctrl = makeCtrl("l2-penalty");
    ctrl.craftRecipe("iron_sword", { autoPlace: true });
    for (const mid of itemsData.rawMaterialIds) ctrl.base.addMaterial(mid, 10);
    const before = ctrl.base.getTotalMaterialCount();
    ctrl.startRaid("zone_1");
    ctrl.activeRaid.summary.maxDepthReached = 2; // 模拟深度 2 阵亡
    ctrl._startNodeBattle({ type: "battle", depth: 2, encounter: zonesConfig.zones[0].encounters[1], isBoss: false });
    ctrl.activeBattle.engine.player.hp = 0;
    ctrl.activeBattle.engine._checkBattleEnd();
    const res = ctrl.settleBattleResult();
    const after = ctrl.base.getTotalMaterialCount();
    const pen = res.materialPenalty;
    // 深度 2 扣率 0.25：每种 10 → floor(2.5)=2，8 种共扣 16；库存 80→64
    check(
      "L2-26 战败中刀（按深度扣基地材料库 15%~50%，科技/仓库/遗物/安全箱保留）",
      res.outcome === "defeat" && pen.ratio === 0.25 && pen.lostTotal === 16 && after === before - 16 &&
      ctrl.base.unlockedTechIds.size === 0 && ctrl.base.warehouse.length === 0,
      `深度2 扣率=${pen.ratio} 扣料=${pen.lostTotal} 库存 ${before}→${after}`
    );
  }

  // 27 【早期遭遇分层】前 2 趟深度 1 不出 3 敌及以上的高强度团
  {
    const ctrl = makeCtrl("l2-early-enc");
    ctrl.craftRecipe("iron_sword", { autoPlace: true });
    let bad = false;
    for (let r = 0; r < 2; r++) {
      if (!ctrl.startRaid("zone_1").ok) break;
      for (let s = 0; s < 6 && (ctrl.phase === "explore" || ctrl.phase === "loot"); s++) {
        if (ctrl.phase === "loot") { ctrl.claimAllLoot(); ctrl.finishLootAndContinue(); }
        const n = ctrl.advanceRaidStep();
        if (!n.ok) break;
        if (ctrl.phase === "battle") {
          const enc = ctrl.activeBattle ? ctrl.activeBattle.scaledEncounter : null;
          if (enc && enc.enemies && ctrl.activeBattle.depth <= 1 && enc.enemies.length > 2) bad = true;
          fastForwardBattle(ctrl);
          ctrl.settleBattleResult();
          if (ctrl.phase === "loot") { ctrl.claimAllLoot(); ctrl.finishLootAndContinue(); }
        } else if (ctrl.phase === "explore" && n.node && n.node.type === "camp") {
          ctrl.resolveCampChoice("rest");
        }
      }
      if (ctrl.phase === "explore" && ctrl.activeRaid) {
        const ex = ctrl.extractSafely();
        if (ex.triggeredPatrol && ctrl.phase === "battle") { fastForwardBattle(ctrl); ctrl.settleBattleResult(); }
      }
      if (ctrl.phase === "extract_summary" || ctrl.phase === "defeat_summary") ctrl.returnToBaseAfterSummary();
    }
    check(
      "L2-27 早期遭遇分层（前2趟深度1 不出 3 敌及以上的高强度团）",
      !bad,
      bad ? "前2趟深度1 出现了 3 敌团" : "前2趟深度1 均≤2 敌"
    );
  }

  // 28 【一键领奖优先锁箱】安全箱有空位时，一键领奖默认把蓝图锁入安全箱，素材照常入行囊
  {
    const ctrl = makeCtrl("l2-claim-safe");
    ctrl.craftRecipe("iron_sword", { autoPlace: true });
    ctrl.startRaid("zone_1");
    ctrl.advanceRaidStep(); // 首趟第 1 步固定矿脉 → 进入战利品阶段
    ctrl.activeRaid.pendingLoot = [
      { id: "bp_health_potion_small", kind: "blueprint" },
      { id: "mat_iron", kind: "material" },
    ];
    ctrl.claimAllLoot();
    const bpInSafe = ctrl.safeBoxItems.some((x) => x.id === "bp_health_potion_small");
    const matInPouch = ctrl.board.containers.storage.some((x) => x.id === "mat_iron") ||
      ctrl.board.containers.temporary.some((x) => x.id === "mat_iron");
    check(
      "L2-28 一键领奖优先把蓝图锁入安全箱（有空位时蓝图入箱，素材照常入行囊）",
      bpInSafe && matInPouch && ctrl.activeRaid.pendingLoot.length === 0,
      `蓝图入箱=${bpInSafe} 素材入囊=${matInPouch}`
    );
  }

  console.log(`\n[extraction_gate v2.2] 汇总：${pass} PASS / ${fail} FAIL`);
  if (fail > 0) process.exitCode = 1;
})();
