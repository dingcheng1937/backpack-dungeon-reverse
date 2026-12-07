(function () {
  "use strict";
  function getBattleBuffTargetCacheKey(sourceUid, buffType) {
    return `${sourceUid}|${buffType}`;
  }
  function mergeStaticBattleTriggerStats(baseStats, sideOverride) {
    return {
      critRate: 0,
      critDamage: 100,
      ...baseStats,
      ...(sideOverride || {}),
    };
  }
  function calculateBattleTriggerStats(entries) {
    return entries.map((entry) => ({
      key: entry.key,
      stats: mergeStaticBattleTriggerStats(entry.baseStats, entry.sideOverride),
    }));
  }
  function calculateBattleTopology(items) {
    const cellOwnerByKey = /* @__PURE__ */ new Map();
    const targetUidsByCellKey = /* @__PURE__ */ new Map();
    for (const item of items) {
      for (const cell of item.cells) {
        const cellKey = `${cell.x},${cell.y}`;
        cellOwnerByKey.set(cellKey, item.uid);
        const targetUids = targetUidsByCellKey.get(cellKey);
        if (targetUids) {
          targetUids.push(item.uid);
        } else {
          targetUidsByCellKey.set(cellKey, [item.uid]);
        }
      }
    }
    const resolvedBuffPointsBySourceUid = {};
    const overlappingBuffSourcesByTargetUid = {};
    const buffTargetUidsBySourceKey = {};
    const seenSourceKeysByTargetUid = /* @__PURE__ */ new Map();
    const seenTargetUidsBySourceKey = /* @__PURE__ */ new Map();
    for (const item of items) {
      const resolvedPoints = [];
      for (const buffPoint of item.buffPoints) {
        const cellKey = `${buffPoint.x},${buffPoint.y}`;
        const targetUid = cellOwnerByKey.get(cellKey);
        const resolvedPoint = { ...buffPoint };
        const sourceKey = getBattleBuffTargetCacheKey(item.uid, buffPoint.buffType);
        if (targetUid && targetUid !== item.uid) {
          resolvedPoint.targetUid = targetUid;
          let seenTargetUids = seenTargetUidsBySourceKey.get(sourceKey);
          if (!seenTargetUids) {
            seenTargetUids = /* @__PURE__ */ new Set();
            seenTargetUidsBySourceKey.set(sourceKey, seenTargetUids);
            buffTargetUidsBySourceKey[sourceKey] = [];
          }
          if (!seenTargetUids.has(targetUid)) {
            seenTargetUids.add(targetUid);
            buffTargetUidsBySourceKey[sourceKey].push(targetUid);
          }
        }
        for (const overlappingTargetUid of targetUidsByCellKey.get(cellKey) ?? []) {
          if (overlappingTargetUid === item.uid) continue;
          let seenSourceKeys = seenSourceKeysByTargetUid.get(overlappingTargetUid);
          if (!seenSourceKeys) {
            seenSourceKeys = /* @__PURE__ */ new Set();
            seenSourceKeysByTargetUid.set(overlappingTargetUid, seenSourceKeys);
            overlappingBuffSourcesByTargetUid[overlappingTargetUid] = [];
          }
          if (!seenSourceKeys.has(sourceKey)) {
            seenSourceKeys.add(sourceKey);
            overlappingBuffSourcesByTargetUid[overlappingTargetUid].push({
              sourceUid: item.uid,
              buffType: buffPoint.buffType,
            });
          }
        }
        resolvedPoints.push(resolvedPoint);
      }
      resolvedBuffPointsBySourceUid[item.uid] = resolvedPoints;
    }
    return {
      resolvedBuffPointsBySourceUid,
      overlappingBuffSourcesByTargetUid,
      buffTargetUidsBySourceKey,
    };
  }
  self.onmessage = (event) => {
    const response = {
      requestId: event.data.requestId,
      triggerStatsResults: calculateBattleTriggerStats(event.data.triggerStatsEntries),
      topology: calculateBattleTopology(event.data.topologyItems),
    };
    self.postMessage(response);
  };
})();
