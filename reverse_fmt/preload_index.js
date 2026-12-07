"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const electron = require("electron");
const preload = require("@electron-toolkit/preload");
const rendererTranslationProviders = /* @__PURE__ */ new Map();
function createTranslationBridge() {
  return {
    listProviders: async () => {
      const mainProviders = await electron.ipcRenderer.invoke("translation-list-providers");
      const extras = [...rendererTranslationProviders.values()].map((entry) => entry.info);
      const seen = new Set(mainProviders.map((provider) => provider.id));
      return [...mainProviders, ...extras.filter((provider) => !seen.has(provider.id))];
    },
    registerProvider: (info, translate) => {
      if (!info?.id || typeof translate !== "function") return;
      rendererTranslationProviders.set(info.id, { info: { ...info, runtime: "renderer" }, translate });
    },
    unregisterProvider: (id) => {
      rendererTranslationProviders.delete(id);
    },
    translate: async (providerId, input) => {
      const local = rendererTranslationProviders.get(providerId);
      if (local) return await local.translate(input);
      return await electron.ipcRenderer.invoke("translation-translate", providerId, input);
    },
    cancel: () => electron.ipcRenderer.invoke("translation-cancel"),
    loadStore: () => electron.ipcRenderer.invoke("translation-store-load"),
    savePack: (packId, payload) => electron.ipcRenderer.invoke("translation-store-save-pack", packId, payload),
    clearPack: (packId) => electron.ipcRenderer.invoke("translation-store-clear-pack", packId),
    readPack: (packId) => electron.ipcRenderer.invoke("translation-store-read-pack", packId),
    writePack: (packId, raw) => electron.ipcRenderer.invoke("translation-store-write-pack", packId, raw),
    openPack: (packId) => electron.ipcRenderer.invoke("translation-store-open-pack", packId),
    onProgress: (callback) => {
      const listener = (_event, progress) => callback(progress);
      electron.ipcRenderer.on("translation-progress", listener);
      return () => electron.ipcRenderer.off("translation-progress", listener);
    },
  };
}
const translationBridge = createTranslationBridge();
const api = {
  log: (...args) => electron.ipcRenderer.send("log", ...args),
  // 手动设置鼠标穿透状态，供Vue组件使用
  setMouseInteraction: (enabled) => {
    if (enabled) {
      electron.ipcRenderer.send("set-ignore-mouse-events", false);
    } else {
      electron.ipcRenderer.send("set-ignore-mouse-events", true, { forward: true });
    }
  },
  // 应用关闭拦截
  appClose: {
    onCloseRequested: (callback) => electron.ipcRenderer.on("app-close-requested", callback),
    confirmClose: () => electron.ipcRenderer.send("app-close-confirmed"),
  },
  // 音频设备在睡眠唤醒或解锁后可能重新初始化，通知 renderer 重建播放链路。
  audio: {
    onRecoveryRequested: (callback) => {
      const listener = (_event, reason) => callback(reason);
      electron.ipcRenderer.on("audio-recovery-requested", listener);
      return () => electron.ipcRenderer.off("audio-recovery-requested", listener);
    },
  },
  translation: translationBridge,
  // 窗口聚焦 API
  window: {
    focus: () => electron.ipcRenderer.send("focus-window"),
    onFocusChange: (callback) => electron.ipcRenderer.on("window-focus-changed", callback),
    offFocusChange: (callback) => electron.ipcRenderer.off("window-focus-changed", callback),
    setBackgroundThrottling: (allowed) => electron.ipcRenderer.invoke("set-background-throttling", allowed),
    setWindowMode: (mode) => electron.ipcRenderer.invoke("set-window-mode", mode),
    setPreferredWindowMode: (mode) => electron.ipcRenderer.invoke("set-preferred-window-mode", mode),
    relaunchApp: () => electron.ipcRenderer.invoke("relaunch-app"),
    getCurrentWindowMode: () => electron.ipcRenderer.invoke("get-current-window-mode"),
    getScreenInfo: () => electron.ipcRenderer.invoke("get-screen-info"),
    openWindowsMultitaskingSettings: () => electron.ipcRenderer.invoke("open-windows-multitasking-settings"),
  },
  // 战斗日志独立窗口
  battleLogWindow: {
    openOrFocus: () => electron.ipcRenderer.invoke("battle-log-window-open"),
    close: () => electron.ipcRenderer.send("battle-log-window-close"),
    update: (snapshot) => electron.ipcRenderer.send("battle-log-window-update", snapshot),
    isOpen: () => electron.ipcRenderer.invoke("battle-log-window-is-open"),
    onUpdate: (callback) => electron.ipcRenderer.on("battle-log-window-update", callback),
    offUpdate: (callback) => electron.ipcRenderer.off("battle-log-window-update", callback),
    onClosed: (callback) => electron.ipcRenderer.on("battle-log-window-closed", callback),
    offClosed: (callback) => electron.ipcRenderer.off("battle-log-window-closed", callback),
  },
  // 图鉴独立窗口
  codexWindow: {
    openOrFocus: () => electron.ipcRenderer.invoke("codex-window-open"),
    close: () => electron.ipcRenderer.send("codex-window-close"),
    update: (snapshot) => electron.ipcRenderer.send("codex-window-update", snapshot),
    isOpen: () => electron.ipcRenderer.invoke("codex-window-is-open"),
    sendAction: (action) => electron.ipcRenderer.send("codex-window-action", action),
    onUpdate: (callback) => electron.ipcRenderer.on("codex-window-update", callback),
    offUpdate: (callback) => electron.ipcRenderer.off("codex-window-update", callback),
    onClosed: (callback) => electron.ipcRenderer.on("codex-window-closed", callback),
    offClosed: (callback) => electron.ipcRenderer.off("codex-window-closed", callback),
    onAction: (callback) => electron.ipcRenderer.on("codex-window-action", callback),
    offAction: (callback) => electron.ipcRenderer.off("codex-window-action", callback),
  },
  // 环境变量 API
  env: {
    NODE_ENV: process.env.NODE_ENV,
    DEV_MODE: process.env.DEV_MODE,
    platform: process.platform,
  },
  // 存档 API（本地文件 + Steam Cloud）
  save: {
    loadAll: () => electron.ipcRenderer.invoke("load-all-saves"),
    resolveConflict: (source) => electron.ipcRenderer.invoke("resolve-save-conflict", source),
    write: (key, value) => electron.ipcRenderer.invoke("save-data", key, value),
    delete: (key) => electron.ipcRenderer.invoke("delete-data", key),
    loadHistory: () => electron.ipcRenderer.invoke("load-play-history"),
    appendHistoryRecord: (recordJson) => electron.ipcRenderer.invoke("append-play-history-record", recordJson),
  },
  // Steam 用户信息
  steam: {
    getUserId: () => electron.ipcRenderer.invoke("steam-get-user-id"),
    getCurrentGameLanguage: () => electron.ipcRenderer.invoke("steam-get-current-game-language"),
    openStorePage: () => electron.ipcRenderer.invoke("steam-open-store-page"),
    isRunningOnSteamDeck: () => electron.ipcRenderer.invoke("steam-is-running-on-steam-deck"),
    setRichPresence: (status) => electron.ipcRenderer.invoke("steam-set-rich-presence", status),
  },
  // 反馈提交
  feedback: {
    submit: (data) => electron.ipcRenderer.invoke("submit-feedback", data),
  },
  // 玩家物品上报
  playerItems: {
    submit: (data) => electron.ipcRenderer.invoke("submit-player-items", data),
  },
  // 物品出场/选取率上报
  itemPickRate: {
    submit: (data) => electron.ipcRenderer.invoke("submit-item-pick-rate", data),
  },
  // 错误上报
  errorReport: {
    submit: (data) => electron.ipcRenderer.invoke("submit-error-report", data),
  },
  // 成就 API
  achievement: {
    activate: (key) => electron.ipcRenderer.invoke("steam-achievement-activate", key),
    isActivated: (key) => electron.ipcRenderer.invoke("steam-achievement-is-activated", key),
    clear: (key) => electron.ipcRenderer.invoke("steam-achievement-clear", key),
  },
  // 资源路径 API
  resources: {
    // 获取资源的绝对路径（用于打包后访问 extraResources）
    getPath: (relativePath) => {
      const isDev = process.env.NODE_ENV === "development";
      if (isDev) {
        return `/src/assets/${relativePath}`;
      } else {
        return `file://${process.resourcesPath}/${relativePath}`;
      }
    },
    isDev: process.env.NODE_ENV === "development",
  },
  // 创意工坊内容只通过主进程校验后的只读快照进入游戏。
  workshop: {
    loadContent: () => electron.ipcRenderer.invoke("workshop-load-content"),
    openContentFolder: () => electron.ipcRenderer.invoke("workshop-open-content-folder"),
    openSteamPage: () => electron.ipcRenderer.invoke("workshop-open-steam-page"),
    openPackFolder: (sourceKey) => electron.ipcRenderer.invoke("workshop-open-pack-folder", sourceKey),
    setEnabled: (sourceKey, enabled) => electron.ipcRenderer.invoke("workshop-set-enabled", sourceKey, enabled),
    setPriority: (priorityIds) => electron.ipcRenderer.invoke("workshop-set-priority", priorityIds),
  },
};
const workshopToolApi = {
  loadContent: () => electron.ipcRenderer.invoke("workshop-tool-load-content"),
  listProjects: () => electron.ipcRenderer.invoke("workshop-tool-list-projects"),
  refreshProjects: () => electron.ipcRenderer.invoke("workshop-tool-refresh-projects"),
  openContentFolder: () => electron.ipcRenderer.invoke("workshop-tool-open-content-folder"),
  openItemDirectory: (packId) => electron.ipcRenderer.invoke("workshop-tool-open-item-directory", packId),
  createPack: (input) => electron.ipcRenderer.invoke("workshop-tool-create-pack", input),
  loadProject: (packId) => electron.ipcRenderer.invoke("workshop-tool-load-project", packId),
  saveProject: (input) => electron.ipcRenderer.invoke("workshop-tool-save-project", input),
  deleteItem: (input) => electron.ipcRenderer.invoke("workshop-tool-delete-item", input),
  deleteCharacterEntry: (input) => electron.ipcRenderer.invoke("workshop-tool-delete-character-entry", input),
  addTestItem: (packId) => electron.ipcRenderer.invoke("workshop-tool-add-test-item", packId),
  addTestSkin: (packId) => electron.ipcRenderer.invoke("workshop-tool-add-test-skin", packId),
  addTestCharacter: (packId) => electron.ipcRenderer.invoke("workshop-tool-add-test-character", packId),
  addTestChallenge: (packId) => electron.ipcRenderer.invoke("workshop-tool-add-test-challenge", packId),
  deleteProject: (packId) => electron.ipcRenderer.invoke("workshop-tool-delete-project", packId),
  setVisibility: (packId, visibility) => electron.ipcRenderer.invoke("workshop-tool-set-visibility", packId, visibility),
  importMusic: (packId) => electron.ipcRenderer.invoke("workshop-tool-import-music", packId),
  importMusicFolder: (packId) => electron.ipcRenderer.invoke("workshop-tool-import-music-folder", packId),
  importPreview: (packId) => electron.ipcRenderer.invoke("workshop-tool-import-preview", packId),
  clearPreview: (packId) => electron.ipcRenderer.invoke("workshop-tool-clear-preview", packId),
  importMonsterImage: (packId, monsterId) => electron.ipcRenderer.invoke("workshop-tool-import-monster-image", packId, monsterId),
  clearMonsterImage: (packId, relativePath) => electron.ipcRenderer.invoke("workshop-tool-clear-monster-image", packId, relativePath),
  importMonsterActionAsset: (packId, monsterId, assetKind) => electron.ipcRenderer.invoke("workshop-tool-import-monster-action-asset", packId, monsterId, assetKind),
  importMonsterActionSound: (packId, monsterId, assetKind) => electron.ipcRenderer.invoke("workshop-tool-import-monster-action-sound", packId, monsterId, assetKind),
  importEventAsset: (packId, eventId, assetKind) => electron.ipcRenderer.invoke("workshop-tool-import-event-asset", packId, eventId, assetKind),
  clearEventAsset: (packId, relativePath) => electron.ipcRenderer.invoke("workshop-tool-clear-event-asset", packId, relativePath),
  openPublishedItem: (publishedFileId) => electron.ipcRenderer.invoke("workshop-tool-open-published-item", publishedFileId),
  publish: (input) => electron.ipcRenderer.invoke("workshop-tool-publish", input),
  readLocaleFile: (packId, locale) => electron.ipcRenderer.invoke("workshop-tool-read-locale-file", packId, locale),
  createLocaleFile: (packId, locale) => electron.ipcRenderer.invoke("workshop-tool-create-locale-file", packId, locale),
  saveLocaleFile: (packId, locale, content) => electron.ipcRenderer.invoke("workshop-tool-save-locale-file", packId, locale, content),
  addCustomLocale: (packId, locale) => electron.ipcRenderer.invoke("workshop-tool-add-custom-locale", packId, locale),
  listDebugBackpackRecords: (packId) => electron.ipcRenderer.invoke("workshop-tool-list-debug-backpack-records", packId),
  saveDebugBackpackRecord: (packId, code) => electron.ipcRenderer.invoke("workshop-tool-save-debug-backpack-record", packId, code),
  deleteDebugBackpackRecord: (packId, recordId) => electron.ipcRenderer.invoke("workshop-tool-delete-debug-backpack-record", packId, recordId),
};
if (process.contextIsolated) {
  try {
    electron.contextBridge.exposeInMainWorld("electron", preload.electronAPI);
    electron.contextBridge.exposeInMainWorld("api", api);
    electron.contextBridge.exposeInMainWorld("workshopTool", workshopToolApi);
    electron.contextBridge.exposeInMainWorld("bdTranslation", {
      registerProvider: translationBridge.registerProvider,
      unregisterProvider: translationBridge.unregisterProvider,
      listProviders: translationBridge.listProviders,
    });
  } catch (error) {
    console.error(error);
  }
} else {
  window.electron = preload.electronAPI;
  window.api = api;
  window.workshopTool = workshopToolApi;
  window.bdTranslation = {
    registerProvider: translationBridge.registerProvider,
    unregisterProvider: translationBridge.unregisterProvider,
    listProviders: translationBridge.listProviders,
  };
}
exports.api = api;
exports.workshopToolApi = workshopToolApi;
