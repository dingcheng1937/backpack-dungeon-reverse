// 从逆向出的 Vite bundle 中抽取真实物品表（对象字面量），用于 DEMO 案例数据
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const src = fs.readFileSync(
  path.join(__dirname, "reverse_fmt", "containerResize-D1RrDUGu.js"),
  "utf8"
);

// 预先提取源码中的顶层大写字符串常量（如 ABYSSAL_STELE_ITEM_ID = "abyssal_stele"），
// 避免 vm 沙箱 Proxy 把常量名原样当成值污染物品 id 与合成配方
const extractedConsts = {};
for (const m of src.matchAll(/const\s+([A-Z][A-Z0-9_]*)\s*=\s*["']([^"']+)["']\s*;/g)) {
  extractedConsts[m[1]] = m[2];
}
console.log(`已从源码预解析常量: ${Object.keys(extractedConsts).length} 个`);

function extractObject(varName) {
  const marker = `const ${varName} = {`;
  const at = src.indexOf(marker);
  if (at < 0) throw new Error("未找到 " + varName);
  let i = at + marker.length - 1; // 指向 '{'
  let depth = 0, quote = null, esc = false;
  for (; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (esc) { esc = false; continue; }
      if (c === "\\") { esc = true; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth === 0) { i++; break; } }
  }
  let body = src.slice(at + marker.length - 1, i);
  // 模板字符串里的 ${...} 是游戏文案占位符（如 ${3}），转义成字面量避免被 eval 执行
  body = body.replace(/\$\{/g, "\\${");
  // 物品表引用了外部常量（ACHIEVEMENT_KEYS / priestessOnly / rangerOnly 等）。
  // 优先命中预解析的真实字符串常量，其余自由标识符用 Proxy 兜底。
  const seedTarget = Object.assign({}, extractedConsts, {
    ALL_TRIGGER_COUNT_SOURCE_TYPES: [], // 该常量参与 .filter()
  });
  const sandbox = new Proxy(seedTarget, {
    get: (t, k) => (k in t ? t[k] : String(k)),
    has: () => true,
  });
  vm.createContext(sandbox);
  vm.runInContext(`__result = (${body});`, sandbox);
  return sandbox.__result;
}

const tables = ["BagItems", "WeaponItems", "DefenseItems", "AccessoryItems", "MediumItems", "RelicItems", "ConsumableItems"];
const result = {};
for (const name of tables) {
  try {
    const obj = extractObject(name);
    result[name] = obj;
    console.log(`${name}: ${Object.keys(obj).length} 项`);
  } catch (e) {
    console.log(`${name}: 抽取失败 - ${e.message.slice(0, 120)}`);
  }
}

const outDir = path.join(__dirname, "reusable", "case_data");
fs.mkdirSync(outDir, { recursive: true });
const itemsJsonStr = JSON.stringify(result, null, 2);
fs.writeFileSync(path.join(outDir, "real_items.json"), itemsJsonStr);
fs.writeFileSync(path.join(outDir, "real_items.js"), `window.REAL_ITEMS = ${itemsJsonStr};\n`);

// 同时把真实存档快照精简为案例（只留与通用模块相关的字段）
const save = JSON.parse(fs.readFileSync(path.join(__dirname, "saveData_decoded.json"), "utf8"));
const needed = [
  "seed", "ascensionLevel", "ascensionModifiers", "counterValues", "nightmareChallenge",
  "bags", "items", "relics", "temporaryItems", "storage", "playerStatuses",
  "playerMaxHealth", "playerHealth", "gold", "shopItems", "unlockedGridCells",
  "ballTrackIndex", "ballEdgeIndex", "currentFloor", "currentStageIndex", "gameMode"
];
const snapshot = {};
for (const k of needed) if (k in save) snapshot[k] = save[k];
const saveJsonStr = JSON.stringify(snapshot, null, 2);
fs.writeFileSync(path.join(outDir, "real_save.json"), saveJsonStr);
fs.writeFileSync(path.join(outDir, "real_save.js"), `window.REAL_SAVE = ${saveJsonStr};\n`);

const recipeCount = Object.values(result).reduce(
  (n, tbl) => n + Object.values(tbl).filter((d) => Array.isArray(d.recipe) && d.recipe.length > 0).length,
  0
);
console.log("案例数据已写入 reusable/case_data/（含 .json 与 .js 浏览器版）");
console.log("物品表总计:", Object.values(result).reduce((n, t) => n + Object.keys(t).length, 0), "条，含真实配方:", recipeCount, "条");
