/* ============================================================
 * mvp_prototype/tests/mvp_selftest.js —— MVP 无头核心全链路自动化门禁
 *
 * 运行方式：
 *   node mvp_prototype/tests/mvp_selftest.js
 *   或 npm run test:mvp
 * ============================================================ */
"use strict";

const assert = require("assert");
const CONFIG = require("../data/config.js");
const { ITEMS_BY_ID } = require("../data/items.js");
const RECIPES = require("../data/recipes.js");
const { SKILLS, SKILLS_BY_ID } = require("../data/skills.js");
const { ENEMIES, ENCOUNTERS, ENCOUNTER_SCALING } = require("../data/enemies.js");

const Shape = require("../core/shape.js");
const { BackpackGrid, createItemInstance } = require("../core/backpack.js");
const Crafting = require("../core/crafting.js");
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
        skillsList: SKILLS,
        skillsById: SKILLS_BY_ID,
        enemiesById: ENEMIES,
        encounters: ENCOUNTERS,
        encounterScaling: ENCOUNTER_SCALING,
        seed: "selftest-seed-01",
      },
      opts || {}
    )
  );
}

console.log("\n=== MVP Prototype Headless Selftest ===");

// 1. 形状旋转与背包网格冲突/空间不足检测
test("1. 多格异形旋转、越界/占位冲突拦截与满格空间不足提示", () => {
  const g = Shape.parse(ITEMS_BY_ID.bolt_pistol.shape); // L 型 2×2 缺角
  assert.strictEqual(g.cells.length, 3);
  const r1 = Shape.rotate(g, 1);
  const r4 = Shape.rotate(g, 4);
  assert.strictEqual(r1.cells.length, 3);
  assert.deepStrictEqual(r4.cells, g.cells);

  const bp = new BackpackGrid({ cols: 3, rows: 2, itemsById: ITEMS_BY_ID });
  const a = createItemInstance(ITEMS_BY_ID.pipe_club, "w1"); // 1×3
  // 竖放 1×3 放入 3×2 网格应越界
  const oob = bp.place(a, 0, 0, 0);
  assert.strictEqual(oob.ok, false);
  assert.strictEqual(oob.code, "OUT_OF_BOUNDS");

  // 旋转 90° 后横放 3×1 应成功
  const ok = bp.place(a, 0, 0, 1);
  assert.strictEqual(ok.ok, true);

  // 同位置再放物品应报 CELL_OCCUPIED
  const b = createItemInstance(ITEMS_BY_ID.scrap_metal, "m1");
  const occ = bp.place(b, 1, 0, 0);
  assert.strictEqual(occ.ok, false);
  assert.strictEqual(occ.code, "CELL_OCCUPIED");

  // 填满第二行后，findFirstFit 返回 null（空间不足）
  assert.strictEqual(bp.place(createItemInstance(ITEMS_BY_ID.scrap_metal, "m2"), 0, 1, 0).ok, true);
  assert.strictEqual(bp.place(createItemInstance(ITEMS_BY_ID.scrap_metal, "m3"), 1, 1, 0).ok, true);
  assert.strictEqual(bp.place(createItemInstance(ITEMS_BY_ID.scrap_metal, "m4"), 2, 1, 0).ok, true);
  assert.strictEqual(bp.getFreeCellCount(), 0);
  assert.strictEqual(bp.findFirstFit(ITEMS_BY_ID.scrap_metal), null);
});

// 2. 四邻接功能联动件加成计算
test("2. 功能联动件 4 邻接加成计算与非邻接隔离", () => {
  const bp = new BackpackGrid({ cols: 6, rows: 5, itemsById: ITEMS_BY_ID });
  const w1 = createItemInstance(ITEMS_BY_ID.makeshift_shiv, "w1"); // (0,0)-(0,1)
  const w2 = createItemInstance(ITEMS_BY_ID.bolt_pistol, "w2");    // (4,3) 远离模块
  const shield = createItemInstance(ITEMS_BY_ID.scrap_shield, "s1"); // (2,2)-(3,3)
  const modDmg = createItemInstance(ITEMS_BY_ID.whetstone_pad, "mod1"); // (1,0) 邻接 w1
  const modCoil = createItemInstance(ITEMS_BY_ID.capacitor_coil, "mod2"); // (1,1)-(1,2) 邻接 w1 与 shield(仅攻击生效)
  const modStab = createItemInstance(ITEMS_BY_ID.stabilizer_brace, "mod3"); // (2,1)-(3,1) 邻接 shield

  assert.strictEqual(bp.place(w1, 0, 0, 0).ok, true);
  assert.strictEqual(bp.place(w2, 4, 3, 0).ok, true);
  assert.strictEqual(bp.place(shield, 2, 2, 0).ok, true);
  assert.strictEqual(bp.place(modDmg, 1, 0, 0).ok, true);
  assert.strictEqual(bp.place(modCoil, 1, 1, 0).ok, true);
  assert.strictEqual(bp.place(modStab, 2, 1, 0).ok, true);

  const syn = bp.computeSynergies();
  assert.strictEqual(syn.byTargetUid.w1.damageFlat, 4);
  assert.ok(syn.byTargetUid.w1.speedBonusPct > 0.17);
  assert.strictEqual(syn.byTargetUid.w1.saveChargeEveryN, 3);
  assert.strictEqual(syn.byTargetUid.s1.shieldBonus, 4);
  assert.strictEqual(syn.byTargetUid.s1.durabilitySaveChance, 0.4);
  assert.strictEqual(syn.byTargetUid.w2, undefined);
});

