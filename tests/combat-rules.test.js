import test from "node:test";
import assert from "node:assert/strict";
import { getChainMultiplier, calculateOutgoingDamage, calculateDamageReceived } from "../src/systems/combat-rules.js";

test("chain multiplier compounds by 14 percent and caps at 1.8", () => {
  assert.equal(getChainMultiplier(1), 1);
  assert.equal(getChainMultiplier(2), 1.14);
  assert.ok(Math.abs(getChainMultiplier(3) - 1.2996) < 1e-12);
  assert.equal(getChainMultiplier(6), 1.8);
  assert.equal(getChainMultiplier(20), 1.8);
  assert.throws(() => getChainMultiplier(0), RangeError);
});

test("combo and counter-hit stack multiplicatively", () => {
  const result = calculateOutgoingDamage(10, { isCombo: true, isCounterHit: true });
  assert.equal(result.outgoingDamage, 21.6);
  assert.equal(result.comboMultiplier, 1.6);
  assert.equal(result.counterMultiplier, 1.35);
});

test("chain, combo and counter-hit combine before defender armor", () => {
  const ghoniemy = calculateDamageReceived(10, {
    chainHitCount: 6, isCombo: true, isCounterHit: true, armorMultiplier: 0.85
  });
  assert.ok(Math.abs(ghoniemy.finalDamage - 33.048) < 1e-10);
  const yasmin = calculateDamageReceived(10, {
    chainHitCount: 6, isCombo: true, isCounterHit: true, armorMultiplier: 1.15
  });
  assert.ok(Math.abs(yasmin.finalDamage - 44.712) < 1e-10);
});

test("default armor is neutral and invalid damage is rejected", () => {
  assert.equal(calculateDamageReceived(8).finalDamage, 8);
  assert.throws(() => calculateOutgoingDamage(-1), RangeError);
  assert.throws(() => calculateDamageReceived(8, { armorMultiplier: -0.1 }), RangeError);
});
