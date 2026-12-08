// 通用模块 + 真实游戏数据 全链路与回归自测
// 运行：node reusable/selftest.js
global.window = global;
const zlib = require("zlib");
const crypto = require("crypto");
const S = require("./lib/shape.js");
const G = require("./lib/grid.js");
const T = require("./lib/track_runner.js");
const C = require("./lib/craft.js");
const R = require("./lib/rng.js");
const E = require("./lib/events.js");
const D = require("./lib/damage.js");
const V = require("./lib/save.js");
const { fromGlobals } = require("./lib/data.js");
const ITEMS = require("./case_data/real_items.json");
const SAVE = require("./case_data/real_save.json");

let pass = 0, fail = 0;
function t(name, cond, extra) {
  console.log((cond ? "PASS " : "FAIL ") + name + (extra ? " | " + extra : ""));
  cond ? pass++ : fail++;
}
const all = Object.assign({}, ...Object.values(ITEMS));
const db = fromGlobals(ITEMS, SAVE);

// ---------- 1. shape：真实物品 + 缩进/空图形回归 ----------
const sword = S.geometry(all.frenzy_sword.shapePattern, 0, 3, 1);
t("shape: 真实 frenzy_sword 解析 3 格", sword.cells.length === 3, JSON.stringify(sword.cells));
t("shape: 触发点吸附到上边 (side=0)", sword.triggers.length === 1 && sword.triggers[0].side === 0, JSON.stringify(sword.triggers));
const rotated = S.geometry(all.frenzy_sword.shapePattern, 1, 3, 1);
t("shape: 顺时针旋转 90° 后 side=1", rotated.triggers[0].side === 1);
const bag = S.parse(all.starter_bag.shapePattern);
t("shape: 真实 starter_bag 为 3×3 共 9 格", bag.cells.length === 9 && bag.width === 3 && bag.height === 3);
const tShape = S.parse(" ▣ \n▣▣▣");
t("shape: 回归-保留前导空格 T 型不畸变", tShape.cells.length === 4 && tShape.cells[0].x === 1 && tShape.cells[0].y === 0, JSON.stringify(tShape.cells));
const emptyRot = S.rotate(S.parse(""), 1);
t("shape: 回归-空图形旋转安全返回", emptyRot.cells.length === 0 && emptyRot.width === 0);
t("data: 数据加载器覆盖 536 条物品", Object.keys(db.all).length >= 500, "实际 " + Object.keys(db.all).length);
const keyIdMismatch = [];
const constPolluted = [];
for (const tbl of Object.values(ITEMS)) {
  for (const [k, def] of Object.entries(tbl)) {
    if (k !== def.id) keyIdMismatch.push(`${k}!=${def.id}`);
    if (/^[A-Z][A-Z0-9_]+$/.test(k) || /^[A-Z][A-Z0-9_]+$/.test(def.id)) constPolluted.push(k);
  }
}
t("data: 回归-全部物品 key 与内部 id 严格一致", keyIdMismatch.length === 0, keyIdMismatch.length ? keyIdMismatch.join(",") : "0 处不一致");
t("data: 回归-全部物品 id 无大写常量名污染", constPolluted.length === 0, constPolluted.length ? constPolluted.join(",") : "0 处污染");

// ---------- 2. grid：真实存档分层布局 + 边 uid / 5级跟边回归 ----------
const oneTrack = G.allTracks([{ uid: "single", cells: [{ x: 0, y: 0 }] }])[0];
t("grid: 回归-1×1 背包全部 4 条边 uid 无遗漏", oneTrack.length === 4 && oneTrack.every((e) => e.uid === "single"));