// 3. 跨容器合成、耐久/次数继承与空间不足回退暂存区
test("3. 跨容器合成扣料、继承耐久与次数及满包落暂存区提示", () => {
  const ctrl = makeController();
  // 开局暂存区已有 steel_pipe + scrap_metal + spring_core + power_cell，可直接合成射钉枪
  const res = ctrl.craft("craft_bolt_pistol");
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.product.itemId, "bolt_pistol");
  assert.strictEqual(res.product.durability, ITEMS_BY_ID.bolt_pistol.maxDurability);
  assert.strictEqual(res.product.charges, ITEMS_BY_ID.bolt_pistol.maxCharges);
  assert.strictEqual(res.placedIn, "backpack");

  // 填满背包后再合成，产物应安全落入暂存区并带明确提示
  const bp = new BackpackGrid({ cols: 2, rows: 1, itemsById: ITEMS_BY_ID });
  bp.place(createItemInstance(ITEMS_BY_ID.scrap_metal, "fill1"), 0, 0, 0);
  bp.place(createItemInstance(ITEMS_BY_ID.scrap_metal, "fill2"), 1, 0, 0);
  const stash = [
    createItemInstance(ITEMS_BY_ID.steel_pipe, "st1"),
    createItemInstance(ITEMS_BY_ID.power_cell, "st2"),
  ];
  let idSeq = 10;
  const fullCraft = Crafting.craftRecipe({
    recipeId: "craft_shock_baton",
    recipes: RECIPES,
    itemsById: ITEMS_BY_ID,
    backpack: bp,
    stash,
    nextUid: () => `p_${++idSeq}`,
  });
  assert.strictEqual(fullCraft.ok, true);
  assert.strictEqual(fullCraft.placedIn, "stash");
  assert.ok(fullCraft.spaceWarning.includes("空间不足"));
  assert.strictEqual(stash.length, 1);
  assert.strictEqual(stash[0].itemId, "shock_baton");
});

// 4. 武器耐久/次数耗尽 → 切备用武器 → 全损坏切空手兜底
test("4. 武器耐久耗尽自动切换备选武器与空手兜底攻击", () => {
  const ctrl = makeController();
  // 清空初始背包，放入两把仅剩 1 耐久的武器
  ctrl.backpack.entries = [];
  const w1 = createItemInstance(ITEMS_BY_ID.makeshift_shiv, "low_w1", { durability: 1, charges: 5 });
  const w2 = createItemInstance(ITEMS_BY_ID.shock_baton, "low_w2", { durability: 5, charges: 1 });
  ctrl.backpack.place(w1, 0, 0, 0);
  ctrl.backpack.place(w2, 2, 0, 0);

  let brokenCount = 0;
  let fallbackTriggered = false;
  ctrl.bus.on("weapon_broken", () => brokenCount++);
  ctrl.bus.on("fallback_mode", () => {
    fallbackTriggered = true;
  });

  ctrl.startBattle();
  // 推进 8 秒，足够两把武器依次耗尽并打出空手兜底攻击
  for (let i = 0; i < 80; i++) {
    ctrl.stepBattle(0.1);
    if (ctrl.phase !== "battle") break;
  }

  assert.strictEqual(w1.broken, true);
  assert.strictEqual(w2.broken, true);
  assert.strictEqual(brokenCount, 2);
  assert.strictEqual(fallbackTriggered, true);
  assert.ok(ctrl.battle.metrics.fallbackAttacks >= 1, "应至少触发一次空手兜底攻击");
});

