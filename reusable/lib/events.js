/* ============================================================
 * events.js —— 事件总线（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   让"产生事件的人"和"消费事件的人"互不认识。战斗内核只管发
 *   damage/trigger 事件，UI、日志、音效各自订阅，互不影响。
 *   这是把大文件拆小、加功能不改老代码的关键胶水。
 *
 * 来源：背包地牢统一战斗调用链 BattleResolver → BattleEvent → UI/VFX/Log
 *       （逆向总览文档 00 中的事件流；本项目 battle.js 的 EventBus 提炼）
 * 提炼改动：加了通配符 "*" 订阅、订阅取消、事件日志与最大条数限制。
 *
 * 用法：
 *   const bus = new EventBus();
 *   const off = bus.on("trigger", e => ...);
 *   bus.on("*", e => console.log(e.type));       // 监听全部
 *   bus.emit("trigger", {uid:"s1"});
 *   off();                                        // 取消订阅
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.EventKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class EventBus {
    constructor(opts) {
      this.listeners = new Map(); // type -> Set<fn>
      this.log = [];
      this.maxLog = opts?.maxLog ?? 500;
      this.record = opts?.record !== false;
    }
    on(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
      return () => this.off(type, fn);
    }
    once(type, fn) {
      const off = this.on(type, (e) => { off(); fn(e); });
      return off;
    }
    off(type, fn) { this.listeners.get(type)?.delete(fn); }
    emit(type, payload) {
      const event = { type, payload, t: Date.now(), seq: ++this._seq };
      if (this.record) { this.log.push(event); if (this.log.length > this.maxLog) this.log.shift(); }
      // 具体类型订阅
      for (const fn of [...(this.listeners.get(type) || [])]) fn(event);
      // 通配符订阅
      for (const fn of [...(this.listeners.get("*") || [])]) fn(event);
      return event;
    }
    clear() { this.listeners.clear(); this.log = []; }
  }
  EventBus.prototype._seq = 0;

  // 状态机：任何"有明确阶段"的流程都能用（战斗/关卡/交易/任务）
  class StateMachine {
    constructor(initial, transitions) {
      this.state = initial;
      this.transitions = transitions; // { idle:{start:"running"}, running:{end:"done"} }
      this.history = [initial];
    }
    can(event) { return !!this.transitions[this.state]?.[event]; }
    send(event) {
      const next = this.transitions[this.state]?.[event];
      if (!next) return { ok: false, reason: `状态 ${this.state} 不接受事件 ${event}` };
      const prev = this.state;
      this.state = next;
      this.history.push(next);
      return { ok: true, from: prev, to: next };
    }
  }

  return { EventBus, StateMachine };
});
