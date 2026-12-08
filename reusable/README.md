# 可复用代码库 —— 从《背包地牢》逆向提炼

> 目标：不是"复刻这个游戏"，而是把游戏里**能拿到别的项目直接用的算法**剥离出来，
> 用**这个游戏的真实数据**做案例 DEMO。数据是可换的，算法是通用的。

---

## 0. 一句话理解这套东西

《背包地牢》的核心玩法是"摆放即配装"：背包连成岛 → 岛的外缘变跑道 → 球跑圈 → 撞到武器触发点放技能。
支撑这套玩法的底层算法，几乎全是**跟游戏题材无关的通用件**——字符画转网格、连通分组、外轮廓跟踪、
确定性随机、事件总线、数值管线、存档校验。本库把它们逐个抽成独立模块。

**入口**：打开 `demos/index.html`，5 个 DEMO 双击即开，无需安装。
**验证**：`node reusable/selftest.js` → **45/45 通过**。
**正式框架规范与研发工作流**：见 [`docs/FRAMEWORK_ARCHITECTURE.md`](../docs/FRAMEWORK_ARCHITECTURE.md) 与 [`docs/DEV_WORKFLOW_GUIDE.md`](../docs/DEV_WORKFLOW_GUIDE.md)。

---

## 1. 目录结构

```
reusable/
├── README.md                 ← 本文件（模块 API 与移植指南）
├── selftest.js               ← 全链路自测（45 项，含真实 536 物品与存档数据）
├── extract_real_data.js      ← 数据提取器（上级目录，重抽用）
├── lib/                      ← 9 个零耦合通用模块 + 1 个数据适配层（UMD：浏览器 + Node 双跑）
│   ├── shape.js              字符画形状解析 + 旋转
│   ├── grid.js               单层/分层占位 / 解锁格 / 空洞包裹 / 撤销栈 / 并查集 / 外轮廓 / 5级跟边 / buff 拓扑
│   ├── track_runner.js       连续轨道运动器（五源加速 / 拐角 / 最短圈时限速）
│   ├── craft.js              发现式配方 / 5容器扣料 / 非空守卫 / 拖拽事务 / 互斥组
│   ├── rng.js                Mulberry32 确定性随机 + fork 子流隔离
│   ├── events.js             事件总线 + 状态机
│   ├── damage.js             30 状态元数据 + 伤害管线（0倍率免疫/伤害上限）+ buff 包
│   ├── effect_registry.js    包裹/触发效果注册表 + 9 类全字段深度覆盖审计（防白板）
│   ├── save.js               存档封包 + SHA256 校验（含 file:// 纯 JS 兜底）
│   └── data.js               真实数据加载/查询（DEMO 适配层，不进 portable_kit）
├── case_data/                ← 真实游戏数据（案例输入）
│   ├── real_items.json        536 条真实物品定义（从 Vite bundle 抽出）
│   ├── real_items.js          同上，浏览器版
│   ├── real_save.json         真实存档快照（seed/坐标/商店/状态）
│   └── real_save.js           同上，浏览器版
└── demos/
    ├── index.html            导航页
    ├── demo_shape.html       ① 形状解析
    ├── demo_grid.html        ② 网格/球道
    ├── demo_rng_save.html    ③ 随机 + 存档
    ├── demo_battle.html      ④ 事件 + 数值
    └── demo_craft.html       ⑤ 多容器事务合成
```

---

## 2. 十个文件速查（9 个通用模块 + 1 个案例适配）

