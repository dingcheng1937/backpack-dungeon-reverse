/* ============================================================
 * mvp_prototype/tests/mvp_selftest.js —— MVP 核心 15 大项无头自动化门禁
 *
 * 覆盖：
 *   1~14. 精简 16 件物品规范、单一耐久制、4 技能与武器/邻接成长、
 *         双向打断、自动慢放手动覆盖、分层随机遇敌、单调难度曲线、
 *         风险/安全双区边界、防无限刷信用、探索续航、防软锁兜底
 *   15.   20 种子三策略蒙特卡洛玩法可行性对照验证
 *
 * 运行方式：
 *   node mvp_prototype/tests/mvp_selftest.js
 *   或 npm run test:mvp / npm test
 * ============================================================ */
"use strict";

const assert = require("assert");
const CONFIG = require("../data/config.js");
const { ITEMS, ITEMS_BY_ID } = require("../data/items.js");
const RECIPES = require("../data/recipes.js");
const { FACILITIES, FACILITIES_BY_ID, EXCHANGE_OFFERS } = require("../data/facilities.js");
const { SKILLS, SKILLS_BY_ID } = require("../data/skills.js");
const { ENEMIES, ENCOUNTER_POOLS, ENCOUNTERS, ENCOUNTER_SCALING } = require("../data/enemies.js");

