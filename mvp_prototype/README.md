# 2D 背包网格 + 物品合成 + 半自动对位战斗（Roguelite MVP 原型）

> 零外部依赖、双击即开、数据与逻辑严格分离的可交互玩法原型。  
> 严格排除剧情、节点地图、迷雾系统与长篇文案，聚焦**网格整理 → 拼装合成 → 2D 半自动对位战斗 → 单局结算循环**闭环，并预留面向《潜渊暗界》的轻量扩展钩子。

---

## 一、快速启动与验收

1. **直接运行（推荐，零依赖零构建）**：双击打开 [`index.html`](index.html) 即可在现代浏览器中游玩（支持 `file://` 直接运行）。
2. **本地静态服务器运行（可选）**：
   ```bash
   npx http-server mvp_prototype -p 8088
   # 浏览器访问 http://127.0.0.1:8088
   ```
3. **运行无头自动化自测（Node.js）**：
   ```bash
   node mvp_prototype/tests/mvp_selftest.js
   # 或在仓库根目录运行全仓测试门禁：
   npm test
   ```

---

## 二、核心文件与模块结构

```text
mvp_prototype/
├── index.html                 # 单入口页面（按 data → core → ui 顺序加载）
├── styles.css                 # 高对比战术布局样式
├── data/                      # 【纯数据配置层】零逻辑，可直接替换为独立 JSON
│   ├── config.js              # 背包尺寸(6×5)、玩家基础属性、空手兜底、状态倍率、战利品权重与调试预设
│   ├── items.js               # 20 种四类物品：零件/材料、武器防身物(耐久+次数)、消耗品、邻接联动件
│   ├── recipes.js             # 8 条拼装合成配方（零件/图纸 → 继承耐久与次数的武器/消耗品）
│   ├── skills.js              # 3 个主动技能配置（冷却、能量、打断/破防/护盾/超载代价）
│   └── enemies.js             # 5 种敌方单位模板（含蓄力重击）与 4 组单/多敌波次
├── core/                      # 【无头核心逻辑层】零 DOM/Canvas，浏览器与 Node 共用
│   ├── rng.js                 # Mulberry32 确定性种子随机（支持 fork 子流隔离）
│   ├── events.js              # EventBus 事件总线（内核只发事件，不直接碰 UI）
│   ├── rules_hooks.js         # 面向《潜渊暗界》的 6 个轻量规则钩子默认实现
│   ├── shape.js               # 多格异形（1×2/1×3/2×2/L型/T型）解析与 90° 旋转
│   ├── backpack.js            # 网格占位/冲突检测、自动寻位、邻接联动、耐久/次数损耗与修补
│   ├── crafting.js            # 跨容器（暂存区优先→背包）查料扣料与满包回退暂存区
│   ├── combat.js              # 2D 对位战斗：自动普攻、损坏切兜底、手动选敌/释技能/用消耗品、伤害拆解
│   └── run_loop.js            # 单局状态机（PREP ↔ BATTLE → REWARD / DEFEAT）、战前快照与调试工具
├── ui/                        # 【轻量表现层】订阅事件 + 渲染，零数值公式
│   ├── backpack_canvas.js     # 背包 Canvas：拖拽/旋转/红绿幽灵预览/紫色邻接连线/战中点用消耗品
│   ├── battle_canvas.js       # 2D 战场 Canvas：左右对位站阵、点击选敌、蓄力警示、受击/飘字动效
│   └── app.js                 # 主控胶水：技能栏、暂存区、配方栏、数值验证日志、调试抽屉与结算弹窗
└── tests/
    └── mvp_selftest.js        # 7 大类无头自动化回归（网格/联动/合成/损坏兜底/手动决策/循环/确定性）
```

---

## 三、背包、合成、战斗与单局循环如何串联

