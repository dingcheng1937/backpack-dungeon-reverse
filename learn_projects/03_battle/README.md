# 项目 3 · 战斗系统

> 从《背包地牢》逆向重建。**13 项核心逻辑验证通过**（含事件链、DOT、胜负判定）。

## 文件

| 文件 | 作用 |
|---|---|
| `core/battle.js` | 核心实现（~290 行，IIFE 导出 `BattleCore`） |
| `demo/index.html` | 可交互 DEMO，双击即开 |
| `README.md` | 本文件 |

## 系统包含什么

1. **事件总线 `EventBus`** —— `on(type,fn)` / `emit(type,payload)`，带全局日志和序号。内核只发事件，UI 订阅。
2. **状态系统 `StatusHolder` + `STATUS_DEFS`** —— 力量/虚弱/中毒/燃烧/护甲/法力/冰冻；支持 `canAfford`+`consume`（资源当触发消耗）。
3. **伤害管线 `DamagePipeline`** —— 基础值 → 力量/虚弱 → 总乘区（飞升×挑战×遗物）→ 暴击 → 护甲抵挡。乘区在构造时就合并。
4. **`buildBuffPackages`** —— 从背包系统的 buff 接线表构建"每个物品的加成包"，复刻 worker 的 `calculateBattleTopology` 思路。
5. **`BattleEngine`** —— 状态机（idle/running/paused/victory/defeat）、`tick()` 推进、单步/自动、DOT 结算、敌人行动、胜负判定、连锁触发（带 `MAX_CHAIN_DEPTH=8` 防无限递归）。
6. **统计埋点** —— 总伤害/触发数/暴击/抵挡/帧数，可支撑成就与平衡分析。

## 关键设计（大白话）

- **结算与表现分离**：内核 `emit("trigger", {...})`，日志、飘字、音效各自订阅，互不干扰。加新表现不用动战斗逻辑。
- **乘区开战合并**：飞升 1.2 × 挑战 1.5 × 遗物 1.0 = 1.8，构造管线时算好，战斗中不再查表——快且不易错。
- **状态当通用资源**：触发消耗写 `cost:{mana:1}`，不够就触发失败。不只法力，任何状态都能当成本。
- **连锁有深度上限**：武器触发可以触发另一个武器，但必须限深，否则互相触发会死循环——这是真实游戏里 `MAX_CHAINED_TRIGGER_DEPTH` 的复原。
- **DOT 在回合开始结算**：中毒/燃烧扣血后层数 -1，符合常见 roguelike 规则。

## DEMO 怎么玩

1. 调"飞升/挑战/遗物"倍率，看总乘区实时变。
2. 点"单步"逐帧看：帧 2 铁剑触发（耗1法力）、帧 3 火把触发、帧 5 敌人反击。
3. 给玩家 +法力，否则铁剑会因资源不足触发失败——看日志里的 `trigger:fail`。
4. 给玩家 +护甲3，看伤害被抵挡的数字。
5. 给敌人 +中毒3，看每帧开头的 DOT 伤害。
6. 点"自动"连续打完，看 `battle:end` 事件和统计。

## 验证结果（13/13 通过）

```
PASS 事件总线 / 状态不越界 / 资源不足拒绝 / 消耗归零
PASS 乘区合并1.8 / 伤害(10+5)*1.8-3=24
PASS buff包力量2 / buff包暴伤50
PASS 胜利判定 / trigger事件 / battle:end事件 / 有伤害
PASS 中毒DOT生效
事件类型: battle:start, trigger, enemy:attack, battle:end
```

> 开发中自测抓到并修复一个真 bug：`DamagePipeline.compute` 期望 `StatusHolder`，但 `_fireTrigger` 传了 `Unit`；已改为传 `unit.statuses`。

## 对应真实源码

| 本实现 | 真实源码锚点 |
|---|---|
| `EventBus` / 事件解耦 | `reverse_fmt/index-BMaoztIh.js`（BattleEvent 体系） |
| `DamagePipeline` 乘区合并 | 同上 `:73140` startBattle 的 enemyHpMultiplier |
| `buildBuffPackages` | `reverse_fmt/battleCalculation.worker-knWeuLZo.js:20` |
| `StatusHolder.consume` | `reverse_fmt/index-BMaoztIh.js:66494` 起（canAfford/consumePlayerStatusCosts） |
| `BattleEngine` 状态机/连锁 | 同上 `:70729` BattleManager、`:71818` enterChainedTrigger |
| `MAX_CHAIN_DEPTH` | 同上 `MAX_CHAINED_TRIGGER_DEPTH` 常量 |
