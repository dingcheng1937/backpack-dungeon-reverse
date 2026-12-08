/* ============================================================
 * extract_original_assets.js —— 按需提取原版《背包地牢》游戏素材
 *
 * 原则：
 *   - 只提取 original_restore/ 实际启用的物品/包裹、第 1~10 层怪物、角色头像/立绘；
 *   - 解包目标为 original_restore/assets_local/（已加入 .gitignore，不提交 Git）；
 *   - 同时生成 original_restore/data/asset_manifest.js（ID/图片名 → 相对路径），
 *     若其他机器未解包素材，UI 自动降级为向量/色块兜底。
 *
 * 用法：
 *   node extract_original_assets.js          # 按需提取活跃池（推荐）
 *   node extract_original_assets.js --all    # 提取全部 536 件物品贴图
 * ============================================================ */
"use strict";

const fs = require("fs");
const path = require("path");
const ER = require("./reusable/lib/effect_registry.js");

const ROOT = __dirname;
const ASAR = "D:/Games/bbdl_112867/背包地牢/resources/app.asar";
const TREE_PATH = path.join(ROOT, "asar_tree.json");
const DATA_DIR = path.join(ROOT, "original_restore", "data");
const ASSETS_OUT = path.join(ROOT, "original_restore", "assets_local");
const ASAR_BASE_OFFSET = 3753204;

const extractAllItems = process.argv.includes("--all");

if (!fs.existsSync(ASAR) || !fs.existsSync(TREE_PATH)) {
  console.error("未找到本地 app.asar 或 asar_tree.json，跳过贴图提取（UI 将使用自动回退样式）。");
  process.exit(1);
}

const itemsData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "items_data.json"), "utf8"));
const charsData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "characters_data.json"), "utf8"));
const floorsData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "floors_and_monsters_data.json"), "utf8"));
const tree = JSON.parse(fs.readFileSync(TREE_PATH, "utf8"));

// 索引 asar 中 out/renderer/public/ 下的所有图片
const pubEntries = [];
(function walk(node, pre) {
  for (const [k, v] of Object.entries(node.files || {})) {
    const p = pre ? pre + "/" + k : k;
    if (v.files) walk(v, p);
    else if (p.startsWith("out/renderer/public/") && /\.(png|webp|jpg|jpeg)$/i.test(k)) {
      pubEntries.push({ path: p, base: k, size: v.size, off: Number(v.offset || 0) });
    }
  }
})(tree, "");

function findPublicAssetByExact(filename) {
  return pubEntries.find((e) => e.base === filename) || null;
}

function findPublicAssetByPrefix(chineseOrKeyName) {
  if (!chineseOrKeyName) return null;
  const prefix = `${chineseOrKeyName}-`;
  return (
    pubEntries.find((e) => e.base.startsWith(prefix) && /\.png$/i.test(e.base)) ||
    pubEntries.find((e) => e.base.startsWith(prefix)) ||
    null
  );
}

// 筛选本次还原活跃物品池（满足 EffectRegistry 9 类全字段 100% 深度支持，且属于通用或冒险家池 + 角色起始件 + 闭环配方）
const cov = ER.auditItemCoverage(itemsData.itemsById, { deep: true });
const supportedSet = new Set(cov.deepSupportedIds);

const enabledCharIds = new Set(
  Object.values(charsData).filter((c) => c.enabled).map((c) => c.id)
);

const activeItemIds = new Set();
// 1) 所有启用角色的初始物品必进池
for (const ch of Object.values(charsData)) {
  if (!ch.enabled) continue;
  for (const it of ch.initialItems || []) activeItemIds.add(it.id);
}
// 2) 全部 9 类深度 100% 支持的通用 + 启用角色专属物品（涵盖 7 大品类），按品类均衡纳入约 140~175 件真实物品
const CATEGORY_CAPS = {
  bag: 20,
  weapon: 40,
  defense: 20,
  accessory: 40,
  medium: 16,
  relic: 26,
  consumable: 22,
};
const catCounts = {};
for (const [id, def] of Object.entries(itemsData.itemsById)) {
  if (!extractAllItems && !supportedSet.has(id)) continue;
  if (def.exclusiveCharacterId && !enabledCharIds.has(def.exclusiveCharacterId)) {
    continue;
  }
  if (extractAllItems) {
    activeItemIds.add(id);
    continue;
  }
  const t = def.type || "weapon";
  const cap = CATEGORY_CAPS[t] || 20;
  catCounts[t] = (catCounts[t] || 0);
  if (catCounts[t] < cap || activeItemIds.has(id)) {
    activeItemIds.add(id);
    catCounts[t]++;
  }
}
// 3) 仅补齐“原料与产物均 100% 深度受支持”的闭环配方，保证零白板且合成链不断链
let changed = true;
while (changed) {
  changed = false;
  for (const r of itemsData.recipes) {
    const resDef = itemsData.itemsById[r.resultId];
    if (!resDef || (resDef.exclusiveCharacterId && !enabledCharIds.has(resDef.exclusiveCharacterId))) continue;
    const allDeepOk = supportedSet.has(r.resultId) && r.ingredients.every((id) => {
      const ingDef = itemsData.itemsById[id];
      return supportedSet.has(id) && (!ingDef.exclusiveCharacterId || enabledCharIds.has(ingDef.exclusiveCharacterId));
    });
    if (!allDeepOk) continue;
    const allIngsIn = r.ingredients.every((id) => activeItemIds.has(id));
    if (allIngsIn && !activeItemIds.has(r.resultId)) {
      activeItemIds.add(r.resultId);
      changed = true;
    }
    if (activeItemIds.has(r.resultId)) {
      for (const ing of r.ingredients) {
        if (!activeItemIds.has(ing)) {
          activeItemIds.add(ing);
          changed = true;
        }
      }
    }
  }
}

