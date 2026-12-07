import {
  aB as reactive,
  p0 as BASE_TRACK_OFFSET,
  p1 as BASE_TILE_SIZE,
  d as defineStore,
  r as ref,
  c as computed,
  aK as ItemDatabase,
  p2 as collectOwnedRelicIds,
  bI as getActiveChallengeMaxHealthCap,
  bJ as getActiveChallengeMaxStaminaCap,
  p3 as getItemOwnershipGroup,
  cB as isItemDefinitionUnlocked,
  aP as getTotalFloors,
  a9 as getLocale,
  az as getWorkshopContentSnapshot,
  oJ as resolveWorkshopPackDisplayText,
  p4 as createDefaultMetaProgressionLevels,
  c4 as getMetaProgressionNextCost,
  ek as getEndlessChallengeFloor,
  bY as shallowRef,
  p5 as getTotalMetaProgressionSpentSouls,
  f as fileSaveStorage,
  p6 as GAME_SAVE_DATA_STORAGE_KEY,
  p7 as GAME_SAVE_RUN_STATE_STORAGE_KEY,
  p8 as GAME_SAVE_META_STORAGE_KEY,
  p9 as GAME_SAVE_BATTLE_LOGS_STORAGE_KEY,
  pa as areFileSaveStorageWritesPaused,
  a as createLucideIcon,
  pb as DEFAULT_BGM_TRACKS,
  v as useSettingStore,
  $ as normalizeBgmTracks,
  y as watch,
  a0 as getWorkshopMusic,
  pc as getWorkshopMusicUrl,
  b as defineComponent,
  o as onMounted,
  e as onBeforeUnmount,
  g as openBlock,
  h as createElementBlock,
  q as normalizeClass,
  k as createBaseVNode,
  J as normalizeStyle,
  m as createCommentVNode,
  bW as renderSlot,
  a1 as _export_sfc,
  be as ABSOLUTE_MIN_BALL_LOOP_TIME_SECONDS,
  bd as MIN_BALL_LOOP_TIME_SECONDS,
  b3 as getItemCellsById,
  bh as getItemAbsoluteBuffPoints,
  b2 as hasCurse,
  bE as TRIGGER_TYPES,
  l as t,
  bf as itemT,
  bg as getPlayerStatusName,
  b7 as getEnemyStatusName,
  bM as getStatusDamageOnHitMultiplier,
  bk as normalizeStatusDamageOnHitMultipliers,
  bl as mergeStatusDamageOnHitMultiplier,
  cg as tagT,
  dm as cloneTrainingModeEnemyStats,
  pd as SeededRandom,
  pe as setMonsterRunSeed,
  c5 as getMetaProgressionValue,
  pf as createSpecifiedFloorEvents,
  pg as getBankEventReservedFloors,
  ph as generateRandomEvents,
  aT as getRuntimeGameConfig,
  pi as createFixedBankEvents,
  pj as clearMonsterRunSeed,
  dn as DEFAULT_TRAINING_MODE_ENEMY_STATS,
  pk as TRAINING_MODE_FLOOR_STAGES,
  aS as getFloorConfig,
  es as getEventConfig,
  am as mergeProps,
  n as createBlock,
  G as resolveDynamicComponent,
  E as onUnmounted,
  u as unref,
  pl as getBuffTextColor,
  pm as BUFF_INACTIVE_TEXT_CLASS,
  pn as getBuffActiveStyle,
  po as getBuffInactiveStyle,
  x as storeToRefs,
  F as Fragment,
  j as renderList,
  a6 as withDirectives,
  d7 as vShow,
  s as createVNode,
  T as Transition,
  w as withCtx,
  t as toDisplayString,
  ch as getItemImageUrl,
  pp as isBuiltInTriggerAnimation,
  pq as getWorkshopTriggerAnimationClass,
  cl as getItemTriggerPoints,
  pr as getItemTypeShadowColor,
  ps as PLAYER_STATUS_NAMES,
  pt as ENEMY_STATUS_NAMES,
  pu as resolveComponent,
  I as withModifiers,
  H as Teleport,
  od as getTagBadgeStyle,
  cU as PLAYER_STATUS_ICONS,
  d0 as ENEMY_STATUS_ICONS,
  cS as FLOATING_TEXT_ICONS,
  pv as getStatusTooltipDescription,
  pw as customStatusDescriptionT,
  eI as getStatusTextColor,
  px as matchCustomStatusId,
  py as resolveWorkshopStatusIdFromDisplayName,
  pz as resolveTagIdFromDisplayName,
  pA as collectTagDisplayNameAliasesFromLocaleTrees,
  pB as BUFF_ACTIVE_STYLES,
  pC as BUFF_TEXT_COLORS,
  bv as statusT,
  ck as getItemShapeCells,
  pD as getItemBuffPoints,
  oc as getItemTypeCellBg,
  bX as getRarityCellBorder,
  dP as resolveCraftRecipe,
  C as nextTick,
  pE as isCraftRecipeItemEligible,
  dO as collectCraftRecipeResultIds,
  cX as getItemTypeName,
  p as createTextVNode,
  cZ as getRarityTextColor,
  ea as resolveItemPopoverPinDelayMs,
  pF as getWorkshopItemModName,
  dQ as isCraftRecipeAvailable,
  pG as getConsumableUsageName,
  pH as getConsumableUsageStyle,
  pI as getRarityPopoverStyle,
  bi as DEFAULT_CRIT_DAMAGE,
  dG as DAMAGE_TYPE_ICONS,
  cY as getTagName,
  pJ as getRelicTypeBadgeStyle,
  pK as getRelicTypeName,
  pL as getCurseConfig,
  pM as getCurseDescription,
  oa as te,
  ce as resolveDirective,
  db as isItemAvailableForCharacter,
  pN as getRarityName,
  bc as createBuiltInMonsterId,
  a3 as useCodexStore,
  dH as toRefs,
  ab as Package,
  ci as COLLECTION_GRID_W,
  a8 as vModelText,
  al as vModelSelect,
  aF as enemyNameT,
  d1 as affixNameT,
  d2 as affixDescT,
  bO as skillNameT,
  bP as skillDescT,
  ew as isDev,
  eF as getItemUnlockConditionText,
  aH as isDEMO,
  pO as getEnabledWorkshopItemPackOptions,
  aJ as MonsterDatabase,
  pP as characterCanUseAllCharacterExclusiveItems,
  pQ as getCharacterItemPoolIds,
  ob as resolveCharacterPoolDisplayName,
  cs as CharacterDatabase,
  pR as isWorkshopItemDefinition,
  pS as getWorkshopItemPackId,
} from "./containerResize-D1RrDUGu.js";
const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;
const BASE_FONT_SIZE_RATIO = 17.6 / 16;
const FONT_SIZE_MULTIPLIER = {
  small: 0.95,
  default: 1,
  large: 1.08,
};
let fontSizeLevel = "default";
const layout = reactive({
  tileSize: BASE_TILE_SIZE,
  trackOffset: BASE_TRACK_OFFSET,
  scale: 1,
});
function update() {
  const widthScale = window.innerWidth / BASE_WIDTH;
  const heightScale = window.innerHeight / BASE_HEIGHT;
  const scale = Math.min(widthScale, heightScale);
  layout.scale = scale;
  layout.tileSize = Math.round(BASE_TILE_SIZE * scale);
  layout.trackOffset = Math.round(BASE_TRACK_OFFSET * scale);
  const multiplier = FONT_SIZE_MULTIPLIER[fontSizeLevel] ?? 1;
  document.documentElement.style.fontSize = `${BASE_FONT_SIZE_RATIO * scale * multiplier * 100}%`;
}
function setFontSizeLevel(level) {
  fontSizeLevel = level;
  if (initialized) update();
}
let initialized = false;
function initLayout() {
  if (initialized) return;
  initialized = true;
  update();
  window.addEventListener("resize", update);
}
const DEFAULT_GAME_MODE = "normal";
function isGameMode(value) {
  return value === "normal" || value === "ascension" || value === "challenge" || value === "training";
}
function resolveSavedGameMode(data) {
  if (isGameMode(data)) return data;
  return DEFAULT_GAME_MODE;
}
function migrateRelicSaveLists(data) {
  return {
    battleRelics: data.battleRelics ?? data.relics ?? [],
    nonBattleRelics: data.nonBattleRelics ?? [],
  };
}
function combineRelicLists(battleRelics, nonBattleRelics) {
  return [...battleRelics, ...nonBattleRelics];
}
const usePlayerStore = defineStore("player", () => {
  const gold = ref(12);
  const playerHealth = ref(50);
  const playerMaxHealth = ref(50);
  const playerMaxStamina = ref(50);
  const playerStaminaRegen = ref(0.2);
  const goldSpendMaxStaminaBonus = ref(0);
  const bags = ref([]);
  const items = ref([]);
  const storage = ref([]);
  const relics = ref([]);
  const nonBattleRelics = ref([]);
  const temporaryItems = ref([]);
  const allEquippedRelics = computed(() => combineRelicLists(relics.value, nonBattleRelics.value));
  const ownedItemIds = computed(() => {
    const allItems = [...bags.value, ...items.value, ...storage.value, ...allEquippedRelics.value, ...temporaryItems.value];
    return allItems.map((item) => item.id);
  });
  const ownedRelicIds = computed(() => collectOwnedRelicIds([...bags.value, ...items.value, ...storage.value, ...allEquippedRelics.value, ...temporaryItems.value]));
  const onBattleMaxHpIncrease = ref(null);
  const onBattleMaxStaminaIncrease = ref(null);
  const onGoldSpendMaxHpIncrease = ref(null);
  const onGoldSpendRelicTrigger = ref(null);
  function getGoldSpendRelics(fromBattle) {
    if (fromBattle) {
      return relics.value;
    }
    return combineRelicLists(relics.value, nonBattleRelics.value);
  }
  function getRelicEffectChance(effectType, fromBattle) {
    let totalChance = 0;
    for (const relic of getGoldSpendRelics(fromBattle)) {
      const def = ItemDatabase[relic.id];
      if (def?.relicEffects) {
        for (const effect of def.relicEffects) {
          if (effect.type === effectType) {
            totalChance += effect.value || 0;
          }
        }
      }
    }
    return totalChance;
  }
  function notifyRelicTrigger(effectType, fromBattle) {
    if (!onGoldSpendRelicTrigger.value) return;
    for (const relic of getGoldSpendRelics(fromBattle)) {
      const def = ItemDatabase[relic.id];
      if (def?.relicEffects?.some((e) => e.type === effectType)) {
        onGoldSpendRelicTrigger.value(relic.uid, effectType);
        break;
      }
    }
  }
  function spendGold(amount, options = {}) {
    gold.value = Math.max(0, gold.value - amount);
    if (options.countAsGoldSpend === false) return;
    const fromBattle = options.fromBattle === true;
    const hpChance = getRelicEffectChance("gold_spend_max_hp", fromBattle);
    if (hpChance > 0 && Math.random() * 100 < hpChance) {
      let actualIncrease = 0;
      if (onGoldSpendMaxHpIncrease.value) {
        actualIncrease = onGoldSpendMaxHpIncrease.value(1);
      } else {
        const cap = getActiveChallengeMaxHealthCap();
        const nextMaxHealth = cap === null ? playerMaxHealth.value + 1 : Math.min(cap, playerMaxHealth.value + 1);
        actualIncrease = Math.max(0, nextMaxHealth - playerMaxHealth.value);
        playerMaxHealth.value = nextMaxHealth;
        playerHealth.value = Math.min(playerMaxHealth.value, playerHealth.value + actualIncrease);
      }
      if (actualIncrease > 0) {
        if (onBattleMaxHpIncrease.value) {
          onBattleMaxHpIncrease.value(actualIncrease);
        }
        notifyRelicTrigger("gold_spend_max_hp", fromBattle);
      }
    }
    const staminaChance = getRelicEffectChance("gold_spend_max_stamina", fromBattle);
    if (staminaChance > 0 && Math.random() * 100 < staminaChance) {
      const cap = getActiveChallengeMaxStaminaCap();
      const nextMaxStamina = cap === null ? playerMaxStamina.value + 1 : Math.min(cap, playerMaxStamina.value + 1);
      const actualIncrease = Math.max(0, nextMaxStamina - playerMaxStamina.value);
      goldSpendMaxStaminaBonus.value += actualIncrease;
      playerMaxStamina.value = nextMaxStamina;
      if (onBattleMaxStaminaIncrease.value) {
        onBattleMaxStaminaIncrease.value(actualIncrease);
      }
      notifyRelicTrigger("gold_spend_max_stamina", fromBattle);
    }
  }
  return {
    gold,
    playerHealth,
    playerMaxHealth,
    playerMaxStamina,
    playerStaminaRegen,
    goldSpendMaxStaminaBonus,
    bags,
    items,
    storage,
    relics,
    nonBattleRelics,
    temporaryItems,
    allEquippedRelics,
    ownedItemIds,
    ownedRelicIds,
    spendGold,
    onBattleMaxHpIncrease,
    onBattleMaxStaminaIncrease,
    onGoldSpendMaxHpIncrease,
    onGoldSpendRelicTrigger,
  };
});
function serializeGameSaveSnapshot(payload) {
  const saveData = {
    ...payload,
    timestamp: Date.now(),
  };
  return JSON.stringify(saveData);
}
const SOUL_SHOP_BAN_MAX_UNLOCK_LEVEL = 20;
const SOUL_SHOP_BAN_TEMPLATE_COUNT = 10;
const SOUL_SHOP_BAN_UNLOCK_COSTS = [50, 100, 200, 500, 800, 1e3, 2e3, 5e3, 8e3, 1e4];
function normalizeSoulShopBanUnlockLevel(level) {
  if (typeof level !== "number" || !Number.isFinite(level)) return 0;
  return Math.min(SOUL_SHOP_BAN_MAX_UNLOCK_LEVEL, Math.max(0, Math.floor(level)));
}
function normalizeSoulShopBanTemplateIndex(index) {
  if (typeof index !== "number" || !Number.isFinite(index)) return 0;
  return Math.min(SOUL_SHOP_BAN_TEMPLATE_COUNT - 1, Math.max(0, Math.floor(index)));
}
function createEmptySoulShopBanTemplates() {
  return Array.from({ length: SOUL_SHOP_BAN_TEMPLATE_COUNT }, () => []);
}
function normalizeSoulShopBanTemplates(templates, unlockLevel, legacyItemIds) {
  const normalized = createEmptySoulShopBanTemplates();
  const maxItems = normalizeSoulShopBanUnlockLevel(unlockLevel);
  if (Array.isArray(templates)) {
    for (let index = 0; index < SOUL_SHOP_BAN_TEMPLATE_COUNT; index++) {
      normalized[index] = normalizeSoulShopBanItemIds(templates[index], { requireUnlocked: true }).slice(0, maxItems);
    }
    return normalized;
  }
  normalized[0] = normalizeSoulShopBanItemIds(legacyItemIds, { requireUnlocked: true }).slice(0, maxItems);
  return normalized;
}
function isSoulShopBanTemplateConfigured(itemIds) {
  return itemIds.length > 0;
}
function getSoulShopBanUnlockCost(currentUnlockLevel) {
  const level = normalizeSoulShopBanUnlockLevel(currentUnlockLevel);
  if (level >= SOUL_SHOP_BAN_MAX_UNLOCK_LEVEL) return null;
  return SOUL_SHOP_BAN_UNLOCK_COSTS[Math.min(level, SOUL_SHOP_BAN_UNLOCK_COSTS.length - 1)];
}
function isSoulShopBannableItem(item, options = {}) {
  if (item.hideFromCodex) return false;
  if (getItemOwnershipGroup(item) !== "universal") return false;
  if (item.type === "special") return false;
  if (item.rarity === "special") return false;
  if (item.noShop) return false;
  if (item.noDirectObtain) return false;
  if (item.recipe && item.recipe.length > 0) return false;
  if (options.requireUnlocked && !isItemDefinitionUnlocked(item)) return false;
  return true;
}
function getSoulShopBanCandidates() {
  return Object.values(ItemDatabase).filter((item) => isSoulShopBannableItem(item, { requireUnlocked: true }));
}
function normalizeSoulShopBanItemIds(itemIds, options = {}) {
  if (!Array.isArray(itemIds)) return [];
  const seen = /* @__PURE__ */ new Set();
  const normalized = [];
  for (const value of itemIds) {
    if (typeof value !== "string") continue;
    if (seen.has(value)) continue;
    const item = ItemDatabase[value];
    if (!item || !isSoulShopBannableItem(item, options)) continue;
    seen.add(value);
    normalized.push(value);
  }
  return normalized;
}
const BASE_FLOORS = getTotalFloors();
const PLAYABLE_CHARACTER_IDS = ["adventurer", "priestess", "assassin", "ranger", "wanderer"];
function normalizeNonNegativeInteger$3(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 0;
  return Math.max(0, Math.floor(numericValue));
}
function createEmptyModeProgressRecord() {
  return {
    cleared: false,
    playCount: 0,
    clearCount: 0,
    highestEndlessFloor: 0,
    highestReachedFloor: 0,
  };
}
function createEmptyPeakStats() {
  return {
    highestPhysicalDamage: 0,
    highestMagicDamage: 0,
    highestPoisonDamage: 0,
    highestGold: 0,
    highestMaxHealth: 0,
    highestMaxStamina: 0,
  };
}
function createDefaultCharacterStatisticsRecord() {
  return {
    totalRuns: 0,
    totalVictories: 0,
    totalPlayTimeMs: 0,
    normal: createEmptyModeProgressRecord(),
    ascension: {},
    challenge: {},
    nightmareChallenge: {},
    peaks: createEmptyPeakStats(),
  };
}
function createEmptyCharacterStatisticsStore() {
  return PLAYABLE_CHARACTER_IDS.reduce((store, characterId) => {
    store[characterId] = createDefaultCharacterStatisticsRecord();
    return store;
  }, {});
}
function normalizeEndlessFloorDisplay(highestEndlessFloor, highestReachedFloor) {
  if (highestEndlessFloor <= 0) return 0;
  const upgraded = highestEndlessFloor + BASE_FLOORS;
  if (upgraded <= highestReachedFloor) {
    return upgraded;
  }
  return highestEndlessFloor;
}
function normalizeModeProgressRecord(value) {
  if (!value || typeof value !== "object") return createEmptyModeProgressRecord();
  const record = value;
  const clearCount = normalizeNonNegativeInteger$3(record.clearCount);
  const playCount = normalizeNonNegativeInteger$3(record.playCount);
  const highestReachedFloor = normalizeNonNegativeInteger$3(record.highestReachedFloor);
  const highestEndlessFloor = normalizeEndlessFloorDisplay(normalizeNonNegativeInteger$3(record.highestEndlessFloor), highestReachedFloor);
  return {
    cleared: !!record.cleared,
    playCount: playCount > 0 ? playCount : clearCount,
    clearCount,
    highestEndlessFloor,
    highestReachedFloor,
  };
}
function normalizeModeProgressMap(value) {
  if (!value || typeof value !== "object") return {};
  const result = {};
  Object.entries(value).forEach(([key, recordValue]) => {
    result[key] = normalizeModeProgressRecord(recordValue);
  });
  return result;
}
function normalizeAscensionProgressMap(value) {
  if (!value || typeof value !== "object") return {};
  const result = {};
  Object.entries(value).forEach(([key, recordValue]) => {
    const level = normalizeNonNegativeInteger$3(key);
    if (level <= 0) return;
    result[level] = normalizeModeProgressRecord(recordValue);
  });
  return result;
}
function normalizePeakStats(value) {
  const defaults = createEmptyPeakStats();
  if (!value || typeof value !== "object") return defaults;
  const peaks = value;
  const legacySingleHit = normalizeNonNegativeInteger$3(peaks.highestSingleHitDamage);
  return {
    highestPhysicalDamage: Math.max(normalizeNonNegativeInteger$3(peaks.highestPhysicalDamage), legacySingleHit),
    highestMagicDamage: normalizeNonNegativeInteger$3(peaks.highestMagicDamage),
    highestPoisonDamage: normalizeNonNegativeInteger$3(peaks.highestPoisonDamage),
    highestGold: normalizeNonNegativeInteger$3(peaks.highestGold),
    highestMaxHealth: normalizeNonNegativeInteger$3(peaks.highestMaxHealth),
    highestMaxStamina: normalizeNonNegativeInteger$3(peaks.highestMaxStamina),
  };
}
function normalizeCharacterStatisticsRecord(value) {
  if (!value || typeof value !== "object") return createDefaultCharacterStatisticsRecord();
  const record = value;
  return {
    totalRuns: normalizeNonNegativeInteger$3(record.totalRuns),
    totalVictories: normalizeNonNegativeInteger$3(record.totalVictories),
    totalPlayTimeMs: normalizeNonNegativeInteger$3(record.totalPlayTimeMs),
    normal: normalizeModeProgressRecord(record.normal),
    ascension: normalizeAscensionProgressMap(record.ascension),
    challenge: normalizeModeProgressMap(record.challenge),
    nightmareChallenge: normalizeModeProgressMap(record.nightmareChallenge),
    peaks: normalizePeakStats(record.peaks),
  };
}
function normalizeCharacterStatisticsStore(value) {
  const defaults = createEmptyCharacterStatisticsStore();
  if (!value || typeof value !== "object") return defaults;
  const persisted = value;
  for (const characterId of PLAYABLE_CHARACTER_IDS) {
    defaults[characterId] = normalizeCharacterStatisticsRecord(persisted[characterId]);
  }
  return defaults;
}
function mergeModeProgressRecord(current, input) {
  return {
    cleared: current.cleared || input.cleared,
    playCount: current.playCount + 1,
    clearCount: current.clearCount + (input.cleared ? 1 : 0),
    highestEndlessFloor: Math.max(current.highestEndlessFloor, input.endlessFloor > 0 ? input.reachedFloor : 0),
    highestReachedFloor: Math.max(current.highestReachedFloor, input.reachedFloor),
  };
}
function mergePeakStats(current, input) {
  if (!input) return current;
  return {
    highestPhysicalDamage: Math.max(current.highestPhysicalDamage, normalizeNonNegativeInteger$3(input.highestPhysicalDamage)),
    highestMagicDamage: Math.max(current.highestMagicDamage, normalizeNonNegativeInteger$3(input.highestMagicDamage)),
    highestPoisonDamage: Math.max(current.highestPoisonDamage, normalizeNonNegativeInteger$3(input.highestPoisonDamage)),
    highestGold: Math.max(current.highestGold, normalizeNonNegativeInteger$3(input.highestGold)),
    highestMaxHealth: Math.max(current.highestMaxHealth, normalizeNonNegativeInteger$3(input.highestMaxHealth)),
    highestMaxStamina: Math.max(current.highestMaxStamina, normalizeNonNegativeInteger$3(input.highestMaxStamina)),
  };
}
function getModeProgressTarget(record, input) {
  const reachedFloor = normalizeNonNegativeInteger$3(input.reachedFloor);
  const endlessFloor = normalizeNonNegativeInteger$3(input.endlessFloor);
  const cleared = input.outcome === "victory";
  if (input.challengeId) {
    const mapKey = input.nightmareChallenge ? "nightmareChallenge" : "challenge";
    const modeMap = { ...record[mapKey] };
    const current = modeMap[input.challengeId] ?? createEmptyModeProgressRecord();
    modeMap[input.challengeId] = mergeModeProgressRecord(current, { cleared, reachedFloor, endlessFloor });
    return { mapKey, modeMap };
  }
  const ascensionLevel = normalizeNonNegativeInteger$3(input.ascensionLevel);
  if (ascensionLevel > 0) {
    const ascension = { ...record.ascension };
    const current = ascension[ascensionLevel] ?? createEmptyModeProgressRecord();
    ascension[ascensionLevel] = mergeModeProgressRecord(current, { cleared, reachedFloor, endlessFloor });
    return { mapKey: "ascension", modeMap: ascension };
  }
  return {
    mapKey: "normal",
    modeMap: mergeModeProgressRecord(record.normal, { cleared, reachedFloor, endlessFloor }),
  };
}
function updateCharacterStatisticsFromRun(store, input) {
  if (!PLAYABLE_CHARACTER_IDS.includes(input.characterId)) {
    return store;
  }
  const characterId = input.characterId;
  const current = store[characterId] ?? createDefaultCharacterStatisticsRecord();
  const modeTarget = getModeProgressTarget(current, input);
  const durationMs = normalizeNonNegativeInteger$3(input.durationMs);
  const nextRecord = {
    ...current,
    totalRuns: current.totalRuns + 1,
    totalVictories: current.totalVictories + (input.outcome === "victory" ? 1 : 0),
    totalPlayTimeMs: current.totalPlayTimeMs + durationMs,
    peaks: mergePeakStats(current.peaks, {
      ...input.runPeaks,
      highestMaxHealth: Math.max(normalizeNonNegativeInteger$3(input.runPeaks?.highestMaxHealth), normalizeNonNegativeInteger$3(input.playerMaxHealth)),
      highestMaxStamina: Math.max(normalizeNonNegativeInteger$3(input.runPeaks?.highestMaxStamina), normalizeNonNegativeInteger$3(input.playerMaxStamina)),
    }),
  };
  if (modeTarget.mapKey === "normal") {
    nextRecord.normal = modeTarget.modeMap;
  } else if (modeTarget.mapKey === "ascension") {
    nextRecord.ascension = modeTarget.modeMap;
  } else if (modeTarget.mapKey === "nightmareChallenge") {
    nextRecord.nightmareChallenge = modeTarget.modeMap;
  } else {
    nextRecord.challenge = modeTarget.modeMap;
  }
  return {
    ...store,
    [characterId]: nextRecord,
  };
}
function getCharactersWhoClearedChallenge(store, challengeId, nightmare = false) {
  const mapKey = nightmare ? "nightmareChallenge" : "challenge";
  return PLAYABLE_CHARACTER_IDS.filter((characterId) => store[characterId]?.[mapKey]?.[challengeId]?.cleared);
}
const ITEM_USAGE_RANKING_TYPES = ["weapon", "medium", "accessory", "defense", "bag", "relic", "consumable", "special"];
function normalizeNonNegativeInteger$2(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 0;
  return Math.max(0, Math.floor(numericValue));
}
function createEmptyCharacterItemUsageCounts() {
  return {};
}
function createEmptyItemUsageStatisticsStore() {
  return {
    byCharacter: PLAYABLE_CHARACTER_IDS.reduce((store, characterId) => {
      store[characterId] = createEmptyCharacterItemUsageCounts();
      return store;
    }, {}),
  };
}
function normalizeCharacterItemUsageCounts(value) {
  if (!value || typeof value !== "object") return createEmptyCharacterItemUsageCounts();
  const countsByItemId = {};
  Object.entries(value).forEach(([itemId, count]) => {
    if (!itemId) return;
    const normalizedCount = normalizeNonNegativeInteger$2(count);
    if (normalizedCount <= 0) return;
    countsByItemId[itemId] = normalizedCount;
  });
  return countsByItemId;
}
function normalizeItemUsageStatisticsStore(value) {
  const defaults = createEmptyItemUsageStatisticsStore();
  if (!value || typeof value !== "object") return defaults;
  const persisted = value;
  if (persisted.byCharacter && typeof persisted.byCharacter === "object") {
    for (const characterId of PLAYABLE_CHARACTER_IDS) {
      defaults.byCharacter[characterId] = normalizeCharacterItemUsageCounts(persisted.byCharacter[characterId]);
    }
    return defaults;
  }
  return defaults;
}
function getItemUsageCountsForCharacter(store, characterId) {
  return store.byCharacter[characterId] ?? createEmptyCharacterItemUsageCounts();
}
function addItemUsageCounts(store, characterId, itemIds) {
  if (!PLAYABLE_CHARACTER_IDS.includes(characterId)) return store;
  const normalized = normalizeItemUsageStatisticsStore(store);
  const byCharacter = { ...normalized.byCharacter };
  const countsByItemId = { ...byCharacter[characterId] };
  itemIds.forEach((itemId) => {
    if (!itemId) return;
    countsByItemId[itemId] = (countsByItemId[itemId] ?? 0) + 1;
  });
  byCharacter[characterId] = countsByItemId;
  return { byCharacter };
}
function cloneBattleLogEntries(source = []) {
  return source.slice(-80).map((entry) => {
    let clonedSource;
    if (entry.source) {
      const { consumedStaminaUids: _omit, ...rest } = entry.source;
      clonedSource = {
        ...rest,
        triggerChain: entry.source.triggerChain ? [...entry.source.triggerChain] : void 0,
        triggerBuffs: entry.source.triggerBuffs ? JSON.parse(JSON.stringify(entry.source.triggerBuffs)) : void 0,
      };
    }
    return {
      ...entry,
      source: clonedSource,
      buffs: entry.buffs ? [...entry.buffs] : void 0,
      flow: entry.flow?.map((step) => ({ ...step })),
      details: entry.details?.map((detail) => ({ ...detail })),
      targetRefs: entry.targetRefs?.map((target) => ({ ...target })),
    };
  });
}
function mergeFloorHistoryBattleLogs(records, battleLogsById) {
  if (!battleLogsById || Object.keys(battleLogsById).length === 0) {
    return records.map((record) => ({ ...record }));
  }
  return records.map((record) => {
    const savedLogs = battleLogsById[record.id];
    if (!savedLogs?.length) return { ...record };
    return {
      ...record,
      battleLogs: cloneBattleLogEntries(savedLogs),
    };
  });
}
function packHasCustomGameConfig(pack) {
  return Boolean(pack.gameConfig || pack.manifest.content?.gameConfig);
}
function packUsesWorkshopCharacter(pack, characterId) {
  return pack.characters.some((character) => character.id === characterId || character.characterId === characterId);
}
function packUsesWorkshopSkin(pack, characterSkinId) {
  return pack.characterSkins.some((skin) => skin.id === characterSkinId);
}
function packUsesWorkshopChallenge(pack, challengeId) {
  return pack.challenges.some((challenge) => challenge.id === challengeId);
}
function shouldShowPackInPlayHistory(pack, context) {
  const hasItems = pack.items.length > 0;
  const hasEvents = (pack.events?.length ?? 0) > 0;
  const hasGameConfig = packHasCustomGameConfig(pack);
  const hasCharacters = pack.characters.length > 0;
  const hasSkins = pack.characterSkins.length > 0;
  const hasChallenges = pack.challenges.length > 0;
  if (!hasItems && !hasEvents && !hasGameConfig && !hasCharacters && !hasSkins && !hasChallenges) {
    return false;
  }
  if (hasItems || hasEvents || hasGameConfig) return true;
  if (context.characterId && hasCharacters && packUsesWorkshopCharacter(pack, context.characterId)) {
    return true;
  }
  if (context.characterSkinId && hasSkins && packUsesWorkshopSkin(pack, context.characterSkinId)) {
    return true;
  }
  if (context.challengeId && hasChallenges && packUsesWorkshopChallenge(pack, context.challengeId)) {
    return true;
  }
  return false;
}
function buildPlayHistoryModEntries(context) {
  const entries = [];
  const locale = getLocale();
  for (const pack of getWorkshopContentSnapshot().packs) {
    if (!pack.enabled) continue;
    if (!shouldShowPackInPlayHistory(pack, context)) continue;
    entries.push({
      packId: pack.manifest.id,
      name: resolveWorkshopPackDisplayText(pack, locale).name,
    });
  }
  return entries;
}
function safeStringifyBattleLogs(value) {
  try {
    return JSON.stringify(value);
  } catch {
    return "{}";
  }
}
function parseBattleLogsJson(raw) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}
const MAX_PLAY_HISTORY_RECORDS = 30;
function safeStringify(value, fallback) {
  try {
    return JSON.stringify(value);
  } catch {
    return fallback;
  }
}
function normalizePlayHistoryRecords(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((record) => !!record && typeof record === "object").slice(0, MAX_PLAY_HISTORY_RECORDS);
}
function parsePlayHistoryJson(value) {
  try {
    return normalizePlayHistoryRecords(JSON.parse(value));
  } catch {
    return [];
  }
}
function cloneSerializable(value, fallback) {
  try {
    const serialized = JSON.stringify(value);
    if (!serialized) return fallback;
    return JSON.parse(serialized);
  } catch {
    return fallback;
  }
}
function clonePlacedItems(items) {
  return (items ?? []).map((item) => ({
    ...item,
    stateCounters: item.stateCounters ? { ...item.stateCounters } : void 0,
    curses: item.curses ? item.curses.map((curse) => ({ ...curse })) : void 0,
  }));
}
function normalizeMetaProgressionLevels(levels) {
  const defaults = createDefaultMetaProgressionLevels();
  if (!levels || typeof levels !== "object") return defaults;
  const persistedLevels = levels;
  for (const key of Object.keys(defaults)) {
    const value = persistedLevels[key];
    defaults[key] = typeof value === "number" && Number.isFinite(value) ? value : defaults[key];
  }
  return defaults;
}
function areMetaProgressionLevelsEqual(a, b) {
  if (!a || !b) return a === b;
  for (const key of Object.keys(a)) {
    if (a[key] !== b[key]) return false;
  }
  return true;
}
function normalizeSaveDataPersistedState(state) {
  return {
    saveDataJson: typeof state.saveDataJson === "string" || state.saveDataJson === null ? state.saveDataJson : state.saveData ? safeStringify(state.saveData, "null") : null,
  };
}
function normalizeRunStatePersistedState(state) {
  return {
    currentRunDurationMs: state.currentRunDurationMs ?? 0,
    runInitialRelicShopUsed: state.runInitialRelicShopUsed ?? false,
  };
}
function normalizeNonNegativeInteger$1(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 0;
  return Math.max(0, Math.floor(numericValue));
}
const META_PROGRESSION_MIGRATION_VERSION = 1;
const LEGACY_FIRST_REVIVE_GOLD_FLAT_COSTS = [1e3, 5e3, 1e4];
function calculateLegacyFirstReviveGoldRefund(state) {
  if ((state.metaProgressionMigrationVersion ?? 0) >= META_PROGRESSION_MIGRATION_VERSION) return 0;
  if (!state.metaProgressionLevels || typeof state.metaProgressionLevels !== "object") return 0;
  const legacyLevel = state.metaProgressionLevels.first_revive_gold_flat;
  if (typeof legacyLevel !== "number" || !Number.isFinite(legacyLevel)) return 0;
  const normalizedLevel = Math.max(0, Math.min(Math.floor(legacyLevel), LEGACY_FIRST_REVIVE_GOLD_FLAT_COSTS.length));
  return LEGACY_FIRST_REVIVE_GOLD_FLAT_COSTS.slice(0, normalizedLevel).reduce((sum, cost) => sum + cost, 0);
}
function normalizeMetaPersistedState(state) {
  const soulShopBanUnlockLevel = normalizeSoulShopBanUnlockLevel(state.soulShopBanUnlockLevel);
  const legacyRefund = calculateLegacyFirstReviveGoldRefund(state);
  return {
    totalSouls: normalizeNonNegativeInteger$1(state.totalSouls) + legacyRefund,
    bankGoldBalance: normalizeNonNegativeInteger$1(state.bankGoldBalance),
    metaProgressionLevels: normalizeMetaProgressionLevels(state.metaProgressionLevels),
    metaProgressionMigrationVersion: META_PROGRESSION_MIGRATION_VERSION,
    soulShopBanUnlockLevel,
    soulShopBanTemplates: normalizeSoulShopBanTemplates(state.soulShopBanTemplates, soulShopBanUnlockLevel, state.soulShopBannedItemIds),
    characterStatistics: normalizeCharacterStatisticsStore(state.characterStatistics),
    itemUsageStatistics: normalizeItemUsageStatisticsStore(state.itemUsageStatistics),
  };
}
function areStringArraysEqual(a, b) {
  if (!a || !b) return a === b;
  if (a.length !== b.length) return false;
  return a.every((value, index) => value === b[index]);
}
function areSoulShopBanTemplatesEqual(a, b) {
  if (!a || !b) return a === b;
  if (a.length !== b.length) return false;
  return a.every((items, index) => areStringArraysEqual(items, b[index]));
}
let lastSaveDataPersistedState = null;
let lastSaveDataSerialized = "";
const gameSaveDataPersistSerializer = {
  serialize(value) {
    const normalized = normalizeSaveDataPersistedState(value);
    if (lastSaveDataPersistedState && lastSaveDataPersistedState.saveDataJson === normalized.saveDataJson) {
      return lastSaveDataSerialized;
    }
    lastSaveDataPersistedState = normalized;
    lastSaveDataSerialized = JSON.stringify(normalized);
    return lastSaveDataSerialized;
  },
  deserialize(value) {
    return normalizeSaveDataPersistedState(JSON.parse(value));
  },
};
let lastRunStatePersistedState = null;
let lastRunStateSerialized = "";
const gameSaveRunStatePersistSerializer = {
  serialize(value) {
    const normalized = normalizeRunStatePersistedState(value);
    if (
      lastRunStatePersistedState &&
      lastRunStatePersistedState.currentRunDurationMs === normalized.currentRunDurationMs &&
      lastRunStatePersistedState.runInitialRelicShopUsed === normalized.runInitialRelicShopUsed
    ) {
      return lastRunStateSerialized;
    }
    lastRunStatePersistedState = normalized;
    lastRunStateSerialized = JSON.stringify(normalized);
    return lastRunStateSerialized;
  },
  deserialize(value) {
    return normalizeRunStatePersistedState(JSON.parse(value));
  },
};
function areCharacterStatisticsEqual(a, b) {
  if (!a || !b) return a === b;
  return JSON.stringify(a) === JSON.stringify(b);
}
function areItemUsageStatisticsEqual(a, b) {
  if (!a || !b) return a === b;
  return JSON.stringify(a) === JSON.stringify(b);
}
let lastMetaPersistedState = null;
let lastMetaSerialized = "";
const gameSaveMetaPersistSerializer = {
  serialize(value) {
    const normalized = normalizeMetaPersistedState(value);
    if (
      lastMetaPersistedState &&
      lastMetaPersistedState.totalSouls === normalized.totalSouls &&
      lastMetaPersistedState.bankGoldBalance === normalized.bankGoldBalance &&
      lastMetaPersistedState.metaProgressionMigrationVersion === normalized.metaProgressionMigrationVersion &&
      lastMetaPersistedState.soulShopBanUnlockLevel === normalized.soulShopBanUnlockLevel &&
      areMetaProgressionLevelsEqual(lastMetaPersistedState.metaProgressionLevels, normalized.metaProgressionLevels) &&
      areSoulShopBanTemplatesEqual(lastMetaPersistedState.soulShopBanTemplates, normalized.soulShopBanTemplates) &&
      areCharacterStatisticsEqual(lastMetaPersistedState.characterStatistics, normalized.characterStatistics) &&
      areItemUsageStatisticsEqual(lastMetaPersistedState.itemUsageStatistics, normalized.itemUsageStatistics)
    ) {
      return lastMetaSerialized;
    }
    lastMetaPersistedState = normalized;
    lastMetaSerialized = JSON.stringify(normalized);
    return lastMetaSerialized;
  },
  deserialize(value) {
    return normalizeMetaPersistedState(JSON.parse(value));
  },
};
const useGameSaveStore = defineStore(
  "gameSave",
  () => {
    const saveDataJson = ref(null);
    const saveDataCache = shallowRef(null);
    const playHistoryState = shallowRef([]);
    const currentRunDurationMs = ref(0);
    const runInitialRelicShopUsed = ref(false);
    const totalSouls = ref(0);
    const bankGoldBalance = ref(0);
    const metaProgressionLevels = ref(createDefaultMetaProgressionLevels());
    const metaProgressionMigrationVersion = ref(META_PROGRESSION_MIGRATION_VERSION);
    const soulShopBanUnlockLevel = ref(0);
    const soulShopBanTemplates = ref(Array.from({ length: SOUL_SHOP_BAN_TEMPLATE_COUNT }, () => []));
    const characterStatistics = ref(createEmptyCharacterStatisticsStore());
    const itemUsageStatistics = ref(createEmptyItemUsageStatisticsStore());
    const runFloorHistoryBattleLogsJson = ref(null);
    let currentRunStartedAt = null;
    let saveDataCacheKey = null;
    let playHistoryLoaded = false;
    let playHistoryLoadPromise = null;
    let playHistoryLoadToken = 0;
    function invalidateSaveDataCache() {
      saveDataCacheKey = null;
      saveDataCache.value = null;
    }
    function getParsedSaveData() {
      const raw = saveDataJson.value;
      if (!raw) {
        invalidateSaveDataCache();
        return null;
      }
      if (saveDataCacheKey === raw) {
        return saveDataCache.value;
      }
      const parsed = JSON.parse(raw);
      saveDataCacheKey = raw;
      saveDataCache.value = parsed;
      return parsed;
    }
    const saveData = computed(() => getParsedSaveData());
    const hasSave = computed(() => saveDataJson.value !== null);
    const playHistory = computed(() => playHistoryState.value);
    const saveCharacterId = computed(() => saveData.value?.characterId ?? null);
    const totalMetaProgressionSpentSouls = computed(() => getTotalMetaProgressionSpentSouls(metaProgressionLevels.value));
    function getSoulShopBanTemplateItemIds(templateIndex) {
      const normalizedIndex = normalizeSoulShopBanTemplateIndex(templateIndex);
      const unlockedCount = normalizeSoulShopBanUnlockLevel(soulShopBanUnlockLevel.value);
      return [...(soulShopBanTemplates.value[normalizedIndex] ?? [])].slice(0, unlockedCount);
    }
    function setSoulShopBanTemplateItemIds(templateIndex, itemIds) {
      const normalizedIndex = normalizeSoulShopBanTemplateIndex(templateIndex);
      const unlockedCount = normalizeSoulShopBanUnlockLevel(soulShopBanUnlockLevel.value);
      const nextTemplates = soulShopBanTemplates.value.map((templateItemIds) => [...templateItemIds]);
      while (nextTemplates.length < SOUL_SHOP_BAN_TEMPLATE_COUNT) {
        nextTemplates.push([]);
      }
      nextTemplates[normalizedIndex] = normalizeSoulShopBanItemIds(itemIds, { requireUnlocked: true }).slice(0, unlockedCount);
      soulShopBanTemplates.value = nextTemplates.slice(0, SOUL_SHOP_BAN_TEMPLATE_COUNT);
    }
    function saveSerialized(serialized) {
      if (areFileSaveStorageWritesPaused()) return;
      replacePersistedSaveDataJson(serialized);
    }
    function replacePersistedSaveDataJson(serialized) {
      saveDataJson.value = serialized;
      invalidateSaveDataCache();
    }
    function save(data) {
      saveSerialized(serializeGameSaveSnapshot(data));
    }
    function load() {
      return getParsedSaveData();
    }
    function beginRun() {
      currentRunDurationMs.value = 0;
      runInitialRelicShopUsed.value = false;
      currentRunStartedAt = Date.now();
    }
    function resumeRun(savedDurationMs = 0) {
      currentRunDurationMs.value = Math.max(0, savedDurationMs);
      currentRunStartedAt = Date.now();
    }
    function pauseRun() {
      if (currentRunStartedAt === null) return;
      currentRunDurationMs.value = getCurrentRunDurationMs();
      currentRunStartedAt = null;
    }
    function discardCurrentRun() {
      currentRunDurationMs.value = 0;
      runInitialRelicShopUsed.value = false;
      currentRunStartedAt = null;
    }
    function setRunInitialRelicShopUsed(used) {
      runInitialRelicShopUsed.value = used;
    }
    function getCurrentRunDurationMs() {
      if (currentRunStartedAt === null) return currentRunDurationMs.value;
      return currentRunDurationMs.value + Math.max(0, Date.now() - currentRunStartedAt);
    }
    function loadPlayHistory(force = false) {
      if (playHistoryLoaded && !force) return Promise.resolve(playHistoryState.value);
      if (playHistoryLoadPromise && !force) return playHistoryLoadPromise;
      const loadToken = ++playHistoryLoadToken;
      playHistoryLoadPromise = window.api.save
        .loadHistory()
        .then((raw) => {
          const records = parsePlayHistoryJson(raw);
          if (loadToken === playHistoryLoadToken) {
            playHistoryState.value = records;
            playHistoryLoaded = true;
          }
          return records;
        })
        .catch((error) => {
          console.error("[GameSave] Failed to load play history:", error);
          if (loadToken === playHistoryLoadToken) {
            playHistoryState.value = [];
            playHistoryLoaded = true;
          }
          return [];
        })
        .finally(() => {
          if (loadToken === playHistoryLoadToken) {
            playHistoryLoadPromise = null;
          }
        });
      return playHistoryLoadPromise;
    }
    function unloadPlayHistory() {
      playHistoryLoadToken += 1;
      playHistoryLoadPromise = null;
      playHistoryLoaded = false;
      playHistoryState.value = [];
    }
    function recordPlayHistory(record) {
      const nextRecord = {
        ...record,
        id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
        durationMs: Math.max(0, record.durationMs ?? getCurrentRunDurationMs()),
      };
      if (playHistoryLoaded) {
        playHistoryState.value = [nextRecord, ...playHistoryState.value].slice(0, MAX_PLAY_HISTORY_RECORDS);
      }
      window.api.save.appendHistoryRecord(safeStringify(nextRecord, "{}")).catch((error) => {
        console.error("[GameSave] Failed to append play history:", error);
      });
      discardCurrentRun();
    }
    function recordAbandonedCurrentRunHistory() {
      const data = load();
      if (!data) {
        clearSave();
        return;
      }
      if (data.characterId === "tutorial" || data.gameMode === "training") {
        clearSave();
        return;
      }
      pauseRun();
      const durationMs = Math.max(0, data.runDurationMs ?? getCurrentRunDurationMs());
      const reachedFloor = Math.max(1, Math.floor(data.currentFloor || 1));
      const endlessFloor = getEndlessChallengeFloor(reachedFloor) || void 0;
      const ascensionLevel = Math.max(0, Math.floor(data.ascensionLevel ?? 0));
      recordCharacterStatisticsFromRun({
        characterId: data.characterId,
        gameMode: data.gameMode,
        challengeId: data.challengeId,
        nightmareChallenge: data.nightmareChallenge,
        ascensionLevel,
        outcome: "defeat",
        reachedFloor,
        endlessFloor,
        playerMaxHealth: data.playerMaxHealth,
        playerMaxStamina: data.playerMaxStamina,
        durationMs,
        runPeaks: {
          highestPhysicalDamage: data.runPhysicalDamage,
          highestMagicDamage: data.runMagicDamage,
          highestPoisonDamage: data.runPoisonDamage,
          highestGold: data.gold,
          highestMaxHealth: data.playerMaxHealth,
          highestMaxStamina: data.playerMaxStamina,
        },
      });
      recordPlayHistory({
        characterId: data.characterId,
        characterSkinId: data.characterSkinId,
        gameMode: data.gameMode,
        challengeId: data.challengeId,
        nightmareChallenge: data.nightmareChallenge,
        ascensionLevel,
        ascensionModifiers: data.ascensionModifiers ? { ...data.ascensionModifiers } : void 0,
        outcome: "defeat",
        reachedFloor,
        endlessFloor,
        bags: clonePlacedItems(data.bags),
        items: clonePlacedItems(data.items),
        relics: clonePlacedItems(data.relics),
        unlockedGridCells: data.unlockedGridCells ? [...data.unlockedGridCells] : void 0,
        playerMaxHealth: data.playerMaxHealth,
        playerMaxStamina: data.playerMaxStamina,
        seed: data.seed,
        ballTrackIndex: data.ballTrackIndex,
        ballEdgeIndex: data.ballEdgeIndex,
        endlessCalamities: cloneSerializable(data.runEndlessCalamities, []),
        floorHistory: cloneSerializable(mergeFloorHistoryBattleLogs(data.runFloorHistory ?? [], resolveSavedFloorHistoryBattleLogs(data)), []),
        durationMs,
        mods: buildPlayHistoryModEntries({
          characterId: data.characterId,
          characterSkinId: data.characterSkinId,
          challengeId: data.challengeId,
        }),
      });
      clearSave();
    }
    function recordCharacterStatisticsFromRun(input) {
      characterStatistics.value = updateCharacterStatisticsFromRun(characterStatistics.value, {
        ...input,
        durationMs: Math.max(0, input.durationMs ?? getCurrentRunDurationMs()),
      });
    }
    function recordItemUsage(characterId, itemId) {
      itemUsageStatistics.value = addItemUsageCounts(itemUsageStatistics.value, characterId, [itemId]);
    }
    function recordItemUsages(characterId, itemIds) {
      itemUsageStatistics.value = addItemUsageCounts(itemUsageStatistics.value, characterId, itemIds);
    }
    function addSouls(amount) {
      const normalizedAmount = Math.max(0, Math.ceil(amount));
      if (normalizedAmount <= 0) return;
      totalSouls.value += normalizedAmount;
    }
    function spendSouls(amount) {
      const normalizedAmount = Math.max(0, Math.ceil(amount));
      if (normalizedAmount <= 0) return true;
      if (totalSouls.value < normalizedAmount) return false;
      totalSouls.value -= normalizedAmount;
      return true;
    }
    function purchaseSoulShopBanUnlockLevel() {
      const currentLevel = normalizeSoulShopBanUnlockLevel(soulShopBanUnlockLevel.value);
      const cost = getSoulShopBanUnlockCost(currentLevel);
      if (cost === null) return false;
      if (totalSouls.value < cost) return false;
      totalSouls.value -= cost;
      soulShopBanUnlockLevel.value = normalizeSoulShopBanUnlockLevel(currentLevel + 1);
      return true;
    }
    function addBankGold(amount) {
      const normalizedAmount = Math.max(0, Math.floor(amount));
      if (normalizedAmount <= 0) return;
      bankGoldBalance.value = normalizeNonNegativeInteger$1(bankGoldBalance.value) + normalizedAmount;
    }
    function spendBankGold(amount) {
      const normalizedAmount = Math.max(0, Math.floor(amount));
      if (normalizedAmount <= 0) return true;
      bankGoldBalance.value = normalizeNonNegativeInteger$1(bankGoldBalance.value);
      if (bankGoldBalance.value < normalizedAmount) return false;
      bankGoldBalance.value -= normalizedAmount;
      return true;
    }
    function purchaseMetaProgression(id) {
      const nextCost = getMetaProgressionNextCost(metaProgressionLevels.value, id);
      if (nextCost === null) return false;
      if (totalSouls.value < nextCost) return false;
      const currentLevel = metaProgressionLevels.value[id] || 0;
      metaProgressionLevels.value = {
        ...metaProgressionLevels.value,
        [id]: currentLevel + 1,
      };
      totalSouls.value -= nextCost;
      return true;
    }
    function decreaseMetaProgression(id) {
      const currentLevel = metaProgressionLevels.value[id] || 0;
      if (currentLevel <= 0) return false;
      const refundedCost = getMetaProgressionNextCost(
        {
          ...metaProgressionLevels.value,
          [id]: currentLevel - 1,
        },
        id,
      );
      metaProgressionLevels.value = {
        ...metaProgressionLevels.value,
        [id]: currentLevel - 1,
      };
      totalSouls.value += refundedCost ?? 0;
      return true;
    }
    function refundAllMetaProgression() {
      const refundedSouls = totalMetaProgressionSpentSouls.value;
      if (refundedSouls <= 0) return 0;
      metaProgressionLevels.value = createDefaultMetaProgressionLevels();
      totalSouls.value += refundedSouls;
      return refundedSouls;
    }
    function getRunFloorHistoryBattleLogs() {
      return parseBattleLogsJson(runFloorHistoryBattleLogsJson.value);
    }
    function persistRunFloorHistoryBattleLogs(battleLogsById) {
      if (areFileSaveStorageWritesPaused()) return;
      if (Object.keys(battleLogsById).length === 0) {
        runFloorHistoryBattleLogsJson.value = null;
        return;
      }
      const serialized = safeStringifyBattleLogs(battleLogsById);
      if (runFloorHistoryBattleLogsJson.value === serialized) return;
      runFloorHistoryBattleLogsJson.value = serialized;
    }
    function clearRunFloorHistoryBattleLogsStorage() {
      if (areFileSaveStorageWritesPaused()) return;
      runFloorHistoryBattleLogsJson.value = null;
    }
    function resolveSavedFloorHistoryBattleLogs(data) {
      const sidecarLogs = getRunFloorHistoryBattleLogs();
      const legacyLogs = data.runFloorHistoryBattleLogs;
      if (!sidecarLogs && !legacyLogs) return null;
      if (!sidecarLogs) return legacyLogs ?? null;
      if (!legacyLogs) return sidecarLogs;
      return { ...legacyLogs, ...sidecarLogs };
    }
    function clearSave() {
      if (areFileSaveStorageWritesPaused()) return;
      saveDataJson.value = null;
      invalidateSaveDataCache();
      clearRunFloorHistoryBattleLogsStorage();
      discardCurrentRun();
    }
    return {
      saveDataJson,
      saveData,
      playHistory,
      currentRunDurationMs,
      runInitialRelicShopUsed,
      totalSouls,
      bankGoldBalance,
      metaProgressionLevels,
      metaProgressionMigrationVersion,
      soulShopBanUnlockLevel,
      soulShopBanTemplates,
      characterStatistics,
      itemUsageStatistics,
      totalMetaProgressionSpentSouls,
      hasSave,
      saveCharacterId,
      save,
      saveSerialized,
      replacePersistedSaveDataJson,
      load,
      beginRun,
      resumeRun,
      pauseRun,
      discardCurrentRun,
      setRunInitialRelicShopUsed,
      getCurrentRunDurationMs,
      loadPlayHistory,
      unloadPlayHistory,
      recordPlayHistory,
      recordAbandonedCurrentRunHistory,
      getRunFloorHistoryBattleLogs,
      persistRunFloorHistoryBattleLogs,
      clearRunFloorHistoryBattleLogsStorage,
      recordCharacterStatisticsFromRun,
      recordItemUsage,
      recordItemUsages,
      addSouls,
      spendSouls,
      addBankGold,
      spendBankGold,
      setSoulShopBanTemplateItemIds,
      getSoulShopBanTemplateItemIds,
      purchaseSoulShopBanUnlockLevel,
      purchaseMetaProgression,
      decreaseMetaProgression,
      refundAllMetaProgression,
      clearSave,
    };
  },
  {
    persist: [
      {
        key: GAME_SAVE_DATA_STORAGE_KEY,
        storage: fileSaveStorage,
        paths: ["saveDataJson"],
        serializer: gameSaveDataPersistSerializer,
      },
      {
        key: GAME_SAVE_RUN_STATE_STORAGE_KEY,
        storage: fileSaveStorage,
        paths: ["currentRunDurationMs", "runInitialRelicShopUsed"],
        serializer: gameSaveRunStatePersistSerializer,
      },
      {
        key: GAME_SAVE_META_STORAGE_KEY,
        storage: fileSaveStorage,
        paths: [
          "totalSouls",
          "bankGoldBalance",
          "metaProgressionLevels",
          "metaProgressionMigrationVersion",
          "soulShopBanUnlockLevel",
          "soulShopBanTemplates",
          "characterStatistics",
          "itemUsageStatistics",
        ],
        serializer: gameSaveMetaPersistSerializer,
      },
      {
        key: GAME_SAVE_BATTLE_LOGS_STORAGE_KEY,
        storage: fileSaveStorage,
        paths: ["runFloorHistoryBattleLogsJson"],
      },
    ],
  },
);
function normalizeNonNegativeInteger(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 0;
  return Math.max(0, Math.floor(numericValue));
}
function createEmptyPlayerAcquiredItemsMap() {
  return {};
}
function normalizePlayerAcquiredItemsMap(value) {
  if (!value || typeof value !== "object") return createEmptyPlayerAcquiredItemsMap();
  const result = createEmptyPlayerAcquiredItemsMap();
  Object.entries(value).forEach(([itemId, acquiredAt]) => {
    if (!itemId) return;
    const normalizedAt = normalizeNonNegativeInteger(acquiredAt);
    if (normalizedAt > 0) {
      result[itemId] = normalizedAt;
    }
  });
  return result;
}
function mergePlayerAcquiredItems(current, itemIds, acquiredAt = Date.now()) {
  const newItemIds = itemIds.filter((itemId) => itemId && !current[itemId]);
  if (newItemIds.length === 0) return current;
  const next = { ...current };
  for (const itemId of newItemIds) {
    next[itemId] = acquiredAt;
  }
  return next;
}
const usePlayerAcquiredItemsStore = defineStore(
  "playerAcquiredItems",
  () => {
    const acquiredItems = ref(createEmptyPlayerAcquiredItemsMap());
    const acquiredItemIds = computed(() => Object.keys(acquiredItems.value));
    const acquiredItemIdSet = computed(() => new Set(acquiredItemIds.value));
    function recordItem(itemId, acquiredAt = Date.now()) {
      if (!itemId || acquiredItems.value[itemId]) return;
      acquiredItems.value = mergePlayerAcquiredItems(acquiredItems.value, [itemId], acquiredAt);
    }
    function recordItems(itemIds, acquiredAt = Date.now()) {
      const next = mergePlayerAcquiredItems(acquiredItems.value, itemIds, acquiredAt);
      if (next !== acquiredItems.value) {
        acquiredItems.value = next;
      }
    }
    function hasAcquired(itemId) {
      return !!acquiredItems.value[itemId];
    }
    function getFirstAcquiredAt(itemId) {
      return acquiredItems.value[itemId];
    }
    return {
      acquiredItems,
      acquiredItemIds,
      acquiredItemIdSet,
      recordItem,
      recordItems,
      hasAcquired,
      getFirstAcquiredAt,
    };
  },
  {
    persist: {
      storage: fileSaveStorage,
      serializer: {
        serialize: (value) => JSON.stringify(value),
        deserialize: (value) => {
          const parsed = JSON.parse(value);
          return {
            acquiredItems: normalizePlayerAcquiredItemsMap(parsed.acquiredItems),
          };
        },
      },
    },
  },
);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ArrowLeft = createLucideIcon("arrow-left", [
  ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
  ["path", { d: "M19 12H5", key: "x3x0zl" }],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const BookOpen = createLucideIcon("book-open", [
  ["path", { d: "M12 7v14", key: "1akyts" }],
  [
    "path",
    {
      d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
      key: "ruj8y",
    },
  ],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Heart = createLucideIcon("heart", [
  [
    "path",
    {
      d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
      key: "mvr1a0",
    },
  ],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Network = createLucideIcon("network", [
  ["rect", { x: "16", y: "16", width: "6", height: "6", rx: "1", key: "4q2zg0" }],
  ["rect", { x: "2", y: "16", width: "6", height: "6", rx: "1", key: "8cvhb9" }],
  ["rect", { x: "9", y: "2", width: "6", height: "6", rx: "1", key: "1egb70" }],
  ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3", key: "1jsf9p" }],
  ["path", { d: "M12 12V8", key: "2874zd" }],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Pin = createLucideIcon("pin", [
  ["path", { d: "M12 17v5", key: "bb1du9" }],
  [
    "path",
    {
      d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
      key: "1nkz8b",
    },
  ],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Play = createLucideIcon("play", [
  [
    "path",
    {
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1",
    },
  ],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Skull = createLucideIcon("skull", [
  ["path", { d: "m12.5 17-.5-1-.5 1h1z", key: "3me087" }],
  [
    "path",
    {
      d: "M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z",
      key: "1o5pge",
    },
  ],
  ["circle", { cx: "15", cy: "12", r: "1", key: "1tmaij" }],
  ["circle", { cx: "9", cy: "12", r: "1", key: "1vctgf" }],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Star = createLucideIcon("star", [
  [
    "path",
    {
      d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",
      key: "r04s7s",
    },
  ],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Swords = createLucideIcon("swords", [
  ["polyline", { points: "14.5 17.5 3 6 3 3 6 3 17.5 14.5", key: "1hfsw2" }],
  ["line", { x1: "13", x2: "19", y1: "19", y2: "13", key: "1vrmhu" }],
  ["line", { x1: "16", x2: "20", y1: "16", y2: "20", key: "1bron3" }],
  ["line", { x1: "19", x2: "21", y1: "21", y2: "19", key: "13pww6" }],
  ["polyline", { points: "14.5 6.5 18 3 21 3 21 6 17.5 9.5", key: "hbey2j" }],
  ["line", { x1: "5", x2: "9", y1: "14", y2: "18", key: "1hf58s" }],
  ["line", { x1: "7", x2: "4", y1: "17", y2: "20", key: "pidxm4" }],
  ["line", { x1: "3", x2: "5", y1: "19", y2: "21", key: "1pehsh" }],
]);
/**
 * @license lucide-vue-next v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const User = createLucideIcon("user", [
  ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", key: "975kel" }],
  ["circle", { cx: "12", cy: "7", r: "4", key: "17ys0d" }],
]);
const __vite_glob_1_0 = "" + new URL("bgm-1-BrA6qiHe.mp3", import.meta.url).href;
const __vite_glob_1_1 = "" + new URL("bgm-2-BUoxYYVw.mp3", import.meta.url).href;
const __vite_glob_1_25 = "" + new URL("挥砍-DkCFgd43.wav", import.meta.url).href;
const __vite_glob_1_16 = "" + new URL("匕首-ddM9ANqi.wav", import.meta.url).href;
const __vite_glob_1_27 = "" + new URL("斧头-D4CHEQaK.mp3", import.meta.url).href;
const __vite_glob_1_51 = "" + new URL("飞镖-B-gvnZtX.wav", import.meta.url).href;
const __vite_glob_1_21 = "" + new URL("弓箭-CcqQrX4L.wav", import.meta.url).href;
const __vite_glob_1_20 =
  "data:audio/mpeg;base64,AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//uQYAAAA39lOYZyYAA1SgcgxpQAEQ2FN7nKAAjaMCQDJqAA/9UJj5nnfa7/xeRmrQefrqv/LMzToRBQM8A54BGPwPwgORBHn+OALqxaBSn/kURNwurLH/5oKTFvGYJ9L//YwPG5TFbkT///DFYeubADTFzClCbIOh///5XQWVE75uUP////yIEQMzcn0jQvm83Wb+MYEI8gAXnkD4oJ/uf/xRX//sv/5zncXGf/4oBGk///yK9RcD3///8xFFFeRiCn//hhIYRLgAAIBgMCAcDECAAAAATMbgGBDo1IOKHx738UsfUwyGTGQew7/FmuPUywucC4RHVicBxjH79aYj8DHCgBhAXMILqu14EhwGWUAagQBpSYb1q9topQMBhZGGMxBhQ/u++QQiZgaHzBv//39k03///9A6bmiaZdGXHeSofH////+KXEoC5CCDjkMz1OB52AOdqaiAC4/Poeef+7J/mCLH5//j0CcGsEAt/+48Hhj//89v/////////5mZ////+YTugAHCMDkkybPjJynMcG03gEAcli7rMQsDU8//uSYAyO9Dda0pdxoAQug8lQ7RQAUGlJMk69TcDIjqMBphSwtiEAqwLIh6HZTECUJYLcYkgPYdSisvEFSS4jKzZI2YyNi8SQjQVIlZqoahMjUJqRgmAthBBGhghzErRHsXiktkTFlM2l0VUkv0kkn9Jf/1ano///t60X6PrNUUTh04mcRLrdJ6VGtFGifGzU6twwAAksCmgKKGs5EBhqs6Uh+GJ+bxy1t2EUOUc9X8St1apRE3UViThMcJioqV+KjgGix4mHr8mhgbmpEkmcsAGJooBUB0zTAAC1MklTCwGUQwUAq8ThbyZI0dpnKoRVwDqUVqmK5wHbUHM+NF/CmxebcU/bqEsNDuHHFJ6rwBM0F6O5Vkhc9yKHUfSI7InZ1JUZzTXtVzL/2//9On/9fb+hzyF3IRZIQQR6WUhvV5U7uvDRnzwIiBzY1N4ylEvCcPEplMAZg+g/Gfg3mvdru1orN/pMaopEkAGKlBJxb///////0lkAjDK2M/McFL8A4wx6kRJyotuo/aSNowOBBUFoaSKVwG7TD3DZgl4kJUbmW//7kmAWDPOJUUyLjRWkNqN4kWmCLhSdezRuPVVAuAljAawkQjY8XffNyJuVO5CH8zlDLmh5SRuytzI2RMgrSCOVkkBu2s3IRCEaQoG4GLoQn//////6nO5GJ/6U9RVBSC1GLPR9OXKDCgICBGZFQPCCS+AChMaNH6H0g1FBb6cZWMNnZn8BIREiK+Kdzz9+3+wYDUf84GOn///+v6P//6ASHpEDPmKP7Os+OYzOodMkG0wIBkDRYHpeOWRARgqsfaGfaYnE+i6lBkrgIA12pojwYMHgASAgXAyW8CCTIvCJLzFhLJ/R4Mkf3ewrZpG3n+31iNfX/2ytmZEyop1UcsxjD0nQJ8BkF8dQF5Pn6hrQiFZuFSHNA256MdPVF7W0QiW0opCijETZUB4TgWQ/C9FonFkqPSjzJv7+///5urIphEcPYOmFhnTSAM4NCAaJ/yYcRwH2mPXeZmyhJQsiWDoEj4hKarXpr2///gJZoA6f//9aCBoDqf0MwBM2G9DBg7MGhIwyECoAH7QsLpioghBnGLXW+rehKiFBAVmTM6l07p7/+5JgF4zDhUVLk5gqcDYCiIFpIi4NsNkkL2UjQOKD4gmksEAgoFIFscOyml3VlFqpQPpGN9w4VS0M6f32Vw4KMRXvNcJAELCTqVLXK6iZ0/yk0N/Ohxc90+6sAwGYg87V///UoSgQbzuyIzCdI5rLERmA+JBkTgYCDkBDO73Vc+WIjST3fPdQZ9Nmn/8S7/dXSm1Nyn9fbrv7eLhgZUSHhgUh8GDSA2YRQGCA4Bfj45guo/hwRKECjTO5AjJxMo6siQlA4LhCMAqeRhU+iJytxFLCKQaBIkA0ZEvk7d//8ayvl+t6y0yyacayX+37z/f6+SzVnoq/z//7VqesYOPf9ouE//yoav/1gFQhv9oEEr8T7cJEAqOOwrg6KwlBUFyaU3dEPJ9f+wtBTVHJDgvSlrmTRu93/9r8IPe22Zcyz9W+ACDVAHlrtG2aHnMXGuBGBIhYuW+MQMNCXLkSgIBMGES5u6mz4wKkIKdM0IxcXPpFzbSRlyZND2MVoizK1aYgcus0OvhjUHUxAqEGVH6lRvvv9/N/PwdcQtN+7nu2FRgX//uSYDAI0143SLO6WGA5YOhhaSwSDdzbHk7tIcDeguGFl5RIrZFZbDn9NGT9P9RkEDxQzaDFduuQCJCRiIv1bUaxCRVPXVotPP06rkP0I09hg3cllva9m2ktk7t1fTW5BJNMScruZxALANIBzJDxySORnGebEcmUARihmTJxr4mwMKCcDtdR9VC+7rSqB5W+zgUQhHycED88jSjg3GusfDIpyTcEOVWSQILUMIKe6Wx+TRIk4Nzn8Yp+/Wq8LhdVFVaTV+r31/siFR3xK7812N+zcSib6neYCeaoaqg0wZHn80E0hKRHNGC6kN+hnMdK+g61KVXO3l3EFs67LTOi9pTvd2MH4sxTRauyr0oeEk0RoAO1voQNwM0HySmPamCYGtQHZHgQipkXOZGw2PUDLqGGY0y9M3aJdMPrWwtXbAMmnXZTauSa6wfhl7MtRV0mqomdftq2lp1FIlvZSh5/NjSi+uoCgcewlDCCWFcCXAOurScE/uIuOoq7txJ3yQBIAaiqyyNthANnosXFS0ZM2Os3rIXqTUj8kManPxqSDsghVP/7kmBJDMNxLcaTmkhwNqCYYmEsEA3A0xguZWTA4wlhjPCNYKFGUIvsfpWxK93MEf9D71U2p7RgMeUE18wTLw1Mvkwy1DTG4XO1AYMByoJMJAQqqjU7TmGhuSWIJhI9RcnBcTeuRsLXJ04zuqPIrT6psiS4PHFjOrO9+txqpXHGhvfdV3Fz1z/2z+LauUe2XvGD3tvU1bsZjMrWxJzGElrcKu1IrgBIAABlBqkKOkMZUMssaXwFb+tfJnCEBYvjKsqcabKuGgAE7X2bs8vr9/900oI6FdSVK7Ufjrn5JTXKAMmkgy6FzBzVNE2QAiYSmzYVYheLPMoQkTaziVO5Y6EEDatkXFo4IrqbWveWR9HDHA3C6l6PZ2NBcuZxfs52fGVSSWSWDjGoZlm2IItCZZgIrhiSGqQuyhZhFMJDrHAU+HVLALkvhp1kVWKsCAnKGowaQoOhIguhDOhhMkRyG1oKJsrGn+LSV7hAZGNOajGljL9yrtkc23oAR0w5dqq279/m2j2i4TykE4EqMFbhJDNXvzyl8LBJoAQQhQCIkQBCXQn/+5JgYg3DcCBFg5hhMDlg6FE/AxAN+T0WLaRPiOWDYYj0iIiW5VngpFyQFyINFjlEIxB25BPGkWWg3wZRSnmXY+3Ii0vFK4/P3zRZWVCqriVNdF7WEvWlW7Hsqq336bPfdK+2rPTmJTeGP9DpvL2txPo3f67zVIDIAS44UzEJ4P6hPbMHnXj1kJMPW/JXqYgKcWCJtGLgijBe2ifrofdXamoB/oRM1rt6Yp33opW0uQUziiDJoDB41MPigypXTAgpJQg7M1DgzNQ0ZlVBegGjfWtVnnxbNJQkCziQw6+4Gur4VpCjjX5WbJx42hhrQrd4xe+Z3/niJv554g/Xc55SKY5hNJcXakaYHmnpF0ClwQpnycdFA2m9WCIAGsJkwgJ60CqYQhTc6BNWgT9NQQ+qEjaREvGpSYsfjrlGQsgXSSsc6zrs6Ao66qhhBV2qt3ds/c68betBjZYaNFmuk5jZAFYAKiRlwYaasGtDw6DEQGo+0uJw0qFkSGIyyohOoXpPS2oV820kNQv5u1V1Ri1CQZS4vBpAWzERFedMtJN5jf1a//uSYHiP02ouxYOZQVA4YVhhPMIkDazVFA2kbYDigmFAxaRAsy8ePBVtIPWhYLBpjQvoB9VqlhgOndwuXVSB2UBHEYHECjkOiwtF6JsKicSsgicoKjqa2KD2taH10tFn6H2mmqFqUkZxnqQfpebbQqxzWWFalKmkvI+FXcgNWg==";
const __vite_glob_1_17 = "" + new URL("吃-CCRwWl-o.wav", import.meta.url).href;
const __vite_glob_1_37 = "" + new URL("药水-Df-f_Omr.flac", import.meta.url).href;
const __vite_glob_1_41 =
  "data:audio/mpeg;base64,AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//uQYAAAA39lOYZyYAA1SgcgxpQAEQ2FN7nKAAjaMCQDJqAA/9UJj5nnfa7/xeRmrQefrqv/LMzToRBQM8A54BGPwPwgORBHn+OALqxaBSn/kURNwurLH/5oKTFvGYJ9L//YwPG5TFbkT///DFYeubADTFzClCbIOh///5XQWVE75uUP////yIEQMzcn0jQvm83Wb+MYEI8gAXnkD4oJ/uf/xRX//sv/5zncXGf/4oBGk///yK9RcD3///8xFFFeRiCn//hhIYRLgAAIBgMCAcDECAAAAATMbgGBDo1IOKHx738UsfUwyGTGQew7/FmuPUywucC4RHVicBxjH79aYj8DHCgBhAXMILqu14EhwGWUAagQBpSYb1q9topQMBhZGGMxBhQ/u++QQiZgaHzBv//39k03///9A6bmiaZdGXHeSofH////+KXEoC5CCDjkMz1OB52AOdqaiAC4/Poeef+7J/mCLH5//j0CcGsEAt/+48Hhj//89v/////////5mZ////+YTugAHCMDkkybPjJynMcG03gEAcli7rMQsDU8//uSYAyO9Dda0pdxoAQug8lQ7RQAUGlJMk69TcDIjqMBphSwtiEAqwLIh6HZTECUJYLcYkgPYdSisvEFSS4jKzZI2YyNi8SQjQVIlZqoahMjUJqRgmAthBBGhghzErRHsXiktkTFlM2l0VUkv0kkn9Jf/1ano///t60X6PrNUUTh04mcRLrdJ6VGtFGifGzU6twwAAksCmgKKGs5EBhqs6Uh+GJ+bxy1t2EUOUc9X8St1apRE3UViThMcJioqV+KjgGix4mHr8mhgbmpEkmcsAGJooBUB0zTAAC1MklTCwGUQwUAq8ThbyZI0dpnKoRVwDqUVqmK5wHbUHM+NF/CmxebcU/bqEsNDuHHFJ6rwBM0F6O5Vkhc9yKHUfSI7InZ1JUZzTXtVzL/2//9On/9fb+hzyF3IRZIQQR6WUhvV5U7uvDRnzwIiBzY1N4ylEvCcPEplMAZg+g/Gfg3mvdru1orN/pMaopEkAGKlBJxb///////0lkAjDK2M/McFL8A4wx6kRJyotuo/aSNowOBBUFoaSKVwG7TD3DZgl4kJUbmW//7kmAWDPOJUUyLjRWkNqN4kWmCLhSdezRuPVVAuAljAawkQjY8XffNyJuVO5CH8zlDLmh5SRuytzI2RMgrSCOVkkBu2s3IRCEaQoG4GLoQn//////6nO5GJ/6U9RVBSC1GLPR9OXKDCgICBGZFQPCCS+AChMaNH6H0g1FBb6cZWMNnZn8BIREiK+Kdzz9+3+wYDUf84GOn///+v6P//6ASHpEDPmKP7Os+OYzOodMkG0wIBkDRYHpeOWRARgqsfaGfaYnE+i6lBkrgIA12pojwYMHgASAgXAyW8CCTIvCJLzFhLJ/R4Mkf3ewrZpG3n+31iNfX/2ytmZEyop1UcsxjD0nQJ8BkF8dQF5Pn6hrQiFZuFSHNA256MdPVF7W0QiW0opCijETZUB4TgWQ/C9FonFkqPSjzJv7+///5urIphEcPYOmFhnTSAM4NCAaJ/yYcRwH2mPXeZmyhJQsiWDoEj4hKarXpr2///gJZoA6f//9aCBoDqf0MwBM2G9DBg7MGhIwyECoAH7QsLpioghBnGLXW+rehKiFBAVmTM6l07p7/+5JgF4zDhUVLk5gqcDYCiIFpIi4NsNkkL2UjQOKD4gmksEAgoFIFscOyml3VlFqpQPpGN9w4VS0M6f32Vw4KMRXvNcJAELCTqVLXK6iZ0/yk0N/Ohxc90+6sAwGYg87V///UoSgQbzuyIzCdI5rLERmA+JBkTgYCDkBDO73Vc+WIjST3fPdQZ9Nmn/8S7/dXSm1Nyn9fbrv7eLhgZUSHhgUh8GDSA2YRQGCA4Bfj45guo/hwRKECjTO5AjJxMo6siQlA4LhCMAqeRhU+iJytxFLCKQaBIkA0ZEvk7d//8ayvl+t6y0yyacayX+37z/f6+SzVnoq/z//7VqesYOPf9ouE//yoav/1gFQhv9oEEr8T7cJEAqOOwrg6KwlBUFyaU3dEPJ9f+wtBTVHJDgvSlrmTRu93/9r8IPe22Zcyz9W+ACDVAHlrtG2aHnMXGuBGBIhYuW+MQMNCXLkSgIBMGES5u6mz4wKkIKdM0IxcXPpFzbSRlyZND2MVoizK1aYgcus0OvhjUHUxAqEGVH6lRvvv9/N/PwdcQtN+7nu2FRgX//uSYDAI0143SLO6WGA5YOhhaSwSDdzbHk7tIcDeguGFl5RIrZFZbDn9NGT9P9RkEDxQzaDFduuQCJCRiIv1bUaxCRVPXVotPP06rkP0I09hg3cllva9m2ktk7t1fTW5BJNMScruZxALANIBzJDxySORnGebEcmUARihmTJxr4mwMKCcDtdR9VC+7rSqB5W+zgUQhHycED88jSjg3GusfDIpyTcEOVWSQILUMIKe6Wx+TRIk4Nzn8Yp+/Wq8LhdVFVaTV+r31/siFR3xK7812N+zcSib6neYCeaoaqg0wZHn80E0hKRHNGC6kN+hnMdK+g61KVXO3l3EFs67LTOi9pTvd2MH4sxTRauyr0oeEk0RoAO1voQNwM0HySmPamCYGtQHZHgQipkXOZGw2PUDLqGGY0y9M3aJdMPrWwtXbAMmnXZTauSa6wfhl7MtRV0mqomdftq2lp1FIlvZSh5/NjSi+uoCgcewlDCCWFcCXAOurScE/uIuOoq7txJ3yQBIAaiqyyNthANnosXFS0ZM2Os3rIXqTUj8kManPxqSDsghVP/7kmBJDMNxLcaTmkhwNqCYYmEsEA3A0xguZWTA4wlhjPCNYKFGUIvsfpWxK93MEf9D71U2p7RgMeUE18wTLw1Mvkwy1DTG4XO1AYMByoJMJAQqqjU7TmGhuSWIJhI9RcnBcTeuRsLXJ04zuqPIrT6psiS4PHFjOrO9+txqpXHGhvfdV3Fz1z/2z+LauUe2XvGD3tvU1bsZjMrWxJzGElrcKu1IrgBIAABlBqkKOkMZUMssaXwFb+tfJnCEBYvjKsqcabKuGgAE7X2bs8vr9/900oI6FdSVK7Ufjrn5JTXKAMmkgy6FzBzVNE2QAiYSmzYVYheLPMoQkTaziVO5Y6EEDatkXFo4IrqbWveWR9HDHA3C6l6PZ2NBcuZxfs52fGVSSWSWDjGoZlm2IItCZZgIrhiSGqQuyhZhFMJDrHAU+HVLALkvhp1kVWKsCAnKGowaQoOhIguhDOhhMkRyG1oKJsrGn+LSV7hAZGNOajGljL9yrtkc23oAR0w5dqq279/m2j2i4TykE4EqMFbhJDNXvzyl8LBJoAQQhQCIkQBCXQn/+5JgYg3DcCBFg5hhMDlg6FE/AxAN+T0WLaRPiOWDYYj0iIiW5VngpFyQFyINFjlEIxB25BPGkWWg3wZRSnmXY+3Ii0vFK4/P3zRZWVCqriVNdF7WEvWlW7Hsqq336bPfdK+2rPTmJTeGP9DpvL2txPo3f67zVIDIAS44UzEJ4P6hPbMHnXj1kJMPW/JXqYgKcWCJtGLgijBe2ifrofdXamoB/oRM1rt6Yp33opW0uQUziiDJoDB41MPigypXTAgpJQg7M1DgzNQ0ZlVBegGjfWtVnnxbNJQkCziQw6+4Gur4VpCjjX5WbJx42hhrQrd4xe+Z3/niJv554g/Xc55SKY5hNJcXakaYHmnpF0ClwQpnycdFA2m9WCIAGsJkwgJ60CqYQhTc6BNWgT9NQQ+qEjaREvGpSYsfjrlGQsgXSSsc6zrs6Ao66qhhBV2qt3ds/c68betBjZYaNFmuk5jZAFYAKiRlwYaasGtDw6DEQGo+0uJw0qFkSGIyyohOoXpPS2oV820kNQv5u1V1Ri1CQZS4vBpAWzERFedMtJN5jf1a//uSYHiP02ouxYOZQVA4YVhhPMIkDazVFA2kbYDigmFAxaRAsy8ePBVtIPWhYLBpjQvoB9VqlhgOndwuXVSB2UBHEYHECjkOiwtF6JsKicSsgicoKjqa2KD2taH10tFn6H2mmqFqUkZxnqQfpebbQqxzWWFalKmkvI+FXcgNWg==";
const __vite_glob_1_52 = "" + new URL("魔法-ibyeTUj1.wav", import.meta.url).href;
const __vite_glob_1_15 = "" + new URL("刺猬-DCHqCwgk.wav", import.meta.url).href;
const __vite_glob_1_19 = "" + new URL("奇幻-BijbZaCc.flac", import.meta.url).href;
const __vite_glob_1_34 = "" + new URL("精灵-DFoPVN98.wav", import.meta.url).href;
const __vite_glob_1_10 =
  "data:audio/wav;base64,UklGRj4NAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YRoNAAABAPn//f8CABwAJQAsABMA8P/V/8b/1//0/xMAJgAiAAAAy/+Z/3L/fv+g/+L/EQAqACAADQD9//z/+//3/+b/5/8AADIAlgDgABEB7ABxANH/Wv8+/7n/dQAiAV8B8AARADX/pP65/ln/GADSAAEBngDY/8z+BP7F/SD+Dv8pANoADgG7ABwAsP+B/4L/nf+//+L/NwDQAIgBMgJuAtIBpABG/0b+ZP6D/xQBcwKCAnAByf8u/q39R/5x/+MAnwFsAYcA8/5O/Wf8T/xO/Vz/AQHZAasBcgBK/8D+wP4m/6j//f9bAPcAxQHIAocDDAOYAYz/sf2Z/fn+VQG0Ay8E1AJvAMD9efzv/GD+YgDbASUClgHQ/5L95PsI+5H7+v1eAPwBYwIgAYb/nf5w/uP+f//a/xAAjwCOAQwDZARMBMkCQgDt/cv9Q/+hAfsDPgSSAgQASP0z/NH8X/5wAL0B5AE+AZf/Uf2E+1P6Uvpz/Fn/xwHoAvgBMADZ/qP+ZP/+/9P/WP/W/3ABHAS1BqUGMQQPAAb8a/sX/okCgga7Br4Dkf9W/A78kv0w/xgAGACz/woAuAC7/xv9ofnW9oj3zfuhAXoF8gRBAQL9Xvt+/VEAeQF9ADL/v/8hA98HCArHB5sB5PoM+dT8HgQQCpoJfwRP/g/71fwIAAYBDv/q/AT93/8bA5kC+v0J9zby/PNJ+9IDiwchBOn9pflA+6sA3gP3AUb9zvuD//UGKw1uDJkF7/yu+Iv7WwEuBkAHigSvAbkALgELAXf/rfzy+nr8EQC3A28E7gB3++31KPPf9fP7ugGAA28Bs/7M/U7/FgBP/pX7sPvz/6UF+wlECi0HoQMBAd//IwBNAB8BJgQuBzQHfAPE/Uf64/pr/u8A+f8D/hz+JwCmABX9fPXy753zV/3dBbYGRQFG/En8swBXAur+ufpB/GICQQhLCkIHqQMUA88DwAJRAMv+IAGMB5kKDAeW/6P6iPtW/64Bff+u+5j71/9MAuL+DPe170LxwPqoAowDfP9W/Cj9mQC+ALz8Zvou/gIFiAf7BBkCHQQOCAQJbASM/r7+9QOrCFUIMASBAEUABQER/0r8vvuO/b/+k/1q+6D6jPnA+Bf6o/to/Dn+RwCgAKAAhP7o+fn4yv1wBOIHbgXTAiwDKgQ8A+gBzwHBA8YF3gXXBWgGxgUvBCABr/2i/qMB7QEJ/6L7z/n4+Rb5ffaL+Ff8//uK+rH7a/7uAMn/GPuq+Ab9UQMVBZ4DqwPnBgMHlQLu/qcBvAVTBh8E3AS2ByQIQwT3/2X+O/9XACX+kPv7+538s/h895L7Cf+k/bL77PoB/HT+SP0r+ff4If7QAnwEIQSSAz8CcgCjAHoDaQXPBDQDggS3BxAIugQeAu7/W//3AN4A0P92/pn72vtI/t/8Fvpi/Tr/Y/2+/JH8C/so+h78Nf+0AFcBwwJIA64CswE/AE7/MgCYAkAFQwZ5BM0BsgBh/xj+8P4TAaH/nf0TAPkDmQBA/aP/ZQEt/m39av6t+0r6q/yt/pL/iAJ2BMwDQAIpARwAgv6d/SkAdQPhA+AB6wAH/3z7g/pn/Nr7yfqw/uUBaQEnAkoEdQKdAbMCbwA6/3cBYAITAY4CLQSxA5UDdwRWA4gAYf+V/yb/XP6R/Xj7oflW+VT5KPnj+lH93fzM+6T9PwDz/5EAugJRAh0ABALAAy4DKwXFB+YHbAjACcsGOwM9AQD/Xv76/rP+8v0T/ev6tffV9ff2Avnm+Yj7T/5x/5UA2wKxAK39kf3B/UX/AQP8BU8HwwicCAYHMwadBLEChgEgAQ4Bq/9+/UH8mvqs+sX8Kvwk/Ff+bv64/Cz+S/5E/MX9CP/y/vcADQNoA6ME1AXxBBYFDAXmAtsBRQH2/tD8Hfy5+qb6UPxC/Lf8wP7o/y4ASQFoARoALQAcAaQBhwKnA4gDQQOsA5YDUQLjAIkAhABZ/wn+zPx2+kD5xPkq+lT71v04/rH9LAATAYYA1wBxAAEBfwLRAo8DggR4BK0EAgUCBHcDgwKq/zr+jPz3+Rb7CPyK/Ob+d/9Z/y8B9QEaALT/iv8M/+0AmAJpA6oEhASaA/ECsgGj/8r9Y/yR+836ifpc+/f78/sw/VD+yv4KAWQCIQKaAgADAgM/BIgFfgUiBvUFCwQjAw0BJP7O/PH6VPlM+RH52/jJ+Y76Vftd/Q//vABuAqYCdQNrBBcEAwUSBisGVgbzBYEE6gJRAVT/nv1I/F777fpB+hf6h/py+mL7If3y/aP/IgLRAxQFfAZiBpIF4AQQAzYBBgDv/mP+SP7i/Vb9f/wc++H5o/nd+SL7Rv1E/1IBXwMUBX4GXQfrBzcIzAeZBiEFIwPUALP+y/xR+2P6Wfmk+FD4Ufj0+Cz6pvtD/R//OgH1Ai0EjwWJBu0GDQd+BlMFFARCAnAADv8m/RX7bPoH+oz5bfpw+w/8JP2M/qj/xAAdAm0DfARHBbIFhwWyBPsDVgNCAhkB8/+V/mX9gPy/+z/7L/ty+y78Z/2T/r7/0ACHAQ8CbAKVAp8CpQJ3AiACkgG5AAUAn/9e/yz/Gv8q/y3/K/9K/2r/Hv+9/n7+T/5r/g7/nf8IAIUAyADQAPYAIAH0AMYAmgB2AFgAkACqAJQAdgAvAM7/hP9B//T+yv6T/oL+3f5U/8//dwDwAEIBtwEPAjYCVwI7Ap8BDgGbAPr/gv8b/4j+A/7v/dn9+P0w/mP+qP4c/5P/HgCUAMkA2AC6AJQAfgCFALUA8QBHAZMBqgF9AS0BsAD8/3L/7v5+/k7+J/4V/gv+NP59/tf+W//2/4sACwGGAb8B3AHaAcQBmAFiAR4BvgA/AKn/HP9+/iH+8f3j/QT+dP7O/jz/uv8dAIoA/wBpAawB1QHMAaYBWQEAAacARwDp/6j/eP9H/zz/Kf8S//n+8/7h/ub+8/4a/0L/jv/K/zgAlQD+AGEBoQHLAcUBqwFeAQYBswBVAAMAuP9t/zT/Ev/3/u7+8f4C/w3/Lv9S/4H/u//5/zYAZACMAJ4AmQB7AFYAIQDq/67/h/9c/0j/R/9T/2j/hf+r/9X/BQAyAGMAjQCxAMYA2ADSANMAtQCiAH0AXAA2ABIA8P/J/7T/of+W/4z/kv+W/5v/p/+3/8b/1f/o//v/DgAVACUALQAuADkAQQA5AEQAPwA8ADMALAAjAA4ACQDy/+j/3P/U/8j/yP+8/8D/w//N/9f/6P/2/wcAFQAfACUAKQArACwALAAjAB8AEAAEAPL/4//V/8b/xP+5/8D/w//Q/9r/7//+/xMAIQAwADYAPAA+ADkAOAArACYAFQANAP3/8f/p/+D/2//b/9j/3//h/+j/6//x//b/9v/9/wAABAARABEAGQAcAB4AHAAaABEA//8BAP//AQAAAP//AgD+/wIA/v8BAP//AgD/////AQD//wIA/v8BAP//AQAAAP//AgD9/wIAAAD+/wQA/P8CAAAA/v8DAP3/AwD9/wIA//8AAAEA/v8CAP7/AwD9/wIA//8AAAEA//8AAAEA//8AAAEA/v8CAP//AAABAP7/AgD+/wMA/f8DAP3/AgD//wAAAgD8/wQA/f8CAP//AAAAAAEA//8AAAAAAQD//wEA/v8CAP//AQD//wAAAAABAP//AQD/////BAD6/wcA+v8EAP7/AAACAP3/AwD9/wIAAAD+/wMA/f8CAAAA/v8DAP3/AgD//wAAAQD//wAAAAD//wIA//8AAAEA/f8EAPz/BAD9/wIA/v8CAP7/AgD//wAAAAAAAAAAAAABAP7/AgD+/wIA//8AAAEA/v8BAAEA/v8DAPz/AwD+/wIA/v8CAP7/AQAAAAAAAAAAAAAAAAAAAAAAAAABAP7/AgD+/wIA//8AAAEA//8BAP//AQD//wEAAAD+/wMA/v8AAAEA/v8CAAAA//8AAAAAAQD//wEA/v8CAP//AAABAP7/AwD9/wIA/v8DAP3/AwD9/wMA/f8CAAAA/v8DAP3/AgD//wEA//8AAAEA//8BAAAA//8BAAAA//8BAAAA//8CAP3/AwD+/wEAAAD//wEA//8CAP3/AwD9/wIA//8BAP//AQD+/wMA/f8DAP3/AgD//wEA//8BAP//AAABAP//AgD8/wQA/f8CAP//AQD9/wUA+/8DAAAA/v8CAP//AQD+/wMA/P8FAPv/BAD9/wIA//8BAP7/AwD9/wIA/v8DAP3/AgD//wAAAQD//wAAAAACAP3/AwD9/wIA//8BAAAA/v8DAP3/AgAAAP7/AgD//wAAAQD//wEA//8AAAEA//8BAAAA//8BAAAA//8BAAAA//8CAP7/AgD+/wEAAAAAAAAAAAAAAAAAAQD+/wIA/v8CAP//AAAAAAAAAAAAAP//AgD+/wIA/v8BAAAAAAAAAAAAAAAAAP//AgD+/wEAAAD+/wQA+/8EAP7/AQD//wEA//8BAAEA/P8FAPv/BAA=";
const __vite_glob_1_6 =
  "data:audio/wav;base64,UklGRlUKAABXQVZFSlVOSxwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZm10IBAAAAABAAEARKwAAMwEAgADABgAZGF0YecDAAAcyv9iXAE0eghMEhLAsxyQYCMrnCcywyYiASHe0BN1ZwLUF+zCP9X6KsGZjbK8uapmO6nnE61WcLERUrK/zbXPl8ApvNPByOtbWQVCth3ArDKTMkJteEyHoFPJHlrNVGM7qWtwamxSomUzUlkdLkkoTjYyKyKNLA6ksfsCC+3Wqt/wsNVt09N759jeD+TmyfRwmQZ0Ew+VYgzzoQNDz/a98unIKOD2bNq+EdkJ29en5tTGM9JWR9IUrdRjm9mut9/bGeiURPIP1P2sqwbXVQqceguXygkgQAdiHwJgl/i4fO23+OR8d+GmhOMgk+p9hvU+AwOONhE6JB77MiigiiwWuyjRpiC/dxjF7Q7/ZgfrWwQb8AShAQfM7Aj0TAkD4wcrfAUwIQHZBftszPRG3u7wtuuOgO059/I/pPcmLfm8q/hJ+/nPD/2eev/kLAGnFQKd3wLD7wKNGgNnUQR4SAdbpQkWVwxSKw5abA/xBRAuSRDY1g87Mw3m9AlvrAbzRAHK0vqTBPQSd+7ukOsv+euEH+9hG/VS/PzeqAQnkAqQSgyH1glkUgQu1f0uKPi9qfRKw/MKufXvmfq4ZACWpAQh0wZbHAgkBwnrgwhJ1AbdsgM9bACAz/3TO/x3evu/BvuMTvugL/wX3fyYMv26dP1fOf7kcf+kQAFCQQRa4QuXahOLKwtZR/rKUe34medZuOib9+1IOvY8GwCUgwqUqBOxGRlPhhkAFhVAyQy5pwMw3vpEmfTxyvHHQvJ67/R22fipFv0O4AANpQO09gSS7gTA2wMHNQKRZwBexf6ji/1sqPyoV/xUlPyRff3KnP7f3P8vCgGP3AE6PAIfQgJ6+QFHnwHPUAEECgEtzQCWpgCxkACCSACC+P9Z2v/Wrv8XRP+Zwv6Za/5vV/5Rf/7NyP5gLf9ToP/MHgCQlACdwACDswCVmQB0ogDxwwANzwDCsADvbgCpHwA3zP9Dav8oGP/d4P7T2v4HGP92g//32/89KADHiwBy6wBI+QCApQAPQQD++//T3f/q2v/W5/+s+P/kDgALHwDJAwDQzf8/xf+Q5P8P/v+XFwD9HQABEABb9v+G2P/gu/+JpP/imf/sn//5uv9M5v8gHgCvUgBISwD2HQB+//9G/f8WAABF9f+i1P+bvf+Cvv9h3v+SDgCWLQCVOgAYNgAuKwDnMQCeNAA6JwAvCQAs5P8Jyf93w//vxf//xv+bxP980P/x+v9GJgDNLwAUHQCDCQCpBQCk+P/l6f8s4P/o4/9p7f/Z9f9BAwANDwD1EwB9DwCYCQDZAwC9+v/l8/9x8/+X9f8L+/+uAgDyBQA4AwBpWE1MHgYAADw/eG1sIHZlcnNpb249IjEuMCIgZW5jb2Rpbmc9IlVURi04Ij8+DQo8QldGWE1MPg0KCTxCRVhUPg0KCQk8QldGX09SSUdJTkFUSU9OX0RBVEU+MjAyMS0wNC0wNzwvQldGX09SSUdJTkFUSU9OX0RBVEU+DQoJCTxCV0ZfT1JJR0lOQVRJT05fVElNRT4xNjoxNTo0NTwvQldGX09SSUdJTkFUSU9OX1RJTUU+DQoJCTxCV0ZfVElNRV9SRUZFUkVOQ0VfSElHSD4wPC9CV0ZfVElNRV9SRUZFUkVOQ0VfSElHSD4NCgkJPEJXRl9USU1FX1JFRkVSRU5DRV9MT1c+MjExNjgwPC9CV0ZfVElNRV9SRUZFUkVOQ0VfTE9XPg0KCQk8QldGX1VNSUQ+OTkxMzZDMUNEMEFCNDU3QkE2NTk1RkI4NDZDNkM4ODU8L0JXRl9VTUlEPg0KCTwvQkVYVD4NCgk8UFJPSkVDVD5VbnRpdGxlZDE8L1BST0pFQ1Q+DQoJPFNQRUVEPg0KCQk8TUFTVEVSX1NQRUVEPjMwLzE8L01BU1RFUl9TUEVFRD4NCgk8L1NQRUVEPg0KCTxTVEVJTkJFUkc+DQoJCTxBVFRSX0xJU1Q+DQoJCQk8QVRUUj4NCgkJCQk8RkxBR1M+MjwvRkxBR1M+DQoJCQkJPE5BTUU+QXVkaW9TYW1wbGVGb3JtYXRTaXplPC9OQU1FPg0KCQkJCTxUWVBFPmludDwvVFlQRT4NCgkJCQk8VkFMVUU+MzwvVkFMVUU+DQoJCQk8L0FUVFI+DQoJCQk8QVRUUj4NCgkJCQk8RkxBR1M+MjwvRkxBR1M+DQoJCQkJPE5BTUU+TWVkaWFEcm9wRnJhbWVzPC9OQU1FPg0KCQkJCTxUWVBFPmludDwvVFlQRT4NCgkJCQk8VkFMVUU+MDwvVkFMVUU+DQoJCQk8L0FUVFI+DQoJCQk8QVRUUj4NCgkJCQk8RkxBR1M+MjwvRkxBR1M+DQoJCQkJPE5BTUU+TWVkaWFEdXJhdGlvbjwvTkFNRT4NCgkJCQk8VFlQRT5mbG9hdDwvVFlQRT4NCgkJCQk8VkFMVUU+NjAwLjA8L1ZBTFVFPg0KCQkJPC9BVFRSPg0KCQkJPEFUVFI+DQoJCQkJPEZMQUdTPjI8L0ZMQUdTPg0KCQkJCTxOQU1FPk1lZGlhUHVsbEZhY3RvcjwvTkFNRT4NCgkJCQk8VFlQRT5mbG9hdDwvVFlQRT4NCgkJCQk8VkFMVUU+MS4wPC9WQUxVRT4NCgkJCTwvQVRUUj4NCgkJCTxBVFRSPg0KCQkJCTxGTEFHUz4yPC9GTEFHUz4NCgkJCQk8TkFNRT5NZWRpYVN0YXJ0VGltZTwvTkFNRT4NCgkJCQk8VFlQRT5mbG9hdDwvVFlQRT4NCgkJCQk8VkFMVUU+MC4wPC9WQUxVRT4NCgkJCTwvQVRUUj4NCgkJCTxBVFRSPg0KCQkJCTxGTEFHUz4yPC9GTEFHUz4NCgkJCQk8TkFNRT5NZWRpYVRyYWNrVGl0bGU8L05BTUU+DQoJCQkJPFRZUEU+c3RyaW5nPC9UWVBFPg0KCQkJCTxWQUxVRT5TdGVyZW8gT3V0PC9WQUxVRT4NCgkJCTwvQVRUUj4NCgkJCTxBVFRSPg0KCQkJCTxGTEFHUz4yPC9GTEFHUz4NCgkJCQk8TkFNRT5Qcm9ncmFtTmFtZTwvTkFNRT4NCgkJCQk8VFlQRT5zdHJpbmc8L1RZUEU+DQoJCQkJPFZBTFVFPkN1YmFzZSBMRSBBSSBFbGVtZW50czwvVkFMVUU+DQoJCQk8L0FUVFI+DQoJCQk8QVRUUj4NCgkJCQk8RkxBR1M+MjwvRkxBR1M+DQoJCQkJPE5BTUU+UHJvZ3JhbVZlcnNpb248L05BTUU+DQoJCQkJPFRZUEU+c3RyaW5nPC9UWVBFPg0KCQkJCTxWQUxVRT5WZXJzaW9uIDEwLjAuNjA8L1ZBTFVFPg0KCQkJPC9BVFRSPg0KCQk8L0FUVFJfTElTVD4NCgk8L1NURUlOQkVSRz4NCjwvQldGWE1MPg0KIA==";
const __vite_glob_1_4 =
  "data:audio/wav;base64,UklGRlUKAABXQVZFSlVOSxwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZm10IBAAAAABAAEARKwAAMwEAgADABgAZGF0YecDAAAcyv9iXAE0eghMEhLAsxyQYCMrnCcywyYiASHe0BN1ZwLUF+zCP9X6KsGZjbK8uapmO6nnE61WcLERUrK/zbXPl8ApvNPByOtbWQVCth3ArDKTMkJteEyHoFPJHlrNVGM7qWtwamxSomUzUlkdLkkoTjYyKyKNLA6ksfsCC+3Wqt/wsNVt09N759jeD+TmyfRwmQZ0Ew+VYgzzoQNDz/a98unIKOD2bNq+EdkJ29en5tTGM9JWR9IUrdRjm9mut9/bGeiURPIP1P2sqwbXVQqceguXygkgQAdiHwJgl/i4fO23+OR8d+GmhOMgk+p9hvU+AwOONhE6JB77MiigiiwWuyjRpiC/dxjF7Q7/ZgfrWwQb8AShAQfM7Aj0TAkD4wcrfAUwIQHZBftszPRG3u7wtuuOgO059/I/pPcmLfm8q/hJ+/nPD/2eev/kLAGnFQKd3wLD7wKNGgNnUQR4SAdbpQkWVwxSKw5abA/xBRAuSRDY1g87Mw3m9AlvrAbzRAHK0vqTBPQSd+7ukOsv+euEH+9hG/VS/PzeqAQnkAqQSgyH1glkUgQu1f0uKPi9qfRKw/MKufXvmfq4ZACWpAQh0wZbHAgkBwnrgwhJ1AbdsgM9bACAz/3TO/x3evu/BvuMTvugL/wX3fyYMv26dP1fOf7kcf+kQAFCQQRa4QuXahOLKwtZR/rKUe34medZuOib9+1IOvY8GwCUgwqUqBOxGRlPhhkAFhVAyQy5pwMw3vpEmfTxyvHHQvJ67/R22fipFv0O4AANpQO09gSS7gTA2wMHNQKRZwBexf6ji/1sqPyoV/xUlPyRff3KnP7f3P8vCgGP3AE6PAIfQgJ6+QFHnwHPUAEECgEtzQCWpgCxkACCSACC+P9Z2v/Wrv8XRP+Zwv6Za/5vV/5Rf/7NyP5gLf9ToP/MHgCQlACdwACDswCVmQB0ogDxwwANzwDCsADvbgCpHwA3zP9Dav8oGP/d4P7T2v4HGP92g//32/89KADHiwBy6wBI+QCApQAPQQD++//T3f/q2v/W5/+s+P/kDgALHwDJAwDQzf8/xf+Q5P8P/v+XFwD9HQABEABb9v+G2P/gu/+JpP/imf/sn//5uv9M5v8gHgCvUgBISwD2HQB+//9G/f8WAABF9f+i1P+bvf+Cvv9h3v+SDgCWLQCVOgAYNgAuKwDnMQCeNAA6JwAvCQAs5P8Jyf93w//vxf//xv+bxP980P/x+v9GJgDNLwAUHQCDCQCpBQCk+P/l6f8s4P/o4/9p7f/Z9f9BAwANDwD1EwB9DwCYCQDZAwC9+v/l8/9x8/+X9f8L+/+uAgDyBQA4AwBpWE1MHgYAADw/eG1sIHZlcnNpb249IjEuMCIgZW5jb2Rpbmc9IlVURi04Ij8+DQo8QldGWE1MPg0KCTxCRVhUPg0KCQk8QldGX09SSUdJTkFUSU9OX0RBVEU+MjAyMS0wNC0wNzwvQldGX09SSUdJTkFUSU9OX0RBVEU+DQoJCTxCV0ZfT1JJR0lOQVRJT05fVElNRT4xNjoxNTo0NTwvQldGX09SSUdJTkFUSU9OX1RJTUU+DQoJCTxCV0ZfVElNRV9SRUZFUkVOQ0VfSElHSD4wPC9CV0ZfVElNRV9SRUZFUkVOQ0VfSElHSD4NCgkJPEJXRl9USU1FX1JFRkVSRU5DRV9MT1c+MjExNjgwPC9CV0ZfVElNRV9SRUZFUkVOQ0VfTE9XPg0KCQk8QldGX1VNSUQ+OTkxMzZDMUNEMEFCNDU3QkE2NTk1RkI4NDZDNkM4ODU8L0JXRl9VTUlEPg0KCTwvQkVYVD4NCgk8UFJPSkVDVD5VbnRpdGxlZDE8L1BST0pFQ1Q+DQoJPFNQRUVEPg0KCQk8TUFTVEVSX1NQRUVEPjMwLzE8L01BU1RFUl9TUEVFRD4NCgk8L1NQRUVEPg0KCTxTVEVJTkJFUkc+DQoJCTxBVFRSX0xJU1Q+DQoJCQk8QVRUUj4NCgkJCQk8RkxBR1M+MjwvRkxBR1M+DQoJCQkJPE5BTUU+QXVkaW9TYW1wbGVGb3JtYXRTaXplPC9OQU1FPg0KCQkJCTxUWVBFPmludDwvVFlQRT4NCgkJCQk8VkFMVUU+MzwvVkFMVUU+DQoJCQk8L0FUVFI+DQoJCQk8QVRUUj4NCgkJCQk8RkxBR1M+MjwvRkxBR1M+DQoJCQkJPE5BTUU+TWVkaWFEcm9wRnJhbWVzPC9OQU1FPg0KCQkJCTxUWVBFPmludDwvVFlQRT4NCgkJCQk8VkFMVUU+MDwvVkFMVUU+DQoJCQk8L0FUVFI+DQoJCQk8QVRUUj4NCgkJCQk8RkxBR1M+MjwvRkxBR1M+DQoJCQkJPE5BTUU+TWVkaWFEdXJhdGlvbjwvTkFNRT4NCgkJCQk8VFlQRT5mbG9hdDwvVFlQRT4NCgkJCQk8VkFMVUU+NjAwLjA8L1ZBTFVFPg0KCQkJPC9BVFRSPg0KCQkJPEFUVFI+DQoJCQkJPEZMQUdTPjI8L0ZMQUdTPg0KCQkJCTxOQU1FPk1lZGlhUHVsbEZhY3RvcjwvTkFNRT4NCgkJCQk8VFlQRT5mbG9hdDwvVFlQRT4NCgkJCQk8VkFMVUU+MS4wPC9WQUxVRT4NCgkJCTwvQVRUUj4NCgkJCTxBVFRSPg0KCQkJCTxGTEFHUz4yPC9GTEFHUz4NCgkJCQk8TkFNRT5NZWRpYVN0YXJ0VGltZTwvTkFNRT4NCgkJCQk8VFlQRT5mbG9hdDwvVFlQRT4NCgkJCQk8VkFMVUU+MC4wPC9WQUxVRT4NCgkJCTwvQVRUUj4NCgkJCTxBVFRSPg0KCQkJCTxGTEFHUz4yPC9GTEFHUz4NCgkJCQk8TkFNRT5NZWRpYVRyYWNrVGl0bGU8L05BTUU+DQoJCQkJPFRZUEU+c3RyaW5nPC9UWVBFPg0KCQkJCTxWQUxVRT5TdGVyZW8gT3V0PC9WQUxVRT4NCgkJCTwvQVRUUj4NCgkJCTxBVFRSPg0KCQkJCTxGTEFHUz4yPC9GTEFHUz4NCgkJCQk8TkFNRT5Qcm9ncmFtTmFtZTwvTkFNRT4NCgkJCQk8VFlQRT5zdHJpbmc8L1RZUEU+DQoJCQkJPFZBTFVFPkN1YmFzZSBMRSBBSSBFbGVtZW50czwvVkFMVUU+DQoJCQk8L0FUVFI+DQoJCQk8QVRUUj4NCgkJCQk8RkxBR1M+MjwvRkxBR1M+DQoJCQkJPE5BTUU+UHJvZ3JhbVZlcnNpb248L05BTUU+DQoJCQkJPFRZUEU+c3RyaW5nPC9UWVBFPg0KCQkJCTxWQUxVRT5WZXJzaW9uIDEwLjAuNjA8L1ZBTFVFPg0KCQkJPC9BVFRSPg0KCQk8L0FUVFJfTElTVD4NCgk8L1NURUlOQkVSRz4NCjwvQldGWE1MPg0KIA==";
const __vite_glob_1_5 = "" + new URL("click-3-D0aaNxsD.flac", import.meta.url).href;
const __vite_glob_1_3 =
  "data:audio/wav;base64,UklGRtYPAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YaoNAAD8BZkQxBoyJI4sozM2OS89aD/SP3U+UTt8NhUwUChdH4UVDgtiALf1QOtS4UDYXdDQydXEg8HxvzXAQcIMxnnLadKm2vXjGe6m+FED/Q1OGPEhkSoCMvc3WzwGP+k/Bj9qPA44IDLGKi4ikxhRDrQDGPmL7m/kGNvL0tTLUMZuwkTA6b9WwYLEXsnFz4rXduBN6rX0Wv/1CWwUUx5eJ0AvzTXQOik+wz+OP5k95TmHNK4thyVHHDsStQcR/XTyI+h53srVSs4vyK3D5MDav5jAHcNax4PMoNP822Llfe8L+qcENQ9gGdwiViuaMmk4nzwkP+k/4D4WPKQ3mDEnKn8h5BeiDQ0Dcfjz7ebjptp40pDLI8ZQwj3A8b9lwZjEfMnkz6jXlOBd6r30Wv/1CV0UPB4/JyIvrzW5Oho+vD+dP7A9EjrLNAku+SXIHGMT+whu/tnzkOnX3wnXY88ayVzEP8Hpv1TAfsJYxtTLxNL62kHkRu69+FED2A0SGKUhPiqnMas3HjzgPuk/Kz+uPHg4uDKEKxkjqxmIDwIFdfrv79PlbtwD1N7MJcf/wonA2r/rwLzDPshCzrvVW97u5yjytvxDB7IRqBvgJA8t9zNrOUY9cD/aP4U+bzu5Nn8w6CgpIH8WPgywASv3y+zk4srZwtEHy8DFG8IuwPi/i8HNxLnJINDl18Lgg+rT9GH/5gk/FA8eCiftLno1jDr8PbQ/rD/lPW06VDW4Ls0m0h36E5oJFf+P9D7qNOFP2IPQDcoKxbHBCMAXwO3BbcWOyirRDdkI4tjrMfamAC0LbhUgH/0nsi8SNvY6OT7LP5Y/qD0LOtM0Jy4uJiMdRBPsCG7+8PO26QzgRdefz1fJicRlwfG/PcBIwv3FS8sV0h7aOOMe7X73/AF6DK0WTyD/KHAwqTZgO3U+2j9/P2w9qDlaNJAthyV1HJYSPQjH/VjzJemS39vWTM8ayWPETsHpv0TAWMIbxmrLNNI82k7jLu2G9/wBawyeFjEg6ChwMKk2YDt1Pto/fz9sPag5WjSQLYcldRyWEj0Ix/1Y8yXpkt/b1lTPGsm+xIPB+L8uwBPCosXKymfRSdk94v7rQPamABYLUBXyHsAndS/dNcg6Gj68P6w/3j1mOlw11i4DJyUebBQqCsT/VPUa62HhhNjA0ELKP8XXwRfAD8DAwRnFFMp70DjYDuG46vL0Yf/PCREUyh23JpIuJjVAOsc9nT/LP0g+FDtONg0wdijHHzsWGAywAUn3CO0/4zzaO9KByyvGbsJUwOm/N8E2xM7I4s5L1tzeUehl8s38LAd9EVQbdiSdLIUzATn6PEo/6T/QPgc8pDe+MXoqCCKpGKQOTATl+ZTvnuVm3CHUC81ixzTDr8Dav5DA98L/xorMgtOh28Lkoe7r+EIDmw2nFw0hlyn4MAU3lTuUPuI/dz9kPag5YTSuLcQlyBwIE9UIdv4d9PrpbuC31xnQyMnsxKnBCMAewN7BTsVJysDQddhD4d7qCfVp/8AJ8xOdHYEmVS7qNBI6oT2WP9o/dT5oO8A2rDBDKbogTBdHDfYCpvhs7pzkg9tr04PM98b3wpDA2r/VwHjDtcd1zZPU2NwQ5vfvOfqJBNoOyBgXInMqrzGVN/g7wT7pP1k/ID1FOegzHi0dJRocWRImCNf9fvNx6fXfVdfNz4zJxsSSwQDAD8CxwfvE0MkZ0KjXSODF6dHzIv5jCJYSRxw7JTUt7zNNOSA9WT/pP8k+/zukN80xoCpMIgwZJQ/kBJv6YfB65kLd9dTQzQHIrcPzwOK/ecDCwpzGAszL0sXayOOB7az39AE+DEoWvx9gKOAvITbuOik+wz+0Pws+uTrdNZQvBShsH/cV8guoAWj3RO2a46batdL6y5XGusJ5wOK/88Clw/LHss3P1A3dNuYO8Ej6iQTDDqIY4iE+KnIxYDfKO6o+4j9wP109qDlpNMwt+SUcHXkTXgkk/9v0zupK4ZPY5tB/ynzFBMIuwPG/P8EuxLDIpc7h1T3efOdj8Zb7zwX6D8IZ5CIaKygy6DctPOA+8T9RPxg9RTnvMzwtWiV1HNIStwh9/kP0RurR4CnYktBCylbF7cEmwADAi8GvxF7Jec/j1l3ftOii8tz8FQc5EfIa/CMNLPUygDiXPA0/8T8zP9Q84zhuM6wssyTGGyQSCAje/azztulY4MbXRtAFyinF18EewAjAmsHGxHzJmM/51nTfyuix8tz8DgcpEdsa3iPuK9YyaTiAPA0/8T8zP9Q84zhuM6wssyTGGyQSEAje/azztulY4MbXRtAFyinFE8I1wPi/XcFjxOzI4s4d1nLequd68Z37xwXcD5wZtiLlKvMxszf/O8E+6T9wP1U9oDl4NOstLiZvHesT7gnL/5n1m+sf4mjZs9E1ywzGZ8JbwOm/GcHqw0XIDc4j1VndeuY78Ff6gQSdDm0YnSHqKR4x7jZ3O3U+2j+dP8c9VjprNSIvmicJH7MVzAuoAYb3ie3u4xHbLtNszAfHDsOnwOK/tsAkwyXHmcxj003bMuTN7dL39AEQDPcVTR/XJ1cvmDV1OtY9pT/SP18+WDvINtIwlylKIRkYSQ4uBBP6/u9F5jPdpNWHzqjINsROwfi/PcAbwpPFf8rP0FfY4OA36hb0Kv5FCEISzhujJI4sSDO1OK48HD/xPys/zDzbOH0zyizvJCEclhKYCIX+afSK6izhm9gM0bTKucU5wkTA8b83wRfEeshKzmDVjt2g5lLwX/p5BH4OOBhZIZcpyzC5Nkk7Vz7SP6w/9D2qOuw1wS9nKPwfxBb0DOcC3Pje7kPlV9xW1G7N1Melw/rA6b9qwI3CMsZTy8nRb9kX4n3rXPVw/3wJahPfHJYlWy3vMy85AT1CP/E/Bj+APHg4/DI6LFAkcxvnEZEIhf6A9KjqWuHQ2EjR6crmxVjCW8DpvxnB08MQyLrNqtSy3J7lMu8n+TMDOA35FiIghijYL/M1sjr8PbQ/0j9XPlE7zzbpMMQphyF0GMoOxQTB+sTwGucP3tnVvM7dyGPEbMEAwC7A7cE/xQXKMNCu1vPeBei38bT7sQWmD0EZPSJcKmMxKjeVO30+2j+lP9Y9fDqvNYwvMijOH54W5QznAuP4/O5x5Yzci9SrzQnI08MZwem/VMBYwt/F2soq0arYJOFs6jT0Mv4uCBUSkRtYJDos9TJpOHE8/j7xP1k/Jz2ZOYc0IC6YJg8exxT/CgIBDfc17cjjEdtF05nMPMdDw83A4r+JwMLChsauyyTSw9lc4qvrevV4/20JPROiHEolBy2cM+M4xTwkP/g/Mz/jPBA5yTNELY8l7hyQE8AJy//O9f7rp+IH2mHS3MusxuDCvsDiv5jA2cKcxszLQ9Lh2XLiuuuC9Xj/ZQkuE4wcNCXpLH0zzDi2PBw/+D9CPwE9PjkONJct+SVoHRkUWApiAHX2rexO46ba8dJdzA7HJMO+wOK/mMDZwpzGzMtD0uHZcuK664r1eP9WCQATOByzJBQsdDKNN0I7ez05Pmw9Kzt2N2UyIyzRJJMcthNnCvIAlfdW7o/lcN081hnQLcuPx1bFkcQ4xVPHw8qBz2fVV9wj5I7sZPVn/lIHIBCEGEggMCcWLdwxXDWNN1o40TfsNbEyRi6zKC4i0xraEnYKdQL8+aDxn+k24orb2dUy0bLNcct3ytLKbMxEz0XTV9hj3jTlpeyA9JD8kASCDCAUPhudISEnqisaL1sxbDJGMuIwVS6oKvklZiAHGg8TrgsXBIn8CfXF7QPn6OCZ2zbX3dOU0XTQe9Cj0ezTPteK2xvg8uVZ7DLzSPpdAXIISw/CFagb2CAsJZUo+ypRLJUsyCvyKRknVSO9HmcZeRMhDYUG4v8++cjypewD5xDi2t2B2hrYrtY81szWV9jU2jXeY+JA563si/Ku+Oj+EQUdC+UQOxb5GgIfRCKrJC4mviZjJiQlCiMTIF4cAxgXE8ENHwhfAq/8Bfeg8ZbsFOgr5Pfgid7v3DHcT9xC3QrfluHZ5LvoJu0D8iP3avyoAegG8guoEO0UqRjGGy0ezh+yIMkgGiCfHnUcnBksFjsS3w04CWoEnv/Q+in2xvEK7nvqfOcd5WXjXOIQ4nLii+NS5bLnoeoK7t3xA/ZP+rP+/gJDB1ILDw9oEkgVmBdYGXEa6hq9GvAZhBiHFgoUExG5DRsKQQZXAnb+o/ru9n7zYfC27X3rzOmk6A3oDeid6LbpV+ty7ffv1/L79fL4Y/zT/zMDhQapCYIMBw8pEdISChTAFPwUuBTzE7wSExEPD7AMDAo0Bz0ENwFI/mH7l/gL9sLzzfE78AzvRu7z7RHuku5978vwbfJa9Iz26/ho+/z9eQD2Al0FlgeaCVILvwzfDZ0O/w4HD7QODQ4SDdMLUAqRCKsGnwSMAnEAbv5y/JT64/hg9yH2J/Vx9Af06PMO9ID0L/Uh9kL3l/gL+p37Rv3o/oEAEwKOA+sEIgYkB/kHkQjzCBkJCgnGCEwIpQfZBuYF1AStA30CRgEeAP7+7f3r/A/8SvvB+k/6/Pne+d75BPpP+rr6Qvva+4n8Rv0E/sn+h/81ANwAcwH8AW4CyQIGAywDOwMzAxUD5wKjAlcCBAKoAU0B8gCfAEsABwDT/6X/f/9w/2n/af94/8v/AABTQVVSAAIAADEsIDAsIDUsIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const __vite_glob_1_38 = "" + new URL("获得金币-BcKmNSSu.wav", import.meta.url).href;
const __vite_glob_1_30 = "" + new URL("消耗金币-CMQsqlZ_.wav", import.meta.url).href;
const __vite_glob_1_29 = "" + new URL("波动-CIVW9oc2.wav", import.meta.url).href;
const __vite_glob_1_43 = "" + new URL("调皮-Ca0IeVq-.wav", import.meta.url).href;
const __vite_glob_1_2 = "" + new URL("bo-DXfSKxzG.wav", import.meta.url).href;
const __vite_glob_1_13 = "" + new URL("slot-machine-tick-DmUKzGjN.mp3", import.meta.url).href;
const __vite_glob_1_26 = "" + new URL("敲打-D9CXP71W.wav", import.meta.url).href;
const __vite_glob_1_33 = "" + new URL("电波-DcNE9f2v.wav", import.meta.url).href;
const __vite_glob_1_9 = "" + new URL("hi-hat-D8cH5bQi.wav", import.meta.url).href;
const __vite_glob_1_31 = "" + new URL("火把-YZzPXxOI.wav", import.meta.url).href;
const __vite_glob_1_36 = "" + new URL("节拍-Df8Iahta.wav", import.meta.url).href;
const __vite_glob_1_48 = "" + new URL("镖-agd0Xv0z.wav", import.meta.url).href;
const __vite_glob_1_11 = "" + new URL("icemagic-DEj2g-aI.mp3", import.meta.url).href;
const __vite_glob_1_7 = "" + new URL("correct-BRE0Dt2r.mp3", import.meta.url).href;
const __vite_glob_1_49 = "" + new URL("雪球-Bw9uVIO-.mp3", import.meta.url).href;
const __vite_glob_1_18 = "" + new URL("大锤-BzfXRtGY.wav", import.meta.url).href;
const __vite_glob_1_45 = "" + new URL("重剑-D4JPhUTy.flac", import.meta.url).href;
const __vite_glob_1_24 =
  "data:audio/wav;base64,UklGRmAOAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YTwOAAAsAEMAIQA4ADgALAA4AEMATgAWADgALABOAE4AOAAhAEMAQwBDACwAQwA4ACEAQwBDACwAQwAhAEMALAA4AEMAOABDAEMATgA4ABYALABDAE4AIQBOAGQAWQBDACwATgBDAFkAOAA4AEMAOABOAEMATgBDADgATgBDAFkALAA4ACEAOABOADgATgBOACEAOABDACwAFgBDAE4AQwBDADgALAA4ACwALABDAE4AQwAhADgAQwBDACwAOAAsACwAOABOAEMAOABDADgATgAsAIYAsv+IAfz9YgTS+aYKA/FeGGTZvFYAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgO1NUAzLLNkYjyXiHEYirh6QIIMf3R94H3gfVh9hHykfEx/8Hvwe5h7PHq4eoh6MHnYegR5UHhweJx4yHgUeBR7YHdgdtx2VHaAdlR1oHVIdUh1HHTAdAx0aHfgc7RzLHNYcwByqHJ4ciBx9HHEcZhxFHEUcIxwMHAwc9hvrG+sbyRu+G6cbnBucG4YbkRtvG04bQhtOGyEbIRsKGwob6RrSGt0asRqxGrEasRqaGngaeBpXGlcaYho1GjUaKhofGggaCBryGf0ZuhnFGcUZrxmvGZgZjRmCGWAZVRlgGUoZMxkzGTMZERkRGfsY8BjOGOUY2RisGKwYoRiAGIAYgBhpGGkYUxhTGDEYGxg8GAQYGxgEGPkX7hfXF+4XthfBF6oXtheUF5QXfhd+F3IXfhdnFy8XOhdFFy8XDRcCF+AWAhf3FuwW4BbVFuAWyhaoFpIWkhZlFp0WhxZwFloWZRYtFloWLRZDFiIWOBYiFhYW9RXqFeoV0xXeFb0VmxWxFbEVeRWxFXkVeRVjFWMVWBVBFVgVFBU2FTYVIBUUFRQV8xT+FOgU3BTRFMYUxhS7FKQUrxSZFJkUgxSDFGwUdxRKFFYUPxQ/FEoUNBQeFCkUEhQSFOUT/BPxE9oT2hPaE7kTzxO5E6ITjBOXE6ITgBN1E3UTdRM9E2oTPRM9EycTMhMcExwTHBMFE/oS+hLjEuMS2BLNEs0SwhKgEpUSoBKKEqASfhJdEnMScxJdEl0SRhIwEjASOxIOEjsSJRIOEu0R+BEOEuER4RHWEbQRyxG0EbQRwBHAEXwRnhGpEXwRnhFxEWYRfBFPEWYRWxEjEUQRIxFEESMRFxEXEQERDBH2ENQQ9hDqEMkQvhC+ENQQnBCyEKcQnBCREIYQhhBvEHoQWRB6EGQQTRB6EE0QLBBCECwQFRAhECEQChD/D/QP/w/oD9IP0g/oD90PpQ/HD8cPvA+aD6UPjw+DD5oPgw+DD1cPbQ94D1cPVw9AD0sPKg8TD0APHg/9DggPEw/yDv0O8g7mDvIO2w7mDtsOxQ7FDsUOxQ6uDpgOrg6uDo0OjQ6YDo0OgQ5VDnYOYA5VDj4OSQ5VDjMOMw4+DigOHA4oDhEOHA7wDREO5A3ZDfAN5A3kDc4Ntw3ODcMNrA2sDZYNtw2sDYsNlg2LDWkNlg1HDX8NXg1eDUcNXg1HDUcNRw0aDTENBA1HDQ8N+QwPDQ8N7Qz5DAQN4gztDNcM1wzMDMEMzAzBDLUMqgyUDLUMlAyfDJ8MfQyIDJQMcgxnDGcMcgxcDGcMUAxQDDoMOgwvDDoMGAwvDC8MDQwjDCMMDQwCDOsLAgz3C/cL4Au/C+sLygvVC8oLvwuzC50LvwuSC5ILqAuSC4YLhgt7C1oLewt7C3ALZQuGC0MLWgtaC04LQws4CzgLLQs4CyELCwsWCwsLIQsLCxYLCwsAC+kK6QrpCt4K3grICrwKvArTCqYKvArICrwKvAqECqYKmwpuCpAKhAp5CpAKVwpXCmMKbgpjCkwKVwo2CkEKTAo2CisKQQo2Ch8KHwofCgkKKwoUChQK5wnyCecJ5wnRCfIJ3AnRCecJugnRCdwJugm6CcYJmQmvCY4JmQmZCaQJdwmOCY4JdwmOCY4JggmOCY4JVQlsCUoJSglVCVUJSglKCTQJPwkpCT8JHQkSCTQJNAkpCR0JKQkHCRIJEgnwCPwI/AjlCM8I5QjaCNoI5QjaCMQIxAjPCLgIxAitCKIIuAiLCLgIlwiiCKIIdQiiCIAIdQiLCIsIagh1CHUIgAhqCGoIaghTCFMIUwgmCEgIPQgmCD0IMggyCCYIJggbCBAIBQgQCBsIBQjuBwUI7gcFCPoH7gfjB+MH7gfNB8EH4wfNB8EHwQfYB6sHtgegB80HlQe2B6AHoAeVB4kHfgeVB3MHfgeJB3MHfgeVB3MHUQdzB1wHaAdcBzsHXAdGBzAHRgc7BzAHRgckBzAHJAcZBw4HDgckBw4HDgcDBxkHGQfsBhkH1gYDB+wG4QYOB/gGywbLBuEGywa/BqkGvwa/BrQGtAa0BqkGngapBrQGngaeBpMGqQaHBnEGkwZmBnEGcQaTBocGcQZmBnEGTwZPBmYGWgZaBmYGWgZEBmYGOQZEBkQGOQYiBiIGOQYuBi4GLgb1BRcGFwYMBgwGAQb1Bd8FAQb1BeoF9QX1BeoF3wXUBd8F6gXqBeoFvQXUBdQFpwXJBckFvQWyBb0FsgW9BacFpwWyBacFnAWnBZwFnAWcBZAFegWcBZAFkAVkBW8FhQVvBXoFbwVkBVgFbwVNBWQFTQVNBU0FNwVNBU0FQgVNBUIFTQVCBSsFNwU3BSAFKwUgBRUFKwUKBSAFCgUKBegE/wTzBAoF/wQKBfME8wToBOgE8wT/BN0E8wTSBN0E3QTHBPMEuwToBN0ExwTdBNIE0gS7BLsEsASwBKUEsASaBLsEpQSaBLAEgwSlBHgEgwR4BI4EjgSDBI4EmgSDBHgEYgSDBGIEeARtBG0ESwQ1BG0EYgRLBEAEYgRLBFYEVgQ1BCkEKQQpBCkEKQQ1BCkEHgQeBBMEKQQTBP0DEwQIBBMECAQIBPEDCATmA/0D5gPmA/0D/QP9A/0D2wPQA9sD5gPQA+YD2wPbA9sD0AOuA8QD0APEA6MD0AO5A7kDrgPEA64DowO5A6MDmAOuA64DowOjA64DdgN2A2sDgQOMA3YDgQOBA18DjANrA2sDjANfA1QDXwN2A18DXwNrA18DdgNrA0kDVAM+A1QDMwNJAz4DPgM+Az4DMwNJAzMDSQMcAxwDPgMcAxEDJwMRAycDEQMGAz4DHAMGAwYDBgP6AhEDEQMGA/oC7wIRA+QC7wLvAuQC5ALvAuQC+gLZAtkCtwLvAu8C5ALZAtkCzgK3As4C2QK3AqwCtwK3ArcCoQK3AsIClQKsAs4CoQKVArcClQKsApUCoQKKAsICigKVAn8CoQJ/AooCigKKApUClQJpAl0ClQKhAooCdAJSAn8CUgJpAl0CdAJSAl0CdAJdAkcCXQJSAl0CXQJSAlICaQJdAmkCPAJSAjECJQIxAjECRwIxAhoCUgIlAiUCJQIxAiUCGgIaAhoCMQIxAhoCBAIaAiUCDwIlAgQCBAIPAgQCGgIPAhoCDwIEAvgBDwL4Ae0B+AEEAuIBBAIEAgQCDwLtAfgBBAL4AeIB7QHMAe0B7QHtAeIB4gHiAeIB1wHXAcwBtQHXAdcBwAHMAcwBzAG1AcwBwAG1AcABwAHAAbUBwAG1AbUBtQGIAaoBqgGfAZ8BqgG1AZMBtQGTAZMBqgGTAZ8BfQGqAZMBnwF9AX0BnwFnAZMBfQGfAaoBZwGTAX0BcgFyAXIBZwGIAXIBZwFnAX0BcgFyAX0BWwFQAVABWwFQAXIBUAFnAWcBZwFbAToBUAFyAUUBOgFQAUUBLgFFAToBOgEjAToBIwEuAUUBOgFFARgBOgEjARgBLgEuAToBGAEuAS4BGAEYAS4BGAECARgBLgECAQ0BGAH2ABgBAgEjAfYADQEjAQ0BAgECAQ0BGAENARgBAgHrAPYA9gDrAPYA4AD2AAIBAgHrAOsA9gDrAOAA6wDrAMkA1QD2AOAA1QDrANUA6wDVANUA1QDVANUAyQDrAMkAvgDgANUA1QC+AMkAswDJANUA4AC+AOAAswC+AL4AswCzALMAvgC+AJ0AvgDVAKgAyQC+AKgA1QCoAKgAqADJAL4AswCoAKgAswCdAKgAqACdAJEAqACRAKgAnQCdAJ0AswCdAJEAnQCdAJ0AkQCdAJ0AnQCdAIYAkQCdAHAAewCRAJ0AewB7AJEAewBZAHAAewB7AHsAhgBkAJEAcAB7AHAAcABwAHsAcAB7AIYAhgBwAHsAcABwAHAAZABkAGQAZABwAFkAZAB7AEMAZABwAFkAZABOAFkAQwBZADgAWQA4AGQAZABDAGQATgBDAFkATgBZADgAZAAsAE4ATgBDAE4ATgBOAEMALABOADgAIQBZAFkATgAsADgAOAAsACwALAAsADgAQwA4ADgAQwA4ACwAOAA4ABYAIQA4ABYAIQAhAEMALAAsABYACwAhAAsAFgAAABYACwAWACEACwALADgAFgALACEAAAAAABYAFgAAAAAALAD1/ywACwAhAOr/CwALAAAAFgAWAAsACwD1/xYAAAAAAPX/9f8AAN//CwALAPX/6v8AAAAACwDq/+r/CwAAAAAA6v/q/wsA9f/1/wAA6v/f/+r/6v+9/+r/3//1/9//6v/f//X/1P/1/8j/1P/q/8j/9f/U/+r/yP/q/9//1P/1/+r/9f/U/9T/6v/f/+r/1P/U/+r/1P/f/9T/1P/U/8j/1P/f/73/yP+9/73/yP/I/7L/vf/U/73/1P/f/7L/yP+y/73/vf/U/9T/1P+9/9T/vf/U/73/yP+9/8j/p/+n/73/vf+n/73/vf+9/8j/sv+y/73/sv+9/6f/sv+c/5z/vf+y/6f/sv+c/7L/p/+Q/6f/vf+c/5z/p/+F/w==";
const __vite_glob_1_14 = "" + new URL("wei-MjoY0wTG.ogg", import.meta.url).href;
const __vite_glob_1_54 = "" + new URL("鼠鼠-Ctxc9yOy.wav", import.meta.url).href;
const __vite_glob_1_40 = "" + new URL("蝙蝠-CSn0a06p.wav", import.meta.url).href;
const __vite_glob_1_35 = "" + new URL("结铃-rd4aeYZq.wav", import.meta.url).href;
const __vite_glob_1_46 = "" + new URL("铃铛-Ba_pz_gF.wav", import.meta.url).href;
const __vite_glob_1_44 = "" + new URL("跃迁-B8ae_zx9.mp3", import.meta.url).href;
const __vite_glob_1_50 = "" + new URL("风-C_FYzfQZ.mp3", import.meta.url).href;
const __vite_glob_1_53 = "" + new URL("鸟叫-DgVpglem.wav", import.meta.url).href;
const __vite_glob_1_42 = "" + new URL("锚-Bc2x0hSh.wav", import.meta.url).href;
const __vite_glob_1_47 = "" + new URL("锚-Bc2x0hSh.wav", import.meta.url).href;
const __vite_glob_1_39 = "" + new URL("蜘蛛-Ty8n0Hsc.ogg", import.meta.url).href;
const __vite_glob_1_8 = "" + new URL("drip-CAvGNOPg.wav", import.meta.url).href;
const __vite_glob_1_32 = "" + new URL("鼠鼠-Ctxc9yOy.wav", import.meta.url).href;
const __vite_glob_1_22 = "" + new URL("弹弓-BgdJxc8x.wav", import.meta.url).href;
const __vite_glob_1_28 = "" + new URL("沙虫-CFLOAg5l.wav", import.meta.url).href;
const BGM_URLS = {
  "bgm-1": __vite_glob_1_0,
  "bgm-2": __vite_glob_1_1,
};
function getAvailableBgmTrackIds() {
  return [...DEFAULT_BGM_TRACKS, ...getWorkshopMusic().map((track) => track.qualifiedId)];
}
function getBgmUrl(track) {
  return BGM_URLS[track] ?? getWorkshopMusicUrl(track);
}
const SFX_URLS = {
  slash: __vite_glob_1_25,
  dagger: __vite_glob_1_16,
  axe: __vite_glob_1_27,
  dart: __vite_glob_1_51,
  arrow: __vite_glob_1_21,
  bow: __vite_glob_1_20,
  eat: __vite_glob_1_17,
  potion: __vite_glob_1_37,
  shield: __vite_glob_1_41,
  magic: __vite_glob_1_52,
  hedgehog: __vite_glob_1_15,
  doll: __vite_glob_1_19,
  fairy: __vite_glob_1_34,
  hover: __vite_glob_1_10,
  click: __vite_glob_1_6,
  click2: __vite_glob_1_4,
  click3: __vite_glob_1_5,
  btnClick: __vite_glob_1_3,
  goldEarn: __vite_glob_1_38,
  goldSpend: __vite_glob_1_30,
  wave: __vite_glob_1_29,
  playful: __vite_glob_1_43,
  bo: __vite_glob_1_2,
  slotMachineTick: __vite_glob_1_13,
  knock: __vite_glob_1_26,
  radioWave: __vite_glob_1_33,
  hiHat: __vite_glob_1_9,
  torch: __vite_glob_1_31,
  beat: __vite_glob_1_36,
  goldDart: __vite_glob_1_48,
  iceMagic: __vite_glob_1_11,
  snowball: __vite_glob_1_49,
  hammer: __vite_glob_1_18,
  heavySword: __vite_glob_1_45,
  knuckle: __vite_glob_1_24,
  poisonRose: __vite_glob_1_14,
  mouse: __vite_glob_1_54,
  bat: __vite_glob_1_40,
  healingBell: __vite_glob_1_35,
  bell: __vite_glob_1_46,
  warp: __vite_glob_1_44,
  wind: __vite_glob_1_50,
  birdChirp: __vite_glob_1_53,
  tentacle: __vite_glob_1_42,
  anchor: __vite_glob_1_47,
  spider: __vite_glob_1_39,
  drip: __vite_glob_1_8,
  fireSalamander: __vite_glob_1_32,
  slingshot: __vite_glob_1_22,
  sandWorm: __vite_glob_1_28,
  correct: __vite_glob_1_7,
};
const POOL_SIZE = 4;
const BGM_RETRY_DELAYS_MS = [250, 1e3, 3e3, 8e3];
const AUDIO_RECOVERY_DEBOUNCE_MS = 300;
const AUDIO_FAILURE_LOG_THROTTLE_MS = 1e4;
function isWorkshopSfxUrl(value) {
  return value.startsWith("workshop-asset://");
}
function resolveItemSound(def) {
  const sfx = def.triggerSoundEffect;
  if (sfx && isWorkshopSfxUrl(sfx)) return sfx;
  const builtInSfx = sfx;
  return builtInSfx && SFX_URLS[builtInSfx] ? builtInSfx : null;
}
class AudioManager {
  bgm = null;
  sfxPools = /* @__PURE__ */ new Map();
  bgmVolume = 0.8;
  sfxVolume = 0.8;
  bgmTracks = [...DEFAULT_BGM_TRACKS];
  currentBgmTrack = DEFAULT_BGM_TRACKS[0];
  currentBgmTrackIndex = 0;
  previewBgmTrack = null;
  bgmPreviewListeners = /* @__PURE__ */ new Set();
  initialized = false;
  bgmRetryTimer = null;
  bgmRetryAttempt = 0;
  bgmRecoveryTimer = null;
  pendingRecoveryShouldRebuild = false;
  pendingRecoveryReason = "";
  lastFailureLogAt = /* @__PURE__ */ new Map();
  recoverBgmAfterUserGesture = (event) => {
    if (!event.isTrusted) return;
    this.requestBgmRecovery("user-gesture");
  };
  recoverBgmAfterFocus = () => {
    this.requestBgmRecovery("window-focus");
  };
  recoverBgmAfterPageShow = () => {
    this.requestBgmRecovery("page-show");
  };
  recoverBgmAfterVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      this.requestBgmRecovery("document-visible");
    }
  };
  recoverBgmAfterDeviceChange = () => {
    this.requestBgmRecovery("device-change", true);
  };
  handleBgmEnded = () => {
    if (this.previewBgmTrack) {
      this.stopBgmPreview();
      return;
    }
    if (this.bgmTracks.length <= 1) {
      this.playBgmTrackAtIndex(this.currentBgmTrackIndex);
      return;
    }
    this.playBgmTrackAtIndex((this.currentBgmTrackIndex + 1) % this.bgmTracks.length);
  };
  init() {
    if (this.initialized) return;
    this.initialized = true;
    const store = useSettingStore();
    store.ensureBgmTrackSelection();
    this.bgmVolume = store.musicVolume / 100;
    this.sfxVolume = store.sfxVolume / 100;
    this.updateBgmTracks(normalizeBgmTracks(store.bgmTrack, getAvailableBgmTrackIds()));
    watch(
      () => store.musicVolume,
      (v) => {
        this.bgmVolume = v / 100;
        if (this.bgm) this.bgm.volume = this.bgmVolume;
        if (v > 0) this.requestBgmRecovery("music-volume-enabled");
      },
    );
    watch(
      () => store.sfxVolume,
      (v) => {
        this.sfxVolume = v / 100;
      },
    );
    watch(
      () => store.bgmTrack,
      (track) => {
        this.updateBgmTracks(normalizeBgmTracks(track, getAvailableBgmTrackIds()));
      },
    );
    window.addEventListener("pointerdown", this.recoverBgmAfterUserGesture, { capture: true, passive: true });
    window.addEventListener("touchstart", this.recoverBgmAfterUserGesture, { capture: true, passive: true });
    window.addEventListener("keydown", this.recoverBgmAfterUserGesture, { capture: true });
    window.addEventListener("focus", this.recoverBgmAfterFocus);
    window.addEventListener("pageshow", this.recoverBgmAfterPageShow);
    document.addEventListener("visibilitychange", this.recoverBgmAfterVisibilityChange);
    navigator.mediaDevices?.addEventListener?.("devicechange", this.recoverBgmAfterDeviceChange);
    try {
      window.api?.audio?.onRecoveryRequested?.((reason) => {
        this.requestBgmRecovery(`system-${reason}`, true);
      });
    } catch (error) {
      console.warn("[Audio] Failed to register system recovery listener", error);
    }
  }
  playBgm() {
    if (this.bgm) return;
    this.playBgmTrackAtIndex(this.currentBgmTrackIndex);
  }
  refreshWorkshopMusic() {
    const store = useSettingStore();
    this.updateBgmTracks(normalizeBgmTracks(store.bgmTrack, getAvailableBgmTrackIds()));
  }
  getPreviewBgmTrack() {
    return this.previewBgmTrack;
  }
  onBgmPreviewChange(listener) {
    this.bgmPreviewListeners.add(listener);
    listener(this.previewBgmTrack);
    return () => {
      this.bgmPreviewListeners.delete(listener);
    };
  }
  toggleBgmPreview(track) {
    if (this.previewBgmTrack === track) {
      this.stopBgmPreview();
      return;
    }
    this.previewBgmTrack = track;
    this.notifyBgmPreviewListeners();
    this.replaceBgm(track, false);
  }
  updateBgmTracks(tracks) {
    const nextTracks = normalizeBgmTracks(tracks, getAvailableBgmTrackIds());
    const activeTrack = nextTracks.includes(this.currentBgmTrack) ? this.currentBgmTrack : null;
    this.bgmTracks = nextTracks;
    if (activeTrack) {
      this.currentBgmTrackIndex = this.bgmTracks.indexOf(activeTrack);
      if (this.bgm) this.bgm.loop = this.bgmTracks.length === 1;
      return;
    }
    this.currentBgmTrack = this.bgmTracks[0];
    this.currentBgmTrackIndex = 0;
    if (this.bgm) this.playBgmTrackAtIndex(0);
  }
  notifyBgmPreviewListeners() {
    for (const listener of this.bgmPreviewListeners) {
      listener(this.previewBgmTrack);
    }
  }
  clearBgmPreview() {
    if (!this.previewBgmTrack) return;
    this.previewBgmTrack = null;
    this.notifyBgmPreviewListeners();
  }
  createBgmAudio(track, loop) {
    const url = getBgmUrl(track);
    if (!url) throw new Error(`Unknown BGM track: ${track}`);
    const audio = new Audio(url);
    audio.loop = loop;
    audio.volume = this.bgmVolume;
    audio.addEventListener("ended", this.handleBgmEnded);
    return audio;
  }
  replaceBgm(track, loop) {
    this.cancelBgmRetry(true);
    if (this.bgm) {
      this.bgm.pause();
      this.bgm.currentTime = 0;
      this.bgm.removeEventListener("ended", this.handleBgmEnded);
    }
    this.bgm = this.createBgmAudio(track, loop);
    void this.tryPlayBgm("track-start");
  }
  async tryPlayBgm(reason) {
    const audio = this.bgm;
    if (!audio || this.bgmVolume <= 0) return;
    try {
      await audio.play();
      if (audio !== this.bgm) return;
      this.cancelBgmRetry(true);
    } catch (error) {
      if (audio !== this.bgm) return;
      this.logPlaybackFailure("bgm", reason, error, audio);
      this.scheduleBgmRetry();
    }
  }
  scheduleBgmRetry() {
    if (this.bgmRetryTimer !== null || !this.bgm || this.bgmVolume <= 0) return;
    const delayIndex = Math.min(this.bgmRetryAttempt, BGM_RETRY_DELAYS_MS.length - 1);
    const delay = BGM_RETRY_DELAYS_MS[delayIndex];
    this.bgmRetryAttempt += 1;
    this.bgmRetryTimer = window.setTimeout(() => {
      this.bgmRetryTimer = null;
      void this.tryPlayBgm("scheduled-retry");
    }, delay);
  }
  cancelBgmRetry(resetAttempt) {
    if (this.bgmRetryTimer !== null) {
      window.clearTimeout(this.bgmRetryTimer);
      this.bgmRetryTimer = null;
    }
    if (resetAttempt) this.bgmRetryAttempt = 0;
  }
  requestBgmRecovery(reason, rebuild = false) {
    const audio = this.bgm;
    if (!rebuild && (!audio || this.bgmVolume <= 0)) return;
    if (!rebuild && audio && !audio.paused && !audio.ended && !audio.error) return;
    this.pendingRecoveryReason = reason;
    this.pendingRecoveryShouldRebuild ||= rebuild;
    if (this.bgmRecoveryTimer !== null) return;
    this.bgmRecoveryTimer = window.setTimeout(() => {
      this.bgmRecoveryTimer = null;
      const recoveryReason = this.pendingRecoveryReason;
      const shouldRebuild = this.pendingRecoveryShouldRebuild;
      this.pendingRecoveryReason = "";
      this.pendingRecoveryShouldRebuild = false;
      this.recoverBgm(recoveryReason, shouldRebuild);
    }, AUDIO_RECOVERY_DEBOUNCE_MS);
  }
  recoverBgm(reason, rebuild) {
    if (rebuild) this.resetSfxPools();
    const audio = this.bgm;
    if (!audio || this.bgmVolume <= 0) return;
    this.cancelBgmRetry(false);
    if (rebuild) {
      const resumeAt = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      audio.pause();
      audio.removeEventListener("ended", this.handleBgmEnded);
      const replacement = this.createBgmAudio(this.currentBgmTrack, this.bgmTracks.length === 1);
      if (resumeAt > 0) {
        replacement.addEventListener(
          "loadedmetadata",
          () => {
            if (Number.isFinite(replacement.duration) && replacement.duration > resumeAt) {
              replacement.currentTime = resumeAt;
            }
          },
          { once: true },
        );
      }
      this.bgm = replacement;
    }
    void this.tryPlayBgm(reason);
  }
  resetSfxPools() {
    for (const pool of this.sfxPools.values()) {
      for (const audio of pool) audio.pause();
    }
    this.sfxPools.clear();
  }
  logPlaybackFailure(kind, reason, error, audio) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    const errorMessage = error instanceof Error ? error.message : String(error);
    const fingerprint = `${kind}|${reason}|${errorName}|${errorMessage}`;
    const now = Date.now();
    const lastLoggedAt = this.lastFailureLogAt.get(fingerprint) ?? 0;
    if (now - lastLoggedAt < AUDIO_FAILURE_LOG_THROTTLE_MS) return;
    this.lastFailureLogAt.set(fingerprint, now);
    const details = {
      kind,
      reason,
      errorName,
      errorMessage,
      readyState: audio.readyState,
      networkState: audio.networkState,
      paused: audio.paused,
      ended: audio.ended,
      currentTime: audio.currentTime,
      volume: audio.volume,
      muted: audio.muted,
      source: audio.currentSrc || audio.src,
    };
    console.warn("[Audio] Playback failed", details);
    try {
      window.api?.log?.("[Audio] Playback failed", details);
    } catch {}
  }
  stopBgmPreview() {
    this.clearBgmPreview();
    this.playBgmTrackAtIndex(this.currentBgmTrackIndex);
  }
  playBgmTrackAtIndex(index) {
    if (this.bgmTracks.length === 0) return;
    this.clearBgmPreview();
    const safeIndex = ((index % this.bgmTracks.length) + this.bgmTracks.length) % this.bgmTracks.length;
    this.currentBgmTrackIndex = safeIndex;
    this.currentBgmTrack = this.bgmTracks[safeIndex];
    this.replaceBgm(this.currentBgmTrack, this.bgmTracks.length === 1);
  }
  stopBgm() {
    this.clearBgmPreview();
    this.cancelBgmRetry(true);
    if (this.bgmRecoveryTimer !== null) {
      window.clearTimeout(this.bgmRecoveryTimer);
      this.bgmRecoveryTimer = null;
    }
    if (!this.bgm) return;
    this.bgm.pause();
    this.bgm.currentTime = 0;
    this.bgm.removeEventListener("ended", this.handleBgmEnded);
    this.bgm = null;
  }
  playSfx(name) {
    if (this.sfxVolume <= 0) return;
    const url = isWorkshopSfxUrl(name) ? name : SFX_URLS[name];
    if (!url) return;
    let pool = this.sfxPools.get(name);
    if (!pool) {
      pool = [];
      for (let i = 0; i < POOL_SIZE; i++) {
        pool.push(new Audio(url));
      }
      this.sfxPools.set(name, pool);
    }
    const audio = pool.find((a) => a.paused || a.ended) ?? pool[0];
    audio.volume = this.sfxVolume;
    audio.currentTime = 0;
    audio.play().catch((error) => {
      this.logPlaybackFailure("sfx", name, error, audio);
      if (this.sfxPools.get(name) === pool) {
        for (const pooledAudio of pool) pooledAudio.pause();
        this.sfxPools.delete(name);
      }
      this.requestBgmRecovery(`sfx-failed-${name}`);
    });
  }
  playItemSound(def) {
    const sfx = resolveItemSound(def);
    if (sfx) this.playSfx(sfx);
  }
}
const audioManager = new AudioManager();
const PIXEL_BUTTON_SIZE_CLASSES = {
  xs: "px-3 py-1 text-sm",
  sm: "px-4 py-1 text-sm",
  md: "px-4 py-1.5 text-md",
  lg: "px-8 py-2 text-lg font-extrabold",
  xl: "px-10 py-3.5 text-xl font-extrabold",
};
const PIXEL_BUTTON_VARIANT_CLASSES = {
  primary: "bg-emerald-900/90 hover:bg-emerald-800 text-white border-emerald-700",
  secondary: "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600",
  danger: "bg-red-900/90 hover:bg-red-800 text-white border-red-700",
  success: "bg-emerald-900/90 hover:bg-emerald-800 text-white border-emerald-700",
  purple: "bg-purple-900/90 hover:bg-purple-800 text-purple-200 border-purple-600",
  amber: "bg-amber-900/90 hover:bg-amber-800 text-amber-100 border-amber-600",
};
const PIXEL_BUTTON_PARTICLE_COLORS = {
  primary: ["#059669", "#10b981", "#34d399"],
  secondary: ["#475569", "#64748b", "#94a3b8"],
  danger: ["#dc2626", "#ef4444", "#f87171"],
  success: ["#059669", "#10b981", "#34d399"],
  purple: ["#7e22ce", "#a855f7", "#c084fc"],
  amber: ["#b45309", "#f59e0b", "#fbbf24"],
};
const _hoisted_1$b = ["disabled"];
const _hoisted_2$a = {
  key: 0,
  class: "absolute inset-0 z-20 pointer-events-none rounded-lg overflow-hidden",
};
const _hoisted_3$8 = { class: "relative z-10 flex items-center justify-center gap-2" };
const HOLD_TICK = 20;
const _sfc_main$c = /* @__PURE__ */ defineComponent({
  __name: "PixelButton",
  props: {
    size: { default: "md" },
    variant: { default: "primary" },
    disabled: { type: Boolean, default: false },
    colors: {},
    gap: { default: 6 },
    speed: { default: 35 },
    needHold: { default: 0 },
  },
  emits: ["click"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const canvasRef = ref(null);
    let pixels = [];
    let animationFrameId = null;
    let ctx = null;
    let resizeObserver = null;
    let isHovered = false;
    let isFocused = false;
    const variantClass = computed(() => PIXEL_BUTTON_VARIANT_CLASSES[props.variant]);
    const defaultColors = computed(() => {
      if (props.colors) return props.colors;
      return PIXEL_BUTTON_PARTICLE_COLORS[props.variant];
    });
    const sizeClass = computed(() => PIXEL_BUTTON_SIZE_CLASSES[props.size]);
    class Pixel {
      width;
      height;
      ctx;
      x;
      y;
      color;
      speed;
      size;
      sizeStep;
      minSize;
      maxSizeInteger;
      maxSize;
      delay;
      counter;
      counterStep;
      isIdle;
      isReverse;
      isShimmer;
      constructor(canvas, context, x, y, color, speed, delay) {
        this.width = canvas.width;
        this.height = canvas.height;
        this.ctx = context;
        this.x = x;
        this.y = y;
        this.color = color;
        this.speed = this.getRandomValue(0.1, 0.9) * speed;
        this.size = 0;
        this.sizeStep = Math.random() * 0.4;
        this.minSize = 0.5;
        this.maxSizeInteger = 2;
        this.maxSize = this.getRandomValue(this.minSize, this.maxSizeInteger);
        this.delay = delay;
        this.counter = 0;
        this.counterStep = Math.random() * 4 + (this.width + this.height) * 0.01;
        this.isIdle = false;
        this.isReverse = false;
        this.isShimmer = false;
      }
      getRandomValue(min, max) {
        return Math.random() * (max - min) + min;
      }
      draw() {
        const centerOffset = this.maxSizeInteger * 0.5 - this.size * 0.5;
        this.ctx.fillStyle = this.color;
        this.ctx.fillRect(this.x + centerOffset, this.y + centerOffset, this.size, this.size);
      }
      appear() {
        this.isIdle = false;
        if (this.counter <= this.delay) {
          this.counter += this.counterStep;
          return;
        }
        if (this.size >= this.maxSize) {
          this.isShimmer = true;
        }
        if (this.isShimmer) {
          this.shimmer();
        } else {
          this.size += this.sizeStep;
        }
        this.draw();
      }
      disappear() {
        this.isShimmer = false;
        this.counter = 0;
        if (this.size <= 0) {
          this.isIdle = true;
          return;
        } else {
          this.size -= 0.1;
        }
        this.draw();
      }
      shimmer() {
        if (this.size >= this.maxSize) {
          this.isReverse = true;
        } else if (this.size <= this.minSize) {
          this.isReverse = false;
        }
        if (this.isReverse) {
          this.size -= this.speed;
        } else {
          this.size += this.speed;
        }
      }
    }
    function getDistanceToCanvasCenter(canvas, x, y) {
      const dx = x - canvas.width / 2;
      const dy = y - canvas.height / 2;
      return Math.sqrt(dx * dx + dy * dy);
    }
    function initCanvas() {
      if (!canvasRef.value) return;
      const canvas = canvasRef.value;
      const rect = canvas.getBoundingClientRect();
      const width = Math.floor(rect.width);
      const height = Math.floor(rect.height);
      pixels = [];
      canvas.width = width;
      canvas.height = height;
      ctx = canvas.getContext("2d");
      if (!ctx) return;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const speedValue = reducedMotion ? 0 : props.speed * 1e-3;
      for (let x = 0; x < width; x += props.gap) {
        for (let y = 0; y < height; y += props.gap) {
          const color = defaultColors.value[Math.floor(Math.random() * defaultColors.value.length)];
          const delay = reducedMotion ? 0 : getDistanceToCanvasCenter(canvas, x, y);
          pixels.push(new Pixel(canvas, ctx, x, y, color, speedValue, delay));
        }
      }
    }
    function animate(fnName) {
      if (!canvasRef.value || !ctx) return;
      animationFrameId = requestAnimationFrame(() => animate(fnName));
      ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height);
      for (let i = 0; i < pixels.length; i++) {
        pixels[i][fnName]();
      }
      if (pixels.every((pixel) => pixel.isIdle)) {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
      }
    }
    function handleMouseEnter() {
      if (props.disabled) return;
      isHovered = true;
      audioManager.playSfx("hover");
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animate("appear");
    }
    function handleMouseLeave() {
      if (props.disabled) return;
      isHovered = false;
      if (!isFocused) {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        animate("disappear");
      }
    }
    function handleFocus() {
      if (props.disabled) return;
      isFocused = true;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animate("appear");
    }
    function handleBlur() {
      if (props.disabled) return;
      isFocused = false;
      if (!isHovered) {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        animate("disappear");
      }
    }
    const holdProgress = ref(0);
    const holdUnlocked = ref(false);
    let holdTimer = null;
    const effectiveDisabled = computed(() => {
      if (props.disabled) return true;
      if (props.needHold && !holdUnlocked.value) return true;
      return false;
    });
    function handleHoldMouseEnter() {
      if (!props.needHold || holdUnlocked.value) return;
      holdProgress.value = 0;
      const step = HOLD_TICK / (props.needHold * 1e3);
      holdTimer = window.setInterval(() => {
        holdProgress.value = Math.min(1, holdProgress.value + step);
        if (holdProgress.value >= 1) {
          holdUnlocked.value = true;
          if (holdTimer) clearInterval(holdTimer);
          holdTimer = null;
        }
      }, HOLD_TICK);
    }
    function handleHoldMouseLeave() {
      if (holdTimer) {
        clearInterval(holdTimer);
        holdTimer = null;
      }
      if (!holdUnlocked.value) {
        holdProgress.value = 0;
      }
    }
    function resetHold() {
      handleHoldMouseLeave();
      holdProgress.value = 0;
      holdUnlocked.value = false;
    }
    __expose({ resetHold });
    function handleClick(event) {
      if (!effectiveDisabled.value) {
        audioManager.playSfx("click");
        emit("click", event);
      }
    }
    onMounted(() => {
      if (!canvasRef.value) return;
      initCanvas();
      const button = canvasRef.value.parentElement;
      if (button) {
        button.addEventListener("mouseenter", handleMouseEnter);
        button.addEventListener("mouseleave", handleMouseLeave);
        button.addEventListener("focus", handleFocus);
        button.addEventListener("blur", handleBlur);
      }
      resizeObserver = new ResizeObserver(() => {
        initCanvas();
      });
      if (button) {
        resizeObserver.observe(button);
      }
    });
    onBeforeUnmount(() => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (holdTimer) {
        clearInterval(holdTimer);
      }
      const button = canvasRef.value?.parentElement;
      if (button) {
        button.removeEventListener("mouseenter", handleMouseEnter);
        button.removeEventListener("mouseleave", handleMouseLeave);
        button.removeEventListener("focus", handleFocus);
        button.removeEventListener("blur", handleBlur);
      }
    });
    watch(() => props.variant, initCanvas);
    watch(() => props.colors, initCanvas);
    watch(
      () => props.needHold,
      () => {
        resetHold();
      },
    );
    watch(
      () => props.disabled,
      (disabled) => {
        if (disabled) resetHold();
      },
    );
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock(
          "button",
          {
            class: normalizeClass([
              "relative overflow-hidden font-bold rounded-lg shadow-lg border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900",
              [sizeClass.value, variantClass.value, effectiveDisabled.value ? "opacity-50 cursor-not-allowed" : "active:scale-95 hover:shadow-2xl", holdUnlocked.value && "hold-unlocked"],
            ]),
            disabled: effectiveDisabled.value,
            onClick: handleClick,
            onMouseenter: handleHoldMouseEnter,
            onMouseleave: handleHoldMouseLeave,
          },
          [
            createBaseVNode(
              "canvas",
              {
                ref_key: "canvasRef",
                ref: canvasRef,
                class: "absolute inset-0 w-full h-full pointer-events-none",
              },
              null,
              512,
            ),
            __props.needHold && !holdUnlocked.value
              ? (openBlock(),
                createElementBlock("div", _hoisted_2$a, [
                  _cache[0] || (_cache[0] = createBaseVNode("div", { class: "absolute inset-0 bg-black/50" }, null, -1)),
                  createBaseVNode(
                    "div",
                    {
                      class: "absolute inset-y-0 left-0 bg-white/10 transition-width duration-300 ease-linear",
                      style: normalizeStyle({ width: `${holdProgress.value * 100}%`, transition: holdProgress.value === 0 ? "none" : "width 10ms linear" }),
                    },
                    null,
                    4,
                  ),
                ]))
              : createCommentVNode("", true),
            createBaseVNode("span", _hoisted_3$8, [renderSlot(_ctx.$slots, "default", {}, void 0, true)]),
          ],
          42,
          _hoisted_1$b,
        )
      );
    };
  },
});
const PixelButton = /* @__PURE__ */ _export_sfc(_sfc_main$c, [["__scopeId", "data-v-cfb3b244"]]);
const META_PAGE = "flex h-screen w-full flex-col items-center gap-5 overflow-hidden bg-slate-900/95 py-8";
const META_PAGE_COLLECTION = "w-full bg-slate-900/95 flex flex-col items-center overflow-hidden";
const META_HEADER = "flex items-center justify-between rounded-xl border border-slate-700/60 bg-slate-800/80 px-6 py-3 shadow-lg backdrop-blur-sm";
const META_HEADER_COLLECTION = "w-[80%] min-w-0 shrink-0 flex items-center justify-between bg-slate-800/80 backdrop-blur-sm border border-slate-700/60 rounded-xl px-6 py-3 shadow-lg";
const META_TITLE = "text-xl font-bold text-slate-100";
const META_TAB_RAIL = "flex rounded-lg bg-slate-900/60 p-0.5";
const META_TAB_INACTIVE = "text-slate-400 hover:text-slate-300";
const META_TAB_ACTIVE = {
  purple: "bg-purple-600/80 text-white shadow-sm",
  red: "bg-red-600/80 text-white shadow-sm",
  cyan: "bg-cyan-600/80 text-white shadow-sm",
  pink: "bg-pink-600/80 text-white shadow-sm",
  amber: "bg-amber-600/80 text-white shadow-sm",
};
const META_PANEL = "rounded-xl border border-slate-700/60 bg-slate-800/60 shadow-lg backdrop-blur-sm";
const META_PANEL_PADDED = `${META_PANEL} p-4`;
const META_PANEL_MAIN_COLLECTION = "relative flex flex-1 min-h-0 min-w-0 w-[80%] gap-5 bg-slate-800/60 backdrop-blur-sm border border-slate-700/60 rounded-xl p-5 shadow-lg overflow-visible";
const META_ICON_PURPLE = "icon-22 text-purple-400";
const META_ICON_CYAN = "icon-22 text-cyan-400";
const META_ICON_AMBER = "icon-22 text-amber-400";
const CHAR_SELECT_PAGE_BG = "fixed inset-0 z-0 bg-skin-char-page";
const CHAR_SELECT_PAGE_VEIL = "absolute inset-0 bg-skin-char-page-veil";
const CHAR_SELECT_PANEL = "flex-1 flex flex-col overflow-hidden rounded-xl bg-skin-char-panel border border-skin-char-panel backdrop-blur-sm";
const CHAR_SELECT_MAIN = "relative flex min-h-0 flex-1 flex-col gap-2 overflow-hidden rounded-xl border border-skin-char-panel bg-skin-char-panel px-4 backdrop-blur-sm";
const CHAR_SELECT_ACTIONS = "shrink-0 flex flex-col gap-3 rounded-xl border border-skin-char-panel bg-skin-char-panel p-3 backdrop-blur-sm";
const CHAR_SELECT_MODE_BAR = "relative flex h-[3.6rem] items-center gap-2 rounded-lg border border-skin-char-nest bg-skin-char-mode-bar px-2.5 py-2.5";
const CHAR_SELECT_SECTION_TITLE = "text-sm font-bold tracking-widest text-skin-char-section-title";
const CHAR_SELECT_DIVIDER = "mb-2 h-px bg-skin-char-divider";
const CHAR_SELECT_NESTED_GRID = "rounded-lg border border-skin-char-nest bg-skin-char-nest";
const CHAR_SELECT_OUTLINE_DEFAULT = "var(--skin-char-outline-default)";
const CHAR_SELECT_OUTLINE_SELECTED = "var(--skin-char-outline-selected)";
const CHAR_SELECT_AVATAR_FRAME = "shrink-0 overflow-hidden rounded-lg border border-skin-char-avatar bg-skin-char-avatar";
const START_BG_DIM = "absolute inset-0 bg-black/10";
const START_BG_GRADIENT = "absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/100";
const START_DEV_PANEL = "flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-slate-700/50 bg-black/70 backdrop-blur-sm";
const START_DEV_TAB_ACTIVE = "border-b-2 border-amber-400 text-amber-300";
const START_DEV_TAB_INACTIVE = "text-slate-500 hover:text-slate-300";
const START_MENU_COLUMN = "flex flex-col gap-3 w-74";
const POPOVER_SHELL = "fixed z-50 w-100 bg-slate-900/98 backdrop-blur-xl rounded-lg";
const POPOVER_HEADER = "relative z-[1] p-4 bg-gradient-to-br from-slate-800/90 to-slate-900/90 border-b border-slate-700";
const POPOVER_SECTION = "px-2.5 py-2 bg-slate-800/50 rounded border border-slate-700/50";
const POPOVER_SECTION_PURPLE = "px-2.5 py-2 bg-slate-800/50 rounded border border-purple-700/40";
const POPOVER_SECTION_BUFF = "p-3.5 bg-emerald-900/20 rounded border border-emerald-700/30";
const POPOVER_SECTION_CRAFT = "p-3 bg-purple-900/20 rounded border border-purple-700/30";
const DETAIL_OVERLAY_SCRIM = "fixed inset-0 z-[210] bg-black/[0.92]";
const DETAIL_META_LABEL = "text-sm uppercase tracking-[0.34em] text-slate-500";
const DETAIL_STAT_ROW = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b border-slate-800/60 pb-2.5 text-sm mt-2.5";
const DETAIL_EFFECT_TEXT = "max-w-4xl text-md leading-8 text-slate-100";
const DETAIL_FLAVOR_TEXT = "max-w-4xl text-md leading-7 text-slate-500 text-center";
const DETAIL_CLOSE = "text-lg font-semibold tracking-widest text-slate-400 transition-colors hover:text-white";
const DETAIL_CRAFT_ACTIVE = "text-cyan-300";
const DETAIL_CRAFT_INACTIVE = "text-slate-500 hover:text-cyan-300";
const ACHIEVEMENT_STAT_CARD = "rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3";
const ACHIEVEMENT_SIDE_CARD = "rounded-xl border border-slate-700/45 bg-slate-950/35 p-4";
const ACHIEVEMENT_RECORD_ROW = "h-16 flex items-stretch gap-3 rounded-lg border border-slate-700/40 bg-slate-900/45 px-3 py-2";
const ACHIEVEMENT_RECORD_ICON = "aspect-square self-stretch shrink-0 overflow-hidden rounded-md border border-emerald-200/40 bg-emerald-950/35";
const ACHIEVEMENT_CARD_UNLOCKED = "border-emerald-500/45 bg-emerald-950/35 shadow-lg shadow-emerald-950/30";
const ACHIEVEMENT_CARD_LOCKED = "border-slate-700/60 bg-slate-950/35";
const ACHIEVEMENT_REWARD_CLAIMABLE = "border-amber-200/80 bg-yellow-500/30 shadow-[0_0_14px_rgba(251,191,36,0.22)]";
const ACHIEVEMENT_UNLOCK_TOAST = "border-emerald-500/45 bg-slate-950/95 shadow-2xl shadow-emerald-950/40";
const HISTORY_LIST_SELECTED = "border-cyan-400/45 bg-cyan-400/10 shadow-[0_0_12px_rgba(34,211,238,0.08)]";
const __vite_glob_0_1004 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAgMAAAAhHED1AAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAAAlQTFRFAAAA/////wAAzV63nAAAAAN0Uk5TAP//RFDWIQAAA7tJREFUeJzt21FuEzEQBmAHqS995xKcgiNUAiIeOUpPUvGIAg8cgVNwCd55QQJ2ncSesWd+/3a2agpeCRS1m289M950s+vZBbDd3P34FnZvvqB9duB3L1+HFXi7/j8CLO8/AeHX1wHg5i4kAIzBBeL7EhA+dwPvggL+eJn0gBiAANwgPOA4AAF4QTjAWoECcCrhAKcBSMAZgg2cMqABOws2cB6AAuxCmEAagALsIZjAOYUFYA7BAvJbNGCm0QJyBOtbNEcBOYJY++xZMRhAFXSqiRWDAeQjniafKgoB5AjOB0xDMGIwgHr3mkSAMXFQDDWQ906Hy2Z9StZAGq8IGCShAsyjgSRUQFVE/cMqCRWgTiQ4rCYgRgvOyAoo5u0h7I2fAqA41qv78Pt9cAIzgeLUOyz/9qE6QQGg97z9uLz4+QGd0iWQg12BJYIQYxgB1mANoMxiARSfX4f4ao8+1wpAHGnZ8cWn+Or7vQSKLG4N5CKsscYiHMuQc1NksQDyfi5QZFEDYqSPCOgyaEDkUADrRBCAziIE4jzqAkQRfECXYWNA7OYDugzbArKKAFB13BaQVQSAquO2gKwiAFQdtwXkXgBQdbwuQE0DBMiJcF2AmkcIkDPpugA1EREgp+I/BqidEKCuACcgAX0uQUBeh09gAhsD+iMRAuJDcQITuDrg4nOh3sSXLnf7T4Dly/cgkL+9Xwbs0T4QyHcwRoF0D2UUSLeBRoGYBJjDBpDuZA0DSww4AnA2Hi+Ebh9iCvXJyP1lUl8rCoD6QLHvaPYA5j3VHkBcUuvLcBYQl5NFClggJaFMAQuk3fzfYMC4u98H1M8XeoHqCUcvUD1j6QXKpzz9QPGcaQBwtglMYAITmMAEJjCBCUxgAhOYwPMDrC+IzkY9X5jABFob9ch0AkNAdcvM27in/1cNcIs4niVAn03cWpynAOi5zK2IekSAXFb2JAA5k8i1eSMAORHI9YkjAFlHco3mEEDVkV2nOgRQdWTX6robWi1M1REBVBnQgufLAaIMeNE3kUV63foYQJQBL70nsogX/7ez2Go/uBhoZrHVgtHMYqsJpJnFVhtKKwntRphGEtqtOI0ktJuBGklotyPhJBANUTgJTEsWTALTFAaTwLSloSRwjXEgCUajqAGAGLjmQD8Gsj3Rj8FqdbUANwa2RdOLgW4S9eYS36ZqD6GjUdZOo90tbANmGnuahRuLFgjAGEJfwzRcu0IBZSG6m8bBMm8WUEH4rfc+ICsx1LovBPB+CJwz6ca/bn8BrSnnH1/VCfEAAAAASUVORK5CYII=";
const GAME_SEED_LENGTH = 8;
const GAME_SEED_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const CUSTOM_GAME_SEED_CLIPBOARD_REGEX = /^seed:([0-9a-zA-Z]{8})$/;
function generateGameSeed() {
  let result = "";
  for (let i = 0; i < GAME_SEED_LENGTH; i++) {
    result += GAME_SEED_CHARS.charAt(Math.floor(Math.random() * GAME_SEED_CHARS.length));
  }
  return result;
}
function parseCustomGameSeedFromText(text) {
  const match = CUSTOM_GAME_SEED_CLIPBOARD_REGEX.exec(text.trim());
  return match?.[1] ?? null;
}
function formatGameSeedForClipboard(seed) {
  return `seed:${seed}`;
}
async function readCustomGameSeedFromClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    return parseCustomGameSeedFromText(text);
  } catch {
    return null;
  }
}
async function clearClipboardText() {
  try {
    await navigator.clipboard.writeText("");
  } catch {}
}
const TUTORIAL_COMPLETED_KEY = "dg_tutorial_completed";
const TUTORIAL_STEPS_BEFORE_RELIC_PAGE_SWITCHER = [
  "not_started",
  "give_bag",
  "give_weapon",
  "give_buff_item",
  "give_medium",
  "give_relic",
  "show_monster_button",
  "show_battle_button",
  "battle_reward",
  "battle_started",
];
const TUTORIAL_FLOOR_STAGES = [
  { type: "shop" },
  {
    type: "battle",
    encounterType: "normal",
    enemies: [
      {
        maxHp: 26,
        damage: 2,
        dodge: 0,
        cooldown: 3,
        name: "史莱姆",
        image: "史莱姆",
        size: 140,
        affixes: [
          {
            id: "goblin-slime_melee_resistance_0",
            type: "melee_resistance",
            value: 20,
            name: "柔软体质",
            description: "受到$[近战]攻击伤害减少${20%}。",
          },
        ],
        skills: [],
      },
    ],
  },
  { type: "shop" },
  {
    type: "battle",
    encounterType: "normal",
    enemies: [
      {
        maxHp: 42,
        damage: 5,
        dodge: 10,
        cooldown: 2.5,
        name: "哥布林",
        image: "哥布林",
        size: 140,
        affixes: [
          {
            id: "goblin-slime_armor_on_start_0",
            type: "armor_on_start",
            value: 10,
            name: "强壮",
            description: "战斗开始时：获得#{10}点![护甲]。",
          },
        ],
        skills: [],
      },
    ],
  },
];
const TUTORIAL_DIALOG_KEYS = {
  give_bag: { text: "tutorial.step_bag" },
  give_weapon: { text: "tutorial.step_weapon", subText: "tutorial.step_weapon_sub" },
  give_buff_item: { text: "tutorial.step_buff_item", subText: "tutorial.step_buff_item_sub" },
  give_medium: { text: "tutorial.step_medium", subText: "tutorial.step_medium_sub" },
  give_relic: { text: "tutorial.step_relic" },
  give_non_battle_relic: {
    text: "tutorial.step_non_battle_relic",
    subText: "tutorial.step_non_battle_relic_sub",
  },
  give_consumables: { text: "tutorial.step_consumables" },
  item_detail_intro: { text: "tutorial.step_item_detail_intro", subText: "tutorial.step_item_detail_intro_sub" },
  shop_buy: { text: "tutorial.step_shop_buy" },
  craft_guide: { text: "tutorial.step_craft" },
  guide_passive_bag: { text: "tutorial.step_passive_bag", subText: "tutorial.step_passive_bag_sub" },
  guide_passive_item: { text: "tutorial.step_passive_item" },
  guide_drag_ball: { text: "tutorial.step_drag_ball", subText: "tutorial.step_drag_ball_sub" },
  guide_move_backpack: { text: "tutorial.step_move_backpack" },
  guide_box_select: { text: "tutorial.step_box_select", subText: "tutorial.step_box_select_sub" },
  guide_bags_only: { text: "tutorial.step_bags_only", subText: "tutorial.step_bags_only_sub" },
  guide_shortcuts: { text: "tutorial.step_shortcuts", subText: "tutorial.step_shortcuts_sub" },
  guide_right_click: { text: "tutorial.step_right_click", subText: "tutorial.step_right_click_sub" },
  show_monster_button: { text: "tutorial.step_monster", subText: "tutorial.step_monster_sub" },
  show_battle_button: { text: "tutorial.step_battle" },
  show_second_battle_button: { text: "tutorial.step_second_battle", subText: "tutorial.step_second_battle_sub" },
  battle_reward: { text: "tutorial.step_reward", subText: "tutorial.step_reward_sub" },
  force_pause_stun: { text: "tutorial.step_stun" },
  completed: { text: "tutorial.step_complete" },
};
const TUTORIAL_STEP_ITEMS = {
  give_bag: ["starter_bag"],
  give_weapon: ["iron_sword"],
  give_buff_item: ["whetstone"],
  give_medium: ["short_bow", "feather_arrow", "feather_arrow"],
  give_relic: ["blood_orb"],
  give_non_battle_relic: ["alchemist_heart"],
  give_consumables: ["health_potion_small", "stun_bomb"],
  guide_passive_bag: ["pocket_bag", "healing_sprite"],
};
const useTutorialStore = defineStore("tutorial", () => {
  const isTutorialMode = ref(false);
  const currentStep = ref("not_started");
  const dialogVisible = ref(false);
  const dialogDismissed = ref(false);
  const hasNewDialog = ref(false);
  const tutorialCompleted = ref(!!localStorage.getItem(TUTORIAL_COMPLETED_KEY));
  const isFirstTimePlayer = computed(() => !tutorialCompleted.value);
  const shouldHideShopButtons = computed(() => {
    if (!isTutorialMode.value) return false;
    const step = currentStep.value;
    return (
      step === "give_bag" ||
      step === "give_weapon" ||
      step === "give_buff_item" ||
      step === "give_medium" ||
      step === "give_relic" ||
      step === "give_non_battle_relic" ||
      step === "give_consumables" ||
      step === "item_detail_intro" ||
      step === "shop_buy" ||
      step === "craft_guide" ||
      step === "guide_passive_bag" ||
      step === "guide_passive_item" ||
      step === "guide_drag_ball" ||
      step === "guide_move_backpack" ||
      step === "guide_box_select" ||
      step === "guide_bags_only" ||
      step === "guide_shortcuts" ||
      step === "guide_right_click"
    );
  });
  const shouldShowMonsterOnly = computed(() => {
    if (!isTutorialMode.value) return false;
    return currentStep.value === "show_monster_button";
  });
  const shouldShowRelicPageSwitcher = computed(() => {
    if (!isTutorialMode.value) return true;
    return !TUTORIAL_STEPS_BEFORE_RELIC_PAGE_SWITCHER.includes(currentStep.value);
  });
  function startTutorial() {
    isTutorialMode.value = true;
    currentStep.value = "give_bag";
    dialogVisible.value = false;
    dialogDismissed.value = false;
    hasNewDialog.value = true;
  }
  function advanceStep(step) {
    currentStep.value = step;
    dialogDismissed.value = false;
    const dialogKey = TUTORIAL_DIALOG_KEYS[step];
    if (dialogKey) {
      hasNewDialog.value = true;
    }
  }
  function showDialog() {
    dialogVisible.value = true;
    hasNewDialog.value = false;
  }
  function hideDialog() {
    dialogVisible.value = false;
    dialogDismissed.value = true;
  }
  function completeTutorial() {
    isTutorialMode.value = false;
    currentStep.value = "completed";
    dialogVisible.value = false;
    tutorialCompleted.value = true;
    localStorage.setItem(TUTORIAL_COMPLETED_KEY, "true");
  }
  function skipTutorial() {
    tutorialCompleted.value = true;
    localStorage.setItem(TUTORIAL_COMPLETED_KEY, "true");
  }
  function reset() {
    isTutorialMode.value = false;
    currentStep.value = "not_started";
    dialogVisible.value = false;
    dialogDismissed.value = false;
    hasNewDialog.value = false;
  }
  function resetTutorialFlag() {
    tutorialCompleted.value = false;
    localStorage.removeItem(TUTORIAL_COMPLETED_KEY);
  }
  return {
    isTutorialMode,
    currentStep,
    dialogVisible,
    dialogDismissed,
    hasNewDialog,
    isFirstTimePlayer,
    shouldHideShopButtons,
    shouldShowMonsterOnly,
    shouldShowRelicPageSwitcher,
    startTutorial,
    advanceStep,
    showDialog,
    hideDialog,
    completeTutorial,
    skipTutorial,
    reset,
    resetTutorialFlag,
  };
});
function getMinBallLoopTimeSecondsForRelics(relics, context = {}) {
  const reduction = getRelicMinBallLoopTimeReduction(relics, context);
  return Math.max(ABSOLUTE_MIN_BALL_LOOP_TIME_SECONDS, MIN_BALL_LOOP_TIME_SECONDS - reduction);
}
function getRelicMinBallLoopTimeReduction(relics, context = {}) {
  let totalReduction = 0;
  for (const r of relics) {
    const def = ItemDatabase[r.id];
    if (!def?.relicEffects) continue;
    for (const e of def.relicEffects) {
      if (e.type === "min_ball_loop_time_reduction" && typeof e.value === "number" && e.value > 0) {
        totalReduction += e.value;
      }
      if (e.type === "min_ball_loop_time_reduction_per_frenzy" && typeof e.value === "number" && e.value > 0) {
        const frenzyStacks = Math.max(0, context.frenzyStacks ?? 0);
        const maxReduction = typeof e.value2 === "number" && e.value2 > 0 ? e.value2 : Infinity;
        totalReduction += Math.min(frenzyStacks * e.value, maxReduction);
      }
      if (context.isLowHp && e.type === "low_hp_min_ball_loop_time_reduction" && typeof e.value === "number" && e.value > 0) {
        totalReduction += e.value;
      }
    }
  }
  return totalReduction;
}
function getCellKey$1(x, y) {
  return `${x},${y}`;
}
function itemHasNoBuffCurse(item) {
  return hasCurse(item, "no_buff");
}
function getCurrentTags(item, addedTagsByUid) {
  return /* @__PURE__ */ new Set([...(ItemDatabase[item.id]?.tags || []), ...(addedTagsByUid.get(item.uid) || [])]);
}
function matchesTarget(targetDef, targetTags, filters, targetItem) {
  if (filters.targetType && targetDef.type !== filters.targetType) return false;
  if (filters.targetTag && !targetTags.has(filters.targetTag)) return false;
  if (filters.excludeTag && targetTags.has(filters.excludeTag)) return false;
  if (filters.targetMaxCellCount !== void 0 && (!targetItem || getItemCellsById(targetItem.id, 0, 0, targetItem.rotation || 0).length > filters.targetMaxCellCount)) {
    return false;
  }
  return true;
}
function getBuffPointTargets(sourceDef, sourceItem, buffPointType, grid, itemByUid) {
  const targets = [];
  const seenUids = /* @__PURE__ */ new Set();
  const buffPoints = getItemAbsoluteBuffPoints(sourceDef, sourceItem.x, sourceItem.y, sourceItem.rotation || 0);
  for (const buffPoint of buffPoints) {
    if (buffPoint.buffType !== buffPointType) continue;
    const targetUid = grid.get(getCellKey$1(buffPoint.x, buffPoint.y));
    if (!targetUid || targetUid === sourceItem.uid || seenUids.has(targetUid)) continue;
    const targetItem = itemByUid.get(targetUid);
    if (!targetItem) continue;
    seenUids.add(targetUid);
    targets.push(targetItem);
  }
  return targets;
}
function getFilledBuffPointTargetItems(sourceDef, sourceItem, buffPointType, grid, itemByUid) {
  const buffPoints = getItemAbsoluteBuffPoints(sourceDef, sourceItem.x, sourceItem.y, sourceItem.rotation || 0);
  const targets = [];
  for (const buffPoint of buffPoints) {
    if (buffPoint.buffType !== buffPointType) continue;
    const targetUid = grid.get(getCellKey$1(buffPoint.x, buffPoint.y));
    if (!targetUid || targetUid === sourceItem.uid) return null;
    const targetItem = itemByUid.get(targetUid);
    if (!targetItem) return null;
    targets.push(targetItem);
  }
  return targets.length > 0 ? targets : null;
}
function resolveSharedTagGrantCommonTags(sourceDef, sourceItem, sharedTagGrant, grid, itemByUid, addedTagsByUid) {
  const sourceTargets = getFilledBuffPointTargetItems(sourceDef, sourceItem, sharedTagGrant.sourceBuffPointType, grid, itemByUid);
  if (!sourceTargets) return [];
  return getCommonTags(sourceTargets, addedTagsByUid);
}
function getCommonTags(items, addedTagsByUid) {
  if (items.length === 0) return [];
  const commonTags = getCurrentTags(items[0], addedTagsByUid);
  for (let i = 1; i < items.length; i++) {
    const itemTags = getCurrentTags(items[i], addedTagsByUid);
    for (const tag of [...commonTags]) {
      if (!itemTags.has(tag)) commonTags.delete(tag);
    }
  }
  return [...commonTags];
}
function hasAddedTagSource(sources, tag, sourceUid) {
  return sources.some((source) => source.tag === tag && source.sourceUid === sourceUid);
}
function applyBagGrantTags(bags, validItems, addedTagsByUid, sourcesByUid) {
  let changed = false;
  for (const bag of bags) {
    const bagDef = ItemDatabase[bag.id];
    const grantTags = bagDef?.bagGrantTags;
    if (!grantTags?.length) continue;
    const bagCellSet = new Set(getItemCellsById(bag.id, bag.x, bag.y, bag.rotation || 0).map((cell) => getCellKey$1(cell.x, cell.y)));
    const filters = {
      targetType: bagDef.bagGrantTargetType,
      targetTag: bagDef.bagGrantTargetTag,
    };
    for (const item of validItems) {
      if (itemHasNoBuffCurse(item)) continue;
      const itemCells = getItemCellsById(item.id, item.x, item.y, item.rotation || 0);
      const isOnBag = itemCells.some((cell) => bagCellSet.has(getCellKey$1(cell.x, cell.y)));
      if (!isOnBag) continue;
      const targetDef = ItemDatabase[item.id];
      if (!targetDef) continue;
      const targetTags = getCurrentTags(item, addedTagsByUid);
      if (!matchesTarget(targetDef, targetTags, filters, item)) continue;
      const addedTags = addedTagsByUid.get(item.uid) || /* @__PURE__ */ new Set();
      const sources = sourcesByUid.get(item.uid) || [];
      for (const tag of grantTags) {
        if (targetTags.has(tag) || addedTags.has(tag)) continue;
        addedTags.add(tag);
        sources.push({ tag, sourceItemId: bag.id, sourceUid: bag.uid });
        changed = true;
      }
      if (addedTags.size > 0) addedTagsByUid.set(item.uid, addedTags);
      if (sources.length > 0) sourcesByUid.set(item.uid, sources);
    }
  }
  return changed;
}
function collectAddedTagSources(items, relics = [], bags = []) {
  const validItems = items.filter((item) => !!ItemDatabase[item.id]);
  const validRelics = relics.filter((relic) => !!ItemDatabase[relic.id]);
  const validBags = bags.filter((bag) => !!ItemDatabase[bag.id]);
  const itemByUid = new Map(validItems.map((item) => [item.uid, item]));
  const grid = /* @__PURE__ */ new Map();
  validItems.forEach((item) => {
    getItemCellsById(item.id, item.x, item.y, item.rotation || 0).forEach((cell) => {
      grid.set(getCellKey$1(cell.x, cell.y), item.uid);
    });
  });
  const addedTagsByUid = /* @__PURE__ */ new Map();
  const sourcesByUid = /* @__PURE__ */ new Map();
  for (let pass = 0; pass < Math.max(1, validItems.length + validRelics.length); pass++) {
    let changed = false;
    for (const sourceItem of validItems) {
      const sourceDef = ItemDatabase[sourceItem.id];
      if (!sourceDef) continue;
      if (sourceDef.buffs) {
        const buffPoints = getItemAbsoluteBuffPoints(sourceDef, sourceItem.x, sourceItem.y, sourceItem.rotation || 0);
        for (const buffPoint of buffPoints) {
          const buff = sourceDef.buffs[buffPoint.buffType];
          if (!buff?.addTags?.length) continue;
          const targetUid = grid.get(getCellKey$1(buffPoint.x, buffPoint.y));
          if (!targetUid || targetUid === sourceItem.uid) continue;
          const targetItem = itemByUid.get(targetUid);
          if (!targetItem || itemHasNoBuffCurse(targetItem)) continue;
          const targetDef = ItemDatabase[targetItem.id];
          const targetTags = getCurrentTags(targetItem, addedTagsByUid);
          if (!matchesTarget(targetDef, targetTags, buff, targetItem)) continue;
          const addedTags = addedTagsByUid.get(targetUid) || /* @__PURE__ */ new Set();
          const sources = sourcesByUid.get(targetUid) || [];
          for (const tag of buff.addTags) {
            if (targetTags.has(tag) || addedTags.has(tag)) continue;
            addedTags.add(tag);
            sources.push({ tag, sourceItemId: sourceItem.id, sourceUid: sourceItem.uid });
            changed = true;
          }
          if (addedTags.size > 0) addedTagsByUid.set(targetUid, addedTags);
          if (sources.length > 0) sourcesByUid.set(targetUid, sources);
        }
      }
      const sharedTagGrant = sourceDef.sharedTagGrant;
      if (sharedTagGrant) {
        const commonTags = resolveSharedTagGrantCommonTags(sourceDef, sourceItem, sharedTagGrant, grid, itemByUid, addedTagsByUid);
        if (commonTags.length === 0) continue;
        for (const targetItem of getBuffPointTargets(sourceDef, sourceItem, sharedTagGrant.targetBuffPointType, grid, itemByUid)) {
          if (itemHasNoBuffCurse(targetItem)) continue;
          const targetTags = getCurrentTags(targetItem, addedTagsByUid);
          const addedTags = addedTagsByUid.get(targetItem.uid) || /* @__PURE__ */ new Set();
          const sources = sourcesByUid.get(targetItem.uid) || [];
          for (const tag of commonTags) {
            if (!targetTags.has(tag) && !addedTags.has(tag)) {
              addedTags.add(tag);
              changed = true;
            }
            if (!hasAddedTagSource(sources, tag, sourceItem.uid)) {
              sources.push({ tag, sourceItemId: sourceItem.id, sourceUid: sourceItem.uid });
              changed = true;
            }
          }
          if (addedTags.size > 0) addedTagsByUid.set(targetItem.uid, addedTags);
          if (sources.length > 0) sourcesByUid.set(targetItem.uid, sources);
        }
      }
    }
    for (const relic of validRelics) {
      const relicDef = ItemDatabase[relic.id];
      if (!relicDef?.relicEffects?.length) continue;
      for (const effect of relicDef.relicEffects) {
        if (effect.type !== "grant_tag_to_items_by_tag") continue;
        const grantedTag = effect.value;
        const targetTag = effect.targetTag;
        if (!grantedTag || !targetTag) continue;
        for (const targetItem of validItems) {
          if (itemHasNoBuffCurse(targetItem)) continue;
          const targetDef = ItemDatabase[targetItem.id];
          const targetTags = getCurrentTags(targetItem, addedTagsByUid);
          if (!matchesTarget(targetDef, targetTags, { targetTag }, targetItem)) continue;
          const addedTags = addedTagsByUid.get(targetItem.uid) || /* @__PURE__ */ new Set();
          const sources = sourcesByUid.get(targetItem.uid) || [];
          if (targetTags.has(grantedTag) || addedTags.has(grantedTag)) continue;
          addedTags.add(grantedTag);
          sources.push({ tag: grantedTag, sourceItemId: relic.id, sourceUid: relic.uid });
          changed = true;
          addedTagsByUid.set(targetItem.uid, addedTags);
          sourcesByUid.set(targetItem.uid, sources);
        }
      }
    }
    if (applyBagGrantTags(validBags, validItems, addedTagsByUid, sourcesByUid)) {
      changed = true;
    }
    if (!changed) break;
  }
  return sourcesByUid;
}
function getEffectiveTags(itemId, addedSources) {
  const tags = new Set(ItemDatabase[itemId]?.tags || []);
  addedSources?.forEach((source) => tags.add(source.tag));
  return [...tags];
}
function getItemDefWithAddedTags(def, addedSources) {
  if (!addedSources?.length) return def;
  return {
    ...def,
    tags: getEffectiveTags(def.id, addedSources),
  };
}
const SELF_BUFF_FROM_ADJACENT_TRIGGER_TYPES = new Set(TRIGGER_TYPES);
function resolveSelfBuffFromAdjacentTriggerTypes(triggerTypes) {
  if (!triggerTypes?.length) return TRIGGER_TYPES;
  const resolved = triggerTypes.filter((type) => SELF_BUFF_FROM_ADJACENT_TRIGGER_TYPES.has(type));
  return resolved.length > 0 ? resolved : TRIGGER_TYPES;
}
function getDeclaredItemDamage(def) {
  const effects = def.triggerTypeEffects;
  if (!effects) return 0;
  let maxDamage = 0;
  for (const stats of Object.values(effects)) {
    const damage = Number(stats?.damage);
    if (Number.isFinite(damage) && damage > maxDamage) maxDamage = damage;
  }
  return maxDamage;
}
function resolveSkipTriggerTypes(triggerTypes) {
  if (!triggerTypes?.length) return TRIGGER_TYPES;
  const resolved = triggerTypes.filter((type) => SELF_BUFF_FROM_ADJACENT_TRIGGER_TYPES.has(type));
  return resolved.length > 0 ? resolved : TRIGGER_TYPES;
}
function formatSkipTriggerTypesLabel(triggerTypes) {
  const resolved = new Set(resolveSkipTriggerTypes(triggerTypes));
  if (resolved.size >= TRIGGER_TYPES.length) return "";
  return TRIGGER_TYPES.filter((type) => resolved.has(type))
    .map((type) => {
      if (type === "circle") return t("buffs.triggerTypeCircle");
      if (type === "diamond") return t("buffs.triggerTypeDiamond");
      return t("buffs.triggerTypeSelf");
    })
    .join("/");
}
function shouldSkipTriggerByBuffChance(chances, random = Math.random) {
  if (!chances?.length) return false;
  for (const entry of chances) {
    const chance = Math.min(Math.max(Number(entry.chancePercent) || 0, 0), 100);
    if (chance > 0 && random() * 100 < chance) return true;
  }
  return false;
}
function canTriggerBuffTargetFrom(allowedSources, flowSource, triggerType) {
  if (!allowedSources?.length) return true;
  return allowedSources.includes(flowSource) || (!!triggerType && allowedSources.includes(triggerType));
}
function normalizeStatusEffectArray(value) {
  if (value == null) return void 0;
  return Array.isArray(value) ? value : [value];
}
function hasDirectTriggerAttack(stats) {
  return stats.damage !== void 0 || stats.attackValue !== void 0;
}
function canReceiveTriggerDamageMultiplierBuffs(stats) {
  return hasDirectTriggerAttack(stats) || stats.manaCascade !== void 0 || stats.manaBlast !== void 0 || stats.bonusMagicDamageFromMana === true;
}
const EMPTY_ITEM_CELLS = [];
const EMPTY_ITEM_BUFF_POINTS = [];
const EMPTY_RESOLVED_BUFF_TARGETS = [];
function getCellKey(x, y) {
  return `${x},${y}`;
}
function matchesBuffTarget(targetDef, filters, targetItem) {
  if (filters.targetType && targetDef.type !== filters.targetType) return false;
  if (filters.targetTag && !targetDef.tags?.includes(filters.targetTag)) return false;
  if (filters.excludeTag && targetDef.tags?.includes(filters.excludeTag)) return false;
  if (filters.targetMaxCellCount !== void 0 && (!targetItem || getItemCellsById(targetItem.id, 0, 0, targetItem.rotation || 0).length > filters.targetMaxCellCount)) {
    return false;
  }
  return true;
}
function resolveEnemyStatusTiming(stats, status) {
  return status.timing ?? (stats.damage !== void 0 ? "hit" : "trigger");
}
function getRemoveRandomPlayerDebuffCount(value) {
  return value && value > 0 ? value : 0;
}
function addRemoveRandomPlayerDebuffCount(current, add = 1) {
  return getRemoveRandomPlayerDebuffCount(current) + Math.max(0, add);
}
function appendEnemyStatus(stats, status) {
  if (!stats.applyEnemyStatus) stats.applyEnemyStatus = [];
  const timing = resolveEnemyStatusTiming(stats, status);
  const existing = stats.applyEnemyStatus.find((entry) => entry.type === status.type && entry.chance === status.chance && resolveEnemyStatusTiming(stats, entry) === timing);
  if (existing) {
    existing.stacks += status.stacks;
    return;
  }
  stats.applyEnemyStatus.push({ ...status, timing });
}
function cloneItemStats(baseStats) {
  const runtimeBase = baseStats;
  const normalizedRemoveRandomPlayerDebuff = getRemoveRandomPlayerDebuffCount(baseStats.removeRandomPlayerDebuff);
  return {
    ...baseStats,
    removeRandomPlayerDebuff: normalizedRemoveRandomPlayerDebuff > 0 ? normalizedRemoveRandomPlayerDebuff : void 0,
    triggerSource: baseStats.triggerSource ? [...baseStats.triggerSource] : void 0,
    applyPlayerStatus: baseStats.applyPlayerStatus?.map((status) => ({ ...status })),
    applyEnemyStatus: baseStats.applyEnemyStatus?.map((status) => ({
      ...status,
      timing: resolveEnemyStatusTiming(baseStats, status),
    })),
    applyEnemyStatusFromOwnCounter: baseStats.applyEnemyStatusFromOwnCounter?.map((status) => ({ ...status })),
    applyPlayerStatusFromOwnCounter: baseStats.applyPlayerStatusFromOwnCounter?.map((status) => ({ ...status })),
    applyAllEnemiesStatus: baseStats.applyAllEnemiesStatus?.map((status) => ({ ...status })),
    applyRandomEnemyStatus: baseStats.applyRandomEnemyStatus?.map((status) => ({ ...status })),
    critRateMultiplierOnEnemyStatus: baseStats.critRateMultiplierOnEnemyStatus ? { ...baseStats.critRateMultiplierOnEnemyStatus } : void 0,
    critRatePerEnemyStatusStack: baseStats.critRatePerEnemyStatusStack ? { ...baseStats.critRatePerEnemyStatusStack } : void 0,
    critRatePerPlayerStatusStack: baseStats.critRatePerPlayerStatusStack ? { ...baseStats.critRatePerPlayerStatusStack } : void 0,
    critDamagePerEnemyStatusStack: baseStats.critDamagePerEnemyStatusStack ? { ...baseStats.critDamagePerEnemyStatusStack } : void 0,
    applyRandomPositiveStatus: baseStats.applyRandomPositiveStatus ? { ...baseStats.applyRandomPositiveStatus } : void 0,
    applyRandomNegativeStatus: baseStats.applyRandomNegativeStatus ? { ...baseStats.applyRandomNegativeStatus } : void 0,
    applyRandomNegativeStatusOnHit: baseStats.applyRandomNegativeStatusOnHit ? { ...baseStats.applyRandomNegativeStatusOnHit } : void 0,
    applyRandomNegativeStatusFromOwnCounter: baseStats.applyRandomNegativeStatusFromOwnCounter ? { ...baseStats.applyRandomNegativeStatusFromOwnCounter } : void 0,
    healPercentFromOwnCounter: baseStats.healPercentFromOwnCounter ? { ...baseStats.healPercentFromOwnCounter } : void 0,
    healFromPlayerStatusOnTrigger: baseStats.healFromPlayerStatusOnTrigger ? { ...baseStats.healFromPlayerStatusOnTrigger } : void 0,
    statusDamageOnHitMultiplier: baseStats.statusDamageOnHitMultiplier ? normalizeStatusDamageOnHitMultipliers(baseStats.statusDamageOnHitMultiplier) : void 0,
    bonusMagicDamageFromPlayerStatus: baseStats.bonusMagicDamageFromPlayerStatus ? { ...baseStats.bonusMagicDamageFromPlayerStatus } : void 0,
    applyRandomNegativeStatusToSelected: baseStats.applyRandomNegativeStatusToSelected ? { ...baseStats.applyRandomNegativeStatusToSelected } : void 0,
    sameTargetDamageStack: baseStats.sameTargetDamageStack ? { ...baseStats.sameTargetDamageStack } : void 0,
    critDamageStack: baseStats.critDamageStack ? { ...baseStats.critDamageStack } : void 0,
    critDamageBonusStack: baseStats.critDamageBonusStack ? { ...baseStats.critDamageBonusStack } : void 0,
    damageScaleWithLostHp: baseStats.damageScaleWithLostHp ? { ...baseStats.damageScaleWithLostHp } : void 0,
    damageScaleWithGold: baseStats.damageScaleWithGold ? { ...baseStats.damageScaleWithGold } : void 0,
    manaBlast: baseStats.manaBlast ? { ...baseStats.manaBlast } : void 0,
    manaCascade: baseStats.manaCascade ? { ...baseStats.manaCascade } : void 0,
    playerStatusGainPercentOfDamageDealt: baseStats.playerStatusGainPercentOfDamageDealt?.map((status) => ({
      ...status,
    })),
    speedBoostPerEnemyNegativeStatusOnHit: baseStats.speedBoostPerEnemyNegativeStatusOnHit ? { ...baseStats.speedBoostPerEnemyNegativeStatusOnHit } : void 0,
    selfRepeatPerBuff: baseStats.selfRepeatPerBuff ? { ...baseStats.selfRepeatPerBuff } : void 0,
    extraStatusTickCountPerBuff: baseStats.extraStatusTickCountPerBuff
      ? {
          ...baseStats.extraStatusTickCountPerBuff,
          statuses: [...baseStats.extraStatusTickCountPerBuff.statuses],
        }
      : void 0,
    triggerEnemyStatusTick: Array.isArray(baseStats.triggerEnemyStatusTick) ? [...baseStats.triggerEnemyStatusTick] : baseStats.triggerEnemyStatusTick,
    extraAllEnemiesStatusStacksPerBuff: baseStats.extraAllEnemiesStatusStacksPerBuff ? { ...baseStats.extraAllEnemiesStatusStacksPerBuff } : void 0,
    extraEnemyStatusStacksPerBuff: baseStats.extraEnemyStatusStacksPerBuff
      ? {
          ...baseStats.extraEnemyStatusStacksPerBuff,
          statusTypes: baseStats.extraEnemyStatusStacksPerBuff.statusTypes ? [...baseStats.extraEnemyStatusStacksPerBuff.statusTypes] : void 0,
        }
      : void 0,
    selfDamageEqualToAttack: baseStats.selfDamageEqualToAttack ? { ...baseStats.selfDamageEqualToAttack } : void 0,
    selfDamageOnHit: baseStats.selfDamageOnHit ? { ...baseStats.selfDamageOnHit } : void 0,
    lifeStealSources: runtimeBase.lifeStealSources?.map((source) => ({ ...source })),
    buffsReceived: [],
  };
}
function itemHasCurse(item, type) {
  return !!item.curses?.some((c) => c.type === type);
}
function calculateBuffs(items, bags, availableCells, relics = [], sourceCounterValues) {
  const itemCellsByUid = /* @__PURE__ */ new Map();
  const itemBuffPointsByUid = /* @__PURE__ */ new Map();
  const itemDefByUid = /* @__PURE__ */ new Map();
  const addedTagSourcesByUid = collectAddedTagSources(items, relics, bags);
  const noBuffItemUids = /* @__PURE__ */ new Set();
  const validItems = items.filter((item) => !!ItemDatabase[item.id]);
  for (const item of validItems) {
    const def = getItemDefWithAddedTags(ItemDatabase[item.id], addedTagSourcesByUid.get(item.uid));
    itemDefByUid.set(item.uid, def);
    itemCellsByUid.set(item.uid, getItemCellsById(item.id, item.x, item.y, item.rotation || 0));
    itemBuffPointsByUid.set(item.uid, getItemAbsoluteBuffPoints(def, item.x, item.y, item.rotation || 0));
    if (itemHasCurse(item, "no_buff")) {
      noBuffItemUids.add(item.uid);
    }
  }
  const getCachedItemCells = (item) => itemCellsByUid.get(item.uid) || EMPTY_ITEM_CELLS;
  const getCachedItemBuffPoints = (item) => itemBuffPointsByUid.get(item.uid) || EMPTY_ITEM_BUFF_POINTS;
  const bagGrid = {};
  bags.forEach((bag) => {
    const def = ItemDatabase[bag.id];
    if (!def) return;
    const cells = getItemCellsById(bag.id, bag.x, bag.y, bag.rotation || 0);
    cells.forEach((c) => {
      const key = getCellKey(c.x, c.y);
      if (!availableCells || availableCells.has(key)) {
        bagGrid[key] = { def, uid: bag.uid };
      }
    });
  });
  const itemsByCellKey = /* @__PURE__ */ new Map();
  validItems.forEach((item) => {
    const cells = getCachedItemCells(item);
    cells.forEach((c) => {
      const key = getCellKey(c.x, c.y);
      const cellItems = itemsByCellKey.get(key);
      if (cellItems) cellItems.push(item);
      else itemsByCellKey.set(key, [item]);
    });
  });
  const resolvedBuffTargetCacheByUid = /* @__PURE__ */ new Map();
  const getResolvedBuffTargetCache = (item) => {
    const cached = resolvedBuffTargetCacheByUid.get(item.uid);
    if (cached) return cached;
    const all = [];
    const allPerBuffPoint = [];
    const byType = /* @__PURE__ */ new Map();
    const seenAll = /* @__PURE__ */ new Set();
    const seenByType = /* @__PURE__ */ new Map();
    const registerTarget = (targetItem, buffType) => {
      const targetDef = itemDefByUid.get(targetItem.uid);
      if (!targetDef) return;
      const resolvedTarget = { item: targetItem, def: targetDef };
      allPerBuffPoint.push(resolvedTarget);
      let typeTargets = byType.get(buffType);
      let typeSeen = seenByType.get(buffType);
      if (!typeTargets || !typeSeen) {
        typeTargets = [];
        typeSeen = /* @__PURE__ */ new Set();
        byType.set(buffType, typeTargets);
        seenByType.set(buffType, typeSeen);
      }
      if (!typeSeen.has(targetItem.uid)) {
        typeSeen.add(targetItem.uid);
        typeTargets.push(resolvedTarget);
      }
      if (!seenAll.has(targetItem.uid)) {
        seenAll.add(targetItem.uid);
        all.push(resolvedTarget);
      }
    };
    getCachedItemBuffPoints(item).forEach((buffPoint) => {
      const overlappingItems = itemsByCellKey.get(getCellKey(buffPoint.x, buffPoint.y)) ?? [];
      overlappingItems.forEach((targetItem) => {
        if (targetItem.uid === item.uid) return;
        registerTarget(targetItem, buffPoint.buffType);
      });
    });
    const targetCache = { all, allPerBuffPoint, byType };
    resolvedBuffTargetCacheByUid.set(item.uid, targetCache);
    return targetCache;
  };
  const getCounterFromBuffTargets = (item, def) => {
    const config = def.counterFromBuffTargets;
    if (!config) return 0;
    return (
      (getResolvedBuffTargetCache(item).byType.get(config.buffPointType) || EMPTY_RESOLVED_BUFF_TARGETS).filter((target) =>
        matchesBuffTarget(target.def, { targetType: config.targetType, targetTag: config.targetTag }),
      ).length * config.countPerItem
    );
  };
  const buffedStats = /* @__PURE__ */ new Map();
  const hasSelfStyleTrigger = (def) =>
    !!(
      def.onLoopComplete ||
      def.battlePeriodicEffects ||
      def.battleStartRandomEffects?.length ||
      def.battleStartStatuses?.length ||
      def.battleStartEnemyStatuses?.length ||
      def.counterConfig?.onMaxEffects?.length
    );
  validItems.forEach((item) => {
    const def = itemDefByUid.get(item.uid);
    if (!def) return;
    const triggerTypes = def.triggerTypeEffects ? TRIGGER_TYPES : hasSelfStyleTrigger(def) ? ["self"] : [];
    if (triggerTypes.length === 0) return;
    const itemBuffedStats = {};
    const itemCells = getCachedItemCells(item);
    triggerTypes.forEach((triggerType) => {
      const baseStats = def.triggerTypeEffects?.[triggerType] ?? (hasSelfStyleTrigger(def) && triggerType === "self" ? {} : void 0);
      if (!baseStats) return;
      const stats = cloneItemStats(baseStats);
      const appliedBagUids = /* @__PURE__ */ new Set();
      for (const cell of itemCells) {
        const bagInfo = bagGrid[getCellKey(cell.x, cell.y)];
        if (!bagInfo || appliedBagUids.has(bagInfo.uid)) continue;
        const bagUnder = bagInfo.def;
        if (bagUnder?.bagEffect) {
          const bagEffect = bagUnder.bagEffect;
          const isTypeMatch = !bagEffect.targetTypes || bagEffect.targetTypes.includes(def.type);
          const isTagMatch = !bagEffect.targetTags || bagEffect.targetTags.some((tag) => def.tags?.includes(tag));
          const isTargetMatch = isTypeMatch && isTagMatch;
          if (isTargetMatch && bagEffect.type === "damage") {
            stats.damage = (stats.damage || 0) + bagEffect.value;
            stats.buffsReceived.push(t("buffs.addDamage", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "damage_multiplier") {
            stats.buffDamageMultiplier = (stats.buffDamageMultiplier || 1) * (1 + bagEffect.value / 100);
            stats.buffsReceived.push(t("buffs.damageMultiplier", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "crit") {
            stats.critRate = (stats.critRate || 0) + bagEffect.value;
            stats.buffsReceived.push(t("buffs.addCritRate", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            if (bagEffect.critDamageValue) {
              stats.critDamage = (stats.critDamage || 100) + bagEffect.critDamageValue;
              stats.buffsReceived.push(
                t("buffs.addCritDamage", {
                  source: itemT(bagUnder.id, "name"),
                  value: bagEffect.critDamageValue,
                }),
              );
            }
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "trigger_speed") {
            const pct = Math.round(bagEffect.value * 100);
            stats.speedBoost = (stats.speedBoost || 0) + bagEffect.value;
            stats.speedBoostDuration = (stats.speedBoostDuration || 0) + (bagEffect.duration || 2e3);
            stats.buffsReceived.push(t("buffs.triggerSpeed", { source: itemT(bagUnder.id, "name"), value: pct }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "armor_on_trigger") {
            stats.buffsReceived.push(t("buffs.armorOnTrigger", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "shelter_on_creature_trigger") {
            stats.buffsReceived.push(t("buffs.shelterOnCreatureTrigger", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "stamina_save") {
            stats.buffsReceived.push(t("buffs.staminaSave", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "preserve_status_chance") {
            stats.buffsReceived.push(t("buffs.preserveStatusChance", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "mana_on_trigger") {
            stats.buffsReceived.push(t("buffs.manaOnTrigger", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "heal_on_mana_consume") {
            stats.buffsReceived.push(t("buffs.healOnManaConsume", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "gold_on_ball_trigger") {
            stats.buffsReceived.push(
              bagEffect.maxGoldPerBattle !== void 0
                ? t("buffs.goldOnBallTriggerWithCap", {
                    source: itemT(bagUnder.id, "name"),
                    value: bagEffect.value,
                    max: bagEffect.maxGoldPerBattle,
                  })
                : t("buffs.goldOnBallTrigger", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }),
            );
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "debuff_on_trigger") {
            stats.buffsReceived.push(t("buffs.debuffOnTrigger", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "random_positive_on_trigger") {
            stats.buffsReceived.push(t("buffs.randomPositiveOnTrigger", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "heal_on_weapon_trigger" && def.type === "weapon") {
            stats.buffsReceived.push(t("buffs.healOnWeaponTrigger", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "strength_on_weapon_trigger" && def.type === "weapon") {
            stats.buffsReceived.push(t("buffs.strengthOnWeaponTrigger", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "heal_on_counter") {
            stats.buffsReceived.push(t("buffs.healOnCounter", { source: itemT(bagUnder.id, "name"), value: bagEffect.value }));
            appliedBagUids.add(bagInfo.uid);
          }
          if (isTargetMatch && bagEffect.type === "counter_on_weapon_trigger" && def.type === "weapon") {
            stats.buffsReceived.push(t("buffs.counterOnWeaponTrigger", { source: itemT(bagUnder.id, "name") }));
            appliedBagUids.add(bagInfo.uid);
          }
        }
      }
      itemBuffedStats[triggerType] = stats;
    });
    if (Object.keys(itemBuffedStats).length > 0) {
      buffedStats.set(item.uid, itemBuffedStats);
    }
  });
  validItems.forEach((sourceItem) => {
    const sourceDef = ItemDatabase[sourceItem.id];
    if (!sourceDef.buffs) return;
    const targetCache = getResolvedBuffTargetCache(sourceItem);
    targetCache.byType.forEach((targets, buffTypeKey) => {
      const buff = sourceDef.buffs[buffTypeKey];
      if (!buff) return;
      const isTriggerOnlyMedium = sourceDef.type === "medium" && !!(buff.triggerTarget || buff.randomTriggerTarget);
      targets.forEach((target) => {
        const targetItem = target.item;
        if (noBuffItemUids.has(targetItem.uid)) return;
        if (!matchesBuffTarget(target.def, buff, target.item)) return;
        const targetBuffedStats = buffedStats.get(targetItem.uid);
        if (!targetBuffedStats) return;
        TRIGGER_TYPES.forEach((triggerType) => {
          const stats = targetBuffedStats[triggerType];
          if (!stats) return;
          const skipTriggerChance = buff.skipTriggerChance;
          if (skipTriggerChance && skipTriggerChance.chancePercent > 0 && resolveSkipTriggerTypes(skipTriggerChance.triggerTypes).includes(triggerType)) {
            stats.skipTriggerChances = [...(stats.skipTriggerChances || []), { chancePercent: skipTriggerChance.chancePercent, sourceId: sourceDef.id }];
            const triggerTypesLabel = formatSkipTriggerTypesLabel(skipTriggerChance.triggerTypes);
            stats.buffsReceived.push(
              triggerTypesLabel
                ? t("buffs.skipTriggerChance", {
                    source: itemT(sourceDef.id, "name"),
                    chance: skipTriggerChance.chancePercent,
                    triggerTypes: triggerTypesLabel,
                  })
                : t("buffs.skipTriggerChanceAll", {
                    source: itemT(sourceDef.id, "name"),
                    chance: skipTriggerChance.chancePercent,
                  }),
            );
          }
          if (isTriggerOnlyMedium) return;
          let sourceCounterValue = null;
          const getSourceCounterValue = () => {
            if (sourceCounterValue === null) {
              sourceCounterValue = sourceDef.counterConfig ? (sourceCounterValues?.get(sourceItem.uid) ?? 0) : getCounterFromBuffTargets(sourceItem, sourceDef);
            }
            return sourceCounterValue;
          };
          let triggerChanceStatusDescAdded = false;
          const canReceiveFlatDamageBuffs = hasDirectTriggerAttack(stats);
          const extraPersistentDamage = canReceiveFlatDamageBuffs && buff.addDamageFromSourcePersistentCount ? (sourceItem.persistentCount || 0) * buff.addDamageFromSourcePersistentCount : 0;
          const extraCounterDamage = canReceiveFlatDamageBuffs && buff.addDamageFromSourceCounter ? getSourceCounterValue() * buff.addDamageFromSourceCounter : 0;
          const flatDamageBonus = (buff.addDamage || 0) + extraPersistentDamage;
          const totalDamageBonus = flatDamageBonus + extraCounterDamage;
          if (canReceiveFlatDamageBuffs && (totalDamageBonus || buff.addDamageFromSourceCounter)) {
            stats.damage = (stats.damage || 0) + totalDamageBonus;
            if (flatDamageBonus) {
              stats.buffsReceived.push(t("buffs.addDamage", { source: itemT(sourceDef.id, "name"), value: flatDamageBonus }));
            }
            if (buff.addDamageFromSourceCounter) {
              stats.buffsReceived.push(
                extraCounterDamage > 0
                  ? t("buffs.addDamage", { source: itemT(sourceDef.id, "name"), value: extraCounterDamage })
                  : t("buffs.addDamageEqualToSourceCounter", { source: itemT(sourceDef.id, "name") }),
              );
            }
          }
          if (buff.damageByEnemyCurrentHpPercentOnHit) {
            stats.damageByEnemyCurrentHpPercentOnHit = (stats.damageByEnemyCurrentHpPercentOnHit || 0) + buff.damageByEnemyCurrentHpPercentOnHit;
            stats.buffsReceived.push(
              buff.damageByEnemyCurrentHpPercentOnHitDamageType === "magic"
                ? t("buffs.damageByEnemyCurrentHpPercentOnHitMagic", {
                    source: itemT(sourceDef.id, "name"),
                    value: buff.damageByEnemyCurrentHpPercentOnHit,
                  })
                : t("buffs.addDamageByEnemyCurrentHpPercentOnHit", {
                    source: itemT(sourceDef.id, "name"),
                    value: buff.damageByEnemyCurrentHpPercentOnHit,
                  }),
            );
          }
          if (buff.damageByEnemyCurrentHpPercentOnHitDamageType) {
            stats.damageByEnemyCurrentHpPercentOnHitDamageType = buff.damageByEnemyCurrentHpPercentOnHitDamageType;
          }
          const extraCounterCritRate = buff.addCritRateFromSourceCounter && sourceDef.type !== "medium" ? getSourceCounterValue() * buff.addCritRateFromSourceCounter : 0;
          const totalCritRateBonus = (buff.addCritRate || 0) + extraCounterCritRate;
          if (totalCritRateBonus && sourceDef.type !== "medium") {
            stats.critRate = (stats.critRate || 0) + totalCritRateBonus;
            stats.buffsReceived.push(t("buffs.addCritRate", { source: itemT(sourceDef.id, "name"), value: totalCritRateBonus }));
          }
          const extraCounterCritDamage = buff.addCritDamageFromSourceCounter && sourceDef.type !== "medium" ? getSourceCounterValue() * buff.addCritDamageFromSourceCounter : 0;
          const totalCritDamageBonus = (buff.addCritDamage || 0) + extraCounterCritDamage;
          if (totalCritDamageBonus) {
            stats.critDamage = (stats.critDamage || 100) + totalCritDamageBonus;
            stats.buffsReceived.push(t("buffs.addCritDamage", { source: itemT(sourceDef.id, "name"), value: totalCritDamageBonus }));
          }
          if (buff.healOnTrigger) {
            stats.heal = (stats.heal || 0) + buff.healOnTrigger;
            stats.buffsReceived.push(t("buffs.healOnTrigger", { source: itemT(sourceDef.id, "name"), value: buff.healOnTrigger }));
          }
          if (buff.healPercentOnTrigger) {
            stats.healPercent = (stats.healPercent || 0) + buff.healPercentOnTrigger;
            stats.buffsReceived.push(
              t("buffs.healPercentOnTrigger", {
                source: itemT(sourceDef.id, "name"),
                value: buff.healPercentOnTrigger,
              }),
            );
          }
          if (buff.healFromPlayerStatusOnTrigger) {
            stats.healFromPlayerStatusOnTrigger = { ...buff.healFromPlayerStatusOnTrigger };
            stats.buffsReceived.push(
              t("buffs.healFromPlayerStatusOnTrigger", {
                source: itemT(sourceDef.id, "name"),
                type: getPlayerStatusName(buff.healFromPlayerStatusOnTrigger.statusType),
              }),
            );
          }
          if (buff.healPercentFromSourceCounter) {
            const healPercent = Math.floor(getSourceCounterValue() * (buff.healPercentFromSourceCounter.multiplier || 1));
            if (healPercent > 0) {
              stats.healPercent = (stats.healPercent || 0) + healPercent;
              stats.buffsReceived.push(
                t("buffs.healPercentOnTrigger", {
                  source: itemT(sourceDef.id, "name"),
                  value: healPercent,
                }),
              );
            }
          }
          if (buff.speedBoost) {
            const pct = Math.round(buff.speedBoost * 100);
            stats.speedBoost = (stats.speedBoost || 0) + buff.speedBoost;
            stats.speedBoostDuration = (stats.speedBoostDuration || 0) + (buff.speedBoostDuration || 2e3);
            stats.buffsReceived.push(t("buffs.triggerSpeed", { source: itemT(sourceDef.id, "name"), value: pct }));
          }
          if (buff.healPercentOnMediumTrigger) {
            stats.healPercentOnMediumTrigger = (stats.healPercentOnMediumTrigger || 0) + buff.healPercentOnMediumTrigger;
            stats.buffsReceived.push(
              t("buffs.healPercentOnMediumTrigger", {
                source: itemT(sourceDef.id, "name"),
                value: buff.healPercentOnMediumTrigger,
              }),
            );
          }
          if (buff.damageRandomEnemyOnHeal) {
            stats.damageRandomEnemyOnHeal = true;
            stats.buffsReceived.push(t("buffs.damageRandomEnemyOnHeal", { source: itemT(sourceDef.id, "name") }));
          }
          if (buff.healOnHit) {
            stats.healOnHit = (stats.healOnHit || 0) + buff.healOnHit;
            stats.buffsReceived.push(t("buffs.healOnHit", { source: itemT(sourceDef.id, "name"), value: buff.healOnHit }));
          }
          if (buff.lifeStealPercent) {
            stats.lifeStealPercent = (stats.lifeStealPercent || 0) + buff.lifeStealPercent;
            stats.lifeStealSources = [...(stats.lifeStealSources || []), { itemId: sourceDef.id, itemUid: sourceItem.uid, percent: buff.lifeStealPercent }];
            stats.buffsReceived.push(t("buffs.lifeSteal", { source: itemT(sourceDef.id, "name"), value: buff.lifeStealPercent }));
          }
          if (buff.armorGainPercentOfDamageDealt) {
            stats.buffsReceived.push(
              t("buffs.armorGainFromDamage", {
                source: itemT(sourceDef.id, "name"),
                value: buff.armorGainPercentOfDamageDealt,
              }),
            );
          }
          if (buff.manaGainPercentOfDamageDealt) {
            stats.buffsReceived.push(
              t("buffs.manaGainFromDamage", {
                source: itemT(sourceDef.id, "name"),
                value: buff.manaGainPercentOfDamageDealt,
              }),
            );
          }
          if (buff.playerStatusGainPercentOfDamageDealt?.length) {
            buff.playerStatusGainPercentOfDamageDealt.forEach((status) => {
              stats.buffsReceived.push(
                t("buffs.playerStatusGainFromDamage", {
                  source: itemT(sourceDef.id, "name"),
                  value: status.percent,
                  type: getPlayerStatusName(status.type),
                }),
              );
            });
          }
          if (buff.poisonOnHit) {
            appendEnemyStatus(stats, { type: "poison", stacks: buff.poisonOnHit, timing: "hit" });
            stats.buffsReceived.push(t("buffs.poisonOnHit", { source: itemT(sourceDef.id, "name"), value: buff.poisonOnHit }));
          }
          const applyEnemyStatusOnTrigger = normalizeStatusEffectArray(buff.applyEnemyStatusOnTrigger);
          if (applyEnemyStatusOnTrigger?.length) {
            applyEnemyStatusOnTrigger.forEach((s) => {
              appendEnemyStatus(stats, { type: s.type, stacks: s.stacks, timing: "trigger" });
              stats.buffsReceived.push(
                t("buffs.applyStatusOnTrigger", {
                  source: itemT(sourceDef.id, "name"),
                  stacks: s.stacks,
                  type: getEnemyStatusName(s.type),
                }),
              );
            });
          }
          const applyPlayerStatusOnTrigger = normalizeStatusEffectArray(buff.applyPlayerStatusOnTrigger);
          if (applyPlayerStatusOnTrigger?.length) {
            applyPlayerStatusOnTrigger.forEach((s) => {
              stats.buffsReceived.push(
                t("buffs.applyPlayerStatusOnTrigger", {
                  source: itemT(sourceDef.id, "name"),
                  stacks: s.stacks,
                  type: getPlayerStatusName(s.type),
                }),
              );
            });
          }
          if (buff.applyPlayerStatusFromSourceCounter) {
            const counterValue = getSourceCounterValue();
            if (counterValue > 0) {
              if (!stats.applyPlayerStatus) stats.applyPlayerStatus = [];
              buff.applyPlayerStatusFromSourceCounter.forEach((s) => {
                const stacks = Math.floor(counterValue * (s.multiplier || 1));
                if (stacks <= 0) return;
                const existing = stats.applyPlayerStatus.find((status) => status.type === s.type);
                if (existing) {
                  existing.stacks += stacks;
                } else {
                  stats.applyPlayerStatus.push({ type: s.type, stacks });
                }
                stats.buffsReceived.push(
                  t("buffs.applyPlayerStatusOnTrigger", {
                    source: itemT(sourceDef.id, "name"),
                    stacks,
                    type: getPlayerStatusName(s.type),
                  }),
                );
              });
            }
          }
          if (buff.applyPlayerStatusOnTriggerByTargetTag) {
            buff.applyPlayerStatusOnTriggerByTargetTag.forEach((s) => {
              if (!target.def.tags?.includes(s.targetTag)) return;
              stats.buffsReceived.push(
                t("buffs.applyPlayerStatusOnTrigger", {
                  source: itemT(sourceDef.id, "name"),
                  stacks: s.stacks,
                  type: getPlayerStatusName(s.type),
                }),
              );
            });
          }
          if (buff.applyPlayerStatusOnTriggerByHpLossPercent) {
            buff.applyPlayerStatusOnTriggerByHpLossPercent.forEach((s) => {
              stats.buffsReceived.push(
                t("buffs.applyPlayerStatusOnTriggerByHpLossPercent", {
                  source: itemT(sourceDef.id, "name"),
                  stacksPerPercent: s.stacksPerPercent,
                  type: getPlayerStatusName(s.type),
                }),
              );
            });
          }
          if (buff.removeRandomPlayerDebuffOnTrigger && buff.removeRandomPlayerDebuffOnTrigger > 0) {
            stats.removeRandomPlayerDebuff = addRemoveRandomPlayerDebuffCount(stats.removeRandomPlayerDebuff, buff.removeRandomPlayerDebuffOnTrigger);
            stats.buffsReceived.push(t("buffs.removeRandomPlayerDebuffOnTrigger", { source: itemT(sourceDef.id, "name") }));
          }
          if (buff.goldGainOnTrigger && buff.goldGainOnTrigger > 0) {
            stats.goldGainOnTrigger = (stats.goldGainOnTrigger || 0) + buff.goldGainOnTrigger;
            stats.buffsReceived.push(
              t("buffs.goldGainOnTrigger", {
                source: itemT(sourceDef.id, "name"),
                value: buff.goldGainOnTrigger,
              }),
            );
          }
          if (buff.selfDamage && buff.selfDamage > 0) {
            stats.selfDamage = (stats.selfDamage || 0) + buff.selfDamage;
            stats.buffsReceived.push(
              t("buffs.selfDamage", {
                source: itemT(sourceDef.id, "name"),
                value: buff.selfDamage,
              }),
            );
          }
          if (buff.rotateOnTrigger && buff.rotateOnTrigger > 0) {
            stats.rotateOnTrigger = (stats.rotateOnTrigger || 0) + buff.rotateOnTrigger;
            stats.buffsReceived.push(
              t("buffs.rotateOnTrigger", {
                source: itemT(sourceDef.id, "name"),
                value: buff.rotateOnTrigger,
              }),
            );
          }
          if (buff.frostDamageOnHitMultiplier && buff.frostDamageOnHitMultiplier > 0) {
            const previousMultiplier = getStatusDamageOnHitMultiplier(stats, "frost");
            const nextMultiplier = Math.max(previousMultiplier, buff.frostDamageOnHitMultiplier);
            if (nextMultiplier > previousMultiplier) {
              stats.frostDamageOnHitMultiplier = nextMultiplier;
              stats.buffsReceived.push(
                t("buffs.frostDamageOnHitMultiplier", {
                  source: itemT(sourceDef.id, "name"),
                  value: buff.frostDamageOnHitMultiplier,
                }),
              );
            }
          }
          for (const entry of normalizeStatusDamageOnHitMultipliers(buff.statusDamageOnHitMultiplier)) {
            if (!entry.statusType || Number(entry.multiplier) <= 0) continue;
            const previousMultiplier = getStatusDamageOnHitMultiplier(stats, entry.statusType);
            const nextMultiplier = Math.max(previousMultiplier, Number(entry.multiplier));
            if (nextMultiplier <= previousMultiplier) continue;
            stats.statusDamageOnHitMultiplier = mergeStatusDamageOnHitMultiplier(stats.statusDamageOnHitMultiplier, {
              statusType: entry.statusType,
              multiplier: nextMultiplier,
            });
            stats.buffsReceived.push(
              t("buffs.statusDamageOnHitMultiplier", {
                source: itemT(sourceDef.id, "name"),
                type: getEnemyStatusName(entry.statusType),
                value: nextMultiplier,
              }),
            );
          }
          if (buff.applyPlayerStatusOnMediumTrigger) {
            if (!stats.applyPlayerStatusOnMediumTrigger) stats.applyPlayerStatusOnMediumTrigger = [];
            buff.applyPlayerStatusOnMediumTrigger.forEach((s) => {
              const existing = stats.applyPlayerStatusOnMediumTrigger.find((status) => status.type === s.type);
              if (existing) {
                existing.stacks += s.stacks;
              } else {
                stats.applyPlayerStatusOnMediumTrigger.push({ type: s.type, stacks: s.stacks });
              }
              stats.buffsReceived.push(
                t("buffs.applyPlayerStatusOnMediumTrigger", {
                  source: itemT(sourceDef.id, "name"),
                  stacks: s.stacks,
                  type: getPlayerStatusName(s.type),
                }),
              );
            });
          }
          if (buff.strengthBonusMultiplier) {
            const previousMultiplier = stats.strengthBonusMultiplier || 1;
            const nextMultiplier = Math.max(previousMultiplier, buff.strengthBonusMultiplier);
            if (nextMultiplier > previousMultiplier) {
              stats.strengthBonusMultiplier = nextMultiplier;
              stats.buffsReceived.push(
                t("buffs.strengthBonusMultiplier", {
                  source: itemT(sourceDef.id, "name"),
                  value: buff.strengthBonusMultiplier,
                }),
              );
            }
          }
          if (buff.applyRandomNegativeStatusOnTrigger) {
            stats.buffsReceived.push(
              t("buffs.applyRandomNegativeStatusOnTrigger", {
                source: itemT(sourceDef.id, "name"),
                value: buff.applyRandomNegativeStatusOnTrigger,
              }),
            );
          }
          if (buff.applyRandomPositiveStatusOnTrigger) {
            stats.buffsReceived.push(
              t("buffs.applyRandomPositiveStatusOnTrigger", {
                source: itemT(sourceDef.id, "name"),
                value: buff.applyRandomPositiveStatusOnTrigger,
              }),
            );
          }
          if (buff.applyRandomNegativeStatusOnMediumTrigger) {
            stats.buffsReceived.push(
              t("buffs.applyRandomNegativeStatusOnMediumTrigger", {
                source: itemT(sourceDef.id, "name"),
                value: buff.applyRandomNegativeStatusOnMediumTrigger,
              }),
            );
          }
          if (buff.applyEnemyStatusOnHit) {
            buff.applyEnemyStatusOnHit.forEach((s) => {
              appendEnemyStatus(stats, { type: s.type, stacks: s.stacks, timing: "hit" });
              stats.buffsReceived.push(
                t("buffs.applyStatusOnHit", {
                  source: itemT(sourceDef.id, "name"),
                  stacks: s.stacks,
                  type: getEnemyStatusName(s.type),
                }),
              );
            });
          }
          if (buff.noStaminaCost) {
            stats.noStaminaCost = true;
            stats.buffsReceived.push(t("buffs.noStaminaCost", { source: itemT(sourceDef.id, "name") }));
          }
          if (buff.staminaCostMultiplier !== void 0) {
            if (!stats.staminaCostMultiplier) stats.staminaCostMultiplier = 1;
            stats.staminaCostMultiplier *= buff.staminaCostMultiplier;
            const percent = Math.ceil((1 - buff.staminaCostMultiplier) * 100);
            stats.buffsReceived.push(t("buffs.staminaCostReduce", { source: itemT(sourceDef.id, "name"), value: percent }));
          }
          if (buff.staminaToHpCost !== void 0) {
            stats.staminaToHpCost = Math.max(stats.staminaToHpCost || 0, buff.staminaToHpCost);
            stats.buffsReceived.push(t("buffs.staminaToHp", { source: itemT(sourceDef.id, "name") }));
          }
          if (buff.triggerChanceStatus && buff.triggerChanceStatus.length > 0) {
            buff.triggerChanceStatus.forEach((cs) => {
              if (!triggerChanceStatusDescAdded) {
                triggerChanceStatusDescAdded = true;
                stats.buffsReceived.push(
                  t("buffs.triggerChanceStatus", {
                    source: itemT(sourceDef.id, "name"),
                    chance: cs.chance,
                    stacks: cs.stacks,
                    type: getPlayerStatusName(cs.statusType),
                  }),
                );
              }
            });
          }
          if (buff.useManaStackCost !== void 0) {
            stats.useManaStackCost = buff.useManaStackCost;
            if (buff.useManaStackCostStatusType) {
              stats.useManaStackCostStatusType = buff.useManaStackCostStatusType;
            }
            const statusName = buff.useManaStackCostStatusType ? getPlayerStatusName(buff.useManaStackCostStatusType) : void 0;
            stats.buffsReceived.push(
              statusName
                ? t("buffs.useStatusStack", {
                    source: itemT(sourceDef.id, "name"),
                    value: buff.useManaStackCost,
                    status: statusName,
                  })
                : t("buffs.useMana", { source: itemT(sourceDef.id, "name"), value: buff.useManaStackCost }),
            );
          }
          if (buff.poisonDoubleChance) {
            stats.poisonDoubleChance = (stats.poisonDoubleChance || 0) + buff.poisonDoubleChance;
            stats.buffsReceived.push(t("buffs.poisonDouble", { source: itemT(sourceDef.id, "name"), value: buff.poisonDoubleChance }));
          }
          if (buff.poisonStacksDoubleOnTrigger) {
            stats.poisonStacksDoubleOnTrigger = true;
            stats.buffsReceived.push(t("buffs.poisonStacksDoubleOnTrigger", { source: itemT(sourceDef.id, "name") }));
          }
          if (buff.sealPriority) {
            stats.sealPriority = true;
          }
          if (buff.restoreStaminaPercent) {
            stats.restoreStaminaPercent = (stats.restoreStaminaPercent || 0) + buff.restoreStaminaPercent;
            stats.buffsReceived.push(
              t("buffs.restoreStaminaPercent", {
                source: itemT(sourceDef.id, "name"),
                value: buff.restoreStaminaPercent,
              }),
            );
          }
          if (buff.bonusMagicDamageFromMana) {
            stats.bonusMagicDamageFromMana = true;
            if (buff.bonusMagicDamageFromManaTriggerSource?.length) {
              const sources = new Set(stats.bonusMagicDamageFromManaTriggerSource || []);
              buff.bonusMagicDamageFromManaTriggerSource.forEach((source) => sources.add(source));
              stats.bonusMagicDamageFromManaTriggerSource = [...sources];
            } else {
              stats.bonusMagicDamageFromManaTriggerSource = void 0;
            }
            stats.buffsReceived.push(t("buffs.bonusMagicDamageFromMana", { source: itemT(sourceDef.id, "name") }));
          }
          if (buff.bonusMagicDamageFromPlayerStatus) {
            const current = stats.bonusMagicDamageFromPlayerStatus;
            const incoming = buff.bonusMagicDamageFromPlayerStatus;
            if (current && current.statusType === incoming.statusType) {
              current.multiplier = (current.multiplier ?? 1) + (incoming.multiplier ?? 1);
              current.includePendingStacks = !!current.includePendingStacks || !!incoming.includePendingStacks;
            } else {
              stats.bonusMagicDamageFromPlayerStatus = { ...incoming };
            }
            stats.buffsReceived.push(
              t("buffs.bonusMagicDamageFromPlayerStatus", {
                source: itemT(sourceDef.id, "name"),
                status: getPlayerStatusName(incoming.statusType),
              }),
            );
          }
          if (buff.doubleArmorChance) {
            stats.doubleArmorChance = (stats.doubleArmorChance || 0) + buff.doubleArmorChance;
            stats.buffsReceived.push(
              t("buffs.doubleArmorChance", {
                source: itemT(sourceDef.id, "name"),
                value: buff.doubleArmorChance,
              }),
            );
          }
          if (buff.halveManaOnTrigger) {
            stats.halveManaOnTrigger = true;
          }
          if (buff.removeEnemyPositiveStacks) {
            stats.removeEnemyPositiveStacks = (stats.removeEnemyPositiveStacks || 0) + buff.removeEnemyPositiveStacks;
            stats.buffsReceived.push(
              t("buffs.removeEnemyPositive", {
                source: itemT(sourceDef.id, "name"),
                value: buff.removeEnemyPositiveStacks,
              }),
            );
          }
          if (buff.removeEnemyPositiveOnCrit) {
            stats.removeEnemyPositiveOnCrit = (stats.removeEnemyPositiveOnCrit || 0) + buff.removeEnemyPositiveOnCrit;
            stats.buffsReceived.push(
              t("buffs.removeEnemyPositiveOnCrit", {
                source: itemT(sourceDef.id, "name"),
                value: buff.removeEnemyPositiveOnCrit,
              }),
            );
          }
          if (buff.damageAllEnemies) {
            stats.damageAllEnemies = true;
            stats.buffsReceived.push(t("buffs.damageAllEnemies", { source: itemT(sourceDef.id, "name") }));
          }
          if (buff.convertDamageType) {
            const originalType = stats.damageType || "physical";
            const shouldConvert = originalType !== buff.convertDamageType && (!buff.convertDamageTypeOnlyFrom || buff.convertDamageTypeOnlyFrom === originalType);
            if (shouldConvert) {
              stats.convertedDamageType = buff.convertDamageType;
              stats.buffsReceived.push(
                t("buffs.convertDamage", {
                  source: itemT(sourceDef.id, "name"),
                  fromType: t(`damageType.${originalType}`),
                  toType: t(`damageType.${buff.convertDamageType}`),
                }),
              );
            }
          }
          if (buff.damageMultiplier && sourceDef.type !== "medium") {
            const pct = Math.round((buff.damageMultiplier - 1) * 100);
            stats.buffDamageMultiplier = (stats.buffDamageMultiplier || 1) * buff.damageMultiplier;
            stats.buffsReceived.push(t("buffs.damageMultiplier", { source: itemT(sourceDef.id, "name"), value: pct }));
          }
          if (buff.damageMultiplierFromSourceCounter && sourceDef.type !== "medium" && canReceiveTriggerDamageMultiplierBuffs(stats)) {
            const counterValue = getSourceCounterValue();
            const multiplier = 1 + counterValue * buff.damageMultiplierFromSourceCounter;
            const percentPerCounter = Math.round(buff.damageMultiplierFromSourceCounter * 100);
            if (multiplier !== 1) {
              const pct = Math.round((multiplier - 1) * 100);
              stats.buffDamageMultiplier = (stats.buffDamageMultiplier || 1) * multiplier;
              stats.buffsReceived.push(t("buffs.damageMultiplier", { source: itemT(sourceDef.id, "name"), value: pct }));
            } else {
              stats.buffsReceived.push(
                t("buffs.damageMultiplierEqualToSourceCounter", {
                  source: itemT(sourceDef.id, "name"),
                  percent: percentPerCounter,
                }),
              );
            }
          }
          if (buff.damageMultiplierFromSourcePersistentCount && sourceDef.type !== "medium" && canReceiveTriggerDamageMultiplierBuffs(stats)) {
            const persistentCount = sourceItem.persistentCount || 0;
            const multiplier = 1 + persistentCount * buff.damageMultiplierFromSourcePersistentCount;
            if (multiplier !== 1) {
              const pct = Math.round((multiplier - 1) * 100);
              stats.buffDamageMultiplier = (stats.buffDamageMultiplier || 1) * multiplier;
              stats.buffsReceived.push(t("buffs.damageMultiplier", { source: itemT(sourceDef.id, "name"), value: pct }));
            }
          }
          if (buff.triggerRandomTargetOnTriggerChance) {
            const matchingTargetCount = getCounterFromBuffTargets(sourceItem, sourceDef);
            const baseChance = buff.triggerRandomTargetOnTriggerChance;
            const perTarget = buff.triggerRandomTargetOnTriggerChancePerTarget ?? 0;
            const bonusChance = matchingTargetCount * perTarget;
            const totalChance = baseChance + bonusChance;
            const bonusText =
              bonusChance > 0
                ? t("buffs.triggerRandomTargetOnTriggerWithBonus", {
                    count: matchingTargetCount,
                    perTarget,
                  })
                : "";
            stats.buffsReceived.push(
              t("buffs.triggerRandomTargetOnTrigger", {
                source: itemT(sourceDef.id, "name"),
                base: baseChance,
                bonusText,
                total: totalChance,
              }),
            );
          }
        });
      });
    });
  });
  validItems.forEach((sourceItem) => {
    const sourceDef = ItemDatabase[sourceItem.id];
    if (!sourceDef.buffs?.star?.damageMultiplierPerDiamondItem || sourceDef.type === "medium") return;
    const starBuff = sourceDef.buffs.star;
    const diamondBuff = sourceDef.buffs.diamond;
    if (!diamondBuff) return;
    const targetCache = getResolvedBuffTargetCache(sourceItem);
    const countedDiamondUids = /* @__PURE__ */ new Set();
    (targetCache.byType.get("diamond") || EMPTY_RESOLVED_BUFF_TARGETS).forEach((target) => {
      if (countedDiamondUids.has(target.item.uid)) return;
      let match = true;
      if (diamondBuff.targetType) match = target.def.type === diamondBuff.targetType;
      if (diamondBuff.targetTag) match = match && !!target.def.tags?.includes(diamondBuff.targetTag);
      if (match) countedDiamondUids.add(target.item.uid);
    });
    if (countedDiamondUids.size === 0) return;
    const extraMultiplier = countedDiamondUids.size * starBuff.damageMultiplierPerDiamondItem;
    const buffedTargets = /* @__PURE__ */ new Set();
    (targetCache.byType.get("star") || EMPTY_RESOLVED_BUFF_TARGETS).forEach((target) => {
      const targetItem = target.item;
      if (buffedTargets.has(targetItem.uid)) return;
      if (noBuffItemUids.has(targetItem.uid)) return;
      if (!matchesBuffTarget(target.def, starBuff, targetItem)) return;
      buffedTargets.add(targetItem.uid);
      const targetBuffedStats = buffedStats.get(targetItem.uid);
      if (!targetBuffedStats) return;
      const pct = Math.round(extraMultiplier * 100);
      TRIGGER_TYPES.forEach((triggerType) => {
        const stats = targetBuffedStats[triggerType];
        if (!stats) return;
        stats.buffDamageMultiplier = (stats.buffDamageMultiplier || 1) * (1 + extraMultiplier);
        stats.buffsReceived.push(t("buffs.damageMultiplier", { source: itemT(sourceDef.id, "name"), value: pct }));
      });
    });
  });
  validItems.forEach((sourceItem) => {
    const sourceDef = ItemDatabase[sourceItem.id];
    if (!sourceDef.buffs?.star) return;
    const starBuff = sourceDef.buffs.star;
    if (!starBuff.damageMultiplierPerStarItem && !starBuff.frenzyChancePerStarItem) return;
    if (sourceDef.type === "medium") return;
    const targetCache = getResolvedBuffTargetCache(sourceItem);
    const starTargets = targetCache.byType.get("star") || EMPTY_RESOLVED_BUFF_TARGETS;
    let matchCount = 0;
    starTargets.forEach((target) => {
      if (matchesBuffTarget(target.def, starBuff, target.item)) {
        matchCount++;
      }
    });
    if (matchCount === 0) return;
    starTargets.forEach((target) => {
      if (noBuffItemUids.has(target.item.uid)) return;
      if (!matchesBuffTarget(target.def, starBuff, target.item)) return;
      const targetBuffedStats = buffedStats.get(target.item.uid);
      if (!targetBuffedStats) return;
      TRIGGER_TYPES.forEach((triggerType) => {
        const stats = targetBuffedStats[triggerType];
        if (!stats) return;
        if (starBuff.damageMultiplierPerStarItem) {
          const totalMultiplier = matchCount * starBuff.damageMultiplierPerStarItem;
          const pct = Math.round(totalMultiplier * 100);
          stats.buffDamageMultiplier = (stats.buffDamageMultiplier || 1) * (1 + totalMultiplier);
          stats.buffsReceived.push(t("buffs.damageMultiplier", { source: itemT(sourceDef.id, "name"), value: pct }));
        }
        if (starBuff.frenzyChancePerStarItem) {
          const totalChance = matchCount * starBuff.frenzyChancePerStarItem;
          stats.buffFrenzyChance = (stats.buffFrenzyChance || 0) + totalChance;
          stats.buffsReceived.push(t("buffs.frenzyChance", { source: itemT(sourceDef.id, "name"), value: totalChance }));
        }
      });
    });
  });
  validItems.forEach((item) => {
    const def = ItemDatabase[item.id];
    if (!def.buffs) return;
    if (noBuffItemUids.has(item.uid)) return;
    const hasSelfApply = ["star", "diamond", "circle"].some((bt) => def.buffs[bt]?.selfApplyEnemyStatusOnHit?.length);
    if (!hasSelfApply) return;
    const itemBuffedStats = buffedStats.get(item.uid);
    if (!itemBuffedStats) return;
    const targetCache = getResolvedBuffTargetCache(item);
    for (const buffType of ["star", "diamond", "circle"]) {
      const buff = def.buffs[buffType];
      if (!buff?.selfApplyEnemyStatusOnHit?.length) continue;
      (targetCache.byType.get(buffType) || EMPTY_RESOLVED_BUFF_TARGETS).forEach((target) => {
        if (!matchesBuffTarget(target.def, buff, target.item)) return;
        TRIGGER_TYPES.forEach((triggerType) => {
          const stats = itemBuffedStats[triggerType];
          if (!stats) return;
          buff.selfApplyEnemyStatusOnHit.forEach((s) => {
            appendEnemyStatus(stats, { type: s.type, stacks: s.stacks, timing: "hit" });
            stats.buffsReceived.push(
              t("buffs.statusBonus", {
                source: itemT(target.def.id, "name"),
                value: s.stacks,
                status: getEnemyStatusName(s.type),
              }),
            );
          });
        });
      });
    }
  });
  validItems.forEach((item) => {
    const def = ItemDatabase[item.id];
    if (!def.lifeSteal) return;
    const itemBuffedStats = buffedStats.get(item.uid);
    if (!itemBuffedStats) return;
    let totalPercent = def.lifeSteal.basePercent;
    if (!noBuffItemUids.has(item.uid) && def.lifeSteal.bonusPerItem && def.lifeSteal.bonusItemType) {
      const targetCache = getResolvedBuffTargetCache(item);
      targetCache.allPerBuffPoint.forEach((target) => {
        if (target.def.type === def.lifeSteal.bonusItemType) {
          totalPercent += def.lifeSteal.bonusPerItem;
          TRIGGER_TYPES.forEach((triggerType) => {
            const stats = itemBuffedStats[triggerType];
            if (stats) {
              stats.buffsReceived.push(
                t("buffs.lifeStealBonus", {
                  source: itemT(target.def.id, "name"),
                  value: def.lifeSteal.bonusPerItem,
                }),
              );
            }
          });
        }
      });
    }
    TRIGGER_TYPES.forEach((triggerType) => {
      const stats = itemBuffedStats[triggerType];
      if (stats) {
        stats.lifeStealPercent = (stats.lifeStealPercent || 0) + totalPercent;
        stats.lifeStealSources = [...(stats.lifeStealSources || []), { itemId: def.id, itemUid: item.uid, percent: totalPercent }];
      }
    });
  });
  validItems.forEach((item) => {
    const def = ItemDatabase[item.id];
    if (!def.triggerBonusStatuses || def.triggerBonusStatuses.length === 0) return;
    const itemBuffedStats = buffedStats.get(item.uid);
    if (!itemBuffedStats) return;
    const targetCache = getResolvedBuffTargetCache(item);
    const hasNoBuff = noBuffItemUids.has(item.uid);
    def.triggerBonusStatuses.forEach((tbs) => {
      let totalStacks = tbs.baseStacks;
      const isEnemyTarget = tbs.target === "enemy";
      if (!hasNoBuff && tbs.buffBonusPerItem && tbs.buffBonusPerItem > 0) {
        const buffPointType = tbs.buffPointType ?? "star";
        (targetCache.byType.get(buffPointType) || EMPTY_RESOLVED_BUFF_TARGETS).forEach((target) => {
          const typeMatch = !tbs.buffTargetType || target.def.type === tbs.buffTargetType;
          const tagMatch = !tbs.buffTargetTag || target.def.tags?.includes(tbs.buffTargetTag);
          if (typeMatch && tagMatch) {
            totalStacks += tbs.buffBonusPerItem;
            TRIGGER_TYPES.forEach((triggerType) => {
              const stats = itemBuffedStats[triggerType];
              if (stats) {
                stats.buffsReceived.push(
                  t("buffs.statusBonus", {
                    source: itemT(target.def.id, "name"),
                    value: tbs.buffBonusPerItem,
                    status: isEnemyTarget ? getEnemyStatusName(tbs.statusType) : getPlayerStatusName(tbs.statusType),
                  }),
                );
              }
            });
          }
        });
      }
      if (totalStacks > 0) {
        TRIGGER_TYPES.forEach((triggerType) => {
          const stats = itemBuffedStats[triggerType];
          if (stats) {
            if (isEnemyTarget) {
              appendEnemyStatus(stats, {
                type: tbs.statusType,
                stacks: totalStacks,
                timing: tbs.timing,
              });
            } else {
              if (!stats.applyPlayerStatus) stats.applyPlayerStatus = [];
              const existing = stats.applyPlayerStatus.find((s) => s.type === tbs.statusType);
              if (existing) {
                existing.stacks += totalStacks;
              } else {
                stats.applyPlayerStatus.push({ type: tbs.statusType, stacks: totalStacks });
              }
            }
          }
        });
      }
    });
  });
  validItems.forEach((item) => {
    const itemBuffedStats = buffedStats.get(item.uid);
    if (!itemBuffedStats) return;
    if (noBuffItemUids.has(item.uid)) return;
    const targetCache = getResolvedBuffTargetCache(item);
    TRIGGER_TYPES.forEach((triggerType) => {
      const stats = itemBuffedStats[triggerType];
      if (!stats?.selfRepeatPerBuff) return;
      const { buffTargetType } = stats.selfRepeatPerBuff;
      let extraRepeats = 0;
      targetCache.all.forEach((target) => {
        if (target.def.type === buffTargetType) {
          extraRepeats++;
          stats.buffsReceived.push(
            t("buffs.extraTrigger", {
              source: itemT(target.def.id, "name"),
              value: 1,
            }),
          );
        }
      });
      if (extraRepeats > 0) {
        stats.selfRepeatCount = (stats.selfRepeatCount || 0) + extraRepeats;
      }
    });
  });
  validItems.forEach((item) => {
    const itemBuffedStats = buffedStats.get(item.uid);
    if (!itemBuffedStats) return;
    if (noBuffItemUids.has(item.uid)) return;
    const targetCache = getResolvedBuffTargetCache(item);
    TRIGGER_TYPES.forEach((triggerType) => {
      const stats = itemBuffedStats[triggerType];
      if (!stats?.extraStatusTickCountPerBuff) return;
      const { buffPointType, buffTargetType, buffTargetTag, countPerItem } = stats.extraStatusTickCountPerBuff;
      if (!countPerItem) return;
      (targetCache.byType.get(buffPointType) || EMPTY_RESOLVED_BUFF_TARGETS).forEach((target) => {
        if (buffTargetType && target.def.type !== buffTargetType) return;
        if (buffTargetTag && !target.def.tags?.includes(buffTargetTag)) return;
        stats.buffsReceived.push(
          t("buffs.extraStatusTick", {
            source: itemT(target.def.id, "name"),
            value: countPerItem,
          }),
        );
      });
    });
  });
  validItems.forEach((item) => {
    const itemBuffedStats = buffedStats.get(item.uid);
    if (!itemBuffedStats) return;
    if (noBuffItemUids.has(item.uid)) return;
    const targetCache = getResolvedBuffTargetCache(item);
    TRIGGER_TYPES.forEach((triggerType) => {
      const stats = itemBuffedStats[triggerType];
      if (!stats?.applyEnemyStatus?.length || !stats.extraEnemyStatusStacksPerBuff) return;
      const { buffPointType, buffTargetType, buffTargetTag, statusTypes, stacksPerItem } = stats.extraEnemyStatusStacksPerBuff;
      if (!stacksPerItem) return;
      const matchCount = (targetCache.byType.get(buffPointType) || EMPTY_RESOLVED_BUFF_TARGETS).filter((target) => {
        if (buffTargetType && target.def.type !== buffTargetType) return false;
        if (buffTargetTag && !target.def.tags?.includes(buffTargetTag)) return false;
        return true;
      }).length;
      const extraStacks = matchCount * stacksPerItem;
      if (extraStacks <= 0) return;
      const statusTypeSet = statusTypes?.length ? new Set(statusTypes) : void 0;
      stats.applyEnemyStatus = stats.applyEnemyStatus.map((status) => {
        if (statusTypeSet && !statusTypeSet.has(status.type)) return status;
        return { ...status, stacks: status.stacks + extraStacks };
      });
    });
  });
  validItems.forEach((item) => {
    const def = ItemDatabase[item.id];
    if (!def.selfBuffsFromAdjacent) return;
    if (noBuffItemUids.has(item.uid)) return;
    const itemBuffedStats = buffedStats.get(item.uid);
    if (!itemBuffedStats) return;
    const selfBuff = def.selfBuffsFromAdjacent;
    const selfBuffTriggerTypes = resolveSelfBuffFromAdjacentTriggerTypes(selfBuff.triggerTypes);
    const targetCache = getResolvedBuffTargetCache(item);
    targetCache.all.forEach((target) => {
      const isTypeMatch = !selfBuff.targetType || target.def.type === selfBuff.targetType;
      const isTagMatch = !selfBuff.targetTag || target.def.tags?.includes(selfBuff.targetTag);
      if (isTypeMatch && isTagMatch) {
        selfBuffTriggerTypes.forEach((triggerType) => {
          const stats = itemBuffedStats[triggerType];
          if (stats) {
            if (selfBuff.addCritRate) {
              stats.critRate = (stats.critRate || 0) + selfBuff.addCritRate;
              stats.buffsReceived.push(t("buffs.addCritRate", { source: itemT(target.def.id, "name"), value: selfBuff.addCritRate }));
            }
            if (selfBuff.addCritDamage) {
              stats.critDamage = (stats.critDamage || 100) + selfBuff.addCritDamage;
              stats.buffsReceived.push(t("buffs.addCritDamage", { source: itemT(target.def.id, "name"), value: selfBuff.addCritDamage }));
            }
            if (selfBuff.addDamage) {
              stats.damage = (stats.damage || 0) + selfBuff.addDamage;
              stats.buffsReceived.push(t("buffs.addDamage", { source: itemT(target.def.id, "name"), value: selfBuff.addDamage }));
            }
            if (selfBuff.addDamageByEnemyCurrentHpPercentOnHit) {
              stats.damageByEnemyCurrentHpPercentOnHit = (stats.damageByEnemyCurrentHpPercentOnHit || 0) + selfBuff.addDamageByEnemyCurrentHpPercentOnHit;
              const targetLabel = selfBuff.targetType ? t(`itemTypes.${selfBuff.targetType}`) : selfBuff.targetTag ? `$[${tagT(selfBuff.targetTag)}]` : t("itemTypes.special");
              stats.buffsReceived.push(
                t("buffs.selfAddDamageByEnemyCurrentHpPercentOnHit", {
                  source: itemT(def.id, "name"),
                  target: targetLabel,
                  value: selfBuff.addDamageByEnemyCurrentHpPercentOnHit,
                }),
              );
            }
            if (selfBuff.reduceDamage) {
              stats.damage = Math.max(0, (stats.damage || 0) - selfBuff.reduceDamage);
              stats.buffsReceived.push(t("buffs.reduceDamage", { source: itemT(target.def.id, "name"), value: selfBuff.reduceDamage }));
            }
          }
        });
      }
    });
    if (selfBuff.addDamageFromStarWeapons) {
      const starTargets = targetCache.byType.get("star") || EMPTY_RESOLVED_BUFF_TARGETS;
      let starWeaponDamageSum = 0;
      for (const target of starTargets) {
        if (target.def.type !== "weapon") continue;
        if (selfBuff.targetType && target.def.type !== selfBuff.targetType) continue;
        if (selfBuff.targetTag && !target.def.tags?.includes(selfBuff.targetTag)) continue;
        starWeaponDamageSum += getDeclaredItemDamage(target.def);
      }
      if (starWeaponDamageSum > 0) {
        selfBuffTriggerTypes.forEach((triggerType) => {
          const stats = itemBuffedStats[triggerType];
          if (!stats) return;
          stats.damage = (stats.damage || 0) + starWeaponDamageSum;
          stats.buffsReceived.push(
            t("buffs.addDamageFromStarWeapons", {
              source: itemT(def.id, "name"),
              value: starWeaponDamageSum,
            }),
          );
        });
      }
    }
  });
  return buffedStats;
}
function getEdgeNormal(side) {
  switch (side) {
    case 0:
      return { x: 0, y: -1 };
    case 1:
      return { x: 1, y: 0 };
    case 2:
      return { x: 0, y: 1 };
    case 3:
      return { x: -1, y: 0 };
    default:
      return { x: 0, y: 0 };
  }
}
function toCssLength(value) {
  return typeof value === "number" ? `${value}px` : value;
}
function composeTransforms(...parts) {
  const transforms = parts.map((part) => (typeof part === "string" ? part.trim() : "")).filter(Boolean);
  return transforms.length > 0 ? transforms.join(" ") : void 0;
}
function getTranslateStyle(x, y, options = {}) {
  const { width, height, transform, ...rest } = options;
  const style = {
    ...rest,
    transform: composeTransforms(`translate3d(${x}px, ${y}px, 0)`, transform),
  };
  if (width !== void 0) style.width = toCssLength(width);
  if (height !== void 0) style.height = toCssLength(height);
  return style;
}
function getCellTranslateStyle(x, y, tileSize, options = {}) {
  return getTranslateStyle(x * tileSize, y * tileSize, {
    width: tileSize,
    height: tileSize,
    ...options,
  });
}
function getCellCenterTranslateStyle(x, y, tileSize, options = {}) {
  const { transform, width = tileSize * 0.5, height = tileSize * 0.5, ...rest } = options;
  return getTranslateStyle(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2, {
    width,
    height,
    ...rest,
    transform: composeTransforms("translate(-50%, -50%)", transform),
  });
}
function getGridBounds(cells) {
  if (cells.length === 0) return null;
  const xs = cells.map((cell) => cell.x);
  const ys = cells.map((cell) => cell.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}
function getBoundsTranslateStyle(cells, tileSize, options = {}) {
  const bounds = getGridBounds(cells);
  if (!bounds) return {};
  return getTranslateStyle(bounds.minX * tileSize, bounds.minY * tileSize, {
    width: bounds.width * tileSize,
    height: bounds.height * tileSize,
    ...options,
  });
}
function getRotatedBoundsImageStyle(cells, tileSize, rotation) {
  const bounds = getGridBounds(cells);
  if (!bounds) return {};
  const width = bounds.width * tileSize;
  const height = bounds.height * tileSize;
  const normalizedRotation = ((rotation % 4) + 4) % 4;
  let transform;
  if (normalizedRotation === 2) {
    transform = "rotate(180deg)";
  } else if (normalizedRotation === 1 || normalizedRotation === 3) {
    transform = `rotate(${normalizedRotation * 90}deg) scale(${height / width}, ${width / height})`;
  }
  return getTranslateStyle(bounds.minX * tileSize, bounds.minY * tileSize, {
    width,
    height,
    transform,
    transformOrigin: "center center",
  });
}
function scaleTrackOffset(trackOffset, fromTileSize, toTileSize) {
  return Math.round((trackOffset * toTileSize) / Math.max(fromTileSize, 1));
}
function getTrackAnchorPoint(edge) {
  let x = edge.x;
  let y = edge.y;
  if (edge.side === 1) x += 1;
  if (edge.side === 2) {
    x += 1;
    y += 1;
  }
  if (edge.side === 3) y += 1;
  return { x, y };
}
function getTrackOffsetPixelPoint(point, tileSize, trackOffset) {
  const normal = getEdgeNormal(point.side);
  return {
    x: point.x * tileSize + normal.x * trackOffset,
    y: point.y * tileSize + normal.y * trackOffset,
  };
}
function getTrackOffsetTranslateStyle(point, tileSize, trackOffset, options = {}) {
  const pixelPoint = getTrackOffsetPixelPoint(point, tileSize, trackOffset);
  return getTranslateStyle(pixelPoint.x, pixelPoint.y, options);
}
function getTrackPolylinePoints(edges, tileSize, trackOffset) {
  if (!edges || edges.length === 0) return "";
  const len = edges.length;
  const points = edges.map((edge, i) => {
    const anchor = getTrackAnchorPoint(edge);
    const prevEdge = edges[(i - 1 + len) % len];
    const prevNormal = getEdgeNormal(prevEdge.side);
    const curNormal = getEdgeNormal(edge.side);
    const dx = prevNormal.x + curNormal.x;
    const dy = prevNormal.y + curNormal.y;
    const ox = dx !== 0 ? Math.sign(dx) * trackOffset : 0;
    const oy = dy !== 0 ? Math.sign(dy) * trackOffset : 0;
    return `${anchor.x * tileSize + ox},${anchor.y * tileSize + oy}`;
  });
  if (points.length > 0) points.push(points[0]);
  return points.join(" ");
}
const RANDOM_EVENT_BLOCKED_FLOORS = /* @__PURE__ */ new Set([10, 20]);
const useGameFlowStore = defineStore("gameFlow", () => {
  const seed = ref("");
  let seededRng = null;
  const events = ref([]);
  const currentFloor = ref(1);
  const currentStageIndex = ref(0);
  const disableRestPhase = ref(false);
  const npcRewardItems = ref([]);
  const trainingModeActive = ref(false);
  const trainingModeEnemyAffixes = ref([]);
  const trainingModeEnemyStats = ref(cloneTrainingModeEnemyStats(DEFAULT_TRAINING_MODE_ENEMY_STATS));
  const isEventBattle = ref(false);
  const eventBattleFixedRewards = ref([]);
  const eventRewardItem = ref(null);
  const altarSacrificeCount = ref(0);
  const arenaWave = ref(0);
  const eventBattleNoComplete = ref(false);
  const eventBattleReturnRewards = ref(null);
  const combatTestResult = ref(null);
  const lastBattleTime = ref(0);
  const gameState = ref("shop");
  const gameOverType = ref(null);
  const battleState = shallowRef(null);
  const trackPath = ref([]);
  const trackPaths = ref([]);
  const ballTrackIndex = ref(0);
  const ballEdgeIndex = ref(0);
  const showTrack = ref(false);
  const activeTriggers = ref([]);
  const activeTriggerUids = reactive(/* @__PURE__ */ new Set());
  const ACTIVE_TRIGGER_TTL_MS = 150;
  function syncActiveTriggerUids(list) {
    const nextUids = new Set(list.map((trigger) => trigger.uid));
    for (const uid of [...activeTriggerUids]) {
      if (!nextUids.has(uid)) activeTriggerUids.delete(uid);
    }
    for (const uid of nextUids) {
      if (!activeTriggerUids.has(uid)) activeTriggerUids.add(uid);
    }
  }
  function replaceActiveTriggers(next) {
    activeTriggers.value = next;
    syncActiveTriggerUids(next);
  }
  function pushActiveTrigger(uid, time = Date.now(), expiresAt) {
    activeTriggers.value.push({
      uid,
      time,
      expiresAt: expiresAt ?? time + ACTIVE_TRIGGER_TTL_MS,
    });
    activeTriggerUids.add(uid);
  }
  function clearActiveTriggers() {
    if (activeTriggers.value.length === 0 && activeTriggerUids.size === 0) return;
    activeTriggers.value = [];
    activeTriggerUids.clear();
  }
  function cleanupExpiredActiveTriggers() {
    const now = Date.now();
    const prev = activeTriggers.value;
    const next = prev.filter((t2) => now < (t2.expiresAt ?? t2.time + ACTIVE_TRIGGER_TTL_MS));
    if (next.length === prev.length) return;
    replaceActiveTriggers(next);
  }
  setInterval(cleanupExpiredActiveTriggers, 200);
  const floatingTexts = ref([]);
  const counterValues = ref(/* @__PURE__ */ new Map());
  const imageCounterValues = ref(/* @__PURE__ */ new Map());
  const playerGold = ref(0);
  const effectiveMinBallLoopSeconds = ref(MIN_BALL_LOOP_TIME_SECONDS);
  const shopBallSpeedBonusMultiplier = ref(1);
  const playerStatuses = ref([]);
  const currentCharacterConfig = ref(null);
  const getEventByFloor = computed(() => {
    return (floor) => {
      if (RANDOM_EVENT_BLOCKED_FLOORS.has(floor) || floor === getTotalFloors()) return void 0;
      return events.value.find((e) => e.floor === floor);
    };
  });
  const hasEventOnCurrentFloor = computed(() => {
    if (RANDOM_EVENT_BLOCKED_FLOORS.has(currentFloor.value) || currentFloor.value === getTotalFloors()) return false;
    return events.value.some((e) => e.floor === currentFloor.value);
  });
  const currentFloorEvent = computed(() => {
    if (RANDOM_EVENT_BLOCKED_FLOORS.has(currentFloor.value) || currentFloor.value === getTotalFloors()) return void 0;
    return events.value.find((e) => e.floor === currentFloor.value);
  });
  const currentFloorStages = computed(() => {
    if (trainingModeActive.value) {
      return TRAINING_MODE_FLOOR_STAGES;
    }
    if (currentCharacterConfig.value?.id === "tutorial") {
      return TUTORIAL_FLOOR_STAGES;
    }
    const config = getFloorConfig(currentFloor.value);
    const baseStages = config?.stages || [];
    const getEventFn = getEventByFloor.value;
    const floorEvent = RANDOM_EVENT_BLOCKED_FLOORS.has(currentFloor.value) || currentFloor.value === getTotalFloors() ? void 0 : getEventFn(currentFloor.value);
    if (floorEvent) {
      const eventConfig = getEventConfig(floorEvent.eventId);
      if (eventConfig) {
        const resolvedEnemies = typeof eventConfig.enemies === "function" ? eventConfig.enemies(currentFloor.value) : eventConfig.enemies;
        const eventStage = {
          type: "event",
          eventId: floorEvent.eventId,
          optional: eventConfig.optional || false,
          enemies: resolvedEnemies,
          fixedRewards: eventConfig.fixedRewards,
        };
        const battleIndex = baseStages.findIndex((s) => s.type === "battle");
        if (battleIndex >= 0) {
          return [...baseStages.slice(0, battleIndex + 1), eventStage, ...baseStages.slice(battleIndex + 1)];
        }
        return [...baseStages, eventStage];
      }
    }
    return baseStages;
  });
  const isCurrentEventOptional = computed(() => {
    const stage = currentFloorStages.value[currentStageIndex.value];
    return stage?.type === "event" && !!stage.optional;
  });
  const currentEventId = computed(() => {
    const stage = currentFloorStages.value[currentStageIndex.value];
    if (stage?.type === "event") return stage.eventId;
    return null;
  });
  const displayStatuses = computed(() => {
    if (gameState.value === "battle" && battleState.value?.playerStatuses) {
      return battleState.value.playerStatuses;
    }
    return playerStatuses.value;
  });
  const displayBallSpeed = computed(() => {
    if (gameState.value === "battle" && battleState.value) {
      return battleState.value.ballSpeed.toFixed(1);
    }
    const baseSpeed = currentCharacterConfig.value?.initialBallSpeed ?? 5;
    const previewSpeed = baseSpeed * shopBallSpeedBonusMultiplier.value;
    const currentTrack = trackPaths.value[ballTrackIndex.value];
    if (!currentTrack || currentTrack.length === 0) {
      return previewSpeed.toFixed(1);
    }
    const minLoop = effectiveMinBallLoopSeconds.value;
    const maxAllowedSpeed = currentTrack.length / minLoop;
    return Math.min(previewSpeed, maxAllowedSpeed).toFixed(1);
  });
  const displayBallBoosted = computed(() => {
    if (gameState.value === "battle" && battleState.value) {
      return battleState.value.ballBoosted;
    }
    return false;
  });
  const displayLoopTime = computed(() => {
    if (gameState.value === "battle" && battleState.value?.lastLoopTime != null) {
      return battleState.value.lastLoopTime.toFixed(1);
    }
    return null;
  });
  function edgesToPoints(edges) {
    return getTrackPolylinePoints(edges, layout.tileSize, layout.trackOffset);
  }
  const trackPathPoints = computed(() => edgesToPoints(trackPath.value));
  const allTrackPathPoints = computed(() => trackPaths.value.map((edges) => edgesToPoints(edges)));
  const shopBallPosition = computed(() => {
    const tracks = trackPaths.value;
    const idx = ballTrackIndex.value;
    if (!tracks[idx] || tracks[idx].length === 0) return null;
    const track = tracks[idx];
    const edgeIdx = Math.min(ballEdgeIndex.value, track.length - 1);
    const edge = track[edgeIdx];
    const anchor = getTrackAnchorPoint(edge);
    return { x: anchor.x, y: anchor.y, side: edge.side };
  });
  function getItemStatus(uid) {
    if (gameState.value === "battle" && battleState.value?.itemStatuses) {
      const statuses = battleState.value.itemStatuses[uid];
      return statuses || [];
    }
    return [];
  }
  function initializeNewGame(_mode = DEFAULT_GAME_MODE, customSeed) {
    trainingModeActive.value = false;
    trainingModeEnemyAffixes.value = [];
    trainingModeEnemyStats.value = cloneTrainingModeEnemyStats(DEFAULT_TRAINING_MODE_ENEMY_STATS);
    seed.value = customSeed ?? generateGameSeed();
    seededRng = new SeededRandom(seed.value);
    setMonsterRunSeed(seed.value);
    events.value = [];
    currentFloor.value = 1;
    currentStageIndex.value = 0;
    disableRestPhase.value = false;
    gameState.value = "shop";
    gameOverType.value = null;
    battleState.value = null;
    trackPath.value = [];
    trackPaths.value = [];
    ballTrackIndex.value = 0;
    ballEdgeIndex.value = 0;
    showTrack.value = true;
    clearActiveTriggers();
    floatingTexts.value = [];
    counterValues.value = /* @__PURE__ */ new Map();
    imageCounterValues.value = /* @__PURE__ */ new Map();
    playerStatuses.value = [];
    const totalFloors = getTotalFloors();
    const gameSaveStore = useGameSaveStore();
    const bankEventUnlocked = getMetaProgressionValue(gameSaveStore.metaProgressionLevels, "bank_event_unlock") > 0;
    const specifiedEvents = createSpecifiedFloorEvents((floor) => createEventContext(floor), RANDOM_EVENT_BLOCKED_FLOORS);
    const occupiedFloors = new Set(specifiedEvents.map((event) => event.floor));
    const reservedFloors = /* @__PURE__ */ new Set([...RANDOM_EVENT_BLOCKED_FLOORS, ...occupiedFloors]);
    if (bankEventUnlocked) {
      getBankEventReservedFloors().forEach((floor) => {
        if (!occupiedFloors.has(floor)) reservedFloors.add(floor);
      });
    }
    events.value = [
      ...specifiedEvents,
      ...generateRandomEvents(new SeededRandom(`${seed.value}@run_random_events`), totalFloors, getRuntimeGameConfig().events.encounterRatio, (floor) => createEventContext(floor), reservedFloors),
    ];
    if (bankEventUnlocked) {
      const takenFloors = new Set(events.value.map((event) => event.floor));
      events.value = [...events.value, ...createFixedBankEvents().filter((event) => !takenFloors.has(event.floor))];
    }
  }
  function initializeTrainingGame() {
    trainingModeActive.value = true;
    trainingModeEnemyAffixes.value = [];
    trainingModeEnemyStats.value = cloneTrainingModeEnemyStats(DEFAULT_TRAINING_MODE_ENEMY_STATS);
    seed.value = generateGameSeed();
    seededRng = new SeededRandom(seed.value);
    setMonsterRunSeed(seed.value);
    events.value = [];
    currentFloor.value = 1;
    currentStageIndex.value = 0;
    disableRestPhase.value = false;
    gameState.value = "event";
    gameOverType.value = null;
    battleState.value = null;
    trackPath.value = [];
    trackPaths.value = [];
    ballTrackIndex.value = 0;
    ballEdgeIndex.value = 0;
    showTrack.value = true;
    clearActiveTriggers();
    floatingTexts.value = [];
    counterValues.value = /* @__PURE__ */ new Map();
    imageCounterValues.value = /* @__PURE__ */ new Map();
    playerStatuses.value = [];
    npcRewardItems.value = [];
    isEventBattle.value = false;
    eventBattleFixedRewards.value = [];
    eventBattleNoComplete.value = false;
    eventBattleReturnRewards.value = null;
    eventRewardItem.value = null;
    altarSacrificeCount.value = 0;
    arenaWave.value = 0;
    combatTestResult.value = null;
    lastBattleTime.value = 0;
  }
  function getRng() {
    if (!seededRng) {
      throw new Error("[GameFlow] RNG not initialized. Call initializeNewGame first.");
    }
    return seededRng;
  }
  function createContextRng(context) {
    if (!seed.value) {
      throw new Error("[GameFlow] Seed not initialized. Call initializeNewGame first.");
    }
    return new SeededRandom(`${seed.value}@${context}`);
  }
  function createEventContext(floor) {
    const characterId = currentCharacterConfig.value?.id && currentCharacterConfig.value.id !== "tutorial" ? currentCharacterConfig.value.id : void 0;
    return {
      floor,
      totalFloors: getTotalFloors(),
      characterId,
      characterSkinId: currentCharacterConfig.value?.skinId,
      hasRelic: () => false,
      getRelicCount: () => 0,
      playerHp: 0,
      playerMaxHp: 0,
      gold: 0,
    };
  }
  function advanceToNextFloor() {
    currentFloor.value++;
    currentStageIndex.value = 0;
  }
  function advanceToNextStage() {
    currentStageIndex.value++;
  }
  function setFloorAndStage(floor, stageIndex) {
    currentFloor.value = floor;
    currentStageIndex.value = stageIndex;
  }
  function restoreFromSave(data) {
    trainingModeActive.value = false;
    trainingModeEnemyAffixes.value = [];
    trainingModeEnemyStats.value = cloneTrainingModeEnemyStats(DEFAULT_TRAINING_MODE_ENEMY_STATS);
    const restoredSeed = typeof data.seed === "string" && data.seed ? data.seed : seed.value || generateGameSeed();
    seed.value = restoredSeed;
    seededRng = new SeededRandom(restoredSeed);
    setMonsterRunSeed(restoredSeed);
    events.value = data.events.filter((event) => !RANDOM_EVENT_BLOCKED_FLOORS.has(event.floor) && event.floor !== getTotalFloors());
    currentFloor.value = data.currentFloor;
    currentStageIndex.value = data.currentStageIndex;
    altarSacrificeCount.value = data.altarSacrificeCount;
    counterValues.value = new Map(Object.entries(data.counterValues));
    imageCounterValues.value = /* @__PURE__ */ new Map();
    playerStatuses.value = data.playerStatuses;
    npcRewardItems.value = [];
    isEventBattle.value = false;
    eventBattleFixedRewards.value = [];
    eventBattleNoComplete.value = false;
    eventBattleReturnRewards.value = null;
    eventRewardItem.value = null;
    arenaWave.value = 0;
    combatTestResult.value = null;
    lastBattleTime.value = 0;
    gameState.value = "shop";
    gameOverType.value = null;
    battleState.value = null;
    trackPath.value = [];
    trackPaths.value = [];
    ballTrackIndex.value = 0;
    ballEdgeIndex.value = 0;
    showTrack.value = true;
    clearActiveTriggers();
    floatingTexts.value = [];
    effectiveMinBallLoopSeconds.value = MIN_BALL_LOOP_TIME_SECONDS;
    shopBallSpeedBonusMultiplier.value = 1;
  }
  function syncMinBallLoopFromRelics(relics) {
    effectiveMinBallLoopSeconds.value = getMinBallLoopTimeSecondsForRelics(relics);
  }
  function syncShopBallSpeedBonusMultiplier(multiplier) {
    shopBallSpeedBonusMultiplier.value = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;
  }
  function reset() {
    seed.value = "";
    seededRng = null;
    clearMonsterRunSeed();
    trainingModeActive.value = false;
    trainingModeEnemyAffixes.value = [];
    trainingModeEnemyStats.value = cloneTrainingModeEnemyStats(DEFAULT_TRAINING_MODE_ENEMY_STATS);
    events.value = [];
    currentFloor.value = 1;
    currentStageIndex.value = 0;
    npcRewardItems.value = [];
    isEventBattle.value = false;
    eventBattleFixedRewards.value = [];
    eventBattleNoComplete.value = false;
    eventBattleReturnRewards.value = null;
    eventRewardItem.value = null;
    altarSacrificeCount.value = 0;
    arenaWave.value = 0;
    combatTestResult.value = null;
    lastBattleTime.value = 0;
    gameState.value = "shop";
    gameOverType.value = null;
    battleState.value = null;
    trackPath.value = [];
    trackPaths.value = [];
    ballTrackIndex.value = 0;
    ballEdgeIndex.value = 0;
    showTrack.value = true;
    clearActiveTriggers();
    floatingTexts.value = [];
    counterValues.value = /* @__PURE__ */ new Map();
    imageCounterValues.value = /* @__PURE__ */ new Map();
    playerStatuses.value = [];
    currentCharacterConfig.value = null;
    effectiveMinBallLoopSeconds.value = MIN_BALL_LOOP_TIME_SECONDS;
    shopBallSpeedBonusMultiplier.value = 1;
  }
  function captureSandboxSnapshot() {
    return {
      seed: seed.value,
      events: events.value.map((event) => ({ ...event })),
      currentFloor: currentFloor.value,
      currentStageIndex: currentStageIndex.value,
      disableRestPhase: disableRestPhase.value,
      trainingModeActive: trainingModeActive.value,
      trainingModeEnemyAffixes: trainingModeEnemyAffixes.value.map((affix) => ({ ...affix })),
      trainingModeEnemyStats: cloneTrainingModeEnemyStats(trainingModeEnemyStats.value),
      gameState: gameState.value,
      gameOverType: gameOverType.value,
      altarSacrificeCount: altarSacrificeCount.value,
      playerStatuses: playerStatuses.value.map((status) => ({ ...status })),
      playerGold: playerGold.value,
      ballTrackIndex: ballTrackIndex.value,
      ballEdgeIndex: ballEdgeIndex.value,
      showTrack: showTrack.value,
    };
  }
  function restoreSandboxSnapshot(snapshot) {
    seed.value = snapshot.seed;
    if (snapshot.seed) {
      seededRng = new SeededRandom(snapshot.seed);
      setMonsterRunSeed(snapshot.seed);
    } else {
      seededRng = null;
      clearMonsterRunSeed();
    }
    events.value = snapshot.events.map((event) => ({ ...event }));
    currentFloor.value = snapshot.currentFloor;
    currentStageIndex.value = snapshot.currentStageIndex;
    disableRestPhase.value = snapshot.disableRestPhase;
    trainingModeActive.value = snapshot.trainingModeActive;
    trainingModeEnemyAffixes.value = snapshot.trainingModeEnemyAffixes.map((affix) => ({ ...affix }));
    trainingModeEnemyStats.value = cloneTrainingModeEnemyStats(snapshot.trainingModeEnemyStats);
    gameState.value = snapshot.gameState;
    gameOverType.value = snapshot.gameOverType;
    battleState.value = null;
    trackPath.value = [];
    trackPaths.value = [];
    ballTrackIndex.value = snapshot.ballTrackIndex;
    ballEdgeIndex.value = snapshot.ballEdgeIndex;
    showTrack.value = snapshot.showTrack;
    clearActiveTriggers();
    floatingTexts.value = [];
    counterValues.value = /* @__PURE__ */ new Map();
    imageCounterValues.value = /* @__PURE__ */ new Map();
    playerStatuses.value = snapshot.playerStatuses.map((status) => ({ ...status }));
    playerGold.value = snapshot.playerGold;
    currentCharacterConfig.value = null;
    npcRewardItems.value = [];
    isEventBattle.value = false;
    eventBattleFixedRewards.value = [];
    eventBattleNoComplete.value = false;
    eventBattleReturnRewards.value = null;
    eventRewardItem.value = null;
    altarSacrificeCount.value = snapshot.altarSacrificeCount;
    arenaWave.value = 0;
    combatTestResult.value = null;
    lastBattleTime.value = 0;
  }
  function debugSetEvent(eventId, floor) {
    events.value = events.value.filter((e) => e.floor !== floor);
    events.value.push({ eventId, floor });
  }
  return {
    // 状态
    seed,
    events,
    currentFloor,
    currentStageIndex,
    disableRestPhase,
    trainingModeActive,
    trainingModeEnemyAffixes,
    trainingModeEnemyStats,
    npcRewardItems,
    isEventBattle,
    eventBattleFixedRewards,
    eventRewardItem,
    altarSacrificeCount,
    arenaWave,
    combatTestResult,
    lastBattleTime,
    eventBattleNoComplete,
    eventBattleReturnRewards,
    gameState,
    gameOverType,
    battleState,
    trackPath,
    trackPaths,
    ballTrackIndex,
    ballEdgeIndex,
    showTrack,
    activeTriggers,
    activeTriggerUids,
    floatingTexts,
    counterValues,
    imageCounterValues,
    playerGold,
    playerStatuses,
    currentCharacterConfig,
    effectiveMinBallLoopSeconds,
    // 计算属性
    getEventByFloor,
    hasEventOnCurrentFloor,
    currentFloorEvent,
    currentFloorStages,
    isCurrentEventOptional,
    currentEventId,
    displayStatuses,
    displayBallSpeed,
    displayBallBoosted,
    displayLoopTime,
    trackPathPoints,
    allTrackPathPoints,
    shopBallPosition,
    // 方法
    getItemStatus,
    replaceActiveTriggers,
    pushActiveTrigger,
    clearActiveTriggers,
    initializeNewGame,
    initializeTrainingGame,
    getRng,
    createContextRng,
    createEventContext,
    advanceToNextFloor,
    advanceToNextStage,
    setFloorAndStage,
    restoreFromSave,
    reset,
    captureSandboxSnapshot,
    restoreSandboxSnapshot,
    debugSetEvent,
    syncMinBallLoopFromRelics,
    syncShopBallSpeedBonusMultiplier,
  };
});
const GRID_CELL_BG = {
  danger: "rgba(127, 29, 29, 0.42)",
  locked: "rgba(2, 6, 23, 0.64)",
  lockedHover: "rgba(6, 78, 59, 0.28)",
  highlight: "rgba(52, 211, 153, 0.18)",
  grid: "rgba(15, 23, 42, 0.55)",
  temporary: "rgba(30, 41, 59, 0.26)",
};
const GRID_CELL_BORDER = {
  danger: "rgba(248, 113, 113, 0.86)",
  locked: "rgba(51, 65, 85, 0.78)",
  lockedHover: "rgba(74, 222, 128, 0.78)",
  highlight: "rgba(52, 211, 153, 0.5)",
  grid: "rgba(71, 85, 105, 0.42)",
  temporary: "rgba(148, 163, 184, 0.34)",
};
const GRID_DANGER_GLOW = "shadow-[0_0_0.65rem_rgba(239,68,68,0.34)]";
const GRID_GHOST_VARIANT = {
  swap: "border-amber-400 bg-amber-400/20",
  valid: "border-emerald-400 bg-emerald-400/20",
  invalid: "border-red-400 bg-red-400/20",
  danger: "border-red-400 bg-red-400/20",
};
const GRID_SELECTION_BOX = "absolute z-[4] pointer-events-none rounded-md border-2 border-sky-300/90 bg-sky-300/10 shadow-[0_0_18px_rgba(56,189,248,0.3)]";
const GRID_LOCKED_RADIAL = "absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(74,222,128,0.1),transparent_68%)]";
const GRID_LOCKED_PRICE = "absolute inset-x-0 left-1/2 top-1/2 -translate-x-1/2 -translate-y-[50%] text-center text-lg leading-none text-emerald-300 drop-shadow-[0_0_8px_rgba(74,222,128,0.45)]";
const ITEM_BORDER_SELECTED = "rgb(251, 191, 36)";
const ITEM_BORDER_DEFAULT = "rgb(51, 65, 85)";
const _hoisted_1$a = {
  key: 0,
  class: "absolute inset-0 flex items-center justify-center pointer-events-none",
};
const _sfc_main$b = /* @__PURE__ */ defineComponent({
  ...{
    inheritAttrs: false,
  },
  __name: "GridCell",
  props: {
    colorClass: { default: "" },
    extraClass: { default: "" },
    cellStyle: { default: () => ({}) },
    icon: { default: void 0 },
    iconSize: { default: 24 },
    showIcon: { type: Boolean, default: true },
    isEmpty: { type: Boolean, default: false },
    isActive: { type: Boolean, default: false },
    customBg: { default: void 0 },
    customBorder: { default: void 0 },
  },
  setup(__props) {
    const props = __props;
    const positionStyle = computed(() => {
      const base = { ...props.cellStyle };
      const style = {};
      for (const key of ["transform", "width", "height", "left", "top", "right", "bottom", "willChange"]) {
        if (key in base) {
          style[key] = base[key];
          delete base[key];
        }
      }
      return style;
    });
    const visualStyle = computed(() => {
      const base = { ...props.cellStyle };
      for (const key of ["transform", "width", "height", "left", "top", "right", "bottom", "willChange"]) {
        delete base[key];
      }
      if (props.customBg) {
        base.backgroundColor = props.customBg;
      }
      if (props.customBorder) {
        base.borderColor = props.customBorder;
        base.borderWidth = "2px";
      }
      return base;
    });
    const computedClass = computed(() => {
      const classes = [];
      if (props.isEmpty) {
        if (props.customBorder) {
          classes.push("border hover:brightness-125 scale-90");
        } else if (props.isActive) {
          classes.push("border border-slate-400/50 hover:bg-slate-600/30 scale-90");
        } else {
          classes.push("border border-slate-400/25 hover:bg-slate-600/30 scale-90");
        }
      }
      if (props.extraClass) {
        classes.push(props.extraClass);
      }
      return classes.join(" ");
    });
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock(
          "div",
          mergeProps(
            {
              class: "absolute",
              style: positionStyle.value,
            },
            _ctx.$attrs,
          ),
          [
            createBaseVNode(
              "div",
              {
                class: normalizeClass(["relative w-full h-full rounded-sm overflow-hidden transition-all duration-150", [__props.colorClass, computedClass.value]]),
                style: normalizeStyle(visualStyle.value),
              },
              [
                renderSlot(_ctx.$slots, "icon", {}, () => [
                  __props.showIcon && __props.icon
                    ? (openBlock(),
                      createElementBlock("div", _hoisted_1$a, [
                        (openBlock(),
                        createBlock(
                          resolveDynamicComponent(__props.icon),
                          {
                            size: __props.iconSize,
                            class: "text-slate-900/70",
                          },
                          null,
                          8,
                          ["size"],
                        )),
                      ]))
                    : createCommentVNode("", true),
                ]),
                renderSlot(_ctx.$slots, "default"),
              ],
              6,
            ),
          ],
          16,
        )
      );
    };
  },
});
const imageCache = /* @__PURE__ */ new Map();
function loadImage(url) {
  const cached = imageCache.get(url);
  if (cached) return cached;
  const promise = new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
  imageCache.set(url, promise);
  return promise;
}
const _sfc_main$a = /* @__PURE__ */ defineComponent({
  __name: "AlphaMaskCanvas",
  props: {
    imageUrl: { default: "" },
    effect: { default: "solid" },
    color: { default: "rgba(255, 255, 255, 0.6)" },
    opacity: { default: 1 },
    objectFit: { default: "fill" },
    animated: { type: Boolean, default: false },
  },
  setup(__props) {
    const props = __props;
    const canvasRef = ref(null);
    const imageRef = shallowRef(null);
    const shouldAnimate = computed(() => props.animated);
    let resizeObserver = null;
    let animationFrameId = null;
    let pendingRenderFrameId = null;
    let imageLoadToken = 0;
    function scheduleRender() {
      if (shouldAnimate.value) return;
      if (pendingRenderFrameId !== null) return;
      pendingRenderFrameId = requestAnimationFrame((time) => {
        pendingRenderFrameId = null;
        render(time);
      });
    }
    function stopAnimation() {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    }
    function syncAnimation() {
      stopAnimation();
      if (!shouldAnimate.value) {
        scheduleRender();
        return;
      }
      const loop = (time) => {
        render(time);
        animationFrameId = requestAnimationFrame(loop);
      };
      animationFrameId = requestAnimationFrame(loop);
    }
    function ensureCanvasSize(canvas, width, height) {
      const dpr = window.devicePixelRatio || 1;
      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return ctx;
    }
    function render(time = performance.now()) {
      const canvas = canvasRef.value;
      if (!canvas) return;
      const { width, height } = canvas.getBoundingClientRect();
      const ctx = ensureCanvasSize(canvas, width, height);
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0) return;
      if (props.imageUrl && !imageRef.value) return;
      ctx.save();
      ctx.globalAlpha = props.opacity;
      drawEffect(ctx, width, height, time / 1e3);
      ctx.restore();
      if (!imageRef.value) return;
      ctx.save();
      ctx.globalCompositeOperation = "destination-in";
      drawImage(ctx, imageRef.value, width, height);
      ctx.restore();
    }
    function drawImage(ctx, image, width, height) {
      if (props.objectFit === "fill") {
        ctx.drawImage(image, 0, 0, width, height);
        return;
      }
      const sourceWidth = image.naturalWidth || width;
      const sourceHeight = image.naturalHeight || height;
      const scale = Math.min(width / sourceWidth, height / sourceHeight);
      const drawWidth = sourceWidth * scale;
      const drawHeight = sourceHeight * scale;
      ctx.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    }
    function drawEffect(ctx, width, height, time) {
      switch (props.effect) {
        case "flash":
          drawSolid(ctx, width, height, props.color || "rgba(255, 255, 255, 0.6)");
          break;
        case "sealed":
          drawSealed(ctx, width, height, time);
          break;
        case "corroded":
          drawCorroded(ctx, width, height, time);
          break;
        case "cursed":
          drawCursed(ctx, width, height, time);
          break;
        case "weak":
          drawWeak(ctx, width, height, time);
          break;
        case "vulnerable":
          drawVulnerable(ctx, width, height, time);
          break;
        case "invincible":
          drawInvincible(ctx, width, height, time);
          break;
        case "berserk":
          drawBerserk(ctx, width, height, time);
          break;
        case "frost-light":
        case "frost-medium":
        case "frost-heavy":
          drawFrost(ctx, width, height, time, props.effect);
          break;
        default:
          drawSolid(ctx, width, height, props.color);
          break;
      }
    }
    function drawSolid(ctx, width, height, color) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, width, height);
    }
    function drawSealed(ctx, width, height, time) {
      const pulse = 0.75 + Math.sin(time * Math.PI) * 0.12;
      ctx.fillStyle = `rgba(0, 0, 0, ${0.45 * pulse})`;
      ctx.fillRect(0, 0, width, height);
      drawDiagonalLines(ctx, width, height, 45, 7, "rgba(239, 68, 68, 0.36)", 1.5);
      drawDiagonalLines(ctx, width, height, -45, 7, "rgba(239, 68, 68, 0.34)", 1.5);
    }
    function drawCorroded(ctx, width, height, time) {
      ctx.fillStyle = "rgba(22, 101, 52, 0.42)";
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 16; i++) {
        const x = seeded(i * 17) * width;
        const y = ((seeded(i * 23) + time * 0.03) % 1) * height;
        const radiusX = 2.5 + seeded(i * 31) * 5;
        const radiusY = 3 + seeded(i * 37) * 7;
        ctx.fillStyle = `rgba(34, 197, 94, ${0.22 + seeded(i * 41) * 0.26})`;
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function drawCursed(ctx, width, height, time) {
      const pulse = 0.55 + Math.sin(time * Math.PI) * 0.15;
      ctx.fillStyle = `rgba(88, 28, 135, ${0.26 * pulse})`;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 14; i++) {
        const x = seeded(i * 19) * width;
        const y = seeded(i * 29) * height;
        const radius = 2 + seeded(i * 10) * 4;
        ctx.fillStyle = `rgba(147, 51, 234, ${0.08 + seeded(i * 47) * 0.24})`;
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * 1.4, Math.sin(time + i), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function drawWeak(ctx, width, height, time) {
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "rgba(120, 80, 160, 0.1)");
      gradient.addColorStop(0.4, "rgba(100, 70, 140, 0.2)");
      gradient.addColorStop(1, "rgba(80, 60, 120, 0.32)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "rgba(120, 80, 160, 0.15)";
      const offset = (time * 16) % 12;
      for (let y = -12 + offset; y < height + 12; y += 12) {
        ctx.fillRect(0, y, width, 2);
      }
    }
    function drawVulnerable(ctx, width, height, time) {
      const pulse = 0.35 + (Math.sin(time * Math.PI * 1.25) + 1) * 0.22;
      const gradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * 0.7);
      gradient.addColorStop(0, `rgba(239, 68, 68, ${pulse})`);
      gradient.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = "rgba(239, 68, 68, 0.34)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const x = seeded(i * 11) * width;
        const y = seeded(i * 13) * height;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (seeded(i * 17) - 0.5) * width * 0.45, y + (seeded(i * 19) - 0.5) * height * 0.45);
        ctx.stroke();
      }
    }
    function drawInvincible(ctx, width, height, time) {
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "rgba(255, 215, 0, 0.16)");
      gradient.addColorStop(0.35, "rgba(255, 255, 200, 0.28)");
      gradient.addColorStop(0.7, "rgba(255, 215, 0, 0.12)");
      gradient.addColorStop(1, "rgba(255, 255, 200, 0.22)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      const shimmerX = ((time * 0.45) % 1) * width * 2 - width;
      const shimmer = ctx.createLinearGradient(shimmerX - width * 0.25, 0, shimmerX + width * 0.25, height);
      shimmer.addColorStop(0, "rgba(255, 255, 255, 0)");
      shimmer.addColorStop(0.5, "rgba(255, 255, 210, 0.32)");
      shimmer.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = shimmer;
      ctx.fillRect(0, 0, width, height);
    }
    function drawBerserk(ctx, width, height, time) {
      const gradient = ctx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, "rgba(255, 140, 0, 0.32)");
      gradient.addColorStop(0.5, "rgba(255, 200, 50, 0.13)");
      gradient.addColorStop(1, "rgba(255, 200, 50, 0.02)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "rgba(255, 160, 0, 0.34)";
      const offset = (time * 28) % 14;
      for (let y = height + offset; y > -14; y -= 14) {
        ctx.fillRect(0, y, width, 2);
        ctx.fillStyle = "rgba(255, 200, 50, 0.24)";
        ctx.fillRect(0, y - 5, width, 1);
        ctx.fillStyle = "rgba(255, 160, 0, 0.34)";
      }
    }
    function drawFrost(ctx, width, height, time, effect) {
      const strength = effect === "frost-heavy" ? 1 : effect === "frost-medium" ? 0.7 : 0.42;
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, `rgba(96, 165, 250, ${0.28 * strength})`);
      gradient.addColorStop(0.5, `rgba(224, 242, 254, ${0.44 * strength})`);
      gradient.addColorStop(1, `rgba(147, 197, 253, ${0.32 * strength})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      const shimmerX = ((time * 0.25) % 1) * width * 2 - width;
      const shimmer = ctx.createLinearGradient(shimmerX, 0, shimmerX + width * 0.45, height);
      shimmer.addColorStop(0, "rgba(255, 255, 255, 0)");
      shimmer.addColorStop(0.5, `rgba(255, 255, 255, ${0.22 * strength})`);
      shimmer.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = shimmer;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.42 * strength})`;
      for (let i = 0; i < 8; i++) {
        const radius = 1 + seeded(i * 31) * 2;
        ctx.beginPath();
        ctx.arc(seeded(i * 17) * width, seeded(i * 23) * height, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function drawDiagonalLines(ctx, width, height, degrees, gap, color, lineWidth) {
      const radians = (degrees * Math.PI) / 180;
      const diagonal = Math.sqrt(width * width + height * height);
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(radians);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      for (let x = -diagonal; x < diagonal; x += gap) {
        ctx.beginPath();
        ctx.moveTo(x, -diagonal);
        ctx.lineTo(x, diagonal);
        ctx.stroke();
      }
      ctx.restore();
    }
    function seeded(seed) {
      const x = Math.sin(seed + 1) * 1e4;
      return x - Math.floor(x);
    }
    watch(
      () => props.imageUrl,
      async (url) => {
        const token = ++imageLoadToken;
        imageRef.value = null;
        if (!url) {
          scheduleRender();
          return;
        }
        try {
          const image = await loadImage(url);
          if (token !== imageLoadToken) return;
          imageRef.value = image;
          scheduleRender();
        } catch {
          if (token !== imageLoadToken) return;
          scheduleRender();
        }
      },
      { immediate: true },
    );
    watch(
      () => [props.effect, props.color, props.opacity, props.objectFit],
      () => scheduleRender(),
    );
    watch(shouldAnimate, () => syncAnimation());
    onMounted(() => {
      if (canvasRef.value) {
        resizeObserver = new ResizeObserver(() => scheduleRender());
        resizeObserver.observe(canvasRef.value);
      }
      scheduleRender();
      syncAnimation();
    });
    onUnmounted(() => {
      stopAnimation();
      if (pendingRenderFrameId !== null) {
        cancelAnimationFrame(pendingRenderFrameId);
        pendingRenderFrameId = null;
      }
      resizeObserver?.disconnect();
      resizeObserver = null;
    });
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock(
          "canvas",
          {
            ref_key: "canvasRef",
            ref: canvasRef,
            class: "block h-full w-full",
            "aria-hidden": "true",
          },
          null,
          512,
        )
      );
    };
  },
});
const _hoisted_1$9 = ["width", "height"];
const _hoisted_2$9 = ["width", "height"];
const _hoisted_3$7 = ["width", "height"];
const _sfc_main$9 = /* @__PURE__ */ defineComponent({
  __name: "BuffPointIcon",
  props: {
    buffType: {},
    isValidTarget: { type: Boolean, default: false },
    size: { default: "md" },
  },
  setup(__props) {
    const props = __props;
    const iconSizeRem = computed(() => {
      if (props.size === "xs") return 1.4;
      if (props.size === "sm") return 1.6;
      return 2.2;
    });
    const shapeKind = computed(() => {
      if (props.buffType === "star") return "star";
      if (props.buffType === "diamond") return "diamond";
      return "circle";
    });
    const wrapperStyle = computed(() => {
      const effectStyle = props.isValidTarget ? getBuffActiveStyle(props.buffType) : getBuffInactiveStyle();
      return {
        width: `${iconSizeRem.value}rem`,
        height: `${iconSizeRem.value}rem`,
        filter: effectStyle.filter,
      };
    });
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock(
          "span",
          {
            class: normalizeClass([
              "inline-flex items-center justify-center leading-none select-none",
              [__props.isValidTarget ? unref(getBuffTextColor)(__props.buffType) : unref(BUFF_INACTIVE_TEXT_CLASS), __props.size === "xs" ? "opacity-70" : "opacity-80"],
            ]),
            style: normalizeStyle(wrapperStyle.value),
            "aria-hidden": "true",
          },
          [
            shapeKind.value === "star"
              ? (openBlock(),
                createElementBlock(
                  "svg",
                  {
                    key: 0,
                    width: iconSizeRem.value * 1.1 + "rem",
                    height: iconSizeRem.value * 1.1 + "rem",
                    viewBox: "0 0 24 24",
                    class: "buff-point-svg",
                  },
                  [
                    ...(_cache[0] ||
                      (_cache[0] = [
                        createBaseVNode(
                          "polygon",
                          {
                            points: "12,1.8 14.9,8.2 22,8.9 16.7,13.5 18.2,20.4 12,16.7 5.8,20.4 7.3,13.5 2,8.9 9.1,8.2",
                            class: "buff-outline",
                          },
                          null,
                          -1,
                        ),
                        createBaseVNode(
                          "polygon",
                          {
                            points: "12,4.9 14,9.2 18.7,9.7 15.1,12.8 16.1,17.4 12,14.9 7.9,17.4 8.9,12.8 5.3,9.7 10,9.2",
                            class: "buff-fill",
                          },
                          null,
                          -1,
                        ),
                        createBaseVNode(
                          "polygon",
                          {
                            points: "12,7.6 13.1,10 15.6,10.2 13.7,11.9 14.2,14.2 12,12.9 9.8,14.2 10.3,11.9 8.4,10.2 10.9,10",
                            class: "buff-highlight",
                          },
                          null,
                          -1,
                        ),
                      ])),
                  ],
                  8,
                  _hoisted_1$9,
                ))
              : shapeKind.value === "diamond"
                ? (openBlock(),
                  createElementBlock(
                    "svg",
                    {
                      key: 1,
                      width: iconSizeRem.value + "rem",
                      height: iconSizeRem.value + "rem",
                      viewBox: "0 0 24 24",
                      class: "buff-point-svg",
                    },
                    [
                      ...(_cache[1] ||
                        (_cache[1] = [
                          createBaseVNode(
                            "path",
                            {
                              d: "M12 1.8 L22.2 12 L12 22.2 L1.8 12 Z",
                              class: "buff-outline",
                            },
                            null,
                            -1,
                          ),
                          createBaseVNode(
                            "path",
                            {
                              d: "M12 4.6 L19.4 12 L12 19.4 L4.6 12 Z",
                              class: "buff-fill",
                            },
                            null,
                            -1,
                          ),
                          createBaseVNode(
                            "path",
                            {
                              d: "M12 7.1 L16.9 12 L12 16.9 L7.1 12 Z",
                              class: "buff-highlight",
                            },
                            null,
                            -1,
                          ),
                        ])),
                    ],
                    8,
                    _hoisted_2$9,
                  ))
                : (openBlock(),
                  createElementBlock(
                    "svg",
                    {
                      key: 2,
                      width: iconSizeRem.value + "rem",
                      height: iconSizeRem.value + "rem",
                      viewBox: "0 0 24 24",
                      class: "buff-point-svg",
                    },
                    [
                      ...(_cache[2] ||
                        (_cache[2] = [
                          createBaseVNode(
                            "circle",
                            {
                              cx: "12",
                              cy: "12",
                              r: "10.2",
                              class: "buff-outline",
                            },
                            null,
                            -1,
                          ),
                          createBaseVNode(
                            "circle",
                            {
                              cx: "12",
                              cy: "12",
                              r: "7.3",
                              class: "buff-fill",
                            },
                            null,
                            -1,
                          ),
                          createBaseVNode(
                            "circle",
                            {
                              cx: "12",
                              cy: "12",
                              r: "4.2",
                              class: "buff-highlight",
                            },
                            null,
                            -1,
                          ),
                        ])),
                    ],
                    8,
                    _hoisted_3$7,
                  )),
          ],
          6,
        )
      );
    };
  },
});
const BuffPointIcon = /* @__PURE__ */ _export_sfc(_sfc_main$9, [["__scopeId", "data-v-8959bd05"]]);
const SPRITE_OUTLINE_COLOR = "rgba(251, 191, 36, 0.6)";
const ITEM_OUTLINE_COLOR = "rgba(255, 255, 255, 0.88)";
const ITEM_OUTLINE_OFFSETS = [
  { x: "1px", y: "0px" },
  { x: "-1px", y: "0px" },
  { x: "0px", y: "1px" },
  { x: "0px", y: "-1px" },
];
const SPRITE_OUTLINE_OFFSETS = [
  { x: "0.15rem", y: "0rem" },
  { x: "-0.15rem", y: "0rem" },
  { x: "0rem", y: "0.15rem" },
  { x: "0rem", y: "-0.15rem" },
  { x: "0.12rem", y: "0.12rem" },
  { x: "-0.12rem", y: "0.12rem" },
  { x: "0.12rem", y: "-0.12rem" },
  { x: "-0.12rem", y: "-0.12rem" },
];
function getSpriteOutlineStyle(baseStyle, offset) {
  return {
    ...baseStyle,
    transform: composeTransforms(`translate(${offset.x}, ${offset.y})`, baseStyle.transform),
  };
}
function getItemOutlineLayerStyle(baseStyle, offset, opacityPercent) {
  const clampedOpacity = Math.max(0, Math.min(100, opacityPercent));
  return {
    ...getSpriteOutlineStyle(baseStyle, offset),
    opacity: clampedOpacity / 100,
  };
}
const _hoisted_1$8 = ["src"];
const _hoisted_2$8 = ["src"];
const _hoisted_3$6 = {
  key: 0,
  d: "M8.3 3.8 Q9 2.2 9.7 3.8 L14.2 9.8 Q15 11 13.2 10.5 L4.8 10.5 Q3 11 3.8 9.8 Z",
  class: "trigger-rune-path",
};
const _hoisted_4$6 = {
  key: 1,
  style: { transform: "translate(-50%, -50%)" },
};
const _hoisted_5$5 = {
  key: 0,
  d: "M9 4 L14 9 L9 14 L4 9 Z",
  class: "trigger-rune-path",
};
const _hoisted_6$4 = {
  key: 0,
  class: "absolute inset-0 pointer-events-none z-20",
};
const _hoisted_7$4 = {
  key: 1,
  class: "absolute inset-0 seal-crosshatch rounded-sm",
};
const _hoisted_8$4 = {
  key: 0,
  class: "absolute inset-0 pointer-events-none z-21",
};
const _hoisted_9$4 = {
  key: 1,
  class: "absolute inset-0 corrode-overlay rounded-sm",
};
const _hoisted_10$4 = {
  key: 0,
  class: "absolute opacity-90 inset-0 pointer-events-none z-22",
};
const _hoisted_11$4 = {
  key: 1,
  class: "absolute inset-0 curse-overlay rounded-sm",
};
const _sfc_main$8 = /* @__PURE__ */ defineComponent({
  __name: "ItemDisplay",
  props: {
    cells: {},
    tileSize: { default: 32 },
    triggerPoints: { default: () => [] },
    buffPoints: { default: () => [] },
    buffSymbolClass: {},
    showTriggerFlash: { type: Boolean, default: false },
    showSpriteOutline: { type: Boolean, default: false },
    showFilterCellHighlight: { type: Boolean, default: false },
    disableItemOutline: { type: Boolean, default: false },
    spriteOutlineColor: { default: SPRITE_OUTLINE_COLOR },
    triggerAnimation: {},
    isSelected: { type: Boolean, default: false },
    selectedBorderColor: { default: ITEM_BORDER_SELECTED },
    defaultBorderColor: { default: ITEM_BORDER_DEFAULT },
    interactive: { type: Boolean, default: false },
    cellClass: { default: "" },
    image: {},
    imageSourceUrl: {},
    rotation: {},
    itemType: {},
    itemStatuses: {},
    itemId: {},
    itemUid: {},
    persistentCount: {},
    initialPersistentCount: {},
    counterDisplay: {},
    counterConfig: {},
    counterValue: {},
    imageCounterValue: {},
    counterTextClass: { default: "text-lg" },
    curses: {},
  },
  setup(__props) {
    const gameFlowStore = useGameFlowStore();
    const { itemOutlineEnabled, itemOutlineOpacity, disableItemTriggerEffects } = storeToRefs(useSettingStore());
    const effectiveShowTriggerFlash = computed(() => props.showTriggerFlash && !disableItemTriggerEffects.value);
    const props = __props;
    function formatCounterValue(counterValue, counterConfig) {
      if (counterConfig.displayMode === "current") {
        return String(counterValue);
      }
      return `${counterValue}/${counterConfig.maxCount}`;
    }
    function normalizeRotation(rotation) {
      return (((rotation ?? 0) % 4) + 4) % 4;
    }
    function resolvePrimaryCounterValue(rawValue, config) {
      if (config.mode !== "modulo_cycle") return rawValue;
      const cycle = Math.max(1, Math.trunc(config.cycle || 1));
      const moduloValue = ((rawValue % cycle) + cycle) % cycle;
      if (moduloValue === 0 && rawValue > 0 && config.showCycleOnZero !== false) {
        return cycle;
      }
      return moduloValue;
    }
    function resolveSecondaryCounterValue(rawValue, config) {
      const secondary = config.secondary;
      if (!secondary) return null;
      if (secondary.mode !== "floor_division") return null;
      const divisor = Math.max(1, Math.trunc(secondary.divisor || 1));
      const value = Math.floor(rawValue / divisor);
      if (secondary.maxCount !== void 0) {
        return Math.min(value, Math.max(0, Math.trunc(secondary.maxCount)));
      }
      return value;
    }
    const counterInfo = computed(() => {
      const persistentCount = props.persistentCount ?? props.initialPersistentCount;
      const rawDisplayCount = (props.counterValue !== void 0 ? props.counterValue : void 0) ?? persistentCount;
      if (props.counterDisplay && rawDisplayCount !== void 0) {
        if (props.cells.length === 0) return null;
        if (props.counterValue === void 0 && persistentCount === void 0 && gameFlowStore.gameState !== "battle") {
          return null;
        }
        let bottomRightCell = props.cells[0];
        for (const cell of props.cells) {
          if (cell.y > bottomRightCell.y || (cell.y === bottomRightCell.y && cell.x > bottomRightCell.x)) {
            bottomRightCell = cell;
          }
        }
        return {
          text: (props.counterDisplay.template || "{count}").replace("{count}", String(resolvePrimaryCounterValue(rawDisplayCount, props.counterDisplay))),
          color: props.counterDisplay.color || "text-red-400",
          x: (bottomRightCell.x + 1) * props.tileSize,
          y: (bottomRightCell.y + 1) * props.tileSize,
        };
      }
      if (props.counterConfig) {
        if (props.counterConfig.hideCounterDisplay) return null;
        if (props.counterConfig.type === "battle" && gameFlowStore.gameState !== "battle") return null;
        if (props.counterValue === void 0) return null;
        if (props.cells.length === 0) return null;
        let bottomRightCell = props.cells[0];
        for (const cell of props.cells) {
          if (cell.y > bottomRightCell.y || (cell.y === bottomRightCell.y && cell.x > bottomRightCell.x)) {
            bottomRightCell = cell;
          }
        }
        return {
          text: formatCounterValue(props.counterValue, props.counterConfig),
          color: props.counterValue >= props.counterConfig.maxCount ? "text-green-400" : "text-slate-400",
          x: (bottomRightCell.x + 1) * props.tileSize,
          y: (bottomRightCell.y + 1) * props.tileSize,
        };
      }
      return null;
    });
    const secondaryCounterInfo = computed(() => {
      const persistentCount = props.persistentCount ?? props.initialPersistentCount;
      const rawDisplayCount = (props.counterValue !== void 0 ? props.counterValue : void 0) ?? persistentCount;
      if (!props.counterDisplay?.secondary || rawDisplayCount === void 0) return null;
      if (props.cells.length === 0) return null;
      if (props.counterValue === void 0 && persistentCount === void 0 && gameFlowStore.gameState !== "battle") return null;
      const value = resolveSecondaryCounterValue(rawDisplayCount, props.counterDisplay);
      if (value === null) return null;
      let topLeftCell = props.cells[0];
      for (const cell of props.cells) {
        if (cell.y < topLeftCell.y || (cell.y === topLeftCell.y && cell.x < topLeftCell.x)) {
          topLeftCell = cell;
        }
      }
      return {
        text: props.counterDisplay.secondary.template.replace("{count}", String(value)),
        color: props.counterDisplay.secondary.color || "text-red-400",
        x: topLeftCell.x * props.tileSize,
        y: topLeftCell.y * props.tileSize,
      };
    });
    const effectiveImage = computed(() => {
      const itemDef = props.itemId != null ? ItemDatabase[props.itemId] : void 0;
      const fallbackImage = props.image ?? itemDef?.image;
      const imageByCounter = itemDef?.imageByCounter;
      if (imageByCounter) {
        const counterValue = props.imageCounterValue ?? (imageByCounter.counterKey ? 0 : (props.counterValue ?? props.persistentCount ?? props.initialPersistentCount ?? 0));
        const normalizedCounter = Math.trunc(counterValue);
        const modulo = imageByCounter.modulo && imageByCounter.modulo > 0 ? imageByCounter.modulo : void 0;
        const imageKey = modulo ? ((normalizedCounter % modulo) + modulo) % modulo : normalizedCounter;
        const counterImage = imageByCounter.images[imageKey];
        if (counterImage) {
          return { image: counterImage, locksRotation: true };
        }
      }
      const imageByTriggerSide = itemDef?.imageByTriggerSide;
      if (!imageByTriggerSide) {
        return { image: fallbackImage, locksRotation: false };
      }
      const triggerPoint = getItemTriggerPoints(itemDef)[0];
      if (!triggerPoint) {
        return { image: fallbackImage, locksRotation: false };
      }
      const side = (triggerPoint.side + normalizeRotation(props.rotation)) % 4;
      const directionImage = imageByTriggerSide[side];
      return { image: directionImage ?? fallbackImage, locksRotation: Boolean(directionImage) };
    });
    const imageUrl = computed(() => {
      if (props.imageSourceUrl) {
        if (props.imageSourceUrl.startsWith("built-in://") || props.imageSourceUrl.startsWith("workshop-asset://")) {
          return getItemImageUrl(props.imageSourceUrl);
        }
        return props.imageSourceUrl;
      }
      return effectiveImage.value.image ? getItemImageUrl(effectiveImage.value.image) : void 0;
    });
    const triggerAssetUrl = computed(() => {
      if (props.itemId == null) return void 0;
      const image = ItemDatabase[props.itemId]?.triggerAsset?.image;
      if (!image) return void 0;
      return getItemImageUrl(image) ?? image;
    });
    const disableTriggerFlash = computed(() => (props.itemId != null ? !!ItemDatabase[props.itemId]?.disableTriggerFlash : false));
    const showItemOutline = computed(() => itemOutlineEnabled.value && !props.disableItemOutline && !props.showSpriteOutline && !!imageUrl.value);
    const effectiveItemType = computed(() => (props.itemId != null ? ItemDatabase[props.itemId]?.type : props.itemType));
    const showRelicCellPlate = computed(() => effectiveItemType.value === "relic");
    const effectiveItemStatuses = computed(() => (props.itemUid != null ? gameFlowStore.getItemStatus(props.itemUid) : props.itemStatuses));
    const effectiveTriggerAnimation = computed(() => (props.itemId != null ? ItemDatabase[props.itemId]?.triggerAnimation : props.triggerAnimation));
    const customTriggerAnimationClass = computed(() => {
      const animationId = effectiveTriggerAnimation.value;
      if (!animationId || isBuiltInTriggerAnimation(animationId)) return "";
      return getWorkshopTriggerAnimationClass(animationId) ?? "";
    });
    const triggerAnimationStyle = computed(() => {
      if (effectiveTriggerAnimation.value !== "thrust") return {};
      const rotation = normalizeRotation(props.rotation);
      const vectors = [
        ["0", "-12%"],
        ["12%", "0"],
        ["0", "12%"],
        ["-12%", "0"],
      ];
      const [x, y] = vectors[rotation];
      return {
        "--trigger-thrust-x": x,
        "--trigger-thrust-y": y,
      };
    });
    const typeShadowColor = computed(() => getItemTypeShadowColor(effectiveItemType.value));
    const imageShadowStyle = computed(() => {
      const color = typeShadowColor.value;
      return {
        filter: `drop-shadow(0 0 1px ${color}) drop-shadow(0 0 1px ${color})`,
      };
    });
    const imageStyle = computed(() => {
      if (!imageUrl.value) return {};
      if (effectiveImage.value.locksRotation) return {};
      const rot = normalizeRotation(props.rotation);
      if (rot === 0) return {};
      if (rot === 2) {
        return {
          transform: "rotate(180deg)",
          transformOrigin: "center center",
        };
      }
      const maxX = Math.max(...props.cells.map((c) => c.x));
      const maxY = Math.max(...props.cells.map((c) => c.y));
      const w = (maxX + 1) * props.tileSize;
      const h = (maxY + 1) * props.tileSize;
      return {
        transform: `rotate(${rot * 90}deg) scale(${h / w}, ${w / h})`,
        transformOrigin: "center center",
      };
    });
    const containerStyle = computed(() => {
      if (props.cells.length === 0) return {};
      const maxX = Math.max(...props.cells.map((c) => c.x));
      const maxY = Math.max(...props.cells.map((c) => c.y));
      return {
        width: `${(maxX + 1) * props.tileSize}px`,
        height: `${(maxY + 1) * props.tileSize}px`,
      };
    });
    const cellInset = computed(() => Math.max(1, Math.round(props.tileSize * 0.08)));
    function getCellStyle(cell) {
      return getCellTranslateStyle(cell.x, cell.y, props.tileSize);
    }
    function getSpriteOutlineStyle$1(offset) {
      return getSpriteOutlineStyle(imageStyle.value, offset);
    }
    function getItemOutlineStyle(offset) {
      return getItemOutlineLayerStyle(imageStyle.value, offset, itemOutlineOpacity.value);
    }
    function getTriggerStyle(tp) {
      const half = props.tileSize / 2;
      let x = tp.x * props.tileSize + half;
      let y = tp.y * props.tileSize + half;
      if (tp.side === 0) y -= half + layout.trackOffset;
      else if (tp.side === 1) x += half + layout.trackOffset;
      else if (tp.side === 2) y += half + layout.trackOffset;
      else if (tp.side === 3) x -= half + layout.trackOffset;
      return getTranslateStyle(x, y);
    }
    function getBuffStyle(bp) {
      return getCellCenterTranslateStyle(bp.x, bp.y, props.tileSize);
    }
    function getCounterStyle(info) {
      return getTranslateStyle(info.x, info.y, {
        transform: composeTransforms("translate(-100%, -100%)"),
        textShadow:
          "-1px -1px 0 rgba(0,0,0,0.9), 1px -1px 0 rgba(0,0,0,0.9), -1px 1px 0 rgba(0,0,0,0.9), 1px 1px 0 rgba(0,0,0,0.9), 0 -2px 0 rgba(0,0,0,0.9), 0 2px 0 rgba(0,0,0,0.9), -2px 0 0 rgba(0,0,0,0.9), 2px 0 0 rgba(0,0,0,0.9)",
      });
    }
    function getSecondaryCounterStyle(info) {
      return getTranslateStyle(info.x, info.y, {
        transform: composeTransforms("translate(0, 0)"),
        textShadow:
          "-1px -1px 0 rgba(0,0,0,0.9), 1px -1px 0 rgba(0,0,0,0.9), -1px 1px 0 rgba(0,0,0,0.9), 1px 1px 0 rgba(0,0,0,0.9), 0 -1px 0 rgba(0,0,0,0.9), 0 1px 0 rgba(0,0,0,0.9), -1px 0 0 rgba(0,0,0,0.9), 1px 0 0 rgba(0,0,0,0.9)",
      });
    }
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock(
          "div",
          {
            class: "relative",
            style: normalizeStyle([containerStyle.value, { "pointer-events": "none", overflow: "visible" }]),
          },
          [
            showRelicCellPlate.value
              ? (openBlock(true),
                createElementBlock(
                  Fragment,
                  { key: 0 },
                  renderList(__props.cells, (cell, idx) => {
                    return (
                      openBlock(),
                      createElementBlock(
                        "div",
                        {
                          key: `relic-cell-plate-${idx}`,
                          class: "absolute pointer-events-none",
                          style: normalizeStyle(getCellStyle(cell)),
                        },
                        [
                          createBaseVNode(
                            "div",
                            {
                              class: "absolute rounded-[3px] border",
                              style: normalizeStyle({
                                inset: `${cellInset.value}px`,
                                backgroundColor: "rgba(127, 29, 29, 0.24)",
                                borderColor: "rgba(248, 113, 113, 0.45)",
                              }),
                            },
                            null,
                            4,
                          ),
                        ],
                        4,
                      )
                    );
                  }),
                  128,
                ))
              : createCommentVNode("", true),
            __props.showFilterCellHighlight
              ? (openBlock(true),
                createElementBlock(
                  Fragment,
                  { key: 1 },
                  renderList(__props.cells, (cell, idx) => {
                    return (
                      openBlock(),
                      createElementBlock(
                        "div",
                        {
                          key: `filter-cell-${idx}`,
                          class: "absolute pointer-events-none",
                          style: normalizeStyle(getCellStyle(cell)),
                        },
                        [
                          createBaseVNode(
                            "div",
                            {
                              class: "absolute rounded-[3px]",
                              style: normalizeStyle({
                                inset: `${cellInset.value}px`,
                                backgroundColor: "rgba(251, 191, 36, 0.22)",
                              }),
                            },
                            null,
                            4,
                          ),
                        ],
                        4,
                      )
                    );
                  }),
                  128,
                ))
              : createCommentVNode("", true),
            imageUrl.value
              ? (openBlock(),
                createElementBlock(
                  "div",
                  {
                    key: 2,
                    class: normalizeClass([
                      "absolute inset-0 z-[1] w-full h-full pointer-events-none",
                      [
                        effectiveShowTriggerFlash.value && effectiveTriggerAnimation.value === "swing" ? "trigger-swing-animation" : "",
                        effectiveShowTriggerFlash.value && effectiveTriggerAnimation.value === "spin" ? "trigger-spin-animation" : "",
                        effectiveShowTriggerFlash.value && effectiveTriggerAnimation.value === "thrust" ? "trigger-thrust-animation" : "",
                        effectiveShowTriggerFlash.value && effectiveTriggerAnimation.value === "shake" ? "trigger-shake-animation" : "",
                        effectiveShowTriggerFlash.value && effectiveTriggerAnimation.value === "vibrate" ? "trigger-vibrate-animation" : "",
                        effectiveShowTriggerFlash.value && customTriggerAnimationClass.value ? customTriggerAnimationClass.value : "",
                      ],
                    ]),
                    style: normalizeStyle(triggerAnimationStyle.value),
                  },
                  [
                    __props.showSpriteOutline
                      ? (openBlock(true),
                        createElementBlock(
                          Fragment,
                          { key: 0 },
                          renderList(unref(SPRITE_OUTLINE_OFFSETS), (offset) => {
                            return (
                              openBlock(),
                              createBlock(
                                _sfc_main$a,
                                {
                                  key: `sprite-outline-${offset.x}-${offset.y}`,
                                  "image-url": imageUrl.value,
                                  effect: "solid",
                                  color: __props.spriteOutlineColor,
                                  "object-fit": "fill",
                                  class: "absolute inset-0 z-0 pointer-events-none",
                                  style: normalizeStyle(getSpriteOutlineStyle$1(offset)),
                                },
                                null,
                                8,
                                ["image-url", "color", "style"],
                              )
                            );
                          }),
                          128,
                        ))
                      : showItemOutline.value
                        ? (openBlock(true),
                          createElementBlock(
                            Fragment,
                            { key: 1 },
                            renderList(unref(ITEM_OUTLINE_OFFSETS), (offset) => {
                              return (
                                openBlock(),
                                createBlock(
                                  _sfc_main$a,
                                  {
                                    key: `item-outline-${offset.x}-${offset.y}`,
                                    "image-url": imageUrl.value,
                                    effect: "solid",
                                    color: unref(ITEM_OUTLINE_COLOR),
                                    "object-fit": "fill",
                                    class: "absolute inset-0 z-0 pointer-events-none",
                                    style: normalizeStyle(getItemOutlineStyle(offset)),
                                  },
                                  null,
                                  8,
                                  ["image-url", "color", "style"],
                                )
                              );
                            }),
                            128,
                          ))
                        : createCommentVNode("", true),
                    withDirectives(
                      createBaseVNode(
                        "img",
                        {
                          src: imageUrl.value,
                          class: "absolute inset-0 z-[1] w-full h-full pointer-events-none",
                          style: normalizeStyle({ ...imageStyle.value, ...imageShadowStyle.value }),
                          draggable: "false",
                        },
                        null,
                        12,
                        _hoisted_1$8,
                      ),
                      [[vShow, !(triggerAssetUrl.value && effectiveShowTriggerFlash.value)]],
                    ),
                    triggerAssetUrl.value
                      ? withDirectives(
                          (openBlock(),
                          createElementBlock(
                            "img",
                            {
                              key: 2,
                              src: triggerAssetUrl.value,
                              class: "absolute inset-0 z-[9] w-full h-full pointer-events-none",
                              style: normalizeStyle(imageStyle.value),
                              draggable: "false",
                            },
                            null,
                            12,
                            _hoisted_2$8,
                          )),
                          [[vShow, effectiveShowTriggerFlash.value]],
                        )
                      : createCommentVNode("", true),
                    effectiveShowTriggerFlash.value && !disableTriggerFlash.value
                      ? (openBlock(),
                        createBlock(
                          _sfc_main$a,
                          {
                            key: 3,
                            "image-url": imageUrl.value,
                            effect: "flash",
                            "object-fit": "fill",
                            class: "absolute inset-0 z-10 pointer-events-none transition-opacity duration-100",
                            style: normalizeStyle(imageStyle.value),
                          },
                          null,
                          8,
                          ["image-url", "style"],
                        ))
                      : createCommentVNode("", true),
                  ],
                  6,
                ))
              : createCommentVNode("", true),
            (openBlock(true),
            createElementBlock(
              Fragment,
              null,
              renderList(__props.cells, (cell, idx) => {
                return (
                  openBlock(),
                  createElementBlock(
                    "div",
                    {
                      key: `cell-${idx}`,
                      class: normalizeClass(["absolute", [__props.interactive ? "pointer-events-auto" : "", __props.cellClass]]),
                      style: normalizeStyle(getCellStyle(cell)),
                    },
                    [
                      !imageUrl.value && !showRelicCellPlate.value && !__props.showFilterCellHighlight
                        ? (openBlock(),
                          createElementBlock(
                            "div",
                            {
                              key: 0,
                              class: "absolute rounded-[3px] bg-gradient-to-br from-slate-700/40 to-slate-800/60",
                              style: normalizeStyle({ inset: `${cellInset.value}px`, opacity: 0.85 }),
                            },
                            null,
                            4,
                          ))
                        : createCommentVNode("", true),
                      !imageUrl.value && !showRelicCellPlate.value && __props.showFilterCellHighlight
                        ? (openBlock(),
                          createElementBlock(
                            "div",
                            {
                              key: 1,
                              class: "absolute rounded-[3px]",
                              style: normalizeStyle({
                                inset: `${cellInset.value}px`,
                                backgroundColor: "rgba(251, 191, 36, 0.22)",
                              }),
                            },
                            null,
                            4,
                          ))
                        : createCommentVNode("", true),
                    ],
                    6,
                  )
                );
              }),
              128,
            )),
            (openBlock(true),
            createElementBlock(
              Fragment,
              null,
              renderList(__props.triggerPoints, (tp, tpIdx) => {
                return (
                  openBlock(),
                  createElementBlock(
                    "div",
                    {
                      key: `trigger-${tpIdx}`,
                      class: "absolute z-30 pointer-events-none",
                      style: normalizeStyle(getTriggerStyle(tp)),
                    },
                    [
                      tp.type === "circle"
                        ? (openBlock(),
                          createElementBlock(
                            "div",
                            {
                              key: 0,
                              style: normalizeStyle({ transform: `translate(-50%, -50%) rotate(${tp.side * 90}deg)` }),
                            },
                            [
                              (openBlock(),
                              createElementBlock(
                                "svg",
                                {
                                  width: "20",
                                  height: "16",
                                  viewBox: "0 0 20 16",
                                  overflow: "visible",
                                  class: normalizeClass(["trigger-svg", tp.isEdge ? "trigger-edge-svg" : "trigger-blocked-svg"]),
                                },
                                [
                                  _cache[0] ||
                                    (_cache[0] = createBaseVNode(
                                      "path",
                                      {
                                        d: "M7.8 2.2 Q9 0 10.2 2.2 L16.2 10.2 Q17.2 11.8 15.2 11.5 L2.8 11.5 Q0.8 11.8 1.8 10.2 Z",
                                        class: "trigger-outer-path",
                                      },
                                      null,
                                      -1,
                                    )),
                                  _cache[1] ||
                                    (_cache[1] = createBaseVNode(
                                      "path",
                                      {
                                        d: "M8.3 3.8 Q9 2.2 9.7 3.8 L14.2 9.8 Q15 11 13.2 10.5 L4.8 10.5 Q3 11 3.8 9.8 Z",
                                        class: "trigger-inner-path",
                                      },
                                      null,
                                      -1,
                                    )),
                                  tp.isEdge ? (openBlock(), createElementBlock("path", _hoisted_3$6)) : createCommentVNode("", true),
                                ],
                                2,
                              )),
                            ],
                            4,
                          ))
                        : tp.type === "diamond"
                          ? (openBlock(),
                            createElementBlock("div", _hoisted_4$6, [
                              (openBlock(),
                              createElementBlock(
                                "svg",
                                {
                                  width: "20",
                                  height: "20",
                                  viewBox: "0 0 20 20",
                                  overflow: "visible",
                                  class: normalizeClass(["trigger-svg", tp.isEdge ? "trigger-edge-svg" : "trigger-blocked-svg"]),
                                },
                                [
                                  _cache[2] ||
                                    (_cache[2] = createBaseVNode(
                                      "path",
                                      {
                                        d: "M9 2 L16 9 L9 16 L2 9 Z",
                                        class: "trigger-outer-path",
                                      },
                                      null,
                                      -1,
                                    )),
                                  _cache[3] ||
                                    (_cache[3] = createBaseVNode(
                                      "path",
                                      {
                                        d: "M9 4 L14 9 L9 14 L4 9 Z",
                                        class: "trigger-inner-path",
                                      },
                                      null,
                                      -1,
                                    )),
                                  tp.isEdge ? (openBlock(), createElementBlock("path", _hoisted_5$5)) : createCommentVNode("", true),
                                ],
                                2,
                              )),
                            ]))
                          : createCommentVNode("", true),
                    ],
                    4,
                  )
                );
              }),
              128,
            )),
            (openBlock(true),
            createElementBlock(
              Fragment,
              null,
              renderList(__props.buffPoints, (bp, bpIdx) => {
                return (
                  openBlock(),
                  createElementBlock(
                    "div",
                    {
                      key: `buff-${bpIdx}`,
                      class: "absolute z-20 flex items-center justify-center pointer-events-none",
                      style: normalizeStyle(getBuffStyle(bp)),
                    },
                    [
                      createVNode(
                        BuffPointIcon,
                        {
                          "buff-type": bp.buffType,
                          "is-valid-target": bp.isValidTarget,
                          size: __props.buffSymbolClass === "sm" ? "sm" : "md",
                        },
                        null,
                        8,
                        ["buff-type", "is-valid-target", "size"],
                      ),
                    ],
                    4,
                  )
                );
              }),
              128,
            )),
            createVNode(
              Transition,
              { name: "item-status" },
              {
                default: withCtx(() => [
                  effectiveItemStatuses.value?.includes("sealed")
                    ? (openBlock(),
                      createElementBlock("div", _hoisted_6$4, [
                        imageUrl.value
                          ? (openBlock(),
                            createBlock(
                              _sfc_main$a,
                              {
                                key: 0,
                                "image-url": imageUrl.value,
                                effect: "sealed",
                                "object-fit": "fill",
                                animated: "",
                                class: "absolute inset-0",
                                style: normalizeStyle(imageStyle.value),
                              },
                              null,
                              8,
                              ["image-url", "style"],
                            ))
                          : (openBlock(), createElementBlock("div", _hoisted_7$4)),
                      ]))
                    : createCommentVNode("", true),
                ]),
                _: 1,
              },
            ),
            createVNode(
              Transition,
              { name: "item-status" },
              {
                default: withCtx(() => [
                  effectiveItemStatuses.value?.includes("corroded")
                    ? (openBlock(),
                      createElementBlock("div", _hoisted_8$4, [
                        imageUrl.value
                          ? (openBlock(),
                            createBlock(
                              _sfc_main$a,
                              {
                                key: 0,
                                "image-url": imageUrl.value,
                                effect: "corroded",
                                "object-fit": "fill",
                                animated: "",
                                class: "absolute inset-0",
                                style: normalizeStyle(imageStyle.value),
                              },
                              null,
                              8,
                              ["image-url", "style"],
                            ))
                          : (openBlock(), createElementBlock("div", _hoisted_9$4)),
                      ]))
                    : createCommentVNode("", true),
                ]),
                _: 1,
              },
            ),
            createVNode(
              Transition,
              { name: "item-status" },
              {
                default: withCtx(() => [
                  props.curses && props.curses.length > 0
                    ? (openBlock(),
                      createElementBlock("div", _hoisted_10$4, [
                        imageUrl.value
                          ? (openBlock(),
                            createBlock(
                              _sfc_main$a,
                              {
                                key: 0,
                                "image-url": imageUrl.value,
                                effect: "cursed",
                                "object-fit": "fill",
                                animated: "",
                                class: "absolute inset-0",
                                style: normalizeStyle(imageStyle.value),
                              },
                              null,
                              8,
                              ["image-url", "style"],
                            ))
                          : (openBlock(), createElementBlock("div", _hoisted_11$4)),
                      ]))
                    : createCommentVNode("", true),
                ]),
                _: 1,
              },
            ),
            counterInfo.value
              ? (openBlock(),
                createElementBlock(
                  "div",
                  {
                    key: 3,
                    class: normalizeClass(["absolute z-40 pointer-events-none select-none font-bold leading-none", [__props.counterTextClass || "text-lg", counterInfo.value.color]]),
                    style: normalizeStyle(getCounterStyle(counterInfo.value)),
                  },
                  toDisplayString(counterInfo.value.text),
                  7,
                ))
              : createCommentVNode("", true),
            secondaryCounterInfo.value
              ? (openBlock(),
                createElementBlock(
                  "div",
                  {
                    key: 4,
                    class: normalizeClass(["absolute z-40 pointer-events-none select-none font-bold leading-none text-xs", secondaryCounterInfo.value.color]),
                    style: normalizeStyle(getSecondaryCounterStyle(secondaryCounterInfo.value)),
                  },
                  toDisplayString(secondaryCounterInfo.value.text),
                  7,
                ))
              : createCommentVNode("", true),
          ],
          4,
        )
      );
    };
  },
});
const ItemDisplay = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["__scopeId", "data-v-5fa377ff"]]);
const __vite_glob_0_12 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAFcUlEQVR4AdyZTW7kNhCFu43cKx4kQLLIIrlBcpKxT5LcIFlkkQAJ3HOrWdjueR9BCpJYpMQ/TduGqklJrFevXpXUavnu1Onvpz9/vpc9zexB84dWeGEE3KvmWBfcwKuLACL2JEDsXmOwj5p/1LlqEeQLJgam4NzWjOtQ/EezAJ7knKCHngZEIInpwJ7JKNx17CYBRJLq5pIP8Vwbh52tcRSuFbdaAE+SdrRwrWOIgGDWuelYJe6eIkwx5pNqAQRSkryWu+1b95n/qMEtvsQChSoBfJUCRslIFySr1YB7qvWtEkAZ11RJbm7L+ebOOefMx57uityLBahVehbZ7ALhJjtj5pubgrt5j1kD7BZABHnIuQqgpUpyT26tAgDMV657WGJnj20KoMR58iLxHgQDJ0tE61hYXzruFiIrgJLn7tqTWEikp5gB0xoRIntZJAXwyQ8jKvwJW/MsSSuzgmOIQCFNF1MAT2giaHq2HxzRWSlWyRtkJICSJ/EjyUH6iHh0ArkRb7JIAJ2JFunYiO2oOAvu6x1LgKoHijXwnn26TTby+l/TiES3BFg7vet9S4DHAzM+4trPphMJ8Pcvf12yHv1PHnbJKbfocosE8Pkd1QVck5gPO3QwczIF8EqZDkMpjgN/9DlFEUwBWOUd3oMIH3wupBVZUgBW4ig7a/4WhbjAXZa9p2UFUOJuE8iD7C0IQbK0+1l8PzjyGx+7BAgYAg1CAE5XEDCc/lojHDBaHYvu9DliRQIEIAlBeyEGAUNnHCUIyWIUgfjBOBYo7h6rBFijSxDEwCCDIJBDEKyKmI+BLxjgOWzFYsQoAuf90rqhiwAhtJ7rw89OnvB4wGFs+Z7HFwzMYRMjxOsxNgkAGRnvCjFem/HiwZEVOchr6LKBBS7mYvm4vK7jXHWQYgEUmEo4EopKwhDAtHvoRsy5IIhRdAOE7S4BfNIECFUmOP63ZIjBS4/FW+EtgpsCKHlUpdIE2MK7lfO7hUgKoMRdqyujt5S46C42hKCAi4PznaQAWkTVb7HVRa1oQwRyMZ1MAVT9rGomUsXB1+fXCq8qF7rZzCkSQMlT9UPa/vXl9XSgCHQCuS0UjATQ2WiRjr2XLSqsJQBPcIck/PL8cqILDgmWCGIJkFja/7Da/4II/ZGTiJ/WZywBHteLBu7fS4SB8NvQkQD6tdX8C2s7rFsxCX2UCMot+iaIBHDUTid+fvrpuxkmwecZmQJIKbrAdJg7t8yfPz9P7nff3I0WnNdkUfUhYArACYmAwzAR5gIoFoITdoQlkydYUgBOihhveXjD01sIC6+3CODx5ohCko5pWQGCB0JoDmlM064bRAHshQ0eiWPMwU7aLgHwRgRM8+brFZzr+eqeys7Xc/TdrBhVm3DPsl2JhwC7BQgOCoCqWDhUOj5+//uP0eN2D9xSIqwvFgAnWXW7KlGuybkAczGrccWpaqsSQElAGisN6hIM7Y/zf7/9M+G04MoXYYEssioBfASXjJ/vGiCp9p+I6vq3MKxjWXxwswsyJ6sFUFAqV0LWrZ1X3+JVi2th7TlWLQDgIks1XWLsZ8w9jMyrz1q1P/5MF1aKu3Au3GkSgFgbZOkSvpZcovPqJ9ofSGcluM6h8qNZAOJCVhaeGOkIjMQxRDh998cPixeTqeqDF0yY8ydRMDEwMYcb1taOXQQIwT1hSGMTQd/601ffVvUDXhhTuOF8y9hVAIsIyc9bnzV7qs+6I2yoALT9OvnS6o8WYYgAqvq9kuf/iFPbkwjJ31L14dRdACX+pKovbngEkl1uLXlxOnUVgMoLdFF17bNd/v/13+ZfkQD1tq4CqMLc+bE5z5tNHpJdBQCQ6xwL89GVJ06LfQEAAP//P9h7oAAAAAZJREFUAwAUFCuJkCJm5wAAAABJRU5ErkJggg==";
const _hoisted_1$7 = ["onMouseenter"];
const _hoisted_2$7 = ["src"];
const _hoisted_3$5 = ["onClick"];
const _hoisted_4$5 = ["src"];
const _hoisted_5$4 = {
  key: 6,
  class: "text-amber-400",
};
const STATUS_TOOLTIP_MAX_WIDTH = 360;
const STATUS_TOOLTIP_MARGIN = 12;
const _sfc_main$7 = /* @__PURE__ */ defineComponent({
  __name: "RichText",
  props: {
    text: {},
    iconSize: { default: 16 },
    nowrap: { type: Boolean },
    statusDescScope: {},
    disableStatusTooltips: { type: Boolean },
    tagColorOverrides: {},
    tagLocaleOverrides: {},
    statusOverrides: {},
  },
  emits: ["item-click"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const activeStatusTooltip = ref(null);
    const statusTooltipStyle = computed(() => {
      const tooltip = activeStatusTooltip.value;
      if (!tooltip) return {};
      return {
        left: `${tooltip.left}px`,
        top: `${tooltip.top}px`,
        transform: tooltip.placement === "top" ? "translate(-50%, -100%)" : "translate(-50%, 0)",
      };
    });
    function showStatusTooltip(event, key) {
      if (props.disableStatusTooltips) return;
      const text = getStatusDesc(key);
      if (!text) {
        activeStatusTooltip.value = null;
        return;
      }
      const target = event.currentTarget;
      const rect = target?.getBoundingClientRect();
      if (!rect) return;
      const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
      const availableWidth = Math.max(0, viewportWidth - STATUS_TOOLTIP_MARGIN * 2);
      const tooltipWidth = Math.min(STATUS_TOOLTIP_MAX_WIDTH, availableWidth);
      const halfTooltipWidth = tooltipWidth / 2;
      const centerX = rect.left + rect.width / 2;
      const left = viewportWidth > 0 ? Math.min(Math.max(centerX, STATUS_TOOLTIP_MARGIN + halfTooltipWidth), viewportWidth - STATUS_TOOLTIP_MARGIN - halfTooltipWidth) : centerX;
      const placement = rect.top < 96 ? "bottom" : "top";
      activeStatusTooltip.value = {
        text,
        left,
        top: placement === "top" ? rect.top - 8 : rect.bottom + 8,
        placement,
      };
    }
    function hideStatusTooltip() {
      activeStatusTooltip.value = null;
    }
    const statusNameToKey = {};
    for (const [key, name] of Object.entries(PLAYER_STATUS_NAMES)) {
      statusNameToKey[name] = key;
    }
    for (const [key, name] of Object.entries(ENEMY_STATUS_NAMES)) {
      if (!statusNameToKey[name]) {
        statusNameToKey[name] = key;
      }
    }
    const STATUS_SHORT_ALIASES = {
      毒: "poison",
      冻: "frost",
      弱: "weak",
      打断: "interrupt",
      封魔: "seal_skill",
      腐蚀: "corrosion",
      封锁: "trigger_block",
    };
    for (const [alias, key] of Object.entries(STATUS_SHORT_ALIASES)) {
      if (!statusNameToKey[alias]) {
        statusNameToKey[alias] = key;
      }
    }
    const STATUS_TW_ALIASES = {
      護甲: "armor",
      強力: "strength",
      狂熱: "frenzy",
      療癒: "regeneration",
      灼燒: "burn",
      霜凍: "frost",
      虛弱: "weak",
      禁療: "no_heal",
      荊棘: "thorns",
      庇護: "shelter",
      混亂: "confusion",
      靈體: "ethereal",
      疲勞: "fatigue",
      腐蝕: "corrosion",
      觸發封鎖: "trigger_block",
      凝滯: "slow",
      眩暈: "stun",
      易傷: "vulnerable",
      閃避提升: "dodge_boost",
      無敵: "invincible",
      打斷: "interrupt",
    };
    for (const [alias, key] of Object.entries(STATUS_TW_ALIASES)) {
      if (!statusNameToKey[alias]) {
        statusNameToKey[alias] = key;
      }
    }
    const STATUS_EN_ALIASES = {
      Armor: "armor",
      Strength: "strength",
      Frenzy: "frenzy",
      Regeneration: "regeneration",
      Mana: "mana",
      Vitality: "vitality",
      Poison: "poison",
      Burn: "burn",
      Frost: "frost",
      Weak: "weak",
      "Anti-Heal": "no_heal",
      Thorns: "thorns",
      Shelter: "shelter",
      Confusion: "confusion",
      Ethereal: "ethereal",
      Slow: "slow",
      Stun: "stun",
      Vulnerable: "vulnerable",
      Berserk: "berserk",
      "Dodge Boost": "dodge_boost",
      Invincible: "invincible",
      Interrupt: "interrupt",
      Corrosion: "corrosion",
      "Trigger Block": "trigger_block",
    };
    for (const [alias, key] of Object.entries(STATUS_EN_ALIASES)) {
      if (!statusNameToKey[alias]) {
        statusNameToKey[alias] = key;
      }
    }
    const STATUS_RU_ALIASES = {
      Броня: "armor",
      Сила: "strength",
      Безумие: "frenzy",
      Регенерация: "regeneration",
      Мана: "mana",
      Бодрость: "vitality",
      Яд: "poison",
      Ожог: "burn",
      Мороз: "frost",
      Слабость: "weak",
      Антилечение: "no_heal",
      Шипы: "thorns",
      Укрытие: "shelter",
      Путаница: "confusion",
      Бесплотность: "ethereal",
      Усталость: "fatigue",
      Коррозия: "corrosion",
      "Блок срабатывания": "trigger_block",
      "Проклятие смерти": "death_curse",
      Замедление: "slow",
      Оглушение: "stun",
      Уязвимость: "vulnerable",
      Берсерк: "berserk",
      "Усил. уклонения": "dodge_boost",
      Неуязвимость: "invincible",
      Прерывание: "interrupt",
    };
    for (const [alias, key] of Object.entries(STATUS_RU_ALIASES)) {
      if (!statusNameToKey[alias]) {
        statusNameToKey[alias] = key;
      }
    }
    const STATUS_JA_ALIASES = {
      装甲: "armor",
      強化: "strength",
      狂乱: "frenzy",
      治癒: "regeneration",
      マナ: "mana",
      活力: "vitality",
      毒: "poison",
      灼熱: "burn",
      霜: "frost",
      弱体: "weak",
      回復禁止: "no_heal",
      棘: "thorns",
      庇護: "shelter",
      混乱: "confusion",
      霊体: "ethereal",
      疲労: "fatigue",
      腐食: "corrosion",
      発動封鎖: "trigger_block",
      呪死: "death_curse",
      凝滞: "slow",
      眩暈: "stun",
      脆弱: "vulnerable",
      バーサーク: "berserk",
      回避上昇: "dodge_boost",
      無敵: "invincible",
      打断: "interrupt",
    };
    for (const [alias, key] of Object.entries(STATUS_JA_ALIASES)) {
      if (!statusNameToKey[alias]) {
        statusNameToKey[alias] = key;
      }
    }
    function findLocalCustomStatus(key) {
      const statuses = props.statusOverrides;
      if (!statuses?.length) return void 0;
      const id = matchCustomStatusId(key, statuses) ?? key;
      return statuses.find((status) => status.id === id);
    }
    function resolveStatusKey(displayName) {
      return statusNameToKey[displayName] || resolveWorkshopStatusIdFromDisplayName(displayName) || matchCustomStatusId(displayName, props.statusOverrides ?? []) || displayName;
    }
    function getStatusLabel(displayName) {
      const resolved = resolveStatusKey(displayName);
      const primary = props.statusDescScope === "enemy" ? "enemy" : "player";
      const secondary = primary === "enemy" ? "player" : "enemy";
      const primaryName = statusT(primary, resolved);
      if (primaryName !== resolved) return primaryName;
      const secondaryName = statusT(secondary, resolved);
      if (secondaryName !== resolved) return secondaryName;
      return displayName;
    }
    const localTagDisplayNameToId = computed(() => {
      return collectTagDisplayNameAliasesFromLocaleTrees(props.tagLocaleOverrides);
    });
    function resolveTagKey(displayName) {
      return localTagDisplayNameToId.value[displayName] || resolveTagIdFromDisplayName(displayName);
    }
    function getTagLabel(displayName) {
      const tagId = resolveTagKey(displayName);
      const localized = tagT(tagId);
      return localized !== tagId ? localized : displayName;
    }
    function resolveTagBadgeStyle(tag) {
      const tagId = resolveTagKey(tag);
      const localStyle = props.tagColorOverrides?.[tagId] || props.tagColorOverrides?.[tag];
      if (localStyle) return localStyle;
      return getTagBadgeStyle(tagId);
    }
    function resolveItemId(displayName) {
      if (ItemDatabase[displayName]) return displayName;
      for (const item of Object.values(ItemDatabase)) {
        if (itemT(item.id, "name") === displayName || item.name === displayName) {
          return item.id;
        }
      }
      return void 0;
    }
    function getItemRefIcon(itemId) {
      const def = ItemDatabase[itemId];
      if (!def?.image) return void 0;
      return getItemImageUrl(def.image);
    }
    function getItemRefLabel(token) {
      if (token.key && ItemDatabase[token.key]) return itemT(token.key, "name");
      return token.value;
    }
    function handleItemRefClick(itemId) {
      if (!itemId || !ItemDatabase[itemId]) return;
      emit("item-click", itemId);
    }
    function getStatusIcon(key) {
      const resolved = resolveStatusKey(key);
      return PLAYER_STATUS_ICONS[resolved] || ENEMY_STATUS_ICONS[resolved] || FLOATING_TEXT_ICONS[resolved] || findLocalCustomStatus(resolved)?.iconAssetUrl;
    }
    function getStatusDesc(key) {
      const resolved = resolveStatusKey(key);
      const desc = getStatusTooltipDescription(resolved, props.statusDescScope);
      if (desc) return desc;
      const local = findLocalCustomStatus(resolved);
      return local ? customStatusDescriptionT(local) : void 0;
    }
    function resolveStatusTextColor(key) {
      const resolved = resolveStatusKey(key);
      const localColor = findLocalCustomStatus(resolved)?.color;
      if (localColor) return localColor;
      return getStatusTextColor(resolved, props.statusDescScope);
    }
    const HIGHLIGHT_COLORS = {
      $: "text-amber-400",
      "#": "text-blue-400",
      "%": "text-green-400",
      "@": "text-white",
      "!": "text-red-400",
    };
    const BUFF_SYMBOL_MAP = {
      "☆": "star",
      "◇": "diamond",
      "○": "circle",
    };
    function parseRichText(input) {
      const tokens2 = [];
      let i = 0;
      while (i < input.length) {
        if (i + 1 < input.length && input[i + 1] === "[" && "$#!@".includes(input[i])) {
          const prefix = input[i];
          const closeBracket = input.indexOf("]", i + 2);
          if (closeBracket !== -1) {
            const content = input.substring(i + 2, closeBracket);
            if (prefix === "$") {
              const tagKey = resolveTagKey(content);
              tokens2.push({ type: "tag", value: getTagLabel(content), key: tagKey });
            } else if (prefix === "#") {
              tokens2.push({ type: "type_ref", value: content });
            } else if (prefix === "!") {
              const statusKey = resolveStatusKey(content);
              tokens2.push({ type: "status", value: getStatusLabel(content), key: statusKey });
            } else if (prefix === "@") {
              tokens2.push({ type: "item_ref", value: content, key: resolveItemId(content) });
            }
            i = closeBracket + 1;
            continue;
          }
        }
        if (i + 1 < input.length && input[i + 1] === "{" && "$#%@!".includes(input[i])) {
          const prefix = input[i];
          const closeBrace = input.indexOf("}", i + 2);
          if (closeBrace !== -1) {
            const content = input.substring(i + 2, closeBrace);
            tokens2.push({
              type: "highlight",
              value: content,
              color: HIGHLIGHT_COLORS[prefix] || "text-white",
            });
            i = closeBrace + 1;
            continue;
          }
        }
        if (BUFF_SYMBOL_MAP[input[i]]) {
          const buffType = BUFF_SYMBOL_MAP[input[i]];
          tokens2.push({
            type: "buff_symbol",
            value: input[i],
            color: BUFF_TEXT_COLORS[buffType],
            style: BUFF_ACTIVE_STYLES[buffType],
          });
          i++;
          continue;
        }
        let textEnd = i + 1;
        while (textEnd < input.length) {
          if (textEnd + 1 < input.length && input[textEnd + 1] === "[" && "$#!@".includes(input[textEnd])) break;
          if (textEnd + 1 < input.length && input[textEnd + 1] === "{" && "$#%@!".includes(input[textEnd])) break;
          if (BUFF_SYMBOL_MAP[input[textEnd]]) break;
          textEnd++;
        }
        const raw = input.substring(i, textEnd);
        if (raw) {
          tokens2.push({ type: "text", value: raw });
        }
        i = textEnd;
      }
      const findLabelColonIndex = (value) => {
        const fullWidthColonIndex = value.indexOf("：");
        const halfWidthColonIndex = value.indexOf(":");
        if (fullWidthColonIndex === -1) return halfWidthColonIndex;
        if (halfWidthColonIndex === -1) return fullWidthColonIndex;
        return Math.min(fullWidthColonIndex, halfWidthColonIndex);
      };
      const processed = [];
      let lineStartIdx = 0;
      for (let t2 = 0; t2 < tokens2.length; t2++) {
        const token = tokens2[t2];
        if (token.type === "text" && token.value.includes("\n")) {
          const parts = token.value.split("\n");
          for (let p = 0; p < parts.length; p++) {
            if (p > 0) {
              processed.push({ type: "text", value: "\n" });
              lineStartIdx = processed.length;
            }
            if (parts[p]) {
              const part = parts[p];
              const colonIdx = findLabelColonIndex(part);
              if (colonIdx !== -1) {
                const before = part.substring(0, colonIdx + 1);
                const after = part.substring(colonIdx + 1);
                if (before) {
                  processed.push({ type: "text", value: before, labelWrap: true });
                }
                const currentIdx = processed.length - 1;
                for (let j = lineStartIdx; j < currentIdx; j++) {
                  if (processed[j].value !== "\n") {
                    processed[j] = { ...processed[j], labelWrap: true };
                  }
                }
                if (after) {
                  processed.push({ type: "text", value: after });
                }
              } else {
                processed.push({ type: "text", value: part });
              }
            }
          }
          continue;
        }
        processed.push(token);
        if (token.type === "text") {
          const colonIdx = findLabelColonIndex(token.value);
          if (colonIdx === -1) continue;
          const currentIdx = processed.length - 1;
          const before = token.value.substring(0, colonIdx + 1);
          const after = token.value.substring(colonIdx + 1);
          if (before && after) {
            processed[currentIdx] = { type: "text", value: before, labelWrap: true };
            processed.push({ type: "text", value: after });
          } else if (before) {
            processed[currentIdx] = { type: "text", value: before, labelWrap: true };
          }
          for (let j = lineStartIdx; j < currentIdx; j++) {
            if (processed[j].value !== "\n") {
              processed[j] = { ...processed[j], labelWrap: true };
            }
          }
        }
      }
      return processed;
    }
    const tokens = computed(() => {
      void getLocale();
      void props.statusOverrides;
      void props.statusDescScope;
      void props.tagLocaleOverrides;
      return parseRichText(props.text);
    });
    return (_ctx, _cache) => {
      const _component_RichText = resolveComponent("RichText", true);
      return (
        openBlock(),
        createElementBlock(
          Fragment,
          null,
          [
            createBaseVNode(
              "span",
              mergeProps(
                {
                  class: ["rich-text", { nowrap: __props.nowrap }],
                },
                _ctx.$attrs,
              ),
              [
                (openBlock(true),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(tokens.value, (token, tokenIndex) => {
                    return (
                      openBlock(),
                      createElementBlock(
                        Fragment,
                        {
                          key: `${tokenIndex}-${token.type}-${token.key ?? token.value}`,
                        },
                        [
                          token.type === "text"
                            ? (openBlock(),
                              createElementBlock(
                                "span",
                                {
                                  key: 0,
                                  class: normalizeClass({ "text-amber-400": token.labelWrap }),
                                },
                                toDisplayString(token.value),
                                3,
                              ))
                            : token.type === "tag"
                              ? (openBlock(),
                                createElementBlock(
                                  "span",
                                  {
                                    key: 1,
                                    class: normalizeClass([
                                      "inline-flex items-center px-1.5 py-1 rounded text-xs tracking-wide leading-none align-middle mx-0.5",
                                      resolveTagBadgeStyle(token.key || token.value),
                                    ]),
                                  },
                                  toDisplayString(token.value),
                                  3,
                                ))
                              : token.type === "type_ref"
                                ? (openBlock(),
                                  createElementBlock(
                                    "span",
                                    {
                                      key: 2,
                                      class: normalizeClass({ "text-amber-400": token.labelWrap }),
                                    },
                                    toDisplayString(token.value),
                                    3,
                                  ))
                                : token.type === "status"
                                  ? (openBlock(),
                                    createElementBlock(
                                      "span",
                                      {
                                        key: 3,
                                        class: "rich-text-status inline-flex items-center gap-0.5 mx-1",
                                        style: { "vertical-align": "baseline" },
                                        onMouseenter: ($event) => showStatusTooltip($event, token.key || ""),
                                        onMouseleave: hideStatusTooltip,
                                      },
                                      [
                                        createBaseVNode(
                                          "span",
                                          {
                                            class: normalizeClass(["rich-text-status-label font-medium", resolveStatusTextColor(token.key || "")]),
                                          },
                                          toDisplayString(token.value),
                                          3,
                                        ),
                                        getStatusIcon(token.key || "")
                                          ? (openBlock(),
                                            createElementBlock(
                                              "img",
                                              {
                                                key: 0,
                                                src: getStatusIcon(token.key || ""),
                                                class: "inline-block",
                                                style: normalizeStyle({ width: __props.iconSize + "px", height: __props.iconSize + "px", verticalAlign: "-1px" }),
                                              },
                                              null,
                                              12,
                                              _hoisted_2$7,
                                            ))
                                          : createCommentVNode("", true),
                                      ],
                                      40,
                                      _hoisted_1$7,
                                    ))
                                  : token.type === "item_ref"
                                    ? (openBlock(),
                                      createElementBlock(
                                        "button",
                                        {
                                          key: 4,
                                          type: "button",
                                          class: normalizeClass([
                                            "inline-flex items-center gap-1 mx-1 rounded border border-emerald-500/40 bg-emerald-900/30 px-1.5 py-0.5 align-middle text-xs font-semibold leading-none text-emerald-100 transition-colors hover:border-emerald-400/70 hover:bg-emerald-800/40",
                                            token.labelWrap ? "text-amber-300" : "",
                                          ]),
                                          onClick: withModifiers(($event) => handleItemRefClick(token.key), ["stop", "prevent"]),
                                        },
                                        [
                                          token.key && getItemRefIcon(token.key)
                                            ? (openBlock(),
                                              createElementBlock(
                                                "img",
                                                {
                                                  key: 0,
                                                  src: getItemRefIcon(token.key),
                                                  class: "inline-block h-4 w-4 object-contain",
                                                  draggable: "false",
                                                },
                                                null,
                                                8,
                                                _hoisted_4$5,
                                              ))
                                            : createCommentVNode("", true),
                                          createBaseVNode("span", null, toDisplayString(getItemRefLabel(token)), 1),
                                        ],
                                        10,
                                        _hoisted_3$5,
                                      ))
                                    : token.type === "highlight"
                                      ? (openBlock(),
                                        createElementBlock(
                                          "span",
                                          {
                                            key: 5,
                                            class: normalizeClass(["font-bold mx-1 align-baseline text-base relative", token.color]),
                                          },
                                          toDisplayString(token.value),
                                          3,
                                        ))
                                      : token.type === "label"
                                        ? (openBlock(), createElementBlock("span", _hoisted_5$4, toDisplayString(token.value), 1))
                                        : token.type === "buff_symbol"
                                          ? (openBlock(),
                                            createElementBlock(
                                              "span",
                                              {
                                                key: 7,
                                                class: normalizeClass(["font-bold mx-1", token.color]),
                                                style: normalizeStyle(token.style),
                                              },
                                              toDisplayString(token.value),
                                              7,
                                            ))
                                          : createCommentVNode("", true),
                        ],
                        64,
                      )
                    );
                  }),
                  128,
                )),
              ],
              16,
            ),
            (openBlock(),
            createBlock(Teleport, { to: "body" }, [
              !__props.disableStatusTooltips && activeStatusTooltip.value
                ? (openBlock(),
                  createElementBlock(
                    "div",
                    {
                      key: 0,
                      class: "rich-text-status-tip-portal",
                      style: normalizeStyle(statusTooltipStyle.value),
                    },
                    [
                      createVNode(
                        _component_RichText,
                        {
                          text: activeStatusTooltip.value.text,
                          "icon-size": 12,
                          "status-desc-scope": __props.statusDescScope,
                          "status-overrides": __props.statusOverrides,
                          "disable-status-tooltips": "",
                        },
                        null,
                        8,
                        ["text", "status-desc-scope", "status-overrides"],
                      ),
                    ],
                    4,
                  ))
                : createCommentVNode("", true),
            ])),
          ],
          64,
        )
      );
    };
  },
});
const RichText = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["__scopeId", "data-v-5a2bbf4c"]]);
const _hoisted_1$6 = { class: "rounded border border-cyan-400/35 bg-cyan-500/10 px-1.5 py-0.5 text-[0.625rem] font-bold uppercase tracking-wide text-cyan-200" };
const _hoisted_2$6 = {
  class:
    "pointer-events-none absolute bottom-full right-0 z-30 mb-1.5 hidden w-max max-w-[14rem] rounded-lg border border-cyan-500/25 bg-slate-950/95 px-2.5 py-1.5 text-left text-xs leading-relaxed text-cyan-100 shadow-[0_0.625rem_1.875rem_rgba(0,0,0,0.35)] group-hover/mod-tag:block",
};
const _sfc_main$6 = /* @__PURE__ */ defineComponent({
  __name: "ModTag",
  props: {
    modName: {},
    wrapperClass: {},
  },
  setup(__props) {
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock(
          "div",
          {
            class: normalizeClass(["group/mod-tag inline-flex shrink-0", __props.wrapperClass || ["relative"]]),
          },
          [
            createBaseVNode("span", _hoisted_1$6, toDisplayString(unref(t)("ui.mod.tagLabel")), 1),
            createBaseVNode("div", _hoisted_2$6, toDisplayString(unref(t)("ui.mod.sourceTooltip", { name: __props.modName })), 1),
          ],
          2,
        )
      );
    };
  },
});
function getShapeSize(cells) {
  if (!cells || cells.length === 0) return { w: 0, h: 0 };
  const xs = cells.map((c) => c.x);
  const ys = cells.map((c) => c.y);
  return {
    w: Math.max(...xs) - Math.min(...xs) + 1,
    h: Math.max(...ys) - Math.min(...ys) + 1,
  };
}
function buildItemPreview(itemId) {
  const def = ItemDatabase[itemId];
  if (!def) return null;
  const rawCells = getItemShapeCells(def);
  if (rawCells.length === 0) return null;
  const minX = Math.min(...rawCells.map((cell) => cell.x));
  const minY = Math.min(...rawCells.map((cell) => cell.y));
  const cells = rawCells.map((cell) => ({ x: cell.x - minX, y: cell.y - minY }));
  return {
    itemId,
    name: itemT(itemId, "name"),
    image: def.image,
    type: def.type,
    rarity: def.rarity,
    cells,
    size: getShapeSize(cells),
    triggerPoints: getItemTriggerPoints(def).map((point) => ({
      x: point.x - minX,
      y: point.y - minY,
      side: point.side,
      type: point.type,
    })),
    buffPoints: getItemBuffPoints(def).map((point) => ({
      x: point.x - minX,
      y: point.y - minY,
      buffType: point.buffType,
      symbol: point.buffType === "star" ? "★" : point.buffType === "diamond" ? "◆" : "●",
      isValidTarget: false,
    })),
  };
}
const _hoisted_1$5 = { class: "craft-tree-node flex flex-col items-center" };
const _hoisted_2$5 = { class: "craft-tree-node-body flex w-fit flex-col items-center" };
const _hoisted_3$4 = { class: "whitespace-normal break-words text-center" };
const _hoisted_4$4 = {
  key: 1,
  class: "craft-tree-branches flex items-start justify-center",
};
const __default__ = {
  name: "CraftTreeBranch",
};
const _sfc_main$5 = /* @__PURE__ */ defineComponent({
  ...__default__,
  props: {
    node: {},
    tileSize: {},
    branchGap: {},
    labelFontSize: {},
    ownedItemIdSet: {},
    focusedItemId: {},
    disableItemOutline: { type: Boolean },
  },
  emits: ["item-click"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const preview = computed(() => buildItemPreview(props.node.itemId));
    const isFocused = computed(() => props.focusedItemId === props.node.itemId);
    const isOwned = computed(() => props.ownedItemIdSet.has(props.node.itemId));
    function getBranchLineClass(index, total) {
      if (index === 0) return "craft-tree-branch-first";
      if (index === total - 1) return "craft-tree-branch-last";
      return "craft-tree-branch-middle";
    }
    function getNameLabelClass() {
      if (isOwned.value) {
        return "font-bold text-emerald-400 hover:text-emerald-300";
      }
      if (isFocused.value) {
        return "font-semibold text-slate-100/90";
      }
      return "text-slate-300/60 hover:text-slate-100";
    }
    function getNameLabelStyle(previewData) {
      const lineHeight = props.labelFontSize >= 18 ? 1.5 : 1.35;
      return {
        width: `${previewData.size.w * props.tileSize + props.branchGap}px`,
        fontSize: `${props.labelFontSize / 16}rem`,
        lineHeight,
      };
    }
    function getPreviewStageStyle(previewData, size) {
      return {
        width: `${previewData.size.w * size}px`,
        height: `${previewData.size.h * size}px`,
      };
    }
    function getPreviewCellStyle(cell, size) {
      return getCellTranslateStyle(cell.x, cell.y, size);
    }
    function getPreviewCellBg(type) {
      return getItemTypeCellBg(type) || "rgba(148, 163, 184, 0.09)";
    }
    function getPreviewCellBorder(rarity) {
      return getRarityCellBorder(rarity);
    }
    function getPreviewImageStyle(previewData, emphasized = false) {
      const blurRadius = emphasized ? 22 : 14;
      return {
        filter: `drop-shadow(0 0 ${blurRadius}px ${getItemTypeShadowColor(previewData.type)})`,
      };
    }
    return (_ctx, _cache) => {
      const _component_CraftTreeBranch = resolveComponent("CraftTreeBranch", true);
      return (
        openBlock(),
        createElementBlock("div", _hoisted_1$5, [
          createBaseVNode("div", _hoisted_2$5, [
            createBaseVNode(
              "button",
              {
                type: "button",
                class: "group rounded-md p-1 transition-colors hover:bg-slate-800/50",
                onMousedown: _cache[0] || (_cache[0] = withModifiers(() => {}, ["stop", "prevent"])),
                onClick: _cache[1] || (_cache[1] = withModifiers(($event) => emit("item-click", __props.node.itemId), ["stop", "prevent"])),
              },
              [
                preview.value
                  ? (openBlock(),
                    createElementBlock(
                      "div",
                      {
                        key: 0,
                        class: "relative",
                        style: normalizeStyle(getPreviewStageStyle(preview.value, __props.tileSize)),
                      },
                      [
                        (openBlock(true),
                        createElementBlock(
                          Fragment,
                          null,
                          renderList(preview.value.cells, (cell, cellIdx) => {
                            return (
                              openBlock(),
                              createBlock(
                                _sfc_main$b,
                                {
                                  key: `${__props.node.itemId}-cell-${cellIdx}`,
                                  "cell-style": getPreviewCellStyle(cell, __props.tileSize),
                                  "show-icon": false,
                                  "extra-class": "item-preview-cell border",
                                  "custom-bg": getPreviewCellBg(preview.value.type),
                                  "custom-border": getPreviewCellBorder(preview.value.rarity),
                                },
                                null,
                                8,
                                ["cell-style", "custom-bg", "custom-border"],
                              )
                            );
                          }),
                          128,
                        )),
                        createVNode(
                          ItemDisplay,
                          {
                            class: "relative z-10",
                            style: normalizeStyle(getPreviewImageStyle(preview.value, isFocused.value)),
                            cells: preview.value.cells,
                            "tile-size": __props.tileSize,
                            image: preview.value.image,
                            "item-id": preview.value.itemId,
                            "trigger-points": [],
                            "buff-points": [],
                            "item-type": preview.value.type,
                            "disable-item-outline": __props.disableItemOutline,
                          },
                          null,
                          8,
                          ["style", "cells", "tile-size", "image", "item-id", "item-type", "disable-item-outline"],
                        ),
                      ],
                      4,
                    ))
                  : createCommentVNode("", true),
              ],
              32,
            ),
            preview.value
              ? (openBlock(),
                createElementBlock(
                  "button",
                  {
                    key: 0,
                    type: "button",
                    class: normalizeClass(["mt-1 flex flex-col items-center px-1 text-center transition-colors", getNameLabelClass()]),
                    style: normalizeStyle(getNameLabelStyle(preview.value)),
                    onMousedown: _cache[2] || (_cache[2] = withModifiers(() => {}, ["stop", "prevent"])),
                    onClick: _cache[3] || (_cache[3] = withModifiers(($event) => emit("item-click", __props.node.itemId), ["stop", "prevent"])),
                  },
                  [createBaseVNode("span", _hoisted_3$4, toDisplayString(preview.value.name), 1)],
                  38,
                ))
              : createCommentVNode("", true),
          ]),
          __props.node.children.length > 0
            ? (openBlock(),
              createElementBlock(
                Fragment,
                { key: 0 },
                [
                  _cache[6] || (_cache[6] = createBaseVNode("div", { class: "craft-tree-stem h-3 w-px shrink-0 bg-slate-600/70" }, null, -1)),
                  __props.node.children.length === 1
                    ? (openBlock(),
                      createBlock(
                        _component_CraftTreeBranch,
                        {
                          key: 0,
                          node: __props.node.children[0],
                          "tile-size": __props.tileSize,
                          "branch-gap": __props.branchGap,
                          "label-font-size": __props.labelFontSize,
                          "owned-item-id-set": __props.ownedItemIdSet,
                          "focused-item-id": __props.focusedItemId,
                          "disable-item-outline": __props.disableItemOutline,
                          onItemClick: _cache[4] || (_cache[4] = (itemId) => emit("item-click", itemId)),
                        },
                        null,
                        8,
                        ["node", "tile-size", "branch-gap", "label-font-size", "owned-item-id-set", "focused-item-id", "disable-item-outline"],
                      ))
                    : (openBlock(),
                      createElementBlock("div", _hoisted_4$4, [
                        (openBlock(true),
                        createElementBlock(
                          Fragment,
                          null,
                          renderList(__props.node.children, (child, index) => {
                            return (
                              openBlock(),
                              createElementBlock(
                                "div",
                                {
                                  key: `${child.itemId}-${index}`,
                                  class: normalizeClass(["craft-tree-branch relative flex flex-col items-center pt-3", getBranchLineClass(index, __props.node.children.length)]),
                                  style: normalizeStyle({ paddingInline: `${__props.branchGap / 8}px` }),
                                },
                                [
                                  createVNode(
                                    _component_CraftTreeBranch,
                                    {
                                      node: child,
                                      "tile-size": __props.tileSize,
                                      "branch-gap": __props.branchGap,
                                      "label-font-size": __props.labelFontSize,
                                      "owned-item-id-set": __props.ownedItemIdSet,
                                      "focused-item-id": __props.focusedItemId,
                                      "disable-item-outline": __props.disableItemOutline,
                                      onItemClick: _cache[5] || (_cache[5] = (itemId) => emit("item-click", itemId)),
                                    },
                                    null,
                                    8,
                                    ["node", "tile-size", "branch-gap", "label-font-size", "owned-item-id-set", "focused-item-id", "disable-item-outline"],
                                  ),
                                ],
                                6,
                              )
                            );
                          }),
                          128,
                        )),
                      ])),
                ],
                64,
              ))
            : createCommentVNode("", true),
        ])
      );
    };
  },
});
const CraftTreeBranch = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["__scopeId", "data-v-2abc414c"]]);
const DRAG_THRESHOLD_PX = 6;
function useDragScroll(containerRef) {
  const isDragging = ref(false);
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let startScrollLeft = 0;
  let startScrollTop = 0;
  let dragMoved = false;
  function resetDragState() {
    pointerId = null;
    isDragging.value = false;
    dragMoved = false;
  }
  function onPointerMove(event) {
    if (pointerId === null || event.pointerId !== pointerId) return;
    const container = containerRef.value;
    if (!container) return;
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    if (!dragMoved) {
      if (Math.abs(deltaX) <= DRAG_THRESHOLD_PX && Math.abs(deltaY) <= DRAG_THRESHOLD_PX) return;
      dragMoved = true;
      isDragging.value = true;
      container.setPointerCapture?.(event.pointerId);
    }
    event.preventDefault();
    container.scrollLeft = startScrollLeft - deltaX;
    container.scrollTop = startScrollTop - deltaY;
  }
  function finishDrag(event) {
    if (pointerId === null || event.pointerId !== pointerId) return;
    const container = containerRef.value;
    if (container?.hasPointerCapture?.(event.pointerId)) {
      container.releasePointerCapture(event.pointerId);
    }
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", finishDrag);
    window.removeEventListener("pointercancel", finishDrag);
    if (!dragMoved) {
      resetDragState();
      return;
    }
    isDragging.value = false;
    pointerId = null;
  }
  function onPointerDown(event) {
    if (event.button !== 0) return;
    const container = containerRef.value;
    if (!container) return;
    const canScrollX = container.scrollWidth > container.clientWidth + 1;
    const canScrollY = container.scrollHeight > container.clientHeight + 1;
    if (!canScrollX && !canScrollY) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    startScrollLeft = container.scrollLeft;
    startScrollTop = container.scrollTop;
    dragMoved = false;
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);
  }
  function onClickCapture(event) {
    if (!dragMoved) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    dragMoved = false;
  }
  onBeforeUnmount(() => {
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", finishDrag);
    window.removeEventListener("pointercancel", finishDrag);
    resetDragState();
  });
  return {
    isDragging,
    onPointerDown,
    onClickCapture,
  };
}
const CRAFT_TREE_HORIZONTAL_PADDING_PX = 24;
function getCraftTreeBranchGapPx(tileSize, variant) {
  if (variant === "popover") {
    return Math.max(24, tileSize);
  }
  return tileSize * 3;
}
function resolveCraftTreeLabelFontSize(tileSize, variant) {
  if (variant === "popover") {
    return Math.max(14, Math.min(14, Math.round(tileSize * 0.4)));
  }
  return Math.max(18, Math.min(20, Math.round(tileSize * 0.2)));
}
function defaultIsItemVisible(itemId) {
  return !!ItemDatabase[itemId];
}
function getItemShapeWidthUnits(itemId) {
  const def = ItemDatabase[itemId];
  if (!def) return 1;
  const cells = getItemShapeCells(def);
  if (cells.length === 0) return 1;
  return Math.max(getShapeSize(cells).w, 1);
}
function buildCraftTree(itemId, options = {}, visited = /* @__PURE__ */ new Set()) {
  const recipe = resolveCraftRecipe(itemId);
  if (!recipe?.length) return null;
  const isItemVisible = options.isItemVisible ?? defaultIsItemVisible;
  if (!isItemVisible(itemId)) return null;
  const nextVisited = new Set(visited);
  nextVisited.add(itemId);
  const children = recipe.map((ingredientId) => {
    if (!isItemVisible(ingredientId)) {
      return { itemId: ingredientId, children: [] };
    }
    const ingredientRecipe = resolveCraftRecipe(ingredientId);
    if (ingredientRecipe?.length && !nextVisited.has(ingredientId)) {
      return (
        buildCraftTree(ingredientId, options, nextVisited) ?? {
          itemId: ingredientId,
          children: [],
        }
      );
    }
    return { itemId: ingredientId, children: [] };
  });
  return { itemId, children };
}
function isCraftTreeAvailable(itemId, isItemVisible = defaultIsItemVisible) {
  return buildCraftTree(itemId, { isItemVisible }) !== null;
}
function measureCraftTreePixelWidth(node, tileSize, variant) {
  const branchGap = getCraftTreeBranchGapPx(tileSize, variant);
  const selfWidth = getItemShapeWidthUnits(node.itemId) * tileSize;
  if (node.children.length === 0) {
    return selfWidth;
  }
  if (node.children.length === 1) {
    return Math.max(selfWidth, measureCraftTreePixelWidth(node.children[0], tileSize, variant));
  }
  const childrenWidth = node.children.reduce((sum, child) => sum + measureCraftTreePixelWidth(child, tileSize, variant) + branchGap, 0);
  return Math.max(selfWidth, childrenWidth);
}
function resolveCraftTreeTileSizeFromWidth(root, containerWidth, variant) {
  const minTile = variant === "overlay" ? 24 : 18;
  const maxTile = variant === "overlay" ? 64 : 40;
  if (containerWidth <= CRAFT_TREE_HORIZONTAL_PADDING_PX) {
    return minTile;
  }
  const availableWidth = containerWidth - CRAFT_TREE_HORIZONTAL_PADDING_PX;
  let lo = minTile;
  let hi = maxTile;
  let best = minTile;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (measureCraftTreePixelWidth(root, mid, variant) <= availableWidth) {
      best = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}
const _hoisted_1$4 = { class: "flex min-h-0 max-h-full flex-col gap-2" };
const _hoisted_2$4 = {
  key: 0,
  class: "flex w-max min-w-full justify-center px-2 py-2",
};
const _sfc_main$4 = /* @__PURE__ */ defineComponent({
  __name: "ItemCraftTree",
  props: {
    rootItemId: {},
    ownedItemIds: { default: void 0 },
    characterId: { default: null },
    focusedItemId: { default: null },
    sizeVariant: { default: "overlay" },
    showBack: { type: Boolean, default: true },
    disableItemOutline: { type: Boolean, default: false },
  },
  emits: ["back", "item-click"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const scrollRef = ref(null);
    const containerWidth = ref(0);
    const { isDragging, onPointerDown, onClickCapture } = useDragScroll(scrollRef);
    let resizeObserver = null;
    function isCraftItemVisible(itemId) {
      return isCraftRecipeItemEligible(itemId, props.characterId);
    }
    const tree = computed(() =>
      buildCraftTree(props.rootItemId, {
        characterId: props.characterId,
        isItemVisible: isCraftItemVisible,
      }),
    );
    const ownedItemIdSet = computed(() => new Set(props.ownedItemIds ?? []));
    const tileSize = computed(() => {
      if (!tree.value) {
        return props.sizeVariant === "overlay" ? 24 : 18;
      }
      return resolveCraftTreeTileSizeFromWidth(tree.value, containerWidth.value, props.sizeVariant);
    });
    const branchGap = computed(() => getCraftTreeBranchGapPx(tileSize.value, props.sizeVariant));
    const labelFontSize = computed(() => resolveCraftTreeLabelFontSize(tileSize.value, props.sizeVariant));
    function updateContainerWidth() {
      containerWidth.value = scrollRef.value?.clientWidth ?? 0;
    }
    function centerScrollPosition() {
      const container = scrollRef.value;
      if (!container) return;
      const offsetX = Math.max(0, (container.scrollWidth - container.clientWidth) / 2);
      const offsetY = Math.max(0, (container.scrollHeight - container.clientHeight) / 2);
      container.scrollLeft = offsetX;
      container.scrollTop = offsetY;
    }
    onMounted(() => {
      updateContainerWidth();
      if (!scrollRef.value) return;
      resizeObserver = new ResizeObserver(() => {
        updateContainerWidth();
      });
      resizeObserver.observe(scrollRef.value);
      void nextTick(() => {
        centerScrollPosition();
      });
    });
    onBeforeUnmount(() => {
      resizeObserver?.disconnect();
      resizeObserver = null;
    });
    watch(
      () => props.rootItemId,
      async () => {
        await nextTick();
        updateContainerWidth();
        centerScrollPosition();
      },
    );
    watch(tree, async () => {
      await nextTick();
      updateContainerWidth();
      centerScrollPosition();
    });
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock("div", _hoisted_1$4, [
          __props.showBack
            ? (openBlock(),
              createElementBlock(
                "button",
                {
                  key: 0,
                  type: "button",
                  class: normalizeClass([
                    "flex w-fit items-center gap-1 rounded px-2 py-1 text-slate-400 transition-colors hover:bg-slate-700/60 hover:text-slate-200",
                    __props.sizeVariant === "popover" ? "text-sm" : "text-md",
                  ]),
                  onMousedown: _cache[0] || (_cache[0] = withModifiers(() => {}, ["stop", "prevent"])),
                  onClick: _cache[1] || (_cache[1] = withModifiers(($event) => emit("back"), ["stop", "prevent"])),
                },
                [
                  createVNode(
                    unref(ArrowLeft),
                    {
                      class: normalizeClass(__props.sizeVariant === "popover" ? "h-3.5 w-3.5" : "h-4 w-4"),
                    },
                    null,
                    8,
                    ["class"],
                  ),
                  createBaseVNode("span", null, toDisplayString(unref(t)("common.back")), 1),
                ],
                34,
              ))
            : createCommentVNode("", true),
          createBaseVNode(
            "div",
            {
              ref_key: "scrollRef",
              ref: scrollRef,
              class: normalizeClass([
                "craft-tree-scroll dom-scrollbar-opt-out min-h-0 w-full flex-1 select-none overflow-auto",
                [__props.sizeVariant === "popover" ? "max-h-[26rem]" : "max-h-[36rem]", unref(isDragging) ? "cursor-grabbing" : "cursor-grab"],
              ]),
              onPointerdownCapture:
                _cache[3] ||
                (_cache[3] = //@ts-ignore
                  (...args) => unref(onPointerDown) && unref(onPointerDown)(...args)),
              onClickCapture:
                _cache[4] ||
                (_cache[4] = //@ts-ignore
                  (...args) => unref(onClickCapture) && unref(onClickCapture)(...args)),
            },
            [
              tree.value
                ? (openBlock(),
                  createElementBlock("div", _hoisted_2$4, [
                    createVNode(
                      CraftTreeBranch,
                      {
                        node: tree.value,
                        "tile-size": tileSize.value,
                        "branch-gap": branchGap.value,
                        "label-font-size": labelFontSize.value,
                        "owned-item-id-set": ownedItemIdSet.value,
                        "focused-item-id": __props.focusedItemId,
                        "disable-item-outline": __props.disableItemOutline,
                        onItemClick: _cache[2] || (_cache[2] = (itemId) => emit("item-click", itemId)),
                      },
                      null,
                      8,
                      ["node", "tile-size", "branch-gap", "label-font-size", "owned-item-id-set", "focused-item-id", "disable-item-outline"],
                    ),
                  ]))
                : createCommentVNode("", true),
            ],
            34,
          ),
        ])
      );
    };
  },
});
const ItemCraftTree = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["__scopeId", "data-v-d805f461"]]);
function sortItemIdsByName(itemIds) {
  return [...itemIds].sort((a, b) => itemT(a, "name").localeCompare(itemT(b, "name")));
}
function getCraftResultIdsByIngredient(itemId) {
  return sortItemIdsByName(collectCraftRecipeResultIds().filter((resultId) => resolveCraftRecipe(resultId)?.includes(itemId)));
}
function getCraftChainRootIds() {
  const recipeResultIds = collectCraftRecipeResultIds();
  const craftedIds = new Set(recipeResultIds);
  const rootIds = recipeResultIds.filter((resultId) => (resolveCraftRecipe(resultId) ?? []).every((ingredientId) => !craftedIds.has(ingredientId)));
  return sortItemIdsByName(rootIds.length > 0 ? rootIds : recipeResultIds);
}
function buildCraftChainRows(rootId, depth, path, visited) {
  const recipe = resolveCraftRecipe(rootId);
  if (!recipe?.length) return [];
  const nextVisited = new Set(visited);
  nextVisited.add(rootId);
  const rows = [
    {
      key: [...path, rootId].join(">"),
      resultId: rootId,
      ingredientIds: [...recipe],
      depth,
    },
  ];
  const childIds = getCraftResultIdsByIngredient(rootId).filter((childId) => !nextVisited.has(childId));
  for (const childId of childIds) {
    rows.push(...buildCraftChainRows(childId, depth + 1, [...path, rootId], new Set(nextVisited)));
  }
  return rows;
}
function buildCraftChainGroup(rootId) {
  const rows = buildCraftChainRows(rootId, 0, [], /* @__PURE__ */ new Set());
  if (rows.length === 0) return null;
  const itemIds = /* @__PURE__ */ new Set();
  for (const row of rows) {
    itemIds.add(row.resultId);
    for (const ingredientId of row.ingredientIds) {
      itemIds.add(ingredientId);
    }
  }
  return {
    rootId,
    rows,
    itemIds: [...itemIds],
  };
}
function getAllCraftChainGroups() {
  return getCraftChainRootIds()
    .map((rootId) => buildCraftChainGroup(rootId))
    .filter((group) => group !== null);
}
function craftChainGroupMatches(group, matcher) {
  return group.itemIds.some((itemId) => matcher(itemId));
}
function hasVisibleStats(stats) {
  return !!(
    stats.damage !== void 0 ||
    stats.attackValue !== void 0 ||
    stats.heal !== void 0 ||
    stats.healPercent !== void 0 ||
    stats.critRate !== void 0 ||
    stats.critDamage !== void 0 ||
    stats.manaCost !== void 0 ||
    stats.playerStatusCosts?.length ||
    stats.staminaCost !== void 0 ||
    stats.armor !== void 0 ||
    stats.speedBoostDuration !== void 0
  );
}
function statsToDisplayRows(stats, damageTypeIcons, defaultCritDamage = 100) {
  const rows = [];
  if (stats.damage !== void 0) {
    const dmgType = stats.damageType || "physical";
    rows.push({
      key: "damage",
      label: t("ui.itemPopover.statDamage"),
      value: stats.damage,
      color: "text-red-400",
      icon: damageTypeIcons[dmgType],
    });
  }
  if (stats.damage === void 0 && stats.attackValue !== void 0) {
    rows.push({
      key: "attackValue",
      label: t("ui.itemPopover.statAttack"),
      value: stats.attackValue,
      color: "text-red-400",
    });
  }
  if (stats.critRate !== void 0) {
    rows.push({
      key: "critRate",
      label: t("ui.itemPopover.statCritRate"),
      value: `${stats.critRate}%`,
      color: "text-orange-400",
    });
  }
  if (stats.critDamage !== void 0) {
    rows.push({
      key: "critDamage",
      label: t("ui.itemPopover.statCritDamage"),
      value: `${100 + stats.critDamage}%`,
      color: "text-orange-400",
    });
  } else if (stats.critRate !== void 0) {
    rows.push({
      key: "critDamage",
      label: t("ui.itemPopover.statCritDamage"),
      value: `${100 + defaultCritDamage}%`,
      color: "text-orange-400",
    });
  }
  if (stats.staminaCost !== void 0) {
    rows.push({
      key: "staminaCost",
      label: t("ui.itemPopover.statStaminaCost"),
      value: stats.staminaCost,
      color: "text-yellow-400",
    });
  }
  if (stats.manaCost !== void 0) {
    rows.push({
      key: "manaCost",
      label: t("ui.itemPopover.statManaCost"),
      value: stats.manaCost,
      color: "text-blue-400",
    });
  }
  for (const cost of stats.playerStatusCosts ?? []) {
    if (!cost?.type || !Number.isFinite(cost.stacks) || cost.stacks <= 0) continue;
    rows.push({
      key: `playerStatusCost:${cost.type}`,
      label: t("ui.itemPopover.statPlayerStatusCost", { status: getPlayerStatusName(cost.type) }),
      value: cost.stacks,
      color: "text-purple-400",
    });
  }
  if (stats.heal !== void 0) {
    rows.push({
      key: "heal",
      label: t("ui.itemPopover.statHeal"),
      value: stats.heal,
      color: "text-green-400",
    });
  }
  if (stats.healPercent !== void 0) {
    rows.push({
      key: "healPercent",
      label: t("ui.itemPopover.statHealPercent"),
      value: `${stats.healPercent}%`,
      color: "text-green-400",
    });
  }
  if (stats.armor !== void 0) {
    rows.push({
      key: "armor",
      label: t("ui.itemPopover.statArmor"),
      value: stats.armor,
      color: "text-blue-400",
    });
  }
  if (stats.speedBoostDuration !== void 0) {
    rows.push({
      key: "speedBoost",
      label: t("ui.itemPopover.statSpeedBoost"),
      value: `${stats.speedBoostDuration / 1e3}s`,
      color: "text-cyan-400",
    });
  }
  return rows;
}
function formatBuffedNumericDisplay(base, total, suffix = "") {
  const diff = total - base;
  if (diff > 0) return `${total}${suffix}(${base}+${diff}${suffix})`;
  return `${total}${suffix}`;
}
function formatBuffedCritDamageDisplay(baseBonus, totalBonus) {
  const baseDisplay = 100 + baseBonus;
  const totalDisplay = 100 + totalBonus;
  const diff = totalDisplay - baseDisplay;
  if (diff > 0) return `${totalDisplay}%(${baseDisplay}%+${diff}%)`;
  return `${totalDisplay}%`;
}
function mergeBuffedStatRows(rows, baseStats, buffedStats, options) {
  if (!buffedStats) return rows;
  const base = baseStats || {};
  const defaultCritDamage = options?.defaultCritDamage ?? 100;
  const mergedKeys = /* @__PURE__ */ new Set();
  const result = rows.map((row) => {
    mergedKeys.add(row.key);
    if (row.key === "staminaCost" && options?.hasDoubleStaminaCurse && typeof row.value === "number") {
      const buffedValue = buffedStats.staminaCost;
      const baseValue = typeof buffedValue === "number" ? buffedValue : row.value;
      return { ...row, value: `${baseValue * 2}(${baseValue}×2)`, color: "text-red-400" };
    }
    if (row.key === "damage" || row.key === "attackValue") {
      const buffedValue = buffedStats[row.key];
      if (typeof buffedValue === "number" && typeof row.value === "number") {
        const baseValue = typeof base[row.key] === "number" ? base[row.key] : row.value;
        const diff = buffedValue - baseValue;
        return {
          ...row,
          value: diff > 0 ? `${buffedValue}(${baseValue}+${diff})` : buffedValue,
        };
      }
    }
    if (row.key === "critRate" && typeof buffedStats.critRate === "number") {
      const baseValue = base.critRate ?? 0;
      return {
        ...row,
        value: formatBuffedNumericDisplay(baseValue, buffedStats.critRate, "%"),
      };
    }
    if (row.key === "critDamage" && typeof buffedStats.critDamage === "number") {
      const baseBonus = base.critDamage ?? defaultCritDamage;
      return {
        ...row,
        value: formatBuffedCritDamageDisplay(baseBonus, buffedStats.critDamage),
      };
    }
    return row;
  });
  if (typeof buffedStats.critRate === "number" && !mergedKeys.has("critRate")) {
    const baseValue = base.critRate ?? 0;
    result.push({
      key: "critRate",
      label: t("ui.itemPopover.statCritRate"),
      value: formatBuffedNumericDisplay(baseValue, buffedStats.critRate, "%"),
      color: "text-orange-400",
    });
    mergedKeys.add("critRate");
  }
  if (typeof buffedStats.critDamage === "number" && !mergedKeys.has("critDamage")) {
    const baseBonus = base.critDamage ?? defaultCritDamage;
    result.push({
      key: "critDamage",
      label: t("ui.itemPopover.statCritDamage"),
      value: formatBuffedCritDamageDisplay(baseBonus, buffedStats.critDamage),
      color: "text-orange-400",
    });
  } else if (typeof buffedStats.critRate === "number" && !mergedKeys.has("critDamage")) {
    result.push({
      key: "critDamage",
      label: t("ui.itemPopover.statCritDamage"),
      value: formatBuffedCritDamageDisplay(defaultCritDamage, buffedStats.critDamage ?? defaultCritDamage),
      color: "text-orange-400",
    });
  }
  return result;
}
function getTriggerEffectDisplays(triggerTypeEffects, damageTypeIcons, defaultCritDamage = 100, options) {
  const baseTriggerTypeEffects = triggerTypeEffects || {};
  const baseDisplays = [];
  const validTypes = [];
  for (const type of TRIGGER_TYPES) {
    const stats = baseTriggerTypeEffects[type];
    if (stats && hasVisibleStats(stats)) {
      validTypes.push(type);
    }
  }
  for (const type of validTypes) {
    const stats = baseTriggerTypeEffects[type];
    const rows = statsToDisplayRows(stats, damageTypeIcons, defaultCritDamage);
    if (rows.length > 0) {
      let title = t("ui.itemPopover.attrTitle");
      if (validTypes.length > 1) {
        if (type === "circle") {
          title = t("ui.itemPopover.attrTitleCircle");
        } else if (type === "diamond") {
          title = t("ui.itemPopover.attrTitleDiamond");
        }
      }
      baseDisplays.push({
        type,
        title,
        stats,
        rows,
      });
    }
  }
  const sideEffectDisplays = [];
  if (!options?.hideTriggerPointSideEffectStats && options?.triggerPointSideEffects?.length && options.triggerPoints?.length) {
    for (const sideEffect of options.triggerPointSideEffects) {
      const matchedPoints = options.triggerPoints.filter((point) => sideEffect.sides.includes(point.side));
      const matchedTypes = matchedPoints.length > 0 ? [...new Set(matchedPoints.map((point) => point.type))] : [...new Set(options.triggerPoints.map((point) => point.type))];
      const displayType = matchedTypes.length === 1 ? matchedTypes[0] : "self";
      const mergedStats = displayType !== "self" ? { ...(baseTriggerTypeEffects[displayType] || {}), ...sideEffect.stats } : { ...sideEffect.stats };
      if (!hasVisibleStats(mergedStats)) continue;
      sideEffectDisplays.push({
        type: displayType,
        title: getSideEffectDisplayTitle(displayType, sideEffect.sides),
        stats: mergedStats,
        rows: statsToDisplayRows(mergedStats, damageTypeIcons, defaultCritDamage),
      });
    }
  }
  return [...baseDisplays, ...sideEffectDisplays];
}
function getItemDetailStatDisplays(def, damageTypeIcons, defaultCritDamage = 100, options) {
  const displays = getTriggerEffectDisplays(def.triggerTypeEffects, damageTypeIcons, defaultCritDamage, {
    triggerPointSideEffects: def.triggerPointSideEffects,
    triggerPoints: options?.triggerPoints,
    hideTriggerPointSideEffectStats: def.hideTriggerPointSideEffectStats,
  });
  const periodicStaminaCost = def.battlePeriodicEffects?.staminaCost;
  if (periodicStaminaCost) {
    displays.push(createCostDisplay(t("ui.itemPopover.periodicEffect"), { staminaCost: periodicStaminaCost }));
  }
  const loopStaminaCost = def.onLoopComplete?.staminaCost;
  const loopManaCost = def.onLoopComplete?.manaCost;
  const loopPlayerStatusCosts = def.onLoopComplete?.playerStatusCosts;
  if (loopStaminaCost || loopManaCost || loopPlayerStatusCosts?.length) {
    displays.push(
      createCostDisplay(t("ui.itemPopover.loopEffect"), {
        staminaCost: loopStaminaCost,
        manaCost: loopManaCost,
        playerStatusCosts: loopPlayerStatusCosts,
      }),
    );
  }
  return displays;
}
function createCostDisplay(title, costs) {
  const rows = [];
  const stats = {};
  if (costs.staminaCost) {
    stats.staminaCost = costs.staminaCost;
    rows.push({
      key: "staminaCost",
      label: t("ui.itemPopover.statStaminaCost"),
      value: costs.staminaCost,
      color: "text-yellow-400",
    });
  }
  if (costs.manaCost) {
    stats.manaCost = costs.manaCost;
    rows.push({
      key: "manaCost",
      label: t("ui.itemPopover.statManaCost"),
      value: costs.manaCost,
      color: "text-blue-400",
    });
  }
  if (costs.playerStatusCosts?.length) {
    stats.playerStatusCosts = costs.playerStatusCosts.map((cost) => ({ ...cost }));
    for (const cost of costs.playerStatusCosts) {
      if (!cost?.type || !Number.isFinite(cost.stacks) || cost.stacks <= 0) continue;
      rows.push({
        key: `playerStatusCost:${cost.type}`,
        label: t("ui.itemPopover.statPlayerStatusCost", { status: getPlayerStatusName(cost.type) }),
        value: cost.stacks,
        color: "text-purple-400",
      });
    }
  }
  return {
    type: "circle",
    title,
    stats,
    rows,
  };
}
function getSideEffectDisplayTitle(type, sides) {
  const baseTitle = type === "circle" ? t("ui.itemPopover.attrTitleCircle") : type === "diamond" ? t("ui.itemPopover.attrTitleDiamond") : t("ui.itemPopover.attrTitle");
  const sideLabels = [...new Set(sides.map((side) => getSideLabel(side)).filter(Boolean))];
  return sideLabels.length > 0 ? `${baseTitle} · ${sideLabels.join(" / ")}` : baseTitle;
}
function getSideLabel(side) {
  switch (side) {
    case 0:
      return t("curse.sides.top");
    case 1:
      return t("curse.sides.right");
    case 2:
      return t("curse.sides.bottom");
    case 3:
      return t("curse.sides.left");
    default:
      return "";
  }
}
const isMacOS = navigator.userAgent.includes("Mac");
const __vite_glob_0_1005 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAgMAAAAhHED1AAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAAAlQTFRFAAAA/////wAAzV63nAAAAAN0Uk5TAP//RFDWIQAABAFJREFUeJzt2k1y1DAQBWCFqtmw5xKcghuQBUOx5Cg5CiuKYrLgCJyCS7BnQxVg2bLUP6/bbUcpJiAvGMh4vqhfyy7G0k1yjtPt96/p2cd33jk3znsvXqUMfErf7g4B0+cLkH68PwCcblMFnDGYwM2bRID0djdwTgz4ZSVpAXMBBDCLsIBlAASwijCA3AEBGJ0wgDIAChhDwEBJgAM4BQysA2AAbgQE6gAYgIcAgTVCAcAhIGCZhBqAMSKgVZAuiQKoBgS0Cn5+mf54/mH9J6oBAK2C3/fzy+f6FqgBAK2CeQB0CKAGALQKLuW1DgHUAIA6i0oFKb2sv1jXoIEWwdTD5fBq0ECLYK2AdFJfkhqoEdQK3BAU0CooPciHE4ICVBPz4YSgAHYhrYcTggNc2g+dK1IBdRYswHl5sWezBMSFMI1nfm0pyhAk0DKcP3guI2mADEEC/FKeufwX+5KWQIsgf27m8lCOALmLAJApCoDfDgvn3tcEQG6HE1A4fmcVKfYGWhPywAuX42wzSaQogJahCYgUOUAyfESAt4EDJEMC5IlAAJ6iC5RIdwCkCTbA29AZIF20Ad6GvgDtogOwPvYFaBcdgPWxL0C76ACsj30B2kUHYH28LoBNAw+gE+G6ADaPPIDOpOsC2ET0ADoV/zGAzWQPoHN5AAzg15ILkKtpAAPoDfBboguQm+IABnB1wIOvBX2QL13m8Z8A5HnQTqB9e38YcHHP8d5sTzCOAvUZylGgPgY6CswhuBluAPVJ1mFgqsGvwLkal998en2/joQcpCr7fsBqFwAZVQyQg4sB5CznLQcgE4j/NzwKkP6JCKJADUFGEAXqafY7PlBDkBFEgRqCjCAMlPPMNzaBUoMaQBhYTrR+HgFyCqqHuwDjGMAABjCAAQxgAAMYwAAGMIABPD0AfUE0DvwQZgAD2AmQR4z2kukADgHqkZl10EfVTxSgj5opEL4pXi8QvproM+/rAsJzma44/BWArdowIDgVHxEIziS26tIXCE4EtvDUFwj2ka1cdQZCfeSrf52BUB/54tsBgC8fciDURw8ItYGvP/YGAm0Qa7gCCKQoVkB7A4E2iEVguWi7naJYBJbAZopyHbw7sJmiXIaWwGaKciFdrXxvpSgX0hWwEYLaS6CAjRDUSrwCNkJQewn06r8fgtpLoAE3BL2dQgNuCHozggbcEPR2Cg24IejtFABwQgA7SgDghAD2YwDAqQFsCEGAWQPaE4MAswa0owQBZg1oSwsEjBrgrh4IGHMJbsqBAB4C3laEARgj3pSDARgj3hVkAP6mhQAAhmBsS7IAb+9KCJCNMHd2mYDeAr4XYEXY+6psgHbC2ZflAE3w9nV5wJqku6/sD2kx5x+dtDKGAAAAAElFTkSuQmCC";
const _hoisted_1$3 = ["data-item-id"];
const _hoisted_2$3 = {
  key: 1,
  class: "popover-pin-badge absolute -top-3 -left-3 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-white/50 bg-pink-800 shadow-lg shadow-black/30",
};
const _hoisted_3$3 = {
  key: 2,
  class: "absolute inset-0 rounded-lg overflow-hidden pointer-events-none",
};
const _hoisted_4$3 = {
  key: 0,
  class: "absolute top-0 left-3 right-3 h-[2px] overflow-hidden",
};
const _hoisted_5$3 = {
  key: 7,
  class: "relative z-[1] p-3",
};
const _hoisted_6$3 = { class: "flex items-center gap-3" };
const _hoisted_7$3 = { class: "flex-1 min-w-0" };
const _hoisted_8$3 = { class: "flex items-center" };
const _hoisted_9$3 = ["title"];
const _hoisted_10$3 = ["disabled", "title"];
const _hoisted_11$3 = ["disabled", "title"];
const _hoisted_12$3 = ["src"];
const _hoisted_13$3 = { class: "flex flex-col justify-center gap-0.5 mt-1" };
const _hoisted_14$2 = { class: "flex items-center gap-2" };
const _hoisted_15$2 = { class: "text-sm text-slate-400" };
const _hoisted_16$2 = { class: "shrink-0 p-1 bg-slate-900/50 rounded border border-slate-700/50" };
const _hoisted_17$2 = {
  key: 1,
  class: "trigger-diamond",
};
const _hoisted_18$2 = { class: "relative z-[1] p-4 flex flex-col gap-3" };
const _hoisted_19$2 = { class: "text-sm text-slate-300 leading-relaxed" };
const _hoisted_20$2 = {
  key: 0,
  class: "mt-1.5 flex flex-col gap-0.5",
};
const _hoisted_21$2 = { class: "text-sm text-slate-500 uppercase mb-2 font-semibold tracking-wide" };
const _hoisted_22$2 = { class: "flex flex-col gap-1.5 text-sm" };
const _hoisted_23$2 = { class: "text-slate-400" };
const _hoisted_24$2 = ["src"];
const _hoisted_25$2 = { class: "text-sm text-slate-500 uppercase mb-2 font-semibold tracking-wide" };
const _hoisted_26$2 = { class: "flex flex-col gap-1.5" };
const _hoisted_27$2 = { class: "text-sm text-slate-400" };
const _hoisted_28$2 = { class: "flex flex-col gap-1.5" };
const _hoisted_29$2 = { class: "text-sm text-slate-400" };
const _hoisted_30$2 = { class: "text-sm text-emerald-400 uppercase mb-2 font-semibold tracking-wide" };
const _hoisted_31$2 = { class: "flex flex-col gap-1.5" };
const _hoisted_32$1 = { class: "text-sm text-purple-400 uppercase mb-2 font-semibold tracking-wide" };
const _hoisted_33$1 = { class: "flex items-center gap-2.5 flex-wrap" };
const _hoisted_34$1 = ["onClick"];
const _hoisted_35$1 = ["src"];
const _hoisted_36$1 = { class: "text-sm text-purple-400 uppercase mb-2 font-semibold tracking-wide" };
const _hoisted_37$1 = { class: "flex items-center gap-2.5 flex-wrap" };
const _hoisted_38$1 = ["onClick"];
const _hoisted_39$1 = ["src"];
const _hoisted_40$1 = {
  key: 6,
  class: "flex items-center flex-wrap gap-2",
};
const _hoisted_41$1 = {
  key: 7,
  class: "px-2.5 py-2 bg-slate-800/40 rounded border border-slate-700/40",
};
const _hoisted_42$1 = { class: "flex flex-col gap-1.5" };
const _hoisted_43$1 = ["src"];
const _hoisted_44$1 = { class: "text-slate-400 flex flex-wrap item-center" };
const _hoisted_45$1 = { key: 8 };
const _hoisted_46$1 = { class: "text-sm text-slate-500 leading-relaxed" };
const _hoisted_47$1 = ["data-tutorial-craft-results"];
const _hoisted_48$1 = { class: "text-md" };
const _hoisted_49$1 = {
  key: 1,
  class: "text-md text-cyan-400/80 font-semibold px-2 py-1",
};
const _hoisted_50$1 = ["onClick"];
const _hoisted_51$1 = ["src"];
const _hoisted_52$1 = { class: "absolute top-[100%] translate-y-2 left-0 right-0 flex items-start justify-between gap-3 text-sm select-none" };
const _hoisted_53$1 = { class: "flex min-w-0 flex-col items-start gap-1.5" };
const _hoisted_54$1 = ["title"];
const _hoisted_55$1 = { class: "text-sm text-slate-200" };
const _hoisted_56$1 = { class: "text-sm text-slate-200" };
const _hoisted_57$1 = { class: "flex items-center gap-1.5 px-2 py-0.5 bg-slate-800/80 border border-slate-600/50 rounded hover:border-slate-500 transition-colors" };
const _hoisted_58$1 = { class: "text-sm font-semibold text-slate-200" };
const _hoisted_59$1 = {
  key: 1,
  class: "flex items-center gap-1.5 rounded border border-yellow-600/50 bg-slate-800/80 px-2.5 pb-1.5 pt-1",
};
const _hoisted_60$1 = { class: "text-sm text-yellow-400" };
const _hoisted_61$1 = { class: "text-sm text-yellow-200" };
const _hoisted_62$1 = {
  key: 2,
  class: "text-sm text-slate-200 max-w-[min(18rem,70%)] text-left leading-snug flex flex-col gap-0.5",
};
const _hoisted_63$1 = {
  key: 3,
  class: "flex items-center gap-1.5 text-sm text-slate-200 whitespace-nowrap",
};
const _hoisted_64$1 = ["src"];
const _hoisted_65$1 = {
  key: 1,
  class: "px-1.5 py-0.5 text-[0.625rem] font-mono font-semibold text-slate-200 bg-slate-700/80 border border-slate-500/50 rounded",
};
const _hoisted_66$1 = { class: "flex items-center gap-1.5 text-sm text-slate-200 whitespace-nowrap" };
const _hoisted_67$1 = ["src"];
const OFFSET = 40;
const OFFSET_LEFT = 40;
const CRAFT_PANEL_MIN_WIDTH = 128;
const CRAFT_PANEL_HIGHLIGHT_EXTRA = 8;
const _sfc_main$3 = /* @__PURE__ */ defineComponent({
  __name: "ItemPopover",
  props: {
    item: {},
    show: { type: Boolean },
    position: {},
    buffedStats: {},
    ownedItemIds: {},
    characterId: {},
    canSwitch: { type: Boolean },
    switchList: {},
    switchIndex: {},
    pinned: { type: Boolean },
    pinKey: {},
    pinDelayMs: {},
    source: {},
    goldAmount: {},
    goldBonuses: {},
    itemStatuses: {},
    itemCurses: {},
    showBagDragModifierHint: { type: Boolean },
    highlightCraftResults: { type: Boolean },
    showCraftableResults: { type: Boolean, default: true },
    showRecipeMaterials: { type: Boolean },
    quickActionHint: {},
    highlightedShopItemIds: { default: () => [] },
    highlightableShopItemIds: { default: () => [] },
    luckyShopUnlocked: { type: Boolean, default: false },
    luckyShopSelectedItemId: { default: null },
    luckyShopCandidateItemIds: { default: () => [] },
  },
  emits: ["popover-enter", "popover-leave", "pin-ready", "switch", "close", "toggle-highlight-item", "toggle-lucky-item"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const props = __props;
    const gameFlowStore = useGameFlowStore();
    const playerStore = usePlayerStore();
    const settingStore = useSettingStore();
    const effectivePinDelayMs = computed(() => props.pinDelayMs ?? resolveItemPopoverPinDelayMs(settingStore.itemPopoverPinDelay));
    const bagDragModifierHintText = computed(() => {
      if (!props.showBagDragModifierHint) return "";
      return t(isMacOS ? "ui.itemPopover.bagDragHintCmd" : "ui.itemPopover.bagDragHintAlt");
    });
    const footerHintTexts = computed(() => {
      const hints = [];
      if (bagDragModifierHintText.value) hints.push(bagDragModifierHintText.value);
      return hints;
    });
    const quickActionHintText = computed(() => {
      if (props.quickActionHint === "shop-buy") return t("ui.itemPopover.quickBuyHint");
      if (props.quickActionHint === "reward-pickup") return t("ui.itemPopover.quickPickupHint");
      if (props.quickActionHint === "reward-use") return t("ui.itemPopover.quickUseHint");
      if (props.quickActionHint === "reward-sell") return t("ui.itemPopover.quickSellHint");
      return "";
    });
    const quickActionUsesMouseHint = computed(() => props.quickActionHint === "shop-buy" || props.quickActionHint === "reward-pickup");
    const quickActionKeyboardKey = computed(() => {
      if (props.quickActionHint === "reward-use") return "E";
      if (props.quickActionHint === "reward-sell") return "Q";
      return "";
    });
    const emit = __emit;
    const viewStack = ref([]);
    const showCraftTreeView = ref(false);
    const lockedPopoverPosition = ref(null);
    let suppressMouseLeaveUntil = 0;
    const displayItemId = computed(() => {
      if (viewStack.value.length > 0) return viewStack.value[viewStack.value.length - 1];
      return props.item?.id || "";
    });
    const displayDef = computed(() => {
      return displayItemId.value ? ItemDatabase[displayItemId.value] || null : null;
    });
    const displayModPackName = computed(() => {
      if (!displayItemId.value) return "";
      return getWorkshopItemModName(displayItemId.value) ?? "";
    });
    const showShopHighlightAction = computed(() => props.highlightableShopItemIds.length > 0);
    const isDisplayItemShopHighlighted = computed(() => props.highlightedShopItemIds.includes(displayItemId.value));
    const canDisplayItemShopHighlight = computed(() => props.highlightableShopItemIds.includes(displayItemId.value));
    const showLuckyShopAction = computed(() => props.luckyShopUnlocked && props.luckyShopCandidateItemIds.length > 0);
    const isDisplayItemLuckyShopSelected = computed(() => props.luckyShopSelectedItemId === displayItemId.value);
    const canDisplayItemLuckyShop = computed(() => props.luckyShopCandidateItemIds.includes(displayItemId.value));
    const isViewingDerived = computed(() => viewStack.value.length > 0);
    const showCraftTreeAction = computed(() => isCraftTreeAvailable(displayItemId.value, (itemId) => isCraftRecipeItemEligible(itemId, props.characterId)));
    function openCraftTreeView() {
      suppressTransientMouseLeave();
      const rect = popoverRef.value?.getBoundingClientRect();
      if (rect) {
        lockedPopoverPosition.value = {
          x: rect.left,
          y: rect.top,
          useCraftTransform: false,
        };
      } else {
        lockedPopoverPosition.value = {
          x: adjustedPosition.value.x,
          y: adjustedPosition.value.y,
          useCraftTransform: !!adjustedPosition.value.isCraft,
        };
      }
      showCraftTreeView.value = true;
    }
    function closeCraftTreeView() {
      suppressTransientMouseLeave();
      showCraftTreeView.value = false;
      lockedPopoverPosition.value = null;
    }
    function toggleCraftTreeView() {
      if (!showCraftTreeAction.value) return;
      if (showCraftTreeView.value) {
        closeCraftTreeView();
      } else {
        openCraftTreeView();
      }
    }
    function handleCraftTreeItemClick(itemId) {
      closeCraftTreeView();
      navigateToCraft(itemId);
    }
    function toggleDisplayItemShopHighlight() {
      if (!displayItemId.value) return;
      emit("toggle-highlight-item", displayItemId.value);
    }
    function toggleDisplayItemLuckyShop() {
      if (!displayItemId.value) return;
      emit("toggle-lucky-item", displayItemId.value);
    }
    const craftableResults = computed(() => {
      const id = displayItemId.value;
      if (!id) return [];
      return getCraftResultIdsByIngredient(id)
        .filter((resultId) => {
          const recipe = resolveCraftRecipe(resultId);
          if (!recipe) return false;
          return isCraftRecipeAvailable(resultId, props.characterId);
        })
        .map((resultId) => ItemDatabase[resultId])
        .filter((item) => !!item);
    });
    const showCraftableResults = computed(() => props.showCraftableResults !== false);
    const shouldTrackIngredientOwnership = computed(() => Array.isArray(props.ownedItemIds));
    const shouldShowCraftPanel = computed(() => !showCraftTreeView.value && (isViewingDerived.value || (showCraftableResults.value && craftableResults.value.length > 0)));
    function navigateToCraft(itemId) {
      suppressTransientMouseLeave();
      viewStack.value = [...viewStack.value, itemId];
    }
    function goBack() {
      suppressTransientMouseLeave();
      viewStack.value = viewStack.value.slice(0, -1);
    }
    function suppressTransientMouseLeave() {
      suppressMouseLeaveUntil = Date.now() + 160;
    }
    function handlePopoverMouseLeave() {
      if (Date.now() < suppressMouseLeaveUntil) return;
      emit("popover-leave");
    }
    const popoverRef = ref(null);
    const craftPanelRef = ref(null);
    const popoverSize = ref({ width: 0, height: 0 });
    const craftPanelMeasuredWidth = ref(0);
    let popoverResizeObserver = null;
    function updatePopoverSize() {
      const rect = popoverRef.value?.getBoundingClientRect();
      if (rect) {
        popoverSize.value = { width: rect.width, height: rect.height };
      }
      craftPanelMeasuredWidth.value = craftPanelRef.value?.getBoundingClientRect().width ?? 0;
    }
    function disconnectPopoverResizeObserver() {
      popoverResizeObserver?.disconnect();
      popoverResizeObserver = null;
    }
    function observePopoverSize() {
      disconnectPopoverResizeObserver();
      if (typeof ResizeObserver === "undefined") return;
      const popoverEl = popoverRef.value;
      if (!popoverEl) return;
      popoverResizeObserver = new ResizeObserver(() => {
        updatePopoverSize();
      });
      popoverResizeObserver.observe(popoverEl);
      if (craftPanelRef.value) popoverResizeObserver.observe(craftPanelRef.value);
    }
    const nextSwitchItem = computed(() => {
      if (!props.switchList || props.switchList.length <= 1) return null;
      const nextIndex = ((props.switchIndex || 0) + 1) % props.switchList.length;
      return props.switchList[nextIndex];
    });
    const craftPanelExtraWidth = computed(() => {
      if (!shouldShowCraftPanel.value) return 0;
      const width = craftPanelMeasuredWidth.value > 0 ? craftPanelMeasuredWidth.value : CRAFT_PANEL_MIN_WIDTH;
      return props.highlightCraftResults ? width + CRAFT_PANEL_HIGHLIGHT_EXTRA : width;
    });
    const adjustedPosition = computed(() => {
      const { left, right, top, isCraft, offset: customOffset, anchorBottom, fixedHorizontal } = props.position;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const popoverWidth = popoverSize.value.width;
      const popoverHeight = popoverSize.value.height;
      const totalWidth = popoverWidth + craftPanelExtraWidth.value;
      const hOffset = customOffset ?? OFFSET;
      const hOffsetLeft = customOffset ?? OFFSET_LEFT;
      let finalX = 0;
      let finalY = top;
      const getFixedHorizontalPosition = () => {
        if (!fixedHorizontal) return null;
        return fixedHorizontal.align === "left" ? fixedHorizontal.edge : fixedHorizontal.edge - totalWidth;
      };
      if (isCraft) {
        finalX = getFixedHorizontalPosition() ?? left;
        finalY = top - 8;
        if (!fixedHorizontal && finalX + totalWidth > viewportWidth) {
          finalX = Math.max(10, viewportWidth - totalWidth - 10);
        }
      } else {
        const fixedX = getFixedHorizontalPosition();
        if (fixedX !== null) {
          finalX = fixedX;
        } else {
          const leftX = left - totalWidth - hOffsetLeft;
          const fitsOnRight = right + totalWidth + hOffset <= viewportWidth;
          const fitsOnLeft = leftX >= 10;
          if (!fitsOnRight && fitsOnLeft) {
            finalX = leftX;
          } else {
            finalX = right + hOffset;
          }
        }
        if (anchorBottom) {
          finalY = top - popoverHeight;
          if (finalY < 10) finalY = 10;
        } else if (top + popoverHeight > viewportHeight) {
          finalY = Math.max(10, viewportHeight - popoverHeight - 10);
        }
      }
      finalX = Math.max(10, finalX);
      if (fixedHorizontal) {
        finalX = Math.min(finalX, Math.max(10, viewportWidth - totalWidth - 10));
      }
      if (!isCraft) {
        finalY = Math.max(10, finalY);
      }
      return { x: finalX, y: finalY, isCraft: !!isCraft };
    });
    const shapeCells = computed(() => {
      const def = displayDef.value;
      if (!def) return [];
      return getItemShapeCells(def);
    });
    const shapeSize = computed(() => {
      return getShapeSize(shapeCells.value);
    });
    const previewTileSize = computed(() => {
      const maxDim = shapeSize.value.h;
      if (maxDim <= 2) return 20;
      if (maxDim <= 3) return 14;
      return 8;
    });
    function getPopoverStyle() {
      const position =
        showCraftTreeView.value && lockedPopoverPosition.value
          ? lockedPopoverPosition.value
          : {
              x: adjustedPosition.value.x,
              y: adjustedPosition.value.y,
              useCraftTransform: !!adjustedPosition.value.isCraft,
            };
      const boxShadow = showCraftTreeView.value
        ? "0 0 30px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(100, 116, 139, 0.35)"
        : `0 0 30px rgba(0, 0, 0, 0.8), 0 0 0 1px ${rarityStyle.value.border}, 0 0 20px ${rarityStyle.value.glow}`;
      return {
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: position.useCraftTransform ? "translateY(-100%)" : void 0,
        boxShadow,
      };
    }
    function getPreviewCellStyle(cell) {
      return {
        ...getCellTranslateStyle(cell.x, cell.y, previewTileSize.value),
        borderColor: "rgba(100, 116, 139, 0.3)",
      };
    }
    function getPreviewTriggerStyle(tp) {
      return getTranslateStyle(tp.lx, tp.ly, {
        transform: composeTransforms("translate(-50%, -50%)"),
      });
    }
    function getPreviewBuffStyle(bp) {
      return getTranslateStyle(bp.lx, bp.ly, {
        width: previewTileSize.value * 0.35,
        height: previewTileSize.value * 0.35,
        opacity: 0.5,
        transform: composeTransforms("translate(-50%, -50%)"),
      });
    }
    const triggerPoints = computed(() => {
      const def = displayDef.value;
      if (!def) return [];
      const tps = getItemTriggerPoints(def);
      const half = previewTileSize.value / 2;
      return tps.map((tp) => {
        let lx = tp.x * previewTileSize.value + half;
        let ly = tp.y * previewTileSize.value + half;
        if (tp.side === 0) ly -= half;
        else if (tp.side === 1) lx += half;
        else if (tp.side === 2) ly += half;
        else if (tp.side === 3) lx -= half;
        return { ...tp, lx, ly };
      });
    });
    const buffSymbols = {
      star: "☆",
      diamond: "◇",
      circle: "○",
    };
    const buffPoints = computed(() => {
      const def = displayDef.value;
      if (!def) return [];
      const bps = getItemBuffPoints(def);
      const half = previewTileSize.value / 2;
      return bps.map((bp) => ({
        ...bp,
        lx: bp.x * previewTileSize.value + half,
        ly: bp.y * previewTileSize.value + half,
        symbol: buffSymbols[bp.buffType] || "?",
      }));
    });
    const buffInfo = computed(() => {
      const def = displayDef.value;
      if (!def || !def.buffs || def.type === "medium") return {};
      const result = {};
      for (const buffType of ["star", "diamond", "circle"]) {
        const buff = def.buffs[buffType];
        if (buff) {
          if (buff.addDamage !== void 0) result.addDamage = buff.addDamage;
          if (buff.targetType) result.targetType = buff.targetType;
          if (buff.targetTag) result.targetTag = buff.targetTag;
          if (buff.healOnHit !== void 0) result.healOnHit = buff.healOnHit;
          if (Object.keys(result).length > 0) break;
        }
      }
      return result;
    });
    const displayEffectDescription = computed(() => {
      const def = displayDef.value;
      if (!def) return "";
      if (!isViewingDerived.value && def.id === "gold_pouch" && props.goldAmount) {
        return t("ui.itemPopover.goldPouchEffect", { amount: props.goldAmount });
      }
      return itemT(def.id, "effect");
    });
    const goldBonusLines = computed(() => {
      const def = displayDef.value;
      if (!def || isViewingDerived.value || def.id !== "gold_pouch") return [];
      const bonuses = props.goldBonuses;
      if (!bonuses || bonuses.length === 0) return [];
      return bonuses.map((bonus) => t("ui.itemPopover.goldBonusLine", { source: bonus.source, percent: bonus.percent }));
    });
    const consumableUsageLabel = computed(() => {
      const def = displayDef.value;
      if (!def || def.type !== "consumable") return "";
      return getConsumableUsageName(def.consumableUsage || "always");
    });
    const consumableUsageStyle = computed(() => {
      const def = displayDef.value;
      if (!def || def.type !== "consumable") return "";
      return getConsumableUsageStyle(def.consumableUsage || "always");
    });
    const itemRarity = computed(() => {
      return displayDef.value?.rarity || "common";
    });
    const rarityStyle = computed(() => getRarityPopoverStyle(itemRarity.value));
    const isHighRarity = computed(() => itemRarity.value === "legendary" || itemRarity.value === "mythic");
    const mergedBuffsReceived = computed(() => {
      const raw = props.buffedStats;
      if (!raw) return [];
      const totalCountMap = /* @__PURE__ */ new Map();
      const typeCountMap = /* @__PURE__ */ new Map();
      for (const key of TRIGGER_TYPES) {
        const list = raw[key]?.buffsReceived;
        if (!Array.isArray(list) || list.length === 0) continue;
        const seenInType = /* @__PURE__ */ new Set();
        for (const text of list) {
          totalCountMap.set(text, (totalCountMap.get(text) || 0) + 1);
          if (!seenInType.has(text)) {
            seenInType.add(text);
            typeCountMap.set(text, (typeCountMap.get(text) || 0) + 1);
          }
        }
      }
      return Array.from(totalCountMap.entries()).map(([text, totalCount]) => {
        const triggerTypeCount = typeCountMap.get(text) || 1;
        const count = Math.round(totalCount / triggerTypeCount);
        return count > 1 ? `[${count}×] ${text}` : text;
      });
    });
    const triggerEffectDisplays = computed(() => {
      const def = displayDef.value;
      if (!def) return [];
      const displays = getTriggerEffectDisplays(def.triggerTypeEffects, DAMAGE_TYPE_ICONS, DEFAULT_CRIT_DAMAGE, {
        triggerPointSideEffects: def.triggerPointSideEffects,
        triggerPoints: triggerPoints.value,
        hideTriggerPointSideEffectStats: def.hideTriggerPointSideEffectStats,
      });
      const hasDoubleStaminaCurse = !isViewingDerived.value && (props.itemCurses?.some((c) => c.type === "double_stamina") ?? false);
      function applyGoldCritBonus(resultDisplays) {
        if (!def?.triggerTypeEffects) return;
        const hasGoldCrit = Object.values(def.triggerTypeEffects).some((s) => s?.goldAsCritDamage);
        if (hasGoldCrit && playerStore.gold > 0) {
          for (const display of resultDisplays) {
            const stats = def.triggerTypeEffects[display.type];
            if (stats?.goldAsCritDamage) {
              const critRow = display.rows.find((r) => r.key === "critDamage");
              if (critRow) {
                const baseCritDamage = stats.critDamage ?? DEFAULT_CRIT_DAMAGE;
                critRow.value = `${100 + baseCritDamage + playerStore.gold}%`;
              }
            }
          }
        }
      }
      function applyCritDamageStackBonus(resultDisplays) {
        const item = props.item;
        if (!item?.uid || !def?.triggerTypeEffects) return;
        const hasCritStack = Object.values(def.triggerTypeEffects).some((s) => s?.critDamageStack);
        if (!hasCritStack) return;
        const battleValue = gameFlowStore.counterValues?.get(item.uid);
        const accumulated = battleValue ?? item.persistentCount;
        if (accumulated !== void 0 && accumulated > 0) {
          const targetDisplay = resultDisplays.find((d) => Object.entries(def.triggerTypeEffects).some(([type, s]) => s?.critDamageStack && d.type === type));
          if (targetDisplay) {
            targetDisplay.rows.push({
              key: "critDamageBonus",
              label: t("ui.itemPopover.critDamageBonus"),
              value: `+${accumulated}`,
              color: "text-red-400",
            });
          }
        }
      }
      function applyCounterDisplayBonus(resultDisplays) {
        const item = props.item;
        if (!item?.uid || !def?.counterDisplay) return;
        if (def.triggerTypeEffects && Object.keys(def.triggerTypeEffects).length > 0) return;
        const persistentCount = item.persistentCount ?? def.initialPersistentCount;
        if (persistentCount === void 0) return;
        const primaryValue = (() => {
          const config = def.counterDisplay;
          if (config.mode !== "modulo_cycle") return persistentCount;
          const cycle = Math.max(1, Math.trunc(config.cycle || 1));
          const moduloValue = ((persistentCount % cycle) + cycle) % cycle;
          if (moduloValue === 0 && persistentCount > 0 && config.showCycleOnZero !== false) return cycle;
          return moduloValue;
        })();
        const text = def.counterDisplay.template.replace("{count}", String(primaryValue));
        const rows = [
          {
            key: "counterValue",
            label: t("ui.itemPopover.currentValue"),
            value: text,
            color: def.counterDisplay.color || "text-emerald-400",
          },
        ];
        const secondary = def.counterDisplay.secondary;
        if (secondary?.mode === "floor_division") {
          const divisor = Math.max(1, Math.trunc(secondary.divisor || 1));
          const rawSecondary = Math.floor(persistentCount / divisor);
          const secondaryValue = secondary.maxCount !== void 0 ? Math.min(rawSecondary, Math.max(0, Math.trunc(secondary.maxCount))) : rawSecondary;
          rows.push({
            key: "secondaryCounterValue",
            label: t("ui.itemPopover.accumulatedValue"),
            value: secondary.template.replace("{count}", String(secondaryValue)),
            color: secondary.color || "text-sky-300",
          });
        }
        resultDisplays.push({
          type: "self",
          title: t("ui.itemPopover.counterStatus"),
          stats: {},
          rows,
        });
      }
      function applyPeriodicEffects(resultDisplays) {
        const periodicStaminaCost = def?.battlePeriodicEffects?.staminaCost;
        const loopStaminaCost = def?.onLoopComplete?.staminaCost;
        const loopManaCost = def?.onLoopComplete?.manaCost;
        const loopPlayerStatusCosts = def?.onLoopComplete?.playerStatusCosts;
        if (periodicStaminaCost || loopStaminaCost || loopManaCost || loopPlayerStatusCosts?.length) {
          const title = periodicStaminaCost ? t("ui.itemPopover.periodicEffect") : t("ui.itemPopover.loopEffect");
          const rows = [];
          const stats = {};
          const staminaCost = periodicStaminaCost || loopStaminaCost || 0;
          if (staminaCost) {
            stats.staminaCost = staminaCost;
            rows.push({
              key: "staminaCost",
              label: t("ui.itemPopover.statStaminaCost"),
              value: staminaCost,
              color: "text-yellow-400",
            });
          }
          if (loopManaCost) {
            stats.manaCost = loopManaCost;
            rows.push({
              key: "manaCost",
              label: t("ui.itemPopover.statManaCost"),
              value: loopManaCost,
              color: "text-sky-400",
            });
          }
          if (loopPlayerStatusCosts?.length) {
            stats.playerStatusCosts = loopPlayerStatusCosts;
            for (const cost of loopPlayerStatusCosts) {
              if (!cost?.type || !Number.isFinite(cost.stacks) || cost.stacks <= 0) continue;
              rows.push({
                key: `playerStatusCost:${cost.type}`,
                label: t("ui.itemPopover.statPlayerStatusCost", { status: getPlayerStatusName(cost.type) }),
                value: cost.stacks,
                color: "text-purple-400",
              });
            }
          }
          resultDisplays.push({
            type: "circle",
            title,
            stats,
            rows,
          });
        }
      }
      function applyPostProcessing(resultDisplays) {
        applyCritDamageStackBonus(resultDisplays);
        applyCounterDisplayBonus(resultDisplays);
        applyGoldCritBonus(resultDisplays);
        applyPeriodicEffects(resultDisplays);
      }
      const buffedByType = isViewingDerived.value ? void 0 : props.buffedStats;
      if (buffedByType) {
        const result = displays.map((display) => {
          const statsForType = buffedByType[display.type];
          const baseStats = def.triggerTypeEffects?.[display.type];
          const buffedRows = mergeBuffedStatRows(display.rows, baseStats, statsForType, {
            defaultCritDamage: DEFAULT_CRIT_DAMAGE,
            hasDoubleStaminaCurse,
          });
          if (display.type === "circle" || (displays.length === 1 && display.type === "self")) {
            const bi = buffInfo.value;
            if (bi.healOnHit !== void 0) {
              buffedRows.push({
                key: "healOnHit",
                label: t("ui.itemPopover.enchantEffect"),
                value: t("ui.itemPopover.healOnHitDesc", { value: bi.healOnHit }),
                color: "text-pink-400",
              });
            }
          }
          return {
            ...display,
            rows: buffedRows,
          };
        });
        applyPostProcessing(result);
        return result;
      }
      if (hasDoubleStaminaCurse) {
        const result = displays.map((display) => ({
          ...display,
          rows: display.rows.map((row) => {
            if (row.key === "staminaCost" && typeof row.value === "number") {
              return { ...row, value: `${row.value * 2}(${row.value}×2)`, color: "text-red-400" };
            }
            return row;
          }),
        }));
        applyPostProcessing(result);
        return result;
      }
      applyPostProcessing(displays);
      return displays;
    });
    const statusDisplayNameToKey = computed(() => {
      const result = {};
      const registerStatusName = (key, fallbackName, namespace) => {
        result[fallbackName] = key;
        const translatedKey = `status.${namespace}.${key}.name`;
        if (te(translatedKey)) {
          result[t(translatedKey)] = key;
        }
      };
      for (const [key, name] of Object.entries(PLAYER_STATUS_NAMES)) {
        registerStatusName(key, name, "player");
      }
      for (const [key, name] of Object.entries(ENEMY_STATUS_NAMES)) {
        if (!result[name]) {
          result[name] = key;
        }
        registerStatusName(key, name, "enemy");
      }
      return result;
    });
    function getStatusColor(key) {
      return getStatusTextColor(key);
    }
    const relatedStatusDescriptions = computed(() => {
      const effectText = displayEffectDescription.value;
      if (!effectText) return [];
      const regex = /!\[([^\]]+)\]/g;
      const seen = /* @__PURE__ */ new Set();
      const result = [];
      let match;
      while ((match = regex.exec(effectText)) !== null) {
        const displayName = match[1];
        const key = statusDisplayNameToKey.value[displayName] || resolveWorkshopStatusIdFromDisplayName(displayName) || displayName;
        if (seen.has(key)) continue;
        seen.add(key);
        const desc = getStatusTooltipDescription(key);
        if (!desc) continue;
        const icon = PLAYER_STATUS_ICONS[key] || ENEMY_STATUS_ICONS[key] || void 0;
        result.push({ key, name: displayName, desc, icon, color: getStatusColor(key) });
      }
      return result;
    });
    const recipeIngredients = computed(() => {
      const id = displayItemId.value;
      if (!id) return [];
      return resolveCraftRecipe(id) ?? [];
    });
    const shouldShowRecipeIngredients = computed(() => {
      if (recipeIngredients.value.length === 0) return false;
      return props.showRecipeMaterials === true || props.position.isCraft || isViewingDerived.value;
    });
    const requiredCounts = computed(() => {
      const counts = /* @__PURE__ */ new Map();
      recipeIngredients.value.forEach((id) => {
        const count = counts.get(id) || 0;
        counts.set(id, count + 1);
      });
      return counts;
    });
    const ownedCounts = computed(() => {
      const counts = /* @__PURE__ */ new Map();
      if (!props.ownedItemIds) return counts;
      props.ownedItemIds.forEach((id) => {
        const count = counts.get(id) || 0;
        counts.set(id, count + 1);
      });
      return counts;
    });
    const ingredientDisplayList = computed(() => {
      const result = [];
      const ownedCountsMap = ownedCounts.value;
      const requiredCountsMap = requiredCounts.value;
      requiredCountsMap.forEach((requiredCount, ingredientId) => {
        const ownedCount = ownedCountsMap.get(ingredientId) || 0;
        for (let i = 0; i < requiredCount; i++) {
          result.push({
            id: ingredientId,
            isOwned: i < ownedCount,
          });
        }
      });
      return result;
    });
    const requiredItemDisplayList = computed(() => {
      const ids = displayDef.value?.requiredItemIds;
      if (!Array.isArray(ids) || ids.length === 0) return [];
      const ownedCountsMap = ownedCounts.value;
      return ids
        .filter((itemId) => typeof itemId === "string" && itemId.length > 0)
        .map((itemId) => ({
          id: itemId,
          isOwned: (ownedCountsMap.get(itemId) || 0) > 0,
        }));
    });
    const shouldShowObtainRequirements = computed(() => requiredItemDisplayList.value.length > 0);
    function getItemTitleColor() {
      return getRarityTextColor(itemRarity.value);
    }
    const displayTags = computed(() => {
      const badges = [];
      const baseTags = displayDef.value?.tags || [];
      const dynamicSources = !isViewingDerived.value && props.item ? (props.item.dynamicTagSources ?? []) : [];
      const dynamicByTag = new Map(dynamicSources.map((source) => [source.tag, source]));
      const tagList = [...baseTags];
      dynamicSources.forEach((source) => {
        if (!tagList.includes(source.tag)) tagList.push(source.tag);
      });
      tagList.forEach((tag) => {
        const source = dynamicByTag.get(tag);
        const label = source ? `${getTagName(tag)}（${itemT(source.sourceItemId, "name")}）` : getTagName(tag);
        badges.push({
          key: source ? `${tag}:${source.sourceUid}` : tag,
          label,
          styleClass: getTagBadgeStyle(tag),
        });
      });
      if (displayDef.value?.type === "relic" && displayDef.value.relicType?.length) {
        displayDef.value.relicType.forEach((relicType) => {
          badges.unshift({
            key: `relicType:${relicType}`,
            label: getRelicTypeName(relicType),
            styleClass: getRelicTypeBadgeStyle(relicType),
          });
        });
      }
      return badges;
    });
    const curseInfoList = computed(() => {
      if (!props.itemCurses || props.itemCurses.length === 0) return [];
      return props.itemCurses.map((curse) => {
        const config = getCurseConfig(curse.type);
        return {
          name: config.name,
          description: getCurseDescription(curse),
          color: config.color,
          bgColor: config.bgColor,
          borderColor: config.borderColor,
        };
      });
    });
    const itemStatusInfoList = computed(() => {
      if (!props.itemStatuses || props.itemStatuses.length === 0) return [];
      return props.itemStatuses.map((status) => {
        switch (status) {
          case "sealed":
            return {
              name: t("ui.itemPopover.sealed"),
              description: t("ui.itemPopover.sealedDesc"),
              color: "text-red-400",
              bgColor: "bg-red-900/20",
              borderColor: "border-red-700/30",
            };
          case "corroded":
            return {
              name: t("ui.itemPopover.corroded"),
              description: t("ui.itemPopover.corrodedDesc"),
              color: "text-green-400",
              bgColor: "bg-green-900/20",
              borderColor: "border-green-700/30",
            };
          default:
            return {
              name: status,
              description: t("ui.itemPopover.unknownStatus"),
              color: "text-gray-400",
              bgColor: "bg-gray-900/20",
              borderColor: "border-gray-700/30",
            };
        }
      });
    });
    function handleKeyDown(e) {
      if (!props.show) return;
      if (e.key === "Escape") {
        e.preventDefault();
        emit("close");
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        emit("switch");
      }
    }
    function handleWindowMouseDown(e) {
      if (!props.show || e.button !== 1) return;
      e.preventDefault();
      emit("close");
    }
    onMounted(() => {
      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("mousedown", handleWindowMouseDown);
      window.addEventListener("resize", updatePopoverSize);
    });
    onUnmounted(() => {
      disconnectPopoverResizeObserver();
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleWindowMouseDown);
      window.removeEventListener("resize", updatePopoverSize);
    });
    watch(
      () => props.item?.id,
      () => {
        viewStack.value = [];
        showCraftTreeView.value = false;
        lockedPopoverPosition.value = null;
      },
    );
    watch(displayItemId, () => {
      showCraftTreeView.value = false;
      lockedPopoverPosition.value = null;
    });
    watch(
      () => [props.show, props.item?.id, effectivePinDelayMs.value],
      async ([show, , pinDelayMs]) => {
        if (!show || pinDelayMs !== 0) return;
        await nextTick();
        if (props.show && effectivePinDelayMs.value === 0) emit("pin-ready");
      },
      { immediate: true },
    );
    watch(
      () => [props.show, props.item?.id, displayItemId.value, props.position.left, props.position.top, props.position.width, shouldShowCraftPanel.value, craftableResults.value.length],
      async ([show]) => {
        if (!show) {
          disconnectPopoverResizeObserver();
          craftPanelMeasuredWidth.value = 0;
          return;
        }
        await nextTick();
        updatePopoverSize();
        observePopoverSize();
      },
      { immediate: true },
    );
    __expose({
      getPopoverElement: () => popoverRef.value,
      toggleCraftTreeView,
    });
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createBlock(
          Transition,
          { name: "popover" },
          {
            default: withCtx(() => [
              __props.show && __props.item
                ? (openBlock(),
                  createElementBlock(
                    "div",
                    {
                      key: 0,
                      ref_key: "popoverRef",
                      ref: popoverRef,
                      "data-id": "item-popover",
                      "data-item-id": __props.item.id,
                      class: normalizeClass([unref(POPOVER_SHELL), __props.pinned ? "pointer-events-auto" : "pointer-events-none"]),
                      style: normalizeStyle(getPopoverStyle()),
                      onMouseenter: _cache[9] || (_cache[9] = ($event) => _ctx.$emit("popover-enter")),
                      onMouseleave: handlePopoverMouseLeave,
                      onMousedown: _cache[10] || (_cache[10] = withModifiers(($event) => emit("close"), ["middle", "prevent", "stop"])),
                    },
                    [
                      effectivePinDelayMs.value > 0
                        ? (openBlock(),
                          createElementBlock(
                            "svg",
                            {
                              key: __props.pinKey,
                              class: "absolute inset-0 w-full h-full pointer-events-none z-20",
                              overflow: "visible",
                            },
                            [
                              createBaseVNode(
                                "rect",
                                {
                                  x: "0",
                                  y: "0",
                                  width: "100%",
                                  height: "100%",
                                  rx: "8",
                                  ry: "8",
                                  fill: "none",
                                  stroke: "rgba(255,255,255,0.25)",
                                  "stroke-width": "1",
                                  pathLength: "100",
                                  "stroke-dasharray": "100",
                                  "stroke-dashoffset": "100",
                                  class: "pin-progress-stroke",
                                  style: normalizeStyle({ animationDuration: `${effectivePinDelayMs.value}ms` }),
                                  onAnimationend: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("pin-ready")),
                                },
                                null,
                                36,
                              ),
                            ],
                          ))
                        : createCommentVNode("", true),
                      __props.pinned ? (openBlock(), createElementBlock("div", _hoisted_2$3, [createVNode(unref(Pin), { class: "icon-12 text-white/90" })])) : createCommentVNode("", true),
                      !showCraftTreeView.value
                        ? (openBlock(),
                          createElementBlock("div", _hoisted_3$3, [
                            createBaseVNode(
                              "div",
                              {
                                class: "absolute inset-0 opacity-40",
                                style: normalizeStyle({
                                  backgroundImage: `repeating-linear-gradient(45deg, ${rarityStyle.value.pattern} 0px, ${rarityStyle.value.pattern} 1px, transparent 1px, transparent 8px), repeating-linear-gradient(-45deg, ${rarityStyle.value.pattern} 0px, ${rarityStyle.value.pattern} 1px, transparent 1px, transparent 8px)`,
                                }),
                              },
                              null,
                              4,
                            ),
                            createBaseVNode(
                              "div",
                              {
                                class: "absolute inset-x-0 top-0 h-20",
                                style: normalizeStyle({
                                  background: `linear-gradient(180deg, ${rarityStyle.value.topGlow} 0%, transparent 100%)`,
                                }),
                              },
                              null,
                              4,
                            ),
                            createBaseVNode(
                              "div",
                              {
                                class: "absolute top-0 left-3 right-3 h-3",
                                style: normalizeStyle({
                                  background: `linear-gradient(90deg, transparent, ${rarityStyle.value.accent}, transparent)`,
                                  boxShadow: `0 2px 2px ${rarityStyle.value.accentGlow}, 0 9px 6px ${rarityStyle.value.accentGlow}`,
                                }),
                              },
                              null,
                              4,
                            ),
                            isHighRarity.value
                              ? (openBlock(), createElementBlock("div", _hoisted_4$3, [...(_cache[11] || (_cache[11] = [createBaseVNode("div", { class: "popover-shimmer" }, null, -1)]))]))
                              : createCommentVNode("", true),
                          ]))
                        : createCommentVNode("", true),
                      !showCraftTreeView.value
                        ? (openBlock(),
                          createElementBlock(
                            "div",
                            {
                              key: 3,
                              class: "absolute top-1.5 left-1.5 w-2.5 h-2.5 pointer-events-none z-[5]",
                              style: normalizeStyle({
                                borderTop: `2px solid ${rarityStyle.value.accent}`,
                                borderLeft: `2px solid ${rarityStyle.value.accent}`,
                                borderTopLeftRadius: "4px",
                                opacity: 0.66,
                              }),
                            },
                            null,
                            4,
                          ))
                        : createCommentVNode("", true),
                      !showCraftTreeView.value
                        ? (openBlock(),
                          createElementBlock(
                            "div",
                            {
                              key: 4,
                              class: "absolute top-1.5 right-1.5 w-2.5 h-2.5 pointer-events-none z-[5]",
                              style: normalizeStyle({
                                borderTop: `2px solid ${rarityStyle.value.accent}`,
                                borderRight: `2px solid ${rarityStyle.value.accent}`,
                                borderTopRightRadius: "4px",
                                opacity: 0.66,
                              }),
                            },
                            null,
                            4,
                          ))
                        : createCommentVNode("", true),
                      !showCraftTreeView.value
                        ? (openBlock(),
                          createElementBlock(
                            "div",
                            {
                              key: 5,
                              class: "absolute bottom-1.5 left-1.5 w-2.5 h-2.5 pointer-events-none z-[5]",
                              style: normalizeStyle({
                                borderBottom: `2px solid ${rarityStyle.value.accent}`,
                                borderLeft: `2px solid ${rarityStyle.value.accent}`,
                                borderBottomLeftRadius: "4px",
                                opacity: 0.66,
                              }),
                            },
                            null,
                            4,
                          ))
                        : createCommentVNode("", true),
                      !showCraftTreeView.value
                        ? (openBlock(),
                          createElementBlock(
                            "div",
                            {
                              key: 6,
                              class: "absolute bottom-1.5 right-1.5 w-2.5 h-2.5 pointer-events-none z-[5]",
                              style: normalizeStyle({
                                borderBottom: `2px solid ${rarityStyle.value.accent}`,
                                borderRight: `2px solid ${rarityStyle.value.accent}`,
                                borderBottomRightRadius: "4px",
                                opacity: 0.66,
                              }),
                            },
                            null,
                            4,
                          ))
                        : createCommentVNode("", true),
                      showCraftTreeView.value
                        ? (openBlock(),
                          createElementBlock("div", _hoisted_5$3, [
                            createVNode(
                              ItemCraftTree,
                              {
                                "root-item-id": displayItemId.value,
                                "owned-item-ids": __props.ownedItemIds,
                                "character-id": __props.characterId,
                                "focused-item-id": displayItemId.value,
                                "size-variant": "popover",
                                onBack: closeCraftTreeView,
                                onItemClick: handleCraftTreeItemClick,
                              },
                              null,
                              8,
                              ["root-item-id", "owned-item-ids", "character-id", "focused-item-id"],
                            ),
                          ]))
                        : (openBlock(),
                          createElementBlock(
                            Fragment,
                            { key: 8 },
                            [
                              createBaseVNode(
                                "div",
                                {
                                  class: normalizeClass(unref(POPOVER_HEADER)),
                                },
                                [
                                  createBaseVNode("div", _hoisted_6$3, [
                                    createBaseVNode("div", _hoisted_7$3, [
                                      createBaseVNode("div", _hoisted_8$3, [
                                        createBaseVNode(
                                          "h3",
                                          {
                                            class: normalizeClass(["text-lg font-bold leading-tight", getItemTitleColor()]),
                                          },
                                          toDisplayString(unref(itemT)(displayItemId.value, "name")),
                                          3,
                                        ),
                                        showCraftTreeAction.value
                                          ? (openBlock(),
                                            createElementBlock(
                                              "button",
                                              {
                                                key: 0,
                                                type: "button",
                                                class: normalizeClass([
                                                  "pointer-events-auto flex h-7 w-7 shrink-0 cursor-game-pointer items-center justify-center transition-colors",
                                                  "text-slate-500 hover:text-cyan-300",
                                                ]),
                                                title: unref(t)("ui.itemDetail.viewCraftTree"),
                                                onMousedown: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop", "prevent"])),
                                                onClick: withModifiers(openCraftTreeView, ["stop", "prevent"]),
                                              },
                                              [createVNode(unref(Network), { class: "icon-18" })],
                                              40,
                                              _hoisted_9$3,
                                            ))
                                          : createCommentVNode("", true),
                                        showShopHighlightAction.value
                                          ? (openBlock(),
                                            createElementBlock(
                                              "button",
                                              {
                                                key: 1,
                                                type: "button",
                                                class: normalizeClass([
                                                  "pointer-events-auto flex h-7 w-7 shrink-0 cursor-game-pointer items-center justify-center transition-colors",
                                                  isDisplayItemShopHighlighted.value
                                                    ? "text-amber-300"
                                                    : canDisplayItemShopHighlight.value
                                                      ? "text-slate-500 hover:text-amber-300"
                                                      : "cursor-not-allowed text-slate-700",
                                                ]),
                                                disabled: !canDisplayItemShopHighlight.value && !isDisplayItemShopHighlighted.value,
                                                title: isDisplayItemShopHighlighted.value
                                                  ? unref(t)("ui.itemDetail.removeShopHighlight")
                                                  : canDisplayItemShopHighlight.value
                                                    ? unref(t)("ui.itemDetail.addShopHighlight")
                                                    : unref(t)("ui.itemDetail.shopHighlightUnavailable"),
                                                onMousedown: _cache[2] || (_cache[2] = withModifiers(() => {}, ["stop", "prevent"])),
                                                onClick: withModifiers(toggleDisplayItemShopHighlight, ["stop", "prevent"]),
                                              },
                                              [
                                                createVNode(
                                                  unref(Star),
                                                  {
                                                    class: "icon-18",
                                                    fill: isDisplayItemShopHighlighted.value ? "currentColor" : "none",
                                                  },
                                                  null,
                                                  8,
                                                  ["fill"],
                                                ),
                                              ],
                                              42,
                                              _hoisted_10$3,
                                            ))
                                          : createCommentVNode("", true),
                                        showLuckyShopAction.value
                                          ? (openBlock(),
                                            createElementBlock(
                                              "button",
                                              {
                                                key: 2,
                                                type: "button",
                                                class: normalizeClass([
                                                  "pointer-events-auto flex h-6 w-6 ml-[-2px] shrink-0 cursor-game-pointer items-center justify-center transition-opacity",
                                                  canDisplayItemLuckyShop.value || isDisplayItemLuckyShopSelected.value ? "opacity-100" : "cursor-not-allowed opacity-40",
                                                ]),
                                                disabled: !canDisplayItemLuckyShop.value && !isDisplayItemLuckyShopSelected.value,
                                                title: isDisplayItemLuckyShopSelected.value
                                                  ? unref(t)("ui.itemDetail.removeShopLucky")
                                                  : canDisplayItemLuckyShop.value
                                                    ? unref(t)("ui.itemDetail.addShopLucky")
                                                    : unref(t)("ui.itemDetail.shopLuckyUnavailable"),
                                                onMousedown: _cache[3] || (_cache[3] = withModifiers(() => {}, ["stop", "prevent"])),
                                                onClick: withModifiers(toggleDisplayItemLuckyShop, ["stop", "prevent"]),
                                              },
                                              [
                                                createBaseVNode(
                                                  "img",
                                                  {
                                                    src: unref(__vite_glob_0_12),
                                                    alt: "",
                                                    class: normalizeClass([
                                                      "icon-16 object-contain transition-[filter,opacity]",
                                                      isDisplayItemLuckyShopSelected.value
                                                        ? ""
                                                        : canDisplayItemLuckyShop.value
                                                          ? "grayscale opacity-60 hover:grayscale-0 hover:opacity-100"
                                                          : "grayscale opacity-35",
                                                    ]),
                                                    draggable: "false",
                                                  },
                                                  null,
                                                  10,
                                                  _hoisted_12$3,
                                                ),
                                              ],
                                              42,
                                              _hoisted_11$3,
                                            ))
                                          : createCommentVNode("", true),
                                      ]),
                                      createBaseVNode("div", _hoisted_13$3, [
                                        createBaseVNode("div", _hoisted_14$2, [
                                          createBaseVNode("span", _hoisted_15$2, toDisplayString(displayDef.value ? unref(getItemTypeName)(displayDef.value.type) : ""), 1),
                                        ]),
                                        displayDef.value?.type === "consumable" && consumableUsageLabel.value
                                          ? (openBlock(),
                                            createElementBlock(
                                              "span",
                                              {
                                                key: 0,
                                                class: normalizeClass(["text-sm", consumableUsageStyle.value]),
                                              },
                                              " [" + toDisplayString(consumableUsageLabel.value) + "] ",
                                              3,
                                            ))
                                          : createCommentVNode("", true),
                                      ]),
                                    ]),
                                    createBaseVNode("div", _hoisted_16$2, [
                                      createBaseVNode(
                                        "div",
                                        {
                                          class: "relative",
                                          style: normalizeStyle({
                                            width: shapeSize.value.w * previewTileSize.value + "px",
                                            height: shapeSize.value.h * previewTileSize.value + "px",
                                          }),
                                        },
                                        [
                                          (openBlock(true),
                                          createElementBlock(
                                            Fragment,
                                            null,
                                            renderList(shapeCells.value, (cell, i) => {
                                              return (
                                                openBlock(),
                                                createElementBlock(
                                                  "div",
                                                  {
                                                    key: `shape-${i}`,
                                                    class: "absolute rounded-sm border bg-gradient-to-br from-slate-700/60 to-slate-800/80",
                                                    style: normalizeStyle(getPreviewCellStyle(cell)),
                                                  },
                                                  null,
                                                  4,
                                                )
                                              );
                                            }),
                                            128,
                                          )),
                                          (openBlock(true),
                                          createElementBlock(
                                            Fragment,
                                            null,
                                            renderList(triggerPoints.value, (tp, j) => {
                                              return (
                                                openBlock(),
                                                createElementBlock(
                                                  "div",
                                                  {
                                                    key: `tp-${j}`,
                                                    class: "absolute",
                                                    style: normalizeStyle(getPreviewTriggerStyle(tp)),
                                                  },
                                                  [
                                                    tp.type === "circle"
                                                      ? (openBlock(),
                                                        createElementBlock(
                                                          "div",
                                                          {
                                                            key: 0,
                                                            class: "trigger-triangle",
                                                            style: normalizeStyle({ transform: `rotate(${tp.side * 90}deg)` }),
                                                          },
                                                          null,
                                                          4,
                                                        ))
                                                      : tp.type === "diamond"
                                                        ? (openBlock(), createElementBlock("div", _hoisted_17$2))
                                                        : createCommentVNode("", true),
                                                  ],
                                                  4,
                                                )
                                              );
                                            }),
                                            128,
                                          )),
                                          (openBlock(true),
                                          createElementBlock(
                                            Fragment,
                                            null,
                                            renderList(buffPoints.value, (bp, k) => {
                                              return (
                                                openBlock(),
                                                createElementBlock(
                                                  "div",
                                                  {
                                                    key: `bp-${k}`,
                                                    class: "absolute flex items-center justify-center pointer-events-none",
                                                    style: normalizeStyle(getPreviewBuffStyle(bp)),
                                                  },
                                                  [
                                                    createBaseVNode(
                                                      "div",
                                                      {
                                                        class: normalizeClass([
                                                          "font-sans font-bold",
                                                          {
                                                            "text-yellow-400": bp.buffType === "star",
                                                            "text-green-400": bp.buffType === "diamond",
                                                            "text-purple-400": bp.buffType === "circle",
                                                          },
                                                        ]),
                                                        style: normalizeStyle({
                                                          fontSize: Math.max(6, previewTileSize.value * 0.5) + "px",
                                                          textShadow: "0 0 2px rgba(0, 0, 0, 0.8)",
                                                        }),
                                                      },
                                                      toDisplayString(bp.symbol),
                                                      7,
                                                    ),
                                                  ],
                                                  4,
                                                )
                                              );
                                            }),
                                            128,
                                          )),
                                        ],
                                        4,
                                      ),
                                    ]),
                                  ]),
                                ],
                                2,
                              ),
                              createBaseVNode("div", _hoisted_18$2, [
                                displayEffectDescription.value
                                  ? (openBlock(),
                                    createElementBlock(
                                      "div",
                                      {
                                        key: 0,
                                        class: normalizeClass(unref(POPOVER_SECTION)),
                                      },
                                      [
                                        createBaseVNode("div", _hoisted_19$2, [
                                          createVNode(
                                            RichText,
                                            {
                                              text: displayEffectDescription.value,
                                              onItemClick: navigateToCraft,
                                            },
                                            null,
                                            8,
                                            ["text"],
                                          ),
                                        ]),
                                        goldBonusLines.value.length > 0
                                          ? (openBlock(),
                                            createElementBlock("div", _hoisted_20$2, [
                                              (openBlock(true),
                                              createElementBlock(
                                                Fragment,
                                                null,
                                                renderList(goldBonusLines.value, (line) => {
                                                  return (
                                                    openBlock(),
                                                    createElementBlock(
                                                      "div",
                                                      {
                                                        key: line,
                                                        class: "text-sm font-semibold text-amber-300/90 leading-snug",
                                                      },
                                                      toDisplayString(line),
                                                      1,
                                                    )
                                                  );
                                                }),
                                                128,
                                              )),
                                            ]))
                                          : createCommentVNode("", true),
                                      ],
                                      2,
                                    ))
                                  : createCommentVNode("", true),
                                (openBlock(true),
                                createElementBlock(
                                  Fragment,
                                  null,
                                  renderList(triggerEffectDisplays.value, (display) => {
                                    return (
                                      openBlock(),
                                      createElementBlock(
                                        Fragment,
                                        {
                                          key: display.type,
                                        },
                                        [
                                          display.rows.length > 0
                                            ? (openBlock(),
                                              createElementBlock(
                                                "div",
                                                {
                                                  key: 0,
                                                  class: normalizeClass(unref(POPOVER_SECTION)),
                                                },
                                                [
                                                  createBaseVNode("div", _hoisted_21$2, toDisplayString(display.title), 1),
                                                  createBaseVNode("div", _hoisted_22$2, [
                                                    (openBlock(true),
                                                    createElementBlock(
                                                      Fragment,
                                                      null,
                                                      renderList(display.rows, (row) => {
                                                        return (
                                                          openBlock(),
                                                          createElementBlock(
                                                            "div",
                                                            {
                                                              key: row.key,
                                                              class: "flex justify-between gap-3",
                                                            },
                                                            [
                                                              createBaseVNode("span", _hoisted_23$2, toDisplayString(row.label), 1),
                                                              createBaseVNode(
                                                                "span",
                                                                {
                                                                  class: normalizeClass([row.color, "font-semibold flex items-center gap-1"]),
                                                                },
                                                                [
                                                                  createTextVNode(toDisplayString(typeof row.value === "number" ? Math.round(row.value) : row.value) + " ", 1),
                                                                  row.icon
                                                                    ? (openBlock(),
                                                                      createElementBlock(
                                                                        "img",
                                                                        {
                                                                          key: 0,
                                                                          src: row.icon,
                                                                          class: "w-4 h-4 object-contain inline-block",
                                                                        },
                                                                        null,
                                                                        8,
                                                                        _hoisted_24$2,
                                                                      ))
                                                                    : createCommentVNode("", true),
                                                                ],
                                                                2,
                                                              ),
                                                            ],
                                                          )
                                                        );
                                                      }),
                                                      128,
                                                    )),
                                                  ]),
                                                ],
                                                2,
                                              ))
                                            : createCommentVNode("", true),
                                        ],
                                        64,
                                      )
                                    );
                                  }),
                                  128,
                                )),
                                !isViewingDerived.value && itemStatusInfoList.value.length > 0
                                  ? (openBlock(),
                                    createElementBlock(
                                      "div",
                                      {
                                        key: 1,
                                        class: normalizeClass(unref(POPOVER_SECTION)),
                                      },
                                      [
                                        createBaseVNode("div", _hoisted_25$2, toDisplayString(unref(t)("ui.itemPopover.itemStatus")), 1),
                                        createBaseVNode("div", _hoisted_26$2, [
                                          (openBlock(true),
                                          createElementBlock(
                                            Fragment,
                                            null,
                                            renderList(itemStatusInfoList.value, (statusInfo, idx) => {
                                              return (
                                                openBlock(),
                                                createElementBlock(
                                                  "div",
                                                  {
                                                    key: idx,
                                                    class: normalizeClass(["flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border", [statusInfo.bgColor, statusInfo.borderColor]]),
                                                  },
                                                  [
                                                    createBaseVNode(
                                                      "span",
                                                      {
                                                        class: normalizeClass(["text-sm font-semibold", statusInfo.color]),
                                                      },
                                                      toDisplayString(statusInfo.name),
                                                      3,
                                                    ),
                                                    createBaseVNode("span", _hoisted_27$2, toDisplayString(statusInfo.description), 1),
                                                  ],
                                                  2,
                                                )
                                              );
                                            }),
                                            128,
                                          )),
                                        ]),
                                      ],
                                      2,
                                    ))
                                  : createCommentVNode("", true),
                                !isViewingDerived.value && curseInfoList.value.length > 0
                                  ? (openBlock(),
                                    createElementBlock(
                                      "div",
                                      {
                                        key: 2,
                                        class: normalizeClass(unref(POPOVER_SECTION_PURPLE)),
                                      },
                                      [
                                        createBaseVNode("div", _hoisted_28$2, [
                                          (openBlock(true),
                                          createElementBlock(
                                            Fragment,
                                            null,
                                            renderList(curseInfoList.value, (curseInfo, idx) => {
                                              return (
                                                openBlock(),
                                                createElementBlock(
                                                  "div",
                                                  {
                                                    key: idx,
                                                    class: normalizeClass(["flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border", [curseInfo.bgColor, curseInfo.borderColor]]),
                                                  },
                                                  [
                                                    createBaseVNode(
                                                      "span",
                                                      {
                                                        class: normalizeClass(["text-sm font-semibold", curseInfo.color]),
                                                      },
                                                      toDisplayString(curseInfo.name),
                                                      3,
                                                    ),
                                                    createBaseVNode("span", _hoisted_29$2, toDisplayString(curseInfo.description), 1),
                                                  ],
                                                  2,
                                                )
                                              );
                                            }),
                                            128,
                                          )),
                                        ]),
                                      ],
                                      2,
                                    ))
                                  : createCommentVNode("", true),
                                !isViewingDerived.value && mergedBuffsReceived.value.length > 0
                                  ? (openBlock(),
                                    createElementBlock(
                                      "div",
                                      {
                                        key: 3,
                                        class: normalizeClass(unref(POPOVER_SECTION_BUFF)),
                                      },
                                      [
                                        createBaseVNode("div", _hoisted_30$2, toDisplayString(unref(t)("ui.itemPopover.buffSources")), 1),
                                        createBaseVNode("div", _hoisted_31$2, [
                                          (openBlock(true),
                                          createElementBlock(
                                            Fragment,
                                            null,
                                            renderList(mergedBuffsReceived.value, (buff, idx) => {
                                              return (
                                                openBlock(),
                                                createElementBlock(
                                                  "div",
                                                  {
                                                    key: idx,
                                                    class: "text-sm text-emerald-300 flex items-start gap-1.5",
                                                  },
                                                  [
                                                    _cache[12] || (_cache[12] = createBaseVNode("span", { class: "text-emerald-500" }, "▸", -1)),
                                                    createBaseVNode("span", null, toDisplayString(buff), 1),
                                                  ],
                                                )
                                              );
                                            }),
                                            128,
                                          )),
                                        ]),
                                      ],
                                      2,
                                    ))
                                  : createCommentVNode("", true),
                                shouldShowRecipeIngredients.value
                                  ? (openBlock(),
                                    createElementBlock(
                                      "div",
                                      {
                                        key: 4,
                                        class: normalizeClass(unref(POPOVER_SECTION_CRAFT)),
                                      },
                                      [
                                        createBaseVNode("div", _hoisted_32$1, toDisplayString(unref(t)("ui.itemPopover.craftMaterials")), 1),
                                        createBaseVNode("div", _hoisted_33$1, [
                                          (openBlock(true),
                                          createElementBlock(
                                            Fragment,
                                            null,
                                            renderList(ingredientDisplayList.value, (ingredient, idx) => {
                                              return (
                                                openBlock(),
                                                createElementBlock(
                                                  "div",
                                                  {
                                                    key: idx,
                                                    class: normalizeClass([
                                                      "flex items-center gap-1.5 px-2.5 py-0.5 rounded transition-all cursor-game-pointer hover:border-purple-500/40",
                                                      !shouldTrackIngredientOwnership.value
                                                        ? "bg-slate-800/70 border border-slate-700/40"
                                                        : ingredient.isOwned
                                                          ? "bg-emerald-900/50 border-2 border-emerald-500/70 shadow-sm shadow-emerald-500/30"
                                                          : "bg-slate-800/70 border border-slate-700/40 opacity-50 hover:opacity-80",
                                                    ]),
                                                    onMousedown: _cache[4] || (_cache[4] = withModifiers(() => {}, ["stop", "prevent"])),
                                                    onClick: withModifiers(($event) => navigateToCraft(ingredient.id), ["stop", "prevent"]),
                                                  },
                                                  [
                                                    createBaseVNode(
                                                      "div",
                                                      {
                                                        class: normalizeClass([
                                                          "w-6 h-6 rounded flex items-center justify-center shrink-0 overflow-hidden",
                                                          ["bg-slate-800", !shouldTrackIngredientOwnership.value || ingredient.isOwned ? "opacity-100" : "opacity-40"],
                                                        ]),
                                                      },
                                                      [
                                                        unref(ItemDatabase)[ingredient.id]?.image
                                                          ? (openBlock(),
                                                            createElementBlock(
                                                              "img",
                                                              {
                                                                key: 0,
                                                                src: unref(getItemImageUrl)(unref(ItemDatabase)[ingredient.id].image),
                                                                class: "w-full h-full object-contain",
                                                                draggable: "false",
                                                              },
                                                              null,
                                                              8,
                                                              _hoisted_35$1,
                                                            ))
                                                          : createCommentVNode("", true),
                                                      ],
                                                      2,
                                                    ),
                                                    createBaseVNode(
                                                      "span",
                                                      {
                                                        class: normalizeClass([
                                                          "text-sm",
                                                          !shouldTrackIngredientOwnership.value ? "text-slate-200" : ingredient.isOwned ? "text-emerald-200 font-bold" : "text-slate-400",
                                                        ]),
                                                      },
                                                      toDisplayString(unref(itemT)(ingredient.id, "name")),
                                                      3,
                                                    ),
                                                  ],
                                                  42,
                                                  _hoisted_34$1,
                                                )
                                              );
                                            }),
                                            128,
                                          )),
                                        ]),
                                      ],
                                      2,
                                    ))
                                  : createCommentVNode("", true),
                                shouldShowObtainRequirements.value
                                  ? (openBlock(),
                                    createElementBlock(
                                      "div",
                                      {
                                        key: 5,
                                        class: normalizeClass(unref(POPOVER_SECTION_CRAFT)),
                                      },
                                      [
                                        createBaseVNode("div", _hoisted_36$1, toDisplayString(unref(t)("ui.itemPopover.obtainRequirements")), 1),
                                        createBaseVNode("div", _hoisted_37$1, [
                                          (openBlock(true),
                                          createElementBlock(
                                            Fragment,
                                            null,
                                            renderList(requiredItemDisplayList.value, (requirement) => {
                                              return (
                                                openBlock(),
                                                createElementBlock(
                                                  "div",
                                                  {
                                                    key: requirement.id,
                                                    class: normalizeClass([
                                                      "flex items-center gap-1.5 px-2.5 py-0.5 rounded transition-all cursor-game-pointer hover:border-purple-500/40",
                                                      !shouldTrackIngredientOwnership.value
                                                        ? "bg-slate-800/70 border border-slate-700/40"
                                                        : requirement.isOwned
                                                          ? "bg-emerald-900/50 border-2 border-emerald-500/70 shadow-sm shadow-emerald-500/30"
                                                          : "bg-slate-800/70 border border-slate-700/40 opacity-50 hover:opacity-80",
                                                    ]),
                                                    onMousedown: _cache[5] || (_cache[5] = withModifiers(() => {}, ["stop", "prevent"])),
                                                    onClick: withModifiers(($event) => navigateToCraft(requirement.id), ["stop", "prevent"]),
                                                  },
                                                  [
                                                    createBaseVNode(
                                                      "div",
                                                      {
                                                        class: normalizeClass([
                                                          "w-6 h-6 rounded flex items-center justify-center shrink-0 overflow-hidden",
                                                          ["bg-slate-800", !shouldTrackIngredientOwnership.value || requirement.isOwned ? "opacity-100" : "opacity-40"],
                                                        ]),
                                                      },
                                                      [
                                                        unref(ItemDatabase)[requirement.id]?.image
                                                          ? (openBlock(),
                                                            createElementBlock(
                                                              "img",
                                                              {
                                                                key: 0,
                                                                src: unref(getItemImageUrl)(unref(ItemDatabase)[requirement.id].image),
                                                                class: "w-full h-full object-contain",
                                                                draggable: "false",
                                                              },
                                                              null,
                                                              8,
                                                              _hoisted_39$1,
                                                            ))
                                                          : createCommentVNode("", true),
                                                      ],
                                                      2,
                                                    ),
                                                    createBaseVNode(
                                                      "span",
                                                      {
                                                        class: normalizeClass([
                                                          "text-sm",
                                                          !shouldTrackIngredientOwnership.value ? "text-slate-200" : requirement.isOwned ? "text-emerald-200 font-bold" : "text-slate-400",
                                                        ]),
                                                      },
                                                      toDisplayString(unref(itemT)(requirement.id, "name")),
                                                      3,
                                                    ),
                                                  ],
                                                  42,
                                                  _hoisted_38$1,
                                                )
                                              );
                                            }),
                                            128,
                                          )),
                                        ]),
                                      ],
                                      2,
                                    ))
                                  : createCommentVNode("", true),
                                displayTags.value.length > 0
                                  ? (openBlock(),
                                    createElementBlock("div", _hoisted_40$1, [
                                      (openBlock(true),
                                      createElementBlock(
                                        Fragment,
                                        null,
                                        renderList(displayTags.value, (tag) => {
                                          return (
                                            openBlock(),
                                            createElementBlock(
                                              "span",
                                              {
                                                key: tag.key,
                                                class: normalizeClass(["inline-flex items-center px-2.5 py-1 rounded text-sm tracking-wide leading-none", tag.styleClass]),
                                              },
                                              toDisplayString(tag.label),
                                              3,
                                            )
                                          );
                                        }),
                                        128,
                                      )),
                                    ]))
                                  : createCommentVNode("", true),
                                relatedStatusDescriptions.value.length > 0
                                  ? (openBlock(),
                                    createElementBlock("div", _hoisted_41$1, [
                                      createBaseVNode("div", _hoisted_42$1, [
                                        (openBlock(true),
                                        createElementBlock(
                                          Fragment,
                                          null,
                                          renderList(relatedStatusDescriptions.value, (status) => {
                                            return (
                                              openBlock(),
                                              createElementBlock(
                                                "div",
                                                {
                                                  key: status.key,
                                                  class: "flex items-center gap-1 text-sm",
                                                },
                                                [
                                                  status.icon
                                                    ? (openBlock(),
                                                      createElementBlock(
                                                        "img",
                                                        {
                                                          key: 0,
                                                          src: status.icon,
                                                          class: "w-4 h-4 object-contain shrink-0",
                                                          draggable: "false",
                                                        },
                                                        null,
                                                        8,
                                                        _hoisted_43$1,
                                                      ))
                                                    : createCommentVNode("", true),
                                                  createBaseVNode("span", _hoisted_44$1, [
                                                    createBaseVNode(
                                                      "span",
                                                      {
                                                        class: normalizeClass(["font-semibold mr-2", status.color]),
                                                      },
                                                      toDisplayString(status.name),
                                                      3,
                                                    ),
                                                    createVNode(
                                                      RichText,
                                                      {
                                                        text: status.desc,
                                                        "icon-size": 12,
                                                        class: "inline",
                                                      },
                                                      null,
                                                      8,
                                                      ["text"],
                                                    ),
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
                                unref(itemT)(displayItemId.value, "desc")
                                  ? (openBlock(),
                                    createElementBlock("div", _hoisted_45$1, [
                                      _cache[13] || (_cache[13] = createBaseVNode("div", { class: "border-t mb-2 border-slate-700/40" }, null, -1)),
                                      createBaseVNode("p", _hoisted_46$1, toDisplayString(unref(itemT)(displayItemId.value, "desc")), 1),
                                    ]))
                                  : createCommentVNode("", true),
                                displayModPackName.value
                                  ? (openBlock(),
                                    createBlock(
                                      _sfc_main$6,
                                      {
                                        key: 9,
                                        "wrapper-class": "absolute bottom-4 right-4",
                                        "mod-name": displayModPackName.value,
                                      },
                                      null,
                                      8,
                                      ["mod-name"],
                                    ))
                                  : createCommentVNode("", true),
                              ]),
                            ],
                            64,
                          )),
                      shouldShowCraftPanel.value
                        ? (openBlock(),
                          createElementBlock(
                            "div",
                            {
                              key: 9,
                              ref_key: "craftPanelRef",
                              ref: craftPanelRef,
                              class: normalizeClass([
                                "absolute top-0 left-full pl-2 flex flex-col gap-1 min-w-32 w-max min-h-full",
                                __props.highlightCraftResults ? "rounded-md ring-2 ring-amber-300/90 ring-offset-2 ring-offset-slate-950/80 drop-shadow-[0_0_1rem_rgba(251,191,36,0.45)]" : "",
                              ]),
                              "data-tutorial-craft-results": __props.highlightCraftResults ? "true" : void 0,
                            },
                            [
                              isViewingDerived.value
                                ? (openBlock(),
                                  createElementBlock(
                                    "button",
                                    {
                                      key: 0,
                                      class: "flex items-center gap-1 px-5 py-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-700/60 transition-colors cursor-game-pointer",
                                      onMousedown: _cache[6] || (_cache[6] = withModifiers(() => {}, ["stop", "prevent"])),
                                      onClick: withModifiers(goBack, ["stop", "prevent"]),
                                    },
                                    [createVNode(unref(ArrowLeft), { class: "w-3.5 h-3.5" }), createBaseVNode("span", _hoisted_48$1, toDisplayString(unref(t)("common.back")), 1)],
                                    32,
                                  ))
                                : createCommentVNode("", true),
                              showCraftableResults.value && craftableResults.value.length > 0
                                ? (openBlock(), createElementBlock("div", _hoisted_49$1, toDisplayString(unref(t)("ui.itemPopover.canCraftInto")), 1))
                                : createCommentVNode("", true),
                              (openBlock(true),
                              createElementBlock(
                                Fragment,
                                null,
                                renderList(showCraftableResults.value ? craftableResults.value : [], (result) => {
                                  return (
                                    openBlock(),
                                    createElementBlock(
                                      "div",
                                      {
                                        key: result.id,
                                        class:
                                          "flex items-center whitespace-nowrap gap-1.5 px-2 py-1.5 bg-slate-900/95 backdrop-blur border border-slate-700/50 rounded cursor-game-pointer hover:border-cyan-600/50 hover:bg-slate-800/90 transition-all",
                                        onMousedown: _cache[7] || (_cache[7] = withModifiers(() => {}, ["stop", "prevent"])),
                                        onClick: withModifiers(($event) => navigateToCraft(result.id), ["stop", "prevent"]),
                                      },
                                      [
                                        createBaseVNode(
                                          "img",
                                          {
                                            src: unref(getItemImageUrl)(result.image),
                                            class: "w-5 h-5 object-contain shrink-0",
                                            draggable: "false",
                                          },
                                          null,
                                          8,
                                          _hoisted_51$1,
                                        ),
                                        createBaseVNode(
                                          "span",
                                          {
                                            class: normalizeClass(["text-md", unref(getRarityTextColor)(result.rarity)]),
                                          },
                                          toDisplayString(unref(itemT)(result.id, "name")),
                                          3,
                                        ),
                                      ],
                                      40,
                                      _hoisted_50$1,
                                    )
                                  );
                                }),
                                128,
                              )),
                            ],
                            10,
                            _hoisted_47$1,
                          ))
                        : createCommentVNode("", true),
                      createBaseVNode("div", _hoisted_52$1, [
                        createBaseVNode("div", _hoisted_53$1, [
                          !isViewingDerived.value && __props.canSwitch && nextSwitchItem.value
                            ? (openBlock(),
                              createElementBlock(
                                "div",
                                {
                                  key: 0,
                                  class: "flex shrink-0 items-center gap-1.5 transition-colors cursor-game-pointer",
                                  title: unref(t)("ui.itemPopover.switchTitle"),
                                  onClick: _cache[8] || (_cache[8] = ($event) => emit("switch")),
                                },
                                [
                                  createBaseVNode("span", _hoisted_55$1, toDisplayString(unref(t)("ui.itemPopover.press")), 1),
                                  _cache[14] ||
                                    (_cache[14] = createBaseVNode(
                                      "kbd",
                                      { class: "px-1.5 py-0.5 text-[0.625rem] font-mono font-semibold text-slate-200 bg-slate-700/80 border border-slate-500/50 rounded" },
                                      "Tab",
                                      -1,
                                    )),
                                  createBaseVNode("span", _hoisted_56$1, toDisplayString(unref(t)("ui.itemPopover.switchTo")), 1),
                                  createBaseVNode("div", _hoisted_57$1, [createBaseVNode("span", _hoisted_58$1, toDisplayString(unref(itemT)(nextSwitchItem.value.id, "name")), 1)]),
                                ],
                                8,
                                _hoisted_54$1,
                              ))
                            : createCommentVNode("", true),
                          __props.source && !isViewingDerived.value
                            ? (openBlock(),
                              createElementBlock("div", _hoisted_59$1, [
                                createBaseVNode("span", _hoisted_60$1, toDisplayString(unref(t)("ui.itemPopover.sourceLabel")) + ": ", 1),
                                createBaseVNode("span", _hoisted_61$1, toDisplayString(__props.source), 1),
                              ]))
                            : createCommentVNode("", true),
                          footerHintTexts.value.length > 0
                            ? (openBlock(),
                              createElementBlock("div", _hoisted_62$1, [
                                (openBlock(true),
                                createElementBlock(
                                  Fragment,
                                  null,
                                  renderList(footerHintTexts.value, (hint, idx) => {
                                    return (
                                      openBlock(),
                                      createElementBlock(
                                        "div",
                                        {
                                          key: idx,
                                          class: "whitespace-nowrap",
                                        },
                                        toDisplayString(hint),
                                        1,
                                      )
                                    );
                                  }),
                                  128,
                                )),
                              ]))
                            : createCommentVNode("", true),
                          quickActionHintText.value
                            ? (openBlock(),
                              createElementBlock("div", _hoisted_63$1, [
                                quickActionUsesMouseHint.value
                                  ? (openBlock(),
                                    createElementBlock(
                                      "img",
                                      {
                                        key: 0,
                                        src: unref(__vite_glob_0_1005),
                                        alt: "",
                                        class: "h-4 w-4 object-contain",
                                        draggable: "false",
                                      },
                                      null,
                                      8,
                                      _hoisted_64$1,
                                    ))
                                  : (openBlock(), createElementBlock("kbd", _hoisted_65$1, toDisplayString(quickActionKeyboardKey.value), 1)),
                                createBaseVNode("span", null, toDisplayString(quickActionHintText.value), 1),
                              ]))
                            : createCommentVNode("", true),
                          createBaseVNode("div", _hoisted_66$1, [
                            _cache[15] ||
                              (_cache[15] = createBaseVNode(
                                "kbd",
                                { class: "px-1.5 py-0.5 text-[0.625rem] font-mono font-semibold text-slate-200 bg-slate-700/80 border border-slate-500/50 rounded" },
                                "Esc",
                                -1,
                              )),
                            _cache[16] || (_cache[16] = createBaseVNode("span", { class: "text-slate-500" }, "/", -1)),
                            createBaseVNode(
                              "img",
                              {
                                src: unref(__vite_glob_0_1004),
                                alt: "",
                                class: "h-4 w-4 object-contain",
                                draggable: "false",
                              },
                              null,
                              8,
                              _hoisted_67$1,
                            ),
                            createBaseVNode("span", null, toDisplayString(unref(t)("ui.itemPopover.closeHint")), 1),
                          ]),
                        ]),
                      ]),
                    ],
                    46,
                    _hoisted_1$3,
                  ))
                : createCommentVNode("", true),
            ]),
            _: 1,
          },
        )
      );
    };
  },
});
const ItemPopover = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["__scopeId", "data-v-a94b36af"]]);
function usePinnedItemPopover(defaultDelay = 120, pinnedDelay = 200) {
  const showPopover = ref(false);
  const popoverItem = ref(null);
  const popoverPosition = ref({ left: 0, right: 0, top: 0, width: 0 });
  const popoverPinned = ref(false);
  const popoverPinKey = ref(0);
  const isPopoverHovered = ref(false);
  let popoverTimer = null;
  let popoverHideTimer = null;
  function clearPopoverTimer() {
    if (popoverTimer === null) return;
    window.clearTimeout(popoverTimer);
    popoverTimer = null;
  }
  function clearPopoverHideTimer() {
    if (popoverHideTimer === null) return;
    window.clearTimeout(popoverHideTimer);
    popoverHideTimer = null;
  }
  function hideNow() {
    showPopover.value = false;
    popoverItem.value = null;
    popoverPinned.value = false;
    isPopoverHovered.value = false;
  }
  function showItemPopover(item, target, options = {}) {
    clearPopoverHideTimer();
    const rect = target.getBoundingClientRect();
    const isPinned = !!popoverPinned.value;
    const delay = options.delay ?? (isPinned ? pinnedDelay : defaultDelay);
    if (!isPinned) {
      popoverPinned.value = false;
      popoverPinKey.value++;
    }
    clearPopoverTimer();
    popoverTimer = window.setTimeout(() => {
      if (isPinned) {
        popoverPinned.value = false;
        popoverPinKey.value++;
      }
      popoverPosition.value = {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        width: rect.width,
        ...options.position,
      };
      popoverItem.value = item;
      showPopover.value = true;
    }, delay);
  }
  function hideItemPopover() {
    clearPopoverTimer();
    if (!popoverPinned.value) {
      hideNow();
      return;
    }
    clearPopoverHideTimer();
    popoverHideTimer = window.setTimeout(() => {
      if (!isPopoverHovered.value) hideNow();
    }, pinnedDelay);
  }
  function handlePopoverEnter() {
    if (!popoverPinned.value) return;
    isPopoverHovered.value = true;
    clearPopoverHideTimer();
    clearPopoverTimer();
  }
  function handlePopoverLeave() {
    hideNow();
  }
  function handlePinReady() {
    if (showPopover.value) {
      popoverPinned.value = true;
    }
  }
  function resetPopover() {
    clearPopoverTimer();
    clearPopoverHideTimer();
    hideNow();
  }
  function cleanupPopover() {
    clearPopoverTimer();
    clearPopoverHideTimer();
  }
  return {
    showPopover,
    popoverItem,
    popoverPosition,
    popoverPinned,
    popoverPinKey,
    showItemPopover,
    hideItemPopover,
    handlePopoverEnter,
    handlePopoverLeave,
    handlePinReady,
    resetPopover,
    cleanupPopover,
  };
}
const _hoisted_1$2 = ["data-item-id"];
const _hoisted_2$2 = { class: "absolute inset-0 overflow-y-auto" };
const _hoisted_3$2 = { class: "flex-1 flex items-center justify-center w-full" };
const _hoisted_4$2 = { class: "flex gap-12 items-center" };
const _hoisted_5$2 = { class: "min-w-0 flex-1 self-center flex flex-col gap-10" };
const _hoisted_6$2 = { class: "pb-4 grid gap-12 lg:grid-cols-[minmax(280px,0.84fr)_minmax(0,1fr)] lg:items-center" };
const _hoisted_7$2 = { class: "flex min-h-[15rem] items-center justify-center" };
const _hoisted_8$2 = { class: "min-w-0" };
const _hoisted_9$2 = { class: "flex min-w-0 items-center gap-2" };
const _hoisted_10$2 = { class: "flex min-w-0 items-center gap-1" };
const _hoisted_11$2 = { class: "min-w-0 text-3xl font-semibold leading-tight" };
const _hoisted_12$2 = ["title"];
const _hoisted_13$2 = ["disabled", "title"];
const _hoisted_14$1 = ["disabled", "title"];
const _hoisted_15$1 = ["src"];
const _hoisted_16$1 = {
  key: 0,
  class: "flex flex-wrap gap-2.5 pt-2",
};
const _hoisted_17$1 = {
  key: 1,
  class: "text-sm leading-7 text-slate-400",
};
const _hoisted_18$1 = {
  key: 0,
  class: "w-full px-12 pb-6 border-t border-slate-800/80 pt-8 self-center",
};
const _hoisted_19$1 = {
  key: 1,
  class: "grid gap-x-10 gap-8 md:grid-cols-2",
};
const _hoisted_20$1 = { class: "text-sm uppercase tracking-[0.3em] text-slate-500" };
const _hoisted_21$1 = { class: "flex flex-col gap-2.5" };
const _hoisted_22$1 = { class: "text-slate-400" };
const _hoisted_23$1 = ["src"];
const _hoisted_24$1 = {
  key: 1,
  class: "border-t border-slate-800/80 pt-6",
};
const _hoisted_25$1 = {
  key: 1,
  class: "flex flex-col gap-2",
};
const _hoisted_26$1 = {
  key: 0,
  class: "pt-1 text-sm leading-7 text-slate-500",
};
const _hoisted_27$1 = { class: "flex flex-wrap items-stretch justify-start gap-x-3 gap-y-3" };
const _hoisted_28$1 = ["onClick", "onMouseenter"];
const _hoisted_29$1 = ["onClick", "onMouseenter"];
const _hoisted_30$1 = {
  key: 0,
  class: "craft-operator text-xl font-semibold text-slate-500",
};
const _hoisted_31$1 = { class: "shrink-0 flex justify-center pt-6 pb-6" };
const CRAFT_ROW_HEIGHT_REM = 8;
const VISIBLE_ROWS = 4.5;
const _sfc_main$2 = /* @__PURE__ */ defineComponent({
  __name: "ItemDetailOverlay",
  props: {
    show: { type: Boolean },
    itemId: {},
    ownedItemIds: {},
    characterId: {},
    highlightedShopItemIds: { default: () => [] },
    highlightableShopItemIds: { default: () => [] },
    showShopHighlight: { type: Boolean, default: false },
    luckyShopUnlocked: { type: Boolean, default: false },
    luckyShopSelectedItemId: { default: null },
    luckyShopCandidateItemIds: { default: () => [] },
    showLuckyShop: { type: Boolean, default: false },
    disableItemOutline: { type: Boolean, default: false },
  },
  emits: ["close", "toggle-highlight-item", "toggle-lucky-item"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const activeItemId = ref("");
    const showCraftTreeView = ref(false);
    watch(
      () => [props.show, props.itemId],
      ([show, itemId]) => {
        if (show && itemId) {
          activeItemId.value = itemId;
          showCraftTreeView.value = false;
        }
      },
      { immediate: true },
    );
    watch(
      () => props.show,
      (show) => {
        if (!show) {
          resetPopover();
        }
      },
    );
    const currentItemId = computed(() => activeItemId.value);
    const currentItemDef = computed(() => (currentItemId.value ? ItemDatabase[currentItemId.value] || null : null));
    const isCurrentItemHighlighted = computed(() => props.highlightedShopItemIds.includes(currentItemId.value));
    const canCurrentItemBeHighlighted = computed(() => props.highlightableShopItemIds.length === 0 || props.highlightableShopItemIds.includes(currentItemId.value));
    const isCurrentItemLuckyShopSelected = computed(() => props.luckyShopSelectedItemId === currentItemId.value);
    const canCurrentItemBeLuckyShop = computed(() => props.luckyShopCandidateItemIds.includes(currentItemId.value));
    function isCraftItemVisible(item) {
      return !!item && isItemAvailableForCharacter(item, props.characterId) && isItemDefinitionUnlocked(item);
    }
    const showCraftTreeAction = computed(() => isCraftTreeAvailable(currentItemId.value, (itemId) => isCraftItemVisible(ItemDatabase[itemId])));
    function toggleCraftTreeView() {
      if (!showCraftTreeAction.value) return;
      showCraftTreeView.value = !showCraftTreeView.value;
    }
    function handleCraftTreeItemClick(itemId) {
      showCraftTreeView.value = false;
      activeItemId.value = itemId;
    }
    function toggleCurrentItemHighlight() {
      if (!currentItemId.value) return;
      emit("toggle-highlight-item", currentItemId.value);
    }
    function toggleCurrentItemLuckyShop() {
      if (!currentItemId.value) return;
      emit("toggle-lucky-item", currentItemId.value);
    }
    const currentItemPreview = computed(() => (currentItemId.value ? buildItemPreview(currentItemId.value) : null));
    const heroTileSize = computed(() => {
      const preview = currentItemPreview.value;
      if (!preview) return 48;
      const longestSide = Math.max(preview.size.w, preview.size.h);
      if (currentItemDef.value?.type === "weapon") {
        if (longestSide <= 2) return 72;
        if (longestSide === 3) return 62;
        return 54;
      }
      if (currentItemDef.value?.type === "bag") {
        return longestSide >= 4 ? 38 : 42;
      }
      if (longestSide >= 4) return 38;
      if (longestSide === 3) return 46;
      return 52;
    });
    const craftResultTileSize = computed(() => Math.max(14, Math.round(layout.tileSize * 1)));
    const craftIngredientTileSize = computed(() => Math.max(10, Math.round(layout.tileSize * 0.8)));
    const headerMetaText = computed(() => {
      const def = currentItemDef.value;
      if (!def) return "";
      return `${getRarityName(def.rarity)}·${getItemTypeName(def.type)}`;
    });
    const modPackName = computed(() => {
      if (!currentItemId.value) return "";
      return getWorkshopItemModName(currentItemId.value) ?? "";
    });
    const headerBadges = computed(() => {
      const def = currentItemDef.value;
      if (!def) return [];
      const badges = [];
      for (const tag of def.tags ?? []) {
        badges.push({
          key: tag,
          label: getTagName(tag),
          styleClass: getTagBadgeStyle(tag),
        });
      }
      if (def.type === "relic" && def.relicType?.length) {
        for (const relicType of def.relicType) {
          badges.unshift({
            key: `relicType:${relicType}`,
            label: getRelicTypeName(relicType),
            styleClass: getRelicTypeBadgeStyle(relicType),
          });
        }
      }
      return badges;
    });
    const secondaryMetaText = computed(() => {
      const def = currentItemDef.value;
      if (!def) return "";
      if (def.type === "consumable" && def.consumableUsage) {
        return getConsumableUsageName(def.consumableUsage);
      }
      return "";
    });
    const effectText = computed(() => (currentItemId.value ? itemT(currentItemId.value, "effect") : ""));
    const descText = computed(() => (currentItemId.value ? itemT(currentItemId.value, "desc") : ""));
    const triggerDisplays = computed(() => {
      const def = currentItemDef.value;
      if (!def) return [];
      return getItemDetailStatDisplays(def, DAMAGE_TYPE_ICONS, DEFAULT_CRIT_DAMAGE, {
        triggerPoints: getItemTriggerPoints(def),
      });
    });
    function buildCraftNode(itemId) {
      if (!isCraftRecipeItemEligible(itemId, props.characterId)) return null;
      const preview = buildItemPreview(itemId);
      if (!preview) return null;
      return {
        itemId,
        preview,
        isFocused: itemId === currentItemId.value,
      };
    }
    const craftRows = computed(() => {
      const itemId = currentItemId.value;
      const def = currentItemDef.value;
      if (!itemId || !def) return [];
      const rows = [];
      const recipe = resolveCraftRecipe(itemId);
      if (recipe?.length) {
        const ingredients = recipe.map((ingredientId) => buildCraftNode(ingredientId)).filter((node) => !!node);
        const result = buildCraftNode(itemId);
        if (ingredients.length === recipe.length && result) {
          rows.push({
            key: `materials-row-${itemId}`,
            ingredients,
            result,
          });
        }
      }
      const craftIntoRows = getCraftResultIdsByIngredient(itemId)
        .map((resultId) => {
          const recipe2 = resolveCraftRecipe(resultId);
          if (!recipe2?.length) return null;
          if (!isCraftRecipeItemEligible(resultId, props.characterId)) return null;
          const ingredients = recipe2.map((ingredientId) => buildCraftNode(ingredientId)).filter((node) => !!node);
          const result = buildCraftNode(resultId);
          if (ingredients.length !== recipe2.length || !result) return null;
          return {
            key: `into-row-${resultId}`,
            ingredients,
            result,
          };
        })
        .filter((row) => !!row);
      rows.push(...craftIntoRows);
      return rows;
    });
    function getPreviewStageStyle(preview, tileSize) {
      return {
        width: `${preview.size.w * tileSize}px`,
        height: `${preview.size.h * tileSize}px`,
      };
    }
    function getPreviewCellStyle(cell, tileSize) {
      return getCellTranslateStyle(cell.x, cell.y, tileSize);
    }
    function getPreviewCellBg(type) {
      return getItemTypeCellBg(type) || "rgba(148, 163, 184, 0.09)";
    }
    function getPreviewCellBorder(rarity) {
      return getRarityCellBorder(rarity);
    }
    function getPreviewImageStyle(preview, emphasized = false) {
      const blurRadius = emphasized ? 26 : 16;
      return {
        filter: `drop-shadow(0 0 ${blurRadius}px ${getItemTypeShadowColor(preview.type)})`,
      };
    }
    const craftMaxHeight = computed(() => `${CRAFT_ROW_HEIGHT_REM * VISIBLE_ROWS}rem`);
    const craftAsideRef = ref(null);
    watch(
      currentItemId,
      () => {
        showCraftTreeView.value = false;
        if (craftAsideRef.value) {
          craftAsideRef.value.scrollTop = 0;
        }
      },
      { flush: "post" },
    );
    let craftDragStartY = 0;
    let craftDragScrollTop = 0;
    let craftDragging = false;
    function handleCraftAsideMouseDown(e) {
      if (showCraftTreeView.value) return;
      startCraftDrag(e);
    }
    function startCraftDrag(e) {
      const el = craftAsideRef.value;
      if (!el || el.scrollHeight <= el.clientHeight) return;
      craftDragStartY = e.clientY;
      craftDragScrollTop = el.scrollTop;
      craftDragging = true;
      window.addEventListener("mousemove", onCraftDragMove);
      window.addEventListener("mouseup", onCraftDragEnd);
    }
    function onCraftDragMove(e) {
      if (!craftDragging || !craftAsideRef.value) return;
      craftAsideRef.value.scrollTop = craftDragScrollTop - (e.clientY - craftDragStartY);
    }
    function onCraftDragEnd() {
      craftDragging = false;
      window.removeEventListener("mousemove", onCraftDragMove);
      window.removeEventListener("mouseup", onCraftDragEnd);
    }
    function handleCraftItemClick(itemId) {
      activeItemId.value = itemId;
    }
    const {
      showPopover,
      popoverItem,
      popoverPosition,
      popoverPinned,
      popoverPinKey,
      showItemPopover,
      hideItemPopover,
      handlePopoverEnter,
      handlePopoverLeave,
      handlePinReady,
      resetPopover,
      cleanupPopover,
    } = usePinnedItemPopover();
    function handleCraftItemHover(event, itemId) {
      if (itemId === currentItemId.value) return;
      const target = event.currentTarget;
      const def = ItemDatabase[itemId];
      if (!target || !def) return;
      if (!isItemAvailableForCharacter(def, props.characterId)) return;
      if (!isItemDefinitionUnlocked(def)) return;
      showItemPopover(
        {
          ...def,
          uid: "",
          x: 0,
          y: 0,
          rotation: 0,
        },
        target,
      );
    }
    function handleCraftItemLeave() {
      hideItemPopover();
    }
    function handleWindowKeydown(event) {
      if (event.key === "Escape" && props.show) {
        emit("close");
      }
    }
    onMounted(() => {
      window.addEventListener("keydown", handleWindowKeydown);
    });
    onUnmounted(() => {
      window.removeEventListener("keydown", handleWindowKeydown);
      window.removeEventListener("mousemove", onCraftDragMove);
      window.removeEventListener("mouseup", onCraftDragEnd);
      cleanupPopover();
    });
    __expose({
      toggleCraftTreeView,
    });
    return (_ctx, _cache) => {
      const _directive_container_resize = resolveDirective("container-resize");
      return (
        openBlock(),
        createBlock(
          Transition,
          { name: "item-detail-overlay" },
          {
            default: withCtx(() => [
              __props.show && currentItemDef.value && currentItemPreview.value
                ? (openBlock(),
                  createElementBlock(
                    "div",
                    {
                      key: 0,
                      "data-id": "item-detail-overlay",
                      "data-item-id": currentItemDef.value.id,
                      class: normalizeClass(unref(DETAIL_OVERLAY_SCRIM)),
                    },
                    [
                      createBaseVNode("div", _hoisted_2$2, [
                        createBaseVNode(
                          "div",
                          {
                            class: "flex min-h-full flex-col items-center px-6 py-10 sm:px-8 lg:px-12 xl:px-16",
                            onClick: _cache[2] || (_cache[2] = ($event) => emit("close")),
                          },
                          [
                            createBaseVNode("div", _hoisted_3$2, [
                              createBaseVNode(
                                "div",
                                {
                                  class: "item-detail-content w-full max-w-[80rem]",
                                  onClick: _cache[0] || (_cache[0] = withModifiers(() => {}, ["stop"])),
                                },
                                [
                                  createBaseVNode("div", _hoisted_4$2, [
                                    createBaseVNode("section", _hoisted_5$2, [
                                      createBaseVNode("div", _hoisted_6$2, [
                                        createBaseVNode("div", _hoisted_7$2, [
                                          createBaseVNode(
                                            "div",
                                            {
                                              class: "relative mx-auto",
                                              style: normalizeStyle(getPreviewStageStyle(currentItemPreview.value, heroTileSize.value)),
                                            },
                                            [
                                              (openBlock(true),
                                              createElementBlock(
                                                Fragment,
                                                null,
                                                renderList(currentItemPreview.value.cells, (cell, idx) => {
                                                  return (
                                                    openBlock(),
                                                    createBlock(
                                                      _sfc_main$b,
                                                      {
                                                        key: `hero-cell-${idx}`,
                                                        "cell-style": getPreviewCellStyle(cell, heroTileSize.value),
                                                        "show-icon": false,
                                                        "extra-class": "item-preview-cell border",
                                                        "custom-bg": getPreviewCellBg(currentItemPreview.value.type),
                                                        "custom-border": getPreviewCellBorder(currentItemPreview.value.rarity),
                                                      },
                                                      null,
                                                      8,
                                                      ["cell-style", "custom-bg", "custom-border"],
                                                    )
                                                  );
                                                }),
                                                128,
                                              )),
                                              createVNode(
                                                ItemDisplay,
                                                {
                                                  class: "relative z-10",
                                                  style: normalizeStyle(getPreviewImageStyle(currentItemPreview.value, true)),
                                                  cells: currentItemPreview.value.cells,
                                                  "tile-size": heroTileSize.value,
                                                  "buff-symbol-class": "sm",
                                                  image: currentItemPreview.value.image,
                                                  "item-id": currentItemPreview.value.itemId,
                                                  "trigger-points": currentItemPreview.value.triggerPoints,
                                                  "buff-points": currentItemPreview.value.buffPoints,
                                                  "item-type": currentItemPreview.value.type,
                                                  "disable-item-outline": props.disableItemOutline,
                                                },
                                                null,
                                                8,
                                                ["style", "cells", "tile-size", "image", "item-id", "trigger-points", "buff-points", "item-type", "disable-item-outline"],
                                              ),
                                            ],
                                            4,
                                          ),
                                        ]),
                                        createBaseVNode("div", _hoisted_8$2, [
                                          createBaseVNode(
                                            "div",
                                            {
                                              class: normalizeClass(["flex flex-col", unref(getRarityTextColor)(currentItemPreview.value.rarity)]),
                                            },
                                            [
                                              createBaseVNode("div", _hoisted_9$2, [
                                                headerMetaText.value
                                                  ? (openBlock(),
                                                    createElementBlock(
                                                      "div",
                                                      {
                                                        key: 0,
                                                        class: normalizeClass(unref(DETAIL_META_LABEL)),
                                                      },
                                                      toDisplayString(headerMetaText.value),
                                                      3,
                                                    ))
                                                  : createCommentVNode("", true),
                                                modPackName.value
                                                  ? (openBlock(),
                                                    createBlock(
                                                      _sfc_main$6,
                                                      {
                                                        key: 1,
                                                        "mod-name": modPackName.value,
                                                      },
                                                      null,
                                                      8,
                                                      ["mod-name"],
                                                    ))
                                                  : createCommentVNode("", true),
                                              ]),
                                              createBaseVNode("div", _hoisted_10$2, [
                                                createBaseVNode("h2", _hoisted_11$2, toDisplayString(currentItemPreview.value.name), 1),
                                                showCraftTreeAction.value
                                                  ? (openBlock(),
                                                    createElementBlock(
                                                      "button",
                                                      {
                                                        key: 0,
                                                        type: "button",
                                                        class: normalizeClass([
                                                          "flex h-8 w-8 shrink-0 items-center justify-center transition-colors",
                                                          showCraftTreeView.value ? unref(DETAIL_CRAFT_ACTIVE) : unref(DETAIL_CRAFT_INACTIVE),
                                                        ]),
                                                        title: unref(t)("ui.itemDetail.viewCraftTree"),
                                                        onClick: withModifiers(toggleCraftTreeView, ["stop"]),
                                                      },
                                                      [createVNode(unref(Network), { class: "icon-22" })],
                                                      10,
                                                      _hoisted_12$2,
                                                    ))
                                                  : createCommentVNode("", true),
                                                __props.showShopHighlight
                                                  ? (openBlock(),
                                                    createElementBlock(
                                                      "button",
                                                      {
                                                        key: 1,
                                                        type: "button",
                                                        class: normalizeClass([
                                                          "flex h-8 w-8 shrink-0 items-center justify-center transition-colors",
                                                          isCurrentItemHighlighted.value
                                                            ? "text-amber-300"
                                                            : canCurrentItemBeHighlighted.value
                                                              ? "text-slate-500 hover:text-amber-300"
                                                              : "cursor-not-allowed text-slate-700",
                                                        ]),
                                                        disabled: !canCurrentItemBeHighlighted.value && !isCurrentItemHighlighted.value,
                                                        title: isCurrentItemHighlighted.value
                                                          ? unref(t)("ui.itemDetail.removeShopHighlight")
                                                          : canCurrentItemBeHighlighted.value
                                                            ? unref(t)("ui.itemDetail.addShopHighlight")
                                                            : unref(t)("ui.itemDetail.shopHighlightUnavailable"),
                                                        onClick: withModifiers(toggleCurrentItemHighlight, ["stop"]),
                                                      },
                                                      [
                                                        createVNode(
                                                          unref(Star),
                                                          {
                                                            class: "icon-24",
                                                            fill: isCurrentItemHighlighted.value ? "currentColor" : "none",
                                                          },
                                                          null,
                                                          8,
                                                          ["fill"],
                                                        ),
                                                      ],
                                                      10,
                                                      _hoisted_13$2,
                                                    ))
                                                  : createCommentVNode("", true),
                                                __props.showLuckyShop
                                                  ? (openBlock(),
                                                    createElementBlock(
                                                      "button",
                                                      {
                                                        key: 2,
                                                        type: "button",
                                                        class: normalizeClass([
                                                          "flex h-8 w-8 ml-[-4px] shrink-0 items-center justify-center transition-opacity",
                                                          canCurrentItemBeLuckyShop.value || isCurrentItemLuckyShopSelected.value ? "opacity-100" : "cursor-not-allowed opacity-40",
                                                        ]),
                                                        disabled: !canCurrentItemBeLuckyShop.value && !isCurrentItemLuckyShopSelected.value,
                                                        title: isCurrentItemLuckyShopSelected.value
                                                          ? unref(t)("ui.itemDetail.removeShopLucky")
                                                          : canCurrentItemBeLuckyShop.value
                                                            ? unref(t)("ui.itemDetail.addShopLucky")
                                                            : unref(t)("ui.itemDetail.shopLuckyUnavailable"),
                                                        onClick: withModifiers(toggleCurrentItemLuckyShop, ["stop"]),
                                                      },
                                                      [
                                                        createBaseVNode(
                                                          "img",
                                                          {
                                                            src: unref(__vite_glob_0_12),
                                                            alt: "",
                                                            class: normalizeClass([
                                                              "icon-22 object-contain transition-[filter,opacity]",
                                                              isCurrentItemLuckyShopSelected.value
                                                                ? ""
                                                                : canCurrentItemBeLuckyShop.value
                                                                  ? "grayscale opacity-60 hover:grayscale-0 hover:opacity-100"
                                                                  : "grayscale opacity-35",
                                                            ]),
                                                            draggable: "false",
                                                          },
                                                          null,
                                                          10,
                                                          _hoisted_15$1,
                                                        ),
                                                      ],
                                                      10,
                                                      _hoisted_14$1,
                                                    ))
                                                  : createCommentVNode("", true),
                                              ]),
                                            ],
                                            2,
                                          ),
                                          headerBadges.value.length > 0
                                            ? (openBlock(),
                                              createElementBlock("div", _hoisted_16$1, [
                                                (openBlock(true),
                                                createElementBlock(
                                                  Fragment,
                                                  null,
                                                  renderList(headerBadges.value, (badge) => {
                                                    return (
                                                      openBlock(),
                                                      createElementBlock(
                                                        "span",
                                                        {
                                                          key: badge.key,
                                                          class: normalizeClass(["inline-flex items-center rounded px-2 py-1 text-sm leading-none tracking-wide align-middle", badge.styleClass]),
                                                        },
                                                        toDisplayString(badge.label),
                                                        3,
                                                      )
                                                    );
                                                  }),
                                                  128,
                                                )),
                                              ]))
                                            : createCommentVNode("", true),
                                          secondaryMetaText.value ? (openBlock(), createElementBlock("div", _hoisted_17$1, toDisplayString(secondaryMetaText.value), 1)) : createCommentVNode("", true),
                                        ]),
                                      ]),
                                      effectText.value || triggerDisplays.value.length > 0
                                        ? (openBlock(),
                                          createElementBlock("section", _hoisted_18$1, [
                                            effectText.value
                                              ? (openBlock(),
                                                createElementBlock(
                                                  "div",
                                                  {
                                                    key: 0,
                                                    class: normalizeClass(unref(DETAIL_EFFECT_TEXT)),
                                                  },
                                                  [
                                                    createVNode(
                                                      RichText,
                                                      {
                                                        text: effectText.value,
                                                        "icon-size": 15,
                                                        "status-desc-scope": "enemy",
                                                        onItemClick: handleCraftItemClick,
                                                      },
                                                      null,
                                                      8,
                                                      ["text"],
                                                    ),
                                                  ],
                                                  2,
                                                ))
                                              : createCommentVNode("", true),
                                            triggerDisplays.value.length > 0
                                              ? (openBlock(),
                                                createElementBlock("div", _hoisted_19$1, [
                                                  (openBlock(true),
                                                  createElementBlock(
                                                    Fragment,
                                                    null,
                                                    renderList(triggerDisplays.value, (display) => {
                                                      return (
                                                        openBlock(),
                                                        createElementBlock(
                                                          "div",
                                                          {
                                                            key: `${display.type}-${display.title}`,
                                                            class: "mt-4",
                                                          },
                                                          [
                                                            createBaseVNode("div", _hoisted_20$1, toDisplayString(display.title), 1),
                                                            createBaseVNode("div", _hoisted_21$1, [
                                                              (openBlock(true),
                                                              createElementBlock(
                                                                Fragment,
                                                                null,
                                                                renderList(display.rows, (row) => {
                                                                  return (
                                                                    openBlock(),
                                                                    createElementBlock(
                                                                      "div",
                                                                      {
                                                                        key: row.key,
                                                                        class: normalizeClass(unref(DETAIL_STAT_ROW)),
                                                                      },
                                                                      [
                                                                        createBaseVNode("span", _hoisted_22$1, toDisplayString(row.label), 1),
                                                                        createBaseVNode(
                                                                          "span",
                                                                          {
                                                                            class: normalizeClass([row.color, "flex items-center gap-1.5 font-medium"]),
                                                                          },
                                                                          [
                                                                            createTextVNode(toDisplayString(typeof row.value === "number" ? Math.round(row.value) : row.value) + " ", 1),
                                                                            row.icon
                                                                              ? (openBlock(),
                                                                                createElementBlock(
                                                                                  "img",
                                                                                  {
                                                                                    key: 0,
                                                                                    src: row.icon,
                                                                                    class: "h-4 w-4 object-contain",
                                                                                  },
                                                                                  null,
                                                                                  8,
                                                                                  _hoisted_23$1,
                                                                                ))
                                                                              : createCommentVNode("", true),
                                                                          ],
                                                                          2,
                                                                        ),
                                                                      ],
                                                                      2,
                                                                    )
                                                                  );
                                                                }),
                                                                128,
                                                              )),
                                                            ]),
                                                          ],
                                                        )
                                                      );
                                                    }),
                                                    128,
                                                  )),
                                                ]))
                                              : createCommentVNode("", true),
                                          ]))
                                        : createCommentVNode("", true),
                                      descText.value
                                        ? (openBlock(),
                                          createElementBlock("section", _hoisted_24$1, [
                                            createBaseVNode(
                                              "p",
                                              {
                                                class: normalizeClass(unref(DETAIL_FLAVOR_TEXT)),
                                              },
                                              toDisplayString(descText.value),
                                              3,
                                            ),
                                          ]))
                                        : createCommentVNode("", true),
                                    ]),
                                    withDirectives(
                                      (openBlock(),
                                      createElementBlock(
                                        "aside",
                                        {
                                          ref_key: "craftAsideRef",
                                          ref: craftAsideRef,
                                          class: normalizeClass(["min-w-0 shrink-0 w-[32rem] self-center", showCraftTreeView.value ? "overflow-hidden" : "overflow-y-auto py-4"]),
                                          style: normalizeStyle({ maxHeight: craftMaxHeight.value }),
                                          onMousedown: handleCraftAsideMouseDown,
                                        },
                                        [
                                          showCraftTreeView.value
                                            ? (openBlock(),
                                              createBlock(
                                                ItemCraftTree,
                                                {
                                                  key: 0,
                                                  "root-item-id": currentItemId.value,
                                                  "owned-item-ids": props.ownedItemIds,
                                                  "character-id": props.characterId,
                                                  "focused-item-id": currentItemId.value,
                                                  "disable-item-outline": props.disableItemOutline,
                                                  "size-variant": "overlay",
                                                  "show-back": false,
                                                  onItemClick: handleCraftTreeItemClick,
                                                },
                                                null,
                                                8,
                                                ["root-item-id", "owned-item-ids", "character-id", "focused-item-id", "disable-item-outline"],
                                              ))
                                            : (openBlock(),
                                              createElementBlock("div", _hoisted_25$1, [
                                                craftRows.value.length === 0
                                                  ? (openBlock(), createElementBlock("div", _hoisted_26$1, toDisplayString(unref(t)("ui.itemDetail.noRelatedCraftChains")), 1))
                                                  : createCommentVNode("", true),
                                                (openBlock(true),
                                                createElementBlock(
                                                  Fragment,
                                                  null,
                                                  renderList(craftRows.value, (row) => {
                                                    return (
                                                      openBlock(),
                                                      createElementBlock(
                                                        "section",
                                                        {
                                                          key: row.key,
                                                          class: "border-t border-slate-800/70 pt-4 pb-4 first:border-t-0 first:pt-0",
                                                        },
                                                        [
                                                          createBaseVNode("div", _hoisted_27$1, [
                                                            createBaseVNode(
                                                              "button",
                                                              {
                                                                type: "button",
                                                                class: "craft-node group flex flex-col items-center justify-center gap-2 text-center",
                                                                onClick: ($event) => handleCraftItemClick(row.result.itemId),
                                                                onMouseenter: ($event) => handleCraftItemHover($event, row.result.itemId),
                                                                onMouseleave: handleCraftItemLeave,
                                                              },
                                                              [
                                                                createBaseVNode(
                                                                  "div",
                                                                  {
                                                                    class: "relative",
                                                                    style: normalizeStyle(getPreviewStageStyle(row.result.preview, craftResultTileSize.value)),
                                                                  },
                                                                  [
                                                                    (openBlock(true),
                                                                    createElementBlock(
                                                                      Fragment,
                                                                      null,
                                                                      renderList(row.result.preview.cells, (cell, cellIdx) => {
                                                                        return (
                                                                          openBlock(),
                                                                          createBlock(
                                                                            _sfc_main$b,
                                                                            {
                                                                              key: `${row.result.itemId}-cell-${cellIdx}`,
                                                                              "cell-style": getPreviewCellStyle(cell, craftResultTileSize.value),
                                                                              "show-icon": false,
                                                                              "extra-class": "item-preview-cell border",
                                                                              "custom-bg": getPreviewCellBg(row.result.preview.type),
                                                                              "custom-border": getPreviewCellBorder(row.result.preview.rarity),
                                                                            },
                                                                            null,
                                                                            8,
                                                                            ["cell-style", "custom-bg", "custom-border"],
                                                                          )
                                                                        );
                                                                      }),
                                                                      128,
                                                                    )),
                                                                    createVNode(
                                                                      ItemDisplay,
                                                                      {
                                                                        class: "relative z-10",
                                                                        style: normalizeStyle(getPreviewImageStyle(row.result.preview, row.result.isFocused)),
                                                                        cells: row.result.preview.cells,
                                                                        "tile-size": craftResultTileSize.value,
                                                                        image: row.result.preview.image,
                                                                        "item-id": row.result.preview.itemId,
                                                                        "trigger-points": [],
                                                                        "buff-points": [],
                                                                        "item-type": row.result.preview.type,
                                                                        "disable-item-outline": props.disableItemOutline,
                                                                      },
                                                                      null,
                                                                      8,
                                                                      ["style", "cells", "tile-size", "image", "item-id", "item-type", "disable-item-outline"],
                                                                    ),
                                                                    createBaseVNode(
                                                                      "span",
                                                                      {
                                                                        class: normalizeClass([
                                                                          "flex whitespace-nowrap absolute top-full left-1/2 -translate-x-1/2 mt-2 text-xs leading-4 transition-colors",
                                                                          row.result.isFocused
                                                                            ? `${unref(getRarityTextColor)(row.result.preview.rarity)} font-semibold`
                                                                            : "text-slate-100 group-hover:text-white",
                                                                        ]),
                                                                      },
                                                                      toDisplayString(row.result.preview.name),
                                                                      3,
                                                                    ),
                                                                  ],
                                                                  4,
                                                                ),
                                                              ],
                                                              40,
                                                              _hoisted_28$1,
                                                            ),
                                                            _cache[5] || (_cache[5] = createBaseVNode("span", { class: "craft-operator mx-1 text-xl font-semibold text-slate-400" }, "=", -1)),
                                                            (openBlock(true),
                                                            createElementBlock(
                                                              Fragment,
                                                              null,
                                                              renderList(row.ingredients, (ingredient, index) => {
                                                                return (
                                                                  openBlock(),
                                                                  createElementBlock(
                                                                    Fragment,
                                                                    {
                                                                      key: `${row.key}-${ingredient.itemId}-${index}`,
                                                                    },
                                                                    [
                                                                      createBaseVNode(
                                                                        "button",
                                                                        {
                                                                          type: "button",
                                                                          class: "relative craft-node group flex flex-col items-center justify-center gap-2 text-center",
                                                                          onClick: ($event) => handleCraftItemClick(ingredient.itemId),
                                                                          onMouseenter: ($event) => handleCraftItemHover($event, ingredient.itemId),
                                                                          onMouseleave: handleCraftItemLeave,
                                                                        },
                                                                        [
                                                                          createBaseVNode(
                                                                            "div",
                                                                            {
                                                                              class: "relative",
                                                                              style: normalizeStyle(getPreviewStageStyle(ingredient.preview, craftIngredientTileSize.value)),
                                                                            },
                                                                            [
                                                                              (openBlock(true),
                                                                              createElementBlock(
                                                                                Fragment,
                                                                                null,
                                                                                renderList(ingredient.preview.cells, (cell, cellIdx) => {
                                                                                  return (
                                                                                    openBlock(),
                                                                                    createBlock(
                                                                                      _sfc_main$b,
                                                                                      {
                                                                                        key: `${ingredient.itemId}-cell-${cellIdx}`,
                                                                                        "cell-style": getPreviewCellStyle(cell, craftIngredientTileSize.value),
                                                                                        "show-icon": false,
                                                                                        "extra-class": "item-preview-cell border",
                                                                                        "custom-bg": getPreviewCellBg(ingredient.preview.type),
                                                                                        "custom-border": getPreviewCellBorder(ingredient.preview.rarity),
                                                                                      },
                                                                                      null,
                                                                                      8,
                                                                                      ["cell-style", "custom-bg", "custom-border"],
                                                                                    )
                                                                                  );
                                                                                }),
                                                                                128,
                                                                              )),
                                                                              createVNode(
                                                                                ItemDisplay,
                                                                                {
                                                                                  class: "relative z-10",
                                                                                  style: normalizeStyle(getPreviewImageStyle(ingredient.preview, ingredient.isFocused)),
                                                                                  cells: ingredient.preview.cells,
                                                                                  "tile-size": craftIngredientTileSize.value,
                                                                                  image: ingredient.preview.image,
                                                                                  "item-id": ingredient.preview.itemId,
                                                                                  "trigger-points": [],
                                                                                  "buff-points": [],
                                                                                  "item-type": ingredient.preview.type,
                                                                                  "disable-item-outline": props.disableItemOutline,
                                                                                },
                                                                                null,
                                                                                8,
                                                                                ["style", "cells", "tile-size", "image", "item-id", "item-type", "disable-item-outline"],
                                                                              ),
                                                                              createBaseVNode(
                                                                                "span",
                                                                                {
                                                                                  class: normalizeClass([
                                                                                    "flex whitespace-nowrap absolute top-full left-1/2 -translate-x-1/2 mt-2 text-xs leading-4 transition-colors",
                                                                                    ingredient.isFocused
                                                                                      ? `${unref(getRarityTextColor)(ingredient.preview.rarity)} font-semibold`
                                                                                      : "text-slate-400 group-hover:text-slate-50",
                                                                                  ]),
                                                                                },
                                                                                toDisplayString(ingredient.preview.name),
                                                                                3,
                                                                              ),
                                                                            ],
                                                                            4,
                                                                          ),
                                                                        ],
                                                                        40,
                                                                        _hoisted_29$1,
                                                                      ),
                                                                      index < row.ingredients.length - 1
                                                                        ? (openBlock(), createElementBlock("span", _hoisted_30$1, " + "))
                                                                        : createCommentVNode("", true),
                                                                    ],
                                                                    64,
                                                                  )
                                                                );
                                                              }),
                                                              128,
                                                            )),
                                                          ]),
                                                        ],
                                                      )
                                                    );
                                                  }),
                                                  128,
                                                )),
                                              ])),
                                        ],
                                        38,
                                      )),
                                      [[_directive_container_resize]],
                                    ),
                                  ]),
                                ],
                              ),
                            ]),
                            createBaseVNode("div", _hoisted_31$1, [
                              createBaseVNode(
                                "button",
                                {
                                  type: "button",
                                  class: normalizeClass(unref(DETAIL_CLOSE)),
                                  onClick: _cache[1] || (_cache[1] = withModifiers(($event) => emit("close"), ["stop"])),
                                },
                                toDisplayString(unref(t)("common.close")),
                                3,
                              ),
                            ]),
                          ],
                        ),
                      ]),
                      unref(showPopover)
                        ? (openBlock(),
                          createBlock(
                            ItemPopover,
                            {
                              key: 0,
                              item: unref(popoverItem),
                              show: unref(showPopover),
                              position: unref(popoverPosition),
                              "owned-item-ids": props.ownedItemIds,
                              pinned: unref(popoverPinned),
                              "pin-key": unref(popoverPinKey),
                              "highlighted-shop-item-ids": props.highlightedShopItemIds,
                              "highlightable-shop-item-ids": props.highlightableShopItemIds,
                              "lucky-shop-unlocked": props.luckyShopUnlocked,
                              "lucky-shop-selected-item-id": props.luckyShopSelectedItemId,
                              "lucky-shop-candidate-item-ids": props.luckyShopCandidateItemIds,
                              "show-recipe-materials": "",
                              onPopoverEnter: unref(handlePopoverEnter),
                              onPopoverLeave: unref(handlePopoverLeave),
                              onPinReady: unref(handlePinReady),
                              onToggleHighlightItem: _cache[3] || (_cache[3] = (itemId) => emit("toggle-highlight-item", itemId)),
                              onToggleLuckyItem: _cache[4] || (_cache[4] = (itemId) => emit("toggle-lucky-item", itemId)),
                              onClose: unref(resetPopover),
                            },
                            null,
                            8,
                            [
                              "item",
                              "show",
                              "position",
                              "owned-item-ids",
                              "pinned",
                              "pin-key",
                              "highlighted-shop-item-ids",
                              "highlightable-shop-item-ids",
                              "lucky-shop-unlocked",
                              "lucky-shop-selected-item-id",
                              "lucky-shop-candidate-item-ids",
                              "onPopoverEnter",
                              "onPopoverLeave",
                              "onPinReady",
                              "onClose",
                            ],
                          ))
                        : createCommentVNode("", true),
                    ],
                    10,
                    _hoisted_1$2,
                  ))
                : createCommentVNode("", true),
            ]),
            _: 1,
          },
        )
      );
    };
  },
});
const ItemDetailOverlay = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-56d6a740"]]);
const __vite_glob_0_726 = "" + new URL("上古监视者-红相-CXMn7q5S.png", import.meta.url).href;
const __vite_glob_0_727 = "" + new URL("上古监视者-绿相-BPPTPa66.png", import.meta.url).href;
const __vite_glob_0_728 = "" + new URL("上古监视者-蓝相-NO6k64ZV.png", import.meta.url).href;
const __vite_glob_0_729 = "" + new URL("上古造物-BtRCOnyz.png", import.meta.url).href;
const __vite_glob_0_730 = "" + new URL("不死鸟-CSwJK2fv.png", import.meta.url).href;
const __vite_glob_0_731 = "" + new URL("中史莱姆-DRZIy7Ny.png", import.meta.url).href;
const __vite_glob_0_732 = "" + new URL("伪龙-CAVOHeT8.png", import.meta.url).href;
const __vite_glob_0_733 = "" + new URL("兽人战士-B123OP8a.png", import.meta.url).href;
const __vite_glob_0_734 = "" + new URL("兽人法师-D8YvKSYY.png", import.meta.url).href;
const __vite_glob_0_735 = "" + new URL("兽人骑士-odea4u7B.png", import.meta.url).href;
const __vite_glob_0_736 = "" + new URL("冰蠕虫-B8yOxl9C.png", import.meta.url).href;
const __vite_glob_0_737 = "" + new URL("刺尾狮-D-XPBQNX.png", import.meta.url).href;
const __vite_glob_0_738 = "" + new URL("刺棘树精-S5wVrLM6.png", import.meta.url).href;
const __vite_glob_0_739 = "" + new URL("双头食人魔-CKYlxxcc.png", import.meta.url).href;
const __vite_glob_0_740 = "" + new URL("双足飞龙-CM_2KzPC.png", import.meta.url).href;
const __vite_glob_0_741 = "" + new URL("史拉蟾-DLbBNyOO.png", import.meta.url).href;
const __vite_glob_0_742 = "" + new URL("史莱姆-Ce5Rm9yp.png", import.meta.url).href;
const __vite_glob_0_743 = "" + new URL("史莱姆王-BcLrXF3R.png", import.meta.url).href;
const __vite_glob_0_744 = "" + new URL("哥布林-BNUe46cW.png", import.meta.url).href;
const __vite_glob_0_745 = "" + new URL("地牢之主-B_b-G2hV.png", import.meta.url).href;
const __vite_glob_0_746 = "" + new URL("地狱三头犬-DtiHxKuC.png", import.meta.url).href;
const __vite_glob_0_747 = "" + new URL("大蝙蝠-BMbN057f.png", import.meta.url).href;
const __vite_glob_0_748 = "" + new URL("夺心魔-vQFeHA-G.png", import.meta.url).href;
const __vite_glob_0_749 = "" + new URL("妖精龙-B7PYKVkk.png", import.meta.url).href;
const __vite_glob_0_750 = "" + new URL("守护核心-CtvfFt58.png", import.meta.url).href;
const __vite_glob_0_751 = "" + new URL("宝箱怪-DnZnFkvP.png", import.meta.url).href;
const __vite_glob_0_752 = "" + new URL("小史莱姆-Dheh-fuE.png", import.meta.url).href;
const __vite_glob_0_753 = "" + new URL("尤格罗斯魔-CwT9FNRB.png", import.meta.url).href;
const __vite_glob_0_754 = "" + new URL("山丘巨人-DgWzS0IM.png", import.meta.url).href;
const __vite_glob_0_755 = "" + new URL("岩浆怪-C0DqrA6T.png", import.meta.url).href;
const __vite_glob_0_756 = "" + new URL("巨怪-BoHcGsqk.png", import.meta.url).href;
const __vite_glob_0_757 = "" + new URL("巨恶雪怪-98VKZi3x.png", import.meta.url).href;
const __vite_glob_0_758 = "" + new URL("巨斧嘴鸟-CpT1EI5i.png", import.meta.url).href;
const __vite_glob_0_759 = "" + new URL("巨蝎-BlkA2s8T.png", import.meta.url).href;
const __vite_glob_0_760 = "" + new URL("幽影恶魔-CVFtCxuz.png", import.meta.url).href;
const __vite_glob_0_761 = "" + new URL("幽邃熊怪-i4AYfUYj.png", import.meta.url).href;
const __vite_glob_0_762 = "" + new URL("幽魂-Bck3TMMl.png", import.meta.url).href;
const __vite_glob_0_763 = "" + new URL("恐怖铠甲-CzSo2yFu.png", import.meta.url).href;
const __vite_glob_0_764 = "" + new URL("恶咒蛇人-DTjnEKsd.png", import.meta.url).href;
const __vite_glob_0_765 = "" + new URL("恶咒蛙-HXlp7vNR.png", import.meta.url).href;
const __vite_glob_0_766 = "" + new URL("木乃伊-B-eR5L67.png", import.meta.url).href;
const __vite_glob_0_767 = "" + new URL("木乃伊领主-CcAuVFEf.png", import.meta.url).href;
const __vite_glob_0_768 = "" + new URL("死亡骑士-C9upA8y_.png", import.meta.url).href;
const __vite_glob_0_769 = "" + new URL("毒爆虫-B8dyrma4.png", import.meta.url).href;
const __vite_glob_0_770 = "" + new URL("毒爆虫母巢-CZNKBLrW.png", import.meta.url).href;
const __vite_glob_0_771 = "" + new URL("活体铠甲-Q0oSrunh.png", import.meta.url).href;
const __vite_glob_0_772 = "" + new URL("流动泥怪-DTTXoVxN.png", import.meta.url).href;
const __vite_glob_0_773 = "" + new URL("浮游炮-DpvjPhxh.png", import.meta.url).href;
const __vite_glob_0_774 = "" + new URL("海鬼婆-DPF5d9ln.png", import.meta.url).href;
const __vite_glob_0_775 = "" + new URL("灾厄化身-DPzbigb4.png", import.meta.url).href;
const __vite_glob_0_776 = "" + new URL("灾厄魔女-DIM1P1dc.png", import.meta.url).href;
const __vite_glob_0_777 = "" + new URL("炎魔-5gos2_B_.png", import.meta.url).href;
const __vite_glob_0_778 = "" + new URL("燃火骷髅-BKCTSs5r.png", import.meta.url).href;
const __vite_glob_0_779 = "" + new URL("生命核心-CC9TDsYW.png", import.meta.url).href;
const __vite_glob_0_780 = "" + new URL("疫鼠-D16UCyw5.png", import.meta.url).href;
const __vite_glob_0_781 = "" + new URL("百足魔兽-BlJluqfH.png", import.meta.url).href;
const __vite_glob_0_782 = "" + new URL("相位蜘蛛-灵体化-CmNMmTw5.png", import.meta.url).href;
const __vite_glob_0_783 = "" + new URL("相位蜘蛛-BWs4mds7.png", import.meta.url).href;
const __vite_glob_0_784 = "" + new URL("眼魔_1-BlidDtRy.png", import.meta.url).href;
const __vite_glob_0_785 = "" + new URL("眼魔_5-DY3v2eLT.png", import.meta.url).href;
const __vite_glob_0_786 = "" + new URL("矮人萨满-pIhxQCQ5.png", import.meta.url).href;
const __vite_glob_0_787 = "" + new URL("石像鬼-rgcXoIpu.png", import.meta.url).href;
const __vite_glob_0_788 = "" + new URL("石化蜥蜴-DnGGnMTz.png", import.meta.url).href;
const __vite_glob_0_789 = "" + new URL("移位兽-D4isbpi8.png", import.meta.url).href;
const __vite_glob_0_790 = "" + new URL("穴居攫怪-DPnPxzrW.png", import.meta.url).href;
const __vite_glob_0_791 = "" + new URL("穴蜥人-D28J2R18.png", import.meta.url).href;
const __vite_glob_0_792 = "" + new URL("竞技场霸主-DvpIobfb.png", import.meta.url).href;
const __vite_glob_0_793 = "" + new URL("花妖-DnYBMO62.png", import.meta.url).href;
const __vite_glob_0_794 = "" + new URL("虚空眼魔-D1UVwOXj.png", import.meta.url).href;
const __vite_glob_0_795 = "" + new URL("蠕行之爪-BK5sRB46.png", import.meta.url).href;
const __vite_glob_0_796 = "" + new URL("血咒眼魔-BO36G9Ua.png", import.meta.url).href;
const __vite_glob_0_797 = "" + new URL("血肉魔像-CXiSKD_E.png", import.meta.url).href;
const __vite_glob_0_798 = "" + new URL("血魔-gwkNoLlH.png", import.meta.url).href;
const __vite_glob_0_799 = "" + new URL("角斗士-sEn3Lgcd.png", import.meta.url).href;
const __vite_glob_0_800 = "" + new URL("触手怪-DE6pjjE3.png", import.meta.url).href;
const __vite_glob_0_801 = "" + new URL("训练假人-4sux_RP1.png", import.meta.url).href;
const __vite_glob_0_802 = "" + new URL("诅咒仆从-BYSHkWx_.png", import.meta.url).href;
const __vite_glob_0_803 = "" + new URL("豪猪-CvucFupD.png", import.meta.url).href;
const __vite_glob_0_804 = "" + new URL("走路菇-BLLZoWIo.png", import.meta.url).href;
const __vite_glob_0_805 = "" + new URL("邪教大祭司-DQ-2v7Dw.png", import.meta.url).href;
const __vite_glob_0_806 = "" + new URL("邪灵犬-DYm998P3.png", import.meta.url).href;
const __vite_glob_0_807 = "" + new URL("酸性软泥怪-C1QKu2jF.png", import.meta.url).href;
const __vite_glob_0_808 = "" + new URL("重甲斗士-CPnjGcrm.png", import.meta.url).href;
const __vite_glob_0_809 = "" + new URL("风暴巨人-BvScImw9.png", import.meta.url).href;
const __vite_glob_0_810 = "" + new URL("飞蛇-BFp8U36t.png", import.meta.url).href;
const __vite_glob_0_811 = "" + new URL("食人魔-BpHwA-_d.png", import.meta.url).href;
const __vite_glob_0_812 = "" + new URL("食尸渡鸦-Cns4HStG.png", import.meta.url).href;
const __vite_glob_0_813 = "" + new URL("食尸鬼1-DxFLZuVT.png", import.meta.url).href;
const __vite_glob_0_814 = "" + new URL("食尸鬼3-DIeUwj2h.png", import.meta.url).href;
const __vite_glob_0_815 = "" + new URL("食腐龙-xyWHnv3l.png", import.meta.url).href;
const __vite_glob_0_816 = "" + new URL("饥饿的旅人_全身-K9D__Vdw.png", import.meta.url).href;
const __vite_glob_0_817 = "" + new URL("骷髅牛头人-DKZuKvTi.png", import.meta.url).href;
const __vite_glob_0_818 = "" + new URL("骸骨纳迦-D0emsgh0.png", import.meta.url).href;
const __vite_glob_0_819 = "" + new URL("鬣狗人-Ldi51_oR.png", import.meta.url).href;
const __vite_glob_0_820 = "" + new URL("鲨蜥兽-C-ogW6n_.png", import.meta.url).href;
const __vite_glob_0_821 = "" + new URL("鹰身女妖-Cg8Cs7Bs.png", import.meta.url).href;
const __vite_glob_0_822 = "" + new URL("龙巫妖-C3OuxKyG.png", import.meta.url).href;
const monsterImageModules = /* @__PURE__ */ Object.assign({
  "/src/assets/mosters/上古监视者-红相.png": __vite_glob_0_726,
  "/src/assets/mosters/上古监视者-绿相.png": __vite_glob_0_727,
  "/src/assets/mosters/上古监视者-蓝相.png": __vite_glob_0_728,
  "/src/assets/mosters/上古造物.png": __vite_glob_0_729,
  "/src/assets/mosters/不死鸟.png": __vite_glob_0_730,
  "/src/assets/mosters/中史莱姆.png": __vite_glob_0_731,
  "/src/assets/mosters/伪龙.png": __vite_glob_0_732,
  "/src/assets/mosters/兽人战士.png": __vite_glob_0_733,
  "/src/assets/mosters/兽人法师.png": __vite_glob_0_734,
  "/src/assets/mosters/兽人骑士.png": __vite_glob_0_735,
  "/src/assets/mosters/冰蠕虫.png": __vite_glob_0_736,
  "/src/assets/mosters/刺尾狮.png": __vite_glob_0_737,
  "/src/assets/mosters/刺棘树精.png": __vite_glob_0_738,
  "/src/assets/mosters/双头食人魔.png": __vite_glob_0_739,
  "/src/assets/mosters/双足飞龙.png": __vite_glob_0_740,
  "/src/assets/mosters/史拉蟾.png": __vite_glob_0_741,
  "/src/assets/mosters/史莱姆.png": __vite_glob_0_742,
  "/src/assets/mosters/史莱姆王.png": __vite_glob_0_743,
  "/src/assets/mosters/哥布林.png": __vite_glob_0_744,
  "/src/assets/mosters/地牢之主.png": __vite_glob_0_745,
  "/src/assets/mosters/地狱三头犬.png": __vite_glob_0_746,
  "/src/assets/mosters/大蝙蝠.png": __vite_glob_0_747,
  "/src/assets/mosters/夺心魔.png": __vite_glob_0_748,
  "/src/assets/mosters/妖精龙.png": __vite_glob_0_749,
  "/src/assets/mosters/守护核心.png": __vite_glob_0_750,
  "/src/assets/mosters/宝箱怪.png": __vite_glob_0_751,
  "/src/assets/mosters/小史莱姆.png": __vite_glob_0_752,
  "/src/assets/mosters/尤格罗斯魔.png": __vite_glob_0_753,
  "/src/assets/mosters/山丘巨人.png": __vite_glob_0_754,
  "/src/assets/mosters/岩浆怪.png": __vite_glob_0_755,
  "/src/assets/mosters/巨怪.png": __vite_glob_0_756,
  "/src/assets/mosters/巨恶雪怪.png": __vite_glob_0_757,
  "/src/assets/mosters/巨斧嘴鸟.png": __vite_glob_0_758,
  "/src/assets/mosters/巨蝎.png": __vite_glob_0_759,
  "/src/assets/mosters/幽影恶魔.png": __vite_glob_0_760,
  "/src/assets/mosters/幽邃熊怪.png": __vite_glob_0_761,
  "/src/assets/mosters/幽魂.png": __vite_glob_0_762,
  "/src/assets/mosters/恐怖铠甲.png": __vite_glob_0_763,
  "/src/assets/mosters/恶咒蛇人.png": __vite_glob_0_764,
  "/src/assets/mosters/恶咒蛙.png": __vite_glob_0_765,
  "/src/assets/mosters/木乃伊.png": __vite_glob_0_766,
  "/src/assets/mosters/木乃伊领主.png": __vite_glob_0_767,
  "/src/assets/mosters/死亡骑士.png": __vite_glob_0_768,
  "/src/assets/mosters/毒爆虫.png": __vite_glob_0_769,
  "/src/assets/mosters/毒爆虫母巢.png": __vite_glob_0_770,
  "/src/assets/mosters/活体铠甲.png": __vite_glob_0_771,
  "/src/assets/mosters/流动泥怪.png": __vite_glob_0_772,
  "/src/assets/mosters/浮游炮.png": __vite_glob_0_773,
  "/src/assets/mosters/海鬼婆.png": __vite_glob_0_774,
  "/src/assets/mosters/灾厄化身.png": __vite_glob_0_775,
  "/src/assets/mosters/灾厄魔女.png": __vite_glob_0_776,
  "/src/assets/mosters/炎魔.png": __vite_glob_0_777,
  "/src/assets/mosters/燃火骷髅.png": __vite_glob_0_778,
  "/src/assets/mosters/生命核心.png": __vite_glob_0_779,
  "/src/assets/mosters/疫鼠.png": __vite_glob_0_780,
  "/src/assets/mosters/百足魔兽.png": __vite_glob_0_781,
  "/src/assets/mosters/相位蜘蛛-灵体化.png": __vite_glob_0_782,
  "/src/assets/mosters/相位蜘蛛.png": __vite_glob_0_783,
  "/src/assets/mosters/眼魔_1.png": __vite_glob_0_784,
  "/src/assets/mosters/眼魔_5.png": __vite_glob_0_785,
  "/src/assets/mosters/矮人萨满.png": __vite_glob_0_786,
  "/src/assets/mosters/石像鬼.png": __vite_glob_0_787,
  "/src/assets/mosters/石化蜥蜴.png": __vite_glob_0_788,
  "/src/assets/mosters/移位兽.png": __vite_glob_0_789,
  "/src/assets/mosters/穴居攫怪.png": __vite_glob_0_790,
  "/src/assets/mosters/穴蜥人.png": __vite_glob_0_791,
  "/src/assets/mosters/竞技场霸主.png": __vite_glob_0_792,
  "/src/assets/mosters/花妖.png": __vite_glob_0_793,
  "/src/assets/mosters/虚空眼魔.png": __vite_glob_0_794,
  "/src/assets/mosters/蠕行之爪.png": __vite_glob_0_795,
  "/src/assets/mosters/血咒眼魔.png": __vite_glob_0_796,
  "/src/assets/mosters/血肉魔像.png": __vite_glob_0_797,
  "/src/assets/mosters/血魔.png": __vite_glob_0_798,
  "/src/assets/mosters/角斗士.png": __vite_glob_0_799,
  "/src/assets/mosters/触手怪.png": __vite_glob_0_800,
  "/src/assets/mosters/训练假人.png": __vite_glob_0_801,
  "/src/assets/mosters/诅咒仆从.png": __vite_glob_0_802,
  "/src/assets/mosters/豪猪.png": __vite_glob_0_803,
  "/src/assets/mosters/走路菇.png": __vite_glob_0_804,
  "/src/assets/mosters/邪教大祭司.png": __vite_glob_0_805,
  "/src/assets/mosters/邪灵犬.png": __vite_glob_0_806,
  "/src/assets/mosters/酸性软泥怪.png": __vite_glob_0_807,
  "/src/assets/mosters/重甲斗士.png": __vite_glob_0_808,
  "/src/assets/mosters/风暴巨人.png": __vite_glob_0_809,
  "/src/assets/mosters/飞蛇.png": __vite_glob_0_810,
  "/src/assets/mosters/食人魔.png": __vite_glob_0_811,
  "/src/assets/mosters/食尸渡鸦.png": __vite_glob_0_812,
  "/src/assets/mosters/食尸鬼1.png": __vite_glob_0_813,
  "/src/assets/mosters/食尸鬼3.png": __vite_glob_0_814,
  "/src/assets/mosters/食腐龙.png": __vite_glob_0_815,
  "/src/assets/mosters/饥饿的旅人_全身.png": __vite_glob_0_816,
  "/src/assets/mosters/骷髅牛头人.png": __vite_glob_0_817,
  "/src/assets/mosters/骸骨纳迦.png": __vite_glob_0_818,
  "/src/assets/mosters/鬣狗人.png": __vite_glob_0_819,
  "/src/assets/mosters/鲨蜥兽.png": __vite_glob_0_820,
  "/src/assets/mosters/鹰身女妖.png": __vite_glob_0_821,
  "/src/assets/mosters/龙巫妖.png": __vite_glob_0_822,
});
const monsterImageMap = {};
for (const [path, url] of Object.entries(monsterImageModules)) {
  const name = path.split("/").pop()?.replace(".png", "") || "";
  if (name) {
    monsterImageMap[name] = url;
  }
}
function getMonsterImageUrl(imageName) {
  return monsterImageMap[imageName];
}
function getEnemyImageUrl(enemy) {
  if (enemy.actionImageUrl) return enemy.actionImageUrl;
  if (enemy.imageUrl) return enemy.imageUrl;
  const monsterId = enemy.monsterId || createBuiltInMonsterId(enemy);
  const overrideUrl = getRuntimeGameConfig().monsters[monsterId]?.imageAssetUrl;
  if (overrideUrl) return overrideUrl;
  if (enemy.image) return getMonsterImageUrl(enemy.image);
  return void 0;
}
const _hoisted_1$1 = { class: "flex flex-col gap-4" };
const _hoisted_2$1 = {
  key: 0,
  class: "rounded-xl border border-slate-700/40 bg-slate-900/30 px-4 py-10 text-center text-sm text-slate-500",
};
const _hoisted_3$1 = { class: "flex flex-col gap-2" };
const _hoisted_4$1 = { class: "flex flex-wrap items-center gap-2" };
const _hoisted_5$1 = ["onMouseenter", "onClick", "onDblclick"];
const _hoisted_6$1 = ["src", "alt"];
const _hoisted_7$1 = {
  key: 1,
  class: "h-7 w-7 shrink-0 rounded bg-slate-800/80",
};
const _hoisted_8$1 = { class: "text-sm font-semibold" };
const _hoisted_9$1 = ["onMouseenter", "onClick", "onDblclick"];
const _hoisted_10$1 = ["src", "alt"];
const _hoisted_11$1 = {
  key: 1,
  class: "h-7 w-7 shrink-0 rounded bg-slate-800/80",
};
const _hoisted_12$1 = { class: "text-sm text-slate-200" };
const _hoisted_13$1 = {
  key: 0,
  class: "text-sm font-bold text-slate-500",
};
const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "CraftChainList",
  props: {
    groups: {},
    focusedItemId: { default: null },
    emptyText: { default: "" },
    ownedItemIds: {},
  },
  emits: ["itemClick", "itemDoubleClick"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const {
      showPopover,
      popoverItem,
      popoverPosition,
      popoverPinned,
      popoverPinKey,
      showItemPopover,
      hideItemPopover,
      handlePopoverEnter,
      handlePopoverLeave,
      handlePinReady,
      resetPopover,
      cleanupPopover,
    } = usePinnedItemPopover();
    const focusedItemIdSet = computed(() => new Set(props.focusedItemId ? [props.focusedItemId] : []));
    const resolvedEmptyText = computed(() => props.emptyText || t("ui.collection.craftChainEmpty"));
    function getItemImage(itemId) {
      const image = ItemDatabase[itemId]?.image;
      if (!image) return "";
      return getItemImageUrl(image) || "";
    }
    function rowContainsFocusedItem(row) {
      if (!props.focusedItemId) return false;
      return row.resultId === props.focusedItemId || row.ingredientIds.includes(props.focusedItemId);
    }
    function getChipClass(itemId) {
      return focusedItemIdSet.value.has(itemId)
        ? "border-cyan-400/70 bg-cyan-400/12 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.12)]"
        : "border-slate-700/50 bg-slate-800/70 text-slate-100 hover:border-slate-500/60 hover:bg-slate-700/70";
    }
    function handleItemMouseEnter(itemId, event) {
      const target = event.currentTarget;
      const def = ItemDatabase[itemId];
      if (!target || !def) return;
      showItemPopover(
        {
          ...def,
          uid: "",
          x: 0,
          y: 0,
          rotation: 0,
        },
        target,
      );
    }
    function handleItemMouseLeave() {
      hideItemPopover();
    }
    onUnmounted(() => {
      cleanupPopover();
    });
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock("div", _hoisted_1$1, [
          __props.groups.length === 0 ? (openBlock(), createElementBlock("div", _hoisted_2$1, toDisplayString(resolvedEmptyText.value), 1)) : createCommentVNode("", true),
          (openBlock(true),
          createElementBlock(
            Fragment,
            null,
            renderList(__props.groups, (group) => {
              return (
                openBlock(),
                createElementBlock(
                  "div",
                  {
                    key: group.rootId,
                    class: "rounded-xl border border-slate-700/40 bg-slate-900/30 p-3 shadow-[0_10px_30px_rgba(15,23,42,0.18)]",
                  },
                  [
                    createBaseVNode("div", _hoisted_3$1, [
                      (openBlock(true),
                      createElementBlock(
                        Fragment,
                        null,
                        renderList(group.rows, (row) => {
                          return (
                            openBlock(),
                            createElementBlock(
                              "div",
                              {
                                key: row.key,
                                class: normalizeClass([
                                  "rounded-lg border px-3 py-2 transition-colors",
                                  rowContainsFocusedItem(row) ? "border-cyan-500/40 bg-cyan-500/8" : "border-slate-700/40 bg-slate-950/50 hover:border-slate-600/60",
                                ]),
                                style: normalizeStyle({ marginLeft: `${row.depth * 1.375}rem` }),
                              },
                              [
                                createBaseVNode("div", _hoisted_4$1, [
                                  createBaseVNode(
                                    "button",
                                    {
                                      type: "button",
                                      class: normalizeClass(["craft-chip", getChipClass(row.resultId)]),
                                      onMouseenter: ($event) => handleItemMouseEnter(row.resultId, $event),
                                      onMouseleave: handleItemMouseLeave,
                                      onClick: ($event) => emit("itemClick", row.resultId),
                                      onDblclick: withModifiers(($event) => emit("itemDoubleClick", row.resultId), ["stop"]),
                                    },
                                    [
                                      getItemImage(row.resultId)
                                        ? (openBlock(),
                                          createElementBlock(
                                            "img",
                                            {
                                              key: 0,
                                              src: getItemImage(row.resultId),
                                              alt: unref(itemT)(row.resultId, "name"),
                                              class: "h-7 w-7 shrink-0 object-contain",
                                              draggable: "false",
                                            },
                                            null,
                                            8,
                                            _hoisted_6$1,
                                          ))
                                        : (openBlock(), createElementBlock("div", _hoisted_7$1)),
                                      createBaseVNode("span", _hoisted_8$1, toDisplayString(unref(itemT)(row.resultId, "name")), 1),
                                    ],
                                    42,
                                    _hoisted_5$1,
                                  ),
                                  _cache[0] || (_cache[0] = createBaseVNode("span", { class: "text-sm font-bold text-cyan-300" }, "=", -1)),
                                  (openBlock(true),
                                  createElementBlock(
                                    Fragment,
                                    null,
                                    renderList(row.ingredientIds, (ingredientId, index) => {
                                      return (
                                        openBlock(),
                                        createElementBlock(
                                          Fragment,
                                          {
                                            key: `${row.key}-${ingredientId}-${index}`,
                                          },
                                          [
                                            createBaseVNode(
                                              "button",
                                              {
                                                type: "button",
                                                class: normalizeClass(["craft-chip", getChipClass(ingredientId)]),
                                                onMouseenter: ($event) => handleItemMouseEnter(ingredientId, $event),
                                                onMouseleave: handleItemMouseLeave,
                                                onClick: ($event) => emit("itemClick", ingredientId),
                                                onDblclick: withModifiers(($event) => emit("itemDoubleClick", ingredientId), ["stop"]),
                                              },
                                              [
                                                getItemImage(ingredientId)
                                                  ? (openBlock(),
                                                    createElementBlock(
                                                      "img",
                                                      {
                                                        key: 0,
                                                        src: getItemImage(ingredientId),
                                                        alt: unref(itemT)(ingredientId, "name"),
                                                        class: "h-7 w-7 shrink-0 object-contain",
                                                        draggable: "false",
                                                      },
                                                      null,
                                                      8,
                                                      _hoisted_10$1,
                                                    ))
                                                  : (openBlock(), createElementBlock("div", _hoisted_11$1)),
                                                createBaseVNode("span", _hoisted_12$1, toDisplayString(unref(itemT)(ingredientId, "name")), 1),
                                              ],
                                              42,
                                              _hoisted_9$1,
                                            ),
                                            index < row.ingredientIds.length - 1 ? (openBlock(), createElementBlock("span", _hoisted_13$1, "+")) : createCommentVNode("", true),
                                          ],
                                          64,
                                        )
                                      );
                                    }),
                                    128,
                                  )),
                                ]),
                              ],
                              6,
                            )
                          );
                        }),
                        128,
                      )),
                    ]),
                  ],
                )
              );
            }),
            128,
          )),
          unref(showPopover)
            ? (openBlock(),
              createBlock(
                ItemPopover,
                {
                  key: 1,
                  item: unref(popoverItem),
                  show: unref(showPopover),
                  position: unref(popoverPosition),
                  "owned-item-ids": __props.ownedItemIds,
                  pinned: unref(popoverPinned),
                  "pin-key": unref(popoverPinKey),
                  "show-craftable-results": false,
                  "show-recipe-materials": "",
                  onPopoverEnter: unref(handlePopoverEnter),
                  onPopoverLeave: unref(handlePopoverLeave),
                  onPinReady: unref(handlePinReady),
                  onClose: unref(resetPopover),
                },
                null,
                8,
                ["item", "show", "position", "owned-item-ids", "pinned", "pin-key", "onPopoverEnter", "onPopoverLeave", "onPinReady", "onClose"],
              ))
            : createCommentVNode("", true),
        ])
      );
    };
  },
});
const CraftChainList = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-647b5579"]]);
const _hoisted_1 = { class: "flex items-center gap-3" };
const _hoisted_2 = { class: "text-xs opacity-70 ml-0.5" };
const _hoisted_3 = { class: "text-xs opacity-70 ml-0.5" };
const _hoisted_4 = {
  key: 0,
  class: "absolute right-full top-0 z-20 flex flex-col items-center gap-2 px-3 backdrop-blur-sm",
};
const _hoisted_5 = ["aria-label", "title", "onClick"];
const _hoisted_6 = ["src", "alt"];
const _hoisted_7 = {
  key: 0,
  class: "mx-auto flex w-fit flex-col gap-6",
};
const _hoisted_8 = ["data-item-group"];
const _hoisted_9 = { class: "flex items-center justify-center gap-2" };
const _hoisted_10 = { class: "flex items-center gap-2 rounded-full bg-slate-900/50 px-3 py-1" };
const _hoisted_11 = ["src", "alt"];
const _hoisted_12 = { class: "text-sm font-semibold text-slate-200" };
const _hoisted_13 = { class: "text-xs text-slate-500" };
const _hoisted_14 = ["data-item-id", "onClick", "onDblclick"];
const _hoisted_15 = {
  key: 1,
  class: "min-h-[18rem] flex items-center justify-center text-sm text-slate-600",
};
const _hoisted_16 = { class: "w-72 h-full min-h-0 flex flex-col gap-4 shrink-0" };
const _hoisted_17 = { class: "shrink-0 bg-slate-900/40 rounded-lg border border-slate-700/40 p-4 flex flex-col gap-3" };
const _hoisted_18 = { class: "flex items-center justify-between gap-3" };
const _hoisted_19 = { class: "text-xs font-semibold text-slate-400 uppercase tracking-wider" };
const _hoisted_20 = { class: "flex flex-col items-end gap-2" };
const _hoisted_21 = ["aria-pressed"];
const _hoisted_22 = ["aria-pressed"];
const _hoisted_23 = ["aria-pressed"];
const _hoisted_24 = ["aria-pressed"];
const _hoisted_25 = { class: "flex flex-col gap-1.5" };
const _hoisted_26 = { class: "text-xs text-slate-400" };
const _hoisted_27 = { class: "flex flex-col gap-1.5" };
const _hoisted_28 = { class: "text-xs text-slate-400" };
const _hoisted_29 = { value: "all" };
const _hoisted_30 = ["value"];
const _hoisted_31 = { class: "flex flex-col gap-1.5" };
const _hoisted_32 = { class: "text-xs text-slate-400" };
const _hoisted_33 = { value: "all" };
const _hoisted_34 = ["value"];
const _hoisted_35 = { class: "flex flex-col gap-1.5" };
const _hoisted_36 = { class: "text-xs text-slate-400" };
const _hoisted_37 = { value: "all" };
const _hoisted_38 = ["value"];
const _hoisted_39 = {
  key: 0,
  class: "flex flex-col gap-1.5",
};
const _hoisted_40 = { class: "text-xs text-slate-400" };
const _hoisted_41 = { value: "all" };
const _hoisted_42 = ["value"];
const _hoisted_43 = { class: "flex-1 min-h-0 bg-slate-900/40 rounded-lg border border-slate-700/40 overflow-hidden" };
const _hoisted_44 = {
  key: 0,
  class: "h-full overflow-y-auto p-4",
};
const _hoisted_45 = {
  key: 0,
  class: "flex min-h-full flex-col items-center justify-center gap-3 text-center",
};
const _hoisted_46 = { class: "flex min-h-[8rem] w-full items-center justify-center rounded-md border border-slate-700/30 bg-slate-800/40 px-3 py-4" };
const _hoisted_47 = { class: "text-base font-bold text-slate-400" };
const _hoisted_48 = { class: "text-sm leading-relaxed text-slate-500" };
const _hoisted_49 = { class: "text-center mb-3" };
const _hoisted_50 = { class: "text-base font-bold text-slate-100" };
const _hoisted_51 = { class: "flex flex-col items-center justify-center" };
const _hoisted_52 = { class: "text-xs text-slate-400" };
const _hoisted_53 = {
  key: 0,
  class: "mb-3 flex flex-col gap-2 rounded-md border border-cyan-500/30 bg-cyan-950/20 px-3 py-2",
};
const _hoisted_54 = { class: "flex items-center justify-between gap-2" };
const _hoisted_55 = { class: "flex flex-col gap-1 text-xs" };
const _hoisted_56 = { class: "flex items-center justify-between gap-3" };
const _hoisted_57 = { class: "font-mono text-cyan-100" };
const _hoisted_58 = { class: "flex items-center justify-between gap-3" };
const _hoisted_59 = { class: "font-mono text-cyan-100" };
const _hoisted_60 = { class: "bg-slate-800/40 rounded-md px-3 py-4 border border-slate-700/30 flex justify-center mb-3" };
const _hoisted_61 = { class: "flex flex-col gap-1.5 text-sm mb-3" };
const _hoisted_62 = { class: "flex justify-between items-center" };
const _hoisted_63 = { class: "text-slate-400" };
const _hoisted_64 = { class: "text-slate-300 text-sm leading-relaxed mb-3" };
const _hoisted_65 = { class: "flex flex-col gap-1.5 text-sm" };
const _hoisted_66 = {
  key: 0,
  class: "flex flex-col gap-1.5",
};
const _hoisted_67 = { class: "text-xs text-slate-500 mb-1" };
const _hoisted_68 = { class: "text-slate-400" };
const _hoisted_69 = ["src"];
const _hoisted_70 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_71 = { class: "text-xs text-cyan-400 uppercase mb-2 font-semibold tracking-wide" };
const _hoisted_72 = { class: "flex flex-col gap-2" };
const _hoisted_73 = ["onClick", "onDblclick"];
const _hoisted_74 = { class: "w-8 h-8 shrink-0 flex items-center justify-center" };
const _hoisted_75 = { class: "text-xs text-slate-300" };
const _hoisted_76 = { class: "text-xs text-cyan-400 uppercase mb-2 font-semibold tracking-wide" };
const _hoisted_77 = { class: "flex flex-col gap-2" };
const _hoisted_78 = ["onClick", "onDblclick"];
const _hoisted_79 = { class: "w-8 h-8 shrink-0 flex items-center justify-center" };
const _hoisted_80 = { class: "text-xs text-slate-300" };
const _hoisted_81 = { class: "text-sm text-slate-500 leading-relaxed" };
const _hoisted_82 = {
  key: 1,
  class: "h-full min-h-[17.5rem] flex items-center justify-center text-slate-600",
};
const _hoisted_83 = { class: "text-center" };
const _hoisted_84 = { class: "text-sm" };
const _hoisted_85 = { class: "h-full min-h-0 flex-1 min-w-0 bg-slate-900/40 rounded-lg p-4 border border-slate-700/40 overflow-y-auto overflow-x-hidden" };
const _hoisted_86 = { class: "w-72 h-full min-h-0 flex flex-col gap-4 shrink-0 overflow-y-auto" };
const _hoisted_87 = { class: "bg-slate-900/40 rounded-lg border border-slate-700/40 p-4 flex flex-col gap-3" };
const _hoisted_88 = { class: "flex items-center justify-between gap-3" };
const _hoisted_89 = { class: "text-xs font-semibold text-slate-400 uppercase tracking-wider" };
const _hoisted_90 = ["aria-pressed"];
const _hoisted_91 = { class: "flex flex-col gap-1.5" };
const _hoisted_92 = { class: "text-xs text-slate-400" };
const _hoisted_93 = { class: "flex flex-col gap-1.5" };
const _hoisted_94 = { class: "text-xs text-slate-400" };
const _hoisted_95 = { value: "all" };
const _hoisted_96 = ["value"];
const _hoisted_97 = { class: "flex flex-col gap-1.5" };
const _hoisted_98 = { class: "text-xs text-slate-400" };
const _hoisted_99 = { value: "all" };
const _hoisted_100 = ["value"];
const _hoisted_101 = { class: "flex flex-col gap-1.5" };
const _hoisted_102 = { class: "text-xs text-slate-400" };
const _hoisted_103 = { value: "all" };
const _hoisted_104 = ["value"];
const _hoisted_105 = {
  key: 0,
  class: "flex flex-col gap-1.5",
};
const _hoisted_106 = { class: "text-xs text-slate-400" };
const _hoisted_107 = { value: "all" };
const _hoisted_108 = ["value"];
const _hoisted_109 = { class: "bg-slate-900/40 rounded-lg border border-slate-700/40 p-4" };
const _hoisted_110 = { class: "text-xs font-semibold text-cyan-400 uppercase tracking-wider" };
const _hoisted_111 = { class: "mt-3 text-sm leading-relaxed text-slate-400" };
const _hoisted_112 = { class: "mt-4 rounded-lg border border-slate-700/40 bg-slate-950/40 px-3 py-2 text-xs text-slate-500" };
const _hoisted_113 = { class: "h-full min-h-0 flex-1 min-w-0 bg-slate-900/40 rounded-lg p-4 border border-slate-700/40 overflow-y-auto overflow-x-hidden" };
const _hoisted_114 = { class: "flex items-center justify-center gap-2 mb-3" };
const _hoisted_115 = { class: "flex items-center gap-1.5" };
const _hoisted_116 = { class: "text-md font-semibold text-slate-300" };
const _hoisted_117 = { class: "flex flex-wrap justify-center gap-3" };
const _hoisted_118 = ["data-monster-id", "onClick"];
const _hoisted_119 = ["src", "alt"];
const _hoisted_120 = { class: "text-sm font-medium text-slate-300 text-center" };
const _hoisted_121 = {
  key: 0,
  class: "flex items-center gap-2.5 mt-1.5",
};
const _hoisted_122 = { class: "text-sm text-red-400" };
const _hoisted_123 = { class: "text-sm text-orange-400" };
const _hoisted_124 = {
  key: 1,
  class: "flex items-center gap-2.5 mt-1.5",
};
const _hoisted_125 = { class: "w-72 h-full min-h-0 flex flex-col gap-4 shrink-0" };
const _hoisted_126 = { class: "flex-1 min-h-0 bg-slate-900/40 rounded-lg border border-slate-700/40 overflow-hidden" };
const _hoisted_127 = {
  key: 0,
  class: "h-full overflow-y-auto p-4",
};
const _hoisted_128 = {
  key: 0,
  class: "flex flex-col items-center justify-center min-h-[200px] text-center gap-3",
};
const _hoisted_129 = { class: "w-28 h-28 flex items-center justify-center codex-silhouette" };
const _hoisted_130 = ["src"];
const _hoisted_131 = { class: "text-xs text-slate-600" };
const _hoisted_132 = { class: "text-center mb-3" };
const _hoisted_133 = { class: "text-base font-bold text-slate-100" };
const _hoisted_134 = { class: "text-xs text-slate-400" };
const _hoisted_135 = { class: "bg-slate-800/40 rounded-md p-3 border border-slate-700/30 flex justify-center mb-3" };
const _hoisted_136 = { class: "w-28 h-28 flex items-center justify-center" };
const _hoisted_137 = ["src", "alt"];
const _hoisted_138 = { class: "text-xs text-red-400 uppercase mb-1.5 font-semibold tracking-wide" };
const _hoisted_139 = { class: "flex flex-col gap-1.5 text-sm p-2.5 bg-slate-800/30 rounded border border-slate-700/30 mb-3" };
const _hoisted_140 = { class: "flex justify-between items-center" };
const _hoisted_141 = { class: "text-slate-400" };
const _hoisted_142 = { class: "text-red-400 font-medium" };
const _hoisted_143 = { class: "flex justify-between items-center" };
const _hoisted_144 = { class: "text-slate-400" };
const _hoisted_145 = { class: "text-orange-400 font-medium" };
const _hoisted_146 = { class: "flex justify-between items-center" };
const _hoisted_147 = { class: "text-slate-400" };
const _hoisted_148 = { class: "text-slate-300" };
const _hoisted_149 = {
  key: 0,
  class: "flex justify-between items-center",
};
const _hoisted_150 = { class: "text-slate-400" };
const _hoisted_151 = { class: "text-cyan-400" };
const _hoisted_152 = { class: "text-xs text-amber-400 uppercase mb-1.5 font-semibold tracking-wide" };
const _hoisted_153 = { class: "mb-3 flex flex-col gap-1.5 rounded border border-amber-700/30 bg-amber-900/20 p-2.5" };
const _hoisted_154 = { class: "flex items-center gap-1" };
const _hoisted_155 = { class: "text-xs text-amber-300 font-semibold" };
const _hoisted_156 = { class: "text-xs text-amber-200/80" };
const _hoisted_157 = { class: "text-xs text-blue-400 uppercase mb-1.5 font-semibold tracking-wide" };
const _hoisted_158 = { class: "flex flex-col gap-2 rounded border border-blue-700/30 bg-blue-900/20 p-2.5" };
const _hoisted_159 = { class: "flex items-center justify-between mb-0.5" };
const _hoisted_160 = { class: "flex gap-1.5 items-center" };
const _hoisted_161 = { class: "text-sm text-blue-300 font-semibold" };
const _hoisted_162 = { class: "flex items-center gap-1.5 px-2 py-0.5 bg-blue-900/50 rounded" };
const _hoisted_163 = { class: "text-xs text-blue-400" };
const _hoisted_164 = { class: "text-xs text-blue-200/80" };
const _hoisted_165 = {
  key: 1,
  class: "h-full min-h-[17.5rem] flex items-center justify-center text-slate-600",
};
const _hoisted_166 = { class: "text-center" };
const _hoisted_167 = { class: "text-sm" };
const COLLECTION_VIEWPORT_OVERSCAN_PX = 480;
const COLLECTION_INITIAL_ITEM_BATCH = 36;
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "CollectionView",
  props: {
    embedded: { type: Boolean, default: false },
    itemsOnly: { type: Boolean, default: false },
    characterId: {},
    ownedItemIds: { default: () => [] },
    bannedItemIds: { default: () => [] },
    showShopHighlight: { type: Boolean, default: false },
    highlightedShopItemIds: { default: () => [] },
    highlightableShopItemIds: { default: () => [] },
    showLuckyShop: { type: Boolean, default: false },
    luckyShopUnlocked: { type: Boolean, default: false },
    luckyShopSelectedItemId: { default: null },
    luckyShopCandidateItemIds: { default: () => [] },
  },
  emits: ["back", "toggle-highlight-item", "toggle-lucky-item"],
  setup(__props, { emit: __emit }) {
    const codexStore = useCodexStore();
    const playerAcquiredItemsStore = usePlayerAcquiredItemsStore();
    const props = __props;
    const { embedded, itemsOnly } = toRefs(props);
    const emit = __emit;
    const rootClass = computed(() => {
      if (itemsOnly.value) return "h-full min-h-0 p-0 gap-0";
      if (embedded.value) return "h-full min-h-0 pl-20 pr-4 py-4 gap-4";
      return "h-screen pl-24 pr-6 py-8 gap-5";
    });
    const activeTab = ref("items");
    const detailItemId = ref(null);
    watch(
      itemsOnly,
      (enabled) => {
        if (enabled) activeTab.value = "items";
      },
      { immediate: true },
    );
    const itemGridContainer = ref(null);
    const sectionGridEls = /* @__PURE__ */ new Map();
    const collectionViewportTick = ref(0);
    let collectionViewportRaf = null;
    function setSectionGridRef(sectionId, el) {
      if (el instanceof HTMLElement) sectionGridEls.set(sectionId, el);
      else sectionGridEls.delete(sectionId);
    }
    function scheduleCollectionViewportUpdate() {
      if (collectionViewportRaf !== null) return;
      collectionViewportRaf = window.requestAnimationFrame(() => {
        collectionViewportRaf = null;
        collectionViewportTick.value += 1;
      });
    }
    function onCollectionGridScroll() {
      scheduleCollectionViewportUpdate();
    }
    function getCollectionGridBackgroundStyle() {
      const tile = layout.tileSize;
      const pad = Math.max(1, Math.round(tile * 0.05));
      const inner = Math.max(1, tile - pad * 2);
      const radius = Math.max(1, Math.round(inner * 0.08));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="${tile}"><rect x="${pad}" y="${pad}" width="${inner}" height="${inner}" rx="${radius}" fill="none" stroke="rgba(148,163,184,0.25)" stroke-width="1"/></svg>`;
      return {
        backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
        backgroundRepeat: "repeat",
        backgroundSize: `${tile}px ${tile}px`,
      };
    }
    function getItemGridBoundsPx(item) {
      const tile = layout.tileSize;
      let maxCellY = 0;
      for (const cell of item.cells) {
        if (cell.y > maxCellY) maxCellY = cell.y;
      }
      const top = item.y * tile;
      return { top, bottom: top + (maxCellY + 1) * tile };
    }
    function getVisibleSectionItems(section) {
      void collectionViewportTick.value;
      const container = itemGridContainer.value;
      const gridEl = sectionGridEls.get(section.id);
      if (!container || !gridEl) {
        return section.items.slice(0, COLLECTION_INITIAL_ITEM_BATCH);
      }
      const containerRect = container.getBoundingClientRect();
      const gridRect = gridEl.getBoundingClientRect();
      const visibleTop = containerRect.top - COLLECTION_VIEWPORT_OVERSCAN_PX - gridRect.top;
      const visibleBottom = containerRect.bottom + COLLECTION_VIEWPORT_OVERSCAN_PX - gridRect.top;
      return section.items.filter((item) => {
        if (selectedItem.value?.uid === item.uid) return true;
        const { top, bottom } = getItemGridBoundsPx(item);
        return bottom >= visibleTop && top <= visibleBottom;
      });
    }
    const filterType = ref("all");
    const filterRarity = ref("all");
    const filterTag = ref("all");
    const filterShopPurchasableOnly = ref(false);
    const filterOwnedRelatedOnly = ref(false);
    const filterUnacquiredOnly = ref(false);
    const filterModItemsOnly = ref(false);
    const filterModPackId = ref("all");
    const filterSearch = ref("");
    const selectedItem = ref(null);
    const devTriggerPreviewActive = ref(false);
    let devTriggerPreviewTimer = null;
    const BUILT_IN_ITEM_GROUP_ORDER = ["universal", "adventurer", "priestess", "assassin", "ranger"];
    const ITEM_TYPE_ORDER = ["weapon", "medium", "accessory", "defense", "bag", "relic", "consumable", "special"];
    const ITEM_RARITY_ORDER = ["common", "rare", "epic", "legendary", "mythic", "special"];
    function isDemoHiddenItemGroup(groupId) {
      return isDEMO;
    }
    function isItemGroupAvailableForCurrentCharacter(groupId) {
      if (!props.characterId || groupId === "universal") return true;
      if (characterCanUseAllCharacterExclusiveItems(props.characterId)) return true;
      return getCharacterItemPoolIds(props.characterId).includes(groupId);
    }
    function getItemGroupOrder() {
      const result = [...BUILT_IN_ITEM_GROUP_ORDER];
      const seen = new Set(result);
      for (const item of Object.values(ItemDatabase)) {
        const groupId = getItemOwnershipGroup(item);
        if (seen.has(groupId)) continue;
        seen.add(groupId);
        result.push(groupId);
      }
      return result;
    }
    function hasLockedCraftDependency(item, visited = /* @__PURE__ */ new Set()) {
      if (!item.recipe?.length || visited.has(item.id)) return false;
      const nextVisited = new Set(visited);
      nextVisited.add(item.id);
      return item.recipe.some((ingredientId) => {
        const ingredient = ItemDatabase[ingredientId];
        if (!ingredient) return false;
        if (!isItemDefinitionUnlocked(ingredient)) return true;
        return hasLockedCraftDependency(ingredient, nextVisited);
      });
    }
    function isCodexItemVisible(item) {
      if (item.hideFromCodex) return false;
      if (isDemoHiddenItemGroup(getItemOwnershipGroup(item)));
      if (!isItemAvailableForCharacter(item, props.characterId)) return false;
      if (embedded.value && !isItemDefinitionUnlocked(item)) return false;
      if (itemsOnly.value && !isItemDefinitionUnlocked(item)) return false;
      if (hasLockedCraftDependency(item)) return false;
      return true;
    }
    const displayItemGroupOrder = computed(() => getItemGroupOrder().filter((groupId) => isItemGroupAvailableForCurrentCharacter(groupId)));
    const visibleItemGroupIds = ref([...displayItemGroupOrder.value]);
    function resolveCharacterDisplayName(characterId) {
      return resolveCharacterPoolDisplayName(characterId);
    }
    function findCharacterAvatarForPoolId(poolId) {
      for (const character of Object.values(CharacterDatabase)) {
        if (character.itemPoolCharacterIds?.includes(poolId) && character.avatar) {
          return character.avatar;
        }
      }
      return void 0;
    }
    function getCharacterDisplayAvatar(characterId) {
      return CharacterDatabase[characterId]?.avatar ?? findCharacterAvatarForPoolId(characterId);
    }
    function getItemGroupLabel(groupId) {
      switch (groupId) {
        case "adventurer":
          return t("ui.collection.groupAdventurer");
        case "priestess":
          return t("ui.collection.groupPriestess");
        case "assassin":
          return t("ui.collection.groupAssassin");
        case "ranger":
          return t("ui.collection.groupRanger");
        default:
          if (groupId === "universal") return t("ui.collection.groupUniversal");
          return resolveCharacterDisplayName(groupId);
      }
    }
    function getItemGroupAvatar(groupId) {
      if (groupId === "universal") return void 0;
      return getCharacterDisplayAvatar(groupId);
    }
    function isItemGroupSelected(groupId) {
      return visibleItemGroupIds.value.includes(groupId);
    }
    function toggleItemGroup(groupId) {
      if (isItemGroupSelected(groupId)) {
        visibleItemGroupIds.value = visibleItemGroupIds.value.filter((id) => id !== groupId);
        return;
      }
      visibleItemGroupIds.value = [...visibleItemGroupIds.value, groupId];
    }
    function getCollectionItemStyle(item) {
      return getTranslateStyle(item.x * layout.tileSize, item.y * layout.tileSize, {
        pointerEvents: "none",
      });
    }
    function getCollectionItemOverlayStyle(item) {
      const maxX = Math.max(...item.cells.map((cell) => cell.x));
      const maxY = Math.max(...item.cells.map((cell) => cell.y));
      return {
        width: `${(maxX + 1) * layout.tileSize}px`,
        height: `${(maxY + 1) * layout.tileSize}px`,
      };
    }
    const selectedItemDefinition = computed(() => (selectedItem.value ? ItemDatabase[selectedItem.value.id] : null));
    const selectedItemDisplayBadges = computed(() => {
      const def = selectedItemDefinition.value;
      if (!def) return [];
      const badges = [];
      for (const tag of def.tags ?? []) {
        badges.push({
          key: tag,
          label: getTagName(tag),
          styleClass: getTagBadgeStyle(tag),
        });
      }
      if (def.type === "relic" && def.relicType?.length) {
        for (const relicType of def.relicType) {
          badges.unshift({
            key: `relicType:${relicType}`,
            label: getRelicTypeName(relicType),
            styleClass: getRelicTypeBadgeStyle(relicType),
          });
        }
      }
      return badges;
    });
    const isSelectedItemLocked = computed(() => (selectedItem.value ? isCollectionItemLocked(selectedItem.value) : false));
    const shouldShowDevTriggerPreview = computed(() => isDev && !!selectedItemDefinition.value);
    const selectedItemTriggerEffectLabel = computed(() => selectedItemDefinition.value?.triggerAnimation ?? "flash");
    const selectedItemSoundLabel = computed(() => selectedItemDefinition.value?.triggerSoundEffect ?? "none");
    function clearDevTriggerPreviewTimer() {
      if (devTriggerPreviewTimer === null) return;
      window.clearTimeout(devTriggerPreviewTimer);
      devTriggerPreviewTimer = null;
    }
    function handleDevTriggerPreviewTest() {
      if (!isDev || !selectedItemDefinition.value) return;
      audioManager.playItemSound(selectedItemDefinition.value);
      clearDevTriggerPreviewTimer();
      devTriggerPreviewActive.value = false;
      window.requestAnimationFrame(() => {
        devTriggerPreviewActive.value = true;
        devTriggerPreviewTimer = window.setTimeout(() => {
          devTriggerPreviewActive.value = false;
          devTriggerPreviewTimer = null;
        }, 650);
      });
    }
    onMounted(() => {
      scheduleCollectionViewportUpdate();
      window.addEventListener("resize", scheduleCollectionViewportUpdate);
    });
    onUnmounted(() => {
      clearDevTriggerPreviewTimer();
      window.removeEventListener("resize", scheduleCollectionViewportUpdate);
      if (collectionViewportRaf !== null) {
        window.cancelAnimationFrame(collectionViewportRaf);
        collectionViewportRaf = null;
      }
    });
    const selectedItemTriggerDisplays = computed(() => {
      if (!selectedItemDefinition.value) return [];
      return getItemDetailStatDisplays(selectedItemDefinition.value, DAMAGE_TYPE_ICONS, DEFAULT_CRIT_DAMAGE, {
        triggerPoints: getItemTriggerPoints(selectedItemDefinition.value),
      });
    });
    const selectedItemVisibleRecipeIds = computed(() => selectedItem.value?.recipe?.filter((ingredientId) => isCodexItemIdVisible(ingredientId)) ?? []);
    const selectedItemVisibleRequiredItemIds = computed(() => selectedItemDefinition.value?.requiredItemIds?.filter((itemId) => typeof itemId === "string" && isCodexItemIdVisible(itemId)) ?? []);
    const normalizedOwnedItemIds = computed(() => {
      const ids = /* @__PURE__ */ new Set();
      for (const id of props.ownedItemIds) {
        if (ItemDatabase[id]) ids.add(id);
      }
      return ids;
    });
    const normalizedBannedItemIds = computed(() => {
      const ids = /* @__PURE__ */ new Set();
      for (const id of props.bannedItemIds) {
        if (ItemDatabase[id]) ids.add(id);
      }
      return ids;
    });
    const canFilterOwnedRelated = computed(() => normalizedOwnedItemIds.value.size > 0);
    const ownedRelatedItemIds = computed(() => {
      const related = /* @__PURE__ */ new Set();
      for (const itemId of normalizedOwnedItemIds.value) {
        for (const relatedItemId of getOneLevelRelatedItems(itemId)) {
          related.add(relatedItemId);
        }
      }
      return related;
    });
    const filterTypeOptions = computed(() => {
      const types = /* @__PURE__ */ new Set();
      for (const item of Object.values(ItemDatabase)) {
        if (!isCodexItemVisible(item)) continue;
        types.add(item.type);
      }
      return [...types].sort((a, b) => getItemTypeName(a).localeCompare(getItemTypeName(b)));
    });
    const filterRarityOptions = computed(() => {
      const rarities = /* @__PURE__ */ new Set();
      for (const item of Object.values(ItemDatabase)) {
        if (!isCodexItemVisible(item)) continue;
        rarities.add(item.rarity);
      }
      return [...rarities].sort((a, b) => ITEM_RARITY_ORDER.indexOf(a) - ITEM_RARITY_ORDER.indexOf(b));
    });
    const filterTagOptions = computed(() => {
      const tags = /* @__PURE__ */ new Set();
      for (const item of Object.values(ItemDatabase)) {
        if (!isCodexItemVisible(item)) continue;
        if (item.tags) for (const t2 of item.tags) tags.add(t2);
      }
      return [...tags].sort((a, b) => getTagName(a).localeCompare(getTagName(b)));
    });
    const modPackFilterOptions = computed(() => getEnabledWorkshopItemPackOptions());
    const showModPackFilter = computed(() => modPackFilterOptions.value.length > 0);
    watch(displayItemGroupOrder, (groups) => {
      const validGroupIds = new Set(groups);
      const nextVisibleGroupIds = visibleItemGroupIds.value.filter((groupId) => validGroupIds.has(groupId));
      for (const groupId of groups) {
        if (!nextVisibleGroupIds.includes(groupId)) nextVisibleGroupIds.push(groupId);
      }
      visibleItemGroupIds.value = nextVisibleGroupIds;
    });
    watch(canFilterOwnedRelated, (canFilter) => {
      if (!canFilter) filterOwnedRelatedOnly.value = false;
    });
    watch(showModPackFilter, (visible) => {
      if (!visible) filterModPackId.value = "all";
    });
    watch(
      modPackFilterOptions,
      (options) => {
        if (filterModPackId.value !== "all" && !options.some((pack) => pack.packId === filterModPackId.value)) {
          filterModPackId.value = "all";
        }
      },
      { deep: true },
    );
    watch(
      [filterType, filterRarity, filterTag, filterShopPurchasableOnly, filterOwnedRelatedOnly, filterUnacquiredOnly, filterModItemsOnly, filterModPackId, filterSearch, visibleItemGroupIds],
      () => {
        selectedItem.value = null;
      },
    );
    const selectedMonster = ref(null);
    const selectedMonsterKey = ref("");
    const selectedMonsterPreview = computed(() => selectedMonster.value?.previewConfig || null);
    const MONSTER_GROUP_ORDER = ["normal", "elite", "boss"];
    const monsterGroups = computed(() =>
      MONSTER_GROUP_ORDER.map((category) => ({
        category,
        monsters: MonsterDatabase.filter((monster) => monster.category === category),
      })).filter((group) => group.monsters.length > 0),
    );
    const totalMonsterCount = computed(() => {
      return MonsterDatabase.length;
    });
    function selectMonster(monster) {
      selectedMonster.value = monster;
      selectedMonsterKey.value = monster.id;
    }
    function getCodexMonsterImageUrl(monster) {
      return getEnemyImageUrl({ monsterId: monster.id, image: monster.image, name: monster.name });
    }
    function isMonsterUnlocked(monster) {
      return codexStore.isMonsterUnlocked(monster.id);
    }
    function getMonsterCategoryLabel(category) {
      switch (category) {
        case "elite":
          return t("ui.collection.monsterGroupElite");
        case "boss":
          return t("ui.collection.monsterGroupBoss");
        default:
          return t("ui.collection.monsterGroupNormal");
      }
    }
    watch(activeTab, (tab) => {
      selectedItem.value = null;
      selectedMonster.value = null;
      selectedMonsterKey.value = "";
      if (tab === "items") nextTick(() => scheduleCollectionViewportUpdate());
    });
    function isCodexShopPurchasable(item) {
      if (item.type === "special") return false;
      if (item.rarity === "special") return false;
      if (item.noShop) return false;
      if (item.noDirectObtain) return false;
      if (item.recipe && item.recipe.length > 0) return false;
      return true;
    }
    function isCodexItemIdVisible(itemId) {
      const item = ItemDatabase[itemId];
      return !!item && isCodexItemVisible(item);
    }
    function isCollectionItemLocked(item) {
      const def = ItemDatabase[item.id];
      return !!def && !isItemDefinitionUnlocked(def);
    }
    function isCollectionItemBanned(item) {
      return normalizedBannedItemIds.value.has(item.id);
    }
    function hasPlayerAcquiredItem(itemId) {
      return playerAcquiredItemsStore.acquiredItemIdSet.has(itemId);
    }
    function getItemUnlockCondition(item) {
      const def = ItemDatabase[item.id];
      return def ? getItemUnlockConditionText(def) : "";
    }
    function matchesItemFilters(itemId) {
      const item = ItemDatabase[itemId];
      if (!item || !isCodexItemVisible(item)) return false;
      if (filterModItemsOnly.value && !isWorkshopItemDefinition(itemId)) return false;
      if (filterModPackId.value !== "all" && getWorkshopItemPackId(itemId) !== filterModPackId.value) return false;
      if (filterUnacquiredOnly.value && hasPlayerAcquiredItem(itemId)) return false;
      if (filterOwnedRelatedOnly.value && !ownedRelatedItemIds.value.has(itemId)) return false;
      if (filterShopPurchasableOnly.value && !isCodexShopPurchasable(item)) return false;
      if (filterType.value !== "all" && item.type !== filterType.value) return false;
      if (filterRarity.value !== "all" && item.rarity !== filterRarity.value) return false;
      if (filterTag.value !== "all" && (!item.tags || !item.tags.includes(filterTag.value))) return false;
      const keyword = filterSearch.value.trim().toLowerCase();
      if (!keyword) return true;
      const searchFields = [
        itemT(item.id, "name"),
        itemT(item.id, "desc"),
        itemT(item.id, "effect"),
        getItemTypeName(item.type),
        getRarityName(item.rarity),
        ...(item.tags || []).map((tag) => getTagName(tag)),
      ];
      const haystack = searchFields.filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(keyword);
    }
    const filteredCodexItems = computed(() => Object.values(ItemDatabase).filter((item) => matchesItemFilters(item.id)));
    function buildPlacedCollectionItems(filteredItems) {
      const itemsWithShapes = filteredItems
        .map((item) => {
          const rawCells = getItemShapeCells(item);
          if (rawCells.length === 0) return null;
          const minX = Math.min(...rawCells.map((c) => c.x));
          const minY = Math.min(...rawCells.map((c) => c.y));
          const cells = rawCells.map((c) => ({ x: c.x - minX, y: c.y - minY }));
          const triggerPoints = getItemTriggerPoints(item).map((tp) => ({
            x: tp.x - minX,
            y: tp.y - minY,
            side: tp.side,
            type: tp.type,
          }));
          const rawBuffPoints = getItemBuffPoints(item);
          const buffPoints = rawBuffPoints.map((bp) => ({
            x: bp.x - minX,
            y: bp.y - minY,
            buffType: bp.buffType,
            symbol: bp.buffType === "star" ? "★" : bp.buffType === "diamond" ? "◆" : "●",
            isValidTarget: false,
          }));
          return { def: item, cells, triggerPoints, buffPoints };
        })
        .filter(Boolean);
      itemsWithShapes.sort(
        (a, b) =>
          ITEM_TYPE_ORDER.indexOf(a.def.type) - ITEM_TYPE_ORDER.indexOf(b.def.type) ||
          ITEM_RARITY_ORDER.indexOf(a.def.rarity) - ITEM_RARITY_ORDER.indexOf(b.def.rarity) ||
          b.cells.length - a.cells.length ||
          itemT(a.def.id, "name").localeCompare(itemT(b.def.id, "name")),
      );
      const occupied = /* @__PURE__ */ new Set();
      const result = [];
      const maxY = 200;
      for (const { def, cells, triggerPoints, buffPoints } of itemsWithShapes) {
        let placed = false;
        for (let py = 0; py < maxY && !placed; py++) {
          for (let px = 0; px < COLLECTION_GRID_W && !placed; px++) {
            const canPlace = cells.every((c) => {
              const gx = px + c.x;
              const gy = py + c.y;
              return gx >= 0 && gx < COLLECTION_GRID_W && !occupied.has(`${gx},${gy}`);
            });
            if (canPlace) {
              cells.forEach((c) => occupied.add(`${px + c.x},${py + c.y}`));
              result.push({
                uid: def.id,
                groupId: getItemOwnershipGroup(def),
                id: def.id,
                name: itemT(def.id, "name"),
                type: def.type,
                rarity: def.rarity,
                description: itemT(def.id, "desc"),
                effectDescription: itemT(def.id, "effect"),
                image: def.image,
                x: px,
                y: py,
                cells,
                triggerPoints,
                buffPoints,
                tags: def.tags,
                triggerTypeEffects: def.triggerTypeEffects,
                recipe: def.recipe,
                consumableUsage: def.consumableUsage,
              });
              placed = true;
            }
          }
        }
      }
      return result;
    }
    function getPlacedItemsGridHeight(items) {
      if (items.length === 0) return 0;
      let maxY = 0;
      for (const item of items) {
        for (const c of item.cells) {
          const gy = item.y + c.y;
          if (gy > maxY) maxY = gy;
        }
      }
      return maxY + 1;
    }
    const itemGroupOptions = computed(() =>
      displayItemGroupOrder.value.map((groupId) => ({
        id: groupId,
        label: getItemGroupLabel(groupId),
        avatar: getItemGroupAvatar(groupId),
      })),
    );
    const itemSections = computed(() =>
      displayItemGroupOrder.value
        .filter((groupId) => isItemGroupSelected(groupId))
        .map((groupId) => {
          const items = buildPlacedCollectionItems(filteredCodexItems.value.filter((item) => getItemOwnershipGroup(item) === groupId));
          return {
            id: groupId,
            label: getItemGroupLabel(groupId),
            avatar: getItemGroupAvatar(groupId),
            items,
            gridHeight: getPlacedItemsGridHeight(items),
          };
        })
        .filter((section) => section.items.length > 0),
    );
    const placedItems = computed(() => itemSections.value.flatMap((section) => section.items));
    const filteredItemCount = computed(() => placedItems.value.length);
    watch(
      itemSections,
      () => {
        nextTick(() => scheduleCollectionViewportUpdate());
      },
      { flush: "post" },
    );
    watch(
      () => layout.tileSize,
      () => scheduleCollectionViewportUpdate(),
    );
    const allCraftChainGroups = computed(() => getAllCraftChainGroups());
    function isCraftChainRowVisible(row) {
      return isCodexItemIdVisible(row.resultId) && row.ingredientIds.every((ingredientId) => isCodexItemIdVisible(ingredientId));
    }
    function filterCraftChainGroupForCodex(group) {
      const rows = group.rows.filter(isCraftChainRowVisible);
      if (rows.length === 0) return null;
      return {
        ...group,
        rows,
        itemIds: group.itemIds.filter((itemId) => isCodexItemIdVisible(itemId)),
      };
    }
    const visibleCraftChainGroups = computed(() => allCraftChainGroups.value.map((group) => filterCraftChainGroupForCodex(group)).filter((group) => group !== null));
    const filteredCraftChainGroups = computed(() => visibleCraftChainGroups.value.filter((group) => craftChainGroupMatches(group, (itemId) => matchesItemFilters(itemId))));
    function selectItem(item) {
      if (selectedItem.value?.uid === item.uid) {
        selectedItem.value = null;
        return;
      }
      selectedItem.value = item;
    }
    function openItemDetail(itemId) {
      const item = ItemDatabase[itemId];
      if (!item || !isCodexItemVisible(item)) return;
      if (!isItemDefinitionUnlocked(item)) return;
      detailItemId.value = itemId;
    }
    function getOneLevelRelatedItems(itemId) {
      const related = /* @__PURE__ */ new Set([itemId]);
      const def = ItemDatabase[itemId];
      if (!def) return related;
      if (def.recipe) {
        for (const ing of def.recipe) {
          related.add(ing);
        }
      }
      for (const item of Object.values(ItemDatabase)) {
        if (!item.recipe || item.recipe.length === 0) continue;
        if (item.recipe.includes(itemId)) {
          related.add(item.id);
        }
      }
      return related;
    }
    const relatedItemIds = computed(() => {
      if (!selectedItem.value) return null;
      return getOneLevelRelatedItems(selectedItem.value.id);
    });
    function isItemDimmed(itemId) {
      if (!relatedItemIds.value || relatedItemIds.value.size <= 1) return false;
      return !relatedItemIds.value.has(itemId);
    }
    function getItemDisplayClass(item) {
      if (isItemDimmed(item.id)) return "codex-item-dimmed";
      return "codex-item-normal";
    }
    function getIngredientData(itemId) {
      const def = ItemDatabase[itemId];
      if (!def || !isCodexItemVisible(def)) return null;
      const rawCells = getItemShapeCells(def);
      if (rawCells.length === 0) return null;
      const minX = Math.min(...rawCells.map((c) => c.x));
      const minY = Math.min(...rawCells.map((c) => c.y));
      const cells = rawCells.map((c) => ({ x: c.x - minX, y: c.y - minY }));
      return { name: itemT(itemId, "name"), image: def.image, type: def.type, cells };
    }
    function ingredientTileSize(cells) {
      if (cells.length === 0) return 8;
      const maxX = Math.max(...cells.map((c) => c.x));
      const maxY = Math.max(...cells.map((c) => c.y));
      const w = maxX + 1;
      const h = maxY + 1;
      return Math.floor(32 / Math.max(w, h));
    }
    function selectPlacedItemAndScroll(target) {
      selectedItem.value = target;
      nextTick(() => {
        if (!itemGridContainer.value) return;
        const container = itemGridContainer.value;
        const sectionElement = container.querySelector(`[data-item-group="${target.groupId}"]`);
        const sectionTop = sectionElement?.offsetTop ?? 0;
        const itemTop = sectionTop + target.y * layout.tileSize;
        const itemBottom = itemTop + (Math.max(...target.cells.map((c) => c.y)) + 1) * layout.tileSize;
        const containerHeight = container.clientHeight;
        const scrollTop = container.scrollTop;
        if (itemTop < scrollTop || itemBottom > scrollTop + containerHeight) {
          container.scrollTo({
            top: Math.max(0, itemTop - containerHeight / 2 + (itemBottom - itemTop) / 2),
            behavior: "smooth",
          });
        }
        scheduleCollectionViewportUpdate();
      });
    }
    function navigateToItem(itemId) {
      const target = placedItems.value.find((i) => i.id === itemId);
      if (target) {
        selectPlacedItemAndScroll(target);
        return;
      }
      const def = ItemDatabase[itemId];
      if (!def || !isCodexItemVisible(def)) return;
      activeTab.value = "items";
      filterType.value = "all";
      filterRarity.value = "all";
      filterTag.value = "all";
      filterShopPurchasableOnly.value = false;
      filterOwnedRelatedOnly.value = false;
      filterUnacquiredOnly.value = false;
      filterModItemsOnly.value = false;
      filterModPackId.value = "all";
      filterSearch.value = "";
      const groupId = getItemOwnershipGroup(def);
      if (!visibleItemGroupIds.value.includes(groupId)) {
        visibleItemGroupIds.value = [...visibleItemGroupIds.value, groupId];
      }
      nextTick(() => {
        const nextTarget = placedItems.value.find((i) => i.id === itemId);
        if (nextTarget) selectPlacedItemAndScroll(nextTarget);
      });
    }
    function handleBack() {
      emit("back");
    }
    return (_ctx, _cache) => {
      const _directive_container_resize = resolveDirective("container-resize");
      return (
        openBlock(),
        createElementBlock(
          "div",
          {
            "data-id": "collection-view",
            class: normalizeClass([unref(META_PAGE_COLLECTION), rootClass.value]),
          },
          [
            !unref(itemsOnly)
              ? (openBlock(),
                createElementBlock(
                  "div",
                  {
                    key: 0,
                    class: normalizeClass(unref(META_HEADER_COLLECTION)),
                  },
                  [
                    createBaseVNode("div", _hoisted_1, [
                      createVNode(
                        unref(BookOpen),
                        {
                          class: normalizeClass(unref(META_ICON_PURPLE)),
                        },
                        null,
                        8,
                        ["class"],
                      ),
                      createBaseVNode(
                        "h1",
                        {
                          class: normalizeClass(unref(META_TITLE)),
                        },
                        toDisplayString(unref(t)("ui.collection.title")),
                        3,
                      ),
                      createBaseVNode(
                        "div",
                        {
                          class: normalizeClass([unref(META_TAB_RAIL), "ml-2"]),
                        },
                        [
                          createBaseVNode(
                            "button",
                            {
                              "data-id": "collection-tab-items",
                              class: normalizeClass([
                                "px-3 py-1 rounded-md text-sm font-medium transition-all",
                                activeTab.value === "items" ? unref(META_TAB_ACTIVE).purple : unref(META_TAB_INACTIVE),
                              ]),
                              onClick: _cache[0] || (_cache[0] = ($event) => (activeTab.value = "items")),
                            },
                            [createTextVNode(toDisplayString(unref(t)("ui.collection.itemsTab")) + " ", 1), createBaseVNode("span", _hoisted_2, toDisplayString(filteredItemCount.value), 1)],
                            2,
                          ),
                          createBaseVNode(
                            "button",
                            {
                              "data-id": "collection-tab-monsters",
                              class: normalizeClass([
                                "px-3 py-1 rounded-md text-sm font-medium transition-all",
                                activeTab.value === "monsters" ? unref(META_TAB_ACTIVE).red : unref(META_TAB_INACTIVE),
                              ]),
                              onClick: _cache[1] || (_cache[1] = ($event) => (activeTab.value = "monsters")),
                            },
                            [createTextVNode(toDisplayString(unref(t)("ui.collection.monstersTab")) + " ", 1), createBaseVNode("span", _hoisted_3, toDisplayString(totalMonsterCount.value), 1)],
                            2,
                          ),
                        ],
                        2,
                      ),
                    ]),
                    createVNode(
                      PixelButton,
                      {
                        "data-id": "collection-back",
                        variant: "secondary",
                        size: "sm",
                        onClick: handleBack,
                      },
                      {
                        default: withCtx(() => [createVNode(unref(ArrowLeft), { class: "icon-16" }), createBaseVNode("span", null, toDisplayString(unref(t)("ui.collection.back")), 1)]),
                        _: 1,
                      },
                    ),
                  ],
                  2,
                ))
              : createCommentVNode("", true),
            createBaseVNode(
              "div",
              {
                class: normalizeClass([unref(META_PANEL_MAIN_COLLECTION), unref(itemsOnly) ? "w-full rounded-none" : ""]),
              },
              [
                activeTab.value === "items"
                  ? (openBlock(),
                    createElementBlock(
                      Fragment,
                      { key: 0 },
                      [
                        !unref(itemsOnly)
                          ? (openBlock(),
                            createElementBlock("div", _hoisted_4, [
                              (openBlock(true),
                              createElementBlock(
                                Fragment,
                                null,
                                renderList(itemGroupOptions.value, (group) => {
                                  return (
                                    openBlock(),
                                    createElementBlock(
                                      "button",
                                      {
                                        key: group.id,
                                        type: "button",
                                        class: normalizeClass([
                                          "w-11 h-11 rounded-lg border-2 transition-all flex items-center justify-center overflow-hidden",
                                          isItemGroupSelected(group.id)
                                            ? "border-purple-500/60 bg-purple-900/20 text-slate-100"
                                            : "border-slate-700/60 bg-slate-800/30 text-slate-500 hover:border-slate-600/70 hover:text-slate-300",
                                        ]),
                                        "aria-label": group.label,
                                        title: group.label,
                                        onClick: ($event) => toggleItemGroup(group.id),
                                      },
                                      [
                                        group.id === "universal"
                                          ? (openBlock(),
                                            createBlock(unref(Package), {
                                              key: 0,
                                              class: "icon-16 text-slate-300",
                                            }))
                                          : group.avatar
                                            ? (openBlock(),
                                              createElementBlock(
                                                "img",
                                                {
                                                  key: 1,
                                                  src: group.avatar,
                                                  alt: group.label,
                                                  class: "w-full h-full object-cover",
                                                },
                                                null,
                                                8,
                                                _hoisted_6,
                                              ))
                                            : (openBlock(),
                                              createBlock(unref(User), {
                                                key: 2,
                                                class: "icon-16 text-slate-400",
                                              })),
                                      ],
                                      10,
                                      _hoisted_5,
                                    )
                                  );
                                }),
                                128,
                              )),
                            ]))
                          : createCommentVNode("", true),
                        withDirectives(
                          (openBlock(),
                          createElementBlock(
                            "div",
                            {
                              ref_key: "itemGridContainer",
                              ref: itemGridContainer,
                              class: "h-full min-h-0 flex-1 min-w-0 bg-slate-900/40 rounded-lg border border-slate-700/40 overflow-y-auto overflow-x-hidden p-3",
                              onScrollPassive: onCollectionGridScroll,
                            },
                            [
                              itemSections.value.length > 0
                                ? (openBlock(),
                                  createElementBlock("div", _hoisted_7, [
                                    (openBlock(true),
                                    createElementBlock(
                                      Fragment,
                                      null,
                                      renderList(itemSections.value, (section) => {
                                        return (
                                          openBlock(),
                                          createElementBlock(
                                            "section",
                                            {
                                              key: section.id,
                                              "data-item-group": section.id,
                                              class: "flex flex-col gap-3",
                                            },
                                            [
                                              createBaseVNode("div", _hoisted_9, [
                                                _cache[20] || (_cache[20] = createBaseVNode("div", { class: "w-12 border-t border-slate-700/30" }, null, -1)),
                                                createBaseVNode("div", _hoisted_10, [
                                                  section.id === "universal"
                                                    ? (openBlock(),
                                                      createBlock(unref(Package), {
                                                        key: 0,
                                                        class: "icon-14 text-slate-300",
                                                      }))
                                                    : section.avatar
                                                      ? (openBlock(),
                                                        createElementBlock(
                                                          "img",
                                                          {
                                                            key: 1,
                                                            src: section.avatar,
                                                            alt: section.label,
                                                            class: "w-6 h-6 rounded-full object-cover",
                                                          },
                                                          null,
                                                          8,
                                                          _hoisted_11,
                                                        ))
                                                      : createCommentVNode("", true),
                                                  createBaseVNode("span", _hoisted_12, toDisplayString(section.label), 1),
                                                  createBaseVNode("span", _hoisted_13, toDisplayString(section.items.length), 1),
                                                ]),
                                                _cache[21] || (_cache[21] = createBaseVNode("div", { class: "w-12 border-t border-slate-700/30" }, null, -1)),
                                              ]),
                                              createBaseVNode(
                                                "div",
                                                {
                                                  class: "relative",
                                                  style: normalizeStyle({
                                                    width: unref(COLLECTION_GRID_W) * unref(layout).tileSize + "px",
                                                    height: section.gridHeight * unref(layout).tileSize + "px",
                                                  }),
                                                  ref_for: true,
                                                  ref: (el) => setSectionGridRef(section.id, el),
                                                },
                                                [
                                                  createBaseVNode(
                                                    "div",
                                                    {
                                                      class: "pointer-events-none absolute inset-0",
                                                      "aria-hidden": "true",
                                                      style: normalizeStyle(getCollectionGridBackgroundStyle()),
                                                    },
                                                    null,
                                                    4,
                                                  ),
                                                  (openBlock(true),
                                                  createElementBlock(
                                                    Fragment,
                                                    null,
                                                    renderList(getVisibleSectionItems(section), (item) => {
                                                      return (
                                                        openBlock(),
                                                        createElementBlock(
                                                          "div",
                                                          {
                                                            key: item.uid,
                                                            "data-id": "collection-item",
                                                            "data-item-id": item.id,
                                                            class: normalizeClass(["absolute hover:z-10", getItemDisplayClass(item)]),
                                                            style: normalizeStyle(getCollectionItemStyle(item)),
                                                            onClick: ($event) => selectItem(item),
                                                            onDblclick: withModifiers(($event) => openItemDetail(item.id), ["stop"]),
                                                          },
                                                          [
                                                            createVNode(
                                                              ItemDisplay,
                                                              {
                                                                cells: item.cells,
                                                                "tile-size": unref(layout).tileSize,
                                                                image: item.image,
                                                                "item-id": item.id,
                                                                "trigger-points": [],
                                                                "buff-points": [],
                                                                "is-selected": selectedItem.value?.uid === item.uid,
                                                                "item-type": item.type,
                                                                "disable-item-outline": "",
                                                                "selected-border-color": "rgba(168, 85, 247, 0.9)",
                                                                interactive: "",
                                                                "cell-class": "hover:brightness-110",
                                                                class: normalizeClass(isCollectionItemLocked(item) ? "codex-locked-item-display" : ""),
                                                              },
                                                              null,
                                                              8,
                                                              ["cells", "tile-size", "image", "item-id", "is-selected", "item-type", "class"],
                                                            ),
                                                            isCollectionItemBanned(item) && item.image
                                                              ? (openBlock(),
                                                                createBlock(
                                                                  _sfc_main$a,
                                                                  {
                                                                    key: 0,
                                                                    "image-url": unref(getItemImageUrl)(item.image),
                                                                    effect: "solid",
                                                                    color: "rgba(239, 68, 68, 0.75)",
                                                                    "object-fit": "fill",
                                                                    class: "pointer-events-none absolute inset-0 z-[7]",
                                                                    style: normalizeStyle(getCollectionItemOverlayStyle(item)),
                                                                  },
                                                                  null,
                                                                  8,
                                                                  ["image-url", "style"],
                                                                ))
                                                              : createCommentVNode("", true),
                                                          ],
                                                          46,
                                                          _hoisted_14,
                                                        )
                                                      );
                                                    }),
                                                    128,
                                                  )),
                                                ],
                                                4,
                                              ),
                                            ],
                                            8,
                                            _hoisted_8,
                                          )
                                        );
                                      }),
                                      128,
                                    )),
                                  ]))
                                : (openBlock(), createElementBlock("div", _hoisted_15, toDisplayString(unref(t)("ui.collection.emptyState")), 1)),
                            ],
                            32,
                          )),
                          [[_directive_container_resize]],
                        ),
                        createBaseVNode("div", _hoisted_16, [
                          createBaseVNode("div", _hoisted_17, [
                            createBaseVNode("div", _hoisted_18, [
                              createBaseVNode("h3", _hoisted_19, toDisplayString(unref(t)("ui.collection.filterTitle")), 1),
                              createBaseVNode("div", _hoisted_20, [
                                createBaseVNode(
                                  "button",
                                  {
                                    type: "button",
                                    class: "flex items-center gap-2 text-xs text-slate-400 transition-colors hover:text-slate-200",
                                    "aria-pressed": filterShopPurchasableOnly.value,
                                    onClick: _cache[2] || (_cache[2] = ($event) => (filterShopPurchasableOnly.value = !filterShopPurchasableOnly.value)),
                                  },
                                  [
                                    createBaseVNode("span", null, toDisplayString(unref(t)("ui.collection.shopPurchasableOnly")), 1),
                                    createBaseVNode(
                                      "span",
                                      {
                                        class: normalizeClass([
                                          "relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors",
                                          filterShopPurchasableOnly.value ? "border-emerald-400/70 bg-emerald-500/80" : "border-slate-600/60 bg-slate-700/80",
                                        ]),
                                      },
                                      [
                                        createBaseVNode(
                                          "span",
                                          {
                                            class: normalizeClass([
                                              "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                                              filterShopPurchasableOnly.value ? "translate-x-4" : "translate-x-0",
                                            ]),
                                          },
                                          null,
                                          2,
                                        ),
                                      ],
                                      2,
                                    ),
                                  ],
                                  8,
                                  _hoisted_21,
                                ),
                                canFilterOwnedRelated.value
                                  ? (openBlock(),
                                    createElementBlock(
                                      "button",
                                      {
                                        key: 0,
                                        type: "button",
                                        class: "flex items-center gap-2 text-xs text-slate-400 transition-colors hover:text-slate-200",
                                        "aria-pressed": filterOwnedRelatedOnly.value,
                                        onClick: _cache[3] || (_cache[3] = ($event) => (filterOwnedRelatedOnly.value = !filterOwnedRelatedOnly.value)),
                                      },
                                      [
                                        createBaseVNode("span", null, toDisplayString(unref(t)("ui.collection.ownedRelatedOnly")), 1),
                                        createBaseVNode(
                                          "span",
                                          {
                                            class: normalizeClass([
                                              "relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors",
                                              filterOwnedRelatedOnly.value ? "border-purple-400/70 bg-purple-500/80" : "border-slate-600/60 bg-slate-700/80",
                                            ]),
                                          },
                                          [
                                            createBaseVNode(
                                              "span",
                                              {
                                                class: normalizeClass([
                                                  "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                                                  filterOwnedRelatedOnly.value ? "translate-x-4" : "translate-x-0",
                                                ]),
                                              },
                                              null,
                                              2,
                                            ),
                                          ],
                                          2,
                                        ),
                                      ],
                                      8,
                                      _hoisted_22,
                                    ))
                                  : createCommentVNode("", true),
                                createBaseVNode(
                                  "button",
                                  {
                                    type: "button",
                                    class: "flex items-center gap-2 text-xs text-slate-400 transition-colors hover:text-slate-200",
                                    "aria-pressed": filterUnacquiredOnly.value,
                                    onClick: _cache[4] || (_cache[4] = ($event) => (filterUnacquiredOnly.value = !filterUnacquiredOnly.value)),
                                  },
                                  [
                                    createBaseVNode("span", null, toDisplayString(unref(t)("ui.collection.unacquiredOnly")), 1),
                                    createBaseVNode(
                                      "span",
                                      {
                                        class: normalizeClass([
                                          "relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors",
                                          filterUnacquiredOnly.value ? "border-amber-300/70 bg-amber-500/80" : "border-slate-600/60 bg-slate-700/80",
                                        ]),
                                      },
                                      [
                                        createBaseVNode(
                                          "span",
                                          {
                                            class: normalizeClass([
                                              "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                                              filterUnacquiredOnly.value ? "translate-x-4" : "translate-x-0",
                                            ]),
                                          },
                                          null,
                                          2,
                                        ),
                                      ],
                                      2,
                                    ),
                                  ],
                                  8,
                                  _hoisted_23,
                                ),
                                createBaseVNode(
                                  "button",
                                  {
                                    type: "button",
                                    class: "flex items-center gap-2 text-xs text-slate-400 transition-colors hover:text-slate-200",
                                    "aria-pressed": filterModItemsOnly.value,
                                    onClick: _cache[5] || (_cache[5] = ($event) => (filterModItemsOnly.value = !filterModItemsOnly.value)),
                                  },
                                  [
                                    createBaseVNode("span", null, toDisplayString(unref(t)("ui.collection.modItemsOnly")), 1),
                                    createBaseVNode(
                                      "span",
                                      {
                                        class: normalizeClass([
                                          "relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors",
                                          filterModItemsOnly.value ? "border-cyan-300/70 bg-cyan-500/80" : "border-slate-600/60 bg-slate-700/80",
                                        ]),
                                      },
                                      [
                                        createBaseVNode(
                                          "span",
                                          {
                                            class: normalizeClass([
                                              "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                                              filterModItemsOnly.value ? "translate-x-4" : "translate-x-0",
                                            ]),
                                          },
                                          null,
                                          2,
                                        ),
                                      ],
                                      2,
                                    ),
                                  ],
                                  8,
                                  _hoisted_24,
                                ),
                              ]),
                            ]),
                            createBaseVNode("div", _hoisted_25, [
                              createBaseVNode("label", _hoisted_26, toDisplayString(unref(t)("ui.collection.search")), 1),
                              withDirectives(
                                createBaseVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => (filterSearch.value = $event)),
                                    "data-id": "collection-search",
                                    type: "text",
                                    class:
                                      "w-full px-3 py-1 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm placeholder:text-slate-600 focus:outline-none focus:border-purple-500/50 transition-colors",
                                  },
                                  null,
                                  512,
                                ),
                                [[vModelText, filterSearch.value]],
                              ),
                            ]),
                            createBaseVNode("div", _hoisted_27, [
                              createBaseVNode("label", _hoisted_28, toDisplayString(unref(t)("ui.collection.type")), 1),
                              withDirectives(
                                createBaseVNode(
                                  "select",
                                  {
                                    "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => (filterType.value = $event)),
                                    class:
                                      "w-full px-3 py-1.5 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm focus:outline-none focus:border-purple-500/50 transition-colors",
                                  },
                                  [
                                    createBaseVNode("option", _hoisted_29, toDisplayString(unref(t)("ui.collection.all")), 1),
                                    (openBlock(true),
                                    createElementBlock(
                                      Fragment,
                                      null,
                                      renderList(filterTypeOptions.value, (opt) => {
                                        return (
                                          openBlock(),
                                          createElementBlock(
                                            "option",
                                            {
                                              key: opt,
                                              value: opt,
                                            },
                                            toDisplayString(unref(getItemTypeName)(opt)),
                                            9,
                                            _hoisted_30,
                                          )
                                        );
                                      }),
                                      128,
                                    )),
                                  ],
                                  512,
                                ),
                                [[vModelSelect, filterType.value]],
                              ),
                            ]),
                            createBaseVNode("div", _hoisted_31, [
                              createBaseVNode("label", _hoisted_32, toDisplayString(unref(t)("ui.collection.rarity")), 1),
                              withDirectives(
                                createBaseVNode(
                                  "select",
                                  {
                                    "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => (filterRarity.value = $event)),
                                    class:
                                      "w-full px-3 py-1.5 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm focus:outline-none focus:border-purple-500/50 transition-colors",
                                  },
                                  [
                                    createBaseVNode("option", _hoisted_33, toDisplayString(unref(t)("ui.collection.all")), 1),
                                    (openBlock(true),
                                    createElementBlock(
                                      Fragment,
                                      null,
                                      renderList(filterRarityOptions.value, (opt) => {
                                        return (
                                          openBlock(),
                                          createElementBlock(
                                            "option",
                                            {
                                              key: opt,
                                              value: opt,
                                            },
                                            toDisplayString(unref(getRarityName)(opt)),
                                            9,
                                            _hoisted_34,
                                          )
                                        );
                                      }),
                                      128,
                                    )),
                                  ],
                                  512,
                                ),
                                [[vModelSelect, filterRarity.value]],
                              ),
                            ]),
                            createBaseVNode("div", _hoisted_35, [
                              createBaseVNode("label", _hoisted_36, toDisplayString(unref(t)("ui.collection.tag")), 1),
                              withDirectives(
                                createBaseVNode(
                                  "select",
                                  {
                                    "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => (filterTag.value = $event)),
                                    class:
                                      "w-full px-3 py-1.5 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm focus:outline-none focus:border-purple-500/50 transition-colors",
                                  },
                                  [
                                    createBaseVNode("option", _hoisted_37, toDisplayString(unref(t)("ui.collection.all")), 1),
                                    (openBlock(true),
                                    createElementBlock(
                                      Fragment,
                                      null,
                                      renderList(filterTagOptions.value, (opt) => {
                                        return (
                                          openBlock(),
                                          createElementBlock(
                                            "option",
                                            {
                                              key: opt,
                                              value: opt,
                                            },
                                            toDisplayString(unref(getTagName)(opt)),
                                            9,
                                            _hoisted_38,
                                          )
                                        );
                                      }),
                                      128,
                                    )),
                                  ],
                                  512,
                                ),
                                [[vModelSelect, filterTag.value]],
                              ),
                            ]),
                            showModPackFilter.value
                              ? (openBlock(),
                                createElementBlock("div", _hoisted_39, [
                                  createBaseVNode("label", _hoisted_40, toDisplayString(unref(t)("ui.collection.modPack")), 1),
                                  withDirectives(
                                    createBaseVNode(
                                      "select",
                                      {
                                        "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => (filterModPackId.value = $event)),
                                        class:
                                          "w-full px-3 py-1.5 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm focus:outline-none focus:border-purple-500/50 transition-colors",
                                      },
                                      [
                                        createBaseVNode("option", _hoisted_41, toDisplayString(unref(t)("ui.collection.all")), 1),
                                        (openBlock(true),
                                        createElementBlock(
                                          Fragment,
                                          null,
                                          renderList(modPackFilterOptions.value, (pack) => {
                                            return (
                                              openBlock(),
                                              createElementBlock(
                                                "option",
                                                {
                                                  key: pack.packId,
                                                  value: pack.packId,
                                                },
                                                toDisplayString(pack.packName),
                                                9,
                                                _hoisted_42,
                                              )
                                            );
                                          }),
                                          128,
                                        )),
                                      ],
                                      512,
                                    ),
                                    [[vModelSelect, filterModPackId.value]],
                                  ),
                                ]))
                              : createCommentVNode("", true),
                          ]),
                          createBaseVNode("div", _hoisted_43, [
                            selectedItem.value
                              ? (openBlock(),
                                createElementBlock("div", _hoisted_44, [
                                  isSelectedItemLocked.value
                                    ? (openBlock(),
                                      createElementBlock("div", _hoisted_45, [
                                        createBaseVNode("div", _hoisted_46, [
                                          createVNode(
                                            ItemDisplay,
                                            {
                                              "item-id": selectedItem.value.id,
                                              cells: selectedItem.value.cells,
                                              "tile-size": 32,
                                              image: selectedItem.value.image,
                                              "trigger-points": [],
                                              "buff-points": [],
                                              "item-type": selectedItem.value.type,
                                              "disable-item-outline": "",
                                              class: "codex-locked-item-display",
                                            },
                                            null,
                                            8,
                                            ["item-id", "cells", "image", "item-type"],
                                          ),
                                        ]),
                                        createBaseVNode("h2", _hoisted_47, toDisplayString(unref(t)("ui.collection.itemLocked")), 1),
                                        createBaseVNode("p", _hoisted_48, toDisplayString(getItemUnlockCondition(selectedItem.value)), 1),
                                      ]))
                                    : (openBlock(),
                                      createElementBlock(
                                        Fragment,
                                        { key: 1 },
                                        [
                                          createBaseVNode("div", _hoisted_49, [
                                            createBaseVNode("h2", _hoisted_50, toDisplayString(unref(itemT)(selectedItem.value.id, "name")), 1),
                                            createBaseVNode("div", _hoisted_51, [
                                              createBaseVNode("span", _hoisted_52, toDisplayString(unref(getItemTypeName)(selectedItem.value.type)), 1),
                                              selectedItem.value.type === "consumable" && selectedItem.value.consumableUsage
                                                ? (openBlock(),
                                                  createElementBlock(
                                                    "span",
                                                    {
                                                      key: 0,
                                                      class: normalizeClass(["text-xs", unref(getConsumableUsageStyle)(selectedItem.value.consumableUsage)]),
                                                    },
                                                    " [" + toDisplayString(unref(getConsumableUsageName)(selectedItem.value.consumableUsage)) + "] ",
                                                    3,
                                                  ))
                                                : createCommentVNode("", true),
                                            ]),
                                          ]),
                                          shouldShowDevTriggerPreview.value
                                            ? (openBlock(),
                                              createElementBlock("div", _hoisted_53, [
                                                createBaseVNode("div", _hoisted_54, [
                                                  _cache[23] || (_cache[23] = createBaseVNode("span", { class: "text-xs font-semibold uppercase tracking-wider text-cyan-300" }, "DEV", -1)),
                                                  createBaseVNode(
                                                    "button",
                                                    {
                                                      type: "button",
                                                      class:
                                                        "inline-flex items-center gap-1.5 rounded border border-cyan-400/40 bg-cyan-500/10 px-2 py-1 text-xs font-medium text-cyan-100 transition-colors hover:bg-cyan-500/20 active:bg-cyan-500/30",
                                                      onClick: handleDevTriggerPreviewTest,
                                                    },
                                                    [createVNode(unref(Play), { class: "icon-12" }), _cache[22] || (_cache[22] = createBaseVNode("span", null, "test", -1))],
                                                  ),
                                                ]),
                                                createBaseVNode("div", _hoisted_55, [
                                                  createBaseVNode("div", _hoisted_56, [
                                                    _cache[24] || (_cache[24] = createBaseVNode("span", { class: "text-slate-400" }, "triggerAnimation", -1)),
                                                    createBaseVNode("span", _hoisted_57, toDisplayString(selectedItemTriggerEffectLabel.value), 1),
                                                  ]),
                                                  createBaseVNode("div", _hoisted_58, [
                                                    _cache[25] || (_cache[25] = createBaseVNode("span", { class: "text-slate-400" }, "triggerSoundEffect", -1)),
                                                    createBaseVNode("span", _hoisted_59, toDisplayString(selectedItemSoundLabel.value), 1),
                                                  ]),
                                                ]),
                                              ]))
                                            : createCommentVNode("", true),
                                          createBaseVNode("div", _hoisted_60, [
                                            createVNode(
                                              ItemDisplay,
                                              {
                                                "item-id": selectedItem.value.id,
                                                cells: selectedItem.value.cells,
                                                "tile-size": 32,
                                                "buff-symbol-class": "sm",
                                                image: selectedItem.value.image,
                                                "trigger-points": selectedItem.value.triggerPoints,
                                                "buff-points": selectedItem.value.buffPoints,
                                                "item-type": selectedItem.value.type,
                                                "is-selected": true,
                                                "show-trigger-flash": devTriggerPreviewActive.value,
                                                "disable-item-outline": "",
                                                "selected-border-color": "rgba(168, 85, 247, 0.9)",
                                              },
                                              null,
                                              8,
                                              ["item-id", "cells", "image", "trigger-points", "buff-points", "item-type", "show-trigger-flash"],
                                            ),
                                          ]),
                                          createBaseVNode("div", _hoisted_61, [
                                            createBaseVNode("div", _hoisted_62, [
                                              createBaseVNode("span", _hoisted_63, toDisplayString(unref(t)("ui.collection.rarity")), 1),
                                              createBaseVNode(
                                                "span",
                                                {
                                                  class: normalizeClass(["font-medium", unref(getRarityTextColor)(selectedItem.value.rarity)]),
                                                },
                                                toDisplayString(unref(getRarityName)(selectedItem.value.rarity)),
                                                3,
                                              ),
                                            ]),
                                          ]),
                                          unref(itemT)(selectedItem.value.id, "effect")
                                            ? (openBlock(),
                                              createElementBlock(
                                                Fragment,
                                                { key: 1 },
                                                [
                                                  _cache[26] || (_cache[26] = createBaseVNode("div", { class: "border-t border-slate-700/40 my-3" }, null, -1)),
                                                  createBaseVNode("p", _hoisted_64, [
                                                    createVNode(
                                                      RichText,
                                                      {
                                                        text: unref(itemT)(selectedItem.value.id, "effect"),
                                                        "icon-size": 14,
                                                        "status-desc-scope": "enemy",
                                                        onItemClick: navigateToItem,
                                                      },
                                                      null,
                                                      8,
                                                      ["text"],
                                                    ),
                                                  ]),
                                                ],
                                                64,
                                              ))
                                            : createCommentVNode("", true),
                                          selectedItemTriggerDisplays.value.length > 0
                                            ? (openBlock(),
                                              createElementBlock(
                                                Fragment,
                                                { key: 2 },
                                                [
                                                  _cache[27] || (_cache[27] = createBaseVNode("div", { class: "border-t border-slate-700/40 my-3" }, null, -1)),
                                                  createBaseVNode("div", _hoisted_65, [
                                                    (openBlock(true),
                                                    createElementBlock(
                                                      Fragment,
                                                      null,
                                                      renderList(selectedItemTriggerDisplays.value, (display) => {
                                                        return (
                                                          openBlock(),
                                                          createElementBlock(
                                                            Fragment,
                                                            {
                                                              key: `${display.type}-${display.title}`,
                                                            },
                                                            [
                                                              display.rows.length > 0
                                                                ? (openBlock(),
                                                                  createElementBlock("div", _hoisted_66, [
                                                                    createBaseVNode("div", _hoisted_67, toDisplayString(display.title), 1),
                                                                    (openBlock(true),
                                                                    createElementBlock(
                                                                      Fragment,
                                                                      null,
                                                                      renderList(display.rows, (row) => {
                                                                        return (
                                                                          openBlock(),
                                                                          createElementBlock(
                                                                            "div",
                                                                            {
                                                                              key: row.key,
                                                                              class: "flex justify-between items-center",
                                                                            },
                                                                            [
                                                                              createBaseVNode("span", _hoisted_68, toDisplayString(row.label), 1),
                                                                              createBaseVNode(
                                                                                "span",
                                                                                {
                                                                                  class: normalizeClass([row.color, "flex items-center gap-1"]),
                                                                                },
                                                                                [
                                                                                  createTextVNode(toDisplayString(typeof row.value === "number" ? Math.round(row.value) : row.value) + " ", 1),
                                                                                  row.icon
                                                                                    ? (openBlock(),
                                                                                      createElementBlock(
                                                                                        "img",
                                                                                        {
                                                                                          key: 0,
                                                                                          src: row.icon,
                                                                                          class: "w-3.5 h-3.5 object-contain inline-block",
                                                                                        },
                                                                                        null,
                                                                                        8,
                                                                                        _hoisted_69,
                                                                                      ))
                                                                                    : createCommentVNode("", true),
                                                                                ],
                                                                                2,
                                                                              ),
                                                                            ],
                                                                          )
                                                                        );
                                                                      }),
                                                                      128,
                                                                    )),
                                                                  ]))
                                                                : createCommentVNode("", true),
                                                            ],
                                                            64,
                                                          )
                                                        );
                                                      }),
                                                      128,
                                                    )),
                                                  ]),
                                                ],
                                                64,
                                              ))
                                            : createCommentVNode("", true),
                                          selectedItemDisplayBadges.value.length > 0
                                            ? (openBlock(),
                                              createElementBlock(
                                                Fragment,
                                                { key: 3 },
                                                [
                                                  _cache[28] || (_cache[28] = createBaseVNode("div", { class: "border-t border-slate-700/40 my-3" }, null, -1)),
                                                  createBaseVNode("div", _hoisted_70, [
                                                    (openBlock(true),
                                                    createElementBlock(
                                                      Fragment,
                                                      null,
                                                      renderList(selectedItemDisplayBadges.value, (badge) => {
                                                        return (
                                                          openBlock(),
                                                          createElementBlock(
                                                            "span",
                                                            {
                                                              key: badge.key,
                                                              class: normalizeClass(["px-2 py-0.5 rounded text-sm", badge.styleClass]),
                                                            },
                                                            toDisplayString(badge.label),
                                                            3,
                                                          )
                                                        );
                                                      }),
                                                      128,
                                                    )),
                                                  ]),
                                                ],
                                                64,
                                              ))
                                            : createCommentVNode("", true),
                                          selectedItemVisibleRecipeIds.value.length > 0
                                            ? (openBlock(),
                                              createElementBlock(
                                                Fragment,
                                                { key: 4 },
                                                [
                                                  _cache[29] || (_cache[29] = createBaseVNode("div", { class: "border-t border-slate-700/40 my-3" }, null, -1)),
                                                  createBaseVNode("div", _hoisted_71, toDisplayString(unref(t)("ui.collection.craftRecipe")), 1),
                                                  createBaseVNode("div", _hoisted_72, [
                                                    (openBlock(true),
                                                    createElementBlock(
                                                      Fragment,
                                                      null,
                                                      renderList(selectedItemVisibleRecipeIds.value, (ingredientId, ri) => {
                                                        return (
                                                          openBlock(),
                                                          createElementBlock(
                                                            "div",
                                                            {
                                                              key: ri,
                                                              class:
                                                                "flex items-center gap-2 p-1.5 rounded-md bg-slate-800/40 border border-slate-700/30 cursor-pointer hover:bg-slate-700/40 hover:border-cyan-700/40 transition-all",
                                                              onClick: ($event) => navigateToItem(ingredientId),
                                                              onDblclick: withModifiers(($event) => openItemDetail(ingredientId), ["stop"]),
                                                            },
                                                            [
                                                              createBaseVNode("div", _hoisted_74, [
                                                                getIngredientData(ingredientId)
                                                                  ? (openBlock(),
                                                                    createBlock(
                                                                      ItemDisplay,
                                                                      {
                                                                        key: 0,
                                                                        cells: getIngredientData(ingredientId).cells,
                                                                        "tile-size": ingredientTileSize(getIngredientData(ingredientId).cells),
                                                                        image: getIngredientData(ingredientId).image,
                                                                        "item-id": ingredientId,
                                                                        "item-type": getIngredientData(ingredientId).type,
                                                                        "disable-item-outline": "",
                                                                      },
                                                                      null,
                                                                      8,
                                                                      ["cells", "tile-size", "image", "item-id", "item-type"],
                                                                    ))
                                                                  : createCommentVNode("", true),
                                                              ]),
                                                              createBaseVNode("span", _hoisted_75, toDisplayString(unref(itemT)(ingredientId, "name")), 1),
                                                            ],
                                                            40,
                                                            _hoisted_73,
                                                          )
                                                        );
                                                      }),
                                                      128,
                                                    )),
                                                  ]),
                                                ],
                                                64,
                                              ))
                                            : createCommentVNode("", true),
                                          selectedItemVisibleRequiredItemIds.value.length > 0
                                            ? (openBlock(),
                                              createElementBlock(
                                                Fragment,
                                                { key: 5 },
                                                [
                                                  _cache[30] || (_cache[30] = createBaseVNode("div", { class: "border-t border-slate-700/40 my-3" }, null, -1)),
                                                  createBaseVNode("div", _hoisted_76, toDisplayString(unref(t)("ui.collection.obtainRequirements")), 1),
                                                  createBaseVNode("div", _hoisted_77, [
                                                    (openBlock(true),
                                                    createElementBlock(
                                                      Fragment,
                                                      null,
                                                      renderList(selectedItemVisibleRequiredItemIds.value, (requiredId) => {
                                                        return (
                                                          openBlock(),
                                                          createElementBlock(
                                                            "div",
                                                            {
                                                              key: requiredId,
                                                              class:
                                                                "flex items-center gap-2 p-1.5 rounded-md bg-slate-800/40 border border-slate-700/30 cursor-pointer hover:bg-slate-700/40 hover:border-cyan-700/40 transition-all",
                                                              onClick: ($event) => navigateToItem(requiredId),
                                                              onDblclick: withModifiers(($event) => openItemDetail(requiredId), ["stop"]),
                                                            },
                                                            [
                                                              createBaseVNode("div", _hoisted_79, [
                                                                getIngredientData(requiredId)
                                                                  ? (openBlock(),
                                                                    createBlock(
                                                                      ItemDisplay,
                                                                      {
                                                                        key: 0,
                                                                        cells: getIngredientData(requiredId).cells,
                                                                        "tile-size": ingredientTileSize(getIngredientData(requiredId).cells),
                                                                        image: getIngredientData(requiredId).image,
                                                                        "item-id": requiredId,
                                                                        "item-type": getIngredientData(requiredId).type,
                                                                        "disable-item-outline": "",
                                                                      },
                                                                      null,
                                                                      8,
                                                                      ["cells", "tile-size", "image", "item-id", "item-type"],
                                                                    ))
                                                                  : createCommentVNode("", true),
                                                              ]),
                                                              createBaseVNode("span", _hoisted_80, toDisplayString(unref(itemT)(requiredId, "name")), 1),
                                                            ],
                                                            40,
                                                            _hoisted_78,
                                                          )
                                                        );
                                                      }),
                                                      128,
                                                    )),
                                                  ]),
                                                ],
                                                64,
                                              ))
                                            : createCommentVNode("", true),
                                          unref(itemT)(selectedItem.value.id, "desc")
                                            ? (openBlock(),
                                              createElementBlock(
                                                Fragment,
                                                { key: 6 },
                                                [
                                                  _cache[31] || (_cache[31] = createBaseVNode("div", { class: "border-t border-slate-700/40 my-3" }, null, -1)),
                                                  createBaseVNode("p", _hoisted_81, toDisplayString(unref(itemT)(selectedItem.value.id, "desc")), 1),
                                                ],
                                                64,
                                              ))
                                            : createCommentVNode("", true),
                                        ],
                                        64,
                                      )),
                                ]))
                              : (openBlock(),
                                createElementBlock("div", _hoisted_82, [
                                  createBaseVNode("div", _hoisted_83, [
                                    createVNode(unref(BookOpen), { class: "icon-36 mx-auto mb-2 opacity-20" }),
                                    createBaseVNode("p", _hoisted_84, toDisplayString(unref(t)("ui.collection.clickItemHint")), 1),
                                  ]),
                                ])),
                          ]),
                        ]),
                      ],
                      64,
                    ))
                  : createCommentVNode("", true),
                activeTab.value === "craft"
                  ? (openBlock(),
                    createElementBlock(
                      Fragment,
                      { key: 1 },
                      [
                        createBaseVNode("div", _hoisted_85, [
                          createVNode(
                            CraftChainList,
                            {
                              groups: filteredCraftChainGroups.value,
                              "owned-item-ids": __props.ownedItemIds,
                              onItemDoubleClick: openItemDetail,
                            },
                            null,
                            8,
                            ["groups", "owned-item-ids"],
                          ),
                        ]),
                        createBaseVNode("div", _hoisted_86, [
                          createBaseVNode("div", _hoisted_87, [
                            createBaseVNode("div", _hoisted_88, [
                              createBaseVNode("h3", _hoisted_89, toDisplayString(unref(t)("ui.collection.filterTitle")), 1),
                              createBaseVNode(
                                "button",
                                {
                                  type: "button",
                                  class: "flex items-center gap-2 text-xs text-slate-400 transition-colors hover:text-slate-200",
                                  "aria-pressed": filterUnacquiredOnly.value,
                                  onClick: _cache[11] || (_cache[11] = ($event) => (filterUnacquiredOnly.value = !filterUnacquiredOnly.value)),
                                },
                                [
                                  createBaseVNode("span", null, toDisplayString(unref(t)("ui.collection.unacquiredOnly")), 1),
                                  createBaseVNode(
                                    "span",
                                    {
                                      class: normalizeClass([
                                        "relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors",
                                        filterUnacquiredOnly.value ? "border-amber-300/70 bg-amber-500/80" : "border-slate-600/60 bg-slate-700/80",
                                      ]),
                                    },
                                    [
                                      createBaseVNode(
                                        "span",
                                        {
                                          class: normalizeClass([
                                            "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                                            filterUnacquiredOnly.value ? "translate-x-4" : "translate-x-0",
                                          ]),
                                        },
                                        null,
                                        2,
                                      ),
                                    ],
                                    2,
                                  ),
                                ],
                                8,
                                _hoisted_90,
                              ),
                            ]),
                            createBaseVNode("div", _hoisted_91, [
                              createBaseVNode("label", _hoisted_92, toDisplayString(unref(t)("ui.collection.search")), 1),
                              withDirectives(
                                createBaseVNode(
                                  "input",
                                  {
                                    "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => (filterSearch.value = $event)),
                                    type: "text",
                                    class:
                                      "w-full px-3 py-1 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 transition-colors",
                                  },
                                  null,
                                  512,
                                ),
                                [[vModelText, filterSearch.value]],
                              ),
                            ]),
                            createBaseVNode("div", _hoisted_93, [
                              createBaseVNode("label", _hoisted_94, toDisplayString(unref(t)("ui.collection.type")), 1),
                              withDirectives(
                                createBaseVNode(
                                  "select",
                                  {
                                    "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => (filterType.value = $event)),
                                    class: "w-full px-3 py-1.5 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm focus:outline-none focus:border-cyan-500/50 transition-colors",
                                  },
                                  [
                                    createBaseVNode("option", _hoisted_95, toDisplayString(unref(t)("ui.collection.all")), 1),
                                    (openBlock(true),
                                    createElementBlock(
                                      Fragment,
                                      null,
                                      renderList(filterTypeOptions.value, (opt) => {
                                        return (
                                          openBlock(),
                                          createElementBlock(
                                            "option",
                                            {
                                              key: opt,
                                              value: opt,
                                            },
                                            toDisplayString(unref(getItemTypeName)(opt)),
                                            9,
                                            _hoisted_96,
                                          )
                                        );
                                      }),
                                      128,
                                    )),
                                  ],
                                  512,
                                ),
                                [[vModelSelect, filterType.value]],
                              ),
                            ]),
                            createBaseVNode("div", _hoisted_97, [
                              createBaseVNode("label", _hoisted_98, toDisplayString(unref(t)("ui.collection.rarity")), 1),
                              withDirectives(
                                createBaseVNode(
                                  "select",
                                  {
                                    "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => (filterRarity.value = $event)),
                                    class: "w-full px-3 py-1.5 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm focus:outline-none focus:border-cyan-500/50 transition-colors",
                                  },
                                  [
                                    createBaseVNode("option", _hoisted_99, toDisplayString(unref(t)("ui.collection.all")), 1),
                                    (openBlock(true),
                                    createElementBlock(
                                      Fragment,
                                      null,
                                      renderList(filterRarityOptions.value, (opt) => {
                                        return (
                                          openBlock(),
                                          createElementBlock(
                                            "option",
                                            {
                                              key: opt,
                                              value: opt,
                                            },
                                            toDisplayString(unref(getRarityName)(opt)),
                                            9,
                                            _hoisted_100,
                                          )
                                        );
                                      }),
                                      128,
                                    )),
                                  ],
                                  512,
                                ),
                                [[vModelSelect, filterRarity.value]],
                              ),
                            ]),
                            createBaseVNode("div", _hoisted_101, [
                              createBaseVNode("label", _hoisted_102, toDisplayString(unref(t)("ui.collection.tag")), 1),
                              withDirectives(
                                createBaseVNode(
                                  "select",
                                  {
                                    "onUpdate:modelValue": _cache[15] || (_cache[15] = ($event) => (filterTag.value = $event)),
                                    class: "w-full px-3 py-1.5 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm focus:outline-none focus:border-cyan-500/50 transition-colors",
                                  },
                                  [
                                    createBaseVNode("option", _hoisted_103, toDisplayString(unref(t)("ui.collection.all")), 1),
                                    (openBlock(true),
                                    createElementBlock(
                                      Fragment,
                                      null,
                                      renderList(filterTagOptions.value, (opt) => {
                                        return (
                                          openBlock(),
                                          createElementBlock(
                                            "option",
                                            {
                                              key: opt,
                                              value: opt,
                                            },
                                            toDisplayString(unref(getTagName)(opt)),
                                            9,
                                            _hoisted_104,
                                          )
                                        );
                                      }),
                                      128,
                                    )),
                                  ],
                                  512,
                                ),
                                [[vModelSelect, filterTag.value]],
                              ),
                            ]),
                            showModPackFilter.value
                              ? (openBlock(),
                                createElementBlock("div", _hoisted_105, [
                                  createBaseVNode("label", _hoisted_106, toDisplayString(unref(t)("ui.collection.modPack")), 1),
                                  withDirectives(
                                    createBaseVNode(
                                      "select",
                                      {
                                        "onUpdate:modelValue": _cache[16] || (_cache[16] = ($event) => (filterModPackId.value = $event)),
                                        class:
                                          "w-full px-3 py-1.5 bg-slate-800 border border-slate-600/50 rounded-md text-slate-300 text-sm focus:outline-none focus:border-cyan-500/50 transition-colors",
                                      },
                                      [
                                        createBaseVNode("option", _hoisted_107, toDisplayString(unref(t)("ui.collection.all")), 1),
                                        (openBlock(true),
                                        createElementBlock(
                                          Fragment,
                                          null,
                                          renderList(modPackFilterOptions.value, (pack) => {
                                            return (
                                              openBlock(),
                                              createElementBlock(
                                                "option",
                                                {
                                                  key: pack.packId,
                                                  value: pack.packId,
                                                },
                                                toDisplayString(pack.packName),
                                                9,
                                                _hoisted_108,
                                              )
                                            );
                                          }),
                                          128,
                                        )),
                                      ],
                                      512,
                                    ),
                                    [[vModelSelect, filterModPackId.value]],
                                  ),
                                ]))
                              : createCommentVNode("", true),
                          ]),
                          createBaseVNode("div", _hoisted_109, [
                            createBaseVNode("div", _hoisted_110, toDisplayString(unref(t)("ui.collection.craftChainTitle")), 1),
                            createBaseVNode("p", _hoisted_111, toDisplayString(unref(t)("ui.collection.craftChainHint")), 1),
                            createBaseVNode("div", _hoisted_112, toDisplayString(unref(t)("ui.collection.craftChainCount", { count: filteredCraftChainGroups.value.length })), 1),
                          ]),
                        ]),
                      ],
                      64,
                    ))
                  : createCommentVNode("", true),
                activeTab.value === "monsters"
                  ? (openBlock(),
                    createElementBlock(
                      Fragment,
                      { key: 2 },
                      [
                        createBaseVNode("div", _hoisted_113, [
                          (openBlock(true),
                          createElementBlock(
                            Fragment,
                            null,
                            renderList(monsterGroups.value, (group) => {
                              return (
                                openBlock(),
                                createElementBlock(
                                  "div",
                                  {
                                    key: group.category,
                                    class: "codex-monster-group mb-5 last:mb-0",
                                  },
                                  [
                                    createBaseVNode("div", _hoisted_114, [
                                      _cache[32] || (_cache[32] = createBaseVNode("div", { class: "border-t border-slate-700/30 w-12" }, null, -1)),
                                      createBaseVNode("div", _hoisted_115, [createBaseVNode("h3", _hoisted_116, toDisplayString(getMonsterCategoryLabel(group.category)), 1)]),
                                      _cache[33] || (_cache[33] = createBaseVNode("div", { class: "border-t border-slate-700/30 w-12" }, null, -1)),
                                    ]),
                                    createBaseVNode("div", _hoisted_117, [
                                      (openBlock(true),
                                      createElementBlock(
                                        Fragment,
                                        null,
                                        renderList(group.monsters, (monster) => {
                                          return (
                                            openBlock(),
                                            createElementBlock(
                                              "div",
                                              {
                                                key: monster.id,
                                                "data-id": "collection-monster",
                                                "data-monster-id": monster.id,
                                                class: normalizeClass([
                                                  "flex flex-col items-center p-3 rounded-lg cursor-pointer transition-all",
                                                  selectedMonsterKey.value === monster.id
                                                    ? "bg-red-900/30 border-red-600/60 shadow-lg shadow-red-900/20"
                                                    : "hover:bg-slate-800/60 hover:border-slate-600/50",
                                                ]),
                                                onClick: ($event) => selectMonster(monster),
                                              },
                                              [
                                                createBaseVNode(
                                                  "div",
                                                  {
                                                    class: normalizeClass(["w-28 h-28 flex items-center justify-center mb-2", { "codex-silhouette": !isMonsterUnlocked(monster) }]),
                                                  },
                                                  [
                                                    getCodexMonsterImageUrl(monster)
                                                      ? (openBlock(),
                                                        createElementBlock(
                                                          "img",
                                                          {
                                                            key: 0,
                                                            src: getCodexMonsterImageUrl(monster),
                                                            alt: isMonsterUnlocked(monster) ? unref(enemyNameT)(monster.name) : "???",
                                                            class: "max-w-full max-h-full object-contain",
                                                            draggable: "false",
                                                          },
                                                          null,
                                                          8,
                                                          _hoisted_119,
                                                        ))
                                                      : (openBlock(),
                                                        createBlock(unref(Skull), {
                                                          key: 1,
                                                          class: "icon-36 text-slate-600",
                                                        })),
                                                  ],
                                                  2,
                                                ),
                                                createBaseVNode(
                                                  "span",
                                                  _hoisted_120,
                                                  toDisplayString(isMonsterUnlocked(monster) ? unref(enemyNameT)(monster.name) || unref(t)("ui.collection.monsterFallback") : "???"),
                                                  1,
                                                ),
                                                isMonsterUnlocked(monster)
                                                  ? (openBlock(),
                                                    createElementBlock("div", _hoisted_121, [
                                                      createBaseVNode("span", _hoisted_122, [
                                                        createVNode(unref(Heart), { class: "icon-12 inline -mt-0.5" }),
                                                        createTextVNode(" " + toDisplayString(monster.previewConfig.maxHp), 1),
                                                      ]),
                                                      createBaseVNode("span", _hoisted_123, [
                                                        createVNode(unref(Swords), { class: "icon-12 inline -mt-0.5" }),
                                                        createTextVNode(" " + toDisplayString(monster.previewConfig.damage), 1),
                                                      ]),
                                                    ]))
                                                  : (openBlock(),
                                                    createElementBlock("div", _hoisted_124, [
                                                      ...(_cache[34] || (_cache[34] = [createBaseVNode("span", { class: "text-sm text-slate-600" }, "???", -1)])),
                                                    ])),
                                              ],
                                              10,
                                              _hoisted_118,
                                            )
                                          );
                                        }),
                                        128,
                                      )),
                                    ]),
                                  ],
                                )
                              );
                            }),
                            128,
                          )),
                        ]),
                        createBaseVNode("div", _hoisted_125, [
                          createBaseVNode("div", _hoisted_126, [
                            selectedMonster.value
                              ? (openBlock(),
                                createElementBlock("div", _hoisted_127, [
                                  !isMonsterUnlocked(selectedMonster.value)
                                    ? (openBlock(),
                                      createElementBlock("div", _hoisted_128, [
                                        createBaseVNode("div", _hoisted_129, [
                                          getCodexMonsterImageUrl(selectedMonster.value)
                                            ? (openBlock(),
                                              createElementBlock(
                                                "img",
                                                {
                                                  key: 0,
                                                  src: getCodexMonsterImageUrl(selectedMonster.value),
                                                  class: "max-w-full max-h-full object-contain",
                                                  draggable: "false",
                                                },
                                                null,
                                                8,
                                                _hoisted_130,
                                              ))
                                            : (openBlock(),
                                              createBlock(unref(Skull), {
                                                key: 1,
                                                class: "icon-48 text-slate-600",
                                              })),
                                        ]),
                                        _cache[35] || (_cache[35] = createBaseVNode("h2", { class: "text-lg font-bold text-slate-500" }, "???", -1)),
                                        createBaseVNode("p", _hoisted_131, toDisplayString(unref(t)("ui.collection.monsterLockedHint")), 1),
                                      ]))
                                    : selectedMonsterPreview.value
                                      ? (openBlock(),
                                        createElementBlock(
                                          Fragment,
                                          { key: 1 },
                                          [
                                            createBaseVNode("div", _hoisted_132, [
                                              createBaseVNode("h2", _hoisted_133, toDisplayString(unref(enemyNameT)(selectedMonster.value.name) || unref(t)("ui.collection.monsterFallback")), 1),
                                              createBaseVNode("span", _hoisted_134, toDisplayString(getMonsterCategoryLabel(selectedMonster.value.category)), 1),
                                            ]),
                                            createBaseVNode("div", _hoisted_135, [
                                              createBaseVNode("div", _hoisted_136, [
                                                getCodexMonsterImageUrl(selectedMonster.value)
                                                  ? (openBlock(),
                                                    createElementBlock(
                                                      "img",
                                                      {
                                                        key: 0,
                                                        src: getCodexMonsterImageUrl(selectedMonster.value),
                                                        alt: unref(enemyNameT)(selectedMonster.value.name),
                                                        class: "max-w-full max-h-full object-contain",
                                                        draggable: "false",
                                                      },
                                                      null,
                                                      8,
                                                      _hoisted_137,
                                                    ))
                                                  : (openBlock(),
                                                    createBlock(unref(Skull), {
                                                      key: 1,
                                                      class: "icon-48 text-slate-600",
                                                    })),
                                              ]),
                                            ]),
                                            createBaseVNode("div", _hoisted_138, toDisplayString(unref(t)("ui.collection.attributes")), 1),
                                            createBaseVNode("div", _hoisted_139, [
                                              createBaseVNode("div", _hoisted_140, [
                                                createBaseVNode("span", _hoisted_141, toDisplayString(unref(t)("ui.collection.hp")), 1),
                                                createBaseVNode("span", _hoisted_142, toDisplayString(selectedMonsterPreview.value.maxHp), 1),
                                              ]),
                                              createBaseVNode("div", _hoisted_143, [
                                                createBaseVNode("span", _hoisted_144, toDisplayString(unref(t)("ui.collection.attack")), 1),
                                                createBaseVNode("span", _hoisted_145, toDisplayString(selectedMonsterPreview.value.damage), 1),
                                              ]),
                                              createBaseVNode("div", _hoisted_146, [
                                                createBaseVNode("span", _hoisted_147, toDisplayString(unref(t)("ui.collection.attackInterval")), 1),
                                                createBaseVNode("span", _hoisted_148, toDisplayString(selectedMonsterPreview.value.cooldown) + "s", 1),
                                              ]),
                                              selectedMonsterPreview.value.dodge
                                                ? (openBlock(),
                                                  createElementBlock("div", _hoisted_149, [
                                                    createBaseVNode("span", _hoisted_150, toDisplayString(unref(t)("ui.collection.dodgeRate")), 1),
                                                    createBaseVNode("span", _hoisted_151, toDisplayString(selectedMonsterPreview.value.dodge) + "%", 1),
                                                  ]))
                                                : createCommentVNode("", true),
                                            ]),
                                            selectedMonsterPreview.value.affixes && selectedMonsterPreview.value.affixes.length > 0
                                              ? (openBlock(),
                                                createElementBlock(
                                                  Fragment,
                                                  { key: 0 },
                                                  [
                                                    createBaseVNode("div", _hoisted_152, toDisplayString(unref(t)("ui.collection.affixes")), 1),
                                                    createBaseVNode("div", _hoisted_153, [
                                                      (openBlock(true),
                                                      createElementBlock(
                                                        Fragment,
                                                        null,
                                                        renderList(selectedMonsterPreview.value.affixes, (affix, i) => {
                                                          return (
                                                            openBlock(),
                                                            createElementBlock("div", { key: i }, [
                                                              createBaseVNode("div", _hoisted_154, [
                                                                _cache[36] || (_cache[36] = createBaseVNode("span", { class: "text-amber-500 shrink-0" }, "✦", -1)),
                                                                createBaseVNode("span", _hoisted_155, toDisplayString(unref(affixNameT)(affix)), 1),
                                                              ]),
                                                              createBaseVNode("div", _hoisted_156, [
                                                                createVNode(
                                                                  RichText,
                                                                  {
                                                                    text: unref(affixDescT)(affix),
                                                                    "icon-size": 14,
                                                                  },
                                                                  null,
                                                                  8,
                                                                  ["text"],
                                                                ),
                                                              ]),
                                                            ])
                                                          );
                                                        }),
                                                        128,
                                                      )),
                                                    ]),
                                                  ],
                                                  64,
                                                ))
                                              : createCommentVNode("", true),
                                            selectedMonsterPreview.value.skills && selectedMonsterPreview.value.skills.length > 0
                                              ? (openBlock(),
                                                createElementBlock(
                                                  Fragment,
                                                  { key: 1 },
                                                  [
                                                    createBaseVNode("div", _hoisted_157, toDisplayString(unref(t)("ui.collection.skills")), 1),
                                                    createBaseVNode("div", _hoisted_158, [
                                                      (openBlock(true),
                                                      createElementBlock(
                                                        Fragment,
                                                        null,
                                                        renderList(selectedMonsterPreview.value.skills, (skill) => {
                                                          return (
                                                            openBlock(),
                                                            createElementBlock(
                                                              "div",
                                                              {
                                                                key: skill.id,
                                                              },
                                                              [
                                                                createBaseVNode("div", _hoisted_159, [
                                                                  createBaseVNode("div", _hoisted_160, [
                                                                    _cache[37] ||
                                                                      (_cache[37] = createBaseVNode(
                                                                        "div",
                                                                        { class: "w-2.5 h-2.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" },
                                                                        null,
                                                                        -1,
                                                                      )),
                                                                    createBaseVNode("span", _hoisted_161, toDisplayString(unref(skillNameT)(skill)), 1),
                                                                  ]),
                                                                  createBaseVNode("div", _hoisted_162, [
                                                                    createBaseVNode("span", _hoisted_163, toDisplayString(skill.cost), 1),
                                                                    _cache[38] ||
                                                                      (_cache[38] = createBaseVNode(
                                                                        "div",
                                                                        { class: "w-2.5 h-2.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" },
                                                                        null,
                                                                        -1,
                                                                      )),
                                                                  ]),
                                                                ]),
                                                                createBaseVNode("div", _hoisted_164, [
                                                                  createVNode(
                                                                    RichText,
                                                                    {
                                                                      text: unref(skillDescT)(skill),
                                                                      "icon-size": 14,
                                                                    },
                                                                    null,
                                                                    8,
                                                                    ["text"],
                                                                  ),
                                                                ]),
                                                              ],
                                                            )
                                                          );
                                                        }),
                                                        128,
                                                      )),
                                                    ]),
                                                  ],
                                                  64,
                                                ))
                                              : createCommentVNode("", true),
                                          ],
                                          64,
                                        ))
                                      : createCommentVNode("", true),
                                ]))
                              : (openBlock(),
                                createElementBlock("div", _hoisted_165, [
                                  createBaseVNode("div", _hoisted_166, [
                                    createVNode(unref(Skull), { class: "icon-36 mx-auto mb-2 opacity-20" }),
                                    createBaseVNode("p", _hoisted_167, toDisplayString(unref(t)("ui.collection.clickMonsterHint")), 1),
                                  ]),
                                ])),
                          ]),
                        ]),
                      ],
                      64,
                    ))
                  : createCommentVNode("", true),
              ],
              2,
            ),
            createVNode(
              ItemDetailOverlay,
              {
                show: !!detailItemId.value,
                "item-id": detailItemId.value,
                "owned-item-ids": __props.ownedItemIds,
                "character-id": __props.characterId,
                "show-shop-highlight": __props.showShopHighlight,
                "highlighted-shop-item-ids": __props.highlightedShopItemIds,
                "highlightable-shop-item-ids": __props.highlightableShopItemIds,
                "show-lucky-shop": __props.showLuckyShop,
                "lucky-shop-unlocked": __props.luckyShopUnlocked,
                "lucky-shop-selected-item-id": __props.luckyShopSelectedItemId,
                "lucky-shop-candidate-item-ids": __props.luckyShopCandidateItemIds,
                "disable-item-outline": "",
                onToggleHighlightItem: _cache[17] || (_cache[17] = (itemId) => emit("toggle-highlight-item", itemId)),
                onToggleLuckyItem: _cache[18] || (_cache[18] = (itemId) => emit("toggle-lucky-item", itemId)),
                onClose: _cache[19] || (_cache[19] = ($event) => (detailItemId.value = null)),
              },
              null,
              8,
              [
                "show",
                "item-id",
                "owned-item-ids",
                "character-id",
                "show-shop-highlight",
                "highlighted-shop-item-ids",
                "highlightable-shop-item-ids",
                "show-lucky-shop",
                "lucky-shop-unlocked",
                "lucky-shop-selected-item-id",
                "lucky-shop-candidate-item-ids",
              ],
            ),
          ],
          2,
        )
      );
    };
  },
});
const CollectionView = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-d93dd8f3"]]);
export {
  normalizeSoulShopBanItemIds as $,
  GRID_SELECTION_BOX as A,
  BookOpen as B,
  BuffPointIcon as C,
  DEFAULT_GAME_MODE as D,
  layout as E,
  GRID_GHOST_VARIANT as F,
  GRID_LOCKED_RADIAL as G,
  GRID_CELL_BG as H,
  ItemDisplay as I,
  GRID_CELL_BORDER as J,
  GRID_DANGER_GLOW as K,
  getCellTranslateStyle as L,
  getTranslateStyle as M,
  getCellCenterTranslateStyle as N,
  SPRITE_OUTLINE_COLOR as O,
  PixelButton as P,
  getBoundsTranslateStyle as Q,
  __vite_glob_0_1005 as R,
  Star as S,
  getCharactersWhoClearedChallenge as T,
  SOUL_SHOP_BAN_TEMPLATE_COUNT as U,
  SOUL_SHOP_BAN_MAX_UNLOCK_LEVEL as V,
  _sfc_main$a as W,
  ItemPopover as X,
  normalizeSoulShopBanUnlockLevel as Y,
  getSoulShopBanUnlockCost as Z,
  __vite_glob_0_1004 as _,
  audioManager as a,
  META_ICON_CYAN as a$,
  getSoulShopBanCandidates as a0,
  useTutorialStore as a1,
  CHAR_SELECT_OUTLINE_DEFAULT as a2,
  CHAR_SELECT_OUTLINE_SELECTED as a3,
  CHAR_SELECT_PAGE_VEIL as a4,
  CHAR_SELECT_PAGE_BG as a5,
  CHAR_SELECT_PANEL as a6,
  CHAR_SELECT_AVATAR_FRAME as a7,
  CHAR_SELECT_NESTED_GRID as a8,
  CHAR_SELECT_DIVIDER as a9,
  composeTransforms as aA,
  getTrackOffsetTranslateStyle as aB,
  getTrackOffsetPixelPoint as aC,
  buildPlayHistoryModEntries as aD,
  mergeFloorHistoryBattleLogs as aE,
  cloneBattleLogEntries as aF,
  TUTORIAL_DIALOG_KEYS as aG,
  TUTORIAL_STEP_ITEMS as aH,
  resolveSharedTagGrantCommonTags as aI,
  getMonsterImageUrl as aJ,
  getTrackAnchorPoint as aK,
  META_PAGE as aL,
  META_ICON_AMBER as aM,
  META_TITLE as aN,
  META_HEADER as aO,
  META_PANEL_PADDED as aP,
  ACHIEVEMENT_SIDE_CARD as aQ,
  ACHIEVEMENT_STAT_CARD as aR,
  ACHIEVEMENT_RECORD_ROW as aS,
  ACHIEVEMENT_RECORD_ICON as aT,
  META_PANEL as aU,
  usePinnedItemPopover as aV,
  ACHIEVEMENT_CARD_UNLOCKED as aW,
  ACHIEVEMENT_CARD_LOCKED as aX,
  ITEM_USAGE_RANKING_TYPES as aY,
  getItemUsageCountsForCharacter as aZ,
  PLAYABLE_CHARACTER_IDS as a_,
  CHAR_SELECT_SECTION_TITLE as aa,
  Heart as ab,
  CHAR_SELECT_MAIN as ac,
  CHAR_SELECT_ACTIONS as ad,
  CHAR_SELECT_MODE_BAR as ae,
  ArrowLeft as af,
  isSoulShopBanTemplateConfigured as ag,
  getRotatedBoundsImageStyle as ah,
  resolveSavedGameMode as ai,
  usePlayerStore as aj,
  RichText as ak,
  Pin as al,
  __vite_glob_0_12 as am,
  getShapeSize as an,
  getEnemyImageUrl as ao,
  Skull as ap,
  usePlayerAcquiredItemsStore as aq,
  migrateRelicSaveLists as ar,
  readCustomGameSeedFromClipboard as as,
  clearClipboardText as at,
  SPRITE_OUTLINE_OFFSETS as au,
  ITEM_OUTLINE_OFFSETS as av,
  ITEM_OUTLINE_COLOR as aw,
  ItemDetailOverlay as ax,
  CollectionView as ay,
  getEdgeNormal as az,
  Play as b,
  __vite_glob_0_768 as b$,
  META_TAB_RAIL as b0,
  META_TAB_ACTIVE as b1,
  META_TAB_INACTIVE as b2,
  HISTORY_LIST_SELECTED as b3,
  formatGameSeedForClipboard as b4,
  getTrackPolylinePoints as b5,
  scaleTrackOffset as b6,
  ACHIEVEMENT_UNLOCK_TOAST as b7,
  ACHIEVEMENT_REWARD_CLAIMABLE as b8,
  __vite_glob_0_822 as b9,
  __vite_glob_0_795 as bA,
  __vite_glob_0_794 as bB,
  __vite_glob_0_793 as bC,
  __vite_glob_0_792 as bD,
  __vite_glob_0_791 as bE,
  __vite_glob_0_790 as bF,
  __vite_glob_0_789 as bG,
  __vite_glob_0_788 as bH,
  __vite_glob_0_787 as bI,
  __vite_glob_0_786 as bJ,
  __vite_glob_0_785 as bK,
  __vite_glob_0_784 as bL,
  __vite_glob_0_783 as bM,
  __vite_glob_0_782 as bN,
  __vite_glob_0_781 as bO,
  __vite_glob_0_780 as bP,
  __vite_glob_0_779 as bQ,
  __vite_glob_0_778 as bR,
  __vite_glob_0_777 as bS,
  __vite_glob_0_776 as bT,
  __vite_glob_0_775 as bU,
  __vite_glob_0_774 as bV,
  __vite_glob_0_773 as bW,
  __vite_glob_0_772 as bX,
  __vite_glob_0_771 as bY,
  __vite_glob_0_770 as bZ,
  __vite_glob_0_769 as b_,
  __vite_glob_0_821 as ba,
  __vite_glob_0_820 as bb,
  __vite_glob_0_819 as bc,
  __vite_glob_0_818 as bd,
  __vite_glob_0_817 as be,
  __vite_glob_0_816 as bf,
  __vite_glob_0_815 as bg,
  __vite_glob_0_814 as bh,
  __vite_glob_0_813 as bi,
  __vite_glob_0_812 as bj,
  __vite_glob_0_811 as bk,
  __vite_glob_0_810 as bl,
  __vite_glob_0_809 as bm,
  __vite_glob_0_808 as bn,
  __vite_glob_0_807 as bo,
  __vite_glob_0_806 as bp,
  __vite_glob_0_805 as bq,
  __vite_glob_0_804 as br,
  __vite_glob_0_803 as bs,
  __vite_glob_0_802 as bt,
  __vite_glob_0_801 as bu,
  __vite_glob_0_800 as bv,
  __vite_glob_0_799 as bw,
  __vite_glob_0_798 as bx,
  __vite_glob_0_797 as by,
  __vite_glob_0_796 as bz,
  START_BG_DIM as c,
  __vite_glob_1_33 as c$,
  __vite_glob_0_767 as c0,
  __vite_glob_0_766 as c1,
  __vite_glob_0_765 as c2,
  __vite_glob_0_764 as c3,
  __vite_glob_0_763 as c4,
  __vite_glob_0_762 as c5,
  __vite_glob_0_761 as c6,
  __vite_glob_0_760 as c7,
  __vite_glob_0_759 as c8,
  __vite_glob_0_758 as c9,
  __vite_glob_0_731 as cA,
  __vite_glob_0_730 as cB,
  __vite_glob_0_729 as cC,
  __vite_glob_0_728 as cD,
  __vite_glob_0_727 as cE,
  __vite_glob_0_726 as cF,
  __vite_glob_1_54 as cG,
  __vite_glob_1_53 as cH,
  __vite_glob_1_52 as cI,
  __vite_glob_1_51 as cJ,
  __vite_glob_1_50 as cK,
  __vite_glob_1_49 as cL,
  __vite_glob_1_48 as cM,
  __vite_glob_1_47 as cN,
  __vite_glob_1_46 as cO,
  __vite_glob_1_45 as cP,
  __vite_glob_1_44 as cQ,
  __vite_glob_1_43 as cR,
  __vite_glob_1_42 as cS,
  __vite_glob_1_41 as cT,
  __vite_glob_1_40 as cU,
  __vite_glob_1_39 as cV,
  __vite_glob_1_38 as cW,
  __vite_glob_1_37 as cX,
  __vite_glob_1_36 as cY,
  __vite_glob_1_35 as cZ,
  __vite_glob_1_34 as c_,
  __vite_glob_0_757 as ca,
  __vite_glob_0_756 as cb,
  __vite_glob_0_755 as cc,
  __vite_glob_0_754 as cd,
  __vite_glob_0_753 as ce,
  __vite_glob_0_752 as cf,
  __vite_glob_0_751 as cg,
  __vite_glob_0_750 as ch,
  __vite_glob_0_749 as ci,
  __vite_glob_0_748 as cj,
  __vite_glob_0_747 as ck,
  __vite_glob_0_746 as cl,
  __vite_glob_0_745 as cm,
  __vite_glob_0_744 as cn,
  __vite_glob_0_743 as co,
  __vite_glob_0_742 as cp,
  __vite_glob_0_741 as cq,
  __vite_glob_0_740 as cr,
  __vite_glob_0_739 as cs,
  __vite_glob_0_738 as ct,
  __vite_glob_0_737 as cu,
  __vite_glob_0_736 as cv,
  __vite_glob_0_735 as cw,
  __vite_glob_0_734 as cx,
  __vite_glob_0_733 as cy,
  __vite_glob_0_732 as cz,
  START_BG_GRADIENT as d,
  __vite_glob_1_32 as d0,
  __vite_glob_1_31 as d1,
  __vite_glob_1_30 as d2,
  __vite_glob_1_29 as d3,
  __vite_glob_1_28 as d4,
  __vite_glob_1_27 as d5,
  __vite_glob_1_26 as d6,
  __vite_glob_1_25 as d7,
  __vite_glob_1_24 as d8,
  __vite_glob_1_22 as d9,
  __vite_glob_1_21 as da,
  __vite_glob_1_20 as db,
  __vite_glob_1_19 as dc,
  __vite_glob_1_18 as dd,
  __vite_glob_1_17 as de,
  __vite_glob_1_16 as df,
  __vite_glob_1_15 as dg,
  __vite_glob_1_14 as dh,
  __vite_glob_1_13 as di,
  __vite_glob_1_11 as dj,
  __vite_glob_1_10 as dk,
  __vite_glob_1_9 as dl,
  __vite_glob_1_8 as dm,
  __vite_glob_1_7 as dn,
  __vite_glob_1_6 as dp,
  __vite_glob_1_5 as dq,
  __vite_glob_1_4 as dr,
  __vite_glob_1_3 as ds,
  __vite_glob_1_2 as dt,
  __vite_glob_1_1 as du,
  __vite_glob_1_0 as dv,
  User as dw,
  initLayout as dx,
  setFontSizeLevel as dy,
  isMacOS as dz,
  START_DEV_TAB_ACTIVE as e,
  START_DEV_TAB_INACTIVE as f,
  START_DEV_PANEL as g,
  START_MENU_COLUMN as h,
  Swords as i,
  getItemDefWithAddedTags as j,
  hasDirectTriggerAttack as k,
  canReceiveTriggerDamageMultiplierBuffs as l,
  getRemoveRandomPlayerDebuffCount as m,
  normalizeSoulShopBanTemplateIndex as n,
  canTriggerBuffTargetFrom as o,
  normalizeStatusEffectArray as p,
  getEffectiveTags as q,
  collectAddedTagSources as r,
  shouldSkipTriggerByBuffChance as s,
  calculateBuffs as t,
  useGameSaveStore as u,
  getRelicMinBallLoopTimeReduction as v,
  getMinBallLoopTimeSecondsForRelics as w,
  useGameFlowStore as x,
  _sfc_main$b as y,
  GRID_LOCKED_PRICE as z,
};
