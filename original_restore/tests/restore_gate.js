/* ============================================================
 * original_restore/tests/restore_gate.js —— 原版《背包地牢》还原 12 大项无头自动化门禁
 *
 * 运行方式：
 *   node original_restore/tests/restore_gate.js
 *   或 npm run test:restore / npm test
 * ============================================================ */
"use strict";

const assert = require("assert");
const zlib = require("zlib");
const crypto = require("crypto");

const SaveKit = require("../../portable_kit/lib/save.js");
const EffectRegistryKit = require("../../portable_kit/lib/effect_registry.js");

const itemsData = require("../data/items_data.json");
const charactersData = require("../data/characters_data.json");
const floorsData = require("../data/floors_and_monsters_data.json");
const eventsData = require("../data/events_data.json");
const assetManifest = require("../data/asset_manifest.json");

const { RunController } = require("../core/run_controller.js");
const { BattleEngine } = require("../core/battle_engine.js");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    const ret = fn();
    if (ret && typeof ret.then === "function") return ret;
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}`);
    console.error("        ", err && err.stack ? err.stack : err);
  }
}

async function testAsync(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}`);
    console.error("        ", err && err.stack ? err.stack : err);
  }
}

function makeRun(opts) {
  return new RunController(
    Object.assign(
      {
        itemsData,
        charactersData,
        floorsData,
        eventsData,
        activeItemIds: assetManifest.activeItemIds,
        seed: "restore-gate-001",
      },
      opts || {}
    )
  );
}

