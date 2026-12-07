import {
  a as createLucideIcon,
  bg as getPlayerStatusName,
  b7 as getEnemyStatusName,
  l as t,
  cf as itemTypeT,
  cg as tagT,
  aK as ItemDatabase,
  bw as resolveItemIdFromDisplayName,
  bf as itemT,
  o$ as damageTypeT,
  b as defineComponent,
  x as storeToRefs,
  v as useSettingStore,
  g as openBlock,
  h as createElementBlock,
  J as normalizeStyle,
  k as createBaseVNode,
  t as toDisplayString,
  m as createCommentVNode,
  c as computed,
  cT as formatCombatNumber,
  a1 as _export_sfc,
  y as watch,
  o as onMounted,
  e as onBeforeUnmount,
  ce as resolveDirective,
  n as createBlock,
  s as createVNode,
  T as Transition,
  w as withCtx,
  q as normalizeClass,
  I as withModifiers,
  u as unref,
  F as Fragment,
  j as renderList,
  ab as Package,
  a6 as withDirectives,
  a8 as vModelText,
  H as Teleport,
  r as ref,
  C as nextTick,
  ch as getItemImageUrl,
} from "./containerResize-D1RrDUGu.js";
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const GripVertical = createLucideIcon("grip-vertical", [
  ["circle", { cx: "9", cy: "12", r: "1", key: "1vctgf" }],
  ["circle", { cx: "9", cy: "5", r: "1", key: "hp0tcf" }],
  ["circle", { cx: "9", cy: "19", r: "1", key: "fkjjf6" }],
  ["circle", { cx: "15", cy: "12", r: "1", key: "1tmaij" }],
  ["circle", { cx: "15", cy: "5", r: "1", key: "19l28e" }],
  ["circle", { cx: "15", cy: "19", r: "1", key: "f4zoj3" }],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ScrollText = createLucideIcon("scroll-text", [
  ["path", { d: "M15 12h-5", key: "r7krc0" }],
  ["path", { d: "M15 8h-5", key: "1khuty" }],
  ["path", { d: "M19 17V5a2 2 0 0 0-2-2H4", key: "zz82l3" }],
  [
    "path",
    {
      d: "M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3",
      key: "1ph1d7",
    },
  ],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const X = createLucideIcon("x", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }],
]);
const ITEM_TYPE_SOURCE_KINDS = ["bag", "weapon", "medium", "accessory", "defense", "relic", "consumable", "special"];
const STATISTICS_SOURCE_TOP_LIMIT = 10;
const NON_ITEM_SOURCE_KINDS = /* @__PURE__ */ new Set(["fruit", "status", "enemy", "affix", "event", "other"]);
function isItemTypeSourceKind(kind) {
  return ITEM_TYPE_SOURCE_KINDS.includes(kind);
}
function isStatisticsSourceKind(kind) {
  return isItemTypeSourceKind(kind) || NON_ITEM_SOURCE_KINDS.has(kind);
}
function createEmptyStatSourceBreakdown() {
  return {
    totalDamageSources: {},
    physicalDamageSources: {},
    magicDamageSources: {},
    statusDamageSources: {},
    poisonDamageSources: {},
    criticalDamageSources: {},
    healSources: {},
    playerStatusSources: {},
    enemyStatusSources: {},
  };
}
function encodeStatisticsSourceKey(ref2) {
  return `${ref2.kind}:${ref2.id}`;
}
function decodeStatisticsSourceKey(key) {
  const separatorIndex = key.indexOf(":");
  if (separatorIndex <= 0) {
    return { kind: "other", id: key || "unknown" };
  }
  const kind = key.slice(0, separatorIndex);
  const id = key.slice(separatorIndex + 1) || "unknown";
  if (kind === "item") {
    return { kind: inferKindFromItemId(id), id };
  }
  if (isStatisticsSourceKind(kind)) {
    return { kind, id };
  }
  return { kind: "other", id: key };
}
function resolveItemIdFromOptions(options) {
  if (options?.itemId) {
    if (ItemDatabase[options.itemId]) return options.itemId;
    const fromDisplayName = resolveItemIdFromDisplayName(options.itemId);
    if (fromDisplayName) return fromDisplayName;
  }
  return resolveItemIdFromDisplayName(options?.sourceName);
}
function inferKindFromItemId(itemId) {
  const def = ItemDatabase[itemId];
  if (!def) return "other";
  if (def.tags?.includes("fruit")) return "fruit";
  return def.type;
}
function resolveStatisticsSource(options) {
  if (options?.kind && options.id) {
    return { kind: options.kind, id: options.id };
  }
  const itemId = resolveItemIdFromOptions(options);
  if (itemId) {
    return { kind: inferKindFromItemId(itemId), id: itemId };
  }
  const sourceName = options?.sourceName?.trim();
  if (sourceName) {
    if (getPlayerStatusName(sourceName) !== sourceName) {
      return { kind: "status", id: sourceName };
    }
    if (getEnemyStatusName(sourceName) !== sourceName) {
      return { kind: "status", id: sourceName };
    }
    if (sourceName === t("battleLog.playerLabel") || sourceName === t("battleLog.enemyLabel")) {
      return { kind: sourceName === t("battleLog.enemyLabel") ? "enemy" : "other", id: "battle_actor" };
    }
    return { kind: "other", id: sourceName };
  }
  return { kind: "other", id: "unknown" };
}
function addToStatSourceMap(map, ref2, amount) {
  const normalizedAmount = Math.floor(Number(amount));
  if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) return;
  const key = encodeStatisticsSourceKey(ref2);
  map[key] = (map[key] || 0) + normalizedAmount;
}
function addToStatusSourceMap(map, statusType, ref2, stacks) {
  if (!statusType || stacks <= 0) return;
  if (!map[statusType]) {
    map[statusType] = {};
  }
  addToStatSourceMap(map[statusType], ref2, stacks);
}
function mergeStatSourceMaps(target, source) {
  Object.entries(source ?? {}).forEach(([key, amount]) => {
    if (amount <= 0) return;
    target[key] = (target[key] || 0) + amount;
  });
}
function mergeStatusSourceMaps(target, source) {
  Object.entries(source ?? {}).forEach(([statusType, statusSources]) => {
    if (!target[statusType]) {
      target[statusType] = {};
    }
    mergeStatSourceMaps(target[statusType], statusSources);
  });
}
function mergeStatSourceBreakdown(target, source) {
  if (!source) return;
  mergeStatSourceMaps(target.totalDamageSources, source.totalDamageSources);
  mergeStatSourceMaps(target.physicalDamageSources, source.physicalDamageSources);
  mergeStatSourceMaps(target.magicDamageSources, source.magicDamageSources);
  mergeStatSourceMaps(target.statusDamageSources, source.statusDamageSources);
  mergeStatSourceMaps(target.poisonDamageSources, source.poisonDamageSources);
  mergeStatSourceMaps(target.criticalDamageSources, source.criticalDamageSources);
  mergeStatSourceMaps(target.healSources, source.healSources);
  mergeStatusSourceMaps(target.playerStatusSources, source.playerStatusSources);
  mergeStatusSourceMaps(target.enemyStatusSources, source.enemyStatusSources);
}
function getStatisticsSourceKindLabel(kind) {
  if (isItemTypeSourceKind(kind)) {
    return itemTypeT(kind);
  }
  if (kind === "fruit") {
    return tagT("fruit");
  }
  return t(`ui.dataOverview.sourceKind.${kind}`);
}
function resolveStatisticsSourceLabel(ref2) {
  if ((isItemTypeSourceKind(ref2.kind) || ref2.kind === "fruit") && ItemDatabase[ref2.id]) {
    return itemT(ref2.id, "name");
  }
  if (ref2.kind === "status") {
    const playerName = getPlayerStatusName(ref2.id);
    if (playerName !== ref2.id) return playerName;
    const enemyName = getEnemyStatusName(ref2.id);
    if (enemyName !== ref2.id) return enemyName;
  }
  if (ref2.id === "unknown" || ref2.id === "battle_actor") {
    return getStatisticsSourceKindLabel(ref2.kind);
  }
  return ref2.id;
}
function getTopStatSourceRows(sources, limit = STATISTICS_SOURCE_TOP_LIMIT) {
  return Object.entries(sources ?? {})
    .map(([key, value]) => {
      const ref2 = decodeStatisticsSourceKey(key);
      return {
        key,
        label: resolveStatisticsSourceLabel(ref2),
        value: Math.max(0, Math.floor(value || 0)),
        kind: ref2.kind,
      };
    })
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}
function cloneStatSourceBreakdown(breakdown) {
  const cloneMap = (map) => ({ ...map });
  const cloneStatusMap = (map) => Object.fromEntries(Object.entries(map).map(([statusType, statusSources]) => [statusType, cloneMap(statusSources)]));
  return {
    totalDamageSources: cloneMap(breakdown.totalDamageSources),
    physicalDamageSources: cloneMap(breakdown.physicalDamageSources),
    magicDamageSources: cloneMap(breakdown.magicDamageSources),
    statusDamageSources: cloneMap(breakdown.statusDamageSources),
    poisonDamageSources: cloneMap(breakdown.poisonDamageSources),
    criticalDamageSources: cloneMap(breakdown.criticalDamageSources),
    healSources: cloneMap(breakdown.healSources),
    playerStatusSources: cloneStatusMap(breakdown.playerStatusSources),
    enemyStatusSources: cloneStatusMap(breakdown.enemyStatusSources),
  };
}
const MAX_LOGS = 300;
function createBattleLogText(key, params) {
  return { key, params };
}
const battleLogText = createBattleLogText;
function resolveBattleLogDamageTypeText(damageType) {
  if (damageType === "burn") return t("battleLog.burnDamageType");
  if (damageType === "thorns") return t("battleLog.thornsDamageType");
  if (damageType === "fatigue") return t("battleLog.fatigueDamageType");
  if (damageType === "status") return t("battleLog.statusDamageType");
  if (damageType === "unknown") return t("battleLog.genericDamageType");
  if (damageType) return damageTypeT(damageType);
  return t("battleLog.genericDamageType");
}
function resolveBattleLogTextParam(param, depth = 0) {
  if (depth > 12) return "";
  if (param === null || param === void 0) return "";
  if (typeof param !== "object") return param;
  if ("key" in param && !("kind" in param)) return resolveBattleLogText(param, depth + 1);
  if (!("kind" in param)) return "";
  switch (param.kind) {
    case "i18n":
      return resolveBattleLogText({ key: param.key, params: param.params }, depth + 1);
    case "item":
      return itemT(param.itemId, "name");
    case "playerStatus":
      return getPlayerStatusName(param.statusId);
    case "enemyStatus":
      return getEnemyStatusName(param.statusId);
    case "damageType":
      return resolveBattleLogDamageTypeText(param.damageType);
    default:
      return "";
  }
}
function resolveBattleLogTextParams(params, depth = 0) {
  if (!params) return void 0;
  return Object.fromEntries(Object.entries(params).map(([key, value]) => [key, resolveBattleLogTextParam(value, depth)]));
}
function resolveBattleLogText(text, depth = 0) {
  if (typeof text === "string") return text;
  if (depth > 12) return text.key;
  return t(text.key, resolveBattleLogTextParams(text.params, depth));
}
function resolveBattleLogDisplayName(name, itemId) {
  return resolveBattleLogTextParam(createBattleLogDisplayNameParam(name, itemId)).toString();
}
function createBattleLogDisplayNameParam(name, itemId) {
  if (itemId && ItemDatabase[itemId]) {
    return { kind: "item", itemId };
  }
  const playerName = getPlayerStatusName(name);
  if (playerName !== name) return { kind: "playerStatus", statusId: name };
  const enemyName = getEnemyStatusName(name);
  if (enemyName !== name) return { kind: "enemyStatus", statusId: name };
  return name;
}
function resolveBattleLogEntry(entry) {
  return {
    ...entry,
    message: entry.messageI18n ? resolveBattleLogText(entry.messageI18n) : entry.message,
    itemName: entry.itemId ? resolveBattleLogDisplayName(entry.itemName ?? entry.itemId, entry.itemId) : entry.itemName,
    flow: entry.flow?.map((step) => ({
      ...step,
      label: step.labelI18n ? resolveBattleLogText(step.labelI18n) : step.label,
    })),
    details: entry.details?.map((detail) => ({
      ...detail,
      label: detail.labelI18n ? resolveBattleLogText(detail.labelI18n) : detail.label,
      value: detail.valueI18n ? resolveBattleLogText(detail.valueI18n) : detail.valueI18nParam !== void 0 ? resolveBattleLogTextParam(detail.valueI18nParam).toString() : detail.value,
    })),
  };
}
function normalizeNonNegativeNumber(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue <= 0) return 0;
  return numericValue;
}
function normalizeNonNegativeInteger(value) {
  return Math.floor(normalizeNonNegativeNumber(value));
}
function resolveLogSettlementDamage(finalDamage, options) {
  if (options?.isDodge) return 0;
  if (options?.postMitigationDamage !== void 0) {
    return normalizeNonNegativeNumber(options.postMitigationDamage);
  }
  if (options?.requestedDamage !== void 0) {
    return normalizeNonNegativeNumber(options.requestedDamage);
  }
  return finalDamage;
}
function normalizeWeaponStats(weapon) {
  return {
    ...weapon,
    totalDamage: normalizeNonNegativeNumber(weapon.totalDamage),
    hitCount: normalizeNonNegativeInteger(weapon.hitCount),
    critCount: normalizeNonNegativeInteger(weapon.critCount),
    missCount: normalizeNonNegativeInteger(weapon.missCount),
    triggerCount: normalizeNonNegativeInteger(weapon.triggerCount),
    dps: normalizeNonNegativeNumber(weapon.dps),
  };
}
function createEmptyBattleStatistics() {
  return {
    totalDamageDealt: 0,
    totalPhysicalDamageDealt: 0,
    totalMagicDamageDealt: 0,
    totalStatusDamageDealt: 0,
    totalPoisonDamageDealt: 0,
    totalCriticalDamageDealt: 0,
    totalHealReceived: 0,
    totalArmorGained: 0,
    totalDamageTaken: 0,
    enemyDodgeCount: 0,
    playerCritCount: 0,
    battleDuration: 0,
    enemyStatusApplied: {},
    playerStatusGained: {},
    weaponStats: /* @__PURE__ */ new Map(),
    sourceBreakdown: createEmptyStatSourceBreakdown(),
  };
}
function serializeBattleStatistics(stats) {
  return {
    ...stats,
    totalDamageDealt: normalizeNonNegativeNumber(stats.totalDamageDealt),
    totalPhysicalDamageDealt: normalizeNonNegativeNumber(stats.totalPhysicalDamageDealt),
    totalMagicDamageDealt: normalizeNonNegativeNumber(stats.totalMagicDamageDealt),
    totalStatusDamageDealt: normalizeNonNegativeNumber(stats.totalStatusDamageDealt),
    totalPoisonDamageDealt: normalizeNonNegativeNumber(stats.totalPoisonDamageDealt),
    totalCriticalDamageDealt: normalizeNonNegativeNumber(stats.totalCriticalDamageDealt),
    totalHealReceived: normalizeNonNegativeNumber(stats.totalHealReceived),
    totalArmorGained: normalizeNonNegativeNumber(stats.totalArmorGained),
    totalDamageTaken: normalizeNonNegativeNumber(stats.totalDamageTaken),
    enemyDodgeCount: normalizeNonNegativeInteger(stats.enemyDodgeCount),
    playerCritCount: normalizeNonNegativeInteger(stats.playerCritCount),
    battleDuration: normalizeNonNegativeNumber(stats.battleDuration),
    enemyStatusApplied: { ...stats.enemyStatusApplied },
    playerStatusGained: { ...stats.playerStatusGained },
    weaponStats: Array.from(stats.weaponStats.values()).map(normalizeWeaponStats),
    sourceBreakdown: cloneStatSourceBreakdown(stats.sourceBreakdown),
  };
}
function deserializeBattleStatistics(stats) {
  if (!stats) return createEmptyBattleStatistics();
  const empty = createEmptyBattleStatistics();
  return {
    ...empty,
    ...stats,
    totalDamageDealt: normalizeNonNegativeNumber(stats.totalDamageDealt),
    totalPhysicalDamageDealt: normalizeNonNegativeNumber(stats.totalPhysicalDamageDealt),
    totalMagicDamageDealt: normalizeNonNegativeNumber(stats.totalMagicDamageDealt),
    totalStatusDamageDealt: normalizeNonNegativeNumber(stats.totalStatusDamageDealt),
    totalPoisonDamageDealt: normalizeNonNegativeNumber(stats.totalPoisonDamageDealt),
    totalCriticalDamageDealt: normalizeNonNegativeNumber(stats.totalCriticalDamageDealt),
    totalHealReceived: normalizeNonNegativeNumber(stats.totalHealReceived),
    totalArmorGained: normalizeNonNegativeNumber(stats.totalArmorGained),
    totalDamageTaken: normalizeNonNegativeNumber(stats.totalDamageTaken),
    enemyDodgeCount: normalizeNonNegativeInteger(stats.enemyDodgeCount),
    playerCritCount: normalizeNonNegativeInteger(stats.playerCritCount),
    battleDuration: normalizeNonNegativeNumber(stats.battleDuration),
    enemyStatusApplied: { ...(stats.enemyStatusApplied ?? {}) },
    playerStatusGained: { ...(stats.playerStatusGained ?? {}) },
    weaponStats: new Map((stats.weaponStats ?? []).map((weapon) => [weapon.itemId, normalizeWeaponStats(weapon)])),
    sourceBreakdown: stats.sourceBreakdown ? cloneStatSourceBreakdown(stats.sourceBreakdown) : createEmptyStatSourceBreakdown(),
  };
}
class BattleLogManager {
  logs = [];
  statistics = createEmptyBattleStatistics();
  battleStartTime = 0;
  logDeferStack = [];
  /**
   * 将状态 key（如 'poison'）映射为显示名称（如 '中毒'），非状态 key 原样返回
   */
  resolveDisplayName(name, itemId) {
    return resolveBattleLogDisplayName(name, itemId);
  }
  resolveDisplayNameParam(name, itemId) {
    return createBattleLogDisplayNameParam(name, itemId);
  }
  createActorTargetRef(type) {
    return {
      type,
      id: type,
      name: t(type === "player" ? "battleLog.playerLabel" : "battleLog.enemyLabel"),
    };
  }
  createItemTargetRef(itemId, itemName) {
    if (!itemId || !ItemDatabase[itemId]) return void 0;
    return {
      type: "item",
      id: itemId,
      name: this.resolveDisplayName(itemName || itemId, itemId),
    };
  }
  createItemTargetRefFromDisplayName(name) {
    const itemId = resolveItemIdFromDisplayName(name);
    return itemId ? this.createItemTargetRef(itemId, name) : void 0;
  }
  createSourceItemTargetRef(source) {
    return source ? this.createItemTargetRef(source.id, source.name) : void 0;
  }
  compactTargetRefs(refs) {
    const result = [];
    const seen = /* @__PURE__ */ new Set();
    refs.forEach((ref2) => {
      if (!ref2?.id) return;
      const key = `${ref2.type}:${ref2.id}`;
      if (seen.has(key)) return;
      seen.add(key);
      result.push(ref2);
    });
    return result.length > 0 ? result : void 0;
  }
  /**
   * 开始战斗
   */
  startBattle(gameTime) {
    this.logs = [];
    this.statistics = this.createEmptyStatistics();
    this.battleStartTime = normalizeNonNegativeNumber(gameTime);
  }
  addLog(entry) {
    if (this.logDeferStack.length > 0) {
      this.logDeferStack[this.logDeferStack.length - 1].push(entry);
      return;
    }
    const overflow = this.logs.length - MAX_LOGS + 1;
    if (overflow > 0) {
      this.logs.splice(0, overflow);
    }
    this.logs.push(entry);
  }
  beginLogDefer() {
    this.logDeferStack.push([]);
  }
  endLogDefer() {
    return this.logDeferStack.pop() ?? [];
  }
  appendLogs(entries) {
    entries.forEach((entry) => this.addLog(entry));
  }
  createEmptyStatistics() {
    return createEmptyBattleStatistics();
  }
  createEntry(gameTime, type, message, extra = {}) {
    const messageI18n = typeof message === "string" ? void 0 : message;
    return {
      id: `${gameTime}-${Math.random()}`,
      time: gameTime,
      type,
      message: typeof message === "string" ? message : "",
      messageI18n,
      ...extra,
    };
  }
  getDamageTone(damageType) {
    if (damageType === "magic") return "magic";
    if (damageType === "poison" || damageType === "burn" || damageType === "status") return "status";
    return "damage";
  }
  buildDamageFlow(finalDamage, options, finalTone) {
    const flow = [];
    const normalizedFinalDamage = normalizeNonNegativeNumber(finalDamage);
    const requestedDamage = options.requestedDamage === void 0 ? void 0 : normalizeNonNegativeNumber(options.requestedDamage);
    const postMitigationDamage = "postMitigationDamage" in options && options.postMitigationDamage !== void 0 ? normalizeNonNegativeNumber(options.postMitigationDamage) : void 0;
    const armorBlocked = normalizeNonNegativeNumber(options.armorBlocked ?? 0);
    if (requestedDamage !== void 0) {
      flow.push({
        label: t("battleLog.flowBase"),
        labelI18n: battleLogText("battleLog.flowBase"),
        value: `${requestedDamage}`,
        tone: "muted",
      });
    }
    if (postMitigationDamage !== void 0 && postMitigationDamage !== requestedDamage) {
      flow.push({
        label: t("battleLog.flowAdjusted"),
        labelI18n: battleLogText("battleLog.flowAdjusted"),
        value: `${postMitigationDamage}`,
        tone: finalTone,
      });
    }
    if (armorBlocked > 0) {
      flow.push({
        label: t("battleLog.flowBlocked"),
        labelI18n: battleLogText("battleLog.flowBlocked"),
        value: `-${armorBlocked}`,
        tone: "armor",
      });
    }
    if (flow.length === 0 || flow[flow.length - 1]?.value !== `${normalizedFinalDamage}`) {
      flow.push({
        label: t("battleLog.flowFinal"),
        labelI18n: battleLogText("battleLog.flowFinal"),
        value: `${normalizedFinalDamage}`,
        tone: finalTone,
      });
    }
    return flow.length > 1 ? flow : void 0;
  }
  buildHealFlow(amount, options) {
    if (!options) return void 0;
    const requestedAmount = options.requestedAmount;
    const overflowedAmount = options.overflowedAmount ?? 0;
    if ((requestedAmount === void 0 || requestedAmount === amount) && overflowedAmount <= 0) {
      return void 0;
    }
    const flow = [];
    if (requestedAmount !== void 0) {
      flow.push({
        label: t("battleLog.flowRequestedHeal"),
        labelI18n: battleLogText("battleLog.flowRequestedHeal"),
        value: `${requestedAmount}`,
        tone: "muted",
      });
    }
    if (overflowedAmount > 0) {
      flow.push({
        label: t("battleLog.flowOverflow"),
        labelI18n: battleLogText("battleLog.flowOverflow"),
        value: `-${overflowedAmount}`,
        tone: "warning",
      });
    }
    if (flow.length > 0) {
      flow.push({
        label: t("battleLog.flowActualHeal"),
        labelI18n: battleLogText("battleLog.flowActualHeal"),
        value: `${amount}`,
        tone: "heal",
      });
    }
    return flow.length > 1 ? flow : void 0;
  }
  appendDetails(details, label, value, tone = "default") {
    if (!value) return;
    details.push({
      label: resolveBattleLogText(label),
      value: resolveBattleLogText(value),
      tone,
      labelI18n: typeof label === "string" ? void 0 : label,
      valueI18n: typeof value === "string" ? void 0 : value,
    });
  }
  appendHtmlDetails(details, label, values, tone = "default") {
    if (!values || values.length === 0) return;
    values.forEach((value) => {
      details.push({
        label: resolveBattleLogText(label),
        value,
        tone,
        html: true,
        labelI18n: typeof label === "string" ? void 0 : label,
      });
    });
  }
  appendNotes(details, notes) {
    if (!notes || notes.length === 0) return;
    notes.forEach((note) => {
      this.appendDetails(details, battleLogText("battleLog.detailNote"), note, "muted");
    });
  }
  buildDamageDetails(source, options) {
    if (!options && !source) return void 0;
    const details = [];
    const sourceName = options?.sourceName || source?.name;
    this.appendDetails(details, battleLogText("battleLog.detailTarget"), options?.targetName);
    this.appendDetails(details, battleLogText("battleLog.detailSource"), sourceName, "muted");
    this.appendDetails(details, battleLogText("battleLog.detailType"), battleLogText("battleLog.genericDamageType"), this.getDamageTone(options?.damageType));
    if (details.length > 0) {
      const typeDetail = details[details.length - 1];
      typeDetail.value = resolveBattleLogTextParam({ kind: "damageType", damageType: options?.damageType }).toString();
      typeDetail.valueI18n = void 0;
      typeDetail.valueI18nParam = { kind: "damageType", damageType: options?.damageType };
    }
    this.appendHtmlDetails(details, battleLogText("battleLog.detailBuff"), options?.buffs, "status");
    this.appendNotes(details, options?.notes);
    return details.length > 0 ? details : void 0;
  }
  buildHealDetails(source, options) {
    const details = [];
    const sourceName = options?.sourceName || source?.name;
    this.appendDetails(details, battleLogText("battleLog.detailTarget"), options?.targetName);
    this.appendDetails(details, battleLogText("battleLog.detailSource"), sourceName, "muted");
    this.appendNotes(details, options?.notes);
    return details.length > 0 ? details : void 0;
  }
  buildArmorDetails(options) {
    if (!options) return void 0;
    const details = [];
    this.appendDetails(details, battleLogText("battleLog.detailSource"), options.sourceName, "muted");
    if (options.currentArmor !== void 0) {
      this.appendDetails(details, battleLogText("battleLog.detailCurrentArmor"), `${options.currentArmor}`, "armor");
    }
    this.appendNotes(details, options.notes);
    return details.length > 0 ? details : void 0;
  }
  buildManaDetails(options) {
    if (!options) return void 0;
    const details = [];
    this.appendDetails(details, battleLogText("battleLog.detailSource"), options.sourceName, "muted");
    if (options.currentMana !== void 0) {
      this.appendDetails(details, battleLogText("battleLog.detailCurrentMana"), `${options.currentMana}`, "magic");
    }
    this.appendNotes(details, options.notes);
    return details.length > 0 ? details : void 0;
  }
  buildDamageTakenDetails(options) {
    if (!options) return void 0;
    const details = [];
    const notes = [...(options.notes || [])];
    if (options.bypassArmor) {
      notes.unshift(battleLogText("battleLog.notes.bypassArmor"));
    }
    this.appendDetails(details, battleLogText("battleLog.detailSource"), options.sourceName, "muted");
    this.appendDetails(details, battleLogText("battleLog.detailType"), battleLogText("battleLog.genericDamageType"), this.getDamageTone(options.damageType));
    if (details.length > 0) {
      const typeDetail = details[details.length - 1];
      typeDetail.value = resolveBattleLogTextParam({ kind: "damageType", damageType: options.damageType }).toString();
      typeDetail.valueI18n = void 0;
      typeDetail.valueI18nParam = { kind: "damageType", damageType: options.damageType };
    }
    this.appendNotes(details, notes);
    return details.length > 0 ? details : void 0;
  }
  /**
   * 更新战斗时长
   */
  updateDuration(gameTime) {
    this.statistics.battleDuration = normalizeNonNegativeNumber(gameTime - this.battleStartTime);
    this.updateDPS();
  }
  /**
   * 记录伤害
   */
  logDamage(gameTime, itemId, itemName, damage, isCrit, isDodge, source, buffs, side = "player", options) {
    const displayName = this.resolveDisplayName(itemName, itemId);
    const displayNameParam = this.resolveDisplayNameParam(itemName, itemId);
    const damageTypeParam = { kind: "damageType", damageType: options?.damageType };
    const damageTone = this.getDamageTone(options?.damageType);
    const finalDamage = normalizeNonNegativeNumber(damage);
    const displayDamage = resolveLogSettlementDamage(finalDamage, { ...options, isDodge });
    if (isDodge) {
      this.addLog(
        this.createEntry(gameTime, "dodge", battleLogText("battleLog.dodgeMessage", { name: displayNameParam }), {
          itemName: displayName,
          itemId,
          side,
          source,
          details: this.buildDamageDetails(source, { ...options, buffs }),
          targetRefs: this.compactTargetRefs([
            this.createActorTargetRef(side),
            this.createActorTargetRef(side === "player" ? "enemy" : "player"),
            this.createItemTargetRef(itemId, displayName),
            this.createSourceItemTargetRef(source),
          ]),
        }),
      );
      this.statistics.enemyDodgeCount++;
      this.updateWeaponStats(itemId, displayName, 0, false, true, true);
      return;
    }
    const logType = isCrit ? "crit" : "damage";
    const critParam = isCrit ? battleLogText("battleLog.critText") : "";
    this.addLog(
      this.createEntry(
        gameTime,
        logType,
        battleLogText("battleLog.damageMessage", {
          name: displayNameParam,
          crit: critParam,
          damage: displayDamage,
          type: damageTypeParam,
        }),
        {
          itemName: displayName,
          itemId,
          value: displayDamage,
          side,
          source,
          buffs: buffs && buffs.length > 0 ? buffs : void 0,
          flow: this.buildDamageFlow(finalDamage, { ...options, armorBlocked: options?.armorBlocked }, damageTone),
          details: this.buildDamageDetails(source, { ...options, buffs }),
          targetRefs: this.compactTargetRefs([
            this.createActorTargetRef(side),
            this.createActorTargetRef(side === "player" ? "enemy" : "player"),
            this.createItemTargetRef(itemId, displayName),
            this.createSourceItemTargetRef(source),
          ]),
        },
      ),
    );
    if (isCrit) {
      this.statistics.playerCritCount++;
    }
    this.updateWeaponStats(itemId, displayName, finalDamage, isCrit, false, true);
  }
  addStatusStacks(map, type, stacks) {
    if (!type || stacks <= 0) return;
    map[type] = (map[type] || 0) + stacks;
  }
  recordEnemyStatusApplied(type, stacks, source) {
    this.addStatusStacks(this.statistics.enemyStatusApplied, type, stacks);
    if (source) {
      addToStatusSourceMap(this.statistics.sourceBreakdown.enemyStatusSources, type, source, stacks);
    }
  }
  recordPlayerStatusGained(type, stacks, source) {
    this.addStatusStacks(this.statistics.playerStatusGained, type, stacks);
    if (source) {
      addToStatusSourceMap(this.statistics.sourceBreakdown.playerStatusSources, type, source, stacks);
    }
    if (type === "armor" && stacks > 0) {
      this.statistics.totalArmorGained += stacks;
    }
  }
  recordDamageDealt(amount, category, source, options) {
    const normalizedAmount = normalizeNonNegativeNumber(amount);
    if (normalizedAmount <= 0) return;
    const resolvedSource = source ?? resolveStatisticsSource();
    const breakdown = this.statistics.sourceBreakdown;
    this.statistics.totalDamageDealt += normalizedAmount;
    addToStatSourceMap(breakdown.totalDamageSources, resolvedSource, normalizedAmount);
    if (options?.isCrit) {
      this.statistics.totalCriticalDamageDealt += normalizedAmount;
      addToStatSourceMap(breakdown.criticalDamageSources, resolvedSource, normalizedAmount);
    }
    if (options?.isPoison) {
      this.statistics.totalPoisonDamageDealt += normalizedAmount;
      addToStatSourceMap(breakdown.poisonDamageSources, resolvedSource, normalizedAmount);
    }
    if (category === "magic") {
      this.statistics.totalMagicDamageDealt += normalizedAmount;
      addToStatSourceMap(breakdown.magicDamageSources, resolvedSource, normalizedAmount);
      return;
    }
    if (category === "status") {
      this.statistics.totalStatusDamageDealt += normalizedAmount;
      addToStatSourceMap(breakdown.statusDamageSources, resolvedSource, normalizedAmount);
      return;
    }
    this.statistics.totalPhysicalDamageDealt += normalizedAmount;
    addToStatSourceMap(breakdown.physicalDamageSources, resolvedSource, normalizedAmount);
  }
  recordHealReceived(amount, source) {
    const normalizedAmount = normalizeNonNegativeNumber(amount);
    if (normalizedAmount <= 0) return;
    this.statistics.totalHealReceived += normalizedAmount;
    addToStatSourceMap(this.statistics.sourceBreakdown.healSources, source ?? resolveStatisticsSource(), normalizedAmount);
  }
  recordDamageSource(itemId, itemName, damage, options) {
    const normalizedDamage = normalizeNonNegativeNumber(damage);
    if (normalizedDamage <= 0) return;
    const displayName = this.resolveDisplayName(itemName, itemId);
    this.updateWeaponStats(itemId, displayName, normalizedDamage, options?.isCrit || false, options?.isMiss || false, options?.isTrigger || false);
  }
  /**
   * 更新武器统计
   */
  updateWeaponStats(itemId, itemName, damage, isCrit, isMiss, isTrigger) {
    if (!this.statistics.weaponStats.has(itemId)) {
      this.statistics.weaponStats.set(itemId, {
        itemId,
        itemName,
        totalDamage: 0,
        hitCount: 0,
        critCount: 0,
        missCount: 0,
        triggerCount: 0,
        dps: 0,
      });
    }
    const stats = this.statistics.weaponStats.get(itemId);
    const normalizedDamage = normalizeNonNegativeNumber(damage);
    stats.totalDamage += normalizedDamage;
    if (normalizedDamage > 0) stats.hitCount++;
    if (isCrit) stats.critCount++;
    if (isMiss) stats.missCount++;
    if (isTrigger) stats.triggerCount++;
  }
  /**
   * 更新所有武器的DPS
   */
  updateDPS() {
    const duration = this.statistics.battleDuration;
    if (duration <= 0) {
      this.statistics.weaponStats.forEach((stats) => {
        stats.dps = 0;
      });
      return;
    }
    this.statistics.weaponStats.forEach((stats) => {
      stats.totalDamage = normalizeNonNegativeNumber(stats.totalDamage);
      stats.dps = stats.totalDamage / duration;
    });
  }
  /**
   * 记录治疗
   */
  logHeal(gameTime, itemName, itemId, amount, source, options, side = "player") {
    const displayName = this.resolveDisplayName(itemName, itemId);
    const displayNameParam = this.resolveDisplayNameParam(itemName, itemId);
    const normalizedAmount = normalizeNonNegativeNumber(amount);
    this.addLog(
      this.createEntry(gameTime, "heal", battleLogText("battleLog.healMessage", { name: displayNameParam, amount: normalizedAmount }), {
        itemName: displayName,
        itemId,
        value: normalizedAmount,
        side,
        source,
        flow: this.buildHealFlow(normalizedAmount, options),
        details: this.buildHealDetails(source, options),
        targetRefs: this.compactTargetRefs([this.createActorTargetRef(side), this.createItemTargetRef(itemId, displayName), this.createSourceItemTargetRef(source)]),
      }),
    );
    if (side === "player") {
      const healSource = resolveStatisticsSource({
        itemId,
        sourceName: options?.sourceName || source?.name,
      });
      this.recordHealReceived(normalizedAmount, healSource);
    }
  }
  /**
   * 记录护甲
   */
  logArmor(gameTime, itemName, itemId, amount, options) {
    const effectiveItemId = itemId || resolveItemIdFromDisplayName(itemName) || "";
    const displayName = this.resolveDisplayName(itemName, effectiveItemId);
    const displayNameParam = this.resolveDisplayNameParam(itemName, effectiveItemId);
    const isLoss = amount < 0;
    const normalizedAmount = isLoss ? Math.abs(amount) : normalizeNonNegativeNumber(amount);
    this.addLog(
      this.createEntry(
        gameTime,
        "armor",
        battleLogText(isLoss ? "battleLog.armorLostMessage" : "battleLog.armorMessage", {
          name: displayNameParam,
          amount: normalizedAmount,
        }),
        {
          itemName: displayName,
          itemId: effectiveItemId,
          value: normalizedAmount,
          side: "player",
          details: this.buildArmorDetails(options),
          targetRefs: this.compactTargetRefs([this.createActorTargetRef("player"), this.createItemTargetRef(effectiveItemId, displayName)]),
        },
      ),
    );
  }
  /**
   * 记录魔力
   */
  logMana(gameTime, itemName, itemId, amount, options) {
    const effectiveItemId = itemId || resolveItemIdFromDisplayName(itemName) || "";
    const displayName = this.resolveDisplayName(itemName, effectiveItemId);
    const displayNameParam = this.resolveDisplayNameParam(itemName, effectiveItemId);
    const isLoss = amount < 0;
    const normalizedAmount = isLoss ? Math.abs(amount) : normalizeNonNegativeNumber(amount);
    this.addLog(
      this.createEntry(
        gameTime,
        "mana",
        battleLogText(isLoss ? "battleLog.manaLostMessage" : "battleLog.manaMessage", {
          name: displayNameParam,
          amount: normalizedAmount,
        }),
        {
          itemName: displayName,
          itemId: effectiveItemId,
          value: normalizedAmount,
          side: "player",
          details: this.buildManaDetails(options),
          targetRefs: this.compactTargetRefs([this.createActorTargetRef("player"), this.createItemTargetRef(effectiveItemId, displayName)]),
        },
      ),
    );
  }
  /**
   * 记录受到伤害
   */
  logDamageTaken(gameTime, damage, options) {
    const damageTypeParam = { kind: "damageType", damageType: options?.damageType };
    const finalDamage = normalizeNonNegativeNumber(damage);
    const displayDamage = resolveLogSettlementDamage(finalDamage, options);
    const sourceName = options?.sourceName?.trim();
    const message = sourceName
      ? battleLogText("battleLog.damageTakenFromSourceMessage", {
          source: sourceName,
          damage: displayDamage,
          type: damageTypeParam,
        })
      : battleLogText("battleLog.damageTakenMessage", {
          damage: displayDamage,
          type: damageTypeParam,
        });
    this.addLog(
      this.createEntry(gameTime, "damage_taken", message, {
        value: displayDamage,
        side: "enemy",
        flow: this.buildDamageFlow(finalDamage, options || {}, this.getDamageTone(options?.damageType)),
        details: this.buildDamageTakenDetails(options),
        targetRefs: this.compactTargetRefs([this.createActorTargetRef("player"), this.createActorTargetRef("enemy")]),
      }),
    );
    this.statistics.totalDamageTaken += finalDamage;
  }
  formatTriggerChain(chain) {
    if (!chain || chain.length === 0) return void 0;
    return chain.join(" → ");
  }
  appendTriggerChainDetails(details, triggerChain) {
    const formatted = this.formatTriggerChain(triggerChain);
    if (!formatted) return;
    this.appendDetails(details, battleLogText("battleLog.detailTriggerChain"), formatted, "muted");
  }
  logBeastTideChainSummary(gameTime, mediumId, mediumName, chain) {
    const formattedChain = this.formatTriggerChain(chain);
    if (!formattedChain) return;
    const details = [];
    const nameParam = this.resolveDisplayNameParam(mediumName, mediumId);
    this.appendTriggerChainDetails(details, chain);
    this.addLog(
      this.createEntry(gameTime, "trigger", battleLogText("battleLog.beastTideChainSummary", { name: nameParam, count: 1 }), {
        itemName: mediumName,
        itemId: mediumId,
        side: "player",
        details: details.length > 0 ? details : void 0,
        targetRefs: this.compactTargetRefs([this.createActorTargetRef("player"), this.createItemTargetRef(mediumId, mediumName)]),
      }),
    );
  }
  logSpeedBoost(gameTime, itemId, itemName, boostPercent, durationSec, options) {
    const nameParam = this.resolveDisplayNameParam(itemName, itemId);
    const details = [];
    this.appendDetails(details, battleLogText("battleLog.detailSource"), options?.sourceName, "muted");
    const percentText = this.formatSignedPercent(boostPercent);
    const maxPercentText = this.formatSignedPercent(options?.maxPercent ?? boostPercent);
    const message = options?.isLoopBonus
      ? battleLogText("battleLog.speedBoostOnLoop", {
          name: nameParam,
          percent: percentText,
          max: maxPercentText,
        })
      : battleLogText("battleLog.speedBoostOnTrigger", {
          name: nameParam,
          percent: percentText,
          duration: durationSec,
        });
    this.addLog(
      this.createEntry(gameTime, "event", message, {
        itemName,
        itemId,
        side: "player",
        details: details.length > 0 ? details : void 0,
        targetRefs: this.compactTargetRefs([this.createActorTargetRef("player"), this.createItemTargetRef(itemId, itemName)]),
      }),
    );
  }
  formatSignedPercent(percent) {
    if (!Number.isFinite(percent)) return "0";
    const normalizedPercent = Object.is(percent, -0) ? 0 : percent;
    return normalizedPercent > 0 ? `+${normalizedPercent}` : `${normalizedPercent}`;
  }
  /**
   * 记录触发（媒介触发其他物品）
   * @param isRandom 是否为随机触发（如淘气妖精），日志格式会不同
   */
  logTrigger(gameTime, sourceItemId, sourceItemName, targetItemNames, triggerCount, isRandom = false, triggerChain) {
    let message;
    const details = [];
    const sourceNameParam = this.resolveDisplayNameParam(sourceItemName, sourceItemId);
    const formattedChain = this.formatTriggerChain(triggerChain);
    if (isRandom && formattedChain && triggerChain && triggerChain.length >= 2) {
      message = battleLogText("battleLog.triggerChainRandom", { chain: formattedChain });
    } else if (isRandom) {
      if (triggerCount <= 0) {
        message = battleLogText("battleLog.triggerRandomNone", { name: sourceNameParam });
      } else {
        message = battleLogText("battleLog.triggerRandomCount", { name: sourceNameParam, count: triggerCount });
      }
    } else {
      const targetText = targetItemNames.length > 0 ? targetItemNames.join("、") : battleLogText("battleLog.noTarget");
      message = battleLogText("battleLog.triggerTargets", { name: sourceNameParam, targets: targetText });
    }
    if (targetItemNames.length > 0 && !(isRandom && formattedChain && triggerChain && triggerChain.length >= 2)) {
      details.push({
        label: t("battleLog.detailTarget"),
        labelI18n: battleLogText("battleLog.detailTarget"),
        value: targetItemNames.join("、"),
        tone: "muted",
      });
    }
    if (triggerCount > 1) {
      details.push({
        label: t("battleLog.detailTriggerCount"),
        labelI18n: battleLogText("battleLog.detailTriggerCount"),
        value: `×${triggerCount}`,
        tone: "muted",
      });
    }
    if (!(isRandom && formattedChain && triggerChain && triggerChain.length >= 2)) {
      this.appendTriggerChainDetails(details, triggerChain);
    }
    this.addLog(
      this.createEntry(gameTime, "trigger", message, {
        itemName: sourceItemName,
        itemId: sourceItemId,
        side: "player",
        details: details.length > 0 ? details : void 0,
        targetRefs: this.compactTargetRefs([this.createActorTargetRef("player"), this.createItemTargetRef(sourceItemId, sourceItemName)]),
      }),
    );
    this.updateWeaponStats(sourceItemId, sourceItemName, 0, false, false, true);
  }
  /**
   * 记录死亡
   */
  logDeath(gameTime, isPlayer, options) {
    const cause = options?.cause;
    const damageTypeParam = { kind: "damageType", damageType: cause?.damageType };
    const sourceParam = cause?.sourceItemId ? { kind: "item", itemId: cause.sourceItemId } : cause?.sourceName || "";
    const targetParam = options?.targetName || battleLogText("battleLog.enemyLabel");
    const message =
      cause !== void 0
        ? isPlayer
          ? battleLogText("battleLog.playerDeathWithCause", {
              damage: cause.damage,
              type: damageTypeParam,
              causeType: battleLogText(`battleLog.deathCauseType.${cause.category}`),
              source: sourceParam,
            })
          : battleLogText("battleLog.enemyDefeatedWithCause", {
              target: targetParam,
              damage: cause.damage,
              type: damageTypeParam,
              source: sourceParam,
            })
        : battleLogText(isPlayer ? "battleLog.playerDeath" : "battleLog.enemyDefeated", {
            target: targetParam,
          });
    const details = [];
    if (cause?.finalDamage !== void 0 && cause.finalDamage !== cause.damage) {
      this.appendDetails(details, battleLogText("battleLog.detailFinalDamage"), `${cause.finalDamage}`, "damage");
    }
    if (cause && isPlayer) {
      this.appendDetails(details, battleLogText("battleLog.detailDeathCauseType"), battleLogText(`battleLog.deathCauseType.${cause.category}`), "muted");
    }
    this.addLog(
      this.createEntry(gameTime, "death", message, {
        side: isPlayer ? "enemy" : "player",
        details: details.length > 0 ? details : void 0,
        targetRefs: this.compactTargetRefs([this.createActorTargetRef(isPlayer ? "player" : "enemy")]),
      }),
    );
  }
  /**
   * 记录遗物效果触发
   */
  logRelicEffect(gameTime, relicName, effectDescription) {
    const relicItemId = resolveItemIdFromDisplayName(relicName);
    this.addLog(
      this.createEntry(gameTime, "relic", `<span class="font-bold text-purple-400">${relicName}</span> ${effectDescription}`, {
        itemName: relicName,
        itemId: relicItemId,
        side: "player",
        targetRefs: this.compactTargetRefs([this.createActorTargetRef("player"), this.createItemTargetRef(relicItemId, relicName)]),
      }),
    );
  }
  logLoopCounterTrigger(gameTime, itemId, itemName, triggerCount) {
    const displayName = this.resolveDisplayName(itemName, itemId);
    const displayNameParam = this.resolveDisplayNameParam(itemName, itemId);
    const normalizedCount = normalizeNonNegativeInteger(triggerCount);
    const details = [];
    this.appendDetails(details, battleLogText("battleLog.detailTriggerCount"), `×${normalizedCount}`, "status");
    this.addLog(
      this.createEntry(gameTime, "trigger", battleLogText("battleLog.loopCounterTrigger", { name: displayNameParam, count: normalizedCount }), {
        itemName: displayName,
        itemId,
        value: normalizedCount,
        side: "player",
        details: details.length > 0 ? details : void 0,
        targetRefs: this.compactTargetRefs([this.createActorTargetRef("player"), this.createItemTargetRef(itemId, displayName)]),
      }),
    );
  }
  logCounterIncrement(gameTime, itemId, itemName, amount, total, source) {
    const displayName = this.resolveDisplayName(itemName, itemId);
    const displayNameParam = this.resolveDisplayNameParam(itemName, itemId);
    const normalizedAmount = normalizeNonNegativeInteger(amount);
    const normalizedTotal = normalizeNonNegativeInteger(total);
    const sourceParam = source ? this.resolveDisplayNameParam(source.name, source.id) : battleLogText("battleLog.counterUnknownSource");
    const sourceDisplayName = source ? this.resolveDisplayName(source.name, source.id) : void 0;
    const details = [];
    this.appendDetails(details, battleLogText("battleLog.detailSource"), sourceDisplayName, "muted");
    this.appendDetails(details, battleLogText("battleLog.detailTarget"), displayName, "muted");
    this.appendDetails(details, battleLogText("battleLog.detailCounterAdded"), `+${normalizedAmount}`, "status");
    this.appendDetails(details, battleLogText("battleLog.detailCounterTotal"), `${normalizedTotal}`, "status");
    this.addLog(
      this.createEntry(
        gameTime,
        "counter",
        battleLogText("battleLog.counterIncrementMessage", {
          source: sourceParam,
          target: displayNameParam,
          amount: normalizedAmount,
          total: normalizedTotal,
        }),
        {
          itemName: displayName,
          itemId,
          value: normalizedAmount,
          side: "player",
          source,
          details: details.length > 0 ? details : void 0,
          targetRefs: this.compactTargetRefs([this.createActorTargetRef("player"), this.createItemTargetRef(itemId, displayName), this.createSourceItemTargetRef(source)]),
        },
      ),
    );
  }
  /**
   * 记录施加状态（含来源）
   */
  logStatusApplied(gameTime, statusName, stacks, target, sourceName, options) {
    this.logStatusChange(gameTime, statusName, stacks, target, sourceName, options, false);
  }
  /**
   * 记录移除状态层数（含来源）
   */
  logStatusRemoved(gameTime, statusName, stacks, target, sourceName, options) {
    this.logStatusChange(gameTime, statusName, stacks, target, sourceName, options, true);
  }
  logStatusChange(gameTime, statusName, stacks, target, sourceName, options, removed) {
    const statusDisplayParam = this.resolveDisplayNameParam(statusName);
    const targetLabel = target === "player" ? t("battleLog.playerLabel") : t("battleLog.enemyLabel");
    const targetLabelParam = battleLogText(target === "player" ? "battleLog.playerLabel" : "battleLog.enemyLabel");
    const effectiveSource = (sourceName || options?.sourceName || "").trim();
    const details = [];
    this.appendDetails(details, battleLogText("battleLog.detailTarget"), options?.targetName || targetLabel);
    this.appendDetails(details, battleLogText("battleLog.detailSource"), effectiveSource || void 0, "muted");
    this.appendNotes(details, options?.notes);
    const sourceItemRef = this.createItemTargetRefFromDisplayName(effectiveSource || void 0);
    const message = effectiveSource
      ? battleLogText(removed ? "battleLog.statusRemovedFromSource" : "battleLog.statusAppliedFromSource", {
          source: effectiveSource,
          target: targetLabelParam,
          stacks: Math.abs(stacks),
          status: statusDisplayParam,
        })
      : battleLogText(removed ? "battleLog.statusRemoved" : "battleLog.statusApplied", {
          target: targetLabelParam,
          stacks: Math.abs(stacks),
          status: statusDisplayParam,
        });
    this.addLog(
      this.createEntry(gameTime, "status", message, {
        side: target === "player" ? "enemy" : "player",
        details: details.length > 0 ? details : void 0,
        targetRefs: this.compactTargetRefs([this.createActorTargetRef(target), sourceItemRef]),
      }),
    );
  }
  logEvent(gameTime, message, options) {
    const details = [];
    this.appendDetails(details, battleLogText("battleLog.detailTarget"), options?.targetName);
    this.appendDetails(details, battleLogText("battleLog.detailSource"), options?.sourceName, "muted");
    this.appendTriggerChainDetails(details, options?.triggerChain);
    this.appendNotes(details, options?.notes);
    const sourceItemRef = this.createItemTargetRefFromDisplayName(options?.sourceName);
    this.addLog(
      this.createEntry(gameTime, "event", message, {
        side: options?.side,
        details: details.length > 0 ? details : void 0,
        targetRefs: this.compactTargetRefs([options?.side ? this.createActorTargetRef(options.side) : void 0, sourceItemRef]),
      }),
    );
  }
  /**
   * 获取所有日志
   */
  getLogs() {
    return this.logs.slice();
  }
  /**
   * 获取按 DPS 降序排列的武器 ID 列表
   */
  getWeaponIdsByDpsDesc() {
    return [...this.statistics.weaponStats.values()].sort((a, b) => b.totalDamage - a.totalDamage).map((s) => s.itemId);
  }
  /**
   * 获取统计数据
   */
  getStatistics() {
    return {
      ...this.statistics,
      enemyStatusApplied: { ...this.statistics.enemyStatusApplied },
      playerStatusGained: { ...this.statistics.playerStatusGained },
      weaponStats: new Map(Array.from(this.statistics.weaponStats.entries()).map(([itemId, stats]) => [itemId, { ...stats }])),
      sourceBreakdown: cloneStatSourceBreakdown(this.statistics.sourceBreakdown),
    };
  }
  /**
   * 清空日志
   */
  clear() {
    this.logs = [];
    this.statistics = this.createEmptyStatistics();
  }
}
const _hoisted_1$1 = { class: "pixel-progress-border" };
const _hoisted_2$1 = { class: "pixel-progress-bg" };
const _hoisted_3$1 = {
  key: 0,
  class: "pixel-progress-text",
};
const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "PixelProgress",
  props: {
    value: {},
    max: {},
    fillColor: { default: "#c62828" },
    fillColorLight: { default: "#ef5350" },
    borderColor: { default: "#1a1a2e" },
    bgColor: { default: "#0a0a14" },
    height: { default: 28 },
    showText: { type: Boolean, default: false },
    text: { default: "" },
    animated: { type: Boolean, default: true },
  },
  setup(__props) {
    const props = __props;
    const percentage = computed(() => {
      if (props.max <= 0) return 0;
      return Math.max(0, Math.min(100, (props.value / props.max) * 100));
    });
    const { scientificNotationDigits } = storeToRefs(useSettingStore());
    const displayText = computed(() => {
      if (props.text) return props.text;
      const formatNum = (n) => formatCombatNumber(n, scientificNotationDigits.value);
      return `${formatNum(Math.max(0, props.value))}/${formatNum(props.max)}`;
    });
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock(
          "div",
          {
            class: "pixel-progress",
            style: normalizeStyle({
              height: __props.height + "px",
              "--fill-color": __props.fillColor,
              "--fill-color-light": __props.fillColorLight,
              "--border-color": __props.borderColor,
              "--bg-color": __props.bgColor,
            }),
          },
          [
            createBaseVNode("div", _hoisted_1$1, [
              createBaseVNode("div", _hoisted_2$1, [
                createBaseVNode(
                  "div",
                  {
                    class: "pixel-progress-fill",
                    style: normalizeStyle({
                      width: percentage.value + "%",
                      // transitionDuration: animated && percentage > 0 ? '300ms' : '0ms',
                    }),
                  },
                  [...(_cache[0] || (_cache[0] = [createBaseVNode("div", { class: "pixel-progress-highlight" }, null, -1)]))],
                  4,
                ),
              ]),
            ]),
            __props.showText ? (openBlock(), createElementBlock("div", _hoisted_3$1, [createBaseVNode("span", null, toDisplayString(displayText.value), 1)])) : createCommentVNode("", true),
          ],
          4,
        )
      );
    };
  },
});
const PixelProgress = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-281a8ab8"]]);
const _hoisted_1 = { class: "flex items-center gap-1.5" };
const _hoisted_2 = { class: "text-md font-bold text-slate-200" };
const _hoisted_3 = {
  key: 0,
  class: "flex items-center gap-1",
};
const _hoisted_4 = ["title"];
const _hoisted_5 = {
  width: "16",
  height: "16",
  viewBox: "0 0 16 16",
  fill: "none",
};
const _hoisted_6 = {
  key: 0,
  x: "4",
  y: "4",
  width: "8",
  height: "8",
  rx: "0.5",
  fill: "currentColor",
};
const _hoisted_7 = {
  key: 1,
  x: "4",
  y: "4",
  width: "8",
  height: "3.5",
  rx: "0.5",
  fill: "currentColor",
};
const _hoisted_8 = {
  key: 2,
  x: "4",
  y: "8.5",
  width: "8",
  height: "3.5",
  rx: "0.5",
  fill: "currentColor",
};
const _hoisted_9 = {
  key: 0,
  class: "shrink-0 border-b border-slate-700 px-4 py-2",
};
const _hoisted_10 = { class: "flex max-h-48 flex-col gap-2 overflow-y-auto" };
const _hoisted_11 = { class: "flex-1 text-slate-200 font-semibold w-16 truncate" };
const _hoisted_12 = { class: "flex-[0_0_30%]" };
const _hoisted_13 = { class: "text-slate-400 whitespace-nowrap" };
const _hoisted_14 = { class: "text-red-400 font-bold" };
const _hoisted_15 = { class: "text-yellow-400" };
const _hoisted_16 = {
  key: 1,
  class: "flex min-h-0 flex-1 flex-col",
};
const _hoisted_17 = {
  key: 0,
  class: "shrink-0 border-b border-slate-700/70 px-3 py-2",
};
const _hoisted_18 = { class: "flex max-h-24 flex-wrap items-center gap-1.5 overflow-y-auto" };
const _hoisted_19 = ["aria-pressed", "onClick"];
const _hoisted_20 = ["src"];
const _hoisted_21 = {
  key: 0,
  class: "min-w-0 truncate pr-2 text-sm font-semibold",
};
const _hoisted_22 = {
  class:
    "pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded border border-slate-600 bg-slate-950/95 px-2 py-1 text-base font-semibold text-slate-100 shadow-lg group-hover:block",
};
const _hoisted_23 = { class: "shrink-0 border-b border-slate-700/70 px-3 py-2" };
const _hoisted_24 = { class: "flex items-center gap-1.5" };
const _hoisted_25 = ["placeholder", "aria-label"];
const _hoisted_26 = ["aria-label"];
const _hoisted_27 = { class: "flex flex-col gap-3" };
const _hoisted_28 = {
  key: 0,
  class: "w-6 h-6 rounded overflow-hidden flex-shrink-0 border border-slate-500 mt-1",
};
const _hoisted_29 = ["src"];
const _hoisted_30 = { class: "flex justify-between items-start" };
const _hoisted_31 = ["innerHTML"];
const _hoisted_32 = { class: "text-slate-500 text-xs ml-2 flex-shrink-0" };
const _hoisted_33 = {
  key: 0,
  class: "mt-2 flex flex-wrap items-center gap-1.5",
};
const _hoisted_34 = { class: "opacity-70" };
const _hoisted_35 = { class: "font-semibold" };
const _hoisted_36 = {
  key: 0,
  class: "text-slate-600 text-[0.65rem]",
};
const _hoisted_37 = {
  key: 1,
  class: "mt-2 flex flex-col gap-1",
};
const _hoisted_38 = { class: "text-slate-500" };
const _hoisted_39 = ["innerHTML"];
const _hoisted_40 = {
  key: 2,
  class: "mt-1 flex flex-col gap-0.5",
};
const _hoisted_41 = ["innerHTML"];
const _hoisted_42 = {
  key: 1,
  class: "w-6 h-6 rounded overflow-hidden flex-shrink-0 border border-slate-500 mt-1",
};
const _hoisted_43 = ["src"];
let _savedPosX = window.innerWidth - 400;
let _savedPosY = 80;
let _savedDisplayMode = "full";
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "BattleLogPanel",
  props: {
    show: { type: Boolean },
    logs: {},
    statistics: {},
    playerAvatar: {},
    enemyImage: {},
    embedded: { type: Boolean },
    fixedDisplayMode: {},
  },
  emits: ["close"],
  setup(__props) {
    const props = __props;
    const displayMode = ref(_savedDisplayMode);
    const panelRef = ref(null);
    const posX = ref(_savedPosX);
    const posY = ref(_savedPosY);
    const isDragging = ref(false);
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    const selectedFilterTargetKeys = ref(/* @__PURE__ */ new Set());
    const textFilterQuery = ref("");
    const SYSTEM_FILTER_KEY = "system";
    function clearTextFilter() {
      textFilterQuery.value = "";
    }
    const modeTitles = {
      full: "DPS + Log",
      dps: "DPS",
      log: "Log",
    };
    const embedded = computed(() => !!props.embedded);
    const fixedDisplayMode = computed(() => props.fixedDisplayMode);
    const activeDisplayMode = computed(() => fixedDisplayMode.value ?? displayMode.value);
    const panelClass = computed(() =>
      embedded.value
        ? "relative flex h-full min-h-0 flex-1 flex-col w-full rounded-lg border border-slate-700 bg-slate-900/95 backdrop-blur-xl"
        : // Above workshop item-debug overlay (z-[1200]) so logs stay visible during mod debugging.
          "fixed z-[1300] w-90 rounded-lg bg-slate-900/95 backdrop-blur-xl",
    );
    const panelStyle = computed(() =>
      embedded.value
        ? {
            boxShadow: "0 12px 30px rgba(0,0,0,0.25), inset 0 0 20px rgba(0,0,0,0.2)",
          }
        : {
            left: `${posX.value}px`,
            top: `${posY.value}px`,
            boxShadow: "0 20px 50px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.1), inset 0 0 20px rgba(0,0,0,0.3)",
          },
    );
    const logListStyle = computed(() => {
      if (embedded.value) return { minHeight: "14rem" };
      return { maxHeight: "24rem" };
    });
    function cycleDisplayMode() {
      const modes = ["full", "dps", "log"];
      const idx = modes.indexOf(displayMode.value);
      displayMode.value = modes[(idx + 1) % modes.length];
      _savedDisplayMode = displayMode.value;
    }
    function handleHeaderMouseDown(e) {
      if (embedded.value) return;
      startDrag(e);
    }
    function startDrag(e) {
      isDragging.value = true;
      dragOffsetX = e.clientX - posX.value;
      dragOffsetY = e.clientY - posY.value;
      document.addEventListener("mousemove", onDrag);
      document.addEventListener("mouseup", stopDrag);
    }
    function onDrag(e) {
      if (!isDragging.value) return;
      const { x: newX, y: newY } = clampPanelPosition(e.clientX - dragOffsetX, e.clientY - dragOffsetY);
      posX.value = newX;
      posY.value = newY;
      _savedPosX = newX;
      _savedPosY = newY;
    }
    function stopDrag() {
      isDragging.value = false;
      document.removeEventListener("mousemove", onDrag);
      document.removeEventListener("mouseup", stopDrag);
    }
    function createFilterKey(id) {
      return `item:${id}`;
    }
    function addFilterTarget(targets, target) {
      if (!target) return;
      if (targets.has(target.key)) return;
      targets.set(target.key, target);
    }
    function getItemFilterTarget(itemId, itemName) {
      const def = ItemDatabase[itemId];
      if (!def) return void 0;
      return {
        key: createFilterKey(itemId),
        id: itemId,
        label: resolveBattleLogDisplayName(itemName || itemId, itemId),
        imageUrl: def?.image ? getItemImageUrl(def.image) : void 0,
        type: "item",
      };
    }
    function getSystemFilterTarget() {
      return {
        key: SYSTEM_FILTER_KEY,
        id: SYSTEM_FILTER_KEY,
        label: t("ui.battleLog.systemFilter"),
        type: "system",
      };
    }
    function isSystemLog(log) {
      if (log.type === "death" || log.type === "status" || log.type === "damage_taken") return true;
      if (log.source?.id && !ItemDatabase[log.source.id]) return true;
      const hasItemRef = log.targetRefs?.some((target) => target.type === "item" && !!ItemDatabase[target.id]) ?? false;
      const hasItemSource = !!log.itemId || !!log.source?.id;
      return (log.type === "event" || log.type === "relic") && !hasItemRef && !hasItemSource;
    }
    function getLogFilterTargetKeys(log) {
      const keys = /* @__PURE__ */ new Set();
      log.targetRefs?.forEach((target) => {
        if (target.type === "item" && ItemDatabase[target.id]) {
          keys.add(createFilterKey(target.id));
        }
      });
      if (log.itemId && ItemDatabase[log.itemId]) {
        keys.add(createFilterKey(log.itemId));
      }
      if (log.source?.id && ItemDatabase[log.source.id]) {
        keys.add(createFilterKey(log.source.id));
      }
      if (isSystemLog(log)) {
        keys.add(SYSTEM_FILTER_KEY);
      }
      return keys;
    }
    const filterTargets = computed(() => {
      const targets = /* @__PURE__ */ new Map();
      props.logs.forEach((log) => {
        log.targetRefs?.forEach((target) => {
          if (target.type === "item") {
            addFilterTarget(targets, getItemFilterTarget(target.id, target.name));
          }
        });
        if (log.itemId) {
          addFilterTarget(targets, getItemFilterTarget(log.itemId, log.itemName));
        }
        if (log.source?.id) {
          addFilterTarget(targets, getItemFilterTarget(log.source.id, log.source.name));
        }
        if (isSystemLog(log)) {
          addFilterTarget(targets, getSystemFilterTarget());
        }
      });
      return Array.from(targets.values());
    });
    const allFilterTargetKeys = computed(() => filterTargets.value.map((target) => target.key));
    const isAllFilterTargetsSelected = computed(() => {
      const keys = allFilterTargetKeys.value;
      return keys.length > 0 && keys.every((key) => selectedFilterTargetKeys.value.has(key));
    });
    const resolvedLogs = computed(() => props.logs.map(resolveBattleLogEntry));
    function stripHtml(text) {
      return text
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }
    function getLogSearchText(log) {
      const parts = [stripHtml(log.message)];
      if (log.itemName) parts.push(log.itemName);
      if (log.source?.name) parts.push(log.source.name);
      log.flow?.forEach((step) => {
        parts.push(step.label, step.value);
      });
      log.details?.forEach((detail) => {
        parts.push(detail.label);
        parts.push(typeof detail.value === "string" ? stripHtml(detail.value) : String(detail.value ?? ""));
      });
      log.buffs?.forEach((buff) => {
        parts.push(stripHtml(buff));
      });
      return parts.filter(Boolean).join(" ");
    }
    function matchesTextFilter(log, query) {
      if (!query) return true;
      return getLogSearchText(log).toLowerCase().includes(query.toLowerCase());
    }
    const filteredLogs = computed(() => {
      let logs = resolvedLogs.value;
      if (!isAllFilterTargetsSelected.value && filterTargets.value.length > 1) {
        const selectedKeys = selectedFilterTargetKeys.value;
        logs = logs.filter((log) => {
          const logKeys = getLogFilterTargetKeys(log);
          return Array.from(logKeys).some((key) => selectedKeys.has(key));
        });
      }
      const query = textFilterQuery.value.trim();
      if (query) {
        logs = logs.filter((log) => matchesTextFilter(log, query));
      }
      return logs;
    });
    const reversedLogs = computed(() => filteredLogs.value.slice().reverse());
    watch(
      () => allFilterTargetKeys.value.join("|"),
      (currentValue, previousValue) => {
        const currentKeys = currentValue ? currentValue.split("|") : [];
        const previousKeys = previousValue ? previousValue.split("|") : [];
        const previousSelection = selectedFilterTargetKeys.value;
        const wasAllSelected = previousKeys.length === 0 || previousKeys.every((key) => previousSelection.has(key)) || previousSelection.size === 0;
        if (wasAllSelected) {
          selectedFilterTargetKeys.value = new Set(currentKeys);
          return;
        }
        const currentKeySet = new Set(currentKeys);
        const nextSelection = new Set(Array.from(previousSelection).filter((key) => currentKeySet.has(key)));
        selectedFilterTargetKeys.value = nextSelection.size > 0 ? nextSelection : new Set(currentKeys);
      },
      { immediate: true },
    );
    function isFilterTargetSelected(key) {
      return selectedFilterTargetKeys.value.has(key);
    }
    function toggleFilterTarget(key) {
      const allKeys = allFilterTargetKeys.value;
      if (allKeys.length === 0) return;
      if (isAllFilterTargetsSelected.value) {
        selectedFilterTargetKeys.value = /* @__PURE__ */ new Set([key]);
        return;
      }
      const nextSelection = new Set(selectedFilterTargetKeys.value);
      if (nextSelection.has(key)) {
        nextSelection.delete(key);
      } else {
        nextSelection.add(key);
      }
      selectedFilterTargetKeys.value = nextSelection.size > 0 ? nextSelection : new Set(allKeys);
    }
    function getFilterButtonClass(key) {
      const selected = isFilterTargetSelected(key);
      const shape = embedded.value ? "max-w-full gap-2 px-1.5 py-1" : "h-9 w-9 p-0";
      const color = selected ? "border-amber-400/70 bg-amber-400/15 text-amber-100" : "border-slate-700/70 bg-slate-800/40 text-slate-500 opacity-45 hover:opacity-80";
      return `${shape} ${color}`;
    }
    const weaponList = computed(() => {
      return Array.from(props.statistics.weaponStats.values())
        .map((weapon) => ({
          ...weapon,
          itemName: resolveBattleLogDisplayName(weapon.itemName, weapon.itemId),
        }))
        .sort((a, b) => b.totalDamage - a.totalDamage);
    });
    function getDamagePercent(weapon) {
      const total = props.statistics.totalDamageDealt;
      if (total === 0) return 0;
      return Math.round((weapon.totalDamage / total) * 100);
    }
    function formatTime(time) {
      return time.toFixed(1) + "s";
    }
    function getFlowStepClass(tone) {
      switch (tone) {
        case "heal":
          return "border-emerald-500/30 bg-emerald-500/10 text-emerald-200";
        case "armor":
          return "border-sky-500/30 bg-sky-500/10 text-sky-200";
        case "magic":
          return "border-violet-500/30 bg-violet-500/10 text-violet-200";
        case "status":
          return "border-amber-500/30 bg-amber-500/10 text-amber-100";
        case "warning":
          return "border-orange-500/30 bg-orange-500/10 text-orange-200";
        case "muted":
          return "border-slate-600/40 bg-slate-800/50 text-slate-300";
        default:
          return "border-red-500/25 bg-red-500/10 text-red-200";
      }
    }
    function getDetailValueClass(tone) {
      switch (tone) {
        case "heal":
          return "text-emerald-300";
        case "armor":
          return "text-sky-300";
        case "magic":
          return "text-violet-300";
        case "status":
          return "text-amber-200";
        case "warning":
          return "text-orange-300";
        case "muted":
          return "text-slate-400";
        default:
          return "text-slate-200";
      }
    }
    function handleEmbeddedLogWheel(event) {
      if (!embedded.value) return;
      const element = event.currentTarget;
      if (element.scrollHeight <= element.clientHeight + 1) return;
      const delta = event.deltaY;
      const atTop = element.scrollTop <= 0;
      const atBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 1;
      if ((delta < 0 && !atTop) || (delta > 0 && !atBottom)) {
        event.stopPropagation();
      }
    }
    function clampPanelPosition(x, y) {
      const maxX = Math.max(0, window.innerWidth - (panelRef?.value?.clientWidth ?? 320));
      const maxY = Math.max(0, window.innerHeight - (panelRef?.value?.clientHeight ?? 60));
      return {
        x: Math.max(0, Math.min(x, maxX)),
        y: Math.max(0, Math.min(y, maxY)),
      };
    }
    function ensurePanelVisible() {
      const { x, y } = clampPanelPosition(posX.value, posY.value);
      posX.value = x;
      posY.value = y;
      _savedPosX = x;
      _savedPosY = y;
    }
    function onResize() {
      if (embedded.value) return;
      ensurePanelVisible();
    }
    onMounted(() => {
      if (embedded.value) return;
      ensurePanelVisible();
      window.addEventListener("resize", onResize);
    });
    onBeforeUnmount(() => {
      if (!embedded.value) {
        window.removeEventListener("resize", onResize);
      }
      document.removeEventListener("mousemove", onDrag);
      document.removeEventListener("mouseup", stopDrag);
    });
    watch(
      () => props.show,
      async (show) => {
        if (!show || embedded.value) return;
        await nextTick();
        ensurePanelVisible();
      },
    );
    return (_ctx, _cache) => {
      const _directive_container_resize = resolveDirective("container-resize");
      return (
        openBlock(),
        createBlock(
          Teleport,
          {
            to: "body",
            disabled: embedded.value,
          },
          [
            createVNode(
              Transition,
              { name: "fade" },
              {
                default: withCtx(() => [
                  __props.show
                    ? (openBlock(),
                      createElementBlock(
                        "div",
                        {
                          key: 0,
                          ref_key: "panelRef",
                          ref: panelRef,
                          "data-id": "battle-log-panel",
                          class: normalizeClass(["overflow-hidden flex flex-col", panelClass.value]),
                          style: normalizeStyle(panelStyle.value),
                        },
                        [
                          createBaseVNode(
                            "div",
                            {
                              class: normalizeClass(["border-b border-slate-700 flex items-center justify-between select-none", embedded.value ? "px-4 py-3" : "cursor-move p-2 pl-3"]),
                              onMousedown: withModifiers(handleHeaderMouseDown, ["prevent"]),
                            },
                            [
                              createBaseVNode("div", _hoisted_1, [
                                !embedded.value || !fixedDisplayMode.value
                                  ? (openBlock(),
                                    createBlock(unref(GripVertical), {
                                      key: 0,
                                      class: "icon-14 text-slate-500",
                                    }))
                                  : createCommentVNode("", true),
                                createBaseVNode("h3", _hoisted_2, toDisplayString(unref(t)("ui.battleLog.title")), 1),
                              ]),
                              !embedded.value || !fixedDisplayMode.value
                                ? (openBlock(),
                                  createElementBlock("div", _hoisted_3, [
                                    !fixedDisplayMode.value
                                      ? (openBlock(),
                                        createElementBlock(
                                          "button",
                                          {
                                            key: 0,
                                            class: "p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-slate-200",
                                            title: modeTitles[activeDisplayMode.value],
                                            onClick: withModifiers(cycleDisplayMode, ["stop"]),
                                          },
                                          [
                                            (openBlock(),
                                            createElementBlock("svg", _hoisted_5, [
                                              _cache[2] ||
                                                (_cache[2] = createBaseVNode(
                                                  "rect",
                                                  {
                                                    x: "1",
                                                    y: "1",
                                                    width: "14",
                                                    height: "14",
                                                    rx: "1",
                                                    stroke: "currentColor",
                                                    "stroke-width": "1.5",
                                                    fill: "none",
                                                  },
                                                  null,
                                                  -1,
                                                )),
                                              activeDisplayMode.value === "full"
                                                ? (openBlock(), createElementBlock("rect", _hoisted_6))
                                                : activeDisplayMode.value === "dps"
                                                  ? (openBlock(), createElementBlock("rect", _hoisted_7))
                                                  : (openBlock(), createElementBlock("rect", _hoisted_8)),
                                            ])),
                                          ],
                                          8,
                                          _hoisted_4,
                                        ))
                                      : createCommentVNode("", true),
                                    !embedded.value
                                      ? (openBlock(),
                                        createElementBlock(
                                          "button",
                                          {
                                            key: 1,
                                            class: "p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-slate-200",
                                            onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("close")),
                                          },
                                          [createVNode(unref(X), { class: "icon-16" })],
                                        ))
                                      : createCommentVNode("", true),
                                  ]))
                                : createCommentVNode("", true),
                            ],
                            34,
                          ),
                          activeDisplayMode.value !== "log"
                            ? (openBlock(),
                              createElementBlock("div", _hoisted_9, [
                                createBaseVNode("div", _hoisted_10, [
                                  (openBlock(true),
                                  createElementBlock(
                                    Fragment,
                                    null,
                                    renderList(weaponList.value, (weapon) => {
                                      return (
                                        openBlock(),
                                        createElementBlock(
                                          "div",
                                          {
                                            key: weapon.itemId,
                                            class: "flex items-center gap-2 text-sm",
                                          },
                                          [
                                            createBaseVNode("span", _hoisted_11, toDisplayString(weapon.itemName), 1),
                                            createBaseVNode("div", _hoisted_12, [
                                              createVNode(
                                                PixelProgress,
                                                {
                                                  value: getDamagePercent(weapon),
                                                  max: 100,
                                                  height: 8,
                                                  "fill-color": "#c62828",
                                                  "fill-color-light": "#ef5350",
                                                  animated: false,
                                                },
                                                null,
                                                8,
                                                ["value"],
                                              ),
                                            ]),
                                            createBaseVNode("span", _hoisted_13, [
                                              createBaseVNode("span", _hoisted_14, toDisplayString(getDamagePercent(weapon)) + "%", 1),
                                              _cache[3] || (_cache[3] = createBaseVNode("span", { class: "mx-1.5 text-slate-500" }, "-", -1)),
                                              createBaseVNode("span", _hoisted_15, "DPS: " + toDisplayString(weapon.dps.toFixed(1)), 1),
                                            ]),
                                          ],
                                        )
                                      );
                                    }),
                                    128,
                                  )),
                                ]),
                              ]))
                            : createCommentVNode("", true),
                          activeDisplayMode.value !== "dps"
                            ? (openBlock(),
                              createElementBlock("div", _hoisted_16, [
                                filterTargets.value.length > 1
                                  ? (openBlock(),
                                    createElementBlock("div", _hoisted_17, [
                                      createBaseVNode("div", _hoisted_18, [
                                        (openBlock(true),
                                        createElementBlock(
                                          Fragment,
                                          null,
                                          renderList(filterTargets.value, (target) => {
                                            return (
                                              openBlock(),
                                              createElementBlock(
                                                "button",
                                                {
                                                  key: target.key,
                                                  type: "button",
                                                  class: normalizeClass(["group relative inline-flex items-center justify-center rounded border transition-colors", getFilterButtonClass(target.key)]),
                                                  "aria-pressed": isFilterTargetSelected(target.key),
                                                  onClick: withModifiers(($event) => toggleFilterTarget(target.key), ["stop"]),
                                                },
                                                [
                                                  createBaseVNode(
                                                    "span",
                                                    {
                                                      class: normalizeClass([
                                                        "flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-950/60",
                                                        embedded.value ? "border border-slate-700/80" : "",
                                                      ]),
                                                    },
                                                    [
                                                      target.imageUrl
                                                        ? (openBlock(),
                                                          createElementBlock(
                                                            "img",
                                                            {
                                                              key: 0,
                                                              src: target.imageUrl,
                                                              alt: "",
                                                              class: "h-full w-full object-contain",
                                                            },
                                                            null,
                                                            8,
                                                            _hoisted_20,
                                                          ))
                                                        : target.type === "system"
                                                          ? (openBlock(),
                                                            createBlock(unref(ScrollText), {
                                                              key: 1,
                                                              class: "icon-16 text-slate-300",
                                                            }))
                                                          : (openBlock(),
                                                            createBlock(unref(Package), {
                                                              key: 2,
                                                              class: "icon-16 text-slate-300",
                                                            })),
                                                    ],
                                                    2,
                                                  ),
                                                  embedded.value ? (openBlock(), createElementBlock("span", _hoisted_21, toDisplayString(target.label), 1)) : createCommentVNode("", true),
                                                  createBaseVNode("span", _hoisted_22, toDisplayString(target.label), 1),
                                                ],
                                                10,
                                                _hoisted_19,
                                              )
                                            );
                                          }),
                                          128,
                                        )),
                                      ]),
                                    ]))
                                  : createCommentVNode("", true),
                                createBaseVNode("div", _hoisted_23, [
                                  createBaseVNode("div", _hoisted_24, [
                                    withDirectives(
                                      createBaseVNode(
                                        "input",
                                        {
                                          "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => (textFilterQuery.value = $event)),
                                          type: "search",
                                          class:
                                            "min-w-0 flex-1 rounded-md border border-slate-700/80 bg-slate-950/60 px-2.5 py-1.5 text-sm text-slate-200 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none",
                                          placeholder: unref(t)("ui.battleLog.textFilterPlaceholder"),
                                          "aria-label": unref(t)("ui.battleLog.textFilterPlaceholder"),
                                        },
                                        null,
                                        8,
                                        _hoisted_25,
                                      ),
                                      [[vModelText, textFilterQuery.value]],
                                    ),
                                    textFilterQuery.value
                                      ? (openBlock(),
                                        createElementBlock(
                                          "button",
                                          {
                                            key: 0,
                                            type: "button",
                                            class:
                                              "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-700/80 bg-slate-950/60 text-slate-400 transition-colors hover:border-slate-600 hover:bg-slate-800/80 hover:text-slate-200",
                                            "aria-label": unref(t)("ui.battleLog.textFilterClear"),
                                            onClick: clearTextFilter,
                                          },
                                          [createVNode(unref(X), { class: "icon-16" })],
                                          8,
                                          _hoisted_26,
                                        ))
                                      : createCommentVNode("", true),
                                  ]),
                                ]),
                                withDirectives(
                                  (openBlock(),
                                  createElementBlock(
                                    "div",
                                    {
                                      class: "min-h-0 flex-1 overflow-y-auto overscroll-y-contain p-4",
                                      style: normalizeStyle(logListStyle.value),
                                      onWheel: handleEmbeddedLogWheel,
                                    },
                                    [
                                      createBaseVNode("div", _hoisted_27, [
                                        (openBlock(true),
                                        createElementBlock(
                                          Fragment,
                                          null,
                                          renderList(reversedLogs.value, (log) => {
                                            return (
                                              openBlock(),
                                              createElementBlock(
                                                "div",
                                                {
                                                  key: log.id,
                                                  class: "flex flex-row items-start gap-2",
                                                },
                                                [
                                                  log.side === "player" && __props.playerAvatar
                                                    ? (openBlock(),
                                                      createElementBlock("div", _hoisted_28, [
                                                        createBaseVNode(
                                                          "img",
                                                          {
                                                            src: __props.playerAvatar,
                                                            alt: "",
                                                            class: "w-full h-full object-cover",
                                                          },
                                                          null,
                                                          8,
                                                          _hoisted_29,
                                                        ),
                                                      ]))
                                                    : createCommentVNode("", true),
                                                  createBaseVNode(
                                                    "div",
                                                    {
                                                      class: normalizeClass([
                                                        "flex-1 p-2 bg-slate-600/30 rounded text-sm",
                                                        {
                                                          "border-l-2 border-red-500": log.type === "damage" || log.type === "crit",
                                                          "border-l-2 border-orange-500": log.type === "damage_taken",
                                                          "border-l-2 border-green-500": log.type === "heal",
                                                          "border-l-2 border-purple-500": log.type === "dodge" || log.type === "status",
                                                          "border-l-2 border-blue-500": log.type === "armor",
                                                          "border-l-2 border-violet-500": log.type === "mana",
                                                          "border-l-2 border-cyan-500": log.type === "trigger",
                                                          "border-l-2 border-lime-500": log.type === "counter",
                                                          "border-l-2 border-teal-500": log.type === "event",
                                                          "border-l-2 border-yellow-500": log.type === "death",
                                                        },
                                                      ]),
                                                    },
                                                    [
                                                      createBaseVNode("div", _hoisted_30, [
                                                        createBaseVNode(
                                                          "span",
                                                          {
                                                            class: "text-slate-300 flex-1",
                                                            innerHTML: log.message,
                                                          },
                                                          null,
                                                          8,
                                                          _hoisted_31,
                                                        ),
                                                        createBaseVNode("span", _hoisted_32, toDisplayString(formatTime(log.time)), 1),
                                                      ]),
                                                      log.flow && log.flow.length > 0
                                                        ? (openBlock(),
                                                          createElementBlock("div", _hoisted_33, [
                                                            (openBlock(true),
                                                            createElementBlock(
                                                              Fragment,
                                                              null,
                                                              renderList(log.flow, (step, stepIdx) => {
                                                                return (
                                                                  openBlock(),
                                                                  createElementBlock(
                                                                    Fragment,
                                                                    {
                                                                      key: `${log.id}-flow-${stepIdx}`,
                                                                    },
                                                                    [
                                                                      createBaseVNode(
                                                                        "div",
                                                                        {
                                                                          class: normalizeClass([
                                                                            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.65rem]",
                                                                            getFlowStepClass(step.tone),
                                                                          ]),
                                                                        },
                                                                        [
                                                                          createBaseVNode("span", _hoisted_34, toDisplayString(step.label), 1),
                                                                          createBaseVNode("span", _hoisted_35, toDisplayString(step.value), 1),
                                                                        ],
                                                                        2,
                                                                      ),
                                                                      stepIdx < log.flow.length - 1 ? (openBlock(), createElementBlock("span", _hoisted_36, "→")) : createCommentVNode("", true),
                                                                    ],
                                                                    64,
                                                                  )
                                                                );
                                                              }),
                                                              128,
                                                            )),
                                                          ]))
                                                        : createCommentVNode("", true),
                                                      log.details && log.details.length > 0
                                                        ? (openBlock(),
                                                          createElementBlock("div", _hoisted_37, [
                                                            (openBlock(true),
                                                            createElementBlock(
                                                              Fragment,
                                                              null,
                                                              renderList(log.details, (detail, detailIdx) => {
                                                                return (
                                                                  openBlock(),
                                                                  createElementBlock(
                                                                    "div",
                                                                    {
                                                                      key: `${log.id}-detail-${detailIdx}`,
                                                                      class: "grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2 text-[0.7rem] leading-tight",
                                                                    },
                                                                    [
                                                                      createBaseVNode("span", _hoisted_38, toDisplayString(detail.label), 1),
                                                                      detail.html
                                                                        ? (openBlock(),
                                                                          createElementBlock(
                                                                            "span",
                                                                            {
                                                                              key: 0,
                                                                              class: normalizeClass(getDetailValueClass(detail.tone)),
                                                                              innerHTML: detail.value,
                                                                            },
                                                                            null,
                                                                            10,
                                                                            _hoisted_39,
                                                                          ))
                                                                        : (openBlock(),
                                                                          createElementBlock(
                                                                            "span",
                                                                            {
                                                                              key: 1,
                                                                              class: normalizeClass(getDetailValueClass(detail.tone)),
                                                                            },
                                                                            toDisplayString(detail.value),
                                                                            3,
                                                                          )),
                                                                    ],
                                                                  )
                                                                );
                                                              }),
                                                              128,
                                                            )),
                                                          ]))
                                                        : log.buffs && log.buffs.length > 0
                                                          ? (openBlock(),
                                                            createElementBlock("div", _hoisted_40, [
                                                              (openBlock(true),
                                                              createElementBlock(
                                                                Fragment,
                                                                null,
                                                                renderList(log.buffs, (buff, bIdx) => {
                                                                  return (
                                                                    openBlock(),
                                                                    createElementBlock(
                                                                      "div",
                                                                      {
                                                                        key: bIdx,
                                                                        class: "text-slate-400 leading-tight",
                                                                        style: { "font-size": "0.625rem" },
                                                                        innerHTML: buff,
                                                                      },
                                                                      null,
                                                                      8,
                                                                      _hoisted_41,
                                                                    )
                                                                  );
                                                                }),
                                                                128,
                                                              )),
                                                            ]))
                                                          : createCommentVNode("", true),
                                                    ],
                                                    2,
                                                  ),
                                                  log.side === "enemy" && __props.enemyImage
                                                    ? (openBlock(),
                                                      createElementBlock("div", _hoisted_42, [
                                                        createBaseVNode(
                                                          "img",
                                                          {
                                                            src: __props.enemyImage,
                                                            alt: "",
                                                            class: "w-full h-full object-cover",
                                                          },
                                                          null,
                                                          8,
                                                          _hoisted_43,
                                                        ),
                                                      ]))
                                                    : createCommentVNode("", true),
                                                ],
                                              )
                                            );
                                          }),
                                          128,
                                        )),
                                      ]),
                                    ],
                                    36,
                                  )),
                                  [[_directive_container_resize, !embedded.value]],
                                ),
                              ]))
                            : createCommentVNode("", true),
                        ],
                        6,
                      ))
                    : createCommentVNode("", true),
                ]),
                _: 1,
              },
            ),
          ],
          8,
          ["disabled"],
        )
      );
    };
  },
});
const BattleLogPanel = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-37d3bc71"]]);
export {
  BattleLogManager as B,
  PixelProgress as P,
  ScrollText as S,
  X,
  BattleLogPanel as a,
  getStatisticsSourceKindLabel as b,
  createBattleLogText as c,
  createEmptyBattleStatistics as d,
  deserializeBattleStatistics as e,
  cloneStatSourceBreakdown as f,
  getTopStatSourceRows as g,
  createEmptyStatSourceBreakdown as h,
  mergeStatSourceBreakdown as m,
  resolveStatisticsSource as r,
  serializeBattleStatistics as s,
};
