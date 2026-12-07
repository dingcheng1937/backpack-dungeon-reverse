# 个人游戏开发五步工作流（由 `vertical_slice/` 实战验证）

> 本文把本次“用 `portable_kit/lib/` 8 个模块复刻《背包地牢》3 层切片”的完整过程，沉淀为一套**可直接搬到你下一个游戏项目**的研发与验收流水线。

---

## 一、核心分层原则（为什么这样拆）

```
[1. 纯数据表 data/]      ← 策划改形状、配方、怪物、权重，零代码改动
        │
        ▼
[2. 通用算法层 portable_kit/lib/]  ← 跨项目复用的 8 个零耦合模块
        │
        ▼
[3. 无头业务内核 core/]   ← 零 DOM/Canvas，浏览器和 Node 完全共用一份代码
        │  (只发 EventBus 事件)
        ▼
[4. 表现层 ui/ + index.html] ← 随时可换成 Phaser / Vue / Godot，不改内核
        │
        ▼
[5. Headless 门禁 + 浏览器实测] ← 自动化回归 + 批量胜率门禁 + 实机游玩验收
```

**反哺纪律**：切片开发中如果发现通用模块缺少 API 或存在边界 Bug，**回源改 `reusable/lib/` → 补回归单测 → 重跑 `node make_portable.js`**，绝不在业务层写绕过补丁。

---

## 二、五步可执行检查清单

### Step 1：契约与最小闭环（Data First）
- [ ] 先画清 **3 层最小可玩闭环**（如：战前摆放/合成 → 实时战斗 → 商店/存档），砍掉美术堆料和非核心外围系统。
- [ ] 在 `data/` 中把物品、配方、怪物、权重写成纯数据对象，**禁止在引擎代码里硬编码具体物品 ID**。
- [ ] 字符画形状、触发孔、Buff 点均走统一解析规范（`0上/1右/2下/3左`）。

### Step 2：无头内核拼装（Headless Core）
- [ ] 直接引用 `portable_kit/lib/`，做到核心逻辑 **100% 可在 Node 中运行**（不访问 `window`/`document`/`requestAnimationFrame`）。
- [ ] 所有随机数必须走 `RNGKit.RNG.fork(domain)` 分流（商店子流与战斗子流隔离，避免刷新商店改变暴击序列）。
- [ ] 任何破坏性操作（如拖拽合成）必须走事务快照（`CraftTransaction.begin / commit / rollback`）。
- [ ] 状态流转一律显式走 `EventKit.StateMachine`，所有输出走 `EventKit.EventBus`。

### Step 3：事件驱动表现层（Thin UI）
- [ ] 渲染器只读快照 + 订阅 `EventBus` 生成飘字/闪光/日志，**零战斗公式、零占位算法**。
- [ ] 先保证核心操作手感清晰（合法/冲突幽灵预览、一键旋转、报错 Toast 明确提示原因如“背包非空”）。
- [ ] 浏览器 `file://` 双击即开优先，降低日常试玩与分享成本。

### Step 4：Headless 自动化门禁（`npm test`）
在打开浏览器前，先过 4 条机器门禁（见 [headless_gate.js](file:///d:/Projects/GameDev/backpack-dungeon-reverse/vertical_slice/tests/headless_gate.js)）：
- [ ] **模块消费审计**：确认通用模块按预期被真实调用。
- [ ] **核心事务与边界回归**：非空容器拦截、合成回滚、轨道跟随、互斥组屏蔽、存档篡改检测。
- [ ] **同种子确定性复现**：相同 seed 跑完整流程两遍，产出 JSON 字节级一致。
- [ ] **多局平衡门禁（Balance Gate）**：用 20+ 种子对比“白板装”与“构筑升级装”通关率，验证数值曲线与策略深度。

### Step 5：浏览器端到端实测 & 分批提交
- [ ] 真实浏览器跑通一局：核验 Console 零报错、UI 交互流畅、截图存档。
- [ ] 按主题分批 Git 提交（先通用库与单测 → 再数据与内核 → 再表现层与门禁），每批前跑通 `npm test`。

---

## 三、本次切片对 `portable_kit/lib/` 的真实检验结论

| 通用模块 | 在切片中的真实角色 | 验证结论 |
|---|---|---|
| `shape.js` | 解析 16 件物品字符画（含 L 型、双触发孔、`☆▣☆` 负偏移 Buff 点） | 零修改直接可用 |
| `grid.js` | 分层占位、并查集球道、`isBaseEmpty` 非空拦截、`resolveTrackPosition` 5 级跟边、`buildTriggerLookup` O(1) 触发路由 | 零修改直接可用 |
| `track_runner.js` | 驱动连续球道、疾风袋脚下加速、拐角事件、遗物逐圈加速、最短圈时限速 | 零修改直接可用 |
| `craft.js` | 发现式配方置顶、5 容器优先扣料、非空背包拦截、拖拽事务回滚、遗物互斥并查集 | 零修改直接可用 |
| `rng.js` | 商店子流 + 战斗暴击子流 100% 同种子复现 | 零修改直接可用 |
| `events.js` | 阶段状态机 + 战斗状态机 + 表现层/日志解耦事件总线 | 零修改直接可用 |
| `damage.js` | 状态容器 + 伤害公式拆解 + `buildBuffPackages` 拓扑合成 | 零修改直接可用 |
| `save.js` | 本地 `localStorage` 与导入/导出加密存档码 + `file://` 纯 JS SHA-256 | 零修改直接可用 |