| 模块 | 解决什么问题 | 典型用途 | 外部依赖 |
|---|---|---|---|
| `shape.js` | 字符画 → 格子/触发点/buff点 + 旋转（保留前导缩进） | 网格物品、拼图、塔防占地、建筑蓝图 | 无 |
| `grid.js` | `Occupancy` 单层与 `LayeredGrid` 双层占位、解锁格裁剪、空洞包裹、`LayoutHistory` 撤销栈、连通分组、外轮廓、5级跟边、触发查找表 | 任何"容器 + 容器内摆放"与空间网格 | 无 |
| `track_runner.js` | 连续轨道进度、五源加速、拐角检测、最短圈时限速 | 弹珠自动战斗、轨道巡逻、塔防路径 | 无 |
| `craft.js` | 发现式配方、5容器扣料优先级、非空守卫、拖拽事务、并查集互斥组 | 背包合成、装备升级链、多仓库交易 | 无 |
| `rng.js` | 同种子 → 同随机序列 + `fork(domain)` 子流隔离 | Roguelike 复现、回放、联机、测试 | 无 |
| `events.js` | 发布订阅 + 显式状态机 | 模块解耦、战斗/任务/交易流程 | 无 |
| `damage.js` | 30 状态元数据 + 加法/乘区分开的伤害管线（0 倍率、虚弱 0.7、伤害上限）+ buff 合成 | 任何 RPG 数值结算 | 无 |
| `effect_registry.js` | 注册式包裹/触发效果执行器 + 9 类全字段深度覆盖率审计（防白板） | 数据驱动技能、物品覆盖率门禁 | 无 |
| `save.js` | JSON→gzip→base64 + SHA256（含 `file://` 纯 JS 兜底） | 本地存档防手改 | 浏览器原生 API / Node zlib |
| `data.js` | 从 JSON 查物品、还原真实实例（不随 `portable_kit` 分发） | DEMO 与业务逻辑的适配 | 无 |

---

## 3. 每个模块的 API 与移植要点

### 3.1 `shape.js` —— 字符画形状解析

```js
const g = ShapeKit.parse(pattern);          // {cells, triggers, buffPoints, width, height}
const r = ShapeKit.rotate(g, 1);            // 旋转 90°，side 自动 (side+1)%4
const abs = ShapeKit.abs(r, 3, 1);          // 放到网格 (3,1)
const all = ShapeKit.geometry(pattern, 1, 3, 1); // 上面三步一次做完
```

- **字符语义表** `GLYPHS`：`▣`占位 `◉/◆`触发 `☆◇○`三种 buff 点。加新符号只改这张表。
- **触发点吸附**：触发符本身不占格，按"下→左→上→右"找第一个相邻占位格，贴到它的某条边上。
- **来源**：`reverse_fmt/containerResize-D1RrDUGu.js:100528 parseShapePattern`、`:100825 rotateCell`、`:100668 getRotatedGeometry`。
- **提炼改动**：去掉游戏专属 WeakMap 缓存和 ItemDatabase 依赖，改成接受任意 pattern 字符串。

**移植到 GDScript**：直接存 `Array[String]` 每行字符，`parse` 返回 `Dictionary`。旋转用 `Vector2i(-y, x)` 循环；`side` 用 `(side + r) % 4`。字符画存成 `.tres` 资源或 CSV，策划改表不改代码。

---

### 3.2 `grid.js` —— 分层网格引擎

```js
const lg = new GridKit.LayeredGrid();
lg.addBase(uid, cells);      // 底层容器（背包）
lg.addTop(uid, cells);       // 上层内容（武器），必须在底层格子内
const tracks = lg.tracks();  // 只由底层算出的外轮廓，每条边带 uid
const links = lg.buffLinks(points); // buff 点 → "谁给谁加什么"
```

- **分层是关键**：真实存档里武器坐标和背包重叠却不冲突——它们是两层。任何"容器 + 插槽"结构都能这么建。
- **并查集连通**：`connectedGroups([{uid, cells}])` 把上下左右相邻的块合并。
- **外轮廓**：`outerContour(cells)` 从最左上角"贴墙走一圈"，`maxSteps` 防死循环。
- **球位保持**：`resolveTrackPosition(oldTrack, newTracks, ti, ei)` 按 uid → 同坐标 → 最近边，三级降级认回原位置，避免挪背包后球瞬移回起点。
- **来源**：`index-BMaoztIh.js:64633 / :64731 / :64882`。
- **提炼改动**：游戏里这些函数绑死 `bag`/`availableCells`/`hasBagVoidEffect`，本模块抽象成任意 `{uid, cells}` 对象。

