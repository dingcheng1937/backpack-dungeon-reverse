# 通用游戏核心模块框架规范（9 模块零耦合底盘）

> **适用范围**：网格拼装、自动/半自动触发战斗、多容器事务合成、Roguelike 确定性随机与防篡改存档类单机/独立游戏。  
> **源码位置**：[`reusable/lib/`](../reusable/lib/)（唯一真相源）→ 通过 `node make_portable.js` 生成自包含分发包 [`portable_kit/lib/`](../portable_kit/lib/)。  
> **运行环境**：UMD 双端兼容（浏览器原生 `<script>` 支持 `file://` 双击即开，Node.js 直接 `require()` 无头跑测），**零第三方 npm 运行时依赖**。

---

## 一、总体分层架构与依赖拓扑

整套框架遵循**单向依赖、零 DOM 污染、数据驱动**五层模型。任何上层业务或表现框架（原生 Canvas / Phaser 4 / Vue / Godot / Unity）均可替换，而核心算法与业务内核零改动。

```mermaid
flowchart TB
    subgraph L1["Layer 1 · 纯数据配置层 (data/)"]
        DATA["物品字符画 / 配方 / 怪物 / 楼层权重 / 事件\n（纯 JSON/JS 对象，零执行逻辑）"]
    end

    subgraph L2["Layer 2 · 9 模块零耦合算法框架 (portable_kit/lib/)"]
        direction LR
        S["shape.js\nShapeKit"]
        G["grid.js\nGridKit"]
        TR["track_runner.js\nTrackRunnerKit"]
        C["craft.js\nCraftKit"]
        R["rng.js\nRNGKit"]
        E["events.js\nEventKit"]
        D["damage.js\nDamageKit"]
        ER["effect_registry.js\nEffectRegistryKit"]
        SV["save.js\nSaveKit"]
    end

    subgraph L3["Layer 3 · 无头业务内核层 (core/)"]
        CORE["InventoryBoard / ShopEngine / BattleEngine / RunController\n（零 DOM / 零 Canvas，Node 与浏览器共用同一份代码）"]
    end

    subgraph L4["Layer 4 · 薄表现与视听层 (ui/)"]
        UI["Canvas 渲染 / 拖拽预览 / 飘字脉冲 / WebAudio 合成音效\n（只读 snapshot + 订阅 EventBus，零数值公式）"]
    end

    subgraph L5["Layer 5 · 四层自动化门禁 (tests/)"]
        GATE["9 类真覆盖审计 + 边界回归 + 同种子确定性 + 20 种子平衡模拟"]
    end

    L1 --> L3
    L2 --> L3
    L3 --> L4
    L3 --> L5
```

### 框架三大硬纪律

1. **零业务耦合**：`portable_kit/lib/` 内禁止出现具体游戏物品 ID、角色名、关卡名或任何 DOM / `window.document` 引用。
2. **反哺唯一源**：业务开发中发现通用算法缺失或边界 Bug，必须**回源修改 `reusable/lib/` → 补 `reusable/selftest.js` 回归断言 → 运行 `node make_portable.js` 同步到 `portable_kit/`**，严禁在业务层打绕过补丁。
3. **跨模块依赖极简**：9 个模块之间互相解耦（仅通过普通数据结构如 `{ x, y, side }`、`{ uid, id }`、`{ type, stacks }` 协作），可按需单模块拷走。

---

## 二、9 大核心模块 API 契约与不变式

