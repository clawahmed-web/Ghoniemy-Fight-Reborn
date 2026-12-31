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

test("uses character-specific attack definitions for damage and timing", () => {
  const attacker = createFighter({ id: "p1", x: 300 });
  const defender = createFighter({ id: "p2", x: 350 });
  attacker.characterDefinition = { attacks: { Punch: { duration: 0.4, activeStart: 0.1, activeEnd: 0.2, range: 80, damage: 11, knockback: 120, cooldown: 0.3 } } };
  attacker.action = "Punch";
  attacker.actionTime = 0.15;
  const result = resolveHit(attacker, defender);
  assert.equal(result.hit, true);
  assert.equal(result.damage, 11);
  assert.equal(defender.health, 89);
});

test("uses character-specific action duration during recovery", () => {
  const fighter = createFighter({ id: "p1", x: 300 });
  fighter.characterDefinition = { attacks: { Kick: { duration: 0.6, cooldown: 0.5 } } };
  fighter.action = "Kick";
  fighter.actionTime = 0.4;
  updateFighter(fighter, 0.1);
  assert.equal(fighter.action, "Kick");
});


test("hitbox geometry respects facing and horizontal boundaries", () => {
  const attacker = createFighter({ id: "p1", x: 100, facing: 1 });
  const defender = createFighter({ id: "p2", x: 220, facing: -1 });
  attacker.characterDefinition = { attacks: { Punch: { duration: 0.3, activeStart: 0.05, activeEnd: 0.2, range: 74, damage: 6, knockback: 95, cooldown: 0.2, hitbox: { width: 74, height: 48 } } } };
  attacker.action = "Punch";
  attacker.actionTime = 0.1;
  assert.equal(resolveHit(attacker, defender).hit, false);
  attacker.facing = -1;
  defender.x = 205;
  defender.facing = -1;
  assert.equal(resolveHit(attacker, defender).hit, false);
});

test("hitbox geometry rejects vertical separation and supports crouching hurtboxes", () => {
  const attacker = createFighter({ id: "p1", x: 100 });
  const defender = createFighter({ id: "p2", x: 150, facing: -1 });
  attacker.characterDefinition = { attacks: { Punch: { duration: 0.3, activeStart: 0.05, activeEnd: 0.2, range: 74, damage: 6, knockback: 95, cooldown: 0.2, hitbox: { width: 74, height: 48 } } } };
  attacker.action = "Punch";
  attacker.actionTime = 0.1;
  defender.y = -130;
  assert.equal(resolveHit(attacker, defender).hit, false);
  defender.y = 0;
  defender.pose = "crouch";
  assert.equal(resolveHit(attacker, defender).hit, true);
});


test("Ghoniemy pistol lands three separate eight-damage shots", () => {
  const attacker = createFighter({ id: "p1", x: 100 });
  const defender = createFighter({ id: "p2", x: 150, facing: -1 });
  attacker.characterDefinition = { attacks: { "Special Attacks": { duration: 0.62, activeStart: 0.16, activeEnd: 0.42, range: 300, damage: 8, hitCount: 3, knockback: 45, cooldown: 1.1, hitbox: { width: 300, height: 110 } } } };
  assert.equal(startAction(attacker, "Special Attacks"), true);
  attacker.actionTime = 0.2;
  assert.equal(resolveHit(attacker, defender).damage, 8);
  assert.equal(resolveHit(attacker, defender).damage, 8);
  assert.equal(resolveHit(attacker, defender).damage, 8);
  assert.equal(resolveHit(attacker, defender).hit, false);
  assert.equal(defender.health, 76);
});

test("Ghoniemy armor multiplies incoming damage by 0.85", () => {
  const attacker = createFighter({ id: "p1", x: 100 });
  const defender = createFighter({ id: "ghoniemy", x: 150, facing: -1 });
  defender.armorMultiplier = 0.85;
  startAction(attacker, "Punch");
  updateFighter(attacker, 0.08);
  const result = resolveHit(attacker, defender);
  assert.equal(result.damage, 5.1);
  assert.equal(defender.health, 94.9);
});


test("advances the hit-reaction animation clock during hitstun", () => {
  const attacker = createFighter({ id: "p1", x: 100 });
  const defender = createFighter({ id: "p2", x: 150, facing: -1 });
  assert.equal(startAction(attacker, "Kick"), true);
  updateFighter(attacker, 0.12);
  assert.equal(resolveHit(attacker, defender).hit, true);
  assert.equal(defender.actionTime, 0);
  updateFighter(defender, 0.06);
  assert.equal(defender.actionTime, 0.06);
  assert.ok(defender.hitstun > 0);
});

test("victorious fighters cannot start another action", () => {
  const fighter = createFighter({ id: "winner", x: 200 });
  fighter.victorious = true;
  assert.equal(startAction(fighter, "Punch"), false);
  assert.equal(startAction(fighter, "Block"), false);
});
