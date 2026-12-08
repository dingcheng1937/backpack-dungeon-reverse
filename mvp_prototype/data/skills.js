/* ============================================================
 * mvp_prototype/data/skills.js —— 三阶段主动技能配置表（纯数据）
 *
 * 所有主动技能均支持：
 *   - 拖拽到左手槽或右手槽启动抬手读条（或按快捷键 Q/W/E/R 智能排入空手/输入缓冲）
 *   - 显式三阶段耗时 timing: { windup, active, recovery }
 *   - 明确的冷却、能量、单场次数上限(maxUses)与目标状态条件(requiresCondition)
 *   - 不可用时由核心返回精确中文原因，避免“点了没反应”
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
      energyCost: 1.0,
      maxUses: null, // 不限次数，仅受能量与冷却约束
      targetType: "enemy",
      timing: { windup: 0.65, active: 0.24, recovery: 0.55 },
      effects: {
        damage: 20,
        armorPen: 6,
        stripShield: true,
        interrupt: true,
        status: { id: "vulnerable", duration: 4.5 },
        animStyle: "heavy",
      },
      costMeta: {},
      desc: "抬手 0.65s：造成 20 伤、击碎护盾、硬打断敌方蓄力并施加 4.5s 破防。",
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
      costMeta: {},
      desc: "极快抬手 0.35s：+24 护盾、3s 格挡减伤(-38%)与受击反震破防，专用于硬抗重击。",
    },
    {
      id: "overdrive_focus",
      hotkey: "E",
      name: "超载聚焦",
      icon: "⚡",
      color: "#c084fc",
      cooldown: 10.0,
      energyCost: 1.0,
      maxUses: 3,
      targetType: "self",
      timing: { windup: 0.45, active: 0.18, recovery: 0.35 },
      effects: {
        status: { id: "overdrive", duration: 6.0 },
      },
      costMeta: {
        sanityDelta: -6,
        debtDelta: 1,
        note: "代价：6s 内每次武器攻击多耗 1 耐久，理智 -6，暗账 +1（每场限 3 次）",
      },
      desc: "抬手 0.45s：6s 内伤害 +35%、抬手 -25%；代价：攻击多耗耐久且理智 -6、暗账 +1。",
    },
    {
      id: "execute_surge",
      hotkey: "R",
      name: "弱点处决",
      icon: "🎯",
      color: "#f43f5e",
      cooldown: 9.0,
      energyCost: 1.0,
      maxUses: 2,
      targetType: "enemy",
      requiresCondition: {
        targetStatusIn: ["vulnerable", "stun", "exposed"],
        failReason: "目标未处于【破防 / 眩晕 / 破绽】状态",
      },
      timing: { windup: 0.55, active: 0.26, recovery: 0.50 },
      effects: {
        damage: 38,
        armorPen: 99,
        refundEnergyOnCast: 0.6,
        animStyle: "slash",
      },
      costMeta: {},
      desc: "条件技（每场 2 次）：仅可对【破防/眩晕/破绽】目标发动，38 无视护甲斩杀并回 0.6 能量。",
    },
  ];

  const SKILLS_BY_ID = {};
  for (const s of SKILLS) SKILLS_BY_ID[s.id] = s;

  return { SKILLS, SKILLS_BY_ID };
});
