/*
 * 物品合成系统核心 —— 从《背包地牢》逆向重建
 * 对标真实源码：heavy_greatsword.recipe(@9215) / lucky_bag.recipe(@8815)
 *                unlock 条件(@8818) / refreshShop(@64535)
 *
 * 设计要点：配方是纯数据，引擎只认数据不认具体物品。加配方 = 加一行表。
 */
(function (global) {
  "use strict";

  // ============ 1. 物品库（数据表）============
  const RARITY = { common: "普通", rare: "稀有", epic: "史诗", legendary: "传说" };
  const ITEMS = {
    // 基础材料
    iron_ore:      { id: "iron_ore", name: "铁矿", rarity: "common", kind: "material", color: "#8b949e" },
    wood:          { id: "wood", name: "木头", rarity: "common", kind: "material", color: "#8b6b4a" },
    cloth:         { id: "cloth", name: "布料", rarity: "common", kind: "material", color: "#c9d1d9" },
    coin:          { id: "coin", name: "幸运币", rarity: "common", kind: "material", color: "#d29922" },
    strength_emble: { id: "strength_emble", name: "力量徽章", rarity: "rare", kind: "material", color: "#bc8cff" },
    soul_essence:  { id: "soul_essence", name: "灵魂精华", rarity: "epic", kind: "material", color: "#a371f7" },
    // 产物
    iron_sword:    { id: "iron_sword", name: "铁剑", rarity: "common", kind: "weapon", color: "#d29922" },
    leather_bag:   { id: "leather_bag", name: "布包", rarity: "common", kind: "bag", color: "#388bfd" },
    greatsword:    { id: "greatsword", name: "厚重大剑", rarity: "rare", kind: "weapon", color: "#bc8cff" },
    lucky_bag:     { id: "lucky_bag", name: "幸运之袋", rarity: "rare", kind: "bag", color: "#3fb950" },
    torch:         { id: "torch", name: "火把", rarity: "common", kind: "weapon", color: "#f0883e" },
    blood_orb:     { id: "blood_orb", name: "血球", rarity: "epic", kind: "relic", color: "#f85149" },
    demon_blade:   { id: "demon_blade", name: "亵渎圣剑", rarity: "legendary", kind: "weapon", color: "#f85149" },
  };

  // ============ 2. 配方表（纯数据）============
  // inputs: {itemId: count}   output: {itemId, count}
  // unlock: {achievement?:string, minLevel?:number}  可选解锁条件
  const RECIPES = [
    { id: "r_iron_sword", inputs: { iron_ore: 2 }, output: { id: "iron_sword", count: 1 },
      desc: "2 铁矿 → 铁剑", category: "weapon" },
    { id: "r_torch", inputs: { wood: 1, cloth: 1 }, output: { id: "torch", count: 1 },
      desc: "木+布 → 火把", category: "weapon" },
    { id: "r_leather_bag", inputs: { cloth: 3 }, output: { id: "leather_bag", count: 1 },
      desc: "3 布 → 布包", category: "bag" },
    { id: "r_greatsword", inputs: { strength_emble: 1, iron_sword: 1 }, output: { id: "greatsword", count: 1 },
      desc: "力量徽章+铁剑 → 厚重大剑", category: "weapon" },
    { id: "r_lucky_bag", inputs: { leather_bag: 1, coin: 2 }, output: { id: "lucky_bag", count: 1 },
      desc: "布包+2幸运币 → 幸运之袋", category: "bag",
      unlock: { achievement: "RELIC_FULL" }, desc2: "需成就：遗物收藏家" },
    { id: "r_blood_orb", inputs: { soul_essence: 2, iron_ore: 1 }, output: { id: "blood_orb", count: 1 },
      desc: "2灵魂精华+铁矿 → 血球", category: "relic" },
    { id: "r_demon_blade", inputs: { greatsword: 1, blood_orb: 1, soul_essence: 3 }, output: { id: "demon_blade", count: 1 },
      desc: "大剑+血球+3精华 → 亵渎圣剑", category: "weapon",
      unlock: { minLevel: 10 }, desc2: "需等级 10" },
  ];

  // ============ 3. 材料库存 ============
  class Stock {
    constructor(initial) { this.counts = { ...(initial || {}) }; }
    get(id) { return this.counts[id] || 0; }
    has(id, n) { return this.get(id) >= n; }
    /** 检查是否够一组配方材料 */
    canAfford(inputs, times) {
      times = times || 1;
      for (const [id, n] of Object.entries(inputs)) {
        if (this.get(id) < n * times) return false;
      }
      return true;
    }
    /** 消耗，返回缺什么 */
    consume(inputs, times) {
      times = times || 1;
      if (!this.canAfford(inputs, times)) return { ok: false, reason: "材料不足" };
      for (const [id, n] of Object.entries(inputs)) this.counts[id] = this.get(id) - n * times;
      return { ok: true };
    }
    add(id, n) { this.counts[id] = this.get(id) + (n || 1); }
    serialize() { return { ...this.counts }; }
    static deserialize(data) { return new Stock(data); }
  }

  // ============ 4. 合成引擎 ============
  class CraftingEngine {
    constructor(opts) {
      opts = opts || {};
      this.items = opts.items || ITEMS;
      this.recipes = opts.recipes || RECIPES;
      this.stock = opts.stock instanceof Stock ? opts.stock : new Stock(opts.stock);
      this.achievements = new Set(opts.achievements || []);
      this.level = opts.level || 99;
      this.history = []; // 撤销栈
      this._byId = new Map(this.recipes.map((r) => [r.id, r]));
    }

    getRecipe(id) { return this._byId.get(id); }

    /** 检查配方是否满足解锁条件 */
    isUnlocked(recipe) {
      if (!recipe.unlock) return true;
      const u = recipe.unlock;
      if (u.achievement && !this.achievements.has(u.achievement)) return false;
      if (u.minLevel && this.level < u.minLevel) return false;
      return true;
    }
    unlockReason(recipe) {
      if (!recipe.unlock) return "";
      const u = recipe.unlock;
      if (u.achievement && !this.achievements.has(u.achievement)) return "需成就：" + u.achievement;
      if (u.minLevel && this.level < u.minLevel) return "需等级 " + u.minLevel;
      return "";
    }

    /** 检查某个配方能否合成，返回详细原因 */
    canCraft(recipeId, times) {
      if (times === undefined) times = 1;
      if (!Number.isInteger(times) || times <= 0) return { ok: false, reason: "合成次数必须是正整数" };
      const r = this.getRecipe(recipeId);
      if (!r) return { ok: false, reason: "无此配方" };
      if (!this.isUnlocked(r)) return { ok: false, reason: this.unlockReason(r) };
      if (!this.stock.canAfford(r.inputs, times)) {
        const missing = Object.entries(r.inputs)
          .map(([id, n]) => ({ id, need: n * times, have: this.stock.get(id) }))
          .filter((m) => m.have < m.need);
        return { ok: false, reason: "材料不足", missing };
      }
      return { ok: true };
    }

    /** 执行一次合成 */
    craft(recipeId, times) {
      if (times === undefined) times = 1;
      const chk = this.canCraft(recipeId, times);
      if (!chk.ok) return chk;
      const r = this.getRecipe(recipeId);
      const snapshot = this.stock.serialize();
      const consumed = Object.fromEntries(Object.entries(r.inputs).map(([id, n]) => [id, n * times]));
      const produced = { [r.output.id]: r.output.count * times };
      this.stock.consume(r.inputs, times);
      this.stock.add(r.output.id, r.output.count * times);
      const record = {
        recipeId, times, at: Date.now(),
        consumed,
        produced,
        _snapshot: snapshot,
      };
      this.history.push(record);
      return { ok: true, record, produced, consumed };
    }

    /** 批量合成：尽可能多地做 */
    craftMax(recipeId) {
      const r = this.getRecipe(recipeId);
      if (!r) return { ok: false, reason: "无此配方" };
      if (!this.isUnlocked(r)) return { ok: false, reason: this.unlockReason(r) };
      let max = Infinity;
      for (const [id, n] of Object.entries(r.inputs)) max = Math.min(max, Math.floor(this.stock.get(id) / n));
      if (max <= 0) return { ok: false, reason: "材料不足" };
      return this.craft(recipeId, max);
    }

    /** 撤销上一次合成（反序列化后无 _snapshot 时，按 consumed/produced 逆向回退，不再清空库存） */
    undo() {
      const rec = this.history.pop();
      if (!rec) return { ok: false, reason: "没有可撤销的操作" };
      if (rec._snapshot) {
        this.stock = Stock.deserialize(rec._snapshot);
        return { ok: true, undone: rec };
      }
      // 无快照时校验产物是否仍在库存中，再做逆向回滚
      if (!this.stock.canAfford(rec.produced, 1)) {
        this.history.push(rec);
        return { ok: false, reason: "产物已被消耗，无法撤销" };
      }
      this.stock.consume(rec.produced, 1);
      for (const [id, n] of Object.entries(rec.consumed || {})) this.stock.add(id, n);
      return { ok: true, undone: rec };
    }

    /** 列出所有配方及其当前状态 */
    listRecipes() {
      return this.recipes.map((r) => ({
        ...r,
        outputName: this.items[r.output.id]?.name || r.output.id,
        unlocked: this.isUnlocked(r),
        unlockReason: this.unlockReason(r),
        affordable: this.stock.canAfford(r.inputs, 1),
        canCraft: this.canCraft(r.id).ok,
      }));
    }

    /** 依赖解析：产出某物品需要哪些基础材料（递归展开） */
    resolveTree(itemId, seen) {
      seen = seen || new Set();
      if (seen.has(itemId)) return { itemId, cycle: true };
      seen.add(itemId);
      const recipe = this.recipes.find((r) => r.output.id === itemId);
      if (!recipe) return { itemId, isBase: true };
      const inputs = Object.entries(recipe.inputs).map(([id, n]) => ({
        id, count: n, sub: this.resolveTree(id, new Set(seen)),
      }));
      return { itemId, recipeId: recipe.id, inputs };
    }

    serialize() {
      return {
        stock: this.stock.serialize(),
        achievements: [...this.achievements],
        level: this.level,
        history: this.history.map(({ _snapshot, ...rest }) => rest),
      };
    }
    static deserialize(data, opts) {
      const engine = new CraftingEngine(opts || {});
      engine.stock = Stock.deserialize(data.stock || {});
      engine.achievements = new Set(data.achievements || []);
      engine.level = data.level || 1;
      engine.history = data.history || [];
      return engine;
    }
  }

  global.CraftCore = { RARITY, ITEMS, RECIPES, Stock, CraftingEngine };
})(typeof window !== "undefined" ? window : globalThis);