| # | 文件名 | 全局导出 | 核心职责 | 典型复用场景 |
|---:|---|---|---|---|
| 1 | `shape.js` | `ShapeKit` | 字符画解析、4 方向旋转、绝对坐标变换 | 网格背包、战棋范围、塔防蓝图、俄罗斯方块 |
| 2 | `grid.js` | `GridKit` | 单层/双层占位、解锁格裁剪、空洞容器、撤销栈、并查集连岛、外轮廓球道、5 级跟边、O(1) 触发路由 | 背包拼装、容器套容器、领地边界生成 |
| 3 | `track_runner.js` | `TrackRunnerKit` | 闭合离散边连续浮点推进、五源速度叠加、拐角检测、最短圈时限速 | 自动弹珠战斗、轨道巡逻、环路塔防 |
| 4 | `craft.js` | `CraftKit` | 发现式配方列表、5 容器优先级扣料、非空容器守卫、事务回滚、并查集互斥组 | 背包合成、多仓库制作、装备互斥进化链 |
| 5 | `rng.js` | `RNGKit` | Mulberry32 确定性随机、`fork(domain)` 独立子流、加权抽取、洗牌 | Roguelike 同种子复现、战斗回放、平衡模拟 |
| 6 | `events.js` | `EventKit` | 发布/订阅事件总线（含 `*` 通配符与日志上限）+ 显式有限状态机 | 内核/UI 解耦、战斗阶段与局内流转 |
| 7 | `damage.js` | `DamageKit` | 通用状态容器与正/负面元数据 + 加法/乘区分离伤害管线 + Buff 包合成 | 任意 RPG / Roguelike 数值与状态结算 |
| 8 | `effect_registry.js` | `EffectRegistryKit` | 数据驱动的包裹/触发效果注册表 + **9 类全字段深度覆盖率审计器** | 数据驱动技能系统、上线前零白板门禁 |
| 9 | `save.js` | `SaveKit` | 适配器注入式 JSON → gzip → base64 + SHA-256 校验（含纯 JS SHA-256 兜底） | 本地存档防手改、跨端存档码导入/导出 |

---

### 2.1 `shape.js`（`ShapeKit`）

- **字符契约**：`▣` 占格、`□` 空位、`◉` 圆形触发点、`◆` 菱形触发点、`☆` 星形 Buff 点、`◇` 菱形 Buff 点、`○` 圆形 Buff 点。
- **边方向编码**：`0 = 上`、`1 = 右`、`2 = 下`、`3 = 左`；顺时针旋转 90° 时 `side = (side + 1) % 4`。
- **关键 API**：
  ```js
  const parsed = ShapeKit.parse(pattern);               // { cells, triggers, buffPoints, width, height }
  const rot    = ShapeKit.rotate(parsed, steps);        // 顺时针旋转 steps*90°（安全处理空图形）
  const geom   = ShapeKit.geometry(pattern, rot, x, y); // 解析+旋转+平移至世界坐标一步到位
  ```
- **不变式与避坑**：解析时必须**保留每行前导空格**（仅裁剪公共最小缩进），否则 T 型/L 型字符画 ` ▣ \n▣▣▣` 会左对齐畸变。

### 2.2 `grid.js`（`GridKit`）

- **核心类与函数**：
  - `Occupancy`：单层二维占位表（`add / remove / has / ownerOf / cellsOf / snapshot / restore`）——用于 `5×3` 遗物网格或普通单层背包。
  - `LayeredGrid({ unlockedCells })`：双层网格（`base` 底层包裹 + `top` 上层物品），强约束上层必须完全落在底层之上；支持 `addBase(uid, cells, { void: true })` 将空洞包裹排除出外轮廓球道；支持 `isBaseEmpty(uid)` 守卫非空包裹不可移动/出售。
  - `LayoutHistory(maxSteps)`：布局撤销/重做栈（`push / undo / redo / canUndo / canRedo / clear`）。
  - `connectedGroups` + `outerContour` + `allTracks`：并查集将相邻底格连成岛，右手法则沿外缘追踪生成闭合有向边序列 `[{ x, y, side, uid }, ...]`。
  - `resolveTrackPosition(oldTracks, newTracks, oldTrackIdx, oldEdgeIdx)`：布局变动后按 **5 级跟边策略**（原 uid+同边 → 原 uid 最近边 → 同坐标同边 → 全局最近边 → 归零）平滑保持球位不乱跳。
  - `buildTriggerLookup(entries)`：构建 `Map<"x,y,side", Hit[]>`，把触发检测从 $O(N)$ 降为 $O(1)$。

### 2.3 `track_runner.js`（`TrackRunnerKit`）