(async () => {
  console.log("\n=== Original Backpack Dungeons Restoration Gate (17 Suites) ===");

  // 1. 真实数据完整性与 9 类全字段 100% 深度覆盖审计
  test("1. 真实数据完整性（536物品/196配方/5角色/31怪物）与活跃池 9 类全字段 100% 真覆盖", () => {
    assert.strictEqual(itemsData.totalCount, 536);
    assert.strictEqual(itemsData.recipeCount, 196);
    assert.strictEqual(Object.keys(charactersData).length, 5);
    assert.strictEqual(Object.keys(floorsData.monstersByName).length, 31);
    assert.strictEqual(floorsData.floors.length, 30);

    const enabledChars = Object.values(charactersData).filter((c) => c.enabled);
    assert.strictEqual(enabledChars.length, 1, "单角色聚焦阶段应仅启用冒险家");
    assert.strictEqual(enabledChars[0].id, "adventurer");

    const covAll = EffectRegistryKit.auditItemCoverage(itemsData.itemsById);
    assert.ok(covAll.fullCoverageRate >= 0.80, `全 536 物品核心支持率应≥80%，实际 ${(covAll.fullCoverageRate * 100).toFixed(1)}%`);

    const activeMap = {};
    for (const id of assetManifest.activeItemIds) activeMap[id] = itemsData.itemsById[id];
    const covActive = EffectRegistryKit.auditItemCoverage(activeMap, { deep: true });
    assert.strictEqual(
      covActive.deepSupportedCount,
      covActive.total,
      `活跃池必须 9 类全字段 100% 覆盖（零白板），实际 ${covActive.deepSupportedCount}/${covActive.total}`
    );

    const types = new Set(assetManifest.activeItemIds.map((id) => itemsData.itemsById[id].type));
    for (const needed of ["bag", "weapon", "defense", "accessory", "medium", "relic", "consumable"]) {
      assert.ok(types.has(needed), `活跃物品池缺少品类: ${needed}`);
    }
  });

  // 2. 原版开局 8~9 格紧约束验证（冒险家 9 格 / 刺客 8 格）与未铺包拦截
  test("2. 原版初始 8~9 格包裹紧约束（冒险家 9 格、刺客 8 格）+ 未铺包禁放物品", () => {
    const rAdv = makeRun({ characterId: "adventurer" });
    assert.strictEqual(rAdv.board.cols, 10);
    assert.strictEqual(rAdv.board.rows, 8);
    assert.strictEqual(rAdv.board.getActiveCellCount(), 9, "冒险家开局仅 1 个 3×3 探险者背包（9格）");
    assert.strictEqual(rAdv.board.containers.storage.length, 1, "冒险家开局小血瓶默认在储物格");
    assert.strictEqual(rAdv.board.containers.relics.length, 1, "冒险家开局带 1 件初始遗物");

    // 尝试把武器放到未铺包的 (0,0) 必须被拒绝
    const badPlace = rAdv.board.canPlaceOnBoard("iron_sword", 0, 0, 0);
    assert.strictEqual(badPlace.ok, false);

    const rAsn = makeRun({ characterId: "assassin" });
    assert.strictEqual(rAsn.board.getActiveCellCount(), 8, "刺客开局 暗器匣(6)+腰包(2)=8 格");
    assert.strictEqual(rAsn.board.containers.bags.length, 2);
  });

  // 3. 双层包裹边界：非空包拦截、空洞包裹排除球道、撤销/重做、temporaryItems 拦开战
  test("3. 双层包裹边界（非空拦截/空洞包裹/撤销重做/temporaryItems 拦截开战）", () => {
    const r = makeRun({ characterId: "adventurer" });
    const starterBag = r.board.containers.bags[0];
    // 探险者背包上有武器，不能移动也不能出售
    assert.strictEqual(r.board.moveOnBoard(starterBag.uid, 0, 0, 0).ok, false);
    assert.strictEqual(r.sellItem("bags", starterBag.uid).ok, false);

    // 放一个新包裹并测试撤销/重做
    const added = r.board.addAcquiredItem("leather_bag", "temporary");
    // 临时区有未整理物品，开战必须被拦！
    const blockStart = r.startBattle();
    assert.strictEqual(blockStart.ok, false);
    assert.strictEqual(blockStart.code, "UNORGANIZED_TEMP");

    // 把布包拼到探险者背包右侧 (6,3)，有效格从 9 → 13
    const pl = r.board.placeFromTray("temporary", added.item.uid, 6, 3, 0);
    assert.strictEqual(pl.ok, true);
    assert.strictEqual(r.board.getActiveCellCount(), 13);

    // 撤销 → 回到 9 格且布包回到临时区；重做 → 回到 13 格
    assert.strictEqual(r.board.undo().ok, true);
    assert.strictEqual(r.board.getActiveCellCount(), 9);
    assert.strictEqual(r.board.redo().ok, true);
    assert.strictEqual(r.board.getActiveCellCount(), 13);

    // 放一个 void_interlayer 空洞包裹：可用格增加，但球道边数不变！
    const trackLenBefore = r.board.tracks[0].length;
    const voidAdd = r.board.addAcquiredItem("void_interlayer", "storage");
    const vPl = r.board.placeFromTray("storage", voidAdd.item.uid, 0, 0, 0);
    assert.strictEqual(vPl.ok, true);
    assert.strictEqual(r.board.tracks.length, 1, "空洞包裹不得形成额外球道岛");
    assert.strictEqual(r.board.tracks[0].length, trackLenBefore);
  });

  // 4. 真实原版配方 5 容器发现式合成事务与回滚
  test("4. 真实原版配方发现式合成（腰包+香蕉→香蕉包 / 铁剑+力量徽章→厚重大剑）与取消回滚", () => {
    const r = makeRun({ characterId: "adventurer" });
    r.board.addAcquiredItem("fanny_pack", "storage");
    r.board.addAcquiredItem("banana", "storage");

    const avail = r.board.getAvailableRecipes();
    const bananaBagRecipe = avail.find((x) => x.resultId === "banana_bag");
    assert.ok(bananaBagRecipe && bananaBagRecipe.canCraft, "持有腰包与香蕉后应浮现并可合成香蕉包");

    const storageBefore = r.board.containers.storage.length;
    const begin = r.board.beginCraft("banana_bag");
    assert.strictEqual(begin.ok, true);
    assert.strictEqual(r.board.containers.storage.length, storageBefore - 2);

    // 模拟取消拖拽回滚
    assert.strictEqual(r.board.rollbackCraft().ok, true);
    assert.strictEqual(r.board.containers.storage.length, storageBefore, "回滚后原料必须 100% 复原");

    // 正式合成并放到画布
    assert.strictEqual(r.board.beginCraft("banana_bag").ok, true);
    const fit = r.board.findFirstFitOnBoard("banana_bag", true);
    assert.ok(fit);
    const commit = r.board.commitCraftToBoard(fit.x, fit.y, fit.rotation);
    assert.strictEqual(commit.ok, true);
    assert.strictEqual(commit.item.id, "banana_bag");
  });

  // 5. 7 大品类实战协同验证（包裹被动 / 武器 / 防具受击反击 / 饰品Buff / 媒介连锁 / 遗物 / 消耗品）
  test("5. 7 大品类实战协同（包裹护甲 / 武器触发 / 防具受击 / 饰品Buff / 媒介连锁 / 消耗品）", () => {
    // 构造一个带全部 7 类核心物品的战斗场
    const fakeItems = Object.assign({}, itemsData.itemsById, {
      test_counter_shield: {
        id: "test_counter_shield",
        name: "测试反击盾",
        type: "defense",
        shapePattern: "◉\n▣",
        triggerTypeEffects: {
          circle: { armor: 6, staminaCost: 2 },
          self: { onPlayerHit: { damage: 8, applyEnemyStatus: { poison: 2 } } },
        },
      },
      test_chain_medium: {
        id: "test_chain_medium",
        name: "测试连锁媒介",
        type: "medium",
        shapePattern: "◉\n▣",
        triggerTypeEffects: {
          circle: { triggerSource: "weapon", staminaCost: 0 },
        },
      },
      test_buff_acc: {
        id: "test_buff_acc",
        name: "测试增幅饰品",
        type: "accessory",
        shapePattern: "☆▣☆",
      },
      test_potion: {
        id: "test_potion",
        name: "测试药水",
        type: "consumable",
        shapePattern: "◉\n▣",
        triggerTypeEffects: {
          circle: { healOnTrigger: 15, staminaCost: 0 },
        },
      },
    });

    const b = new BattleEngine({
      itemsById: fakeItems,
      floor: 1,
      seed: "cat7-check",
      playerHp: 80,
      playerMaxHp: 120,
      maxStamina: 60,
      baseBallSpeed: 6,
      minLoopTime: 0.5,
      encounter: {
        id: "test_enc",
        name: "双敌测试",
        enemies: [
          { name: "哥布林", maxHp: 90, damage: 10, cooldown: 1.2, dodge: 0, affixes: [], skills: [] },
          { name: "史莱姆", maxHp: 70, damage: 6, cooldown: 1.8, dodge: 0, affixes: [], skills: [] },
        ],
      },
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }], // 3×3 触发 +3 护甲
      items: [
        { uid: "w1", id: "iron_sword", x: 0, y: 0, rotation: 0 },       // (0,0)-(0,2)
        { uid: "a1", id: "test_buff_acc", x: 1, y: 0, rotation: 0 },    // ☆ 照到 (0,0) w1 和 (2,0) m1
        { uid: "m1", id: "test_chain_medium", x: 2, y: 0, rotation: 0 },// (2,0) 连锁触发 weapon
        { uid: "d1", id: "test_counter_shield", x: 1, y: 1, rotation: 0 },
        { uid: "c1", id: "test_potion", x: 2, y: 2, rotation: 2 },      // 向下边 (2,2,side=2) 触发回血
      ],
      relics: [{ uid: "r1", id: "blood_orb" }],
    });

    assert.ok(b.buffPackages.w1 && b.buffPackages.w1.strength >= 2, "饰品 ☆ 应通过 Buff 拓扑给铁剑加力量");
    b.start();
    let sawChain = false;
    b.bus.on("battle:trigger", ({ payload: d }) => { if (d && d.chained) sawChain = true; });
    for (let i = 0; i < 160 && b.state === "running"; i++) b.step(0.05);

    assert.ok(b.stats.totalArmorGained >= 6, "探险者背包与防具应累计获得护甲");
    assert.ok(b.stats.totalHeal > 0 && b.consumedUids.has("c1"), "消耗品触发回血并标记消耗");
    assert.strictEqual(sawChain, true, "媒介应触发武器连锁");
    assert.ok(b.itemOverview.d1 && b.itemOverview.d1.damage >= 8, "受击后防具 onPlayerHit 应反击造成伤害");
  });

  // 6. 多敌遭遇战（切目标 + 死亡分裂词条 + 0.5x~3x 倍速）
  test("6. 多敌遭遇战（切目标 / 史莱姆死亡分裂 / 倍速切换）", () => {
    const multiEnc = floorsData.encounters.find((e) => e.floorRange[0] === 1 && e.enemies.length >= 2);
    assert.ok(multiEnc, "第 1 层池应存在多敌遭遇模板");
    const b = new BattleEngine({
      itemsById: itemsData.itemsById,
      floor: 1,
      seed: "multi-enemy-test",
      encounter: multiEnc,
      bags: [{ uid: "b1", id: "starter_bag", x: 3, y: 3, rotation: 0 }],
      items: [{ uid: "w1", id: "iron_sword", x: 3, y: 3, rotation: 0 }],
    });
    b.start();
    assert.ok(b.enemies.length >= 2, "多敌遭遇应至少有 2 名敌人");
    const second = b.enemies[1];
    assert.strictEqual(b.selectEnemy(second.uid).ok, true);
    assert.strictEqual(b.selectedEnemyUid, second.uid);
    assert.strictEqual(b.setSpeedScale(3).ok, true);
    assert.strictEqual(b.speedScale, 3);

    // 单独测中史莱姆死亡分裂为 2 个小史莱姆
    const splitBattle = new BattleEngine({
      itemsById: itemsData.itemsById,
      floor: 1,
      seed: "split-check",
      encounter: {
        id: "split_test",
        name: "分裂测试",
        enemies: [
          {
            name: "中史莱姆",
            maxHp: 15,
            damage: 5,
            cooldown: 3,
            affixes: [{ type: "split_on_death", splitCount: 2, splitEnemy: { name: "小史莱姆", maxHp: 20, damage: 3, cooldown: 3, affixes: [], skills: [] } }],
            skills: [],
          },
        ],
      },
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
      items: [{ uid: "w1", id: "iron_sword", x: 0, y: 0, rotation: 0 }],
    });
    splitBattle.start();
    for (let i = 0; i < 120 && splitBattle.enemies.length === 1; i++) splitBattle.step(0.05);
    assert.strictEqual(splitBattle.enemies.length, 3, "中史莱姆死亡后应分裂出 2 个小史莱姆（总计 3 条实体）");
  });

  // 7. 商店完整机制：5 常规 + 3 消耗、锁定跨层保留、刷新递增、跳过商店 +30% 金币
  test("7. 商店机制（5常规+3消耗、锁商品跨层保留、跳过商店 +30% 战斗金币）", () => {
    const r = makeRun({ characterId: "adventurer", seed: "shop-check-01" });
    const stdSlots = r.shopSlots.filter((s) => s.shelf === "standard");
    const conSlots = r.shopSlots.filter((s) => s.shelf === "consumable");
    assert.strictEqual(stdSlots.length, 5);
    assert.strictEqual(conSlots.length, 3);

    // 锁定 0 号商品，刷新后该商品必须保留
    const lockedId = r.shopSlots[0].id;
    assert.strictEqual(r.toggleLockShopSlot(0).locked, true);
    const c0 = r.shopEngine.getRefreshCost(r.shopRefreshCount, r.character);
    assert.strictEqual(r.refreshShop().ok, true);
    assert.strictEqual(r.shopSlots[0].id, lockedId, "锁定商品刷新后必须原位保留");
    assert.strictEqual(r.shopEngine.getRefreshCost(r.shopRefreshCount, r.character), c0 + 1, "刷新费应递增");

    // 另起一局测跳过商店 +30% 金币
    const rSkip = makeRun({ characterId: "adventurer", seed: "shop-skip-01" });
    const goldBefore = rSkip.gold;
    const baseReward = rSkip.getCurrentFloorConfig().baseGoldReward;
    assert.strictEqual(rSkip.startBattle({ skipShop: true }).skippedShopBonus, true);
    for (const e of rSkip.activeBattle.enemies) { e.hp = 0; e.alive = false; }
    rSkip.activeBattle._checkBattleEnd();
    const settled = rSkip.settleBattleResult();
    assert.strictEqual(settled.rewardGold, Math.round(baseReward * 1.3), "跳过商店胜利金币必须 +30%");
    assert.strictEqual(rSkip.gold, goldBefore + settled.rewardGold);
  });

  // 8. 战利品领取/回收、休整三选一与 4 类事件闭环
  test("8. 战利品、休整三选一与 4 类代表事件执行", () => {
    const r = makeRun({ characterId: "adventurer", seed: "stages-check" });
    r.startBattle();
    for (const e of r.activeBattle.enemies) { e.hp = 0; e.alive = false; }
    r.activeBattle._checkBattleEnd();
    const s = r.settleBattleResult();
    assert.strictEqual(s.phase, "reward");
    assert.strictEqual(r.pendingRewards.length, 3);

    const gBefore = r.gold;
    assert.strictEqual(r.claimRewardItem(0, "storage").ok, true);
    assert.strictEqual(r.recycleRewardItem(1).ok, true);
    assert.ok(r.gold > gBefore);
    assert.strictEqual(r.finishRewardStage().phase, "rest");

    const maxStBefore = r.maxStamina;
    const restRes = r.chooseRest("rest_exercise");
    assert.strictEqual(restRes.ok, true);
    assert.strictEqual(r.maxStamina, maxStBefore + 5);
    assert.strictEqual(r.phase, "shop");
    assert.strictEqual(r.floor, 2);

    // 验证事件在第 3 层前触发并可正常结算
    r.floor = 2;
    r.phaseSm.state = "rest";
    const toEv = r.chooseRest("rest_heal");
    assert.strictEqual(toEv.nextPhase, "event", "进入第 3 层前应触发代表事件");
    const opt = r.activeEvent.options[r.activeEvent.options.length - 1];
    assert.strictEqual(r.chooseEventOption(opt.id).ok, true);
    assert.strictEqual(r.phase, "shop");
    assert.strictEqual(r.floor, 3);
  });

  // 9. 同种子字节级确定性复现
  test("9. 同种子跨层确定性复现（商店 + 战斗结果完全一致）", () => {
    function runTwoFloors(seed) {
      const r = makeRun({ characterId: "adventurer", seed });
      const shop1 = r.shopSlots.map((s) => s.id);
      r.startBattle();
      for (let i = 0; i < 400 && r.activeBattle.state === "running"; i++) r.stepBattle(0.1);
      const stats1 = { ...r.activeBattle.stats };
      const settled = r.settleBattleResult();
      return JSON.stringify({ shop1, stats1, rewardIds: (settled.rewards || []).map((x) => x.id) });
    }
    const a = runTwoFloors("determinism-999");
    const b = runTwoFloors("determinism-999");
    assert.strictEqual(a, b, "同种子两遍运行输出必须字节级一致");
  });

  // 10. SHA-256 加密存档导出 / 篡改检测 / 无损导入恢复
  await testAsync("10. SHA-256 加密存档导出、篡改拦截与无损导入恢复", async () => {
    const adapter = SaveKit.nodeAdapter(zlib, crypto);
    const r1 = makeRun({ characterId: "assassin", seed: "save-test-77" });
    r1.gold = 88;
    const pkt = await r1.exportSavePacket(adapter);
    assert.ok(pkt.sha256 && pkt.payload);

    // 篡改密文必须被拦截
    const flip = (s) => s.slice(0, 8) + (s[8] === "A" ? "B" : "A") + s.slice(9);
    const rBad = makeRun();
    const badRes = await rBad.importSavePacket({ ...pkt, payload: flip(pkt.payload) }, adapter);
    assert.strictEqual(badRes.ok, false);

    // 正常导入必须 100% 复原角色、金币与 8 格包裹
    const r2 = makeRun();
    const okRes = await r2.importSavePacket(pkt, adapter);
    assert.strictEqual(okRes.ok, true);
    assert.strictEqual(r2.characterId, "assassin");
    assert.strictEqual(r2.gold, 88);
    assert.strictEqual(r2.board.getActiveCellCount(), 8);
  });

  // 11. 1~10 层遭遇梯度验证（第 5 层精英、第 10 层 Boss）
  test("11. 1~10 层遭遇梯度与第 5 层精英 / 第 10 层 Boss 核验", () => {
    const r = makeRun({ characterId: "adventurer", seed: "floor-grad" });
    const e1 = r.getEncounterForFloor(1);
    const e5 = r.getEncounterForFloor(5);
    const e10 = r.getEncounterForFloor(10);
    assert.strictEqual(e1.category, "normal");
    assert.strictEqual(e5.category, "elite");
    assert.strictEqual(e10.category, "boss");
    const hpSum = (enc) => enc.enemies.reduce((s, e) => s + e.maxHp, 0);
    assert.ok(hpSum(e5) > hpSum(e1), "第 5 层精英总血量应高于第 1 层");
    assert.ok(hpSum(e10) >= hpSum(e5), "第 10 层 Boss 总血量应高于或等于第 5 层精英");
  });

  // 12. 20 种子 10 层蒙特卡洛玩法对照门禁（不扩包白板 vs 买包裹拼装构筑）
  test("12. 20 种子 10 层蒙特卡洛对照（白板 9 格 vs 扩包裹拼装构筑）", () => {
    function simulateRun(seed, smartBuild) {
      const r = makeRun({ characterId: "adventurer", seed });
      let peakActiveCells = r.board.getActiveCellCount();

      for (let guard = 0; guard < 80; guard++) {
        if (r.phase === "victory" || r.phase === "defeat") break;

        if (r.phase === "shop") {
          if (smartBuild) {
            // 0) 主动服用备战永久强化/回血消耗品（如苹果 +5 最大生命、香蕉每战开局 +2 力量、血瓶回血）
            const consumeReady = () => {
              for (const src of ["storage", "temporary"]) {
                for (const it of [...r.board.containers[src]]) {
                  const d = itemsData.itemsById[it.id];
                  if (!d || d.type !== "consumable" || !Array.isArray(d.consumableEffects)) continue;
                  if (d.consumableUsage === "battle") continue;
                  const isPerm = d.consumableEffects.some((e) => e.type === "increase_max_hp" || e.type === "add_permanent_battle_start_status");
                  const isHeal = d.consumableEffects.some((e) => e.type === "heal") && r.playerHp < r.playerMaxHp * 0.8;
                  if (isPerm || isHeal) r.useConsumable(src, it.uid);
                }
              }
            };
            consumeReady();

            // 1) 像真实玩家一样逛商店（有富余金币时刷新 1~2 次）：
            //    控紧凑扩包至 ~16 格不堵死已有触发孔 + 买永久果实/遗物/带真实效果且贴合外圈的装备 + 合成
            const freeCells = () => r.board.getActiveCellCount() - r.board.getOccupiedTopCellCount();
            const isSpeedBag = (id) => {
              const d = itemsData.itemsById[id];
              return d && d.bagEffect && (d.bagEffect.type === "speed" || d.bagEffect.type === "trigger_speed" || d.bagEffect.type === "damage_multiplier");
            };
            const isPermFruit = (id) => {
              const d = itemsData.itemsById[id];
              return d && d.type === "consumable" && Array.isArray(d.consumableEffects) &&
                d.consumableEffects.some((e) => e.type === "increase_max_hp" || e.type === "add_permanent_battle_start_status");
            };
            const priority = { consumable: 1, relic: 2, defense: 3, accessory: 4, weapon: 5, bag: 6, medium: 7 };

            for (let pass = 0; pass < 3; pass++) {
              const buyOrder = [...r.shopSlots]
                .filter((s) => !s.sold)
                .sort((a, b) => (priority[a.type] || 9) - (priority[b.type] || 9));

              for (const slot of buyOrder) {
                if (r.gold < slot.price) continue;
                const d = itemsData.itemsById[slot.id];
                if (!d) continue;
                if (slot.type === "consumable") {
                  const isHealPot = Array.isArray(d.consumableEffects) && d.consumableEffects.some((e) => e.type === "heal");
                  if (!isPermFruit(slot.id) && !(isHealPot && r.playerHp < r.playerMaxHp * 0.75)) continue;
                } else if (slot.type === "bag") {
                  const needSpace = freeCells() <= 2 && r.board.getActiveCellCount() < 16;
                  if (!needSpace && !(isSpeedBag(slot.id) && r.board.getActiveCellCount() < 16)) continue;
                  const fitBag = r.board.findFirstFitOnBoard(slot.id, true);
                  if (!fitBag || fitBag.score < -20) continue;
                } else if (slot.type !== "relic") {
                  const hasRealEffect = Boolean(d.triggerTypeEffects || d.battleStartStatuses || d.onLoopComplete || d.buffs);
                  if (!hasRealEffect) continue;
                  const fitNow = r.board.findFirstFitOnBoard(slot.id, true);
                  if (!fitNow) continue;
                  if (d.triggerTypeEffects && fitNow.triggerHits <= 0) continue;
                }
                const buyRes = r.buyShopSlot(slot.slotIndex, "temporary");
                if (!buyRes.ok) continue;
                if (buyRes.container === "temporary") {
                  if (slot.type === "consumable") {
                    r.useConsumable("temporary", buyRes.item.uid);
                  } else {
                    const fit = r.board.findFirstFitOnBoard(buyRes.item.id, true);
                    if (fit) r.board.placeFromTray("temporary", buyRes.item.uid, fit.x, fit.y, fit.rotation);
                    else r.board.moveTemporaryToStorage(buyRes.item.uid);
                  }
                }
              }

              // 检查发现式合成：只有产物放得上画布且无未满足的前置状态门槛才正式提交，否则回滚（防把主力武器合进储物格）
              for (const rec of r.board.getAvailableRecipes()) {
                if (!rec.canCraft) continue;
                const rDef = itemsData.itemsById[rec.resultId];
                const rTrig = rDef && rDef.triggerTypeEffects && (rDef.triggerTypeEffects.circle || rDef.triggerTypeEffects.diamond);
                if (rTrig && rTrig.minPlayerStatusStacksToTrigger) continue;
                if (r.board.beginCraft(rec.resultId).ok) {
                  if (rDef && rDef.type === "relic") {
                    r.board.commitCraftToStorage();
                  } else {
                    const fit = r.board.findFirstFitOnBoard(rec.resultId, true);
                    if (fit && (!rTrig || fit.triggerHits > 0)) r.board.commitCraftToBoard(fit.x, fit.y, fit.rotation);
                    else r.board.rollbackCraft();
                  }
                }
              }

              if (r.gold >= 16 && r.shopRefreshCount < 2) r.refreshShop();
              else break;
            }

            // 把储物格里放得下的实用件摆上画布
            const stSorted = [...r.board.containers.storage].sort((a, b) => {
              const ta = itemsData.itemsById[a.id]?.type === "bag" ? 1 : 0;
              const tb = itemsData.itemsById[b.id]?.type === "bag" ? 1 : 0;
              return ta - tb;
            });
            for (const st of stSorted) {
              const def = itemsData.itemsById[st.id];
              if (!def) continue;
              if (def.type === "consumable" && def.consumableUsage !== "battle") continue;
              if (def.type === "bag" && (freeCells() > 2 || r.board.getActiveCellCount() >= 16)) continue;
              const fit = r.board.findFirstFitOnBoard(st.id, true);
              if (fit && (def.type !== "bag" || fit.score >= -20)) {
                r.board.placeFromTray("storage", st.uid, fit.x, fit.y, fit.rotation);
              }
            }
          }

          // 确保临时区清空再开战
          for (const tmp of [...r.board.containers.temporary]) {
            const fit = smartBuild ? r.board.findFirstFitOnBoard(tmp.id, true) : null;
            if (fit) r.board.placeFromTray("temporary", tmp.uid, fit.x, fit.y, fit.rotation);
            else r.board.moveTemporaryToStorage(tmp.uid);
          }

          if (r.board.getActiveCellCount() > peakActiveCells) peakActiveCells = r.board.getActiveCellCount();
          const stRes = r.startBattle({ skipShop: !smartBuild });
          assert.strictEqual(stRes.ok, true, stRes.reason);
        } else if (r.phase === "battle") {
          for (let t = 0; t < 800 && r.activeBattle && r.activeBattle.state === "running"; t++) {
            // 策略 B 在战中低血或带负面时主动服用战中消耗品
            if (smartBuild && t % 20 === 0) {
              for (const u of r.getUsableBattleConsumables()) {
                const effs = u.def.consumableEffects || [];
                const isHeal = effs.some((e) => e.type === "heal");
                const isCleanse = effs.some((e) => e.type === "remove_random_negative_status" || e.type === "clear_negative_status");
                const isBuff = effs.some((e) => e.type === "add_player_status");
                if (
                  (isHeal && r.activeBattle.player.hp < r.activeBattle.player.maxHp * 0.55) ||
                  (isCleanse && (r.activeBattle.player.statuses.get("poison") > 0 || r.activeBattle.player.statuses.get("burn") > 0)) ||
                  (isBuff && t === 0)
                ) {
                  r.useConsumable(u.source, u.uid);
                  break;
                }
              }
            }
            r.stepBattle(0.1);
          }
          if (r.activeBattle && r.activeBattle.state === "running") {
            // 超时按战败防死循环
            r.activeBattle.player.hp = 0;
            r.activeBattle._checkBattleEnd();
          }
          r.settleBattleResult();
        } else if (r.phase === "reward") {
          if (smartBuild) {
            for (const rw of r.pendingRewards) {
              if (rw.type === "bag" || rw.type === "relic" || rw.rarity === "epic" || rw.rarity === "rare") {
                r.claimRewardItem(rw.rewardIndex, "storage");
              } else {
                r.recycleRewardItem(rw.rewardIndex);
              }
            }
          }
          r.finishRewardStage();
        } else if (r.phase === "rest") {
          const choice = r.playerHp < r.playerMaxHp * 0.72 ? "rest_heal" : (r.maxStamina < 75 ? "rest_exercise" : "rest_meditate");
          r.chooseRest(choice);
        } else if (r.phase === "event") {
          // 选第一个可支付选项
          const ev = r.activeEvent;
          let picked = false;
          for (const opt of ev.options) {
            if (r.chooseEventOption(opt.id).ok) { picked = true; break; }
          }
          assert.strictEqual(picked, true);
        }
      }
      return { floor: r.floor, victory: r.phase === "victory", peakActiveCells };
    }

    const SEEDS = 20;
    let sumFloorA = 0, winsA = 0, sumCellsA = 0;
    let sumFloorB = 0, winsB = 0, sumCellsB = 0;

    for (let i = 0; i < SEEDS; i++) {
      const seed = `mc-orig-${i + 1}`;
      const a = simulateRun(seed, false);
      const b = simulateRun(seed, true);
      sumFloorA += a.floor; if (a.victory) winsA++; sumCellsA += a.peakActiveCells;
      sumFloorB += b.floor; if (b.victory) winsB++; sumCellsB += b.peakActiveCells;
    }

    const avgFA = +(sumFloorA / SEEDS).toFixed(2);
    const avgFB = +(sumFloorB / SEEDS).toFixed(2);
    const avgCA = +(sumCellsA / SEEDS).toFixed(1);
    const avgCB = +(sumCellsB / SEEDS).toFixed(1);

    console.log(`\n    [原版还原 20-Seed 10 层蒙特卡洛对照报告]`);
    console.log(`      策略 A (初始 9 格白板不扩包): 平均到达第 ${avgFA} 层 | 通关率=${Math.round((winsA / SEEDS) * 100)}% | 峰值可用格=${avgCA}`);
    console.log(`      策略 B (买包裹扩格+拼装构筑): 平均到达第 ${avgFB} 层 | 通关率=${Math.round((winsB / SEEDS) * 100)}% | 峰值可用格=${avgCB}`);

    assert.ok(avgCB > avgCA + 4, `构筑策略必须真实通过拼包裹扩容（${avgCA} → ${avgCB}）`);
    assert.ok(winsA <= 1, `修复敌人词条与技能后，白板 9 格通关数(${winsA}/${SEEDS})应被压制至 ≤1`);
    assert.ok(avgFB > avgFA + 1.0, `拼装构筑平均层数(${avgFB})必须大幅高于白板(${avgFA})`);
    assert.ok(winsB > winsA, `拼装构筑 10 层通关数(${winsB}/${SEEDS})必须显著高于白板(${winsA}/${SEEDS})`);
  });

  // 13. 5×3 遗物空间网格：碰撞拦截、旋转、卸下与满格退回、旧存档自动排布
  test("13. 5×3 真实遗物空间网格（形状占格 / 旋转 / 碰撞拦截 / 满格退回 / 存档兼容）", () => {
    const r = makeRun({ characterId: "adventurer", seed: "relic-grid-01" });
    assert.strictEqual(r.board.relicCols, 5);
    assert.strictEqual(r.board.relicRows, 3);
    assert.strictEqual(r.board.getRelicCapacity(), 15);
    const startCells = r.board.getRelicOccupiedCellCount();
    assert.ok(startCells >= 1, "冒险家开局嗜血珠应占 5×3 遗物格");

    // 放入 2 格遗物狂心引擎（frenzy_loop_sigil: ▣▣）到 (1,0)，再尝试重叠到 (1,0) 必须被拦截
    const add1 = r.board.addAcquiredItem("frenzy_loop_sigil", "temporary");
    assert.strictEqual(r.board.placeRelicFromTray("temporary", add1.item.uid, 1, 0, 0).ok, true);
    assert.strictEqual(r.board.canPlaceRelic("power_glove", 1, 0, 0).ok, false, "重叠位置必须拦截");

    // 旋转狂心引擎（▣▣ → 竖向 2 格）应成功并改变占用坐标
    assert.strictEqual(r.board.rotateRelic(add1.item.uid).ok, true);
    assert.strictEqual(r.board.relicGrid.ownerOf(1, 1), add1.item.uid);

    // 卸下到储物格后再填满 5×3（15 格），第 16 格遗物应自动退回 storage
    assert.strictEqual(r.board.moveRelicToStorage(add1.item.uid).ok, true);
    let overflowed = false;
    for (let i = 0; i < 16; i++) {
      const res = r.board.addAcquiredItem("blood_orb", "storage");
      if (res.relicGridFull) overflowed = true;
    }
    assert.strictEqual(r.board.getRelicOccupiedCellCount(), 15, "5×3 遗物栏最多占满 15 格");
    assert.strictEqual(overflowed, true, "满格后继续获得遗物必须安全退回储物格");
  });

  // 14. 21 种首章 relicEffects + 完圈/周期/计数实效回归
  test("14. 遗物全量实效（最短圈速/武器增伤/毒转回血/拐角荆棘/低血爆发/免费刷新）+ 完圈/周期/计数", () => {
    // 14a: 免费刷新遗物（lucky_d16 + lucky_dice 组合叠加 50% 免费概率，多刷几次必触发至少 1 次免费）
    const rShop = makeRun({ characterId: "adventurer", seed: "free-refresh-seed" });
    rShop.gold = 200;
    rShop.board.addAcquiredItem("lucky_d16", "storage");
    rShop.board.addAcquiredItem("lucky_dice", "storage");
    let sawFree = false;
    for (let i = 0; i < 12; i++) {
      const ref = rShop.refreshShop();
      if (ref.ok && ref.freeTriggered) { sawFree = true; break; }
    }
    assert.strictEqual(sawFree, true, "装备幸运骰子后多次刷新应触发免费刷新");

    // 14b: 战斗遗物协同（狂心引擎/速环刻印降最短圈速 + 毁灭手套/粗粝战旗增伤 + 荆刺转轴拐角加荆棘 + 衔尾蛇环毒转回血 + 巡环护片完圈加甲 + 血魔心脏/血魔指骨低血触发）
    const bRelic = new BattleEngine({
      itemsById: itemsData.itemsById,
      floor: 1,
      seed: "relic-battle-01",
      playerHp: 18, // < 20% 触发血魔心脏 & 血魔指骨
      playerMaxHp: 120,
      maxStamina: 80,
      baseBallSpeed: 8,
      minLoopTime: 2.0,
      encounter: {
        id: "relic_dummy",
        name: "遗物验证木桩",
        enemies: [{ name: "木桩", maxHp: 500, damage: 1, cooldown: 5, dodge: 0, affixes: [], skills: [] }],
      },
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
      items: [
        { uid: "w1", id: "iron_sword", x: 0, y: 0, rotation: 0 },
        { uid: "pb1", id: "pounce_boxer", x: 1, y: 0, rotation: 0 }, // 周期攻击
        { uid: "lb1", id: "leather_boots", x: 2, y: 0, rotation: 0 }, // 完圈加速
      ],
      relics: [
        { uid: "r1", id: "swift_loop_sigil" },       // minLoopTime -0.5
        { uid: "r2", id: "blood_demon_heart" },      // 低血 minLoopTime -0.5, 球速 +50%
        { uid: "r3", id: "blood_demon_finger_bone" },// 低血一次获得 10 狂热 + 10 活力
        { uid: "r4", id: "power_glove" },            // 武器伤害 +20%
        { uid: "r5", id: "rough_battle_banner" },    // 每普通物品武器 +5%
        { uid: "r6", id: "thorn_spindle" },          // 转弯 +1 荆棘
        { uid: "r7", id: "blightmend_chalice" },     // 中毒伤害转回血
        { uid: "r8", id: "loop_guard_plate" },       // 完圈计数加护甲
        { uid: "r9", id: "blood_pact_sigil" },       // 物理 10% 吸血
      ],
    });
    assert.ok(bRelic.runner.minLoopTime <= 1.01, `速环刻印+血魔心脏应将最短圈速压至 ≤1.0s，实际 ${bRelic.runner.minLoopTime}`);
    assert.ok(bRelic.player.statuses.get("frenzy") >= 10 && bRelic.player.statuses.get("vitality") >= 10, "血魔指骨低血应赋予狂热与活力");
    bRelic.player.statuses.add("poison", 5);
    bRelic.start();
    for (let i = 0; i < 80 && bRelic.state === "running"; i++) bRelic.step(0.05);

    assert.ok(bRelic.player.statuses.get("thorns") >= 2, "荆刺转轴过拐角应叠加荆棘");
    assert.ok(bRelic.stats.totalHeal >= 5, "衔尾蛇环毒转回血 + 血契印记物理吸血应累计治疗");
    assert.ok(bRelic.stats.totalArmorGained >= 1, "巡环护片完圈应增加护甲");
    assert.ok(bRelic.itemOverview.pb1 && bRelic.itemOverview.pb1.triggers >= 1, "跃拳袋鼠周期效果应自动触发攻击");
    assert.ok(bRelic.runner.getTotalLoopSpeedBonus() > 0, "皮靴完圈应增加球道圈速加成");
  });

  // 15. 首章精英与第 10 层 Boss 全机制回归（萨满回血 / 岩浆怪满圈灼烧+多技能 / 鲨蜥兽无敌 / 史莱姆王腐蚀+减速 / 蛇人封印 / 毒爆虫自爆 / 敌方荆棘与毒免）
  test("15. 首章精英/Boss 与敌人全机制回归（heal_flat / 满圈灼烧 / 无敌 / 封印 / 腐蚀 / 自爆 / 敌方荆棘与毒免）", () => {
    const shamanEnc = floorsData.encounters.find((e) => e.id === "dwarf-shaman-ettin");
    const bShaman = new BattleEngine({
      itemsById: itemsData.itemsById, floor: 5, seed: "shaman-check", encounter: shamanEnc,
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
      items: [{ uid: "w1", id: "iron_sword", x: 0, y: 0, rotation: 0 }],
    });
    bShaman.enemies[1].hp = 50; // 让双头食人魔掉血
    bShaman._executeEnemySkill(bShaman.enemies[0], bShaman.enemies[0].skills[0]);
    assert.strictEqual(bShaman.enemies[1].hp, 60, "矮人萨满 heal_flat 应为血量最低队友回复 10 HP");

    const magmaEnc = floorsData.encounters.find((e) => e.id === "magma-elemental");
    const bMagma = new BattleEngine({
      itemsById: itemsData.itemsById, floor: 5, seed: "magma-check", encounter: magmaEnc,
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
      items: [{ uid: "w1", id: "iron_sword", x: 0, y: 0, rotation: 0 }],
    });
    bMagma._handleLoopComplete();
    assert.ok(bMagma.player.statuses.get("burn") >= 2, "岩浆怪满圈词条应给玩家挂 2 层灼烧");
    const castNames = new Set();
    bMagma.bus.on("battle:enemy_skill", ({ payload }) => castNames.add(payload.skillName));
    bMagma.start();
    for (let i = 0; i < 320 && bMagma.state === "running"; i++) {
      bMagma.player.hp = bMagma.player.maxHp;
      bMagma.step(0.1);
    }
    assert.ok(castNames.has("熔岩喷射") && castNames.has("熔岩护甲"), `岩浆怪应轮换释放全部技能，实际: ${[...castNames].join(",")}`);

    const sharkEnc = floorsData.encounters.find((e) => e.id === "shark-lizard");
    const bShark = new BattleEngine({
      itemsById: itemsData.itemsById, floor: 5, seed: "shark-check", encounter: sharkEnc,
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
      items: [{ uid: "w1", id: "iron_sword", x: 0, y: 0, rotation: 0 }],
    });
    bShark.enemies[0].statuses.add("invincible", 1);
    const invRes = bShark._dealDamageToEnemy(bShark.enemies[0], "w1", itemsData.itemsById.iron_sword, { baseDamage: 50, damageType: "physical" });
    assert.strictEqual(invRes.amount, 0, "鲨蜥兽无敌期间应免疫全部伤害");

    const slimeKingEnc = floorsData.encounters.find((e) => e.category === "boss" && (e.id.includes("slime") || e.name.includes("史莱姆王")));
    assert.ok(slimeKingEnc, "第 10 层应存在史莱姆王 Boss 模板");
    const bKing = new BattleEngine({
      itemsById: itemsData.itemsById, floor: 10, seed: "king-check", encounter: slimeKingEnc,
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
      items: [{ uid: "w1", id: "iron_sword", x: 0, y: 0, rotation: 0 }],
    });
    const kingSkills = new Set();
    bKing.bus.on("battle:enemy_skill", ({ payload }) => kingSkills.add(payload.skillName));
    bKing.start();
    for (let i = 0; i < 200 && bKing.state === "running"; i++) {
      bKing.player.hp = bKing.player.maxHp;
      bKing.step(0.1);
    }
    assert.ok(kingSkills.has("腐蚀武器") && kingSkills.has("黏液减速"), `史莱姆王应轮换释放腐蚀与减速，实际: ${[...kingSkills].join(",")}`);

    // 蛇人封印武器 + 敌方荆棘反伤 + 毒伤免疫 + 毒爆虫自爆
    const bMisc = new BattleEngine({
      itemsById: itemsData.itemsById, floor: 6, seed: "misc-enemy-check",
      encounter: {
        id: "misc", name: "词条组合",
        enemies: [
          {
            name: "测试怪", maxHp: 100, damage: 5, cooldown: 3, dodge: 0,
            affixes: [{ type: "thorns_on_start", value: 4 }, { type: "poison_damage_immunity", value: 1 }],
            skills: [{ id: "seal", name: "蛇咒封印", cost: 1, effects: [{ type: "seal_weapon", duration: 3 }] }],
          },
          {
            name: "毒爆虫", maxHp: 30, damage: 1, cooldown: 5, dodge: 0,
            affixes: [{ type: "apply_player_status_on_death", statusType: "poison", statusStacks: 4 }],
            skills: [{ id: "sd", name: "自爆", cost: 1, effects: [{ type: "self_destruct" }] }],
          },
        ],
      },
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
      items: [{ uid: "w1", id: "iron_sword", x: 0, y: 0, rotation: 0 }],
    });
    const hp0 = bMisc.player.hp;
    bMisc._dealDamageToEnemy(bMisc.enemies[0], "w1", itemsData.itemsById.iron_sword, { baseDamage: 10, damageType: "physical" });
    assert.strictEqual(bMisc.player.hp, hp0 - 4, "敌方 thorns_on_start 应在受物理攻击时反伤 4 点");
    bMisc.enemies[0].statuses.add("poison", 10);
    const eHp0 = bMisc.enemies[0].hp;
    bMisc._applyDotToEnemy(bMisc.enemies[0], "poison");
    assert.strictEqual(bMisc.enemies[0].hp, eHp0, "敌方 poison_damage_immunity 应免疫中毒伤害");

    bMisc._executeEnemySkill(bMisc.enemies[0], bMisc.enemies[0].skills[0]);
    assert.strictEqual(bMisc.isItemSealed("w1"), true, "seal_weapon 应成功封印铁剑");
    assert.strictEqual(bMisc._executeItemTrigger(bMisc.triggerEntryByUid.get("w1"), "circle", null, 0), false, "被封印武器不得触发");

    bMisc._executeEnemySkill(bMisc.enemies[1], bMisc.enemies[1].skills[0]);
    assert.strictEqual(bMisc.enemies[1].alive, false, "self_destruct 应使毒爆虫立即死亡");
    assert.strictEqual(bMisc.player.statuses.get("poison"), 4, "毒爆虫自爆后应触发死亡词条挂 4 层毒");
  });

  // 16. 原版状态时序衰减、损血倍率与战中服用消耗品（耐力药水/苔药）
  test("16. 状态定时衰减（力量/活力/庇护/狂热）+ 损血比例乘算 + 战中服用耐力药水与苔药", () => {
    const r = makeRun({ characterId: "adventurer", seed: "battle-potion-01" });
    const potSt = r.board.addAcquiredItem("stamina_potion", "storage");
    const potMoss = r.board.addAcquiredItem("moss_remedy", "storage");
    assert.strictEqual(r.startBattle().ok, true);

    const b = r.activeBattle;
    // 庇护应直接抵挡一次负面状态
    b._addPlayerStatus("shelter", 1, "测试庇护");
    assert.strictEqual(b._addPlayerStatus("poison", 5, "测试毒"), false, "庇护应抵挡负面状态");
    assert.strictEqual(b.player.statuses.get("poison"), 0);
    assert.strictEqual(b.player.statuses.get("shelter"), 0);

    // 挂毒后在战斗中直接服用苔药与耐力药水
    b._addPlayerStatus("poison", 6, "测试毒");
    const usable = r.getUsableBattleConsumables();
    assert.ok(usable.some((u) => u.uid === potSt.item.uid) && usable.some((u) => u.uid === potMoss.item.uid), "战中应列出耐力药水与苔药");
    assert.strictEqual(r.useConsumable("storage", potMoss.item.uid).ok, true);
    assert.strictEqual(b.player.statuses.get("poison"), 0, "战中服用苔药应立即移除中毒");
    assert.strictEqual(r.useConsumable("storage", potSt.item.uid).ok, true);
    assert.strictEqual(b.player.statuses.get("vitality"), 8, "战中服用耐力药水应获得 8 层活力");

    // 活力 2 秒后衰减 1 层且提升耐力回复速率（空装备对照验证纯耐力恢复速率 +50%）
    b.step(2.05);
    assert.strictEqual(b.player.statuses.get("vitality"), 7, "活力应每 2 秒衰减 1 层");

    const makeStaminaBattle = (withVitality) => {
      const bt = new BattleEngine({
        itemsById: itemsData.itemsById, floor: 1, seed: "vit-regen",
        maxStamina: 50, staminaRegenRate: 0.15,
        encounter: { id: "d", name: "木桩", enemies: [{ name: "木桩", maxHp: 500, damage: 1, cooldown: 9, dodge: 0, affixes: [], skills: [] }] },
        bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
        items: [],
      });
      bt.player.stamina = 10;
      if (withVitality) bt.player.statuses.add("vitality", 5);
      bt.start();
      bt.step(2.0);
      return bt.player.stamina;
    };
    const stNormal = makeStaminaBattle(false);
    const stVit = makeStaminaBattle(true);
    assert.ok(stVit - stNormal >= 7, `活力状态下 2 秒耐力回复应受 +50% 加成（常态 ${stNormal.toFixed(1)} vs 活力 ${stVit.toFixed(1)}）`);

    // 校验短刀 damageScaleWithLostHp 按已损生命比例乘算（半血时 1.5x）
    const bLow = new BattleEngine({
      itemsById: itemsData.itemsById, floor: 1, seed: "lost-hp-check",
      playerHp: 60, playerMaxHp: 120, maxStamina: 60,
      encounter: { id: "d", name: "木桩", enemies: [{ name: "木桩", maxHp: 200, damage: 1, cooldown: 9, dodge: 0, affixes: [], skills: [] }] },
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
      items: [{ uid: "d1", id: "despair_blade", x: 0, y: 0, rotation: 0 }], // 基础 8 伤，半血应 ×1.5 = 12 伤
    });
    bLow._executeItemTrigger(bLow.triggerEntryByUid.get("d1"), "circle", null, 0);
    assert.strictEqual(bLow.enemies[0].hp, 200 - 12, "半血短刀应按已损生命比例乘算造成 12 点伤害（而非固定平加）");
  });

  // 17. 细节打磨回归：starter_bag 201/201 贴图全命中 + 方向键 shiftAll 整体平移 + 折相转轮真实格内 90° 旋转触发孔
  test("17. 细节打磨回归（201/201 贴图全命中 / 整体平移 shiftAll 与撤销 / 折相转轮真实旋转触发孔）", () => {
    // 17a: 全部 201 件活跃物品均命中贴图（含探险者背包 starter_bag）
    const missingTextures = assetManifest.activeItemIds.filter((id) => !assetManifest.items[id]);
    assert.strictEqual(missingTextures.length, 0, `活跃池贴图应 100% 命中，缺失: ${missingTextures.join(",")}`);
    assert.ok(assetManifest.items.starter_bag, "探险者背包 starter_bag 必须有原版贴图路径");

    // 17b: shiftAll 整体平移 + 撤销复原 + 贴边越界拦截
    const r = makeRun({ characterId: "adventurer", seed: "shift-check-01" });
    const bag0 = r.board.containers.bags[0];
    const sword0 = r.board.containers.items[0];
    const bx0 = bag0.x, by0 = bag0.y, sx0 = sword0.x, sy0 = sword0.y;
    assert.strictEqual(r.board.shiftAll(1, -1).ok, true, "整体向右上方平移 1 格应成功");
    assert.strictEqual(r.board.containers.bags[0].x, bx0 + 1);
    assert.strictEqual(r.board.containers.bags[0].y, by0 - 1);
    assert.strictEqual(r.board.containers.items[0].x, sx0 + 1);
    assert.strictEqual(r.board.containers.items[0].y, sy0 - 1);
    assert.strictEqual(r.board.undo().ok, true, "整体平移必须可一键撤销");
    assert.strictEqual(r.board.containers.bags[0].x, bx0);
    assert.strictEqual(r.board.containers.bags[0].y, by0);
    assert.strictEqual(r.board.shiftAll(-10, 0).ok, false, "越界平移必须被拦截");

    // 17c: 折相转轮 phase_turnwheel (▣□☆) 完圈真正将 ☆ 位 1×1 物品顺时针旋转 90° 并改变触发孔 side
    const bRot = new BattleEngine({
      itemsById: Object.assign({}, itemsData.itemsById, {
        test_1x1_trig: {
          id: "test_1x1_trig",
          name: "对称单格刃",
          type: "weapon",
          shapePattern: "◉\n▣",
          triggerTypeEffects: { circle: { damage: 5, staminaCost: 0 } },
        },
      }),
      floor: 1,
      seed: "turnwheel-check",
      encounter: { id: "d", name: "木桩", enemies: [{ name: "木桩", maxHp: 200, damage: 1, cooldown: 9, dodge: 0, affixes: [], skills: [] }] },
      bags: [{ uid: "b1", id: "starter_bag", x: 0, y: 0, rotation: 0 }],
      items: [
        { uid: "tw1", id: "phase_turnwheel", x: 0, y: 0, rotation: 0 }, // ▣ 在 (0,0), ☆ 在 (2,0)
        { uid: "s1", id: "test_1x1_trig", x: 2, y: 0, rotation: 0 },    // 位于 (2,0)，初始触发边 side=0
        { uid: "w1", id: "iron_sword", x: 0, y: 0, rotation: 0 },       // 被占用不生效，仅测非对称另放 (1,0)
      ],
    });
    const te = bRot.triggerEntryByUid.get("s1");
    assert.strictEqual(te.inst.rotation, 0);
    assert.strictEqual(te.triggers[0].side, 0);
    bRot._handleLoopComplete();
    assert.strictEqual(te.inst.rotation, 1, "折相转轮完圈应将 1×1 对称物品顺时针旋转 90°");
    assert.strictEqual(te.triggers[0].side, 1, "旋转后触发孔朝向 side 必须同步更新为 1（右）");
    assert.ok(bRot.triggerLookup.has("2,0,1"), "triggerLookup 必须同步重建指向新触发边");
  });

  console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===\n`);
  if (failed > 0) process.exitCode = 1;
})();