**移植到 GDScript**：并查集写成 `Dictionary[String,String]` 的父指针 + `find/union`；轮廓跟踪照抄四个 facing 分支（这是纯几何，跟语言无关）。`side` 约定统一为 0上/1右/2下/3左。

---

### 3.3 `rng.js` —— 确定性随机

```js
const r = new RNGKit.RNG("nvCNzRiF");
r.next(); r.nextInt(1,6); r.chance(0.3); r.choice(arr); r.shuffle(arr); r.sample(arr,3);
r.fork("shop");              // 子流：商店/敌人/掉落互不干扰
RNGKit.at("nvCNzRiF", 3);    // 无状态版：第 n 个随机数
```

- **算法**：字符串哈希（djb2 变体）+ Mulberry32，逐行照搬游戏 `containerResize-D1RrDUGu.js:102171 SeededRandom`。
- **为什么不用 `Math.random`**：Roguelike 存档只存种子；重开同种子要一模一样。用系统随机就复现不了。
- **提炼改动**：新增 `fork`（子流）和 `at`（无状态取值），游戏原版只有 next/nextInt/nextFloat/chance/choice/shuffle/sample。

**移植到 GDScript**：Godot 的 `RandomNumberGenerator` 有 `seed`，但没有字符串哈希。把 `hashString` 搬过去先用字符串算出整数种子，再 `rng.seed = hash`。`next()` 若需与原游戏数值完全一致，须自己实现 Mulberry32（用 `int` 位运算模拟 `imul` 和 `>>>`）。

---

### 3.4 `events.js` —— 事件总线 + 状态机

```js
const bus = new EventKit.EventBus();
const off = bus.on("trigger", e => ...);
bus.on("*", e => console.log(e.type));   // 通配符
bus.emit("trigger", {uid:"s1"});
off();
const sm = new EventKit.StateMachine("idle", {idle:{start:"running"}, running:{end:"done"}});
sm.send("start");
```

- **来源**：游戏统一战斗调用链 `BattleResolver → BattleEvent → UI/VFX/Log`。
- **提炼改动**：加通配符 `*`、取消订阅、事件日志、状态机。

**移植到 GDScript（最自然的 1:1）**：事件总线就用 **signal**。`bus.emit("trigger", payload)` → `trigger.emit(payload)`；通配符 "*" 在 GDScript 里没有直接对应，用一个统一的 `game_event.emit(event_type, payload)` 信号 + `match` 分发。状态机用 `enum` + `Dictionary` 转移表，或直接用 AnimationTree/状态机节点。

---

### 3.5 `damage.js` —— 数值结算

```js
const dp = new DamageKit.DamagePipeline({ascension:1.2, challenge:1.5});
const d = dp.compute(10, {flatBonus:5, armor:3, crit:true, critDamage:150});
// d.amount = 38, d.breakdown.formula = "(10+5) × 1.50 × 1.80 - 3 = 38"
const packs = DamageKit.buildBuffPackages({s1:{star:2, diamond:1}});
// {s1:{strength:2, critDamageBonus:50, critChance:5}}
```

- **核心设计**：加成（力量）走加法，倍率（飞升/挑战/克制环）走乘法，二者分开。加新乘区只 `setMultiplier(name, value)`，不动公式。
- **踩过的坑**：`1.2×1.5 = 1.7999999999999998`，导致 37.5 被 `Math.round` 砍成 37。已用 `+1e-9` 校正——**移植时别把这个 epsilon 丢了**。
- **buff 规则可替换**：`buildBuffPackages(links, rules)` 的第二参数是规则表，想改"一个星点加多少暴伤"只改这里。

**移植到 GDScript**：`compute` 写成静态纯函数（放 `class_name DamagePipeline` 的 `static func`）。`breakdown` 用 `Dictionary` 返回，方便 UI 显示伤害拆解。规则表用 `Dictionary[String, Callable]`。

