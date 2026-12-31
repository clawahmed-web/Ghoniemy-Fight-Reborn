export const TEMPORARY_ROSTER = Object.freeze([
  Object.freeze({ id: "ember", name: "EMBER", subtitle: "Balanced striker", primary: "#e86b4b", secondary: "#ffc078", accent: "#7c2d2a", speed: 250, maxHealth: 100 }),
  Object.freeze({ id: "volt", name: "VOLT", subtitle: "Quick movement", primary: "#4ca7df", secondary: "#b7e7ff", accent: "#214c83", speed: 285, maxHealth: 92 }),
  Object.freeze({ id: "onyx", name: "ONYX", subtitle: "Heavy fighter", primary: "#8c78c9", secondary: "#e1d2ff", accent: "#40345f", speed: 215, maxHealth: 112 })
]);

export function getTemporaryFighter(id) {
  return TEMPORARY_ROSTER.find(fighter => fighter.id === id) ?? TEMPORARY_ROSTER[0];
}
