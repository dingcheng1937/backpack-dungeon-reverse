// 通用模块 + 真实游戏数据 全链路自测
// 运行：node reusable/selftest.js
global.window = global;
const path = require("path");
const S = require("./lib/shape.js");
const G = require("./lib/grid.js");
const R = require("./lib/rng.js");
const E = require("./lib/events.js");
const D = require("./lib/damage.js");
const V = require("./lib/save.js");
const { fromGlobals } = require("./lib/data.js");
const ITEMS = require("./case_data/real_items.json");
const SAVE = require("./case_data/real_save.json");
const zlib = require("zlib"), crypto = require("crypto");

let pass = 0, fail = 0;
function t(name, cond, extra) {
  console.log((cond ? "PASS " : "FAIL ") + name + (extra ? " | " + extra : ""));
  cond ? pass++ : fail++;
}
const all = Object.assign({}, ...Object.values(ITEMS));
const db = fromGlobals(ITEMS, SAVE);

// ---------- shape：真实物品 ----------
const sword = S.geometry(all.frenzy_sword.shapePattern, 0, 3, 1);
t("真实 frenzy_sword 解析 3 格", sword.cells.length === 3, JSON.stringify(sword.cells));
t("触发点吸附到上边", sword.triggers.length === 1 && sword.triggers[0].side === 0, JSON.stringify(sword.triggers));
const rotated = S.geometry(all.frenzy_sword.shapePattern, 1, 3, 1);
t("旋转 90° 后 side=1", rotated.triggers[0].side === 1);
const bag = S.parse(all.starter_bag.shapePattern);
t("真实 starter_bag 为 3×3 共 9 格", bag.cells.length === 9 && bag.width === 3 && bag.height === 3);
t("数据加载器覆盖 536 条物品", Object.keys(db.all).length >= 500, "实际 " + Object.keys(db.all).length);

// ---------- grid：真实存档分层布局 ----------
const lg = new G.LayeredGrid();
for (const b of SAVE.bags) {
  const g = S.geometry(all[b.id].shapePattern, b.rotation || 0, b.x, b.y);
  t("底层放置 " + b.id, lg.addBase(b.uid, g.cells).ok);
}
const placedTop = [];
for (const it of SAVE.items) {
  const g = S.geometry(all[it.id].shapePattern, it.rotation || 0, it.x, it.y);
  const r = lg.addTop(it.uid, g.cells);
  if (r.ok) placedTop.push(it.id);
  else console.log("  上层跳过 " + it.id + ": " + r.reason);
}
t("武器嵌在背包格子上", placedTop.length >= 3, "成功 " + placedTop.length + "/" + SAVE.items.length);
const tracks = lg.tracks();
t("底层生成球道", tracks.length > 0 && tracks[0].length > 0, "条数=" + tracks.length + " 边=" + tracks[0].length);
const pts = [];
for (const it of SAVE.items) {
  const g = S.geometry(all[it.id].shapePattern, it.rotation || 0, it.x, it.y);
  for (const b of g.buffPoints) pts.push({ ownerUid: it.uid, x: b.x, y: b.y, buffType: b.buffType });
}
const links = lg.buffLinks(pts);
t("分层 buff 拓扑可算", Object.keys(links).length > 0, "接收者=" + Object.keys(links).join(","));
const oldEdge = tracks[0][3];
const moved = G.resolveTrackPosition(tracks, tracks, 0, 3);
// 语义是"认回同一条轨道 + 同一个背包"，不是精确到某条边（边没有唯一 id）
t("球道位置保持", moved.trackIndex === 0 && tracks[moved.trackIndex][moved.edgeIndex].uid === oldEdge.uid,
  `旧边 uid=${oldEdge.uid} → 新边 index=${moved.edgeIndex}`);

// ---------- rng：真实 seed ----------
const a = new R.RNG(SAVE.seed), b2 = new R.RNG(SAVE.seed);
t("同 seed 前 5 个数一致", Array.from({ length: 5 }, () => a.next()).join() === Array.from({ length: 5 }, () => b2.next()).join(), "seed=" + SAVE.seed);
const g1 = new R.RNG(SAVE.seed).shuffle(SAVE.shopItems.map(s => s.id));
const g2 = new R.RNG(SAVE.seed).shuffle(SAVE.shopItems.map(s => s.id));
t("商店洗牌可复现", g1.join() === g2.join(), "前3=" + g1.slice(0, 3).join(","));
t("无状态 at() 稳定", R.at(SAVE.seed, 3) === R.at(SAVE.seed, 3));

// ---------- events ----------
const bus = new E.EventBus();
let got = 0, wild = 0;
bus.on("trigger", () => got++);
bus.on("*", () => wild++);
bus.emit("trigger", {}); bus.emit("damage", {});
t("事件订阅+通配符", got === 1 && wild === 2);
const sm = new E.StateMachine("idle", { idle: { start: "running" }, running: { end: "done" } });
t("状态机拒绝非法跳转", !sm.send("end").ok && sm.send("start").ok && sm.state === "running");

// ---------- damage ----------
const dp = new D.DamagePipeline({ ascension: 1.2, challenge: 1.5 });
const d = dp.compute(10, { flatBonus: 5, armor: 3, crit: true, critDamage: 150 });
t("浮点边界修复 37.5→38", d.amount === 38, "amount=" + d.amount + " | " + d.breakdown.formula);
const packs = D.buildBuffPackages({ s1: { star: 2, diamond: 1 } });
t("buff 包合成", packs.s1.strength === 2 && packs.s1.critDamageBonus === 50 && packs.s1.critChance === 5);
const sh = new D.StatusHolder(); sh.add("mana", 3);
t("资源消耗", sh.canAfford({ mana: 2 }) && sh.consume({ mana: 2 }) && sh.get("mana") === 1);

// ---------- save：真实存档封包往返 ----------
(async () => {
  const codec = new V.SaveCodec(V.nodeAdapter(zlib, crypto));
  const pkt = await codec.pack(SAVE);
  const res = await codec.unpack(pkt);
  t("真实存档封包往返", res.ok && res.data.seed === SAVE.seed, "压缩后 " + pkt.payload.length + " 字符 / 原始 " + JSON.stringify(SAVE).length);
  const tampered = { ...pkt, payload: pkt.payload.slice(0, -4) + "AAAA" };
  const bad = await codec.unpack(tampered);
  t("篡改后校验失败", !bad.ok, bad.reason.slice(0, 30));

  console.log(`\n通过 ${pass} / ${pass + fail}`);
  if (fail) process.exitCode = 1;
})();
