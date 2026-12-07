# 背包地牢逆向工程与学习项目

> 从 `D:\Games\bbdl_112867\背包地牢`（Electron + Vue3 + Phaser3，v2.4.2）逆向提炼的
> 算法分析、可复用代码库、教学 DEMO 与三套独立实现。
>
> **目标不是复刻游戏，而是学它的实现思路，把通用部分拿到自己的项目里用。**

---

## 快速导航：我该从哪开始？

| 你想做什么 | 去哪里 |
|---|---|
| **先看这游戏到底怎么实现的** | [`reverse_docs/00_逆向总览与学习路线.md`](reverse_docs/00_逆向总览与学习路线.md) |
| **玩可交互 DEMO 快速理解** | [`reverse_docs/demos/index.html`](reverse_docs/demos/index.html)（5 个，双击即开） |
| **拿代码到自己的项目用** | [`portable_kit/`](portable_kit/) ← 拷走整个文件夹即可（8 个零耦合模块） |
| **看提炼出的 9 个模块 + 移植指南** | [`reusable/README.md`](reusable/README.md) |
| **玩 3 层完整可玩切片（验证 8 模块 + 工作流）** | [`vertical_slice/index.html`](vertical_slice/index.html)（双击即开）& [`vertical_slice/WORKFLOW.md`](vertical_slice/WORKFLOW.md) |
| **跑全部自动化自测与切片平衡门禁** | `npm test`（覆盖 `reusable` + `portable_kit` + `learn_projects` + `vertical_slice`） |
| **看三个完整系统实现（背包/合成/战斗）** | [`learn_projects/README.md`](learn_projects/README.md) |

---

## 目录结构说明

```
backpack-dungeon-reverse/
├── README.md                  ← 本文件，项目导航中枢
│
├── reverse_docs/              ← 【逆向分析文档】8 份 + 5 个学习 DEMO
│   ├── 00_逆向总览与学习路线.md
│   ├── 01_物品数据与形状系统.md
│   ├── 02_网格布局与球道生成.md
│   ├── 03_战斗循环与触发结算.md
│   ├── 04_存档与元进度.md
│   ├── 05_设计pattern与可复用点.md
│   ├── 06_物品合成与拖拽事务系统.md
│   ├── 07_球道运动与触发执行流水线.md
│   └── demos/index.html       ← 5 个交互式学习 DEMO 的入口
│
├── learn_projects/            ← 【三套完整独立实现】纯 JS 零依赖 + 联动自测
│   ├── 01_inventory/          ← 背包：分层占位/形状/旋转/并查集/球道/存档
│   ├── 02_crafting/           ← 合成：配方表/解锁/批量/无快照安全撤销/依赖树
│   ├── 03_battle/             ← 战斗：事件总线/状态机/伤害管线/体力/确定性RNG
│   ├── selftest.js            ← 三系统单测 + 端到端联动自测
│   └── README.md
│
├── reusable/                  ← 【可复用代码库】8 个纯净通用模块 + 1 个数据适配层
│   ├── lib/                   ← shape / grid / track_runner / craft / rng / events / damage / save / data
│   ├── case_data/             ← 真实案例数据：536 条物品定义 + 真实存档快照（.json & .js 同步）
│   ├── demos/index.html       ← 5 个"真实数据驱动"的 DEMO（含合成事务 DEMO）
│   ├── selftest.js            ← 全链路与回归自测
│   └── README.md              ← 每个模块的 API + 来源行号 + GDScript 移植对照
│
├── portable_kit/              ← 【便携包】拷到任何项目就能用的 8 个 js
│   ├── lib/                   ← 8 个核心模块（不含案例适配层）
│   ├── quickstart.html/js     ← 换数据也能跑的 8 模块自检（支持 file://）
│   └── README.md              ← 三步接入说明
│
├── vertical_slice/            ← 【3 层可玩切片】直接消费 portable_kit 全部 8 模块
│   ├── index.html             ← 双击即开完整可玩切片（摆放/合成/实时战斗/商店/存档）
│   ├── data/slice_data.js     ← 纯数据配置表（16 物品 / 5 配方 / 3 层敌人）
│   ├── core/                  ← 零 DOM 无头内核（run_state / battle_session / shop）
│   ├── ui/renderer.js         ← 事件驱动 Canvas 表现层
│   ├── tests/headless_gate.js ← Headless 确定性复现 + 20 种子平衡门禁
│   └── WORKFLOW.md            ← 沉淀的个人五步开发工作流检查清单
│
├── reverse_fmt/               ← 【逆向中间产物】格式化后的 JS（可读）
├── reverse_src/               ← 【逆向中间产物】从 asar 提取的原始 JS
├── asar_tool.js               ← 自写的 asar 解包/读取工具
├── asar_tree.json             ← asar 文件树（3.7MB）
├── extract_real_data.js       ← 从 reverse_fmt 抽取真实物品表与存档快照（同步输出 .json/.js）
├── make_portable.js           ← 一键重新生成 portable_kit/
├── package.json               ← 统一测试与生成脚本入口（零新增依赖）
├── .gitignore                 ← 忽略大体积逆向中间产物与 node_modules
├── saveData_decoded.json      ← 解开后的真实存档（背包地牢，30KB）
└── .workbuddy/memory/         ← 项目工作日志
```

