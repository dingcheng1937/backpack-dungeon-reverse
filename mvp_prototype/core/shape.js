/* ============================================================
 * mvp_prototype/core/shape.js —— 二维物品形状解析与 90° 旋转（零 DOM）
 *
 * 支持任意多格字符画（1×1 / 1×2 / 1×3 / 2×2 / L 型 / T 型），
 * 保留前导缩进，旋转后自动归一化到 (0, 0) 左上角。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpCore = root.MvpCore || {};
  root.MvpCore.Shape = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const cache = new Map();

  function parse(pattern) {
    const key = String(pattern || "▣");
    if (cache.has(key)) return cache.get(key);

    const rawLines = key
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((line) => line.replace(/\s+$/, ""));

    let top = 0;
    let bottom = rawLines.length - 1;
    while (top <= bottom && rawLines[top].trim() === "") top++;
    while (bottom >= top && rawLines[bottom].trim() === "") bottom--;
    const lines = top <= bottom ? rawLines.slice(top, bottom + 1) : ["▣"];

    const cells = [];
    lines.forEach((line, y) => {
      Array.from(line).forEach((ch, x) => {
        if (ch === "▣" || ch === "#" || ch === "X") {
          cells.push({ x, y });
        }
      });
    });

    if (!cells.length) cells.push({ x: 0, y: 0 });

    const norm = normalize(cells);
    cache.set(key, norm);
    return norm;
  }

  function normalize(cells) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const c of cells) {
      if (c.x < minX) minX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.x > maxX) maxX = c.x;
      if (c.y > maxY) maxY = c.y;
    }
    const normCells = cells.map((c) => ({ x: c.x - minX, y: c.y - minY }));
    return {
      cells: normCells,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
    };
  }

  // 顺时针旋转 90° × rot 次
  function rotate(geomOrPattern, rot) {
    const geom = typeof geomOrPattern === "string" ? parse(geomOrPattern) : geomOrPattern;
    const steps = ((rot || 0) % 4 + 4) % 4;
    if (steps === 0) return geom;

    let cells = geom.cells.map((c) => ({ x: c.x, y: c.y }));
    let width = geom.width;
    let height = geom.height;
    for (let i = 0; i < steps; i++) {
      cells = cells.map((c) => ({ x: height - 1 - c.y, y: c.x }));
      const next = normalize(cells);
      cells = next.cells;
      width = next.width;
      height = next.height;
    }
    return { cells, width, height };
  }

  function getAbsoluteCells(pattern, x, y, rot) {
    const rotated = rotate(pattern, rot);
    return {
      width: rotated.width,
      height: rotated.height,
      cells: rotated.cells.map((c) => ({ x: c.x + x, y: c.y + y })),
    };
  }

  return { parse, rotate, getAbsoluteCells };
});