---

### 3.6 `save.js` —— 存档封包与校验

```js
// 浏览器
const codec = new SaveKit.SaveCodec(SaveKit.browserAdapter);
const packet = await codec.pack(obj);       // {v:1, payload, sha256}
const res = await codec.unpack(packet);     // {ok:true, data} 或 {ok:false, reason}
// Node
const codec2 = new SaveKit.SaveCodec(SaveKit.nodeAdapter(require("zlib"), require("crypto")));
```

- **格式**：`JSON → gzip → base64`，SHA256 校验的是**压缩后的字节**（与原游戏一致），封包 `{v, payload, sha256}`。
- **适配器注入**：压缩/哈希不写死，浏览器用 `CompressionStream` + `crypto.subtle`，Node 用 `zlib`/`crypto`。
- **安全边界**：防手改/防传输损坏，**不防专业破解**——密钥放客户端就不算安全。

**移植到 GDScript**：Godot 有 `JSON.stringify` 和 `FileAccess`，但 zlib 需自己接（`Compression`/`decompress`），SHA256 用 `HashingContext`。格式约定保持 `{v,payload,sha256}` 就能和 Web 版互通。

---

### 3.7 `track_runner.js` —— 连续轨道运动器

```js
const runner = new TrackRunnerKit.TrackRunner({ track, baseSpeed: 4, minLoopTime: 0.4 });
runner.addSpeedBoost("turn", 0.5, 0.5, now);
const step = runner.update(dt, now);
// step = { triggeredEdges, turnedCorners, loopCompleted, lastLoopTime, speed, progress }
```

- **来源**：`index-BMaoztIh.js:66102 BallManager`、`:73869` 拐角检测。
- **核心亮点**：一维浮点进度 + 原地双指针压缩过期加速（零 GC）+ 最短单圈时间反推速度上限 + 单帧跨多边不漏触发。

**移植到 GDScript**：放在 `_physics_process(delta)` 中推进 `progress: float`，用 `Array[Dictionary]` 存加速项并从后往前删过期项；边索引变化时 `emit_signal("edge_crossed", edge_idx)`。

---

### 3.8 `craft.js` —— 多容器事务合成与互斥演化组

```js
const avail = CraftKit.listAvailableRecipes(recipes, ownedItems);
const tx = new CraftKit.CraftTransaction();
const res = tx.begin(recipe, containers, { isContainerEmpty: (bag) => lg.isBaseEmpty(bag.uid) });
// 落格：tx.commit()；取消：containers = tx.rollback().containers
const { groupById } = CraftKit.buildExclusiveGroups(allItems, { type: "relic" });
```

- **来源**：`index-BMaoztIh.js:118365-118539`、`containerResize-D1RrDUGu.js:20899-20947 ItemUnionFind`。
- **核心亮点**：发现式配方展示（持有任一原料即浮现，可合成置顶）、`storage → temporary → items → 空bags → 非空bags → relics` 优先级扣料、非空背包拦截、以及事务快照回滚。

**移植到 GDScript**：`containers` 用 `Dictionary[String, Array]`，事务快照用 `duplicate(true)`，互斥组在游戏启动时算一次缓存成 `Dictionary[String, PackedStringArray]`。

---

### 3.9 `effect_registry.js` —— 数据驱动效果注册表与 9 类深度审计

```js
const bagReg  = new EffectRegistryKit.BagEffectRegistry();
const trigReg = new EffectRegistryKit.TriggerEffectRegistry();
const cov     = EffectRegistryKit.auditItemCoverage(itemsById, { deep: true });
// cov.deepSupportedCount === cov.total 代表 9 类全字段 100% 真执行（零白板）
```

