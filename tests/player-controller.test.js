import test from "node:test";
import assert from "node:assert/strict";
import { createMatch, updateRoundPresentation } from "../src/systems/match-controller.js";
import { createPlayerController, updatePlayerCombat } from "../src/systems/player-controller.js";

function input(...keys) {
  const down = new Set(keys.map(key => key.toLowerCase()));
  return { isDown: key => down.has(key.toLowerCase()) };
}

test("maps both players movement keys to their fighters", () => {
  const match = createMatch();
  const controller = createPlayerController();
  updatePlayerCombat({ match, input: input("d", "arrowleft"), controller, dt: 0.1 });
  assert.equal(match.fighters[0].x, 265);
  assert.equal(match.fighters[1].x, 695);
});

test("starts attacks only on key press edge, not every update while held", () => {
  const match = createMatch();
  const controller = createPlayerController();
  updatePlayerCombat({ match, input: input("f"), controller, dt: 0.08 });
  assert.equal(match.fighters[0].action, "Punch");
  match.fighters[0].action = "idle";
  updatePlayerCombat({ match, input: input("f"), controller, dt: 0.01 });
  assert.equal(match.fighters[0].action, "idle");
});

test("block follows held input and releases when the key is lifted", () => {
  const match = createMatch();
  const controller = createPlayerController();
  updatePlayerCombat({ match, input: input("s"), controller, dt: 0.016 });
  assert.equal(match.fighters[0].blocking, true);
  updatePlayerCombat({ match, input: input(), controller, dt: 0.016 });
  assert.equal(match.fighters[0].blocking, false);
});

test("records a round when a fighter is defeated", () => {
  const match = createMatch({ roundsToWin: 2 });
  const controller = createPlayerController();
  match.fighters[0].health = 0;
  match.fighters[0].defeated = true;
  const result = updatePlayerCombat({ match, input: input(), controller, dt: 0.016 });
  assert.equal(result.roundEnded, true);
  assert.equal(match.roundWins["player-2"], 1);
  assert.equal(match.status, "round-over");
});

test("does not update fighters after match ends", () => {
  const match = createMatch();
  match.status = "complete";
  const controller = createPlayerController();
  const before = match.fighters[0].x;
  const result = updatePlayerCombat({ match, input: input("d"), controller, dt: 1 });
  assert.equal(match.fighters[0].x, before);
  assert.equal(result.roundEnded, false);
});

test("rejects incomplete mappings and invalid speed", () => {
  assert.throws(() => createPlayerController({ controls: [{ left: "a" }, {}] }), /complete/);
  assert.throws(() => createPlayerController({ moveSpeed: 0 }), /positive/);
});

test("maps jump and crouch inputs to explicit fighter poses",()=>{const match=createMatch();const controller=createPlayerController();updatePlayerCombat({match,input:input("w"),controller,dt:0.016});assert.equal(match.fighters[0].pose,"jump");updatePlayerCombat({match,input:input("x"),controller,dt:0.016});assert.equal(match.fighters[0].pose,"crouch");updatePlayerCombat({match,input:input(),controller,dt:0.016});assert.equal(match.fighters[0].pose,"stand")});


test("a lethal player attack ends the round and starts timed victory/defeat presentation", () => {
  const match = createMatch({ spawnPositions: [100, 145], roundsToWin: 2 });
  const controller = createPlayerController();
  const [winner, loser] = match.fighters;
  loser.health = 9;

  const result = updatePlayerCombat({
    match,
    input: input("g"),
    controller,
    dt: 0.12
  });

  assert.equal(result.hits.length, 1);
  assert.equal(result.hits[0].hit, true);
  assert.equal(result.hits[0].damage, 9);
  assert.equal(result.roundEnded, true);
  assert.equal(match.status, "round-over");
  assert.equal(match.roundWins[winner.id], 1);
  assert.equal(winner.victorious, true);
  assert.equal(loser.defeated, true);
  assert.equal(winner.actionTime, 0);
  assert.equal(loser.actionTime, 0);

  assert.equal(updatePlayerCombat({
    match,
    input: input("d", "arrowleft"),
    controller,
    dt: 0.1
  }).roundEnded, false);
  assert.equal(winner.x, 100);
  assert.equal(loser.x, 145);

  updateRoundPresentation(match, 0.1);
  assert.ok(Math.abs(winner.actionTime - 0.1) < 1e-9);
  assert.ok(Math.abs(loser.actionTime - 0.1) < 1e-9);
});