- **五源速度模型**：
  1. `baseSpeed`（基础边/秒）
  2. `edgeSpeedBonus(edge)`（脚下包裹格位速度加成，回调注入）
  3. `speedBoosts`（限时加速，过期原地压缩清理）
  4. `loopSpeedBonuses`（完圈累加提速，带上限）
  5. `_externalSpeedMult`（外部加算倍率）× `_statusSpeedMult`（状态乘算倍率，如狂热 `+5%/层`、冰霜 `-5%/层`）
- **核心防溢出机制**：
  - `minLoopTime` 反推最大允许速度 `track.length / minLoopTime`，防止小轨道无限加速；
  - 一维浮点 `progress` 在单帧跨越多个边甚至跨圈时逐边产出 `triggeredEdges` 与 `turnedCorners`，**绝不漏触发**。

### 2.4 `craft.js`（`CraftKit`）

- **发现式配方**：`listAvailableRecipes(recipes, ownedItems)` —— 持有任意 1 件原料即浮现，已齐料可合成者自动置顶。
- **5 容器优先级扣料**：`storage → temporary → items → 空 bags → 非空 bags（拦截） → relics`，优先消耗未参战储物格，同名同容器按左侧优先。
- **拖拽事务**：`CraftTransaction` 提供 `begin / commit / rollback`；开始合成时先做深拷贝快照并扣料，玩家放置失败或按 `Esc` 取消时调用 `rollback()` 100% 复原全部容器与坐标。
- **互斥组**：`buildExclusiveGroups(items, { type: "relic" })` 基于并查集自动从配方图构建上下位互斥遗物组，防止商店重复刷出同进化线遗物。

### 2.5 `rng.js`（`RNGKit`）

- **确定性子流隔离**（最关键的工程实践）：
  ```js
  const shopRng   = new RNGKit.RNG(seed).fork(`shop::f${floor}::r${refresh}`);
  const battleRng = new RNGKit.RNG(seed).fork(`battle::f${floor}`);
  ```
  商店刷新次数变化**绝不影响**该层战斗的暴击、闪避或敌人技能随机序列，保证问题可单场复现、单局字节级确定。

### 2.6 `events.js`（`EventKit`）

- `EventBus({ maxLog })`：支持精确事件订阅、`*` 通配符监听与可配置环形日志，作为核心层向表现层/音效层/日志面板推送信息的唯一通道。
- `StateMachine(initial, transitions)`：显式白名单状态迁移表，拒绝任何非法阶段跳转并返回 `{ ok: false, reason }`。

### 2.7 `damage.js`（`DamageKit`）

- `StatusHolder`：通用状态层数容器（`add / set / remove / get / canAfford / consume / snapshot / restore`）。
- `STATUS_META`：30 种标准状态元数据（中文名、正/负面 `polarity`、颜色、DOT/HOT 标记），供净化、庇护拦截与 UI 渲染共享。
- `DamagePipeline(multipliers).compute(base, opts)`：
  - 加法归 `flatBonus`，乘区归 `multipliers` + `extraMultiplier` + `weakMultiplier(0.7)` + `vulnerable(1.25)` + `resistancePercent`；
  - 使用 `?? 1` 正确支持 **0 倍率免疫**（不会把 `0` 误判成 `1`）；
  - 使用 `+ 1e-9` 修复 IEEE-754 浮点连乘误差（如 `1.2 * 1.5 = 1.7999999999999998` 导致 `37.5 → 37`）；
  - 物理伤害扣护甲、魔法/真实伤害无视护甲，支持可选 `damageCap`。

### 2.8 `effect_registry.js`（`EffectRegistryKit`）

- `BagEffectRegistry`：注册式包裹被动处理器（`onEdgeSpeed / modifyTriggerCost / modifyTriggerStats / onManaConsumed / onItemTrigger / onCorner / isVoid`）。
- `TriggerEffectRegistry`：统一解析 `triggerTypeEffects[circle|diamond|self]` / 扁平 `trigger`，前置条件校验（`maxTriggerCount`、`minPlayerStatusStacksToTrigger`），并通过回调 `ctx` 执行全部副作用（含原版已损生命比例乘算 `damageScaleWithLostHp`）。
- **`auditItemCoverage(itemsById, { deep: true })`（防白板核心防线）**：
  - 不仅检查 `bagEffect` 与 `triggerTypeEffects`，还深度扫描 **`relicEffects`、`buffs`、`onLoopComplete`、`onArmorBlock`、`battlePeriodicEffects`、`consumableEffects`、`counterConfig`** 共 **9 大类字段**；
  - 输出每类未支持字段清单，使"活跃物品池 100% 真执行、零白板"可被自动化测试强制锁死。