---

## 核心结论（给没时间读文档的人）

**这游戏怎么实现的**：本质是自动弹珠机。摆背包 → 背包连成岛 → 岛的外缘变环形跑道 → 球自动跑圈 → 撞到武器上的"触发孔"放技能。战斗全自动，玩家的决策全在战前摆放上——**摆放本身就是配装**。

**四个关键机制**（都有真实代码行号，见 `reverse_docs/`）：

1. **物品是"字符画贴纸"**：`▣`占格、`◉/◆`触发、`☆◇○` buff 点。策划改几行字符就能改武器形状。
2. **球道是算出来的**：并查集把相邻背包连成组，边界跟踪法求外轮廓。挪背包后球按 uid 认回原轨道，不乱跳。
3. **分层占位**：背包是底层画布（定球道），武器嵌在格子上层（定触发）——共享坐标却不冲突。这是最值得抄的设计。
4. **存档两层**：局内（背包/钱，死了清空）+ 元进度（灵魂/图鉴，永久）。gzip+base64+SHA256，存种子不存随机结果。

---

## 验证清单（在本路径重新跑过，全绿）

| 命令 | 结果 |
|---|---|
| `node reusable/selftest.js` | 22/22 PASS |
| `node portable_kit/quickstart.js` | 5/5 PASS |
| `node extract_real_data.js` | 536 条物品，相对路径正常 |
| `node make_portable.js` | 便携包重新生成成功 |

所有 DEMO 双击即开，无需 npm / 构建（HTML 用普通 `<script>` 标签）。

---

## 后续开发约定

1. **算法改动进 `reusable/lib/`**，这是唯一的通用代码源；改完跑 `node reusable/selftest.js`。
2. **便携包是产物不是源头**：通用模块改完，跑 `node make_portable.js` 重新生成 `portable_kit/`。
3. **案例数据可重抽**：`node extract_real_data.js` 从 `reverse_fmt/` 重新生成 `reusable/case_data/`。
4. **新 DEMO 顶部三块**：照现有 DEMO 的【学什么 / 怎么玩 / 代码在哪】折叠块格式。
5. **不碰游戏源文件**：`D:\Games\bbdl_112867\背包地牢\` 只读参考，一个字节都不改。
6. **保持目录结构**：DEMO 和工具脚本靠相对路径互相引用，不要随手搬动子目录，否则要同步改一堆 `../`。

---

## 仓库历史怎么读（6 批提交）

这个仓库按「东西是怎么造出来的」顺序分成 6 批，用 `git log --reverse --oneline` 可以从旧到新读：

| 顺序 | 提交内容 | 为什么单独成批 |
|---|---|---|
| 1 | 地基：忽略规则、本说明、工作日志 | 先定规矩，再放东西 |
| 2 | 拆包工具 + 从游戏里抠出的原始代码和存档 | 一切分析的原料，体积最大 |
| 3 | 逆向分析文档 + 5 个教学页面 | 把原料读懂后的结论 |
| 4 | 通用算法模块 + 536 条真实数据 + 自测 | 从结论里提炼能搬到别处的代码 |
| 5 | 便携包 | 第 4 批代码的一键生成成品，不是源头 |
| 6 | 背包 / 合成 / 战斗三套实现 | 学完以后自己动手的完整作品 |

划归说明：
- 根目录的 `save_decoded.json` 是别的游戏留下的存档，已写进忽略规则，不在版本历史里；本项目的存档是 `saveData_decoded.json`。
- `node_modules/` 只有 prettier，同样忽略。
- 改算法只改 `reusable/lib/`；便携包用 `node make_portable.js` 重新生成，不要直接手改。

---

## 迁移来源

从 `C:\Users\Administrator\WorkBuddy\2026-12-07-21-40-43` 原样复制而来（2026-12-07）。
原路径文件保留未删，当前会话的预览面板仍指向原路径。确认新路径一切正常后，原路径可自行决定是否清理。

游戏源文件（`D:\Games\bbdl_112867\背包地牢\`）从未修改。本项目已于 2026-12-07 建库并按 6 批提交，历史划分见上一节。
