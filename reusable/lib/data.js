/* ============================================================
 * data.js —— 真实游戏数据加载器（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   DEMO 要"用真实数据说话"，但不能把 536 条物品定义硬编码进页面。
 *   这个加载器负责把 case_data/ 下的两个 JSON 转成页面能用的结构：
 *     - 物品表：按 id 查定义、按类型分组
 *     - 存档快照：还原出带真实坐标的背包/物品实例
 *
 * 数据来自逆向出来的真实游戏文件（不是我编的示例）：
 *   case_data/real_items.json —— 从 containerResize-D1RrDUGu.js 抽出的 536 条物品定义
 *   case_data/real_save.json  —— 从 SavesDir/gameSave_saveData.json 解出的真实存档快照
 *
 * 用法（浏览器）：
 *   <script src="../case_data/real_items.js"></script>  // 全局 REAL_ITEMS
 *   <script src="../case_data/real_save.js"></script>   // 全局 REAL_SAVE
 *   <script src="../lib/data.js"></script>
 *   const db = DataKit.fromGlobals();
 *   db.item("frenzy_sword").shapePattern
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.DataKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  // 从全局对象构造；也可直接传 JSON 对象（Node 测试用）
  function fromGlobals(itemsJson, saveJson) {
    const items = itemsJson || (typeof REAL_ITEMS !== "undefined" ? REAL_ITEMS : null);
    const save = saveJson || (typeof REAL_SAVE !== "undefined" ? REAL_SAVE : null);
    const all = {};
    for (const table of Object.values(items || {})) Object.assign(all, table);

    return {
      raw: items,
      all,
      item(id) { return all[id] || null; },
      types() { return Object.keys(items || {}); },
      byType(type) { return Object.keys(items?.[type] || {}); },
      save,
      // 真实存档里的背包/物品实例（含 uid/x/y/rotation/type）
      instances() { return [...(save?.bags || []), ...(save?.items || []), ...(save?.relics || [])]; },
      bags() { return save?.bags || []; },
      itemsOnGrid() { return save?.items || []; },
      relics() { return save?.relics || []; },
      seed() { return save?.seed; },
      shop() { return save?.shopItems || []; },
      // 物品定义 + 实例合成"几何输入"，直接喂给 ShapeKit
      geometryOf(inst, ShapeKit) {
        const def = all[inst.id];
        if (!def || !ShapeKit) return null;
        const geom = ShapeKit.geometry(def.shapePattern, inst.rotation || 0, inst.x, inst.y);
        return { ...geom, uid: inst.uid, id: inst.id, name: def.name, type: inst.type, rarity: def.rarity };
      },
    };
  }

  return { fromGlobals };
});
