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
  console.log("\n=== Original Backpack Dungeons Restoration Gate (12 Suites) ===");

  // 1. 真实数据完整性与 EffectRegistry 覆盖率审计
  test("1. 真实数据完整性（536物品/196配方/5角色/31怪物）与活跃池覆盖率", () => {
    assert.strictEqual(itemsData.totalCount, 536);
    assert.strictEqual(itemsData.recipeCount, 196);
    assert.strictEqual(Object.keys(charactersData).length, 5);
    assert.strictEqual(Object.keys(floorsData.monstersByName).length, 31);
    assert.strictEqual(floorsData.floors.length, 30);

    const cov = EffectRegistryKit.auditItemCoverage(itemsData.itemsById);
    assert.ok(cov.fullCoverageRate >= 0.80, `全 536 物品支持率应≥80%，实际 ${(cov.fullCoverageRate * 100).toFixed(1)}%`);

    // 活跃物品池必须覆盖全部 7 大品类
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
    assert.ok(avgFB > avgFA + 0.5, `拼装构筑平均层数(${avgFB})必须明显高于白板(${avgFA})`);
    assert.ok(winsB > winsA, `拼装构筑 10 层通关数(${winsB}/${SEEDS})必须高于白板(${winsA}/${SEEDS})`);
  });

  console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===\n`);
  if (failed > 0) process.exitCode = 1;
})();
