# 《背包地牢》原版核心还原（`original_restore/`）

> 严格基于仓库通用框架 `portable_kit/lib/`（9 个零耦合模块）与原版真实数据表构建的可交互核心还原工程，聚焦 **冒险家单角色 · 1~10 层完整无白板首章闭环** 与 **原版贴图直观比对**。

## 一、快速启动

1. **按需提取原版素材（首次在本机运行，素材存于 gitignored 的 `assets_local/`）**：
   ```bash
   node extract_original_data.js
   node extract_original_assets.js
   ```
   > 若跳过素材提取，界面会自动降级为色块与名称占位，核心玩法完全不受影响。

2. **打开试玩**：
   - 双击 [`original_restore/index.html`](index.html) 即可运行（支持 `file://`）；
   - 或启动本地静态服务：
     ```bash
     python -m http.server 8092 --bind 127.0.0.1
     # 访问 http://127.0.0.1:8092/original_restore/index.html
     ```

3. **运行无头自动化门禁（16 大项 + 20 种子 10 层平衡对照）**：
   ```bash
   npm run test:restore
   # 或全仓总门禁
   npm test
   ```

## 二、已还原的原版核心能力

- **单角色零白板物品池**：聚焦 **冒险家（`adventurer`）**，通过 9 类全字段深度覆盖审计筛选出 **201 件 100% 真实生效**的原版物品（覆盖全部 7 大品类与闭环配方），无空壳遗物/饰品/消耗品。
- **双层拼装背包 + `5×3` 遗物空间网格**：`10×8` 画布、初始 9 格 `starter_bag` 紧约束、真实按住拖拽与点击双模式、旋转与 5 级球位跟随、非空包裹拦截、空洞包裹排除球道、整理撤销/重做、`12×4` 储物格、**`5×3` 真实空间碰撞遗物栏**、`temporaryItems` 未整理禁开战、5 容器发现式合成事务与取消回滚。
- **完整实时球道战斗引擎**：
  - 沿外轮廓连续跑球撞击 `◉/◆` 触发孔 + `☆◇○` Buff 接线拓扑（含触发链、减耗、吸血、计数加成）；
  - 全量 21 种首章 `relicEffects` + `onLoopComplete` / `onArmorBlock` / `battlePeriodicEffects` / `counterConfig` / `selfBuffsFromAdjacent`；
  - 原版状态时序衰减引擎（`strength` 攻击减 1、`regeneration` 1s、`poison`/`burn` 2s、`frenzy`/`frost`/`vitality`/`corrosion` 2s、`ethereal`/`invincible` 1s、`shelter` 挡负面）；
  - 物品级状态管理（`sealed` 封印、`corroded` 腐蚀 30% 失手）与战中消耗品快捷服用（耐力药水、苔药、血瓶）；
  - 首章全部 15 种敌人词条 + 9 种敌人技能效果 + 随机预选下一技能 `nextSkill` 意图预告；
  - 触发脉冲高亮、战斗飘字、异常与计数角标、零依赖 WebAudio 合成音效。
- **1~10 层完整单局闭环**：`冒险家出征（种子可选）→ 商店（5常规+3消耗、锁商品跨层保留、免费刷新遗物、跳过+30%金、下场敌情预览）→ 多敌战斗（含战中用药与倍速/暂停）→ 战利品领取/回收 → 休整三选一 → 代表事件 → 第 5 层精英 / 第 10 层多段分裂 Boss 史莱姆王 → 完整逐层战报复盘`，支持同种子复现与 SHA-256 防篡改存档导入/导出。