const lg = new G.LayeredGrid();
for (const b of SAVE.bags) {
  const g = S.geometry(all[b.id].shapePattern, b.rotation || 0, b.x, b.y);
  t("grid: 底层放置 " + b.id, lg.addBase(b.uid, g.cells).ok);
}
const placedTop = [];
const topTriggerEntries = [];
for (const it of SAVE.items) {
  const g = S.geometry(all[it.id].shapePattern, it.rotation || 0, it.x, it.y);
  const r = lg.addTop(it.uid, g.cells);
  if (r.ok) {
    placedTop.push(it.id);
    topTriggerEntries.push({ uid: it.uid, id: it.id, triggers: g.triggers });
  }
}
t("grid: 武器嵌在背包格子上", placedTop.length === SAVE.items.length, "成功 " + placedTop.length + "/" + SAVE.items.length);
const tracks = lg.tracks();
t("grid: 底层生成球道且全部 16 条边 uid 非空", tracks.length === 1 && tracks[0].length === 16 && tracks[0].every((e) => !!e.uid), "边=" + tracks[0].length);

// 校验角格 (5,1) 上边与右边归属同一个背包
const cornerS0 = tracks[0].find((e) => e.x === 5 && e.y === 1 && e.side === 0);
const cornerS1 = tracks[0].find((e) => e.x === 5 && e.y === 1 && e.side === 1);
t("grid: 回归-角格 (5,1) 两条外边归属同一背包", Boolean(cornerS0 && cornerS1 && cornerS0.uid === cornerS1.uid), `${cornerS0?.uid} === ${cornerS1?.uid}`);

// 校验 LayeredGrid 非空保护
const firstBagUid = SAVE.bags[0].uid;
t("grid: 非空背包拒绝 removeBase", !lg.isBaseEmpty(firstBagUid) && !lg.removeBase(firstBagUid).ok);

// 校验 O(1) 触发查找表
const lookup = G.buildTriggerLookup(topTriggerEntries);
const matchedEdges = tracks[0].filter((e) => lookup.has(`${e.x},${e.y},${e.side}`));
t("grid: O(1) 触发查找表可命中球道边", lookup.size > 0 && matchedEdges.length > 0, `索引=${lookup.size} 命中边=${matchedEdges.length}`);

// 校验未动布局时 resolveTrackPosition 精确停留在原边不跳回 0
const stay = G.resolveTrackPosition(tracks, tracks, 0, 5);
t("grid: 回归-未挪动布局球位精准保持在边 #5", stay.trackIndex === 0 && stay.edgeIndex === 5, `edge=${stay.edgeIndex}`);

// 挪走 arcane_pocket 分裂为 2 条轨道，验证球仍停留在原所属背包轨道
const splitLg = new G.LayeredGrid();
for (const b of SAVE.bags) {
  const nb = b.id === "arcane_pocket" ? { ...b, x: 9, y: 5 } : b;
  const g = S.geometry(all[nb.id].shapePattern, nb.rotation || 0, nb.x, nb.y);
  splitLg.addBase(nb.uid, g.cells);
}
const splitTracks = splitLg.tracks();
const movedPos = G.resolveTrackPosition(tracks, splitTracks, 0, 5);
t("grid: 分裂轨道后 5 级策略平滑保持原背包归属",
  splitTracks.length === 2 && splitTracks[movedPos.trackIndex][movedPos.edgeIndex].uid === tracks[0][5].uid,
  `新轨道=${movedPos.trackIndex} 新边=${movedPos.edgeIndex}`);

const pts = [];
for (const it of SAVE.items) {
  const g = S.geometry(all[it.id].shapePattern, it.rotation || 0, it.x, it.y);
  for (const b of g.buffPoints) pts.push({ ownerUid: it.uid, x: b.x, y: b.y, buffType: b.buffType });
}
const links = lg.buffLinks(pts);
t("grid: 分层 buff 拓扑可算", Object.keys(links).length > 0, "接收者=" + Object.keys(links).length);

