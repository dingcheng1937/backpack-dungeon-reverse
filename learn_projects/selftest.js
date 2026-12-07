// 三套教学实现（背包 / 合成 / 战斗）单元测试 + 端到端联动自测
// 运行：node learn_projects/selftest.js
global.window = global;
require("./01_inventory/core/inventory.js");
require("./02_crafting/core/crafting.js");
require("./03_battle/core/battle.js");

let pass = 0, fail = 0;
function t(name, cond, extra) {
  console.log((cond ? "PASS " : "FAIL ") + name + (extra ? " | " + extra : ""));
  cond ? pass++ : fail++;
}

// ---------- 01_inventory：分层占位 + 非空保护 + 旋转容错 ----------
const inv = new InvCore.Inventory(new InvCore.Grid(8, 8));
const b1 = inv.add("starter_bag", 1, 1, 0);
const b2 = inv.add("starter_bag", 4, 1, 0);
t("01_inventory: 底层放置两个相邻背包", b1.ok && b2.ok && inv.connectedGroups().length === 1);

const outOfBag = inv.add("iron_sword", 0, 0, 0);
t("01_inventory: 拒绝把武器放在背包外", !outOfBag.ok);

const c1 = inv.add("charm", 1, 1, 0);
const w1 = inv.add("iron_sword", 3, 1, 0);
t("01_inventory: 武器与护符嵌在背包上层", w1.ok && c1.ok);
t("01_inventory: 拦截删除非空背包", !inv.isBagEmpty(b1.item.uid) && !inv.remove(b1.item.uid).ok);
t("01_inventory: 旋转不存在的 uid 安全返回失败", !inv.rotate("non_existent").ok);
t("01_inventory: 球道与上层 buff 拓扑可计算", inv.allTracks().length === 1 && inv.buffTopology().length > 0, "buff数=" + inv.buffTopology().length);

const inv2 = InvCore.Inventory.deserialize(inv.serialize(), InvCore.ItemDefs);
t("01_inventory: 存档往返保留全部实例", inv2.items.length === inv.items.length);

// ---------- 02_crafting：批量合成 + 非法次数 + 反序列化后撤销 ----------
const ce = new CraftCore.CraftingEngine({ stock: { iron_ore: 10, strength_emble: 1 } });
t("02_crafting: 拒绝负数与 0 次合成", !ce.craft("r_iron_sword", 0).ok && !ce.craft("r_iron_sword", -2).ok);
const cRes = ce.craft("r_iron_sword", 2);
t("02_crafting: record.consumed 正确乘以次数", cRes.ok && cRes.record.consumed.iron_ore === 4 && ce.stock.get("iron_sword") === 2);

const ceRestored = CraftCore.CraftingEngine.deserialize(ce.serialize());
const uRes = ceRestored.undo();
t("02_crafting: 回归-反序列化后 undo 正确还原库存而非清空",
  uRes.ok && ceRestored.stock.get("iron_ore") === 10 && ceRestored.stock.get("iron_sword") === 0,
  JSON.stringify(ceRestored.stock.serialize()));

// ---------- 03_battle：无 buffPackage 暴击 + 确定性 RNG + 体力 ----------
const bNoPack = new BattleCore.BattleEngine({
  seed: "crit-test",
  enemies: [{ id: "e1", name: "木桩", hp: 500 }],
  triggers: [{ uid: "solo_w", name: "测试剑", damage: 10, critRate: 100, interval: 1 }],
});
bNoPack.start();
let crits = 0;
bNoPack.bus.on("trigger", (e) => { if (e.payload.crit) crits++; });
for (let i = 0; i < 5; i++) bNoPack.tick();
t("03_battle: 回归-无 buffPackage 时 100% 暴击正常生效（非 NaN）", crits === 5, "crits=" + crits);

function runSeeded(seed) {
  const be = new BattleCore.BattleEngine({
    seed,
    enemies: [{ id: "e1", name: "木桩", hp: 300 }],
    triggers: [{ uid: "w1", name: "铁剑", damage: 10, critRate: 50, interval: 1 }],
  });
  be.start();
  const seq = [];
  be.bus.on("trigger", (e) => seq.push(e.payload.damage));
  for (let i = 0; i < 10; i++) be.tick();
  return seq.join(",");
}
t("03_battle: 确定性 RNG 同种子结果完全一致", runSeeded("seed-42") === runSeeded("seed-42"), runSeeded("seed-42"));

const bStamina = new BattleCore.BattleEngine({
  stamina: 5, maxStamina: 100, staminaRegenPerTick: 0,
  triggers: [{ uid: "heavy", name: "大剑", damage: 50, staminaCost: 20, interval: 1 }],
});
bStamina.start();
let stamFail = 0;
bStamina.bus.on("trigger:fail", (e) => { if (e.payload.reason === "体力不足") stamFail++; });
bStamina.tick();
t("03_battle: 体力不足拦截触发", stamFail === 1);

// ---------- 三系统端到端联动：合成 → 背包分层摆放 → 战斗胜利 ----------
const craftSys = new CraftCore.CraftingEngine({ stock: { iron_ore: 2, strength_emble: 1 } });
craftSys.craft("r_iron_sword", 1);
const forged = craftSys.craft("r_greatsword", 1);
const linkInv = new InvCore.Inventory(new InvCore.Grid(8, 8));
linkInv.add("starter_bag", 1, 1, 0);
linkInv.add("starter_bag", 1, 4, 0);
const placedCharm = linkInv.add("charm", 1, 1, 0);
const placedSword = linkInv.add("greatsword", 3, 1, 0);
const topo = linkInv.buffTopology();
const itemsMeta = linkInv.items
  .filter((it) => linkInv.getDef(it.id).type !== "bag")
  .map((it) => ({ uid: it.uid, def: linkInv.getDef(it.id) }));
const packs = BattleCore.buildBuffPackages(topo, itemsMeta);
const battleSys = new BattleCore.BattleEngine({
  seed: "e2e-link",
  enemies: [{ id: "boss", name: "试炼史莱姆", hp: 120 }],
  triggers: [{
    uid: placedSword.item.uid,
    name: "厚重大剑",
    damage: linkInv.getDef("greatsword").trigger.damage,
    interval: 1,
    staminaCost: 15,
  }],
  buffPackages: packs,
});
battleSys.start();
for (let i = 0; i < 30 && battleSys.state === "running"; i++) battleSys.tick();
t("端到端联动: 合成大剑 → 背包分层摆放 → buff接线 → 自动战斗胜利",
  forged.ok && placedSword.ok && placedCharm.ok && battleSys.state === "victory",
  `state=${battleSys.state} ticks=${battleSys.tickCount} totalDmg=${battleSys.stats.totalDamage}`);

console.log(`\n通过 ${pass} / ${pass + fail}`);
if (fail) process.exitCode = 1;
