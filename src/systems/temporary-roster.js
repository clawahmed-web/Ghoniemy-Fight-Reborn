import { createCharacterDefinition } from "./character-definition.js";

const BASE_ATTACKS = Object.freeze({
  Punch: Object.freeze({ duration: 0.24, activeStart: 0.07, activeEnd: 0.15, range: 74, damage: 6, knockback: 95, cooldown: 0.28, hitbox: Object.freeze({ width: 74, height: 48 }) }),
  Kick: Object.freeze({ duration: 0.34, activeStart: 0.11, activeEnd: 0.22, range: 92, damage: 9, knockback: 145, cooldown: 0.4, hitbox: Object.freeze({ width: 92, height: 64 }) }),
  "Special Attacks": Object.freeze({ duration: 0.5, activeStart: 0.16, activeEnd: 0.3, range: 132, damage: 14, knockback: 205, cooldown: 0.85, hitbox: Object.freeze({ width: 132, height: 90 }) })
});

const ATTACK_PROFILES = {
  ember: { damage: 1, duration: 1, range: 1, cooldown: 1 },
  volt: { damage: 0.88, duration: 0.84, range: 0.92, cooldown: 0.88 },
  onyx: { damage: 1.22, duration: 1.16, range: 1.12, cooldown: 1.2 },
  nadeen: { damage: 1.08, duration: 0.96, range: 1.05, cooldown: 1.02 },
  yasmin: { damage: 1, duration: 1, range: 1, cooldown: 1 }
};

function attacksFor(id) {
  const profile = ATTACK_PROFILES[id];
  return Object.fromEntries(Object.entries(BASE_ATTACKS).map(([name, attack]) => [name, {
    ...attack,
    damage: Math.max(1, Math.round(attack.damage * profile.damage)),
    duration: Number((attack.duration * profile.duration).toFixed(3)),
    activeStart: Number((attack.activeStart * profile.duration).toFixed(3)),
    activeEnd: Number((attack.activeEnd * profile.duration).toFixed(3)),
    range: Math.round(attack.range * profile.range),
    cooldown: Number((attack.cooldown * profile.cooldown).toFixed(3)),
    hitbox: { width: Math.round(attack.hitbox.width * profile.range), height: attack.hitbox.height }
  }]));
}

const DEFINITIONS = [
  { id: "ghoniemy", name: "GHONIEMY", subtitle: "Armored pistol fighter", primary: "#3f7d65", secondary: "#c2e4b5", accent: "#244b3d", hair: "#302820", stats: { speed: 245, maxHealth: 120, armorMultiplier: 0.85 }, rules: { lowHealthRoundWinThreshold: 25 }, attacks: { Punch: { duration: 0.25, activeStart: 0.07, activeEnd: 0.16, range: 74, damage: 11, knockback: 105, cooldown: 0.3, hitbox: { width: 74, height: 48 } }, Kick: { duration: 0.36, activeStart: 0.11, activeEnd: 0.23, range: 96, damage: 16, knockback: 155, cooldown: 0.43, hitbox: { width: 96, height: 64 } }, "Special Attacks": { duration: 0.62, activeStart: 0.16, activeEnd: 0.42, range: 300, damage: 8, hitCount: 3, knockback: 45, cooldown: 1.1, hitbox: { width: 300, height: 110 } } } },
  { id: "nadeen", name: "NADEEN", subtitle: "Energy-wave fighter", primary: "#d88c58", secondary: "#ffe0b8", accent: "#6d3e2b", hair: "#38251f", stats: { speed: 252, maxHealth: 105 } },
  { id: "yasmin", name: "YASMIN", subtitle: "Technical striker", primary: "#303040", secondary: "#f0d0b0", accent: "#171720", hair: "#201820", stats: { speed: 250, maxHealth: 100 } },
  { id: "ember", name: "EMBER", subtitle: "Balanced striker", primary: "#e86b4b", secondary: "#ffc078", accent: "#7c2d2a", hair: "#39251f", stats: { speed: 250, maxHealth: 100 } },
  { id: "volt", name: "VOLT", subtitle: "Quick movement", primary: "#4ca7df", secondary: "#b7e7ff", accent: "#214c83", hair: "#182332", stats: { speed: 285, maxHealth: 92 } },
  { id: "onyx", name: "ONYX", subtitle: "Heavy fighter", primary: "#8c78c9", secondary: "#e1d2ff", accent: "#40345f", hair: "#242033", stats: { speed: 215, maxHealth: 112 } }
];

export const TEMPORARY_ROSTER = Object.freeze(DEFINITIONS.map(item => {
  const definition = createCharacterDefinition({
    id: item.id, name: item.name, subtitle: item.subtitle,
    stats: { moveSpeed: item.stats.speed, maxHealth: item.stats.maxHealth, armorMultiplier: item.stats.armorMultiplier ?? 1 },
    rules: item.rules ?? {}, attacks: item.attacks ?? attacksFor(item.id), animations: {}, art: {}
  });
  return Object.freeze({
    ...item, speed: definition.stats.moveSpeed, maxHealth: definition.stats.maxHealth,
    attacks: definition.attacks, definition
  });
}));

export function getTemporaryFighter(id) {
  return TEMPORARY_ROSTER.find(fighter => fighter.id === id) ?? TEMPORARY_ROSTER[0];
}
