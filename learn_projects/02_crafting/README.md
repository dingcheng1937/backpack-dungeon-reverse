# 项目 2 · 物品合成系统

> 从《背包地牢》逆向重建。**14 项核心逻辑验证通过**。

## 文件

| 文件 | 作用 |
|---|---|
| `core/crafting.js` | 核心实现（~230 行，IIFE 导出 `CraftCore`） |
| `demo/index.html` | 可交互 DEMO，双击即开 |
| `README.md` | 本文件 |

## 系统包含什么

1. **物品库 `ITEMS` + 稀有度 `RARITY`** —— 纯数据表，改数据即扩内容。
2. **配方表 `RECIPES`** —— `inputs: {material:count}` → `output: {id,count}`，可带 `unlock` 条件（成就/等级）。对标真实游戏的 `recipe: ["strength_emblem","iron_sword"]`。
3. **`Stock` 库存** —— `canAfford` / `consume` / `add`，原子操作（不够就整体失败）。
4. **`CraftingEngine` 引擎** —— `craft`（单次）、`craftMax`（批量最大）、`undo`（撤销栈）、`canCraft`（带缺料明细）。
5. **解锁条件** —— `isUnlocked` / `unlockReason`，成就未达成或等级不足时合成被拒并说明原因。
6. **依赖树 `resolveTree`** —— 递归展开"造这件终极装备需要哪些基础材料"，带循环检测。
7. **序列化** —— 库存/成就/等级可存档。

## 关键设计（大白话）

- **配方是数据不是代码**：引擎不认识"铁剑"或"大剑"，它只认 `inputs/output` 表。想加 100 个配方？加 100 行数据，引擎一行不改。
- **链式合成**：铁剑 + 力量徽章 → 大剑 → 大剑 + 血球 + 精华 → 亵渎圣剑。系统天然支持，因为产物也是别的配方的材料。
- **材料不足要给明细**：`canCraft` 返回 `missing: [{id, need, have}]`，UI 能直接标红缺哪个、缺多少——这比只说"材料不足"友好得多。
- **撤销靠快照**：合成前把库存 serialize 存进历史栈，撤销时直接恢复。简单可靠。

## DEMO 怎么玩

1. 改左侧材料数字（比如把铁矿改成 10），中间配方实时变绿。
2. 点"合成 1"或"批量合成"，看材料扣减、产物入库。
3. 点配方标题，右侧显示它的**完整依赖树**（需要哪些基础材料、各几层）。
4. 点"遗物收藏家"成就芯片 → "幸运之袋"解锁；等级调到 10 → "亵渎圣剑"解锁。
5. 点"撤销上次"回退操作；"导出存档"看序列化结果。

## 验证结果（14/14 通过）

```
PASS 合成铁剑 / 消耗2铁矿 / 得到铁剑
PASS 材料不足被拒 / 批量合成2把 / 链式合成大剑
PASS 等级不足被锁 / 成就初始锁定 / 达成成就后解锁
PASS 撤销后恢复 / 依赖树可展开 / 存档往返一致
PASS listRecipes返回7条
```

## 对应真实源码

| 本实现 | 真实源码锚点 |
|---|---|
| `RECIPES` 配方表 | `reverse_fmt/containerResize-D1RrDUGu.js:9215`（greatsword.recipe）、`:8815`（lucky_bag.recipe） |
| `unlock` 条件 | 同上 `:8818`（achievement/conditionKey） |
| 稀有度/描述绑定 | `BagItems` 的 `rarity`、`effectDescription` 占位符 |
| 商店刷新（相关） | `reverse_fmt/index-BMaoztIh.js:64535` refreshShop |
