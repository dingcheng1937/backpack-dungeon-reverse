import {
  b as defineComponent,
  v as useSettingStore,
  y as watch,
  o as onMounted,
  l as t,
  E as onUnmounted,
  g as openBlock,
  h as createElementBlock,
  s as createVNode,
  r as ref,
  oU as initFileSaveStorage,
  oV as createApp,
  oW as pinia,
  oX as i18nPlugin,
  oY as vContainerResize,
  oZ as setLocale,
} from "./containerResize-D1RrDUGu.js";
import { ay as CollectionView } from "./CollectionView-Bf152z-f.js";
const _hoisted_1 = {
  "data-id": "codex-window",
  class: "h-screen w-screen overflow-hidden bg-slate-950",
};
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "CodexWindowApp",
  setup(__props) {
    const settingStore = useSettingStore();
    const characterId = ref();
    const ownedItemIds = ref([]);
    const bannedItemIds = ref([]);
    const highlightedShopItemIds = ref([]);
    const highlightableShopItemIds = ref([]);
    const luckyShopUnlocked = ref(false);
    const luckyShopSelectedItemId = ref(null);
    const luckyShopCandidateItemIds = ref([]);
    function applySnapshot(snapshot) {
      if (!snapshot) return;
      characterId.value = snapshot.characterId;
      ownedItemIds.value = Array.isArray(snapshot.ownedItemIds) ? snapshot.ownedItemIds : [];
      bannedItemIds.value = Array.isArray(snapshot.bannedItemIds) ? snapshot.bannedItemIds : [];
      highlightedShopItemIds.value = Array.isArray(snapshot.highlightedShopItemIds) ? snapshot.highlightedShopItemIds : [];
      highlightableShopItemIds.value = Array.isArray(snapshot.highlightableShopItemIds) ? snapshot.highlightableShopItemIds : [];
      luckyShopUnlocked.value = !!snapshot.luckyShopUnlocked;
      luckyShopSelectedItemId.value = snapshot.luckyShopSelectedItemId ?? null;
      luckyShopCandidateItemIds.value = Array.isArray(snapshot.luckyShopCandidateItemIds) ? snapshot.luckyShopCandidateItemIds : [];
    }
    function handleUpdate(_event, snapshot) {
      applySnapshot(snapshot);
    }
    function handleToggleHighlight(itemId) {
      window.api?.codexWindow?.sendAction?.({ type: "toggle-highlight", itemId });
    }
    function handleToggleLucky(itemId) {
      window.api?.codexWindow?.sendAction?.({ type: "toggle-lucky", itemId });
    }
    watch(
      () => settingStore.language,
      () => {
        document.title = t("ui.collection.title");
      },
    );
    onMounted(() => {
      document.title = t("ui.collection.title");
      window.api?.codexWindow?.onUpdate?.(handleUpdate);
    });
    onUnmounted(() => {
      window.api?.codexWindow?.offUpdate?.(handleUpdate);
    });
    return (_ctx, _cache) => {
      return (
        openBlock(),
        createElementBlock("div", _hoisted_1, [
          createVNode(
            CollectionView,
            {
              embedded: "",
              "items-only": "",
              "character-id": characterId.value,
              "owned-item-ids": ownedItemIds.value,
              "banned-item-ids": bannedItemIds.value,
              "show-shop-highlight": "",
              "highlighted-shop-item-ids": highlightedShopItemIds.value,
              "highlightable-shop-item-ids": highlightableShopItemIds.value,
              "show-lucky-shop": luckyShopUnlocked.value,
              "lucky-shop-unlocked": luckyShopUnlocked.value,
              "lucky-shop-selected-item-id": luckyShopSelectedItemId.value,
              "lucky-shop-candidate-item-ids": luckyShopCandidateItemIds.value,
              onToggleHighlightItem: handleToggleHighlight,
              onToggleLuckyItem: handleToggleLucky,
            },
            null,
            8,
            [
              "character-id",
              "owned-item-ids",
              "banned-item-ids",
              "highlighted-shop-item-ids",
              "highlightable-shop-item-ids",
              "show-lucky-shop",
              "lucky-shop-unlocked",
              "lucky-shop-selected-item-id",
              "lucky-shop-candidate-item-ids",
            ],
          ),
        ])
      );
    };
  },
});
const FONT_FAMILY_BY_MODE = {
  pixel: "fusion-pixel-12px, OPPOSans, Avenir, Helvetica, Arial, sans-serif",
  serif: "sans-serif",
  sansSerif: "serif",
  system: "system-ui",
};
function applyFontFamilyMode(mode) {
  document.documentElement.dataset.fontFamilyMode = mode;
  document.documentElement.style.setProperty("--app-font-family", FONT_FAMILY_BY_MODE[mode]);
}
async function bootstrap() {
  await initFileSaveStorage();
  const app = createApp(_sfc_main);
  app.use(pinia);
  app.use(i18nPlugin);
  app.directive("container-resize", vContainerResize);
  const settingStore = useSettingStore();
  watch(
    () => settingStore.fontFamilyMode,
    (mode) => applyFontFamilyMode(mode),
    { immediate: true },
  );
  setLocale(settingStore.language);
  document.title = t("ui.collection.title");
  watch(
    () => settingStore.language,
    (lang) => {
      setLocale(lang);
      document.title = t("ui.collection.title");
    },
  );
  app.mount("#app");
}
bootstrap();
