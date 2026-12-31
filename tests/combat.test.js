import test from "node:test";
import assert from "node:assert/strict";
import { createFighter, startAction, releaseBlock, updateFighter, resolveHit, faceOpponents } from "../src/systems/combat.js";

test("creates fighters with validated arena bounds and health", () => {
  const fighter = createFighter({ id: "p1", x: 120 });
  assert.equal(fighter.health, 100);
  assert.equal(fighter.action, "idle");
  assert.throws(() => createFighter({ id: "bad", x: 0, bounds: { minX: 10, maxX: 5 } }), RangeError);
});

test("faces opponents toward each other", () => {
  const first = createFighter({ id: "p1", x: 100 });
  const second = createFighter({ id: "p2", x: 300 });
  faceOpponents(first, second);
  assert.equal(first.facing, 1);
  assert.equal(second.facing, -1);
});

test("Punch resolves once during its active window and applies damage", () => {
  const attacker = createFighter({ id: "p1", x: 100 });
  const defender = createFighter({ id: "p2", x: 150, facing: -1 });
  assert.equal(startAction(attacker, "Punch"), true);
  updateFighter(attacker, 0.08);
  assert.deepEqual(resolveHit(attacker, defender), { hit: true, damage: 6, blocked: false });
  assert.equal(defender.health, 94);
  assert.equal(defender.vx, 95);
  assert.equal(resolveHit(attacker, defender).hit, false);
});

test("Block reduces incoming damage and can be released", () => {
  const attacker = createFighter({ id: "p1", x: 100 });
  const defender = createFighter({ id: "p2", x: 150, facing: -1 });
  assert.equal(startAction(defender, "Block"), true);
  startAction(attacker, "Kick");
  updateFighter(attacker, 0.12);
  const result = resolveHit(attacker, defender);
  assert.deepEqual(result, { hit: true, damage: 1, blocked: true });
  assert.equal(defender.health, 99);
  assert.equal(defender.vx, 0);
  assert.equal(releaseBlock(defender), true);
  assert.equal(defender.blocking, false);
});

test("out-of-range attacks miss and unknown moves are rejected", () => {
  const attacker = createFighter({ id: "p1", x: 100 });
  const defender = createFighter({ id: "p2", x: 400 });
  assert.equal(startAction(attacker, "Special Attacks"), true);
  updateFighter(attacker, 0.2);
  assert.equal(resolveHit(attacker, defender).hit, false);
  assert.equal(startAction(defender, "Flying Uppercut"), false);
});

test("defeated fighters cannot start actions and health never goes negative", () => {
  const attacker = createFighter({ id: "p1", x: 100 });
  const defender = createFighter({ id: "p2", x: 120 });
  defender.health = 4;
  startAction(attacker, "Punch");
  updateFighter(attacker, 0.08);
  resolveHit(attacker, defender);
  assert.equal(defender.health, 0);
  assert.equal(defender.defeated, true);
  assert.equal(startAction(defender, "Kick"), false);
});

test("movement is clamped to the arena and negative dt is rejected", () => {
  const fighter = createFighter({ id: "p1", x: 910, bounds: { minX: 40, maxX: 920 } });
  fighter.vx = 200;
  updateFighter(fighter, 1);
  assert.equal(fighter.x, 920);
  assert.throws(() => updateFighter(fighter, -0.1), RangeError);
});

test("unblocked hits cause brief hitstun and knockback that decelerates", () => {
  const attacker = createFighter({ id: "p1", x: 100 });
  const defender = createFighter({ id: "p2", x: 150, facing: -1 });
  startAction(attacker, "Kick");
  updateFighter(attacker, 0.12);
  assert.equal(resolveHit(attacker, defender).hit, true);
  assert.equal(defender.hitstun, 0.18);
  assert.equal(startAction(defender, "Punch"), false);
  const startX = defender.x;
  updateFighter(defender, 0.08);
  assert.ok(defender.x > startX);
  assert.ok(defender.hitstun > 0);
  assert.ok(defender.vx < 145);
  updateFighter(defender, 0.12);
  assert.equal(defender.hitstun, 0);
  assert.equal(defender.vx, 0);
  assert.equal(startAction(defender, "Punch"), true);
});
