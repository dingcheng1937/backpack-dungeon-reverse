/* ============================================================
 * grid.js —— 网格布局引擎（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   1) 占位/碰撞：一个物品旋转后占哪些格，能不能放这里
 *   2) 连通分组：相邻的块用并查集合并成一组（按左上角稳定排序）
 *   3) 外轮廓：沿格子外缘走一圈，得到一条闭合边序列（球道/描边/巡逻路线）
 *   4) buff 接线与 O(1) 触发查找表
 *   5) 球位 5 级平滑保持（挪动布局后不乱跳）
 *
 * 来源：背包地牢 reverse_fmt/index-BMaoztIh.js:64633 findConnectedBagGroups、
 *       :64731 calculateOuterContour、:64804 findClosestEdgeIndexOnTrack、
 *       :64882 resolveBallTrackAfterBagsChange、:73921 cachedTriggerLookup
 * 提炼改动：抽象成任意带 {uid, cells:[{x,y}]} 的对象；修复边 uid 归属与
 *           5 级平滑跟随顺序；补充 LayeredGrid.removeBase/removeTop/isBaseEmpty。
 *
 * 边 side 约定（顺时针，与游戏一致）：0=上 1=右 2=下 3=左
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.GridKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const key = (x, y) => `${x},${y}`;

  // 边中点坐标（格子单位，y 轴向下递增）
  function edgeMidpoint(e) {
    if (!e) return { x: 0, y: 0 };
    if (e.side === 0) return { x: e.x + 0.5, y: e.y };
    if (e.side === 1) return { x: e.x + 1, y: e.y + 0.5 };
    if (e.side === 2) return { x: e.x + 0.5, y: e.y + 1 };
    if (e.side === 3) return { x: e.x, y: e.y + 0.5 };
    return { x: e.x + 0.5, y: e.y + 0.5 };
  }

  function distSq(a, b) {
    const dx = a.x - b.x, dy = a.y - b.y;
    return dx * dx + dy * dy;
  }

  function closestEdgeOnTrack(track, point) {
    if (!track || !track.length) return { index: 0, dist: Infinity };
    let best = 0, bestD = Infinity;
    for (let i = 0; i < track.length; i++) {
      const d = distSq(edgeMidpoint(track[i]), point);
      if (d < bestD) { bestD = d; best = i; }
    }
    return { index: best, dist: bestD };
  }

  // ---------- 1. 占位表 ----------
  class Occupancy {
    constructor() { this.map = new Map(); } // "x,y" -> uid
    add(uid, cells) {
      for (const c of cells) {
        const k = key(c.x, c.y);
        if (this.map.has(k) && this.map.get(k) !== uid) {
          return { ok: false, reason: "被 " + this.map.get(k) + " 占用", at: k };
        }
      }
      for (const c of cells) this.map.set(key(c.x, c.y), uid);
      return { ok: true };
    }
    remove(uid, cells) {
      if (cells) {
        for (const c of cells) {
          const k = key(c.x, c.y);
          if (this.map.get(k) === uid) this.map.delete(k);
        }
      } else {
        for (const [k, owner] of [...this.map.entries()]) {
          if (owner === uid) this.map.delete(k);
        }
      }
    }
    cellsOf(uid) {
      const out = [];
      for (const [k, owner] of this.map) {
        if (owner === uid) {
          const [x, y] = k.split(",").map(Number);
          out.push({ x, y });
        }
      }
      return out;
    }
    ownerOf(x, y) { return this.map.get(key(x, y)); }
    has(x, y) { return this.map.has(key(x, y)); }
    snapshot() { return new Map(this.map); }
    restore(snap) { this.map = new Map(snap); }
  }

  // ---------- 2. 并查集连通分组 ----------
  // items: [{uid, cells:[...]}]，上下左右相邻合并成一组，按最左上角坐标稳定排序
  function connectedGroups(items) {
    if (!items || !items.length) return [];
    const parent = new Map();
    const cellOwner = new Map();
    for (const it of items) parent.set(it.uid, it.uid);
    for (const it of items) for (const c of it.cells) cellOwner.set(key(c.x, c.y), it.uid);

    const find = (u) => {
      while (parent.get(u) !== u) { parent.set(u, parent.get(parent.get(u))); u = parent.get(u); }
      return u;
    };
    const union = (a, b) => {
      const pa = find(a), pb = find(b);
      if (pa !== pb) parent.set(pa, pb);
    };
    for (const [k, uid] of cellOwner) {
      const [x, y] = k.split(",").map(Number);
      for (const nk of [key(x + 1, y), key(x - 1, y), key(x, y + 1), key(x, y - 1)]) {
        const other = cellOwner.get(nk);
        if (other && other !== uid) union(uid, other);
      }
    }
    const groups = new Map();
    for (const it of items) {
      const root = find(it.uid);
      if (!groups.has(root)) groups.set(root, []);
      groups.get(root).push(it);
    }
    const topLeftOf = (g) => {
      let minY = Infinity, minX = Infinity;
      for (const it of g) for (const c of it.cells) {
        if (c.y < minY || (c.y === minY && c.x < minX)) { minY = c.y; minX = c.x; }
      }
      return { x: minX, y: minY };
    };
    return [...groups.values()].sort((a, b) => {
      const ta = topLeftOf(a), tb = topLeftOf(b);
      return ta.y !== tb.y ? ta.y - tb.y : ta.x - tb.x;
    });
  }

  // ---------- 3. 外轮廓跟踪 ----------
  // 输入格子集合，返回闭合的边序列 [{x,y,side}]，每条边的 (x,y) 已是对应格子坐标。
  // 算法：贴墙右手法则（完全对齐 index-BMaoztIh.js:64731 calculateOuterContour）。
  function outerContour(cells, maxSteps) {
    const grid = new Set(cells.map((c) => key(c.x, c.y)));
    if (grid.size === 0) return [];
    let minX = Infinity, minY = Infinity;
    for (const c of cells) {
      if (c.y < minY || (c.y === minY && c.x < minX)) { minX = c.x; minY = c.y; }
    }
    const isFilled = (x, y) => grid.has(key(x, y));
    const path = [];
    const limit = maxSteps || Math.max(300, grid.size * 8);
    let hx = minX, hy = minY, facing = 1, steps = 0;
    do {
      let edge = null;
      if (facing === 1) edge = { x: hx, y: hy, side: 0 };
      else if (facing === 2) edge = { x: hx - 1, y: hy, side: 1 };
      else if (facing === 3) edge = { x: hx - 1, y: hy - 1, side: 2 };
      else if (facing === 0) edge = { x: hx, y: hy - 1, side: 3 };
      if (edge) path.push(edge);

      if (facing === 1) hx++;
      else if (facing === 2) hy++;
      else if (facing === 3) hx--;
      else if (facing === 0) hy--;

      let next = -1;
      if (facing === 1) {
        if (!isFilled(hx, hy)) next = 2;
        else if (!isFilled(hx, hy - 1)) next = 1;
        else next = 0;
      } else if (facing === 2) {
        if (!isFilled(hx - 1, hy)) next = 3;
        else if (!isFilled(hx, hy)) next = 2;
        else next = 1;
      } else if (facing === 3) {
        if (!isFilled(hx - 1, hy - 1)) next = 0;
        else if (!isFilled(hx - 1, hy)) next = 3;
        else next = 2;
      } else if (facing === 0) {
        if (!isFilled(hx, hy - 1)) next = 1;
        else if (!isFilled(hx - 1, hy - 1)) next = 0;
        else next = 3;
      }
      facing = next;
      steps++;
    } while ((hx !== minX || hy !== minY || facing !== 1) && steps < limit);
    return path;
  }

  // 所有连通组的外轮廓。每条边的 (e.x, e.y) 已是所属格子，直接反查 uid。
  function allTracks(items) {
    return connectedGroups(items).map((g) => {
      const cells = g.flatMap((it) => it.cells);
      const owner = new Map();
      for (const it of g) for (const c of it.cells) owner.set(key(c.x, c.y), it.uid);
      return outerContour(cells).map((e) => ({
        ...e,
        uid: owner.get(key(e.x, e.y)) || null,
      }));
    });
  }

  // ---------- 4. buff 接线拓扑与 O(1) 触发查找表 ----------
  function buffTopology(points, occupancy) {
    const links = {};
    for (const p of points) {
      const target = occupancy.ownerOf(p.x, p.y);
      if (!target || target === p.ownerUid) continue;
      (links[target] ||= {});
      links[target][p.buffType] = (links[target][p.buffType] || 0) + 1;
    }
    return links;
  }

  // O(1) 边→触发点索引表（对应 BattleManager.cachedTriggerLookup @73921）
  // entries: [{ uid, triggers: [{x, y, side, type}], ... }]
  function buildTriggerLookup(entries) {
    const map = new Map();
    for (const item of entries || []) {
      for (const trigger of item.triggers || []) {
        const k = `${trigger.x},${trigger.y},${trigger.side}`;
        if (!map.has(k)) map.set(k, []);
        map.get(k).push({ item, trigger });
      }
    }
    return map;
  }

  // ---------- 4.5 分层网格（背包地牢的核心机制） ----------
  class LayeredGrid {
    constructor(opts) {
      const o = opts || {};
      this.base = new Occupancy(); // 容器层（背包）
      this.top = new Occupancy();  // 内容层（武器/饰品）
      this.unlockedCells = o.unlockedCells ? new Set(o.unlockedCells) : null; // 可选：Set<"x,y">
      this.voidBaseUids = new Set(); // 空洞容器：可装物品但不参与球道连通
    }
    setUnlockedCells(cellKeys) {
      this.unlockedCells = cellKeys ? new Set(cellKeys) : null;
      return this;
    }
    isCellUnlocked(x, y) {
      return !this.unlockedCells || this.unlockedCells.has(key(x, y));
    }
    addBase(uid, cells, opts) {
      if (this.unlockedCells) {
        for (const c of cells) {
          if (!this.unlockedCells.has(key(c.x, c.y))) {
            return { ok: false, reason: `(${c.x},${c.y}) 尚未解锁`, at: key(c.x, c.y) };
          }
        }
      }
      const res = this.base.add(uid, cells);
      if (res.ok && opts && opts.void) this.voidBaseUids.add(uid);
      return res;
    }
    removeBase(uid, cells) {
      if (!this.isBaseEmpty(uid)) return { ok: false, reason: "底层容器非空，无法移除" };
      this.base.remove(uid, cells);
      this.voidBaseUids.delete(uid);
      return { ok: true };
    }
    isBaseEmpty(uid) {
      for (const c of this.base.cellsOf(uid)) {
        if (this.top.has(c.x, c.y)) return false;
      }
      return true;
    }
    addTop(uid, cells) {
      for (const c of cells) {
        if (!this.base.has(c.x, c.y)) return { ok: false, reason: `(${c.x},${c.y}) 不在任何容器内` };
      }
      return this.top.add(uid, cells);
    }
    removeTop(uid, cells) { this.top.remove(uid, cells); return { ok: true }; }
    tracks() {
      const byUid = new Map();
      for (const [k, uid] of this.base.map) {
        if (this.voidBaseUids.has(uid)) continue;
        const [x, y] = k.split(",").map(Number);
        if (!byUid.has(uid)) byUid.set(uid, []);
        byUid.get(uid).push({ x, y });
      }
      return allTracks([...byUid].map(([uid, cells]) => ({ uid, cells })));
    }
    buffLinks(points) { return buffTopology(points, this.top); }
  }

  // ---------- 4.6 布局撤销/重做历史栈 ----------
  class LayoutHistory {
    constructor(maxDepth) {
      this.maxDepth = maxDepth || 40;
      this.past = [];
      this.future = [];
    }
    _clone(state) { return JSON.parse(JSON.stringify(state)); }
    push(snapshot) {
      this.past.push(this._clone(snapshot));
      if (this.past.length > this.maxDepth) this.past.shift();
      this.future.length = 0;
      return this;
    }
    canUndo() { return this.past.length > 0; }
    canRedo() { return this.future.length > 0; }
    undo(currentSnapshot) {
      if (!this.past.length) return null;
      if (currentSnapshot !== undefined) this.future.push(this._clone(currentSnapshot));
      return this._clone(this.past.pop());
    }
    redo(currentSnapshot) {
      if (!this.future.length) return null;
      if (currentSnapshot !== undefined) this.past.push(this._clone(currentSnapshot));
      return this._clone(this.future.pop());
    }
    clear() { this.past.length = 0; this.future.length = 0; }
  }

  // ---------- 5. 球道 5 级平滑保持（对齐 resolveBallTrackAfterBagsChange @64882） ----------
  function resolveTrackPosition(oldTracks, newTracks, index, edgeIndex) {
    if (!newTracks || !newTracks.length) return { trackIndex: 0, edgeIndex: 0 };
    const oldTrack = oldTracks && oldTracks[index];
    const safeIdx = oldTrack && oldTrack.length ? Math.min(Math.max(0, edgeIndex || 0), oldTrack.length - 1) : 0;
    const oldEdge = oldTrack && oldTrack[safeIdx];
    if (!oldEdge) return { trackIndex: 0, edgeIndex: 0 };

    const oldPoint = edgeMidpoint(oldEdge);
    const oldUids = new Set(oldTrack.map((e) => e.uid).filter(Boolean));
    const oldCells = new Set(oldTrack.map((e) => key(e.x, e.y)));
    const newUidSets = newTracks.map((tr) => new Set(tr.map((e) => e.uid).filter(Boolean)));

    // 1) 同 uid 且完全同坐标同边：布局未动或局部无影响时保持原地不跳边
    for (let ti = 0; ti < newTracks.length; ti++) {
      const ei = newTracks[ti].findIndex(
        (e) => e.x === oldEdge.x && e.y === oldEdge.y && e.side === oldEdge.side && e.uid === oldEdge.uid
      );
      if (ei >= 0) return { trackIndex: ti, edgeIndex: ei };
    }

    // 2) 同 uid 集合的岛仍在：在该岛内找离旧边中点最近的边
    if (oldUids.size > 0) {
      const exactGroupIdx = newUidSets.findIndex((s) => {
        if (s.size !== oldUids.size) return false;
        for (const u of oldUids) if (!s.has(u)) return false;
        return true;
      });
      if (exactGroupIdx >= 0 && newTracks[exactGroupIdx].length) {
        return { trackIndex: exactGroupIdx, edgeIndex: closestEdgeOnTrack(newTracks[exactGroupIdx], oldPoint).index };
      }

      // 3) 岛被合并或拆分：找包含全部旧 uid 的最小岛；否则找包含当前边 uid 的最小岛
      let bestTi = -1, bestSize = Infinity;
      for (let ti = 0; ti < newTracks.length; ti++) {
        const s = newUidSets[ti];
        let hasAll = true;
        for (const u of oldUids) if (!s.has(u)) { hasAll = false; break; }
        if (hasAll && s.size < bestSize) { bestSize = s.size; bestTi = ti; }
      }
      if (bestTi < 0 && oldEdge.uid) {
        for (let ti = 0; ti < newTracks.length; ti++) {
          const s = newUidSets[ti];
          if (s.has(oldEdge.uid) && s.size < bestSize) { bestSize = s.size; bestTi = ti; }
        }
      }
      if (bestTi >= 0 && newTracks[bestTi].length) {
        return { trackIndex: bestTi, edgeIndex: closestEdgeOnTrack(newTracks[bestTi], oldPoint).index };
      }
    }

    // 4) 格子重叠数最多的岛
    let bestOverlap = 0, overlapTi = -1;
    for (let ti = 0; ti < newTracks.length; ti++) {
      const seen = new Set();
      let overlap = 0;
      for (const e of newTracks[ti]) {
        const k = key(e.x, e.y);
        if (!seen.has(k) && oldCells.has(k)) { seen.add(k); overlap++; }
      }
      if (overlap > bestOverlap) { bestOverlap = overlap; overlapTi = ti; }
    }
    if (bestOverlap > 0 && overlapTi >= 0) {
      return { trackIndex: overlapTi, edgeIndex: closestEdgeOnTrack(newTracks[overlapTi], oldPoint).index };
    }

    // 5) 全局兜底：所有轨道里离旧中点最近的一条边
    let best = { trackIndex: 0, edgeIndex: 0, dist: Infinity };
    for (let ti = 0; ti < newTracks.length; ti++) {
      const c = closestEdgeOnTrack(newTracks[ti], oldPoint);
      if (c.dist < best.dist) best = { trackIndex: ti, edgeIndex: c.index, dist: c.dist };
    }
    return { trackIndex: best.trackIndex, edgeIndex: best.edgeIndex };
  }

  return {
    key,
    edgeMidpoint,
    Occupancy,
    LayeredGrid,
    LayoutHistory,
    connectedGroups,
    outerContour,
    allTracks,
    buffTopology,
    buildTriggerLookup,
    resolveTrackPosition,
  };
});