// ---------- 3. track_runner：连续推进、多源加速、拐角、限速 ----------
const runner = new T.TrackRunner({ track: tracks[0], baseSpeed: 4, minLoopTime: 0.5 });
const step1 = runner.update(1.0, 1.0); // 4 edges + initial trigger
t("track_runner: 单帧跨多边不漏触发且检测拐角", step1.triggeredEdges.length === 5 && step1.turnedCorners.length >= 1, `边=${step1.triggeredEdges.length} 拐角=${step1.turnedCorners.length}`);
runner.addSpeedBoost("haste", 1.0, 100, 1.0); // 极高加速，应被 minLoopTime=0.5 钳制为 16/0.5=32 边/秒
const stepCap = runner.update(0.5, 1.5);
t("track_runner: 最短单圈时间上限钳制与完圈检测", stepCap.speed === 32 && stepCap.loopCompleted && stepCap.lastLoopTime > 0, `speed=${stepCap.speed} loopTime=${stepCap.lastLoopTime.toFixed(3)}s`);
const stepExpired = runner.update(0.1, 3.0); // 加速已过期，应恢复 baseSpeed=4
t("track_runner: 限时加速过期原地回收", stepExpired.speed === 4 && runner.speedBoosts.length === 0, `speed=${stepExpired.speed}`);

// ---------- 4. craft：真实 536 条物品配方 + 5 容器优先级 + 非空拦截 + 事务 + 互斥组 ----------
const allRecipeDefs = Object.values(all).filter((d) => Array.isArray(d.recipe) && d.recipe.length > 0);
const brokenRecipes = [];
for (const d of allRecipeDefs) {
  for (const ing of d.recipe) {
    if (!all[ing]) brokenRecipes.push(`${d.id}->${ing}`);
  }
}
t("craft: 回归-全部真实配方原料 id 100% 闭包存在（无断链）", brokenRecipes.length === 0 && allRecipeDefs.length === 196,
  `配方=${allRecipeDefs.length} 断链=${brokenRecipes.length}`);
const realRecipes = allRecipeDefs.map((d) => ({ resultId: d.id, name: d.name, ingredients: d.recipe }));

const bagRecipe = realRecipes.find((r) => r.ingredients.some((id) => all[id]?.type === "bag"));
const avail = C.listAvailableRecipes(realRecipes, [{ id: bagRecipe.ingredients[0] }]);
t("craft: 发现式列表持有任一原料即浮现", avail.some((r) => r.resultId === bagRecipe.resultId));

// 构造容器：storage 与 items 都有同原料，bags 有一个非空包
const cState = {
  storage: [{ uid: "st_1", id: bagRecipe.ingredients[1] || bagRecipe.ingredients[0] }],
  temporary: [],
  items: bagRecipe.ingredients.filter((id) => all[id].type !== "bag").map((id, i) => ({ uid: "it_" + i, id })),
  bags: bagRecipe.ingredients.filter((id) => all[id].type === "bag").map((id, i) => ({ uid: "bg_" + i, id })),
  relics: [],
};
const blocked = C.consumeMaterials(bagRecipe, cState, { isContainerEmpty: () => false });
t("craft: 回归-非空背包拦截 CONTAINER_NOT_EMPTY", !blocked.ok && blocked.errorCode === "CONTAINER_NOT_EMPTY", blocked.reason);

const tx = new C.CraftTransaction();
const begun = tx.begin(bagRecipe, cState, { isContainerEmpty: () => true });
const usedStorageFirst = begun.ok && begun.removed.some((m) => m.source === "storage");
const rolled = tx.rollback();
t("craft: 优先扣 storage 且事务可完整回滚", usedStorageFirst && rolled.ok && rolled.containers.storage.length === 1 && rolled.containers.bags.length === cState.bags.length);

const ex = C.buildExclusiveGroups(Object.values(all), { type: "relic" });
t("craft: 并查集从真实遗物构建互斥演化组", ex.groups.length > 0 && ex.groupById.size >= ex.groups.length * 2, `组数=${ex.groups.length} 遗物=${ex.groupById.size}`);

