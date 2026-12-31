import { faceOpponents, releaseBlock, resolveHit, startAction, updateFighter } from "./combat.js";
import { recordRoundResult } from "./match-controller.js";

export const DEFAULT_CONTROLS = Object.freeze([
  Object.freeze({ left: "a", right: "d", block: "s", punch: "f", kick: "g", special: "h", jump: "w", crouch: "x" }),
  Object.freeze({ left: "arrowleft", right: "arrowright", block: "arrowdown", punch: "j", kick: "k", special: "l", jump: "arrowup", crouch: "m" })
]);

export function createPlayerController({ controls = DEFAULT_CONTROLS, moveSpeed = 250 } = {}) {
  if (!Array.isArray(controls) || controls.length !== 2 ||
      !controls.every(map => map && ["left", "right", "block", "punch", "kick", "special", "jump", "crouch"].every(key => typeof map[key] === "string" && map[key].length))) {
    throw new TypeError("Two complete player control maps are required");
  }
  if (!Number.isFinite(moveSpeed) || moveSpeed <= 0) throw new RangeError("moveSpeed must be positive");
  return { controls: controls.map(map => ({ ...map })), moveSpeed, moveSpeeds: [moveSpeed, moveSpeed], aiControlled: false, previous: [new Set(), new Set()] };
}

function pressed(input, key) {
  return input.isDown(key);
}

function handleAction(fighter, map, input, previous) {
  if (fighter.hitstun > 0) return;
  const blockDown = pressed(input, map.block);
  if (blockDown && fighter.action === "idle") startAction(fighter, "Block");
  if (!blockDown && fighter.action === "Block") releaseBlock(fighter);
  fighter.pose = fighter.action === "idle" && pressed(input, map.crouch) ? "crouch" : fighter.action === "idle" && pressed(input, map.jump) ? "jump" : "stand";
  const actions = [[map.punch, "Punch"], [map.kick, "Kick"], [map.special, "Special Attacks"]];
  for (const [key, action] of actions) {
    if (pressed(input, key) && !previous.has(key)) startAction(fighter, action);
  }
}

export function updatePlayerCombat({ match, input, controller, dt }) {
  if (!match || match.status !== "active") return { hits: [], roundEnded: false };
  if (!input || typeof input.isDown !== "function" || !controller) throw new TypeError("Input and controller are required");
  if (!Number.isFinite(dt) || dt < 0) throw new RangeError("dt must be non-negative");

  const [first, second] = match.fighters;
  const hits = [];
  faceOpponents(first, second);

  match.fighters.forEach((fighter, index) => {
    if (index === 1 && controller.aiControlled) return;
    const map = controller.controls[index];
    const previous = controller.previous[index];
    const left = pressed(input, map.left);
    const right = pressed(input, map.right);
    handleAction(fighter, map, input, previous);
    if (fighter.hitstun > 0) {
      // updateFighter owns knockback movement until hitstun expires.
    } else {
      fighter.vx = fighter.action === "Block" || fighter.action !== "idle"
        ? 0
        : (Number(right) - Number(left)) * (controller.moveSpeeds?.[index] ?? controller.moveSpeed);
    }
    updateFighter(fighter, dt);
    controller.previous[index] = new Set([map.left, map.right, map.block, map.punch, map.kick, map.special, map.jump, map.crouch].filter(key => pressed(input, key)));
  });

  faceOpponents(first, second);
  for (const [attacker, defender] of [[first, second], [second, first]]) {
    const result = resolveHit(attacker, defender);
    if (result.hit) hits.push({ attackerId: attacker.id, defenderId: defender.id, ...result });
  }

  let roundEnded = false;
  if (first.defeated || second.defeated) {
    const winner = first.defeated ? second : first;
    roundEnded = recordRoundResult(match, winner.id);
  }
  return { hits, roundEnded };
}
