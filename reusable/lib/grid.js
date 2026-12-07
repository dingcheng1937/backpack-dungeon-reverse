/* ============================================================
 * grid.js —— 网格布局引擎（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   1) 占位/碰撞：一个物品旋转后占哪些格，能不能放这里
 *   2) 连通分组：相邻的块用并查集合并成一组
 *   3) 外轮廓：沿格子外缘走一圈，得到一条闭合边序列（球道/描边/巡逻路线）
 *   4) buff 接线：某些点会给"和它接触的格子上的物品"加效果
 *
 * 来源：背包地牢 reverse_fmt/index-BMaoztIh.js:64633 findConnectedBagGroups、
 *       :64731 calculateOuterContour、:64882 resolveBallTrackAfterBagsChange
 * 提炼改动：把"背包专属"抽象成任意带 {uid, cells:[{x,y}]} 的对象，
 *           getCells 由调用方注入；不引用任何游戏数据表。
 *
 * 边 side 约定：0=上 1=右 2=下 3=左（与游戏一致）
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.GridKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const key = (x, y) => `${x},${y}`;

  // ---------- 1. 占位表 ----------
  class Occupancy {
    constructor() { this.map = new Map(); } // "x,y" -> uid
    add(uid, cells) {
      for (const c of cells) {
        const k = key(c.x, c.y);
        if (this.map.has(k) && this.map.get(k) !== uid) return { ok: false, reason: "被 " + this.map.get(k) + " 占用", at: k };
      }
      for (const c of cells) this.map.set(key(c.x, c.y), uid);
      return { ok: true };
    }
    remove(uid, cells) { for (const c of cells) { const k = key(c.x, c.y); if (this.map.get(k) === uid) this.map.delete(k); } }
    ownerOf(x, y) { return this.map.get(key(x, y)); }
    has(x, y) { return this.map.has(key(x, y)); }
    snapshot() { return new Map(this.map); }
    restore(snap) { this.map = new Map(snap); }
  }

  // ---------- 2. 并查集连通分组 ----------
  // items: [{uid, cells:[...]}]，相邻（上下左右）的合并成一组
  function connectedGroups(items) {
    if (!items.length) return [];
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
    return [...groups.values()];
  }

  // ---------- 3. 外轮廓跟踪 ----------
  // 输入一个格子集合，返回闭合的边序列 [{x,y,side}]。
  // 算法就是"贴着墙走"：沿当前朝向走，右手摸墙就右转、前方空了就右转，直到回到起点。
  // 完全照搬游戏 calculateOuterContour（index:64731），只是不再依赖 bag/availableCells。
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

  // 所有连通组的外轮廓。每条边额外打上它属于哪个块（uid），
  // 这样挪动布局后球才能按 uid 认回自己原来在哪条边上。
  function allTracks(items) {
    return connectedGroups(items).map((g) => {
      const cells = g.flatMap((it) => it.cells);
      const owner = new Map();
      for (const it of g) for (const c of it.cells) owner.set(key(c.x, c.y), it.uid);
      return outerContour(cells).map((e) => {
        let cell;
        if (e.side === 0) cell = [e.x, e.y];          // 上边 → 该格
        else if (e.side === 1) cell = [e.x - 1, e.y]; // 右边 → 左邻格
        else if (e.side === 2) cell = [e.x - 1, e.y - 1]; // 下边 → 左上格
        else cell = [e.x, e.y - 1];                   // 左边 → 上邻格
        return { ...e, uid: owner.get(key(cell[0], cell[1])) || null };
      });
    });
  }

  // ---------- 4. buff 接线拓扑 ----------
  // points: [{ownerUid, x, y, buffType}]，格子上站着谁由 occupancy 决定。
  // 返回 { [目标uid]: { [buffType]: 数量 } }，即"谁给谁加什么、加多少"。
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

  // ---------- 4.5 分层网格（背包地牢的核心机制） ----------
  // 真实存档里，武器和背包共享同一批格子却不冲突——因为它们是两层：
  //   底层 base：背包 → 决定外轮廓（球的跑道）
  //   上层 top ：武器/遗物嵌在背包格子上 → 决定谁被球触发、谁吃 buff
  // 任何"容器 + 容器内可摆放物"的结构（背包/插槽/棋盘/机架）都能这么用。
  class LayeredGrid {
    constructor() {
      this.base = new Occupancy(); // 容器层
      this.top = new Occupancy();  // 内容层
    }
    addBase(uid, cells) { return this.base.add(uid, cells); }
    addTop(uid, cells) {
      // 上层内容必须落在某个底层格子里，且上层之间不能重叠
      for (const c of cells) if (!this.base.has(c.x, c.y)) return { ok: false, reason: `(${c.x},${c.y}) 不在任何容器内` };
      return this.top.add(uid, cells);
    }
    // 只由底层决定球道：先把"格子→uid"反查成"uid→格子列表"
    tracks() {
      const byUid = new Map();
      for (const [k, uid] of this.base.map) {
        const [x, y] = k.split(",").map(Number);
        if (!byUid.has(uid)) byUid.set(uid, []);
        byUid.get(uid).push({ x, y });
      }
      return allTracks([...byUid].map(([uid, cells]) => ({ uid, cells })));
    }
    // buff 点所在格子站着的上层物品
    buffLinks(points) { return buffTopology(points, this.top); }
  }

  // ---------- 5. 球的位置在布局变化后如何保持 ----------
  // 挪动物品后球不该瞬移回起点。策略：优先认 uid；认不出找同边；再找最近边。
  function resolveTrackPosition(oldTrack, newTracks, index, edgeIndex) {
    if (!newTracks.length) return { trackIndex: 0, edgeIndex: 0 };
    const oldEdge = oldTrack && oldTrack[index] && oldTrack[index][edgeIndex];
    if (!oldEdge) return { trackIndex: 0, edgeIndex: 0 };
    // 同 uid 的边在哪个轨道上
    for (let ti = 0; ti < newTracks.length; ti++) {
      const ei = newTracks[ti].findIndex((e) => e.uid === oldEdge.uid);
      if (ei >= 0) return { trackIndex: ti, edgeIndex: ei };
    }
    // 退化：坐标+朝向相同的边
    for (let ti = 0; ti < newTracks.length; ti++) {
      const ei = newTracks[ti].findIndex((e) => e.x === oldEdge.x && e.y === oldEdge.y && e.side === oldEdge.side);
      if (ei >= 0) return { trackIndex: ti, edgeIndex: ei };
    }
    // 再退化：离旧坐标最近的一条边
    let best = { trackIndex: 0, edgeIndex: 0, dist: Infinity };
    for (let ti = 0; ti < newTracks.length; ti++) {
      newTracks[ti].forEach((e, ei) => {
        const d = Math.abs(e.x - oldEdge.x) + Math.abs(e.y - oldEdge.y);
        if (d < best.dist) best = { trackIndex: ti, edgeIndex: ei, dist: d };
      });
    }
    return { trackIndex: best.trackIndex, edgeIndex: best.edgeIndex };
  }

  return { key, Occupancy, LayeredGrid, connectedGroups, outerContour, allTracks, buffTopology, resolveTrackPosition };
});
