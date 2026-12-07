"use strict";
const electron = require("electron");
const fs = require("fs");
const promises = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const utils = require("@electron-toolkit/utils");
const hub = require("./chunks/hub-5CSkQx6q.js");
require("url");
const icon = path.join(__dirname, "../../resources/icon.png");
let steamClient = null;
let steamAppId = 0;
let workshopToolIpcRegistered = false;
const VISIBILITY_VALUES = {
  public: 0,
  friendsOnly: 1,
  private: 2,
  unlisted: 3
};
const WORKSHOP_MUSIC_IMPORT_FILTERS = [{ name: "Audio", extensions: [...hub.WORKSHOP_AUDIO_DIALOG_EXTENSIONS] }];
const WORKSHOP_PREVIEW_IMPORT_FILTERS = [{ name: "Images", extensions: [...hub.WORKSHOP_PREVIEW_IMAGE_DIALOG_EXTENSIONS] }];
const WORKSHOP_MONSTER_IMAGE_IMPORT_FILTERS = [
  { name: "Images", extensions: [...hub.WORKSHOP_CHARACTER_MONSTER_IMAGE_DIALOG_EXTENSIONS] }
];
const WORKSHOP_EVENT_ASSET_IMPORT_FILTERS = [
  { name: "Images", extensions: [...hub.GAME_CONFIG_EVENT_IMAGE_DIALOG_EXTENSIONS] }
];
async function refreshWorkshopProjects() {
  let projects = hub.listWorkshopToolProjects();
  const publishedProjects = projects.filter((project) => project.publishedFileId);
  if (publishedProjects.length === 0) return { success: true, steamAvailable: Boolean(steamClient), projects };
  if (!steamClient) return { success: false, error: "steamUnavailable", steamAvailable: false, projects };
  let queryResults;
  try {
    queryResults = await Promise.allSettled(
      publishedProjects.map(
        (project) => steamClient.workshop.getItem(BigInt(project.publishedFileId), {
          cachedResponseMaxAge: 0,
          onlyIds: true
        })
      )
    );
  } catch {
    return { success: false, error: "refreshFailed", steamAvailable: true, projects };
  }
  let refreshFailed = false;
  for (const [index, result] of queryResults.entries()) {
    if (result.status === "rejected") {
      refreshFailed = true;
      continue;
    }
    if (result.value === null && !hub.clearWorkshopToolProjectPublishedFile(publishedProjects[index].id)) {
      refreshFailed = true;
    }
  }
  projects = hub.listWorkshopToolProjects();
  return {
    success: !refreshFailed,
    ...refreshFailed ? { error: "refreshFailed" } : {},
    steamAvailable: true,
    projects
  };
}
async function publishProject(input) {
  if (!steamClient) return { success: false, error: "steamUnavailable" };
  const project = hub.loadWorkshopToolProject(input.packId);
  const packRoot = hub.getLocalPackRoot(input.packId);
  if (!project || !packRoot) return { success: false, error: "projectNotFound" };
  if (project.issues.some((issue) => issue.level === "error")) return { success: false, error: "validationFailed" };
  if (project.manifest.content?.music && project.music.length === 0) {
    return { success: false, error: "validationFailed" };
  }
  try {
    let publishedFileId = project.manifest.workshop?.publishedFileId;
    let needsToAcceptAgreement = false;
    if (!publishedFileId) {
      const created = await steamClient.workshop.createItem(steamAppId);
      publishedFileId = created.itemId.toString();
      needsToAcceptAgreement = created.needsToAcceptAgreement;
      project.manifest.workshop = { ...project.manifest.workshop, publishedFileId };
      const saveResult = hub.saveWorkshopToolProject({
        originalId: input.packId,
        manifest: project.manifest,
        music: project.music
      });
      if (!saveResult.success) return saveResult;
    }
    const tags = hub.getWorkshopSteamTags(project.manifest.content);
    const previewRelativePath = project.manifest.workshop?.preview;
    const previewAbsolutePath = previewRelativePath ? hub.resolvePackFile(packRoot, previewRelativePath) : null;
    const updated = await steamClient.workshop.updateItem(
      BigInt(publishedFileId),
      {
        title: project.manifest.name,
        description: project.manifest.description ?? "",
        contentPath: packRoot,
        visibility: VISIBILITY_VALUES[project.visibility],
        ...tags.length > 0 ? { tags } : {},
        ...previewAbsolutePath ? { previewPath: previewAbsolutePath } : {}
      },
      steamAppId
    );
    needsToAcceptAgreement ||= updated.needsToAcceptAgreement;
    hub.markWorkshopToolProjectPublished(input.packId);
    openPublishedItemInSteam(publishedFileId);
    return { success: true, publishedFileId, needsToAcceptAgreement };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "publishFailed" };
  }
}
function openPublishedItemInSteam(publishedFileId) {
  if (!steamClient || !/^\d+$/.test(publishedFileId)) return false;
  try {
    steamClient.overlay.activateToWebPage(`https://steamcommunity.com/sharedfiles/filedetails/?id=${publishedFileId}`);
    return true;
  } catch (error) {
    console.warn("[WorkshopTool] Failed to open Steam overlay:", error);
    return false;
  }
}
function registerWorkshopToolIpc(client, appId) {
  steamClient = client;
  steamAppId = appId;
  if (workshopToolIpcRegistered) return;
  workshopToolIpcRegistered = true;
  electron.ipcMain.handle("workshop-tool-load-content", () => hub.loadWorkshopContent());
  electron.ipcMain.handle("workshop-tool-list-projects", () => hub.listWorkshopToolProjects());
  electron.ipcMain.handle("workshop-tool-refresh-projects", () => refreshWorkshopProjects());
  electron.ipcMain.handle("workshop-tool-open-content-folder", () => hub.openWorkshopContentFolder());
  electron.ipcMain.handle("workshop-tool-open-item-directory", (_, packId) => hub.openWorkshopItemDirectory(packId));
  electron.ipcMain.handle(
    "workshop-tool-create-pack",
    (_, input) => hub.createWorkshopPackTemplate(input)
  );
  electron.ipcMain.handle("workshop-tool-load-project", (_, packId) => hub.loadWorkshopToolProject(packId));
  electron.ipcMain.handle("workshop-tool-save-project", (_, input) => hub.saveWorkshopToolProject(input));
  electron.ipcMain.handle("workshop-tool-delete-item", (_, input) => hub.deleteWorkshopToolItem(input));
  electron.ipcMain.handle(
    "workshop-tool-delete-character-entry",
    (_, input) => hub.deleteWorkshopToolCharacterEntry(input)
  );
  electron.ipcMain.handle("workshop-tool-add-test-item", (_, packId) => hub.addWorkshopTestItem(packId));
  electron.ipcMain.handle("workshop-tool-add-test-skin", (_, packId) => hub.addWorkshopTestSkin(packId));
  electron.ipcMain.handle("workshop-tool-add-test-character", (_, packId) => hub.addWorkshopTestCharacter(packId));
  electron.ipcMain.handle("workshop-tool-add-test-challenge", (_, packId) => hub.addWorkshopTestChallenge(packId));
  electron.ipcMain.handle("workshop-tool-delete-project", (_, packId) => hub.deleteWorkshopToolProject(packId));
  electron.ipcMain.handle(
    "workshop-tool-set-visibility",
    (_, packId, visibility) => hub.setWorkshopToolProjectVisibility(packId, visibility)
  );
  electron.ipcMain.handle("workshop-tool-import-music", async (_, packId) => {
    try {
      const result = await electron.dialog.showOpenDialog({
        properties: ["openFile"],
        filters: WORKSHOP_MUSIC_IMPORT_FILTERS
      });
      if (result.canceled || !result.filePaths[0]) return { success: false, error: "cancelled" };
      return hub.importWorkshopMusicFile(packId, result.filePaths[0]);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("[WorkshopTool] import-music failed:", error);
      return { success: false, error: message || "importFailed" };
    }
  });
  electron.ipcMain.handle("workshop-tool-import-music-folder", async (_, packId) => {
    try {
      const result = await electron.dialog.showOpenDialog({ properties: ["openDirectory"] });
      if (result.canceled || !result.filePaths[0]) return { success: false, error: "cancelled" };
      return hub.importWorkshopMusicFolder(packId, result.filePaths[0]);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("[WorkshopTool] import-music-folder failed:", error);
      return { success: false, error: message || "importFailed" };
    }
  });
  electron.ipcMain.handle("workshop-tool-import-preview", async (_, packId) => {
    try {
      const result = await electron.dialog.showOpenDialog({
        properties: ["openFile"],
        filters: WORKSHOP_PREVIEW_IMPORT_FILTERS
      });
      if (result.canceled || !result.filePaths[0]) return { success: false, error: "cancelled" };
      return hub.importWorkshopPreviewImage(packId, result.filePaths[0]);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("[WorkshopTool] import-preview failed:", error);
      return { success: false, error: message || "importFailed" };
    }
  });
  electron.ipcMain.handle("workshop-tool-clear-preview", (_, packId) => hub.clearWorkshopPreviewImage(packId));
  electron.ipcMain.handle("workshop-tool-import-monster-image", async (_, packId, monsterId) => {
    try {
      const result = await electron.dialog.showOpenDialog({
        properties: ["openFile"],
        filters: WORKSHOP_MONSTER_IMAGE_IMPORT_FILTERS
      });
      if (result.canceled || !result.filePaths[0]) return { success: false, error: "cancelled" };
      return hub.importWorkshopMonsterImage(packId, monsterId, result.filePaths[0]);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("[WorkshopTool] import-monster-image failed:", error);
      return { success: false, error: message || "importFailed" };
    }
  });
  electron.ipcMain.handle(
    "workshop-tool-clear-monster-image",
    (_, packId, relativePath) => hub.clearWorkshopMonsterImage(packId, relativePath)
  );
  electron.ipcMain.handle(
    "workshop-tool-import-monster-action-asset",
    async (_, packId, monsterId, assetKind) => {
      try {
        const result = await electron.dialog.showOpenDialog({
          properties: ["openFile"],
          filters: WORKSHOP_MONSTER_IMAGE_IMPORT_FILTERS
        });
        if (result.canceled || !result.filePaths[0]) return { success: false, error: "cancelled" };
        return hub.importWorkshopMonsterActionAsset(packId, monsterId, assetKind, result.filePaths[0]);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[WorkshopTool] import-monster-action-asset failed:", error);
        return { success: false, error: message || "importFailed" };
      }
    }
  );
  electron.ipcMain.handle(
    "workshop-tool-import-monster-action-sound",
    async (_, packId, monsterId, assetKind) => {
      try {
        const result = await electron.dialog.showOpenDialog({
          properties: ["openFile"],
          filters: WORKSHOP_MUSIC_IMPORT_FILTERS
        });
        if (result.canceled || !result.filePaths[0]) return { success: false, error: "cancelled" };
        return hub.importWorkshopMonsterActionSound(packId, monsterId, assetKind, result.filePaths[0]);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[WorkshopTool] import-monster-action-sound failed:", error);
        return { success: false, error: message || "importFailed" };
      }
    }
  );
  electron.ipcMain.handle(
    "workshop-tool-import-event-asset",
    async (_, packId, eventId, assetKind) => {
      try {
        const result = await electron.dialog.showOpenDialog({
          properties: ["openFile"],
          filters: WORKSHOP_EVENT_ASSET_IMPORT_FILTERS
        });
        if (result.canceled || !result.filePaths[0]) return { success: false, error: "cancelled" };
        return hub.importWorkshopEventAsset(packId, eventId, assetKind, result.filePaths[0]);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[WorkshopTool] import-event-asset failed:", error);
        return { success: false, error: message || "importFailed" };
      }
    }
  );
  electron.ipcMain.handle(
    "workshop-tool-clear-event-asset",
    (_, packId, relativePath) => hub.clearWorkshopEventAsset(packId, relativePath)
  );
  electron.ipcMain.handle(
    "workshop-tool-open-published-item",
    (_, publishedFileId) => openPublishedItemInSteam(publishedFileId)
  );
  electron.ipcMain.handle("workshop-tool-publish", (_, input) => publishProject(input));
  electron.ipcMain.handle(
    "workshop-tool-read-locale-file",
    (_, packId, locale) => hub.readWorkshopLocaleFile(packId, locale)
  );
  electron.ipcMain.handle(
    "workshop-tool-create-locale-file",
    (_, packId, locale) => hub.createWorkshopLocaleFile(packId, locale)
  );
  electron.ipcMain.handle(
    "workshop-tool-save-locale-file",
    (_, packId, locale, content) => hub.saveWorkshopLocaleFile(packId, locale, content)
  );
  electron.ipcMain.handle(
    "workshop-tool-add-custom-locale",
    (_, packId, locale) => hub.addWorkshopCustomLocale(packId, locale)
  );
  electron.ipcMain.handle(
    "workshop-tool-list-debug-backpack-records",
    (_, packId) => hub.listWorkshopDebugBackpackRecords(packId)
  );
  electron.ipcMain.handle(
    "workshop-tool-save-debug-backpack-record",
    (_, packId, code) => hub.saveWorkshopDebugBackpackRecord(packId, code)
  );
  electron.ipcMain.handle(
    "workshop-tool-delete-debug-backpack-record",
    (_, packId, recordId) => hub.deleteWorkshopDebugBackpackRecord(packId, recordId)
  );
}
function getGameInstallRootDir$1() {
  if (!electron.app.isPackaged) return electron.app.getAppPath();
  const executablePath = electron.app.getPath("exe");
  if (process.platform === "darwin") {
    const appBundleMarker = ".app/Contents/MacOS";
    const appBundleIndex = executablePath.indexOf(appBundleMarker);
    if (appBundleIndex >= 0) {
      const appBundlePath = executablePath.slice(0, appBundleIndex + ".app".length);
      return path.dirname(appBundlePath);
    }
  }
  return path.dirname(executablePath);
}
function getModTranslationsDir() {
  return path.join(getGameInstallRootDir$1(), "ModTranslations");
}
function sanitizePackId(packId) {
  return packId.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 120) || "unknown";
}
function packFilePath(packId) {
  return path.join(getModTranslationsDir(), `${sanitizePackId(packId)}.json`);
}
function ensureDir() {
  const dir = getModTranslationsDir();
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
function loadModTranslationStore() {
  const enabledPacks = {};
  const translations = {};
  const dir = getModTranslationsDir();
  if (!fs.existsSync(dir)) return { enabledPacks, translations };
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".json") || name.startsWith("_")) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(dir, name), "utf-8"));
      if (parsed?.version !== 1 || !parsed.packId) continue;
      if (typeof parsed.enabled === "boolean") enabledPacks[parsed.packId] = parsed.enabled;
      for (const [key, value] of Object.entries(parsed.translations || {})) {
        if (typeof value === "string" && value.trim()) {
          translations[key] = { packId: parsed.packId, value };
        }
      }
    } catch {
    }
  }
  return { enabledPacks, translations };
}
function saveModTranslationPack(packId, payload) {
  ensureDir();
  const file = {
    version: 1,
    packId,
    enabled: payload.enabled,
    translations: payload.translations
  };
  fs.writeFileSync(packFilePath(packId), `${JSON.stringify(file, null, 2)}
`, "utf-8");
}
function clearModTranslationPack(packId) {
  const path2 = packFilePath(packId);
  if (fs.existsSync(path2)) fs.unlinkSync(path2);
}
function getModTranslationPackPath(packId) {
  return packFilePath(packId);
}
function readModTranslationPackRaw(packId) {
  const path2 = packFilePath(packId);
  if (!fs.existsSync(path2)) {
    return `${JSON.stringify({ version: 1, packId, enabled: true, translations: {} }, null, 2)}
`;
  }
  return fs.readFileSync(path2, "utf-8");
}
function writeModTranslationPackRaw(packId, raw) {
  const parsed = JSON.parse(raw);
  if (!parsed || parsed.version !== 1 || typeof parsed !== "object") {
    throw new Error("JSON must be an object with version: 1");
  }
  saveModTranslationPack(packId, {
    enabled: parsed.enabled !== false,
    translations: parsed.translations && typeof parsed.translations === "object" && !Array.isArray(parsed.translations) ? Object.fromEntries(
      Object.entries(parsed.translations).filter(
        (entry) => typeof entry[1] === "string"
      )
    ) : {}
  });
}
let activeAbort = null;
function sendProgress(event, progress) {
  if (event.sender.isDestroyed()) return;
  event.sender.send("translation-progress", progress);
}
function registerTranslationIpc() {
  electron.ipcMain.handle("translation-list-providers", () => hub.listTranslationProviderInfo());
  electron.ipcMain.handle("translation-cancel", () => {
    activeAbort?.abort();
    return true;
  });
  electron.ipcMain.handle("translation-store-load", () => loadModTranslationStore());
  electron.ipcMain.handle(
    "translation-store-save-pack",
    (_event, packId, payload) => {
      saveModTranslationPack(packId, payload);
      return true;
    }
  );
  electron.ipcMain.handle("translation-store-clear-pack", (_event, packId) => {
    clearModTranslationPack(packId);
    return true;
  });
  electron.ipcMain.handle("translation-store-read-pack", (_event, packId) => readModTranslationPackRaw(packId));
  electron.ipcMain.handle("translation-store-write-pack", (_event, packId, raw) => {
    writeModTranslationPackRaw(packId, raw);
    return true;
  });
  electron.ipcMain.handle("translation-store-open-pack", async (_event, packId) => {
    const path2 = getModTranslationPackPath(packId);
    if (!fs.existsSync(path2)) {
      saveModTranslationPack(packId, { enabled: true, translations: {} });
    }
    const error = await electron.shell.openPath(path2);
    return error.length === 0;
  });
  electron.ipcMain.handle(
    "translation-translate",
    async (event, providerId, input) => {
      const provider = hub.getTranslationProvider(providerId);
      if (!provider) throw new Error("no translation provider registered");
      activeAbort?.abort();
      const abort = new AbortController();
      activeAbort = abort;
      const onDestroyed = () => abort.abort();
      event.sender.once("destroyed", onDestroyed);
      try {
        return await provider.translate(input, {
          signal: abort.signal,
          onProgress: (progress) => sendProgress(event, progress)
        });
      } catch (error) {
        if (abort.signal.aborted) throw new Error("cancelled");
        throw error;
      } finally {
        event.sender.removeListener("destroyed", onDestroyed);
        if (activeAbort === abort) activeAbort = null;
      }
    }
  );
}
const BATTLE_LOG_WINDOW_WIDTH = 320;
const BATTLE_LOG_WINDOW_HEIGHT = 560;
const BATTLE_LOG_WINDOW_MIN_WIDTH = 320;
const BATTLE_LOG_WINDOW_MIN_HEIGHT = 560;
const isMac = process.platform === "darwin";
const CODEX_WINDOW_WIDTH = isMac ? 1280 : 1440;
const CODEX_WINDOW_HEIGHT = isMac ? 720 : 960;
const CODEX_WINDOW_MIN_WIDTH = CODEX_WINDOW_WIDTH;
const CODEX_WINDOW_MIN_HEIGHT = 720;
const APP_USER_MODEL_ID = "com.electron.app";
if (!hub.gotSingleInstanceLock) {
  electron.app.quit();
}
function loadGameWorkshopContent() {
  const sources = [];
  const subscriptions = [];
  if (hub.steamClient) {
    try {
      for (const itemId of hub.steamClient.workshop.getSubscribedItems()) {
        const workshopId = itemId.toString();
        const state = hub.steamClient.workshop.state(itemId);
        const installInfo = hub.steamClient.workshop.installInfo(itemId);
        const downloadInfo = hub.steamClient.workshop.downloadInfo(itemId);
        subscriptions.push({
          workshopId,
          state,
          installed: installInfo !== null,
          downloading: downloadInfo !== null && downloadInfo.current < downloadInfo.total,
          ...downloadInfo ? { downloadCurrent: downloadInfo.current.toString(), downloadTotal: downloadInfo.total.toString() } : {}
        });
        if (installInfo) sources.push({ kind: "steam", rootPath: installInfo.folder, workshopId });
      }
    } catch (error) {
      console.warn("[Workshop] Failed to enumerate Steam subscriptions:", error);
    }
  }
  const snapshot = hub.loadWorkshopContent(sources, subscriptions, hub.steamClient !== null);
  if (subscriptions.length > 0) {
    console.log(
      "[Workshop] Subscribed workshop items:",
      subscriptions.map((subscription) => ({
        workshopId: subscription.workshopId,
        state: subscription.state,
        installed: subscription.installed,
        downloading: subscription.downloading,
        ...subscription.downloadCurrent ? { downloadCurrent: subscription.downloadCurrent, downloadTotal: subscription.downloadTotal } : {}
      }))
    );
  }
  const loadedSteamPacks = snapshot.packs.filter((pack) => pack.source === "steam");
  if (loadedSteamPacks.length > 0) {
    console.log(
      "[Workshop] Loaded subscribed mods:",
      loadedSteamPacks.map((pack) => ({
        workshopId: pack.workshopId,
        packId: pack.manifest.id,
        name: pack.manifest.name,
        version: pack.manifest.version,
        author: pack.manifest.author,
        enabled: pack.enabled,
        itemCount: pack.items.length,
        hiddenItemCount: pack.hiddenItemIds.length,
        musicCount: pack.music.length,
        issueCount: pack.issues.length
      }))
    );
  }
  const loadedSteamIds = new Set(loadedSteamPacks.flatMap((pack) => pack.workshopId ? [pack.workshopId] : []));
  const pendingSubscriptions = subscriptions.filter((subscription) => !loadedSteamIds.has(subscription.workshopId));
  if (pendingSubscriptions.length > 0) {
    console.log(
      "[Workshop] Subscribed mods pending install:",
      pendingSubscriptions.map((subscription) => ({
        workshopId: subscription.workshopId,
        state: subscription.state,
        installed: subscription.installed,
        downloading: subscription.downloading
      }))
    );
  }
  return snapshot;
}
const SAVE_BUNDLE_FILE_NAME = "gamestate.json";
const SAVE_MANIFEST_FILE_NAME = "save-manifest.json";
const PLAY_HISTORY_FILE_NAME = "play-history.json";
const SAVE_MANIFEST_VERSION = 1;
const LOCAL_SAVE_FLUSH_DELAY_MS = 300;
const CLOUD_SAVE_SYNC_INTERVAL_MS = 60 * 1e3;
const MAX_PLAY_HISTORY_RECORDS = 30;
const LEGACY_GAME_SAVE_KEY = "gameSave";
const GAME_SAVE_DATA_KEY = "gameSave_saveData";
const GAME_SAVE_RUN_STATE_KEY = "gameSave_runState";
const GAME_SAVE_HISTORY_KEY = "gameSave_history";
const GAME_SAVE_META_KEY = "gameSave_meta";
const SPLIT_GAME_SAVE_KEYS = [GAME_SAVE_DATA_KEY, GAME_SAVE_RUN_STATE_KEY, GAME_SAVE_META_KEY];
const LEGACY_SAVES_DIR = path.join(electron.app.getPath("userData"), "saves");
const CLOUD_SAVES_DIR = path.join(getSteamAutoCloudRootDir(), "SavesDir");
const LOCAL_SAVES_DIR = path.join(getSteamAutoCloudRootDir(), "LocalSavesDir");
const MAX_ASCENSION_LEVEL = 10;
const saveCache = {};
const stableSaveValueCache = /* @__PURE__ */ new Map();
const pendingLocalSaveKeys = /* @__PURE__ */ new Set();
const pendingLocalDeleteKeys = /* @__PURE__ */ new Set();
const pendingSteamCloudSaveKeys = /* @__PURE__ */ new Set();
const pendingSteamCloudDeleteKeys = /* @__PURE__ */ new Set();
let saveCacheInitialized = false;
let localSaveFlushTimer = null;
let steamCloudSaveFlushTimer = null;
let localSaveWritePromise = Promise.resolve();
let steamCloudSaveWritePromise = Promise.resolve();
let playHistoryWritePromise = Promise.resolve();
let localSaveWriteInFlight = false;
let steamCloudSaveWriteInFlight = false;
let isQuittingAfterSaveFlush = false;
let saveConflictResolutionPending = false;
let currentSaveManifest = null;
let currentSaveManifestDirty = false;
let pendingSaveConflictLocalSaves = null;
let pendingSaveConflictCloudSaves = null;
let pendingSaveConflictLocalManifest = null;
let pendingSaveConflictCloudManifest = null;
function getSteamAutoCloudRootDir() {
  if (!electron.app.isPackaged) return electron.app.getPath("userData");
  const executablePath = electron.app.getPath("exe");
  if (process.platform === "darwin") {
    const appBundleMarker = ".app/Contents/MacOS";
    const appBundleIndex = executablePath.indexOf(appBundleMarker);
    if (appBundleIndex >= 0) {
      const appBundlePath = executablePath.slice(0, appBundleIndex + ".app".length);
      return path.dirname(appBundlePath);
    }
  }
  return path.dirname(executablePath);
}
function getGameInstallRootDir() {
  if (!electron.app.isPackaged) return electron.app.getAppPath();
  const executablePath = electron.app.getPath("exe");
  if (process.platform === "darwin") {
    const appBundleMarker = ".app/Contents/MacOS";
    const appBundleIndex = executablePath.indexOf(appBundleMarker);
    if (appBundleIndex >= 0) {
      const appBundlePath = executablePath.slice(0, appBundleIndex + ".app".length);
      return path.dirname(appBundlePath);
    }
  }
  return path.dirname(executablePath);
}
function ensureSubscribedModRoot() {
  const modRoot = path.join(getGameInstallRootDir(), "Mod");
  if (!fs.existsSync(modRoot)) fs.mkdirSync(modRoot, { recursive: true });
  return modRoot;
}
async function openSubscribedModRoot() {
  try {
    return (await electron.shell.openPath(ensureSubscribedModRoot())).length === 0;
  } catch {
    return false;
  }
}
async function openSteamWorkshopPage() {
  const workshopUrl = `https://steamcommunity.com/app/${hub.CURRENT_STEAM_APP_ID}/workshop/`;
  try {
    await electron.shell.openExternal(`steam://openurl/${workshopUrl}`);
    return true;
  } catch {
    try {
      await electron.shell.openExternal(workshopUrl);
      return true;
    } catch {
      return false;
    }
  }
}
async function openWorkshopPackFolder(sourceKey) {
  let packRoot = null;
  if (sourceKey.startsWith("local:")) {
    packRoot = hub.getLocalPackRoot(sourceKey.slice("local:".length));
  } else if (sourceKey.startsWith("steam:")) {
    const workshopId = sourceKey.slice("steam:".length);
    if (!/^\d+$/.test(workshopId)) return false;
    const gameModPath = path.join(ensureSubscribedModRoot(), workshopId);
    if (fs.existsSync(gameModPath)) {
      packRoot = gameModPath;
    } else if (hub.steamClient) {
      try {
        packRoot = hub.steamClient.workshop.installInfo(BigInt(workshopId))?.folder ?? null;
      } catch {
        packRoot = null;
      }
    }
  }
  if (!packRoot || !fs.existsSync(packRoot)) return false;
  try {
    return (await electron.shell.openPath(packRoot)).length === 0;
  } catch {
    return false;
  }
}
function getLocalSaveDirs() {
  const dirs = [LOCAL_SAVES_DIR];
  return [...new Set(dirs)];
}
function ensureSaveDir(saveDir) {
  try {
    if (!fs.existsSync(saveDir)) {
      fs.mkdirSync(saveDir, { recursive: true });
    }
    return true;
  } catch (e) {
    console.error("[Save] Failed to create save directory:", e);
    return false;
  }
}
function ensureLocalSavesDir() {
  return ensureSaveDir(LOCAL_SAVES_DIR);
}
function ensureCloudSavesDir() {
  return ensureSaveDir(CLOUD_SAVES_DIR);
}
function getAtomicTempFilePath(filePath) {
  const suffix = `${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}`;
  return `${filePath}.${suffix}.tmp`;
}
async function writeTextFileAtomic(filePath, value) {
  const tempPath = getAtomicTempFilePath(filePath);
  try {
    await promises.writeFile(tempPath, value, "utf-8");
    await promises.rename(tempPath, filePath);
  } catch (e) {
    try {
      if (fs.existsSync(tempPath)) await promises.unlink(tempPath);
    } catch {
    }
    throw e;
  }
}
function writeTextFileAtomicSync(filePath, value) {
  const tempPath = getAtomicTempFilePath(filePath);
  try {
    fs.writeFileSync(tempPath, value, "utf-8");
    fs.renameSync(tempPath, filePath);
  } catch (e) {
    try {
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    } catch {
    }
    throw e;
  }
}
function getSaveFileKey(fileName) {
  const baseName = fileName.replace(/\\/g, "/").split("/").pop();
  if (!baseName || baseName === SAVE_BUNDLE_FILE_NAME || baseName === SAVE_MANIFEST_FILE_NAME || baseName === PLAY_HISTORY_FILE_NAME || baseName === `${GAME_SAVE_HISTORY_KEY}.json` || !baseName.endsWith(".json")) {
    return null;
  }
  return baseName.slice(0, -".json".length);
}
function getSaveFileName(key) {
  if (key === GAME_SAVE_HISTORY_KEY) return null;
  if (!/^[a-zA-Z0-9_-]+$/.test(key)) return null;
  return `${key}.json`;
}
function isRecord(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function readJsonObject(content) {
  if (!content) return null;
  try {
    const parsed = JSON.parse(content);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
function toNumber(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function normalizeJsonForComparison(value) {
  if (Array.isArray(value)) return value.map((item) => normalizeJsonForComparison(item));
  if (!isRecord(value)) return value;
  return Object.fromEntries(
    Object.keys(value).sort().map((key) => [key, normalizeJsonForComparison(value[key])])
  );
}
function stableJsonStringify(value) {
  return JSON.stringify(normalizeJsonForComparison(value));
}
function stableSaveValue(value) {
  try {
    return stableJsonStringify(JSON.parse(value));
  } catch {
    return value;
  }
}
function getStableSaveValue(key, value) {
  const cached = stableSaveValueCache.get(key);
  if (cached?.value === value) return cached.stableValue;
  const stableValue = stableSaveValue(value);
  stableSaveValueCache.set(key, { value, stableValue });
  return stableValue;
}
function toPersistedSaveValue(value) {
  if (typeof value === "string") return value;
  if (value === void 0) return null;
  try {
    return JSON.stringify(value);
  } catch {
    return null;
  }
}
function pruneObsoleteLegacyGameSave(saves) {
  const legacyGameSave = saves[LEGACY_GAME_SAVE_KEY];
  if (!legacyGameSave) return;
  if (!SPLIT_GAME_SAVE_KEYS.every((key) => Object.prototype.hasOwnProperty.call(saves, key))) return;
  if (getSaveTimestamp(legacyGameSave) > getSaveTimestamp(saves[GAME_SAVE_DATA_KEY] || "")) return;
  delete saves[LEGACY_GAME_SAVE_KEY];
}
function parseSaveBundle(content) {
  try {
    const parsed = JSON.parse(content);
    const rawSaves = isRecord(parsed.saves) ? parsed.saves : isRecord(parsed) && !("version" in parsed) && !("updatedAt" in parsed) ? parsed : null;
    if (!rawSaves) return {};
    const result = {};
    for (const [key, value] of Object.entries(rawSaves)) {
      if (!getSaveFileName(key)) continue;
      const saveValue = toPersistedSaveValue(value);
      if (saveValue !== null) result[key] = saveValue;
    }
    pruneObsoleteLegacyGameSave(result);
    return result;
  } catch {
  }
  return {};
}
function getSaveTimestamp(content) {
  try {
    const data = JSON.parse(content);
    const candidates = [data.timestamp, data.saveData?.timestamp, data.updatedAt];
    if (typeof data.saveDataJson === "string") {
      try {
        const saveData = JSON.parse(data.saveDataJson);
        candidates.push(saveData.timestamp);
      } catch {
      }
    }
    for (const candidate of candidates) {
      if (typeof candidate === "number" && Number.isFinite(candidate)) return candidate;
    }
  } catch {
  }
  return 0;
}
function compareSaveCandidate(a, b) {
  if (a.timestamp !== b.timestamp) return a.timestamp - b.timestamp;
  if (a.modifiedAt !== b.modifiedAt) return a.modifiedAt - b.modifiedAt;
  return a.priority - b.priority;
}
function mergeSaveCandidate(target, key, value, modifiedAt, priority) {
  const candidate = {
    value,
    timestamp: key === LEGACY_GAME_SAVE_KEY || key === GAME_SAVE_DATA_KEY ? getSaveTimestamp(value) : 0,
    modifiedAt,
    priority
  };
  const existing = target[key];
  if (!existing || compareSaveCandidate(candidate, existing) > 0) {
    target[key] = candidate;
  }
}
function readSaveDirectory(saveDir, priority) {
  const result = {};
  if (!fs.existsSync(saveDir)) return result;
  const bundlePath = path.join(saveDir, SAVE_BUNDLE_FILE_NAME);
  if (fs.existsSync(bundlePath)) {
    try {
      const bundleStat = fs.statSync(bundlePath);
      const bundle = parseSaveBundle(fs.readFileSync(bundlePath, "utf-8"));
      for (const [key, value] of Object.entries(bundle)) {
        mergeSaveCandidate(result, key, value, bundleStat.mtimeMs, priority);
      }
    } catch {
    }
  }
  try {
    const files = fs.readdirSync(saveDir).filter((file) => file.endsWith(".json"));
    for (const file of files) {
      const key = getSaveFileKey(file);
      if (!key) continue;
      try {
        const filePath = path.join(saveDir, file);
        const fileStat = fs.statSync(filePath);
        if (!fileStat.isFile()) continue;
        mergeSaveCandidate(result, key, fs.readFileSync(filePath, "utf-8"), fileStat.mtimeMs, priority);
      } catch {
      }
    }
  } catch {
  }
  return result;
}
function parseSaveManifest(content) {
  try {
    const parsed = JSON.parse(content);
    if (!isRecord(parsed)) return null;
    const version = toNumber(parsed.version);
    const updatedAt = toNumber(parsed.updatedAt);
    const revision = toNumber(parsed.revision);
    const contentHash = typeof parsed.contentHash === "string" ? parsed.contentHash : "";
    const keys = Array.isArray(parsed.keys) ? parsed.keys.filter((key) => typeof key === "string").sort() : [];
    if (version !== SAVE_MANIFEST_VERSION || updatedAt <= 0 || revision < 0 || !contentHash) return null;
    return {
      version,
      updatedAt,
      revision,
      contentHash,
      keys
    };
  } catch {
    return null;
  }
}
function serializeSaveManifest(manifest) {
  return JSON.stringify({
    version: manifest.version,
    updatedAt: manifest.updatedAt,
    revision: manifest.revision,
    contentHash: manifest.contentHash,
    keys: manifest.keys
  });
}
function readSaveManifestFromDirectory(saveDir) {
  const manifestPath = path.join(saveDir, SAVE_MANIFEST_FILE_NAME);
  if (!fs.existsSync(manifestPath)) return null;
  try {
    return parseSaveManifest(fs.readFileSync(manifestPath, "utf-8"));
  } catch {
    return null;
  }
}
function compareSaveManifestCandidate(a, b) {
  if (a.manifest.updatedAt !== b.manifest.updatedAt) return a.manifest.updatedAt - b.manifest.updatedAt;
  if (a.manifest.revision !== b.manifest.revision) return a.manifest.revision - b.manifest.revision;
  return a.priority - b.priority;
}
function mergeSaveManifestCandidate(current, manifest, priority) {
  if (!manifest) return current;
  const candidate = {
    manifest,
    priority
  };
  if (!current || compareSaveManifestCandidate(candidate, current) > 0) return candidate;
  return current;
}
function readSaveCandidatesFromDirectories(saveDirs) {
  const merged = {};
  saveDirs.forEach((saveDir, priority) => {
    const candidates = readSaveDirectory(saveDir, priority);
    for (const [key, candidate] of Object.entries(candidates)) {
      const existing = merged[key];
      if (!existing || compareSaveCandidate(candidate, existing) > 0) {
        merged[key] = candidate;
      }
    }
  });
  return merged;
}
function saveValuesFromCandidates(candidates) {
  const result = Object.fromEntries(Object.entries(candidates).map(([key, candidate]) => [key, candidate.value]));
  pruneObsoleteLegacyGameSave(result);
  return result;
}
function getSaveValueKeys(saves) {
  return Object.keys(saves).filter((key) => !!getSaveFileName(key)).sort();
}
function getSaveContentHash(saves) {
  const normalizedValues = Object.fromEntries(
    getSaveValueKeys(saves).map((key) => [key, getStableSaveValue(key, saves[key])])
  );
  return crypto.createHash("sha256").update(JSON.stringify(normalizedValues)).digest("hex");
}
function createSaveManifest(saves, updatedAt = Date.now(), revision = (currentSaveManifest?.revision ?? 0) + 1) {
  return {
    version: SAVE_MANIFEST_VERSION,
    updatedAt,
    revision,
    contentHash: getSaveContentHash(saves),
    keys: getSaveValueKeys(saves)
  };
}
function isSaveManifestValidForSaves(manifest, saves) {
  return !!manifest && manifest.contentHash === getSaveContentHash(saves);
}
function getManifestForSaveSnapshot(saves) {
  if (currentSaveManifest && !currentSaveManifestDirty) {
    return currentSaveManifest;
  }
  currentSaveManifest = createSaveManifest(saves);
  currentSaveManifestDirty = false;
  return currentSaveManifest;
}
function mergeSaveCandidateMaps(target, source) {
  for (const [key, candidate] of Object.entries(source)) {
    const existing = target[key];
    if (!existing || compareSaveCandidate(candidate, existing) > 0) {
      target[key] = candidate;
    }
  }
}
function replaceSaveCache(saves, manifest = null) {
  for (const key of Object.keys(saveCache)) {
    delete saveCache[key];
  }
  for (const [key, value] of Object.entries(saves)) {
    saveCache[key] = value;
  }
  pruneObsoleteLegacyGameSave(saveCache);
  currentSaveManifest = isSaveManifestValidForSaves(manifest, saveCache) ? manifest : Object.keys(saveCache).length > 0 ? createSaveManifest(saveCache) : null;
  currentSaveManifestDirty = false;
  saveCacheInitialized = true;
}
function ensureSaveCacheInitialized() {
  if (saveCacheInitialized) return;
  const candidates = readSaveCandidatesFromDirectories(getLocalSaveDirs());
  const saves = saveValuesFromCandidates(candidates);
  replaceSaveCache(saves, readSaveManifestFromDirectory(LOCAL_SAVES_DIR));
}
function markSaveKeyDirty(key) {
  markLocalSaveKeyDirty(key);
  if (!saveConflictResolutionPending) {
    pendingSteamCloudSaveKeys.add(key);
    pendingSteamCloudDeleteKeys.delete(key);
  }
}
function markSaveKeyDeleted(key) {
  markLocalSaveKeyDeleted(key);
  if (!saveConflictResolutionPending) {
    pendingSteamCloudSaveKeys.delete(key);
    pendingSteamCloudDeleteKeys.add(key);
  }
}
function markLocalSaveKeyDirty(key) {
  pendingLocalSaveKeys.add(key);
  pendingLocalDeleteKeys.delete(key);
}
function markLocalSaveKeyDeleted(key) {
  pendingLocalSaveKeys.delete(key);
  pendingLocalDeleteKeys.add(key);
}
function markAllCachedLocalSaveValuesDirty() {
  ensureSaveCacheInitialized();
  for (const key of Object.keys(saveCache)) {
    markLocalSaveKeyDirty(key);
  }
  if (SPLIT_GAME_SAVE_KEYS.every((key) => Object.prototype.hasOwnProperty.call(saveCache, key))) {
    markLocalSaveKeyDeleted(LEGACY_GAME_SAVE_KEY);
  }
}
function markAllCachedCloudSaveValuesDirty(existingCloudKeys = []) {
  ensureSaveCacheInitialized();
  for (const key of Object.keys(saveCache)) {
    pendingSteamCloudSaveKeys.add(key);
    pendingSteamCloudDeleteKeys.delete(key);
  }
  for (const key of existingCloudKeys) {
    if (Object.prototype.hasOwnProperty.call(saveCache, key)) continue;
    pendingSteamCloudSaveKeys.delete(key);
    pendingSteamCloudDeleteKeys.add(key);
  }
  if (SPLIT_GAME_SAVE_KEYS.every((key) => Object.prototype.hasOwnProperty.call(saveCache, key))) {
    pendingSteamCloudSaveKeys.delete(LEGACY_GAME_SAVE_KEY);
    pendingSteamCloudDeleteKeys.add(LEGACY_GAME_SAVE_KEY);
  }
}
function setCachedSaveValue(key, value) {
  ensureSaveCacheInitialized();
  if (saveCache[key] === value) return;
  saveCache[key] = value;
  pruneObsoleteLegacyGameSave(saveCache);
  markSaveKeyDirty(key);
  if (!Object.prototype.hasOwnProperty.call(saveCache, LEGACY_GAME_SAVE_KEY)) {
    markSaveKeyDeleted(LEGACY_GAME_SAVE_KEY);
  }
  currentSaveManifestDirty = true;
}
function deleteCachedSaveValue(key) {
  ensureSaveCacheInitialized();
  if (!Object.prototype.hasOwnProperty.call(saveCache, key)) return;
  delete saveCache[key];
  markSaveKeyDeleted(key);
  currentSaveManifestDirty = true;
}
function writeLocalSplitSavesFromCache() {
  ensureSaveCacheInitialized();
  if (pendingLocalSaveKeys.size === 0 && pendingLocalDeleteKeys.size === 0) {
    return localSaveWritePromise;
  }
  const saveSnapshot = { ...saveCache };
  const manifestSnapshot = getManifestForSaveSnapshot(saveSnapshot);
  const saveEntries = [...pendingLocalSaveKeys].map((key) => [key, saveSnapshot[key]]).filter((entry) => entry[1] !== void 0);
  const deleteKeys = [...pendingLocalDeleteKeys];
  pendingLocalSaveKeys.clear();
  pendingLocalDeleteKeys.clear();
  localSaveWritePromise = localSaveWritePromise.catch(() => {
  }).then(async () => {
    if (!ensureLocalSavesDir()) return;
    localSaveWriteInFlight = true;
    try {
      for (const [key, value] of saveEntries) {
        const fileName = getSaveFileName(key);
        if (!fileName) continue;
        await writeTextFileAtomic(path.join(LOCAL_SAVES_DIR, fileName), value);
      }
      for (const key of deleteKeys) {
        const fileName = getSaveFileName(key);
        if (!fileName) continue;
        const filePath = path.join(LOCAL_SAVES_DIR, fileName);
        if (fs.existsSync(filePath)) await promises.unlink(filePath);
      }
      const legacyBundlePath = path.join(LOCAL_SAVES_DIR, SAVE_BUNDLE_FILE_NAME);
      if (fs.existsSync(legacyBundlePath)) await promises.unlink(legacyBundlePath);
      await writeTextFileAtomic(
        path.join(LOCAL_SAVES_DIR, SAVE_MANIFEST_FILE_NAME),
        serializeSaveManifest(manifestSnapshot)
      );
    } finally {
      localSaveWriteInFlight = false;
    }
  }).catch((e) => {
    for (const [key] of saveEntries) pendingLocalSaveKeys.add(key);
    for (const key of deleteKeys) pendingLocalDeleteKeys.add(key);
    throw e;
  });
  return localSaveWritePromise;
}
function queueLocalSplitSaveWrite(delayMs = LOCAL_SAVE_FLUSH_DELAY_MS) {
  ensureSaveCacheInitialized();
  if (localSaveFlushTimer) return;
  localSaveFlushTimer = setTimeout(() => {
    localSaveFlushTimer = null;
    writeLocalSplitSavesFromCache().catch((e) => {
      console.error("[Save] Local split save write failed:", e);
    });
  }, delayMs);
}
function isSteamCloudAvailable() {
  if (!hub.steamClient) return false;
  try {
    return hub.steamClient.cloud.isEnabledForApp() && hub.steamClient.cloud.isEnabledForAccount();
  } catch {
    return false;
  }
}
function writeSteamCloudSplitSavesFromCache() {
  ensureSaveCacheInitialized();
  if (pendingSteamCloudSaveKeys.size === 0 && pendingSteamCloudDeleteKeys.size === 0) {
    return steamCloudSaveWritePromise;
  }
  const saveSnapshot = { ...saveCache };
  const manifestSnapshot = getManifestForSaveSnapshot(saveSnapshot);
  const serializedManifest = serializeSaveManifest(manifestSnapshot);
  const saveEntries = [...pendingSteamCloudSaveKeys].map((key) => [key, saveSnapshot[key]]).filter((entry) => entry[1] !== void 0);
  const deleteKeys = [...pendingSteamCloudDeleteKeys];
  pendingSteamCloudSaveKeys.clear();
  pendingSteamCloudDeleteKeys.clear();
  steamCloudSaveWritePromise = steamCloudSaveWritePromise.catch(() => {
  }).then(async () => {
    steamCloudSaveWriteInFlight = true;
    try {
      if (!ensureCloudSavesDir()) return;
      for (const [key, value] of saveEntries) {
        const fileName = getSaveFileName(key);
        if (!fileName) continue;
        await writeTextFileAtomic(path.join(CLOUD_SAVES_DIR, fileName), value);
      }
      for (const key of deleteKeys) {
        const fileName = getSaveFileName(key);
        if (!fileName) continue;
        const filePath = path.join(CLOUD_SAVES_DIR, fileName);
        if (fs.existsSync(filePath)) await promises.unlink(filePath);
      }
      const legacyBundlePath = path.join(CLOUD_SAVES_DIR, SAVE_BUNDLE_FILE_NAME);
      if (fs.existsSync(legacyBundlePath)) await promises.unlink(legacyBundlePath);
      await writeTextFileAtomic(path.join(CLOUD_SAVES_DIR, SAVE_MANIFEST_FILE_NAME), serializedManifest);
      if (!isSteamCloudAvailable()) return;
      for (const [key, value] of saveEntries) {
        const fileName = getSaveFileName(key);
        if (!fileName) continue;
        hub.steamClient?.cloud.writeFile(fileName, value);
      }
      for (const key of deleteKeys) {
        const fileName = getSaveFileName(key);
        if (fileName && hub.steamClient?.cloud.fileExists(fileName)) {
          hub.steamClient.cloud.deleteFile(fileName);
        }
      }
      if (hub.steamClient?.cloud.fileExists(SAVE_BUNDLE_FILE_NAME)) {
        hub.steamClient.cloud.deleteFile(SAVE_BUNDLE_FILE_NAME);
      }
      hub.steamClient?.cloud.writeFile(SAVE_MANIFEST_FILE_NAME, serializedManifest);
    } finally {
      steamCloudSaveWriteInFlight = false;
    }
  }).catch((e) => {
    for (const [key] of saveEntries) pendingSteamCloudSaveKeys.add(key);
    for (const key of deleteKeys) pendingSteamCloudDeleteKeys.add(key);
    throw e;
  });
  return steamCloudSaveWritePromise;
}
function queueSteamCloudSplitSaveWrite(delayMs = CLOUD_SAVE_SYNC_INTERVAL_MS) {
  if (saveConflictResolutionPending) return;
  if (steamCloudSaveFlushTimer) return;
  steamCloudSaveFlushTimer = setTimeout(() => {
    steamCloudSaveFlushTimer = null;
    writeSteamCloudSplitSavesFromCache().catch((e) => {
      console.warn("[Steam Cloud] Split save write failed:", e);
    });
  }, delayMs);
}
async function flushPendingSplitSaveWrites() {
  if (localSaveFlushTimer) {
    clearTimeout(localSaveFlushTimer);
    localSaveFlushTimer = null;
  }
  if (steamCloudSaveFlushTimer) {
    clearTimeout(steamCloudSaveFlushTimer);
    steamCloudSaveFlushTimer = null;
  }
  await writeLocalSplitSavesFromCache();
  if (!saveConflictResolutionPending) {
    await writeSteamCloudSplitSavesFromCache();
  }
}
function hasPendingSplitSaveWrites() {
  return !!localSaveFlushTimer || localSaveWriteInFlight || pendingLocalSaveKeys.size > 0 || pendingLocalDeleteKeys.size > 0 || !!steamCloudSaveFlushTimer || steamCloudSaveWriteInFlight || pendingSteamCloudSaveKeys.size > 0 || pendingSteamCloudDeleteKeys.size > 0;
}
function mergeCloudSaveFile(result, fileName, content, priority) {
  const baseName = fileName.replace(/\\/g, "/").split("/").pop();
  if (baseName === SAVE_MANIFEST_FILE_NAME) return;
  if (baseName === SAVE_BUNDLE_FILE_NAME) {
    const bundle = parseSaveBundle(content);
    for (const [key2, value] of Object.entries(bundle)) {
      mergeSaveCandidate(result, key2, value, 0, priority);
    }
    return;
  }
  const key = getSaveFileKey(fileName);
  if (key) {
    mergeSaveCandidate(result, key, content, 0, priority);
  }
}
function readSteamCloudSaveCandidates(priority) {
  const result = {};
  if (!hub.steamClient) return result;
  try {
    const isCloudEnabled = hub.steamClient.cloud.isEnabledForApp() && hub.steamClient.cloud.isEnabledForAccount();
    if (!isCloudEnabled) return result;
    const cloudFiles = hub.steamClient.cloud.listFiles();
    for (const fileInfo of cloudFiles) {
      const name = fileInfo.name;
      if (!name.endsWith(".json")) continue;
      try {
        const cloudContent = hub.steamClient.cloud.readFile(name);
        if (!cloudContent) continue;
        mergeCloudSaveFile(result, name, cloudContent, priority);
      } catch {
      }
    }
  } catch (e) {
    console.warn("[Steam Cloud] Read failed:", e);
  }
  return result;
}
function readSteamCloudSaveManifest(priority) {
  if (!hub.steamClient) return null;
  try {
    const isCloudEnabled = hub.steamClient.cloud.isEnabledForApp() && hub.steamClient.cloud.isEnabledForAccount();
    if (!isCloudEnabled || !hub.steamClient.cloud.fileExists(SAVE_MANIFEST_FILE_NAME)) return null;
    const content = hub.steamClient.cloud.readFile(SAVE_MANIFEST_FILE_NAME);
    return mergeSaveManifestCandidate(null, content ? parseSaveManifest(content) : null, priority);
  } catch (e) {
    console.warn("[Steam Cloud] Manifest read failed:", e);
    return null;
  }
}
function readCloudSaveCandidates(includeLegacy = false) {
  const fallbackDirs = includeLegacy ? [LEGACY_SAVES_DIR] : [];
  const merged = readSaveCandidatesFromDirectories([...new Set(fallbackDirs)]);
  mergeSaveCandidateMaps(merged, readSteamCloudSaveCandidates(fallbackDirs.length));
  mergeSaveCandidateMaps(merged, readSaveDirectory(CLOUD_SAVES_DIR, fallbackDirs.length + 1));
  return merged;
}
function readCloudSaveManifest() {
  let candidate = null;
  candidate = mergeSaveManifestCandidate(candidate, readSteamCloudSaveManifest(0)?.manifest ?? null, 0);
  candidate = mergeSaveManifestCandidate(candidate, readSaveManifestFromDirectory(CLOUD_SAVES_DIR), 1);
  return candidate?.manifest ?? null;
}
function getPersistedObject(saves, key) {
  return readJsonObject(saves[key]) ?? {};
}
function getPersistedGameSaveData(saves) {
  const dataState = readJsonObject(saves[GAME_SAVE_DATA_KEY]);
  if (dataState) {
    const saveDataJson = dataState.saveDataJson;
    if (typeof saveDataJson === "string") return readJsonObject(saveDataJson) ?? {};
    if (isRecord(dataState.saveData)) return dataState.saveData;
  }
  const legacyState = readJsonObject(saves[LEGACY_GAME_SAVE_KEY]);
  if (!legacyState) return {};
  const legacySaveDataJson = legacyState.saveDataJson;
  if (typeof legacySaveDataJson === "string") return readJsonObject(legacySaveDataJson) ?? {};
  if (isRecord(legacyState.saveData)) return legacyState.saveData;
  return legacyState;
}
function countClearedRecords(records) {
  if (!isRecord(records)) return 0;
  return Object.values(records).filter((record) => isRecord(record) && record.cleared === true).length;
}
function summarizeSaveCandidates(candidates, manifest = null) {
  const saves = saveValuesFromCandidates(candidates);
  const dataTimestamp = Math.max(
    getSaveTimestamp(saves[GAME_SAVE_DATA_KEY] || ""),
    getSaveTimestamp(saves[LEGACY_GAME_SAVE_KEY] || "")
  );
  const lastSaveTime = manifest?.updatedAt || dataTimestamp || 0;
  const gameStats = getPersistedObject(saves, "gameStats");
  const ascension = getPersistedObject(saves, "ascension");
  const challenge = getPersistedObject(saves, "challenge");
  const meta = getPersistedObject(saves, GAME_SAVE_META_KEY);
  const legacy = getPersistedObject(saves, LEGACY_GAME_SAVE_KEY);
  const saveData = getPersistedGameSaveData(saves);
  const highestClearedAscension = Math.max(0, Math.floor(toNumber(ascension.highestClearedAscension)));
  const baseGameCleared = ascension.baseGameCleared === true;
  const runDurationMs = toNumber(saveData.runDurationMs, toNumber(legacy.currentRunDurationMs));
  const totalSouls = toNumber(meta.totalSouls, toNumber(legacy.totalSouls));
  return {
    exists: Object.keys(saves).length > 0,
    lastSaveTime,
    playDurationMs: Math.max(0, toNumber(gameStats.totalPlayDurationMs) + runDurationMs),
    ascensionUnlockCount: baseGameCleared ? Math.min(MAX_ASCENSION_LEVEL, Math.max(1, highestClearedAscension + 1)) : 0,
    challengeCompleteCount: countClearedRecords(challenge.challengeRecords),
    nightmareChallengeCompleteCount: countClearedRecords(challenge.nightmareChallengeRecords),
    totalSouls: Math.max(0, Math.floor(totalSouls))
  };
}
function writeSaveValuesToDirectory(saveDir, saves, manifest = createSaveManifest(saves)) {
  try {
    if (!ensureSaveDir(saveDir)) return false;
    const expectedFileNames = /* @__PURE__ */ new Set();
    expectedFileNames.add(SAVE_MANIFEST_FILE_NAME);
    for (const [key, value] of Object.entries(saves)) {
      const fileName = getSaveFileName(key);
      if (!fileName) continue;
      expectedFileNames.add(fileName);
      writeTextFileAtomicSync(path.join(saveDir, fileName), value);
    }
    const files = fs.readdirSync(saveDir).filter((file) => file.endsWith(".json"));
    for (const file of files) {
      if (file === PLAY_HISTORY_FILE_NAME) continue;
      if (file === SAVE_BUNDLE_FILE_NAME || !expectedFileNames.has(file)) {
        fs.unlinkSync(path.join(saveDir, file));
      }
    }
    writeTextFileAtomicSync(path.join(saveDir, SAVE_MANIFEST_FILE_NAME), serializeSaveManifest(manifest));
    return true;
  } catch (e) {
    console.error("[Save] Failed to write save directory:", e);
    return false;
  }
}
function compareSaveManifests(a, b) {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt - b.updatedAt;
  return a.revision - b.revision;
}
function shouldPromptForCloudSaveConflict(localSaves, cloudSaves, localManifest, cloudManifest) {
  if (!isSaveManifestValidForSaves(localManifest, localSaves)) return false;
  if (!isSaveManifestValidForSaves(cloudManifest, cloudSaves)) return false;
  if (localManifest.contentHash === cloudManifest.contentHash) return false;
  return compareSaveManifests(cloudManifest, localManifest) > 0;
}
function prepareInitialLocalSaves() {
  const localDirExists = fs.existsSync(LOCAL_SAVES_DIR);
  const localCandidates = localDirExists ? readSaveCandidatesFromDirectories(getLocalSaveDirs()) : {};
  const localSaves = saveValuesFromCandidates(localCandidates);
  const localManifest = localDirExists ? readSaveManifestFromDirectory(LOCAL_SAVES_DIR) : null;
  let cloudCandidates = readCloudSaveCandidates(!localDirExists);
  let cloudSaves = saveValuesFromCandidates(cloudCandidates);
  let cloudManifest = readCloudSaveManifest();
  if (!localDirExists) {
    const manifest = isSaveManifestValidForSaves(cloudManifest, cloudSaves) ? cloudManifest : createSaveManifest(cloudSaves);
    writeSaveValuesToDirectory(LOCAL_SAVES_DIR, cloudSaves, manifest);
    writeSaveValuesToDirectory(CLOUD_SAVES_DIR, cloudSaves, manifest);
    saveConflictResolutionPending = false;
    pendingSaveConflictLocalSaves = null;
    pendingSaveConflictCloudSaves = null;
    pendingSaveConflictLocalManifest = null;
    pendingSaveConflictCloudManifest = null;
    return {
      saves: cloudSaves,
      conflict: null,
      manifest
    };
  }
  const validLocalManifest = isSaveManifestValidForSaves(localManifest, localSaves) ? localManifest : null;
  const localSummary = summarizeSaveCandidates(localCandidates, validLocalManifest);
  if (!localSummary.exists) {
    cloudCandidates = readCloudSaveCandidates(true);
    cloudSaves = saveValuesFromCandidates(cloudCandidates);
    cloudManifest = readCloudSaveManifest();
  }
  const validCloudManifest = isSaveManifestValidForSaves(cloudManifest, cloudSaves) ? cloudManifest : null;
  const cloudSummary = summarizeSaveCandidates(cloudCandidates, validCloudManifest);
  if (!localSummary.exists && cloudSummary.exists) {
    const manifest = validCloudManifest ?? createSaveManifest(cloudSaves);
    writeSaveValuesToDirectory(LOCAL_SAVES_DIR, cloudSaves, manifest);
    writeSaveValuesToDirectory(CLOUD_SAVES_DIR, cloudSaves, manifest);
    saveConflictResolutionPending = false;
    pendingSaveConflictLocalSaves = null;
    pendingSaveConflictCloudSaves = null;
    pendingSaveConflictLocalManifest = null;
    pendingSaveConflictCloudManifest = null;
    return {
      saves: cloudSaves,
      conflict: null,
      manifest
    };
  }
  const shouldPrompt = shouldPromptForCloudSaveConflict(localSaves, cloudSaves, validLocalManifest, validCloudManifest);
  saveConflictResolutionPending = shouldPrompt;
  pendingSaveConflictLocalSaves = shouldPrompt ? { ...localSaves } : null;
  pendingSaveConflictCloudSaves = shouldPrompt ? { ...cloudSaves } : null;
  pendingSaveConflictLocalManifest = shouldPrompt ? validLocalManifest : null;
  pendingSaveConflictCloudManifest = shouldPrompt ? validCloudManifest : null;
  return {
    saves: localSaves,
    conflict: shouldPrompt ? {
      local: localSummary,
      cloud: cloudSummary
    } : null,
    manifest: validLocalManifest
  };
}
function parsePlayHistoryRecords(content) {
  if (!content) return [];
  try {
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed.filter(isRecord).slice(0, MAX_PLAY_HISTORY_RECORDS) : [];
  } catch {
    return [];
  }
}
function parseLegacyPlayHistoryRecords(content) {
  const state = readJsonObject(content || "");
  if (!state) return [];
  const historyJson = state.playHistoryJson;
  if (typeof historyJson === "string") return parsePlayHistoryRecords(historyJson);
  return Array.isArray(state.playHistory) ? state.playHistory.filter(isRecord).slice(0, MAX_PLAY_HISTORY_RECORDS) : [];
}
function serializePlayHistoryRecords(records) {
  return JSON.stringify(records.filter(isRecord).slice(0, MAX_PLAY_HISTORY_RECORDS));
}
async function readTextFileIfExists(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return await promises.readFile(filePath, "utf-8");
  } catch {
    return null;
  }
}
async function readPlayHistoryJsonFromStorage() {
  const localContent = await readTextFileIfExists(path.join(LOCAL_SAVES_DIR, PLAY_HISTORY_FILE_NAME));
  if (localContent !== null) return serializePlayHistoryRecords(parsePlayHistoryRecords(localContent));
  const cloudContent = await readTextFileIfExists(path.join(CLOUD_SAVES_DIR, PLAY_HISTORY_FILE_NAME));
  if (cloudContent !== null) return serializePlayHistoryRecords(parsePlayHistoryRecords(cloudContent));
  if (hub.steamClient) {
    try {
      if (isSteamCloudAvailable() && hub.steamClient.cloud.fileExists(PLAY_HISTORY_FILE_NAME)) {
        return serializePlayHistoryRecords(parsePlayHistoryRecords(hub.steamClient.cloud.readFile(PLAY_HISTORY_FILE_NAME)));
      }
    } catch {
    }
  }
  const legacyLocalContent = await readTextFileIfExists(path.join(LOCAL_SAVES_DIR, `${GAME_SAVE_HISTORY_KEY}.json`));
  const legacyLocalRecords = parseLegacyPlayHistoryRecords(legacyLocalContent);
  if (legacyLocalRecords.length > 0) {
    const serialized = serializePlayHistoryRecords(legacyLocalRecords);
    writePlayHistoryJsonToStorage(serialized).catch((e) => {
      console.warn("[Save] Play history lazy migration failed:", e);
    });
    return serialized;
  }
  const legacyCloudContent = await readTextFileIfExists(path.join(CLOUD_SAVES_DIR, `${GAME_SAVE_HISTORY_KEY}.json`));
  const legacyCloudRecords = parseLegacyPlayHistoryRecords(legacyCloudContent);
  if (legacyCloudRecords.length > 0) {
    const serialized = serializePlayHistoryRecords(legacyCloudRecords);
    writePlayHistoryJsonToStorage(serialized).catch((e) => {
      console.warn("[Save] Play history lazy migration failed:", e);
    });
    return serialized;
  }
  return "[]";
}
async function writePlayHistoryJsonToStorage(value) {
  const normalized = serializePlayHistoryRecords(parsePlayHistoryRecords(value));
  if (ensureLocalSavesDir()) {
    await writeTextFileAtomic(path.join(LOCAL_SAVES_DIR, PLAY_HISTORY_FILE_NAME), normalized);
  }
  if (saveConflictResolutionPending) return;
  if (ensureCloudSavesDir()) {
    await writeTextFileAtomic(path.join(CLOUD_SAVES_DIR, PLAY_HISTORY_FILE_NAME), normalized);
  }
  try {
    if (isSteamCloudAvailable()) {
      hub.steamClient?.cloud.writeFile(PLAY_HISTORY_FILE_NAME, normalized);
    }
  } catch (e) {
    console.warn("[Steam Cloud] Play history write failed:", e);
  }
}
async function loadPlayHistoryJson() {
  await playHistoryWritePromise.catch(() => {
  });
  return readPlayHistoryJsonFromStorage();
}
function appendPlayHistoryRecord(recordJson) {
  const record = readJsonObject(recordJson);
  if (!record) return Promise.reject(new Error("Invalid play history record"));
  playHistoryWritePromise = playHistoryWritePromise.catch(() => {
  }).then(async () => {
    const records = parsePlayHistoryRecords(await readPlayHistoryJsonFromStorage());
    const nextRecords = [record, ...records].slice(0, MAX_PLAY_HISTORY_RECORDS);
    await writePlayHistoryJsonToStorage(serializePlayHistoryRecords(nextRecords));
  });
  return playHistoryWritePromise;
}
ensureCloudSavesDir();
const windowEventHandlers = /* @__PURE__ */ new Map();
let battleLogWindow = null;
let latestBattleLogSnapshot = null;
let codexWindow = null;
let latestCodexSnapshot = null;
let clipboardWatcher = null;
let lastClipboardContent = "";
const WINDOW_MODE_VALUES = [
  "fullscreen",
  "borderless_fullscreen",
  "windowed_fullscreen",
  "1920x1080",
  "2560x1440",
  "3840x2160"
];
const WINDOW_PREFS_FILE = path.join(electron.app.getPath("userData"), "window-preferences.json");
let currentWindowMode = "windowed_fullscreen";
const TASKBAR_COMPAT_HEIGHT_TOLERANCE = 80;
function isAuxiliaryWindow(win) {
  return !!win && (!!battleLogWindow && win === battleLogWindow || !!codexWindow && win === codexWindow);
}
function getMainGameWindow() {
  for (const win of electron.BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed() && !isAuxiliaryWindow(win)) return win;
  }
  return null;
}
function closeBattleLogWindow(options) {
  if (!battleLogWindow || battleLogWindow.isDestroyed()) {
    battleLogWindow = null;
    return;
  }
  const win = battleLogWindow;
  if (options?.destroy) {
    battleLogWindow = null;
    win.destroy();
    return;
  }
  win.close();
}
function focusBrowserWindow(win) {
  if (win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  if (!win.isVisible()) win.show();
  win.focus();
  if (process.platform === "darwin") {
    electron.app.focus({ steal: true });
  }
}
function createBattleLogWindow() {
  const win = new electron.BrowserWindow({
    width: BATTLE_LOG_WINDOW_WIDTH,
    height: BATTLE_LOG_WINDOW_HEIGHT,
    minWidth: BATTLE_LOG_WINDOW_MIN_WIDTH,
    minHeight: BATTLE_LOG_WINDOW_MIN_HEIGHT,
    show: false,
    autoHideMenuBar: true,
    resizable: true,
    minimizable: true,
    maximizable: true,
    closable: true,
    title: "Battle Log",
    ...process.platform === "linux" ? { icon } : {},
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false,
      webSecurity: true,
      contextIsolation: true,
      nodeIntegration: false,
      autoplayPolicy: "no-user-gesture-required",
      backgroundThrottling: true
    }
  });
  win.setMenu(null);
  win.setMenuBarVisibility(false);
  win.on("ready-to-show", () => {
    if (win.isDestroyed()) return;
    win.show();
    focusBrowserWindow(win);
  });
  win.webContents.on("did-finish-load", () => {
    if (win.isDestroyed() || latestBattleLogSnapshot == null) return;
    win.webContents.send("battle-log-window-update", latestBattleLogSnapshot);
  });
  win.on("closed", () => {
    if (battleLogWindow === win) {
      battleLogWindow = null;
    }
    const mainWindow = getMainGameWindow();
    if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents && !mainWindow.webContents.isDestroyed()) {
      mainWindow.webContents.send("battle-log-window-closed");
    }
  });
  if (utils.is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    win.loadURL(`${process.env["ELECTRON_RENDERER_URL"]}/battle-log.html`);
  } else {
    win.loadFile(path.join(__dirname, "../renderer/battle-log.html"));
  }
  return win;
}
function openOrFocusBattleLogWindow() {
  if (battleLogWindow && !battleLogWindow.isDestroyed()) {
    focusBrowserWindow(battleLogWindow);
    return true;
  }
  battleLogWindow = createBattleLogWindow();
  return true;
}
function closeCodexWindow(options) {
  if (!codexWindow || codexWindow.isDestroyed()) {
    codexWindow = null;
    return;
  }
  const win = codexWindow;
  if (options?.destroy) {
    codexWindow = null;
    win.destroy();
    return;
  }
  win.close();
}
function createCodexWindow() {
  const win = new electron.BrowserWindow({
    width: CODEX_WINDOW_WIDTH,
    height: CODEX_WINDOW_HEIGHT,
    minWidth: CODEX_WINDOW_MIN_WIDTH,
    minHeight: CODEX_WINDOW_MIN_HEIGHT,
    show: false,
    autoHideMenuBar: true,
    resizable: true,
    minimizable: true,
    maximizable: true,
    closable: true,
    title: "Codex",
    ...process.platform === "linux" ? { icon } : {},
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false,
      webSecurity: true,
      contextIsolation: true,
      nodeIntegration: false,
      autoplayPolicy: "no-user-gesture-required",
      backgroundThrottling: true
    }
  });
  win.setMenu(null);
  win.setMenuBarVisibility(false);
  win.on("ready-to-show", () => {
    if (win.isDestroyed()) return;
    win.show();
    focusBrowserWindow(win);
  });
  win.webContents.on("did-finish-load", () => {
    if (win.isDestroyed() || latestCodexSnapshot == null) return;
    win.webContents.send("codex-window-update", latestCodexSnapshot);
  });
  win.on("closed", () => {
    if (codexWindow === win) {
      codexWindow = null;
    }
    const mainWindow = getMainGameWindow();
    if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents && !mainWindow.webContents.isDestroyed()) {
      mainWindow.webContents.send("codex-window-closed");
    }
  });
  if (utils.is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    win.loadURL(`${process.env["ELECTRON_RENDERER_URL"]}/codex.html`);
  } else {
    win.loadFile(path.join(__dirname, "../renderer/codex.html"));
  }
  return win;
}
function openOrFocusCodexWindow() {
  if (codexWindow && !codexWindow.isDestroyed()) {
    focusBrowserWindow(codexWindow);
    return true;
  }
  codexWindow = createCodexWindow();
  return true;
}
function stringifyError(reason) {
  if (reason instanceof Error) return reason.stack || reason.message || reason.name;
  if (typeof reason === "string") return reason;
  try {
    return JSON.stringify(reason);
  } catch {
    return String(reason);
  }
}
function showUnhandledErrorDialog(title, reason) {
  const detail = stringifyError(reason);
  const message = `${title}
${detail}`;
  const win = electron.BrowserWindow.getAllWindows().find((item) => !item.isDestroyed());
  if (win) {
    void electron.dialog.showMessageBox(win, {
      type: "error",
      title: "程序错误",
      message: "检测到未捕获错误",
      detail: message,
      buttons: ["确定"],
      noLink: true
    });
    return;
  }
  electron.dialog.showErrorBox("程序错误", message);
}
function getModeDimensions(mode) {
  if (mode === "windowed_fullscreen" || mode === "fullscreen" || mode === "borderless_fullscreen") return null;
  const [w, h] = mode.split("x").map(Number);
  return { w, h };
}
function usesBorderlessFrame(mode) {
  return mode === "borderless_fullscreen";
}
function requiresFrameRestart(fromMode, toMode) {
  return usesBorderlessFrame(fromMode) !== usesBorderlessFrame(toMode);
}
function getDisplayForWindow(win) {
  if (!win.isDestroyed()) {
    return electron.screen.getDisplayMatching(win.getBounds());
  }
  return electron.screen.getPrimaryDisplay();
}
function enterBorderlessFullscreen(win) {
  if (process.platform === "darwin") {
    if (win.isFullScreen()) win.setFullScreen(false);
    if (!win.isSimpleFullScreen()) win.setSimpleFullScreen(true);
    return;
  }
  if (!win.isFullScreen()) win.setFullScreen(true);
}
function leaveBorderlessFullscreen(win) {
  if (process.platform === "darwin") {
    if (win.isSimpleFullScreen()) win.setSimpleFullScreen(false);
    return;
  }
  if (win.isFullScreen()) win.setFullScreen(false);
}
function applyWindowedBounds(win, mode) {
  const dims = getModeDimensions(mode);
  if (win.isMinimized()) win.restore();
  if (dims) {
    if (win.isMaximized()) win.unmaximize();
    win.setSize(dims.w, dims.h);
    win.center();
    return;
  }
  if (process.platform === "win32") {
    if (!win.isMaximized()) win.maximize();
    return;
  }
  win.setBounds(getDisplayForWindow(win).workArea);
}
function isEquivalentToWindowedFullscreen(mode, workAreaWidth, workAreaHeight) {
  const dims = getModeDimensions(mode);
  if (!dims) return false;
  return dims.w === workAreaWidth && Math.abs(dims.h - workAreaHeight) <= TASKBAR_COMPAT_HEIGHT_TOLERANCE;
}
function normalizeWindowMode(mode, displayWidth, displayHeight, workAreaWidth, workAreaHeight) {
  if (mode && WINDOW_MODE_VALUES.includes(mode)) {
    const validMode = mode;
    const dims = getModeDimensions(validMode);
    if (!dims) {
      return validMode;
    }
    if (isEquivalentToWindowedFullscreen(validMode, workAreaWidth, workAreaHeight)) {
      return "windowed_fullscreen";
    }
    if (displayWidth >= dims.w && displayHeight >= dims.h) {
      return validMode;
    }
  }
  return "windowed_fullscreen";
}
function readSavedWindowMode() {
  try {
    if (!fs.existsSync(WINDOW_PREFS_FILE)) return void 0;
    const raw = fs.readFileSync(WINDOW_PREFS_FILE, "utf-8");
    const data = JSON.parse(raw);
    return data.windowMode;
  } catch {
  }
  return void 0;
}
function writeSavedWindowMode(mode) {
  try {
    fs.writeFileSync(WINDOW_PREFS_FILE, JSON.stringify({ windowMode: mode }), "utf-8");
  } catch {
  }
}
const focusMainWindow = () => {
  const mainWindow = getMainGameWindow();
  if (mainWindow && !mainWindow.isDestroyed()) {
    focusBrowserWindow(mainWindow);
  }
};
electron.app.on("second-instance", () => {
  focusMainWindow();
});
electron.app.on("before-quit", (event) => {
  windowEventHandlers.clear();
  if (isQuittingAfterSaveFlush || !hasPendingSplitSaveWrites()) return;
  event.preventDefault();
  flushPendingSplitSaveWrites().catch((e) => {
    console.error("[Save] Flush before quit failed:", e);
  }).finally(() => {
    isQuittingAfterSaveFlush = true;
    electron.app.quit();
  });
});
process.on("uncaughtException", (error) => {
  console.error("[MainProcess uncaughtException]", error);
  showUnhandledErrorDialog("主进程未捕获异常", error);
});
process.on("unhandledRejection", (reason) => {
  console.error("[MainProcess unhandledRejection]", reason);
  showUnhandledErrorDialog("主进程未处理的 Promise 异常", reason);
});
function createWindow() {
  const display = electron.screen.getPrimaryDisplay();
  const { width, height } = display.workAreaSize;
  currentWindowMode = normalizeWindowMode(readSavedWindowMode(), display.size.width, display.size.height, width, height);
  writeSavedWindowMode(currentWindowMode);
  const isConfigMode = process.env.DEV_MODE === "config";
  const windowConfig = isConfigMode ? {
    // 配置模式：正常窗口
    width,
    height,
    fullscreen: false,
    fullscreenable: true,
    hasShadow: true,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: "default",
    transparent: false,
    resizable: true,
    minimizable: true,
    maximizable: true,
    closable: true,
    title: "游戏配置开发面板",
    ...process.platform === "linux" ? { icon } : {},
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false,
      webSecurity: true,
      // 保持安全性
      contextIsolation: true,
      nodeIntegration: false,
      autoplayPolicy: "no-user-gesture-required",
      backgroundThrottling: true
    }
  } : {
    // 游戏模式：默认窗口化全屏，保留系统标题栏；无边框全屏使用 frame:false；全屏使用 setFullScreen
    width,
    height,
    fullscreen: false,
    fullscreenable: true,
    frame: !usesBorderlessFrame(currentWindowMode),
    hasShadow: true,
    show: false,
    autoHideMenuBar: true,
    transparent: false,
    resizable: true,
    minimizable: true,
    maximizable: true,
    closable: true,
    minWidth: 1280,
    minHeight: 720,
    ...process.platform === "linux" ? { icon } : {},
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false,
      webSecurity: true,
      contextIsolation: true,
      nodeIntegration: false,
      autoplayPolicy: "no-user-gesture-required",
      backgroundThrottling: true
    }
  };
  const mainWindow = new electron.BrowserWindow(windowConfig);
  mainWindow.setMenu(null);
  mainWindow.setMenuBarVisibility(false);
  electron.ipcMain.on("set-ignore-mouse-events", (event, ignore, options) => {
    if (!isConfigMode) {
      const win = electron.BrowserWindow.fromWebContents(event.sender);
      win.setIgnoreMouseEvents(ignore, options);
    }
  });
  const applyInitialWindowMode = () => {
    if (mainWindow.isDestroyed()) return;
    mainWindow.setMenuBarVisibility(false);
    if (!isConfigMode) {
      if (currentWindowMode === "fullscreen") {
        mainWindow.show();
        enterBorderlessFullscreen(mainWindow);
      } else if (currentWindowMode === "borderless_fullscreen") {
        mainWindow.setBounds(getDisplayForWindow(mainWindow).workArea);
        mainWindow.show();
      } else {
        applyWindowedBounds(mainWindow, currentWindowMode);
        mainWindow.show();
      }
    } else {
      mainWindow.maximize();
      mainWindow.show();
    }
  };
  mainWindow.on("ready-to-show", () => {
    if (process.platform === "win32" && !isConfigMode && currentWindowMode === "fullscreen") {
      mainWindow.setMenuBarVisibility(false);
      mainWindow.show();
      setTimeout(applyInitialWindowMode, 50);
      return;
    }
    applyInitialWindowMode();
  });
  const windowEventHandler = (params) => {
    if (!mainWindow.isDestroyed() && mainWindow.webContents && !mainWindow.webContents.isDestroyed()) {
      mainWindow.webContents.send("io-hook", params);
    }
  };
  windowEventHandlers.set(mainWindow, windowEventHandler);
  const isWindowsFullscreenMode = () => process.platform === "win32" && !isConfigMode && currentWindowMode === "fullscreen";
  let windowsFullscreenRepairTimer = null;
  const scheduleWindowsFullscreenRepair = (delay = 50) => {
    if (!isWindowsFullscreenMode() || mainWindow.isDestroyed()) return;
    if (windowsFullscreenRepairTimer !== null) {
      clearTimeout(windowsFullscreenRepairTimer);
    }
    windowsFullscreenRepairTimer = setTimeout(() => {
      windowsFullscreenRepairTimer = null;
      if (!isWindowsFullscreenMode() || mainWindow.isDestroyed() || mainWindow.isMinimized()) return;
      if (!mainWindow.isVisible()) mainWindow.show();
      enterBorderlessFullscreen(mainWindow);
    }, delay);
  };
  mainWindow.on("focus", () => {
    if (!mainWindow.isDestroyed() && mainWindow.webContents && !mainWindow.webContents.isDestroyed()) {
      mainWindow.webContents.send("window-focus-changed", { focused: true });
    }
    scheduleWindowsFullscreenRepair();
  });
  mainWindow.on("blur", () => {
    if (!mainWindow.isDestroyed() && mainWindow.webContents && !mainWindow.webContents.isDestroyed()) {
      mainWindow.webContents.send("window-focus-changed", { focused: false });
    }
  });
  mainWindow.on("restore", () => {
    scheduleWindowsFullscreenRepair();
  });
  electron.ipcMain.on("app-close-confirmed", () => {
    mainWindow.close();
  });
  mainWindow.on("closed", () => {
    if (windowsFullscreenRepairTimer !== null) {
      clearTimeout(windowsFullscreenRepairTimer);
      windowsFullscreenRepairTimer = null;
    }
    windowEventHandlers.delete(mainWindow);
    closeBattleLogWindow({ destroy: true });
    closeCodexWindow({ destroy: true });
    if (electron.BrowserWindow.getAllWindows().length === 0) {
      electron.app.quit();
    }
  });
  mainWindow.webContents.setWindowOpenHandler((details) => {
    electron.shell.openExternal(details.url);
    return { action: "deny" };
  });
  if (utils.is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
}
electron.app.whenReady().then(() => {
  if (!hub.gotSingleInstanceLock) return;
  hub.registerWorkshopProtocol();
  registerWorkshopToolIpc(hub.steamClient, hub.CURRENT_STEAM_APP_ID);
  utils.electronApp.setAppUserModelId(APP_USER_MODEL_ID);
  electron.app.on("browser-window-created", (_, window) => {
    utils.optimizer.watchWindowShortcuts(window);
    window.webContents.on("render-process-gone", (_event, details) => {
      console.error("[RenderProcessGone]", details);
      showUnhandledErrorDialog("渲染进程异常退出", details);
    });
  });
  electron.ipcMain.on("log", (_event, ...args) => console.log(...args));
  electron.ipcMain.handle("clipboard-read-text", () => {
    return electron.clipboard.readText();
  });
  electron.ipcMain.handle("clipboard-write-text", (_, text) => {
    electron.clipboard.writeText(text);
    return true;
  });
  registerTranslationIpc();
  electron.ipcMain.handle("workshop-load-content", () => loadGameWorkshopContent());
  electron.ipcMain.handle("workshop-open-content-folder", () => openSubscribedModRoot());
  electron.ipcMain.handle("workshop-open-steam-page", () => openSteamWorkshopPage());
  electron.ipcMain.handle("workshop-open-pack-folder", (_, sourceKey) => openWorkshopPackFolder(sourceKey));
  electron.ipcMain.handle(
    "workshop-set-enabled",
    (_, sourceKey, enabled) => hub.setWorkshopPackEnabled(sourceKey, enabled)
  );
  electron.ipcMain.handle("workshop-set-priority", (_, priorityIds) => {
    const snapshot = loadGameWorkshopContent();
    return hub.saveWorkshopPriorityIds(
      priorityIds,
      snapshot.packs.map((pack) => pack.manifest.id)
    );
  });
  electron.ipcMain.on("clipboard-start-watching", (event) => {
    const window = electron.BrowserWindow.fromWebContents(event.sender);
    if (!window) return;
    if (clipboardWatcher) {
      clearInterval(clipboardWatcher);
    }
    lastClipboardContent = electron.clipboard.readText();
    clipboardWatcher = setInterval(() => {
      const currentContent = electron.clipboard.readText();
      if (currentContent !== lastClipboardContent && currentContent.trim() !== "") {
        lastClipboardContent = currentContent;
        if (!window.isDestroyed() && window.webContents && !window.webContents.isDestroyed()) {
          window.webContents.send("clipboard-changed", {
            content: currentContent,
            timestamp: Date.now()
          });
        }
      }
    }, 500);
  });
  electron.ipcMain.on("clipboard-stop-watching", () => {
    if (clipboardWatcher) {
      clearInterval(clipboardWatcher);
      clipboardWatcher = null;
    }
  });
  electron.ipcMain.on("focus-window", () => {
    focusMainWindow();
  });
  electron.ipcMain.handle("battle-log-window-open", () => openOrFocusBattleLogWindow());
  electron.ipcMain.on("battle-log-window-close", () => {
    closeBattleLogWindow();
  });
  electron.ipcMain.on("battle-log-window-update", (_event, snapshot) => {
    latestBattleLogSnapshot = snapshot;
    if (battleLogWindow && !battleLogWindow.isDestroyed() && battleLogWindow.webContents && !battleLogWindow.webContents.isDestroyed()) {
      battleLogWindow.webContents.send("battle-log-window-update", snapshot);
    }
  });
  electron.ipcMain.handle("battle-log-window-is-open", () => !!(battleLogWindow && !battleLogWindow.isDestroyed()));
  electron.ipcMain.handle("codex-window-open", () => openOrFocusCodexWindow());
  electron.ipcMain.on("codex-window-close", () => {
    closeCodexWindow();
  });
  electron.ipcMain.on("codex-window-update", (_event, snapshot) => {
    latestCodexSnapshot = snapshot;
    if (codexWindow && !codexWindow.isDestroyed() && codexWindow.webContents && !codexWindow.webContents.isDestroyed()) {
      codexWindow.webContents.send("codex-window-update", snapshot);
    }
  });
  electron.ipcMain.handle("codex-window-is-open", () => !!(codexWindow && !codexWindow.isDestroyed()));
  electron.ipcMain.on("codex-window-action", (_event, action) => {
    const mainWindow = getMainGameWindow();
    if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents && !mainWindow.webContents.isDestroyed()) {
      mainWindow.webContents.send("codex-window-action", action);
    }
  });
  electron.ipcMain.handle("set-background-throttling", (event, allowed) => {
    if (typeof allowed !== "boolean" || event.sender.isDestroyed()) return false;
    event.sender.setBackgroundThrottling(allowed);
    return event.sender.getBackgroundThrottling() === allowed;
  });
  electron.ipcMain.handle("get-screen-info", (event) => {
    const win = electron.BrowserWindow.fromWebContents(event.sender);
    const display = win && !win.isDestroyed() ? electron.screen.getDisplayMatching(win.getBounds()) : electron.screen.getPrimaryDisplay();
    const workArea = display.workAreaSize;
    return {
      width: display.size.width,
      height: display.size.height,
      workAreaWidth: workArea.width,
      workAreaHeight: workArea.height,
      displayFrequency: display.displayFrequency || 60
    };
  });
  electron.ipcMain.handle("open-windows-multitasking-settings", () => {
    if (process.platform !== "win32") return false;
    void electron.shell.openExternal("ms-settings:multitasking");
    return true;
  });
  electron.ipcMain.handle("get-current-window-mode", () => {
    return currentWindowMode;
  });
  electron.ipcMain.handle("set-preferred-window-mode", (_, mode) => {
    if (!WINDOW_MODE_VALUES.includes(mode)) return false;
    const display = electron.screen.getPrimaryDisplay();
    const workArea = display.workAreaSize;
    const normalized = normalizeWindowMode(
      mode,
      display.size.width,
      display.size.height,
      workArea.width,
      workArea.height
    );
    writeSavedWindowMode(normalized);
    return true;
  });
  electron.ipcMain.handle("relaunch-app", () => {
    electron.app.relaunch();
    electron.app.exit();
  });
  electron.ipcMain.handle("set-window-mode", (event, mode) => {
    const win = electron.BrowserWindow.fromWebContents(event.sender);
    if (!win || win.isDestroyed()) return false;
    if (!WINDOW_MODE_VALUES.includes(mode)) return false;
    const requestedMode = mode;
    if (requiresFrameRestart(currentWindowMode, requestedMode)) {
      return false;
    }
    const workArea = electron.screen.getPrimaryDisplay().workAreaSize;
    currentWindowMode = requestedMode === "fullscreen" ? "fullscreen" : isEquivalentToWindowedFullscreen(requestedMode, workArea.width, workArea.height) ? "windowed_fullscreen" : requestedMode;
    writeSavedWindowMode(currentWindowMode);
    if (currentWindowMode === "fullscreen") {
      enterBorderlessFullscreen(win);
      return true;
    }
    const applySize = () => applyWindowedBounds(win, currentWindowMode);
    if (process.platform === "darwin" && win.isSimpleFullScreen()) {
      leaveBorderlessFullscreen(win);
      setTimeout(applySize, 300);
    } else if (win.isFullScreen()) {
      win.setFullScreen(false);
      win.once("leave-full-screen", () => {
        setTimeout(applySize, 300);
      });
    } else {
      applySize();
    }
    return true;
  });
  electron.ipcMain.handle("load-all-saves", () => {
    const result = prepareInitialLocalSaves();
    replaceSaveCache(result.saves, result.manifest);
    if (Object.keys(result.saves).length > 0) {
      try {
        markAllCachedLocalSaveValuesDirty();
        queueLocalSplitSaveWrite(0);
      } catch (e) {
        console.error("[Save] Split save migration write failed:", e);
      }
    }
    return {
      saves: result.saves,
      conflict: result.conflict
    };
  });
  electron.ipcMain.handle("resolve-save-conflict", (_, source) => {
    if (source !== "local" && source !== "cloud") {
      throw new Error(`Invalid save conflict source: ${source}`);
    }
    const localSaves = pendingSaveConflictLocalSaves ?? saveValuesFromCandidates(readSaveCandidatesFromDirectories(getLocalSaveDirs()));
    const cloudSaves = pendingSaveConflictCloudSaves ?? saveValuesFromCandidates(readCloudSaveCandidates());
    const fallbackLocalManifest = readSaveManifestFromDirectory(LOCAL_SAVES_DIR);
    const fallbackCloudManifest = readCloudSaveManifest();
    const localManifest = pendingSaveConflictLocalManifest ?? (isSaveManifestValidForSaves(fallbackLocalManifest, localSaves) ? fallbackLocalManifest : null);
    const cloudManifest = pendingSaveConflictCloudManifest ?? (isSaveManifestValidForSaves(fallbackCloudManifest, cloudSaves) ? fallbackCloudManifest : null);
    const selectedSaves = source === "cloud" ? cloudSaves : localSaves;
    const selectedManifest = source === "cloud" ? cloudManifest : localManifest;
    const existingCloudKeys = Object.keys(cloudSaves);
    if (source === "cloud" && Object.keys(selectedSaves).length === 0) {
      saveConflictResolutionPending = true;
      throw new Error("Selected cloud save is empty");
    }
    if (source === "cloud" && !selectedManifest) {
      saveConflictResolutionPending = true;
      throw new Error("Selected cloud save has no valid manifest");
    }
    const manifest = selectedManifest ?? createSaveManifest(selectedSaves);
    const wroteLocal = writeSaveValuesToDirectory(LOCAL_SAVES_DIR, selectedSaves, manifest);
    writeSaveValuesToDirectory(CLOUD_SAVES_DIR, selectedSaves, manifest);
    if (source === "cloud" && !wroteLocal) {
      saveConflictResolutionPending = true;
      throw new Error("Failed to write selected cloud save into local save directory");
    }
    replaceSaveCache(selectedSaves, manifest);
    saveConflictResolutionPending = false;
    pendingSaveConflictLocalSaves = null;
    pendingSaveConflictCloudSaves = null;
    pendingSaveConflictLocalManifest = null;
    pendingSaveConflictCloudManifest = null;
    try {
      markAllCachedLocalSaveValuesDirty();
      queueLocalSplitSaveWrite(0);
      markAllCachedCloudSaveValuesDirty(existingCloudKeys);
      queueSteamCloudSplitSaveWrite(0);
    } catch (e) {
      console.error("[Save] Conflict resolution write failed:", e);
    }
    return {
      saves: selectedSaves,
      conflict: null
    };
  });
  electron.ipcMain.handle("save-data", async (_, key, value) => {
    if (!getSaveFileName(key)) return false;
    try {
      if (!ensureLocalSavesDir()) return false;
      setCachedSaveValue(key, value);
      queueLocalSplitSaveWrite();
    } catch (e) {
      console.error("[Save] Local write failed:", e);
    }
    try {
      queueSteamCloudSplitSaveWrite();
    } catch (e) {
      console.warn("[Steam Cloud] Write failed:", e);
    }
    return true;
  });
  electron.ipcMain.handle("delete-data", async (_, key) => {
    const fileName = getSaveFileName(key);
    if (!fileName) return false;
    const filePath = path.join(LOCAL_SAVES_DIR, fileName);
    try {
      if (fs.existsSync(filePath)) await promises.unlink(filePath);
      deleteCachedSaveValue(key);
      queueLocalSplitSaveWrite();
    } catch (e) {
      console.error("[Save] Local delete failed:", e);
    }
    try {
      queueSteamCloudSplitSaveWrite();
    } catch (e) {
      console.warn("[Steam Cloud] Delete failed:", e);
    }
    return true;
  });
  electron.ipcMain.handle("load-play-history", async () => {
    return loadPlayHistoryJson();
  });
  electron.ipcMain.handle("append-play-history-record", async (_, recordJson) => {
    await appendPlayHistoryRecord(recordJson);
    return true;
  });
  electron.ipcMain.handle("steam-get-user-id", () => {
    if (!hub.steamClient) return "";
    try {
      return String(hub.steamClient.localplayer.getSteamId().steamId64);
    } catch {
      return "";
    }
  });
  electron.ipcMain.handle("steam-get-current-game-language", () => {
    if (!hub.steamClient) return "";
    try {
      return String(hub.steamClient.apps.currentGameLanguage() || "");
    } catch {
      return "";
    }
  });
  electron.ipcMain.handle("steam-open-store-page", () => {
    if (!hub.steamClient) return false;
    try {
      hub.steamClient.overlay.activateToStore(hub.CURRENT_STEAM_APP_ID, hub.STEAM_STORE_FLAG_NONE);
      return true;
    } catch (e) {
      console.warn("[Steam Overlay] Open store page failed:", e);
      return false;
    }
  });
  electron.ipcMain.handle("steam-is-running-on-steam-deck", () => {
    if (!hub.steamClient) return false;
    try {
      return hub.steamClient.utils.isSteamRunningOnSteamDeck();
    } catch {
      return false;
    }
  });
  electron.ipcMain.handle("steam-set-rich-presence", (_, status) => {
    if (!hub.steamClient) return false;
    try {
      if (!status) {
        hub.clearSteamRichPresence();
        return true;
      }
      hub.steamClient.localplayer.setRichPresence("status", status);
      return true;
    } catch (error) {
      console.warn("[Steam Rich Presence] Update failed:", error);
      return false;
    }
  });
  electron.ipcMain.handle(
    "submit-feedback",
    async (_, data) => {
      try {
        return await new Promise((resolve) => {
          const body = JSON.stringify(data);
          const request = electron.net.request({
            method: "POST",
            url: "https://p-easy.hzfe.org/api/feedback/create/"
          });
          request.setHeader("Content-Type", "application/json");
          request.on("response", (response) => {
            resolve(response.statusCode >= 200 && response.statusCode < 300);
          });
          request.on("error", () => resolve(false));
          request.write(body);
          request.end();
        });
      } catch {
        return false;
      }
    }
  );
  electron.ipcMain.handle(
    "submit-player-items",
    async (_, data) => {
      try {
        return await new Promise((resolve) => {
          const body = JSON.stringify(data);
          console.log("[player-items]", body);
          const request = electron.net.request({
            method: "POST",
            url: "https://p-easy.hzfe.org/api/player-item/create"
          });
          request.setHeader("Content-Type", "application/json");
          request.on("response", (response) => {
            resolve(response.statusCode >= 200 && response.statusCode < 300);
          });
          request.on("error", () => resolve(false));
          request.write(body);
          request.end();
        });
      } catch {
        return false;
      }
    }
  );
  electron.ipcMain.handle(
    "submit-item-pick-rate",
    async (_, data) => {
      try {
        return await new Promise((resolve) => {
          const body = JSON.stringify(data);
          const request = electron.net.request({
            method: "POST",
            url: "https://p-easy.hzfe.org/api/item-pick-rate/create"
          });
          request.setHeader("Content-Type", "application/json");
          request.on("response", (response) => {
            resolve(response.statusCode >= 200 && response.statusCode < 300);
          });
          request.on("error", () => resolve(false));
          request.write(body);
          request.end();
        });
      } catch {
        return false;
      }
    }
  );
  electron.ipcMain.handle(
    "submit-error-report",
    async (_, data) => {
      try {
        return await new Promise((resolve) => {
          const body = JSON.stringify(data);
          const request = electron.net.request({
            method: "POST",
            url: "https://p-easy.hzfe.org/api/error-report/create"
          });
          request.setHeader("Content-Type", "application/json");
          request.on("response", (response) => {
            resolve(response.statusCode >= 200 && response.statusCode < 300);
          });
          request.on("error", () => resolve(false));
          request.write(body);
          request.end();
        });
      } catch {
        return false;
      }
    }
  );
  electron.ipcMain.handle("steam-achievement-activate", (_, achievementKey) => {
    if (!hub.steamClient) return false;
    try {
      return hub.steamClient.achievement.activate(achievementKey);
    } catch (e) {
      console.warn("[Steam Achievement] Activate failed:", e);
      return false;
    }
  });
  electron.ipcMain.handle("steam-achievement-is-activated", (_, achievementKey) => {
    if (!hub.steamClient) return false;
    try {
      return hub.steamClient.achievement.isActivated(achievementKey);
    } catch (e) {
      console.warn("[Steam Achievement] Check failed:", e);
      return false;
    }
  });
  electron.ipcMain.handle("steam-achievement-clear", (_, achievementKey) => {
    if (!hub.steamClient) return false;
    try {
      return hub.steamClient.achievement.clear(achievementKey);
    } catch (e) {
      console.warn("[Steam Achievement] Clear failed:", e);
      return false;
    }
  });
  const requestAudioRecovery = (reason) => {
    for (const window of electron.BrowserWindow.getAllWindows()) {
      if (!window.isDestroyed() && !window.webContents.isDestroyed()) {
        window.webContents.send("audio-recovery-requested", reason);
      }
    }
  };
  electron.powerMonitor.on("resume", () => requestAudioRecovery("resume"));
  electron.powerMonitor.on("unlock-screen", () => requestAudioRecovery("unlock-screen"));
  createWindow();
  electron.app.on("activate", function() {
  });
});
electron.app.on("window-all-closed", () => {
  hub.clearSteamRichPresence();
  electron.app.quit();
});
electron.app.on("before-quit", () => {
  hub.clearSteamRichPresence();
});