// 5. 手动切换目标、主动技能打断蓄力与代价超载、战中消耗品修补与治疗
test("5. 手动切换目标、技能打断蓄力、超载耐久代价与战中消耗品", () => {
  const ctrl = makeController();
  ctrl.debugSetEncounter("enc_2_shield_crusher"); // [scrap_guard, heavy_crusher]

  // 背包放入震撼弹与修补包，并先让主武器受损便于测修补
  const shiv = ctrl.backpack.getActiveWeapon();
  shiv.durability = 3;
  shiv.charges = 4;
  ctrl.backpack.place(createItemInstance(ITEMS_BY_ID.emp_grenade, "emp1"), 3, 0, 0);
  ctrl.backpack.place(createItemInstance(ITEMS_BY_ID.repair_kit, "rep1"), 4, 0, 0);

  ctrl.startBattle();
  const battle = ctrl.battle;
  const crusher = battle.enemies[1];
  assert.strictEqual(crusher.templateId, "heavy_crusher");

  // 手动切换目标至第 2 个敌人（重锤手）
  const selRes = battle.selectTarget(crusher.uid);
  assert.strictEqual(selRes.ok, true);
  assert.strictEqual(battle.selectedTargetUid, crusher.uid);

  // 战中使用震撼弹：精准命中选定目标重锤手并施加破防
  const hpBefore = crusher.hp;
  const empRes = battle.useConsumable("emp1");
  assert.strictEqual(empRes.ok, true);
  assert.ok(crusher.hp < hpBefore, "震撼弹应命中当前锁定目标");
  assert.ok(crusher.statuses.vulnerable, "震撼弹应施加破防状态");
  assert.strictEqual(ctrl.backpack.getByUid("emp1"), null, "次数归零后应移除消耗品");

  // 推进直到重锤手进入蓄力态，用破甲强击打断（确保其血量足够观察蓄力与打断后眩晕）
  crusher.hp = 120;
  crusher.maxHp = 120;
  let interrupted = false;
  ctrl.bus.on("enemy_interrupted", () => {
    interrupted = true;
  });
  for (let i = 0; i < 120; i++) {
    if (crusher.charging && battle.player.energy >= 1 && battle.skillCooldowns.break_strike <= 0) {
      const cast = battle.castSkill("break_strike");
      assert.strictEqual(cast.ok, true);
      break;
    }
    ctrl.stepBattle(0.1);
    if (ctrl.phase !== "battle") break;
  }
  assert.strictEqual(interrupted, true, "破甲强击应成功打断敌方蓄力");
  assert.ok(crusher.statuses.stun && crusher.statuses.stun.remaining > 0, "被打断后重锤手应进入眩晕");

  // 测试应急格挡技能
  battle.player.energy = 3;
  battle.skillCooldowns.guard_brace = 0;
  const guardRes = battle.castSkill("guard_brace");
  assert.strictEqual(guardRes.ok, true);
  assert.ok(battle.player.shield >= 22);

  // 测试超载聚焦技能的额外耐久代价
  battle.skillCooldowns.overdrive_focus = 0;
  const odRes = battle.castSkill("overdrive_focus");
  assert.strictEqual(odRes.ok, true);
  assert.ok(battle.player.statuses.overdrive, "应获得超载状态");

  // 战中使用修补包恢复武器耐久与次数
  const durBeforeRep = shiv.durability;
  const repRes = battle.useConsumable("rep1");
  assert.strictEqual(repRes.ok, true);
  assert.ok(shiv.durability > durBeforeRep, "修补包应恢复武器耐久");
});

