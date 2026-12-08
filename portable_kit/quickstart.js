// 便携包自检（Node）：node quickstart.js
const zlib = require("zlib");
const crypto = require("crypto");
const S = require("./lib/shape.js");
const G = require("./lib/grid.js");
const T = require("./lib/track_runner.js");
const C = require("./lib/craft.js");
const R = require("./lib/rng.js");
const E = require("./lib/events.js");
const D = require("./lib/damage.js");
const ER = require("./lib/effect_registry.js");
const V = require("./lib/save.js");

let pass = 0, fail = 0;
function t(n, c, e) { console.log((c ? "PASS " : "FAIL ") + n + (e ? " | " + e : "")); c ? pass++ : fail++; }

(async () => {
  const g = S.geometry(" ▣ \n▣▣▣", 0, 2, 2);
  t("shape: T型前导空格解析", g.cells.length === 4 && g.cells[0].x === 3 && g.cells[0].y === 2);

  const lg = new G.LayeredGrid();
  lg.addBase("boxA", [{x:0,y:0},{x:1,y:0},{x:2,y:0}]);
  lg.addBase("boxB", [{x:3,y:0},{x:4,y:0}]);
  const topOk = lg.addTop("sword", [{x:1,y:0}]).ok;
  const tracks = lg.tracks();
  t("grid: 分层+球道uid+非空检测", topOk && tracks.length === 1 && tracks[0].every((e) => !!e.uid) && !lg.isBaseEmpty("boxA") && lg.isBaseEmpty("boxB"));

  const runner = new T.TrackRunner({ track: tracks[0], baseSpeed: 6, minLoopTime: 0.2 });
  const step = runner.update(0.5, 0.5);
  t("track_runner: 连续推进与拐角", step.triggeredEdges.length >= 3 && step.turnedCorners.length >= 1, "边=" + step.triggeredEdges.length);

  const tx = new C.CraftTransaction();
  const res = tx.begin(
    { resultId: "super_sword", ingredients: ["sword", "gem"] },
    { storage: [{uid:"s1",id:"gem"}], items: [{uid:"i1",id:"sword"},{uid:"i2",id:"gem"}], bags: [], relics: [], temporary: [] }
  );
  const rolled = tx.rollback();
  t("craft: 优先扣storage并回滚", res.ok && res.removed.some((x) => x.source === "storage") && rolled.containers.storage.length === 1);

  t("rng: 同种子复现", new R.RNG("my-seed").next() === new R.RNG("my-seed").next());

  const bus = new E.EventBus(); let n = 0; bus.on("*", () => n++); bus.emit("x");
  t("events: 通配符订阅", n === 1);

  const d = new D.DamagePipeline({myRing:1.3}).compute(10,{flatBonus:2,armor:1});
  const d0 = new D.DamagePipeline({immune:0}).compute(100);
  t("damage: 自定义乘区与0倍率免疫", d.amount === 15 && d0.amount === 0, "amount=" + d.amount);

  const bagReg = new ER.BagEffectRegistry();
  const cov = ER.auditItemCoverage({ b1: { type: "bag", bagEffect: { type: "armor_on_trigger", value: 2 } }, w1: { type: "weapon", triggerTypeEffects: { circle: { damage: 10, staminaCost: 5 } } } });
  t("effect_registry: 包裹与触发注册表及审计", bagReg.has("armor_on_trigger") && cov.fullCoverageRate === 1);

  const codec = new V.SaveCodec(V.nodeAdapter(zlib, crypto));
  const pkt = await codec.pack({ hp: 99, seed: "my-seed" });
  const up = await codec.unpack(pkt);
  const flip = (s) => s.slice(0, 10) + (s[10] === "A" ? "B" : "A") + s.slice(11);
  const bad = await codec.unpack({ ...pkt, payload: flip(pkt.payload) });
  t("save: 封包往返与篡改检测", up.ok && up.data.hp === 99 && !bad.ok);

  console.log("\n通过 " + pass + "/" + (pass + fail));
  if (fail) process.exitCode = 1;
})();
