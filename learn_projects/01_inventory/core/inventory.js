/*
 * 背包系统核心 —— 从《背包地牢》逆向重建
 * 对标真实源码：parseShapePattern(@100528) / findConnectedBagGroups(@64633)
 *                calculateOuterContour(@64731) / resolveBallTrackAfterBagsChange(@64882)
 *
 * 用 IIFE 挂到 window.InvCore，普通 <script> 即可加载，无需构建工具。
 */
(function (global) {
  "use strict";

  // ============ 1. 物品定义表（数据驱动：字符画描述形状）============
  // 字符：▣占位 ◉圆触发 ◆菱触发 ☆◇○ 三种buff点
  const ItemDefs = {
    starter_bag: {
      id: "starter_bag", name: "探险者背包", type: "bag", rarity: "rare",
      pattern: "▣▣▣\n▣▣▣\n▣▣▣", color: "#388bfd",
      desc: "3x3，扩展 9 格可用区", bagEffect: { type: "armor_on_trigger", value: 3 },
    },
    pouch: { id: "pouch", name: "便携口袋", type: "bag", rarity: "common",
      pattern: "▣", color: "#388bfd", desc: "1 格扩展" },
    vest: { id: "vest", name: "布包", type: "bag", rarity: "common",
      pattern: "▣▣\n▣▣", color: "#388bfd", desc: "2x2 扩展 4 格" },
    iron_sword: { id: "iron_sword", name: "铁剑", type: "weapon", rarity: "common",
      pattern: "◉\n▣\n▣\n▣", color: "#d29922", desc: "占位3格，顶部圆触发",
      trigger: { type: "circle", damage: 10 } },
    stone: { id: "stone", name: "板砖", type: "weapon", rarity: "common",
      pattern: "◉\n▣\n▣", color: "#8b949e", desc: "竖 3 格", trigger: { type: "circle", damage: 4 } },
    torch: { id: "torch", name: "火把", type: "weapon", rarity: "common",
      pattern: "◉\n▣", color: "#f0883e", desc: "竖 2 格", trigger: { type: "circle", damage: 6 } },
    greatsword: { id: "greatsword", name: "厚重大剑", type: "weapon", rarity: "rare",
      pattern: "◉\n▣\n▣\n▣\n▣", color: "#bc8cff", desc: "竖 5 格，高伤",
      trigger: { type: "circle", damage: 50 } },
    charm: { id: "charm", name: "共鸣护符", type: "relic", rarity: "rare",
      pattern: "▣☆◇\n▣▣○", color: "#3fb950", desc: "带 3 个 buff 点，给邻居加成" },
  };

  // ============ 2. 形状解析（复刻 parseShapePattern，保留前导缩进）============
  function parsePattern(pattern) {
    const rawLines = String(pattern || "").replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(/\s+$/, ""));
    let start = 0, end = rawLines.length - 1;
    while (start <= end && rawLines[start].trim() === "") start++;
    while (end >= start && rawLines[end].trim() === "") end--;
    const lines = start <= end ? rawLines.slice(start, end + 1) : [];
    const cells = [], circles = [], diamonds = [], buffs = [];
    let maxW = 0;
    lines.forEach((line, y) => {
      const chars = Array.from(line);
      maxW = Math.max(maxW, chars.length);
      chars.forEach((ch, x) => {
        if (ch === "▣") cells.push({ x, y });
        else if (ch === "◉") circles.push({ x, y });
        else if (ch === "◆") diamonds.push({ x, y });
        else if (ch === "☆") buffs.push({ x, y, buffType: "star" });
        else if (ch === "◇") buffs.push({ x, y, buffType: "diamond" });
        else if (ch === "○") buffs.push({ x, y, buffType: "circle" });
      });
    });
    if (!cells.length) return { cells: [], triggers: [], buffs: [], width: 0, height: 0 };

    // 归一化：左上角对齐到 (0,0)
    const minX = Math.min(...cells.map((c) => c.x));
    const minY = Math.min(...cells.map((c) => c.y));
    const maxX = Math.max(...cells.map((c) => c.x));
    const maxY = Math.max(...cells.map((c) => c.y));
    const nCells = cells.map((c) => ({ x: c.x - minX, y: c.y - minY }));
    const cellSet = new Set(nCells.map((c) => c.x + "," + c.y));

    // 触发点吸附到相邻格子的边：0上 1右 2下 3左
    const dirs = [
      { dx: 0, dy: 1, side: 0 }, { dx: -1, dy: 0, side: 1 },
      { dx: 0, dy: -1, side: 2 }, { dx: 1, dy: 0, side: 3 },
    ];
    const triggers = [];
    function absorb(pos, type) {
      const tx = pos.x - minX, ty = pos.y - minY;
      for (const d of dirs) {
        const cx = tx + d.dx, cy = ty + d.dy;
        if (cellSet.has(cx + "," + cy)) {
          triggers.push({ x: cx, y: cy, side: d.side, type });
          break;
        }
      }
    }
    circles.forEach((p) => absorb(p, "circle"));
    diamonds.forEach((p) => absorb(p, "diamond"));
    const nBuffs = buffs.map((b) => ({ x: b.x - minX, y: b.y - minY, buffType: b.buffType }));
    return { cells: nCells, triggers, buffs: nBuffs, width: maxX - minX + 1, height: maxY - minY + 1 };
  }

  // ============ 3. 旋转（复刻 rotateCell + getRotatedGeometry）============
  function rotateCell(c, r) {
    let x = c.x, y = c.y;
    for (let i = 0; i < r; i++) { const nx = -y, ny = x; x = nx; y = ny; }
    return { x, y };
  }

  const parsedCache = new Map();
  const rotCache = new Map(); // key: pattern|rotation
  function getGeometry(def, rotation) {
    const r = ((rotation % 4) + 4) % 4;
    const key = def.id + "|" + r;
    if (rotCache.has(key)) return rotCache.get(key);
    if (!parsedCache.has(def.id)) parsedCache.set(def.id, parsePattern(def.pattern));
    const base = parsedCache.get(def.id);
    if (!base.cells.length) return { cells: [], triggers: [], buffs: [], width: 0, height: 0 };
    const rc = base.cells.map((c) => rotateCell(c, r));
    const minX = Math.min(...rc.map((c) => c.x)), minY = Math.min(...rc.map((c) => c.y));
    const maxX = Math.max(...rc.map((c) => c.x)), maxY = Math.max(...rc.map((c) => c.y));
    const geo = {
      cells: rc.map((c) => ({ x: c.x - minX, y: c.y - minY })),
      triggers: base.triggers.map((t) => {
        const q = rotateCell(t, r);
        return { x: q.x - minX, y: q.y - minY, side: (t.side + r) % 4, type: t.type };
      }),
      buffs: base.buffs.map((b) => {
        const q = rotateCell(b, r);
        return { x: q.x - minX, y: q.y - minY, buffType: b.buffType };
      }),
      width: maxX - minX + 1, height: maxY - minY + 1,
    };
    rotCache.set(key, geo);
    return geo;
  }

  // ============ 4. 实例 + 网格模型 ============
  let uidSeq = 0;
  function nextUid(prefix) { return (prefix || "item") + "_" + (++uidSeq) + "_" + Math.floor(Math.random() * 1e6); }

  class Grid {
    constructor(w, h, unlocked) {
      this.w = w; this.h = h;
      // unlocked: 可选的 Set<"x,y">，不传则整张网格可用
      this.unlocked = unlocked || null;
    }
    key(x, y) { return x + "," + y; }
    isUnlocked(x, y) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
      return !this.unlocked || this.unlocked.has(this.key(x, y));
    }
    /** 列出区间内所有可用格 */
    allUnlockedCells() {
      const out = [];
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        if (this.isUnlocked(x, y)) out.push({ x, y });
      }
      return out;
    }
  }

  class Inventory {
    constructor(grid, defs) {
      this.grid = grid;
      this.defs = defs || ItemDefs;
      this.items = []; // [{uid,id,x,y,rotation}]
    }
    getDef(id) { return this.defs[id]; }

    /** 取某实例的绝对占位格 */
    absoluteCells(item) {
      const def = this.getDef(item.id);
      if (!def) return [];
      return getGeometry(def, item.rotation || 0).cells.map((c) => ({ x: c.x + item.x, y: c.y + item.y }));
    }
    /** 取某实例的绝对触发点（含边） */
    absoluteTriggers(item) {
      const def = this.getDef(item.id);
      if (!def) return [];
      return getGeometry(def, item.rotation || 0).triggers.map((t) => ({
        x: t.x + item.x, y: t.y + item.y, side: t.side, type: t.type, uid: item.uid,
      }));
    }
    absoluteBuffs(item) {
      const def = this.getDef(item.id);
      if (!def) return [];
      return getGeometry(def, item.rotation || 0).buffs.map((b) => ({
        x: b.x + item.x, y: b.y + item.y, buffType: b.buffType, uid: item.uid,
      }));
    }

    /** 分层占位表：layer = "bag"（底层）或 "item"（上层），互不冲突 */
    buildOccupied(ignoreUid, layer) {
      const map = new Map();
      for (const it of this.items) {
        if (it.uid === ignoreUid) continue;
        const isBag = this.getDef(it.id)?.type === "bag";
        if (layer === "bag" && !isBag) continue;
        if (layer === "item" && isBag) continue;
        for (const c of this.absoluteCells(it)) map.set(this.grid.key(c.x, c.y), it);
      }
      return map;
    }
    /** 所有背包提供的可用格 */
    bagCells(ignoreUid) {
      const set = new Set();
      for (const it of this.items) {
        if (it.uid === ignoreUid) continue;
        if (this.getDef(it.id)?.type !== "bag") continue;
        for (const c of this.absoluteCells(it)) set.add(this.grid.key(c.x, c.y));
      }
      return set;
    }
    /** 检查某背包上层是否完全为空（对应原游戏 checkBagRemoval） */
    isBagEmpty(uid) {
      const bag = this.items.find((i) => i.uid === uid);
      if (!bag || this.getDef(bag.id)?.type !== "bag") return true;
      const topOcc = this.buildOccupied(null, "item");
      return this.absoluteCells(bag).every((c) => !topOcc.has(this.grid.key(c.x, c.y)));
    }

    /** 摆放合法性检查（分层：背包放底层、武器/遗物必须落在背包格上层） */
    canPlace(itemId, x, y, rotation, ignoreUid) {
      const def = this.getDef(itemId);
      if (!def) return { ok: false, reason: "未知物品", conflicts: [] };
      const isBag = def.type === "bag";
      const cells = getGeometry(def, rotation || 0).cells.map((c) => ({ x: c.x + x, y: c.y + y }));
      // 1) 越界 / 未解锁
      for (const c of cells) {
        if (!this.grid.isUnlocked(c.x, c.y)) return { ok: false, reason: "超出可用区", conflicts: [] };
      }
      // 2) 非背包物品必须完全落在底层背包格内
      if (!isBag) {
        const bags = this.bagCells();
        for (const c of cells) {
          if (!bags.has(this.grid.key(c.x, c.y))) {
            return { ok: false, reason: "必须放在背包格子上", conflicts: [] };
          }
        }
      }
      // 3) 同层重叠检测（底层与底层判重，上层与上层判重）
      const occ = this.buildOccupied(ignoreUid, isBag ? "bag" : "item");
      const conflicts = [];
      for (const c of cells) {
        const owner = occ.get(this.grid.key(c.x, c.y));
        if (owner && !conflicts.includes(owner.uid)) conflicts.push(owner.uid);
      }
      if (conflicts.length) return { ok: false, reason: isBag ? "与其他背包重叠" : "与其他物品重叠", conflicts };
      return { ok: true, reason: "", conflicts: [] };
    }

    add(itemId, x, y, rotation) {
      const chk = this.canPlace(itemId, x, y, rotation);
      if (!chk.ok) return chk;
      const item = { uid: nextUid(itemId), id: itemId, x, y, rotation: rotation || 0 };
      this.items.push(item);
      return { ok: true, item };
    }
    remove(uid, opts) {
      const i = this.items.findIndex((it) => it.uid === uid);
      if (i < 0) return { ok: false, reason: "找不到" };
      const target = this.items[i];
      if (!opts?.force && this.getDef(target.id)?.type === "bag" && !this.isBagEmpty(uid)) {
        return { ok: false, reason: "背包内仍有物品，请先移出" };
      }
      return { ok: true, item: this.items.splice(i, 1)[0] };
    }
    move(uid, x, y, rotation) {
      const it = this.items.find((i) => i.uid === uid);
      if (!it) return { ok: false, reason: "找不到" };
      if (this.getDef(it.id)?.type === "bag" && !this.isBagEmpty(uid)) {
        return { ok: false, reason: "背包内仍有物品，请先移出再移动" };
      }
      const chk = this.canPlace(it.id, x, y, rotation === undefined ? it.rotation : rotation, uid);
      if (!chk.ok) return chk;
      it.x = x; it.y = y;
      if (rotation !== undefined) it.rotation = rotation;
      return { ok: true, item: it };
    }
    rotate(uid) {
      const it = this.items.find((i) => i.uid === uid);
      if (!it) return { ok: false, reason: "找不到" };
      return this.move(uid, it.x, it.y, (it.rotation + 1) % 4);
    }

    // ============ 5. 并查集连通分组（复刻 findConnectedBagGroups）============
    connectedGroups() {
      const parent = new Map();
      this.items.forEach((it) => parent.set(it.uid, it.uid));
      function find(k) { while (parent.get(k) !== k) { parent.set(k, parent.get(parent.get(k))); k = parent.get(k); } return k; }
      function union(a, b) { const pa = find(a), pb = find(b); if (pa !== pb) parent.set(pa, pb); }

      // 格子 -> 背包 uid（只有 bag 类型参与）
      const cellToUid = new Map();
      for (const it of this.items) {
        if (this.getDef(it.id)?.type !== "bag") continue;
        for (const c of this.absoluteCells(it)) cellToUid.set(this.grid.key(c.x, c.y), it.uid);
      }
      for (const [key, uid] of cellToUid) {
        const [x, y] = key.split(",").map(Number);
        for (const nk of [this.grid.key(x + 1, y), this.grid.key(x - 1, y), this.grid.key(x, y + 1), this.grid.key(x, y - 1)]) {
          const nu = cellToUid.get(nk);
          if (nu && nu !== uid) union(uid, nu);
        }
      }
      const groups = new Map();
      for (const it of this.items) {
        if (this.getDef(it.id)?.type !== "bag") continue;
        const root = find(it.uid);
        if (!groups.has(root)) groups.set(root, []);
        groups.get(root).push(it);
      }
      return [...groups.values()];
    }

    // ============ 6. 轮廓 / 球道（复刻 calculateOuterContour）============
    contourOfGroup(group) {
      const grid = new Set();
      let minX = 999, minY = 999;
      for (const bag of group) {
        for (const c of this.absoluteCells(bag)) {
          grid.add(this.grid.key(c.x, c.y));
          if (c.y < minY || (c.y === minY && c.x < minX)) { minX = c.x; minY = c.y; }
        }
      }
      if (!grid.size) return [];
      const isBag = (x, y) => grid.has(this.grid.key(x, y));
      const path = []; let hx = minX, hy = minY, facing = 1, steps = 0;
      do {
        let edge = null;
        if (facing === 1) edge = { x: hx, y: hy, side: 0 };
        else if (facing === 2) edge = { x: hx - 1, y: hy, side: 1 };
        else if (facing === 3) edge = { x: hx - 1, y: hy - 1, side: 2 };
        else if (facing === 0) edge = { x: hx, y: hy - 1, side: 3 };
        if (edge) path.push(edge);
        if (facing === 1) hx++; else if (facing === 2) hy++; else if (facing === 3) hx--; else hy--;
        let nf = -1;
        if (facing === 1) { if (!isBag(hx, hy)) nf = 2; else if (!isBag(hx, hy - 1)) nf = 1; else nf = 0; }
        else if (facing === 2) { if (!isBag(hx - 1, hy)) nf = 3; else if (!isBag(hx, hy)) nf = 2; else nf = 1; }
        else if (facing === 3) { if (!isBag(hx - 1, hy - 1)) nf = 0; else if (!isBag(hx - 1, hy)) nf = 3; else nf = 2; }
        else { if (!isBag(hx, hy - 1)) nf = 1; else if (!isBag(hx - 1, hy - 1)) nf = 0; else nf = 3; }
        facing = nf; steps++;
      } while ((hx !== minX || hy !== minY || facing !== 1) && steps < 300);
      return path;
    }
    /** 所有球道 */
    allTracks() {
      return this.connectedGroups().map((g) => this.contourOfGroup(g)).filter((c) => c.length);
    }
    /** 边的中点（像素无关，格子单位）—— 复刻 getEdgeMidpointTile */
    static edgeMid(e) {
      if (e.side === 0) return { x: e.x + 0.5, y: e.y };
      if (e.side === 1) return { x: e.x + 1, y: e.y + 0.5 };
      if (e.side === 2) return { x: e.x + 0.5, y: e.y + 1 };
      return { x: e.x, y: e.y + 0.5 };
    }

    /** buff 拓扑：只统计上层物品之间的接线（复刻 calculateBattleTopology 的核心） */
    buffTopology() {
      const owner = new Map();
      for (const it of this.items) {
        if (this.getDef(it.id)?.type === "bag") continue;
        for (const c of this.absoluteCells(it)) owner.set(this.grid.key(c.x, c.y), it.uid);
      }
      const adds = []; // {from, to, buffType}
      for (const it of this.items) {
        if (this.getDef(it.id)?.type === "bag") continue;
        for (const b of this.absoluteBuffs(it)) {
          const target = owner.get(this.grid.key(b.x, b.y));
          if (target && target !== it.uid) adds.push({ from: it.uid, to: target, buffType: b.buffType });
        }
      }
      return adds;
    }

    // ============ 7. 存档（复刻 saveData 的 bags/items 结构）============
    serialize() {
      return {
        gridW: this.grid.w, gridH: this.grid.h,
        unlocked: this.grid.unlocked ? [...this.grid.unlocked] : null,
        bags: this.items.filter((i) => this.getDef(i.id)?.type === "bag").map(this._clone),
        items: this.items.filter((i) => this.getDef(i.id)?.type !== "bag").map(this._clone),
      };
    }
    _clone(it) { return { uid: it.uid, id: it.id, x: it.x, y: it.y, rotation: it.rotation }; }
    static deserialize(data, defs) {
      const grid = new Grid(data.gridW, data.gridH, data.unlocked ? new Set(data.unlocked) : null);
      const inv = new Inventory(grid, defs);
      [...(data.bags || []), ...(data.items || [])].forEach((it) => inv.items.push({ ...it }));
      return inv;
    }
  }

  global.InvCore = { ItemDefs, parsePattern, getGeometry, rotateCell, Grid, Inventory };
})(typeof window !== "undefined" ? window : globalThis);
