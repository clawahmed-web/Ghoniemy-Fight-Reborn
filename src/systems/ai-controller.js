import { updateFighter } from "./combat.js";

export function createAIController({ difficulty = "normal", seed = 1 } = {}) {
  if (!["easy", "normal", "hard"].includes(difficulty)) throw new RangeError("Unsupported AI difficulty");
  const settings = {
    easy: { reaction: 0.72, aggression: 0.3, guard: 0.08, speed: 0.72, special: 0.08 },
    normal: { reaction: 0.4, aggression: 0.5, guard: 0.2, speed: 0.9, special: 0.18 },
    hard: { reaction: 0.2, aggression: 0.72, guard: 0.34, speed: 1.05, special: 0.3 }
  }[difficulty];
  return { difficulty, settings, timer: 0, seed, lastAction: "idle" };
}

export function chooseAIAction({ distance, roll, opponentAttacking, settings }) {
  if (!Number.isFinite(distance) || distance < 0 || !Number.isFinite(roll) || roll < 0 || roll >= 1 || !settings) {
    throw new TypeError("Valid distance, roll and settings are required");
  }
  if (opponentAttacking && roll < settings.guard) return "Block";
  if (roll >= settings.aggression) return "idle";
  if (distance <= 132 && roll < settings.special) return "Special Attacks";
  if (distance <= 100 && roll < settings.aggression * 0.72) return "Kick";
  if (distance <= 80) return "Punch";
  return "idle";
}

export function updateAI({ match, controller, dt, startAction, releaseBlock }) {
  if (!match || match.status !== "active" || !controller) return;
  const [human, bot] = match.fighters;
  controller.timer -= dt;
  updateFighter(bot, dt);
  if (bot.hitstun > 0) return;
  const distance = Math.abs(human.x - bot.x);
  const direction = human.x < bot.x ? -1 : 1;
  bot.facing = direction;
  if (controller.timer > 0) return;

  controller.seed = (controller.seed * 48271) % 2147483647;
  const roll = controller.seed / 2147483647;
  controller.timer = controller.settings.reaction;
  if (distance > 132) {
    bot.vx = direction * 250 * controller.settings.speed;
    if (bot.action === "Block") releaseBlock(bot);
    return;
  }

  bot.vx = 0;
  const decision = chooseAIAction({
    distance,
    roll,
    opponentAttacking: human.action !== "idle",
    settings: controller.settings
  });
  if (decision === "Block") {
    startAction(bot, "Block");
    controller.lastAction = "Block";
  } else if (decision !== "idle") {
    if (bot.action === "Block") releaseBlock(bot);
    if (startAction(bot, decision)) controller.lastAction = decision;
  } else if (bot.action === "Block") {
    releaseBlock(bot);
    controller.lastAction = "idle";
  }
}