// 6. 单局循环（胜利领奖进下波 + 调试战前快照重置 + 战败清零与 keep_on_fail 保留）
test("6. 完整 Roguelite 单局循环、战前快照重置与战败清零保留结算", () => {
  const ctrl = makeController();
  // 先合成强力武器与防身盾，保证稳定通关第 1 波
  ctrl.debugAddPreset("materialsPack");
  assert.strictEqual(ctrl.craft("craft_pipe_club").ok, true);
  assert.strictEqual(ctrl.craft("craft_scrap_shield").ok, true);

  // 确认背包或暂存区持有 keep_on_fail 的裂刃图纸
  assert.ok(
    ctrl.stash.some((it) => it.itemId === "blueprint_blade"),
    "测试包中应包含 keep_on_fail 图纸"
  );

  ctrl.startBattle();
  for (let i = 0; i < 300 && ctrl.phase === "battle"; i++) {
    ctrl.stepBattle(0.1);
  }
  assert.strictEqual(ctrl.phase, "reward", "配装强化后应击败第 1 波进入战利品结算");
  assert.strictEqual(ctrl.pendingLoot.length, CONFIG.reward.dropCount);

  // 验证调试重置战斗可将状态回退到开战前快照
  const resetRes = ctrl.debugResetBattle();
  assert.strictEqual(resetRes.ok, true);
  assert.strictEqual(ctrl.phase, "prep");
  assert.strictEqual(ctrl.wave, 1);

  // 再次打赢并领取战利品进入第 2 波
  ctrl.startBattle();
  for (let i = 0; i < 300 && ctrl.phase === "battle"; i++) {
    ctrl.stepBattle(0.1);
  }
  assert.strictEqual(ctrl.phase, "reward");
  const claim = ctrl.claimLootAndNextWave(true);
  assert.strictEqual(claim.ok, true);
  assert.strictEqual(ctrl.wave, 2);
  assert.strictEqual(ctrl.phase, "prep");

  // 构造必败场景验证战败清零与 keep_on_fail 保留 + 跨局统计保留
  ctrl.playerHp = 5;
  ctrl.backpack.entries = [];
  ctrl.startBattle();
  for (let i = 0; i < 200 && ctrl.phase === "battle"; i++) {
    ctrl.stepBattle(0.1);
  }
  assert.strictEqual(ctrl.phase, "defeat");
  assert.ok(ctrl.lastRunSummary.kept.some((k) => k.itemId === "blueprint_blade"), "裂刃图纸应被保留");
  assert.ok(ctrl.lastRunSummary.wiped.length > 0, "常规随身物品应被清零");

  const prevWins = ctrl.metaStats.totalWins;
  ctrl.restartAfterDefeat();
  assert.strictEqual(ctrl.phase, "prep");
  assert.strictEqual(ctrl.wave, 1);
  assert.strictEqual(ctrl.metaStats.totalWins, prevWins, "跨局胜场统计应保留");
  assert.ok(
    ctrl.stash.some((it) => it.itemId === "blueprint_blade"),
    "保留图纸应出现在新一局暂存区中"
  );
});

// 7. 扩展钩子注入验证 & 同种子确定性复现
test("7. 《潜渊暗界》规则钩子注入与同种子确定性复现", () => {
  // 7a) 自定义规则破局钩子：敌方未破防时我方伤害减半，技能触发扣理智
  let sanityLost = 0;
  const customCtrl = makeController({
    hooks: {
      onBeforeDamage(ctx) {
        if (ctx.sourceSide === "player" && !(ctx.target.statuses && ctx.target.statuses.vulnerable)) {
          ctx.multiplier *= 0.5;
          ctx.notes.push("规则压制×0.5");
        }
      },
      onAfterActionCost(ctx) {
        if (ctx.kind === "skill") {
          sanityLost += 5;
          ctx.notes.push("理智-5");
        }
      },
    },
  });

  const breakdowns = [];
  customCtrl.bus.on("damage", ({ payload }) => {
    if (payload.sourceSide === "player") breakdowns.push(payload.breakdown);
  });
  customCtrl.startBattle();
  customCtrl.battle.castSkill("guard_brace");
  for (let i = 0; i < 20; i++) customCtrl.stepBattle(0.1);
  assert.strictEqual(sanityLost, 5, "自定义代价钩子应生效");
  assert.ok(
    breakdowns.some((b) => b.includes("规则压制×0.5")),
    "自定义伤害规则钩子应写入伤害拆解"
  );

  // 7b) 同种子跑两遍，战斗最终统计完全一致
  function runDeterministic(seed) {
    const c = makeController({ seed });
    c.craft("craft_pipe_club");
    c.startBattle();
    for (let i = 0; i < 150 && c.phase === "battle"; i++) {
      if (i === 25) c.battle.castSkill("break_strike");
      c.stepBattle(0.1);
    }
    return JSON.stringify({
      phase: c.phase,
      hp: c.playerHp,
      metrics: c.battle.metrics,
      bp: c.backpack.snapshot(),
    });
  }
  const snapA = runDeterministic("det-seed-99");
  const snapB = runDeterministic("det-seed-99");
  assert.strictEqual(snapA, snapB, "相同种子与操作序列应得到字节级一致结果");
});

console.log(`\nResult: ${passed}/${passed + failed} PASS`);
if (failed > 0) process.exit(1);
