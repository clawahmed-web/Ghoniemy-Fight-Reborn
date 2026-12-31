const ACTIONS = Object.freeze({
  Punch: Object.freeze({ duration: 0.24, activeStart: 0.07, activeEnd: 0.15, range: 74, damage: 6, knockback: 95, cooldown: 0.28 }),
  Kick: Object.freeze({ duration: 0.34, activeStart: 0.11, activeEnd: 0.22, range: 92, damage: 9, knockback: 145, cooldown: 0.4 }),
  "Special Attacks": Object.freeze({ duration: 0.5, activeStart: 0.16, activeEnd: 0.3, range: 132, damage: 14, knockback: 205, cooldown: 0.85 })
});
const HITSTUN_DURATION = 0.18;
const FRICTION = 720;

export function createFighter({ id, x, facing = 1, maxHealth = 100, bounds = { minX: 40, maxX: 920 } }) {
  if (!id) throw new TypeError("Fighter id is required");
  if (!Number.isFinite(x) || !Number.isFinite(maxHealth) || maxHealth <= 0) throw new RangeError("Invalid fighter position or health");
  if (!bounds || !(bounds.minX < bounds.maxX)) throw new RangeError("Invalid arena bounds");
  return {
    id, x, y: 0, vx: 0, facing: facing < 0 ? -1 : 1, hurtbox: { width: 44, height: 170 },
    health: maxHealth, maxHealth, armorMultiplier: 1, bounds: { ...bounds },
    action: "idle", actionTime: 0, cooldown: 0, hitThisAction: false,
    blocking: false, hitstun: 0, pose: "stand", roundsWon: 0, defeated: false
  };
}

export function startAction(fighter, action) {
  if (!fighter || fighter.defeated || fighter.victorious || fighter.health <= 0 || fighter.hitstun > 0 || fighter.action !== "idle" || fighter.cooldown > 0) return false;
  if (action === "Block") {
    fighter.action = "Block";
    fighter.blocking = true;
    fighter.actionTime = 0;
    return true;
  }
  const spec = ACTIONS[action];
  if (!spec) return false;
  fighter.action = action;
  fighter.actionTime = 0;
  fighter.hitThisAction = false;
  fighter.hitCountThisAction = 0;
  fighter.blocking = false;
  return true;
}

export function releaseBlock(fighter) {
  if (fighter?.action !== "Block") return false;
  fighter.action = "idle";
  fighter.blocking = false;
  fighter.actionTime = 0;
  return true;
}

export function updateFighter(fighter, dt) {
  if (!Number.isFinite(dt) || dt < 0) throw new RangeError("dt must be a non-negative number");
  fighter.cooldown = Math.max(0, fighter.cooldown - dt);
  if (fighter.hitstun > 0) {
    fighter.actionTime = (fighter.actionTime || 0) + dt;
    fighter.hitstun = Math.max(0, fighter.hitstun - dt);
    fighter.x = Math.max(fighter.bounds.minX, Math.min(fighter.bounds.maxX, fighter.x + fighter.vx * dt));
    const drag = Math.max(0, 1 - (FRICTION * dt) / Math.max(Math.abs(fighter.vx), 1));
    fighter.vx *= drag;
    if (fighter.hitstun === 0) fighter.vx = 0;
    return;
  }
  fighter.x = Math.max(fighter.bounds.minX, Math.min(fighter.bounds.maxX, fighter.x + fighter.vx * dt));
  if (fighter.action === "Block") return;
  if (fighter.action === "idle") return;
  const spec = fighter.characterDefinition?.attacks?.[fighter.action] ?? ACTIONS[fighter.action];
  if (!spec) { fighter.action = "idle"; return; }
  fighter.actionTime += dt;
  if (fighter.actionTime >= spec.duration) {
    fighter.action = "idle";
    fighter.actionTime = 0;
    fighter.cooldown = Math.max(fighter.cooldown, spec.cooldown);
  }
}

export function resolveHit(attacker, defender) {
  const spec = attacker?.characterDefinition?.attacks?.[attacker.action] ?? ACTIONS[attacker?.action];
  if (!spec || (attacker.hitCountThisAction ?? (attacker.hitThisAction ? 1 : 0)) >= (spec.hitCount ?? 1) || attacker.defeated || defender.defeated) return { hit: false, damage: 0, blocked: false };
  if (attacker.actionTime < spec.activeStart || attacker.actionTime > spec.activeEnd) return { hit: false, damage: 0, blocked: false };
  const direction = attacker.facing < 0 ? -1 : 1;
  const targetDirection = defender.x >= attacker.x ? 1 : -1;
  if (direction !== targetDirection) return { hit: false, damage: 0, blocked: false };

  const hitbox = spec.hitbox ?? { width: spec.range, height: 96 };
  const hurtbox = defender.hurtbox ?? { width: 44, height: defender.pose === "crouch" ? 105 : 170 };
  const attackStart = attacker.x + direction * 18;
  const attackEnd = attacker.x + direction * (18 + hitbox.width);
  const attackLeft = Math.min(attackStart, attackEnd);
  const attackRight = Math.max(attackStart, attackEnd);
  const hurtLeft = defender.x - hurtbox.width / 2;
  const hurtRight = defender.x + hurtbox.width / 2;
  const attackBottom = (Number.isFinite(attacker.y) ? attacker.y : 0) - 42;
  const attackTop = attackBottom - hitbox.height;
  const hurtBottom = Number.isFinite(defender.y) ? defender.y : 0;
  const hurtTop = hurtBottom - (defender.pose === "crouch" ? Math.min(hurtbox.height, 105) : hurtbox.height);
  const overlaps = attackLeft <= hurtRight && attackRight >= hurtLeft &&
    attackTop <= hurtBottom && attackBottom >= hurtTop;
  if (!overlaps) return { hit: false, damage: 0, blocked: false };
  attacker.hitThisAction = true;
  attacker.hitCountThisAction = (attacker.hitCountThisAction ?? 0) + 1;
  const blocked = defender.blocking && defender.facing === (attacker.x >= defender.x ? 1 : -1);
  const mitigatedDamage = blocked ? Math.max(1, Math.floor(spec.damage * 0.15)) : spec.damage;
  const damage = mitigatedDamage * (defender.armorMultiplier ?? 1);
  defender.health = Math.max(0, defender.health - damage);
  defender.defeated = defender.health === 0;
  if (!blocked) {
    defender.action = "idle";
    defender.actionTime = 0;
    defender.blocking = false;
    defender.hitstun = HITSTUN_DURATION;
    defender.vx = (attacker.x <= defender.x ? 1 : -1) * spec.knockback;
  }
  return { hit: true, damage, blocked };
}

export function faceOpponents(first, second) {
  first.facing = first.x <= second.x ? 1 : -1;
  second.facing = -first.facing;
}