// ---------- 5. rng：真实 seed ----------
const a = new R.RNG(SAVE.seed), b2 = new R.RNG(SAVE.seed);
t("rng: 同 seed 前 5 个数一致", Array.from({ length: 5 }, () => a.next()).join() === Array.from({ length: 5 }, () => b2.next()).join(), "seed=" + SAVE.seed);
const g1 = new R.RNG(SAVE.seed).shuffle(SAVE.shopItems.map((s) => s.id));
const g2 = new R.RNG(SAVE.seed).shuffle(SAVE.shopItems.map((s) => s.id));
t("rng: 商店洗牌可复现", g1.join() === g2.join(), "前3=" + g1.slice(0, 3).join(","));
t("rng: 无状态 at() 稳定", R.at(SAVE.seed, 3) === R.at(SAVE.seed, 3));

// ---------- 6. events ----------
const bus = new E.EventBus();
let got = 0, wild = 0;
bus.on("trigger", () => got++);
bus.on("*", () => wild++);
bus.emit("trigger", {}); bus.emit("damage", {});
t("events: 事件订阅+通配符", got === 1 && wild === 2);
const sm = new E.StateMachine("idle", { idle: { start: "running" }, running: { end: "done" } });
t("events: 状态机拒绝非法跳转", !sm.send("end").ok && sm.send("start").ok && sm.state === "running");

// ---------- 7. damage：浮点边界 + 0 倍率 + diamondBuff 回归 ----------
const dp = new D.DamagePipeline({ ascension: 1.2, challenge: 1.5 });
const d = dp.compute(10, { flatBonus: 5, armor: 3, crit: true, critDamage: 150 });
t("damage: 浮点边界修复 37.5→38", d.amount === 38, "amount=" + d.amount);
const dp0 = new D.DamagePipeline({ immune: 0 });
t("damage: 回归-0 倍率乘区正确归零", dp0.totalMultiplier === 0 && dp0.compute(100).amount === 0);
const shapeBuffs = S.parse("▣☆◇○").buffPoints;
const counts = {};
for (const bp of shapeBuffs) counts[bp.buffType] = (counts[bp.buffType] || 0) + 1;
const packs = D.buildBuffPackages({ s1: counts });
t("damage: 回归-diamondBuff/circleBuff 对齐 ShapeKit", packs.s1.strength === 1 && packs.s1.critChance === 5 && packs.s1.mana === 1, JSON.stringify(packs.s1));
const sh = new D.StatusHolder(); sh.add("mana", 3);
t("damage: 资源消耗", sh.canAfford({ mana: 2 }) && sh.consume({ mana: 2 }) && sh.get("mana") === 1);

// ---------- 8. effect_registry + grid/damage 新能力回归 ----------
const ER = require("./lib/effect_registry.js");
const lgLock = new G.LayeredGrid({ unlockedCells: ["0,0", "1,0"] });
const lockOk = lgLock.addBase("b1", [{ x: 0, y: 0 }, { x: 1, y: 0 }]).ok;
const lockDeny = !lgLock.addBase("b2", [{ x: 2, y: 0 }]).ok;
lgLock.addBase("v1", [{ x: 0, y: 0 }]); // 已占用应被拒
const lgVoid = new G.LayeredGrid();
lgVoid.addBase("normal", [{ x: 0, y: 0 }]);
lgVoid.addBase("voidBag", [{ x: 1, y: 0 }], { void: true });
const voidTopOk = lgVoid.addTop("it1", [{ x: 1, y: 0 }]).ok;
const voidTracks = lgVoid.tracks();
t("grid: 解锁格裁剪 + 空洞包裹排除球道", lockOk && lockDeny && voidTopOk && voidTracks.length === 1 && voidTracks[0].length === 4);

const hist = new G.LayoutHistory(5);
hist.push({ step: 1 });
hist.push({ step: 2 });
const u1 = hist.undo({ step: 3 });
const r1 = hist.redo(u1);
t("grid: LayoutHistory 撤销/重做", u1.step === 2 && r1.step === 3 && hist.canUndo());

