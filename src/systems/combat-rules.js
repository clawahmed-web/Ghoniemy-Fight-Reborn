export const COMBAT_RULES = Object.freeze({
  chainWindowSeconds: 1.2,
  chainStepMultiplier: 1.14,
  chainCapMultiplier: 1.8,
  comboWindowSeconds: 1.4,
  comboMultiplier: 1.6,
  counterHitMultiplier: 1.35,
  defaultArmorMultiplier: 1
});

export function getChainMultiplier(hitCount) {
  if (!Number.isInteger(hitCount) || hitCount < 1) throw new RangeError("hitCount must be a positive integer");
  return Math.min(COMBAT_RULES.chainCapMultiplier, COMBAT_RULES.chainStepMultiplier ** (hitCount - 1));
}

export function calculateOutgoingDamage(baseDamage, {
  chainHitCount = 1,
  isCombo = false,
  isCounterHit = false
} = {}) {
  if (!Number.isFinite(baseDamage) || baseDamage < 0) throw new RangeError("baseDamage must be non-negative");
  const chainMultiplier = getChainMultiplier(chainHitCount);
  const comboMultiplier = isCombo ? COMBAT_RULES.comboMultiplier : 1;
  const counterMultiplier = isCounterHit ? COMBAT_RULES.counterHitMultiplier : 1;
  return {
    baseDamage,
    chainMultiplier,
    comboMultiplier,
    counterMultiplier,
    outgoingDamage: baseDamage * chainMultiplier * comboMultiplier * counterMultiplier
  };
}

export function calculateDamageReceived(baseDamage, options = {}) {
  const armorMultiplier = options.armorMultiplier ?? COMBAT_RULES.defaultArmorMultiplier;
  if (!Number.isFinite(armorMultiplier) || armorMultiplier < 0) throw new RangeError("armorMultiplier must be non-negative");
  const outgoing = calculateOutgoingDamage(baseDamage, options);
  return {
    ...outgoing,
    armorMultiplier,
    finalDamage: outgoing.outgoingDamage * armorMultiplier
  };
}