const Shape = require("../core/shape.js");
const { BackpackGrid, createItemInstance } = require("../core/backpack.js");
const { GameController } = require("../core/run_loop.js");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}`);
    console.error("        ", err && err.stack ? err.stack : err);
  }
}

function makeController(opts) {
  return new GameController(
    Object.assign(
      {
        config: CONFIG,
        itemsById: ITEMS_BY_ID,
        recipes: RECIPES,
        facilities: FACILITIES,
        facilitiesById: FACILITIES_BY_ID,
        exchangeOffers: EXCHANGE_OFFERS,
        skillsList: SKILLS,
        skillsById: SKILLS_BY_ID,
        enemiesById: ENEMIES,
        encounterPools: ENCOUNTER_POOLS,
        encounters: ENCOUNTERS,
        encounterScaling: ENCOUNTER_SCALING,
        seed: "selftest-mvp-core",
      },
      opts || {}
    )
  );
}

console.log("\n=== MVP Core Combat & Extraction Loop Selftest (15 Suites) ===");

// 1. 形状旋转、越界/冲突拦截与背包动态扩容
test("1. 异形旋转、越界/冲突拦截、满格检测与动态扩容(6×6)", () => {
  const g = Shape.parse(ITEMS_BY_ID.pneumatic_breaker.shape); // T 型 4 格
  assert.strictEqual(g.cells.length, 4);
  assert.deepStrictEqual(Shape.rotate(g, 4).cells, g.cells);

  const bp = new BackpackGrid({ cols: 3, rows: 2, itemsById: ITEMS_BY_ID });
  const club = createItemInstance(ITEMS_BY_ID.pipe_club, "w1"); // 1×3
  assert.strictEqual(bp.place(club, 0, 0, 0).code, "OUT_OF_BOUNDS");
  assert.strictEqual(bp.place(club, 0, 0, 1).ok, true);
  assert.strictEqual(bp.place(createItemInstance(ITEMS_BY_ID.scrap_metal, "m1"), 1, 0, 0).code, "CELL_OCCUPIED");

  bp.resize(3, 3);
  assert.strictEqual(bp.rows, 3);
  assert.strictEqual(bp.place(createItemInstance(ITEMS_BY_ID.scrap_metal, "m2"), 0, 2, 0).ok, true);
});

// 2. 4 邻接联动精确累加（磨刀石 + 储能线圈 + 高阶改造装）
test("2. 4 邻接联动精确累加（伤害/暴击/抬手/后摇/免耐久）", () => {
  const bp = new BackpackGrid({ cols: 6, rows: 5, itemsById: ITEMS_BY_ID });
  const blade = createItemInstance(ITEMS_BY_ID.hydraulic_blade, "w1"); // (0,0)-(0,1)
  const pad = createItemInstance(ITEMS_BY_ID.whetstone_pad, "mod1"); // (1,0) 邻接 blade
  const coil = createItemInstance(ITEMS_BY_ID.capacitor_coil, "mod2"); // (1,1)-(1,2) 邻接 blade
  const aegis = createItemInstance(ITEMS_BY_ID.reactive_aegis, "sh1"); // (2,0)-(3,1) 邻接 pad/coil (不给模块加)

  assert.strictEqual(bp.place(blade, 0, 0, 0).ok, true);
  assert.strictEqual(bp.place(pad, 1, 0, 0).ok, true);
  assert.strictEqual(bp.place(coil, 1, 1, 0).ok, true);
  assert.strictEqual(bp.place(aegis, 2, 0, 0).ok, true);

  const syn = bp.computeSynergies();
  assert.strictEqual(syn.byTargetUid.w1.damageFlat, 4);
  assert.ok(Math.abs(syn.byTargetUid.w1.critBonus - 0.08) < 1e-6);
  assert.ok(Math.abs(syn.byTargetUid.w1.windupReducePct - 0.20) < 1e-6);
  assert.ok(Math.abs(syn.byTargetUid.w1.durabilitySaveChance - 0.35) < 1e-6);
  // 线圈也邻接防暴盾
  assert.ok(Math.abs(syn.byTargetUid.sh1.windupReducePct - 0.20) < 1e-6);
});

// 3. 精简 16 件物品口径 + 单一耐久制 + 白板开局 + T1→T2 改造跃升
test("3. 精简 16 件物品、近战/盾单一耐久无双扣、白板开局与 T1→T2 改造跃升", () => {
  assert.strictEqual(ITEMS.length, 16, `MVP 物品池应收敛为 16 件，实际 ${ITEMS.length}`);
  assert.strictEqual(SKILLS.length, 4);
  assert.strictEqual(FACILITIES.length, 3);

  for (const it of ITEMS) {
    if (it.type === "weapon") {
      assert.ok(it.maxDurability > 0, `${it.id} 武器必须有正耐久`);
      assert.strictEqual(it.maxCharges, null, `${it.id} 近战/盾牌不得再设冗余 maxCharges`);
      assert.strictEqual(it.chargeCost, 0, `${it.id} 近战/盾牌不得再双扣 charges`);
    }
    if (it.type === "consumable") {
      assert.strictEqual(it.maxDurability, null, `${it.id} 消耗品不应有耐久`);
      assert.ok(it.maxCharges > 0, `${it.id} 消耗品应有使用次数`);
    }
    assert.strictEqual(it.sideEffectMeta, undefined, `${it.id} 不应残留 SAN/暗账副作用字段`);
  }

  // 验证白板开局（仓库为空、无法直接改造 T2）
  const ctrl = makeController();
  assert.strictEqual(ctrl.stash.length, 0, "开局据点安全仓库应为空");
  assert.strictEqual(ctrl.metaState.credits, 15, "开局信用应为 15");
  assert.strictEqual(ctrl.craft("upgrade_hydraulic_blade").ok, false, "白板开局不应直接具备 T2 改造料");

  // 注入带回材料 + 升级装配台 Lv1 后改造液压快刃
  ctrl.debugGrantCredits(50);
  ctrl.debugAddPreset("materialPack");
  assert.strictEqual(ctrl.upgradeFacility("workbench").ok, true);

  const baseDef = ITEMS_BY_ID.makeshift_shiv;
  const craftRes = ctrl.craft("upgrade_hydraulic_blade");
  assert.strictEqual(craftRes.ok, true);
  assert.strictEqual(craftRes.resultDef.id, "hydraulic_blade");
  assert.strictEqual(ctrl.prepHands.left, craftRes.product.uid, "改造后左手应自动继承新武器");
  assert.ok(craftRes.resultDef.timing.windup < baseDef.timing.windup * 0.65);
  assert.strictEqual(craftRes.product.maxDurability, ITEMS_BY_ID.hydraulic_blade.maxDurability + 4);
  assert.strictEqual(craftRes.product.maxCharges, null, "改造后仍严格保持单一耐久口径");
});

// 4. 双手三阶段推进 + 防双持复制 + 液压快刃 2 连击每击叠流血 + 单耐久损耗验证
test("4. 双手三阶段推进、防双持复制、2 连击双叠流血与单一耐久损耗", () => {
  const ctrl = makeController();
  ctrl.debugAddPreset("materialPack");
  assert.strictEqual(ctrl.craft("upgrade_hydraulic_blade").ok, true);
  ctrl.debugSetEncounter("enc_debug_single");
  ctrl.startBattle();
  const b = ctrl.battle;

  const leftUid = b.hands.left.slottedWeaponUid;
  const bladeInst = ctrl.backpack.getByUid(leftUid);
  const startDur = bladeInst.durability;

  // 推进至液压快刃完成首次 2 连击
  const phasesSeen = new Set([b.hands.left.phase]);
  for (let i = 0; i < 60 && !b.finished; i++) {
    b.step(0.05);
    phasesSeen.add(b.hands.left.phase);
    if (b.metrics.attacksMade >= 1 && b.enemies[0].statuses.bleed) break;
  }
  assert.ok(phasesSeen.has("windup") && phasesSeen.has("active"));
  assert.ok(b.enemies[0].statuses.bleed && b.enemies[0].statuses.bleed.stacks >= 2, "液压快刃 2 连击应每击叠流血（≥2 层）");
  assert.strictEqual(bladeInst.durability, startDur - 1, "每次攻击仅扣 1 耐久");
  assert.strictEqual(bladeInst.charges, null, "单耐久武器不应产生 charges");

  // 把左手武器拖到右手，左手应自动卸下避免复制
  const moveRes = b.assignToHand("right", { kind: "item", itemUid: leftUid });
  assert.strictEqual(moveRes.ok, true);
  assert.strictEqual(b.hands.right.slottedWeaponUid, leftUid);
  assert.strictEqual(b.hands.left.slottedWeaponUid, null);
});

// 5. 后摇期输入缓冲 + 精准中文拒绝原因
test("5. 后摇期输入缓冲零延迟衔接 + 精准中文拒绝原因返回", () => {
  const ctrl = makeController();
  ctrl.debugSetEncounter("enc_debug_single");
  ctrl.startBattle();
  const b = ctrl.battle;

  const condFail = b.validateAction({ kind: "skill", skillId: "execute_surge" });
  assert.strictEqual(condFail.ok, false);
  assert.strictEqual(condFail.code, "CONDITION_NOT_MET");
  assert.ok(condFail.reason.includes("破防"));

  while (b.hands.left.phase !== "recovery" && !b.finished) b.step(0.05);
  assert.strictEqual(b.hands.left.phase, "recovery");

  b.player.energy = 3.0;
  const bufRes = b.assignToHand("left", { kind: "skill", skillId: "break_strike" });
  assert.strictEqual(bufRes.ok, true);
  assert.strictEqual(bufRes.buffered, true);

  let fired = false;
  for (let i = 0; i < 60; i++) {
    b.step(0.05);
    if (b.hands.left.phase === "windup" && b.hands.left.activeAction && b.hands.left.activeAction.skillId === "break_strike") {
      fired = true;
      break;
    }
  }
  assert.strictEqual(fired, true, "后摇结束应零延迟触发缓冲技能");
  assert.strictEqual(b.metrics.bufferedTriggers, 1);

  for (let i = 0; i < 30; i++) b.step(0.05);
  assert.strictEqual(b.validateAction({ kind: "skill", skillId: "break_strike" }).code, "ON_COOLDOWN");

  b.player.energy = 4.0;
  b.skillUsesLeft.execute_surge = 0;
  assert.strictEqual(b.validateAction({ kind: "skill", skillId: "execute_surge" }).code, "NO_USES");
});

// 6. 瞬发应急饮剂绕过双手后摇 + 超载聚焦额外耗耐久代价（无 SAN/暗账）
test("6. 瞬发饮剂绕过双手后摇 0 延迟生效 + 超载聚焦额外消耗 1 点耐久", () => {
  const ctrl = makeController();
  ctrl.debugSetEncounter("enc_debug_single");
  ctrl.startBattle();
  const b = ctrl.battle;
  b.setAutoSlowEnabled(false);

  // 锁死双手为后摇，验证瞬发电解质饮剂立刻生效
  b.hands.left.phase = "recovery";
  b.hands.left.phaseDuration = 2.0;
  b.hands.left.phaseTimer = 0;
  b.hands.right.phase = "recovery";
  b.hands.right.phaseDuration = 2.0;
  b.hands.right.phaseTimer = 0;
  b.player.hp = 80;
  b.player.energy = 1.0;

  const drink = ctrl.backpack.entries.find((e) => e.itemId === "electrolyte_drink");
  const useRes = b.triggerInstantConsumable(drink.uid);
  assert.strictEqual(useRes.ok, true);
  assert.strictEqual(useRes.instant, true);
  assert.strictEqual(b.player.hp, 92);
  assert.ok(b.player.energy >= 2.1);
  assert.ok(b.player.statuses.haste && b.player.statuses.haste.remaining > 0);
  assert.strictEqual(b.player.sanity, undefined, "不应再有冗余 sanity 字段");

  // 释放超载聚焦 [E]，验证期间武器挥击一次消耗 2 点耐久（基础 1 + 超载额外 1）
  b.hands.left.phase = "idle";
  b.player.energy = 3.0;
  const od = b.assignToHand("left", { kind: "skill", skillId: "overdrive_focus" });
  assert.strictEqual(od.ok, true);
  for (let i = 0; i < 20 && !b.player.statuses.overdrive; i++) b.step(0.05);
  assert.ok(b.player.statuses.overdrive, "应获得超载状态");

  const shiv = ctrl.backpack.getByUid(b.hands.left.slottedWeaponUid);
  const durBefore = shiv.durability;
  for (let i = 0; i < 60 && shiv.durability === durBefore && !b.finished; i++) b.step(0.05);
  assert.strictEqual(durBefore - shiv.durability, 2, "超载期间武器每次攻击应额外消耗 1 点耐久（共 -2）");
});

// 7. 双向读条打断 + 防反架势免疫被打断 + 手动取消退能
test("7. 双向打断（敌断玩家 / 玩家断敌）、防反免疫打断与手动取消全额退能", () => {
  const ctrl = makeController();
  ctrl.debugSetEncounter("enc_debug_disrupt");
  ctrl.startBattle();
  const b = ctrl.battle;
  b.setAutoSlowEnabled(false);

  // 手动取消全额退能
  b.player.energy = 3.0;
  const breakCost = SKILLS_BY_ID.break_strike.energyCost;
  b.assignToHand("left", { kind: "skill", skillId: "break_strike" });
  assert.ok(Math.abs(b.player.energy - (3.0 - breakCost)) < 1e-6);
  b.cancelHand("left", false);
  assert.ok(Math.abs(b.player.energy - 3.0) < 1e-6);

  // 敌方干扰脉冲命中未格挡玩家 → 打断读条
  const drone = b.enemies[0];
  const disruptIdx = drone.intents.findIndex((it) => it.disruptPlayerWindup);
  drone.intentIndex = disruptIdx;
  drone.currentIntent = drone.intents[disruptIdx];
  drone.phase = "windup";
  drone.phaseDuration = 0.2;
  drone.phaseTimer = 0.15;
  b.hands.left.phase = "idle";
  b.assignToHand("left", { kind: "skill", skillId: "break_strike" });
  b.step(0.1);
  assert.strictEqual(b.metrics.playerWindupsInterrupted, 1);

  // 开启格挡姿态 guard_dr 后再受干扰脉冲 → 免疫打断！
  b._applyStatus(b.player, "player", { id: "guard_dr", duration: 3.0 });
  drone.intentIndex = disruptIdx;
  drone.currentIntent = drone.intents[disruptIdx];
  drone.intentExecuted = false;
  drone.phase = "windup";
  drone.phaseDuration = 0.2;
  drone.phaseTimer = 0.15;
  b.hands.left.phase = "idle";
  b.assignToHand("left", { kind: "skill", skillId: "overdrive_focus" });
  b.step(0.1);
  assert.strictEqual(b.metrics.playerWindupsInterrupted, 1, "格挡姿态下应免疫读条被打断");

  // 玩家破甲重击打断蓄力重锤手
  const ctrl2 = makeController();
  ctrl2.debugSetEncounter("enc_debug_single");
  ctrl2.startBattle();
  const b2 = ctrl2.battle;
  b2.setAutoSlowEnabled(false);
  const crusher = b2.enemies[0];
  const cIdx = crusher.intents.findIndex((it) => it.interruptible);
  crusher.intentIndex = cIdx;
  crusher.currentIntent = crusher.intents[cIdx];
  crusher.phase = "windup";
  crusher.phaseDuration = 3.3;
  crusher.phaseTimer = 1.0;
  b2.player.energy = 3.0;
  b2.assignToHand("left", { kind: "skill", skillId: "break_strike" });
  for (let i = 0; i < 20; i++) b2.step(0.05);
  assert.strictEqual(b2.metrics.interrupts, 1);
  assert.ok(crusher.statuses.stun && crusher.statuses.exposed);
});

// 8. 战术暂停 / 慢放 + 蓄力自动慢放期间手动切回 1x 不回弹
test("8. 战术暂停(0x)/慢放(0.35x) 与蓄力窗口手动切回 1x 不被强行拉回慢放", () => {
  const ctrl = makeController();
  ctrl.debugSetEncounter("d1_scav_drone");
  ctrl.startBattle();
  const b = ctrl.battle;

  b.setSpeedMode("pause");
  const t0 = b.elapsed;
  b.step(1.0);
  assert.strictEqual(b.elapsed, t0, "暂停期间时间必须冻结");

  b.setSpeedMode("slow");
  b.step(1.0);
  assert.ok(Math.abs(b.elapsed - 0.35) < 0.02);

  // 恢复 1x 并推进至干扰机自然进入可打断蓄力，触发自动慢放
  b.setSpeedMode("normal");
  for (let i = 0; i < 60 && !b.autoSlowActive && !b.finished; i++) b.step(0.1);
  assert.strictEqual(b.autoSlowActive, true, "应触发蓄力自动慢放");
  assert.ok(Math.abs(b.timeScale - 0.35) < 0.01);

  // 本蓄力窗口内玩家手动点回 1x，再步进 0.1s，不得被 _syncAutoSlow 强拉回 0.35x！
  b.setSpeedMode("normal");
  b.step(0.1);
  assert.strictEqual(b.autoSlowActive, false, "手动切回 1x 后本蓄力窗口不应回弹慢放");
  assert.ok(Math.abs(b.timeScale - 1.0) < 0.01);
});

// 9. 智能一键打断（5步→1步）+ 自动慢放打断后自动恢复 1x
test("9. 蓄力自动慢放 + 智能一键打断（自动切目标并覆盖普攻，断后自动回 1x）", () => {
  const ctrl = makeController();
  ctrl.debugSetEncounter("d1_scav_drone");
  ctrl.startBattle();
  const b = ctrl.battle;

  for (let i = 0; i < 60 && b.getInterruptibleEnemies().length === 0 && !b.finished; i++) b.step(0.1);
  const charging = b.getInterruptibleEnemies();
  assert.strictEqual(charging.length, 1);
  assert.strictEqual(b.autoSlowActive, true);
  assert.strictEqual(b.selectedTargetUid, b.enemies[0].uid);

  b.hands.left.phase = "windup";
  b.hands.left.phaseTimer = 0.2;
  b.hands.left.phaseDuration = 1.15;
  b.hands.right.phase = "windup";
  b.hands.right.phaseTimer = 0.2;
  b.hands.right.phaseDuration = 1.80;
  b.player.energy = 3.0;

  const res = b.queueSkillAuto("break_strike");
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.buffered, false);
  assert.strictEqual(res.smartOverride, true);
  assert.strictEqual(b.selectedTargetUid, charging[0].uid);

  for (let i = 0; i < 50 && b.metrics.interrupts === 0 && !b.finished; i++) b.step(0.1);
  assert.strictEqual(b.metrics.interrupts, 1);
  assert.strictEqual(b.autoSlowActive, false);
  assert.ok(Math.abs(b.timeScale - 1.0) < 0.01);
});

// 10. 技能伤害随“持握武器 + 邻接贴片”真实成长
test("10. 技能伤害随手槽持握武器与邻接磨刀石贴片真实成长（含 previewDamage）", () => {
  const c = makeController();
  c.debugSetEncounter("enc_debug_single");
  c.startBattle();
  const b1 = c.battle;
  // 开局右手持铁管棍 (22 伤)
  const dmgBase = b1._scaledSkillDamage(SKILLS_BY_ID.break_strike.effects);
  const snap1 = b1.getSnapshot();
  const qSnap1 = snap1.skills.find((s) => s.id === "break_strike");
  assert.strictEqual(qSnap1.previewDamage, dmgBase);

  // 回整备：给铁管棍贴一块磨刀石 (+4 伤)，并对比升级 T3 破盾锤 (28 伤 + 磨刀石 = 32 伤)
  const c2 = makeController();
  const pad = createItemInstance(ITEMS_BY_ID.whetstone_pad, "test_pad");
  // 铁管棍在 (1,0)-(1,2)，防身盾在 (2,0)-(3,1)，把磨刀石放 (0,2) 邻接铁管棍 (1,2)
  assert.strictEqual(c2.backpack.place(pad, 0, 2, 0).ok, true);
  c2.debugSetEncounter("enc_debug_single");
  c2.startBattle();
  const dmgWithPad = c2.battle._scaledSkillDamage(SKILLS_BY_ID.break_strike.effects);
  assert.ok(dmgWithPad > dmgBase, `邻接磨刀石应放大技能伤害：无贴片=${dmgBase} → 有贴片=${dmgWithPad}`);

  // 再放一把 T3 破盾锤但不装备，只手握 T1 短刃时，技能优先按持握武器算，装上手槽后跃升！
  const c3 = makeController();
  c3.setPrepHand("right", null); // 只握左手短刃 (11 伤)
  const breaker = createItemInstance(ITEMS_BY_ID.pneumatic_breaker, "test_t3");
  const fit = c3.backpack.findFirstFit(breaker, 0);
  assert.ok(fit);
  c3.backpack.place(breaker, fit.x, fit.y, fit.rot);
  c3.debugSetEncounter("enc_debug_single");
  c3.startBattle();
  const dmgShivInHand = c3.battle._scaledSkillDamage(SKILLS_BY_ID.execute_surge.effects);
  c3.battle.assignToHand("right", { kind: "item", itemUid: breaker.uid });
  const dmgT3InHand = c3.battle._scaledSkillDamage(SKILLS_BY_ID.execute_surge.effects);
  assert.ok(dmgT3InHand >= dmgShivInHand + 10, `持握 T3 破盾锤后处决应明显高于只握 T1 短刃：${dmgShivInHand} → ${dmgT3InHand}`);
});

// 11. 分层随机遇敌（可复现 + 多样性）与深度 1→5 单调递增难度曲线
test("11. 按深度分层随机遇敌（确定性复现且多组合）+ 深度 1→5 单调递增曲线", () => {
  const c1 = makeController({ seed: "rand-pool-check" });
  const c2 = makeController({ seed: "rand-pool-check" });
  c1.startExpedition();
  c2.startExpedition();
  const seq1 = [1, 2, 3, 4, 5].map((d) => c1._pickEncounterForDepth(d).encounter.id);
  const seq2 = [1, 2, 3, 4, 5].map((d) => c2._pickEncounterForDepth(d).encounter.id);
  assert.deepStrictEqual(seq1, seq2, "同种子分层随机遇敌序列必须完全可复现");

  // 多种子下深度 1 应抽出不止一种敌群组合
  const seenD1 = new Set();
  for (let i = 0; i < 20; i++) {
    const ci = makeController({ seed: `pool-var-${i}` });
    ci.startExpedition();
    seenD1.add(ci._pickEncounterForDepth(1).encounter.id);
  }
  assert.ok(seenD1.size >= 2, `深度 1 随机池应出现多种敌群组合，实际仅 ${seenD1.size} 种`);

  // 缩放曲线严格单调递增（深度 5 > 深度 4 > 深度 3 > 深度 2 > 深度 1）
  const scales = [1, 2, 3, 4, 5].map((d) => c1.getScalingForDepth(d));
  for (let i = 1; i < scales.length; i++) {
    assert.ok(scales[i].scaleHp > scales[i - 1].scaleHp, `血量缩放应随深度严格递增`);
    assert.ok(scales[i].scaleDmg > scales[i - 1].scaleDmg, `伤害缩放应随深度严格递增`);
  }
});

// 12. 风险/安全双区回城闭环 + 防无限刷信用回归 + 战利品零丢失
test("12. 安全回城入库/入账/免费满血 + 战后回城不丢探索行囊 + 防无限刷信用回归", () => {
  const c = makeController({ seed: "return-loop-gate" });
  const initCredits = c.metaState.credits;

  // 回归检查：出门立刻秒回城，重复 5 次，信用点增量必须严格为 0！
  for (let i = 0; i < 5; i++) {
    assert.strictEqual(c.startExpedition().ok, true);
    const r = c.returnToTown();
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.summary.depositedCredits, 0);
  }
  assert.strictEqual(c.metaState.credits, initCredits, "反复出门秒回城绝不可刷出任何信用点");

  // 模拟一次完整探索：捡到物资点 + 扣血 + 战斗胜利后直接从弹窗点回城
  c.startExpedition();
  // 人为塞入一件探索行囊物品与 20 待带回信用，并扣血到 60
  c.expeditionBag.push(createItemInstance(ITEMS_BY_ID.precision_kit, "find_1"));
  c.expeditionCredits += 20;
  c.playerHp = 60;

  c.startBattle();
  for (const e of c.battle.enemies) {
    e.hp = 0;
    e.alive = false;
  }
  c.stepBattle(0.05);
  assert.strictEqual(c.phase, "reward");
  // 未回城前，据点安全信用和仓库都不应提前变动
  assert.strictEqual(c.metaState.credits, initCredits, "战后未回城前奖励信用应停留在待带回风险区");
  assert.strictEqual(c.stash.length, 0, "未回城前战利品不应提前进入据点安全仓库");

  const expectedPendingItems = c.pendingLoot.length + c.expeditionBag.length;
  const expectedPendingCredits = c.expeditionCredits;

  const ext = c.extractAfterVictory();
  assert.strictEqual(ext.ok, true);
  assert.strictEqual(c.phase, "prep");
  assert.strictEqual(c.playerHp, c.playerMaxHp, "安全回城应免费回满 HP");
  assert.strictEqual(c.stash.length, expectedPendingItems, "战后弹窗回城必须同时带回探索行囊与战后战利品，零丢失");
  assert.strictEqual(c.metaState.credits, initCredits + expectedPendingCredits, "待带回信用应准确入账");
  assert.strictEqual(c.expeditionBag.length, 0);
  assert.strictEqual(c.expeditionCredits, 0);
});

// 13. 探索期续航 + 战败仅清空风险区（安全仓库 100% 保留）+ 防软锁补发 T1
test("13. 探索期绷带/修补包续航 + 战败保留据点仓库/信用/设施 + 无武器自动补发 T1", () => {
  const c = makeController({ seed: "defeat-boundary" });
  // 先在据点安全仓库存一件材料 + 升级医疗站 Lv1
  c.debugGrantCredits(100);
  c.stash.push(createItemInstance(ITEMS_BY_ID.facility_alloy, "safe_mat1"));
  c.stash.push(createItemInstance(ITEMS_BY_ID.precision_kit, "safe_keep_kit"));
  assert.strictEqual(c.upgradeFacility("med_bay").ok, true);
  const safeCreditsBefore = c.metaState.credits;
  const safeStashBefore = c.stash.length;

  c.startExpedition();
  // 探索期测试绷带回血 + 修补包修耐久
  c.playerHp = 70;
  const bandage = c.backpack.entries.find((e) => e.itemId === "bandage_pack");
  assert.strictEqual(c.useConsumableInExplore(bandage.uid).ok, true);
  assert.strictEqual(c.playerHp, 105, "探索期使用绷带应回复 35 HP");

  const repKit = createItemInstance(ITEMS_BY_ID.repair_kit, "exp_rep");
  const fit = c.backpack.findFirstFit(repKit, 0);
  assert.ok(fit);
  c.backpack.place(repKit, fit.x, fit.y, fit.rot);
  const shiv = c.backpack.entries.find((e) => e.itemId === "makeshift_shiv");
  shiv.durability = 5;
  assert.strictEqual(c.useConsumableInExplore(repKit.uid).ok, true);
  assert.strictEqual(shiv.durability, 17, "探索期使用修补包应恢复 +12 耐久");

  // 塞入未带回风险战利品与待带回信用，随后战败
  c.expeditionBag.push(createItemInstance(ITEMS_BY_ID.blueprint_heavy, "risk_bp"));
  c.expeditionCredits = 55;
  c.startBattle();
  c.battle.player.hp = 0;
  c.stepBattle(0.05);

  assert.strictEqual(c.phase, "defeat");
  assert.strictEqual(c.backpack.entries.length, 0, "战败应清空随身背包");
  assert.strictEqual(c.expeditionBag.length, 0, "战败应清空风险行囊");
  assert.strictEqual(c.expeditionCredits, 0, "战败应清零未带回信用");
  assert.strictEqual(c.stash.length, safeStashBefore, "据点安全仓库必须 100% 完好保留");
  assert.strictEqual(c.metaState.credits, safeCreditsBefore, "据点已入账信用必须 100% 完好保留");
  assert.strictEqual(c.metaState.facilityLevels.med_bay, 1, "永久据点设施必须 100% 保留");

  // 战败返回据点：因仓库无武器，应自动免费补发 T1 应急装防软锁
  const back = c.returnToTownAfterDefeat();
  assert.strictEqual(back.ok, true);
  assert.strictEqual(back.issuedEmergencyKit, true, "无武器时应自动补发 T1 应急装");
  assert.strictEqual(c.backpack.hasUsableWeapon(), true);
  assert.strictEqual(c.playerHp, c.playerMaxHp);
});

// 14. 据点仓库出售换信用、全装备维修与 3 项设施永久生效（含 6×6 扩容）
test("14. 据点仓库出售换信用、维修服务与 3 项永久设施升级(含 6×6 扩容)", () => {
  const c = makeController();
  const mat = createItemInstance(ITEMS_BY_ID.blueprint_heavy, "sell_bp");
  c.stash.push(mat);
  const cr0 = c.metaState.credits;
  const sellRes = c.sellStashItem(mat.uid);
  assert.strictEqual(sellRes.ok, true);
  assert.strictEqual(c.metaState.credits, cr0 + ITEMS_BY_ID.blueprint_heavy.sellValue);
  assert.strictEqual(c.stash.length, 0, "出售后必须从仓库移除");

  // 磨损武器后花信用维修
  const shiv = c.backpack.entries.find((e) => e.itemId === "makeshift_shiv");
  shiv.durability = 3;
  const repRes = c.buyExchangeOffer("service_full_repair");
  assert.strictEqual(repRes.ok, true);
  assert.strictEqual(shiv.durability, shiv.maxDurability);

  // 升级背囊架至 Lv2 → 永久扩容 6×6
  c.debugGrantCredits(200);
  c.debugAddPreset("materialPack");
  c.debugAddPreset("materialPack");
  assert.strictEqual(c.upgradeFacility("pack_rig").ok, true);
  assert.strictEqual(c.upgradeFacility("pack_rig").ok, true);
  assert.strictEqual(c.backpack.rows, 6);
});

// 15. 20 种子三策略蒙特卡洛玩法可行性对照模拟
test("15. 玩法可行性 20 种子三策略对照模拟（硬莽必遇压力 vs 白板回城上限 vs 提升循环显著走深）", () => {
  // 模拟一名会正常操作技能与瞬发补给的玩家打完当前战斗
  function fightCurrentBattle(ctrl) {
    const b = ctrl.battle;
    if (!b) return;
    b.setAutoSlowEnabled(false);

    for (let tick = 0; tick < 1600 && ctrl.phase === "battle" && !b.finished; tick++) {
      // 1) 有可打断蓄力 → 优先 Q 一键打断，若 Q 不可用则 W 硬扛
      const charging = b.getInterruptibleEnemies();
      if (charging.length > 0) {
        const qCheck = b.validateAction({ kind: "skill", skillId: "break_strike" });
        if (qCheck.ok) {
          b.queueSkillAuto("break_strike");
        } else {
          const wCheck = b.validateAction({ kind: "skill", skillId: "guard_brace" });
          if (wCheck.ok && !b.player.statuses.guard_dr) b.queueSkillAuto("guard_brace");
        }
      }

      // 2) 目标破防/眩晕/破绽 → 优先 R 弱点处决
      const rCheck = b.validateAction({ kind: "skill", skillId: "execute_surge" });
      if (rCheck.ok) {
        b.queueSkillAuto("execute_surge");
      } else if (b.player.energy >= 2.2) {
        // 3) 血量压力大时用 W 抬盾反震；否则能量充足时 Q 破防或 E 超载（武器耐久充裕时）
        if (b.player.hp < b.player.maxHp * 0.65 && !b.player.statuses.guard_dr) {
          if (b.validateAction({ kind: "skill", skillId: "guard_brace" }).ok) b.queueSkillAuto("guard_brace");
        } else {
          const wear = ctrl.backpack.getWeaponDurabilitySummary();
          if (wear.minRatio > 0.5 && !b.player.statuses.overdrive && b.validateAction({ kind: "skill", skillId: "overdrive_focus" }).ok) {
            b.queueSkillAuto("overdrive_focus");
          } else if (b.validateAction({ kind: "skill", skillId: "break_strike" }).ok) {
            b.queueSkillAuto("break_strike");
          }
        }
      }

      // 4) 血量低于 55% 时立刻喝瞬发电解质饮剂
      if (b.player.hp < b.player.maxHp * 0.55) {
        const drink = ctrl.backpack.getInstantConsumables()[0];
        if (drink) b.triggerInstantConsumable(drink.uid);
      }

      ctrl.stepBattle(0.1);
    }
  }

  // 在探索中推进一次出征，按 shouldRetreat(ctrl) 决定是否见好就收回城
  function runOneExpedition(ctrl, shouldRetreat, maxDepthCap) {
    ctrl.startExpedition();
    let maxDepthReached = 1;
    let battlesWon = 0;

    for (let guard = 0; guard < 1200; guard++) {
      if (ctrl.phase === "explore") {
        // 探索途中血量偏低先吃背包绷带，武器磨损先用修补包
        if (ctrl.playerHp < ctrl.playerMaxHp * 0.65) {
          const band = ctrl.backpack.entries.find((e) => e.itemId === "bandage_pack");
          if (band) ctrl.useConsumableInExplore(band.uid);
        }
        const wear = ctrl.backpack.getWeaponDurabilitySummary();
        if (wear.minRatio < 0.45) {
          const rep = ctrl.backpack.entries.find((e) => e.itemId === "repair_kit");
          if (rep) ctrl.useConsumableInExplore(rep.uid);
        }

        if (shouldRetreat(ctrl, battlesWon)) {
          const ret = ctrl.returnToTown();
          return {
            outcome: "return_town",
            depth: maxDepthReached,
            battlesWon,
            depositedItems: ret.summary.depositedItems.length,
            depositedCredits: ret.summary.depositedCredits,
          };
        }
        ctrl.stepExploration(0.4);
      } else if (ctrl.phase === "battle") {
        fightCurrentBattle(ctrl);
      } else if (ctrl.phase === "reward") {
        battlesWon++;
        if (ctrl.depth > maxDepthReached) maxDepthReached = ctrl.depth;
        if (ctrl.depth >= (maxDepthCap || 10) || shouldRetreat(ctrl, battlesWon)) {
          const ret = ctrl.extractAfterVictory();
          return {
            outcome: "return_town",
            depth: maxDepthReached,
            battlesWon,
            depositedItems: ret.summary.depositedItems.length,
            depositedCredits: ret.summary.depositedCredits,
          };
        }
        ctrl.continueDeeper(true);
      } else if (ctrl.phase === "defeat") {
        const lostCount = ctrl.lastRunSummary ? ctrl.lastRunSummary.lostItems.length : 0;
        ctrl.returnToTownAfterDefeat();
        return {
          outcome: "defeat",
          depth: ctrl.depth > maxDepthReached ? ctrl.depth : maxDepthReached,
          battlesWon,
          depositedItems: 0,
          depositedCredits: 0,
          lostCount,
        };
      }
    }
    return { outcome: "timeout", depth: maxDepthReached, battlesWon, depositedItems: 0, depositedCredits: 0 };
  }

  // 回城后精明使用带回物资提升：修装备 + 改造 T2/T3 + 放联动贴片 + 升设施 + 补药
  function upgradeInTown(ctrl) {
    // 1) 把不需要带出门的材料存回安全仓库，腾出背包空间给高阶装备/贴片/补给
    for (const e of [...ctrl.backpack.entries]) {
      const def = ITEMS_BY_ID[e.itemId];
      if (def && def.category === "material") ctrl.moveToStash(e.uid);
    }
    // 2) 优先用带回材料打造高阶 T3/T2 改造与联动线圈
    for (const rid of ["upgrade_pneumatic_breaker", "upgrade_hydraulic_blade", "upgrade_reactive_aegis", "craft_capacitor_coil"]) {
      ctrl.craft(rid);
    }
    // 3) 若有高阶装备在仓库，装回背包并装入手槽
    for (const targetId of ["pneumatic_breaker", "hydraulic_blade", "reactive_aegis", "whetstone_pad", "capacitor_coil"]) {
      const found = ctrl.stash.find((it) => it.itemId === targetId);
      if (found) ctrl.autoPlaceFromStash(found.uid);
    }
    // 把最强进攻武器装左右手
    const weapons = ctrl.backpack
      .getOrderedAttackWeapons()
      .filter((w) => !w.broken)
      .sort((a, b) => (ITEMS_BY_ID[b.itemId].tier || 1) - (ITEMS_BY_ID[a.itemId].tier || 1));
    if (weapons[0]) ctrl.setPrepHand("left", weapons[0].uid);
    if (weapons[1]) ctrl.setPrepHand("right", weapons[1].uid);

    // 4) 升级永久据点设施（医疗站 / 装配台 / 背囊架）
    for (const fid of ["workbench", "med_bay", "pack_rig"]) {
      ctrl.upgradeFacility(fid);
    }
    // 5) 维修磨损装备
    ctrl.buyExchangeOffer("service_full_repair");
    // 6) 若背包缺急救/瞬发补给，从仓库补齐或用信用采购
    for (const sid of ["electrolyte_drink", "bandage_pack", "emp_grenade"]) {
      const hasInBp = ctrl.backpack.entries.some((e) => e.itemId === sid);
      if (!hasInBp) {
        const stItem = ctrl.stash.find((it) => it.itemId === sid);
        if (stItem) ctrl.autoPlaceFromStash(stItem.uid);
      }
    }
    if (!ctrl.backpack.entries.some((e) => e.itemId === "electrolyte_drink") && ctrl.metaState.credits >= 20) {
      ctrl.buyExchangeOffer("buy_electrolyte");
    }
    if (!ctrl.backpack.entries.some((e) => e.itemId === "bandage_pack") && ctrl.metaState.credits >= 15) {
      ctrl.buyExchangeOffer("buy_bandage");
    }
  }

  const SEEDS = 20;
  let sumA_depth = 0;
  let sumA_defeats = 0;
  let sumB_depth3 = 0;
  let sumB_credits = 0;
  let sumC_depth3 = 0;
  let sumC_credits = 0;
  let sumC_upgrades = 0;

  for (let i = 0; i < SEEDS; i++) {
    const seed = `mc-viability-${i + 1}`;

    // 策略 A：白板不回城硬莽到底
    const cA = makeController({ seed });
    const rA = runOneExpedition(cA, () => false, 12);
    sumA_depth += rA.depth;
    if (rA.outcome === "defeat") sumA_defeats++;

    // 策略 B：白板仅靠回城免费满血，不修不造不升级（连跑 3 趟）
    const cB = makeController({ seed });
    let lastDepthB = 0;
    for (let trip = 0; trip < 3; trip++) {
      const rB = runOneExpedition(
        cB,
        (ctrl, wins) => {
          const wear = ctrl.backpack.getWeaponDurabilitySummary();
          return wins >= 1 && (ctrl.playerHp < ctrl.playerMaxHp * 0.52 || wear.minRatio < 0.35);
        },
        10
      );
      lastDepthB = rB.depth;
    }
    sumB_depth3 += lastDepthB;
    sumB_credits += cB.metaState.credits;

    // 策略 C：完整搜打撤循环（出门搜刮 → 预警回城 → 维修+打造改造+升设施 → 再出征，连跑 3 趟）
    const cC = makeController({ seed });
    let lastDepthC = 0;
    for (let trip = 0; trip < 3; trip++) {
      const isFinalPush = trip === 2;
      const rC = runOneExpedition(
        cC,
        (ctrl, wins) => {
          const wear = ctrl.backpack.getWeaponDurabilitySummary();
          if (isFinalPush) {
            // 第 3 趟靠升级后的实力尽情推进，血量极危或武器将坏时安全撤离
            return wins >= 2 && (ctrl.playerHp < ctrl.playerMaxHp * 0.35 || wear.minRatio < 0.20);
          }
          return wins >= 1 && (ctrl.playerHp < ctrl.playerMaxHp * 0.55 || wear.minRatio < 0.38 || wins >= 2);
        },
        10
      );
      lastDepthC = rC.depth;
      if (trip < 2) upgradeInTown(cC);
    }
    sumC_depth3 += lastDepthC;
    sumC_credits += cC.metaState.credits;
    sumC_upgrades += cC.metaStats.totalUpgrades + cC.metaStats.totalFacilityUpgrades;
  }

  const avgA = +(sumA_depth / SEEDS).toFixed(2);
  const avgB = +(sumB_depth3 / SEEDS).toFixed(2);
  const avgC = +(sumC_depth3 / SEEDS).toFixed(2);
  const avgUpg = +(sumC_upgrades / SEEDS).toFixed(2);

  console.log(`\n    [20-Seed 蒙特卡洛玩法验证报告]`);
  console.log(`      策略 A (白板不回城硬莽): 战败率=${Math.round((sumA_defeats / SEEDS) * 100)}% | 平均倒下深度=${avgA}`);
  console.log(`      策略 B (只回城不提升·第3趟): 平均到达深度=${avgB} | 期末信用均=${Math.round(sumB_credits / SEEDS)}`);
  console.log(`      策略 C (搜打撤回城提升·第3趟): 平均到达深度=${avgC} | 平均改造/设施数=${avgUpg} | 期末信用均=${Math.round(sumC_credits / SEEDS)}`);

  // 核心可玩性断言：
  assert.ok(sumA_defeats >= 16, `白板硬莽应面临真实撤离压力（战败率应≥80%），实际 ${sumA_defeats}/${SEEDS}`);
  assert.ok(avgA >= 2.0 && avgA <= 6.5, `白板硬莽平均倒下深度应在合理梯度 [2.0, 6.5]，实际 ${avgA}`);
  assert.ok(avgUpg >= 1.0, `前两趟搜刮回城应足以支撑至少 1 次真实改造/设施提升，实际均 ${avgUpg}`);
  assert.ok(avgC > avgB + 0.6, `回城用物资提升后的第 3 趟平均深度(${avgC})应显著高于不提升的白板对照组(${avgB})`);
});

console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===\n`);
if (failed > 0) process.exit(1);
