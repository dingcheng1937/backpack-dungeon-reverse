# 《背包地牢》原版核心还原（`original_restore/`）

> 严格基于仓库通用框架 `portable_kit/lib/`（9 个零耦合模块）与原版真实数据表构建的可交互核心还原工程，聚焦 **1~10 层完整首章闭环** 与 **原版贴图直观比对**。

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

3. **运行无头自动化门禁（12 大项 + 20 种子 10 层平衡对照）**：
   ```bash
   npm run test:restore
   # 或全仓总门禁（105 项）
   npm test
   ```

## 二、已还原的原版核心边界

- **双层拼装背包**：`10×8` 画布、角色初始 `8~9` 格包裹（冒险家 `starter_bag` 9 格 / 刺客 `hidden_weapon_case + fanny_pack` 8 格）、旋转与 5 级球位平滑跟随、非空包裹拦截、空洞包裹排除球道、整理撤销/重做、`12×4` 不参战储物格、`5×3` 遗物栏、`temporaryItems` 未整理禁止开战、5 容器发现式合成事务与取消回滚。
- **球道多敌实时战斗**：沿外轮廓连续跑球撞击 `◉/◆` 触发孔、7 大品类（包裹/武器/防具/饰品/媒介/遗物/消耗品）真实协同（含 `bagEffect`、`battleStartStatuses`、`onLoopComplete`、`onArmorBlock`、`onPlayerHit`、媒介连锁、`consumableEffects`）、1~3 名真实原版怪物（含死亡分裂/再生/抗性/爆毒词条与技能）、`0.5x~3x` 倍速与暂停、单场物品伤害/护甲/治疗拆解总览。
- **1~10 层单局闭环**：`选角色 → 商店（5常规+3消耗、锁商品跨层保留、跳过+30%金、下场敌情预览）→ 多敌战斗 → 战利品领取/回收 → 休整三选一 → 代表事件（神秘宝箱/锻造台/恶魔祭坛/无名行商）→ 第 5 层精英 / 第 10 层 Boss`，支持同种子复现与 SHA-256 防篡改存档导入/导出。