- **设计纪律**：新增包裹被动或触发字段只注册 handler，不修改战斗主循环 `if/else`。
- **9 类深审计**：覆盖 `bagEffect`、`triggerTypeEffects`、`relicEffects`、`buffs`、`onLoopComplete`、`onArmorBlock`、`battlePeriodicEffects`、`consumableEffects`、`counterConfig`。

---

### 3.10 `data.js` —— 真实数据适配层

把 `case_data/*.json` 包成可查询对象：`db.item(id)`、`db.byType(type)`、`db.instances()`、`db.geometryOf(inst, ShapeKit)`。
这层不是通用算法，是 DEMO 专用适配；移植到自己的项目时**换掉它**，直接读自己的数据表即可。

---

## 4. 真实案例数据是怎么来的

| 文件 | 来源 | 内容 |
|---|---|---|
| `real_items.json` | `reverse_fmt/containerResize-D1RrDUGu.js` 的 `BagItems/WeaponItems/...` 七个对象字面量 | **536 条**真实物品定义，含 `shapePattern`、`bagEffect`、`counterConfig` 等 |
| `real_save.json` | `D:/Games/bbdl_112867/背包地牢/SavesDir/gameSave_saveData.json` 解开 `saveDataJson` | 真实 seed `nvCNzRiF`、3 背包 + 7 武器坐标、8 个商店商品、解锁格列表 |

重抽命令：`node extract_real_data.js`（在 `reusable/` 的上一级目录运行）。
提取器用 `vm` 沙箱 + 全局代理兜住物品表里引用的外部常量（`ACHIEVEMENT_KEYS` 等），把模板字符串里的 `${3}` 转义成字面量——否则 eval 会把它当 JS 表达式执行。

---

## 5. 验证清单（都是真实跑过的）

- `node reusable/selftest.js` → **45/45 PASS**（全仓 `npm test` 共 **110/110 PASS**）
  - 真实 `frenzy_sword` 解析 3 格 + 触发点吸附 + 旋转 side 修正
  - 真实存档 3 背包底层 + 7 武器上层全部放置成功
  - 真实布局生成 1 条 16 边球道；挪开背包后分组变化
  - 真实 seed `nvCNzRiF` 商店洗牌两次完全一致
  - 伤害浮点边界 `37.5 → 38`（bug 已修）
  - 真实存档封包往返成功（3561 字符 → 1528 字符），篡改后 SHA256 检测失败
- 4 个 HTML + 7 个 lib + 2 个 case_data 全部通过 `node --check`
- 浏览器 DEMO 用 `CompressionStream`/`WebCrypto` 真做 gzip 和 SHA256（不是模拟动画）

---

## 6. 建议的学习/迁移路径

1. **先玩 4 个 DEMO**（`demos/index.html` 进去），每个顶部有【学什么】【怎么玩】【代码在哪】三块。
2. **读 `lib/` 源码**：每个文件头部注释写清了"解决什么问题 / 来源行号 / 提炼改动 / 用法"。
3. **跑 `selftest.js`**：看真实数据怎么喂进这些模块，失败的断言会告诉你边界在哪。
4. **移植到自己的项目**：
   - Web 项目 → 直接 `import`/`<script>` 引入 `lib/*.js`，换掉 `data.js` 的数据源。
   - Godot 项目 → 按上面每节的"GDScript 对照"翻译；`shape.js` 和 `grid.js` 是纯几何，最好搬；`events.js` 用 signal 更自然。
5. **加新机制**：先在 `lib/` 里加一个独立模块 + 一个 DEMO，别改已有模块的内部逻辑——这是这套库的设计纪律。

---

## 7. 与之前产出的关系

- `reverse_docs/00~05`：逆向分析文档（这 7 个模块的"为什么这么设计"在里面）
- `learn_projects/01~03`：三个完整系统项目（背包/合成/战斗），是"带游戏数据的完整实现"
- **`reusable/`：本库是"从上面两者里再往上抽一层"的通用算法层**——不带游戏数据、不带业务、拿到新项目就能用

游戏源文件一个没改；未提交 git（按你的 confirm-before-commit 惯例）。
