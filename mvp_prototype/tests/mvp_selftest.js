/* ============================================================
 * mvp_prototype/tests/mvp_selftest.js —— MVP v2 无头核心 10 大项自动化门禁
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
const { ENEMIES, ENCOUNTERS, ENCOUNTER_SCALING } = require("../data/enemies.js");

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
        encounters: ENCOUNTERS,
        encounterScaling: ENCOUNTER_SCALING,
        seed: "selftest-v2-seed",
      },
      opts || {}
    )
  );
}

console.log("\n=== MVP v2 Headless Selftest (12 Suites) ===");

// 1. 形状旋转、冲突拦截与背包动态扩容
test("1. 异形旋转、越界/冲突拦截、满格检测与动态扩容(6×6)", () => {
  const g = Shape.parse(ITEMS_BY_ID.bolt_pistol.shape);
  assert.strictEqual(g.cells.length, 3);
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

// 2. 跨类 4 邻接联动（模块 + 高阶武器 + 旧世怀表 + 电池）
test("2. 跨类 4 邻接联动精确累加（抬手/后摇/伤害/暴击/省弹/护盾）", () => {
  const bp = new BackpackGrid({ cols: 6, rows: 5, itemsById: ITEMS_BY_ID });
  const shiv = createItemInstance(ITEMS_BY_ID.makeshift_shiv, "w1"); // (0,0)-(0,1)
  const baton = createItemInstance(ITEMS_BY_ID.shock_baton, "w2"); // (2,0)-(3,0) electric
  const pad = createItemInstance(ITEMS_BY_ID.whetstone_pad, "mod1"); // (1,0) 邻接 shiv 与 baton
  const coil = createItemInstance(ITEMS_BY_ID.capacitor_coil, "mod2"); // (1,1)-(1,2) 邻接 shiv
  const watch = createItemInstance(ITEMS_BY_ID.relic_chronometer, "ec1"); // (0,2)-(0,3) 邻接 shiv
  const cell = createItemInstance(ITEMS_BY_ID.power_cell, "mat1"); // (2,1) 邻接电系 baton

  assert.strictEqual(bp.place(shiv, 0, 0, 0).ok, true);
  assert.strictEqual(bp.place(baton, 2, 0, 0).ok, true);
  assert.strictEqual(bp.place(pad, 1, 0, 0).ok, true);
  assert.strictEqual(bp.place(coil, 1, 1, 0).ok, true);
  assert.strictEqual(bp.place(watch, 0, 2, 0).ok, true);
  assert.strictEqual(bp.place(cell, 2, 1, 0).ok, true);

  const syn = bp.computeSynergies();
  assert.strictEqual(syn.byTargetUid.w1.damageFlat, 4);
  assert.ok(Math.abs(syn.byTargetUid.w1.critBonus - 0.08) < 1e-6);
  // 线圈(-20%) + 怀表(-10%) = -30% 抬手
  assert.ok(Math.abs(syn.byTargetUid.w1.windupReducePct - 0.30) < 1e-6);
  assert.strictEqual(syn.byTargetUid.w1.saveChargeEveryN, 3);
  // 电池对电系电弧棍生效(-8% 抬手)
  assert.ok(Math.abs(syn.byTargetUid.w2.windupReducePct - 0.08) < 1e-6);
});

// 3. 四大类物品覆盖与 T1→T2 高阶改造手感跃升 + 装配台加成
test("3. 四大类物品覆盖、T1→T2 改造显著缩短抬手/后摇并继承左手槽", () => {
  const cats = new Set(ITEMS.map((i) => i.category));
  for (const req of ["combat", "survival", "economy", "material"]) {
    assert.ok(cats.has(req), `缺少主分类 ${req}`);
  }

  const ctrl = makeController();
  // 先给点信用升级装配台 Lv1（产物 +2 耐久/+2 次数）
  ctrl.debugGrantCredits(50);
  const upFac = ctrl.upgradeFacility("workbench");
  assert.strictEqual(upFac.ok, true);

  const beforeLeftUid = ctrl.prepHands.left;
  assert.ok(beforeLeftUid, "开局左手应预装拼装短刃");
  const baseDef = ITEMS_BY_ID.makeshift_shiv;

  // 开局自带 spring_core + precision_kit，可直接将拼装短刃改造为 T2 液压快刃
  const craftRes = ctrl.craft("upgrade_hydraulic_blade");
  assert.strictEqual(craftRes.ok, true);
  assert.strictEqual(craftRes.resultDef.id, "hydraulic_blade");
  assert.strictEqual(craftRes.placedIn, "backpack");
  assert.strictEqual(ctrl.prepHands.left, craftRes.product.uid, "改造后左手应自动继承新武器");
  // 验证显著机制与手感提升
  assert.ok(craftRes.resultDef.timing.windup < baseDef.timing.windup * 0.65);
  assert.ok(craftRes.resultDef.timing.recovery < baseDef.timing.recovery * 0.65);
  assert.strictEqual(craftRes.resultDef.combat.multiHit, 2);
  // 装配台 Lv1 耐久+2、次数+2 加成
  assert.strictEqual(craftRes.product.maxDurability, ITEMS_BY_ID.hydraulic_blade.maxDurability + 2);
  assert.strictEqual(craftRes.product.maxCharges, ITEMS_BY_ID.hydraulic_blade.maxCharges + 2);
});

// 4. 双手三阶段状态机完整推进与防双持复制校验
test("4. 双手独立推进 windup→active→recovery 并防止同一武器占据双手", () => {
  const ctrl = makeController();
  ctrl.debugSetEncounter("enc_debug_single");
  ctrl.startBattle();
  const b = ctrl.battle;

  assert.strictEqual(b.hands.left.phase, "windup");
  assert.strictEqual(b.hands.right.phase, "windup");

  const leftUid = b.hands.left.slottedWeaponUid;
  // 把左手武器拖到右手，左手应自动卸下避免复制
  const moveRes = b.assignToHand("right", { kind: "item", itemUid: leftUid });
  assert.strictEqual(moveRes.ok, true);
  assert.strictEqual(b.hands.right.slottedWeaponUid, leftUid);
  assert.strictEqual(b.hands.left.slottedWeaponUid, null);

  // 推进时间验证右手经历 windup → active → recovery → 再次 windup
  const phasesSeen = new Set([b.hands.right.phase]);
  for (let i = 0; i < 120; i++) {
    b.step(0.05);
    phasesSeen.add(b.hands.right.phase);
    if (b.finished) break;
  }
  assert.ok(phasesSeen.has("windup"));
  assert.ok(phasesSeen.has("active"));
  assert.ok(phasesSeen.has("recovery"));
  assert.ok(b.metrics.attacksMade >= 1);
});

// 5. 输入缓冲队列 + 精确中文拒绝原因（条件不符/次数耗尽/冷却/能量不足）
test("5. 后摇期输入缓冲零延迟衔接 + 精准不可用原因返回", () => {
  const ctrl = makeController();
  ctrl.debugSetEncounter("enc_debug_single");
  ctrl.startBattle();
  const b = ctrl.battle;

  // 未破防时释放【弱点处决】应返回精确条件不符原因
  const condFail = b.validateAction({ kind: "skill", skillId: "execute_surge" });
  assert.strictEqual(condFail.ok, false);
  assert.strictEqual(condFail.code, "CONDITION_NOT_MET");
  assert.ok(condFail.reason.includes("破防"));

  // 让左手进入 recovery 阶段
  while (b.hands.left.phase !== "recovery" && !b.finished) {
    b.step(0.05);
  }
  assert.strictEqual(b.hands.left.phase, "recovery");

  // 后摇期间将【破甲重击】拖入左手 → 应写入输入缓冲
  b.player.energy = 3.0;
  const bufRes = b.assignToHand("left", { kind: "skill", skillId: "break_strike" });
  assert.strictEqual(bufRes.ok, true);
  assert.strictEqual(bufRes.buffered, true);
  assert.strictEqual(b.hands.left.bufferedAction.skillId, "break_strike");

  // 推进至后摇结束，验证缓冲无缝转入 windup
  let firedSkillWindup = false;
  for (let i = 0; i < 60; i++) {
    b.step(0.05);
    if (b.hands.left.phase === "windup" && b.hands.left.activeAction && b.hands.left.activeAction.skillId === "break_strike") {
      firedSkillWindup = true;
      break;
    }
  }
  assert.strictEqual(firedSkillWindup, true, "后摇结束应自动触发缓冲技能起手");
  assert.strictEqual(b.metrics.bufferedTriggers, 1);

  // 继续推进至破甲重击结算（给敌人挂破防），再验证冷却与能量原因
  for (let i = 0; i < 30; i++) b.step(0.05);
  assert.strictEqual(b.validateAction({ kind: "skill", skillId: "break_strike" }).code, "ON_COOLDOWN");

  // 目标已破防，现在测试弱点处决 2 次用尽提示
  b.player.energy = 4.0;
  b.skillUsesLeft.execute_surge = 0;
  assert.strictEqual(b.validateAction({ kind: "skill", skillId: "execute_surge" }).code, "NO_USES");
});

// 6. 瞬发应急消耗品绕过双手后摇 + 副作用/理智/暗账/延迟反噬钩子
test("6. 双手后摇锁定期瞬发补给 0 延迟生效并触发理智/暗账/延迟反噬钩子", () => {
  const ctrl = makeController();
  // 把暂存区的应急肾上腺素放入背包
  const stimInStash = ctrl.stash.find((i) => i.itemId === "stim_ampoule");
  assert.ok(stimInStash);
  assert.strictEqual(ctrl.autoPlaceFromStash(stimInStash.uid).ok, true);

  ctrl.debugSetEncounter("enc_debug_single");
  ctrl.startBattle();
  const b = ctrl.battle;

  // 强行将双手均设为后摇锁定态
  b.hands.left.phase = "recovery";
  b.hands.left.phaseDuration = 2.0;
  b.hands.left.phaseTimer = 0;
  b.hands.right.phase = "recovery";
  b.hands.right.phaseDuration = 2.0;
  b.hands.right.phaseTimer = 0;

  const sanBefore = b.player.sanity;
  const debtBefore = b.player.hiddenDebt;
  const shieldBefore = b.player.shield;

  // 双手都在后摇，瞬发肾上腺素必须立刻生效！
  const useRes = b.triggerInstantConsumable(stimInStash.uid);
  assert.strictEqual(useRes.ok, true);
  assert.strictEqual(useRes.instant, true);
  assert.ok(b.player.shield >= shieldBefore + 18);
  assert.strictEqual(b.player.sanity, sanBefore - 10, "应触发 SAN -10 副作用");
  assert.strictEqual(b.player.hiddenDebt, debtBefore + 1, "应触发暗账 +1 钩子");
  assert.strictEqual(b.metrics.instantUses, 1);

  // 推进 5.2s，验证延迟反噬 fatigue 触发
  for (let i = 0; i < 110; i++) {
    b.step(0.05);
    if (b.player.statuses.fatigue) break;
  }
  assert.ok(b.player.statuses.fatigue && b.player.statuses.fatigue.remaining > 0, "药效后应触发 fatigue 反噬");
});

// 7. 读条打断（敌断玩家 / 玩家断敌）与手动取消退还结算
test("7. 读条打断双向验证（敌断玩家抬手 + 玩家断敌蓄力）与手动取消退能", () => {
  const ctrl = makeController();
  ctrl.debugSetEncounter("enc_debug_disrupt"); // 单敌电弧干扰机
  ctrl.startBattle();
  const b = ctrl.battle;

  // 7a) 覆盖当前武器抬手(+1取消)后再手动取消技能抬手(+1取消)，应全额退还能量
  b.player.energy = 3.0;
  const castR = b.assignToHand("left", { kind: "skill", skillId: "break_strike" });
  assert.strictEqual(castR.ok, true);
  assert.strictEqual(b.hands.left.phase, "windup");
  assert.ok(Math.abs(b.player.energy - 2.0) < 1e-6);
  const cancelR = b.cancelHand("left", false);
  assert.strictEqual(cancelR.ok, true);
  assert.ok(Math.abs(b.player.energy - 3.0) < 1e-6, "手动取消应退还消耗能量");
  assert.strictEqual(b.metrics.playerWindupsCancelled, 2);

  // 7b) 敌方干扰脉冲命中正在抬手的玩家 → 打断玩家读条
  const drone = b.enemies[0];
  const disruptIdx = drone.intents.findIndex((it) => it.disruptPlayerWindup);
  assert.ok(disruptIdx >= 0, "电弧干扰机应含干扰脉冲意图");
  drone.intentIndex = disruptIdx;
  drone.currentIntent = drone.intents[disruptIdx];
  drone.phase = "windup";
  drone.phaseDuration = 0.2;
  drone.phaseTimer = 0.15;
  b.hands.left.phase = "idle";
  b.assignToHand("left", { kind: "skill", skillId: "break_strike" });
  assert.strictEqual(b.hands.left.phase, "windup");

  b.step(0.1); // 触发干扰脉冲结算
  assert.strictEqual(b.metrics.playerWindupsInterrupted, 1, "敌方干扰脉冲应打断玩家读条");
  assert.strictEqual(b.hands.left.phase, "recovery", "被打断后应进入顿挫后摇");

  // 7c) 玩家破甲重击打断蓄力重锤手蓄力
  const ctrl2 = makeController();
  ctrl2.debugSetEncounter("enc_debug_single");
  ctrl2.startBattle();
  const b2 = ctrl2.battle;
  b2.setAutoSlowEnabled(false); // 保持 1x 推进
  const crusher = b2.enemies[0];
  const chargeIdx = crusher.intents.findIndex((it) => it.interruptible);
  crusher.intentIndex = chargeIdx;
  crusher.currentIntent = crusher.intents[chargeIdx];
  crusher.phase = "windup";
  crusher.phaseDuration = 3.3;
  crusher.phaseTimer = 1.0;

  b2.player.energy = 3.0;
  b2.assignToHand("left", { kind: "skill", skillId: "break_strike" });
  for (let i = 0; i < 20; i++) b2.step(0.05);
  assert.strictEqual(b2.metrics.interrupts, 1, "应成功打断重锤手蓄力");
  assert.ok(crusher.statuses.stun && crusher.statuses.stun.remaining > 0, "被打断目标应进入眩晕");
  assert.ok(crusher.statuses.exposed && crusher.statuses.exposed.remaining > 0, "被打断目标应挂破绽");
});

// 8. 战术暂停 (0x) 与慢放 (0.35x) 策略操作验证
test("8. 战术暂停(0x)冻结时间但允许切目标/拖入手槽/瞬发，慢放按 0.35x 推进", () => {
  const ctrl = makeController();
  ctrl.startBattle(); // 第1波双敌
  const b = ctrl.battle;

  b.setSpeedMode("pause");
  assert.strictEqual(b.paused, true);
  const t0 = b.elapsed;
  b.step(1.0);
  assert.strictEqual(b.elapsed, t0, "暂停期间战斗时间必须冻结");

  // 暂停期间切换锁定第 2 个敌人 + 左手换技能 + 使用瞬发饮剂
  const e2 = b.enemies[1];
  assert.strictEqual(b.selectTarget(e2.uid).ok, true);
  assert.strictEqual(b.selectedTargetUid, e2.uid);
  assert.strictEqual(b.assignToHand("left", { kind: "skill", skillId: "guard_brace" }).ok, true);
  const drink = ctrl.backpack.entries.find((e) => e.itemId === "electrolyte_drink");
  assert.strictEqual(b.triggerInstantConsumable(drink.uid).ok, true);

  // 切 0.35x 慢放，推进 1.0s 真实时间，战斗内应只前进 0.35s
  b.setSpeedMode("slow");
  b.step(1.0);
  assert.ok(Math.abs(b.elapsed - 0.35) < 0.02, `慢放时间应为 ~0.35s，实际 ${b.elapsed}`);
});

// 9. 经济变现、补给交易、局外设施与战败/安全撤离结算闭环
test("9. 经济变现、交易、局外据点设施升级及战败清零/保留与安全撤离闭环", () => {
  const ctrl = makeController();
  const scrip = ctrl.backpack.entries.find((e) => e.itemId === "brass_scrip");
  assert.ok(scrip);
  const credits0 = ctrl.metaState.credits;
  const liqRes = ctrl.liquidateEconomyItem("backpack", scrip.uid);
  assert.strictEqual(liqRes.ok, true);
  assert.strictEqual(ctrl.metaState.credits, credits0 + 30);

  // 升级战地医疗站 Lv1（最大 HP +15）与回收保险箱 Lv1（战败保 1 件 + 50% 经济残值）
  ctrl.debugGrantCredits(300);
  ctrl.debugAddPreset("materialPack");
  ctrl.debugAddPreset("materialPack");
  assert.strictEqual(ctrl.upgradeFacility("med_bay").ok, true);
  assert.strictEqual(ctrl.playerMaxHp, CONFIG.player.maxHp + 15);
  assert.strictEqual(ctrl.upgradeFacility("extraction_locker").ok, true);

  // 升级背囊架至 Lv2 → 背包应扩容至 6×6
  assert.strictEqual(ctrl.upgradeFacility("pack_rig").ok, true);
  assert.strictEqual(ctrl.upgradeFacility("pack_rig").ok, true);
  assert.strictEqual(ctrl.backpack.rows, 6);

  // 补给交易购买电解质饮剂
  const buyRes = ctrl.buyExchangeOffer("buy_electrolyte");
  assert.strictEqual(buyRes.ok, true);

  // 模拟战败：随身常规品清零，keep_on_fail + 保险箱保护品 + 局外据点设施保留！
  ctrl.debugAddPreset("economyPack"); // 含 abyss_coin (extract_only)
  ctrl.startBattle();
  ctrl.battle.player.hp = 0;
  ctrl.stepBattle(0.05);
  assert.strictEqual(ctrl.phase, "defeat");
  assert.ok(ctrl.lastRunSummary.kept.length >= 2, "应保留 keep_on_fail 与保险箱保护品");
  assert.ok(ctrl.lastRunSummary.wiped.length >= 1, "常规随身品应清零");
  assert.ok(ctrl.lastRunSummary.salvagedCredits > 0, "保险箱应回收 extract_only 经济品残值");

  // 重开后验证局外设施永久保留（6×6 背包 + 最大生命 +15 仍在）
  ctrl.restartAfterRunEnd();
  assert.strictEqual(ctrl.phase, "prep");
  assert.strictEqual(ctrl.metaState.facilityLevels.med_bay, 1);
  assert.strictEqual(ctrl.metaState.facilityLevels.pack_rig, 2);
  assert.strictEqual(ctrl.backpack.rows, 6);
  assert.strictEqual(ctrl.playerMaxHp, CONFIG.player.maxHp + 15);

  // 模拟胜利后安全撤离
  ctrl.startBattle();
  for (const e of ctrl.battle.enemies) {
    e.hp = 0;
    e.alive = false;
  }
  ctrl.stepBattle(0.05);
  assert.strictEqual(ctrl.phase, "reward");
  const extRes = ctrl.extractAfterVictory();
  assert.strictEqual(extRes.ok, true);
  assert.strictEqual(ctrl.phase, "extract");
  assert.strictEqual(ctrl.metaStats.totalExtracts, 1);
});

// 10. 同 Seed 确定性回放 + 《潜渊暗界》感知压制钩子验证
test("10. 同 Seed 战斗确定性一致 + 感知/理智压制钩子实时验证", () => {
  const runSim = () => {
    const c = makeController({ seed: "det-v2-check" });
    c.debugSetEncounter("enc_1_duet");
    c.startBattle();
    for (let i = 0; i < 160 && !c.battle.finished; i++) {
      c.stepBattle(0.1);
    }
    return {
      hp: c.playerHp,
      elapsed: c.battle.elapsed,
      dmg: c.battle.metrics.totalDamageDealt,
      taken: c.battle.metrics.totalDamageTaken,
    };
  };
  const r1 = runSim();
  const r2 = runSim();
  assert.deepStrictEqual(r1, r2, "同 Seed 确定性战斗结果必须完全一致");

  // 验证感知压力钩子开关
  const cSan = makeController({ seed: "san-check" });
  cSan.debugTogglePerception(true);
  cSan.setAutoSlowEnabled(false); // 保持恒定 1x 测理智衰减速率
  cSan.debugSetEncounter("enc_debug_single");
  cSan.startBattle();
  assert.strictEqual(cSan.battle.perceptionEnabled, true);
  for (let i = 0; i < 65 && !cSan.battle.finished; i++) {
    cSan.battle.enemies[0].hp = cSan.battle.enemies[0].maxHp; // 保持战斗进行以验证持续感知衰减
    cSan.battle.player.hp = cSan.battle.player.maxHp;
    cSan.battle.step(0.5);
  }
  assert.ok(cSan.battle.player.sanity < 60, `开启感知压力后理智应随时间衰减，实际 ${cSan.battle.player.sanity}`);
  assert.notStrictEqual(cSan.battle.player.perceptionBand, "clear", "低理智应触发感知带宽收窄");
});

// 11. 蓄力自动慢放闭环（自动切 0.35x → 打断/结束后恢复 1x，且不干扰开关/手动暂停）
test("11. 敌方进入可打断蓄力自动切 0.35x 慢放，窗口结束后自动恢复 1x，且开关可控", () => {
  const ctrl = makeController();
  ctrl.startBattle(); // 第 1 波含电弧干扰机（首意图为可打断干扰脉冲）
  const b = ctrl.battle;
  assert.strictEqual(b.autoSlowEnabled, true);
  assert.strictEqual(b.timeScale, 1.0);

  // 自然推进至干扰机进入可打断蓄力（无需任何调试注入）
  let sawAutoSlow = false;
  for (let i = 0; i < 60 && !b.finished; i++) {
    b.step(0.1);
    if (b.autoSlowActive) {
      sawAutoSlow = true;
      break;
    }
  }
  assert.strictEqual(sawAutoSlow, true, "第 1 波自然推进应触发蓄力自动慢放");
  assert.ok(Math.abs(b.timeScale - 0.35) < 0.01, `自动慢放应为 0.35x，实际 ${b.timeScale}`);

  // 调试辅助：验证打断后自动恢复 1.0x
  b.player.energy = 3.0;
  const qRes = b.queueSkillAuto("break_strike");
  assert.strictEqual(qRes.ok, true);
  for (let i = 0; i < 60 && b.metrics.interrupts === 0 && !b.finished; i++) {
    b.step(0.1);
  }
  assert.strictEqual(b.metrics.interrupts, 1, "应成功打断干扰机蓄力");
  assert.strictEqual(b.autoSlowActive, false, "打断后自动慢放状态应解除");
  assert.ok(Math.abs(b.timeScale - 1.0) < 0.01, `打断后应自动恢复 1.0x，实际 ${b.timeScale}`);

  // 关闭自动慢放开关后，强制蓄力不应自动降速
  ctrl.setAutoSlowEnabled(false);
  const fc = ctrl.debugForceEnemyCharge();
  assert.strictEqual(fc.ok, true);
  assert.strictEqual(b.autoSlowActive, false);
  assert.ok(Math.abs(b.timeScale - 1.0) < 0.01);
});

// 12. 智能一键打断排程（5步→1步）+ 压血调试辅助
test("12. 双手普攻抬手且锁敌未蓄力时，按破甲自动锁蓄力目标并即时覆盖普攻成功打断", () => {
  const ctrl = makeController();
  ctrl.startBattle(); // 第 1 波：[0]清道夫(默认锁敌) + [1]电弧干扰机(可打断)
  const b = ctrl.battle;
  b.setAutoSlowEnabled(false); // 便于快速 1x 步进

  // 推进直至干扰机进入可打断 windup，同时保证玩家默认仍锁定清道夫且双手处于自动抬手
  for (let i = 0; i < 40 && b.getInterruptibleEnemies().length === 0; i++) {
    b.step(0.1);
  }
  const charging = b.getInterruptibleEnemies();
  assert.strictEqual(charging.length, 1, "第 1 波应自然出现可打断蓄力目标");
  assert.strictEqual(b.selectedTargetUid, b.enemies[0].uid, "初始锁定目标应仍为第 1 个清道夫");

  // 确保双手均处于自动装备 windup 态
  b.hands.left.phase = "windup";
  b.hands.left.phaseTimer = 0.2;
  b.hands.left.phaseDuration = 1.2;
  b.hands.right.phase = "windup";
  b.hands.right.phaseTimer = 0.2;
  b.hands.right.phaseDuration = 1.1;
  b.player.energy = 3.0;

  // 仅一步调用 queueSkillAuto("break_strike")：应自动切目标 + 直接覆盖自动普攻起手（非缓冲！）
  const res = b.queueSkillAuto("break_strike");
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.buffered, false, "蓄力窗口按打断技应直接覆盖自动普攻而非苦等缓冲");
  assert.strictEqual(res.smartOverride, true);
  assert.strictEqual(b.selectedTargetUid, charging[0].uid, "应自动切换锁定到蓄力目标");

  // 推进 0.8s 应成功打断干扰机蓄力
  for (let i = 0; i < 20 && !b.finished; i++) b.step(0.05);
  assert.strictEqual(b.metrics.interrupts, 1, "一键智能打断应成功打断蓄力");

  // 验证压血 15% 调试辅助
  const low = ctrl.debugSetPlayerLowHp(0.15);
  assert.strictEqual(low.ok, true);
  assert.ok(b.player.hp <= Math.ceil(b.player.maxHp * 0.16) && b.player.shield === 0);
});

console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===\n`);
if (failed > 0) process.exit(1);