const fd = fs.openSync(ASAR, "r");
let extractedFiles = 0;
let totalBytes = 0;

function extractTo(entry, relDest) {
  const fullDest = path.join(ASSETS_OUT, relDest);
  fs.mkdirSync(path.dirname(fullDest), { recursive: true });
  if (!fs.existsSync(fullDest) || fs.statSync(fullDest).size !== entry.size) {
    const buf = Buffer.alloc(entry.size);
    fs.readSync(fd, buf, 0, entry.size, ASAR_BASE_OFFSET + entry.off);
    fs.writeFileSync(fullDest, buf);
  }
  extractedFiles++;
  totalBytes += entry.size;
  return `./assets_local/${relDest.replace(/\\/g, "/")}`;
}

const manifest = {
  items: {},
  monsters: {},
  characters: {},
  activeItemIds: [...activeItemIds].sort(),
};

// 原版 Vite 打包会对完全相同字节的图片去重（如探险者背包与 logo-DJ28-84D.png 合并，见 index-BMaoztIh.js:142913）
const ITEM_IMAGE_ALIASES = {
  探险者背包: "logo-DJ28-84D.png",
};

// 提取物品贴图
let itemMiss = 0;
for (const id of manifest.activeItemIds) {
  const def = itemsData.itemsById[id];
  if (!def) continue;
  const imgKey = def.image || def.name;
  const aliasFile = ITEM_IMAGE_ALIASES[imgKey] || ITEM_IMAGE_ALIASES[def.name] || ITEM_IMAGE_ALIASES[id];
  const hit =
    (aliasFile ? findPublicAssetByExact(aliasFile) : null) ||
    findPublicAssetByPrefix(imgKey) ||
    findPublicAssetByPrefix(def.name);
  if (hit) {
    const ext = path.extname(hit.base) || ".png";
    manifest.items[id] = extractTo(hit, `items/${id}${ext}`);
  } else {
    itemMiss++;
  }
}

// 提取 1~10 层怪物贴图
let monsterMiss = 0;
for (const [mName, m] of Object.entries(floorsData.monstersByName)) {
  const hit = findPublicAssetByPrefix(m.image) || findPublicAssetByPrefix(mName);
  if (hit) {
    const ext = path.extname(hit.base) || ".png";
    manifest.monsters[mName] = extractTo(hit, `monsters/${hit.base.split("-")[0]}${ext}`);
  } else {
    monsterMiss++;
  }
}

// 提取 5 名角色头像与全身立绘
for (const [cid, ch] of Object.entries(charsData)) {
  manifest.characters[cid] = {};
  if (ch.avatarAsset) {
    const hit = findPublicAssetByExact(ch.avatarAsset);
    if (hit) manifest.characters[cid].avatar = extractTo(hit, `characters/${cid}_avatar${path.extname(hit.base)}`);
  }
  if (ch.fullBodyAsset) {
    const hit = findPublicAssetByExact(ch.fullBodyAsset);
    if (hit) manifest.characters[cid].fullBody = extractTo(hit, `characters/${cid}_full${path.extname(hit.base)}`);
  }
}

fs.closeSync(fd);

// 写入 manifest（.json + .js）
const jsonStr = JSON.stringify(manifest, null, 2);
fs.writeFileSync(path.join(DATA_DIR, "asset_manifest.json"), jsonStr, "utf8");
fs.writeFileSync(
  path.join(DATA_DIR, "asset_manifest.js"),
  `/* Auto-generated by extract_original_assets.js */\n(function (root) {\n  const data = ${jsonStr};\n  if (typeof module === "object" && module.exports) module.exports = data;\n  root.OriginalData = root.OriginalData || {};\n  root.OriginalData.ASSET_MANIFEST = data;\n})(typeof window !== "undefined" ? window : globalThis);\n`,
  "utf8"
);

console.log("=== extract_original_assets.js 完成 ===");
console.log(`  活跃物品池: ${manifest.activeItemIds.length} 件 (贴图命中 ${Object.keys(manifest.items).length}, 缺 ${itemMiss})`);
console.log(`  1~10层怪物: ${Object.keys(manifest.monsters).length} 种 (缺 ${monsterMiss})`);
console.log(`  角色立绘: ${Object.keys(manifest.characters).length} 名`);
console.log(`  总提取文件: ${extractedFiles} 个 | 本地占用: ${(totalBytes / 1024 / 1024).toFixed(1)} MB (已在 .gitignore 忽略)`);
