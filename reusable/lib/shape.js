/* ============================================================
 * shape.js —— 字符画形状解析器（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   把一个用字符画出来的形状（▣◉◆☆◇○）解析成结构化的格子坐标，
 *   并支持旋转。任何"物品在网格上占哪几格、边界上哪几个点能触发"
 *   的需求都能用——背包物品、塔防占地、拼图块、建筑蓝图都行。
 *
 * 来源：背包地牢 reverse_fmt/containerResize-D1RrDUGu.js:100528 parseShapePattern、
 *       :100825 rotateCell、:100668 getRotatedGeometry
 * 提炼改动：去掉游戏专属的 WeakMap 缓存和 ItemDatabase 依赖，
 *           改成接受任意 pattern 字符串 / 几何对象；保留行内前导缩进，
 *           空图形旋转安全返回。
 *
 * side 顺时针约定（与原游戏 containerResize:100590 一致）：
 *   0=上边  1=右边  2=下边  3=左边
 *
 * 用法：
 *   const g = ShapeKit.parse("◉\\n▣\\n▣"); // 解析
 *   const r = ShapeKit.rotate(g, 1);        // 旋转 90°
 *   ShapeKit.abs(r, 3, 1);                  // 放到网格 (3,1) 的绝对坐标
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ShapeKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  // 一个字符 = 一类语义。想加新符号（比如陷阱 ▲）只改这张表即可。
  const GLYPHS = {
    "▣": "cell",        // 占位格
    "◉": "circle",      // 圆形触发点
    "◆": "diamond",     // 菱形触发点
    "☆": "star",        // buff 点：星
    "◇": "diamondBuff", // buff 点：菱
    "○": "circleBuff",  // buff 点：圆
  };

  // 触发点吸附方向：触发符本身不占格，要"贴"到相邻的真实格子上。
  // 下方有格子 → 触发点在格子上边(side=0)；左方有格子 → 右边(1)；上方 → 下边(2)；右方 → 左边(3)。
  const SNAP_DIRS = [
    { dx: 0, dy: 1, side: 0 },
    { dx: -1, dy: 0, side: 1 },
    { dx: 0, dy: -1, side: 2 },
    { dx: 1, dy: 0, side: 3 },
  ];

  function parse(pattern) {
    // 仅裁掉首尾纯空行与行尾空白；保留每行前导空格，避免 T/L 型缩进被左移破坏
    const rawLines = String(pattern || "")
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((l) => l.replace(/\s+$/, ""));
    let start = 0, end = rawLines.length - 1;
    while (start <= end && rawLines[start].trim() === "") start++;
    while (end >= start && rawLines[end].trim() === "") end--;
    const lines = start <= end ? rawLines.slice(start, end + 1) : [];

    const cells = [];
    const rawTriggers = [];
    const buffPoints = [];

    lines.forEach((line, y) => {
      const chars = Array.from(line);
      chars.forEach((ch, x) => {
        const kind = GLYPHS[ch];
        if (kind === "cell") cells.push({ x, y });
        else if (kind === "circle" || kind === "diamond") rawTriggers.push({ x, y, type: kind });
        else if (kind) buffPoints.push({ x, y, buffType: kind });
      });
    });

    if (cells.length === 0) {
      return { cells: [], triggers: [], buffPoints: [], width: 0, height: 0 };
    }

    // 归一化：把占位格左上角平移到 (0,0)，公共前导空格会自动消除而相对缩进完整保留
    const minX = Math.min(...cells.map((c) => c.x));
    const minY = Math.min(...cells.map((c) => c.y));
    const maxX = Math.max(...cells.map((c) => c.x));
    const maxY = Math.max(...cells.map((c) => c.y));
    const normCells = cells.map((c) => ({ x: c.x - minX, y: c.y - minY }));
    const normBuffs = buffPoints.map((b) => ({ x: b.x - minX, y: b.y - minY, buffType: b.buffType }));
    const cellSet = new Set(normCells.map((c) => `${c.x},${c.y}`));

    const triggers = [];
    for (const t of rawTriggers) {
      const tx = t.x - minX, ty = t.y - minY;
      for (const d of SNAP_DIRS) {
        const cx = tx + d.dx, cy = ty + d.dy;
        if (cellSet.has(`${cx},${cy}`)) {
          triggers.push({ x: cx, y: cy, side: d.side, type: t.type });
          break;
        }
      }
    }
    return {
      cells: normCells,
      triggers,
      buffPoints: normBuffs,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
    };
  }

  // 单点顺时针旋转 90° × rotation：(-y, x)。来自游戏 rotateCell:100825
  function rotateCell(cell, rotation) {
    let x = cell.x, y = cell.y;
    for (let i = 0; i < (((rotation % 4) + 4) % 4); i++) {
      const nx = -y; y = x; x = nx;
    }
    return { x, y };
  }

  // 整个几何体旋转，并把 side（触发点贴在格子哪条边）一起转
  function rotate(geom, rotation) {
    if (!geom || !geom.cells || geom.cells.length === 0) {
      return { cells: [], triggers: [], buffPoints: [], width: 0, height: 0 };
    }
    const r = ((rotation % 4) + 4) % 4;
    const cells = geom.cells.map((c) => rotateCell(c, r));
    const minX = Math.min(...cells.map((c) => c.x));
    const minY = Math.min(...cells.map((c) => c.y));
    const maxX = Math.max(...cells.map((c) => c.x));
    const maxY = Math.max(...cells.map((c) => c.y));
    const nc = cells.map((c) => ({ x: c.x - minX, y: c.y - minY }));
    return {
      cells: nc,
      triggers: (geom.triggers || []).map((t) => {
        const p = rotateCell(t, r);
        return {
          x: p.x - minX, y: p.y - minY,
          side: (t.side + r) % 4, // 关键：边号也要顺时针转，否则触发点会贴错面
          type: t.type,
        };
      }),
      buffPoints: (geom.buffPoints || []).map((b) => {
        const p = rotateCell(b, r);
        return { x: p.x - minX, y: p.y - minY, buffType: b.buffType };
      }),
      width: maxX - minX + 1,
      height: maxY - minY + 1,
    };
  }

  // 相对坐标 → 放到网格 (gx,gy) 的绝对坐标
  function abs(geom, gx, gy) {
    return {
      cells: (geom.cells || []).map((c) => ({ x: c.x + gx, y: c.y + gy })),
      triggers: (geom.triggers || []).map((t) => ({ ...t, x: t.x + gx, y: t.y + gy })),
      buffPoints: (geom.buffPoints || []).map((b) => ({ ...b, x: b.x + gx, y: b.y + gy })),
    };
  }

  // 一次性得到"解析 + 旋转 + 平移"的最终几何，DEMO 与业务逻辑常用
  function geometry(pattern, rotation, gx, gy) {
    return abs(rotate(parse(pattern), rotation || 0), gx || 0, gy || 0);
  }

  return { GLYPHS, parse, rotateCell, rotate, abs, geometry };
});
