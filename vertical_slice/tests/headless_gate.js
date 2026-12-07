// vertical_slice/tests/headless_gate.js
// Headless 自动化验收门禁：
//   1) portable_kit/lib/ 8/8 模块消费审计
//   2) 分层摆放 / 5级球道跟随 / 非空背包拦截 / 合成事务回滚与提交
//   3) 互斥遗物商店屏蔽
//   4) 同种子 3 层全流程确定性复现
//   5) 局内存档 SHA-256 封包往返与篡改拦截
//   6) 20 种子自动平衡模拟（白板装 vs 合成构筑胜率门禁）
// 运行：node vertical_slice/tests/headless_gate.js

const path = require("path");
const zlib = require("zlib");
const crypto = require("crypto");

const SaveKit = require("../../portable_kit/lib/save.js");
const SliceData = require("../data/slice_data.js");
const SliceShop = require("../core/shop.js");
const { RunState } = require("../core/run_state.js");

let pass = 0, fail = 0;
function t(name, cond, extra) {
  console.log((cond ? "PASS " : "FAIL ") + name + (extra ? " | " + extra : ""));
  cond ? pass++ : fail++;
}

// ---------- 1. portable_kit 8/8 模块消费审计 ----------
const expectedModules = ["shape.js", "grid.js", "track_runner.js", "craft.js", "rng.js", "events.js", "damage.js", "save.js"];
const portableDir = path.resolve(__dirname, "../../portable_kit/lib");
const loaded = expectedModules.filter((m) => Boolean(require.cache[path.join(portableDir, m)]));
t("门禁1: 切片内核真实消费 portable_kit 全部 8 个通用模块", loaded.length === 8, `${loaded.length}/8`);

// ---------- 2. 布局、5级球位跟随、非空背包拦截、合成事务回滚与提交 ----------
const r1 = new RunState({ seed: "gate-craft-01" });
t("门禁2.1: 开局连通双包 1 条球道且全边 uid 非空",
  r1.tracks.length === 1 && r1.tracks[0].length > 0 && r1.tracks[0].every((e) => !!e.uid),
  `边数=${r1.tracks[0].length}`);

// 挪动空背包 swift_pouch 到 (4,4) 使其脱离 explorer_bag (1..3,1..3)，球位应保持在原背包岛上
r1.ballEdgeIndex = 3;
const beforeUid = r1.tracks[0][3].uid;
const mvRes = r1.moveOnGrid("bag_init_2", 4, 4, 0);
t("门禁2.2: 挪开疾风小袋分裂轨道，球位按 5 级策略保持原背包归属",
  mvRes.ok && r1.tracks.length === 2 && r1.tracks[r1.ballTrackIndex][r1.ballEdgeIndex].uid === beforeUid,
  `tracks=${r1.tracks.length} ball=(${r1.ballTrackIndex},${r1.ballEdgeIndex})`);
// 挪回原位
r1.moveOnGrid("bag_init_2", 4, 1, 0);

// 把暂存区的 leather_strap 放到 swift_pouch 上，制造“非空背包”状态
const putOnBag = r1.placeFromStorage("stor_init_1", 4, 1, 0);
const blockedCraft = r1.beginCraft("royal_satchel");
t("门禁2.3: 背包内有物品时，消耗该背包的合成被 CONTAINER_NOT_EMPTY 拦截",
  putOnBag.ok && !blockedCraft.ok && blockedCraft.errorCode === "CONTAINER_NOT_EMPTY",
  blockedCraft.reason);

// 移出 leather_strap 到 storage 后，再试合成 → 回滚 → 再次合成并落格提交
r1.moveToStorage("stor_init_1");
const begun = r1.beginCraft("royal_satchel");
const rolled = r1.rollbackCraft();
t("门禁2.4: 腾空背包后合成预扣成功，且取消回滚 100% 复原容器",
  begun.ok && rolled.ok && r1.containers.bags.some((b) => b.id === "swift_pouch") && r1.containers.storage.some((s) => s.id === "leather_strap"));

const begun2 = r1.beginCraft("royal_satchel");
const committed = r1.commitCraftToGrid(4, 1, 0);
t("门禁2.5: 合成王室行囊并落格提交成功，轨道自动重算",
  begun2.ok && committed.ok && r1.containers.bags.some((b) => b.id === "royal_satchel") && r1.tracks.length === 1);

