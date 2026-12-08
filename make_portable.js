// 生成"可直接复制到任何项目"的便携包 portable_kit/
// 运行：node make_portable.js
const fs = require("fs");
const path = require("path");

const root = __dirname;
const out = path.join(root, "portable_kit");

// 只重建我们自己生成的这个子目录，不碰其它任何东西
if (fs.existsSync(out)) fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "lib"), { recursive: true });

// 9 个真正通用的模块。data.js 是案例适配层，不带走。
const modules = [
  "shape.js",
  "grid.js",
  "track_runner.js",
  "craft.js",
  "rng.js",
  "events.js",
  "damage.js",
  "effect_registry.js",
  "save.js",
];
for (const m of modules) {
  fs.copyFileSync(path.join(root, "reusable", "lib", m), path.join(out, "lib", m));
}

// ---- 浏览器最小验证页：用自造数据，证明换数据照样跑 ----
const quickstart = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>便携包自检 · 9 个通用模块</title>
<style>
body{background:#0d1117;color:#e6edf3;font:14px/1.7 -apple-system,"Microsoft YaHei",sans-serif;padding:20px;max-width:860px;margin:0 auto}
h1{font-size:20px;color:#58a6ff}pre{background:#161b22;border:1px solid #30363d;border-radius:6px;padding:12px;overflow:auto}
.ok{color:#3fb950}.bad{color:#f85149}
</style></head><body>
<h1>便携包自检 —— 9 个通用模块（全自造数据，零游戏耦合）</h1>
<p>如果下面 9 行都显示 PASS，说明全部模块都能在你的项目里独立运行（支持 <code>file://</code> 直接双击）。</p>
<pre id="out"></pre>
<script src="lib/shape.js"></script>
<script src="lib/grid.js"></script>
<script src="lib/track_runner.js"></script>
<script src="lib/craft.js"></script>
<script src="lib/rng.js"></script>
<script src="lib/events.js"></script>
<script src="lib/damage.js"></script>
<script src="lib/effect_registry.js"></script>
<script src="lib/save.js"></script>
<script>
(async function(){
  const lines=[];
  function t(n,c,e){lines.push((c?'<span class="ok">PASS</span> ':'<span class="bad">FAIL</span> ')+n+(e?' | '+e:''));}

  // 1. shape：含前导缩进 T 型 + 触发点
  const g=ShapeKit.geometry(" ▣ \\n▣▣▣", 0, 2, 2);
  t("shape: T型前导空格保留", g.cells.length===4 && g.cells[0].x===3 && g.cells[0].y===2, JSON.stringify(g.cells));

  // 2. grid：分层占位 + 球道 uid 无遗漏 + 非空检测
  const lg=new GridKit.LayeredGrid();
  lg.addBase("boxA",[{x:0,y:0},{x:1,y:0},{x:2,y:0}]);
  lg.addBase("boxB",[{x:3,y:0},{x:4,y:0}]);
  const ok=lg.addTop("sword",[{x:1,y:0}]);
  const tracks=lg.tracks();
  t("grid: 连通球道+全边uid+非空检测", ok.ok && tracks.length===1 && tracks[0].every(e=>e.uid) && !lg.isBaseEmpty("boxA") && lg.isBaseEmpty("boxB"), "边="+tracks[0].length);

  // 3. track_runner：连续推进与拐角检测
  const runner=new TrackRunnerKit.TrackRunner({track:tracks[0],baseSpeed:6,minLoopTime:0.2});
  const step=runner.update(0.5, 0.5);
  t("track_runner: 连续推进与触发边", step.triggeredEdges.length>=3 && step.turnedCorners.length>=1, "触发边="+step.triggeredEdges.length);

  // 4. craft：发现式列表 + 优先级扣料 + 事务回滚
  const tx=new CraftKit.CraftTransaction();
  const r={resultId:"super_sword",ingredients:["sword","gem"]};
  const bagState={storage:[{uid:"s1",id:"gem"}],items:[{uid:"i1",id:"sword"},{uid:"i2",id:"gem"}],bags:[],relics:[],temporary:[]};
  const bRes=tx.begin(r,bagState);
  const rolled=tx.rollback();
  t("craft: 优先扣storage且可回滚", bRes.ok && bRes.removed.some(x=>x.source==="storage") && rolled.containers.storage.length===1);

  // 5. rng
  const a=new RNGKit.RNG("my-own-seed"), b=new RNGKit.RNG("my-own-seed");
  t("rng: 同种子复现", a.next()===b.next());

  // 6. events
  const bus=new EventKit.EventBus(); let n=0; bus.on("*",()=>n++); bus.emit("hit",{v:1});
  t("events: 通配符订阅", n===1);

  // 7. damage：自定义乘区 + 0 乘区免疫
  const d=new DamageKit.DamagePipeline({myRing:1.3}).compute(10,{flatBonus:2,armor:1});
  const d0=new DamageKit.DamagePipeline({immune:0}).compute(100);
  t("damage: 自定义乘区与0倍率免疫", d.amount===15 && d0.amount===0, "amount="+d.amount);

  // 8. effect_registry：包裹/触发注册表与 9 类深度审计
  const bagReg=new EffectRegistryKit.BagEffectRegistry();
  const cov=EffectRegistryKit.auditItemCoverage({b1:{type:"bag",bagEffect:{type:"armor_on_trigger",value:2}},w1:{type:"weapon",triggerTypeEffects:{circle:{damage:10,staminaCost:5}}}},{deep:true});
  t("effect_registry: 注册表与9类深度审计", bagReg.has("armor_on_trigger") && cov.deepSupportedCount===2, "deep="+cov.deepSupportedCount+"/"+cov.total);

  // 9. save：封包与篡改检测（file:// 自动纯 JS SHA-256 兜底）
  const codec=new SaveKit.SaveCodec(SaveKit.browserAdapter);
  const pkt=await codec.pack({hp:99,seed:"abc"});
  const up=await codec.unpack(pkt);
  const flip = (s) => s.slice(0, 10) + (s[10] === "A" ? "B" : "A") + s.slice(11);
  const bad=await codec.unpack({...pkt,payload:flip(pkt.payload)});
  t("save: 封包往返+篡改检测", up.ok && up.data.hp===99 && !bad.ok, "sha256="+pkt.sha256.slice(0,12)+"…");

  document.getElementById("out").innerHTML=lines.join("\\n");
})();
</script></body></html>
`;
fs.writeFileSync(path.join(out, "quickstart.html"), quickstart);

// ---- Node 版最小验证 ----
const quickstartNode = `// 便携包自检（Node）：node quickstart.js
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
  const g = S.geometry(" ▣ \\n▣▣▣", 0, 2, 2);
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

  console.log("\\n通过 " + pass + "/" + (pass + fail));
  if (fail) process.exitCode = 1;
})();
`;
fs.writeFileSync(path.join(out, "quickstart.js"), quickstartNode);

// ---- 精简说明 ----
const readme = `# 便携包 · 可复用代码（9 个零耦合模块）

这个文件夹是**自包含**的：复制整个 \`portable_kit/\` 到任何项目，改改数据就能用。
里面没有 npm 依赖、没有打包步骤、没有对《背包地牢》的任何引用。
完整框架规范与研发工作流见上一级 \`docs/FRAMEWORK_ARCHITECTURE.md\` 与 \`docs/DEV_WORKFLOW_GUIDE.md\`。

## 三步接入

**① 复制**
把整个 \`portable_kit/\` 文件夹拷到你的项目里。
只需要 \`lib/\` 那 9 个 js；\`quickstart.*\` 是验证用的，看完可以删。

**② 验证（先跑起来再说）**
- 浏览器：双击 \`quickstart.html\` → 看到 9 行 PASS（支持 \`file://\`）
- Node：\`node quickstart.js\` → 看到 9/9

**③ 接入你的项目**
浏览器（普通 script 标签，无需构建）：
\`\`\`html
<script src="lib/shape.js"></script>           <!-- 全局 ShapeKit -->
<script src="lib/grid.js"></script>            <!-- 全局 GridKit -->
<script src="lib/track_runner.js"></script>    <!-- 全局 TrackRunnerKit -->
<script src="lib/craft.js"></script>           <!-- 全局 CraftKit -->
<script src="lib/rng.js"></script>             <!-- 全局 RNGKit -->
<script src="lib/events.js"></script>          <!-- 全局 EventKit -->
<script src="lib/damage.js"></script>          <!-- 全局 DamageKit -->
<script src="lib/effect_registry.js"></script> <!-- 全局 EffectRegistryKit -->
<script src="lib/save.js"></script>            <!-- 全局 SaveKit -->
<script>
  const g = ShapeKit.geometry("◉\\n▣", 0, 0, 0);  // 用你自己的字符画
</script>
\`\`\`
Node / ES Module：
\`\`\`js
const ShapeKit = require("./lib/shape.js");   // UMD 兼容
\`\`\`

## 各模块一句话

| 文件 | 全局名 | 干什么 |
|---|---|---|
| shape.js | ShapeKit | 字符画 → 格子/触发点/Buff 点 + 旋转（保留前导缩进） |
| grid.js | GridKit | 单层/分层占位、解锁格裁剪、空洞包裹、撤销栈、并查集、外轮廓球道、5级跟边、O(1) 触发查找表 |
| track_runner.js | TrackRunnerKit | 连续轨道运动器（五源加速、拐角检测、最短圈时限速） |
| craft.js | CraftKit | 发现式配方、5容器优先级扣料、非空守卫、拖拽事务、并查集互斥组 |
| rng.js | RNGKit | 确定性随机与 \`fork(domain)\` 子流隔离（同种子同结果） |
| events.js | EventKit | 事件总线（含通配符/日志上限）+ 显式状态机 |
| damage.js | DamageKit | 状态容器与元数据 + 加法/乘区分开的伤害管线（支持 0 倍率与伤害上限）+ Buff 包 |
| effect_registry.js | EffectRegistryKit | 数据驱动的包裹/触发效果注册表 + 9 类全字段深度覆盖率审计器（防白板） |
| save.js | SaveKit | gzip+base64 + SHA-256 校验（含 \`file://\` 纯 JS SHA-256 兜底） |

## 三个坑别踩

1. **damage.js 里的 \`+1e-9\`** 是修浮点误差的（1.2×1.5=1.79999… 会让 37.5 变 37），别删。
2. **save.js 需要适配器**：浏览器用 \`SaveKit.browserAdapter\`（在 \`file://\` 下自动降级用纯 JS SHA-256），Node 用 \`SaveKit.nodeAdapter(require("zlib"), require("crypto"))\`。
3. **上线前必跑 \`auditItemCoverage(items, { deep: true })\`**：防止只检查基础字段漏掉遗物/Buff/消耗品，造成「文案写了但战斗空转」的白板物品。

## Godot / Unity / Phaser 用户

JS 不能直接跑在 Godot/Unity 里。每个模块源码头部注释写了算法来源和移植要点，
完整跨引擎对照与架构契约见上一级 \`docs/FRAMEWORK_ARCHITECTURE.md\` 与 \`reusable/README.md\`。
`;
fs.writeFileSync(path.join(out, "README.md"), readme);

console.log("便携包已生成：portable_kit/");
for (const f of fs.readdirSync(out)) console.log("  - " + f);
console.log("  - lib/ (" + fs.readdirSync(path.join(out, "lib")).length + " 个模块)");
