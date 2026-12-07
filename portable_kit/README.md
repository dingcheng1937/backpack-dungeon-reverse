# 便携包 · 可复用代码（6 个模块）

这个文件夹是**自包含**的：复制整个 `portable_kit/` 到任何项目，改改数据就能用。
里面没有 npm 依赖、没有打包步骤、没有对《背包地牢》的任何引用。

## 三步接入

**① 复制**
把整个 `portable_kit/` 文件夹拷到你的项目里。
只需要 `lib/` 那 6 个 js；`quickstart.*` 是验证用的，看完可以删。

**② 验证（先跑起来再说）**
- 浏览器：双击 `quickstart.html` → 看到 4 行 PASS
- Node：`node quickstart.js` → 看到 4/4

**③ 接入你的项目**
浏览器（普通 script 标签，无需构建）：
```html
<script src="lib/shape.js"></script>   <!-- 全局 ShapeKit -->
<script src="lib/grid.js"></script>    <!-- 全局 GridKit -->
<script src="lib/rng.js"></script>     <!-- 全局 RNGKit -->
<script src="lib/events.js"></script>  <!-- 全局 EventKit -->
<script src="lib/damage.js"></script>  <!-- 全局 DamageKit -->
<script src="lib/save.js"></script>    <!-- 全局 SaveKit -->
<script>
  const g = ShapeKit.geometry("◉\n▣", 0, 0, 0);  // 用你自己的字符画
</script>
```
Node / ES Module：
```js
const ShapeKit = require("./lib/shape.js");   // 或 import（UMD 兼容）
```

## 各模块一句话

| 文件 | 全局名 | 干什么 |
|---|---|---|
| shape.js | ShapeKit | 字符画 → 格子/触发点 + 旋转 |
| grid.js | GridKit | 分层占位、并查集、外轮廓球道、buff 接线 |
| rng.js | RNGKit | 确定性随机（同种子同结果） |
| events.js | EventKit | 事件总线 + 状态机 |
| damage.js | DamageKit | 伤害管线（加法/乘区分开）+ buff 包 |
| save.js | SaveKit | gzip+base64 + SHA256 校验 |

## 换数据的方法

这些模块**不吃任何固定数据**——你传什么就处理什么。
- 形状：传你自己的字符画字符串给 `ShapeKit.geometry()`
- 网格：传你自己的 `{uid, cells:[{x,y}]}` 给 `GridKit`
- 随机：传你自己的种子字符串给 `new RNGKit.RNG()`
- buff：传你自己的 `{目标uid:{buffType:数量}}` 给 `buildBuffPackages`

## 两个坑别踩

1. **damage.js 里的 `+1e-9`** 是修浮点误差的（1.2×1.5=1.79999… 会让 37.5 变 37），别删。
2. **save.js 需要适配器**：浏览器用 `SaveKit.browserAdapter`，Node 用 `SaveKit.nodeAdapter(require("zlib"), require("crypto"))`。浏览器要 HTTPS 或 localhost（WebCrypto 限制）。

## Godot / GDScript 用户

JS 不能直接跑在 Godot 里。每个模块源码头部注释写了算法来源和移植要点，
完整对照表见上一级 `reusable/README.md` 第 3 节。最值得先搬的是 shape.js 和 grid.js（纯几何），
事件总线在 GDScript 里直接用 signal 更自然。