// ---------- 3. 互斥遗物商店屏蔽 ----------
const shopTest = new RunState({ seed: "gate-relic-01" });
shopTest.containers.relics.push({ uid: "r_test_1", id: "haste_feather", x: 0, y: 0, rotation: 0 });
let leakedExclusive = false;
for (let i = 0; i < 15; i++) {
  const slots = SliceShop.rollShopItems("gate-relic-01", 1, i, shopTest.containers.relics);
  if (slots.some((s) => s.id === "haste_feather" || s.id === "storm_feather")) leakedExclusive = true;
}
t("门禁3: 装备疾走之羽后，并查集互斥组彻底屏蔽同源上下位遗物", !leakedExclusive);

// ---------- 自动游玩策略（供确定性与平衡模拟复用） ----------
// 评估当前布局能被主球道命中的触发孔数，避免机器人把背包盖在武器触发孔上方
function countActiveTriggers(run) {
  const ShapeKit = require("../../portable_kit/lib/shape.js");
  const GridKit = require("../../portable_kit/lib/grid.js");
  const entries = run.containers.items.map((it) => ({
    uid: it.uid,
    triggers: ShapeKit.geometry(SliceData.ITEMS[it.id].shapePattern, it.rotation || 0, it.x, it.y).triggers,
  }));
  const lookup = GridKit.buildTriggerLookup(entries);
  const tr = run.tracks[run.ballTrackIndex] || [];
  return tr.reduce((n, e) => n + (lookup.get(`${e.x},${e.y},${e.side}`)?.length || 0), 0);
}

function autoPlaceStorage(run) {
  const queue = [...run.containers.storage];
  for (const item of queue) {
    const def = SliceData.ITEMS[item.id];
    if (def.type === "relic") { run.placeFromStorage(item.uid, 0, 0, 0); continue; }
    // 搜索最佳落点：不封住已有触发孔且尽量增加外缘触发孔
    const baseHits = countActiveTriggers(run);
    let best = null;
    for (let y = 0; y < run.rows; y++) {
      for (let x = 0; x < run.cols; x++) {
        for (let rot = 0; rot < 4; rot++) {
          if (!run.canPlace(item.id, x, y, rot).ok) continue;
          const ok = run.placeFromStorage(item.uid, x, y, rot).ok;
          if (!ok) continue;
          const hits = countActiveTriggers(run);
          const connected = run.tracks.length === 1 ? 10 : 0;
          const score = hits * 20 + connected - y;
          run.moveToStorage(item.uid);
          if (hits >= baseHits && (!best || score > best.score)) best = { x, y, rot, score };
        }
      }
    }
    if (best) run.placeFromStorage(item.uid, best.x, best.y, best.rot);
  }
}

function playFullRun(seed, strategy) {
  const run = new RunState({ seed });
  const shopSnapshots = [];

  for (let stepFloor = 1; stepFloor <= SliceData.FLOORS.length; stepFloor++) {
    if (run.phase !== "prep") break;
    shopSnapshots.push(run.shopSlots.map((s) => s.id).join(","));

    if (strategy === "upgraded") {
      // 策略：优先把可合成的武器/背包/遗物合成出来，再买商店强力遗物与武器并自动摆盘
      const priorityCrafts = ["greatsword", "venom_blade", "royal_satchel", "storm_feather"];
      for (const cid of priorityCrafts) {
        const avail = run.getAvailableRecipes().find((r) => r.resultId === cid && r.canCraft);
        if (!avail) continue;
        const b = run.beginCraft(cid);
        if (!b.ok) continue;
        // 统一先提交到 storage，再交由 autoPlaceStorage 选最优朝外触发位
        run.commitCraftToStorage();
      }

      // 买商店里买得起的高价值物品（优先遗物/毒武/护符/背包）
      const scoreOf = (id) => {
        const d = SliceData.ITEMS[id];
        if (d.type === "relic") return 100;
        if (id === "poison_fang" || id === "lucky_charm" || id === "ember_wand") return 80;
        if (d.type === "bag") return 70;
        if (d.type === "weapon") return 60;
        return 40;
      };
      const buyOrder = [...run.shopSlots].sort((a, b) => scoreOf(b.id) - scoreOf(a.id));
      for (const slot of buyOrder) {
        if (!slot.sold && run.gold >= slot.price) run.buyShopSlot(slot.slotIndex);
      }
      autoPlaceStorage(run);
    }

    const started = run.startBattle();
    if (!started.ok) break;
    run.activeBattle.runToCompletion(0.05, 90);
    run.settleBattleResult();
  }

  return {
    phase: run.phase,
    floor: run.floor,
    hp: run.playerHp,
    gold: run.gold,
    shopSnapshots,
    totalDamage: run.history.reduce((n, h) => n + h.stats.totalDamage, 0),
    totalCorners: run.history.reduce((n, h) => n + h.stats.corners, 0),
    totalTriggers: run.history.reduce((n, h) => n + h.stats.triggers, 0),
    totalDuration: run.history.reduce((n, h) => n + h.stats.duration, 0),
    eventCount: run.bus.log.length,
  };
}

