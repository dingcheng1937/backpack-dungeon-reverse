/* ============================================================
 * track_runner.js —— 连续闭合轨道运动器（通用，零游戏耦合）
 *
 * 解决什么问题：
 *   把实体沿离散闭合边序列 [{x,y,side,...}] 连续推进：
 *   1) 一维浮点进度 progress ∈ [0, track.length)
 *   2) 五源速度叠加（限时加速原地压缩 + 脚下边加成 + 圈递增 + 外部 + 状态乘区）
 *   3) 最短单圈时间反推速度上限（防止小轨道无限加速）
 *   4) 单帧跨多边/跨圈不漏触发 + 拐角检测（edge.side !== prevEdge.side）
 *   5) 亚帧插值精确计算单圈用时
 *
 * 来源：背包地牢 reverse_fmt/index-BMaoztIh.js:66102 BallManager、
 *       :73869 拐角判定
 * 提炼改动：移除 bagGrid/relic 业务耦合，脚下速度加成改为回调注入
 *           edgeSpeedBonus(edge)，适用于巡逻/轨道塔防/弹珠自动战斗。
 *
 * 用法：
 *   const runner = new TrackRunnerKit.TrackRunner({ track, baseSpeed: 4, minLoopTime: 0.5 });
 *   const step = runner.update(0.016, now); // { triggeredEdges, turnedCorners, loopCompleted, ... }
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.TrackRunnerKit = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  class TrackRunner {
    constructor(opts) {
      const o = opts || {};
      this.track = o.track || [];
      this.baseSpeed = o.baseSpeed ?? 2;               // 边/秒
      this.minLoopTime = o.minLoopTime ?? 0.25;        // 最短单圈秒数
      this.minSpeedMultiplier = o.minSpeedMultiplier ?? 0.1;
      this.edgeSpeedBonus = o.edgeSpeedBonus || null;  // (edge) => number
      this.speedBoosts = [];                           // [{key, endTime, multiplier}]
      this.loopSpeedBonuses = new Map();               // key -> number
      this._externalSpeedMult = 0;                     // 加算外部倍率（与游戏一致）
      this._statusSpeedMult = 1;                       // 乘算状态倍率（如冰冻/急速）
      this.reset();
    }

    reset() {
      this.progress = 0;
      this._needsInitialTrigger = true;
      this._distanceSinceLoop = 0;
      this._loopStartTime = 0;
      this._lastLoopTime = 0;
      this._loopCompleted = false;
      this._currentSpeed = this.baseSpeed;
      this.speedBoosts.length = 0;
      this.loopSpeedBonuses.clear();
      return this;
    }

    setTrack(track, startEdgeIndex) {
      this.track = track || [];
      if (typeof startEdgeIndex === "number" && this.track.length > 0) {
        this.progress = ((startEdgeIndex % this.track.length) + this.track.length) % this.track.length;
      } else if (this.track.length > 0) {
        this.progress = this.progress % this.track.length;
      } else {
        this.progress = 0;
      }
      return this;
    }

    setStartProgress(progress) {
      const len = this.track.length;
      this.progress = len > 0 ? (((progress % len) + len) % len) : 0;
      this._needsInitialTrigger = true;
      this._distanceSinceLoop = 0;
      return this;
    }

    setBaseSpeed(speed) { this.baseSpeed = Math.max(0, speed); return this; }
    setMinLoopTime(seconds) { this.minLoopTime = Math.max(0.01, seconds); return this; }
    setExternalSpeedMult(mult) { this._externalSpeedMult = mult || 0; return this; }
    setStatusSpeedMult(mult) { this._statusSpeedMult = mult ?? 1; return this; }

    addSpeedBoost(key, durationSeconds, multiplier, gameTime) {
      const endTime = (gameTime || 0) + durationSeconds;
      const existing = this.speedBoosts.find((b) => b.key === key);
      if (existing) {
        existing.endTime = Math.max(existing.endTime, endTime);
        existing.multiplier = multiplier;
      } else {
        this.speedBoosts.push({ key, endTime, multiplier });
      }
      return this;
    }

    addLoopSpeedBonus(key, amount, max) {
      const cur = this.loopSpeedBonuses.get(key) || 0;
      const next = max != null ? Math.min(max, cur + amount) : cur + amount;
      this.loopSpeedBonuses.set(key, next);
      return next;
    }

    getTotalLoopSpeedBonus() {
      let sum = 0;
      for (const v of this.loopSpeedBonuses.values()) sum += v;
      return sum;
    }

    getMaxAllowedSpeed() {
      if (!this.track.length || this.minLoopTime <= 0) return Infinity;
      return this.track.length / this.minLoopTime;
    }

    getCurrentSpeed() { return this._currentSpeed; }
    getLastLoopTime() { return this._lastLoopTime; }

    update(deltaTime, gameTime) {
      const triggeredEdges = [];
      const turnedCorners = [];
      this._loopCompleted = false;
      const len = this.track.length;
      if (len === 0 || deltaTime < 0) {
        return { triggeredEdges, turnedCorners, loopCompleted: false, lastLoopTime: this._lastLoopTime, speed: 0, progress: this.progress };
      }

      const now = gameTime ?? 0;
      // 1. 原地压缩过期加速（零 GC 分配）
      let writeIdx = 0;
      let speedMult = 1;
      for (let i = 0; i < this.speedBoosts.length; i++) {
        const b = this.speedBoosts[i];
        if (b.endTime > now) {
          this.speedBoosts[writeIdx++] = b;
          speedMult += b.multiplier;
        }
      }
      this.speedBoosts.length = writeIdx;

      // 2. 脚下边速度加成 + 圈递增 + 外部 + 状态乘区
      const curIdx = Math.floor(this.progress) % len;
      const curEdge = this.track[curIdx];
      if (curEdge && this.edgeSpeedBonus) speedMult += (this.edgeSpeedBonus(curEdge) || 0);
      speedMult += this.getTotalLoopSpeedBonus();
      speedMult += this._externalSpeedMult;
      const rawMult = speedMult * this._statusSpeedMult;
      const effMult = Number.isFinite(rawMult) ? Math.max(this.minSpeedMultiplier, rawMult) : this.minSpeedMultiplier;
      const speed = Math.min(Math.max(0, this.baseSpeed * effMult), this.getMaxAllowedSpeed());
      this._currentSpeed = speed;

      // 3. 推进进度并计算跨圈（支持一帧跨多圈）
      const prevProgress = this.progress;
      const moved = speed * deltaTime;
      let nextProgress = prevProgress + moved;
      const wrapped = nextProgress >= len;
      if (wrapped) nextProgress = nextProgress % len;

      const prevDist = this._distanceSinceLoop;
      this._distanceSinceLoop += moved;
      if (moved > 0 && this._distanceSinceLoop >= len) {
        const frameStart = now - deltaTime;
        let rem = this._distanceSinceLoop;
        let compDist = len - prevDist;
        this._loopCompleted = true;
        while (rem >= len && compDist <= moved + 1e-9) {
          const compTime = frameStart + (compDist / moved) * deltaTime;
          this._lastLoopTime = compTime - this._loopStartTime;
          this._loopStartTime = compTime;
          rem -= len;
          compDist += len;
        }
        this._distanceSinceLoop = Math.max(0, rem);
      }

      this.progress = nextProgress;

      // 4. 收集本帧跨过的所有边索引
      if (this._needsInitialTrigger) {
        this._needsInitialTrigger = false;
        triggeredEdges.push(Math.floor(prevProgress) % len);
      }
      const prevIdx = Math.floor(prevProgress) % len;
      const fullSteps = Math.floor(prevProgress + moved) - Math.floor(prevProgress);
      for (let s = 1; s <= fullSteps; s++) {
        triggeredEdges.push((prevIdx + s) % len);
      }

      // 5. 拐角检测（与前一条边 side 不同）
      for (const edgeIdx of triggeredEdges) {
        const edge = this.track[edgeIdx];
        const prevEdge = this.track[(edgeIdx - 1 + len) % len];
        if (edge && prevEdge && edge.side !== prevEdge.side) {
          turnedCorners.push({ edgeIdx, edge, prevEdge });
        }
      }

      return {
        triggeredEdges,
        turnedCorners,
        loopCompleted: this._loopCompleted,
        lastLoopTime: this._lastLoopTime,
        speed,
        progress: this.progress,
      };
    }

    // 返回当前边索引与边内插值比例 t ∈ [0, 1)；传入 edgeMidpoint 可直接得插值坐标
    getPosition(edgeMidpointFn) {
      const len = this.track.length;
      if (!len) return { edgeIndex: 0, t: 0, edge: null, point: { x: 0, y: 0 } };
      const edgeIndex = Math.floor(this.progress) % len;
      const t = this.progress - Math.floor(this.progress);
      const edge = this.track[edgeIndex];
      const nextEdge = this.track[(edgeIndex + 1) % len];
      let point = null;
      if (edgeMidpointFn) {
        const a = edgeMidpointFn(edge), b = edgeMidpointFn(nextEdge);
        point = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
      return { edgeIndex, t, edge, point };
    }
  }

  return { TrackRunner };
});