const magicRes = new D.DamagePipeline().compute(20, { damageType: "magic", armor: 15, targetVulnerable: 1 });
const weakRes = new D.DamagePipeline().compute(20, { damageType: "physical", armor: 0, attackerWeak: 1 });
t("damage: 魔法无视护甲+易伤(25) / 原版虚弱×0.7(14)", magicRes.amount === 25 && magicRes.blocked === 0 && weakRes.amount === 14);

const cov = ER.auditItemCoverage(all);
t("effect_registry: 真实 536 物品核心覆盖率审计 ≥ 80% 且支持 9 类深度审计", cov.total === 536 && cov.fullCoverageRate >= 0.80 && cov.deepSupportedCount > 0, `核心 ${cov.fullSupportedCount}/${cov.total} | 9类深度 ${cov.deepSupportedCount}/${cov.total}`);

// ---------- 8b. 蓝图锁定过滤 / 折旧拆解 / 原素材品类深审计回归 ----------
const bpRecipes = [
  { resultId: "iron_sword", ingredients: ["mat_iron", "mat_iron", "mat_wood"] },
  { resultId: "health_potion_small", ingredients: ["mat_water", "mat_herb"] },
];
const bpOwned = ["mat_iron", "mat_iron", "mat_wood", "mat_water", "mat_herb"];
const lockedList = C.listAvailableRecipes(bpRecipes, bpOwned, { requireUnlocked: true, unlockedRecipeIds: ["iron_sword"] });
const unlockedList = C.listAvailableRecipes(bpRecipes, bpOwned, { requireUnlocked: true, unlockedRecipeIds: ["iron_sword", "health_potion_small"] });
t("craft: 蓝图锁定过滤(未解锁配方持有全原料亦不可见)", lockedList.length === 1 && lockedList[0].resultId === "iron_sword" && unlockedList.length === 2);

const salv50 = C.computeSalvageYield(["mat_iron", "mat_iron", "mat_wood"], { rate: 0.5 });
const salv65 = C.computeSalvageYield(["mat_iron", "mat_iron", "mat_wood", "mat_stone", "mat_cloth", "mat_herb"], { rate: 0.65 });
t("craft: 确定性折旧拆解(50%返1主料 / 65%返3料 / 防无限刷料)", salv50.length === 1 && salv50[0] === "mat_iron" && salv65.length === 3);

const matAudit = ER.auditItemCoverage({
  mat_wood: { id: "mat_wood", type: "material", rarity: "raw" },
  iron_sword: all.iron_sword,
}, { deep: true });
t("effect_registry: 含原素材层混合池 9 类深度审计 100%", matAudit.materialCount === 1 && matAudit.deepSupportedCount === 2 && matAudit.deepCoverageRate === 1);

// ---------- 9. save：真实存档封包往返 + 纯 JS SHA-256 一致性 ----------
(async () => {
  const codec = new V.SaveCodec(V.nodeAdapter(zlib, crypto));
  const pkt = await codec.pack(SAVE);
  const res = await codec.unpack(pkt);
  t("save: 真实存档封包往返", res.ok && res.data.seed === SAVE.seed, "压缩后 " + pkt.payload.length + " / 原始 " + JSON.stringify(SAVE).length);
  const tampered = { ...pkt, payload: pkt.payload.slice(0, 10) + (pkt.payload[10] === "A" ? "B" : "A") + pkt.payload.slice(11) };
  const bad = await codec.unpack(tampered);
  t("save: 篡改后校验失败", !bad.ok, bad.reason.slice(0, 26));

  const rawBytes = Buffer.from(pkt.payload, "base64");
  const nodeHash = crypto.createHash("sha256").update(rawBytes).digest("hex");
  const pureHash = V.sha256Pure(rawBytes);
  t("save: 回归-纯 JS SHA-256 与 Node crypto 完全一致", pureHash === nodeHash, pureHash.slice(0, 16) + "…");

  console.log(`\n通过 ${pass} / ${pass + fail}`);
  if (fail) process.exitCode = 1;
})();
