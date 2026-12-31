import { updateFighter } from "./combat.js";

export function createAIController({ difficulty = "normal", seed = 1 } = {}) {
  if (!["easy", "normal", "hard"].includes(difficulty)) throw new RangeError("Unsupported AI difficulty");
  const settings = {
    easy: { reaction: 0.7, aggression: 0.28, guard: 0.08, speed: 0.72 },
    normal: { reaction: 0.38, aggression: 0.48, guard: 0.2, speed: 0.9 },
    hard: { reaction: 0.2, aggression: 0.7, guard: 0.32, speed: 1.05 }
  }[difficulty];
  return { difficulty, settings, timer: 0, seed, lastAction: "idle" };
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
  if (controller.timer <= 0) {
    controller.seed = (controller.seed * 48271) % 2147483647;
    const roll = controller.seed / 2147483647;
    controller.timer = controller.settings.reaction;
    if (distance > 120) {
      bot.vx = direction * 250 * controller.settings.speed;
      if (bot.action === "Block") releaseBlock(bot);
    } else {
      bot.vx = 0;
      if (roll < controller.settings.guard && human.action !== "idle") {
        startAction(bot, "Block");
      } else if (roll < controller.settings.aggression) {
        startAction(bot, roll > 0.42 ? "Kick" : "Punch");
      } else if (bot.action === "Block") {
        releaseBlock(bot);
      }
    }
  }
}
