import test from "node:test";
import assert from "node:assert/strict";
import { createAIController, updateAI, chooseAIAction } from "../src/systems/ai-controller.js";
import { createMatch } from "../src/systems/match-controller.js";
import { startAction, releaseBlock } from "../src/systems/combat.js";

test("creates all supported difficulty profiles", () => {
  for (const difficulty of ["easy", "normal", "hard"]) assert.equal(createAIController({ difficulty }).difficulty, difficulty);
  assert.throws(() => createAIController({ difficulty: "impossible" }), /Unsupported/);
});

test("difficulty profiles scale reaction, aggression, guard and special usage", () => {
  const easy = createAIController({ difficulty: "easy" }).settings;
  const hard = createAIController({ difficulty: "hard" }).settings;
  assert.ok(hard.reaction < easy.reaction);
  assert.ok(hard.aggression > easy.aggression);
  assert.ok(hard.guard > easy.guard);
  assert.ok(hard.special > easy.special);
});

test("AI closes distance toward the player", () => {
  const match = createMatch();
  match.fighters[0].x = 200;
  match.fighters[1].x = 800;
  const ai = createAIController({ difficulty: "normal" });
  updateAI({ match, controller: ai, dt: 0.5, startAction, releaseBlock });
  assert.ok(match.fighters[1].vx < 0);
});

test("AI chooses defensive and varied attacks based on range and opponent action", () => {
  const settings = createAIController({ difficulty: "hard" }).settings;
  assert.equal(chooseAIAction({ distance: 70, roll: 0.1, opponentAttacking: true, settings }), "Block");
  assert.equal(chooseAIAction({ distance: 120, roll: 0.25, opponentAttacking: false, settings }), "Special Attacks");
  assert.equal(chooseAIAction({ distance: 90, roll: 0.45, opponentAttacking: false, settings }), "Kick");
  assert.equal(chooseAIAction({ distance: 60, roll: 0.69, opponentAttacking: false, settings }), "Punch");
  assert.equal(chooseAIAction({ distance: 60, roll: 0.95, opponentAttacking: false, settings }), "idle");
});

test("AI does not act after a match ends", () => {
  const match = createMatch();
  match.status = "complete";
  const ai = createAIController();
  updateAI({ match, controller: ai, dt: 1, startAction, releaseBlock });
  assert.equal(match.fighters[1].vx, 0);
});

test("AI decision rejects invalid inputs", () => {
  const settings = createAIController().settings;
  assert.throws(() => chooseAIAction({ distance: -1, roll: 0.5, opponentAttacking: false, settings }), /Valid/);
});


test("AI enters Block when a close opponent is attacking", () => {
  const match = createMatch();
  const [human, bot] = match.fighters;
  human.x = 500;
  bot.x = 560;
  human.action = "Punch";
  const ai = createAIController({ difficulty: "hard", seed: 1 });
  updateAI({ match, controller: ai, dt: 0.01, startAction, releaseBlock });
  assert.equal(bot.action, "Block");
  assert.equal(bot.blocking, true);
});

test("AI starts a Special Attack when a close-range decision selects it", () => {
  const match = createMatch();
  const [human, bot] = match.fighters;
  human.x = 500;
  bot.x = 620;
  const ai = createAIController({ difficulty: "hard", seed: 4448 });
  updateAI({ match, controller: ai, dt: 0.01, startAction, releaseBlock });
  assert.equal(bot.action, "Special Attacks");
});

test("AI releases Block when its next decision is idle", () => {
  const match = createMatch();
  const [human, bot] = match.fighters;
  human.x = 500;
  bot.x = 560;
  bot.action = "Block";
  bot.blocking = true;
  const ai = createAIController({ difficulty: "hard", seed: 42000 });
  updateAI({ match, controller: ai, dt: 0.01, startAction, releaseBlock });
  assert.equal(bot.action, "idle");
  assert.equal(bot.blocking, false);
});


test("AI does not make a new decision or move while in hitstun", () => {
  const match = createMatch();
  const [human, bot] = match.fighters;
  human.x = 200;
  bot.x = 800;
  bot.hitstun = 0.5;
  bot.vx = 37;
  const ai = createAIController({ difficulty: "hard", seed: 123 });
  const initialSeed = ai.seed;
  updateAI({ match, controller: ai, dt: 0.01, startAction, releaseBlock });
  // updateFighter still applies normal friction during hitstun; AI must not
  // replace that velocity with an approach command or consume a decision roll.
  assert.ok(bot.vx > 0 && bot.vx < 37);
  assert.equal(bot.action, "idle");
  assert.equal(ai.seed, initialSeed);
});

test("AI approaches only when outside its decision range", () => {
  const match = createMatch();
  const [human, bot] = match.fighters;
  human.x = 300;
  bot.x = 500;
  const ai = createAIController({ difficulty: "normal", seed: 123 });
  updateAI({ match, controller: ai, dt: 0.01, startAction, releaseBlock });
  assert.ok(bot.vx < 0);
  assert.equal(ai.seed, 48271 * 123 % 2147483647);
});


test("AI cannot bypass attack recovery cooldown", () => {
  const match = createMatch();
  const [human, bot] = match.fighters;
  human.x = 500;
  bot.x = 560;
  bot.cooldown = 0.5;
  const ai = createAIController({ difficulty: "hard", seed: 30000 });
  updateAI({ match, controller: ai, dt: 0.01, startAction, releaseBlock });
  assert.equal(bot.action, "idle");
  assert.ok(bot.cooldown > 0);
  assert.equal(ai.lastAction, "idle");
});

test("AI does not replace an attack that is already in progress", () => {
  const match = createMatch();
  const [human, bot] = match.fighters;
  human.x = 500;
  bot.x = 560;
  bot.action = "Kick";
  bot.actionTime = 0.1;
  const ai = createAIController({ difficulty: "hard", seed: 4448 });
  updateAI({ match, controller: ai, dt: 0.01, startAction, releaseBlock });
  assert.equal(bot.action, "Kick");
  assert.ok(bot.actionTime > 0.1);
});

test("AI facing tracks the player during its reaction delay", () => {
  const match = createMatch();
  const [human, bot] = match.fighters;
  human.x = 700;
  bot.x = 500;
  const ai = createAIController({ difficulty: "normal", seed: 123 });
  ai.timer = 0.2;
  updateAI({ match, controller: ai, dt: 0.01, startAction, releaseBlock });
  assert.equal(bot.facing, 1);
  assert.equal(ai.seed, 123);
});
