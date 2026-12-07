// 便携包自检（Node）：node quickstart.js
global.window = global;
const S = require("./lib/shape.js");
const G = require("./lib/grid.js");
const R = require("./lib/rng.js");
const E = require("./lib/events.js");
const D = require("./lib/damage.js");
const V = require("./lib/save.js");
let pass = 0, fail = 0;
function t(n, c, e) { console.log((c ? "PASS " : "FAIL ") + n + (e ? " | " + e : "")); c ? pass++ : fail++; }

const g = S.geometry("◉\n▣\n▣", 0, 2, 2);
t("shape: 自造形状解析", g.cells.length === 2 && g.triggers.length === 1);
const lg = new G.LayeredGrid();
lg.addBase("boxA", [{x:0,y:0},{x:1,y:0},{x:2,y:0}]);
lg.addBase("boxB", [{x:3,y:0},{x:4,y:0}]);
t("grid: 相邻容器1条球道", lg.addTop("sword",[{x:1,y:0}]).ok && lg.tracks().length === 1);
t("rng: 同种子复现", new R.RNG("my-seed").next() === new R.RNG("my-seed").next());
const bus = new E.EventBus(); let n = 0; bus.on("*", () => n++); bus.emit("x");
t("events: 通配符订阅", n === 1);
const d = new D.DamagePipeline({myRing:1.3}).compute(10,{flatBonus:2,armor:1});
t("damage: 自定义乘区", d.amount === 15, "amount="+d.amount);
console.log("\n通过 " + pass + "/" + (pass + fail));
if (fail) process.exitCode = 1;