### 2.9 `save.js`（`SaveKit`）

- `SaveCodec(adapter)`：`pack(obj)` 输出 `{ version, payload(gzip+base64), sha256 }`，`unpack(pkt)` 先校验 SHA-256 哈希再解压反序列化，任意 1 字符篡改即拒绝恢复。
- 内置 `sha256Pure()` 纯 JS 实现：在浏览器 `file://` 非安全上下文（无 `crypto.subtle`）下自动无缝降级，且输出与 Node `crypto` 字节级一致。

---

## 三、三套实战工程消费矩阵

| 通用模块 | `vertical_slice/`（3层切片） | `mvp_prototype/`（双手搜打撤） | `original_restore/`（1~10层原版还原） |
|---|:---:|:---:|:---:|
| `shape.js` | ✅ 16 物品字符画 | 同构移植 | ✅ 201 原版物品 + 遗物形状 |
| `grid.js` | ✅ 双层 + 球道 | 单层 6×6 | ✅ 10×8 双层 + 5×3 `Occupancy` + 撤销栈 + 空洞包裹 |
| `track_runner.js` | ✅ 连续球道 | —（改双手三阶段） | ✅ 球道 + 遗物动态 `minLoopTime` + 完圈加速 |
| `craft.js` | ✅ 5 配方事务 | 同构跨仓合成 | ✅ 67 闭环原版配方 + 5 容器事务 + 遗物互斥组 |
| `rng.js` | ✅ 同种子复现 | 同构 Mulberry32 | ✅ 商店/战斗/事件/免费刷新多域 `fork` 隔离 |
| `events.js` | ✅ 总线 + 状态机 | 同构 EventBus | ✅ 阶段/战斗双状态机 + 飘字/音效/日志解耦 |
| `damage.js` | ✅ 伤害管线 | — | ✅ 30 状态元数据 + 原版 0.7 虚弱 + 护甲/抗性 |
| `effect_registry.js` | —（早期切片） | — | ✅ 包裹/触发注册 + 9 类深审计 201/201 零白板 |
| `save.js` | ✅ SHA-256 存档 | — | ✅ 含 5×3 遗物坐标的无损导入导出 |

---

## 四、跨引擎移植对照速查

| 本框架模块 | Phaser 4 (TS) | Godot 4 (GDScript) | Unity (C#) |
|---|---|---|---|
| `shape.js` | 直接 `import`（加 `.d.ts`） | `Array[String]` + `Vector2i(-y, x)` | `struct Cell(int X, int Y)` + ScriptableObject |
| `grid.js` | 直接 `import`（零 Phaser 依赖） | `Dictionary[Vector2i, String]` + 并查集类 | `Dictionary<(int,int), string>` |
| `track_runner.js` | 在 `Scene.update(time, dt)` 驱动 | `_physics_process(delta)` 驱动 | `FixedUpdate()` 驱动 |
| `craft.js` | 直接 `import` | 事务快照 `containers.duplicate(true)` | `Clone()` 快照 + LINQ 优先级扣料 |
| `rng.js` | 直接 `import` | `RandomNumberGenerator`（按域存 `seed`） | 自写 `uint` Mulberry32 结构体 |
| `events.js` | 直接 `import` 或桥接 `Phaser.Events` | 原生 `signal` + `enum State` | `event Action<T>` / MessagePipe |
| `damage.js` | 直接 `import` | 纯静态类 `DamagePipeline.compute()` | 纯 `readonly struct` 管线 |
| `effect_registry.js` | 直接 `import` + JSON Schema 校验 | `Dictionary[String, Callable]` 注册表 | `Dictionary<string, IEffectHandler>` |
| `save.js` | 直接 `import` | `Marshalls` + `PackedByteArray.compress()` + `HashingContext.HASH_SHA256` | `GZipStream` + `SHA256.HashData` |
