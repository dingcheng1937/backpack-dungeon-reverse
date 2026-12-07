/* ============================================================
 * mvp_prototype/data/skills.js —— 主动技能配置表（纯数据）
 *
 * 所有技能的冷却、能量消耗、目标类型、效果与代价均由数据驱动，
 * 战斗循环只做通用解析，方便后续加入理智代价或规则破局技能。
 * ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MvpData = root.MvpData || {};
  root.MvpData.SKILLS = api.SKILLS;
  root.MvpData.SKILLS_BY_ID = api.SKILLS_BY_ID;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const SKILLS = [
    {
      id: "break_strike",
      hotkey: "Q",
      name: "破甲强击",
      icon: "💥",
      color: "#f97316",
      cooldown: 7.0,
      energyCost: 1,
      targetType: "enemy",
      effects: {
        damage: 18,
        armorPen: 6,
        stripShield: true,
        interrupt: true,
        status: { id: "vulnerable", duration: 4.0 },
      },
      // 预留代价结构，交由 RuleHooks.onAfterActionCost 扩展
      costMeta: {},
      desc: "对锁定目标造成 18 伤害、击碎护盾、施加 4s 破防并打断蓄力。",
    },
    {
      id: "guard_brace",
      hotkey: "W",
      name: "应急格挡",
      icon: "🛡",
      color: "#38bdf8",
      cooldown: 8.0,
      energyCost: 1,
      targetType: "self",
      effects: {
        shield: 22,
        status: { id: "guard_dr", duration: 2.5 },
      },
      costMeta: {},
      desc: "立即获得 22 护盾与 2.5s 格挡减伤（-35% 所受伤害），用于抗重击。",
    },
    {
      id: "overdrive_focus",
      hotkey: "E",
      name: "超载聚焦",
      icon: "⚡",
      color: "#c084fc",
      cooldown: 10.0,
      energyCost: 1,
      targetType: "self",
      effects: {
        status: { id: "overdrive", duration: 5.0 },
      },
      costMeta: {
        note: "持续期间每次武器攻击额外消耗 +1 耐久",
      },
      desc: "5s 内攻速 +25%、伤害 +35%；代价：期间每次攻击额外耗 1 点耐久。",
    },
  ];

  const SKILLS_BY_ID = {};
  for (const s of SKILLS) SKILLS_BY_ID[s.id] = s;

  return { SKILLS, SKILLS_BY_ID };
});
