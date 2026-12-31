const REQUIRED_ATTACKS = ["Punch", "Kick", "Special Attacks"];

export function validateCharacterDefinition(definition) {
  if (!definition || typeof definition !== "object" || Array.isArray(definition)) throw new TypeError("Character definition is required");
  if (typeof definition.id !== "string" || !definition.id.trim()) throw new TypeError("Character id is required");
  if (typeof definition.name !== "string" || !definition.name.trim()) throw new TypeError("Character name is required");
  const stats = definition.stats;
  if (!stats || !Number.isFinite(stats.maxHealth) || stats.maxHealth <= 0 || !Number.isFinite(stats.moveSpeed) || stats.moveSpeed <= 0) {
    throw new RangeError("Character maxHealth and moveSpeed must be positive numbers");
  }
  if (!definition.attacks || typeof definition.attacks !== "object") throw new TypeError("Character attacks are required");
  for (const name of REQUIRED_ATTACKS) {
    const attack = definition.attacks[name];
    if (!attack || typeof attack !== "object") throw new TypeError(`Missing attack definition: ${name}`);
    for (const field of ["duration", "activeStart", "activeEnd", "range", "damage", "knockback", "cooldown"]) {
      if (!Number.isFinite(attack[field]) || attack[field] < 0) throw new RangeError(`${name} ${field} must be non-negative`);
    }
    if (attack.duration <= 0 || attack.range <= 0 || attack.activeStart > attack.activeEnd || attack.activeEnd > attack.duration) {
      throw new RangeError(`${name} has invalid active timing or range`);
    }
    if (attack.hitbox && (!Number.isFinite(attack.hitbox.width) || attack.hitbox.width <= 0 || !Number.isFinite(attack.hitbox.height) || attack.hitbox.height <= 0)) {
      throw new RangeError(`${name} hitbox dimensions must be positive`);
    }
  }
  return true;
}

export function createCharacterDefinition(definition) {
  validateCharacterDefinition(definition);
  const attacks = Object.fromEntries(Object.entries(definition.attacks).map(([name, attack]) => [name, Object.freeze({
    ...attack,
    hitbox: attack.hitbox ? Object.freeze({ ...attack.hitbox }) : undefined
  })]));
  return Object.freeze({
    id: definition.id,
    name: definition.name,
    subtitle: definition.subtitle ?? "",
    stats: Object.freeze({ ...definition.stats }),
    attacks: Object.freeze(attacks),
    animations: Object.freeze({ ...(definition.animations ?? {}) }),
    rules: Object.freeze({ ...(definition.rules ?? {}) }),\n    art: Object.freeze({ ...(definition.art ?? {}) })
  });
}

export function applyCharacterDefinition(fighter, definition) {
  if (!fighter || typeof fighter !== "object") throw new TypeError("Fighter is required");
  const character = definition?.stats ? definition : createCharacterDefinition(definition);
  validateCharacterDefinition(character);
  fighter.characterId = character.id;
  fighter.characterDefinition = character;
  fighter.maxHealth = character.stats.maxHealth;
  fighter.health = Math.min(fighter.health, fighter.maxHealth);
  fighter.moveSpeed = character.stats.moveSpeed;\n  fighter.armorMultiplier = character.stats.armorMultiplier ?? 1;\n  fighter.lowHealthRoundWinThreshold = character.rules?.lowHealthRoundWinThreshold ?? null;
  return fighter;
}