```text
[PREP 整备阶段]
  ├─ 拖拽/旋转整理 BackpackGrid（实时通过 RuleHooks.evaluateAdjacencySynergy 计算 4 邻接加成）
  ├─ Crafting 联合检索 stash + backpack 原料 → 合成新武器/消耗品（自动继承耐久与次数，满包落暂存区）
  └─ 点击「进入战斗」→ GameController 保存战前快照（供调试重置），实例化 CombatSession

[BATTLE 2D 对位战斗]
  ├─ 固定步长 step(dt) 驱动：玩家按主武器攻速自动普攻当前锁定目标 → 伤害公式拆解 → 扣耐久与次数
  │    └─ 耐久/次数归零 → 标 broken 自动切备用武器 → 全耗尽切 config.fallbackAttack 空手兜底
  ├─ 玩家手动干预（三条独立决策通道）：
  │    1) 点击右侧敌人 / 按 1-3 切换 selectedTargetUid
  │    2) 点击或按 Q/W/E 释放主动技能（打断敌方蓄力 / 护盾减伤 / 代价超载）
  │    3) 点击背包网格或快捷栏消耗品立即生效并扣减次数
  └─ EventBus 将 damage / weapon_wear / enemy_interrupted 等事件推送给双 Canvas 动效与数值验证日志

[REWARD / DEFEAT 结算闭环]
  ├─ 胜利：战间回复 + 掉落战利品 → 收入背包/暂存区 → wave + 1 回到 PREP
  └─ 战败：调用 RuleHooks.resolveRunEndCarryOver 按 carryPolicy 清零常规物品、保留白名单物品 → 重开循环并保留跨局统计
```

---

## 四、后续演进到《潜渊暗界》最应该替换哪几个模块

本原型已把“数值配置”“扩展规则钩子”“无头核心”拆开，若要将其改造成《潜渊暗界》（从“刷数值”转向“三类生存物资、感知/理智压制、规则破局、回溯清零”），**无需重写 UI 渲染与基础网格/战斗框架**，只需聚焦替换以下 4 处：

1. **物品与配置表（`data/items.js`、`data/config.js`、`data/enemies.js`）**
   - 在 `items.js` 中利用已预留的 `tags` 字段标定三类生存物资（如 `supply_light / supply_food / supply_med`）与禁忌物品，并用 `carryPolicy` 区分“回溯清零 / 记忆保留 / 仅安全撤离带出”。
   - 在 `enemies.js` 中用已预留的 `weaknessTags` 与新增 `ruleCondition` 字段定义怪物的“规则破局条件”（例如：必须先驱散遮蔽/处于破防/照明高于阈值才能造成有效伤害）。
   - 在 `config.js` 中打开 `player.perception.enabled: true` 并配置理智/感知阈值表。
2. **核心规则钩子（`core/rules_hooks.js` —— 最高优先级替换点）**
   - `onBeforeDamage(ctx)`：把纯数值增伤替换为**规则破局判定**（未满足目标规则条件时免疫或大幅减伤，满足条件时触发处决/破局）。
   - `onAfterActionCost(ctx)`：把技能与道具的代价接入**理智、照明或噪声值扣减**。
   - `onTickEnvironment(battle, dt)` + `getSelectableTargets(battle)`：实现**感知/理智压制**——随时间或黑暗度降低感知，低感知时遮蔽部分敌方意图或限制可锁定目标。
   - `evaluateAdjacencySynergy(backpack, itemsById)`：把正向属性贴片扩展为**污染传播 / 锚点稳定 / 生存物资互斥或共振**。
   - `resolveRunEndCarryOver(runState, outcome)`：替换为完整的**回溯清零与带出结算规则**。
3. **局外/撤离状态流（`core/run_loop.js`）**
   - 在 `PREP` 与 `REWARD` 之间接入物资消耗（每轮消耗照明/补给）及“主动撤离带出 (`extract`)”分支，复用已有的 `resolveRunEndCarryOver` 接口即可。
4. **表现层感知反馈（`ui/battle_canvas.js`、`ui/app.js`）**
   - 读取 `battle.player.sanity` 在顶栏与战场 Canvas 叠加感知压制提示、隐藏未侦测目标的意图徽章即可，原有双 Canvas 交互与拖拽逻辑可原样保留。
