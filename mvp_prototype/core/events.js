/* ============================================================
 * mvp_prototype/core/events.js —— 轻量事件总线（零 DOM）
 *
 * 用于解耦无头内核（背包/合成/战斗/单局循环）与表现层（双 Canvas/日志）。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpCore = root.MvpCore || {};
  root.MvpCore.EventBus = api.EventBus;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class EventBus {
    constructor(opts) {
      this.listeners = new Map();
      this.history = [];
      this.maxHistory = (opts && opts.maxHistory) || 300;
      this.seq = 0;
    }

    on(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
      return () => this.off(type, fn);
    }

    off(type, fn) {
      const set = this.listeners.get(type);
      if (set) set.delete(fn);
    }

    emit(type, payload) {
      const evt = {
        seq: ++this.seq,
        type,
        payload: payload || {},
      };
      this.history.push(evt);
      if (this.history.length > this.maxHistory) this.history.shift();
      const exact = this.listeners.get(type);
      if (exact) {
        for (const fn of Array.from(exact)) fn(evt);
      }
      const wild = this.listeners.get("*");
      if (wild) {
        for (const fn of Array.from(wild)) fn(evt);
      }
      return evt;
    }

    clearHistory() {
      this.history.length = 0;
    }
  }

  return { EventBus };
});
