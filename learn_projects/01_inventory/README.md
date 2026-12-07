# 项目 1 · 背包系统

> 从《背包地牢》逆向重建的完整背包实现。**核心逻辑 15 项自测通过**。

## 文件

| 文件 | 作用 |
|---|---|
| `core/inventory.js` | 核心实现（~260 行，IIFE 导出 `InvCore`） |
| `demo/index.html` | 可交互 DEMO，双击即开 |
| `README.md` | 本文件 |

## 系统包含什么

1. **数据驱动物品表** `ItemDefs` —— 每个物品用字符画 `pattern` 定义形状（`▣◉◆☆◇○`），改数据不改代码。
2. **形状解析** `parsePattern` —— 字符画 → 占位格 + 触发点 + buff 点；触发点吸附到相邻格子的边（0上1右2下3左）。
3. **旋转几何** `getGeometry` —— 旋转后用 `side=(side+rotation)%4` 更新触发边，并重新归一化到左上角；带缓存。
4. **网格与放置** `Grid` + `Inventory.canPlace` —— 越界检查、未解锁格检查、重叠检查（带 `ignoreUid` 支持移动自己）。
5. **增删移旋转** `add/remove/move/rotate` —— 都走合法性检查，失败返回 `{ok:false, reason}`。
6. **并查集连通** `connectedGroups` —— 上下左右相邻的背包合并成一组。
7. **轮廓/球道** `contourOfGroup` —— 边界跟踪（右手法则），`maxSteps=300` 防死循环。
8. **buff 拓扑** `buffTopology` —— 算出"谁的 buff 点盖在谁身上"的接线表。
9. **存档序列化** `serialize/deserialize` —— 复刻真实存档的 `bags`/`items` 分离结构。

## 关键设计（大白话）

- **形状用字符画**：策划画几行 `▣◉◆` 就定义了物品，不用手写坐标数组。
- **触发点吸附到边**：因为球是贴着格子边缘跑的，触发点必须落在边上才碰得到。
- **摆放 = 配装**：物品放哪个格子、朝哪个方向，决定了它给谁加 buff、球撞它几次。
- **连通组 → 球道**：背包拼成岛，岛的外缘就是球的跑道。分开放是两条道，连起来变一条大道。

## DEMO 怎么玩

1. 左侧选物品（背包/武器/护符），网格上**左键**放下。
2. **右键**删除已放物品；点选已放物品后按 `R` 或"旋转"按钮旋转。
3. 把两个背包**挪到相邻**，看绿色球道从两条合并成一条。
4. 放"共鸣护符"（带 `☆◇○` buff 点）压在别的物品上，看右侧"buff接线数"变化。
5. 点"导出存档"→"读回存档"，验证序列化往返。

## 自测结果（15/15 通过）

```
PASS 铁剑占位3格 / 触发点1个 / 触发吸附(0,0)上边
PASS 旋转后3格 / 旋转后横3格 / 旋转side=1
PASS 放背包成功 / 重叠被拒 / 越界被拒
PASS 相邻=1组 / 1条球道 / 球道有边(18)
PASS 挪开后2组 / 挪开后2条球道
PASS 存档往返一致
```

复现：`node -e 'global.window=global;require("./core/inventory.js"); ...'`

## 对应真实源码

| 本实现 | 真实源码锚点 |
|---|---|
| `parsePattern` | `reverse_fmt/containerResize-D1RrDUGu.js:100528` |
| `getGeometry`（旋转） | 同上 `:100668` |
| `canPlace` | 同上 `:100897` 起（buildOccupiedCellSet 等） |
| `connectedGroups` | `reverse_fmt/index-BMaoztIh.js:64633` |
| `contourOfGroup` | 同上 `:64731` |
| `buffTopology` | `reverse_fmt/battleCalculation.worker-knWeuLZo.js:20` |
| `serialize` | `SavesDir/gameSave_saveData.json` 的 bags/items 字段 |
