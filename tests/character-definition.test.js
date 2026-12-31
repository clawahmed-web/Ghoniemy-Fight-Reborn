import test from "node:test";
import assert from "node:assert/strict";
import { applyCharacterDefinition, createCharacterDefinition, validateCharacterDefinition } from "../src/systems/character-definition.js";

const definition = {
  id: "ember", name: "EMBER", subtitle: "Balanced striker",
  stats: { maxHealth: 100, moveSpeed: 250 },
  attacks: {
    Punch: { duration: 0.24, activeStart: 0.07, activeEnd: 0.15, range: 74, damage: 6, knockback: 95, cooldown: 0.28, hitbox: { width: 74, height: 48 } },
    Kick: { duration: 0.34, activeStart: 0.11, activeEnd: 0.22, range: 92, damage: 9, knockback: 145, cooldown: 0.4, hitbox: { width: 92, height: 64 } },
    "Special Attacks": { duration: 0.5, activeStart: 0.16, activeEnd: 0.3, range: 132, damage: 14, knockback: 205, cooldown: 0.85, hitbox: { width: 132, height: 90 } }
  },
  animations: { idle: "idle" }, art: { spriteSheet: "assets/sprites/ember.png" }
};

test("validates complete character stats, attacks and hitboxes", () => {
  assert.equal(validateCharacterDefinition(definition), true);
  assert.equal(createCharacterDefinition(definition).attacks.Punch.hitbox.width, 74);
});

test("rejects missing attacks and invalid attack timing", () => {
  assert.throws(() => createCharacterDefinition({ ...definition, attacks: {} }), /Missing attack/);
  assert.throws(() => createCharacterDefinition({ ...definition, attacks: { ...definition.attacks, Kick: { ...definition.attacks.Kick, activeEnd: 1 } } }), /invalid active timing/);
});

test("applies the single character definition to a fighter", () => {
  const fighter = { health: 100, maxHealth: 100 };
  applyCharacterDefinition(fighter, definition);
  assert.equal(fighter.characterId, "ember");
  assert.equal(fighter.health, 100);
  assert.equal(fighter.moveSpeed, 250);
  assert.equal(fighter.characterDefinition.name, "EMBER");
});


test("applies Ghoniemy armor and low-health round rule", () => {
  const fighter = { health: 120, maxHealth: 120 };
  const ghoniemy = createCharacterDefinition({
    ...definition, id: "ghoniemy", name: "GHONIEMY",
    stats: { maxHealth: 120, moveSpeed: 245, armorMultiplier: 0.85 },
    rules: { lowHealthRoundWinThreshold: 25 }
  });
  applyCharacterDefinition(fighter, ghoniemy);
  assert.equal(fighter.armorMultiplier, 0.85);
  assert.equal(fighter.lowHealthRoundWinThreshold, 25);
});

test("initializes a selected character at its own maximum health", () => {
  const fighter = { health: 100, maxHealth: 100 };
  const ghoniemy = createCharacterDefinition({
    ...definition, id: "ghoniemy", name: "GHONIEMY",
    stats: { maxHealth: 120, moveSpeed: 245, armorMultiplier: 0.85 },
    rules: { lowHealthRoundWinThreshold: 25 }
  });
  applyCharacterDefinition(fighter, ghoniemy);
  assert.equal(fighter.health, 120);
  assert.equal(fighter.maxHealth, 120);
  assert.equal(fighter.armorMultiplier, 0.85);
  assert.equal(fighter.lowHealthRoundWinThreshold, 25);
});