// ---------- 4. 同种子确定性复现门禁 ----------
const detA = playFullRun("gate-det-01", "upgraded");
const detB = playFullRun("gate-det-01", "upgraded");
t("门禁4: 同种子完整 3 层流程 100% 确定性复现",
  JSON.stringify(detA) === JSON.stringify(detB) && detA.phase === "victory",
  `phase=${detA.phase} hp=${detA.hp} gold=${detA.gold} dmg=${detA.totalDamage}`);

// ---------- 5. 存档封包往返 + 篡改检测 + 续打通关 ----------
(async () => {
  const adapter = SaveKit.nodeAdapter(zlib, crypto);
  const runSave = new RunState({ seed: "gate-save-01" });
  // 合成巨剑并打通第 1 层
  runSave.beginCraft("greatsword");
  runSave.commitCraftToGrid(1, 1, 0);
  runSave.startBattle();
  runSave.activeBattle.runToCompletion(0.05, 90);
  runSave.settleBattleResult();

  const pkt = await runSave.exportSavePacket(adapter);
  const restored = new RunState({ seed: "other" });
  const loadOk = await restored.importSavePacket(pkt, adapter);

  const tamperedPkt = { ...pkt, payload: pkt.payload.slice(0, 10) + (pkt.payload[10] === "A" ? "B" : "A") + pkt.payload.slice(11) };
  const loadBad = await new RunState({ seed: "other" }).importSavePacket(tamperedPkt, adapter);

  // 读档后继续打第 2 层确认状态完全可运行
  restored.startBattle();
  const f2 = restored.activeBattle.runToCompletion(0.05, 90);
  t("门禁5: 局内存档 SHA-256 封包往返续打 + 篡改拦截",
    loadOk.ok && restored.floor === 2 && restored.gold === runSave.gold && !loadBad.ok && (f2.state === "victory" || f2.state === "defeat"),
    `payload=${pkt.payload.length}chars floor2=${f2.state}`);

  // ---------- 6. 20 种子自动平衡门禁 ----------
  const SEEDS = Array.from({ length: 20 }, (_, i) => `bal-seed-${String(i + 1).padStart(2, "0")}`);
  const baseRuns = SEEDS.map((s) => playFullRun(s, "baseline"));
  const upgRuns = SEEDS.map((s) => playFullRun(s, "upgraded"));

  const summarize = (arr) => ({
    wins: arr.filter((x) => x.phase === "victory").length,
    winRate: Math.round((arr.filter((x) => x.phase === "victory").length / arr.length) * 100),
    avgFloor: (arr.reduce((n, x) => n + x.floor, 0) / arr.length).toFixed(2),
    avgDmg: Math.round(arr.reduce((n, x) => n + x.totalDamage, 0) / arr.length),
    avgCorners: Math.round(arr.reduce((n, x) => n + x.totalCorners, 0) / arr.length),
  });
  const baseSum = summarize(baseRuns);
  const upgSum = summarize(upgRuns);
  console.log("\n--- 20 种子自动平衡模拟报告 ---");
  console.log("  白板初始装:", JSON.stringify(baseSum));
  console.log("  合成+商店装:", JSON.stringify(upgSum));

  t("门禁6: 合成+商店策略通关率显著高于白板装（验证构筑深度）",
    upgSum.wins >= 16 && upgSum.wins > baseSum.wins,
    `白板 ${baseSum.winRate}% vs 构筑 ${upgSum.winRate}%`);

  console.log(`\n切片门禁通过 ${pass} / ${pass + fail}`);
  if (fail) process.exitCode = 1;
})();
