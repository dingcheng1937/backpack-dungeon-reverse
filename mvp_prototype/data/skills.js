/* ============================================================
 * mvp_prototype/data/skills.js —— 4 个正交核心主动技能（纯数据）
 *
 * 定位分工：
 *   Q 破甲重击 —— 核心控场与碎盾打断技（伤害随手槽武器+邻接成长）
 *   W 防反架势 —— 格挡减伤、免疫读条被打断、受击反震挂破防
 *   E 超载聚焦 —— 6s 高额爆发提速，代价为每次武器攻击多耗 1 耐久
 *   R 弱点处决 —— 状态联动斩杀技（需破防/眩晕/破绽），伤害随武器成长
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
      name: "破甲重击",
      icon: "💥",
      color: "#f97316",
      cooldown: 7.0,
      energyCost: 1.2,
      maxUses: null,
      targetType: "enemy",
      timing: { windup: 0.65, active: 0.24, recovery: 0.55 },
      effects: {
        damage: 12,
        damageScaleFromHand: 0.7,
        armorPen: 6,
        stripShield: true,
        interrupt: true,
        status: { id: "vulnerable", duration: 4.5 },
        animStyle: "heavy",
      },
      desc: "抬手 0.65s：造成 12 + 当前持械伤害×0.7、碎盾、硬打断敌方蓄力并挂 4.5s 破防。",
    },
    {
      id: "guard_brace",
      hotkey: "W",
      name: "防反架势",
      icon: "🛡",
      color: "#38bdf8",
      cooldown: 8.0,
      energyCost: 1.0,
      maxUses: null,
      targetType: "self",
      timing: { windup: 0.35, active: 0.20, recovery: 0.40 },
      effects: {
        shield: 24,
        status: { id: "guard_dr", duration: 3.0 },
        extraStatus: { id: "thorns_counter", duration: 3.0 },
      },
      desc: "极快抬手 0.35s：+24 盾、3s 格挡减伤(-38% 且免疫读条被打断) 与受击反震破防。",
    },
    {
      id: "overdrive_focus",
      hotkey: "E",
      name: "超载聚焦",
      icon: "⚡",
      color: "#c084fc",
      cooldown: 10.0,
      energyCost: 1.6,
      maxUses: 3,
      targetType: "self",
      timing: { windup: 0.45, active: 0.18, recovery: 0.35 },
      effects: {
        status: { id: "overdrive", duration: 6.0 },
      },
      costMeta: {
        note: "代价：6s 内每次武器攻击额外消耗 1 点耐久（每场限 3 次）",
      },
      desc: "抬手 0.45s：6s 内伤害 +35%、抬手 -25%；代价：期间武器攻击额外多耗 1 耐久。",
    },
    {
      id: "execute_surge",
      hotkey: "R",
      name: "弱点处决",
      icon: "🎯",
      color: "#f43f5e",
      cooldown: 9.0,
      energyCost: 1.4,
      maxUses: 2,
      targetType: "enemy",
      requiresCondition: {
        targetStatusIn: ["vulnerable", "stun", "exposed"],
        failReason: "目标未处于【破防 / 眩晕 / 破绽】状态",
      },
      timing: { windup: 0.55, active: 0.26, recovery: 0.50 },
      effects: {
        damage: 22,
        damageScaleFromHand: 1.0,
        armorPen: 99,
        refundEnergyOnCast: 0.6,
        animStyle: "slash",
      },
      desc: "条件技（每场 2 次）：仅可对【破防/眩晕/破绽】目标发动，22 + 当前持械伤害×1.0 无视护甲斩杀并回 0.6 能量。",
    },
  ];

  const SKILLS_BY_ID = {};
  for (const s of SKILLS) SKILLS_BY_ID[s.id] = s;

  return { SKILLS, SKILLS_BY_ID };
});
