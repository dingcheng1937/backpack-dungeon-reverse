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
 *           改成接受任意 pattern 字符串 / 几何对象。
 *
 * 用法：
 *   const g = Shape.parse("◉\\n▣\\n▣");   // 解析
 *   const r = Shape.rotate(g, 1);         // 旋转 90°
 *   Shape.abs(r, 3, 1);                    // 放到网格 (3,1) 的绝对坐标
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.ShapeKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  // 一个字符 = 一类语义。想加新符号（比如陷阱 ▲）只改这张表即可。
  const GLYPHS = {
    "▣": "cell",     // 占位格
    "◉": "circle",   // 圆形触发点
    "◆": "diamond",  // 菱形触发点
    "☆": "star",     // buff 点：星
    "◇": "diamondBuff", // buff 点：菱
    "○": "circleBuff",  // buff 点：圆
  };

  // 触发点吸附方向：触发符本身不占格，要"贴"到相邻的真实格子上。
  // 顺序很关键——先找下方、再左、再上、再右，找到第一个就停。
  const SNAP_DIRS = [
    { dx: 0, dy: 1, side: 0 },
    { dx: -1, dy: 0, side: 1 },
    { dx: 0, dy: -1, side: 2 },
    { dx: 1, dy: 0, side: 3 },
  ];

  function parse(pattern) {
    const lines = String(pattern || "")
      .trim()
      .split("\n")
      .map((l) => l.trim());
    const cells = [];
    const rawTriggers = [];
    const buffPoints = [];
    let maxWidth = 0;

    lines.forEach((line, y) => {
      const chars = Array.from(line);
      maxWidth = Math.max(maxWidth, chars.length);
      chars.forEach((ch, x) => {
        const kind = GLYPHS[ch];
        if (kind === "cell") cells.push({ x, y });
        else if (kind === "circle" || kind === "diamond") rawTriggers.push({ x, y, type: kind });
        else if (kind) buffPoints.push({ x, y, buffType: kind });
      });
    });

    if (cells.length === 0) {
      return { cells: [], triggers: [], buffPoints: [], width: maxWidth, height: lines.length };
    }

    // 归一化：把左上角平移到 (0,0)，这样同一个形状放哪都一样算
    const minX = Math.min(...cells.map((c) => c.x));
    const minY = Math.min(...cells.map((c) => c.y));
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
    return { cells: normCells, triggers, buffPoints: normBuffs, width: maxWidth, height: lines.length };
  }

  // 单点旋转 90° × rotation：(-y, x)。来自游戏 rotateCell:100825
  function rotateCell(cell, rotation) {
    let x = cell.x, y = cell.y;
    for (let i = 0; i < (((rotation % 4) + 4) % 4); i++) {
      const nx = -y; y = x; x = nx;
    }
    return { x, y };
  }

  // 整个几何体旋转，并把 side（触发点贴在格子哪条边）一起转
  function rotate(geom, rotation) {
    const r = ((rotation % 4) + 4) % 4;
    const cells = geom.cells.map((c) => rotateCell(c, r));
    const minX = Math.min(...cells.map((c) => c.x));
    const minY = Math.min(...cells.map((c) => c.y));
    const nc = cells.map((c) => ({ x: c.x - minX, y: c.y - minY }));
    return {
      cells: nc,
      triggers: geom.triggers.map((t) => {
        const p = rotateCell(t, r);
        return {
          x: p.x - minX, y: p.y - minY,
          side: (t.side + r) % 4, // 关键：边号也要转，否则触发点会贴错面
          type: t.type,
        };
      }),
      buffPoints: geom.buffPoints.map((b) => {
        const p = rotateCell(b, r);
        return { x: p.x - minX, y: p.y - minY, buffType: b.buffType };
      }),
      width: r % 2 === 0 ? geom.width : geom.height,
      height: r % 2 === 0 ? geom.height : geom.width,
    };
  }

  // 相对坐标 → 放到网格 (gx,gy) 的绝对坐标
  function abs(geom, gx, gy) {
    return {
      cells: geom.cells.map((c) => ({ x: c.x + gx, y: c.y + gy })),
      triggers: geom.triggers.map((t) => ({ ...t, x: t.x + gx, y: t.y + gy })),
      buffPoints: geom.buffPoints.map((b) => ({ ...b, x: b.x + gx, y: b.y + gy })),
    };
  }

  // 一次性得到"解析 + 旋转 + 平移"的最终几何，DEMO 与业务逻辑常用
  function geometry(pattern, rotation, gx, gy) {
    return abs(rotate(parse(pattern), rotation || 0), gx || 0, gy || 0);
  }

  return { GLYPHS, parse, rotateCell, rotate, abs, geometry };
});
